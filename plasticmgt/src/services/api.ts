/**
 * API Service Layer
 * All business logic lives on the Django backend.
 * This service sends data to the backend and returns computed results.
 * 
 * When running without the backend, it falls back to local mock calculations
 * so the UI remains functional for development/demo purposes.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

// ─── Types returned by the backend ───────────────────────────

export interface DashboardStats {
  totalProducts: number;
  totalRawMaterials: number;
  avgProfitMargin: number;
  totalMaterialStock: number;
  products: ProductSummary[];
  materials: MaterialStock[];
}

export interface ProductSummary {
  id: string;
  name: string;
  image: string;
  category: string;
  sellingPrice: number;
}

export interface MaterialStock {
  id: string;
  name: string;
  unit: string;
  availableQuantity: number;
  maxCapacity: number;
}

export interface ProductDetail {
  id: string;
  name: string;
  description: string;
  image: string;
  materialPerUnit: number;
  sellingPrice: number;
  laborCostPerUnit: number;
  overheadPerUnit: number;
  category: string;
  // Computed by backend
  totalCostPerUnit: number;
  profitPerUnit: number;
  profitMargin: number;
}

export interface AllocationRequest {
  materialId: string;
  totalQuantity: number;
  allocations: { productId: string; quantity: number }[];
}

export interface AllocationResult {
  allocations: {
    productId: string;
    productName: string;
    productImage: string;
    materialUsed: number;
    unitsProduced: number;
    materialPerUnit: number;
    waste: number;
  }[];
  summary: {
    totalMaterial: number;
    totalAllocated: number;
    remaining: number;
    totalMaterialCost: number;
    materialUnit: string;
  };
}

export interface AccountingRequest {
  materialId: string;
  quantities: Record<string, number>;
}

export interface AccountingResult {
  entries: {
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
  }[];
  totals: {
    units: number;
    cost: number;
    revenue: number;
    profit: number;
    overallMargin: number;
  };
}

export interface RawMaterialOption {
  id: string;
  name: string;
  unit: string;
  costPerUnit: number;
  availableQuantity: number;
}

// ─── Helper ──────────────────────────────────────────────────

async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}

// ─── Fallback local calculations (used when backend is offline) ──

import { rawMaterials, products } from "@/data/mockData";

function localDashboard(): DashboardStats {
  const avgMargin = products.reduce((sum, p) => {
    const cost = p.materialPerUnit * 1.1 + p.laborCostPerUnit + p.overheadPerUnit;
    return sum + ((p.sellingPrice - cost) / p.sellingPrice) * 100;
  }, 0) / products.length;

  return {
    totalProducts: products.length,
    totalRawMaterials: rawMaterials.length,
    avgProfitMargin: Math.round(avgMargin),
    totalMaterialStock: rawMaterials.reduce((a, b) => a + b.availableQuantity, 0),
    products: products.map(p => ({ id: p.id, name: p.name, image: p.image, category: p.category, sellingPrice: p.sellingPrice })),
    materials: rawMaterials.map(m => ({ id: m.id, name: m.name, unit: m.unit, availableQuantity: m.availableQuantity, maxCapacity: 6000 })),
  };
}

function localProducts(): ProductDetail[] {
  return products.map(p => {
    const avgCost = 1.1;
    const totalCost = p.materialPerUnit * avgCost + p.laborCostPerUnit + p.overheadPerUnit;
    const profit = p.sellingPrice - totalCost;
    return { ...p, totalCostPerUnit: totalCost, profitPerUnit: profit, profitMargin: (profit / p.sellingPrice) * 100 };
  });
}

function localMaterials(): RawMaterialOption[] {
  return rawMaterials;
}

function localAllocate(req: AllocationRequest): AllocationResult {
  const material = rawMaterials.find(m => m.id === req.materialId)!;
  const allocs = req.allocations.map(a => {
    const product = products.find(p => p.id === a.productId)!;
    const units = Math.floor(a.quantity / product.materialPerUnit);
    const waste = a.quantity - units * product.materialPerUnit;
    return { productId: a.productId, productName: product.name, productImage: product.image, materialUsed: a.quantity, unitsProduced: units, materialPerUnit: product.materialPerUnit, waste };
  });
  const totalAllocated = req.allocations.reduce((s, a) => s + a.quantity, 0);
  return {
    allocations: allocs,
    summary: { totalMaterial: req.totalQuantity, totalAllocated, remaining: req.totalQuantity - totalAllocated, totalMaterialCost: req.totalQuantity * material.costPerUnit, materialUnit: material.unit },
  };
}

function localAccounting(req: AccountingRequest): AccountingResult {
  const material = rawMaterials.find(m => m.id === req.materialId)!;
  const entries = products.map(p => {
    const units = req.quantities[p.id] || 0;
    const materialCost = units * p.materialPerUnit * material.costPerUnit;
    const laborCost = units * p.laborCostPerUnit;
    const overheadCost = units * p.overheadPerUnit;
    const totalCost = materialCost + laborCost + overheadCost;
    const revenue = units * p.sellingPrice;
    const profit = revenue - totalCost;
    const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;
    return { productId: p.id, productName: p.name, unitsProduced: units, materialCost, laborCost, overheadCost, totalCost, revenue, profit, profitMargin };
  });
  const totals = entries.reduce((acc, e) => ({
    units: acc.units + e.unitsProduced, cost: acc.cost + e.totalCost, revenue: acc.revenue + e.revenue, profit: acc.profit + e.profit, overallMargin: 0,
  }), { units: 0, cost: 0, revenue: 0, profit: 0, overallMargin: 0 });
  totals.overallMargin = totals.revenue > 0 ? (totals.profit / totals.revenue) * 100 : 0;
  return { entries, totals };
}

// ─── Public API (tries backend first, falls back to local) ───

async function withFallback<T>(apiCall: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await apiCall();
  } catch {
    console.warn("Backend unavailable, using local calculations");
    return fallback();
  }
}

export const api = {
  getDashboard: () =>
    withFallback(() => apiFetch<DashboardStats>("/dashboard/"), localDashboard),

  getProducts: () =>
    withFallback(() => apiFetch<ProductDetail[]>("/products/"), localProducts),

  getMaterials: () =>
    withFallback(() => apiFetch<RawMaterialOption[]>("/materials/"), localMaterials),

  calculateAllocation: (req: AllocationRequest) =>
    withFallback(
      () => apiFetch<AllocationResult>("/calculate/allocation/", { method: "POST", body: JSON.stringify(req) }),
      () => localAllocate(req)
    ),

  calculateAccounting: (req: AccountingRequest) =>
    withFallback(
      () => apiFetch<AccountingResult>("/calculate/accounting/", { method: "POST", body: JSON.stringify(req) }),
      () => localAccounting(req)
    ),
};
