<<<<<<< HEAD
# Authentication and Authorization Exercise

Choose **one** backend:

- **Express + MongoDB** — `express/`
- **FastAPI + PostgreSQL** — `fastapi/`

The app setup, database model, security helpers, response views, tests, and CI are included. Complete the controller and auth guard logic, then connect the route files.

## Your task

| Express | FastAPI |
| --- | --- |
| `src/routes/authRoutes.js` | `app/routes/auth_routes.py` |
| `src/routes/adminRoutes.js` | `app/routes/admin_routes.py` |
| `src/controllers/authController.js` | `app/controllers/auth_controller.py` |
| `src/controllers/adminController.js` | `app/controllers/admin_controller.py` |
| `src/controllers/authMiddleware.js` | `app/controllers/auth_dependencies.py` |

Follow the TODOs. Use the supplied model and security helpers. In FastAPI, auth middleware is called a dependency.

### Use the supplied user view

The view helper returns public user fields and hides `password_hash`. Use it whenever an endpoint returns a user:

| Response | Express | FastAPI |
| --- | --- | --- |
| One user | `userView.presentUser(user)` | `present_user(user)` |
| User list | `userView.presentUserList(users)` | `present_user_list(users)` |

For example, registration returns one public user; the admin route returns the public user list. The helpers are in `express/src/views/userView.js` and `fastapi/app/views/user_view.py`.

```js
// Express: one user
return res.status(201).json({ user: userView.presentUser(user) });
// Express: admin list
return res.status(200).json(userView.presentUserList(users));
```

```python
# FastAPI: one user
return {"user": present_user(user)}
# FastAPI: admin list
return present_user_list(users)
```

Do not edit `tests/`, `src/fixed/`, `app/fixed/`, `src/config/`, `app/config/`, or `.github/workflows/`.

### Read the Bearer token

The auth guard reads the `Authorization: Bearer <token>` header, verifies the token, then loads the user by its `sub` claim. The controller receives that user as `req.user` (Express) or `current_user` (FastAPI); it does not parse the header itself.

```js
const parts = (req.get("authorization") || "").trim().split(" ").filter(Boolean);
if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") {
  return res.status(401).json({ error: "Authentication required" });
}
const payload = verifyToken(parts[1]);
const user = await User.findById(payload.sub);
// If user exists, set req.user = user and call next().
```

```python
parts = (authorization or "").split()
if len(parts) != 2 or parts[0].lower() != "bearer":
    raise HTTPException(status_code=401, detail="Authentication required")
payload = decode_access_token(parts[1])
user = user_model.find_user_by_id(db, int(payload["sub"]))
# If user exists, return it; otherwise raise HTTPException(status_code=401, ...).
```

Catch invalid/expired token errors and return `401`. For the admin guard, check the loaded user's database role; do not trust the role claim in the token.

## API

| Method and path | Access | Success |
| --- | --- | --- |
| `GET /health` | Public | `200 {"status":"ok"}` |
| `POST /api/auth/register` | Public | `201 {"user": ...}` |
| `POST /api/auth/login` | Public | `200 {"token": ..., "user": ...}` |
| `GET /api/auth/me` | Bearer token | `200 {"user": ...}` |
| `GET /api/admin/users` | Admin token | `200 {"users": [...]}` |

Register body:

```json
{"name":"Asha Rao","email":"asha@example.com","password":"Passw0rd!"}
```

Passwords are bcrypt hashed. Registration always creates a normal user, even if the request includes a role. Errors are JSON with an `error` field: invalid input `422`, duplicate email `409`, invalid token `401`, and non-admin access `403`.

Local admin: `admin@test.com` / `Admin@4321`. Change credentials in the selected folder's `.env` if needed.

## Run Express

You need Node.js 20.12+ and MongoDB.

- **Local:** install [MongoDB Community Server](https://www.mongodb.com/docs/manual/administration/install-community-windows/) as a Windows service. Compass is optional: it connects to the database server but does not run the server. In Compass, connect to `mongodb://localhost:27017`.
- **Atlas:** create a cluster and database user, allow your current IP, and copy the application connection string into `express/.env` as `MONGODB_URI`. Keep the URI private. [Atlas setup](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).

Start the API from the repository root:

```powershell
cd express
Copy-Item .env.example .env
npm ci
npm run dev
```

The API runs at `http://localhost:3000`. Local tests use MongoDB at `localhost:27017`. With Atlas only, try the API in Postman and use GitHub Actions for the tests.

## Run FastAPI

You need Python 3.12 and PostgreSQL 16. Install PostgreSQL with the [Windows installer](https://www.postgresql.org/download/windows/), then create a database named `ujjwalit_auth` in pgAdmin. The app creates its own `users` table.

### If pgAdmin is unavailable

Use PowerShell and PostgreSQL's command-line client. Change the port and username to match your server:

```powershell
psql -h localhost -p 1234 -U postgres -d postgres -W
```

Enter your database user's password when prompted. At the `postgres=#` prompt, create the app database once:

```sql
CREATE DATABASE ujjwalit_auth;
\q
```

If `psql` is not recognized, call it by its install path. Replace `16` with your installed version:

```powershell
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -h localhost -p 1234 -U postgres -d postgres -W
```

The connection URL format is `postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE`. Set `DATABASE_URL` in `fastapi/.env`. Example for port `1234`, user `postgres`, password `DBPassword`:

```text
DATABASE_URL=postgresql://postgres:DBPassword@localhost:1234/ujjwalit_auth
```

Use `5432` instead if that is your port. URL-encode reserved password characters. See the [psql guide](https://www.postgresql.org/docs/current/app-psql.html).

Start FastAPI from the repository root:

```powershell
cd fastapi
Copy-Item .env.example .env
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`; interactive docs are at `http://localhost:8000/docs`. If PowerShell blocks environment activation, run `python -m uvicorn app.main:app --reload` without activating the environment.

## Postman

Import [the collection](postman/Ujjwalit-Auth-API.postman_collection.json), start the API, and set collection variable `baseUrl` to port `3000` (Express) or `8000` (FastAPI). Choose **Run** and keep requests in order: login saves tokens used by later requests.

To test custom data, edit a request body or create a new request. Register a new email, log in, then send the returned token as a Bearer token to `/api/auth/me`. The collection also checks duplicate registration, missing token, normal-user admin access, and admin login.

## Tests and GitHub Actions

Run tests from your chosen stack's folder while its database is running:

```powershell
# Express
cd express
npm test
```

```powershell
# FastAPI
cd fastapi
python -m pytest -q
```

CI runs separate health, register, login, profile, and admin jobs. It provides MongoDB for Express and PostgreSQL for FastAPI; no database secret is needed.

Create a repository under your GitHub account, then change `origin` before pushing:

```powershell
git remote set-url origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git add express
# Or: git add fastapi
git commit -m "Complete authentication exercise"
git push -u origin main
```

Only commit the stack you chose. Open the **Actions** tab to see which route job passed or failed.
=======
# Authenthication-Authorization_Test1
>>>>>>> 0c10e4769f3889005471071fd97be0b843333604
