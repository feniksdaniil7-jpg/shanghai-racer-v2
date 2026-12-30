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
    // Генератор яркой текстуры окон для небоскрёбов
    function createWindowTex(bgHex, winHex) {
        const c = document.createElement('canvas'); c.width = 128; c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 128, 256);
        ctx.fillStyle = winHex;
        for (let y = 6; y < 252; y += 10) {
            for (let x = 6; x < 124; x += 12) {
                if ((x * 7 + y * 13) % 5 !== 0) ctx.fillRect(x, y, 7, 5);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 8);
        return tex;
    }

    function buildShanghaiLandmarks(scene) {
        const stMat = new THREE.MeshStandardMaterial({ map: createWindowTex('#0c2442', '#7dd3fc'), emissive: 0x0ea5e9, emissiveMap: createWindowTex('#000000', '#38bdf8'), emissiveIntensity: 0.75, roughness: 0.2 });
        const swfcMat = new THREE.MeshStandardMaterial({ map: createWindowTex('#172554', '#93c5fd'), emissive: 0x3b82f6, emissiveMap: createWindowTex('#000000', '#60a5fa'), emissiveIntensity: 0.75, roughness: 0.2 });
        const jmMat = new THREE.MeshStandardMaterial({ map: createWindowTex('#27201c', '#fde047'), emissive: 0xf59e0b, emissiveMap: createWindowTex('#000000', '#fbbf24'), emissiveIntensity: 0.8, roughness: 0.25 });
        const neonCyan = new THREE.MeshBasicMaterial({ color: 0x00ffff });
        const neonGold = new THREE.MeshBasicMaterial({ color: 0xffd700 });

        // 1. Шанхайская башня (632м) — на берегу с телебашней (z = -130)
        const stGroup = new THREE.Group();
        for (let i = 0; i < 18; i++) {
            const sc = 1 - i * 0.026;
            const seg = new THREE.Mesh(new THREE.CylinderGeometry(18 * sc, 18.5 * sc, 14.5, 6), stMat);
            seg.position.y = i * 14 + 7; seg.rotation.y = i * 0.11;
            stGroup.add(seg);
            if (i % 2 === 0) {
                const ring = new THREE.Mesh(new THREE.TorusGeometry(18.4 * sc, 0.45, 6, 6), neonCyan);
                ring.rotation.set(Math.PI / 2, 0, i * 0.11); ring.position.y = i * 14;
                stGroup.add(ring);
            }
        }
        stGroup.position.set(145, 0, -130); scene.add(stGroup); addBoxCollider(145, -130, 38, 38);

        // 2. SWFC «Открывашка» (492м) — рядом с телебашней
        const swfc = new THREE.Group();
        const bodyLow = new THREE.Mesh(new THREE.BoxGeometry(30, 165, 30), swfcMat); bodyLow.position.y = 82.5;
        const legL = new THREE.Mesh(new THREE.BoxGeometry(6, 36, 26), swfcMat); legL.position.set(-11, 183, 0);
        const legR = new THREE.Mesh(new THREE.BoxGeometry(6, 36, 26), swfcMat); legR.position.set(11, 183, 0);
        const topBridge = new THREE.Mesh(new THREE.BoxGeometry(28, 8, 26), swfcMat); topBridge.position.set(0, 203, 0);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(17.5, 34.5, 26.8), neonCyan);
        const innerCut = new THREE.Mesh(new THREE.BoxGeometry(15.5, 32.5, 27.2), new THREE.MeshBasicMaterial({ color: 0x050814 }));
        rim.position.set(0, 183, 0); innerCut.position.set(0, 183, 0);
        swfc.add(bodyLow, legL, legR, topBridge, rim, innerCut);
        swfc.position.set(60, 0, -135); scene.add(swfc); addBoxCollider(60, -135, 32, 32);

        // 3. Башня Цзинь Мао (421м) — золотая пагода на том же берегу
        const jm = new THREE.Group();
        for (let t = 0; t < 7; t++) {
            const w = 28 - t * 2.8, h = 21;
            const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), jmMat); tier.position.y = t * h + h / 2;
            const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 1, 0.9, w + 1), neonGold); trim.position.y = (t + 1) * h;
            jm.add(tier, trim);
        }
        const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 34, 8), neonGold); spire.position.y = 164;
        jm.add(spire); jm.position.set(-40, 0, -130); scene.add(jm); addBoxCollider(-40, -130, 30, 30);
    }

    
   

    // --- ШАГ 3: СТАРЫЙ ГОРОД С КИТАЙСКИМИ КРЫШАМИ, ФОНАРИКАМИ И ЛЮДЬМИ ---
    function buildOldTownWithPeople(scene) {
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 });
        const lanternMat = new THREE.MeshBasicMaterial({ color: 0xff2a00 });

        // Традиционные китайские домики-пагоды и красные фонари на южном берегу (z < -70)
        for (let i = 0; i < GRID; i++) {
            const ox = -HALF + i * STEP + 45;
            const oz = -140;
            if (Math.abs(ox) > HALF - 40) continue;

            for (let k = -1; k <= 1; k += 2) {
                const house = new THREE.Group();
                const base = new THREE.Mesh(new THREE.BoxGeometry(16, 7.5, 14), wallMat);
                base.position.y = 3.75;
                // Двухъярусная загнутая крыша-пагода
                const roof1 = new THREE.Mesh(new THREE.ConeGeometry(13.5, 4.2, 4), roofMat);
                roof1.position.y = 9.4; roof1.rotation.y = Math.PI / 4;
                const roof2 = new THREE.Mesh(new THREE.ConeGeometry(9.5, 3.5, 4), roofMat);
                roof2.position.y = 12.6; roof2.rotation.y = Math.PI / 4;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.45, 14.6), goldMat);
                trim.position.y = 7.5;
                house.add(base, roof1, roof2, trim);

                // Красные китайские фонарики по углам крыши
                [-7.5, 7.5].forEach(lx => {
                    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), lanternMat);
                    lantern.position.set(lx, 6.6, 7.2);
                    house.add(lantern);
                });

                house.position.set(ox + k * 11, 0, oz);
                scene.add(house);
                addBoxCollider(ox + k * 11, oz, 17, 15);
            }
        }

        // Люди (пешеходы) на улицах Старого города и у ларьков
        const clothColors = [0xef4444, 0x3b82f6, 0xfbbf24, 0x10b981, 0xa855f7, 0xf4f4f5];
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.6 });
        const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

        for (let p = 0; p < 70; p++) {
            const person = new THREE.Group();
            const cMat = new THREE.MeshStandardMaterial({ color: clothColors[p % clothColors.length], roughness: 0.7 });
            const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.28), pantsMat);
            legs.position.y = 0.425;
            const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.75, 0.32), cMat);
            torso.position.y = 1.22;
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), skinMat);
            head.position.y = 1.82;
            person.add(legs, torso, head);

            const px = (Math.random() - 0.5) * (HALF * 1.6);
            const pz = -68 - Math.random() * 140;
            person.position.set(px, 0, pz);
            person.rotation.y = Math.random() * Math.PI * 2;
            scene.add(person);
        }
    }

        function buildStreetStallsAndTowers(scene) {
        const citiMat = new THREE.MeshStandardMaterial({ map: createWindowTex('#0f172a', '#60a5fa'), emissive: 0x2563eb, emissiveMap: createWindowTex('#000000', '#3b82f6'), emissiveIntensity: 0.85, roughness: 0.2 });
        const bocomMat = new THREE.MeshStandardMaterial({ map: createWindowTex('#1e1b4b', '#c084fc'), emissive: 0x9333ea, emissiveMap: createWindowTex('#000000', '#a855f7'), emissiveIntensity: 0.8, roughness: 0.2 });

        // Доп. высотки тоже на берегу с телебашней (z = -120)
        const citi = new THREE.Mesh(new THREE.BoxGeometry(26, 150, 22), citiMat);
        citi.position.set(225, 75, -120);
        const citiScreen = new THREE.Mesh(new THREE.PlaneGeometry(21, 105), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        citiScreen.position.set(225, 75, -108.8);
        scene.add(citi, citiScreen); addBoxCollider(225, -120, 28, 24);

        const bocom = new THREE.Mesh(new THREE.CylinderGeometry(12, 14, 138, 8), bocomMat);
        bocom.position.set(-145, 69, -120);
        scene.add(bocom); addBoxCollider(-145, -120, 26, 26);

        // Встроенные в дома ларьки вдоль улиц
        const stallColors = [0xff4500, 0x00e5ff, 0xffd700, 0xff1493, 0x22c55e];
        const darkWall = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
        const counterMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
        for (let i = 0; i < GRID; i++) {
            for (let j = 0; j < GRID; j++) {
                const bx = -HALF + i * STEP + 45, bz = -HALF + j * STEP + 45;
                if (Math.abs(bz) < RIVER_HALF + 35 || Math.abs(bx) > HALF - 40) continue;
                for (let s = 0; s < 2; s++) {
                    const col = stallColors[(i + j + s) % stallColors.length];
                    const stall = new THREE.Group();
                    const recess = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 1.4), darkWall); recess.position.set(0, 1.8, 0);
                    const glow = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 2.8), new THREE.MeshBasicMaterial({ color: col })); glow.position.set(0, 1.9, 0.72);
                    const awning = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.25, 2.2), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })); awning.position.set(0, 3.5, 1.2); awning.rotation.x = 0.25;
                    const sign = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.75, 0.25), new THREE.MeshBasicMaterial({ color: 0xffffff })); sign.position.set(0, 4.2, 0.85);
                    const counter = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.05, 0.9), counterMat); counter.position.set(0, 0.52, 1.1);
                    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.8, 10), counterMat); table.position.set((s === 0 ? -2.2 : 2.2), 0.4, 2.6);
                    stall.add(recess, glow, awning, sign, counter, table);
                    stall.position.set(bx + (s === 0 ? -12 : 12), 0, bz - 24.6); stall.rotation.y = Math.PI;
                    scene.add(stall);
                }
            }
        }
    }

    function buildOldTownWithPeople(scene) {
        const wallMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x450a0a, emissiveIntensity: 0.4, roughness: 0.6 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.5 });
        const lanternMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });

        // Старый город на противоположном от Телебашни берегу (Набережная Вайтань, z = +115)
        for (let i = 0; i < GRID; i++) {
            const ox = -HALF + i * STEP + 45, oz = 115;
            if (Math.abs(ox) > HALF - 40) continue;
            for (let k = -1; k <= 1; k += 2) {
                const house = new THREE.Group();
                const base = new THREE.Mesh(new THREE.BoxGeometry(16, 7.5, 14), wallMat); base.position.y = 3.75;
                const roof1 = new THREE.Mesh(new THREE.ConeGeometry(13.5, 4.2, 4), roofMat); roof1.position.y = 9.4; roof1.rotation.y = Math.PI / 4;
                const roof2 = new THREE.Mesh(new THREE.ConeGeometry(9.5, 3.5, 4), roofMat); roof2.position.y = 12.6; roof2.rotation.y = Math.PI / 4;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.45, 14.6), goldMat); trim.position.y = 7.5;
                house.add(base, roof1, roof2, trim);
                [-7.5, 7.5].forEach(lx => {
                    const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 8), lanternMat); l1.position.set(lx, 6.6, 7.2);
                    const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 8), lanternMat); l2.position.set(lx, 6.6, -7.2);
                    house.add(l1, l2);
                });
                house.position.set(ox + k * 11, 0, oz); scene.add(house); addBoxCollider(ox + k * 11, oz, 17, 15);
            }
        }

        // 80 ярких пешеходов в Старом городе (z > +65)
        const clothColors = [0xef4444, 0x3b82f6, 0xfbbf24, 0x10b981, 0xa855f7, 0xffffff];
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 });
        const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
        for (let p = 0; p < 80; p++) {
            const person = new THREE.Group();
            const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.28), pantsMat); legs.position.y = 0.425;
            const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.75, 0.32), new THREE.MeshStandardMaterial({ color: clothColors[p % clothColors.length], roughness: 0.6 })); torso.position.y = 1.22;
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), skinMat); head.position.y = 1.82;
            person.add(legs, torso, head);
            person.position.set((Math.random() - 0.5) * (HALF * 1.6), 0, 68 + Math.random() * 140);
            person.rotation.y = Math.random() * Math.PI * 2;
            scene.add(person);
        }
    }

const prevBuild = build;
    build = function(scene) {
        const res = prevBuild(scene);
        buildShanghaiLandmarks(scene);
        buildStreetStallsAndTowers(scene);
        buildOldTownWithPeople(scene);
        return res;
    };

    return { build, getSurfaceY, resolveCollisions, addBoxCollider, GRID, STEP, HALF, RIVER_HALF, bridgeXs, getRampData };
})();


