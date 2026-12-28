// Un "controller" traduce algo (teclado, IA, en el futuro gamepad/red) a una
// INTENCIÓN. El luchador solo lee intenciones, nunca teclas directamente.
export function emptyIntent() {
  return {
    left: false, right: false, down: false, up: false,
    jumpPressed: false, jumpHeld: false,
    attackPressed: false, dashPressed: false, specialPressed: false,
    special2Pressed: false, flyPressed: false, tauntPressed: false,
  };
}

export class KeyboardController {
  constructor(keyboard, binding) {
    this.kb = keyboard;
    this.b = binding;
    // saltar SIN la tecla de "arriba" (en 3D arriba/abajo es para adelante y atrás)
    this.jumpOnly = binding.jump.filter((k) => !binding.up.includes(k));
    this.lastTap = { dir: 0, t: 0 };
  }

  // tocar 2 veces rápido una dirección = impulso
  doubleTap(kb, b) {
    const dir = kb.wasPressed(b.left) ? -1 : kb.wasPressed(b.right) ? 1 : 0;
    if (!dir) return false;
    const now = performance.now();
    const hit = this.lastTap.dir === dir && now - this.lastTap.t < 260;
    this.lastTap = hit ? { dir: 0, t: 0 } : { dir, t: now };
    return hit;
  }

  getIntent() {
    const { kb, b } = this;
    return {
      left: kb.isHeld(b.left),
      right: kb.isHeld(b.right),
      down: kb.isHeld(b.down),
      up: kb.isHeld(b.up),
      jumpPressed: kb.wasPressed(b.jump),
      jumpHeld: kb.isHeld(b.jump),
      attackPressed: kb.wasPressed(b.attack),
      dashPressed: kb.wasPressed(b.dash) || this.doubleTap(kb, b),
      jumpOnlyPressed: kb.wasPressed(this.jumpOnly),
      jumpOnlyHeld: kb.isHeld(this.jumpOnly),
      specialPressed: kb.wasPressed(b.special),
      special2Pressed: kb.wasPressed(b.special2),
      flyPressed: kb.wasPressed(b.fly),
      tauntPressed: b.taunt ? kb.wasPressed(b.taunt) : false,
    };
  }
}

// IA sencilla para tener contra quién practicar (también maneja al JEFE).
export class CpuController {
  constructor() {
    this.thinkTimer = 0;
    this.plan = 'approach';
    this.holdJump = 0;
    this.lastSeen = new Map(); // dónde vio por última vez a cada rival
  }

  // el enemigo visible más cercano (si todos son invisibles, el más cercano igual, pero "a ciegas")
  pickTarget(self, world) {
    let best = null;
    let bestD = Infinity;
    const pool = world.lava ? world.fighters.concat(world.lava.targets()) : world.fighters;
    for (const o of pool) {
      if (o.team === self.team || o.isKO) continue;
      const d = Math.abs(o.x - self.x) + (o.invisible > 0 ? 2000 : 0);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  }

  getIntent(self, world) {
    const i = emptyIntent();
    const target = this.pickTarget(self, world);
    if (!target || self.isKO) return i;
    const k = self.def.moveScale || 1; // el jefe llega más lejos

    // INVISIBLE: la CPU no lo ve. Va al último lugar donde lo vio y busca por ahí.
    if (target.invisible > 0) {
      const seen = this.lastSeen.get(target) ?? self.x;
      if (--this.thinkTimer <= 0) {
        this.thinkTimer = 30 + Math.floor(Math.random() * 40);
        this.searchX = seen + (Math.random() - 0.5) * 220;
      }
      const dx = (this.searchX ?? seen) - self.x;
      if (Math.abs(dx) > 12) { if (dx > 0) i.right = true; else i.left = true; }
      if (Math.random() < 0.004) i.attackPressed = true; // algún golpe al aire
      return i;
    }
    this.lastSeen.set(target, target.x);

    const dx = target.x - self.x;
    const dist = Math.abs(dx);
    const dirToTarget = Math.sign(dx) || 1;
    // en 3D: también se acomoda adelante / atrás para quedar a la altura del rival
    if (world.depth3D) {
      const dz = (target.z || 0) - (self.z || 0);
      if (dz > 12) i.zMove = 1; else if (dz < -12) i.zMove = -1;
    }

    if (--this.thinkTimer <= 0) {
      this.thinkTimer = 10 + Math.floor(Math.random() * 25);
      const r = Math.random();
      const lowHp = self.health < self.stats.maxHealth * 0.3;
      if (lowHp && r < 0.25 && !self.def.boss) this.plan = 'retreat';
      else if (r < 0.12) this.plan = 'wait';
      else this.plan = 'approach';
    }

    if (this.plan === 'approach' && dist > 32 * k) {
      if (dirToTarget > 0) i.right = true; else i.left = true;
      if (dist > 190 && Math.random() < 0.02) i.dashPressed = true;
    } else if (this.plan === 'retreat') {
      if (dirToTarget > 0) i.left = true; else i.right = true;
      if (Math.random() < 0.015) i.jumpPressed = true;
    }

    // saltar si el rival está arriba o, de vez en cuando, para variar
    if (self.onGround && ((target.y < self.y - 45 && dist < 160 * k) || Math.random() < 0.004)) {
      i.jumpPressed = true;
      this.holdJump = 12;
    }
    if (this.holdJump > 0) { this.holdJump--; i.jumpHeld = true; }

    // usar poderes de vez en cuando
    const aggr = self.def.aggression ?? 1;
    if (self.def.special && self.energy > 40 && Math.random() < (self.def.boss ? 0.012 : 0.008) * aggr) {
      i.specialPressed = true;
      i.down = self.def.specialDown ? Math.random() < 0.35 : false;
      if (dirToTarget !== self.forward.x) { if (dirToTarget > 0) i.right = true; else i.left = true; }
    }

    // atacar si está en rango (con algo de "tiempo de reacción" aleatorio)
    const inRange = dist < 44 * k && Math.abs(target.y - self.y) < 38 * k;
    if (inRange && Math.random() < 0.22 * aggr) {
      if (Math.sign(dx) !== self.facing && dx !== 0) { if (dx > 0) i.right = true; else i.left = true; }
      i.attackPressed = true;
      if (Math.random() < 0.18) i.down = true; // a veces barrida (o picada en el aire)
    }
    return i;
  }
}
