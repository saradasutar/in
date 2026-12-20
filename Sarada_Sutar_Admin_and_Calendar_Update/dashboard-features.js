(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const node = (tag, text) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const {today, formatDate, monthName, load, bindSelection, editionLink, nextHoliday} = window.SaradaEditions;
  const privatePreview = document.documentElement.hasAttribute('data-private-preview');

  async function copy(value, status, success) {
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = success;
    } catch (_) {
      status.textContent = value;
    }
  }

  function configurePlanner(editions) {
    const form = $('bestBreakForm');
    const month = $('breakMonth');
    const status = $('breakStatus');
    const results = $('breakResults');
    const oldMonth = today();
    let selected;

    for (let value = 1; value <= 12; value++) {
      month.add(new Option(monthName.format(new Date(Date.UTC(2027, value - 1, 1))), value));
    }
    month.disabled = false;

    const clear = () => {
      results.replaceChildren();
      status.textContent = '';
    };

    bindSelection($('breakOffice'), $('breakYear'), editions, edition => {
      if (!selected) month.value = edition.year === Number(oldMonth.slice(0, 4)) ? Number(oldMonth.slice(5, 7)) : 1;
      selected = edition;
      $('plannerEdition').href = editionLink('./govt-calendar.html', edition, 'calendarEditions');
      $('findBreaks').disabled = false;
      clear();
    });
    form.addEventListener('input', clear);

    form.addEventListener('submit', event => {
      event.preventDefault();
      const asOf = today();
      const monthKey = selected.year + '-' + month.value.padStart(2, '0');
      const options = window.IndiaLeaveWindow.suggestBreaks({
        year: selected.year, month: Number(month.value), budget: Number($('breakBudget').value),
        holidays: selected.holidays, saturdayWorking: $('breakSaturday').checked,
        from: asOf.startsWith(monthKey) ? asOf : ''
      });
      results.replaceChildren();
      status.textContent = options.length ? 'Suggested breaks for ' + selected.name
        : 'No break fits these choices. Try more leave days or a different month.';
      for (const option of options) {
        const leaveDays = option.leave.length;
        const card = node('li');
        const summary = option.span + ' days off';
        const range = formatDate(option.start) + ' to ' + formatDate(option.end);
        const leave = leaveDays ? 'Leave dates · ' + option.leave.map(formatDate).join(', ') : 'No leave days needed';
        const heading = node('h3', summary);
        const badge = node('span', leaveDays + (leaveDays === 1 ? ' day of leave' : ' days of leave'));
        badge.className = 'break-badge';
        const action = node('button', 'Copy dates');
        action.type = 'button';
        action.className = 'feature-secondary';
        action.setAttribute('aria-label', 'Copy dates for ' + range);
        const result = node('p');
        result.className = 'feature-status';
        result.setAttribute('role', 'status');
        action.onclick = () => copy(selected.name + '\n' + summary + ' · ' + range + '\n' + leave, result, 'Dates copied.');
        card.append(heading, badge, node('p', range), node('p', leave), action, result);
        results.append(card);
      }
    });
  }

  function showSpotlight(editions) {
    const upcoming = nextHoliday(editions, 'karnataka');
    if (!upcoming) return;
    $('overviewHolidayCountdown').textContent = upcoming.daysAway === 0 ? 'Listed holiday today'
      : 'Next Karnataka holiday · ' + upcoming.daysAway + (upcoming.daysAway === 1 ? ' day away' : ' days away');
    $('overviewHolidayTitle').textContent = upcoming.name;
    $('overviewHolidayDate').textContent = formatDate(upcoming.date);
    $('overviewHolidayLink').href = editionLink('./govt-calendar.html', upcoming.edition, 'calendarEditions');
    $('overviewHoliday').hidden = false;
  }

  function updateLink(href, title, detail) {
    const link = node('a');
    link.href = href;
    link.className = 'update-row';
    link.append(node('strong', title), node('span', detail));
    $('dashboardUpdates').append(link);
    $('whatsNew').hidden = false;
  }

  function showCalendarUpdate(editions) {
    const latest = editions.filter(item => item.updated)
      .sort((a, b) => b.updated.localeCompare(a.updated) || b.year - a.year)[0];
    if (!latest) return;
    const count = editions.filter(item => item.year === latest.year && item.updated === latest.updated).length;
    const title = count === 1 ? latest.name + ' calendar' : latest.year + ' government calendar editions';
    updateLink(editionLink('./govt-calendar.html', latest, 'calendarEditions'), title, 'Calendar · ' + formatDate(latest.updated));
  }

  async function showJournalUpdate() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const config = await fetch('./india-config.json', {cache: 'no-store', signal: controller.signal});
      if (!config.ok) return;
      const {backendUrl} = await config.json();
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(backendUrl || '')) return;
      const response = await fetch(backendUrl, {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        headers: {'Content-Type': 'text/plain;charset=utf-8'},
        body: JSON.stringify({action: 'blogList', category: '', offset: 0})
      });
      if (!response.ok) return;
      const {ok, data} = await response.json();
      const post = ok && data?.posts?.[0];
      if (!post?.title || !/^[a-z0-9-]+$/.test(post.slug || '')) return;
      const stamp = new Date(post.publishedAt);
      const date = Number.isFinite(+stamp) ? ' · ' + formatDate(stamp.toISOString().slice(0, 10)) : '';
      const link = new URL(privatePreview ? '../blog/' : './blog/', location.href);
      link.searchParams.set('post', post.slug);
      updateLink(link.href, post.title, 'Journal' + date);
    } catch (_) {
      // The calendar update remains available when the Journal cannot load.
    } finally {
      clearTimeout(timeout);
    }
  }

  function configureCatalogue(editions) {
    const status = $('editionStatus');
    let selected;
    const holidays = $('editionHolidays');

    bindSelection($('editionOffice'), $('editionYear'), editions, edition => {
      selected = edition;
      $('editionName').textContent = edition.name + ' · ' + edition.year;
      $('editionScope').textContent = 'Closed holidays from ' + edition.sourceLabel + '. Check your office’s adopted calendar and later orders.';
      $('editionCount').textContent = edition.holidays.length;
      $('editionSource').href = edition.sourceUrl;
      $('editionPdf').hidden = !edition.pdf;
      if (edition.pdf) $('editionPdf').href = edition.pdf;
      $('editionRevision').hidden = !edition.revisionUrl;
      if (edition.revisionUrl) $('editionRevision').href = edition.revisionUrl;
      $('editionDownload').href = './calendar-feeds/' + edition.office + '-' + edition.year + '.ics';
      $('editionPlan').href = editionLink('./', edition, 'bestBreak');

      holidays.replaceChildren(...edition.holidays.map(holiday => {
        const row = node('li');
        const time = node('time', formatDate(holiday.date));
        time.dateTime = holiday.date;
        row.append(time, node('span', holiday.name + (holiday.moon ? ' *' : '')));
        return row;
      }));
      $('editionDetails').hidden = false;
      status.textContent = '';
      status.hidden = true;
    });

    if (privatePreview) $('editionHelp').textContent =
      'The .ics download works in this preview. Calendar apps can subscribe once the feed is on the public site.';
    $('editionSubscribe').onclick = () => {
      const url = new URL('./calendar-feeds/' + selected.office + '.ics', location.href).href;
      status.hidden = false;
      copy(url, status, privatePreview ? 'Preview feed link copied.' : 'Calendar subscription link copied.');
    };
  }

  if ($('bestBreakForm')) {
    for (const pin of document.querySelectorAll('[data-pin-tool]')) {
      pin.addEventListener('click', () => window.openTool(pin.dataset.pinTool));
    }
    load().then(editions => {
      configurePlanner(editions);
      showSpotlight(editions);
      showCalendarUpdate(editions);
    }).catch(() => { $('breakStatus').textContent = 'Calendar editions are temporarily unavailable.'; });
    showJournalUpdate();
  }
  if ($('editionOffice')) load().then(configureCatalogue)
    .catch(() => { $('editionStatus').textContent = 'Calendar editions are temporarily unavailable.'; });
})();
