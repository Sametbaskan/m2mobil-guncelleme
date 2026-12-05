/* DrakonM2 — Giriş / kayıt / karakter seçimi arayüzü (oyun motorundan bağımsız).
   Kullanım: mountAuth({ root, onEnter({uid,username,character}) }) */
import * as A from './auth-service.js';

const CLASSES = [{ id: 'warrior', name: 'Savaşçı', ready: true }, { id: 'ninja', name: 'Ninja', ready: true }, { id: 'shaman', name: 'Şaman', ready: true }, { id: 'sura', name: 'Sura', ready: true }];
const HM = () => window.__heroModels || null;
/* karakter oluşturma: 4 sınıf × 2 cinsiyet (model kimlikleri oyunun models/<id>/ klasörleri) */
const CLS4 = [
  { n: 'Savaşçı', r: 'Yakın dövüş · Ön saf', m: ['sav', 'kad'], st: [5, 5, 2, 1], ready: true,
    d: 'Ön safların demir duvarı. Ağır silahı ve kalın zırhıyla düşmanın ortasına dalar. Beden yolunda yıkıcı vuruşlar, Zihin yolunda sarsılmaz bir savunma öğrenir.' },
  { n: 'Ninja', r: 'Hız · Kritik vuruş', m: ['nin', 'nink'], st: [3, 2, 5, 2], ready: true,
    d: 'Gölgelerden çıkan çevik bir suikastçı. Hançerleriyle art arda darbeler indirir, yayıyla uzaktan avlar. Kaçınma ve kritik vuruşta rakipsizdir.' },
  { n: 'Şaman', r: 'Büyü · Destek', m: ['sam', 'samk'], st: [1, 2, 3, 5], ready: true,
    d: 'Kadim ruhların sesini duyan şifacı. Yıldırım ve ateşle uzaktan saldırır, dostlarını iyileştirip güçlendirir. Grubun yaşam kaynağıdır.' },
  { n: 'Sura', r: 'Kara büyü · Yakın dövüş', m: ['sura', 'surak'], st: [4, 3, 2, 4], ready: true,
    d: 'Kara büyüyü kılıcıyla birleştiren lanetli savaşçı. Silahına karanlık güçler işler, düşmanlarını lanetleyip zayıflatır. Hem yakında hem büyüde tehlikelidir.' }];
const STN = ['Güç', 'Dayanıklılık', 'Çeviklik', 'Büyü'];
/* Metin2 seçim ekranı: sınıf adı görseli (locale/ui/select kanji) + Türkçe ad; başlangıç değerleri Metin2 JobInitialPoints (HP=ht, SP=iq, STR, DEX) */
const M2C = [{ k: 'warrior', t: 'SAVAŞÇI', p: [4, 3, 6, 3] }, { k: 'assassin', t: 'NİNJA', p: [3, 3, 4, 6] }, { k: 'shaman', t: 'ŞAMAN', p: [4, 6, 3, 3] }, { k: 'sura', t: 'SURA', p: [3, 5, 5, 3] }];
const NAMEP = i => { const c = M2C[i]; return c ? `<img src="m2/ui/kanji_${c.k}.webp" alt=""><b>${c.t}</b>` : ''; };
const clsOf = m => CLS4.findIndex(c => c.m.includes(m));
const KINGS = [['Shinsoo', '#d33'], ['Chunjo', '#e3b52b'], ['Jinno', '#3a7be0']];   // Metin2 krallıkları; yeni karakter krallığının 1. köyünde başlar
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const IC = {
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.6-4 3.6-6 7.5-6s6.9 2 7.5 6"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  sword: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 19 17 7l2-4 2 2-4 2L5 19zM4 20l2-2M7 17l-3 3"/></svg>'
};
function fld(id, icon, ph, { type = 'text', ac = 'off', max = 80, mode = '', cap = 'off' } = {}) {
  const pwd = type === 'password';
  return `<div class="fld"><div class="fi fi-${icon}">${IC[icon]}<input id="${id}" type="${type}" placeholder="${ph}" aria-label="${ph}" autocomplete="${ac}" maxlength="${max}" autocapitalize="${cap}" spellcheck="false"${mode ? ` inputmode="${mode}"` : ''}>${pwd ? `<button type="button" class="eye" data-eye="${id}" aria-label="Şifreyi göster/gizle">${EYE}</button>` : ''}</div></div>`;
}
const B = h => `<div class="abody">${h}</div>`;
const VIEWS = {
  login: () => `<h2><span>Hesap Girişi</span></h2>` + B(`
    ${fld('a_id', 'user', 'Kullanıcı Adı', { ac: 'username' })}
    ${fld('a_pw', 'lock', 'Şifre', { type: 'password', ac: 'current-password', max: 64 })}
    <input type="checkbox" id="a_rem" checked hidden>
    <div class="amsg" id="a_msg" role="alert"></div>
    <button class="abtn" id="a_go" type="submit"><i>Giriş</i></button>`) +
    `<div class="alinks two"><a href="#" data-v="register">Hesap Oluştur</a><a href="#" data-v="forgot">Şifremi Unuttum</a></div>`,
  register: () => `<h2><span>Hesap Oluştur</span></h2>` + B(`
    ${fld('a_user', 'user', 'Kullanıcı adı (3-16)', { ac: 'username', max: 16 })}
    ${fld('a_mail', 'mail', 'E-posta', { type: 'email', ac: 'email', mode: 'email' })}
    ${fld('a_pw', 'lock', 'Şifre (8+, harf+rakam)', { type: 'password', ac: 'new-password', max: 64 })}
    <div class="meter" id="a_meter"><i></i></div>
    ${fld('a_pw2', 'lock', 'Şifre (tekrar)', { type: 'password', ac: 'new-password', max: 64 })}
    <div class="amsg" id="a_msg" role="alert"></div>
    <button class="abtn" id="a_go" type="submit"><i>Hesap Oluştur</i></button>`) +
    `<div class="alinks"><a href="#" data-v="login">← Girişe dön</a></div>`,
  forgot: () => `<h2><span>Şifremi Unuttum</span></h2>` + B(`<p class="asub">Hesabına bağlı e-posta adresini yaz; şifre sıfırlama bağlantısı gönderelim.</p>
    ${fld('a_mail', 'mail', 'E-posta', { type: 'email', ac: 'email', mode: 'email' })}
    <div class="amsg" id="a_msg" role="alert"></div>
    <button class="abtn" id="a_go" type="submit"><i>Bağlantı Gönder</i></button>`) +
    `<div class="alinks"><a href="#" data-v="login">← Girişe dön</a></div>`,
  pass: () => `<h2><span>Şifre Değiştir</span></h2>` + B(`
    ${fld('a_old', 'lock', 'Mevcut şifre', { type: 'password', ac: 'current-password', max: 64 })}
    ${fld('a_pw', 'lock', 'Yeni şifre (8+, harf+rakam)', { type: 'password', ac: 'new-password', max: 64 })}
    ${fld('a_pw2', 'lock', 'Yeni şifre (tekrar)', { type: 'password', ac: 'new-password', max: 64 })}
    <div class="amsg" id="a_msg" role="alert"></div>
    <button class="abtn" id="a_go" type="submit"><i>Şifreyi Değiştir</i></button>`) +
    `<div class="alinks"><a href="#" data-v="chars">← Karakterlere dön</a></div>`,
  create: () => `<h2><span>Karakter Oluştur</span></h2>` + B(`
    ${fld('a_cn', 'sword', 'Karakter adı', { max: 14, cap: 'words' })}
    <div class="kings2">${KINGS.map((k, i) => `<label><input type="radio" name="a_king" value="${i}"${i ? '' : ' checked'}><b style="background:${k[1]}"></b>${k[0]}</label>`).join('')}</div>
    ${HM() ? `<div class="mlab">Karakter modeli</div><div class="models">${HM().list.map(m => `<label${m[2] ? ' class="soon"' : ''}><input type="radio" name="a_model" value="${m[0]}"${m[2] ? ' disabled' : m[0] === HM().cur() ? ' checked' : ''}>${m[1]}${m[2] ? '<small>yakında</small>' : ''}</label>`).join('')}</div>` : ''}
    <div class="amsg" id="a_msg" role="alert"></div>
    <button class="abtn" id="a_go" type="submit"><i>Karakteri Oluştur</i></button>`) +
    `<div class="alinks" id="a_back"><a href="#" data-v="chars">← Geri</a></div>`
};


export async function mountAuth({ root, onEnter, preview = () => {}, info = () => ({ lvl: 1, guild: '' }), purge = () => {} }) {
  let state = { user: null, name: '', chars: [], ci: 0 }, view = 'login', busy = false, booted = false, registering = false;
  root.innerHTML = `<div class="abg"><i class="aimg"></i><i class="avig"></i></div>
  <div class="ascroll"><div class="awrap"><div class="abanner"><div class="alogo"><div class="alogo-c"><h1>DRAKON M2</h1><p>Efsane seni bekliyor</p></div></div><form class="acard" id="a_card" novalidate></form><div class="afoot" id="a_foot"></div></div></div></div>
  <div class="csel" id="c_sel">
    <div class="cname" id="c_np"></div>
    <div class="cnav"><button class="carr" id="c_l" type="button" aria-label="Önceki karakter"><svg viewBox="0 0 10 16"><path d="M9 1 2 8l7 7" /></svg></button><div class="cdots" id="c_dots"></div><button class="carr" id="c_r" type="button" aria-label="Sonraki karakter"><svg viewBox="0 0 10 16"><path d="M1 1l7 7-7 7" /></svg></button></div>
    <div class="cpanel"><div class="ckr"><div class="cflag" id="c_flag"></div><div class="cstk"><div class="cbox" id="c_king"></div><div class="cbox" id="c_guild"></div></div></div>
      <div class="crow"><label>İsim</label><div class="cbox" id="c_name"></div></div><div class="crow"><label>Seviye</label><div class="cbox" id="c_lvl"></div></div><div class="crow"><label>Oyun Süresi (dak.)</label><div class="cbox" id="c_pt"></div></div>
      <div class="cstat"><label>HP</label><div class="ctr"><i class="hp" id="c_hp_b"></i></div><div class="cbox" id="c_hp"></div></div><div class="cstat"><label>SP</label><div class="ctr"><i class="sp" id="c_sp_b"></i></div><div class="cbox" id="c_sp"></div></div><div class="cstat"><label>STR</label><div class="ctr"><i class="st" id="c_st_b"></i></div><div class="cbox" id="c_st"></div></div><div class="cstat"><label>DEX</label><div class="ctr"><i class="dx" id="c_dx_b"></i></div><div class="cbox" id="c_dx"></div></div>
      <button type="button" class="cbtn wide" id="c_ok">Başla</button><div class="cbtns2"><button type="button" class="cbtn" id="c_del">Sil</button><button type="button" class="cbtn" id="c_x">Çıkış</button></div></div>
    <div class="amsg" id="c_msg" role="alert"></div>
    <div class="cfoot"><span id="c_acct"></span><a href="#" id="c_pw">Şifre Değiştir</a></div>
    <div class="cmodal" id="c_modal"><div class="cm"><h4>Karakteri Sil</h4><p id="c_mt"></p><input id="c_mi" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Karakter adı"><div class="amsg" id="c_mm"></div><div class="cmb"><button type="button" class="cbtn" id="c_mc">Vazgeç</button><button type="button" class="cbtn danger" id="c_md">Sil</button></div></div></div></div>
  <div class="cnew" id="c_new">
    <div class="cname" id="n_np"></div>
    <div class="cnav"><button class="carr" id="n_l" type="button" aria-label="Önceki sınıf"></button><button class="carr" id="n_r" type="button" aria-label="Sonraki sınıf"></button></div>
    <div class="cpanel npanel"><div class="ndesc" id="n_desc"></div>
      <div class="cstat"><label>HP</label><div class="ctr"><i class="hp" id="n_hp_b"></i></div><div class="cbox" id="n_hp"></div></div><div class="cstat"><label>SP</label><div class="ctr"><i class="sp" id="n_sp_b"></i></div><div class="cbox" id="n_sp"></div></div><div class="cstat"><label>STR</label><div class="ctr"><i class="st" id="n_st_b"></i></div><div class="cbox" id="n_st"></div></div><div class="cstat"><label>DEX</label><div class="ctr"><i class="dx" id="n_dx_b"></i></div><div class="cbox" id="n_dx"></div></div>
      <div class="crow"><label>İsim</label><form id="n_form" action="#" autocomplete="off"><input id="n_name" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></form></div>
      <div class="crow"><label>Cinsiyet</label><div class="nseg"><button type="button" id="n_m" class="on">Erkek</button><button type="button" id="n_f">Kadın</button></div></div>
      <div class="crow"><label>Krallık</label><div class="nseg nking" id="n_king"></div></div>
      <div class="cbtns2"><button type="button" class="cbtn" id="n_ok">Oluştur</button><button type="button" class="cbtn" id="n_back">İptal</button></div></div>
    <div class="amsg" id="n_msg" role="alert"></div></div>`;
  const card = root.querySelector('#a_card'), foot = root.querySelector('#a_foot');
  const $ = s => card.querySelector(s);
  const msg = (t, ok) => { const m = $('#a_msg'); if (m) { m.textContent = t || ''; m.className = 'amsg' + (ok ? ' ok' : ''); } };
  const setBusy = b => { busy = b; const g = $('#a_go'); if (g) { g.disabled = b; g.classList.toggle('busy', b); } };
  const show = v => { setSel(false); view = v; root.classList.toggle('vlogin', ['login', 'register', 'forgot', 'pass'].includes(v)); card.className = 'acard v-' + v; card.innerHTML = VIEWS[v](); wire(); const f = card.querySelector('input:not([type=checkbox]):not([type=radio])'); if (f && !matchMedia('(pointer:coarse)').matches) f.focus(); };

  function wire() {
    card.querySelectorAll('[data-v]').forEach(a => a.onclick = e => { e.preventDefault(); if (busy) return; if (a.dataset.v === 'chars') showChars(); else show(a.dataset.v); });
    card.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => { const i = card.querySelector('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; b.classList.toggle('on', i.type === 'text'); });
    card.querySelectorAll('input').forEach(i => i.addEventListener('focus', () => setTimeout(() => i.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320)));
    const pw1 = $('#a_pw'), meter = $('#a_meter');
    if (view === 'register' && pw1) pw1.addEventListener('input', () => { const v = pw1.value; let s = 0; if (v.length >= 8) s++; if (/[A-Za-z]/.test(v) && /\d/.test(v)) s++; if (v.length >= 12 && /[^A-Za-z0-9]/.test(v)) s++; meter.dataset.s = v ? s : 0; });
    card.onsubmit = async e => { e.preventDefault(); if (busy) return; msg(''); setBusy(true); try { await submit(); } catch (err) { msg(A.explain(err)); } setBusy(false); };
  }
  async function submit() {
    const v = id => ($('#' + id) || {}).value || '';
    if (view === 'login') await A.login({ id: v('a_id'), password: v('a_pw'), remember: $('#a_rem').checked });   // başarılıysa onUser tetiklenir
    else if (view === 'register') {
      registering = true;
      try { const r = await A.register({ username: v('a_user'), email: v('a_mail'), password: v('a_pw'), password2: v('a_pw2') });
        state.user = A.currentUser(); state.pending = r.username; state.notice = 'Hesabın oluşturuldu! Doğrulama e-postası gönderildi. Şimdi ilk karakterini yarat.'; }
      finally { registering = false; }
      await showChars();
    } else if (view === 'forgot') { await A.resetPassword(v('a_mail')); msg('Eğer bu e-posta kayıtlıysa sıfırlama bağlantısı gönderildi. Gelen kutunu (ve spam klasörünü) kontrol et.', true); }
    else if (view === 'pass') { await A.changePassword(v('a_old'), v('a_pw'), v('a_pw2')); msg('Şifren başarıyla değiştirildi.', true); ['a_old', 'a_pw', 'a_pw2'].forEach(i => $('#' + i).value = ''); }
    else if (view === 'create') {
      const c = await A.createCharacter(state.user.uid, { name: v('a_cn'), king: (card.querySelector('input[name=a_king]:checked') || {}).value });
      state.chars.push(c); state.keep = state.chars.length - 1; state.notice = 'Karakter oluşturuldu. “Başla” ile oyuna girebilirsin.';
      const h = HM(), pick = (card.querySelector('input[name=a_model]:checked') || {}).value;
      if (h && pick) { h.set(c.id, pick); if (pick !== h.cur()) { h.apply(pick); h.flag('keepch', c.id); location.reload(); return; } }   // model oyun açılırken yüklenir: yenile, yeni karakter seçili gelsin
      await showChars();
    }
  }
  let entering = false;
  async function enter(c) { if (entering) return; entering = true;
    try { if (window.__cloudPre) { S$('c_msg').textContent = 'Kayıt buluttan alınıyor…'; await window.__cloudPre(state.user.uid, c.id); } } catch (e) {} finally { entering = false; }   // buluttaki kayıt daha yeniyse önce o yazılır (model dahil)
    const h = HM(), m = h && h.of(c.id); if (m && m !== h.cur()) { h.apply(m); h.flag('autoch', c.id); location.reload(); return; }   // karakterin modeli farklı: modeli yükleyip otomatik gir
    root.classList.add('gone'); onEnter({ uid: state.user.uid, username: state.name, character: c }); }

  const sel = root.querySelector('#c_sel'), S$ = id => sel.querySelector('#' + id);
  function setSel(on) { root.classList.toggle('sel', on); root.classList.remove('mk'); if (!on) preview(false, false); }
  const MAX = A.MAX_CHARS || 4;
  const slots = () => state.chars.slice(0, MAX).concat(state.chars.length < MAX ? [null] : []);   // hesap başına en fazla 4 karakter + (yer varsa) “yeni karakter” yuvası
  const curCh = () => slots()[state.ci] || null;
  const FLAG = i => `<img src="m2/ui/flag_${'abc'[i] || 'a'}.webp" alt="" style="display:block;width:100%;height:100%;object-fit:cover">`;   // Metin2 krallık bayrakları (intro/empire)
  function renderSel() {
    const ch = curCh(), cls = CLASSES[0], inf = ch ? info(ch, state.user.uid) : null, K = ch ? KINGS[ch.king | 0] : null;
    preview(true, cls.ready, ch, state.user.uid);
    const h = HM(), mid = c => c ? (h ? (h.of(c.id) || h.cur()) : 'sav') : null;
    { const st = window.__charStage; if (st) st.ring([0, 1, 2, 3].map(i => mid(state.chars[i])), state.ci); }
    S$('c_np').innerHTML = ch ? NAMEP(Math.max(0, clsOf(mid(ch)))) : '';
    S$('c_flag').innerHTML = ch ? FLAG(ch.king | 0) : ''; S$('c_king').textContent = ch ? K[0] + ' Krallığı' : '—'; S$('c_guild').textContent = ch ? (inf.guild || 'Lonca yok') : '—';
    S$('c_name').textContent = ch ? ch.name : '—'; S$('c_lvl').textContent = inf ? inf.lvl : '—'; S$('c_pt').textContent = inf ? inf.min : '—';
    const bp = ch ? M2C[Math.max(0, clsOf(mid(ch)))].p : null;
    [['hp', 'vit'], ['sp', 'int'], ['st', 'st'], ['dx', 'dex']].forEach(([id, k], j) => { const v = inf ? (inf[k] || bp[j]) : 0; S$('c_' + id).textContent = inf ? v : '—'; S$('c_' + id + '_b').style.width = inf ? Math.max(4, Math.min(100, v / inf.cap * 100)) + '%' : '0'; });
    const ok = S$('c_ok'), del = S$('c_del'); ok.textContent = ch ? 'Başla' : 'Oluştur'; ok.disabled = false; del.disabled = !ch;
    S$('c_dots').innerHTML = Array.from({ length: MAX }, (_, i) => { const c = state.chars[i], inf2 = c ? info(c, state.user.uid) : null; return `<button type="button" class="cslot${i === state.ci ? ' on' : ''}${c ? '' : (i === state.chars.length ? ' add' : ' lk')}" data-i="${i}" ${c || i === state.chars.length ? '' : 'disabled'}><b>${c ? esc(c.name) : (i === state.chars.length ? '+ Yeni' : 'Boş')}</b><u>${c ? 'Sv. ' + inf2.lvl : (i + 1)}</u></button>`; }).join('');
    S$('c_dots').querySelectorAll('.cslot').forEach(b => b.onclick = () => { if (b.disabled) return; state.ci = +b.dataset.i; renderSel(); });
    S$('c_acct').textContent = 'Hesap: ' + state.name; S$('c_msg').textContent = ''; S$('c_msg').className = 'amsg';
    if (state.notice) { const m = S$('c_msg'); m.textContent = state.notice; m.className = 'amsg ok'; state.notice = ''; }
  }
  const cyc = d => { const n = slots().length; state.ci = (state.ci + d + n) % n; renderSel(); };
  S$('c_l').onclick = () => cyc(-1); S$('c_r').onclick = () => cyc(1);
  S$('c_ok').onclick = () => { const ch = curCh(); if (ch) enter(ch); else showCreate(false); };
  /* ---- karakter oluşturma (3D vitrin: 4 sınıf yan yana, cinsiyet seçimi) ---- */
  const nw = root.querySelector('#c_new'), N$ = id => nw.querySelector('#' + id); let nc = 0, ng = 0, nfirst = false, nking = 0;
  N$('n_king').innerHTML = KINGS.map((k, i) => `<button type="button" data-k="${i}" title="${k[0]}"><img src="m2/ui/flag_${'abc'[i]}.webp" alt="${k[0]}"></button>`).join('');
  function renderNew() { const c = CLS4[nc], p = M2C[nc].p;
    N$('n_np').innerHTML = NAMEP(nc); N$('n_desc').textContent = c.d + (c.ready ? '' : ' (Bu sınıfın kendine özgü becerileri yakında eklenecek.)');
    ['hp', 'sp', 'st', 'dx'].forEach((k, i) => { N$('n_' + k).textContent = p[i]; N$('n_' + k + '_b').style.width = (p[i] / 15 * 100) + '%'; });
    nw.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', +b.dataset.k === nking));
    N$('n_m').classList.toggle('on', !ng); N$('n_f').classList.toggle('on', !!ng);
    const st = window.__charStage; if (st) st.ring(CLS4.map(x => x.m[ng]), nc); }
  N$('n_l').onclick = () => { nc = (nc + 3) % 4; renderNew(); }; N$('n_r').onclick = () => { nc = (nc + 1) % 4; renderNew(); };
  nw.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { nking = +b.dataset.k; renderNew(); });
  N$('n_m').onclick = () => { ng = 0; renderNew(); }; N$('n_f').onclick = () => { ng = 1; renderNew(); };
  N$('n_back').onclick = () => { if (nfirst) out(); else showChars(); };
  function showCreate(first) { nfirst = first; view = 'create'; root.classList.add('sel', 'mk'); preview(true, false); N$('n_back').textContent = first ? 'Çıkış' : 'İptal';
    const m = N$('n_msg'); m.textContent = state.notice || ''; m.className = 'amsg' + (state.notice ? ' ok' : ''); state.notice = ''; N$('n_name').value = '';
    const h = HM(), ci = h ? clsOf(h.cur()) : -1; if (ci >= 0) { nc = ci; ng = CLS4[ci].m.indexOf(h.cur()); }
    const st = window.__charStage; if (st) st.preload(CLS4.flatMap(c => c.m)); renderNew(); }
  N$('n_ok').onclick = async () => { if (busy) return; const m = N$('n_msg'), ok = N$('n_ok'); m.textContent = ''; m.className = 'amsg'; busy = true; ok.disabled = true; m.textContent = 'Karakter oluşturuluyor…'; m.className = 'amsg ok';
    try { const c = await Promise.race([A.createCharacter(state.user.uid, { name: N$('n_name').value, king: nking }), new Promise((_, no) => setTimeout(() => no({ code: 'unavailable' }), 20000))]);   // bağlantı yoksa düğme sonsuza dek kilitli kalmasın
      m.textContent = '';
      state.chars.push(c); state.keep = state.chars.length - 1; state.notice = 'Karakter oluşturuldu. “Başla” ile oyuna girebilirsin.';
      const h = HM(), pick = CLS4[nc].m[ng];
      if (h) { h.set(c.id, pick); if (pick !== h.cur()) { h.apply(pick); h.flag('keepch', c.id); location.reload(); return; } }
      busy = false; ok.disabled = false; await showChars(); }
    catch (err) { m.textContent = A.explain(err); busy = false; ok.disabled = false; } };
  /* telefon klavyesi: Tamam/Git tuşu formu gönderir (sanal klavyede keydown 'Enter' gelmeyebilir) */
  N$('n_form').addEventListener('submit', e => { e.preventDefault(); N$('n_name').blur(); N$('n_ok').click(); });
  N$('n_name').addEventListener('keydown', e => { if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); N$('n_ok').click(); } });
  /* klavye açıkken panel ekranın üstüne çıkar (Oluştur tuşu klavyenin altında kalmasın); kapanınca hemen yer değiştirmez ki dokunuş tuşa denk gelsin */
  let kbT = 0; N$('n_name').addEventListener('focus', () => { clearTimeout(kbT); root.classList.add('kb'); });
  N$('n_name').addEventListener('blur', () => { clearTimeout(kbT); kbT = setTimeout(() => root.classList.remove('kb'), 450); });
  S$('c_x').onclick = () => out();
  S$('c_pw').onclick = e => { e.preventDefault(); show('pass'); };
  const modal = S$('c_modal');
  S$('c_del').onclick = () => { const ch = curCh(); if (!ch) return; S$('c_mt').innerHTML = `Silmek için karakter adını yaz: <b>${esc(ch.name)}</b>. Bu işlem geri alınamaz.`; S$('c_mi').value = ''; S$('c_mm').textContent = ''; modal.classList.add('on'); };
  S$('c_mc').onclick = () => modal.classList.remove('on');
  S$('c_md').onclick = async () => { const ch = curCh(); if (!ch) return; if (S$('c_mi').value.trim().toLowerCase() !== ch.name.toLowerCase()) { S$('c_mm').textContent = 'Karakter adı eşleşmiyor.'; return; } S$('c_md').disabled = true; try { await A.deleteCharacter(state.user.uid, ch); purge(ch, state.user.uid); if (HM()) HM().drop(ch.id); state.chars = state.chars.filter(c => c.id !== ch.id); modal.classList.remove('on'); state.ci = Math.min(state.ci, slots().length - 1); renderSel(); const m = S$('c_msg'); m.textContent = 'Karakter silindi.'; m.className = 'amsg ok'; } catch (err) { S$('c_mm').textContent = A.explain(err); } S$('c_md').disabled = false; };

  async function showChars() {
    setSel(false); view = 'chars'; card.className = 'acard v-chars'; card.innerHTML = '<div class="aload">Hesap yükleniyor…</div>';
    try {
      const [p, chars] = await Promise.all([A.profile(state.user.uid), A.listCharacters(state.user.uid)]);
      state.name = (p && p.username) || state.pending || state.user.email; state.chars = chars;
    } catch (err) { card.innerHTML = `<div class="abody"><div class="amsg" style="display:block">${esc(A.explain(err))}</div><button class="abtn" type="button" id="a_retry"><i>Tekrar Dene</i></button></div><div class="alinks"><a href="#" id="a_out">Çıkış Yap</a></div>`; card.querySelector('#a_retry').onclick = showChars; card.querySelector('#a_out').onclick = e => { e.preventDefault(); out(); }; return; }
    if (!state.chars.length) { showCreate(true); return; } if (false) { return; }
    { const h = HM(), kc = h && h.flag('keepch'), ac = h && h.flag('autoch'); if (kc) h.flag('keepch', null); if (ac) h.flag('autoch', null);
      const ki = kc ? state.chars.findIndex(c => c.id === kc) : -1, ai = ac ? state.chars.findIndex(c => c.id === ac) : -1;
      if (ki >= 0) { state.keep = ki; state.notice = 'Karakter oluşturuldu. “Başla” ile oyuna girebilirsin.'; }
      if (ai >= 0 && h.of(ac) === h.cur()) { enter(state.chars[ai]); return; } }
    state.ci = Math.max(0, Math.min(state.keep == null ? 0 : state.keep, slots().length - 1)); state.keep = null; setSel(true); renderSel();
    { const h = HM(); if (h && A.loadSave) for (const c of state.chars) if (!h.of(c.id)) A.loadSave(state.user.uid, c.id).then(r => { if (r && r.model && h.list.some(x => x[0] === r.model)) { h.set(c.id, r.model); if (view === 'chars') renderSel(); } }).catch(() => {}); }
  }
  async function out() { try { await A.logout(); } catch (_) {} location.reload(); }
  window.M2Auth = { logout: out };

  /* ---- başlangıç ---- */
  foot.innerHTML = 'Ağaçlar: Shapespark Low Poly Plants Kit';
  if (!A.isConfigured()) {
    card.className = 'acard v-off';
    card.innerHTML = `<h2><span>Hesap sistemi kapalı</span></h2><div class="abody"><div class="amsg" style="display:block">Firebase ayarları eksik. <b>auth/firebase-config.js</b> dosyasına proje bilgileri girilmeden giriş yapılamaz ve oyuna girilemez. Kurulum için AUTH-KURULUM.md dosyasına bak.</div></div>`;
    return;
  }
  card.innerHTML = '<div class="aload">Bağlanılıyor…</div>';
  try { await A.init(); } catch (err) { card.innerHTML = `<div class="amsg" style="display:block">${esc(A.explain(err))}</div><button class="abtn" type="button" onclick="location.reload()">Tekrar Dene</button>`; return; }
  A.onUser(async u => {
    if (registering) return;
    if (u) { if (state.user && state.user.uid === u.uid && view !== 'login' && view !== 'register') return; state.user = u; await showChars(); }
    else { state.user = null; if (!booted || view === 'chars' || view === 'create' || view === 'pass') show('login'); }
    booted = true;
  });
}
