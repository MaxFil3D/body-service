import { CalendarPlus, CheckCircle2, ChevronDown, ChevronUp, Edit3, History, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { getTranslations } from '../lib/i18n';
import { downloadIcsFile, generateIcsEvent } from '../lib/ics';
import { PRESET_MAP } from '../lib/presets';
import { getTodayIso } from '../lib/schedule';
import type { EvaluatedServiceItem, Language } from '../types';

interface ServiceCardProps {
  evaluated: EvaluatedServiceItem;
  language: Language;
  onDoneToday: (id: string) => void;
  onUpdateItem: (
    id: string,
    patch: {
      customTitle?: string;
      intervalMonths: number;
      lastDate: string | null;
      note: string;
    }
  ) => void;
  onDeleteHistoryEntry: (itemId: string, index: number) => void;
  onRemoveItem: (id: string) => void;
}

export function ServiceCard({
  evaluated,
  language,
  onDoneToday,
  onUpdateItem,
  onDeleteHistoryEntry,
  onRemoveItem,
}: ServiceCardProps) {
  const t = getTranslations(language);
  const { item, nextDate, daysRemaining, percentRemaining, status, isUnmarked } = evaluated;

  const preset = item.presetId ? PRESET_MAP.get(item.presetId) : undefined;
  const displayTitle = item.customTitle || (preset ? preset.title[language] : 'Checkup');

  const [isEditing, setIsEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [draftTitle, setDraftTitle] = useState(displayTitle);
  const [draftInterval, setDraftInterval] = useState(String(item.intervalMonths));
  const [draftLastDate, setDraftLastDate] = useState(item.lastDate ?? '');
  const [draftNote, setDraftNote] = useState(item.note);

  const openEdit = () => {
    setDraftTitle(displayTitle);
    setDraftInterval(String(item.intervalMonths));
    setDraftLastDate(item.lastDate ?? '');
    setDraftNote(item.note);
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedInterval = Math.max(1, Math.min(240, Math.round(Number(draftInterval) || item.intervalMonths)));
    const trimmedTitle = draftTitle.trim();
    const titleChanged = preset ? trimmedTitle !== preset.title[language] && trimmedTitle.length > 0 : true;

    onUpdateItem(item.id, {
      ...(titleChanged ? { customTitle: trimmedTitle || displayTitle } : {}),
      intervalMonths: parsedInterval,
      lastDate: draftLastDate ? draftLastDate : null,
      note: draftNote.trim(),
    });
    setIsEditing(false);
  };

  const handleDownloadIcs = () => {
    if (!nextDate) return;
    const ics = generateIcsEvent({
      uid: `${item.id}-${nextDate}`,
      title: displayTitle,
      dateIso: nextDate,
      description: item.note || (preset ? preset.subtitle[language] : undefined),
    });
    const slug = (item.presetId || 'checkup').replace(/[^a-z0-9_-]/gi, '-');
    downloadIcsFile(`bodyservice-${slug}-${nextDate}.ics`, ics);
  };

  const statusColor =
    status === 'ok' ? 'var(--ok)' : status === 'soon' ? 'var(--soon)' : 'var(--due)';
  const statusBg =
    status === 'ok' ? 'var(--ok-soft)' : status === 'soon' ? 'var(--soon-soft)' : 'var(--due-soft)';
  const statusLabel =
    status === 'ok' ? t.statusOk : status === 'soon' ? t.statusSoon : t.statusDue;

  const remainingText = (() => {
    if (isUnmarked || daysRemaining === null) return t.notMarkedYet;
    if (daysRemaining === 0) return t.dueToday;
    if (daysRemaining < 0) return t.overdueBy(daysRemaining);
    return t.daysLeft(daysRemaining);
  })();

  const today = getTodayIso();

  return (
    <article className="card-surface p-5 flex flex-col justify-between gap-4">
      <div>
        {/* Top Row: Title + Status Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text)' }}>
              {displayTitle}
            </h3>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              {t.everyMonths(item.intervalMonths)}
            </p>
          </div>
          <span
            className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: statusBg, color: statusColor }}
          >
            {statusLabel}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span style={{ color: 'var(--text-muted)' }}>{remainingText}</span>
            <span className="tabular-nums font-bold" style={{ color: statusColor }}>
              {percentRemaining}%
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--surface-2)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${percentRemaining}%`,
                backgroundColor: statusColor,
              }}
            />
          </div>
        </div>

        {/* Dates Grid */}
        <div
          className="mt-4 grid grid-cols-2 gap-2 rounded-[14px] p-3 text-xs"
          style={{ backgroundColor: 'var(--surface-2)' }}
        >
          <div>
            <div style={{ color: 'var(--text-muted)' }}>{t.lastVisit}</div>
            <div className="tabular-nums mt-0.5 font-semibold" style={{ color: 'var(--text)' }}>
              {item.lastDate ?? t.notMarkedYet}
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)' }}>{t.nextVisit}</div>
            <div className="tabular-nums mt-0.5 font-semibold" style={{ color: 'var(--text)' }}>
              {nextDate ?? '—'}
            </div>
          </div>
        </div>

        {/* Note */}
        {item.note && !isEditing && (
          <p
            className="mt-3 rounded-[12px] border px-3 py-2 text-xs"
            style={{
              borderColor: 'var(--card-border)',
              color: 'var(--text-muted)',
            }}
          >
            {item.note}
          </p>
        )}
      </div>

      {/* Edit Form */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="space-y-3 rounded-[16px] border p-3.5 text-xs"
          style={{
            borderColor: 'var(--card-border)',
            backgroundColor: 'var(--surface-2)',
          }}
        >
          <div>
            <label className="mb-1 block font-medium" style={{ color: 'var(--text)' }}>
              {t.customTitleLabel}
            </label>
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className="w-full rounded-[10px] border px-3 py-2 text-xs outline-none"
              style={{
                backgroundColor: 'var(--card)',
                borderColor: 'var(--card-border)',
                color: 'var(--text)',
              }}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block font-medium" style={{ color: 'var(--text)' }}>
                {t.intervalLabel}
              </label>
              <input
                type="number"
                min={1}
                max={240}
                value={draftInterval}
                onChange={(e) => setDraftInterval(e.target.value)}
                className="tabular-nums w-full rounded-[10px] border px-3 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--card-border)',
                  color: 'var(--text)',
                }}
                required
              />
            </div>

            <div>
              <label className="mb-1 block font-medium" style={{ color: 'var(--text)' }}>
                {t.lastDateLabel}
              </label>
              <input
                type="date"
                max={today}
                value={draftLastDate}
                onChange={(e) => setDraftLastDate(e.target.value)}
                className="tabular-nums w-full rounded-[10px] border px-2.5 py-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--card-border)',
                  color: 'var(--text)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium" style={{ color: 'var(--text)' }}>
              {t.noteLabel}
            </label>
            <input
              type="text"
              value={draftNote}
              maxLength={300}
              placeholder={t.notePlaceholder}
              onChange={(e) => setDraftNote(e.target.value)}
              className="w-full rounded-[10px] border px-3 py-2 text-xs outline-none"
              style={{
                backgroundColor: 'var(--card)',
                borderColor: 'var(--card-border)',
                color: 'var(--text)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {draftLastDate && (
                <button
                  type="button"
                  onClick={() => setDraftLastDate('')}
                  className="rounded-[10px] px-2.5 py-1.5 text-[11px] font-medium hover:opacity-80 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.clearDate}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t.confirmRemove)) {
                    onRemoveItem(item.id);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-[11px] font-medium hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--due)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.remove}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-[10px] border px-3 py-1.5 font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--card-border)',
                  color: 'var(--text)',
                }}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="rounded-[10px] px-3 py-1.5 font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {t.save}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* History Drawer */}
      {showHistory && (
        <div
          className="rounded-[14px] border p-3 text-xs"
          style={{
            borderColor: 'var(--card-border)',
            backgroundColor: 'var(--surface-2)',
          }}
        >
          {item.history.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>{t.noHistory}</p>
          ) : (
            <ul className="space-y-1.5 max-h-36 overflow-y-auto">
              {item.history.map((entry, idx) => (
                <li key={`${entry.date}-${idx}`} className="flex items-center justify-between gap-2">
                  <div className="min-w-0 truncate">
                    <span className="tabular-nums font-semibold" style={{ color: 'var(--text)' }}>
                      {entry.date}
                    </span>
                    {entry.note && (
                      <span className="ml-2" style={{ color: 'var(--text-muted)' }}>
                        — {entry.note}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryEntry(item.id, idx)}
                    className="shrink-0 p-1 opacity-70 hover:opacity-100 cursor-pointer"
                    style={{ color: 'var(--due)' }}
                    aria-label={t.remove}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={() => onDoneToday(item.id)}
          className="btn-rounded inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: 'var(--ok)' }}
        >
          <CheckCircle2 className="h-4 w-4" />
          {t.doneToday}
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!nextDate}
            onClick={handleDownloadIcs}
            title={t.toCalendar}
            className="btn-rounded inline-flex items-center justify-center gap-1 border px-2 py-2 text-xs font-medium transition-opacity hover:opacity-85 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--card-border)',
              color: 'var(--text)',
            }}
          >
            <CalendarPlus className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">.ics</span>
          </button>

          <button
            type="button"
            onClick={() => (isEditing ? setIsEditing(false) : openEdit())}
            className="btn-rounded inline-flex items-center justify-center gap-1 border px-2 py-2 text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--card-border)',
              color: 'var(--text)',
            }}
          >
            <Edit3 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.edit}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="btn-rounded inline-flex items-center justify-center gap-1 border px-2 py-2 text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--card-border)',
              color: 'var(--text)',
            }}
          >
            <History className="h-3.5 w-3.5 shrink-0" />
            <span className="tabular-nums truncate">{item.history.length}</span>
            {showHistory ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
      </div>
    </article>
  );
}
