"""Register / login with JWT. Owner: Dev 3. Spec: section 6 (auth).
Jira: US8 'Users table + JWT auth endpoints'. Priority: Low — do this last."""
from fastapi import APIRouter, Depends, Header, HTTPException
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from database import get_db
from models import User
from schemas import TokenOut, UserCreate, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

SECRET_KEY = "change-me-for-demo-only"
ALGORITHM = "HS256"

pwd_context = CryptContext(schemes=["bcrypt"])


@router.post("/register", response_model=UserOut, status_code=201)
def register(data: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(409, "Email already registered")
    user = User(email=data.email, password_hash=pwd_context.hash(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenOut)
def login(data: UserCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if user is None or not pwd_context.verify(data.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    token = jwt.encode({"sub": str(user.id)}, SECRET_KEY, algorithm=ALGORITHM)
    return TokenOut(access_token=token)


def get_current_user_optional(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User | None:
    """Dependency: returns the User if a valid 'Bearer <token>' header is sent, else None.
    Must NEVER raise — requests without login must keep working."""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    try:
        token = authorization.removeprefix("Bearer ")
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return db.get(User, int(payload["sub"]))
    except Exception:  # bad, forged or old token -> treat as not logged in
        return None
