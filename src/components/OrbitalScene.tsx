import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { OrbitalFallback } from './OrbitalFallback';

interface OrbitalSceneProps {
  isDark: boolean;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _tempMatrix = new THREE.Matrix4();
const _tempQuat = new THREE.Quaternion();
const _tempPos = new THREE.Vector3();
const _tempScale = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);

// Real global hub coordinates [lon, lat, weight] for subtle night-side city beacons
const GLOBAL_HUBS: Array<[number, number, number]> = [
  [104.92, 11.55, 1.0], // Phnom Penh
  [100.50, 13.75, 0.9], // Bangkok
  [103.82, 1.35, 1.0],  // Singapore
  [106.63, 10.82, 0.85], // Ho Chi Minh City
  [105.85, 21.03, 0.75], // Hanoi
  [101.69, 3.14, 0.8],  // Kuala Lumpur
  [106.85, -6.21, 0.8], // Jakarta
  [120.98, 14.60, 0.8], // Manila
  [139.69, 35.69, 1.0], // Tokyo
  [126.98, 37.57, 0.95], // Seoul
  [121.47, 31.23, 1.0], // Shanghai
  [114.17, 22.32, 0.9], // Hong Kong
  [116.41, 39.90, 0.95], // Beijing
  [77.21, 28.61, 0.95], // Delhi
  [72.88, 19.08, 0.9],  // Mumbai
  [55.27, 25.20, 0.95], // Dubai
  [37.62, 55.75, 0.85], // Moscow
  [28.98, 41.01, 0.8],  // Istanbul
  [31.24, 30.04, 0.8],  // Cairo
  [13.40, 52.52, 0.85], // Berlin
  [2.35, 48.86, 0.95],  // Paris
  [-0.13, 51.51, 1.0],  // London
  [-3.70, 40.42, 0.8],  // Madrid
  [12.50, 41.90, 0.8],  // Rome
  [28.05, -26.20, 0.75], // Johannesburg
  [3.38, 6.52, 0.75],   // Lagos
  [-74.01, 40.71, 1.0], // New York
  [-87.63, 41.88, 0.85], // Chicago
  [-122.42, 37.77, 0.95], // San Francisco
  [-118.24, 34.05, 0.9], // Los Angeles
  [-79.38, 43.65, 0.8], // Toronto
  [-99.13, 19.43, 0.85], // Mexico City
  [-46.63, -23.55, 0.9], // São Paulo
  [-58.38, -34.60, 0.8], // Buenos Aires
  [151.21, -33.87, 0.9], // Sydney
  [144.96, -37.81, 0.75], // Melbourne
];

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amplitude = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

function traceStrokeRing(
  ctx: CanvasRenderingContext2D,
  ring: number[][],
  width: number,
  height: number
) {
  if (!ring.length) return;
  let prevLon = ring[0][0];
  ctx.moveTo(lonToX(prevLon, width), latToY(ring[0][1], height));
  for (let i = 1; i < ring.length; i++) {
    const lon = ring[i][0];
    const lat = ring[i][1];
    // For stroke paths, moveTo cleanly skips the ±180° seam with no closing line
    if (Math.abs(lon - prevLon) > 180) {
      ctx.moveTo(lonToX(lon, width), latToY(lat, height));
    } else {
      ctx.lineTo(lonToX(lon, width), latToY(lat, height));
    }
    prevLon = lon;
  }
}

function traceStrokeGeometry(
  ctx: CanvasRenderingContext2D,
  geometry: GeoJSON.Geometry | null | undefined,
  width: number,
  height: number
) {
  if (!geometry) return;
  if (geometry.type === 'Polygon') {
    for (const ring of geometry.coordinates) {
      traceStrokeRing(ctx, ring, width, height);
    }
  } else if (geometry.type === 'MultiPolygon') {
    for (const polygon of geometry.coordinates) {
      for (const ring of polygon) {
        traceStrokeRing(ctx, ring, width, height);
      }
    }
  } else if (geometry.type === 'LineString') {
    traceStrokeRing(ctx, geometry.coordinates, width, height);
  } else if (geometry.type === 'MultiLineString') {
    for (const line of geometry.coordinates) {
      traceStrokeRing(ctx, line, width, height);
    }
  } else if (geometry.type === 'GeometryCollection') {
    for (const child of geometry.geometries) {
      traceStrokeGeometry(ctx, child, width, height);
    }
  }
}

/**
 * Unwraps a closed polygon ring continuously across the ±180° antimeridian so Canvas
 * fills never split Eurasia, Russia, Fiji, or Antarctica into open subpaths with
 * diagonal closing artifacts across continents.
 */
function traceFillRing(
  ctx: CanvasRenderingContext2D,
  ring: number[][],
  width: number,
  height: number
) {
  if (ring.length < 3) return;

  // Build continuous unwrapped longitudes
  const unwrapped: Array<[number, number]> = [[ring[0][0], ring[0][1]]];
  let minLon = ring[0][0];
  let maxLon = ring[0][0];
  let maxLat = ring[0][1];

  for (let i = 1; i < ring.length; i++) {
    const prevLon = unwrapped[i - 1][0];
    let lon = ring[i][0];
    const lat = ring[i][1];
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    unwrapped.push([lon, lat]);
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat > maxLat) maxLat = lat;
  }

  // Antarctica main continental ring spans all 360° continuously in the far south
  if (maxLon - minLon >= 300 && maxLat < -50) {
    ctx.moveTo(lonToX(unwrapped[0][0], width), latToY(unwrapped[0][1], height));
    for (let i = 1; i < unwrapped.length - 1; i++) {
      ctx.lineTo(lonToX(unwrapped[i][0], width), latToY(unwrapped[i][1], height));
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    return;
  }

  // Draw primary ring and any wrapped copy if it crosses ±180°
  const shifts = [0];
  if (maxLon > 180) shifts.push(-360);
  if (minLon < -180) shifts.push(360);

  for (const shift of shifts) {
    ctx.moveTo(lonToX(unwrapped[0][0] + shift, width), latToY(unwrapped[0][1], height));
    for (let i = 1; i < unwrapped.length; i++) {
      ctx.lineTo(lonToX(unwrapped[i][0] + shift, width), latToY(unwrapped[i][1], height));
    }
    ctx.closePath();
  }
}

function fillCountryFeatures(
  ctx: CanvasRenderingContext2D,
  features: GeoJSON.Feature[],
  width: number,
  height: number,
  fillStyle: string | CanvasGradient
) {
  ctx.fillStyle = fillStyle;
  for (const feat of features) {
    const geom = feat.geometry;
    if (!geom) continue;
    const polys =
      geom.type === 'Polygon'
        ? [geom.coordinates]
        : geom.type === 'MultiPolygon'
          ? geom.coordinates
          : [];
    for (const polygon of polys) {
      ctx.beginPath();
      for (const ring of polygon) {
        traceFillRing(ctx, ring, width, height);
      }
      ctx.fill('evenodd');
    }
  }
}

interface EarthThemeMaps {
  albedoMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

interface EarthSharedData {
  width: number;
  height: number;
  countriesGeo: GeoJSON.FeatureCollection;
  borderMesh: GeoJSON.MultiLineString;
  coastMesh: GeoJSON.MultiLineString;
}

function createThemeSurfaceMaps(
  shared: EarthSharedData,
  maxAnisotropy: number,
  isDark: boolean
): EarthThemeMaps {
  const { width, height, countriesGeo, borderMesh, coastMesh } = shared;

  // 1. Albedo canvas
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const oceanGrad = aCtx.createLinearGradient(0, 0, 0, height);
  if (isDark) {
    // Obsidian ocean (unchanged)
    oceanGrad.addColorStop(0, '#141822');
    oceanGrad.addColorStop(0.14, '#0c0f16');
    oceanGrad.addColorStop(0.5, '#080a10');
    oceanGrad.addColorStop(0.86, '#0c0f16');
    oceanGrad.addColorStop(1, '#141822');
  } else {
    // Rich brushed steel-slate ocean so the lit sphere stays clearly distinct from #e8ebf0
    oceanGrad.addColorStop(0, '#8e9aae');
    oceanGrad.addColorStop(0.18, '#738096');
    oceanGrad.addColorStop(0.5, '#5e6b82');
    oceanGrad.addColorStop(0.82, '#738096');
    oceanGrad.addColorStop(1, '#8e9aae');
  }
  aCtx.fillStyle = oceanGrad;
  aCtx.fillRect(0, 0, width, height);

  // Subtle lat/lon graticule over oceans
  aCtx.strokeStyle = isDark ? 'rgba(201, 205, 210, 0.06)' : 'rgba(220, 226, 238, 0.14)';
  aCtx.lineWidth = 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = latToY(lat, height);
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(width, y);
    aCtx.stroke();
  }
  for (let lon = -150; lon <= 180; lon += 30) {
    const x = lonToX(lon, width);
    aCtx.beginPath();
    aCtx.moveTo(x, 0);
    aCtx.lineTo(x, height);
    aCtx.stroke();
  }

  // Real Natural Earth continents
  const landTone = aCtx.createLinearGradient(0, 0, 0, height);
  if (isDark) {
    landTone.addColorStop(0, '#a6acb8');
    landTone.addColorStop(0.14, '#5a606e');
    landTone.addColorStop(0.5, '#3b404c');
    landTone.addColorStop(0.84, '#5a606e');
    landTone.addColorStop(1, '#aeb4c0');
  } else {
    // Deep obsidian-charcoal continents for crisp landmark separation on light theme
    landTone.addColorStop(0, '#3f4859');
    landTone.addColorStop(0.18, '#29303f');
    landTone.addColorStop(0.5, '#1a202c');
    landTone.addColorStop(0.82, '#29303f');
    landTone.addColorStop(1, '#3f4859');
  }
  fillCountryFeatures(aCtx, countriesGeo.features, width, height, landTone);

  // Subtle interior country border hairlines (lighter shade of the landmass itself, matching Dark Mode)
  aCtx.beginPath();
  traceStrokeGeometry(aCtx, borderMesh, width, height);
  aCtx.strokeStyle = isDark ? 'rgba(228, 228, 231, 0.22)' : 'rgba(140, 154, 178, 0.36)';
  aCtx.lineWidth = isDark ? 1.1 : 1.1;
  aCtx.stroke();

  // Crisp coastlines
  aCtx.beginPath();
  traceStrokeGeometry(aCtx, coastMesh, width, height);
  aCtx.strokeStyle = isDark ? 'rgba(229, 228, 226, 0.5)' : 'rgba(12, 16, 24, 0.72)';
  aCtx.lineWidth = isDark ? 1.5 : 1.4;
  aCtx.stroke();

  // 2. Emissive map (subtle crimson coastline accent & crisp real global hub pinpoints)
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  eCtx.beginPath();
  traceStrokeGeometry(eCtx, coastMesh, width, height);
  eCtx.strokeStyle = isDark ? 'rgba(185, 16, 48, 0.24)' : 'rgba(185, 16, 48, 0.18)';
  eCtx.lineWidth = 1.1;
  eCtx.stroke();

  for (let i = 0; i < GLOBAL_HUBS.length; i++) {
    const [lon, lat, weight] = GLOBAL_HUBS[i];
    const x = lonToX(lon, width);
    const y = latToY(lat, height);
    const radius = 2.6 + weight * 2.4;
    const grad = eCtx.createRadialGradient(x, y, 0.4, x, y, radius);
    const isCrimsonNode = i === 0 || i === 2 || i === 8 || i === 21 || i === 26;
    if (isCrimsonNode) {
      grad.addColorStop(0, 'rgba(255, 84, 112, 0.92)');
      grad.addColorStop(0.45, 'rgba(185, 16, 48, 0.48)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      grad.addColorStop(0, 'rgba(229, 228, 226, 0.78)');
      grad.addColorStop(0.48, 'rgba(185, 16, 48, 0.18)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    eCtx.fillStyle = grad;
    eCtx.beginPath();
    eCtx.arc(x, y, radius, 0, Math.PI * 2);
    eCtx.fill();
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  return { albedoMap, emissiveMap };
}

function createEarthTextures(maxAnisotropy: number, initialIsDark: boolean) {
  const width = 2048;
  const height = 1024;

  const topology = worldAtlas as unknown as Topology<{
    countries: GeometryCollection;
    land: GeometryCollection;
  }>;
  const countriesGeo = feature(topology, topology.objects.countries);
  const borderMesh = mesh(topology, topology.objects.countries, (a, b) => a !== b);
  const coastMesh = mesh(topology, topology.objects.land);

  const shared: EarthSharedData = { width, height, countriesGeo, borderMesh, coastMesh };

  // Roughness map (satin oceans with single natural solar sheen, matte continents)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#999999'; // ~0.60 roughness prevents blotchy multi-panel studio reflections
  rCtx.fillRect(0, 0, width, height);
  fillCountryFeatures(rCtx, countriesGeo.features, width, height, '#ebebeb');

  // Bump map (raised continental shelves + subtle border relief)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, width, height);
  fillCountryFeatures(bCtx, countriesGeo.features, width, height, '#c8c8c8');
  bCtx.beginPath();
  traceStrokeGeometry(bCtx, coastMesh, width, height);
  bCtx.strokeStyle = '#ffffff';
  bCtx.lineWidth = 2;
  bCtx.stroke();

  // Delicate atmospheric cloud veil
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 512;
  cloudCanvas.height = 256;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  const cloudImg = cloudCtx.createImageData(512, 256);
  for (let y = 0; y < 256; y++) {
    const v = y / 256;
    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const band = Math.sin(u * Math.PI * 2 * 2 + v * 4) * 0.14;
      const c = fbm(Math.cos(u * Math.PI * 2) * 2.2 + 3.1, v * 5.2 + band, 4);
      const alpha = Math.max(0, (c - 0.6) * 2.2);
      const idx = (y * 512 + x) * 4;
      cloudImg.data[idx] = 220;
      cloudImg.data[idx + 1] = 224;
      cloudImg.data[idx + 2] = 232;
      cloudImg.data[idx + 3] = Math.min(130, Math.round(alpha * 78));
    }
  }
  cloudCtx.putImageData(cloudImg, 0, 0);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.anisotropy = maxAnisotropy;

  let darkMaps: EarthThemeMaps | null = null;
  let lightMaps: EarthThemeMaps | null = null;

  const getThemeMaps = (dark: boolean): EarthThemeMaps => {
    if (dark) {
      if (!darkMaps) darkMaps = createThemeSurfaceMaps(shared, maxAnisotropy, true);
      return darkMaps;
    }
    if (!lightMaps) lightMaps = createThemeSurfaceMaps(shared, maxAnisotropy, false);
    return lightMaps;
  };

  const initialMaps = getThemeMaps(initialIsDark);

  const dispose = () => {
    darkMaps?.albedoMap.dispose();
    darkMaps?.emissiveMap.dispose();
    lightMaps?.albedoMap.dispose();
    lightMaps?.emissiveMap.dispose();
    roughnessMap.dispose();
    bumpMap.dispose();
    cloudMap.dispose();
  };

  return { initialMaps, getThemeMaps, roughnessMap, bumpMap, cloudMap, dispose };
}

export default function OrbitalScene({ isDark }: OrbitalSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(isDark);
  const updateThemeFnRef = useRef<((dark: boolean) => void) | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    themeRef.current = isDark;
    updateThemeFnRef.current?.(isDark);
  }, [isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL strictly from renderer string
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2');
    if (!probeGl) {
      setWebglUnavailable(true);
      return;
    }
    const debugInfo = probeGl.getExtension('WEBGL_debug_renderer_info');
    const gpuParam = debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER;
    const gpuName = String(probeGl.getParameter(gpuParam));
    probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio RoomEnvironment for crisp platinum metallic reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const assemblyScale = 0.84;
    const orbitalBoundingRadius = 2.34 * assemblyScale;

    const fitCameraToOrbital = (w: number, h: number) => {
      const aspect = Math.max(0.35, w / Math.max(1, h));
      camera.aspect = aspect;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const distV = orbitalBoundingRadius / Math.sin(vFov / 2);
      const distH = orbitalBoundingRadius / Math.sin(hFov / 2);
      const dist = Math.max(distV, distH) * 1.12;
      camera.position.set(0, 0.24, dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    fitCameraToOrbital(width, height);

    // Warm/cool balanced 3-point lighting with subtle crimson terminator rim
    const keyLight = new THREE.DirectionalLight(0xeef2f8, themeRef.current ? 2.8 : 2.3);
    keyLight.position.set(5.5, 3.2, 4.4);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      themeRef.current ? 0xcfd6e2 : 0xe6ebf3,
      themeRef.current ? 0x1a0b10 : 0x1a1f2c,
      themeRef.current ? 0.7 : 0.44
    );
    scene.add(hemiLight);

    const crimsonRimLight = new THREE.DirectionalLight(0xdc143c, themeRef.current ? 2.1 : 2.4);
    crimsonRimLight.position.set(-4.8, -1.2, -3.0);
    scene.add(crimsonRimLight);

    const rootGroup = new THREE.Group();
    rootGroup.scale.setScalar(assemblyScale);
    rootGroup.rotation.z = THREE.MathUtils.degToRad(14);
    scene.add(rootGroup);

    // Real Natural Earth PBR textures from bundled world-atlas TopoJSON
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createEarthTextures(maxAniso, themeRef.current);

    // 1. Primary Earth core (low envMapIntensity keeps RoomEnvironment reflections strictly on metal rings)
    const planetRadius = 1.48;
    const planetGeo = new THREE.SphereGeometry(planetRadius, 64, 64);
    const planetMat = new THREE.MeshStandardMaterial({
      map: textures.initialMaps.albedoMap,
      roughnessMap: textures.roughnessMap,
      bumpMap: textures.bumpMap,
      bumpScale: 0.02,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.initialMaps.emissiveMap,
      emissiveIntensity: themeRef.current ? 0.68 : 0.28,
      metalness: 0.08,
      roughness: 1.0,
      envMapIntensity: 0.12,
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    // Orient Eurasia, Middle East, Southeast Asia, and East Africa toward the initial viewport
    planetMesh.rotation.y = -Math.PI * 0.92;
    rootGroup.add(planetMesh);

    // 2. Delicate high-altitude veil cloud shell (kept subtle so coastlines stay crisp)
    const cloudGeo = new THREE.SphereGeometry(planetRadius * 1.016, 48, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: textures.cloudMap,
      transparent: true,
      opacity: themeRef.current ? 0.24 : 0.09,
      depthWrite: false,
      roughness: 0.95,
      metalness: 0.0,
      envMapIntensity: 0.08,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    rootGroup.add(cloudMesh);

    // 3. Fresnel atmospheric scattering shell (Platinum limb + Crimson terminator)
    const sunDirection = keyLight.position.clone().normalize();
    // Subtle Light-Mode-only optical rim contour hugging the sphere edge so landmarks pop off #e8ebf0
    const limbGeo = new THREE.SphereGeometry(planetRadius * 1.003, 64, 64);
    const limbMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: sunDirection },
        uSlateColor: { value: new THREE.Color(0x161b28) },
        uCrimsonColor: { value: new THREE.Color(0x9a0b28) },
      },
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        void main() {
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uSlateColor;
        uniform vec3 uCrimsonColor;
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float ndv = max(0.0, dot(viewDir, vNormalWorld));
          float rim = pow(1.0 - ndv, 3.0);
          float sunAlign = dot(vNormalWorld, uSunDir);
          float dayScatter = smoothstep(-0.35, 0.75, sunAlign);
          float terminatorBand = exp(-pow((sunAlign + 0.12) * 3.0, 2.0));
          vec3 rimColor = mix(uCrimsonColor, uSlateColor, dayScatter);
          rimColor = mix(rimColor, uCrimsonColor, clamp(terminatorBand * 0.72, 0.0, 1.0));
          float alpha = rim * (0.34 + 0.24 * dayScatter + 0.26 * terminatorBand);
          gl_FragColor = vec4(rimColor, clamp(alpha, 0.0, 0.58));
        }
      `,
      side: THREE.FrontSide,
      blending: THREE.NormalBlending,
      transparent: true,
      depthWrite: false,
    });
    const limbMesh = new THREE.Mesh(limbGeo, limbMat);
    limbMesh.visible = !themeRef.current;
    rootGroup.add(limbMesh);

    const atmoGeo = new THREE.SphereGeometry(planetRadius * 1.14, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: sunDirection },
        uPlatinumColor: { value: new THREE.Color(0xd2d7e0) },
        uCrimsonColor: { value: new THREE.Color(0xb81032) },
        uIntensity: { value: 1.05 },
      },
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        void main() {
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uPlatinumColor;
        uniform vec3 uCrimsonColor;
        uniform float uIntensity;
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;

        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float ndv = max(0.0, dot(viewDir, -vNormalWorld));
          float rim = 1.0 - ndv;
          float fresnel = pow(rim, 3.1);

          float sunAlign = dot(vNormalWorld, uSunDir);
          float dayScatter = smoothstep(-0.35, 0.75, sunAlign);
          float terminatorBand = exp(-pow((sunAlign + 0.12) * 3.1, 2.0));

          // Exact original dark-mode outer Fresnel ring used in both themes
          vec3 scatterColor = mix(uCrimsonColor * 0.9, uPlatinumColor, dayScatter);
          scatterColor += uCrimsonColor * terminatorBand * 0.95;
          float alpha = fresnel * (0.28 + 0.55 * dayScatter + 0.65 * terminatorBand) * uIntensity;
          gl_FragColor = vec4(scatterColor, clamp(alpha, 0.0, 0.92));
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    rootGroup.add(atmoMesh);

    // 4. Composite orbital ring assembly
    const ringAssembly = new THREE.Group();
    ringAssembly.rotation.x = THREE.MathUtils.degToRad(74);
    ringAssembly.rotation.y = THREE.MathUtils.degToRad(-12);
    rootGroup.add(ringAssembly);

    // Outer brushed platinum gimbal ring
    const outerRingGeo = new THREE.TorusGeometry(2.14, 0.014, 16, 128);
    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: themeRef.current ? 0xc9cdd2 : 0x3f4654,
      metalness: 0.92,
      roughness: 0.24,
      anisotropy: 0.6,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    ringAssembly.add(outerRing);

    // Crimson precision reference arc
    const arcGeo = new THREE.TorusGeometry(2.14, 0.022, 16, 64, Math.PI * 0.42);
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0xb81032,
      emissive: 0x780d25,
      emissiveIntensity: 0.65,
      metalness: 0.65,
      roughness: 0.35,
    });
    const crimsonArc = new THREE.Mesh(arcGeo, arcMat);
    crimsonArc.rotation.z = 0.65;
    ringAssembly.add(crimsonArc);

    // Secondary thin inner tracking ring (orthogonal tilt)
    const innerRingGroup = new THREE.Group();
    innerRingGroup.rotation.x = THREE.MathUtils.degToRad(18);
    innerRingGroup.rotation.y = THREE.MathUtils.degToRad(34);
    const innerRingGeo = new THREE.TorusGeometry(1.86, 0.006, 12, 120);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0x85858f : 0x5c6473,
      metalness: 0.78,
      roughness: 0.42,
    });
    innerRingGroup.add(new THREE.Mesh(innerRingGeo, innerRingMat));
    ringAssembly.add(innerRingGroup);

    // 36 instanced degree markers along outer platinum ring
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.012, 0.055, 0.012);
    const tickMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0xd4d7de : 0x2d3340,
      metalness: 0.85,
      roughness: 0.3,
    });
    const tickMesh = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 9 === 0;
      _tempPos.set(Math.cos(angle) * 2.14, Math.sin(angle) * 2.14, 0);
      _tempQuat.setFromAxisAngle(new THREE.Vector3(0, 0, 1), angle + Math.PI / 2);
      _tempScale.set(isMajor ? 1.8 : 0.85, isMajor ? 1.9 : 0.8, 1);
      _tempMatrix.compose(_tempPos, _tempQuat, _tempScale);
      tickMesh.setMatrixAt(i, _tempMatrix);
    }
    tickMesh.instanceMatrix.needsUpdate = true;
    tickMesh.computeBoundingSphere();
    ringAssembly.add(tickMesh);

    // 5. Composite 4-part orbital relay satellite
    const satGroup = new THREE.Group();
    const satBodyGeo = new THREE.BoxGeometry(0.06, 0.06, 0.11);
    const satBodyMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      metalness: 0.92,
      roughness: 0.2,
    });
    satGroup.add(new THREE.Mesh(satBodyGeo, satBodyMat));

    const panelGeo = new THREE.BoxGeometry(0.26, 0.008, 0.065);
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0x1e2028,
      metalness: 0.72,
      roughness: 0.32,
    });
    satGroup.add(new THREE.Mesh(panelGeo, panelMat));

    const beaconGeo = new THREE.SphereGeometry(0.018, 12, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xdc143c });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(0, 0.045, 0);
    satGroup.add(beacon);

    ringAssembly.add(satGroup);

    // 6. Subtle deep starfield
    const starCount = 420;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 10 + (i % 7) * 2.1 + hash2D(i, 1.3) * 6;
      const theta = hash2D(i, 4.7) * Math.PI * 2;
      const phi = Math.acos(2 * hash2D(i, 9.1) - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 8;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: themeRef.current ? 0xc9cdd2 : 0x454c59,
      size: 0.042,
      transparent: true,
      opacity: themeRef.current ? 0.55 : 0.28,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // React to Obsidian / Platinum theme updates cleanly without rebuilding WebGL
    updateThemeFnRef.current = (dark: boolean) => {
      const maps = textures.getThemeMaps(dark);
      planetMat.map = maps.albedoMap;
      planetMat.emissiveMap = maps.emissiveMap;
      planetMat.emissiveIntensity = dark ? 0.68 : 0.28;
      planetMat.metalness = 0.08;
      planetMat.bumpScale = 0.02;
      planetMat.envMapIntensity = 0.12;
      planetMat.needsUpdate = true;

      cloudMat.opacity = dark ? 0.24 : 0.09;
      limbMesh.visible = !dark;

      outerRingMat.color.setHex(dark ? 0xc9cdd2 : 0x3f4654);
      innerRingMat.color.setHex(dark ? 0x85858f : 0x5c6473);
      tickMat.color.setHex(dark ? 0xd4d7de : 0x2d3340);
      starMat.color.setHex(dark ? 0xc9cdd2 : 0x454c59);
      starMat.opacity = dark ? 0.55 : 0.28;

      keyLight.intensity = dark ? 2.8 : 2.3;
      hemiLight.intensity = dark ? 0.7 : 0.44;
      hemiLight.color.setHex(dark ? 0xcfd6e2 : 0xe6ebf3);
      hemiLight.groundColor.setHex(dark ? 0x1a0b10 : 0x1a1f2c);
      crimsonRimLight.intensity = dark ? 2.1 : 2.4;
      requestRender();
    };

    // Subtle pointer drag tilt (does not hijack scroll)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotX = 0.08;
    let targetRotY = -0.35;
    let currentRotX = targetRotX;
    let currentRotY = targetRotY;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.006;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.005, -0.65, 0.65);
      if (prefersReducedMotion) requestRender();
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Handle WebGL context loss gracefully
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Pre-warm shaders once on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let prevTime = performance.now();
    let satAngle = 0.8;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepScene(delta: number) {
      if (!prefersReducedMotion) {
        planetMesh.rotation.y += delta * 0.085;
        cloudMesh.rotation.y += delta * 0.115;
        crimsonArc.rotation.z += delta * 0.06;
        satAngle += delta * 0.34;
        stars.rotation.y -= delta * 0.008;
      }

      satGroup.position.set(Math.cos(satAngle) * 2.14, Math.sin(satAngle) * 2.14, 0.02);
      satGroup.lookAt(_upVec.set(0, 0, 0));

      currentRotX = prefersReducedMotion
        ? targetRotX
        : THREE.MathUtils.damp(currentRotX, targetRotX, 5.5, delta);
      currentRotY = prefersReducedMotion
        ? targetRotY
        : THREE.MathUtils.damp(currentRotY, targetRotY, 5.5, delta);

      rootGroup.rotation.x = currentRotX;
      rootGroup.rotation.y = currentRotY;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min(0.05, (now - prevTime) / 1000);
        prevTime = now;
        renderDirty = false;
        stepScene(delta);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function tick(now: number) {
      if (disposed) return;
      const delta = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      stepScene(delta);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (prefersReducedMotion) {
      stepScene(0);
      renderer.render(scene, camera);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 520;
      fitCameraToOrbital(w, h);
      renderer.setSize(w, h);
      if (prefersReducedMotion) requestRender();
    };
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      updateThemeFnRef.current = null;

      textures.dispose();
      envTex.dispose();

      planetGeo.dispose();
      planetMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      limbGeo.dispose();
      limbMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      arcGeo.dispose();
      arcMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      tickGeo.dispose();
      tickMat.dispose();
      satBodyGeo.dispose();
      satBodyMat.dispose();
      panelGeo.dispose();
      panelMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      starGeo.dispose();
      starMat.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return <OrbitalFallback isDark={isDark} />;
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D planetary globe with platinum orbital rings and crimson atmospheric scattering. Drag to tilt."
      role="img"
      className="w-full h-full touch-pan-y"
    />
  );
}
