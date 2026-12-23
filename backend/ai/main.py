from fastapi import FastAPI
app = FastAPI(title="GuruLearner AI foundation")
@app.get("/health")
def health():
    return {"status": "up", "model_loaded": False}
