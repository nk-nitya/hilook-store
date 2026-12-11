"use client";
import { useEffect, useRef } from "react";

/**
 * A small Three.js scene for the hero: two gold bangles (one studded with
 * beads) turning slowly, with drifting gold dust. They lean towards the
 * mouse. Three.js is downloaded only on tablets/desktops, after the page is
 * idle, and never for visitors who prefer reduced motion. Rendering pauses
 * when the hero is off-screen or the tab is hidden.
 */
export function HeroScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(min-width: 768px)").matches) return;

    let disposed = false;
    let stop = () => {};
    const start = async () => {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
      } catch {
        return; // no WebGL: the hero looks complete without it
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.domElement.className = "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 0, 9);

      const gold = new THREE.MeshStandardMaterial({ color: 0xd9b26f, metalness: 1, roughness: 0.22 });
      const rose = new THREE.MeshStandardMaterial({ color: 0xe0a9a0, metalness: 1, roughness: 0.3 });
      const ruby = new THREE.MeshStandardMaterial({ color: 0x8e1f33, metalness: 0.3, roughness: 0.15 });

      const group = new THREE.Group();
      scene.add(group);

      const bangleA = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.075, 32, 220), gold);
      const bangleB = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 32, 200), rose);
      bangleB.rotation.set(1.1, 0.5, 0);
      // kundan-style studs around the first bangle
      const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 16, 12), ruby, 28);
      const m = new THREE.Matrix4();
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        m.makeTranslation(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0.07);
        studs.setMatrixAt(i, m);
      }
      bangleA.add(studs);
      group.add(bangleA, bangleB);

      // gold dust
      const COUNT = 220;
      const pos = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 16;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const dust = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: 0xf1d9a8, size: 0.035, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      scene.add(dust);

      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        // sit at the upper right, around the arched picture
        const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
        group.position.set(Math.min(halfW * 0.62, 4.6), 1.05, 0);
        group.scale.setScalar(w < 1100 ? 0.75 : 1);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const pointer = { x: 0, y: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);

      const t0 = performance.now();
      let raf = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        const t = (performance.now() - t0) / 1000;
        bangleA.rotation.x = 0.9 + Math.sin(t * 0.4) * 0.15;
        bangleA.rotation.y = t * 0.35;
        bangleB.rotation.y = -t * 0.3;
        bangleB.rotation.z = t * 0.12;
        group.rotation.y += (pointer.x * 0.35 - group.rotation.y) * 0.04;
        group.rotation.x += (pointer.y * 0.2 - group.rotation.x) * 0.04;
        group.position.y = 1.05 + Math.sin(t * 0.8) * 0.08;
        dust.rotation.y = t * 0.02;
        const p = dustGeo.attributes.position as import("three").BufferAttribute;
        for (let i = 0; i < COUNT; i++) {
          let y = p.getY(i) + 0.0025;
          if (y > 4) y = -4;
          p.setY(i, y);
        }
        p.needsUpdate = true;
        renderer.render(scene, camera);
      };
      tick();
      requestAnimationFrame(() => (renderer.domElement.style.opacity = "1"));

      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onPointer);
        scene.traverse((o) => {
          const mesh = o as import("three").Mesh;
          mesh.geometry?.dispose();
        });
        [gold, rose, ruby].forEach((x) => x.dispose());
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => void start()) : window.setTimeout(() => void start(), 800);
    return () => {
      disposed = true;
      if (!w.requestIdleCallback) clearTimeout(id);
      stop();
    };
  }, []);

  return <div ref={host} aria-hidden className="pointer-events-none absolute inset-0 z-[15]" />;
}
