function buildLoncinXWolf700() {
    const group = new THREE.Group();
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, shadow = false) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = shadow;
        group.add(m); return m;
    };
    const body = new THREE.MeshStandardMaterial({ color: 0x9b9467, roughness: 0.32, metalness: 0.15 });
    const plastic = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.6 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.7, roughness: 0.35 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xc5a039, metalness: 0.6, roughness: 0.3 });
    const led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef7ff, emissiveIntensity: 1.8 });
    const redLed = new THREE.MeshStandardMaterial({ color: 0xff1111, emissive: 0xcc0000, emissiveIntensity: 1.2 });

    add(new THREE.BoxGeometry(0.76, 0.25, 1.82), metal, 0, 0.49, 0, 0, 0, 0, true);
    add(new THREE.BoxGeometry(0.64, 0.38, 0.58), new THREE.MeshStandardMaterial({ color: 0x2b2b2b, metalness: 0.75, roughness: 0.35 }), 0, 0.56, 0.05);
    add(new THREE.BoxGeometry(1.26, 0.16, 0.78), body, 0, 0.85, 0.72, 0.09, 0, 0, true);
    add(new THREE.BoxGeometry(1.28, 0.16, 0.82), body, 0, 0.87, -0.72, -0.06, 0, 0, true);
    add(new THREE.BoxGeometry(0.52, 0.32, 0.64), body, 0, 0.96, 0.20);
    add(new THREE.BoxGeometry(0.22, 0.34, 0.66), plastic, 0, 0.97, 0.20);
    add(new THREE.BoxGeometry(0.76, 0.38, 0.28), plastic, 0, 0.75, 1.08, 0.24);
    add(new THREE.BoxGeometry(1.04, 0.05, 0.48), plastic, 0, 0.96, 0.86);
    add(new THREE.BoxGeometry(1.08, 0.05, 0.52), plastic, 0, 0.98, -0.88);
    add(new THREE.BoxGeometry(0.42, 0.18, 0.78), plastic, 0, 0.96, -0.32);
    add(new THREE.BoxGeometry(0.30, 0.25, 0.09), plastic, 0, 1.18, -0.70, -0.15);
    add(new THREE.BoxGeometry(0.52, 0.07, 0.05), redLed, 0, 0.84, -1.14);

    const bar = add(new THREE.CylinderGeometry(0.02, 0.02, 0.84, 10), metal, 0, 1.22, 0.40, 0, 0, Math.PI / 2);
    const bTop = add(new THREE.CylinderGeometry(0.028, 0.028, 1.02, 12), metal, 0, 0.74, 1.26, 0, 0, Math.PI / 2);
    const bLow = add(new THREE.CylinderGeometry(0.026, 0.026, 0.84, 12), metal, 0, 0.54, 1.24, 0, 0, Math.PI / 2);
    const winch = add(new THREE.CylinderGeometry(0.07, 0.07, 0.26, 12), metal, 0, 0.52, 1.18, 0, 0, Math.PI / 2);

    [-1, 1].forEach(s => {
        add(new THREE.BoxGeometry(0.28, 0.05, 0.64), plastic, s * 0.50, 0.46, 0.02);
        add(new THREE.BoxGeometry(0.10, 0.25, 0.74), plastic, s * 0.64, 0.78, 0.72, 0, 0, -s * 0.32);
        add(new THREE.BoxGeometry(0.10, 0.25, 0.76), plastic, s * 0.64, 0.80, -0.72, 0, 0, -s * 0.32);
        add(new THREE.BoxGeometry(0.19, 0.09, 0.06), led, s * 0.28, 0.78, 1.19, 0, s * 0.3);
        add(new THREE.BoxGeometry(0.22, 0.025, 0.06), led, s * 0.28, 0.85, 1.18, 0, 0, s * 0.25);
        add(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 10), metal, s * 0.42, 0.65, 1.24);
        add(new THREE.BoxGeometry(0.14, 0.10, 0.08), plastic, s * 0.41, 1.22, 0.45, 0, s * 0.3);
        add(new THREE.CylinderGeometry(0.05, 0.06, 0.50, 12), metal, s * 0.28, 0.62, -0.92, Math.PI / 2);
    });

    [{ x: -0.62, z: 0.76, f: true }, { x: 0.62, z: 0.76, f: true }, { x: -0.64, z: -0.76, f: false }, { x: 0.64, z: -0.76, f: false }].forEach(p => {
        const w = createATVWheel(0.45, 0.29);
        w.position.set(p.x, 0.45, p.z); w.name = p.f ? 'frontWheel' : 'rearWheel'; group.add(w);
        const st = createSuspensionStrut(0.44, 0x222222);
        st.position.set(p.x * 0.72, 0.65, p.z); st.rotation.z = p.x > 0 ? 0.30 : -0.30; group.add(st);
        add(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10), gold, p.x * 0.68, 0.74, p.z + 0.05);
    });
    return group;
}
function createATVWheel(radius = 0.42, width = 0.28) {
    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, width, 24).rotateZ(Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.85 })
    );
    tire.castShadow = true;
    wheelGroup.add(tire);
    const lugMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const lugL = new THREE.Mesh(new THREE.BoxGeometry(width * 0.48, 0.045, 0.07), lugMat);
        lugL.position.set(-width * 0.22, Math.cos(a) * (radius + 0.01), Math.sin(a) * (radius + 0.01));
        lugL.rotation.set(-a, 0.35, 0);
        const lugR = new THREE.Mesh(new THREE.BoxGeometry(width * 0.48, 0.045, 0.07), lugMat);
        lugR.position.set(width * 0.22, Math.cos(a + 0.2) * (radius + 0.01), Math.sin(a + 0.2) * (radius + 0.01));
        lugR.rotation.set(-(a + 0.2), -0.35, 0);
        wheelGroup.add(lugL, lugR);
    }
    const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width * 1.02, 16).rotateZ(Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7, roughness: 0.3 })
    );
    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width * 1.06, 12).rotateZ(Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.8, roughness: 0.2 })
    );
    wheelGroup.add(rim, hub);
    return wheelGroup;
}

function createSuspensionStrut(height = 0.42, springColor = 0xd92626) {
    const strut = new THREE.Group();
    strut.add(new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, height, 8),
        new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.1 })
    ));
    const springMat = new THREE.MeshStandardMaterial({ color: springColor, roughness: 0.4, metalness: 0.3 });
    for (let i = -3; i <= 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 16).rotateX(Math.PI / 2), springMat);
        ring.position.y = i * (height * 0.1);
        strut.add(ring);
    }
    return strut;
}

function buildLoncinXWolf300() {
    const group = new THREE.Group();
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, shadow = false) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = shadow;
        group.add(m); return m;
    };
    const body = new THREE.MeshStandardMaterial({ color: 0x5a6268, roughness: 0.35, metalness: 0.2 });
    const plastic = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.65 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x151515, metalness: 0.6, roughness: 0.4 });
    const red = new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.4 });
    const led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xddeeff, emissiveIntensity: 1.5 });
    const redLed = new THREE.MeshStandardMaterial({ color: 0xff1111, emissive: 0xaa0000, emissiveIntensity: 1.0 });

    add(new THREE.BoxGeometry(0.68, 0.22, 1.55), metal, 0, 0.45, 0, 0, 0, 0, true);
    add(new THREE.BoxGeometry(0.58, 0.32, 0.48), new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.7, roughness: 0.4 }), 0, 0.52, 0.05);
    add(new THREE.BoxGeometry(1.12, 0.14, 0.68), body, 0, 0.78, 0.62, 0.08, 0, 0, true);
    add(new THREE.BoxGeometry(1.14, 0.14, 0.72), body, 0, 0.80, -0.62, -0.06, 0, 0, true);
    add(new THREE.BoxGeometry(0.46, 0.28, 0.54), body, 0, 0.88, 0.18);
    add(new THREE.BoxGeometry(0.66, 0.32, 0.24), plastic, 0, 0.68, 0.94, 0.22);
    add(new THREE.BoxGeometry(0.035, 0.16, 0.01), red, 0, 0.41, 1.11, -0.2);
    add(new THREE.BoxGeometry(0.92, 0.04, 0.42), plastic, 0, 0.87, 0.74);
    add(new THREE.BoxGeometry(0.96, 0.04, 0.46), plastic, 0, 0.89, -0.76);
    add(new THREE.BoxGeometry(0.38, 0.16, 0.68), plastic, 0, 0.88, -0.28);
    add(new THREE.BoxGeometry(0.18, 0.24, 0.04), metal, 0, 1.02, -0.62, -0.15);
    add(new THREE.BoxGeometry(0.26, 0.22, 0.08), plastic, 0, 1.12, -0.60, -0.15);
    add(new THREE.BoxGeometry(0.18, 0.08, 0.12), plastic, 0, 1.14, 0.38, -0.4);
    add(new THREE.BoxGeometry(0.42, 0.06, 0.05), redLed, 0, 0.76, -0.98);

    add(new THREE.CylinderGeometry(0.022, 0.022, 0.88, 12), metal, 0, 0.68, 1.10, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 12), metal, 0, 0.48, 1.04, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.018, 0.018, 0.76, 10), metal, 0, 1.12, 0.34, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.045, 0.055, 0.45, 12), metal, 0.28, 0.56, -0.78, Math.PI / 2);

    [-1, 1].forEach(s => {
        add(new THREE.BoxGeometry(0.26, 0.04, 0.56), plastic, s * 0.44, 0.42, 0.02);
        add(new THREE.BoxGeometry(0.08, 0.22, 0.62), plastic, s * 0.56, 0.72, 0.62, 0, 0, -s * 0.3);
        add(new THREE.BoxGeometry(0.01, 0.11, 0.34), red, s * 0.235, 0.89, 0.18, -0.15);
        add(new THREE.BoxGeometry(0.16, 0.08, 0.06), led, s * 0.24, 0.71, 1.03, 0, s * 0.25);
        add(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 10), metal, s * 0.36, 0.60, 1.08, 0.2);
    });

    [{ x: -0.54, z: 0.66, f: true }, { x: 0.54, z: 0.66, f: true }, { x: -0.55, z: -0.66, f: false }, { x: 0.55, z: -0.66, f: false }].forEach(p => {
        const w = createATVWheel(0.39, 0.25);
        w.position.set(p.x, 0.39, p.z); w.name = p.f ? 'frontWheel' : 'rearWheel'; group.add(w);
        const st = createSuspensionStrut(0.38, 0xd92626);
        st.position.set(p.x * 0.72, 0.58, p.z); st.rotation.z = p.x > 0 ? 0.28 : -0.28; group.add(st);
    });
    return group;
}
function buildToyotaMark2JZX100() {
    const group = new THREE.Group();
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, shadow = false) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = shadow;
        group.add(m); return m;
    };
    const body = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.22, metalness: 0.25 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.1, metalness: 0.85 });
    const black = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.6 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xd8dde6, metalness: 0.9, roughness: 0.15 });
    const headLed = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe6f2ff, emissiveIntensity: 1.7 });
    const tailRed = new THREE.MeshStandardMaterial({ color: 0xd91616, emissive: 0x990000, emissiveIntensity: 1.1 });
    const amber = new THREE.MeshStandardMaterial({ color: 0xff8800, emissive: 0xcc5500, emissiveIntensity: 0.9 });

    // Кузов седан JZX100 + аэродинамическая губа и пороги Tourer V
    add(new THREE.BoxGeometry(1.76, 0.54, 4.72), body, 0, 0.56, 0, 0, 0, 0, true);
    add(new THREE.BoxGeometry(1.80, 0.16, 0.42), body, 0, 0.34, 2.22); // Передняя губа
    add(new THREE.BoxGeometry(1.80, 0.16, 0.45), body, 0, 0.35, -2.20); // Задний бампер-юбка
    add(new THREE.BoxGeometry(1.48, 0.48, 2.15), body, 0, 1.04, -0.18, 0, 0, 0, true); // Кабина
    add(new THREE.BoxGeometry(1.42, 0.44, 0.65), glass, 0, 1.03, 0.68, -0.58); // Лобовое стекло
    add(new THREE.BoxGeometry(1.40, 0.42, 0.62), glass, 0, 1.03, -1.04, 0.62); // Заднее стекло
    add(new THREE.BoxGeometry(1.50, 0.38, 1.38), glass, 0, 1.03, -0.18); // Боковое остекление

    // Фирменная решетка радиатора Tourer V и воздухозаборник
    add(new THREE.BoxGeometry(0.76, 0.16, 0.06), black, 0, 0.66, 2.35);
    add(new THREE.BoxGeometry(0.80, 0.18, 0.04), chrome, 0, 0.66, 2.34);
    add(new THREE.BoxGeometry(0.92, 0.12, 0.06), black, 0, 0.38, 2.36);

    // Спойлер на крышке багажника
    add(new THREE.BoxGeometry(1.56, 0.04, 0.22), body, 0, 0.94, -2.18, 0.08);
    [-0.62, 0.62].forEach(s => {
        add(new THREE.BoxGeometry(0.06, 0.12, 0.18), body, s, 0.87, -2.18);
        add(new THREE.BoxGeometry(1.82, 0.14, 2.85), body, 0, 0.34, 0); // Боковые пороги
        add(new THREE.BoxGeometry(0.36, 0.13, 0.06), headLed, s * 0.62, 0.65, 2.35, 0, s * 0.12); // Фары
        add(new THREE.BoxGeometry(0.38, 0.03, 0.07), body, s * 0.62, 0.71, 2.35, 0, s * 0.12); // Реснички
        add(new THREE.BoxGeometry(0.10, 0.11, 0.06), amber, s * 0.82, 0.65, 2.30, 0, s * 0.35); // Поворотники
        add(new THREE.BoxGeometry(0.56, 0.15, 0.06), tailRed, s * 0.56, 0.68, -2.35); // Рестайл фонари
        add(new THREE.BoxGeometry(0.14, 0.09, 0.10), body, s * 0.84, 0.92, 0.42); // Зеркала
    });
    add(new THREE.BoxGeometry(0.56, 0.05, 0.07), headLed, 0, 0.68, -2.355); // Белая полоса стоп-сигнала
    add(new THREE.CylinderGeometry(0.065, 0.065, 0.32, 12), chrome, 0.58, 0.28, -2.34, Math.PI / 2, 0, -0.15); // Банка глушителя

    // 4 низкопрофильных колеса со спицами (диски Work / Tourer V)
    [{ x: -0.82, z: 1.42, f: true }, { x: 0.82, z: 1.42, f: true }, { x: -0.82, z: -1.42, f: false }, { x: 0.82, z: -1.42, f: false }].forEach(p => {
        const wg = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.23, 24).rotateZ(Math.PI / 2), black);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.24, 16).rotateZ(Math.PI / 2), chrome);
        wg.add(tire, rim);
        wg.position.set(p.x, 0.33, p.z); wg.name = p.f ? 'frontWheel' : 'rearWheel'; group.add(wg);
    });
    return group;
}
function buildPowerPitbike() {
    const group = new THREE.Group();
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, shadow = false) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = shadow;
        group.add(m); return m;
    };
    const white = new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.3 });
    const red = new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.35 });
    const black = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.65 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x8a929a, metalness: 0.85, roughness: 0.25 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 });
    const led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef7ff, emissiveIntensity: 1.6 });

    // Птичья клетка (рама), маятник и мотор 250cc
    add(new THREE.BoxGeometry(0.18, 0.38, 0.72), black, 0, 0.62, 0.04, 0.15, 0, 0, true);
    add(new THREE.BoxGeometry(0.22, 0.32, 0.34), metal, 0, 0.50, 0.08); // Картер и цилиндр
    add(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12), metal, 0, 0.66, 0.16, 0.25); // Голова цилиндра
    add(new THREE.BoxGeometry(0.20, 0.06, 0.56), metal, 0, 0.36, -0.44, -0.12); // Задний маятник
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 10), red, 0, 0.64, -0.22, -0.35); // Моноамортизатор

    // Кроссовый пластик: бак, сиденье, крылья и щиток фары
    add(new THREE.BoxGeometry(0.28, 0.24, 0.44), white, 0, 0.84, 0.22, 0.22, 0, 0, true); // Бак
    add(new THREE.BoxGeometry(0.19, 0.11, 0.66), black, 0, 0.86, -0.24, -0.05); // Длинное сиденье
    add(new THREE.BoxGeometry(0.20, 0.04, 0.48), white, 0, 0.82, 0.76, 0.14); // Высокое переднее крыло
    add(new THREE.BoxGeometry(0.22, 0.04, 0.52), red, 0, 0.90, -0.74, -0.24); // Задний хвост
    add(new THREE.BoxGeometry(0.22, 0.24, 0.08), white, 0, 0.98, 0.58, -0.25); // Маска фары
    add(new THREE.BoxGeometry(0.12, 0.08, 0.04), led, 0, 0.98, 0.62, -0.25); // LED фара

    // Вилка перевернутого типа (золотые перья) и широкий руль
    [-0.09, 0.09].forEach(s => {
        add(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 10), gold, s, 0.74, 0.56, -0.36);
        add(new THREE.BoxGeometry(0.04, 0.22, 0.34), red, s * 1.6, 0.80, 0.24, 0.2, s * 0.15); // Боковые щитки бака
    });
    add(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 10), metal, 0, 1.12, 0.44, 0, 0, Math.PI / 2); // Руль
    add(new THREE.CylinderGeometry(0.045, 0.055, 0.44, 12), metal, 0.14, 0.76, -0.54, Math.PI / 2 - 0.18); // Прямоток

    // Кроссовые спицованные колеса (перед 21", зад 18")
    [{ r: 0.36, z: 0.74, f: true }, { r: 0.33, z: -0.68, f: false }].forEach(p => {
        const wg = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.TorusGeometry(p.r - 0.05, 0.055, 10, 24).rotateY(Math.PI / 2), black);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r - 0.09, 0.022, 8, 24).rotateY(Math.PI / 2), black);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12).rotateZ(Math.PI / 2), red);
        wg.add(tire, rim, hub);
        wg.position.set(0, p.r, p.z); wg.name = p.f ? 'frontWheel' : 'rearWheel'; group.add(wg);
    });
    return group;
}

// Универсальный спавнер для выбора любого из 4 транспортов в игре
function createDetailedVehicle(type = 'xwolf300') {
    switch (type) {
        case 'xwolf300': return buildLoncinXWolf300();
        case 'xwolf700': return buildLoncinXWolf700();
        case 'mark2': return buildToyotaMark2JZX100();
        case 'pitbike': return buildPowerPitbike();
        default: return buildLoncinXWolf300();
    }
}
function wrapVehicle(mesh, maxSpeed, accel, turn, radius) {
    const wheels = [];
    mesh.traverse(c => {
        if (c.name === 'frontWheel' || c.name === 'rearWheel') wheels.push(c);
    });
    return { mesh, wheels, maxSpeed, accel, turn, radius };
}

window.Vehicles = {
    list: [
        { name: 'LONCIN XWOLF 300', maxSpeed: 114, accel: 72, turn: 2.8, radius: 1.1, build: () => wrapVehicle(buildLoncinXWolf300(), 114, 72, 2.8, 1.1) },
        { name: 'LONCIN XWOLF 700', maxSpeed: 162, accel: 102, turn: 2.6, radius: 1.25, build: () => wrapVehicle(buildLoncinXWolf700(), 162, 102, 2.6, 1.25) },
        { name: 'ПИТБАЙК 250CC', maxSpeed: 144, accel: 96, turn: 3.3, radius: 0.9, build: () => wrapVehicle(buildPowerPitbike(), 144, 96, 3.3, 0.9) },
        { name: 'TOYOTA MARK II JZX100', maxSpeed: 228, accel: 126, turn: 2.4, radius: 1.65, build: () => wrapVehicle(buildToyotaMark2JZX100(), 228, 126, 2.4, 1.65) }
    ],
    createTrafficCar(typeIdx, col) {
        const car = buildToyotaMark2JZX100();
        if (col !== undefined) {
            car.traverse(c => {
                if (c.isMesh && c.material && c.material.color && c.material.color.getHex() === 0xf4f5f7) {
                    c.material = c.material.clone();
                    c.material.color.setHex(col);
                }
            });
        }
        return car;
    }
};
