# DevSync - Developer Collaboration Platform

DevSync is a modern, real-time developer collaboration platform built with NestJS, React, TypeScript, and PostgreSQL.

## Architecture & Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Socket.IO Client
- **Backend**: NestJS 10 (Modular Monolith), REST API, Socket.IO Gateway, Passport JWT, Swagger
- **Database**: PostgreSQL with Prisma ORM 6
- **Architecture**: Domain Event Bus (Observer), Strategy Pattern (Notifications), Repository Abstraction (DIP)

---

## Setup & Running Locally

### 1. Backend Setup
```bash
cd DevSync/backend

# Ensure dependencies are installed
npm install

# Setup environment variables (.env)
# DATABASE_URL="postgresql://user:password@host:port/database?schema=public"
# JWT_SECRET="your-jwt-secret-key"

# Generate Prisma Client & apply schema
npx prisma generate
npx prisma db push

# Start the NestJS backend
npm run start:dev
```
- API Endpoint: `http://localhost:3000`
- Swagger Documentation: `http://localhost:3000/api/docs`

### 2. Frontend Setup
```bash
cd DevSync/frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
- Web Application: `http://localhost:5173`

---

## Docker Deployment

To spin up the entire application stack (PostgreSQL, Backend API, and Frontend with Nginx):

```bash
docker compose up --build -d
```

- Frontend App: `http://localhost:5173`
- Backend API: `http://localhost:3000/api`
- Swagger Docs: `http://localhost:3000/api/docs`

---

## Running Unit Tests
```bash
cd DevSync/backend
npm test
```
