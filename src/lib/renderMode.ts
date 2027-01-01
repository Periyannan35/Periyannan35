/**
 * Device-first render mode, decided by the inline probe in index.html
 * before React or any heavy code loads:
 * - "full":   real GPU + capable device -> WebGL particles + all effects
 * - "lite":   weak device -> 2D canvas particles, no fluid/cursor effects
 * - "static": no GPU / software renderer (incl. crawlers like Googlebot)
 *             -> plain HTML/CSS hero, no canvas at all
 */
export type RenderMode = 'full' | 'lite' | 'static';

let cached: RenderMode | null = null;

export function getRenderMode(): RenderMode {
  if (cached) return cached;
  const fromProbe = document.documentElement.dataset.renderMode;
  if (fromProbe === 'full' || fromProbe === 'lite' || fromProbe === 'static') {
    cached = fromProbe;
    return cached;
  }
  // Fallback if the inline probe did not run (e.g. dev without index.html).
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cached = 'static';
      return cached;
    }
    const cores = navigator.hardwareConcurrency || 8;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;
    cached = cores <= 4 || memory <= 4 ? 'lite' : 'full';
    return cached;
  } catch {
    cached = 'static';
    return cached;
  }
}
