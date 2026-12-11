const fs = require('node:fs/promises');
const path = require('node:path');

const MOVE_LIST_URL = 'https://pokeapi.co/api/v2/move/?limit=1000';
const BATCH_SIZE = 4;

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed for ${url}: HTTP ${response.status}`);
  }
  return response.json();
}

async function getMoveEntries() {
  const entries = [];
  let nextUrl = MOVE_LIST_URL;

  while (nextUrl) {
    const page = await fetchJson(nextUrl);
    if (!Array.isArray(page.results)) {
      throw new Error(`PokeAPI returned an invalid move list from ${nextUrl}`);
    }
    entries.push(...page.results);
    nextUrl = page.next;
  }

  if (entries.length === 0) {
    throw new Error('PokeAPI returned no moves.');
  }
  return entries;
}

async function getMoveDetails(entries) {
  const moves = new Array(entries.length);

  for (let offset = 0; offset < entries.length; offset += BATCH_SIZE) {
    const batch = entries.slice(offset, offset + BATCH_SIZE);
    const results = await Promise.allSettled(batch.map(entry => fetchJson(entry.url)));
    const failures = results
      .map((result, index) => ({ result, entry: batch[index] }))
      .filter(item => item.result.status === 'rejected');

    if (failures.length > 0) {
      const failedNames = failures.map(({ entry }) => entry.name).join(', ');
      throw new Error(`Unable to load move details for: ${failedNames}`);
    }

    results.forEach((result, index) => {
      moves[offset + index] = compactMove(result.value);
    });
    console.log(`Loaded ${Math.min(offset + batch.length, entries.length)} of ${entries.length} moves.`);
  }

  return moves;
}

function compactMove(move) {
  if (!move || typeof move.name !== 'string' || !move.name.trim()) {
    throw new Error('PokeAPI returned a move without a valid name.');
  }

  const meta = {};
  ['category', 'ailment'].forEach(field => {
    const name = move.meta && move.meta[field] && move.meta[field].name;
    if (typeof name === 'string' && name) meta[field] = { name };
  });
  [
    'ailment_chance',
    'flinch_chance',
    'stat_chance',
    'drain',
    'healing',
    'min_turns',
    'max_turns',
    'max_hits'
  ].forEach(field => {
    if (move.meta && Object.prototype.hasOwnProperty.call(move.meta, field)) {
      meta[field] = move.meta[field];
    }
  });

  const effectEntries = (Array.isArray(move.effect_entries) ? move.effect_entries : [])
    .map(entry => {
      const language = entry.language && entry.language.name;
      if (typeof language !== 'string' || !language.trim() ||
          typeof entry.short_effect !== 'string' || !entry.short_effect.trim()) return null;
      return { language: { name: language }, short_effect: entry.short_effect };
    })
    .filter(Boolean);
  const namedValue = value => value && typeof value.name === 'string'
    ? { name: value.name }
    : null;

  return {
    name: move.name,
    priority: Number.isFinite(move.priority) ? move.priority : null,
    meta: Object.keys(meta).length ? meta : null,
    damage_class: namedValue(move.damage_class),
    type: namedValue(move.type),
    effect_entries: effectEntries
  };
}

async function main() {
  const entries = await getMoveEntries();
  const moves = await getMoveDetails(entries);
  const outputPath = path.join(__dirname, '..', 'moves.json');
  const temporaryPath = `${outputPath}.tmp`;

  try {
    await fs.writeFile(temporaryPath, JSON.stringify(moves), 'utf8');
    await fs.rename(temporaryPath, outputPath);
  } catch (error) {
    await fs.rm(temporaryPath, { force: true });
    throw error;
  }
  console.log(`Saved ${moves.length} moves to ${outputPath}`);
}

main().catch(error => {
  console.error(`Failed to download move data: ${error.message}`);
  process.exitCode = 1;
});
