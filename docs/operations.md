# Operations Runbook

## Initial deploy

From your dev machine:

```bash
./scripts/deploy.sh user@vps.example.com learn.example.com
```

Prompts for `AUTH_PASSWORD` once. On exit the app is live.

The script:
1. Builds server + web bundles locally.
2. Runs `pnpm deploy --filter @my-learning/server --prod` to produce a self-contained directory with a flat `node_modules` (including the built native `better-sqlite3`).
3. Copies `dist/`, `migrations/`, `web/`, `prompt-templates/`, `install.sh` into the staging directory.
4. Tarballs and `scp`s to the VPS.
5. SSHes in and runs `install.sh` which: creates the `my-learning` user, places the env file (preserving `SESSION_SECRET` on re-deploy), installs the systemd unit, drops a Caddy snippet (if Caddy is installed), and starts the service.
6. Polls `https://PUBLIC_HOST/api/health` for readiness.

## Re-deploy (rotate code or password)

Same command as initial deploy. `SESSION_SECRET` is preserved (cookies survive); `AUTH_PASSWORD` is replaced with whatever you supply. ~10 seconds of downtime.

```bash
AUTH_PASSWORD=newpass ./scripts/deploy.sh user@vps learn.example.com
```

## Deploying alongside existing websites on the same VPS

The defaults are designed to be safe alongside other services, but two settings may need to change:

### Port (default 3000)

If another app on the VPS uses port 3000, set `PORT` when deploying:

```bash
PORT=3010 ./scripts/deploy.sh user@vps learn.example.com
```

The Caddy reverse-proxy snippet (if managed by us) is generated using the same port, so your public URL is unaffected.

To change the port on a deployed instance, edit `/etc/my-learning/env` on the VPS and `sudo systemctl restart my-learning`. If Caddy is also managed by us, edit `/etc/caddy/sites/my-learning.caddy` to match and reload Caddy.

### Caddy / reverse proxy

By default the installer **does not** touch your Caddy (or any other reverse-proxy) config. After a successful deploy it prints a snippet you can paste into your existing Caddyfile:

```caddy
learn.example.com {
  encode zstd gzip
  reverse_proxy localhost:3000   # or whichever PORT you set
}
```

Then reload your reverse proxy: `sudo systemctl reload caddy`.

If you'd rather have the installer fully manage a drop-in snippet under `/etc/caddy/sites/my-learning.caddy` (and add an `import sites/*.caddy` line to your main `Caddyfile` if not already present), opt in:

```bash
MANAGE_CADDY=1 ./scripts/deploy.sh user@vps learn.example.com
```

This is the right choice on a single-purpose VPS or one where you already use the `sites/*.caddy` import pattern. If your Caddyfile is monolithic or follows a different convention, stick with the default (no Caddy management) and paste the printed snippet yourself.

### Other VPS coexistence considerations

Our scripts touch only these locations, all uniquely namespaced:

| Path | Purpose |
|---|---|
| `/opt/my-learning/` | App bundle (dist, web, migrations, prompt-templates, node_modules) |
| `/var/lib/my-learning/` | SQLite database + daily backups |
| `/etc/my-learning/` | Env file with secrets |
| `/etc/systemd/system/my-learning.service` | systemd unit |
| `/etc/caddy/sites/my-learning.caddy` | Caddy snippet (if Caddy managed) |

The `my-learning` system user is created on first install. None of these collide with anything you already run unless you happen to use the exact same name for another service.

## Restore from a backup snapshot

```bash
ssh vps
sudo systemctl stop my-learning
sudo cp /var/lib/my-learning/backups/data.sqlite3.YYYYMMDD-HHMMSS.bak /var/lib/my-learning/data.sqlite3
sudo chown my-learning:my-learning /var/lib/my-learning/data.sqlite3
sudo systemctl start my-learning
```

Verify: `curl https://$PUBLIC_HOST/api/health`.

## Off-site backups

The app writes a daily SQLite snapshot to `/var/lib/my-learning/backups/`. Sync them off-site with a cron on the VPS, e.g.:

```cron
# every night at 03:00
0 3 * * * rsync -a /var/lib/my-learning/backups/ user@offsite:my-learning-backups/
```

Or use `restic` / `borg` for encrypted snapshots.

## Logs

```bash
sudo journalctl -u my-learning -f                # tail
sudo journalctl -u my-learning -n 200            # last 200 lines
sudo journalctl -u my-learning --since '1 hour ago'
```

## Manual backup before risky operations

`POST /api/admin/backup` (or the Backups admin page in the UI: `/admin/backups` → "Create backup now") forces an out-of-cycle snapshot.

## Schema migrations

On boot, the server runs any new files in `migrations/` against the SQLite file and records them in `_migrations` (idempotent, atomic per-migration). To add a migration: drop a numbered `.sql` file in `packages/server/migrations/` and re-deploy.

## Live VPS smoke-test (post-deploy verification)

After running `./scripts/deploy.sh`, perform this sanity check:

1. **DNS + TLS:** `curl -fsS https://$PUBLIC_HOST/api/health` returns `{"ok":true,...}`.
2. **Login:** open `https://$PUBLIC_HOST/` in a browser. Should redirect to `/login`. Sign in with your password.
3. **Import a real track:** click "New Track" → "Custom" → paste a known-good JSON payload (e.g., `{"schema_version":"1","track":{"title":"smoke","sections":[{"title":"S","items":[{"title":"i"}]}]}}`) → Import.
4. **Track interaction:** the new track loads. Click the status pill on the item — should cycle and persist after page reload.
5. **Backups:** `ssh vps "ls -la /var/lib/my-learning/backups/"` should show at least one `data.sqlite3.*.bak` from the on-boot snapshot.
6. **Service health:** `ssh vps "sudo systemctl status my-learning"` should show "active (running)".
7. **Re-deploy survives sessions:** run `./scripts/deploy.sh` again. Reload the browser tab. You should still be signed in (`SESSION_SECRET` preservation working).

If any step fails, check `sudo journalctl -u my-learning -n 100` on the VPS for errors.

## Common issues

### "service did not become healthy within 30s" during deploy

Check journalctl on the VPS. Most likely:
- `AUTH_PASSWORD` or `SESSION_SECRET` missing in `/etc/my-learning/env` (config validation aborts startup).
- DNS pointing at the wrong IP (Caddy can't get a cert).
- Migrations failure (rare; check `/var/lib/my-learning/data.sqlite3` permissions).

### Caddy not getting a TLS cert

Caddy requires:
- Port 80 + 443 open on the VPS.
- DNS A/AAAA record resolving to the VPS IP.
- The `reverse_proxy` site in `/etc/caddy/sites/my-learning.caddy` correctly imported by the main `Caddyfile` (`import sites/*.caddy`).

### Forgotten password

Re-deploy with a new `AUTH_PASSWORD`. Existing sessions remain valid (cookies survive); they'll be invalidated only when they expire (30 days from last refresh) or the user signs out. To force-invalidate everyone, also rotate `SESSION_SECRET`:

```bash
ssh vps
sudo sed -i "s/^SESSION_SECRET=.*$/SESSION_SECRET=$(openssl rand -hex 32)/" /etc/my-learning/env
sudo systemctl restart my-learning
```
