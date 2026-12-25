# FocusFlow

FocusFlow turns messy notes into a summary and suggested actions. Review the suggestions, save them, and track tasks across notes. Missing owners and dates stay blank for review.

## Run locally

Requirements are Python 3.11+, Node.js 20+ and a Groq API key.

From the repository root, run the backend in one terminal.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Add your key to `backend/.env`, then start the API.

```bash
uvicorn app.main:app --reload --port 8000
```

In another terminal, from the repository root, run the frontend.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The API docs are at http://localhost:8000/docs. The SQLite database is created in `backend/focusflow.db` on first use. Keep your key in `.env`, which is ignored by Git. Notes are sent to Groq for analysis, so use sample text for the demo.

## Workflow

1. Paste notes and select **Analyse notes**.
2. Review the summary and actions. Edit or remove suggestions, and leave unknown owners or dates blank.
3. Save the reviewed notes. Mark actions complete and use the filters to view them.
4. Open a saved note to see its original text.

## Checks

From `backend` with the virtual environment active, run `python -m pytest`. From `frontend`, run `npm run build`.

## Sample notes

The `samples` folder contains a team meeting, a client call and personal notes. Paste each into the app and review the output. Check that missing dates and owners remain blank and that a date mentioned for an event is not automatically treated as a task deadline.

## Decisions

- React and TypeScript provide the review interface. FastAPI and Pydantic define the API and validate the model response.
- SQLite keeps notes and tasks together locally with no separate database service.
- The model suggests actions and the user reviews them before saving. Model output can miss context or invent details.

## AI assistance

AI assisted with the initial implementation and documentation. Review the generated code and record a specific mistake you observed and corrected here before submitting. The review step was added to give users a chance to correct extracted details.

## Future improvements

Add editing for saved tasks, clearer handling of ambiguous dates, and integration tests using recorded model responses. For shared use, add authentication and per-user access controls.
