import React from 'react';

export const HrScannersView: React.FC = () => (
  <div className="max-w-2xl mx-auto space-y-6">
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Звітність по сканерах</h1>
      <p className="text-sm text-slate-500 mt-1">Форма для підтвердження вечірньої відмітки</p>
    </div>

    {/* Alert banner */}
    <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
      <i className="fas fa-triangle-exclamation text-amber-500 mt-0.5 flex-shrink-0"></i>
      <p className="text-sm text-amber-800 font-medium">
        Лише для вечора. Це допоміжний інструмент для виняткових ситуацій, а не для щоденного використання.
      </p>
    </div>

    {/* Main card */}
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-kameya-burgundy/5 border-b border-kameya-burgundy/10 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-kameya-burgundy/10 flex items-center justify-center flex-shrink-0">
            <i className="fas fa-barcode text-kameya-burgundy text-lg"></i>
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-800">Забули відмітитися ввечері?</h2>
            <p className="text-xs text-slate-500 mt-0.5">Скористайтесь формою нижче</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-5">
        <p className="text-sm text-slate-600 leading-relaxed">
          Якщо ви забули відмітитися ввечері, скористайтеся цією формою. Заповнення забере лише{' '}
          <span className="font-semibold text-slate-800">3 хвилини</span> вашого часу.
        </p>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <span className="w-6 h-6 rounded-full bg-kameya-burgundy text-white text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
            <span>Натисніть кнопку нижче, щоб відкрити форму</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <span className="w-6 h-6 rounded-full bg-kameya-burgundy text-white text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
            <span>Заповніть усі поля форми</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <span className="w-6 h-6 rounded-full bg-kameya-burgundy text-white text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
            <span>Надішліть відповідь — все готово!</span>
          </div>
        </div>

        <a
          href="https://forms.gle/a89Sqxmety3sZBfm8"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full bg-kameya-burgundy hover:bg-kameya-burgundy/90 text-white font-semibold py-3.5 rounded-xl transition-colors shadow-sm"
        >
          <i className="fas fa-external-link-alt text-sm"></i>
          <span>Відкрити форму</span>
        </a>

        <p className="text-xs text-slate-400 text-center">
          Форма відкриється в новій вкладці (Google Forms)
        </p>
      </div>
    </div>

    {/* Info footer */}
    <div className="flex items-start gap-2 text-xs text-slate-400">
      <i className="fas fa-circle-info mt-0.5 flex-shrink-0"></i>
      <span>
        Маєте питання щодо відміток? Зверніться до свого керівника або HR відділу.
      </span>
    </div>
  </div>
);
