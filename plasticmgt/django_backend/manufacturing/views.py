import math
from decimal import Decimal
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from .models import RawMaterial, Product
from .serializers import (
    RawMaterialSerializer, ProductSerializer,
    ProductCreateSerializer, RawMaterialCreateSerializer,
)


class DashboardView(APIView):
    """
    GET /api/dashboard/
    Returns all stats computed on the server:
    - total products, materials
    - average profit margin across all products
    - total material stock
    - product summaries and material stock levels
    """
    def get(self, request):
        products = Product.objects.all()
        materials = RawMaterial.objects.all()

        # Compute average profit margin on server
        margins = [p.profit_margin for p in products]
        avg_margin = round(sum(margins) / len(margins), 0) if margins else 0

        total_stock = sum(float(m.available_quantity) for m in materials)

        return Response({
            'totalProducts': products.count(),
            'totalRawMaterials': materials.count(),
            'avgProfitMargin': avg_margin,
            'totalMaterialStock': total_stock,
            'products': [
                {
                    'id': str(p.id),
                    'name': p.name,
                    'image': p.image,
                    'category': p.category,
                    'sellingPrice': float(p.selling_price),
                }
                for p in products[:10]
            ],
            'materials': [
                {
                    'id': str(m.id),
                    'name': m.name,
                    'unit': m.unit,
                    'availableQuantity': float(m.available_quantity),
                    'maxCapacity': 6000,
                }
                for m in materials
            ],
        })


class ProductListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/products/  → list with computed margins
    POST /api/products/  → create new product
    """
    queryset = Product.objects.all()

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ProductCreateSerializer
        return ProductSerializer


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return ProductCreateSerializer
        return ProductSerializer


class MaterialListCreateView(generics.ListCreateAPIView):
    queryset = RawMaterial.objects.all()

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return RawMaterialCreateSerializer
        return RawMaterialSerializer


class MaterialDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = RawMaterial.objects.all()

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return RawMaterialCreateSerializer
        return RawMaterialSerializer


class CalculateAllocationView(APIView):
    """
    POST /api/calculate/allocation/
    
    All calculation logic lives HERE on the backend:
    - units_produced = floor(material_quantity / material_per_unit)
    - waste = material_quantity - (units_produced * material_per_unit)
    - total_cost = total_quantity * material.cost_per_unit
    
    Request body:
    {
        "materialId": "uuid",
        "totalQuantity": 100,
        "allocations": [
            {"productId": "uuid", "quantity": 50},
            {"productId": "uuid", "quantity": 30}
        ]
    }
    """
    def post(self, request):
        material_id = request.data.get('materialId')
        total_quantity = Decimal(str(request.data.get('totalQuantity', 0)))
        allocs = request.data.get('allocations', [])

        try:
            material = RawMaterial.objects.get(pk=material_id)
        except RawMaterial.DoesNotExist:
            return Response({'error': 'Material not found'}, status=status.HTTP_404_NOT_FOUND)

        results = []
        total_allocated = Decimal('0')

        for alloc in allocs:
            try:
                product = Product.objects.get(pk=alloc['productId'])
            except Product.DoesNotExist:
                continue

            qty = Decimal(str(alloc.get('quantity', 0)))
            material_per_unit = product.material_per_unit
            units_produced = int(qty / material_per_unit) if material_per_unit > 0 else 0
            waste = float(qty - (units_produced * material_per_unit))
            total_allocated += qty

            results.append({
                'productId': str(product.id),
                'productName': product.name,
                'productImage': product.image,
                'materialUsed': float(qty),
                'unitsProduced': units_produced,
                'materialPerUnit': float(material_per_unit),
                'waste': round(waste, 4),
            })

        total_cost = float(total_quantity * material.cost_per_unit)

        return Response({
            'allocations': results,
            'summary': {
                'totalMaterial': float(total_quantity),
                'totalAllocated': float(total_allocated),
                'remaining': float(total_quantity - total_allocated),
                'totalMaterialCost': round(total_cost, 2),
                'materialUnit': material.unit,
            },
        })


class CalculateAccountingView(APIView):
    """
    POST /api/calculate/accounting/
    
    All P&L calculations on the backend:
    - materialCost = units * material_per_unit * material.cost_per_unit
    - laborCost = units * labor_cost_per_unit
    - overheadCost = units * overhead_per_unit
    - totalCost = materialCost + laborCost + overheadCost
    - revenue = units * selling_price
    - profit = revenue - totalCost
    - profitMargin = (profit / revenue) * 100
    
    Request body:
    {
        "materialId": "uuid",
        "quantities": {"product_uuid": 10, "product_uuid": 20}
    }
    """
    def post(self, request):
        material_id = request.data.get('materialId')
        quantities = request.data.get('quantities', {})

        try:
            material = RawMaterial.objects.get(pk=material_id)
        except RawMaterial.DoesNotExist:
            return Response({'error': 'Material not found'}, status=status.HTTP_404_NOT_FOUND)

        entries = []
        total_units = 0
        total_cost = Decimal('0')
        total_revenue = Decimal('0')
        total_profit = Decimal('0')

        for product in Product.objects.all():
            units = int(quantities.get(str(product.id), 0))
            mat_cost = Decimal(str(units)) * product.material_per_unit * material.cost_per_unit
            labor = Decimal(str(units)) * product.labor_cost_per_unit
            overhead = Decimal(str(units)) * product.overhead_per_unit
            cost = mat_cost + labor + overhead
            revenue = Decimal(str(units)) * product.selling_price
            profit = revenue - cost
            margin = float((profit / revenue) * 100) if revenue > 0 else 0

            entries.append({
                'productId': str(product.id),
                'productName': product.name,
                'unitsProduced': units,
                'materialCost': round(float(mat_cost), 2),
                'laborCost': round(float(labor), 2),
                'overheadCost': round(float(overhead), 2),
                'totalCost': round(float(cost), 2),
                'revenue': round(float(revenue), 2),
                'profit': round(float(profit), 2),
                'profitMargin': round(margin, 1),
            })

            total_units += units
            total_cost += cost
            total_revenue += revenue
            total_profit += profit

        overall_margin = float((total_profit / total_revenue) * 100) if total_revenue > 0 else 0

        return Response({
            'entries': entries,
            'totals': {
                'units': total_units,
                'cost': round(float(total_cost), 2),
                'revenue': round(float(total_revenue), 2),
                'profit': round(float(total_profit), 2),
                'overallMargin': round(overall_margin, 1),
            },
        })
