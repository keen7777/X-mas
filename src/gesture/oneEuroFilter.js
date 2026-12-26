export class OneEuroFilter {
  constructor({ minCutoff = 1.2, beta = 0.04, dCutoff = 1.0 } = {}) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.xPrev = null;
    this.dxPrev = 0;
    this.tPrev = null;
  }

  _alpha(cutoff, dt) {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dt);
  }

  filter(x, timestampMs) {
    if (this.tPrev === null) {
      this.tPrev = timestampMs;
      this.xPrev = x;
      return x;
    }
    const dt = Math.max((timestampMs - this.tPrev) / 1000, 1e-4);
    this.tPrev = timestampMs;

    const dx = (x - this.xPrev) / dt;
    const edx = dx * this._alpha(this.dCutoff, dt) + this.dxPrev * (1 - this._alpha(this.dCutoff, dt));
    this.dxPrev = edx;

    const cutoff = this.minCutoff + this.beta * Math.abs(edx);
    const alpha = this._alpha(cutoff, dt);
    const xHat = x * alpha + this.xPrev * (1 - alpha);
    this.xPrev = xHat;
    return xHat;
  }

  reset() {
    this.xPrev = null;
    this.dxPrev = 0;
    this.tPrev = null;
  }
}
