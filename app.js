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
  hookText: 'Stop scrolling! Check this 3-second test',
  captionText: 'Clean captions stay inside the green box',
  captionY: 1280,
  fontSize: 58,
  mediaType: 'sample',
};

const els = {
  dropzone: document.getElementById('dropzone'),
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
  opacityRange: document.getElementById('opacityRange'),
  opacityVal: document.getElementById('opacityVal'),
  showSafeBox: document.getElementById('showSafeBox'),
  hookInput: document.getElementById('hookInput'),
  captionInput: document.getElementById('captionInput'),
  captionYRange: document.getElementById('captionYRange'),
  yVal: document.getElementById('yVal'),
  fontSizeRange: document.getElementById('fontSizeRange'),
  sizeVal: document.getElementById('sizeVal'),
  collisionBadge: document.getElementById('collisionBadge'),
  warningList: document.getElementById('warningList'),
  exportPngBtn: document.getElementById('exportPngBtn'),
  exportSrtBtn: document.getElementById('exportSrtBtn'),
  exportAssBtn: document.getElementById('exportAssBtn'),
};

function drawSampleBackdrop() {
  const ctx = els.bgCanvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.55, '#1e3a8a');
  grad.addColorStop(1, '#090d16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(140, 480, 800, 620);
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAMPLE 9:16 PRODUCT FRAME', 540, 770);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '32px system-ui, sans-serif';
  ctx.fillText('Drop your own MP4 or PNG above', 540, 830);
}

function drawSafeZoneOverlay(ctx, { includeSampleText = true } = {}) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const platform = PLATFORMS[state.platform] || PLATFORMS.tiktok;

  for (const dz of platform.dangerRects) {
    ctx.fillStyle = `rgba(239, 68, 68, ${(state.opacity * 0.45).toFixed(2)})`;
    ctx.fillRect(dz.x, dz.y, dz.w, dz.h);
    ctx.strokeStyle = `rgba(248, 113, 113, ${state.opacity})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(dz.x + 2, dz.y + 2, dz.w - 4, dz.h - 4);

    if (state.showSafeBox) {
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dz.label, dz.x + dz.w / 2, dz.y + dz.h / 2);
    }
  }

  if (state.showSafeBox) {
    const s = platform.safeRect;
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 12]);
    ctx.strokeRect(s.x, s.y, s.w, s.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${platform.name.toUpperCase()} SAFE ZONE`, s.x + 16, s.y + 42);
  }

  if (!includeSampleText) return;

  const hookBox = { x: 80, y: 240, w: 800, h: 90 };
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.fillRect(hookBox.x, hookBox.y, hookBox.w, hookBox.h);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.hookText.slice(0, 42), 480, hookBox.y + 58);

  const capH = Math.round(state.fontSize * 1.6);
  const capBox = { x: 70, y: state.captionY, w: 820, h: capH };
  const collision = checkCollision(state.platform, capBox);

  ctx.fillStyle = collision.safe ? 'rgba(16, 185, 129, 0.22)' : 'rgba(239, 68, 68, 0.35)';
  ctx.fillRect(capBox.x, capBox.y, capBox.w, capBox.h);
  ctx.strokeStyle = collision.safe ? '#10b981' : '#ef4444';
  ctx.lineWidth = 4;
  ctx.strokeRect(capBox.x, capBox.y, capBox.w, capBox.h);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${state.fontSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(state.captionText.slice(0, 36), 480, capBox.y + state.fontSize + 8);

  els.collisionBadge.textContent = collision.safe ? 'SAFE' : 'COVERED BY UI';
  els.collisionBadge.className = `status-badge ${collision.safe ? 'safe' : 'bad'}`;
  els.warningList.innerHTML = collision.warnings.map((w) => `<li>${w}</li>`).join('');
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

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

els.pickFileBtn.addEventListener('click', () => els.fileInput.click());
els.fileInput.addEventListener('change', (e) => loadLocalFile(e.target.files?.[0]));
els.sampleBtn.addEventListener('click', () => {
  state.mediaType = 'sample';
  render();
});

els.platformTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-platform]');
  if (!btn) return;
  state.platform = btn.dataset.platform;
  for (const t of els.platformTabs.querySelectorAll('.tab')) {
    t.classList.toggle('active', t === btn);
  }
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
