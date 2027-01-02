"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/sound/prefs";
import { canUseWebGL, scenePixelRatio } from "@/lib/three/support";

export function HeroShipCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (!canUseWebGL() || prefersReducedMotion()) return;

    let disposed = false;
    let frame = 0;
    let renderer: import("three").WebGLRenderer | null = null;
    let observer: IntersectionObserver | null = null;
    let visible = true;
    let cleanup = () => undefined;

    void import("three").then((THREE) => {
      if (disposed || !mountRef.current) return;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / Math.max(mount.clientHeight, 1), 0.1, 100);
      camera.position.set(0, 0.4, 6);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(scenePixelRatio());
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      renderer.setClearColor(0x000000, 0);
      mount.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xf4d27a, 0x0b2540, 1.1));
      const sun = new THREE.DirectionalLight(0xffe2a8, 1);
      sun.position.set(3, 4, 2);
      scene.add(sun);

      const coins = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.035, 12),
        new THREE.MeshStandardMaterial({
          color: 0xe0a93b,
          metalness: 0.45,
          roughness: 0.3,
          transparent: true,
          opacity: 0.88,
        }),
        10,
      );
      const dummy = new THREE.Object3D();
      scene.add(coins);

      const started = performance.now();
      const onResize = () => {
        if (!renderer || !mountRef.current) return;
        const { clientWidth, clientHeight } = mountRef.current;
        camera.aspect = clientWidth / Math.max(clientHeight, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(clientWidth, clientHeight);
      };
      window.addEventListener("resize", onResize);

      observer = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? true;
      });
      observer.observe(mount);

      const tick = () => {
        frame = requestAnimationFrame(tick);
        if (!visible || document.visibilityState === "hidden" || !renderer) return;
        const t = (performance.now() - started) / 1000;
        for (let i = 0; i < 10; i += 1) {
          dummy.position.set(-2.6 + (i % 5) * 0.55, 0.9 + Math.sin(t * 1.2 + i) * 0.18, 0.4 + (i % 3) * 0.2);
          dummy.rotation.set(Math.PI / 2.4, t * 0.8 + i, 0.2);
          dummy.updateMatrix();
          coins.setMatrixAt(i, dummy.matrix);
        }
        coins.instanceMatrix.needsUpdate = true;
        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", onResize);
        observer?.disconnect();
        coins.geometry.dispose();
        renderer?.dispose();
        renderer?.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}
