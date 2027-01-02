"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/sound/prefs";
import { canUseWebGL, scenePixelRatio } from "@/lib/three/support";

export function SeasonGlobeCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !canUseWebGL() || prefersReducedMotion()) return;

    let disposed = false;
    let frame = 0;
    let cleanup = () => undefined;

    void import("three").then((THREE) => {
      if (disposed || !mountRef.current) return;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
      camera.position.z = 3.2;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(scenePixelRatio());
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      mount.appendChild(renderer.domElement);
      scene.add(new THREE.HemisphereLight(0xf6ebd3, 0x0b2540, 1.1));
      const globe = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 1),
        new THREE.MeshStandardMaterial({ color: 0x1f9e8f, flatShading: true }),
      );
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xe0a93b }),
      );
      marker.position.set(0.7, 0.35, 0.6);
      globe.add(marker);
      scene.add(globe);

      const tick = () => {
        frame = requestAnimationFrame(tick);
        if (document.visibilityState === "hidden") return;
        globe.rotation.y += 0.004;
        renderer.render(scene, camera);
      };
      tick();
      cleanup = () => {
        cancelAnimationFrame(frame);
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={mountRef} className="h-[140px] w-[140px]" aria-hidden="true" />;
}
