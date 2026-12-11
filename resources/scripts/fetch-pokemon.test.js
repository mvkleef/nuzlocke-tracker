const assert = require('node:assert/strict');
const test = require('node:test');
const { createPokemonData, normalizePokemonData } = require('./fetch-pokemon');

function pokemonEntry(name, id) {
  return { name, url: `https://pokeapi.co/api/v2/pokemon/${id}/` };
}

test('excludes Mega forms, merges gender variants, and preserves distinct Nidoran species', () => {
  const entries = [
    pokemonEntry('pikachu', 25),
    pokemonEntry('charizard-mega-x', 10034),
    pokemonEntry('venusaur-mega', 10033),
    pokemonEntry('nidoran-f', 29),
    pokemonEntry('nidoran-m', 32),
    pokemonEntry('meowstic-male', 678),
    pokemonEntry('meowstic-female', 10000),
    pokemonEntry('unfezant', 521),
    pokemonEntry('unfezant-female', 521),
    pokemonEntry('meganium', 154),
    pokemonEntry('yanmega', 469)
  ];
  const spriteFiles = new Set([
    '25.png', '29.png', '32.png', '678.png', '10000.png',
    '521.png', '154.png', '469.png'
  ]);

  const pokemon = createPokemonData(entries, spriteFiles);
  const names = pokemon.map(entry => entry.name);

  assert.deepEqual(names, [
    'pikachu', 'nidoran-f', 'nidoran-m', 'meowstic', 'unfezant', 'meganium', 'yanmega'
  ]);
  assert.equal(pokemon.some(entry => /(?:^|-)mega(?:-|$)/i.test(entry.name)), false);
  assert.deepEqual(pokemon.find(entry => entry.name === 'nidoran-f'), {
    name: 'nidoran-f',
    sprite: '29.png'
  });
  assert.deepEqual(pokemon.find(entry => entry.name === 'nidoran-m'), {
    name: 'nidoran-m',
    sprite: '32.png'
  });
  assert.deepEqual(pokemon.find(entry => entry.name === 'meowstic'), {
    name: 'meowstic',
    sprite: '678.png',
    apiName: 'meowstic-male',
    aliases: ['meowstic-male', 'meowstic-female']
  });
  assert.deepEqual(pokemon.find(entry => entry.name === 'unfezant'), {
    name: 'unfezant',
    sprite: '521.png',
    aliases: ['unfezant-female']
  });
  assert.deepEqual(normalizePokemonData(pokemon), pokemon);
});
