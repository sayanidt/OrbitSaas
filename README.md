# OrbitSaaS - True Multi-Tenant SaaS Platform (MERN Stack)

OrbitSaaS is a clean, scalable, and production-ready Multi-Tenant Software-as-a-Service boilerplate built on the MERN stack with highly visual, dynamic UI.

## Features Checklist Completed
- [x] **Architecture**: True multi-tenancy with `tenantId`-based data separation in MongoDB. Backend MVC structure. RESTful APIs.
- [x] **Roles**: Fully implemented Super Admin, Tenant Admin, User role schema with Auth Middleware checks (`roleMiddleware.js`, `tenantMiddleware.js`).
- [x] **Auth & Security**: JWT matching, `bcryptjs` hashing, explicitly scoped tenant endpoints, error and rate middlewares setup (Helmet, CORS).
- [x] **Frontend**: React hooks, protected routes, beautiful dashboard layout (glassmorphism UI), dynamic login components, Tailwind routing design.
- [x] **Backend**: Express modular architecture, explicit schemas (User, Tenant, Subscription, Role, Permission).
- [x] **DevOps**: Complete Docker + docker-compose structure. Embedded `.env` variables setup. Swagger Documented (`/api-docs`).

## Deployment / Setup Instructions

### Pre-requisites
- [Node.js v15+](https://nodejs.org/en/)
- [MongoDB Local Server](https://www.mongodb.com/) (Or Docker Native)

### Seeding Initial Data
Run the seeder logic to provision basic generic roles ('Super Admin', 'Tenant Admin', 'User') and your very first master user:

```bash
cd server
npm i
node src/utils/seed.js
```
*Creates user: `admin@orbitsaas.com`, Password: `password123`*

### Run Locally (Without Docker)

**1. API Server:**
```bash
cd server
npm install
npm run dev
```
*(Server runs on http://localhost:5000)*

**2. Client Application:**
```bash
cd client
npm install
npm run dev
```
*(Vite React Client runs on http://localhost:5173)*

### Run via Docker
```bash
# In the root repository directory
docker-compose up --build
```
*(MongoDB runs natively out of box, Server maps to `:5000`, Client `5173`)*

## API Swagger Documentation
Head over to http://localhost:5000/api-docs to test and explore the tenant endpoints comprehensively structure.
