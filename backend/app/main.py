
from fastapi import FastAPI

from app.database import test_connection, engine, Base
from app.models import Client, FollowUp, Proposal
from app.routes.clients import router as clients_router
from app.routes.followups import router as followups_router
from app.routes.proposals import router as proposals_router
from app.routes.dashboard import router as dashboard_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ClientFlow API",
    description="Client Relationship and Sales Management Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://client-flow-aige.vercel.app",
        "https://client-flow-i0pmaqwho-peddivijaykumar0517-5142s-projects.vercel.app"
    ],
    allow_origin_regex=r"https://client-flow-[a-z0-9-]+-peddivijaykumar0517-5142s-projects\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(clients_router)
app.include_router(followups_router)
app.include_router(proposals_router)
app.include_router(dashboard_router)

@app.on_event("startup")
def startup_event():
    test_connection()

    # Create database tables if they do not exist
    Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {
        "message": "Welcome to ClientFlow API",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
