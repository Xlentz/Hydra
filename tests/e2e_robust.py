# Robustheit (seit V2.63.0, Audit Etappe 1): Fehlbedienung, beschädigte Spielstände, zwei Fenster, hängendes Netz.
# Jede Prüfung gehört zu einem behobenen Fund und schlägt ohne die Korrektur fehl (docs/AUDIT-V2.62.md).
# Aufruf: python3 tests/e2e_robust.py   (benötigt Playwright mit Chromium und Node.js)
import functools, http.server, json, os, subprocess, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.environ.get('APP') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = 'hydra-logic-v2-save'
fails = []
def check(name, cond, info=''):
    print(('PASS ' if cond else 'FAIL ') + name + (f' | {info}' if info != '' else ''), flush=True)
    if not cond: fails.append(name)

# Lösungen aus dem Löser: erste Story-Mission, erstes Kapitel-Ende, Finale Akt I, erste Mission mit drei Phasen
NODE = r"""
global.window=global;require('./src/engine.js');require('./src/levels.js');const {solve,toPlacements}=require('./tools/layersolve.cjs');
const arr=pm=>[...pm].map(([k,p])=>p.type==='shaft'?[k,'portal',p.rotation||0,p.link]:[k,p.type,p.rotation||0]);
const sol=(m,p)=>{const ph=m.phases,ids=ph?ph.slice(0,p+1).flatMap(q=>q.ids):m.sources.map(s=>s.id),f=a=>a.filter(o=>ids.includes(o.id));
 const L={...m,sources:f(m.sources),targets:f(m.targets),inventory:{straight:0,elbow:0,shaft:0,splitter:0,cross:0,...(ph?ph[p].inventory:m.inventory)}};return arr(toPlacements(L,solve(L,1).sols[0],HydraEngine.portsFor))};
const all=HydraStory.flatMap((c,ci)=>c.missions.map((m,mi)=>({m,ci,mi}))),before=id=>{const d={};for(const x of all){if(x.m.id===id)break;d[x.m.id]=1}return d};
const pick=(x,ps=[0])=>({id:x.m.id,sel:x.ci+':'+x.mi,act:HydraStory[x.ci].act||1,done:before(x.m.id),sol:ps.map(p=>sol(x.m,p))});
const c0=HydraStory[0].missions,three=all.find(x=>x.m.phases&&x.m.phases.length===3&&x.m.layers===1),fl=all.find(x=>x.m.fault);
// Störfall: ungenutzte alte Teile bleiben liegen, denn auch Entfernen zählt als Eingriff
const F=pick(fl),old=new Map(fl.m.prebuilt.map(p=>[(p.z*fl.m.rows+p.y)*fl.m.cols+p.x,[p.type,p.rotation]]));for(const [k,t,r] of F.sol[0])old.set(k,[t,r]);F.sol[0]=[...old].map(([k,a])=>[k,...a]);
console.log(JSON.stringify({first:pick(all[0]),chap:pick(all[c0.length-1]),dec:pick(all.find(x=>x.m.decision)),three:pick(three,[0,1,2]),fault:F}));
"""
D = json.loads(subprocess.run(['node', '-e', NODE], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
URL = 'file://' + os.path.join(ROOT, 'index.html')

mode = {'net': 'ok'}
class Site(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if mode['net'] == 'stall': stop.wait(40); return
        if mode['net'] == 'error': self.send_error(503); return
        super().do_GET()
stop = threading.Event()

with sync_playwright() as p:
    b = getattr(p,os.environ.get('BROWSER','chromium')).launch(); errs = []
    def save(story=None, **o):
        return {'version': 2, 'xp': 0, 'levels': {}, 'settings': {'reducedMotion': False, 'sound': False, 'autoConnect': True, 'unlockAll': True},
                'story': {'done': {}, 'hint': {'layers': 1, 'radio': 1}, 'choices': {'hl7': 'restart'}, **(story or {})}, **o}
    def app(sv, ctx=None):
        ctx = ctx or b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        raw = sv if isinstance(sv, str) else json.dumps(sv)
        pg.add_init_script(f"window.HYDRA_NO_INTRO=true;if(!sessionStorage.getItem('t')){{sessionStorage.setItem('t','1');localStorage.setItem('{KEY}',{json.dumps(raw)})}}")
        pg.goto(URL); return pg
    J = lambda pg, s: pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('fehlt: '+s);e.dispatchEvent(new MouseEvent('click',{bubbles:true}))}", s)
    get = lambda pg: json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')"))
    title = lambda pg: pg.inner_text('#modalTitle') if pg.query_selector('#modalBackdrop.show') else None
    def mission(pg, m):
        J(pg, '[data-nav=story]'); J(pg, f'[data-act="{m["act"]}"]'); J(pg, f'[data-story="{m["sel"]}"]'); J(pg, '[data-modal-close]')
    def board(m, k=0, **o): return save({'done': m['done'], 'boards': {m['id']: m['sol'][k]}, **o})
    def level1(pg):
        J(pg, '[data-nav=levels]'); J(pg, '[data-level="1"]'); J(pg, '[data-piece=straight]')
        for i in (11, 12, 13): J(pg, f'[data-cell="{i}"]')
        J(pg, '#testBtn')

    def run(f):  # ein Abbruch zählt als Fehler, die übrigen Prüfungen laufen weiter
        try: f()
        except Exception as e: check(f'{f.__name__}: Ablauf abgebrochen', False, str(e).split('\n')[0][:160])

    # Sieg und Wartezeit bis zum Abschluss
    def t1():
        m = D['first']; pg = app(board(m)); mission(pg, m); J(pg, '#testBtn'); pg.wait_for_timeout(300); J(pg, '#exitGame'); pg.wait_for_timeout(150)
        check('Story: „Zurück“ gleich nach dem grünen Test verliert den Sieg nicht', get(pg)['story']['done'].get(m['id']) == 1 and title(pg) == 'MISSION ERFÜLLT', get(pg)['story'].get('done'))
    run(t1)
    def t2():
        pg = app(save()); level1(pg); J(pg, '#exitGame'); t1 = title(pg); pg.keyboard.press('Escape'); J(pg, '#exitGame'); J(pg, '[data-level="7"]'); pg.wait_for_timeout(800)
        check('Einsätze: Abschluss erscheint sofort und nicht auf der nächsten Mission', t1 == 'MISSION ERFÜLLT' and title(pg) is None, (t1, title(pg)))
    run(t2)
    def t3():
        m = D['three']; pg = app(board(m)); mission(pg, m); J(pg, '#testBtn'); pg.wait_for_timeout(200); J(pg, '#board .ly-plane') if pg.query_selector('#board .ly-plane') else None
        J(pg, '[data-piece=erase]'); J(pg, f'[data-cell="{m["sol"][0][0][0]}"]'); pg.wait_for_timeout(2000)
        check('Nachwachsen: Umbau in der Wartezeit löst keinen Phasenwechsel aus', title(pg) is None and 'phases' not in get(pg)['story'], title(pg))
    run(t3)
    def t4():
        m = D['three']; pg = app(save({'done': m['done'], 'phases': {m['id']: {'p': 2, 'start': m['sol'][1], 'r': [0, 8]}}, 'boards': {m['id']: m['sol'][2]}})); mission(pg, m)
        J(pg, '#testBtn'); pg.wait_for_timeout(1900); x1 = pg.inner_text('#modalExtra'); pg.keyboard.press('Escape'); J(pg, '#testBtn'); pg.wait_for_timeout(1900); x2 = pg.inner_text('#modalExtra')
        check('Drei Phasen: erneuter Test nach dem Sieg zeigt dieselben Eingriffe', 'Phase 2: 8' in x1 and 'Phase 2: 8' in x2 and 'undefined' not in x2, x2[:90])
    run(t4)

    # Tippen neben den Dialog
    def t5():
        m = D['chap']; pg = app(board(m)); mission(pg, m); J(pg, '#testBtn'); pg.wait_for_timeout(1900); J(pg, '#modalBackdrop'); pg.wait_for_timeout(100); t1 = title(pg)
        J(pg, '#modalBackdrop'); pg.wait_for_timeout(100)
        check('Kapitel-Ende: Tippen neben den Dialog überspringt die Feier nicht', t1 == 'KAPITEL 1 ABGESCHLOSSEN' and pg.evaluate('document.body.dataset.view') == 'story' and title(pg) is None, t1)
    run(t5)
    def t6():
        m = D['dec']; pg = app(save({'done': m['done'], 'boards': {m['id']: m['sol'][0]}, 'choices': {}})); mission(pg, m); J(pg, '#testBtn'); pg.wait_for_timeout(1900); J(pg, '#modalBackdrop')
        opts = len(pg.query_selector_all('[data-choice]')); J(pg, '#modalBackdrop'); pg.wait_for_timeout(100); t1 = title(pg)
        check('Finale Akt I: Tippen daneben führt weiter zu Entscheidung und Feier', opts == 2 and t1 == 'AKT I ABGESCHLOSSEN', (opts, t1))
    run(t6)

    # Doppeltipp auf den Hinweis-Kauf
    def t7():
        m = D['first']; pg = app(save()); mission(pg, m); J(pg, '#hintBtn'); J(pg, '#nextHint'); J(pg, '#nextHint'); a = get(pg)['story'].get('hints')
        pg.wait_for_timeout(600); J(pg, '#nextHint'); c = get(pg)['story'].get('hints')
        check('Doppeltipp kauft genau einen Hinweis, der nächste geht danach', a == {m['id']: 2} and c == {m['id']: 3}, (a, c))
    run(t7)

    # Sterne-Regel der Einsätze: 3 Fehlversuche sind frei, der vierte kostet einen Stern
    def t_sterne():
        r = {}
        for n in (3, 4):
            pg = app(save()); J(pg, '[data-nav=levels]'); J(pg, '[data-level="1"]')
            for _ in range(n): J(pg, '#testBtn')
            J(pg, '[data-piece=straight]')
            for i in (11, 12, 13): J(pg, f'[data-cell="{i}"]')
            J(pg, '#testBtn'); r[n] = get(pg)['levels']['1']['stars']
        check('Sterne: 3 Fehlversuche frei, der vierte kostet einen Stern', r == {3: 3, 4: 2}, r)
    run(t_sterne)

    # Rückgängig und Neustart werden gleich gespeichert, Texte beim Störfall
    def t8():
        m = D['first']; pg = app(save()); mission(pg, m); free = pg.eval_on_selector_all('#board [data-cell]', "e=>e.filter(b=>b.getAttribute('aria-label').startsWith('Freies')).map(b=>b.dataset.cell).slice(0,2)")
        for c in free: J(pg, f'[data-cell="{c}"]')
        # Gesetzte Teile speichert die App über setTimeout(0): darauf warten statt fest 30 ms (V2.68.0, WebKit-Lauf auf GitHub war langsamer)
        try: pg.wait_for_function("([k,id])=>(((JSON.parse(localStorage.getItem(k)||'{}').story||{}).boards||{})[id]||[]).length===2", arg=[KEY, m['id']], timeout=3000)
        except Exception: pass  # dann meldet die Prüfung unten den Stand
        n0 = len(get(pg)['story']['boards'][m['id']]); J(pg, '#undoBtn'); n1 = len(get(pg)['story']['boards'][m['id']]); J(pg, '#resetBtn'); J(pg, '#confirmYes')
        check('Rückgängig und Neustart sind sofort gespeichert', (n0, n1) == (2, 1) and 'boards' not in get(pg)['story'], (n0, n1, get(pg)['story'].get('boards')))
    run(t8)
    def t9():
        pg = app(save()); J(pg, '[data-nav=levels]'); J(pg, '[data-level="1"]'); J(pg, '#autoConnectBtn'); check('„Auto“ behält seine Schreibweise', pg.inner_text('#autoConnectBtn') == 'Auto aus', pg.inner_text('#autoConnectBtn'))
    run(t9)
    def t10():
        m = D['fault']; pg = app(save({'done': m['done']})); mission(pg, m); J(pg, '#resetBtn'); t1 = pg.inner_text('#modalBody'); J(pg, '#confirmYes')
        check('Störfall: Neustart spricht vom alten Netz', 'alte Netz' in t1 and 'Altes Netz' in pg.inner_text('#gameFeedback'), t1)
    run(t10)

    # Eingriffsziel: genau erreicht = Funkspruch (done 2), um einen Eingriff verfehlt = nur bestanden (done 1)
    def t_ziel():
        m = D['fault']; r = {}
        for less in (0, 1):
            pg = app(board(m)); pg.evaluate("([id,n])=>{for(const c of HydraStory)for(const q of c.missions)if(q.id===id)q.fault.minChanges-=n}", [m['id'], less])
            mission(pg, m); J(pg, '#testBtn'); pg.wait_for_timeout(1900); r[less] = get(pg)['story']['done'].get(m['id'])
        check('Störfall: Eingriffsziel gilt genau, ein Eingriff mehr verfehlt es', r == {0: 2, 1: 1}, r)
    run(t_ziel)

    # Beschädigte Spielstände
    def t11():
        bad = {'levels null': {'version': 2, 'xp': 50, 'levels': None, 'settings': None}, 'xp null': {'version': 2, 'xp': None, 'levels': {}}, 'Sterne −1': {'version': 2, 'xp': 5, 'levels': {'1': {'completed': True, 'stars': -1}}},
               'falsche Typen': {'version': 2, 'xp': '<img src=x>', 'levels': [1], 'settings': {'sound': 'x'}, 'story': {'done': [], 'boards': 7, 'phases': 3}}}
        n = len(errs); r = {}
        for k, v in bad.items():
            pg = app(v); ok = True
            for view in ('levels', 'profile', 'story', 'settings'):
                if not pg.query_selector(f'[data-nav={view}]'): ok = False; break
                J(pg, f'[data-nav={view}]'); ok = ok and pg.query_selector('.ps') is not None; J(pg, '[data-nav=home]')
            r[k] = ok
        check('Beschädigte Spielstände: App startet, alle Ansichten öffnen', all(r.values()) and len(errs) == n, (r, errs[n:]))
    run(t11)
    def t12():
        pg = app('{"version":2,"xp":500,"lev'); pg.wait_for_timeout(600); J(pg, '[data-nav=settings]'); pg.check('#sound')
        check('Nicht lesbarer Spielstand: Kopie bleibt erhalten, Meldung erscheint', pg.evaluate(f"localStorage.getItem('{KEY}-defekt')") == '{"version":2,"xp":500,"lev' and 'nicht lesbar' in pg.inner_text('#toast'), pg.inner_text('#toast'))
    run(t12)
    def t13():
        pg = app(save()); J(pg, '[data-nav=settings]')
        pg.set_input_files('#importSave', {'name': 'a.json', 'mimeType': 'application/json', 'buffer': b'kaputt'}); pg.wait_for_timeout(200)
        v0 = pg.evaluate("document.querySelector('#importSave').value")
        pg.set_input_files('#importSave', {'name': 'a.json', 'mimeType': 'application/json', 'buffer': json.dumps({'version': 2, 'xp': 7, 'levels': {}, 'settings': {'sound': '<b>', 'fremd': 1}}).encode()}); pg.wait_for_timeout(200)
        s = get(pg); check('Import: nach einem Fehler dieselbe Datei erneut wählbar, nur bekannte Einstellungen', v0 == '' and s['xp'] == 7 and s['settings'] == {'reducedMotion': False, 'sound': False, 'autoConnect': True, 'unlockAll': False}, (v0, s['xp'], s['settings']))
    run(t13)

    # Zwei Fenster
    def t14():
        pg = app(save()); pg2 = pg.context.new_page(); pg2.goto(URL); level1(pg); pg2.wait_for_timeout(300); J(pg2, '[data-nav=settings]'); pg2.check('#sound'); s = get(pg)
        check('Zwei Fenster: Fortschritt des einen überlebt das Speichern des anderen', s['levels'].get('1', {}).get('completed') is True and s['settings']['sound'] is True, s['levels'])
    run(t14)

    # Meldungen höchstens zwei Zeilen (sonst abgeschnitten). Gemessen mit einer breiten Schrift als Reserve, denn die Schrift hängt vom Gerät ab.
    def t15():
        import re
        src = open(os.path.join(ROOT, 'src/engine.js'), encoding='utf8').read()
        rs = {t for _, t in re.findall(r'(?:reason:|fail\(|return )(["`])((?:(?!\1).){15,}?)\1', src) if ' ' in t and '${[' not in t and 'Ungültige' not in t}
        rs = [re.sub(r'\$\{[^}]*\}', 'B', t) for t in rs] + ['Nicht alle Senken von A versorgt – 2 fehlen.', 'Nicht alle Senken von A versorgt – offen: Ost, Nord.']
        pg = app(save()); J(pg, '[data-nav=levels]'); J(pg, '[data-level="1"]')
        long = pg.evaluate("""a=>a.filter(t=>{const e=document.querySelector('#gameFeedback');e.style.fontFamily='"DejaVu Sans",Inter,sans-serif';e.innerHTML='<b>Kein gültiger Durchfluss.</b> <span></span>';e.lastChild.textContent='Etage 2: '+t;return Math.round((e.scrollHeight-parseFloat(getComputedStyle(e).paddingTop)*2)/parseFloat(getComputedStyle(e).lineHeight))>2})""", rs)
        check('Fehlermeldungen passen in zwei Zeilen', len(rs) > 15 and not long, (len(rs), long))
    run(t15)
    check('Keine Laufzeitfehler', not errs, errs)

    # Hängendes Netz: Start aus dem Offline-Cache
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Site, directory=ROOT)); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start(); W = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); pg.goto(W); pg.evaluate('navigator.serviceWorker.ready.then(()=>true)'); pg.wait_for_timeout(800); pg.reload(); pg.wait_for_selector('.home-screen'); pg.wait_for_timeout(800)
    for md, name in (('error', 'Server antwortet mit Fehler 503'), ('stall', 'Netz hängt')):
        mode['net'] = md
        try: pg.goto(W, wait_until='commit', timeout=12000); pg.wait_for_selector('.home-screen', timeout=8000); ok = True
        except Exception as e: ok = str(e)[:120]
        check(f'{name}: App startet aus dem Offline-Cache', ok is True, ok if ok is not True else '')
        if ok is not True: break
    stop.set(); b.close()
print('FEHLER: ' + ', '.join(fails) if fails else 'ALLE ROBUSTHEITS-CHECKS BESTANDEN')
sys.stdout.flush(); os._exit(1 if fails else 0)
