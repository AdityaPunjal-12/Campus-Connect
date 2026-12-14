# CampusLoop

CampusLoop is a campus event discovery and registration app. Students can browse events, RSVP, and look up their registrations. Organizer and admin views show hosted events, attendee rosters, and campus-wide registration counts.

The project has a React + Vite frontend and a Flask API backed by Supabase.

## Project structure

```text
.
├── backend/       Flask API and Render deployment configuration
├── design/        UI design references
└── frontend/      React app, styles, and event artwork
```

## File guide

### Backend

- `backend/app.py` — Flask application, Supabase client setup, CORS headers, error handling, and all API routes. Registration checks that the user and event exist, prevents duplicate RSVPs, and checks event capacity.
- `backend/requirements.txt` — Python dependencies and pinned versions for Flask, Gunicorn, Supabase, PostgREST, and dotenv.
- `backend/render.yaml` — Render Blueprint configuration for the web service, health check, build/start commands, and required Supabase environment variables.
- `backend/README.md` — Backend-specific Render deployment instructions and API route summary.
- `backend/skills-lock.json` — Lock metadata for the Supabase agent skills used in the project workflow; it is not part of the running API.
- `backend/screenshots/api.jpeg` — Screenshot documenting the API.
- `backend/screenshots/database.jpeg` — Screenshot documenting the database.

### Frontend

- `frontend/src/App.jsx` — Main single-page app: role and view selection, event search, event cards and details, registration, attendee lists, personal registrations, and reports. It also sets the API base URL and maps event titles to local artwork.
- `frontend/src/main.jsx` — React entry point; mounts `App` and imports the global stylesheet.
- `frontend/src/styles.css` — App layout, typography, colors, responsive styles, dialogs, cards, and tables.
- `frontend/index.html` — Vite HTML shell, page title and metadata, and Google Fonts declarations.
- `frontend/vite.config.js` — Vite configuration with the React plugin.
- `frontend/package.json` — Frontend package metadata, scripts (`dev`, `build`, `preview`), and dependencies.
- `frontend/package-lock.json` — Exact npm dependency resolution for reproducible installs.
- `frontend/README.md` — Frontend-specific local run instructions and notes about the connected API.
- `frontend/public/event-images/SOURCES.md` — Descriptions and source links for the bundled event background photos.
- `frontend/public/event-images/tech-01.jpg` through `tech-31.jpg` — Thirty-one local technology and event images used as event-card artwork.
- `frontend/public/event-images/youth-campus.jpg`, `youth-career.jpg`, `youth-code-team.jpg`, and `youth-creative-tech.jpg` — Four local images featuring campus and student collaboration.

### Design references

These are standalone HTML design references; the live React app is implemented in `frontend/`.

- `design/stitch_campus_event_connect/student_event_discovery/code.html` — Student event discovery screen concept.
- `design/stitch_campus_event_connect/organizer_create_register/code.html` — Organizer event creation and registration screen concept. The current API does not implement event creation.
- `design/stitch_campus_event_connect/admin_campus_reports/code.html` — Admin campus reporting screen concept.

## Requirements

- Node.js and npm
- Python 3.10 or later
- A Supabase project with `users`, `events`, and `registrations` tables

The API expects `users.id` to contain user UUIDs. Event records are expected to expose `id`, `title`, `organizer_id`, `capacity`, and `status`; registration records use `user_id` and `event_id`.

## Run locally

### 1. Configure and start the API

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env` with your Supabase project settings:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Start the Flask development server:

```bash
python app.py
```

The API will be available at `http://127.0.0.1:5000`. Keep `.env` private and do not commit credentials.

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local URL, usually `http://localhost:5173`.

The frontend currently uses the hosted API at `https://campus-connect-3uxe.onrender.com`. To use a local API, update `API_BASE` near the top of `frontend/src/App.jsx` to `http://127.0.0.1:5000`.

Create a production frontend build with:

```bash
npm run build
```

## API

All routes are served by the Flask service:

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/` | Health check and endpoint list |
| `GET` | `/api/events` | List events |
| `GET` | `/api/events/<event_id>` | Get one event |
| `POST` | `/api/registrations` | Register an existing user for an event |
| `GET` | `/api/me/registrations?user_id=<uuid>` | List a user's registrations |
| `GET` | `/api/events/<event_id>/registrations` | List an event's attendees |

Registration request body:

```json
{
  "user_id": "existing-users-table-uuid",
  "event_id": "event-uuid"
}
```

The API returns `409 Conflict` for duplicate registrations or events at capacity, and `404 Not Found` when the referenced user or event does not exist.

## App behavior and current limitations

- Choose Student, Organizer, or Admin to switch the available views. This is a client-side view selector, not authentication or access control.
- Enter an existing `users.id` UUID to RSVP or view personal registrations. The frontend stores the ID and selected role in browser local storage.
- Organizer events are matched against the entered user ID. Event creation is not available because the API has no event-creation route.
- Attendee rosters and reports use the public API routes and are not access-controlled.
- The API enables cross-origin requests from any origin. Add appropriate authentication and authorization before using it with sensitive or private data.

## Deploy the API to Render

The `backend/render.yaml` file defines a Render Blueprint service. Deploy it from the `backend` directory (or configure the service root directory as `backend`) and set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the service environment. Render installs `backend/requirements.txt` and starts the app with Gunicorn.

For a manually configured Render Web Service, use:

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn --bind 0.0.0.0:$PORT app:app`

See [backend/README.md](backend/README.md) for the backend deployment notes and [frontend/README.md](frontend/README.md) for frontend-specific details.
