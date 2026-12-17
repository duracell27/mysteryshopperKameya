import React, { useState } from 'react';
import { useAccess, AccessRule, LearningRule, GlobalFeatures } from '../../context/AccessContext';
import { apiFetch } from '../../services/apiFetch';

// ─── Module access matrix ─────────────────────────────────────────────────────

const MODULE_ROW_LABELS: { division: string; position: string; label: string }[] = [
  { division: 'stores',   position: 'Початківець консультант', label: 'Магазини / Початківець консультант' },
  { division: 'stores',   position: 'Консультант',             label: 'Магазини / Консультант' },
  { division: 'stores',   position: 'Керівник',                label: 'Магазини / Керівник' },
  { division: 'office',   position: 'Співробітник',            label: 'Офіс / Співробітник' },
  { division: 'office',   position: 'Керівник',                label: 'Офіс / Керівник' },
  { division: 'security', position: 'Охоронець',               label: 'Охорона / Охоронець' },
  { division: 'security', position: 'Керівник',                label: 'Охорона / Керівник' },
];

type ModuleField = 'mysteryShop' | 'onboarding' | 'learning' | 'shop' | 'library' | 'hrReports';

const MODULE_COLS: { key: ModuleField; label: string }[] = [
  { key: 'mysteryShop', label: 'Таємний покупець' },
  { key: 'onboarding',  label: 'Онбординг' },
  { key: 'learning',    label: 'Навчання' },
  { key: 'shop',        label: 'Магазин' },
  { key: 'library',     label: 'Бібліотека' },
  { key: 'hrReports',   label: 'HR звітність' },
];

// ─── Learning section matrix ──────────────────────────────────────────────────

const LEARNING_ROW_LABELS: { division: string; group?: string; position?: string; label: string }[] = [
  { division: 'stores',   position: 'Початківець консультант', label: 'Магазини / Початківець' },
  { division: 'stores',   position: 'Консультант',             label: 'Магазини / Консультант' },
  { division: 'stores',   position: 'Керівник',                label: 'Магазини / Керівник' },
  { division: 'office',   group:    'marketing',               label: 'Офіс — Маркетинг' },
  { division: 'office',   group:    'other',                   label: 'Офіс — Інші відділи' },
  { division: 'security',                                       label: 'Охорона' },
];

type LearningField = 'general' | 'start' | 'consultant' | 'managers' | 'marketing';

const LEARNING_COLS: { key: LearningField; label: string }[] = [
  { key: 'general',    label: 'Заг. розвиток' },
  { key: 'start',      label: 'Старт роботи' },
  { key: 'consultant', label: 'Прод.-консульт.' },
  { key: 'managers',   label: 'Керівники' },
  { key: 'marketing',  label: 'Маркетинг' },
];

// ─── Toggle component ─────────────────────────────────────────────────────────

const Toggle: React.FC<{ on: boolean; busy: boolean; onToggle: () => void }> = ({ on, busy, onToggle }) => (
  <button
    onClick={onToggle}
    disabled={busy}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
      on ? 'bg-kameya-burgundy' : 'bg-slate-200'
    } ${busy ? 'opacity-50' : ''}`}
  >
    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
      on ? 'translate-x-6' : 'translate-x-1'
    }`} />
  </button>
);

// ─── AccessMatrixView ─────────────────────────────────────────────────────────

export const AccessMatrixView: React.FC = () => {
  const { matrix, learningMatrix, globalFeatures, refreshMatrix } = useAccess();
  const [saving, setSaving] = useState<string | null>(null);

  const handleGlobalFeatureToggle = async (key: keyof GlobalFeatures, value: boolean) => {
    setSaving(`global-${key}`);
    try {
      await apiFetch('/api/access-matrix', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ globalFeatures: { ...(globalFeatures ?? {}), [key]: value } }),
      });
      await refreshMatrix();
    } catch (err) {
      console.error('Failed to save global feature:', err);
      alert('Помилка збереження. Спробуйте ще раз.');
      await refreshMatrix();
    } finally {
      setSaving(null);
    }
  };

  if (!matrix || !learningMatrix) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="fas fa-spinner fa-spin text-kameya-burgundy text-2xl" />
      </div>
    );
  }

  // ── Module matrix helpers ──
  const getModuleRule = (division: string, position: string): AccessRule | undefined =>
    matrix.find(r => r.division === division && r.position === position);

  const handleModuleToggle = async (division: string, position: string, field: ModuleField, value: boolean) => {
    const key = `mod-${division}-${position}-${field}`;
    setSaving(key);
    const updated: AccessRule[] = MODULE_ROW_LABELS.map(row => {
      const existing = getModuleRule(row.division, row.position);
      const modules  = existing?.modules ?? { mysteryShop: false, onboarding: false, learning: true, shop: false, library: false, hrReports: false };
      if (row.division === division && row.position === position) {
        return { division: row.division, position: row.position, modules: { ...modules, [field]: value } };
      }
      return { division: row.division, position: row.position, modules };
    });
    try {
      await apiFetch('/api/access-matrix', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rules: updated }),
      });
      await refreshMatrix();
    } catch (err) {
      console.error('Failed to save module access:', err);
      alert('Помилка збереження. Спробуйте ще раз.');
      await refreshMatrix();
    } finally {
      setSaving(null);
    }
  };

  // ── Learning matrix helpers ──
  const getLearningRule = (row: typeof LEARNING_ROW_LABELS[number]): LearningRule | undefined =>
    learningMatrix.find(r => {
      if (r.division !== row.division) return false;
      if (row.group === 'other') return r.group === 'other';
      if (row.group) return r.group === row.group;
      if (row.position) return r.position === row.position;
      return !r.group && !r.position;
    });

  const handleLearningToggle = async (
    row: typeof LEARNING_ROW_LABELS[number],
    field: LearningField,
    value: boolean,
  ) => {
    const key = `learn-${row.division}-${row.group ?? ''}-${row.position ?? ''}-${field}`;
    setSaving(key);
    const updated: LearningRule[] = LEARNING_ROW_LABELS.map(r => {
      const existing = getLearningRule(r);
      const sections = existing?.sections ?? { general: false, start: false, consultant: false, managers: false, marketing: false };
      const isTarget = r.division === row.division && r.group === row.group && r.position === row.position;
      return {
        division: r.division,
        ...(r.group     ? { group:    r.group    } : {}),
        ...(r.position  ? { position: r.position } : {}),
        sections: isTarget ? { ...sections, [field]: value } : sections,
      };
    });
    try {
      await apiFetch('/api/access-matrix', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ learningRules: updated }),
      });
      await refreshMatrix();
    } catch (err) {
      console.error('Failed to save learning access:', err);
      alert('Помилка збереження. Спробуйте ще раз.');
      await refreshMatrix();
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">Матриця доступів</h1>

      {/* Module access table */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-3">Доступ до модулів</h2>
        <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-6 py-4 font-semibold text-slate-600 w-64">Підрозділ / Посада</th>
                {MODULE_COLS.map(col => (
                  <th key={col.key} className="px-6 py-4 font-semibold text-slate-600 text-center">{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODULE_ROW_LABELS.map((row, idx) => {
                const rule = getModuleRule(row.division, row.position);
                return (
                  <tr key={row.label} className={idx % 2 === 0 ? 'bg-kameya-burgundy/5' : ''}>
                    <td className="px-6 py-4 font-medium text-slate-700">{row.label}</td>
                    {MODULE_COLS.map(col => {
                      const isOn = rule?.modules[col.key] ?? false;
                      const key  = `mod-${row.division}-${row.position}-${col.key}`;
                      return (
                        <td key={col.key} className="px-6 py-4 text-center">
                          <Toggle on={isOn} busy={saving === key} onToggle={() => handleModuleToggle(row.division, row.position, col.key, !isOn)} />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="h-0.5 bg-kameya-burgundy opacity-40 rounded-full" />

      {/* Learning sections table */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-3">Доступ до розділів навчання</h2>
        <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-6 py-4 font-semibold text-slate-600 w-52">Роль</th>
                {LEARNING_COLS.map(col => (
                  <th key={col.key} className="px-4 py-4 font-semibold text-slate-600 text-center">{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LEARNING_ROW_LABELS.map((row, idx) => {
                const rule = getLearningRule(row);
                return (
                  <tr key={row.label} className={idx % 2 === 0 ? 'bg-kameya-burgundy/5' : ''}>
                    <td className="px-6 py-4 font-medium text-slate-700">{row.label}</td>
                    {LEARNING_COLS.map(col => {
                      const isOn = rule?.sections[col.key] ?? false;
                      const key  = `learn-${row.division}-${row.group ?? ''}-${row.position ?? ''}-${col.key}`;
                      return (
                        <td key={col.key} className="px-4 py-4 text-center">
                          <Toggle on={isOn} busy={saving === key} onToggle={() => handleLearningToggle(row, col.key, !isOn)} />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="h-0.5 bg-kameya-burgundy opacity-40 rounded-full" />

      {/* Seasonal (global) features */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-1">Сезонні функції</h2>
        <p className="text-xs text-slate-400 mb-3">Вмикаються глобально для всіх співробітників одночасно.</p>
        <div className="bg-white rounded-2xl shadow-sm px-6 py-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-700">🎅 Таємний Миколай — співробітники</div>
              <div className="text-xs text-slate-400 mt-0.5">Показує вкладку "Таємний Миколай" всім співробітникам</div>
            </div>
            <Toggle
              on={globalFeatures?.secretSanta ?? false}
              busy={saving === 'global-secretSanta'}
              onToggle={() => handleGlobalFeatureToggle('secretSanta', !(globalFeatures?.secretSanta ?? false))}
            />
          </div>
          <div className="border-t border-slate-100" />
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-700">🎅 Таємний Миколай — адміни</div>
              <div className="text-xs text-slate-400 mt-0.5">Показує вкладку "Таємний Миколай" адміністраторам</div>
            </div>
            <Toggle
              on={globalFeatures?.secretSantaAdmin ?? false}
              busy={saving === 'global-secretSantaAdmin'}
              onToggle={() => handleGlobalFeatureToggle('secretSantaAdmin', !(globalFeatures?.secretSantaAdmin ?? false))}
            />
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400">Зміни застосовуються одразу. Адміни мають доступ до всього незалежно від матриці.</p>
    </div>
  );
};
