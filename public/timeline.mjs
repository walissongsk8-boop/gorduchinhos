// Cada início pertence à nova cena. O último intervalo inclui p = 1.
export function compileTimeline(starts, count) {
  if (!Number.isSafeInteger(count) || count < 1) throw RangeError("Quantidade inválida")
  const cuts = Array.from(starts)
  if (cuts[0] !== 0 || cuts.some((v,i) => !Number.isFinite(v) || v >= 1 || (i && v <= cuts[i-1])))
    throw RangeError("Cortes devem começar em zero e crescer até antes de 1")
  return raw => {
    if (!Number.isFinite(raw)) throw RangeError("Progresso inválido")
    const p = Math.min(1, Math.max(0, raw))
    const scene = cuts.findLastIndex(v => v <= p)
    const local = (p - cuts[scene]) / ((cuts[scene+1] ?? 1) - cuts[scene])
    return {p, scene, local, frame: Math.round(p * (count - 1))}
  }
}
export function fitCover(iw, ih, w, h, x = .5, y = .5) {
  if (![iw,ih,w,h].every(v => Number.isFinite(v) && v > 0) ||
      ![x,y].every(v => Number.isFinite(v) && v >= 0 && v <= 1)) throw RangeError("Geometria inválida")
  const scale = Math.max(w / iw, h / ih)
  const width = iw * scale, height = ih * scale
  return [(w-width)*x, (h-height)*y, width, height]
}
