import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthUser } from '../types';
import { getDivisionLabel, getGroupLabel } from '../config/org-structure';
import { useAccess } from '../context/AccessContext';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  user: AuthUser;
  onLogout: () => void;
  notificationsUnread?: number;
  systemUnread?: number;
  shopOrdersPending?: number;
  libraryLoansPending?: number;
  onOpenSystemPanel?: () => void;
  onChangePassword?: () => void;
}

const ADMIN_NAV = [
  { path: '/admin',               label: 'Дашборд',    icon: 'fa-house',   notifKey: null },
  { path: '/admin/access',        label: 'Доступи',    icon: 'fa-sliders', notifKey: null },
  { path: '/admin/notifications', label: 'Сповіщення', icon: 'fa-bell',    notifKey: 'notifications' as const },
];

const ADMIN_TEAM_ITEMS = [
  { path: '/admin/users',     label: 'Користувачі',        icon: 'fa-users'   },
  { path: '/admin/structure', label: 'Структура компанії', icon: 'fa-sitemap' },
];

const ADMIN_REPORTS_ITEMS = [
  { path: '/admin/reports/upload', label: 'Завантаження звітів', icon: 'fa-file-arrow-up' },
  { path: '/admin/reports',        label: 'Всі звіти',           icon: 'fa-list-check'    },
];

const ADMIN_ONBOARDING_ITEMS = [
  { path: '/admin/onboarding/trainees', label: 'Стажери',           icon: 'fa-people-group'  },
  { path: '/admin/onboarding/dayplans', label: 'Управління планом', icon: 'fa-calendar-days' },
];

const ADMIN_SHOP_ITEMS = [
  { path: '/admin/shop/products', label: 'Товари',          icon: 'fa-boxes-stacked' },
  { path: '/admin/shop/orders',   label: 'Замовлення',      icon: 'fa-shopping-bag'  },
  { path: '/admin/shop/preview',  label: 'Вигляд магазину', icon: 'fa-eye'           },
];

const LEARNING_PATH_SECTION: Record<string, 'general' | 'start' | 'consultant' | 'managers' | 'marketing'> = {
  '/learning':            'general',
  '/learning/start':      'start',
  '/learning/consultant': 'consultant',
  '/learning/managers':   'managers',
  '/learning/marketing':  'marketing',
};

const MODULE_NAV = [
  {
    key: 'mysteryShop' as const,
    label: 'Таємний покупець',
    icon: 'fa-user-secret',
    paths: ['/', '/reports', '/progress', '/development-plan', '/quiz'],
    defaultPath: '/',
    items: [
      { path: '/',                label: 'Дашборд',       icon: 'fa-clipboard-list', learningKey: null },
      { path: '/reports',         label: 'Мої звіти',     icon: 'fa-clipboard-list', learningKey: null },
      { path: '/progress',        label: 'Мій прогрес',   icon: 'fa-trophy',          learningKey: null },
      { path: '/development-plan', label: 'План розвитку', icon: 'fa-graduation-cap', learningKey: null },
    ],
  },
  {
    key: 'onboarding' as const,
    label: 'Онбординг',
    icon: 'fa-user-clock',
    paths: ['/onboarding/14', '/onboarding/30', '/onboarding/60'],
    defaultPath: '/onboarding/14',
    items: [
      { path: '/onboarding/14', label: '14 днів', icon: 'fa-calendar-days', learningKey: null },
      { path: '/onboarding/30', label: '30 днів', icon: 'fa-calendar-days', learningKey: null },
      { path: '/onboarding/60', label: '60 днів', icon: 'fa-calendar-days', learningKey: null },
    ],
  },
  {
    key: 'learning' as const,
    label: 'Навчання',
    icon: 'fa-book-open',
    paths: ['/learning', '/learning/start', '/learning/consultant', '/learning/managers', '/learning/marketing'],
    defaultPath: '/learning',
    items: [
      { path: '/learning',             label: 'Загальний розвиток',    icon: 'fa-seedling', learningKey: 'general' as const },
      { path: '/learning/start',       label: 'Старт роботи',          icon: 'fa-play',     learningKey: 'start' as const },
      { path: '/learning/consultant',  label: 'Продавець-консультант', icon: 'fa-tag',      learningKey: 'consultant' as const },
      { path: '/learning/managers',    label: 'Керівники',             icon: 'fa-crown',    learningKey: 'managers' as const },
      { path: '/learning/marketing',   label: 'Маркетинг',             icon: 'fa-bullhorn', learningKey: 'marketing' as const },
    ],
  },
  {
    key: 'shop' as const,
    label: 'Магазин',
    icon: 'fa-store',
    paths: ['/shop', '/orders'],
    defaultPath: '/shop',
    items: [
      { path: '/shop',   label: 'Каталог товарів', icon: 'fa-tags', learningKey: null },
      { path: '/orders', label: 'Мої замовлення',  icon: 'fa-box',  learningKey: null },
    ],
  },
  {
    key: 'library' as const,
    label: 'Бібліотека',
    icon: 'fa-book-open',
    paths: ['/library', '/library/my-loans'] as const,
    defaultPath: '/library',
    items: [
      { path: '/library',          label: 'Каталог книг', icon: 'fa-book-open', learningKey: null },
      { path: '/library/my-loans', label: 'Мої книги',    icon: 'fa-bookmark',  learningKey: null },
    ],
  },
  {
    key: 'secretSanta' as const,
    label: 'Таємний Миколай',
    icon: 'fa-gift',
    paths: ['/secret-santa'],
    defaultPath: '/secret-santa',
    items: [
      { path: '/secret-santa', label: 'Мій подарунок', icon: 'fa-gift', learningKey: null },
    ],
  },
  {
    key: 'hrReports' as const,
    label: 'HR звітність',
    icon: 'fa-file-lines',
    paths: ['/hr-reports/scanners', '/hr-reports/sick-leave'],
    defaultPath: '/hr-reports/scanners',
    items: [
      { path: '/hr-reports/scanners',   label: 'Звітність по сканерах', icon: 'fa-barcode',       learningKey: null },
      { path: '/hr-reports/sick-leave', label: 'Лікарняні та довідки',  icon: 'fa-notes-medical', learningKey: null },
    ],
  },
] as const;

type ModuleKey = typeof MODULE_NAV[number]['key'];

const Badge: React.FC<{ count: number }> = ({ count }) => {
  if (count <= 0) return null;
  return (
    <span className="ml-auto flex-shrink-0 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center leading-none">
      {count > 99 ? '99+' : count}
    </span>
  );
};

const MobileAvatarButton: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { token, updateUser } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 3500);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showError('Файл більше 5 МБ');
      e.target.value = '';
      return;
    }
    setUploading(true);
    onDone();
    try {
      const form = new FormData();
      form.append('avatar', file);
      const res = await fetch('/api/auth/avatar', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.message || 'Помилка завантаження');
        return;
      }
      const { avatarUrl } = await res.json();
      updateUser({ avatarUrl });
    } catch {
      showError('Помилка завантаження');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <>
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap"
      >
        <i className={`fas ${uploading ? 'fa-spinner fa-spin' : 'fa-camera'} text-xs`}></i>
        <span>Змінити аватарку</span>
      </button>
      {errorMsg && (
        <p className="px-3 pb-1.5 text-xs text-red-500">{errorMsg}</p>
      )}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
    </>
  );
};

const AvatarCircle: React.FC<{
  avatarUrl?: string | null;
  name: string;
  phone: string;
  size: 'sm' | 'md';
  editable?: boolean;
}> = ({ avatarUrl, name, phone, size, editable }) => {
  const [imgError, setImgError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { token, updateUser } = useAuth();

  const [cacheKey, setCacheKey] = useState(() => Date.now());
  const dim = size === 'md' ? 'w-10 h-10 text-sm' : 'w-8 h-8 text-xs';
  const initial = (name || phone).charAt(0).toUpperCase();

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 3500);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showError('Файл більше 5 МБ');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append('avatar', file);
      const res = await fetch('/api/auth/avatar', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.message || 'Помилка завантаження');
        return;
      }
      const { avatarUrl: newUrl } = await res.json();
      updateUser({ avatarUrl: newUrl });
      setImgError(false);
      setCacheKey(Date.now());
    } catch {
      showError('Помилка завантаження');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const inner = uploading ? (
    <div className={`${dim} rounded-full bg-white/20 flex items-center justify-center flex-shrink-0`}>
      <i className="fas fa-spinner fa-spin text-xs" />
    </div>
  ) : avatarUrl && !imgError ? (
    <img src={`${avatarUrl}?t=${cacheKey}`} alt={name} className={`${dim} rounded-full object-cover flex-shrink-0`} onError={() => setImgError(true)} />
  ) : (
    <div className={`${dim} rounded-full bg-white/20 flex items-center justify-center font-bold flex-shrink-0`}>
      {initial}
    </div>
  );

  if (!editable) return inner;

  return (
    <div className="relative flex-shrink-0">
      <div
        className="relative group"
        style={{ width: size === 'md' ? '2.5rem' : '2rem', height: size === 'md' ? '2.5rem' : '2rem' }}
      >
        {inner}
        <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <i className="fas fa-pencil text-white" style={{ fontSize: size === 'md' ? '0.65rem' : '0.55rem' }} />
        </div>
        <input
          type="file"
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rounded-full"
          onChange={handleFileChange}
        />
      </div>
      {errorMsg && (
        <div className="absolute left-12 top-1/2 -translate-y-1/2 bg-red-600 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap z-50">
          {errorMsg}
        </div>
      )}
    </div>
  );
};

export const Layout: React.FC<LayoutProps> = ({
  children,
  user,
  onLogout,
  notificationsUnread = 0,
  systemUnread = 0,
  shopOrdersPending = 0,
  libraryLoansPending = 0,
  onOpenSystemPanel,
  onChangePassword,
}) => {
  const { user: authUser } = useAuth();
  const isAdmin = user.isAdmin;
  const navigate = useNavigate();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const { canMysteryShop, canOnboarding, canLearning, canShop, canLibrary, canSecretSanta, canHrReports, learningAccess } = useAccess();

  const accessMap: Record<ModuleKey, boolean> = {
    mysteryShop: canMysteryShop,
    onboarding:  canOnboarding,
    learning:    canLearning,
    shop:        canShop,
    library:     canLibrary,
    secretSanta: canSecretSanta,
    hrReports:   canHrReports,
  };

  const visibleModules = MODULE_NAV.filter(m => accessMap[m.key]);

  const isAdminShopActive       = location.pathname.startsWith('/admin/shop');
  const isAdminOnboardingActive = location.pathname.startsWith('/admin/onboarding');
  const isAdminTeamActive       = ['/admin/users', '/admin/structure'].some(p => location.pathname.startsWith(p));
  const isAdminReportsActive    = ['/admin/reports'].some(p => location.pathname.startsWith(p));
  const isAdminLibraryActive    = location.pathname.startsWith('/admin/library');
  const isAdminSantaActive      = location.pathname.startsWith('/admin/secret-santa');
  const isAdminInMore           = isAdminTeamActive || location.pathname === '/admin/access' || isAdminOnboardingActive || isAdminShopActive || isAdminSantaActive;

  const getActiveModule = (): ModuleKey | null => {
    const found = visibleModules.find(m =>
      (m.paths as readonly string[]).includes(location.pathname)
    );
    return found?.key ?? null;
  };

  type AdminAccordion = 'team' | 'reports' | 'onboarding' | 'shop' | 'library' | 'santa' | null;

  const getActiveAdminAccordion = (): AdminAccordion => {
    if (isAdminTeamActive)       return 'team';
    if (isAdminReportsActive)    return 'reports';
    if (isAdminOnboardingActive) return 'onboarding';
    if (isAdminShopActive)       return 'shop';
    if (isAdminLibraryActive)    return 'library';
    if (isAdminSantaActive)      return 'santa';
    return null;
  };

  const [openModule,       setOpenModule]       = useState<ModuleKey | null>(getActiveModule);
  const [adminAccordion,   setAdminAccordion]   = useState<AdminAccordion>(getActiveAdminAccordion);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const active = getActiveModule();
    if (active) setOpenModule(active);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, canMysteryShop, canOnboarding, canLearning, canShop, canLibrary, canSecretSanta]);

  useEffect(() => {
    const active = getActiveAdminAccordion();
    if (active) setAdminAccordion(active);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  useEffect(() => { setMobileMoreOpen(false); }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;

  const mobileSubNavItems: { path: string; label: string; icon: string }[] | null = (() => {
    if (isAdmin) {
      if (isAdminTeamActive)       return ADMIN_TEAM_ITEMS;
      if (isAdminReportsActive)    return ADMIN_REPORTS_ITEMS;
      if (isAdminOnboardingActive) return ADMIN_ONBOARDING_ITEMS;
      if (isAdminShopActive)       return ADMIN_SHOP_ITEMS;
      if (isAdminLibraryActive)    return [
        { path: '/admin/library/dashboard', label: 'Дашборд', icon: 'fa-chart-bar'  },
        { path: '/admin/library/books',     label: 'Каталог',  icon: 'fa-book-open'  },
        { path: '/admin/library/loans',     label: 'Запити',   icon: 'fa-list-check' },
      ];
      if (isAdminSantaActive && canSecretSanta) return [
        { path: '/admin/secret-santa',          label: 'Всі учасники',  icon: 'fa-list' },
        { path: '/admin/secret-santa/my-gift',  label: 'Мій подарунок', icon: 'fa-gift' },
      ];
      return null;
    }
    const activeModule = visibleModules.find(m =>
      (m.paths as readonly string[]).some(p => location.pathname === p)
    );
    if (!activeModule) return null;
    const items = activeModule.items.filter(item => {
      if (activeModule.key !== 'learning') return true;
      const sec = item.learningKey;
      return !sec || learningAccess[sec];
    });
    return items.length > 1 ? items : null;
  })();

  const renderAccordion = ({
    label, icon, isActive: active, isOpen, setOpen,
    items, headerBadge,
  }: {
    label: string; icon: string; isActive: boolean; isOpen: boolean;
    setOpen: (v: boolean) => void;
    items: { path: string; label: string; icon: string; badge?: number }[];
    headerBadge?: number;
  }) => (
    <div>
      <button
        onClick={() => {
          if (!isOpen) {
            setOpen(true);
            navigate(items[0].path);
          } else {
            setOpen(false);
          }
        }}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
          active ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
        }`}
      >
        <div className="flex items-center space-x-3">
          <i className={`fas ${icon} w-4 text-center`}></i>
          <span>{label}</span>
          {!isOpen && (headerBadge ?? 0) > 0 && <Badge count={headerBadge!} />}
        </div>
        <i className={`fas fa-chevron-${isOpen ? 'up' : 'down'} text-xs opacity-50`}></i>
      </button>
      {isOpen && (
        <div className="ml-3 mt-1 space-y-0.5 border-l border-white/20 pl-3">
          {items.map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-sm text-left ${
                isActive(item.path) ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
              }`}
            >
              <i className={`fas ${item.icon} w-4 text-center opacity-70`}></i>
              <span>{item.label}</span>
              {(item.badge ?? 0) > 0 && <Badge count={item.badge!} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar для десктопу */}
      <aside className="hidden md:flex flex-col w-64 bg-kameya-burgundy text-white shadow-xl sticky top-0 h-screen">
        <div className="p-2 border-b border-white/20">
          <img src="/LogoLight.png" alt="Kameya Academy" className="w-full" />
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {isAdmin ? (
            <>
              {/* Дашборд */}
              <button
                onClick={() => navigate('/admin')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive('/admin') ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
                }`}
              >
                <i className="fas fa-house w-4 text-center"></i>
                <span>Дашборд</span>
              </button>

              {/* Команда — accordion */}
              {renderAccordion({
                label: 'Команда', icon: 'fa-users',
                isActive: isAdminTeamActive, isOpen: adminAccordion === 'team',
                setOpen: v => setAdminAccordion(v ? 'team' : null),
                items: ADMIN_TEAM_ITEMS,
              })}

              {/* Доступи */}
              <button
                onClick={() => navigate('/admin/access')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive('/admin/access') ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
                }`}
              >
                <i className="fas fa-sliders w-4 text-center"></i>
                <span>Доступи</span>
              </button>

              {/* Звіти — accordion */}
              {renderAccordion({
                label: 'Звіти', icon: 'fa-chart-bar',
                isActive: isAdminReportsActive, isOpen: adminAccordion === 'reports',
                setOpen: v => setAdminAccordion(v ? 'reports' : null),
                items: ADMIN_REPORTS_ITEMS,
              })}

              {/* Сповіщення */}
              <button
                onClick={() => navigate('/admin/notifications')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive('/admin/notifications') ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
                }`}
              >
                <i className="fas fa-bell w-4 text-center"></i>
                <span>Сповіщення</span>
                <Badge count={notificationsUnread} />
              </button>

              {/* Онбординг — accordion */}
              {renderAccordion({
                label: 'Онбординг', icon: 'fa-user-clock',
                isActive: isAdminOnboardingActive, isOpen: adminAccordion === 'onboarding',
                setOpen: v => setAdminAccordion(v ? 'onboarding' : null),
                items: ADMIN_ONBOARDING_ITEMS,
              })}

              {/* Магазин — accordion */}
              <div>
                <button
                  onClick={() => {
                    if (adminAccordion !== 'shop') {
                      setAdminAccordion('shop');
                      navigate('/admin/shop/products');
                    } else {
                      setAdminAccordion(null);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                    isAdminShopActive ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <i className="fas fa-store w-4 text-center"></i>
                    <span>Магазин</span>
                    {shopOrdersPending > 0 && adminAccordion !== 'shop' && (
                      <Badge count={shopOrdersPending} />
                    )}
                  </div>
                  <i className={`fas fa-chevron-${adminAccordion === 'shop' ? 'up' : 'down'} text-xs opacity-50`}></i>
                </button>
                {adminAccordion === 'shop' && (
                  <div className="ml-3 mt-1 space-y-0.5 border-l border-white/20 pl-3">
                    {ADMIN_SHOP_ITEMS.map(item => (
                      <button
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-sm text-left ${
                          isActive(item.path) ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
                        }`}
                      >
                        <i className={`fas ${item.icon} w-4 text-center opacity-70`}></i>
                        <span>{item.label}</span>
                        {item.path === '/admin/shop/orders' && (
                          <Badge count={shopOrdersPending} />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Бібліотека — accordion */}
              {renderAccordion({
                label: 'Бібліотека', icon: 'fa-book-open',
                isActive: isAdminLibraryActive, isOpen: adminAccordion === 'library',
                setOpen: v => setAdminAccordion(v ? 'library' : null),
                headerBadge: libraryLoansPending,
                items: [
                  { path: '/admin/library/dashboard', label: 'Дашборд', icon: 'fa-chart-bar' },
                  { path: '/admin/library/books',     label: 'Каталог', icon: 'fa-book-open' },
                  { path: '/admin/library/loans',     label: 'Запити',  icon: 'fa-list-check', badge: libraryLoansPending },
                ],
              })}

              {/* Таємний Миколай — accordion */}
              {canSecretSanta && renderAccordion({
                label: 'Таємний Миколай', icon: 'fa-gift',
                isActive: isAdminSantaActive, isOpen: adminAccordion === 'santa',
                setOpen: v => setAdminAccordion(v ? 'santa' : null),
                items: [
                  { path: '/admin/secret-santa',          label: 'Всі учасники',  icon: 'fa-list' },
                  { path: '/admin/secret-santa/my-gift',  label: 'Мій подарунок', icon: 'fa-gift' },
                ],
              })}
            </>
          ) : (
            // Employee accordion nav
            visibleModules.map((module) => {
              const isOpen    = openModule === module.key;
              const hasActive = (module.paths as readonly string[]).includes(location.pathname);
              const visibleItems = module.items.filter(item => {
                if (module.key !== 'learning') return true;
                const sec = item.learningKey;
                return !sec || learningAccess[sec];
              });
              const isSingle = visibleItems.length === 1;
              return (
                <div key={module.key}>
                  <button
                    onClick={() => {
                      if (isSingle) {
                        navigate(module.defaultPath);
                      } else if (!isOpen) {
                        setOpenModule(module.key);
                        navigate(module.defaultPath);
                      } else {
                        setOpenModule(null);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                      hasActive ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <i className={`fas ${module.icon} w-4 text-center`}></i>
                      <span>{module.label}</span>
                    </div>
                    {!isSingle && <i className={`fas fa-chevron-${isOpen ? 'up' : 'down'} text-xs opacity-50`}></i>}
                  </button>
                  {!isSingle && isOpen && (
                    <div className="ml-3 mt-1 space-y-0.5 border-l border-white/20 pl-3">
                      {visibleItems.map((item) => (
                        <button
                          key={item.path}
                          onClick={() => navigate(item.path)}
                          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-sm text-left ${
                            isActive(item.path) ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
                          }`}
                        >
                          <i className={`fas ${item.icon} w-4 text-center opacity-70`}></i>
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </nav>

        <div className="p-4 border-t border-white/20 bg-black/10">
          {isAdmin && onOpenSystemPanel && (
            <button
              onClick={onOpenSystemPanel}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/10 transition-colors mb-3 text-sm"
            >
              <div className="flex items-center gap-2">
                <i className="fas fa-shield-halved w-4 text-center"></i>
                <span>Системні сповіщення</span>
              </div>
              {systemUnread > 0 && (
                <span className="min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center leading-none">
                  {systemUnread > 99 ? '99+' : systemUnread}
                </span>
              )}
            </button>
          )}

          <div className="flex items-center space-x-3 mb-3">
            <AvatarCircle avatarUrl={authUser?.avatarUrl ?? user.avatarUrl} name={user.name} phone={user.phone} size="md" editable />
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name || user.phone}</p>
              <p className="text-xs opacity-60 truncate">
                {user.isAdmin
                  ? `Адмін · ${getGroupLabel(user.division, user.group)}`
                  : getGroupLabel(user.division, user.group)}
              </p>
            </div>
          </div>
          {onChangePassword && (
            <button
              onClick={onChangePassword}
              className="w-full text-xs text-white/60 hover:text-white/90 py-2 rounded-lg hover:bg-white/10 transition-colors text-left px-2 flex items-center space-x-2 mb-1"
            >
              <i className="fas fa-lock"></i>
              <span>Змінити пароль</span>
            </button>
          )}
          <button
            onClick={onLogout}
            className="w-full text-xs text-white/60 hover:text-white/90 py-2 rounded-lg hover:bg-white/10 transition-colors text-left px-2 flex items-center space-x-2"
          >
            <i className="fas fa-right-from-bracket"></i>
            <span>Вийти</span>
          </button>
        </div>
      </aside>

      {/* Мобільна нижня навігація */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 z-50">
        {isAdmin ? (
          <>
            {[
              { path: '/admin',                    icon: 'fa-house',     active: isActive('/admin') },
              { path: '/admin/reports',             icon: 'fa-chart-bar', active: isAdminReportsActive },
              { path: '/admin/notifications',       icon: 'fa-bell',      active: isActive('/admin/notifications'), badge: notificationsUnread },
              { path: '/admin/library/dashboard',   icon: 'fa-book-open', active: isAdminLibraryActive },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => { setMobileMoreOpen(false); navigate(item.path); }}
                className={`relative px-4 py-2.5 rounded-full transition-all ${
                  item.active ? 'text-kameya-burgundy bg-red-50' : 'text-gray-400'
                }`}
              >
                <i className={`fas ${item.icon} text-lg`}></i>
                {(item.badge ?? 0) > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                    {(item.badge ?? 0) > 99 ? '99+' : item.badge}
                  </span>
                )}
              </button>
            ))}
            <button
              onClick={() => setMobileMoreOpen(v => !v)}
              className={`relative px-4 py-2.5 rounded-full transition-all ${
                mobileMoreOpen || isAdminInMore ? 'text-kameya-burgundy bg-red-50' : 'text-gray-400'
              }`}
            >
              <i className="fas fa-bars text-lg"></i>
            </button>
          </>
        ) : (
          visibleModules.map((module) => (
            <button
              key={module.key}
              onClick={() => navigate(module.defaultPath)}
              className={`relative px-5 py-2.5 rounded-full transition-all ${
                (module.paths as readonly string[]).includes(location.pathname)
                  ? 'text-kameya-burgundy bg-red-50'
                  : 'text-gray-400'
              }`}
            >
              <i className={`fas ${module.icon} text-lg`}></i>
            </button>
          ))
        )}
      </nav>

      {/* Mobile "Більше" drawer */}
      {isAdmin && mobileMoreOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-black/30 z-40"
            onClick={() => setMobileMoreOpen(false)}
          />
          <div className="md:hidden fixed bottom-14 left-0 right-0 bg-white rounded-t-2xl shadow-xl z-50 p-4">
            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">Більше розділів</p>
            <div className="grid grid-cols-3 gap-2">
              {([
                { path: '/admin/users',               label: 'Команда',         icon: 'fa-users',      active: isAdminTeamActive },
                { path: '/admin/access',              label: 'Доступи',         icon: 'fa-sliders',    active: isActive('/admin/access') },
                { path: '/admin/onboarding/trainees', label: 'Онбординг',       icon: 'fa-user-clock', active: isAdminOnboardingActive },
                { path: '/admin/shop/products',       label: 'Магазин',         icon: 'fa-store',      active: isAdminShopActive },
                ...(canSecretSanta ? [{ path: '/admin/secret-santa', label: 'Таємний Миколай', icon: 'fa-gift', active: isAdminSantaActive }] : []),
              ] as { path: string; label: string; icon: string; active: boolean }[]).map(item => (
                <button
                  key={item.path}
                  onClick={() => { navigate(item.path); setMobileMoreOpen(false); }}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors ${
                    item.active ? 'bg-red-50 text-kameya-burgundy' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <i className={`fas ${item.icon} text-xl`}></i>
                  <span className="text-xs text-center leading-tight">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <header className="bg-white border-b p-4 px-6 sticky top-0 z-10 flex justify-between items-center md:hidden">
          <img src="/LogoBordo.png" alt="Kameya Academy" className="h-8 w-auto" />
          <div className="flex items-center gap-2">
            {isAdmin && onOpenSystemPanel && (
              <button
                onClick={onOpenSystemPanel}
                className="relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors text-slate-600"
              >
                <i className="fas fa-shield-halved text-sm"></i>
                {systemUnread > 0 && (
                  <span className="absolute top-0 right-0 min-w-[14px] h-3.5 px-0.5 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                    {systemUnread > 9 ? '9+' : systemUnread}
                  </span>
                )}
              </button>
            )}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="w-8 h-8 rounded-full bg-kameya-burgundy text-white flex items-center justify-center text-xs font-bold overflow-hidden"
              >
                <AvatarCircle avatarUrl={authUser?.avatarUrl ?? user.avatarUrl} name={user.name} phone={user.phone} size="sm" />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-10 bg-white rounded-xl shadow-lg border border-gray-100 w-max py-1 z-50">
                  <div className="px-3 py-2 border-b border-gray-100">
                    <p className="text-xs font-medium text-gray-800 whitespace-nowrap">{user.name || user.phone}</p>
                    <p className="text-[11px] text-gray-400 whitespace-nowrap">
                      {getGroupLabel(user.division, user.group) || user.phone}
                    </p>
                  </div>
                  <MobileAvatarButton onDone={() => setUserMenuOpen(false)} />
                  {onChangePassword && (
                    <button
                      onClick={() => { setUserMenuOpen(false); onChangePassword(); }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <i className="fas fa-lock text-xs"></i>
                      <span>Змінити пароль</span>
                    </button>
                  )}
                  <button
                    onClick={() => { setUserMenuOpen(false); onLogout(); }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap"
                  >
                    <i className="fas fa-right-from-bracket text-xs"></i>
                    <span>Вийти</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile secondary sub-navigation for accordion sections */}
        {mobileSubNavItems && (
          <nav className="md:hidden bg-white border-b border-gray-200 overflow-x-auto sticky top-[65px] z-10">
            <div className="flex">
              {mobileSubNavItems.map(item => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${
                    isActive(item.path)
                      ? 'border-kameya-burgundy text-kameya-burgundy font-medium'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <i className={`fas ${item.icon} text-xs`}></i>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </nav>
        )}

        <div className={['/secret-santa', '/admin/secret-santa/my-gift'].includes(location.pathname) ? 'h-full' : 'max-w-6xl mx-auto p-4 md:p-8'}>{children}</div>
      </main>
    </div>
  );
};
