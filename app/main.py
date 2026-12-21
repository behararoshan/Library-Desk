import logging
from fastapi import FastAPI
from app.routers import auth, books, loan
from fastapi.staticfiles import StaticFiles

logging.basicConfig(level=logging.INFO)

app = FastAPI(title="LibraryDesk", version="1.0.0")

app.include_router(auth.router)
app.include_router(books.router)
app.include_router(loan.router)

@app.get("/health")
def health():
    return {"status": "ok"}


app.mount("/", StaticFiles(directory="static", html=True), name="static")