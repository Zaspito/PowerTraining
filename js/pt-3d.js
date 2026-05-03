import * as THREE from 'three';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stages = document.querySelectorAll('[data-three-scene="hero"]');

stages.forEach((stage) => {
    initHeroScene(stage);
});

function initHeroScene(stage) {
    const canvas = document.createElement('canvas');
    canvas.className = 'three-canvas';
    stage.appendChild(canvas);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
    } catch (error) {
        stage.classList.add('three-fallback');
        return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.45, 7.25);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4.4, 5.2, 5.2);
    scene.add(keyLight);

    const redRim = new THREE.PointLight(0xd71920, 3.3, 8.5);
    redRim.position.set(-3.2, 1.4, 2.8);
    scene.add(redRim);

    const warmRim = new THREE.PointLight(0xffffff, 1.05, 7.5);
    warmRim.position.set(2.5, -1.8, 3.2);
    scene.add(warmRim);

    const fillLight = new THREE.HemisphereLight(0xbac4d4, 0x090a0d, 1.1);
    scene.add(fillLight);

    const model = new THREE.Group();
    model.name = 'PowerTraining performance model';
    scene.add(model);

    const steel = new THREE.MeshStandardMaterial({
        color: 0xd7dbe2,
        metalness: 0.88,
        roughness: 0.27
    });
    const graphite = new THREE.MeshStandardMaterial({
        color: 0x111318,
        metalness: 0.55,
        roughness: 0.38
    });
    const red = new THREE.MeshStandardMaterial({
        color: 0xd71920,
        metalness: 0.35,
        roughness: 0.28,
        emissive: 0x4a0508,
        emissiveIntensity: 0.35
    });
    const amber = new THREE.MeshStandardMaterial({
        color: 0xf7f3ea,
        metalness: 0.36,
        roughness: 0.28,
        emissive: 0xffffff,
        emissiveIntensity: 0.06
    });
    const glassLine = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22
    });

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.3, 48), steel);
    bar.rotation.z = Math.PI / 2;
    model.add(bar);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.05, 48), graphite);
    handle.rotation.z = Math.PI / 2;
    model.add(handle);

    const plateGeometry = new THREE.CylinderGeometry(0.82, 0.82, 0.22, 72, 1, false);
    const smallPlateGeometry = new THREE.CylinderGeometry(0.62, 0.62, 0.16, 72, 1, false);
    const collarGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 48);

    [-2.15, -2.42, 2.15, 2.42].forEach((x, index) => {
        const plate = new THREE.Mesh(index % 2 === 0 ? plateGeometry : smallPlateGeometry, index % 2 === 0 ? graphite : red);
        plate.rotation.z = Math.PI / 2;
        plate.position.x = x;
        model.add(plate);
    });

    [-1.88, 1.88].forEach((x) => {
        const collar = new THREE.Mesh(collarGeometry, amber);
        collar.rotation.z = Math.PI / 2;
        collar.position.x = x;
        model.add(collar);
    });

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.012, 12, 164), glassLine);
    ringA.rotation.set(Math.PI / 2.6, 0.2, 0.12);
    model.add(ringA);

    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.28, 0.01, 12, 184), glassLine);
    ringB.rotation.set(Math.PI / 2, Math.PI / 3, -0.22);
    model.add(ringB);

    const barGroup = new THREE.Group();
    const boxMaterial = new THREE.MeshStandardMaterial({
        color: 0xf4f5f7,
        metalness: 0.18,
        roughness: 0.42,
        transparent: true,
        opacity: 0.82
    });
    [0.46, 0.78, 0.58, 1.08, 0.72].forEach((height, index) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.14, height, 0.14), boxMaterial);
        box.position.set(-0.42 + index * 0.21, -1.66 + height / 2, 0.2);
        barGroup.add(box);
    });
    barGroup.rotation.y = -0.26;
    model.add(barGroup);

    const particleGeometry = new THREE.SphereGeometry(0.032, 16, 12);
    const particleMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
    const particles = new THREE.Group();
    for (let i = 0; i < 46; i += 1) {
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        const angle = (i / 46) * Math.PI * 2;
        const radius = 2.65 + Math.sin(i * 1.7) * 0.25;
        particle.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.4) * 0.85, Math.sin(angle) * radius * 0.36);
        particles.add(particle);
    }
    model.add(particles);

    model.rotation.set(0.18, -0.42, -0.08);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const onPointerMove = (event) => {
        const rect = stage.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', () => {
        pointer.x = 0;
        pointer.y = 0;
    });

    function resize() {
        const width = Math.max(stage.clientWidth, 320);
        const height = Math.max(stage.clientHeight, 360);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    const clock = new THREE.Clock();

    function render() {
        const elapsed = clock.getElapsedTime();
        target.x += (pointer.x - target.x) * 0.045;
        target.y += (pointer.y - target.y) * 0.045;

        if (!prefersReducedMotion) {
            model.rotation.y = -0.42 + Math.sin(elapsed * 0.38) * 0.22 + target.x * 0.16;
            model.rotation.x = 0.18 + Math.cos(elapsed * 0.33) * 0.06 - target.y * 0.1;
            model.rotation.z = -0.08 + Math.sin(elapsed * 0.25) * 0.035;
            ringA.rotation.z = elapsed * 0.18;
            ringB.rotation.y = Math.PI / 3 + elapsed * 0.12;
            particles.rotation.y = elapsed * 0.1;
            particles.rotation.z = Math.sin(elapsed * 0.24) * 0.08;
        }

        renderer.render(scene, camera);

        if (!prefersReducedMotion) {
            requestAnimationFrame(render);
        }
    }

    renderer.render(scene, camera);
    stage.classList.add('three-ready');

    if (prefersReducedMotion) {
        stage.classList.add('three-reduced');
        return;
    }

    requestAnimationFrame(render);
}
