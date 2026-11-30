// Un "controller" traduce algo (teclado, IA, en el futuro gamepad/red) a una
// INTENCIÓN. El luchador solo lee intenciones, nunca teclas directamente.
export function emptyIntent() {
  return {
    left: false, right: false, down: false, up: false,
    jumpPressed: false, jumpHeld: false,
    attackPressed: false, dashPressed: false, specialPressed: false,
    special2Pressed: false, flyPressed: false,
  };
}

export class KeyboardController {
  constructor(keyboard, binding) {
    this.kb = keyboard;
    this.b = binding;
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
      dashPressed: kb.wasPressed(b.dash),
      specialPressed: kb.wasPressed(b.special),
      special2Pressed: kb.wasPressed(b.special2),
      flyPressed: kb.wasPressed(b.fly),
    };
  }
}

// IA sencilla para tener contra quién practicar.
export class CpuController {
  constructor() {
    this.thinkTimer = 0;
    this.plan = 'approach';
    this.holdJump = 0;
  }

  getIntent(self, world) {
    const i = emptyIntent();
    const target = world.fighters.find((f) => f !== self);
    if (!target || target.isKO || self.isKO) return i;

    // si el rival es invisible, la CPU no sabe dónde está: se mueve al azar
    if (target.invisible > 0) {
      if (--this.thinkTimer <= 0) { this.thinkTimer = 20 + Math.floor(Math.random() * 30); this.wander = Math.random() < 0.5 ? -1 : 1; }
      if (this.wander > 0) i.right = true; else i.left = true;
      if (Math.random() < 0.03) i.attackPressed = true;
      return i;
    }
    const dx = target.x - self.x;
    const dist = Math.abs(dx);
    const dirToTarget = Math.sign(dx) || 1;

    if (--this.thinkTimer <= 0) {
      this.thinkTimer = 10 + Math.floor(Math.random() * 25);
      const r = Math.random();
      const lowHp = self.health < self.stats.maxHealth * 0.3;
      if (lowHp && r < 0.25) this.plan = 'retreat';
      else if (r < 0.12) this.plan = 'wait';
      else this.plan = 'approach';
    }

    if (this.plan === 'approach' && dist > 32) {
      if (dirToTarget > 0) i.right = true; else i.left = true;
      if (dist > 190 && Math.random() < 0.02) i.dashPressed = true;
    } else if (this.plan === 'retreat') {
      if (dirToTarget > 0) i.left = true; else i.right = true;
      if (Math.random() < 0.015) i.jumpPressed = true;
    }

    // saltar si el rival está arriba o, de vez en cuando, para variar
    if (self.onGround && ((target.y < self.y - 45 && dist < 160) || Math.random() < 0.004)) {
      i.jumpPressed = true;
      this.holdJump = 12;
    }
    if (this.holdJump > 0) { this.holdJump--; i.jumpHeld = true; }

    // usar poderes de vez en cuando
    if (self.def.special && self.energy > 40 && Math.random() < 0.008) {
      i.specialPressed = true;
      i.down = self.def.specialDown ? Math.random() < 0.35 : false;
      if (dirToTarget !== self.forward.x) { if (dirToTarget > 0) i.right = true; else i.left = true; }
    }

    // atacar si está en rango (con algo de "tiempo de reacción" aleatorio)
    const inRange = dist < 44 && Math.abs(target.y - self.y) < 38;
    if (inRange && Math.random() < 0.22) {
      // mirar al rival antes de pegar
      if (Math.sign(dx) !== self.facing && dx !== 0) { if (dx > 0) i.right = true; else i.left = true; }
      i.attackPressed = true;
    }
    return i;
  }
}
