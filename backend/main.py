from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import fitz
import os
import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

model = SentenceTransformer("all-MiniLM-L6-v2")
index = faiss.IndexFlatL2(384)
chunks_db = []

# -------- Utils --------
def extract_text(pdf_path):
    doc = fitz.open(pdf_path)
    text = ""
    for page in doc:
        text += page.get_text()
    return text

def chunk_text(text, size=400):
    words = text.split()
    return [" ".join(words[i:i+size]) for i in range(0, len(words), size)]

# -------- APIs --------
@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    path = os.path.join(UPLOAD_DIR, file.filename)
    with open(path, "wb") as f:
        f.write(await file.read())

    text = extract_text(path)
    chunks = chunk_text(text)

    embeddings = model.encode(chunks)
    index.add(np.array(embeddings))
    chunks_db.extend(chunks)

    return {"status": "Uploaded & Indexed"}

@app.post("/ask")
async def ask(question: str = Form(...)):
    q_emb = model.encode([question])
    D, I = index.search(np.array(q_emb), 3)

    answer = " ".join([chunks_db[i] for i in I[0]])
    return {"answer": answer[:700]}

@app.get("/summary")
async def summary():
    full = " ".join(chunks_db)
    return {"summary": full[:1000]}

@app.get("/quiz")
async def quiz():
    quiz = []
    for i, c in enumerate(chunks_db[:5]):
        quiz.append({
            "question": f"What is explained in section {i+1}?",
            "answer": c[:200]
        })
    return {"quiz": quiz}
