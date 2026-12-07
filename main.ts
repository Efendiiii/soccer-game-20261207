// main.ts — the entry program for Stadion Padi (best-soccer-game-20261207-1600).
//
// It hands the game in: it copies game/ and screenshots/ from this repository
// into the output directory and writes dossier.json there with buildDossier
// from vendor/makefun-game.ts. It runs on Node 22 with the standard library
// only, no network, and writes the same bytes on every run: the files are
// copied in sorted order and the dossier is a deterministic function of
// their contents.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeSorted(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const src = join(srcDir, entry.name);
    const dest = join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyTreeSorted(src, dest);
    } else if (entry.isFile()) {
      cpSync(src, dest);
    }
  }
}

function main(): void {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('game/ is missing from the repository');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing from the repository');

  // Start from a clean output directory so a stale file can never leak in.
  // NOTE: the grader's /output is a mount point owned by root — our program
  // may write files inside it but CANNOT remove, rename, recreate or chmod
  // /output itself (rmSync('/output') fails EPERM/EACCES and exits 1).
  // It starts empty, so clear only the entries inside it, never the dir.
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }

  copyTreeSorted(gameDir, join(outDir, 'game'));
  copyTreeSorted(shotsDir, join(outDir, 'screenshots'));

  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

main();
