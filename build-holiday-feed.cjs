// Regenerate the public, date-only iCalendar file after a reviewed holiday edit.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'dashboard.js'), 'utf8');
const match = source.match(/const doptHolidays=(\[[\s\S]*?\]);\s*const doptRestricted=/);
if (!match) throw Error('DoPT holiday data was not found.');
const holidays = vm.runInNewContext(match[1], {}, { timeout: 1000 });
if (holidays.length !== 28 || holidays.filter(h => h.date.startsWith('2026-')).length !== 14 || holidays.filter(h => h.date.startsWith('2027-')).length !== 14) throw Error('Expected 14 reviewed compulsory entries in each year.');
function escape(value) { return String(value).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
function fold(line) {
 const chunks = []; let current = '';
 for (const character of line) {
  const next = current + character;
  if (Buffer.byteLength(next, 'utf8') > (chunks.length ? 74 : 75)) { chunks.push(current); current = character; } else current = next;
 }
 chunks.push(current);
 return chunks.join('\r\n ');
}
function nextDay(date) { const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10).replaceAll('-', ''); }
const lines = [
 'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sarada Sutar//Bengaluru DoPT holiday reference//EN',
 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Sarada Sutar - DoPT compulsory 2026-27',
 'X-WR-CALDESC:Independent Bengaluru reference. Confirm your office order and revisions.'
];
for (const [index, holiday] of holidays.entries()) {
 const key = holiday.date.replaceAll('-', '');
 if (!/^202[67]\d{4}$/.test(key) || !holiday.name) throw Error('Invalid holiday entry: ' + index);
 lines.push('BEGIN:VEVENT', `UID:dopt-${key}-${index}@saradasutar.github.io`, 'DTSTAMP:20261201T000000Z', `DTSTART;VALUE=DATE:${key}`, `DTEND;VALUE=DATE:${nextDay(holiday.date)}`, `SUMMARY:${escape(holiday.name)}`, `DESCRIPTION:${escape('Independent Bengaluru Central Government reference by Sarada Sutar. Compulsory list only; 2026 Bakrid uses the Bengaluru revision. Three additional locally selected holidays, restricted holidays and office changes are excluded. Confirm your office order.' + (holiday.moon ? ' Moon-dependent date may change.' : ''))}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
}
lines.push('END:VCALENDAR');
fs.writeFileSync(path.join(__dirname, 'central-government-holidays.ics'), lines.map(fold).join('\r\n') + '\r\n');
fs.writeFileSync(path.join(__dirname, 'holiday-reference.json'), JSON.stringify({years:[2026,2027],scope:'Independent Bengaluru reference to DoPT compulsory holidays. Office orders and amendments prevail.',holidays:holidays.map(h=>({date:h.date,name:h.name,moon:!!h.moon}))},null,2)+'\n');
console.log('Generated 28 events and the public annual reference from the dashboard holiday list.');
