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
3. Save the reviewed notes. Mark actions complete and filter the list between open and completed actions.
4. Open a saved note to see its original text.

## Checks

From `backend` with the virtual environment active, run `python -m pytest`. From `frontend`, run `npm run build`.

## Sample notes

The `samples` folder contains a team meeting, a client call and personal notes. Paste each into the app and review the output. Check that missing dates and owners remain blank and that a date mentioned for an event is not automatically treated as a task deadline.

## How suggestions are checked

Every suggested action has to point at a passage in the notes. The app checks that the passage appears word for word in the text, that it is one sentence or line, and that it contains the task's own words. A deadline is kept only when the passage contains that wording, and an owner is kept only when the passage names that person. An action that fails these checks is kept but marked unverified, so the invented details are visible in review instead of hidden.

## Decisions

- React and TypeScript provide the review interface. FastAPI and Pydantic define the API and validate the model response.
- SQLite keeps notes and tasks together locally with no separate database service. A hosted database was rejected: it needs credentials and a running service to demo a tool that should run from a clean checkout.
- The model proposes and the app verifies. Trusting the model's JSON directly was rejected: review found it keeping deadlines and owners the notes did not support.
- Unverified actions are marked, not dropped. Dropping them would quietly lose real tasks whose wording the model paraphrased; marking them puts the decision in front of the user.
- Deadlines are resolved on the server from the wording in the notes, against today's date in South Africa. Letting the model calculate dates was rejected because it cannot know today's date reliably.
- At scale, the single SQLite file becomes a hosted database with per-user rows, and analysis moves to a background job so a slow model call does not hold the request open.

## AI assistance

AI assisted with the initial implementation and documentation, and I reviewed it.

One mistake I found and fixed: the first version of the deadline check accepted a deadline whenever the action title shared a single word with the quote. In the sample personal notes, "The course starts on 2027-01-15" was accepted as the deadline for an action called "Prepare for the course", because both contain "course". That date belongs to an event, not to a task. A deadline now survives only when the quote is about that action and contains the deadline wording itself, and a test reproduces the case so it cannot come back.

The same review changed two related things. An owner the quote contradicts is now blanked rather than kept, and an action with no supporting quote is marked unverified rather than shown as confirmed.

## Future improvements

Add editing for saved tasks, clearer handling of ambiguous dates, and integration tests using recorded model responses. For shared use, add authentication and per-user access controls.
