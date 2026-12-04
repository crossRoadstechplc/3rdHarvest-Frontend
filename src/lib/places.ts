/**
 * Map geography for the programme area (Sheka Zone, South West Ethiopia).
 *
 * Anderacha's centre is its woreda centroid (Wikipedia: 7.57, 35.40).
 * TELLO IS APPROXIMATE: no public source was found for it, so it is placed
 * north of Anderacha, next to Masha. Correct it here when the field team
 * confirms it - the map and the dummy seed both read this file.
 *
 * Outlines are ILLUSTRATIVE, not surveyed boundaries: an irregular shape built
 * around each centre so the map doesn't show a perfect circle. Replace
 * `outline` with real boundary coordinates when they are available.
 */
export type LatLng = [number, number]; // [lat, lng]

export type Area = {
  weredaId: number;
  name: string;
  center: LatLng;
  radiusKm: number; // rough size, used for spacing in the seed
  outline: LatLng[];
  approximate: boolean;
};

const KM_PER_DEG_LAT = 110.6;
const kmPerDegLng = (lat: number) => 111.3 * Math.cos((lat * Math.PI) / 180);

/**
 * An organic, deterministic outline: a circle whose radius wobbles with a few
 * harmonics, stretched along `tiltDeg` by `stretch`.
 */
function organicOutline(
  center: LatLng,
  radiusKm: number,
  { stretch = 1.25, tiltDeg = 0, phase = 0 }: { stretch?: number; tiltDeg?: number; phase?: number },
): LatLng[] {
  const steps = 72;
  const tilt = (tiltDeg * Math.PI) / 180;
  const pts: LatLng[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    const wobble =
      1 +
      0.16 * Math.sin(2 * a + phase) +
      0.1 * Math.sin(3 * a + phase * 1.7 + 1) +
      0.06 * Math.sin(5 * a + phase * 2.3 + 2) +
      0.035 * Math.sin(8 * a + phase * 3.1);
    // ellipse in local km, then rotate
    const x = Math.cos(a) * radiusKm * wobble * stretch;
    const y = Math.sin(a) * radiusKm * wobble / stretch;
    const east = x * Math.cos(tilt) - y * Math.sin(tilt);
    const north = x * Math.sin(tilt) + y * Math.cos(tilt);
    pts.push([center[0] + north / KM_PER_DEG_LAT, center[1] + east / kmPerDegLng(center[0])]);
  }
  return pts;
}

const TELLO_CENTER: LatLng = [7.82, 35.46];
const ANDERACHA_CENTER: LatLng = [7.57, 35.4];

export const AREAS: Area[] = [
  {
    weredaId: 1,
    name: "Tello",
    center: TELLO_CENTER,
    radiusKm: 12,
    outline: organicOutline(TELLO_CENTER, 12, { stretch: 1.3, tiltDeg: 18, phase: 0.6 }),
    approximate: true,
  },
  {
    weredaId: 2,
    name: "Anderacha",
    center: ANDERACHA_CENTER,
    radiusKm: 13,
    outline: organicOutline(ANDERACHA_CENTER, 13, { stretch: 1.2, tiltDeg: -22, phase: 2.2 }),
    approximate: true,
  },
];

/** Ray-casting point-in-polygon test. */
export function insideOutline([lat, lng]: LatLng, outline: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [yi, xi] = outline[i];
    const [yj, xj] = outline[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export const LANDMARKS: { name: string; at: LatLng }[] = [
  { name: "Masha", at: [7.74722, 35.475] },
  { name: "Tepi", at: [7.2, 35.417] },
];

export const MAP_CENTER: LatLng = [7.68, 35.43];
