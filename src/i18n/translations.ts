export type LanguageCode = 'es' | 'en' | 'pt' | 'fr' | 'zh';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  locale: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', locale: 'es-ES' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', locale: 'en-US' },
  { code: 'pt', shortLabel: 'PT', nativeName: 'Português', locale: 'pt-PT' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', locale: 'fr-FR' },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文', locale: 'zh-CN' },
];

export interface TranslationStrings {
  nav: {
    radar: string;
    project: string;
    about: string;
    contact: string;
    reportBug: string;
    reportBugAria: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
    brandTitle: string;
  };
  bugModal: {
    title: string;
    subtitlePrefix: string;
    closeAria: string;
    areaLabel: string;
    areas: {
      '3d-scene': string;
      'traffic-data': string;
      'ui-controls': string;
      performance: string;
      other: string;
    };
    summaryLabel: string;
    summaryPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    replyEmailLabel: string;
    replyEmailPlaceholder: string;
    includeContextPrefix: string;
    includeContextSuffix: string;
    sourceWord: string;
    qualityWord: string;
    openEmailClient: string;
    openEmailWithAddress: string;
    copy: string;
    copied: string;
    submit: string;
    submitting: string;
    validationSummary: string;
    validationDescription: string;
    fallbackConnection: string;
    pageLabels: {
      radar: string;
      project: string;
      about: string;
      contact: string;
    };
  };
  project: {
    kickerOpenSource: string;
    kickerNetwork: string;
    kickerStack: string;
    heroTitle: string;
    heroLead: string;
    ctaRadar: string;
    ctaAbout: string;
    statsAirports: string;
    statsCountries: string;
    statsSpanish3d: string;
    statsGlobal3d: string;
    archTitle: string;
    archSubtitle: string;
    cards: Array<{ title: string; body: string }>;
    routingTitle: string;
    routingDesc: string;
    sourcesTitle: string;
    sourcesSubtitle: string;
    tableHeaders: {
      source: string;
      access: string;
      license: string;
      status: string;
    };
    statusAvailable: string;
    statusOpenSkyAuth: string;
    statusOpenSkyAnon: string;
    sourceRows: {
      adsbLolAccess: string;
      adsbLolLicense: string;
      openSkyAccess: string;
      openSkyLicense: string;
      adsbFiAccess: string;
      adsbFiLicense: string;
      airplanesLiveAccess: string;
      airplanesLiveLicense: string;
    };
    selfHostTitle: string;
    selfHostDesc: string;
    selfHostFooter: string;
  };
  about: {
    kicker: string;
    title: string;
    lead: string;
    odblTitle: string;
    odblAdsbPrefix: string;
    odblAdsbMiddle: string;
    odblOsmPrefix: string;
    odblOsmSuffix: string;
    odblPoints: Array<{ title: string; body: string }>;
    registryTitle: string;
    tableHeaders: {
      provider: string;
      usage: string;
      license: string;
      links: string;
    };
    webLink: string;
    licenseLink: string;
    dataSources: Array<{
      name: string;
      role: string;
      license: string;
      url: string;
      licenseUrl: string;
    }>;
    mitTitle: string;
    mitFiles: string;
    mitBodyPrefix: string;
    mitBodySuffix: string;
    ossStack: Array<{ name: string; license: string; purpose: string }>;
    privacyTitle: string;
    privacyP1: string;
    privacyP2Prefix: string;
    privacyP2Middle: string;
    privacyP2Link: string;
    btnBackRadar: string;
    btnContact: string;
  };
  contact: {
    kicker: string;
    title: string;
    lead: string;
    emailCardTitle: string;
    emailCardDesc: string;
    copyEmail: string;
    emailCopied: string;
    quickBugCta: string;
    contribTitle: string;
    contribItems: [string, string, string];
    docsLink: string;
    formTitle: string;
    formDesc: string;
    topicLabel: string;
    topics: {
      bug: string;
      '3d': string;
      sources: string;
      license: string;
    };
    nameLabel: string;
    namePlaceholder: string;
    replyEmailLabel: string;
    replyEmailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendDirect: string;
    sending: string;
    openMailClient: string;
    copyIssue: string;
    copiedIssue: string;
    validationMessage: string;
  };
  radar: {
    airportsBtn: string;
    aircraftCount: string;
    airborne: string;
    onGround: string;
    windLabel: string;
    searchAirportPlaceholder: string;
    continents: string;
    stepContinent: string;
    stepCountry: string;
    stepAirport: string;
    noAirportMatch: string;
    currentLabel: string;
    countrySingular: string;
    countryPlural: string;
    airportSingular: string;
    airportPlural: string;
    sceneFull3d: string;
    sceneDetailed3d: string;
    sceneOneRunway: string;
    sceneManyRunways: string;
    flightsBtn: string;
    searchFlightPlaceholder: string;
    filterAll: string;
    filterAir: string;
    filterGround: string;
    noFlightsMatch: string;
    groundWord: string;
    showControls: string;
    hideControls: string;
    showAirportCard: string;
    hideAirportCard: string;
    showPanel: string;
    hidePanelLeft: string;
    navHint: string;
    lighting: { live: string; day: string; dusk: string; night: string };
    weatherConditions: {
      clear: string;
      clearNight: string;
      'partly-cloudy': string;
      cloudy: string;
      fog: string;
      drizzle: string;
      rain: string;
      'heavy-rain': string;
      storm: string;
      snow: string;
    };
    visibilityLabel: string;
    quality: { low: string; medium: string; high: string };
    trails: string;
    labels: string;
    sourceAuto: string;
    sourceOpenSkyActive: string;
    sourceOpenSkyAnon: string;
    flightRoute: string;
    onApronRunway: string;
    inFlight: string;
    loadingRoute: string;
    routeUnavailable: string;
    routeStaleFiltered: string;
    alphanumericAtcNote: string;
    aircraftSection: string;
    modelUnreported: string;
    callsignAtc: string;
    registration: string;
    ownerOperator: string;
    altitudeLabel: string;
    surfaceWord: string;
    aboveRunway: string;
    groundSpeed: string;
    headingRoll: string;
    verticalSpeed: string;
    windOat: string;
    distanceTo: string;
    bearingWord: string;
    coordinates: string;
    routeDataSource: string;
    followingFlight: string;
    followCamera: string;
    centerBtn: string;
    tempFetchError: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  es: {
    nav: {
      radar: 'Radar 3D',
      project: 'Proyecto',
      about: 'Acerca de',
      contact: 'Contacto',
      reportBug: 'Reportar bug',
      reportBugAria: 'Reportar un bug a info@openradar3d.com',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
      languageLabel: 'Seleccionar idioma',
      brandTitle: 'OpenRadar3D (versión Beta en desarrollo)',
    },
    bugModal: {
      title: 'Reportar un bug',
      subtitlePrefix: 'Los reportes llegan directamente a',
      closeAria: 'Cerrar formulario de reporte de bug',
      areaLabel: 'Área del problema',
      areas: {
        '3d-scene': 'Escenario 3D, pistas o edificios',
        'traffic-data': 'Tráfico aéreo, aviones o rutas',
        'ui-controls': 'Interfaz, controles o cámara',
        performance: 'Rendimiento, WebGL o carga',
        other: 'Otro error o incidencia',
      },
      summaryLabel: 'Resumen corto',
      summaryPlaceholder: 'Ej.: Un avión aparece fuera de pista o falla la cámara',
      descriptionLabel: 'Qué ocurrió y cómo reproducirlo',
      descriptionPlaceholder: 'Describe qué estabas haciendo, qué esperabas ver y qué ha ocurrido...',
      replyEmailLabel: 'Tu correo electrónico (opcional, para responderte)',
      replyEmailPlaceholder: 'tu@correo.com',
      includeContextPrefix: 'Incluir contexto técnico (',
      includeContextSuffix: ') para facilitar el diagnóstico.',
      sourceWord: 'fuente',
      qualityWord: 'calidad',
      openEmailClient: 'Abrir en mi correo',
      openEmailWithAddress: 'Abrir en mi correo (info@openradar3d.com)',
      copy: 'Copiar',
      copied: 'Copiado',
      submit: 'Enviar reporte',
      submitting: 'Enviando...',
      validationSummary: 'Escribe un resumen breve del error (al menos 3 caracteres).',
      validationDescription: 'Añade una descripción más detallada (al menos 10 caracteres).',
      fallbackConnection: 'No se pudo conectar con el servidor de envío. Usa «Abrir en mi correo» para enviarlo a info@openradar3d.com.',
      pageLabels: {
        radar: 'Radar 3D',
        project: 'Proyecto',
        about: 'Acerca de / Fuentes',
        contact: 'Contacto',
      },
    },
    project: {
      kickerOpenSource: 'Código abierto · Licencia MIT',
      kickerNetwork: 'Red multi-aeropuerto 3D en tiempo real',
      kickerStack: 'Three.js + React + Express / PHP',
      heroTitle: 'OpenRadar3D: gemelo digital 3D multi-aeropuerto y radar aéreo abierto',
      heroLead:
        'OpenRadar3D (openradar3d.com) es una plataforma web de código abierto para observar tráfico aéreo y operaciones en tierra en 3D en tiempo real. Partiendo del gemelo digital detallado de Madrid-Barajas (LEMD), el proyecto se ha ampliado a una red completa de aeropuertos españoles, grandes hubs europeos y destinos internacionales, todo ello alimentado exclusivamente por fuentes ADS-B comunitarias y gratuitas.',
      ctaRadar: 'Explorar Radar 3D',
      ctaAbout: 'Ver fuentes y licencia ODbL 1.0',
      statsAirports: 'Aeropuertos 3D activos',
      statsCountries: 'Países cubiertos',
      statsSpanish3d: 'Escenarios detallados en España',
      statsGlobal3d: 'Hubs europeos e internacionales',
      archTitle: 'Arquitectura del proyecto actual',
      archSubtitle:
        'Un motor modular capaz de alternar instantáneamente entre escenarios a medida, aeropuertos detallados de la red española y generación georreferenciada de pistas internacionales.',
      cards: [
        {
          title: '01. Motor 3D multi-aeropuerto en tres niveles',
          body: 'Combina el gemelo arquitectónico completo de Adolfo Suárez Madrid-Barajas (LEMD: T4, T4S, T1-T2-T3, torres Norte y Sur, hangares y viales), un constructor específico para la red de aeropuertos españoles (Barcelona-El Prat, Palma, Málaga, Alicante, Gran Canaria, Tenerife, Bilbao, Sevilla, Valencia y más) y un generador 3D georreferenciado con pistas, luces y terminales reales para grandes hubs de Europa y América.',
        },
        {
          title: '02. Flota 3D, libreas y cinemática en tiempo real',
          body: 'Clasificación automática de aeronaves en seis familias 3D (fuselaje ancho, pasillo único, regional, aviación ligera, helicópteros y vehículos de asistencia en tierra) con libreas de aerolíneas, suavizado temporal, alabeo y cabeceo interpolados, estelas 3D y paneles con ruta origen-destino, matrícula y modelo OACI.',
        },
        {
          title: '03. Atmósfera dinámica y METAR oficial por aeropuerto',
          body: 'Tres modos de iluminación (Día, Ocaso y Noche) con domo solar procedural, iluminación PBR, balizamiento nocturno de pistas y torres, selector de calidad gráfica (Bajo, Medio, Alto) y lectura automática del boletín meteorológico METAR en vivo correspondiente al aeropuerto seleccionado en cada momento.',
        },
        {
          title: '04. Doble backend (Node/Express y PHP) con fallback abierto',
          body: 'Proxy ligero disponible tanto en Node.js/Express como en PHP para alojamiento compartido, con caché inteligente de telemetría, resolución de rutas vía ADSBdb/HexDB, soporte OAuth2 para OpenSky Network sin exponer claves en el navegador y conmutación automática entre fuentes comunitarias.',
        },
      ],
      routingTitle: 'Acceso directo por subdominio o parámetro de aeropuerto',
      routingDesc:
        'Cada aeropuerto del catálogo puede abrirse desde el selector jerárquico (Continente → País → Aeropuerto), mediante búsqueda por código OACI/IATA o directamente desde su subdominio o ruta dedicados (por ejemplo mad.openradar3d.com, bcn.openradar3d.com, lhr.openradar3d.com o ?airport=LEBL).',
      sourcesTitle: 'Fuentes de tráfico aéreo gratuitas y abiertas',
      sourcesSubtitle:
        'El visor utiliza exclusivamente redes abiertas y comunitarias sin proveedores comerciales de pago, seleccionables desde la barra inferior o mediante respaldo automático.',
      tableHeaders: {
        source: 'Fuente',
        access: 'Modelo de acceso',
        license: 'Licencia / Condiciones',
        status: 'Estado en este servidor',
      },
      statusAvailable: 'Disponible',
      statusOpenSkyAuth: 'Autenticada',
      statusOpenSkyAnon: 'Modo anónimo (añade clave en .env)',
      sourceRows: {
        adsbLolAccess: 'REST JSON sin clave',
        adsbLolLicense: 'ODbL 1.0 (atribución obligatoria)',
        openSkyAccess: 'OAuth2 (Client ID + Secret) o anónimo',
        openSkyLicense: 'Uso académico, investigación y no comercial',
        adsbFiAccess: 'Open Data API v2 (máx. 1 req/s)',
        adsbFiLicense: 'Uso personal / no comercial con atribución',
        airplanesLiveAccess: 'REST JSON v2 comunitaria',
        airplanesLiveLicense: 'Uso comunitario y aficionado no comercial',
      },
      selfHostTitle: 'Configuración de OpenSky y despliegue propio',
      selfHostDesc:
        'Las credenciales nunca se solicitan ni se guardan en el navegador. Define las variables de entorno en el servidor (.env en Node o api/config.php en PHP). Si despliegas en proveedores cloud bloqueados por OpenSky, puedes usar OPENSKY_PROXY_URL o ejecutar el visor en local.',
      selfHostFooter:
        'Código fuente bajo licencia MIT con archivos LICENSE, DATA_LICENSE.md, README.md, CONTRIBUTING.md y CODE_OF_CONDUCT.md listos para colaborar en código abierto.',
    },
    about: {
      kicker: 'Acerca de OpenRadar3D · Transparencia, datos y licencias',
      title: 'Fuentes de datos globales, licencia ODbL 1.0 y software libre',
      lead:
        'OpenRadar3D es software de código abierto bajo licencia MIT que ofrece visualización 3D en vivo sobre decenas de aeropuertos de España, Europa y América, cumpliendo explícitamente con las atribuciones de las redes comunitarias ADS-B y los datos cartográficos abiertos.',
      odblTitle: 'Aviso de licencia ODbL 1.0 (adsb.lol y OpenStreetMap)',
      odblAdsbPrefix: 'Contiene información de',
      odblAdsbMiddle: ', disponible bajo la licencia',
      odblOsmPrefix: 'La geometría de pistas, calles de rodaje, plataformas, terminales y entornos de los aeropuertos disponibles toma como referencia datos de',
      odblOsmSuffix: ', disponibles igualmente bajo licencia ODbL 1.0.',
      odblPoints: [
        {
          title: '1. Atribución visible en todo momento',
          body: 'La interfaz principal del Radar 3D muestra de forma permanente el aeropuerto activo, el proveedor de datos ADS-B en curso y el acceso directo a la licencia ODbL 1.0.',
        },
        {
          title: '2. Obra Producida vs. Base de Datos',
          body: 'El visor 3D genera una Obra Producida (escena gráfica en tiempo real). El código fuente se publica bajo MIT; cualquier redistribución o base de datos derivada de adsb.lol u OSM conserva la licencia ODbL 1.0 (Share-Alike).',
        },
        {
          title: '3. Sin restricciones añadidas',
          body: 'No se aplican medidas técnicas ni contractuales que limiten los derechos concedidos por la ODbL 1.0 sobre los conjuntos de datos originales.',
        },
      ],
      registryTitle: 'Registro completo de fuentes de datos',
      tableHeaders: {
        provider: 'Proveedor',
        usage: 'Uso en la aplicación',
        license: 'Licencia / Términos',
        links: 'Enlaces',
      },
      webLink: 'Web',
      licenseLink: 'Licencia',
      dataSources: [
        {
          name: 'adsb.lol',
          role: 'Telemetría ADS-B en vivo para todos los aeropuertos (fuente abierta principal)',
          license: 'ODbL 1.0 (Open Data Commons Open Database License)',
          url: 'https://www.adsb.lol/',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'The OpenSky Network',
          role: 'Vectores de estado ADS-B vía OAuth2 / API REST para cualquier región',
          license: 'Uso académico, investigación y no comercial',
          url: 'https://opensky-network.org/',
          licenseUrl: 'https://opensky-network.org/about/terms-of-use',
        },
        {
          name: 'adsb.fi',
          role: 'Red comunitaria Open Data API v2 con conmutación automática',
          license: 'Uso personal / no comercial con atribución',
          url: 'https://adsb.fi/',
          licenseUrl: 'https://opendata.adsb.fi/',
        },
        {
          name: 'airplanes.live',
          role: 'Feed comunitario ADS-B REST v2 sin filtros como respaldo en vivo',
          license: 'Uso comunitario y aficionado no comercial',
          url: 'https://airplanes.live/',
          licenseUrl: 'https://airplanes.live/api-guide/',
        },
        {
          name: 'OpenStreetMap',
          role: 'Referencia geoespacial de pistas, rodajes, terminales y entornos de los aeropuertos 3D',
          license: 'ODbL 1.0 (© OpenStreetMap contributors)',
          url: 'https://www.openstreetmap.org/copyright',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'ADSBdb & HexDB',
          role: 'Resolución en vivo de rutas OACI/IATA, aerolíneas, matrículas y modelos de aeronave',
          license: 'APIs abiertas comunitarias de consulta',
          url: 'https://www.adsbdb.com/',
          licenseUrl: 'https://hexdb.io/',
        },
        {
          name: 'NOAA Aviation Weather Center',
          role: 'Boletín meteorológico METAR en vivo para el aeropuerto seleccionado',
          license: 'Dominio público (Gobierno de EE. UU. / NOAA)',
          url: 'https://aviationweather.gov/',
          licenseUrl: 'https://aviationweather.gov/data/api/',
        },
      ],
      mitTitle: 'Licencia del código fuente (MIT) y stack tecnológico',
      mitFiles: 'Archivos incluidos: LICENSE · DATA_LICENSE.md · CONTRIBUTING.md',
      mitBodyPrefix:
        'El código fuente original de OpenRadar3D (interfaz React multi-idioma, motores 3D para Madrid-Barajas, aeropuertos españoles e internacionales, catálogo georreferenciado y backends Node/Express y PHP) se publica bajo la licencia permisiva',
      mitBodySuffix:
        ', permitiendo su uso, copia, modificación y distribución manteniendo el aviso de copyright y licencia.',
      ossStack: [
        { name: 'Three.js', license: 'MIT', purpose: 'Motor WebGL 3D de aeropuertos, pistas y aeronaves' },
        { name: 'React & React DOM', license: 'MIT', purpose: 'Interfaz interactiva, HUD radar y soporte multi-idioma' },
        { name: 'Express & PHP Backend', license: 'MIT', purpose: 'Proxy multi-aeropuerto, caché, OpenSky y reportes' },
        { name: 'Tailwind CSS', license: 'MIT', purpose: 'Sistema de diseño y maquetación responsiva' },
        { name: 'Lucide Icons', license: 'ISC', purpose: 'Iconografía funcional de controles de vuelo y navegación' },
        { name: 'Vite & TypeScript', license: 'MIT / Apache-2.0', purpose: 'Empaquetado rápido y tipado estático estricto' },
      ],
      privacyTitle: 'Privacidad, cookies y publicidad',
      privacyP1:
        'OpenRadar3D no solicita registro de usuarios ni almacena perfiles personales en sus servidores. Las preferencias locales (idioma, calidad gráfica, iluminación o aeropuerto seleccionado) se gestionan únicamente en tu navegador. Si envías un reporte de bug o mensaje a info@openradar3d.com, solo se utiliza para atender tu consulta.',
      privacyP2Prefix: 'Este sitio utiliza',
      privacyP2Middle:
        'para ayudar a financiar los costes de dominio y alojamiento. Google y sus socios publicitarios pueden utilizar cookies o identificadores según tu consentimiento previo (RGPD/UE). Puedes consultar más detalles en la',
      privacyP2Link: 'Política de privacidad y publicidad de Google',
      btnBackRadar: 'Volver al Radar 3D',
      btnContact: 'Contacto y reportes',
    },
    contact: {
      kicker: 'Contacto y comunidad · Proyecto Open Source',
      title: 'Contacto, reporte de bugs y contribuciones',
      lead:
        'Si deseas reportar un error, proponer nuevos aeropuertos o mejoras en el modelado 3D, consultar sobre las fuentes ADS-B o tratar cuestiones de licencia ODbL 1.0, escríbenos a info@openradar3d.com o envía el formulario directamente.',
      emailCardTitle: 'Correo oficial del proyecto',
      emailCardDesc:
        'Canal directo para reportes de incidencias, sugerencias de aeropuertos, licencias de datos y colaboraciones en código abierto.',
      copyEmail: 'Copiar correo',
      emailCopied: 'Correo copiado',
      quickBugCta: 'Abrir formulario rápido de bugs',
      contribTitle: 'Cómo contribuir en código abierto',
      contribItems: [
        'Revisa las guías en CONTRIBUTING.md y CODE_OF_CONDUCT.md antes de abrir un Pull Request.',
        'Verifica tipos y compilación antes de enviar cambios con npm run lint y npm run build.',
        'Mantén intactos los avisos de licencia MIT y las atribuciones ODbL 1.0 recogidas en DATA_LICENSE.md.',
      ],
      docsLink: 'Consultar documentación de licencias y fuentes →',
      formTitle: 'Enviar mensaje o reporte de incidencia',
      formDesc:
        'Envía tu consulta directamente a info@openradar3d.com, ábrela en tu cliente de correo o cópiala formateada para una issue en GitHub.',
      topicLabel: 'Categoría',
      topics: {
        bug: 'Incidencia técnica / Bug',
        '3d': 'Sugerencia sobre aeropuertos o escenarios 3D',
        sources: 'Fuentes ADS-B / API de OpenSky Network',
        license: 'Atribución ODbL 1.0 o licencia Open Source',
      },
      nameLabel: 'Nombre o usuario (opcional)',
      namePlaceholder: 'Tu nombre o handle de GitHub',
      replyEmailLabel: 'Tu correo electrónico (opcional, para responderte)',
      replyEmailPlaceholder: 'tu@correo.com',
      messageLabel: 'Descripción',
      messagePlaceholder: 'Describe el error detectado, el aeropuerto que quieras proponer o tu consulta...',
      sendDirect: 'Enviar a info@openradar3d.com',
      sending: 'Enviando...',
      openMailClient: 'Abrir en mi correo',
      copyIssue: 'Copiar para GitHub Issue',
      copiedIssue: 'Plantilla copiada',
      validationMessage: 'Escribe un mensaje de al menos 10 caracteres antes de enviar.',
    },
    radar: {
      airportsBtn: 'Aeropuertos',
      aircraftCount: 'aeronaves',
      airborne: 'en vuelo',
      onGround: 'en tierra',
      windLabel: 'Viento',
      searchAirportPlaceholder: 'Buscar aeropuerto, país, OACI o IATA...',
      continents: 'Continentes',
      stepContinent: 'Paso 1 · Continente',
      stepCountry: 'Paso 2 · País',
      stepAirport: 'Paso 3 · Aeropuerto',
      noAirportMatch: 'No hay aeropuertos que coincidan con',
      currentLabel: 'Actual',
      countrySingular: 'país',
      countryPlural: 'países',
      airportSingular: 'aeropuerto',
      airportPlural: 'aeropuertos',
      sceneFull3d: '3D completo',
      sceneDetailed3d: '3D detallado',
      sceneOneRunway: '1 pista 3D',
      sceneManyRunways: 'pistas 3D',
      flightsBtn: 'Vuelos',
      searchFlightPlaceholder: 'Buscar indicativo, aerolínea, matrícula o modelo...',
      filterAll: 'Todos',
      filterAir: 'En vuelo',
      filterGround: 'Tierra',
      noFlightsMatch: 'No se encontraron aeronaves que coincidan con el filtro actual.',
      groundWord: 'Tierra',
      showControls: 'Mostrar controles (H)',
      hideControls: 'Ocultar controles (H)',
      showAirportCard: 'Mostrar aeropuerto',
      hideAirportCard: 'Ocultar tarjeta de aeropuerto',
      showPanel: 'Controles',
      hidePanelLeft: 'Ocultar panel a la izquierda',
      navHint: 'Arrastrar izq.: mover mapa · Clic der.: rotar 3D · Rueda: zoom',
      lighting: { live: 'Tiempo real', day: 'Día', dusk: 'Ocaso', night: 'Noche' },
      weatherConditions: {
        clear: 'Soleado',
        clearNight: 'Despejado',
        'partly-cloudy': 'Parcialmente nublado',
        cloudy: 'Nublado',
        fog: 'Niebla',
        drizzle: 'Llovizna',
        rain: 'Lluvia',
        'heavy-rain': 'Lluvia intensa',
        storm: 'Tormenta',
        snow: 'Nieve',
      },
      visibilityLabel: 'Vis.',
      quality: { low: 'Bajo', medium: 'Medio', high: 'Alto' },
      trails: 'Estelas',
      labels: 'Etiquetas',
      sourceAuto: 'Fuente: Automática',
      sourceOpenSkyActive: '(API Activa)',
      sourceOpenSkyAnon: '(Anónima)',
      flightRoute: 'Ruta del vuelo',
      onApronRunway: 'En plataforma / pista',
      inFlight: 'En vuelo',
      loadingRoute: 'Consultando origen y destino en tiempo real...',
      routeUnavailable: 'Ruta no publicada para este vuelo',
      routeStaleFiltered: 'Ruta en vivo no confirmada para la posición actual (registro histórico descartado)',
      alphanumericAtcNote: 'Indicativo ATC alfanumérico (el n.º comercial IATA no se emite por ADS-B abierto)',
      aircraftSection: 'Aeronave',
      modelUnreported: 'Modelo no reportado',
      callsignAtc: 'Indicativo ATC',
      registration: 'Matrícula',
      ownerOperator: 'Propietario / Operador',
      altitudeLabel: 'Altitud MSL / AGL',
      surfaceWord: 'Superficie',
      aboveRunway: 'm sobre pista',
      groundSpeed: 'Velocidad suelo (GS)',
      headingRoll: 'Rumbo y alabeo',
      verticalSpeed: 'Velocidad vertical',
      windOat: 'Viento en vuelo / OAT',
      distanceTo: 'Distancia a',
      bearingWord: 'Marcación',
      coordinates: 'Coordenadas',
      routeDataSource: 'Datos de ruta y aeronave',
      followingFlight: 'Siguiendo vuelo',
      followCamera: 'Seguir cámara',
      centerBtn: 'Centrar',
      tempFetchError: 'Error temporal al consultar posiciones en vivo.',
    },
  },

  en: {
    nav: {
      radar: '3D Radar',
      project: 'Project',
      about: 'About',
      contact: 'Contact',
      reportBug: 'Report bug',
      reportBugAria: 'Report a bug to info@openradar3d.com',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      languageLabel: 'Select language',
      brandTitle: 'OpenRadar3D (Beta in active development)',
    },
    bugModal: {
      title: 'Report a bug',
      subtitlePrefix: 'Reports are sent directly to',
      closeAria: 'Close bug report form',
      areaLabel: 'Affected area',
      areas: {
        '3d-scene': '3D scenery, runways or buildings',
        'traffic-data': 'Air traffic, aircraft or routes',
        'ui-controls': 'Interface, controls or camera',
        performance: 'Performance, WebGL or loading',
        other: 'Other bug or issue',
      },
      summaryLabel: 'Short summary',
      summaryPlaceholder: 'e.g., Aircraft floating off runway or camera glitch',
      descriptionLabel: 'What happened and how to reproduce it',
      descriptionPlaceholder: 'Describe what you were doing, what you expected, and what actually happened...',
      replyEmailLabel: 'Your email (optional, for replies)',
      replyEmailPlaceholder: 'you@example.com',
      includeContextPrefix: 'Include technical context (',
      includeContextSuffix: ') to speed up diagnosis.',
      sourceWord: 'source',
      qualityWord: 'quality',
      openEmailClient: 'Open in email app',
      openEmailWithAddress: 'Open in email app (info@openradar3d.com)',
      copy: 'Copy',
      copied: 'Copied',
      submit: 'Send report',
      submitting: 'Sending...',
      validationSummary: 'Please enter a short summary (at least 3 characters).',
      validationDescription: 'Please provide a more detailed description (at least 10 characters).',
      fallbackConnection: 'Could not reach the mail server. Click "Open in email app" to send to info@openradar3d.com.',
      pageLabels: {
        radar: '3D Radar',
        project: 'Project',
        about: 'About / Sources',
        contact: 'Contact',
      },
    },
    project: {
      kickerOpenSource: 'Open Source · MIT License',
      kickerNetwork: 'Real-Time Multi-Airport 3D Network',
      kickerStack: 'Three.js + React + Express / PHP',
      heroTitle: 'OpenRadar3D: open-source multi-airport 3D digital twin & live air radar',
      heroLead:
        'OpenRadar3D (openradar3d.com) is an open-source web application for visualizing live air and ground traffic in 3D. Starting from a bespoke digital twin of Madrid-Barajas (LEMD), the platform now spans Spanish airports, major European hubs, and international gateways—powered exclusively by free community ADS-B networks.',
      ctaRadar: 'Explore 3D Radar',
      ctaAbout: 'View Sources & ODbL 1.0',
      statsAirports: 'Active 3D Airports',
      statsCountries: 'Countries Covered',
      statsSpanish3d: 'Detailed Spanish 3D Scenes',
      statsGlobal3d: 'European & Global Hubs',
      archTitle: 'Current Platform Architecture',
      archSubtitle:
        'A modular 3D engine that seamlessly switches between bespoke twins, detailed Spanish airport layouts, and georeferenced international runways.',
      cards: [
        {
          title: '01. Three-Tier Multi-Airport 3D Engine',
          body: 'Combines the full architectural twin of Madrid-Barajas (LEMD: T4, T4S, T1-T2-T3, North & South towers, hangars, and access roads), a dedicated detailed builder for the Spanish airport network (Barcelona, Palma, Málaga, Alicante, Gran Canaria, Tenerife, Bilbao, Seville, Valencia, and more), and a georeferenced procedural 3D generator for major European and American hubs.',
        },
        {
          title: '02. 3D Fleet, Liveries & Live Kinematics',
          body: 'Automatic classification into six 3D aircraft families (widebody, narrowbody, regional, light aviation, helicopters, and ground vehicles) with airline liveries, smooth temporal interpolation, pitch and roll banking, 3D flight trails, and live route/registration/ICAO details.',
        },
        {
          title: '03. Dynamic Atmosphere & Live Per-Airport METAR',
          body: 'Three lighting modes (Day, Dusk, Night) with procedural sky dome, PBR materials, runway/apron night lighting, selectable graphics quality (Low, Medium, High), and live official METAR weather updates automatically synced to whichever airport you select.',
        },
        {
          title: '04. Dual Backend (Node/Express & PHP) with Open Fallback',
          body: 'Lightweight proxy available in both Node.js/Express and PHP for shared hosting, featuring telemetry caching, live route resolution via ADSBdb/HexDB, server-side OpenSky OAuth2 authentication, and automatic failover across open community ADS-B feeds.',
        },
      ],
      routingTitle: 'Direct Airport Access via Subdomain or URL',
      routingDesc:
        'Every airport in the catalog can be selected via the Continent → Country → Airport menu, searched by ICAO/IATA code, or opened directly via dedicated subdomains and URLs (such as mad.openradar3d.com, bcn.openradar3d.com, lhr.openradar3d.com, or ?airport=LEBL).',
      sourcesTitle: 'Free & Open Air Traffic Data Sources',
      sourcesSubtitle:
        'No paid commercial data feeds are required. Switch freely between open community ADS-B networks from the bottom toolbar or rely on automatic failover.',
      tableHeaders: {
        source: 'Source',
        access: 'Access Model',
        license: 'License / Terms',
        status: 'Server Status',
      },
      statusAvailable: 'Available',
      statusOpenSkyAuth: 'Authenticated',
      statusOpenSkyAnon: 'Anonymous mode (set key in .env)',
      sourceRows: {
        adsbLolAccess: 'Keyless REST JSON',
        adsbLolLicense: 'ODbL 1.0 (attribution required)',
        openSkyAccess: 'OAuth2 (Client ID + Secret) or anonymous',
        openSkyLicense: 'Academic, research & non-commercial use',
        adsbFiAccess: 'Open Data API v2 (max 1 req/s)',
        adsbFiLicense: 'Personal / non-commercial with attribution',
        airplanesLiveAccess: 'Community REST JSON v2',
        airplanesLiveLicense: 'Community & hobbyist non-commercial use',
      },
      selfHostTitle: 'OpenSky Setup & Self-Hosting',
      selfHostDesc:
        'Credentials are never asked for or stored in the browser. Configure environment variables on the server (.env for Node or api/config.php for PHP). On cloud datacenter IPs blocked by OpenSky, set OPENSKY_PROXY_URL or run locally.',
      selfHostFooter:
        'Distributed under the MIT License with LICENSE, DATA_LICENSE.md, README.md, CONTRIBUTING.md, and CODE_OF_CONDUCT.md included.',
    },
    about: {
      kicker: 'About OpenRadar3D · Transparency, Data & Licensing',
      title: 'Global Data Sources, ODbL 1.0 Compliance & Open Source',
      lead:
        'OpenRadar3D is MIT-licensed open-source software delivering live 3D air traffic visualization across dozens of airports in Spain, Europe, and the Americas, with full attribution to open ADS-B networks and cartography contributors.',
      odblTitle: 'ODbL 1.0 License Notice (adsb.lol & OpenStreetMap)',
      odblAdsbPrefix: 'Contains information from',
      odblAdsbMiddle: ', made available under the',
      odblOsmPrefix: 'Runway, taxiway, apron, terminal, and surrounding geometry across supported airports references data from',
      odblOsmSuffix: ', likewise available under the ODbL 1.0 license.',
      odblPoints: [
        {
          title: '1. Permanent Attribution',
          body: 'The live 3D Radar interface continuously displays the active airport, active ADS-B feed provider, and direct access to ODbL 1.0 terms.',
        },
        {
          title: '2. Produced Work vs. Database',
          body: 'The 3D viewport renders a real-time Produced Work. Application code is MIT-licensed; any redistributed or derivative database built from adsb.lol or OSM data remains under ODbL 1.0 (Share-Alike).',
        },
        {
          title: '3. No Added Restrictions',
          body: 'No technical or contractual restrictions are imposed that limit the rights granted by ODbL 1.0 over the underlying open datasets.',
        },
      ],
      registryTitle: 'Complete Data Sources Registry',
      tableHeaders: {
        provider: 'Provider',
        usage: 'Role in Application',
        license: 'License / Terms',
        links: 'Links',
      },
      webLink: 'Website',
      licenseLink: 'License',
      dataSources: [
        {
          name: 'adsb.lol',
          role: 'Live ADS-B telemetry across all supported airports (primary open feed)',
          license: 'ODbL 1.0 (Open Data Commons Open Database License)',
          url: 'https://www.adsb.lol/',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'The OpenSky Network',
          role: 'ADS-B state vectors via OAuth2 / REST API for any region',
          license: 'Academic, research & non-commercial use',
          url: 'https://opensky-network.org/',
          licenseUrl: 'https://opensky-network.org/about/terms-of-use',
        },
        {
          name: 'adsb.fi',
          role: 'Community Open Data API v2 with automatic failover',
          license: 'Personal / non-commercial with attribution',
          url: 'https://adsb.fi/',
          licenseUrl: 'https://opendata.adsb.fi/',
        },
        {
          name: 'airplanes.live',
          role: 'Unfiltered community ADS-B REST v2 fallback feed',
          license: 'Community & hobbyist non-commercial use',
          url: 'https://airplanes.live/',
          licenseUrl: 'https://airplanes.live/api-guide/',
        },
        {
          name: 'OpenStreetMap',
          role: 'Geospatial reference for runways, taxiways, terminals, and airport layouts',
          license: 'ODbL 1.0 (© OpenStreetMap contributors)',
          url: 'https://www.openstreetmap.org/copyright',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'ADSBdb & HexDB',
          role: 'Live ICAO/IATA route resolution, airline lookup, registrations, and aircraft models',
          license: 'Open community lookup APIs',
          url: 'https://www.adsbdb.com/',
          licenseUrl: 'https://hexdb.io/',
        },
        {
          name: 'NOAA Aviation Weather Center',
          role: 'Live official METAR weather bulletins for each selected airport',
          license: 'Public Domain (U.S. Government / NOAA)',
          url: 'https://aviationweather.gov/',
          licenseUrl: 'https://aviationweather.gov/data/api/',
        },
      ],
      mitTitle: 'Source Code License (MIT) & Tech Stack',
      mitFiles: 'Included files: LICENSE · DATA_LICENSE.md · CONTRIBUTING.md',
      mitBodyPrefix:
        'Original OpenRadar3D source code (multilingual React UI, 3D engines for Madrid-Barajas, Spanish and international airports, georeferenced catalog, and Node/Express & PHP backends) is published under the permissive',
      mitBodySuffix: ', allowing use, modification, and redistribution with copyright and license notices preserved.',
      ossStack: [
        { name: 'Three.js', license: 'MIT', purpose: 'WebGL 3D engine for airports, runways, and aircraft' },
        { name: 'React & React DOM', license: 'MIT', purpose: 'Interactive UI, radar HUD, and multi-language support' },
        { name: 'Express & PHP Backend', license: 'MIT', purpose: 'Multi-airport proxy, caching, OpenSky auth & bug reports' },
        { name: 'Tailwind CSS', license: 'MIT', purpose: 'Design system and responsive styling' },
        { name: 'Lucide Icons', license: 'ISC', purpose: 'Functional aviation and navigation iconography' },
        { name: 'Vite & TypeScript', license: 'MIT / Apache-2.0', purpose: 'Fast bundling and strict static typing' },
      ],
      privacyTitle: 'Privacy, Cookies & Advertising',
      privacyP1:
        'OpenRadar3D does not require user accounts or store personal profiles on its servers. Local preferences (language, graphics quality, lighting, or selected airport) stay strictly in your browser. Bug reports or messages sent to info@openradar3d.com are used solely to respond and fix reported issues.',
      privacyP2Prefix: 'This site uses',
      privacyP2Middle:
        'to help cover domain and hosting costs. Google and its advertising partners may use cookies or identifiers depending on your consent settings (GDPR/EU). Learn more in the',
      privacyP2Link: 'Google Privacy & Ads Policy',
      btnBackRadar: 'Back to 3D Radar',
      btnContact: 'Contact & Bug Reports',
    },
    contact: {
      kicker: 'Contact & Community · Open Source Project',
      title: 'Contact, Bug Reports & Contributions',
      lead:
        'To report a bug, suggest new airports or 3D scenery improvements, ask about ADS-B data sources, or discuss ODbL 1.0 attribution, reach out to info@openradar3d.com or submit the form below.',
      emailCardTitle: 'Official Project Email',
      emailCardDesc:
        'Direct inbox for bug reports, airport requests, open data licensing inquiries, and open-source collaboration.',
      copyEmail: 'Copy email',
      emailCopied: 'Email copied',
      quickBugCta: 'Open quick bug report form',
      contribTitle: 'How to Contribute',
      contribItems: [
        'Review CONTRIBUTING.md and CODE_OF_CONDUCT.md before opening a Pull Request.',
        'Run type checks and production build verification with npm run lint and npm run build.',
        'Keep all MIT license notices and ODbL 1.0 attributions in DATA_LICENSE.md intact.',
      ],
      docsLink: 'Read license and data sources documentation →',
      formTitle: 'Send a Message or Issue Report',
      formDesc:
        'Send directly to info@openradar3d.com, open it in your email app, or copy a formatted template for a GitHub issue.',
      topicLabel: 'Category',
      topics: {
        bug: 'Technical Issue / Bug',
        '3d': 'Airports or 3D Scenery Suggestion',
        sources: 'ADS-B Sources / OpenSky Network API',
        license: 'ODbL 1.0 Attribution or Open Source License',
      },
      nameLabel: 'Name or handle (optional)',
      namePlaceholder: 'Your name or GitHub handle',
      replyEmailLabel: 'Your email (optional, for replies)',
      replyEmailPlaceholder: 'you@example.com',
      messageLabel: 'Description',
      messagePlaceholder: 'Describe the bug, airport request, or question...',
      sendDirect: 'Send to info@openradar3d.com',
      sending: 'Sending...',
      openMailClient: 'Open in email app',
      copyIssue: 'Copy for GitHub Issue',
      copiedIssue: 'Template copied',
      validationMessage: 'Please enter at least 10 characters before sending.',
    },
    radar: {
      airportsBtn: 'Airports',
      aircraftCount: 'aircraft',
      airborne: 'airborne',
      onGround: 'on ground',
      windLabel: 'Wind',
      searchAirportPlaceholder: 'Search airport, country, ICAO or IATA...',
      continents: 'Continents',
      stepContinent: 'Step 1 · Continent',
      stepCountry: 'Step 2 · Country',
      stepAirport: 'Step 3 · Airport',
      noAirportMatch: 'No airports match',
      currentLabel: 'Active',
      countrySingular: 'country',
      countryPlural: 'countries',
      airportSingular: 'airport',
      airportPlural: 'airports',
      sceneFull3d: 'Full 3D',
      sceneDetailed3d: 'Detailed 3D',
      sceneOneRunway: '1 runway 3D',
      sceneManyRunways: 'runways 3D',
      flightsBtn: 'Flights',
      searchFlightPlaceholder: 'Search callsign, airline, registration or type...',
      filterAll: 'All',
      filterAir: 'Airborne',
      filterGround: 'Ground',
      noFlightsMatch: 'No aircraft match the current filter.',
      groundWord: 'Ground',
      showControls: 'Show controls (H)',
      hideControls: 'Hide controls (H)',
      showAirportCard: 'Show airport',
      hideAirportCard: 'Hide airport card',
      showPanel: 'Controls',
      hidePanelLeft: 'Hide panel to left',
      navHint: 'Left drag: pan · Right drag: rotate 3D · Scroll: zoom',
      lighting: { live: 'Real-time', day: 'Day', dusk: 'Dusk', night: 'Night' },
      weatherConditions: {
        clear: 'Sunny',
        clearNight: 'Clear',
        'partly-cloudy': 'Partly cloudy',
        cloudy: 'Cloudy',
        fog: 'Fog',
        drizzle: 'Drizzle',
        rain: 'Rain',
        'heavy-rain': 'Heavy rain',
        storm: 'Thunderstorm',
        snow: 'Snow',
      },
      visibilityLabel: 'Vis.',
      quality: { low: 'Low', medium: 'Med', high: 'High' },
      trails: 'Trails',
      labels: 'Labels',
      sourceAuto: 'Source: Auto',
      sourceOpenSkyActive: '(API Active)',
      sourceOpenSkyAnon: '(Anonymous)',
      flightRoute: 'Flight Route',
      onApronRunway: 'On apron / runway',
      inFlight: 'Airborne',
      loadingRoute: 'Fetching live origin & destination...',
      routeUnavailable: 'Route not published for this flight',
      routeStaleFiltered: 'Live route unconfirmed for current position (stale database entry filtered)',
      alphanumericAtcNote: 'Alphanumeric ATC callsign (commercial IATA flight number is not broadcast over open ADS-B)',
      aircraftSection: 'Aircraft',
      modelUnreported: 'Unreported model',
      callsignAtc: 'ATC Callsign',
      registration: 'Registration',
      ownerOperator: 'Owner / Operator',
      altitudeLabel: 'Altitude MSL / AGL',
      surfaceWord: 'Surface',
      aboveRunway: 'm above runway',
      groundSpeed: 'Ground Speed (GS)',
      headingRoll: 'Heading & Roll',
      verticalSpeed: 'Vertical Rate',
      windOat: 'Aloft Wind / OAT',
      distanceTo: 'Distance to',
      bearingWord: 'Bearing',
      coordinates: 'Coordinates',
      routeDataSource: 'Route & aircraft data',
      followingFlight: 'Following flight',
      followCamera: 'Follow camera',
      centerBtn: 'Center',
      tempFetchError: 'Temporary error fetching live positions.',
    },
  },

  pt: {
    nav: {
      radar: 'Radar 3D',
      project: 'Projeto',
      about: 'Sobre',
      contact: 'Contato',
      reportBug: 'Reportar bug',
      reportBugAria: 'Reportar um bug para info@openradar3d.com',
      openMenu: 'Abrir menu',
      closeMenu: 'Fechar menu',
      languageLabel: 'Selecionar idioma',
      brandTitle: 'OpenRadar3D (versão Beta em desenvolvimento)',
    },
    bugModal: {
      title: 'Reportar um bug',
      subtitlePrefix: 'Os relatórios chegam diretamente em',
      closeAria: 'Fechar formulário de relato de bug',
      areaLabel: 'Área do problema',
      areas: {
        '3d-scene': 'Cenário 3D, pistas ou edifícios',
        'traffic-data': 'Tráfego aéreo, aeronaves ou rotas',
        'ui-controls': 'Interface, controles ou câmera',
        performance: 'Desempenho, WebGL ou carregamento',
        other: 'Outro erro ou incidente',
      },
      summaryLabel: 'Resumo curto',
      summaryPlaceholder: 'Ex.: Aeronave fora da pista ou falha na câmera',
      descriptionLabel: 'O que aconteceu e como reproduzir',
      descriptionPlaceholder: 'Descreva o que estava fazendo, o resultado esperado e o que ocorreu...',
      replyEmailLabel: 'Seu e-mail (opcional, para resposta)',
      replyEmailPlaceholder: 'voce@exemplo.com',
      includeContextPrefix: 'Incluir contexto técnico (',
      includeContextSuffix: ') para agilizar o diagnóstico.',
      sourceWord: 'fonte',
      qualityWord: 'qualidade',
      openEmailClient: 'Abrir no meu e-mail',
      openEmailWithAddress: 'Abrir no meu e-mail (info@openradar3d.com)',
      copy: 'Copiar',
      copied: 'Copiado',
      submit: 'Enviar relatório',
      submitting: 'Enviando...',
      validationSummary: 'Escreva um resumo curto do erro (mínimo de 3 caracteres).',
      validationDescription: 'Adicione uma descrição mais detalhada (mínimo de 10 caracteres).',
      fallbackConnection: 'Não foi possível conectar ao servidor de envio. Use «Abrir no meu e-mail» para enviar para info@openradar3d.com.',
      pageLabels: {
        radar: 'Radar 3D',
        project: 'Projeto',
        about: 'Sobre / Fontes',
        contact: 'Contato',
      },
    },
    project: {
      kickerOpenSource: 'Código aberto · Licença MIT',
      kickerNetwork: 'Rede multi-aeroporto 3D em tempo real',
      kickerStack: 'Three.js + React + Express / PHP',
      heroTitle: 'OpenRadar3D: gêmeo digital 3D multi-aeroporto e radar aéreo aberto',
      heroLead:
        'OpenRadar3D (openradar3d.com) é uma aplicação web de código aberto para acompanhar tráfego aéreo e operações em solo em 3D em tempo real. Nascido a partir do gêmeo digital de Madrid-Barajas (LEMD), o projeto evoluiu para uma rede com dezenas de aeroportos espanhóis, grandes hubs europeus e destinos internacionais, usando exclusivamente fontes ADS-B comunitárias e gratuitas.',
      ctaRadar: 'Explorar Radar 3D',
      ctaAbout: 'Ver fontes e licença ODbL 1.0',
      statsAirports: 'Aeroportos 3D ativos',
      statsCountries: 'Países cobertos',
      statsSpanish3d: 'Cenários detalhados na Espanha',
      statsGlobal3d: 'Hubs europeus e internacionais',
      archTitle: 'Arquitetura atual do projeto',
      archSubtitle:
        'Motor modular capaz de alternar instantaneamente entre gêmeos sob medida, aeroportos detalhados da rede espanhola e geração georreferenciada de pistas internacionais.',
      cards: [
        {
          title: '01. Motor 3D multi-aeroporto em três níveis',
          body: 'Reúne o gêmeo arquitetônico completo de Madrid-Barajas (LEMD: T4, T4S, T1-T2-T3, torres Norte e Sul, hangares e vias), um construtor detalhado para a rede de aeroportos espanhóis (Barcelona, Palma, Málaga, Alicante, Gran Canaria, Tenerife, Bilbao, Sevilha, Valência e outros) e um gerador 3D georreferenciado para grandes hubs da Europa e América.',
        },
        {
          title: '02. Frota 3D, pinturas e cinemática ao vivo',
          body: 'Classificação automática em seis famílias de aeronaves 3D (widebody, narrowbody, regional, aviação leve, helicópteros e veículos de solo) com pinturas de companhias aéreas, interpolação suave de inclinação e atitude, rastros 3D e painel com rota origem-destino, matrícula e modelo ICAO.',
        },
        {
          title: '03. Atmosfera dinâmica e METAR oficial por aeroporto',
          body: 'Três modos de iluminação (Dia, Crepúsculo e Noite) com domo solar procedural, iluminação PBR, balizamento noturno de pistas e torres, níveis de qualidade gráfica (Baixo, Médio, Alto) e leitura automática do boletim meteorológico METAR ao vivo do aeroporto selecionado.',
        },
        {
          title: '04. Backend duplo (Node/Express e PHP) com fallback aberto',
          body: 'Proxy leve disponível em Node.js/Express e PHP para hospedagem compartilhada, com cache de telemetria, resolução de rotas via ADSBdb/HexDB, OAuth2 seguro para OpenSky Network e alternância automática entre redes ADS-B abertas.',
        },
      ],
      routingTitle: 'Acesso direto por subdomínio ou URL do aeroporto',
      routingDesc:
        'Qualquer aeroporto do catálogo pode ser selecionado no menu Continente → País → Aeroporto, buscado por código ICAO/IATA ou aberto diretamente por subdomínio ou parâmetro (como mad.openradar3d.com, bcn.openradar3d.com, lis.openradar3d.com ou ?airport=LPPT).',
      sourcesTitle: 'Fontes de tráfego aéreo gratuitas e abertas',
      sourcesSubtitle:
        'Sem dependência de provedores comerciais pagos. Alterne entre redes ADS-B comunitárias na barra inferior ou deixe o fallback automático ativo.',
      tableHeaders: {
        source: 'Fonte',
        access: 'Modelo de acesso',
        license: 'Licença / Termos',
        status: 'Status no servidor',
      },
      statusAvailable: 'Disponível',
      statusOpenSkyAuth: 'Autenticada',
      statusOpenSkyAnon: 'Modo anônimo (configure .env)',
      sourceRows: {
        adsbLolAccess: 'REST JSON sem chave',
        adsbLolLicense: 'ODbL 1.0 (atribuição obrigatória)',
        openSkyAccess: 'OAuth2 (Client ID + Secret) ou anônimo',
        openSkyLicense: 'Uso acadêmico, pesquisa e não comercial',
        adsbFiAccess: 'Open Data API v2 (máx. 1 req/s)',
        adsbFiLicense: 'Uso pessoal / não comercial com atribuição',
        airplanesLiveAccess: 'REST JSON v2 comunitária',
        airplanesLiveLicense: 'Uso comunitário e amador não comercial',
      },
      selfHostTitle: 'Configuração do OpenSky e hospedagem própria',
      selfHostDesc:
        'As credenciais nunca são solicitadas nem salvas no navegador. Defina as variáveis de ambiente no servidor (.env em Node ou api/config.php em PHP). Em provedores cloud bloqueados pelo OpenSky, use OPENSKY_PROXY_URL ou execute localmente.',
      selfHostFooter:
        'Código-fonte sob licença MIT incluindo LICENSE, DATA_LICENSE.md, README.md, CONTRIBUTING.md e CODE_OF_CONDUCT.md.',
    },
    about: {
      kicker: 'Sobre o OpenRadar3D · Transparência, dados e licenças',
      title: 'Fontes de dados globais, licença ODbL 1.0 e software livre',
      lead:
        'O OpenRadar3D é software de código aberto sob licença MIT para visualização 3D ao vivo de dezenas de aeroportos na Espanha, Europa e América, cumprindo integralmente as atribuições das redes ADS-B comunitárias e da cartografia aberta.',
      odblTitle: 'Aviso de licença ODbL 1.0 (adsb.lol e OpenStreetMap)',
      odblAdsbPrefix: 'Contém informações de',
      odblAdsbMiddle: ', disponibilizadas sob a licença',
      odblOsmPrefix: 'A geometria de pistas, táxis, pátios, terminais e entornos dos aeroportos suportados utiliza como referência dados de',
      odblOsmSuffix: ', igualmente disponíveis sob licença ODbL 1.0.',
      odblPoints: [
        {
          title: '1. Atribuição sempre visível',
          body: 'A interface do Radar 3D exibe continuamente o aeroporto ativo, o provedor ADS-B utilizado e o acesso direto à licença ODbL 1.0.',
        },
        {
          title: '2. Obra Produzida vs. Base de Dados',
          body: 'O visualizador 3D gera uma Obra Produzida em tempo real. O código é licenciado sob MIT; qualquer redistribuição de base de dados derivada de adsb.lol ou OSM mantém a licença ODbL 1.0 (Share-Alike).',
        },
        {
          title: '3. Sem restrições adicionais',
          body: 'Não são aplicadas restrições técnicas ou contratuais que limitem os direitos concedidos pela ODbL 1.0 sobre os dados originais.',
        },
      ],
      registryTitle: 'Registro completo de fontes de dados',
      tableHeaders: {
        provider: 'Provedor',
        usage: 'Uso na aplicação',
        license: 'Licença / Termos',
        links: 'Links',
      },
      webLink: 'Site',
      licenseLink: 'Licença',
      dataSources: [
        {
          name: 'adsb.lol',
          role: 'Telemetria ADS-B ao vivo para todos os aeroportos (fonte aberta principal)',
          license: 'ODbL 1.0 (Open Data Commons Open Database License)',
          url: 'https://www.adsb.lol/',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'The OpenSky Network',
          role: 'Vetores de estado ADS-B via OAuth2 / API REST para qualquer região',
          license: 'Uso acadêmico, pesquisa e não comercial',
          url: 'https://opensky-network.org/',
          licenseUrl: 'https://opensky-network.org/about/terms-of-use',
        },
        {
          name: 'adsb.fi',
          role: 'Rede comunitária Open Data API v2 com alternância automática',
          license: 'Uso pessoal / não comercial com atribuição',
          url: 'https://adsb.fi/',
          licenseUrl: 'https://opendata.adsb.fi/',
        },
        {
          name: 'airplanes.live',
          role: 'Feed comunitário ADS-B REST v2 sem filtros como reserva ao vivo',
          license: 'Uso comunitário e amador não comercial',
          url: 'https://airplanes.live/',
          licenseUrl: 'https://airplanes.live/api-guide/',
        },
        {
          name: 'OpenStreetMap',
          role: 'Referência geoespacial de pistas, táxis, terminais e entornos dos aeroportos 3D',
          license: 'ODbL 1.0 (© OpenStreetMap contributors)',
          url: 'https://www.openstreetmap.org/copyright',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'ADSBdb & HexDB',
          role: 'Resolução ao vivo de rotas ICAO/IATA, companhias, matrículas e modelos',
          license: 'APIs abertas comunitárias',
          url: 'https://www.adsbdb.com/',
          licenseUrl: 'https://hexdb.io/',
        },
        {
          name: 'NOAA Aviation Weather Center',
          role: 'Boletim meteorológico METAR ao vivo para cada aeroporto selecionado',
          license: 'Domínio público (Governo dos EUA / NOAA)',
          url: 'https://aviationweather.gov/',
          licenseUrl: 'https://aviationweather.gov/data/api/',
        },
      ],
      mitTitle: 'Licença do código-fonte (MIT) e stack tecnológico',
      mitFiles: 'Arquivos incluídos: LICENSE · DATA_LICENSE.md · CONTRIBUTING.md',
      mitBodyPrefix:
        'O código-fonte original do OpenRadar3D (interface React multilíngue, motores 3D para Madrid-Barajas, aeroportos espanhóis e internacionais, catálogo georreferenciado e backends Node/Express e PHP) é publicado sob a licença permissiva',
      mitBodySuffix: ', permitindo uso, cópia, modificação e distribuição mantendo os avisos de copyright e licença.',
      ossStack: [
        { name: 'Three.js', license: 'MIT', purpose: 'Motor WebGL 3D de aeroportos, pistas e aeronaves' },
        { name: 'React & React DOM', license: 'MIT', purpose: 'Interface reativa, HUD radar e suporte multilíngue' },
        { name: 'Express & PHP Backend', license: 'MIT', purpose: 'Proxy multi-aeroporto, cache, OpenSky e relatos de bugs' },
        { name: 'Tailwind CSS', license: 'MIT', purpose: 'Sistema visual e layout responsivo' },
        { name: 'Lucide Icons', license: 'ISC', purpose: 'Iconografia funcional de controles e navegação' },
        { name: 'Vite & TypeScript', license: 'MIT / Apache-2.0', purpose: 'Build rápido e tipagem estática' },
      ],
      privacyTitle: 'Privacidade, cookies e publicidade',
      privacyP1:
        'O OpenRadar3D não exige cadastro nem armazena perfis pessoais nos servidores. Preferências locais (idioma, qualidade gráfica, iluminação ou aeroporto selecionado) ficam apenas no seu navegador. Relatos de bugs enviados para info@openradar3d.com são usados apenas para atendimento e correções.',
      privacyP2Prefix: 'Este site utiliza',
      privacyP2Middle:
        'para ajudar a cobrir custos de domínio e hospedagem. O Google e parceiros podem usar cookies conforme seu consentimento prévio (RGPD/UE). Consulte mais detalhes na',
      privacyP2Link: 'Política de privacidade e anúncios do Google',
      btnBackRadar: 'Voltar ao Radar 3D',
      btnContact: 'Contato e relatórios',
    },
    contact: {
      kicker: 'Contato e comunidade · Projeto Open Source',
      title: 'Contato, relato de bugs e contribuições',
      lead:
        'Para reportar erros, sugerir novos aeroportos ou melhorias nos cenários 3D, tirar dúvidas sobre fontes ADS-B ou tratar de atribuição ODbL 1.0, escreva para info@openradar3d.com ou use o formulário abaixo.',
      emailCardTitle: 'E-mail oficial do projeto',
      emailCardDesc:
        'Canal direto para relatos de bugs, sugestões de aeroportos, licenciamento de dados abertos e colaborações.',
      copyEmail: 'Copiar e-mail',
      emailCopied: 'E-mail copiado',
      quickBugCta: 'Abrir formulário rápido de bugs',
      contribTitle: 'Como contribuir em código aberto',
      contribItems: [
        'Leia CONTRIBUTING.md e CODE_OF_CONDUCT.md antes de abrir um Pull Request.',
        'Valide tipos e compilação com npm run lint e npm run build.',
        'Mantenha intactos os avisos da licença MIT e as atribuições ODbL 1.0 em DATA_LICENSE.md.',
      ],
      docsLink: 'Consultar documentação de licenças e fontes →',
      formTitle: 'Enviar mensagem ou relato de problema',
      formDesc:
        'Envie diretamente para info@openradar3d.com, abra no seu cliente de e-mail ou copie formatado para uma issue no GitHub.',
      topicLabel: 'Categoria',
      topics: {
        bug: 'Problema técnico / Bug',
        '3d': 'Sugestão de aeroportos ou cenários 3D',
        sources: 'Fontes ADS-B / API OpenSky Network',
        license: 'Atribuição ODbL 1.0 ou licença Open Source',
      },
      nameLabel: 'Nome ou usuário (opcional)',
      namePlaceholder: 'Seu nome ou usuário do GitHub',
      replyEmailLabel: 'Seu e-mail (opcional, para resposta)',
      replyEmailPlaceholder: 'voce@exemplo.com',
      messageLabel: 'Descrição',
      messagePlaceholder: 'Descreva o bug encontrado, o aeroporto sugerido ou sua dúvida...',
      sendDirect: 'Enviar para info@openradar3d.com',
      sending: 'Enviando...',
      openMailClient: 'Abrir no meu e-mail',
      copyIssue: 'Copiar para GitHub Issue',
      copiedIssue: 'Modelo copiado',
      validationMessage: 'Escreva uma mensagem com pelo menos 10 caracteres antes de enviar.',
    },
    radar: {
      airportsBtn: 'Aeroportos',
      aircraftCount: 'aeronaves',
      airborne: 'em voo',
      onGround: 'em solo',
      windLabel: 'Vento',
      searchAirportPlaceholder: 'Buscar aeroporto, país, ICAO ou IATA...',
      continents: 'Continentes',
      stepContinent: 'Passo 1 · Continente',
      stepCountry: 'Passo 2 · País',
      stepAirport: 'Passo 3 · Aeroporto',
      noAirportMatch: 'Nenhum aeroporto encontrado para',
      currentLabel: 'Atual',
      countrySingular: 'país',
      countryPlural: 'países',
      airportSingular: 'aeroporto',
      airportPlural: 'aeroportos',
      sceneFull3d: '3D completo',
      sceneDetailed3d: '3D detalhado',
      sceneOneRunway: '1 pista 3D',
      sceneManyRunways: 'pistas 3D',
      flightsBtn: 'Voos',
      searchFlightPlaceholder: 'Buscar indicativo, companhia, matrícula ou modelo...',
      filterAll: 'Todos',
      filterAir: 'Em voo',
      filterGround: 'Solo',
      noFlightsMatch: 'Nenhuma aeronave corresponde ao filtro atual.',
      groundWord: 'Solo',
      showControls: 'Mostrar controles (H)',
      hideControls: 'Ocultar controles (H)',
      showAirportCard: 'Mostrar aeroporto',
      hideAirportCard: 'Ocultar cartão do aeroporto',
      showPanel: 'Controles',
      hidePanelLeft: 'Ocultar painel à esquerda',
      navHint: 'Arrastar esq.: mover · Botão dir.: girar 3D · Roda: zoom',
      lighting: { live: 'Tempo real', day: 'Dia', dusk: 'Ocaso', night: 'Noite' },
      weatherConditions: {
        clear: 'Ensolarado',
        clearNight: 'Céu limpo',
        'partly-cloudy': 'Parcialmente nublado',
        cloudy: 'Nublado',
        fog: 'Nevoeiro',
        drizzle: 'Chuvisco',
        rain: 'Chuva',
        'heavy-rain': 'Chuva forte',
        storm: 'Trovoada',
        snow: 'Neve',
      },
      visibilityLabel: 'Vis.',
      quality: { low: 'Baixo', medium: 'Médio', high: 'Alto' },
      trails: 'Rastros',
      labels: 'Etiquetas',
      sourceAuto: 'Fonte: Automática',
      sourceOpenSkyActive: '(API Ativa)',
      sourceOpenSkyAnon: '(Anônima)',
      flightRoute: 'Rota do voo',
      onApronRunway: 'No pátio / pista',
      inFlight: 'Em voo',
      loadingRoute: 'Consultando origem e destino ao vivo...',
      routeUnavailable: 'Rota não publicada para este voo',
      routeStaleFiltered: 'Rota ao vivo não confirmada para a posição atual (registo desatualizado filtrado)',
      alphanumericAtcNote: 'Indicativo ATC alfanumérico (o n.º comercial IATA não é transmitido via ADS-B aberto)',
      aircraftSection: 'Aeronave',
      modelUnreported: 'Modelo não informado',
      callsignAtc: 'Indicativo ATC',
      registration: 'Matrícula',
      ownerOperator: 'Proprietário / Operador',
      altitudeLabel: 'Altitude MSL / AGL',
      surfaceWord: 'Superfície',
      aboveRunway: 'm sobre a pista',
      groundSpeed: 'Velocidade solo (GS)',
      headingRoll: 'Proa e inclinação',
      verticalSpeed: 'Razão vertical',
      windOat: 'Vento em voo / OAT',
      distanceTo: 'Distância até',
      bearingWord: 'Azimute',
      coordinates: 'Coordenadas',
      routeDataSource: 'Dados de rota e aeronave',
      followingFlight: 'Seguindo voo',
      followCamera: 'Seguir câmera',
      centerBtn: 'Centralizar',
      tempFetchError: 'Erro temporário ao consultar posições ao vivo.',
    },
  },

  fr: {
    nav: {
      radar: 'Radar 3D',
      project: 'Projet',
      about: 'À propos',
      contact: 'Contact',
      reportBug: 'Signaler un bug',
      reportBugAria: 'Signaler un bug à info@openradar3d.com',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
      languageLabel: 'Choisir la langue',
      brandTitle: 'OpenRadar3D (version Bêta en développement)',
    },
    bugModal: {
      title: 'Signaler un bug',
      subtitlePrefix: 'Les rapports sont envoyés directement à',
      closeAria: 'Fermer le formulaire de signalement',
      areaLabel: 'Domaine concerné',
      areas: {
        '3d-scene': 'Scène 3D, pistes ou bâtiments',
        'traffic-data': 'Trafic aérien, appareils ou routes',
        'ui-controls': 'Interface, contrôles ou caméra',
        performance: 'Performances, WebGL ou chargement',
        other: 'Autre erreur ou anomalie',
      },
      summaryLabel: 'Résumé court',
      summaryPlaceholder: 'Ex. : Avion hors piste ou problème de caméra',
      descriptionLabel: 'Ce qui s’est passé et comment le reproduire',
      descriptionPlaceholder: 'Décrivez votre action, le résultat attendu et le problème observé...',
      replyEmailLabel: 'Votre e-mail (facultatif, pour vous répondre)',
      replyEmailPlaceholder: 'vous@exemple.com',
      includeContextPrefix: 'Inclure le contexte technique (',
      includeContextSuffix: ') pour faciliter le diagnostic.',
      sourceWord: 'source',
      qualityWord: 'qualité',
      openEmailClient: 'Ouvrir mon e-mail',
      openEmailWithAddress: 'Ouvrir mon e-mail (info@openradar3d.com)',
      copy: 'Copier',
      copied: 'Copié',
      submit: 'Envoyer le rapport',
      submitting: 'Envoi...',
      validationSummary: 'Veuillez indiquer un résumé d’au moins 3 caractères.',
      validationDescription: 'Veuillez décrire le problème avec au moins 10 caractères.',
      fallbackConnection: 'Impossible de joindre le serveur d’envoi. Utilisez « Ouvrir mon e-mail » pour écrire à info@openradar3d.com.',
      pageLabels: {
        radar: 'Radar 3D',
        project: 'Projet',
        about: 'À propos / Sources',
        contact: 'Contact',
      },
    },
    project: {
      kickerOpenSource: 'Open Source · Licence MIT',
      kickerNetwork: 'Réseau multi-aéroports 3D en temps réel',
      kickerStack: 'Three.js + React + Express / PHP',
      heroTitle: 'OpenRadar3D : jumeau numérique 3D multi-aéroports et radar aérien libre',
      heroLead:
        'OpenRadar3D (openradar3d.com) est une application web open source permettant d’observer le trafic aérien et les opérations au sol en 3D en temps réel. Né du jumeau numérique détaillé de Madrid-Barajas (LEMD), le projet couvre aujourd’hui les aéroports espagnols, les grands hubs européens et des plateformes internationales grâce à des flux ADS-B communautaires gratuits.',
      ctaRadar: 'Ouvrir le Radar 3D',
      ctaAbout: 'Voir sources et licence ODbL 1.0',
      statsAirports: 'Aéroports 3D actifs',
      statsCountries: 'Pays couverts',
      statsSpanish3d: 'Scènes détaillées en Espagne',
      statsGlobal3d: 'Hubs européens et mondiaux',
      archTitle: 'Architecture actuelle de la plateforme',
      archSubtitle:
        'Un moteur 3D modulaire capable de basculer instantanément entre jumeaux sur mesure, aéroports espagnols détaillés et pistes internationales géoréférencées.',
      cards: [
        {
          title: '01. Moteur 3D multi-aéroports à trois niveaux',
          body: 'Associe le jumeau architectural complet de Madrid-Barajas (LEMD : T4, T4S, T1-T2-T3, tours Nord et Sud, hangars et voirie), un générateur détaillé dédié au réseau espagnol (Barcelone, Palma, Malaga, Alicante, Grande Canarie, Tenerife, Bilbao, Séville, Valence…) et un moteur procédural géoréférencé pour les grands hubs d’Europe et d’Amérique.',
        },
        {
          title: '02. Flotte 3D, livrées et cinématique en direct',
          body: 'Classification automatique en six familles d’appareils 3D (gros-porteur, monocouloir, régional, aviation légère, hélicoptères et véhicules au sol) avec livrées de compagnies, interpolation fluide de tangage et roulis, traînées 3D et fiche vol complète.',
        },
        {
          title: '03. Atmosphère dynamique et METAR par aéroport',
          body: 'Trois ambiances lumineuses (Jour, Crépuscule, Nuit) avec ciel procédural, matériaux PBR, balisage nocturne des pistes et tours, réglage de qualité graphique (Bas, Moyen, Élevé) et lecture en direct du bulletin METAR de l’aéroport actif.',
        },
        {
          title: '04. Double backend (Node/Express et PHP) avec bascule ouverte',
          body: 'Proxy léger disponible en Node.js/Express et en PHP pour hébergement mutualisé, avec mise en cache, résolution des routes via ADSBdb/HexDB, authentification OAuth2 OpenSky côté serveur et bascule automatique entre sources ADS-B ouvertes.',
        },
      ],
      routingTitle: 'Accès direct par sous-domaine ou URL d’aéroport',
      routingDesc:
        'Chaque aéroport du catalogue est accessible via le sélecteur Continent → Pays → Aéroport, la recherche OACI/IATA ou directement par sous-domaine ou paramètre (ex. mad.openradar3d.com, cdg.openradar3d.com, lhr.openradar3d.com ou ?airport=LFPG).',
      sourcesTitle: 'Sources de trafic aérien gratuites et ouvertes',
      sourcesSubtitle:
        'Aucune source commerciale payante. Sélectionnez librement le réseau ADS-B ouvert depuis la barre inférieure ou laissez la bascule automatique opérer.',
      tableHeaders: {
        source: 'Source',
        access: 'Modèle d’accès',
        license: 'Licence / Conditions',
        status: 'État sur ce serveur',
      },
      statusAvailable: 'Disponible',
      statusOpenSkyAuth: 'Authentifiée',
      statusOpenSkyAnon: 'Mode anonyme (clé dans .env)',
      sourceRows: {
        adsbLolAccess: 'REST JSON sans clé',
        adsbLolLicense: 'ODbL 1.0 (attribution obligatoire)',
        openSkyAccess: 'OAuth2 (Client ID + Secret) ou anonyme',
        openSkyLicense: 'Usage académique, recherche et non commercial',
        adsbFiAccess: 'Open Data API v2 (max 1 req/s)',
        adsbFiLicense: 'Usage personnel / non commercial avec attribution',
        airplanesLiveAccess: 'REST JSON v2 communautaire',
        airplanesLiveLicense: 'Usage communautaire et amateur non commercial',
      },
      selfHostTitle: 'Configuration OpenSky et auto-hébergement',
      selfHostDesc:
        'Les identifiants ne sont jamais demandés ni stockés dans le navigateur. Définissez les variables d’environnement sur le serveur (.env sous Node ou api/config.php sous PHP). En cas de blocage cloud par OpenSky, utilisez OPENSKY_PROXY_URL ou lancez le projet en local.',
      selfHostFooter:
        'Distribué sous licence MIT avec LICENSE, DATA_LICENSE.md, README.md, CONTRIBUTING.md et CODE_OF_CONDUCT.md.',
    },
    about: {
      kicker: 'À propos d’OpenRadar3D · Transparence, données et licences',
      title: 'Sources de données mondiales, licence ODbL 1.0 et logiciel libre',
      lead:
        'OpenRadar3D est un logiciel open source sous licence MIT offrant une visualisation 3D en temps réel sur des dizaines d’aéroports en Espagne, en Europe et en Amérique, dans le respect explicite des licences ADS-B communautaires et cartographiques.',
      odblTitle: 'Mention de licence ODbL 1.0 (adsb.lol et OpenStreetMap)',
      odblAdsbPrefix: 'Contient des informations issues de',
      odblAdsbMiddle: ', mises à disposition sous licence',
      odblOsmPrefix: 'La géométrie des pistes, voies de circulation, parkings et terminaux des aéroports pris en charge s’appuie sur les données de',
      odblOsmSuffix: ', également publiées sous licence ODbL 1.0.',
      odblPoints: [
        {
          title: '1. Attribution visible en permanence',
          body: 'L’interface du Radar 3D affiche en continu l’aéroport actif, le fournisseur ADS-B utilisé et l’accès direct aux conditions ODbL 1.0.',
        },
        {
          title: '2. Œuvre produite vs Base de données',
          body: 'Le rendu 3D constitue une Œuvre produite en temps réel. Le code est sous licence MIT ; toute base dérivée d’adsb.lol ou d’OSM reste sous ODbL 1.0 (Partage à l’identique).',
        },
        {
          title: '3. Aucune restriction ajoutée',
          body: 'Aucune mesure technique ou contractuelle ne restreint les droits accordés par l’ODbL 1.0 sur les données d’origine.',
        },
      ],
      registryTitle: 'Registre complet des sources de données',
      tableHeaders: {
        provider: 'Fournisseur',
        usage: 'Rôle dans l’application',
        license: 'Licence / Conditions',
        links: 'Liens',
      },
      webLink: 'Site',
      licenseLink: 'Licence',
      dataSources: [
        {
          name: 'adsb.lol',
          role: 'Télémétrie ADS-B en direct pour tous les aéroports (source ouverte principale)',
          license: 'ODbL 1.0 (Open Data Commons Open Database License)',
          url: 'https://www.adsb.lol/',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'The OpenSky Network',
          role: 'Vecteurs d’état ADS-B via OAuth2 / API REST sur toute région',
          license: 'Usage académique, recherche et non commercial',
          url: 'https://opensky-network.org/',
          licenseUrl: 'https://opensky-network.org/about/terms-of-use',
        },
        {
          name: 'adsb.fi',
          role: 'Réseau communautaire Open Data API v2 avec bascule automatique',
          license: 'Usage personnel / non commercial avec attribution',
          url: 'https://adsb.fi/',
          licenseUrl: 'https://opendata.adsb.fi/',
        },
        {
          name: 'airplanes.live',
          role: 'Flux communautaire ADS-B REST v2 sans filtre de secours',
          license: 'Usage communautaire et amateur non commercial',
          url: 'https://airplanes.live/',
          licenseUrl: 'https://airplanes.live/api-guide/',
        },
        {
          name: 'OpenStreetMap',
          role: 'Référence géospatiale des pistes, taxiways, terminaux et alentours 3D',
          license: 'ODbL 1.0 (© OpenStreetMap contributors)',
          url: 'https://www.openstreetmap.org/copyright',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'ADSBdb & HexDB',
          role: 'Résolution en direct des routes OACI/IATA, immatriculations et modèles d’avions',
          license: 'APIs communautaires ouvertes',
          url: 'https://www.adsbdb.com/',
          licenseUrl: 'https://hexdb.io/',
        },
        {
          name: 'NOAA Aviation Weather Center',
          role: 'Bulletin météorologique METAR en direct pour chaque aéroport sélectionné',
          license: 'Domaine public (Gouvernement américain / NOAA)',
          url: 'https://aviationweather.gov/',
          licenseUrl: 'https://aviationweather.gov/data/api/',
        },
      ],
      mitTitle: 'Licence du code source (MIT) et technologies',
      mitFiles: 'Fichiers inclus : LICENSE · DATA_LICENSE.md · CONTRIBUTING.md',
      mitBodyPrefix:
        'Le code source original d’OpenRadar3D (interface React multilingue, moteurs 3D pour Madrid-Barajas, les aéroports espagnols et internationaux, catalogue géoréférencé et backends Node/Express et PHP) est publié sous licence permissive',
      mitBodySuffix: ', autorisant son usage, sa modification et sa redistribution avec mention de copyright.',
      ossStack: [
        { name: 'Three.js', license: 'MIT', purpose: 'Moteur WebGL 3D des aéroports, pistes et appareils' },
        { name: 'React & React DOM', license: 'MIT', purpose: 'Interface interactive, HUD radar et multilingue' },
        { name: 'Express & PHP Backend', license: 'MIT', purpose: 'Proxy multi-aéroports, cache, OpenSky et signalements' },
        { name: 'Tailwind CSS', license: 'MIT', purpose: 'Système de design et mise en page adaptative' },
        { name: 'Lucide Icons', license: 'ISC', purpose: 'Iconographie fonctionnelle des contrôles' },
        { name: 'Vite & TypeScript', license: 'MIT / Apache-2.0', purpose: 'Compilation rapide et typage statique strict' },
      ],
      privacyTitle: 'Confidentialité, cookies et publicité',
      privacyP1:
        'OpenRadar3D ne demande aucun compte utilisateur et ne stocke pas de profil personnel. Les préférences locales (langue, qualité graphique, éclairage ou aéroport actif) restent uniquement dans votre navigateur. Les signalements envoyés à info@openradar3d.com servent uniquement au suivi des demandes.',
      privacyP2Prefix: 'Ce site utilise',
      privacyP2Middle:
        'pour contribuer au financement du domaine et de l’hébergement. Google et ses partenaires peuvent utiliser des cookies selon votre consentement (RGPD/UE). Consultez la',
      privacyP2Link: 'Politique de confidentialité et publicité de Google',
      btnBackRadar: 'Retour au Radar 3D',
      btnContact: 'Contact et signalements',
    },
    contact: {
      kicker: 'Contact et communauté · Projet Open Source',
      title: 'Contact, signalement de bugs et contributions',
      lead:
        'Pour signaler un bug, proposer de nouveaux aéroports ou améliorations 3D, poser une question sur les flux ADS-B ou l’attribution ODbL 1.0, écrivez à info@openradar3d.com ou utilisez le formulaire ci-dessous.',
      emailCardTitle: 'E-mail officiel du projet',
      emailCardDesc:
        'Boîte directe pour les signalements de bugs, demandes d’aéroports, questions de licence et contributions open source.',
      copyEmail: 'Copier l’adresse',
      emailCopied: 'Adresse copiée',
      quickBugCta: 'Ouvrir le formulaire rapide de bug',
      contribTitle: 'Comment contribuer',
      contribItems: [
        'Consultez CONTRIBUTING.md et CODE_OF_CONDUCT.md avant d’ouvrir une Pull Request.',
        'Vérifiez le typage et la compilation avec npm run lint et npm run build.',
        'Préservez les mentions de licence MIT et d’attribution ODbL 1.0 dans DATA_LICENSE.md.',
      ],
      docsLink: 'Consulter la documentation des licences et sources →',
      formTitle: 'Envoyer un message ou un signalement',
      formDesc:
        'Envoyez directement à info@openradar3d.com, ouvrez dans votre client mail ou copiez pour une issue GitHub.',
      topicLabel: 'Catégorie',
      topics: {
        bug: 'Incident technique / Bug',
        '3d': 'Suggestion d’aéroports ou scènes 3D',
        sources: 'Sources ADS-B / API OpenSky Network',
        license: 'Attribution ODbL 1.0 ou licence Open Source',
      },
      nameLabel: 'Nom ou pseudo (facultatif)',
      namePlaceholder: 'Votre nom ou identifiant GitHub',
      replyEmailLabel: 'Votre e-mail (facultatif, pour vous répondre)',
      replyEmailPlaceholder: 'vous@exemple.com',
      messageLabel: 'Description',
      messagePlaceholder: 'Décrivez le bug, l’aéroport souhaité ou votre question...',
      sendDirect: 'Envoyer à info@openradar3d.com',
      sending: 'Envoi...',
      openMailClient: 'Ouvrir mon e-mail',
      copyIssue: 'Copier pour GitHub Issue',
      copiedIssue: 'Modèle copié',
      validationMessage: 'Veuillez saisir au moins 10 caractères avant d’envoyer.',
    },
    radar: {
      airportsBtn: 'Aéroports',
      aircraftCount: 'appareils',
      airborne: 'en vol',
      onGround: 'au sol',
      windLabel: 'Vent',
      searchAirportPlaceholder: 'Rechercher aéroport, pays, OACI ou IATA...',
      continents: 'Continents',
      stepContinent: 'Étape 1 · Continent',
      stepCountry: 'Étape 2 · Pays',
      stepAirport: 'Étape 3 · Aéroport',
      noAirportMatch: 'Aucun aéroport ne correspond à',
      currentLabel: 'Actif',
      countrySingular: 'pays',
      countryPlural: 'pays',
      airportSingular: 'aéroport',
      airportPlural: 'aéroports',
      sceneFull3d: '3D complet',
      sceneDetailed3d: '3D détaillé',
      sceneOneRunway: '1 piste 3D',
      sceneManyRunways: 'pistes 3D',
      flightsBtn: 'Vols',
      searchFlightPlaceholder: 'Rechercher indicatif, compagnie, immatriculation...',
      filterAll: 'Tous',
      filterAir: 'En vol',
      filterGround: 'Sol',
      noFlightsMatch: 'Aucun appareil ne correspond au filtre actuel.',
      groundWord: 'Sol',
      showControls: 'Afficher contrôles (H)',
      hideControls: 'Masquer contrôles (H)',
      showAirportCard: 'Afficher aéroport',
      hideAirportCard: 'Masquer la carte aéroport',
      showPanel: 'Contrôles',
      hidePanelLeft: 'Masquer le panneau à gauche',
      navHint: 'Glisser gauche : déplacer · Clic droit : pivoter 3D · Molette : zoom',
      lighting: { live: 'Temps réel', day: 'Jour', dusk: 'Soir', night: 'Nuit' },
      weatherConditions: {
        clear: 'Ensoleillé',
        clearNight: 'Ciel dégagé',
        'partly-cloudy': 'Partiellement nuageux',
        cloudy: 'Nuageux',
        fog: 'Brouillard',
        drizzle: 'Bruine',
        rain: 'Pluie',
        'heavy-rain': 'Forte pluie',
        storm: 'Orage',
        snow: 'Neige',
      },
      visibilityLabel: 'Vis.',
      quality: { low: 'Bas', medium: 'Moy.', high: 'Haut' },
      trails: 'Traînées',
      labels: 'Étiquettes',
      sourceAuto: 'Source : Auto',
      sourceOpenSkyActive: '(API Active)',
      sourceOpenSkyAnon: '(Anonyme)',
      flightRoute: 'Itinéraire du vol',
      onApronRunway: 'Sur aire / piste',
      inFlight: 'En vol',
      loadingRoute: 'Recherche de l’origine et la destination...',
      routeUnavailable: 'Itinéraire non publié pour ce vol',
      routeStaleFiltered: 'Itinéraire en direct non confirmé pour la position actuelle (entrée obsolète filtrée)',
      alphanumericAtcNote: 'Indicatif ATC alphanumérique (le numéro commercial IATA n’est pas diffusé en ADS-B ouvert)',
      aircraftSection: 'Appareil',
      modelUnreported: 'Modèle non communiqué',
      callsignAtc: 'Indicatif ATC',
      registration: 'Immatriculation',
      ownerOperator: 'Propriétaire / Opérateur',
      altitudeLabel: 'Altitude MSL / AGL',
      surfaceWord: 'Surface',
      aboveRunway: 'm au-dessus piste',
      groundSpeed: 'Vitesse sol (GS)',
      headingRoll: 'Cap et roulis',
      verticalSpeed: 'Vitesse verticale',
      windOat: 'Vent en vol / OAT',
      distanceTo: 'Distance à',
      bearingWord: 'Relèvement',
      coordinates: 'Coordonnées',
      routeDataSource: 'Données route & appareil',
      followingFlight: 'Suivi actif',
      followCamera: 'Suivre caméra',
      centerBtn: 'Centrer',
      tempFetchError: 'Erreur temporaire lors de la récupération des positions.',
    },
  },

  zh: {
    nav: {
      radar: '3D 雷达',
      project: '项目介绍',
      about: '关于与许可',
      contact: '联系我们',
      reportBug: '报告错误',
      reportBugAria: '向 info@openradar3d.com 报告错误',
      openMenu: '打开菜单',
      closeMenu: '关闭菜单',
      languageLabel: '选择语言',
      brandTitle: 'OpenRadar3D（Beta 开发版本）',
    },
    bugModal: {
      title: '报告错误 (Bug)',
      subtitlePrefix: '提交的报告将直接发送至',
      closeAria: '关闭错误报告表单',
      areaLabel: '问题模块',
      areas: {
        '3d-scene': '3D 机场场景、跑道或建筑',
        'traffic-data': '实时航班、航空器或航线数据',
        'ui-controls': '界面、控制栏或视角相机',
        performance: '性能、WebGL 渲染或加载问题',
        other: '其他错误或建议',
      },
      summaryLabel: '简短摘要',
      summaryPlaceholder: '例如：飞机偏离跑道或视角切换异常',
      descriptionLabel: '问题描述与复现步骤',
      descriptionPlaceholder: '请描述您的操作步骤、预期效果以及实际出现的问题...',
      replyEmailLabel: '您的邮箱（可选，方便回复）',
      replyEmailPlaceholder: 'you@example.com',
      includeContextPrefix: '附带当前技术环境信息（',
      includeContextSuffix: '）以加快排查速度。',
      sourceWord: '数据源',
      qualityWord: '画质',
      openEmailClient: '使用邮箱发送',
      openEmailWithAddress: '使用邮箱发送 (info@openradar3d.com)',
      copy: '复制内容',
      copied: '已复制',
      submit: '提交报告',
      submitting: '正在发送...',
      validationSummary: '请填写简短摘要（至少 3 个字符）。',
      validationDescription: '请填写更详细的问题描述（至少 10 个字符）。',
      fallbackConnection: '无法连接发送服务器，请点击“使用邮箱发送”直接发送至 info@openradar3d.com。',
      pageLabels: {
        radar: '3D 雷达',
        project: '项目介绍',
        about: '关于与数据源',
        contact: '联系我们',
      },
    },
    project: {
      kickerOpenSource: '开源软件 · MIT 许可证',
      kickerNetwork: '实时多机场 3D 雷达网络',
      kickerStack: 'Three.js + React + Express / PHP',
      heroTitle: 'OpenRadar3D：开源多机场 3D 数字孪生与实时航空雷达',
      heroLead:
        'OpenRadar3D (openradar3d.com) 是一款用于实时观察空中与地面航空交通的开源 3D Web 应用。项目从马德里-巴拉哈斯机场 (LEMD) 精细数字孪生起步，现已扩展至西班牙机场网络、欧洲主要枢纽及国际机场，全部采用免费开放的社区 ADS-B 数据源。',
      ctaRadar: '进入 3D 雷达',
      ctaAbout: '查看数据源与 ODbL 1.0',
      statsAirports: '已上线 3D 机场',
      statsCountries: '覆盖国家',
      statsSpanish3d: '西班牙精细 3D 机场',
      statsGlobal3d: '欧洲及国际枢纽机场',
      archTitle: '当前平台架构',
      archSubtitle:
        '模块化 3D 引擎可在定制数字孪生、西班牙机场精细模型与全球地理坐标跑道生成之间即时切换。',
      cards: [
        {
          title: '01. 三级多机场 3D 渲染引擎',
          body: '整合马德里-巴拉哈斯机场 (LEMD) 全量建筑孪生（T4/T4S、T1-T3、南北塔台、机库与周边路网）、西班牙机场专用精细建模引擎（巴塞罗那、帕尔马、马拉加、阿利坎特、大加那利、特内里费、毕尔巴鄂、塞维利亚、瓦伦西亚等）以及覆盖欧洲与美洲主要枢纽的真实地理坐标 3D 生成器。',
        },
        {
          title: '02. 3D 机队模型、涂装与实时运动学',
          body: '自动识别六类 3D 航空器（宽体客机、窄体客机、支线客机、轻型通航、直升机及地面保障车辆），支持航司涂装、平滑时间插值、俯仰与横滚姿态、3D 航迹尾流以及起降航线、注册号和 ICAO 机型信息展示。',
        },
        {
          title: '03. 动态大气光照与各机场实时 METAR 气象',
          body: '提供白天、黄昏与夜间三种大气光照模式、PBR 材质、跑道与塔台夜间助航灯光、低/中/高画质切换，并自动拉取当前所选机场的官方实时 METAR 航空气象报文。',
        },
        {
          title: '04. Node/Express 与 PHP 双后端及开放源容灾',
          body: '同时提供 Node.js/Express 与共享主机 PHP 后端代理，具备遥测缓存、ADSBdb/HexDB 航线解析、服务端 OpenSky OAuth2 鉴权以及开放社区 ADS-B 源之间的自动故障切换。',
        },
      ],
      routingTitle: '通过子域名或 URL 直达任意机场',
      routingDesc:
        '所有机场均可通过「大洲 → 国家 → 机场」层级菜单、ICAO/IATA 代码搜索，或直接使用专属子域名与参数打开（例如 mad.openradar3d.com、bcn.openradar3d.com、lhr.openradar3d.com 或 ?airport=LEBL）。',
      sourcesTitle: '免费开放的航空交通数据源',
      sourcesSubtitle:
        '不依赖任何付费商业数据接口。可在底部控制栏自由切换开放社区 ADS-B 网络，或交由系统自动容灾切换。',
      tableHeaders: {
        source: '数据源',
        access: '接入方式',
        license: '许可 / 条款',
        status: '当前服务器状态',
      },
      statusAvailable: '可用',
      statusOpenSkyAuth: '已认证',
      statusOpenSkyAnon: '匿名模式（可在 .env 中配置密钥）',
      sourceRows: {
        adsbLolAccess: '免密钥 REST JSON',
        adsbLolLicense: 'ODbL 1.0（需署名）',
        openSkyAccess: 'OAuth2 (Client ID + Secret) 或匿名',
        openSkyLicense: '学术、研究及非商业用途',
        adsbFiAccess: 'Open Data API v2（最高 1 req/s）',
        adsbFiLicense: '个人 / 非商业用途并署名',
        airplanesLiveAccess: '社区 REST JSON v2',
        airplanesLiveLicense: '社区及航空爱好者非商业用途',
      },
      selfHostTitle: 'OpenSky 配置与自托管部署',
      selfHostDesc:
        '凭证绝不会在浏览器中请求或保存。请在服务端配置环境变量（Node 使用 .env，PHP 使用 api/config.php）。如果云主机 IP 被 OpenSky 限制，可配置 OPENSKY_PROXY_URL 或在本地运行。',
      selfHostFooter:
        '源码采用 MIT 许可证发布，仓库包含 LICENSE、DATA_LICENSE.md、README.md、CONTRIBUTING.md 与 CODE_OF_CONDUCT.md。',
    },
    about: {
      kicker: '关于 OpenRadar3D · 透明度、数据源与许可合规',
      title: '全球数据源、ODbL 1.0 合规声明与开源软件',
      lead:
        'OpenRadar3D 是采用 MIT 许可证的开源软件，为西班牙、欧洲及美洲数十座机场提供实时 3D 航空交通可视化，并严格遵守开源社区 ADS-B 与开放地图数据的署名要求。',
      odblTitle: 'ODbL 1.0 许可声明（adsb.lol 与 OpenStreetMap）',
      odblAdsbPrefix: '本应用包含来自',
      odblAdsbMiddle: '的数据，依据',
      odblOsmPrefix: '各支持机场的跑道、滑行道、机坪、航站楼及周边地理信息参考自',
      odblOsmSuffix: '，同样采用 ODbL 1.0 许可协议。',
      odblPoints: [
        {
          title: '1. 持续可见的署名',
          body: '3D 雷达主界面始终清晰展示当前机场、实时 ADS-B 数据提供方以及 ODbL 1.0 许可链接。',
        },
        {
          title: '2. 衍生作品与数据库区分',
          body: '3D 视图属于实时渲染的衍生作品。应用代码采用 MIT 许可；任何基于 adsb.lol 或 OSM 数据二次分发的数据库仍受 ODbL 1.0（相同方式共享）约束。',
        },
        {
          title: '3. 无附加限制',
          body: '本应用未施加任何技术或合同限制以削弱 ODbL 1.0 对原始开放数据授予的权利。',
        },
      ],
      registryTitle: '完整数据源清单',
      tableHeaders: {
        provider: '数据提供方',
        usage: '应用中的用途',
        license: '许可 / 条款',
        links: '链接',
      },
      webLink: '官网',
      licenseLink: '许可',
      dataSources: [
        {
          name: 'adsb.lol',
          role: '覆盖全部支持机场的实时 ADS-B 遥测数据（主要开放源）',
          license: 'ODbL 1.0 (Open Data Commons Open Database License)',
          url: 'https://www.adsb.lol/',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'The OpenSky Network',
          role: '通过 OAuth2 / REST API 获取任意区域的 ADS-B 状态矢量',
          license: '学术、研究及非商业用途',
          url: 'https://opensky-network.org/',
          licenseUrl: 'https://opensky-network.org/about/terms-of-use',
        },
        {
          name: 'adsb.fi',
          role: '社区 Open Data API v2（支持自动故障切换）',
          license: '个人 / 非商业用途并署名',
          url: 'https://adsb.fi/',
          licenseUrl: 'https://opendata.adsb.fi/',
        },
        {
          name: 'airplanes.live',
          role: '无过滤社区 ADS-B REST v2 实时备用源',
          license: '社区及爱好者非商业用途',
          url: 'https://airplanes.live/',
          licenseUrl: 'https://airplanes.live/api-guide/',
        },
        {
          name: 'OpenStreetMap',
          role: '3D 机场跑道、滑行道、航站楼及周边环境地理参考',
          license: 'ODbL 1.0 (© OpenStreetMap contributors)',
          url: 'https://www.openstreetmap.org/copyright',
          licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
        },
        {
          name: 'ADSBdb & HexDB',
          role: '实时解析 ICAO/IATA 航线、航司、注册号与机型',
          license: '开放社区查询 API',
          url: 'https://www.adsbdb.com/',
          licenseUrl: 'https://hexdb.io/',
        },
        {
          name: 'NOAA Aviation Weather Center',
          role: '为每个所选机场提供实时官方 METAR 气象报文',
          license: '公有领域（美国政府 / NOAA）',
          url: 'https://aviationweather.gov/',
          licenseUrl: 'https://aviationweather.gov/data/api/',
        },
      ],
      mitTitle: '源代码许可证 (MIT) 与技术栈',
      mitFiles: '包含文件：LICENSE · DATA_LICENSE.md · CONTRIBUTING.md',
      mitBodyPrefix:
        'OpenRadar3D 原创源代码（多语言 React 界面、马德里-巴拉哈斯与西班牙及国际机场 3D 引擎、地理机场目录以及 Node/Express 与 PHP 后端）采用宽松的',
      mitBodySuffix: '发布，允许在保留版权与许可声明的前提下使用、复制、修改和分发。',
      ossStack: [
        { name: 'Three.js', license: 'MIT', purpose: '机场、跑道与航空器 WebGL 3D 引擎' },
        { name: 'React & React DOM', license: 'MIT', purpose: '交互式界面、雷达 HUD 与多语言支持' },
        { name: 'Express & PHP Backend', license: 'MIT', purpose: '多机场代理、缓存、OpenSky 鉴权与错误报告' },
        { name: 'Tailwind CSS', license: 'MIT', purpose: '视觉设计系统与响应式布局' },
        { name: 'Lucide Icons', license: 'ISC', purpose: '航空控制与导航功能图标' },
        { name: 'Vite & TypeScript', license: 'MIT / Apache-2.0', purpose: '高速构建与严格静态类型检查' },
      ],
      privacyTitle: '隐私、Cookie 与广告说明',
      privacyP1:
        'OpenRadar3D 无需用户注册，也不在服务器存储个人资料。语言、画质、光照模式或所选机场等偏好仅保存在您的本地浏览器中。发送至 info@openradar3d.com 的错误报告仅用于回复与修复问题。',
      privacyP2Prefix: '本站使用',
      privacyP2Middle:
        '以协助承担域名与服务器托管成本。Google 及其广告合作伙伴可能会依据您的隐私授权（GDPR/EU）使用 Cookie 或标识符。详情请参阅',
      privacyP2Link: 'Google 隐私与广告政策',
      btnBackRadar: '返回 3D 雷达',
      btnContact: '联系与错误反馈',
    },
    contact: {
      kicker: '联系与社区 · 开源项目',
      title: '联系我们、报告错误与参与贡献',
      lead:
        '如果您想反馈 Bug、建议新增机场或改进 3D 场景、咨询 ADS-B 数据源或 ODbL 1.0 署名事宜，欢迎直接发送邮件至 info@openradar3d.com 或使用下方表单。',
      emailCardTitle: '项目官方邮箱',
      emailCardDesc: '用于接收错误报告、新增机场建议、开放数据许可咨询与开源协作联系。',
      copyEmail: '复制邮箱',
      emailCopied: '邮箱已复制',
      quickBugCta: '打开快捷 Bug 报告表单',
      contribTitle: '如何参与开源贡献',
      contribItems: [
        '提交 Pull Request 前请先阅读 CONTRIBUTING.md 与 CODE_OF_CONDUCT.md。',
        '提交更改前请运行 npm run lint 和 npm run build 验证类型与编译。',
        '请完整保留 MIT 许可声明以及 DATA_LICENSE.md 中的 ODbL 1.0 署名信息。',
      ],
      docsLink: '查看许可与数据源文档 →',
      formTitle: '发送消息或问题报告',
      formDesc: '直接发送至 info@openradar3d.com，或在邮箱客户端中打开，也可一键复制为 GitHub Issue 模板。',
      topicLabel: '主题分类',
      topics: {
        bug: '技术问题 / Bug 反馈',
        '3d': '新增机场或 3D 场景建议',
        sources: 'ADS-B 数据源 / OpenSky Network API',
        license: 'ODbL 1.0 署名或开源许可证',
      },
      nameLabel: '姓名或昵称（可选）',
      namePlaceholder: '您的名字或 GitHub 用户名',
      replyEmailLabel: '您的邮箱（可选，方便回复）',
      replyEmailPlaceholder: 'you@example.com',
      messageLabel: '详细说明',
      messagePlaceholder: '请描述您发现的问题、希望添加的机场或咨询内容...',
      sendDirect: '发送至 info@openradar3d.com',
      sending: '正在发送...',
      openMailClient: '使用邮箱发送',
      copyIssue: '复制为 GitHub Issue',
      copiedIssue: '模板已复制',
      validationMessage: '发送前请输入至少 10 个字符的描述内容。',
    },
    radar: {
      airportsBtn: '机场列表',
      aircraftCount: '架航空器',
      airborne: '飞行中',
      onGround: '地面',
      windLabel: '风速',
      searchAirportPlaceholder: '搜索机场、国家、ICAO 或 IATA 代码...',
      continents: '大洲',
      stepContinent: '第 1 步 · 大洲',
      stepCountry: '第 2 步 · 国家',
      stepAirport: '第 3 步 · 机场',
      noAirportMatch: '未找到匹配的机场：',
      currentLabel: '当前',
      countrySingular: '个国家',
      countryPlural: '个国家',
      airportSingular: '座机场',
      airportPlural: '座机场',
      sceneFull3d: '全精细 3D',
      sceneDetailed3d: '精细 3D',
      sceneOneRunway: '1 条 3D 跑道',
      sceneManyRunways: '条 3D 跑道',
      flightsBtn: '航班',
      searchFlightPlaceholder: '搜索呼号、航司、注册号或机型...',
      filterAll: '全部',
      filterAir: '飞行中',
      filterGround: '地面',
      noFlightsMatch: '当前筛选条件下未找到航空器。',
      groundWord: '地面',
      showControls: '显示控制栏 (H)',
      hideControls: '隐藏控制栏 (H)',
      showAirportCard: '显示机场信息',
      hideAirportCard: '隐藏机场卡片',
      showPanel: '控制栏',
      hidePanelLeft: '向左隐藏面板',
      navHint: '左键拖动：平移 · 右键拖动：旋转 3D · 滚轮：缩放',
      lighting: { live: '实时天气', day: '白天', dusk: '黄昏', night: '夜间' },
      weatherConditions: {
        clear: '晴朗',
        clearNight: '晴夜',
        'partly-cloudy': '多云',
        cloudy: '阴天',
        fog: '有雾',
        drizzle: '毛毛雨',
        rain: '降雨',
        'heavy-rain': '强降雨',
        storm: '雷暴',
        snow: '降雪',
      },
      visibilityLabel: '能见度',
      quality: { low: '低', medium: '中', high: '高' },
      trails: '尾迹',
      labels: '标签',
      sourceAuto: '数据源：自动',
      sourceOpenSkyActive: '(API 已启用)',
      sourceOpenSkyAnon: '(匿名)',
      flightRoute: '航班航线',
      onApronRunway: '停机坪 / 跑道',
      inFlight: '飞行中',
      loadingRoute: '正在实时查询起降机场...',
      routeUnavailable: '该航班暂无公开航线信息',
      routeStaleFiltered: '当前位置的实时航线未确认（已过滤过期的历史记录）',
      alphanumericAtcNote: '字母数字空管呼号（开放 ADS-B 不广播商业 IATA 航班号）',
      aircraftSection: '航空器信息',
      modelUnreported: '未上报机型',
      callsignAtc: 'ATC 呼号',
      registration: '注册号',
      ownerOperator: '所有人 / 运营方',
      altitudeLabel: '海拔 / 相对高度',
      surfaceWord: '地面',
      aboveRunway: '米（高于跑道）',
      groundSpeed: '地速 (GS)',
      headingRoll: '航向与坡度',
      verticalSpeed: '垂直速度',
      windOat: '高空风 / 外部气温',
      distanceTo: '距离',
      bearingWord: '方位角',
      coordinates: '经纬度坐标',
      routeDataSource: '航线与航空器数据来源',
      followingFlight: '正在跟随航班',
      followCamera: '视角跟随',
      centerBtn: '居中锁定',
      tempFetchError: '获取实时航班位置时出现临时错误。',
    },
  },
};
