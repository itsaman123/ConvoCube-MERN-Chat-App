import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import styled from "styled-components";

export default function ThreeCubeHero({ size = 220 }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || size;
    const height = container.clientHeight || size;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const cubeRig = new THREE.Group();
    scene.add(cubeRig);

    // Outer translucent blue cube
    const outerGeo = new THREE.BoxGeometry(1.75, 1.75, 1.75);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.12,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);

    const outerEdgesGeo = new THREE.EdgesGeometry(outerGeo);
    const outerEdgesMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.85,
    });
    const outerWire = new THREE.LineSegments(outerEdgesGeo, outerEdgesMat);

    // Inner glowing core cube
    const innerGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.28,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);

    const innerEdgesGeo = new THREE.EdgesGeometry(innerGeo);
    const innerEdgesMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.9,
    });
    const innerWire = new THREE.LineSegments(innerEdgesGeo, innerEdgesMat);

    const innerGroup = new THREE.Group();
    innerGroup.add(innerMesh, innerWire);

    cubeRig.add(outerMesh, outerWire, innerGroup);

    // Orbiting nodes
    const orbitGroup = new THREE.Group();
    const sphereGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const sphereMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
    const orbitPoints = [
      [1.65, 0.5, 0],
      [-1.55, -0.6, 0.5],
      [0.3, 1.5, -0.8],
    ];
    orbitPoints.forEach(([x, y, z]) => {
      const node = new THREE.Mesh(sphereGeo, sphereMat);
      node.position.set(x, y, z);
      orbitGroup.add(node);
    });
    scene.add(orbitGroup);

    const pointer = { x: 0, y: 0, hovered: false };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerEnter = () => {
      pointer.hovered = true;
    };
    const onPointerLeave = () => {
      pointer.hovered = false;
      pointer.x = 0;
      pointer.y = 0;
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerenter", onPointerEnter);
    container.addEventListener("pointerleave", onPointerLeave);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const targetRotY = t * 0.55 + pointer.x * 0.8;
      const targetRotX = Math.sin(t * 0.6) * 0.25 + pointer.y * 0.6;

      cubeRig.rotation.y += (targetRotY - cubeRig.rotation.y) * 0.08;
      cubeRig.rotation.x += (targetRotX - cubeRig.rotation.x) * 0.08;
      cubeRig.position.y = Math.sin(t * 1.6) * 0.1;

      innerGroup.rotation.x = -t * 0.7;
      innerGroup.rotation.y = -t * 0.9;

      orbitGroup.rotation.y = t * 0.8;
      orbitGroup.rotation.z = Math.sin(t * 0.5) * 0.3;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerenter", onPointerEnter);
      container.removeEventListener("pointerleave", onPointerLeave);
      outerGeo.dispose();
      outerMat.dispose();
      outerEdgesGeo.dispose();
      outerEdgesMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      innerEdgesGeo.dispose();
      innerEdgesMat.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [size]);

  return <HeroWrapper ref={mountRef} style={{ width: size, height: size }} />;
}

const HeroWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  filter: drop-shadow(0 18px 36px rgba(37, 99, 235, 0.2));
  &:active {
    cursor: grabbing;
  }
`;
