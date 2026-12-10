// ===== เว็บบอร์ดพูดคุย (ธาตุดิน) — JavaScript ทั้งโปรเจกต์ =====
// ใช้ HTML/CSS ของทีม (ไม่แก้ HTML) ข้อมูลทั้งหมดเก็บใน localStorage

var KEYS = {
  users: 'users',
  session: 'session',
  remembered: 'rememberedEmail',
  posts: 'posts',
  pins: 'pins',
  settings: 'settings',
  activity: 'activity',
  lastPost: 'lastPostAt'
};

var DEFAULT_AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#cfd8dc"/><circle cx="32" cy="26" r="12" fill="#90a4ae"/><ellipse cx="32" cy="58" rx="20" ry="14" fill="#90a4ae"/></svg>'
);
var USER_RE = /^[a-z0-9_]{3,20}$/;
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var MAX_AVATAR_BYTES = 500 * 1024;
var HOT_TOPIC_MIN = 3;
var REPORT_HIDE_MIN = 3;
var POST_COOLDOWN_MS = 15000;
var COMMENT_MAX = 300;
var MAP_ORIGIN = 'https://www.openstreetmap.org';  // origin เดียวที่อนุญาตให้ฝังแผนที่
var DEFAULT_CENTER = { lat: 13.75, lng: 100.5 };
var PROVINCES = {
  'กรุงเทพมหานคร': [13.7563, 100.5018],
  'กรุงเทพ': [13.7563, 100.5018],
  'เชียงใหม่': [18.7883, 98.9853],
  'เชียงราย': [19.9105, 99.8406],
  'ขอนแก่น': [16.4419, 102.836],
  'นครราชสีมา': [14.9799, 102.0978],
  'อุดรธานี': [17.4138, 102.787],
  'อุบลราชธานี': [15.2287, 104.8564],
  'ระยอง': [12.6814, 101.2816],
  'ชลบุรี': [13.3611, 100.9847],
  'นนทบุรี': [13.8621, 100.5144],
  'ปทุมธานี': [14.0208, 100.525],
  'นครปฐม': [13.8196, 100.0445],
  'สุราษฎร์ธานี': [9.1382, 99.3215],
  'สงขลา': [7.1756, 100.6143],
  'ภูเก็ต': [7.8804, 98.3923],
  'พิษณุโลก': [16.8211, 100.2659]
};

// ฐานความรู้ดิน (แนวทางเบื้องต้น ห้ามใส่ปริมาณปูน/ปุ๋ย)
var KB = [
  { title: 'สงสัยปนเปื้อน', words: ['ปนเปื้อน', 'เหม็น', 'น้ำเสีย', 'โรงงาน', 'สารเคมี', 'น้ำมัน'], steps: [
    'ห้ามปลูกพืชกินได้ทันที',
    'เก็บรูป พิกัด และตัวอย่างดิน',
    'แจ้ง คพ. 1650 (จ–ศ 08:30–18:00) หรือ LINE @Traffyfondue หรือ พด. 1760'
  ] },
  { title: 'ดินเค็ม', words: ['เค็ม', 'คราบขาว'], steps: [
    'ระบายน้ำชะล้างเกลือ เพิ่มอินทรียวัตถุ',
    'ไม่ปล่อยหน้าดินว่าง',
    'พืชทนเค็ม เช่น โสนอัฟริกัน สะเดา หญ้าแฝกพันธุ์ทนเค็ม'
  ] },
  { title: 'ดินเปรี้ยว/กรด', words: ['เปรี้ยว', 'กรด', 'ph'], steps: [
    'ตรวจ pH ก่อน แล้วปรับด้วยปูนตามค่าที่ตรวจได้',
    'ใช้ปุ๋ยอินทรีย์',
    'พืชเช่น สับปะรด ปาล์มน้ำมัน พืชตระกูลถั่วหลังปรับ'
  ] },
  { title: 'ดินแข็ง/แดง/ลูกรัง/เสื่อมโทรม', words: ['แข็ง', 'แดง', 'ลูกรัง', 'เสื่อม', 'แตกระแหง'], steps: [
    'ปลูกพืชคลุมดิน เติมปุ๋ยหมัก',
    'ห่มดินด้วยฟาง',
    'พืชเช่น หญ้าแฝก ปอเทือง ถั่วพร้า'
  ] }
];

// พจนานุกรม TH/EN สำหรับข้อความหลักของหน้า
var DICT_EN = {
  'โปรไฟล์ของฉัน': 'My profile',
  'เว็บบอร์ดพูดคุย': 'Talk board',
  'ปิดหน้าต่าง': 'Close',
  'ปิด': 'Close',
  'เข้าสู่ระบบ': 'Log in',
  'บันทึกข้อมูล': 'Save',
  'ตอบ': 'Reply',
  'รีโพสต์': 'Repost',
  'เจอเหมือนกัน': 'Same here',
  'แชร์': 'Share',
  'รายงาน': 'Report',
  'บันทึกการตั้งค่า': 'Save settings',
  'บันทึกอีเมลใหม่': 'Save new email',
  'บันทึกการตั้งค่าอีเมล': 'Save email settings',
  'บันทึกภาษา': 'Save language',
  'ตั้งค่าอีเมล (EMAIL)': 'Email settings',
  'ตั้งค่าการแจ้งเตือน (NOTIFICATION)': 'Notification settings',
  'ตั้งค่าภาษา (LANGUAGE)': 'Language settings',
  'ประวัติการรับชม (HISTORY)': 'Viewing history',
  'ชื่อ - นามสกุล': 'Full name',
  'ชื่อผู้ใช้ (Username)': 'Username',
  'คำแนะนำตัว': 'Bio',
  'อีเมล': 'Email',
  'CANCLE': 'Cancel',
  'SAVE EDITION': 'Save edition',
  'CHANGE PROFILE': 'Change photo',
  'อีเมลใหม่:': 'New email:',
  'ยืนยันรหัสผ่านปัจจุบัน (เพื่อความปลอดภัย):': 'Current password (to confirm):',
  'PLACE:': 'Place:',
  'LOCATION:': 'Location:',
  'รายละเอียดเพิ่มเติม:': 'Details:',
  'PINNED': 'Pin a place',
  'PINED LIST': 'Pinned list',
  'ตั้งค่า': 'Settings'
};
var REV_EN = {};
Object.keys(DICT_EN).forEach(function (k) { REV_EN[DICT_EN[k]] = k; });

var ROLES = ['เกษตรกร', 'สหกรณ์', 'หน่วยงาน', 'ประชาชนทั่วไป'];
var DEFAULT_ROLE = 'ประชาชนทั่วไป';
var SEED_ROLES = { demo_chiangmai: 'เกษตรกร', demo_khonkaen: 'สหกรณ์', demo_rayong: 'หน่วยงาน', demo_korat: 'ประชาชนทั่วไป' };
var SEVERITY = [
  { v: 'none', t: 'เทา (ไม่มีข้อมูล)', c: '#9E9E9E' },
  { v: 'green', t: 'เขียว (อยู่ในเกณฑ์ที่ดี)', c: '#2E7D32' },
  { v: 'yellow', t: 'เหลือง (เริ่มมีปัญหา)', c: '#F9A825' },
  { v: 'orange', t: 'ส้ม (เฝ้าระวัง)', c: '#EF6C00' },
  { v: 'red', t: 'แดง (ควรลงพื้นที่แก้ไข)', c: '#C62828' },
  { v: 'purple', t: 'ม่วง (วิกฤต)', c: '#6A1B9A' }
];
var currentQuery = '';
var currentRole = 'ทั้งหมด';
var cardTemplate = null;
var seenSnapshot = null;

function $(id) { return document.getElementById(id); }

function el(tag, text) {
  var e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  return e;
}

// ----- localStorage (ครอบ try/catch และรองรับค่าว่าง) -----
function load(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    if (raw === null || raw === '') return fallback;
    var v = JSON.parse(raw);
    return (v === null || v === undefined) ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    alert('บันทึกข้อมูลไม่สำเร็จ (พื้นที่เก็บข้อมูลเต็มหรือเบราว์เซอร์บล็อก)');
    return false;
  }
}

function removeKey(key) {
  try { localStorage.removeItem(key); } catch (e) { /* ไม่ทำอะไร */ }
}

function getUsers() {
  var u = load(KEYS.users, {});
  return (u && typeof u === 'object' && !Array.isArray(u)) ? u : {};
}

function getSession() {
  var s = load(KEYS.session, '');
  return (typeof s === 'string' && s && getUsers()[s]) ? s : '';
}

// หน้าที่ต้องล็อกอิน: ถ้าไม่มี session ให้กลับหน้าแรก
function requireSession() {
  var me = getSession();
  if (!me) location.replace('index.html');
  return me;
}

// ผู้ดูที่ใช้งานอยู่: สมาชิก หรือ guest (ผู้เยี่ยมชม)
function viewer() {
  return load(KEYS.session, '') === 'guest' ? 'guest' : getSession();
}

function roleOf(name) {
  if (name === 'guest') return 'ผู้เยี่ยมชม';
  var u = getUsers()[name];
  if (u && ROLES.indexOf(u.role) !== -1) return u.role;
  return SEED_ROLES[name] || DEFAULT_ROLE;
}

function asArr(v) { return Array.isArray(v) ? v : []; }

function normPost(p) {
  return {
    id: String(p.id || ''),
    author: String(p.author || ''),
    text: String(p.text || ''),
    location: String(p.location || ''),
    ts: Number(p.ts) || 0,
    likes: asArr(p.likes),
    reposts: asArr(p.reposts),
    reports: asArr(p.reports),
    comments: asArr(p.comments).filter(function (c) { return c && typeof c === 'object'; })
  };
}

function getPosts() {
  var raw = load(KEYS.posts, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(function (x) { return x && typeof x === 'object'; }).map(normPost);
}

function getPins() {
  var raw = load(KEYS.pins, []);
  return Array.isArray(raw) ? raw.filter(function (x) { return x && typeof x === 'object'; }) : [];
}

function getActivities() {
  var raw = load(KEYS.activity, []);
  return Array.isArray(raw) ? raw.filter(function (x) { return x && typeof x === 'object'; }) : [];
}

function addActivity(type, ref, label) {
  var list = getActivities();
  list.push({
    uid: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
    type: type,
    ts: Date.now(),
    ref: String(ref || ''),
    label: String(label || '')
  });
  if (list.length > 300) list = list.slice(-300);
  save(KEYS.activity, list);
}

function getSettings() {
  var s = load(KEYS.settings, {});
  if (!s || typeof s !== 'object') s = {};
  return Object.assign({
    lang: 'th',
    notiAll: true,
    notiMsg: true,
    notiComment: true,
    notiLike: true,
    notiHot: true,
    notiSound: true,
    notiEmail: false,
    emailActivity: true,
    emailNews: false,
    autoTranslate: false
  }, s);
}

function setSettings(patch) {
  save(KEYS.settings, Object.assign(getSettings(), patch));
}

function avatarOf(name) {
  var u = getUsers()[name];
  var a = u && u.avatar;
  return (typeof a === 'string' && a.indexOf('data:image/') === 0) ? a : DEFAULT_AVATAR;
}

function nameOf(name, users) {
  var u = users[name];
  return (u && u.name) ? u.name : name;
}

function score(p) {
  var hours = Math.max(0, (Date.now() - p.ts) / 3600000);
  return (p.likes.length + 2 * p.reposts.length + 3 * p.comments.length) / Math.pow(hours + 2, 1.2);
}

// โหมดสาธิต: แฮช SHA-256 แต่ไม่ใช่ความปลอดภัยจริง (ค่าแฮชอยู่ใน localStorage ของเครื่อง)
async function hashPass(pw) {
  try {
    if (window.crypto && window.crypto.subtle) {
      var buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
  } catch (e) { /* ตกไปใช้ fallback */ }
  // fallback เมื่อ crypto.subtle ใช้ไม่ได้ในเบราว์เซอร์นั้น
  var h = 0;
  for (var i = 0; i < pw.length; i++) h = (h * 31 + pw.charCodeAt(i)) | 0;
  return 'fb' + (h >>> 0).toString(16);
}

function toast(msg) {
  var d = el('div', msg);
  d.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#2B180C;color:#fff;padding:10px 16px;border-radius:8px;z-index:100;max-width:90vw;';
  document.body.appendChild(d);
  setTimeout(function () { d.remove(); }, 2500);
}

// ข้อความแจ้งเตือนในฟอร์ม (สร้างด้วย JS ไม่แก้ HTML)
function msgFor(form) {
  var m = form.querySelector('.js-msg');
  if (!m) {
    m = el('p');
    m.className = 'js-msg';
    m.style.fontSize = '0.92rem';
    form.insertBefore(m, form.querySelector('button'));
  }
  return m;
}

function setMsg(node, msg, ok) {
  node.textContent = msg;
  node.style.color = ok ? '#2E6F40' : '#A32619';
}

// แสดงข้อความ พร้อมไฮไลต์คำค้นหา (ใช้ textContent ทั้งหมด ไม่ใช้ innerHTML)
function fillText(node, text, q) {
  node.textContent = '';
  if (!q) { node.textContent = text; return; }
  var lower = text.toLowerCase();
  var ql = q.toLowerCase();
  var i = 0, idx;
  while ((idx = lower.indexOf(ql, i)) !== -1) {
    node.appendChild(document.createTextNode(text.slice(i, idx)));
    var m = el('mark', text.slice(idx, idx + ql.length));
    node.appendChild(m);
    i = idx + ql.length;
  }
  node.appendChild(document.createTextNode(text.slice(i)));
}

// เปลี่ยนข้อความปุ่มโดยเก็บ <span> จำนวนไว้
function setLabel(btn, text) {
  Array.prototype.slice.call(btn.childNodes).forEach(function (n) {
    if (n.nodeType === 3) n.remove();
  });
  btn.insertBefore(document.createTextNode(text + ' '), btn.firstChild);
}

function setCount(node, sel, n) {
  node.querySelector(sel).textContent = String(n);
}

// ----- ข้อมูลตัวอย่าง -----
function seedPosts() {
  var now = Date.now();
  var h = 3600000;
  var seeds = [
    { author: 'demo_chiangmai', location: 'เชียงใหม่', text: 'ดินในสวนหลังบ้านมีคราบขาวขึ้นเป็นหย่อม ๆ หลังฝนตก สงสัยว่าจะเป็นดินเค็ม', hours: 6, likes: [] },
    { author: 'demo_khonkaen', location: 'ขอนแก่น', text: 'ดินแข็งมาก น้ำซึมลงยาก แถวนาข้าวแตกเป็นร่องลึก อยากรู้ว่าควรฟื้นฟูยังไง', hours: 4, likes: ['demo_a', 'demo_b'] },
    { author: 'demo_rayong', location: 'ระยอง', text: 'มีกลิ่นเหม็นและคราบน้ำมันบนดินใกล้คลองหลังโรงงาน สงสัยปนเปื้อน', hours: 2, likes: ['demo_c'] },
    { author: 'demo_korat', location: 'นครราชสีมา', text: 'ดินเปรี้ยวในแปลงมันสำปะหลัง ต้นโตช้ามาก อยากได้แนวทางปรับปรุงดิน', hours: 1, likes: [] }
  ];
  var posts = seeds.map(function (s, i) {
    return normPost({
      id: 'seed-' + (i + 1),
      author: s.author,
      text: s.text,
      location: s.location,
      ts: now - s.hours * h,
      likes: s.likes
    });
  });
  save(KEYS.posts, posts);
}

function ensureSeed() {
  try {
    if (localStorage.getItem(KEYS.posts) === null) seedPosts();
  } catch (e) { /* ไม่ทำอะไร */ }
}

// ----- ข้อความ TH/EN ทั้งหน้า (อ่านค่าจาก settings.lang) -----
function applyLang() {
  var lang = getSettings().lang;
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  var nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function (n) {
    var parent = n.parentNode;
    if (!parent || /SCRIPT|STYLE|TEMPLATE/.test(parent.nodeName)) return;
    var raw = n.nodeValue;
    var t = raw.trim();
    if (!t) return;
    var target = lang === 'en' ? DICT_EN[t] : REV_EN[t];
    if (target && target !== t) n.nodeValue = raw.replace(t, target);
  });
}

// ===== หน้า index: สมัคร / เข้าสู่ระบบ =====
function initIndex() {
  if (getSession()) { location.replace('home.html'); return; }

  $('login_email').value = load(KEYS.remembered, '') || '';

  $('login').closest('form').addEventListener('submit', function (e) { e.preventDefault(); onLogin(); });
  $('save').closest('form').addEventListener('submit', function (e) { e.preventDefault(); onSignup(); });

  // ปุ่มเข้าชมแบบ guest
  var guest = el('button', 'VISIT AS GUEST (ผู้เยี่ยมชม)');
  guest.type = 'button';
  guest.addEventListener('click', function () {
    if (save(KEYS.session, 'guest')) location.href = 'home.html';
  });
  document.querySelector('header').after(guest);

  // ตัวเลือกบทบาทในหน้าสมัคร
  var roleLabel = el('label', 'บทบาทของคุณ');
  var roleSel = el('select');
  roleSel.id = 'role_select';
  ROLES.forEach(function (r) {
    var o = el('option', r);
    o.value = r;
    roleSel.appendChild(o);
  });
  roleSel.value = DEFAULT_ROLE;
  roleLabel.appendChild(roleSel);
  $('save').before(roleLabel);

  Array.prototype.forEach.call(document.querySelectorAll('.btn-google'), function (b) {
    var label = b.querySelector('span');
    if (label) label.textContent = label.textContent + ' (จำลอง/สาธิต)';
    b.addEventListener('click', onDemoGoogle);
  });
}

async function onLogin() {
  var msg = msgFor($('login').closest('form'));
  var ident = $('login_email').value.trim().toLowerCase();
  var pw = $('login_password').value;
  if (!ident || !pw) return setMsg(msg, 'กรุณากรอกอีเมลหรือชื่อผู้ใช้ และรหัสผ่าน');

  var users = getUsers();
  var found = Object.keys(users).find(function (name) {
    var u = users[name] || {};
    return name === ident || String(u.email || '').toLowerCase() === ident;
  });
  if (!found) return setMsg(msg, 'ไม่พบบัญชีนี้');

  var h = await hashPass(pw);
  if (h !== (users[found] || {}).passHash) return setMsg(msg, 'รหัสผ่านไม่ถูกต้อง');

  if (save(KEYS.session, found)) location.href = 'home.html';
}

async function onSignup() {
  var msg = msgFor($('save').closest('form'));
  var name = $('name_account').value.trim();
  var username = $('username').value.trim();
  var email = $('ac_email').value.trim();
  var pw = $('ac_password').value;

  if (!name || name.length > 50) return setMsg(msg, 'กรุณากรอกชื่อ-นามสกุล (ไม่เกิน 50 ตัวอักษร)');
  if (!USER_RE.test(username)) return setMsg(msg, 'ชื่อผู้ใช้ต้องเป็น a-z 0-9 _ ความยาว 3–20 ตัว');
  if (!EMAIL_RE.test(email)) return setMsg(msg, 'รูปแบบอีเมลไม่ถูกต้อง');
  if (pw.length < 6) return setMsg(msg, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');

  var users = getUsers();
  if (users[username]) return setMsg(msg, 'ชื่อผู้ใช้นี้ถูกใช้แล้ว');
  var emailLower = email.toLowerCase();
  var dup = Object.keys(users).some(function (k) {
    return String((users[k] || {}).email || '').toLowerCase() === emailLower;
  });
  if (dup) return setMsg(msg, 'อีเมลนี้ถูกใช้แล้ว');

  var role = $('role_select') ? $('role_select').value : DEFAULT_ROLE;
  if (ROLES.indexOf(role) === -1) role = DEFAULT_ROLE;
  users[username] = { name: name, email: email, passHash: await hashPass(pw), bio: '', avatar: '', role: role };
  if (!save(KEYS.users, users)) return;

  save(KEYS.remembered, email);
  $('ac_password').value = '';
  setMsg(msg, '');

  // สมัครเสร็จ: ปิดหน้าสมัคร เปิดหน้าเข้าสู่ระบบ และใส่อีเมลให้แล้ว
  if ($('signupPopup').hidePopover) $('signupPopup').hidePopover();
  if ($('loginPopup').showPopover) $('loginPopup').showPopover();
  $('login_email').value = email;
  setMsg(msgFor($('login').closest('form')), 'สมัครสำเร็จ กรุณาเข้าสู่ระบบ', true);
}

// บัญชีจำลองสำหรับปุ่ม Google (ไม่ใช่การล็อกอิน Google จริง)
async function onDemoGoogle() {
  var users = getUsers();
  if (!users.google_demo) {
    users.google_demo = {
      name: 'บัญชี Google จำลอง',
      email: 'google-demo@local.test',
      passHash: await hashPass('demo123456'),
      bio: 'บัญชีจำลองสำหรับสาธิต',
      avatar: ''
    };
    if (!save(KEYS.users, users)) return;
  }
  if (save(KEYS.session, 'google_demo')) location.href = 'home.html';
}

// ===== หน้า home: ฟีดโพสต์ =====
function initHome() {
  var me = viewer();
  if (!me) { location.replace('index.html'); return; }
  $('se').closest('.home_search').after(buildRoleBar());

  var feed = $('timelineFeed');
  var sample = feed.querySelector('.tweet-card');
  if (sample) cardTemplate = sample.cloneNode(true);  // ใช้การ์ดตัวอย่างของทีมเป็นแม่แบบ
  feed.textContent = '';

  fillProfile();
  $('profilePopup').addEventListener('toggle', function (e) {
    if (e.newState === 'open') fillProfile();
  });

  $('search').addEventListener('click', doSearch);
  $('se').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); doSearch(); }
  });
  $('AI').addEventListener('click', openAI);

  feed.addEventListener('click', onFeedClick);
  feed.addEventListener('submit', onCommentSubmit);

  // ซิงค์ข้ามแท็บในเครื่องเดียวกัน
  window.addEventListener('storage', function (e) {
    if (e.key === KEYS.posts) renderFeed();
    if (e.key === KEYS.session && !viewer()) location.replace('index.html');
  });

  checkNotifications(getPosts(), me);
  renderFeed();
}

function fillProfile() {
  var me = viewer();
  if (!me) return;
  var isGuest = me === 'guest';
  var u = isGuest ? {} : (getUsers()[me] || {});
  $('displayAvatar').src = isGuest ? DEFAULT_AVATAR : avatarOf(me);
  $('displayUsername').textContent = isGuest ? 'guest' : me;
  $('displayBio').textContent = isGuest ? 'ผู้เยี่ยมชม (สมัครสมาชิกเพื่อโพสต์และยืนยันได้)' : (u.bio || 'ยังไม่มีคำแนะนำตัว');

  // แถบบทบาทใต้ชื่อในโปรไฟล์
  var chip = $('roleChip');
  if (!chip) {
    chip = el('p');
    chip.id = 'roleChip';
    $('displayUsername').after(chip);
  }
  chip.textContent = 'บทบาท: ' + roleOf(me);
}

// แถบคัดกรองตามบทบาท (ใต้ช่องค้นหา)
function buildRoleBar() {
  var bar = el('div');
  bar.className = 'role-filter';
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;';
  ['ทั้งหมด'].concat(ROLES).forEach(function (r) {
    var b = el('button', r);
    b.type = 'button';
    b.dataset.role = r;
    styleChip(b, r === currentRole);
    b.addEventListener('click', function () {
      currentRole = r;
      bar.querySelectorAll('button').forEach(function (x) { styleChip(x, x.dataset.role === r); });
      renderFeed();
    });
    bar.appendChild(b);
  });
  return bar;
}

function styleChip(b, on) {
  b.style.cssText = on ? 'background:#C95218;color:#fff;' : '';
}

function doSearch() {
  currentQuery = $('se').value.trim();
  renderFeed();
}

// แจ้งเตือนเมื่อมีคนยืนยัน/คอมเมนต์โพสต์ของเราในแท็บอื่น (ตามการตั้งค่า)
function checkNotifications(posts, me) {
  var st = getSettings();
  var next = {};
  posts.forEach(function (p) {
    if (p.author !== me) return;
    var likers = p.likes.slice();
    var commentIds = p.comments.map(function (c) { return c.id; });
    next[p.id] = { likers: likers, commentIds: commentIds, hot: p.likes.length >= HOT_TOPIC_MIN };
    var old = seenSnapshot && seenSnapshot[p.id];
    if (!old || !st.notiAll) return;
    var newLikes = p.likes.filter(function (x) { return x !== me && old.likers.indexOf(x) === -1; });
    var newComments = p.comments.filter(function (c) { return c.author !== me && old.commentIds.indexOf(c.id) === -1; });
    if (st.notiLike && newLikes.length) toast('มีคนยืนยันโพสต์ของคุณ 👍');
    if (st.notiComment && newComments.length) toast('มีความคิดเห็นใหม่ในโพสต์ของคุณ');
    if (st.notiHot && next[p.id].hot && !old.hot) toast('🔥 โพสต์ของคุณเป็น Hot Topic แล้ว');
  });
  seenSnapshot = next;
}

function renderFeed() {
  var feed = $('timelineFeed');
  if (!cardTemplate) return;
  var me = viewer();
  var users = getUsers();
  var q = currentQuery.toLowerCase();

  // เก็บข้อความที่พิมพ์ค้างไว้ในช่องคอมเมนต์ก่อนวาดใหม่
  var drafts = {};
  feed.querySelectorAll('.tweet-card').forEach(function (c) {
    var inp = c.querySelector('.comment-input');
    if (inp && inp.value) drafts[c.dataset.postId] = inp.value;
  });

  var all = getPosts();
  checkNotifications(all, me);

  var list = all.filter(function (p) { return p.reports.length < REPORT_HIDE_MIN; });
  if (currentRole !== 'ทั้งหมด') list = list.filter(function (p) { return roleOf(p.author) === currentRole; });
  if (q) {
    list = list.filter(function (p) {
      var hay = [p.text, p.location, p.author, nameOf(p.author, users)].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  list.sort(function (a, b) { return score(b) - score(a); });

  feed.textContent = '';
  if (!list.length) {
    feed.appendChild(el('p', currentQuery ? 'ไม่พบโพสต์ที่ตรงกับ "' + currentQuery + '"' : 'ยังไม่มีโพสต์'));
  } else {
    list.forEach(function (p) { feed.appendChild(buildCard(p, me, users)); });
  }

  feed.querySelectorAll('.tweet-card').forEach(function (c) {
    var d = drafts[c.dataset.postId];
    if (d) c.querySelector('.comment-input').value = d;
  });
  applyLang();
}

function buildCard(p, me, users) {
  var node = cardTemplate.cloneNode(true);
  node.dataset.postId = p.id;

  node.querySelector('.tweet-avatar').src = avatarOf(p.author);
  fillText(node.querySelector('.tweet-name'), nameOf(p.author, users), currentQuery);
  node.querySelector('.tweet-username').textContent = '@' + p.author;

  node.querySelector('.tweet-time').before(el('span', roleOf(p.author) + ' '));
  var time = node.querySelector('.tweet-time');
  time.dateTime = new Date(p.ts).toISOString();
  time.textContent = new Date(p.ts).toLocaleString('th-TH');

  fillText(node.querySelector('.tweet-text'), p.text, currentQuery);
  var loc = node.querySelector('.tweet-location');
  if (p.location) fillText(loc, '📍 ' + p.location, currentQuery);
  else loc.textContent = '';

  var footer = node.querySelector('.tweet-actions');
  setLabel(footer.querySelector('.reply-btn'), 'ตอบ');
  setLabel(footer.querySelector('.retweet-btn'), 'รีโพสต์');
  setLabel(footer.querySelector('.like-btn'), 'เจอเหมือนกัน');
  setLabel(footer.querySelector('.share-btn'), 'แชร์');

  // ปุ่มรายงาน: สร้างด้วย JS เพราะ HTML ของทีมยังไม่มี
  var rep = el('button');
  rep.type = 'button';
  rep.className = 'report-btn';
  rep.appendChild(el('span'));
  rep.querySelector('span').className = 'report-count';
  setLabel(rep, 'รายงาน');
  footer.appendChild(rep);

  setCount(node, '.reply-count', p.comments.length);
  setCount(node, '.retweet-count', p.reposts.length);
  setCount(node, '.like-count', p.likes.length);
  setCount(node, '.report-count', p.reports.length);

  if (p.likes.indexOf(me) !== -1) footer.querySelector('.like-btn').classList.add('is-active');
  if (p.reposts.indexOf(me) !== -1) footer.querySelector('.retweet-btn').classList.add('is-active');
  if (p.reports.indexOf(me) !== -1) rep.classList.add('is-active');

  if (p.likes.length >= HOT_TOPIC_MIN) {
    var badge = el('span', '🔥 Hot Topic');
    badge.style.cssText = 'background:#C95218;color:#fff;border-radius:999px;padding:2px 8px;font-size:12px;';
    node.querySelector('.tweet-header').appendChild(badge);
  }

  // คอมเมนต์สาธารณะ: ทุกคนเห็น
  var list = node.querySelector('.comments-list');
  p.comments.forEach(function (c) {
    var row = el('div');
    row.appendChild(el('strong', nameOf(c.author, users) + ' '));
    row.appendChild(el('span', c.text));
    list.appendChild(row);
  });
  return node;
}

function onFeedClick(e) {
  var btn = e.target.closest('button');
  var card = btn && btn.closest('.tweet-card');
  var me = viewer();
  if (!btn || !card || !me) return;
  if (me === 'guest' && !/reply-btn|share-btn/.test(btn.className)) {
    toast('โหมดผู้เยี่ยมชม: สมัครสมาชิกก่อนจึงจะกดได้');
    return;
  }

  var id = card.dataset.postId;
  if (btn.classList.contains('reply-btn')) {
    card.querySelector('.comment-input').focus();
    return;
  }
  if (btn.classList.contains('share-btn')) {
    var target = getPosts().filter(function (x) { return x.id === id; })[0];
    if (target) onShare(target);
    return;
  }

  if (btn.classList.contains('like-btn')) toggleLike(id, me);
  else if (btn.classList.contains('retweet-btn')) toggleRepost(id, me);
  else if (btn.classList.contains('report-btn')) toggleReport(id, me);
  else return;
  renderFeed();
}

function onCommentSubmit(e) {
  if (!e.target.matches('.comment-form')) return;
  e.preventDefault();
  var card = e.target.closest('.tweet-card');
  var me = viewer();
  if (!card || !me) return;
  if (me === 'guest') { toast('โหมดผู้เยี่ยมชม: สมัครสมาชิกก่อนจึงจะคอมเมนต์ได้'); return; }
  var input = card.querySelector('.comment-input');
  var text = input.value.trim();
  if (!text) return;
  if (text.length > COMMENT_MAX) { alert('ความคิดเห็นยาวเกิน ' + COMMENT_MAX + ' ตัวอักษร'); return; }
  addComment(card.dataset.postId, text, me);
  renderFeed();
}

function addComment(id, text, me) {
  updatePost(id, function (p) {
    p.comments.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), author: me, text: text, ts: Date.now() });
    addActivity('comment', id, text.slice(0, 40));
  });
}

// อัปเดตโพสต์ตาม id แล้วบันทึก
function updatePost(id, fn) {
  var posts = getPosts();
  var p = posts.filter(function (x) { return x.id === id; })[0];
  if (!p) return;
  fn(p);
  save(KEYS.posts, posts);
}

function toggleLike(id, me) {
  updatePost(id, function (p) {
    if (p.author === me) { toast('ยืนยันโพสต์ของตัวเองไม่ได้'); return; }
    var i = p.likes.indexOf(me);
    if (i === -1) {
      p.likes.push(me);
      addActivity('confirm', id, p.text.slice(0, 40));
      if (p.likes.length === HOT_TOPIC_MIN) toast('🔥 Hot Topic! มีคนยืนยันครบ ' + HOT_TOPIC_MIN + ' คนแล้ว');
    } else {
      p.likes.splice(i, 1);
    }
  });
}

function toggleRepost(id, me) {
  updatePost(id, function (p) {
    var i = p.reposts.indexOf(me);
    if (i === -1) {
      p.reposts.push(me);
      addActivity('repost', id, p.text.slice(0, 40));
    } else {
      p.reposts.splice(i, 1);
    }
  });
}

function toggleReport(id, me) {
  updatePost(id, function (p) {
    if (p.author === me) { toast('รายงานโพสต์ของตัวเองไม่ได้'); return; }
    var i = p.reports.indexOf(me);
    if (i === -1) {
      p.reports.push(me);
      if (p.reports.length === REPORT_HIDE_MIN) toast('โพสต์นี้ถูกซ่อนแล้วจากการรายงาน');
    } else {
      p.reports.splice(i, 1);
    }
  });
}

// คัดลอกข้อความ: ใช้ Clipboard API ถ้าได้ ไม่ได้ก็ใช้วิธีสำรอง
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* ใช้วิธีสำรอง */ }
  try {
    var ta = el('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    var ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

async function onShare(p) {
  var url = location.href.split('#')[0];
  var text = p.text.slice(0, 120) + (p.text.length > 120 ? '…' : '') + '\n' + url;
  var ok = await copyText(text);
  if (ok) toast('คัดลอกข้อความและลิงก์แล้ว');
  else window.prompt('คัดลอกข้อความนี้ไปวาง', text);
}

// ----- ปุ่ม AI: สรุปจากโพสต์จริงด้วยกฎ (ไม่ใช่ AI) -----
function openAI() {
  var all = getPosts();
  var visible = all.filter(function (p) { return p.reports.length < REPORT_HIDE_MIN; });
  var dlg = el('dialog');
  dlg.style.cssText = 'max-width:460px;width:90vw;border-radius:16px;';
  dlg.appendChild(el('h2', 'สรุปประเด็นเด่น'));
  var badge = el('p', 'ผู้ช่วยสรุป (จำลองด้วยกฎ ไม่ใช่ AI จริง)');
  badge.style.cssText = 'color:#9E3B0C;font-weight:700;';
  dlg.appendChild(badge);

  if (!visible.length) {
    dlg.appendChild(el('p', 'ยังไม่มีโพสต์ให้สรุป'));
  } else {
    dlg.appendChild(el('h3', 'โพสต์เด่น (เรียงตามคะแนน)'));
    var ul = el('ul');
    visible.slice().sort(function (a, b) { return score(b) - score(a); }).slice(0, 3).forEach(function (p) {
      var prefix = p.location ? '[' + p.location + '] ' : '';
      ul.appendChild(el('li', prefix + p.text.slice(0, 60) + ' (ยืนยัน ' + p.likes.length + ')'));
    });
    dlg.appendChild(ul);

    var zone = {};
    all.forEach(function (p) {
      if (p.location) zone[p.location] = (zone[p.location] || 0) + p.reports.length;
    });
    var top = Object.keys(zone).sort(function (a, b) { return zone[b] - zone[a]; })[0];
    dlg.appendChild(el('h3', 'โซนที่มีรายงานมากสุด'));
    dlg.appendChild(el('p', top && zone[top] > 0 ? top + ' (รายงาน ' + zone[top] + ' ครั้ง)' : 'ยังไม่มีการรายงาน'));

    var text = visible.map(function (p) { return p.text.toLowerCase(); }).join(' ');
    var hits = KB.map(function (k) {
      return { k: k, n: k.words.filter(function (w) { return text.indexOf(w.toLowerCase()) !== -1; }).length };
    }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; });

    dlg.appendChild(el('h3', 'แนวทางฟื้นฟูเบื้องต้น'));
    if (!hits.length) {
      dlg.appendChild(el('p', 'ยังไม่พบหัวข้อที่ตรงกับฐานความรู้'));
    }
    hits.slice(0, 3).forEach(function (h) {
      dlg.appendChild(el('h4', h.k.title));
      var steps = el('ul');
      h.k.steps.forEach(function (s) { steps.appendChild(el('li', s)); });
      dlg.appendChild(steps);
    });
  }

  dlg.appendChild(el('p', 'แนวทางเบื้องต้น ไม่ใช่การวินิจฉัย ควรตรวจดินจริงกับ พด. 1760'));
  var close = el('button', 'ปิด');
  close.type = 'button';
  close.addEventListener('click', function () { dlg.close(); });
  dlg.appendChild(close);
  dlg.addEventListener('close', function () { dlg.remove(); });
  document.body.appendChild(dlg);
  dlg.showModal();
}

// ===== หน้า addco: เขียนโพสต์ =====
function initAddco() {
  var me = requireSession();
  if (!me) return;
  $('composerAvatar').src = avatarOf(me);
  $('postForm').addEventListener('submit', function (e) {
    e.preventDefault();
    onPost(me);
  });
}

function onPost(me) {
  var text = $('postInput').value.trim();
  var loc = $('postLocation').value.trim();
  if (!text) { alert('กรุณาพิมพ์ข้อความก่อนโพสต์'); return; }
  if (loc.length > 80) { alert('สถานที่ยาวเกิน 80 ตัวอักษร'); return; }

  var now = Date.now();
  var last = Number(load(KEYS.lastPost, 0)) || 0;
  if (now - last < POST_COOLDOWN_MS) { alert('โพสต์ถี่เกินไป รอสักครู่แล้วลองใหม่'); return; }

  var posts = getPosts();
  var post = {
    id: now + '-' + Math.random().toString(36).slice(2, 8),
    author: me,
    text: text,
    location: loc,
    ts: now,
    likes: [],
    reposts: [],
    reports: [],
    comments: []
  };
  posts.push(post);
  if (!save(KEYS.posts, posts)) return;
  save(KEYS.lastPost, now);
  addActivity('post', post.id, text.slice(0, 40));
  location.href = 'home.html';
}

// ===== หน้า edit-profile =====
function initEdit() {
  var me = requireSession();
  if (!me) return;

  var u = getUsers()[me] || {};
  var pendingAvatar = typeof u.avatar === 'string' ? u.avatar : '';
  $('fullname').value = u.name || '';
  $('username').value = me;
  $('username').readOnly = true;  // ล็อก username เพื่อให้ความเป็นเจ้าของโพสต์ไม่พัง
  $('bio').value = u.bio || '';
  $('previewImg').src = avatarOf(me);

  // ทีมจะลบช่องอีเมลออก: ซ่อนและไม่บังคับกรอก
  var em = $('email');
  if (em) {
    em.required = false;
    var row = em.closest('div');
    if (row) row.hidden = true;
  }

  $('avatarInput').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    if (f.type.indexOf('image/') !== 0) { alert('เลือกไฟล์รูปภาพเท่านั้น'); this.value = ''; return; }
    if (f.size > MAX_AVATAR_BYTES) { alert('รูปต้องไม่เกิน 500KB'); this.value = ''; return; }
    var reader = new FileReader();
    reader.onload = function () {
      var url = String(reader.result || '');
      if (url.indexOf('data:image/') !== 0) return;
      pendingAvatar = url;
      $('previewImg').src = url;
    };
    reader.onerror = function () { alert('อ่านไฟล์ไม่สำเร็จ'); };
    reader.readAsDataURL(f);
  });

  $('profileForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('fullname').value.trim();
    var bio = $('bio').value.trim();
    if (!name) { alert('กรุณากรอกชื่อ-นามสกุล'); return; }
    if (name.length > 50) { alert('ชื่อยาวเกิน 50 ตัวอักษร'); return; }
    if (bio.length > 160) { alert('คำแนะนำตัวยาวเกิน 160 ตัวอักษร'); return; }

    var users = getUsers();
    users[me] = Object.assign({}, users[me] || {}, { name: name, bio: bio, avatar: pendingAvatar });
    if (save(KEYS.users, users)) location.href = 'home.html';
  });
}

// ===== หน้า setting =====
function initSetting() {
  if (!requireSession()) return;
  // ล้าง session และ rememberedEmail บนเครื่องนี้ ก่อนลิงก์พาไป index.html
  $('logout_btn').addEventListener('click', function () {
    removeKey(KEYS.session);
    removeKey(KEYS.remembered);
  });
}

// ===== หน้า map: ค้นหาตำแหน่ง, ฝังแผนที่, ปักหมุด =====
var PROVINCE_NAMES = Object.keys(PROVINCES);

async function nominatim(q) {
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, 8000);
  try {
    var url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=th&q=' + encodeURIComponent(q);
    var res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    var data = await res.json();
    if (!Array.isArray(data) || !data[0]) return null;
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), label: data[0].display_name || q };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// รับ "lat, lng" หรือชื่อจังหวัด/สถานที่ (ตารางในโค้ดก่อน แล้วค่อย Nominatim)
async function resolveLocation(text) {
  var t = text.trim();
  if (!t) return null;
  var m = t.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (m) {
    var lat = parseFloat(m[1]);
    var lng = parseFloat(m[2]);
    return (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) ? { lat: lat, lng: lng, label: lat + ', ' + lng } : null;
  }
  for (var i = 0; i < PROVINCE_NAMES.length; i++) {
    var name = PROVINCE_NAMES[i];
    if (t.indexOf(name) !== -1) return { lat: PROVINCES[name][0], lng: PROVINCES[name][1], label: name };
  }
  return await nominatim(t);
}

function embedUrl(lat, lng) {
  var d = 0.01;
  var bbox = [lng - d, lat - d, lng + d, lat + d].join(',');
  return MAP_ORIGIN + '/export/embed.html?bbox=' + bbox + '&layer=mapnik&marker=' + lat + ',' + lng;
}

function showMap(lat, lng) {
  var url = embedUrl(lat, lng);
  if (new URL(url).origin !== MAP_ORIGIN) return;  // อนุญาตเฉพาะ origin ที่กำหนด
  $('mapFrame').src = url;
}

function renderPins() {
  var ul = $('pinList');
  var me = getSession();
  ul.textContent = '';
  var pins = getPins();
  if (!pins.length) { ul.appendChild(el('li', 'ยังไม่มีหมุดที่ปัก')); return; }
  pins.slice().reverse().forEach(function (p) {
    var li = el('li');
    if (p.note) li.appendChild(el('small', p.note));
    var go = el('button', p.name + ' · ' + p.location);
    go.type = 'button';
    go.addEventListener('click', function () { showMap(p.lat, p.lng); });
    var del = el('button', 'ลบ');
    del.type = 'button';
    if (p.owner === me) {
      del.addEventListener('click', function () {
        save(KEYS.pins, getPins().filter(function (x) { return x.id !== p.id; }));
        renderPins();
      });
    } else {
      del.disabled = true;
      del.title = 'ลบได้เฉพาะหมุดของตัวเอง';
    }
    var sev = SEVERITY.filter(function (s) { return s.v === p.severity; })[0] || SEVERITY[0];
    var dot = el('span');
    dot.title = sev.t;
    dot.style.cssText = 'display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;background:' + sev.c + ';';
    li.append(dot, go, del);
    ul.appendChild(li);
  });
}

function initMap() {
  var me = requireSession();
  if (!me) return;

  // ปุ่ม BACK ใน HTML ของทีมชี้ไป board.html ที่ไม่มีอยู่ จึงให้ JS ชี้ไป home.html
  var back = $('map-to-home-btn');
  var backLink = back && back.closest('a');
  if (backLink) backLink.href = 'home.html';

  var status = el('p');
  status.className = 'js-msg';
  function setStatus(msg, ok) { setMsg(status, msg, ok); }
  $('searchForm').after(status);
  setStatus('ถ้าแผนที่ไม่แสดง ตรวจการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่', true);

  showMap(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng);

  $('searchForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    setStatus('กำลังค้นหา...', true);
    var r = await resolveLocation($('lo').value);
    if (!r) { setStatus('ไม่พบสถานที่นี้ ลองพิมพ์ชื่อจังหวัด หรือพิกัด เช่น 13.75, 100.5', false); return; }
    showMap(r.lat, r.lng);
    setStatus('ไปที่: ' + r.label, true);
  });

  $('pinForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var name = $('pin_name').value.trim();
    var loc = $('pin_location').value.trim();
    var note = $('pin_note').value.trim();
    if (!name || !loc) return;
    if (name.length > 60 || note.length > 300) { alert('ชื่อสถานที่ไม่เกิน 60 ตัว หรือรายละเอียดไม่เกิน 300 ตัว'); return; }

    setStatus('กำลังหาตำแหน่ง...', true);
    var r = await resolveLocation(loc);
    if (!r) { setStatus('ไม่พบตำแหน่งของหมุดนี้ ลองพิมพ์พิกัด หรือชื่อจังหวัด', false); return; }

    var pins = getPins();
    var pin = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      owner: me,
      name: name,
      location: loc,
      lat: r.lat,
      lng: r.lng,
      note: note,
      severity: $('pinSeverity') ? $('pinSeverity').value : 'none',
      ts: Date.now()
    };
    pins.push(pin);
    if (!save(KEYS.pins, pins)) return;
    addActivity('pin', pin.id, name);
    $('pinForm').reset();
    renderPins();
    showMap(r.lat, r.lng);
    setStatus('ปักหมุดแล้ว: ' + name, true);
  });

  // ระดับความรุนแรงของหมุด (สีบนรายการ PINED LIST)
  var sevLabel = el('label', 'ระดับความรุนแรงของหมุด');
  var sevSel = el('select');
  sevSel.id = 'pinSeverity';
  SEVERITY.forEach(function (s) {
    var o = el('option', s.t);
    o.value = s.v;
    sevSel.appendChild(o);
  });
  sevLabel.appendChild(sevSel);
  $('pinForm').querySelector('button[type="submit"]').before(sevLabel);

  renderPins();
}

// ===== หน้า noti: ตั้งค่าการแจ้งเตือน =====
function initNoti() {
  if (!requireSession()) return;
  var st = getSettings();
  $('noti_all').checked = !!st.notiAll;
  $('noti_msg').checked = !!st.notiMsg;
  $('noti_comment').checked = !!st.notiComment;
  $('noti_like').checked = !!st.notiLike;
  $('noti_sound').checked = !!st.notiSound;
  $('noti_email').checked = !!st.notiEmail;

  var subs = ['noti_msg', 'noti_comment', 'noti_like', 'noti_sound', 'noti_email'];
  function syncAll() {
    subs.forEach(function (id) { $(id).disabled = !$('noti_all').checked; });
  }
  $('noti_all').addEventListener('change', syncAll);
  syncAll();

  $('notiSettingsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    setSettings({
      notiAll: $('noti_all').checked,
      notiMsg: $('noti_msg').checked,
      notiComment: $('noti_comment').checked,
      notiLike: $('noti_like').checked,
      notiSound: $('noti_sound').checked,
      notiEmail: $('noti_email').checked
    });
    toast('บันทึกการตั้งค่าการแจ้งเตือนแล้ว');
  });
}

// ===== หน้า email: เปลี่ยนอีเมล (จำลอง ไม่มีการยืนยันจริง) =====
function refreshEmail() {
  var me = getSession();
  $('currentEmail').textContent = (getUsers()[me] || {}).email || '-';
}

function initEmail() {
  var me = requireSession();
  if (!me) return;
  var st = getSettings();
  $('email_activity').checked = !!st.emailActivity;
  $('email_news').checked = !!st.emailNews;
  refreshEmail();

  $('changeEmailForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var newEmail = $('newEmail').value.trim();
    var pw = $('confirmPassword').value;
    if (!EMAIL_RE.test(newEmail)) { alert('รูปแบบอีเมลไม่ถูกต้อง'); return; }

    var users = getUsers();
    var u = users[me] || {};
    if ((await hashPass(pw)) !== u.passHash) { alert('รหัสผ่านไม่ถูกต้อง'); return; }

    var lower = newEmail.toLowerCase();
    if (String(u.email || '').toLowerCase() === lower) { alert('นี่คืออีเมลปัจจุบันของคุณอยู่แล้ว'); return; }
    var dup = Object.keys(users).some(function (k) {
      return k !== me && String((users[k] || {}).email || '').toLowerCase() === lower;
    });
    if (dup) { alert('อีเมลนี้ถูกใช้แล้ว'); return; }

    var old = String(u.email || '');
    u.email = newEmail;
    users[me] = u;
    if (!save(KEYS.users, users)) return;
    if (String(load(KEYS.remembered, '') || '').toLowerCase() === old.toLowerCase()) save(KEYS.remembered, newEmail);

    e.target.reset();
    refreshEmail();
    toast('เปลี่ยนอีเมลแล้ว (จำลอง ไม่มีการยืนยันทางอีเมลจริง)');
  });

  $('emailPrefForm').addEventListener('submit', function (e) {
    e.preventDefault();
    setSettings({ emailActivity: $('email_activity').checked, emailNews: $('email_news').checked });
    toast('บันทึกการตั้งค่าอีเมลแล้ว');
  });
}

// ===== หน้า lan: ภาษา (TH/EN) =====
function initLang() {
  if (!requireSession()) return;
  var st = getSettings();
  // เดโมนี้รองรับ TH/EN เท่าที่สเปก: ปิดตัวเลือกภาษาญี่ปุ่นไว้
  $('lang_jp').disabled = true;
  $('lang_jp').title = 'ยังไม่รองรับในเดโม';
  if (st.lang === 'en') $('lang_en').checked = true;
  else $('lang_th').checked = true;
  $('auto_translate').checked = !!st.autoTranslate;

  $('languageForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var lang = $('lang_en').checked ? 'en' : 'th';
    setSettings({ lang: lang, autoTranslate: $('auto_translate').checked });
    applyLang();
    toast(lang === 'en' ? 'Language saved' : 'บันทึกภาษาแล้ว');
  });
}

// ===== หน้า his: ประวัติการใช้งาน (ใหม่ไปเก่า) =====
var TYPE_LABEL = { post: 'เขียนโพสต์', confirm: 'ยืนยัน "เจอเหมือนกัน"', repost: 'รีโพสต์', comment: 'คอมเมนต์', pin: 'ปักหมุด' };

function historyCategory(type) {
  return type === 'pin' ? 'maps' : 'threads';
}

function historyCategoryName(type) {
  return type === 'pin' ? 'สถานที่ / ปักหมุด' : 'กระทู้พูดคุย';
}

function initHistory() {
  if (!requireSession()) return;
  $('filterCategory').addEventListener('change', renderHistory);
  $('clearAllHistoryBtn').addEventListener('click', function () {
    if (!confirm('ล้างประวัติทั้งหมดบนเครื่องนี้?')) return;
    save(KEYS.activity, []);
    renderHistory();
  });
  renderHistory();
}

function renderHistory() {
  var list = $('historyList');
  var cat = $('filterCategory').value;
  var acts = getActivities().slice().reverse().filter(function (a) {
    return cat === 'all' || (cat === 'maps' && a.type === 'pin') || (cat === 'threads' && a.type !== 'pin');
  });

  list.textContent = '';
  if (!acts.length) { list.appendChild(el('p', 'ยังไม่มีประวัติการใช้งาน')); return; }

  var today = new Date(); today.setHours(0, 0, 0, 0);
  var startToday = today.getTime();
  var startYest = startToday - 86400000;
  var groups = [['วันนี้', []], ['เมื่อวาน', []], ['ก่อนหน้า', []]];
  acts.forEach(function (a) {
    var g = a.ts >= startToday ? 0 : (a.ts >= startYest ? 1 : 2);
    groups[g][1].push(a);
  });

  groups.forEach(function (g) {
    if (!g[1].length) return;
    list.appendChild(el('h2', g[0]));
    g[1].forEach(function (a) { list.appendChild(historyItem(a)); });
  });
}

function historyItem(a) {
  var art = el('article');
  art.className = 'history-item';
  art.appendChild(el('h3', (TYPE_LABEL[a.type] || a.type) + (a.label ? ': ' + a.label : '')));
  art.appendChild(el('p', 'หมวดหมู่: ' + historyCategoryName(a.type) + ' • ดูเมื่อ: ' + new Date(a.ts).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'));
  var del = el('button', 'ลบรายการนี้');
  del.type = 'button';
  del.addEventListener('click', function () {
    var key = a.uid || (a.ts + a.type);
    save(KEYS.activity, getActivities().filter(function (x) { return (x.uid || (x.ts + x.type)) !== key; }));
    renderHistory();
  });
  art.appendChild(del);
  return art;
}

document.addEventListener('DOMContentLoaded', function () {
  ensureSeed();
  if ($('login')) initIndex();
  else if ($('timelineFeed')) initHome();
  else if ($('postForm')) initAddco();
  else if ($('profileForm')) initEdit();
  else if ($('logout_btn')) initSetting();
  else if ($('searchForm')) initMap();
  else if ($('notiSettingsForm')) initNoti();
  else if ($('changeEmailForm')) initEmail();
  else if ($('languageForm')) initLang();
  else if ($('historyList')) initHistory();
  applyLang();
});

window.addEventListener('storage', function (e) {
  if (e.key === KEYS.settings) applyLang();
});

// ล้างข้อมูลทั้งหมดแล้ว seed โพสต์ตัวอย่างใหม่ (ใช้ในคอนโซล: t30.reset())
window.t30 = {
  reset: function () {
    Object.keys(KEYS).forEach(function (k) { removeKey(KEYS[k]); });
    seedPosts();
    alert('ล้างข้อมูลทั้งหมดและใส่โพสต์ตัวอย่างแล้ว');
    location.href = 'index.html';
  }
};
