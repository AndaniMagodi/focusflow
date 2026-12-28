# FocusFlow

A personal AI notes organiser. Paste rough meeting notes or a transcript, review a summary and suggested actions, then save them to a shared action list across notes.

FocusFlow was built for The Innoverse Junior Developer mini project. It keeps the original notes alongside suggestions so you can check the evidence before saving.

## What you can do

- Capture notes and generate a summary and action items with Groq.
- Review and edit task titles, owners and dates. Missing details can stay blank.
- Inspect the source passage for a suggested action. Unsupported suggestions are marked for review.
- Browse saved notes and track actions across them using Open, Due soon, Overdue and Done. Due soon covers today through the next seven days (eight days total).

## Run locally

You need Python 3.11+, Node.js 20+ and a Groq API key. Create a key in the [Groq Console](https://console.groq.com/keys).

From the repository root, start the API in one terminal.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Open `backend/.env` in your editor and replace the empty key with your own value. For example

```dotenv
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
```

Use a model available to your Groq account. The `.env` file is ignored by Git. Keep the key on the backend and never commit it. Restart the API after changing these values.

```bash
uvicorn app.main:app --reload --port 8000
```

From the repository root in another terminal, start the UI.

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). API documentation is at [http://localhost:8000/docs](http://localhost:8000/docs). SQLite creates `backend/focusflow.db` on first use. Notes are sent to Groq for analysis, so use fictional data for demos.

On Windows PowerShell, activate the virtual environment with `.\.venv\Scripts\Activate.ps1` and copy the example with `Copy-Item .env.example .env`.

### Troubleshooting

| Problem | What to check |
| --- | --- |
| The page cannot load actions or notes | Check that the API is running on port 8000. Open `/docs` at the API address above. |
| Analysis says the key is missing | Check `backend/.env` and restart Uvicorn from the `backend` folder. |
| The configured model is unavailable | Set `GROQ_MODEL` to a chat model available in your Groq account and restart the API. |
| The AI service is busy | Wait briefly and retry. Check your Groq usage limits if it persists. |
| Port 5173 is already in use | Stop the other Vite process and restart the UI. The API allows requests from `http://localhost:5173`. |

## Try the samples

Paste each file from `samples/` into **New note**, select **Analyse notes**, review the output and save it.

| Sample | What to inspect |
| --- | --- |
| [Team meeting](samples/team-meeting.txt) | Named owners and explicit dates |
| [Client call](samples/client-call.txt) | A task with no agreed owner or date |
| [Personal notes](samples/personal-notes.txt) | An event date that should not automatically become a task deadline |

Use the action filters to inspect due dates and mark a task done. Model output can vary, so check the suggestions before saving.

## Check the code

With the backend virtual environment active, run from `backend`.

```bash
python -m pytest -q
```

Run from `frontend`.

```bash
npm run build
```

Backend tests use temporary databases and mocked provider responses. They do not require a Groq key.

## How it works

React and TypeScript provide the editor and review screens. FastAPI validates requests with Pydantic. The analysis endpoint asks Groq for a summary and suggested actions. The reconciliation step checks source passages and resolves supported date wording in Python. The save endpoint stores the reviewed note and its actions in SQLite.

The model can miss or misinterpret a task. Source matching is a text heuristic, so a matched passage still needs human review. The app is a local, single-user workspace.

## Decisions

- **SQLite** keeps setup simple and persists notes and actions across restarts.
- **Review before saving** gives the user control over uncertain owners, dates and suggestions.
- **Source matching** makes it possible to inspect why an action was suggested. Unsupported actions remain visible for review.
- **Python date resolution** uses the current South African date for relative deadlines. Ambiguous wording stays blank.

## AI assistance

I used AI to help scaffold the application, explore the API and UI design, and develop tests. I reviewed the changes, exercised the endpoints in Swagger and refined the extraction rules.

One issue appeared when notes said Monday and Tuesday. The model returned a Sunday date for Tuesday. I moved date calculation into Python and added tests with a fixed reference date. The model now extracts the deadline wording for the application to resolve.

## With more time

I would add editing for saved actions, clearer handling of ambiguous dates and a larger set of labelled examples to measure extraction quality. A shared deployment would also need authentication, per-user storage and a review of how notes are handled by the model provider.
