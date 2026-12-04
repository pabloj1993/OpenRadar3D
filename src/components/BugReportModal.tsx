import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Bug, Check, CheckCircle2, Copy, Mail, Send, X } from 'lucide-react';
import type { AirportSpec } from '../data/airports.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import {
  CONTACT_EMAIL,
  type BugCategoryId,
  type BugReportResponse,
} from '../types/contact.ts';
import type {
  ActiveProvider,
  AppPageId,
  GraphicsQuality,
  LightingMode,
  LiveAircraft,
} from '../types/flight.ts';

interface BugReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePage: AppPageId;
  activeAirport: AirportSpec;
  activeProvider: ActiveProvider;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  selectedFlight: LiveAircraft | null;
}

const CATEGORY_ORDER: BugCategoryId[] = [
  '3d-scene',
  'traffic-data',
  'ui-controls',
  'performance',
  'other',
];

export function BugReportModal({
  isOpen,
  onClose,
  activePage,
  activeAirport,
  activeProvider,
  lightingMode,
  graphicsQuality,
  selectedFlight,
}: BugReportModalProps) {
  const { t } = useLanguage();
  const [categoryId, setCategoryId] = useState<BugCategoryId>('3d-scene');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [includeContext, setIncludeContext] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitState, setSubmitState] = useState<{
    kind: 'success' | 'fallback' | 'error';
    message: string;
  } | null>(null);

  const summaryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitState(null);
    const focusTimer = window.setTimeout(() => {
      summaryInputRef.current?.focus();
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const categoryLabel = t.bugModal.areas[categoryId];

  const technicalContext = useMemo(() => {
    const lines = [
      `Airport: ${activeAirport.icao} / ${activeAirport.iata} (${activeAirport.name})`,
      `Section: ${t.bugModal.pageLabels[activePage]}`,
      `ADS-B Provider: ${activeProvider}`,
      `Scene: lighting ${lightingMode} · quality ${graphicsQuality}`,
    ];
    if (selectedFlight) {
      lines.push(
        `Selected flight: ${selectedFlight.callsign} (Hex ${selectedFlight.hex}${
          selectedFlight.aircraftType ? `, ${selectedFlight.aircraftType}` : ''
        })`,
      );
    }
    if (typeof window !== 'undefined') {
      lines.push(`URL: ${window.location.href}`);
      lines.push(`Viewport: ${window.innerWidth}x${window.innerHeight}`);
      lines.push(`User-Agent: ${navigator.userAgent}`);
    }
    return lines.join('\n');
  }, [activeAirport, activePage, activeProvider, lightingMode, graphicsQuality, selectedFlight, t]);

  const formattedBody = useMemo(() => {
    const cleanSummary = summary.trim() || '(No summary)';
    const cleanDescription = description.trim() || t.bugModal.descriptionPlaceholder;
    const parts = [
      `Category: ${categoryLabel}`,
      `Summary: ${cleanSummary}`,
      replyEmail.trim() ? `Reply-To: ${replyEmail.trim()}` : null,
      '',
      'Bug description:',
      cleanDescription,
    ].filter((line): line is string => line !== null);

    if (includeContext) {
      parts.push('', 'Technical context:', technicalContext);
    }
    return parts.join('\n');
  }, [categoryLabel, summary, description, replyEmail, includeContext, technicalContext, t]);

  const mailtoHref = useMemo(() => {
    const cleanSummary = summary.trim() || 'Bug Report';
    const subject = `[OpenRadar3D · Bug] ${cleanSummary}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedBody)}`;
  }, [summary, formattedBody]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanSummary = summary.trim();
    const cleanDescription = description.trim();

    if (cleanSummary.length < 3) {
      setSubmitState({ kind: 'error', message: t.bugModal.validationSummary });
      return;
    }
    if (cleanDescription.length < 10) {
      setSubmitState({ kind: 'error', message: t.bugModal.validationDescription });
      return;
    }

    setIsSubmitting(true);
    setSubmitState(null);
    try {
      const res = await fetch('/api/bug-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: categoryLabel,
          summary: cleanSummary,
          description: cleanDescription,
          replyEmail: replyEmail.trim() || undefined,
          context: includeContext ? technicalContext : undefined,
          sourceForm: 'bug-modal',
          website,
        }),
      });
      const data = (await res.json()) as BugReportResponse;

      if (!res.ok || !data.ok) {
        setSubmitState({
          kind: 'error',
          message: data.message || `Error · ${CONTACT_EMAIL}`,
        });
        return;
      }

      if (data.delivered) {
        setSubmitState({ kind: 'success', message: data.message });
        setSummary('');
        setDescription('');
      } else {
        setSubmitState({ kind: 'fallback', message: data.message });
      }
    } catch {
      setSubmitState({ kind: 'fallback', message: t.bugModal.fallbackConnection });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bug-report-modal-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-xl border border-white/15 bg-[#0B101B] text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <Bug className="h-4 w-4 text-red-500 shrink-0" />
              <h2
                id="bug-report-modal-title"
                className="font-display text-lg font-semibold tracking-tight text-white"
              >
                {t.bugModal.title}
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              {t.bugModal.subtitlePrefix}{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-mono-tabular text-sky-400 hover:text-sky-300 transition-colors"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.bugModal.closeAria}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="radar-scroll overflow-y-auto px-5 py-4 space-y-4">
          {/* Honeypot field hidden from human users */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="bug-website">Do not fill</label>
            <input
              id="bug-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="bug-category" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.bugModal.areaLabel}
            </label>
            <select
              id="bug-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value as BugCategoryId)}
              className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none cursor-pointer"
            >
              {CATEGORY_ORDER.map((id) => (
                <option key={id} value={id}>
                  {t.bugModal.areas[id]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bug-summary" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.bugModal.summaryLabel} <span className="text-red-400">*</span>
            </label>
            <input
              ref={summaryInputRef}
              id="bug-summary"
              type="text"
              required
              maxLength={140}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={t.bugModal.summaryPlaceholder}
              className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bug-description" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.bugModal.descriptionLabel} <span className="text-red-400">*</span>
            </label>
            <textarea
              id="bug-description"
              rows={4}
              required
              maxLength={3000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.bugModal.descriptionPlaceholder}
              className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none resize-y"
            />
          </div>

          <div>
            <label htmlFor="bug-reply-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.bugModal.replyEmailLabel}
            </label>
            <input
              id="bug-reply-email"
              type="email"
              maxLength={160}
              value={replyEmail}
              onChange={(e) => setReplyEmail(e.target.value)}
              placeholder={t.bugModal.replyEmailPlaceholder}
              className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeContext}
              onChange={(e) => setIncludeContext(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-white/20 bg-[#070B12] accent-red-600 cursor-pointer"
            />
            <span className="leading-relaxed">
              {t.bugModal.includeContextPrefix}
              {activeAirport.icao}/{activeAirport.iata}, {t.bugModal.sourceWord}{' '}
              <span className="font-mono-tabular text-slate-200">{activeProvider}</span>,{' '}
              {t.bugModal.qualityWord} {graphicsQuality}
              {t.bugModal.includeContextSuffix}
            </span>
          </label>

          {submitState && (
            <div
              role="status"
              className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2.5 ${
                submitState.kind === 'success'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : submitState.kind === 'fallback'
                    ? 'border-amber-500/35 bg-amber-500/10 text-amber-100'
                    : 'border-red-500/35 bg-red-500/10 text-red-200'
              }`}
            >
              {submitState.kind === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle
                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                    submitState.kind === 'fallback' ? 'text-amber-400' : 'text-red-400'
                  }`}
                />
              )}
              <div className="space-y-2 flex-1">
                <p>{submitState.message}</p>
                {submitState.kind === 'fallback' && (
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {t.bugModal.openEmailWithAddress}
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <Mail className="h-3.5 w-3.5 text-slate-300" />
                {t.bugModal.openEmailClient}
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.bugModal.copied : t.bugModal.copy}
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" />
              {isSubmitting ? t.bugModal.submitting : t.bugModal.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
