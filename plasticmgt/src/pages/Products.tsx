import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api, ProductDetail } from "@/services/api";

export default function Products() {
  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Products</h1>
        <p className="text-muted-foreground mt-1">Final products manufactured from plastic raw materials</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((p) => (
          <Card key={p.id} className="border-none shadow-md hover:shadow-lg transition-shadow group overflow-hidden">
            <div className="h-32 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
              <span className="text-5xl group-hover:scale-110 transition-transform">{p.image}</span>
            </div>
            <CardContent className="p-5 space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display font-semibold text-sm leading-tight">{p.name}</h3>
                  <Badge variant="secondary" className="text-[10px] shrink-0">{p.category}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-muted rounded-md p-2">
                  <span className="text-muted-foreground">Material</span>
                  <p className="font-bold">{p.materialPerUnit} kg</p>
                </div>
                <div className="bg-muted rounded-md p-2">
                  <span className="text-muted-foreground">Price</span>
                  <p className="font-bold text-primary">${p.sellingPrice}</p>
                </div>
                <div className="bg-muted rounded-md p-2">
                  <span className="text-muted-foreground">Cost</span>
                  <p className="font-bold">${p.totalCostPerUnit.toFixed(2)}</p>
                </div>
                <div className="bg-success/10 rounded-md p-2">
                  <span className="text-muted-foreground">Margin</span>
                  <p className="font-bold text-success">{p.profitMargin.toFixed(0)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
