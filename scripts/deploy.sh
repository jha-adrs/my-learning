#!/usr/bin/env bash
set -euo pipefail

VPS_HOST="${1:-}"
PUBLIC_HOST="${2:-}"
if [[ -z "$VPS_HOST" || -z "$PUBLIC_HOST" ]]; then
  echo "usage: $0 <user@vps> <public-host>"
  echo "Optional env: AUTH_PASSWORD (will be prompted if missing)"
  exit 1
fi

if [[ -z "${AUTH_PASSWORD:-}" ]]; then
  read -rsp "AUTH_PASSWORD: " AUTH_PASSWORD
  echo
fi
[[ -n "$AUTH_PASSWORD" ]] || { echo "AUTH_PASSWORD required"; exit 1; }

# 1. Build
pnpm install --frozen-lockfile
pnpm build

# 2. Stage bundle (server dist + migrations + web dist + prompt-templates + install.sh)
STAGING=$(mktemp -d)
mkdir -p "$STAGING"
cp -r packages/server/dist "$STAGING/dist"
cp -r packages/server/migrations "$STAGING/migrations"
cp -r packages/web/dist "$STAGING/web"
cp -r prompt-templates "$STAGING/prompt-templates"
cp scripts/install.sh "$STAGING/install.sh"

# Production package.json — strip workspace deps, keep only runtime deps that the bundle externalizes
node -e "
  const pkg = require('./packages/server/package.json');
  const out = {
    name: pkg.name,
    version: pkg.version,
    private: true,
    type: 'module',
    dependencies: Object.fromEntries(
      Object.entries(pkg.dependencies).filter(([k]) => k !== '@my-learning/shared')
    ),
  };
  require('fs').writeFileSync('$STAGING/package.json', JSON.stringify(out, null, 2));
"
cp pnpm-lock.yaml "$STAGING/pnpm-lock.yaml"

# 3. Tarball
TARBALL=$(mktemp -t my-learning-XXXXXX.tar.gz)
tar -czf "$TARBALL" -C "$STAGING" .

# 4. Push and run
ssh "$VPS_HOST" 'sudo mkdir -p /opt/my-learning && sudo chown $(whoami) /opt/my-learning'
scp "$TARBALL" "$VPS_HOST:/tmp/my-learning.tar.gz"
ssh "$VPS_HOST" "
  cd /tmp
  tar -xzf /tmp/my-learning.tar.gz install.sh
  AUTH_PASSWORD='$AUTH_PASSWORD' PUBLIC_HOST='$PUBLIC_HOST' bash /tmp/install.sh
  rm -f /tmp/install.sh
"

# 5. Health check from outside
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
