
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime


class ClientCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    company: Optional[str] = None
    requirements: Optional[str] = None
    status: str = "New Lead"


class ClientUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    requirements: Optional[str] = None
    status: Optional[str] = None


class ClientResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: Optional[str]
    company: Optional[str]
    requirements: Optional[str]
    status: str
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
