const fetchPokeApiResource = require('./fetch-pokeapi-resource');

fetchPokeApiResource('ability', 'abilities').catch(error => {
  console.error(`Failed to download ability data: ${error.message}`);
  process.exitCode = 1;
});
