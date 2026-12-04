import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Crosshair,
  Eye,
  EyeOff,
  Globe,
  List,
  Moon,
  Plane,
  RefreshCw,
  Route,
  Search,
  SlidersHorizontal,
  Snowflake,
  Sun,
  Sunset,
  Video,
  X,
} from 'lucide-react';
import {
  AIRPORTS,
  CONTINENTS,
  getAirportsByCountry,
  getCountriesByContinent,
  type AirportSpec,
  type ContinentId,
} from '../data/airports.ts';
import { AdSenseSlot } from './AdSenseSlot.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type {
  ActiveProvider,
  AirportWeatherResponse,
  AppPageId,
  CameraPresetId,
  DataSourceId,
  FlightDetailsResponse,
  GraphicsQuality,
  LightingMode,
  LiveAircraft,
  SourcesStatusResponse,
  WeatherConditionCode,
} from '../types/flight.ts';

interface RadarOverlayProps {
  airport: AirportSpec;
  onSelectAirport: (airport: AirportSpec) => void;
  flights: LiveAircraft[];
  selectedFlight: LiveAircraft | null;
  flightDetails: FlightDetailsResponse | null;
  isDetailsLoading: boolean;
  onSelectFlight: (id: string | null) => void;
  activeProvider: ActiveProvider;
  requestedSource: DataSourceId;
  onChangeSource: (src: DataSourceId) => void;
  sourcesStatus: SourcesStatusResponse;
  fallbackNotice: string | null;
  weather: AirportWeatherResponse | null;
  lastUpdated: string | null;
  isLoading: boolean;
  errorMessage: string | null;
  onManualRefresh: () => void;
  lightingMode: LightingMode;
  onChangeLighting: (mode: LightingMode) => void;
  graphicsQuality: GraphicsQuality;
  onChangeGraphicsQuality: (quality: GraphicsQuality) => void;
  visibilityScale: number;
  onToggleScale: () => void;
  showTrails: boolean;
  onToggleTrails: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  followSelected: boolean;
  onToggleFollow: () => void;
  activePreset: CameraPresetId;
  onSelectPreset: (presetId: CameraPresetId) => void;
  onFocusSelected: () => void;
  onNavigate: (page: AppPageId) => void;
}

const PROVIDER_LABELS: Record<ActiveProvider, string> = {
  'adsb-lol': 'adsb.lol (ODbL 1.0)',
  opensky: 'OpenSky Network',
  'adsb-fi': 'adsb.fi Open Data',
  'airplanes-live': 'airplanes.live',
};

const MOBILE_MEDIA_QUERY = '(max-width: 767px), (pointer: coarse) and (max-height: 520px)';

function getWeatherIcon(conditionCode: WeatherConditionCode | undefined, isDay: boolean | null | undefined) {
  switch (conditionCode) {
    case 'clear':
      return isDay === false ? Moon : Sun;
    case 'partly-cloudy':
      return CloudSun;
    case 'cloudy':
      return Cloud;
    case 'fog':
      return CloudFog;
    case 'drizzle':
      return CloudDrizzle;
    case 'rain':
    case 'heavy-rain':
      return CloudRain;
    case 'storm':
      return CloudLightning;
    case 'snow':
      return Snowflake;
    default:
      return CloudSun;
  }
}

function getWeatherAccentClass(conditionCode: WeatherConditionCode | undefined): string {
  switch (conditionCode) {
    case 'clear':
      return 'text-amber-300';
    case 'partly-cloudy':
      return 'text-sky-300';
    case 'cloudy':
      return 'text-slate-300';
    case 'fog':
      return 'text-slate-200';
    case 'drizzle':
    case 'rain':
    case 'heavy-rain':
      return 'text-sky-400';
    case 'storm':
      return 'text-amber-400';
    case 'snow':
      return 'text-cyan-200';
    default:
      return 'text-sky-300';
  }
}

export function RadarOverlay({
  airport,
  onSelectAirport,
  flights,
  selectedFlight,
  flightDetails,
  isDetailsLoading,
  onSelectFlight,
  activeProvider,
  requestedSource,
  onChangeSource,
  sourcesStatus,
  fallbackNotice,
  weather,
  lastUpdated,
  isLoading,
  errorMessage,
  onManualRefresh,
  lightingMode,
  onChangeLighting,
  graphicsQuality,
  onChangeGraphicsQuality,
  visibilityScale,
  onToggleScale,
  showTrails,
  onToggleTrails,
  showLabels,
  onToggleLabels,
  followSelected,
  onToggleFollow,
  activePreset: _activePreset,
  onSelectPreset: _onSelectPreset,
  onFocusSelected,
  onNavigate: _onNavigate,
}: RadarOverlayProps) {
  const { t, languageOption } = useLanguage();
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [mobileBannerCollapsed, setMobileBannerCollapsed] = useState(false);
  const [mobileAirportCollapsed, setMobileAirportCollapsed] = useState(false);
  const [flightListOpen, setFlightListOpen] = useState(false);
  const [airportMenuOpen, setAirportMenuOpen] = useState(false);
  const [airportSearch, setAirportSearch] = useState('');
  const [selectedContinent, setSelectedContinent] = useState<ContinentId | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'air' | 'ground'>('all');
  const airportMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        if (isMobile) {
          setMobileBannerCollapsed((prev) => !prev);
        } else {
          setDockCollapsed((prev) => !prev);
        }
      } else if (e.key === 'Escape') {
        setAirportMenuOpen(false);
        setFlightListOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobile]);

  useEffect(() => {
    if (!airportMenuOpen && !flightListOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (airportMenuRef.current && !airportMenuRef.current.contains(e.target as Node)) {
        setAirportMenuOpen(false);
        setFlightListOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [airportMenuOpen, flightListOpen]);

  const filteredAirports = useMemo(() => {
    const q = airportSearch.trim().toLowerCase();
    if (!q) return [];
    return AIRPORTS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.shortName.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.continent.toLowerCase().includes(q) ||
        a.icao.toLowerCase().includes(q) ||
        a.iata.toLowerCase().includes(q) ||
        a.subdomain.toLowerCase().includes(q),
    );
  }, [airportSearch]);

  const continentSummaries = useMemo(
    () =>
      CONTINENTS.map((cont) => {
        const countries = getCountriesByContinent(cont);
        const airportCount = AIRPORTS.filter((a) => a.continent === cont).length;
        return { continent: cont, countryCount: countries.length, airportCount };
      }),
    [],
  );

  const countrySummaries = useMemo(() => {
    if (!selectedContinent) return [];
    return getCountriesByContinent(selectedContinent).map((country) => ({
      country,
      airportCount: getAirportsByCountry(selectedContinent, country).length,
    }));
  }, [selectedContinent]);

  const airportsInSelectedCountry = useMemo(() => {
    if (!selectedContinent || !selectedCountry) return [];
    return getAirportsByCountry(selectedContinent, selectedCountry);
  }, [selectedContinent, selectedCountry]);

  const getSceneBadgeLabel = (item: AirportSpec): string => {
    if (item.sceneType === 'full-3d') return t.radar.sceneFull3d;
    if (item.sceneType === 'detailed-es-3d') return t.radar.sceneDetailed3d;
    return item.runways.length === 1
      ? t.radar.sceneOneRunway
      : `${item.runways.length} ${t.radar.sceneManyRunways}`;
  };

  const filteredFlights = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return flights.filter((f) => {
      if (filterMode === 'air' && f.onGround) return false;
      if (filterMode === 'ground' && !f.onGround) return false;
      if (!q) return true;
      return (
        (f.flightNumber || '').toLowerCase().includes(q) ||
        f.callsign.toLowerCase().includes(q) ||
        (f.airlineName || '').toLowerCase().includes(q) ||
        (f.registration || '').toLowerCase().includes(q) ||
        (f.aircraftType || '').toLowerCase().includes(q) ||
        f.hex.toLowerCase().includes(q)
      );
    });
  }, [flights, searchQuery, filterMode]);

  const airborneCount = useMemo(() => flights.filter((f) => !f.onGround).length, [flights]);
  const groundCount = flights.length - airborneCount;

  const formattedTime = useMemo(() => {
    if (!lastUpdated) return '--:--:--';
    try {
      return new Date(lastUpdated).toLocaleTimeString(languageOption.locale, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return '--:--:--';
    }
  }, [lastUpdated, languageOption.locale]);

  const windText =
    weather && weather.windSpeedKt !== null
      ? `${weather.windDir ?? 'VRB'}${typeof weather.windDir === 'number' ? '°' : ''} · ${weather.windSpeedKt} kt`
      : null;

  const LiveWeatherIcon = getWeatherIcon(weather?.conditionCode, weather?.isDay);
  const weatherAccentClass = getWeatherAccentClass(weather?.conditionCode);
  const weatherConditionLabel = weather
    ? weather.conditionCode === 'clear' && weather.isDay === false
      ? t.radar.weatherConditions.clearNight
      : t.radar.weatherConditions[weather.conditionCode]
    : null;
  const hasWeatherRow = Boolean(
    weather &&
      (weatherConditionLabel || windText || weather.tempC !== null || weather.qnhHpa !== null),
  );

  const resolvedOriginCode =
    flightDetails !== null
      ? flightDetails.origin?.iata || flightDetails.origin?.icao || null
      : selectedFlight?.origin || null;
  const resolvedDestCode =
    flightDetails !== null
      ? flightDetails.destination?.iata || flightDetails.destination?.icao || null
      : selectedFlight?.destination || null;

  const selectedCommercialCode = selectedFlight
    ? selectedFlight.flightNumber ||
      (flightDetails?.callsignIata && flightDetails.callsignIata !== selectedFlight.callsign
        ? flightDetails.callsignIata
        : null)
    : null;
  const selectedPrimaryCode = selectedFlight
    ? selectedCommercialCode || selectedFlight.callsign
    : '';
  const isAlphanumericAtc = Boolean(
    selectedFlight &&
      !selectedCommercialCode &&
      (flightDetails?.isAlphanumericAtc || /^[A-Z]{3}\d+[A-Z]+$/.test(selectedFlight.callsign)),
  );

  const airportCardActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => {
          setFlightListOpen((prev) => {
            const next = !prev;
            if (next) setAirportMenuOpen(false);
            return next;
          });
        }}
        aria-expanded={flightListOpen}
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 sm:py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          flightListOpen
            ? 'border-sky-400/50 bg-sky-500 text-white'
            : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white'
        }`}
      >
        <List className="h-3.5 w-3.5 shrink-0" />
        <span>
          {t.radar.flightsBtn} ({flights.length})
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          setAirportMenuOpen((prev) => {
            const next = !prev;
            if (next) {
              setFlightListOpen(false);
              setSelectedContinent(null);
              setSelectedCountry(null);
              setAirportSearch('');
            }
            return next;
          });
        }}
        aria-expanded={airportMenuOpen}
        aria-label="Seleccionar otro aeropuerto"
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 sm:py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          airportMenuOpen
            ? 'border-sky-400/50 bg-sky-500/20 text-white'
            : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Globe className="h-3.5 w-3.5 text-sky-400" />
        <span>{t.radar.airportsBtn}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
            airportMenuOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
    </div>
  );

  const airportCardBox = (
    <div className="rounded-xl border border-white/10 bg-[#0B101B]/94 px-3.5 py-2.5 shadow-xl">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="font-display text-sm sm:text-base font-semibold tracking-tight text-white truncate">
            {airport.name}
          </h1>
          <span className="font-mono-tabular text-xs font-medium text-sky-400 whitespace-nowrap shrink-0">
            {airport.icao} / {airport.iata}
          </span>
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={() => {
              setAirportMenuOpen(false);
              setFlightListOpen(false);
              setMobileAirportCollapsed(true);
            }}
            aria-label={t.radar.hideAirportCard}
            title={t.radar.hideAirportCard}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        ) : (
          airportCardActions
        )}
      </div>

      {isMobile && <div className="mt-2 flex items-center gap-1.5">{airportCardActions}</div>}

      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300">
        <span className="font-mono-tabular text-slate-200">
          {flights.length} {t.radar.aircraftCount}
        </span>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <span>
          {airborneCount} {t.radar.airborne}
        </span>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <span>
          {groundCount} {t.radar.onGround}
        </span>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <span className="text-sky-300">{PROVIDER_LABELS[activeProvider]}</span>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <span className="font-mono-tabular text-slate-400">{formattedTime}</span>
      </div>

      {(hasWeatherRow || fallbackNotice || errorMessage) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/10 pt-1.5 text-[11px] text-slate-400">
          {weather && hasWeatherRow && (
            <span className="inline-flex flex-wrap items-center gap-x-1.5 font-mono-tabular text-slate-300">
              {weatherConditionLabel && (
                <span className={`inline-flex items-center gap-1 font-sans font-medium ${weatherAccentClass}`}>
                  <LiveWeatherIcon className="h-3.5 w-3.5 shrink-0" />
                  {weatherConditionLabel}
                </span>
              )}
              {weather.tempC !== null && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>{weather.tempC}°C</span>
                </>
              )}
              {windText && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>{t.radar.windLabel} {windText}</span>
                </>
              )}
              {weather.visibilityKm !== null && weather.visibilityKm < 10 && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>{t.radar.visibilityLabel} {weather.visibilityKm} km</span>
                </>
              )}
              {weather.qnhHpa !== null && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>QNH {Math.round(weather.qnhHpa)} hPa</span>
                </>
              )}
            </span>
          )}
          {fallbackNotice && <span className="text-amber-300">{fallbackNotice}</span>}
          {errorMessage && <span className="text-rose-400">{errorMessage}</span>}
        </div>
      )}
    </div>
  );

  const airportMenuDropdown = airportMenuOpen ? (
    <div
      className={`${
        isMobile ? 'mb-2 w-full' : 'mt-2 w-full sm:w-[440px]'
      } rounded-xl border border-white/15 bg-[#0B101B]/98 p-3 shadow-2xl`}
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={airportSearch}
            onChange={(e) => setAirportSearch(e.target.value)}
            placeholder={t.radar.searchAirportPlaceholder}
            className="w-full rounded-lg border border-white/10 bg-[#070B12] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setAirportMenuOpen(false)}
          aria-label="Cerrar selector de aeropuertos"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {airportSearch.trim() === '' && (
        <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
          <div className="flex items-center gap-1 min-w-0 truncate">
            <button
              type="button"
              onClick={() => {
                setSelectedContinent(null);
                setSelectedCountry(null);
              }}
              className={`transition-colors cursor-pointer ${
                selectedContinent === null
                  ? 'font-semibold text-sky-400'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.radar.continents}
            </button>
            {selectedContinent && (
              <>
                <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
                <button
                  type="button"
                  onClick={() => setSelectedCountry(null)}
                  className={`transition-colors cursor-pointer ${
                    selectedCountry === null
                      ? 'font-semibold text-sky-400'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {selectedContinent}
                </button>
              </>
            )}
            {selectedCountry && (
              <>
                <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
                <span className="font-semibold text-sky-400 truncate">
                  {selectedCountry}
                </span>
              </>
            )}
          </div>
          <span className="text-[10px] text-slate-500 whitespace-nowrap shrink-0">
            {selectedContinent === null
              ? t.radar.stepContinent
              : selectedCountry === null
                ? t.radar.stepCountry
                : t.radar.stepAirport}
          </span>
        </div>
      )}

      <div className={`radar-scroll mt-2 ${isMobile ? 'max-h-[40vh]' : 'max-h-72'} overflow-y-auto divide-y divide-white/5`}>
        {airportSearch.trim() !== '' ? (
          filteredAirports.length === 0 ? (
            <div className="py-5 text-center text-xs text-slate-400">
              {t.radar.noAirportMatch} «{airportSearch}».
            </div>
          ) : (
            filteredAirports.map((item) => {
              const isCurrent = item.icao === airport.icao;
              return (
                <button
                  key={item.icao}
                  type="button"
                  onClick={() => {
                    onSelectAirport(item);
                    setAirportMenuOpen(false);
                    setAirportSearch('');
                    setSelectedContinent(null);
                    setSelectedCountry(null);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 text-left transition-colors rounded-lg cursor-pointer ${
                    isCurrent ? 'bg-sky-500/20 text-white' : 'hover:bg-white/5 text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-sky-400">
                        {item.icao}/{item.iata}
                      </span>
                      <span className="text-xs font-medium text-white truncate">
                        {item.shortName}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400 truncate">
                      {item.city}, {item.country} · {item.subdomain}.openradar3d.com
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-slate-400">
                      {getSceneBadgeLabel(item)}
                    </span>
                    {isCurrent && <Check className="h-3.5 w-3.5 text-sky-400" />}
                  </div>
                </button>
              );
            })
          )
        ) : selectedContinent === null ? (
          continentSummaries.map(({ continent, countryCount, airportCount }) => {
            const hasActive = airport.continent === continent;
            return (
              <button
                key={continent}
                type="button"
                onClick={() => {
                  setSelectedContinent(continent);
                  setSelectedCountry(null);
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors rounded-lg hover:bg-white/5 text-slate-200 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">{continent}</span>
                    {hasActive && (
                      <span className="text-[10px] font-medium text-sky-400">
                        {t.radar.currentLabel}: {airport.iata}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {countryCount}{' '}
                    {countryCount === 1 ? t.radar.countrySingular : t.radar.countryPlural} ·{' '}
                    {airportCount}{' '}
                    {airportCount === 1 ? t.radar.airportSingular : t.radar.airportPlural}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>
            );
          })
        ) : selectedCountry === null ? (
          countrySummaries.map(({ country, airportCount }) => {
            const hasActive =
              airport.continent === selectedContinent && airport.country === country;
            return (
              <button
                key={country}
                type="button"
                onClick={() => setSelectedCountry(country)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors rounded-lg hover:bg-white/5 text-slate-200 cursor-pointer"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span className="text-xs font-medium text-white truncate">{country}</span>
                  {hasActive && (
                    <span className="text-[10px] font-medium text-sky-400 shrink-0">
                      {airport.iata}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-400">
                    {airportCount}{' '}
                    {airportCount === 1 ? t.radar.airportSingular : t.radar.airportPlural}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
              </button>
            );
          })
        ) : (
          airportsInSelectedCountry.map((item) => {
            const isCurrent = item.icao === airport.icao;
            return (
              <button
                key={item.icao}
                type="button"
                onClick={() => {
                  onSelectAirport(item);
                  setAirportMenuOpen(false);
                  setAirportSearch('');
                  setSelectedContinent(null);
                  setSelectedCountry(null);
                }}
                className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 text-left transition-colors rounded-lg cursor-pointer ${
                  isCurrent ? 'bg-sky-500/20 text-white' : 'hover:bg-white/5 text-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-sky-400">
                      {item.icao}/{item.iata}
                    </span>
                    <span className="text-xs font-medium text-white truncate">
                      {item.shortName}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 truncate">
                    {item.city} · {item.subdomain}.openradar3d.com
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-400">
                    {getSceneBadgeLabel(item)}
                  </span>
                  {isCurrent && <Check className="h-3.5 w-3.5 text-sky-400" />}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  ) : null;

  const selectedFlightPanel = selectedFlight ? (
    <aside
      className={`pointer-events-auto flex flex-col rounded-xl border border-white/15 bg-[#0B101B]/96 shadow-2xl overflow-hidden ${
        isMobile
          ? 'w-full max-h-[60dvh]'
          : 'w-[340px] sm:w-[390px] max-h-[calc(100dvh-195px)]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3 border-b border-white/10">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-3.5 w-1.5 rounded-sm shrink-0"
              style={{ backgroundColor: selectedFlight.airlineColor }}
              aria-hidden="true"
            />
            <h2 className="font-mono-tabular text-xl font-semibold text-white truncate">
              {selectedPrimaryCode}
            </h2>
            {selectedCommercialCode && selectedCommercialCode !== selectedFlight.callsign && (
              <span className="font-mono-tabular text-xs text-sky-300 whitespace-nowrap">
                / {selectedFlight.callsign}
              </span>
            )}
            {isAlphanumericAtc && (
              <span className="font-mono-tabular text-[10px] font-medium uppercase tracking-wider text-slate-400 whitespace-nowrap">
                ATC
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-300 truncate">
            {flightDetails?.airlineName || selectedFlight.airlineName || 'Operador desconocido'}
            {flightDetails?.airlineCountry ? ` · ${flightDetails.airlineCountry}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectFlight(null)}
          aria-label="Cerrar panel de vuelo"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="radar-scroll overflow-y-auto px-4 py-3 space-y-3.5 text-xs">
        {/* Origin -> Destination Route Section */}
        <div className="rounded-lg border border-white/10 bg-[#070B12] p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
            <span>{t.radar.flightRoute}</span>
            <span>{selectedFlight.onGround ? t.radar.onApronRunway : t.radar.inFlight}</span>
          </div>

          {isDetailsLoading && !resolvedOriginCode && !resolvedDestCode ? (
            <div className="py-2 text-center text-slate-400">
              {t.radar.loadingRoute}
            </div>
          ) : resolvedOriginCode || resolvedDestCode ? (
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="min-w-0">
                <div className="font-mono-tabular text-lg font-bold text-white">
                  {resolvedOriginCode || '---'}
                </div>
                <div className="text-[11px] text-slate-300 truncate">
                  {flightDetails?.origin?.city || flightDetails?.origin?.name || '---'}
                </div>
                {flightDetails?.origin?.country && (
                  <div className="text-[10px] text-slate-500 truncate">
                    {flightDetails.origin.country}
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center px-1 text-sky-400">
                <ArrowRight className="h-4 w-4" />
              </div>

              <div className="min-w-0 text-right">
                <div className="font-mono-tabular text-lg font-bold text-white">
                  {resolvedDestCode || '---'}
                </div>
                <div className="text-[11px] text-slate-300 truncate">
                  {flightDetails?.destination?.city ||
                    flightDetails?.destination?.name ||
                    '---'}
                </div>
                {flightDetails?.destination?.country && (
                  <div className="text-[10px] text-slate-500 truncate">
                    {flightDetails.destination.country}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-1.5 text-slate-400">
              {flightDetails?.routeStatus === 'rejected-stale'
                ? t.radar.routeStaleFiltered
                : `${t.radar.routeUnavailable} (${selectedPrimaryCode}${
                    selectedCommercialCode && selectedCommercialCode !== selectedFlight.callsign
                      ? ` / ${selectedFlight.callsign}`
                      : ''
                  }).`}
            </div>
          )}
        </div>

        {/* Aircraft Model & Registration */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-400">{t.radar.aircraftSection}</div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              {flightDetails?.manufacturer &&
              flightDetails?.aircraftModel &&
              !flightDetails.aircraftModel
                .toLowerCase()
                .includes(flightDetails.manufacturer.toLowerCase())
                ? `${flightDetails.manufacturer} ${flightDetails.aircraftModel}`
                : flightDetails?.aircraftModel ||
                  selectedFlight.aircraftType ||
                  t.radar.modelUnreported}
            </span>
            {(flightDetails?.aircraftTypeCode || selectedFlight.aircraftType) && (
              <span className="font-mono-tabular text-xs text-sky-300 shrink-0">
                ICAO {flightDetails?.aircraftTypeCode || selectedFlight.aircraftType}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300 font-mono-tabular">
            <span>
              {t.radar.callsignAtc}: {selectedFlight.callsign}
            </span>
            <span className="text-slate-600">·</span>
            <span>
              {t.radar.registration}: {flightDetails?.registration || selectedFlight.registration || 'N/D'}
            </span>
            <span className="text-slate-600">·</span>
            <span>Hex: {selectedFlight.hex || 'N/D'}</span>
            {selectedFlight.squawk && (
              <>
                <span className="text-slate-600">·</span>
                <span>Squawk: {selectedFlight.squawk}</span>
              </>
            )}
          </div>
          {flightDetails?.registeredOwner && (
            <div className="text-[11px] text-slate-400 truncate">
              {t.radar.ownerOperator}: {flightDetails.registeredOwner}
            </div>
          )}
        </div>

        {/* Live Flight Telemetry Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-white/10 pt-3">
          <div>
            <div className="text-slate-400">{t.radar.altitudeLabel}</div>
            <div className="mt-0.5 font-mono-tabular text-sm font-medium text-white">
              {selectedFlight.onGround
                ? t.radar.surfaceWord
                : `${selectedFlight.altitudeFt.toLocaleString(languageOption.locale)} ft`}
            </div>
            {!selectedFlight.onGround && (
              <div className="font-mono-tabular text-[11px] text-slate-400">
                {Math.round(selectedFlight.altitudeAglFt * 0.3048)} {t.radar.aboveRunway}
              </div>
            )}
          </div>

          <div>
            <div className="text-slate-400">{t.radar.groundSpeed}</div>
            <div className="mt-0.5 font-mono-tabular text-sm font-medium text-white">
              {selectedFlight.groundSpeedKt} kt
            </div>
            <div className="font-mono-tabular text-[11px] text-slate-400">
              {Math.round(selectedFlight.groundSpeedKt * 1.852)} km/h
              {selectedFlight.mach ? ` · M ${selectedFlight.mach}` : ''}
            </div>
          </div>

          <div>
            <div className="text-slate-400">{t.radar.headingRoll}</div>
            <div className="mt-0.5 font-mono-tabular text-sm font-medium text-white">
              {Math.round(selectedFlight.headingDeg).toString().padStart(3, '0')}°
              <span className="ml-1.5 text-xs text-slate-400">
                (roll {selectedFlight.rollDeg > 0 ? '+' : ''}
                {selectedFlight.rollDeg}°)
              </span>
            </div>
          </div>

          <div>
            <div className="text-slate-400">{t.radar.verticalSpeed}</div>
            <div className="mt-0.5 font-mono-tabular text-sm font-medium text-white">
              {selectedFlight.verticalRateFpm > 0
                ? `+${selectedFlight.verticalRateFpm}`
                : selectedFlight.verticalRateFpm}{' '}
              fpm
            </div>
          </div>

          {(selectedFlight.iasKt !== null || selectedFlight.tasKt !== null) && (
            <div>
              <div className="text-slate-400">IAS / TAS</div>
              <div className="mt-0.5 font-mono-tabular text-xs font-medium text-slate-200">
                {selectedFlight.iasKt ?? '--'} kt / {selectedFlight.tasKt ?? '--'} kt
              </div>
            </div>
          )}

          {(selectedFlight.windSpeedKt !== null || selectedFlight.oatC !== null) && (
            <div>
              <div className="text-slate-400">{t.radar.windOat}</div>
              <div className="mt-0.5 font-mono-tabular text-xs font-medium text-slate-200">
                {selectedFlight.windDirDeg ?? '--'}° {selectedFlight.windSpeedKt ?? '--'} kt
                {selectedFlight.oatC !== null ? ` · ${selectedFlight.oatC}°C` : ''}
              </div>
            </div>
          )}

          <div>
            <div className="text-slate-400">
              {t.radar.distanceTo} {airport.icao}
            </div>
            <div className="mt-0.5 font-mono-tabular text-xs font-medium text-slate-200">
              {selectedFlight.distanceNm} NM · {t.radar.bearingWord} {selectedFlight.bearingDeg}°
            </div>
          </div>

          <div>
            <div className="text-slate-400">{t.radar.coordinates}</div>
            <div className="mt-0.5 font-mono-tabular text-[11px] text-slate-300">
              {selectedFlight.lat.toFixed(4)}°, {selectedFlight.lon.toFixed(4)}°
            </div>
          </div>
        </div>

        {flightDetails?.detailSource && (
          <div className="text-[10px] text-slate-500 border-t border-white/5 pt-2">
            {t.radar.routeDataSource}: {flightDetails.detailSource}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-[#080C16]">
        <button
          type="button"
          onClick={onToggleFollow}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            followSelected
              ? 'bg-sky-500 text-white hover:bg-sky-400'
              : 'bg-white/10 text-slate-200 hover:bg-white/15'
          }`}
        >
          <Video className="h-3.5 w-3.5" />
          {followSelected ? t.radar.followingFlight : t.radar.followCamera}
        </button>
        <button
          type="button"
          onClick={onFocusSelected}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Crosshair className="h-3.5 w-3.5" />
          {t.radar.centerBtn}
        </button>
      </div>
    </aside>
  ) : null;

  const flightListDrawer = flightListOpen ? (
    <div
      className={`pointer-events-auto rounded-xl border border-white/10 bg-[#0B101B]/96 p-3 shadow-2xl ${
        isMobile ? 'mb-2 w-full' : 'mt-2 w-full sm:w-[460px]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.radar.searchFlightPlaceholder}
            className="w-full rounded-lg border border-white/10 bg-[#070B12] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#070B12] p-0.5 border border-white/10">
          {(
            [
              { id: 'all', label: `${t.radar.filterAll} (${flights.length})` },
              { id: 'air', label: `${t.radar.filterAir} (${airborneCount})` },
              { id: 'ground', label: `${t.radar.filterGround} (${groundCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filterMode === tab.id
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setFlightListOpen(false)}
          aria-label="Close flight list"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className={`radar-scroll mt-2 ${isMobile ? 'max-h-[38vh]' : 'max-h-56'} overflow-y-auto divide-y divide-white/5`}>
        {filteredFlights.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            {t.radar.noFlightsMatch}
          </div>
        ) : (
          filteredFlights.map((f) => {
            const isSel = selectedFlight?.id === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  onSelectFlight(f.id);
                  setFlightListOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isSel ? 'bg-sky-500/20 text-white' : 'hover:bg-white/5 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="inline-block h-3 w-1 rounded-sm shrink-0"
                    style={{ backgroundColor: f.airlineColor }}
                    aria-hidden="true"
                  />
                  <div className="flex items-baseline gap-1.5 min-w-[84px] sm:min-w-[92px] shrink-0">
                    <span className="font-mono-tabular font-semibold text-white">
                      {f.flightNumber || f.callsign}
                    </span>
                    {f.flightNumber && f.flightNumber !== f.callsign && (
                      <span className="font-mono-tabular text-[10px] text-slate-400">
                        {f.callsign}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-300 truncate">
                    {f.airlineName}
                    {f.aircraftType ? ` · ${f.aircraftType}` : ''}
                    {f.registration ? ` · ${f.registration}` : ''}
                  </span>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 font-mono-tabular text-[11px] text-slate-300 shrink-0">
                  <span>
                    {f.onGround
                      ? t.radar.groundWord
                      : `${f.altitudeFt.toLocaleString(languageOption.locale)} ft`}
                  </span>
                  <span className="hidden sm:inline text-slate-500">·</span>
                  <span className="hidden sm:inline">{f.groundSpeedKt} kt</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-sky-300">{f.distanceNm} NM</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  ) : null;

  const adSenseBanner = (
    <aside
      aria-label="Publicidad"
      className="pointer-events-auto shrink-0 w-[322px] max-w-full h-[52px] rounded-xl border border-white/10 bg-[#0B101B]/92 shadow-xl overflow-hidden flex items-center justify-center"
    >
      <AdSenseSlot
        slot="6865106765"
        width={320}
        height={50}
        className="w-[320px] h-[50px] overflow-hidden flex items-center justify-center"
      />
    </aside>
  );

  // Mobile Layout: Top slim banner (controls + AdSense) slides left to hide; Airport card sits at bottom with hide toggle
  if (isMobile) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {/* Mobile Top Zone: Left-collapsible Slim Control Strip + AdSense Banner */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-2.5 pt-2.5">
          {/* Left-edge reveal tab when top banner is tucked to the left */}
          <button
            type="button"
            onClick={() => setMobileBannerCollapsed(false)}
            aria-label={t.radar.showControls}
            aria-expanded={!mobileBannerCollapsed}
            className={`absolute left-0 top-2.5 z-30 flex min-h-[44px] items-center gap-1.5 rounded-r-xl border-y border-r border-white/15 bg-[#0B101B]/95 pl-2.5 pr-3 py-2 text-xs font-medium text-slate-200 shadow-2xl transition-all duration-200 cursor-pointer ${
              mobileBannerCollapsed
                ? 'pointer-events-auto translate-x-0 opacity-100'
                : 'pointer-events-none -translate-x-full opacity-0'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span className="whitespace-nowrap">{t.radar.showPanel}</span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          </button>

          {/* Full Mobile Top Banner (slides left off-screen when collapsed) */}
          <div
            aria-hidden={mobileBannerCollapsed}
            className={`w-full transition-all duration-200 ease-out ${
              mobileBannerCollapsed
                ? 'pointer-events-none -translate-x-[calc(100%+20px)] opacity-0'
                : 'pointer-events-none translate-x-0 opacity-100'
            }`}
          >
            <div className="flex flex-col items-center gap-1.5">
              {/* Mobile Slim Control Dock: 1 clean horizontally scrollable strip */}
              <div className="pointer-events-auto flex w-full items-center gap-1.5 rounded-xl border border-white/12 bg-[#0B101B]/95 px-2 py-1.5 shadow-2xl">
                <button
                  type="button"
                  onClick={() => setMobileBannerCollapsed(true)}
                  aria-label={t.radar.hidePanelLeft}
                  title={t.radar.hidePanelLeft}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/8 text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="no-scrollbar flex flex-1 min-w-0 items-center gap-1.5 overflow-x-auto">
                  <div className="flex shrink-0 items-center gap-0.5 rounded-lg bg-[#070B12] p-0.5 border border-white/10">
                    {(
                      [
                        { id: 'live', label: t.radar.lighting.live, Icon: LiveWeatherIcon },
                        { id: 'day', label: t.radar.lighting.day, Icon: Sun },
                        { id: 'dusk', label: t.radar.lighting.dusk, Icon: Sunset },
                        { id: 'night', label: t.radar.lighting.night, Icon: Moon },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeLighting(id)}
                        title={id === 'live' && weatherConditionLabel ? `${label}: ${weatherConditionLabel}` : label}
                        className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          lightingMode === id
                            ? id === 'live'
                              ? 'bg-sky-500/25 text-sky-200'
                              : 'bg-amber-500/25 text-amber-200'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5 rounded-lg bg-[#070B12] p-0.5 border border-white/10">
                    <SlidersHorizontal className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-slate-400 shrink-0" />
                    {(
                      [
                        { id: 'low', label: t.radar.quality.low },
                        { id: 'medium', label: t.radar.quality.medium },
                        { id: 'high', label: t.radar.quality.high },
                      ] as const
                    ).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onChangeGraphicsQuality(q.id)}
                        className={`rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          graphicsQuality === q.id
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={onToggleScale}
                    className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      visibilityScale > 1
                        ? 'border-sky-500/40 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Plane className="h-3.5 w-3.5" />
                    {visibilityScale > 1 ? '2.5×' : '1×'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleTrails}
                    className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      showTrails
                        ? 'border-sky-500/40 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Route className="h-3.5 w-3.5" />
                    {t.radar.trails}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleLabels}
                    className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      showLabels
                        ? 'border-sky-500/40 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {t.radar.labels}
                  </button>

                  <select
                    aria-label="ADS-B source"
                    value={requestedSource}
                    onChange={(e) => onChangeSource(e.target.value as DataSourceId)}
                    className="shrink-0 rounded-lg border border-white/10 bg-[#070B12] px-2 py-1 text-xs font-medium text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
                  >
                    <option value="auto">{t.radar.sourceAuto}</option>
                    <option value="adsb-lol">adsb.lol (ODbL 1.0)</option>
                    <option value="opensky">
                      OpenSky Network{' '}
                      {sourcesStatus.openskyConfigured
                        ? t.radar.sourceOpenSkyActive
                        : t.radar.sourceOpenSkyAnon}
                    </option>
                    <option value="adsb-fi">adsb.fi (Open Data)</option>
                    <option value="airplanes-live">airplanes.live</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={onManualRefresh}
                  disabled={isLoading}
                  aria-label="Actualizar posiciones ahora"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* AdSense Banner grouped inside the top banner so it slides away left too */}
              {adSenseBanner}
            </div>
          </div>
        </div>

        {/* Mobile Bottom Zone: Selected Flight Card (when active) OR Collapsible Airport Card + Upward Drawers */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30">
          {selectedFlightPanel ? (
            <div className="relative w-full px-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {selectedFlightPanel}
            </div>
          ) : (
            <div ref={airportMenuRef} className="pointer-events-none relative w-full">
              {/* Left-edge reveal tab when bottom airport card is minimized (mirrors top controls tab) */}
              <button
                type="button"
                onClick={() => setMobileAirportCollapsed(false)}
                aria-label={t.radar.showAirportCard}
                aria-expanded={!mobileAirportCollapsed}
                className={`absolute left-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex min-h-[44px] items-center gap-1.5 rounded-r-xl border-y border-r border-white/15 bg-[#0B101B]/95 pl-2.5 pr-3 py-2 text-xs font-medium text-slate-200 shadow-2xl transition-all duration-200 cursor-pointer ${
                  mobileAirportCollapsed
                    ? 'pointer-events-auto translate-x-0 opacity-100'
                    : 'pointer-events-none -translate-x-full opacity-0'
                }`}
              >
                <ChevronUp className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span className="font-mono-tabular font-semibold text-white">
                  {airport.iata}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono-tabular text-slate-300">{flights.length}</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              </button>

              {/* Bottom Airport Card + Upward Drawers (slides down out of view when minimized) */}
              <div
                aria-hidden={mobileAirportCollapsed}
                className={`w-full px-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-all duration-200 ease-out ${
                  mobileAirportCollapsed
                    ? 'pointer-events-none translate-y-[calc(100%+20px)] opacity-0'
                    : 'pointer-events-auto translate-y-0 opacity-100'
                }`}
              >
                {/* Airport Selector & Flight List open upward above the bottom card */}
                {!mobileAirportCollapsed && airportMenuDropdown}
                {!mobileAirportCollapsed && flightListDrawer}
                {airportCardBox}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop Layout: Independent absolute zones so opening a flight card NEVER shifts the slim bottom bar
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Top-Left: Airport Card + Airport Selector + Flights Drawer */}
      <div
        ref={airportMenuRef}
        className="pointer-events-auto absolute top-4 left-4 sm:top-5 sm:left-5 z-20 max-w-xl"
      >
        {airportCardBox}
        {airportMenuDropdown}
        {flightListDrawer}
      </div>

      {/* Top-Right: Selected Flight Card (completely decoupled from bottom bar) */}
      {selectedFlightPanel && (
        <div className="pointer-events-none absolute top-4 right-4 sm:top-5 sm:right-5 z-30">
          {selectedFlightPanel}
        </div>
      )}

      {/* Bottom: Fixed Slim Single-Row Control Dock (Left) + 320x50 AdSense Banner (Right) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3 pb-3 sm:px-4 sm:pb-4">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col md:flex-row items-center md:items-end justify-between gap-2">
          {/* Left: Controls Toggle + Slim Single-Row Control Dock */}
          <div className="pointer-events-none flex-1 w-full min-w-0 flex flex-col items-start">
            <div className="pointer-events-auto mb-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDockCollapsed((c) => !c)}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B101B]/92 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white hover:border-white/20 transition-colors cursor-pointer whitespace-nowrap"
                title="H"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    {t.radar.showControls}
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    {t.radar.hideControls}
                  </>
                )}
              </button>
              {!dockCollapsed && (
                <span className="hidden xl:inline-block rounded-lg border border-white/10 bg-[#0B101B]/88 px-2.5 py-1 text-[11px] text-slate-400">
                  {t.radar.navHint}
                </span>
              )}
            </div>

            <div
              className={`pointer-events-auto w-full rounded-xl border border-white/12 bg-[#0B101B]/94 px-2.5 py-1.5 shadow-2xl transition-all duration-200 ${
                dockCollapsed
                  ? 'translate-y-[140%] pointer-events-none opacity-0 h-0 p-0 overflow-hidden border-0'
                  : 'translate-y-0 opacity-100 min-h-[52px] flex items-center'
              }`}
            >
              <div className="no-scrollbar flex w-full items-center justify-between gap-2 overflow-x-auto">
                <div className="flex shrink-0 items-center gap-1.5">
                  <div className="flex shrink-0 items-center gap-0.5 rounded-lg bg-[#070B12] p-0.5 border border-white/10">
                    {(
                      [
                        { id: 'live', label: t.radar.lighting.live, Icon: LiveWeatherIcon },
                        { id: 'day', label: t.radar.lighting.day, Icon: Sun },
                        { id: 'dusk', label: t.radar.lighting.dusk, Icon: Sunset },
                        { id: 'night', label: t.radar.lighting.night, Icon: Moon },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeLighting(id)}
                        title={id === 'live' && weatherConditionLabel ? `${label}: ${weatherConditionLabel}` : label}
                        className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          lightingMode === id
                            ? id === 'live'
                              ? 'bg-sky-500/25 text-sky-200'
                              : 'bg-amber-500/25 text-amber-200'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5 rounded-lg bg-[#070B12] p-0.5 border border-white/10">
                    <SlidersHorizontal className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-slate-400 shrink-0" />
                    {(
                      [
                        { id: 'low', label: t.radar.quality.low },
                        { id: 'medium', label: t.radar.quality.medium },
                        { id: 'high', label: t.radar.quality.high },
                      ] as const
                    ).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onChangeGraphicsQuality(q.id)}
                        className={`rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          graphicsQuality === q.id
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={onToggleScale}
                    className={`flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      visibilityScale > 1
                        ? 'border-sky-500/40 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Plane className="h-3.5 w-3.5" />
                    {visibilityScale > 1 ? '2.5×' : '1×'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleTrails}
                    className={`flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      showTrails
                        ? 'border-sky-500/40 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Route className="h-3.5 w-3.5" />
                    {t.radar.trails}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleLabels}
                    className={`flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      showLabels
                        ? 'border-sky-500/40 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {t.radar.labels}
                  </button>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <select
                    aria-label="ADS-B source"
                    value={requestedSource}
                    onChange={(e) => onChangeSource(e.target.value as DataSourceId)}
                    className="rounded-lg border border-white/10 bg-[#070B12] px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
                  >
                    <option value="auto">{t.radar.sourceAuto}</option>
                    <option value="adsb-lol">adsb.lol (ODbL 1.0)</option>
                    <option value="opensky">
                      OpenSky Network{' '}
                      {sourcesStatus.openskyConfigured
                        ? t.radar.sourceOpenSkyActive
                        : t.radar.sourceOpenSkyAnon}
                    </option>
                    <option value="adsb-fi">adsb.fi (Open Data)</option>
                    <option value="airplanes-live">airplanes.live</option>
                  </select>

                  <button
                    type="button"
                    onClick={onManualRefresh}
                    disabled={isLoading}
                    aria-label="Actualizar posiciones ahora"
                    className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Slim 320x50 Google AdSense Banner matching Control Bar Height */}
          {adSenseBanner}
        </div>
      </div>
    </div>
  );
}
