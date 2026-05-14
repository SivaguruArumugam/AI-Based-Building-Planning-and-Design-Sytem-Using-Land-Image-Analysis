import React, { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// Helper to generate a simple wood texture (no external images)
function createWoodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#c7a47b";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 800; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * 512, Math.random() * 512);
    ctx.lineTo(Math.random() * 512, Math.random() * 512);
    ctx.strokeStyle = `rgba(100, 60, 30, ${Math.random() * 0.3})`;
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

function createTileTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#d4d4d4";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#aaaaaa";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 64, 0);
    ctx.lineTo(i * 64, 256);
    ctx.stroke();
    ctx.moveTo(0, i * 64);
    ctx.lineTo(256, i * 64);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function createWallTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#e0e0e0";
  ctx.fillRect(0, 0, 512, 512);
  // subtle grain
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 1, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

const ThreeDViewer = ({ layout, floors = 1, budget = "mid" }) => {
  const containerRef = useRef();

  useEffect(() => {
    if (!layout || !layout.rooms || layout.rooms.length === 0) return;

    const width = containerRef.current.clientWidth;
    const height = 450;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111122);
    scene.fog = new THREE.FogExp2(0x111122, 0.008);

    // Camera (isometric)
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
    camera.position.set(12, 12, 16);
    camera.lookAt(0, 2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = false;
    controls.enableZoom = true;
    controls.target.set(0, 2, 0);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404060, 0.65);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xfff5e0, 1.2);
    mainLight.position.set(8, 15, 5);
    mainLight.castShadow = true;
    mainLight.receiveShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 30;
    mainLight.shadow.camera.left = -10;
    mainLight.shadow.camera.right = 10;
    mainLight.shadow.camera.top = 10;
    mainLight.shadow.camera.bottom = -10;
    scene.add(mainLight);

    const fillLight = new THREE.PointLight(0x6688ff, 0.5);
    fillLight.position.set(-4, 5, 6);
    scene.add(fillLight);

    const backLight = new THREE.PointLight(0xffaa66, 0.35);
    backLight.position.set(2, 4, -8);
    scene.add(backLight);

    const groundLight = new THREE.PointLight(0x88aaff, 0.3);
    groundLight.position.set(0, -1, 0);
    scene.add(groundLight);

    // Helper: convert layout coordinates (pixels) to 3D world units
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
    layout.rooms.forEach(room => {
      minX = Math.min(minX, room.x);
      minZ = Math.min(minZ, room.y);
      maxX = Math.max(maxX, room.x + room.w);
      maxZ = Math.max(maxZ, room.y + room.h);
    });
    const centerX = (minX + maxX) / 2;
    const centerZ = (minZ + maxZ) / 2;
    const scale = 0.07;
    const houseWidth = (maxX - minX) * scale;
    const targetWidth = 14;
    const finalScale = targetWidth / houseWidth;
    const effectiveScale = scale * finalScale;

    const to3D = (x, z) => new THREE.Vector3((x - centerX) * effectiveScale, 0, (z - centerZ) * effectiveScale);

    const wallHeight = 2.8;
    const wallThick = 0.23;

    // Textures
    const woodFloorTex = createWoodTexture();
    const tileTex = createTileTexture();
    const wallTex = createWallTexture();

    // 1. Floor slabs
    layout.rooms.forEach(room => {
      const pos = to3D(room.x + room.w/2, room.y + room.h/2);
      const w3 = room.w * effectiveScale;
      const h3 = room.h * effectiveScale;
      let floorMat;
      if (room.id === "bathroom" || room.id === "bath1" || room.id === "bath2" || room.id === "toilet") {
        floorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.3, metalness: 0.1 });
      } else if (room.id === "kitchen") {
        floorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.25, metalness: 0.05 });
      } else {
        floorMat = new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.7, metalness: 0.02 });
      }
      const floor = new THREE.Mesh(new THREE.BoxGeometry(w3, 0.1, h3), floorMat);
      floor.position.set(pos.x, -0.05, pos.z);
      floor.receiveShadow = true;
      floor.castShadow = false;
      scene.add(floor);
    });

    // 2. Walls with realistic texture
    const wallSegments = new Set();
    const addSegment = (x1, z1, x2, z2) => {
      const key = `${Math.min(x1,x2)},${Math.min(z1,z2)},${Math.max(x1,x2)},${Math.max(z1,z2)}`;
      if (wallSegments.has(key)) return;
      wallSegments.add(key);
      const p1 = to3D(x1, z1);
      const p2 = to3D(x2, z2);
      const length = p1.distanceTo(p2);
      if (length < 0.05) return;
      const angle = Math.atan2(p2.z - p1.z, p2.x - p1.x);
      const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.5, metalness: 0.05 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(length, wallHeight, wallThick), wallMat);
      box.position.set((p1.x + p2.x)/2, wallHeight/2, (p1.z + p2.z)/2);
      box.rotation.y = angle;
      box.castShadow = true;
      box.receiveShadow = true;
      scene.add(box);
    };
    layout.rooms.forEach(room => {
      const x1 = room.x, z1 = room.y;
      const x2 = room.x + room.w, z2 = room.y;
      const x3 = room.x + room.w, z3 = room.y + room.h;
      const x4 = room.x, z4 = room.y + room.h;
      addSegment(x1, z1, x2, z2);
      addSegment(x2, z2, x3, z3);
      addSegment(x3, z3, x4, z4);
      addSegment(x4, z4, x1, z1);
    });

    // 3. Roof (semi-transparent)
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xaa9977, roughness: 0.9, transparent: true, opacity: 0.2 });
    const roofWidth = (maxX - minX) * effectiveScale + 0.6;
    const roofDepth = (maxZ - minZ) * effectiveScale + 0.6;
    const roofCenter = to3D((minX+maxX)/2, (minZ+maxZ)/2);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.1, roofDepth), roofMat);
    roof.position.set(roofCenter.x, wallHeight + 0.05, roofCenter.z);
    roof.castShadow = false;
    scene.add(roof);

    // 4. Dynamic furniture based on room type
    layout.rooms.forEach(room => {
      const roomCenter = to3D(room.x + room.w/2, room.y + room.h/2);
      const w3 = room.w * effectiveScale;
      const h3 = room.h * effectiveScale;
      const roomType = room.id;

      if (roomType === "master" || roomType === "bedroom" || roomType === "bed2" || roomType === "bed3") {
        // Bed (wooden frame + mattress)
        const bedWidth = w3 * 0.65;
        const bedDepth = h3 * 0.55;
        const bedX = roomCenter.x;
        const bedZ = roomCenter.z - h3 * 0.1;
        const bedFrameMat = new THREE.MeshStandardMaterial({ color: 0xaa7c5e, roughness: 0.4 });
        const mattressMat = new THREE.MeshStandardMaterial({ color: 0x7d5e3a, roughness: 0.8 });
        const frame = new THREE.Mesh(new THREE.BoxGeometry(bedWidth, 0.25, bedDepth), bedFrameMat);
        frame.position.set(bedX, 0.1, bedZ);
        frame.castShadow = true;
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedWidth * 0.92, 0.15, bedDepth * 0.92), mattressMat);
        mattress.position.set(bedX, 0.25, bedZ);
        mattress.castShadow = true;
        scene.add(frame);
        scene.add(mattress);
        // Pillow (simple cube)
        const pillowMat = new THREE.MeshStandardMaterial({ color: 0xc9a87c });
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(bedWidth * 0.4, 0.1, bedDepth * 0.25), pillowMat);
        pillow.position.set(bedX - bedWidth*0.2, 0.32, bedZ + bedDepth*0.2);
        pillow.castShadow = true;
        scene.add(pillow);
        // Wardrobe (simple tall box)
        const wardrobeMat = new THREE.MeshStandardMaterial({ color: 0xbc8f6b });
        const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.28, wallHeight, h3 * 0.3), wardrobeMat);
        wardrobe.position.set(roomCenter.x + w3*0.35, wallHeight/2, roomCenter.z + h3*0.35);
        wardrobe.castShadow = true;
        scene.add(wardrobe);
      }
      else if (roomType === "living") {
        // Sofa (L-shape simplified)
        const sofaMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
        const sofaW = w3 * 0.5;
        const sofaD = h3 * 0.35;
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(sofaW, 0.5, sofaD), sofaMat);
        sofa.position.set(roomCenter.x - w3*0.2, 0.25, roomCenter.z - h3*0.2);
        sofa.castShadow = true;
        scene.add(sofa);
        // Coffee table
        const tableMat = new THREE.MeshStandardMaterial({ color: 0xbc9a6c });
        const table = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.35, 0.2, h3 * 0.35), tableMat);
        table.position.set(roomCenter.x + w3*0.1, 0.1, roomCenter.z);
        table.castShadow = true;
        scene.add(table);
        // TV unit
        const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.4, 0.3, 0.2), new THREE.MeshStandardMaterial({ color: 0x443322 }));
        tvUnit.position.set(roomCenter.x + w3*0.3, 0.15, roomCenter.z - h3*0.45);
        tvUnit.castShadow = true;
        scene.add(tvUnit);
      }
      else if (roomType === "dining") {
        // Dining table + chairs
        const tableMat = new THREE.MeshStandardMaterial({ color: 0xbc9a6c });
        const table = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.45, 0.2, h3 * 0.45), tableMat);
        table.position.set(roomCenter.x, 0.1, roomCenter.z);
        table.castShadow = true;
        scene.add(table);
        // Four simple chairs
        const chairMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
        const chairPositions = [
          [-w3*0.25, -h3*0.25], [w3*0.25, -h3*0.25], [-w3*0.25, h3*0.25], [w3*0.25, h3*0.25]
        ];
        chairPositions.forEach(([dx, dz]) => {
          const chair = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.2, 0.2, h3 * 0.2), chairMat);
          chair.position.set(roomCenter.x + dx, 0.1, roomCenter.z + dz);
          chair.castShadow = true;
          scene.add(chair);
        });
      }
      else if (roomType === "kitchen") {
        // Counter + cabinets along one wall
        const counterMat = new THREE.MeshStandardMaterial({ color: 0xcdb38c });
        const counter = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.7, 0.35, h3 * 0.35), counterMat);
        counter.position.set(roomCenter.x - w3*0.2, 0.175, roomCenter.z + h3*0.35);
        counter.castShadow = true;
        scene.add(counter);
        // Upper cabinet (simple)
        const cabinet = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.65, 0.5, h3 * 0.3), counterMat);
        cabinet.position.set(roomCenter.x - w3*0.2, wallHeight - 0.3, roomCenter.z + h3*0.35);
        cabinet.castShadow = true;
        scene.add(cabinet);
        // Sink (small dark box)
        const sinkMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.7 });
        const sink = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.25, 0.1, h3 * 0.2), sinkMat);
        sink.position.set(roomCenter.x - w3*0.15, 0.2, roomCenter.z + h3*0.35);
        sink.castShadow = true;
        scene.add(sink);
      }
      else if (roomType === "bathroom" || roomType === "bath1" || roomType === "bath2" || roomType === "toilet") {
        // Toilet / wash basin
        const toiletMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee });
        const toilet = new THREE.Mesh(new THREE.BoxGeometry(w3 * 0.3, 0.4, h3 * 0.3), toiletMat);
        toilet.position.set(roomCenter.x - w3*0.2, 0.2, roomCenter.z - h3*0.2);
        toilet.castShadow = true;
        scene.add(toilet);
      }
      else if (roomType === "sitout" || roomType === "balcony") {
        // Small table and plant (simple green cube)
        const plantMat = new THREE.MeshStandardMaterial({ color: 0x4caf50 });
        const plant = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.4, 6), plantMat);
        plant.position.set(roomCenter.x + w3*0.3, 0.2, roomCenter.z);
        plant.castShadow = true;
        scene.add(plant);
      }
    });

    // Optional: subtle environment effect
    const rectLight = new THREE.RectAreaLight(0x88aaff, 0.3, 10, 10);
    rectLight.position.set(2, 5, 3);
    scene.add(rectLight);

    let animateId;
    const animate = () => {
      animateId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const newWidth = containerRef.current.clientWidth;
      camera.aspect = newWidth / height;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, height);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animateId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [layout, floors, budget]);

  return <div ref={containerRef} style={{ width: "100%", height: "450px", borderRadius: "12px", overflow: "hidden", boxShadow: "0 6px 18px rgba(0,0,0,0.2)" }} />;
};

export default ThreeDViewer;