# PlastiFlow Django Backend

Complete Django + MongoDB backend for the PlastiFlow manufacturing ERP.

## Quick Start

```bash
cd django_backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data   # Load initial products & materials
python manage.py runserver
```

The API runs at `http://localhost:8000/api/`

## Frontend Connection

Set in your React `.env` (or Vite config):
```
VITE_API_BASE_URL=http://localhost:8000/api
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/` | Dashboard stats (computed on server) |
| GET | `/api/products/` | All products with computed cost/margin |
| GET | `/api/materials/` | All raw materials |
| POST | `/api/products/` | Create a new product |
| PUT | `/api/products/<id>/` | Update a product |
| DELETE | `/api/products/<id>/` | Delete a product |
| POST | `/api/materials/` | Create a new material |
| PUT | `/api/materials/<id>/` | Update a material |
| DELETE | `/api/materials/<id>/` | Delete a material |
| POST | `/api/calculate/allocation/` | Calculate material allocation |
| POST | `/api/calculate/accounting/` | Calculate P&L accounting |

## MongoDB Setup

1. Install MongoDB and start the service
2. Update `DATABASES` in `plastiflow/settings.py` with your connection string
3. Run `python manage.py migrate`
