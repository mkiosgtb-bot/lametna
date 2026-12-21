/* =========================================================
   ملف js/games-group2.js
   2. الهوكي الهوائي
   3. تحدي الإكس أو XO
   4. السلم والتعبان
   5. تقطيع الفواكه
   8. ذاكرة الألوان
========================================================= */

/* =========================================================
   2. لعبة الهوكي الهوائي (Air Hockey)
========================================================= */
let hockeyMode = 'ai';
let hockeyTotalRounds = 3;
let hockeyCurrentRound = 1;
let hockeyWins1 = 0;
let hockeyWins2 = 0;
let hockeyGoals1 = 0;
let hockeyGoals2 = 0;
let hockeyAnimId = null;
let hockeyPlayer1Name = 'لاعب 1';
let hockeyPlayer2Name = 'الكمبيوتر';

function hockeySelectMode(mode, btn) {
    playSoundEffect('click');
    hockeyMode = mode;
    btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const p2Input = document.getElementById('hockeyName2');
    if (p2Input) {
        if (mode === 'pvp') p2Input.classList.remove('hidden');
        else p2Input.classList.add('hidden');
    }
}

function hockeySelectRounds(num, btn) {
    playSoundEffect('click');
    hockeyTotalRounds = num;
    btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function hockeyStopLoop() {
    if (hockeyAnimId) {
        cancelAnimationFrame(hockeyAnimId);
        hockeyAnimId = null;
    }
}

function hockeyStartGame() {
    playSoundEffect('click');
    hockeyCurrentRound = 1;
    hockeyWins1 = 0;
    hockeyWins2 = 0;
    hockeyGoals1 = 0;
    hockeyGoals2 = 0;

    const n1 = document.getElementById('hockeyName1');
    const n2 = document.getElementById('hockeyName2');
    hockeyPlayer1Name = (n1 && n1.value.trim()) ? n1.value.trim() : 'لاعب 1';
    hockeyPlayer2Name = hockeyMode === 'ai'
        ? 'الكمبيوتر'
        : ((n2 && n2.value.trim()) ? n2.value.trim() : 'لاعب 2');

    document.getElementById('hockeySetup').classList.add('hidden');
    document.getElementById('hockeyPlay').classList.remove('hidden');

    const d1 = document.getElementById('hockeyDisplayP1');
    const d2 = document.getElementById('hockeyDisplayP2') || document.getElementById('hockeyP2Label');
    if (d1) d1.textContent = hockeyPlayer1Name;
    if (d2) d2.textContent = hockeyPlayer2Name;

    hockeyUpdateScoreUI();
    hockeyRunCanvas();
}

function hockeyUpdateScoreUI() {
    document.getElementById('hockeyGoals1').textContent = hockeyGoals1;
    document.getElementById('hockeyGoals2').textContent = hockeyGoals2;
    document.getElementById('hockeyWins1').textContent = hockeyWins1;
    document.getElementById('hockeyWins2').textContent = hockeyWins2;
    document.getElementById('hockeyCurrentRound').textContent = hockeyCurrentRound;
    document.getElementById('hockeyTotalRounds').textContent = hockeyTotalRounds;
}

function hockeyRunCanvas() {
    hockeyStopLoop();
    const canvas = document.getElementById('hockeyCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const goalW = 130;

    const p1 = { x: W / 2, y: H - 65, r: 26, color: '#38bdf8' };
    const p2 = { x: W / 2, y: 65, r: 26, color: '#fb7185' };
    const puck = { x: W / 2, y: H / 2, r: 15, vx: 0, vy: 0 };

    function resetPuck(dir = 1) {
        puck.x = W / 2;
        puck.y = H / 2;
        puck.vx = (Math.random() - 0.5) * 5;
        puck.vy = 4.5 * dir;
    }
    resetPuck(1);

    function handleMove(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = (clientX - rect.left) * (W / rect.width);
        const y = (clientY - rect.top) * (H / rect.height);

        if (hockeyMode === 'ai') {
            p1.x = Math.max(p1.r, Math.min(W - p1.r, x));
            p1.y = Math.max(H / 2 + p1.r, Math.min(H - p1.r, y));
        } else {
            if (y > H / 2) {
                p1.x = Math.max(p1.r, Math.min(W - p1.r, x));
                p1.y = Math.max(H / 2 + p1.r, Math.min(H - p1.r, y));
            } else {
                p2.x = Math.max(p2.r, Math.min(W - p2.r, x));
                p2.y = Math.max(p2.r, Math.min(H / 2 - p2.r, y));
            }
        }
    }

    canvas.onmousemove = (e) => handleMove(e.clientX, e.clientY);
    canvas.ontouchmove = (e) => {
        e.preventDefault();
        for (let i = 0; i < e.touches.length; i++) {
            handleMove(e.touches[i].clientX, e.touches[i].clientY);
        }
    };

    function collidePaddle(pad) {
        const dx = puck.x - pad.x;
        const dy = puck.y - pad.y;
        const dist = Math.hypot(dx, dy);
        if (dist < puck.r + pad.r) {
            playTone(300, 'triangle', 0.08, 0.15);
            const angle = Math.atan2(dy, dx);
            const speed = Math.min(12, Math.hypot(puck.vx, puck.vy) + 1.2);
            puck.vx = Math.cos(angle) * speed;
            puck.vy = Math.sin(angle) * speed;
            puck.x = pad.x + Math.cos(angle) * (puck.r + pad.r + 2);
            puck.y = pad.y + Math.sin(angle) * (puck.r + pad.r + 2);
        }
    }

    function checkGoalWin() {
        if (hockeyGoals1 >= 3 || hockeyGoals2 >= 3) {
            if (hockeyGoals1 >= 3) hockeyWins1++;
            else hockeyWins2++;

            hockeyGoals1 = 0;
            hockeyGoals2 = 0;
            hockeyCurrentRound++;
            hockeyUpdateScoreUI();

            const neededToWin = Math.ceil(hockeyTotalRounds / 2);
            if (hockeyWins1 >= neededToWin || hockeyWins2 >= neededToWin || hockeyCurrentRound > hockeyTotalRounds) {
                hockeyStopLoop();
                const standings = [
                    { name: hockeyPlayer1Name, score: hockeyWins1 },
                    { name: hockeyPlayer2Name, score: hockeyWins2 }
                ].sort((a, b) => b.score - a.score);
                triggerCelebration(standings[0].name, standings);
                return true;
            }
        }
        return false;
    }

    function loop() {
        ctx.clearRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, H / 2);
        ctx.lineTo(W, H / 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(W / 2, H / 2, 55, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.fillRect((W - goalW) / 2, H - 6, goalW, 6);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect((W - goalW) / 2, 0, goalW, 6);

        if (hockeyMode === 'ai') {
            const targetX = puck.y < H / 2 ? puck.x : W / 2;
            p2.x += (targetX - p2.x) * 0.08;
            p2.x = Math.max(p2.r, Math.min(W - p2.r, p2.x));
        }

        puck.x += puck.vx;
        puck.y += puck.vy;
        puck.vx *= 0.995;
        puck.vy *= 0.995;

        if (puck.x - puck.r < 0) { puck.x = puck.r; puck.vx *= -1; }
        if (puck.x + puck.r > W) { puck.x = W - puck.r; puck.vx *= -1; }

        const inGoalX = puck.x > (W - goalW) / 2 && puck.x < (W + goalW) / 2;
        if (puck.y - puck.r < 0) {
            if (inGoalX) {
                playSoundEffect('success');
                hockeyGoals1++;
                hockeyUpdateScoreUI();
                if (checkGoalWin()) return;
                resetPuck(1);
            } else {
                puck.y = puck.r;
                puck.vy *= -1;
            }
        } else if (puck.y + puck.r > H) {
            if (inGoalX) {
                playSoundEffect('error');
                hockeyGoals2++;
                hockeyUpdateScoreUI();
                if (checkGoalWin()) return;
                resetPuck(-1);
            } else {
                puck.y = H - puck.r;
                puck.vy *= -1;
            }
        }

        collidePaddle(p1);
        collidePaddle(p2);

        [p1, p2].forEach(pad => {
            ctx.beginPath();
            ctx.arc(pad.x, pad.y, pad.r, 0, Math.PI * 2);
            ctx.fillStyle = pad.color;
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
        });

        ctx.beginPath();
        ctx.arc(puck.x, puck.y, puck.r, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();

        hockeyAnimId = requestAnimationFrame(loop);
    }

    loop();
}
/* =========================================================
   3. لعبة تحدي الإكس أو (XO)
========================================================= */
let xoMode = 'ai';
let xoTotalRounds = 3;
let xoCurrentRound = 1;
let xoWinsX = 0;
let xoWinsO = 0;
let xoCells = Array(9).fill('');
let xoTurn = 'X';
let xoLocked = false;
let xoPlayerXName = 'لاعب X';
let xoPlayerOName = 'الكمبيوتر';

const XO_WIN_LINES = [
    new Array(0, 1, 2),
    new Array(3, 4, 5),
    new Array(6, 7, 8),
    new Array(0, 3, 6),
    new Array(1, 4, 7),
    new Array(2, 5, 8),
    new Array(0, 4, 8),
    new Array(2, 4, 6)
];


function xoSelectMode(mode, btn) {
    playSoundEffect('click');
    xoMode = mode;
    btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const oInput = document.getElementById('xoNameO');
    if (oInput) {
        if (mode === 'pvp') oInput.classList.remove('hidden');
        else oInput.classList.add('hidden');
    }
}

function xoSelectRounds(num, btn) {
    playSoundEffect('click');
    xoTotalRounds = num;
    btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function xoStartGame() {
    playSoundEffect('click');
    xoCurrentRound = 1;
    xoWinsX = 0;
    xoWinsO = 0;

    const nx = document.getElementById('xoNameX');
    const no = document.getElementById('xoNameO');
    xoPlayerXName = (nx && nx.value.trim()) ? nx.value.trim() : 'لاعب X';
    xoPlayerOName = xoMode === 'ai'
        ? 'الكمبيوتر'
        : ((no && no.value.trim()) ? no.value.trim() : 'لاعب O');

    document.getElementById('xoSetup').classList.add('hidden');
    document.getElementById('xoPlay').classList.remove('hidden');

    const dx = document.getElementById('xoDisplayX');
    const d_o = document.getElementById('xoDisplayO') || document.getElementById('xoOLabel');
    if (dx) dx.textContent = xoPlayerXName;
    if (d_o) d_o.textContent = xoPlayerOName;

    xoResetBoard();
}

function xoResetBoard() {
    xoCells = Array(9).fill('');
    xoTurn = 'X';
    xoLocked = false;
    document.getElementById('xoWinsX').textContent = xoWinsX;
    document.getElementById('xoWinsO').textContent = xoWinsO;
    document.getElementById('xoCurrentRound').textContent = xoCurrentRound;
    document.getElementById('xoTotalRounds').textContent = xoTotalRounds;
    document.getElementById('xoStatusText').textContent = `دور ${xoPlayerXName} (X)`;
    xoRenderBoard();
}

function xoRenderBoard() {
    const board = document.getElementById('xoBoard');
    board.innerHTML = '';
    xoCells.forEach((val, idx) => {
        const cell = document.createElement('div');
        cell.className = `xo-cell ${val.toLowerCase()}`;
        cell.textContent = val;
        cell.onclick = () => xoHandleClick(idx);
        board.appendChild(cell);
    });
}

function xoHandleClick(idx) {
    if (xoLocked || xoCells[idx] !== '') return;
    playSoundEffect('click');
    xoCells[idx] = xoTurn;
    xoRenderBoard();

    if (xoCheckRoundEnd()) return;

    xoTurn = xoTurn === 'X' ? 'O' : 'X';
    const nextName = xoTurn === 'X' ? xoPlayerXName : xoPlayerOName;
    document.getElementById('xoStatusText').textContent = `دور ${nextName} (${xoTurn})`;

    if (xoMode === 'ai' && xoTurn === 'O') {
        xoLocked = true;
        setTimeout(() => {
            const bestIdx = xoGetBestAIMove();
            if (bestIdx !== undefined && bestIdx !== null) {
                xoCells[bestIdx] = 'O';
                playSoundEffect('click');
                xoRenderBoard();
            }
            xoLocked = false;
            if (!xoCheckRoundEnd()) {
                xoTurn = 'X';
                document.getElementById('xoStatusText').textContent = `دور ${xoPlayerXName} (X)`;
            }
        }, 380);
    }
}

function xoGetBestAIMove() {
    for (const mark of ['O', 'X']) {
        for (const [a, b, c] of XO_WIN_LINES) {
            const line = [xoCells[a], xoCells[b], xoCells[c]];
            if (line.filter(v => v === mark).length === 2 && line.includes('')) {
                return [a, b, c][line.indexOf('')];
            }
        }
    }
    if (xoCells[4] === '') return 4;
    const empty = xoCells.map((v, i) => v === '' ? i : null).filter(v => v !== null);
    return empty[Math.floor(Math.random() * empty.length)];
}

function xoCheckRoundEnd() {
    let winner = null;
    for (const [a, b, c] of XO_WIN_LINES) {
        if (xoCells[a] && xoCells[a] === xoCells[b] && xoCells[a] === xoCells[c]) {
            winner = xoCells[a];
            break;
        }
    }

    if (winner || !xoCells.includes('')) {
        xoLocked = true;
        if (winner === 'X') {
            xoWinsX++;
            playSoundEffect('success');
            document.getElementById('xoStatusText').textContent = `فاز ${xoPlayerXName} بالجولة! 🎉`;
        } else if (winner === 'O') {
            xoWinsO++;
            playSoundEffect('error');
            document.getElementById('xoStatusText').textContent = `فاز ${xoPlayerOName} بالجولة! 🔥`;
        } else {
            document.getElementById('xoStatusText').textContent = 'تعادل في الجولة! 🤝';
        }

        document.getElementById('xoWinsX').textContent = xoWinsX;
        document.getElementById('xoWinsO').textContent = xoWinsO;

        setTimeout(() => {
            xoCurrentRound++;
            const needed = Math.ceil(xoTotalRounds / 2);
            if (xoWinsX >= needed || xoWinsO >= needed || xoCurrentRound > xoTotalRounds) {
                const standings = [
                    { name: xoPlayerXName, score: xoWinsX },
                    { name: xoPlayerOName, score: xoWinsO }
                ].sort((a, b) => b.score - a.score);
                triggerCelebration(standings[0].name, standings);
            } else {
                xoResetBoard();
            }
        }, 1000);
        return true;
    }
    return false;
}

/* =========================================================
   4. لعبة السلم والتعبان (Snakes & Ladders)
========================================================= */
let snakePlayerCount = 2;
let snakePlayers = [];
let snakeTurn = 0;
let snakeIsMoving = false;

const SNAKE_LADDERS = {
    4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92
};
const SNAKE_BITES = {
    27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41
};

function snakeSetCount(count, btn) {
    playSoundEffect('click');
    snakePlayerCount = count;
    btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const p3Input = document.getElementById('snakeP3');
    if (count === 3) p3Input.classList.remove('hidden');
    else p3Input.classList.add('hidden');
}

function snakeStartGame() {
    playSoundEffect('click');
    const colors = ['#38bdf8', '#fb7185', '#10b981'];
    snakePlayers = [];

    for (let i = 1; i <= snakePlayerCount; i++) {
        const val = document.getElementById(`snakeP${i}`).value.trim() || `اللاعب ${i}`;
        snakePlayers.push({ name: val, pos: 1, color: colors[i - 1] });
    }

    snakeTurn = 0;
    snakeIsMoving = false;

    document.getElementById('snakeSetup').classList.add('hidden');
    document.getElementById('snakePlay').classList.remove('hidden');
    document.getElementById('snakeEventLog').textContent = `دور ${snakePlayers[0].name}.. ارمي النرد! 🎲`;

    snakeUpdateSidebar();
    snakeDrawBoard();
}

function snakeGetTileCoords(num, cellSize) {
    const idx = num - 1;
    const rowFromBottom = Math.floor(idx / 10);
    const colInRow = idx % 10;
    const col = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
    const row = 9 - rowFromBottom;
    return {
        x: col * cellSize + cellSize / 2,
        y: row * cellSize + cellSize / 2
    };
}

function snakeDrawBoard() {
    const canvas = document.getElementById('snakeCanvas');
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cell = size / 10;

    ctx.clearRect(0, 0, size, size);

    // رسم المربعات الـ 100
    for (let n = 1; n <= 100; n++) {
        const idx = n - 1;
        const rBot = Math.floor(idx / 10);
        const cInRow = idx % 10;
        const col = rBot % 2 === 0 ? cInRow : 9 - cInRow;
        const row = 9 - rBot;

        ctx.fillStyle = (row + col) % 2 === 0 ? '#1e293b' : '#334155';
        if (n === 100) ctx.fillStyle = '#f59e0b';
        ctx.fillRect(col * cell, row * cell, cell, cell);

        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.strokeRect(col * cell, row * cell, cell, cell);

        ctx.fillStyle = n === 100 ? '#000' : 'rgba(255,255,255,0.75)';
        ctx.font = 'bold 12px Cairo';
        ctx.fillText(n, col * cell + 5, row * cell + 15);
    }

    // رسم السلالم (أخضر)
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 5;
    for (const [start, end] of Object.entries(SNAKE_LADDERS)) {
        const p1 = snakeGetTileCoords(Number(start), cell);
        const p2 = snakeGetTileCoords(Number(end), cell);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    // رسم الثعابين (أحمر متموج)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    for (const [head, tail] of Object.entries(SNAKE_BITES)) {
        const p1 = snakeGetTileCoords(Number(head), cell);
        const p2 = snakeGetTileCoords(Number(tail), cell);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2 + 18, (p1.y + p2.y) / 2, p2.x, p2.y);
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 6, 0, Math.PI * 2);
        ctx.fill();
    }

    // رسم قطع اللاعبين
    snakePlayers.forEach((p, idx) => {
        const coords = snakeGetTileCoords(p.pos, cell);
        const offset = (idx - 1) * 7;
        ctx.beginPath();
        ctx.arc(coords.x + offset, coords.y + offset, 11, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
    });
}

function snakeUpdateSidebar() {
    document.getElementById('snakePlayersStatus').innerHTML = snakePlayers.map((p, idx) =>
        `<div class="score-row" style="border-right: 4px solid ${p.color}">
            <span>${idx === snakeTurn ? '▶️ ' : ''}${p.name}</span>
            <span>مربع ${p.pos}</span>
        </div>`
    ).join('');
}

function snakeRollDice() {
    if (snakeIsMoving) return;
    snakeIsMoving = true;
    playSoundEffect('click');

    const diceEl = document.getElementById('snakeDiceBox') || document.getElementById('snakeDiceDisplay');
    diceEl.classList.add('rolling');

    const roll = Math.floor(Math.random() * 6) + 1;
    const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    setTimeout(() => {
        diceEl.classList.remove('rolling');
        diceEl.textContent = diceFaces[roll - 1];
        snakeMovePlayerSteps(roll);
    }, 450);
}

function snakeMovePlayerSteps(steps) {
    const player = snakePlayers[snakeTurn];
    const logEl = document.getElementById('snakeEventLog');
    let remaining = steps;

    const stepTimer = setInterval(() => {
        if (remaining > 0) {
            if (player.pos < 100) {
                player.pos++;
                playTone(400 + player.pos * 3, 'sine', 0.05, 0.1);
                snakeDrawBoard();
                snakeUpdateSidebar();
            }
            remaining--;
        } else {
            clearInterval(stepTimer);
            snakeResolveTileEvents(steps);
        }
    }, 180);
}

function snakeResolveTileEvents(rolledNum) {
    const player = snakePlayers[snakeTurn];
    const logEl = document.getElementById('snakeEventLog');
    let extraMsg = '';

    // فحص السلم
    if (SNAKE_LADDERS[player.pos]) {
        const dest = SNAKE_LADDERS[player.pos];
        playSoundEffect('success');
        extraMsg = `🪜 يا سلام! ${player.name} طلع السلم من ${player.pos} إلى ${dest}!`;
        player.pos = dest;
    }
    // فحص التعبان
    else if (SNAKE_BITES[player.pos]) {
        const dest = SNAKE_BITES[player.pos];
        playSoundEffect('error');
        extraMsg = `🐍 أوبس! التعبان لدغ ${player.name} ونزله من ${player.pos} إلى ${dest}!`;
        player.pos = dest;
    }

    // فحص التصادم مع لاعب آخر (يرجعه خطوتين)
    snakePlayers.forEach((other, idx) => {
        if (idx !== snakeTurn && other.pos === player.pos && other.pos > 1) {
            other.pos = Math.max(1, other.pos - 2);
            extraMsg += ` 💥 ${player.name} خبط في ${other.name} ورجعه خطوتين!`;
        }
    });

    snakeDrawBoard();
    snakeUpdateSidebar();

    // فحص الفوز بالوصول لـ 100
    if (player.pos >= 100) {
        snakeIsMoving = false;
        const standings = [...snakePlayers]
            .sort((a, b) => b.pos - a.pos)
            .map(p => ({ name: p.name, score: p.pos }));
        triggerCelebration(player.name, standings);
        return;
    }

    // رمية إضافية لو جاب 6
    if (rolledNum === 6) {
        logEl.textContent = `${extraMsg} 🎲 جبت 6! العب رمية إضافية يا ${player.name}!`;
        snakeIsMoving = false;
    } else {
        snakeTurn = (snakeTurn + 1) % snakePlayers.length;
        snakeUpdateSidebar();
        logEl.textContent = `${extraMsg} الدور الآن على ${snakePlayers[snakeTurn].name}`;
        snakeIsMoving = false;
    }
}
/* =========================================================
   5. لعبة تقطيع الفواكه (Fruit Slicer)
========================================================= */
let fruitAnimId = null;
let fruitScore = 0;
let fruitLives = 2;
let fruitBest = Number(localStorage.getItem('lametna_fruit_best') || 0);
let fruitItems = [];
let fruitHalves = [];
let fruitSplashes = [];
let bladeTrail = [];
let isSlicing = false;

const FRUIT_TYPES = [
    { emoji: '🍉', color: '#ef4444', r: 34 },
    { emoji: '🍊', color: '#f97316', r: 28 },
    { emoji: '🍎', color: '#dc2626', r: 28 },
    { emoji: '🍌', color: '#eab308', r: 30 },
    { emoji: '🍍', color: '#facc15', r: 34 },
    { emoji: '🍓', color: '#fb7185', r: 26 }
];

function updateFruitBestUI() {
    fruitBest = Number(localStorage.getItem('lametna_fruit_best') || 0);
    const el1 = document.getElementById('fruitBestScore');
    const el2 = document.getElementById('fruitBestLive');
    const el3 = document.getElementById('fruitPlayBest');
    if (el1) el1.textContent = fruitBest;
    if (el2) el2.textContent = fruitBest;
    if (el3) el3.textContent = fruitBest;
}

function fruitStopLoop() {
    if (fruitAnimId) {
        cancelAnimationFrame(fruitAnimId);
        fruitAnimId = null;
    }
}

function fruitStartGame() {
    playSoundEffect('click');
    fruitScore = 0;
    fruitLives = 2;
    fruitItems = [];
    fruitHalves = [];
    fruitSplashes = [];
    bladeTrail = [];

    document.getElementById('fruitSetup').classList.add('hidden');
    document.getElementById('fruitPlay').classList.remove('hidden');

    fruitUpdateUI();
    fruitRunLoop();
}

function fruitUpdateUI() {
    const scoreEl = document.getElementById('fruitScore') || document.getElementById('fruitCurrentScore');
    const livesEl = document.getElementById('fruitLives') || document.getElementById('fruitLivesDisplay');
    if (scoreEl) scoreEl.textContent = fruitScore;
    if (livesEl) livesEl.textContent = fruitLives === 2 ? '❤️❤️' : fruitLives === 1 ? '❤️🖤' : '🖤🖤';
    updateFruitBestUI();
}
function fruitRunLoop() {
    fruitStopLoop();
    const canvas = document.getElementById('fruitCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    function getPos(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (clientX - rect.left) * (W / rect.width),
            y: (clientY - rect.top) * (H / rect.height)
        };
    }

    canvas.onmousedown = (e) => { isSlicing = true; bladeTrail = [getPos(e.clientX, e.clientY)]; };
    canvas.onmouseup = () => { isSlicing = false; bladeTrail = []; };
    canvas.onmousemove = (e) => {
        if (!isSlicing) return;
        const p = getPos(e.clientX, e.clientY);
        bladeTrail.push(p);
        if (bladeTrail.length > 10) bladeTrail.shift();
        checkBladeHits(p.x, p.y);
    };

    canvas.ontouchstart = (e) => {
        e.preventDefault();
        isSlicing = true;
        bladeTrail = [getPos(e.touches[0].clientX, e.touches[0].clientY)];
    };
    canvas.ontouchend = () => { isSlicing = false; bladeTrail = []; };
    canvas.ontouchmove = (e) => {
        e.preventDefault();
        if (!isSlicing) return;
        const p = getPos(e.touches[0].clientX, e.touches[0].clientY);
        bladeTrail.push(p);
        if (bladeTrail.length > 10) bladeTrail.shift();
        checkBladeHits(p.x, p.y);
    };

    function spawnEntity() {
        const isBomb = Math.random() < 0.24;
        const fType = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
        fruitItems.push({
            x: Math.random() * (W - 120) + 60,
            y: H + 30,
            vx: (Math.random() - 0.5) * 4.5,
            vy: -(Math.random() * 4.5 + 11.5),
            r: isBomb ? 28 : fType.r,
            isBomb,
            emoji: isBomb ? '💣' : fType.emoji,
            color: isBomb ? '#ef4444' : fType.color,
            rot: 0,
            vRot: (Math.random() - 0.5) * 0.1
        });
    }

    function checkBladeHits(bx, by) {
        for (let i = fruitItems.length - 1; i >= 0; i--) {
            const item = fruitItems[i];
            if (Math.hypot(bx - item.x, by - item.y) < item.r + 12) {
                fruitItems.splice(i, 1);

                if (item.isBomb) {
                    playSoundEffect('explosion');
                    fruitLives--;
                    fruitUpdateUI();
                    for (let k = 0; k < 20; k++) {
                        fruitSplashes.push({
                            x: item.x, y: item.y,
                            vx: (Math.random() - 0.5) * 10,
                            vy: (Math.random() - 0.5) * 10,
                            color: '#ef4444', alpha: 1
                        });
                    }

                    if (fruitLives <= 0) {
                        fruitStopLoop();
                        const pName = document.getElementById('fruitPlayerName').value.trim() || 'البطل';
                        if (fruitScore > fruitBest) {
                            fruitBest = fruitScore;
                            localStorage.setItem('lametna_fruit_best', fruitBest);
                        }
                        triggerCelebration(pName, [
                            { name: pName, score: fruitScore },
                            { name: 'أعلى رقم مسجل', score: fruitBest }
                        ]);
                        return;
                    }
                } else {
                    playTone(620, 'sine', 0.09, 0.16);
                    fruitScore += 10;
                    if (fruitScore > fruitBest) {
                        fruitBest = fruitScore;
                        localStorage.setItem('lametna_fruit_best', fruitBest);
                    }
                    fruitUpdateUI();

                    fruitHalves.push(
                        { x: item.x - 10, y: item.y, vx: item.vx - 3, vy: item.vy - 1, emoji: item.emoji, side: -1, rot: -0.3 },
                        { x: item.x + 10, y: item.y, vx: item.vx + 3, vy: item.vy - 1, emoji: item.emoji, side: 1, rot: 0.3 }
                    );

                    for (let k = 0; k < 14; k++) {
                        fruitSplashes.push({
                            x: item.x, y: item.y,
                            vx: (Math.random() - 0.5) * 7,
                            vy: (Math.random() - 0.5) * 7,
                            color: item.color, alpha: 1
                        });
                    }
                }
            }
        }
    }

    let frame = 0;
    function loop() {
        ctx.clearRect(0, 0, W, H);
        frame++;

        if (frame % 55 === 0) {
            spawnEntity();
            if (Math.random() < 0.45) spawnEntity();
        }

        ctx.font = '46px Cairo';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = fruitItems.length - 1; i >= 0; i--) {
            const it = fruitItems[i];
            it.x += it.vx;
            it.y += it.vy;
            it.vy += 0.25;
            it.rot += it.vRot;

            ctx.save();
            ctx.translate(it.x, it.y);
            ctx.rotate(it.rot);
            ctx.fillText(it.emoji, 0, 0);
            ctx.restore();

            if (it.y > H + 60) fruitItems.splice(i, 1);
        }

        for (let i = fruitHalves.length - 1; i >= 0; i--) {
            const h = fruitHalves[i];
            h.x += h.vx;
            h.y += h.vy;
            h.vy += 0.28;
            h.rot += 0.06 * h.side;

            ctx.save();
            ctx.translate(h.x, h.y);
            ctx.rotate(h.rot);
            ctx.beginPath();
            if (h.side === -1) ctx.rect(-35, -35, 35, 70);
            else ctx.rect(0, -35, 35, 70);
            ctx.clip();
            ctx.fillText(h.emoji, 0, 0);
            ctx.restore();

            if (h.y > H + 60) fruitHalves.splice(i, 1);
        }

        for (let i = fruitSplashes.length - 1; i >= 0; i--) {
            const s = fruitSplashes[i];
            s.x += s.vx;
            s.y += s.vy;
            s.alpha -= 0.03;
            ctx.save();
            ctx.globalAlpha = Math.max(0, s.alpha);
            ctx.beginPath();
            ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = s.color;
            ctx.fill();
            ctx.restore();
            if (s.alpha <= 0) fruitSplashes.splice(i, 1);
        }

        if (bladeTrail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(bladeTrail[0].x, bladeTrail[0].y);
            for (let i = 1; i < bladeTrail.length; i++) {
                ctx.lineTo(bladeTrail[i].x, bladeTrail[i].y);
            }
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 12;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        fruitAnimId = requestAnimationFrame(loop);
    }

    loop();
}
/* =========================================================
   8. لعبة ذاكرة الألوان (Simon Says)
========================================================= */
let memorySeq = [];
let memoryUserIdx = 0;
let memoryLevel = 1;
let memoryCanClick = false;
let memoryBest = Number(localStorage.getItem('lametna_memory_best') || 0);
const SIMON_FREQS = [329.63, 261.63, 392.00, 523.25];

function updateMemoryBestUI() {
    memoryBest = Number(localStorage.getItem('lametna_memory_best') || 0);
    const el1 = document.getElementById('memoryBestLevel');
    const el2 = document.getElementById('memoryBestLive');
    const el3 = document.getElementById('memoryPlayBest');
    if (el1) el1.textContent = memoryBest;
    if (el2) el2.textContent = memoryBest;
    if (el3) el3.textContent = memoryBest;
}

function memoryStartGame() {
    playSoundEffect('click');
    memorySeq = [];
    memoryLevel = 1;
    memoryCanClick = false;

    document.getElementById('memorySetup').classList.add('hidden');
    document.getElementById('memoryPlay').classList.remove('hidden');
    updateMemoryBestUI();
    memoryNextLevel();
}

function memoryNextLevel() {
    memoryUserIdx = 0;
    memoryCanClick = false;
    const lvlEl = document.getElementById('memoryLevel') || document.getElementById('memoryLevelDisplay');
    const statusEl = document.getElementById('memoryStatus') || document.getElementById('memoryStatusText');
    if (lvlEl) lvlEl.textContent = memoryLevel;
    if (statusEl) statusEl.textContent = 'راقب الترتيب... 👀';

    memorySeq.push(Math.floor(Math.random() * 4));

    let i = 0;
    const interval = setInterval(() => {
        memoryFlashBtn(memorySeq[i]);
        i++;
        if (i >= memorySeq.length) {
            clearInterval(interval);
            setTimeout(() => {
                memoryCanClick = true;
                if (statusEl) statusEl.textContent = 'دورك! كرر الترتيب 👆';
            }, 450);
        }
    }, 650);
}

function memoryFlashBtn(colorIdx) {
    const btn = document.querySelector(`.simon-btn[data-color="${colorIdx}"]`);
    if (!btn) return;
    playTone(SIMON_FREQS[colorIdx], 'sine', 0.25, 0.22);
    btn.classList.add('lit');
    setTimeout(() => btn.classList.remove('lit'), 320);
}

function memoryUserClick(colorIdx) {
    if (!memoryCanClick) return;
    memoryFlashBtn(colorIdx);

    if (colorIdx === memorySeq[memoryUserIdx]) {
        memoryUserIdx++;
        if (memoryUserIdx === memorySeq.length) {
            memoryCanClick = false;
            if (memoryLevel > memoryBest) {
                memoryBest = memoryLevel;
                localStorage.setItem('lametna_memory_best', memoryBest);
                updateMemoryBestUI();
            }
            memoryLevel++;
            setTimeout(() => memoryNextLevel(), 800);
        }
    } else {
        memoryCanClick = false;
        playSoundEffect('error');
        const achieved = memoryLevel - 1;
        const pName = document.getElementById('memoryPlayerName').value.trim() || 'البطل';
        setTimeout(() => {
            triggerCelebration(pName, [
                { name: pName, score: achieved },
                { name: 'أطول سلسلة مسجلة', score: memoryBest }
            ]);
        }, 500);
    }
}
