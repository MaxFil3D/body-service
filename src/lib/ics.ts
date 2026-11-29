import { addDays, isValidIsoDate } from './schedule';

export interface IcsEventInput {
  uid: string;
  title: string;
  dateIso: string; // YYYY-MM-DD
  description?: string;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toCompactDate(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

function toUtcTimestamp(now: Date = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

export function generateIcsEvent(input: IcsEventInput, now: Date = new Date()): string {
  if (!isValidIsoDate(input.dateIso)) {
    throw new Error(`Invalid ISO date for ICS event: ${input.dateIso}`);
  }

  const dtStart = toCompactDate(input.dateIso);
  const dtEnd = toCompactDate(addDays(input.dateIso, 1));
  const dtStamp = toUtcTimestamp(now);
  const summary = escapeIcsText(`BodyService: ${input.title}`);
  const description = escapeIcsText(
    input.description?.trim() || 'BodyService preventive checkup reminder'
  );
  const safeUid = input.uid.replace(/[^a-zA-Z0-9._-]/g, '-');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BodyService//Preventive Health Maintenance//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${safeUid}@bodyservice.local`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${summary}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];

  return lines.join('\r\n');
}

export function downloadIcsFile(filename: string, icsContent: string): void {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
