import os
from datetime import datetime
from decimal import Decimal

from mcp.server.fastmcp import FastMCP
from sqlalchemy.exc import IntegrityError

from app.database import SessionLocal
from app.models import Client, FollowUp, Proposal


mcp = FastMCP(
    "ClientFlow MCP Server",
    host="0.0.0.0",
    port=int(os.getenv("PORT", 8001)),
    stateless_http=True
)


# ==========================================
# CLIENT TOOLS
# ==========================================

@mcp.tool()
def list_clients():
    """Retrieve all registered clients from ClientFlow."""

    db = SessionLocal()

    try:
        clients = db.query(Client).order_by(Client.id.desc()).all()

        return [
            {
                "id": c.id,
                "name": c.name,
                "email": c.email,
                "phone": c.phone,
                "company": c.company,
                "requirements": c.requirements,
                "status": c.status
            }
            for c in clients
        ]

    finally:
        db.close()


@mcp.tool()
def create_client(
    name: str,
    email: str,
    phone: str = "",
    company: str = "",
    requirements: str = "",
    status: str = "New Lead"
):
    """Create a new client in ClientFlow."""

    db = SessionLocal()

    try:
        existing = db.query(Client).filter(
            Client.email == email
        ).first()

        if existing:
            return {
                "success": False,
                "message": "A client with this email already exists."
            }

        client = Client(
            name=name,
            email=email,
            phone=phone or None,
            company=company or None,
            requirements=requirements or None,
            status=status
        )

        db.add(client)
        db.commit()
        db.refresh(client)

        return {
            "success": True,
            "message": "Client created successfully.",
            "client_id": client.id,
            "name": client.name
        }

    except IntegrityError:
        db.rollback()
        return {
            "success": False,
            "message": "A client with this email already exists."
        }

    finally:
        db.close()


# ==========================================
# FOLLOW-UP TOOLS
# ==========================================

@mcp.tool()
def list_followups():
    """Retrieve all follow-ups with their associated client names."""

    db = SessionLocal()

    try:
        results = (
            db.query(FollowUp, Client.name)
            .join(Client, FollowUp.client_id == Client.id)
            .order_by(FollowUp.followup_date.asc())
            .all()
        )

        return [
            {
                "id": f.id,
                "client_id": f.client_id,
                "client_name": client_name,
                "title": f.title,
                "notes": f.notes,
                "followup_date": f.followup_date.isoformat(),
                "is_completed": f.is_completed
            }
            for f, client_name in results
        ]

    finally:
        db.close()


@mcp.tool()
def create_followup(
    client_id: int,
    title: str,
    followup_date: str,
    notes: str = ""
):
    """
    Schedule a follow-up for a client.
    Provide followup_date in ISO format, for example:
    2027-01-05T10:30:00
    """

    db = SessionLocal()

    try:
        client = db.query(Client).filter(
            Client.id == client_id
        ).first()

        if not client:
            return {
                "success": False,
                "message": "Client not found."
            }

        try:
            parsed_date = datetime.fromisoformat(followup_date)
        except ValueError:
            return {
                "success": False,
                "message": "Invalid date. Use ISO format: YYYY-MM-DDTHH:MM:SS"
            }

        followup = FollowUp(
            client_id=client_id,
            title=title,
            notes=notes or None,
            followup_date=parsed_date
        )

        db.add(followup)
        db.commit()
        db.refresh(followup)

        return {
            "success": True,
            "message": "Follow-up scheduled successfully.",
            "followup_id": followup.id,
            "client_name": client.name,
            "followup_date": followup.followup_date.isoformat()
        }

    finally:
        db.close()


@mcp.tool()
def complete_followup(followup_id: int):
    """Mark an existing follow-up as completed."""

    db = SessionLocal()

    try:
        followup = db.query(FollowUp).filter(
            FollowUp.id == followup_id
        ).first()

        if not followup:
            return {
                "success": False,
                "message": "Follow-up not found."
            }

        followup.is_completed = True
        db.commit()

        return {
            "success": True,
            "message": "Follow-up marked as completed.",
            "followup_id": followup.id
        }

    finally:
        db.close()


# ==========================================
# PROPOSAL TOOLS
# ==========================================

@mcp.tool()
def list_proposals():
    """Retrieve all proposals with their associated client names."""

    db = SessionLocal()

    try:
        results = (
            db.query(Proposal, Client.name)
            .join(Client, Proposal.client_id == Client.id)
            .order_by(Proposal.id.desc())
            .all()
        )

        return [
            {
                "id": p.id,
                "client_id": p.client_id,
                "client_name": client_name,
                "title": p.title,
                "description": p.description,
                "amount": float(p.amount),
                "status": p.status
            }
            for p, client_name in results
        ]

    finally:
        db.close()


@mcp.tool()
def create_proposal(
    client_id: int,
    title: str,
    amount: float,
    description: str = "",
    status: str = "Draft"
):
    """Create a business proposal for an existing client."""

    db = SessionLocal()

    try:
        client = db.query(Client).filter(
            Client.id == client_id
        ).first()

        if not client:
            return {
                "success": False,
                "message": "Client not found."
            }

        if amount <= 0:
            return {
                "success": False,
                "message": "Proposal amount must be greater than zero."
            }

        proposal = Proposal(
            client_id=client_id,
            title=title,
            description=description or None,
            amount=Decimal(str(amount)),
            status=status
        )

        db.add(proposal)
        db.commit()
        db.refresh(proposal)

        return {
            "success": True,
            "message": "Proposal created successfully.",
            "proposal_id": proposal.id,
            "client_name": client.name,
            "amount": float(proposal.amount),
            "status": proposal.status
        }

    finally:
        db.close()


@mcp.tool()
def update_proposal_status(
    proposal_id: int,
    status: str
):
    """Update a proposal status: Draft, Sent, Accepted, or Rejected."""

    allowed_statuses = [
        "Draft",
        "Sent",
        "Accepted",
        "Rejected"
    ]

    if status not in allowed_statuses:
        return {
            "success": False,
            "message": f"Invalid status. Choose from: {allowed_statuses}"
        }

    db = SessionLocal()

    try:
        proposal = db.query(Proposal).filter(
            Proposal.id == proposal_id
        ).first()

        if not proposal:
            return {
                "success": False,
                "message": "Proposal not found."
            }

        proposal.status = status
        db.commit()

        return {
            "success": True,
            "message": "Proposal status updated successfully.",
            "proposal_id": proposal.id,
            "new_status": proposal.status
        }

    finally:
        db.close()


# ==========================================
# START MCP SERVER
# ==========================================

if __name__ == "__main__":
    mcp.run(transport="streamable-http")
