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

  function hasImage(photo) {
    return typeof photo?.data === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(photo.data);
  }

  function image(photo) {
    if (!hasImage(photo)) return null;
    const img = node('img');
    img.src = 'data:image/jpeg;base64,' + photo.data;
    img.alt = photo.alt || '';
    img.decoding = 'async';
    img.loading = 'lazy';
    return img;
  }

  function metadata(post) {
    const meta = node('div', 'blog-meta');
    meta.append(node('span', 'blog-category', post.category === 'Site Updates' ? 'Site updates' : post.category));
    const date = when(post.publishedAt);
    if (date) meta.append(date);
    return meta;
  }

  function renderArticle(container, post, heading = 'h1', showPhoto) {
    const head = node('div', 'blog-article-head');
    const meta = metadata(post);
    const bodyText = (post.body || '').trim();
    if (bodyText) {
      const minutes = Math.ceil(bodyText.split(/\s+/u).length / 210);
      meta.append(node('span', 'blog-reading-time', minutes + ' min read'));
    }
    head.append(meta, node(heading, 'blog-article-title', post.title), node('p', 'blog-byline', 'By Sarada Sutar'));
    container.replaceChildren(head);
    const flow = node('div', 'blog-article-flow');
    const [cover, ...otherPhotos] = Array.isArray(post.photos) ? post.photos : [];

    function figure(photo, isCover = false) {
      const fig = node('figure', isCover ? 'blog-post-cover' : '');
      const img = image(photo);
      if (img && isCover) img.loading = 'eager';
      if (img && showPhoto) {
        const zoom = node('button', 'blog-zoom');
        zoom.type = 'button';
        zoom.setAttribute('aria-label', 'Enlarge photo: ' + (photo.alt || post.title));
        const label = node('span', 'blog-zoom-label', 'Enlarge');
        label.setAttribute('aria-hidden', 'true');
        zoom.append(img, label);
        zoom.onclick = () => showPhoto(photo);
        fig.append(zoom);
      } else {
        fig.append(img || node('p', 'blog-photo-missing', 'Photo unavailable'));
      }
      if (photo.caption) fig.append(node('figcaption', '', photo.caption));
      return fig;
    }

    if (cover) flow.append(figure(cover, true));
    if (bodyText) {
      const body = node('div', 'blog-text');
      for (const paragraph of bodyText.split(/\r?\n[\t ]*(?:\r?\n)+/)) {
        body.append(node('p', '', paragraph));
      }
      flow.append(body);
    }
    if (otherPhotos.length) {
      const gallery = node('div', 'blog-gallery');
      for (const photo of otherPhotos) gallery.append(figure(photo));
      flow.append(gallery);
    }
    if (flow.childElementCount) container.append(flow);
  }

  window.SaradaBlog = {node, when, hasImage, image, metadata, renderArticle};
})();
