const canvas = document.getElementById("soundCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const muteBtn = document.getElementById("muteBtn");
const clearBtn = document.getElementById("clearBtn");
const scaleSelect = document.getElementById("scaleSelect");

const SCALES = {
  // D Major Pentatonic across 2 octaves (D3 - A4)
  dPentatonic: [146.83, 164.81, 196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00],
  // F Lydian (calm, airy feel)
  fLydian: [174.61, 196.00, 220.00, 246.94, 261.63, 293.66, 349.23, 392.00, 440.00],
  // C Warm Fifths / Ambient open intervals
  cAmbient: [130.81, 196.00, 261.63, 293.66, 392.00, 440.00, 523.25, 587.33]
};

let audioCtx = null;
let masterGain = null;
let filterNode = null;
let delayNode = null;
let isAudioStarted = false;
let isMuted = false;

let activeVoice = null;
let isPointerDown = false;
let lastNoteFreq = null;
let lastRippleTime = 0;

const ripples = [];

function getViewportSize() {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  };
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const { width, height } = getViewportSize();

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initAudio() {
  if (isAudioStarted) {
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();

  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.35, audioCtx.currentTime);

  filterNode = audioCtx.createBiquadFilter();
  filterNode.type = "lowpass";
  filterNode.frequency.setValueAtTime(850, audioCtx.currentTime);
  filterNode.Q.setValueAtTime(1.2, audioCtx.currentTime);

  // Subtle ambient echo/tail
  delayNode = audioCtx.createDelay(1.0);
  delayNode.delayTime.setValueAtTime(0.32, audioCtx.currentTime);

  const feedbackGain = audioCtx.createGain();
  feedbackGain.gain.setValueAtTime(0.28, audioCtx.currentTime);

  const wetGain = audioCtx.createGain();
  wetGain.gain.setValueAtTime(0.24, audioCtx.currentTime);

  filterNode.connect(masterGain);
  filterNode.connect(delayNode);
  delayNode.connect(feedbackGain);
  feedbackGain.connect(delayNode);
  delayNode.connect(wetGain);
  wetGain.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  isAudioStarted = true;
  muteBtn.disabled = false;
  startBtn.textContent = "Audio Active";
  startBtn.disabled = true;
}

function setMuted(muteState) {
  isMuted = muteState;
  muteBtn.textContent = isMuted ? "Unmute" : "Mute";

  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(isMuted ? 0.0001 : 0.35, now, 0.04);
}

function getFreqFromPointer(x, y) {
  const { width, height } = getViewportSize();
  const scale = SCALES[scaleSelect.value] || SCALES.dPentatonic;

  const clampedX = Math.max(0, Math.min(width, x));
  const clampedY = Math.max(0, Math.min(height, y));

  const ratioX = width > 0 ? clampedX / width : 0;
  const noteIndex = Math.min(scale.length - 1, Math.floor(ratioX * scale.length));
  const freq = scale[noteIndex];

  // Higher on screen = slightly warmer/brighter filter cutoff
  const brightness = 1 - clampedY / Math.max(1, height);
  const cutoff = 420 + brightness * 950;

  return { freq, cutoff };
}

function triggerCalmNote(freq, cutoff) {
  if (!isAudioStarted || !audioCtx || isMuted) return;
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;

  // Gently fade out previous active voice instead of cutting abruptly
  if (activeVoice) {
    releaseVoice(activeVoice, 0.25);
    activeVoice = null;
  }

  filterNode.frequency.cancelScheduledValues(now);
  filterNode.frequency.setTargetAtTime(cutoff, now, 0.08);

  const voiceGain = audioCtx.createGain();
  voiceGain.gain.setValueAtTime(0.0001, now);
  voiceGain.gain.linearRampToValueAtTime(0.18, now + 0.16);

  const oscMain = audioCtx.createOscillator();
  oscMain.type = "triangle";
  oscMain.frequency.setValueAtTime(freq, now);

  // Soft octave/detuned sine layer for warmth
  const oscSub = audioCtx.createOscillator();
  oscSub.type = "sine";
  oscSub.frequency.setValueAtTime(freq * 0.5, now);

  const subGain = audioCtx.createGain();
  subGain.gain.setValueAtTime(0.35, now);

  oscMain.connect(voiceGain);
  oscSub.connect(subGain);
  subGain.connect(voiceGain);
  voiceGain.connect(filterNode);

  oscMain.start(now);
  oscSub.start(now);

  activeVoice = { oscMain, oscSub, voiceGain };
}

function releaseVoice(voice, releaseSeconds = 1.1) {
  if (!voice || !audioCtx) return;
  const now = audioCtx.currentTime;
  const { oscMain, oscSub, voiceGain } = voice;

  voiceGain.gain.cancelScheduledValues(now);
  voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), now);
  voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + releaseSeconds);

  const stopAt = now + releaseSeconds + 0.05;
  try {
    oscMain.stop(stopAt);
    oscSub.stop(stopAt);
  } catch (_) {
    // Ignore if already stopped
  }

  setTimeout(() => {
    try {
      oscMain.disconnect();
      oscSub.disconnect();
      voiceGain.disconnect();
    } catch (_) {
      // Ignore cleanup errors
    }
  }, (releaseSeconds + 0.1) * 1000);
}

function spawnRipple(x, y) {
  ripples.push({
    x,
    y,
    radius: 8,
    maxRadius: 130,
    alpha: 0.55
  });
}

function handlePointerDown(event) {
  if (!isAudioStarted) {
    initAudio();
  }

  isPointerDown = true;
  canvas.setPointerCapture(event.pointerId);

  const { freq, cutoff } = getFreqFromPointer(event.clientX, event.clientY);
  lastNoteFreq = freq;
  triggerCalmNote(freq, cutoff);
  spawnRipple(event.clientX, event.clientY);
  lastRippleTime = performance.now();
}

function handlePointerMove(event) {
  if (!isPointerDown) return;

  const { freq, cutoff } = getFreqFromPointer(event.clientX, event.clientY);
  const now = performance.now();

  if (audioCtx && filterNode && !isMuted) {
    filterNode.frequency.setTargetAtTime(cutoff, audioCtx.currentTime, 0.08);
  }

  if (freq !== lastNoteFreq) {
    lastNoteFreq = freq;
    triggerCalmNote(freq, cutoff);
  }

  if (now - lastRippleTime > 120) {
    spawnRipple(event.clientX, event.clientY);
    lastRippleTime = now;
  }
}

function handlePointerUp(event) {
  if (!isPointerDown) return;
  isPointerDown = false;
  lastNoteFreq = null;

  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }

  if (activeVoice) {
    releaseVoice(activeVoice, 1.2);
    activeVoice = null;
  }
}

function renderFrame() {
  const { width, height } = getViewportSize();
  ctx.clearRect(0, 0, width, height);

  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.radius += 1.15;
    r.alpha *= 0.972;

    if (r.alpha <= 0.015 || r.radius >= r.maxRadius) {
      ripples.splice(i, 1);
      continue;
    }

    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(148, 197, 184, ${r.alpha.toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  requestAnimationFrame(renderFrame);
}

startBtn.addEventListener("click", initAudio);

muteBtn.addEventListener("click", () => {
  setMuted(!isMuted);
});

clearBtn.addEventListener("click", () => {
  ripples.length = 0;
  const { width, height } = getViewportSize();
  ctx.clearRect(0, 0, width, height);
});

window.addEventListener("resize", resizeCanvas);
canvas.addEventListener("pointerdown", handlePointerDown);
canvas.addEventListener("pointermove", handlePointerMove);
canvas.addEventListener("pointerup", handlePointerUp);
canvas.addEventListener("pointercancel", handlePointerUp);

resizeCanvas();
requestAnimationFrame(renderFrame);
