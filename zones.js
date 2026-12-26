/* ZONES.JS — Отели с бассейнами, мини-рынок, спортплощадки с забором и играющие дети */
window.Zones = (function() {
  'use strict';

  function makeSignTex(text, bg, fg) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 64);
    g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56);
    g.font = 'bold 30px sans-serif'; g.fillStyle = fg; g.textAlign = 'center';
    g.fillText(text, 128, 42);
    return new THREE.CanvasTexture(c);
  }

  function buildFence(grp, W, cx, cz, w, d) {
    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
    const meshMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.45 });
    const h = 4.2;

    // 4 стены высокого забора + коллизии
    const walls = [
      [cx, cz - d / 2, w, 0.2],
      [cx, cz + d / 2, w, 0.2],
      [cx - w / 2, cz, 0.2, d],
      [cx + w / 2, cz, 0.2, d]
    ];
    for (let i = 0; i < 4; i++) {
      const [wx, wz, ww, wd] = walls[i];
      const net = new THREE.Mesh(new THREE.BoxGeometry(ww, h, wd), meshMat);
      net.position.set(wx, h / 2 + 0.2, wz); grp.add(net);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.2, 0.2, wd + 0.2), postMat);
      topBar.position.set(wx, h + 0.2, wz); grp.add(topBar);
      W.addBoxCollider(wx, wz, ww + 0.8, wd + 0.8);
    }
  }

  function init(scene) {
    const W = window.World;
    const grp = new THREE.Group();
    scene.add(grp);

    const kids = new Array();
    const balls = new Array();
    // 1. ОТЕЛИ HILTON И PULLMAN (БЕЛОСНЕЖНЫЕ С ГОЛУБЫМИ ОКНАМИ)
    function makeHotelFacade() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 256, 256);
      for (let y = 14; y < 240; y += 22) {
        for (let x = 14; x < 240; x += 26) {
          g.fillStyle = '#38bdf8'; g.globalAlpha = 0.85;
          g.fillRect(x, y, 18, 14);
          g.fillStyle = '#e0f2fe'; g.globalAlpha = 0.45;
          g.fillRect(x, y, 6, 14);
        }
      }
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
      return t;
    }

    const hotelWall = new THREE.MeshStandardMaterial({ map: makeHotelFacade(), roughness: 0.25, metalness: 0.2 });
    const whiteTrim = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const poolWater = new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x0088cc, emissiveIntensity: 0.7, roughness: 0.1 });
    const poolRim = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3219 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d });

    const hotelList = [
      { ix: 1, iz: 6, title: 'HILTON SHANGHAI', col: '#0284c7' },
      { ix: 6, iz: 1, title: 'PULLMAN HOTEL', col: '#0ea5e9' }
    ];

    for (const h of hotelList) {
      const cx = -W.HALF + h.ix * W.STEP + W.STEP / 2;
      const cz = -W.HALF + h.iz * W.STEP + W.STEP / 2;

      const yard = new THREE.Mesh(new THREE.BoxGeometry(W.STEP - 22, 0.3, W.STEP - 22), new THREE.MeshStandardMaterial({ color: 0x14532d }));
      yard.position.set(cx, 0.15, cz); grp.add(yard);

      // Белоснежный главный корпус с голубыми окнами
      const bld = new THREE.Mesh(new THREE.BoxGeometry(38, 46, 18), hotelWall);
      bld.position.set(cx, 23.2, cz - 16); grp.add(bld);
      W.addBoxCollider(cx, cz - 16, 39, 19);

      // Белый карниз крыши и парадный козырёк
      const crown = new THREE.Mesh(new THREE.BoxGeometry(40, 2.2, 20), whiteTrim);
      crown.position.set(cx, 47, cz - 16); grp.add(crown);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 5), whiteTrim);
      canopy.position.set(cx, 4.5, cz - 5); grp.add(canopy);

      const signTex = makeSignTex(h.title, '#ffffff', h.col);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(24, 4.5, 0.6), new THREE.MeshBasicMaterial({ map: signTex }));
      sign.position.set(cx, 42, cz - 6.7); grp.add(sign);

      // Тропинка и бассейн
      const path = new THREE.Mesh(new THREE.BoxGeometry(6, 0.36, 26), pathMat);
      path.position.set(cx, 0.18, cz + 4); grp.add(path);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 13), poolRim);
      rim.position.set(cx, 0.35, cz + 15); grp.add(rim);
      const water = new THREE.Mesh(new THREE.BoxGeometry(20, 0.55, 11), poolWater);
      water.position.set(cx, 0.38, cz + 15); grp.add(water);
      W.addBoxCollider(cx, cz + 15, 22.5, 13.5);

      for (const ox of [-20, 20]) {
        for (const oz of [-2, 14]) {
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 3.5, 6), trunkMat);
          tr.position.set(cx + ox, 1.9, cz + oz); grp.add(tr);
          const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 1), leafMat);
          lf.position.set(cx + ox, 4.2, cz + oz); grp.add(lf);
        }
      }
    }

    // 2. МИНИ-РЫНОК (ФРУКТЫ И СУВЕНИРНЫЕ ЛАВКИ)
    {
      const cx = -W.HALF + 5 * W.STEP + W.STEP / 2;
      const cz = -W.HALF + 1 * W.STEP + W.STEP / 2;

      const floor = new THREE.Mesh(new THREE.BoxGeometry(W.STEP - 22, 0.3, W.STEP - 22), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      floor.position.set(cx, 0.15, cz); grp.add(floor);

      const tentColors = [0xf97316, 0x10b981, 0xe11d48, 0xeab308, 0x0284c7, 0xa855f7];
      const fruitColors = [0xef4444, 0xfacc15, 0x22c55e, 0xf97316];
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f });

      let idx = 0;
      for (const rowZ of [-16, 16]) {
        for (let colX = -20; colX <= 20; colX += 20) {
          const sx = cx + colX, sz = cz + rowZ;
          // Прилавок
          const table = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 4.5), woodMat);
          table.position.set(sx, 0.8, sz); grp.add(table);
          W.addBoxCollider(sx, sz, 10.6, 5.2);

          // Ящики с фруктами и сувенирами
          for (let f = -3; f <= 3; f += 2) {
            const box = new THREE.Mesh(
              new THREE.BoxGeometry(1.5, 0.45, 2.2),
              new THREE.MeshStandardMaterial({ color: fruitColors[(idx + Math.abs(f)) % fruitColors.length] })
            );
            box.position.set(sx + f, 1.55, sz); grp.add(box);
          }

          // Стойки и цветной навес палатки
          for (const px of [-4.6, 4.6]) {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 6), woodMat);
            pole.position.set(sx + px, 2.0, sz); grp.add(pole);
          }
          const roof = new THREE.Mesh(
            new THREE.BoxGeometry(10.8, 0.3, 5.6),
            new THREE.MeshStandardMaterial({ color: tentColors[(idx++) % tentColors.length] })
          );
          roof.position.set(sx, 3.9, sz); grp.add(roof);
        }
      }
    }

    // 3. БАСКЕТБОЛЬНАЯ И ФУТБОЛЬНАЯ ПЛОЩАДКИ С ВЫСОКИМ ЗАБОРОМ И ДЕТЬМИ
    const courts = [
      { ix: 1, iz: 2, type: 'basket' },
      { ix: 5, iz: 5, type: 'football' }
    ];

    const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
    const kidShirts = [0x38bdf8, 0xf43f5e, 0xfacc15, 0xa855f7, 0x10b981];

    for (const ct of courts) {
      const cx = -W.HALF + ct.ix * W.STEP + W.STEP / 2;
      const cz = -W.HALF + ct.iz * W.STEP + W.STEP / 2;
      const cw = 36, cd = 24;

      // Покрытие площадки
      const surf = new THREE.Mesh(
        new THREE.BoxGeometry(cw, 0.32, cd),
        new THREE.MeshStandardMaterial({ color: ct.type === 'basket' ? 0xb45309 : 0x16a34a, roughness: 0.8 })
      );
      surf.position.set(cx, 0.16, cz); grp.add(surf);

      // Разметка
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, cd - 1), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      line.position.set(cx, 0.17, cz); grp.add(line);

      // Высокий забор вокруг площадки
      buildFence(grp, W, cx, cz, cw, cd);

      if (ct.type === 'basket') {
        // Баскетбольные щиты и кольца
        for (const side of [-1, 1]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
          pole.position.set(cx + side * (cw / 2 - 1.5), 2.2, cz); grp.add(pole);
          const board = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 2.2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
          board.position.set(cx + side * (cw / 2 - 2.0), 3.8, cz); grp.add(board);
          const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 6, 16), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
          hoop.rotation.x = Math.PI / 2; hoop.position.set(cx + side * (cw / 2 - 2.6), 3.3, cz); grp.add(hoop);
        }
      } else {
        // Футбольные ворота
        const goalMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        for (const side of [-1, 1]) {
          const gx = cx + side * (cw / 2 - 1.5);
          const barTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 5.5), goalMat);
          barTop.position.set(gx, 2.4, cz); grp.add(barTop);
          for (const gz of [-2.7, 2.7]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), goalMat);
            post.position.set(gx, 1.2, cz + gz); grp.add(post);
          }
        }
      }

      // Мяч на площадке
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 10, 8),
        new THREE.MeshStandardMaterial({ color: ct.type === 'basket' ? 0xf97316 : 0xffffff })
      );
      ball.position.set(cx, 0.65, cz); grp.add(ball);
      balls.push({ mesh: ball, cx: cx, cz: cz, hw: cw / 2 - 2, hd: cd / 2 - 2, vx: 5, vz: 3.5, isBasket: ct.type === 'basket', ph: 0 });

      // Дети (уменьшенный рост 0.72), играющие строго внутри забора площадки
      for (let k = 0; k < 6; k++) {
        const kg = new THREE.Group();
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.22), new THREE.MeshStandardMaterial({ color: kidShirts[k % kidShirts.length] }));
        torso.position.y = 0.85; kg.add(torso);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), skin);
        head.position.y = 1.28; kg.add(head);
        kg.scale.setScalar(0.75);

        const kx = cx + (Math.random() - 0.5) * (cw - 6);
        const kz = cz + (Math.random() - 0.5) * (cd - 6);
        kg.position.set(kx, 0.3, kz); grp.add(kg);

        kids.push({
          g: kg, cx: cx, cz: cz, hw: cw / 2 - 2.5, hd: cd / 2 - 2.5,
          x: kx, z: kz, ang: Math.random() * Math.PI * 2, spd: 3.2 + Math.random() * 2, ph: Math.random() * 5
        });
      }
    }

    return { kids: kids, balls: balls };
  }

  function update(dt, data) {
    if (!data) return;

    // Движение мячей внутри площадок
    for (let i = 0; i < data.balls.length; i++) {
      const b = data.balls[i];
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.z += b.vz * dt;
      if (Math.abs(b.mesh.position.x - b.cx) > b.hw) b.vx *= -1;
      if (Math.abs(b.mesh.position.z - b.cz) > b.hd) b.vz *= -1;
      if (b.isBasket) {
        b.ph += dt * 7;
        b.mesh.position.y = 0.65 + Math.abs(Math.sin(b.ph)) * 1.4;
      }
    }

    for (let i = 0; i < data.kids.length; i++) {
      const k = data.kids[i];
      if (Math.random() < 0.03) k.ang += (Math.random() - 0.5) * 1.8;
      k.x += Math.sin(k.ang) * k.spd * dt;
      k.z += Math.cos(k.ang) * k.spd * dt;
      if (Math.abs(k.x - k.cx) > k.hw) { k.x = k.cx + Math.sign(k.x - k.cx) * k.hw; k.ang = -k.ang; }
      if (Math.abs(k.z - k.cz) > k.hd) { k.z = k.cz + Math.sign(k.z - k.cz) * k.hd; k.ang = Math.PI - k.ang; }
      k.ph += dt * 10;
      k.g.position.set(k.x, 0.3 + Math.abs(Math.sin(k.ph)) * 0.12, k.z);
      k.g.rotation.y = k.ang;
    }
  }

  return { init: init, update: update };
})();
