/**
 * Hitbox untuk elemen kanvas: persegi panjang (rect), poligon (polygon),
 * dan polyline (poly) dengan toleransi jarak. Tooltip diambil dari region terpilih.
 */

/**
 * @typedef {Object} HitRegion
 * @property {string} id
 * @property {'rect' | 'polygon' | 'poly'} kind
 * @property {number} priority
 * @property {string} title
 * @property {string} text
 * @property {{ x: number, y: number, w: number, h: number }} [rect]
 * @property {{ x: number, y: number }[]} [points]
 */

/**
 * @param {number} x
 * @param {number} y
 * @param {{ x: number, y: number, w: number, h: number }} rect
 * @returns {boolean}
 */
export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/**
 * @param {number} x
 * @param {number} y
 * @param {{ x: number, y: number }[]} points
 * @returns {boolean}
 */
export function pointInPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const xi = points[i].x;
    const yi = points[i].y;
    const xj = points[j].x;
    const yj = points[j].y;
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

/**
 * Jarak titik (px, py) ke segmen garis (x1, y1)–(x2, y2).
 * @param {number} px
 * @param {number} py
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @returns {number}
 */
export function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let u = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  u = Math.max(0, Math.min(1, u));
  return Math.hypot(px - (x1 + u * dx), py - (y1 + u * dy));
}

/**
 * Jarak titik ke polyline (minimum jarak ke semua segmen).
 * @param {number} x
 * @param {number} y
 * @param {{ x: number, y: number }[]} points
 * @returns {number}
 */
export function polylineDistance(x, y, points) {
  if (!points || points.length === 0) return Infinity;
  if (points.length === 1) return Math.hypot(x - points[0].x, y - points[0].y);
  let min = Infinity;
  for (let i = 0; i < points.length - 1; i += 1) {
    const d = distanceToSegment(x, y, points[i].x, points[i].y, points[i + 1].x, points[i + 1].y);
    if (d < min) min = d;
  }
  return min;
}

/**
 * Mencari region terbaik di titik (x, y). Prioritas lebih tinggi menang;
 * jika prioritas sama, jarak polyline lebih kecil menang.
 * @param {HitRegion[]} regions
 * @param {number} x
 * @param {number} y
 * @param {number} [slop] toleransi polyline (px logis)
 * @returns {HitRegion | null}
 */
export function findHit(regions, x, y, slop = 7) {
  let best = null;
  let bestDistance = Infinity;
  for (const region of regions) {
    let hit = false;
    let distance = 0;
    if (region.kind === 'rect' && region.rect) {
      hit = pointInRect(x, y, region.rect);
    } else if (region.kind === 'polygon' && region.points) {
      hit = pointInPolygon(x, y, region.points);
    } else if (region.kind === 'poly' && region.points) {
      distance = polylineDistance(x, y, region.points);
      hit = distance <= slop;
    }
    if (!hit) continue;
    if (
      !best ||
      region.priority > best.priority ||
      (region.priority === best.priority && distance < bestDistance)
    ) {
      best = region;
      bestDistance = distance;
    }
  }
  return best;
}
