import { CONFIG } from '../config.js';
import { Animator } from '../engine/animator.js';
import { resolveMoves } from '../combat/moves.js';
import { emptyIntent } from '../input/controllers.js';
import { overlap } from './level.js';
import { SIG_COUNT } from '../render/poses.js';

export const STATE = {
  IDLE: 'idle', WALK: 'walk', JUMP: 'jump', FALL: 'fall',
  DASH: 'dash', ATTACK: 'attack', HURT: 'hurt', KO: 'ko',
};

// Direcciones de gravedad. ex = "adelante" sobre la superficie, ey = "hacia abajo" (hacia donde cae).
// angle = rotación del dibujo. Esto permite caminar por paredes y techo (Vaquero).
export const GRAVITY_DIRS = {
  down: { ex: { x: 1, y: 0 }, ey: { x: 0, y: 1 }, angle: 0 },
  up: { ex: { x: -1, y: 0 }, ey: { x: 0, y: -1 }, angle: Math.PI },
  left: { ex: { x: 0, y: 1 }, ey: { x: -1, y: 0 }, angle: Math.PI / 2 },
  right: { ex: { x: 0, y: -1 }, ey: { x: 1, y: 0 }, angle: -Math.PI / 2 },
};
// signo "natural" para que flecha derecha = derecha de la pantalla (o subir, en paredes)
const NATURAL_SIGN = { down: 1, up: -1, right: 1, left: -1 };

const approach = (v, target, amount) => (v < target ? Math.min(target, v + amount) : Math.max(target, v - amount));

// Un luchador: posición, física, máquina de estados, ataques y poderes.
// No sabe nada de teclas: lee una "intención" de su controller.
export class Fighter {
  constructor({ character, sheet, controller, x, facing, slot, team }) {
    this.team = team ?? slot;      // los del mismo equipo no se pegan entre sí
    this.def = character;
    this.baseStats = character.stats;
    this.stats = { ...character.stats };
    this.moves = resolveMoves(character.moves);
    this.weaponMoves = {};
    for (const [w, ov] of Object.entries(character.weaponMoves || {})) this.weaponMoves[w] = resolveMoves(ov, this.moves);
    // personajes más grandes (el JEFE): agranda el alcance de todos sus golpes
    if (character.moveScale) {
      const k = character.moveScale;
      for (const m of Object.values(this.moves)) {
        if (m.hitbox) m.hitbox = { x: m.hitbox.x * k, y: m.hitbox.y * k, w: m.hitbox.w * k, h: m.hitbox.h * k };
        if (m.lunge) m.lunge *= 1.3;
      }
    }
    this.sheet = sheet;            // SpriteSheet o null (=> stickman procedural)
    this.controller = controller;
    this.slot = slot;              // 0 = P1, 1 = P2
    this.anim = new Animator();
    // animación propia (burla / festejo): una de las 12, según el personaje
    let h = 0;
    for (const ch of String(character.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    this.sigAnim = character.sig || `sig${h % SIG_COUNT}`;
    this.spawnX = x;
    this.spawnFacing = facing;
    this.reset();
  }

  reset() {
    this.z = 0;
    this.dragonForm = 0;
    this.dragonCd = 0;
    this.x = this.spawnX;
    this.y = CONFIG.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.spawnFacing;
    this.grav = 'down';
    this.inputSign = 1;
    this.gravTimer = 0;
    this.onGround = true;
    this.contacts = { left: false, right: false, up: false, down: true };
    this.flying = false;
    this.stats = { ...this.baseStats };
    this.buff = null;           // mejora temporal (velocidad, sable...)
    this.invisible = 0;         // ticks de invisibilidad
    this.riding = 0;            // ticks en moto
    this.plane = 0;             // ticks en avión
    this.frozen = 0;            // ticks congelado (burbuja del tiempo)
    this.eating = 0;            // ticks comiendo nachos (no se mueve ni ataca)
    this.taunt = 0;             // ticks haciendo su burla / festejo
    this.squashed = 0;          // ticks aplastado por el conejo gigante (queda bajito)
    this.stompCd = 0;
    this.shield = 0;            // ticks de escudo (bloquea golpes)
    this.poison = null;         // { ticks, dmg, color } daño en el tiempo
    this.noGravity = false;
    this.animOverride = null;
    this.ropeOut = false;
    this.health = this.stats.maxHealth;
    this.displayHealth = this.health;
    this.energy = 100;
    this.state = STATE.IDLE;
    this.stateTicks = 0;
    this.airJumpsLeft = this.stats.airJumps;
    this.airDashAvailable = true;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.jumpHeld = false;
    this.dropTimer = 0;
    this.dashTicks = 0;
    this.dashCooldown = 0;
    this.invuln = 0;
    this.hitstun = 0;
    this.flash = 0;
    this.move = null;
    this.moveTick = 0;
    this.comboQueued = false;
    this.hitTargets = new Set();
    this.cooldowns = {};
    this.weapon = this.def.startWeapon || null;
    this.hidden = new Set();       // accesorios ocultos (ej. la aureola cuando está lanzada)
    this.portalLock = null;
    this.wallTicks = 0;
    this.wallBlock = 0;
    this.spikeCd = 0;
    this.bounced = false;
    this.ammo = undefined;
    this.reload = 0;
    this.trail = [];
    this.lastIntent = emptyIntent();
  }

  get isKO() { return this.state === STATE.KO; }
  get G() { return GRAVITY_DIRS[this.grav]; }

  get hurtbox() {
    const { w, h } = this.def.body;
    const G = this.G;
    const cx = this.x - (G.ey.x * h) / 2;
    const cy = this.y - (G.ey.y * h) / 2;
    const hx = (Math.abs(G.ex.x) * w) / 2 + (Math.abs(G.ey.x) * h) / 2;
    const hy = (Math.abs(G.ex.y) * w) / 2 + (Math.abs(G.ey.y) * h) / 2;
    return { x: cx - hx, y: cy - hy, w: hx * 2, h: hy * 2 };
  }

  get center() {
    const b = this.hurtbox;
    return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  }

  // punto local (lx hacia adelante ya con facing aplicado, ly hacia "abajo") -> mundo
  localToWorld(lx, ly) {
    const G = this.G;
    return { x: this.x + G.ex.x * lx + G.ey.x * ly, y: this.y + G.ex.y * lx + G.ey.y * ly };
  }

  // dirección hacia donde mira, en coordenadas del mundo
  get forward() {
    const G = this.G;
    return { x: G.ex.x * this.facing, y: G.ex.y * this.facing };
  }

  get lvx() { const G = this.G; return this.vx * G.ex.x + this.vy * G.ex.y; }
  get lvy() { const G = this.G; return this.vx * G.ey.x + this.vy * G.ey.y; }
  setLocalVel(lx, ly) {
    const G = this.G;
    this.vx = lx * G.ex.x + ly * G.ey.x;
    this.vy = lx * G.ex.y + ly * G.ey.y;
  }

  inputDir(inp) {
    return ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * this.inputSign;
  }

  setGravity(g, world, keepSign = false) {
    if (g === this.grav) return;
    this.grav = g;
    if (!keepSign) this.inputSign = NATURAL_SIGN[g];
    this.onGround = false;
    this.flying = false;
    this.depenetrate(world);
  }

  // ---- mejoras temporales: { ticks, label, stats: {...}, weapon, trail }
  applyBuff(buff, world) {
    this.buff = { ...buff };
    this.stats = { ...this.baseStats, ...(buff.stats || {}) };
    if (buff.weapon) this.weapon = buff.weapon;
    const c = this.center;
    world.effects.ring(c.x, c.y, buff.color || '#ffffff', 30);
    world.effects.burst(c.x, c.y, 24, buff.color || '#ffffff');
    if (buff.label) world.effects.text(c.x, c.y - 44, `¡${buff.label}!`, buff.color || '#ffffff');
  }

  endBuff(world) {
    if (!this.buff) return;
    if (this.buff.weapon && this.weapon === this.buff.weapon) this.weapon = null;
    this.buff = null;
    this.stats = { ...this.baseStats };
    world.effects.dust(this.x, this.y, 5);
  }

  setState(s) {
    if (this.state !== s) {
      this.state = s;
      this.stateTicks = 0;
    }
  }

  // ---------------------------------------------------------------- update
  update(dt, world) {
    // congelado por la burbuja del tiempo: no se mueve ni piensa (los golpes se acumulan)
    if (this.frozen > 0) {
      this.frozen--;
      return;
    }
    if (this.eating > 0) this.eating--;
    if (this.squashed > 0) this.squashed--;
    if (this.stompCd > 0) this.stompCd--;
    if (this.taunt > 0) this.taunt--;
    // comiendo nachos: se queda quieto y no puede atacar
    let inp = world.inputLocked || this.eating > 0 || this.squashed > 200 ? emptyIntent() : this.controller.getIntent(this, world);
    // MUNDO 3D: arriba / abajo = caminar hacia atrás / adelante; saltar = solo el botón de saltar
    if (world.depth3D && !this.controller.isCpu && inp.zMove === undefined) {
      // CAMARA DESDE ATRAS: arriba = caminar para adelante (para donde mirás),
      // abajo = darse vuelta, izquierda / derecha = moverse de costado
      if (this.chaseFwd !== 1 && this.chaseFwd !== -1) this.chaseFwd = this.facing || 1;
      const downNow = !!inp.down;
      if (downNow && !this.prevDown && !this.isKO) this.chaseFwd = -this.chaseFwd;
      this.prevDown = downNow;
      const go = !!(inp.up || inp.down);
      const side = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      const fw = this.chaseFwd;
      inp = { ...inp, left: go && fw < 0, right: go && fw > 0, up: false, down: false, zMove: -side * fw };
      if (!this.isKO && this.state !== STATE.HURT) this.facing = fw;
    } else { this.prevDown = false; this.chaseFwd = null; }
    if (world.depth3D) {
      const zMove = inp.zMove ?? ((inp.up ? 1 : 0) - (inp.down ? 1 : 0));
      inp = { ...inp, up: false, down: false, zMove,
        jumpPressed: inp.jumpOnlyPressed ?? inp.jumpPressed, jumpHeld: inp.jumpOnlyHeld ?? inp.jumpHeld };
      if (zMove && !this.isKO && this.state !== STATE.HURT) this.moveDepth(zMove * this.stats.walkSpeed * 0.75 * dt, world);
    }
    this.lastIntent = inp;
    this.jumpHeld = inp.jumpHeld;
    this.stateTicks++;
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.invuln > 0) this.invuln--;
    if (this.flash > 0) this.flash--;
    if (this.coyote > 0) this.coyote--;
    if (this.dropTimer > 0) this.dropTimer--;
    for (const k in this.cooldowns) if (this.cooldowns[k] > 0) this.cooldowns[k]--;
    this.jumpBuffer = inp.jumpPressed ? CONFIG.JUMP_BUFFER_TICKS : Math.max(0, this.jumpBuffer - 1);
    if (!this.flying) this.energy = Math.min(100, this.energy + this.stats.energyRegen * (this.onGround ? 1 : 0.5) * dt);
    if (this.gravTimer > 0 && --this.gravTimer === 0 && !this.stats.wallWalk) this.setGravity('down', world);
    if (this.invisible > 0 && --this.invisible === 0) world.effects.dust(this.x, this.y - 20, 6);
    if (this.shield > 0) this.shield--;
    // CIPICO: forma de dragón inmortal
    if (this.dragonCd > 0) this.dragonCd--;
    if (this.dragonForm > 0) {
      this.dragonForm--;
      if (!this.isKO) this.flying = true;
      if (this.dragonForm === 0) {
        this.flying = false;
        world.effects.ring(this.center.x, this.center.y, '#b45aff', 40);
      }
    }
    if (this.poison) {
      if (this.poison.ticks % 30 === 0 && !this.isKO) {
        if (!this.def.immortal) this.health = Math.max(1, this.health - this.poison.dmg);
        world.effects.particles.push({ x: this.center.x, y: this.center.y, vx: 0, vy: -40, life: 20, size: 2, color: this.poison.color, gravity: 0 });
      }
      if (--this.poison.ticks <= 0) this.poison = null;
    }
    if (this.buff && --this.buff.ticks <= 0) this.endBuff(world);
    // Vaquero: tiempo límite en paredes / techo
    if (this.wallBlock > 0) this.wallBlock--;
    if (this.stats.wallWalk) {
      if (this.grav !== 'down') {
        this.wallTicks++;
        if (this.wallTicks >= this.stats.wallTime) {
          this.setGravity('down', world);
          this.wallBlock = this.stats.wallCooldown;
          world.effects.text(this.center.x, this.center.y - 44, '¡SE ACABO EL TIEMPO!', this.def.colors.accent2);
        }
      } else this.wallTicks = 0;
    }

    switch (this.state) {
      case STATE.KO: this.updateKO(dt); break;
      case STATE.HURT: this.updateHurt(dt); break;
      case STATE.DASH: this.updateDash(dt, inp, world); break;
      case STATE.ATTACK: this.updateAttack(dt, inp, world); break;
      default: this.updateMovement(dt, inp, world);
    }
    if (this.def.update) this.def.update(this, world, dt);

    this.integrate(dt, world);
    this.displayHealth = approach(this.displayHealth, this.health, 40 * dt);
    this.updateTrail();
    this.anim.play(this.animName());
    this.anim.update(dt);
  }

  useSpecial(inp, world) {
    const second = inp.special2Pressed || (inp.down && inp.specialPressed);
    const fn = second && this.def.specialDown ? this.def.specialDown : this.def.special;
    return typeof fn === 'function' ? fn(this, world) !== false : false;
  }

  updateMovement(dt, inp, world) {
    const s = this.stats;
    const dir = this.inputDir(inp);
    if (dir) this.facing = dir;

    if ((inp.specialPressed || inp.special2Pressed) && this.useSpecial(inp, world)) return;
    // botón VOLAR: despega directo (y si ya vuela, deja de volar)
    if (inp.flyPressed && this.def.dragonPower) { this.def.dragonPower(this, world); return; }
    if (inp.flyPressed && s.canFly && this.grav === 'down') {
      if (this.flying) { this.flying = false; this.setState(STATE.FALL); return; }
      if (this.energy > 15) {
        if (this.onGround) this.doJump(s.jumpVelocity * 0.6, world, false);
        return this.startFlight(world);
      }
    }
    if (this.flying) return this.updateFlight(dt, inp, world, dir);

    const accel = (this.onGround ? s.groundAccel : s.airAccel) * dt;
    this.setLocalVel(approach(this.lvx, dir * s.walkSpeed, accel), this.lvy);

    // bajar de una plataforma: abajo + saltar
    if (inp.down && this.jumpBuffer > 0 && this.onGround && this.grav === 'down' && this.onOneWay(world)) {
      this.dropTimer = 14;
      this.jumpBuffer = 0;
      this.onGround = false;
      this.y += 2;
    } else if (this.jumpBuffer > 0) {
      if (this.onGround || this.coyote > 0) {
        this.doJump(s.jumpVelocity, world, false);
      } else if (this.airJumpsLeft > 0) {
        this.airJumpsLeft--;
        this.doJump(s.jumpVelocity * 0.88, world, true);
      } else if (s.canFly && this.energy > 15 && this.grav === 'down') {
        this.startFlight(world);
        return;
      } else if (this.def.groundPound && this.grav === 'down') {
        // sin saltos en el aire: cae con fuerza contra el piso (Rojo Fuerte)
        this.jumpBuffer = 0;
        this.def.groundPound(this, world);
        return;
      }
    }

    if (inp.dashPressed && this.dashCooldown <= 0 && (this.onGround || this.airDashAvailable)) {
      return this.startDash(dir || this.facing, world);
    }
    if (inp.attackPressed) return this.startMove(this.pickAttack(inp), world);
    // burla (T / O): hace su animación propia y gana un poco de energía
    if (inp.tauntPressed && this.onGround && !this.taunt) {
      this.taunt = 70;
      this.energy = Math.min(100, this.energy + 10);
    }
    if (this.taunt > 0 && (dir || !this.onGround)) this.taunt = 0;

    // caminar por paredes y techo: al chocar caminando, se "pega" a esa superficie
    if (s.wallWalk && this.onGround && dir && !(this.wallBlock > 0)) {
      const m = { x: this.G.ex.x * dir, y: this.G.ex.y * dir };
      const side = m.x > 0 ? 'right' : m.x < 0 ? 'left' : m.y > 0 ? 'down' : 'up';
      if (this.contacts[side]) {
        this.setGravity(side, world, true);
        this.vx = 0; this.vy = 0;
        world.effects.ring(this.center.x, this.center.y, this.def.colors.accent2, 14);
      }
    }

    if (this.onGround) this.setState(Math.abs(this.lvx) > 8 && dir ? STATE.WALK : STATE.IDLE);
    else this.setState(this.lvy < 0 ? STATE.JUMP : STATE.FALL);
  }

  onOneWay(world) {
    const b = this.hurtbox;
    return world.level.solids.some((s) => s.oneWay && this.inZ(s) && Math.abs(s.y - (b.y + b.h)) < 1 && b.x < s.x + s.w && b.x + b.w > s.x);
  }

  // ---- vuelo (Héroe de Capa, Ángel): saltar en el aire sin saltos restantes
  startFlight(world) {
    this.flying = true;
    this.jumpBuffer = 0;
    this.vy = Math.min(this.vy, 0) * 0.3;
    world.effects.ring(this.x, this.y - 30, '#ffffff', 18);
    this.setState(STATE.FALL);
  }

  updateFlight(dt, inp, world, dir) {
    const sp = this.stats.flySpeed;
    const ty = inp.jumpHeld || inp.up ? -sp : inp.down ? sp : 0;
    this.vx = approach(this.vx, dir * sp, 1500 * dt);
    this.vy = approach(this.vy, ty, 1500 * dt);
    this.energy -= this.stats.flyCost * dt;
    if (this.energy <= 0 && !(this.dragonForm > 0)) { this.energy = 0; this.flying = false; }
    if (inp.flyPressed && !this.def.dragonPower) { this.flying = false; return; }
    if (inp.dashPressed && this.dashCooldown <= 0) return this.startDash(dir || this.facing, world);
    if (inp.attackPressed) return this.startMove('air', world);
    this.setState(STATE.FALL);
  }

  doJump(velocity, world, isAirJump) {
    this.setLocalVel(this.lvx, -velocity);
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
    world.effects.dust(this.x, this.y, 6, -this.forward.x);
  }

  updateDash(dt, inp, world) {
    this.setLocalVel(this.facing * this.stats.dashSpeed, 0);
    this.dashTicks--;
    if (inp.attackPressed) {
      this.setLocalVel(this.lvx * 0.6, 0);
      return this.startMove(this.getMove('dashStrike') ? 'dashStrike' : this.onGround ? 'jab1' : 'air', world);
    }
    if (this.dashTicks <= 0) {
      this.setLocalVel(this.lvx * 0.45, this.lvy);
      this.setState(this.onGround ? STATE.IDLE : STATE.FALL);
    }
  }

  // ---- ataques y poderes
  // qué golpe sale según la dirección: abajo = barrida, en el aire abajo = picada, arriba = mortal
  pickAttack(inp) {
    const has = (n) => !!this.getMove(n);
    if (this.onGround) return inp.down && has('sweep') ? 'sweep' : 'jab1';
    if (inp.down && has('divekick')) return 'divekick';
    if ((inp.up || inp.jumpHeld) && has('flipKick') && this.vy < 120) return 'flipKick';
    return 'air';
  }

  getMove(name) {
    // sin balas (recargando): ataca normal cuerpo a cuerpo
    const reloading = this.weapon === 'blaster' && this.ammo !== undefined && this.ammo <= 0;
    const set = !reloading && this.weapon && this.weaponMoves[this.weapon];
    return (set && set[name]) || this.moves[name];
  }

  startMove(name, world) {
    const m = this.getMove(name);
    if (!m) return false;
    if (m.cooldown && this.cooldowns[name] > 0) return false;
    const onceKey = `${this.slot}:${this.def.id}:${name}`;
    if (m.oncePerMatch && world.usedOnce && world.usedOnce.has(onceKey)) {
      world.effects.text(this.center.x, this.center.y - 44, 'YA LO USASTE', '#cccccc');
      return false;
    }
    if (m.cost && this.energy < m.cost) {
      world.effects.text(this.center.x, this.center.y - 40, 'SIN ENERGIA', '#9ad');
      return false;
    }
    if (m.cost) this.energy -= m.cost;
    if (m.oncePerMatch && world.usedOnce) world.usedOnce.add(onceKey);
    if (m.cooldown) this.cooldowns[name] = m.cooldown;
    this.move = m;
    this.moveTick = 0;
    this.comboQueued = false;
    this.hitTargets.clear();
    if (m.lunge) this.setLocalVel(this.lvx + this.facing * m.lunge, this.lvy);
    this.setState(STATE.ATTACK);
    this.anim.restart();
    if (m.onStart) m.onStart(this, world);
    return true;
  }

  get floating() {
    return this.flying || this.noGravity || (this.state === STATE.ATTACK && this.move && this.move.float);
  }

  updateAttack(dt, inp, world) {
    const m = this.move;
    this.moveTick++;
    if (inp.attackPressed && m.next) this.comboQueued = true;
    if (m.onTick) m.onTick(this, world, this.moveTick);
    if (this.moveTick === m.startup && m.onActive) m.onActive(this, world);
    if (m.hitInterval && this.moveTick > m.startup && (this.moveTick - m.startup) % m.hitInterval === 0) this.hitTargets.clear();

    if (m.dive && this.moveTick >= m.startup && !this.onGround && this.grav === 'down') {
      this.vx = this.facing * 330;
      this.vy = Math.max(this.vy, 620);
    } else if (this.floating) {
      this.vx = approach(this.vx, 0, 900 * dt);
      this.vy = approach(this.vy, 0, 900 * dt);
    } else if (this.onGround) {
      this.setLocalVel(approach(this.lvx, 0, 1300 * dt), this.lvy);
    } else {
      const dir = this.inputDir(inp);
      this.setLocalVel(approach(this.lvx, dir * this.stats.walkSpeed, this.stats.airAccel * 0.5 * dt), this.lvy);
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

  // Hitbox activo en coordenadas de mundo (o null). Se rota según la gravedad.
  getActiveHitbox() {
    const m = this.move;
    if (this.state !== STATE.ATTACK || !m || !m.hitbox) return null;
    if (this.moveTick < m.startup || this.moveTick >= m.startup + m.active) return null;
    const hb = m.hitbox;
    const a = this.localToWorld(this.facing * hb.x, hb.y);
    const b = this.localToWorld(this.facing * (hb.x + hb.w), hb.y + hb.h);
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  }

  updateHurt(dt) {
    this.hitstun--;
    if (this.onGround) this.setLocalVel(approach(this.lvx, 0, 1000 * dt), this.lvy);
    if (this.hitstun <= 0) this.setState(this.onGround ? STATE.IDLE : STATE.FALL);
  }

  updateKO(dt) {
    if (this.onGround) this.setLocalVel(approach(this.lvx, 0, 720 * dt), this.lvy);
  }

  // Recibir un golpe. hit = { damage, knockback, hitstun }. Devuelve true si conectó.
  takeHit(attacker, hit, world, dirOverride) {
    if (this.invuln > 0 || this.isKO) return false;
    if (this.shield > 0) {
      world.effects.ring(this.center.x, this.center.y, this.shieldColor || '#7fd4ff', 34);
      world.effects.text(this.center.x, this.center.y - 50, 'BLOQUEADO', this.shieldColor || '#7fd4ff');
      return false;
    }
    // EL INMORTAL (y Cipico hecho dragón): se pone blanco y no le pasa nada
    if (this.def.immortal || this.dragonForm > 0) {
      this.flash = 12;
      if (!this.immortalMsg || this.immortalMsg < world.time) {
        world.effects.text(this.center.x, this.center.y - 50, 'INMORTAL', '#ffffff');
        this.immortalMsg = world.time + 0.6;
      }
      return true;
    }
    const dir = dirOverride || Math.sign(this.center.x - (attacker ? attacker.center.x : this.x)) || (attacker ? attacker.forward.x : 1) || 1;
    this.health = Math.max(0, this.health - hit.damage);
    this.flash = 6;
    this.flying = false;
    const scale = (1 + (1 - this.health / this.stats.maxHealth) * 0.6) / this.stats.weight;
    this.vx = dir * hit.knockback.x * scale;
    if (hit.knockback.y) {
      this.vy = -hit.knockback.y * scale;
      this.onGround = false;
    }
    if (this.grav === 'down') this.facing = -dir;
    // golpe durante la carga de un poder => se interrumpe
    if (this.move && this.move.onInterrupt && this.moveTick < this.move.startup) this.move.onInterrupt(this, world);
    this.move = null;
    this.hitstun = hit.hitstun || 12;
    this.setState(STATE.HURT);
    this.anim.restart();

    if (this.health <= 0) {
      this.setGravity('down', world);
      this.setState(STATE.KO);
      this.vy = -460;
      this.vx = dir * 380;
      this.onGround = false;
    }
    return true;
  }

  // ---------------------------------------------------------------- física
  integrate(dt, world) {
    if (!this.floating && this.state !== STATE.DASH) {
      let g = CONFIG.GRAVITY;
      const lvy = this.lvy;
      if (lvy > 0) g *= CONFIG.FALL_GRAVITY_MULT;
      else if (!this.jumpHeld && this.state === STATE.JUMP) g *= CONFIG.JUMP_CUT_GRAVITY_MULT;
      this.setLocalVel(this.lvx, Math.min(CONFIG.MAX_FALL_SPEED, lvy + g * dt));
    }

    const wasOnGround = this.onGround;
    this.contacts = { left: false, right: false, up: false, down: false };
    const prevBox = this.hurtbox;
    this.x += this.vx * dt;
    this.collideAxis('x', world, prevBox);
    this.y += this.vy * dt;
    this.collideAxis('y', world, prevBox);

    // red de seguridad: nunca salir del mundo
    this.x = Math.max(0, Math.min(CONFIG.WORLD_WIDTH, this.x));
    if (this.y > CONFIG.HEIGHT + 80 || this.y < -80) { this.x = CONFIG.WORLD_WIDTH / 2; this.y = 100; this.vx = 0; this.vy = 0; }

    this.onGround = this.contacts[this.grav];
    // rebote (mapas creados): sale disparado para arriba
    if (this.bounced) {
      this.bounced = false;
      if (this.grav === 'down') {
        this.vy = -1050;
        this.onGround = false;
        this.airJumpsLeft = this.stats.airJumps;
        if (this.state !== STATE.HURT && this.state !== STATE.KO && this.state !== STATE.ATTACK) this.setState(STATE.JUMP);
        world.effects.ring(this.x, this.y, '#ffd84a', 18);
        return;
      }
    }
    // espinas: lastiman y tiran para arriba
    if (this.spikeCd > 0) this.spikeCd--;
    else if (world.level.hazards && !this.isKO) {
      const b = this.hurtbox;
      const hz = world.level.hazards.find((h) => overlap(b, h) && !(h.type === 'lava' && this.def.lavaProof));
      if (hz) {
        this.spikeCd = 45;
        const dmg = hz.type === 'lava' ? 6 : 8;
        if (!this.def.immortal) this.health = Math.max(1, this.health - dmg);
        this.flash = 6;
        this.vy = -620;
        this.onGround = false;
        this.hitstun = 18;
        this.move = null;
        this.flying = false;
        this.setState(STATE.HURT);
        if (hz.type === 'lava') {
          // la lava quema y te tira hacia la roca más cercana
          let best = null;
          for (const s of world.level.static) if (s.rock && (!best || Math.abs(s.x + s.w / 2 - this.x) < Math.abs(best.x + best.w / 2 - this.x))) best = s;
          if (best) this.vx = Math.sign(best.x + best.w / 2 - this.x) * 300;
          if (best && best.zr && world.depth3D) this.z = Math.max(best.zr[0] + 8, Math.min(best.zr[1] - 8, this.z || 0));
          this.vy = -760;
          world.effects.explosion(this.x, this.y - 4, 14);
          world.effects.text(this.x, this.y - 70, '¡QUEMA!', '#ff9a2a');
        } else {
          world.effects.spark(this.x, this.y - 4, 1, 10, '#ffffff');
          world.effects.text(this.x, this.y - 70, '8', '#ff6a6a');
        }
        world.camera.addShake(2);
        return;
      }
    }
    if (this.onGround && !wasOnGround) this.land(world);
    if (!this.onGround && wasOnGround) this.coyote = this.lvy < 0 ? 0 : CONFIG.COYOTE_TICKS;
  }

  collideAxis(axis, world, prevBox) {
    let box = this.hurtbox;
    const ghost = this.def.ghost; // atraviesa todo menos el suelo, las paredes y el techo
    for (const s of world.level.solids) {
      if (ghost && !s.base) continue;
      if (!this.inZ(s)) continue;
      if (!overlap(box, s)) continue;
      if (s.oneWay) {
        if (axis !== 'y' || this.grav !== 'down' || this.vy < 0 || this.dropTimer > 0) continue;
        if (prevBox.y + prevBox.h > s.y + 1) continue;
      }
      if (axis === 'x') {
        const v = this.vx;
        const pushLeft = v > 0 || (v === 0 && box.x + box.w / 2 < s.x + s.w / 2);
        if (pushLeft) { this.x -= box.x + box.w - s.x; this.contacts.right = true; } else { this.x += s.x + s.w - box.x; this.contacts.left = true; }
        if ((this.state === STATE.HURT || this.isKO) && Math.abs(v) > 220) {
          this.vx = -v * 0.45;
          world.effects.spark(this.center.x, this.center.y, Math.sign(this.vx), 8, '#ffffff');
          world.camera.addShake(2);
        } else this.vx = 0;
      } else {
        const v = this.vy;
        const pushUp = v > 0 || (v === 0 && box.y + box.h / 2 < s.y + s.h / 2);
        if (pushUp) {
          this.y -= box.y + box.h - s.y;
          this.contacts.down = true;
          if (s.type === 'bounce' && v > 0) this.bounced = true; // cayó sobre un rebote
        } else { this.y += s.y + s.h - box.y; this.contacts.up = true; }
        this.vy = 0;
      }
      box = this.hurtbox;
    }
  }

  // empuja hacia afuera si quedó dentro de un sólido (al cambiar gravedad, teletransportarse...)
  // en 3D cada roca tiene profundidad: solo choca si estás a su "altura" de adelante/atrás
  inZ(s) {
    if (!s.zr) return true;
    const z = this.z || 0;
    return z >= s.zr[0] && z <= s.zr[1];
  }

  // moverse adelante / atrás (solo en el mundo 3D)
  moveDepth(dz, world) {
    if (!dz) return;
    const old = this.z || 0;
    this.z = Math.max(-150, Math.min(260, old + dz));
    const b = this.hurtbox;
    const blocked = world.level.solids.some((s) => s.zr && !s.oneWay && overlap(b, s) && this.inZ(s) && !(old >= s.zr[0] && old <= s.zr[1]));
    if (blocked) this.z = old;
  }

  depenetrate(world) {
    for (let i = 0; i < 4; i++) {
      const b = this.hurtbox;
      const s = world.level.solids.find((q) => !q.oneWay && (!this.def.ghost || q.base) && this.inZ(q) && overlap(b, q));
      if (!s) return;
      const pushes = [
        { dx: s.x - (b.x + b.w), dy: 0 }, { dx: s.x + s.w - b.x, dy: 0 },
        { dx: 0, dy: s.y - (b.y + b.h) }, { dx: 0, dy: s.y + s.h - b.y },
      ].sort((p, q) => Math.abs(p.dx + p.dy) - Math.abs(q.dx + q.dy));
      this.x += pushes[0].dx;
      this.y += pushes[0].dy;
    }
  }

  land(world) {
    this.airJumpsLeft = this.stats.airJumps;
    this.airDashAvailable = true;
    this.flying = false;
    world.effects.dust(this.x, this.y, this.lvy > 600 ? 9 : 4);
    if (this.state === STATE.JUMP || this.state === STATE.FALL) this.setState(STATE.IDLE);
    if (this.state === STATE.ATTACK && this.move && this.move.onLand) {
      this.move.onLand(this, world);
      this.endMove();
    } else if (this.state === STATE.ATTACK && this.move && (this.move.name === 'air' || this.move.dive)) {
      if (this.move.dive) { world.effects.groundSlam(this.x, this.y, 30); world.camera.addShake(2); }
      this.endMove();
    }
    if (this.isKO) world.camera.addShake(2);
  }

  // ---------------------------------------------------------------- animación
  animName() {
    if (this.animOverride && this.state !== STATE.KO) return this.animOverride;
    if (this.state === STATE.ATTACK && this.move) return this.move.anim;
    if (this.taunt > 0 && this.state === STATE.IDLE) return this.sigAnim;
    if (this.flying && this.state !== STATE.HURT && this.state !== STATE.DASH) {
      return Math.abs(this.vx) > 60 ? 'fly' : 'hover';
    }
    return this.state;
  }

  updateTrail() {
    const fast = this.buff && this.buff.trail && Math.abs(this.vx) > 60 && this.stateTicks % 2 === 0;
    if (this.state === STATE.DASH || fast || (this.flying && Math.abs(this.vx) > 150)) {
      this.trail.push({ x: this.x, y: this.y, facing: this.facing, angle: this.G.angle, anim: this.animName(), time: this.anim.time, life: 10 });
    }
    for (const t of this.trail) t.life--;
    this.trail = this.trail.filter((t) => t.life > 0);
  }
}
