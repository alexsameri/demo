from django.db import models
import uuid


class RawMaterial(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    unit = models.CharField(max_length=20, default='kg')
    cost_per_unit = models.DecimalField(max_digits=10, decimal_places=4)
    available_quantity = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return self.name


class Product(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    image = models.CharField(max_length=10, default='📦')  # emoji
    material_per_unit = models.DecimalField(max_digits=10, decimal_places=4)
    selling_price = models.DecimalField(max_digits=10, decimal_places=2)
    labor_cost_per_unit = models.DecimalField(max_digits=10, decimal_places=2)
    overhead_per_unit = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=100)

    def __str__(self):
        return self.name

    @property
    def avg_material_cost(self):
        """Average cost across all raw materials."""
        materials = RawMaterial.objects.all()
        if not materials.exists():
            return 0
        return float(sum(m.cost_per_unit for m in materials) / materials.count())

    @property
    def total_cost_per_unit(self):
        return float(self.material_per_unit) * self.avg_material_cost + float(self.labor_cost_per_unit) + float(self.overhead_per_unit)

    @property
    def profit_per_unit(self):
        return float(self.selling_price) - self.total_cost_per_unit

    @property
    def profit_margin(self):
        if float(self.selling_price) == 0:
            return 0
        return (self.profit_per_unit / float(self.selling_price)) * 100


class ProductionBatch(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    raw_material = models.ForeignKey(RawMaterial, on_delete=models.CASCADE)
    total_material_quantity = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return f"Batch {self.id} - {self.created_at.date()}"


class BatchAllocation(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    batch = models.ForeignKey(ProductionBatch, on_delete=models.CASCADE, related_name='allocations')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    material_quantity = models.DecimalField(max_digits=12, decimal_places=2)
    units_produced = models.IntegerField(default=0)
    waste = models.DecimalField(max_digits=10, decimal_places=4, default=0)

    def __str__(self):
        return f"{self.product.name}: {self.units_produced} units"
