# CFCM# CFCM — Campus Facility & Classroom Management

A full-stack system for managing classroom bookings, maintenance issues, and
timetables across a campus, built for coordination between student
representatives, faculty, maintenance staff, administrators, and students.

---

## Overview

CFCM solves a simple everyday problem: a class has a timetable period, but no
classroom assigned to it. The **class representative** finds and books a
free, suitable room for that period in real time. Faculty get notified of
the room. Maintenance issues reported in any room flow through an
assign → resolve → verify pipeline with photo evidence at each handoff.
**Students** (not reps) get a read-only dashboard showing wherever their
batch has been allotted for the day — they don't book rooms themselves,
only their class representative does.

### Roles — who does what

| Role | Can do |
|---|---|
| **Admin** | Manage users, departments, batches, buildings, classrooms, facilities; view all bookings/issues; assign maintenance tasks to staff; verify resolved issues; block/unblock rooms; cancel any booking |
| **Representative** | Pre-created by admin, one per batch. Manages their batch's timetable; **books/cancels classrooms** for today's periods; reports maintenance issues with photos |
| **Faculty** | Pre-created by admin. Views today's teaching schedule and which room each class has been assigned |
| **Staff** | Pre-created by admin. Views assigned maintenance tasks; marks in-progress; resolves with required photo + notes |
| **Student** | **Self-registers**, selecting department + batch. Read-only dashboard: sees today's/week's timetable and whichever room the rep booked. Cannot book rooms, cannot report issues |

---

## Tech Stack

**Backend** — `cfcm-backend/`
- NestJS 11 + TypeScript
- Prisma ORM + PostgreSQL (Supabase-compatible)
- JWT auth (Passport), role-based guards
- Multer for image uploads (issue photos, resolution photos)
- class-validator / class-transformer for DTOs

**Frontend** — `cfcm-frontend/`
- React 19 + TypeScript + Vite
- TanStack Query for data fetching/caching
- React Router v7
- Tailwind CSS v4 + shadcn-style component library (`@base-ui/react`)
- Axios with auth interceptor

---

## Project Structure

```
cfcm-backend/
├── prisma/
│   ├── schema.prisma          # Data model
│   ├── seed.ts                # Dev seed data (users, rooms, timetables)
│   └── booking_no_overlap.sql # DB-level exclusion constraint
└── src/
    ├── auth/                  # Login, student self-registration, public
    │                           department/batch listing for sign-up
    ├── users/                 # Profile, representative dashboard
    ├── admin/                 # Admin CRUD: users, departments, batches,
    │                           buildings, facilities, classrooms, settings
    ├── ops/                   # Assign/verify issues, room status,
    │                           admin booking cancel, staff task workflow
    ├── bookings/               # Rep: book/cancel a room for today's period
    ├── classrooms/             # Room listing + availability search
    ├── buildings/ facilities/ departments/  # Reference data
    ├── timetable/              # Weekly/daily timetable CRUD + CSV upload
    │                           (read access: rep, admin, student — scoped)
    ├── students/                # Read-only student dashboard endpoints
    ├── maintenance/             # Rep: report issues with photos
    ├── notifications/           # In-app notification feed (poll-based)
    └── common/                  # Guards, decorators, time utils, uploads

cfcm-frontend/
└── src/
    ├── api/                   # Axios client + per-resource API calls
    ├── pages/
    │   ├── admin/   user/ (rep)   faculty/   staff/
    │   └── student/            # pending — backend ready
    ├── components/            # Layout, shared UI, shadcn-style primitives
    ├── context/ hooks/         # Auth context
    └── routes/                # Role-based route guarding
```

---

## Data Model Summary

- **Department** → has many **ClassGroup** ("batches", e.g. "III IT A")
- **ClassGroup** → has many **User** (both the batch's representative *and*
  its students share this link via `classGroupId`), plus **TimetableEntry**
  rows
- **Building** → has many **Classroom**; **Classroom** ↔ **Facility** (many-to-many)
- **TimetableEntry**: a recurring weekly period (day, time, subject, faculty)
  for a batch — optionally linked to a fixed classroom
- **Booking**: a same-day room assignment created by a **representative**
  against a `TimetableEntry`, protected against double-booking by both a
  serializable transaction and a Postgres `EXCLUDE` constraint
- **MaintenanceIssue**: reported by a rep, assigned to staff, resolved with
  required photo evidence + notes, then verified by admin
- **Notification**: polled by clients (`GET /notifications`), not push-based
  yet (device token field exists for future FCM/Expo integration)

---

## Getting Started

### Prerequisites
- Node.js 18+
- A PostgreSQL database (Supabase recommended — connection string already
  shaped for its pooler in `.env.example`)

### Backend setup

```bash
cd cfcm-backend
npm install
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres"
JWT_SECRET="replace-with-a-long-random-string"
JWT_EXPIRES_IN="7d"
PORT=3000

CAMPUS_UTC_OFFSET="+05:30"
BOOKING_WINDOW_START="07:30"
BOOKING_WINDOW_END="18:00"
```

Generate a strong `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run migrations and seed data:
```bash
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

The API runs at `http://localhost:3000/api/v1`.

> **Note on the DB-level overlap guard**: after your first migration, also
> apply `prisma/booking_no_overlap.sql` manually (it requires the
> `btree_gist` extension and isn't expressible in `schema.prisma` directly):
> ```bash
> npx prisma migrate dev --create-only --name booking_no_overlap
> # paste the contents of booking_no_overlap.sql into the generated migration file
> npx prisma migrate dev
> ```

### Frontend setup

```bash
cd cfcm-frontend
npm install
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL="http://localhost:3000/api/v1"
```

```bash
npm run dev
```

Runs at `http://localhost:5173` by default.

---

## Seeded Accounts (development only)

> These accounts are created automatically by `npx prisma db seed`.
> **Students are not seeded** — see the section below.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@cfcm.test` | `Admin@1234` |
| Representative (III IT A) | `rep@cfcm.test` | `Rep@12345` |
| Representative (II ECE B) | `rep2@cfcm.test` | `Rep2@12345` |
| Staff | `staff@cfcm.test` | `Staff@1234` |
| Staff | `staff2@cfcm.test` | `Staff2@1234` |
| Faculty (AI) | `kumar@cfcm.test` | `Faculty@1234` |
| Faculty (Networks) | `priya@cfcm.test` | `Faculty@1234` |
| Faculty (Compilers) | `ravi@cfcm.test` | `Faculty@1234` |
| Faculty (ML) | `anitha@cfcm.test` | `Faculty@1234` |
| Faculty (Signals & Systems) | `suresh@cfcm.test` | `Faculty@1234` |
| Faculty (Digital Electronics) | `lakshmi@cfcm.test` | `Faculty@1234` |
| Faculty (Networks) | `arun@cfcm.test` | `Faculty@1234` |
| Faculty (Microprocessors) | `meena@cfcm.test` | `Faculty@1234` |

Re-running `npx prisma db seed` is safe — every seed write uses `upsert`.

### Creating a test student account

Students self-register and are **not** pre-seeded. To create one:

1. List batches to find a `classGroupId`:
   ```bash
   curl http://localhost:3000/api/v1/auth/classgroups
   ```
2. Register, picking the **same batch** as `rep@cfcm.test` (III IT A) so you
   can test the booking flow end-to-end — i.e. book a room as the rep, then
   check it shows up on the student's dashboard:
   ```bash
   curl -X POST http://localhost:3000/api/v1/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Test Student",
       "email": "student1@cfcm.test",
       "password": "Student@123",
       "classGroupId": "<ID_FROM_STEP_1_matching_III_IT_A>"
     }'
   ```
3. Use `student1@cfcm.test` / `Student@123` to log in going forward.

The response includes an `accessToken` and logs the student in immediately —
no separate confirmation step.

---

## Core Workflows

### 1. Room booking (Representative — not students)
1. Rep views today's timetable periods (`GET /timetable/today`)
2. Picks a period with no room yet, searches available rooms
   (`GET /classrooms/available`) filtered by capacity/facilities/building
3. Books one (`POST /bookings`) — enforced inside the configured booking
   window, checked against timetable conflicts and existing bookings via a
   serializable transaction + DB exclusion constraint as a last line of
   defense against race conditions
4. Faculty, admin, and staff are notified; the **student dashboard**
   (read-only) immediately reflects the assigned room for that batch

### 2. Maintenance issue lifecycle
### Complaint Resolution Workflow

1. **REPORTED** – Representative (Rep) submits a complaint with photos.
2. **ASSIGNED** – Admin assigns the complaint to a staff member.
3. **IN_PROGRESS** – Assigned staff member starts working on the complaint.
4. **RESOLVED** – Staff marks the complaint as resolved. Requires resolution photo(s) and notes.
5. **VERIFIED** – Admin reviews the resolution photos and notes, then officially closes the complaint.
Staff cannot skip straight from `ASSIGNED`/`IN_PROGRESS` to `RESOLVED`
without submitting at least one photo — enforced server-side.

### 3. Student onboarding (read-only dashboard)
1. Student calls `GET /auth/departments`, then
   `GET /auth/classgroups?departmentId=...` to find their batch
2. Registers via `POST /auth/register` with `classGroupId` — immediately
   logged in
3. Dashboard (`GET /students/today`, `GET /students/week`) shows their
   batch's timetable and whatever room the **representative** has booked for
   each period. Students never see `POST /bookings` — that action doesn't
   exist for their role.

---

## API Reference (selected)

All routes are prefixed with `/api/v1`. Auth via `Authorization: Bearer <token>`.

| Method | Path | Role | Purpose |
|---|---|---|---|
| POST | `/auth/login` | — | Login |
| POST | `/auth/register` | — | Student self-registration |
| GET | `/auth/departments` | — | Public department list (sign-up form) |
| GET | `/auth/classgroups` | — | Public batch list (sign-up form) |
| GET | `/auth/me` | any | Current profile |
| GET | `/students/today` \| `/week` \| `/me` | Student | Read-only dashboard |
| GET | `/timetable` \| `/today` | Rep, Admin, Student | Timetable (scoped) |
| POST/PATCH/DELETE | `/timetable` | Rep, Admin | Manage timetable |
| POST | `/timetable/upload` | Rep, Admin | CSV timetable import |
| GET | `/classrooms/available` | any | Room search |
| POST | `/bookings` | **Rep only** | Book a room |
| DELETE | `/bookings/:id` | **Rep only** | Cancel own booking |
| POST | `/maintenance` | Rep | Report issue (multipart, images) |
| GET | `/maintenance/mine` | Rep | Own reported issues |
| GET | `/staff/tasks` | Staff | Assigned tasks |
| PATCH | `/staff/tasks/:id/status` | Staff | ASSIGNED → IN_PROGRESS |
| POST | `/staff/tasks/:id/resolve` | Staff | Resolve (multipart, images + notes) |
| GET | `/admin/overview` \| `/users` \| `/issues` \| `/bookings` | Admin | Dashboard data |
| POST/PATCH/DELETE | `/admin/users` \| `/departments` \| `/classgroups` \| `/buildings` \| `/facilities` \| `/classrooms` | Admin | Full CRUD |
| PATCH | `/admin/issues/:id/assign` \| `/verify` | Admin | Issue workflow |
| PATCH | `/admin/classrooms/:id/status` | Admin | Block/unblock room |
| GET/PATCH | `/notifications` | any | Notification feed |

---

## Known Limitations / Next Steps

- Push notifications are stubbed (`deviceToken` stored, no FCM/Expo call wired in)
- No seat-level booking (a booking is per-room-per-period, not per-seat;
  only one representative books on behalf of the whole batch)
- Student frontend dashboard page is pending (backend complete:
  `GET /students/today`, `/week`, `/me`)
- Admin frontend pages for Users/Settings/Workforce still use placeholder
  components in some routes — backend endpoints are ready
- No automated test suite yet

---

## License

Internal project — add your license terms here.