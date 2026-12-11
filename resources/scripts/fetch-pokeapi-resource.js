const fs = require('node:fs/promises');
const path = require('node:path');

const API_BASE_URL = 'https://pokeapi.co/api/v2';
const BATCH_SIZE = 4;

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed for ${url}: HTTP ${response.status}`);
  }
  return response.json();
}

async function getEntries(resource) {
  const entries = [];
  let nextUrl = `${API_BASE_URL}/${resource}/?limit=1000`;

  while (nextUrl) {
    const page = await fetchJson(nextUrl);
    if (!Array.isArray(page.results)) {
      throw new Error(`PokeAPI returned an invalid ${resource} list from ${nextUrl}`);
    }

    page.results.forEach(entry => {
      if (typeof entry.name !== 'string' || !entry.name.trim() || typeof entry.url !== 'string') {
        throw new Error(`PokeAPI returned an invalid ${resource} entry from ${nextUrl}`);
      }
      entries.push(entry);
    });
    nextUrl = page.next;
  }

  if (entries.length === 0) {
    throw new Error(`PokeAPI returned no ${resource} entries.`);
  }
  return entries;
}

async function getDetails(resource, entries) {
  const details = new Array(entries.length);
  const pluralResource = resource === 'ability' ? 'abilities' : `${resource}s`;

  for (let offset = 0; offset < entries.length; offset += BATCH_SIZE) {
    const batch = entries.slice(offset, offset + BATCH_SIZE);
    const results = await Promise.allSettled(batch.map(entry => fetchJson(entry.url)));
    const failures = results
      .map((result, index) => ({ result, entry: batch[index] }))
      .filter(item => item.result.status === 'rejected');

    if (failures.length > 0) {
      const failedNames = failures.map(({ entry }) => entry.name).join(', ');
      throw new Error(`Unable to load ${resource} details for: ${failedNames}`);
    }

    results.forEach((result, index) => {
      details[offset + index] = compactEffectEntry(result.value, resource);
    });
    console.log(`Loaded ${Math.min(offset + batch.length, entries.length)} of ${entries.length} ${pluralResource}.`);
  }

  return details;
}

function compactEffectEntry(entry, resource) {
  if (!entry || typeof entry.name !== 'string' || !entry.name.trim()) {
    throw new Error(`PokeAPI returned an invalid ${resource} detail.`);
  }

  const effectEntries = (Array.isArray(entry.effect_entries) ? entry.effect_entries : [])
    .map(effectEntry => {
      const language = effectEntry.language && effectEntry.language.name;
      if (typeof language !== 'string' || !language.trim()) return null;

      const compactEntry = { language: { name: language } };
      if (typeof effectEntry.short_effect === 'string') compactEntry.short_effect = effectEntry.short_effect;
      if (typeof effectEntry.effect === 'string') compactEntry.effect = effectEntry.effect;
      if (![compactEntry.short_effect, compactEntry.effect].some(value =>
        typeof value === 'string' && value.trim()
      )) return null;
      return compactEntry;
    })
    .filter(Boolean);

  return { name: entry.name, effect_entries: effectEntries };
}

async function writeDetails(fileName, details) {
  const outputPath = path.join(__dirname, '..', `${fileName}.json`);
  const temporaryPath = `${outputPath}.tmp`;

  try {
    await fs.writeFile(temporaryPath, JSON.stringify(details), 'utf8');
    await fs.rename(temporaryPath, outputPath);
  } catch (error) {
    await fs.rm(temporaryPath, { force: true });
    throw error;
  }

  console.log(`Saved ${details.length} entries to ${outputPath}`);
}

async function fetchPokeApiResource(resource, fileName) {
  const entries = await getEntries(resource);
  const details = await getDetails(resource, entries);
  await writeDetails(fileName, details);
}

module.exports = fetchPokeApiResource;
