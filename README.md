<p align="center"><img src="src/docs/images/logo.svg" width="128" alt="CryptoSync icon"></p>

# CryptoSync API

**The sync service for [CryptoSync](https://gitlab.com/privacy-and-activism/cryptosync-app): a small REST API that stores end-to-end encrypted bookmark data.**

Clients encrypt everything before sending it, so the service only ever stores ciphertext. Run it for yourself, your family or your team.

CryptoSync API is a maintained fork of the [xBrowserSync API](https://github.com/xbrowsersync/api). It keeps the same API (v1.x), so existing xBrowserSync clients work with it as well. See [Changes from xBrowserSync](#changes-from-xbrowsersync).

- **Stack:** Node.js 22, Express 5, Mongoose 9, MongoDB 8
- **Website:** [cryptosync.org](https://cryptosync.org)
- **App:** [cryptosync-app](https://gitlab.com/privacy-and-activism/cryptosync-app)
- **Issues:** [Issue tracker](https://gitlab.com/privacy-and-activism/cryptosync-api/-/issues)

## Quick start (Docker Compose)

```bash
cp .env.example .env               # set CRYPTOSYNC_DB_USER / CRYPTOSYNC_DB_PWD
docker compose up -d --build
curl http://127.0.0.1:8080/info
```

The API listens on `127.0.0.1:8080`. Put a reverse proxy or a Cloudflare Tunnel with HTTPS in front of it (e.g. tunnel hostname `api.cryptosync.org` → `http://localhost:8080`) and enter that URL in CryptoSync. Opening the URL in a browser shows the service status and the API documentation.

Settings for the container live in `config/settings.docker.json` (mounted as `config/settings.json`), for example:

```json
{
  "status": { "message": "Welcome to my CryptoSync service!" },
  "allowedOrigins": [],
  "maxSyncs": 100
}
```

Restart the container after changes: `docker compose restart api`.

## Configuration

`config/settings.default.json` contains all defaults. Your own values go into `config/settings.json` and override the defaults; only list the settings you change.

| Setting | Description | Default |
| --- | --- | --- |
| `allowedOrigins` | Origins allowed to access the service (`String` or `RegExp`). Empty = all origins. | `[]` |
| `dailyNewSyncsLimit` | Maximum new syncs one IP address may create per day. The IP addresses are logged for this purpose and the log expires daily. `0` disables the limit (and the logging). | `3` |
| `db.authSource` | Database used for authentication. | `admin` |
| `db.connTimeout` | MongoDB connection timeout in ms. | `30000` |
| `db.host` | MongoDB host, IP address or UNIX socket. | `127.0.0.1` |
| `db.name` | Database name. | `cryptosync` |
| `db.ssl` | Connect to MongoDB via TLS. | `false` |
| `db.useSRV` | Use the [DNS seed list connection format](https://www.mongodb.com/docs/manual/reference/connection-string/#srv-connection-format); `db.host` must then be the DNS name. | `false` |
| `db.username` / `db.password` | MongoDB credentials. Leave empty to use the environment variables `CRYPTOSYNC_DB_USER` / `CRYPTOSYNC_DB_PWD` (the old `XBROWSERSYNC_DB_USER` / `XBROWSERSYNC_DB_PWD` still work). | `""` |
| `db.port` | MongoDB port. | `27017` |
| `location` | ISO 3166-1 alpha-2 country code shown to users. | `""` |
| `log.file.enabled` | Log to file ([Bunyan](https://github.com/trentm/node-bunyan): start/stop, new syncs, errors), rotated automatically. | `true` |
| `log.file.level` | `trace`, `debug`, `info`, `warn`, `error` or `fatal`. | `info` |
| `log.file.path` | Log file; the directory must exist and be writable. | `/var/log/cryptosync/api.log` |
| `log.file.rotatedFilesToKeep` | Number of rotated log files to keep. | `5` |
| `log.file.rotationPeriod` | Rotation period, e.g. `1d`, `12h`, `1w`. | `1d` |
| `log.stdout.enabled` / `log.stdout.level` | Log to stdout. | `true` / `info` |
| `maxSyncs` | Maximum number of syncs stored. Existing syncs keep working when the limit is reached. `0` = unlimited. | `5242` |
| `maxSyncSize` | Maximum size of one sync in bytes (compressed and encrypted). | `512000` |
| `server.behindProxy` | Take the client IP from `X-Forwarded-For`. Clients can put forged addresses into that header and so get around the limits per IP, even behind a proxy. If your proxy can set a header of its own, use `server.clientIpHeader` as well. | `false` |
| `server.clientIpHeader` | Header with the real client IP set by your proxy, e.g. `cf-connecting-ip` behind Cloudflare (Tunnel). Used for `throttle` and `dailyNewSyncsLimit`; takes precedence over `behindProxy`. Only set it if every request passes that proxy. | `""` |
| `server.host` / `server.port` | Address and port the server listens on. | `127.0.0.1` / `8080` |
| `server.https.enabled` / `certPath` / `keyPath` | Serve HTTPS directly instead of via a proxy. | `false` |
| `server.relativePath` | Path the service is served under; starts and ends with `/`. | `/` |
| `status.allowNewSyncs` | Allow new syncs. Existing syncs keep working when disabled. | `true` |
| `status.message` | Message shown in the app's service panel (Markdown, ideally ≤ 130 characters). | `""` |
| `status.online` | Set to `false` to take the service offline for all clients. | `true` |
| `tests.db` / `tests.port` | Database and port for the end-to-end tests. | `cryptosynctest` / `8081` |
| `throttle.maxRequests` / `throttle.timeWindow` | Requests allowed per IP within the time window (ms) before HTTP 429. `0` disables. | `1000` / `300000` |

For a public service you may want to delete syncs that have not been used for a while, e.g. after three weeks (in `mongosh`):

```js
use cryptosync
db.bookmarks.createIndex({ lastAccessed: 1 }, { expireAfterSeconds: 21 * 86400 })
```

## Manual installation

Requirements: Node.js 22.12 or later and MongoDB (the Compose setup and CI use MongoDB 8).

1. Create a database user (in `mongosh`):

   ```js
   use admin
   db.createUser({ user: "cryptosync", pwd: "<password>", roles: [
     { role: "readWrite", db: "cryptosync" },
     { role: "readWrite", db: "cryptosynctest" }
   ] })
   ```

   The service creates its indexes itself on start.

2. Install, build and configure:

   ```bash
   git clone https://gitlab.com/privacy-and-activism/cryptosync-api.git
   cd cryptosync-api
   npm ci
   npm run build:api
   export CRYPTOSYNC_DB_USER=cryptosync CRYPTOSYNC_DB_PWD='<password>'
   sudo mkdir -p /var/log/cryptosync && sudo chown "$USER" /var/log/cryptosync
   ```

3. Start it with `npm start`, ideally as a systemd service behind a reverse proxy.

## Development

```bash
npm ci
npm run watch          # API + docs page with live rebuild
npm run typecheck
npm run lint
npm run test:unit
npm run test:e2e       # needs MongoDB with the test database (see tests.db)
```

`.npmrc` keeps npm 11.10 or later from installing package versions younger than seven days. For an urgent security fix, use `npm install --min-release-age=0 <package>`. Older npm versions ignore the setting.

GitLab CI runs lint, unit and end-to-end tests (against a `mongo:8` service) and builds a container image into the project's registry on the default branch.

## Migrating from an xBrowserSync API

The data format is unchanged; you can point CryptoSync API at an existing xBrowserSync database:

- Set `db.name` to your existing database name (the old default was `xbrowsersync`) in `config/settings.json`.
- The `XBROWSERSYNC_DB_USER` / `XBROWSERSYNC_DB_PWD` environment variables are still accepted.
- Existing clients keep their sync IDs and keep working.

## Changes from xBrowserSync

CryptoSync API is based on the [xBrowserSync API](https://github.com/xbrowsersync/api) (last upstream commit November 2021). Modified by Torsten Albrecht, December 2026:

- **Renamed** to CryptoSync with a new icon; new defaults (`cryptosync` database, `CRYPTOSYNC_DB_*` variables, with fallback to the old names).
- **Stack modernised:** Node.js 22, Express 5, Mongoose 9 / MongoDB 8, TypeScript 6, Jest 30, ESLint 10, current versions of all dependencies.
- **Docker Compose** setup (API + MongoDB) and GitLab CI.
- **Indexes for the new-sync log are created automatically**, so logged IP addresses expire daily on every installation (previously a manual step; without it IPs were kept indefinitely and blocked from creating new syncs after reaching the limit).
- Fixes found during the upgrade: empty error responses with ES2022 class fields, HTTP 500 instead of 400 for requests without a body under Express 5.
- Links point to this project; build artifacts are no longer committed.

The full history of the original project is preserved in this repository.

## License

[GPL-3.0](LICENSE.md). CryptoSync API is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License version 3. The original xBrowserSync code is © the xBrowserSync contributors; changes since the fork are © Torsten Albrecht. CryptoSync is not affiliated with or endorsed by the xBrowserSync project.
