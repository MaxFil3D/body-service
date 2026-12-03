import { getTranslations } from '../lib/i18n';
import { XP_PER_LEVEL, type PilotProgress } from '../lib/pilot';
import type { Language } from '../types';

interface PilotHudProps {
  progress: PilotProgress;
  language: Language;
}

/** Нейтральний HUD профілактики: рівень, ранг, XP. Без імен, посилань чи особистих даних. */
export function PilotHud({ progress, language }: PilotHudProps) {
  const t = getTranslations(language);
  const rank = t.hudRanks[progress.rankIndex];
  const percent = (progress.intoLevel / XP_PER_LEVEL) * 100;

  return (
    <section
      aria-label={t.hudLevel}
      className="glass flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[24px] border px-4 py-3 sm:px-5"
      style={{ borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-card), var(--glow)' }}
    >
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(var(--accent) ${percent}%, var(--surface-2) 0)`,
        }}
        aria-hidden="true"
      >
        <span
          className="tabular-nums flex h-11 w-11 items-center justify-center rounded-full text-base font-extrabold"
          style={{ backgroundColor: 'var(--card)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
        >
          {progress.level}
        </span>
      </div>

      <div className="min-w-0 flex-1 basis-48">
        <div className="text-sm font-bold tracking-wide" style={{ color: 'var(--text)' }}>
          {rank}
          <span className="ml-2 text-xs font-medium" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            {t.hudLevel} {progress.level}
          </span>
        </div>
        <div
          className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--surface-2)' }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={XP_PER_LEVEL}
          aria-valuenow={progress.intoLevel}
        >
          <div className="h-full rounded-full" style={{ width: `${percent}%`, background: 'var(--xp-gradient)' }} />
        </div>
        <div className="tabular-nums mt-1 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {progress.xp} XP · {t.hudNextLevel(progress.toNext, progress.level + 1)}
        </div>
      </div>
    </section>
  );
}
