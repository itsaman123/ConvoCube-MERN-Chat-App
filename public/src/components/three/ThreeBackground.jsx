import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import styled from "styled-components";

export default function ThreeBackground({ intensity = 1 }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 16;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Floating geometric cubes (honoring ConvoCube)
    const shapes = [];
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const edgesGeo = new THREE.EdgesGeometry(boxGeo);

    const solidMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.06 * intensity,
    });

    const wireMatPrimary = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.22 * intensity,
    });

    const wireMatSoft = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.35 * intensity,
    });

    const cubeCount = 14;
    for (let i = 0; i < cubeCount; i++) {
      const cubeGroup = new THREE.Group();
      const mesh = new THREE.Mesh(boxGeo, solidMat);
      const wire = new THREE.LineSegments(
        edgesGeo,
        i % 2 === 0 ? wireMatPrimary : wireMatSoft
      );
      cubeGroup.add(mesh);
      cubeGroup.add(wire);

      const scale = 0.6 + Math.random() * 1.4;
      cubeGroup.scale.set(scale, scale, scale);
      cubeGroup.position.set(
        (Math.random() - 0.5) * 26,
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 10 - 2
      );
      cubeGroup.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        0
      );

      group.add(cubeGroup);
      shapes.push({
        obj: cubeGroup,
        baseY: cubeGroup.position.y,
        speedX: (Math.random() - 0.5) * 0.004,
        speedY: (Math.random() - 0.5) * 0.005,
        floatSpeed: 0.4 + Math.random() * 0.7,
        floatOffset: Math.random() * Math.PI * 2,
      });
    }

    // Subtle blue particle constellation
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    const particleMat = new THREE.PointsMaterial({
      color: 0x2563eb,
      size: 0.09,
      transparent: true,
      opacity: 0.35 * intensity,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    // Mouse parallax
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 1.6;
      mouse.targetY = -(e.clientY / window.innerHeight - 0.5) * 1.2;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;

      group.rotation.y = mouse.x * 0.14;
      group.rotation.x = mouse.y * 0.1;

      shapes.forEach((s) => {
        s.obj.rotation.x += s.speedX;
        s.obj.rotation.y += s.speedY;
        s.obj.position.y =
          s.baseY + Math.sin(elapsed * s.floatSpeed + s.floatOffset) * 0.35;
      });

      particles.rotation.y = elapsed * 0.02;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      boxGeo.dispose();
      edgesGeo.dispose();
      solidMat.dispose();
      wireMatPrimary.dispose();
      wireMatSoft.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [intensity]);

  return <CanvasLayer ref={mountRef} aria-hidden="true" />;
}

const CanvasLayer = styled.div`
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
`;
