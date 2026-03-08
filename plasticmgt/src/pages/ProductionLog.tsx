import { useEffect, useState } from "react";
import { productionLogStore, ProductionLogEntry } from "@/stores/productionLogStore";
import { Activity, Clock, Package, Filter } from "lucide-react";

export default function ProductionLog() {
  const [entries, setEntries] = useState<ProductionLogEntry[]>(productionLogStore.getEntries());
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");

  useEffect(() => {
    const unsub = productionLogStore.subscribe(() => {
      setEntries([...productionLogStore.getEntries()]);
    });
    return unsub;
  }, []);

  // Derive categories
  const categories = ["All", ...Array.from(new Set(entries.map((e) => e.category)))];

  // Date filter options
  const dateOptions = ["All", "Today", "Last 7 Days", "Last 30 Days"];

  const now = new Date();
  const filtered = entries.filter((e) => {
    if (categoryFilter !== "All" && e.category !== categoryFilter) return false;
    if (dateFilter === "Today") {
      const d = new Date(e.createdAt);
      return d.toDateString() === now.toDateString();
    }
    if (dateFilter === "Last 7 Days") {
      return now.getTime() - new Date(e.createdAt).getTime() < 7 * 86400000;
    }
    if (dateFilter === "Last 30 Days") {
      return now.getTime() - new Date(e.createdAt).getTime() < 30 * 86400000;
    }
    return true;
  });

  const totalUnits = filtered.reduce((s, e) => s + e.unitsProduced, 0);
  const totalMaterial = filtered.reduce((s, e) => s + e.materialUsed, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">Production Log</h1>
        <p className="text-muted-foreground mt-1">
          Calculated production runs appear here in real time
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-card shadow-md p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Package className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{filtered.length}</p>
            <p className="text-xs text-muted-foreground">Total Runs</p>
          </div>
        </div>
        <div className="rounded-xl bg-card shadow-md p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
            <Activity className="w-5 h-5 text-success" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{totalUnits.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Units Produced</p>
          </div>
        </div>
        <div className="rounded-xl bg-card shadow-md p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-accent-foreground" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{totalMaterial.toFixed(1)} kg</p>
            <p className="text-xs text-muted-foreground">Material Used</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Filter className="w-4 h-4" />
          <span className="font-semibold">Filters:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                categoryFilter === cat
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {dateOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setDateFilter(opt)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                dateFilter === opt
                  ? "bg-secondary text-secondary-foreground shadow-md"
                  : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Log Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm">
            No production runs yet. Go to the <span className="font-semibold text-primary">Material Allocator</span> to calculate a production run.
          </p>
        </div>
      ) : (
        <div className="rounded-xl bg-card shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-4 font-semibold text-muted-foreground">Product</th>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Category</th>
                  <th className="text-right p-4 font-semibold text-muted-foreground">Units</th>
                  <th className="text-right p-4 font-semibold text-muted-foreground">Material</th>
                  <th className="text-left p-4 font-semibold text-muted-foreground">Status</th>
                  <th className="text-right p-4 font-semibold text-muted-foreground">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{entry.productImage}</span>
                        <span className="font-medium text-foreground">{entry.productName}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[10px] font-medium">
                        {entry.category}
                      </span>
                    </td>
                    <td className="p-4 text-right font-bold text-foreground">{entry.unitsProduced}</td>
                    <td className="p-4 text-right text-muted-foreground">
                      {entry.materialUsed} {entry.materialUnit}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full bg-success/10 text-success text-[10px] font-semibold border border-success/20">
                        {entry.status}
                      </span>
                    </td>
                    <td className="p-4 text-right text-muted-foreground text-xs">
                      <div>{new Date(entry.createdAt).toLocaleDateString()}</div>
                      <div>{new Date(entry.createdAt).toLocaleTimeString()}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
