/* Daily Dose of Gita: offline-first app. Today / Search / Read / Saved / Settings.
   Reading data: data.js (all 701 verses). Guidance: mood.js (87 hand-picked verses of Krishna, moods, context, key words).
   No account, no tracking. Notifications use Capacitor LocalNotifications. The only network use is the optional
   "Today's post" list, read from the public GitHub manifest the Instagram pages are built from. */
(function () {
  'use strict';
  var DATA = window.GITA;
  var SPEAKER = { K: ['श्रीकृष्ण', 'Krishna'], A: ['अर्जुन', 'Arjuna'], S: ['संजय', 'Sanjaya'], D: ['धृतराष्ट्र', 'Dhritarashtra'] };
  var LISTENER = { K: ['अर्जुन से', 'to Arjuna'], A: ['श्रीकृष्ण से', 'to Krishna'], S: ['धृतराष्ट्र से', 'to Dhritarashtra'], D: ['संजय से', 'to Sanjaya'] };
  var VERSES = DATA.verses.map(function (x) {
    return { id: x.i, chapter: x.c, verse: x.v, sp: x.sp, sanskrit: x.sa, meaning_hi: x.hi, meaning_en: x.en };
  });
  var BYID = {}; VERSES.forEach(function (v) { BYID[v.id] = v; });
  var MD = window.MOOD;
  var GUIDE = Object.keys(MD.cards).map(function (id) {
    var c = MD.cards[id], p = id.split('.');
    return { id: id, chapter: +p[0], verse: +p[1], sanskrit: c.sa, hh: c.hh, he: c.he, sh: c.sh, se: c.se, kw: c.kw, no: c.no, moods: MD.tags[id] || [], sp: (BYID[id] || {}).sp || 'K' };
  }).sort(function (a, b) { return a.chapter - b.chapter || a.verse - b.verse; });
  var GBYID = {}; GUIDE.forEach(function (c) { GBYID[c.id] = c; });
  function GL(c, k) { return state.lang === 'hi' ? c[k + 'h'] : c[k + 'e']; }

  /* ---------- labels ---------- */
  var MOODS = {
    sadness: ['उदासी', 'Sadness'], grief: ['शोक', 'Grief'], fear: ['डर', 'Fear'], anger: ['गुस्सा', 'Anger'],
    stress: ['तनाव', 'Stress'], anxiety: ['चिंता', 'Anxiety'], confusion: ['उलझन', 'Confusion'], doubt: ['संदेह', 'Doubt'],
    courage: ['हिम्मत', 'Courage'], motivation: ['प्रेरणा', 'Motivation'], focus: ['ध्यान', 'Focus'],
    restlessness: ['बेचैनी', 'Restlessness'], peace: ['शांति', 'Peace'], desire: ['इच्छा', 'Desire'], duty: ['कर्तव्य', 'Duty'],
    patience: ['धैर्य', 'Patience'], acceptance: ['स्वीकार', 'Acceptance'], wisdom: ['ज्ञान', 'Wisdom'],
    'self-control': ['संयम', 'Self-control'], contentment: ['संतोष', 'Contentment'], curiosity: ['जिज्ञासा', 'Curiosity'],
    'seeking-guidance': ['मार्गदर्शन', 'Guidance'], hope: ['आशा', 'Hope'], loneliness: ['अकेलापन', 'Loneliness'], guilt: ['पछतावा', 'Guilt']
  };
  Object.keys(MD.labels || {}).forEach(function (k) { MOODS[k] = MD.labels[k]; });
  // Moments first (what the page's audience lives through), then core feelings.
  var LIFE_MOODS = ['results', 'work-pressure', 'overthinking', 'comparison', 'heartbreak', 'not-enough', 'money-worry', 'procrastination', 'family-pressure'];
  var FEEL_MOODS = ['loneliness', 'anxiety', 'anger', 'fear', 'guilt', 'sadness', 'grief', 'confusion', 'focus', 'motivation', 'peace', 'hope'];

  var CHAPTERS = [
    ['अर्जुनविषादयोग', 'Arjuna Vishada Yoga'], ['सांख्य योग', 'Sankhya Yoga'], ['कर्म योग', 'Karma Yoga'],
    ['ज्ञानकर्मसंन्यास योग', 'Jnana Karma Sanyasa Yoga'], ['कर्मसंन्यास योग', 'Karma Sanyasa Yoga'], ['ध्यान योग', 'Dhyana Yoga'],
    ['ज्ञानविज्ञान योग', 'Jnana Vijnana Yoga'], ['अक्षरब्रह्म योग', 'Akshara Brahma Yoga'], ['राजविद्याराजगुह्य योग', 'Raja Vidya Raja Guhya Yoga'],
    ['विभूति योग', 'Vibhuti Yoga'], ['विश्वरूपदर्शन योग', 'Vishvarupa Darshana Yoga'], ['भक्ति योग', 'Bhakti Yoga'],
    ['क्षेत्रक्षेत्रज्ञविभाग योग', 'Kshetra Kshetrajna Vibhaga Yoga'], ['गुणत्रयविभाग योग', 'Gunatraya Vibhaga Yoga'],
    ['पुरुषोत्तम योग', 'Purushottama Yoga'], ['दैवासुरसम्पद्विभाग योग', 'Daivasura Sampad Vibhaga Yoga'],
    ['श्रद्धात्रयविभाग योग', 'Shraddhatraya Vibhaga Yoga'], ['मोक्षसंन्यास योग', 'Moksha Sanyasa Yoga']
  ];
  var AVAILABLE = {}; VERSES.forEach(function (v) { AVAILABLE[v.chapter] = true; });
  function speakerName(v) { return L(SPEAKER[v.sp] || SPEAKER.K); }

  var IG = { hi: 'daily.doseofgita.hindi', en: 'daily.doseofgita' };

  var T = {
    hi: {
      tabs: ['आज', 'खोजें', 'पढ़ें', 'सहेजे', 'सेटिंग'],
      today: 'आज का श्लोक', meaning: 'अर्थ', share: 'शेयर', shareImg: 'फ़ोटो शेयर करें', copied: 'कॉपी हो गया',
      save: 'सहेजें', saved: 'सहेजा गया', unsave: 'सहेजा हुआ', savedToast: 'सहेज लिया', removedToast: 'हटा दिया',
      lifeTitle: 'आज मन में क्या है?', lifeSub: 'जो बात आपके साथ चल रही है, उसे चुनें।', feelTitle: 'या एक भावना चुनें',
      searchTitle: 'अपनी स्थिति से श्लोक खोजें', placeholder: 'जैसे: बॉस का दबाव, रात को नींद नहीं, kaam mein mann nahi lagta',
      orPick: 'या चुनें', none: 'कोई श्लोक नहीं मिला। दूसरे शब्द आज़माएँ, जैसे "चिंता" या "डर"।', more: 'और दिखाएँ',
      results: 'श्लोक मिले', readTitle: 'पूरी गीता', soon: 'जल्द आ रहा है', chapter: 'अध्याय', jump: 'श्लोक पर जाएँ', back: '← अध्यायों पर वापस',
      doNow: 'आज ऐसे अपनाएँ', verses: 'श्लोक', settings: 'सेटिंग', language: 'भाषा', notif: 'रोज़ का श्लोक नोटिफ़िकेशन', time: 'समय',
      notifOn: 'हर दिन इस समय नया श्लोक आएगा। भरोसे के लिए ऐप महीने में एक बार खोल लें।',
      notifDenied: 'नोटिफ़िकेशन की अनुमति नहीं मिली। फ़ोन की सेटिंग में अनुमति दें।',
      notifWeb: 'नोटिफ़िकेशन सिर्फ़ फ़ोन ऐप में काम करते हैं।',
      about: 'यह ऐप भगवद्गीता से मार्गदर्शन के लिए है। यह डॉक्टर, काउंसलर या किसी पेशेवर सलाह का विकल्प नहीं है।',
      helpTitle: 'पहले अपना ध्यान रखें',
      helpBody: 'आप जो महसूस कर रहे हैं वह मायने रखता है। अगर आप खुद को नुकसान पहुँचाने के बारे में सोच रहे हैं, तो कृपया अभी किसी से बात करें। भारत में Tele-MANAS पर 24x7 मुफ़्त सहायता मिलती है:',
      softBody: 'अगर यह भारीपन कई दिनों से है, तो किसी अपने से या काउंसलर से बात करना मदद कर सकता है। भारत में Tele-MANAS (24x7, मुफ़्त):',
      call: 'कॉल करें',
      context: 'संदर्भ', keyword: 'एक शब्द', notSay: 'यह श्लोक क्या नहीं कहता', deeper: 'संदर्भ, एक शब्द और सही समझ',
      interp: 'यह सरल अर्थ है, शब्दशः अनुवाद नहीं।',
      savedTitle: 'सहेजे हुए श्लोक', savedEmpty: 'अभी कुछ नहीं सहेजा। किसी भी श्लोक पर "सहेजें" दबाएँ, ताकि कठिन दिन पर फिर पढ़ सकें।',
      postTitle: 'आज की पोस्ट', postSub: 'Instagram पेज से, उसी समय जब पोस्ट होती है।', postOffline: 'इंटरनेट नहीं है। पिछली पोस्ट दिख रही हैं।',
      postNone: 'अभी कोई पोस्ट नहीं मिली।', reel: 'रील', carousel: 'कैरसेल',
      follow: 'Instagram पर फ़ॉलो करें', followSub: 'रोज़ एक श्लोक, आपकी भाषा में।',
      jayanti: 'गीता जयंती', jayantiDay: function (n) { return 'दिन ' + n + '/7'; }, jayantiToday: 'आज गीता जयंती है',
      jayantiSub: 'परंपरा के अनुसार गीता के उपदेश का दिन। 7 दिन, 7 शिक्षाएँ।', jayantiIn: function (d) { return 'गीता जयंती में ' + d + ' दिन'; },
      sendTo: 'इसे उन्हें भेजें जिन्हें आज इसकी ज़रूरत है।', appLine: 'Gita Daily ऐप'
    },
    en: {
      tabs: ['Today', 'Search', 'Read', 'Saved', 'Settings'],
      today: 'Shloka of the day', meaning: 'Meaning', share: 'Share', shareImg: 'Share as image', copied: 'Copied',
      save: 'Save', saved: 'Saved', unsave: 'Saved', savedToast: 'Saved', removedToast: 'Removed',
      lifeTitle: 'What is on your mind today?', lifeSub: 'Pick what you are going through.', feelTitle: 'Or pick a feeling',
      searchTitle: 'Find a shloka for your situation', placeholder: 'e.g. boss pressure, can\'t sleep, kaam mein mann nahi lagta',
      orPick: 'Or pick one', none: 'No shloka found. Try other words like "worry" or "fear".', more: 'Show more',
      results: 'shlokas found', readTitle: 'Read the Gita', soon: 'Coming soon', chapter: 'Chapter', jump: 'Jump to verse', back: '← Back to chapters',
      doNow: 'Apply it today', verses: 'verses', settings: 'Settings', language: 'Language', notif: 'Daily shloka notification', time: 'Time',
      notifOn: 'A new shloka arrives at this time every day. For reliability, open the app once a month.',
      notifDenied: 'Notification permission was not granted. Please allow it in your phone settings.',
      notifWeb: 'Notifications only work in the phone app.',
      about: 'This app offers guidance from the Bhagavad Gita. It is not a substitute for a doctor, counsellor or professional advice.',
      helpTitle: 'Please look after yourself first',
      helpBody: 'What you feel matters. If you are thinking about harming yourself, please talk to someone right now. In India, Tele-MANAS offers free 24x7 support:',
      softBody: 'If this heaviness has lasted many days, talking to someone close or a counsellor can help. In India, Tele-MANAS (free, 24x7):',
      call: 'Call',
      context: 'Context', keyword: 'One word', notSay: 'What this verse does NOT say', deeper: 'Context, one word and the right reading',
      interp: 'This is a plain meaning, not a word-for-word translation.',
      savedTitle: 'Saved shlokas', savedEmpty: 'Nothing saved yet. Tap "Save" on any shloka to keep it for a hard day.',
      postTitle: 'Today\'s post', postSub: 'From the Instagram page, as soon as it goes live.', postOffline: 'You are offline. Showing earlier posts.',
      postNone: 'No posts yet.', reel: 'Reel', carousel: 'Carousel',
      follow: 'Follow on Instagram', followSub: 'One verse a day, in your language.',
      jayanti: 'Gita Jayanti', jayantiDay: function (n) { return 'Day ' + n + ' of 7'; }, jayantiToday: 'Today is Gita Jayanti',
      jayantiSub: 'Traditionally observed as the day the Gita was spoken. 7 days, 7 teachings.', jayantiIn: function (d) { return d + ' days to Gita Jayanti'; },
      sendTo: 'Send this to someone who needs it today.', appLine: 'Gita Daily app'
    }
  };

  /* ---------- Gita Jayanti countdown (same plan as the Instagram pages) ---------- */
  var JAYANTI = { date: '2026-12-20', start: '2026-12-14', days: [
    ['2.20', 'आत्मा अमर है', 'The Self is eternal'], ['2.47', 'फल की आसक्ति के बिना कर्म', 'Action without clinging to results'],
    ['6.35', 'मन को साधा जा सकता है', 'The mind can be trained'], ['14.24', 'तीन गुणों से ऊपर', 'Rising above the three gunas'],
    ['9.26', 'प्रेम से भक्ति', 'Devotion with love'], ['6.30', 'सब में ईश्वर', 'The Divine in all'], ['2.55', 'स्थिर बुद्धि (स्थितप्रज्ञ)', 'Steady wisdom (sthitaprajna)']
  ] };

  /* ---------- situation words -> moods (Hindi, Hinglish and English) ---------- */
  var SYN = [
    ['anger', ['gussa', 'gusse', 'krodh', 'anger', 'angry', 'chidh', 'irritat', 'गुस्सा', 'क्रोध', 'चिढ़']],
    ['fear', ['darr', 'dar lag', 'daro', 'bhay', 'fear', 'scared', 'afraid', 'nervous', 'डर', 'भय']],
    ['sadness', ['udaas', 'udas', 'dukh', 'sad', 'nirash', 'hopeless', 'low', 'उदास', 'दुख', 'दुःख', 'निराश']],
    ['grief', ['mrityu', 'maut', 'death', 'died', 'passed away', 'loss', 'khoya', 'shok', 'grief', 'शोक', 'मृत्यु', 'मौत']],
    ['anxiety', ['chinta', 'tension', 'anxiety', 'anxious', 'worry', 'worried', 'ghabra', 'चिंता', 'घबराहट', 'टेंशन']],
    ['stress', ['stress', 'pressure', 'tanav', 'burnout', 'thak', 'tired', 'तनाव', 'दबाव', 'थक']],
    ['confusion', ['confus', 'ulajh', 'uljhan', 'kya karun', 'decision', 'faisla', 'उलझन', 'कन्फ्यूज', 'फैसला']],
    ['doubt', ['shak', 'sandeh', 'doubt', 'unsure', 'संदेह', 'शक']],
    ['courage', ['himmat', 'hausla', 'courage', 'brave', 'sahas', 'हिम्मत', 'हौसला', 'साहस']],
    ['motivation', ['motivat', 'prerna', 'inspire', 'give up', 'haar', 'हार', 'प्रेरणा']],
    ['focus', ['focus', 'concentrat', 'dhyan', 'man nahi lag', 'mann nahi lag', 'padhai', 'study', 'distract', 'ध्यान', 'एकाग्र', 'पढ़ाई', 'मन नहीं लग']],
    ['restlessness', ['bechain', 'restless', 'bhatak', 'mann bhatak', 'बेचैन', 'भटक']],
    ['peace', ['shanti', 'shaanti', 'peace', 'calm', 'sukoon', 'सुकून', 'शांति']],
    ['desire', ['ichha', 'lobh', 'craving', 'temptation', 'lalach', 'lust', 'इच्छा', 'लालच', 'लोभ']],
    ['duty', ['kartavya', 'duty', 'zimmedari', 'jimmedari', 'responsib', 'कर्तव्य', 'ज़िम्मेदारी', 'जिम्मेदारी']],
    ['patience', ['dhairya', 'sabr', 'patience', 'wait', 'धैर्य', 'सब्र']],
    ['acceptance', ['accept', 'swikar', 'sweekar', 'let go', 'letting go', 'स्वीकार']],
    ['wisdom', ['gyan', 'gyaan', 'wisdom', 'knowledge', 'ज्ञान']],
    ['self-control', ['sanyam', 'control', 'addiction', 'habit', 'aadat', 'phone', 'mobile', 'porn', 'संयम', 'आदत', 'लत']],
    ['contentment', ['santosh', 'content', 'khushi', 'happy', 'संतोष']],
    ['hope', ['umeed', 'ummeed', 'hope', 'asha', 'aasha', 'faith', 'bharosa', 'उम्मीद', 'आशा', 'भरोसा', 'निराशा']],
    ['loneliness', ['akela', 'akelapan', 'alone', 'lonely', 'koi nahi', 'अकेला', 'अकेलापन']],
    ['guilt', ['galti', 'guilt', 'guilty', 'pachtav', 'paap', 'regret', 'sorry', 'forgive', 'maaf', 'शर्म', 'गलती', 'पछतावा', 'पाप', 'माफ़']]
  ];
  LIFE_MOODS.forEach(function (k) { if (MD.moods[k] && MD.moods[k].w) SYN.unshift([k, MD.moods[k].w]); });
  var OUTCOME = ['phal', 'outcome', 'success', 'failure', 'safal', 'asafal', 'naukri', 'job', 'career', 'fail', 'नौकरी', 'परिणाम', 'फल', 'असफल', 'सफल'];
  var CRISIS = ['suicide', 'suicidal', 'khudkushi', 'khud kushi', 'kill myself', 'end my life', 'want to die', 'marna chahta', 'marna chahti', 'mar jaun', 'jeena nahi', 'self harm', 'self-harm', 'आत्महत्या', 'खुदकुशी', 'मरना चाहता', 'मरना चाहती', 'जीना नहीं', 'मर जाऊं', 'मर जाऊँ'];
  var SOFT = ['depress', 'hopeless', 'worthless', 'no reason to live', 'डिप्रेशन', 'अवसाद'];

  /* ---------- helpers ---------- */
  var $view = document.getElementById('view');
  var $tabs = document.getElementById('tabs');
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem('gita.' + k); localStorage.setItem('gita.' + k, v); } catch (e) { return null; } }
  function loadJSON(k, d) { try { var s = store(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } }
  var state = {
    lang: store('lang') === 'en' ? 'en' : 'hi',
    tab: 'today', mood: null, query: '', shown: 10, chapter: null,
    notif: store('notif') === '1',
    time: store('time') || '07:00',
    saved: loadJSON('saved', [])
  };
  function t() { return T[state.lang]; }
  function L(pair) { return state.lang === 'hi' ? pair[0] : pair[1]; }
  function moodLabel(k) { return MOODS[k] ? L(MOODS[k]) : k; }
  function meaning(v, clean) {
    var m = state.lang === 'hi' ? v.meaning_hi : v.meaning_en;
    return clean ? m.replace(/^(श्रीकृष्ण बोले:|Krishna said:)\s*/, '') : m;
  }
  function cap(name) { try { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]; } catch (e) { return null; } }
  var toastTimer;
  function toast(msg) {
    var el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false; clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 1800);
  }
  function bgFor(c) {
    var m = (c.moods || []).filter(function (x) { return MD.bg[x]; })[0];
    return 'bg/' + (m ? MD.bg[m] : 'k7769') + '.webp';
  }
  function hookFor(c) {
    var m = (c.moods || []).filter(function (x) { return MD.moods[x] && MD.moods[x].q; })[0];
    return m ? L(MD.moods[m].q) : GL(c, 'h');
  }
  function isSaved(id) { return state.saved.indexOf(id) >= 0; }
  function toggleSave(id) {
    var i = state.saved.indexOf(id);
    if (i >= 0) state.saved.splice(i, 1); else state.saved.unshift(id);
    store('saved', JSON.stringify(state.saved));
    toast(i >= 0 ? t().removedToast : t().savedToast);
    document.querySelectorAll('[data-save="' + id + '"]').forEach(function (b) { saveBtnUpdate(b, id); });
    if (state.tab === 'saved') render(true);
  }
  function saveBtn(id) { return '<button class="btn" data-save="' + esc(id) + '" aria-pressed="' + isSaved(id) + '">' + (isSaved(id) ? '★ ' + esc(t().unsave) : '☆ ' + esc(t().save)) + '</button>'; }
  function saveBtnUpdate(b, id) { b.setAttribute('aria-pressed', isSaved(id)); b.textContent = isSaved(id) ? '★ ' + t().unsave : '☆ ' + t().save; }

  /* ---------- dates ---------- */
  function dayNum(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((x.getTime() - x.getTimezoneOffset() * 60000) / 86400000); }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dateOf(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var POOL = GUIDE;
  function dailyFor(d) { return POOL[dayNum(d) % POOL.length]; }
  function ref(id) { return (state.lang === 'hi' ? 'गीता ' : 'Gita ') + id; }

  /* ---------- search ---------- */
  function norm(s) { return String(s).toLowerCase(); }
  function hasAny(q, list) { return list.some(function (w) { return q.indexOf(w) >= 0; }); }
  function search(query, mood) {
    var q = norm(query).trim();
    if (!q && !mood) return { crisis: false, soft: false, list: [] };
    var crisis = hasAny(q, CRISIS), soft = !crisis && hasAny(q, SOFT);
    var matched = {};
    SYN.forEach(function (row) { if (hasAny(q, row[1])) matched[row[0]] = LIFE_MOODS.indexOf(row[0]) >= 0 ? 4 : 3; });
    if (hasAny(q, OUTCOME)) { matched.stress = matched.stress || 2; matched.anxiety = matched.anxiety || 2; }
    if (soft) { matched.sadness = 3; matched.peace = 2; }
    if (mood) matched[mood] = 5;
    var tokens = q.split(/[^a-z0-9ऀ-ॿ]+/).filter(function (w) { return w.length >= 3; });
    var scored = GUIDE.map(function (v) {
      var s = 0;
      v.moods.forEach(function (m) { if (matched[m]) s += matched[m]; });
      var hay = norm(v.he + ' ' + v.hh + ' ' + v.se + ' ' + v.sh);
      tokens.forEach(function (w) { if (hay.indexOf(w) >= 0) s += 0.7; });
      return { v: v, s: s };
    }).filter(function (x) { return x.s >= 1.5; });
    if (mood) scored = scored.filter(function (x) { return x.v.moods.indexOf(mood) >= 0; });
    var best = null, bs = 0;
    Object.keys(matched).forEach(function (m) { if (MD.moods[m] && matched[m] > bs) { bs = matched[m]; best = m; } });
    scored.forEach(function (x) { if (best) { var ix = MD.moods[best].v.indexOf(x.v.id); if (ix >= 0) x.s += 10 - ix * 0.5; } });
    scored.sort(function (a, b) { return b.s - a.s || a.v.verse - b.v.verse; });
    return { crisis: crisis, soft: soft, mood: best, list: scored.map(function (x) { return x.v; }) };
  }

  /* ---------- views ---------- */
  function deeper(c) {
    var ctx = MD.ctx[String(c.chapter)];
    var who = L(SPEAKER[c.sp] || SPEAKER.K) + ' · ' + L(LISTENER[c.sp] || LISTENER.K) + ' · ' + t().chapter + ' ' + c.chapter;
    return '<div class="deep">' +
      '<div><div class="lab">' + esc(t().context) + '</div><p class="sub strong">' + esc(who) + '</p>' + (ctx ? '<p>' + esc(L(ctx)) + '</p>' : '') + '</div>' +
      (c.kw ? '<div><div class="lab">' + esc(t().keyword) + '</div><p><span class="kw">' + esc(c.kw[0]) + '</span> = ' + esc(state.lang === 'hi' ? c.kw[1] : c.kw[2]) + '</p></div>' : '') +
      (c.no ? '<div><div class="lab">' + esc(t().notSay) + '</div><p>' + esc(L(c.no)) + '</p></div>' : '') +
      '</div>';
  }
  function guideCard(c, opts) {
    opts = opts || {};
    var head = opts.hook ? hookFor(c) : GL(c, 'h');
    return '<article class="card scard' + (opts.hero ? ' hero' : '') + '">' +
      '<div class="cover" style="background-image:url(' + bgFor(c) + ')"><div class="shade">' +
        (opts.pill ? '<span class="pill">' + esc(opts.pill) + '</span>' : '') +
        '<p class="hook">' + esc(head) + '</p>' +
        '<p class="sk">' + esc(c.sanskrit) + '</p>' +
        '<p class="ref">— ' + esc(ref(c.id)) + ' · ' + esc(speakerName(c)) + '</p>' +
      '</div></div>' +
      '<div class="inner">' +
        (opts.hook ? '<p class="headline">' + esc(GL(c, 'h')) + '</p>' : '') +
        '<div><div class="lab">' + esc(t().meaning) + '</div><p class="meaning">' + esc(GL(c, 's')) + '</p><p class="note">' + esc(t().interp) + '</p></div>' +
        (opts.open ? deeper(c) : '<details><summary>' + esc(t().deeper) + '</summary>' + deeper(c) + '</details>') +
        '<div class="actions">' + saveBtn(c.id) + '<button class="btn primary" data-img="' + c.id + '">' + esc(t().shareImg) + '</button><button class="btn" data-shareg="' + c.id + '">' + esc(t().share) + '</button></div>' +
      '</div></article>';
  }
  function verseCard(v, opts) {
    opts = opts || {};
    var gid = GBYID[v.id];
    return '<article class="card" id="v-' + v.chapter + '-' + v.verse + '">' +
      '<div class="meta"><span>' + esc(ref(v.id)) + '</span><span>' + esc(speakerName(v)) + '</span></div>' +
      '<p class="sk">' + esc(v.sanskrit) + '</p>' +
      '<div><div class="lab">' + esc(t().meaning) + '</div><p class="meaning">' + esc(meaning(v, false)) + '</p></div>' +
      (gid && gid.kw ? '<details><summary>' + esc(t().deeper) + '</summary>' + deeper(gid) + '</details>' : '') +
      '<div class="actions">' + saveBtn('v:' + v.id) + (gid ? '<button class="btn" data-img="' + v.id + '">' + esc(t().shareImg) + '</button>' : '') + '<button class="btn" data-share="' + v.id + '">' + esc(t().share) + '</button></div></article>';
  }
  function moodBox(m) {
    var g = MD.moods[m]; if (!g) return '';
    return '<section class="card hero moodbox"><div class="lab">' + esc(moodLabel(m)) + '</div>' +
      (g.q ? '<p class="hook big">' + esc(L(g.q)) + '</p>' : '') +
      '<p class="headline">' + esc(L(g.t)) + '</p>' +
      '<div class="lab">' + esc(t().doNow) + '</div><ol class="steps">' + g.a.map(function (x) { return '<li>' + esc(L(x)) + '</li>'; }).join('') + '</ol>' +
      '<p class="note">' + esc(t().sendTo) + '</p></section>';
  }
  function helpCard(soft) {
    return '<section class="card help" role="note"><h2>' + esc(t().helpTitle) + '</h2><p>' + esc(soft ? t().softBody : t().helpBody) +
      '</p><div class="actions"><a class="btn primary" href="tel:14416" style="text-decoration:none;display:inline-flex;align-items:center">' + esc(t().call) + ' 14416</a></div></section>';
  }
  function chips(list, selected) {
    return '<div class="chips" role="group">' + list.map(function (m) {
      return '<button class="chip" data-mood="' + m + '" aria-pressed="' + (selected === m) + '">' + esc(moodLabel(m)) + '</button>';
    }).join('') + '</div>';
  }
  function followCard() {
    var h = IG[state.lang];
    return '<section class="card follow"><div><h2>' + esc(t().follow) + '</h2><p class="sub">' + esc(t().followSub) + '</p></div>' +
      '<a class="btn primary" href="https://instagram.com/' + h + '" target="_blank" rel="noopener">@' + h + '</a></section>';
  }
  function jayantiCard(now) {
    var day = dateOf(JAYANTI.date), start = dateOf(JAYANTI.start), today = dateOf(ymd(now));
    var diff = Math.round((day - today) / 86400000);
    if (diff < 0 || diff > 13) return '';
    if (today < start) return '<section class="card jayanti"><div class="lab">' + esc(t().jayanti) + '</div><p class="headline">' + esc(t().jayantiIn(diff)) + '</p><p class="sub">' + esc(t().jayantiSub) + '</p></section>';
    var n = Math.round((today - start) / 86400000) + 1, d = JAYANTI.days[n - 1], c = GBYID[d[0]];
    return '<section class="jayanti-wrap"><div class="card jayanti"><div class="lab">' + esc(t().jayanti) + ' · ' + esc(t().jayantiDay(n)) + '</div>' +
      '<p class="headline">' + esc(diff === 0 ? t().jayantiToday : t().jayantiIn(diff)) + '</p><p class="sub">' + esc(state.lang === 'hi' ? d[1] : d[2]) + '</p></div>' +
      (c ? guideCard(c, { pill: t().jayantiDay(n) }) : '') + '</section>';
  }

  function viewToday() {
    var now = new Date(), v = dailyFor(now);
    return '<header><div class="brand">Daily Dose of Gita</div><h1>' + esc(t().today) + '</h1></header>' +
      jayantiCard(now) +
      guideCard(v, { hero: true, open: true, pill: t().today, hook: true }) +
      '<section class="card"><h2>' + esc(t().lifeTitle) + '</h2><p class="sub">' + esc(t().lifeSub) + '</p>' + chips(LIFE_MOODS, null) +
      '<h2 style="margin-top:8px">' + esc(t().feelTitle) + '</h2>' + chips(FEEL_MOODS, null) + '</section>' +
      '<section class="card" id="posts"><h2>' + esc(t().postTitle) + '</h2><p class="sub">' + esc(t().postSub) + '</p><div id="postList">' + postsHtml(cachedPosts(), false) + '</div></section>' +
      followCard() +
      '<p class="note">' + esc(t().about) + '</p>';
  }

  function viewSearch() {
    var r = search(state.query, state.mood);
    var html = '<header><h1>' + esc(t().searchTitle) + '</h1></header>' +
      '<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="' + esc(t().placeholder) + '" value="' + esc(state.query) + '">' +
      '<div><h2>' + esc(t().orPick) + '</h2><div style="height:8px"></div>' + chips(LIFE_MOODS, state.mood) + '<div style="height:8px"></div>' + chips(FEEL_MOODS, state.mood) + '</div><div id="results">';
    html += resultsHtml(r);
    return html + '</div><p class="note">' + esc(t().about) + '</p>';
  }
  function resultsHtml(r) {
    var out = '';
    if (r.crisis) return helpCard(false);
    if (r.soft) out += helpCard(true);
    if (!state.query.trim() && !state.mood) return out;
    if (!r.list.length) return out + '<p class="empty">' + esc(t().none) + '</p>';
    if (r.mood) out += moodBox(r.mood);
    out += '<p class="sub">' + r.list.length + ' ' + esc(t().results) + '</p>';
    out += r.list.slice(0, state.shown).map(function (v) { return guideCard(v); }).join('');
    if (r.list.length > state.shown) out += '<button class="btn" id="more">' + esc(t().more) + '</button>';
    return out;
  }

  function viewRead() {
    if (state.chapter) {
      var vs = VERSES.filter(function (v) { return v.chapter === state.chapter; });
      var name = L(CHAPTERS[state.chapter - 1]), ctx = MD.ctx[String(state.chapter)];
      return '<button class="btn back" id="back">' + esc(t().back) + '</button><header><div class="brand">' + esc(t().chapter) + ' ' + state.chapter + '</div><h1>' + esc(name) + '</h1><p class="sub">' + vs.length + ' ' + esc(t().verses) + '</p>' + (ctx ? '<p class="ctxline">' + esc(L(ctx)) + '</p>' : '') + '</header>' +
        '<div><h2>' + esc(t().jump) + '</h2><div style="height:8px"></div><div class="jump">' + vs.map(function (v) { return '<button data-jump="' + v.chapter + '-' + v.verse + '">' + v.verse + '</button>'; }).join('') + '</div></div>' +
        vs.map(function (v) { return verseCard(v); }).join('');
    }
    return '<header><h1>' + esc(t().readTitle) + '</h1></header><div class="chapters">' + CHAPTERS.map(function (c, i) {
      var n = i + 1, ok = !!AVAILABLE[n];
      return '<button class="chapter" ' + (ok ? 'data-chapter="' + n + '"' : 'disabled') + '><b>' + esc(t().chapter) + ' ' + n + '</b><span>' + esc(L(c)) + '</span>' + (ok ? '' : '<span class="note">' + esc(t().soon) + '</span>') + '</button>';
    }).join('') + '</div>';
  }

  function viewSaved() {
    var items = state.saved.map(function (id) {
      if (id.indexOf('v:') === 0) { var v = BYID[id.slice(2)]; return v ? verseCard(v) : ''; }
      var c = GBYID[id]; return c ? guideCard(c) : '';
    }).join('');
    return '<header><h1>' + esc(t().savedTitle) + '</h1></header>' + (items || '<p class="empty">' + esc(t().savedEmpty) + '</p>');
  }

  function viewSettings() {
    var native = !!cap('LocalNotifications');
    return '<header><h1>' + esc(t().settings) + '</h1></header>' +
      '<section class="card"><div class="row"><label for="lang">' + esc(t().language) + '</label><select id="lang" style="width:auto"><option value="hi"' + (state.lang === 'hi' ? ' selected' : '') + '>हिन्दी</option><option value="en"' + (state.lang === 'en' ? ' selected' : '') + '>English</option></select></div></section>' +
      '<section class="card"><div class="row"><span id="nl">' + esc(t().notif) + '</span><button class="switch" id="notif" role="switch" aria-labelledby="nl" aria-checked="' + state.notif + '"></button></div>' +
      '<div class="row"><label for="time">' + esc(t().time) + '</label><input id="time" type="time" value="' + esc(state.time) + '" style="width:auto"></div>' +
      '<p class="note" id="notifNote">' + esc(native ? t().notifOn : t().notifWeb) + '</p></section>' +
      followCard() +
      '<p class="note">' + esc(t().about) + '</p>';
  }

  /* ---------- today's post (from the Instagram pages' public manifest) ---------- */
  var POSTS_BASE = 'https://raw.githubusercontent.com/anjaltiwari1994/daily-dose-of-gita/post-images/';
  function postsKey() { return 'posts.' + state.lang; }
  function cachedPosts() { return loadJSON(postsKey(), []); }
  function livePosts(list) {
    var now = new Date();
    return list.filter(function (p) {
      if (!p || !p.date || !p.slot || !p.files || !p.files.length) return false;
      var d = dateOf(p.date), hm = p.slot.split(':');
      // Slots are India time (+05:30). Convert to an absolute time so it works in any phone time zone.
      var at = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), +hm[0], +hm[1]) - 330 * 60000;
      return at <= now.getTime();
    }).sort(function (a, b) { return (b.date + b.slot).localeCompare(a.date + a.slot); }).slice(0, 3);
  }
  function postsHtml(list, offline) {
    var live = livePosts(list);
    if (!live.length) return '<p class="note">' + esc(offline ? t().postOffline : t().postNone) + '</p>';
    return (offline ? '<p class="note">' + esc(t().postOffline) + '</p>' : '') + live.map(function (p) {
      var media = p.type === 'REEL'
        ? '<video class="pmedia" controls preload="metadata" playsinline src="' + esc(POSTS_BASE + p.files[0]) + '#t=1"></video>'
        : '<div class="strip">' + p.files.map(function (f) { return '<img loading="lazy" alt="" src="' + esc(POSTS_BASE + f) + '" onerror="this.remove()">'; }).join('') + '</div>';
      return '<article class="post"><div class="meta"><span class="pill">' + esc(p.type === 'REEL' ? t().reel : t().carousel) + '</span><span>' + esc(p.date) + ' · ' + esc(p.slot) + '</span>' + (p.ref ? '<span>' + esc(ref(p.ref)) + '</span>' : '') + '</div>' +
        '<p class="headline">' + esc(p.hook || '') + '</p>' + media + '</article>';
    }).join('');
  }
  function fetchPosts() {
    if (!window.fetch) return;
    var lang = state.lang, file = lang === 'hi' ? 'manifest/gita_hi_posts.jsonl' : 'manifest/gita_en_posts.jsonl';
    fetch(POSTS_BASE + file, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (txt) {
      var list = txt.split('\n').map(function (l) { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
      var keep = list.slice(-40);
      try { localStorage.setItem('gita.posts.' + lang, JSON.stringify(keep)); } catch (e) {}
      var box = document.getElementById('postList');
      if (box && state.lang === lang) box.innerHTML = postsHtml(keep, false);
    }).catch(function () {
      var box = document.getElementById('postList');
      if (box) box.innerHTML = postsHtml(cachedPosts(), true);
    });
  }

  /* ---------- render ---------- */
  var ICONS = ['☀', '🔍', '📖', '★', '⚙'];
  var KEYS = ['today', 'search', 'read', 'saved', 'settings'];
  function renderTabs() {
    $tabs.innerHTML = KEYS.map(function (k, i) {
      return '<button class="tab" data-tab="' + k + '"' + (state.tab === k ? ' aria-current="page"' : '') + '><span class="ic" aria-hidden="true">' + ICONS[i] + '</span><span>' + esc(t().tabs[i]) + '</span></button>';
    }).join('');
  }
  function render(keepScroll) {
    document.documentElement.lang = state.lang;
    var y = window.scrollY;
    $view.innerHTML = state.tab === 'today' ? viewToday() : state.tab === 'search' ? viewSearch() : state.tab === 'read' ? viewRead() : state.tab === 'saved' ? viewSaved() : viewSettings();
    renderTabs();
    window.scrollTo(0, keepScroll ? y : 0);
    if (state.tab === 'today') fetchPosts();
  }
  function refreshResults() {
    var box = document.getElementById('results');
    if (box) box.innerHTML = resultsHtml(search(state.query, state.mood));
  }
  function go(tab) { state.tab = tab; render(); }

  /* ---------- sharing ---------- */
  function shareText(text) {
    var sh = cap('Share');
    if (sh && sh.share) { sh.share({ text: text }).catch(function () {}); return; }
    if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(t().copied); }, function () {});
  }
  function tail() { return '\n\n' + t().sendTo + '\n@' + IG[state.lang] + ' · ' + t().appLine; }
  function shareVerse(id, isGuide) {
    if (isGuide) { var c = GBYID[id]; if (!c) return; shareText(GL(c, 'h') + '\n\n' + c.sanskrit + '\n\n' + GL(c, 's') + '\n\n— ' + ref(c.id) + tail()); return; }
    var v = BYID[id]; if (!v) return;
    shareText(v.sanskrit + '\n\n' + meaning(v, true) + '\n\n— ' + ref(v.id) + tail());
  }

  // Share card: page-style image (painted background, hook, shloka, meaning, handle), 1080x1350.
  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    words.forEach(function (w) { var test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line); return lines;
  }
  function drawCard(c) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var x = cv.getContext('2d');
        var s = Math.max(W / img.width, H / img.height), iw = img.width * s, ih = img.height * s;
        x.drawImage(img, (W - iw) / 2, (H - ih) / 2.6, iw, ih);
        var g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(20,13,42,.55)'); g.addColorStop(.35, 'rgba(20,13,42,.72)'); g.addColorStop(1, 'rgba(12,8,26,.95)');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        var ui = '"Noto Sans Devanagari","Noto Sans",system-ui,sans-serif', serif = '"Noto Serif Devanagari","Noto Sans Devanagari",serif';
        x.textAlign = 'center'; x.textBaseline = 'top';
        x.fillStyle = '#e8b14f'; x.font = '600 30px ' + ui; x.fillText('DAILY DOSE OF GITA', W / 2, 70);
        // Lay out first, then centre the block vertically.
        var blocks = [];
        x.font = '700 64px ' + ui; wrap(x, hookFor(c), 900).forEach(function (l) { blocks.push(['700 64px ' + ui, '#ffffff', l, 84]); });
        blocks.push(null);
        x.font = '500 46px ' + serif; c.sanskrit.split('\n').forEach(function (part) { wrap(x, part, 950).forEach(function (l) { blocks.push(['500 46px ' + serif, '#e8b14f', l, 70]); }); });
        blocks.push(null);
        x.font = '400 40px ' + ui; var mean = wrap(x, GL(c, 's'), 900); if (mean.length > 6) { mean = mean.slice(0, 6); mean[5] += '…'; }
        mean.forEach(function (l) { blocks.push(['400 40px ' + ui, '#f6efe2', l, 58]); });
        blocks.push(null);
        blocks.push(['600 36px ' + ui, '#e8b14f', '— ' + (state.lang === 'hi' ? 'भगवद्गीता ' : 'Bhagavad Gita ') + c.id, 48]);
        var total = blocks.reduce(function (a, b) { return a + (b ? b[3] : 40); }, 0), y = Math.max(140, (H - total) / 2);
        blocks.forEach(function (b) { if (!b) { y += 40; return; } x.font = b[0]; x.fillStyle = b[1]; x.fillText(b[2], W / 2, y); y += b[3]; });
        x.fillStyle = 'rgba(246,239,226,.9)'; x.font = '500 32px ' + ui; x.fillText('@' + IG[state.lang], W / 2, H - 100);
        resolve(cv);
      };
      img.onerror = reject; img.src = bgFor(c);
    });
  }
  function shareImage(id) {
    var c = GBYID[id]; if (!c) return;
    var text = hookFor(c) + '\n— ' + ref(c.id) + tail();
    drawCard(c).then(function (cv) {
      var dataUrl = cv.toDataURL('image/jpeg', 0.9), b64 = dataUrl.split(',')[1], name = 'gita-' + c.id.replace('.', '-') + '.jpg';
      var FS = cap('Filesystem'), SH = cap('Share');
      if (FS && SH) {
        return FS.writeFile({ path: name, data: b64, directory: 'CACHE' }).then(function (r) {
          return SH.share({ text: text, files: [r.uri], dialogTitle: t().shareImg });
        });
      }
      return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, 'image/jpeg', 0.9); }).then(function (blob) {
        var file = window.File ? new File([blob], name, { type: 'image/jpeg' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], text: text });
        var a = document.createElement('a'); a.href = dataUrl; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      });
    }).catch(function () { shareVerse(id, true); });
  }

  /* ---------- notifications ---------- */
  function scheduleNotifications() {
    var LN = cap('LocalNotifications');
    if (!LN) return Promise.resolve('web');
    return LN.requestPermissions().then(function (p) {
      if (p.display !== 'granted') return 'denied';
      return LN.createChannel({ id: 'daily', name: 'Daily shloka', importance: 4 }).catch(function () {})
        .then(function () { return LN.getPending(); })
        .then(function (pend) { return pend.notifications.length ? LN.cancel({ notifications: pend.notifications }) : null; })
        .then(function () {
          var hm = state.time.split(':'), now = new Date(), list = [];
          for (var i = 0; i < 30; i++) {
            var at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, +hm[0], +hm[1], 0);
            if (at <= now) continue;
            var v = dailyFor(at);
            list.push({
              id: dayNum(at), channelId: 'daily',
              title: hookFor(v),
              body: GL(v, 'h') + ' · ' + ref(v.id),
              schedule: { at: at, allowWhileIdle: true }
            });
          }
          return list.length ? LN.schedule({ notifications: list }) : null;
        }).then(function () { return 'ok'; });
    }).catch(function () { return 'denied'; });
  }
  function cancelNotifications() {
    var LN = cap('LocalNotifications'); if (!LN) return;
    LN.getPending().then(function (p) { if (p.notifications.length) LN.cancel({ notifications: p.notifications }); }).catch(function () {});
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-tab]'))) return go(el.dataset.tab);
    if ((el = e.target.closest('[data-save]'))) return toggleSave(el.dataset.save);
    if ((el = e.target.closest('[data-img]'))) return shareImage(el.dataset.img);
    if ((el = e.target.closest('[data-share]'))) return shareVerse(el.dataset.share);
    if ((el = e.target.closest('[data-shareg]'))) return shareVerse(el.dataset.shareg, true);
    if ((el = e.target.closest('[data-chapter]'))) { state.chapter = +el.dataset.chapter; return render(); }
    if (e.target.closest('#back')) { state.chapter = null; return render(); }
    if ((el = e.target.closest('[data-jump]'))) { var tgt = document.getElementById('v-' + el.dataset.jump); if (tgt) tgt.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if ((el = e.target.closest('[data-mood]'))) {
      var m = el.dataset.mood;
      state.mood = (state.tab === 'search' && state.mood === m) ? null : m;
      state.query = ''; state.shown = 10; state.tab = 'search'; render(); return;
    }
    if (e.target.closest('#more')) { state.shown += 10; refreshResults(); return; }
    if (e.target.closest('#notif')) {
      state.notif = !state.notif; store('notif', state.notif ? '1' : '0');
      var sw = document.getElementById('notif'); sw.setAttribute('aria-checked', state.notif);
      var note = document.getElementById('notifNote');
      if (state.notif) {
        scheduleNotifications().then(function (r) {
          if (r === 'denied') { state.notif = false; store('notif', '0'); sw.setAttribute('aria-checked', 'false'); }
          note.textContent = r === 'denied' ? t().notifDenied : r === 'web' ? t().notifWeb : t().notifOn;
        });
      } else cancelNotifications();
    }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { state.query = e.target.value; state.mood = null; state.shown = 10; refreshResults(); document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); }); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'lang') { state.lang = e.target.value; store('lang', state.lang); render(true); if (state.notif) scheduleNotifications(); }
    if (e.target.id === 'time') { state.time = e.target.value || '07:00'; store('time', state.time); if (state.notif) scheduleNotifications(); }
  });
  var LN0 = cap('LocalNotifications');
  if (LN0 && LN0.addListener) { try { LN0.addListener('localNotificationActionPerformed', function () { go('today'); }); } catch (e) {} }

  render();
  if (state.notif) scheduleNotifications();
})();
