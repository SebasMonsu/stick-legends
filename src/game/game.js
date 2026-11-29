import { CONFIG } from '../config.js';
import { Camera } from '../engine/camera.js';
import { Keyboard } from '../input/keyboard.js';
import { BINDINGS, ALL_GAME_KEYS } from '../input/bindings.js';
import { KeyboardController, CpuController } from '../input/controllers.js';
import { CHARACTERS } from '../characters/index.js';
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
    this.controllers = [
      new KeyboardController(this.keyboard, BINDINGS.p1),
      new KeyboardController(this.keyboard, BINDINGS.p2),
    ];
    this.cpu = new CpuController();
    this.cpu.isCpu = true;
    this.cpuEnabled = true;

    this.camera = new Camera();
    this.effects = new Effects();
    this.stage = new Stage(assets.getImage('background'));
    this.hud = new Hud();

    this.charIndex = [0, 1];
    this.fighters = [this.createFighter(0), this.createFighter(1)];
    this.hitstop = 0;
    this.time = 0;
    this.paused = false;
    this.debug = false;
    this.roundState = 'fight';
    this.roundTimer = 0;
  }

  createFighter(slot) {
    const character = CHARACTERS[this.charIndex[slot] % CHARACTERS.length];
    const controller = slot === 1 && this.cpuEnabled ? this.cpu : this.controllers[slot];
    return new Fighter({
      character,
      sheet: this.assets.getSheet(character.id),
      controller,
      x: slot === 0 ? 150 : 330,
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
    this.effects.ring(f.x, f.y - 20, f.def.colors.accent, 16);
  }

  resetRound() {
    this.fighters.forEach((f) => f.reset());
    this.effects.clear();
    this.roundState = 'fight';
    this.hitstop = 0;
  }

  handleGlobalKeys() {
    const kb = this.keyboard;
    const g = BINDINGS.global;
    if (kb.wasPressed(g.pause)) this.paused = !this.paused;
    if (kb.wasPressed(g.hitboxes)) this.debug = !this.debug;
    if (kb.wasPressed(g.help)) this.hud.showHelp = !this.hud.showHelp;
    if (kb.wasPressed(g.reset)) this.resetRound();
    if (kb.wasPressed(g.toggleCpu)) {
      this.cpuEnabled = !this.cpuEnabled;
      this.fighters[1].controller = this.cpuEnabled ? this.cpu : this.controllers[1];
    }
    if (kb.wasPressed(BINDINGS.p1.nextCharacter)) this.swapCharacter(0);
    if (kb.wasPressed(BINDINGS.p2.nextCharacter)) this.swapCharacter(1);
  }

  update(dt) {
    this.handleGlobalKeys();
    if (!this.paused) this.step(dt);
    this.keyboard.endTick();
  }

  step(dt) {
    this.time += dt;
    this.camera.update();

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

    for (const f of this.fighters) f.update(dt, this);
    separateFighters(this.fighters);
    resolveHits(this.fighters, this);
    this.effects.update(dt);

    if (this.roundState === 'fight' && this.fighters.some((f) => f.isKO)) {
      this.roundState = 'ko';
      this.roundTimer = CONFIG.ROUND_RESET_TICKS;
      this.hitstop = 20;
      this.camera.addShake(6);
    } else if (this.roundState === 'ko' && --this.roundTimer <= 0) {
      this.resetRound();
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    this.camera.apply(ctx);
    this.stage.draw(ctx);
    // el que ataca se dibuja adelante
    const order = [...this.fighters].sort((a, b) => (a.state === 'attack') - (b.state === 'attack'));
    for (const f of order) drawFighter(ctx, f, this.time);
    this.effects.draw(ctx);
    if (this.debug) this.drawDebug(ctx);
    ctx.restore();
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
