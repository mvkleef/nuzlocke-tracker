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
      moves[offset + index] = result.value;
    });
    console.log(`Loaded ${Math.min(offset + batch.length, entries.length)} of ${entries.length} moves.`);
  }

  return moves;
}

async function main() {
  const entries = await getMoveEntries();
  const moves = await getMoveDetails(entries);
  const outputPath = path.join(process.cwd(), 'moves.json');

  await fs.rm(outputPath, { force: true });
  await fs.writeFile(outputPath, JSON.stringify(moves, null, 2), 'utf8');
  console.log(`Saved ${moves.length} moves to ${outputPath}`);
}

main().catch(error => {
  console.error(`Failed to download move data: ${error.message}`);
  process.exitCode = 1;
});
