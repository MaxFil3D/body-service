import { Download, Moon, Sun, Upload } from 'lucide-react';
import { useRef } from 'react';
import { getTranslations } from '../lib/i18n';
import type { Language, Theme } from '../types';

interface HeaderProps {
  language: Language;
  theme: Theme;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
}

export function Header({
  language,
  theme,
  onToggleLanguage,
  onToggleTheme,
  onExportJson,
  onImportJsonFile,
}: HeaderProps) {
  const t = getTranslations(language);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="w-full pt-4 pb-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--card-border)',
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 64 64" className="h-7 w-7" fill="none">
              <circle cx="32" cy="32" r="22" stroke="var(--card-border)" strokeWidth="5" />
              <path
                d="M32 10 A22 22 0 1 1 13.7 44.2"
                stroke="var(--accent)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M32 21v22M21 32h22"
                stroke="var(--ok)"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
                {t.appTitle}
              </h1>
              <span
                className="hidden sm:inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--text-muted)',
                }}
              >
                {t.zeroBackendBadge}
              </span>
            </div>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {t.appTagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportJson}
            title={t.backupExport}
            className="btn-rounded inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--card-border)',
              color: 'var(--text)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.backupExport}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={t.backupImport}
            className="btn-rounded inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--card-border)',
              color: 'var(--text)',
            }}
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.backupImport}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJsonFile(file);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={onToggleLanguage}
            className="btn-rounded border px-3 py-2 text-xs font-semibold tracking-wide transition-opacity hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--card-border)',
              color: 'var(--text)',
            }}
            aria-label="Switch language UA/EN"
          >
            {language === 'ua' ? 'UA / EN' : 'EN / UA'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'light' ? t.themeToDark : t.themeToLight}
            aria-label={theme === 'light' ? t.themeToDark : t.themeToLight}
            className="btn-rounded inline-flex items-center justify-center border p-2 transition-opacity hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--card-border)',
              color: 'var(--text)',
            }}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
