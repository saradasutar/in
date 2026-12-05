# Annual holiday publication workflow

India Tools is an independent reference, not an issuing authority. The static public feed contains only the 14 listed DoPT compulsory occasions for 2026 and 2027, using the Bengaluru 2026 Bakrid revision. Office-specific local selections and restricted holidays need separate reviewed sources.

1. Obtain the current DoPT memorandum and the applicable Bengaluru/Karnataka CGEWCC and office orders. Record issue dates and amendments. Check moon-dependent revisions and duplicated dates. Do not infer entries from a PDF layout or use another jurisdiction's restricted list as an entitlement.
2. Edit the reviewed `doptHolidays` array in `dashboard.js`. If expanding the supported years, also update the calendar navigation, leave planner limits and generator guard. Keep names and dates aligned with the displayed source notes. Do not silently replace already published dates without a correction note.
3. Run `node build-holiday-feed.cjs`. Review the generated `central-government-holidays.ics`: each entry needs a date-only start, exclusive next-day end, stable UID, correct name and source disclaimer. Update the generator's reviewed count/years when a new year is added. Do not edit the generated file alone.
4. Run `node leave-window.test.cjs`, syntax and HTML asset checks, then check the annual list, next holiday and leave planner on desktop and phone. Check the `.ics` file is public while signed out. Publish the source and generated file in one GitHub commit, then verify the GitHub Pages deployment and live feed URL.
5. To add an annual PDF and a separately managed public Google Calendar, use the private Apps Script admin backend after it is connected. Publish only verified public links. The current `india-config.json` has an empty `backendUrl`, so admin email codes, PDF uploads, visit counts and owner-published calendar cards are not active.

The stable public feed URL is `https://saradasutar.github.io/india/central-government-holidays.ics`. On a computer, visitors can add it in Google Calendar → Other calendars → From URL. Google's refresh schedule is not controlled by India Tools. The Download iCal action is a one-time import, not a subscription. For a fully managed Google Calendar, the owner must create a separate public calendar, curate its events, and publish its public link through admin.

Rollback: revert the GitHub release commit. If a date was wrong, publish a corrected source array and regenerated feed with the same event UIDs, then disclose the correction in this file. Older imports do not update automatically.

### Display on the dedicated Govt Calendar tab

1. Review the final PDF and confirm year, jurisdiction, issuing authority and public sharing rights.
2. In Admin, add the year, title, jurisdiction and public PDF URL (or upload a PDF of up to 5 MB through the Apps Script backend). Add a public Google Calendar share link or `calendar.google.com` iCal URL only if the events have been separately created and made public.
3. Add to draft, then choose **Publish notice & calendar changes**. Confirm the calendar card appears on `govt-calendar.html` and test its PDF and Google link in a private browser window.
4. Export a settings backup after each annual update. The backup contains links and labels, not the PDF file, so retain the original PDF separately.

The dedicated tab's static annual reference is generated with `node build-holiday-feed.cjs` after reviewing changes to the 2026–27 holiday array. For later years, add a verified new source and extend the feed builder and page; do not reuse an old year by changing its label.
