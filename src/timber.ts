// Fixed simulation seconds, shared by harvestable pines and instanced scenery.
export const LANDING = 0.98
export const PINE_STRENGTH = 5
export type TimberImpact = (x: number, y: number, dx: number, dy: number, length: number) => void

export function timberAngle(age: number) {
  const bounce = age - LANDING
  return bounce < 0
    ? 1.51 * (age / LANDING) ** 2
    : 1.51 - 0.22 * Math.abs(Math.sin(bounce * 11)) * Math.exp(-4 * bounce)
}
