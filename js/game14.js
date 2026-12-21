/* =========================================================
   ملف js/game14.js - لعبة بلوك بلاست (8×8 Block Blast)
   شبكة 8×8 + 3 قطع هندسية + تفجير صفوف وأعمدة + نظام كومبو
========================================================= */

const BLOCK_SHAPES = [
    { matrix: [[1]], color: '#38bdf8' },
    { matrix: [[1, 1]], color: '#fbbf24' },
    { matrix: [[1], [1]], color: '#fbbf24' },
    { matrix: [[1, 1, 1]], color: '#10b981' },
    { matrix: [[1], [1], [1]], color: '#10b981' },
    { matrix: [[1, 1, 1, 1]], color: '#ef4444' },
    { matrix: [[1], [1], [1], [1]], color: '#ef4444' },
    { matrix: [[1, 1, 1, 1, 1]], color: '#a855f7' },
    { matrix: [[1], [1], [1], [1], [1]], color: '#a855f7' },
    { matrix: [[1, 1], [1, 1]], color: '#f97316' },
    { matrix: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], color: '#ec4899' },
    { matrix: [[1, 0], [1, 0], [1, 1]], color: '#3b82f6' },
    { matrix: [[0, 1], [0, 1], [1, 1]], color: '#3b82f6' },
    { matrix: [[1, 1], [1, 0], [1, 0]], color: '#06b6d4' },
    { matrix: [[1, 1], [0, 1], [0, 1]], color: '#06b6d4' },
    { matrix: [[1, 1, 1], [0, 1, 0]], color: '#84cc16' },
    { matrix: [[0, 1, 0], [1, 1, 1]], color: '#84cc16' },
    { matrix: [[1, 1, 0], [0, 1, 1]], color: '#f43f5e' },
    { matrix: [[0, 1, 1], [1, 1, 0]], color: '#f43f5e' }
];

let blockBoard = [];
let blockTrayPieces = [null, null, null];
let blockScore = 0;
let blockBest = Number(localStorage.getItem('lametna_block_best') || 0);
let blockComboStreak = 0;
let blockSelectedSlot = -1;
let blockDraggingSlot = -1;
let blockFloatingEl = null;

function blockInit() {
    blockBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
    blockScore = 0;
    blockBest = Number(localStorage.getItem('lametna_block_best') || 0);
    blockComboStreak = 0;
    blockSelectedSlot = -1;
    blockDraggingSlot = -1;

    blockSpawnThreePieces();
    blockUpdateUI();
    blockRenderBoard();
    blockRenderTray();
}

function blockSpawnThreePieces() {
    for (let i = 0; i < 3; i++) {
        const rand = BLOCK_SHAPES[Math.floor(Math.random() * BLOCK_SHAPES.length)];
        blockTrayPieces[i] = {
            matrix: rand.matrix,
            color: rand.color
        };
    }
}

function blockUpdateUI() {
    document.getElementById('blockScore').textContent = blockScore;
    document.getElementById('blockBestScore').textContent = blockBest;
    const comboEl = document.getElementById('blockComboBadge');
    comboEl.textContent = blockComboStreak > 1 ? `🔥 كومبو x${blockComboStreak}` : 'كومبو: x1';
}

function blockRenderBoard(previewCoords = [], previewColor = '') {
    const grid = document.getElementById('blockGrid');
    grid.innerHTML = '';

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const cell = document.createElement('div');
            cell.className = 'block-cell';
            cell.dataset.r = r;
            cell.dataset.c = c;

            const isPreview = previewCoords.some(pt => pt.r === r && pt.c === c);
            if (blockBoard[r][c]) {
                cell.style.background = blockBoard[r][c];
                cell.style.boxShadow = 'inset 0 2px 4px rgba(255,255,255,0.35)';
            } else if (isPreview) {
                cell.style.background = previewColor;
                cell.classList.add('preview-valid');
            }

            cell.onclick = () => {
                if (blockSelectedSlot !== -1 && blockTrayPieces[blockSelectedSlot]) {
                    blockTryPlacePiece(blockSelectedSlot, r, c);
                }
            };

            grid.appendChild(cell);
        }
    }
}
function blockRenderTray() {
    const tray = document.getElementById('blockTray');
    tray.innerHTML = '';

    blockTrayPieces.forEach((piece, idx) => {
        const slot = document.createElement('div');
        slot.className = 'block-piece-slot';
        if (blockSelectedSlot === idx) slot.classList.add('selected-piece');

        if (piece) {
            const rows = piece.matrix.length;
            const cols = piece.matrix[0].length;
            const miniGrid = document.createElement('div');
            miniGrid.className = 'block-mini-grid';
            miniGrid.style.gridTemplateColumns = `repeat(${cols}, 18px)`;

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const mc = document.createElement('div');
                    mc.className = 'block-mini-cell';
                    if (piece.matrix[r][c] === 1) {
                        mc.style.background = piece.color;
                        mc.style.boxShadow = 'inset 0 1px 3px rgba(255,255,255,0.4)';
                    }
                    miniGrid.appendChild(mc);
                }
            }
            slot.appendChild(miniGrid);

            slot.onmousedown = (e) => blockStartDrag(e.clientX, e.clientY, idx);
            slot.ontouchstart = (e) => {
                const t = e.touches[0];
                blockStartDrag(t.clientX, t.clientY, idx);
            };
        }

        tray.appendChild(slot);
    });
}

function blockStartDrag(clientX, clientY, idx) {
    if (!blockTrayPieces[idx]) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('click');

    blockSelectedSlot = idx;
    blockDraggingSlot = idx;
    blockRenderTray();

    if (blockFloatingEl) blockFloatingEl.remove();
    const piece = blockTrayPieces[idx];
    const floatDiv = document.createElement('div');
    floatDiv.className = 'block-floating-drag block-mini-grid';
    floatDiv.style.gridTemplateColumns = `repeat(${piece.matrix[0].length}, 22px)`;

    piece.matrix.forEach(row => {
        row.forEach(val => {
            const c = document.createElement('div');
            c.style.width = '22px';
            c.style.height = '22px';
            c.style.borderRadius = '5px';
            if (val === 1) c.style.background = piece.color;
            floatDiv.appendChild(c);
        });
    });

    document.body.appendChild(floatDiv);
    blockFloatingEl = floatDiv;
    blockMoveDrag(clientX, clientY);
}

function blockMoveDrag(clientX, clientY) {
    if (blockDraggingSlot === -1 || !blockFloatingEl) return;
    blockFloatingEl.style.left = `${clientX}px`;
    blockFloatingEl.style.top = `${clientY}px`;

    const target = blockGetCellAtScreenPos(clientX, clientY);
    const piece = blockTrayPieces[blockDraggingSlot];
    if (target && piece) {
        const startR = target.r - Math.floor(piece.matrix.length / 2);
        const startC = target.c - Math.floor(piece.matrix[0].length / 2);
        if (blockCanPlace(piece.matrix, startR, startC)) {
            const coords = [];
            for (let r = 0; r < piece.matrix.length; r++) {
                for (let c = 0; c < piece.matrix[0].length; c++) {
                    if (piece.matrix[r][c] === 1) {
                        coords.push({ r: startR + r, c: startC + c });
                    }
                }
            }
            blockRenderBoard(coords, piece.color);
            return;
        }
    }
    blockRenderBoard();
}

function blockEndDrag(clientX, clientY) {
    if (blockDraggingSlot === -1) return;
    const idx = blockDraggingSlot;
    blockDraggingSlot = -1;

    if (blockFloatingEl) {
        blockFloatingEl.remove();
        blockFloatingEl = null;
    }

    const target = blockGetCellAtScreenPos(clientX, clientY);
    const piece = blockTrayPieces[idx];
    if (target && piece) {
        const startR = target.r - Math.floor(piece.matrix.length / 2);
        const startC = target.c - Math.floor(piece.matrix[0].length / 2);
        if (blockTryPlacePiece(idx, startR, startC)) {
            return;
        }
    }
    blockRenderBoard();
}


function blockGetCellAtScreenPos(x, y) {
    const grid = document.getElementById('blockGrid');
    if (!grid) return null;
    const rect = grid.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;

    const cellW = rect.width / 8;
    const cellH = rect.height / 8;
    const c = Math.floor((x - rect.left) / cellW);
    const r = Math.floor((y - rect.top) / cellH);
    if (r >= 0 && r < 8 && c >= 0 && c < 8) return { r, c };
    return null;
}
window.addEventListener('mousemove', (e) => blockMoveDrag(e.clientX, e.clientY));
window.addEventListener('mouseup', (e) => blockEndDrag(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
    if (blockDraggingSlot !== -1) {
        e.preventDefault();
        const t = e.touches[0];
        blockMoveDrag(t.clientX, t.clientY);
    }
}, { passive: false });
window.addEventListener('touchend', (e) => {
    if (blockDraggingSlot !== -1) {
        const t = e.changedTouches[0];
        blockEndDrag(t.clientX, t.clientY);
    }
});

function blockCanPlace(matrix, startR, startC) {
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[0].length; c++) {
            if (matrix[r][c] === 1) {
                const nr = startR + r;
                const nc = startC + c;
                if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return false;
                if (blockBoard[nr][nc] !== null) return false;
            }
        }
    }
    return true;
}

function blockTryPlacePiece(slotIdx, startR, startC) {
    const piece = blockTrayPieces[slotIdx];
    if (!piece || !blockCanPlace(piece.matrix, startR, startC)) return false;

    let cellsCount = 0;
    for (let r = 0; r < piece.matrix.length; r++) {
        for (let c = 0; c < piece.matrix[0].length; c++) {
            if (piece.matrix[r][c] === 1) {
                blockBoard[startR + r][startC + c] = piece.color;
                cellsCount++;
            }
        }
    }

    if (typeof playTone === 'function') playTone(420, 'sine', 0.08, 0.14);
    blockScore += cellsCount * 5;
    blockTrayPieces[slotIdx] = null;
    blockSelectedSlot = -1;

    // فحص تفجير الصفوف والأعمدة المكتملة
    blockCheckAndClearLines();

    // إذا انتهت القطع الثلاث، أنزل 3 قطع جديدة
    if (blockTrayPieces.every(p => p === null)) {
        blockSpawnThreePieces();
    }

    if (blockScore > blockBest) {
        blockBest = blockScore;
        localStorage.setItem('lametna_block_best', blockBest);
    }

    blockUpdateUI();
    blockRenderBoard();
    blockRenderTray();

    // فحص نهاية اللعبة (عدم وجود مكان لأي قطعة متبقية)
    if (blockCheckGameOver()) {
        if (typeof playSoundEffect === 'function') playSoundEffect('error');
        setTimeout(() => {
            triggerCelebration('نهاية بلوك بلاست 🟦', [
                { name: 'نقاطك في الجولة', score: blockScore },
                { name: 'أعلى سكور مسجل', score: blockBest }
            ]);
        }, 650);
    }

    return true;
}

function blockCheckAndClearLines() {
    const fullRows = [];
    const fullCols = [];

    for (let r = 0; r < 8; r++) {
        if (blockBoard[r].every(cell => cell !== null)) fullRows.push(r);
    }

    for (let c = 0; c < 8; c++) {
        let colFull = true;
        for (let r = 0; r < 8; r++) {
            if (blockBoard[r][c] === null) {
                colFull = false;
                break;
            }
        }
        if (colFull) fullCols.push(c);
    }

    const totalCleared = fullRows.length + fullCols.length;
    if (totalCleared > 0) {
        blockComboStreak++;
        if (typeof playSoundEffect === 'function') playSoundEffect('success');

        fullRows.forEach(r => {
            for (let c = 0; c < 8; c++) blockBoard[r][c] = null;
        });
        fullCols.forEach(c => {
            for (let r = 0; r < 8; r++) blockBoard[r][c] = null;
        });

        // مضاعفة النقاط حسب عدد الصفوف المفجرة والكومبو المتتالي
        const bonus = totalCleared * 100 * blockComboStreak;
        blockScore += bonus;
    } else {
        blockComboStreak = 0;
    }
}

function blockCheckGameOver() {
    const remaining = blockTrayPieces.filter(p => p !== null);
    if (remaining.length === 0) return false;

    for (const piece of remaining) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (blockCanPlace(piece.matrix, r, c)) {
                    return false;
                }
            }
        }
    }
    return true;
}
