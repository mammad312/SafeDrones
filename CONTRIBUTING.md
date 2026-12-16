# How to contribute

## Everyone: where things go
| What | Where |
|---|---|
| Code | `backend/`, `frontend/` |
| Spec (read first) | `docs/TECHNICAL_PLAN.md` |
| Your report chapter | `docs/report/` (see its README for owners and deadlines) |
| Sprint evidence | `docs/sprint/` (backlog, plan, daily logs, review, retro) |
| Screenshots / diagrams | `docs/screenshots/`, `docs/diagrams/` |
| Presentation plan | `docs/presentation/outline.md` |

## Developers (git)
```bash
git checkout main && git pull
git checkout -b SD-12-sos-endpoint
# ... work ...
git add . && git commit -m "SD-12 add POST /api/requests"
git push -u origin SD-12-sos-endpoint
```
Then open a Pull Request on GitHub → one teammate reviews → **Squash and merge**.

## Non-developers (no git needed)
To edit a `.md` file directly on GitHub:
1. Open the file → click ✏️ (Edit).
2. Write your text. The **Preview** tab shows how it looks.
3. Click **Commit changes…** → choose *"Create a new branch… and start a pull request"* → **Propose changes** → **Create pull request**.
4. Anyone on the team merges it.

To upload screenshots: open `docs/screenshots/` → **Add file → Upload files** → drag images → same commit steps.

## Rules
- Jira is the source of truth for tasks; GitHub is for code and documents.
- Put the Jira key (SD-xx) in branch names and commit messages.
- Don't delete or rewrite other people's text. Leave a PR comment instead.
