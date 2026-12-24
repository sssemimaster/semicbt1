/* 라운지: 응원·이야기·건의·오류 제보를 편하게 남기는 공간
   - 화면(#view-board)을 처음 열 때만 site.js 가 불러온다. 글은 토큰 서버(semicbt-api)의 /board 에 저장한다.
   - 읽기는 로그인 없이, 쓰기·공감·신고는 구글 로그인 뒤. 화면에는 닉네임만 보인다.
   - 이용자가 쓴 글은 번역·아이콘 자동 교체에서 뺀다(루트의 data-noi18n, data-noicon). 그래서 화면 문구는 여기서 두 언어를 직접 고른다. */
(function () {
  'use strict';
  const NICK_KEY = 'semiCbtNick', MAX = 500;
  let ctx = null, root = null, S = { tab: 'posts', cat: '', posts: [], more: false, admin: false, state: 'idle', write: 'talk', seq: 0 };
  const L = (ko, en) => (ctx && ctx.en ? en : ko);
  const esc = (s) => ctx.esc(String(s == null ? '' : s));
  const CATS = () => [
    ['talk', '💬', L('이야기', 'Chat'), L('공부하다 든 생각, 취업 준비 이야기 뭐든 좋아요', 'Study thoughts, job hunting, anything goes')],
    ['cheer', '🙌', L('응원', 'Cheer'), L('함께 준비하는 사람들에게 한마디 남겨 주세요', 'Leave a word for others preparing with you')],
    ['idea', '💡', L('건의', 'Idea'), L('이런 게 있으면 좋겠다 싶은 걸 알려 주세요', 'Tell us what you wish the site had')],
    ['bug', '🐞', L('오류', 'Bug'), L('어느 화면에서 무엇이 이상했는지 적어 주세요', 'Which screen, and what looked wrong?')],
  ];
  const catOf = (k) => CATS().find((c) => c[0] === k) || CATS()[0];
  // 업데이트 내역: data/updates.json 에서 읽는다(사이트에 반영하는 변경마다 거기에 한 줄 추가). 게시판 서버와 상관없이 보인다.
  const BASE = (document.currentScript && document.currentScript.src.replace(/board\.js.*$/, '')) || '';
  let UP = null;
  function loadUpdates() {
    if (UP) { drawUpdates(); return; }
    fetch(BASE + 'data/updates.json').then((r) => (r.ok ? r.json() : null)).then((d) => { if (Array.isArray(d)) { UP = d; drawUpdates(); } }).catch(() => { /* 못 읽으면 칸을 숨긴 채 둔다 */ });
  }
  function drawUpdates() {
    const el = root && root.querySelector('#bdUp'); if (!el || !UP || !UP.length) return;
    el.hidden = false;
    el.innerHTML = `<b>${L('업데이트 내역', 'Updates')}</b><div class="bd-days">${UP.map((d) => `<div class="bd-day"><time datetime="${esc(d.date)}">${esc(d.date.slice(5).replace('-', '.'))}</time><ul>${(L(d.ko, d.en) || d.ko).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  const ERR = () => ({
    bad_nick: L('닉네임은 1~12자로 적어 주세요', 'Nickname must be 1–12 characters'),
    bad_text: L('두 글자 이상, 500자까지 적어 주세요', 'Write 2 to 500 characters'),
    reserved_nick: L('그 닉네임은 쓸 수 없어요', 'That nickname is not available'),
    no_link: L('링크는 아직 올릴 수 없어요', 'Links are not allowed yet'),
    too_fast: L('조금만 있다가 다시 남겨 주세요', 'Please wait a moment and try again'),
    daily_limit: L('하루에 5개까지 남길 수 있어요. 내일 또 만나요', 'You can post 5 times a day. See you tomorrow'),
    rate_limited: L('잠시 뒤에 다시 해 주세요', 'Please try again in a moment'),
    unauthorized: L('다시 로그인해 주세요', 'Please sign in again'),
    not_found: L('이미 지워졌거나 가려진 글이에요', 'That post is gone'),
    own_post: L('내 글은 신고할 수 없어요', 'You cannot report your own post'),
  });
  const errText = (r) => ERR()[r && r.body && r.body.error] || L('연결이 잠시 안 돼요. 다시 시도해 주세요', 'Connection problem. Please try again');

  const nickGet = () => { try { return localStorage.getItem(NICK_KEY) || ''; } catch (e) { return ''; } };
  const nickSet = (v) => { try { localStorage.setItem(NICK_KEY, v); } catch (e) { /* 저장소를 못 쓰면 다시 적으면 된다 */ } };
  function ago(ts) {
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return L('방금', 'just now');
    if (m < 60) return L(m + '분 전', m + 'm ago');
    if (m < 1440) return L(Math.floor(m / 60) + '시간 전', Math.floor(m / 60) + 'h ago');
    if (m < 10080) return L(Math.floor(m / 1440) + '일 전', Math.floor(m / 1440) + 'd ago');
    const d = new Date(ts); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
  }
  const hue = (s) => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 360, 7);

  function css() {
    if (document.getElementById('bdCss')) return;
    const s = document.createElement('style'); s.id = 'bdCss'; s.textContent = `
#bdRoot{--bd-ink:#1f2430;--bd-sub:#5b6474;--bd-mute:#8a93a3;--bd-line:#ebe9f2;--bd-card:#fff;--bd-soft:#f6f5fb;--bd-acc:#4f46e5;--bd-accbg:#eef0ff;--bd-onacc:#fff;color:var(--bd-ink);max-width:560px;margin:0 auto;width:100%;word-break:keep-all;overflow-wrap:anywhere}
html.dark #bdRoot{--bd-ink:#e8eaee;--bd-sub:#aab3c2;--bd-mute:#8390a2;--bd-line:#262f40;--bd-card:#141b29;--bd-soft:#1b2436;--bd-acc:#8fdcea;--bd-accbg:#173040;--bd-onacc:#0d1520}
.bd-h h2{font-size:1.6rem;font-weight:800;letter-spacing:-.03em;margin:0}.bd-h p{margin:.3rem 0 1rem;font-size:.9rem;color:var(--bd-sub)}
.bd-card{background:var(--bd-card);border:1px solid var(--bd-line);border-radius:1.25rem;padding:1rem;margin-bottom:.75rem}
.bd-chips{display:flex;gap:.4rem;flex-wrap:wrap}.bd-chip{border:1px solid var(--bd-line);background:transparent;color:var(--bd-sub);border-radius:999px;padding:.38rem .75rem;font-size:.82rem;font-weight:700;cursor:pointer}
.bd-chip[aria-pressed=true]{background:var(--bd-accbg);border-color:transparent;color:var(--bd-acc)}
.bd-ta,.bd-in{width:100%;box-sizing:border-box;background:var(--bd-soft);border:1px solid transparent;border-radius:.9rem;color:var(--bd-ink);font:inherit;font-size:16px;padding:.7rem .8rem;outline:none}
.bd-ta{min-height:5.6rem;resize:vertical;margin:.7rem 0 .5rem}.bd-ta:focus,.bd-in:focus{border-color:var(--bd-acc)}
.bd-row{display:flex;gap:.5rem;align-items:center}.bd-row .bd-in{flex:1;min-width:0;padding:.55rem .8rem}
.bd-btn{border:0;border-radius:.9rem;background:var(--bd-acc);color:var(--bd-onacc);font-weight:800;font-size:.9rem;padding:.65rem 1.1rem;cursor:pointer;white-space:nowrap}.bd-btn:disabled{opacity:.5;cursor:default}
.bd-btn.wide{width:100%;margin-top:.7rem}.bd-hint{font-size:.74rem;color:var(--bd-mute);margin:.6rem 0 0}.bd-hint a{text-decoration:underline}
.bd-news b,.bd-up b{font-size:.9rem}.bd-news p{margin:.35rem 0 0;font-size:.85rem;color:var(--bd-sub)}
.bd-day{display:flex;gap:.7rem;margin-top:.6rem;padding-top:.6rem;border-top:1px dashed var(--bd-line)}.bd-day time{flex:none;font-size:.76rem;font-weight:800;color:var(--bd-acc);font-variant-numeric:tabular-nums;line-height:1.7}
.bd-day ul{margin:0;padding:0 0 0 .9rem;list-style:disc;font-size:.8rem;line-height:1.65;color:var(--bd-sub);min-width:0}
.bd-tabs{display:flex;gap:.25rem;background:var(--bd-soft);border-radius:1rem;padding:.25rem;margin-bottom:.75rem}
.bd-tab{flex:1;border:0;background:transparent;color:var(--bd-sub);border-radius:.8rem;padding:.55rem;font-size:.9rem;font-weight:700;cursor:pointer}
.bd-tab[aria-selected=true]{background:var(--bd-card);color:var(--bd-acc);font-weight:800;box-shadow:0 1px 2px rgba(15,23,42,.1)}
@media (min-width:1000px){#bdRoot{max-width:640px}}
.bd-filter{margin:1.1rem 0 .7rem}
.bd-top{display:flex;align-items:center;gap:.6rem}.bd-av{width:2.1rem;height:2.1rem;border-radius:999px;display:grid;place-items:center;font-weight:800;font-size:.9rem;flex:none;background:hsl(var(--h) 70% 90%);color:hsl(var(--h) 45% 32%)}
html.dark .bd-av{background:hsl(var(--h) 30% 24%);color:hsl(var(--h) 70% 82%)}
.bd-who{min-width:0;flex:1}.bd-who b{font-size:.88rem}.bd-who small{display:block;font-size:.72rem;color:var(--bd-mute)}
.bd-tag{font-size:.7rem;font-weight:800;border-radius:999px;padding:.15rem .5rem;background:var(--bd-soft);color:var(--bd-sub);white-space:nowrap}.bd-tag.done{background:#e6f6ec;color:#1f7a47}.bd-tag.seen{background:#fff3dc;color:#8a5a00}.bd-tag.staff{background:var(--bd-accbg);color:var(--bd-acc)}
html.dark .bd-tag.done{background:#14301f;color:#7ed3a2}html.dark .bd-tag.seen{background:#33270f;color:#e8c372}
.bd-text{white-space:pre-wrap;font-size:.94rem;line-height:1.65;margin:.65rem 0 0}
.bd-reply{margin-top:.7rem;background:var(--bd-accbg);border-radius:.9rem;padding:.65rem .8rem;font-size:.86rem;line-height:1.6;white-space:pre-wrap}.bd-reply b{display:block;font-size:.72rem;color:var(--bd-acc)}
.bd-foot{display:flex;gap:.3rem;align-items:center;margin-top:.6rem}.bd-act{border:0;background:transparent;color:var(--bd-mute);font-size:.8rem;font-weight:700;padding:.35rem .5rem;border-radius:.6rem;cursor:pointer}
.bd-act.like[aria-pressed=true]{color:#e0567a}.bd-act.end{margin-left:auto}
.bd-adm{margin-top:.6rem;border-top:1px dashed var(--bd-line);padding-top:.6rem}.bd-adm textarea{min-height:3.2rem;margin:0 0 .4rem}.bd-adm select{width:auto;flex:none}
.bd-off{opacity:.55}.bd-empty{text-align:center;color:var(--bd-sub);font-size:.9rem;padding:2rem 1rem}
.bd-more{display:block;margin:.4rem auto 0}`;
    document.head.appendChild(s);
  }

  function composer() {
    const c = catOf(S.write);
    const chips = CATS().map(([k, e, name]) => `<button type="button" class="bd-chip" data-act="write" data-cat="${k}" aria-pressed="${S.write === k}">${e} ${name}</button>`).join('');
    const body = ctx.user()
      ? `<textarea class="bd-ta" id="bdText" maxlength="${MAX}" placeholder="${esc(c[3])}" aria-label="${L('내용', 'Message')}"></textarea>
         <div class="bd-row"><input class="bd-in" id="bdNick" maxlength="12" placeholder="${L('닉네임', 'Nickname')}" aria-label="${L('닉네임', 'Nickname')}" value="${esc(nickGet())}"><button type="button" class="bd-btn" data-act="send">${L('남기기', 'Post')}</button></div>`
      : `<button type="button" class="bd-btn wide" data-act="login">${L('로그인하고 한마디 남기기', 'Sign in to leave a note')}</button>`;
    return `<div class="bd-chips">${chips}</div>${body}
      <p class="bd-hint">${L('닉네임만 보여요. 서로 기분 좋은 말로 나눠요.', 'Only your nickname is shown. Be kind to each other.')} <a href="terms.html" target="_blank" rel="noopener">${L('이용 규칙', 'Rules')}</a></p>`;
  }

  function card(p) {
    const c = catOf(p.cat);
    const status = p.status === 'done' ? `<span class="bd-tag done">${L('반영했어요', 'Done')}</span>` : p.status === 'seen' ? `<span class="bd-tag seen">${L('보고 있어요', 'Looking')}</span>` : '';
    const hidden = p.hidden || 0;
    const admin = S.admin ? `<div class="bd-adm"><textarea class="bd-ta" data-reply maxlength="${MAX}" placeholder="운영자 답글">${esc(p.reply)}</textarea>
        <div class="bd-row"><select class="bd-in" data-status aria-label="상태"><option value="">상태 없음</option><option value="seen"${p.status === 'seen' ? ' selected' : ''}>보고 있어요</option><option value="done"${p.status === 'done' ? ' selected' : ''}>반영했어요</option></select>
        <button type="button" class="bd-act" data-act="hide">${hidden ? '다시 보이기' : '가리기'}</button><button type="button" class="bd-btn" data-act="save" style="margin-left:auto">저장</button></div>
        <p class="bd-hint">신고 ${p.reports || 0}건${hidden === 1 ? ' · 신고 누적으로 가려짐' : hidden === 2 ? ' · 운영자가 가림' : ''}</p></div>` : '';
    return `<article class="bd-card${hidden ? ' bd-off' : ''}" data-id="${esc(p.id)}">
      <div class="bd-top"><span class="bd-av" style="--h:${hue(p.nick)}" aria-hidden="true">${esc([...p.nick][0] || '?')}</span>
        <span class="bd-who"><b>${esc(p.nick)}</b><small>${ago(p.ts)}${p.mine ? L(' · 내 글', ' · yours') : ''}</small></span>
        ${p.staff ? `<span class="bd-tag staff">${L('운영자', 'Team')}</span>` : ''}<span class="bd-tag">${c[1]} ${c[2]}</span>${status}</div>
      <p class="bd-text">${esc(p.text)}</p>
      ${hidden && !S.admin ? `<p class="bd-hint">${L('신고가 접수되어 확인하는 동안 나에게만 보여요.', 'Hidden from others while we review reports.')}</p>` : ''}
      ${p.reply && !S.admin ? `<div class="bd-reply"><b>${L('운영자 답글', 'Reply from the team')}</b>${esc(p.reply)}</div>` : ''}
      <div class="bd-foot"><button type="button" class="bd-act like" data-act="like" aria-pressed="${p.liked}" aria-label="${L('공감', 'Like')}">${p.liked ? '♥' : '♡'} ${p.likes || L('공감', 'Like')}</button>
        ${p.mine || S.admin ? `<button type="button" class="bd-act end" data-act="del">${L('삭제', 'Delete')}</button>` : `<button type="button" class="bd-act end" data-act="report">${L('신고', 'Report')}</button>`}</div>
      ${admin}</article>`;
  }

  function listHtml() {
    if (S.state === 'loading' && !S.posts.length) return `<p class="bd-empty">${L('불러오는 중이에요…', 'Loading…')}</p>`;
    if (S.state === 'error') return `<p class="bd-empty">${L('지금은 글을 불러올 수 없어요.', 'Posts cannot be loaded right now.')}<br><button type="button" class="bd-act" data-act="retry">${L('다시 불러오기', 'Try again')}</button></p>`;
    if (!S.posts.length) return `<p class="bd-empty">${L('아직 글이 없어요.<br>첫 번째 한마디를 남겨 주세요 ☕', 'Nothing here yet.<br>Be the first to say hello ☕')}</p>`;
    return S.posts.map(card).join('') + (S.more ? `<button type="button" class="bd-chip bd-more" data-act="more">${L('더 보기', 'Show more')}</button>` : '');
  }

  function drawList() { const el = root && root.querySelector('#bdList'); if (el) el.innerHTML = listHtml(); }
  // 쓰던 글은 다시 그려도 남긴다(분류를 바꾸거나 로그인 상태가 늦게 확인될 때)
  function drawComposer() {
    const el = root && root.querySelector('#bdWrite'); if (!el) return;
    const t = el.querySelector('#bdText'), n = el.querySelector('#bdNick'), keep = t && t.value, nk = n && n.value;
    el.innerHTML = composer();
    if (keep && el.querySelector('#bdText')) el.querySelector('#bdText').value = keep;
    if (nk && el.querySelector('#bdNick')) el.querySelector('#bdNick').value = nk;
  }
  function drawFilter() {
    const el = root && root.querySelector('#bdFilter'); if (!el) return;
    el.innerHTML = [['', '', L('전체', 'All')]].concat(CATS()).map(([k, , name]) => `<button type="button" class="bd-chip" data-act="filter" data-cat="${k}" aria-pressed="${S.cat === k}">${name}</button>`).join('');
  }

  async function load(more) {
    const seq = ++S.seq;
    if (!more) { S.posts = []; S.more = false; }
    S.state = 'loading'; drawList();
    const before = more && S.posts.length ? S.posts[S.posts.length - 1].ts : 0;
    let r; try { r = await ctx.list(S.cat, before); } catch (e) { r = null; }
    if (seq !== S.seq) return;
    if (!r || r.status !== 200 || !Array.isArray(r.body.posts)) { S.state = more ? 'idle' : 'error'; if (more) ctx.toast(errText(r)); drawList(); return; }
    S.posts = more ? S.posts.concat(r.body.posts) : r.body.posts; S.more = r.body.more; S.admin = !!r.body.admin; S.state = 'idle'; drawList();
  }

  async function send(path, body) { try { return await ctx.post(path, body); } catch (e) { return null; } }

  async function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
    const act = b.dataset.act, art = b.closest('[data-id]'), p = art && S.posts.find((x) => x.id === art.dataset.id);
    if (act === 'write') { S.write = b.dataset.cat; drawComposer(); return; }
    if (act === 'filter') { S.cat = b.dataset.cat; drawFilter(); load(false); return; }
    if (act === 'retry') { load(false); return; }
    if (act === 'tab') { S.tab = b.dataset.tab; drawTab(); return; }
    if (act === 'more') { load(true); return; }
    if (act === 'login') { ctx.login(); return; }
    if (act === 'send') {
      const ta = root.querySelector('#bdText'), nk = root.querySelector('#bdNick'), text = ta.value.trim(), nick = nk.value.trim();
      if (!nick) { nk.focus(); ctx.toast(ERR().bad_nick); return; }
      if (text.length < 2) { ta.focus(); ctx.toast(ERR().bad_text); return; }
      b.disabled = true;
      const r = await send('/board', { cat: S.write, nick, text });
      b.disabled = false;
      if (!r || r.status !== 200) { ctx.toast(errText(r)); return; }
      nickSet(nick); ta.value = '';
      if (S.cat && S.cat !== S.write) { S.cat = ''; drawFilter(); }
      ctx.toast(L('남겨 주셔서 고마워요 ☺', 'Thanks for leaving a note ☺'));
      load(false); return;
    }
    if (!p) return;
    if (act === 'like') {
      if (!ctx.user()) { ctx.login(); return; }
      b.disabled = true; const r = await send('/board/like', { id: p.id }); b.disabled = false;
      if (!r || r.status !== 200) { ctx.toast(errText(r)); return; }
      p.liked = r.body.liked; p.likes = r.body.likes; drawList(); return;
    }
    if (act === 'report') {
      if (!ctx.user()) { ctx.login(); return; }
      if (!window.confirm(L('이 글을 신고할까요?\n비방·광고·개인정보가 담긴 글을 알려 주세요.', 'Report this post?\nUse this for abuse, ads or personal information.'))) return;
      const r = await send('/board/report', { id: p.id });
      ctx.toast(r && r.status === 200 ? L('신고를 받았어요. 확인해 볼게요', 'Thanks, we will take a look') : errText(r)); return;
    }
    if (act === 'del') {
      if (!window.confirm(L('이 글을 지울까요? 되돌릴 수 없어요.', 'Delete this post? This cannot be undone.'))) return;
      const r = await send('/board/delete', { id: p.id });
      if (!r || r.status !== 200) { ctx.toast(errText(r)); return; }
      S.posts = S.posts.filter((x) => x.id !== p.id); drawList(); return;
    }
    if (act === 'save' || act === 'hide') {
      const patch = act === 'hide' ? { hidden: !p.hidden } : { reply: art.querySelector('[data-reply]').value, status: art.querySelector('[data-status]').value };
      const r = await send('/board/admin', Object.assign({ id: p.id }, patch));
      if (!r || r.status !== 200) { ctx.toast(errText(r)); return; }
      Object.assign(p, r.body.post); drawList(); ctx.toast('저장했어요');
    }
  }

  function shell() {
    root.innerHTML = `<div class="bd-h"><h2>${L('라운지', 'Lounge')}</h2><p>${L('잠깐 쉬어 가면서 편하게 한마디 남겨 주세요 ☕', 'Take a break and say hello ☕')}</p></div>
      <div class="bd-tabs" role="tablist">${[['posts', L('이야기', 'Posts')], ['updates', L('업데이트 내역', 'Updates')]].map(([k, name]) => `<button type="button" class="bd-tab" role="tab" id="bdTab-${k}" aria-controls="bdPane-${k}" data-act="tab" data-tab="${k}">${name}</button>`).join('')}</div>
      <div id="bdPane-posts" role="tabpanel" aria-labelledby="bdTab-posts">
        <div class="bd-card" id="bdWrite"></div>
        <div class="bd-chips bd-filter" id="bdFilter"></div><div id="bdList" aria-live="polite"></div>
      </div>
      <div id="bdPane-updates" role="tabpanel" aria-labelledby="bdTab-updates">
        <div class="bd-card bd-news"><b>${L('반가워요 👋', 'Welcome 👋')}</b><p>${L('응원도, 아쉬운 점도 좋아요. 남겨 주신 건의는 하나씩 읽고 사이트에 반영해 볼게요.', 'Cheers and complaints are both welcome. We read every idea and try to build it in.')}</p>
        </div>
        <div class="bd-card bd-up" id="bdUp" hidden></div>
      </div>`;
    drawComposer(); drawFilter(); drawList(); drawTab();
  }
  function drawTab() {
    ['posts', 'updates'].forEach((k) => {
      const on = S.tab === k, tab = root.querySelector('#bdTab-' + k), pane = root.querySelector('#bdPane-' + k);
      if (tab) tab.setAttribute('aria-selected', on);
      if (pane) pane.hidden = !on;
    });
    if (S.tab === 'updates') loadUpdates();
  }

  window.BD = {
    show(el, c) {
      ctx = c; css();
      if (root !== el) { root = el; el.addEventListener('click', onClick); }
      S.tab = 'posts'; shell(); load(false);
    },
    // 로그인 상태가 바뀌면 글쓰기 칸과 '내 글·내 공감' 표시를 새로 고친다
    auth() { if (!root) return; drawComposer(); load(false); },
  };
})();
