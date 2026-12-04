import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { AirportSpec } from '../data/airports.ts';
import { getAirportCameraPresets } from '../data/airports.ts';
import type {
  AirportWeatherResponse,
  CameraPresetId,
  GraphicsQuality,
  LightingMode,
  LiveAircraft,
} from '../types/flight.ts';
import {
  createAircraftInstance,
  createSharedAircraftResources,
  stepAircraftKinematics,
  updateAircraftTarget,
  type AircraftInstance,
} from '../three/aircraftBuilder.ts';
import { buildBarajasAirport, type AirportSceneHandles } from '../three/airportBuilder.ts';
import { setActiveAirportGeo } from '../three/coordinates.ts';
import { buildGenericAirport } from '../three/genericAirportBuilder.ts';
import { buildSpanishAirport } from '../three/spanishAirportBuilder.ts';
import {
  computeSolarState,
  createWeatherSystem,
  type SolarPhase,
} from '../three/weatherSystem.ts';

interface BarajasViewportProps {
  airport: AirportSpec;
  flights: LiveAircraft[];
  flightsTimestamp: string | null;
  weather: AirportWeatherResponse | null;
  selectedFlightId: string | null;
  onSelectFlight: (id: string | null) => void;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  visibilityScale: number;
  showTrails: boolean;
  showLabels: boolean;
  followSelected: boolean;
  onStopFollowing: () => void;
  cameraCommand: { presetId: CameraPresetId; seq: number } | null;
  focusFlightSeq: number;
  isActive?: boolean;
}

const _projVec = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function BarajasViewport({
  airport: activeAirport,
  flights,
  flightsTimestamp,
  weather,
  selectedFlightId,
  onSelectFlight,
  lightingMode,
  graphicsQuality,
  visibilityScale,
  showTrails,
  showLabels,
  followSelected,
  onStopFollowing,
  cameraCommand,
  focusFlightSeq,
  isActive = true,
}: BarajasViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelsLayerRef = useRef<HTMLDivElement | null>(null);
  const landmarksLayerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const lastAirportIcaoRef = useRef<string>(activeAirport.icao);

  const stateRef = useRef({
    flights,
    flightsTimestamp,
    weather,
    selectedFlightId,
    lightingMode,
    visibilityScale,
    showTrails,
    showLabels,
    followSelected,
    isActive,
  });
  stateRef.current = {
    flights,
    flightsTimestamp,
    weather,
    selectedFlightId,
    lightingMode,
    visibilityScale,
    showTrails,
    showLabels,
    followSelected,
    isActive,
  };

  const callbacksRef = useRef({ onSelectFlight, onStopFollowing });
  callbacksRef.current = { onSelectFlight, onStopFollowing };

  const syncFlightsRef = useRef<((list: LiveAircraft[], timestamp: string | null) => void) | null>(null);
  const applyLightingRef = useRef<((mode: LightingMode, curWeather: AirportWeatherResponse | null) => void) | null>(null);
  const cameraPoseRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    pos: new THREE.Vector3(-420, 310, 440),
    target: new THREE.Vector3(0, 0, -25),
  });
  const cameraTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(-420, 310, 440),
    target: new THREE.Vector3(0, 0, -25),
  });

  const aircraftMapRef = useRef<Map<string, AircraftInstance>>(new Map());

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isLowQuality = graphicsQuality === 'low';
    const isHighQuality = graphicsQuality === 'high';

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && !isLowQuality,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const targetPixelRatio = isSoftwareGl
      ? 1
      : isLowQuality
        ? 1
        : isHighQuality
          ? Math.min(window.devicePixelRatio, 2.5)
          : Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(targetPixelRatio);
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl && !isLowQuality;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    const preventContextMenu = (e: Event) => e.preventDefault();
    canvas.addEventListener('contextmenu', preventContextMenu);
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1220);
    scene.fog = new THREE.FogExp2(0x0b1220, 0.00021);

    let envTex: THREE.Texture | null = null;
    if (!isLowQuality) {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();
    }

    if (lastAirportIcaoRef.current !== activeAirport.icao) {
      const overviewPreset = getAirportCameraPresets(activeAirport)[0];
      if (overviewPreset) {
        cameraPoseRef.current.pos.set(...overviewPreset.position);
        cameraPoseRef.current.target.set(...overviewPreset.target);
      }
      cameraTransitionRef.current.active = false;
      lastAirportIcaoRef.current = activeAirport.icao;
    }

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.75, 9500);
    camera.position.copy(cameraPoseRef.current.pos);

    // Map-style controls: LEFT click drag moves/pans the map horizontally; RIGHT click drag rotates 3D view; Wheel zooms!
    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(cameraPoseRef.current.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.screenSpacePanning = false;
    controls.panSpeed = 1.25;
    controls.rotateSpeed = 0.78;
    controls.zoomSpeed = 1.28;
    controls.minDistance = 2.2;
    controls.maxDistance = 3800;
    controls.maxPolarAngle = Math.PI / 2 - 0.012;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };

    controls.addEventListener('start', () => {
      cameraTransitionRef.current.active = false;
      if (stateRef.current.followSelected) {
        callbacksRef.current.onStopFollowing();
      }
    });

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffedd5, 1.9);
    sunLight.position.set(-420, 340, 260);
    sunLight.castShadow = !isSoftwareGl && !isLowQuality;
    const shadowSize = isHighQuality ? 4096 : 2048;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 1800;
    const d = isHighQuality ? 560 : 540;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.48);
    rimLight.position.set(360, 180, -420);
    scene.add(rimLight);

    const hwMaxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const effectiveAnisotropy = isLowQuality
      ? Math.min(2, hwMaxAnisotropy)
      : isHighQuality
        ? hwMaxAnisotropy
        : Math.min(8, hwMaxAnisotropy);
    const maxTexSize = renderer.capabilities.maxTextureSize;

    setActiveAirportGeo(activeAirport.lat, activeAirport.lon, activeAirport.elevationFt);

    const airport: AirportSceneHandles =
      activeAirport.icao === 'LEMD'
        ? buildBarajasAirport(effectiveAnisotropy, graphicsQuality, maxTexSize)
        : activeAirport.sceneType === 'detailed-es-3d'
          ? buildSpanishAirport(activeAirport, effectiveAnisotropy, graphicsQuality, maxTexSize)
          : buildGenericAirport(activeAirport, effectiveAnisotropy, graphicsQuality, maxTexSize);
    scene.add(airport.root);

    const aircraftGroup = new THREE.Group();
    scene.add(aircraftGroup);
    const sharedAircraft = createSharedAircraftResources(
      effectiveAnisotropy,
      graphicsQuality,
      maxTexSize,
    );
    const aircraftMap = aircraftMapRef.current;

    // DOM label pools
    const labelElements = new Map<string, HTMLButtonElement>();
    const landmarkElements = new Map<string, HTMLDivElement>();

    if (landmarksLayerRef.current) {
      for (const lm of airport.landmarks) {
        const el = document.createElement('div');
        el.className =
          'pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-full px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap border';
        el.style.backgroundColor = 'rgba(11, 16, 27, 0.78)';
        el.style.borderColor =
          lm.category === 'runway'
            ? 'rgba(250, 204, 21, 0.35)'
            : lm.category === 'terminal'
              ? 'rgba(148, 163, 184, 0.32)'
              : 'rgba(100, 116, 139, 0.25)';
        el.style.color =
          lm.category === 'runway'
            ? '#fde047'
            : lm.category === 'terminal'
              ? '#f8fafc'
              : '#cbd5e1';
        el.textContent = lm.sublabel ? `${lm.label} · ${lm.sublabel}` : lm.label;
        landmarksLayerRef.current.appendChild(el);
        landmarkElements.set(lm.id, el);
      }
    }

    const weatherSystem = createWeatherSystem(scene, graphicsQuality);
    let currentSolarPhase: SolarPhase = 'dusk';
    let baseExposure = 1.12;
    const baseSkyMidColor = new THREE.Color(0xf38b22);
    const baseFogColor = new THREE.Color(0xe68b38);
    const lightningFlashColor = new THREE.Color(0xc7dcff);

    const setRunwayLightLevel = (
      nightEmissive: number,
      white: number,
      green: number,
      red: number,
      blue: number,
      amber: number,
    ) => {
      for (const m of airport.nightEmissiveMaterials) m.emissiveIntensity = nightEmissive;
      airport.runwayLightMaterials.white.emissiveIntensity = white;
      airport.runwayLightMaterials.green.emissiveIntensity = green;
      airport.runwayLightMaterials.red.emissiveIntensity = red;
      airport.runwayLightMaterials.blue.emissiveIntensity = blue;
      airport.runwayLightMaterials.amber.emissiveIntensity = amber;
    };

    const applyLighting = (mode: LightingMode, curWeather: AirportWeatherResponse | null) => {
      const sky = airport.skyUniforms;
      const isLive = mode === 'live';

      let phase: SolarPhase = mode === 'day' ? 'day' : mode === 'night' ? 'night' : 'dusk';
      let liveSolar: ReturnType<typeof computeSolarState> | null = null;
      if (isLive) {
        liveSolar = computeSolarState(activeAirport.lat, activeAirport.lon, new Date());
        phase = liveSolar.phase;
        // If Open-Meteo explicitly says day/night on borderline elevation, gently reconcile
        if (curWeather?.isDay === true && phase === 'night' && liveSolar.elevationDeg > -9) {
          phase = 'dusk';
        } else if (curWeather?.isDay === false && phase === 'day' && liveSolar.elevationDeg < 14) {
          phase = 'dusk';
        }
      }
      currentSolarPhase = phase;

      const condition = isLive ? curWeather?.conditionCode ?? 'clear' : 'clear';
      const visKm = isLive ? curWeather?.visibilityKm ?? null : null;

      // 1. Base solar atmosphere (Day / Dusk / Night)
      let bgHex = 0x93c5fd;
      let fogHex = 0xbad6f2;
      let fogDensity = 0.00011;
      let envIntensity = 1.15;
      let hemiSkyHex = 0xe0f2fe;
      let hemiGroundHex = 0x78716c;
      let hemiIntensity = 1.08;
      let sunHex = 0xfffbeb;
      let sunIntensity = 3.15;
      let rimHex = 0x93c5fd;
      let rimIntensity = 0.35;
      let exposure = 1.06;
      let zenithHex = 0x1d4ed8;
      let midHex = 0x5ca4f6;
      let horizonHex = 0xbae6fd;
      let skySunHex = 0xfffbeb;
      let sunGlow = 0.72;
      let starIntensity = 0.0;

      if (phase === 'day') {
        if (liveSolar && liveSolar.elevationDeg > 8) {
          sunLight.position.set(
            liveSolar.sunDir[0] * 780,
            Math.max(220, liveSolar.sunDir[1] * 780),
            liveSolar.sunDir[2] * 780,
          );
        } else {
          sunLight.position.set(-280, 620, 240);
        }
        setRunwayLightLevel(0.06, 0.45, 0.45, 0.55, 0.35, 0.45);
      } else if (phase === 'dusk') {
        bgHex = 0xe88a2e;
        fogHex = 0xe68b38;
        fogDensity = 0.00013;
        envIntensity = 0.58;
        hemiSkyHex = 0xfcd39a;
        hemiGroundHex = 0x573b1f;
        hemiIntensity = 0.72;
        sunHex = 0xffa845;
        sunIntensity = 2.65;
        rimHex = 0xf59e0b;
        rimIntensity = 0.5;
        exposure = 1.12;
        zenithHex = 0x224175;
        midHex = 0xf38b22;
        horizonHex = 0xffa438;
        skySunHex = 0xffd27a;
        sunGlow = 1.35;
        starIntensity = 0.15;

        if (liveSolar) {
          const horizLen = Math.hypot(liveSolar.sunDir[0], liveSolar.sunDir[2]) || 1;
          sunLight.position.set(
            (liveSolar.sunDir[0] / horizLen) * 780,
            Math.max(64, Math.min(180, (liveSolar.elevationDeg + 8) * 10)),
            (liveSolar.sunDir[2] / horizLen) * 780,
          );
        } else {
          sunLight.position.set(-760, 72, 180);
        }
        setRunwayLightLevel(1.35, 2.6, 2.5, 2.9, 2.1, 2.6);
      } else {
        bgHex = 0x030712;
        fogHex = 0x030712;
        fogDensity = 0.00024;
        envIntensity = 0.09;
        hemiSkyHex = 0x1e293b;
        hemiGroundHex = 0x04070f;
        hemiIntensity = 0.28;
        sunHex = 0x60a5fa;
        sunIntensity = 0.45;
        sunLight.position.set(340, 460, -300);
        rimHex = 0x38bdf8;
        rimIntensity = 0.22;
        exposure = 1.22;
        zenithHex = 0x020617;
        midHex = 0x081124;
        horizonHex = 0x0f172a;
        skySunHex = 0x60a5fa;
        sunGlow = 0.0;
        starIntensity = 1.0;
        setRunwayLightLevel(2.35, 4.2, 4.0, 4.6, 3.4, 4.0);
      }

      // 2. Real-time atmospheric modulation when in 'live' mode
      if (isLive) {
        if (condition === 'clear') {
          if (phase === 'day') {
            sunGlow = 0.96;
            sunIntensity = 3.35;
            fogDensity = 0.00009;
          } else if (phase === 'dusk') {
            sunGlow = 1.4;
            fogDensity = 0.00012;
          } else {
            starIntensity = 1.15;
            fogDensity = 0.0002;
          }
        } else if (condition === 'partly-cloudy') {
          if (phase === 'day') {
            sunIntensity = 2.65;
            sunGlow = 0.62;
            fogDensity = 0.00013;
          } else if (phase === 'dusk') {
            sunIntensity = 2.15;
            sunGlow = 1.0;
            fogDensity = 0.00016;
          } else {
            starIntensity = 0.45;
            fogDensity = 0.00025;
          }
        } else if (condition === 'cloudy') {
          starIntensity = 0.0;
          if (phase === 'day') {
            bgHex = 0x8ea0b5;
            fogHex = 0x9aaab8;
            fogDensity = 0.00024;
            zenithHex = 0x5c718a;
            midHex = 0x8699ad;
            horizonHex = 0xb3c0cc;
            hemiSkyHex = 0xcbd5e1;
            hemiIntensity = 1.05;
            sunHex = 0xe2e8f0;
            sunIntensity = 1.35;
            sunGlow = 0.16;
            envIntensity = 0.72;
            setRunwayLightLevel(0.45, 1.25, 1.2, 1.4, 1.0, 1.2);
          } else if (phase === 'dusk') {
            bgHex = 0x6b6070;
            fogHex = 0x776870;
            fogDensity = 0.00027;
            zenithHex = 0x2c344a;
            midHex = 0x6d5c66;
            horizonHex = 0x9e7a6d;
            hemiSkyHex = 0xcbb6a8;
            hemiIntensity = 0.65;
            sunIntensity = 1.1;
            sunGlow = 0.32;
            setRunwayLightLevel(1.65, 3.1, 2.9, 3.3, 2.5, 3.0);
          } else {
            bgHex = 0x070d19;
            fogHex = 0x0b1220;
            fogDensity = 0.0003;
            zenithHex = 0x050914;
            midHex = 0x0d1628;
            horizonHex = 0x162033;
            hemiIntensity = 0.3;
            setRunwayLightLevel(2.5, 4.4, 4.2, 4.8, 3.6, 4.2);
          }
        } else if (condition === 'fog') {
          starIntensity = 0.0;
          sunGlow = 0.08;
          // Compute dense FogExp2 from real airport visibilityKm when available
          const computedFog =
            visKm !== null
              ? THREE.MathUtils.clamp(0.00185 - visKm * 0.00034, 0.00085, 0.00175)
              : 0.0012;
          fogDensity = computedFog;

          if (phase === 'day') {
            bgHex = 0xbecad4;
            fogHex = 0xc4cfd8;
            zenithHex = 0x9aaab6;
            midHex = 0xb9c5cf;
            horizonHex = 0xcad4dc;
            hemiSkyHex = 0xdbe4ec;
            hemiGroundHex = 0x64748b;
            hemiIntensity = 1.0;
            sunHex = 0xe2e8f0;
            sunIntensity = 0.85;
            envIntensity = 0.55;
            setRunwayLightLevel(1.5, 3.2, 3.0, 3.5, 2.6, 3.1);
          } else if (phase === 'dusk') {
            bgHex = 0x8d8285;
            fogHex = 0x948787;
            zenithHex = 0x4b4c5e;
            midHex = 0x82787d;
            horizonHex = 0xa7958d;
            hemiSkyHex = 0xc9b9b0;
            hemiIntensity = 0.65;
            sunIntensity = 0.75;
            setRunwayLightLevel(2.1, 3.9, 3.7, 4.2, 3.1, 3.8);
          } else {
            bgHex = 0x0f1726;
            fogHex = 0x131d2e;
            zenithHex = 0x090f1c;
            midHex = 0x111a2b;
            horizonHex = 0x1c283d;
            hemiSkyHex = 0x334155;
            hemiIntensity = 0.36;
            sunIntensity = 0.25;
            setRunwayLightLevel(2.8, 4.9, 4.6, 5.2, 4.0, 4.7);
          }
        } else if (
          condition === 'drizzle' ||
          condition === 'rain' ||
          condition === 'heavy-rain' ||
          condition === 'storm'
        ) {
          starIntensity = 0.0;
          sunGlow = 0.05;
          const isHeavy = condition === 'heavy-rain' || condition === 'storm';
          const isStorm = condition === 'storm';
          fogDensity =
            condition === 'drizzle'
              ? 0.00036
              : condition === 'rain'
                ? 0.00052
                : condition === 'heavy-rain'
                  ? 0.00068
                  : 0.00074;

          if (phase === 'day') {
            bgHex = isStorm ? 0x384354 : isHeavy ? 0x4b586b : 0x67798e;
            fogHex = isStorm ? 0x414d5f : isHeavy ? 0x566477 : 0x75879b;
            zenithHex = isStorm ? 0x1f2937 : isHeavy ? 0x334155 : 0x475569;
            midHex = isStorm ? 0x374151 : isHeavy ? 0x4e5d70 : 0x6c7f94;
            horizonHex = isStorm ? 0x4b5563 : isHeavy ? 0x64748b : 0x899bad;
            hemiSkyHex = isStorm ? 0x7c8ca1 : 0x9fb0c4;
            hemiGroundHex = 0x334155;
            hemiIntensity = isStorm ? 0.68 : isHeavy ? 0.78 : 0.88;
            sunHex = 0xcbd5e1;
            sunIntensity = isStorm ? 0.55 : isHeavy ? 0.72 : 1.05;
            envIntensity = isStorm ? 0.36 : 0.5;
            exposure = isStorm ? 1.02 : 1.04;
            setRunwayLightLevel(
              isStorm ? 1.85 : isHeavy ? 1.45 : 0.95,
              isStorm ? 3.5 : isHeavy ? 2.8 : 2.1,
              isStorm ? 3.3 : isHeavy ? 2.6 : 2.0,
              isStorm ? 3.9 : isHeavy ? 3.2 : 2.4,
              isStorm ? 2.8 : isHeavy ? 2.2 : 1.7,
              isStorm ? 3.4 : isHeavy ? 2.7 : 2.0,
            );
          } else if (phase === 'dusk') {
            bgHex = isStorm ? 0x262a3a : 0x464859;
            fogHex = isStorm ? 0x2d3242 : 0x515263;
            zenithHex = 0x171c2b;
            midHex = isStorm ? 0x2a2f40 : 0x4a4c5e;
            horizonHex = isStorm ? 0x424457 : 0x72646c;
            hemiSkyHex = 0x8b93a8;
            hemiIntensity = 0.52;
            sunIntensity = isStorm ? 0.45 : 0.72;
            setRunwayLightLevel(2.15, 3.8, 3.6, 4.2, 3.1, 3.7);
          } else {
            bgHex = isStorm ? 0x040710 : 0x070c17;
            fogHex = isStorm ? 0x080d18 : 0x0c1322;
            zenithHex = 0x02050c;
            midHex = isStorm ? 0x090f1d : 0x0e1729;
            horizonHex = isStorm ? 0x111a2c : 0x172338;
            hemiIntensity = 0.25;
            sunIntensity = 0.28;
            setRunwayLightLevel(2.85, 4.9, 4.7, 5.3, 4.1, 4.8);
          }
        } else if (condition === 'snow') {
          starIntensity = 0.0;
          sunGlow = 0.14;
          fogDensity = 0.00058;
          if (phase === 'day') {
            bgHex = 0xb8c7d8;
            fogHex = 0xc3d0de;
            zenithHex = 0x7d92a8;
            midHex = 0xa9bacb;
            horizonHex = 0xcfdbe6;
            hemiSkyHex = 0xe2ecf5;
            hemiGroundHex = 0x94a3b8;
            hemiIntensity = 1.05;
            sunHex = 0xf1f5f9;
            sunIntensity = 1.15;
            envIntensity = 0.68;
            setRunwayLightLevel(1.1, 2.6, 2.5, 2.9, 2.1, 2.5);
          } else if (phase === 'dusk') {
            bgHex = 0x6f7388;
            fogHex = 0x7a7e91;
            zenithHex = 0x333c54;
            midHex = 0x686e82;
            horizonHex = 0x9c929c;
            hemiSkyHex = 0xb8c0d4;
            hemiIntensity = 0.62;
            sunIntensity = 0.85;
            setRunwayLightLevel(1.9, 3.6, 3.4, 3.9, 2.9, 3.5);
          } else {
            bgHex = 0x0b1222;
            fogHex = 0x121c30;
            zenithHex = 0x060c18;
            midHex = 0x101a2d;
            horizonHex = 0x1c2a42;
            hemiSkyHex = 0x334155;
            hemiIntensity = 0.36;
            sunIntensity = 0.35;
            setRunwayLightLevel(2.6, 4.6, 4.4, 5.0, 3.8, 4.5);
          }
        }
      }

      // 3. Apply final values to Three.js scene, lights & sky dome
      if (scene.background instanceof THREE.Color) {
        scene.background.setHex(bgHex);
      } else {
        scene.background = new THREE.Color(bgHex);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(fogHex);
        scene.fog.density = fogDensity;
      } else {
        scene.fog = new THREE.FogExp2(fogHex, fogDensity);
      }

      scene.environmentIntensity = envIntensity;
      hemiLight.color.setHex(hemiSkyHex);
      hemiLight.groundColor.setHex(hemiGroundHex);
      hemiLight.intensity = hemiIntensity;
      sunLight.color.setHex(sunHex);
      sunLight.intensity = sunIntensity;
      rimLight.color.setHex(rimHex);
      rimLight.intensity = rimIntensity;
      renderer.toneMappingExposure = exposure;

      sky.uZenithColor.value.setHex(zenithHex);
      sky.uMidColor.value.setHex(midHex);
      sky.uHorizonColor.value.setHex(horizonHex);
      sky.uSunColor.value.setHex(skySunHex);
      sky.uSunDir.value.copy(sunLight.position).normalize();
      sky.uSunGlow.value = sunGlow;
      sky.uStarIntensity.value = starIntensity;

      baseExposure = exposure;
      baseSkyMidColor.setHex(midHex);
      baseFogColor.setHex(fogHex);
    };
    applyLightingRef.current = applyLighting;
    applyLighting(stateRef.current.lightingMode, stateRef.current.weather);

    const syncFlights = (incoming: LiveAircraft[], _timestamp: string | null) => {
      setActiveAirportGeo(activeAirport.lat, activeAirport.lon, activeAirport.elevationFt);
      const fetchAgeSec = 0.25;

      const incomingIds = new Set(incoming.map((f) => f.id));

      for (const [id, inst] of aircraftMap.entries()) {
        if (!incomingIds.has(id)) {
          inst.dispose();
          aircraftMap.delete(id);
          const lbl = labelElements.get(id);
          if (lbl) {
            lbl.remove();
            labelElements.delete(id);
          }
        }
      }

      for (const flight of incoming) {
        const existing = aircraftMap.get(flight.id);
        if (existing) {
          updateAircraftTarget(existing, flight, fetchAgeSec);
        } else {
          const created = createAircraftInstance(
            flight,
            sharedAircraft,
            aircraftGroup,
            stateRef.current.visibilityScale,
            stateRef.current.showTrails,
            fetchAgeSec,
          );
          // Also make ground ring clickable on Layer 1
          created.groundMarker.layers.set(1);
          created.groundMarker.userData.aircraftId = flight.id;
          aircraftMap.set(flight.id, created);
        }
      }
    };
    syncFlightsRef.current = syncFlights;
    syncFlights(stateRef.current.flights, stateRef.current.flightsTimestamp);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0, button: 0 };
    let lastHoverCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY, button: ev.button };
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (pointerDownPos.button !== 0) return;
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return; // Panning map, not clicking an aircraft
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(aircraftGroup.children, true);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.aircraftId as string | undefined;
        if (hitId) {
          callbacksRef.current.onSelectFlight(hitId);
        }
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 65) return;
      lastHoverCheck = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(aircraftGroup.children, true);
      canvas.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const timer = new THREE.Timer();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const curState = stateRef.current;
      if (!curState.isActive) {
        timer.update();
        frameId = window.setTimeout(tick, 200);
        return;
      }
      timer.update();
      const dt = Math.min(0.1, Math.max(0.0005, timer.getDelta()));
      const elapsed = timer.getElapsed();

      airport.radarSpinner.rotation.y += dt * 1.65;
      for (const sp of airport.extraSpinners) {
        sp.rotation.y += dt * 2.1;
      }
      const beaconPulse = 1.6 + Math.sin(elapsed * 3.1) * 1.4;
      for (const b of airport.beaconMeshes) {
        (b.material as THREE.MeshStandardMaterial).emissiveIntensity = beaconPulse;
      }

      for (const inst of aircraftMap.values()) {
        stepAircraftKinematics(
          inst,
          dt,
          inst.id === curState.selectedFlightId,
          curState.visibilityScale,
          curState.showTrails,
          sharedAircraft,
        );
      }

      if (curState.followSelected && curState.selectedFlightId) {
        const targetInst = aircraftMap.get(curState.selectedFlightId);
        if (targetInst) {
          _desiredTarget.set(targetInst.currentX, targetInst.currentY, targetInst.currentZ);
          const backX = -Math.sin(targetInst.currentHeadingRad) * 18;
          const backZ = Math.cos(targetInst.currentHeadingRad) * 18;
          _desiredCamPos.set(
            targetInst.currentX + backX + 8,
            targetInst.currentY + 8.5,
            targetInst.currentZ + backZ + 8,
          );
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 3.8, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 3.8, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 3.8, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 4.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 4.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 4.5, dt);
        }
      } else if (cameraTransitionRef.current.active) {
        const dest = cameraTransitionRef.current;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, dest.pos.x, 4.6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, dest.pos.y, 4.6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, dest.pos.z, 4.6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, dest.target.x, 4.6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, dest.target.y, 4.6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, dest.target.z, 4.6, dt);

        if (
          camera.position.distanceToSquared(dest.pos) < 0.8 &&
          controls.target.distanceToSquared(dest.target) < 0.8
        ) {
          dest.active = false;
        }
      }

      controls.update();

      const curWeather = curState.weather;
      const numericWindDir =
        curWeather && typeof curWeather.windDir === 'number' ? curWeather.windDir : null;
      const lightningFlash = weatherSystem.update({
        dt,
        elapsed,
        cameraPos: camera.position,
        enabled: curState.lightingMode === 'live',
        conditionCode: curWeather?.conditionCode ?? 'clear',
        cloudCoverPct: curWeather?.cloudCoverPct ?? null,
        windDirDeg: numericWindDir,
        windSpeedKt: curWeather?.windSpeedKt ?? null,
        solarPhase: currentSolarPhase,
      });

      if (lightningFlash > 0.005) {
        renderer.toneMappingExposure = baseExposure + lightningFlash * 0.42;
        airport.skyUniforms.uMidColor.value
          .copy(baseSkyMidColor)
          .lerp(lightningFlashColor, lightningFlash * 0.55);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(baseFogColor).lerp(lightningFlashColor, lightningFlash * 0.35);
        }
      } else if (curState.lightingMode === 'live' && curWeather?.conditionCode === 'storm') {
        renderer.toneMappingExposure = baseExposure;
        airport.skyUniforms.uMidColor.value.copy(baseSkyMidColor);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(baseFogColor);
        }
      }

      renderer.render(scene, camera);

      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      const showLabelsNow = curState.showLabels;

      // Project airport landmark labels (T4, T4S, T1-T3, Pistas, Torres)
      if (landmarksLayerRef.current) {
        for (const lm of airport.landmarks) {
          const el = landmarkElements.get(lm.id);
          if (!el) continue;
          if (!showLabelsNow) {
            el.style.display = 'none';
            continue;
          }
          _projVec.set(lm.x, lm.y, lm.z);
          _projVec.project(camera);
          if (_projVec.z > 1 || _projVec.z < -1) {
            el.style.display = 'none';
            continue;
          }
          const camDist = camera.position.distanceTo(_projVec.set(lm.x, lm.y, lm.z));
          if (camDist > 2200) {
            el.style.display = 'none';
            continue;
          }
          _projVec.project(camera);
          const sx = (_projVec.x * 0.5 + 0.5) * cw;
          const sy = (-_projVec.y * 0.5 + 0.5) * ch;
          if (sx < 40 || sx > cw - 40 || sy < 50 || sy > ch - 85) {
            el.style.display = 'none';
            continue;
          }
          el.style.display = 'block';
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        }
      }

      // Project clickable aircraft callsign markers
      if (labelsLayerRef.current) {
        for (const inst of aircraftMap.values()) {
          const isSelected = inst.id === curState.selectedFlightId;
          let lbl = labelElements.get(inst.id);

          if (!showLabelsNow && !isSelected) {
            if (lbl) lbl.style.display = 'none';
            continue;
          }

          _projVec.set(inst.currentX, inst.currentY + 2.3 * curState.visibilityScale, inst.currentZ);
          _projVec.project(camera);

          if (_projVec.z > 1 || _projVec.z < -1) {
            if (lbl) lbl.style.display = 'none';
            continue;
          }

          const sx = (_projVec.x * 0.5 + 0.5) * cw;
          const sy = (-_projVec.y * 0.5 + 0.5) * ch;
          if (sx < -40 || sx > cw + 40 || sy < 40 || sy > ch - 70) {
            if (lbl) lbl.style.display = 'none';
            continue;
          }

          const camDist = camera.position.distanceTo(inst.airframe.position);
          if (!isSelected && camDist > 2100) {
            if (lbl) lbl.style.display = 'none';
            continue;
          }

          if (!lbl) {
            lbl = document.createElement('button');
            lbl.type = 'button';
            lbl.className =
              'pointer-events-auto absolute top-0 left-0 -translate-x-1/2 -translate-y-full px-2 py-0.5 rounded text-[11px] font-mono-tabular whitespace-nowrap border transition-colors cursor-pointer shadow-md';
            lbl.addEventListener('pointerdown', (e) => e.stopPropagation());
            lbl.addEventListener('pointerup', (e) => e.stopPropagation());
            lbl.addEventListener('click', (e) => {
              e.stopPropagation();
              callbacksRef.current.onSelectFlight(inst.id);
            });
            labelsLayerRef.current.appendChild(lbl);
            labelElements.set(inst.id, lbl);
          }

          const altText = inst.data.onGround
            ? 'GND'
            : `${Math.round(inst.data.altitudeFt / 100).toString().padStart(3, '0')}`;
          const displayFlight = inst.data.flightNumber || inst.data.callsign;
          const modelShort = inst.data.aircraftType ? ` · ${inst.data.aircraftType}` : '';
          const desiredText = `${displayFlight}${modelShort} · FL${altText}`;
          if (lbl.textContent !== desiredText) {
            lbl.textContent = desiredText;
          }

          lbl.style.display = 'block';
          lbl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
          if (isSelected) {
            lbl.style.backgroundColor = 'rgba(14, 165, 233, 0.96)';
            lbl.style.borderColor = 'rgba(224, 242, 254, 0.95)';
            lbl.style.color = '#ffffff';
            lbl.style.zIndex = '28';
          } else {
            lbl.style.backgroundColor = 'rgba(9, 13, 22, 0.88)';
            lbl.style.borderColor = inst.data.airlineColor;
            lbl.style.color = '#f1f5f9';
            lbl.style.zIndex = '16';
          }
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      frameId = window.setTimeout(tick, 16);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cameraPoseRef.current.pos.copy(camera.position);
      cameraPoseRef.current.target.copy(controls.target);

      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      timer.dispose();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('contextmenu', preventContextMenu);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      for (const inst of aircraftMap.values()) inst.dispose();
      aircraftMap.clear();
      for (const lbl of labelElements.values()) lbl.remove();
      labelElements.clear();
      for (const el of landmarkElements.values()) el.remove();
      landmarkElements.clear();
      sharedAircraft.dispose();
      weatherSystem.dispose();
      airport.dispose();
      envTex?.dispose();
      controls.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [graphicsQuality, activeAirport.icao]);

  useEffect(() => {
    syncFlightsRef.current?.(flights, flightsTimestamp);
  }, [flights, flightsTimestamp]);

  useEffect(() => {
    applyLightingRef.current?.(lightingMode, weather);
    if (lightingMode !== 'live') return;
    const solarTimer = window.setInterval(() => {
      applyLightingRef.current?.('live', stateRef.current.weather);
    }, 60_000);
    return () => window.clearInterval(solarTimer);
  }, [lightingMode, weather]);

  useEffect(() => {
    if (!cameraCommand) return;
    const preset = getAirportCameraPresets(activeAirport).find((p) => p.id === cameraCommand.presetId);
    if (!preset) return;
    cameraTransitionRef.current.pos.set(...preset.position);
    cameraTransitionRef.current.target.set(...preset.target);
    cameraTransitionRef.current.active = true;
  }, [cameraCommand, activeAirport]);

  useEffect(() => {
    if (!focusFlightSeq || !selectedFlightId) return;
    const inst = aircraftMapRef.current.get(selectedFlightId);
    if (!inst) return;
    cameraTransitionRef.current.target.set(inst.currentX, inst.currentY, inst.currentZ);
    cameraTransitionRef.current.pos.set(
      inst.currentX + 12,
      Math.max(4.5, inst.currentY + 6.5),
      inst.currentZ + 14,
    );
    cameraTransitionRef.current.active = true;
  }, [focusFlightSeq, selectedFlightId]);

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#070B12] text-slate-200 p-8">
        <div className="max-w-md border border-white/10 bg-[#0B101B] rounded-xl p-6 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-white">
            Contexto WebGL suspendido
          </h2>
          <p className="text-sm text-slate-400">
            El navegador suspendió temporalmente la aceleración gráfica 3D para {activeAirport.shortName}.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-sm font-medium bg-sky-500 text-white rounded-lg hover:bg-sky-400 transition-colors cursor-pointer"
          >
            Recargar visor 3D
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
      <div
        ref={landmarksLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      />
      <div
        ref={labelsLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      />
    </div>
  );
}
