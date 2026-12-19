# AccessTrail

An employee access governance tool — records WHO has access to WHICH tool, WHY, approved by WHOM, and until WHEN — with a structured offboarding process.

## Stack
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT (httpOnly cookie), bcrypt, Helmet, CORS, Zod
- **Frontend:** React.js (Vite), Tailwind CSS v4, React Router v6, Axios, Context API

## Roles
| Role | Permissions |
|------|-------------|
| `admin` | Manage users & tools, start offboarding, view audit log |
| `owner` | Approve/reject requests for owned tools, mark granted/revoked |
| `employee` | Request access, view own access |

## Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/Urmila1945/AccessTrail.git
cd AccessTrail
cp .env.example .env        # fill in your MONGODB_URI and JWT_SECRET
cd server && npm install
cd ../client && npm install
```

### 2. Seed the Database
```bash
cd server
npm run seed
```

### 3. Run (both server + client)
```bash
# from root
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **Health check:** http://localhost:5000/api/health

## Demo Credentials
| User | Email | Password | Role |
|------|-------|----------|------|
| Admin | admin@accesstrail.dev | Admin@123 | admin |
| Urmila Sharma | urmila@accesstrail.dev | Urmila@123 | owner (PostgreSQL, AWS) |
| Meera Nair | meera@accesstrail.dev | Meera@123 | owner (GitHub, Figma, Slack) |
| Riya Patel | riya@accesstrail.dev | Riya@123 | employee (intern) |
| Dev Kumar | dev@accesstrail.dev | Dev@123 | employee |
| Priya Singh | priya@accesstrail.dev | Priya@123 | employee |

## Frontend Routes
| Route | Access |
|-------|--------|
| `/login` | Public |
| `/` | All roles — role-aware dashboard |
| `/tools` | All roles |
| `/request` | Employee only |
| `/my-access` | Employee only |
| `/approvals` | Owner + Admin |
| `/expiring` | Owner + Admin |
| `/offboarding` | Admin only |
| `/offboarding/:id` | Admin only |
| `/audit` | Admin only |

## API Endpoints
```
POST   /api/auth/login
GET    /api/auth/me
POST   /api/auth/logout

GET    /api/users                        (admin)
POST   /api/users                        (admin)
PATCH  /api/users/:id/deactivate         (admin)

GET    /api/tools
POST   /api/tools                        (admin)
PUT    /api/tools/:id                    (admin | owner)

POST   /api/requests                     (employee)
GET    /api/requests/mine
GET    /api/requests/pending-approval    (owner | admin)
GET    /api/requests/:id
PATCH  /api/requests/:id/approve         (owner | admin)
PATCH  /api/requests/:id/reject          (owner | admin)
PATCH  /api/requests/:id/grant           (owner | admin)
PATCH  /api/requests/:id/revoke          (owner | admin)
PATCH  /api/requests/:id/renew

GET    /api/access/expiring?days=7
GET    /api/access/overdue

GET    /api/dashboard/summary

POST   /api/offboardings                 (admin)
GET    /api/offboardings                 (admin)
GET    /api/offboardings/:id             (admin)
PATCH  /api/offboardings/:id/items/:accessId/revoke  (owner | admin)
POST   /api/offboardings/:id/complete    (admin)

GET    /api/audit-logs                   (admin, paginated)
```

## Environment Variables
```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/access-trail
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api
```

## Docker Deployment

1. Copy `.env.example` to `.env` and set `JWT_SECRET` to a unique random value. For example:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
2. Start the containers:
   ```bash
   docker compose up --build -d
   ```
3. Open `http://localhost` (or `http://localhost:<APP_PORT>` if you changed `APP_PORT`).
   The API health check is at `/api/health`.
4. On a new, empty database only, load the demo data:
   ```bash
   docker compose exec server node seed/seed.js
   ```
   **Warning:** this seed script deletes existing application records. Do not run it against a database containing data you need.

For a public deployment, run Compose on a Docker host and expose only the configured client port. Set `NODE_ENV=production`, provide a strong `JWT_SECRET`, and terminate HTTPS at the host or its reverse proxy. Keep MongoDB and port `5000` private. The default MongoDB volume persists data on the Docker host; use a managed persistent MongoDB service if the host does not provide persistent volumes.

---
<!-- CODE0_USAGE: document your Code0/AI usage here -->
