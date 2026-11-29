import { Check, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { getTranslations } from '../lib/i18n';
import { PRESET_CATALOG, type PresetDefinition } from '../lib/presets';
import { getTodayIso } from '../lib/schedule';
import type { Language, ProfileId } from '../types';

interface AddServiceModalProps {
  isOpen: boolean;
  language: Language;
  profile: ProfileId;
  existingPresetIds: Set<string>;
  onClose: () => void;
  onAddPreset: (preset: PresetDefinition) => void;
  onAddCustom: (payload: { title: string; intervalMonths: number; lastDate: string | null }) => void;
}

export function AddServiceModal({
  isOpen,
  language,
  profile,
  existingPresetIds,
  onClose,
  onAddPreset,
  onAddCustom,
}: AddServiceModalProps) {
  const t = getTranslations(language);
  const [customTitle, setCustomTitle] = useState('');
  const [intervalMonths, setIntervalMonths] = useState('12');
  const [lastDate, setLastDate] = useState('');

  if (!isOpen) return null;

  const optionalPresets = PRESET_CATALOG.filter((p) => p.group === 'optional');
  const today = getTodayIso();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customTitle.trim();
    if (!trimmed) return;
    const months = Math.max(1, Math.min(240, Math.round(Number(intervalMonths) || 12)));
    onAddCustom({
      title: trimmed,
      intervalMonths: months,
      lastDate: lastDate || null,
    });
    setCustomTitle('');
    setIntervalMonths('12');
    setLastDate('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ backgroundColor: 'rgba(23, 20, 18, 0.55)' }}
      onClick={onClose}
    >
      <div
        className="card-surface w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6 rounded-b-none sm:rounded-[20px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--card-border)' }}>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
            {t.addModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 transition-opacity hover:opacity-75 cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
            aria-label={t.cancel}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optional Presets */}
        <div className="mt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            {t.optionalPresetsTitle}
          </h3>
          <div className="mt-2.5 space-y-2">
            {optionalPresets.map((preset) => {
              const added = existingPresetIds.has(preset.presetId);
              const months = preset.intervalsByProfile[profile];
              return (
                <div
                  key={preset.presetId}
                  className="flex items-center justify-between gap-3 rounded-[14px] border p-3"
                  style={{
                    borderColor: 'var(--card-border)',
                    backgroundColor: 'var(--surface-2)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                      {preset.title[language]}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {preset.subtitle[language]} · {t.everyMonths(months)}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={added}
                    onClick={() => onAddPreset(preset)}
                    className="btn-rounded shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-60 cursor-pointer disabled:cursor-default"
                    style={{
                      backgroundColor: added ? 'var(--ok-soft)' : 'var(--accent)',
                      color: added ? 'var(--ok)' : '#FFFFFF',
                    }}
                  >
                    {added ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        {t.alreadyAdded}
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        {t.addServiceBtn}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Checkup Form */}
        <form onSubmit={handleSubmit} className="mt-6 pt-5 border-t space-y-3" style={{ borderColor: 'var(--card-border)' }}>
          <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            {t.customSectionTitle}
          </h3>

          <div>
            <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text)' }}>
              {t.customTitleLabel}
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={t.customTitlePlaceholder}
              maxLength={120}
              required
              className="w-full rounded-[12px] border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--card-border)',
                color: 'var(--text)',
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text)' }}>
                {t.intervalLabel}
              </label>
              <input
                type="number"
                min={1}
                max={240}
                value={intervalMonths}
                onChange={(e) => setIntervalMonths(e.target.value)}
                required
                className="tabular-nums w-full rounded-[12px] border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  borderColor: 'var(--card-border)',
                  color: 'var(--text)',
                }}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--text)' }}>
                {t.lastDateLabel}
              </label>
              <input
                type="date"
                max={today}
                value={lastDate}
                onChange={(e) => setLastDate(e.target.value)}
                className="tabular-nums w-full rounded-[12px] border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  borderColor: 'var(--card-border)',
                  color: 'var(--text)',
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-rounded w-full py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {t.createCustomBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
