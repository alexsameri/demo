import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, FlaskConical, TrendingUp, DollarSign } from "lucide-react";
import { api, DashboardStats } from "@/services/api";

export default function Dashboard() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  if (!data) return <div className="text-destructive">Failed to load dashboard</div>;

  const stats = [
    { label: "Total Products", value: data.totalProducts, icon: Package, color: "text-primary", bg: "bg-primary/10" },
    { label: "Raw Materials", value: data.totalRawMaterials, icon: FlaskConical, color: "text-accent", bg: "bg-accent/10" },
    { label: "Avg. Profit Margin", value: `${data.avgProfitMargin}%`, icon: TrendingUp, color: "text-success", bg: "bg-success/10" },
    { label: "Material Stock (kg)", value: data.totalMaterialStock.toLocaleString(), icon: DollarSign, color: "text-primary", bg: "bg-primary/10" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your plastic manufacturing operations</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-none shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <div className={`${s.bg} ${s.color} p-2 rounded-lg`}>
                <s.icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="font-display text-lg">Product Catalog</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.products.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                  <span className="text-2xl">{p.image}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.category}</p>
                  </div>
                  <span className="text-sm font-bold text-primary">${p.sellingPrice}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="font-display text-lg">Raw Material Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.materials.map((m) => {
                const pct = (m.availableQuantity / m.maxCapacity) * 100;
                return (
                  <div key={m.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{m.name}</span>
                      <span className="text-muted-foreground">{m.availableQuantity.toLocaleString()} {m.unit}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
