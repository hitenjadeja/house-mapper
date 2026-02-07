import type { UnitSystem } from '../types';

const METERS_TO_FEET = 3.28084;
const FEET_TO_METERS = 0.3048;

export function metersToFeet(meters: number): number {
  return meters * METERS_TO_FEET;
}

export function feetToMeters(feet: number): number {
  return feet * FEET_TO_METERS;
}

export function formatLength(meters: number, system: UnitSystem): string {
  if (system === 'imperial') {
    const totalInches = meters * METERS_TO_FEET * 12;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return inches === 0 ? `${feet}'` : `${feet}' ${inches}"`;
  }
  return meters < 1 ? `${Math.round(meters * 100)} cm` : `${meters.toFixed(2)} m`;
}

export function formatArea(sqMeters: number, system: UnitSystem): string {
  if (system === 'imperial') {
    const sqFeet = sqMeters * METERS_TO_FEET * METERS_TO_FEET;
    return `${sqFeet.toFixed(1)} sq ft`;
  }
  return `${sqMeters.toFixed(2)} m²`;
}
