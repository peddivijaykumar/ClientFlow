
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal


class ProposalCreate(BaseModel):
    client_id: int
    title: str
    description: Optional[str] = None
    amount: Decimal = Field(gt=0)
    status: str = "Draft"


class ProposalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[Decimal] = Field(default=None, gt=0)
    status: Optional[str] = None


class ProposalResponse(BaseModel):
    id: int
    client_id: int
    title: str
    description: Optional[str]
    amount: Decimal
    status: str
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
