import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { api, AllocationResult, RawMaterialOption, ProductDetail } from "@/services/api";
import { Plus, Trash2, FlaskConical } from "lucide-react";
import { productionLogStore } from "@/stores/productionLogStore";

export default function Allocator() {
  const [materials, setMaterials] = useState<RawMaterialOption[]>([]);
  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [totalQuantity, setTotalQuantity] = useState<number>(100);
  const [allocations, setAllocations] = useState<{ productId: string; qty: number }[]>([]);
  const [result, setResult] = useState<AllocationResult | null>(null);
  const [loading, setLoading] = useState(true);

  // Load reference data from backend
  useEffect(() => {
    Promise.all([api.getMaterials(), api.getProducts()]).then(([mats, prods]) => {
      setMaterials(mats);
      setProducts(prods);
      if (mats.length > 0) setSelectedMaterial(mats[0].id);
      if (prods.length > 0) setAllocations([{ productId: prods[0].id, qty: 50 }]);
      setLoading(false);
    });
  }, []);

  const material = materials.find((m) => m.id === selectedMaterial);

  // Send to backend for calculation
  const calculate = useCallback(async () => {
    if (!selectedMaterial || allocations.length === 0) return;
    const res = await api.calculateAllocation({
      materialId: selectedMaterial,
      totalQuantity,
      allocations: allocations.map((a) => ({ productId: a.productId, quantity: a.qty })),
    });
    setResult(res);

    // Push to production log with reak timestamp
    const now = new Date().toISOString();
    const logEntries = res.allocations
      .filter((a) => a.unitsProduced>0)
      .map((a) => {
        const prod = products.find((p) => p.id === a.productId);
        return {
          id: `log-${Date.now()}-${a.productId}`,
          productNmae: a.productName,
          productImage: a.productImage,
          category: prod?.category || "Unknown",
          unitsProduced: a.unitsProduced,
          materialUsed: a.materialUsed,
          materialUnit: res.summary.materialUnit,
          createdAt: now,
          status: "completed" as const    // come to change to put more
        };
      });
    if (logEntries.length > 0) {
      productionLogStore.addEntries(logEntries);
    }
  }, [selectedMaterial, totalQuantity, allocations, products]);

  useEffect(() => {
    if (!loading) calculate();
  }, [calculate, loading]);

  const addAllocation = () => {
    const unused = products.find((p) => !allocations.some((a) => a.productId === p.id));
    if (unused) setAllocations([...allocations, { productId: unused.id, qty: 0 }]);
  };

  const removeAllocation = (idx: number) => setAllocations(allocations.filter((_, i) => i !== idx));

  const updateAllocation = (idx: number, field: "productId" | "qty", value: string | number) => {
    setAllocations(allocations.map((a, i) => (i === idx ? { ...a, [field]: value } : a)));
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Material Allocator</h1>
        <p className="text-muted-foreground mt-1">Divide raw material across different products to plan production</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Input Panel */}
        <Card className="border-none shadow-md lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-primary" /> Allocation Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Raw Material</Label>
                <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {materials.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{m.name} (${m.costPerUnit}/{m.unit})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Total Quantity ({material?.unit || "kg"})</Label>
                <Input type="number" value={totalQuantity} onChange={(e) => setTotalQuantity(Number(e.target.value))} min={0} />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm">Product Allocations</h3>
              {result && (
                <Badge variant={result.summary.remaining >= 0 ? "secondary" : "destructive"}>
                  {result.summary.remaining >= 0 ? `${result.summary.remaining} ${result.summary.materialUnit} remaining` : `Over by ${Math.abs(result.summary.remaining)} ${result.summary.materialUnit}`}
                </Badge>
              )}
            </div>

            <div className="space-y-3">
              {allocations.map((a, idx) => (
                <div key={idx} className="flex gap-3 items-end p-3 rounded-lg bg-muted/50">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">Product</Label>
                    <Select value={a.productId} onValueChange={(v) => updateAllocation(idx, "productId", v)}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.image} {p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-32 space-y-1">
                    <Label className="text-xs">Qty ({material?.unit || "kg"})</Label>
                    <Input type="number" className="h-9" value={a.qty} onChange={(e) => updateAllocation(idx, "qty", Number(e.target.value))} min={0} />
                  </div>
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive" onClick={() => removeAllocation(idx)} disabled={allocations.length === 1}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            <Button variant="outline" size="sm" onClick={addAllocation} disabled={allocations.length >= products.length}>
              <Plus className="w-4 h-4 mr-1" /> Add Product
            </Button>
          </CardContent>
        </Card>

        {/* Results from backend */}
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="font-display text-lg">Production Output</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result?.allocations.map((r, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-muted/50 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{r.productImage}</span>
                  <span className="font-medium text-sm">{r.productName}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Material Used</span>
                    <p className="font-bold">{r.materialUsed} {result.summary.materialUnit}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Units Produced</span>
                    <p className="font-bold text-primary text-lg">{r.unitsProduced}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Material/Unit</span>
                    <p className="font-bold">{r.materialPerUnit} {result.summary.materialUnit}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Waste</span>
                    <p className="font-bold text-accent">{r.waste.toFixed(1)} {result.summary.materialUnit}</p>
                  </div>
                </div>
              </div>
            ))}

            {result && (
              <div className="pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Material</span>
                  <span className="font-bold">{result.summary.totalMaterial} {result.summary.materialUnit}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Allocated</span>
                  <span className="font-bold">{result.summary.totalAllocated} {result.summary.materialUnit}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Material Cost</span>
                  <span className="font-bold text-primary">${result.summary.totalMaterialCost.toFixed(2)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
