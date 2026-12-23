/* 2D Canvas texture generators for the 3D Smoked Acrylic instrument (OLED, keycaps, deck, rear plate). */
import * as THREE from 'three';

export function createCanvasTexture(width, height, { anisotropy = 1 } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    if (anisotropy > 1) texture.anisotropy = anisotropy;
    return { canvas, ctx, texture, lastKey: '' };
}

export function drawModeBadge(target, isAuto) {
    const key = isAuto ? 'auto' : 'manual';
    if (key === target.lastKey) return;
    target.lastKey = key;

    const { ctx, canvas, texture } = target;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    drawRoundedRect(ctx, 4, 4, w - 8, h - 8, 16);
    ctx.fillStyle = '#0e121a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = isAuto ? 'rgba(45, 212, 160, 0.55)' : 'rgba(245, 196, 61, 0.5)';
    ctx.stroke();

    const accent = isAuto ? '#2DD4A0' : '#F5C43D';
    ctx.beginPath();
    ctx.arc(46, h / 2, 7, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.font = '600 26px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(isAuto ? 'AUTO' : 'MANUAL', 70, h / 2 + 1);

    texture.needsUpdate = true;
}

export function drawDeckStrip(target, viewState, slider, activeSpotlight) {
    const itemCount = viewState.values.length;
    const maxSteps = Math.ceil(Math.log2(Math.max(2, itemCount)));
    const key = slider.available
        ? `slider|${slider.caption}|${slider.displayValue}|${slider.meta}|${activeSpotlight === 'slider'}`
        : `fixed|${itemCount}|${viewState.target}|${viewState.stepCount}`;
    if (key === target.lastKey) return;
    target.lastKey = key;

    const { ctx, canvas, texture } = target;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.textBaseline = 'middle';

    if (slider.available) {
        if (activeSpotlight === 'slider') {
            drawRoundedRect(ctx, 2, 10, w - 4, h - 20, 12);
            ctx.fillStyle = 'rgba(45, 212, 160, 0.09)';
            ctx.fill();
        }

        ctx.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = '#8B95A7';
        ctx.textAlign = 'left';
        ctx.fillText(slider.caption || 'INPUT SIZE (N)', 8, h / 2);

        ctx.font = '600 28px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = '#F2F4F8';
        ctx.textAlign = 'center';
        ctx.fillText(slider.displayValue || '', w / 2, h / 2);

        ctx.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = '#8B95A7';
        ctx.textAlign = 'right';
        ctx.fillText(slider.meta || '', w - 8, h / 2);
    } else {
        drawRoundedRect(ctx, 4, 12, w - 8, h - 24, 14);
        ctx.fillStyle = 'rgba(11, 14, 20, 0.85)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#252c3a';
        ctx.stroke();

        ctx.font = '500 25px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = '#8B95A7';
        ctx.textAlign = 'left';
        ctx.fillText(`SORTED LIST (${itemCount} ITEMS)`, 28, h / 2 + 1);

        ctx.font = '600 25px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = '#2DD4A0';
        ctx.textAlign = 'center';
        ctx.fillText(`STEP ${viewState.stepCount} / ${maxSteps}`, w * 0.56, h / 2 + 1);

        ctx.font = '500 25px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = '#F5C43D';
        ctx.textAlign = 'right';
        ctx.fillText(`FIND ${viewState.target}`, w - 28, h / 2 + 1);
    }

    texture.needsUpdate = true;
}

export function drawReadout(target, readout) {
    const key = `${readout.tone}|${readout.main}|${readout.detail}`;
    if (key === target.lastKey) return;
    target.lastKey = key;

    const { ctx, canvas, texture } = target;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const toneColor = readout.tone === 'mint'
        ? '#2DD4A0'
        : readout.tone === 'yellow'
            ? '#F5C43D'
            : '#8D97A8';

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = '600 34px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = toneColor;
    ctx.fillText(readout.main, w - 6, 38);

    ctx.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = '#737E92';
    ctx.fillText(readout.detail, w - 6, 86);

    texture.needsUpdate = true;
}

export function drawKeycapFace(cap, label, disabled, hovered) {
    cap.label = label;
    cap.disabled = disabled;

    const { ctx, canvas, texture } = cap.face;
    const w = canvas.width;
    const h = canvas.height;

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

    texture.needsUpdate = true;
}

export function drawOLED(target, viewState, controls, activeSpotlight) {
    const { ctx, canvas, texture } = target;
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#090C11';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);

    const pad = 42;

    // Header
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

    // Complexity curve graph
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

    texture.needsUpdate = true;
}

export function drawBackSpecPlate(target) {
    const { ctx, canvas, texture } = target;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#0c1018';
    ctx.fillRect(0, 0, w, h);

    drawRoundedRect(ctx, 14, 14, w - 28, h - 28, 18);
    ctx.strokeStyle = '#242c3c';
    ctx.lineWidth = 3;
    ctx.stroke();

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

    texture.needsUpdate = true;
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