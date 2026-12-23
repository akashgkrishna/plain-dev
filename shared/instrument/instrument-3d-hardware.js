/* Three.js studio lighting and 3D Smoked Acrylic hardware geometry builder. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
    createCanvasTexture,
    drawBackSpecPlate,
    drawKeycapFace
} from './instrument-3d-textures.js';

export const SLAB = {
    width: 3.36,
    height: 3.84,
    depth: 0.34,
    radius: 0.14
};

export const SLIDER_BOUNDS = {
    minX: -1.32,
    maxX: 1.32,
    y: -1.16,
    z: 0.195
};

export function buildInstrumentHardware(scene, renderer) {
    const disposables = [];
    const track = (obj) => {
        disposables.push(obj);
        return obj;
    };
    const trackCanvasTex = (w, h, opts) => {
        const target = createCanvasTexture(w, h, opts);
        track(target.texture);
        return target;
    };

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Studio environment & front/back rim lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = track(pmremGenerator.fromScene(roomEnv, 0.04));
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

    // Core chassis + subtle internal PCB traces
    const coreMesh = new THREE.Mesh(
        track(new RoundedBoxGeometry(SLAB.width - 0.18, SLAB.height - 0.18, SLAB.depth - 0.12, 4, 0.08)),
        track(new THREE.MeshStandardMaterial({ color: 0x0f131b, metalness: 0.55, roughness: 0.48 }))
    );
    slabGroup.add(coreMesh);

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
    const outerShell = new THREE.Mesh(
        track(new RoundedBoxGeometry(SLAB.width, SLAB.height, SLAB.depth, 6, SLAB.radius)),
        track(new THREE.MeshPhysicalMaterial({
            color: 0x1a2230,
            metalness: 0.16,
            roughness: 0.17,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            reflectivity: 0.95,
            envMapIntensity: 1.35,
            transparent: true,
            opacity: 0.78
        }))
    );
    outerShell.renderOrder = 2;
    slabGroup.add(outerShell);

    const anodizedMetalMat = track(new THREE.MeshStandardMaterial({
        color: 0x4b576d,
        metalness: 0.85,
        roughness: 0.28
    }));
    const plateGeo = track(new RoundedBoxGeometry(SLAB.width - 0.24, SLAB.height - 0.24, 0.04, 4, 0.09));
    const plateMat = track(new THREE.MeshStandardMaterial({ color: 0x131720, metalness: 0.45, roughness: 0.42 }));

    const frontFacePlate = new THREE.Mesh(plateGeo, plateMat);
    frontFacePlate.position.z = 0.155;
    slabGroup.add(frontFacePlate);

    const backFacePlate = new THREE.Mesh(plateGeo, plateMat);
    backFacePlate.position.z = -0.155;
    slabGroup.add(backFacePlate);

    // Top-left 4 LED dashes + top-right mode badge
    const ledActiveMat = track(new THREE.MeshStandardMaterial({
        color: 0x2dd4a0,
        emissive: 0x2dd4a0,
        emissiveIntensity: 1.5,
        roughness: 0.2
    }));
    const ledDimMat = track(new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: 0.4, roughness: 0.5 }));
    const ledGeo = track(new RoundedBoxGeometry(0.16, 0.032, 0.025, 2, 0.01));
    for (let i = 0; i < 4; i += 1) {
        const led = new THREE.Mesh(ledGeo, i === 0 ? ledActiveMat : ledDimMat);
        led.position.set(-1.34 + i * 0.2, 1.66, 0.18);
        slabGroup.add(led);
    }

    const modeTarget = trackCanvasTex(256, 64);
    const modeBadge = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.62, 0.16)),
        track(new THREE.MeshBasicMaterial({ map: modeTarget.texture, transparent: true }))
    );
    modeBadge.position.set(1.13, 1.66, 0.185);
    slabGroup.add(modeBadge);

    // Front & back hex screws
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

    // Right-side rotary encoder dial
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

    const dialNotch = new THREE.Mesh(track(new THREE.BoxGeometry(0.145, 0.026, 0.04)), ledActiveMat);
    dialNotch.position.set(0.01, 0.14, 0);
    dialGroup.add(dialNotch);
    dialGroup.position.set(SLAB.width / 2 + 0.06, 0.72, 0);
    slabGroup.add(dialGroup);

    // Left-side slide switch, vents & bottom USB-C port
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

    const usbcPort = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.34, 0.06, 0.1, 2, 0.025)),
        track(new THREE.MeshStandardMaterial({ color: 0x090b0f, metalness: 0.7, roughness: 0.35 }))
    );
    usbcPort.position.set(0, -SLAB.height / 2 + 0.005, 0);
    slabGroup.add(usbcPort);

    // Rear cooling fins + engraved spec plate
    const finRecess = new THREE.Mesh(
        track(new RoundedBoxGeometry(2.74, 1.24, 0.04, 3, 0.06)),
        track(new THREE.MeshStandardMaterial({ color: 0x0a0d13, metalness: 0.5, roughness: 0.55 }))
    );
    finRecess.position.set(0, 0.88, -0.172);
    slabGroup.add(finRecess);

    const finGeo = track(new RoundedBoxGeometry(2.58, 0.058, 0.055, 2, 0.015));
    const finMat = track(new THREE.MeshStandardMaterial({ color: 0x262e3d, metalness: 0.78, roughness: 0.3 }));
    for (let i = 0; i < 8; i += 1) {
        const fin = new THREE.Mesh(finGeo, finMat);
        fin.position.set(0, 1.37 - i * 0.14, -0.19);
        slabGroup.add(fin);
    }

    const backSpecTarget = trackCanvasTex(860, 460, { anisotropy: maxAniso });
    drawBackSpecPlate(backSpecTarget);

    const backSpecFrame = new THREE.Mesh(
        track(new RoundedBoxGeometry(2.74, 1.48, 0.03, 3, 0.06)),
        track(new THREE.MeshStandardMaterial({ color: 0x1b212e, metalness: 0.65, roughness: 0.35 }))
    );
    backSpecFrame.position.set(0, -0.74, -0.174);
    slabGroup.add(backSpecFrame);

    const backSpecMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.64, 1.38)),
        track(new THREE.MeshBasicMaterial({ map: backSpecTarget.texture }))
    );
    backSpecMesh.rotation.y = Math.PI;
    backSpecMesh.position.set(0, -0.74, -0.192);
    slabGroup.add(backSpecMesh);

    // Front OLED screen + subtle glare cover
    const screenFrame = new THREE.Mesh(
        track(new RoundedBoxGeometry(2.96, 2.38, 0.05, 3, 0.07)),
        track(new THREE.MeshStandardMaterial({ color: 0x1d2330, metalness: 0.5, roughness: 0.35 }))
    );
    screenFrame.position.set(0, 0.34, 0.165);
    slabGroup.add(screenFrame);

    const screenTarget = trackCanvasTex(1024, 820, { anisotropy: maxAniso });
    const screenMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.86, 2.28)),
        track(new THREE.MeshBasicMaterial({ map: screenTarget.texture }))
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

    // Lower deck: label strip + optional 3D fader slider
    const sliderLabelTarget = trackCanvasTex(900, 96);
    const sliderLabelMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.86, 0.3)),
        track(new THREE.MeshBasicMaterial({ map: sliderLabelTarget.texture, transparent: true }))
    );
    sliderLabelMesh.position.set(0, -0.98, 0.185);
    slabGroup.add(sliderLabelMesh);

    const sliderHardwareGroup = new THREE.Group();
    slabGroup.add(sliderHardwareGroup);

    const sliderTrackWidth = SLIDER_BOUNDS.maxX - SLIDER_BOUNDS.minX;
    const sliderTrack = new THREE.Mesh(
        track(new RoundedBoxGeometry(sliderTrackWidth + 0.12, 0.065, 0.03, 2, 0.02)),
        track(new THREE.MeshStandardMaterial({ color: 0x0b0e14, metalness: 0.35, roughness: 0.6 }))
    );
    sliderTrack.position.set(0, SLIDER_BOUNDS.y, 0.175);
    sliderHardwareGroup.add(sliderTrack);

    const sliderFillMat = track(new THREE.MeshStandardMaterial({
        color: 0x2dd4a0,
        emissive: 0x2dd4a0,
        emissiveIntensity: 0.75,
        roughness: 0.3
    }));
    const sliderFill = new THREE.Mesh(track(new THREE.BoxGeometry(1, 0.042, 0.026)), sliderFillMat);
    sliderFill.position.set(SLIDER_BOUNDS.minX, SLIDER_BOUNDS.y, 0.182);
    sliderHardwareGroup.add(sliderFill);

    const sliderHitMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(sliderTrackWidth + 0.24, 0.28, 0.16)),
        track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    sliderHitMesh.position.set(0, SLIDER_BOUNDS.y, 0.2);
    sliderHitMesh.userData.isSlider = true;
    sliderHardwareGroup.add(sliderHitMesh);

    const knobMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f4f9, metalness: 0.35, roughness: 0.22 }));
    const sliderKnob = new THREE.Mesh(track(new RoundedBoxGeometry(0.14, 0.25, 0.11, 3, 0.04)), knobMat);
    sliderKnob.position.set(0, SLIDER_BOUNDS.y, 0.22);
    sliderKnob.userData.isSlider = true;
    sliderHardwareGroup.add(sliderKnob);

    // 3 tactile 3D keycaps
    const keycapGeo = track(new RoundedBoxGeometry(0.56, 0.27, 0.085, 3, 0.035));
    const keycaps = {};
    [
        { action: 'previous', x: -1.14, label: '◀ PREV' },
        { action: 'next', x: -0.52, label: 'NEXT ▶' },
        { action: 'play', x: 0.1, label: 'PAUSE ❚❚' }
    ].forEach(({ action, x, label }) => {
        const face = trackCanvasTex(256, 128);
        const baseMat = track(new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.45, roughness: 0.38 }));
        const topMat = track(new THREE.MeshStandardMaterial({ map: face.texture, metalness: 0.2, roughness: 0.45 }));

        const mesh = new THREE.Mesh(keycapGeo, [baseMat, baseMat, baseMat, baseMat, topMat, baseMat]);
        mesh.position.set(x, -1.55, 0.205);
        mesh.userData.action = action;
        slabGroup.add(mesh);

        keycaps[action] = { mesh, face, label: '', disabled: false, hovered: false, pressed: 0 };
        drawKeycapFace(keycaps[action], label, false, false);
    });

    // Bottom-right status readout
    const readoutTarget = trackCanvasTex(460, 120);
    const readoutMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(1.04, 0.27)),
        track(new THREE.MeshBasicMaterial({ map: readoutTarget.texture, transparent: true }))
    );
    readoutMesh.position.set(0.95, -1.55, 0.185);
    slabGroup.add(readoutMesh);

    const interactiveMeshes = [
        sliderHitMesh,
        sliderKnob,
        keycaps.previous.mesh,
        keycaps.next.mesh,
        keycaps.play.mesh
    ];

    return {
        slabGroup,
        dialGroup,
        sliderHardwareGroup,
        sliderLabelMesh,
        sliderKnob,
        sliderFill,
        sliderFillMat,
        knobMat,
        ledActiveMat,
        keycaps,
        interactiveMeshes,
        textures: {
            mode: modeTarget,
            screen: screenTarget,
            sliderLabel: sliderLabelTarget,
            readout: readoutTarget
        },
        dispose: () => disposables.forEach((item) => item.dispose?.())
    };
}