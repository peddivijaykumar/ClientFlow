
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.client import Client
from app.models.followup import FollowUp
from app.models.proposal import Proposal

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):

    # Total clients
    total_clients = db.query(func.count(Client.id)).scalar() or 0

    # New leads
    new_leads = db.query(func.count(Client.id)).filter(
        func.lower(Client.status) == "new lead"
    ).scalar() or 0

    # Active leads (excluding Won and Lost)
    active_leads = db.query(func.count(Client.id)).filter(
        func.lower(Client.status).notin_(["won", "lost"])
    ).scalar() or 0

    # Pending follow-ups
    pending_followups = db.query(
        func.count(FollowUp.id)
    ).filter(
        FollowUp.is_completed == False
    ).scalar() or 0

    # Overdue follow-ups
    now = datetime.now(timezone.utc)

    overdue_followups = db.query(
        func.count(FollowUp.id)
    ).filter(
        FollowUp.is_completed == False,
        FollowUp.followup_date < now
    ).scalar() or 0

    # Total proposal value
    total_proposal_value = db.query(
        func.coalesce(func.sum(Proposal.amount), 0)
    ).scalar()

    # Accepted proposals
    accepted_proposals = db.query(
        func.count(Proposal.id)
    ).filter(
        func.lower(Proposal.status) == "accepted"
    ).scalar() or 0

    # Accepted proposal value
    accepted_proposal_value = db.query(
        func.coalesce(func.sum(Proposal.amount), 0)
    ).filter(
        func.lower(Proposal.status) == "accepted"
    ).scalar()

    return {
        "total_clients": total_clients,
        "new_leads": new_leads,
        "active_leads": active_leads,
        "pending_followups": pending_followups,
        "overdue_followups": overdue_followups,
        "total_proposal_value": float(total_proposal_value),
        "accepted_proposals": accepted_proposals,
        "accepted_proposal_value": float(accepted_proposal_value)
    }
