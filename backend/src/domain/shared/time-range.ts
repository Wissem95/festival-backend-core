// Deux intervalles [aStart, aEnd) et [bStart, bEnd) se chevauchent si et seulement si
// aStart < bEnd et bStart < aEnd. Le contact bord à bord (fin = début) ne compte pas.
export function rangesOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();
}
