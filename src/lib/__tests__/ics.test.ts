import { describe, expect, it } from 'vitest';
import { generateIcsEvent } from '../ics';

describe('generateIcsEvent', () => {
  it('generates valid RFC 5545 VCALENDAR with DTSTART, DTEND, and VALARM', () => {
    const ics = generateIcsEvent(
      {
        uid: 'dentist-123',
        title: 'Dentist (exam + cleaning)',
        dateIso: '2026-12-15',
        description: 'Clinic, all good; checkup',
      },
      new Date(Date.UTC(2026, 10, 29, 3, 0, 0))
    );

    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('BEGIN:VEVENT\r\n');
    expect(ics).toContain('UID:dentist-123@bodyservice.local\r\n');
    expect(ics).toContain('DTSTAMP:20261129T030000Z\r\n');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261215\r\n');
    expect(ics).toContain('DTEND;VALUE=DATE:20261216\r\n');
    expect(ics).toContain('SUMMARY:BodyService: Dentist (exam + cleaning)\r\n');
    expect(ics).toContain('DESCRIPTION:Clinic\\, all good\\; checkup\r\n');
    expect(ics).toContain('TRIGGER:-P1D\r\n');
    expect(ics).toContain('END:VCALENDAR\r\n');
  });

  it('throws on invalid ISO date', () => {
    expect(() =>
      generateIcsEvent({
        uid: 'bad',
        title: 'Test',
        dateIso: '2026-99-99',
      })
    ).toThrow();
  });
});
