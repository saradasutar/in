(function () {
  'use strict';

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  const formatDate = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'
  });

  function when(iso) {
    const date = new Date(iso);
    if (!iso || !Number.isFinite(date.getTime())) return null;
    const time = node('time', '', formatDate.format(date));
    time.dateTime = iso;
    return time;
  }

  function image(photo) {
    if (!photo?.data || !/^[A-Za-z0-9+/]+={0,2}$/.test(photo.data)) return null;
    const img = node('img');
    img.src = 'data:image/jpeg;base64,' + photo.data;
    img.alt = photo.alt || '';
    img.decoding = 'async';
    img.loading = 'lazy';
    return img;
  }

  function metadata(post) {
    const meta = node('div', 'blog-meta');
    meta.append(node('span', 'blog-category', post.category));
    const date = when(post.publishedAt);
    if (date) meta.append(date);
    return meta;
  }

  function renderArticle(container, post, heading = 'h1') {
    const title = node(heading, 'blog-article-title', post.title);
    container.replaceChildren(metadata(post), title);
    const photos = Array.isArray(post.photos) ? post.photos : [];
    if (photos.length) {
      const gallery = node('div', 'blog-gallery');
      for (const photo of photos) {
        const figure = node('figure');
        const img = image(photo);
        figure.append(img || node('p', 'blog-photo-missing', 'Photo unavailable'));
        if (photo.caption) figure.append(node('figcaption', '', photo.caption));
        gallery.append(figure);
      }
      container.append(gallery);
    }
    if (post.body) {
      const body = node('div', 'blog-text');
      for (const paragraph of post.body.trim().split(/\n[\t ]*\n+/)) {
        body.append(node('p', '', paragraph));
      }
      container.append(body);
    }
  }

  window.SaradaBlog = {node, when, image, metadata, renderArticle};
})();
