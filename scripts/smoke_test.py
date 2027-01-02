"""모든 화면을 실제 브라우저로 한 번씩 열어 보고, 오류나 빈 화면이 있으면 실패한다. (배포 전 점검용, AI 호출 없음)

사이트 밖 주소는 모두 막고 연다. 외부 서비스가 멈춰도 글과 문제는 열려야 하기 때문이다.
사용법(저장소 맨 위에서):  pip install playwright && playwright install chromium && python scripts/smoke_test.py
"""
import asyncio
import functools
import http.server
import json
import sys
import threading

from playwright.async_api import async_playwright

VIEWS = {
    "홈": "navTo('view-lobby')", "이론 첫 화면": "navTo('view-learning',{level:'home'})", "학습 단원": "navTo('view-learning',{level:'courses'})",
    "기본 이론": "navTo('view-learning',{level:'basic'})", "단어장": "glOpenView()", "수식 암기": "fmOpenView()", "직무 지도": "navTo('view-careers')",
    "로드맵": "navTo('view-roadmap')",
    "로드맵 전공·과목 전체": "(async()=>{const w=(f)=>new Promise(async(ok,no)=>{for(let i=0;i<80;i++){if(f())return ok();await new Promise(r=>setTimeout(r,50))}no(new Error('개념 자료가 뜨지 않음'))}),q=(s)=>document.querySelector(s),zz=[];await w(()=>q('.rm-first ol'));for(const m of RM.majors){q('[data-pick]').click();q('[data-major=\"'+m.id+'\"]').click();if(document.querySelectorAll('.rm-first ol li').length%5)zz.push(m.id+' 먼저 볼 개념');for(const s of m.subjects){rmOpenSheet(s[0]);await new Promise(r=>setTimeout(r,0));const p=q('#rmSheet.on .rm-panel')||q('.rm-side .rm-panel');if(!p||!p.querySelector('.rm-cc, .rm-pass')||!p.querySelector('.rm-fig figcaption')||p.querySelector('.katex-error'))zz.push(m.id+' '+s[0]);const b=p&&p.querySelector('.rm-body');if(b&&b.scrollWidth-b.clientWidth>1)zz.push(m.id+' '+s[0]+' 창 넘침')}rmCloseSheet();await new Promise(r=>setTimeout(r,120));q('[data-tab=guide]').click();await w(()=>q('#rmJobs button'));if(document.querySelectorAll('.rm-gd .rm-pt').length!==6||document.querySelectorAll('.rm-gd [data-theory]').length!==3)zz.push(m.id+' 준비 가이드');q('[data-tab=map]').click()}if(zz.length)throw new Error('로드맵 빈 곳: '+zz.join(', '))})()",
    "로드맵 개념 카드": "(async()=>{const q=(s)=>document.querySelector(s),n=()=>+q('#rmWf b').textContent;q('[data-tab=deck]').click();const a=n();q('[data-dk=open]').click();q('[data-dk=yes]').click();if(n()!==a+1)throw new Error('익힘이 기록되지 않음');localStorage.removeItem('semiCbtTrack');q('[data-tab=map]').click()})()", "직무 체험": "navTo('view-experience')", "장비 체험": "navTo('view-equip')", "현장 직무 체험": "navTo('view-jx-field')",
    "공정·설비 직무 체험": "(()=>{navTo('view-jx-process');if(document.querySelectorAll('#view-jx-process .jh-e svg').length!==3)throw new Error('체험 카드가 3개가 아님')})()", "직무 역량 리포트": "(async()=>{localStorage.setItem('semiJx_alarm',JSON.stringify({sc:{gas:80}}));jxOpen('rep');for(let i=0;i<80&&!document.querySelector('.rp-top');i++)await new Promise(r=>setTimeout(r,50));const b=document.querySelectorAll('.rp-l .r').length;localStorage.removeItem('semiJx_alarm');if(b!==Object.keys(EXP_JX).length)throw new Error('리포트에 빠진 체험이 있음')})()", "직무 체험 근무 화면": "(async()=>{const q=(s)=>document.querySelector(s),w=async(f,m)=>{for(let i=0;i<120;i++){if(f())return;await new Promise(r=>setTimeout(r,50))}throw new Error(m)};jxOpen('alarm');await w(()=>q('.dk-r'),'업무함이 뜨지 않음');q('.dk-r').click();await w(()=>q('[data-st]'),'의뢰서가 뜨지 않음');q('[data-st]').click();await w(()=>q('#alStage'),'작업 화면이 뜨지 않음');JX.score(80);JX.save('alarm',{sc:{gas:80}});await w(()=>q('.dk-rp [data-o]'),'보고가 뜨지 않음');q('.dk-rp [data-o=\"0\"]').click();q('[data-dn]').click();await w(()=>q('.dk-dc dl'),'보고서가 뜨지 않음');localStorage.removeItem('semiJx_alarm');navTo('view-lobby');if(document.body.classList.contains('jx-full'))throw new Error('전체 화면이 풀리지 않음')})()", "분석·품질 직무 체험": "navTo('view-jx-quality')", "설계 직무 체험": "navTo('view-jx-design')", "문제 설정": "openSetup('quiz')", "면접 설정": "openSetup('interview')",
    "오답 노트": "navTo('view-note')", "학습 통계": "navTo('view-subjects')", "라운지": "navTo('view-board')", "미니게임": "navTo('view-game')", "더보기": "navTo('view-menu')",
    "학습 코스": "ptOpen()", "웨이퍼의 여정": "navTo('view-flow')", "검색": "navTo('view-search')",
    "직무 지도 회사 유형": "navTo('view-careers');['fabless','dsp','foundry','idm','equip','material','osat','all'].forEach(pickCareerType);['design','rnd','hq','sub','pkg','supply','it','lab','fab'].forEach(b=>selectCareerBuilding(b))",
    "직무 지도 유형 설명": "(async()=>{await loadCareers();for(const t of CAREER_TYPES){pickCareerType(t.id);const n=document.querySelectorAll(t.has?'#cPanel .cp-df button':'#cPanel .cp-tb button').length;if(!n||(t.has&&!document.querySelector('#cPanel .cp-jc button')))throw new Error('유형 설명이 비어 있음 '+t.id);if(t.has&&!document.querySelector('#cStage .bd[data-role=core]'))throw new Error('켜진 건물이 없음 '+t.id)}pickCareerType('fabless')})()",
    "학습 기록(빈 상태)": "(()=>{window._ad=attendDays;window._dl=dayLog;attendDays=[];dayLog={};lg=null;navTo('view-log')})()",
    "학습 기록": "(()=>{attendDays=[];dayLog={};for(let i=44;i>0;i--){if(i%9===4)continue;const d=dShift(dateStr(),-i),t=allTheories[i];attendDays.push(d);if(i<40)dayLog[d]={w:{[i%4]:i%19+1,[-1]:i%3},th:[t.title],q:i%17,iv:i%3,qt:{[t.title]:2}}}lgSet(attendDays[36]);renderLog();if(document.querySelectorAll('#lgWv .dw').length!==attendDays.length-30||!document.querySelector('.lg-ls button'))throw new Error('웨이퍼 칸이나 하루 기록이 비어 있음')})()",
    "학습 기록 달력": "(()=>{document.querySelector('.lg-tabs [data-p=c]').click();document.querySelector('#lgC [data-md=\"-1\"]').click();const b=document.querySelector('#lgC .on');b.click();if(lg.sel!==b.dataset.day)throw new Error('달력 날짜가 골라지지 않음')})()",
    "홈 웨이퍼(새기기 전)": "(()=>{localStorage.setItem(TODAY_KEY,JSON.stringify({date:dateStr(),pts:5,theories:[]}));navTo('view-lobby');renderWaferPanel()})()",
    "오늘의 회로 새기기": "(async()=>{const n=attendDays.length;attendToday();document.getElementById('wfcSkip').click();for(let i=0;i<60&&(!document.getElementById('wfcAct')||document.getElementById('wfcAct').hidden);i++)await new Promise(r=>setTimeout(r,100));if(document.getElementById('wfcAct').hidden||attendDays.length!==n+1)throw new Error('새기기가 끝나지 않음')})()",
    "새긴 뒤 기록": "(async()=>{document.querySelector('#wfcAct .g').click();await new Promise(r=>setTimeout(r,700));if(currentViewId!=='view-log'||lg.sel!==dateStr())throw new Error('오늘 기록이 열리지 않음');attendDays=window._ad;dayLog=window._dl;saveAttend();localStorage.removeItem(TODAY_KEY)})()",
    "직무 목록": "navTo('view-careers');careerView('list')", "직무 상세": "(async()=>{careerView('map');await loadCareers();selectCareerJob(careersData[0].id);careersData.forEach(j=>csSwap(j.id));if(!document.querySelector('#cSheet.on .jd-do li'))throw new Error('직무 상세가 비어 있음');careersData.forEach(j=>{csSwap(j.id);[0,1,2].forEach(i=>{careerTabSet(i);if(document.querySelector('.jd-pn[data-i=\"'+i+'\"]').innerText.trim().length<40)throw new Error('직무 탭이 비어 있음 '+j.id+i)});if((j.links||[]).length!==document.querySelectorAll('.jd-k[data-go]').length)throw new Error('이어지는 글이 빠짐 '+j.id)});careerTabSet(0)})()", "직무 상세 닫기": "csCloseSheet()",
    "면접 질문": "(()=>{filteredSession=allInterviewData.filter(q=>!q.locked).filter((q,i)=>i%24===0);currentIndex=0;currentKeyword=null;currentMode='interview';navTo('view-interview');renderInterview()})()",
    "면접 답 확인": "(()=>{for(;;){revealInterview();ivHit(0);ivRate(currentIndex%2+1);if(document.querySelectorAll('#iKeywords button').length<1||!document.getElementById('iAnsText').innerText)throw new Error('면접 답이 비어 있음');if(currentIndex===filteredSession.length-1)break;currentIndex++;renderInterview()}})()",
    "면접 결과": "(()=>{ivLog.forEach((r,i)=>r.sec=20+i*17);showResult('interview');if(document.querySelectorAll('.rs-qs li').length!==filteredSession.length)throw new Error('질문별 기록이 빠짐')})()",
    "면접 잠긴 과목": "(()=>{if(allInterviewData.some(q=>q.locked&&(q.question||q.interview_answer)))throw new Error('잠긴 문항의 내용이 공개 파일에 있음');openSetup('interview');if(setupPool().some(q=>q.locked)||!setupPool().every(q=>q.question))throw new Error('전체 과목에 잠긴 문항이 섞임');document.querySelector('#subjectChips [data-sub=\\'직무 실무\\']').click();startSession();const ok=document.getElementById('payM')&&currentViewId==='view-setup';payClose();if(!ok)throw new Error('잠긴 과목을 시작해도 이용권 화면이 안 뜸')})()",
    "채점 결과(칸 수)": "(()=>{[1,2,3,5,10,20,30].forEach(n=>{filteredSession=allQuizData.slice(0,n);sessionLog=filteredSession.map((q,i)=>({q,ok:i%2>0,picked:i%4?q.answer:-1}));correctCount=sessionLog.filter(r=>r.ok).length;currentKeyword='';examMeta={used:60,limit:90*n,blank:1};showResult('quiz');if(document.querySelectorAll('[data-die]').length!==n)throw new Error('웨이퍼 칸 수가 문항 수와 다름 '+n)});document.querySelector('[data-die]').dispatchEvent(new MouseEvent('click',{bubbles:true}));if(document.getElementById('rv-0').classList.contains('hidden'))throw new Error('칸을 눌러도 해설이 열리지 않음')})()",
    "채점 결과(수식 문제)": "(()=>{filteredSession=allQuizData.filter(q=>q.question.includes('$'));sessionLog=filteredSession.map(q=>({q,ok:false,picked:0}));correctCount=0;currentKeyword='';showResult('quiz')})()", "사이트 가이드": "guideOpen()", "이용권": "payOpen()",
    "분해 도감": "(async()=>{partsOpen();for(let i=0;i<100&&!document.querySelector('.bh-it');i++)await new Promise(r=>setTimeout(r,50));if(document.querySelectorAll('.bh-it').length!==PARTS_PAID.length+1||document.querySelectorAll('.bh-it .lk').length!==PARTS_PAID.length)throw new Error('분해 도감 목록이나 잠금 표시가 맞지 않음')})()",
    "분해 도감 잠긴 항목": "(async()=>{for(const [id,n] of PARTS_PAID){partsOpen(id);await new Promise(r=>setTimeout(r,60));const p=document.querySelector('.bh-room .lock h2');if(!p||p.textContent!==n)throw new Error('잠금 화면이 안 뜸 '+id);if(document.querySelector('.bh-tags button'))throw new Error('잠긴 항목의 부품 이름이 보임 '+id)}})()",
    "분해 도감 무료 항목": "(async()=>{const w=(f)=>new Promise(async(ok,no)=>{for(let i=0;i<160;i++){if(f())return ok();await new Promise(r=>setTimeout(r,50))}no(new Error('분해 도감 무료 항목이 열리지 않음'))}),q=(s)=>document.querySelector('.bh-room '+s);if(!document.createElement('canvas').getContext('webgl2'))return;for(const id of ['etch','esc','shower']){partsOpen(id);await w(()=>q('.pl button'));const n=document.querySelectorAll('.bh-room .pl button').length;for(let i=0;i<n;i++){q('.pl button:nth-child('+(i+1)+')').click();if(!q('.how li')||!q('.spec div')||!q('.bad')||!q('.qa'))throw new Error('부품 설명이 비어 있음 '+id+' '+i);q('.bh-bar button').click();await w(()=>q('.pl button'))}for(const t of ['r','b','q']){q('.bh-tabs [data-t='+t+']').click();if(q('.bh-panel').innerText.length<80)throw new Error('빈 탭 '+id+' '+t)}}})()",
    "분해 도감 닫기": "(()=>{navTo('view-lobby');if(!document.querySelector('.bh-room').hidden||getComputedStyle(document.querySelector('.bh-room')).display!=='none')throw new Error('분해 도감 화면이 닫히지 않음')})()",
}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


async def check(browser, base, lang, width, dark):
    tag = f"{lang} {width}px {'다크' if dark else '라이트'}"
    ctx = await browser.new_context(viewport={"width": width, "height": 844}, service_workers="block", reduced_motion="reduce", color_scheme="dark" if dark else "light")
    await ctx.add_init_script("try{localStorage.setItem('semiCbtOnboardUntil',String(Date.now()+9e9))}catch(e){}")
    pg = await ctx.new_page()
    errs, fails = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("response", lambda r: errs.append(f"{r.status} {r.url}") if r.status >= 400 and r.url.startswith(base) else None)

    async def route(r):
        u = r.request.url
        if u.startswith((base, "data:", "blob:")):
            await r.continue_()
        else:
            await r.abort()
    await pg.route("**/*", route)
    await pg.goto(f"{base}/index.html?lang={lang}")
    for _ in range(100):   # 사이트 보안 정책(CSP) 때문에 wait_for_function 대신 직접 기다린다
        if await pg.evaluate("typeof allTheories !== 'undefined' && allTheories.length > 0"):
            break
        await pg.wait_for_timeout(200)
    else:
        return [f"[{tag}] 자료를 불러오지 못함"]

    if lang == "en":   # 기기마다 글꼴 너비가 다르므로 영어는 넓은 글꼴로도 넘치지 않는지 본다
        await pg.add_style_tag(content="body *:not(.katex *) { font-family: 'DejaVu Sans', Verdana, sans-serif !important; }")

    async def look(name, js, need=40):
        errs.clear()
        try:
            await pg.evaluate(js)
            await pg.wait_for_timeout(250)
            for _ in range(60):   # 글 속 그림은 따로 불러오므로 다 그려질 때까지 기다린다
                if not await pg.evaluate("!!document.querySelector('figure.dg-wait')"):
                    break
                await pg.wait_for_timeout(100)
            broken = await pg.evaluate("document.querySelectorAll('figure.dg-wait, .dg-retry').length + [...document.querySelectorAll('figure.dg[data-ready] .dg-svg')].filter(e=>!e.querySelector('svg')).length")
            if broken:
                fails.append(f"[{tag}] {name}: 그려지지 않은 그림 {broken}개")
            n = await pg.evaluate("(()=>{const v=[...document.querySelectorAll('[id^=\"view-\"]:not(.hidden)')];return v.reduce((a,e)=>a+e.innerText.trim().length,0)})()")
            if n < need:
                fails.append(f"[{tag}] {name}: 화면이 비어 있음 (글자 {n}개)")
            over = await pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
            if over > 1:
                fails.append(f"[{tag}] {name}: 가로로 {over}px 넘침")
        except Exception as e:
            fails.append(f"[{tag}] {name}: {str(e).splitlines()[0][:200]}")
        fails.extend(f"[{tag}] {name}: {x}" for x in errs)

    for name, js in VIEWS.items():
        await look(name, js)
        await pg.evaluate("try{payClose()}catch(e){}")
    folders = await pg.evaluate("[...new Set(allTheories.map(t=>JSON.stringify([t.category,t.subject])))].map(JSON.parse)")
    for c, s in folders:
        await look(f"폴더 {c} / {s}", f"navTo('view-learning',{{level:'category',category:{json.dumps(c)}}})")
        await look(f"폴더 {c} / {s}", f"navTo('view-learning',{{level:'subject',category:{json.dumps(c)},subject:{json.dumps(s)}}})")
    known = await pg.evaluate("figLoad(true).then(()=>allTheories.flatMap(t=>[...String(t.content||'').matchAll(/\\{\\{\\s*diagram:([a-z0-9-]+)/g)].filter(m=>!DIAGRAMS[m[1]]).map(m=>t.id+' '+m[1])))")
    fails.extend(f"[{tag}] 없는 그림을 부르는 글: {x}" for x in known)
    ids = await pg.evaluate("allTheories.map(t=>t.id)")
    for i in ids:
        await look(f"이론 {i}", f"navTo('view-learning',{{level:'detail',theoryId:{json.dumps(i)}}})", 150)
    # 글 끝 확인 문제: 공개 글마다 3문항이고, 정답만 차례로 누르면 만점이 나와야 한다
    quizzed = await pg.evaluate("allTheories.filter(t=>/\\{\\{quiz:/.test(t.content||'')).map(t=>t.id)")
    for i in quizzed:
        await pg.evaluate(f"navTo('view-learning',{{level:'detail',theoryId:{json.dumps(i)}}})")
        await pg.wait_for_timeout(60)
        r = await pg.evaluate("""(()=>{const f=document.querySelector('#learningContainer .th-qz');if(!f)return null;
            const items=[...f.querySelectorAll('.qz-item')];
            items.forEach(it=>{const o=[...it.querySelectorAll('.qz-o')];
                if(it.dataset.type==='order')o.slice().sort((a,b)=>a.dataset.ok-b.dataset.ok).forEach(b=>b.click());else (o.find(b=>b.dataset.ok==='1')||{click(){}}).click()});
            return [items.length,f.querySelector('.qz-score').textContent.replace(/\\D/g,''),/\\{\\{\\s*quiz/.test(document.getElementById('learningContainer').innerText)]})()""")
        if r != [3, "33", False]:
            fails.append(f"[{tag}] 이론 {i}: 확인 문제 이상 {r}")
    if not quizzed:
        fails.append(f"[{tag}] 확인 문제가 있는 글이 없음")
    print(f"{tag}: 확인 문제 {len(quizzed)}편 확인")
    # 글 위에 뜨는 수식 창: 글마다 열리고, 식이 제대로 그려지고, 뒤로가기로 창만 닫혀야 한다
    errs.clear()
    # 이용권이 없어도 창은 올라오고, 맛보기 밖의 수식과 풀이는 잠금만 보여야 한다
    free = json.load(open("data/formulas.json", encoding="utf-8"))["free"]
    peek = """(free)=>{const o=document.querySelector('#fxOv .fm-pb');if(!o)return null;
        const t=learnState.fx.t,src=t==null?null:document.querySelectorAll('.th-fms')[t],ids=src?fxIds(src):[];
        const card=!!o.querySelector('.fm-big'),note=!!o.querySelector('.fx-note');
        return {lock:!!o.querySelector('.fm-buy'),card,note,
            leak:(note&&!(ids.length&&ids.every(x=>free.includes(x))))||(card&&!free.includes(learnState.fx.ids[learnState.fx.i]))}}"""
    shut = 0
    for i in ids:
        await pg.evaluate(f"navTo('view-learning',{{level:'detail',theoryId:{json.dumps(i)}}})")
        await pg.wait_for_timeout(120)
        for k in range(await pg.evaluate("document.querySelectorAll('.th-fmb, .th-fx, .fm-th-btn button').length")):
            await pg.evaluate(f"document.querySelectorAll('.th-fmb, .th-fx, .fm-th-btn button')[{k}].click()")
            await pg.wait_for_timeout(150)
            r = await pg.evaluate(peek, free)
            if not r or r["lock"] == (r["card"] or r["note"]) or r["leak"]:
                fails.append(f"[{tag}] 이론 {i}: 이용권 없는 수식 창 {k + 1}번째 이상 {r}")
            elif r["lock"] and not shut:   # 잠긴 창의 '이용권 보기'는 창을 닫고 이용권 화면을 연다
                await pg.evaluate("document.querySelector('#fxOv .fm-buy button').click()")
                await pg.wait_for_timeout(500)
                if not await pg.evaluate("!!document.getElementById('payM') && !document.getElementById('fxOv') && learnState.theoryId===" + json.dumps(i)):
                    fails.append(f"[{tag}] 이론 {i}: 잠긴 창의 이용권 보기가 이용권 화면을 열지 않음")
                await pg.evaluate("payClose()")
                await pg.wait_for_timeout(300)
                shut += 1
                continue
            await pg.evaluate("history.back()")
            await pg.wait_for_timeout(100)
            shut += 1
    if not shut:
        fails.append(f"[{tag}] 이용권 없이 수식 창이 하나도 열리지 않음")
    print(f"{tag}: 이용권 없는 수식 창 {shut}개 확인")
    # 전공 로드맵: 공개 파일에는 맛보기의 해설만 있어야 한다(전체는 서버가 이용권을 확인하고 준다)
    tk = json.load(open("data/track.json", encoding="utf-8"))
    taste = {i for m in tk["majors"].values() for i in m["first"]}
    tops = {m["first"][0] for m in tk["majors"].values()}
    for name, s in tk["subjects"].items():
        fails.extend(f"[{tag}] 로드맵 {c['id']}: 공개 파일에 유료 내용이 있거나 맛보기 내용이 없음" for c in s["c"] if (set(c) - {"id"} != set()) != (c["id"] in taste))
        if "m" in s and isinstance(s["m"], list) != any(c["id"] in tops for c in s["c"]):
            fails.append(f"[{tag}] 로드맵 {name}: '헷갈리기 쉬운 점' 공개 여부가 맛보기 규칙과 다름")
        if isinstance(s.get("w"), dict) != any(c["id"] in tops for c in s["c"]):
            fails.append(f"[{tag}] 로드맵 {name}: '쓰임 심화' 공개 여부가 맛보기 규칙과 다름")
    await pg.evaluate("navTo('view-roadmap')")
    await pg.wait_for_timeout(800)
    locks = """(()=>{const b=[...document.querySelectorAll('#rmSheet.on .rm-panel, .rm-side .rm-panel')].pop();
        return b?[b.querySelectorAll('.rm-pass').length,b.querySelectorAll('.rm-pass .go').length,b.querySelectorAll('.rm-cc').length,+((b.querySelector('.rm-pass h4')||{}).textContent||'').replace(/\\D/g,'')]:null})()"""
    await pg.evaluate("window.__tk=0;apiJson=async(p)=>{if(p!=='/content/track')return {status:404,body:{}};window.__tk++;const t=await (await fetch('data/track.json')).json(),c={},m={},w={},z=[[['검사용','test'],['검사용','test']]];Object.entries(t.subjects).forEach(([k,s])=>{s.c.forEach(x=>c[x.id]=x.n?x:{n:['검사용','test'],d:['검사용','test'],u:['검사용','test']});if(s.m)m[k]=Array.isArray(s.m)?s.m:['검사용','test'];w[k]=typeof s.w==='object'?s.w:{e:z,t:z,j:z}});return {status:200,body:{body:JSON.stringify({c,m,w})}}}")
    await pg.evaluate("rmOpenSheet(RM.majors.find(x=>x.id===(localStorage.getItem('semiCbtTrackMajor')||'chem')).subjects[0][0])")
    await pg.wait_for_timeout(300)
    off = await pg.evaluate(locks)
    if not off or off[0] != 1 or off[1] != 1 or not off[3] or await pg.evaluate("window.__tk"):
        fails.append(f"[{tag}] 로드맵: 이용권 없는 과목 창의 잠금이 이상함 {off}")
    uses = """(()=>{const c=(t)=>{const e=document.querySelector('#rmSheet.on [data-ptab="'+t+'"], .rm-side [data-ptab="'+t+'"]');e&&e.click()},b=()=>[...document.querySelectorAll('#rmSheet.on .rm-panel, .rm-side .rm-panel')].pop();
        c('u');const r=[b().querySelectorAll('.rm-pass').length,b().querySelectorAll('.rm-dp li').length];c('c');return r})()"""
    if await pg.evaluate(uses) != [1, 0]:
        fails.append(f"[{tag}] 로드맵: 이용권 없는 '쓰임' 탭에 잠금이 없거나 유료 내용이 보임")
    await pg.evaluate("window.__acct=[acct.user,PRM.loaded];acct.user={uid:'smoke',displayName:'smoke'};PRM.loaded=true;PRM.unlocked.add('track');window.RM.gate()")
    await pg.wait_for_timeout(500)
    on = await pg.evaluate(locks)
    if not on or on[0] or on[2] != off[2] + off[3]:   # 열린 개수 + 잠겨 있던 개수
        fails.append(f"[{tag}] 로드맵: 이용권이 있는데 해설이 열리지 않음 {on}")
    opened = await pg.evaluate(uses)
    if opened[0] or not opened[1]:
        fails.append(f"[{tag}] 로드맵: 이용권이 있는데 '쓰임' 심화가 열리지 않음 {opened}")
    await pg.evaluate("[acct.user,PRM.loaded]=window.__acct;PRM.unlocked.delete('track');window.RM.gate()")
    await pg.wait_for_timeout(300)
    again = await pg.evaluate(locks)
    if again != off:
        fails.append(f"[{tag}] 로드맵: 이용권이 끝난 뒤에도 해설이 남음 {again}")
    await pg.evaluate("rmCloseSheet()")
    await pg.wait_for_timeout(300)
    # 수식 암기 화면: 이용권이 없으면 data.free 의 맛보기만 열리고, 연습·요약·면접 모음에도 그것만 나온다
    fm = json.load(open("data/formulas.json", encoding="utf-8"))
    free, every = set(fm["free"]), [f["id"] for f in fm["formulas"]]
    # 공개 파일에는 맛보기 밖 수식의 내용이 없어야 한다(전체는 서버가 이용권을 확인하고 준다)
    fails.extend(f"[{tag}] 수식 {f['id']}: 공개 파일에 유료 내용이 있음" for f in fm["formulas"] if (f["id"] in free) != ("tex" in f) or (f["id"] not in free and set(f) - {"id", "f", "name", "en", "th", "eq"}))
    # 검사에서는 바깥 접속이 막혀 있어, 서버 대신 맛보기 카드를 본뜬 전체 자료를 돌려준다. 처음 한 번은 실패시킨다
    fake = fm
    if tag.startswith("en"):   # 영어 화면에는 서버가 번역본을 준다
        m = json.load(open("data/en/formulas.json", encoding="utf-8"))
        def tr(x, key=None):
            if isinstance(x, list):
                return x if key == "terms" else [tr(v) for v in x]
            if isinstance(x, dict):
                return {k: v if k == "th" else tr(v, k) for k, v in x.items()}
            return m.get(x, x) if isinstance(x, str) else x
        fake = tr(fm)
    await pg.evaluate("(pub)=>{const s=pub.formulas.find(f=>f.tex);window.__asked=0;fmPremium=async()=>{if(!window.__asked++)throw new Error('offline');return {...pub,formulas:pub.formulas.map(f=>f.tex?f:{...s,...f})}}}", fake)
    await pg.evaluate("fmOpenView()")
    await pg.wait_for_timeout(600)

    async def fm_go(pos, wait=60):
        await pg.evaluate(f"fmGo({json.dumps(pos)})")
        await pg.wait_for_timeout(wait)
        return await pg.evaluate("(()=>{const r=document.getElementById('fmRoot');return [r.querySelectorAll('.fm-big, .fm-card h4 + div, .fm-strip').length,r.querySelectorAll('.fm-buy').length,r.querySelectorAll('.fm-ivw').length,r.scrollWidth-r.clientWidth]})()")

    for f in every:
        big, buy, _, over = await fm_go({"p": "card", "id": f, "sheet": "vars"})
        if (f in free) != (big > 0 and not buy) or (f not in free and await pg.evaluate("!!document.getElementById('fmOv')")) or over > 1:
            fails.append(f"[{tag}] 수식 {f}: 이용권 없는 화면이 맛보기 목록과 다름 {big, buy, over}")
    if (await fm_go({"p": "sheet"}, 300))[0] != len(free):
        fails.append(f"[{tag}] 한 장 요약: 이용권 없이 맛보기 밖의 식이 보임")
    want = sum(len(f["iv"]) for f in fm["formulas"] if f["id"] in free)
    if (await fm_go({"p": "iv"}, 300))[2] != want:
        fails.append(f"[{tag}] 면접 질문 모음: 이용권 없이 맛보기 밖의 질문이 보임")
    for d in [x["id"] for x in fm["folders"]]:
        r = await fm_go({"p": "list", "f": d}, 150)
        if r[0] != sum(1 for f in fm["formulas"] if f["f"] == d and f["id"] in free) or r[3] > 1:
            fails.append(f"[{tag}] 수식 목록 {d}: 잠긴 수식의 식이 보임 {r}")
    await fm_go({"p": "home"}, 200)
    if await pg.evaluate("window.__asked"):
        fails.append(f"[{tag}] 수식: 이용권 없이 전체 자료를 요청함")
    await pg.evaluate("PRM.pass={active:true,until:Date.now()+864e5};passRender()")
    await pg.wait_for_timeout(300)
    if not await pg.evaluate("!!document.querySelector('#fmRoot [data-a=retry]') && !document.querySelector('#fmRoot .fm-buy, #fmRoot .fm-free')"):
        fails.append(f"[{tag}] 수식: 전체 자료를 못 받았을 때 다시 시도 안내가 없음")
    await pg.evaluate("(document.querySelector('#fmRoot [data-a=retry]')||{click(){}}).click()")
    await pg.wait_for_timeout(300)
    for f in every:
        big, buy, _, over = await fm_go({"p": "card", "id": f})
        if not big or buy or over > 1:
            fails.append(f"[{tag}] 수식 {f}: 이용권이 있는데 열리지 않음 {big, buy, over}")
    await pg.evaluate("PRM.pass={active:false,until:null};passRender()")
    await pg.wait_for_timeout(200)
    # 글을 연 채로 이용권이 확인되면 열려 있던 잠긴 창이 그 자리에서 풀린다
    fm_id = await pg.evaluate("(allTheories.find(t=>!t.premium&&t.category!==ADV_CAT&&/\\{\\{toggle/.test(t.content)&&/\\$[^$]*=/.test(t.content))||{}).id||''")
    await pg.evaluate(f"navTo('view-learning',{{level:'detail',theoryId:{json.dumps(fm_id)}}})")
    await pg.wait_for_timeout(200)
    await pg.evaluate("(document.querySelector('#learningContainer .th-fmb')||{click(){}}).click()")
    await pg.wait_for_timeout(300)
    await pg.evaluate("PRM.pass={active:true,until:Date.now()+864e5};passRender()")
    await pg.wait_for_timeout(600)
    if not await pg.evaluate("!!document.querySelector('#fxOv .fm-pb .katex') && !document.querySelector('#fxOv .fm-buy')"):
        fails.append(f"[{tag}] 이론 {fm_id}: 이용권이 확인돼도 잠긴 수식 창이 풀리지 않음")
    await pg.evaluate("history.back()")
    await pg.wait_for_timeout(200)
    await pg.evaluate("PRM.pass={active:true,until:Date.now()+864e5}")
    sheets = 0
    for i in ids:
        await pg.evaluate(f"navTo('view-learning',{{level:'detail',theoryId:{json.dumps(i)}}})")
        await pg.wait_for_timeout(120)
        for k in range(await pg.evaluate("document.querySelectorAll('.th-fmb, .th-fx, .fm-th-btn button').length")):
            await pg.evaluate(f"document.querySelectorAll('.th-fmb, .th-fx, .fm-th-btn button')[{k}].click()")
            await pg.wait_for_timeout(150)
            r = await pg.evaluate("(()=>{const o=document.querySelector('#fxOv .fm-pb');return o?[o.querySelectorAll('.katex').length,o.querySelectorAll('.katex-error').length,/\\$|@@MATH/.test(o.innerText),o.scrollWidth-o.clientWidth]:null})()")
            if not r or not r[0] or r[1] or r[2] or r[3] > 1:
                fails.append(f"[{tag}] 이론 {i}: 수식 창 {k + 1}번째 이상 {r}")
            await pg.evaluate("history.back()")
            await pg.wait_for_timeout(100)
            if await pg.evaluate("!!document.getElementById('fxOv') || learnState.theoryId !== " + json.dumps(i)):
                fails.append(f"[{tag}] 이론 {i}: 뒤로가기로 수식 창만 닫히지 않음")
            sheets += 1
    fails.extend(f"[{tag}] 수식 창: {x}" for x in errs)
    print(f"{tag}: 수식 창 {sheets}개 확인")
    if lang == "en":   # 영어 화면에 번역이 빠져 한국어가 그대로 보이는 글
        miss = await pg.evaluate("[...(window.__i18nMiss||[])]")
        print(f"{tag}: 번역이 없는 글 {len(miss)}개", miss[:15])
    await ctx.close()
    print(f"{tag}: 화면 {len(VIEWS)}개, 폴더 {len(folders)}개, 이론 {len(ids)}편 확인")
    return fails


async def check_forest(browser, base):
    """숲속의 반도체공장: 모든 건물을 돌리다가 3시간 뒤에 다시 들어와도 '시작'이 되는지 본다."""
    ctx = await browser.new_context(viewport={"width": 390, "height": 760}, service_workers="block")
    pg = await ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))

    async def route(r):
        if r.request.url.startswith((base, "data:", "blob:")):
            await r.continue_()
        else:
            await r.abort()
    await pg.route("**/*", route)
    await ctx.add_init_script("""(()=>{const K='semicarve-forest-v1';if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
const b={};for(const k of 'quarry refinery tower workshop wash furnace coat scan dev etch ash imp anneal depo seed plate cmp burn probe repair saw bond mold final'.split(' '))b[k]={lv:3,q:5,out:0,auto:1,haul:1,t:0};
localStorage.setItem(K,JSON.stringify({v:1,lv:20,coin:999,b,br:{lv:1,up:0},last:Date.now()-3*3600*1000,seen:1}));})()""")
    await pg.goto(f"{base}/game/forest/")
    await pg.wait_for_timeout(1500)
    await pg.click("#go")
    await pg.wait_for_timeout(500)
    started = await pg.evaluate("document.getElementById('title').classList.contains('off')")
    await ctx.close()
    fails = [f"[숲속의 반도체공장] {e}" for e in errs]
    if not started:
        fails.append("[숲속의 반도체공장] 저장 기록이 있으면 시작되지 않음")
    print("숲속의 반도체공장: 이어 하기 확인")
    return fails


async def check_dust(browser, base):
    """먼지에 묻힌 팹: 처음 시작, 이어 하기, 구역 바로 가기가 오류 없이 되는지 본다."""
    fails = []
    for tag, seed in [("처음", ""), ("이어 하기", "localStorage.setItem('fabdust.clr','3');localStorage.setItem('fabdust.intro2','1');")]:
        ctx = await browser.new_context(viewport={"width": 390, "height": 760}, service_workers="block")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: fails.append(f"[먼지에 묻힌 팹 {tag}] {str(e)[:200]}"))

        async def route(r):
            if r.request.url.startswith((base, "data:", "blob:")):
                await r.continue_()
            else:
                await r.abort()
        await pg.route("**/*", route)
        await ctx.add_init_script(f"try{{{seed}}}catch(e){{}}")
        await pg.goto(f"{base}/game/dust/?lang=ko")
        await pg.wait_for_function("!document.getElementById('go').disabled", timeout=30000)
        await pg.click("#go")
        await pg.wait_for_timeout(1800)
        if await pg.evaluate("document.getElementById('title').classList.contains('on')"):
            fails.append(f"[먼지에 묻힌 팹 {tag}] 시작되지 않음")
        await ctx.close()
    print("먼지에 묻힌 팹: 시작·이어 하기 확인")
    return fails


async def check_exit(browser, base):
    """미니게임: 뒤로가기를 누르면 종료 확인 창이 뜨고, '계속하기'와 '종료'가 되는지 본다."""
    fails = []
    for name, path in [("공장 부수기", "game/"), ("웨이퍼 세정", "game/wash/"), ("DRAM 속으로", "game/zoom/"), ("숲속의 반도체공장", "game/forest/"), ("Dust of Mind", "game/dust/")]:
        ctx = await browser.new_context(viewport={"width": 390, "height": 760}, service_workers="block")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e, n=name: fails.append(f"[{n}] {str(e)[:200]}"))

        async def route(r):
            if r.request.url.startswith((base, "data:", "blob:")):
                await r.continue_()
            else:
                await r.abort()
        await pg.route("**/*", route)
        await pg.goto(f"{base}/{path}?lang=ko")
        await pg.wait_for_function("!!window.semiExit", timeout=30000)
        await pg.wait_for_timeout(2000)
        url = pg.url
        try:
            await pg.keyboard.press("Shift")   # 사용자가 한 번 조작한 뒤부터 뒤로가기를 받는다
            await pg.evaluate("history.back()")
            await pg.wait_for_selector("#exitDlg", timeout=30000)
            await pg.click("#exitDlg .ex-stay", timeout=30000)
            if pg.url != url or await pg.query_selector("#exitDlg"):
                fails.append(f"[{name}] '계속하기' 뒤에 게임이 그대로가 아님")
            await pg.evaluate("history.back()")
            await pg.click("#exitDlg .ex-go", timeout=30000)
            await pg.wait_for_url(lambda u: "/game/" not in u, timeout=30000)
        except Exception as e:
            fails.append(f"[{name}] 뒤로가기 종료 확인 창: {str(e)[:160]}")
        await ctx.close()
    print("미니게임 5종: 뒤로가기 종료 확인 창")
    return fails


async def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory="."))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"
    fails = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for args in [("ko", 390, False), ("ko", 1280, True), ("en", 390, True)]:
            fails += await check(b, base, *args)
        fails += await check_forest(b, base)
        fails += await check_dust(b, base)
        fails += await check_exit(b, base)
        await b.close()
    srv.shutdown()
    for f in fails:
        print("실패", f)
    print("모두 통과" if not fails else f"실패 {len(fails)}건")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
