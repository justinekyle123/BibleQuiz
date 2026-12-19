'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildAvatarRig, type BuiltAvatarRig } from '@/lib/avatarMeshBuilder';
import type { AvatarConfig } from '@/lib/types';

export type StudioCameraPreset = 'full' | 'portrait' | 'back' | 'detail';
export type StudioTheme = 'twilight' | 'golden' | 'sanctuary' | 'ocean';
export type StudioPose = 'idle' | 'wave' | 'cheer';

export const STUDIO_THEMES: Record<
  StudioTheme,
  {
    label: string;
    bg: string;
    floor: string;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    keyColor: number;
    keyIntensity: number;
    rimColor: number;
    rimIntensity: number;
    particleColor: number;
    border: string;
    swatch: string;
  }
> = {
  twilight: {
    label: 'Twilight',
    bg: '#1E1742',
    floor: '#191338',
    hemiSky: 0xc7d2fe,
    hemiGround: 0x3b2f63,
    hemiIntensity: 0.92,
    keyColor: 0xfff1d6,
    keyIntensity: 2.15,
    rimColor: 0x93c5fd,
    rimIntensity: 1.2,
    particleColor: 0xfde68a,
    border: '#2F2566',
    swatch: '#3B2F80',
  },
  golden: {
    label: 'Golden Hour',
    bg: '#3B2638',
    floor: '#2F1D2C',
    hemiSky: 0xfde68a,
    hemiGround: 0x4c2838,
    hemiIntensity: 0.96,
    keyColor: 0xffe0a3,
    keyIntensity: 2.35,
    rimColor: 0xfda4af,
    rimIntensity: 1.25,
    particleColor: 0xfef08a,
    border: '#5E384E',
    swatch: '#D97706',
  },
  sanctuary: {
    label: 'Sanctuary',
    bg: '#18332E',
    floor: '#122622',
    hemiSky: 0xa7f3d0,
    hemiGround: 0x1e3a34,
    hemiIntensity: 0.94,
    keyColor: 0xfef9c3,
    keyIntensity: 2.1,
    rimColor: 0x6ee7b7,
    rimIntensity: 1.15,
    particleColor: 0xd9f99d,
    border: '#264E46',
    swatch: '#0F766E',
  },
  ocean: {
    label: 'Galilee Blue',
    bg: '#142947',
    floor: '#0F1F36',
    hemiSky: 0xbae6fd,
    hemiGround: 0x1e3a5f,
    hemiIntensity: 0.95,
    keyColor: 0xfff7ed,
    keyIntensity: 2.2,
    rimColor: 0x7dd3fc,
    rimIntensity: 1.3,
    particleColor: 0xe0f2fe,
    border: '#234470',
    swatch: '#2563EB',
  },
};

const CAMERA_PRESET_TARGETS: Record<
  StudioCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  full: { pos: [0.35, 2.05, 5.15], target: [0, 1.36, 0] },
  portrait: { pos: [0.18, 2.16, 3.25], target: [0, 1.98, 0] },
  back: { pos: [-0.4, 2.15, -4.85], target: [0, 1.4, 0] },
  detail: { pos: [1.55, 1.75, 3.65], target: [0, 1.25, 0] },
};

interface Avatar3DCanvasProps {
  config: AvatarConfig;
  className?: string;
  interactive?: boolean;
  includePedestal?: boolean;
  autoSpin?: boolean;
  celebrateKey?: number;
  backgroundColor?: string;
  studioTheme?: StudioTheme;
  cameraPreset?: StudioCameraPreset;
  resetCameraKey?: number;
  pose?: StudioPose;
  showParticles?: boolean;
  snapshotRef?: React.MutableRefObject<(() => string | null) | null>;
}

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function Avatar3DCanvas({
  config,
  className = 'w-full h-[360px]',
  interactive = true,
  includePedestal = true,
  autoSpin = true,
  celebrateKey = 0,
  backgroundColor,
  studioTheme,
  cameraPreset = 'full',
  resetCameraKey = 0,
  pose = 'idle',
  showParticles = false,
  snapshotRef,
}: Avatar3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<BuiltAvatarRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const maxAnisoRef = useRef<number>(4);
  const celebrateTimerRef = useRef<number>(0);

  const floorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const particlesMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(...CAMERA_PRESET_TARGETS.full.pos),
    target: new THREE.Vector3(...CAMERA_PRESET_TARGETS.full.target),
    active: false,
  });

  const [contextLost, setContextLost] = useState(false);

  const autoSpinRef = useRef(autoSpin);
  const includePedestalRef = useRef(includePedestal);
  const configRef = useRef(config);
  const poseRef = useRef<StudioPose>(pose);
  const themeRef = useRef<StudioTheme | undefined>(studioTheme);
  const bgRef = useRef<string>(
    studioTheme ? STUDIO_THEMES[studioTheme].bg : backgroundColor ?? '#1E1742',
  );

  const resolvedBg = studioTheme
    ? STUDIO_THEMES[studioTheme].bg
    : backgroundColor ?? '#1E1742';

  useEffect(() => {
    configRef.current = config;
    autoSpinRef.current = autoSpin;
    includePedestalRef.current = includePedestal;
    poseRef.current = pose;
    themeRef.current = studioTheme;
    bgRef.current = resolvedBg;
  }, [config, autoSpin, includePedestal, pose, studioTheme, resolvedBg]);

  // Apply lighting & backdrop theme updates live without tearing down WebGL
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (studioTheme) {
      const t = STUDIO_THEMES[studioTheme];
      scene.background = new THREE.Color(t.bg);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.set(t.bg);
      }
      floorMatRef.current?.color.set(t.floor);
      if (hemiRef.current) {
        hemiRef.current.color.setHex(t.hemiSky);
        hemiRef.current.groundColor.setHex(t.hemiGround);
        hemiRef.current.intensity = t.hemiIntensity;
      }
      if (keyLightRef.current) {
        keyLightRef.current.color.setHex(t.keyColor);
        keyLightRef.current.intensity = t.keyIntensity;
      }
      if (rimLightRef.current) {
        rimLightRef.current.color.setHex(t.rimColor);
        rimLightRef.current.intensity = t.rimIntensity;
      }
      particlesMatRef.current?.color.setHex(t.particleColor);
      ringMatRef.current?.color.setHex(t.particleColor);
    } else if (backgroundColor) {
      scene.background = new THREE.Color(backgroundColor);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.set(backgroundColor);
      }
      floorMatRef.current?.color.set(backgroundColor);
    }
  }, [studioTheme, backgroundColor]);

  // Smooth camera preset transitions
  useEffect(() => {
    const preset = CAMERA_PRESET_TARGETS[cameraPreset];
    if (!preset) return;
    cameraGoalRef.current.pos.set(preset.pos[0], preset.pos[1], preset.pos[2]);
    cameraGoalRef.current.target.set(preset.target[0], preset.target[1], preset.target[2]);
    cameraGoalRef.current.active = true;
  }, [cameraPreset, resetCameraKey]);

  // Trigger joyful jump animation when celebrateKey increments
  useEffect(() => {
    if (celebrateKey > 0) {
      celebrateTimerRef.current = 1.15;
    }
  }, [celebrateKey]);

  // Rebuild character mesh whenever avatar customization changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (rigRef.current) {
      scene.remove(rigRef.current.root);
      rigRef.current.dispose();
    }
    const nextRig = buildAvatarRig(config, {
      includePedestal: includePedestalRef.current,
      maxAnisotropy: maxAnisoRef.current,
    });
    scene.add(nextRig.root);
    rigRef.current = nextRig;
  }, [config]);

  // One-time WebGL scene bootstrap
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(200, container.clientWidth);
    const height = Math.max(200, container.clientHeight);
    const initTheme = themeRef.current ? STUDIO_THEMES[themeRef.current] : null;
    const initBg = initTheme ? initTheme.bg : bgRef.current;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    maxAnisoRef.current = renderer.capabilities.getMaxAnisotropy();

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.Fog(initBg, 9.5, 22);
    sceneRef.current = scene;

    // Studio environment reflections for metallic crowns, halos, buckles, glasses
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45);
    camera.position.set(...CAMERA_PRESET_TARGETS.full.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESET_TARGETS.full.target);
    controls.enablePan = false;
    controls.enableZoom = interactive;
    controls.enableRotate = interactive;
    controls.minDistance = 2.6;
    controls.maxDistance = 7.8;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.autoRotate = autoSpinRef.current && !isSoftwareGl;
    controls.autoRotateSpeed = 1.5;
    controls.update();

    const onControlsStart = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', onControlsStart);

    // Warm / Cool 3-point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(
      initTheme?.hemiSky ?? 0xc7d2fe,
      initTheme?.hemiGround ?? 0x3b2f63,
      initTheme?.hemiIntensity ?? 0.92,
    );
    scene.add(hemi);
    hemiRef.current = hemi;

    const keyLight = new THREE.DirectionalLight(
      initTheme?.keyColor ?? 0xfff1d6,
      initTheme?.keyIntensity ?? 2.15,
    );
    keyLight.position.set(3.8, 6.2, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const rimLight = new THREE.DirectionalLight(
      initTheme?.rimColor ?? 0x93c5fd,
      initTheme?.rimIntensity ?? 1.2,
    );
    rimLight.position.set(-3.2, 3.6, -4.0);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    // Floor disc + delicate studio ring
    const floorMat = new THREE.MeshStandardMaterial({
      color: initTheme?.floor ?? initBg,
      roughness: 0.92,
      metalness: 0.06,
    });
    const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(7, 48), floorMat);
    floorDisc.rotation.x = -Math.PI / 2;
    floorDisc.receiveShadow = true;
    scene.add(floorDisc);
    floorMatRef.current = floorMat;

    const floorRingMat = new THREE.MeshBasicMaterial({
      color: initTheme?.particleColor ?? 0xfde68a,
      transparent: true,
      opacity: showParticles ? 0.16 : 0.08,
      depthWrite: false,
    });
    const floorRing = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.81, 64), floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.005;
    scene.add(floorRing);
    ringMatRef.current = floorRingMat;

    // Optional instanced starlight motes for Studio view
    let particleMesh: THREE.InstancedMesh | null = null;
    const particleCount = showParticles ? 28 : 0;
    const particleSeeds: {
      radius: number;
      angle: number;
      speed: number;
      yBase: number;
      yAmp: number;
      scale: number;
      phase: number;
    }[] = [];

    if (particleCount > 0) {
      const pGeo = new THREE.OctahedronGeometry(0.032, 0);
      const pMat = new THREE.MeshBasicMaterial({
        color: initTheme?.particleColor ?? 0xfde68a,
        transparent: true,
        opacity: 0.55,
      });
      particleMesh = new THREE.InstancedMesh(pGeo, pMat, particleCount);
      for (let i = 0; i < particleCount; i++) {
        particleSeeds.push({
          radius: 1.55 + ((i * 37) % 100) * 0.022,
          angle: (i / particleCount) * Math.PI * 2,
          speed: 0.14 + (i % 5) * 0.04,
          yBase: 0.6 + ((i * 19) % 100) * 0.024,
          yAmp: 0.18 + (i % 4) * 0.06,
          scale: 0.6 + ((i * 13) % 10) * 0.09,
          phase: i * 1.17,
        });
      }
      particleMesh.computeBoundingSphere();
      scene.add(particleMesh);
      particlesMatRef.current = pMat;
    }

    // Initial avatar mesh
    const initialRig = buildAvatarRig(configRef.current, {
      includePedestal: includePedestalRef.current,
      maxAnisotropy: maxAnisoRef.current,
    });
    scene.add(initialRig.root);
    rigRef.current = initialRig;

    // Expose synchronous PNG snapshot exporter
    if (snapshotRef) {
      snapshotRef.current = () => {
        try {
          renderer.render(scene, camera);
          return canvas.toDataURL('image/png');
        } catch {
          return null;
        }
      };
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(120, entry.contentRect.width);
      const h = Math.max(120, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();
    const baseFloorY = includePedestalRef.current ? 0.36 : 0;
    const dummy = new THREE.Object3D();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const rig = rigRef.current;

      // Smooth camera preset transition (cancels on user drag or arrival)
      if (cameraGoalRef.current.active) {
        const lambda = isSoftwareGl ? 18 : 6.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          cameraGoalRef.current.pos.x,
          lambda,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          cameraGoalRef.current.pos.y,
          lambda,
          dt,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          cameraGoalRef.current.pos.z,
          lambda,
          dt,
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          cameraGoalRef.current.target.x,
          lambda,
          dt,
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          cameraGoalRef.current.target.y,
          lambda,
          dt,
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          cameraGoalRef.current.target.z,
          lambda,
          dt,
        );
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.025 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.025
        ) {
          cameraGoalRef.current.active = false;
        }
      }

      if (rig) {
        const currentPose = poseRef.current;
        const isCheering = celebrateTimerRef.current > 0 || currentPose === 'cheer';
        const isWaving = currentPose === 'wave' && !isCheering;

        const breathe = Math.sin(t * 2.3) * 0.024;
        let jumpOffset = 0;
        let spinBoost = 0;

        if (celebrateTimerRef.current > 0) {
          celebrateTimerRef.current = Math.max(0, celebrateTimerRef.current - dt);
          const p = 1 - celebrateTimerRef.current / 1.15;
          jumpOffset = Math.abs(Math.sin(p * Math.PI * 2)) * 0.42;
          spinBoost = dt * 5.6;
        } else if (currentPose === 'cheer') {
          jumpOffset = Math.abs(Math.sin(t * 4.4)) * 0.14;
        }

        rig.bodyGroup.position.y = baseFloorY + breathe + jumpOffset;
        rig.headGroup.rotation.z = isWaving
          ? Math.sin(t * 3.2) * 0.08
          : Math.sin(t * 1.4) * 0.04;
        rig.headGroup.rotation.x = isCheering
          ? -0.06 + Math.sin(t * 4.2) * 0.04
          : Math.sin(t * 1.1) * 0.025;

        // Expressive eyebrows
        const browTargetY = isCheering ? 0.17 : isWaving ? 0.16 : 0.145;
        rig.leftBrow.position.y = THREE.MathUtils.damp(
          rig.leftBrow.position.y,
          browTargetY,
          8,
          dt,
        );
        rig.rightBrow.position.y = THREE.MathUtils.damp(
          rig.rightBrow.position.y,
          browTargetY,
          8,
          dt,
        );

        // Pose-driven arm animation (waves left arm if holding prop in right arm)
        const targetLeftZ = isCheering
          ? -2.55 + Math.sin(t * 8.5) * 0.22
          : isWaving
            ? -2.3 + Math.sin(t * 7.8) * 0.35
            : -0.18 + Math.sin(t * 2.1) * 0.03;
        const targetRightZ = isCheering && !rig.hasRightHandProp
          ? 2.55 - Math.sin(t * 8.5) * 0.22
          : rig.hasRightHandProp
            ? 0.14
            : 0.18 - Math.sin(t * 2.1) * 0.03;
        const targetRightX = isCheering && rig.hasRightHandProp
          ? -1.2 + Math.sin(t * 6.5) * 0.16
          : rig.hasRightHandProp
            ? -0.58
            : 0;

        rig.leftArm.rotation.z = THREE.MathUtils.damp(rig.leftArm.rotation.z, targetLeftZ, 9, dt);
        rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, targetRightZ, 9, dt);
        rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, targetRightX, 9, dt);

        if (spinBoost > 0) {
          rig.root.rotation.y += spinBoost;
        } else if (isSoftwareGl && autoSpinRef.current) {
          rig.root.rotation.y += dt * 0.45;
        }

        // Cute blink every ~3.8 seconds
        const blinkCycle = t % 3.8;
        const eyeScaleY = blinkCycle > 3.66 ? 0.14 : isCheering ? 1.05 : 1.15;
        rig.leftEye.scale.y = eyeScaleY;
        rig.rightEye.scale.y = eyeScaleY;

        if (rig.haloMesh) {
          rig.haloMesh.position.y = 0.72 + Math.sin(t * 2.8) * 0.035;
        }
        if (rig.wingsGroup) {
          const flapSpeed = isCheering ? 6.2 : 3.1;
          const flapAmp = isCheering ? 0.2 : 0.11;
          const flap = Math.sin(t * flapSpeed) * flapAmp;
          rig.wingsGroup.children.forEach((child, idx) => {
            child.rotation.y = (idx === 0 ? -1 : 1) * flap;
          });
        }
        if (rig.doveGroup) {
          rig.doveGroup.position.y = 1.88 + Math.sin(t * 3.5) * 0.08;
        }
        if (rig.lanternGlow && rig.lanternGlow.material instanceof THREE.MeshStandardMaterial) {
          rig.lanternGlow.material.emissiveIntensity = 1.35 + Math.sin(t * 5.2) * 0.25;
        }
        if (rig.pedestalGlow && rig.pedestalGlow.material instanceof THREE.MeshStandardMaterial) {
          rig.pedestalGlow.material.emissiveIntensity = 0.45 + Math.sin(t * 2.4) * 0.18;
        }
      }

      if (particleMesh) {
        for (let i = 0; i < particleCount; i++) {
          const s = particleSeeds[i];
          const a = s.angle + t * s.speed;
          dummy.position.set(
            Math.cos(a) * s.radius,
            s.yBase + Math.sin(t * 1.4 + s.phase) * s.yAmp,
            Math.sin(a) * s.radius,
          );
          dummy.rotation.set(t * 0.6 + s.phase, t * 0.9, 0);
          const sc = s.scale * (0.75 + 0.25 * Math.sin(t * 2.2 + s.phase));
          dummy.scale.setScalar(sc);
          dummy.updateMatrix();
          particleMesh.setMatrixAt(i, dummy.matrix);
        }
        particleMesh.instanceMatrix.needsUpdate = true;
      }

      controls.autoRotate =
        autoSpinRef.current && !isSoftwareGl && !cameraGoalRef.current.active;
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (snapshotRef) {
        snapshotRef.current = null;
      }
      controls.dispose();
      if (rigRef.current) {
        rigRef.current.dispose();
        rigRef.current = null;
      }
      if (particleMesh) {
        particleMesh.geometry.dispose();
        (particleMesh.material as THREE.Material).dispose();
      }
      floorDisc.geometry.dispose();
      floorMat.dispose();
      floorRing.geometry.dispose();
      floorRingMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      sceneRef.current = null;
      floorMatRef.current = null;
      hemiRef.current = null;
      keyLightRef.current = null;
      rimLightRef.current = null;
      particlesMatRef.current = null;
      ringMatRef.current = null;
    };
  }, [interactive, showParticles, snapshotRef]);

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: resolvedBg }}
    >
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      {contextLost && (
        <div
          className="absolute inset-0 flex items-center justify-center text-white text-sm font-medium"
          style={{ backgroundColor: resolvedBg }}
        >
          3D preview paused. Refresh or resume tab to restore WebGL.
        </div>
      )}
    </div>
  );
}
