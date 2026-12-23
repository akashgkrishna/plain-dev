/* 3D Smoked Acrylic instrument controller: 360° orbit with inertia, raycasting, and session sync. */
import * as THREE from 'three';
import { SLIDER_BOUNDS, buildInstrumentHardware } from './instrument-3d-hardware.js';
import {
    drawDeckStrip,
    drawKeycapFace,
    drawModeBadge,
    drawOLED,
    drawReadout
} from './instrument-3d-textures.js';

const DEFAULT_ROT_X = 0.08;
const DEFAULT_ROT_Y = -0.2;
const MAX_PITCH = 1.25;
const MOBILE_ORBIT_QUERY = '(hover: none), (pointer: coarse), (max-width: 860px)';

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

    const hud = document.createElement('div');
    hud.className = 'instrument-3d__hud';
    hud.innerHTML = `
        <span class="instrument-3d__hint" data-orbit-hint>↻ DRAG TO ROTATE 360°</span>
        <button type="button" class="instrument-3d__lock" data-orbit-lock aria-pressed="false"></button>
        <button type="button" class="instrument-3d__reset" data-orbit-reset hidden>↺ RESET VIEW</button>
    `;
    root.appendChild(hud);

    const orbitHint = hud.querySelector('[data-orbit-hint]');
    const lockOrbitBtn = hud.querySelector('[data-orbit-lock]');
    const resetViewBtn = hud.querySelector('[data-orbit-reset]');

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

    // Scene, camera & 3D hardware assembly
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 440 / 500, 0.1, 40);
    camera.position.set(0, 0.02, 8.1);

    const hw = buildInstrumentHardware(scene, renderer);
    const sliderTrackWidth = SLIDER_BOUNDS.maxX - SLIDER_BOUNDS.minX;

    // Orbit, raycasting & animation state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const dragPlane = new THREE.Plane();
    const dragNormal = new THREE.Vector3();
    const dragOrigin = new THREE.Vector3();
    const dragHit = new THREE.Vector3();
    const frontNormalCheck = new THREE.Vector3();

    const mobileOrbitMq = typeof window.matchMedia === 'function'
        ? window.matchMedia(MOBILE_ORBIT_QUERY)
        : null;

    let latestState = null;
    let latestControls = null;
    let lastAnnouncement = '';
    let activeSpotlight = null;
    let isDraggingSlider = false;
    let isOrbiting = false;
    let isOrbitLocked = false;
    let hasManualLockToggle = false;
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

    const getIdleCursor = () => (isOrbitLocked ? 'default' : 'grab');

    const setOrbitLocked = (locked) => {
        isOrbitLocked = Boolean(locked);
        root.classList.toggle('is-orbit-locked', isOrbitLocked);
        lockOrbitBtn.classList.toggle('is-locked', isOrbitLocked);
        lockOrbitBtn.setAttribute('aria-pressed', String(isOrbitLocked));
        lockOrbitBtn.setAttribute(
            'aria-label',
            isOrbitLocked
                ? 'Unlock 360-degree rotation'
                : 'Lock 360-degree rotation for easier scrolling'
        );
        lockOrbitBtn.textContent = isOrbitLocked ? '🔒 360° LOCKED' : '🔓 360° FREE';

        if (isOrbitLocked) {
            if (isOrbiting && activePointerId !== null) {
                canvas.releasePointerCapture?.(activePointerId);
                activePointerId = null;
            }
            isOrbiting = false;
            velX = 0;
            velY = 0;
        }

        if (!isDraggingSlider && !hoveredSlider && !hoveredAction) {
            canvas.style.cursor = getIdleCursor();
        }
    };

    const onMobileQueryChange = (event) => {
        if (!hasManualLockToggle) setOrbitLocked(event.matches);
    };

    const isFrontFacing = () => {
        frontNormalCheck.set(0, 0, 1).applyQuaternion(hw.slabGroup.quaternion);
        return frontNormalCheck.z > 0.18;
    };

    const setNdcFromEvent = (event) => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        return true;
    };

    const computeSliderNorm = (event) => {
        if (!setNdcFromEvent(event)) return null;
        raycaster.setFromCamera(pointerNdc, camera);
        dragNormal.set(0, 0, 1).transformDirection(hw.slabGroup.matrixWorld).normalize();
        dragOrigin.set(0, SLIDER_BOUNDS.y, SLIDER_BOUNDS.z).applyMatrix4(hw.slabGroup.matrixWorld);
        dragPlane.setFromNormalAndCoplanarPoint(dragNormal, dragOrigin);
        if (!raycaster.ray.intersectPlane(dragPlane, dragHit)) return null;
        hw.slabGroup.worldToLocal(dragHit);
        return Math.min(1, Math.max(0, (dragHit.x - SLIDER_BOUNDS.minX) / sliderTrackWidth));
    };

    const updateResetVisibility = () => {
        const twoPi = Math.PI * 2;
        const normY = ((currentRotY - DEFAULT_ROT_Y) % twoPi + twoPi * 1.5) % twoPi - Math.PI;
        resetViewBtn.hidden = !(Math.abs(normY) > 0.24 || Math.abs(currentRotX - DEFAULT_ROT_X) > 0.22);
    };

    const resetView = () => {
        const twoPi = Math.PI * 2;
        const deltaY = ((DEFAULT_ROT_Y - currentRotY) % twoPi + twoPi * 1.5) % twoPi - Math.PI;
        targetRotY = currentRotY + deltaY;
        targetRotX = DEFAULT_ROT_X;
        velX = 0;
        velY = 0;
        if (prefersReducedMotion) {
            currentRotX = DEFAULT_ROT_X;
            currentRotY = DEFAULT_ROT_Y;
            hw.slabGroup.rotation.set(currentRotX, currentRotY, 0);
            renderer.render(scene, camera);
            updateResetVisibility();
        }
    };

    const clearHoverStates = () => {
        if (hoveredAction && hw.keycaps[hoveredAction]) {
            const prev = hw.keycaps[hoveredAction];
            prev.hovered = false;
            drawKeycapFace(prev, prev.label, prev.disabled, false);
            hoveredAction = null;
        }
        if (hoveredSlider && !isDraggingSlider) {
            hoveredSlider = false;
            hw.knobMat.emissive.setHex(0x000000);
            hw.knobMat.emissiveIntensity = 0;
        }
    };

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
                hw.slabGroup.rotation.set(currentRotX, currentRotY, 0);
                renderer.render(scene, camera);
                updateResetVisibility();
            }
            return;
        }

        if (event.pointerType === 'touch' || !setNdcFromEvent(event)) return;

        let nextAction = null;
        let nextSliderHover = false;

        if (isFrontFacing()) {
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hw.interactiveMeshes, false);
            if (hits.length > 0) {
                const obj = hits[0].object;
                if (obj.userData.isSlider && latestControls?.slider?.available) {
                    nextSliderHover = true;
                } else if (obj.userData.action && !hw.keycaps[obj.userData.action]?.disabled) {
                    nextAction = obj.userData.action;
                }
            }
        }

        if (nextAction !== hoveredAction) {
            if (hoveredAction && hw.keycaps[hoveredAction]) {
                const prev = hw.keycaps[hoveredAction];
                prev.hovered = false;
                drawKeycapFace(prev, prev.label, prev.disabled, false);
            }
            hoveredAction = nextAction;
            if (hoveredAction && hw.keycaps[hoveredAction]) {
                const next = hw.keycaps[hoveredAction];
                next.hovered = true;
                drawKeycapFace(next, next.label, next.disabled, true);
            }
        }

        if (nextSliderHover !== hoveredSlider) {
            hoveredSlider = nextSliderHover;
            hw.knobMat.emissive.setHex(hoveredSlider ? 0x2dd4a0 : 0x000000);
            hw.knobMat.emissiveIntensity = hoveredSlider ? 0.28 : 0;
        }

        canvas.style.cursor = nextSliderHover ? 'ew-resize' : (nextAction ? 'pointer' : getIdleCursor());
    }

    function onCanvasPointerDown(event) {
        if ((event.button !== 0 && event.pointerType === 'mouse') || !setNdcFromEvent(event)) return;

        if (isFrontFacing()) {
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hw.interactiveMeshes, false);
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
                    const cap = hw.keycaps[obj.userData.action];
                    if (!cap || cap.disabled) return;
                    cap.pressed = 1;
                    onAction(obj.userData.action);
                    return;
                }
            }
        }

        if (isOrbitLocked) return;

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
            canvas.style.cursor = hoveredSlider ? 'ew-resize' : getIdleCursor();
        }
        if (isOrbiting && event.pointerId === activePointerId) {
            isOrbiting = false;
            activePointerId = null;
            canvas.releasePointerCapture?.(event.pointerId);
            canvas.style.cursor = getIdleCursor();
        }
    }

    function onCanvasPointerLeave() {
        if (!isOrbiting && !isDraggingSlider) {
            clearHoverStates();
            canvas.style.cursor = getIdleCursor();
        }
    }

    setOrbitLocked(Boolean(mobileOrbitMq?.matches));
    mobileOrbitMq?.addEventListener?.('change', onMobileQueryChange);

    canvas.addEventListener('pointermove', onCanvasPointerMove);
    canvas.addEventListener('pointerdown', onCanvasPointerDown);
    canvas.addEventListener('dblclick', resetView);
    canvas.addEventListener('pointerleave', onCanvasPointerLeave);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
    lockOrbitBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hasManualLockToggle = true;
        setOrbitLocked(!isOrbitLocked);
    });
    resetViewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetView();
    });

    // Resize, visibility & render loop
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

        hw.slabGroup.rotation.x = currentRotX;
        hw.slabGroup.rotation.y = currentRotY;
        hw.slabGroup.position.y = prefersReducedMotion ? 0 : Math.sin(t * 1.1) * 0.028;
        hw.dialGroup.rotation.x += (targetDialRot - hw.dialGroup.rotation.x) * 0.1;

        Object.values(hw.keycaps).forEach((cap) => {
            if (cap.pressed > 0) cap.pressed = Math.max(0, cap.pressed - 0.14);
            cap.mesh.position.z = 0.205 - cap.pressed * 0.032;
        });

        updateResetVisibility();
        renderer.render(scene, camera);
    }

    if (prefersReducedMotion) {
        hw.slabGroup.rotation.set(DEFAULT_ROT_X, DEFAULT_ROT_Y, 0);
        renderer.render(scene, camera);
    } else {
        rafId = requestAnimationFrame(animate);
    }

    function update({ viewState, controls, announcement }) {
        if (!viewState || !controls) return;
        latestState = viewState;
        latestControls = controls;

        drawModeBadge(hw.textures.mode, viewState.autoMode);
        drawOLED(hw.textures.screen, viewState, controls, activeSpotlight);
        drawReadout(hw.textures.readout, viewState.readout);

        const slider = controls.slider;
        hw.sliderHardwareGroup.visible = Boolean(slider.available);
        hw.sliderLabelMesh.position.y = slider.available ? -0.98 : -1.12;
        a11ySlider.disabled = !slider.available;

        drawDeckStrip(hw.textures.sliderLabel, viewState, slider, activeSpotlight);

        if (slider.available) {
            const norm = Math.min(1, Math.max(0, slider.value));
            hw.sliderKnob.position.x = SLIDER_BOUNDS.minX + norm * sliderTrackWidth;

            const fillWidth = Math.max(0.04, norm * sliderTrackWidth);
            hw.sliderFill.scale.x = fillWidth;
            hw.sliderFill.position.x = SLIDER_BOUNDS.minX + fillWidth / 2;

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
            const cap = hw.keycaps[action];
            if (cap.label !== info.text || cap.disabled !== info.disabled) {
                drawKeycapFace(cap, info.text, info.disabled, cap.hovered && !info.disabled);
            }
        });

        hw.ledActiveMat.emissiveIntensity = viewState.isDone ? 2.4 : 1.4;

        if (announcement !== lastAnnouncement) {
            lastAnnouncement = announcement;
            a11yAnnouncement.textContent = announcement ?? '';
        }

        if (prefersReducedMotion) renderer.render(scene, camera);
    }

    function setSpotlight(part) {
        activeSpotlight = part ? (REGION_MAP[part] ?? 'status') : null;
        hw.sliderFillMat.emissiveIntensity = activeSpotlight === 'slider' ? 1.8 : 0.75;
        if (latestState && latestControls) {
            drawOLED(hw.textures.screen, latestState, latestControls, activeSpotlight);
            drawDeckStrip(hw.textures.sliderLabel, latestState, latestControls.slider, activeSpotlight);
            if (prefersReducedMotion) renderer.render(scene, camera);
        }
    }

    function destroy() {
        destroyed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        mobileOrbitMq?.removeEventListener?.('change', onMobileQueryChange);
        canvas.removeEventListener('pointermove', onCanvasPointerMove);
        canvas.removeEventListener('pointerdown', onCanvasPointerDown);
        canvas.removeEventListener('dblclick', resetView);
        canvas.removeEventListener('pointerleave', onCanvasPointerLeave);
        window.removeEventListener('pointerup', onPointerEnd);
        window.removeEventListener('pointercancel', onPointerEnd);

        hw.dispose();
        renderer.dispose();
        root.remove();
        container.classList.remove('instrument-stage--3d');
    }

    return { update, setSpotlight, destroy };
}