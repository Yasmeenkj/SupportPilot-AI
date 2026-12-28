
from backend.api.knowledge import router as knowledge_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database.connection import test_connection
from backend.api.tickets import router as ticket_router

app = FastAPI(
    title="SupportPilot AI",
    description="Intelligent AI Customer Support Automation Platform",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Home Route
@app.get("/")
def home():
    return {
        "message": "Welcome to SupportPilot AI!",
        "status": "running",
        "version": "1.0.0"
    }


# Health Check
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "SupportPilot AI"
    }


# Database Health Check
@app.get("/db-health")
def database_health():
    connected = test_connection()

    return {
        "database": "PostgreSQL",
        "connected": connected,
        "status": "healthy" if connected else "unavailable"
    }


# Register Ticket API Routes
app.include_router(ticket_router)
app.include_router(knowledge_router)