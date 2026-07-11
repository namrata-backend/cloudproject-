from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load .env file variables into Python environment
load_dotenv()

# Create the FastAPI app instance
app = FastAPI(
    title="NamoBlog API",
    description="Study platform blog API built with FastAPI",
    version="1.0.0"
)

# CORS settings — allows frontend to talk to backend
# Without this, browser will block API calls from React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React runs on port 5173
    allow_credentials=True,
    allow_methods=["*"],   # allow GET, POST, PUT, DELETE
    allow_headers=["*"],   # allow all headers
)

# Root route — just to test if server is running
@app.get("/")
async def root():
    return {
        "message": "Welcome to NamoBlog API",
        "status": "running"
    }

# Health check route
@app.get("/health")
async def health_check():
    return {"status": "ok"}
