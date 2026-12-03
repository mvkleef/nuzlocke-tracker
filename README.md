# nuzlocke-tracker
Just another nuzlocke tracker app

## Downloading move data

Run `node fetch-moves.js` from the repository root to fetch full move details from PokeAPI and write them to `moves.json` in the current working directory. The script requires Node.js 18 or later and an internet connection. It replaces an existing `moves.json` after all move data has downloaded successfully and only runs when started manually.
