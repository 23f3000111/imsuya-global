/**
 * The physics behind everything that hangs on the site: points with weight,
 * joined by links that keep their length. Pull one point and the rest follow,
 * let go and the whole thing swings back into balance on its own.
 *
 * Position based (Verlet), because it can't blow up: however hard something is
 * thrown, the links pull it back to a shape that exists. It costs a few
 * hundred multiplications a frame, so there is no physics library to download.
 */

const STEP = 1 / 240;
const MAX_STEPS = 10;
const ITERATIONS = 10;

type Link = { a: number; b: number; len: number; give: number };

export class Rig {
  readonly count: number;
  /** Positions, xyz per point. */
  readonly p: Float32Array;
  private readonly q: Float32Array;
  /** One over the weight; 0 is nailed to the wall. */
  private readonly inv: Float32Array;
  /** Acceleration applied over the next advance(), then cleared. */
  private readonly f: Float32Array;
  private readonly links: Link[] = [];
  private spare = 0;

  gravity = 17;
  /** Air resistance: the share of speed lost each second. */
  drag = 0.55;

  constructor(count: number) {
    this.count = count;
    this.p = new Float32Array(count * 3);
    this.q = new Float32Array(count * 3);
    this.f = new Float32Array(count * 3);
    this.inv = new Float32Array(count).fill(1);
  }

  /** Put a point somewhere, at rest. A weight of 0 pins it there. */
  place(i: number, x: number, y: number, z: number, weight?: number) {
    this.p.set([x, y, z], i * 3);
    this.q.set([x, y, z], i * 3);
    if (weight !== undefined) this.inv[i] = weight > 0 ? 1 / weight : 0;
  }

  /** Move a run of points at once, all of them by default, keeping their shape and swing. */
  shift(dx: number, dy: number, dz: number, first = 0, count = this.count) {
    const by = [dx, dy, dz];
    for (let i = first * 3; i < (first + count) * 3; i++) {
      this.p[i] += by[i % 3];
      this.q[i] += by[i % 3];
    }
  }

  /** Tie two points together. `give` lets a cord stretch a little like a spring. */
  link(a: number, b: number, len: number, give = 0) {
    this.links.push({ a, b, len, give });
  }

  setLength(index: number, len: number) {
    this.links[index].len = len;
  }

  x = (i: number) => this.p[i * 3];
  y = (i: number) => this.p[i * 3 + 1];
  z = (i: number) => this.p[i * 3 + 2];

  /** Velocity in units a second. */
  velocity(i: number, axis: 0 | 1 | 2) {
    return (this.p[i * 3 + axis] - this.q[i * 3 + axis]) / STEP;
  }

  /** Add speed at once: a knock. */
  kick(i: number, vx: number, vy: number, vz: number) {
    if (this.inv[i] === 0) return;
    this.q[i * 3] -= vx * STEP;
    this.q[i * 3 + 1] -= vy * STEP;
    this.q[i * 3 + 2] -= vz * STEP;
  }

  /** Push for the coming frame: wind, a hand pulling, a spring. */
  push(i: number, ax: number, ay: number, az: number) {
    this.f[i * 3] += ax;
    this.f[i * 3 + 1] += ay;
    this.f[i * 3 + 2] += az;
  }

  advance(dt: number) {
    this.spare += Math.min(dt, 0.05);
    let steps = 0;
    while (this.spare >= STEP && steps < MAX_STEPS) {
      this.step();
      this.spare -= STEP;
      steps++;
    }
    if (steps === MAX_STEPS) this.spare = 0;
    this.f.fill(0);
  }

  private step() {
    const { p, q, f, inv } = this;
    const keep = Math.max(0, 1 - this.drag * STEP);
    const h2 = STEP * STEP;

    for (let i = 0; i < this.count; i++) {
      if (inv[i] === 0) continue;
      const k = i * 3;
      for (let a = 0; a < 3; a++) {
        const now = p[k + a];
        p[k + a] = now + (now - q[k + a]) * keep + (f[k + a] - (a === 1 ? this.gravity : 0)) * h2;
        q[k + a] = now;
      }
    }

    for (let n = 0; n < ITERATIONS; n++) {
      for (const { a, b, len, give } of this.links) {
        const wa = inv[a];
        const wb = inv[b];
        const w = wa + wb;
        if (w === 0) continue;
        const ia = a * 3;
        const ib = b * 3;
        const dx = p[ib] - p[ia];
        const dy = p[ib + 1] - p[ia + 1];
        const dz = p[ib + 2] - p[ia + 2];
        const d = Math.hypot(dx, dy, dz) || 1e-6;
        // A cord with give only resists part of the way on each pass.
        const s = ((d - len) / d / w) * (1 - give);
        p[ia] += dx * s * wa;
        p[ia + 1] += dy * s * wa;
        p[ia + 2] += dz * s * wa;
        p[ib] -= dx * s * wb;
        p[ib + 1] -= dy * s * wb;
        p[ib + 2] -= dz * s * wb;
      }
    }
  }

  /** Run ahead without drawing, for visitors who asked for less motion. */
  settle(seconds: number) {
    const drag = this.drag;
    this.drag = 4;
    for (let t = 0; t < seconds; t += STEP) this.step();
    this.drag = drag;
    this.q.set(this.p);
  }
}

/** One number on a spring: a twist, a lean, a press. */
export class Spring {
  value: number;
  target: number;
  speed = 0;
  constructor(
    value: number,
    /** How hard it pulls back. */
    private readonly pull: number,
    /** How quickly it calms down. */
    private readonly calm: number
  ) {
    this.value = value;
    this.target = value;
  }
  advance(dt: number) {
    const h = Math.min(dt, 0.05) / 4;
    for (let i = 0; i < 4; i++) {
      this.speed += (-(this.value - this.target) * this.pull - this.speed * this.calm) * h;
      this.value += this.speed * h;
    }
    return this.value;
  }
}
