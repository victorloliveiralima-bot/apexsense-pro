/**
 * VL CLIENTES - Sensitivity Engine
 * Port direto do ApexSense Pro Core (TypeScript).
 */
export type ActiveMode = "STATIC" | "PRECISION" | "STANDARD" | "CLAMPED";

export class SensitivityEngine {
  baseSensitivity = 1.5;
  maxVelocityClamp = 150.0;
  lpfCutoff = 0.35;
  predictionFrames = 1.2;
  precisionModeEnabled = true;

  p1 = { x: 0.42, y: 0.0 };
  p2 = { x: 0.58, y: 1.0 };

  lastFilteredX = 0;
  lastFilteredY = 0;
  lastRawDx = 0;
  lastRawDy = 0;

  evaluateBezier(t: number): number {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const mt = 1 - t;
    return 3 * mt * mt * t * this.p1.y + 3 * mt * t * t * this.p2.y + t * t * t;
  }

  processVector(dx: number, dy: number): { mx: number; my: number; activeMode: ActiveMode } {
    const rawMagnitude = Math.hypot(dx, dy);
    if (rawMagnitude === 0) return { mx: 0, my: 0, activeMode: "STATIC" };

    let processedMagnitude = rawMagnitude;
    let activeMode: ActiveMode = "STANDARD";

    if (this.precisionModeEnabled && rawMagnitude < 12.0) {
      activeMode = "PRECISION";
      const precisionFactor = Math.max(0.4, rawMagnitude / 12.0);
      processedMagnitude *= precisionFactor;
    }

    const normalizedVelocity = Math.min(processedMagnitude / this.maxVelocityClamp, 1.0);
    const curveMultiplier = this.evaluateBezier(normalizedVelocity);
    processedMagnitude *= 1.0 + curveMultiplier * this.baseSensitivity;

    if (processedMagnitude > this.maxVelocityClamp) {
      processedMagnitude = this.maxVelocityClamp;
      activeMode = "CLAMPED";
    }

    const angle = Math.atan2(dy, dx);
    let mx = Math.cos(angle) * processedMagnitude;
    let my = Math.sin(angle) * processedMagnitude;

    mx = this.lastFilteredX + this.lpfCutoff * (mx - this.lastFilteredX);
    my = this.lastFilteredY + this.lpfCutoff * (my - this.lastFilteredY);

    this.lastFilteredX = mx;
    this.lastFilteredY = my;
    this.lastRawDx = dx;
    this.lastRawDy = dy;

    return { mx, my, activeMode };
  }
}

// Singleton compartilhado entre componentes
export const engine = new SensitivityEngine();