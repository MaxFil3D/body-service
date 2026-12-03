import { ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AddServiceModal } from './components/AddServiceModal';
import { BodyIndexHero, type StatusFilter } from './components/BodyIndexHero';
import { Header } from './components/Header';
import { PilotHud } from './components/PilotHud';
import { ServiceCard } from './components/ServiceCard';
import { getTranslations } from './lib/i18n';
import {
  createCorePresetItems,
  createItemFromPreset,
  PRESET_MAP,
  PROFILE_META,
  type PresetDefinition,
} from './lib/presets';
import { calculatePilotProgress } from './lib/pilot';
import { calculateBodyIndex, getTodayIso } from './lib/schedule';
import {
  exportStateJson,
  loadState,
  parseAndValidateState,
  saveState,
} from './lib/storage';
import type { AppState, ProfileId, ServiceItem } from './types';

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeFilter, setActiveFilter] = useState<StatusFilter>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'ok' | 'error' } | null>(null);

  const t = getTranslations(state.language);
  const today = getTodayIso();

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.lang = state.language === 'ua' ? 'uk' : 'en';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#050608' : '#F9FAFC');
    }
  }, [state.theme, state.language]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ message, tone });
  };

  const { evaluated, summary } = useMemo(
    () => calculateBodyIndex(state.items, today),
    [state.items, today]
  );

  const pilot = useMemo(() => calculatePilotProgress(state.items), [state.items]);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return evaluated;
    return evaluated.filter((ev) => ev.status === activeFilter);
  }, [evaluated, activeFilter]);

  const existingPresetIds = useMemo(
    () => new Set(state.items.map((item) => item.presetId).filter((id): id is string => Boolean(id))),
    [state.items]
  );

  const handleToggleLanguage = () => {
    setState((prev) => ({
      ...prev,
      language: prev.language === 'ua' ? 'en' : 'ua',
    }));
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  const handleProfileChange = (nextProfile: ProfileId) => {
    setState((prev) => ({
      ...prev,
      profile: nextProfile,
      items: prev.items.map((item) => {
        if (!item.presetId) return item;
        const preset = PRESET_MAP.get(item.presetId);
        if (!preset) return item;
        return {
          ...item,
          intervalMonths: preset.intervalsByProfile[nextProfile],
        };
      }),
    }));
    showToast(`${t.profileSwitchHint}: ${PROFILE_META[nextProfile].label[state.language]}`);
  };

  const handleDoneToday = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const nextHistory =
          item.lastDate && item.lastDate !== today
            ? [{ date: item.lastDate, ...(item.note ? { note: item.note } : {}) }, ...item.history]
            : item.history;
        return {
          ...item,
          lastDate: today,
          history: nextHistory,
        };
      }),
    }));
  };

  const handleUpdateItem = (
    id: string,
    patch: {
      customTitle?: string;
      intervalMonths: number;
      lastDate: string | null;
      note: string;
    }
  ) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          ...(patch.customTitle !== undefined ? { customTitle: patch.customTitle } : {}),
          intervalMonths: patch.intervalMonths,
          lastDate: patch.lastDate,
          note: patch.note,
        };
      }),
    }));
  };

  const handleDeleteHistoryEntry = (itemId: string, index: number) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          history: item.history.filter((_, idx) => idx !== index),
        };
      }),
    }));
  };

  const handleRemoveItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleAddPreset = (preset: PresetDefinition) => {
    if (existingPresetIds.has(preset.presetId)) return;
    const newItem = createItemFromPreset(preset, state.profile, today);
    setState((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const handleAddCustom = (payload: {
    title: string;
    intervalMonths: number;
    lastDate: string | null;
  }) => {
    const newItem: ServiceItem = {
      id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      customTitle: payload.title,
      intervalMonths: payload.intervalMonths,
      lastDate: payload.lastDate,
      note: '',
      history: [],
      createdAt: today,
    };
    setState((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const handleRestoreCorePresets = () => {
    setState((prev) => ({
      ...prev,
      items: createCorePresetItems(prev.profile, today),
    }));
  };

  const handleExportJson = () => {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bodyservice-backup-${today}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const res = parseAndValidateState(text);
      if (!res.ok) {
        showToast(
          res.error === 'invalid_json' ? t.importErrorJson : t.importErrorSchema,
          'error'
        );
        return;
      }
      setState(res.state);
      showToast(t.importSuccess, 'ok');
    } catch {
      showToast(t.importErrorJson, 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-10 pb-10">
        <Header
          language={state.language}
          theme={state.theme}
          onToggleLanguage={handleToggleLanguage}
          onToggleTheme={handleToggleTheme}
          onExportJson={handleExportJson}
          onImportJsonFile={handleImportJsonFile}
        />

        {toast && (
          <div
            role="status"
            className="mt-3 rounded-[14px] border px-4 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: toast.tone === 'error' ? 'var(--due-soft)' : 'var(--ok-soft)',
              borderColor: toast.tone === 'error' ? 'var(--due)' : 'var(--ok)',
              color: toast.tone === 'error' ? 'var(--due)' : 'var(--ok)',
            }}
          >
            {toast.message}
          </div>
        )}

        <main className="mt-4 space-y-5">
          <PilotHud progress={pilot} language={state.language} />

          <BodyIndexHero
            summary={summary}
            profile={state.profile}
            language={state.language}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            onProfileChange={handleProfileChange}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />

          {state.items.length === 0 ? (
            <section className="card-surface p-8 text-center">
              <h3 className="text-base font-bold" style={{ color: 'var(--text)' }}>
                {t.emptyListTitle}
              </h3>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.emptyListHint}
              </p>
              <button
                type="button"
                onClick={handleRestoreCorePresets}
                className="btn-rounded mt-4 inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {t.restoreCorePresets}
              </button>
            </section>
          ) : (
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filteredItems.map((ev) => (
                <ServiceCard
                  key={ev.item.id}
                  evaluated={ev}
                  language={state.language}
                  onDoneToday={handleDoneToday}
                  onUpdateItem={handleUpdateItem}
                  onDeleteHistoryEntry={handleDeleteHistoryEntry}
                  onRemoveItem={handleRemoveItem}
                />
              ))}
            </section>
          )}
        </main>
      </div>

      <footer
        className="border-t py-5 px-4 sm:px-6"
        style={{ borderColor: 'var(--card-border)' }}
      >
        <div className="mx-auto max-w-7xl flex items-start gap-2.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
          <p>{t.disclaimer}</p>
        </div>
      </footer>

      <AddServiceModal
        isOpen={isAddModalOpen}
        language={state.language}
        profile={state.profile}
        existingPresetIds={existingPresetIds}
        onClose={() => setIsAddModalOpen(false)}
        onAddPreset={handleAddPreset}
        onAddCustom={handleAddCustom}
      />
    </div>
  );
}

export default App;
