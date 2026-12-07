(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const {node, image, metadata, renderArticle} = window.SaradaBlog;
  const config = fetch('../india-config.json', {cache: 'no-store'}).then(async response => {
    if (!response.ok) throw new Error('Configuration unavailable.');
    const {backendUrl} = await response.json();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(backendUrl || '')) {
      throw new Error('Blog not available yet.');
    }
    return backendUrl;
  });
  const slug = new URLSearchParams(location.search).get('post');
  let category = '';
  let nextOffset = null;
  let loading = false;

  async function request(action, fields) {
    const endpoint = await config;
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

  function postCard(post) {
    const article = node('article', 'blog-card');
    const link = node('a', 'blog-card-link');
    link.href = './?post=' + encodeURIComponent(post.slug);
    const cover = image(post.cover);
    if (cover) {
      const media = node('div', 'blog-card-photo');
      media.append(cover);
      link.append(media);
    }
    const text = node('div', 'blog-card-text');
    text.append(metadata(post), node('h2', '', post.title));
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
    const filters = document.querySelectorAll('[data-category]');
    filters.forEach(button => { button.disabled = true; });
    $('blogMore').hidden = true;
    $('blogRetry').hidden = true;
    $('blogStatus').textContent = 'Loading posts…';
    if (!offset) $('blogList').replaceChildren();
    try {
      const {posts, nextOffset: next} = await request('blogList', {category, offset});
      $('blogList').append(...posts.map(postCard));
      nextOffset = next;
      $('blogMore').hidden = nextOffset === null;
      $('blogStatus').textContent = $('blogList').childElementCount ? ''
        : (category ? 'No posts in this category yet.' : 'No posts have been published yet.');
    } catch (_) {
      $('blogStatus').textContent = 'Posts are temporarily unavailable.';
      $('blogRetry').onclick = () => loadPosts(offset);
      $('blogRetry').hidden = false;
    } finally {
      filters.forEach(button => { button.disabled = false; });
      loading = false;
    }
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
      renderArticle($('blogPost'), post);
      document.title = post.title + ' · Sarada Sutar';
      $('blogShare').hidden = false;
      $('blogStatus').textContent = '';
    } catch (_) {
      $('blogStatus').textContent = 'This post could not be loaded.';
      $('blogRetry').onclick = loadPost;
      $('blogRetry').hidden = false;
    }
  }

  for (const button of document.querySelectorAll('[data-category]')) {
    button.addEventListener('click', () => {
      category = button.dataset.category;
      for (const filter of document.querySelectorAll('[data-category]')) {
        filter.setAttribute('aria-pressed', String(filter === button));
      }
      loadPosts();
    });
  }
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
  if (slug !== null) loadPost();
  else loadPosts();
})();
