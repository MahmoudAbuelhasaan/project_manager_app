from typing import List, Optional
from sqlalchemy.orm import Session
import models
import schemas


# ==========================================
# PROJECT CRUD
# ==========================================
def get_projects(db: Session) -> List[models.Project]:
    return db.query(models.Project).order_by(models.Project.created_at.desc()).all()


def get_project(db: Session, project_id: int) -> Optional[models.Project]:
    return db.query(models.Project).filter(models.Project.id == project_id).first()


def create_project(db: Session, project: schemas.ProjectCreate) -> models.Project:
    db_project = models.Project(
        title=project.title,
        description=project.description,
        color=project.color or "#6366f1",
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


def update_project(db: Session, project_id: int, project_update: schemas.ProjectUpdate) -> Optional[models.Project]:
    db_project = get_project(db, project_id)
    if not db_project:
        return None
    update_data = project_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_project, key, value)
    db.commit()
    db.refresh(db_project)
    return db_project


def delete_project(db: Session, project_id: int) -> bool:
    db_project = get_project(db, project_id)
    if not db_project:
        return False
    db.delete(db_project)
    db.commit()
    return True


# ==========================================
# USE CASE CRUD
# ==========================================
def get_usecases_by_project(db: Session, project_id: int) -> List[models.UseCase]:
    return db.query(models.UseCase).filter(models.UseCase.project_id == project_id).order_by(models.UseCase.created_at.desc()).all()


def get_usecase(db: Session, usecase_id: int) -> Optional[models.UseCase]:
    return db.query(models.UseCase).filter(models.UseCase.id == usecase_id).first()


def create_usecase(db: Session, project_id: int, usecase: schemas.UseCaseCreate) -> models.UseCase:
    db_usecase = models.UseCase(
        project_id=project_id,
        title=usecase.title,
        description=usecase.description,
        color=usecase.color or "#6366f1",
    )
    db.add(db_usecase)
    db.commit()
    db.refresh(db_usecase)
    return db_usecase


def update_usecase(db: Session, usecase_id: int, usecase_update: schemas.UseCaseUpdate) -> Optional[models.UseCase]:
    db_usecase = get_usecase(db, usecase_id)
    if not db_usecase:
        return None
    update_data = usecase_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_usecase, key, value)
    db.commit()
    db.refresh(db_usecase)
    return db_usecase


def delete_usecase(db: Session, usecase_id: int) -> bool:
    db_usecase = get_usecase(db, usecase_id)
    if not db_usecase:
        return False
    db.delete(db_usecase)
    db.commit()
    return True


# ==========================================
# FEATURE CRUD
# ==========================================
def get_features_by_usecase(
    db: Session,
    usecase_id: int,
    status: Optional[str] = None,
    priority: Optional[str] = None
) -> List[models.Feature]:
    query = db.query(models.Feature).filter(models.Feature.usecase_id == usecase_id)
    if status:
        query = query.filter(models.Feature.status == status)
    if priority:
        query = query.filter(models.Feature.priority == priority)
    return query.order_by(models.Feature.id.desc()).all()


def get_feature(db: Session, feature_id: int) -> Optional[models.Feature]:
    return db.query(models.Feature).filter(models.Feature.id == feature_id).first()


def create_feature(db: Session, usecase_id: int, feature: schemas.FeatureCreate) -> models.Feature:
    db_feature = models.Feature(
        usecase_id=usecase_id,
        title=feature.title,
        description=feature.description or "",
        status=feature.status or "backlog",
        priority=feature.priority or "medium",
        tag=feature.tag or "Feature",
    )
    db.add(db_feature)
    db.commit()
    db.refresh(db_feature)
    return db_feature


def update_feature(db: Session, feature_id: int, feature_update: schemas.FeatureUpdate) -> Optional[models.Feature]:
    db_feature = get_feature(db, feature_id)
    if not db_feature:
        return None
    update_data = feature_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_feature, key, value)
    db.commit()
    db.refresh(db_feature)
    return db_feature


def delete_feature(db: Session, feature_id: int) -> bool:
    db_feature = get_feature(db, feature_id)
    if not db_feature:
        return False
    db.delete(db_feature)
    db.commit()
    return True


# ==========================================
# COMMENT CRUD
# ==========================================
def get_comments_by_feature(db: Session, feature_id: int) -> List[models.Comment]:
    return db.query(models.Comment).filter(models.Comment.feature_id == feature_id).order_by(models.Comment.created_at.asc()).all()


def create_comment(db: Session, feature_id: int, comment: schemas.CommentCreate) -> models.Comment:
    db_comment = models.Comment(
        feature_id=feature_id,
        author_name=comment.author_name or "Team Member",
        content=comment.content,
    )
    db.add(db_comment)
    db.commit()
    db.refresh(db_comment)
    return db_comment


def delete_comment(db: Session, comment_id: int) -> bool:
    db_comment = db.query(models.Comment).filter(models.Comment.id == comment_id).first()
    if not db_comment:
        return False
    db.delete(db_comment)
    db.commit()
    return True
