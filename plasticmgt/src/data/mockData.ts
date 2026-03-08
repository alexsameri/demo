import { Product, RawMaterial } from "@/types/manufacturing";

export const rawMaterials: RawMaterial[] = [
  { id: "rm1", name: "HDPE Pellets", unit: "kg", costPerUnit: 1.2, availableQuantity: 5000 },
  { id: "rm2", name: "PVC Resin", unit: "kg", costPerUnit: 0.95, availableQuantity: 3000 },
  { id: "rm3", name: "Polypropylene Granules", unit: "kg", costPerUnit: 1.05, availableQuantity: 4000 },
  { id: "rm4", name: "PET Flakes", unit: "kg", costPerUnit: 0.85, availableQuantity: 6000 },
  { id: "rm5", name: "LDPE Film Grade", unit: "kg", costPerUnit: 1.35, availableQuantity: 2500 },
];

export const products: Product[] = [
  {
    id: "p1", name: "Water Storage Tank (500L)", description: "Heavy-duty HDPE water storage tank, UV resistant",
    image: "🪣", materialPerUnit: 25, sellingPrice: 85, laborCostPerUnit: 8, overheadPerUnit: 5, category: "Storage"
  },
  {
    id: "p2", name: "PVC Pipe (3m)", description: "Standard PVC drainage pipe, 110mm diameter",
    image: "🔧", materialPerUnit: 4.5, sellingPrice: 12, laborCostPerUnit: 1.5, overheadPerUnit: 0.8, category: "Piping"
  },
  {
    id: "p3", name: "Plastic Chair", description: "Stackable polypropylene chair, commercial grade",
    image: "🪑", materialPerUnit: 3.2, sellingPrice: 18, laborCostPerUnit: 2.5, overheadPerUnit: 1.2, category: "Furniture"
  },
  {
    id: "p4", name: "Jerry Can (20L)", description: "Food-grade HDPE jerry can with sealed cap",
    image: "🫙", materialPerUnit: 1.8, sellingPrice: 6.5, laborCostPerUnit: 0.8, overheadPerUnit: 0.4, category: "Containers"
  },
  {
    id: "p5", name: "Plastic Crate", description: "Heavy-duty stackable storage crate for logistics",
    image: "📦", materialPerUnit: 5, sellingPrice: 22, laborCostPerUnit: 3, overheadPerUnit: 1.5, category: "Storage"
  },
  {
    id: "p6", name: "Dustbin (120L)", description: "Wheeled waste bin with hinged lid, HDPE",
    image: "🗑️", materialPerUnit: 8, sellingPrice: 35, laborCostPerUnit: 4, overheadPerUnit: 2, category: "Waste Management"
  },
  {
    id: "p7", name: "PET Bottle Preform", description: "28mm neck PET preform for beverage bottles",
    image: "🍶", materialPerUnit: 0.025, sellingPrice: 0.08, laborCostPerUnit: 0.005, overheadPerUnit: 0.003, category: "Packaging"
  },
  {
    id: "p8", name: "Plastic Sheet (4x8ft)", description: "2mm thick polypropylene corrugated sheet",
    image: "📋", materialPerUnit: 6, sellingPrice: 28, laborCostPerUnit: 3.5, overheadPerUnit: 2, category: "Building Materials"
  },
];
