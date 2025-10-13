# Farmkin Shop-in-Shop Kiosk Bot

A customer-facing kiosk web application for Farmkin shop-in-shop counters that guides customers through a personalized wellness product recommendation journey.

## Live Demo
🔗 **[https://datenut-advisor.preview.emergentagent.com](https://datenut-advisor.preview.emergentagent.com)**

## Overview

The Farmkin Shop-in-Shop Bot is a mobile/tablet-responsive kiosk application designed for in-store customer interactions. It collects customer preferences, wellness goals, and generates personalized product recommendations from the Farmkin catalog (dates, dry fruits, and seeds).

## Key Features

### 🎯 Complete Customer Flow (7 Screens)
1. **Customer Details** - Name, phone, email (optional), gender
2. **Reason for Purchase** - 5 touchable card options
3. **Wellness Goals** - Multi-select with conditional female-specific goal
4. **Personalized Recommendations** - AI-driven 3-item mix (1 Date + 1 Dry Fruit + 1 Seed)
5. **Order Summary** - Complete breakdown with edit capabilities
6. **Payment** - Placeholder UPI QR code (demo mode)
7. **Confirmation** - KOT download & CSV export

### 🎨 Design Theme
- **Color Palette**: Cream (#FFF8E1), Farm Green (#4CAF50), Warm Brown (#8D6E63)
- **Typography**: Poppins font family
- **UI Style**: Large touch-friendly cards, rounded corners, smooth animations
- **Responsive**: Optimized for mobile, tablet, and desktop kiosks

### 🧠 Recommendation Engine
- Maps wellness goals to specific product categories
- **Female-specific goal**: "Better time during periods" (only visible when gender = Female)
- Intelligent product selection from 200+ SKUs in the catalog
- Wellness goal mapping:
  - Better gut health → Date + Almond + Flax Seed
  - Better sleep → Date + Walnut + Pumpkin Seed
  - Better mood → Date + Cashew + Chia Seed
  - Immunity boost → Date + Almond/Walnut + Sunflower Seed
  - Weight management → Date + Almond + Chia/Flax Seed
  - Skin & hair health → Date + Almond/Brazil Nut + Flax/Chia Seed
  - Diabetes friendly → Date (dry varieties) + Walnut + Pumpkin Seed
  - Periods (female only) → Date + Almond + Pumpkin Seed

### 📦 Product Catalog
- **200+ SKUs** organized into 3 categories:
  - **Dates**: 44 varieties (AJWA, MEDJOOL, SUKKARI, MABROOM, etc.)
  - **Dry Fruits**: 28 varieties (Almonds, Walnuts, Cashews, Pistachios, etc.)
  - **Seeds**: 8 varieties (Chia, Flax, Pumpkin, Sunflower, etc.)
- Each product includes: ITEM_CODE, ITEM_NAME, MRP/kg
- Catalog source: `/app/backend/product_catalog.json`

### ⚙️ Smart Features
- **Quantity Controls**: Adjust grams in 50g increments (50g - 1000g), default 200g
- **Duration Selector**: 1, 2, 3, 4, or 8 weeks (default 2 weeks)
- **Alternative Products**: Swap any item with alternatives from same category
- **Dynamic Pricing**: Real-time calculation based on formula:
  ```
  Price = (Quantity_grams / 1000) × MRP_per_kg × (Duration_weeks / 2)
  ```
- **Inline Validation**: Name & phone required before proceeding
- **Step Progress**: Visual indicator (Step X of 5)

### 📄 Order Management
- **KOT (Kitchen Order Ticket)**: Downloadable PDF with complete order details
- **CSV Export**: Order data export for analytics/integration
- **Order Storage**: MongoDB-based session storage
- **Order ID**: 8-character unique identifier

## Tech Stack

### Frontend
- **Framework**: React 19
- **Styling**: Tailwind CSS + Custom CSS (cream-green-brown theme)
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **PDF Generation**: jsPDF

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB (Motor async driver)
- **API Prefix**: `/api` (all endpoints)
- **Port**: 8001 (internal)

### Key Endpoints
```
GET  /api/                              - Health check
POST /api/recommendations               - Get personalized product mix
GET  /api/alternatives/{category}       - Get alternative products
POST /api/orders                        - Create new order
GET  /api/orders/{order_id}             - Get order by ID
GET  /api/orders                        - Get all orders (export/analytics)
```

## Product Catalog Structure

The recommendation engine uses the following logic to categorize products:

### How Date SKUs are Selected
- **Date Category**: Any `ITEM_NAME` containing "DATE" or "DATES"
- **Dry Date Preference**: For diabetes-friendly recommendations, prioritizes items with "DRY DATES" in name (lower glycemic index)
- **Premium Options**: MEDJOOL, MABROOM, MARINA (higher MRP)
- **Mid-range**: SUKKARI, SAFAWI, MARIYAM varieties
- **Budget-friendly**: KALMI, AJWA CROWN, SAYAN

### Dry Fruits & Seeds Classification
- **Dry Fruits**: Almonds, Walnuts, Cashews, Pistachios, Brazil Nuts, Pecans, dried berries
- **Seeds**: Items containing "SEED" in name (Chia, Flax, Pumpkin, Sunflower, Watermelon)

## Updating the Catalog

To update the product catalog:

1. Edit `/app/backend/product_catalog.json`
2. Maintain the JSON structure:
   ```json
   {
     "dates": [{"code": "...", "name": "...", "mrp": ...}],
     "dryFruits": [{"code": "...", "name": "...", "mrp": ...}],
     "seeds": [{"code": "...", "name": "...", "mrp": ...}]
   }
   ```
3. Restart backend: `sudo supervisorctl restart backend`

**Important**: Product codes (ITEM_CODE) should be unique and match the wellness goal mappings in `server.py`.

## Environment Variables

### Backend (`/app/backend/.env`)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
```

### Frontend (`/app/frontend/.env`)
```
REACT_APP_BACKEND_URL=https://datenut-advisor.preview.emergentagent.com
```

**⚠️ Never modify these URLs** - they are configured for production deployment.

## Deployment & Services

### Start/Restart Services
```bash
sudo supervisorctl restart all          # Restart all services
sudo supervisorctl restart backend      # Restart backend only
sudo supervisorctl restart frontend     # Restart frontend only
sudo supervisorctl status               # Check service status
```

### Logs
```bash
# Backend logs
tail -f /var/log/supervisor/backend.*.log

# Frontend logs
tail -f /var/log/supervisor/frontend.*.log
```

## Export to GitHub

To export this project code:

1. Go to your Emergent dashboard
2. Navigate to the "Export to GitHub" section
3. Connect your GitHub account
4. Create a new repository: `farmkin-kiosk-bot`
5. Push the code

The complete codebase will be available in your GitHub repo for production deployment.

## Development Notes

### Adding New Wellness Goals
1. Add goal to `WellnessGoals.js` component
2. Update `WELLNESS_MAPPING` in `server.py` with product codes
3. Add goal description in recommendation logic

### Modifying Recommendation Logic
The recommendation engine is in `/app/backend/server.py` in the `get_recommendations` endpoint. Modify the `WELLNESS_MAPPING` dictionary to change product selections.

### Customizing Theme Colors
Edit CSS variables in `/app/frontend/src/App.css`:
```css
:root {
  --cream-bg: #FFF8E1;
  --farm-green: #4CAF50;
  --dark-green: #357A38;
  --accent-yellow: #FFD54F;
  --earthy-brown: #8D6E63;
}
```

## Testing

The application has been tested end-to-end with:
- ✅ Female-specific wellness goal conditional display
- ✅ Recommendation engine with multiple goal combinations
- ✅ Quantity controls (50g increments)
- ✅ Duration selection (1-8 weeks)
- ✅ Alternative product swapping
- ✅ Dynamic pricing calculations
- ✅ Order creation and storage
- ✅ PDF KOT generation
- ✅ CSV export functionality
- ✅ Payment flow (placeholder)
- ✅ Mobile/tablet responsive design

## Support

For any issues or questions:
- Check service logs: `sudo supervisorctl tail -f backend` or `frontend`
- Verify MongoDB is running: `sudo supervisorctl status mongodb`
- Ensure environment variables are correct

## License

Proprietary - Farmkin Shop-in-Shop System

---

**Built with ❤️ for Farmkin by Emergent**
