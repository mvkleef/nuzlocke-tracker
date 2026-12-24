## Downloading PokeAPI data

Run `node resources/scripts/fetch-moves.js` from the repository root to fetch move descriptions and battle data used by the app and write compact records to `resources/moves.json`.

Run `node resources/scripts/fetch-items.js` from the repository root to fetch held item descriptions used by the app and write compact records to `resources/items.json`.

Run `node resources/scripts/fetch-abilities.js` from the repository root to fetch ability descriptions used by the app and write compact records to `resources/abilities.json`.

Run `node resources/scripts/fetch-pokemon.js` from the repository root to fetch Pokemon resources returned by PokeAPI and write the encounter-search catalog to `resources/pokemon/pokemon.json`. Mega forms are excluded, and gender-specific variants are combined under one gender-neutral name.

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

A location definition may include `"extra": "gift"` or `"extra": "raid"`. These locations are hidden by default and can be shown with the matching checkbox beside the starter selection.

## Game data patches

Game-specific Pokémon, move, and ability overrides belong in `resources/game-patches/`, not in the shared PokeAPI-derived resource files. Set `patchFile` on a game entry in `resources/games.json` to apply that patch to all of the game's modes. A mode may also specify its own `patchFile`; its entries are merged over the game patch.

Radical Red currently references `resources/game-patches/radical-red.json`. It is an empty schema-valid placeholder, linked at the game level so both Standard and Hardcore saves will use it as entries are added.

Patch files use schema version 1 and map normalized names to overrides. Omitted values inherit from PokeAPI. Pokémon `baseStats` use the six standard stat names; `types` and `abilities` replace the official lists. `defaultAbility` takes precedence in boss teams; set `abilityOverride: true` on a boss-team Pokémon only when that trainer specifically uses a different ability. Move overrides update matching moves in boss teams while leaving the fight's selected move list intact. Patch-supplied sprite paths are relative to `resources/sprites/mons/`.

```json
{
  "schemaVersion": 1,
  "version": "1.0",
  "pokemon": {
    "pikachu": {
      "types": ["Electric", "Fighting"],
      "baseStats": {
        "HP": 35, "Attack": 55, "Defense": 40,
        "Special Attack": 50, "Special Defense": 50, "Speed": 90
      },
      "abilities": ["Static", "Lightning Rod"],
      "defaultAbility": "Static"
    },
    "custom-species": {
      "name": "Custom Species",
      "newSpecies": true,
      "types": ["Fire"],
      "baseStats": {
        "HP": 60, "Attack": 70, "Defense": 50,
        "Special Attack": 80, "Special Defense": 60, "Speed": 75
      },
      "abilities": ["Blaze"],
      "sprite": "Romhacks/Example Hack/custom-species.png",
      "evolutions": []
    }
  },
  "moves": {
    "custom-move": {
      "type": "Fire",
      "power": 80,
      "accuracy": 100,
      "damageType": "Special",
      "priority": 0,
      "description": "Move description."
    }
  },
  "abilities": {
    "custom-ability": {
      "description": "Ability description."
    }
  }
}
```

For boss-fight JSONs, use a referenced game/mode patch as the authoritative source for patched species and move data before consulting PokeAPI. Keep fight-specific choices such as a trainer's selected moves and held items in that fight's team entry, and mark intentional per-fight ability exceptions with `abilityOverride: true`. The app applies patch data only in the matching game/mode context; it does not change the shared PokeAPI resource files. Ability descriptions can be patched, but new ability mechanics still require explicit application code.

## Boss fight sprites

Place a game's boss sprites in `resources/sprites/bosses/<game name>/`, add the game name to `resources/sprites/bosses/index.json`, and map the images in that folder's `bosses.json`, keyed by boss fight name. A filename string is reused for every fight with that name; an array assigns images to repeated fights in order and cycles if there are more fights than images.

## Retrieving game data prompt

The attached file is a JSON file containing location and boss fight data for Pokemon Platinum. Please generate a similar JSON file for Pokemon {GAME TITLE} but filled with the data from the following github repository: https://github.com/domtronn/nuzlocke.data/tree/main. The routes folder in this repository contains txt files for every game with the location data and the leagues folder in the repository contains txt files for every game with the boss fight data. The files you should look at in particular are the {FILE NAMES} files. Additionally keep in mind there are boss fights that differ depending on the starter choice of the player, please add all three variations and add a "starter" field to the fight object with as value the type of the selected starter (fire, grass or water), so for example when the rival (this is the most common fight to change) starts with Chimchar the user selected the Grass starter, so add the field "starter" to the fight with the value "Grass". If there is info missing that you need it will most likely be available on this website: https://bulbapedia.bulbagarden.net/wiki/Main_Page. If additional info is needed about for example moves, items or abilities you can also consider the JSON files located here https://github.com/mvkleef/nuzlocke-tracker/tree/main/resources.

## Game JSON structure example and possible fields.

Every game JSON file will contain an array of all the different locations and fights in the game. The "type" field can therefore have the "location" or "fight" value to differentiate between the two. In some rare cases it will also contain an entry for the situation in which a romhack has different starter pokemon as options when compared to regular games. Below is an example JSON containing one entry of each type.

```json
[
    {
        "starterOptions": [
            "Beldum",
            "Gible",
            "Larvitar"
        ]
    },
    {
        "type": "location",
        "name": "Pallet Town",
        "order": 1,
        "displayOrder": 1.0
    },
    {
        "type": "fight",
        "name": "Gary",
        "location": "Route 22",
        "team": [
            {
                "name": "Starly",
                "level": 9,
                "types": [
                    "Normal",
                    "Flying"
                ],
                "moves": [
                    {
                        "name": "Tackle",
                        "type": "Normal",
                        "power": 40,
                        "accuracy": 100,
                        "damageType": "Physical"
                    },
                    {
                        "name": "Growl",
                        "type": "Normal",
                        "power": 0,
                        "accuracy": 100,
                        "damageType": "Status"
                    },
                    {
                        "name": "Quick Attack",
                        "type": "Normal",
                        "power": 40,
                        "accuracy": 100,
                        "damageType": "Physical",
                        "priority": 1
                    },
                    {
                        "name": "Wing Attack",
                        "type": "Flying",
                        "power": 60,
                        "accuracy": 100,
                        "damageType": "Physical"
                    }
                ],
                "stats": [
                    {
                        "name": "HP",
                        "value": 40,
                        "EV": 0
                    },
                    {
                        "name": "Attack",
                        "value": 55,
                        "EV": 0
                    },
                    {
                        "name": "Defense",
                        "value": 30,
                        "EV": 0
                    },
                    {
                        "name": "Special Attack",
                        "value": 30,
                        "EV": 0
                    },
                    {
                        "name": "Special Defense",
                        "value": 30,
                        "EV": 0
                    },
                    {
                        "name": "Speed",
                        "value": 60,
                        "EV": 0
                    }
                ],
                "statsSource": "Radical Red 4.1",
                "ability": "Frisk",
                "abilityOverride": true,
                "item": "None",
                "nature": "Mild"
            }
        ],
        "starter": "Fire",
        "levelCap": 9,
        "battleEffects": [
            {
                "type": "weather",
                "description": "Permanent Snow"
            }
        ],
        "order": 3,
        "displayOrder": 7.1
    }
]
```