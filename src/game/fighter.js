import { CONFIG } from '../config.js';
import { Animator } from '../engine/animator.js';
import { resolveMoves } from '../combat/moves.js';
import { emptyIntent } from '../input/controllers.js';

export const STATE = {
  IDLE: 'idle', WALK: 'walk', JUMP: 'jump', FALL: 'fall',
  DASH: 'dash', ATTACK: 'attack', HURT: 'hurt', KO: 'ko',
};

const approach = (v, target, amount) => (v < target ? Math.min(target, v + amount) : Math.max(target, v - amount));

// Un luchador: posición, física, máquina de estados y ataques.
// No sabe nada de teclas: lee una "intención" de su controller.
export class Fighter {
  constructor({ character, sheet, controller, x, facing, slot }) {
    this.def = character;
    this.stats = character.stats;
    this.moves = resolveMoves(character.moves);
    this.sheet = sheet;            // SpriteSheet o null (=> stickman procedural)
    this.controller = controller;
    this.slot = slot;              // 0 = P1, 1 = P2
    this.anim = new Animator();
    this.spawnX = x;
    this.spawnFacing = facing;
    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = CONFIG.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.spawnFacing;
    this.onGround = true;
    this.health = this.stats.maxHealth;
    this.displayHealth = this.health;  // barra "fantasma" que baja despacio
    this.state = STATE.IDLE;
    this.stateTicks = 0;
    this.airJumpsLeft = this.stats.airJumps;
    this.airDashAvailable = true;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.jumpHeld = false;
    this.dashTicks = 0;
    this.dashCooldown = 0;
    this.invuln = 0;
    this.hitstun = 0;
    this.flash = 0;
    this.move = null;
    this.moveTick = 0;
    this.comboQueued = false;
    this.hitTargets = new Set();
    this.trail = [];
    this.lastIntent = emptyIntent();
  }

  get isKO() { return this.state === STATE.KO; }

  get hurtbox() {
    const { w, h } = this.def.body;
    return { x: this.x - w / 2, y: this.y - h, w, h };
  }

  setState(s) {
    if (this.state !== s) {
      this.state = s;
      this.stateTicks = 0;
    }
  }

  // ---------------------------------------------------------------- update
  update(dt, world) {
    const inp = world.inputLocked ? emptyIntent() : this.controller.getIntent(this, world);
    this.lastIntent = inp;
    this.jumpHeld = inp.jumpHeld;
    this.stateTicks++;
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.invuln > 0) this.invuln--;
    if (this.flash > 0) this.flash--;
    if (this.coyote > 0) this.coyote--;
    this.jumpBuffer = inp.jumpPressed ? CONFIG.JUMP_BUFFER_TICKS : Math.max(0, this.jumpBuffer - 1);

    switch (this.state) {
      case STATE.KO: this.updateKO(dt); break;
      case STATE.HURT: this.updateHurt(dt); break;
      case STATE.DASH: this.updateDash(dt, inp, world); break;
      case STATE.ATTACK: this.updateAttack(dt, inp, world); break;
      default: this.updateMovement(dt, inp, world);
    }

    this.integrate(dt, world);
    this.displayHealth = approach(this.displayHealth, this.health, 40 * dt);
    this.updateTrail();
    this.anim.play(this.animName());
    this.anim.update(dt);
  }

  updateMovement(dt, inp, world) {
    const s = this.stats;
    const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (dir) this.facing = dir;
    const accel = (this.onGround ? s.groundAccel : s.airAccel) * dt;
    this.vx = approach(this.vx, dir * s.walkSpeed, accel);

    // salto (con coyote time y buffer) y salto aéreo
    if (this.jumpBuffer > 0) {
      if (this.onGround || this.coyote > 0) {
        this.doJump(s.jumpVelocity, world, false);
      } else if (this.airJumpsLeft > 0) {
        this.airJumpsLeft--;
        this.doJump(s.jumpVelocity * 0.88, world, true);
      }
    }

    // impulso / dash
    if (inp.dashPressed && this.dashCooldown <= 0 && (this.onGround || this.airDashAvailable)) {
      return this.startDash(dir || this.facing, world);
    }

    // ataque
    if (inp.attackPressed) return this.startMove(this.onGround ? 'jab1' : 'air', world);

    // poder especial (cada personaje lo define en su archivo)
    if (inp.specialPressed && typeof this.def.special === 'function') this.def.special(this, world);

    if (this.onGround) this.setState(Math.abs(this.vx) > 8 && dir ? STATE.WALK : STATE.IDLE);
    else this.setState(this.vy < 0 ? STATE.JUMP : STATE.FALL);
  }

  doJump(velocity, world, isAirJump) {
    this.vy = -velocity;
    this.onGround = false;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.setState(STATE.JUMP);
    this.anim.restart();
    if (isAirJump) world.effects.ring(this.x, this.y - 2, 'rgba(255,255,255,0.8)', 14);
    else world.effects.dust(this.x, this.y, 5);
  }

  startDash(dir, world) {
    this.facing = dir;
    this.dashTicks = this.stats.dashTicks;
    this.dashCooldown = this.stats.dashCooldown;
    this.invuln = this.stats.dashInvulnTicks;
    if (!this.onGround) this.airDashAvailable = false;
    this.setState(STATE.DASH);
    world.effects.dust(this.x, this.y, 6, -dir);
  }

  updateDash(dt, inp, world) {
    this.vx = this.facing * this.stats.dashSpeed;
    this.vy = 0;
    this.dashTicks--;
    // se puede cancelar el impulso con un ataque
    if (inp.attackPressed) {
      this.vx *= 0.6;
      return this.startMove(this.onGround ? 'jab1' : 'air', world);
    }
    if (this.dashTicks <= 0) {
      this.vx *= 0.45;
      this.setState(this.onGround ? STATE.IDLE : STATE.FALL);
    }
  }

  startMove(name, world) {
    const m = this.moves[name];
    if (!m) return;
    this.move = m;
    this.moveTick = 0;
    this.comboQueued = false;
    this.hitTargets.clear();
    this.vx += this.facing * (m.lunge || 0);
    this.setState(STATE.ATTACK);
    this.anim.restart();
    if (m.onStart) m.onStart(this, world);
  }

  updateAttack(dt, inp, world) {
    const m = this.move;
    this.moveTick++;
    if (inp.attackPressed && m.next) this.comboQueued = true;

    if (this.onGround) this.vx = approach(this.vx, 0, 1300 * dt);
    else {
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      this.vx = approach(this.vx, dir * this.stats.walkSpeed, this.stats.airAccel * 0.5 * dt);
    }

    const total = m.startup + m.active + m.recovery;
    const canChain = this.moveTick >= m.startup + m.active;
    if (canChain && this.comboQueued && m.next && this.onGround) return this.startMove(m.next, world);
    if (this.moveTick >= total) this.endMove();
  }

  endMove() {
    this.move = null;
    this.setState(this.onGround ? STATE.IDLE : STATE.FALL);
  }

  get moveProgress() {
    if (!this.move) return 0;
    const m = this.move;
    return Math.min(1, this.moveTick / (m.startup + m.active + m.recovery));
  }

  // Hitbox activo en coordenadas de mundo (o null).
  getActiveHitbox() {
    const m = this.move;
    if (this.state !== STATE.ATTACK || !m) return null;
    if (this.moveTick < m.startup || this.moveTick >= m.startup + m.active) return null;
    const hb = m.hitbox;
    const x = this.facing > 0 ? this.x + hb.x : this.x - hb.x - hb.w;
    return { x, y: this.y + hb.y, w: hb.w, h: hb.h };
  }

  updateHurt(dt) {
    this.hitstun--;
    if (this.onGround) this.vx = approach(this.vx, 0, 1000 * dt);
    if (this.hitstun <= 0) this.setState(this.onGround ? STATE.IDLE : STATE.FALL);
  }

  updateKO(dt) {
    if (this.onGround) this.vx = approach(this.vx, 0, 720 * dt);
  }

  // Recibir un golpe. Devuelve true si conectó.
  takeHit(attacker, move, world) {
    if (this.invuln > 0 || this.isKO) return false;
    const dir = Math.sign(this.x - attacker.x) || attacker.facing;
    this.health = Math.max(0, this.health - move.damage);
    this.flash = 6;
    // cuanto menos vida, más retroceso (estilo "smash")
    const scale = (1 + (1 - this.health / this.stats.maxHealth) * 0.6) / this.stats.weight;
    this.vx = dir * move.knockback.x * scale;
    if (move.knockback.y) {
      this.vy = -move.knockback.y * scale;
      this.onGround = false;
    }
    this.facing = -dir;
    this.move = null;
    this.hitstun = move.hitstun;
    this.setState(STATE.HURT);
    this.anim.restart();

    if (this.health <= 0) {
      this.setState(STATE.KO);
      this.vy = -460;
      this.vx = dir * 380;
      this.onGround = false;
    }
    return true;
  }

  // ---------------------------------------------------------------- física
  integrate(dt, world) {
    if (this.state !== STATE.DASH) {
      let g = CONFIG.GRAVITY;
      if (this.vy > 0) g *= CONFIG.FALL_GRAVITY_MULT;
      else if (!this.jumpHeld && this.state === STATE.JUMP) g *= CONFIG.JUMP_CUT_GRAVITY_MULT;
      this.vy = Math.min(CONFIG.MAX_FALL_SPEED, this.vy + g * dt);
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // suelo
    const wasOnGround = this.onGround;
    if (this.y >= CONFIG.GROUND_Y && this.vy >= 0) {
      this.y = CONFIG.GROUND_Y;
      if (!wasOnGround) this.land(world);
      this.vy = 0;
      this.onGround = true;
    } else if (this.y < CONFIG.GROUND_Y) {
      if (wasOnGround) this.coyote = this.vy < 0 ? 0 : CONFIG.COYOTE_TICKS;
      this.onGround = false;
    }

    // paredes (rebote si sale volando)
    const half = this.def.body.w / 2;
    const minX = CONFIG.STAGE_LEFT + half;
    const maxX = CONFIG.STAGE_RIGHT - half;
    if (this.x < minX || this.x > maxX) {
      this.x = Math.max(minX, Math.min(maxX, this.x));
      if ((this.state === STATE.HURT || this.isKO) && Math.abs(this.vx) > 220) {
        this.vx *= -0.45;
        world.effects.spark(this.x, this.y - 30, Math.sign(this.vx), 8, '#ffffff');
        world.camera.addShake(2);
      } else this.vx = 0;
    }
  }

  land(world) {
    this.airJumpsLeft = this.stats.airJumps;
    this.airDashAvailable = true;
    world.effects.dust(this.x, this.y, this.vy > 600 ? 9 : 4);
    if (this.state === STATE.JUMP || this.state === STATE.FALL) this.setState(STATE.IDLE);
    if (this.state === STATE.ATTACK && this.move && this.move.name === 'air') this.endMove();
    if (this.isKO) world.camera.addShake(2);
  }

  // ---------------------------------------------------------------- animación
  animName() {
    if (this.state === STATE.ATTACK && this.move) return this.move.anim;
    return this.state;
  }

  updateTrail() {
    if (this.state === STATE.DASH) {
      this.trail.push({ x: this.x, y: this.y, facing: this.facing, anim: 'dash', time: this.anim.time, life: 10 });
    }
    for (const t of this.trail) t.life--;
    this.trail = this.trail.filter((t) => t.life > 0);
  }
}
