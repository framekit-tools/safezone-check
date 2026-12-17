import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CANVAS_HEIGHT, CANVAS_WIDTH, PLATFORMS, generateAss } from '../zones.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const STAGE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'safezone-pro-'));

try {
  const overlaysDir = path.join(STAGE_DIR, 'overlays');
  const captionsDir = path.join(STAGE_DIR, 'captions');
  fs.mkdirSync(overlaysDir, { recursive: true });
  fs.mkdirSync(captionsDir, { recursive: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  for (const [key, platform] of Object.entries(PLATFORMS)) {
    const outPng = path.join(overlaysDir, `${key}-safezone-1080x1920.png`);
    const filters = ['format=rgba'];
    for (const dz of platform.dangerRects) {
      filters.push(`drawbox=x=${dz.x}:y=${dz.y}:w=${dz.w}:h=${dz.h}:color=0xFF3B30@0.34:t=fill`);
    }
    const s = platform.safeRect;
    filters.push(`drawbox=x=${s.x}:y=${s.y}:w=${s.w}:h=${s.h}:color=0xC6F135@0.95:t=6`);

    execFileSync(
      'ffmpeg',
      [
        '-y', '-v', 'error',
        '-f', 'lavfi', '-i', `color=c=black@0.0:s=${CANVAS_WIDTH}x${CANVAS_HEIGHT}:r=1:d=1`,
        '-vf', filters.join(','),
        '-frames:v', '1',
        outPng,
      ],
      { encoding: 'utf8', timeout: 30000 }
    );

    const assContent = generateAss(
      ['Hook line stays inside top safe zone', 'Main caption fits cleanly above UI', 'Call to action stays clear'],
      key,
      12
    );
    fs.writeFileSync(path.join(captionsDir, `${key}-safe.ass`), assContent, 'utf8');
  }

  const guide = `# SafeZoneCheck Pro Pack — Quick Import Guide

## 1. Transparent Overlay PNGs (\`overlays/\`)
- Drop \`*-safezone-1080x1920.png\` onto the top video track in **CapCut**, **Premiere Pro**, **DaVinci Resolve**, or **Canva**.
- Position your hooks and captions inside the green border (outside the red UI danger zones).
- **Hide or delete** the overlay track before final export!

## 2. Safe-Margin Subtitle Templates (\`captions/\`)
- Import \`*-safe.ass\` directly into FFmpeg (\`-vf ass=tiktok-safe.ass\`), Aegisub, or VLC/CapCut-compatible subtitle workflows.
- Pre-locked to \`PlayResX: 1080\`, \`PlayResY: 1920\` with platform-safe margins.
`;
  fs.writeFileSync(path.join(STAGE_DIR, 'INSTALL-GUIDE.md'), guide, 'utf8');
  fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(STAGE_DIR, 'LICENSE'));

  const zipPath = path.join(DIST_DIR, 'safezone-pro-v1.0.zip');
  const psScript = [
    '$src = [System.Environment]::GetEnvironmentVariable("SZ_SRC")',
    '$dst = [System.Environment]::GetEnvironmentVariable("SZ_DST")',
    'if (Test-Path -LiteralPath $dst) { Remove-Item -LiteralPath $dst -Force }',
    'Compress-Archive -Path (Join-Path $src "*") -DestinationPath $dst -Force',
  ].join('; ');

  execFileSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript],
    { encoding: 'utf8', timeout: 60000, env: { ...process.env, SZ_SRC: STAGE_DIR, SZ_DST: zipPath } }
  );

  console.log(`[safezone-pro] Built ${zipPath} (${fs.statSync(zipPath).size} bytes)`);
} finally {
  fs.rmSync(STAGE_DIR, { recursive: true, force: true });
}
