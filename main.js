/* MAIN.JS — Обзор мышью/пальцем 360°, детальная миникарта и управление с телефона */
(function() {
  'use strict';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050811);
  scene.fog = new THREE.FogExp2(0x050811, 0.0022);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.2, 650);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 1.15));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
  dirLight.position.set(120, 220, 90);
  scene.add(dirLight);

  window.World.build(scene);
const cityLifeData = window.CityLife ? window.CityLife.init(scene) : null;
  const zonesData = window.Zones ? window.Zones.init(scene) : null;
  const nightMarketData = window.NightMarket ? window.NightMarket.init(scene) : null;
  const traffic = new Array();
  const palette = new Array(0x38bdf8, 0xfacc15, 0xf43f5e, 0xe2e8f0, 0x10b981, 0xa855f7, 0xf97316);
  for (let i = 0; i < 75; i++) {
    const typeIdx = i % 7 === 0 ? 0 : (i % 3 === 0 ? 1 : (i % 2 === 0 ? 2 : 3));
    const col = typeIdx === 2 ? 0xfacc15 : palette[i % palette.length];
    const g = window.Vehicles.createTrafficCar(typeIdx, col);

    const horiz = Math.random() > 0.45, dir = Math.random() > 0.5 ? 1 : -1;
    let x, z;
    if (horiz) {
      do {
        const lane = Math.floor(Math.random() * (window.World.GRID + 1));
        z = -window.World.HALF + lane * window.World.STEP + 4.5 * dir;
      } while (Math.abs(z) < window.World.RIVER_HALF + 10);
      x = -window.World.HALF + Math.random() * (window.World.GRID * window.World.STEP);
    } else {
      x = window.World.bridgeXs[i % window.World.bridgeXs.length] + 4.5 * dir;
      z = -window.World.HALF + Math.random() * (window.World.GRID * window.World.STEP);
    }
    g.position.set(x, 0, z);
    g.rotation.y = horiz ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI);
    scene.add(g);
  traffic.push({ g: g, horiz: horiz, dir: dir, speed: (typeIdx === 0 ? 12 : 17) + Math.random() * 11, x: x, z: z });
  }

  let currentVeh = null;
 const state = { x: 0, y: 0, vy: 0, pitch: 0, z: -window.World.RIVER_HALF - 28, yaw: Math.PI / 2, speed: 0, nitro: 100 };

  function selectVehicle(idx) {
    if (currentVeh) scene.remove(currentVeh.mesh);
    currentVeh = window.Vehicles.list[idx].build();
    currentVeh.mesh.position.set(state.x, state.y, state.z);
    currentVeh.mesh.rotation.y = state.yaw;
    scene.add(currentVeh.mesh);
    document.getElementById('veh-name').textContent = window.Vehicles.list[idx].name;
    document.querySelectorAll('.v-btn').forEach((btn, i) => btn.classList.toggle('active', i === idx));
  }
  selectVehicle(0);

  // Камера: обзор мышью и касанием пальца по экрану
  const cam = { yawOffset: 0, pitch: 0.32, dist: 6.2, dragging: false, lastX: 0, lastY: 0, freeTimer: 0 };
  function startDrag(x, y) { cam.dragging = true; cam.lastX = x; cam.lastY = y; }
  function moveDrag(x, y) {
    if (!cam.dragging) return;
    cam.yawOffset -= (x - cam.lastX) * 0.008;
    cam.pitch = Math.max(0.08, Math.min(1.15, cam.pitch + (y - cam.lastY) * 0.007));
    cam.lastX = x; cam.lastY = y; cam.freeTimer = 2.5;
  }
  window.addEventListener('mousedown', e => { if (e.target.tagName !== 'BUTTON') startDrag(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { cam.dragging = false; });
  window.addEventListener('mousemove', e => moveDrag(e.clientX, e.clientY));
  window.addEventListener('touchstart', e => { if (e.target.tagName !== 'BUTTON' && e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY); });
  window.addEventListener('touchend', () => { cam.dragging = false; });
  window.addEventListener('touchmove', e => { if (e.touches[0]) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
  window.addEventListener('wheel', e => { cam.dist = Math.max(2.6, Math.min(13.0, cam.dist + e.deltaY * 0.004)); });

  // Клавиатура + сенсорные кнопки телефона
  const keys = {};
  function bindTouch(id, code) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', e => { e.preventDefault(); keys[code] = true; });
    el.addEventListener('touchend', e => { e.preventDefault(); keys[code] = false; });
    el.addEventListener('mousedown', () => { keys[code] = true; });
    el.addEventListener('mouseup', () => { keys[code] = false; });
    el.addEventListener('mouseleave', () => { keys[code] = false; });
  }
  bindTouch('t-left', 'KeyA');
  bindTouch('t-right', 'KeyD');
  bindTouch('t-gas', 'KeyW');
  bindTouch('t-brake', 'KeyS');
  bindTouch('t-nitro', 'Space');

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Digit1') selectVehicle(0);
    if (e.code === 'Digit2') selectVehicle(1);
    if (e.code === 'Digit3') selectVehicle(2);
    if (e.code === 'Digit4') selectVehicle(3);
    if (e.code === 'KeyC') { cam.dist = cam.dist > 4.5 ? 2.8 : 6.2; cam.yawOffset = 0; }
    if (e.code === 'KeyR') { state.x = 0; state.z = -window.World.RIVER_HALF - 28; state.speed = 0; cam.yawOffset = 0; }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  document.querySelectorAll('.v-btn').forEach(btn => btn.addEventListener('click', () => selectVehicle(Number(btn.dataset.id))));
  window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

  const mapCtx = document.getElementById('minimap').getContext('2d');
  function drawMinimap() {
    const W = 160, H = 160, full = window.World.GRID * window.World.STEP + 60;
    const toX = x => W / 2 + (x / full) * W, toY = z => H / 2 + (z / full) * H;
    mapCtx.clearRect(0, 0, W, H); mapCtx.fillStyle = '#060c18'; mapCtx.fillRect(0, 0, W, H);

    const blkPx = ((window.World.STEP - 20) / full) * W;
    mapCtx.fillStyle = '#131c31';
    for (let ix = 0; ix < window.World.GRID; ix++) {
      for (let iz = 0; iz < window.World.GRID; iz++) {
        const cx = -window.World.HALF + ix * window.World.STEP + window.World.STEP / 2;
        const cz = -window.World.HALF + iz * window.World.STEP + window.World.STEP / 2;
        if (Math.abs(cz) >= window.World.RIVER_HALF + 28) mapCtx.fillRect(toX(cx) - blkPx / 2, toY(cz) - blkPx / 2, blkPx, blkPx);
      }
    }

    const ry = toY(-window.World.RIVER_HALF), rh = ((window.World.RIVER_HALF * 2) / full) * H;
    mapCtx.fillStyle = '#0c4a6e'; mapCtx.fillRect(0, ry, W, rh);
    mapCtx.fillStyle = '#94a3b8';
    for (const bx of window.World.bridgeXs) mapCtx.fillRect(toX(bx) - 2, ry - 1, 4, rh + 2);

    mapCtx.fillStyle = '#ff0088'; mapCtx.beginPath();
    mapCtx.arc(toX(-window.World.HALF + 6 * window.World.STEP + 36), toY(-window.World.RIVER_HALF - 20), 4.5, 0, Math.PI * 2); mapCtx.fill();

    mapCtx.save(); mapCtx.translate(toX(state.x), toY(state.z)); mapCtx.rotate(-state.yaw);
    mapCtx.fillStyle = '#00ffff'; mapCtx.beginPath();
    mapCtx.moveTo(0, 6); mapCtx.lineTo(-4, -4); mapCtx.lineTo(0, -2); mapCtx.lineTo(4, -4);
    mapCtx.closePath(); mapCtx.fill(); mapCtx.restore();
  }

  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05); lastTime = now;

    const forward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const steer = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
    const boost = (keys['ShiftLeft'] || keys['ShiftRight'] || keys['Space']) && state.nitro > 2 && forward > 0;

    if (keys['KeyQ']) { cam.yawOffset += 2.2 * dt; cam.freeTimer = 1.5; }
    if (keys['KeyE']) { cam.yawOffset -= 2.2 * dt; cam.freeTimer = 1.5; }

    state.nitro = boost ? Math.max(0, state.nitro - 35 * dt) : Math.min(100, state.nitro + 18 * dt);
    const maxSpd = currentVeh.maxSpeed * (boost ? 1.45 : 1);
    state.speed = forward !== 0 ? state.speed + forward * currentVeh.accel * (boost ? 1.5 : 1) * dt : state.speed * Math.pow(0.15, dt);
    state.speed = Math.max(-maxSpd * 0.45, Math.min(maxSpd, state.speed));
    if (Math.abs(state.speed) > 0.5) state.yaw += steer * currentVeh.turn * (state.speed >= 0 ? 1 : -1) * dt;

           const pos = { x: state.x + Math.sin(state.yaw) * state.speed * dt * 0.45, z: state.z + Math.cos(state.yaw) * state.speed * dt * 0.45 };
        window.World.resolveCollisions(pos, currentVeh.radius);
        state.x = pos.x; state.z = pos.z;

        const baseH = window.World.getSurfaceY(state.x, state.z);
        const ramp = window.World.getRampData ? window.World.getRampData(state.x, state.z) : null;
        const groundY = ramp ? Math.max(baseH, ramp.y) : baseH;
        const fwdZ = Math.cos(state.yaw);

        if (ramp && state.y <= ramp.y + 0.35 && state.speed * fwdZ * ramp.slope > 0) {
            state.y = ramp.y;
            state.vy = Math.abs(state.speed) * ramp.launchMult;
            state.pitch += (-Math.atan(Math.abs(ramp.slope)) * 1.15 - state.pitch) * 0.35;
        } else {
            state.vy -= 28 * dt;
            state.y += state.vy * dt;
            if (state.y <= groundY) {
                state.y = groundY;
                state.vy = 0;
                state.pitch *= 0.8;
            } else {
                state.pitch = Math.max(-0.45, Math.min(0.45, -state.vy * 0.015));
            }
        }

        currentVeh.mesh.position.set(state.x, state.y, state.z);
        currentVeh.mesh.rotation.order = 'YXZ';
        currentVeh.mesh.rotation.y = state.yaw;
        currentVeh.mesh.rotation.x = state.pitch;

    for (const wh of currentVeh.wheels) wh.rotation.x += state.speed * dt * 0.6;

    const lim = window.World.HALF + 20;
    for (const t of traffic) {

      if (t.horiz) { t.x += t.dir * t.speed * dt; if (t.x > lim) t.x = -lim; if (t.x < -lim) t.x = lim; }
      else { t.z += t.dir * t.speed * dt; if (t.z > lim) t.z = -lim; if (t.z < -lim) t.z = lim; }
      t.g.position.set(t.x, window.World.getSurfaceY(t.x, t.z), t.z);
    }
if (window.CityLife) window.CityLife.update(dt, state, currentVeh, traffic, cityLifeData);
    if (window.Zones) window.Zones.update(dt, zonesData);
    if (window.NightMarket) window.NightMarket.update(dt, nightMarketData);



    if (!cam.dragging) {
      if (cam.freeTimer > 0) cam.freeTimer -= dt;
      else if (Math.abs(state.speed) > 2) cam.yawOffset *= Math.pow(0.08, dt);
    }

    const totalYaw = state.yaw + cam.yawOffset;
    const hDist = Math.cos(cam.pitch) * cam.dist, vDist = Math.sin(cam.pitch) * cam.dist;
    camera.position.lerp(new THREE.Vector3(state.x - Math.sin(totalYaw) * hDist, state.y + 0.9 + vDist, state.z - Math.cos(totalYaw) * hDist), cam.dragging ? 0.45 : 0.2);
    camera.lookAt(state.x, state.y + 1.0, state.z);

    document.getElementById('speed-val').textContent = Math.round(Math.abs(state.speed));
    document.getElementById('nitro-fill').style.width = state.nitro + '%';
    document.getElementById('district').textContent = state.z < 0 ? 'Район: Луцзяцзуй (Телебашня)' : 'Район: Набережная Вайтань';
    drawMinimap();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
