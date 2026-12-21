import React from 'react';
import { logHrFormOpened } from '../../services/notificationsService';

const SICK_LEAVE_FORM_URL = 'https://forms.gle/w43YNqJnjeoa8WhX8';

const InfoRow: React.FC<{ icon: string; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-7 h-7 rounded-lg bg-kameya-burgundy/10 flex items-center justify-center flex-shrink-0 mt-0.5">
      <i className={`fas ${icon} text-kameya-burgundy text-xs`}></i>
    </div>
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-sm text-slate-800">{value}</p>
    </div>
  </div>
);

export const HrSickLeaveView: React.FC = () => {
  const handleOpen = () => {
    logHrFormOpened('sick_leave').catch(() => {});
    window.open(SICK_LEAVE_FORM_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Лікарняні та довідки</h1>
        <p className="text-sm text-slate-500 mt-1">Реєстрація консультації з лікарем та медичних довідок</p>
      </div>

      {/* Key highlight */}
      <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-2xl px-5 py-4">
        <i className="fas fa-circle-check text-green-500 mt-0.5 flex-shrink-0"></i>
        <p className="text-sm text-green-800 font-medium">
          Паперові довідки передавати на відділ більше не потрібно — достатньо фото у формі.
        </p>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="bg-kameya-burgundy/5 border-b border-kameya-burgundy/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kameya-burgundy/10 flex items-center justify-center flex-shrink-0">
              <i className="fas fa-notes-medical text-kameya-burgundy text-lg"></i>
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-800">Форма реєстрації консультації</h2>
              <p className="text-xs text-slate-500 mt-0.5">Час заповнення: до 1 хвилини</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            За посиланням нижче додано форму для реєстрації вашої консультації з лікарем. Заповнюється швидко — знадобляться лише базові дані.
          </p>

          {/* What to fill in */}
          <div className="bg-slate-50 rounded-xl px-5 py-4 space-y-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Що потрібно вказати</p>
            <div className="space-y-3">
              <InfoRow icon="fa-user"        label="ПІБ"             value="Прізвище, ім'я та по батькові" />
              <InfoRow icon="fa-calendar"    label="Період хвороби"  value="Дати початку та кінця" />
              <InfoRow icon="fa-building"    label="Відділ"          value="Ваш підрозділ" />
              <InfoRow icon="fa-camera"      label="Фото довідки"    value="Скан або знімок паперової довідки" />
            </div>
          </div>

          <button
            onClick={handleOpen}
            className="flex items-center justify-center gap-2 w-full bg-kameya-burgundy hover:bg-kameya-burgundy/90 text-white font-semibold py-3.5 rounded-xl transition-colors shadow-sm"
          >
            <i className="fas fa-external-link-alt text-sm"></i>
            <span>Відкрити форму</span>
          </button>

          <p className="text-xs text-slate-400 text-center">
            Форма відкриється в новій вкладці (Google Forms)
          </p>
        </div>
      </div>

      {/* Info footer */}
      <div className="flex items-start gap-2 text-xs text-slate-400">
        <i className="fas fa-circle-info mt-0.5 flex-shrink-0"></i>
        <span>
          Якщо виникли питання щодо оформлення лікарняного, зверніться до HR відділу.
        </span>
      </div>
    </div>
  );
};
