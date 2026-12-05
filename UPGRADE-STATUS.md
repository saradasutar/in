# India Tools — 100-improvement programme

[The detailed checklist](100-UPGRADE-ROADMAP.md) distinguishes implemented source code, partial work, backend setup, and plans. This is an authorised sequence of improvements, not a claim that 100 changes are shipped.

## v0.8 public frontend

- One design system replaces accumulated inline style overrides. Responsive single left navigation, mobile bottom navigation, calendar rail, consistent SVG icons, dark mode, compact welcome, improved empty states, and SVG favicon.
- Fifteen local tools: calendar, date and number calculators, text studio, unit conversion, GST, EMI, simple interest, salary estimation and indicative pension estimation.
- Search terms, categories, favourites, recent tools, deep links, slash shortcut, example/clear/copy controls and browser-data reset.
- Government calendar year/jurisdiction filters and Google Calendar help; raw iCal URLs are copyable for desktop subscription. Holiday data is still supplied only by the owner from verified sources.
- Admin indicates unpublished edits, warns before leaving, and avoids a publish while a calendar editor is open.

## Verification

`node tests/public-tools.test.cjs` exercises leap years, age convention, date shifts, percentages, absolute zero, units, number precision and invalid inputs. `node tests/backend.test.cjs` checks mocked OTP security and publishing boundaries. JavaScript syntax, HTML IDs and asset references pass. Managed browser preview stopped immediately after starting (`ERR_CONNECTION_REFUSED`), so desktop/mobile appearance and interaction screenshots are unverified. GitHub Pages and live Apps Script have not been checked with the backend URL.

## Next gate

Connect the private Apps Script `/exec` URL in `india-config.json`, then test email OTP, public PDF links, subscription links, notice updates, visit counts and signed-out access. Test phone/tablet/desktop layout in a working browser. Avoid treating a PDF as a ready-made set of holiday events.


## v1.3 implementation update

- Published 15 browser-side tools, including configurable monthly salary estimation and an explicitly indicative basic pension estimator.
- Added official Government resource links and current-source reminders; rates are user-entered rather than silently assumed.
- Added PWA manifest, offline shell caching, sitemap and robots rules.
- Fixed a malformed separator between existing tool definitions that prevented the public dashboard script from parsing; `dashboard.js` and `service-worker.js` now pass JavaScript syntax compilation checks.
- Live GitHub Pages rendering, mobile interaction, install prompt behaviour and offline acceptance still require browser testing after Pages deployment. The private Apps Script backend remains unconfigured in the public repository.


## v1.4 Central Government employee toolkit

- Added 7th CPC promotion/MACP fixation estimate using Rule 13's one-increment then equal/next-higher-cell method for the standard civilian matrix; special cases and DNI options remain outside scope.
- Added configurable HRA and transport allowance estimators (rates are entered by the user, not hardcoded).
- Added retirement gratuity estimator with 66 half-yearly period and ₹25 lakh ceiling controls.
- Added retirement EL/HPL encashment estimator enforcing the combined 300-day limit.
- Added commutation estimator requiring the user to enter the applicable official factor.
- Updated basic pension estimate to apply Rule 44's ₹9,000 minimum and ₹1,25,000 maximum.
- Added `CENTRAL-GOVT-CALCULATOR-NOTES.md` with formulas, source links and limitations.
- Source checks: dashboard and service-worker JavaScript syntax compile; 21 calculator definitions are present. Browser-level acceptance and live Pages deployment are still unverified.


## v1.5 validation refinement

- Added an explicit check that the selected promotion/MACP destination level is higher than the current level.
- Added a public link to the calculator methodology and official-source notes from the dashboard.
- Updated the offline shell to cache the methodology notes and v1.5 JavaScript asset.


## v1.6 DoPT mainboard monthly calendar

- Added a compact monthly calendar to the main dashboard, with holiday date markers, month navigation, and a clickable monthly holiday agenda.
- Added 2026 and 2027 DoPT compulsory holiday dates for Central Government offices outside Delhi/New Delhi.
- Clearly excludes the three State CGEWCC-selected holidays and local restricted holidays until the applicable Karnataka/Bengaluru notification is verified; flags moon-dependent dates as subject to revision.
- Added links to the 2026 and 2027 DoPT Office Memoranda and refreshed the PWA cache.
- JavaScript syntax, calendar data and deployment asset versions are checked in source. Live browser/mobile appearance and Pages deployment still need acceptance testing.


## v1.7 Restricted holiday references and printing

- Added separate RH reference toggle and amber date markers for DoPT Annexure-II dates in 2026 and 2027.
- Added monthly agenda entries with personal shortlist save/remove controls; shortlist is stored locally in the user's browser only.
- Added a print action with a dedicated print layout showing the month grid and holiday agenda.
- Corrected the 2027 compulsory holiday dates to match the DoPT OM (including Dussehra 9 October, Diwali 29 October, Guru Nanak Jayanti 14 November, and Milad 15 August).
- Clearly labels Annexure-II RH data as Delhi/New Delhi reference only; Bengaluru users must verify the State CGEWCC / office RH list.


## v1.8 final validation

- CSS print isolation refined and static asset cache keys refreshed to v1.8.
- Dashboard JavaScript and service-worker syntax compile successfully.
- Restricted holiday data contains 32 date entries for 2026 and 32 for 2027; entries sharing a date are grouped under one calendar date.
- RH toggle, local shortlist, print controls, and Bengaluru-specific applicability disclaimer are present in the public HTML/JS.


## v1.9 Bengaluru jurisdiction-specific holiday sources

- Added Bengaluru CGEWCC-linked 2026 closed holidays (Makara Sankranti, Ugadi, Ganesh Chaturthi) based on the ICAR-NIVEDI office order.
- Added 35 Bengaluru 2026 restricted-holiday dates from the ICAR-NIVEDI office order issued in pursuance of the Karnataka CGEWCC letter.
- Updated Bengaluru Id-ul-Zuha (Bakrid) closed-holiday date to 28 May 2026 following the CGEWCC Karnataka circular dated 20 May 2026.
- Added 19 Karnataka State restricted-holiday dates for 2027 as a separately labelled State Government reference, not a Central Government office entitlement.
- Separated Bengaluru Central Government, Karnataka State, and Delhi DoPT reference toggles; only the Bengaluru RH toggle is enabled by default.
- Added source links and refreshed PWA cache to v1.9.

## v2.0 planning and publishing experience

- Added quick links to the government holiday calendar, leave planner and tool catalogue on the welcome panel. A month/year jump and Today button make the DoPT calendar easier to navigate. Source controls and notes remain available in a compact disclosure beneath the calendar.
- Added an inclusive 2026–27 leave-window planner with editable Saturday working status, separate weekend and listed closed-weekday counts, holiday names and date highlighting. The estimate excludes restricted holidays and unverified 2027 Bengaluru local selections; it does not determine entitlement or submit leave. Date inputs remain in the browser only.
- Improved text size and spacing in the holiday calendar and the mobile tool list; the admin login and publishing desk have a cleaner hierarchy, quick section navigation, search/filter for calendar records, notice preview, published-calendar count and unsaved editor protection.
- Refreshed the public offline cache for the new asset. `node leave-window.test.cjs` covers inclusive spans, Saturdays, cross-year windows, duplicate holidays, weekends and invalid inputs. JavaScript syntax and HTML asset/ID references were checked. Local desktop browser preview verified the page, planner calculation for 24–28 December 2026 (five days, two weekend days, one closed weekday, two possible leave days) and admin setup-pending view.
- The public `india-config.json` still has no backend URL. Admin email verification, calendar publishing and visit counts need the owner's private Apps Script Web app connection. Phone and live Pages acceptance checks remain outstanding.

## v2.1 public holiday subscription

- Added a stable public iCalendar feed containing the 28 already listed compulsory occasions across 2026–27, an annual view, a printable list and a next-listed-holiday indicator. Google Calendar users can subscribe from a computer by pasting the feed URL; refresh timing is controlled by Google. A downloaded `.ics` file is a one-time import.
- The feed is an independent Bengaluru reference and excludes restricted holidays, the three locally selected 2027 dates and unverified amendments. The generation script checks 14 entries in each supported year and folds UTF-8 iCalendar lines. The annual publication and rollback procedure is in `ANNUAL-CALENDAR-WORKFLOW.md`.
- The static feed works without the private backend; email OTP, owner calendar uploads and aggregate visit counts still need the Apps Script deployment.


## v2.2 dedicated Govt Calendar page and admin backup

- `govt-calendar.html` is a full public Govt Calendar tab linked from the desktop navigation and dashboard collection. It has an annual 2026–27 searchable holiday view, printable year, feed subscription copy/download, and a place for owner-published yearly PDF calendars with year and jurisdiction filters. PDF previews are offered for Drive file links or direct PDFs, with an open-in-new-tab fallback.
- `holiday-reference.json` is generated from the same reviewed 28 entries as the iCalendar feed by `node build-holiday-feed.cjs`; this is an independent Bengaluru compulsory-holiday reference, not the full official order.
- Admin settings backup exports only public notice settings and calendar links, and validates imported JSON before applying it to an unpublished draft. It does not contain OTPs, session tokens, visit counts, or PDF bytes.
- PDF publishing, visit figures, and email login require the private Apps Script web app URL in `india-config.json`. That URL is still blank. No owner PDF is listed until a verified final file is uploaded and published.
