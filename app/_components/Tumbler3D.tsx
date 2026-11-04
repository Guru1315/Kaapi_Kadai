'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import Art from './Art';

// A real-time 3D brass tumbler-and-davara set with frothy kaapi, rising steam and
// orbiting coffee beans. Drag to spin it. Falls back to the flat illustration
// when WebGL is unavailable.

type V = [number, number];
const lathe = (pts: V[], seg = 96) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

// Outer wall up, rolled lip, inner wall back down: one profile gives a thick, real-looking vessel.
const TUMBLER: V[] = [
  [0, 0], [0.5, 0], [0.54, 0.03], [0.56, 0.12], [0.6, 0.15], [0.58, 0.2],
  [0.66, 1.0], [0.76, 1.85], [0.8, 2.02], [0.83, 2.08], [0.8, 2.12], [0.75, 2.08],
  [0.72, 1.9], [0.62, 1.0], [0.52, 0.16], [0, 0.14],
];
const DAVARA: V[] = [
  [0, 0], [0.7, 0], [0.74, 0.04], [0.72, 0.1], [1.1, 0.16], [1.42, 0.38], [1.56, 0.62],
  [1.62, 0.7], [1.66, 0.74], [1.6, 0.76], [1.5, 0.66], [1.36, 0.44], [1.06, 0.24], [0, 0.2],
];

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d')!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function frothTexture() {
  return canvasTexture(256, (g, s) => {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, '#f0d4a8');
    grad.addColorStop(0.6, '#d9a873');
    grad.addColorStop(1, '#8a5428');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) {
      const r = Math.random() * 5 + 1;
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * s * 0.42;
      g.beginPath();
      g.arc(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d, r, 0, Math.PI * 2);
      g.fillStyle = `rgba(255,240,215,${0.15 + Math.random() * 0.35})`;
      g.fill();
    }
  });
}

// Fades from rgb at `alpha` to the SAME rgb at 0, so the edge never goes grey.
function softDot(rgb: string, alpha: number) {
  return canvasTexture(128, (g, s) => {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, `rgba(${rgb},${alpha})`);
    grad.addColorStop(0.5, `rgba(${rgb},${alpha * 0.45})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  });
}

export default function Tumbler3D({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFallback(true);
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 3.4, 9.6);
    camera.lookAt(0, 1.2, 0);

    const key = new THREE.DirectionalLight(0xffd9a0, 2.2);
    key.position.set(3, 5, 4);
    scene.add(key, new THREE.AmbientLight(0xffe7c4, 0.35));
    const rim = new THREE.DirectionalLight(0x7fd1c8, 1.2);
    rim.position.set(-4, 3, -3);
    scene.add(rim);

    const brass = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.24, side: THREE.DoubleSide });
    const set = new THREE.Group();
    scene.add(set);

    const davara = new THREE.Mesh(lathe(DAVARA), brass);
    set.add(davara);

    const tumbler = new THREE.Mesh(lathe(TUMBLER), brass);
    tumbler.position.y = 0.2;
    set.add(tumbler);

    // decorative bands on the tumbler
    for (const [y, r] of [[0.55, 0.615], [1.55, 0.735]] as const) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 12, 96), brass);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.2 + y;
      set.add(band);
    }

    const froth = new THREE.Mesh(
      new THREE.CircleGeometry(0.735, 64),
      new THREE.MeshStandardMaterial({ map: frothTexture(), roughness: 0.85, metalness: 0 }),
    );
    froth.rotation.x = -Math.PI / 2;
    froth.position.y = 0.2 + 1.9;
    set.add(froth);

    // contact shadow
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({ map: softDot('42,26,16', 0.55), transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.01;
    scene.add(shadow);

    // coffee beans in orbit
    const beanGeo = new THREE.SphereGeometry(0.16, 24, 16);
    beanGeo.scale(1, 0.62, 1.45);
    const beanMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.35, metalness: 0.1 });
    const grooveMat = new THREE.MeshStandardMaterial({ color: 0x140a04, roughness: 0.7 });
    const grooveGeo = new THREE.BoxGeometry(0.025, 0.02, 0.36);
    const beans: { m: THREE.Group; a: number; r: number; y: number; s: number }[] = [];
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(beanGeo, beanMat));
      // the crease down the flat face of the bean
      const groove = new THREE.Mesh(grooveGeo, grooveMat);
      groove.position.y = 0.092;
      g.add(groove);
      scene.add(g);
      beans.push({ m: g, a: (i / 9) * Math.PI * 2, r: 1.95 + (i % 3) * 0.18, y: 0.5 + (i % 4) * 0.42, s: 0.5 + Math.random() * 0.5 });
    }

    // steam: soft sprites drifting up out of the cup
    const steamTex = softDot('255,250,240', 0.9);
    const puffs = Array.from({ length: 14 }, (_, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0 }));
      scene.add(s);
      return { s, t: i / 14, x: (Math.random() - 0.5) * 0.5, z: (Math.random() - 0.5) * 0.5 };
    });

    // drag to spin, with momentum
    let spin = 0.35, vel = 0, dragging = false, lastX = 0, tiltX = 0, tiltTarget = 0;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tiltTarget = ((e.clientY - r.top) / r.height - 0.5) * 0.25;
      if (!dragging) return;
      vel = (e.clientX - lastX) * 0.01;
      spin += vel;
      lastX = e.clientX;
    };
    const onUp = () => { dragging = false; };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      if (!dragging) { vel *= 0.94; spin += vel + (reduced ? 0 : dt * 0.35); }
      tiltX += (tiltTarget - tiltX) * 0.06;
      set.rotation.y = spin;
      set.rotation.x = tiltX;
      set.position.y = reduced ? 0 : Math.sin(t * 1.2) * 0.05;

      beans.forEach((b) => {
        const a = b.a + t * 0.4 * b.s;
        b.m.position.set(Math.cos(a) * b.r, b.y + Math.sin(t * 1.5 + b.a) * 0.15, Math.sin(a) * b.r);
        b.m.rotation.set(t * b.s, t * 0.7 * b.s, b.a);
      });

      puffs.forEach((p) => {
        p.t = (p.t + dt * 0.22) % 1;
        const life = p.t;
        p.s.position.set(p.x + Math.sin(life * 6 + p.z * 9) * 0.18, 2.2 + life * 2.2 + set.position.y, p.z);
        const sc = 0.4 + life * 1.1;
        p.s.scale.set(sc, sc, sc);
        p.s.material.opacity = Math.sin(life * Math.PI) * 0.35;
      });

      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => { (mat as THREE.MeshStandardMaterial).map?.dispose(); mat.dispose(); });
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={host} className={`tumbler3d ${className ?? ''}`} role="img" aria-label="A brass filter-coffee tumbler and davara, spinning in 3D. Drag to turn it.">
      {fallback && <Art kind="davara" className="tumbler3d-fallback" />}
    </div>
  );
}
