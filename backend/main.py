from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import qrcode
import base64
from io import BytesIO
import datetime

app = FastAPI()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock Data
CARS = [
    {"id": 1, "brand": "Tesla", "model": "Model S", "price": 80000, "image": "https://images.unsplash.com/photo-1617788138017-80ad42243c79?auto=format&fit=crop&q=80&w=300"},
    {"id": 2, "brand": "BMW", "model": "i8", "price": 140000, "image": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=300"},
    {"id": 3, "brand": "Mercedes", "model": "AMG GT", "price": 160000, "image": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=300"},
    {"id": 4, "brand": "Audi", "model": "R8", "price": 170000, "image": "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=300"},
    {"id": 5, "brand": "Porsche", "model": "Taycan", "price": 100000, "image": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=300"},
]

class Booking(BaseModel):
    car_id: int
    client_name: str
    client_email: str
    pickup_date: str
    return_date: str

@app.get("/cars")
def get_cars(brand: Optional[str] = None):
    if brand:
        return [c for c in CARS if brand.lower() in c['brand'].lower()]
    return CARS

@app.post("/book")
def book_car(booking: Booking):
    car = next((c for c in CARS if c["id"] == booking.car_id), None)
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    # Mock sending info to client and officer
    print(f"Booking Info Sent to Client: {booking.client_email}")
    print(f"Booking Info Sent to Officer: officer@carportal.com")
    print(f"Details: {booking}")

    return {"message": "Booking successful! Information sent to client and officer.", "booking_id": 12345}

@app.get("/payment/qr")
def generate_qr(amount: float):
    # Simulated payment link
    payment_link = f"https://payment.example.com/pay?amount={amount}&currency=USD"
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(payment_link)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    
    return {"qr_code": f"data:image/png;base64,{img_str}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
