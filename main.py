import os
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

import models
import schemas
import crud
from database import engine, get_db

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Project Manager API",
    description="Trello/Linear-like Project Management API with Projects, Use Cases, Features, and Comments",
    version="2.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# PROJECTS ENDPOINTS
# ==========================================
@app.get("/api/projects", response_model=List[schemas.ProjectResponse], tags=["Projects"])
def read_projects(db: Session = Depends(get_db)):
    projects = crud.get_projects(db)
    result = []
    for p in projects:
        item = schemas.ProjectResponse.model_validate(p)
        item.usecases_count = len(p.usecases)
        result.append(item)
    return result


@app.post("/api/projects", response_model=schemas.ProjectResponse, status_code=status.HTTP_201_CREATED, tags=["Projects"])
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db)):
    db_project = crud.create_project(db, project)
    res = schemas.ProjectResponse.model_validate(db_project)
    res.usecases_count = 0
    return res


@app.get("/api/projects/{project_id}", response_model=schemas.ProjectResponse, tags=["Projects"])
def read_project(project_id: int, db: Session = Depends(get_db)):
    db_project = crud.get_project(db, project_id)
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")
    res = schemas.ProjectResponse.model_validate(db_project)
    res.usecases_count = len(db_project.usecases)
    return res


@app.put("/api/projects/{project_id}", response_model=schemas.ProjectResponse, tags=["Projects"])
def update_project(project_id: int, project_update: schemas.ProjectUpdate, db: Session = Depends(get_db)):
    updated = crud.update_project(db, project_id, project_update)
    if not updated:
        raise HTTPException(status_code=404, detail="Project not found")
    res = schemas.ProjectResponse.model_validate(updated)
    res.usecases_count = len(updated.usecases)
    return res


@app.delete("/api/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Projects"])
def delete_project(project_id: int, db: Session = Depends(get_db)):
    success = crud.delete_project(db, project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    return None


# ==========================================
# USE CASES ENDPOINTS (Under Project)
# ==========================================
@app.get("/api/projects/{project_id}/usecases", response_model=List[schemas.UseCaseResponse], tags=["Use Cases"])
def read_usecases_by_project(project_id: int, db: Session = Depends(get_db)):
    db_project = crud.get_project(db, project_id)
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    usecases = crud.get_usecases_by_project(db, project_id)
    result = []
    for uc in usecases:
        item = schemas.UseCaseResponse.model_validate(uc)
        item.features_count = len(uc.features)
        result.append(item)
    return result


@app.post("/api/projects/{project_id}/usecases", response_model=schemas.UseCaseResponse, status_code=status.HTTP_201_CREATED, tags=["Use Cases"])
def create_usecase(project_id: int, usecase: schemas.UseCaseCreate, db: Session = Depends(get_db)):
    db_project = crud.get_project(db, project_id)
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    db_usecase = crud.create_usecase(db, project_id, usecase)
    res = schemas.UseCaseResponse.model_validate(db_usecase)
    res.features_count = 0
    return res


@app.get("/api/usecases/{usecase_id}", response_model=schemas.UseCaseResponse, tags=["Use Cases"])
def read_usecase(usecase_id: int, db: Session = Depends(get_db)):
    db_usecase = crud.get_usecase(db, usecase_id)
    if not db_usecase:
        raise HTTPException(status_code=404, detail="Use Case not found")
    res = schemas.UseCaseResponse.model_validate(db_usecase)
    res.features_count = len(db_usecase.features)
    return res


@app.put("/api/usecases/{usecase_id}", response_model=schemas.UseCaseResponse, tags=["Use Cases"])
def update_usecase(usecase_id: int, usecase_update: schemas.UseCaseUpdate, db: Session = Depends(get_db)):
    updated = crud.update_usecase(db, usecase_id, usecase_update)
    if not updated:
        raise HTTPException(status_code=404, detail="Use Case not found")
    res = schemas.UseCaseResponse.model_validate(updated)
    res.features_count = len(updated.features)
    return res


@app.delete("/api/usecases/{usecase_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Use Cases"])
def delete_usecase(usecase_id: int, db: Session = Depends(get_db)):
    success = crud.delete_usecase(db, usecase_id)
    if not success:
        raise HTTPException(status_code=404, detail="Use Case not found")
    return None


# ==========================================
# FEATURES ENDPOINTS (Under Use Case)
# ==========================================
@app.get("/api/usecases/{usecase_id}/features", response_model=List[schemas.FeatureResponse], tags=["Features"])
def read_features(
    usecase_id: int,
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    db_usecase = crud.get_usecase(db, usecase_id)
    if not db_usecase:
        raise HTTPException(status_code=404, detail="Use Case not found")

    features = crud.get_features_by_usecase(db, usecase_id, status=status, priority=priority)
    result = []
    for f in features:
        item = schemas.FeatureResponse.model_validate(f)
        item.comments_count = len(f.comments)
        result.append(item)
    return result


@app.post("/api/usecases/{usecase_id}/features", response_model=schemas.FeatureResponse, status_code=status.HTTP_201_CREATED, tags=["Features"])
def create_feature(usecase_id: int, feature: schemas.FeatureCreate, db: Session = Depends(get_db)):
    db_usecase = crud.get_usecase(db, usecase_id)
    if not db_usecase:
        raise HTTPException(status_code=404, detail="Use Case not found")

    db_feature = crud.create_feature(db, usecase_id, feature)
    res = schemas.FeatureResponse.model_validate(db_feature)
    res.comments_count = 0
    return res


@app.get("/api/features/{feature_id}", response_model=schemas.FeatureResponse, tags=["Features"])
def read_feature(feature_id: int, db: Session = Depends(get_db)):
    db_feature = crud.get_feature(db, feature_id)
    if not db_feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    res = schemas.FeatureResponse.model_validate(db_feature)
    res.comments_count = len(db_feature.comments)
    return res


@app.put("/api/features/{feature_id}", response_model=schemas.FeatureResponse, tags=["Features"])
def update_feature(feature_id: int, feature_update: schemas.FeatureUpdate, db: Session = Depends(get_db)):
    updated = crud.update_feature(db, feature_id, feature_update)
    if not updated:
        raise HTTPException(status_code=404, detail="Feature not found")
    res = schemas.FeatureResponse.model_validate(updated)
    res.comments_count = len(updated.comments)
    return res


@app.delete("/api/features/{feature_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Features"])
def delete_feature(feature_id: int, db: Session = Depends(get_db)):
    success = crud.delete_feature(db, feature_id)
    if not success:
        raise HTTPException(status_code=404, detail="Feature not found")
    return None


# ==========================================
# COMMENTS ENDPOINTS (Under Feature)
# ==========================================
@app.get("/api/features/{feature_id}/comments", response_model=List[schemas.CommentResponse], tags=["Comments"])
def read_comments(feature_id: int, db: Session = Depends(get_db)):
    db_feature = crud.get_feature(db, feature_id)
    if not db_feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    return crud.get_comments_by_feature(db, feature_id)


@app.post("/api/features/{feature_id}/comments", response_model=schemas.CommentResponse, status_code=status.HTTP_201_CREATED, tags=["Comments"])
def create_comment(feature_id: int, comment: schemas.CommentCreate, db: Session = Depends(get_db)):
    db_feature = crud.get_feature(db, feature_id)
    if not db_feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    return crud.create_comment(db, feature_id, comment)


@app.delete("/api/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Comments"])
def delete_comment(comment_id: int, db: Session = Depends(get_db)):
    success = crud.delete_comment(db, comment_id)
    if not success:
        raise HTTPException(status_code=404, detail="Comment not found")
    return None


# ==========================================
# SEED INITIAL DEMO DATA
# ==========================================
@app.post("/api/seed", tags=["Utility"])
def seed_demo_data(db: Session = Depends(get_db)):
    existing = crud.get_projects(db)
    if existing:
        return {"message": "Database already contains projects", "count": len(existing)}

    # Project 1: Cloud E-Commerce Platform
    p1 = crud.create_project(db, schemas.ProjectCreate(
        title="Cloud E-Commerce Platform",
        description="Next-gen global storefront with microservices and instant checkout.",
        color="#6366f1"
    ))

    # Use Case 1.1: Authentication & User Profiles
    uc1 = crud.create_usecase(db, p1.id, schemas.UseCaseCreate(
        title="Authentication & Security Flow",
        description="OAuth2 authentication, 2FA recovery keys, and profile session management.",
        color="#38bdf8"
    ))
    f1 = crud.create_feature(db, uc1.id, schemas.FeatureCreate(
        title="OAuth2 Google & GitHub Sign-In",
        description="Integrate Social auth providers with automatic user account linking.",
        status="done",
        priority="high",
        tag="Backend"
    ))
    crud.create_comment(db, f1.id, schemas.CommentCreate(
        author_name="Sarah (Security Lead)",
        content="JWT expiration configured to 15m with refresh token rotation. Tested with Google OAuth2."
    ))
    crud.create_comment(db, f1.id, schemas.CommentCreate(
        author_name="Mahmoud",
        content="Added callback URL validation to prevent open redirect vulnerabilities."
    ))

    f2 = crud.create_feature(db, uc1.id, schemas.FeatureCreate(
        title="Two-Factor Authentication (TOTP)",
        description="Support authenticator apps like Google Authenticator or 1Password.",
        status="in_progress",
        priority="urgent",
        tag="Security"
    ))
    crud.create_comment(db, f2.id, schemas.CommentCreate(
        author_name="David (DevOps)",
        content="Testing TOTP secret encryption using AES-GCM-256."
    ))

    f3 = crud.create_feature(db, uc1.id, schemas.FeatureCreate(
        title="Passwordless Magic Link Email Dispatch",
        description="Send one-time sign-in link via Resend API with 10-minute expiry.",
        status="review",
        priority="medium",
        tag="Backend"
    ))

    # Use Case 1.2: Checkout & Payment Gateway
    uc2 = crud.create_usecase(db, p1.id, schemas.UseCaseCreate(
        title="Checkout & Payment Processing",
        description="Multi-currency Stripe integration, coupon codes, and automated tax calculations.",
        color="#10b981"
    ))
    f4 = crud.create_feature(db, uc2.id, schemas.FeatureCreate(
        title="Stripe 1-Click Checkout & Apple Pay",
        description="Support Payment Request API for native Apple Pay and Google Pay drawers.",
        status="in_progress",
        priority="urgent",
        tag="Payments"
    ))
    crud.create_comment(db, f4.id, schemas.CommentCreate(
        author_name="Alex (Fintech)",
        content="Apple Pay merchant domain verification certificate validated in test mode."
    ))

    # Project 2: AI Mobile Companion
    p2 = crud.create_project(db, schemas.ProjectCreate(
        title="AI Mobile Companion App",
        description="Cross-platform Flutter app with on-device LLM caching and voice recognition.",
        color="#ec4899"
    ))

    uc3 = crud.create_usecase(db, p2.id, schemas.UseCaseCreate(
        title="Offline Data Synchronization",
        description="Local SQLite database delta sync engine with optimistic UI updates.",
        color="#f59e0b"
    ))
    crud.create_feature(db, uc3.id, schemas.FeatureCreate(
        title="Conflict Resolution Protocol (CRDTs)",
        description="State-based CRDTs for seamless multi-device concurrent note editing.",
        status="backlog",
        priority="high",
        tag="Mobile"
    ))

    return {"message": "Demo projects, use cases, features, and comments successfully seeded!"}


# Mount Static Files
static_dir = os.path.join(os.path.dirname(__file__), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)

app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/")
def read_root():
    return FileResponse(os.path.join(static_dir, "index.html"))
