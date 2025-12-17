from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import json
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Load product catalog
with open(ROOT_DIR / 'product_catalog_new.json', 'r') as f:
    PRODUCT_CATALOG = json.load(f)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Wellness goal to product mapping (updated for new catalog with 4 categories)
WELLNESS_MAPPING = {
    "Better gut health": {
        "dates": ["MARIYAM KING", "MAZAFATHI DATES", "SUKHARI SOFT"],
        "dryFruits": ["DRY KIWI GREEN", "FIG", "DRY AMLA"],
        "nuts": ["ALMOND", "ALMOND JUMBO", "WALNUT KERNALS"],
        "seeds": ["FLAXSEED", "CHIA SEEDS"]
    },
    "Better sleep": {
        "dates": ["MARIYAM KING", "MAZAFATHI DATES", "SAFAWI DATES"],
        "dryFruits": ["DRY BLUEBERRY", "DRY KIWI GREEN"],
        "nuts": ["WALNUT KERNALS", "WALNUT ROASTED HONEY KG", "ALMOND"],
        "seeds": ["PUMPKIN SEED DRY", "MAKHANA PLAIN"]
    },
    "Better mood": {
        "dates": ["MARIYAM KING", "ARABIAN GOLD DATES", "MAZAFATHI DATES"],
        "dryFruits": ["DRY STRAWBERRY", "DRY BLUEBERRY"],
        "nuts": ["CASHEW W240", "CASHEW W320", "ALMOND"],
        "seeds": ["CHIA SEEDS", "MAKHANA ROASTED SALTED"]
    },
    "Immunity boost": {
        "dates": ["AJWA PREMIUM", "MARIYAM KING", "MEDJOUL JUMBO"],
        "dryFruits": ["DRY BLACK BERRY", "DRY AMLA", "CRANBERRIES SLICE"],
        "nuts": ["ALMOND", "ALMOND JUMBO", "WALNUT KERNALS", "BRAZIL NUT"],
        "seeds": ["SUNFLOWER SEEDS", "CHIA SEEDS"]
    },
    "Weight management": {
        "dates": ["MEDJOOL BLACK LARGE", "DATES BARARRI", "HAMOONI DATES"],
        "dryFruits": ["DRY KIWI GREEN", "APRICOT WET"],
        "nuts": ["ALMOND", "ALMOND JUMBO", "WALNUT KERNALS"],
        "seeds": ["CHIA SEEDS", "FLAXSEED", "PUMPKIN SEED DRY"]
    },
    "Skin & hair health": {
        "dates": ["MARIYAM KING", "ARABIAN GOLD DATES", "MAZAFATHI DATES"],
        "dryFruits": ["DRY STRAWBERRY", "FIG", "APRICOT WET"],
        "nuts": ["ALMOND", "ALMOND JUMBO", "BRAZIL NUT", "WALNUT KERNALS"],
        "seeds": ["FLAXSEED", "CHIA SEEDS", "PUMPKIN SEED DRY"]
    },
    "Diabetes friendly option": {
        "dates": ["MEDJOOL BLACK LARGE", "DATES BARARRI", "HAMOONI DATES"],
        "dryFruits": ["DRY AMLA", "FIG"],
        "nuts": ["WALNUT KERNALS", "ALMOND", "PECAN NUTS"],
        "seeds": ["PUMPKIN SEED DRY", "FLAXSEED"]
    },
    "Better time during periods": {
        "dates": ["MARIYAM KING", "AJWA PREMIUM", "MAZAFATHI DATES"],
        "dryFruits": ["FIG", "DRY KIWI GREEN"],
        "nuts": ["ALMOND", "ALMOND JUMBO", "CASHEW W240"],
        "seeds": ["PUMPKIN SEED DRY", "MAKHANA ROASTED SALTED", "CHIA SEEDS"]
    }
}

# Models
class CustomerDetails(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    gender: str

class RecommendationRequest(BaseModel):
    goals: List[str]
    gender: str

class ProductItem(BaseModel):
    code: str
    name: str
    mrp: int
    category: str
    rationale: str

class RecommendationResponse(BaseModel):
    items: List[ProductItem]

class OrderItem(BaseModel):
    code: str
    name: str
    category: str
    quantity_grams: int
    mrp_per_kg: int
    line_total: float

class OrderRequest(BaseModel):
    customer: CustomerDetails
    reason: str
    goals: List[str]
    items: List[OrderItem]
    duration_weeks: int
    grand_total: float

class OrderResponse(BaseModel):
    order_id: str
    customer: CustomerDetails
    items: List[OrderItem]
    duration_weeks: int
    grand_total: float
    timestamp: str

# Helper functions
def get_product_by_code(code: str, category: str):
    """Get product details from catalog by code and category"""
    products = PRODUCT_CATALOG.get(category, [])
    for product in products:
        if product['code'] == code:
            return product
    return None

def get_alternatives_by_category(category: str, exclude_code: str = None):
    """Get alternative products from same category"""
    products = PRODUCT_CATALOG.get(category, [])
    if exclude_code:
        products = [p for p in products if p['code'] != exclude_code]
    return products[:10]  # Return max 10 alternatives

def select_best_product(codes: List[str], category: str):
    """Select the best product from a list of codes"""
    for code in codes:
        product = get_product_by_code(code, category)
        if product:
            return product
    # Fallback to first available product in category
    products = PRODUCT_CATALOG.get(category, [])
    return products[0] if products else None

# API Routes
@api_router.post("/recommendations", response_model=RecommendationResponse)
async def get_recommendations(request: RecommendationRequest):
    """Generate product recommendations based on wellness goals - 4 items: 1 Date + 1 Dry Fruit + 1 Nut + 1 Seed"""
    try:
        # Collect unique candidates from all selected goals
        date_candidates = set()
        dry_fruit_candidates = set()
        nut_candidates = set()
        seed_candidates = set()
        
        goal_rationales = {}
        
        for goal in request.goals:
            if goal in WELLNESS_MAPPING:
                mapping = WELLNESS_MAPPING[goal]
                date_candidates.update(mapping.get("dates", []))
                dry_fruit_candidates.update(mapping.get("dryFruits", []))
                nut_candidates.update(mapping.get("nuts", []))
                seed_candidates.update(mapping.get("seeds", []))
                goal_rationales[goal] = goal
        
        # Select 1 from each category
        date_product = select_best_product(list(date_candidates), "dates")
        dry_fruit_product = select_best_product(list(dry_fruit_candidates), "dryFruits")
        nut_product = select_best_product(list(nut_candidates), "nuts")
        seed_product = select_best_product(list(seed_candidates), "seeds")
        
        if not date_product or not dry_fruit_product or not nut_product or not seed_product:
            raise HTTPException(status_code=404, detail="Could not generate complete recommendation")
        
        # Create response with rationales
        primary_goal = request.goals[0] if request.goals else "wellness"
        
        items = [
            ProductItem(
                code=date_product['code'],
                name=date_product['name'],
                mrp=date_product['mrp'],
                category="dates",
                rationale=f"Natural energy & fiber for {primary_goal.lower()}"
            ),
            ProductItem(
                code=dry_fruit_product['code'],
                name=dry_fruit_product['name'],
                mrp=dry_fruit_product['mrp'],
                category="dryFruits",
                rationale=f"Rich in antioxidants for {primary_goal.lower()}"
            ),
            ProductItem(
                code=nut_product['code'],
                name=nut_product['name'],
                mrp=nut_product['mrp'],
                category="nuts",
                rationale=f"Protein & healthy fats for {primary_goal.lower()}"
            ),
            ProductItem(
                code=seed_product['code'],
                name=seed_product['name'],
                mrp=seed_product['mrp'],
                category="seeds",
                rationale=f"Essential omega-3 & minerals for {primary_goal.lower()}"
            )
        ]
        
        return RecommendationResponse(items=items)
            ProductItem(
                code=seed_product['code'],
                name=seed_product['name'],
                mrp=seed_product['mrp'],
                category="seeds",
                rationale=f"Essential omega-3 & minerals for {primary_goal.lower()}"
            )
        ]
        
        return RecommendationResponse(items=items)
    
    except Exception as e:
        logging.error(f"Error generating recommendations: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/alternatives/{category}")
async def get_alternatives(category: str, exclude: Optional[str] = None):
    """Get alternative products from same category"""
    alternatives = get_alternatives_by_category(category, exclude)
    return {"alternatives": alternatives}

@api_router.post("/orders", response_model=OrderResponse)
async def create_order(order: OrderRequest):
    """Create and save order"""
    try:
        order_id = str(uuid.uuid4())[:8].upper()
        timestamp = datetime.now(timezone.utc).isoformat()
        
        # Prepare order document for MongoDB
        order_doc = {
            "order_id": order_id,
            "customer": order.customer.model_dump(),
            "reason": order.reason,
            "goals": order.goals,
            "items": [item.model_dump() for item in order.items],
            "duration_weeks": order.duration_weeks,
            "grand_total": order.grand_total,
            "timestamp": timestamp
        }
        
        # Save to MongoDB
        await db.orders.insert_one(order_doc)
        
        return OrderResponse(
            order_id=order_id,
            customer=order.customer,
            items=order.items,
            duration_weeks=order.duration_weeks,
            grand_total=order.grand_total,
            timestamp=timestamp
        )
    
    except Exception as e:
        logging.error(f"Error creating order: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str):
    """Get order by ID"""
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@api_router.get("/orders")
async def get_all_orders():
    """Get all orders for export/analytics"""
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    return {"orders": orders}

@api_router.get("/")
async def root():
    return {"message": "Farmkin Shop-in-Shop API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
