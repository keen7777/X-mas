export class SpringSystem {
  constructor(count, { stiffness = 26, damping = 8.6, maxDt = 0.033 } = {}) {
    this.count = count;
    this.stiffness = stiffness;
    this.damping = damping;
    this.maxDt = maxDt;

    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);
    this.targets = new Float32Array(count * 3);
  }

  setInitialPositions(arr) {
    this.positions.set(arr);
    this.targets.set(arr);
    this.velocities.fill(0);
  }

  setTargets(arr) {
    this.targets.set(arr);
  }

  step(rawDt) {
    const dt = Math.min(Math.max(rawDt, 0.001), this.maxDt);
    const k = this.stiffness;
    const c = this.damping;

    const p = this.positions;
    const v = this.velocities;
    const t = this.targets;

    for (let i = 0; i < p.length; i += 3) {
      const ax = (t[i] - p[i]) * k - v[i] * c;
      const ay = (t[i + 1] - p[i + 1]) * k - v[i + 1] * c;
      const az = (t[i + 2] - p[i + 2]) * k - v[i + 2] * c;

      v[i] += ax * dt;
      v[i + 1] += ay * dt;
      v[i + 2] += az * dt;

      p[i] += v[i] * dt;
      p[i + 1] += v[i + 1] * dt;
      p[i + 2] += v[i + 2] * dt;
    }
  }
}
