from django.contrib import admin
from .models import RawMaterial, Product, ProductionBatch, BatchAllocation


@admin.register(RawMaterial)
class RawMaterialAdmin(admin.ModelAdmin):
    list_display = ('name', 'unit', 'cost_per_unit', 'available_quantity')


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'selling_price', 'material_per_unit', 'labor_cost_per_unit')


@admin.register(ProductionBatch)
class ProductionBatchAdmin(admin.ModelAdmin):
    list_display = ('id', 'raw_material', 'total_material_quantity', 'created_at')


@admin.register(BatchAllocation)
class BatchAllocationAdmin(admin.ModelAdmin):
    list_display = ('batch', 'product', 'material_quantity', 'units_produced', 'waste')
