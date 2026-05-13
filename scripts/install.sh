#!/usr/bin/env bash
set -euo pipefail
: "${AUTH_PASSWORD:?AUTH_PASSWORD must be set}"
: "${PUBLIC_HOST:?PUBLIC_HOST must be set}"

INSTALL_DIR=/opt/my-learning
DATA_DIR=/var/lib/my-learning
ETC_DIR=/etc/my-learning

# 1. User + dirs (idempotent)
id -u my-learning &>/dev/null || sudo useradd -r -s /usr/sbin/nologin -d "$INSTALL_DIR" my-learning
sudo mkdir -p "$INSTALL_DIR" "$DATA_DIR/backups" "$ETC_DIR"
sudo chown -R my-learning:my-learning "$INSTALL_DIR" "$DATA_DIR"

# 2. Env file (preserve existing SESSION_SECRET on re-deploy)
if [[ -f "$ETC_DIR/env" ]] && grep -q '^SESSION_SECRET=' "$ETC_DIR/env"; then
  SESSION_SECRET=$(grep '^SESSION_SECRET=' "$ETC_DIR/env" | cut -d= -f2-)
else
  SESSION_SECRET=$(openssl rand -hex 32)
fi
sudo install -m 0640 -o my-learning -g my-learning /dev/stdin "$ETC_DIR/env" <<EOF
AUTH_PASSWORD=$AUTH_PASSWORD
SESSION_SECRET=$SESSION_SECRET
DATABASE_PATH=$DATA_DIR/data.sqlite3
BACKUP_DIR=$DATA_DIR/backups
PUBLIC_HOST=$PUBLIC_HOST
PORT=${PORT:-3000}
NODE_ENV=production
EOF

# 3. Extract bundle (tarball already at /tmp/my-learning.tar.gz).
#    Tarball includes node_modules already (built by `pnpm deploy` on dev machine),
#    so no install step is needed on the VPS. Node 20 is the only runtime dep.
sudo -u my-learning tar -xzf /tmp/my-learning.tar.gz -C "$INSTALL_DIR"

# 4. systemd unit
sudo tee /etc/systemd/system/my-learning.service >/dev/null <<UNIT
[Unit]
Description=My Learning Tracker
After=network.target

[Service]
Type=simple
User=my-learning
Group=my-learning
WorkingDirectory=$INSTALL_DIR
EnvironmentFile=$ETC_DIR/env
ExecStart=/usr/bin/node $INSTALL_DIR/dist/index.js
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$DATA_DIR
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT

# 5. Caddy — by default, print the snippet only; user pastes it into their own Caddyfile.
#    Opt in to fully-managed Caddy with MANAGE_CADDY=1.
CADDY_SNIPPET=$(cat <<EOF
$PUBLIC_HOST {
  encode zstd gzip
  reverse_proxy localhost:${PORT:-3000}
}
EOF
)

if [[ "${MANAGE_CADDY:-0}" == "1" ]]; then
  if ! command -v caddy >/dev/null; then
    echo "ERROR: MANAGE_CADDY=1 but caddy is not installed on this VPS."
    exit 1
  fi
  sudo mkdir -p /etc/caddy/sites
  sudo tee "/etc/caddy/sites/my-learning.caddy" >/dev/null <<EOF
$CADDY_SNIPPET
EOF
  if ! grep -q '^import sites/\*' /etc/caddy/Caddyfile 2>/dev/null; then
    echo "INFO: appending 'import sites/*.caddy' to /etc/caddy/Caddyfile"
    echo 'import sites/*.caddy' | sudo tee -a /etc/caddy/Caddyfile >/dev/null
  fi
  sudo systemctl reload caddy
  echo "INFO: Caddy snippet written to /etc/caddy/sites/my-learning.caddy and reloaded."
else
  echo ""
  echo "──────────── REVERSE PROXY CONFIG ────────────"
  echo "Add this to your existing Caddyfile (or equivalent reverse-proxy config),"
  echo "then reload your proxy:"
  echo ""
  echo "$CADDY_SNIPPET"
  echo "──────────────────────────────────────────────"
  echo ""
  echo "(Pass MANAGE_CADDY=1 on the next deploy if you'd like the installer to"
  echo " manage this Caddy snippet for you under /etc/caddy/sites/my-learning.caddy.)"
fi

# 6. Reload + (re)start
sudo systemctl daemon-reload
sudo systemctl enable --now my-learning
sudo systemctl restart my-learning

# 7. Wait for health (30s timeout)
HEALTH_PORT=${PORT:-3000}
for i in $(seq 1 30); do
  if curl -fsS "http://localhost:${HEALTH_PORT}/api/health" >/dev/null 2>&1; then
    echo "OK: service healthy on port $HEALTH_PORT"
    exit 0
  fi
  sleep 1
done
echo "ERROR: service did not become healthy within 30s"
sudo journalctl -u my-learning -n 50 --no-pager
exit 1
