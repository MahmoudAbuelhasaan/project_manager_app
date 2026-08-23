from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True, default="")
    color = Column(String(30), default="#6366f1")  # Accent color for UI
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    usecases = relationship("UseCase", back_populates="project", cascade="all, delete-orphan", order_by="UseCase.id.desc()")


class UseCase(Base):
    __tablename__ = "usecases"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True, default="")
    color = Column(String(30), default="#6366f1")  # Accent color for UI
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    project = relationship("Project", back_populates="usecases")
    features = relationship("Feature", back_populates="usecase", cascade="all, delete-orphan", order_by="Feature.id.desc()")


class Feature(Base):
    __tablename__ = "features"

    id = Column(Integer, primary_key=True, index=True)
    usecase_id = Column(Integer, ForeignKey("usecases.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(250), nullable=False)
    description = Column(Text, nullable=True, default="")
    status = Column(String(50), default="backlog")  # backlog, in_progress, review, done
    priority = Column(String(30), default="medium")  # low, medium, high, urgent
    tag = Column(String(50), default="Feature")  # e.g. Frontend, Backend, UI/UX, Bug, Security
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    usecase = relationship("UseCase", back_populates="features")
    comments = relationship("Comment", back_populates="feature", cascade="all, delete-orphan", order_by="Comment.created_at.asc()")


class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    feature_id = Column(Integer, ForeignKey("features.id", ondelete="CASCADE"), nullable=False)
    author_name = Column(String(100), default="Team Member")
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    feature = relationship("Feature", back_populates="comments")
