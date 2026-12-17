import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PLATFORMS,
  checkCollision,
  generateAss,
  generateSrt,
} from '../zones.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

describe('SafeZoneCheck Zones, Exports & Hygiene Suite', () => {
  it('zones.js and app.js pass node --check syntax validation', () => {
    execFileSync(process.execPath, ['--check', path.join(PROJECT_ROOT, 'zones.js')], { encoding: 'utf8' });
    execFileSync(process.execPath, ['--check', path.join(PROJECT_ROOT, 'app.js')], { encoding: 'utf8' });
  });

  it('index.html references only existing local files', () => {
    const html = fs.readFileSync(path.join(PROJECT_ROOT, 'index.html'), 'utf8');
    const refs = [...html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(refs.includes('./styles.css'));
    assert.ok(refs.includes('./app.js'));
    for (const ref of refs) {
      assert.ok(fs.existsSync(path.join(PROJECT_ROOT, ref)), `Missing local asset: ${ref}`);
    }
  });

  it('checkCollision() returns safe=true inside safeRect and safe=false on UI danger zones for all 4 platforms', () => {
    for (const key of Object.keys(PLATFORMS)) {
      const safeBox = { x: 120, y: 700, w: 680, h: 120 };
      const okRes = checkCollision(key, safeBox);
      assert.equal(okRes.safe, true, `Expected safe center box on ${key}, got ${okRes.warnings.join('; ')}`);

      const bottomBox = { x: 100, y: 1550, w: 700, h: 140 };
      const badRes = checkCollision(key, bottomBox);
      assert.equal(badRes.safe, false, `Expected collision on bottom bar for ${key}`);
      assert.ok(badRes.warnings.length >= 1);
    }
  });

  it('generateSrt() and generateAss() produce valid 1080x1920 subtitles with safe margins', () => {
    const srt = generateSrt(['Line one', 'Line two'], 10);
    assert.ok(srt.includes('00:00:00,000 --> 00:00:05,000'));
    assert.ok(srt.includes('Line two'));

    const ass = generateAss(['Hook {test}', 'Body line'], 'shopee', 10);
    assert.ok(ass.includes(`PlayResX: ${CANVAS_WIDTH}`));
    assert.ok(ass.includes(`PlayResY: ${CANVAS_HEIGHT}`));
    assert.ok(ass.includes('Hook \\{test\\}'));
  });

  it('privacy & hygiene audit: zero leaked user paths, org names, or secrets', () => {
    const forbidden = [
      new RegExp('C:\\\\' + 'Users\\\\', 'i'),
      new RegExp('Quezon\\s+' + 'City\\s+University', 'i'),
      new RegExp('sulit' + 'studio', 'i'),
      new RegExp('AIza' + 'Sy[0-9A-Za-z_-]{20,}'),
      new RegExp('sk-' + '[0-9A-Za-z]{20,}'),
    ];
    const scanDir = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) scanDir(full);
        else if (/\.(js|mjs|html|css|md)$/i.test(entry.name)) {
          const txt = fs.readFileSync(full, 'utf8');
          for (const re of forbidden) {
            assert.equal(re.test(txt), false, `Forbidden pattern ${re} in ${path.relative(PROJECT_ROOT, full)}`);
          }
        }
      }
    };
    scanDir(PROJECT_ROOT);
  });
});
