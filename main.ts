// BotArena — entry program for make.fun's "Build BotArena" bounty.
// Node 22+, standard library only. The app is the static site in game/
// (one self-contained index.html, no network requests).
//
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file into /output (or $MAKEFUN_OUTPUT_DIR outside the grader)
// and writes /output/dossier.json with the vendored make.fun game library
// (vendor/makefun-game.ts, unchanged), exactly as the kit requires — the
// gate rebuilds the dossier with the same library and compares byte for byte.
//
// Run locally with:
//   MAKEFUN_OUTPUT_DIR=/tmp/botarena-out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this competition (kit.json / starter): dossier text
// capped at 160 KiB, at most 4 screenshots of at most 256 KiB each, game/
// within 993 entries / 48 MiB / 1000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('BotArena: game/, screenshots/ and dossier.json written to', out);
