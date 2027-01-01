
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class FollowUpCreate(BaseModel):
    client_id: int
    title: str
    notes: Optional[str] = None
    followup_date: datetime


class FollowUpUpdate(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None
    followup_date: Optional[datetime] = None
    is_completed: Optional[bool] = None


class FollowUpResponse(BaseModel):
    id: int
    client_id: int
    title: str
    notes: Optional[str]
    followup_date: datetime
    is_completed: bool
    created_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
