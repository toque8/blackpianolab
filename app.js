(function () {
'use strict';
var STR = {
tabSynth: ['Синтез', 'Synth'], tabSeq: ['Секвенсор', 'Sequencer'],
tabSampler: ['Сэмплер', 'Sampler'], tabMixer: ['Микшер', 'Mixer'],
oscillator: ['Осциллятор', 'Oscillator'], filter: ['Фильтр', 'Filter'],
cutoff: ['Частота', 'Cutoff'], resonance: ['Резонанс', 'Resonance'],
filterEnv: ['Яркость', 'Brightness'], dynamics: ['Динамика', 'Dynamics'],
attack: ['Атака', 'Attack'], release: ['Затухание', 'Release'],
detuneLabel: ['Тонкая настройка', 'Fine tuning'],
volume: ['Громкость', 'Volume'], gain: ['Усиление', 'Gain'], chorus: ['Хорус', 'Chorus'],
oscilloscope: ['Осциллограф', 'Oscilloscope'],
play: ['Воспроизвести', 'Play'], pause: ['Пауза', 'Pause'], clear: ['Очистить', 'Clear'],
tempo: ['Скорость', 'Tempo'], steps: ['Шаги', 'Steps'],
fxTitle: ['Эффекты', 'Effects'], fxReverb: ['Реверб', 'Reverb'],
fxDelay: ['Дилей', 'Delay'], fxDelayTime: ['Задержка', 'Delay time'],
fxDistort: ['Дисторшн', 'Distortion'],
exportTitle: ['Экспорт', 'Export'], exportRec: ['Экспорт записи', 'Recording export'],
dlWav: ['Скачать WAV', 'Download WAV'], dlMp3: ['Скачать MP3', 'Download MP3'],
mp3Rate: ['Битрейт', 'Bitrate'], normalize: ['Нормализация', 'Normalize'],
upload: ['Загрузка', 'Upload'], chooseFile: ['Выбрать аудиофайл', 'Choose audio file'],
micRecord: ['Запись с микрофона', 'Microphone recording'],
record: ['Запись', 'Record'], stopRec: ['Остановить запись', 'Stop recording'],
samples: ['Сэмплы', 'Samples'], noSamples: ['Загрузите или запишите звук', 'Upload or record a sound'],
waveTitle: ['Волна', 'Wave'], genSample: ['Создать сэмпл', 'Generate sample'],
reset: ['Сброс', 'Reset'], undo: ['Отмена', 'Undo'],
zoomFit: ['Вся волна', 'Whole wave'], delSel: ['Удалить выделенное', 'Delete selection'],
clearWave: ['Очистить', 'Clear'],
ms: ['мс', 'ms'], hz: ['Гц', 'Hz'], cents: ['цент', 'ct'],
voices: ['Голосов', 'Voices'], noSample: ['Нет сэмпла', 'No sample'],
noNotes: ['Нет нот', 'No notes'],
micErr: ['Нет доступа к микрофону', 'No microphone access'],
rendering: ['Рендеринг…', 'Rendering…'],
mp3Unavailable: ['MP3 недоступен', 'MP3 unavailable'],
selFrom: ['От', 'From'], selTo: ['До', 'To'],
tracks: ['Дорожки', 'Tracks'], addTrack: ['+ Добавить дорожку', '+ Add track'],
track: ['Дорожка', 'Track'], file: ['Файл', 'File'],
recMidi: ['Записать MIDI', 'Record MIDI'], recMic: ['Записать микрофон', 'Record mic'],
noSource: ['нет источника', 'no source'], mute: ['M', 'M'], solo: ['S', 'S'],
pan: ['Панорама', 'Pan'], fadeIn: ['Fade in', 'Fade in'], fadeOut: ['Fade out', 'Fade out'],
silenceBefore: ['Тишина до', 'Silence before'], silenceAfter: ['Тишина после', 'Silence after'],
mixEmpty: ['Добавьте дорожки и загрузите аудио', 'Add tracks and load audio'],
octave: ['Октава', 'Octave'], speed: ['Скорость', 'Speed'],
fileRecorded: ['файл записан', 'file recorded'],
masterFx: ['Мастер-эффекты', 'Master FX'], masterTempo: ['Мастер-темп', 'Master tempo'],
trackFx: ['Эффекты дорожки', 'Track FX'], trackSpeed: ['Скорость', 'Speed'], trackBpm: ['BPM', 'BPM'],
analyzer: ['Анализ тембра', 'Timbre analyzer'],
analyze: ['Анализ', 'Analyze'],
rootNote: ['Корневая нота', 'Root note'],
kbdSource: ['Клавиатура играет', 'Keyboard plays'],
srcSynth: ['Синтезатор', 'Synth'],
srcSampler: ['Сэмпл', 'Sample'],
toSampler: ['В сэмплер', 'To sampler'],
toTrack: ['На дорожку', 'To track'],
mixAdded: ['дорожка добавлена', 'track added'],
mixFull: ['Максимум 10 дорожек', 'Track limit reached'],
anNeedSample: ['Загрузите сэмпл перед анализом', 'Load a sample first'],
anDone: ['Готово: ', 'Done: '],
anFail: ['Не удалось проанализировать звук', 'Could not analyze the audio'],
waveAdded: ['волна добавлена', 'wave added'],
kbdRecord: ['Запись с клавиатуры', 'Record keyboard'],
waveDel: ['Удалить волну', 'Delete wave'],
seqVoice: ['Голос', 'Voice']
};
var state = { lang: 'ru', kbdVisible: true };
function t(k) { var e = STR[k]; return e ? e[state.lang === 'en' ? 1 : 0] : k; }
function $(id) { return document.getElementById(id); }
function on(id, ev, fn) { var e = $(id); if (e) e.addEventListener(ev, fn); return e; }
function randId() { return Math.random().toString(36).substr(2, 8); }
var CUSTOM_WAVE_LIMIT = 12;
var customWaves = [];
var NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function midiName(m) {
return NOTE_NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
}
function hannWindow(n) {
var w = new Float32Array(n);
for (var i = 0; i < n; i++) w[i] = 0.5 * (1 - Math.cos(2 * Math.PI * i / (n - 1)));
return w;
}
function fftRadix2(re, im) {
var n = re.length, i, j, k, len2, ang, wRe, wIm, tRe, tIm, uRe, uIm, cRe, cIm, nRe;
for (i = 1, j = 0; i < n; i++) {
k = n >> 1;
for (; j & k; k >>= 1) j ^= k;
j ^= k;
if (i < j) {
tRe = re[i]; re[i] = re[j]; re[j] = tRe;
tIm = im[i]; im[i] = im[j]; im[j] = tIm;
}
}
for (len2 = 2; len2 <= n; len2 <<= 1) {
ang = -2 * Math.PI / len2;
wRe = Math.cos(ang); wIm = Math.sin(ang);
for (i = 0; i < n; i += len2) {
cRe = 1; cIm = 0;
for (j = 0; j < len2 / 2; j++) {
uRe = re[i + j]; uIm = im[i + j];
tRe = cRe * re[i + j + len2 / 2] - cIm * im[i + j + len2 / 2];
tIm = cRe * im[i + j + len2 / 2] + cIm * re[i + j + len2 / 2];
re[i + j] = uRe + tRe; im[i + j] = uIm + tIm;
re[i + j + len2 / 2] = uRe - tRe; im[i + j + len2 / 2] = uIm - tIm;
nRe = cRe * wRe - cIm * wIm;
cIm = cRe * wIm + cIm * wRe;
cRe = nRe;
}
}
}
}
function autocorrF0(data, sr) {
var N = data.length;
var minLag = Math.floor(sr / 1000), maxLag = Math.min(Math.floor(sr / 60), N - 2);
if (maxLag <= minLag) return 0;
var corr = new Float32Array(maxLag + 1), best = 0;
for (var lag = minLag; lag <= maxLag; lag++) {
var s = 0;
for (var i = 0; i + lag < N; i++) s += data[i] * data[i + lag];
corr[lag] = s / (N - lag);
if (corr[lag] > best) best = corr[lag];
}
if (best < 1e-7) return 0;
var thr = best * 0.9, f0 = 0;
for (var l2 = minLag; l2 < maxLag; l2++) {
if (corr[l2] >= thr && corr[l2] >= corr[l2 - 1] && corr[l2] >= corr[l2 + 1]) { f0 = sr / l2; break; }
}
if (!f0) f0 = sr / minLag;
return f0;
}
function harmonicProfile(re, im, f0, binWidth) {
var half = re.length / 2;
var mag = new Float32Array(half);
for (var i = 0; i < half; i++) mag[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
var out = [];
for (var k = 1; k <= 32; k++) {
var bin = Math.round(f0 * k / binWidth), m = 0;
for (var d = -2; d <= 2; d++) {
var b = bin + d;
if (b >= 0 && b < half && mag[b] > m) m = mag[b];
}
out.push(m);
}
return normalizeProfile(out);
}
function spectralEnvelope(re, im, bands) {
var half = re.length / 2;
var mag = new Float32Array(half);
for (var i = 0; i < half; i++) mag[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
var out = [];
for (var b = 0; b < bands; b++) {
var lo = Math.floor(Math.pow(half, b / bands));
var hi = Math.max(lo + 1, Math.floor(Math.pow(half, (b + 1) / bands)));
var m = 0;
for (var i2 = lo; i2 < hi && i2 < half; i2++) if (mag[i2] > m) m = mag[i2];
out.push(m);
}
return normalizeProfile(out);
}
function normalizeProfile(arr) {
var mx = 0;
for (var j = 0; j < arr.length; j++) if (arr[j] > mx) mx = arr[j];
if (mx <= 1e-9) return null;
for (var j2 = 0; j2 < arr.length; j2++) arr[j2] /= mx;
return arr;
}
function analyzeSample(buffer) {
var sr = buffer.sampleRate, N = 4096;
var data = buffer.getChannelData(0);
if (data.length < N) return null;
var start;
if (sampler.selStart >= 0 && sampler.selEnd > sampler.selStart) {
start = Math.floor((sampler.selStart + (sampler.selEnd - sampler.selStart) / 2) * data.length) - N / 2;
} else {
start = Math.floor((data.length - N) / 2);
}
start = Math.max(0, Math.min(data.length - N, start));
var win = hannWindow(N), seg = new Float32Array(N);
for (var i = 0; i < N; i++) seg[i] = data[start + i] * win[i];
var f0 = autocorrF0(seg, sr);
var re = new Float32Array(N), im = new Float32Array(N);
for (var i2 = 0; i2 < N; i2++) re[i2] = seg[i2];
fftRadix2(re, im);
var prof = f0 > 0 ? harmonicProfile(re, im, f0, sr / N) : spectralEnvelope(re, im, 32);
if (!prof) return null;
return { f0: f0, profile: prof };
}
function sparklineSvg(profile) {
var n = profile.length, pts = [];
for (var i = 0; i < n; i++) {
var x = (1 + 30 * i / (n - 1)).toFixed(1);
var y = (18 - 16 * profile[i]).toFixed(1);
pts.push((i ? 'L' : 'M') + x + ' ' + y);
}
return pts.join(' ');
}
function rebuildWaveSelects() {
buildWaveSelect('waveSelectSynth', synth.params.waveform, function (w) { synth.setParam('waveform', w); });
buildWaveSelect('waveSelectSeq', sequencer.waveform, function (w) { sequencer.waveform = w; invalidateSeqTake(); });
buildWaveSelect('waveSelectSampler', sampler.wave, function (w) { sampler.wave = w; });
attachWaveDelete();
}
function removeCustomWave(id) {
var i;
for (i = 0; i < customWaves.length; i++) if (customWaves[i].id === id) { customWaves.splice(i, 1); break; }
delete WAVES[id];
for (i = 0; i < WAVE_LIST.length; i++) if (WAVE_LIST[i].w === id) { WAVE_LIST.splice(i, 1); break; }
if (synth.params.waveform === id) synth.params.waveform = 'piano';
if (sequencer.waveform === id) sequencer.waveform = 'piano';
if (sampler.wave === id) sampler.wave = 'piano';
rebuildWaveSelects();
saveState();
}
function addWaveDelBtn(b) {
if (b.querySelector('.wave-del')) return;
var x = document.createElement('span');
x.className = 'wave-del';
x.textContent = '\u00D7';
x.title = t('waveDel');
x.addEventListener('click', function (e) {
e.stopPropagation();
removeCustomWave(b.dataset.wave);
});
b.appendChild(x);
}
function attachWaveDelete() {
ensureExtraCss();
['waveSelectSynth', 'waveSelectSeq', 'waveSelectSampler'].forEach(function (boxId) {
var box = $(boxId); if (!box) return;
box.querySelectorAll('.wave-btn[data-wave^="usr_"]').forEach(addWaveDelBtn);
});
}
function addCustomWave(profile, name) {
if (customWaves.length >= CUSTOM_WAVE_LIMIT) {
var old = customWaves.shift();
delete WAVES[old.id];
for (var i = 0; i < WAVE_LIST.length; i++) if (WAVE_LIST[i].w === old.id) { WAVE_LIST.splice(i, 1); break; }
if (synth.params.waveform === old.id) synth.params.waveform = 'piano';
if (sequencer.waveform === old.id) sequencer.waveform = 'piano';
if (sampler.wave === old.id) sampler.wave = 'piano';
}
var id = 'usr_' + randId();
WAVES[id] = profile;
WAVE_LIST.push({ w: id, n: name, d: sparklineSvg(profile) });
customWaves.push({ id: id, profile: profile.slice(), name: name });
rebuildWaveSelects();
saveState();
return id;
}
var WAVES = {
piano: [1, 0.22, 0.5, 0.4, 0.18, 0.14, 0.1, 0.06, 0.04, 0.025],
guitar: [1, 0.75, 0.5, 0.1, 0.22, 0.05, 0.08, 0.02],
harmonica: [1, 0.12, 0.75, 0.1, 0.5, 0.08, 0.32, 0.06, 0.18, 0.04],
bass: [1, 0.35, 0.08, 0.02]
};
var WAVE_LIST = [
{ w: 'piano', n: 'Piano', d: 'M1 10 C3 2 5 2 7 10 C9 16 11 16 13 10 C15 5 17 5 19 10 C21 13 23 13 25 10 C27 8 29 8 31 10' },
{ w: 'guitar', n: 'Guitar', d: 'M1 10 L4 3 L7 15 L10 5 L13 13 L16 7 L19 12 L22 8 L25 11 L28 9 L31 10' },
{ w: 'harmonica', n: 'Harmonica', d: 'M1 14 L1 6 L6 6 L6 14 L11 14 L11 6 L16 6 L16 14 L21 14 L21 6 L26 6 L26 14 L31 14' },
{ w: 'bass', n: 'Bass', d: 'M1 10 Q8 -2 16 10 Q24 22 31 10' },
{ w: 'sine', n: 'Sine', d: 'M1 10 C3 3 5 3 7 10 C9 17 11 17 13 10 C15 3 17 3 19 10 C21 17 23 17 25 10 C27 3 29 3 31 10' },
{ w: 'triangle', n: 'Triangle', d: 'M1 15 L5 5 L9 15 L13 5 L17 15 L21 5 L25 15 L29 5 L31 10' },
{ w: 'sawtooth', n: 'Saw', d: 'M1 15 L7 5 L7 15 L13 5 L13 15 L19 5 L19 15 L25 5 L25 15 L31 5' },
{ w: 'square', n: 'Square', d: 'M1 15 L1 5 L8 5 L8 15 L15 15 L15 5 L22 5 L22 15 L29 15 L29 5 L31 5' }
];
var WHITE_CODES = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'];
var WHITE_OFFSETS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17];
var BLACK_CODES = ['KeyW', 'KeyE', 'KeyT', 'KeyY', 'KeyU', 'KeyO', 'KeyP'];
var BLACK_OFFSETS = [1, 3, 6, 8, 10, 13, 15];
var STORE_KEY = 'bpl-v1.0';
var IDB_NAME = 'bpl-session-v2';
var MASTER_LEVEL = 0.8;
var NORM_TARGET = Math.pow(10, -1 / 20);
var IDLE_SUSPEND_MS = 3000;
var _idleTimer = null;
function peakOf(buffer) {
var peak = 0;
for (var c = 0; c < buffer.numberOfChannels; c++) {
var d = buffer.getChannelData(c);
for (var i = 0; i < d.length; i++) { var a = Math.abs(d[i]); if (a > peak) peak = a; }
}
return peak;
}
function scaleBuffer(buffer, gain, ctx) {
ctx = ctx || synth.ctx || exportContext();
var out = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
for (var c = 0; c < buffer.numberOfChannels; c++) {
var src = buffer.getChannelData(c), dst = out.getChannelData(c);
for (var i = 0; i < src.length; i++) dst[i] = src[i] * gain;
}
return out;
}
function wavBlobSafe(buffer) {
var pk = peakOf(buffer);
if (pk > 0.999 && synth.ctx) buffer = scaleBuffer(buffer, 0.999 / pk, synth.ctx);
return audioBufferToWav(buffer);
}
function clampNum(v, min, max, def) {
var n = Number(v);
if (!isFinite(n)) n = def;
return Math.max(min, Math.min(max, n));
}
function fxNeedsRebuild(refs, fx) {
if (!refs) return true;
if (fxMissing(refs, fx)) return true;
if (refs.reverbConv && !(fx.reverb > 0)) return true;
if (refs.chorusLfo && !(fx.chorus > 0)) return true;
return false;
}
function createRawCapture(sourceNode, channels) {
var ctx = synth.ctx;
var proc = ctx.createScriptProcessor(2048, channels, channels);
var mute = ctx.createGain(); mute.gain.value = 0;
var chunks = [], active = true;
proc.onaudioprocess = function (e) {
if (!active) return;
var ib = e.inputBuffer, ob = e.outputBuffer, copy = [];
for (var c = 0; c < channels; c++) {
copy.push(new Float32Array(ib.getChannelData(c)));
ob.getChannelData(c).fill(0);
}
chunks.push(copy);
};
sourceNode.connect(proc);
proc.connect(mute);
mute.connect(ctx.destination);
return {
stop: function () {
if (!active) return null;
active = false;
try { sourceNode.disconnect(proc); } catch (e) {}
try { proc.disconnect(); } catch (e) { }
try { mute.disconnect(); } catch (e) {}
proc.onaudioprocess = null;
if (!chunks.length) return null;
var frames = chunks.length * chunks[0][0].length;
var buf = ctx.createBuffer(channels, frames, ctx.sampleRate);
for (var c = 0; c < channels; c++) {
var dst = buf.getChannelData(c), off = 0;
for (var i = 0; i < chunks.length; i++) { dst.set(chunks[i][c], off); off += chunks[i][c].length; }
}
chunks = [];
return buf;
}
};
}
function setSamplerRecOn(on) {
['samplerRecBtn', 'samplerRecBtn2'].forEach(function (id) {
var b = $(id); if (b) b.classList.toggle('on', on);
});
}
function setSamplerKbdRecOn(v) {
['samplerMidiRecBtn', 'smpMidiBtn2'].forEach(function (id) {
var b = $(id); if (b) b.classList.toggle('on', v);
});
}
function enhanceLayout() {
var viz = $('waveCanvas') ? $('waveCanvas').closest('.visualizer') : null;
if (viz && !$('synthToolbar')) {
var tb = document.createElement('div');
tb.className = 'sampler-toolbar'; tb.id = 'synthToolbar';
var zo = document.createElement('button');
zo.className = 'mini-btn'; zo.id = 'synthZoomOut'; zo.textContent = '\u2212'; zo.title = 'Zoom out';
var zi = document.createElement('button');
zi.className = 'mini-btn'; zi.id = 'synthZoomIn'; zi.textContent = '+'; zi.title = 'Zoom in';
var zf = document.createElement('button');
zf.className = 'mini-btn'; zf.id = 'synthZoomFit'; zf.dataset.i18n = 'zoomFit'; zf.textContent = t('zoomFit');
tb.appendChild(zo); tb.appendChild(zi); tb.appendChild(zf);
['synthDelSelBtn', 'synthClearBtn', 'synthUndoBtn'].forEach(function (id) {
var b = $(id); if (b) { b.className = 'mini-btn'; tb.appendChild(b); }
});
var info = $('synthSelInfo');
if (!info) { info = document.createElement('span'); info.id = 'synthSelInfo'; }
info.className = 'sampler-sel-info';
tb.appendChild(info);
viz.parentNode.insertBefore(tb, viz.nextSibling);
var oldTools = viz.parentNode.querySelector('.synth-tools');
if (oldTools && !oldTools.querySelector('button,input,select')) oldTools.parentNode.removeChild(oldTools);
}
if (viz && !$('peakDb')) {
var stage = viz.closest('.stage');
var header = stage ? stage.querySelector('.stage-header') : null;
if (header) {
var pk = document.createElement('span');
pk.id = 'peakDb';
pk.style.cssText = 'font-size:11px;color:var(--text-muted);font-variant-numeric:tabular-nums;margin-left:10px;white-space:nowrap';
pk.textContent = '-\u221E dB';
header.appendChild(pk);
}
}
var playBtn = $('samplerPlayBtn');
var player = playBtn ? playBtn.closest('.player') : null;
if (player && !$('samplerRecBtn2')) {
var rb = document.createElement('button');
rb.id = 'samplerRecBtn2'; rb.className = 'rec-round'; rb.title = 'MIC';
rb.style.cssText = 'width:40px;height:40px;margin-top:4px';
rb.innerHTML = '<span class="rec-dot"></span>';
player.insertBefore(rb, playBtn);
}

var micBtn = $('samplerRecBtn');
if (micBtn && !$('samplerMidiRecBtn')) {
  var recRow = document.createElement('div');
  recRow.className = 'param-row';
  recRow.style.cssText = 'display:flex;gap:14px;align-items:flex-start';
  micBtn.parentNode.insertBefore(recRow, micBtn);
  
  var cellMic = document.createElement('div');
  cellMic.className = 'rec-cell';
  cellMic.appendChild(micBtn);
  var capMicTop = document.createElement('span');
  capMicTop.className = 'rec-cap'; capMicTop.textContent = 'MIC'; 
  cellMic.appendChild(capMicTop);
  recRow.appendChild(cellMic);
  
  var cellMidi = document.createElement('div');
  cellMidi.className = 'rec-cell';
  var mb = document.createElement('button');
  mb.id = 'samplerMidiRecBtn'; mb.className = 'rec-round'; mb.title = 'MIDI';
  mb.innerHTML = '<span class="rec-dot"></span>';
  var capMidi = document.createElement('span');
  capMidi.className = 'rec-cap'; capMidi.textContent = 'MIDI'; 
  cellMidi.appendChild(mb); cellMidi.appendChild(capMidi);
  recRow.appendChild(cellMidi);
}

var rb2 = $('samplerRecBtn2');
if (rb2) {
  var rc = rb2.closest('.rec-cell');
  if (!rc) {
    rc = document.createElement('div');
    rc.className = 'rec-cell';
    rb2.parentNode.insertBefore(rc, rb2);
    rc.appendChild(rb2);
    var capMic2 = document.createElement('span');
    capMic2.className = 'rec-cap'; capMic2.textContent = 'MIC'; 
    rc.appendChild(capMic2);
  }
  if (!$('smpMidiBtn2')) {
    var mc2 = document.createElement('div');
    mc2.className = 'rec-cell';
    var mb2 = document.createElement('button');
    mb2.id = 'smpMidiBtn2'; mb2.className = 'rec-round'; mb2.style.cssText = 'width:40px;height:40px;margin-top:4px'; mb2.title = 'MIDI';
    mb2.innerHTML = '<span class="rec-dot"></span>';
    var capM2 = document.createElement('span');
    capM2.className = 'rec-cap'; capM2.textContent = 'MIDI'; 
    mc2.appendChild(mb2); mc2.appendChild(capM2);
    rc.parentNode.insertBefore(mc2, rc);
  }
}
}
function scheduleIdleSuspend() {
clearTimeout(_idleTimer);
if (!synth.ctx) return;
_idleTimer = setTimeout(function () {
if (!synth.ctx || synth.ctx.state !== 'running') return;
if (synth.voices.size > 0 || synth._tails.length > 0) return;
if (sequencer && sequencer.playing) return;
if (sampler && (sampler.playing || sampler.recording)) return;
if (sampler.kbdVoices && sampler.kbdVoices.size > 0) return;
if (sampler.kbdRec && sampler.kbdRec.on) return;
if (synthRec && synthRec.recording) return;
if (mixer) {
if (mixer.playing || mixer._starting) return;
for (var i = 0; i < mixer.tracks.length; i++) {
if (mixer.tracks[i]._previewing || mixer.tracks[i]._recording) return;
}
}
synth._idleSuspended = true;
synth._disarmOutput();
try { synth.ctx.suspend(); } catch (e) {}
}, IDLE_SUSPEND_MS);
}
function injectCss() {
if ($('bpl-app-css')) return;
var s = document.createElement('style');
s.id = 'bpl-app-css';
s.textContent = '.section-label{display:flex;align-items:center;justify-content:space-between}' +
'.rec-round{width:44px;height:44px;border-radius:50%;flex:0 0 auto;background:linear-gradient(180deg,#2a221c,#1d1814);border:1px solid var(--border-strong);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}' +
'.rec-round:hover{border-color:var(--danger)}' +
'.rec-round .rec-dot{width:14px;height:14px;border-radius:50%;background:#e06a52;box-shadow:0 0 6px rgba(224,106,82,.6);display:block}' +
'.rec-round.on{border-color:#e06a52;background:linear-gradient(180deg,#3a201a,#241512)}' +
'.rec-round.on .rec-dot{width:12px;height:12px;border-radius:3px;animation:bplRecPulse 1.1s ease-in-out infinite}' +
'.rec-round.small{width:36px;height:36px}' +
'.rec-round.small .rec-dot{width:11px;height:11px}' +
'.rec-round.small.on .rec-dot{width:10px;height:10px}' +
'@keyframes bplRecPulse{0%,100%{opacity:1}50%{opacity:.35}}' +
'.rec-cell{display:flex;flex-direction:column;align-items:center;gap:3px}' +
'.rec-cap{font-size:9px;letter-spacing:.08em;color:var(--text-muted);text-transform:uppercase}' +
'.range-hint{font-size:10px;color:var(--text-muted)}' +
'.player-spacer{flex:1}' +
'.seq-progress{height:4px;background:var(--bg-input);border:1px solid var(--border);border-radius:2px;overflow:hidden;margin-top:2px}' +
'.seq-progress-fill{height:100%;width:0;background:var(--accent)}' +
'.seq-cell.cur{border-color:var(--border-strong);background:rgba(212,165,116,.07)}' +
'.seq-cell.playing{background:var(--accent);border-color:var(--accent-hover)}' +
'.keyboard{display:flex;position:relative}' +
'.key{max-width:none}' +
'.key-white{flex:1;position:relative;height:100%;min-width:14px;background:linear-gradient(180deg,#f5f0e8,#e8e2da);border:1px solid #3a322c;border-radius:0 0 6px 6px}' +
'.key-white.active{background:linear-gradient(180deg,#e8d5c0,#d4bfa8);transform:translateY(2px)}' +
'.key-black{position:absolute;top:0;flex:0 0 auto;width:5.6%;height:62%;z-index:2;background:linear-gradient(180deg,#2a2520,#1a1714);border:1px solid #0a0908;border-radius:0 0 4px 4px;box-shadow:0 3px 6px rgba(0,0,0,.5)}' +
'.key-black.active{background:linear-gradient(180deg,#4a3a2a,#3a2a1a);transform:translateY(2px)}' +
'.mix-tracks{display:flex;flex-direction:column;gap:10px;overflow-y:auto;flex:1}' +
'.mix-track{background:var(--bg-input);border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px;display:flex;flex-direction:column;gap:8px}' +
'.mix-track.muted{opacity:.5}' +
'.mix-track.solo{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent-dim)}' +
'.mix-track-head{display:flex;gap:6px;align-items:center}' +
'.mix-track-name{flex:1;min-width:0;background:var(--bg-card);border:1px solid var(--border);color:var(--text);font:inherit;font-size:13px;font-weight:600;padding:4px 8px;border-radius:var(--radius-xs)}' +
'.mix-track-del{width:28px;height:28px;flex:0 0 auto;background:transparent;border:1px solid var(--border);color:var(--text-muted);border-radius:var(--radius-xs);cursor:pointer;font-size:16px}' +
'.mix-track-del:hover{color:var(--danger);border-color:var(--danger)}' +
'.mix-track-source{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
'.mix-track-info{font-size:11px;color:var(--text-muted);flex:1;min-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
'.mix-track-btns{display:flex;gap:4px}' +
'.mix-track-btns .mini-btn{min-width:32px}' +
'.mix-track-btns .mini-btn.active.mute{background:rgba(192,112,95,.15);border-color:var(--danger);color:var(--danger)}' +
'.mix-track-btns .mini-btn.active.solo{background:var(--accent-dim);border-color:var(--accent);color:var(--accent)}' +
'.mix-track-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between}' +
'.mix-track-controls{display:grid;grid-template-columns:1fr 1fr;gap:2px 16px}' +
'.mix-track-controls .param-row{min-width:0}' +
'.mix-track-controls .param-label{min-width:0;flex-shrink:0;font-size:11px}' +
'.mix-track-fx{border-top:1px solid var(--border);padding-top:8px;margin-top:4px}' +
'.mix-track-fx .section-label{font-size:10px;margin-bottom:4px}' +
'.mix-track-preview{display:flex;gap:4px;align-items:center}' +
'.preview-btn{width:28px;height:28px;border-radius:var(--radius-xs);background:var(--bg-card);border:1px solid var(--border);color:var(--text-secondary);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}' +
'.preview-btn:hover{border-color:var(--accent);color:var(--text)}' +
'.preview-btn.active{background:var(--accent-dim);border-color:var(--accent);color:var(--accent)}' +
'.preview-btn svg{width:12px;height:12px}' +
'.track-wave{background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);overflow:hidden}' +
'.mix-canvas{display:block;width:100%;height:80px;touch-action:none;cursor:crosshair}' +
'@media (max-width:600px){.mix-track-controls{grid-template-columns:1fr}}';
document.head.appendChild(s);
}
function freqFromSlider(v) { return Math.round(40 * Math.pow(450, v / 1000)); }
function sliderFromFreq(f) { return Math.round(1000 * Math.log(Math.max(40, f) / 40) / Math.log(450)); }
function toInt16(v) {
var s = v > 1 ? 1 : (v < -1 ? -1 : v);
return s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
}
function audioBufferToWav(buffer) {
var numCh = buffer.numberOfChannels, sr = buffer.sampleRate;
var len = buffer.length * numCh * 2;
var ab = new ArrayBuffer(44 + len), dv = new DataView(ab);
function ws(o, s) { for (var i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); }
ws(0, 'RIFF'); dv.setUint32(4, 36 + len, true); ws(8, 'WAVE'); ws(12, 'fmt ');
dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, numCh, true);
dv.setUint32(24, sr, true); dv.setUint32(28, sr * numCh * 2, true);
dv.setUint16(32, numCh * 2, true); dv.setUint16(34, 16, true);
ws(36, 'data'); dv.setUint32(40, len, true);
var offset = 44, chs = [];
for (var c = 0; c < numCh; c++) chs.push(buffer.getChannelData(c));
for (var i = 0; i < buffer.length; i++) {
for (var c2 = 0; c2 < numCh; c2++) {
var sample = Math.max(-1, Math.min(1, chs[c2][i]));
dv.setInt16(offset, sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7FFF), true); offset += 2;
}
}
return new Blob([ab], { type: 'audio/wav' });
}
function audioBufferToMp3(buffer, kbps) {
if (!window.lamejs || !window.lamejs.Mp3Encoder) throw new Error(t('mp3Unavailable'));
var numCh = Math.min(2, buffer.numberOfChannels);
var encoder = new lamejs.Mp3Encoder(numCh, buffer.sampleRate, kbps);
var blockSize = 1152, mp3Data = [];
var left = buffer.getChannelData(0);
var right = numCh > 1 ? buffer.getChannelData(1) : null;
for (var i = 0; i < buffer.length; i += blockSize) {
var n = Math.min(blockSize, buffer.length - i);
var lc = new Int16Array(n);
for (var j = 0; j < n; j++) lc[j] = toInt16(left[i + j]);
var rc = null;
if (right) { rc = new Int16Array(n); for (var j2 = 0; j2 < n; j2++) rc[j2] = toInt16(right[i + j2]); }
var buf = rc ? encoder.encodeBuffer(lc, rc) : encoder.encodeBuffer(lc);
if (buf.length > 0) mp3Data.push(new Int8Array(buf));
}
var end = encoder.flush();
if (end.length > 0) mp3Data.push(new Int8Array(end));
return new Blob(mp3Data, { type: 'audio/mpeg' });
}
function normalizeBuffer(buffer, ctx) {
var peak = peakOf(buffer);
if (peak < 1e-6) return buffer;
return scaleBuffer(buffer, NORM_TARGET / peak, ctx);
}
function trimBuffer(buffer, ctx) {
var th = 0.0006, chs = buffer.numberOfChannels, len = buffer.length;
var data = [];
for (var ci = 0; ci < chs; ci++) data.push(buffer.getChannelData(ci));
var first = -1, last = -1;
for (var i = 0; i < len; i++) {
for (var c = 0; c < chs; c++) { if (Math.abs(data[c][i]) > th) { first = i; break; } }
if (first >= 0) break;
}
for (var j = len - 1; j >= 0; j--) {
for (var c2 = 0; c2 < chs; c2++) { if (Math.abs(data[c2][j]) > th) { last = j; break; } }
if (last >= 0) break;
}
ctx = ctx || synth.ctx;
if (first < 0 || last < 0) { if (!ctx) return buffer; return ctx.createBuffer(chs, 1, buffer.sampleRate); }
var pad = Math.floor(buffer.sampleRate * 0.002);
var a = Math.max(0, first - pad), b = Math.min(len, last + pad + 1);
if (a === 0 && b === len) return buffer;
if (!ctx) return buffer;
var out = ctx.createBuffer(chs, b - a, buffer.sampleRate);
for (var c3 = 0; c3 < chs; c3++) out.getChannelData(c3).set(data[c3].subarray(a, b));
return out;
}
function exportContext() {
if (synth.ctx) return synth.ctx;
return new OfflineAudioContext(1, 1, 44100);
}
function finalizeExport(buffer, normalize, ctx) {
ctx = ctx || exportContext();
var out = trimBuffer(buffer, ctx);
if (normalize) return normalizeBuffer(out, ctx);
var peak = peakOf(out);
if (peak > 0.999) out = scaleBuffer(out, 0.999 / peak, ctx);
return out;
}
function downloadBlob(blob, name) {
var url = URL.createObjectURL(blob);
var a = document.createElement('a');
a.href = url; a.download = name;
document.body.appendChild(a); a.click(); document.body.removeChild(a);
setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
}
function fmtTime(s) {
s = Math.max(0, Math.floor(s || 0));
var m = Math.floor(s / 60);
return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
}
function toast(msg) {
var box = $('bplToasts');
if (!box) {
box = document.createElement('div');
box.id = 'bplToasts';
document.body.appendChild(box);
}
var el = document.createElement('div');
el.className = 'bpl-toast';
el.textContent = msg;
box.appendChild(el);
setTimeout(function () {
el.classList.add('out');
setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
}, 2600);
}
var waveCaches = new WeakMap();
function paintWave(cv, c, w, h, dpr, buffer, vs, ve, color, lw) {
var data = buffer.getChannelData(0);
var startIdx = Math.floor(vs * data.length), endIdx = Math.floor(ve * data.length);
var key = startIdx + ':' + endIdx + ':' + w + ':' + h + ':' + dpr;
var ent = waveCaches.get(cv);
if (!ent || ent.buffer !== buffer || ent.key !== key || ent.cv.width !== cv.width || ent.cv.height !== cv.height) {
var off = ent ? ent.cv : document.createElement('canvas');
off.width = cv.width; off.height = cv.height;
var oc = off.getContext('2d');
oc.setTransform(dpr, 0, 0, dpr, 0, 0);
oc.clearRect(0, 0, w, h);
var step = Math.max(1, Math.ceil(Math.max(1, endIdx - startIdx) / w));
oc.strokeStyle = color; oc.lineWidth = lw; oc.beginPath();
for (var x = 0; x < w; x++) {
var idx = startIdx + x * step;
if (idx >= data.length) break;
var mn = 1, mx = -1;
var endJ = Math.min(step, data.length - idx);
for (var j = 0; j < endJ; j++) { var v = data[idx + j]; if (v < mn) mn = v; if (v > mx) mx = v; }
var y1 = ((1 + mn) / 2) * h, y2 = ((1 + mx) / 2) * h;
oc.moveTo(x, y1); oc.lineTo(x, Math.max(y2, y1 + 1));
}
oc.stroke();
ent = { buffer: buffer, key: key, cv: off };
waveCaches.set(cv, ent);
}
c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ent.cv, 0, 0); c.restore();
}
var REVERB_IR_SEC = 1.6;
var _irCache = new WeakMap();
function makeIR(ctx) {
var ir = _irCache.get(ctx);
if (ir) return ir;
var sr = ctx.sampleRate, len = Math.floor(sr * REVERB_IR_SEC);
ir = ctx.createBuffer(2, len, sr);
for (var ch = 0; ch < 2; ch++) {
var d = ir.getChannelData(ch);
for (var i = 0; i < len; i++) {
var t = 1 - i / len;
d[i] = (Math.random() * 2 - 1) * t * t * t;
}
}
_irCache.set(ctx, ir);
return ir;
}
function makeDistCurve(amount) {
var n = 1024, curve = new Float32Array(n);
var amt = Math.max(1, amount);
for (var i = 0; i < n; i++) {
var x = i * 2 / n - 1;
curve[i] = (Math.PI + amt) * x / (Math.PI + amt * Math.abs(x));
}
return curve;
}
function applyWaveTo(osc, ctx, wave) {
if (WAVES[wave]) {
var h = WAVES[wave], len = h.length + 1;
var real = new Float32Array(len), imag = new Float32Array(len);
for (var i = 0; i < h.length; i++) imag[i + 1] = h[i];
try { osc.setPeriodicWave(ctx.createPeriodicWave(real, imag)); }
catch (e) { osc.type = 'sine'; }
} else { osc.type = wave; }
}
function makeLimiter(ctx) {
var c = ctx.createDynamicsCompressor();
c.threshold.value = -1.5; c.knee.value = 0; c.ratio.value = 20;
c.attack.value = 0.002; c.release.value = 0.12;
return c;
}
function makeCompressor(ctx) {
var c = ctx.createDynamicsCompressor();
c.threshold.value = -6; c.knee.value = 6; c.ratio.value = 2;
c.attack.value = 0.01; c.release.value = 0.2;
return c;
}
function fxNodes(ctx, input, output, fx, forceAll) {
var refs = { dist: null, distWet: null, chorusWet: null, chorusLfo: null, chorusDelay: null, chorusDepth: null, delay: null, delayFb: null, delayWet: null, reverbWet: null, reverbConv: null };
input.connect(output);
if (forceAll || fx.distort > 0) {
var dist = ctx.createWaveShaper();
if (fx.distort > 0) dist.curve = makeDistCurve(Math.max(1, fx.distort));
var dW = ctx.createGain(); dW.gain.value = (fx.distort || 0) / 100;
input.connect(dist); dist.connect(dW); dW.connect(output);
refs.dist = dist; refs.distWet = dW;
}
if (forceAll || fx.chorus > 0) {
var cd = ctx.createDelay(0.1); cd.delayTime.value = 0.025;
var lfo = ctx.createOscillator(); lfo.frequency.value = 1.5;
var depth = ctx.createGain(); depth.gain.value = 0.008;
lfo.connect(depth); depth.connect(cd.delayTime); lfo.start();
var cW = ctx.createGain(); cW.gain.value = (fx.chorus || 0) / 100;
input.connect(cd); cd.connect(cW); cW.connect(output);
refs.chorusWet = cW; refs.chorusLfo = lfo; refs.chorusDelay = cd; refs.chorusDepth = depth;
}
if (forceAll || fx.delay > 0) {
var dl = ctx.createDelay(5); dl.delayTime.value = (fx.delayTime || 250) / 1000;
var fb = ctx.createGain(); fb.gain.value = 0.4;
var dlW = ctx.createGain(); dlW.gain.value = (fx.delay || 0) / 100;
input.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dlW); dlW.connect(output);
refs.delay = dl; refs.delayFb = fb; refs.delayWet = dlW;
}
if (forceAll || fx.reverb > 0) {
var conv = ctx.createConvolver(); conv.buffer = makeIR(ctx);
var rW = ctx.createGain(); rW.gain.value = (fx.reverb || 0) / 100;
input.connect(conv); conv.connect(rW); rW.connect(output);
refs.reverbWet = rW; refs.reverbConv = conv;
}
return refs;
}
function applyFxRefs(refs, fx, ctx) {
if (!refs || !ctx) return;
var now = ctx.currentTime;
if (refs.distWet) {
refs.distWet.gain.setTargetAtTime((fx.distort || 0) / 100, now, 0.03);
refs.dist.curve = fx.distort > 0 ? makeDistCurve(Math.max(1, fx.distort)) : null;
}
if (refs.chorusWet) refs.chorusWet.gain.setTargetAtTime((fx.chorus || 0) / 100, now, 0.03);
if (refs.delay) refs.delay.delayTime.setTargetAtTime((fx.delayTime || 250) / 1000, now, 0.03);
if (refs.delayWet) refs.delayWet.gain.setTargetAtTime((fx.delay || 0) / 100, now, 0.03);
if (refs.reverbWet) refs.reverbWet.gain.setTargetAtTime((fx.reverb || 0) / 100, now, 0.03);
}
function fxMissing(refs, fx) {
return (fx.distort > 0 && !refs.dist) || (fx.chorus > 0 && !refs.chorusWet) ||
(fx.delay > 0 && !refs.delay) || (fx.reverb > 0 && !refs.reverbWet);
}
function disconnectRefs(refs) {
if (!refs) return;
if (refs.chorusLfo) { try { refs.chorusLfo.stop(); } catch (e) {} }
['dist', 'distWet', 'chorusWet', 'chorusLfo', 'chorusDelay', 'chorusDepth', 'delay', 'delayFb', 'delayWet', 'reverbConv', 'reverbWet'].forEach(function (k) {
if (refs[k]) { try { refs[k].disconnect(); } catch (e) {} }
});
}
function trackedCutoff(base, midi) {
return Math.min(18000, base * Math.max(1, Math.pow(2, (midi - 60) / 12)));
}
function sustainFreq(p, midi) {
return trackedCutoff(p.filterFreq, midi === undefined ? 60 : midi);
}
function scheduleGateVoice(ctx, out, midi, when, gate, vel, p, onDone) {
var osc = ctx.createOscillator();
applyWaveTo(osc, ctx, p.waveform);
osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
osc.detune.value = p.detune || 0;
var flt = ctx.createBiquadFilter();
flt.type = 'lowpass'; flt.Q.value = p.filterQ;
var envAmt = p.filterEnv || 0;
var cut = trackedCutoff(p.filterFreq, midi);
if (envAmt > 0) {
flt.frequency.setValueAtTime(Math.min(18000, cut * (1 + envAmt * 2)), when);
flt.frequency.exponentialRampToValueAtTime(Math.max(40, cut), when + Math.max(0.05, p.attack * 4));
} else {
flt.frequency.setValueAtTime(cut, when);
}
var atk = Math.max(0.004, p.attack);
var g = Math.max(gate, atk + 0.01);
var rel = Math.max(0.02, p.release);
var peak = vel * 0.3;
var env = ctx.createGain();
env.gain.setValueAtTime(0, when);
env.gain.linearRampToValueAtTime(peak, when + atk);
env.gain.setValueAtTime(peak, when + g);
env.gain.exponentialRampToValueAtTime(0.0001, when + g + rel);
osc.connect(flt); flt.connect(env); env.connect(out);
osc.start(when); osc.stop(when + g + rel + 0.06);
osc.onended = function () {
try { osc.disconnect(); flt.disconnect(); env.disconnect(); } catch (e) {}
if (onDone) onDone();
};
return { osc: osc, env: env, flt: flt };
}
function killGateVoice(v, ctx) {
try {
var now = ctx.currentTime;
v.env.gain.cancelScheduledValues(now);
v.env.gain.setValueAtTime(Math.max(0.0001, v.env.gain.value), now);
v.env.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
v.osc.stop(now + 0.08);
} catch (e) {}
}
function loadState() {
try {
var raw = localStorage.getItem(STORE_KEY);
if (!raw) return null;
return JSON.parse(raw);
} catch (e) { return null; }
}
var saveTimer = null;
function saveState() { clearTimeout(saveTimer); saveTimer = setTimeout(doSaveState, 300); }
function doSaveState() {
try {
localStorage.setItem(STORE_KEY, JSON.stringify({
lang: state.lang, kbdVisible: state.kbdVisible,
synthWave: synth.params.waveform,
synthOctave: keyboard.baseOctave,
synthParams: {
attack: synth.params.attack, release: synth.params.release,
filterFreq: synth.params.filterFreq, filterQ: synth.params.filterQ,
filterEnv: synth.params.filterEnv, detune: synth.params.detune
},
synthFx: synth.fx,
kbdSource: kbdSource,
seqSample: sequencer.sampleMode || false,
smpRootNote: sampler.rootNote || null,
customWaves: customWaves,
seqWave: sequencer.waveform, seqOctave: sequencer.octave,
seqSteps: sequencer.steps, seqBpm: sequencer.bpm,
seqGrid: sequencer.grid, seqLoop: sequencer.loop,
smpWave: sampler.wave, smpSpeed: sampler.speed,
smpOctave: $('smpOctave') ? parseInt($('smpOctave').value) : 4,
smpFx: { gain: sampler.gain, reverb: sampler.reverb, delay: sampler.delay, delayTime: sampler.delayTime, distort: sampler.distort, chorus: sampler.chorus },
mix: {
bpm: mixer.masterBpm, fx: mixer.masterFx, loop: mixer.loop,
tracks: mixer.tracks.map(function (tr) {
return {
name: tr.name, fileName: tr.fileName, volume: tr.volume, pan: tr.pan,
mute: tr.mute, solo: tr.solo, fadeIn: tr.fadeIn, fadeOut: tr.fadeOut,
silenceBefore: tr.silenceBefore, silenceAfter: tr.silenceAfter,
speed: tr.speed, bpm: tr.bpm, fx: tr.fx
};
})
},
normalize: {
synth: $('synthNormalize') ? $('synthNormalize').checked : false,
seq: $('seqNormalize') ? $('seqNormalize').checked : false,
smp: $('smpNormalize') ? $('smpNormalize').checked : false,
mix: $('mixNormalize') ? $('mixNormalize').checked : false
}
}));
} catch (e) {}
}
function idbOpen() {
return new Promise(function (res, rej) {
var rq = indexedDB.open(IDB_NAME, 1);
rq.onupgradeneeded = function () { rq.result.createObjectStore('audio'); };
rq.onsuccess = function () { res(rq.result); };
rq.onerror = function () { rej(rq.error); };
});
}
function idbPut(key, val) {
idbOpen().then(function (db) {
var tx = db.transaction('audio', 'readwrite');
tx.objectStore('audio').put(val, key);
tx.oncomplete = function () { db.close(); };
tx.onabort = function () { db.close(); };
tx.onerror = function () { db.close(); };
}).catch(function () {});
}
function idbGet(key) {
return idbOpen().then(function (db) {
return new Promise(function (res, rej) {
var tx = db.transaction('audio', 'readonly');
var rq = tx.objectStore('audio').get(key);
rq.onsuccess = function () { res(rq.result); };
rq.onerror = function () { rej(rq.error); };
tx.oncomplete = function () { db.close(); };
tx.onabort = function () { db.close(); };
tx.onerror = function () { db.close(); };
});
});
}
function sectionOf(el) { return el ? el.closest('.section') : null; }
function sidebarOf(workspaceId) {
var w = $(workspaceId);
return w ? w.querySelector('.sidebar') : null;
}
function makeSection(labelKey) {
var s = document.createElement('div');
s.className = 'section';
var l = document.createElement('div');
l.className = 'section-label';
l.dataset.i18n = labelKey;
l.textContent = t(labelKey);
s.appendChild(l);
return s;
}
function fillOctaves(id, selected) {
var sel = $(id);
if (!sel) return;
sel.innerHTML = '';
for (var o = 0; o <= 7; o++) {
var op = document.createElement('option');
op.value = o; op.textContent = o;
if (o === selected) op.selected = true;
sel.appendChild(op);
}
}
function makeSelect(id, values, selected) {
var sel = document.createElement('select');
sel.className = 'select'; sel.id = id;
values.forEach(function (v) {
var o = document.createElement('option');
o.value = v; o.textContent = v;
if (String(v) === String(selected)) o.selected = true;
sel.appendChild(o);
});
return sel;
}
function makeParamRow(labelKey, id, min, max, step, value) {
var row = document.createElement('div');
row.className = 'param-row';
var lbl = document.createElement('span');
lbl.className = 'param-label';
if (labelKey) { lbl.dataset.i18n = labelKey; lbl.textContent = t(labelKey); }
else { lbl.textContent = id; }
var inp = document.createElement('input');
inp.type = 'range'; inp.className = 'slider'; inp.id = id;
inp.min = min; inp.max = max; inp.step = step; inp.value = value;
var val = document.createElement('span');
val.className = 'param-value'; val.id = id + 'Val';
row.appendChild(lbl); row.appendChild(inp); row.appendChild(val);
return { row: row, input: inp, val: val, label: lbl };
}
function orderSections(sidebar, sections) {
if (!sidebar) return;
var seen = [];
sections.forEach(function (s) {
if (s && seen.indexOf(s) < 0) { seen.push(s); sidebar.appendChild(s); }
});
}
function pruneSections(sidebar) {
if (!sidebar) return;
Array.prototype.slice.call(sidebar.querySelectorAll('.section')).forEach(function (s) {
if (!s.querySelector('input,select,button,.wave-select,.sampler-list,.upload-mini')) s.parentNode.removeChild(s);
});
}
function dropRow(id) {
var el = $(id);
if (!el) return;
var row = el.closest('.param-row');
if (row && row.parentNode) row.parentNode.removeChild(row);
else if (el.parentNode) el.parentNode.removeChild(el);
}
function normalizeUI() {
injectCss();
var footer = document.querySelector('.footer');
if (footer) footer.innerHTML = '<span>Black Piano Lab · v1.0</span>';
['seqStopBtn', 'mixStopBtn', 'smpClearAll', 'synthRecLabel', 'samplerRecLabel'].forEach(function (id) {
var synTools = document.querySelector('.synth-tools');
if (synTools) {
var stray = synTools.querySelector('.loop-btn');
if (stray && stray.parentNode) stray.parentNode.removeChild(stray);
}
var e = $(id); if (e && e.parentNode) e.parentNode.removeChild(e);
});
dropRow('volume');
dropRow('synBpm');
var synSide = sidebarOf('workspaceSynth');
pruneSections(synSide);
if (synSide && !$('synOctave')) {
var so = makeSection('octave');
so.appendChild(makeSelect('synOctave', [0, 1, 2, 3, 4, 5, 6, 7], keyboard.baseOctave));
synSide.appendChild(so);
}
orderSections(synSide, [
sectionOf($('waveSelectSynth')), sectionOf($('synOctave')), sectionOf($('filterFreq')),
sectionOf($('attack')), sectionOf($('detune')), sectionOf($('synFxGain')), sectionOf($('synthDlWav'))
]);
var seqSide = sidebarOf('workspaceSeq');
if (seqSide && !$('seqOctave')) {
var qo = makeSection('octave');
qo.appendChild(makeSelect('seqOctave', [0, 1, 2, 3, 4, 5, 6, 7], sequencer.octave));
seqSide.appendChild(qo);
}
fillOctaves('seqOctave', sequencer.octave);
fillOctaves('smpOctave', $('smpOctave') ? parseInt($('smpOctave').value) : 4);
fillOctaves('synOctave', keyboard.baseOctave);
var stepsSlider = $('seqSteps');
if (stepsSlider) {
stepsSlider.min = 1; stepsSlider.max = 64; stepsSlider.step = 1;
var srow = stepsSlider.closest('.param-row');
if (srow) {
var sl = srow.querySelector('.param-label');
if (sl) { sl.dataset.i18n = 'steps'; sl.textContent = t('steps'); }
}
var ssec = sectionOf(stepsSlider);
if (ssec) {
var slabel = ssec.querySelector('.section-label');
if (slabel) {
slabel.dataset.i18n = 'steps';
slabel.innerHTML = '<span data-i18n="steps">' + t('steps') + '</span> <span class="range-hint">1–64</span>';
}
}
}
var bpmSec = sectionOf($('seqBpm'));
if (bpmSec) {
var bl = bpmSec.querySelector('.section-label');
if (bl) { bl.dataset.i18n = 'tempo'; bl.textContent = t('tempo'); }
}
if (seqSide) {
var recSec = makeSection('record');
var recRow = document.createElement('div');
recRow.className = 'rec-row';
var recBtn = $('seqRecBtn');
if (!recBtn) { recBtn = document.createElement('button'); recBtn.id = 'seqRecBtn'; }
recBtn.className = 'rec-round';
recBtn.innerHTML = '<span class="rec-dot"></span>';
recBtn.title = t('record');
var status = $('seqRecStatus');
if (!status) { status = document.createElement('span'); status.id = 'seqRecStatus'; }
status.className = 'rec-status';
status.style.color = 'var(--text-secondary)';
status.style.fontStyle = 'normal';
status.style.fontSize = '12px';
recRow.appendChild(recBtn); recRow.appendChild(status);
recSec.appendChild(recRow);
seqSide.appendChild(recSec);
}
orderSections(seqSide, [
sectionOf($('seqOctave')), sectionOf($('seqSteps')), sectionOf($('seqBpm')),
sectionOf($('waveSelectSeq')), sectionOf($('seqGain')), sectionOf($('seqRecBtn')), sectionOf($('seqDlWav'))
]);
var grid = $('seqGrid');
if (grid && !$('seqProgress')) {
var pr = document.createElement('div');
pr.className = 'seq-progress'; pr.id = 'seqProgress';
var fill = document.createElement('div');
fill.className = 'seq-progress-fill'; fill.id = 'seqProgressFill';
pr.appendChild(fill);
grid.parentNode.insertBefore(pr, grid.nextSibling);
}
var under = document.querySelector('.seq-under');
if (under) {
['seqPlayBtn2', 'seqLoopBtn', 'seqClearBtn'].forEach(function (id) {
var e = $(id); if (e) under.appendChild(e);
});
}
var srBtn = $('synthRecBtn');
if (srBtn) { srBtn.className = 'rec-round'; srBtn.innerHTML = '<span class="rec-dot"></span>'; }
var spBtn = $('samplerRecBtn');
if (spBtn) { spBtn.className = 'rec-round'; spBtn.innerHTML = '<span class="rec-dot"></span>'; }
var selClear = $('smpSelClear');
if (selClear) { selClear.dataset.i18n = 'clearWave'; selClear.textContent = t('clearWave'); }
var mixSide = sidebarOf('workspaceMixer');
if (mixSide) {
var oldGainSec = sectionOf($('mixGain'));
var fxSec = makeSection('masterFx');
var defs = [
['gain', 'mixGain', 0, 200, 1, mixer.masterFx.gain],
['fxReverb', 'mixFxReverb', 0, 100, 1, mixer.masterFx.reverb],
['fxDelay', 'mixFxDelay', 0, 100, 1, mixer.masterFx.delay],
['fxDelayTime', 'mixFxDelayTime', 20, 1000, 10, mixer.masterFx.delayTime],
['fxDistort', 'mixFxDistort', 0, 100, 1, mixer.masterFx.distort],
['chorus', 'mixFxChorus', 0, 100, 1, mixer.masterFx.chorus]
];
defs.forEach(function (d) {
var old = $(d[1]);
if (old) { 
var orow = old.closest('.param-row');
if (orow && orow.parentNode) orow.parentNode.removeChild(orow);
}
var r = makeParamRow(d[0], d[1], d[2], d[3], d[4], d[5]);
r.val.textContent = d[1] === 'mixFxDelayTime' ? d[5] + ' ' + t('ms') : d[5] + '%';
fxSec.appendChild(r.row);
});
mixSide.appendChild(fxSec);
if (oldGainSec && oldGainSec.parentNode && !oldGainSec.querySelector('input,select,button')) {
oldGainSec.parentNode.removeChild(oldGainSec);
}
var mt = sectionOf($('mixBpm'));
if (mt) {
var ml = mt.querySelector('.section-label');
if (ml) { ml.dataset.i18n = 'masterTempo'; ml.textContent = t('masterTempo'); }
}
orderSections(mixSide, [sectionOf($('mixAddTrack')), mt, fxSec, sectionOf($('mixDlWav'))]);
pruneSections(mixSide);
}
var rack = $('mixTracks');
if (rack) { rack.classList.remove('mix-rack'); rack.classList.add('mix-tracks'); }
var mixPlayer = $('mixPlayBtn2') ? $('mixPlayBtn2').closest('.player') : null;
if (mixPlayer) {
['mixPlayBtn2', 'mixLoopBtn', 'mixTime'].forEach(function (id) {
var e = $(id); if (e) mixPlayer.appendChild(e);
});
}
enhanceLayout();
}
var synth = {
_vid: 0, ctx: null, master: null, fxIn: null, recTap: null, analyser: null, compressor: null,
fxRefs: null, limiter: null, _wantRunning: false, _outConnected: false, _idleSuspended: false,
voices: new Map(), _tails: [],
params: { waveform: 'piano', attack: 0.01, release: 0.3, filterFreq: 4000, filterQ: 1, filterEnv: 0, detune: 0, volume: MASTER_LEVEL },
fx: { gain: 100, reverb: 0, delay: 0, delayTime: 250, distort: 0, chorus: 0 },
init: function () {
if (this.ctx) return;
var AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
this.ctx = new AC();
var ctx = this.ctx;
var self = this;
ctx.onstatechange = function () {
if (ctx.state === 'running') { self._idleSuspended = false; return; }
if (self._idleSuspended) return;
if (self._wantRunning && (ctx.state === 'interrupted' || ctx.state === 'suspended') && document.visibilityState === 'visible') {
try { ctx.resume(); } catch (e) {}
}
};
document.addEventListener('visibilitychange', function () {
if (document.visibilityState !== 'visible') return;
if (!self.ctx || self._idleSuspended) return;
if (self._wantRunning && (self.ctx.state === 'suspended' || self.ctx.state === 'interrupted')) {
try { self.ctx.resume(); } catch (e) {}
}
});
this.compressor = makeCompressor(ctx);
this.master = ctx.createGain();
this.master.gain.value = this.params.volume;
this.analyser = ctx.createAnalyser();
this.analyser.fftSize = 2048; this.analyser.smoothingTimeConstant = 0.8;
this.fxIn = ctx.createGain(); this.fxIn.gain.value = this.fx.gain / 100;
this.recTap = ctx.createGain(); this.recTap.gain.value = 1;
this.master.connect(this.fxIn);
this.fxRefs = fxNodes(ctx, this.fxIn, this.recTap, this.fx, false);
this.recTap.connect(this.compressor);
this.limiter = makeLimiter(ctx);
this.compressor.connect(this.limiter);
this.limiter.connect(this.analyser);
},
_ensureOutput: function () {
if (!this._outConnected && this.analyser) {
this.analyser.connect(this.ctx.destination);
this._outConnected = true;
}
},
_disarmOutput: function () {
if (this._outConnected && this.analyser) {
try { this.analyser.disconnect(this.ctx.destination); } catch (e) {}
this._outConnected = false;
}
},
resume: function () {
if (!this.ctx) this.init();
this._wantRunning = true;
this._idleSuspended = false;
this._ensureOutput();
if (this.ctx && (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')) {
try { this.ctx.resume(); } catch (e) {}
}
scheduleIdleSuspend();
},
rebuildFx: function () {
if (!this.ctx) return;
if (!fxNeedsRebuild(this.fxRefs, this.fx)) return;
var old = this.fxRefs;
this.fxRefs = fxNodes(this.ctx, this.fxIn, this.recTap, this.fx, false);
disconnectRefs(old);
},
noteOn: function (note, vel) {
this.resume();
if (!this.ctx) return -1;
if (this.voices.size >= 16) this.killVoice(this.voices.keys().next().value, 0.05);
var id = note + ':' + (++this._vid);
var self = this;
try {
var t0 = this.ctx.currentTime;
var osc = this.ctx.createOscillator();
applyWaveTo(osc, this.ctx, this.params.waveform);
osc.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
osc.detune.value = this.params.detune || 0;
var flt = this.ctx.createBiquadFilter();
flt.type = 'lowpass'; flt.Q.value = this.params.filterQ;
var envAmt = this.params.filterEnv || 0;
var cut = trackedCutoff(this.params.filterFreq, note);
if (envAmt > 0) {
flt.frequency.setValueAtTime(Math.min(18000, cut * (1 + envAmt * 2)), t0);
flt.frequency.exponentialRampToValueAtTime(Math.max(40, cut), t0 + Math.max(0.05, this.params.attack * 4));
} else {
flt.frequency.setValueAtTime(cut, t0);
}
var atk = Math.max(0.004, this.params.attack);
var env = this.ctx.createGain();
env.gain.setValueAtTime(0, t0);
env.gain.linearRampToValueAtTime((vel || 1) * 0.3, t0 + atk);
osc.connect(flt); flt.connect(env); env.connect(this.master);
osc.start(t0);
var rec = { osc: osc, flt: flt, env: env, note: note, started: t0 };
osc.onended = function () {
try { osc.disconnect(); flt.disconnect(); env.disconnect(); } catch (e) {}
var i = self._tails.indexOf(rec);
if (i >= 0) self._tails.splice(i, 1);
scheduleIdleSuspend();
};
this.voices.set(id, rec);
} catch (e) { return -1; }
updVoiceCount();
return id;
},
killVoice: function (id, rel) {
var v = this.voices.get(id);
if (!v) return;
this.voices.delete(id);
try {
var t0 = this.ctx.currentTime, r = Math.max(0.015, rel !== undefined ? rel : this.params.release);
v.env.gain.cancelScheduledValues(t0);
v.env.gain.setValueAtTime(Math.max(0.0001, v.env.gain.value), t0);
v.env.gain.exponentialRampToValueAtTime(0.0001, t0 + r);
v.osc.stop(t0 + r + 0.05);
this._tails.push(v);
if (this._tails.length > 24) {
var old = this._tails.shift();
try { old.osc.stop(); } catch (e) {}
}
} catch (e) {}
updVoiceCount();
},
noteOff: function (id) {
if (id === undefined || id === null || id === -1) return;
this.killVoice(id);
},
allOff: function () {
var ids = [];
this.voices.forEach(function (v, k) { ids.push(k); });
for (var i = 0; i < ids.length; i++) this.killVoice(ids[i]);
scheduleIdleSuspend();
},
setParam: function (name, val) {
this.params[name] = val;
if (!this.ctx) return;
var now = this.ctx.currentTime;
if (name === 'volume' && this.master) this.master.gain.setTargetAtTime(val, now, 0.02);
if (name === 'filterFreq' || name === 'filterQ' || name === 'filterEnv') {
this.voices.forEach(function (v) {
try { 
if (name === 'filterQ') v.flt.Q.setTargetAtTime(val, now, 0.02);
else v.flt.frequency.setTargetAtTime(sustainFreq(synth.params, v.note), now, 0.03);
} catch (e) {}
});
}
if (name === 'detune') this.voices.forEach(function (v) { try { v.osc.detune.setTargetAtTime(val, now, 0.02); } catch (e) {} });
},
setFx: function (name, val) {
this.fx[name] = val;
if (!this.ctx) return;
this.rebuildFx();
var now = this.ctx.currentTime;
if (name === 'gain' && this.fxIn) this.fxIn.gain.setTargetAtTime(Math.max(0, val) / 100, now, 0.03);
if (name === 'delayTime' && this.fxRefs.delay) this.fxRefs.delay.delayTime.setTargetAtTime(val / 1000, now, 0.03);
if (name === 'reverb' && this.fxRefs.reverbWet) this.fxRefs.reverbWet.gain.setTargetAtTime(val / 100, now, 0.03);
if (name === 'delay' && this.fxRefs.delayWet) this.fxRefs.delayWet.gain.setTargetAtTime(val / 100, now, 0.03);
if (name === 'chorus' && this.fxRefs.chorusWet) this.fxRefs.chorusWet.gain.setTargetAtTime(val / 100, now, 0.03);
if (name === 'distort') {
if (this.fxRefs.distWet) this.fxRefs.distWet.gain.setTargetAtTime(val / 100, now, 0.03);
if (this.fxRefs.dist) this.fxRefs.dist.curve = val > 0 ? makeDistCurve(Math.max(1, val)) : null;
}
}
};
var keyboard = {
el: null, baseOctave: 4, keys: new Map(), ids: new Map(),
baseNote: function () { return (this.baseOctave + 1) * 12; },
build: function () {
this.el = $('keyboard');
if (!this.el) return;
this.el.innerHTML = ''; this.keys.clear();
var blackSet = [1, 3, 6, 8, 10], base = this.baseNote();
var whiteCount = 0, whiteW = 100 / 11, blackW = 5.6;
for (var i = 0; i < 18; i++) {
var nio = i % 12, oct = Math.floor(i / 12);
var isBlack = blackSet.indexOf(nio) >= 0;
var midi = base + oct * 12 + nio;
var key = document.createElement('div');
key.dataset.note = midi;
if (isBlack) {
key.className = 'key key-black';
key.style.left = (whiteCount * whiteW - blackW / 2) + '%';
} else {
key.className = 'key key-white';
whiteCount++;
}
this.el.appendChild(key);
this.keys.set(midi, key);
}
updOctaveDisplay();
},
press: function (note) {
if (this.ids.has(note)) this.release(note);
var k = this.keys.get(note); if (k) k.classList.add('active');
var id = synth.noteOn(note);
if (id !== -1) this.ids.set(note, id);
},
release: function (note) {
var k = this.keys.get(note); if (k) k.classList.remove('active');
var id = this.ids.get(note);
if (id !== undefined) { synth.noteOff(id); this.ids.delete(note); }
},
clearPressed: function () {
this.ids.clear();
if (!this.el) return;
this.el.querySelectorAll('.key.active').forEach(function (k) { k.classList.remove('active'); });
},
setOctave: function (d) {
synth.allOff(); this.clearPressed();
this.baseOctave = Math.max(0, Math.min(7, this.baseOctave + d));
this.build();
if ($('synOctave')) $('synOctave').value = this.baseOctave;
saveState();
}
};
var kbdSource = 'synth';
(function () {
var pOrig = keyboard.press, rOrig = keyboard.release;
keyboard.press = function (note) { 
if (kbdSource === 'sampler' && sampler.currentBuffer) {
if (this.ids.has(note)) return;
var k = this.keys.get(note); if (k) k.classList.add('active');
this.ids.set(note, note);
sampler.voiceOn(note);
return;
} 
pOrig.call(this, note);
};
keyboard.release = function (note) {
if (kbdSource === 'sampler' && this.ids.get(note) === note) {
var k = this.keys.get(note); if (k) k.classList.remove('active');
this.ids.delete(note);
sampler.voiceOff(note);
return;
}
rOrig.call(this, note);
};
})();
var visual = {
canvas: null, ctx: null, data: null, fData: null, w: 0, h: 0,
waveCache: null, waveCacheCtx: null, cacheKey: null, _drawKey: null,
init: function () {
this.canvas = $('waveCanvas');
if (!this.canvas) return;
this.ctx = this.canvas.getContext('2d');
this.data = new Uint8Array(2048);
this.fData = new Float32Array(2048);
this.resize();
var self = this;
window.addEventListener('resize', function () { self.resize(); });
if (window.ResizeObserver) new ResizeObserver(function () { self.resize(); }).observe(this.canvas.parentElement);
requestAnimationFrame(function loop() { self.draw(); requestAnimationFrame(loop); });
},
resize: function () {
if (!this.canvas) return;
var rect = this.canvas.parentElement.getBoundingClientRect();
if (rect.width < 2 || rect.height < 2) return;
var dpr = Math.min(2, window.devicePixelRatio || 1);
this.canvas.width = Math.max(1, rect.width) * dpr;
this.canvas.height = Math.max(1, rect.height) * dpr;
this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
this.w = rect.width; this.h = rect.height;
this.cacheKey = null; this._drawKey = null;
},
invalidateCache: function () { this.cacheKey = null; this._drawKey = null; },
buildWaveCache: function () {
if (!synthRec.buffer || !this.w || !this.h) return;
var key = synthRec.buffer.length + ':' + synthRec.viewStart + ':' + synthRec.viewEnd + ':' + this.w + ':' + this.h;
if (this.cacheKey === key && this.waveCache) return;
if (!this.waveCache || this.waveCache.width !== this.canvas.width || this.waveCache.height !== this.canvas.height) {
this.waveCache = document.createElement('canvas');
this.waveCache.width = this.canvas.width;
this.waveCache.height = this.canvas.height;
this.waveCacheCtx = this.waveCache.getContext('2d');
}
var dpr = Math.min(2, window.devicePixelRatio || 1);
var c = this.waveCacheCtx;
c.setTransform(dpr, 0, 0, dpr, 0, 0);
c.clearRect(0, 0, this.w, this.h);
var d = synthRec.buffer.getChannelData(0);
var vs = synthRec.viewStart || 0, ve = synthRec.viewEnd || 1;
var totalLen = d.length;
var startIdx = Math.floor(vs * totalLen), endIdx = Math.floor(ve * totalLen);
var step = Math.max(1, Math.ceil(Math.max(1, endIdx - startIdx) / this.w));
c.strokeStyle = 'rgba(212,165,116,0.55)'; c.lineWidth = 1; c.beginPath();
for (var x = 0; x < this.w; x++) {
var idx = startIdx + x * step;
if (idx >= totalLen) break;
var mn = 1, mx = -1;
var endJ = Math.min(step, totalLen - idx);
for (var j = 0; j < endJ; j++) { var v = d[idx + j]; if (v < mn) mn = v; if (v > mx) mx = v; }
c.moveTo(x, ((1 + mn) / 2) * this.h);
c.lineTo(x, Math.max(((1 + mx) / 2) * this.h, ((1 + mn) / 2) * this.h + 1));
}
c.stroke();
this.cacheKey = key;
},
draw: function () {
if (!this.w || !this.h) return;
if (document.hidden) return;
if ($('workspaceSynth') && $('workspaceSynth').classList.contains('hidden')) return;
var live = !synthRec.buffer && synth.analyser && (synth.voices.size > 0 || synth._tails.length > 0);
var mode = synthRec.buffer ? 'wave' : (live ? 'live' : 'idle');
var pos = synthRec.buffer ? Math.floor(synthRec.position() * 30) : -1;
var key = mode + '|' + this.w + '|' + this.h + '|' + synthRec.viewStart + '|' + synthRec.viewEnd + '|' + synthRec.selStart + '|' + synthRec.selEnd + '|' + pos + '|' + (synthRec.buffer ? synthRec.buffer.length : 0);
if (mode !== 'live' && key === this._drawKey) return;
this._drawKey = key;
var c = this.ctx;
c.clearRect(0, 0, this.w, this.h);
if (synthRec.buffer) {
this.buildWaveCache();
if (this.waveCache) {
c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
c.drawImage(this.waveCache, 0, 0); c.restore();
}
if (synthRec.selStart >= 0 && synthRec.selEnd > synthRec.selStart) {
var sv = synthRec.viewStart || 0, se = synthRec.viewEnd || 1;
var sx1 = ((synthRec.selStart - sv) / (se - sv)) * this.w;
var sx2 = ((synthRec.selEnd - sv) / (se - sv)) * this.w;
c.fillStyle = 'rgba(212,165,116,0.16)';
c.fillRect(Math.min(sx1, sx2), 0, Math.abs(sx2 - sx1), this.h);
}
} else if (live) {
synth.analyser.getFloatTimeDomainData(this.fData);
var trigger = 0;
for (var zi = 1; zi < this.fData.length / 2; zi++) {
if (this.fData[zi - 1] <= 0 && this.fData[zi] > 0) { trigger = zi; break; }
}
var drawLen = Math.floor(this.fData.length / 2);
var sw = this.w / drawLen;
c.save();
c.shadowBlur = 12; c.shadowColor = 'rgba(212,165,116,0.7)';
c.strokeStyle = '#d4a574'; c.lineWidth = 2; c.beginPath();
for (var zj = 0; zj < drawLen; zj++) {
var y = (0.5 - this.fData[trigger + zj] * 0.45) * this.h;
if (zj === 0) c.moveTo(0, y); else c.lineTo(zj * sw, y);
}
c.stroke(); c.restore();
} else {
c.strokeStyle = 'rgba(212,165,116,0.3)'; c.lineWidth = 1.5;
c.beginPath(); c.moveTo(0, this.h / 2); c.lineTo(this.w, this.h / 2); c.stroke();
}
if (synthRec.buffer && synthRec.duration > 0) {
var p = synthRec.position() / synthRec.duration;
var vs2 = synthRec.viewStart || 0, ve2 = synthRec.viewEnd || 1;
if (p >= vs2 && p <= ve2) {
var px = ((p - vs2) / (ve2 - vs2)) * this.w;
c.strokeStyle = '#e8c88c'; c.lineWidth = 1.5;
c.beginPath(); c.moveTo(px, 0); c.lineTo(px, this.h); c.stroke();
c.fillStyle = '#e8c88c';
c.beginPath(); c.moveTo(px - 4, 0); c.lineTo(px + 4, 0); c.lineTo(px, 6); c.fill();
}
}
var peakEl = $('peakDb');
if (peakEl) {
var db = -Infinity;
if (live && synth.analyser) {
var pk = 0;
for (var pi = 0; pi < this.fData.length; pi++) { var av = Math.abs(this.fData[pi]); if (av > pk) pk = av; }
db = pk > 1e-6 ? 20 * Math.log10(pk) : -Infinity;
}
peakEl.textContent = isFinite(db) ? db.toFixed(1) + ' dB' : '-\u221E dB';
peakEl.style.color = db > -1 ? 'var(--danger-bright)' : db > -6 ? 'var(--accent)' : 'var(--text-muted)';
}
}
};
var synthRec = {
buffer: null, url: null, audio: null, duration: 0,
selStart: -1, selEnd: -1,
recording: false, _capture: null, 
undoBuffer: null, loop: false, viewStart: 0, viewEnd: 1,
init: function () {
this.audio = new Audio(); this.audio.preload = 'auto';
var self = this;
this.audio.addEventListener('timeupdate', function () { updSynthPlayer(); });
this.audio.addEventListener('ended', function () {
if (self.loop) { self.audio.currentTime = 0; self.audio.play().catch(function () {}); }
updSynthPlayer();
});
this.audio.addEventListener('loadedmetadata', function () {
self.duration = self.audio.duration || (self.buffer ? self.buffer.duration : 0);
updSynthPlayer();
});
},
position: function () { return this.audio ? (this.audio.currentTime || 0) : 0; },
toggleRecord: function () {
if (this.recording) { this.stopCapture(); return; }
synth.resume();
if (!synth.ctx || !synth.recTap) return;
if (this.audio && !this.audio.paused) { try { this.audio.pause(); } catch (e) {} }
this.clear();
this._capture = createRawCapture(synth.recTap, 2);
this.recording = true;
if ($('synthRecBtn')) $('synthRecBtn').classList.add('on');
},
stopCapture: function () {
this.recording = false;
if ($('synthRecBtn')) $('synthRecBtn').classList.remove('on');
var buf = null;
if (this._capture) { buf = this._capture.stop(); this._capture = null; }
scheduleIdleSuspend();
if (!buf) return;
buf = trimBuffer(buf);
this.buffer = buf; this.duration = buf.duration;
this.selStart = -1; this.selEnd = -1;
visual.invalidateCache();
if (this.url) URL.revokeObjectURL(this.url);
this.url = URL.createObjectURL(wavBlobSafe(buf));
this.audio.src = this.url;
['synthPlayBtn', 'synthSeek', 'synthDlWav', 'synthDlMp3'].forEach(function (id) { if ($(id)) $(id).disabled = false; });
updSynthPlayer(); updSynthSelInfo();
},
togglePlay: function () {
if (!this.buffer) return;
if (this.audio.paused) this.audio.play().catch(function () {});
else this.audio.pause();
updSynthPlayer();
},
seek: function (frac) {
if (!this.buffer) return;
this.audio.currentTime = frac * this.duration;
updSynthPlayer();
},
stopPlayback: function () { if (this.audio && !this.audio.paused) { try { this.audio.pause(); } catch (e) {} } },
clear: function () {
this.stopPlayback();
this.buffer = null; this.duration = 0;
this.selStart = -1; this.selEnd = -1; this.undoBuffer = null;
this.viewStart = 0; this.viewEnd = 1;
if (this.url) { URL.revokeObjectURL(this.url); this.url = null; }
if (this.audio) this.audio.removeAttribute('src');
visual.invalidateCache();
['synthPlayBtn', 'synthSeek', 'synthDlWav', 'synthDlMp3'].forEach(function (id) { if ($(id)) $(id).disabled = true; });
updSynthPlayer(); updSynthSelInfo();
},
deleteSelection: function () {
if (!this.buffer || this.selStart < 0 || this.selEnd <= this.selStart) return;
synth.init();
if (!synth.ctx) return;
var start = Math.floor(this.selStart * this.buffer.length);
var end = Math.floor(this.selEnd * this.buffer.length);
if (end <= start) return;
var newLen = this.buffer.length - (end - start);
if (newLen < 64) return;
this.undoBuffer = this.buffer;
var nb = synth.ctx.createBuffer(this.buffer.numberOfChannels, newLen, this.buffer.sampleRate);
for (var ch = 0; ch < this.buffer.numberOfChannels; ch++) {
var od = this.buffer.getChannelData(ch), nd = nb.getChannelData(ch);
nd.set(od.subarray(0, start), 0);
nd.set(od.subarray(end), start);
}
this.buffer = nb;
if (this.url) URL.revokeObjectURL(this.url);
this.url = URL.createObjectURL(wavBlobSafe(nb));
this.audio.src = this.url;
this.duration = nb.duration;
this.selStart = -1; this.selEnd = -1;
this.viewStart = 0; this.viewEnd = 1;
visual.invalidateCache();
updSynthPlayer(); updSynthSelInfo();
},
undo: function () {
if (!this.undoBuffer) return;
this.buffer = this.undoBuffer; this.undoBuffer = null;
if (this.url) URL.revokeObjectURL(this.url);
this.url = URL.createObjectURL(wavBlobSafe(this.buffer));
this.audio.src = this.url;
this.duration = this.buffer.duration;
this.selStart = -1; this.selEnd = -1;
visual.invalidateCache();
updSynthPlayer(); updSynthSelInfo();
},
zoomAt: function (fraction, factor) {
if (!this.buffer) return;
var span = this.viewEnd - this.viewStart;
var newSpan = Math.max(0.01, Math.min(1, span / factor));
var globalX = this.viewStart + fraction * span;
var newStart = globalX - fraction * newSpan, newEnd = newStart + newSpan;
if (newStart < 0) { newStart = 0; newEnd = newSpan; }
if (newEnd > 1) { newEnd = 1; newStart = 1 - newSpan; }
this.viewStart = newStart; this.viewEnd = newEnd;
visual.invalidateCache();
}
};
function updSynthPlayer() {
var seek = $('synthSeek'), time = $('synthTime'), btn = $('synthPlayBtn');
if (!seek || !time || !btn) return;
var pos = synthRec.position(), dur = synthRec.duration || 0;
if (dur > 0 && document.activeElement !== seek) seek.value = Math.round(pos / dur * 1000);
time.textContent = fmtTime(pos) + ' / ' + fmtTime(dur);
btn.innerHTML = synthRec.audio && !synthRec.audio.paused
? '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>'
: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
}
function updSynthSelInfo() {
var el = $('synthSelInfo');
if (!el) return;
if (synthRec.selStart >= 0 && synthRec.selEnd > synthRec.selStart && synthRec.buffer) {
var d = synthRec.buffer.duration;
el.textContent = t('selFrom') + ' ' + (synthRec.selStart * d).toFixed(2) + 's ' +
t('selTo') + ' ' + (synthRec.selEnd * d).toFixed(2) + 's';
} else el.textContent = '';
}
var sequencer = {
steps: 16, notes: 13, grid: null, playing: false, loop: true, currentStep: 0, timer: null, bpm: 120,
waveform: 'piano', octave: 4, sampleMode: false, voices: [], rendering: false,
nextNoteTime: 0, lookahead: 0.1,
init: function () {
this.grid = [];
for (var n = 0; n < this.notes; n++) this.grid.push(new Array(64).fill(false));
this.buildUI();
},
baseNote: function () { return (this.octave + 1) * 12; },
params: function () {
var p = {};
for (var k in synth.params) p[k] = synth.params[k];
p.waveform = this.waveform;
return p;
},
buildUI: function () {
var el = $('seqGrid');
if (!el) return;
el.innerHTML = '';
var names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'C'];
for (var n = this.notes - 1; n >= 0; n--) {
var row = document.createElement('div');
row.className = 'seq-row';
var label = document.createElement('span');
label.className = 'seq-row-label';
label.textContent = names[n % 12];
row.appendChild(label);
for (var s = 0; s < this.steps; s++) {
(function (nn, ss) {
var cell = document.createElement('div');
cell.className = 'seq-cell' + (sequencer.grid[nn][ss] ? ' active' : '');
cell.dataset.note = nn; cell.dataset.step = ss;
cell.addEventListener('pointerdown', function (e) {
e.preventDefault();
try { cell.releasePointerCapture(e.pointerId); } catch (x) {}
var on2 = e.button !== 2;
sequencer.grid[nn][ss] = on2;
cell.classList.toggle('active', on2);
invalidateSeqTake(); saveState();
});
cell.addEventListener('pointerenter', function (e) {
if (e.buttons & 2) { sequencer.grid[nn][ss] = false; cell.classList.remove('active'); invalidateSeqTake(); saveState(); }
else if (e.buttons & 1) { sequencer.grid[nn][ss] = true; cell.classList.add('active'); invalidateSeqTake(); saveState(); }
});
cell.addEventListener('contextmenu', function (e) { e.preventDefault(); });
row.appendChild(cell);
})(n, s);
}
el.appendChild(row);
}
},
setSteps: function (n) {
this.steps = Math.max(1, Math.min(64, n));
if (this.currentStep >= this.steps) this.currentStep = 0;
this.buildUI(); invalidateSeqTake();
},
setLoop: function (v) { this.loop = v; if ($('seqLoopBtn')) $('seqLoopBtn').classList.toggle('active', v); },
toggle: function () { if (this.playing) this.pause(); else this.play(); },
play: function () {
if (this.playing) return;
synth.resume();
if (!synth.ctx) return;
this.playing = true;
this.nextNoteTime = synth.ctx.currentTime + 0.05;
updSeqButtons();
if (this.timer) clearInterval(this.timer);
var self = this;
this.timer = setInterval(function () { self.scheduler(); }, 25);
},
scheduler: function () {
if (!this.playing || !synth.ctx) return;
if (this.nextNoteTime < synth.ctx.currentTime - 0.25) this.nextNoteTime = synth.ctx.currentTime + 0.05;
var stepDur = (60 / this.bpm) / 4;
while (this.nextNoteTime < synth.ctx.currentTime + this.lookahead) {
this.scheduleStep(this.currentStep, this.nextNoteTime, stepDur);
this.nextNoteTime += stepDur;
this.currentStep++;
if (this.currentStep >= this.steps) {
if (this.loop) this.currentStep = 0;
else {
var endDelay = Math.max(0, (this.nextNoteTime - synth.ctx.currentTime + (this.params().release || 0.3)) * 1000);
var self = this;
clearInterval(this.timer); this.timer = null;
setTimeout(function () { self.stop(); }, endDelay);
return;
}
}
}
},
scheduleStep: function (step, when, stepDur) {
var p = this.params(), self = this;
for (var n = 0; n < this.notes; n++) {
if (this.grid[n][step]) {
(function (nn) {
if (self.sampleMode) {
if (!sampler.chain) sampler.buildChain();
sampler.playAtCtx(synth.ctx, when, self.baseNote() + nn, sampler.chain.input);
} else {
var h = scheduleGateVoice(synth.ctx, synth.master, self.baseNote() + nn, when, stepDur * 0.85, 0.8, p, function () {
var i = self.voices.indexOf(h);
if (i >= 0) self.voices.splice(i, 1);
scheduleIdleSuspend();
});
self.voices.push(h);
}
})(n);
}
}
var delayMs = Math.max(0, (when - synth.ctx.currentTime) * 1000);
setTimeout(function () {
if (!self.playing) return;
clearPlayingCells();
for (var n2 = 0; n2 < self.notes; n2++) {
var cell = document.querySelector('.seq-cell[data-note="' + n2 + '"][data-step="' + step + '"]');
if (cell) {
cell.classList.add('cur');
if (self.grid[n2][step]) cell.classList.add('playing');
}
}
if ($('seqStepIndicator')) $('seqStepIndicator').textContent = (step + 1) + ' / ' + self.steps;
if ($('seqProgressFill')) $('seqProgressFill').style.width = ((step + 1) / self.steps * 100) + '%';
}, delayMs);
},
killVoices: function () {
var vs = this.voices.slice();
this.voices = [];
for (var i = 0; i < vs.length; i++) killGateVoice(vs[i], synth.ctx);
},
pause: function () {
this.playing = false;
if (this.timer) { clearInterval(this.timer); this.timer = null; }
this.killVoices();
clearPlayingCells(); updSeqButtons();
scheduleIdleSuspend();
},
stop: function () {
this.playing = false;
if (this.timer) { clearInterval(this.timer); this.timer = null; }
this.currentStep = 0;
this.killVoices(); clearPlayingCells();
if ($('seqStepIndicator')) $('seqStepIndicator').textContent = '○';
if ($('seqProgressFill')) $('seqProgressFill').style.width = '0%';
updSeqButtons();
scheduleIdleSuspend();
},
clear: function () {
this.stop();
for (var n = 0; n < this.notes; n++) this.grid[n].fill(false);
this.buildUI(); invalidateSeqTake();
},
hasNotes: function () {
for (var n = 0; n < this.notes; n++) for (var s = 0; s < this.steps; s++) if (this.grid[n][s]) return true;
return false;
},
renderToBuffer: function () {
var stepDur = (60 / this.bpm) / 4;
var fx = synth.fx, p = this.params();
var tail = p.release + 0.1;
if (fx.reverb > 0) tail += 2;
if (fx.delay > 0) tail += Math.min(3, (fx.delayTime / 1000) * 4);
var sr = 44100;
var ctx = new OfflineAudioContext(2, Math.ceil((this.steps * stepDur + tail) * sr), sr);
var master = ctx.createGain(); master.gain.value = synth.params.volume;
var fxIn = ctx.createGain(); fxIn.gain.value = fx.gain / 100;
var out = ctx.createGain(); out.gain.value = 1;
master.connect(fxIn);
fxNodes(ctx, fxIn, out, fx, true);
out.connect(ctx.destination);
var base = this.baseNote();
for (var s = 0; s < this.steps; s++) {
for (var n = 0; n < this.notes; n++) {
if (this.grid[n][s]) {
if (this.sampleMode) {
if (!sampler.chain) sampler.buildChain();
sampler.playAtCtx(ctx, s * stepDur, base + n, fxIn);
} else {
scheduleGateVoice(ctx, master, base + n, s * stepDur, stepDur * 0.85, 0.8, p);
}
}
}
}
return ctx.startRendering();
}
};
function clearPlayingCells() {
document.querySelectorAll('.seq-cell.playing,.seq-cell.cur').forEach(function (c) {
c.classList.remove('playing'); c.classList.remove('cur');
});
}
function updSeqButtons() {
var html = sequencer.playing
? '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>'
: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
var b2 = $('seqPlayBtn2');
if (b2) { b2.innerHTML = html; b2.title = sequencer.playing ? t('pause') : t('play'); }
var b1 = $('seqPlayBtn');
if (b1) b1.textContent = sequencer.playing ? t('pause') : t('play');
}
var seqRec = { buffer: null };
function invalidateSeqTake() {
seqRec.buffer = null;
var st = $('seqRecStatus');
if (st && !sequencer.rendering) st.textContent = '';
}
function recordSeqTake() {
if (sequencer.rendering) return;
var status = $('seqRecStatus'), btn = $('seqRecBtn');
if (!sequencer.hasNotes()) { if (status) status.textContent = t('noNotes'); return; }
sequencer.rendering = true;
if (btn) btn.classList.add('on');
if (status) status.textContent = t('rendering');
sequencer.renderToBuffer().then(function (buf) {
seqRec.buffer = buf;
sequencer.rendering = false;
if (btn) btn.classList.remove('on');
if (status) status.textContent = t('fileRecorded');
}).catch(function () {
sequencer.rendering = false;
if (btn) btn.classList.remove('on');
if (status) status.textContent = '';
});
}
function ensureSeqBuffer() {
if (seqRec.buffer) return Promise.resolve(seqRec.buffer);
if (!sequencer.hasNotes()) return Promise.reject(new Error(t('noNotes')));
return sequencer.renderToBuffer().then(function (b) { seqRec.buffer = b; return b; });
}
var sampler = {
samples: [], current: null, currentBuffer: null, history: [],
source: null, playing: false, loop: false,
startTime: 0, offset: 0, chain: null,
recording: false, _capture: null, _micStream: null, _micSrc: null,
viewStart: 0, viewEnd: 1,
selStart: -1, selEnd: -1, selDragging: false, selMoved: false,
wave: 'piano', speed: 100,
gain: 100, reverb: 0, delay: 0, delayTime: 250, distort: 0, chorus: 0,
effectSnapshot: null, needsSnapshot: true,
init: function () {
var self = this;
setInterval(function () {
if (document.hidden) return;
if (!self.currentBuffer) return;
var pos = self.position(), dur = self.currentBuffer.duration;
var seek = $('samplerSeek');
if (seek && dur > 0 && document.activeElement !== seek) seek.value = Math.round(pos / dur * 1000);
if ($('samplerTime')) $('samplerTime').textContent = fmtTime(pos) + ' / ' + fmtTime(dur);
if (self.playing) self.drawWaveform();
}, 80);
},
fxObj: function () {
return { gain: this.gain, reverb: this.reverb, delay: this.delay, delayTime: this.delayTime, distort: this.distort, chorus: this.chorus };
},
position: function () {
if (!this.currentBuffer) return 0;
if (this.playing && synth.ctx) {
var p = (synth.ctx.currentTime - this.startTime) * (this.speed / 100);
if (this.loop) p = p % this.currentBuffer.duration;
return Math.max(0, Math.min(this.currentBuffer.duration, p));
}
return this.offset;
},
genName: function () {
var d = new Date();
function p(v) { return (v < 10 ? '0' : '') + v; }
return 'rec-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
},
addSample: function (blob, name, buffer) {
this.samples.push({ blob: blob, url: URL.createObjectURL(blob), name: name, buffer: buffer || null });
this.renderList(); this.loadSample(this.samples.length - 1);
this.saveSession();
},
deleteSample: function (idx) {
if (idx < 0 || idx >= this.samples.length) return;
var wasCurrent = this.samples[idx] === this.current;
URL.revokeObjectURL(this.samples[idx].url);
this.samples.splice(idx, 1);
if (wasCurrent) { this.clearWave(); if (this.samples.length > 0) this.loadSample(0); }
this.renderList(); this.saveSession();
},
loadSample: function (idx) {
var s = this.samples[idx]; if (!s) return;
this.stop(); this.current = s; this.currentBuffer = s.buffer; this.offset = 0;
this.viewStart = 0; this.viewEnd = 1; this.selStart = -1; this.selEnd = -1;
if ($('samplerInfo')) $('samplerInfo').textContent = s.name;
['samplerPlayBtn', 'samplerSeek', 'smpDlWav', 'smpDlMp3'].forEach(function (id) { if ($(id)) $(id).disabled = false; });
this.highlightItem(idx);
var self = this;
this.ensureBuffer().then(function () { self.drawWaveform(); }).catch(function () {});
this.effectSnapshot = this.fxObj();
this.needsSnapshot = false;
},
ensureBuffer: function () {
if (this.currentBuffer) return Promise.resolve(this.currentBuffer);
if (!this.current) return Promise.reject(new Error(t('noSample')));
synth.init();
if (!synth.ctx) return Promise.reject(new Error(t('noSample')));
var self = this;
return this.current.blob.arrayBuffer().then(function (ab) { return synth.ctx.decodeAudioData(ab); }).then(function (buf) {
self.currentBuffer = buf; if (self.current) self.current.buffer = buf; return buf;
});
},
highlightItem: function (idx) {
document.querySelectorAll('.sampler-item').forEach(function (el, i) { el.classList.toggle('active', i === idx); });
},
renderList: function () {
var el = $('samplerList');
if (!el) return;
el.innerHTML = '';
if (this.samples.length === 0) { el.innerHTML = '<div class="hint">' + t('noSamples') + '</div>'; return; }
var self = this;
this.samples.forEach(function (s, i) {
var item = document.createElement('div');
item.className = 'sampler-item';
var name = document.createElement('span');
name.className = 'sampler-item-name'; name.textContent = s.name;
item.appendChild(name);
var del = document.createElement('button');
del.className = 'sampler-item-del';
del.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m2 0v14a2 2 0 01-2 2H8a2 2 0 01-2-2V6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
del.addEventListener('click', function (e) { e.stopPropagation(); self.deleteSample(i); });
item.appendChild(del);
item.addEventListener('click', function () { self.loadSample(i); });
el.appendChild(item);
});
this.highlightItem(this.samples.indexOf(this.current));
},
buildChain: function () {
if (!synth.ctx) return;
var ctx = synth.ctx;
var input = ctx.createGain(), output = ctx.createGain();
input.gain.value = this.gain / 100;
var lim = makeLimiter(ctx); output.connect(lim); lim.connect(ctx.destination);
var refs = fxNodes(ctx, input, output, this.fxObj(), false);
this.chain = { input: input, output: output, lim: lim, refs: refs };
},
disposeChain: function (ch) {
if (!ch) return;
if (ch.lim) { try { ch.lim.disconnect(); } catch (e) {} }
try { ch.input.disconnect(); } catch (e) {}
disconnectRefs(ch.refs);
try { ch.output.disconnect(); } catch (e) {}
},
applyLive: function () {
if (!this.chain) return;
var fx = this.fxObj();
if (fxNeedsRebuild(this.chain.refs, fx)) {
var old = this.chain;
this.buildChain();
if (this.source) {
try { this.source.disconnect(); } catch (e) {}
try { this.source.connect(this.chain.input); } catch (e) {}
}
this.disposeChain(old);
}
this.chain.input.gain.setTargetAtTime(this.gain / 100, synth.ctx.currentTime, 0.03);
applyFxRefs(this.chain.refs, fx, synth.ctx);
},
play: function () {
if (!this.current) return;
if (this.playing) { this.stop(); return; }
var self = this;
synth.resume();
if (!synth.ctx) return;
if (!this.chain) this.buildChain();
this.applyLive();
this.ensureBuffer().then(function (buffer) {
var src = synth.ctx.createBufferSource();
src.buffer = buffer; src.loop = self.loop;
var rate = self.speed / 100;
src.playbackRate.value = rate;
src.connect(self.chain.input);
src.onended = function () {
if (!self.loop && self.source === src) {
self.playing = false; self.offset = 0; self.source = null;
updateSamplerPlayBtn(); self.drawWaveform(); scheduleIdleSuspend();
}
};
var off = self.offset % buffer.duration;
src.start(0, off);
self.source = src; self.playing = true;
self.startTime = synth.ctx.currentTime - off / rate;
updateSamplerPlayBtn();
}).catch(function () {});
},
stop: function () {
if (this.source) {
this.offset = this.position();
try { this.source.stop(); } catch (e) {}
try { this.source.disconnect(); } catch (e) {}
this.source = null; 
}
this.playing = false; updateSamplerPlayBtn();
scheduleIdleSuspend();
},
seek: function (frac) {
if (!this.currentBuffer) return;
this.offset = frac * this.currentBuffer.duration;
if (this.playing) {
try { this.source.stop(); } catch (e) {}
try { this.source.disconnect(); } catch (e) {}
this.source = null; this.playing = false; this.play();
}
this.drawWaveform();
},
setSpeed: function (v) {
if (this.playing && this.source && synth.ctx) {
var pos = this.position();
this.offset = pos;
this.startTime = synth.ctx.currentTime - pos / (v / 100);
this.source.playbackRate.setValueAtTime(v / 100, synth.ctx.currentTime);
}
this.speed = v;
},
setLoop: function (v) {
this.loop = v; if (this.source) this.source.loop = v;
if ($('samplerLoopBtn')) $('samplerLoopBtn').classList.toggle('active', v);
},
startRecording: function () {
var self = this;
if (this.recording) { this.stopRecording(); return; }
synth.resume();
if (!synth.ctx) return;
var cons = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
navigator.mediaDevices.getUserMedia(cons).catch(function () {
return navigator.mediaDevices.getUserMedia({ audio: true });
}).then(function (stream) {
self._micStream = stream;
self._micSrc = synth.ctx.createMediaStreamSource(stream);
self._capture = createRawCapture(self._micSrc, 1);
self.recording = true;
setSamplerRecOn(true);
}).catch(function () { toast(t('micErr')); });
},
stopRecording: function () {
this.recording = false;
setSamplerRecOn(false);
var buf = null;
if (this._capture) { buf = this._capture.stop(); this._capture = null; }
if (this._micSrc) { try { this._micSrc.disconnect(); } catch (e) {} this._micSrc = null; }
if (this._micStream) { this._micStream.getTracks().forEach(function (tr) { tr.stop(); }); this._micStream = null; }
scheduleIdleSuspend();
if (!buf) return;
buf = trimBuffer(buf);
this.addSample(wavBlobSafe(buf), this.genName(), buf);
},
generate: function () {
var self = this;
var sr = 44100;
var octSel = $('smpOctave');
var baseOctave = octSel ? parseInt(octSel.value) : 4;
var scales = [
[0, 2, 4, 5, 7, 9, 11],
[0, 2, 3, 5, 7, 8, 10],
[0, 2, 4, 7, 9],
[0, 3, 5, 6, 7, 10],
[0, 2, 3, 5, 7, 9, 10],
[0, 4, 7],
[0, 3, 6],
[0, 5, 7],
[0, 2, 4, 6, 8, 10]
];
var scale = scales[Math.floor(Math.random() * scales.length)];
var root = (baseOctave + 1) * 12 + Math.floor(Math.random() * 12);
var patterns = ['arp', 'chord', 'motif', 'scatter', 'stab'];
var pattern = patterns[Math.floor(Math.random() * patterns.length)];
var noteCount = pattern === 'stab' ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 4);
var stepDur = 0.11 + Math.random() * 0.22;
var noteLen = stepDur * (0.7 + Math.random() * 1.6);
var total = pattern === 'stab' ? noteLen + 0.25 : (noteCount - 1) * stepDur + noteLen + 0.2;
total = Math.min(3.4, Math.max(0.55, total));
var fx = { reverb: this.reverb, delay: this.delay, delayTime: this.delayTime, distort: this.distort, chorus: this.chorus };
var tail = 0.05;
if (fx.reverb > 0) tail += 1.4;
if (fx.delay > 0) tail += Math.min(1.6, (fx.delayTime / 1000) * 3);
var ctx = new OfflineAudioContext(2, Math.ceil((total + tail) * sr), sr);
var fxIn = ctx.createGain(); fxIn.gain.value = this.gain / 100;
var fxOut = ctx.createGain(); fxOut.gain.value = 0.85;
fxOut.connect(ctx.destination);
fxNodes(ctx, fxIn, fxOut, fx, false);
function scaleNote(deg) {
var oct = Math.floor(deg / scale.length);
var idx = ((deg % scale.length) + scale.length) % scale.length;
return root + oct * 12 + scale[idx];
}
function voice(midi, st, len, vel, panv, bright) {
var freq = 440 * Math.pow(2, (midi - 69) / 12);
var osc = ctx.createOscillator();
applyWaveTo(osc, ctx, self.wave);
osc.frequency.value = freq;
osc.detune.value = (Math.random() * 2 - 1) * 9;
var flt = ctx.createBiquadFilter();
flt.type = 'lowpass';
flt.Q.value = 0.4 + Math.random() * 3.2;
flt.frequency.setValueAtTime(Math.min(17000, freq * (3 + bright * 7)), st);
flt.frequency.exponentialRampToValueAtTime(Math.max(90, freq * (0.7 + Math.random() * 1.6)), st + len);
var env = ctx.createGain();
var atk = 0.002 + Math.random() * 0.02;
env.gain.setValueAtTime(0.0001, st);
env.gain.exponentialRampToValueAtTime(Math.max(0.001, vel), st + atk);
env.gain.exponentialRampToValueAtTime(0.0001, st + len);
var pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
osc.connect(flt); flt.connect(env);
if (pn) { pn.pan.value = panv; env.connect(pn); pn.connect(fxIn); } else env.connect(fxIn);
osc.start(st); osc.stop(st + len + 0.04);
}
function transient(st, freq, amt) {
var nl = Math.floor(sr * (0.008 + Math.random() * 0.03));
var nd = ctx.createBuffer(1, nl, sr);
var chd = nd.getChannelData(0);
for (var j = 0; j < nl; j++) chd[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / nl, 2);
var nsrc = ctx.createBufferSource(); nsrc.buffer = nd;
var ng = ctx.createGain(); ng.gain.value = amt;
var nf = ctx.createBiquadFilter(); nf.type = 'bandpass';
nf.frequency.value = Math.min(16000, freq * (1 + Math.random() * 5)); nf.Q.value = 0.6 + Math.random() * 2;
nsrc.connect(nf); nf.connect(ng); ng.connect(fxIn);
nsrc.start(st);
}
var deg = Math.floor(Math.random() * 5);
var dir = Math.random() < 0.5 ? 1 : -1;
for (var i = 0; i < noteCount; i++) {
var st, len, vel, panv, bright, midi;
bright = 0.3 + Math.random() * 0.7;
panv = (Math.random() * 2 - 1) * 0.55;
vel = (0.16 + Math.random() * 0.2) * (i === 0 ? 1.15 : 1);
if (pattern === 'arp') {
deg += dir * (1 + Math.floor(Math.random() * 2));
midi = scaleNote(deg); st = i * stepDur; len = noteLen;
} else if (pattern === 'motif') {
deg += [0, 1, 2, -1, -2, 3][Math.floor(Math.random() * 6)];
midi = scaleNote(deg); st = i * stepDur * (i % 2 ? 1.25 : 0.8); len = noteLen * (0.6 + Math.random() * 0.9);
} else if (pattern === 'scatter') {
midi = scaleNote(Math.floor(Math.random() * 12) - 3);
st = i * stepDur * (0.6 + Math.random() * 0.9); len = noteLen * (0.5 + Math.random());
panv = (Math.random() * 2 - 1) * 0.8;
} else if (pattern === 'chord') {
midi = scaleNote(deg + i * 2); st = i * 0.012; len = noteLen * 1.4;
vel = 0.13 + Math.random() * 0.1;
} else {
midi = scaleNote(deg); st = 0; len = noteLen;
}
if (pattern !== 'chord' && pattern !== 'stab' && Math.random() < 0.28) {
voice(scaleNote(deg + 2), st + 0.006, len * 0.8, vel * 0.55, -panv, bright * 0.8);
}
if (pattern === 'stab' && Math.random() < 0.7) {
voice(scaleNote(deg + 2), 0.004, len, vel * 0.6, 0.3, bright);
voice(scaleNote(deg + 4), 0.008, len, vel * 0.5, -0.3, bright);
}
voice(midi, st, len, vel, panv, bright);
if (Math.random() < 0.45) transient(st, 440 * Math.pow(2, (midi - 69) / 12), 0.03 + Math.random() * 0.07);
}
ctx.startRendering().then(function (b) { return trimBuffer(b, ctx); }).then(function (buf) {
self.addSample(wavBlobSafe(buf), self.genName(), buf);
}).catch(function () {});
},
drawWaveform: function () {
var canvas = $('samplerCanvas');
if (!canvas) return;
var c = canvas.getContext('2d');
var rect = canvas.parentElement.getBoundingClientRect();
if (rect.width < 2 || rect.height < 2) return;
var dpr = Math.min(2, window.devicePixelRatio || 1);
var pw = Math.max(1, Math.round(rect.width * dpr)), ph = Math.max(1, Math.round(rect.height * dpr));
if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
c.setTransform(dpr, 0, 0, dpr, 0, 0);
c.clearRect(0, 0, rect.width, rect.height);
if (!this.currentBuffer) {
c.strokeStyle = 'rgba(212,165,116,0.3)'; c.lineWidth = 1.5;
c.beginPath(); c.moveTo(0, rect.height / 2); c.lineTo(rect.width, rect.height / 2); c.stroke();
updSelInfo(); return;
}
paintWave(canvas, c, rect.width, rect.height, dpr, this.currentBuffer, this.viewStart, this.viewEnd, '#d4a574', 1.2);
if (this.selStart >= 0 && this.selEnd > this.selStart) {
var x1 = ((this.selStart - this.viewStart) / (this.viewEnd - this.viewStart)) * rect.width;
var x2 = ((this.selEnd - this.viewStart) / (this.viewEnd - this.viewStart)) * rect.width;
c.fillStyle = 'rgba(212,165,116,0.16)';
c.fillRect(Math.min(x1, x2), 0, Math.abs(x2 - x1), rect.height);
c.strokeStyle = 'rgba(212,165,116,0.6)'; c.lineWidth = 1;
c.beginPath(); c.moveTo(x1, 0); c.lineTo(x1, rect.height);
c.moveTo(x2, 0); c.lineTo(x2, rect.height); c.stroke();
}
var dur = this.currentBuffer.duration;
if (dur > 0) {
var p = this.position() / dur;
if (p >= this.viewStart && p <= this.viewEnd) {
var px = ((p - this.viewStart) / (this.viewEnd - this.viewStart)) * rect.width;
c.strokeStyle = '#e8c88c'; c.lineWidth = 1.5;
c.beginPath(); c.moveTo(px, 0); c.lineTo(px, rect.height); c.stroke();
c.fillStyle = '#e8c88c';
c.beginPath(); c.moveTo(px - 4, 0); c.lineTo(px + 4, 0); c.lineTo(px, 6); c.fill();
}
}
updSelInfo();
},
zoomAt: function (fraction, factor) {
if (!this.currentBuffer) return;
var span = this.viewEnd - this.viewStart;
var newSpan = Math.max(0.01, Math.min(1, span / factor));
var globalX = this.viewStart + fraction * span;
var newStart = globalX - fraction * newSpan, newEnd = newStart + newSpan;
if (newStart < 0) { newStart = 0; newEnd = newSpan; }
if (newEnd > 1) { newEnd = 1; newStart = 1 - newSpan; }
this.viewStart = newStart; this.viewEnd = newEnd; this.drawWaveform();
},
zoomIn: function () { this.zoomAt(0.5, 1.5); },
zoomOut: function () { this.zoomAt(0.5, 1 / 1.5); },
zoomFit: function () { this.viewStart = 0; this.viewEnd = 1; this.drawWaveform(); },
canvasFrac: function (e) {
var rect = $('samplerCanvas').getBoundingClientRect();
return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
},
clearWave: function () {
this.stop();
this.current = null; this.currentBuffer = null; this.offset = 0;
this.viewStart = 0; this.viewEnd = 1; this.selStart = -1; this.selEnd = -1;
if ($('samplerInfo')) $('samplerInfo').textContent = '—';
['samplerPlayBtn', 'samplerSeek', 'smpDlWav', 'smpDlMp3'].forEach(function (id) { if ($(id)) $(id).disabled = true; });
if ($('samplerSeek')) $('samplerSeek').value = 0;
if ($('samplerTime')) $('samplerTime').textContent = '0:00 / 0:00';
this.renderList(); this.drawWaveform();
},
undoBuffer: function () {
if (!this.history.length || !this.current) return;
var st = this.history.pop();
var idx = this.samples.indexOf(this.current); if (idx < 0) return;
URL.revokeObjectURL(this.current.url);
var wav = wavBlobSafe(st.buffer);
this.samples[idx] = { blob: wav, url: URL.createObjectURL(wav), name: st.name, buffer: st.buffer };
this.selStart = -1; this.selEnd = -1;
this.loadSample(idx); this.saveSession();
},
deleteSelection: function () {
var self = this;
if (this.selStart < 0 || this.selEnd <= this.selStart) return;
this.ensureBuffer().then(function (buffer) {
var start = Math.floor(self.selStart * buffer.length);
var end = Math.floor(self.selEnd * buffer.length);
if (end <= start) return;
var newLen = buffer.length - (end - start);
if (newLen < 64) return;
self.history.push({ buffer: buffer, name: self.current.name });
if (self.history.length > 20) self.history.shift();
var nb = synth.ctx.createBuffer(buffer.numberOfChannels, newLen, buffer.sampleRate);
for (var ch = 0; ch < buffer.numberOfChannels; ch++) {
var od = buffer.getChannelData(ch), nd = nb.getChannelData(ch);
nd.set(od.subarray(0, start), 0);
nd.set(od.subarray(end), start);
}
var idx = self.samples.indexOf(self.current); if (idx < 0) return;
URL.revokeObjectURL(self.current.url);
var wav = wavBlobSafe(nb);
self.samples[idx] = { blob: wav, url: URL.createObjectURL(wav), name: self.current.name + '-cut', buffer: nb };
self.selStart = -1; self.selEnd = -1; self.loadSample(idx);
self.saveSession();
}).catch(function () {});
},
resetEffects: function () {
this.gain = 100; this.reverb = 0; this.delay = 0;
this.delayTime = 250; this.distort = 0; this.chorus = 0;
updateSamplerFxUI(); this.applyLive(); this.needsSnapshot = true; saveState();
},
undoEffects: function () {
if (this.history.length && this.current) { this.undoBuffer(); return; }
if (!this.effectSnapshot) return;
var s = this.effectSnapshot;
this.gain = s.gain; this.reverb = s.reverb; this.delay = s.delay;
this.delayTime = s.delayTime; this.distort = s.distort; this.chorus = s.chorus;
updateSamplerFxUI(); this.applyLive(); this.needsSnapshot = true; saveState();
},
takeSnapshotIfNeeded: function () {
if (!this.needsSnapshot) return;
this.effectSnapshot = this.fxObj();
this.needsSnapshot = false;
},
renderOffline: function (buffer) {
var sr = buffer.sampleRate;
var rate = this.speed / 100;
var fx = this.fxObj();
var tail = 0;
if (fx.reverb > 0) tail += 2;
if (fx.delay > 0) tail += Math.min(3, (fx.delayTime / 1000) * 4);
var ctx = new OfflineAudioContext(2, Math.ceil(buffer.length / rate) + Math.floor(tail * sr), sr);
var src = ctx.createBufferSource(); src.buffer = buffer;
src.playbackRate.value = rate;
var fxIn = ctx.createGain(); fxIn.gain.value = this.gain / 100;
var fxOut = ctx.createGain(); fxOut.gain.value = 1;
fxOut.connect(ctx.destination);
src.connect(fxIn);
fxNodes(ctx, fxIn, fxOut, fx, true);
src.start(0);
return ctx.startRendering();
},
downloadWav: function () {
var self = this, norm = $('smpNormalize') && $('smpNormalize').checked;
this.ensureBuffer().then(function (b) { return self.renderOffline(b); }).then(function (r) {
r = finalizeExport(r, norm);
downloadBlob(audioBufferToWav(r), self.current.name + '-' + randId() + '.wav');
}).catch(function () {});
},
downloadMp3: function (kbps) {
var self = this, norm = $('smpNormalize') && $('smpNormalize').checked;
this.ensureBuffer().then(function (b) { return self.renderOffline(b); }).then(function (r) {
r = finalizeExport(r, norm);
downloadBlob(audioBufferToMp3(r, kbps), self.current.name + '-' + randId() + '.mp3');
}).catch(function (e) { toast(e.message); });
},
saveSession: function () {
idbPut('sampler', this.samples.map(function (s) { return { name: s.name, blob: s.blob }; }));
},
loadSession: function () {
var self = this;
idbGet('sampler').then(function (data) {
if (!data || !data.length) return;
data.forEach(function (s) {
self.samples.push({ blob: s.blob, url: URL.createObjectURL(s.blob), name: s.name, buffer: null });
});
self.renderList();
if (self.samples.length > 0) self.loadSample(0);
}).catch(function () {});
}
};
sampler.kbdVoices = new Map();
sampler.rootNote = 60;
sampler.voiceOn = function (note) {
if (!this.currentBuffer) return;
synth.resume();
if (!synth.ctx) return;
if (!this.chain) this.buildChain();
this.applyLive();
if (this.kbdVoices.has(note)) this.voiceOff(note);
if (this.kbdVoices.size >= 8) {
var oldest = this.kbdVoices.keys().next().value;
this.voiceOff(oldest);
}
var ctx = synth.ctx;
var semis = note - this.rootNote;
var rate = (this.speed / 100) * Math.pow(2, semis / 12);
if (rate < 0.25 || rate > 4) return;
var src = ctx.createBufferSource();
src.buffer = this.currentBuffer;
src.playbackRate.value = rate;
var env = ctx.createGain();
env.gain.value = 0;
env.gain.setTargetAtTime(0.5, ctx.currentTime, 0.005);
src.connect(env);
env.connect(this.chain.input);
if (synth.recTap && (synthRec.recording || (this.kbdRec && this.kbdRec.on))) env.connect(synth.recTap);
src.start(0);
var self = this;
src.onended = function () {
var v = self.kbdVoices.get(note);
if (v && v.src === src) self.kbdVoices.delete(note);
};
this.kbdVoices.set(note, { src: src, env: env });
};
sampler.voiceOff = function (note) {
var v = this.kbdVoices.get(note);
if (!v) return;
this.kbdVoices.delete(note);
try {
var now = synth.ctx.currentTime;
v.env.gain.cancelScheduledValues(now);
v.env.gain.setValueAtTime(Math.max(0.0001, v.env.gain.value), now);
v.env.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
v.src.stop(now + 0.08);
} catch (e) { }
};
sampler.kbdRec = { on: false, _capture: null };
sampler.toggleKbdRecord = function () {
if (this.kbdRec.on) {
var buf = this.kbdRec._capture ? this.kbdRec._capture.stop() : null;
this.kbdRec._capture = null; this.kbdRec.on = false;
setSamplerKbdRecOn(false);
scheduleIdleSuspend();
if (buf) {
buf = trimBuffer(buf);
this.addSample(wavBlobSafe(buf), this.genName(), buf);
}
return;
}
synth.init();
synth.resume();
if (!synth.ctx || !synth.recTap) return;
if (!this.chain) this.buildChain();
this.kbdRec._capture = createRawCapture(synth.recTap, 2);
this.kbdRec.on = true;
setSamplerKbdRecOn(true);
scheduleIdleSuspend();
};
sampler.playAtCtx = function (ctx, when, note, dest) {
if (!this.currentBuffer || !ctx || !dest) return;
var semis = note - (this.rootNote || 60);
var rate = Math.pow(2, semis / 12);
if (rate < 0.25 || rate > 4) return;
var src = ctx.createBufferSource();
src.buffer = this.currentBuffer;
src.playbackRate.value = rate;
var env = ctx.createGain();
env.gain.setValueAtTime(0, when);
env.gain.linearRampToValueAtTime(0.8, when + 0.005);
src.connect(env);
env.connect(dest);
src.start(when);
src.stop(when + this.currentBuffer.duration / rate + 0.1);
};
var mixer = {
tracks: [], playing: false, _starting: false,
handles: [], liveMaster: null, bus: null,
startTime: 0, maxDuration: 0, loop: false,
masterFx: { gain: 100, reverb: 0, delay: 0, delayTime: 250, distort: 0, chorus: 0 },
masterBpm: 120,
init: function (savedTracks) {
var self = this;
setInterval(function () {
if (document.hidden) return;
var any = self.playing;
if (!any) {
for (var i = 0; i < self.tracks.length; i++) {
if (self.tracks[i]._previewing || self.tracks[i]._dirty) { any = true; break; }
}
}
if (!any) return;
if (self.playing && synth.ctx) {
var elapsed = Math.max(0, synth.ctx.currentTime - self.startTime);
if ($('mixTime')) $('mixTime').textContent = fmtTime(elapsed) + ' / ' + fmtTime(self.maxDuration); 
if (self.maxDuration > 0 && elapsed >= self.maxDuration) {
if (self.loop) { self.stop(); self.play(); } else self.stop();
}
}
self.tracks.forEach(function (tr) {
if (self.playing || tr._previewing || tr._dirty) { self.drawTrack(tr); tr._dirty = false; }
});
}, 60);
window.addEventListener('resize', function () { self.tracks.forEach(function (tr) { self.drawTrack(tr); }); });
if (savedTracks && savedTracks.length) {
savedTracks.forEach(function (st) {
var tr = self.makeTrack();
for (var k in st) {
if (k === 'fx') {
for (var f in st.fx) {
if (tr.fx.hasOwnProperty(f)) tr.fx[f] = clampNum(st.fx[f], f === 'delayTime' ? 20 : 0, f === 'delayTime' ? 1000 : 100, tr.fx[f]);
}
} else if (tr.hasOwnProperty(k)) tr[k] = st[k];
}
tr.volume = clampNum(tr.volume, 0, 200, 100);
tr.pan = clampNum(tr.pan, -100, 100, 0);
tr.speed = clampNum(tr.speed, 25, 400, 100);
tr.bpm = clampNum(tr.bpm, 0, 300, 0);
tr.fadeIn = clampNum(tr.fadeIn, 0, 10, 0);
tr.fadeOut = clampNum(tr.fadeOut, 0, 10, 0);
tr.silenceBefore = clampNum(tr.silenceBefore, 0, 30, 0);
tr.silenceAfter = clampNum(tr.silenceAfter, 0, 30, 0);
tr.mute = !!tr.mute; tr.solo = !!tr.solo;
self.tracks.push(tr);
});
this.render();
this.restoreAudio();
} else { this.addTrack(); this.addTrack(); }
},
makeTrack: function () {
return {
name: t('track') + ' ' + (this.tracks.length + 1),
buffer: null, _blob: null, fileName: '',
volume: 100, pan: 0, mute: false, solo: false,
fadeIn: 0, fadeOut: 0, silenceBefore: 0, silenceAfter: 0,
speed: 100, bpm: 0,
fx: { reverb: 0, delay: 0, delayTime: 250, distort: 0, chorus: 0 },
selStart: -1, selEnd: -1, history: [], _dirty: false,
_recording: null, _capture: null, _micStream: null, _micSrc: null,
_previewing: false, _previewLoop: false, _previewHandle: null, _previewMaster: null, _previewStart: 0
};
},
restoreAudio: function () {
var self = this;
idbGet('mixerAudio').then(function (arr) {
if (!arr || !arr.length) return;
synth.init();
if (!synth.ctx) return;
var jobs = [];
self.tracks.forEach(function (tr, i) {
if (arr[i]) {
tr._blob = arr[i];
jobs.push(arr[i].arrayBuffer().then(function (ab) { return synth.ctx.decodeAudioData(ab); }).then(function (buf) {
tr.buffer = buf; tr._dirty = true;
}).catch(function () {}));
}
});
Promise.all(jobs).then(function () { self.render(); });
}).catch(function () {});
},
saveAudio: function () {
clearTimeout(this._audioTimer);
var self = this;
this._audioTimer = setTimeout(function () {
idbPut('mixerAudio', self.tracks.map(function (tr) { return tr.buffer ? wavBlobSafe(tr.buffer) : null; }));
}, 500);
},
addTrack: function () {
if (this.tracks.length >= 10) return;
this.tracks.push(this.makeTrack());
this.render(); saveState(); this.saveAudio();
},
removeTrack: function (idx) {
if (this.tracks.length <= 1) return;
this.stopTrackPreview(idx);
this.tracks.splice(idx, 1);
if (this.playing) this.stop();
this.render(); saveState(); this.saveAudio();
},
loadFile: function (idx, file) {
var self = this;
synth.init();
if (!synth.ctx) return;
file.arrayBuffer().then(function (ab) { return synth.ctx.decodeAudioData(ab); }).then(function (buf) {
self.tracks[idx].buffer = buf;
self.tracks[idx].fileName = file.name;
self.tracks[idx]._dirty = true;
self.render(); self.saveAudio(); saveState();
}).catch(function () {});
},
ensureBus: function () {
if (this.bus || !synth.ctx) return;
var g = synth.ctx.createGain();
g.gain.value = 0.9;
g.connect(synth.ctx.destination);
this.bus = g;
},
finishTrackCapture: function (tr) {
var mode = tr._recording;
tr._recording = null;
var buf = null;
if (tr._capture) { buf = tr._capture.stop(); tr._capture = null; }
if (tr._micSrc) { try { tr._micSrc.disconnect(); } catch (e) {} tr._micSrc = null; }
if (tr._micStream) { tr._micStream.getTracks().forEach(function (tk) { tk.stop(); }); tr._micStream = null; }
scheduleIdleSuspend();
if (buf) {
buf = trimBuffer(buf);
tr.buffer = buf;
tr.fileName = mode === 'mic' ? 'mic-recording' : 'midi-recording';
tr._dirty = true;
this.saveAudio(); saveState();
}
this.render();
},
recordTrackMidi: function (idx) {
var tr = this.tracks[idx];
if (tr._recording === 'midi') { this.finishTrackCapture(tr); return; }
if (tr._recording) this.finishTrackCapture(tr);
synth.resume();
if (!synth.ctx || !synth.recTap) return;
tr._capture = createRawCapture(synth.recTap, 2);
tr._recording = 'midi';
this.render();
},
recordTrackMic: function (idx) {
var self = this, tr = this.tracks[idx];
if (tr._recording === 'mic') { this.finishTrackCapture(tr); return; }
if (tr._recording) this.finishTrackCapture(tr);
synth.resume();
if (!synth.ctx) return;
var cons = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
navigator.mediaDevices.getUserMedia(cons).catch(function () {
return navigator.mediaDevices.getUserMedia({ audio: true });
}).then(function (stream) {
tr._micStream = stream;
tr._micSrc = synth.ctx.createMediaStreamSource(stream);
tr._capture = createRawCapture(tr._micSrc, 1);
tr._recording = 'mic';
self.render();
}).catch(function () { toast(t('micErr')); });
},
updateTrack: function (idx, key, val) { this.tracks[idx][key] = val; saveState(); },
anySolo: function () { return this.tracks.some(function (tr) { return tr.solo; }); },
trackRate: function (tr) {
var r = tr.speed / 100;
if (tr.bpm > 0 && this.masterBpm > 0) r = this.masterBpm / tr.bpm;
return Math.max(0.05, r);
},
buildMaster: function (ctx, forExport) {
var input = ctx.createGain(); input.gain.value = clampNum(this.masterFx.gain, 0, 200, 100) / 100;
var out = ctx.createGain(); out.gain.value = 1;
var refs = fxNodes(ctx, input, out, this.masterFx, !!forExport);
if (forExport) {
out.connect(ctx.destination);
} else {
this.ensureBus();
out.connect(this.bus);
}
return { input: input, out: out, refs: refs };
},
buildTrack: function (ctx, tr, dest, when, loop, skipSilence) {
var rate = Math.max(0.05, this.trackRate(tr));
var src = ctx.createBufferSource();
src.buffer = tr.buffer;
src.playbackRate.value = rate;
src.loop = !!loop;
var env = ctx.createGain();
var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
var vol = ctx.createGain();
var fxIn = ctx.createGain(); fxIn.gain.value = 1;
var refs = fxNodes(ctx, fxIn, dest, tr.fx, false);
src.connect(env);
if (pan) { pan.pan.value = clampNum(tr.pan, -100, 100, 0) / 100; env.connect(pan); pan.connect(vol); }
else env.connect(vol);
vol.connect(fxIn);
var before = skipSilence ? 0 : clampNum(tr.silenceBefore, 0, 30, 0);
var startAt = when + before;
var bufDur = tr.buffer.duration / rate;
var solo = this.anySolo();
var active = solo ? tr.solo : !tr.mute;
vol.gain.value = active ? clampNum(tr.volume, 0, 200, 100) / 100 : 0;
var fi = Math.min(clampNum(tr.fadeIn, 0, 10, 0), bufDur);
var fo = Math.min(clampNum(tr.fadeOut, 0, 10, 0), Math.max(0, bufDur - fi));
env.gain.value = fi > 0 ? 0.0001 : 1;
env.gain.setValueAtTime(fi > 0 ? 0.0001 : 1, startAt);
if (fi > 0) env.gain.linearRampToValueAtTime(1, startAt + fi);
if (fo > 0) {
env.gain.setValueAtTime(1, startAt + bufDur - fo);
env.gain.linearRampToValueAtTime(0.0001, startAt + bufDur);
}
src.start(startAt);
return {
src: src, env: env, pan: pan, vol: vol, fxIn: fxIn, refs: refs, tr: tr, dest: dest,
startAt: startAt, bufDur: bufDur,
dur: before + bufDur + (skipSilence ? 0 : clampNum(tr.silenceAfter, 0, 30, 0))
};
},
disposeHandle: function (h) {
if (!h) return;
try { h.src.stop(); } catch (e) {}
try { h.src.disconnect(); } catch (e) {}
try { h.env.disconnect(); } catch (e) {}
if (h.pan) { try { h.pan.disconnect(); } catch (e) {} }
try { h.vol.disconnect(); } catch (e) {}
try { h.fxIn.disconnect(); } catch (e) {}
disconnectRefs(h.refs);
},
disposeMaster: function (m) {
if (!m) return;
try { m.input.disconnect(); } catch (e) {}
disconnectRefs(m.refs);
try { m.out.disconnect(); } catch (e) {}
},
activeTracks: function () {
var solo = this.anySolo();
return this.tracks.filter(function (tr) {
if (!tr.buffer) return false;
return solo ? tr.solo : !tr.mute;
});
},
ensureBuffers: function () {
var self = this, jobs = [];
this.tracks.forEach(function (tr) {
if (!tr.buffer && tr._blob) {
jobs.push(tr._blob.arrayBuffer().then(function (ab) { return synth.ctx.decodeAudioData(ab); }).then(function (buf) {
tr.buffer = buf; tr._dirty = true;
}).catch(function () {}));
}
});
return jobs.length ? Promise.all(jobs).then(function () { self.render(); }) : Promise.resolve();
},
play: function () {
if (this.playing || this._starting) return;
synth.resume();
if (!synth.ctx) return;
var self = this;
this._starting = true;
var token = (this._playToken || 0) + 1;
this._playToken = token;
var begin = function () {
self.ensureBuffers().then(function () {
if (self._playToken !== token) { self._starting = false; return; }
var active = self.activeTracks();
if (!active.length) { self._starting = false; updMixButtons(); return; }
var t0 = synth.ctx.currentTime + 0.1;
var master = self.buildMaster(synth.ctx);
var maxDur = 0;
self.handles = [];
active.forEach(function (tr) {
var h = self.buildTrack(synth.ctx, tr, master.input, t0, false, false);
self.handles.push(h);
if (h.dur > maxDur) maxDur = h.dur;
});
self.liveMaster = master;
self.startTime = t0;
self.maxDuration = maxDur;
self.playing = true;
self._starting = false;
updMixButtons();
scheduleIdleSuspend();
}).catch(function () { self._starting = false; });
};
if (synth.ctx.state === 'running') begin();
else synth.ctx.resume().then(begin).catch(function () { self._starting = false; });
},
stop: function () {
this._playToken = (this._playToken || 0) + 1;
this._starting = false;
for (var i = 0; i < this.handles.length; i++) this.disposeHandle(this.handles[i]);
this.handles = [];
this.disposeMaster(this.liveMaster);
this.liveMaster = null;
this.playing = false;
var self = this;
this.tracks.forEach(function (tr) { self.drawTrack(tr); });
updMixButtons();
if ($('mixTime')) $('mixTime').textContent = '0:00 / ' + fmtTime(this.maxDuration);
scheduleIdleSuspend();
},
updateLiveMix: function () {
if (!synth.ctx) return;
var solo = this.anySolo(), now = synth.ctx.currentTime;
function apply(h) {
var active = solo ? h.tr.solo : !h.tr.mute;
h.vol.gain.setTargetAtTime(active ? clampNum(h.tr.volume, 0, 200, 100) / 100 : 0, now, 0.03);
if (h.pan) h.pan.pan.setTargetAtTime(clampNum(h.tr.pan, -100, 100, 0) / 100, now, 0.03);
}
this.handles.forEach(apply);
this.tracks.forEach(function (tr) { if (tr._previewHandle) apply(tr._previewHandle); });
},
updateLiveMaster: function () {
if (!synth.ctx) return;
var self = this;
var g = clampNum(this.masterFx.gain, 0, 200, 100) / 100;
var now = synth.ctx.currentTime;
function fix(m) {
if (fxNeedsRebuild(m.refs, self.masterFx)) {
var old = m.refs;
m.refs = fxNodes(synth.ctx, m.input, m.out, self.masterFx, false);
disconnectRefs(old);
}
m.input.gain.setTargetAtTime(g, now, 0.03);
applyFxRefs(m.refs, self.masterFx, synth.ctx);
}
if (this.liveMaster) fix(this.liveMaster);
this.tracks.forEach(function (tr) { if (tr._previewMaster) fix(tr._previewMaster); });
},
updateLiveTrackFx: function (tr) {
if (!synth.ctx) return;
function fix(h) {
if (fxNeedsRebuild(h.refs, tr.fx)) {
var old = h.refs;
h.refs = fxNodes(synth.ctx, h.fxIn, h.dest, tr.fx, false);
disconnectRefs(old);
}
applyFxRefs(h.refs, tr.fx, synth.ctx);
}
this.handles.forEach(function (h) { if (h.tr === tr) fix(h); });
if (tr._previewHandle) fix(tr._previewHandle);
},
playTrackPreview: function (idx) {
var tr = this.tracks[idx];
if (!tr || !tr.buffer) return;
synth.resume();
if (!synth.ctx) return;
if (tr._previewing) { this.stopTrackPreview(idx); this.render(); return; }
this.stopAllPreviewsExcept(idx);
var self = this;
var start = function () {
var when = synth.ctx.currentTime + 0.05;
var master = self.buildMaster(synth.ctx);
var h = self.buildTrack(synth.ctx, tr, master.input, when, tr._previewLoop, true);
tr._previewHandle = h;
tr._previewMaster = master;
tr._previewStart = when;
tr._previewing = true;
if (!tr._previewLoop) {
h.src.onended = function () {
if (tr._previewHandle === h) { self.stopTrackPreview(idx); self.render(); scheduleIdleSuspend(); }
};
}
self.render();
};
if (synth.ctx.state === 'running') start();
else synth.ctx.resume().then(start).catch(function () {});
},
stopTrackPreview: function (idx) {
var tr = this.tracks[idx];
if (!tr) return;
this.disposeHandle(tr._previewHandle);
this.disposeMaster(tr._previewMaster);
tr._previewHandle = null; tr._previewMaster = null;
tr._previewing = false;
scheduleIdleSuspend();
},
stopAllPreviewsExcept: function (idx) {
for (var i = 0; i < this.tracks.length; i++) if (i !== idx) this.stopTrackPreview(i);
},
toggleTrackLoop: function (idx) {
var tr = this.tracks[idx];
if (!tr) return;
tr._previewLoop = !tr._previewLoop;
if (tr._previewing) { this.stopTrackPreview(idx); this.playTrackPreview(idx); }
else this.render();
},
renderMix: function () {
var self = this;
var active = this.activeTracks();
if (!active.length) return Promise.reject(new Error(t('mixEmpty')));
var sr = 44100, maxDur = 0;
active.forEach(function (tr) {
var d = tr.buffer.duration / self.trackRate(tr) + tr.silenceBefore + tr.silenceAfter;
if (d > maxDur) maxDur = d;
});
var tail = 0.05;
if (this.masterFx.reverb > 0) tail += 2;
if (this.masterFx.delay > 0) tail += Math.min(3, (this.masterFx.delayTime / 1000) * 4);
active.forEach(function (tr) {
if (tr.fx.reverb > 0) tail = Math.max(tail, 2.05);
if (tr.fx.delay > 0) tail = Math.max(tail, Math.min(3, (tr.fx.delayTime / 1000) * 4) + 0.05);
});
var ctx = new OfflineAudioContext(2, Math.ceil((maxDur + tail) * sr), sr);
var master = this.buildMaster(ctx, true);
active.forEach(function (tr) { self.buildTrack(ctx, tr, master.input, 0, false, false); });
return ctx.startRendering();
},
downloadWav: function () {
var self = this, norm = $('mixNormalize') && $('mixNormalize').checked;
this.ensureBuffers().then(function () { return self.renderMix(); }).then(function (buf) {
buf = finalizeExport(buf, norm);
downloadBlob(audioBufferToWav(buf), 'black-piano-mix-' + randId() + '.wav');
}).catch(function (e) { toast(e.message); });
},
downloadMp3: function (kbps) {
var self = this, norm = $('mixNormalize') && $('mixNormalize').checked;
this.ensureBuffers().then(function () { return self.renderMix(); }).then(function (buf) {
buf = finalizeExport(buf, norm);
downloadBlob(audioBufferToMp3(buf, kbps), 'black-piano-mix-' + randId() + '.mp3');
}).catch(function (e) { toast(e.message); });
},
drawTrack: function (tr) {
var cv = tr._canvas;
if (!cv) return;
var c = cv.getContext('2d');
var rect = cv.getBoundingClientRect();
if (rect.width < 2) return;
var dpr = Math.min(2, window.devicePixelRatio || 1);
var w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
var pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
c.setTransform(dpr, 0, 0, dpr, 0, 0);
c.clearRect(0, 0, w, h);
c.strokeStyle = 'rgba(212,165,116,0.18)'; c.lineWidth = 1;
c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
if (!tr.buffer) return;
paintWave(cv, c, w, h, dpr, tr.buffer, 0, 1, '#d4a574', 1);
var bufDur = tr.buffer.duration / this.trackRate(tr);
c.strokeStyle = 'rgba(232,200,140,0.9)'; c.lineWidth = 1.5;
if (tr.fadeIn > 0 && bufDur > 0) {
var fxw = Math.min(1, tr.fadeIn / bufDur) * w;
c.beginPath();
c.moveTo(0, h / 2); c.lineTo(fxw, 1);
c.moveTo(0, h / 2); c.lineTo(fxw, h - 1);
c.stroke();
}
if (tr.fadeOut > 0 && bufDur > 0) {
var fow = Math.min(1, tr.fadeOut / bufDur) * w;
c.beginPath();
c.moveTo(w - fow, 1); c.lineTo(w, h / 2);
c.moveTo(w - fow, h - 1); c.lineTo(w, h / 2);
c.stroke();
}
if (tr.selStart >= 0 && tr.selEnd > tr.selStart) {
c.fillStyle = 'rgba(212,165,116,0.18)';
c.fillRect(Math.min(tr.selStart, tr.selEnd) * w, 0, Math.abs(tr.selEnd - tr.selStart) * w, h);
}
var p = -1;
if (this.playing && synth.ctx) {
p = (synth.ctx.currentTime - this.startTime - tr.silenceBefore) / bufDur;
} else if (tr._previewing && synth.ctx) {
p = (synth.ctx.currentTime - tr._previewStart) / bufDur;
if (tr._previewLoop && p > 1) p = p % 1;
}
if (p >= 0 && p <= 1) {
var px = p * w;
c.strokeStyle = '#e8c88c'; c.lineWidth = 1.5;
c.beginPath(); c.moveTo(px, 0); c.lineTo(px, h); c.stroke();
c.fillStyle = '#e8c88c';
c.beginPath(); c.moveTo(px - 3, 0); c.lineTo(px + 3, 0); c.lineTo(px, 5); c.fill();
}
},
trackFrac: function (cv, e) {
var rect = cv.getBoundingClientRect();
return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
},
deleteTrackSelection: function (idx) {
var tr = this.tracks[idx];
if (!tr || !tr.buffer || tr.selStart < 0 || tr.selEnd <= tr.selStart) return;
synth.init();
if (!synth.ctx) return;
var start = Math.floor(tr.selStart * tr.buffer.length);
var end = Math.floor(tr.selEnd * tr.buffer.length);
if (end <= start) return;
var newLen = tr.buffer.length - (end - start);
if (newLen < 64) return;
tr.history.push(tr.buffer);
if (tr.history.length > 20) tr.history.shift();
var nb = synth.ctx.createBuffer(tr.buffer.numberOfChannels, newLen, tr.buffer.sampleRate);
for (var ch = 0; ch < tr.buffer.numberOfChannels; ch++) {
var od = tr.buffer.getChannelData(ch), nd = nb.getChannelData(ch);
nd.set(od.subarray(0, start), 0);
nd.set(od.subarray(end), start);
}
tr.buffer = nb;
tr.fileName = (tr.fileName || t('track')) + '-cut';
tr.selStart = -1; tr.selEnd = -1; tr._dirty = true;
this.render(); this.saveAudio();
},
undoTrack: function (idx) {
var tr = this.tracks[idx];
if (!tr || !tr.history.length) return;
tr.buffer = tr.history.pop();
tr.selStart = -1; tr.selEnd = -1; tr._dirty = true;
this.render(); this.saveAudio();
},
render: function () {
var el = $('mixTracks');
if (!el) return;
el.innerHTML = '';
var self = this;
var hasAudio = this.tracks.some(function (tr) { return !!tr.buffer; });
if ($('mixInfo')) $('mixInfo').textContent = hasAudio ? (this.tracks.length + ' ' + t('tracks').toLowerCase()) : t('mixEmpty');
this.tracks.forEach(function (tr, i) {
var row = document.createElement('div');
row.className = 'mix-track' + (tr.mute ? ' muted' : '') + (tr.solo ? ' solo' : '');
var head = document.createElement('div');
head.className = 'mix-track-head';
var nameInp = document.createElement('input');
nameInp.type = 'text'; nameInp.className = 'mix-track-name'; nameInp.value = tr.name;
nameInp.addEventListener('input', function () { self.updateTrack(i, 'name', nameInp.value); });
head.appendChild(nameInp);
var muteBtn = document.createElement('button');
muteBtn.className = 'mini-btn mute' + (tr.mute ? ' active' : '');
muteBtn.textContent = t('mute');
muteBtn.addEventListener('click', function () {
tr.mute = !tr.mute;
self.updateTrack(i, 'mute', tr.mute);
self.updateLiveMix();
muteBtn.classList.toggle('active', tr.mute);
row.classList.toggle('muted', tr.mute);
});
head.appendChild(muteBtn);
var soloBtn = document.createElement('button');
soloBtn.className = 'mini-btn solo' + (tr.solo ? ' active' : '');
soloBtn.textContent = t('solo');
soloBtn.addEventListener('click', function () {
tr.solo = !tr.solo;
self.updateTrack(i, 'solo', tr.solo);
self.updateLiveMix();
soloBtn.classList.toggle('active', tr.solo);
row.classList.toggle('solo', tr.solo);
});
head.appendChild(soloBtn);
var delBtn = document.createElement('button');
delBtn.className = 'mix-track-del'; delBtn.textContent = '×';
delBtn.addEventListener('click', function () { self.removeTrack(i); });
head.appendChild(delBtn);
row.appendChild(head);
var waveWrap = document.createElement('div');
waveWrap.className = 'track-wave';
var cv = document.createElement('canvas');
cv.className = 'mix-canvas';
waveWrap.appendChild(cv);
tr._canvas = cv;
row.appendChild(waveWrap);
var selDrag = false, selMoved = false;
cv.addEventListener('pointerdown', function (e) {
if (!tr.buffer) return;
e.preventDefault();
try { cv.setPointerCapture(e.pointerId); } catch (x) {}
selDrag = true; selMoved = false;
var f = self.trackFrac(cv, e);
tr.selStart = f; tr.selEnd = f;
self.drawTrack(tr);
});
cv.addEventListener('pointermove', function (e) {
if (!selDrag) return;
var f = self.trackFrac(cv, e);
if (Math.abs(f - tr.selStart) > 0.003) selMoved = true;
tr.selEnd = f; self.drawTrack(tr);
});
function endSel() {
if (!selDrag) return;
selDrag = false;
if (selMoved) {
if (tr.selEnd < tr.selStart) { var tmp = tr.selStart; tr.selStart = tr.selEnd; tr.selEnd = tmp; }
} else { tr.selStart = -1; tr.selEnd = -1; }
self.drawTrack(tr);
}
cv.addEventListener('pointerup', endSel);
cv.addEventListener('pointercancel', endSel);
var tools = document.createElement('div');
tools.className = 'mix-track-tools';
var source = document.createElement('div');
source.className = 'mix-track-source';
var loadBtn = document.createElement('button');
loadBtn.className = 'mini-btn'; loadBtn.textContent = t('file');
var fileInp = document.createElement('input');
fileInp.type = 'file'; fileInp.accept = 'audio/*'; fileInp.className = 'sr-file';
fileInp.addEventListener('change', function (e) {
var f = e.target.files[0]; if (f) self.loadFile(i, f); e.target.value = '';
});
loadBtn.addEventListener('click', function () { fileInp.click(); });
source.appendChild(loadBtn); source.appendChild(fileInp); 
[['recMidi', function () { self.recordTrackMidi(i); }, 'MIDI', 'midi'], ['recMic', function () { self.recordTrackMic(i); }, 'MIC', 'mic']].forEach(function (d) {
var cell = document.createElement('div');
cell.className = 'rec-cell';
var b = document.createElement('button');
var isOn = tr._recording === d[3];
b.className = 'rec-round small' + (isOn ? ' on' : '');
b.title = isOn ? t('stopRec') : t(d[0]);
b.innerHTML = '<span class="rec-dot"></span>';
b.addEventListener('click', d[1]);
cell.appendChild(b);
var cap = document.createElement('span');
cap.className = 'rec-cap'; cap.textContent = d[2];
cell.appendChild(cap);
source.appendChild(cell);
});
var previewBox = document.createElement('div');
previewBox.className = 'mix-track-preview';
var playPrevBtn = document.createElement('button');
playPrevBtn.className = 'preview-btn' + (tr._previewing ? ' active' : '');
playPrevBtn.title = t('play');
playPrevBtn.innerHTML = tr._previewing
? '<svg viewBox="0 0 24 24" width="12" height="12"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>'
: '<svg viewBox="0 0 24 24" width="12" height="12"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
playPrevBtn.addEventListener('click', function () { self.playTrackPreview(i); });
previewBox.appendChild(playPrevBtn);
var loopPrevBtn = document.createElement('button');
loopPrevBtn.className = 'preview-btn' + (tr._previewLoop ? ' active' : '');
loopPrevBtn.title = 'Loop';
loopPrevBtn.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12"><path d="M17 2l4 4-4 4M3 11v-1a4 4 0 014-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 01-4 4H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
loopPrevBtn.addEventListener('click', function () { self.toggleTrackLoop(i); });
previewBox.appendChild(loopPrevBtn);
source.appendChild(previewBox);
var info = document.createElement('span');
info.className = 'mix-track-info';
info.textContent = tr.fileName || t('noSource');
source.appendChild(info);
tools.appendChild(source);
var tbtns = document.createElement('div');
tbtns.className = 'mix-track-btns';
var delSelBtn = document.createElement('button');
delSelBtn.className = 'mini-btn'; delSelBtn.textContent = t('delSel');
delSelBtn.addEventListener('click', function () { self.deleteTrackSelection(i); });
tbtns.appendChild(delSelBtn);
var undoBtn = document.createElement('button');
undoBtn.className = 'mini-btn'; undoBtn.textContent = t('undo');
undoBtn.addEventListener('click', function () { self.undoTrack(i); });
tbtns.appendChild(undoBtn);
tools.appendChild(tbtns);
row.appendChild(tools);
var controls = document.createElement('div');
controls.className = 'mix-track-controls';
var params = [
{ k: 'volume', l: t('volume'), min: 0, max: 200, unit: '%' },
{ k: 'pan', l: t('pan'), min: -100, max: 100, unit: '' },
{ k: 'speed', l: t('trackSpeed'), min: 25, max: 400, unit: '%' },
{ k: 'bpm', l: t('trackBpm'), min: 0, max: 300, unit: '' },
{ k: 'fadeIn', l: t('fadeIn'), min: 0, max: 10, unit: ' s', step: 0.1 },
{ k: 'fadeOut', l: t('fadeOut'), min: 0, max: 10, unit: ' s', step: 0.1 },
{ k: 'silenceBefore', l: t('silenceBefore'), min: 0, max: 30, unit: ' s', step: 0.1 },
{ k: 'silenceAfter', l: t('silenceAfter'), min: 0, max: 30, unit: ' s', step: 0.1 }
];
params.forEach(function (p) {
var pr = document.createElement('div'); pr.className = 'param-row';
var lbl = document.createElement('span'); lbl.className = 'param-label'; lbl.textContent = p.l;
var slider = document.createElement('input');
slider.type = 'range'; slider.className = 'slider';
slider.min = p.min; slider.max = p.max; slider.step = p.step || 1;
slider.value = tr[p.k];
var val = document.createElement('span'); val.className = 'param-value';
var upd = function () { val.textContent = (p.step ? tr[p.k].toFixed(1) : Math.round(tr[p.k])) + p.unit; };
upd();
slider.addEventListener('input', function () {
tr[p.k] = p.step ? parseFloat(slider.value) : parseInt(slider.value);
upd(); self.updateTrack(i, p.k, tr[p.k]);
if (p.k === 'volume' || p.k === 'pan') self.updateLiveMix();
if (p.k === 'fadeIn' || p.k === 'fadeOut') self.drawTrack(tr);
});
pr.appendChild(lbl); pr.appendChild(slider); pr.appendChild(val);
controls.appendChild(pr);
});
row.appendChild(controls);
var fxSection = document.createElement('div');
fxSection.className = 'mix-track-fx';
var fxLabel = document.createElement('div');
fxLabel.className = 'section-label'; fxLabel.textContent = t('trackFx');
fxSection.appendChild(fxLabel);
[['reverb', t('fxReverb')], ['delay', t('fxDelay')], ['delayTime', t('fxDelayTime')], ['distort', t('fxDistort')], ['chorus', t('chorus')]].forEach(function (fp) {
var pr = document.createElement('div'); pr.className = 'param-row';
var lbl = document.createElement('span'); lbl.className = 'param-label'; lbl.textContent = fp[1];
var slider = document.createElement('input');
slider.type = 'range'; slider.className = 'slider';
if (fp[0] === 'delayTime') { slider.min = 20; slider.max = 1000; slider.step = 10; }
else { slider.min = 0; slider.max = 100; slider.step = 1; }
slider.value = tr.fx[fp[0]];
var val = document.createElement('span'); val.className = 'param-value';
val.textContent = Math.round(tr.fx[fp[0]]) + (fp[0] === 'delayTime' ? ' ' + t('ms') : '%');
slider.addEventListener('input', function () {
tr.fx[fp[0]] = parseInt(slider.value);
val.textContent = tr.fx[fp[0]] + (fp[0] === 'delayTime' ? ' ' + t('ms') : '%');
self.updateTrack(i, 'fx', tr.fx);
self.updateLiveTrackFx(tr);
});
pr.appendChild(lbl); pr.appendChild(slider); pr.appendChild(val);
fxSection.appendChild(pr);
});
row.appendChild(fxSection);
requestAnimationFrame(function () { self.drawTrack(tr); });
el.appendChild(row);
});
}
};
function updMixButtons() {
var html = mixer.playing
? '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>'
: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
var b2 = $('mixPlayBtn2');
if (b2) { b2.innerHTML = html; b2.title = mixer.playing ? t('pause') : t('play'); }
var b1 = $('mixPlayBtn');
if (b1) b1.textContent = mixer.playing ? t('pause') : t('play');
}
function updVoiceCount() { if ($('voiceCount')) $('voiceCount').textContent = t('voices') + ': ' + synth.voices.size; }
function updOctaveDisplay() { if ($('octaveDisplay')) $('octaveDisplay').textContent = 'C' + keyboard.baseOctave + ' – F' + (keyboard.baseOctave + 1); }
function updSelInfo() {
var el = $('smpSelInfo');
if (!el) return;
if (sampler.selStart >= 0 && sampler.selEnd > sampler.selStart && sampler.currentBuffer) {
var d = sampler.currentBuffer.duration;
el.textContent = t('selFrom') + ' ' + (sampler.selStart * d).toFixed(2) + 's ' + t('selTo') + ' ' + (sampler.selEnd * d).toFixed(2) + 's';
} else el.textContent = '';
}
function updateSamplerPlayBtn() {
var btn = $('samplerPlayBtn');
if (!btn) return;
btn.innerHTML = sampler.playing
? '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>'
: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
}
function updateSamplerFxUI() {
[['smpGain', 'gain'], ['smpReverb', 'reverb'], ['smpDelay', 'delay'], ['smpDelayTime', 'delayTime'], ['smpDistort', 'distort'], ['smpChorus', 'chorus']].forEach(function (p) {
var el = $(p[0]); if (el) el.value = sampler[p[1]];
var v = $(p[0] + 'Val');
if (v) v.textContent = sampler[p[1]] + (p[1] === 'delayTime' ? ' ' + t('ms') : '%');
});
}
function updateSynthFxUI() {
[['Gain', 'gain'], ['Reverb', 'reverb'], ['Delay', 'delay'], ['DelayTime', 'delayTime'], ['Distort', 'distort'], ['Chorus', 'chorus']].forEach(function (d) {
var suffix = d[1] === 'delayTime' ? ' ' + t('ms') : '%';
var a = $('synFx' + d[0]); if (a) a.value = synth.fx[d[1]];
var av = $('synFx' + d[0] + 'Val'); if (av) av.textContent = synth.fx[d[1]] + suffix;
var b = $('seq' + d[0]); if (b) b.value = synth.fx[d[1]];
var bv = $('seq' + d[0] + 'Val'); if (bv) bv.textContent = synth.fx[d[1]] + suffix;
});
}
function updateSynthParamUI() {
if ($('filterFreq')) $('filterFreq').value = sliderFromFreq(synth.params.filterFreq);
if ($('filterFreqVal')) $('filterFreqVal').textContent = synth.params.filterFreq + ' ' + t('hz');
if ($('filterQ')) $('filterQ').value = synth.params.filterQ;
if ($('filterQVal')) $('filterQVal').textContent = synth.params.filterQ.toFixed(1);
if ($('filterEnv')) $('filterEnv').value = Math.round(synth.params.filterEnv * 100);
if ($('filterEnvVal')) $('filterEnvVal').textContent = Math.round(synth.params.filterEnv * 100) + '%';
if ($('attack')) $('attack').value = Math.round(synth.params.attack * 1000);
if ($('attackVal')) $('attackVal').textContent = Math.round(synth.params.attack * 1000) + ' ' + t('ms');
if ($('release')) $('release').value = Math.round(synth.params.release * 1000);
if ($('releaseVal')) $('releaseVal').textContent = Math.round(synth.params.release * 1000) + ' ' + t('ms');
if ($('detune')) $('detune').value = synth.params.detune;
if ($('detuneVal')) $('detuneVal').textContent = synth.params.detune + ' ' + t('cents');
}
function updateMasterFxUI() {
[['mixGain', 'gain'], ['mixFxReverb', 'reverb'], ['mixFxDelay', 'delay'], ['mixFxDelayTime', 'delayTime'], ['mixFxDistort', 'distort'], ['mixFxChorus', 'chorus']].forEach(function (p) {
var el = $(p[0]); if (el) el.value = mixer.masterFx[p[1]];
var v = $(p[0] + 'Val');
if (v) v.textContent = mixer.masterFx[p[1]] + (p[1] === 'delayTime' ? ' ' + t('ms') : '%');
});
}
function buildWaveSelect(containerId, activeWave, onPick) {
var box = $(containerId);
if (!box) return;
box.innerHTML = '';
WAVE_LIST.forEach(function (w) {
var b = document.createElement('button');
b.className = 'wave-btn' + (w.w === activeWave ? ' active' : '');
b.dataset.wave = w.w;
b.title = w.n;
b.innerHTML = '<svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="' + w.d + '"/></svg>';
b.addEventListener('click', function () {
box.querySelectorAll('.wave-btn').forEach(function (x) { x.classList.remove('active'); });
b.classList.add('active');
onPick(w.w);
saveState();
});
box.appendChild(b);
if (w.w.indexOf('usr_') === 0) addWaveDelBtn(b);
});
}
function updSamplerRootNote() {
if ($('smpRootNote')) $('smpRootNote').textContent = sampler.rootNote ? midiName(sampler.rootNote) : '—';
}
function setKbdSource(mode) {
kbdSource = mode;
var b1 = $('kbdSrcSynth'), b2 = $('kbdSrcSampler');
if (b1) b1.classList.toggle('active', mode === 'synth');
if (b2) b2.classList.toggle('active', mode === 'sampler');
if (synth.allOff) synth.allOff();
if (keyboard.clearPressed) keyboard.clearPressed();
if (sampler.kbdVoices) sampler.kbdVoices.forEach(function (v, n) { sampler.voiceOff(n); });
saveState();
}
function setSeqVoice(v, skipSave) {
sequencer.sampleMode = !!v;
if ($('seqVoiceSynth')) $('seqVoiceSynth').classList.toggle('active', !v);
if ($('seqVoiceSample')) $('seqVoiceSample').classList.toggle('active', !!v);
if (!skipSave) saveState();
}
function injectExtraUI() {
ensureExtraCss();
var smpSide = sidebarOf('workspaceSampler');
if (smpSide && !$('smpAnalyzeBtn')) {
var sec = makeSection('analyzer');
var row = document.createElement('div');
row.className = 'param-row';
var btn = document.createElement('button');
btn.id = 'smpAnalyzeBtn'; btn.className = 'mini-btn';
btn.dataset.i18n = 'analyze'; btn.textContent = t('analyze');
var info = document.createElement('span');
info.className = 'sampler-sel-info'; info.id = 'smpRootNote';
row.appendChild(btn); row.appendChild(info);
sec.appendChild(row);
var lbl = document.createElement('div');
lbl.className = 'section-label'; lbl.dataset.i18n = 'kbdSource';
lbl.textContent = t('kbdSource');
sec.appendChild(lbl);
var srcRow = document.createElement('div');
srcRow.className = 'param-row';
var bs = document.createElement('button');
bs.id = 'kbdSrcSynth'; bs.className = 'mini-btn';
bs.dataset.i18n = 'srcSynth'; bs.textContent = t('srcSynth');
var bsm = document.createElement('button');
bsm.id = 'kbdSrcSampler'; bsm.className = 'mini-btn';
bsm.dataset.i18n = 'srcSampler'; bsm.textContent = t('srcSampler');
srcRow.appendChild(bs); srcRow.appendChild(bsm);
sec.appendChild(srcRow);
smpSide.appendChild(sec);
bs.addEventListener('click', function () { setKbdSource('synth'); });
bsm.addEventListener('click', function () { setKbdSource('sampler'); });
}
var dlSec = sectionOf($('synthDlWav'));
if (dlSec && !$('synthToSampler')) {
var b2 = document.createElement('button');
b2.id = 'synthToSampler'; b2.className = 'mini-btn';
b2.dataset.i18n = 'toSampler'; b2.textContent = t('toSampler');
dlSec.appendChild(b2);
}
if (dlSec && !$('synthToTrack')) {
var bt = document.createElement('button');
bt.id = 'synthToTrack'; bt.className = 'mini-btn';
bt.dataset.i18n = 'toTrack'; bt.textContent = t('toTrack');
dlSec.appendChild(bt);
}
var seqSec = sectionOf($('seqDlWav'));
if (seqSec && !$('seqToSampler')) {
var b3 = document.createElement('button');
b3.id = 'seqToSampler'; b3.className = 'mini-btn';
b3.dataset.i18n = 'toSampler'; b3.textContent = t('toSampler');
seqSec.appendChild(b3);
}
if (seqSec && !$('seqToTrack')) {
var bt2 = document.createElement('button');
bt2.id = 'seqToTrack'; bt2.className = 'mini-btn';
bt2.dataset.i18n = 'toTrack'; bt2.textContent = t('toTrack');
seqSec.appendChild(bt2);
}
var seqSide = sidebarOf('workspaceSeq');
if (seqSide && !$('seqVoiceSynth')) {
var secSeq = makeSection('seqVoice');
var vRow = document.createElement('div');
vRow.className = 'param-row';
var vs = document.createElement('button');
vs.id = 'seqVoiceSynth'; vs.className = 'mini-btn';
vs.dataset.i18n = 'srcSynth'; vs.textContent = t('srcSynth');
var vp = document.createElement('button');
vp.id = 'seqVoiceSample'; vp.className = 'mini-btn';
vp.dataset.i18n = 'srcSampler'; vp.textContent = t('srcSampler');
vRow.appendChild(vs); vRow.appendChild(vp);
secSeq.appendChild(vRow);
seqSide.appendChild(secSeq);
vs.addEventListener('click', function () { setSeqVoice(false); });
vp.addEventListener('click', function () { setSeqVoice(true); });
}
setSeqVoice(sequencer.sampleMode, true);
setKbdSource(kbdSource);
updSamplerRootNote();
}
function ensureExtraCss() {
if ($('bpl-extra-css')) return;
var s = document.createElement('style');
s.id = 'bpl-extra-css';
s.textContent = '.wave-btn{position:relative;overflow:visible}' +
'.wave-btn .wave-del{position:absolute;top:0;right:0;width:14px;height:14px;' +
'border-radius:0 0 0 6px;background:rgba(26,20,16,.85);color:var(--text-muted);' +
'font-size:11px;line-height:14px;text-align:center;cursor:pointer;z-index:3;padding:0}' +
'.wave-btn .wave-del:hover{color:#e06a52}';
document.head.appendChild(s);
}
function applyI18n() {
document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
document.querySelectorAll('.lang-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.lang === state.lang); });
updVoiceCount(); updOctaveDisplay(); updSeqButtons(); updMixButtons();
updSynthSelInfo(); updSelInfo(); updateSynthParamUI(); updateSynthFxUI(); updateSamplerFxUI(); updateMasterFxUI();
if ($('seqStepsVal')) $('seqStepsVal').textContent = sequencer.steps;
sampler.renderList(); mixer.render();
}
function init() {
var saved = loadState();
if (saved) {
if (saved.lang) state.lang = saved.lang;
if (saved.kbdVisible === false) { state.kbdVisible = false; document.body.classList.add('kbd-hidden'); }
if (saved.synthWave) synth.params.waveform = saved.synthWave;
if (saved.synthOctave !== undefined) keyboard.baseOctave = Math.max(0, Math.min(7, saved.synthOctave));
if (saved.synthParams) { for (var k in saved.synthParams) if (synth.params[k] !== undefined) synth.params[k] = saved.synthParams[k]; }
if (saved.synthFx) { for (var f in saved.synthFx) if (synth.fx[f] !== undefined) synth.fx[f] = saved.synthFx[f]; }
if (saved.seqWave) sequencer.waveform = saved.seqWave;
if (saved.seqOctave !== undefined) sequencer.octave = saved.seqOctave;
if (saved.seqSteps) sequencer.steps = Math.max(1, Math.min(64, saved.seqSteps));
if (saved.seqBpm) sequencer.bpm = saved.seqBpm;
if (saved.smpWave) sampler.wave = saved.smpWave;
if (saved.smpSpeed) sampler.speed = saved.smpSpeed;
if (saved.smpFx) {
sampler.gain = saved.smpFx.gain; sampler.reverb = saved.smpFx.reverb;
sampler.delay = saved.smpFx.delay; sampler.delayTime = saved.smpFx.delayTime;
sampler.distort = saved.smpFx.distort; sampler.chorus = saved.smpFx.chorus;
}
if (saved.kbdSource) kbdSource = saved.kbdSource;
if (saved.smpRootNote) sampler.rootNote = saved.smpRootNote;
if (saved.seqSample !== undefined) sequencer.sampleMode = saved.seqSample;
if (saved.customWaves) {
for (var cw = 0; cw < saved.customWaves.length; cw++) {
var c = saved.customWaves[cw];
if (c.profile && c.profile.length) addCustomWave(c.profile, c.name || 'Custom');
}
}
if (saved.mix) {
if (saved.mix.bpm) mixer.masterBpm = saved.mix.bpm;
if (saved.mix.fx) { for (var mf in saved.mix.fx) mixer.masterFx[mf] = saved.mix.fx[mf]; }
if (saved.mix.loop) mixer.loop = saved.mix.loop;
}
}
try { normalizeUI(); } catch (e) {}
keyboard.build(); visual.init(); sequencer.init(); sampler.init();
mixer.init(saved && saved.mix ? saved.mix.tracks : null);
synthRec.init();
if (saved) {
if (saved.seqGrid && saved.seqGrid.length === sequencer.notes && saved.seqGrid[0] && saved.seqGrid[0].length) {
sequencer.grid = saved.seqGrid; sequencer.buildUI();
}
if (saved.seqLoop !== undefined) sequencer.setLoop(saved.seqLoop);
if (saved.smpOctave !== undefined && $('smpOctave')) $('smpOctave').value = saved.smpOctave;
if (saved.normalize) {
if ($('synthNormalize')) $('synthNormalize').checked = !!saved.normalize.synth;
if ($('seqNormalize')) $('seqNormalize').checked = !!saved.normalize.seq;
if ($('smpNormalize')) $('smpNormalize').checked = !!saved.normalize.smp;
if ($('mixNormalize')) $('mixNormalize').checked = !!saved.normalize.mix;
}
}
if ($('synOctave')) $('synOctave').value = keyboard.baseOctave;
if ($('seqOctave')) $('seqOctave').value = sequencer.octave;
if ($('seqSteps')) $('seqSteps').value = sequencer.steps;
if ($('seqStepsVal')) $('seqStepsVal').textContent = sequencer.steps;
if ($('seqBpm')) $('seqBpm').value = sequencer.bpm;
if ($('seqBpmVal')) $('seqBpmVal').textContent = sequencer.bpm;
if ($('smpSpeed')) $('smpSpeed').value = sampler.speed;
if ($('smpSpeedVal')) $('smpSpeedVal').textContent = sampler.speed + '%';
if ($('mixBpm')) $('mixBpm').value = mixer.masterBpm;
if ($('mixBpmVal')) $('mixBpmVal').textContent = mixer.masterBpm;
if ($('mixLoopBtn')) $('mixLoopBtn').classList.toggle('active', mixer.loop);
sampler.loadSession();
buildWaveSelect('waveSelectSynth', synth.params.waveform, function (w) { synth.setParam('waveform', w); });
buildWaveSelect('waveSelectSeq', sequencer.waveform, function (w) { sequencer.waveform = w; invalidateSeqTake(); });
buildWaveSelect('waveSelectSampler', sampler.wave, function (w) { sampler.wave = w; });
injectExtraUI();
var kbEl = $('keyboard');
var activeTouches = new Map();
if (kbEl) {
kbEl.addEventListener('pointerdown', function (e) {
e.preventDefault();
var target = e.target.closest('.key'); if (!target) return;
try { target.releasePointerCapture(e.pointerId); } catch (x) {}
var note = parseInt(target.dataset.note);
if (!isNaN(note)) { keyboard.press(note); activeTouches.set(e.pointerId, note); }
});
kbEl.addEventListener('pointerover', function (e) {
if (!activeTouches.has(e.pointerId)) return;
var target = e.target.closest('.key'); if (!target) return;
var note = parseInt(target.dataset.note);
var old = activeTouches.get(e.pointerId);
if (!isNaN(note) && note !== old) {
keyboard.release(old); keyboard.press(note);
activeTouches.set(e.pointerId, note);
}
});
kbEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}
function touchEnd(e) {
var note = activeTouches.get(e.pointerId);
if (note !== undefined) { keyboard.release(note); activeTouches.delete(e.pointerId); }
}
if (kbEl) { kbEl.addEventListener('pointerup', touchEnd); kbEl.addEventListener('pointercancel', touchEnd); }
window.addEventListener('pointerup', touchEnd);
on('octaveDown', 'click', function () { keyboard.setOctave(-1); });
on('octaveUp', 'click', function () { keyboard.setOctave(1); });
on('synOctave', 'change', function (e) {
synth.allOff(); keyboard.clearPressed();
keyboard.baseOctave = Math.max(0, Math.min(7, parseInt(e.target.value)));
keyboard.build(); saveState();
});
on('kbdToggle', 'click', function () {
state.kbdVisible = !state.kbdVisible;
document.body.classList.toggle('kbd-hidden', !state.kbdVisible);
saveState();
});
on('attack', 'input', function (e) {
var ms = parseInt(e.target.value); synth.setParam('attack', ms / 1000);
$('attackVal').textContent = ms + ' ' + t('ms'); saveState();
});
on('release', 'input', function (e) {
var ms = parseInt(e.target.value); synth.setParam('release', ms / 1000);
$('releaseVal').textContent = ms + ' ' + t('ms'); saveState();
});
on('filterFreq', 'input', function (e) {
var hz = freqFromSlider(parseInt(e.target.value)); synth.setParam('filterFreq', hz);
$('filterFreqVal').textContent = hz + ' ' + t('hz'); saveState();
});
on('filterQ', 'input', function (e) {
var q = parseFloat(e.target.value); synth.setParam('filterQ', q);
$('filterQVal').textContent = q.toFixed(1); saveState();
});
on('filterEnv', 'input', function (e) {
var v = parseInt(e.target.value); synth.setParam('filterEnv', v / 100);
$('filterEnvVal').textContent = v + '%'; saveState();
});
on('detune', 'input', function (e) {
var v = parseInt(e.target.value); synth.setParam('detune', v);
$('detuneVal').textContent = v + ' ' + t('cents'); saveState();
});
[['synFxGain', 'gain'], ['synFxReverb', 'reverb'], ['synFxDelay', 'delay'], ['synFxDelayTime', 'delayTime'], ['synFxDistort', 'distort'], ['synFxChorus', 'chorus'],
['seqGain', 'gain'], ['seqReverb', 'reverb'], ['seqDelay', 'delay'], ['seqDelayTime', 'delayTime'], ['seqDistort', 'distort'], ['seqChorus', 'chorus']].forEach(function (pair) {
on(pair[0], 'input', function (e) {
synth.setFx(pair[1], parseInt(e.target.value));
updateSynthFxUI(); invalidateSeqTake(); saveState();
});
}); 
var activeKeys = new Set();
document.addEventListener('keydown', function (e) {
var tag = e.target.tagName;
if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
if (e.key === 'Delete' || e.key === 'Backspace') {
if (synthRec.selStart >= 0 && synthRec.selEnd > synthRec.selStart) { e.preventDefault(); synthRec.deleteSelection(); return; }
if (sampler.selStart >= 0 && sampler.selEnd > sampler.selStart) { e.preventDefault(); sampler.deleteSelection(); return; }
}
if (e.repeat) return;
var note = -1;
var wi = WHITE_CODES.indexOf(e.code);
if (wi >= 0 && !activeKeys.has(e.code)) { note = keyboard.baseNote() + WHITE_OFFSETS[wi]; activeKeys.add(e.code); }
else {
var bi = BLACK_CODES.indexOf(e.code);
if (bi >= 0 && !activeKeys.has(e.code)) { note = keyboard.baseNote() + BLACK_OFFSETS[bi]; activeKeys.add(e.code); }
}
if (note >= 0) { keyboard.press(note); }
});
document.addEventListener('keyup', function (e) {
var note = -1;
var wi = WHITE_CODES.indexOf(e.code);
if (wi >= 0) note = keyboard.baseNote() + WHITE_OFFSETS[wi];
else {
var bi = BLACK_CODES.indexOf(e.code);
if (bi >= 0) note = keyboard.baseNote() + BLACK_OFFSETS[bi];
}
if (note >= 0) { keyboard.release(note); activeKeys.delete(e.code); }
});
window.addEventListener('blur', function () {
synth.allOff(); activeKeys.clear(); keyboard.clearPressed(); activeTouches.clear();
});
document.querySelectorAll('.tab').forEach(function (tab) {
tab.addEventListener('click', function () {
document.querySelectorAll('.tab').forEach(function (tt) { tt.classList.remove('active'); tt.setAttribute('aria-selected', 'false'); });
tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
var mode = tab.dataset.tab;
if ($('workspaceSynth')) $('workspaceSynth').classList.toggle('hidden', mode !== 'synth');
if ($('workspaceSeq')) $('workspaceSeq').classList.toggle('hidden', mode !== 'seq');
if ($('workspaceSampler')) $('workspaceSampler').classList.toggle('hidden', mode !== 'sampler');
if ($('workspaceMixer')) $('workspaceMixer').classList.toggle('hidden', mode !== 'mixer');
if (mode === 'synth') visual.resize();
if (mode === 'sampler') sampler.drawWaveform();
if (mode === 'mixer') mixer.tracks.forEach(function (tr) { mixer.drawTrack(tr); });
});
}); 
on('synthRecBtn', 'click', function () { synthRec.toggleRecord(); });
on('synthPlayBtn', 'click', function () { synthRec.togglePlay(); });
on('synthLoopBtn', 'click', function () { synthRec.loop = !synthRec.loop; this.classList.toggle('active', synthRec.loop); });
on('synthSeek', 'input', function (e) { synthRec.seek(parseInt(e.target.value) / 1000); });
on('synthDlWav', 'click', function () {
if (!synthRec.buffer) return;
var buf = finalizeExport(synthRec.buffer, $('synthNormalize').checked);
downloadBlob(audioBufferToWav(buf), 'synth-rec-' + randId() + '.wav');
});
on('synthDlMp3', 'click', function () {
if (!synthRec.buffer) return;
var buf = finalizeExport(synthRec.buffer, $('synthNormalize').checked);
try { downloadBlob(audioBufferToMp3(buf, parseInt($('synthMp3Rate').value)), 'synth-rec-' + randId() + '.mp3'); }
catch (e) { toast(e.message); }
});
on('synthNormalize', 'change', saveState);
on('synthDelSelBtn', 'click', function () { synthRec.deleteSelection(); });
on('synthUndoBtn', 'click', function () { synthRec.undo(); });
on('synthClearBtn', 'click', function () { synthRec.clear(); });
on('synthZoomIn', 'click', function () { synthRec.zoomAt(0.5, 1.5); });
on('synthZoomOut', 'click', function () { synthRec.zoomAt(0.5, 1 / 1.5); });
on('synthZoomFit', 'click', function () { synthRec.viewStart = 0; synthRec.viewEnd = 1; visual.invalidateCache(); });
on('seqRecBtn', 'click', recordSeqTake);
on('seqPlayBtn', 'click', function () { sequencer.toggle(); });
on('seqPlayBtn2', 'click', function () { sequencer.toggle(); });
on('seqClearBtn', 'click', function () { sequencer.clear(); saveState(); });
on('seqLoopBtn', 'click', function () { sequencer.setLoop(!sequencer.loop); saveState(); });
on('seqOctave', 'change', function (e) { sequencer.octave = parseInt(e.target.value); invalidateSeqTake(); saveState(); });
on('seqBpm', 'input', function (e) {
sequencer.bpm = parseInt(e.target.value);
$('seqBpmVal').textContent = e.target.value;
invalidateSeqTake(); saveState();
});
on('seqSteps', 'input', function (e) {
sequencer.setSteps(parseInt(e.target.value));
$('seqStepsVal').textContent = sequencer.steps;
saveState();
});
on('seqDlWav', 'click', function () {
var btn = this, old = btn.textContent;
btn.textContent = t('rendering'); btn.disabled = true;
ensureSeqBuffer().then(function (buf) {
buf = finalizeExport(buf, $('seqNormalize').checked);
downloadBlob(audioBufferToWav(buf), 'black-piano-seq-' + randId() + '.wav');
btn.textContent = old; btn.disabled = false;
}).catch(function (e) { btn.textContent = old; btn.disabled = false; toast(e.message); });
});
on('seqDlMp3', 'click', function () {
var btn = this, old = btn.textContent;
btn.textContent = t('rendering'); btn.disabled = true;
var kbps = parseInt($('seqMp3Rate').value);
ensureSeqBuffer().then(function (buf) {
buf = finalizeExport(buf, $('seqNormalize').checked);
downloadBlob(audioBufferToMp3(buf, kbps), 'black-piano-seq-' + randId() + '.mp3');
btn.textContent = old; btn.disabled = false;
}).catch(function (e) { btn.textContent = old; btn.disabled = false; toast(e.message); });
});
on('seqNormalize', 'change', saveState);
on('samplerUpload', 'click', function () { $('samplerFileInput').click(); });
on('samplerFileInput', 'change', function (e) {
var f = e.target.files[0]; if (!f) return;
if ($('samplerFileName')) $('samplerFileName').textContent = f.name;
sampler.addSample(f, f.name.replace(/.[^.]+$/, ''));
e.target.value = '';
});
on('samplerRecBtn', 'click', function () { sampler.startRecording(); });
on('samplerMidiRecBtn', 'click', function () { sampler.toggleKbdRecord(); }); 
on('smpMidiBtn2', 'click', function () { sampler.toggleKbdRecord(); });
on('samplerRecBtn2', 'click', function () { sampler.startRecording(); });
on('smpGenBtn', 'click', function () { sampler.generate(); });
on('samplerPlayBtn', 'click', function () { sampler.play(); });
on('samplerLoopBtn', 'click', function () { sampler.setLoop(!sampler.loop); });
on('samplerSeek', 'input', function (e) { sampler.seek(parseInt(e.target.value) / 1000); });
on('smpSpeed', 'input', function (e) {
sampler.setSpeed(parseInt(e.target.value));
$('smpSpeedVal').textContent = sampler.speed + '%';
saveState();
});
on('smpOctave', 'change', function () { saveState(); });
var smpCanvas = $('samplerCanvas');
if (smpCanvas) {
smpCanvas.addEventListener('pointerdown', function (e) {
if (!sampler.currentBuffer) return;
e.preventDefault();
try { smpCanvas.setPointerCapture(e.pointerId); } catch (x) {}
sampler.selDragging = true; sampler.selMoved = false;
var pos = sampler.viewStart + sampler.canvasFrac(e) * (sampler.viewEnd - sampler.viewStart);
sampler.selStart = pos; sampler.selEnd = pos;
sampler.drawWaveform();
});
smpCanvas.addEventListener('pointermove', function (e) {
if (!sampler.selDragging) return;
var pos = Math.max(0, Math.min(1, sampler.viewStart + sampler.canvasFrac(e) * (sampler.viewEnd - sampler.viewStart)));
if (Math.abs(pos - sampler.selStart) > 0.003) sampler.selMoved = true;
sampler.selEnd = pos; sampler.drawWaveform();
});
var selEndFn = function () {
if (!sampler.selDragging) return;
sampler.selDragging = false;
if (sampler.selEnd < sampler.selStart) { var tmp = sampler.selStart; sampler.selStart = sampler.selEnd; sampler.selEnd = tmp; }
if (!sampler.selMoved || sampler.selEnd - sampler.selStart < 0.004) {
var p = sampler.selStart;
sampler.selStart = -1; sampler.selEnd = -1;
sampler.seek(p);
}
sampler.drawWaveform();
};
smpCanvas.addEventListener('pointerup', selEndFn);
smpCanvas.addEventListener('pointercancel', selEndFn);
smpCanvas.addEventListener('wheel', function (e) {
e.preventDefault();
sampler.zoomAt(sampler.canvasFrac(e), e.deltaY < 0 ? 1.3 : 1 / 1.3);
}, { passive: false });
}
var waveCanvas = $('waveCanvas');
var synthSelDrag = false, synthSelMoved = false;
function synthFrac(e) {
var rect = waveCanvas.getBoundingClientRect();
return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
}
function synthGlobalFrac(e) {
var local = synthFrac(e);
return Math.max(0, Math.min(1, synthRec.viewStart + local * (synthRec.viewEnd - synthRec.viewStart)));
}
if (waveCanvas) {
waveCanvas.addEventListener('pointerdown', function (e) {
if (!synthRec.buffer) return;
e.preventDefault();
try { waveCanvas.setPointerCapture(e.pointerId); } catch (x) {}
synthSelDrag = true; synthSelMoved = false;
synthRec.selStart = synthGlobalFrac(e); synthRec.selEnd = synthRec.selStart;
updSynthSelInfo();
});
waveCanvas.addEventListener('pointermove', function (e) {
if (!synthSelDrag) return;
var f = synthGlobalFrac(e);
if (Math.abs(f - synthRec.selStart) > 0.004 * (synthRec.viewEnd - synthRec.viewStart)) synthSelMoved = true;
synthRec.selEnd = f; updSynthSelInfo();
});
var synthSelEndFn = function (e) {
if (!synthSelDrag) return;
synthSelDrag = false;
if (synthSelMoved) {
if (synthRec.selEnd < synthRec.selStart) { var tmp = synthRec.selStart; synthRec.selStart = synthRec.selEnd; synthRec.selEnd = tmp; }
} else {
synthRec.selStart = -1; synthRec.selEnd = -1;
var seekPos = synthRec.viewStart + synthFrac(e) * (synthRec.viewEnd - synthRec.viewStart);
synthRec.seek(seekPos);
}
updSynthSelInfo();
};
waveCanvas.addEventListener('pointerup', synthSelEndFn);
waveCanvas.addEventListener('pointercancel', synthSelEndFn);
waveCanvas.addEventListener('wheel', function (e) {
if (!synthRec.buffer) return;
e.preventDefault();
synthRec.zoomAt(synthFrac(e), e.deltaY < 0 ? 1.3 : 1 / 1.3);
}, { passive: false });
}
['smpGain', 'smpReverb', 'smpDelay', 'smpDelayTime', 'smpDistort', 'smpChorus'].forEach(function (id) {
var el = $(id);
if (!el) return;
el.addEventListener('pointerdown', function () { sampler.takeSnapshotIfNeeded(); });
el.addEventListener('keydown', function () { sampler.takeSnapshotIfNeeded(); });
});
[['smpGain', 'gain'], ['smpReverb', 'reverb'], ['smpDelay', 'delay'], ['smpDelayTime', 'delayTime'], ['smpDistort', 'distort'], ['smpChorus', 'chorus']].forEach(function (p) {
on(p[0], 'input', function (e) {
sampler[p[1]] = parseInt(e.target.value);
$(p[0] + 'Val').textContent = sampler[p[1]] + (p[1] === 'delayTime' ? ' ' + t('ms') : '%');
sampler.applyLive(); saveState();
});
});
on('smpReset', 'click', function () { sampler.resetEffects(); });
on('smpUndo', 'click', function () { sampler.undoEffects(); });
on('smpDlWav', 'click', function () { sampler.downloadWav(); });
on('smpDlMp3', 'click', function () { sampler.downloadMp3(parseInt($('smpMp3Rate').value)); });
on('smpNormalize', 'change', saveState);
on('smpZoomIn', 'click', function () { sampler.zoomIn(); });
on('smpZoomOut', 'click', function () { sampler.zoomOut(); });
on('smpZoomFit', 'click', function () { sampler.zoomFit(); });
on('smpDelSel', 'click', function () { sampler.deleteSelection(); });
on('smpSelClear', 'click', function () { sampler.clearWave(); });
on('smpUndoBuf', 'click', function () { sampler.undoBuffer(); });
on('smpAnalyzeBtn', 'click', function () {
if (!sampler.currentBuffer) { toast(t('anNeedSample')); return; }
var res = analyzeSample(sampler.currentBuffer);
if (!res) { toast(t('anFail')); return; }
var name = (sampler.current && sampler.current.name) || 'Custom';
if (name.length > 12) name = name.slice(0, 12);
addCustomWave(res.profile, name);
if (res.f0 > 0) {
sampler.rootNote = Math.round(69 + 12 * Math.log2(res.f0 / 440));
toast(t('anDone') + midiName(sampler.rootNote) + ' (' + Math.round(res.f0) + ' Hz) · ' + t('waveAdded'));
} else {
toast(t('waveAdded'));
}
updSamplerRootNote();
saveState();
});
on('synthToSampler', 'click', function () {
if (!synthRec.buffer) return;
sampler.addSample(wavBlobSafe(synthRec.buffer), 'take-' + randId());
});
on('seqToSampler', 'click', function () {
ensureSeqBuffer().then(function (b) {
sampler.addSample(wavBlobSafe(b), 'seq-' + randId());
}).catch(function () {});
});
on('synthToTrack', 'click', function () {
if (!synthRec.buffer) return;
addTakeToTrack(synthRec.buffer, 'take-' + randId());
});
on('seqToTrack', 'click', function () {
ensureSeqBuffer().then(function (b) { addTakeToTrack(b, 'seq-' + randId()); }).catch(function () {});
});
on('mixAddTrack', 'click', function () { mixer.addTrack(); });
on('mixPlayBtn', 'click', function () { if (mixer.playing) mixer.stop(); else mixer.play(); });
on('mixPlayBtn2', 'click', function () { if (mixer.playing) mixer.stop(); else mixer.play(); });
on('mixLoopBtn', 'click', function () { mixer.loop = !mixer.loop; this.classList.toggle('active', mixer.loop); saveState(); });
on('mixDlWav', 'click', function () { mixer.downloadWav(); });
on('mixDlMp3', 'click', function () { mixer.downloadMp3(parseInt($('mixMp3Rate').value)); });
on('mixNormalize', 'change', saveState);
on('mixBpm', 'input', function (e) {
mixer.masterBpm = parseInt(e.target.value);
$('mixBpmVal').textContent = e.target.value;
saveState();
});
[['mixGain', 'gain'], ['mixFxReverb', 'reverb'], ['mixFxDelay', 'delay'], ['mixFxDelayTime', 'delayTime'], ['mixFxDistort', 'distort'], ['mixFxChorus', 'chorus']].forEach(function (p) {
on(p[0], 'input', function (e) {
mixer.masterFx[p[1]] = parseInt(e.target.value);
$(p[0] + 'Val').textContent = e.target.value + (p[1] === 'delayTime' ? ' ' + t('ms') : '%');
mixer.updateLiveMaster(); saveState();
});
});
document.querySelectorAll('.lang-btn').forEach(function (btn) {
btn.addEventListener('click', function () { state.lang = btn.dataset.lang; applyI18n(); saveState(); });
});
focusBuild();
applyI18n();
updateSamplerPlayBtn();
updSynthPlayer();
sampler.drawWaveform();
}
function addTakeToTrack(buffer, name) {
if (mixer.tracks.length >= 10) { toast(t('mixFull')); return; }
synth.init();
if (!synth.ctx) return;
mixer.addTrack();
var tr = mixer.tracks[mixer.tracks.length - 1];
tr.buffer = buffer;
tr.fileName = name;
tr._dirty = true;
mixer.render();
mixer.saveAudio();
saveState();
toast(t('mixAdded'));
}
var wakeLock = null;
var focusArmed = false;
function focusActive() {
return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function releaseOrientation() {
try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
try { if (screen.unlockOrientation) screen.unlockOrientation(); } catch (e) {}
try { if (screen.mozUnlockOrientation) screen.mozUnlockOrientation(); } catch (e) {}
try { if (screen.msUnlockOrientation) screen.msUnlockOrientation(); } catch (e) {}
}
async function grabWake() {
try {
if ('wakeLock' in navigator && !wakeLock && document.visibilityState === 'visible') {
wakeLock = await navigator.wakeLock.request('screen');
wakeLock.addEventListener('release', function () { wakeLock = null; });
}
} catch (e) { wakeLock = null; }
}
function dropWake() {
try { if (wakeLock) wakeLock.release(); } catch (e) {}
wakeLock = null;
}
async function enterFocus() {
var el = document.documentElement;
try {
if (!focusActive()) {
if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
}
} catch (e) {}
try {
if (screen.orientation && screen.orientation.lock) {
await screen.orientation.lock('landscape');
}
} catch (e) {}
document.documentElement.classList.add('bpl-focus');
if (focusArmed) grabWake();
focusSync();
return focusActive();
}
function exitFocus() {
try {
if (document.exitFullscreen && document.fullscreenElement) document.exitFullscreen();
} catch (e) {}
try {
if (document.webkitExitFullscreen && document.webkitFullscreenElement) document.webkitExitFullscreen();
} catch (e) {}
document.documentElement.classList.remove('bpl-focus');
dropWake();
releaseOrientation();
focusSync();
}
function focusSync() {
var b = $('focusBtn');
if (!b) return;
var on = focusArmed && focusActive();
b.classList.toggle('active', on);
b.setAttribute('aria-pressed', on ? 'true' : 'false');
b.setAttribute('aria-label', 'Focus mode');
b.title = 'Focus mode';
}
function focusToggle() {
focusArmed = !focusArmed;
if (focusArmed) enterFocus(); else exitFocus();
}
function focusBuild() {
if ($('focusBtn')) return;
var coarse = false;
try { if (matchMedia('(pointer: coarse)').matches) coarse = true; } catch (e) {}
var ua = navigator.userAgent || '';
var mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
var small = Math.min(window.screen.width || 10000, window.screen.height || 10000) < 900;
if (!coarse && !mobile && !small) return;
var b = document.createElement('button');
b.id = 'focusBtn';
b.type = 'button';
b.className = 'focus-btn';
b.setAttribute('aria-label', 'Focus mode');
b.title = 'Focus mode';
b.innerHTML =
'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
'<polyline points="4,10 4,4 10,4"/>' +
'<polyline points="14,4 20,4 20,10"/>' +
'<polyline points="20,14 20,20 14,20"/>' +
'<polyline points="10,20 4,20 4,14"/>' +
'</svg>';
document.documentElement.appendChild(b);
b.addEventListener('click', focusToggle);
focusSync();
}
document.addEventListener('fullscreenchange', function () {
if (!focusActive()) releaseOrientation();
focusSync();
});
document.addEventListener('webkitfullscreenchange', function () {
releaseOrientation();
focusSync();
});
document.addEventListener('visibilitychange', function () {
if (document.visibilityState === 'visible') {
if (!focusActive()) releaseOrientation();
if (focusArmed) grabWake();
}
});
window.addEventListener('orientationchange', releaseOrientation);
document.addEventListener('DOMContentLoaded', init);
window.addEventListener('beforeunload', doSaveState);
})();
