/* Public instrument API: module lifecycle with optional 3D WebGL view and flat-slab fallback. */
import { createInstrumentSlab } from './instrument-slab.js';

export function createInstrument(container, config = {}) {
    const modules = normalizeModules(config.modules);
    if (modules.length === 0) {
        throw new Error('createInstrument requires at least one module.');
    }

    const requestedIndex = modules.findIndex((moduleInfo) => moduleInfo.id === config.initialModuleId);
    const firstLiveIndex = modules.findIndex((moduleInfo) => moduleInfo.status === 'live');
    let activeIndex = requestedIndex >= 0 ? requestedIndex : Math.max(0, firstLiveIndex);
    let activeSession = null;
    let destroyed = false;

    const viewOptions = {
        onAction: handleAction,
        onSliderValue: handleSliderValue,
        ariaLabel: config.ariaLabel ?? 'Interactive study instrument'
    };

    const viewFactory = typeof config.createView === 'function' ? config.createView : createInstrumentSlab;
    let view;
    try {
        view = viewFactory(container, viewOptions);
    } catch {
        view = createInstrumentSlab(container, viewOptions);
    }

    activeSession = createSessionFor(modules[activeIndex]);
    refresh();

    function createSessionFor(moduleInfo) {
        if (!moduleInfo || moduleInfo.status !== 'live' || typeof moduleInfo.createSession !== 'function') {
            return null;
        }
        return moduleInfo.createSession(() => refresh());
    }

    function handleAction(action) {
        if (action.startsWith('module:')) {
            selectModule(Number(action.split(':')[1]));
            return;
        }
        if (!activeSession) return;
        const handler = action === 'play' ? activeSession.actions.togglePlay : activeSession.actions[action];
        handler?.();
    }

    function handleSliderValue(normalizedValue) {
        activeSession?.actions.setSliderNormalized?.(normalizedValue);
    }

    function selectModule(index) {
        if (!Number.isInteger(index) || index < 0 || index >= modules.length || index === activeIndex) return;

        activeSession?.dispose?.();
        activeIndex = index;
        activeSession = createSessionFor(modules[activeIndex]);
        view.setSpotlight(null);
        refresh();
    }

    function setSpotlight(part) {
        if (!part || !activeSession) {
            view.setSpotlight(null);
            return;
        }
        view.setSpotlight(part);
    }

    function refresh() {
        if (destroyed) return;
        const activeModule = modules[activeIndex];
        view.update({
            viewState: activeSession?.getViewState?.() ?? null,
            controls: activeSession?.getControls?.() ?? null,
            announcement: activeSession?.getAnnouncement?.() ?? ''
        });
        config.onUpdate?.(activeSession, activeModule);
    }

    function destroy() {
        destroyed = true;
        activeSession?.dispose?.();
        view.destroy();
    }

    return {
        selectModule: (id) => selectModule(modules.findIndex((moduleInfo) => moduleInfo.id === id)),
        getSession: () => activeSession,
        setSpotlight,
        destroy
    };
}

function normalizeModules(moduleList) {
    if (!Array.isArray(moduleList)) return [];
    return moduleList.map((moduleInfo, index) => ({
        ...moduleInfo,
        id: moduleInfo.id ?? `module-${index + 1}`,
        numberLabel: moduleInfo.numberLabel ?? String(index + 1).padStart(2, '0'),
        status: moduleInfo.status === 'live' ? 'live' : 'coming-soon',
        createSession: moduleInfo.createSession ?? null
    }));
}