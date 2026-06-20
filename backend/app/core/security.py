import uuid
from typing import Optional
from fastapi import Depends, HTTPException, status

class User:
    def __init__(self):
        self.id = uuid.UUID("12345678-abcd-ef01-2345-6789abcdef01")
        self.email = "admin@example.com"
        self.role = "super_admin"
        self.full_name = "Mock Admin"
        self.is_active = True

def hash_password(password: str) -> str:
    return password

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return True

def create_access_token(data: dict, expires_delta = None) -> str:
    return "mock_access_token"

def create_refresh_token(data: dict) -> str:
    return "mock_refresh_token"

def decode_token(token: str) -> dict:
    return {"sub": "12345678-abcd-ef01-2345-6789abcdef01", "type": "access"}

def get_current_user():
    return User()

def require_admin(current_user=Depends(get_current_user)):
    return current_user
