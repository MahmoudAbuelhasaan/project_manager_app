# FlowPlan — Project Manager Demo

A Trello/Linear-style project management app for tracking work across a four-level hierarchy: **Project → Use Case → Feature → Comment**. FastAPI backend with SQLite, vanilla HTML/CSS/JS frontend.

## Features

- Manage Projects, Use Cases, Features, and Comments with full CRUD.
- Filter Features by status (`backlog`, `in_progress`, `review`, `done`) and priority (`low`, `medium`, `high`, `urgent`).
- Dark-themed single-page UI served directly by the API.
- One-click demo data seeding.

## Tech stack

- **Backend**: FastAPI, SQLAlchemy, Pydantic, PostgreSQL
- **Frontend**: Static HTML/CSS/JS (no build step)

## Getting started

### Local (Python)

Requires a running PostgreSQL instance. Set the connection string via `DATABASE_URL` (defaults to `postgresql://postgres:postgres@localhost:5432/flowplan` if unset):

```bash
export DATABASE_URL=postgresql://<user>:<password>@<host>:5432/<database>

pip install -r requirements.txt
uvicorn main:app --reload
```

Then open:

- App UI: http://127.0.0.1:8000/
- API docs (Swagger): http://127.0.0.1:8000/docs

Optionally seed demo data:

```bash
curl -X POST http://127.0.0.1:8000/api/seed
```

### Docker

```bash
docker build -t flowplan .
docker run -p 8000:8000 -e DATABASE_URL=postgresql://<user>:<password>@<host>:5432/<database> flowplan
```

Then open http://localhost:8000/.

## API overview

| Resource | Endpoints |
|---|---|
| Projects | `GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/{id}` |
| Use Cases | `GET/POST /api/projects/{project_id}/usecases`, `GET/PUT/DELETE /api/usecases/{id}` |
| Features | `GET/POST /api/usecases/{usecase_id}/features`, `GET/PUT/DELETE /api/features/{id}` |
| Comments | `GET/POST /api/features/{feature_id}/comments`, `DELETE /api/comments/{id}` |
| Utility | `POST /api/seed` |

Full interactive documentation is available at `/docs` once the app is running.

## Project structure

```
main.py         FastAPI app and routes
models.py       SQLAlchemy ORM models
schemas.py      Pydantic request/response schemas
crud.py         Database query functions
database.py     Engine/session setup (SQLite)
static/         Frontend (index.html, app.js, styles.css)
test_api.py     End-to-end smoke test
```

## Testing

```bash
python test_api.py
```

See [CLAUDE.md](CLAUDE.md) for more detailed codebase conventions.
