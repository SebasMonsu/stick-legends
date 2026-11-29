import { defineCharacter } from './base.js';

// Héroe negro con capa roja
export default defineCharacter({
  id: 'heroe-capa',
  name: 'Héroe de Capa',
  colors: { body: '#0d0d0d', bodyBack: '#2a2a2a', accent: '#d61f1f', accent2: '#8e1010' },
  accessories: ['cape'],
  stats: {},
  // Ejemplo de cómo se va a enchufar un poder especial (tecla E / J):
  // special(fighter, game) {
  //   game.effects.ring(fighter.x, fighter.y - 20, '#d61f1f');
  // },
});
