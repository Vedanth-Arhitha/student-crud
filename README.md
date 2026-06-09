# Student CRUD App

A full-stack web app demonstrating **CRUD operations** (Create, Read, Update, Delete) with:
- **Database**: PostgreSQL
- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML/CSS/JavaScript

---

## Project Structure

```
student-crud/
├── database/
│   └── schema.sql        ← Run this in PostgreSQL first
├── backend/
│   ├── server.js         ← Express API server
│   ├── package.json      ← Node.js dependencies
│   └── .env.example      ← Copy this to .env and fill in credentials
├── frontend/
│   └── index.html        ← Open this in your browser
└── .gitignore
```

---

## Setup Instructions

### 1. Database
1. Open DataGrip and connect to PostgreSQL
2. Create a new database called `studentdb`
3. Open `database/schema.sql` and run it against `studentdb`

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env       # then edit .env with your DB password
node server.js
```
You should see:
```
✅ Connected to PostgreSQL
🚀 Server running on http://localhost:5000
```

### 3. Frontend
Just open `frontend/index.html` in your browser. No build step needed.

---

## API Endpoints

### Students
| Method | URL | Action |
|--------|-----|--------|
| GET | /api/students | Get all students |
| GET | /api/students/:id | Get one student |
| POST | /api/students | Create student |
| PUT | /api/students/:id | Update student |
| DELETE | /api/students/:id | Delete student |

### Courses
| Method | URL | Action |
|--------|-----|--------|
| GET | /api/courses | Get all courses |
| GET | /api/courses/:id | Get one course |
| POST | /api/courses | Create course |
| PUT | /api/courses/:id | Update course |
| DELETE | /api/courses/:id | Delete course |

### Enrollments
| Method | URL | Action |
|--------|-----|--------|
| GET | /api/enrollments | Get all enrollments |
| POST | /api/enrollments | Enroll student in course |
| PUT | /api/enrollments/:id | Update grade |
| DELETE | /api/enrollments/:id | Remove enrollment |

---

## Tech Stack
- Node.js, Express, pg (node-postgres), cors, dotenv
- PostgreSQL
- Vanilla JS (fetch API), HTML5, CSS3
