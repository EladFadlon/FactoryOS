import type { MaterialStock } from '../../types';

/** Stock that is not promised to any order yet. */
export function getFreeStock(material: MaterialStock): number {
  return material.stock - material.reserved;
}

/** A material is low when its free stock is below its reorder point. */
export function isLowOnStock(material: MaterialStock): boolean {
  return getFreeStock(material) < material.reorderPoint;
}
