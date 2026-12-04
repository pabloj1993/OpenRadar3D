import { useEffect, useRef, useState } from 'react';
import { Bug, Check, ChevronDown, Languages, Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { SUPPORTED_LANGUAGES } from '../i18n/translations.ts';
import type { AppPageId } from '../types/flight.ts';

interface TopNavBarProps {
  activePage: AppPageId;
  onNavigate: (page: AppPageId) => void;
  onOpenBugReport: () => void;
}

export function TopNavBar({ activePage, onNavigate, onOpenBugReport }: TopNavBarProps) {
  const { language, languageOption, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const navItems: Array<{ id: AppPageId; label: string }> = [
    { id: 'radar', label: t.nav.radar },
    { id: 'project', label: t.nav.project },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];

  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [langMenuOpen]);

  const handleSelect = (page: AppPageId) => {
    setMobileMenuOpen(false);
    setLangMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="relative z-40 shrink-0 border-b border-white/10 bg-[#090D16]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 sm:gap-8 px-2.5 sm:px-6">
        {/* Zone 1: Brand Logo + Wordmark + BETA indicator */}
        <button
          type="button"
          onClick={() => handleSelect('radar')}
          className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 whitespace-nowrap group cursor-pointer"
          title={t.nav.brandTitle}
        >
          {!logoFailed && (
            <img
              src="/recursos/logo.png"
              alt="Logo OpenRadar3D"
              onError={() => setLogoFailed(true)}
              className="h-7 sm:h-8 w-auto max-w-[28px] sm:max-w-[36px] object-contain shrink-0"
            />
          )}
          <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-white group-hover:text-sky-300 transition-colors truncate">
            OpenRadar3D
          </span>
          <span className="rounded bg-red-600 px-1 sm:px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white leading-none shrink-0">
            BETA
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isCurrent = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isCurrent ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Red Bug Report button (top-right) + mobile menu trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language Dropdown */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label={t.nav.languageLabel}
              aria-haspopup="listbox"
              aria-expanded={langMenuOpen}
              className="inline-flex h-8 sm:h-auto items-center gap-1 sm:gap-1.5 rounded-lg border border-white/12 bg-white/5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span className="font-mono-tabular">{languageOption.shortLabel}</span>
              <ChevronDown
                className={`h-3 w-3 text-slate-400 transition-transform ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label={t.nav.languageLabel}
                className="absolute right-0 mt-2 w-40 rounded-xl border border-white/15 bg-[#0B101B] p-1 shadow-2xl z-50"
              >
                {SUPPORTED_LANGUAGES.map((opt) => {
                  const isSelected = opt.code === language;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setLanguage(opt.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-sky-500/20 text-white font-medium'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono-tabular text-[11px] text-sky-400 w-5">
                          {opt.shortLabel}
                        </span>
                        <span>{opt.nativeName}</span>
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-sky-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Red Bug Report CTA */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setLangMenuOpen(false);
              onOpenBugReport();
            }}
            aria-label={t.nav.reportBugAria}
            title={t.nav.reportBugAria}
            className="inline-flex h-8 w-8 min-[430px]:w-auto sm:h-auto items-center justify-center gap-1.5 rounded-lg bg-red-600 px-0 min-[430px]:px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D16] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bug className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.nav.reportBug}</span>
            <span className="hidden min-[430px]:inline sm:hidden">Bug</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-colors md:hidden shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="border-t border-white/10 bg-[#090D16] px-4 py-2 flex flex-col gap-1 md:hidden"
        >
          {navItems.map((item) => {
            const isCurrent = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-sky-500/15 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
