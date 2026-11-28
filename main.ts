// DompetKeluarga — program penyerahan (Node 22, standard library only).
//
// Tugas program ini cuma satu: menyerahkan situs di app/ beserta screenshot
// di screenshots/ ke /output, plus dossier.json yang ditulis oleh pustaka
// make.fun yang divendor di vendor/makefun-frontend.ts (file itu tidak
// diubah). Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Batas yang dipakai di bawah mengikuti gerbang scorer (reference/gate.json
// di kit): maksimal 4 screenshot @ 256 KiB, app/ maksimal 993 entri dan
// 16 MiB, dan teks dossier dibatasi 163.840 byte. Kalau ada file yang
// melewati batas, buildDossier menolak dan program ini gagal dengan jelas
// alih-alih menulis dossier setengah jadi.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// app/ wajib ada: tanpa situs, tidak ada yang bisa diserahkan.
const appDir = join(repoRoot, 'app');
if (!existsSync(appDir) || !statSync(appDir).isDirectory()) {
  throw new Error('app/ tidak ditemukan di samping main.ts');
}

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });

const shotsDir = join(repoRoot, 'screenshots');
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ harus berisi 3 atau 4 gambar, ditemukan ${shots.length}`);
  }
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
} else {
  throw new Error('screenshots/ tidak ditemukan di samping main.ts');
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`DompetKeluarga diserahkan ke ${outDir}: app/ + ${readdirSync(shotsDir).length} screenshot + dossier.json`);
