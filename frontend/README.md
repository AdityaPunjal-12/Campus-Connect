# CampusLoop frontend

React + Vite single page app based on the designs in `../design/stitch_campus_event_connect`.

## Run locally

```bash
npm install
npm run dev
```

The app calls only `https://campus-connect-3uxe.onrender.com` for data:

- `GET /api/events` and `GET /api/events/<event_id>`
- `POST /api/registrations`
- `GET /api/me/registrations?user_id=<uuid>`
- `GET /api/events/<event_id>/registrations`

There is no sign-in or route authorization. Registration and personal-registration lookup use an existing `users.id` UUID entered by the visitor; the app saves it in local browser storage. Event creation is not shown because the connected API does not expose an event-creation endpoint.
