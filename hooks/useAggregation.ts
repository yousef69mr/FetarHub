export type AggregatedItem = {
  name: string;
  quantity: number;
  notes?: string | null;
  [key: string]: any;
};

export function aggregateItems(items: AggregatedItem[]) {
  const map = new Map<string, AggregatedItem>();

  items.forEach((item) => {
    const key = `${item.name}-${item.notes || ""}`;

    if (!map.has(key)) {
      map.set(key, { ...item });
    } else {
      const existing = map.get(key)!;
      existing.quantity += item.quantity;
    }
  });

  return Array.from(map.values());
}
