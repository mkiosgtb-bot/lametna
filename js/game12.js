/* =========================================================
   ملف js/game12.js - لعبة رحلة الظلال (10 فصول أبيض وأسود)
   مغامرة ألغاز ومنصات للبحث عن الأخت المفقودة
========================================================= */

let limboUnlockedChapter = Number(localStorage.getItem('lametna_limbo_unlocked') || 1);
let limboCurrentChapterIdx = 0;
let limboAnimId = null;

// بيانات الفصول الـ 10 (منصات، صناديق، أزرار وبوابات، أشواك، وأعداء متحركين)
const LIMBO_CHAPTERS = [
    // الفصل 1: الغابة الصامتة (تعليم القفز وتفادي الأشواك)
    {
        title: "الفصل 1: الغابة الصامتة",
        hint: "استخدم الأسهم للحركة والقفز فوق الحفر والأشواك للوصول لبوابة النور",
        goalX: 1120,
        platforms: [
            { x: 0, y: 340, w: 360, h: 60 },
            { x: 430, y: 340, w: 320, h: 60 },
            { x: 540, y: 270, w: 90, h: 20 },
            { x: 820, y: 340, w: 400, h: 60 }
        ],
        spikes: [
            { x: 560, y: 325, w: 50, h: 15 }
        ],
        boxes: [],
        buttons: [],
        enemies: []
    },
    // الفصل 2: الصندوق الخشبي (سحب ودفع الصندوق للصعود)
    {
        title: "الفصل 2: الصندوق الخشبي",
        hint: "اقترب من الصندوق واضغط (سحب / مسافة) لدفعه تحت الحافة العالية",
        goalX: 1150,
        platforms: [
            { x: 0, y: 340, w: 520, h: 60 },
            { x: 520, y: 210, w: 260, h: 190 },
            { x: 850, y: 280, w: 380, h: 120 }
        ],
        spikes: [],
        boxes: [
            { x: 240, y: 280, w: 55, h: 60, vx: 0, vy: 0 }
        ],
        buttons: [],
        enemies: []
    },
    // الفصل 3: بوابة الظلام (وضع صندوق على الزر لفتح البوابة)
    {
        title: "الفصل 3: بوابة الظلام",
        hint: "ادفع الصندوق فوق الزر الأرضي لتظل البوابة مفتوحة",
        goalX: 1180,
        platforms: [
            { x: 0, y: 340, w: 720, h: 60 },
            { x: 790, y: 340, w: 460, h: 60 }
        ],
        spikes: [
            { x: 920, y: 325, w: 60, h: 15 }
        ],
        boxes: [
            { x: 180, y: 280, w: 50, h: 60, vx: 0, vy: 0 }
        ],
        buttons: [
            { x: 420, y: 332, w: 50, h: 8, gateX: 620, gateY: 200, gateW: 22, gateH: 140, open: false }
        ],
        enemies: []
    },
    // الفصل 4: وكر العنكبوت العملاق
    {
        title: "الفصل 4: وكر العنكبوت",
        hint: "احذر من العنكبوت العملاق الذي يحرس الممر واقفز فوقه في اللحظة المناسبة",
        goalX: 1250,
        platforms: [
            { x: 0, y: 340, w: 450, h: 60 },
            { x: 520, y: 340, w: 420, h: 60 },
            { x: 1010, y: 300, w: 320, h: 100 }
        ],
        spikes: [
            { x: 280, y: 325, w: 45, h: 15 }
        ],
        boxes: [],
        buttons: [],
        enemies: [
            { x: 600, y: 305, w: 45, h: 35, minX: 540, maxX: 880, speed: 2.3, dir: 1 }
        ]
    },
    // الفصل 5: الجسر المكسور
    {
        title: "الفصل 5: الجسر المكسور",
        hint: "استخدم الصندوق لعبور الحافة ثم اقفز بدقة بين المنصات المعلقة",
        goalX: 1320,
        platforms: [
            { x: 0, y: 340, w: 380, h: 60 },
            { x: 380, y: 230, w: 160, h: 170 },
            { x: 620, y: 200, w: 90, h: 20 },
            { x: 790, y: 170, w: 90, h: 20 },
            { x: 960, y: 260, w: 430, h: 140 }
        ],
        spikes: [
            { x: 1080, y: 245, w: 55, h: 15 }
        ],
        boxes: [
            { x: 160, y: 280, w: 50, h: 60, vx: 0, vy: 0 }
        ],
        buttons: [],
        enemies: []
    },
    // الفصل 6: المصنع المهجور
    {
        title: "الفصل 6: المصنع المهجور",
        hint: "افتح البوابة بالصندوق وتفادى الحارس الظلي خلفها",
        goalX: 1380,
        platforms: [
            { x: 0, y: 340, w: 1450, h: 60 },
            { x: 750, y: 250, w: 100, h: 18 }
        ],
        spikes: [
            { x: 480, y: 325, w: 45, h: 15 },
            { x: 1120, y: 325, w: 55, h: 15 }
        ],
        boxes: [
            { x: 140, y: 280, w: 50, h: 60, vx: 0, vy: 0 }
        ],
        buttons: [
            { x: 320, y: 332, w: 50, h: 8, gateX: 590, gateY: 200, gateW: 22, gateH: 140, open: false }
        ],
        enemies: [
            { x: 720, y: 305, w: 42, h: 35, minX: 650, maxX: 1050, speed: 2.8, dir: 1 }
        ]
    },
    // الفصل 7: مستنقع الضباب
    {
        title: "الفصل 7: مستنقع الضباب",
        hint: "سلسلة قفزات سريعة فوق الأشواك وعنكبوت سريع",
        goalX: 1420,
        platforms: [
            { x: 0, y: 340, w: 300, h: 60 },
            { x: 370, y: 310, w: 130, h: 90 },
            { x: 570, y: 280, w: 130, h: 120 },
            { x: 770, y: 340, w: 720, h: 60 }
        ],
        spikes: [
            { x: 880, y: 325, w: 50, h: 15 },
            { x: 1180, y: 325, w: 50, h: 15 }
        ],
        boxes: [],
        buttons: [],
        enemies: [
            { x: 960, y: 305, w: 45, h: 35, minX: 940, maxX: 1150, speed: 3.1, dir: 1 }
        ]
    },
    // الفصل 8: متاهة الصناديق
    {
        title: "الفصل 8: متاهة الصناديق",
        hint: "استخدم صندوقين: واحد لفتح البوابة وواحد للصعود فوق الحائط العالي",
        goalX: 1480,
        platforms: [
            { x: 0, y: 340, w: 920, h: 60 },
            { x: 920, y: 215, w: 250, h: 185 },
            { x: 1240, y: 300, w: 320, h: 100 }
        ],
        spikes: [],
        boxes: [
            { x: 150, y: 280, w: 50, h: 60, vx: 0, vy: 0 },
            { x: 520, y: 280, w: 50, h: 60, vx: 0, vy: 0 }
        ],
        buttons: [
            { x: 300, y: 332, w: 50, h: 8, gateX: 440, gateY: 200, gateW: 22, gateH: 140, open: false }
        ],
        enemies: []
    },
    // الفصل 9: حافة الهاوية
    {
        title: "الفصل 9: حافة الهاوية",
        hint: "تحدى الحراس والأشواك المتقاربة قبل الوصول لنهاية العالم المظلم",
        goalX: 1550,
        platforms: [
            { x: 0, y: 340, w: 420, h: 60 },
            { x: 490, y: 340, w: 520, h: 60 },
            { x: 1080, y: 290, w: 120, h: 110 },
            { x: 1270, y: 340, w: 360, h: 60 }
        ],
        spikes: [
            { x: 240, y: 325, w: 45, h: 15 },
            { x: 880, y: 325, w: 50, h: 15 }
        ],
        boxes: [],
        buttons: [],
        enemies: [
            { x: 540, y: 305, w: 45, h: 35, minX: 510, maxX: 840, speed: 3.3, dir: 1 },
            { x: 1320, y: 305, w: 45, h: 35, minX: 1290, maxX: 1480, speed: 2.6, dir: 1 }
        ]
    },
    // الفصل 10: نور اللقاء (الفصل الأخير - لقاء الأخت)
    {
        title: "الفصل 10: نور اللقاء 🤍",
        hint: "اللغز الأخير! افتح البوابة، اعبر العنكبوت، وأنقذ أختك في نهاية الطريق",
        goalX: 1650,
        isFinale: true,
        platforms: [
            { x: 0, y: 340, w: 850, h: 60 },
            { x: 920, y: 340, w: 450, h: 60 },
            { x: 1370, y: 220, w: 360, h: 180 }
        ],
        spikes: [
            { x: 520, y: 325, w: 50, h: 15 }
        ],
        boxes: [
            { x: 160, y: 280, w: 50, h: 60, vx: 0, vy: 0 },
            { x: 1020, y: 280, w: 50, h: 60, vx: 0, vy: 0 }
        ],
        buttons: [
            { x: 310, y: 332, w: 50, h: 8, gateX: 450, gateY: 200, gateW: 22, gateH: 140, open: false }
        ],
        enemies: [
            { x: 640, y: 305, w: 45, h: 35, minX: 600, maxX: 810, speed: 3.2, dir: 1 }
        ]
    }
];
// =========================================================
// إدارة قائمة الفصول وفتح الأقفال
// =========================================================
function limboInit() {
    limboStopLoop();
    limboUnlockedChapter = Number(localStorage.getItem('lametna_limbo_unlocked') || 1);
    document.getElementById('limboChaptersView').classList.remove('hidden');
    document.getElementById('limboPlayView').classList.add('hidden');
    limboRenderChaptersGrid();
}

function limboRenderChaptersGrid() {
    const grid = document.getElementById('limboChaptersGrid');
    grid.innerHTML = '';

    LIMBO_CHAPTERS.forEach((ch, idx) => {
        const chapterNum = idx + 1;
        const isUnlocked = chapterNum <= limboUnlockedChapter;
        const isCompleted = chapterNum < limboUnlockedChapter;

        const card = document.createElement('div');
        card.className = 'limbo-chapter-card';
        if (!isUnlocked) card.classList.add('locked');
        if (isCompleted) card.classList.add('completed');

        const statusIcon = !isUnlocked ? '🔒' : isCompleted ? '✅' : '👁️';
        card.innerHTML = `
            <div class="limbo-ch-num">${statusIcon}</div>
            <div class="limbo-ch-name">${ch.title}</div>
            <small style="color: #94a3b8; display:block; margin-top:6px;">
                ${!isUnlocked ? 'أكمل الفصل السابق لفتحه' : isCompleted ? 'مكتمل (اضغط للإعادة)' : 'متاح للعب الآن'}
            </small>
        `;

        card.onclick = () => {
            if (!isUnlocked) {
                if (typeof playSoundEffect === 'function') playSoundEffect('error');
                return;
            }
            if (typeof playSoundEffect === 'function') playSoundEffect('click');
            limboStartChapter(idx);
        };

        grid.appendChild(card);
    });
}

function limboBackToChapters() {
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    limboInit();
}

function limboRestartChapter() {
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    limboStartChapter(limboCurrentChapterIdx);
}

function limboStopLoop() {
    if (limboAnimId) {
        cancelAnimationFrame(limboAnimId);
        limboAnimId = null;
    }
}

// =========================================================
// محرك اللعبة والفيزياء
// =========================================================
let limboState = null;
const limboKeys = { left: false, right: false, up: false, grab: false };

function limboSetupControls() {
    window.onkeydown = (e) => {
        if (document.getElementById('limboPlayView').classList.contains('hidden')) return;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') limboKeys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') limboKeys.right = true;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            e.preventDefault();
            limboKeys.up = true;
        }
        if (e.code === 'Space' || e.code === 'KeyZ' || e.code === 'ShiftLeft') {
            e.preventDefault();
            limboKeys.grab = true;
        }
    };

    window.onkeyup = (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') limboKeys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') limboKeys.right = false;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') limboKeys.up = false;
        if (e.code === 'Space' || e.code === 'KeyZ' || e.code === 'ShiftLeft') limboKeys.grab = false;
    };

    function bindBtn(id, keyName) {
        const btn = document.getElementById(id);
        if (!btn) return;
        const press = (e) => { e.preventDefault(); limboKeys[keyName] = true; btn.classList.add('active-press'); };
        const release = (e) => { e.preventDefault(); limboKeys[keyName] = false; btn.classList.remove('active-press'); };

        btn.onmousedown = press;
        btn.onmouseup = release;
        btn.onmouseleave = release;
        btn.ontouchstart = press;
        btn.ontouchend = release;
    }

    bindBtn('btnLimboLeft', 'left');
    bindBtn('btnLimboRight', 'right');
    bindBtn('btnLimboJump', 'up');
    bindBtn('btnLimboGrab', 'grab');
}

function limboStartChapter(idx) {
    limboStopLoop();
    limboCurrentChapterIdx = idx;
    const ch = LIMBO_CHAPTERS[idx];

    document.getElementById('limboChaptersView').classList.add('hidden');
    document.getElementById('limboPlayView').classList.remove('hidden');
    document.getElementById('limboChapterTitle').textContent = ch.title;

    // نسخ عميق لبيانات الفصل عشان لو اللاعب أعاد المرحلة ترجع الصناديق مكانها
    limboState = {
        player: { x: 60, y: 260, w: 22, h: 42, vx: 0, vy: 0, grounded: false, facing: 1, walkFrame: 0, dead: false, won: false },
        cameraX: 0,
        goalX: ch.goalX,
        isFinale: !!ch.isFinale,
        hint: ch.hint,
        platforms: JSON.parse(JSON.stringify(ch.platforms)),
        spikes: JSON.parse(JSON.stringify(ch.spikes)),
        boxes: JSON.parse(JSON.stringify(ch.boxes)),
        buttons: JSON.parse(JSON.stringify(ch.buttons)),
        enemies: JSON.parse(JSON.stringify(ch.enemies)),
        fogOffset: 0
    };

    limboKeys.left = false;
    limboKeys.right = false;
    limboKeys.up = false;
    limboKeys.grab = false;

    limboSetupControls();
    limboGameLoop();
}
function limboRectIntersect(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function limboUpdatePhysics() {
    if (!limboState || limboState.player.dead || limboState.player.won) return;
    const p = limboState.player;
    const speed = 3.8;

    // حركة اللاعب أفقياً
    if (limboKeys.left) {
        p.vx = -speed;
        p.facing = -1;
        p.walkFrame += 0.25;
    } else if (limboKeys.right) {
        p.vx = speed;
        p.facing = 1;
        p.walkFrame += 0.25;
    } else {
        p.vx = 0;
        p.walkFrame = 0;
    }

    // القفز
    if (limboKeys.up && p.grounded) {
        p.vy = -10.8;
        p.grounded = false;
        if (typeof playTone === 'function') playTone(260, 'sine', 0.1, 0.08);
    }

    // الجاذبية
    p.vy += 0.55;
    if (p.vy > 14) p.vy = 14;

    // 1. تحديث حالة الأزرار والبوابات
    limboState.buttons.forEach(btn => {
        let pressed = limboRectIntersect(p, { x: btn.x, y: btn.y - 6, w: btn.w, h: btn.h + 6 });
        limboState.boxes.forEach(box => {
            if (limboRectIntersect(box, { x: btn.x, y: btn.y - 6, w: btn.w, h: btn.h + 6 })) {
                pressed = true;
            }
        });
        btn.open = pressed;
    });

    // قائمة الأجسام الصلبة (المنصات + البوابات المغلقة)
    const solids = [...limboState.platforms];
    limboState.buttons.forEach(btn => {
        if (!btn.open) {
            solids.push({ x: btn.gateX, y: btn.gateY, w: btn.gateW, h: btn.gateH });
        }
    });

    // 2. سحب ودفع الصناديق
    limboState.boxes.forEach(box => {
        box.vy += 0.55;
        const nearHoriz = Math.abs((p.x + p.w / 2) - (box.x + box.w / 2)) < (p.w / 2 + box.w / 2 + 12);
        const nearVert = Math.abs((p.y + p.h) - (box.y + box.h)) < 15;

        if (limboKeys.grab && nearHoriz && nearVert && p.grounded) {
            box.vx = p.vx * 0.75;
            p.vx = box.vx;
        } else {
            box.vx = 0;
        }

        // حركة الصندوق أفقياً
        box.x += box.vx;
        solids.forEach(s => {
            if (limboRectIntersect(box, s)) {
                if (box.vx > 0) box.x = s.x - box.w;
                else if (box.vx < 0) box.x = s.x + s.w;
            }
        });

        // حركة الصندوق رأسياً
        box.y += box.vy;
        solids.forEach(s => {
            if (limboRectIntersect(box, s)) {
                if (box.vy > 0) {
                    box.y = s.y - box.h;
                    box.vy = 0;
                }
            }
        });
    });
    // 3. حركة اللاعب وتصادمه مع المنصات والصناديق
    const playerSolids = [...solids, ...limboState.boxes];

    p.x += p.vx;
    if (p.x < 0) p.x = 0;
    playerSolids.forEach(s => {
        if (limboRectIntersect(p, s)) {
            if (p.vx > 0) p.x = s.x - p.w;
            else if (p.vx < 0) p.x = s.x + s.w;
        }
    });

    p.y += p.vy;
    p.grounded = false;
    playerSolids.forEach(s => {
        if (limboRectIntersect(p, s)) {
            if (p.vy > 0) {
                p.y = s.y - p.h;
                p.vy = 0;
                p.grounded = true;
            } else if (p.vy < 0) {
                p.y = s.y + s.h;
                p.vy = 0;
            }
        }
    });

    // 4. حركة العناكب/الأعداء
    limboState.enemies.forEach(en => {
        en.x += en.speed * en.dir;
        if (en.x <= en.minX || en.x + en.w >= en.maxX) {
            en.dir *= -1;
        }
        if (limboRectIntersect(p, en)) {
            limboTriggerDeath();
        }
    });

    // 5. فحص السقوط في الهاوية أو لمس الأشواك
    if (p.y > 430) {
        limboTriggerDeath();
        return;
    }
    for (const sp of limboState.spikes) {
        if (limboRectIntersect(p, sp)) {
            limboTriggerDeath();
            return;
        }
    }

    // 6. تحريك الكاميرا بسلاسة مع اللاعب
    const targetCam = p.x - 260;
    limboState.cameraX += (Math.max(0, targetCam) - limboState.cameraX) * 0.1;
    limboState.fogOffset += 0.4;

    // 7. فحص الوصول لنهاية الفصل
    if (p.x >= limboState.goalX) {
        limboTriggerChapterWin();
    }
}

function limboTriggerDeath() {
    if (limboState.player.dead) return;
    limboState.player.dead = true;
    if (typeof playSoundEffect === 'function') playSoundEffect('error');
    setTimeout(() => {
        if (limboState && limboState.player.dead) {
            limboStartChapter(limboCurrentChapterIdx);
        }
    }, 850);
}

function limboTriggerChapterWin() {
    if (limboState.player.won) return;
    limboState.player.won = true;
    if (typeof playSoundEffect === 'function') playSoundEffect('success');

    const nextChapterNum = limboCurrentChapterIdx + 2;
    if (nextChapterNum > limboUnlockedChapter && nextChapterNum <= LIMBO_CHAPTERS.length) {
        limboUnlockedChapter = nextChapterNum;
        localStorage.setItem('lametna_limbo_unlocked', limboUnlockedChapter);
    }

    setTimeout(() => {
        limboStopLoop();
        if (limboCurrentChapterIdx + 1 >= LIMBO_CHAPTERS.length) {
            triggerCelebration('بطل رحلة الظلال 🤍', [
                { name: 'أنقذت أختك وأكملت القصة', score: 10 },
                { name: 'الفصول المكتملة', score: 10 }
            ]);
            limboInit();
        } else {
            limboStartChapter(limboCurrentChapterIdx + 1);
        }
    }, 1100);
}
// =========================================================
// الرسم السينمائي (أبيض وأسود + ظلال + ضباب)
// =========================================================
function limboDrawScene() {
    const canvas = document.getElementById('limboCanvas');
    if (!canvas || !limboState) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const camX = limboState.cameraX;

    // 1. خلفية متدرجة رمادية داكنة (أجواء Limbo)
    const bgGrad = ctx.createRadialGradient(W / 2, H / 2 - 40, 40, W / 2, H / 2, W * 0.75);
    bgGrad.addColorStop(0, '#4b5563');
    bgGrad.addColorStop(0.55, '#1f2937');
    bgGrad.addColorStop(1, '#030712');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. أشجار خلفية ضبابية (Parallax)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    for (let i = 0; i < 18; i++) {
        const treeX = ((i * 190 - camX * 0.35) % (W + 300)) - 100;
        ctx.fillRect(treeX, 0, 26 + (i % 3) * 12, H);
    }

    ctx.save();
    ctx.translate(-camX, 0);

    // 3. رسم المنصات والأرضيات السوداء
    ctx.fillStyle = '#050505';
    limboState.platforms.forEach(pl => {
        ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(pl.x, pl.y, pl.w, 3);
        ctx.fillStyle = '#050505';
    });

    // 4. رسم الأشواك الحادة
    ctx.fillStyle = '#000000';
    limboState.spikes.forEach(sp => {
        const count = Math.floor(sp.w / 10);
        for (let i = 0; i < count; i++) {
            ctx.beginPath();
            ctx.moveTo(sp.x + i * 10, sp.y + sp.h);
            ctx.lineTo(sp.x + i * 10 + 5, sp.y);
            ctx.lineTo(sp.x + i * 10 + 10, sp.y + sp.h);
            ctx.closePath();
            ctx.fill();
        }
    });

    // 5. رسم الأزرار والبوابات
    limboState.buttons.forEach(btn => {
        ctx.fillStyle = btn.open ? '#9ca3af' : '#ffffff';
        ctx.fillRect(btn.x, btn.open ? btn.y + 4 : btn.y, btn.w, btn.open ? 4 : btn.h);

        if (!btn.open) {
            ctx.fillStyle = '#000000';
            ctx.fillRect(btn.gateX, btn.gateY, btn.gateW, btn.gateH);
            ctx.strokeStyle = '#6b7280';
            ctx.lineWidth = 2;
            ctx.strokeRect(btn.gateX, btn.gateY, btn.gateW, btn.gateH);
        }
    });

    // 6. رسم الصناديق الخشبية
    limboState.boxes.forEach(box => {
        ctx.fillStyle = '#111827';
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.strokeStyle = '#9ca3af';
        ctx.lineWidth = 2;
        ctx.strokeRect(box.x, box.y, box.w, box.h);
        ctx.beginPath();
        ctx.moveTo(box.x, box.y);
        ctx.lineTo(box.x + box.w, box.y + box.h);
        ctx.stroke();
    });

    // 7. رسم العناكب العملاقة
    limboState.enemies.forEach(en => {
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.ellipse(en.x + en.w / 2, en.y + en.h / 2, en.w / 2, en.h / 2.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // أرجل العنكبوت
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        for (let l = -1; l <= 1; l += 2) {
            for (let k = 0; k < 3; k++) {
                ctx.beginPath();
                ctx.moveTo(en.x + en.w / 2, en.y + en.h / 2);
                ctx.lineTo(en.x + en.w / 2 + l * (18 + k * 6), en.y + en.h);
                ctx.stroke();
            }
        }
        // عيون حمراء/بيضاء شريرة
        ctx.fillStyle = '#f87171';
        ctx.fillRect(en.x + (en.dir > 0 ? en.w - 12 : 6), en.y + 10, 4, 4);
    });

    // 8. رسم بوابة النور أو الأخت في نهاية الفصل
    const gx = limboState.goalX;
    const gy = limboState.isFinale ? 180 : 300;
    const glow = ctx.createRadialGradient(gx + 15, gy + 20, 5, gx + 15, gy + 20, 75);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx + 15, gy + 20, 75, 0, Math.PI * 2);
    ctx.fill();

    if (limboState.isFinale) {
        // رسم الأخت الصغيرة في نهاية الفصل 10
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(gx + 15, gy + 8, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gx + 15, gy + 16);
        ctx.lineTo(gx + 4, gy + 40);
        ctx.lineTo(gx + 26, gy + 40);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx + 10, gy + 6, 3, 3);
    }

    // 9. رسم الولد البطل بعيونه البيضاء المضيئة
    const p = limboState.player;
    if (!p.dead) {
        ctx.fillStyle = '#000000';
        // الجسم
        ctx.fillRect(p.x + 4, p.y + 16, 14, 18);
        // الرأس
        ctx.beginPath();
        ctx.arc(p.x + 11, p.y + 10, 9, 0, Math.PI * 2);
        ctx.fill();

        // الأرجل المتحركة
        const legSwing = Math.sin(p.walkFrame) * 5;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p.x + 8, p.y + 33);
        ctx.lineTo(p.x + 8 + legSwing, p.y + p.h);
        ctx.moveTo(p.x + 14, p.y + 33);
        ctx.lineTo(p.x + 14 - legSwing, p.y + p.h);
        ctx.stroke();

        // العيون البيضاء المنورة
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 8;
        const eyeOffsetX = p.facing === 1 ? 13 : 4;
        ctx.fillRect(p.x + eyeOffsetX, p.y + 8, 3, 3);
        ctx.fillRect(p.x + eyeOffsetX + 4, p.y + 8, 3, 3);
        ctx.shadowBlur = 0;
    }

    ctx.restore();

    // 10. تلميح الفصل في أعلى الشاشة
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = 'bold 14px Cairo';
    ctx.textAlign = 'center';
    ctx.fillText(limboState.hint, W / 2, 26);

    // 11. إطار سينمائي داكن (Vignette)
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.75)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
}

function limboGameLoop() {
    limboUpdatePhysics();
    limboDrawScene();
    limboAnimId = requestAnimationFrame(limboGameLoop);
}
