import { CONFIG } from '../config.js';
import { Camera } from '../engine/camera.js';
import { Keyboard } from '../input/keyboard.js';
import { BINDINGS, ALL_GAME_KEYS } from '../input/bindings.js';
import { KeyboardController, CpuController } from '../input/controllers.js';
import { GamepadInput } from '../input/gamepad.js';
import { CHARACTERS } from '../characters/index.js';
import { STAGES } from '../stages/index.js';
import { Fighter } from './fighter.js';
import { Effects } from './effects.js';
import { Stage } from './stage.js';
import { Hud } from './hud.js';
import { resolveHits, separateFighters } from '../combat/combat.js';
import { drawFighter } from '../render/fighterRenderer.js';

export class Game {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.assets = assets;

    this.keyboard = new Keyboard(ALL_GAME_KEYS);
    this.gamepads = new GamepadInput(this.keyboard);
    this.isTouch = false;
    this.controllers = [
      new KeyboardController(this.keyboard, BINDINGS.p1),
      new KeyboardController(this.keyboard, BINDINGS.p2),
    ];
    this.cpu = new CpuController();
    this.cpu.isCpu = true;
    this.cpuEnabled = true;

    this.camera = new Camera();
    this.effects = new Effects();
    this.stageIndex = 0;
    this.stage = this.buildStage();
    this.hud = new Hud();

    this.charIndex = [0, 1];
    this.fighters = [this.createFighter(0), this.createFighter(1)];
    this.time = 0;
    this.hitstop = 0;
    this.slowmo = 0;
    this.screenFlash = 0;
    this.paused = false;
    this.debug = false;
    this.wins = [0, 0];
    this.round = 1;
    this.startRound();
  }

  buildStage() {
    // una imagen propia en assets/backgrounds/escenario.png reemplaza al primer escenario
    const img = this.stageIndex === 0 ? this.assets.getImage('background') : null;
    return new Stage(STAGES[this.stageIndex], img);
  }

  createFighter(slot) {
    const character = CHARACTERS[this.charIndex[slot] % CHARACTERS.length];
    const controller = slot === 1 && this.cpuEnabled ? this.cpu : this.controllers[slot];
    const mid = CONFIG.WORLD_WIDTH / 2;
    return new Fighter({
      character,
      sheet: this.assets.getSheet(character.id),
      controller,
      x: slot === 0 ? mid - 90 : mid + 90,
      facing: slot === 0 ? 1 : -1,
      slot,
    });
  }

  swapCharacter(slot) {
    this.charIndex[slot] = (this.charIndex[slot] + 1) % CHARACTERS.length;
    const old = this.fighters[slot];
    const f = this.createFighter(slot);
    f.x = old.x; f.y = old.y; f.facing = old.facing;
    this.fighters[slot] = f;
    this.effects.ring(f.x, f.y - 30, f.def.colors.accent, 24);
  }

  startRound() {
    this.fighters.forEach((f) => f.reset());
    this.effects.clear();
    this.camera.snap(this.fighters);
    this.hitstop = 0;
    this.slowmo = 0;
    this.roundState = 'intro';
    this.roundTimer = CONFIG.ROUND_INTRO_TICKS;
  }

  resetMatch() {
    this.wins = [0, 0];
    this.round = 1;
    this.startRound();
  }

  get inputLocked() {
    return this.roundState === 'intro';
  }

  handleGlobalKeys() {
    const kb = this.keyboard;
    const g = BINDINGS.global;
    if (kb.wasPressed(g.pause)) this.paused = !this.paused;
    if (kb.wasPressed(g.hitboxes)) this.debug = !this.debug;
    if (kb.wasPressed(g.help)) this.hud.showHelp = !this.hud.showHelp;
    if (kb.wasPressed(g.reset)) this.resetMatch();
    if (kb.wasPressed(g.stage)) {
      this.stageIndex = (this.stageIndex + 1) % STAGES.length;
      this.stage = this.buildStage();
    }
    if (kb.wasPressed(g.toggleCpu)) {
      this.cpuEnabled = !this.cpuEnabled;
      this.fighters[1].controller = this.cpuEnabled ? this.cpu : this.controllers[1];
    }
    if (kb.wasPressed(BINDINGS.p1.nextCharacter)) this.swapCharacter(0);
    if (kb.wasPressed(BINDINGS.p2.nextCharacter)) this.swapCharacter(1);
  }

  update(dt) {
    this.gamepads.poll();
    this.handleGlobalKeys();
    if (!this.paused) this.step(dt);
    this.keyboard.endTick();
  }

  step(dt) {
    this.time += dt;
    if (this.screenFlash > 0) this.screenFlash--;
    this.camera.update(this.fighters);

    // "hitstop": congelamos a los luchadores unos frames al impactar,
    // pero guardamos los botones apretados para que los combos no se pierdan.
    if (this.hitstop > 0) {
      this.hitstop--;
      for (const f of this.fighters) {
        const i = f.controller.getIntent(f, this);
        if (i.attackPressed && f.move && f.move.next) f.comboQueued = true;
      }
      return;
    }
    // cámara lenta (en el K.O.): la acción avanza 1 de cada 3 ticks
    if (this.slowmo > 0) {
      this.slowmo--;
      if (this.slowmo % 3) return;
    }

    for (const f of this.fighters) f.update(dt, this);
    separateFighters(this.fighters);
    this.limitSeparation();
    resolveHits(this.fighters, this);
    this.effects.update(dt);
    this.updateRound();
  }

  // que ambos luchadores entren siempre en la cámara
  limitSeparation() {
    const [a, b] = this.fighters;
    const d = b.x - a.x;
    const excess = Math.abs(d) - CONFIG.MAX_SEPARATION;
    if (excess > 0) {
      const s = Math.sign(d);
      a.x += (s * excess) / 2;
      b.x -= (s * excess) / 2;
      if (Math.sign(a.vx) === -s) a.vx = 0;
      if (Math.sign(b.vx) === s) b.vx = 0;
    }
  }

  updateRound() {
    if (this.roundState === 'intro') {
      if (--this.roundTimer <= 0) this.roundState = 'fight';
    } else if (this.roundState === 'fight') {
      const loser = this.fighters.find((f) => f.isKO);
      if (loser) {
        const winner = this.fighters.find((f) => f !== loser);
        this.wins[winner.slot]++;
        this.roundState = 'ko';
        this.roundTimer = CONFIG.ROUND_RESET_TICKS;
        this.hitstop = 14;
        this.slowmo = 60;
        this.screenFlash = 4;
        this.camera.addShake(8);
      }
    } else if (this.roundState === 'ko' && --this.roundTimer <= 0) {
      if (this.wins.some((w) => w >= CONFIG.ROUNDS_TO_WIN)) this.resetMatch();
      else {
        this.round++;
        this.startRound();
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const camX = this.camera.viewX;
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(this.camera.ox, this.camera.oy);
    this.stage.drawBack(ctx, camX, this.time);

    ctx.save();
    ctx.translate(-camX, 0);
    // el que ataca se dibuja adelante
    const order = [...this.fighters].sort((a, b) => (a.state === 'attack') - (b.state === 'attack'));
    for (const f of order) drawFighter(ctx, f, this.time);
    this.effects.draw(ctx);
    if (this.debug) this.drawDebug(ctx);
    ctx.restore();

    this.stage.drawFront(ctx, camX, this.time);
    ctx.restore();

    if (this.screenFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.12 * this.screenFlash})`;
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    }
    this.hud.draw(ctx, this);
  }

  drawDebug(ctx) {
    for (const f of this.fighters) {
      const h = f.hurtbox;
      ctx.strokeStyle = '#2ad1ff';
      ctx.strokeRect(Math.round(h.x) + 0.5, Math.round(h.y) + 0.5, h.w - 1, h.h - 1);
      const hb = f.getActiveHitbox();
      if (hb) {
        ctx.fillStyle = 'rgba(255,40,40,0.45)';
        ctx.fillRect(Math.round(hb.x), Math.round(hb.y), hb.w, hb.h);
      }
      ctx.fillStyle = '#ff0';
      ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
    }
  }
}
