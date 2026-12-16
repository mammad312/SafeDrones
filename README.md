# SafeDrones 🚁

Emergency first-aid delivery by (simulated) drones. SENG 330 – Software Project Management, Sprint 1.

**Spec:** [`docs/TECHNICAL_PLAN.md`](docs/TECHNICAL_PLAN.md). Read it before coding.
**How to contribute (code, report, screenshots):** [`CONTRIBUTING.md`](CONTRIBUTING.md)
**Report drafts:** [`docs/report/`](docs/report/) · **Sprint evidence:** [`docs/sprint/`](docs/sprint/) · **Presentation plan:** [`docs/presentation/outline.md`](docs/presentation/outline.md)
**Using AI?** Attach `docs/TECHNICAL_PLAN.md` to your chat and use the prompt in section 16.

## Run

### Backend (Python 3.11+)
```bash
cd backend
python -m venv venv
venv\Scripts\activate            # Windows   (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
python seed.py                   # (re)creates safedrones.db with 5 drones
uvicorn main:app --reload        # http://localhost:8000/docs
```

### Frontend (Node 18+)
```bash
cd frontend
npm install
npm run dev                      # http://localhost:5173
```

The frontend starts in **mock mode** (`USE_MOCK = true` in `frontend/src/api.js`), so it works without the backend.
When the backend endpoints are done, set it to `false`.

## Where to start

Search the code for `TODO (Dev N)`: those are your tasks.

| Role | Search for |
|---|---|
| Dev 1 – Frontend | `TODO (Dev 1)` |
| Dev 2 – Backend | `TODO (Dev 2)` |
| Dev 3 – DB + Logic | `TODO (Dev 3)` |
| Dev 4 – Dashboard + QA | `TODO (Dev 4)` |

## Rules
- Branch per Jira sub-task: `SD-12-short-name`. Commit messages start with the key: `SD-12 add ...`
- No direct pushes to `main`: open a Pull Request, one person reviews it.
- Don't edit files you don't own (see TECHNICAL_PLAN.md section 17) without telling the owner.
- Don't change the API contract without telling the group.
