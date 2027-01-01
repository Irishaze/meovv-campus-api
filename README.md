# Meovv campus API
Use Node 22+, run `npm ci`, copy .env.example to .env, then apply
`psql "$DATABASE_URL" -f sql/001_users.sql` and run `npm start`.
Assignment 5 uses a PostgreSQL pool and parameterized queries. GET /users lists the directory.
POST /users and PUT /users/:id accept first_name, last_name and email. DELETE /users/:id removes a row.
The database enforces email uniqueness even if two requests arrive together.
This stage is for local development with fictional records.

## Assignment 6
On a new Supabase project run 001_users.sql then 002_profiles.sql, and enable email/password authentication. Configure the public project URL and publishable key in .env. Send the signed-in user's access token in the Authorization Bearer header. The API verifies it with getUser and queries as that user.
GET /users/profiles embeds the optional one-to-one profile. Birth dates and emails are excluded from directory reads. POST /users creates the caller's directory row using their verified identity. Edit or delete it at /users/:id.
GET /posts joins authors. POST /posts takes a body string and requires a directory row. DELETE /posts/:id is restricted to the author or a moderator; DELETE /admin/posts/:id also requires the admin role in trusted app_metadata.

## Assignment 7
src/config creates a per-request Supabase client. src/middleware verifies bearer tokens and checks moderator permissions. src/controllers contains database operations and response mapping. src/routers maps paths to handlers; src/index.js installs CORS and starts Express on Render's PORT.
Deploy this private repository via its Render blueprint. Set FRONTEND_ORIGIN to the exact HTTPS Firebase site origin (no trailing slash); set both Supabase variables. Smoke-test /health and verify anonymous requests to /users/profiles return 401. The health endpoint checks the HTTP service only.
