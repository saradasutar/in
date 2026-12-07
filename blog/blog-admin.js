(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const {node, image, when, renderArticle} = window.SaradaBlog;
  const photoLimit = 4;

  function jpeg(imageElement, maxEdge, maxBytes) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', {alpha: false});
    let scale = Math.min(1, maxEdge / Math.max(imageElement.naturalWidth, imageElement.naturalHeight));
    for (let attempt = 0; attempt < 4; attempt++) {
      canvas.width = Math.max(1, Math.round(imageElement.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(imageElement.naturalHeight * scale));
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(imageElement, 0, 0, canvas.width, canvas.height);
      for (const quality of [.84, .72, .60]) {
        const data = canvas.toDataURL('image/jpeg', quality).split(',')[1];
        const size = data ? (data.length / 4) * 3 - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0) : Infinity;
        if (size <= maxBytes) return data;
      }
      scale *= .7;
    }
    throw new Error('This photo could not be resized. Choose a smaller image.');
  }

  async function preparePhoto(file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 30 * 1024 * 1024) {
      throw new Error('Choose JPEG, PNG or WebP photos up to 30 MB each.');
    }
    const url = URL.createObjectURL(file);
    try {
      const source = new Image();
      source.src = url;
      await source.decode();
      const thumb = jpeg(source, 500, 36 * 1024);
      return {full: jpeg(source, 1600, 360 * 1024), thumb, data: thumb, alt: '', caption: ''};
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function init(request) {
    let active = null;
    let photos = [];
    let dirty = false;
    let busy = false;
    let available = false;
    let loaded = false;
    let savedPosts = [];
    let generation = 0;
    const form = $('blogEditor');
    const panel = $('blogPanel');
    const message = text => {
      $('blogAdminStatus').textContent = form.hidden ? text : '';
      $('blogEditorMessage').textContent = form.hidden ? '' : text;
    };

    function controls() {
      $('blogFields').disabled = busy;
      $('blogNew').disabled = busy || !available;
      $('blogReload').disabled = busy;
      $('blogQuick').disabled = busy;
      for (const button of $('blogAdminList').querySelectorAll('button')) button.disabled = busy;
    }

    function reset() {
      generation++;
      active = null;
      photos = [];
      dirty = false;
      busy = false;
      available = false;
      loaded = false;
      savedPosts = [];
      form.reset();
      form.hidden = true;
      panel.open = false;
      $('blogPhotoEdits').replaceChildren();
      $('blogAdminList').replaceChildren();
      $('blogSearch').value = '';
      $('blogListHint').textContent = '';
      $('blogFinder').hidden = true;
      $('blogPreviewPost').replaceChildren();
      message('');
      controls();
    }

    async function run(work) {
      if (busy) return;
      const current = generation;
      const stillCurrent = () => current === generation;
      busy = true;
      controls();
      try {
        await work(stillCurrent);
      } catch (error) {
        if (stillCurrent()) message(error.message || 'The request could not be completed.');
      } finally {
        if (stillCurrent()) {
          busy = false;
          controls();
        }
      }
    }

    async function loadList(stillCurrent, keepStatus = false) {
      if (!keepStatus) message('Loading posts…');
      let data;
      try {
        data = await request('blogAdminList');
      } catch (error) {
        if (!stillCurrent()) return;
        if (error.message === 'Unknown action.') {
          loaded = true;
          available = false;
          message('To start posting, update the existing Apps Script deployment to version 1.2, then reload posts.');
          return;
        }
        throw error;
      }
      if (!stillCurrent()) return;
      loaded = true;
      available = true;
      savedPosts = data.posts;
      $('blogFinder').hidden = false;
      renderList();
      if (!keepStatus) message('');
    }

    function renderList() {
      const query = $('blogSearch').value.trim().toLowerCase();
      const matches = savedPosts.filter(post => `${post.title} ${post.category} ${post.state}`.toLowerCase().includes(query));
      const list = $('blogAdminList');
      list.replaceChildren();
      $('blogListHint').textContent = matches.length ? '' : (query ? 'No matching posts.' : 'No saved posts yet.');
      for (const post of matches) {
        const row = node('li');
        const label = node('div');
        label.append(node('strong', '', post.title));
        const status = node('small', '', post.category + ' · ' + post.state);
        const date = when(post.updatedAt);
        if (date) status.append(' · ', date);
        label.append(status);
        const edit = node('button', 'secondary', 'Edit');
        edit.type = 'button';
        edit.disabled = busy;
        edit.setAttribute('aria-label', 'Edit ' + post.title);
        edit.onclick = () => {
          if (dirty && !confirm('Discard unsaved edits before opening this post?')) return;
          run(async current => {
            message('Opening post…');
            const entry = await request('blogAdminGet', {id: post.id});
            if (current()) {
              open(entry);
              message('');
            }
          });
        };
        row.append(label, edit);
        list.append(row);
      }
    }

    function markDirty() {
      dirty = true;
      $('blogEditorState').textContent = 'Unsaved changes';
      $('blogEditorState').classList.add('is-unsaved');
    }

    function renderPhotos() {
      $('blogPhotoEdits').replaceChildren();
      for (const [index, photo] of photos.entries()) {
        const row = node('li', 'blog-photo-edit');
        const preview = image(photo) || node('p', '', 'Preview unavailable');
        const fields = node('div');
        const altLabel = node('label', '', 'Image description');
        const alt = node('input');
        alt.id = 'blogAlt' + index;
        alt.maxLength = 160;
        alt.required = true;
        alt.value = photo.alt;
        altLabel.htmlFor = alt.id;
        alt.oninput = () => { photo.alt = alt.value; };
        const captionLabel = node('label', '', 'Caption (optional)');
        const caption = node('input');
        caption.id = 'blogCaption' + index;
        caption.maxLength = 200;
        caption.value = photo.caption;
        captionLabel.htmlFor = caption.id;
        caption.oninput = () => { photo.caption = caption.value; };
        const actions = node('div', 'actions');
        if (index > 0) {
          const cover = node('button', 'secondary', 'Use as cover');
          cover.type = 'button';
          cover.onclick = () => {
            photos.splice(index, 1);
            photos.unshift(photo);
            markDirty();
            renderPhotos();
            message('Cover photo selected for this draft.');
          };
          actions.append(cover);
        } else {
          actions.append(node('span', 'muted', 'Cover photo'));
        }
        const remove = node('button', 'secondary', 'Remove photo');
        remove.type = 'button';
        remove.onclick = () => {
          photos.splice(index, 1);
          markDirty();
          renderPhotos();
        };
        actions.append(remove);
        fields.append(altLabel, alt, captionLabel, caption, actions);
        row.append(preview, fields);
        $('blogPhotoEdits').append(row);
      }
      $('blogPhotoCount').textContent = `${photos.length} of ${photoLimit} photos · The first photo is your cover.`;
      $('blogPick').disabled = photos.length >= photoLimit;
      if ($('blogPreviewBox').open) renderPreview();
    }

    function open(entry, focus = true) {
      active = entry;
      photos = entry.photos.map(photo => ({...photo}));
      dirty = false;
      form.reset();
      $('blogTitleInput').value = entry.title;
      $('blogCategory').value = entry.category;
      $('blogBody').value = entry.body;
      $('blogPublish').textContent = entry.publishedAt ? 'Publish changes' : 'Publish post';
      $('blogUnpublish').hidden = !entry.publishedAt;
      $('blogOpenPublic').hidden = !entry.publishedAt;
      $('blogEditorTitle').textContent = entry.revision ? 'Edit post' : 'Write a post';
      $('blogEditorState').textContent = entry.state;
      $('blogEditorState').classList.remove('is-unsaved');
      $('blogPreviewBox').open = false;
      $('blogPreviewPost').replaceChildren();
      if (entry.publishedAt) $('blogOpenPublic').href = './blog/?post=' + encodeURIComponent(entry.slug);
      renderPhotos();
      form.hidden = false;
      if (focus) $('blogTitleInput').focus();
    }

    function fields() {
      return {
        title: $('blogTitleInput').value.trim(), category: $('blogCategory').value,
        body: $('blogBody').value.trim()
      };
    }

    panel.addEventListener('toggle', () => {
      if (panel.open && !loaded) run(current => loadList(current));
    });
    $('blogNav').addEventListener('click', () => { panel.open = true; });
    function startDraft() {
      if (dirty && !confirm('Discard unsaved edits before starting a new post?')) return;
      open({id: 'p-' + crypto.randomUUID().replaceAll('-', ''), revision: 0, title: '', category: 'Articles', body: '', state: 'New draft', photos: []});
      message('');
    }

    $('blogReload').onclick = () => run(current => loadList(current));
    $('blogSearch').oninput = renderList;
    $('blogNew').onclick = startDraft;
    $('blogQuick').onclick = () => {
      panel.open = true;
      panel.scrollIntoView({block: 'start'});
      if (available) {
        startDraft();
      } else {
        run(async current => {
          await loadList(current);
          if (current() && available) startDraft();
        });
      }
    };

    function addPhotos(picked) {
      if (!picked.length) return;
      if (photos.length + picked.length > photoLimit) {
        message('Choose up to four photos per post.');
        return;
      }
      run(async current => {
        message('Preparing photos…');
        const prepared = [];
        for (const file of picked) prepared.push(await preparePhoto(file));
        if (!current()) return;
        photos.push(...prepared);
        markDirty();
        renderPhotos();
        message('Add a short description for each photo.');
      });
    }
    $('blogPick').onclick = () => $('blogFiles').click();
    $('blogFiles').onchange = () => {
      const picked = Array.from($('blogFiles').files);
      $('blogFiles').value = '';
      addPhotos(picked);
    };
    const dropZone = $('blogDropZone');
    dropZone.addEventListener('dragover', event => {
      event.preventDefault();
      if (!busy) dropZone.classList.add('is-drop');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-drop'));
    dropZone.addEventListener('drop', event => {
      event.preventDefault();
      dropZone.classList.remove('is-drop');
      if (!busy) addPhotos(Array.from(event.dataTransfer.files));
    });
    function renderPreview() {
      const content = fields();
      renderArticle($('blogPreviewPost'), {...content, title: content.title || 'Untitled post', photos}, 'h3');
    };
    $('blogPreviewBox').addEventListener('toggle', () => { if ($('blogPreviewBox').open) renderPreview(); });
    form.addEventListener('input', event => {
      if (event.target === $('blogFiles')) return;
      markDirty();
      if ($('blogPreviewBox').open) renderPreview();
    });

    async function submitPost(publish, current) {
      const content = fields();
      if (publish && ((!content.body && !photos.length) || (content.category === 'Photos' && !photos.length))) {
        message(content.category === 'Photos' ? 'Add a photo before publishing.' : 'Add some text or a photo before publishing.');
        return;
      }
      message(publish ? 'Publishing post…' : 'Saving draft…');
      const entry = await request('blogSave', {
        ...content,
        id: active.id, revision: active.revision, publish,
        photos: photos.map(({id, full, thumb, alt, caption}) =>
          id ? {id, alt, caption} : {full, thumb, alt, caption})
      });
      if (!current()) return;
      open(entry, false);
      const status = publish ? 'Published. Use View live post to open the shareable page.'
        : (entry.publishedAt ? 'Draft saved. Readers still see the published version.' : 'Draft saved. It is private until you publish.');
      message(status);
      try {
        await loadList(current, true);
      } catch (_) {
        if (current()) message(status + ' Use Reload posts to refresh the list.');
      }
    }

    form.onsubmit = event => {
      event.preventDefault();
      const publish = event.submitter?.value === 'publish';
      run(current => submitPost(publish, current));
    };
    $('blogUnpublish').onclick = () => {
      if (!active?.publishedAt || busy) return;
      if (dirty) {
        message('Save the latest draft before unpublishing.');
        return;
      }
      if (!confirm('Remove this post from the public blog and keep it as a draft?')) return;
      run(async current => {
        const entry = await request('blogUnpublish', {id: active.id, revision: active.revision});
        if (!current()) return;
        open(entry, false);
        message('Unpublished. The draft is still available here.');
        try {
          await loadList(current, true);
        } catch (_) {
          if (current()) message('Unpublished. Use Reload posts to refresh the list.');
        }
      });
    };

    controls();
    return {
      reset,
      hasUnsavedChanges: () => dirty,
      openFromLink() {
        if (location.hash !== '#blogPanel') return;
        panel.open = true;
        panel.scrollIntoView({block: 'start'});
      }
    };
  }

  window.SaradaBlogAdmin = {init};
})();
