/* Interactive Node Mesh Background — pure Canvas, zero dependencies. */
(() => {
    const canvas = document.getElementById('node-mesh-bg');
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');

    // Configuration
    const NODE_COUNT = 85;
    const CONNECT_DIST = 165;
    const MOBILE_BREAKPOINT = 768;
    const MOBILE_NODE_COUNT = 36;
    const MOBILE_CONNECT_DIST = 120;
    const FOCAL_RADIUS = 220;
    let nodeCount = NODE_COUNT;
    let connectDist = CONNECT_DIST;
    const LERP_FACTOR = 0.07;
    const IDLE_TIMEOUT = 1500;

    // Colors
    const BASE_NODE = 'rgba(170, 182, 204, 0.35)';
    const BASE_LINE = 'rgba(150, 165, 190, 0.16)';
    const GLOW_NODE = 'rgba(45, 212, 160, 0.65)';
    const GLOW_LINE = 'rgba(45, 212, 160, 0.45)';
    const FOCAL_LINE = 'rgba(45, 212, 160, 0.35)';

    // Ambient orbs (drawn UNDER the mesh)
    const ambientOrbs = [
        { color: 'rgba(45, 212, 160, 0.14)', radius: 380, phase: Math.random() * Math.PI * 2, speed: 0.00008, rx: 0.28, ry: 0.22 },
        { color: 'rgba(91, 164, 255, 0.10)', radius: 420, phase: Math.random() * Math.PI * 2, speed: 0.0001, rx: 0.32, ry: 0.26 },
        { color: 'rgba(245, 196, 61, 0.07)', radius: 340, phase: Math.random() * Math.PI * 2, speed: 0.00006, rx: 0.24, ry: 0.18 }
    ];

    // Viewport & DPR
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Nodes
    const nodes = [];

    // Focal point (smoothed)
    let fx = 0;
    let fy = 0;
    // Target for focal point
    let tx = 0;
    let ty = 0;

    // Idle drift (auto figure-8)
    let lastMoveTime = 0;
    let isIdle = false;
    let driftPhase = 0;

    // Animation handle
    let rafId = null;

    // Initialize nodes
    function initNodes() {
        nodes.length = 0;
        for (let i = 0; i < nodeCount; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.04,
                vy: (Math.random() - 0.5) * 0.04,
                baseR: 1.5 + Math.random() * 0.7
            });
        }
    }

    // Resize handler
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const isMobile = width <= MOBILE_BREAKPOINT;
        nodeCount = isMobile ? MOBILE_NODE_COUNT : NODE_COUNT;
        connectDist = isMobile ? MOBILE_CONNECT_DIST : CONNECT_DIST;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        initNodes();

        // Initialize focal point to center
        fx = tx = width * 0.5;
        fy = ty = height * 0.5;
    }

    // Update node positions
    function updateNodes(dt) {
        for (const n of nodes) {
            n.x += n.vx * dt;
            n.y += n.vy * dt;

            // Wrap with bounce at edges
            if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); }
            else if (n.x > width) { n.x = width; n.vx = -Math.abs(n.vx); }
            if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); }
            else if (n.y > height) { n.y = height; n.vy = -Math.abs(n.vy); }
        }
    }

    // Update ambient orbs
    function updateAmbientOrbs(dt) {
        for (const orb of ambientOrbs) {
            orb.phase += orb.speed * dt;
        }
    }

    // Update focal point target
    function updateFocalTarget(dt) {
        const now = performance.now();

        // Check if idle
        if (now - lastMoveTime > IDLE_TIMEOUT) {
            if (!isIdle) {
                isIdle = true;
                driftPhase = Math.random() * Math.PI * 2;
            }
            // Lissajous / figure-8 drift
            driftPhase += dt * 0.00018;
            const cx = width * 0.5;
            const cy = height * 0.5;
            const rx = width * 0.38;
            const ry = height * 0.32;
            tx = cx + Math.sin(driftPhase) * rx;
            ty = cy + Math.sin(driftPhase * 2) * ry;
        }

        // Lerp focal point toward target
        fx += (tx - fx) * LERP_FACTOR;
        fy += (ty - fy) * LERP_FACTOR;
    }

    // Draw ambient orbs (under the mesh)
    function drawAmbientOrbs() {
        const cx = width * 0.5;
        const cy = height * 0.5;

        for (const orb of ambientOrbs) {
            const x = cx + Math.sin(orb.phase) * width * orb.rx;
            const y = cy + Math.cos(orb.phase * 1.3) * height * orb.ry;
            const r = Math.min(width, height) * 0.5 * (orb.radius / Math.max(width, height));
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
            gradient.addColorStop(0, orb.color);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
    }

    // Draw focal orb (follows mouse/idle)
    function drawFocalOrb() {
        const r = Math.min(width, height) * 0.35;
        const gradient = ctx.createRadialGradient(fx, fy, 0, fx, fy, r);
        gradient.addColorStop(0, 'rgba(45, 212, 160, 0.14)');
        gradient.addColorStop(0.5, 'rgba(45, 212, 160, 0.06)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }

    // Draw a single frame
    function draw() {
        ctx.clearRect(0, 0, width, height);

        // Draw ambient orbs FIRST (under everything)
        drawAmbientOrbs();

        // Draw focal orb (under mesh, over ambient)
        drawFocalOrb();

        // Draw connections between nodes
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);
                if (dist < connectDist) {
                    const da = Math.hypot(a.x - fx, a.y - fy);
                    const db = Math.hypot(b.x - fx, b.y - fy);
                    const nearFocal = da < FOCAL_RADIUS || db < FOCAL_RADIUS;
                    const opacity = nearFocal
                        ? 0.45 * (1 - dist / connectDist)
                        : 0.16 * (1 - dist / connectDist);
                    ctx.strokeStyle = nearFocal ? GLOW_LINE : BASE_LINE;
                    ctx.globalAlpha = opacity;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            }
        }

        // Draw connections from focal point to nearby nodes
        for (const n of nodes) {
            const d = Math.hypot(n.x - fx, n.y - fy);
            if (d < FOCAL_RADIUS) {
                const opacity = 0.35 * (1 - d / FOCAL_RADIUS);
                ctx.strokeStyle = FOCAL_LINE;
                ctx.globalAlpha = opacity;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(fx, fy);
                ctx.lineTo(n.x, n.y);
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
        }

        // Draw nodes
        for (const n of nodes) {
            const d = Math.hypot(n.x - fx, n.y - fy);
            const nearFocal = d < FOCAL_RADIUS;
            const r = n.baseR * (nearFocal ? 1.4 : 1);
            ctx.fillStyle = nearFocal ? GLOW_NODE : BASE_NODE;
            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Animation loop
    let lastTime = 0;
    function loop(time) {
        if (document.hidden) {
            rafId = requestAnimationFrame(loop);
            return;
        }
        const dt = time - lastTime;
        lastTime = time;

        updateNodes(dt);
        updateAmbientOrbs(dt);
        updateFocalTarget(dt);
        draw();

        rafId = requestAnimationFrame(loop);
    }

    // Mouse move handler
    function onPointerMove(e) {
        tx = e.clientX;
        ty = e.clientY;
        lastMoveTime = performance.now();
        isIdle = false;
    }

    // Touch move handler
    function onTouchMove(e) {
        if (e.touches.length > 0) {
            const t = e.touches[0];
            tx = t.clientX;
            ty = t.clientY;
            lastMoveTime = performance.now();
            isIdle = false;
        }
    }

    // Visibility change
    function onVisibilityChange() {
        if (document.hidden) {
            cancelAnimationFrame(rafId);
            rafId = null;
        } else {
            lastTime = performance.now();
            rafId = requestAnimationFrame(loop);
        }
    }

    // Prefers reduced motion change
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    function onReducedMotionChange() {
        if (mediaQuery.matches) {
            cancelAnimationFrame(rafId);
            rafId = null;
            // Draw a single static frame
            updateNodes(0);
            updateAmbientOrbs(0);
            updateFocalTarget(0);
            draw();
        } else if (!rafId) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(loop);
        }
    }

    // Init
    function init() {
        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        document.addEventListener('visibilitychange', onVisibilityChange);
        mediaQuery.addEventListener('change', onReducedMotionChange);

        if (prefersReduced) {
            // Draw static frame only
            updateNodes(0);
            updateAmbientOrbs(0);
            updateFocalTarget(0);
            draw();
        } else {
            lastTime = performance.now();
            rafId = requestAnimationFrame(loop);
        }
    }

    // Cleanup
    function destroy() {
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('touchmove', onTouchMove);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        mediaQuery.removeEventListener('change', onReducedMotionChange);
        cancelAnimationFrame(rafId);
    }

    // Expose for potential external control
    window.__nodeMeshBg = { destroy };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();