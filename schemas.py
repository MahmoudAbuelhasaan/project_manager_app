from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


# ==========================
# COMMENT SCHEMAS
# ==========================
class CommentBase(BaseModel):
    author_name: Optional[str] = "Team Member"
    content: str = Field(..., min_length=1)


class CommentCreate(CommentBase):
    pass


class CommentResponse(CommentBase):
    id: int
    feature_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ==========================
# FEATURE SCHEMAS
# ==========================
class FeatureBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=250)
    description: Optional[str] = ""
    status: Optional[str] = "backlog"  # backlog, in_progress, review, done
    priority: Optional[str] = "medium"  # low, medium, high, urgent
    tag: Optional[str] = "Feature"


class FeatureCreate(FeatureBase):
    pass


class FeatureUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    tag: Optional[str] = None


class FeatureResponse(FeatureBase):
    id: int
    usecase_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    comments_count: Optional[int] = 0
    comments: Optional[List[CommentResponse]] = []

    class Config:
        from_attributes = True


# ==========================
# USE CASE SCHEMAS
# ==========================
class UseCaseBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = ""
    color: Optional[str] = "#6366f1"


class UseCaseCreate(UseCaseBase):
    pass


class UseCaseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None


class UseCaseResponse(UseCaseBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    features_count: Optional[int] = 0
    features: Optional[List[FeatureResponse]] = []

    class Config:
        from_attributes = True


# ==========================
# PROJECT SCHEMAS
# ==========================
class ProjectBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = ""
    color: Optional[str] = "#6366f1"


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None


class ProjectResponse(ProjectBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    usecases_count: Optional[int] = 0
    usecases: Optional[List[UseCaseResponse]] = []

    class Config:
        from_attributes = True
