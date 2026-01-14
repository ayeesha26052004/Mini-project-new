"""Authentication endpoints."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ...api import deps
from ...core.security import create_access_token, verify_password
from ...services.users import create_user, get_user_by_email
from ...schemas import auth as auth_schemas
from ...schemas.user import UserCreate, UserRead
from ...models.user import User

router = APIRouter()


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def register_user(
    user_in: UserCreate,
    session: AsyncSession = Depends(deps.get_db_session),
):
    # Normalize email to lowercase
    normalized_email = user_in.email.lower()
    existing = await get_user_by_email(session, normalized_email)
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
    normalized_input = user_in.copy(update={"role": "user", "email": normalized_email})
    user = await create_user(session, normalized_input)
    return user


@router.post("/login", response_model=auth_schemas.TokenResponse)
async def login_user(
    login_request: auth_schemas.LoginRequest,
    session: AsyncSession = Depends(deps.get_db_session),
):
    # Normalize email to lowercase for case-insensitive login
    normalized_email = login_request.email.lower()
    user = await get_user_by_email(session, normalized_email)
    if user is None or not verify_password(login_request.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token(str(user.id))
    return auth_schemas.TokenResponse(access_token=token)


@router.get("/me", response_model=UserRead)
async def read_current_user(current_user: User = Depends(deps.get_current_user)) -> User:
    """Return the authenticated user's profile."""

    return current_user
