"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { Play, RotateCcw, Sparkles, Video } from "lucide-react";
import type { AnimationTimelineStage, ToothCondition } from "./types";
import {
  clearSceneProps,
  DEFAULT_OPEN_ANGLE,
  initMouthCinematics,
  playTreatmentStage,
  restoreMats,
  type MouthCinematicController,
  type MouthSceneContext,
} from "./treatment-cinematics";

interface ThreeMouthCanvasProps {
  currentStage: AnimationTimelineStage;
  allStages?: AnimationTimelineStage[];
  stageIndex?: number;
  conditions?: Record<string, ToothCondition>;
  isPlaying?: boolean;
  playbackSpeed?: number;
  stageElapsedSeconds?: number;
  onStepComplete?: () => void;
  isActive?: boolean;
  resetSignal?: number;
  isRecording?: boolean;
  onAfterRender?: (canvas: HTMLCanvasElement) => void;
}

const HINGE_NAME = "jaw_hinge_pivot";

function boxOf(obj: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(obj);
  return {
    box,
    size: box.getSize(new THREE.Vector3()),
    center: box.getCenter(new THREE.Vector3()),
  };
}

function invertTexture(tex: THREE.Texture): THREE.Texture {
  if (!tex?.image) return tex;
  const img = tex.image as HTMLImageElement | HTMLCanvasElement;
  const srcW = img.width || 0;
  const srcH = img.height || 0;
  if (!srcW || !srcH) return tex;
  const maxDim = typeof window !== "undefined" && window.innerWidth < 768 ? 1024 : 2048;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return tex;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    data.data[i] = 255 - (data.data[i] ?? 0);
    data.data[i + 1] = 255 - (data.data[i + 1] ?? 0);
    data.data[i + 2] = 255 - (data.data[i + 2] ?? 0);
  }
  ctx.putImageData(data, 0, 0);
  const out = tex.clone();
  out.image = c;
  out.needsUpdate = true;
  tex.dispose();
  return out;
}

function disposeObject3D(root: THREE.Object3D): void {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    const mats = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const mat of mats) {
      materials.add(mat);
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture) {
          textures.add(value);
        }
      }
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}

function createHinge(jaw: THREE.Object3D) {
  if (jaw.userData.hinge) return jaw.userData.hinge as THREE.Group;
  if (jaw.parent?.name === HINGE_NAME) {
    jaw.userData.hinge = jaw.parent;
    return jaw.parent as THREE.Group;
  }
  const parent = jaw.parent;
  if (!parent) return jaw;

  const lower =
    jaw.getObjectByName("GumsLower_midres") ||
    jaw.getObjectByName("TeethLower_midres") ||
    jaw;
  const { box, size } = boxOf(lower);
  const hingeWorld = new THREE.Vector3(
    (box.min.x + box.max.x) * 0.5,
    box.min.y + size.y * 0.42,
    box.min.z - size.z * 0.55
  );

  const pivot = new THREE.Group();
  pivot.name = HINGE_NAME;
  parent.add(pivot);
  parent.worldToLocal(hingeWorld);
  pivot.position.copy(hingeWorld);
  pivot.attach(jaw);
  jaw.userData.hinge = pivot;
  return pivot;
}

export function ThreeMouthCanvas({
  currentStage,
  allStages = [],
  stageIndex,
  conditions,
  isPlaying = false,
  playbackSpeed = 1,
  stageElapsedSeconds,
  isActive = true,
  resetSignal,
  isRecording = false,
  onAfterRender,
}: ThreeMouthCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRootRef = useRef<THREE.Group | null>(null);
  const pivotHingeRef = useRef<THREE.Group | null>(null);
  const cinematicsRef = useRef<MouthCinematicController | null>(null);
  const baseTimeScaleRef = useRef<number>(1);
  const defaultCamTarget = useRef<THREE.Vector3>(new THREE.Vector3());
  const defaultCamPos = useRef<THREE.Vector3>(new THREE.Vector3());

  const isActiveRef = useRef(isActive);
  const isPlayingRef = useRef(isPlaying);
  const isRecordingRef = useRef(isRecording);
  const onAfterRenderRef = useRef(onAfterRender);

  useEffect(() => {
    isActiveRef.current = isActive;
    isPlayingRef.current = isPlaying;
    isRecordingRef.current = isRecording;
    onAfterRenderRef.current = onAfterRender;
  }, [isActive, isPlaying, isRecording, onAfterRender]);

  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [modelReadyTick, setModelReadyTick] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Initialize Three.js scene & load mouth.glb
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    setLoading(true);
    setWebglUnavailable(false);
    setLoadProgress(0);
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 300;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1d);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(39.6, width / height, 0.01, 100);
    cameraRef.current = camera;

    // 3. Renderer with high clinical quality (graceful fallback if WebGL context is unavailable/blocked)
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "default",
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      setLoading(false);
      return;
    }
    const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = window.innerWidth >= 768;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnavailable(true);
      setLoading(false);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored, false);

    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.035;
    controls.maxDistance = 3.0;
    controlsRef.current = controls;

    // 5. Environment & Lights (Authored in Blender for mouth.glb)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.82;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 1.1);
    fillLight.position.set(-2, 3, 3);
    scene.add(fillLight);

    const fillLight2 = new THREE.DirectionalLight(0x93c5fd, 0.8);
    fillLight2.position.set(2, 2, 4);
    scene.add(fillLight2);

    // 6. Load mouth.glb model
    const loader = new GLTFLoader();

    loader.load(
      "/mouth.glb",
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        modelRootRef.current = root;

        // Scale down high-candela Blender lights
        root.traverse((o) => {
          if ((o as THREE.Light).isLight) {
            const light = o as THREE.Light;
            if (light.intensity > 100) {
              light.intensity *= 0.0032;
            } else if (light.intensity > 10) {
              light.intensity = 1.2;
            }
          }
        });

        root.traverse((node) => {
          if ((node as THREE.Mesh).isMesh) {
            const mesh = node as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            const name = (mesh.name || "").toLowerCase();
            if (name.includes("saliva")) {
              const salivaMat = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(0xdbeafe),
                roughness: 0.03,
                metalness: 0,
                transmission: 0.95,
                ior: 1.33,
                transparent: true,
                opacity: 0.85,
                depthWrite: false,
              });
              mesh.material = salivaMat;
              mesh.renderOrder = 3;
            } else if (mesh.material) {
              const srcMat = (
                Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
              ) as THREE.MeshStandardMaterial;

              if (srcMat.isMeshStandardMaterial) {
                srcMat.envMapIntensity = 1.15;
                srcMat.metalness = 0.0;

                if (srcMat.roughnessMap && !srcMat.userData.glossInverted) {
                  srcMat.roughnessMap = invertTexture(srcMat.roughnessMap);
                  srcMat.roughness = 1.0;
                  srcMat.userData.glossInverted = true;
                } else if (!srcMat.roughnessMap) {
                  srcMat.roughness = name.includes("gums") ? 0.65 : 0.45;
                }

                srcMat.needsUpdate = true;
              }
            }
          }
        });

        // Setup TMJ lower jaw open hinge (first at 0 rotation so arch bounds are sampled cleanly)
        const jawLower =
          root.getObjectByName("jawLower_midres") ||
          root.getObjectByName("jawLower");
        if (jawLower) {
          const hinge = createHinge(jawLower);
          if (hinge && hinge.rotation) {
            hinge.rotation.x = 0;
            pivotHingeRef.current = hinge as THREE.Group;
          }
        }

        scene.add(root);
        root.updateMatrixWorld(true);

        // Initialize unified 3D shader & island controller (attaches shader to both Teeth and Saliva!)
        const controller = initMouthCinematics(root, pivotHingeRef.current);
        cinematicsRef.current = controller;

        if (pivotHingeRef.current) {
          pivotHingeRef.current.rotation.x = DEFAULT_OPEN_ANGLE;
          root.updateMatrixWorld(true);
        }

        // Frame camera cleanly on mouth — tight fill for the larger soft viewport
        const focus =
          root.getObjectByName("TeethTongueSet_midres") ||
          root.getObjectByName("TeethUpper_midres") ||
          root;
        const { center, size } = boxOf(focus);
        const dist = Math.max(size.length() * 1.05, 0.22);

        const targetPos = new THREE.Vector3(
          center.x + dist * 0.28,
          center.y + dist * 0.12,
          center.z + dist * 0.82
        );

        camera.position.copy(targetPos);
        controls.target.copy(center);
        camera.lookAt(center);

        defaultCamPos.current.copy(targetPos);
        defaultCamTarget.current.copy(center);

        // Sync size once more after layout, then paint
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
        controls.update();
        renderer.render(scene, camera);

        setLoading(false);
        setModelReadyTick((t) => t + 1);
      },
      (progress) => {
        if (progress.total > 0) {
          setLoadProgress(Math.round((progress.loaded / progress.total) * 100));
        }
      },
      (err) => {
        console.error("Failed to load /mouth.glb", err);
        setWebglUnavailable(true);
        setLoading(false);
      }
    );

    // 7. Render Loop with immediate post-render video capture callback (Requirement 3)
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const shouldDraw = isActiveRef.current || isRecordingRef.current;
      if (shouldDraw) {
        controls.enabled = !isRecordingRef.current && isActiveRef.current;
        controls.update();
        renderer.render(scene, camera);
        if (isActiveRef.current || isRecordingRef.current) {
          onAfterRenderRef.current?.(renderer.domElement);
        }
      }
    };
    animate();

    // 8. Resize — window + container (tab unhide / layout settle)
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2)
        );
        // Force a frame so the canvas is not stuck blank after size restore
        controls.update();
        renderer.render(scene, camera);
      }
    };
    window.addEventListener("resize", handleResize);
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => handleResize())
        : null;
    resizeObserver?.observe(container);
    requestAnimationFrame(() => handleResize());
    const resizeTimer = window.setTimeout(handleResize, 120);

    return () => {
      cancelled = true;
      cancelAnimationFrame(animId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
      if (cinematicsRef.current?.activeTimeline) {
        cinematicsRef.current.activeTimeline.kill();
      }
      clearSceneProps(scene, "prop_");
      disposeObject3D(scene);
      modelRootRef.current = null;
      cinematicsRef.current = null;
      controls.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      rendererRef.current = null;
      container.innerHTML = "";
    };
  }, [retryCount]);

  // Update active state ref & resize canvas when tab becomes active
  useEffect(() => {
    isActiveRef.current = isActive;
    if (!isActive) return;
    const sync = () => {
      const container = mountRef.current;
      const renderer = rendererRef.current;
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      const scene = sceneRef.current;
      if (!container || !renderer || !camera || !controls || !scene) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        controls.update();
        renderer.render(scene, camera);
      }
    };
    requestAnimationFrame(sync);
    const t = window.setTimeout(sync, 80);
    return () => window.clearTimeout(t);
  }, [isActive]);

  // Execute 4-phase procedural choreography for currentStage & preserve prior stage states
  useEffect(() => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const renderer = rendererRef.current;
    const model = modelRootRef.current;
    const controller = cinematicsRef.current;

    if (!scene || !camera || !controls || !renderer || !model || !controller) {
      return;
    }

    const resolvedStageIndex =
      stageIndex !== undefined
        ? stageIndex
        : Math.max(
            0,
            allStages.findIndex((s) => s.id === currentStage.id)
          );

    const ctx: MouthSceneContext = {
      scene,
      camera,
      controls,
      renderer,
      root: model,
      pivotHinge: pivotHingeRef.current,
      defaultCamPos: defaultCamPos.current,
      defaultCamTarget: defaultCamTarget.current,
      controller,
    };

    const tl = playTreatmentStage(
      currentStage,
      ctx,
      allStages,
      resolvedStageIndex,
      undefined,
      conditions
    );

    baseTimeScaleRef.current = tl.timeScale();
    tl.timeScale(baseTimeScaleRef.current * (playbackSpeed || 1));
    if (!isPlayingRef.current) {
      tl.pause(0);
    }
  }, [currentStage, stageIndex, allStages, conditions, modelReadyTick]);

  // Keep timeline playback speed synchronized with user speed toggle (1x / 1.5x / 2x)
  useEffect(() => {
    const tl = cinematicsRef.current?.activeTimeline;
    if (!tl) return;
    tl.timeScale(baseTimeScaleRef.current * (playbackSpeed || 1));
  }, [playbackSpeed]);

  // Pause / resume active GSAP timeline when isPlaying toggles
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    const tl = cinematicsRef.current?.activeTimeline;
    if (!tl) return;
    if (isPlaying) {
      if (tl.progress() >= 0.98) {
        tl.restart();
      } else {
        tl.play();
      }
    } else {
      tl.pause();
    }
  }, [isPlaying]);

  // Synchronize manual scrubber jumps when paused
  useEffect(() => {
    if (isPlaying || stageElapsedSeconds === undefined) return;
    const tl = cinematicsRef.current?.activeTimeline;
    if (!tl) return;
    const dur = Math.max(0.1, currentStage.durationSeconds || 8.0);
    const ratio = Math.max(0, Math.min(1, stageElapsedSeconds / dur));
    if (ratio <= 0.005) {
      tl.pause(0);
    } else {
      tl.progress(ratio, false);
    }
  }, [stageElapsedSeconds, isPlaying, currentStage.durationSeconds]);

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    gsap.to(cameraRef.current.position, {
      x: defaultCamPos.current.x,
      y: defaultCamPos.current.y,
      z: defaultCamPos.current.z,
      duration: 0.9,
      ease: "power3.out",
    });
    gsap.to(controlsRef.current.target, {
      x: defaultCamTarget.current.x,
      y: defaultCamTarget.current.y,
      z: defaultCamTarget.current.z,
      duration: 0.9,
      ease: "power3.out",
    });
  };

  // Full restore when resetSignal fires
  useEffect(() => {
    if (resetSignal !== undefined && resetSignal > 0) {
      if (sceneRef.current && cinematicsRef.current && cameraRef.current && controlsRef.current && rendererRef.current && modelRootRef.current) {
        restoreMats(cinematicsRef.current);
        clearSceneProps(sceneRef.current, "prop_");
        const ctx: MouthSceneContext = {
          scene: sceneRef.current,
          camera: cameraRef.current,
          controls: controlsRef.current,
          renderer: rendererRef.current,
          root: modelRootRef.current,
          pivotHinge: pivotHingeRef.current,
          defaultCamPos: defaultCamPos.current,
          defaultCamTarget: defaultCamTarget.current,
          controller: cinematicsRef.current,
        };
        const tl = playTreatmentStage(
          currentStage,
          ctx,
          allStages,
          0,
          undefined,
          conditions
        );
        baseTimeScaleRef.current = tl.timeScale();
        tl.timeScale(baseTimeScaleRef.current * (playbackSpeed || 1));
        if (!isPlayingRef.current) {
          tl.pause(0);
        }
      } else {
        handleResetCamera();
      }
    }
  }, [resetSignal]);

  return (
    <div className="relative h-[300px] w-full select-none overflow-hidden rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 sm:h-[520px] lg:h-[600px]">
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
      />

      {webglUnavailable ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3.5 bg-slate-950/92 px-6 text-center text-white backdrop-blur-sm">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/25">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <div className="max-w-xs space-y-1">
            <p className="text-sm font-semibold tracking-tight text-white">
              3D görünüm geçici olarak duraklatıldı
            </p>
            <p className="text-xs leading-relaxed text-slate-400">
              Cihazınızın grafik belleği yoğun olduğunda 3D model otomatik durdurulur.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-slate-100"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Tekrar Yükle
          </button>
        </div>
      ) : loading ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/85 text-white">
          <div className="mb-3 size-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          <span className="text-xs font-semibold tracking-wider text-slate-300">
            Klinik ağız modeli yükleniyor…
          </span>
          {loadProgress > 0 ? (
            <span className="mt-1 font-mono text-[11px] font-bold text-blue-400">
              %{loadProgress}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="pointer-events-none absolute left-3 top-3 z-10 sm:left-4 sm:top-4">
        <div className="pointer-events-auto flex max-w-[calc(100%-4.5rem)] items-center gap-2.5 sm:max-w-[min(100%,20rem)]">
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
              isRecording
                ? "bg-rose-500/25 text-rose-200"
                : isPlaying
                  ? "bg-white/15 text-sky-200"
                  : "bg-white/10 text-white/80"
            }`}
          >
            {isRecording ? (
              <Video className="size-3.5 animate-pulse" strokeWidth={1.9} />
            ) : isPlaying ? (
              <Play className="size-3.5 fill-current" strokeWidth={1.9} />
            ) : (
              <Sparkles className="size-3.5" strokeWidth={1.9} />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold tabular-nums text-white/55">
                {typeof stageIndex === "number"
                  ? `${stageIndex + 1}/${Math.max(allStages?.length || 1, 1)}`
                  : "·"}
              </span>
              {currentStage.teeth?.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white/85"
                >
                  {t}
                </span>
              ))}
              {(currentStage.teeth?.length || 0) > 4 ? (
                <span className="text-[10px] text-white/40">
                  +{(currentStage.teeth?.length || 0) - 4}
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 truncate text-sm font-semibold tracking-tight text-white">
              {currentStage.stageName}
            </p>
          </div>
        </div>
      </div>

      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5 sm:right-4 sm:top-4">
        {isRecording ? (
          <span
            className="flex size-9 items-center justify-center rounded-xl bg-rose-500/25 text-rose-200"
            title="Kayıt"
          >
            <Video className="size-3.5 animate-pulse" strokeWidth={1.9} />
          </span>
        ) : null}
        <button
          type="button"
          onClick={handleResetCamera}
          disabled={isRecording}
          className="tp-icon-btn flex size-9 items-center justify-center rounded-xl bg-white/10 text-white/75 transition hover:bg-white/18 hover:text-white disabled:opacity-40"
          title="Açıyı sıfırla"
          aria-label="Açıyı sıfırla"
        >
          <RotateCcw className="size-3.5" strokeWidth={1.9} />
        </button>
      </div>
    </div>
  );
}
