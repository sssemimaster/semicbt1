/* 미니게임 공용: 뒤로가기를 누르면 '게임을 종료할까요?' 창을 띄운다.
   창의 모양(색·테두리·단추)은 각 게임의 <style> 에서 #exitDlg 로 꾸민다. 여기에는 자리 잡는 최소 모양만 있다.

   semiExit({
     note:  () => [한국어, 영어] | null   창에 덧붙일 한 줄(저장 여부)
     pause: () => (() => void) | void     창이 뜰 때 멈추고, '계속하기' 때 부를 함수를 돌려준다
     leave: () => void                    나가기 직전(저장 등)
     cls:   { box, stay, go }             게임에서 쓰는 모양을 그대로 입힐 때의 class
   }) */
(function () {
  const MARK = 'semiExit';
  const HOME = new URL('../?games=1', document.currentScript.src).href;
  window.semiExit = function (opt) {
    opt = opt || {};
    const cls = opt.cls || {};
    let armed = !!(history.state && history.state[MARK]), dlg = null, resume = null, leaving = false;

    const css = document.createElement('style');
    css.textContent = ':where(#exitDlg){position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(4,6,14,.66);touch-action:none;word-break:keep-all;text-align:center}'
      + ':where(#exitDlg .ex-box){width:min(320px,100%);outline:none}'
      + ':where(#exitDlg h2){margin:0}:where(#exitDlg p){margin:0}'
      + ':where(#exitDlg .ex-row){display:flex;gap:8px}:where(#exitDlg .ex-row button){flex:1;cursor:pointer;font-family:inherit;white-space:nowrap}';
    document.head.insertBefore(css, document.head.firstChild);   // 맨 앞에 두어 게임의 모양이 우선하게 한다

    // 뒤로가기를 한 번 받아 낼 자리. 사용자가 화면을 만진 뒤에 넣어야 브라우저가 건너뛰지 않는다
    function arm() {
      if (armed || leaving) return;
      history.pushState({ [MARK]: 1 }, '');
      armed = true;
    }
    ['pointerup', 'touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, (e) => { if (!(t === 'keydown' && e.key === 'Escape')) arm(); }, true));

    function close() {
      if (!dlg) return;
      dlg.remove(); dlg = null;
      if (resume) resume();
      resume = null;
    }
    function leave() {
      if (leaving) return;
      leaving = true;
      try { if (opt.leave) opt.leave(); } catch (e) {}
      // 사이트에서 들어왔으면 보던 화면으로 돌아가고, 링크로 바로 들어왔으면 미니게임 목록을 연다
      let from = null;
      try { from = document.referrer ? new URL(document.referrer) : null; } catch (e) {}
      if (from && from.origin === location.origin && !/\/game\//.test(from.pathname) && history.length > 2) {
        setTimeout(() => location.replace(HOME), 900);   // 돌아갈 곳이 없었던 경우
        history.go(armed ? -2 : -1);
      } else location.replace(HOME);
    }
    function open() {
      const en = document.documentElement.lang === 'en', w = (p) => p[en ? 1 : 0];
      try { resume = (opt.pause && opt.pause()) || null; } catch (e) { resume = null; }
      const note = opt.note && opt.note();
      dlg = document.createElement('div');
      dlg.id = 'exitDlg';
      dlg.setAttribute('role', 'alertdialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-labelledby', 'exitTitle');
      dlg.innerHTML = '<div class="ex-box ' + (cls.box || '') + '" tabindex="-1"><h2 id="exitTitle"></h2><p hidden></p><div class="ex-row"><button type="button" class="ex-stay ' + (cls.stay || '') + '"></button><button type="button" class="ex-go ' + (cls.go || '') + '"></button></div></div>';
      dlg.querySelector('h2').textContent = w(['게임을 종료할까요?', 'Leave the game?']);
      if (note) { const p = dlg.querySelector('p'); p.hidden = false; p.textContent = w(note); }
      const stay = dlg.querySelector('.ex-stay'), go = dlg.querySelector('.ex-go');
      stay.textContent = w(['계속하기', 'Keep playing']);
      go.textContent = w(['종료', 'Leave']);
      stay.onclick = close;
      go.onclick = leave;
      // 창 위의 누름은 게임 조작으로 넘기지 않는다
      ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach((t) => dlg.addEventListener(t, (e) => e.stopPropagation()));
      document.body.appendChild(dlg);
      dlg.querySelector('.ex-box').focus({ preventScroll: true });
    }

    // 창이 떠 있는 동안에는 게임의 자판 조작을 막는다. Esc 는 '계속하기'
    addEventListener('keydown', (e) => {
      if (!dlg) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    }, true);

    addEventListener('popstate', (e) => {
      if (leaving) return;
      if (e.state && e.state[MARK]) { armed = true; return; }
      if (!armed) return;
      armed = false;
      if (dlg) close(); else open();   // 창이 떠 있을 때 한 번 더 누르면 '계속하기'
      arm();
    });
    // 나간 뒤 '앞으로/뒤로'로 다시 살아난 화면은 처음 상태로
    addEventListener('pageshow', (e) => { if (e.persisted) { leaving = false; armed = !!(history.state && history.state[MARK]); close(); } });
  };
})();
