const TOL = 30;
let isAdjusting = false;
const trackedWindows = new Set();
const stateCache = new Map();

function near(a, b) {
    return Math.abs(a - b) <= TOL;
}

// Определяем привязку к краям экрана без жёсткой привязки к 50% ширины/высоты
function getTileState(win) {
    if (!win || !win.normalWindow || win.minimized || win.fullScreen) return null;

    const area = workspace.clientArea(KWin.PlacementArea, win);
    if (!area || area.width === 0 || area.height === 0) return null;

    const g = win.frameGeometry;

    // Игнорируем окна на всю ширину экрана и слишком узкие
    if (g.width >= area.width - TOL || g.width < area.width * 0.15) return null;

    const isLeft = near(g.x, area.x);
    const isRight = near(g.x + g.width, area.x + area.width);
    if (!isLeft && !isRight) return null;

    const side = isLeft ? "left" : "right";

    const isFullH = near(g.y, area.y) && near(g.y + g.height, area.y + area.height);
    if (isFullH) return side + "-half";

    // Игнорируем слишком низкие окна
    if (g.height < area.height * 0.15) return null;

    const isTopH = near(g.y, area.y);
    const isBottomH = near(g.y + g.height, area.y + area.height);

    if (isTopH) return side + "-top";
    if (isBottomH) return side + "-bottom";

    return null;
}

function isQuarter(state) {
    return state && (state.endsWith("-top") || state.endsWith("-bottom"));
}

function updateCache(win) {
    const state = getTileState(win);
    if (state) {
        stateCache.set(win, {
            state: state,
            side: state.startsWith("left") ? "left" : "right",
            output: win.output,
            onAllDesktops: win.onAllDesktops,
            desktops: Array.from(win.desktops)
        });
    } else {
        stateCache.delete(win);
    }
}

// Растягиваем окно на всю высоту, сохраняя его текущую ширину и X
function expandToFullHeight(win) {
    const area = workspace.clientArea(KWin.PlacementArea, win);
    if (!area || area.height === 0) return;

    const g = win.frameGeometry;
    isAdjusting = true;
    win.setMaximize(false, false);
    win.frameGeometry = {
        x: g.x,
        y: area.y,
        width: g.width,
        height: area.height
    };
    isAdjusting = false;

    updateCache(win);
}

// Сжимаем окно в свободную вертикальную область, сохраняя его текущую ширину и X
function compressToRemainingHeight(peerWin, triggerWin, triggerState) {
    const area = workspace.clientArea(KWin.PlacementArea, peerWin);
    if (!area || area.height === 0) return;

    const pg = peerWin.frameGeometry;
    const tg = triggerWin.frameGeometry;

    let y = area.y;
    let h = Math.floor(area.height / 2);

    if (triggerState.endsWith("-top")) {
        y = tg.y + tg.height;
        h = (area.y + area.height) - y;
    } else if (triggerState.endsWith("-bottom")) {
        y = area.y;
        h = tg.y - area.y;
    }

    // Защита от некорректной высоты
    if (h < area.height * 0.15) return;

    isAdjusting = true;
    peerWin.setMaximize(false, false);
    peerWin.frameGeometry = {
        x: pg.x,
        y: y,
        width: pg.width,
        height: h
    };
    isAdjusting = false;

    updateCache(peerWin);
}

function sameContextFromCache(ctx, otherWin) {
    if (ctx.output !== otherWin.output) return false;
    if (ctx.onAllDesktops || otherWin.onAllDesktops) return true;
    const otherDesktops = Array.from(otherWin.desktops);
    return ctx.desktops.some(d => otherDesktops.includes(d));
}

function handleQuarterPlaced(triggerWin, state) {
    const ctx = stateCache.get(triggerWin);
    if (!ctx) return;

    const halfState = ctx.side + "-half";
    const peers = workspace.windowList().filter(w =>
        w !== triggerWin && w.normalWindow && !w.minimized && sameContextFromCache(ctx, w)
    );

    for (const peer of peers) {
        if (getTileState(peer) === halfState) {
            compressToRemainingHeight(peer, triggerWin, state);
            break;
        }
    }
}

function expandRemainingInSide(ctx, excludedWin) {
    if (!ctx || !isQuarter(ctx.state)) return;

    const side = ctx.side;
    const peers = workspace.windowList().filter(w =>
        w !== excludedWin && w.normalWindow && !w.minimized && sameContextFromCache(ctx, w)
    );

    const sideTiles = peers.filter(w => {
        const st = getTileState(w);
        return st === side + "-top" || st === side + "-bottom";
    });

    if (sideTiles.length === 1) {
        expandToFullHeight(sideTiles[0]);
    }
}

function onWindowGeometryChanged(win) {
    if (isAdjusting) return;

    const prevCtx = stateCache.get(win);
    updateCache(win);
    const newCtx = stateCache.get(win);

    // Если окно раньше было в четверти, а теперь ушло из этой колонки — расширяем оставшееся
    if (prevCtx && isQuarter(prevCtx.state)) {
        const leftColumn = !newCtx ||
            newCtx.side !== prevCtx.side ||
            newCtx.output !== prevCtx.output ||
            !isQuarter(newCtx.state);

        if (leftColumn) {
            expandRemainingInSide(prevCtx, win);
        }
    }

    // Если окно теперь в четверти — сжимаем фоновое окно в этой колонке
    if (newCtx && isQuarter(newCtx.state)) {
        handleQuarterPlaced(win, newCtx.state);
    }
}

function registerWindow(win) {
    if (!win || !win.normalWindow || trackedWindows.has(win)) return;
    trackedWindows.add(win);

    win.interactiveMoveResizeFinished.connect(() => onWindowGeometryChanged(win));
    win.frameGeometryChanged.connect(() => {
        if (!win.move && !win.resize) {
            onWindowGeometryChanged(win);
        }
    });

    win.minimizedChanged.connect(() => {
        if (win.minimized) {
            const ctx = stateCache.get(win);
            expandRemainingInSide(ctx, win);
        } else {
            onWindowGeometryChanged(win);
        }
    });

    win.closed.connect(() => {
        const ctx = stateCache.get(win);
        expandRemainingInSide(ctx, win);
        trackedWindows.delete(win);
        stateCache.delete(win);
    });

    onWindowGeometryChanged(win);
}

workspace.windowList().forEach(registerWindow);
workspace.windowAdded.connect(registerWindow);
