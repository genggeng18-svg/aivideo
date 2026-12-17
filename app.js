import { FFmpeg } from "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js";
import { toBlobURL } from "https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js";

const $ = id => document.getElementById(id);
let activeVideoUrl = null;
let toastTimer;
let ffmpeg = null;
let ffmpegLoading = null;
let currentVideoFile = null;
const library = [];
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function showPage(name){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${name}`));document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.classList.contains('nav-link')&&b.dataset.page===name));const labels={home:'Home',editor:'Video editor',media:'My media',studio:'AI studio',brand:'Brand kit'};$('pageCrumb').textContent=labels[name]||'Home';window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>showPage(button.dataset.page)));
$('year').textContent=new Date().getFullYear();
const video=$('videoPreview');
function time(s){if(!Number.isFinite(s))return'00:00';return`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`}
function updateTime(){ $('timecode').textContent=`${time(video.currentTime)} / ${time(video.duration)}`;$('timelineClock').textContent=time(video.currentTime);$('clipProgress').style.width=video.duration?`${video.currentTime/video.duration*100}%`:'0%' }
function setExportProgress(percent, message) {
  $('exportProgress').hidden = false;
  $('exportProgressBar').style.width = `${Math.max(0, Math.min(100, percent))}%`;
  $('exportStatus').textContent = message;
}
function escapeFilterText(value) {
  return value.replace(/\\/g, '\\\\\\\\').replace(/:/g, '\\\\:').replace(/'/g, "\\\\'").replace(/%/g, '\\\\%').replace(/,/g, '\\\\,').replace(/\[/g, '\\\\[').replace(/\]/g, '\\\\]');
}
async function getFFmpeg() {
  if (ffmpeg) return ffmpeg;
  if (ffmpegLoading) return ffmpegLoading;
  ffmpegLoading = (async () => {
    const engine = new FFmpeg();
    engine.on('progress', ({ progress }) => setExportProgress(Math.round(progress * 100), `Rendering video… ${Math.round(progress * 100)}%`));
    const base = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd';
    const coreURL = await toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript');
    const wasmURL = await toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm');
    await engine.load({ coreURL, wasmURL });
    ffmpeg = engine;
    return engine;
  })();
  try { return await ffmpegLoading; } finally { ffmpegLoading = null; }
}
async function exportMp4() {
  const file = currentVideoFile;
  if (!file) { toast('Import a video before exporting.'); return; }
  const start = Math.max(0, Number($('trimStart').value) || 0);
  const rawEnd = $('trimEnd').value.trim();
  const end = rawEnd === '' ? video.duration : Number(rawEnd);
  if (!Number.isFinite(end) || end <= start || start >= video.duration || end > video.duration + 0.1) {
    toast('Check the trim start and end times.'); return;
  }
  const button = $('exportBtn');
  button.disabled = true; button.textContent = 'Preparing export…';
  setExportProgress(2, 'Loading video export engine…');
  try {
    const engine = await getFFmpeg();
    setExportProgress(8, 'Reading your video…');
    const ext = (file.name.split('.').pop() || 'mp4').replace(/[^a-z0-9]/gi, '');
    const inputName = `source_${Date.now()}.${ext}`;
    const outputName = `keichan_export_${Date.now()}.mp4`;
    await engine.writeFile(inputName, new Uint8Array(await file.arrayBuffer()));
    const duration = Math.max(0.1, end - start);
    const brightness = (Number($('brightness').value) - 100) / 100;
    const contrast = Number($('contrast').value) / 100;
    const saturation = Number($('saturation').value) / 100;
    const filters = [`eq=brightness=${brightness}:contrast=${contrast}:saturation=${saturation}`];
    const aspect = $('aspectSelect').value;
    if (aspect === '9:16') filters.push('scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2');
    else if (aspect === '1:1') filters.push('scale=1080:1080:force_original_aspect_ratio=decrease,pad=1080:1080:(ow-iw)/2:(oh-ih)/2');
    else filters.push('scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2');
    const caption = $('captionInput').value.trim();
    if (caption) filters.push(`drawtext=text='${escapeFilterText(caption)}':fontcolor=white:fontsize=${Number($('captionSize').value)||24}:x=(w-text_w)/2:y=h-text_h-48:box=1:boxcolor=black@0.45:boxborderw=12`);
    const args = ['-ss', String(start), '-i', inputName, '-t', String(duration), '-vf', filters.join(','), '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '23', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-pix_fmt', 'yuv420p', outputName];
    setExportProgress(12, 'Rendering MP4… keep this tab open.');
    await engine.exec(args);
    setExportProgress(96, 'Preparing your download…');
    const data = await engine.readFile(outputName);
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'keichan-ai-edit.mp4';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    await engine.deleteFile(inputName).catch(() => {});
    await engine.deleteFile(outputName).catch(() => {});
    setExportProgress(100, 'Export complete — your MP4 has downloaded.');
    toast('Your MP4 export is ready.');
  } catch (error) {
    console.error(error);
    setExportProgress(0, 'Export failed. Try a shorter or smaller video, or reload the page.');
    toast('Could not export this video. Check the browser console for details.');
  } finally { button.disabled = false; button.innerHTML = 'Export MP4 <span>↓</span>'; }
}

function applyFilters(){const b=$('brightness').value,c=$('contrast').value,s=$('saturation').value;video.style.filter=`brightness(${b}%) contrast(${c}%) saturate(${s}%)`;$('brightnessOut').textContent=b+'%';$('contrastOut').textContent=c+'%';$('saturationOut').textContent=s+'%'}
function addLibraryFile(file){const item={file,url:URL.createObjectURL(file)};library.push(item);renderLibrary()}
function loadVideo(file){if(!file)return;if(!file.type.startsWith('video/')){toast('Please choose a video file.');return}if(activeVideoUrl)URL.revokeObjectURL(activeVideoUrl);currentVideoFile=file;activeVideoUrl=URL.createObjectURL(file);video.src=activeVideoUrl;video.hidden=false;$('emptyState').hidden=true;$('playBtn').disabled=false;$('exportBtn').disabled=false;$('selectedFile').innerHTML=`<span class="file-icon">▶</span><span><b title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</b><small>${(file.size/1048576).toFixed(1)} MB · Video</small></span>`;$('clipDuration').textContent='Loading clip…';if(!library.some(x=>x.file===file))addLibraryFile(file);video.load();toast('Video added to your editor.')}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('videoInput').addEventListener('change',e=>loadVideo(e.target.files[0]));
video.addEventListener('loadedmetadata',()=>{$('clipDuration').textContent=`${time(video.duration)} duration`;$('trimStart').max=video.duration;$('trimEnd').max=video.duration;$('trimEnd').value=video.duration.toFixed(1);$('trimEndOut').textContent=time(video.duration);updateTime()});video.addEventListener('timeupdate',updateTime);video.addEventListener('play',()=>$('playBtn').textContent='Ⅱ');video.addEventListener('pause',()=>$('playBtn').textContent='▶');
$('playBtn').addEventListener('click',async()=>{if(video.paused){try{await video.play()}catch{toast('Playback could not start.')}}else video.pause()});$('backBtn').addEventListener('click',()=>video.currentTime=Math.max(0,video.currentTime-5));$('forwardBtn').addEventListener('click',()=>video.currentTime=Math.min(video.duration||0,video.currentTime+5));
['brightness','contrast','saturation'].forEach(id=>$(id).addEventListener('input',applyFilters));
$('trimStart').addEventListener('input', e => $('trimStartOut').textContent=time(Number(e.target.value)||0));
$('trimEnd').addEventListener('input', e => $('trimEndOut').textContent=e.target.value ? time(Number(e.target.value)||0) : 'Full video');
$('exportBtn').addEventListener('click', exportMp4);$('captionInput').addEventListener('input',e=>$('captionPreview').textContent=e.target.value);$('captionSize').addEventListener('input',e=>{$('captionPreview').style.fontSize=e.target.value+'px';$('captionSizeOut').textContent=e.target.value+'px'});
document.querySelectorAll('[data-tool]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('selected',b===button));const t=button.dataset.tool;$('colorPanel').hidden=t!=='color';$('textPanel').hidden=t!=='text';$('aiPanel').hidden=t!=='ai'}));
$('aspectSelect').addEventListener('change',e=>{$('videoFrame').classList.remove('vertical','square');if(e.target.value==='9:16')$('videoFrame').classList.add('vertical');if(e.target.value==='1:1')$('videoFrame').classList.add('square')});
function resetAdjustments(){$('brightness').value=100;$('contrast').value=100;$('saturation').value=100;$('captionInput').value='';$('captionPreview').textContent='';$('captionSize').value=24;$('captionPreview').style.fontSize='24px';$('captionSizeOut').textContent='24px';applyFilters()}
$('resetAdjustments').addEventListener('click',resetAdjustments);$('resetProject').addEventListener('click',()=>{resetAdjustments();$('trimStart').value=0;$('trimStartOut').textContent='00:00';$('trimEnd').value=video.duration||'';$('trimEndOut').textContent=video.duration?time(video.duration):'Full video';$('aspectSelect').value='16:9';$('videoFrame').classList.remove('vertical','square');if(video.src){video.pause();video.currentTime=0}toast('Editor settings reset.')});
const drop=$('dropZone');['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.style.borderColor='var(--green)'}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.style.borderColor=''}));drop.addEventListener('drop',e=>loadVideo(e.dataTransfer.files[0]));
$('mediaInput').addEventListener('change',e=>{[...e.target.files].forEach(f=>{if((f.type.startsWith('video/')||f.type.startsWith('image/'))&&!library.some(x=>x.file.name===f.name&&x.file.size===f.size))addLibraryFile(f)});e.target.value=''});
function renderLibrary(){$('libraryCount').textContent=`${library.length} ITEM${library.length===1?'':'S'}`;$('mediaEmpty').hidden=library.length>0;$('libraryGrid').innerHTML=library.map((item,i)=>{const isImage=item.file.type.startsWith('image/');return`<article class="media-item"><div class="media-thumb">${isImage?`<img src="${item.url}" alt="">`:'▶'}</div><div class="media-meta"><b title="${escapeHtml(item.file.name)}">${escapeHtml(item.file.name)}</b><small>${isImage?'Image':'Video'} · ${(item.file.size/1048576).toFixed(1)} MB</small></div></article>`}).join('')}
$('promptInput').addEventListener('input',e=>$('promptCount').textContent=`${e.target.value.length} / 500`);$('conceptBtn').addEventListener('click',()=>{const prompt=$('promptInput').value.trim();if(!prompt){toast('Write a video idea first.');return}const style=$('styleSelect').value,motion=$('motionSelect').value,duration=$('durationSelect').value;$('resultText').textContent=`${prompt} Visual style: ${style}. Camera movement: ${motion}. Target length: ${duration}.`;$('promptResult').hidden=false;$('promptResult').scrollIntoView({behavior:'smooth',block:'nearest'});toast('Creative brief prepared. AI generation is not connected yet.')});
document.querySelectorAll('.swatch').forEach(b=>b.addEventListener('click',()=>{navigator.clipboard?.writeText(b.dataset.color).then(()=>toast(`${b.dataset.color} copied.`)).catch(()=>toast(b.dataset.color))}));
applyFilters();
window.addEventListener('beforeunload',()=>{if(activeVideoUrl)URL.revokeObjectURL(activeVideoUrl);library.forEach(item=>URL.revokeObjectURL(item.url))});
