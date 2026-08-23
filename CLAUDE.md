# FlowPlan — Project Manager Demo

A Trello/Linear-style project management app. FastAPI + SQLAlchemy (SQLite) backend with a vanilla HTML/CSS/JS frontend served as static files.

## Domain model (4-level hierarchy)

`Project → UseCase → Feature → Comment`

- **Project**: title, description, color, has many UseCases.
- **UseCase**: belongs to a Project; title, description, color; has many Features.
- **Feature**: belongs to a UseCase; title, description, `status` (backlog/in_progress/review/done), `priority` (low/medium/high/urgent), `tag` (free text, e.g. Frontend/Backend/Security); has many Comments.
- **Comment**: belongs to a Feature; author_name, content, created_at.

All deletes cascade down the hierarchy (`cascade="all, delete-orphan"` in [models.py](models.py)).

## File layout

- [main.py](main.py) — FastAPI app, all REST routes (`/api/projects`, `/api/usecases`, `/api/features`, `/api/comments`), CORS wide open, mounts `/static`, serves `static/index.html` at `/`, and a `/api/seed` endpoint for demo data.
- [models.py](models.py) — SQLAlchemy ORM models and relationships.
- [schemas.py](schemas.py) — Pydantic request/response schemas (`*Create`, `*Update`, `*Response` per entity). Response schemas include denormalized counts (`usecases_count`, `features_count`, `comments_count`).
- [crud.py](crud.py) — plain functions wrapping SQLAlchemy queries; no business logic beyond simple defaults.
- [database.py](database.py) — SQLite engine (`flowplan.db`) and `get_db()` session dependency.
- [static/](static/) — `index.html`, `app.js`, `styles.css`: single-page dark-themed UI (sidebar project/use-case navigation, feature board).
- [test_api.py](test_api.py) — end-to-end smoke test using `TestClient`, exercises the full CRUD hierarchy against the live app/db.

## Conventions

- Routes are grouped and tagged by entity (`Projects`, `Use Cases`, `Features`, `Comments`, `Utility`) directly in `main.py` — no routers/blueprints split.
- Nested resources are created via their parent's path (e.g. `POST /api/projects/{project_id}/usecases`) but read/update/delete by their own id at a flat path (e.g. `PUT /api/usecases/{usecase_id}`).
- `*Update` schemas have all-optional fields; CRUD update functions use `model_dump(exclude_unset=True)` for partial updates.
- Two `.db` files exist in the repo (`flowplan.db`, `project_manager.db`); `database.py` points at `flowplan.db` — treat that as the authoritative one.

## Running

The user runs commands themselves — do not execute shell/terminal commands. Provide copy-pasteable commands instead, e.g.:

```
pip install -r requirements.txt
uvicorn main:app --reload
```

App then serves the UI at `http://127.0.0.1:8000/` and interactive API docs at `/docs`.
