const fetchPokeApiResource = require('./fetch-pokeapi-resource');

fetchPokeApiResource('item', 'items').catch(error => {
  console.error(`Failed to download item data: ${error.message}`);
  process.exitCode = 1;
});
