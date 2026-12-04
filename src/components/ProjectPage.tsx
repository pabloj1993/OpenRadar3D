import { useMemo } from 'react';
import { AIRPORTS } from '../data/airports.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { AppPageId, SourcesStatusResponse } from '../types/flight.ts';

interface ProjectPageProps {
  sourcesStatus: SourcesStatusResponse;
  onNavigate: (page: AppPageId) => void;
}

export function ProjectPage({ sourcesStatus, onNavigate }: ProjectPageProps) {
  const { t } = useLanguage();

  const stats = useMemo(() => {
    const totalAirports = AIRPORTS.length;
    const countryCount = new Set(AIRPORTS.map((a) => a.country)).size;
    const spanishCount = AIRPORTS.filter(
      (a) => a.sceneType === 'full-3d' || a.sceneType === 'detailed-es-3d',
    ).length;
    const globalHubsCount = AIRPORTS.filter((a) => a.sceneType === 'procedural-3d').length;
    return { totalAirports, countryCount, spanishCount, globalHubsCount };
  }, []);

  return (
    <div className="h-full overflow-y-auto bg-[#070B12] text-slate-100">
      <div className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8 sm:py-14 space-y-12">
        {/* Hero / Project Overview */}
        <section className="space-y-5 border-b border-white/10 pb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{t.project.kickerOpenSource}</span>
            <span aria-hidden="true">·</span>
            <span>{t.project.kickerNetwork}</span>
            <span aria-hidden="true">·</span>
            <span>{t.project.kickerStack}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white max-w-3xl text-balance">
            {t.project.heroTitle}
          </h1>

          <p className="text-base leading-relaxed text-slate-300 max-w-3xl">
            {t.project.heroLead}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('radar')}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.project.ctaRadar}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.project.ctaAbout}
            </button>
          </div>

          {/* 4-column live catalog KPI strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
            <div className="rounded-xl border border-white/10 bg-[#0B101B] p-4 space-y-1">
              <div className="font-mono-tabular text-2xl font-bold text-white">
                {stats.totalAirports}
              </div>
              <div className="text-xs text-slate-400">{t.project.statsAirports}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0B101B] p-4 space-y-1">
              <div className="font-mono-tabular text-2xl font-bold text-white">
                {stats.countryCount}
              </div>
              <div className="text-xs text-slate-400">{t.project.statsCountries}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0B101B] p-4 space-y-1">
              <div className="font-mono-tabular text-2xl font-bold text-sky-300">
                {stats.spanishCount}
              </div>
              <div className="text-xs text-slate-400">{t.project.statsSpanish3d}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0B101B] p-4 space-y-1">
              <div className="font-mono-tabular text-2xl font-bold text-sky-300">
                {stats.globalHubsCount}
              </div>
              <div className="text-xs text-slate-400">{t.project.statsGlobal3d}</div>
            </div>
          </div>
        </section>

        {/* Core Architecture Capabilities */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-white">
              {t.project.archTitle}
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl">
              {t.project.archSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {t.project.cards.map((card) => (
              <article
                key={card.title}
                className="rounded-xl border border-white/10 bg-[#0B101B] p-6 space-y-2.5"
              >
                <h3 className="font-display text-lg font-semibold text-white">
                  {card.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-300">
                  {card.body}
                </p>
              </article>
            ))}
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0B101B] p-5 space-y-2">
            <h3 className="font-display text-base font-semibold text-white">
              {t.project.routingTitle}
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {t.project.routingDesc}
            </p>
          </div>
        </section>

        {/* Open Telemetry Sources Comparison */}
        <section className="space-y-5 border-t border-white/10 pt-10">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-white">
              {t.project.sourcesTitle}
            </h2>
            <p className="text-sm text-slate-400 max-w-3xl">
              {t.project.sourcesSubtitle}
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0B101B]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="px-4 py-3 font-medium">{t.project.tableHeaders.source}</th>
                  <th className="px-4 py-3 font-medium">{t.project.tableHeaders.access}</th>
                  <th className="px-4 py-3 font-medium">{t.project.tableHeaders.license}</th>
                  <th className="px-4 py-3 font-medium">{t.project.tableHeaders.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                <tr>
                  <td className="px-4 py-3.5 font-medium text-white">adsb.lol</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.adsbLolAccess}</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.adsbLolLicense}</td>
                  <td className="px-4 py-3.5 font-mono-tabular text-xs text-sky-300">
                    {t.project.statusAvailable}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-medium text-white">The OpenSky Network</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.openSkyAccess}</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.openSkyLicense}</td>
                  <td className="px-4 py-3.5 font-mono-tabular text-xs text-sky-300">
                    {sourcesStatus.openskyConfigured
                      ? `${t.project.statusOpenSkyAuth} (${sourcesStatus.openskyAuthMode})`
                      : t.project.statusOpenSkyAnon}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-medium text-white">adsb.fi</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.adsbFiAccess}</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.adsbFiLicense}</td>
                  <td className="px-4 py-3.5 font-mono-tabular text-xs text-sky-300">
                    {t.project.statusAvailable}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-medium text-white">airplanes.live</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.airplanesLiveAccess}</td>
                  <td className="px-4 py-3.5">{t.project.sourceRows.airplanesLiveLicense}</td>
                  <td className="px-4 py-3.5 font-mono-tabular text-xs text-sky-300">
                    {t.project.statusAvailable}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* OpenSky Credentials & Self-Hosting Guide */}
        <section className="space-y-4 border-t border-white/10 pt-10 pb-4">
          <h2 className="font-display text-2xl font-semibold text-white">
            {t.project.selfHostTitle}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 max-w-3xl">
            {t.project.selfHostDesc}
          </p>

          <div className="rounded-xl border border-white/10 bg-[#0B101B] p-5 font-mono-tabular text-xs text-slate-200 space-y-1.5 overflow-x-auto">
            <div># OAuth2 API Client (opensky-network.org)</div>
            <div className="text-sky-300">OPENSKY_CLIENT_ID=&quot;your_client_id&quot;</div>
            <div className="text-sky-300">OPENSKY_CLIENT_SECRET=&quot;your_client_secret&quot;</div>
            <div className="pt-2 text-slate-400">
              # Optional: OpenSky proxy URL &amp; bug report recipient
            </div>
            <div className="text-slate-300">OPENSKY_PROXY_URL=&quot;https://your-non-cloud-proxy.example&quot;</div>
            <div className="text-slate-300">BUG_REPORT_EMAIL=&quot;info@openradar3d.com&quot;</div>
          </div>

          <p className="text-xs text-slate-400">{t.project.selfHostFooter}</p>
        </section>
      </div>
    </div>
  );
}
