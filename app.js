const $ = (id) => document.getElementById(id);
const video = $('videoPreview');
const fileInput = $('videoInput');
const frame = $('videoFrame');
let currentUrl = null;
let toastTimer;

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '00:00';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
function updateTime() {
  $('timecode').textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
  $('clipBlock').style.width = video.duration ? `${(video.currentTime / video.duration) * 100}%` : '0%';
}
function applyFilters() {
  const b = $('brightness').value, c = $('contrast').value, s = $('saturation').value;
  video.style.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
  $('brightnessOut').textContent = `${b}%`;
  $('contrastOut').textContent = `${c}%`;
  $('saturationOut').textContent = `${s}%`;
}
function loadVideo(file) {
  if (!file) return;
  if (!file.type.startsWith('video/')) { toast('Please choose a video file.'); return; }
  if (currentUrl) URL.revokeObjectURL(currentUrl);
  currentUrl = URL.createObjectURL(file);
  video.src = currentUrl;
  video.hidden = false;
  $('emptyState').hidden = true;
  $('playBtn').disabled = false;
  $('mediaCount').textContent = '1 FILE';
  $('mediaFile').innerHTML = `<div class="file-thumb">▶</div><div><b title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</b><small>${(file.size / 1024 / 1024).toFixed(1)} MB · Video</small></div>`;
  $('clipDuration').textContent = 'Loading clip…';
  $('timelineName').textContent = file.name;
  video.load();
  toast('Video added to your local workspace.');
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
fileInput.addEventListener('change', e => loadVideo(e.target.files[0]));
video.addEventListener('loadedmetadata', () => {
  $('clipDuration').textContent = `${formatTime(video.duration)} duration`;
  updateTime();
});
video.addEventListener('timeupdate', updateTime);
video.addEventListener('ended', () => $('playBtn').textContent = '▶');
$('playBtn').addEventListener('click', async () => {
  if (video.paused) { try { await video.play(); $('playBtn').textContent = 'Ⅱ'; } catch { toast('Playback could not start.'); } }
  else { video.pause(); $('playBtn').textContent = '▶'; }
});
video.addEventListener('pause', () => $('playBtn').textContent = '▶');
video.addEventListener('play', () => $('playBtn').textContent = 'Ⅱ');
$('backBtn').addEventListener('click', () => { video.currentTime = Math.max(0, video.currentTime - 5); });
$('forwardBtn').addEventListener('click', () => { video.currentTime = Math.min(video.duration || 0, video.currentTime + 5); });

['brightness','contrast','saturation'].forEach(id => $(id).addEventListener('input', applyFilters));
$('captionInput').addEventListener('input', e => $('captionPreview').textContent = e.target.value);
$('captionSize').addEventListener('input', e => {
  $('captionPreview').style.fontSize = `${e.target.value}px`;
  $('captionSizeOut').textContent = `${e.target.value}px`;
});
$('aspectSelect').addEventListener('change', e => {
  frame.classList.remove('ratio-vertical','ratio-square');
  if (e.target.value === '9:16') frame.classList.add('ratio-vertical');
  if (e.target.value === '1:1') frame.classList.add('ratio-square');
});
function resetAdjustments() {
  $('brightness').value = 100; $('contrast').value = 100; $('saturation').value = 100;
  $('captionInput').value = ''; $('captionSize').value = 24;
  $('captionPreview').textContent = ''; $('captionPreview').style.fontSize = '24px';
  $('captionSizeOut').textContent = '24px'; applyFilters();
}
$('resetAdjustments').addEventListener('click', resetAdjustments);
$('resetAll').addEventListener('click', () => {
  resetAdjustments();
  $('aspectSelect').value = '16:9';
  frame.classList.remove('ratio-vertical','ratio-square');
  if (video.src) video.currentTime = 0;
  toast('Project preview settings reset.');
});
document.querySelectorAll('.quick-tool').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.quick-tool').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const tool = button.dataset.tool;
  $('colorPanel').hidden = tool !== 'color';
  $('captionPanel').hidden = tool !== 'caption';
  $('aiPanel').hidden = tool !== 'ai';
}));
document.querySelectorAll('.side-link').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.side-link').forEach(item => item.classList.remove('selected'));
  button.classList.add('selected');
  if (button.dataset.view !== 'editor') toast(`${button.textContent.trim()} section is a UI preview in this starter build.`);
  else $('editor').scrollIntoView({behavior:'smooth'});
}));
const dropZone = $('dropZone');
['dragenter','dragover'].forEach(type => dropZone.addEventListener(type, e => { e.preventDefault(); dropZone.classList.add('dragging'); }));
['dragleave','drop'].forEach(type => dropZone.addEventListener(type, e => { e.preventDefault(); dropZone.classList.remove('dragging'); }));
dropZone.addEventListener('drop', e => loadVideo(e.dataTransfer.files[0]));
$('exportBtn').addEventListener('click', () => toast('Export needs a video-rendering backend. This demo only previews edits locally.'));
$('year').textContent = new Date().getFullYear();
applyFilters();
window.addEventListener('beforeunload', () => { if (currentUrl) URL.revokeObjectURL(currentUrl); });
