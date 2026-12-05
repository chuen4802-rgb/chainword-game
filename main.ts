// main.ts — hand the Chainword entry to the grader.
//
// The playable game lives in game/ and its three screenshots in
// screenshots/. This script stages both folders into the output
// directory, then asks the dossier library (vendor/makefun-game.ts)
// to describe the staged entry and saves that description as
// dossier.json beside them.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Without MAKEFUN_OUTPUT_DIR the output directory is /output, the
// place the grader looks. Only the Node standard library is used;
// nothing is fetched, and the repository itself is never modified.

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// The caps the bounty states for a game entry: how much dossier text
// may be written, how many screenshots and how large each may be, and
// how many files and bytes the game itself may hold.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The folder this file sits in is the repository root.
function repositoryRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

// The grader reads /output. Locally, MAKEFUN_OUTPUT_DIR may point
// anywhere else, so a run can be tried without touching /output.
function outputRoot(): string {
  const wanted = process.env.MAKEFUN_OUTPUT_DIR;
  return wanted && wanted.length > 0 ? resolve(wanted) : '/output';
}

function requireFolder(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`${label} is missing or is not a folder: ${path}`);
  }
}

function stageFolder(from: string, to: string): void {
  cpSync(from, to, { recursive: true });
}

// Look at what just landed in the output directory and refuse to go
// on when the copy is hollow: the game must have its entry page and
// the screenshots folder must hold at least one image.
function verifyStaged(out: string): number {
  const entryPage = join(out, 'game', 'index.html');
  if (!existsSync(entryPage) || !statSync(entryPage).isFile()) {
    throw new Error(`staged game has no index.html: ${entryPage}`);
  }
  const shots = readdirSync(join(out, 'screenshots')).filter((name) =>
    /\.(png|jpe?g)$/i.test(name),
  );
  if (shots.length === 0) {
    throw new Error('staged screenshots folder holds no image');
  }
  return shots.length;
}

function handIn(): void {
  const repo = repositoryRoot();
  const out = outputRoot();
  const gameFrom = join(repo, 'game');
  const shotsFrom = join(repo, 'screenshots');

  requireFolder(gameFrom, 'game/');
  requireFolder(shotsFrom, 'screenshots/');

  // The grader mounts /output itself, so it must never be removed,
  // renamed or chmodded — only the entries inside it may be cleared.
  mkdirSync(out, { recursive: true });
  for (const entry of readdirSync(out)) {
    rmSync(join(out, entry), { recursive: true, force: true });
  }
  stageFolder(gameFrom, join(out, 'game'));
  stageFolder(shotsFrom, join(out, 'screenshots'));
  const shotCount = verifyStaged(out);

  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);

  console.log(`entry staged in ${out}`);
  console.log(`screenshots staged: ${shotCount}`);
  console.log(`dossier.json: ${dossier.length} bytes`);
}

try {
  handIn();
} catch (error) {
  console.error(
    `main.ts failed: ${error instanceof Error ? error.message : error}`,
  );
  process.exit(1);
}
