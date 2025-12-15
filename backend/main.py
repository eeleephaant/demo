from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from pydantic import BaseModel
from typing import List, Optional
from contextlib import asynccontextmanager
from service import (
    login_user, register_user, get_shipments, create_ship_request,
    approve_shipment, reject_shipment, delete_shipment, try_connect
)

security = HTTPBasic()

@asynccontextmanager
async def lifespan(app: FastAPI):
    await try_connect()
    yield
    pass

app = FastAPI(title="Грузовозофф API", lifespan=lifespan)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    login: str
    password: str

class RegisterRequest(BaseModel):
    login: str
    password: str
    full_name: str
    email: str

class ShipmentCreateRequest(BaseModel):
    departure_date: str
    mass: int
    dimension: str
    dest_address: str
    shipping_address: str
    type: str

class ShipmentResponse(BaseModel):
    id: int
    departure_date: Optional[str]
    mass: Optional[int]
    dimension: Optional[str]
    dest_address: Optional[str]
    shipping_address: Optional[str]
    type: Optional[str]
    approved_at: Optional[str]
    user_id: Optional[int]

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    login: str
    role: str


async def get_current_user(login: str, password: str) -> UserResponse:
    user = await login_user(login, password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    return UserResponse(**user)


async def require_admin(current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user

@app.post("/login", response_model=UserResponse)
async def login(request: LoginRequest):
    user = await login_user(request.login, request.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    return UserResponse(**user)

@app.post("/register")
async def register(request: RegisterRequest):
    success = await register_user(request.login, request.password, request.full_name, request.email)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already exists"
        )
    return {"message": "User registered successfully"}

@app.get("/shipments", response_model=List[ShipmentResponse])
async def read_shipments(current_user: UserResponse = Depends(get_current_user)):
    shipments = await get_shipments(current_user.id, current_user.role)
    return [ShipmentResponse(**s) for s in shipments]

@app.post("/shipments", response_model=dict)
async def create_shipment(request: ShipmentCreateRequest, current_user: UserResponse = Depends(get_current_user)):
    shipment_id = await create_ship_request(
        request.departure_date,
        request.mass,
        request.dimension,
        request.dest_address,
        request.shipping_address,
        request.type,
        current_user.id
    )
    return {"id": shipment_id, "message": "Shipment created successfully"}

@app.put("/shipments/{shipment_id}/approve")
async def approve_shipment_endpoint(shipment_id: int, current_user: UserResponse = Depends(require_admin)):
    success = await approve_shipment(shipment_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shipment not found"
        )
    return {"message": "Shipment approved"}

@app.put("/shipments/{shipment_id}/reject")
async def reject_shipment_endpoint(shipment_id: int, current_user: UserResponse = Depends(require_admin)):
    success = await reject_shipment(shipment_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shipment not found"
        )
    return {"message": "Shipment rejected"}

@app.delete("/shipments/{shipment_id}")
async def delete_shipment_endpoint(shipment_id: int, current_user: UserResponse = Depends(require_admin)):
    success = await delete_shipment(shipment_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shipment not found"
        )
    return {"message": "Shipment deleted"}
