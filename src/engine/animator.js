// Lleva el tiempo de la animación actual. Sirve tanto para sprites como para
// el stickman procedural.
export class Animator {
  constructor() {
    this.name = null;
    this.time = 0;
  }

  play(name) {
    if (name !== this.name) {
      this.name = name;
      this.time = 0;
    }
  }

  restart() {
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  // progress (0..1) opcional: los ataques sincronizan el frame con el golpe real.
  static frameFor(anim, time, progress = null) {
    const n = anim.frames.length;
    let i;
    if (progress != null) i = Math.min(n - 1, Math.floor(progress * n));
    else {
      i = Math.floor(time * anim.fps);
      i = anim.loop ? i % n : Math.min(n - 1, i);
    }
    return anim.frames[i];
  }
}
