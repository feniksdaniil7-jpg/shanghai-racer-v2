/* CITY_LIFE.JS — 7-Eleven, FamilyMart, парки, китайские улочки, набережная с людьми и физика ДТП */
window.CityLife = (function() {
  'use strict';

  function makeShopTex(brand) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#0f172a'; g.fillRect(0, 0, 256, 128);

    if (brand === '711') {
      g.fillStyle = '#ea580c'; g.fillRect(0, 0, 256, 12);
      g.fillStyle = '#16a34a'; g.fillRect(0, 12, 256, 12);
      g.fillStyle = '#dc2626'; g.fillRect(0, 24, 256, 10);
      g.fillStyle = '#ffffff'; g.fillRect(0, 34, 256, 6);
      g.font = 'bold 24px sans-serif'; g.fillStyle = '#ffffff'; g.textAlign = 'center';
      g.fillText('7-ELEVEN', 128, 28);
    } else {
      g.fillStyle = '#0284c7'; g.fillRect(0, 0, 256, 18);
      g.fillStyle = '#22c55e'; g.fillRect(0, 18, 256, 16);
      g.fillStyle = '#ffffff'; g.fillRect(0, 34, 256, 6);
      g.font = 'bold 22px sans-serif'; g.fillStyle = '#ffffff'; g.textAlign = 'center';
      g.fillText('FamilyMart', 128, 26);
    }

    // Витрины с полками и подсветкой
    g.fillStyle = '#e0f2fe'; g.fillRect(14, 48, 106, 72); g.fillRect(136, 48, 106, 72);
    g.fillStyle = '#38bdf8';
    for (let y = 62; y < 115; y += 16) {
      g.fillRect(18, y, 98, 4); g.fillRect(140, y, 98, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function init(scene) {
    const W = window.World;
    const grp = new THREE.Group();
    scene.add(grp);

    const tex711 = makeShopTex('711');
    const texFam = makeShopTex('fam');
    const roof711 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
    const roofFam = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 });

    // 1. Магазины 7-Eleven и FamilyMart, парки и старо-китайские улочки
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.9 });
    const pathMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const pondMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.15, metalness: 0.8 });
    const chinaWall = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.7 });
    const chinaRoof = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

    let shopToggle = 0;
    for (let ix = 0; ix < W.GRID; ix++) {
      for (let iz = 0; iz < W.GRID; iz++) {
        const cx = -W.HALF + ix * W.STEP + W.STEP / 2;
        const cz = -W.HALF + iz * W.STEP + W.STEP / 2;
        if (Math.abs(cz) < W.RIVER_HALF + 28) continue;

        // Парки (зелёный газон, пруд и дорожки)
        if ((ix === 1 && iz === 1) || (ix === 6 && iz === 6) || (ix === 2 && iz === 6)) {
          const lawn = new THREE.Mesh(new THREE.BoxGeometry(W.STEP - 22, 0.35, W.STEP - 22), grassMat);
          lawn.position.set(cx, 0.18, cz); grp.add(lawn);
          const pond = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 0.4, 20), pondMat);
          pond.position.set(cx, 0.22, cz); grp.add(pond);
          const walk = new THREE.Mesh(new THREE.BoxGeometry(W.STEP - 24, 0.38, 4), pathMat);
          walk.position.set(cx, 0.2, cz); grp.add(walk);
          continue;
        }

        // Старо-китайские улочки с красными крышами и фонариками
        if ((ix === 2 && iz === 1) || (ix === 5 && iz === 6)) {
          for (const side of [-1, 1]) {
            const house = new THREE.Mesh(new THREE.BoxGeometry(28, 9, 14), chinaWall);
            house.position.set(cx, 4.7, cz + side * 18); grp.add(house);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(18, 4.5, 4), chinaRoof);
            roof.rotation.y = Math.PI / 4; roof.position.set(cx, 11.2, cz + side * 18); grp.add(roof);
            W.addBoxCollider(cx, cz + side * 18, 29, 15);
          }
          for (let lx = -22; lx <= 22; lx += 11) {
            const lan = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), lanternMat);
            lan.position.set(cx + lx, 7.5, cz); grp.add(lan);
          }
          continue;
        }

        // Магазины 7-Eleven и FamilyMart на углах кварталов
        if ((ix + iz) % 2 === 1) {
          const is711 = (shopToggle++) % 2 === 0;
          const sx = cx - 22, sz = cz + (cz < 0 ? 22 : -22);
          const shopMat = new THREE.MeshStandardMaterial({ map: is711 ? tex711 : texFam, emissive: 0x222222 });
          const box = new THREE.Mesh(new THREE.BoxGeometry(14, 5.5, 10), shopMat);
          box.position.set(sx, 2.95, sz); grp.add(box);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.6, 10.6), is711 ? roof711 : roofFam);
          cap.position.set(sx, 5.9, sz); grp.add(cap);
          W.addBoxCollider(sx, sz, 15, 11);
        }
      }
    }

    // 2. Прогулочная набережная с тропинками, лавочками, кустами и людьми
    const benchWood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
    const benchIron = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 });
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
    const promMat = new THREE.MeshStandardMaterial({ color: 0x27303f, roughness: 0.85 });

    for (const side of [-1, 1]) {
      const pz = side * (W.RIVER_HALF + 8);
      const prom = new THREE.Mesh(new THREE.PlaneGeometry(W.GRID * W.STEP, 13), promMat);
      prom.rotation.x = -Math.PI / 2; prom.position.set(0, 0.05, pz); grp.add(prom);

      for (let x = -W.HALF + 20; x <= W.HALF - 20; x += 28) {
        if (W.bridgeXs.some(bx => Math.abs(x - bx) < 16)) continue;

        // Лавочка лицом к реке
        const bSeat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.8), benchWood);
        bSeat.position.set(x, 0.55, side * (W.RIVER_HALF + 3.5)); grp.add(bSeat);
        const bBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 0.12), benchWood);
        bBack.position.set(x, 0.9, side * (W.RIVER_HALF + 3.9)); grp.add(bBack);
        const bLeg = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 0.6), benchIron);
        bLeg.position.set(x, 0.25, side * (W.RIVER_HALF + 3.5)); grp.add(bLeg);
        W.addBoxCollider(x, side * (W.RIVER_HALF + 3.5), 3.4, 1.2);

        // Пышные кусты вдоль набережной
        for (const ox of [-6, 6]) {
          const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), bushMat);
          bush.scale.set(1.3, 0.75, 1.1);
          bush.position.set(x + ox, 0.65, side * (W.RIVER_HALF + 12.5)); grp.add(bush);
        }
      }
    }

    // 3. Много гуляющих людей ТОЛЬКО по набережной
    const peds = new Array();
    const shirts = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x10b981, 0xa855f7, 0xffffff, 0xf97316];
    const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
    const pants = new THREE.MeshStandardMaterial({ color: 0x1e293b });

    for (let i = 0; i < 140; i++) {
      const g = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.24), new THREE.MeshStandardMaterial({ color: shirts[i % shirts.length] }));
      torso.position.y = 1.05; g.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), skin);
      head.position.y = 1.54; g.add(head);
      const lL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.16), pants);
      lL.position.set(-0.11, 0.38, 0); g.add(lL);
      const lR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.16), pants);
      lR.position.set(0.11, 0.38, 0); g.add(lR);

      const side = i % 2 === 0 ? -1 : 1;
      const x = -W.HALF + 15 + Math.random() * (W.GRID * W.STEP - 30);
      const z = side * (W.RIVER_HALF + 5.5 + Math.random() * 5.5);
      const dir = Math.random() > 0.5 ? 1 : -1;

      g.position.set(x, 0.05, z);
      g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      grp.add(g);
      peds.push({ g: g, x: x, z: z, dir: dir, spd: 1.4 + Math.random() * 1.1, ph: Math.random() * 6, lL: lL, lR: lR });
    }

    return { peds: peds };
  }

  // Физика столкновений с машинами трафика + анимация людей на набережной
  function update(dt, state, currentVeh, traffic, data) {
    const W = window.World;
    // 1. Столкновения игрока и машин трафика (отскок + возврат на родную полосу)
    for (let i = 0; i < traffic.length; i++) {
      const t = traffic[i];
      if (t.vx === undefined) {
        t.vx = 0;
        t.vz = 0;
        t.laneX = t.x;
        t.laneZ = t.z;
        t.baseYaw = t.g.rotation.y;
      }

      // Применяем физику отскока при ударе
      if (Math.abs(t.vx) > 0.05 || Math.abs(t.vz) > 0.05) {
        t.x += t.vx * dt;
        t.z += t.vz * dt;
        t.vx *= Math.pow(0.04, dt);
        t.vz *= Math.pow(0.04, dt);
      } else {
        // Плавно возвращаем машину обратно на её родную полосу после ДТП
        if (t.horiz) {
          const diffZ = t.laneZ - t.z;
          t.z += diffZ * Math.min(1, 2.5 * dt);
          t.g.rotation.y = t.baseYaw - Math.max(-0.4, Math.min(0.4, diffZ * 0.15)) * t.dir;
        } else {
          const diffX = t.laneX - t.x;
          t.x += diffX * Math.min(1, 2.5 * dt);
          t.g.rotation.y = t.baseYaw + Math.max(-0.4, Math.min(0.4, diffX * 0.15)) * t.dir;
        }
      }
      t.g.position.set(t.x, W.getSurfaceY(t.x, t.z), t.z);

      const dx = state.x - t.x;
      const dz = state.z - t.z;
      const dist = Math.hypot(dx, dz);
      const minDist = currentVeh.radius + 1.85;

      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minDist - dist;

        state.x += nx * overlap * 0.65;
        state.z += nz * overlap * 0.65;
        t.x -= nx * overlap * 0.45;
        t.z -= nz * overlap * 0.45;

        const impact = Math.max(12, Math.abs(state.speed) * 0.65);
        t.vx -= nx * impact;
        t.vz -= nz * impact;
        state.speed = -state.speed * 0.45;
      }
    }


    // 2. Движение пешеходов строго вдоль набережной
    if (data && data.peds) {
      const lim = W.HALF - 15;
      for (let i = 0; i < data.peds.length; i++) {
        const p = data.peds[i];
        p.x += p.dir * p.spd * dt;
        if (p.x > lim) { p.x = lim; p.dir = -1; p.g.rotation.y = -Math.PI / 2; }
        if (p.x < -lim) { p.x = -lim; p.dir = 1; p.g.rotation.y = Math.PI / 2; }
        p.ph += dt * p.spd * 4.5;
        p.lL.rotation.x = Math.sin(p.ph) * 0.55;
        p.lR.rotation.x = -Math.sin(p.ph) * 0.55;
        p.g.position.set(p.x, 0.05, p.z);
      }
    }
  }

  return { init: init, update: update };
})();
