(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const {node, image, metadata, renderArticle} = window.SaradaBlog;
  const parameters = new URLSearchParams(location.search);
  const slug = parameters.get('post');
  const sample = slug === null && parameters.get('preview') === 'post';
  const filters = [...document.querySelectorAll('[data-category]')];
  let category = '';
  let nextOffset = null;
  let loading = false;
  let queuedCategory = null;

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
      // Older deployments treat these actions as protected. Treat that as an empty blog.
      if (result.error === 'AUTH_REQUIRED' || result.error === 'Unknown action.') {
        return action === 'blogGet' ? {post: null} : {posts: [], nextOffset: null};
      }
      if (!result.ok) throw new Error('Request failed.');
      return result.data;
    } finally {
      clearTimeout(timeout);
    }
  }

  function postCard(post, feature) {
    const article = node('article', 'blog-card' + (feature && post.cover?.data ? ' blog-card-feature' : ''));
    const link = node('a', 'blog-card-link');
    link.href = './?post=' + encodeURIComponent(post.slug);
    const cover = image(post.cover);
    if (cover) {
      const media = node('div', 'blog-card-photo');
      media.append(cover);
      link.append(media);
    }
    const text = node('div', 'blog-card-text');
    text.append(metadata(post), node('h3', '', post.title));
    const summary = post.excerpt || post.cover?.caption;
    if (summary) text.append(node('p', '', summary));
    text.append(node('span', 'blog-read', 'Read post →'));
    link.append(text);
    article.append(link);
    return article;
  }

  async function loadPosts(offset = 0) {
    if (loading) return;
    loading = true;
    filters.forEach(button => { button.disabled = true; });
    $('blogMore').hidden = true;
    $('blogRetry').hidden = true;
    $('blogSampleLink').hidden = true;
    $('blogStatus').textContent = 'Loading posts…';
    if (!offset) $('blogList').replaceChildren();
    try {
      const {posts, nextOffset: next} = await request('blogList', {category, offset});
      $('blogList').append(...posts.map((post, index) => postCard(post, !offset && !category && index === 0)));
      nextOffset = next;
      $('blogMore').hidden = nextOffset === null;
      $('blogStatus').textContent = $('blogList').childElementCount ? ''
        : (category ? 'No posts in this category yet.' : 'No posts have been published yet.');
      $('blogSampleLink').hidden = Boolean(category || $('blogList').childElementCount);
    } catch (_) {
      $('blogStatus').textContent = 'Posts are temporarily unavailable.';
      $('blogRetry').onclick = () => loadPosts(offset);
      $('blogRetry').hidden = false;
    } finally {
      filters.forEach(button => { button.disabled = false; });
      loading = false;
      if (queuedCategory !== null) {
        const value = queuedCategory;
        queuedCategory = null;
        chooseCategory(value);
      }
    }
  }

  function showImage(img, caption) {
    if (!img) return;
    img.loading = 'eager';
    $('blogPhotoFull').replaceChildren(img);
    if (caption) $('blogPhotoFull').append(node('figcaption', '', caption));
    $('blogPhotoViewer').showModal();
  }

  async function loadPost() {
    $('blogArchive').hidden = true;
    $('blogReader').hidden = false;
    $('blogRetry').hidden = true;
    $('blogStatus').textContent = 'Loading post…';
    try {
      const {post} = await request('blogGet', {slug});
      if (!post) {
        $('blogStatus').textContent = 'This post is unavailable. Browse all posts to see what is published.';
        return;
      }
      renderArticle($('blogPost'), post, 'h1', photo => showImage(image(photo), photo.caption));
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
    $('blogArchive').hidden = true;
    $('blogReader').hidden = false;
    $('blogStatus').textContent = '';
    $('blogPost').replaceChildren($('blogSample').content.cloneNode(true));
    const zoom = $('blogPost').querySelector('.blog-zoom');
    zoom.onclick = () => showImage(zoom.querySelector('img').cloneNode(), 'Cubbon Park, Bengaluru');
    document.title = 'Sample post design · Sarada Sutar';
  }

  function chooseCategory(value) {
    if (loading) {
      queuedCategory = value;
      return;
    }
    category = value;
    $('blogBrowse').textContent = value === 'Site Updates' ? 'Site updates' : value || 'Latest posts';
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.category === value));
    loadPosts();
  }

  for (const button of filters) {
    button.addEventListener('click', () => chooseCategory(button.dataset.category));
  }
  $('blogPhotosJump').addEventListener('click', () => chooseCategory('Photos'));
  $('blogPhotoViewer').addEventListener('close', () => $('blogPhotoFull').replaceChildren());
  $('blogMore').onclick = () => { if (nextOffset !== null) loadPosts(nextOffset); };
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
  else loadPosts();
})();
