/* =========================================================
   ملف js/game19.js - لعبة لودو كينج أونلاين (1 إلى 4 لاعبين)
   تدعم اللعب الفردي ضد البوت أو الجماعي أونلاين بكود PeerJS
========================================================= */

const PEER_NET_CONFIG = {
    debug: 1,
    config: {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' },
            { urls: 'stun:global.stun.twilio.com:3478' }
        ]
    }
};



let ldPeer = null;
let ldIsHost = false;
let ldRoomCode = '';
let ldMySlot = 0;
let ldMyName = '';
let ldConnections = new Array();
let ldHostConn = null;

const LD_PREFIX = 'LAMETNA_LUDO_';
const LD_COLORS = new Array('#ef4444', '#10b981', '#eab308', '#3b82f6');
const LD_COLOR_NAMES = new Array('الأحمر 🔴', 'الأخضر 🟢', 'الأصفر 🟡', 'الأزرق 🔵');

// مسار الـ 52 مربع الخارجي (صف، عمود) في شبكة 15×15
const LD_MAIN_PATH = new Array(
    new Array(6,1), new Array(6,2), new Array(6,3), new Array(6,4), new Array(6,5),
    new Array(5,6), new Array(4,6), new Array(3,6), new Array(2,6), new Array(1,6), new Array(0,6),
    new Array(0,7), new Array(0,8),
    new Array(1,8), new Array(2,8), new Array(3,8), new Array(4,8), new Array(5,8),
    new Array(6,9), new Array(6,10), new Array(6,11), new Array(6,12), new Array(6,13), new Array(6,14),
    new Array(7,14), new Array(8,14),
    new Array(8,13), new Array(8,12), new Array(8,11), new Array(8,10), new Array(8,9),
    new Array(9,8), new Array(10,8), new Array(11,8), new Array(12,8), new Array(13,8), new Array(14,8),
    new Array(14,7), new Array(14,6),
    new Array(13,6), new Array(12,6), new Array(11,6), new Array(10,6), new Array(9,6),
    new Array(8,5), new Array(8,4), new Array(8,3), new Array(8,2), new Array(8,1), new Array(8,0),
    new Array(7,0), new Array(6,0)
);

// مسارات الفوز الداخلية (5 خانات لكل لون)
const LD_HOME_PATHS = new Array(
    new Array(new Array(7,1), new Array(7,2), new Array(7,3), new Array(7,4), new Array(7,5)),
    new Array(new Array(1,7), new Array(2,7), new Array(3,7), new Array(4,7), new Array(5,7)),
    new Array(new Array(7,13), new Array(7,12), new Array(7,11), new Array(7,10), new Array(7,9)),
    new Array(new Array(13,7), new Array(12,7), new Array(11,7), new Array(10,7), new Array(9,7))
);

// قواعد انطلاق القطع الـ 4 لكل لاعب
const LD_BASES = new Array(
    new Array(new Array(2,2), new Array(2,3), new Array(3,2), new Array(3,3)),
    new Array(new Array(2,11), new Array(2,12), new Array(3,11), new Array(3,12)),
    new Array(new Array(11,11), new Array(11,12), new Array(12,11), new Array(12,12)),
    new Array(new Array(11,2), new Array(11,3), new Array(12,2), new Array(12,3))
);

const LD_START_OFFSETS = new Array(0, 13, 26, 39);
const LD_SAFE_INDICES = new Array(0, 8, 13, 21, 26, 34, 39, 47);

let ldPlayers = new Array();
let ldTurnSlot = 0;
let ldDiceVal = 0;
let ldPhase = 'ROLL';
let ldGameOver = false;

function ldShowStatus(msg, isError = true) {
    const el = document.getElementById('ldStatusMsg');
    if (!el) return;
    el.textContent = msg;
    el.style.borderColor = isError ? '#ef4444' : '#10b981';
    el.style.color = isError ? '#fca5a5' : '#6ee7b7';
    el.classList.remove('hidden');
}

function ldGenerateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    return code;
}

function ldCleanup() {
    if (ldPeer) {
        try { ldPeer.destroy(); } catch (e) {}
        ldPeer = null;
    }
    ldConnections = new Array();
    ldHostConn = null;
}

function ldCopyCode() {
    if (!ldRoomCode) return;
    navigator.clipboard.writeText(ldRoomCode).then(() => {
        if (typeof playSoundEffect === 'function') playSoundEffect('click');
        const badge = document.querySelector('#ldLobby .qr-code-display small');
        if (badge) {
            badge.textContent = '✅ تم نسخ الكود!';
            setTimeout(() => badge.textContent = '📋 اضغط للنسخ', 2000);
        }
    });
}
// =========================================================
// 1. إنشاء غرفة اللودو (1 إلى 4 لاعبين)
// =========================================================
function ldCreateRoom() {
    const nameInput = document.getElementById('ldPlayerName').value.trim();
    if (!nameInput) {
        ldShowStatus('⚠️ اكتب اسمك الأول!');
        return;
    }
    if (typeof Peer === 'undefined') {
        ldShowStatus('⚠️ تأكد من اتصالك بالإنترنت لتحميل نظام اللعب الأونلاين.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    ldCleanup();

    ldIsHost = true;
    ldMySlot = 0;
    ldMyName = nameInput;
    ldRoomCode = ldGenerateCode();
    ldShowStatus('⏳ جاري إنشاء غرفة اللودو...', false);

    ldPeer = new Peer(QR_PREFIX + qrRoomCode, PEER_NET_CONFIG); // واستبدل QR_PREFIX ببادئة كل لعبة


    ldPeer.on('open', () => {
        ldPlayers = new Array({
            slot: 0,
            name: ldMyName,
            isBot: false,
            pieces: new Array(-1, -1, -1, -1),
            finished: 0
        });

        document.getElementById('ldSetup').classList.add('hidden');
        document.getElementById('ldLobby').classList.remove('hidden');
        document.getElementById('ldRoomCodeText').textContent = ldRoomCode;
        document.getElementById('ldHostStartBtn').classList.remove('hidden');
        document.getElementById('ldGuestWaitMsg').classList.add('hidden');
        ldUpdateLobbyUI();
    });

    ldPeer.on('connection', (conn) => {
        if (ldPlayers.length >= 4) {
            conn.on('open', () => conn.send({ type: 'FULL' }));
            return;
        }
        const assignedSlot = ldPlayers.length;
        ldConnections.push({ peerId: conn.peer, conn: conn, slot: assignedSlot });

        conn.on('data', (data) => ldHostHandleData(conn, assignedSlot, data));
        conn.on('close', () => {
            ldConnections = ldConnections.filter(c => c.peerId !== conn.peer);
        });
    });

    ldPeer.on('error', (err) => {
        ldShowStatus('❌ خطأ في الاتصال: ' + err.type);
    });
}

// =========================================================
// 2. الانضمام لغرفة لودو بكود
// =========================================================
function ldJoinRoom() {
    const nameInput = document.getElementById('ldPlayerName').value.trim();
    const codeInput = document.getElementById('ldJoinCodeInput').value.trim().toUpperCase();

    if (!nameInput) {
        ldShowStatus('⚠️ اكتب اسمك الأول!');
        return;
    }
    if (codeInput.length < 4) {
        ldShowStatus('⚠️ اكتب كود الغرفة الصحيح!');
        return;
    }
    if (typeof Peer === 'undefined') {
        ldShowStatus('⚠️ تأكد من اتصالك بالإنترنت.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    ldCleanup();

    ldIsHost = false;
    ldMyName = nameInput;
    ldRoomCode = codeInput;
    ldShowStatus('⏳ جاري الانضمام للغرفة...', false);

    ldPeer = new Peer(PEER_NET_CONFIG);


    ldPeer.on('open', () => {
        const conn = qrPeer.connect(QR_PREFIX + qrRoomCode);

        ldHostConn = conn;

        conn.on('open', () => {
            conn.send({ type: 'JOIN', name: ldMyName });
        });

        conn.on('data', (data) => ldGuestHandleData(data));

        conn.on('close', () => {
            if (!ldGameOver) {
                alert('انقطع الاتصال بصاحب الغرفة!');
                window.location.href = 'online.html';
            }
        });
    });

    ldPeer.on('error', () => {
        ldShowStatus('❌ مش لاقيين غرفة بالكود ده! تأكد من الكود.');
    });
}

function ldHostHandleData(conn, slot, data) {
    if (data.type === 'JOIN') {
        ldPlayers.push({
            slot: slot,
            name: data.name,
            isBot: false,
            pieces: new Array(-1, -1, -1, -1),
            finished: 0
        });
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
        conn.send({ type: 'ASSIGNED', slot: slot });
        ldBroadcastLobby();
        ldUpdateLobbyUI();
    } else if (data.type === 'REQ_ROLL') {
        if (ldTurnSlot === slot && ldPhase === 'ROLL') {
            ldExecuteRoll();
        }
    } else if (data.type === 'REQ_MOVE') {
        if (ldTurnSlot === slot && ldPhase === 'MOVE') {
            ldExecuteMove(data.pieceIdx);
        }
    }
}

function ldGuestHandleData(data) {
    if (data.type === 'FULL') {
        ldShowStatus('❌ الغرفة مكتملة (4 لاعبين كحد أقصى)!');
        ldCleanup();
    } else if (data.type === 'ASSIGNED') {
        ldMySlot = data.slot;
        document.getElementById('ldSetup').classList.add('hidden');
        document.getElementById('ldLobby').classList.remove('hidden');
        document.getElementById('ldRoomCodeText').textContent = ldRoomCode;
        document.getElementById('ldHostStartBtn').classList.add('hidden');
        document.getElementById('ldGuestWaitMsg').classList.remove('hidden');
    } else if (data.type === 'LOBBY_SYNC') {
        ldPlayers = data.players;
        ldUpdateLobbyUI();
    } else if (data.type === 'GAME_SYNC') {
        ldPlayers = data.players;
        ldTurnSlot = data.turnSlot;
        ldDiceVal = data.diceVal;
        ldPhase = data.phase;

        document.getElementById('ldLobby').classList.add('hidden');
        document.getElementById('ludoPlay').classList.remove('hidden');
        ldBindCanvasClick();
        ldRenderAll();
    } else if (data.type === 'WIN_GAME') {
        ldFinishGame(data.standings);
    }
}

function ldBroadcast(payload) {
    ldConnections.forEach(c => {
        if (c.conn && c.conn.open) c.conn.send(payload);
    });
}

function ldBroadcastLobby() {
    ldBroadcast({ type: 'LOBBY_SYNC', players: ldPlayers });
}

function ldUpdateLobbyUI() {
    const count = ldPlayers.length;
    document.getElementById('ldPlayersCount').textContent = count;
    document.getElementById('ldLobbyPlayersList').innerHTML = ldPlayers.map(p =>
        `<div class="player-tag" style="border-color: ${LD_COLORS[p.slot]};">${LD_COLOR_NAMES[p.slot]} ${p.name}</div>`
    ).join('');

    if (ldIsHost) {
        const btn = document.getElementById('ldHostStartBtn');
        btn.textContent = count === 1
            ? 'ابدأ اللعب الآن (1 لاعب ضد البوت 🤖) 🚀'
            : `ابدأ اللودو الآن (${count} لاعبين) 🚀`;
    }
}
// =========================================================
// 3. بدء الجيم وإدارة الأدوار والنرد وحركة القطع
// =========================================================
function ldHostStartGame() {
    if (!ldIsHost) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('click');

    // إذا كان لاعب واحد فقط، نضيف له بوت ذكي في الخانة المقابلة (الأصفر)
    if (ldPlayers.length === 1) {
        ldPlayers.push({
            slot: 2,
            name: 'بوت اللودو 🤖',
            isBot: true,
            pieces: new Array(-1, -1, -1, -1),
            finished: 0
        });
    }

    ldTurnSlot = ldPlayers[0].slot;
    ldDiceVal = 0;
    ldPhase = 'ROLL';
    ldGameOver = false;

    document.getElementById('ldLobby').classList.add('hidden');
    document.getElementById('ludoPlay').classList.remove('hidden');

    ldBindCanvasClick();
    ldSyncAndRender();
}

function ldSyncAndRender() {
    ldBroadcast({
        type: 'GAME_SYNC',
        players: ldPlayers,
        turnSlot: ldTurnSlot,
        diceVal: ldDiceVal,
        phase: ldPhase
    });
    ldRenderAll();

    // إذا كان الدور على البوت
    const activePlayer = ldPlayers.find(p => p.slot === ldTurnSlot);
    if (ldIsHost && activePlayer && activePlayer.isBot && !ldGameOver) {
        setTimeout(() => ldBotTakeTurn(), 750);
    }
}

function ldRollDice() {
    if (ldGameOver || ldPhase !== 'ROLL' || ldTurnSlot !== ldMySlot) return;

    if (ldIsHost) {
        ldExecuteRoll();
    } else if (ldHostConn && ldHostConn.open) {
        ldHostConn.send({ type: 'REQ_ROLL' });
    }
}

function ldExecuteRoll() {
    const diceEl = document.getElementById('ldDiceDisplay');
    if (diceEl) diceEl.classList.add('rolling');
    if (typeof playSoundEffect === 'function') playSoundEffect('click');

    setTimeout(() => {
        if (diceEl) diceEl.classList.remove('rolling');
        ldDiceVal = Math.floor(Math.random() * 6) + 1;

        const player = ldPlayers.find(p => p.slot === ldTurnSlot);
        const validMoves = ldGetValidPieces(player, ldDiceVal);

        if (validMoves.length === 0) {
            // مفيش حركة متاحة، الدور ينتقل للي بعده
            ldPhase = 'ROLL';
            ldAdvanceTurn();
            ldSyncAndRender();
        } else if (validMoves.length === 1) {
            // حركة واحدة بس متاحة، نحركها أوتوماتيك لتسريع اللعب
            ldPhase = 'MOVE';
            ldSyncAndRender();
            setTimeout(() => ldExecuteMove(validMoves[0]), 400);
        } else {
            ldPhase = 'MOVE';
            ldSyncAndRender();
        }
    }, 350);
}

function ldGetValidPieces(player, roll) {
    const valid = new Array();
    if (!player) return valid;
    for (let i = 0; i < 4; i++) {
        const pos = player.pieces[i];
        if (pos === 57) continue; // وصلت للنهاية
        if (pos === -1 && roll === 6) valid.push(i); // خروج من البيت
        else if (pos >= 0 && pos + roll <= 57) valid.push(i); // تحرك طبيعي
    }
    return valid;
}

function ldExecuteMove(pieceIdx) {
    const player = ldPlayers.find(p => p.slot === ldTurnSlot);
    if (!player) return;

    const valid = ldGetValidPieces(player, ldDiceVal);
    if (!valid.includes(pieceIdx)) return;

    let pos = player.pieces[pieceIdx];
    let bonusTurn = (ldDiceVal === 6);

    if (pos === -1 && ldDiceVal === 6) {
        player.pieces[pieceIdx] = 0;
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
    } else {
        player.pieces[pieceIdx] = pos + ldDiceVal;
        if (typeof playTone === 'function') playTone(520, 'sine', 0.08, 0.15);
    }

    const newPos = player.pieces[pieceIdx];

    // فحص الوصول للنهاية (57)
    if (newPos === 57) {
        player.finished++;
        bonusTurn = true;
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
    }

    // فحص أكل قطعة خصم على المسار الخارجي (0 إلى 50)
    if (newPos >= 0 && newPos <= 50) {
        const globalIdx = (newPos + LD_START_OFFSETS[player.slot]) % 52;
        if (!LD_SAFE_INDICES.includes(globalIdx)) {
            ldPlayers.forEach(other => {
                if (other.slot === player.slot) return;
                for (let k = 0; k < 4; k++) {
                    const oPos = other.pieces[k];
                    if (oPos >= 0 && oPos <= 50) {
                        const oGlobal = (oPos + LD_START_OFFSETS[other.slot]) % 52;
                        if (oGlobal === globalIdx) {
                            other.pieces[k] = -1; // رجوع الخصم لبيته!
                            bonusTurn = true;
                            if (typeof playSoundEffect === 'function') playSoundEffect('explosion');
                        }
                    }
                }
            });
        }
    }

       // إعادة حساب عدد القطع الواصلة للنهاية بدقة لكل لاعب من المصفوفة مباشرة
    ldPlayers.forEach(p => {
        p.finished = p.pieces.filter(pos => pos === 57).length;
    });

    // فحص الفوز الكامل (4 قطع وصلوا لمركز الفوز)
    if (player.finished >= 4) {
        const standings = [...ldPlayers]
            .sort((a, b) => b.finished - a.finished)
            .map(p => ({
                name: p.name,
                score: p.finished // يعرض عدد القطع الواصلة (4، 3، إلخ)
            }));

        ldBroadcast({ type: 'WIN_GAME', standings: standings });
        ldFinishGame(standings);
        return;
    }




    ldPhase = 'ROLL';
    if (!bonusTurn) {
        ldAdvanceTurn();
    }
    ldSyncAndRender();
}

function ldAdvanceTurn() {
    const idx = ldPlayers.findIndex(p => p.slot === ldTurnSlot);
    const nextIdx = (idx + 1) % ldPlayers.length;
    ldTurnSlot = ldPlayers[nextIdx].slot;
}

function ldBotTakeTurn() {
    if (ldGameOver) return;
    const bot = ldPlayers.find(p => p.slot === ldTurnSlot);
    if (!bot || !bot.isBot) return;

    if (ldPhase === 'ROLL') {
        ldExecuteRoll();
    } else if (ldPhase === 'MOVE') {
        const valid = ldGetValidPieces(bot, ldDiceVal);
        if (valid.length > 0) {
            const chosen = valid[Math.floor(Math.random() * valid.length)];
            ldExecuteMove(chosen);
        }
    }
}
// =========================================================
// 4. التحكم بالضغط على القطع ورسم لوحة اللودو الاحترافية
// =========================================================
function ldGetPieceCoords(slot, pieceIdx, pos) {
    if (pos === -1) {
        const base = LD_BASES[slot][pieceIdx];
        return { r: base[0], c: base[1] };
    }
    if (pos >= 0 && pos <= 50) {
        const globalIdx = (pos + LD_START_OFFSETS[slot]) % 52;
        const cell = LD_MAIN_PATH[globalIdx];
        return { r: cell[0], c: cell[1] };
    }
    if (pos >= 51 && pos <= 55) {
        const homeCell = LD_HOME_PATHS[slot][pos - 51];
        return { r: homeCell[0], c: homeCell[1] };
    }
    return { r: 7, c: 7 }; // مركز الفوز
}

function ldBindCanvasClick() {
    const canvas = document.getElementById('ldCanvas');
    if (!canvas) return;

    canvas.onclick = (e) => {
        if (ldGameOver || ldPhase !== 'MOVE' || ldTurnSlot !== ldMySlot) return;

        const rect = canvas.getBoundingClientRect();
        const clickX = (e.clientX - rect.left) * (420 / rect.width);
        const clickY = (e.clientY - rect.top) * (420 / rect.height);
        const cellSize = 420 / 15;

        const me = ldPlayers.find(p => p.slot === ldMySlot);
        if (!me) return;

        const valid = ldGetValidPieces(me, ldDiceVal);
        for (const pIdx of valid) {
            const coords = ldGetPieceCoords(me.slot, pIdx, me.pieces[pIdx]);
            const px = coords.c * cellSize + cellSize / 2;
            const py = coords.r * cellSize + cellSize / 2;

            if (Math.hypot(clickX - px, clickY - py) < cellSize * 0.65) {
                if (ldIsHost) ldExecuteMove(pIdx);
                else if (ldHostConn && ldHostConn.open) ldHostConn.send({ type: 'REQ_MOVE', pieceIdx: pIdx });
                break;
            }
        }
    };
}

function ldRenderAll() {
    // 1. تحديث شريط اللاعبين العلوي
    const bar = document.getElementById('ldPlayersBar');
    if (bar) {
        bar.innerHTML = ldPlayers.map(p => {
            const isTurn = (p.slot === ldTurnSlot);
            return `<div class="ld-p-badge ${isTurn ? 'active-turn' : ''}" style="border-color: ${LD_COLORS[p.slot]};">
                <span>${LD_COLOR_NAMES[p.slot].split(' ')[1]} ${p.name}</span>
                <span>🏆 ${p.finished}/4</span>
            </div>`;
        }).join('');
    }

    // 2. تحديث النرد والرسائل
    const diceFaces = new Array('🎲', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅');
    const diceEl = document.getElementById('ldDiceDisplay');
    if (diceEl) diceEl.textContent = diceFaces[ldDiceVal] || '🎲';

    const activePlayer = ldPlayers.find(p => p.slot === ldTurnSlot);
    const isMyTurn = (ldTurnSlot === ldMySlot);
    const turnText = document.getElementById('ldTurnText');
    const hintText = document.getElementById('ldHintText');
    const rollBtn = document.getElementById('ldRollBtn');

    if (isMyTurn) {
        turnText.textContent = ldPhase === 'ROLL' ? 'دورك! ارمي النرد 🎲' : `اختار قطعة لتحريكها (${ldDiceVal} خطوات)`;
        turnText.style.color = '#10b981';
        hintText.textContent = ldPhase === 'ROLL' ? 'اضغط على زرار ارمي النرد' : 'اضغط على القطعة المضيئة على اللوحة';
        rollBtn.disabled = (ldPhase !== 'ROLL');
    } else {
        turnText.textContent = `دور ${activePlayer ? activePlayer.name : 'المنافس'} ⏳`;
        turnText.style.color = '#fbbf24';
        hintText.textContent = 'انتظر انتهاء دوره...';
        rollBtn.disabled = true;
    }

    // 3. رسم اللوحة والقطع
    ldDrawBoard();
}

function ldDrawBoard() {
    const canvas = document.getElementById('ldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const S = 420;
    const cSize = S / 15;

    ctx.clearRect(0, 0, S, S);

    // رسم مربعات الشبكة
    for (let r = 0; r < 15; r++) {
        for (let c = 0; c < 15; c++) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(c * cSize, r * cSize, cSize, cSize);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1;
            ctx.strokeRect(c * cSize, r * cSize, cSize, cSize);
        }
    }

    // رسم البيوت الأربعة الكبيرة في الزوايا
    const drawCornerHouse = (r0, c0, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(c0 * cSize, r0 * cSize, cSize * 6, cSize * 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect((c0 + 1) * cSize, (r0 + 1) * cSize, cSize * 4, cSize * 4);
    };
    drawCornerHouse(0, 0, LD_COLORS[0]);
    drawCornerHouse(0, 9, LD_COLORS[1]);
    drawCornerHouse(9, 9, LD_COLORS[2]);
    drawCornerHouse(9, 0, LD_COLORS[3]);

    // رسم مسارات الفوز الملونة
    LD_HOME_PATHS.forEach((path, slot) => {
        ctx.fillStyle = LD_COLORS[slot];
        path.forEach(pt => {
            ctx.fillRect(pt[1] * cSize, pt[0] * cSize, cSize, cSize);
            ctx.strokeRect(pt[1] * cSize, pt[0] * cSize, cSize, cSize);
        });
    });

    // تلوين مربعات البداية والنجوم الآمنة
    LD_SAFE_INDICES.forEach((gIdx, i) => {
        const pt = LD_MAIN_PATH[gIdx];
        if (i % 2 === 0) {
            ctx.fillStyle = LD_COLORS[i / 2];
            ctx.fillRect(pt[1] * cSize, pt[0] * cSize, cSize, cSize);
        }
        ctx.fillStyle = '#475569';
        ctx.font = '14px Cairo';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⭐', pt[1] * cSize + cSize / 2, pt[0] * cSize + cSize / 2);
    });

    // رسم مربع الفوز في المنتصف
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(6 * cSize, 6 * cSize, 3 * cSize, 3 * cSize);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 22px Cairo';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('👑', 7.5 * cSize, 7.5 * cSize);

    // رسم قطع اللاعبين
    const activePlayer = ldPlayers.find(p => p.slot === ldTurnSlot);
    const validForActive = (ldPhase === 'MOVE' && activePlayer) ? ldGetValidPieces(activePlayer, ldDiceVal) : new Array();

    ldPlayers.forEach(p => {
        p.pieces.forEach((pos, pIdx) => {
            if (pos === 57) return;
            const coords = ldGetPieceCoords(p.slot, pIdx, pos);
            const cx = coords.c * cSize + cSize / 2;
            const cy = coords.r * cSize + cSize / 2;

            // هالة مضيئة حول القطع المتاحة للتحريك
            if (p.slot === ldTurnSlot && validForActive.includes(pIdx)) {
                ctx.beginPath();
                ctx.arc(cx, cy, cSize * 0.48, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
                ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(cx, cy, cSize * 0.34, 0, Math.PI * 2);
            ctx.fillStyle = LD_COLORS[p.slot];
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#0f172a';
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx, cy, cSize * 0.12, 0, Math.PI * 2);
            ctx.fill();
        });
    });
}

function ldFinishGame(standings) {
    ldGameOver = true;

    if (typeof triggerCelebration === 'function' && standings && standings.length > 0) {
        triggerCelebration(standings[0].name, standings);
    }

    // تأخير قفل الاتصال ثانيتين لضمان وصول الشماريخ لكل اللاعبين
    setTimeout(() => {
        ldCleanup();
    }, 2000);
}


