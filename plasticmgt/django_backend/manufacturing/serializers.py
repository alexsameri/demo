from rest_framework import serializers
from .models import RawMaterial, Product


class RawMaterialSerializer(serializers.ModelSerializer):
    costPerUnit = serializers.DecimalField(source='cost_per_unit', max_digits=10, decimal_places=4)
    availableQuantity = serializers.DecimalField(source='available_quantity', max_digits=12, decimal_places=2)

    class Meta:
        model = RawMaterial
        fields = ['id', 'name', 'unit', 'costPerUnit', 'availableQuantity']


class ProductSerializer(serializers.ModelSerializer):
    materialPerUnit = serializers.DecimalField(source='material_per_unit', max_digits=10, decimal_places=4)
    sellingPrice = serializers.DecimalField(source='selling_price', max_digits=10, decimal_places=2)
    laborCostPerUnit = serializers.DecimalField(source='labor_cost_per_unit', max_digits=10, decimal_places=2)
    overheadPerUnit = serializers.DecimalField(source='overhead_per_unit', max_digits=10, decimal_places=2)
    totalCostPerUnit = serializers.SerializerMethodField()
    profitPerUnit = serializers.SerializerMethodField()
    profitMargin = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'image', 'category',
            'materialPerUnit', 'sellingPrice', 'laborCostPerUnit', 'overheadPerUnit',
            'totalCostPerUnit', 'profitPerUnit', 'profitMargin',
        ]

    def get_totalCostPerUnit(self, obj):
        return round(obj.total_cost_per_unit, 2)

    def get_profitPerUnit(self, obj):
        return round(obj.profit_per_unit, 2)

    def get_profitMargin(self, obj):
        return round(obj.profit_margin, 1)


class ProductCreateSerializer(serializers.ModelSerializer):
    """For creating/updating products (snake_case input)."""
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'image', 'category',
            'material_per_unit', 'selling_price', 'labor_cost_per_unit', 'overhead_per_unit',
        ]


class RawMaterialCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = RawMaterial
        fields = ['id', 'name', 'unit', 'cost_per_unit', 'available_quantity']
