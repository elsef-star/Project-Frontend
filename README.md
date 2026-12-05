# Caspian Horizon Hotel — Full-Stack Hotel Reservation System

A luxury hotel reservation platform for **Caspian Horizon Hotel, Baku**. Guests can explore live room availability, walk an interactive architectural floor plan, reserve suites with transparent pricing, manage preferences, and keep favourite rooms in a wishlist.

## Architecture

### Frontend (`/frontend`)
- React 19 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui-style primitives (Radix UI)
- Redux Toolkit + RTK Query
- React Router v6
- Framer Motion
- Sonner for toasts

### Backend (`/backend`)
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT authentication with role-based access control
- bcrypt password hashing

## Repository layout

```text
.
├── backend/
│   ├── src/
│   │   ├── models/      # User, Room, Booking schemas
│   │   ├── routes/      # auth, rooms, bookings, admin APIs
│   │   ├── middleware/  # JWT protection and admin guard
│   │   └── utils/       # pricing, validation, JWT, seed data
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/  # layout, rooms, booking, common UI
    │   ├── pages/       # Home, Rooms, Floor Map, Profile, Admin, etc.
    │   ├── store/       # Redux slices and RTK Query APIs
    │   ├── lib/         # formatting, currency, motion, helpers
    │   └── types/       # shared TypeScript interfaces
    └── package.json
```

## Key features

- Live room and availability search with date-aware filtering
- Rich room cards, quick preview, comparison, and persistent wishlist
- Interactive architectural floor map with 2D/3D views and floor-by-floor availability
- Transparent booking calculator with extras and promo codes (`CASPIAN15`, `BAKU2026`, `WELCOME50`)
- 3D flipping card checkout with test-card helper, instant confirmation, and pay-at-hotel option
- Printable booking vouchers with generated QR reference
- Guest profile, stay preferences, and secure password changes
- Admin dashboard for rooms, bookings, users, and revenue analytics
- Global currency switcher: USD, AZN, EUR
- Responsive luxury design with reduced-motion support

## Local setup

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure environment variables

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/caspian-horizon
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=replace-with-a-strong-unique-password
```

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are required on Render. On every server start, the
backend creates (or updates) the single administrator account from these variables and
demotes any other admin accounts. The password is bcrypt-hashed before storage.

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed the database

```bash
cd backend
npm run seed
```

Use `npm run seed:reset` to clear and reseed the database.

### 4. Start the app

Terminal 1 — backend:

```bash
cd backend
npm run dev
```

Terminal 2 — frontend:

```bash
cd frontend
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:5000/api`.

## Useful scripts

### Backend

| Command             | Description                       |
| ------------------- | --------------------------------- |
| `npm run dev`       | Start API in watch mode            |
| `npm run build`     | Compile TypeScript to `dist/`      |
| `npm run start`     | Run the compiled production server |
| `npm run seed`      | Seed rooms                         |
| `npm run seed:reset`| Reset and reseed rooms             |
| `npm run typecheck` | Type-check without emitting files  |

### Frontend

| Command          | Description                        |
| ---------------- | ---------------------------------- |
| `npm run dev`    | Start Vite dev server              |
| `npm run build`  | Type-check and build for production |
| `npm run lint`   | Run Oxlint                         |
| `npm run preview`| Preview the production build       |

## Production notes

- Set `FRONTEND_URL` on the backend to the deployed frontend origin.
- Set `VITE_API_URL` on the frontend to the deployed API `/api` URL.
- Use a strong `JWT_SECRET` and a persistent MongoDB Atlas cluster.
- On free Render cold starts, the first API request can take 15–20 seconds. The frontend shows a polished concierge loading state while rooms and availability are prepared.

## Verification

```bash
cd backend && npm run build
cd ../frontend && npm run build
```

Both commands should complete with zero TypeScript or bundling errors.

## License

MIT
