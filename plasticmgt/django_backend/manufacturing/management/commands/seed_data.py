from django.core.management.base import BaseCommand
from manufacturing.models import RawMaterial, Product


class Command(BaseCommand):
    help = 'Seed initial products and raw materials'

    def handle(self, *args, **kwargs):
        # Clear existing
        RawMaterial.objects.all().delete()
        Product.objects.all().delete()

        # Raw Materials
        materials = [
            {'name': 'HDPE Pellets', 'unit': 'kg', 'cost_per_unit': 1.2, 'available_quantity': 5000},
            {'name': 'PVC Resin', 'unit': 'kg', 'cost_per_unit': 0.95, 'available_quantity': 3000},
            {'name': 'Polypropylene Granules', 'unit': 'kg', 'cost_per_unit': 1.05, 'available_quantity': 4000},
            {'name': 'PET Flakes', 'unit': 'kg', 'cost_per_unit': 0.85, 'available_quantity': 6000},
            {'name': 'LDPE Film Grade', 'unit': 'kg', 'cost_per_unit': 1.35, 'available_quantity': 2500},
        ]
        for m in materials:
            RawMaterial.objects.create(**m)
        self.stdout.write(self.style.SUCCESS(f'Created {len(materials)} raw materials'))

        # Products
        products = [
            {'name': 'Water Storage Tank (500L)', 'description': 'Heavy-duty HDPE water storage tank, UV resistant', 'image': '🪣', 'material_per_unit': 25, 'selling_price': 85, 'labor_cost_per_unit': 8, 'overhead_per_unit': 5, 'category': 'Storage'},
            {'name': 'PVC Pipe (3m)', 'description': 'Standard PVC drainage pipe, 110mm diameter', 'image': '🔧', 'material_per_unit': 4.5, 'selling_price': 12, 'labor_cost_per_unit': 1.5, 'overhead_per_unit': 0.8, 'category': 'Piping'},
            {'name': 'Plastic Chair', 'description': 'Stackable polypropylene chair, commercial grade', 'image': '🪑', 'material_per_unit': 3.2, 'selling_price': 18, 'labor_cost_per_unit': 2.5, 'overhead_per_unit': 1.2, 'category': 'Furniture'},
            {'name': 'Jerry Can (20L)', 'description': 'Food-grade HDPE jerry can with sealed cap', 'image': '🫙', 'material_per_unit': 1.8, 'selling_price': 6.5, 'labor_cost_per_unit': 0.8, 'overhead_per_unit': 0.4, 'category': 'Containers'},
            {'name': 'Plastic Crate', 'description': 'Heavy-duty stackable storage crate for logistics', 'image': '📦', 'material_per_unit': 5, 'selling_price': 22, 'labor_cost_per_unit': 3, 'overhead_per_unit': 1.5, 'category': 'Storage'},
            {'name': 'Dustbin (120L)', 'description': 'Wheeled waste bin with hinged lid, HDPE', 'image': '🗑️', 'material_per_unit': 8, 'selling_price': 35, 'labor_cost_per_unit': 4, 'overhead_per_unit': 2, 'category': 'Waste Management'},
            {'name': 'PET Bottle Preform', 'description': '28mm neck PET preform for beverage bottles', 'image': '🍶', 'material_per_unit': 0.025, 'selling_price': 0.08, 'labor_cost_per_unit': 0.005, 'overhead_per_unit': 0.003, 'category': 'Packaging'},
            {'name': 'Plastic Sheet (4x8ft)', 'description': '2mm thick polypropylene corrugated sheet', 'image': '📋', 'material_per_unit': 6, 'selling_price': 28, 'labor_cost_per_unit': 3.5, 'overhead_per_unit': 2, 'category': 'Building Materials'},
        ]
        for p in products:
            Product.objects.create(**p)
        self.stdout.write(self.style.SUCCESS(f'Created {len(products)} products'))
