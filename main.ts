// Hearth & Home Budget — entry program (Node 22, standard library only).
//
// The site lives in app/ as plain static files: index.html, one stylesheet and
// a handful of ES modules, no build step and no network request. This program
// is the hand-in: it copies app/ and screenshots/ from beside this file into
// the output directory and writes dossier.json there, the summary the judge
// reads (screenshots, first-load files and bytes, and the site's source),
// using the vendored make.fun library. vendor/makefun-frontend.ts must stay
// exactly as the kit shipped it: the scorer rebuilds the dossier with its own
// copy and requires the two to match byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, 'app'), join(outputDir, 'app'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

// The scorer's caps, as the kit documents them: the dossier text is capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, app/ at most 993 files and
// directories and 16 MiB in all. /output itself holds at most 1000 entries
// and 64 MiB, shared by app/, screenshots/ and dossier.json.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
