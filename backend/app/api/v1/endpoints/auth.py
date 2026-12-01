
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from urllib.parse import urlencode

from app.core.config import settings
from app.core.database import get_db
from app.core.google_oauth import oauth
from app.core.security import create_access_token
from app.models.user import User, UserRole
from app.api.deps import get_current_user


router = APIRouter()


@router.get("/google")
async def google_login(request: Request):
    return await oauth.google.authorize_redirect(
        request,
        settings.GOOGLE_REDIRECT_URI,
    )


@router.get("/google/callback")
async def google_callback(
    request: Request,
    db: Session = Depends(get_db),
):
    try:
        token = await oauth.google.authorize_access_token(request)
        google_user = token.get("userinfo")

        if not google_user:
            raise HTTPException(
                status_code=401,
                detail="Unable to verify Google account."
            )

        google_sub = google_user.get("sub")
        email = google_user.get("email")
        email_verified = google_user.get("email_verified")
        full_name = google_user.get("name")

        if not google_sub or not email or not email_verified:
            raise HTTPException(
                status_code=401,
                detail="Google account must have a verified email."
            )

        if not full_name:
            full_name = email.split("@")[0]

        email = email.lower().strip()

        # First look for the Google account identifier.
        user = db.query(User).filter(
            User.google_sub == google_sub
        ).first()

        if not user:
            # Support existing accounts with the same verified email.
            user = db.query(User).filter(
                User.email == email
            ).first()

            if user:
                if user.google_sub and user.google_sub != google_sub:
                    raise HTTPException(
                        status_code=409,
                        detail="This email is linked to another Google account."
                    )

                user.google_sub = google_sub
            else:
                # Automatically create a new customer.
                user = User(
                    full_name=full_name,
                    email=email,
                    google_sub=google_sub,
                    role=UserRole.CUSTOMER,
                    is_active=True,
                )
                db.add(user)

        if not user.is_active:
            raise HTTPException(
                status_code=403,
                detail="This account has been disabled."
            )

        db.commit()
        db.refresh(user)

        access_token = create_access_token(
            subject=str(user.id)
        )

        response = RedirectResponse(
            url=f"{settings.FRONTEND_URL}/checkout",
            status_code=303,
        )

        response.set_cookie(
            key="nyama_session",
            value=access_token,
            httponly=True,
            secure=settings.COOKIE_SECURE,
            samesite=settings.COOKIE_SAMESITE,
            max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            path="/",
        )

        return response

    except HTTPException:
        raise
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=401,
            detail="Google authentication failed."
        )


@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user),
):
    return {
        "id": current_user.id,
        "name": current_user.full_name,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": current_user.role.value,
        "authenticated": True,
    }


@router.post("/logout")
def logout():
    response = Response(
        content='{"message":"Logged out successfully"}',
        media_type="application/json",
    )

    response.delete_cookie(
        key="nyama_session",
        path="/",
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
    )

    return response
