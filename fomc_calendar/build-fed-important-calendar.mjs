import { writeFileSync } from "node:fs";

const source = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm";
const blackoutSource = "https://www.federalreserve.gov/monetarypolicy/files/fomc-blackout-period-calendar.pdf";

const meetings = [
  { start: "2026-01-27", end: "2026-01-28", sep: false, tentative: false },
  { start: "2026-03-17", end: "2026-03-18", sep: true, tentative: false },
  { start: "2026-04-28", end: "2026-04-29", sep: false, tentative: false },
  { start: "2026-06-16", end: "2026-06-17", sep: true, tentative: false },
  { start: "2026-07-28", end: "2026-07-29", sep: false, tentative: false },
  { start: "2026-09-15", end: "2026-09-16", sep: true, tentative: false },
  { start: "2026-10-27", end: "2026-10-28", sep: false, tentative: false },
  { start: "2026-12-08", end: "2026-12-09", sep: true, tentative: false },
  { start: "2027-01-26", end: "2027-01-27", sep: false, tentative: true },
  { start: "2027-03-16", end: "2027-03-17", sep: true, tentative: true },
  { start: "2027-04-27", end: "2027-04-28", sep: false, tentative: true },
  { start: "2027-06-08", end: "2027-06-09", sep: true, tentative: true },
  { start: "2027-07-27", end: "2027-07-28", sep: false, tentative: true },
  { start: "2027-09-14", end: "2027-09-15", sep: true, tentative: true },
  { start: "2027-10-26", end: "2027-10-27", sep: false, tentative: true },
  { start: "2027-12-07", end: "2027-12-08", sep: true, tentative: true },
  { start: "2028-01-25", end: "2028-01-26", sep: false, tentative: true },
];

function dateFromIso(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function addDays(value, days) {
  const date = typeof value === "string" ? dateFromIso(value) : new Date(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

function compactDate(value) {
  const date = typeof value === "string" ? dateFromIso(value) : value;
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function isoDate(value) {
  const date = typeof value === "string" ? dateFromIso(value) : value;
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeText(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\n", "\\n");
}

function allDayEvent({ uid, summary, start, endExclusive, description, categories }) {
  return [
    "BEGIN:VEVENT",
    `UID:${uid}@codex.local`,
    "DTSTAMP:20260617T000000Z",
    `DTSTART;VALUE=DATE:${compactDate(start)}`,
    `DTEND;VALUE=DATE:${compactDate(endExclusive)}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${source}`,
    `CATEGORIES:${categories.join(",")}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(summary)}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
  ].join("\n");
}

function timedEvent({ uid, summary, date, startTime, endTime, description, categories, alarm }) {
  const day = compactDate(date);
  return [
    "BEGIN:VEVENT",
    `UID:${uid}@codex.local`,
    "DTSTAMP:20260617T000000Z",
    `DTSTART;TZID=America/New_York:${day}T${startTime}`,
    `DTEND;TZID=America/New_York:${day}T${endTime}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${source}`,
    `CATEGORIES:${categories.join(",")}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(summary)}`,
    `TRIGGER:${alarm}`,
    "END:VALARM",
    "END:VEVENT",
  ].join("\n");
}

const events = [];

for (const meeting of meetings) {
  const start = dateFromIso(meeting.start);
  const end = dateFromIso(meeting.end);
  const endExclusive = addDays(end, 1);
  const minutesDate = addDays(end, 21);
  const blackoutStart = addDays(start, -10);
  const blackoutEndExclusive = addDays(end, 2);
  const slug = `${compactDate(start)}-${compactDate(end)}`;
  const status = meeting.tentative ? " Tentative" : "";
  const sep = meeting.sep ? " SEP" : "";
  const meetingLabel = `${isoDate(start)} to ${isoDate(end)}`;

  events.push(
    allDayEvent({
      uid: `fed-fomc-meeting-${slug}`,
      summary: `Fed FOMC Meeting${sep ? " (SEP)" : ""}${status ? " (Tentative)" : ""}`,
      start,
      endExclusive,
      description: [
        `FOMC meeting: ${meetingLabel}.`,
        meeting.sep ? "This meeting is associated with the Summary of Economic Projections." : "",
        meeting.tentative ? "Future FOMC dates are tentative until confirmed by the Federal Reserve." : "",
        `Source: ${source}`,
      ].filter(Boolean).join(" "),
      categories: ["FOMC", "Federal Reserve", ...(meeting.sep ? ["SEP"] : []), ...(meeting.tentative ? ["Tentative"] : [])],
    })
  );

  events.push(
    timedEvent({
      uid: `fed-fomc-decision-${compactDate(end)}`,
      summary: `Fed FOMC Decision / Statement${meeting.sep ? " + SEP" : ""}${meeting.tentative ? " (Tentative)" : ""}`,
      date: end,
      startTime: "140000",
      endTime: "141500",
      description: [
        "FOMC policy statement release time is normally 2:00 p.m. Eastern Time.",
        meeting.sep ? "SEP projection materials are associated with this meeting." : "",
        meeting.tentative ? "Future dates remain tentative until confirmed." : "",
        `Source: ${source}`,
      ].filter(Boolean).join(" "),
      categories: ["FOMC", "Federal Reserve", "Statement", ...(meeting.sep ? ["SEP"] : [])],
      alarm: "-PT30M",
    })
  );

  events.push(
    timedEvent({
      uid: `fed-fomc-press-conference-${compactDate(end)}`,
      summary: `Fed Chair Press Conference${meeting.tentative ? " (Tentative)" : ""}`,
      date: end,
      startTime: "143000",
      endTime: "153000",
      description: [
        "FOMC press conference placeholder at 2:30 p.m. Eastern Time, based on the Federal Reserve calendar pattern.",
        meeting.tentative ? "Future dates remain tentative until confirmed." : "",
        `Source: ${source}`,
      ].filter(Boolean).join(" "),
      categories: ["FOMC", "Federal Reserve", "Press Conference"],
      alarm: "-PT30M",
    })
  );

  events.push(
    timedEvent({
      uid: `fed-fomc-minutes-${compactDate(minutesDate)}`,
      summary: `Fed FOMC Minutes${meeting.tentative ? " (Tentative)" : ""}`,
      date: minutesDate,
      startTime: "140000",
      endTime: "141500",
      description: [
        `Minutes for the ${meetingLabel} FOMC meeting.`,
        "The Federal Reserve states that minutes of regularly scheduled meetings are released three weeks after the policy decision.",
        meeting.tentative ? "Future dates remain tentative until confirmed." : "",
        `Source: ${source}`,
      ].filter(Boolean).join(" "),
      categories: ["FOMC", "Federal Reserve", "Minutes"],
      alarm: "-PT30M",
    })
  );

  events.push(
    allDayEvent({
      uid: `fed-fomc-blackout-${compactDate(blackoutStart)}-${compactDate(addDays(blackoutEndExclusive, -1))}`,
      summary: `Fed FOMC Blackout Period${meeting.tentative ? " (Tentative)" : ""}`,
      start: blackoutStart,
      endExclusive: blackoutEndExclusive,
      description: [
        "FOMC blackout period begins at 12:00 a.m. Eastern Time the second Saturday before a meeting and ends at 11:59 p.m. Eastern Time the day after a meeting.",
        meeting.tentative ? "Future dates remain tentative until confirmed." : "",
        `Source: ${blackoutSource}`,
      ].filter(Boolean).join(" "),
      categories: ["FOMC", "Federal Reserve", "Blackout"],
    })
  );
}

const calendar = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Codex//Fed Important Calendar//EN",
  "CALSCALE:GREGORIAN",
  "METHOD:PUBLISH",
  "X-WR-CALNAME:Fed Important Dates",
  "X-WR-CALDESC:FOMC meetings, decisions, press conferences, minutes, SEP markers, and blackout periods.",
  "X-WR-TIMEZONE:America/New_York",
  "REFRESH-INTERVAL;VALUE=DURATION:P1D",
  "X-PUBLISHED-TTL:P1D",
  ...events,
  "END:VCALENDAR",
  "",
].join("\n");

writeFileSync(new URL("./fed-important-calendar.ics", import.meta.url), calendar);
