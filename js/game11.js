/* =========================================================
   ملف js/game11.js - لعبة كلمات كراش (100 مرحلة أوفلاين)
   8 كلمات لكل مرحلة + توليد تلقائي دقيق للحروف المكررة
   نظام الفلوس: البداية 40 ج | الفوز بمرحلة +5 ج | اللمبة -20 ج
========================================================= */

let crushMoney = Number(localStorage.getItem('lametna_crush_money') ?? 40);
let crushCurrentLevelIdx = Number(localStorage.getItem('lametna_crush_level') ?? 0);

// دالة ذكية تحسب الحروف المطلوبة بدقة (شاملة التكرار مثل كاكاو = ك،ك،ا،ا،و)
function crushGenerateExactLetters(words) {
    const maxCounts = {};
    words.forEach(word => {
        const localCounts = {};
        for (const ch of word) {
            localCounts[ch] = (localCounts[ch] || 0) + 1;
        }
        for (const [ch, count] of Object.entries(localCounts)) {
            if (!maxCounts[ch] || count > maxCounts[ch]) {
                maxCounts[ch] = count;
            }
        }
    });
    const result = [];
    for (const [ch, count] of Object.entries(maxCounts)) {
        for (let i = 0; i < count; i++) {
            result.push(ch);
        }
    }
    return result;
}

// 1. المراحل الـ 30 الخاصة بالصور (8 كلمات لكل صورة)
const CRUSH_IMAGE_LEVELS = [
    { num: 1, words: ['حمامة', 'غصن', 'سلام', 'طير', 'ابيض', 'ريش', 'جناح', 'حرية'] },
    { num: 2, words: ['قلب', 'حب', 'احمر', 'عشق', 'نبض', 'حياة', 'مشاعر', 'ود'] },
    { num: 3, words: ['شوكولاتة', 'حلوى', 'كاكاو', 'سكر', 'لذيذ', 'طعام', 'حليب', 'قطع'] },
    { num: 4, words: ['سفينة', 'شراع', 'بحر', 'موج', 'ابحار', 'ماء', 'سفر', 'خشب'] },
    { num: 5, words: ['اسد', 'غابة', 'زئير', 'ملك', 'وحش', 'مفترس', 'شعر', 'قوة'] },
    { num: 6, words: ['سباق', 'سيارة', 'علم', 'سرعة', 'فوز', 'مضمار', 'سائق', 'عجلات'] },
    { num: 7, words: ['ذرة', 'طاقة', 'تفاعل', 'نواة', 'علوم', 'انشطار', 'كيمياء', 'فيزياء'] },
    { num: 8, words: ['تفكير', 'قلم', 'سؤال', 'حيرة', 'عقل', 'رجل', 'بحث', 'حل'] },
    { num: 9, words: ['برجل', 'هندسة', 'رسم', 'دائرة', 'قياس', 'اداة', 'رياضيات', 'زوايا'] },
    { num: 10, words: ['منطاد', 'هواء', 'طيران', 'سماء', 'سلة', 'رحلة', 'بالون', 'ارتفاع'] },
    { num: 11, words: ['مكتب', 'ساعة', 'لوحة', 'كرسي', 'عمل', 'كتب', 'مصباح', 'حاسوب'] },
    { num: 12, words: ['تاج', 'ملك', 'ذهب', 'عرش', 'سلطة', 'جواهر', 'فخامة', 'راس'] },
    { num: 13, words: ['الجزائر', 'مقام', 'الشهيد', 'معلم', 'تاريخ', 'بناء', 'وطن', 'رمز'] },
    { num: 14, words: ['شورت', 'كذب', 'حبل', 'قفز', 'انف', 'ملابس', 'رياضة', 'لعب'] },
    { num: 15, words: ['مثلث', 'مربع', 'دائرة', 'اشكال', 'هندسة', 'اضلاع', 'رسم', 'لون'] },
    { num: 16, words: ['خبز', 'فرن', 'عجين', 'نار', 'طعام', 'مخبز', 'دقيق', 'حرارة'] },
    { num: 17, words: ['مقص', 'مشط', 'حلاقة', 'شعر', 'صالون', 'قص', 'ادوات', 'ترتيب'] },
    { num: 18, words: ['بلايستيشن', 'العاب', 'تحكم', 'ذراع', 'ازرار', 'ترفيه', 'شاشة', 'تحدي'] },
    { num: 19, words: ['اعضاء', 'قلب', 'صحة', 'جسم', 'رئة', 'دماغ', 'معدة', 'طب'] },
    { num: 20, words: ['خاتم', 'زمرد', 'فضة', 'جوهرة', 'زواج', 'زينة', 'بريق', 'اصبع'] },
    { num: 21, words: ['تمساح', 'حيوانات', 'فيل', 'دب', 'اسد', 'غزال', 'سنجاب', 'قنفذ'] },
    { num: 22, words: ['دماغ', 'عقل', 'تفكير', 'ذكاء', 'ذاكرة', 'راس', 'اعصاب', 'وعي'] },
    { num: 23, words: ['ضحك', 'باليه', 'شيطان', 'رقص', 'حذاء', 'فرح', 'غضب', 'تعبير'] },
    { num: 24, words: ['هدف', 'سهم', 'تصويب', 'رمي', 'دقة', 'مركز', 'قوس', 'تركيز'] },
    { num: 25, words: ['عيد', 'ميلاد', 'تورتة', 'شموع', 'حفلة', 'بالونات', 'فرح', 'هدية'] },
    { num: 26, words: ['مصباح', 'فكرة', 'ضوء', 'كهرباء', 'انارة', 'ابتكار', 'طاقة', 'اشعاع'] },
    { num: 27, words: ['اثقال', 'رياضة', 'قوة', 'عضلات', 'حديد', 'تدريب', 'جهد', 'نادي'] },
    { num: 28, words: ['صخرة', 'كتكوت', 'اصفر', 'حجر', 'طائر', 'صغير', 'بيضة', 'صوص'] },
    { num: 29, words: ['طابعة', 'ورق', 'طباعة', 'حبر', 'مكتب', 'مستند', 'جهاز', 'نسخ'] },
    { num: 30, words: ['قراصنة', 'سفينة', 'جمجمة', 'بحر', 'كنز', 'شراع', 'مغامرة', 'علم'] }
];
// 2. المراحل الـ 70 الجاهزة (30 عجلة حروف بـ 8 كلمات + 40 ألغاز وتخمين)
const CRUSH_TEXT_LEVELS = [
    // --- 30 مرحلة عجلة حروف (8 كلمات لكل مرحلة) ---
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['تونس', 'نمس', 'سمن', 'وسم', 'سمت', 'موت', 'نوم', 'سوت'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['بحر', 'ملح', 'حلم', 'رمح', 'حبر', 'ربح', 'لحم', 'رحم'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['قمر', 'نور', 'قرن', 'نمر', 'رقم', 'رمق', 'قرم', 'مرن'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['شمس', 'عسل', 'شمل', 'سلم', 'سمع', 'لمس', 'شمع', 'عمل'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['كتاب', 'نبات', 'بنك', 'تاج', 'ناب', 'بات', 'تاب', 'ثابت'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['وردة', 'نور', 'دور', 'رود', 'ورد', 'درة', 'ندى', 'ردة'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['جبل', 'جمال', 'مال', 'جمل', 'لام', 'لجم', 'اجل', 'جال'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['نهر', 'ذهب', 'بدر', 'هرب', 'بره', 'بهر', 'هدب', 'دهر'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['علم', 'قلم', 'قلب', 'عمل', 'معمل', 'بقع', 'لعب', 'بلع'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['سفينة', 'سيف', 'نفس', 'فين', 'سفن', 'سين', 'سنة', 'فنية'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['طير', 'مطار', 'مطر', 'اطار', 'طار', 'طمر', 'رمي', 'مري'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['فرس', 'فارس', 'نار', 'راس', 'سفر', 'نسر', 'سار', 'فاس'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['صقر', 'قصر', 'مصر', 'قميص', 'رقص', 'صبر', 'قمر', 'مقص'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['غزال', 'غاب', 'باز', 'زلاب', 'غلا', 'زال', 'بلاغ', 'لغز'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['حصان', 'صحن', 'صباح', 'ناب', 'صاح', 'حنا', 'نصح', 'صبا'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['مفتاح', 'فتح', 'حمام', 'تفاح', 'حام', 'مات', 'فاح', 'حتف'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['زيتون', 'زيت', 'تون', 'تيز', 'نوى', 'زين', 'تين', 'وزن'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['رمان', 'نار', 'برم', 'مرن', 'رمل', 'نمر', 'امن', 'رمح'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['سحابة', 'سحب', 'حساب', 'سباحة', 'ساحة', 'حبة', 'ساح', 'باحة'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['كوكب', 'كوب', 'بنك', 'كون', 'بون', 'كبو', 'نوب', 'كوني'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['مدرسة', 'رسم', 'سرد', 'مدر', 'سمر', 'درة', 'سدة', 'ردم'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['حديقة', 'دقيق', 'قيد', 'حدق', 'دقة', 'حية', 'قدح', 'ضيق'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['طائرة', 'طائر', 'اطار', 'رائد', 'طار', 'راية', 'طري', 'ارادة'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['ملعب', 'علم', 'عمل', 'معمل', 'لعب', 'بلع', 'معلب', 'بعل'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['شاطئ', 'شرط', 'طائر', 'رشاط', 'شطر', 'طار', 'شريط', 'طري'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['قطار', 'قطن', 'نار', 'قرن', 'طار', 'نطق', 'قنطار', 'راق'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['نخلة', 'نحل', 'ختم', 'تخل', 'نخل', 'لحم', 'ختل', 'ملح'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['عصفور', 'صفر', 'عصر', 'فرو', 'عور', 'صفو', 'فرع', 'رصيف'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['برتقال', 'قارب', 'تراب', 'برق', 'قال', 'قلب', 'رقاب', 'تبر'] },
    { type: 'wheel', title: 'عجلة الحروف', clue: 'كوّن 8 كلمات من الحروف التالية', words: ['فراولة', 'فرو', 'ورق', 'اول', 'فول', 'لوف', 'ورة', 'فارة'] },
    // --- 40 مرحلة ألغاز وفوازير وأمثال شعبية ---
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'شيء كلما أخذت منه كبر؟', words: ['الحفرة'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'له أسنان كثيرة ولا يعض؟', words: ['المشط'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يمشي بلا أرجل ويبكي بلا عيون؟', words: ['السحاب'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: الصديق وقت ....', words: ['الضيق'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: العقل السليم في الجسم ....', words: ['السليم'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'أطول نهر في العالم؟', words: ['النيل'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'أكبر حيوان بري على وجه الأرض؟', words: ['الفيل'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'تذبحه وتبكي عليه؟', words: ['البصل'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'له عين واحدة ولا يرى بها؟', words: ['الابرة'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: عصفور في اليد خير من عشرة على ....', words: ['الشجرة'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'عاصمة جمهورية مصر العربية؟', words: ['القاهرة'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يكتب ولا يقرأ؟', words: ['القلم'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يقرصك ولا تراه؟', words: ['الجوع'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: اللي بيته من زجاج ميحدفش الناس بـ ....', words: ['الطوب'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'الكوكب الملقب بالكوكب الأحمر؟', words: ['المريخ'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'كلما زاد نقص؟', words: ['العمر'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يرى كل شيء وليس له عيون؟', words: ['المراة'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: خير الكلام ما قل و....', words: ['دل'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'حيوان يُلقب بسفينة الصحراء؟', words: ['الجمل'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يأكل الحديد ولا يتأثر به؟', words: ['الصدا'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يتكلم جميع لغات العالم؟', words: ['الصدى'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: من جد ....', words: ['وجد'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'أسرع حيوان بري في العالم؟', words: ['الفهد'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يدخل مبلولاً ويخرج ناشفاً؟', words: ['الخبز'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'له 4 أرجل ولا يستطيع المشي؟', words: ['الكرسي'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: الباب اللي يجيلك منه الريح سده و....', words: ['استريح'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'أصلب معدن طبيعي على وجه الأرض؟', words: ['الالماس'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'تشتريه بالمال ولا تستطيع إدخاله البيت؟', words: ['السيارة'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'ينام مرتدياً حذاءه ولا يخلعه؟', words: ['الحصان'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: القرد في عين أمه ....', words: ['غزال'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'أضخم حيوان بحري في العالم؟', words: ['الحوت'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'له رقبة وليس له رأس؟', words: ['الزجاجة'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يسمع بلا أذن ويتكلم بلا لسان؟', words: ['الهاتف'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: ضربني وبكى وسبقني و....', words: ['اشتكى'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'عدد ألوان قوس قزح؟', words: ['سبعة'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'يمر عبر الزجاج ولا يكسره؟', words: ['الضوء'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'أخضر في الأرض وأسود في السوق وأحمر في البيت؟', words: ['الشاي'] },
    { type: 'riddle', title: 'مثل شعبي 📜', clue: 'أكمل المثل: يا داخل بين البصلة وقشرتها مينوبك إلا ....', words: ['صنتها'] },
    { type: 'riddle', title: 'معلومات عامة 🌍', clue: 'الغاز الذي تتنفسه الكائنات الحية؟', words: ['الاكسجين'] },
    { type: 'riddle', title: 'لغز ذكاء 🧠', clue: 'تحمله ويحملك في نفس الوقت؟', words: ['الحذاء'] }
];

// دمج الـ 100 مرحلة بالتبادل الممتع وتوليد الحروف الدقيقة لكل مرحلة
const CRUSH_ALL_LEVELS = [];
(function build100Levels() {
    let imgIdx = 0;
    let txtIdx = 0;
    for (let i = 1; i <= 100; i++) {
        if (imgIdx < CRUSH_IMAGE_LEVELS.length && (i % 3 === 1 || txtIdx >= CRUSH_TEXT_LEVELS.length)) {
            const item = CRUSH_IMAGE_LEVELS[imgIdx];
            CRUSH_ALL_LEVELS.push({
                type: 'image',
                title: 'كلمات من الصورة 🖼️',
                imgNum: item.num,
                letters: crushGenerateExactLetters(item.words),
                words: item.words
            });
            imgIdx++;
        } else if (txtIdx < CRUSH_TEXT_LEVELS.length) {
            const txtItem = CRUSH_TEXT_LEVELS[txtIdx];
            CRUSH_ALL_LEVELS.push({
                type: txtItem.type,
                title: txtItem.title,
                clue: txtItem.clue,
                letters: crushGenerateExactLetters(txtItem.words),
                words: txtItem.words
            });
            txtIdx++;
        }
    }
})();

let crushSolvedWords = [];
let crushHintedSlots = {};
let crushSelectedIndices = [];
let crushIsDragging = false;
let crushNodeCoords = [];

function crushSaveProgress() {
    localStorage.setItem('lametna_crush_money', crushMoney);
    localStorage.setItem('lametna_crush_level', crushCurrentLevelIdx);
}

function crushInit() {
    if (crushCurrentLevelIdx >= CRUSH_ALL_LEVELS.length) {
        crushCurrentLevelIdx = 0;
    }
    crushLoadLevel(crushCurrentLevelIdx);
}

// تجربة تحميل الصورة بصيغة jpg ثم png ثم webp تلقائياً
function crushHandleImgError(imgEl, num) {
    const step = Number(imgEl.dataset.step || 0);
    if (step === 0) {
        imgEl.dataset.step = 1;
        imgEl.src = `images/${num}.png`;
    } else if (step === 1) {
        imgEl.dataset.step = 2;
        imgEl.src = `images/${num}.webp`;
    } else if (step === 2) {
        imgEl.dataset.step = 3;
        imgEl.src = `images/${num}.jpeg`;
    }
}
function crushLoadLevel(idx) {
    const level = CRUSH_ALL_LEVELS[idx];
    crushSolvedWords = [];
    crushHintedSlots = {};
    crushSelectedIndices = [];

    document.getElementById('crushLevelNum').textContent = idx + 1;
    document.getElementById('crushMoney').textContent = crushMoney;
    document.getElementById('crushFeedback').classList.add('hidden');
    document.getElementById('crushCurrentWordBox').textContent = 'اسحب الحروف لتكوين كلمة';

    const clueArea = document.getElementById('crushClueArea');
    if (level.type === 'image') {
        clueArea.innerHTML = `
            <div class="crush-type-tag">${level.title}</div>
            <div class="crush-image-frame">
                <img src="images/${level.imgNum}.jpg" data-step="0" alt="لغز الصورة" onerror="crushHandleImgError(this, ${level.imgNum})">
            </div>
        `;
    } else {
        clueArea.innerHTML = `
            <div class="crush-riddle-box">
                <div class="crush-type-tag">${level.title}</div>
                <div>${level.clue}</div>
            </div>
        `;
    }

    crushRenderWordSlots();
    // خلط الحروف عشوائياً عند بدء المرحلة
    const shuffledLetters = [...level.letters].sort(() => Math.random() - 0.5);
    crushRenderWheel(shuffledLetters);
}

function crushRenderWordSlots() {
    const level = CRUSH_ALL_LEVELS[crushCurrentLevelIdx];
    const container = document.getElementById('crushWordsContainer');
    container.innerHTML = '';

    level.words.forEach((word, wIdx) => {
        const row = document.createElement('div');
        row.className = 'crush-word-row';
        const isSolved = crushSolvedWords.includes(word);

        for (let cIdx = 0; cIdx < word.length; cIdx++) {
            const slot = document.createElement('div');
            slot.className = 'crush-slot';
            const isHinted = crushHintedSlots[`${wIdx}-${cIdx}`];

            if (isSolved) {
                slot.classList.add('solved');
                slot.textContent = word[cIdx];
            } else if (isHinted) {
                slot.classList.add('hinted');
                slot.textContent = word[cIdx];
            } else {
                slot.textContent = '_';
            }
            row.appendChild(slot);
        }
        container.appendChild(row);
    });
}

function crushRenderWheel(letters) {
    const circle = document.getElementById('crushWheelCircle');
    const svg = document.getElementById('crushLineSvg');
    circle.innerHTML = '';
    svg.innerHTML = '';
    crushNodeCoords = [];

    const size = 250;
    const cx = size / 2;
    const cy = size / 2;
    const radius = letters.length > 10 ? 98 : 88;

    letters.forEach((char, i) => {
        const angle = (Math.PI * 2 * i) / letters.length - Math.PI / 2;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        crushNodeCoords.push({ x, y, char });

        const node = document.createElement('div');
        node.className = 'crush-letter-node';
        if (letters.length > 10) {
            node.style.width = '38px';
            node.style.height = '38px';
            node.style.marginLeft = '-19px';
            node.style.marginTop = '-19px';
            node.style.fontSize = '1.15rem';
        }
        node.textContent = char;
        node.dataset.idx = i;
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;

        node.onmousedown = (e) => { e.preventDefault(); crushStartSwipe(i); };
        node.onmouseenter = () => { if (crushIsDragging) crushAddSwipe(i); };

        circle.appendChild(node);
    });

    const wrapper = document.getElementById('crushWheelWrapper');
    window.onmouseup = () => crushEndSwipe();

    wrapper.ontouchstart = (e) => {
        const touch = e.touches[0];
        const idx = crushGetNodeAtPoint(touch.clientX, touch.clientY);
        if (idx !== -1) crushStartSwipe(idx);
    };
    wrapper.ontouchmove = (e) => {
        if (!crushIsDragging) return;
        e.preventDefault();
        const touch = e.touches[0];
        const idx = crushGetNodeAtPoint(touch.clientX, touch.clientY);
        if (idx !== -1) crushAddSwipe(idx);
    };
    wrapper.ontouchend = () => crushEndSwipe();
}
function crushGetNodeAtPoint(clientX, clientY) {
    const nodes = document.querySelectorAll('.crush-letter-node');
    for (let i = 0; i < nodes.length; i++) {
        const rect = nodes[i].getBoundingClientRect();
        if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
            return i;
        }
    }
    return -1;
}

function crushStartSwipe(idx) {
    crushIsDragging = true;
    crushSelectedIndices = [idx];
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    crushUpdateSwipeVisuals();
}

function crushAddSwipe(idx) {
    if (!crushSelectedIndices.includes(idx)) {
        crushSelectedIndices.push(idx);
        if (typeof playSoundEffect === 'function') playSoundEffect('tick');
        crushUpdateSwipeVisuals();
    }
}

function crushUpdateSwipeVisuals() {
    const nodes = document.querySelectorAll('.crush-letter-node');
    nodes.forEach((n, i) => {
        if (crushSelectedIndices.includes(i)) n.classList.add('selected');
        else n.classList.remove('selected');
    });

    const formed = crushSelectedIndices.map(i => crushNodeCoords[i].char).join('');
    document.getElementById('crushCurrentWordBox').textContent = formed || 'اسحب الحروف لتكوين كلمة';

    const svg = document.getElementById('crushLineSvg');
    svg.innerHTML = '';
    if (crushSelectedIndices.length > 1) {
        let points = crushSelectedIndices.map(i => `${crushNodeCoords[i].x},${crushNodeCoords[i].y}`).join(' ');
        const polyline = document.createElementNS('http://w3.org', 'polyline');
        polyline.setAttribute('points', points);
        polyline.setAttribute('fill', 'none');
        polyline.setAttribute('stroke', '#f59e0b');
        polyline.setAttribute('stroke-width', '8');
        polyline.setAttribute('stroke-linecap', 'round');
        polyline.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(polyline);
    }
}

function crushEndSwipe() {
    if (!crushIsDragging) return;
    crushIsDragging = false;

    const level = CRUSH_ALL_LEVELS[crushCurrentLevelIdx];
    const formed = crushSelectedIndices.map(i => crushNodeCoords[i].char).join('');

    if (formed.length > 0) {
        if (level.words.includes(formed) && !crushSolvedWords.includes(formed)) {
            crushSolvedWords.push(formed);
            if (typeof playSoundEffect === 'function') playSoundEffect('success');
            crushRenderWordSlots();

            if (crushSolvedWords.length === level.words.length) {
                crushHandleLevelWin();
            }
        } else if (crushSolvedWords.includes(formed)) {
            if (typeof playSoundEffect === 'function') playSoundEffect('tick');
        } else {
            if (typeof playSoundEffect === 'function') playSoundEffect('error');
        }
    }

    crushSelectedIndices = [];
    crushUpdateSwipeVisuals();
}

function crushShuffleWheel() {
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    const currentChars = crushNodeCoords.map(n => n.char).sort(() => Math.random() - 0.5);
    crushSelectedIndices = [];
    crushRenderWheel(currentChars);
}

// 💡 لمبة المساعدة بـ 20 جنيه (تكشف أول حرفين من كلمة لم تُحل)
function crushUseHint() {
    const feedback = document.getElementById('crushFeedback');
    if (crushMoney < 20) {
        if (typeof playSoundEffect === 'function') playSoundEffect('error');
        feedback.textContent = '❌ رصيدك أقل من 20 جنيه! حل مراحل أكتر عشان تجمع فلوس.';
        feedback.classList.remove('hidden');
        return;
    }

    const level = CRUSH_ALL_LEVELS[crushCurrentLevelIdx];
    const targetWordIdx = level.words.findIndex(w => !crushSolvedWords.includes(w));
    if (targetWordIdx === -1) return;

    const targetWord = level.words[targetWordIdx];
    crushMoney -= 20;
    crushSaveProgress();
    document.getElementById('crushMoney').textContent = crushMoney;
    if (typeof playSoundEffect === 'function') playSoundEffect('success');

    const revealCount = Math.min(2, targetWord.length);
    for (let i = 0; i < revealCount; i++) {
        crushHintedSlots[`${targetWordIdx}-${i}`] = true;
    }

    feedback.textContent = '💡 تم خصم 20 جنيه وكشف أول حرفين من الكلمة!';
    feedback.classList.remove('hidden');
    crushRenderWordSlots();
}

function crushHandleLevelWin() {
    crushMoney += 5;
    crushCurrentLevelIdx++;
    crushSaveProgress();

    document.getElementById('crushMoney').textContent = crushMoney;
    const feedback = document.getElementById('crushFeedback');
    feedback.textContent = '🎉 أحسنت! كسبت +5 جنيه.. جاري الانتقال للمرحلة التالية!';
    feedback.style.borderColor = '#10b981';
    feedback.style.color = '#6ee7b7';
    feedback.classList.remove('hidden');

    if (crushCurrentLevelIdx >= CRUSH_ALL_LEVELS.length) {
        setTimeout(() => {
            triggerCelebration('بطل كلمات كراش 🏆', [
                { name: 'المراحل المكتملة', score: 100 },
                { name: 'الرصيد النهائي', score: crushMoney }
            ]);
            crushCurrentLevelIdx = 0;
            crushSaveProgress();
        }, 1200);
    } else {
        setTimeout(() => {
            feedback.style.borderColor = '';
            feedback.style.color = '';
            crushLoadLevel(crushCurrentLevelIdx);
        }, 1400);
    }
}
