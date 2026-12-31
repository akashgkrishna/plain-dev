/* Big O binary-search state machine shared by the landing console and guide stepper. */

export const FEATURED_SEARCH_VALUES = [1, 3, 5, 7, 9, 11, 13];
export const FEATURED_SEARCH_TARGET = 11;
export const GUIDE_SEARCH_VALUES = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
export const GUIDE_SEARCH_TARGET = 23;

const INPUT_POWERS = [4, 5, 6, 7, 8, 9];
const STEP_INTERVAL_MS = 2200;
const FOUND_HOLD_MS = 2800;
const CURSOR_BLINK_MS = 520;
const ANIMATION_TICK_MS = 100;

export function createBinarySearchSession({
    values,
    initialTarget,
    onChange,
    autoPlay = false,
    loopPlayback = autoPlay,
    animate = true,
    showInputSize = true
}) {
    const prefersReducedMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetIndex = Math.max(0, values.indexOf(initialTarget));
    const target = values[targetIndex];
    const state = {
        low: 0,
        high: values.length - 1,
        mid: -1,
        stepCount: 0,
        isDone: false,
        isPlaying: false,
        autoMode: false,
        manualOverride: false,
        hoverPaused: false,
        resumeAutoAfterHover: false,
        history: [],
        inputPower: 7,
        target,
        stepAnnouncement: null,
        cursorVisible: true,
        message: createReadyMessage(target),
        // Display state lags by one step to show the state DURING the step
        displayLow: 0,
        displayHigh: values.length - 1,
        displayMid: -1,
        displayStep: 0
    };

    let playbackTimer = null;
    let animationTimer = null;
    let lastAnimationTick = performance.now();
    let blinkElapsed = 0;
    let announcement = getReadyAnnouncement();

    function createReadyMessage(currentTarget) {
        return {
            kind: 'ready',
            label: `TARGET ${currentTarget} // READY — PRESS NEXT`,
            detail: `search(${currentTarget}) → press NEXT`
        };
    }

    function getReadyAnnouncement() {
        return 'Press Next step to check the middle item.';
    }

    function snapshotState() {
        return {
            low: state.low,
            high: state.high,
            mid: state.mid,
            stepCount: state.stepCount,
            isDone: state.isDone,
            stepAnnouncement: state.stepAnnouncement,
            message: { ...state.message },
            displayLow: state.displayLow,
            displayHigh: state.displayHigh,
            displayMid: state.displayMid,
            displayStep: state.displayStep
        };
    }

    function restoreState(snapshot) {
        state.low = snapshot.low;
        state.high = snapshot.high;
        state.mid = snapshot.mid;
        state.stepCount = snapshot.stepCount;
        state.isDone = snapshot.isDone;
        state.stepAnnouncement = snapshot.stepAnnouncement;
        state.message = { ...snapshot.message };
        state.displayLow = snapshot.displayLow ?? 0;
        state.displayHigh = snapshot.displayHigh ?? values.length - 1;
        state.displayMid = snapshot.displayMid ?? -1;
        state.displayStep = snapshot.displayStep ?? 0;
    }

    function resetState() {
        state.low = 0;
        state.high = values.length - 1;
        state.mid = -1;
        state.stepCount = 0;
        state.isDone = false;
        state.history = [];
        state.stepAnnouncement = null;
        state.message = createReadyMessage(state.target);
        state.displayLow = 0;
        state.displayHigh = values.length - 1;
        state.displayMid = -1;
        state.displayStep = 0;
    }

    function clearPlaybackTimer() {
        if (playbackTimer !== null) {
            window.clearTimeout(playbackTimer);
            playbackTimer = null;
        }
    }

    function markManual() {
        state.manualOverride = true;
        state.hoverPaused = false;
        state.resumeAutoAfterHover = false;
    }

    function stopPlayback({ manual = true } = {}) {
        clearPlaybackTimer();
        state.isPlaying = false;
        state.autoMode = false;
        if (manual) markManual();
    }

    function notify() {
        onChange?.();
    }

    // Advances one comparison without touching the playback timer.
    function performStep() {
        if (state.isDone || state.low > state.high) return;

        state.history.push(snapshotState());
        const mid = (state.low + state.high) >> 1;
        const middleValue = values[mid];
        const step = state.stepCount + 1;

        // Set display state to show the state DURING this step
        state.displayLow = state.low;
        state.displayHigh = state.high;
        state.displayMid = mid;
        state.displayStep = step;

        if (middleValue === state.target) {
            state.isDone = true;
            state.mid = mid;
            state.low = mid;
            state.high = mid;
            state.stepCount = step;
            const unit = step > 1 ? 'steps' : 'step';
            state.message = {
                kind: 'found',
                label: `TARGET ${state.target} // STEP ${step}: MATCH FOUND ✓`,
                detail: `search(${state.target}) == idx ${mid}`
            };
            state.stepAnnouncement = `Step ${step}: index ${mid} holds ${middleValue}. Found it in ${step} ${unit}!`;
            announcement = state.stepAnnouncement;
        } else if (middleValue < state.target) {
            state.low = mid + 1;
            state.mid = mid;
            state.stepCount = step;
            state.message = {
                kind: 'searching',
                label: `TARGET ${state.target} // STEP ${step}: mid == ${middleValue} → GO RIGHT`,
                detail: `search(${state.target}) → right half`
            };
            state.stepAnnouncement = `Step ${step}: ${middleValue} is less than ${state.target}, so drop the left half.`;
            announcement = state.stepAnnouncement;
        } else {
            state.high = mid - 1;
            state.mid = mid;
            state.stepCount = step;
            state.message = {
                kind: 'searching',
                label: `TARGET ${state.target} // STEP ${step}: mid == ${middleValue} → GO LEFT`,
                detail: `search(${state.target}) → left half`
            };
            state.stepAnnouncement = `Step ${step}: ${middleValue} is more than ${state.target}, so drop the right half.`;
            announcement = state.stepAnnouncement;
        }
    }

    function scheduleNextStep(delay) {
        clearPlaybackTimer();
        if (!state.isPlaying) return;

        playbackTimer = window.setTimeout(() => {
            playbackTimer = null;
            if (!state.isPlaying) return;

            if (state.isDone || state.low > state.high) {
                if (!loopPlayback) {
                    state.isPlaying = false;
                    state.autoMode = false;
                    notify();
                    return;
                }
                resetState();
            }

            performStep();
            if (state.isDone && !loopPlayback) {
                state.isPlaying = false;
                state.autoMode = false;
            }
            notify();
            if (!state.isPlaying) return;

            scheduleNextStep(state.isDone ? FOUND_HOLD_MS : STEP_INTERVAL_MS);
        }, delay);
    }

    function beginManualPlayback() {
        if (state.isDone || state.low > state.high) resetState();
        markManual();
        state.isPlaying = true;
        state.autoMode = false;
        performStep();
        if (state.isDone && !loopPlayback) state.isPlaying = false;
        notify();
        if (state.isPlaying) scheduleNextStep(state.isDone ? FOUND_HOLD_MS : STEP_INTERVAL_MS);
    }

    function next() {
        stopPlayback();
        performStep();
        notify();
    }

    function previous() {
        stopPlayback();
        if (state.history.length === 0) return;

        const snapshot = state.history.pop();
        restoreState(snapshot);
        announcement = state.stepCount === 0
            ? getReadyAnnouncement()
            : `Back to step ${state.stepCount}. ${state.stepAnnouncement}`;
        notify();
    }

    function togglePlay() {
        if (state.isPlaying) {
            stopPlayback();
            notify();
            return;
        }
        beginManualPlayback();
    }

    // Hover/focus pauses to manual mode; leaving resumes auto only if the user did not interact.
    function suspendPlayback() {
        if (!state.isPlaying && !state.autoMode) return;
        state.resumeAutoAfterHover = state.autoMode && !state.manualOverride;
        state.hoverPaused = true;
        clearPlaybackTimer();
        state.isPlaying = false;
        state.autoMode = false;
        notify();
    }

    function resumePlayback() {
        if (!state.hoverPaused) return;
        state.hoverPaused = false;
        if (state.resumeAutoAfterHover && !state.manualOverride) {
            state.resumeAutoAfterHover = false;
            state.isPlaying = true;
            state.autoMode = true;
            scheduleNextStep(state.isDone ? FOUND_HOLD_MS : STEP_INTERVAL_MS);
            notify();
            return;
        }
        notify();
    }

    function enterManual() {
        const wasAuto = state.autoMode || state.isPlaying || state.hoverPaused;
        stopPlayback();
        if (wasAuto) notify();
    }

    function reset() {
        stopPlayback();
        resetState();
        announcement = getReadyAnnouncement();
        notify();
    }

    function setTarget(nextTarget) {
        if (!values.includes(nextTarget) || nextTarget === state.target) return;

        stopPlayback();
        state.target = nextTarget;
        resetState();
        announcement = getReadyAnnouncement();
        notify();
    }

    function setSliderNormalized(normalizedValue) {
        stopPlayback();
        const clampedValue = Math.min(1, Math.max(0, normalizedValue));
        const nextPower = INPUT_POWERS[Math.round(clampedValue * (INPUT_POWERS.length - 1))];
        if (nextPower === state.inputPower) {
            notify();
            return;
        }

        state.inputPower = nextPower;
        announcement = `Input size N set to ${2 ** nextPower}. Maximum binary search steps: ${nextPower}.`;
        notify();
    }

    function tickAnimation() {
        const now = performance.now();
        const delta = Math.max(1, now - lastAnimationTick);
        lastAnimationTick = now;
        const cursorVisible = (blinkElapsed + delta) % (CURSOR_BLINK_MS * 2) < CURSOR_BLINK_MS;
        blinkElapsed = (blinkElapsed + delta) % (CURSOR_BLINK_MS * 2);

        if (cursorVisible !== state.cursorVisible) {
            state.cursorVisible = cursorVisible;
            notify();
        }
    }

    function startAnimationLoop() {
        if (!animate || prefersReducedMotion || animationTimer !== null) return;
        lastAnimationTick = performance.now();
        animationTimer = window.setInterval(tickAnimation, ANIMATION_TICK_MS);
    }

    function getControls() {
        const inputSize = 2 ** state.inputPower;
        const searchTargetIndex = values.indexOf(state.target);

        return {
            previous: { label: 'PREV', disabled: state.history.length === 0 },
            next: { label: 'NEXT', disabled: state.isDone },
            play: {
                label: state.isPlaying ? 'PAUSE' : 'PLAY',
                disabled: false,
                active: state.isPlaying
            },
            slider: showInputSize
                ? {
                    available: true,
                    value: (state.inputPower - INPUT_POWERS[0]) / (INPUT_POWERS.length - 1),
                    steps: INPUT_POWERS.length - 1,
                    caption: 'INPUT SIZE (N)',
                    displayValue: `N = ${inputSize}`,
                    meta: `STEPS: log₂N = ${state.inputPower} max`,
                    ticks: INPUT_POWERS.map((power) => String(2 ** power))
                }
                : { available: false, value: 0, steps: 5, ticks: [] },
            status: {
                label: state.isDone ? 'TEST PASSED ✓' : 'TEST PENDING',
                detail: `assert search(${state.target}) == ${searchTargetIndex}`,
                passed: state.isDone
            }
        };
    }

    function getViewState() {
        const controls = getControls();
        let readout = {
            tone: 'muted',
            main: 'READY',
            detail: `search(${state.target}) → press NEXT`
        };

        if (state.isDone) {
            readout = {
                tone: 'mint',
                main: 'TEST PASSED ✓',
                detail: state.message.detail
            };
        } else if (state.displayMid >= 0) {
            readout = {
                tone: 'yellow',
                main: `CHECKING INDEX ${state.displayMid}`,
                detail: state.message.detail
            };
        }

        return {
            values,
            low: state.displayLow,
            high: state.displayHigh,
            mid: state.displayMid,
            target: state.target,
            stepCount: state.displayStep,
            isDone: state.isDone,
            isPlaying: state.isPlaying,
            autoMode: state.autoMode,
            showInputSize,
            cursorVisible: state.cursorVisible,
            message: { ...state.message },
            readout,
            controls
        };
    }

    const actions = {
        previous,
        next,
        togglePlay,
        reset,
        setTarget,
        setSliderNormalized,
        suspendPlayback,
        resumePlayback,
        enterManual
    };

    if (autoPlay && !prefersReducedMotion) {
        state.autoMode = true;
        state.isPlaying = true;
        performStep();
        scheduleNextStep(state.isDone ? FOUND_HOLD_MS : STEP_INTERVAL_MS);
    }
    startAnimationLoop();

    return {
        actions,
        getViewState,
        getControls,
        getAnnouncement: () => announcement,
        getMessage: () => announcement,
        getTarget: () => state.target,
        dispose: () => {
            stopPlayback({ manual: false });
            if (animationTimer !== null) {
                window.clearInterval(animationTimer);
                animationTimer = null;
            }
        }
    };
}
