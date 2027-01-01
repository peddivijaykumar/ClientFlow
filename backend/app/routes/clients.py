
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.client import Client
from app.schemas.client import (
    ClientCreate,
    ClientUpdate,
    ClientResponse
)

router = APIRouter(
    prefix="/clients",
    tags=["Clients"]
)


# CREATE CLIENT
@router.post(
    "/",
    response_model=ClientResponse,
    status_code=status.HTTP_201_CREATED
)
def create_client(
    client_data: ClientCreate,
    db: Session = Depends(get_db)
):
    existing_client = db.query(Client).filter(
        Client.email == client_data.email
    ).first()

    if existing_client:
        raise HTTPException(
            status_code=409,
            detail="A client with this email already exists."
        )

    new_client = Client(**client_data.model_dump())

    db.add(new_client)
    db.commit()
    db.refresh(new_client)

    return new_client


# GET ALL CLIENTS
@router.get("/", response_model=list[ClientResponse])
def get_clients(db: Session = Depends(get_db)):
    return db.query(Client).order_by(
        Client.created_at.desc()
    ).all()


# GET CLIENT BY ID
@router.get("/{client_id}", response_model=ClientResponse)
def get_client(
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

    return client


# UPDATE CLIENT
@router.put("/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: int,
    client_data: ClientUpdate,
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

    update_data = client_data.model_dump(exclude_unset=True)

    if "email" in update_data:
        existing_email = db.query(Client).filter(
            Client.email == update_data["email"],
            Client.id != client_id
        ).first()

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="Another client already uses this email."
            )

    for key, value in update_data.items():
        setattr(client, key, value)

    db.commit()
    db.refresh(client)

    return client


# DELETE CLIENT
@router.delete("/{client_id}")
def delete_client(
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

    db.delete(client)
    db.commit()

    return {
        "message": "Client deleted successfully."
    }
