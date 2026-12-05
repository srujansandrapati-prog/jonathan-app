/* ============================================================
JONATHAN — TASK 1.5: LOCAL MEDIA LIBRARY & SLOT ATTACHMENTS
============================================================ */
(function () {
window.JonathanModules = window.JonathanModules || {};
​const MEDIA_STYLES = `
.media-toolbar {
display: flex;
align-items: center;
justify-content: space-between;
flex-wrap: wrap;
gap: 10px;
margin-bottom: 14px;
}
​.media-filter-pills {
display: grid;
grid-template-columns: repeat(4, 1fr);
gap: 6px;
background: var(--surface);
border: 1px solid var(--border);
border-radius: 12px;
padding: 4px;
margin-bottom: 14px;
box-shadow: var(--shadow);
}
​.media-pill-btn {
padding: 8px 4px;
border-radius: 9px;
font-size: 0.78rem;
font-weight: 600;
color: var(--text-muted);
text-align: center;
}
​.media-pill-btn.active {
background: var(--primary);
color: #ffffff;
}
​.media-grid {
display: flex;
flex-direction: column;
gap: 12px;
}
​.media-card {
background: var(--surface);
border: 1px solid var(--border);
border-radius: var(--radius);
padding: 14px;
box-shadow: var(--shadow);
}
​.media-card-top {
display: flex;
align-items: flex-start;
justify-content: space-between;
gap: 10px;
margin-bottom: 10px;
}
​.media-title {
font-size: 0.96rem;
font-weight: 700;
color: var(--text);
word-break: break-word;
}
​.media-meta {
font-size: 0.76rem;
color: var(--text-muted);
margin-top: 2px;
}
​.media-notes {
font-size: 0.84rem;
color: var(--text-muted);
background: var(--surface-soft);
padding: 8px 10px;
border-radius: 8px;
margin-bottom: 10px;
white-space: pre-wrap;
}
​.media-preview-img {
width: 100%;
max-height: 280px;
object-fit: contain;
border-radius: 10px;
background: #0f172a;
display: block;
}
​.media-preview-video {
width: 100%;
max-height: 280px;
border-radius: 10px;
background: #0f172a;
display: block;
}
​.media-preview-audio {
width: 100%;
height: 42px;
display: block;
}
​.media-file-drop {
border: 2px dashed var(--border);
border-radius: 12px;
padding: 16px;
text-align: center;
background: var(--surface-soft);
margin-bottom: 12px;
}
​.media-file-drop input[type="file"] {
width: 100%;
font-size: 0.85rem;
}
​.attach-picker-box {
margin-top: 12px;
padding: 12px;
border-radius: 10px;
border: 1px dashed var(--accent);
background: var(--surface-soft);
}
​.attach-pick-row {
display: flex;
align-items: center;
justify-content: space-between;
gap: 10px;
padding: 8px 0;
border-bottom: 1px solid var(--border);
}
​.attach-pick-row:last-child {
border-bottom: none;
}
​.slot-media-item {
border: 1px solid var(--border);
border-radius: 10px;
padding: 10px;
background: var(--surface-soft);
margin-top: 10px;
}
​.slot-media-head {
display: flex;
align-items: center;
justify-content: space-between;
gap: 8px;
margin-bottom: 8px;
}
​.slot-media-name {
font-size: 0.88rem;
font-weight: 700;
color: var(--text);
}
`;
​function injectStyles() {
if (document.getElementById('jonathan-media-styles')) return;
const style = document.createElement('style');
style.id = 'jonathan-media-styles';
style.textContent = MEDIA_STYLES;
document.head.appendChild(style);
}
​/* ---------- Object URL Cache ---------- */
const urlCache = new Map();
​function getMediaUrl(item) {
if (!item) return '';
if (item.filePath && !item.blob) return item.filePath;
if (!item.blob) return '';
if (!urlCache.has(item.id)) {
urlCache.set(item.id, URL.createObjectURL(item.blob));
}
return urlCache.get(item.id);
}
​function revokeMediaUrl(id) {
if (urlCache.has(id)) {
URL.revokeObjectURL(urlCache.get(id));
urlCache.delete(id);
}
}
​/* ---------- Helpers ---------- */
function detectMediaType(file) {
const mime = (file?.type || '').toLowerCase();
const name = (file?.name || '').toLowerCase();
if (mime.startsWith('image/') || /.(jpg|jpeg|png|gif|webp|bmp)/.test(name)) return 'photo';
if (mime.startsWith('video/') || /\.(mp4|webm|mov|mkv|3gp)/.test(name)) return 'video';
if (mime.startsWith('audio/') || /.(mp3|wav|m4a|ogg|aac|flac)$/.test(name)) return 'song';
return 'photo';
}
​function formatBytes(bytes = 0) {
if (bytes < 1024) return ${bytes} B;
if (bytes < 1024 * 1024) return ${(bytes / 1024).toFixed(1)} KB;
return ${(bytes / (1024 * 1024)).toFixed(1)} MB;
}
​function typeIcon(type) {
if (type === 'photo') return '🖼️';
if (type === 'video') return '🎬';
return '🎵';
}
​function typeLabel(type) {
if (type === 'photo') return 'Photo';
if (type === 'video') return 'Video';
return 'Song';
}
​/* ---------- Module State ---------- */
const state = {
items: [],
attachments: [],
filterType: 'all', // 'all' | 'photo' | 'video' | 'song'
showUploadForm: false,
pendingFile: null,
draftTitle: '',
draftNotes: '',
draftType: 'photo',
confirmDeleteId: null,
openPickerSlotId: null
};
​function renderPlayer(item, escapeHtml) {
const url = getMediaUrl(item);
if (!url) {
return '<p class="muted" style="font-size:0.8rem;">Preview unavailable.</p>';
}
if (item.type === 'photo') {
return <img class="media-preview-img" src="${url}" alt="${escapeHtml(item.title)}" loading="lazy" />;
}
if (item.type === 'video') {
return <video class="media-preview-video" src="${url}" controls playsinline preload="metadata"></video>;
}
return <audio class="media-preview-audio" src="${url}" controls preload="metadata"></audio>;
}
​/* ---------- Media Library Tab View ---------- */
function renderUploadForm(ctx) {
return `
<form id="media-upload-form" class="card">
<div class="card-header">
<h3 class="card-title">Add Photo, Video, or Song</h3>
<button type="button" id="media-cancel-upload" class="btn btn-soft" style="padding:5px 10px;font-size:0.8rem;">Cancel</button>
</div>
​<div class="media-file-drop">
<input id="media-file-input" type="file" accept="image/*,video/*,audio/*" />
<div class="muted" style="font-size:0.78rem;margin-top:6px;">
${
state.pendingFile
? Selected: <strong>${ctx.escapeHtml(state.pendingFile.name)}</strong> (${formatBytes(state.pendingFile.size)})
: 'Pick an exercise photo/video or a song from your phone.'
}
</div>
</div>
​<div class="form-group">
<label class="form-label" for="media-title-input">Title *</label>
<input
id="media-title-input"
class="form-input"
type="text"
required
placeholder="e.g., Morning Stretch, Push-ups Guide, Worship Song"
value="${ctx.escapeHtml(state.draftTitle)}"
/>
</div>
​<div class="form-group">
<label class="form-label" for="media-type-select">Category</label>
<select id="media-type-select" class="form-select">
<option value="photo" ${state.draftType === 'photo' ? 'selected' : ''}>🖼️ Photo</option>
<option value="video" ${state.draftType === 'video' ? 'selected' : ''}>🎬 Video</option>
<option value="song" ${state.draftType === 'song' ? 'selected' : ''}>🎵 Song / Audio</option>
</select>
</div>
​<div class="form-group">
<label class="form-label" for="media-notes-input">Notes / Exercise Instructions (optional)</label>
<textarea
id="media-notes-input"
class="form-textarea"
placeholder="e.g., 3 sets of 12 reps, hold 30 seconds..."
>${ctx.escapeHtml(state.draftNotes)}</textarea>
</div>
​<div class="btn-row">
<button type="submit" class="btn btn-primary" style="flex:1;">Save to Device</button>
</div>
</form>
`;
}
​function renderLibraryTab(ctx) {
injectStyles();
​const filtered =
state.filterType === 'all'
? state.items
: state.items.filter((i) => i.type === state.filterType);
​const sorted = [...filtered].sort((a, b) =>
(b.createdAt || '').localeCompare(a.createdAt || '')
);
​const totalBytes = state.items.reduce((sum, i) => sum + (i.size || 0), 0);
​const listHtml =
sorted.length === 0
? <section class="card empty-state"> <div class="empty-icon">🎵</div> <div class="empty-title">${state.items.length === 0 ? 'Your media library is empty' :No {typeLabel(state.filterType).toLowerCase()}s saved yet`}</div>
<p class="muted">Save your own exercise photos, workout videos, and songs locally on your phone, then attach them to any daily slot.</p>
<div class="btn-row" style="justify-content:center;">
<button type="button" id="media-empty-add" class="btn btn-primary">+ Add Media</button>
</div>
</section>
`
: `
<div class="media-grid">
${sorted
.map((item) => {
const isConfirm = state.confirmDeleteId === item.id;
return `
<article class="media-card">
<div class="media-card-top">
<div>
<div class="media-title">{typeIcon(item.type)}{ctx.escapeHtml(item.title)}</div>
<div class="media-meta">{typeLabel(item.type)} •${formatBytes(item.size || 0)}</div>
</div>
${
isConfirm
? <button type="button" class="btn btn-danger" style="padding:5px 9px;font-size:0.76rem;" data-media-confirm-del="${item.id}">Tap to Delete</button>
: <button type="button" class="btn btn-soft" style="padding:5px 9px;font-size:0.76rem;color:var(--danger);" data-media-del="${item.id}">Delete</button>
}
</div>
${item.notes ? <div class="media-notes">${ctx.escapeHtml(item.notes)}</div> : ''}
${renderPlayer(item, ctx.escapeHtml)}
</article>
; }) .join('')} </div> ;
​return `
<div class="media-toolbar">
<div>
<h2 class="card-title" style="font-size:1.1rem;">Local Media Library</h2>
<div class="muted" style="font-size:0.78rem;">${state.items.length} files • ${formatBytes(totalBytes)} stored locally</div>
</div>
${
state.showUploadForm
? ''
: '<button type="button" id="media-open-upload" class="btn btn-primary">+ Add Media</button>'
}
</div>
​${state.showUploadForm ? renderUploadForm(ctx) : ''}
​<div class="media-filter-pills">
<button type="button" class="media-pill-btn ${state.filterType === 'all' ? 'active' : ''}" data-media-filter="all">All (${state.items.length})</button>
<button type="button" class="media-pill-btn ${state.filterType === 'photo' ? 'active' : ''}" data-media-filter="photo">🖼️ Photos</button>
<button type="button" class="media-pill-btn ${state.filterType === 'video' ? 'active' : ''}" data-media-filter="video">🎬 Videos</button>
<button type="button" class="media-pill-btn ${state.filterType === 'song' ? 'active' : ''}" data-media-filter="song">🎵 Songs</button>
</div>
​${listHtml}
`;
}
​/* ---------- Slot Detail Attachments Widget ---------- */
function renderSlotWidget(slot, ctx) {
injectStyles();
const slotAtts = state.attachments.filter((a) => a.slotId === slot.id);
const attachedIds = new Set(slotAtts.map((a) => a.mediaId));
const attachedItems = slotAtts
.map((a) => ({ att: a, item: state.items.find((m) => m.id === a.mediaId) }))
.filter((pair) => Boolean(pair.item));
​const isPickerOpen = state.openPickerSlotId === slot.id;
​const pickerHtml = isPickerOpen
? <div class="attach-picker-box"> <div class="card-header" style="margin-bottom:6px;"> <strong style="font-size:0.86rem;color:var(--primary);">Select from Media Library</strong> <button type="button" class="btn btn-soft" style="padding:4px 9px;font-size:0.76rem;" data-slot-close-picker>Done</button> </div> ${ state.items.length === 0 ?<p class="muted" style="font-size:0.82rem;">No media saved yet. Go to the <strong>Media</strong> tab to add photos, videos, or songs first.</p>
<div class="btn-row"><button type="button" class="btn btn-primary" data-slot-goto-media>Open Media Tab</button></div>: state.items .map((m) => { const linked = attachedIds.has(m.id); return
<div class="attach-pick-row">
<div style="min-width:0;">
<div style="font-size:0.86rem;font-weight:600;">{typeIcon(m.type)}{ctx.escapeHtml(m.title)}</div>
<div class="muted" style="font-size:0.74rem;">{typeLabel(m.type)} •{formatBytes(m.size || 0)}</div>
</div>
<button
type="button"
class="btn ${linked ? 'btn-danger' : 'btn-primary'}"
style="padding:5px 10px;font-size:0.76rem;flex-shrink:0;"
data-slot-toggle-media="${m.id}"
>
${linked ? 'Remove' : '+ Attach'}
</button>
</div>
; }) .join('') } </div> 
: '';
​const itemsHtml =
attachedItems.length === 0
? <p class="muted" style="font-size:0.86rem;">No photos, videos, or songs attached yet. Attach exercise guides or music to play right from this slot.</p>
: attachedItems
.map(
({ att, item }) => <div class="slot-media-item"> <div class="slot-media-head"> <div class="slot-media-name">${typeIcon(item.type)} ${ctx.escapeHtml(item.title)}</div> <button type="button" class="btn btn-soft" style="padding:3px 8px;font-size:0.74rem;color:var(--danger);" data-slot-detach="${att.id}">Detach</button> </div> ${item.notes ?<div class="media-notes">${ctx.escapeHtml(item.notes)}</div>: ''} ${renderPlayer(item, ctx.escapeHtml)} </div>
)
.join('');
​return <section class="detail-module"> <div class="card-header" style="margin-bottom:6px;"> <div class="card-title">📎 Media Attachments (${attachedItems.length})</div> <button type="button" class="btn btn-soft" style="padding:5px 10px;font-size:0.78rem;" data-slot-open-picker> ${isPickerOpen ? 'Close' : '+ Attach'} </button> </div> ${pickerHtml} ${itemsHtml} </section>;
}
​/* ---------- Public Module Interface ---------- */
window.JonathanModules.media = {
async load(ctx) {
injectStyles();
state.items = await ctx.db.getAll(ctx.STORES.MEDIA_LIBRARY);
state.attachments = await ctx.db.getAll(ctx.STORES.SLOT_ATTACHMENTS);
},
​render(ctx) {
return renderLibraryTab(ctx);
},
​bindEvents(container, ctx) {
const openUpload = () => {
state.showUploadForm = true;
state.pendingFile = null;
state.draftTitle = '';
state.draftNotes = '';
state.draftType = 'photo';
ctx.rerender();
};
​const addBtn = container.querySelector('#media-open-upload');
const emptyAddBtn = container.querySelector('#media-empty-add');
if (addBtn) addBtn.addEventListener('click', openUpload);
if (emptyAddBtn) emptyAddBtn.addEventListener('click', openUpload);
​const cancelBtn = container.querySelector('#media-cancel-upload');
if (cancelBtn) {
cancelBtn.addEventListener('click', () => {
state.showUploadForm = false;
state.pendingFile = null;
ctx.rerender();
});
}
​const fileInput = container.querySelector('#media-file-input');
if (fileInput) {
fileInput.addEventListener('change', () => {
const file = fileInput.files?.[0];
if (!file) return;
state.pendingFile = file;
state.draftType = detectMediaType(file);
if (!state.draftTitle) {
state.draftTitle = file.name.replace(/.[^/.]+$/, '');
}
if (file.size > 30 * 1024 * 1024) {
ctx.showToast('Large file (>30 MB): may take a moment to save in browser.');
}
const titleEl = container.querySelector('#media-title-input');
const typeEl = container.querySelector('#media-type-select');
if (titleEl && !titleEl.value.trim()) titleEl.value = state.draftTitle;
if (typeEl) typeEl.value = state.draftType;
});
}
​const form = container.querySelector('#media-upload-form');
if (form) {
form.addEventListener('submit', async (e) => {
e.preventDefault();
const title = container.querySelector('#media-title-input').value.trim();
const type = container.querySelector('#media-type-select').value;
const notes = container.querySelector('#media-notes-input').value.trim();
​if (!state.pendingFile) {
ctx.showToast('Please choose a photo, video, or song file first.');
return;
}
if (!title) {
ctx.showToast('Please enter a title.');
return;
}
​const record = {
id: ctx.db.generateId('media'),
title,
type,
notes,
fileName: state.pendingFile.name,
mimeType: state.pendingFile.type || '',
size: state.pendingFile.size || 0,
blob: state.pendingFile,
filePath: '',
createdAt: new Date().toISOString()
};
​try {
await ctx.db.put(ctx.STORES.MEDIA_LIBRARY, record);
state.showUploadForm = false;
state.pendingFile = null;
state.draftTitle = '';
state.draftNotes = '';
await ctx.refreshData();
ctx.rerender();
ctx.showToast('Saved to Media Library!');
} catch (err) {
ctx.showToast('Could not save file (storage may be full).');
}
});
}
​container.querySelectorAll('[data-media-filter]').forEach((btn) => {
btn.addEventListener('click', () => {
state.filterType = btn.dataset.mediaFilter;
state.confirmDeleteId = null;
ctx.rerender();
});
});
​container.querySelectorAll('[data-media-del]').forEach((btn) => {
btn.addEventListener('click', () => {
state.confirmDeleteId = btn.dataset.mediaDel;
ctx.rerender();
});
});
​container.querySelectorAll('[data-media-confirm-del]').forEach((btn) => {
btn.addEventListener('click', async () => {
const mediaId = btn.dataset.mediaConfirmDel;
revokeMediaUrl(mediaId);
await ctx.db.delete(ctx.STORES.MEDIA_LIBRARY, mediaId);
const links = await ctx.db.getByIndex(ctx.STORES.SLOT_ATTACHMENTS, 'by_media', mediaId);
for (const link of links) {
await ctx.db.delete(ctx.STORES.SLOT_ATTACHMENTS, link.id);
}
state.confirmDeleteId = null;
await ctx.refreshData();
ctx.rerender();
ctx.showToast('Media deleted.');
});
});
},
​renderSlotWidget(slot, ctx) {
return renderSlotWidget(slot, ctx);
},
​bindSlotWidget(container, slot, ctx) {
const openBtn = container.querySelector('[data-slot-open-picker]');
if (openBtn) {
openBtn.addEventListener('click', () => {
state.openPickerSlotId = state.openPickerSlotId === slot.id ? null : slot.id;
ctx.rerender();
});
}
​const closeBtn = container.querySelector('[data-slot-close-picker]');
if (closeBtn) {
closeBtn.addEventListener('click', () => {
state.openPickerSlotId = null;
ctx.rerender();
});
}
​const gotoMediaBtn = container.querySelector('[data-slot-goto-media]');
if (gotoMediaBtn) {
gotoMediaBtn.addEventListener('click', () => {
state.openPickerSlotId = null;
ctx.switchTab('media');
});
}
​container.querySelectorAll('[data-slot-toggle-media]').forEach((btn) => {
btn.addEventListener('click', async () => {
const mediaId = btn.dataset.slotToggleMedia;
const existing = state.attachments.find(
(a) => a.slotId === slot.id && a.mediaId === mediaId
);
if (existing) {
await ctx.db.delete(ctx.STORES.SLOT_ATTACHMENTS, existing.id);
ctx.showToast('Removed from slot.');
} else {
await ctx.db.put(ctx.STORES.SLOT_ATTACHMENTS, {
id: ctx.db.generateId('att'),
slotId: slot.id,
mediaId,
createdAt: new Date().toISOString()
});
ctx.showToast('Attached to slot!');
}
await ctx.refreshData();
ctx.rerender();
});
});
​container.querySelectorAll('[data-slot-detach]').forEach((btn) => {
btn.addEventListener('click', async () => {
await ctx.db.delete(ctx.STORES.SLOT_ATTACHMENTS, btn.dataset.slotDetach);
await ctx.refreshData();
ctx.rerender();
ctx.showToast('Detached from slot.');
});
});
}
};
})();
