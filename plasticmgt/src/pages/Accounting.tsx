import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { api, AccountingResult, RawMaterialOption, ProductDetail } from "@/services/api";
import { DollarSign, TrendingUp, TrendingDown, BarChart3 } from "lucide-react";

export default function Accounting() {
  const [materials, setMaterials] = useState<RawMaterialOption[]>([]);
  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AccountingResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getMaterials(), api.getProducts()]).then(([mats, prods]) => {
      setMaterials(mats);
      setProducts(prods);
      if (mats.length > 0) setSelectedMaterial(mats[0].id);
      setQuantities(Object.fromEntries(prods.map((p) => [p.id, 10])));
      setLoading(false);
    });
  }, []);

  // Send to backend for calculation
  const calculate = useCallback(async () => {
    if (!selectedMaterial || Object.keys(quantities).length === 0) return;
    const res = await api.calculateAccounting({ materialId: selectedMaterial, quantities });
    setResult(res);
  }, [selectedMaterial, quantities]);

  useEffect(() => {
    if (!loading) calculate();
  }, [calculate, loading]);

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Manufacturing Accounting</h1>
        <p className="text-muted-foreground mt-1">Calculate costs, revenue, and profit for your production</p>
      </div>

      {/* Summary Cards - data from backend */}
      {result && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-none shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10"><BarChart3 className="w-5 h-5 text-primary" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Units</p>
                  <p className="text-2xl font-display font-bold">{result.totals.units}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-destructive/10"><TrendingDown className="w-5 h-5 text-destructive" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Cost</p>
                  <p className="text-2xl font-display font-bold">${result.totals.cost.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10"><DollarSign className="w-5 h-5 text-accent" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-display font-bold">${result.totals.revenue.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${result.totals.profit >= 0 ? "bg-success/10" : "bg-destructive/10"}`}>
                  <TrendingUp className={`w-5 h-5 ${result.totals.profit >= 0 ? "text-success" : "text-destructive"}`} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Profit</p>
                  <p className={`text-2xl font-display font-bold ${result.totals.profit >= 0 ? "text-success" : "text-destructive"}`}>
                    ${result.totals.profit.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Input */}
      <Card className="border-none shadow-md">
        <CardHeader>
          <CardTitle className="font-display text-lg">Production Quantities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs space-y-2">
            <Label>Raw Material (determines cost)</Label>
            <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {materials.map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.name} (${m.costPerUnit}/{m.unit})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {products.map((p) => (
              <div key={p.id} className="space-y-1">
                <Label className="text-xs">{p.image} {p.name}</Label>
                <Input
                  type="number"
                  className="h-9"
                  value={quantities[p.id] || 0}
                  onChange={(e) => setQuantities({ ...quantities, [p.id]: Number(e.target.value) })}
                  min={0}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Table - all data from backend */}
      {result && (
        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader>
            <CardTitle className="font-display text-lg">Profit & Loss Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Units</TableHead>
                    <TableHead className="text-right">Material $</TableHead>
                    <TableHead className="text-right">Labor $</TableHead>
                    <TableHead className="text-right">Overhead $</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Profit</TableHead>
                    <TableHead className="text-right">Margin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.entries.map((e) => (
                    <TableRow key={e.productId}>
                      <TableCell className="font-medium text-sm">{e.productName}</TableCell>
                      <TableCell className="text-right">{e.unitsProduced}</TableCell>
                      <TableCell className="text-right">${e.materialCost.toFixed(2)}</TableCell>
                      <TableCell className="text-right">${e.laborCost.toFixed(2)}</TableCell>
                      <TableCell className="text-right">${e.overheadCost.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-medium">${e.totalCost.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-medium">${e.revenue.toFixed(2)}</TableCell>
                      <TableCell className={`text-right font-bold ${e.profit >= 0 ? "text-success" : "text-destructive"}`}>
                        ${e.profit.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={e.profitMargin >= 20 ? "default" : e.profitMargin >= 0 ? "secondary" : "destructive"} className="text-xs">
                          {e.profitMargin.toFixed(1)}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/30 font-bold">
                    <TableCell>TOTALS</TableCell>
                    <TableCell className="text-right">{result.totals.units}</TableCell>
                    <TableCell colSpan={3} />
                    <TableCell className="text-right">${result.totals.cost.toFixed(2)}</TableCell>
                    <TableCell className="text-right">${result.totals.revenue.toFixed(2)}</TableCell>
                    <TableCell className={`text-right ${result.totals.profit >= 0 ? "text-success" : "text-destructive"}`}>
                      ${result.totals.profit.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">{result.totals.overallMargin.toFixed(1)}%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
