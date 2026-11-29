# Optional API foundation
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload

# Frontend (in another terminal, at the repository root)
npm install
npm run dev
