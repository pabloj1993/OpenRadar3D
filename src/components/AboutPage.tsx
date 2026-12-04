import { ExternalLink } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { AppPageId } from '../types/flight.ts';

interface AboutPageProps {
  onNavigate: (page: AppPageId) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { t } = useLanguage();

  return (
    <div className="h-full overflow-y-auto bg-[#070B12] text-slate-100">
      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8 sm:py-14 space-y-12">
        {/* Header */}
        <section className="space-y-4 border-b border-white/10 pb-8">
          <div className="text-xs text-slate-400">{t.about.kicker}</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white max-w-3xl text-balance">
            {t.about.title}
          </h1>
          <p className="text-base leading-relaxed text-slate-300 max-w-3xl">
            {t.about.lead}
          </p>
        </section>

        {/* Mandatory ODbL 1.0 Notice */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-semibold text-white">
            {t.about.odblTitle}
          </h2>

          <div className="rounded-xl border border-sky-500/30 bg-[#0B101B] p-6 space-y-4">
            <p className="text-sm sm:text-base font-medium text-white leading-relaxed">
              &ldquo;{t.about.odblAdsbPrefix}{' '}
              <a
                href="https://www.adsb.lol/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 underline underline-offset-4 hover:text-sky-300"
              >
                adsb.lol
              </a>
              {t.about.odblAdsbMiddle}{' '}
              <a
                href="https://opendatacommons.org/licenses/odbl/1-0/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 underline underline-offset-4 hover:text-sky-300"
              >
                Open Data Commons Open Database License (ODbL) 1.0
              </a>
              .&rdquo;
            </p>

            <p className="text-sm text-slate-300 leading-relaxed">
              &ldquo;{t.about.odblOsmPrefix}{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 underline underline-offset-4 hover:text-sky-300"
              >
                © OpenStreetMap contributors
              </a>
              {t.about.odblOsmSuffix}&rdquo;
            </p>

            <div className="border-t border-white/10 pt-4 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-300">
              {t.about.odblPoints.map((pt) => (
                <div key={pt.title} className="space-y-1">
                  <div className="font-semibold text-white">{pt.title}</div>
                  <p className="leading-relaxed text-slate-400">{pt.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* All Data Sources Table */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-white">
            {t.about.registryTitle}
          </h2>
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0B101B]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="px-4 py-3 font-medium">{t.about.tableHeaders.provider}</th>
                  <th className="px-4 py-3 font-medium">{t.about.tableHeaders.usage}</th>
                  <th className="px-4 py-3 font-medium">{t.about.tableHeaders.license}</th>
                  <th className="px-4 py-3 font-medium">{t.about.tableHeaders.links}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {t.about.dataSources.map((src) => (
                  <tr key={src.name}>
                    <td className="px-4 py-3.5 font-medium text-white whitespace-nowrap">{src.name}</td>
                    <td className="px-4 py-3.5">{src.role}</td>
                    <td className="px-4 py-3.5 text-slate-300">{src.license}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3 text-xs">
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300"
                        >
                          {t.about.webLink} <ExternalLink className="h-3 w-3" />
                        </a>
                        <a
                          href={src.licenseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
                        >
                          {t.about.licenseLink} <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Software License & Dependencies */}
        <section className="space-y-4 border-t border-white/10 pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-white">
              {t.about.mitTitle}
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              {t.about.mitFiles}
            </span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
            {t.about.mitBodyPrefix}{' '}
            <strong className="font-semibold text-white">MIT License</strong>
            {t.about.mitBodySuffix}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {t.about.ossStack.map((lib) => (
              <div
                key={lib.name}
                className="rounded-xl border border-white/10 bg-[#0B101B] p-4 space-y-1"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium text-white text-sm">{lib.name}</span>
                  <span className="font-mono-tabular text-xs text-sky-300">{lib.license}</span>
                </div>
                <p className="text-xs text-slate-400">{lib.purpose}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy, Cookies & Google AdSense Notice */}
        <section className="space-y-4 border-t border-white/10 pt-10">
          <h2 className="font-display text-2xl font-semibold text-white">
            {t.about.privacyTitle}
          </h2>
          <div className="rounded-xl border border-white/10 bg-[#0B101B] p-6 space-y-3 text-sm text-slate-300 leading-relaxed">
            <p>{t.about.privacyP1}</p>
            <p>
              {t.about.privacyP2Prefix}{' '}
              <strong className="font-semibold text-white">Google AdSense</strong>{' '}
              {t.about.privacyP2Middle}{' '}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 underline underline-offset-4 hover:text-sky-300"
              >
                {t.about.privacyP2Link}
              </a>
              .
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('radar')}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.about.btnBackRadar}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.about.btnContact}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
