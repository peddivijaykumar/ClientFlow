
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.client import Client
from app.models.followup import FollowUp
from app.schemas.followup import (
    FollowUpCreate,
    FollowUpUpdate,
    FollowUpResponse
)

router = APIRouter(
    prefix="/followups",
    tags=["Follow-ups"]
)


# CREATE FOLLOW-UP
@router.post(
    "/",
    response_model=FollowUpResponse,
    status_code=status.HTTP_201_CREATED
)
def create_followup(
    followup_data: FollowUpCreate,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(
        Client.id == followup_data.client_id
    ).first()

    if not client:
        raise HTTPException(
            status_code=404,
            detail="Client not found."
        )

    new_followup = FollowUp(**followup_data.model_dump())

    db.add(new_followup)
    db.commit()
    db.refresh(new_followup)

    return new_followup


# GET ALL FOLLOW-UPS
@router.get("/", response_model=list[FollowUpResponse])
def get_followups(db: Session = Depends(get_db)):
    return db.query(FollowUp).order_by(
        FollowUp.followup_date.asc()
    ).all()


# GET FOLLOW-UPS FOR A CLIENT
@router.get(
    "/client/{client_id}",
    response_model=list[FollowUpResponse]
)
def get_client_followups(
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

    return db.query(FollowUp).filter(
        FollowUp.client_id == client_id
    ).order_by(FollowUp.followup_date.asc()).all()


# UPDATE FOLLOW-UP
@router.put("/{followup_id}", response_model=FollowUpResponse)
def update_followup(
    followup_id: int,
    followup_data: FollowUpUpdate,
    db: Session = Depends(get_db)
):
    followup = db.query(FollowUp).filter(
        FollowUp.id == followup_id
    ).first()

    if not followup:
        raise HTTPException(
            status_code=404,
            detail="Follow-up not found."
        )

    update_data = followup_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(followup, key, value)

    db.commit()
    db.refresh(followup)

    return followup


# DELETE FOLLOW-UP
@router.delete("/{followup_id}")
def delete_followup(
    followup_id: int,
    db: Session = Depends(get_db)
):
    followup = db.query(FollowUp).filter(
        FollowUp.id == followup_id
    ).first()

    if not followup:
        raise HTTPException(
            status_code=404,
            detail="Follow-up not found."
        )

    db.delete(followup)
    db.commit()

    return {
        "message": "Follow-up deleted successfully."
    }
