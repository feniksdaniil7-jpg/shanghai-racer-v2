/* NIGHT_MARKET.JS — Яркий азиатский ночной рынок с разными прилавками, неоном и покупателями */
window.NightMarket = (function() {
  'use strict';

  function makeNeonBanner(text, bg, border, fg) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 512, 96);
    g.strokeStyle = border; g.lineWidth = 6; g.strokeRect(4, 4, 504, 88);
    g.font = 'bold 38px sans-serif'; g.fillStyle = fg; g.textAlign = 'center';
    g.fillText(text, 256, 60);
    return new THREE.CanvasTexture(c);
  }

  function init(scene) {
    const W = window.World;
    const grp = new THREE.Group();
    scene.add(grp);

    const shoppers = new Array();
    const stalls = new Array();

    // Материалы для разных прилавков
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 });
    const grillGlow = new THREE.MeshBasicMaterial({ color: 0xff5500 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });

    const roofMats = [
      new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x881337, emissiveIntensity: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x075985, emissiveIntensity: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x14532d, emissiveIntensity: 0.4 })
    ];

    const neonBulbs = [
      new THREE.MeshBasicMaterial({ color: 0xff00aa }),
      new THREE.MeshBasicMaterial({ color: 0x00ffff }),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
      new THREE.MeshBasicMaterial({ color: 0xff5500 })
    ];

    // Строим рынок на двух кварталах: (2, 2) и (3, 2)
   const marketCols = new Array(2, 3);
    for (let m = 0; m < marketCols.length; m++) {
      const ix = marketCols[m];
      const cx = -W.HALF + ix * W.STEP + W.STEP / 2;
      const cz = -W.HALF + 2 * W.STEP + W.STEP / 2;

      // Брусчатка площади ночного рынка
      const plaza = new THREE.Mesh(
        new THREE.BoxGeometry(W.STEP - 18, 0.28, W.STEP - 18),
        new THREE.MeshStandardMaterial({ color: 0x1e2536, roughness: 0.8 })
      );
      plaza.position.set(cx, 0.14, cz); grp.add(plaza);

      // Неоновые входные арки с двух сторон квартала
      for (const side of [-1, 1]) {
        const az = cz + side * 34;
        for (const px of [-9, 9]) {
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 8.5, 8), steelMat);
          pillar.position.set(cx + px, 4.4, az); grp.add(pillar);
          W.addBoxCollider(cx + px, az, 1.4, 1.4);
        }
        const archTex = makeNeonBanner(m === 0 ? '★ SHANGHAI NIGHT MARKET ★' : '★ STREET FOOD & BAZAAR ★', '#090d1a', '#ff00aa', '#00ffff');
        const banner = new THREE.Mesh(new THREE.BoxGeometry(19, 2.8, 0.6), new THREE.MeshBasicMaterial({ map: archTex }));
        banner.position.set(cx, 7.6, az); grp.add(banner);
      }

      // 3 ряда РАЗНЫХ прилавков с проходами между ними
      const rowXs = [-22, 0, 22];
      for (let r = 0; r < rowXs.length; r++) {
        const sx = cx + rowXs[r];
        for (let slot = -1; slot <= 1; slot++) {
          const sz = cz + slot * 19;
          const kind = (r + slot + m + 4) % 4; // 0: гриль/лапша, 1: фрукты, 2: неон-сувениры, 3: напитки/чай
          const stall = new THREE.Group();
          stall.position.set(sx, 0.28, sz);

          if (kind === 0) {
            // Фуд-трак / стальной прилавок с горящим грилем и вытяжкой
            const counter = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.2, 11), steelMat);
            counter.position.y = 0.6; stall.add(counter);
            const grill = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.15, 5.5), grillGlow);
            grill.position.set(0, 1.25, 0); stall.add(grill);
            const hood = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.9, 9), steelMat);
            hood.position.set(0, 3.8, 0); stall.add(hood);
          } else if (kind === 1) {
            // Фруктовый развал с цветными ящиками под наклоном
            const base = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.0, 11), woodMat);
            base.position.y = 0.5; stall.add(base);
            const fruitCols = [0xef4444, 0xfacc15, 0x22c55e, 0xf97316, 0xa855f7];
            for (let f = -4; f <= 4; f += 2) {
              const crate = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.6), new THREE.MeshStandardMaterial({ color: fruitCols[Math.abs(f) % 5] }));
              crate.position.set(1.5, 1.25, f); crate.rotation.z = -0.25; stall.add(crate);
              const crate2 = crate.clone(); crate2.position.set(-1.5, 1.25, f); crate2.rotation.z = 0.25; stall.add(crate2);
            }
          } else if (kind === 2) {
            // Лавка сувениров со светящимися стеклянными витринами
            const base = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.1, 11), woodMat);
            base.position.y = 0.55; stall.add(base);
            const showcase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.1, 10.2), glassMat);
            showcase.position.y = 1.65; stall.add(showcase);
          } else {
            // Бар с бабл-ти и неоновыми бочками
            const bar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.35, 11), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
            bar.position.y = 0.68; stall.add(bar);
            const neonEdge = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.18, 11.2), neonBulbs[(r + m) % 4]);
            neonEdge.position.y = 1.38; stall.add(neonEdge);
          }

          // Стойки, цветной шатёр и гирлянда лампочек по периметру крыши
          for (const px of [-3.4, 3.4]) {
            for (const pz of [-5.0, 5.0]) {
              const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.8, 6), steelMat);
              post.position.set(px, 1.9, pz); stall.add(post);
            }
          }
          const roof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.35, 12.2), roofMats[(r + slot + 4) % 4]);
          roof.position.y = 3.95; stall.add(roof);

          // Светящиеся неоновые лампочки вдоль козырька
          const bulbMat = neonBulbs[(r + slot + 4) % 4];
          for (let bz = -5.5; bz <= 5.5; bz += 2.2) {
            const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), bulbMat);
            b1.position.set(4.1, 3.7, bz); stall.add(b1);
            const b2 = b1.clone(); b2.position.set(-4.1, 3.7, bz); stall.add(b2);
          }

          grp.add(stall);
          W.addBoxCollider(sx, sz, 8.2, 11.8);
          stalls.push(stall);
        }
      }

      // Покупатели и продавцы между рядами рынка
      const shirts = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x10b981, 0xa855f7, 0xffffff, 0xf97316];
      const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
      const pants = new THREE.MeshStandardMaterial({ color: 0x1e293b });

      for (let p = 0; p < 32; p++) {
        const pg = new THREE.Group();
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.24), new THREE.MeshStandardMaterial({ color: shirts[p % shirts.length] }));
        torso.position.y = 1.05; pg.add(torso);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), skin);
        head.position.y = 1.54; pg.add(head);
        const lL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.16), pants);
        lL.position.set(-0.11, 0.38, 0); pg.add(lL);
        const lR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.16), pants);
        lR.position.set(0.11, 0.38, 0); pg.add(lR);

        // Ставим людей строго в широкие проходы между рядами прилавков
        const aisleX = cx + (p % 2 === 0 ? -11 : 11);
        const pz = cz + (Math.random() - 0.5) * 54;
        const dir = Math.random() > 0.5 ? 1 : -1;
        pg.position.set(aisleX, 0.28, pz);
        pg.rotation.y = dir > 0 ? 0 : Math.PI;
        grp.add(pg);

        shoppers.push({ g: pg, x: aisleX, z: pz, minZ: cz - 28, maxZ: cz + 28, dir: dir, spd: 1.2 + Math.random() * 0.9, ph: Math.random() * 6, lL: lL, lR: lR });
      }
    }

    return { shoppers: shoppers };
  }

  function update(dt, data) {
    if (!data || !data.shoppers) return;
    for (let i = 0; i < data.shoppers.length; i++) {
      const s = data.shoppers[i];
      s.z += s.dir * s.spd * dt;
      if (s.z > s.maxZ) { s.z = s.maxZ; s.dir = -1; s.g.rotation.y = Math.PI; }
      if (s.z < s.minZ) { s.z = s.minZ; s.dir = 1; s.g.rotation.y = 0; }
      s.ph += dt * s.spd * 4.5;
      s.lL.rotation.x = Math.sin(s.ph) * 0.55;
      s.lR.rotation.x = -Math.sin(s.ph) * 0.55;
      s.g.position.set(s.x, 0.28, s.z);
    }
  }

  return { init: init, update: update };
})();
