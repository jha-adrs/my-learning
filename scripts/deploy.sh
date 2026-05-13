#!/usr/bin/env bash
set -euo pipefail

VPS_HOST="${1:-}"
PUBLIC_HOST="${2:-}"
if [[ -z "$VPS_HOST" || -z "$PUBLIC_HOST" ]]; then
  echo "usage: $0 <user@vps> <public-host>"
  echo ""
  echo "Optional env vars:"
  echo "  AUTH_PASSWORD      login password (prompted if missing)"
  echo "  PORT               internal Hono port on the VPS (default 3000)"
  echo "  MANAGE_CADDY=1     let the installer write /etc/caddy/sites/my-learning.caddy"
  echo "                     and append 'import sites/*.caddy' to /etc/caddy/Caddyfile."
  echo "                     By default the installer just prints the snippet so you"
  echo "                     can paste it into your existing reverse-proxy config."
  exit 1
fi

if [[ -z "${AUTH_PASSWORD:-}" ]]; then
  read -rsp "AUTH_PASSWORD: " AUTH_PASSWORD
  echo
fi
[[ -n "$AUTH_PASSWORD" ]] || { echo "AUTH_PASSWORD required"; exit 1; }

# 1. Install workspace deps
pnpm install --frozen-lockfile

# 2. Build server bundle + web bundle
pnpm -F @my-learning/server build
pnpm -F @my-learning/web build

# 3. Use `pnpm deploy` to produce a flat self-contained directory.
#    Includes a flat package.json, flat pnpm-lock.yaml, and node_modules with
#    workspace deps already inlined and native modules already built.
STAGING=$(mktemp -d)
pnpm --filter @my-learning/server --prod deploy "$STAGING/app"
# Move all files (including dotfiles) from app/ up to staging root, then drop app/.
shopt -s dotglob nullglob
mv "$STAGING/app"/* "$STAGING/"
shopt -u dotglob nullglob
rmdir "$STAGING/app"

# 4. Layer on the bundle artifacts
cp -r packages/server/dist "$STAGING/dist"
cp -r packages/server/migrations "$STAGING/migrations"
cp -r packages/web/dist "$STAGING/web"
cp -r prompt-templates "$STAGING/prompt-templates"
cp -r examples "$STAGING/examples"
cp scripts/install.sh "$STAGING/install.sh"

# 5. Tarball
TARBALL=$(mktemp -t my-learning-XXXXXX.tar.gz)
tar -czf "$TARBALL" -C "$STAGING" .

# 6. Push and run
ssh "$VPS_HOST" 'sudo mkdir -p /opt/my-learning && sudo chown $(whoami) /opt/my-learning'
scp "$TARBALL" "$VPS_HOST:/tmp/my-learning.tar.gz"
ssh "$VPS_HOST" "
  cd /tmp
  tar -xzf /tmp/my-learning.tar.gz install.sh
  AUTH_PASSWORD='$AUTH_PASSWORD' PUBLIC_HOST='$PUBLIC_HOST' \
    PORT='${PORT:-}' MANAGE_CADDY='${MANAGE_CADDY:-}' \
    bash /tmp/install.sh
  rm -f /tmp/install.sh
"

# 7. Health check from outside
for i in $(seq 1 30); do
  if curl -fsS "https://$PUBLIC_HOST/api/health" >/dev/null 2>&1; then
    echo "OK: https://$PUBLIC_HOST/ is up"
    rm -rf "$STAGING" "$TARBALL"
    exit 0
  fi
  sleep 2
done
echo "WARN: external health check failed, but server may still be coming up"
echo "Check with: ssh $VPS_HOST 'sudo journalctl -u my-learning -f'"
rm -rf "$STAGING" "$TARBALL"
