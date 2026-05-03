import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fileName = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
const sceneKey = getSceneKey(fileName);
const body = document.body;
body.classList.add(`page-scene-${sceneKey}`);

const mount = document.createElement('div');
mount.className = 'page-3d-scene';
mount.setAttribute('aria-hidden', 'true');
const canvas = document.createElement('canvas');
canvas.className = 'page-3d-canvas';
mount.appendChild(canvas);
body.prepend(mount);

let renderer;
try {
    renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
    });
} catch (error) {
    console.warn('PowerTraining 3D background unavailable:', error);
    mount.remove();
}

if (!renderer) {
    // Graceful fallback when WebGL is not available.
} else {
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    camera.position.set(0, 0, 18);

    const ambient = new THREE.HemisphereLight(0xffffff, 0xf5ede5, 1.4);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(6, 8, 9);
    scene.add(key);

    const rim = new THREE.PointLight(0xb1121b, 3.0, 42, 2);
    rim.position.set(-7, 2, 10);
    scene.add(rim);

    const glow = new THREE.PointLight(0xf7f2ea, 2.3, 40, 2);
    glow.position.set(8, -6, 7);
    scene.add(glow);

    const root = new THREE.Group();
    scene.add(root);

    const materials = {
        white: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.12, roughness: 0.32, transparent: true, opacity: 0.82 }),
        soft: new THREE.MeshStandardMaterial({ color: 0xf3ebe4, metalness: 0.08, roughness: 0.38, transparent: true, opacity: 0.72 }),
        steel: new THREE.MeshStandardMaterial({ color: 0x8d95a0, metalness: 0.35, roughness: 0.38, transparent: true, opacity: 0.44 }),
        red: new THREE.MeshStandardMaterial({ color: 0xb1121b, metalness: 0.18, roughness: 0.26, transparent: true, opacity: 0.88, emissive: 0x46080d, emissiveIntensity: 0.12 }),
        line: new THREE.MeshBasicMaterial({ color: 0xd6c6bb, transparent: true, opacity: 0.34 })
    };

    const decorative = buildScene(sceneKey, root, materials);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    window.addEventListener('pointermove', (event) => {
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    function resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    const clock = new THREE.Clock();

    function tick() {
        const t = clock.getElapsedTime();
        target.x += (pointer.x - target.x) * 0.03;
        target.y += (pointer.y - target.y) * 0.03;

        if (!prefersReducedMotion) {
            root.rotation.y = decorative.baseRotationY + Math.sin(t * 0.16) * 0.06 + target.x * decorative.pointerStrength;
            root.rotation.x = decorative.baseRotationX + Math.cos(t * 0.14) * 0.03 - target.y * decorative.pointerStrength * 0.65;
            root.position.x = decorative.basePositionX + target.x * decorative.positionStrength;
            root.position.y = decorative.basePositionY - target.y * decorative.positionStrength * 0.7;
            if (typeof decorative.animate === 'function') {
                decorative.animate(t);
            }
        }

        renderer.render(scene, camera);

        if (!prefersReducedMotion) {
            requestAnimationFrame(tick);
        }
    }

    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
        requestAnimationFrame(tick);
    }
}

function getSceneKey(name) {
    if (name === 'index.html' || !name) return 'index';
    return name.replace('.html', '');
}

function buildScene(keyName, group, m) {
    const config = {
        baseRotationX: -0.18,
        baseRotationY: 0.32,
        basePositionX: 0,
        basePositionY: 0,
        pointerStrength: 0.12,
        positionStrength: 0.55,
        animate: null
    };

    switch (keyName) {
        case 'index':
            return buildIndex(group, m, config);
        case 'login':
            return buildLogin(group, m, config);
        case 'register':
            return buildRegister(group, m, config);
        case 'dashboard':
            return buildDashboard(group, m, config);
        case 'generator':
            return buildGenerator(group, m, config);
        case 'routine':
            return buildRoutine(group, m, config);
        case 'favorites':
            return buildFavorites(group, m, config);
        case 'profile':
            return buildProfile(group, m, config);
        case 'contact':
            return buildContact(group, m, config);
        case 'admin':
            return buildAdmin(group, m, config);
        default:
            return buildIndex(group, m, config);
    }
}

function addBackdropDiscs(group, m, positions) {
    positions.forEach(([x, y, scale]) => {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(scale, 48), m.soft);
        disc.position.set(x, y, -2.6);
        group.add(disc);
    });
}

function createHeartGeometry(depth = 0.48) {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.9);
    shape.bezierCurveTo(-1.25, -1.8, -3.0, -0.55, -2.2, 1.0);
    shape.bezierCurveTo(-1.55, 2.15, -0.4, 2.35, 0, 1.55);
    shape.bezierCurveTo(0.4, 2.35, 1.55, 2.15, 2.2, 1.0);
    shape.bezierCurveTo(3.0, -0.55, 1.25, -1.8, 0, -0.9);
    return new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.09,
        bevelThickness: 0.09,
        curveSegments: 32
    }).center();
}

function createChatBubble(width, height, depth, material) {
    const group = new THREE.Group();
    const bubble = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 4), material);
    tail.rotation.z = Math.PI / 4;
    tail.position.set(-width * 0.18, -height * 0.52, 0);
    group.add(bubble, tail);
    return group;
}

function buildIndex(group, m, config) {
    config.baseRotationX = -0.12;
    config.baseRotationY = 0.24;
    config.basePositionX = 3.8;
    config.basePositionY = 0.4;
    config.pointerStrength = 0.08;
    config.positionStrength = 0.38;

    const bars = new THREE.Group();
    const heights = [1.6, 3.1, 2.2, 4.0, 2.7, 4.5, 3.2];
    heights.forEach((height, index) => {
        const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, height, 6, 18), index % 3 === 0 ? m.red : m.white);
        mesh.position.set(-4.6 + index * 1.45, -2.6 + height * 0.4, index % 2 === 0 ? 0 : -0.4);
        bars.add(mesh);
    });
    group.add(bars);

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.06, 16, 120), m.line);
    ringA.rotation.set(1.12, 0.35, 0.12);
    group.add(ringA);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.05, 16, 120), m.line);
    ringB.rotation.set(0.62, 0.8, -0.2);
    group.add(ringB);

    addBackdropDiscs(group, m, [[5.3, 3.8, 2.1], [1.6, -2.4, 1.2]]);

    config.animate = (t) => {
        bars.rotation.y = Math.sin(t * 0.22) * 0.14;
        ringA.rotation.z = t * 0.06;
        ringB.rotation.y = 0.8 + t * 0.05;
    };
    return config;
}

function buildLogin(group, m, config) {
    config.baseRotationX = -0.08;
    config.baseRotationY = -0.28;
    config.basePositionX = -4.6;
    config.basePositionY = 0.3;
    config.pointerStrength = 0.06;
    config.positionStrength = 0.24;

    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 2.2);
    shieldShape.lineTo(1.7, 1.4);
    shieldShape.bezierCurveTo(1.9, -0.6, 1.25, -2.1, 0, -3.0);
    shieldShape.bezierCurveTo(-1.25, -2.1, -1.9, -0.6, -1.7, 1.4);
    shieldShape.lineTo(0, 2.2);
    const shield = new THREE.Mesh(new THREE.ExtrudeGeometry(shieldShape, {
        depth: 0.36,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.08,
        bevelThickness: 0.08,
        curveSegments: 24
    }).center(), m.soft);
    group.add(shield);

    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.65, 0.95), m.red);
    lockBody.position.set(0, -0.3, 0.4);
    group.add(lockBody);

    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.18, 16, 90, Math.PI), m.white);
    shackle.rotation.z = Math.PI;
    shackle.position.set(0, 0.95, 0.45);
    group.add(shackle);

    const keyhole = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 6, 14), m.steel);
    keyhole.position.set(0, -0.28, 0.96);
    group.add(keyhole);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.05, 16, 120), m.line);
    orbit.rotation.set(0.72, 0.3, 0.8);
    group.add(orbit);

    config.animate = (t) => {
        shield.rotation.y = Math.sin(t * 0.18) * 0.12;
        orbit.rotation.z = 0.8 + t * 0.05;
        shackle.rotation.y = Math.sin(t * 0.22) * 0.08;
    };
    return config;
}

function buildRegister(group, m, config) {
    config.baseRotationX = -0.08;
    config.baseRotationY = -0.24;
    config.basePositionX = -4.5;
    config.basePositionY = 0.15;
    config.pointerStrength = 0.06;
    config.positionStrength = 0.24;

    const badge = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.5, 48), m.soft);
    badge.rotation.x = Math.PI / 2;
    group.add(badge);

    const plusVertical = new THREE.Mesh(new THREE.BoxGeometry(0.74, 3.0, 0.7), m.red);
    const plusHorizontal = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.74, 0.7), m.red);
    plusVertical.position.z = 0.45;
    plusHorizontal.position.z = 0.45;
    group.add(plusVertical, plusHorizontal);

    const sparkleA = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), m.white);
    sparkleA.position.set(-2.2, 1.8, 0.2);
    const sparkleB = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), m.white);
    sparkleB.position.set(2.1, -1.6, 0.2);
    group.add(sparkleA, sparkleB);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.05, 16, 120), m.line);
    ring.rotation.set(0.82, 0.28, 0.2);
    group.add(ring);

    config.animate = (t) => {
        ring.rotation.z = 0.2 + t * 0.04;
        sparkleA.rotation.x = t * 0.8;
        sparkleA.rotation.y = t * 0.5;
        sparkleB.rotation.x = -t * 0.65;
        sparkleB.rotation.z = t * 0.45;
    };
    return config;
}

function buildDashboard(group, m, config) {
    config.baseRotationX = -0.22;
    config.baseRotationY = 0.36;
    config.basePositionX = 5.3;
    config.basePositionY = 0.1;
    config.pointerStrength = 0.08;
    config.positionStrength = 0.4;

    const wave = new THREE.Group();
    for (let i = 0; i < 8; i += 1) {
        const height = 1.4 + Math.sin(i * 0.8) * 1.4 + i * 0.18;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, height, 0.56), i % 2 ? m.white : m.red);
        mesh.position.set(-4.2 + i * 1.15, -2.1 + height / 2, 0.3 * Math.cos(i));
        wave.add(mesh);
    }
    group.add(wave);

    const gauge = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.22, 18, 120, Math.PI * 1.65), m.red);
    gauge.rotation.set(0.9, 0.24, 0.18);
    gauge.position.set(0.8, 1.7, -0.3);
    group.add(gauge);

    const needle = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.08), m.white);
    needle.position.set(0.95, 1.68, 0.1);
    needle.rotation.z = 0.6;
    group.add(needle);

    const frame = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.05, 16, 120), m.line);
    frame.rotation.set(1.32, 0.12, -0.1);
    frame.position.set(0.4, -0.2, -0.7);
    group.add(frame);

    config.animate = (t) => {
        wave.children.forEach((child, index) => {
            child.scale.y = 0.94 + Math.sin(t * 0.85 + index * 0.45) * 0.08;
        });
        frame.rotation.z = -0.1 + Math.sin(t * 0.12) * 0.08;
        needle.rotation.z = 0.55 + Math.sin(t * 0.65) * 0.15;
    };
    return config;
}

function buildGenerator(group, m, config) {
    config.baseRotationX = -0.16;
    config.baseRotationY = -0.3;
    config.basePositionX = 5.6;
    config.basePositionY = -0.35;

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.6, 28), m.steel);
    spine.rotation.z = Math.PI / 2;
    group.add(spine);

    const nodes = new THREE.Group();
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xd6c6bb, transparent: true, opacity: 0.35 });
    const positions = [];
    for (let i = 0; i < 9; i += 1) {
        const node = new THREE.Mesh(new THREE.SphereGeometry(i % 3 === 0 ? 0.42 : 0.28, 20, 16), i % 2 ? m.white : m.red);
        const x = -3.3 + i * 0.82;
        const y = Math.sin(i * 0.9) * 1.6;
        const z = Math.cos(i * 0.6) * 0.8;
        node.position.set(x, y, z);
        nodes.add(node);
        positions.push(node.position.clone());
    }
    group.add(nodes);

    for (let i = 0; i < positions.length - 1; i += 1) {
        const path = new THREE.BufferGeometry().setFromPoints([positions[i], positions[i + 1]]);
        group.add(new THREE.Line(path, lineMaterial));
    }

    const selector = new THREE.Mesh(new THREE.TorusKnotGeometry(2.7, 0.12, 200, 18, 2, 5), m.line);
    selector.position.set(0.5, 0, -1.7);
    group.add(selector);

    addBackdropDiscs(group, m, [[4.8, -0.8, 2.1]]);

    config.animate = (t) => {
        nodes.children.forEach((child, index) => {
            child.position.y = Math.sin(t * 0.9 + index * 0.52) * 1.2;
        });
        selector.rotation.x = t * 0.05;
        selector.rotation.y = t * 0.07;
    };
    return config;
}

function buildRoutine(group, m, config) {
    config.baseRotationX = -0.13;
    config.baseRotationY = 0.26;
    config.basePositionX = 5.35;
    config.basePositionY = -0.1;

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6.4, 32), m.steel);
    bar.rotation.z = Math.PI / 2;
    group.add(bar);

    [-2.25, -1.8, 1.8, 2.25].forEach((x, idx) => {
        const radius = idx % 2 === 0 ? 0.75 : 0.56;
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.26, 42), idx % 2 === 0 ? m.white : m.red);
        plate.rotation.z = Math.PI / 2;
        plate.position.x = x;
        group.add(plate);
    });

    const checklist = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.18), m.soft);
        line.position.set(2.1, 1.2 - i * 0.74, 0.5);
        checklist.add(line);
        const tickA = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.16), m.red);
        const tickB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 0.16), m.red);
        tickA.position.set(0.82, 1.2 - i * 0.74, 0.56);
        tickB.position.set(1.02, 1.32 - i * 0.74, 0.56);
        tickA.rotation.z = 0.72;
        tickB.rotation.z = -0.78;
        checklist.add(tickA, tickB);
    }
    group.add(checklist);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.05, 16, 120), m.line);
    ring.rotation.set(0.9, 0.42, 0.2);
    group.add(ring);

    config.animate = (t) => {
        checklist.rotation.y = Math.sin(t * 0.25) * 0.08;
        ring.rotation.z = 0.2 + t * 0.05;
    };
    return config;
}

function buildFavorites(group, m, config) {
    config.baseRotationX = -0.1;
    config.baseRotationY = -0.26;
    config.basePositionX = -5.2;
    config.basePositionY = 0.15;

    const heartGeometry = createHeartGeometry();
    const heartA = new THREE.Mesh(heartGeometry, m.red);
    const heartB = new THREE.Mesh(heartGeometry, m.white);
    const heartC = new THREE.Mesh(heartGeometry, m.soft);
    heartA.scale.setScalar(0.68);
    heartB.scale.setScalar(0.45);
    heartC.scale.setScalar(0.34);
    heartA.position.set(0, 0, 0.4);
    heartB.position.set(2.1, -1.15, 0.2);
    heartC.position.set(-2.0, 1.25, -0.1);
    heartB.rotation.z = -0.3;
    heartC.rotation.z = 0.24;
    group.add(heartA, heartB, heartC);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.05, 16, 120), m.line);
    halo.rotation.x = 1.2;
    group.add(halo);

    config.animate = (t) => {
        heartA.rotation.y = Math.sin(t * 0.35) * 0.18;
        heartB.rotation.y = -t * 0.12;
        heartC.rotation.y = t * 0.15;
        halo.rotation.y = t * 0.06;
    };
    return config;
}

function buildProfile(group, m, config) {
    config.baseRotationX = -0.12;
    config.baseRotationY = 0.22;
    config.basePositionX = 5.2;
    config.basePositionY = 0.2;

    const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 24, 18), m.white);
    head.position.set(0, 1.45, 0.25);
    group.add(head);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.45, 2.3, 10, 22), m.soft);
    torso.position.set(0, -0.9, 0);
    group.add(torso);

    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.08, 16, 120), m.line);
    ringOuter.rotation.set(1.06, 0.2, 0.1);
    group.add(ringOuter);
    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.06, 16, 120), m.steel);
    ringInner.rotation.set(1.06, -0.4, 0.4);
    group.add(ringInner);

    const stat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.6, 24), m.red);
    stat.position.set(2.1, -0.7, 0.7);
    stat.rotation.z = 0.32;
    group.add(stat);

    config.animate = (t) => {
        ringOuter.rotation.z = 0.1 + t * 0.05;
        ringInner.rotation.y = -0.4 + t * 0.06;
        stat.scale.y = 0.94 + Math.sin(t * 0.8) * 0.08;
    };
    return config;
}

function buildContact(group, m, config) {
    config.baseRotationX = -0.08;
    config.baseRotationY = 0.28;
    config.basePositionX = -5.1;
    config.basePositionY = 0.35;

    const bubbleA = createChatBubble(3.6, 2.1, 0.4, m.white);
    bubbleA.position.set(-0.3, 0.7, 0);
    group.add(bubbleA);

    const bubbleB = createChatBubble(2.65, 1.6, 0.32, m.red);
    bubbleB.scale.setScalar(0.82);
    bubbleB.position.set(2.05, -1.05, 0.4);
    bubbleB.rotation.z = -0.08;
    group.add(bubbleB);

    const dots = new THREE.Group();
    [-0.7, 0, 0.7].forEach((x) => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), m.red);
        dot.position.set(x, 0.75, 0.35);
        dots.add(dot);
    });
    group.add(dots);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.05, 16, 120), m.line);
    orbit.rotation.set(0.86, 0.22, 0.18);
    group.add(orbit);

    config.animate = (t) => {
        dots.children.forEach((dot, index) => {
            dot.position.y = 0.75 + Math.sin(t * 1.2 + index * 0.4) * 0.08;
        });
        orbit.rotation.z = 0.18 + t * 0.05;
    };
    return config;
}

function buildAdmin(group, m, config) {
    config.baseRotationX = -0.24;
    config.baseRotationY = 0.34;
    config.basePositionX = 5.8;
    config.basePositionY = -0.15;

    const cubes = new THREE.Group();
    for (let x = -2; x <= 2; x += 1) {
        for (let y = -2; y <= 2; y += 1) {
            const cube = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), (x + y) % 2 === 0 ? m.white : m.red);
            cube.position.set(x * 1.05, y * 1.05, Math.sin((x + y) * 0.7) * 0.6);
            cubes.add(cube);
        }
    }
    group.add(cubes);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.05, 16, 120), m.line);
    ring.rotation.x = 1.2;
    group.add(ring);

    config.animate = (t) => {
        cubes.rotation.y = t * 0.08;
        cubes.rotation.x = Math.sin(t * 0.16) * 0.08;
        ring.rotation.z = t * 0.04;
    };
    return config;
}
