(function () {
  'use strict';

  const modes = ['hidden', 'link', 'preview'];

  function fileUrl(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    try {
      const value = new URL(raw, location.href);
      if (value.username || value.password) return '';
      return value.protocol === 'https:' || value.origin === location.origin ? value.href : '';
    } catch (_) {
      return '';
    }
  }

  function previewSource(file) {
    if (file.builtin && /^\.\/calendar-docs\/[a-z0-9-]+\.webp$/.test(file.previewImage || '')) {
      return {image: fileUrl(file.previewImage)};
    }
    const href = fileUrl(file.pdf);
    if (!href) return null;
    const value = new URL(href);
    if (value.hostname === 'drive.google.com') {
      const matched = value.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)\/(?:view|preview)\/?$/);
      if (matched) {
        const preview = new URL('https://drive.google.com/file/d/' + matched[1] + '/preview');
        for (const key of ['resourcekey']) {
          if (value.searchParams.has(key)) preview.searchParams.set(key, value.searchParams.get(key));
        }
        return {url: preview.href, sandbox: 'allow-scripts allow-same-origin'};
      }
    }
    return value.pathname.toLowerCase().endsWith('.pdf') ? {url: href, sandbox: ''} : null;
  }

  function catalogue(editions) {
    return editions.filter(edition => /^\.\/calendar-docs\/[a-z0-9-]+\.pdf$/.test(edition.pdf || '')).map(edition => ({
      id: 'edition:' + edition.office + '-' + edition.year, year: edition.year,
      title: edition.name, jurisdiction: edition.office === 'karnataka' ? 'Karnataka' : 'Delhi / New Delhi',
      pdf: edition.pdf, previewImage: edition.previewImage, builtin: true
    }));
  }

  function saved(calendars) {
    return calendars.map(item => ({...item, id: 'saved:' + item.id, builtin: false}));
  }

  function mode(file, settings) {
    const choice = (Array.isArray(settings?.items) ? settings.items : []).find(item => item?.id === file.id)?.mode;
    return modes.includes(choice) ? choice : (file.builtin ? 'hidden' : 'link');
  }

  window.SaradaCalendarDisplay = {fileUrl, previewSource, catalogue, saved, mode};
})();
