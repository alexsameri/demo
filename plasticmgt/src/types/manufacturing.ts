export interface RawMaterial {
  id: string;
  name: string;
  unit: string;
  costPerUnit: number;
  availableQuantity: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  materialPerUnit: number; // kg of plastic per unit
  sellingPrice: number;
  laborCostPerUnit: number;
  overheadPerUnit: number;
  category: string;
}

export interface MaterialAllocation {
  productId: string;
  materialQuantity: number; // kg allocated
  unitsProduced: number;
}

export interface ProductionBatch {
  id: string;
  date: string;
  totalMaterial: number;
  allocations: MaterialAllocation[];
}

export interface AccountingEntry {
  productId: string;
  productName: string;
  unitsProduced: number;
  materialCost: number;
  laborCost: number;
  overheadCost: number;
  totalCost: number;
  revenue: number;
  profit: number;
  profitMargin: number;
}
