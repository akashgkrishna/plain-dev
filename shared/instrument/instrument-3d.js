/* Smoked Acrylic 3D WebGL instrument console with 360° Inspect orbit, rear hardware details, and live OLED screen. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const SLAB = {
    width: 3.36,
    height: 3.84,
    depth: 0.34,
    radius: 0.14
};

const SLIDER_BOUNDS = {
    minX: -1.32,
    maxX: 1.32,
    y: -1.16,
    z: 0.195
};

const DEFAULT_ROT_X = 0.08;
const DEFAULT_ROT_Y = -0.2;
const MAX_PITCH = 1.25;

const REGION_MAP = {
    slider: 'slider',
    array: 'array',
    graph: 'graph',
    status: 'status'
};

export function createInstrument3D(container, { onAction, onSliderValue, ariaLabel }) {
    const prefersReducedMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = document.createElement('canvas');
    canvas.className = 'instrument-3d__canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', ariaLabel);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.classList.add('instrument-stage--3d');

    const root = document.createElement('div');
    root.className = 'instrument-3d';
    root.appendChild(canvas);

    // Subtle 360° inspect footer cue + reset view button
    const hud = document.createElement('div');
    hud.className = 'instrument-3d__hud';
    hud.innerHTML = `
        <span class="instrument-3d__hint" data-orbit-hint>↻ DRAG TO ROTATE 360°</span>
        <button type="button" class="instrument-3d__reset" data-orbit-reset hidden>↺ RESET VIEW</button>
    `;
    root.appendChild(hud);

    const orbitHint = hud.querySelector('[data-orbit-hint]');
    const resetViewBtn = hud.querySelector('[data-orbit-reset]');

    // Accessible mirror controls for keyboard & screen-reader users
    const a11yControls = document.createElement('div');
    a11yControls.className = 'visually-hidden';
    a11yControls.innerHTML = `
        <input type="range" data-a11y-slider min="0" max="5" step="1" value="3" aria-label="Input size (N)">
        <button type="button" data-a11y-action="previous">Previous step</button>
        <button type="button" data-a11y-action="next">Next step</button>
        <button type="button" data-a11y-action="play">Toggle playback</button>
        <p data-a11y-announcement aria-live="polite"></p>
    `;
    root.appendChild(a11yControls);
    container.appendChild(root);

    const a11ySlider = a11yControls.querySelector('[data-a11y-slider]');
    const a11yAnnouncement = a11yControls.querySelector('[data-a11y-announcement]');
    a11yControls.querySelectorAll('[data-a11y-action]').forEach((btn) => {
        btn.addEventListener('click', () => onAction(btn.dataset.a11yAction));
    });
    a11ySlider.addEventListener('input', () => {
        const max = Number(a11ySlider.max) || 5;
        onSliderValue(Number(a11ySlider.value) / max);
    });

    // Scene, camera & 360° studio lighting (front + rear rim lights)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 440 / 490, 0.1, 40);
    camera.position.set(0, 0.02, 8.1);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const keyLight = new THREE.DirectionalLight(0xeef6ff, 1.45);
    keyLight.position.set(3.4, 4.6, 5.2);
    scene.add(keyLight);

    const backLight = new THREE.DirectionalLight(0xdbeafe, 1.25);
    backLight.position.set(-3.2, 3.8, -5.6);
    scene.add(backLight);

    const mintRimFront = new THREE.PointLight(0x2dd4a0, 2.2, 12);
    mintRimFront.position.set(-3.2, 1.4, 2.4);
    scene.add(mintRimFront);

    const mintRimBack = new THREE.PointLight(0x2dd4a0, 1.8, 12);
    mintRimBack.position.set(3.0, 1.2, -3.2);
    scene.add(mintRimBack);

    const warmRim = new THREE.PointLight(0xf5c43d, 1.15, 11);
    warmRim.position.set(3.4, -2.0, 2.2);
    scene.add(warmRim);

    const slabGroup = new THREE.Group();
    scene.add(slabGroup);

    const disposables = [];
    const track = (obj) => {
        disposables.push(obj);
        return obj;
    };

    // -------------------------------------------------------------------------
    // 1. SMOKED ACRYLIC OUTER SHELL + DENSE INTERNAL CHASSIS & PCB TRACES
    // -------------------------------------------------------------------------
    const coreMat = track(new THREE.MeshStandardMaterial({
        color: 0x0f131b,
        metalness: 0.55,
        roughness: 0.48
    }));
    const coreMesh = new THREE.Mesh(
        track(new RoundedBoxGeometry(SLAB.width - 0.18, SLAB.height - 0.18, SLAB.depth - 0.12, 4, 0.08)),
        coreMat
    );
    slabGroup.add(coreMesh);

    // Subtle internal PCB traces glowing inside the smoked acrylic perimeter
    const traceMat = track(new THREE.MeshStandardMaterial({
        color: 0x2dd4a0,
        emissive: 0x2dd4a0,
        emissiveIntensity: 0.55,
        metalness: 0.4,
        roughness: 0.3,
        transparent: true,
        opacity: 0.38
    }));
    const traceGeoV = track(new THREE.BoxGeometry(0.018, 2.6, 0.02));
    [-1.56, 1.56].forEach((x) => {
        const trace = new THREE.Mesh(traceGeoV, traceMat);
        trace.position.set(x, 0.05, 0);
        slabGroup.add(trace);
    });
    const traceGeoH = track(new THREE.BoxGeometry(2.6, 0.016, 0.02));
    [1.76, -1.76].forEach((y) => {
        const trace = new THREE.Mesh(traceGeoH, traceMat);
        trace.position.set(0, y, 0);
        slabGroup.add(trace);
    });

    // Smoked acrylic outer casing
    const acrylicMat = track(new THREE.MeshPhysicalMaterial({
        color: 0x1a2230,
        metalness: 0.16,
        roughness: 0.17,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        reflectivity: 0.95,
        envMapIntensity: 1.35,
        transparent: true,
        opacity: 0.78
    }));
    const outerShell = new THREE.Mesh(
        track(new RoundedBoxGeometry(SLAB.width, SLAB.height, SLAB.depth, 6, SLAB.radius)),
        acrylicMat
    );
    outerShell.renderOrder = 2;
    slabGroup.add(outerShell);

    const anodizedMetalMat = track(new THREE.MeshStandardMaterial({
        color: 0x4b576d,
        metalness: 0.85,
        roughness: 0.28
    }));

    const plateGeo = track(new RoundedBoxGeometry(SLAB.width - 0.24, SLAB.height - 0.24, 0.04, 4, 0.09));
    const plateMat = track(new THREE.MeshStandardMaterial({
        color: 0x131720,
        metalness: 0.45,
        roughness: 0.42
    }));

    const frontFacePlate = new THREE.Mesh(plateGeo, plateMat);
    frontFacePlate.position.z = 0.155;
    slabGroup.add(frontFacePlate);

    const backFacePlate = new THREE.Mesh(plateGeo, plateMat);
    backFacePlate.position.z = -0.155;
    slabGroup.add(backFacePlate);

    // Top-left 4 LED indicator dashes
    const ledActiveMat = track(new THREE.MeshStandardMaterial({
        color: 0x2dd4a0,
        emissive: 0x2dd4a0,
        emissiveIntensity: 1.5,
        roughness: 0.2
    }));
    const ledDimMat = track(new THREE.MeshStandardMaterial({
        color: 0x2a3140,
        metalness: 0.4,
        roughness: 0.5
    }));
    const ledGeo = track(new RoundedBoxGeometry(0.16, 0.032, 0.025, 2, 0.01));
    for (let i = 0; i < 4; i += 1) {
        const led = new THREE.Mesh(ledGeo, i === 0 ? ledActiveMat : ledDimMat);
        led.position.set(-1.34 + i * 0.2, 1.66, 0.18);
        slabGroup.add(led);
    }

    // Top-right AUTO / MANUAL pill
    const modeCanvas = document.createElement('canvas');
    modeCanvas.width = 256;
    modeCanvas.height = 64;
    const modeCtx = modeCanvas.getContext('2d');
    const modeTex = track(new THREE.CanvasTexture(modeCanvas));
    modeTex.colorSpace = THREE.SRGBColorSpace;
    const modeBadge = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.62, 0.16)),
        track(new THREE.MeshBasicMaterial({ map: modeTex, transparent: true }))
    );
    modeBadge.position.set(1.13, 1.66, 0.185);
    slabGroup.add(modeBadge);

    // Front + Back corner hex screws
    const screwGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 6));
    screwGeo.rotateX(Math.PI / 2);
    [[-1.49, 1.72], [1.49, 1.72], [-1.49, -1.72], [1.49, -1.72]].forEach(([x, y]) => {
        const frontScrew = new THREE.Mesh(screwGeo, anodizedMetalMat);
        frontScrew.position.set(x, y, 0.174);
        slabGroup.add(frontScrew);

        const backScrew = new THREE.Mesh(screwGeo, anodizedMetalMat);
        backScrew.position.set(x, y, -0.174);
        slabGroup.add(backScrew);
    });

    // Right-side knurled rotary encoder dial
    const dialGroup = new THREE.Group();
    const dialBody = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.145, 0.145, 0.14, 24)),
        track(new THREE.MeshStandardMaterial({ color: 0x363e4f, metalness: 0.85, roughness: 0.28 }))
    );
    dialBody.rotation.z = Math.PI / 2;
    dialGroup.add(dialBody);

    const dialCollar = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.165, 0.165, 0.03, 24)),
        anodizedMetalMat
    );
    dialCollar.rotation.z = Math.PI / 2;
    dialCollar.position.x = -0.055;
    dialGroup.add(dialCollar);

    const dialNotch = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.145, 0.026, 0.04)),
        ledActiveMat
    );
    dialNotch.position.set(0.01, 0.14, 0);
    dialGroup.add(dialNotch);
    dialGroup.position.set(SLAB.width / 2 + 0.06, 0.72, 0);
    slabGroup.add(dialGroup);

    // Left-side machined slide switch + acoustic/vent slots
    const switchHousing = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.05, 0.34, 0.12, 2, 0.02)),
        track(new THREE.MeshStandardMaterial({ color: 0x0b0e14, metalness: 0.5, roughness: 0.45 }))
    );
    switchHousing.position.set(-SLAB.width / 2 - 0.01, 0.72, 0);
    slabGroup.add(switchHousing);

    const switchToggle = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.065, 0.14, 0.08, 2, 0.02)),
        anodizedMetalMat
    );
    switchToggle.position.set(-SLAB.width / 2 - 0.025, 0.78, 0);
    slabGroup.add(switchToggle);

    const sideVentGeo = track(new RoundedBoxGeometry(0.02, 0.18, 0.03, 2, 0.008));
    const sideVentMat = track(new THREE.MeshStandardMaterial({ color: 0x090c11, metalness: 0.4, roughness: 0.6 }));
    for (let i = 0; i < 4; i += 1) {
        const vent = new THREE.Mesh(sideVentGeo, sideVentMat);
        vent.position.set(-SLAB.width / 2 - 0.002, -0.55 - i * 0.14, 0);
        slabGroup.add(vent);
    }

    // Bottom recessed USB-C port
    const usbcPort = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.34, 0.06, 0.1, 2, 0.025)),
        track(new THREE.MeshStandardMaterial({ color: 0x090b0f, metalness: 0.7, roughness: 0.35 }))
    );
    usbcPort.position.set(0, -SLAB.height / 2 + 0.005, 0);
    slabGroup.add(usbcPort);

    // -------------------------------------------------------------------------
    // 1B. REAR 360° HARDWARE DETAILS: COOLING FINS + ENGRAVED SPEC PLATE
    // -------------------------------------------------------------------------
    const finRecess = new THREE.Mesh(
        track(new RoundedBoxGeometry(2.74, 1.24, 0.04, 3, 0.06)),
        track(new THREE.MeshStandardMaterial({ color: 0x0a0d13, metalness: 0.5, roughness: 0.55 }))
    );
    finRecess.position.set(0, 0.88, -0.172);
    slabGroup.add(finRecess);

    const finGeo = track(new RoundedBoxGeometry(2.58, 0.058, 0.055, 2, 0.015));
    const finMat = track(new THREE.MeshStandardMaterial({
        color: 0x262e3d,
        metalness: 0.78,
        roughness: 0.3
    }));
    for (let i = 0; i < 8; i += 1) {
        const fin = new THREE.Mesh(finGeo, finMat);
        fin.position.set(0, 1.37 - i * 0.14, -0.19);
        slabGroup.add(fin);
    }

    // Rear engraved specification plate
    const backSpecCanvas = document.createElement('canvas');
    backSpecCanvas.width = 860;
    backSpecCanvas.height = 460;
    drawBackSpecPlate(backSpecCanvas.getContext('2d'), backSpecCanvas.width, backSpecCanvas.height);
    const backSpecTex = track(new THREE.CanvasTexture(backSpecCanvas));
    backSpecTex.colorSpace = THREE.SRGBColorSpace;
    backSpecTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const backSpecFrame = new THREE.Mesh(
        track(new RoundedBoxGeometry(2.74, 1.48, 0.03, 3, 0.06)),
        track(new THREE.MeshStandardMaterial({ color: 0x1b212e, metalness: 0.65, roughness: 0.35 }))
    );
    backSpecFrame.position.set(0, -0.74, -0.174);
    slabGroup.add(backSpecFrame);

    const backSpecMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.64, 1.38)),
        track(new THREE.MeshBasicMaterial({ map: backSpecTex }))
    );
    backSpecMesh.rotation.y = Math.PI;
    backSpecMesh.position.set(0, -0.74, -0.192);
    slabGroup.add(backSpecMesh);

    // -------------------------------------------------------------------------
    // 2. LIVE HIDPI OLED SCREEN (FRONT)
    // -------------------------------------------------------------------------
    const screenFrame = new THREE.Mesh(
        track(new RoundedBoxGeometry(2.96, 2.38, 0.05, 3, 0.07)),
        track(new THREE.MeshStandardMaterial({ color: 0x1d2330, metalness: 0.5, roughness: 0.35 }))
    );
    screenFrame.position.set(0, 0.34, 0.165);
    slabGroup.add(screenFrame);

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 820;
    const screenCtx = screenCanvas.getContext('2d');
    const screenTex = track(new THREE.CanvasTexture(screenCanvas));
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const screenMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.86, 2.28)),
        track(new THREE.MeshBasicMaterial({ map: screenTex }))
    );
    screenMesh.position.set(0, 0.34, 0.193);
    slabGroup.add(screenMesh);

    const screenGlass = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.86, 2.28)),
        track(new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            roughness: 0.08,
            metalness: 0.05,
            clearcoat: 1,
            transparent: true,
            opacity: 0.055
        }))
    );
    screenGlass.position.set(0, 0.34, 0.197);
    slabGroup.add(screenGlass);

    // -------------------------------------------------------------------------
    // 3. INTEGRATED LOWER DECK: LABEL STRIP + OPTIONAL 3D SLIDER + KEYCAPS
    // -------------------------------------------------------------------------
    const sliderLabelCanvas = document.createElement('canvas');
    sliderLabelCanvas.width = 900;
    sliderLabelCanvas.height = 96;
    const sliderLabelCtx = sliderLabelCanvas.getContext('2d');
    const sliderLabelTex = track(new THREE.CanvasTexture(sliderLabelCanvas));
    sliderLabelTex.colorSpace = THREE.SRGBColorSpace;
    const sliderLabelMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.86, 0.3)),
        track(new THREE.MeshBasicMaterial({ map: sliderLabelTex, transparent: true }))
    );
    sliderLabelMesh.position.set(0, -0.98, 0.185);
    slabGroup.add(sliderLabelMesh);

    const sliderHardwareGroup = new THREE.Group();
    slabGroup.add(sliderHardwareGroup);

    const sliderTrackWidth = SLIDER_BOUNDS.maxX - SLIDER_BOUNDS.minX;
    const sliderTrackMat = track(new THREE.MeshStandardMaterial({
        color: 0x0b0e14,
        metalness: 0.35,
        roughness: 0.6
    }));
    const sliderTrack = new THREE.Mesh(
        track(new RoundedBoxGeometry(sliderTrackWidth + 0.12, 0.065, 0.03, 2, 0.02)),
        sliderTrackMat
    );
    sliderTrack.position.set(0, SLIDER_BOUNDS.y, 0.175);
    sliderHardwareGroup.add(sliderTrack);

    const sliderFillMat = track(new THREE.MeshStandardMaterial({
        color: 0x2dd4a0,
        emissive: 0x2dd4a0,
        emissiveIntensity: 0.75,
        roughness: 0.3
    }));
    const sliderFill = new THREE.Mesh(
        track(new THREE.BoxGeometry(1, 0.042, 0.026)),
        sliderFillMat
    );
    sliderFill.position.set(SLIDER_BOUNDS.minX, SLIDER_BOUNDS.y, 0.182);
    sliderHardwareGroup.add(sliderFill);

    const sliderHitMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(sliderTrackWidth + 0.24, 0.28, 0.16)),
        track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    sliderHitMesh.position.set(0, SLIDER_BOUNDS.y, 0.2);
    sliderHitMesh.userData.isSlider = true;
    sliderHardwareGroup.add(sliderHitMesh);

    const knobMat = track(new THREE.MeshStandardMaterial({
        color: 0xf1f4f9,
        metalness: 0.35,
        roughness: 0.22
    }));
    const sliderKnob = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.14, 0.25, 0.11, 3, 0.04)),
        knobMat
    );
    sliderKnob.position.set(0, SLIDER_BOUNDS.y, 0.22);
    sliderKnob.userData.isSlider = true;
    sliderHardwareGroup.add(sliderKnob);

    // 3 Tactile 3D Keycaps
    const keycapGeo = track(new RoundedBoxGeometry(0.56, 0.27, 0.085, 3, 0.035));
    const keycaps = {};
    const keySpecs = [
        { action: 'previous', x: -1.14, label: '◀ PREV' },
        { action: 'next', x: -0.52, label: 'NEXT ▶' },
        { action: 'play', x: 0.1, label: 'PAUSE ❚❚' }
    ];

    keySpecs.forEach(({ action, x, label }) => {
        const capCanvas = document.createElement('canvas');
        capCanvas.width = 256;
        capCanvas.height = 128;
        const capCtx = capCanvas.getContext('2d');
        const capTex = track(new THREE.CanvasTexture(capCanvas));
        capTex.colorSpace = THREE.SRGBColorSpace;

        const baseMat = track(new THREE.MeshStandardMaterial({
            color: 0x1e2430,
            metalness: 0.45,
            roughness: 0.38
        }));
        const topMat = track(new THREE.MeshStandardMaterial({
            map: capTex,
            metalness: 0.2,
            roughness: 0.45
        }));

        const mesh = new THREE.Mesh(keycapGeo, [baseMat, baseMat, baseMat, baseMat, topMat, baseMat]);
        mesh.position.set(x, -1.55, 0.205);
        mesh.userData.action = action;
        slabGroup.add(mesh);

        keycaps[action] = {
            mesh,
            baseMat,
            capCanvas,
            capCtx,
            capTex,
            label: '',
            disabled: false,
            hovered: false,
            pressed: 0
        };
        drawKeycapFace(keycaps[action], label, false, false);
    });

    // Bottom-right status readout
    const readoutCanvas = document.createElement('canvas');
    readoutCanvas.width = 460;
    readoutCanvas.height = 120;
    const readoutCtx = readoutCanvas.getContext('2d');
    const readoutTex = track(new THREE.CanvasTexture(readoutCanvas));
    readoutTex.colorSpace = THREE.SRGBColorSpace;
    const readoutMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(1.04, 0.27)),
        track(new THREE.MeshBasicMaterial({ map: readoutTex, transparent: true }))
    );
    readoutMesh.position.set(0.95, -1.55, 0.185);
    slabGroup.add(readoutMesh);

    // -------------------------------------------------------------------------
    // 4. INTERACTION: 360° ORBIT WITH INERTIA + FRONT-FACING RAYCASTING
    // -------------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const dragPlane = new THREE.Plane();
    const dragNormal = new THREE.Vector3();
    const dragOrigin = new THREE.Vector3();
    const dragHit = new THREE.Vector3();
    const frontNormalCheck = new THREE.Vector3();

    let latestState = null;
    let latestControls = null;
    let lastAnnouncement = '';
    let activeSpotlight = null;
    let lastModeKey = '';
    let lastSliderKey = '';
    let lastReadoutKey = '';
    let isDraggingSlider = false;
    let isOrbiting = false;
    let hasOrbitedOnce = false;
    let activePointerId = null;
    let lastDragX = 0;
    let lastDragY = 0;
    let hoveredAction = null;
    let hoveredSlider = false;
    let isVisible = true;
    let destroyed = false;
    let rafId = null;

    let targetRotX = DEFAULT_ROT_X;
    let targetRotY = DEFAULT_ROT_Y;
    let currentRotX = DEFAULT_ROT_X;
    let currentRotY = DEFAULT_ROT_Y;
    let velX = 0;
    let velY = 0;
    let targetDialRot = 0;

    const interactiveMeshes = [
        sliderHitMesh,
        sliderKnob,
        keycaps.previous.mesh,
        keycaps.next.mesh,
        keycaps.play.mesh
    ];

    function isFrontFacing() {
        frontNormalCheck.set(0, 0, 1).applyQuaternion(slabGroup.quaternion);
        return frontNormalCheck.z > 0.18;
    }

    function setNdcFromEvent(event) {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        return true;
    }

    function computeSliderNorm(event) {
        if (!setNdcFromEvent(event)) return null;
        raycaster.setFromCamera(pointerNdc, camera);
        dragNormal.set(0, 0, 1).transformDirection(slabGroup.matrixWorld).normalize();
        dragOrigin.set(0, SLIDER_BOUNDS.y, SLIDER_BOUNDS.z).applyMatrix4(slabGroup.matrixWorld);
        dragPlane.setFromNormalAndCoplanarPoint(dragNormal, dragOrigin);
        if (!raycaster.ray.intersectPlane(dragPlane, dragHit)) return null;
        slabGroup.worldToLocal(dragHit);
        return Math.min(1, Math.max(0, (dragHit.x - SLIDER_BOUNDS.minX) / sliderTrackWidth));
    }

    function resetView() {
        // Unwind Y to nearest equivalent default angle so reset takes the shortest path
        const twoPi = Math.PI * 2;
        const deltaY = ((DEFAULT_ROT_Y - currentRotY) % twoPi + twoPi * 1.5) % twoPi - Math.PI;
        targetRotY = currentRotY + deltaY;
        targetRotX = DEFAULT_ROT_X;
        velX = 0;
        velY = 0;
        if (prefersReducedMotion) {
            currentRotX = DEFAULT_ROT_X;
            currentRotY = DEFAULT_ROT_Y;
            slabGroup.rotation.set(currentRotX, currentRotY, 0);
            renderer.render(scene, camera);
            updateResetVisibility();
        }
    }

    function updateResetVisibility() {
        const twoPi = Math.PI * 2;
        const normY = ((currentRotY - DEFAULT_ROT_Y) % twoPi + twoPi * 1.5) % twoPi - Math.PI;
        const moved = Math.abs(normY) > 0.24 || Math.abs(currentRotX - DEFAULT_ROT_X) > 0.22;
        resetViewBtn.hidden = !moved;
    }

    function clearHoverStates() {
        if (hoveredAction && keycaps[hoveredAction]) {
            const prev = keycaps[hoveredAction];
            prev.hovered = false;
            drawKeycapFace(prev, prev.label, prev.disabled, false);
            hoveredAction = null;
        }
        if (hoveredSlider && !isDraggingSlider) {
            hoveredSlider = false;
            knobMat.emissive.setHex(0x000000);
            knobMat.emissiveIntensity = 0;
        }
    }

    function onCanvasPointerMove(event) {
        if (isDraggingSlider) {
            const norm = computeSliderNorm(event);
            if (norm !== null) onSliderValue(norm);
            return;
        }

        if (isOrbiting && event.pointerId === activePointerId) {
            const dx = event.clientX - lastDragX;
            const dy = event.clientY - lastDragY;
            lastDragX = event.clientX;
            lastDragY = event.clientY;

            targetRotY += dx * 0.011;
            targetRotX = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, targetRotX + dy * 0.009));
            velY = dx * 0.0045;
            velX = dy * 0.003;

            if (!hasOrbitedOnce && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
                hasOrbitedOnce = true;
                orbitHint.classList.add('is-faded');
            }

            if (prefersReducedMotion) {
                currentRotX = targetRotX;
                currentRotY = targetRotY;
                slabGroup.rotation.set(currentRotX, currentRotY, 0);
                renderer.render(scene, camera);
                updateResetVisibility();
            }
            return;
        }

        if (event.pointerType === 'touch') return;
        if (!setNdcFromEvent(event)) return;

        let nextAction = null;
        let nextSliderHover = false;

        if (isFrontFacing()) {
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(interactiveMeshes, false);
            if (hits.length > 0) {
                const obj = hits[0].object;
                if (obj.userData.isSlider && latestControls?.slider?.available) {
                    nextSliderHover = true;
                } else if (obj.userData.action && !keycaps[obj.userData.action]?.disabled) {
                    nextAction = obj.userData.action;
                }
            }
        }

        if (nextAction !== hoveredAction) {
            if (hoveredAction && keycaps[hoveredAction]) {
                const prev = keycaps[hoveredAction];
                prev.hovered = false;
                drawKeycapFace(prev, prev.label, prev.disabled, false);
            }
            hoveredAction = nextAction;
            if (hoveredAction && keycaps[hoveredAction]) {
                const next = keycaps[hoveredAction];
                next.hovered = true;
                drawKeycapFace(next, next.label, next.disabled, true);
            }
        }

        if (nextSliderHover !== hoveredSlider) {
            hoveredSlider = nextSliderHover;
            knobMat.emissive.setHex(hoveredSlider ? 0x2dd4a0 : 0x000000);
            knobMat.emissiveIntensity = hoveredSlider ? 0.28 : 0;
        }

        canvas.style.cursor = nextSliderHover ? 'ew-resize' : (nextAction ? 'pointer' : 'grab');
    }

    function onCanvasPointerDown(event) {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        if (!setNdcFromEvent(event)) return;

        if (isFrontFacing()) {
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(interactiveMeshes, false);
            if (hits.length > 0) {
                const obj = hits[0].object;
                if (obj.userData.isSlider && latestControls?.slider?.available) {
                    isDraggingSlider = true;
                    activePointerId = event.pointerId;
                    canvas.setPointerCapture?.(event.pointerId);
                    canvas.style.cursor = 'grabbing';
                    const norm = computeSliderNorm(event);
                    if (norm !== null) onSliderValue(norm);
                    return;
                }
                if (obj.userData.action) {
                    const cap = keycaps[obj.userData.action];
                    if (!cap || cap.disabled) return;
                    cap.pressed = 1;
                    onAction(obj.userData.action);
                    return;
                }
            }
        }

        // Start 360° orbit drag without interrupting AUTO binary search playback
        event.stopPropagation();
        clearHoverStates();
        isOrbiting = true;
        activePointerId = event.pointerId;
        lastDragX = event.clientX;
        lastDragY = event.clientY;
        velX = 0;
        velY = 0;
        canvas.setPointerCapture?.(event.pointerId);
        canvas.style.cursor = 'grabbing';
    }

    function onPointerEnd(event) {
        if (isDraggingSlider && event.pointerId === activePointerId) {
            isDraggingSlider = false;
            activePointerId = null;
            canvas.releasePointerCapture?.(event.pointerId);
            canvas.style.cursor = hoveredSlider ? 'ew-resize' : 'grab';
        }
        if (isOrbiting && event.pointerId === activePointerId) {
            isOrbiting = false;
            activePointerId = null;
            canvas.releasePointerCapture?.(event.pointerId);
            canvas.style.cursor = 'grab';
        }
    }

    function onCanvasPointerLeave() {
        if (!isOrbiting && !isDraggingSlider) {
            clearHoverStates();
            canvas.style.cursor = 'grab';
        }
    }

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointermove', onCanvasPointerMove);
    canvas.addEventListener('pointerdown', onCanvasPointerDown);
    canvas.addEventListener('dblclick', resetView);
    canvas.addEventListener('pointerleave', onCanvasPointerLeave);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
    resetViewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetView();
    });

    // -------------------------------------------------------------------------
    // 5. RESIZE, VISIBILITY & RENDER LOOP
    // -------------------------------------------------------------------------
    function resize() {
        const w = Math.max(260, root.clientWidth || 440);
        const h = Math.max(300, root.clientHeight || Math.round(w * 1.12));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (prefersReducedMotion) renderer.render(scene, camera);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    resize();

    const intersectionObserver = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.05 });
    intersectionObserver.observe(root);

    function animate(now) {
        if (destroyed) return;
        rafId = requestAnimationFrame(animate);
        if (document.hidden || !isVisible) return;

        const t = now * 0.001;

        if (!isOrbiting) {
            if (Math.abs(velY) > 0.0001 || Math.abs(velX) > 0.0001) {
                targetRotY += velY;
                targetRotX = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, targetRotX + velX));
                velY *= 0.92;
                velX *= 0.92;
            } else {
                velX = 0;
                velY = 0;
            }
        }

        const ease = isOrbiting ? 0.28 : 0.1;
        currentRotX += (targetRotX - currentRotX) * ease;
        currentRotY += (targetRotY - currentRotY) * ease;

        slabGroup.rotation.x = currentRotX;
        slabGroup.rotation.y = currentRotY;
        slabGroup.position.y = prefersReducedMotion ? 0 : Math.sin(t * 1.1) * 0.028;

        dialGroup.rotation.x += (targetDialRot - dialGroup.rotation.x) * 0.1;

        Object.values(keycaps).forEach((cap) => {
            if (cap.pressed > 0) cap.pressed = Math.max(0, cap.pressed - 0.14);
            cap.mesh.position.z = 0.205 - cap.pressed * 0.032;
        });

        updateResetVisibility();
        renderer.render(scene, camera);
    }

    if (prefersReducedMotion) {
        slabGroup.rotation.set(DEFAULT_ROT_X, DEFAULT_ROT_Y, 0);
        renderer.render(scene, camera);
    } else {
        rafId = requestAnimationFrame(animate);
    }

    // -------------------------------------------------------------------------
    // 6. CANVAS DRAWING HELPERS (OLED, MODE BADGE, DECK LABELS, KEYCAPS, BACK)
    // -------------------------------------------------------------------------
    function drawModeBadge(isAuto) {
        const key = isAuto ? 'auto' : 'manual';
        if (key === lastModeKey) return;
        lastModeKey = key;

        const w = modeCanvas.width;
        const h = modeCanvas.height;
        modeCtx.clearRect(0, 0, w, h);

        drawRoundedRect(modeCtx, 4, 4, w - 8, h - 8, 16);
        modeCtx.fillStyle = '#0e121a';
        modeCtx.fill();
        modeCtx.lineWidth = 3;
        modeCtx.strokeStyle = isAuto ? 'rgba(45, 212, 160, 0.55)' : 'rgba(245, 196, 61, 0.5)';
        modeCtx.stroke();

        const accent = isAuto ? '#2DD4A0' : '#F5C43D';
        modeCtx.beginPath();
        modeCtx.arc(46, h / 2, 7, 0, Math.PI * 2);
        modeCtx.fillStyle = accent;
        modeCtx.fill();

        modeCtx.fillStyle = accent;
        modeCtx.font = '600 26px "IBM Plex Mono", ui-monospace, monospace';
        modeCtx.textAlign = 'left';
        modeCtx.textBaseline = 'middle';
        modeCtx.fillText(isAuto ? 'AUTO' : 'MANUAL', 70, h / 2 + 1);

        modeTex.needsUpdate = true;
    }

    function drawDeckStrip(viewState, slider) {
        const itemCount = viewState.values.length;
        const maxSteps = Math.ceil(Math.log2(Math.max(2, itemCount)));
        const key = slider.available
            ? `slider|${slider.caption}|${slider.displayValue}|${slider.meta}|${activeSpotlight === 'slider'}`
            : `fixed|${itemCount}|${viewState.target}|${viewState.stepCount}`;
        if (key === lastSliderKey) return;
        lastSliderKey = key;

        const w = sliderLabelCanvas.width;
        const h = sliderLabelCanvas.height;
        sliderLabelCtx.clearRect(0, 0, w, h);
        sliderLabelCtx.textBaseline = 'middle';

        if (slider.available) {
            if (activeSpotlight === 'slider') {
                drawRoundedRect(sliderLabelCtx, 2, 10, w - 4, h - 20, 12);
                sliderLabelCtx.fillStyle = 'rgba(45, 212, 160, 0.09)';
                sliderLabelCtx.fill();
            }

            sliderLabelCtx.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
            sliderLabelCtx.fillStyle = '#8B95A7';
            sliderLabelCtx.textAlign = 'left';
            sliderLabelCtx.fillText(slider.caption || 'INPUT SIZE (N)', 8, h / 2);

            sliderLabelCtx.font = '600 28px "IBM Plex Mono", ui-monospace, monospace';
            sliderLabelCtx.fillStyle = '#F2F4F8';
            sliderLabelCtx.textAlign = 'center';
            sliderLabelCtx.fillText(slider.displayValue || '', w / 2, h / 2);

            sliderLabelCtx.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
            sliderLabelCtx.fillStyle = '#8B95A7';
            sliderLabelCtx.textAlign = 'right';
            sliderLabelCtx.fillText(slider.meta || '', w - 8, h / 2);
        } else {
            drawRoundedRect(sliderLabelCtx, 4, 12, w - 8, h - 24, 14);
            sliderLabelCtx.fillStyle = 'rgba(11, 14, 20, 0.85)';
            sliderLabelCtx.fill();
            sliderLabelCtx.lineWidth = 2.5;
            sliderLabelCtx.strokeStyle = '#252c3a';
            sliderLabelCtx.stroke();

            sliderLabelCtx.font = '500 25px "IBM Plex Mono", ui-monospace, monospace';
            sliderLabelCtx.fillStyle = '#8B95A7';
            sliderLabelCtx.textAlign = 'left';
            sliderLabelCtx.fillText(`SORTED LIST (${itemCount} ITEMS)`, 28, h / 2 + 1);

            sliderLabelCtx.font = '600 25px "IBM Plex Mono", ui-monospace, monospace';
            sliderLabelCtx.fillStyle = '#2DD4A0';
            sliderLabelCtx.textAlign = 'center';
            sliderLabelCtx.fillText(`STEP ${viewState.stepCount} / ${maxSteps}`, w * 0.56, h / 2 + 1);

            sliderLabelCtx.font = '500 25px "IBM Plex Mono", ui-monospace, monospace';
            sliderLabelCtx.fillStyle = '#F5C43D';
            sliderLabelCtx.textAlign = 'right';
            sliderLabelCtx.fillText(`FIND ${viewState.target}`, w - 28, h / 2 + 1);
        }

        sliderLabelTex.needsUpdate = true;
    }

    function drawReadout(readout) {
        const key = `${readout.tone}|${readout.main}|${readout.detail}`;
        if (key === lastReadoutKey) return;
        lastReadoutKey = key;

        const w = readoutCanvas.width;
        const h = readoutCanvas.height;
        readoutCtx.clearRect(0, 0, w, h);

        const toneColor = readout.tone === 'mint'
            ? '#2DD4A0'
            : readout.tone === 'yellow'
                ? '#F5C43D'
                : '#8D97A8';

        readoutCtx.textAlign = 'right';
        readoutCtx.textBaseline = 'middle';
        readoutCtx.font = '600 34px "IBM Plex Mono", ui-monospace, monospace';
        readoutCtx.fillStyle = toneColor;
        readoutCtx.fillText(readout.main, w - 6, 38);

        readoutCtx.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
        readoutCtx.fillStyle = '#737E92';
        readoutCtx.fillText(readout.detail, w - 6, 86);

        readoutTex.needsUpdate = true;
    }

    function drawOLED(viewState, controls) {
        const ctx = screenCtx;
        const W = screenCanvas.width;
        const H = screenCanvas.height;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#090C11';
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
        for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);

        const pad = 42;

        ctx.font = '500 23px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = '#7E8A9E';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('ALGORITHM VISUALIZER // BIG O STEPPER', pad, 46);

        ctx.fillStyle = '#2DD4A0';
        ctx.font = '600 26px "IBM Plex Mono", ui-monospace, monospace';
        ctx.textAlign = 'right';
        ctx.fillText('</>', W - pad, 46);

        ctx.strokeStyle = '#1B202B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pad, 78);
        ctx.lineTo(W - pad, 78);
        ctx.stroke();

        // Status bar
        const statusY = 104;
        const statusH = 74;
        drawRoundedRect(ctx, pad, statusY, W - pad * 2, statusH, 14);
        ctx.fillStyle = viewState.isDone ? 'rgba(45, 212, 160, 0.11)' : '#121620';
        ctx.fill();
        ctx.lineWidth = activeSpotlight === 'status' ? 3 : 2;
        ctx.strokeStyle = viewState.isDone || activeSpotlight === 'status' ? '#2DD4A0' : '#262D3B';
        ctx.stroke();

        ctx.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = viewState.isDone ? '#8CF0C4' : '#DCE3EE';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const statusText = viewState.message.label || '';
        ctx.fillText(statusText, W / 2 - 6, statusY + statusH / 2);

        if (viewState.cursorVisible) {
            const textW = ctx.measureText(statusText).width;
            ctx.fillStyle = viewState.isDone ? '#2DD4A0' : '#DCE3EE';
            ctx.fillRect(W / 2 + textW / 2 + 4, statusY + statusH / 2 - 14, 12, 26);
        }

        // Array cells + pointers
        const values = viewState.values;
        const count = values.length;
        const arrTop = 216;
        const gap = count > 8 ? 12 : 18;
        const cellW = (W - pad * 2 - gap * (count - 1)) / count;
        const cellH = count > 8 ? 82 : 96;

        if (activeSpotlight === 'array') {
            drawRoundedRect(ctx, pad - 14, arrTop - 14, W - (pad - 14) * 2, cellH + 86, 16);
            ctx.fillStyle = 'rgba(45, 212, 160, 0.06)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(45, 212, 160, 0.55)';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }

        values.forEach((val, idx) => {
            const x = pad + idx * (cellW + gap);
            const isMid = idx === viewState.mid;
            const isElim = viewState.mid >= 0 && !isMid && (idx < viewState.low || idx > viewState.high);

            ctx.save();
            if (isElim) ctx.globalAlpha = 0.28;

            drawRoundedRect(ctx, x, arrTop, cellW, cellH, 14);
            ctx.fillStyle = isMid
                ? (viewState.isDone ? 'rgba(45, 212, 160, 0.22)' : 'rgba(45, 212, 160, 0.14)')
                : '#131722';
            ctx.fill();
            ctx.lineWidth = isMid ? 3 : 2;
            ctx.strokeStyle = isMid ? '#2DD4A0' : '#2C3444';
            ctx.stroke();

            ctx.font = `700 ${count > 8 ? 28 : 34}px "IBM Plex Mono", ui-monospace, monospace`;
            ctx.fillStyle = isMid ? '#F2FFF9' : '#E9EEF5';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(val), x + cellW / 2, arrTop + cellH / 2 + 1);
            ctx.restore();
        });

        const ptrY = arrTop + cellH + 34;
        const centerX = (idx) => pad + idx * (cellW + gap) + cellW / 2;
        const drawPtr = (x, label, isMid) => {
            const pw = isMid ? 74 : 78;
            const ph = 38;
            drawRoundedRect(ctx, x - pw / 2, ptrY - ph / 2, pw, ph, 8);
            ctx.fillStyle = isMid ? 'rgba(45, 212, 160, 0.14)' : '#131722';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = isMid ? '#2DD4A0' : '#313A4C';
            ctx.stroke();

            ctx.font = '600 22px "IBM Plex Mono", ui-monospace, monospace';
            ctx.fillStyle = isMid ? '#2DD4A0' : '#B7C2D1';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x, ptrY + 1);
        };

        let lowX = centerX(viewState.low);
        let highX = centerX(viewState.high);
        const midX = viewState.mid >= 0 ? centerX(viewState.mid) : null;
        if (midX !== null) {
            if (Math.abs(lowX - midX) < 82) lowX = Math.max(pad + 40, midX - 84);
            if (Math.abs(highX - midX) < 82) highX = Math.min(W - pad - 40, midX + 84);
        }
        drawPtr(lowX, 'low', false);
        drawPtr(highX, 'high', false);
        if (midX !== null) drawPtr(midX, 'mid', true);

        // Complexity Curve Graph
        const gLeft = pad + 26;
        const gRight = W - pad - 20;
        const gTop = 438;
        const gBottom = 716;
        const gW = gRight - gLeft;
        const gH = gBottom - gTop;

        if (activeSpotlight === 'graph') {
            drawRoundedRect(ctx, pad - 14, gTop - 22, W - (pad - 14) * 2, gH + 92, 16);
            ctx.fillStyle = 'rgba(45, 212, 160, 0.06)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(45, 212, 160, 0.55)';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }

        ctx.strokeStyle = '#1A202B';
        ctx.lineWidth = 2;
        [0.33, 0.66].forEach((f) => {
            const y = gTop + gH * f;
            ctx.beginPath();
            ctx.moveTo(gLeft, y);
            ctx.lineTo(gRight, y);
            ctx.stroke();
        });

        ctx.strokeStyle = '#2C3545';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(gLeft, gTop);
        ctx.lineTo(gLeft, gBottom);
        ctx.lineTo(gRight, gBottom);
        ctx.stroke();

        ctx.save();
        ctx.strokeStyle = 'rgba(91, 164, 255, 0.8)';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(gLeft, gBottom - gH * 0.14);
        ctx.lineTo(gRight, gTop + gH * 0.08);
        ctx.stroke();
        ctx.restore();

        const logY = (t) => gBottom - (0.16 + 0.7 * (Math.log2(1 + 9 * t) / Math.log2(10))) * gH;
        ctx.strokeStyle = '#2DD4A0';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let s = 0; s <= 48; s += 1) {
            const t = s / 48;
            const px = gLeft + t * gW;
            const py = logY(t);
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const markerT = controls.slider.available
            ? controls.slider.value
            : Math.min(0.92, 0.18 + viewState.stepCount * 0.18);
        const dotX = gLeft + markerT * gW;
        const dotY = logY(markerT);

        ctx.save();
        ctx.strokeStyle = 'rgba(45, 212, 160, 0.28)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 8]);
        ctx.beginPath();
        ctx.moveTo(dotX, gTop);
        ctx.lineTo(dotX, gBottom);
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(dotX, dotY, 20, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(45, 212, 160, 0.2)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(dotX, dotY, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#2DD4A0';
        ctx.fill();

        ctx.font = '500 24px "IBM Plex Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#7FB2F5';
        ctx.fillText('O(n) Linear', gLeft + gW * 0.42, gTop + 34);

        ctx.fillStyle = '#2DD4A0';
        ctx.fillText('O(log n)', gLeft + gW * 0.62, gTop + gH * 0.6);

        ctx.fillStyle = '#8A94A6';
        ctx.textAlign = 'center';
        ctx.fillText('Input Size (N)', gLeft + gW / 2, gBottom + 44);

        screenTex.needsUpdate = true;
    }

    function drawKeycapFace(cap, label, disabled, hovered) {
        cap.label = label;
        cap.disabled = disabled;

        const ctx = cap.capCtx;
        const w = cap.capCanvas.width;
        const h = cap.capCanvas.height;

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = hovered ? '#273041' : '#1b202b';
        ctx.fillRect(0, 0, w, h);

        drawRoundedRect(ctx, 8, 8, w - 16, h - 16, 16);
        ctx.lineWidth = 5;
        ctx.strokeStyle = hovered ? '#2DD4A0' : '#353e52';
        ctx.stroke();

        ctx.font = '600 36px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = disabled ? 'rgba(238, 242, 247, 0.32)' : (hovered ? '#2DD4A0' : '#EEF2F7');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, w / 2, h / 2 + 2);

        cap.capTex.needsUpdate = true;
    }

    // -------------------------------------------------------------------------
    // 7. PUBLIC API (MATCHES createInstrumentSlab)
    // -------------------------------------------------------------------------
    function update({ viewState, controls, announcement }) {
        if (!viewState || !controls) return;
        latestState = viewState;
        latestControls = controls;

        drawModeBadge(viewState.autoMode);
        drawOLED(viewState, controls);
        drawReadout(viewState.readout);

        const slider = controls.slider;
        sliderHardwareGroup.visible = Boolean(slider.available);
        sliderLabelMesh.position.y = slider.available ? -0.98 : -1.12;
        a11ySlider.disabled = !slider.available;

        drawDeckStrip(viewState, slider);

        if (slider.available) {
            const norm = Math.min(1, Math.max(0, slider.value));
            const knobX = SLIDER_BOUNDS.minX + norm * sliderTrackWidth;
            sliderKnob.position.x = knobX;

            const fillWidth = Math.max(0.04, norm * sliderTrackWidth);
            sliderFill.scale.x = fillWidth;
            sliderFill.position.x = SLIDER_BOUNDS.minX + fillWidth / 2;

            targetDialRot = norm * Math.PI * 2.2 + viewState.stepCount * 0.45;

            const maxStep = slider.steps ?? 5;
            a11ySlider.max = String(maxStep);
            a11ySlider.value = String(Math.round(norm * maxStep));
        } else {
            targetDialRot = viewState.stepCount * 0.65;
        }

        const nextLabels = {
            previous: { text: '◀ PREV', disabled: controls.previous.disabled },
            next: { text: 'NEXT ▶', disabled: controls.next.disabled },
            play: { text: controls.play.active ? 'PAUSE ❚❚' : 'PLAY ▶', disabled: controls.play.disabled }
        };

        Object.entries(nextLabels).forEach(([action, info]) => {
            const cap = keycaps[action];
            if (cap.label !== info.text || cap.disabled !== info.disabled) {
                drawKeycapFace(cap, info.text, info.disabled, cap.hovered && !info.disabled);
            }
        });

        ledActiveMat.emissiveIntensity = viewState.isDone ? 2.4 : 1.4;

        if (announcement !== lastAnnouncement) {
            lastAnnouncement = announcement;
            a11yAnnouncement.textContent = announcement ?? '';
        }

        if (prefersReducedMotion) renderer.render(scene, camera);
    }

    function setSpotlight(part) {
        activeSpotlight = part ? (REGION_MAP[part] ?? 'status') : null;
        sliderFillMat.emissiveIntensity = activeSpotlight === 'slider' ? 1.8 : 0.75;
        if (latestState && latestControls) {
            drawOLED(latestState, latestControls);
            drawDeckStrip(latestState, latestControls.slider);
            if (prefersReducedMotion) renderer.render(scene, camera);
        }
    }

    function destroy() {
        destroyed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        canvas.removeEventListener('pointermove', onCanvasPointerMove);
        canvas.removeEventListener('pointerdown', onCanvasPointerDown);
        canvas.removeEventListener('dblclick', resetView);
        canvas.removeEventListener('pointerleave', onCanvasPointerLeave);
        window.removeEventListener('pointerup', onPointerEnd);
        window.removeEventListener('pointercancel', onPointerEnd);

        envRT.dispose();
        disposables.forEach((item) => item.dispose?.());
        renderer.dispose();
        root.remove();
        container.classList.remove('instrument-stage--3d');
    }

    return { update, setSpotlight, destroy };
}

function drawBackSpecPlate(ctx, w, h) {
    ctx.fillStyle = '#0c1018';
    ctx.fillRect(0, 0, w, h);

    // Subtle hairline border
    drawRoundedRect(ctx, 14, 14, w - 28, h - 28, 18);
    ctx.strokeStyle = '#242c3c';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Header row
    ctx.fillStyle = '#2DD4A0';
    ctx.font = '700 32px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('plain-dev', 48, 72);

    ctx.fillStyle = '#687489';
    ctx.font = '500 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('MODEL PD-01 // REV A', w - 48, 72);

    ctx.strokeStyle = '#1e2533';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(48, 114);
    ctx.lineTo(w - 48, 114);
    ctx.stroke();

    // Spec rows
    const specs = [
        ['INSTRUMENT', 'BIG O ALGORITHM VISUALIZER'],
        ['CHASSIS', 'SMOKED ACRYLIC / ANODIZED CORE'],
        ['ENGINEERED BY', 'AETHREYA STUDIO'],
        ['INTERACTION', 'PLAIN ENGLISH · ZERO JARGON']
    ];

    specs.forEach(([label, val], idx) => {
        const y = 162 + idx * 54;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#636e82';
        ctx.font = '500 20px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText(label, 48, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = idx === 2 ? '#F5C43D' : '#C9D3E3';
        ctx.font = '600 21px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText(val, w - 48, y);
    });

    // Bottom minimal serial barcode stripe
    const barY = h - 76;
    ctx.fillStyle = '#262f40';
    const widths = [4, 2, 6, 2, 3, 5, 2, 4, 2, 6, 3, 2, 4, 5, 2, 3, 6, 2, 4];
    let bx = 48;
    widths.forEach((bw) => {
        ctx.fillRect(bx, barY, bw * 2, 26);
        bx += bw * 2 + 6;
    });

    ctx.textAlign = 'right';
    ctx.fillStyle = '#586377';
    ctx.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('SN 2026-PD-001', w - 48, barY + 14);
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
}