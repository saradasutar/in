# India Tools

An independent public dashboard by Sarada Sutar. Version 2.1 has responsive navigation, a Gregorian calendar, a government holiday planner, a government calendar collection, 21 local tools, a Central Government employee toolkit, official resource links and offline-ready PWA support.

## Public tools

Monthly calendar, days between dates, percentage of an amount, age, add/subtract days, length/mass/temperature conversion, percentage change, text studio, Indian/international number formatting, countdown, GST, EMI, simple interest, salary, basic pension, 7th CPC promotion/MACP fixation, HRA, transport allowance, retirement gratuity, retirement leave encashment and pension commutation. Search by name or common terms; filter by category; star favourites; revisit recent tools; press `/` to focus search; share `?tool=age` or `?month=2026-11`. Dark theme, larger text, stronger contrast, reduced motion and a compact welcome are browser preferences. Calculator inputs stay in the page; favourites, recent names and appearance settings are stored on that browser only.

The main dashboard includes a compact monthly DoPT calendar for the 14 compulsory holidays applicable to Central Government offices outside Delhi/New Delhi, with month navigation, holiday markers, and a monthly agenda. It currently includes the 2026 and 2027 DoPT schedules. Three additional holidays selected by the State CGEWCC, local restricted holidays and moon-sighting revisions are not inferred; verify the applicable Bengaluru/Karnataka office order. The separate Gregorian calendar remains a date planner. No Odia/festival data is asserted until verified and published.

The **My leave window** planner accepts any inclusive period of up to 366 days within 2026–27. It counts Sundays, Saturdays (unless the visitor says they work Saturdays), listed DoPT compulsory holidays, and the separately listed Bengaluru 2026 closed dates, then estimates possible working days in the period. A holiday falling on a weekend is shown in the event list but counted only once, as a weekend. Restricted holidays and the three locally selected 2027 closed dates are not subtracted. This is a planning aid, not an entitlement or leave approval; verify the office roster, applicable order and sanction. The planner runs locally, without saving the dates.

The public calendar collection now contains a 2026–27 iCalendar feed and annual list based on the 14 listed compulsory occasions in each year. Visitors can copy the public `.ics` URL into Google Calendar's **Other calendars → From URL** on a computer, or download the file for a one-time import. Google's subscription refresh timing is outside this site's control; a downloaded file does not update. The independent feed uses the Bengaluru 2026 Bakrid revision and does not include restricted or additional locally selected holidays. The owner must review revisions and regenerate the feed before publishing. See [ANNUAL-CALENDAR-WORKFLOW.md](ANNUAL-CALENDAR-WORKFLOW.md).

## Admin and calendars

`admin.html` has email verification, notice/calendar editing, public PDF uploads and aggregate daily visit counts when the private Apps Script backend is connected. The public `india-config.json` currently has an empty `backendUrl`; until a real Apps Script `/exec` URL is supplied and deployed, email codes, publishing, calendar listings and visit counts are inactive. The user has chosen GitHub frontend plus private Google Apps Script, without Supabase or a paid database. Backend source and setup instructions are in the privately delivered FE+BE package, not this public repository. Do not publish `Code.gs`, private Script Properties, OTPs or secrets here.

To publish a holiday calendar, the owner must curate verified all-day events in a separate public Google Calendar and publish its public share link or public iCal URL alongside the official PDF. The site never invents holiday events from a PDF. For a raw `.ics` URL, visitors can copy it and subscribe on a computer using Google Calendar → Other calendars → From URL. See [Google's instructions](https://support.google.com/calendar/answer/37100).

## GitHub Pages

Set Settings → Pages → Deploy from a branch → `main` → `/(root)` if Pages is not already configured. The files are plain HTML/CSS/JS with no build step; the public URL is normally `https://saradasutar.github.io/india/`. Repository content updates alone do not prove Pages is enabled or that the live site was checked.

## Checks and limitations

Core calculations and mocked backend security flows were checked in earlier versions. Version 2.0 added a focused leave-window test and desktop browser checks of the planner and admin login appearance; its GitHub Pages deployment and live leave calculation were verified. Version 2.1 adds a generated iCalendar feed and annual view, with the generation script checking 14 listed entries per year. Apps Script, OTP delivery, Drive uploads, visit counts and owner-published Google links still require a backend connection and live acceptance testing. See [UPGRADE-STATUS.md](UPGRADE-STATUS.md) for the 100-improvement programme and release status, plus [PUBLIC-DASHBOARD-STRATEGY.md](PUBLIC-DASHBOARD-STRATEGY.md) for the earlier website research and its access limitations.

To roll back a frontend release, revert its GitHub commit; keep the private backend and `india-config.json` as they were. No backend migration is required for the v1.3 public frontend.

## v1.3 public release additions

- Refined responsive card layouts, category colour treatments, focus visibility and dynamic tool-count display.
- Added a web app manifest and service worker. After a successful first online visit, the public dashboard shell and its local calculator assets can be served offline; dynamic admin publishing, calendar feeds and remote resources still require a connection.
- Added a sitemap and crawler rules. The admin page is excluded from indexing.
- Added a Government resources directory linking to official Department of Expenditure, DoPPW, DoPT, EPFO, Income Tax and NPS Trust portals.
- Added a configurable monthly salary estimator. DA/HRA and other allowances are user-entered rather than hardcoded, so estimates can be adapted to the applicable order and posting.
- Added an indicative basic pension estimator using 50% of the higher of entered emoluments or average emoluments, subject to at least 10 completed years of qualifying service. It is not an official sanction calculation and does not model special cases, limits, commutation or NPS/UPS.
- The public site remains an independent personal project, not an official Government of India service.

## Release checks still required

GitHub source commits do not prove the Pages deployment or browser rendering has completed. Verify the live public URL on a phone and desktop, test install/offline behaviour after one online visit, and confirm all calculator flows. The backend URL remains blank in `india-config.json`; email OTP, publishing, visitor metrics and calendar management are therefore not active until the private Apps Script deployment is connected and tested. The salary and pension estimators are expressly indicative; they are not authoritative payroll, pension sanction, pay-fixation or retirement-benefit determinations. Do not use them in place of current Government orders, the applicable service rules, or the department's calculation.


## Central Government employee calculators

See [CENTRAL-GOVT-CALCULATOR-NOTES.md](CENTRAL-GOVT-CALCULATOR-NOTES.md) for the formula scope, official source links and limitations of the 7th CPC fixation, HRA, transport allowance, gratuity, leave encashment, pension and commutation estimators. The tools are indicative aids, not official determinations.


## DoPT holiday calendar sources

- 2026 DoPT Office Memorandum, F.No.12/2/2023-JCA dated 3 July 2025: [PDF copy](https://d1jmc0u14z2tmp.cloudfront.net/uploads/media/List-of-Holiday-2026-DoPT-0693911b85f7cc3-00668785.pdf). The 14 compulsory holidays for offices outside Delhi/New Delhi are used in the mainboard calendar.
- 2027 DoPT Office Memorandum, F.No.12/2/2023-JCA dated 16 July 2026: [PDF copy of the memorandum](https://dtf.in/wp-content/files/DoPT_O.M._dated_16.07.2026__Holidays_to_be_observed_in_Central_Government_Offices_during_the_year_2027_-_reg...PDF). The 14 compulsory holidays for offices outside Delhi/New Delhi are used in the mainboard calendar.
- The DoPT memorandum provides for three additional holidays selected by the Central Government Employees Welfare Coordination Committee in each State. Those dates must be added only after the applicable Karnataka/Bengaluru list is confirmed. Moon-dependent dates may be revised at short notice.

 
## Restricted holiday calendar — v1.7

- The mainboard now has a separate toggle for restricted-holiday references. Amber markers and a monthly agenda distinguish RH references from compulsory holidays.
- The 2026 and 2027 RH dates are transcribed from DoPT Annexure-II. Those Annexure-II lists are explicitly for Delhi/New Delhi offices only.
- For Bengaluru/Karnataka offices, the State CGEWCC issues a separate RH list. The Delhi annexure must not be treated as the user's office entitlement. The nine unselected occasions from the 12 optional-holiday categories are also to be included in the outside-Delhi RH list.
- Users can save dates to a browser-local personal RH shortlist. It does not submit leave, synchronise between devices, or determine entitlement.
- A print action produces a calendar-and-agenda print layout. Islamic dates and local office amendments remain subject to official notifications.

Sources:
- 2026 DoPT OM, F.No.12/2/2023-JCA dated 03.07.2025: [PDF](https://d1jmc0u14z2tmp.cloudfront.net/uploads/media/List-of-Holiday-2026-DoPT-0693911b85f7cc3-00668785.pdf).
- 2027 DoPT OM, F.No.12/2/2023-JCA dated 16.07.2026: [PDF](https://dtf.in/wp-content/files/DoPT_O.M._dated_16.07.2026__Holidays_to_be_observed_in_Central_Government_Offices_during_the_year_2027_-_reg...PDF).


## Bengaluru and Karnataka holiday sources — v1.9

- Added the Bengaluru 2026 closed-holiday selections used by ICAR-NIVEDI, issued in pursuance of the Central Government Employees Welfare Co-ordination Committee, Karnataka letter: Makara Sankranti (14 January), Ugadi (19 March), and Ganesh Chaturthi (14 September).
- Added the ICAR-NIVEDI 2026 restricted-holiday list as a Bengaluru Central Government office reference. Employees at other offices should confirm their department's adopted list.
- Added the CGEWCC Karnataka circular revising Id-ul-Zuha (Bakrid) in Bengaluru from 27 May to 28 May 2026.
- Added the 2027 Karnataka State restricted-holiday list as a separate state-government reference, not a Central Government entitlement.
- Kept the Delhi DoPT Annexure-II RH dates behind a separate off-by-default reference toggle.
- Users can select sources independently and save RH dates in their local browser shortlist.

Source links:
- ICAR-NIVEDI Bengaluru 2026 office holiday list: https://nivedi.res.in/holidays.php
- CGEWCC Karnataka Bakrid revision circular: https://www.nftets.org/adminupload/1779358020Holiday%20Circular.pdf
- Karnataka 2027 State RH report (notification dated 20/21 November 2026): https://m.daijiworld.com/news/newsDisplay?newsID=1335984


### Govt Calendar page (v2.2)

Open `govt-calendar.html` from the main dashboard's left navigation. It shows the 2026–27 Bengaluru Central Government compulsory reference, a Google Calendar subscription URL, and a future home for verified annual PDFs published through Admin. The Admin settings backup can export and review notice/calendar-link drafts. The private Apps Script backend must be deployed and configured in `india-config.json` before PDF publication, email verification or visit counts work.
