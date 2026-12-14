import type { Wish } from '../types/wish';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Смещение игрушек к центру ёлки (в условных единицах сцены)
export const ORNAMENT_CENTER_OFFSET = 0.04;

/**
 * Возвращает радиус ветвей модели spruce.obj (TARGET_TREE_HEIGHT = 5.75)
 * на нормализованной высоте t ∈ [0, 1].
 */
export function getSpruceBranchRadius(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 2.68 * Math.pow(1 - clamped, 0.92) + 0.14 * (1 - clamped);
}

export function getTreePosition(
  index: number,
  total = 24,
  inwardOffset = ORNAMENT_CENTER_OFFSET,
): [number, number, number] {
  const safeTotal = Math.max(total, 1);
  // Распределяем игрушки по кроне от нижних веток до верхней части, оставляя место под звезду
  const frac = (index + 0.5) / safeTotal;
  const t = 0.05 + frac * 0.78;
  const y = 0.65 + t * 4.85;

  // Сажаем игрушки глубже в ветви + сдвигаем к центру ёлки
  const rawRadius = getSpruceBranchRadius(t) * 0.82 - inwardOffset;
  const radius = Math.max(0.12, rawRadius);
  const angle = index * GOLDEN_ANGLE;

  return [
    Number((Math.cos(angle) * radius).toFixed(4)),
    Number(y.toFixed(4)),
    Number((Math.sin(angle) * radius).toFixed(4)),
  ];
}

export function assignTreePositions(
  wishes: Wish[],
  inwardOffset = ORNAMENT_CENTER_OFFSET,
): Wish[] {
  const total = Math.max(wishes.length, 10);
  return wishes.map((wish, index) => ({
    ...wish,
    position: getTreePosition(index, total, inwardOffset),
  }));
}