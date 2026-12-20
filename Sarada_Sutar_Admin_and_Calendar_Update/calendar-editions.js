(function () {
  'use strict';

  let loading;
  const isoInIndia = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const readableDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric'
  });
  const monthName = new Intl.DateTimeFormat('en-IN', {timeZone: 'UTC', month: 'long'});
  const day = 86400000;

  function today() {
    const parts = Object.fromEntries(isoInIndia.formatToParts(new Date()).map(part => [part.type, part.value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }

  function formatDate(key) {
    return readableDate.format(new Date(key + 'T00:00:00Z'));
  }

  function load() {
    if (!loading) {
      loading = fetch('./calendar-editions.json').then(async response => {
        if (!response.ok) throw Error('Calendar editions are unavailable.');
        const editions = await response.json();
        if (!Array.isArray(editions) || !editions.length) throw Error('Calendar editions are unavailable.');
        return editions;
      }).catch(error => {
        loading = undefined;
        throw error;
      });
    }
    return loading;
  }

  function bindSelection(office, year, editions, update) {
    const params = new URLSearchParams(location.search);
    const offices = new Map(editions.map(item => [item.office, item.name]));
    for (const [id, name] of offices) office.add(new Option(name, id));
    if (offices.has(params.get('office'))) office.value = params.get('office');
    office.disabled = year.disabled = false;

    function setYears(preferred) {
      const years = editions.filter(item => item.office === office.value).map(item => item.year).sort((a, b) => b - a);
      year.replaceChildren(...years.map(value => new Option(String(value), String(value))));
      if (years.includes(Number(preferred))) year.value = preferred;
    }

    function notify() {
      const edition = editions.find(item => item.office === office.value && item.year === Number(year.value));
      if (edition) update(edition);
    }

    office.addEventListener('change', () => {
      setYears(year.value);
      notify();
    });
    year.addEventListener('change', notify);
    setYears(params.get('year'));
    notify();
  }

  function editionLink(path, edition, hash) {
    const url = new URL(path, location.href);
    url.searchParams.set('office', edition.office);
    url.searchParams.set('year', edition.year);
    url.hash = hash;
    return url.href;
  }

  function nextHoliday(editions, office, asOf = today()) {
    const days = editions.filter(item => item.office === office)
      .flatMap(item => item.holidays.map(holiday => ({...holiday, edition: item})))
      .filter(item => item.date >= asOf)
      .sort((a, b) => a.date.localeCompare(b.date));
    const first = days[0];
    if (!first) return null;
    return {
      ...first,
      name: days.filter(item => item.date === first.date).map(item => item.name).join(' · '),
      daysAway: Math.round((Date.parse(first.date) - Date.parse(asOf)) / day)
    };
  }

  window.SaradaEditions = {today, formatDate, monthName, load, bindSelection, editionLink, nextHoliday};
})();
