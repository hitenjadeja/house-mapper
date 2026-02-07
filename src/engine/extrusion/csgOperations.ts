import type { Opening } from '../../types';

export interface OpeningCutoutParams {
  position: [number, number, number]; // Local offset within wall
  dimensions: [number, number, number]; // width, height, depth
}

export function computeOpeningCutout(
  opening: Opening,
  wallLength: number,
  wallHeight: number,
  wallThickness: number
): OpeningCutoutParams {
  // Position along wall axis (X in wall-local space)
  const offsetX = (opening.positionOnWall - 0.5) * wallLength;

  // Position vertical (Y in wall-local space)
  // sillHeight is from floor, wallHeight/2 is center of wall
  const offsetY = opening.sillHeight + opening.height / 2 - wallHeight / 2;

  return {
    position: [offsetX, offsetY, 0],
    dimensions: [
      opening.width,
      opening.height,
      wallThickness + 0.02, // Slightly wider to prevent z-fighting
    ],
  };
}
