import type { ProfileId, ServiceItem } from '../types';

export interface PresetDefinition {
  presetId: string;
  group: 'core' | 'optional';
  title: {
    ua: string;
    en: string;
  };
  subtitle: {
    ua: string;
    en: string;
  };
  intervalsByProfile: Record<ProfileId, number>;
}

export const PROFILE_META: Record<
  ProfileId,
  {
    id: ProfileId;
    label: { ua: string; en: string };
    hint: { ua: string; en: string };
  }
> = {
  base: {
    id: 'base',
    label: { ua: 'Базовий', en: 'Standard' },
    hint: {
      ua: 'Збалансований графік для одного дорослого',
      en: 'Balanced preventive schedule for one adult',
    },
  },
  canada: {
    id: 'canada',
    label: { ua: 'Канада (CTFPHC)', en: 'Canada (CTFPHC)' },
    hint: {
      ua: 'Орієнтири Canadian Task Force on Preventive Health Care',
      en: 'Aligned with Canadian Task Force on Preventive Health Care',
    },
  },
  ukraine: {
    id: 'ukraine',
    label: { ua: 'Україна (МОЗ)', en: 'Ukraine (MOH)' },
    hint: {
      ua: 'Орієнтири профілактичного календаря МОЗ України',
      en: 'Aligned with Ukraine Ministry of Health preventive schedule',
    },
  },
};

export const PRESET_CATALOG: PresetDefinition[] = [
  {
    presetId: 'dentist',
    group: 'core',
    title: {
      ua: 'Стоматолог (огляд + чистка)',
      en: 'Dentist (exam + cleaning)',
    },
    subtitle: {
      ua: 'Гігієнічна чистка та профілактичний огляд',
      en: 'Routine dental checkup and hygiene cleaning',
    },
    intervalsByProfile: { base: 6, canada: 6, ukraine: 6 },
  },
  {
    presetId: 'vision',
    group: 'core',
    title: {
      ua: 'Зір (оптометрист)',
      en: 'Vision (optometrist)',
    },
    subtitle: {
      ua: 'Перевірка гостроти зору та очного дна',
      en: 'Comprehensive eye and vision exam',
    },
    intervalsByProfile: { base: 24, canada: 24, ukraine: 24 },
  },
  {
    presetId: 'blood_pressure',
    group: 'core',
    title: {
      ua: 'Артеріальний тиск',
      en: 'Blood pressure check',
    },
    subtitle: {
      ua: 'Скринінг гіпертензії у лікаря або вдома',
      en: 'Hypertension screening at clinic or home',
    },
    intervalsByProfile: { base: 12, canada: 12, ukraine: 12 },
  },
  {
    presetId: 'family_doctor_skin',
    group: 'core',
    title: {
      ua: 'Сімейний лікар + шкіра/родимки',
      en: 'Family doctor + skin check',
    },
    subtitle: {
      ua: 'Загальний профілактичний візит та огляд родимок',
      en: 'Annual check-in, risk factors, and mole check',
    },
    intervalsByProfile: { base: 12, canada: 12, ukraine: 12 },
  },
  {
    presetId: 'tdap_vaccine',
    group: 'core',
    title: {
      ua: 'Щеплення АДП-М (правець/дифтерія)',
      en: 'Td/Tdap booster (tetanus/diphtheria)',
    },
    subtitle: {
      ua: 'Ревакцинація дорослих кожні 10 років',
      en: 'Adult booster every 10 years',
    },
    intervalsByProfile: { base: 120, canada: 120, ukraine: 120 },
  },
  {
    presetId: 'blood_panel',
    group: 'core',
    title: {
      ua: 'Базовий чекап крові (глюкоза / ліпіди)',
      en: 'Basic blood panel (glucose / lipids)',
    },
    subtitle: {
      ua: 'Глюкоза / HbA1c та ліпідний профіль',
      en: 'Glucose / HbA1c and lipid profile screening',
    },
    intervalsByProfile: { base: 24, canada: 36, ukraine: 12 },
  },
  // Optional presets
  {
    presetId: 'flu_shot',
    group: 'optional',
    title: {
      ua: 'Сезонне щеплення від грипу',
      en: 'Seasonal flu shot',
    },
    subtitle: {
      ua: 'Щорічна вакцинація перед зимовим сезоном',
      en: 'Annual influenza vaccination before winter',
    },
    intervalsByProfile: { base: 12, canada: 12, ukraine: 12 },
  },
  {
    presetId: 'vitamin_d',
    group: 'optional',
    title: {
      ua: 'Вітамін D / феритин',
      en: 'Vitamin D / ferritin',
    },
    subtitle: {
      ua: 'Контроль дефіцитів (актуально для зими)',
      en: 'Deficiency check (especially for northern winters)',
    },
    intervalsByProfile: { base: 12, canada: 12, ukraine: 12 },
  },
  {
    presetId: 'fit_45',
    group: 'optional',
    title: {
      ua: 'Скринінг 45+ (FIT-тест кишечника)',
      en: '45+ Screening (FIT colon test)',
    },
    subtitle: {
      ua: 'Доказовий скринінг колоректального ризику',
      en: 'Evidence-based colorectal screening',
    },
    intervalsByProfile: { base: 24, canada: 24, ukraine: 24 },
  },
  {
    presetId: 'pap_hpv',
    group: 'optional',
    title: {
      ua: 'Жіночий скринінг (Pap / HPV)',
      en: 'Cervical screening (Pap / HPV)',
    },
    subtitle: {
      ua: 'Профілактичний скринінг для жінок 25–69 р.',
      en: 'Preventive screening for women aged 25–69',
    },
    intervalsByProfile: { base: 36, canada: 36, ukraine: 36 },
  },
];

export const PRESET_MAP = new Map<string, PresetDefinition>(
  PRESET_CATALOG.map((preset) => [preset.presetId, preset])
);

export function createItemFromPreset(
  preset: PresetDefinition,
  profile: ProfileId,
  todayIso: string
): ServiceItem {
  return {
    id: `${preset.presetId}-${Math.random().toString(36).slice(2, 8)}`,
    presetId: preset.presetId,
    intervalMonths: preset.intervalsByProfile[profile],
    lastDate: null,
    note: '',
    history: [],
    createdAt: todayIso,
  };
}

export function createCorePresetItems(profile: ProfileId, todayIso: string): ServiceItem[] {
  return PRESET_CATALOG.filter((p) => p.group === 'core').map((preset) =>
    createItemFromPreset(preset, profile, todayIso)
  );
}
