export function chooseRulerStep(scale: number, targetPx = 56): { major: number; minor: number } {
  const raw = targetPx / Math.max(0.001, scale || 1)
  const pow = Math.pow(10, Math.floor(Math.log10(raw)))
  let major = 10 * pow
  for (const c of [1, 2, 5, 10]) {
    if (c * pow >= raw - 1e-9) {
      major = c * pow
      break
    }
  }
  const minor = major >= 5 ? major / 5 : major >= 2 ? major / 2 : major
  return { major, minor }
}
