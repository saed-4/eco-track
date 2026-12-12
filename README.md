# EcoTrack — Smart Community Waste Management and Recycling Platform

EcoTrack is a web-based platform designed to support community waste management in Mombasa, Kenya. It connects residents, waste collectors, and administrators through one system for reporting waste issues, requesting collections, locating recycling centres, and encouraging environmentally responsible activities.

## Live application

- **Frontend:** https://ecotrack-client-sage.vercel.app
- **Backend API:** https://eco-track-api-vfm5.onrender.com
- **GitHub repository:** https://github.com/saed-4/eco-track

## Main features

### Residents
- Register and log in securely.
- Submit waste reports with a category, description, and location coordinates.
- Request waste collection and view personal requests.
- Browse and search recycling centres on a map.
- Submit environmental activities and view Green Impact points and leaderboard information.

### Waste collectors
- View collection requests assigned to them.
- Update assigned work from assigned to in progress and completed.

### Administrators
- View dashboard statistics and users.
- Review waste reports and update their status.
- Assign collection requests to collectors.
- Manage recycling-centre records.
- Review environmental activity submissions and award points.

## Technology stack

**Frontend**
- React and Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- React Leaflet and OpenStreetMap
- Recharts and Lucide React

**Backend**
- NestJS and TypeScript
- REST API
- JWT authentication and role-based authorization
- bcrypt password hashing
- class-validator and class-transformer

**Database and deployment**
- PostgreSQL
- Prisma ORM
- Neon PostgreSQL
- Render (API)
- Vercel (frontend)

## Local setup

### Requirements
- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/saed-4/eco-track.git
cd eco-track
```

### 2. Configure the backend

```bash
cd api
npm install
```

Create `api/.env` with your own local database connection and JWT secret:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME"
JWT_SECRET="replace-with-a-long-random-secret"
```

Apply migrations, generate Prisma Client, and start the API:

```bash
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

The API runs at `http://localhost:3000` by default.

### 3. Configure the frontend

In a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the local Vite URL printed in the terminal (normally `http://localhost:5173`).

> Do not commit `.env` files or real database credentials, JWT secrets, or access tokens.

## Testing

Backend tests are run with:

```bash
cd api
npm test
```

The current automated backend test suite contains basic unit tests. Comprehensive end-to-end coverage has not yet been implemented. The deployed application was also manually checked for registration, login, and key user workflows.

Frontend production build:

```bash
cd client
npm run build
```

## API overview

| Area | Main endpoints |
|---|---|
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/profile` |
| Waste reports | `/waste-reports` |
| Collection requests | `/collection-requests` |
| Recycling centres | `/recycling-centres` |
| Green Impact | `/green-impact/activities`, `/green-impact/leaderboard`, `/green-impact/achievements` |
| Users (admin) | `GET /users` |

Protected endpoints require a valid JWT. Administrative and collector operations are restricted by role.

## Project context and SDG alignment

EcoTrack is intended to contribute to:
- **SDG 11:** Sustainable Cities and Communities
- **SDG 12:** Responsible Consumption and Production
- **SDG 13:** Climate Action

The project focuses on improving coordination, visibility, and participation in local waste-management activities.

## Current scope and limitations

- The application is deployed and its main registration, login, and user workflows have been manually tested.
- The recycling-centre directory requires centre records to be added by an administrator before it can display local listings.
- The automated test suite is limited; comprehensive end-to-end tests remain future work.
- Photo upload storage integration is not yet fully implemented; the report/activity forms currently support image URL fields where provided.

## Application Screenshots

### Home Page
![Home Page](screenshots/home.png)

### Resident Dashboard
![Resident Dashboard](screenshots/resident-dashboard.png)

### Collector Dashboard
![Collector Dashboard](screenshots/collector-dashboard.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Recycling Centres
![Recycling Centres](screenshots/recycling-centres.png)
## Author

Developed as an individual capstone project. The repository history records the implementation milestones.
