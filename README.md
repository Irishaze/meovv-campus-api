# Meovv campus API
Use Node 22+, run `npm ci`, copy .env.example to .env, then apply
`psql "$DATABASE_URL" -f sql/001_users.sql` and run `npm start`.
Assignment 5 uses a PostgreSQL pool and parameterized queries. GET /users lists the directory.
POST /users and PUT /users/:id accept first_name, last_name and email. DELETE /users/:id removes a row.
The database enforces email uniqueness even if two requests arrive together.
This stage is for local development with fictional records.
