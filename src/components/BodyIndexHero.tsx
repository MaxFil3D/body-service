import { Plus } from 'lucide-react';
import { getTranslations } from '../lib/i18n';
import { PROFILE_META } from '../lib/presets';
import type { BodyIndexSummary, Language, ProfileId, ServiceStatus } from '../types';

export type StatusFilter = 'all' | ServiceStatus;

interface BodyIndexHeroProps {
  summary: BodyIndexSummary;
  profile: ProfileId;
  language: Language;
  activeFilter: StatusFilter;
  onFilterChange: (filter: StatusFilter) => void;
  onProfileChange: (profile: ProfileId) => void;
  onOpenAddModal: () => void;
}

export function BodyIndexHero({
  summary,
  profile,
  language,
  activeFilter,
  onFilterChange,
  onProfileChange,
  onOpenAddModal,
}: BodyIndexHeroProps) {
  const t = getTranslations(language);
  const { indexPercent, counts } = summary;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - indexPercent / 100);

  const ringColor =
    indexPercent >= 60
      ? 'var(--ok)'
      : indexPercent >= 25
        ? 'var(--soon)'
        : 'var(--due)';

  const profileList: ProfileId[] = ['base', 'canada', 'ukraine'];

  return (
    <section className="card-surface card-tile p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Donut + Title + Counts */}
        <div className="flex items-center gap-5">
          <div className="relative h-28 w-28 shrink-0">
            <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90">
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke="var(--surface-2)"
                strokeWidth="10"
              />
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke={ringColor}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 450ms ease, stroke 300ms ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className="tabular-nums text-2xl font-bold tracking-tight"
                style={{ color: 'var(--text)' }}
              >
                {indexPercent}%
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              {t.bodyIndexTitle}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {t.bodyIndexSubtitle}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <FilterChip
                label={t.filterAll}
                count={counts.total}
                active={activeFilter === 'all'}
                color="var(--text)"
                bg="var(--surface-2)"
                onClick={() => onFilterChange('all')}
              />
              <FilterChip
                label={t.statusOk}
                count={counts.ok}
                active={activeFilter === 'ok'}
                color="var(--ok)"
                bg="var(--ok-soft)"
                onClick={() => onFilterChange(activeFilter === 'ok' ? 'all' : 'ok')}
              />
              <FilterChip
                label={t.statusSoon}
                count={counts.soon}
                active={activeFilter === 'soon'}
                color="var(--soon)"
                bg="var(--soon-soft)"
                onClick={() => onFilterChange(activeFilter === 'soon' ? 'all' : 'soon')}
              />
              <FilterChip
                label={t.statusDue}
                count={counts.due}
                active={activeFilter === 'due'}
                color="var(--due)"
                bg="var(--due-soft)"
                onClick={() => onFilterChange(activeFilter === 'due' ? 'all' : 'due')}
              />
            </div>
          </div>
        </div>

        {/* Right: Profile Switcher + Add CTA */}
        <div className="flex flex-col gap-3 sm:items-end">
          <div className="flex flex-col gap-1.5 sm:items-end">
            <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {t.profileLabel}
            </span>
            <div
              className="inline-flex flex-wrap gap-1 rounded-[14px] p-1"
              style={{ backgroundColor: 'var(--surface-2)' }}
            >
              {profileList.map((pid) => {
                const isActive = pid === profile;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onProfileChange(pid)}
                    title={PROFILE_META[pid].hint[language]}
                    className="rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer"
                    style={{
                      backgroundColor: isActive ? 'var(--card)' : 'transparent',
                      color: isActive ? 'var(--text)' : 'var(--text-muted)',
                      boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    }}
                  >
                    {PROFILE_META[pid].label[language]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="btn-rounded inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer w-full sm:w-auto"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Plus className="h-4 w-4" />
            {t.addServiceBtn}
          </button>
        </div>
      </div>
    </section>
  );
}

function FilterChip({
  label,
  count,
  active,
  color,
  bg,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  color: string;
  bg: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all cursor-pointer"
      style={{
        backgroundColor: bg,
        color,
        outline: active ? `2px solid ${color}` : 'none',
        outlineOffset: '1px',
      }}
    >
      <span>{label}</span>
      <span className="tabular-nums font-bold">{count}</span>
    </button>
  );
}
