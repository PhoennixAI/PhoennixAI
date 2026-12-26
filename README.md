# PhoennixAI
Cooperate website

## Database

The application uses Prisma with PostgreSQL hosted on Neon. Configure both connection URLs:

- `DATABASE_URL`: Neon pooled connection for application traffic.
- `DATABASE_URL_UNPOOLED`: Neon direct connection for Prisma CLI schema and migration operations.

Apply committed migrations with `npm run db:migrate:deploy`, then run `npm run seed` when
initializing content. Use `npm run db:migrate:dev -- --name <migration-name>` when developing
schema changes. `npm run db:push` is for local prototyping, not production deployments.

The SQL files directly under `prisma/` are historical MySQL artifacts and are not PostgreSQL
migrations. PostgreSQL migrations are tracked under `prisma/migrations/`.

The PostgreSQL migrations create the schema but do not copy records from MySQL.
For an existing deployment, transfer and verify the data separately before cutover. Normalize
existing `AdminUser.email` values to lowercase and migrate uploaded files separately so sign-in
and file links continue to work.

New avatars, workspace icons, team and testimonial images, blog and demo-hub images, and CV uploads
are stored in the private Neon Object Storage `uploads` bucket. Run `neon deploy` to provision it
and pull the required `AWS_*` environment variables. Existing files in local storage must be
transferred separately.

## Doppler in GitHub Codespaces

This repository is mapped to the Doppler project `phoennixai_website`, config `dev`, in
[`doppler.yaml`](./doppler.yaml). The Codespaces devcontainer installs the Doppler CLI.

In Doppler, enable the GitHub integration for this repository and select its **Codespaces**
feature with the `dev` config. After the integration is set up, recreate or restart the Codespace
so GitHub provides the synced secrets. Run the app with `npm run dev:local`; the existing
`npm run dev` remains available for environments that provide variables another way.

Import any existing local `.env` values into Doppler yourself through its secure UI or CLI.
Secret values are not stored in this repository, and this project setup does not upload `.env`.
