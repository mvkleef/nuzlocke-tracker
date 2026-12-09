## Downloading PokeAPI data

Run `node resources/scripts/fetch-moves.js` from the repository root to fetch full move details from PokeAPI and write them to `moves.json` in the current working directory.

Run `node resources/scripts/fetch-items.js` from the repository root to fetch full held item details from PokeAPI and write them to `resources/items.json`.

Run `node resources/scripts/fetch-abilities.js` from the repository root to fetch full ability details from PokeAPI and write them to `resources/abilities.json`.

Run `node resources/scripts/fetch-pokemon.js` from the repository root to fetch every Pokemon resource returned by PokeAPI, including alternate forms, and write its name and local sprite filename to `resources/pokemon/pokemon.json`.

The fetch scripts require Node.js 18 or later and an internet connection. The Pokemon script also requires the local sprites in `resources/sprites/mons/Base`; forms use a matching variant image when available and otherwise fall back to their base sprite. The scripts only run when started manually and replace existing output files after all data has downloaded successfully.

## Game modes

Games are listed in `resources/games.json`. Each entry has a generation, a game name, and a `modes` array. Put each mode's location and fight data in its own JSON file under `data/<generation>/`, then add a mode entry with a unique `id`, display `name`, and `fileName`. Use the mode ID `standard` for the default mode; if there is only one mode, the mode picker is hidden.

```json
{
  "id": "Gen IX/Scarlet",
  "generation": "Gen IX",
  "name": "Scarlet",
  "modes": [
    { "id": "standard", "name": "Standard", "fileName": "Scarlet.json" },
    { "id": "hard-mode", "name": "Hard Mode", "fileName": "Scarlet - Hard Mode.json" }
  ]
}
```

Mode files use the same JSON structure as other game data files. Each new save records the selected mode's data file ID so it continues to load the correct variant.

## Boss fight sprites

Place a game's boss sprites in `resources/sprites/bosses/<game name>/`, add the game name to `resources/sprites/bosses/index.json`, and map the images in that folder's `bosses.json`, keyed by boss fight name. A filename string is reused for every fight with that name; an array assigns images to repeated fights in order and cycles if there are more fights than images.

## Retrieving game data prompt

The attached file is a JSON file containing location and boss fight data for Pokemon Platinum. Please generate a similar JSON file for Pokemon {GAME TITLE} but filled with the data from the following github repository: https://github.com/domtronn/nuzlocke.data/tree/main. The routes folder in this repository contains txt files for every game with the location data and the leagues folder in the repository contains txt files for every game with the boss fight data. The files you should look at in particular are the {FILE NAMES} files. Additionally keep in mind there are boss fights that differ depending on the starter choice of the player, please add all three variations and add a "starter" field to the fight object with as value the type of the selected starter (fire, grass or water), so for example when the rival (this is the most common fight to change) starts with Chimchar the user selected the Grass starter, so add the field "starter" to the fight with the value "Grass". If there is info missing that you need it will most likely be available on this website: https://bulbapedia.bulbagarden.net/wiki/Main_Page. If additional info is needed about for example moves, items or abilities you can also consider the JSON files located here https://github.com/mvkleef/nuzlocke-tracker/tree/main/resources.