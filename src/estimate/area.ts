/** Square feet in a marla in most Lahore housing societies. Older land records use 272.25. */
export const MARLA_SQFT = 225

/** Stair tower (mumty) on the roof, added to every house. */
export const MUMTY_SQFT = 150

/** Share of the plot each floor covers: small plots are built nearly edge to edge. */
export function coverage(marla: number): number {
  if (marla <= 5) return 0.85
  if (marla <= 10) return 0.75
  if (marla <= 20) return 0.62
  return 0.55
}

/** A rough covered area from the plot size, for when the drawings aren't to hand. */
export function estimateCoveredSqft(marla: number, storeys: number, marlaSqft = MARLA_SQFT): number {
  if (!(marla > 0) || !(storeys > 0)) return 0
  const perFloor = marla * marlaSqft * coverage(marla)
  return Math.round((perFloor * storeys + MUMTY_SQFT) / 25) * 25
}
