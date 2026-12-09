# Browser-Test aller Level: Referenzlösung als gespeichertes Brett einspielen, Mission per ?level=N öffnen,
# „Fluss testen“ (bei Weichen-Leveln beide Stellungen) und Sieg prüfen. Außerdem: kein Scrollen bei 390 x 844.
# Aufruf: python3 tests/e2e_levels.py [index.html|Standalone.html] [von] [bis]
import json, os, sys
from playwright.sync_api import sync_playwright
target = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
URL = 'file://' + os.path.abspath(target)
fails = []; errs = []
def check(name, cond, info=''):
    if not cond:
        print('FAIL ' + name + (' | ' + str(info) if info != '' else '')); fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(URL); pg.wait_for_selector('.home-screen')
    levels = pg.evaluate('HydraLevels.map(l=>({id:l.id,cols:l.cols,sw:!!l.switchChallenge,bv:l.boardVersion||null,solution:l.solution}))')
    lo = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    hi = int(sys.argv[3]) if len(sys.argv) > 3 else levels[-1]['id']
    n = 0
    for lv in levels:
        if lv['id'] < lo or lv['id'] > hi: continue
        n += 1
        board = [{'index': s['y'] * lv['cols'] + s['x'], 'type': s['type'], 'rotation': s['rotation'], **({'branch': 0} if s['type'] == 'switch' else {})} for s in lv['solution']]
        entry = {'completed': False, 'stars': 0, 'bestPieces': None, 'board': board}
        if lv['bv']: entry['boardVersion'] = lv['bv']
        save = {'version': 2, 'xp': 0, 'levels': {str(lv['id']): entry}, 'settings': {'reducedMotion': True, 'sound': False, 'autoConnect': True, 'unlockAll': True}}
        pg.evaluate(f"localStorage.setItem('hydra-logic-v2-save', JSON.stringify({json.dumps(save)}))")
        pg.goto(URL + f"?level={lv['id']}"); pg.wait_for_selector('.game-screen')
        h = pg.evaluate('document.documentElement.scrollHeight')
        check(f"Level {lv['id']}: kein Scrollen", h <= 844, h)
        pg.click('#testBtn')
        if lv['sw']:
            sw = next(s for s in lv['solution'] if s['type'] == 'switch')
            pg.click(f"[data-cell=\"{sw['y'] * lv['cols'] + sw['x']}\"]")
            pg.click('#testBtn')
        try:
            pg.wait_for_selector('#modalBackdrop.show', timeout=3000); title = pg.inner_text('#modalTitle')
        except Exception:
            title = pg.inner_text('#gameFeedback')[:120]
        check(f"Level {lv['id']}: Referenzlösung per Oberfläche gelöst", 'MISSION' in title or 'KAMPAGNE' in title, title)
    check('Keine Laufzeitfehler', not errs, errs[:3])
    b.close()
print(f"{'ALLE' if not fails else len(fails)} LEVEL-CHECKS {'BESTANDEN' if not fails else 'FEHLGESCHLAGEN'} ({n} Level)")
sys.exit(1 if fails else 0)
