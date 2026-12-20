(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const {node, hasImage, image, metadata, renderArticle} = window.SaradaBlog;
  const parameters = new URLSearchParams(location.search);
  const slug = parameters.get('post');
  const sample = slug === null && parameters.get('preview') === 'post';
  const categories = new Map([['Articles', 'articles'], ['Photos', 'photos'], ['Site Updates', 'site-updates']]);
  const filters = [...document.querySelectorAll('[data-category]')];
  let category = [...categories].find(([, key]) => key === parameters.get('category'))?.[0] || '';
  let nextOffset = null;
  let loading = false;
  let gallery = [];
  let galleryIndex = 0;

  async function request(action, fields) {
    const config = await fetch('../india-config.json', {cache: 'no-store'});
    if (!config.ok) throw new Error('Configuration unavailable.');
    const {backendUrl: endpoint} = await config.json();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint || '')) {
      throw new Error('Blog not available yet.');
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'},
        credentials: 'omit', signal: controller.signal,
        body: JSON.stringify({action, ...fields})
      });
      if (!response.ok) throw new Error('Request failed.');
      const result = await response.json();
      // Older deployments treat these public actions as protected.
      if (result.error === 'AUTH_REQUIRED' || result.error === 'Unknown action.') {
        return action === 'blogGet' ? {post: null} : {posts: [], nextOffset: null};
      }
      if (!result.ok) throw new Error('Request failed.');
      return result.data;
    } finally {
      clearTimeout(timeout);
    }
  }

  function archiveUrl() {
    const url = new URL('./', location.href);
    if (category) url.searchParams.set('category', categories.get(category));
    return url;
  }

  function postCard(post, feature = false) {
    const cover = image(post.cover);
    const variant = feature ? ' blog-card-feature' : '';
    const article = node('article', 'blog-card' + variant + (cover ? '' : ' blog-card-text-only'));
    const link = node('a', 'blog-card-link');
    const url = archiveUrl();
    url.searchParams.set('post', post.slug);
    link.href = url.href;
    if (cover) {
      const media = node('div', 'blog-card-photo');
      if (feature) {
        cover.loading = 'eager';
        cover.fetchPriority = 'high';
      }
      media.append(cover);
      link.append(media);
    }
    const text = node('div', 'blog-card-text');
    if (feature) text.append(node('p', 'blog-feature-label', 'Latest story'));
    text.append(metadata(post), node(feature ? 'h2' : 'h3', '', post.title));
    const summary = post.excerpt || post.cover?.caption;
    if (summary) text.append(node('p', 'blog-excerpt', summary));
    text.append(node('span', 'blog-read', post.category === 'Photos' ? 'View photo story' : 'Read story'));
    link.append(text);
    article.append(link);
    return article;
  }

  async function loadPosts(offset = 0, focusNew = false) {
    if (loading) return;
    loading = true;
    filters.forEach(button => { button.disabled = true; });
    $('blogMore').hidden = true;
    $('blogRetry').hidden = true;
    $('blogStatus').textContent = 'Loading posts…';
    const list = $('blogList');
    const spotlight = $('blogSpotlight');
    if (offset === 0) {
      nextOffset = null;
      list.replaceChildren();
      spotlight.replaceChildren();
      spotlight.hidden = true;
      $('blogWelcome').hidden = true;
    }
    try {
      const {posts, nextOffset: next} = await request('blogList', {category, offset});
      let archive = posts;
      if (offset === 0 && !category && posts.length) {
        const [lead, ...remaining] = posts;
        spotlight.append(postCard(lead, true));
        spotlight.hidden = false;
        archive = remaining;
      }
      const cards = archive.map(post => postCard(post));
      list.append(...cards);
      nextOffset = next;
      $('blogMore').hidden = nextOffset === null;
      const hasPosts = !spotlight.hidden || list.childElementCount > 0;
      $('blogStatus').textContent = hasPosts ? ''
        : (category ? 'No posts in this category yet.' : 'No posts have been published yet.');
      $('blogWelcome').hidden = hasPosts || Boolean(category);
      if (focusNew) cards[0]?.querySelector('a')?.focus();
    } catch (_) {
      $('blogStatus').textContent = 'Posts are temporarily unavailable.';
      $('blogRetry').onclick = () => loadPosts(offset, focusNew);
      $('blogRetry').hidden = false;
      if (offset === 0 && !category) $('blogWelcome').hidden = false;
    } finally {
      filters.forEach(button => { button.disabled = false; });
      loading = false;
    }
  }

  function showGalleryPhoto() {
    const {photo, staticImage, caption} = gallery[galleryIndex];
    const img = staticImage ? staticImage.cloneNode() : image(photo);
    if (!img) return;
    img.loading = 'eager';
    $('blogPhotoFull').replaceChildren(img);
    if (caption) $('blogPhotoFull').append(node('figcaption', '', caption));
    $('blogPhotoPaging').hidden = gallery.length < 2;
    $('blogPhotoPosition').textContent = (galleryIndex + 1) + ' of ' + gallery.length;
  }

  function openGallery(items, index) {
    gallery = items;
    galleryIndex = index;
    showGalleryPhoto();
    $('blogPhotoViewer').showModal();
  }

  function stepPhoto(direction) {
    if (gallery.length < 2) return;
    galleryIndex = (galleryIndex + direction + gallery.length) % gallery.length;
    showGalleryPhoto();
  }

  function showReader() {
    $('blogArchive').hidden = true;
    $('blogReader').hidden = false;
    $('blogBack').href = archiveUrl().href;
    $('blogBack').textContent = category || 'All posts';
  }

  async function loadPost() {
    showReader();
    $('blogRetry').hidden = true;
    $('blogStatus').textContent = 'Loading post…';
    try {
      const {post} = await request('blogGet', {slug});
      if (!post) {
        $('blogStatus').textContent = 'This post is unavailable. Browse all posts to see what is published.';
        return;
      }
      const photos = (post.photos || []).filter(hasImage);
      const galleryItems = photos.map(photo => ({photo, caption: photo.caption}));
      renderArticle($('blogPost'), post, 'h1', photo => openGallery(galleryItems, photos.indexOf(photo)));
      document.title = post.title + ' · Sarada Sutar';
      $('blogShare').hidden = false;
      $('blogStatus').textContent = '';
    } catch (_) {
      $('blogStatus').textContent = 'This post could not be loaded.';
      $('blogRetry').onclick = loadPost;
      $('blogRetry').hidden = false;
    }
  }

  function loadSample() {
    showReader();
    $('blogStatus').textContent = '';
    $('blogPost').replaceChildren($('blogSample').content.cloneNode(true));
    const zoom = $('blogPost').querySelector('.blog-zoom');
    zoom.onclick = () => openGallery([{staticImage: zoom.querySelector('img'), caption: 'Cubbon Park, Bengaluru'}], 0);
    document.title = 'Sample post design · Sarada Sutar';
  }

  function syncFilters() {
    $('blogBrowse').textContent = category === 'Site Updates' ? 'Site updates' : category || 'Browse posts';
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.category === category));
  }

  for (const button of filters) {
    button.addEventListener('click', () => {
      if (button.dataset.category === category) return;
      category = button.dataset.category;
      history.replaceState(null, '', archiveUrl());
      syncFilters();
      loadPosts();
    });
  }
  $('blogPhotoPrevious').onclick = () => stepPhoto(-1);
  $('blogPhotoNext').onclick = () => stepPhoto(1);
  $('blogPhotoViewer').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  $('blogPhotoViewer').addEventListener('close', () => {
    $('blogPhotoFull').replaceChildren();
    gallery = [];
  });
  $('blogMore').onclick = () => { if (nextOffset !== null) loadPosts(nextOffset, true); };
  $('blogCopy').onclick = async () => {
    const url = new URL('./', location.href);
    url.searchParams.set('post', slug);
    try {
      await navigator.clipboard.writeText(url.href);
      $('blogCopyStatus').textContent = 'Post link copied.';
    } catch (_) {
      $('blogCopyStatus').textContent = url.href;
    }
  };
  if (sample) loadSample();
  else if (slug !== null) loadPost();
  else {
    syncFilters();
    loadPosts();
  }
})();
