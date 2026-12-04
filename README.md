# nuzlocke-tracker
Just another nuzlocke tracker app

## Downloading PokeAPI data

Run `node resources/scripts/fetch-moves.js` from the repository root to fetch full move details from PokeAPI and write them to `moves.json` in the current working directory.

Run `node resources/scripts/fetch-items.js` from the repository root to fetch full held item details from PokeAPI and write them to `resources/items.json`.

Run `node resources/scripts/fetch-abilities.js` from the repository root to fetch full ability details from PokeAPI and write them to `resources/abilities.json`.

Run `node resources/scripts/fetch-pokemon.js` from the repository root to fetch every Pokemon resource returned by PokeAPI, including alternate forms, and write its name and local sprite filename to `resources/pokemon/pokemon.json`.

The fetch scripts require Node.js 18 or later and an internet connection. The Pokemon script also requires the local sprites in `resources/sprites/mons/Base`; forms use a matching variant image when available and otherwise fall back to their base sprite. The scripts only run when started manually and replace existing output files after all data has downloaded successfully.

## Boss fight sprites

Place a game's boss sprites in `resources/sprites/bosses/<game name>/`, add the game name to `resources/sprites/bosses/index.json`, and map the images in that folder's `bosses.json`, keyed by boss fight name. A filename string is reused for every fight with that name; an array assigns images to repeated fights in order and cycles if there are more fights than images.

## Retrieving game data prompt

Can you give me all rival and boss fights (including the stats, ability, gender, held item and move data of all the pokemon which can be retrieved from pokeAPI) and location data from pokemon Gold following the same structure as in the attached json file. Don't include legendary pokemon encounters as boss fights. And for the rival fights fill the starter field with the type of the starter pokemon the player would need to have chosen to get this fight. Make sure that only locations are included where pokemon can be retrieved or caught. Make sure to order everything in the order you would encounter it in the game.