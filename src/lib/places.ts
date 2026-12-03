/**
 * Map geography for the programme area (Sheka Zone, South West Ethiopia).
 *
 * Anderacha's centre is its woreda centroid (Wikipedia: 7.57, 35.40).
 * TELLO IS APPROXIMATE: no public source was found for it, so it is placed
 * north of Anderacha, next to Masha. Correct `center` / `radiusKm` here when
 * the field team confirms it - the map and the dummy seed both read this file.
 */
export type Area = {
  weredaId: number;
  name: string;
  center: [number, number]; // [lat, lng]
  radiusKm: number;
  approximate: boolean;
};

export const AREAS: Area[] = [
  { weredaId: 1, name: "Tello", center: [7.82, 35.46], radiusKm: 12, approximate: true },
  { weredaId: 2, name: "Anderacha", center: [7.57, 35.4], radiusKm: 13, approximate: false },
];

export const LANDMARKS: { name: string; at: [number, number] }[] = [
  { name: "Masha", at: [7.74722, 35.475] },
  { name: "Tepi", at: [7.2, 35.417] },
];

export const MAP_CENTER: [number, number] = [7.68, 35.43];
