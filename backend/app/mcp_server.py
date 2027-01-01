
import sys
from datetime import datetime
from decimal import Decimal

from mcp.server.fastmcp import FastMCP
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError

from app.database import SessionLocal, engine
from app.models import Client, FollowUp, Proposal


# ==========================================
# MCP SERVER CONFIGURATION
# ==========================================

mcp = FastMCP("ClientFlow MCP Server")


def log(message):
    print(f"[ClientFlow MCP] {message}", file=sys.stderr)


# ==========================================
# DATABASE DIAGNOSTICS
# ==========================================

@mcp.tool()
def check_database_connection():
    """
    Check which PostgreSQL database the MCP server is connected to.
    Also return the current client count.
    """

    db = SessionLocal()

    try:
        connection_info = db.execute(
            text("""
                SELECT
                    current_database(),
                    current_schema(),
                    current_user,
                    inet_server_addr()::text
            """)
        ).fetchone()

        client_count = db.query(Client).count()

        latest_clients = (
            db.query(Client.id, Client.email)
            .order_by(Client.id.desc())
            .limit(5)
            .all()
        )

        return {
            "success": True,
            "database": connection_info[0],
            "schema": connection_info[1],
            "username": connection_info[2],
            "server_address": connection_info[3],
            "configured_host": engine.url.host,
            "client_count": client_count,
            "latest_clients": [
                {
                    "id": client.id,
                    "email": client.email
                }
                for client in latest_clients
            ]
        }

    except Exception as error:
        db.rollback()
        log(f"Database diagnostic failed: {error}")

        return {
            "success": False,
            "error": str(error)
        }

    finally:
        db.close()


# ==========================================
# CLIENT TOOLS
# ==========================================

@mcp.tool()
def list_clients():
    """Retrieve all registered clients from ClientFlow."""

    db = SessionLocal()

    try:
        clients = (
            db.query(Client)
            .order_by(Client.id.desc())
            .all()
        )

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

    except Exception as error:
        db.rollback()
        log(f"List clients failed: {error}")
        return {"success": False, "message": str(error)}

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
        email = email.strip().lower()

        existing = db.query(Client).filter(
            Client.email == email
        ).first()

        if existing:
            return {
                "success": False,
                "message": "A client with this email already exists.",
                "existing_client_id": existing.id
            }

        client = Client(
            name=name.strip(),
            email=email,
            phone=phone or None,
            company=company or None,
            requirements=requirements or None,
            status=status
        )

        db.add(client)
        db.commit()
        db.refresh(client)

        log(
            f"Client created: ID={client.id}, "
            f"email={client.email}, host={engine.url.host}"
        )

        return {
            "success": True,
            "message": "Client created successfully.",
            "client_id": client.id,
            "name": client.name,
            "email": client.email
        }

    except IntegrityError as error:
        db.rollback()
        log(f"Client integrity error: {error}")

        return {
            "success": False,
            "message": "Database constraint violation. Check the client email and required fields."
        }

    except Exception as error:
        db.rollback()
        log(f"Client creation failed: {error}")

        return {
            "success": False,
            "message": str(error)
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
                "followup_date": (
                    f.followup_date.isoformat()
                    if f.followup_date else None
                ),
                "is_completed": f.is_completed
            }
            for f, client_name in results
        ]

    except Exception as error:
        db.rollback()
        log(f"List follow-ups failed: {error}")
        return {"success": False, "message": str(error)}

    finally:
        db.close()


@mcp.tool()
def create_followup(
    client_id: int,
    title: str,
    followup_date: str,
    notes: str = ""
):
    """Schedule a follow-up using ISO format: YYYY-MM-DDTHH:MM:SS."""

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
                "message": "Invalid date. Use YYYY-MM-DDTHH:MM:SS."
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

    except Exception as error:
        db.rollback()
        log(f"Create follow-up failed: {error}")
        return {"success": False, "message": str(error)}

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

    except Exception as error:
        db.rollback()
        log(f"Complete follow-up failed: {error}")
        return {"success": False, "message": str(error)}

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

    except Exception as error:
        db.rollback()
        log(f"List proposals failed: {error}")
        return {"success": False, "message": str(error)}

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

    except Exception as error:
        db.rollback()
        log(f"Create proposal failed: {error}")
        return {"success": False, "message": str(error)}

    finally:
        db.close()


@mcp.tool()
def update_proposal_status(
    proposal_id: int,
    status: str
):
    """Update an existing proposal status."""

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

    except Exception as error:
        db.rollback()
        log(f"Update proposal failed: {error}")
        return {"success": False, "message": str(error)}

    finally:
        db.close()


# ==========================================
# START MCP SERVER
# ==========================================

if __name__ == "__main__":
    log("Starting ClientFlow MCP Server using STDIO...")
    log(f"Environment file: {engine.url.host}")

    mcp.run(transport="stdio")
