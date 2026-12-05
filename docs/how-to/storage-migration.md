# MinIO to RustFS migration

The Compose stack now runs RustFS 1.0.7 in a new named volume.
It never attaches MinIO's data directory to RustFS.
Current RustFS releases require copying objects through the S3 API, and the previous MinIO volume remains available for rollback.

## Choose the migration mode

For a new installation with no existing media, set `STORAGE_MIGRATION_MODE=empty`.
The example `.env` already selects this mode.

For an installation upgrading from the old Compose MinIO service, set `STORAGE_MIGRATION_MODE=copy` in the server's `.env` before deploying.
The deployment pauses the app, initializes the RustFS bucket, copies the configured bucket, rewrites stored URLs, then starts the new app.
The old MinIO container and `rustfs_data` volume remain untouched.

The copy uses `RUSTFS_ACCESS_KEY` and `RUSTFS_SECRET_KEY` for both endpoints.
The old Compose service used these values as its MinIO root credentials.
If the old endpoint differs from `http://rustfs:9000`, set `STORAGE_MIGRATION_SOURCE_ENDPOINT` to its internal S3 URL.

The old Compose release stored URLs under `http://rustfs:9000/<bucket>` because `RUSTFS_PUBLIC_URL` was not passed into the app container.
If existing database records use another base URL, set `STORAGE_MIGRATION_SOURCE_PUBLIC_URL` to that exact prefix.
The script replaces that prefix with `RUSTFS_PUBLIC_URL` in media, event, post, page, team, site-settings, and homepage-section data.

Take a database and storage backup before migrating.
Keep the old MinIO volume until the new site and its uploaded media have been checked.
The migration is idempotent and writes a marker object after a successful copy, so later deploys do not repeat the import.
It copies current object content and common HTTP metadata; it does not copy S3 version history or MinIO-specific configuration.

## Public media endpoint

Set `RUSTFS_PUBLIC_URL` to the public HTTPS URL for the bucket, including the bucket path.
Configure the TLS reverse proxy to send that media path to `127.0.0.1:19000`.
Configure the site host to send application traffic to `127.0.0.1:3000`.
The RustFS console binds to `127.0.0.1:19001` and should stay private.

The new RustFS bucket policy grants anonymous `s3:GetObject` only.
The app's storage credentials are still required for uploads and deletes.

## Deployment limits

The bundled single-node, single-disk RustFS service has no storage redundancy.
Use scheduled backups or an external/multi-node object store for media that must survive a disk or host failure.

See the official [RustFS release list](https://github.com/rustfs/rustfs/releases), [Docker installation guide](https://docs.rustfs.com/en/installation/container/docker), and [MinIO migration guide](https://rustfs.com/blog/migrating-from-minio-to-rustfs-a-technical-guide/) before changing the pinned server version or storage topology.
