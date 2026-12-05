/* ============================================================
   JONATHAN — TASK 1.5: LOCAL MEDIA LIBRARY & SLOT ATTACHMENTS
   (Photos, Videos, Exercise Material & Songs — 100% Offline)
   ============================================================ */
(function () {
  window.JonathanModules = window.JonathanModules || {};

  const MEDIA_STYLES = `
    .media-filter-bar {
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

    .media-filter-btn {
      padding: 8px 4px;
      border-radius: 9px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      text-align: center;
    }

    .media-filter-btn.active {
      background: var(--primary);
      color: #ffffff;
    }

    .media-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
    }

    .media-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .media-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      box-shadow: var(--shadow);
    }

    .media-card-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 8px;
    }

    .media-title {
      font-size: 0.96rem;
      font-weight: 700;
      color: var(--text);
      word-break: break-word;
    }

    .media-meta {
      font-size: 0.76rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .media-type-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .media-type-photo { background: #e0f2fe; color: #0369a1; }
    .media-type-video { background: #ede9fe; color: #5b21b6; }
    .media-type-song  { background: #dcfce7; color: #15803d; }

    .media-notes {
      font-size: 0.86rem;
      color: var(--text);
      background: var(--surface-soft);
      border-radius: 9px;
      padding: 9px 11px;
      margin-bottom: 10px;
      white-space: pre-wrap;
    }

    .media-preview-img {
      width: 100%;
      max-height: 280px;
      object-fit: contain;
      background: #0f172a;
      border-radius: 10px;
      display: block;
      margin-bottom: 10px;
    }

    .media-preview-video {
      width: 100%;
      max-height: 280px;
      background: #0f172a;
      border-radius: 10px;
      display: block;
      margin-bottom: 10px;
    }

    .media-preview-audio {
      width: 100%;
      margin-bottom: 10px;
    }

    .media-card-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }

    .media-dropzone {
      border: 2px dashed #93c5fd;
      border-radius: 12px;
      background: var(--accent-soft);
      padding: 16px;
      text-align: center;
      margin-bottom: 14px;
    }

    .media-file-input {
      width: 100%;
      margin-top: 8px;
      font-size: 0.85rem;
    }

    .media-storage-note {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-top: 6px;
    }

    .attach-picker-box {
      margin-top: 12px;
      padding: 12px;
      border-radius: 10px;
      border: 1px dashed var(--border);
      background: var(--surface-soft);
    }

    .attach-option-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--surface);
      border: 1px solid var(--border);
      margin-top: 8px;
    }

    .attach-list-item {
      margin-top: 12px;
      padding: 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--surface-soft);
    }
  `;

  function injectStyles() {
    if (document.getElementById('jonathan-media-styles')) return;
    const style = document.createElement('style');
    style.id = 'jonathan-media-styles';
    style.textContent = MEDIA_STYLES;
    document.head.appendChild(style);
  }

  /* ---------- Object URL Cache ---------- */
  const urlCache = new Map();

  function getMediaUrl(item) {
    if (!item || !item.blob) return '';
    if (urlCache.has(item.id)) return urlCache.get(item.id);
    try {
      const url = URL.createObjectURL(item.blob);
      urlCache.set(item.id, url);
      return url;
    } catch (_) {
      return '';
    }
  }

  function revokeMediaUrl(id) {
    if (urlCache.has(id)) {
      try { URL.revokeObjectURL(urlCache.get(id)); } catch (_) {}
      urlCache.delete(id);
    }
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  }

  function detectMediaType(file) {
    const mime = (file?.type || '').toLowerCase();
    const name = (file?.name || '').toLowerCase();
    if (mime.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|bmp|heic)$/.test(name)) return 'photo';
    if (mime.startsWith('video/') || /\.(mp4|webm|mov|mkv|3gp|m4v)$/.test(name)) return 'video';
    if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/.test(name)) return 'song';
    return 'photo';
  }

  function stripExtension(filename = '') {
    return filename.replace(/\.[^/.]+$/, '').trim();
  }

  function typeMeta(type) {
    if (type === 'video') return { icon: '🎬', label: 'Video', cls: 'media-type-video' };
    if (type === 'song') return { icon: '🎵', label: 'Song', cls: 'media-type-song' };
    return { icon: '🖼️', label: 'Photo', cls: 'media-type-photo' };
  }

  /* ---------- Module State ---------- */
  const state = {
    items: [],
    attachments: [],
    filter: 'all', // 'all' | 'photo' | 'video' | 'song'
    mode: 'list',  // 'list' | 'add'
    confirmDeleteId: null,
    pickerOpenForSlot: null,
    pendingFile: null,
    draftTitle: '',
    draftType: 'photo',
    draftNotes: ''
  };

  function renderPreview(item, ctx) {
    const url = getMediaUrl(item);
    if (!url) {
      return '<p class="muted" style="font-size:0.82rem;margin-bottom:8px;">Preview unavailable on this device.</p>';
    }
    if (item.type === 'photo') {
      return `<img class="media-preview-img" src="${url}" alt="${ctx.escapeHtml(item.title)}" loading="lazy" />`;
    }
    if (item.type === 'video') {
      return `<video class="media-preview-video" src="${url}" controls playsinline preload="metadata"></video>`;
    }
    return `<audio class="media-preview-audio" src="${url}" controls preload="metadata"></audio>`;
  }

  /* ---------- Library Tab Views ---------- */
  function renderAddForm(ctx) {
    const fileInfo = state.pendingFile
      ? `<div class="badge-ok" style="margin-top:8px;">Selected: ${ctx.escapeHtml(state.pendingFile.name)} (${formatBytes(state.pendingFile.size)})</div>`
      : '';

    return `
      <div class="back-bar">
        <button type="button" id="btn-media-cancel-add" class="btn-back">← Library</button>
        <span class="muted" style="font-weight:600;">Add Local Media</span>
      </div>

      <form id="media-add-form" class="card">
        <div class="media-dropzone">
          <div style="font-size:1.6rem;margin-bottom:4px;">📂</div>
          <div style="font-weight:700;color:var(--primary);font-size:0.94rem;">Pick a photo, video, or song from your phone</div>
          <input
            id="media-file-input"
            class="media-file-input"
            type="file"
            accept="image/*,video/*,audio/*"
          />
          ${fileInfo}
          <div class="media-storage-note">Stored privately on your phone only. Works offline.</div>
        </div>

        <div class="form-group">
          <label class="form-label" for="media-title-input">Title *</label>
          <input
            id="media-title-input"
            class="form-input"
            type="text"
            required
            placeholder="e.g., Morning Stretch, Push-ups Form, Worship Song"
            value="${ctx.escapeHtml(state.draftTitle)}"
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="media-type-select">Type</label>
          <select id="media-type-select" class="form-select">
            <option value="photo" ${state.draftType === 'photo' ? 'selected' : ''}>🖼️ Photo</option>
            <option value="video" ${state.draftType === 'video' ? 'selected' : ''}>🎬 Video</option>
            <option value="song" ${state.draftType === 'song' ? 'selected' : ''}>🎵 Song / Audio</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="media-notes-input">Notes / Instructions (optional)</label>
          <textarea
            id="media-notes-input"
            class="form-textarea"
            placeholder="e.g., 3 sets of 12 reps, play during warm-up..."
          >${ctx.escapeHtml(state.draftNotes)}</textarea>
        </div>

        <div class="btn-row">
          <button type="submit" class="btn btn-primary" style="flex:1;">Save to Library</button>
        </div>
      </form>
    `;
  }

  function renderLibraryList(ctx) {
    const counts = {
      all: state.items.length,
      photo: state.items.filter((i) => i.type === 'photo').length,
      video: state.items.filter((i) => i.type === 'video').length,
      song: state.items.filter((i) => i.type === 'song').length
    };

    const filtered = state.filter === 'all'
      ? state.items
      : state.items.filter((i) => i.type === state.filter);

    const sorted = [...filtered].sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );

    const totalSize = state.items.reduce((sum, i) => sum + (Number(i.size) || 0), 0);

    const listHtml =
      sorted.length === 0
        ? `<section class="card empty-state">
             <div class="empty-icon">🎵</div>
             <div class="empty-title">${state.items.length === 0 ? 'Your local media library is empty' : 'No files in this category yet'}</div>
             <p class="muted">Save your own exercise photos, workout videos, or songs here. You can play them directly or attach them to any daily slot.</p>
             <div class="btn-row" style="justify-content:center;">
               <button type="button" id="btn-media-empty-add" class="btn btn-primary">+ Add Media File</button>
             </div>
           </section>`
        : `<div class="media-grid">
             ${sorted
               .map((item) => {
                 const meta = typeMeta(item.type);
                 const attachedCount = state.attachments.filter((a) => a.mediaId === item.id).length;
                 const isConfirming = state.confirmDeleteId === item.id;
                 return `
                   <article class="media-card">
                     <div class="media-card-top">
                       <div style="min-width:0;">
                         <div class="media-title">${ctx.escapeHtml(item.title)}</div>
                         <div class="media-meta">
                           ${formatBytes(item.size)}
                           ${attachedCount > 0 ? ` • Attached to ${attachedCount} ${attachedCount === 1 ? 'slot' : 'slots'}` : ''}
                         </div>
                       </div>
                       <span class="media-type-badge ${meta.cls}">${meta.icon} ${meta.label}</span>
                     </div>

                     ${item.notes ? `<div class="media-notes">${ctx.escapeHtml(item.notes)}</div>` : ''}
                     ${renderPreview(item, ctx)}

                     <div class="media-card-actions">
                       <span class="muted" style="font-size:0.76rem;">${ctx.escapeHtml(item.fileName || '')}</span>
                       ${
                         isConfirming
                           ? `<button type="button" class="btn btn-danger" style="padding:6px 10px;font-size:0.78rem;" data-media-confirm-del="${item.id}">Tap to Delete</button>`
                           : `<button type="button" class="btn btn-soft" style="padding:6px 10px;font-size:0.78rem;color:var(--danger);" data-media-del="${item.id}">Delete</button>`
                       }
                     </div>
                   </article>
                 `;
               })
               .join('')}
           </div>`;

    return `
      <div class="media-toolbar">
        <div>
          <div class="card-title">Local Media Library</div>
          <div class="muted" style="font-size:0.78rem;">${counts.all} files • ${formatBytes(totalSize)} stored offline</div>
        </div>
        <button type="button" id="btn-media-open-add" class="btn btn-primary">+ Add File</button>
      </div>

      <div class="media-filter-bar">
        <button type="button" class="media-filter-btn ${state.filter === 'all' ? 'active' : ''}" data-media-filter="all">All (${counts.all})</button>
        <button type="button" class="media-filter-btn ${state.filter === 'photo' ? 'active' : ''}" data-media-filter="photo">🖼️ ${counts.photo}</button>
        <button type="button" class="media-filter-btn ${state.filter === 'video' ? 'active' : ''}" data-media-filter="video">🎬 ${counts.video}</button>
        <button type="button" class="media-filter-btn ${state.filter === 'song' ? 'active' : ''}" data-media-filter="song">🎵 ${counts.song}</button>
      </div>

      ${listHtml}
    `;
  }

  /* ---------- Slot Detail Attachments Widget ---------- */
  function renderSlotWidget(slot, ctx) {
    injectStyles();
    const links = state.attachments.filter((a) => a.slotId === slot.id);
    const attachedIds = new Set(links.map((a) => a.mediaId));
    const attachedItems = links
      .map((link) => {
        const media = state.items.find((m) => m.id === link.mediaId);
        return media ? { link, media } : null;
      })
      .filter(Boolean);

    const pickerOpen = state.pickerOpenForSlot === slot.id;
    const unattached = state.items.filter((m) => !attachedIds.has(m.id));

    const pickerHtml = pickerOpen
      ? `<div class="attach-picker-box">
           <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
             <strong style="font-size:0.86rem;color:var(--primary);">Pick from your Media Library</strong>
             <button type="button" class="btn btn-soft" style="padding:4px 9px;font-size:0.76rem;" data-slot-close-picker>Close</button>
           </div>
           ${
             unattached.length === 0
               ? `<p class="muted" style="font-size:0.82rem;margin-top:8px;">
                    ${state.items.length === 0 ? 'No media in your library yet. Add exercise photos, videos, or songs in the Media tab first.' : 'All items in your Media Library are already attached to this slot.'}
                  </p>
                  <div class="btn-row">
                    <button type="button" class="btn btn-primary" style="padding:7px 12px;font-size:0.82rem;" data-slot-goto-media>Open Media Library →</button>
                  </div>`
               : unattached
                   .map((m) => {
                     const meta = typeMeta(m.type);
                     return `
                       <div class="attach-option-row">
                         <div style="min-width:0;">
                           <div style="font-size:0.86rem;font-weight:600;color:var(--text);">${meta.icon} ${ctx.escapeHtml(m.title)}</div>
                           <div class="media-meta">${meta.label} • ${formatBytes(m.size)}</div>
                         </div>
                         <button type="button" class="btn btn-primary" style="padding:6px 11px;font-size:0.78rem;" data-slot-attach-media="${m.id}">Attach</button>
                       </div>
                     `;
                   })
                   .join('')
           }
         </div>`
      : '';

    const attachedHtml =
      attachedItems.length === 0
        ? `<p class="muted" style="font-size:0.86rem;">No photos, videos, or songs attached yet. Attach exercise guides or music so they open right here.</p>`
        : attachedItems
            .map(({ link, media }) => {
              const meta = typeMeta(media.type);
              return `
                <div class="attach-list-item">
                  <div class="media-card-top">
                    <div style="min-width:0;">
                      <div class="media-title">${meta.icon} ${ctx.escapeHtml(media.title)}</div>
                      <div class="media-meta">${meta.label} • ${formatBytes(media.size)}</div>
                    </div>
                    <button type="button" class="btn btn-soft" style="padding:5px 9px;font-size:0.75rem;color:var(--danger);" data-slot-detach-link="${link.id}">Remove</button>
                  </div>
                  ${media.notes ? `<div class="media-notes">${ctx.escapeHtml(media.notes)}</div>` : ''}
                  ${renderPreview(media, ctx)}
                </div>
              `;
            })
            .join('');

    return `
      <section class="detail-module">
        <div class="card-header" style="margin-bottom:8px;">
          <div class="card-title">📎 Media Attachments (${attachedItems.length})</div>
          <button type="button" class="btn btn-soft" style="padding:5px 10px;font-size:0.78rem;" data-slot-toggle-picker>
            ${pickerOpen ? 'Done' : '+ Attach'}
          </button>
        </div>
        ${attachedHtml}
        ${pickerHtml}
      </section>
    `;
  }

  /* ---------- Public Module Interface ---------- */
  window.JonathanModules.media = {
    async load(ctx) {
      injectStyles();
      state.items = await ctx.db.getAll(ctx.STORES.MEDIA_LIBRARY);
      state.attachments = await ctx.db.getAll(ctx.STORES.SLOT_ATTACHMENTS);
    },

    renderLibrary(ctx) {
      injectStyles();
      if (state.mode === 'add') return renderAddForm(ctx);
      return renderLibraryList(ctx);
    },

    bindLibrary(container, ctx) {
      if (state.mode === 'add') {
        const cancelBtn = container.querySelector('#btn-media-cancel-add');
        if (cancelBtn) {
          cancelBtn.addEventListener('click', () => {
            state.mode = 'list';
            state.pendingFile = null;
            state.draftTitle = '';
            state.draftNotes = '';
            ctx.rerender();
          });
        }

        const fileInput = container.querySelector('#media-file-input');
        const titleInput = container.querySelector('#media-title-input');
        const typeSelect = container.querySelector('#media-type-select');
        const notesInput = container.querySelector('#media-notes-input');

        if (fileInput) {
          fileInput.addEventListener('change', () => {
            const file = fileInput.files && fileInput.files[0];
            if (!file) return;
            state.pendingFile = file;
            state.draftType = detectMediaType(file);
            if (!titleInput.value.trim()) {
              state.draftTitle = stripExtension(file.name);
            } else {
              state.draftTitle = titleInput.value;
            }
            if (notesInput) state.draftNotes = notesInput.value;
            if (file.size > 30 * 1024 * 1024) {
              ctx.showToast('Large file (>30 MB): browser storage may be limited on web preview.');
            }
            ctx.rerender();
          });
        }

        const form = container.querySelector('#media-add-form');
        if (form) {
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!state.pendingFile) {
              ctx.showToast('Please choose a photo, video, or song first.');
              return;
            }
            const title = (titleInput?.value || '').trim() || stripExtension(state.pendingFile.name) || 'Untitled Media';
            const type = typeSelect?.value || detectMediaType(state.pendingFile);
            const notes = (notesInput?.value || '').trim();

            try {
              const record = {
                id: ctx.db.generateId('media'),
                title,
                type,
                notes,
                fileName: state.pendingFile.name,
                mimeType: state.pendingFile.type || '',
                size: state.pendingFile.size || 0,
                filePath: '',
                blob: state.pendingFile,
                createdAt: new Date().toISOString()
              };
              await ctx.db.put(ctx.STORES.MEDIA_LIBRARY, record);
              state.mode = 'list';
              state.pendingFile = null;
              state.draftTitle = '';
              state.draftNotes = '';
              await ctx.refreshData();
              ctx.rerender();
              ctx.showToast('Saved to local Media Library!');
            } catch (err) {
              ctx.showToast('Could not save file (storage may be full).');
            }
          });
        }
        return;
      }

      // Library List Mode
      const openAdd = () => {
        state.mode = 'add';
        state.pendingFile = null;
        state.draftTitle = '';
        state.draftType = state.filter === 'all' ? 'photo' : state.filter;
        state.draftNotes = '';
        state.confirmDeleteId = null;
        ctx.rerender();
      };

      const addBtn = container.querySelector('#btn-media-open-add');
      const emptyAddBtn = container.querySelector('#btn-media-empty-add');
      if (addBtn) addBtn.addEventListener('click', openAdd);
      if (emptyAddBtn) emptyAddBtn.addEventListener('click', openAdd);

      container.querySelectorAll('[data-media-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.filter = btn.dataset.mediaFilter;
          state.confirmDeleteId = null;
          ctx.rerender();
        });
      });

      container.querySelectorAll('[data-media-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.confirmDeleteId = btn.dataset.mediaDel;
          ctx.rerender();
        });
      });

      container.querySelectorAll('[data-media-confirm-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.mediaConfirmDel;
          await ctx.db.delete(ctx.STORES.MEDIA_LIBRARY, id);
          revokeMediaUrl(id);
          const links = await ctx.db.getByIndex(ctx.STORES.SLOT_ATTACHMENTS, 'by_media', id);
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

    renderSlotWidget(slot, ctx) {
      return renderSlotWidget(slot, ctx);
    },

    bindSlotWidget(container, slot, ctx) {
      const toggleBtn = container.querySelector('[data-slot-toggle-picker]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          state.pickerOpenForSlot = state.pickerOpenForSlot === slot.id ? null : slot.id;
          ctx.rerender();
        });
      }

      const closeBtn = container.querySelector('[data-slot-close-picker]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          state.pickerOpenForSlot = null;
          ctx.rerender();
        });
      }

      const gotoMediaBtn = container.querySelector('[data-slot-goto-media]');
      if (gotoMediaBtn) {
        gotoMediaBtn.addEventListener('click', () => {
          state.pickerOpenForSlot = null;
          state.mode = 'add';
          ctx.switchTab('media');
        });
      }

      container.querySelectorAll('[data-slot-attach-media]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const mediaId = btn.dataset.slotAttachMedia;
          const record = {
            id: ctx.db.generateId('att'),
            slotId: slot.id,
            mediaId,
            createdAt: new Date().toISOString()
          };
          await ctx.db.put(ctx.STORES.SLOT_ATTACHMENTS, record);
          await ctx.refreshData();
          ctx.rerender();
          ctx.showToast('Attached to slot!');
        });
      });

      container.querySelectorAll('[data-slot-detach-link]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await ctx.db.delete(ctx.STORES.SLOT_ATTACHMENTS, btn.dataset.slotDetachLink);
          await ctx.refreshData();
          ctx.rerender();
          ctx.showToast('Removed from slot.');
        });
      });
    }
  };
})();
