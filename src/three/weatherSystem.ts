import * as THREE from 'three';
import type { GraphicsQuality, WeatherConditionCode } from '../types/flight.ts';

export type SolarPhase = 'day' | 'dusk' | 'night';

export interface SolarState {
  phase: SolarPhase;
  elevationDeg: number;
  azimuthDeg: number;
  /** Normalized world-space sun direction (+X east, +Y up, -Z north) */
  sunDir: [number, number, number];
  /** Smooth 0..1 daylight factor (0 = full night, 1 = high day) */
  dayFactor: number;
  /** Smooth 0..1 twilight/golden-hour factor (peaks near sunrise/sunset) */
  twilightFactor: number;
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Computes real-time solar position (elevation & azimuth) for any airport lat/lon and UTC timestamp.
 * Scene convention: +X = East, +Y = Up, -Z = North.
 */
export function computeSolarState(latDeg: number, lonDeg: number, date: Date = new Date()): SolarState {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / 86_400_000) + 1;
  const utcHours =
    date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;

  // Fractional year gamma (radians)
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (utcHours - 12) / 24);

  // Equation of time (minutes)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Solar declination (radians)
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  // True solar time (minutes)
  let trueSolarTime = utcHours * 60 + eqTime + 4 * lonDeg;
  trueSolarTime = ((trueSolarTime % 1440) + 1440) % 1440;

  // Hour angle (degrees, negative in morning, positive in afternoon)
  const hourAngleDeg = trueSolarTime / 4 - 180;
  const hourAngleRad = hourAngleDeg * DEG2RAD;
  const latRad = latDeg * DEG2RAD;

  const sinElev =
    Math.sin(latRad) * Math.sin(decl) +
    Math.cos(latRad) * Math.cos(decl) * Math.cos(hourAngleRad);
  const clampedSinElev = Math.max(-1, Math.min(1, sinElev));
  const elevRad = Math.asin(clampedSinElev);
  const elevationDeg = elevRad * RAD2DEG;

  const cosElev = Math.max(0.0001, Math.cos(elevRad));
  const cosAz = (Math.sin(decl) - Math.sin(latRad) * clampedSinElev) / (Math.cos(latRad) * cosElev);
  let azimuthDeg = Math.acos(Math.max(-1, Math.min(1, cosAz))) * RAD2DEG;
  if (hourAngleDeg > 0) {
    azimuthDeg = 360 - azimuthDeg;
  }

  const azRad = azimuthDeg * DEG2RAD;
  // Keep sun above horizon slightly during deep night only for directional moonlight fallback;
  // callers use phase/elevationDeg to decide sun vs moon.
  const sunX = Math.cos(elevRad) * Math.sin(azRad);
  const sunY = Math.sin(elevRad);
  const sunZ = -Math.cos(elevRad) * Math.cos(azRad);

  let phase: SolarPhase;
  if (elevationDeg > 10.5) {
    phase = 'day';
  } else if (elevationDeg >= -5.5) {
    phase = 'dusk';
  } else {
    phase = 'night';
  }

  const dayFactor = THREE.MathUtils.clamp((elevationDeg + 6) / 24, 0, 1);
  // Peaks around elevation 1..3 deg (golden hour / sunrise / sunset)
  const twilightFactor = THREE.MathUtils.clamp(1 - Math.abs(elevationDeg - 2) / 11, 0, 1);

  return {
    phase,
    elevationDeg,
    azimuthDeg,
    sunDir: [sunX, sunY, sunZ],
    dayFactor,
    twilightFactor,
  };
}

function createSoftCircleTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.7, 'rgba(240, 248, 255, 0.22)');
  grad.addColorStop(1.0, 'rgba(240, 248, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCloudPuffTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Build organic multi-lobe cloud silhouette with soft radial puffs
  const puffs = [
    { x: 0.50, y: 0.52, r: 0.34, a: 0.62 },
    { x: 0.34, y: 0.54, r: 0.26, a: 0.52 },
    { x: 0.66, y: 0.53, r: 0.27, a: 0.52 },
    { x: 0.43, y: 0.42, r: 0.24, a: 0.48 },
    { x: 0.59, y: 0.43, r: 0.22, a: 0.46 },
    { x: 0.25, y: 0.58, r: 0.19, a: 0.36 },
    { x: 0.75, y: 0.57, r: 0.20, a: 0.36 },
    { x: 0.50, y: 0.60, r: 0.28, a: 0.44 },
  ];

  for (const p of puffs) {
    const cx = p.x * size;
    const cy = p.y * size;
    const rad = p.r * size;
    const grad = ctx.createRadialGradient(cx, cy - rad * 0.12, rad * 0.08, cx, cy, rad);
    grad.addColorStop(0.0, `rgba(255, 255, 255, ${p.a})`);
    grad.addColorStop(0.55, `rgba(242, 246, 252, ${p.a * 0.55})`);
    grad.addColorStop(1.0, 'rgba(235, 240, 248, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface WeatherSystemUpdateParams {
  dt: number;
  elapsed: number;
  cameraPos: THREE.Vector3;
  enabled: boolean;
  conditionCode: WeatherConditionCode;
  cloudCoverPct: number | null;
  windDirDeg: number | null;
  windSpeedKt: number | null;
  solarPhase: SolarPhase;
}

export interface WeatherSystemHandle {
  root: THREE.Group;
  /** Updates rain, snow, clouds, mist, and storm lightning with zero per-frame heap allocations. Returns lightning flash 0..1. */
  update: (params: WeatherSystemUpdateParams) => number;
  dispose: () => void;
}

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createWeatherSystem(
  scene: THREE.Scene,
  quality: GraphicsQuality,
): WeatherSystemHandle {
  const root = new THREE.Group();
  root.name = 'WeatherSystemRoot';
  scene.add(root);

  const isLow = quality === 'low';
  const isHigh = quality === 'high';

  // --- 1. 3D Falling Rain Streaks (LineSegments around camera) ---
  const maxRainCount = isLow ? 950 : isHigh ? 3400 : 2200;
  const rainSpanXZ = 250;
  const rainSpanY = 175;
  const rainPositions = new Float32Array(maxRainCount * 2 * 3);
  const rainX = new Float32Array(maxRainCount);
  const rainY = new Float32Array(maxRainCount);
  const rainZ = new Float32Array(maxRainCount);
  const rainSpeedScale = new Float32Array(maxRainCount);

  for (let i = 0; i < maxRainCount; i++) {
    rainX[i] = (deterministicRand(i * 3 + 1) - 0.5) * rainSpanXZ;
    rainY[i] = deterministicRand(i * 3 + 2) * rainSpanY;
    rainZ[i] = (deterministicRand(i * 3 + 3) - 0.5) * rainSpanXZ;
    rainSpeedScale[i] = 0.8 + deterministicRand(i * 7 + 5) * 0.45;
  }

  const rainGeo = new THREE.BufferGeometry();
  const rainPosAttr = new THREE.BufferAttribute(rainPositions, 3);
  rainPosAttr.setUsage(THREE.DynamicDrawUsage);
  rainGeo.setAttribute('position', rainPosAttr);
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xcbe4ff,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const rainMesh = new THREE.LineSegments(rainGeo, rainMat);
  rainMesh.frustumCulled = false;
  rainMesh.visible = false;
  rainMesh.renderOrder = 22;
  root.add(rainMesh);

  // --- 2. 3D Snowfall Particles (Points around camera) ---
  const maxSnowCount = isLow ? 650 : isHigh ? 2200 : 1400;
  const snowSpanXZ = 240;
  const snowSpanY = 155;
  const snowPositions = new Float32Array(maxSnowCount * 3);
  const snowX = new Float32Array(maxSnowCount);
  const snowY = new Float32Array(maxSnowCount);
  const snowZ = new Float32Array(maxSnowCount);
  const snowPhase = new Float32Array(maxSnowCount);

  for (let i = 0; i < maxSnowCount; i++) {
    snowX[i] = (deterministicRand(i * 5 + 11) - 0.5) * snowSpanXZ;
    snowY[i] = deterministicRand(i * 5 + 12) * snowSpanY;
    snowZ[i] = (deterministicRand(i * 5 + 13) - 0.5) * snowSpanXZ;
    snowPhase[i] = deterministicRand(i * 5 + 14) * Math.PI * 2;
  }

  const softCircleTex = createSoftCircleTexture(64);
  const snowGeo = new THREE.BufferGeometry();
  const snowPosAttr = new THREE.BufferAttribute(snowPositions, 3);
  snowPosAttr.setUsage(THREE.DynamicDrawUsage);
  snowGeo.setAttribute('position', snowPosAttr);
  const snowMat = new THREE.PointsMaterial({
    map: softCircleTex,
    color: 0xf1f5f9,
    size: 1.55,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  snowPoints.visible = false;
  snowPoints.renderOrder = 22;
  root.add(snowPoints);

  // --- 3. 3D Procedural Cloud Deck ---
  const cloudTex = createCloudPuffTexture(256);
  const cloudCount = isLow ? 26 : isHigh ? 64 : 44;
  const cloudGeo = new THREE.PlaneGeometry(1, 1);
  cloudGeo.rotateX(Math.PI / 2); // Horizontal underside-visible deck

  const cloudMat = new THREE.MeshBasicMaterial({
    map: cloudTex,
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: true,
  });

  const cloudGroup = new THREE.Group();
  cloudGroup.visible = false;
  root.add(cloudGroup);

  const cloudMeshes: THREE.Mesh[] = [];
  const cloudBaseX = new Float32Array(cloudCount);
  const cloudBaseY = new Float32Array(cloudCount);
  const cloudBaseZ = new Float32Array(cloudCount);
  const cloudScaleX = new Float32Array(cloudCount);
  const cloudScaleZ = new Float32Array(cloudCount);
  const cloudSpread = 3600;

  for (let i = 0; i < cloudCount; i++) {
    const mesh = new THREE.Mesh(cloudGeo, cloudMat);
    const rx = (deterministicRand(i * 11 + 101) - 0.5) * cloudSpread;
    const rz = (deterministicRand(i * 11 + 102) - 0.5) * cloudSpread;
    const ry = 250 + deterministicRand(i * 11 + 103) * 160;
    const sx = 340 + deterministicRand(i * 11 + 104) * 520;
    const sz = sx * (0.68 + deterministicRand(i * 11 + 105) * 0.45);
    const rotY = deterministicRand(i * 11 + 106) * Math.PI * 2;

    cloudBaseX[i] = rx;
    cloudBaseY[i] = ry;
    cloudBaseZ[i] = rz;
    cloudScaleX[i] = sx;
    cloudScaleZ[i] = sz;

    mesh.position.set(rx, ry, rz);
    mesh.scale.set(sx, 1, sz);
    mesh.rotation.y = rotY;
    mesh.renderOrder = 8;
    cloudGroup.add(mesh);
    cloudMeshes.push(mesh);
  }

  // --- 4. Low-Altitude Fog / Mist Wisps ---
  const mistCount = isLow ? 16 : isHigh ? 36 : 26;
  const mistPositions = new Float32Array(mistCount * 3);
  const mistX = new Float32Array(mistCount);
  const mistY = new Float32Array(mistCount);
  const mistZ = new Float32Array(mistCount);
  const mistSpread = 1600;

  for (let i = 0; i < mistCount; i++) {
    mistX[i] = (deterministicRand(i * 13 + 201) - 0.5) * mistSpread;
    mistY[i] = 14 + deterministicRand(i * 13 + 202) * 38;
    mistZ[i] = (deterministicRand(i * 13 + 203) - 0.5) * mistSpread;
    mistPositions[i * 3] = mistX[i];
    mistPositions[i * 3 + 1] = mistY[i];
    mistPositions[i * 3 + 2] = mistZ[i];
  }

  const mistGeo = new THREE.BufferGeometry();
  const mistPosAttr = new THREE.BufferAttribute(mistPositions, 3);
  mistPosAttr.setUsage(THREE.DynamicDrawUsage);
  mistGeo.setAttribute('position', mistPosAttr);
  const mistMat = new THREE.PointsMaterial({
    map: cloudTex,
    color: 0xdbe6f0,
    size: 290,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false,
  });
  const mistPoints = new THREE.Points(mistGeo, mistMat);
  mistPoints.frustumCulled = false;
  mistPoints.visible = false;
  mistPoints.renderOrder = 14;
  root.add(mistPoints);

  // --- 5. Thunderstorm Lightning Flash Light ---
  const flashLight = new THREE.DirectionalLight(0xdbeafe, 0);
  flashLight.position.set(220, 620, -180);
  root.add(flashLight);

  let nextLightningAt = 6.5;
  let lightningTimer = 0;
  let lightningDuration = 0.34;
  let currentCloudDriftX = 0;
  let currentCloudDriftZ = 0;

  // Reusable color objects (zero GC)
  const _cloudTargetColor = new THREE.Color();
  const _mistTargetColor = new THREE.Color();
  const _rainTargetColor = new THREE.Color();
  const _flashTintColor = new THREE.Color(0xdbeafe);

  const wrapAround = (value: number, center: number, span: number): number => {
    const half = span * 0.5;
    let delta = value - center;
    if (delta > half || delta < -half) {
      delta = ((((delta + half) % span) + span) % span) - half;
      return center + delta;
    }
    return value;
  };

  const update = (params: WeatherSystemUpdateParams): number => {
    const {
      dt,
      elapsed,
      cameraPos,
      enabled,
      conditionCode,
      cloudCoverPct,
      windDirDeg,
      windSpeedKt,
      solarPhase,
    } = params;

    if (!enabled) {
      rainMesh.visible = false;
      snowPoints.visible = false;
      cloudGroup.visible = false;
      mistPoints.visible = false;
      flashLight.intensity = 0;
      return 0;
    }

    // Wind vector (blows TOWARD windDir + 180)
    const wDirRad = ((windDirDeg ?? 230) * DEG2RAD);
    const wSpeed = Math.min(45, Math.max(2, windSpeedKt ?? 8));
    const windUnitX = -Math.sin(wDirRad);
    const windUnitZ = Math.cos(wDirRad);

    // --- Lightning during storm ---
    let flashIntensity = 0;
    if (conditionCode === 'storm') {
      if (elapsed >= nextLightningAt) {
        lightningTimer = 0.001;
        lightningDuration = 0.28 + deterministicRand(Math.floor(elapsed * 10)) * 0.18;
        nextLightningAt = elapsed + 6.5 + deterministicRand(Math.floor(elapsed * 3) + 17) * 9.5;
      }
      if (lightningTimer > 0) {
        lightningTimer += dt;
        const p = lightningTimer / lightningDuration;
        if (p >= 1) {
          lightningTimer = 0;
        } else {
          // Realistic double-pulse strike profile
          const pulse1 = Math.exp(-Math.pow((p - 0.14) / 0.08, 2));
          const pulse2 = 0.72 * Math.exp(-Math.pow((p - 0.56) / 0.13, 2));
          flashIntensity = Math.min(1, pulse1 + pulse2);
        }
      }
      flashLight.intensity = flashIntensity * 4.2;
    } else {
      lightningTimer = 0;
      flashLight.intensity = 0;
    }

    // --- Rain System ---
    const isRaining =
      conditionCode === 'drizzle' ||
      conditionCode === 'rain' ||
      conditionCode === 'heavy-rain' ||
      conditionCode === 'storm';

    if (isRaining) {
      rainMesh.visible = true;
      const densityFactor =
        conditionCode === 'drizzle'
          ? 0.34
          : conditionCode === 'rain'
            ? 0.72
            : 1.0;
      const activeCount = Math.max(200, Math.floor(maxRainCount * densityFactor));
      rainGeo.setDrawRange(0, activeCount * 2);

      const fallSpeed =
        conditionCode === 'drizzle'
          ? 48
          : conditionCode === 'rain'
            ? 84
            : conditionCode === 'heavy-rain'
              ? 112
              : 124;
      const streakLen =
        conditionCode === 'drizzle'
          ? 1.9
          : conditionCode === 'rain'
            ? 3.6
            : conditionCode === 'heavy-rain'
              ? 5.0
              : 5.6;

      const windTiltFactor = (wSpeed / 22) * (conditionCode === 'storm' ? 1.45 : 0.95);
      const driftVx = windUnitX * (10 + wSpeed * 0.65);
      const driftVz = windUnitZ * (10 + wSpeed * 0.65);
      const tiltX = windUnitX * streakLen * 0.32 * windTiltFactor;
      const tiltZ = windUnitZ * streakLen * 0.32 * windTiltFactor;

      // Keep rain volume centered on camera XZ and anchored around camera Y (never below ground)
      const centerX = cameraPos.x;
      const centerZ = cameraPos.z;
      const minY = Math.max(0, cameraPos.y - rainSpanY * 0.55);
      const maxY = minY + rainSpanY;

      if (solarPhase === 'night') {
        _rainTargetColor.setHex(0x94b8db);
        rainMat.opacity = conditionCode === 'drizzle' ? 0.24 : conditionCode === 'rain' ? 0.38 : 0.48;
      } else if (solarPhase === 'dusk') {
        _rainTargetColor.setHex(0xd6c7c2);
        rainMat.opacity = conditionCode === 'drizzle' ? 0.28 : conditionCode === 'rain' ? 0.44 : 0.55;
      } else {
        _rainTargetColor.setHex(0xdbeafe);
        rainMat.opacity = conditionCode === 'drizzle' ? 0.3 : conditionCode === 'rain' ? 0.48 : 0.6;
      }
      if (flashIntensity > 0.05) {
        rainMat.opacity = Math.min(0.85, rainMat.opacity + flashIntensity * 0.28);
      }
      rainMat.color.copy(_rainTargetColor);

      const arr = rainPositions;
      for (let i = 0; i < activeCount; i++) {
        const spd = fallSpeed * rainSpeedScale[i];
        let x = rainX[i] + driftVx * dt;
        let y = rainY[i] - spd * dt;
        let z = rainZ[i] + driftVz * dt;

        x = wrapAround(x, centerX, rainSpanXZ);
        z = wrapAround(z, centerZ, rainSpanXZ);
        if (y < minY || y > maxY) {
          y = maxY - ((minY - y) % rainSpanY + rainSpanY) % rainSpanY;
        }

        rainX[i] = x;
        rainY[i] = y;
        rainZ[i] = z;

        const idx = i * 6;
        arr[idx] = x;
        arr[idx + 1] = y;
        arr[idx + 2] = z;
        arr[idx + 3] = x + tiltX;
        arr[idx + 4] = y + streakLen;
        arr[idx + 5] = z + tiltZ;
      }
      rainPosAttr.needsUpdate = true;
    } else {
      rainMesh.visible = false;
    }

    // --- Snow System ---
    if (conditionCode === 'snow') {
      snowPoints.visible = true;
      const centerX = cameraPos.x;
      const centerZ = cameraPos.z;
      const minY = Math.max(0, cameraPos.y - snowSpanY * 0.55);
      const maxY = minY + snowSpanY;

      const driftVx = windUnitX * (4 + wSpeed * 0.35);
      const driftVz = windUnitZ * (4 + wSpeed * 0.35);

      snowMat.color.setHex(solarPhase === 'night' ? 0xcbd5e1 : solarPhase === 'dusk' ? 0xfce7d6 : 0xffffff);
      snowMat.opacity = solarPhase === 'night' ? 0.68 : 0.88;

      const arr = snowPositions;
      for (let i = 0; i < maxSnowCount; i++) {
        const ph = snowPhase[i];
        const flutterX = Math.sin(elapsed * 1.4 + ph) * 3.2;
        const flutterZ = Math.cos(elapsed * 1.15 + ph * 1.3) * 3.2;
        let x = snowX[i] + (driftVx + flutterX) * dt;
        let y = snowY[i] - (10.5 + (i % 5) * 1.4) * dt;
        let z = snowZ[i] + (driftVz + flutterZ) * dt;

        x = wrapAround(x, centerX, snowSpanXZ);
        z = wrapAround(z, centerZ, snowSpanXZ);
        if (y < minY || y > maxY) {
          y = maxY - ((minY - y) % snowSpanY + snowSpanY) % snowSpanY;
        }

        snowX[i] = x;
        snowY[i] = y;
        snowZ[i] = z;

        const idx = i * 3;
        arr[idx] = x;
        arr[idx + 1] = y;
        arr[idx + 2] = z;
      }
      snowPosAttr.needsUpdate = true;
    } else {
      snowPoints.visible = false;
    }

    // --- Volumetric Cloud Deck ---
    let effectiveCover = cloudCoverPct ?? 0;
    if (conditionCode === 'clear') {
      effectiveCover = Math.min(effectiveCover, 12);
    } else if (conditionCode === 'partly-cloudy') {
      effectiveCover = Math.max(effectiveCover, 42);
    } else if (conditionCode === 'cloudy' || conditionCode === 'drizzle') {
      effectiveCover = Math.max(effectiveCover, 82);
    } else if (
      conditionCode === 'rain' ||
      conditionCode === 'heavy-rain' ||
      conditionCode === 'storm' ||
      conditionCode === 'snow'
    ) {
      effectiveCover = Math.max(effectiveCover, 94);
    } else if (conditionCode === 'fog') {
      effectiveCover = Math.max(effectiveCover, 70);
    }

    const visibleClouds =
      conditionCode === 'clear' && effectiveCover < 15
        ? 0
        : Math.min(cloudCount, Math.max(6, Math.round((effectiveCover / 100) * cloudCount)));

    if (visibleClouds > 0) {
      cloudGroup.visible = true;
      const cloudDriftSpeed = 2.6 + wSpeed * 0.28;
      currentCloudDriftX += windUnitX * cloudDriftSpeed * dt;
      currentCloudDriftZ += windUnitZ * cloudDriftSpeed * dt;

      const isStormy = conditionCode === 'storm' || conditionCode === 'heavy-rain';
      const isRainyOrOvercast =
        conditionCode === 'rain' ||
        conditionCode === 'drizzle' ||
        conditionCode === 'cloudy' ||
        conditionCode === 'fog';

      if (solarPhase === 'night') {
        _cloudTargetColor.setHex(isStormy ? 0x111827 : isRainyOrOvercast ? 0x1e293b : 0x26354d);
      } else if (solarPhase === 'dusk') {
        _cloudTargetColor.setHex(isStormy ? 0x3b3342 : isRainyOrOvercast ? 0x7c6a6b : 0xf4b686);
      } else {
        _cloudTargetColor.setHex(
          isStormy ? 0x4b5563 : isRainyOrOvercast ? 0x94a3b8 : conditionCode === 'snow' ? 0xcbd5e1 : 0xf8fafc,
        );
      }
      if (flashIntensity > 0.02) {
        _cloudTargetColor.lerp(_flashTintColor, flashIntensity * 0.65);
      }
      cloudMat.color.copy(_cloudTargetColor);

      const baseOpacity =
        conditionCode === 'partly-cloudy'
          ? 0.44
          : conditionCode === 'cloudy'
            ? 0.62
            : isStormy
              ? 0.78
              : 0.68;
      cloudMat.opacity = solarPhase === 'night' ? baseOpacity * 0.72 : baseOpacity;

      const altDrop = isStormy || conditionCode === 'fog' ? -65 : isRainyOrOvercast ? -30 : 0;
      const halfSpread = cloudSpread * 0.5;
      for (let i = 0; i < cloudCount; i++) {
        const mesh = cloudMeshes[i];
        if (i >= visibleClouds) {
          mesh.visible = false;
          continue;
        }
        mesh.visible = true;
        const wrappedX =
          ((((cloudBaseX[i] + currentCloudDriftX + halfSpread) % cloudSpread) + cloudSpread) %
            cloudSpread) -
          halfSpread;
        const wrappedZ =
          ((((cloudBaseZ[i] + currentCloudDriftZ + halfSpread) % cloudSpread) + cloudSpread) %
            cloudSpread) -
          halfSpread;
        mesh.position.set(wrappedX, cloudBaseY[i] + altDrop, wrappedZ);
        mesh.scale.set(
          cloudScaleX[i] * (isRainyOrOvercast || isStormy ? 1.25 : 1.0),
          1,
          cloudScaleZ[i] * (isRainyOrOvercast || isStormy ? 1.25 : 1.0),
        );
      }
    } else {
      cloudGroup.visible = false;
    }

    // --- Low-Altitude Mist / Fog Layer ---
    const showMist =
      conditionCode === 'fog' ||
      conditionCode === 'heavy-rain' ||
      conditionCode === 'storm' ||
      conditionCode === 'snow';
    if (showMist) {
      mistPoints.visible = true;
      if (solarPhase === 'night') {
        _mistTargetColor.setHex(0x1e293b);
      } else if (solarPhase === 'dusk') {
        _mistTargetColor.setHex(0xc99c83);
      } else {
        _mistTargetColor.setHex(conditionCode === 'fog' ? 0xdde6ee : 0xb8c6d4);
      }
      mistMat.color.copy(_mistTargetColor);
      mistMat.opacity =
        conditionCode === 'fog'
          ? solarPhase === 'night'
            ? 0.24
            : 0.34
          : solarPhase === 'night'
            ? 0.1
            : 0.15;

      const mistDriftX = windUnitX * (1.8 + wSpeed * 0.15) * dt;
      const mistDriftZ = windUnitZ * (1.8 + wSpeed * 0.15) * dt;
      const arr = mistPositions;
      for (let i = 0; i < mistCount; i++) {
        mistX[i] = wrapAround(mistX[i] + mistDriftX, cameraPos.x, mistSpread);
        mistZ[i] = wrapAround(mistZ[i] + mistDriftZ, cameraPos.z, mistSpread);
        const idx = i * 3;
        arr[idx] = mistX[i];
        arr[idx + 1] = mistY[i] + Math.sin(elapsed * 0.35 + i) * 2.2;
        arr[idx + 2] = mistZ[i];
      }
      mistPosAttr.needsUpdate = true;
    } else {
      mistPoints.visible = false;
    }

    return flashIntensity;
  };

  const dispose = () => {
    rainGeo.dispose();
    rainMat.dispose();
    snowGeo.dispose();
    snowMat.dispose();
    softCircleTex.dispose();
    cloudGeo.dispose();
    cloudMat.dispose();
    cloudTex.dispose();
    mistGeo.dispose();
    mistMat.dispose();
    scene.remove(root);
  };

  return { root, update, dispose };
}
