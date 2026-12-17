import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PLATFORMS,
  checkCollision,
  generateAss,
  generateSrt,
} from './zones.js';

const state = {
  platform: 'tiktok',
  opacity: 0.65,
  showSafeBox: true,
  showUiMock: true,
  showGrid: false,
  hookText: 'Stop scrolling! Check this 3-second test',
  captionText: 'Clean captions stay inside the safe zone',
  captionY: 1280,
  fontSize: 48,
  mediaType: 'sample',
};

const els = {
  dropzone: document.getElementById('dropzone'),
  phoneFrame: document.getElementById('phoneFrame'),
  viewport: document.getElementById('viewport'),
  fileInput: document.getElementById('fileInput'),
  pickFileBtn: document.getElementById('pickFileBtn'),
  sampleBtn: document.getElementById('sampleBtn'),
  bgCanvas: document.getElementById('bgCanvas'),
  videoEl: document.getElementById('videoEl'),
  imgEl: document.getElementById('imgEl'),
  overlayCanvas: document.getElementById('overlayCanvas'),
  playbackBar: document.getElementById('playbackBar'),
  playBtn: document.getElementById('playBtn'),
  scrubRange: document.getElementById('scrubRange'),
  timeLabel: document.getElementById('timeLabel'),
  platformTabs: document.getElementById('platformTabs'),
  safeDims: document.getElementById('safeDims'),
  opacityRange: document.getElementById('opacityRange'),
  opacityVal: document.getElementById('opacityVal'),
  showSafeBox: document.getElementById('showSafeBox'),
  showUiMock: document.getElementById('showUiMock'),
  showGrid: document.getElementById('showGrid'),
  hookInput: document.getElementById('hookInput'),
  captionInput: document.getElementById('captionInput'),
  captionYRange: document.getElementById('captionYRange'),
  yVal: document.getElementById('yVal'),
  fontSizeRange: document.getElementById('fontSizeRange'),
  sizeVal: document.getElementById('sizeVal'),
  snapSafeBtn: document.getElementById('snapSafeBtn'),
  collisionBadge: document.getElementById('collisionBadge'),
  platformMatrix: document.getElementById('platformMatrix'),
  warningList: document.getElementById('warningList'),
  exportPngBtn: document.getElementById('exportPngBtn'),
  exportSrtBtn: document.getElementById('exportSrtBtn'),
  exportAssBtn: document.getElementById('exportAssBtn'),
  exportToast: document.getElementById('exportToast'),
};

function createDangerPattern(ctx) {
  const tile = document.createElement('canvas');
  tile.width = 24;
  tile.height = 24;
  const tctx = tile.getContext('2d');
  tctx.strokeStyle = 'rgba(255, 59, 48, 0.36)';
  tctx.lineWidth = 2;
  tctx.beginPath();
  tctx.moveTo(0, 24);
  tctx.lineTo(24, 0);
  tctx.moveTo(-6, 6);
  tctx.lineTo(6, -6);
  tctx.moveTo(18, 30);
  tctx.lineTo(30, 18);
  tctx.stroke();
  return ctx.createPattern(tile, 'repeat');
}

const sampleImg = new Image();
sampleImg.onload = () => {
  if (state.mediaType === 'sample') render();
};
sampleImg.src = './sample-frame.jpg';

function drawSampleBackdrop() {
  const ctx = els.bgCanvas.getContext('2d');
  if (sampleImg.complete && sampleImg.naturalWidth > 0) {
    const scale = Math.max(CANVAS_WIDTH / sampleImg.naturalWidth, CANVAS_HEIGHT / sampleImg.naturalHeight);
    const dw = sampleImg.naturalWidth * scale;
    const dh = sampleImg.naturalHeight * scale;
    ctx.drawImage(sampleImg, (CANVAS_WIDTH - dw) / 2, (CANVAS_HEIGHT - dh) / 2, dw, dh);
    const vig = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    vig.addColorStop(0, 'rgba(13,13,12,0.45)');
    vig.addColorStop(0.5, 'rgba(13,13,12,0.1)');
    vig.addColorStop(1, 'rgba(13,13,12,0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    return;
  }

  const bg = ctx.createRadialGradient(540, 760, 80, 540, 880, 1150);
  bg.addColorStop(0, '#2b241d');
  bg.addColorStop(0.5, '#171513');
  bg.addColorStop(1, '#090908');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = 'rgba(242, 239, 233, 0.52)';
  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FRAMEKIT REFERENCE MONITOR · 1080×1920', 540, 930);
}

function drawVectorHeart(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.7);
  ctx.bezierCurveTo(x - r * 1.3, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.3, y - r * 0.1, x, y + r * 0.7);
  ctx.fill();
}

function drawPlatformUiMock(ctx, key) {
  ctx.save();
  ctx.fillStyle = 'rgba(242, 239, 233, 0.42)';
  ctx.strokeStyle = 'rgba(242, 239, 233, 0.42)';
  ctx.lineWidth = 4;

  // Top bar mock
  ctx.font = '600 32px "Inter", sans-serif';
  ctx.textAlign = 'center';
  if (key === 'tiktok') ctx.fillText('Following   |   For You', 540, 128);
  else if (key === 'reels') ctx.fillText('Reels', 130, 120);
  else if (key === 'shorts') ctx.fillText('Shorts', 140, 118);
  else if (key === 'shopee') ctx.fillText('Live   |   Video', 540, 124);

  // Top-right search / camera icon
  ctx.beginPath();
  ctx.arc(985, 114, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(998, 127);
  ctx.lineTo(1012, 141);
  ctx.stroke();

  // Right engagement stack with recognizable vector icons
  const rx = 988;
  const startY = key === 'shopee' ? 850 : 920;

  // 1. Heart
  drawVectorHeart(ctx, rx, startY, 24);
  ctx.fillRect(rx - 22, startY + 34, 44, 10);

  // 2. Comment bubble
  const cy2 = startY + 122;
  ctx.beginPath();
  ctx.roundRect(rx - 26, cy2 - 22, 52, 42, 12);
  ctx.fill();
  ctx.fillRect(rx - 22, cy2 + 32, 44, 10);

  // 3. Bookmark / Share
  const cy3 = startY + 244;
  ctx.beginPath();
  ctx.moveTo(rx - 18, cy3 - 24);
  ctx.lineTo(rx + 18, cy3 - 24);
  ctx.lineTo(rx + 18, cy3 + 24);
  ctx.lineTo(rx, cy3 + 10);
  ctx.lineTo(rx - 18, cy3 + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(rx - 22, cy3 + 34, 44, 10);

  // 4. Share arrow / Audio disc
  const cy4 = startY + 366;
  ctx.beginPath();
  ctx.arc(rx, cy4, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rx, cy4, 8, 0, Math.PI * 2);
  ctx.fill();

  // Bottom creator / caption / basket mock
  if (key === 'shopee') {
    ctx.fillStyle = 'rgba(255, 159, 28, 0.34)';
    ctx.strokeStyle = 'rgba(255, 159, 28, 0.78)';
    ctx.beginPath();
    ctx.roundRect(44, 1400, 620, 156, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(242, 239, 233, 0.78)';
    ctx.font = '700 26px "Inter", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('YELLOW BASKET · ₱299', 72, 1470);
    ctx.fillStyle = 'rgba(242, 239, 233, 0.52)';
    ctx.font = '500 22px "Inter", sans-serif';
    ctx.fillText('@shop_creator · Tap to buy', 72, 1516);
  }

  ctx.fillStyle = 'rgba(242, 239, 233, 0.36)';
  ctx.fillRect(48, 1630, 260, 22);
  ctx.fillRect(48, 1672, 560, 18);
  ctx.fillRect(48, 1706, 420, 18);
  ctx.restore();
}

function drawRuleOfThirds(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 239, 233, 0.16)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  for (const x of [CANVAS_WIDTH / 3, (CANVAS_WIDTH * 2) / 3]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }
  for (const y of [CANVAS_HEIGHT / 3, (CANVAS_HEIGHT * 2) / 3]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSafeZoneOverlay(ctx, { includeSampleText = true } = {}) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const platform = PLATFORMS[state.platform] || PLATFORMS.tiktok;
  const hatch = createDangerPattern(ctx);

  if (includeSampleText && state.showUiMock) {
    drawPlatformUiMock(ctx, state.platform);
  }
  if (includeSampleText && state.showGrid) {
    drawRuleOfThirds(ctx);
  }

  for (const dz of platform.dangerRects) {
    ctx.fillStyle = `rgba(255, 59, 48, ${(state.opacity * 0.34).toFixed(2)})`;
    ctx.fillRect(dz.x, dz.y, dz.w, dz.h);
    if (hatch) {
      ctx.save();
      ctx.globalAlpha = state.opacity * 0.85;
      ctx.fillStyle = hatch;
      ctx.fillRect(dz.x, dz.y, dz.w, dz.h);
      ctx.restore();
    }
    ctx.strokeStyle = `rgba(255, 59, 48, ${Math.min(1, state.opacity + 0.15)})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(dz.x + 1.5, dz.y + 1.5, dz.w - 3, dz.h - 3);

    if (state.showSafeBox) {
      ctx.fillStyle = '#FFD1CE';
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      const label = dz.w < 260 ? 'UI STACK' : dz.label.toUpperCase();
      ctx.fillText(label, dz.x + dz.w / 2, dz.y + dz.h / 2 + 8, Math.max(80, dz.w - 16));
    }
  }

  const s = platform.safeRect;
  if (state.showSafeBox) {
    ctx.strokeStyle = '#C6F135';
    ctx.lineWidth = 5;
    ctx.setLineDash([18, 12]);
    ctx.strokeRect(s.x, s.y, s.w, s.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#C6F135';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${platform.name.toUpperCase()} SAFE · ${s.w}×${s.h}`, s.x + 16, s.y + 38);
  }

  if (!includeSampleText) return;

  const hookBox = { x: 80, y: 240, w: 800, h: 90 };
  ctx.fillStyle = 'rgba(13, 13, 12, 0.86)';
  ctx.beginPath();
  ctx.roundRect(hookBox.x, hookBox.y, hookBox.w, hookBox.h, 14);
  ctx.fill();
  ctx.fillStyle = '#C6F135';
  ctx.font = '700 36px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.hookText.slice(0, 42), 480, hookBox.y + 57, hookBox.w - 40);

  const capH = Math.round(state.fontSize * 1.6);
  const capBox = { x: 70, y: state.captionY, w: 820, h: capH };
  const collision = checkCollision(state.platform, capBox);

  ctx.fillStyle = collision.safe ? 'rgba(13, 13, 12, 0.84)' : 'rgba(255, 59, 48, 0.42)';
  ctx.beginPath();
  ctx.roundRect(capBox.x, capBox.y, capBox.w, capBox.h, 14);
  ctx.fill();
  ctx.strokeStyle = collision.safe ? '#C6F135' : '#FF3B30';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#F2EFE9';
  ctx.font = `700 ${state.fontSize}px "Space Grotesk", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(state.captionText.slice(0, 44), 480, capBox.y + state.fontSize + 10, capBox.w - 44);

  els.safeDims.textContent = `SAFE ${s.w}×${s.h}`;
  els.collisionBadge.textContent = collision.safe ? 'CLEAR' : 'COLLISION';
  els.collisionBadge.className = `status-badge ${collision.safe ? 'safe' : 'bad'}`;
  els.warningList.innerHTML = collision.warnings.map((w) => `<li>${w}</li>`).join('');

  if (els.platformMatrix) {
    const shortLabels = { tiktok: 'TikTok', reels: 'Reels', shorts: 'Shorts', shopee: 'Shopee' };
    els.platformMatrix.innerHTML = Object.keys(PLATFORMS)
      .map((k) => {
        const res = checkCollision(k, capBox);
        const cls = k === state.platform ? 'matrix-chip active' : 'matrix-chip';
        const tag = res.safe ? '<span class="m-ok">CLEAR</span>' : '<span class="m-hit">HIT</span>';
        return `<button type="button" class="${cls}" data-platform="${k}"><span>${shortLabels[k]}</span>${tag}</button>`;
      })
      .join('');
  }
}

function render() {
  if (state.mediaType === 'sample') {
    els.bgCanvas.hidden = false;
    els.videoEl.hidden = true;
    els.imgEl.hidden = true;
    els.playbackBar.hidden = true;
    drawSampleBackdrop();
  }
  drawSafeZoneOverlay(els.overlayCanvas.getContext('2d'), { includeSampleText: true });
}

function loadLocalFile(file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  if (file.type.startsWith('video/')) {
    state.mediaType = 'video';
    els.bgCanvas.hidden = true;
    els.imgEl.hidden = true;
    els.videoEl.hidden = false;
    els.playbackBar.hidden = false;
    els.videoEl.src = url;
    els.videoEl.play().catch(() => {});
  } else if (file.type.startsWith('image/')) {
    state.mediaType = 'image';
    els.bgCanvas.hidden = true;
    els.videoEl.hidden = true;
    els.playbackBar.hidden = true;
    els.imgEl.hidden = false;
    els.imgEl.src = url;
  }
  render();
}

function showToast(msg) {
  if (!els.exportToast) return;
  els.exportToast.textContent = msg;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    els.exportToast.textContent = '';
  }, 2600);
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  showToast(`Saved ${filename}`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Drag-and-drop media on viewport & dropzone
for (const target of [els.viewport, els.dropzone]) {
  target.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.phoneFrame.classList.add('dragover');
  });
  target.addEventListener('dragleave', () => {
    els.phoneFrame.classList.remove('dragover');
  });
  target.addEventListener('drop', (e) => {
    e.preventDefault();
    els.phoneFrame.classList.remove('dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) loadLocalFile(file);
  });
}

// Direct caption vertical drag on monitor
let draggingCaption = false;
function updateCaptionFromPointer(clientY) {
  const rect = els.viewport.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  const y = Math.round(Math.max(120, Math.min(1820, ratio * CANVAS_HEIGHT)));
  state.captionY = y;
  els.captionYRange.value = String(y);
  els.yVal.textContent = `${y} px`;
  render();
}
els.viewport.addEventListener('pointerdown', (e) => {
  draggingCaption = true;
  els.viewport.setPointerCapture(e.pointerId);
  updateCaptionFromPointer(e.clientY);
});
els.viewport.addEventListener('pointermove', (e) => {
  if (draggingCaption) updateCaptionFromPointer(e.clientY);
});
els.viewport.addEventListener('pointerup', () => { draggingCaption = false; });
els.viewport.addEventListener('pointercancel', () => { draggingCaption = false; });

els.pickFileBtn.addEventListener('click', () => els.fileInput.click());
els.fileInput.addEventListener('change', (e) => loadLocalFile(e.target.files?.[0]));
els.sampleBtn.addEventListener('click', () => {
  state.mediaType = 'sample';
  render();
});

function switchPlatform(key) {
  if (!PLATFORMS[key]) return;
  state.platform = key;
  for (const t of els.platformTabs.querySelectorAll('.tab')) {
    t.classList.toggle('active', t.dataset.platform === key);
  }
  render();
}

els.platformTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-platform]');
  if (btn) switchPlatform(btn.dataset.platform);
});

els.platformMatrix?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-platform]');
  if (btn) switchPlatform(btn.dataset.platform);
});

els.snapSafeBtn.addEventListener('click', () => {
  const s = (PLATFORMS[state.platform] || PLATFORMS.tiktok).safeRect;
  const capH = Math.round(state.fontSize * 1.6);
  const safeY = Math.max(s.y + 20, s.y + s.h - capH - 48);
  state.captionY = safeY;
  els.captionYRange.value = String(safeY);
  els.yVal.textContent = `${safeY} px`;
  render();
});

els.opacityRange.addEventListener('input', (e) => {
  state.opacity = Number(e.target.value) / 100;
  els.opacityVal.textContent = `${e.target.value}%`;
  render();
});
els.showSafeBox.addEventListener('change', (e) => {
  state.showSafeBox = e.target.checked;
  render();
});
els.showUiMock.addEventListener('change', (e) => {
  state.showUiMock = e.target.checked;
  render();
});
els.showGrid.addEventListener('change', (e) => {
  state.showGrid = e.target.checked;
  render();
});
els.hookInput.addEventListener('input', (e) => {
  state.hookText = e.target.value;
  render();
});
els.captionInput.addEventListener('input', (e) => {
  state.captionText = e.target.value;
  render();
});
els.captionYRange.addEventListener('input', (e) => {
  state.captionY = Number(e.target.value);
  els.yVal.textContent = `${state.captionY} px`;
  render();
});
els.fontSizeRange.addEventListener('input', (e) => {
  state.fontSize = Number(e.target.value);
  els.sizeVal.textContent = `${state.fontSize} px`;
  render();
});

els.playBtn.addEventListener('click', () => {
  if (els.videoEl.paused) els.videoEl.play().catch(() => {});
  else els.videoEl.pause();
});
els.videoEl.addEventListener('timeupdate', () => {
  const dur = els.videoEl.duration || 1;
  els.scrubRange.value = String((els.videoEl.currentTime / dur) * 100);
  els.timeLabel.textContent = `${els.videoEl.currentTime.toFixed(1)}s`;
});
els.scrubRange.addEventListener('input', (e) => {
  const dur = els.videoEl.duration || 0;
  if (dur > 0) els.videoEl.currentTime = (Number(e.target.value) / 100) * dur;
});

els.exportPngBtn.addEventListener('click', () => {
  const off = document.createElement('canvas');
  off.width = CANVAS_WIDTH;
  off.height = CANVAS_HEIGHT;
  drawSafeZoneOverlay(off.getContext('2d'), { includeSampleText: false });
  off.toBlob((blob) => {
    if (blob) downloadBlob(`safezone-${state.platform}-1080x1920.png`, blob);
  }, 'image/png');
});

els.exportSrtBtn.addEventListener('click', () => {
  const dur = els.videoEl.duration || 12;
  const srt = generateSrt([state.hookText, state.captionText], dur);
  downloadBlob(`captions-${state.platform}.srt`, new Blob([srt], { type: 'text/plain' }));
});

els.exportAssBtn.addEventListener('click', () => {
  const dur = els.videoEl.duration || 12;
  const ass = generateAss([state.hookText, state.captionText], state.platform, dur);
  downloadBlob(`captions-${state.platform}.ass`, new Blob([ass], { type: 'text/plain' }));
});

render();
