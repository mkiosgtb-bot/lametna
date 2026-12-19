/* =========================================================
   ملف js/games-group1.js
   1. برة السالفة (200 حيوان + ملابس)
   2. عجلة الحقيقة والتحدي
   3. القنبلة الموقوتة
   4. أتوبيس كومبليت
========================================================= */

/* =========================================================
   1. لعبة برة السالفة
========================================================= */
const BARA_ANIMALS = [
    "أسد", "نمر", "فهد", "زرافة", "فيل", "وحيد القرن", "فرس النهر", "حمار وحشي", "غزال", "ظبي",
    "كنغر", "كوالا", "باندا", "دب بني", "دب قطبي", "ذئب", "ثعلب", "ضبع", "ابن آوى", "قرد",
    "شمبانزي", "غوريلا", "إنسان الغاب", "نسناس", "ليمور", "كسلان", "آكل النمل", "مدرع", "قنفذ", "سنجاب",
    "أرنب", "فأر", "جرذ", "هامستر", "خفاش", "حصان", "حمار", "بغل", "جمل", "لاما",
    "ألبكة", "بقرة", "ثور", "جاموس", "خروف", "ماعز", "خنزير", "كلب", "قطة", "نمس",
    "ابن عرس", "ظربان", "راكون", "قندس", "ثعلب الماء", "فقمة", "أسد البحر", "فظ", "حوت أزرق", "دولفين",
    "قرش", "أخطبوط", "حبار", "قنديل البحر", "نجم البحر", "سرطان البحر", "جمبري", "استاكوزا", "سلحفاة بحرية", "سلحفاة برية",
    "تمساح", "قاطور", "ثعبان", "كوبرا", "أفعى", "حرباء", "سحلية", "إغوانا", "ضفدع", "علجوم",
    "سمندل", "نسر", "صقر", "بومة", "غراب", "حمامة", "يمامة", "عصفور", "كناري", "ببغاء",
    "طاووس", "نعامة", "بطريق", "فلامنجو", "بجع", "لقلق", "مالك الحزين", "نورس", "بطة", "وزة",
    "دجاجة", "ديك", "ديك رومي", "سمان", "هدهد", "نقار الخشب", "طوقان", "كاكادو", "خفاش الفاكهة", "نحلة",
    "دبور", "نملة", "فراشة", "عسوس", "خنفساء", "دعسوقة", "جراد", "صرصور", "ذباب", "بعوضة",
    "عنكبوت", "عقرب", "دودة الأرض", "حلزون", "محار", "إسفنج البحر", "شقائق النعمان", "حصان البحر", "سمك السلمون", "سمك التونة",
    "سمك البلطي", "سمك البوري", "سمك المهرج", "سمك الراي", "سمك أبو سيف", "ثعبان البحر", "كركدن", "وعل", "مها", "ثور المسك",
    "بيسون", "ياك", "تابير", "خنزير بري", "وشق", "كوجر", "جاغوار", "نمر الثلوج", "فهد الصياد", "عناق الأرض",
    "سرفال", "قط بري", "ثعلب الفنك", "ثعلب القطب", "ذئب رمادي", "كلب بري أفريقي", "منك", "غرير", "شره", "مرتم",
    "شيهم", "شينشيلا", "خنزير غينيا", "يربوع", "خلد", "زغبة", "كابيبارا", "مرموط", "كلب البراري", "سنجاب طائر",
    "طائر الطنان", "طائر الكيوي", "إيمو", "كاسواري", "بوم الثلج", "شاهين", "عقاب", "كندور", "غاق", "أطيش",
    "بطريق إمبراطور", "أبو منجل", "كروان", "قطا", "حجل", "دراج", "زرزور", "بلبل", "حسون", "سنونو",
    "خطاف", "أبو الحناء", "عقعق", "قيق", "طيور الجنة", "ببغاء المكاو", "درة", "كروان أسترالي", "وز عراقي", "تم"
];

const BARA_CLOTHES = [
    "قميص", "تيشيرت", "بنطلون جينز", "بنطلون قماش", "جاكيت", "معطف", "بلوفر", "سويتشيرت", "بدلة", "فستان",
    "جيبة", "بلوزة", "شورت", "بيجامة", "روب", "عباية", "جلباب", "طرحة", "شال", "كوفية",
    "قبعة", "كاب", "حزام", "ربطة عنق", "فيونكة", "شراب", "حذاء رياضي", "حذاء كلاسيك", "صندل", "شبشب",
    "بوت", "قفازات", "نظارة شمس", "ساعة يد", "صديري", "ترينج", "مايوه", "مريلة مطبخ", "زي مدرسي", "بالطو طبيب"
];

let baraPlayers = [];
let baraCategory = 'animals';
let baraTotalRounds = 3;
let baraCurrentRound = 1;
let baraScores = {};
let baraSecretWord = '';
let baraSpyIndex = -1;
let baraRevealIdx = 0;
let baraQuestionPairs = [];
let baraQuestionIdx = 0;
let baraVoterIdx = 0;
let baraVotes = {};

function baraAddPlayer() {
    const input = document.getElementById('baraPlayerInput');
    const name = input.value.trim();
    if (!name || baraPlayers.includes(name)) return;
    playSoundEffect('click');
    baraPlayers.push(name);
    input.value = '';
    baraRenderPlayers();
}

function baraRemovePlayer(idx) {
    playSoundEffect('click');
    baraPlayers.splice(idx, 1);
    baraRenderPlayers();
}

function baraRenderPlayers() {
    const container = document.getElementById('baraPlayersList');
    container.innerHTML = baraPlayers.map((p, i) =>
        `<div class="player-tag">${p} <span onclick="baraRemovePlayer(${i})">✖</span></div>`
    ).join('');
}

function baraSelectCat(cat, btn) {
    playSoundEffect('click');
    baraCategory = cat;
    document.querySelectorAll('[data-bara-cat]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function baraSelectRounds(num, btn) {
    playSoundEffect('click');
    baraTotalRounds = num;
    document.querySelectorAll('[data-bara-rounds]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function baraStartGame() {
    if (baraPlayers.length < 3) {
        alert('لازم تضيف 3 لاعبين على الأقل عشان تبدأ اللعبة!');
        return;
    }
    playSoundEffect('click');
    baraCurrentRound = 1;
    baraScores = {};
    baraPlayers.forEach(p => baraScores[p] = 0);

    document.getElementById('baraSetup').classList.add('hidden');
    baraPrepareRound();
}

function baraPrepareRound() {
    if (baraCurrentRound > baraTotalRounds) {
        const standings = baraPlayers
            .map(name => ({ name, score: baraScores[name] }))
            .sort((a, b) => b.score - a.score);
        triggerCelebration(standings[0].name, standings);
        return;
    }

    const pool = baraCategory === 'animals' ? BARA_ANIMALS : BARA_CLOTHES;
    baraSecretWord = pool[Math.floor(Math.random() * pool.length)];
    baraSpyIndex = Math.floor(Math.random() * baraPlayers.length);
    baraRevealIdx = 0;

    document.getElementById('baraRoundSummary').classList.add('hidden');
    document.getElementById('baraReveal').classList.remove('hidden');
    document.getElementById('baraRoundBadge').textContent = `الجولة ${baraCurrentRound} من ${baraTotalRounds}`;
    baraSetupRevealStep();
}
function baraSetupRevealStep() {
    document.getElementById('baraCurrentRevealName').textContent = baraPlayers[baraRevealIdx];
    document.getElementById('baraRoleBox').classList.add('hidden');
    document.getElementById('baraShowRoleBtn').classList.remove('hidden');
    document.getElementById('baraNextRevealBtn').classList.add('hidden');
}

function baraShowRole() {
    playSoundEffect('click');
    const roleBox = document.getElementById('baraRoleBox');
    if (baraRevealIdx === baraSpyIndex) {
        roleBox.innerHTML = `🕵️‍♂️ إنت <span class="danger-text">برة السالفة (الجاسوس)</span>!<br><small>حاول تفهم الكلمة من أسئلة صحابك من غير ما يكشفوك</small>`;
    } else {
        roleBox.innerHTML = `✅ إنت <span class="highlight">جوه السالفة</span>!<br>الكلمة هي: <span class="highlight-name">${baraSecretWord}</span>`;
    }
    roleBox.classList.remove('hidden');
    document.getElementById('baraShowRoleBtn').classList.add('hidden');
    document.getElementById('baraNextRevealBtn').classList.remove('hidden');
}

function baraNextReveal() {
    playSoundEffect('click');
    baraRevealIdx++;
    if (baraRevealIdx < baraPlayers.length) {
        baraSetupRevealStep();
    } else {
        baraStartQuestions();
    }
}

function baraStartQuestions() {
    document.getElementById('baraReveal').classList.add('hidden');
    document.getElementById('baraQuestions').classList.remove('hidden');

    baraQuestionPairs = [];
    for (let roundPass = 0; roundPass < 2; roundPass++) {
        const shuffled = [...baraPlayers].sort(() => Math.random() - 0.5);
        for (let i = 0; i < shuffled.length; i++) {
            const asker = shuffled[i];
            const asked = shuffled[(i + 1) % shuffled.length];
            baraQuestionPairs.push({ asker, asked });
        }
    }

    baraQuestionIdx = 0;
    baraRenderQuestionPair();
}

function baraRenderQuestionPair() {
    const pair = baraQuestionPairs[baraQuestionIdx];
    document.getElementById('baraAsker').textContent = pair.asker;
    document.getElementById('baraAsked').textContent = pair.asked;
    document.getElementById('baraQuestionCounter').textContent = `سؤال ${baraQuestionIdx + 1} من ${baraQuestionPairs.length}`;
}

function baraNextQuestion() {
    playSoundEffect('click');
    baraQuestionIdx++;
    if (baraQuestionIdx < baraQuestionPairs.length) {
        baraRenderQuestionPair();
    } else {
        baraStartVoting();
    }
}

function baraStartVoting() {
    playSoundEffect('click');
    document.getElementById('baraQuestions').classList.add('hidden');
    document.getElementById('baraVoting').classList.remove('hidden');
    baraVoterIdx = 0;
    baraVotes = {};
    baraRenderVoterStep();
}

function baraRenderVoterStep() {
    const voter = baraPlayers[baraVoterIdx];
    document.getElementById('baraVoterName').textContent = voter;
    const optionsBox = document.getElementById('baraVoteOptions');
    optionsBox.innerHTML = '';

    baraPlayers.forEach((candidate, idx) => {
        if (candidate === voter) return;
        const btn = document.createElement('button');
        btn.textContent = candidate;
        btn.onclick = () => baraCastVote(voter, idx);
        optionsBox.appendChild(btn);
    });
}

function baraCastVote(voter, suspectedIdx) {
    playSoundEffect('click');
    baraVotes[voter] = suspectedIdx;
    baraVoterIdx++;
    if (baraVoterIdx < baraPlayers.length) {
        baraRenderVoterStep();
    } else {
        baraStartSpyGuess();
    }
}

function baraStartSpyGuess() {
    document.getElementById('baraVoting').classList.add('hidden');
    document.getElementById('baraSpyGuess').classList.remove('hidden');

    const spyName = baraPlayers[baraSpyIndex];
    document.getElementById('baraSpyRevealName').textContent = spyName;

    const pool = baraCategory === 'animals' ? BARA_ANIMALS : BARA_CLOTHES;
    const distractors = pool.filter(w => w !== baraSecretWord).sort(() => Math.random() - 0.5).slice(0, 7);
    const choices = [baraSecretWord, ...distractors].sort(() => Math.random() - 0.5);

    const grid = document.getElementById('baraGuessOptions');
    grid.innerHTML = '';
    choices.forEach(word => {
        const btn = document.createElement('button');
        btn.textContent = word;
        btn.onclick = () => baraFinishRound(word === baraSecretWord);
        grid.appendChild(btn);
    });
}

function baraFinishRound(spyGuessedRight) {
    document.getElementById('baraSpyGuess').classList.add('hidden');
    document.getElementById('baraRoundSummary').classList.remove('hidden');

    const spyName = baraPlayers[baraSpyIndex];
    let correctVoters = [];

    baraPlayers.forEach(player => {
        if (player !== spyName && baraVotes[player] === baraSpyIndex) {
            baraScores[player] += 100;
            correctVoters.push(player);
        }
    });

    if (spyGuessedRight) {
        baraScores[spyName] += 100;
        playSoundEffect('success');
    } else {
        playSoundEffect('error');
    }

    const summaryEl = document.getElementById('baraSummaryText');
    summaryEl.innerHTML = `
        الكلمة كانت: <strong class="highlight">${baraSecretWord}</strong><br>
        اللي عرفوا الجاسوس (+100 نقطة): <strong>${correctVoters.length ? correctVoters.join('، ') : 'محدش!'}</strong><br>
        تخمين الجاسوس (${spyName}): <strong>${spyGuessedRight ? 'صح (+100 نقطة) ✅' : 'غلط ❌'}</strong>
    `;

    const board = document.getElementById('baraScoreBoard');
    board.innerHTML = baraPlayers
        .map(p => ({ name: p, score: baraScores[p] }))
        .sort((a, b) => b.score - a.score)
        .map(item => `<div class="score-row"><span>${item.name}</span><span>${item.score} نقطة</span></div>`)
        .join('');

    baraCurrentRound++;
    document.getElementById('baraNextRoundBtn').textContent =
        baraCurrentRound > baraTotalRounds ? 'عرض البطل والاحتفال 🏆' : 'الجولة التالية ➡️';
}
/* =========================================================
   6. لعبة عجلة الحقيقة والتحدي
========================================================= */
let wheelPlayers = [];
let wheelRotation = 0;
let wheelIsSpinning = false;
let wheelCurrentTargetIdx = -1;

function wheelAddPlayer() {
    const input = document.getElementById('wheelPlayerInput');
    const name = input.value.trim();
    if (!name || wheelPlayers.some(p => p.name === name)) return;
    playSoundEffect('click');
    wheelPlayers.push({ name, score: 500, eliminated: false });
    input.value = '';
    wheelRenderSetupList();
}

function wheelRemovePlayer(idx) {
    playSoundEffect('click');
    wheelPlayers.splice(idx, 1);
    wheelRenderSetupList();
}

function wheelRenderSetupList() {
    document.getElementById('wheelPlayersList').innerHTML = wheelPlayers.map((p, i) =>
        `<div class="player-tag">${p.name} <span onclick="wheelRemovePlayer(${i})">✖</span></div>`
    ).join('');
}

function wheelStartGame() {
    if (wheelPlayers.length < 2) {
        alert('أضف لاعبين على الأقل عشان العجلة تشتغل!');
        return;
    }
    playSoundEffect('click');
    wheelPlayers.forEach(p => { p.score = 500; p.eliminated = false; });
    wheelRotation = 0;

    document.getElementById('wheelSetup').classList.add('hidden');
    document.getElementById('wheelPlay').classList.remove('hidden');
    document.getElementById('wheelResultCard').classList.add('hidden');
    document.getElementById('wheelEliminationAlert').classList.add('hidden');

    wheelUpdateScoreboard();
    wheelDrawCanvas();
}

function wheelGetActivePlayers() {
    return wheelPlayers.filter(p => !p.eliminated);
}

function wheelDrawCanvas() {
    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    const active = wheelGetActivePlayers();
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = cx - 8;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (active.length === 0) return;

    const sliceColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
    const sliceAngle = (Math.PI * 2) / active.length;

    active.forEach((player, i) => {
        const startAngle = wheelRotation + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = sliceColors[i % sliceColors.length];
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px Cairo';
        ctx.fillText(player.name, radius - 22, 6);
        ctx.restore();
    });
}

function wheelSpin() {
    const active = wheelGetActivePlayers();
    if (wheelIsSpinning || active.length < 2) return;

    wheelIsSpinning = true;
    document.getElementById('wheelResultCard').classList.add('hidden');
    document.getElementById('wheelEliminationAlert').classList.add('hidden');

    const extraSpins = (Math.random() * 4 + 5) * Math.PI * 2;
    const targetRotation = wheelRotation + extraSpins;
    const duration = 3000;
    const startTime = performance.now();
    const startRot = wheelRotation;

    function animateSpin(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);

        wheelRotation = startRot + (targetRotation - startRot) * easeOut;
        wheelDrawCanvas();

        if (Math.floor(wheelRotation * 3) !== Math.floor((wheelRotation - 0.1) * 3)) {
            playSoundEffect('tick');
        }

        if (progress < 1) {
            requestAnimationFrame(animateSpin);
        } else {
            wheelIsSpinning = false;
            wheelPickPair();
        }
    }

    requestAnimationFrame(animateSpin);
}

function wheelPickPair() {
    const active = wheelGetActivePlayers();
    const sliceAngle = (Math.PI * 2) / active.length;
    let normalizedAngle = (-Math.PI / 2 - wheelRotation) % (Math.PI * 2);
    if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;

    const askerActiveIdx = Math.floor(normalizedAngle / sliceAngle) % active.length;
    const asker = active[askerActiveIdx];

    const possibleTargets = active.filter((_, idx) => idx !== askerActiveIdx);
    const target = possibleTargets[Math.floor(Math.random() * possibleTargets.length)];

    wheelCurrentTargetIdx = wheelPlayers.findIndex(p => p.name === target.name);

    document.getElementById('wheelAskerName').textContent = asker.name;
    document.getElementById('wheelTargetName').textContent = target.name;
    document.getElementById('wheelResultCard').classList.remove('hidden');
    playSoundEffect('success');
}

function wheelHandleAction(completed) {
    if (wheelCurrentTargetIdx === -1) return;
    const targetPlayer = wheelPlayers[wheelCurrentTargetIdx];
    const alertBox = document.getElementById('wheelEliminationAlert');

    if (completed) {
        targetPlayer.score += 10;
        playSoundEffect('success');
        alertBox.classList.add('hidden');
    } else {
        targetPlayer.score = Math.max(0, targetPlayer.score - 100);
        playSoundEffect('error');

        if (targetPlayer.score === 0) {
            targetPlayer.eliminated = true;
            alertBox.textContent = `🚫 تم إقصاء (${targetPlayer.name}) لوصول رصيده إلى 0 نقطة!`;
            alertBox.classList.remove('hidden');
        }
    }

    document.getElementById('wheelResultCard').classList.add('hidden');
    wheelCurrentTargetIdx = -1;
    wheelUpdateScoreboard();
    wheelDrawCanvas();

    const remaining = wheelGetActivePlayers();
    if (remaining.length === 1) {
        setTimeout(() => wheelEndGame(), 900);
    }
}

function wheelUpdateScoreboard() {
    const sorted = [...wheelPlayers].sort((a, b) => b.score - a.score);
    document.getElementById('wheelScoreboard').innerHTML = sorted.map(p =>
        `<div class="score-row ${p.eliminated ? 'eliminated' : ''}">
            <span>${p.name} ${p.eliminated ? '(مُقصى)' : ''}</span>
            <span>${p.score} نقطة</span>
        </div>`
    ).join('');
}

function wheelEndGame() {
    const standings = [...wheelPlayers]
        .sort((a, b) => b.score - a.score)
        .map(p => ({ name: p.name, score: p.score }));
    triggerCelebration(standings[0].name, standings);
}
/* =========================================================
   7. لعبة القنبلة الموقوتة (600 سؤال متنوع)
========================================================= */
const BOMB_PROMPTS = [
    "اذكر اسم حيوان مفترس", "اذكر أكلة مصرية شعبية", "اذكر بلد في قارة أفريقيا",
    "اذكر فاكهة صيفية", "اذكر اسم نادي كرة قدم عالمي", "اذكر حاجة بتطير في السما",
    "اذكر اسم فيلم مصري كوميدي", "اذكر لون من ألوان قوس قزح", "اذكر مهنة من المهن",
    "اذكر حاجة موجودة في المطبخ", "اذكر نوع من أنواع السيارات", "اذكر اسم عاصمة عربية",
    "اذكر رياضة أولمبية", "اذكر حيوان بيعيش في البحر", "اذكر اسم نجم كرة قدم مشهور",
    "اذكر خضار بيستخدم في السلطة", "اذكر وسيلة مواصلات", "اذكر حاجة بنلبسها في الشتاء",
    "اذكر اسم مسلسل مصري مشهور", "اذكر دولة أوروبية", "اذكر اسم ولد بحرف الميم",
    "اذكر اسم بنت بحرف السين", "اذكر مدينة مصرية ساحلية", "اذكر حيوان أليف",
    "اذكر طائر لا يطير", "اذكر مشروب ساخن", "اذكر عصير فريش",
    "اذكر نوع حلويات شرقية", "اذكر نوع شوكولاتة مشهور", "اذكر اسم كوكب في المجموعة الشمسية",
    "اذكر أداة موسيقية", "اذكر اسم ممثل مصري كوميدي", "اذكر اسم ممثلة مصرية",
    "اذكر اسم مغني عربي", "اذكر لغة أجنبية", "اذكر عملة دولة",
    "اذكر اسم بحر أو محيط", "اذكر اسم نهر في العالم", "اذكر حاجة موجودة في الحمام",
    "اذكر حاجة موجودة في غرفة النوم", "اذكر حاجة في شنطة المدرسة", "اذكر مادة دراسية",
    "اذكر حيوان بحرف الألف", "اذكر حيوان بحرف الباء", "اذكر حيوان بحرف التاء",
    "اذكر حيوان بحرف الجيم", "اذكر حيوان بحرف الحاء", "اذكر حيوان بحرف الدال",
    "اذكر حيوان بحرف الراء", "اذكر حيوان بحرف السين", "اذكر حيوان بحرف الشين",
    "اذكر حيوان بحرف العين", "اذكر حيوان بحرف الفاء", "اذكر حيوان بحرف القاف",
    "اذكر حيوان بحرف الكاف", "اذكر حيوان بحرف اللام", "اذكر حيوان بحرف الميم",
    "اذكر حيوان بحرف النون", "اذكر اسم ولد بحرف الألف", "اذكر اسم ولد بحرف الباء",
    "اذكر اسم ولد بحرف التاء", "اذكر اسم ولد بحرف الجيم", "اذكر اسم ولد بحرف الحاء",
    "اذكر اسم ولد بحرف الخاء", "اذكر اسم ولد بحرف الدال", "اذكر اسم ولد بحرف الراء",
    "اذكر اسم ولد بحرف الزين", "اذكر اسم ولد بحرف السين", "اذكر اسم ولد بحرف الشين",
    "اذكر اسم ولد بحرف الصاد", "اذكر اسم ولد بحرف الطاء", "اذكر اسم ولد بحرف العين",
    "اذكر اسم ولد بحرف الفاء", "اذكر اسم ولد بحرف القاف", "اذكر اسم ولد بحرف الكاف",
    "اذكر اسم ولد بحرف اللام", "اذكر اسم ولد بحرف النون", "اذكر اسم ولد بحرف الهاء",
    "اذكر اسم ولد بحرف الواو", "اذكر اسم ولد بحرف الياء", "اذكر اسم بنت بحرف الألف",
    "اذكر اسم بنت بحرف الباء", "اذكر اسم بنت بحرف التاء", "اذكر اسم بنت بحرف الجيم",
    "اذكر اسم بنت بحرف الحاء", "اذكر اسم بنت بحرف الدال", "اذكر اسم بنت بحرف الراء",
    "اذكر اسم بنت بحرف الزين", "اذكر اسم بنت بحرف الشين", "اذكر اسم بنت بحرف الصاد",
    "اذكر اسم بنت بحرف العين", "اذكر اسم بنت بحرف الفاء", "اذكر اسم بنت بحرف القاف",
    "اذكر اسم بنت بحرف الكاف", "اذكر اسم بنت بحرف اللام", "اذكر اسم بنت بحرف الميم",
    "اذكر اسم بنت بحرف النون", "اذكر اسم بنت بحرف الهاء", "اذكر اسم بنت بحرف الياء",
    "اذكر أكلة بحرف الكاف", "اذكر أكلة بحرف الميم", "اذكر أكلة بحرف الباء",
    "اذكر أكلة بحرف الفاء", "اذكر أكلة بحرف السين", "اذكر أكلة بحرف الشين",
    "اذكر أكلة بحرف الطاء", "اذكر أكلة بحرف العين", "اذكر أكلة بحرف القاف",
    "اذكر فاكهة بحرف التاء", "اذكر فاكهة بحرف الميم", "اذكر فاكهة بحرف الباء",
    "اذكر فاكهة بحرف الخاء", "اذكر فاكهة بحرف الرء", "اذكر فاكهة بحرف العين",
    "اذكر فاكهة بحرف الفاء", "اذكر فاكهة بحرف الكاف", "اذكر فاكهة بحرف اللام",
    "اذكر بلد بحرف الألف", "اذكر بلد بحرف الباء", "اذكر بلد بحرف التاء",
    "اذكر بلد بحرف الجيم", "اذكر بلد بحرف السين", "اذكر بلد بحرف الشين",
    "اذكر بلد بحرف الصاد", "اذكر بلد بحرف العين", "اذكر بلد بحرف الفاء",
    "اذكر بلد بحرف القاف", "اذكر بلد بحرف الكاف", "اذكر بلد بحرف اللام",
    "اذكر بلد بحرف الميم", "اذكر بلد بحرف النون", "اذكر بلد بحرف الهاء",
    "اذكر بلد بحرف الياء", "اذكر حيوان له قرون", "اذكر حيوان بيعيش في الصحراء",
    "اذكر حيوان بيعيش في القطب المتجمد", "اذكر حيوان بياكل العشب", "اذكر حيوان بيزحف على بطنه",
    "اذكر حشرة بتطير", "اذكر حشرة ملهاش جناحات", "اذكر سمكة بتتأكل",
    "اذكر طائر جارح", "اذكر حيوان سريع جداً", "اذكر حيوان بطيء جداً",
    "اذكر حيوان حجمه ضخم", "اذكر حيوان حجمه صغير جداً", "اذكر حيوان له ذيل طويل",
    "اذكر حيوان فروه ناعم", "اذكر اسم نادي مصري", "اذكر اسم نادي إنجليزي",
    "اذكر اسم نادي إسباني", "اذكر اسم نادي إيطالي", "اذكر اسم نادي ألماني",
    "اذكر اسم نادي فرنسي", "اذكر اسم نادي سعودي", "اذكر اسم منتخب عربي",
    "اذكر اسم منتخب أوروبي", "اذكر اسم منتخب في أمريكا الجنوبية", "اذكر اسم حارس مرمى مشهور",
    "اذكر اسم مدرب كرة قدم", "اذكر اسم ملعب كرة قدم", "اذكر بطولة كرة قدم",
    "اذكر أداة رياضية", "اذكر رياضة مائية", "اذكر رياضة قتالية",
    "اذكر رياضة بتتلعب بالمضرب", "اذكر رياضة شتوية", "اذكر حاجة بتشتغل بالكهرباء",
    "اذكر حاجة بتشتغل بالبطارية", "اذكر تطبيق على الموبايل", "اذكر موقع تواصل اجتماعي",
    "اذكر ماركة موبايلات", "اذكر ماركة لابتوب", "اذكر ماركة ملابس رياضية",
    "اذكر ماركة ساعات", "اذكر ماركة عطور", "اذكر حاجة لونها أحمر",
    "اذكر حاجة لونها أخضر", "اذكر حاجة لونها أزرق", "اذكر حاجة لونها أصفر",
    "اذكر حاجة لونها أسود", "اذكر حاجة لونها أبيض", "اذكر حاجة لونها برتقالي",
    "اذكر حاجة لونها بنفسجي", "اذكر حاجة لونها بني", "اذكر حاجة شكلها دائري",
    "اذكر حاجة شكلها مربع", "اذكر حاجة شكلها مثلث", "اذكر حاجة مصنوعة من الخشب",
    "اذكر حاجة مصنوعة من الحديد", "اذكر حاجة مصنوعة من البلاستيك", "اذكر حاجة مصنوعة من الزجاج",
    "اذكر حاجة مصنوعة من القماش", "اذكر حاجة مصنوعة من الورق", "اذكر حاجة مصنوعة من الجلد",
    "اذكر حاجة بتدوب في المية", "اذكر حاجة بتطفو فوق المية", "اذكر حاجة بتغرق في المية",
    "اذكر حاجة ساقعة جداً", "اذكر حاجة سخنة جداً", "اذكر حاجة طعمها مسكر",
    "اذكر حاجة طعمها حادق", "اذكر حاجة طعمها حامض", "اذكر حاجة طعمها مر",
    "اذكر حاجة ريحتها حلوة", "اذكر حاجة صوتها عالي", "اذكر حاجة وزنها تقيل جداً",
    "اذكر حاجة وزنها خفيف جداً", "اذكر اسم شارع مشهور في مصر", "اذكر اسم محافظة مصرية",
    "اذكر اسم حي في القاهرة", "اذكر اسم حي في الإسكندرية", "اذكر اسم معلم سياحي في مصر",
    "اذكر اسم معلم سياحي في العالم", "اذكر اسم مطار دولي", "اذكر اسم قناة تلفزيونية",
    "اذكر اسم برنامج تلفزيوني", "اذكر اسم كرتون أطفال", "اذكر اسم بطل خارق",
    "اذكر اسم لعبة فيديو مشهورة", "اذكر اسم لعبة شعبية قديمة", "اذكر اسم كتاب أو رواية",
    "اذكر اسم شاعر عربي", "اذكر اسم عالم مشهور", "اذكر اسم مخترع",
    "اذكر اسم رئيس أو زعيم تاريخي", "اذكر اسم غزوة أو معركة تاريخية", "اذكر اسم سورة في القرآن",
    "اذكر اسم نبي من الأنبياء", "اذكر اسم صحابي", "اذكر اسم شهر هجري",
    "اذكر اسم شهر ميلادي", "اذكر اسم يوم من أيام الأسبوع", "اذكر فصل من فصول السنة",
    "اذكر ظاهرة طبيعية", "اذكر نوع من أنواع الصخور أو المعادن", "اذكر عنصر كيميائي",
    "اذكر عضو من أعضاء جسم الإنسان", "اذكر عظمة في جسم الإنسان", "اذكر حاسة من الحواس",
    "اذكر مرض شائع", "اذكر تخصص طبي", "اذكر دواء مشهور",
    "اذكر أداة عند الدكتور", "اذكر أداة عند النجار", "اذكر أداة عند الحداد",
    "اذكر أداة عند السباك", "اذكر أداة عند الكهربائي", "اذكر أداة عند الحلاق",
    "اذكر أداة عند الخياط", "اذكر أداة عند الرسام", "اذكر أداة عند المهندس",
    "اذكر أداة عند الفلاح", "اذكر حاجة في العربية", "اذكر جزء في الموتور",
    "اذكر إشارة مرور", "اذكر اسم بنك في مصر", "اذكر اسم شركة اتصالات",
    "اذكر اسم سوبر ماركت كبير", "اذكر اسم مطعم وجبات سريعة", "اذكر نوع بيتزا",
    "اذكر نوع ساندوتش", "اذكر نوع مكرونة", "اذكر نوع شوربة",
    "اذكر نوع جبنة", "اذكر نوع مخلل", "اذكر نوع مكسرات",
    "اذكر نوع توابل أو بهارات", "اذكر نوع أعشاب", "اذكر نوع ورد أو زهور",
    "اذكر نوع شجرة", "اذكر حاجة بتتزرع في مصر", "اذكر اسم جزيرة",
    "اذكر اسم جبل", "اذكر اسم صحراء", "اذكر اسم شلال",
    "اذكر اسم غابة", "اذكر اسم بركان", "اذكر دولة في آسيا",
    "اذكر دولة في أمريكا الشمالية", "اذكر دولة في أستراليا وأوقيانوسيا", "اذكر دولة بتطل على البحر المتوسط",
    "اذكر دولة بتطل على البحر الأحمر", "اذكر دولة خليجية", "اذكر دولة مغاربية",
    "اذكر دولة إسلامية غير عربية", "اذكر دولة فيها أهرامات", "اذكر دولة مشهورة بالبيتزا",
    "اذكر دولة مشهورة بالسوشي", "اذكر دولة مشهورة بالشوكولاتة", "اذكر دولة مشهورة بالقهوة",
    "اذكر حاجة بتعملها أول ما تصحى", "اذكر حاجة بتعملها قبل ما تنام", "اذكر حاجة بتاخدها معاك المصيف",
    "اذكر حاجة بتاخدها معاك السفر", "اذكر حاجة بتشتريها من الصيدلية", "اذكر حاجة بتشتريها من المكتبة"
    , "اذكر حاجة بتشتريها من محل الملابس", "اذكر حاجة بتشتريها من محل الأدوات المنزلية", "اذكر حاجة بتشتريها من الفكهاني",
    "اذكر حاجة بتشتريها من الجزار", "اذكر حاجة بتشتريها من الفرن", "اذكر حاجة بتشتريها من العطار",
    "اذكر حاجة موجودة في التلاجة", "اذكر حاجة موجودة في الفريزر", "اذكر حاجة موجودة في الدولاب",
    "اذكر حاجة موجودة تحت السرير", "اذكر حاجة موجودة فوق السطح", "اذكر حاجة موجودة في البلكونة",
    "اذكر حاجة موجودة في الصالة", "اذكر حاجة موجودة في الشارع", "اذكر حاجة موجودة في الحديقة",
    "اذكر حاجة موجودة في النادي", "اذكر حاجة موجودة في المستشفى", "اذكر حاجة موجودة في المدرسة",
    "اذكر حاجة موجودة في الجامعة", "اذكر حاجة موجودة في المطار", "اذكر حاجة موجودة في محطة القطر",
    "اذكر حاجة موجودة في السينما", "اذكر حاجة موجودة في السيرك", "اذكر حاجة موجودة في الملاهي",
    "اذكر حاجة موجودة في المتحف", "اذكر حاجة موجودة في المسجد", "اذكر حاجة موجودة في الكنيسة",
    "اذكر حاجة موجودة في الفرح", "اذكر حاجة موجودة في عيد الميلاد", "اذكر حاجة موجودة في رمضان",
    "اذكر حاجة موجودة في العيد", "اذكر حاجة موجودة في شم النسيم", "اذكر حاجة بنعملها في الشتاء",
    "اذكر حاجة بنعملها في الصيف", "اذكر سبب يخليك تتأخر على الشغل", "اذكر سبب يخليك تضحك",
    "اذكر سبب يخليك تعيط", "اذكر سبب يخليك تخاف", "اذكر سبب يخليك تتعصب",
    "اذكر صفة حلوة في الصاحب", "اذكر صفة وحشة في الإنسان", "اذكر هواية من الهوايات",
    "اذكر موهبة فنية", "اذكر نوع رقص", "اذكر آلة إيقاعية",
    "اذكر آلة وترية", "اذكر آلة نفخ", "اذكر اسم أغنية مصرية مشهورة",
    "اذكر اسم أغنية وطنية", "اذكر اسم أغنية أطفال", "اذكر اسم فيلم أجنبي مشهور",
    "اذكر اسم فيلم أكشن", "اذكر اسم فيلم رعب", "اذكر اسم فيلم خيال علمي",
    "اذكر اسم فيلم أنيميشن", "اذكر اسم شخصية ديزني", "اذكر اسم شخصية سبيستون",
    "اذكر اسم مصارع مشهور", "اذكر اسم ملاكم مشهور", "اذكر اسم سباح مشهور",
    "اذكر اسم لاعب تنس مشهور", "اذكر اسم لاعب سلة مشهور", "اذكر اسم نادي مصري درجة تانية",
    "اذكر اسم لاعب اعتزل", "اذكر اسم معلق رياضي", "اذكر اسم حكم كرة قدم",
    "اذكر مركز لاعب في الملعب", "اذكر عقوبة في كرة القدم", "اذكر حركة في كرة القدم",
    "اذكر نوع عربية سيدان", "اذكر نوع عربية دفع رباعي", "اذكر قطعة غيار عربية",
    "اذكر حاجة في طبلون العربية", "اذكر نوع موتوسيكل", "اذكر نوع طيارة",
    "اذكر نوع سفينة أو مركب", "اذكر اسم كوكب قزم", "اذكر اسم مجرة أو نجم",
    "اذكر حاجة في الفضاء", "اذكر اسم رائد فضاء", "اذكر اسم وكالة فضاء",
    "اذكر وحدة قياس الطول", "اذكر وحدة قياس الوزن", "اذكر وحدة قياس الوقت",
    "اذكر شكل هندسي", "اذكر زاوية هندسية", "اذكر عملية حسابية",
    "اذكر رقم فردي", "اذكر رقم زوجي", "اذكر رقم يقبل القسمة على 5",
    "اذكر حرف من حروف الجر", "اذكر ضمير متكلم أو مخاطب", "اذكر اسم إشارة",
    "اذكر علامة ترقيم", "اذكر نوع خط عربي", "اذكر لهجة عربية",
    "اذكر كلمة إنجليزية الكل بيستخدمها", "اذكر كلمة فرنسية مشهورة", "اذكر تحية بلغة أجنبية",
    "اذكر اسم قبيلة عربية قديمة", "اذكر اسم حضارة قديمة", "اذكر اسم ملك فرعوني",
    "اذكر اسم ملكة فرعونية", "اذكر اسم إمبراطورية قديمة", "اذكر اسم حرب عالمية أو إقليمية",
    "اذكر اسم معاهدة أو اتفاقية", "اذكر اسم منظمة دولية", "اذكر اسم جائزة عالمية",
    "اذكر اسم جامعة مصرية", "اذكر اسم جامعة عالمية", "اذكر كلية علمية",
    "اذكر كلية نظرية", "اذكر شهادة دراسية", "اذكر درجة علمية",
    "اذكر حيوان بيعيش في الغابة", "اذكر حيوان بيعيش في المستنقعات", "اذكر حيوان ليلي",
    "اذكر حيوان بيهاجر في الشتاء", "اذكر حيوان بيعمل بيات شتوي", "اذكر حيوان منقرض",
    "اذكر نوع ديناصور", "اذكر حيوان برمائي", "اذكر حيوان من القوارض",
    "اذكر حيوان من الزواحف", "اذكر حيوان من الثدييات", "اذكر طائر مغرد",
    "اذكر طائر مهاجر", "اذكر نوع سمك زينة", "اذكر نوع حوت",
    "اذكر نوع قرش", "اذكر نوع ثعبان", "اذكر نوع قرد",
    "اذكر نوع دب", "اذكر نوع قطط", "اذكر نوع كلاب",
    "اذكر نوع حصان", "اذكر صوت حيوان", "اذكر بيت حيوان",
    "اذكر صغير حيوان", "اذكر أكلة بتتعمل باللحمة", "اذكر أكلة بتتعمل بالفراخ",
    "اذكر أكلة بتتعمل بالسمك", "اذكر أكلة بتتعمل بالبيض", "اذكر أكلة بتتعمل بالبطاطس",
    "اذكر أكلة بتتعمل بالباذنجان", "اذكر أكلة بتتعمل بالفول", "اذكر أكلة بتتعمل بالعدس",
    "اذكر أكلة بتتعمل بالرز", "اذكر أكلة بتتعمل بالدقيق", "اذكر أكلة بتتأكل باردة",
    "اذكر أكلة بتتأكل سخنة", "اذكر أكلة سريعة التحضير", "اذكر أكلة بتاخد وقت طويل في الطبخ",
    "اذكر نوع عيش أو خبز", "اذكر نوع فطير", "اذكر نوع كعك أو بسكويت",
    "اذكر نوع آيس كريم", "اذكر نوع مربى", "اذكر نوع عسل",
    "اذكر نوع زيت", "اذكر نوع خل", "اذكر نوع صوص",
    "اذكر مشروب غازي", "اذكر مشروب طاقة", "اذكر مشروب عشبي",
    "اذكر مشروب رمضاني", "اذكر فاكهة شتوية", "اذكر فاكهة استوائية",
    "اذكر فاكهة فيها بذر كتير", "اذكر فاكهة فيها بذرة واحدة كبيرة", "اذكر فاكهة ملهاش بذر",
    "اذكر خضار ورقي", "اذكر خضار جذري", "اذكر خضار لونه أحمر",
    "اذكر خضار لونه أخضر", "اذكر خضار لونه أصفر", "اذكر خضار لونه بنفسجي",
    "اذكر حاجة بتتلبس في الرجل", "اذكر حاجة بتتلبس في الراس", "اذكر حاجة بتتلبس في الإيد",
    "اذكر حاجة بتتلبس في الرقبة", "اذكر حاجة بتتلبس في الوسط", "اذكر نوع قماش",
    "اذكر لون فاتح", "اذكر لون غامق", "اذكر لون محايد",
    "اذكر حاجة بتلمع", "اذكر حاجة شفافة", "اذكر حاجة ناعمة",
    "اذكر حاجة خشنة", "اذكر حاجة حادة", "اذكر حاجة مرنة",
    "اذكر حاجة صلبة جداً", "اذكر حاجة هشة بتتكسر بسرعة", "اذكر حاجة بتمط",
    "اذكر حاجة بتلزق", "اذكر حاجة بتولع نار", "اذكر حاجة بتطفي النار",
    "اذكر حاجة بتعمل صوت تكتكة", "اذكر حاجة بتعمل صوت صفارة", "اذكر حاجة بتعمل صوت جرس",
    "اذكر حاجة بتتفتح وتتقفل", "اذكر حاجة ليها زراير", "اذكر حاجة ليها شاشة",
    "اذكر حاجة ليها عجل", "اذكر حاجة ليها جناحات", "اذكر حاجة ليها رجلين",
    "اذكر حاجة ليها أربع رجلين", "اذكر حاجة ملهاش رجلين", "اذكر حاجة ليها إيدين",
    "اذكر حاجة ليها غطا", "اذكر حاجة ليها مفتاح", "اذكر حاجة ليها باسورد",
    "اذكر حاجة بتتشحن", "اذكر حاجة بتتغسل", "اذكر حاجة بتتكوي",
    "اذكر حاجة بتتدهن", "اذكر حاجة بتتزرع", "اذكر حاجة بتتطبخ",
    "اذكر حاجة بتتشوي", "اذكر حاجة بتتقلي", "اذكر حاجة بتتسلق",
    "اذكر حاجة بتتفرم", "اذكر حاجة بتتعصر", "اذكر حاجة بتتقشر",
    "اذكر حاجة بتتقطع", "اذكر حاجة بتتوزن", "اذكر حاجة بتتقاس بالمتر",
    "اذكر حاجة بتتباع باللتر", "اذكر حاجة بتتباع بالدستة", "اذكر حاجة بتتباع بالقطعة",
    "اذكر اسم تطبيق توصيل", "اذكر اسم تطبيق بنكي", "اذكر اسم متصفح إنترنت",
    "اذكر اسم نظام تشغيل", "اذكر اسم لغة برمجة", "اذكر قطعة في الكمبيوتر",
    "اذكر اختصار في الكيبورد", "اذكر زر في الكيبورد", "اذكر موقع ذكاء اصطناعي",
    "اذكر اسم قناة يوتيوب مشهورة", "اذكر اسم بودكاست مشهور", "اذكر اسم جريدة مصرية",
    "اذكر اسم مجلة مشهورة", "اذكر اسم دار نشر", "اذكر اسم مكتبة مشهورة",
    "اذكر اسم معرض أو مؤتمر", "اذكر اسم مهرجان سينمائي", "اذكر اسم مسرحية مصرية",
    "اذكر اسم أغنية أم كلثوم", "اذكر اسم أغنية عبد الحليم", "اذكر اسم أغنية عمرو دياب",
    "اذكر اسم أغنية تامر حسني", "اذكر اسم فيلم عادل إمام", "اذكر اسم فيلم أحمد حلمي",
    "اذكر اسم فيلم محمد هنيدي", "اذكر اسم فيلم كريم عبد العزيز", "اذكر اسم فيلم أحمد السقا",
    "اذكر اسم مسلسل رمضان قديم", "اذكر اسم فوازير رمضانية", "اذكر اسم برنامج مقالب",
    "اذكر اسم برنامج مسابقات", "اذكر اسم مذيعة مشهورة", "اذكر اسم مذيع مشهور",
    "اذكر اسم شيف مشهور", "اذكر اسم يوتيوبر مصري", "اذكر اسم صانع محتوى علمي",
    "اذكر اسم لاعب شطرنج مشهور", "اذكر قطعة في الشطرنج", "اذكر لعبة كوتشينة",
    "اذكر لعبة طاولة أو دومينو", "اذكر لعبة أطفال في الشارع", "اذكر حاجة بتخاف منها البنات",
    "اذكر حاجة بتفرح الشباب", "اذكر حاجة بتفرح الأطفال", "اذكر أمنية نفسك تحققها"
];
let bombPlayers = [];
let bombTotalRounds = 3;
let bombCurrentRound = 1;
let bombTurnIndex = 0;
let bombCurrentPrompt = "";
let bombTimerInterval = null;
let bombTimeLeft = 10;

function bombAddPlayer() {
    const input = document.getElementById('bombPlayerInput');
    const name = input.value.trim();
    if (!name || bombPlayers.some(p => p.name === name)) return;
    playSoundEffect('click');
    bombPlayers.push({ name, score: 100, consecutiveBlasts: 0, eliminated: false });
    input.value = '';
    bombRenderSetupList();
}

function bombRemovePlayer(idx) {
    playSoundEffect('click');
    bombPlayers.splice(idx, 1);
    bombRenderSetupList();
}

function bombRenderSetupList() {
    document.getElementById('bombPlayersList').innerHTML = bombPlayers.map((p, i) =>
        `<div class="player-tag">${p.name} <span onclick="bombRemovePlayer(${i})">✖</span></div>`
    ).join('');
}

function bombSelectRounds(num, btn) {
    playSoundEffect('click');
    bombTotalRounds = num;
    btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function bombStartGame() {
    if (bombPlayers.length < 3) {
        alert('لازم تضيف 3 لاعبين على الأقل عشان تبدأ القنبلة!');
        return;
    }
    playSoundEffect('click');
    bombPlayers.forEach(p => { p.score = 100; p.consecutiveBlasts = 0; p.eliminated = false; });
    bombCurrentRound = 1;

    document.getElementById('bombSetup').classList.add('hidden');
    document.getElementById('bombPlay').classList.remove('hidden');
    document.getElementById('bombAlertBox').classList.add('hidden');

    bombStartRound();
}

function bombStartRound() {
    const active = bombPlayers.filter(p => !p.eliminated);
    if (bombCurrentRound > bombTotalRounds || active.length <= 1) {
        const standings = [...bombPlayers]
            .sort((a, b) => b.score - a.score)
            .map(p => ({ name: p.name, score: p.score }));
        triggerCelebration(standings[0].name, standings);
        return;
    }

    document.getElementById('bombRoundBadge').textContent = `الجولة ${bombCurrentRound} من ${bombTotalRounds}`;
    bombCurrentPrompt = BOMB_PROMPTS[Math.floor(Math.random() * BOMB_PROMPTS.length)];
    bombTurnIndex = 0;
    bombUpdateScoreboard();
    bombPrepareTurn();
}

function bombPrepareTurn() {
    while (bombTurnIndex < bombPlayers.length && bombPlayers[bombTurnIndex].eliminated) {
        bombTurnIndex++;
    }

    if (bombTurnIndex >= bombPlayers.length) {
        bombCurrentRound++;
        bombStartRound();
        return;
    }

    const player = bombPlayers[bombTurnIndex];
    document.getElementById('bombCurrentPlayer').textContent = player.name;
    document.getElementById('bombReadyView').classList.remove('hidden');
    document.getElementById('bombActiveView').classList.add('hidden');
}

function bombStartTurn() {
    playSoundEffect('click');
    document.getElementById('bombAlertBox').classList.add('hidden');
    document.getElementById('bombReadyView').classList.add('hidden');
    document.getElementById('bombActiveView').classList.remove('hidden');

    document.getElementById('bombPromptText').textContent = bombCurrentPrompt;
    bombTimeLeft = 10;
    document.getElementById('bombTimerText').textContent = bombTimeLeft;

    bombClearTimer();
    bombTimerInterval = setInterval(() => {
        bombTimeLeft--;
        document.getElementById('bombTimerText').textContent = bombTimeLeft;
        playSoundEffect('tick');

        if (bombTimeLeft <= 0) {
            bombClearTimer();
            bombExplodeOnPlayer("انتهى الوقت وانفجرت القنبلة! 💥");
        }
    }, 1000);
}

function bombClearTimer() {
    if (bombTimerInterval) {
        clearInterval(bombTimerInterval);
        bombTimerInterval = null;
    }
}

function bombPass(isValid) {
    bombClearTimer();
    const player = bombPlayers[bombTurnIndex];

    if (isValid) {
        player.score += 100;
        player.consecutiveBlasts = 0;
        playSoundEffect('success');
        bombUpdateScoreboard();
        bombTurnIndex++;
        bombPrepareTurn();
    } else {
        player.score = Math.max(0, player.score - 50);
        bombExplodeOnPlayer(`كررت الإجابة! انفجرت القنبلة واتخصم 50 نقطة من ${player.name} 💥`);
    }
}

function bombExplodeOnPlayer(reasonMsg) {
    playSoundEffect('explosion');
    const player = bombPlayers[bombTurnIndex];
    player.consecutiveBlasts++;

    const alertBox = document.getElementById('bombAlertBox');
    if (player.consecutiveBlasts >= 2) {
        player.eliminated = true;
        alertBox.textContent = `🚫 ${reasonMsg} — وبما إنها تاني مرة ورا بعض، تم طرد (${player.name}) من المنافسة!`;
    } else {
        alertBox.textContent = `💥 ${reasonMsg} (تحذير: لو انفجرت فيك المرة الجاية هتتطرد!)`;
    }
    alertBox.classList.remove('hidden');

    bombUpdateScoreboard();
    bombTurnIndex++;

    const active = bombPlayers.filter(p => !p.eliminated);
    if (active.length <= 1) {
        setTimeout(() => bombStartRound(), 1200);
    } else {
        bombPrepareTurn();
    }
}

function bombUpdateScoreboard() {
    const sorted = [...bombPlayers].sort((a, b) => b.score - a.score);
    document.getElementById('bombScoreboard').innerHTML = sorted.map(p =>
        `<div class="score-row ${p.eliminated ? 'eliminated' : ''}">
            <span>${p.name} ${p.eliminated ? '(مطرود)' : ''}</span>
            <span>${p.score} نقطة</span>
        </div>`
    ).join('');
}
/* =========================================================
   9. لعبة أتوبيس كومبليت
========================================================= */
const ARABIC_LETTERS = ["أ", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "هـ", "و", "ي"];
let busPlayers = [];
let busUsedLetters = [];
let busRoundGrades = {};

function busAddPlayer() {
    const input = document.getElementById('busPlayerInput');
    const name = input.value.trim();
    if (!name || busPlayers.some(p => p.name === name)) return;
    playSoundEffect('click');
    busPlayers.push({ name, score: 0 });
    input.value = '';
    busRenderSetupList();
}

function busRemovePlayer(idx) {
    playSoundEffect('click');
    busPlayers.splice(idx, 1);
    busRenderSetupList();
}

function busRenderSetupList() {
    document.getElementById('busPlayersList').innerHTML = busPlayers.map((p, i) =>
        `<div class="player-tag">${p.name} <span onclick="busRemovePlayer(${i})">✖</span></div>`
    ).join('');
}

function busStartGame() {
    if (busPlayers.length < 2) {
        alert('أضف لاعبين على الأقل عشان تبدأ أتوبيس كومبليت!');
        return;
    }
    playSoundEffect('click');
    busPlayers.forEach(p => p.score = 0);
    busUsedLetters = [];

    document.getElementById('busSetup').classList.add('hidden');
    document.getElementById('busPlay').classList.remove('hidden');
    document.getElementById('busGradingSection').classList.add('hidden');
    document.getElementById('busCurrentLetter').textContent = '؟';
    document.getElementById('busPickLetterBtn').classList.remove('hidden');
    document.getElementById('busStopRoundBtn').classList.add('hidden');

    busUpdateLiveScores();
}

function busPickLetter() {
    playSoundEffect('click');
    let available = ARABIC_LETTERS.filter(l => !busUsedLetters.includes(l));
    if (available.length === 0) {
        busUsedLetters = [];
        available = [...ARABIC_LETTERS];
    }

    const chosen = available[Math.floor(Math.random() * available.length)];
    busUsedLetters.push(chosen);

    document.getElementById('busCurrentLetter').textContent = chosen;
    document.getElementById('busPickLetterBtn').classList.add('hidden');
    document.getElementById('busStopRoundBtn').classList.remove('hidden');
    document.getElementById('busGradingSection').classList.add('hidden');
}

function busShowGrading() {
    playSoundEffect('click');
    document.getElementById('busStopRoundBtn').classList.add('hidden');
    document.getElementById('busGradingSection').classList.remove('hidden');

    const cats = ['boy', 'girl', 'animal', 'plant', 'object'];
    busRoundGrades = {};
    const tbody = document.getElementById('busGradingBody');
    tbody.innerHTML = '';

    busPlayers.forEach((p, pIdx) => {
        busRoundGrades[pIdx] = { boy: 10, girl: 10, animal: 10, plant: 10, object: 10 };
        const tr = document.createElement('tr');
        let cellsHtml = `<td><strong>${p.name}</strong></td>`;

        cats.forEach(cat => {
            cellsHtml += `
                <td>
                    <div class="grade-btns" data-p="${pIdx}" data-cat="${cat}">
                        <button class="g-btn g-10 selected" onclick="busSetGrade(${pIdx}, '${cat}', 10, this)">✅ 10</button>
                        <button class="g-btn g-5" onclick="busSetGrade(${pIdx}, '${cat}', 5, this)">🤝 5</button>
                        <button class="g-btn g-0" onclick="busSetGrade(${pIdx}, '${cat}', 0, this)">❌ 0</button>
                    </div>
                </td>
            `;
        });
        tr.innerHTML = cellsHtml;
        tbody.appendChild(tr);
    });
}

function busSetGrade(pIdx, cat, val, btn) {
    playSoundEffect('click');
    busRoundGrades[pIdx][cat] = val;
    btn.parentElement.querySelectorAll('.g-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function busSubmitRoundScores() {
    playSoundEffect('success');
    busPlayers.forEach((p, pIdx) => {
        const g = busRoundGrades[pIdx];
        if (g) {
            p.score += (Number(g.boy || 0) + Number(g.girl || 0) + Number(g.animal || 0) + Number(g.plant || 0) + Number(g.object || 0));
        }
    });

    busUpdateLiveScores();
    const gradSec = document.getElementById('busGradingSection') || document.getElementById('busGradingArea');
    const pickBtn = document.getElementById('busPickLetterBtn');
    const letterEl = document.getElementById('busCurrentLetter');

    if (gradSec) gradSec.classList.add('hidden');
    if (letterEl) letterEl.textContent = '؟';
    if (pickBtn) pickBtn.classList.remove('hidden');
}


function busUpdateLiveScores() {
    const sorted = [...busPlayers].sort((a, b) => b.score - a.score);
    document.getElementById('busScoreboard').innerHTML = sorted.map(p =>
        `<div class="score-row"><span>${p.name}</span><span>${p.score} نقطة</span></div>`
    ).join('');
}

function busEndGame() {
    const standings = [...busPlayers]
        .sort((a, b) => b.score - a.score)
        .map(p => ({ name: p.name, score: p.score }));
    triggerCelebration(standings[0].name, standings);
}

function busSaveRoundScores() {
    busSubmitRoundScores();
}

function busSubmitRoundScores() {
    if (typeof playSoundEffect === 'function') playSoundEffect('success');

    busPlayers.forEach((p, pIdx) => {
        const g = busRoundGrades[pIdx];
        if (g) {
            p.score += (
                Number(g.boy || 0) +
                Number(g.girl || 0) +
                Number(g.animal || 0) +
                Number(g.plant || 0) +
                Number(g.object || 0)
            );
        }
    });

    busUpdateLiveScores();

    const gradSec1 = document.getElementById('busGradingSection');
    const gradSec2 = document.getElementById('busGradingArea');
    const pickBtn = document.getElementById('busPickLetterBtn');
    const letterEl = document.getElementById('busCurrentLetter');

    if (gradSec1) gradSec1.classList.add('hidden');
    if (gradSec2) gradSec2.classList.add('hidden');
    if (letterEl) letterEl.textContent = '؟';
    if (pickBtn) pickBtn.classList.remove('hidden');
}
