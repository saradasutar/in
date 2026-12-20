(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const display = window.SaradaCalendarDisplay;

  function init(request) {
    const form = $('pdfDisplayForm');
    const list = $('pdfDisplayItems');
    const enabled = $('displayCalendarPdfs');
    const button = $('savePdfDisplay');
    const status = $('pdfDisplayStatus');
    let catalogue = [];
    let calendars = [];
    let saved = null;
    let choices = new Map();
    let busy = false;
    let generation = 0;
    let catalogueUnavailable = false;

    const dirty = () => Boolean(saved && (
      enabled.checked !== saved.enabled || JSON.stringify([...choices]) !== JSON.stringify(saved.items.map(item => [item.id, item.mode]))
    ));

    function controls() {
      enabled.disabled = busy;
      button.disabled = busy || !dirty();
      for (const field of list.querySelectorAll('select')) field.disabled = busy;
    }

    function render() {
      list.replaceChildren();
      const files = catalogue.concat(display.saved(calendars).filter(item => item.pdf));
      for (const file of files) {
        const row = document.createElement('div');
        row.className = 'pdf-display-row';
        const text = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = file.year + ' · ' + file.title;
        text.append(title);
        const subtext = document.createElement('p');
        subtext.className = 'muted';
        subtext.textContent = file.builtin ? 'Calendar edition' : 'Published calendar';
        text.append(subtext);
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'Dashboard display for ' + title.textContent);
        select.add(new Option('Hide on dashboard', 'hidden'));
        select.add(new Option('Show PDF link', 'link'));
        if (display.previewSource(file)) select.add(new Option('Show link and preview', 'preview'));
        const configured = choices.get(file.id) || display.mode(file);
        select.value = configured === 'preview' && select.options.length === 2 ? 'link' : configured;
        select.onchange = () => {
          choices.set(file.id, select.value);
          status.textContent = 'Display changes ready to publish.';
          controls();
        };
        row.append(text, select);
        list.append(row);
      }
      if (!files.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Publish a calendar with a PDF to manage its dashboard display here.';
        list.append(empty);
      }
      controls();
    }

    function apply(settings) {
      saved = settings;
      enabled.checked = settings.enabled;
      choices = new Map(settings.items.map(item => [item.id, item.mode]));
      render();
    }

    function setCalendars(items) {
      calendars = Array.isArray(items) ? items : [];
      if (saved) render();
    }

    function load(settings, items) {
      generation++;
      const current = generation;
      setCalendars(items);
      catalogue = [];
      catalogueUnavailable = false;
      busy = false;
      saved = null;
      form.hidden = !settings;
      if (!settings) {
        status.textContent = 'Add the updated Apps Script controls to manage dashboard PDF display.';
        return;
      }
      status.textContent = 'Loading calendar editions…';
      apply(settings);
      fetch(form.dataset.catalogue || './calendar-editions.json').then(response => {
        if (!response.ok) throw Error('Calendar editions could not load.');
        return response.json();
      }).then(editions => {
        if (current !== generation) return;
        catalogue = display.catalogue(editions);
        render();
        if (!dirty()) status.textContent = '';
      }).catch(() => {
        if (current !== generation) return;
        catalogueUnavailable = true;
        status.textContent = 'Calendar editions could not load. You can still manage PDFs you published.';
      });
    }

    function reset() {
      generation++;
      saved = null;
      catalogue = [];
      calendars = [];
      busy = false;
      choices.clear();
      form.reset();
      form.hidden = true;
      list.replaceChildren();
      status.textContent = '';
    }

    enabled.onchange = () => {
      status.textContent = 'Display changes ready to publish.';
      controls();
    };

    form.onsubmit = async event => {
      event.preventDefault();
      if (busy || !dirty()) return;
      const current = generation;
      const ids = new Set(catalogue.concat(display.saved(calendars).filter(item => item.pdf)).map(item => item.id));
      busy = true;
      controls();
      status.textContent = 'Publishing dashboard display…';
      try {
        const result = await request('saveDashboardPdfs', {
          revision: saved.revision,
          enabled: enabled.checked,
          items: [...choices].filter(([id]) => ids.has(id) || id.startsWith('edition:') && (!catalogue.length || catalogueUnavailable))
            .map(([id, mode]) => ({id, mode}))
        });
        if (current !== generation) return;
        apply(result);
        status.textContent = 'Dashboard display published.';
      } catch (error) {
        if (current === generation) status.textContent = error.message;
      } finally {
        if (current === generation) {
          busy = false;
          controls();
        }
      }
    };

    return {load, reset, setCalendars, hasUnsavedChanges: dirty};
  }

  window.SaradaAdminCalendarDisplay = {init};
})();
