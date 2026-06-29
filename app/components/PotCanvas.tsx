"use client";

import { useEffect, useRef } from "react";

/**
 * Interactive 3D porcelain pot for the "How we cook" section.
 * - Drag to rotate, auto-rotates when idle.
 * - `step` (0..5) drives the cooking stages:
 *   0 dish, 1 ingredients (drop + masala sprinkle), 2 prep (spoon),
 *   3 cooking (flames + steam), 4 taste (spoon + simmer), 5 served (lid).
 * Three.js is dynamically imported so it never runs on the server.
 */
export default function PotCanvas({ step }: { step: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<{ setStage: (i: number) => void } | null>(null);
  const stepRef = useRef(step);

  useEffect(() => {
    let disposed = false;
    let dispose = () => {};
    (async () => {
      try {
        const THREE: any = await import("three");
        if (disposed || !canvasRef.current) return;
        const built = createPot(THREE, canvasRef.current);
        if (!built) {
          if (fallbackRef.current) fallbackRef.current.style.display = "flex";
          return;
        }
        apiRef.current = built.api;
        built.api.setStage(stepRef.current);
        dispose = built.dispose;
      } catch {
        if (fallbackRef.current) fallbackRef.current.style.display = "flex";
      }
    })();
    return () => {
      disposed = true;
      dispose();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stepRef.current = step;
    apiRef.current?.setStage(step);
  }, [step]);

  return (
    <div className="pot-wrap">
      <canvas ref={canvasRef} className="pot-canvas" />
      <div className="pot-hint">drag to rotate</div>
      <div ref={fallbackRef} className="pot-fallback">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="#1E50A0"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 30h36v8a14 14 0 01-14 14h-8A14 14 0 0114 38z" />
          <path d="M50 34h4a5 5 0 010 10h-4" />
          <path d="M24 22c0-4 3-5 3-8M32 22c0-4 3-5 3-8M40 22c0-4 3-5 3-8" />
        </svg>
      </div>
      <style jsx>{`
        .pot-wrap {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .pot-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          cursor: grab;
          touch-action: pan-y;
        }
        .pot-canvas:active {
          cursor: grabbing;
        }
        .pot-hint {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          font-family: "IBM Plex Mono", ui-monospace, monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #5e6e86;
          opacity: 0.65;
          pointer-events: none;
        }
        .pot-fallback {
          display: none;
          position: absolute;
          inset: 0;
          align-items: center;
          justify-content: center;
        }
        .pot-fallback svg {
          width: 120px;
          height: 120px;
        }
      `}</style>
    </div>
  );
}

/* ---- Three.js scene builder (typed loosely so @types/three isn't required) ---- */
function createPot(THREE: any, canvas: HTMLCanvasElement) {
  let renderer: any;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 1.15, 4.6);
  camera.lookAt(0, -0.05, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.62));
  const keyL = new THREE.DirectionalLight(0xffffff, 0.95);
  keyL.position.set(-3, 5, 4);
  scene.add(keyL);
  const fillL = new THREE.DirectionalLight(0xbcd2f0, 0.35);
  fillL.position.set(4, 2, 2);
  scene.add(fillL);
  const burner = new THREE.PointLight(0xff8a3c, 0, 6);
  burner.position.set(0, -0.8, 0);
  scene.add(burner);

  const group = new THREE.Group();
  scene.add(group);

  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const white = new THREE.MeshStandardMaterial({ color: 0xf3f7fc, roughness: 0.42, metalness: 0.04 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x1e50a0, roughness: 0.5, metalness: 0.08 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x33415a, roughness: 0.6, metalness: 0.3 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.62, 0.16, 48), steel);
  base.position.y = -0.95;
  group.add(base);
  const ringG = new THREE.Mesh(
    new THREE.TorusGeometry(1.0, 0.05, 12, 40),
    new THREE.MeshStandardMaterial({ color: 0x222a3a, roughness: 0.75 })
  );
  ringG.rotation.x = Math.PI / 2;
  ringG.position.y = -0.86;
  group.add(ringG);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.92, 1.1, 48, 1, true), white);
  body.position.y = -0.25;
  group.add(body);
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.06, 48), white);
  bottom.position.y = -0.8;
  group.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 14, 48), blue);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.3;
  group.add(rim);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.045, 12, 48), blue);
  band.rotation.x = Math.PI / 2;
  band.position.y = -0.12;
  group.add(band);
  const hL = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 24), blue);
  hL.position.set(-1.05, 0.04, 0);
  hL.rotation.y = Math.PI / 2;
  group.add(hL);
  const hR = hL.clone();
  hR.position.x = 1.05;
  group.add(hR);

  const brothMat = new THREE.MeshStandardMaterial({
    color: 0xd98a3a,
    roughness: 0.3,
    metalness: 0,
    transparent: true,
    opacity: 0,
  });
  const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.05, 40), brothMat);
  broth.position.y = 0.06;
  group.add(broth);

  const palette = [0xe0533a, 0x4a9e4f, 0xe8a82e, 0xc23b6b];
  const ings = new THREE.Group();
  group.add(ings);
  const ingList: any[] = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 16, 12),
      new THREE.MeshStandardMaterial({ color: palette[i % 4], roughness: 0.45 })
    );
    const a = (i / 6) * Math.PI * 2;
    const r = 0.46;
    m.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r);
    m.userData = { base: 0.12, ph: Math.random() * 6.28, delay: i * 0.1 };
    m.visible = false;
    ings.add(m);
    ingList.push(m);
  }

  const spoon = new THREE.Group();
  const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 12), steel);
  sHandle.position.y = 0.4;
  sHandle.rotation.z = -0.5;
  const sScoop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), steel);
  sScoop.scale.set(1, 0.4, 1);
  sScoop.position.set(-0.28, -0.06, 0);
  spoon.add(sHandle);
  spoon.add(sScoop);
  spoon.position.set(0.25, 0.55, 0);
  spoon.scale.setScalar(0.001);
  group.add(spoon);

  const lid = new THREE.Group();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    white
  );
  const lrim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 14, 48), blue);
  lrim.rotation.x = Math.PI / 2;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), blue);
  knob.position.y = 1.0;
  lid.add(dome);
  lid.add(lrim);
  lid.add(knob);
  lid.position.y = 2.6;
  group.add(lid);

  // steam
  const steamCount = 44;
  const sg = new THREE.BufferGeometry();
  const sp = new Float32Array(steamCount * 3);
  const sseed: number[] = [];
  for (let s = 0; s < steamCount; s++) {
    sp[s * 3] = (Math.random() - 0.5) * 1.1;
    sp[s * 3 + 1] = Math.random() * 1.4;
    sp[s * 3 + 2] = (Math.random() - 0.5) * 1.1;
    sseed.push(Math.random());
  }
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const stex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 48;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    grd.addColorStop(0, "rgba(255,255,255,.9)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 48, 48);
    return new THREE.CanvasTexture(c);
  })();
  const smat = new THREE.PointsMaterial({
    size: 0.5,
    map: stex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: 0xdce8f7,
  });
  const steam = new THREE.Points(sg, smat);
  steam.position.y = 0.32;
  group.add(steam);

  // flames
  const flames = new THREE.Group();
  flames.position.y = -0.8;
  group.add(flames);
  const flameList: any[] = [];
  const NF = 9;
  for (let f = 0; f < NF; f++) {
    const fang = (f / NF) * Math.PI * 2;
    const frad = 1.02;
    const fgp = new THREE.Group();
    const outerC = new THREE.Mesh(
      new THREE.ConeGeometry(0.17, 0.66, 10),
      new THREE.MeshBasicMaterial({ color: 0xff6a16, transparent: true, opacity: 0 })
    );
    const innerC = new THREE.Mesh(
      new THREE.ConeGeometry(0.095, 0.42, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0 })
    );
    outerC.position.y = 0.33;
    innerC.position.y = 0.24;
    fgp.add(outerC);
    fgp.add(innerC);
    fgp.position.set(Math.cos(fang) * frad, 0, Math.sin(fang) * frad);
    fgp.userData = { ph: Math.random() * 6.28, sp: 0.8 + Math.random() * 0.8, outer: outerC, inner: innerC };
    flames.add(fgp);
    flameList.push(fgp);
  }
  const emberMat = new THREE.MeshBasicMaterial({
    color: 0xff7a26,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const ember = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40), emberMat);
  ember.rotation.x = -Math.PI / 2;
  ember.position.y = 0.02;
  flames.add(ember);
  flames.visible = false;

  // masala sprinkle
  const sprN = 34;
  const spg = new THREE.BufferGeometry();
  const sppos = new Float32Array(sprN * 3);
  const spcol = new Float32Array(sprN * 3);
  const spvy: number[] = [];
  const spC = [
    [0.95, 0.74, 0.2],
    [0.9, 0.45, 0.14],
    [0.78, 0.2, 0.16],
    [0.55, 0.7, 0.25],
  ];
  const seedSprinkle = () => {
    for (let q = 0; q < sprN; q++) {
      const ra = Math.random() * 0.5;
      const aa = Math.random() * 6.28;
      sppos[q * 3] = Math.cos(aa) * ra;
      sppos[q * 3 + 1] = 1.0 + Math.random() * 0.9;
      sppos[q * 3 + 2] = Math.sin(aa) * ra;
      spvy[q] = 0.02 + Math.random() * 0.022;
      const c = spC[q % spC.length];
      spcol[q * 3] = c[0];
      spcol[q * 3 + 1] = c[1];
      spcol[q * 3 + 2] = c[2];
    }
    if (spg.attributes.position) spg.attributes.position.needsUpdate = true;
  };
  seedSprinkle();
  spg.setAttribute("position", new THREE.BufferAttribute(sppos, 3));
  spg.setAttribute("color", new THREE.BufferAttribute(spcol, 3));
  const sprMat = new THREE.PointsMaterial({
    size: 0.075,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const sprinkle = new THREE.Points(spg, sprMat);
  group.add(sprinkle);
  let sprActive = false;
  let sprClock = 0;

  let ingShown = false;
  let dropping = false;
  let dropClock = 0;
  const bounce = (x: number) => {
    const n = 7.5625;
    const d = 2.75;
    if (x < 1 / d) return n * x * x;
    if (x < 2 / d) { x -= 1.5 / d; return n * x * x + 0.75; }
    if (x < 2.5 / d) { x -= 2.25 / d; return n * x * x + 0.9375; }
    x -= 2.625 / d;
    return n * x * x + 0.984375;
  };
  const startDrop = () => {
    if (reduce) {
      ingList.forEach((m) => { m.visible = true; m.position.y = m.userData.base; });
      dropping = false;
      return;
    }
    dropping = true;
    dropClock = 0;
    ingList.forEach((m) => { m.visible = false; });
  };
  const startSprinkle = () => {
    if (reduce) return;
    seedSprinkle();
    sprActive = true;
    sprClock = 0;
    sprMat.opacity = 1;
  };

  const st = { broth: 0, spoon: 0.001, lid: 2.6, burner: 0, steam: 0, flame: 0 };
  const setStage = (i: number) => {
    st.broth = 0; st.spoon = 0.001; st.lid = 2.6; st.burner = 0; st.steam = 0; st.flame = 0;
    const wantIng = i >= 1 && i <= 4;
    if (wantIng) st.broth = 1;
    if (i === 2) st.spoon = 1;
    if (i === 3) { st.burner = 2.4; st.steam = 1; st.flame = 1; }
    if (i === 4) { st.burner = 1.4; st.steam = 0.7; st.spoon = 1; st.flame = 0.45; }
    if (i >= 5) st.lid = 0.36;
    if (wantIng && (!ingShown || i === 1)) { startDrop(); startSprinkle(); }
    if (!wantIng) { ingList.forEach((m) => { m.visible = false; }); dropping = false; }
    ingShown = wantIng;
  };
  setStage(0);

  // orbit
  let theta = 0.5;
  let phi = 0.0;
  let drag = false;
  let lx = 0;
  let ly = 0;
  const pdown = (x: number, y: number) => { drag = true; lx = x; ly = y; };
  const pmove = (x: number, y: number) => {
    if (!drag) return;
    theta += (x - lx) * 0.008;
    phi += (y - ly) * 0.005;
    phi = Math.max(-0.45, Math.min(0.45, phi));
    lx = x; ly = y;
  };
  const pup = () => { drag = false; };
  const onMouseDown = (e: MouseEvent) => pdown(e.clientX, e.clientY);
  const onMouseMove = (e: MouseEvent) => pmove(e.clientX, e.clientY);
  const onTouchStart = (e: TouchEvent) => { if (e.touches[0]) pdown(e.touches[0].clientX, e.touches[0].clientY); };
  const onTouchMove = (e: TouchEvent) => { if (e.touches[0]) pmove(e.touches[0].clientX, e.touches[0].clientY); };
  canvas.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mouseup", pup);
  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchmove", onTouchMove, { passive: true });
  window.addEventListener("touchend", pup);

  const resize = () => {
    const w = canvas.clientWidth || (canvas.parentElement && canvas.parentElement.clientWidth) || 300;
    const h = canvas.clientHeight || 250;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  let ro: any = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
  }
  window.addEventListener("resize", resize);

  let visible = true;
  let io: any = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0 });
    io.observe(canvas);
  }

  const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
  let t = 0;
  let curFlame = 0;
  let raf = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    t += 0.016;
    if (!drag && !reduce) theta += 0.0035;
    group.rotation.y = theta;
    group.rotation.x = phi;
    brothMat.opacity = lerp(brothMat.opacity, st.broth, 0.1);
    spoon.scale.setScalar(lerp(spoon.scale.x, st.spoon, 0.12));
    lid.position.y = lerp(lid.position.y, st.lid, 0.1);
    burner.intensity = lerp(burner.intensity, st.burner, 0.08);
    smat.opacity = lerp(smat.opacity, st.steam, 0.06);

    if (dropping) {
      dropClock += 0.016;
      let done = 0;
      for (let k = 0; k < ingList.length; k++) {
        const mm = ingList[k];
        const lt = dropClock - mm.userData.delay;
        if (lt < 0) { mm.visible = false; continue; }
        mm.visible = true;
        const kk = Math.min(1, lt / 0.5);
        const e = bounce(kk);
        mm.position.y = (mm.userData.base + 1.7) * (1 - e) + mm.userData.base * e;
        if (kk >= 1) done++;
      }
      if (done >= ingList.length) dropping = false;
    } else if (!reduce) {
      for (let k2 = 0; k2 < ingList.length; k2++) {
        const m2 = ingList[k2];
        if (m2.visible) m2.position.y = m2.userData.base + Math.sin(t * 3 + m2.userData.ph) * 0.045 * st.steam;
      }
    }

    if (sprActive) {
      sprClock += 0.016;
      const pa = spg.attributes.position.array as Float32Array;
      for (let q = 0; q < sprN; q++) pa[q * 3 + 1] -= spvy[q];
      spg.attributes.position.needsUpdate = true;
      sprMat.opacity = Math.max(0, 1 - sprClock / 1.3);
      if (sprClock > 1.3) { sprActive = false; sprMat.opacity = 0; }
    }

    curFlame = lerp(curFlame, st.flame, 0.12);
    if (curFlame > 0.01) {
      flames.visible = true;
      for (let ff = 0; ff < flameList.length; ff++) {
        const u = flameList[ff].userData;
        const fl = 0.7 + (reduce ? 0 : Math.sin(t * 9 * u.sp + u.ph) * 0.22 + Math.sin(t * 23 + u.ph) * 0.06);
        flameList[ff].scale.y = fl * curFlame;
        flameList[ff].scale.x = flameList[ff].scale.z =
          (0.9 + (reduce ? 0 : 0.1 * Math.sin(t * 7 + u.ph))) * Math.max(0.4, curFlame);
        u.outer.material.opacity = 0.82 * curFlame;
        u.inner.material.opacity = 0.95 * curFlame;
      }
      emberMat.opacity = 0.5 * curFlame;
      ember.scale.setScalar(0.92 + (reduce ? 0 : 0.08 * Math.sin(t * 6)));
    } else {
      flames.visible = false;
    }

    if (!reduce && smat.opacity > 0.01) {
      const arr = sg.attributes.position.array as Float32Array;
      for (let s2 = 0; s2 < steamCount; s2++) {
        arr[s2 * 3 + 1] += 0.01 + sseed[s2] * 0.006;
        if (arr[s2 * 3 + 1] > 1.6) arr[s2 * 3 + 1] = 0;
      }
      sg.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  };
  resize();
  frame();

  const dispose = () => {
    cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    if (io) io.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", pup);
    window.removeEventListener("touchend", pup);
    canvas.removeEventListener("mousedown", onMouseDown);
    canvas.removeEventListener("touchstart", onTouchStart);
    canvas.removeEventListener("touchmove", onTouchMove);
    try {
      scene.traverse((o: any) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m: any) => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
    } catch {
      /* no-op */
    }
  };

  return { api: { setStage }, dispose };
}
