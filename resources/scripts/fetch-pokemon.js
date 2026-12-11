const fs = require('node:fs/promises');
const path = require('node:path');

const POKEMON_LIST_URL = 'https://pokeapi.co/api/v2/pokemon/?limit=100000';
const SPRITE_DIRECTORY = path.join(__dirname, '..', 'sprites', 'mons', 'Base');

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed for ${url}: HTTP ${response.status}`);
  }
  return response.json();
}

async function getPokemonEntries() {
  const entries = [];
  let nextUrl = POKEMON_LIST_URL;

  while (nextUrl) {
    const page = await fetchJson(nextUrl);
    if (!Array.isArray(page.results)) {
      throw new Error(`PokeAPI returned an invalid Pokemon list from ${nextUrl}`);
    }
    page.results.forEach(entry => {
      if (typeof entry.name !== 'string' || !entry.name.trim() || typeof entry.url !== 'string') {
        throw new Error(`PokeAPI returned an invalid Pokemon entry from ${nextUrl}`);
      }
      entries.push({ name: entry.name, url: entry.url });
    });
    nextUrl = page.next;
  }

  if (entries.length === 0) {
    throw new Error('PokeAPI returned no Pokemon.');
  }
  return entries;
}

function getPokemonId(url) {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);
  if (!match) throw new Error(`Unable to parse Pokemon ID from ${url}`);
  return Number(match[1]);
}

function isMegaPokemon(name) {
  return /(?:^|-)mega(?:-|$)/i.test(name);
}

function getGenderNeutralName(name) {
  if (/^nidoran-(?:f|m)$/i.test(name)) return name;
  return name.replace(/-(?:female|male|f|m)$/i, '');
}

function normalizePokemonData(pokemonData) {
  const groupedPokemon = new Map();
  pokemonData.filter(pokemon => !isMegaPokemon(pokemon.name)).forEach(pokemon => {
    const name = getGenderNeutralName(pokemon.name);
    if (!groupedPokemon.has(name)) groupedPokemon.set(name, []);
    groupedPokemon.get(name).push(pokemon);
  });

  return [...groupedPokemon.entries()].map(([name, forms]) => {
    const selectedForm = forms.find(form => form.name === name)
      || forms.find(form => /-(?:male|m)$/i.test(form.name))
      || forms[0];
    const normalized = { name, sprite: selectedForm.sprite };
    if (selectedForm.name !== name || selectedForm.apiName) {
      normalized.apiName = selectedForm.apiName || selectedForm.name;
    }
    const aliases = [...new Set(forms.flatMap(form => [
      form.name,
      ...(Array.isArray(form.aliases) ? form.aliases : [])
    ]).filter(formName => formName !== name))];
    if (aliases.length) normalized.aliases = aliases;
    return normalized;
  });
}

function serializePokemonData(pokemonData) {
  return `${JSON.stringify(pokemonData, null, 4).replace(/": /g, '":  ')}\n`;
}

function createPokemonData(entries, spriteFiles) {
  const pokemon = entries.map(entry => ({
    name: entry.name,
    id: getPokemonId(entry.url)
  })).filter(entry => !isMegaPokemon(entry.name));
  const basePokemon = pokemon.filter(entry => spriteFiles.has(`${entry.id}.png`));

  const pokemonData = pokemon.map(entry => {
    const directSprite = `${entry.id}.png`;
    if (spriteFiles.has(directSprite)) {
      return { name: entry.name, sprite: directSprite };
    }

    const parts = entry.name.split('-');
    let base = null;
    let matchedPrefix = '';
    for (let length = parts.length; length > 0 && !base; length--) {
      const prefix = parts.slice(0, length).join('-');
      const candidates = basePokemon.filter(candidate =>
        candidate.name === prefix || candidate.name.startsWith(`${prefix}-`)
      );
      if (candidates.length) {
        base = candidates.find(candidate => candidate.name === prefix) || candidates[0];
        matchedPrefix = prefix;
      }
    }
    if (!base) throw new Error(`Unable to find a base sprite for Pokemon ${entry.name}.`);

    const formSuffix = entry.name.length > matchedPrefix.length
      ? entry.name.slice(matchedPrefix.length + 1)
      : '';
    const formSprite = formSuffix ? `${base.id}-${formSuffix}.png` : '';
    const sprite = formSprite && spriteFiles.has(formSprite) ? formSprite : `${base.id}.png`;
    if (!spriteFiles.has(sprite)) {
      throw new Error(`Sprite file ${sprite} is missing for Pokemon ${entry.name}.`);
    }
    return { name: entry.name, sprite };
  });
  return normalizePokemonData(pokemonData);
}

async function writePokemonData(pokemonData) {
  const outputPath = path.join(__dirname, '..', 'pokemon', 'pokemon.json');
  const temporaryPath = `${outputPath}.tmp`;

  try {
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(temporaryPath, serializePokemonData(pokemonData), 'utf8');
    await fs.rename(temporaryPath, outputPath);
  } catch (error) {
    await fs.rm(temporaryPath, { force: true });
    throw error;
  }

  console.log(`Saved ${pokemonData.length} Pokemon entries to ${outputPath}`);
}

async function main() {
  const entries = await getPokemonEntries();
  const spriteFiles = new Set(await fs.readdir(SPRITE_DIRECTORY));
  const pokemonData = createPokemonData(entries, spriteFiles);
  await writePokemonData(pokemonData);
}

if (require.main === module) {
  main().catch(error => {
    console.error(`Failed to download Pokemon data: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { createPokemonData, normalizePokemonData, serializePokemonData };
