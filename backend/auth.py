"""Register / login with JWT. Owner: Dev 3. Spec: section 6 (auth).
Jira: US8 'Users table + JWT auth endpoints'. Priority: Low — do this last."""
from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session

from database import get_db
from models import User
from schemas import TokenOut, UserCreate, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

SECRET_KEY = "change-me-for-demo-only"
ALGORITHM = "HS256"


@router.post("/register", response_model=UserOut, status_code=201)
def register(data: UserCreate, db: Session = Depends(get_db)):
    # TODO (Dev 3): 409 if email exists; hash with passlib bcrypt; save User
    raise NotImplementedError


@router.post("/login", response_model=TokenOut)
def login(data: UserCreate, db: Session = Depends(get_db)):
    # TODO (Dev 3): verify password, 401 "Wrong email or password";
    #               return jwt.encode({"sub": str(user.id)}, SECRET_KEY, ALGORITHM)
    raise NotImplementedError


def get_current_user_optional(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User | None:
    """Dependency: returns the User if a valid 'Bearer <token>' header is sent, else None.
    Must NEVER raise — requests without login must keep working."""
    # TODO (Dev 3): decode token, load user; on any error return None
    return None
