// out = 0, low = 1..reorderLevel, in = above reorderLevel
export function getStockStatus({ quantity, reorderLevel }) {
  if (quantity === 0) return "out";
  if (quantity <= reorderLevel) return "low";
  return "in";
}