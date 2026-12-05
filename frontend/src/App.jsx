import { useEffect, useMemo, useState } from "react";

const API_BASE = "https://campus-connect-3uxe.onrender.com";
const views = [
  { id: "discover", label: "Discover", icon: "✳" },
  { id: "mine", label: "My registrations", icon: "▤" },
  { id: "studio", label: "Organizer studio", icon: "↗" },
  { id: "reports", label: "Campus reports", icon: "▥" },
];
const roles = [
  { id: "student", label: "Student", view: "discover" },
  { id: "organizer", label: "Organizer", view: "studio" },
  { id: "admin", label: "Admin", view: "reports" },
];
const roleViews = {
  student: ["discover", "mine"],
  organizer: ["discover", "studio"],
  admin: ["discover", "reports"],
};

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    mode: "cors",
    credentials: "omit",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error || `The server returned ${response.status}.`);
  }
  return body;
}

function capacityText(event) {
  return Number.isFinite(event.capacity) ? `${event.capacity} spots` : "Capacity not listed";
}

const EVENT_IMAGE_BY_TITLE = {
  "python workshop": "/event-images/youth-code-team.jpg",
  "ai workshop": "/event-images/youth-creative-tech.jpg",
  "machine learning": "/event-images/tech-13.jpg",
  "data science": "/event-images/tech-14.jpg",
  "generative ai": "/event-images/tech-15.jpg",
  "demo: python backend workshop": "/event-images/tech-03.jpg",
  "demo: api design masterclass (full)": "/event-images/tech-25.jpg",
  "demo: cloud computing meetup": "/event-images/tech-31.jpg",
  "demo: database fundamentals (closed)": "/event-images/tech-05.jpg",
  "demo: introduction to machine learning": "/event-images/tech-18.jpg",
  "demo: react frontend bootcamp": "/event-images/tech-04.jpg",
  "demo: docker for developers": "/event-images/tech-09.jpg",
  "demo: data analytics with python": "/event-images/tech-12.jpg",
  "demo: cybersecurity essentials": "/event-images/tech-02.jpg",
  "demo: building rest apis with flask": "/event-images/tech-06.jpg",
  "demo: git and github collaboration": "/event-images/youth-campus.jpg",
  "demo: sql query optimization": "/event-images/tech-01.jpg",
  "demo: generative ai hackathon": "/event-images/tech-24.jpg",
  "demo: kubernetes getting started": "/event-images/tech-10.jpg",
  "demo: ui and ux design studio": "/event-images/tech-20.jpg",
  "demo: javascript deep dive": "/event-images/tech-21.jpg",
  "demo: aws cloud foundations": "/event-images/tech-27.jpg",
  "demo: agile project management": "/event-images/tech-30.jpg",
  "demo: mobile app development": "/event-images/tech-16.jpg",
  "demo: data engineering pipelines": "/event-images/tech-08.jpg",
  "demo: testing python applications": "/event-images/tech-22.jpg",
  "demo: networking fundamentals": "/event-images/tech-11.jpg",
  "demo: devops automation lab": "/event-images/tech-28.jpg",
  "demo: product management meetup": "/event-images/tech-19.jpg",
  "demo: computer vision workshop": "/event-images/tech-26.jpg",
  "demo: serverless application design": "/event-images/tech-07.jpg",
  "demo: system design interview practice": "/event-images/tech-23.jpg",
  "demo: open source contributors meetup": "/event-images/tech-29.jpg",
  "demo: business intelligence dashboard lab": "/event-images/tech-17.jpg",
  "demo: career growth in technology": "/event-images/youth-career.jpg",
};
const EVENT_PHOTO_POOL = [...new Set(Object.values(EVENT_IMAGE_BY_TITLE))];

function assignEventPhotos(events) {
  const used = new Set();
  const assignments = new Map();
  events.forEach((event) => {
    const title = String(event.title || "").trim().toLowerCase();
    const mappedPhoto = EVENT_IMAGE_BY_TITLE[title];
    const photo = mappedPhoto && !used.has(mappedPhoto)
      ? mappedPhoto
      : EVENT_PHOTO_POOL.find((src) => !used.has(src));
    if (photo) {
      assignments.set(event.id, photo);
      used.add(photo);
    }
  });
  return assignments;
}

function EventArtwork({ index = 0, src, large = false }) {
  return (
    <div className={`event-art art-${index % 5}${large ? " art-large" : ""}`} aria-hidden="true">
      {src && <img className="art-photo" src={src} alt="" loading="lazy" />}
      <span className="art-photo-wash" />
    </div>
  );
}

function EventCard({ event, image, index, attendeeCount, onOpen, onRegister, busy }) {
  const status = String(event.status || "listed");
  return (
    <article className="event-card">
      <button className="art-button" onClick={() => onOpen(event)} aria-label={`View ${event.title}`}>
        <EventArtwork index={index} src={image} />
      </button>
      <div className="event-card-body">
        <div className="card-eyebrow">
          <span className={`status-dot ${status.toLowerCase() === "open" ? "is-open" : ""}`} />
          <span>{status}</span>
          <span className="eyebrow-divider">·</span>
          <span>{capacityText(event)}</span>
        </div>
        <button className="event-title-button" onClick={() => onOpen(event)}>
          <h3>{event.title || "Untitled campus event"}</h3>
        </button>
        <p className="event-organizer">
          {event.organizer_id ? `Organizer · ${event.organizer_id}` : "Campus gathering"}
        </p>
        <div className="card-footer">
          <span className="attendee-count">
            {attendeeCount == null ? "Discover the details" : `${attendeeCount} registered`}
          </span>
          <button className="button button-small" onClick={() => onRegister(event)} disabled={busy}>
            {busy ? "Joining…" : "Join event"}<span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function EventDialog({ event, image, onClose, onShowAttendees, onRegister, attendees, attendeeBusy, busy }) {
  if (!event) return null;
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="event-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="icon-button dialog-close" onClick={onClose} aria-label="Close event details">×</button>
        <EventArtwork index={2} src={image} large />
        <div className="dialog-content">
          <div className="card-eyebrow"><span className="status-dot is-open" />{event.status || "Event"}<span className="eyebrow-divider">·</span>{capacityText(event)}</div>
          <h2 id="dialog-title">{event.title || "Untitled campus event"}</h2>
          <p className="dialog-subtitle">A campus gathering hosted by {event.organizer_id || "the community"}.</p>
          <div className="detail-grid">
            <div><span>Event ID</span><code>{event.id}</code></div>
            <div><span>Organizer</span><code>{event.organizer_id || "Not listed"}</code></div>
            <div><span>Capacity</span><strong>{capacityText(event)}</strong></div>
            <div><span>Status</span><strong>{event.status || "Not listed"}</strong></div>
          </div>
          <div className="dialog-actions">
            <button className="button" onClick={() => onRegister(event)} disabled={busy}>{busy ? "Joining…" : "Join this event ↗"}</button>
            <button className="button button-quiet" onClick={() => onShowAttendees(event)} disabled={attendeeBusy}>
              {attendeeBusy ? "Loading…" : "See attendees"}
            </button>
          </div>
          {attendees && <AttendeeList attendees={attendees} />}
        </div>
      </section>
    </div>
  );
}

function AttendeeList({ attendees }) {
  return (
    <div className="attendee-panel">
      <div className="section-heading compact-heading"><div><p className="overline">THE ROSTER</p><h3>{attendees.length} registered</h3></div></div>
      {attendees.length ? <div className="attendee-list">{attendees.map((person, i) => (
        <div className="attendee-row" key={person.id || `${person.user_id}-${i}`}>
          <span className="avatar">{String(person.user_id || "?").slice(0, 2).toUpperCase()}</span>
          <code>{person.user_id}</code>
          <span className="attendee-date">{person.created_at ? new Date(person.created_at).toLocaleDateString() : "Registered"}</span>
        </div>
      ))}</div> : <p className="muted">No registrations yet. Be the first to join.</p>}
    </div>
  );
}

function App() {
  const [activeView, setActiveView] = useState("discover");
  const [role, setRole] = useState(() => localStorage.getItem("campusloop-role") || "student");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [attendees, setAttendees] = useState(null);
  const [attendeeBusy, setAttendeeBusy] = useState(false);
  const [attendeeCounts, setAttendeeCounts] = useState({});
  const [registrations, setRegistrations] = useState([]);
  const [myBusy, setMyBusy] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);
  const [busyEvent, setBusyEvent] = useState("");
  const [notice, setNotice] = useState("");
  const [userId, setUserId] = useState(() => localStorage.getItem("campusloop-user-id") || "");
  const [userDraft, setUserDraft] = useState("");
  const [showUserDialog, setShowUserDialog] = useState(false);

  async function loadEvents() {
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/events");
      setEvents(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(`${e.message} Check that the hosted API is awake and allows browser requests.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadEvents(); }, []);

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return events;
    return events.filter((event) => [event.title, event.status, event.organizer_id, event.id]
      .filter(Boolean).some((value) => String(value).toLowerCase().includes(query)));
  }, [events, search]);
  const artworkByEvent = useMemo(() => assignEventPhotos(events), [events]);
  const visibleViews = views.filter((view) => roleViews[role]?.includes(view.id));

  function saveUserId(value) {
    const cleaned = value.trim();
    setUserId(cleaned);
    if (cleaned) localStorage.setItem("campusloop-user-id", cleaned);
    else localStorage.removeItem("campusloop-user-id");
    setShowUserDialog(false);
  }

  function changeRole(nextRole) {
    const selectedRole = roles.find((item) => item.id === nextRole) || roles[0];
    setRole(selectedRole.id);
    localStorage.setItem("campusloop-role", selectedRole.id);
    setActiveView(selectedRole.view);
  }

  async function openEvent(event) {
    setSelected(event);
    setAttendees(null);
    try {
      const data = await api(`/api/events/${encodeURIComponent(event.id)}`);
      if (data && typeof data === "object") setSelected(data);
    } catch (e) {
      setNotice(`Could not load event details: ${e.message}`);
    }
  }

  async function register(event) {
    if (!userId) {
      setUserDraft("");
      setShowUserDialog(true);
      return;
    }
    setBusyEvent(event.id);
    setNotice("");
    try {
      await api("/api/registrations", {
        method: "POST",
        body: JSON.stringify({ user_id: userId, event_id: event.id }),
      });
      setNotice(`You’re registered for ${event.title || "this event"}.`);
      setAttendeeCounts((counts) => ({ ...counts, [event.id]: (counts[event.id] || 0) + 1 }));
      if (activeView === "mine") await loadMyRegistrations();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusyEvent("");
    }
  }

  async function showAttendees(event) {
    setAttendeeBusy(true);
    try {
      const data = await api(`/api/events/${encodeURIComponent(event.id)}/registrations`);
      const list = Array.isArray(data) ? data : [];
      setAttendees(list);
      setAttendeeCounts((counts) => ({ ...counts, [event.id]: list.length }));
    } catch (e) {
      setNotice(`Could not load attendee list: ${e.message}`);
    } finally {
      setAttendeeBusy(false);
    }
  }

  async function loadMyRegistrations() {
    if (!userId) {
      setRegistrations([]);
      setShowUserDialog(true);
      return;
    }
    setMyBusy(true);
    setNotice("");
    try {
      const data = await api(`/api/me/registrations?user_id=${encodeURIComponent(userId)}`);
      setRegistrations(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(`Could not load your registrations: ${e.message}`);
    } finally {
      setMyBusy(false);
    }
  }

  async function loadReports() {
    setReportBusy(true);
    setNotice("");
    try {
      const results = await Promise.all(events.map(async (event) => {
        try {
          const data = await api(`/api/events/${encodeURIComponent(event.id)}/registrations`);
          return [event.id, Array.isArray(data) ? data.length : 0];
        } catch {
          return [event.id, null];
        }
      }));
      setAttendeeCounts((current) => ({ ...current, ...Object.fromEntries(results) }));
    } finally {
      setReportBusy(false);
    }
  }

  useEffect(() => {
    if (activeView === "mine") loadMyRegistrations();
    if (activeView === "reports" || activeView === "studio") loadReports();
    // Requests are refreshed when changing sections, and after a registration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, events, userId]);

  const registeredIds = useMemo(() => new Set(registrations.map((row) => row.event_id)), [registrations]);
  const hostedEvents = useMemo(() => userId ? events.filter((event) => event.organizer_id === userId) : [], [events, userId]);
  const totalRegistrations = Object.values(attendeeCounts).reduce((sum, count) => sum + (Number.isFinite(count) ? count : 0), 0);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#discover" onClick={() => setActiveView("discover")}>
          <span className="brand-mark">c<span>·</span></span>
          <span>campus<span className="brand-light">loop</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          {visibleViews.map((view) => <button key={view.id} className={`nav-link ${activeView === view.id ? "active" : ""}`} aria-current={activeView === view.id ? "page" : undefined} onClick={() => setActiveView(view.id)}>
            <span aria-hidden="true">{view.icon}</span>{view.label}
          </button>)}
        </nav>
        <div className="topbar-actions">
          <label className="role-select-wrap">
            <span className="role-select-label">Role</span>
            <select className="role-select" value={role} onChange={(e) => changeRole(e.target.value)} aria-label="Choose your role">
              {roles.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <button className={`id-chip ${userId ? "has-id" : ""}`} onClick={() => { setUserDraft(userId); setShowUserDialog(true); }}>
            <span className="id-icon" aria-hidden="true">◎</span>
            <span>{userId ? `${userId.slice(0, 8)}…` : "Set your user ID"}</span>
            <span aria-hidden="true">⌄</span>
          </button>
        </div>
      </header>

      <main className="page-wrap">
        <section className="hero-row">
          <div>
            <p className="overline">YOUR CAMPUS, IN MOTION</p>
            <h1>{activeView === "discover" ? <>Make room for<br /><em>something good.</em></> :
              activeView === "mine" ? <>Your next<br /><em>good memory.</em></> :
              activeView === "studio" ? <>Make it happen<br /><em>on campus.</em></> :
                <>The campus<br /><em>at a glance.</em></>}</h1>
            <p className="hero-copy">Find the people, ideas, and little moments that make campus feel like yours.</p>
          </div>
          <div className="hero-note"><span className="hero-note-star">✳</span><span>GOOD THINGS<br />HAPPEN TOGETHER</span><span className="hero-note-line" /></div>
        </section>

        <section className="toolbar">
          <div className="section-heading"><div><p className="overline">{activeView === "discover" ? "THE CAMPUS CALENDAR" : activeView === "mine" ? "YOUR RSVP LIST" : activeView === "studio" ? "YOUR EVENTS" : "LIVE SNAPSHOT"}</p><h2>{activeView === "discover" ? "Find your thing" : activeView === "mine" ? "My registrations" : activeView === "studio" ? "Organizer studio" : "Campus reports"}</h2></div>
            <div className="toolbar-actions">
              <label className="search-box"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events" aria-label="Search events" /></label>
              <button className="button button-quiet refresh-button" onClick={loadEvents} disabled={loading}><span aria-hidden="true">↻</span> Refresh</button>
            </div>
          </div>
        </section>

        {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div>}

        {activeView === "reports" && <section className="stats-row" aria-label="Event summary">
          <article className="stat-card"><span className="stat-icon">✳</span><p>Events listed</p><strong>{events.length}</strong><span className="stat-foot">From the live campus calendar</span></article>
          <article className="stat-card stat-accent"><span className="stat-icon">↗</span><p>Registrations</p><strong>{totalRegistrations}</strong><span className="stat-foot">Across the rosters loaded</span></article>
          <article className="stat-card"><span className="stat-icon">◷</span><p>Open events</p><strong>{events.filter((event) => String(event.status || "").toLowerCase() === "open").length}</strong><span className="stat-foot">Status reported by the API</span></article>
        </section>}

        {activeView === "studio" && <section className="studio-banner">
          <div className="studio-symbol">↗</div><div><p className="overline">OPEN ACCESS VIEW</p><h3>See what your community is hosting.</h3><p>Event creation isn’t available in the connected API yet. This view shows events you organize and lets everyone view attendee rosters.</p></div>
          {!userId && <button className="button button-quiet" onClick={() => { setUserDraft(""); setShowUserDialog(true); }}>Add organizer ID</button>}
        </section>}

        {activeView === "mine" && !userId && <section className="empty-state small-empty"><span className="empty-mark">◎</span><h3>Tell us which user ID to look up</h3><p>There’s no sign in. Enter an existing users.id UUID to fetch its registrations.</p><button className="button" onClick={() => { setUserDraft(""); setShowUserDialog(true); }}>Set user ID</button></section>}

        {loading ? <section className="loading-state"><span className="loader" /><p>Waking up the campus calendar…</p></section> : error ? <section className="error-state"><span className="error-mark">!</span><h3>We couldn’t reach the calendar.</h3><p>{error}</p><button className="button" onClick={loadEvents}>Try again</button></section> : activeView === "mine" ? (
          myBusy ? <section className="loading-state"><span className="loader" /><p>Finding your registrations…</p></section> : !userId ? null : (
            <section className="event-grid">
              {registrations.length ? registrations.map((registration, index) => {
                const event = events.find((item) => item.id === registration.event_id);
                return <article className="event-card registration-card" key={registration.id || registration.event_id}>
                  <EventArtwork index={index} src={artworkByEvent.get(event?.id)} />
                  <div className="event-card-body"><div className="card-eyebrow"><span className="status-dot is-open" />REGISTERED</div>
                    <h3>{event?.title || `Event ${String(registration.event_id).slice(0, 8)}…`}</h3>
                    <p className="event-organizer">{registration.created_at ? `Joined ${new Date(registration.created_at).toLocaleDateString()}` : "Campus event"}</p>
                    <div className="card-footer"><code>{registration.event_id}</code>{event && <button className="text-button" onClick={() => openEvent(event)}>View event ↗</button>}</div>
                  </div>
                </article>;
              }) : <section className="empty-state"><span className="empty-mark">○</span><h3>Your calendar has room for something.</h3><p>No registrations found for this user ID yet. Explore an event and claim a spot.</p><button className="button" onClick={() => setActiveView("discover")}>Explore events ↗</button></section>}
            </section>
          )
        ) : activeView === "reports" ? (
          <section className="report-panel"><div className="report-heading"><div><p className="overline">EVENT PERFORMANCE</p><h3>Every gathering, one place.</h3></div><button className="button button-quiet" onClick={loadReports} disabled={reportBusy}>{reportBusy ? "Refreshing…" : "↻ Refresh rosters"}</button></div>
            <div className="table-scroll"><table><thead><tr><th>Event</th><th>Organizer ID</th><th>Status</th><th>Registrations / capacity</th><th>Roster</th></tr></thead><tbody>
              {filteredEvents.map((event) => <tr key={event.id}><td><button className="table-title" onClick={() => openEvent(event)}>{event.title || "Untitled event"}</button><code>{event.id}</code></td><td><code>{event.organizer_id || "—"}</code></td><td><span className="status-pill">{event.status || "listed"}</span></td><td>{attendeeCounts[event.id] == null ? "—" : attendeeCounts[event.id]} / {event.capacity ?? "—"}</td><td><button className="text-button" onClick={async () => { await openEvent(event); await showAttendees(event); }}>View attendees ↗</button></td></tr>)}
            </tbody></table></div>
            {!filteredEvents.length && <p className="table-empty">No events match this search.</p>}
          </section>
        ) : (
          <>
            {activeView === "discover" && <div className="filter-row"><span className="filter-label">BROWSE</span><button className="filter-chip selected">All events <span>{events.length}</span></button><button className="filter-chip" onClick={() => setSearch("open")}>Open now</button><button className="filter-chip" onClick={() => setSearch("")}>Reset filters</button></div>}
            {activeView === "studio" && userId && <p className="studio-match-note">Showing events with organizer ID <code>{userId}</code></p>}
            <section className="event-grid">
              {(activeView === "studio" && userId ? hostedEvents.filter((event) => filteredEvents.includes(event)) : filteredEvents).map((event, index) => (
                <EventCard key={event.id} event={event} image={artworkByEvent.get(event.id)} index={index} attendeeCount={attendeeCounts[event.id]} onOpen={openEvent} onRegister={register} busy={busyEvent === event.id} />
              ))}
              {!filteredEvents.length && <section className="empty-state"><span className="empty-mark">✳</span><h3>Nothing on the calendar just yet.</h3><p>Try another search, or check back soon to see what’s happening.</p><button className="button button-quiet" onClick={loadEvents}>Refresh events ↻</button></section>}
              {activeView === "studio" && userId && hostedEvents.length === 0 && <section className="empty-state"><span className="empty-mark">↗</span><h3>No events found for this organizer ID.</h3><p>Organizer IDs are matched against the public events list. You can still browse all events in Discover.</p><button className="button button-quiet" onClick={() => setActiveView("discover")}>Browse all events</button></section>}
            </section>
          </>
        )}

        <footer className="page-footer"><span>CampusLoop <span className="footer-dot">·</span> Made for finding your people.</span><span>Live data from Campus Connect</span></footer>
      </main>

      {selected && <EventDialog event={selected} image={artworkByEvent.get(selected.id)} onClose={() => { setSelected(null); setAttendees(null); }} onShowAttendees={showAttendees} onRegister={register} attendees={attendees} attendeeBusy={attendeeBusy} busy={busyEvent === selected.id} />}
      {showUserDialog && <div className="dialog-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setShowUserDialog(false)}>
        <section className="user-dialog" role="dialog" aria-modal="true" aria-labelledby="user-dialog-title">
          <button className="icon-button dialog-close" onClick={() => setShowUserDialog(false)} aria-label="Close">×</button>
          <p className="overline">NO ACCOUNT NEEDED</p><h2 id="user-dialog-title">Which campus ID should we use?</h2>
          <p>Enter an existing <code>users.id</code> UUID. We use it only to look up registrations or send an RSVP to the public API. It’s saved in this browser for convenience.</p>
          <label className="field-label" htmlFor="user-id-input">User ID</label>
          <input id="user-id-input" className="user-input" value={userDraft} onChange={(e) => setUserDraft(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoFocus />
          <div className="dialog-actions"><button className="button" onClick={() => saveUserId(userDraft)}>Save ID</button>{userId && <button className="button button-quiet" onClick={() => saveUserId("")}>Clear saved ID</button>}</div>
        </section>
      </div>}
    </div>
  );
}

export default App;
