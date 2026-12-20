'use strict';

const {readFileSync, mkdirSync, writeFileSync} = require('node:fs');
const {join} = require('node:path');

const editions = JSON.parse(readFileSync(join(__dirname, 'calendar-editions.json'), 'utf8'));
const output = join(__dirname, 'calendar-feeds');
const isoDate = date => date.toISOString().slice(0, 10);

function escapeText(value) {
  return value.replaceAll('\\', '\\\\').replaceAll('\n', '\\n').replaceAll(';', '\\;').replaceAll(',', '\\,');
}

function fold(line) {
  let segment = '';
  const segments = [];
  for (const character of line) {
    if (Buffer.byteLength(segment + character, 'utf8') > 75) {
      segments.push(segment);
      segment = ' ';
    }
    segment += character;
  }
  segments.push(segment);
  return segments.join('\r\n');
}

function renderFeed(sources, label) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sarada Sutar//Government calendar editions//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:' + escapeText(label),
    'X-WR-TIMEZONE:Asia/Kolkata'
  ];
  for (const edition of sources) {
    const stamp = (edition.updated || edition.year + '-01-01').replaceAll('-', '') + 'T000000Z';
    const ids = new Set();
    for (const holiday of edition.holidays) {
      if (!holiday.date.startsWith(edition.year + '-')) throw new Error('Holiday outside edition year: ' + holiday.date);
      const start = new Date(holiday.date + 'T00:00:00Z');
      if (isoDate(start) !== holiday.date) throw new Error('Invalid holiday date: ' + holiday.date);
      const end = new Date(+start + 86_400_000);
      const source = new URL(edition.sourceUrl, 'https://saradasutar.github.io/in/').href;
      const id = holiday.id || holiday.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw new Error('Choose a unique holiday ID for ' + holiday.name);
      ids.add(id);
      const description = edition.sourceLabel + '. Confirm the applicable office order.' +
        (holiday.moon ? ' The date may change with moon sighting.' : '');
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + edition.office + '-' + edition.year + '-' + id + '@saradasutar.github.io',
        'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + holiday.date.replaceAll('-', ''),
        'DTEND;VALUE=DATE:' + isoDate(end).replaceAll('-', ''),
        'SUMMARY:' + escapeText(holiday.name),
        'DESCRIPTION:' + escapeText(description),
        'URL:' + source,
        'END:VEVENT'
      );
    }
  }
  return lines.concat('END:VCALENDAR').map(fold).join('\r\n') + '\r\n';
}

mkdirSync(output, {recursive: true});
for (const office of new Set(editions.map(item => item.office))) {
  if (!/^[a-z-]+$/.test(office)) throw new Error('Invalid office ID.');
  const sources = editions.filter(item => item.office === office).sort((a, b) => a.year - b.year);
  writeFileSync(join(output, office + '.ics'), renderFeed(sources, sources[0].name + ' closed holidays'));
  for (const edition of sources) {
    const label = edition.name + ' · ' + edition.year + ' closed holidays';
    writeFileSync(join(output, office + '-' + edition.year + '.ics'), renderFeed([edition], label));
  }
}
