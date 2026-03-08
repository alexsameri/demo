/**
 * Simple in-memory production log store.
 * When allocations are calculated, entries are pushed here with real timestamps.
 */

export interface ProductionLogEntry {
  id: string;
  productName: string;
  productImage: string;
  category: string;
  unitsProduced: number;
  materialUsed: number;
  materialUnit: string;
  createdAt: string; // ISO timestamp
  status: "completed";
}

let entries: ProductionLogEntry[] = [];
let listeners: (() => void)[] = [];

function notify() {
  listeners.forEach((fn) => fn());
}

export const productionLogStore = {
  getEntries: () => entries,

  addEntries: (newEntries: ProductionLogEntry[]) => {
    entries = [...newEntries, ...entries];
    notify();
  },

  subscribe: (listener: () => void) => {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  },

  clear: () => {
    entries = [];
    notify();
  },
};
