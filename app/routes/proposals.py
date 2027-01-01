
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.client import Client
from app.models.proposal import Proposal
from app.schemas.proposal import (
    ProposalCreate,
    ProposalUpdate,
    ProposalResponse
)

router = APIRouter(
    prefix="/proposals",
    tags=["Proposals"]
)


# CREATE PROPOSAL
@router.post(
    "/",
    response_model=ProposalResponse,
    status_code=status.HTTP_201_CREATED
)
def create_proposal(
    proposal_data: ProposalCreate,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(
        Client.id == proposal_data.client_id
    ).first()

    if not client:
        raise HTTPException(
            status_code=404,
            detail="Client not found."
        )

    new_proposal = Proposal(**proposal_data.model_dump())

    db.add(new_proposal)
    db.commit()
    db.refresh(new_proposal)

    return new_proposal


# GET ALL PROPOSALS
@router.get("/", response_model=list[ProposalResponse])
def get_proposals(db: Session = Depends(get_db)):
    return db.query(Proposal).order_by(
        Proposal.created_at.desc()
    ).all()


# GET PROPOSALS FOR A CLIENT
@router.get(
    "/client/{client_id}",
    response_model=list[ProposalResponse]
)
def get_client_proposals(
    client_id: int,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(
        Client.id == client_id
    ).first()

    if not client:
        raise HTTPException(
            status_code=404,
            detail="Client not found."
        )

    return db.query(Proposal).filter(
        Proposal.client_id == client_id
    ).order_by(Proposal.created_at.desc()).all()


# GET PROPOSAL BY ID
@router.get("/{proposal_id}", response_model=ProposalResponse)
def get_proposal(
    proposal_id: int,
    db: Session = Depends(get_db)
):
    proposal = db.query(Proposal).filter(
        Proposal.id == proposal_id
    ).first()

    if not proposal:
        raise HTTPException(
            status_code=404,
            detail="Proposal not found."
        )

    return proposal


# UPDATE PROPOSAL
@router.put("/{proposal_id}", response_model=ProposalResponse)
def update_proposal(
    proposal_id: int,
    proposal_data: ProposalUpdate,
    db: Session = Depends(get_db)
):
    proposal = db.query(Proposal).filter(
        Proposal.id == proposal_id
    ).first()

    if not proposal:
        raise HTTPException(
            status_code=404,
            detail="Proposal not found."
        )

    update_data = proposal_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(proposal, key, value)

    db.commit()
    db.refresh(proposal)

    return proposal


# DELETE PROPOSAL
@router.delete("/{proposal_id}")
def delete_proposal(
    proposal_id: int,
    db: Session = Depends(get_db)
):
    proposal = db.query(Proposal).filter(
        Proposal.id == proposal_id
    ).first()

    if not proposal:
        raise HTTPException(
            status_code=404,
            detail="Proposal not found."
        )

    db.delete(proposal)
    db.commit()

    return {
        "message": "Proposal deleted successfully."
    }
