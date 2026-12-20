(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const templates = {
    note: {
      name: 'Note sheet',
      fields: [
        ['file', 'File number'], ['subject', 'Subject'], ['reference', 'Reference (optional)'],
        ['background', 'Background', true], ['considerations', 'Points for consideration', true],
        ['proposal', 'Proposal for approval', true], ['designation', 'Name and designation']
      ],
      render(value, add) {
        add('meta', value.file && 'File No. ' + value.file);
        add('subject', value.subject);
        add('meta', value.reference && 'Reference · ' + value.reference);
        add('section', value.background, 'Background');
        add('section', value.considerations, 'Points for consideration');
        add('section', value.proposal, 'Proposal for approval');
        add('signature', value.designation);
      }
    },
    letter: {
      name: 'Draft letter',
      fields: [
        ['sender', 'From (office or designation)', true], ['recipient', 'To (name, designation and address)', true],
        ['file', 'Letter number'], ['date', 'Date'], ['subject', 'Subject'], ['reference', 'Reference (optional)'],
        ['body', 'Letter body', true], ['signature', 'Signatory name and designation', true]
      ],
      render(value, add) {
        add('meta', [value.file && 'No. ' + value.file, value.date].filter(Boolean).join('   ·   '));
        add('section', value.sender, 'From');
        add('section', value.recipient, 'To');
        add('subject', value.subject);
        add('meta', value.reference && 'Reference · ' + value.reference);
        add('section', value.body);
        add('signature', value.signature && 'Yours faithfully,\n\n' + value.signature);
      }
    },
    minutes: {
      name: 'Meeting minutes',
      fields: [
        ['subject', 'Meeting subject'], ['date', 'Date and time'], ['venue', 'Venue or meeting link'],
        ['chair', 'Chair'], ['attendees', 'Attendees', true], ['discussion', 'Discussion', true],
        ['decisions', 'Decisions', true], ['actions', 'Action items, owners and due dates', true]
      ],
      render(value, add) {
        add('subject', value.subject);
        add('meta', [value.date, value.venue].filter(Boolean).join('   ·   '));
        add('meta', value.chair && 'Chair · ' + value.chair);
        add('section', value.attendees, 'Attendees');
        add('section', value.discussion, 'Discussion');
        add('section', value.decisions, 'Decisions');
        add('section', value.actions, 'Action items');
      }
    }
  };

  let active = 'note';
  let plainText = '';
  const drafts = {note: {}, letter: {}, minutes: {}};
  const editor = $('templateFields');
  const paper = $('officeDocument');
  const status = $('officeStatus');

  function append(tag, text, className = '') {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    paper.append(element);
  }

  function renderDocument() {
    const template = templates[active];
    const output = [template.name];
    paper.replaceChildren();
    append('h3', template.name, 'document-heading');
    template.render(drafts[active], (type, value, label) => {
      const text = value?.trim();
      if (!text) return;
      if (label) append('h4', label);
      append(type === 'subject' ? 'h4' : 'p', text, 'document-' + type);
      output.push(label ? label + '\n' + text : text);
    });
    plainText = output.join('\n\n');
    const empty = output.length === 1;
    if (empty) append('p', 'Fill in the fields to see your draft here.', 'document-empty');
    $('officeCopy').disabled = $('officePrint').disabled = empty;
    status.textContent = '';
    $('officeFallback').hidden = true;
  }

  function openTemplate(id) {
    active = id;
    const template = templates[id];
    $('templateTitle').textContent = template.name;
    for (const button of document.querySelectorAll('[data-template]')) {
      button.setAttribute('aria-pressed', String(button.dataset.template === id));
    }
    editor.replaceChildren();
    for (const [name, caption, multiline] of template.fields) {
      const wrap = document.createElement('div');
      const label = document.createElement('label');
      const input = document.createElement(multiline ? 'textarea' : 'input');
      input.id = 'office-' + name;
      input.name = name;
      input.maxLength = multiline ? 6000 : 250;
      if (multiline) {
        input.rows = 3;
        wrap.className = 'office-wide';
      }
      label.htmlFor = input.id;
      label.textContent = caption;
      input.value = drafts[id][name] || '';
      input.addEventListener('input', () => {
        drafts[id][name] = input.value;
        renderDocument();
      });
      wrap.append(label, input);
      editor.append(wrap);
    }
    renderDocument();
  }

  $('officeCopy').onclick = async () => {
    const preview = paper.cloneNode(true);
    preview.removeAttribute('id');
    for (const element of preview.children) {
      const lines = element.textContent.split('\n');
      element.replaceChildren();
      for (const [index, line] of lines.entries()) {
        if (index) element.append(document.createElement('br'));
        element.append(document.createTextNode(line));
      }
      element.style.margin = '0 0 10pt';
    }
    preview.style.fontFamily = 'Calibri, Arial, sans-serif';
    preview.style.fontSize = '11pt';
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([preview.outerHTML], {type: 'text/html'}),
        'text/plain': new Blob([plainText], {type: 'text/plain'})
      })]);
      status.textContent = 'Document copied. Paste it into Word.';
    } catch (_) {
      try {
        await navigator.clipboard.writeText(plainText);
        status.textContent = 'Text copied. Paste it into Word.';
      } catch (_) {
        $('officeFallback').hidden = false;
        $('officeText').value = plainText;
        $('officeText').focus();
        $('officeText').select();
        status.textContent = 'Your document text is selected and ready to copy.';
      }
    }
  };

  $('officePrint').onclick = () => window.print();
  editor.addEventListener('submit', event => event.preventDefault());
  for (const button of document.querySelectorAll('[data-template]')) {
    button.addEventListener('click', () => openTemplate(button.dataset.template));
  }
  openTemplate('note');
})();
