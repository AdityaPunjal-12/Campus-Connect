import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from postgrest import APIError
from supabase import Client, create_client

load_dotenv()

app = Flask(__name__)

supabase_url = os.environ.get("SUPABASE_URL")
supabase_key = os.environ.get("SUPABASE_PUBLISHABLE_KEY")
if not supabase_url or not supabase_key:
    raise RuntimeError("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set")

supabase: Client = create_client(supabase_url, supabase_key)


@app.after_request
def enable_open_cors(response):
    """Allow browser clients from any origin to call this API."""
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.errorhandler(APIError)
def handle_database_error(error):
    # PostgreSQL's unique_violation code is returned when a registration already exists.
    if getattr(error, "code", None) == "23505":
        return jsonify(error="Registration already exists"), 409
    app.logger.exception("Supabase request failed")
    return jsonify(error="Database request failed"), 500


@app.get("/")
def index():
    return jsonify(message="Events API", endpoints=[
        "GET /api/events",
        "GET /api/events/<id>",
        "POST /api/registrations",
        "GET /api/me/registrations?user_id=<uuid>",
        "GET /api/events/<id>/registrations",
    ])


@app.get("/api/events")
def list_events():
    response = supabase.table("events").select("*").execute()
    return jsonify(response.data)


@app.get("/api/events/<event_id>")
def get_event(event_id):
    response = (
        supabase.table("events")
        .select("*")
        .eq("id", event_id)
        .maybe_single()
        .execute()
    )
    if response.data is None:
        return jsonify(error="Event not found"), 404
    return jsonify(response.data)


@app.post("/api/registrations")
def create_registration():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="Request body must be a JSON object"), 400

    user_id = payload.get("user_id")
    event_id = payload.get("event_id")
    if not user_id or not event_id:
        return jsonify(error="user_id and event_id are required"), 400

    event_response = (
        supabase.table("events")
        .select("id, capacity, status")
        .eq("id", event_id)
        .maybe_single()
        .execute()
    )
    event = event_response.data
    if event is None:
        return jsonify(error="Event not found"), 404

    user_response = (
        supabase.table("users")
        .select("id")
        .eq("id", user_id)
        .maybe_single()
        .execute()
    )
    if user_response.data is None:
        return jsonify(error="User not found"), 404

    already_registered = (
        supabase.table("registrations")
        .select("id")
        .eq("user_id", user_id)
        .eq("event_id", event_id)
        .limit(1)
        .execute()
    )
    if already_registered.data:
        return jsonify(error="Registration already exists"), 409

    registrations = (
        supabase.table("registrations")
        .select("id", count="exact")
        .eq("event_id", event_id)
        .execute()
    )
    capacity = event.get("capacity")
    if capacity is not None and registrations.count is not None and registrations.count >= capacity:
        return jsonify(error="Event is at capacity"), 409

    response = (
        supabase.table("registrations")
        .insert({"user_id": user_id, "event_id": event_id})
        .execute()
    )
    return jsonify(response.data[0]), 201


@app.get("/api/me/registrations")
def list_my_registrations():
    # There is no authentication in this app; callers identify themselves explicitly.
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify(error="user_id query parameter is required"), 400

    response = (
        supabase.table("registrations")
        .select("id, user_id, event_id, created_at")
        .eq("user_id", user_id)
        .execute()
    )
    return jsonify(response.data)


@app.get("/api/events/<event_id>/registrations")
def list_event_registrations(event_id):
    event_response = (
        supabase.table("events")
        .select("id")
        .eq("id", event_id)
        .maybe_single()
        .execute()
    )
    if event_response.data is None:
        return jsonify(error="Event not found"), 404

    response = (
        supabase.table("registrations")
        .select("id, user_id, event_id, created_at")
        .eq("event_id", event_id)
        .execute()
    )
    return jsonify(response.data)


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
