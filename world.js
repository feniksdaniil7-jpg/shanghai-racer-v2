/* WORLD.JS — Цельный мир с деревьями, мостами, телебашней и коллизиями */
window.World = (function() {
  'use strict';
  const GRID = 8, STEP = 95, ROAD_W = 20, BLOCK = STEP - ROAD_W;
  const HALF = (GRID * STEP) / 2, RIVER_HALF = 46, BRIDGE_H = 1.8;
  const colliders = new Array();
  const bridgeXs = new Array();

  function addBoxCollider(x, z, w, d) {
    colliders.push({ x: x, z: z, hw: w / 2, hd: d / 2 });
  }

  function createBuildingTex(tint) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#070d19'; g.fillRect(0, 0, 128, 256);
    for (let y = 10; y < 245; y += 14) {
      for (let x = 8; x < 118; x += 16) {
        g.fillStyle = Math.random() > 0.35 ? tint : '#0d1a2e';
        g.globalAlpha = Math.random() > 0.35 ? 0.7 : 0.9;
        g.fillRect(x, y, 10, 9);
      }
    }
    g.globalAlpha = 1; g.fillStyle = tint;
    g.fillRect(0, 0, 3, 256); g.fillRect(125, 0, 3, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function build(scene) {
    const grp = new THREE.Group();
    scene.add(grp);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(GRID * STEP + 400, GRID * STEP + 400),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; grp.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.8 });
    for (let i = 0; i <= GRID; i++) {
      const pos = -HALF + i * STEP;
      if (Math.abs(pos) > RIVER_HALF + 8) {
        const rh = new THREE.Mesh(new THREE.PlaneGeometry(GRID * STEP + ROAD_W, ROAD_W), roadMat);
        rh.rotation.x = -Math.PI / 2; rh.position.set(0, 0.01, pos); grp.add(rh);
      }
      const rv = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, GRID * STEP + ROAD_W), roadMat);
      rv.rotation.x = -Math.PI / 2; rv.position.set(pos, 0.02, 0); grp.add(rv);
    }

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(GRID * STEP + 400, RIVER_HALF * 2),
      new THREE.MeshStandardMaterial({ color: 0x072540, roughness: 0.15, metalness: 0.8 })
    );
    water.rotation.x = -Math.PI / 2; water.position.y = 0.04; grp.add(water);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const neonMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
    for (let i = 0; i <= GRID; i += 2) bridgeXs.push(-HALF + i * STEP);

    for (let i = 0; i < GRID; i += 2) {
      const x1 = -HALF + i * STEP + 12.5, x2 = -HALF + (i + 2) * STEP - 12.5;
      const midX = (x1 + x2) / 2, len = x2 - x1;
      for (const side of [-1, 1]) {
        const wz = side * (RIVER_HALF + 0.8);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(len, 1.4, 1.4), wallMat);
        wall.position.set(midX, 0.7, wz); grp.add(wall);
        addBoxCollider(midX, wz, len, 1.8);
      }
    }

    const deckMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
    for (const bx of bridgeXs) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.6, RIVER_HALF * 2), deckMat);
      deck.position.set(bx, BRIDGE_H - 0.3, 0); grp.add(deck);
      for (const dir of [-1, 1]) {
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(22, 0.6, 16), deckMat);
        ramp.position.set(bx, BRIDGE_H / 2 - 0.3, dir * (RIVER_HALF + 7.5));
        ramp.rotation.x = dir * 0.115; grp.add(ramp);
      }
      for (const sx of [-10.8, 10.8]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, RIVER_HALF * 2 + 16), wallMat);
        rail.position.set(bx + sx, BRIDGE_H + 0.5, 0); grp.add(rail);
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, RIVER_HALF * 2 + 16), neonMat);
        line.position.set(bx + sx * 0.96, BRIDGE_H + 1.25, 0); grp.add(line);
        addBoxCollider(bx + sx, 0, 1.0, RIVER_HALF * 2 + 16);
      }
    }

    // Телебашня «Восточная жемчужина»
    const tx = -HALF + 6 * STEP + 36, tz = -RIVER_HALF - 20;
    const steel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 });
    const pink = new THREE.MeshStandardMaterial({ color: 0xdb2777, emissive: 0xff0088, emissiveIntensity: 0.85 });
    const cyan = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x00ccff, emissiveIntensity: 0.8 });

    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.8, 95, 10), steel);
      leg.position.set(tx + Math.cos(ang) * 8, 47, tz + Math.sin(ang) * 8);
      leg.rotation.z = Math.cos(ang) * 0.14; leg.rotation.x = -Math.sin(ang) * 0.14; grp.add(leg);
    }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 130, 12), steel);
    core.position.set(tx, 65, tz); grp.add(core);
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 18), pink);
    s1.position.set(tx, 46, tz); grp.add(s1);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 16), pink);
    s2.position.set(tx, 100, tz); grp.add(s2);
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 12), cyan);
    s3.position.set(tx, 130, tz); grp.add(s3);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.2, 45, 8), new THREE.MeshBasicMaterial({ color: 0xff77ee }));
    sp.position.set(tx, 155, tz); grp.add(sp);
    addBoxCollider(tx, tz, 24, 24);

    // Небоскрёбы и детальные деревья со стволами и клумбами
    const mats = [
      new THREE.MeshStandardMaterial({ map: createBuildingTex('#00ffff'), roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ map: createBuildingTex('#ff00aa'), roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ map: createBuildingTex('#fbbf24'), roughness: 0.3 })
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3219, roughness: 0.9 });
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85 });
    const leafLight = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
    const curbRing = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });

    for (let ix = 0; ix < GRID; ix++) {
      for (let iz = 0; iz < GRID; iz++) {
        const cx = -HALF + ix * STEP + STEP / 2, cz = -HALF + iz * STEP + STEP / 2;
      if (Math.abs(cz) < RIVER_HALF + 28 || Math.hypot(cx - tx, cz - tz) < 40 || (iz === 2 && (ix === 2 || ix === 3))) continue;
 

        const curb = new THREE.Mesh(new THREE.BoxGeometry(BLOCK, 0.25, BLOCK), new THREE.MeshStandardMaterial({ color: 0x1e2533 }));
        curb.position.set(cx, 0.12, cz); grp.add(curb);

        const isSky = ix >= 4 && cz < 0;
        for (let b = 0; b < (isSky ? 2 : 3); b++) {
          const bw = isSky ? 26 : 19, bd = isSky ? 26 : 19;
          const bh = isSky ? (70 + ((ix + iz + b) % 4) * 25) : (26 + ((ix * b) % 3) * 14);
          const ox = cx + (b === 0 ? -16 : 16), oz = cz + (b % 2 === 0 ? -15 : 15);
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mats[(ix + iz + b) % 3]);
          mesh.position.set(ox, bh / 2 + 0.2, oz); grp.add(mesh);
          addBoxCollider(ox, oz, bw + 1.4, bd + 1.4);
        }

        const edge = BLOCK / 2 - 2.5;
        for (let k = -edge + 12; k <= edge - 12; k += 24) {
          for (const s of [-1, 1]) {
            const txp = cx + k, tzp = cz + s * edge;
            const tree = new THREE.Group();
            tree.position.set(txp, 0.25, tzp);
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.35, 10), curbRing);
            pot.position.y = 0.17; tree.add(pot);
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 3.4, 8), trunkMat);
            trunk.position.y = 1.7; tree.add(trunk);
            const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), leafDark);
            c1.position.set(0, 3.9, 0); tree.add(c1);
            const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 1), leafLight);
            c2.position.set(0.6, 4.9, 0.4); tree.add(c2);
            const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), leafDark);
            c3.position.set(-0.6, 4.7, -0.4); tree.add(c3);
            grp.add(tree);
            addBoxCollider(txp, tzp, 1.4, 1.4);
          }
        }
      }
    }
  }

  function getSurfaceY(x, z) {
    if (Math.abs(z) <= RIVER_HALF + 8 && bridgeXs.some(bx => Math.abs(x - bx) < 11.5)) {
      const d = Math.abs(z);
      return d > RIVER_HALF ? Math.max(0, (1 - (d - RIVER_HALF) / 8) * BRIDGE_H) : BRIDGE_H;
    }
    return 0;
  }

  function resolveCollisions(pos, radius) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const dx = pos.x - c.x, dz = pos.z - c.z;
      const px = (c.hw + radius) - Math.abs(dx), pz = (c.hd + radius) - Math.abs(dz);
      if (px > 0 && pz > 0) {
        if (px < pz) pos.x += dx >= 0 ? px : -px;
        else pos.z += dz >= 0 ? pz : -pz;
      }
    }
    const limit = HALF + 15;
    pos.x = Math.max(-limit, Math.min(limit, pos.x));
    pos.z = Math.max(-limit, Math.min(limit, pos.z));
  }

  
    // --- ТРАМПЛИНЫ (МАЛЕНЬКИЕ УЛИЧНЫЕ И БОЛЬШИЕ ЧЕРЕЗ РЕКУ) ---
    const ramps = [];
    function createRampMesh(grp, x, z, dirZ, w, len, h, isBig) {
        const g = new THREE.Group();
        const shape = new THREE.Shape();
        shape.moveTo(-len / 2, 0); shape.lineTo(len / 2, 0); shape.lineTo(len / 2, h); shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
        geo.translate(0, 0, -w / 2); geo.rotateY(dirZ > 0 ? -Math.PI / 2 : Math.PI / 2);
        const mat = new THREE.MeshStandardMaterial({ color: isBig ? 0x1e293b : 0x27272a, roughness: 0.4 });
        const neon = new THREE.MeshBasicMaterial({ color: isBig ? 0xff00aa : 0x00ffff });
        g.add(new THREE.Mesh(geo, mat));
        [-w / 2 + 0.25, w / 2 - 0.25].forEach(sx => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, Math.hypot(len, h)), neon);
            rail.position.set(sx, h / 2 + 0.1, 0); rail.rotation.x = dirZ * Math.atan2(h, len);
            g.add(rail);
        });
        g.position.set(x, 0, z); grp.add(g);
        ramps.push({ x, z, dirZ, hw: w / 2, hl: len / 2, h, launchMult: isBig ? 0.56 : 0.34 });
    }

       const origBuild = build;
    build = function(scene) {
        const res = origBuild(scene);
        // 4 пары огромных трамплинов через реку с двух берегов (на дорогах без мостов)
        [1, 3, 5, 7].forEach(i => {
            const rx = -HALF + i * STEP;
            createRampMesh(scene, rx, -(RIVER_HALF + 16), 1, 16, 26, 7.2, true);
            createRampMesh(scene, rx, (RIVER_HALF + 16), -1, 16, 26, 7.2, true);
            for (let k = colliders.length - 1; k >= 0; k--) {
                if (Math.abs(colliders[k].z) > 40 && Math.abs(colliders[k].z) < 52 && Math.abs(colliders[k].x - rx) < 45) {
                    colliders.splice(k, 1);
                }
            }
        });
               // Маленькие уличные трамплины (только на дорогах с мостами и вдали от реки)
        for (let i = 0; i <= GRID; i += 2) {
            for (let j = 1; j < GRID; j += 2) {
                const rz = -HALF + j * STEP;
                if (Math.abs(rz) > RIVER_HALF + 85) {
                    createRampMesh(scene, -HALF + i * STEP, rz, (i + j) % 4 === 0 ? 1 : -1, 11, 12, 2.3, false);
    
                }
            }
        }
        return res;
    };

    function getRampData(x, z) {
        for (const r of ramps) {
            if (Math.abs(x - r.x) < r.hw && Math.abs(z - r.z) < r.hl) {
                const t = ((z - r.z) * r.dirZ + r.hl) / (r.hl * 2);
                return { y: t * r.h, slope: (r.h / (r.hl * 2)) * r.dirZ, launchMult: r.launchMult, isEdge: t > 0.85 };
            }
        }
        return null;
    }

    return { build, getSurfaceY, resolveCollisions, addBoxCollider, GRID, STEP, HALF, RIVER_HALF, bridgeXs, getRampData };
})();

