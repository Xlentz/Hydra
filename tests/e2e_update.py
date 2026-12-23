# Prüft automatische Updates der installierten App (PWA) über einen lokalen Webserver mit Service Worker.
# Aufruf: python3 tests/e2e_update.py   (benötigt Playwright mit Chromium und Node.js)
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def check(name, cond, info=''):
    print(('PASS ' if cond else 'FAIL ') + name + (f' | {info}' if info != '' else ''))
    if not cond: fails.append(name)

work = tempfile.mkdtemp(prefix='hydra-update-')
site = os.path.join(work, 'site')
shutil.copytree(ROOT, site, ignore=shutil.ignore_patterns('.git', 'tests', 'docs', '__pycache__', '*.zip'))

def rebuild(marker):
    # Simuliert eine neue Veröffentlichung: sichtbare Änderung im CSS, dann Build (neue Build-Kennung).
    with open(os.path.join(site, 'styles.css'), 'a', encoding='utf8') as f: f.write(f'\n/* Veröffentlichung {marker} */\n')
    subprocess.run(['node', 'tools/build.cjs'], cwd=site, check=True, capture_output=True)
    return json.load(open(os.path.join(site, 'version.json')))['build']

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_address[1]}/index.html'

with sync_playwright() as p:
    b = getattr(p,os.environ.get('BROWSER','chromium')).launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    ctx.add_init_script('window.HYDRA_NO_INTRO=true')
    pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_selector('.home-screen')
    pg.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    pg.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:500,levels:{'1':{completed:true,stars:3,bestPieces:3,board:[]}},settings:{reducedMotion:true,sound:false,autoConnect:true,unlockAll:true}}));localStorage.setItem('hydra-logic-story-proto',JSON.stringify({done:{S1:3,S2:2}}))")
    pg.reload(); pg.wait_for_selector('.home-screen')
    check('Service Worker steuert die Seite', pg.evaluate('!!navigator.serviceWorker.controller'))
    b0 = pg.evaluate('HydraBuild.build')
    pg.wait_for_timeout(5000)  # Startprüfung abwarten; danach gilt die 3-Sekunden-Sperre

    # 1) Neue Version veröffentlicht, App kehrt in den Vordergrund zurück -> lädt selbst neu
    b1 = rebuild('1')
    with pg.expect_navigation(timeout=15000):
        pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    pg.wait_for_selector('.home-screen')
    check('Rückkehr in die App lädt die neue Version', pg.evaluate('HydraBuild.build') == b1, f'{b0} -> {pg.evaluate("HydraBuild.build")}, erwartet {b1}')
    css_new = pg.evaluate("fetch('styles.css',{cache:'no-store'}).then(r=>r.text())")
    check('Neue Dateien sind aktiv (CSS-Markierung 1)', 'Veröffentlichung 1' in pg.evaluate("[...document.styleSheets].map(s=>{try{return [...s.cssRules].length}catch(e){return 0}}).join(',')") or 'Veröffentlichung 1' in css_new)
    pg.wait_for_timeout(600)
    check('Hinweis „Aktualisiert“ erscheint', 'Aktualisiert' in pg.inner_text('#toast'))
    check('Spielstand bleibt erhalten', json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))['levels']['1']['completed'])
    sv0 = json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))
    check('Story-Fortschritt (übernommen aus dem Prototyp) bleibt nach dem Update erhalten', sv0.get('story', {}).get('done') == {'S1': 3, 'S2': 2} and sv0['xp'] == 700, (sv0.get('story'), sv0['xp']))

    # 2) Update während einer Mission: kein Abbruch, Laden erst beim Verlassen
    pg.evaluate("document.querySelector('[data-nav=levels]').click()"); pg.wait_for_selector('details.level-group')
    pg.click('[data-level="2"]'); pg.wait_for_selector('.board')
    pg.click('[data-piece="straight"]'); pg.click('[data-cell="6"]')
    b2 = rebuild("2"); pg.wait_for_timeout(4000)
    pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(1500)
    check('Mission wird nicht unterbrochen', pg.query_selector('.board') is not None and pg.evaluate('HydraBuild.build') == b1)
    check('Hinweis „Update verfügbar“ in der Mission', 'Update verfügbar' in pg.inner_text('#toast'))
    with pg.expect_navigation(timeout=15000):
        pg.click('#exitGame')
    pg.wait_for_selector('.home-screen')
    check('Beim Verlassen der Mission wird die neue Version geladen', pg.evaluate('HydraBuild.build') == b2, f"{pg.evaluate('HydraBuild.build')} / erwartet {b2}")
    sv = json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))
    # V2.15.1: Bretter werden nicht gespeichert – die begonnene Mission ist verworfen, gelöste Level bleiben
    check('Begonnene Mission wird beim Verlassen verworfen, Abschluss bleibt', 'board' not in sv['levels'].get('2', {}) and sv['levels'].get('1', {}).get('completed') is True, sv['levels'])

    # 3) Offline: die zuletzt geladene Version startet aus dem Offline-Speicher
    pg.wait_for_timeout(800)
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_selector('.home-screen', timeout=10000)
    pg.wait_for_timeout(1500)
    check('Offline-Start mit der aktuellen Version', pg.evaluate('HydraBuild.build') == b2, f"{pg.evaluate('HydraBuild.build')} / erwartet {b2}")
    ctx.set_offline(False)

    # 4) Keine Endlosschleife, wenn keine neue Version vorliegt
    pg.wait_for_timeout(4000)
    pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(1500)
    check('Ohne neue Version kein Neuladen', pg.evaluate('HydraBuild.build') == b2 and pg.query_selector('.home-screen') is not None)
    # 5) V2.7.5: Direktaufruf ?level=N über den Webserver; der Parameter verschwindet aus der Adresse
    pg.goto(URL + '?level=1'); pg.wait_for_selector('.game-screen')
    check('?level=1 öffnet Mission und entfernt den Parameter', pg.evaluate('location.search') == '', pg.evaluate('location.href'))
    pg.goto(URL + '?v=abc'); pg.wait_for_selector('.home-screen')
    check('Versionsmarke ?v= wird aus der Adresse entfernt', pg.evaluate('location.search') == '', pg.evaluate('location.href'))
    check('Keine Laufzeitfehler', not errs, errs)
    b.close()
server.shutdown(); shutil.rmtree(work, ignore_errors=True)
print('FEHLER: ' + ', '.join(fails) if fails else 'ALLE UPDATE-CHECKS BESTANDEN')
sys.exit(1 if fails else 0)
