from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Order
from app.schemas.schemas import OrderOut

router = APIRouter(prefix="/tracking", tags=["Public Tracking"])

@router.get("/{tracking_number}", response_model=OrderOut)
def get_public_tracking(tracking_number: str, db: Session = Depends(get_db)):
    clean_trk = tracking_number.strip().upper()
    order = db.query(Order).filter(Order.tracking_number == clean_trk).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Shipment with tracking number '{tracking_number}' was not found."
        )
    return order