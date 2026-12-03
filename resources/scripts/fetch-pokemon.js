const fs = require('node:fs/promises');
const path = require('node:path');

const POKEMON_LIST_URL = 'https://pokeapi.co/api/v2/pokemon/?limit=100000';

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed for ${url}: HTTP ${response.status}`);
  }
  return response.json();
}

async function getPokemonNames() {
  const names = [];
  let nextUrl = POKEMON_LIST_URL;

  while (nextUrl) {
    const page = await fetchJson(nextUrl);
    if (!Array.isArray(page.results)) {
      throw new Error(`PokeAPI returned an invalid Pokemon list from ${nextUrl}`);
    }
    page.results.forEach(entry => {
      if (typeof entry.name !== 'string' || !entry.name.trim()) {
        throw new Error(`PokeAPI returned an invalid Pokemon name from ${nextUrl}`);
      }
      names.push(entry.name);
    });
    nextUrl = page.next;
  }

  if (names.length === 0) {
    throw new Error('PokeAPI returned no Pokemon.');
  }
  return names;
}

async function writePokemonNames(names) {
  const outputPath = path.join(__dirname, '..', 'pokemon.json');
  const temporaryPath = `${outputPath}.tmp`;

  try {
    await fs.writeFile(temporaryPath, JSON.stringify(names, null, 2), 'utf8');
    await fs.rename(temporaryPath, outputPath);
  } catch (error) {
    await fs.rm(temporaryPath, { force: true });
    throw error;
  }

  console.log(`Saved ${names.length} Pokemon names to ${outputPath}`);
}

async function main() {
  const names = await getPokemonNames();
  await writePokemonNames(names);
}

main().catch(error => {
  console.error(`Failed to download Pokemon data: ${error.message}`);
  process.exitCode = 1;
});
