"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/sound/prefs";
import { canUseWebGL } from "@/lib/three/support";

export function TreasureChestCanvas({ open }: { open: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !canUseWebGL()) return;

    let disposed = false;
    let frame = 0;
    let cleanup = () => undefined;

    void import("three").then((THREE) => {
      if (disposed || !mountRef.current) return;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
      camera.position.set(0, 1.2, 4.2);
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      mount.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xf4d27a, 0x0b2540, 1.2));
      const glow = new THREE.PointLight(0xe0a93b, open ? 2.2 : 0.2, 8);
      glow.position.set(0, 0.6, 0.4);
      scene.add(glow);

      const wood = new THREE.MeshStandardMaterial({ color: 0x6b4226, flatShading: true });
      const gold = new THREE.MeshStandardMaterial({ color: 0xe0a93b, flatShading: true });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 1.1), wood);
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 1.16), gold);
      const lidPivot = new THREE.Group();
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.8, 12, 1, false, 0, Math.PI), wood);
      lid.rotation.z = Math.PI / 2;
      lid.position.set(0, 0, 0);
      lidPivot.position.set(0, 0.4, -0.55);
      lidPivot.add(lid);
      scene.add(base, band, lidPivot);

      const coins = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.025, 8),
        gold,
        24,
      );
      scene.add(coins);
      const dummy = new THREE.Object3D();
      const reduce = prefersReducedMotion();
      const start = performance.now();

      const tick = () => {
        frame = requestAnimationFrame(tick);
        const t = (performance.now() - start) / 1000;
        const lidAngle = open ? (reduce ? -1.1 : Math.min(1.1, t * 1.4)) : 0;
        lidPivot.rotation.x = -lidAngle;
        for (let i = 0; i < 24; i += 1) {
          const burst = open && !reduce ? Math.min(1, t) : 0;
          dummy.position.set(((i % 6) - 2.5) * 0.18 * burst, 0.2 + burst * (0.4 + (i % 5) * 0.12) - burst * burst * 0.3, ((i % 4) - 1.5) * 0.12);
          dummy.rotation.set(t + i, t, 0);
          dummy.updateMatrix();
          coins.setMatrixAt(i, dummy.matrix);
        }
        coins.instanceMatrix.needsUpdate = true;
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
  }, [open]);

  return <div ref={mountRef} className="h-[280px] w-full" aria-hidden="true" />;
}
