# Events Backend

Flask API backed by Supabase.

## Deploy on Render

1. Push this folder to a GitHub, GitLab, or Bitbucket repository.
2. In Render, choose **New → Blueprint** and connect the repository. Render will read `render.yaml`.
3. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for the new service when prompted. Use the values from your Supabase project settings.
4. Deploy the service. Render uses `pip install -r requirements.txt` to build and Gunicorn to serve `app:app`.

You can also create a Web Service manually with build command `pip install -r requirements.txt` and start command `gunicorn --bind 0.0.0.0:$PORT app:app`.

Do not commit `.env`; it is excluded by `.gitignore`. Configure secrets in Render's Environment settings.

## API routes

- `GET /api/events`
- `GET /api/events/<event_id>`
- `POST /api/registrations` with JSON `{ "user_id": "...", "event_id": "..." }`
- `GET /api/me/registrations?user_id=<user_id>`
- `GET /api/events/<event_id>/registrations`
