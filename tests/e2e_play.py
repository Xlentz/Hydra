# Browser-Test aller Level wie beim echten Spielen: leeres Brett, jedes Teil der Referenzlösung per Antippen
# (Bauteil wählen, Feld antippen, mit „Drehen“ ausrichten), „Fluss testen“
# (umstellen) und erneut testen. Erwartet wird der Sieg-Dialog.
# Aufruf: python3 tests/e2e_play.py [index.html|Standalone.html] [von] [bis]
import json, os, re, sys
from playwright.sync_api import sync_playwright
target = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
URL = 'file://' + os.path.abspath(target)
fails = []; errs = []
def check(name, cond, info=''):
    if not cond:
        print('FAIL ' + name + (' | ' + str(info) if info != '' else '')); fails.append(name)
with sync_playwright() as p:
    b = getattr(p,os.environ.get('BROWSER','chromium')).launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    ctx.add_init_script('window.HYDRA_NO_INTRO=true')
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(URL); pg.wait_for_selector('.home-screen')
    levels = pg.evaluate('HydraLevels.map(l=>({id:l.id,cols:l.cols,solution:l.solution}))')
    lo = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    hi = int(sys.argv[3]) if len(sys.argv) > 3 else levels[-1]['id']
    n = 0
    def rot(i):
        m = re.search(r'(\d+) ?(?:Grad|°)', pg.get_attribute(f'[data-cell="{i}"]', 'aria-label') or '')
        return int(m.group(1)) // 90 if m else None
    for lv in levels:
        if lv['id'] < lo or lv['id'] > hi: continue
        n += 1
        save = {'version': 2, 'xp': 0, 'levels': {}, 'settings': {'reducedMotion': True, 'sound': False, 'autoConnect': True, 'unlockAll': True}}
        pg.evaluate(f"localStorage.setItem('hydra-logic-v2-save', JSON.stringify({json.dumps(save)}))")
        pg.goto(URL + f"?level={lv['id']}"); pg.wait_for_selector('.game-screen')
        for s in lv['solution']:
            i = s['y'] * lv['cols'] + s['x']
            pg.click(f"[data-piece=\"{s['type']}\"]"); pg.click(f'[data-cell="{i}"]')
            for _ in range(4):
                if rot(i) == s['rotation']: break
                pg.click('#rotateBtn')
            check(f"Level {lv['id']}: Teil {s['type']} an Feld {i} ausgerichtet", rot(i) == s['rotation'], rot(i))
        # V2.64.0: Ein zuletzt gesetzter Bogen kann sich beim nächsten Teil mitdrehen („Auto“) – vor dem Test nachsehen
        for s in lv['solution']:
            i = s['y'] * lv['cols'] + s['x']
            for _ in range(4):
                if rot(i) == s['rotation']: break
                pg.click(f'[data-cell="{i}"]')
        pg.click('#testBtn')
        try:
            pg.wait_for_selector('#modalBackdrop.show', timeout=3000); title = pg.inner_text('#modalTitle')
        except Exception:
            title = pg.inner_text('#gameFeedback')[:120]
        check(f"Level {lv['id']}: per Antippen gelöst", 'MISSION' in title or 'KAMPAGNE' in title, title)
    check('Keine Laufzeitfehler', not errs, errs[:3])
    b.close()
print(f"{'ALLE' if not fails else len(fails)} SPIEL-CHECKS {'BESTANDEN' if not fails else 'FEHLGESCHLAGEN'} ({n} Level)")
sys.exit(1 if fails else 0)
