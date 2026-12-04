import { useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, Bug, Check, CheckCircle2, Copy, Mail, Send } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { CONTACT_EMAIL, type BugReportResponse } from '../types/contact.ts';
import type { AppPageId } from '../types/flight.ts';

interface ContactPageProps {
  onNavigate: (page: AppPageId) => void;
  onOpenBugReport: () => void;
}

export function ContactPage({ onNavigate, onOpenBugReport }: ContactPageProps) {
  const { t } = useLanguage();
  const [topic, setTopic] = useState<'bug' | '3d' | 'sources' | 'license'>('bug');
  const [senderName, setSenderName] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [copied, setCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    kind: 'success' | 'fallback' | 'error';
    message: string;
  } | null>(null);

  const formattedMessage = useMemo(() => {
    const cleanName = senderName.trim() || 'OpenRadar3D User';
    const cleanBody =
      message.trim() || t.contact.messagePlaceholder;
    return [
      'Project: OpenRadar3D (openradar3d.com)',
      `Category: ${t.contact.topics[topic]}`,
      `Sender: ${cleanName}`,
      replyEmail.trim() ? `Reply-To: ${replyEmail.trim()}` : null,
      '',
      cleanBody,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
  }, [topic, senderName, replyEmail, message, t]);

  const mailtoHref = useMemo(() => {
    const subject = `[OpenRadar3D] ${t.contact.topics[topic]}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedMessage)}`;
  }, [topic, formattedMessage, t]);

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      setEmailCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanMessage = message.trim();
    if (cleanMessage.length < 10) {
      setSubmitState({ kind: 'error', message: t.contact.validationMessage });
      return;
    }

    setIsSubmitting(true);
    setSubmitState(null);
    try {
      const res = await fetch('/api/bug-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: t.contact.topics[topic],
          summary: senderName.trim()
            ? `${t.contact.topics[topic]} (${senderName.trim()})`
            : t.contact.topics[topic],
          description: cleanMessage,
          replyEmail: replyEmail.trim() || undefined,
          sourceForm: 'contact-page',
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
        setMessage('');
      } else {
        setSubmitState({ kind: 'fallback', message: data.message });
      }
    } catch {
      setSubmitState({
        kind: 'fallback',
        message: t.bugModal.fallbackConnection,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#070B12] text-slate-100">
      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8 sm:py-14 space-y-12">
        {/* Header */}
        <section className="space-y-4 border-b border-white/10 pb-8">
          <div className="text-xs text-slate-400">{t.contact.kicker}</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white max-w-3xl text-balance">
            {t.contact.title}
          </h1>
          <p className="text-base leading-relaxed text-slate-300 max-w-3xl">
            {t.contact.lead}
          </p>
        </section>

        {/* Two-column layout: Contact Channels + Interactive Report Builder */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-white/10 bg-[#0B101B] p-6 space-y-4">
              <div className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-white">
                  {t.contact.emailCardTitle}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {t.contact.emailCardDesc}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-2 text-sm font-mono-tabular text-sky-400 hover:text-sky-300 transition-colors"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  {CONTACT_EMAIL}
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {emailCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {emailCopied ? t.contact.emailCopied : t.contact.copyEmail}
                </button>
              </div>

              <div className="border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={onOpenBugReport}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Bug className="h-3.5 w-3.5" />
                  {t.contact.quickBugCta}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0B101B] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">
                {t.contact.contribTitle}
              </h2>
              <ul className="space-y-2 text-sm text-slate-300 leading-relaxed">
                {t.contact.contribItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
                >
                  {t.contact.docsLink}
                </button>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-xl border border-white/10 bg-[#0B101B] p-6 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-white">
                {t.contact.formTitle}
              </h2>
              <p className="text-xs text-slate-400">{t.contact.formDesc}</p>
            </div>

            {/* Honeypot anti-spam field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Do not fill</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.contact.topicLabel}
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as typeof topic)}
                  className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none cursor-pointer"
                >
                  <option value="bug">{t.contact.topics.bug}</option>
                  <option value="3d">{t.contact.topics['3d']}</option>
                  <option value="sources">{t.contact.topics.sources}</option>
                  <option value="license">{t.contact.topics.license}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    {t.contact.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    maxLength={80}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-reply-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                    {t.contact.replyEmailLabel}
                  </label>
                  <input
                    id="contact-reply-email"
                    type="email"
                    maxLength={160}
                    value={replyEmail}
                    onChange={(e) => setReplyEmail(e.target.value)}
                    placeholder={t.contact.replyEmailPlaceholder}
                    className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="w-full rounded-lg border border-white/10 bg-[#070B12] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none resize-y"
                />
              </div>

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
                        className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-400 transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {t.contact.openMailClient} ({CONTACT_EMAIL})
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer ${
                    topic === 'bug'
                      ? 'bg-red-600 hover:bg-red-500'
                      : 'bg-sky-500 hover:bg-sky-400'
                  }`}
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? t.contact.sending : t.contact.sendDirect}
                </button>

                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <Mail className="h-4 w-4" />
                  {t.contact.openMailClient}
                </a>

                <button
                  type="button"
                  onClick={handleCopyTemplate}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copied ? t.contact.copiedIssue : t.contact.copyIssue}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
