# Optionaler Browser-Test (benötigt: pip install playwright && playwright install chromium)
# Aufruf: python3 tests/e2e_ui.py [index.html|Hydra-Logic_V2.39.1_Standalone.html]
import json,os,sys
from playwright.sync_api import sync_playwright
target=sys.argv[1] if len(sys.argv)>1 else 'index.html'
URL='file://'+os.path.abspath(target)
fails=[];errs=[]
def check(name,cond,info=''):
    print(('PASS ' if cond else 'FAIL ')+name+(' | '+str(info) if info!='' else ''))
    if not cond:fails.append(name)
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,accept_downloads=True);ctx.add_init_script('window.HYDRA_NO_INTRO=true');pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None)
    pg.goto(URL);pg.wait_for_selector('.home-screen')
    pg.evaluate("document.querySelector('[data-nav=levels]').click()");pg.wait_for_selector('.level-list')
    locked=pg.eval_on_selector_all('.level-card:disabled','e=>e.length')
    NL=pg.evaluate('HydraLevels.length')
    check('Frischer Spielstand: nur Level 1 spielbar',locked==NL-1,locked)
    pg.evaluate("document.querySelector('[data-nav=home]').click()");pg.click('[data-nav=settings]');pg.check('#unlockAll')
    pg.evaluate("document.querySelector('[data-nav=home]').click()");pg.evaluate("document.querySelector('[data-nav=levels]').click()")
    check('Einstellung schaltet alle Missionen frei',pg.eval_on_selector_all('.level-card:disabled','e=>e.length')==0)
    pg.evaluate("document.querySelector('[data-nav=home]').click()")
    def open_level(n):
        pg.evaluate("document.querySelector('[data-nav=levels]')?.click()");pg.wait_for_selector('.level-list');pg.evaluate(f"(()=>{{const d=document.querySelector('[data-level=\"{n}\"]')?.closest('details');if(d)d.open=true}})()");pg.click(f'[data-level="{n}"]');pg.wait_for_selector('.game-screen')
    def fresh(n):
        open_level(n)
        pg.click('#resetBtn')
        if pg.is_visible('#modalBackdrop.show'):pg.click('#confirmYes')
    def piece(t):pg.click(f'[data-piece="{t}"]')
    def cell(i):pg.click(f'[data-cell="{i}"]')
    def modal():
        try:pg.wait_for_selector('#modalBackdrop.show',timeout=2500);return pg.inner_text('#modalTitle')+' | '+pg.inner_text('#modalBody')
        except Exception:return None
    def close():
        if pg.is_visible('#modalBackdrop.show'):pg.click('#modalBackdrop [data-modal-close]')
    # L1: Sieg, 3 Sterne ohne Hinweis
    open_level(1);piece('straight')
    for i in (11,12,13):cell(i)
    pg.click('#testBtn');m=modal();check('L1 Sieg mit 3 Sternen',m and '3 von 3 Sternen' in m,m);close();pg.click('#exitGame')
    # L1 mit Hinweis: 2 Sterne
    fresh(1);pg.click('#hintBtn');check('Hinweis-Dialog nennt Sternewertung','Sternewertung' in pg.inner_text('#modalExtra'));close()
    piece('straight')
    for i in (11,12,13):cell(i)
    pg.click('#testBtn');m=modal();check('L1 mit Hinweis = 2 Sterne',m and '2 von 3 Sternen' in m,m);close();pg.click('#exitGame')
    # A1: L10 ohne Splitter
    fresh(10);piece('straight')
    for i in (22,23,24,25,26):cell(i)
    pg.click('#testBtn');m=modal();fb=pg.inner_text('#gameFeedback')
    check('L10 ohne Splitter kein Sieg',m is None and 'Nicht alle Senken' in fb,fb);close();pg.click('#exitGame')
    # L10 vollständig lösen (Splitter-Ausrichtung automatisch)
    fresh(10);piece('straight')
    for i in (22,):cell(i)
    piece('splitter');cell(23)
    piece('straight')
    for i in (24,25,26,16,9):cell(i)  # Ost: (4,3),(5,3),(6,3)? Senke liegt bei (6,3)
    pg.click('#testBtn');m=modal();fb=pg.inner_text('#gameFeedback');print('   (L10 Selbstbau)',m or fb);close();pg.click('#exitGame')
    # V2.11.1: Splitter zeigt Eingang und beide Ausgänge als Pfeile (V2.21.0: ohne Abblendung, die Weiche ist entfernt)
    fresh(10);piece('splitter');cell(23)
    ops=pg.eval_on_selector(f'[data-cell="23"] .fork-arrows','g=>[...g.children].map(p=>p.getAttribute("opacity"))')
    check('Splitter: 3 Pfeile, beide Ausgänge hell',len(ops)==3 and all(o in (None,'1') for o in ops),ops);pg.click('#exitGame')
    # V2.19.0: Weiche durch Splitter ersetzt – kein Level bietet sie mehr an (früheres Weichenlevel 31 geprüft)
    fresh(31);check('Weiche nicht mehr in der Bauteilleiste (Level 31: Splitter)',not pg.is_visible('[data-piece="switch"]') and pg.is_visible('[data-piece="splitter"]'));pg.click('#exitGame')
    # Referenzlösungen über die Oberfläche nachbauen (Level 17 und 19 neu gestaltet)
    import re
    def play_solution(n):
        fresh(n);lv=pg.evaluate(f"HydraLevels.find(l=>l.id=={n})");cols=lv['cols']
        for p in lv['solution']:
            i=p['y']*cols+p['x'];piece(p['type']);cell(i)
            if p['type'] in('straight','elbow','splitter'):
                for _ in range(4):
                    m=re.search(r'(\d+) ?(?:Grad|°)',pg.get_attribute(f'[data-cell="{i}"]','aria-label') or '')
                    if m and int(m.group(1))==p['rotation']*90:break
                    cell(i)
        pg.click('#testBtn');m=modal();close();pg.click('#exitGame');return m
    m=play_solution(20)
    check('Level 20: Referenz mit Splitter (V2.19.0) per UI gelöst',bool(m) and 'MISSION' in m,(m or 'kein Sieg')[:90])
    for n in (17,18,19,21,22,23,24,25):
        m=play_solution(n);check(f'Level {n}: Referenzlösung per UI gelöst',bool(m) and 'MISSION' in m,(m or 'kein Sieg')[:90])
    # Level 17/19 sind nicht mehr trivial: gerade Randroute bzw. Portale ohne Bögen scheitern
    fresh(17);piece('straight')
    for i in range(2,8):cell(i)
    pg.click('#testBtn');check('Level 17: alte Randroute scheitert',modal() is None);close();pg.click('#exitGame')
    # B2: L8 ohne Splitter (seit V2.19.0 statt Weiche) scheitert mit Meldung
    fresh(8);piece('straight');cell(13);pg.click('#testBtn');fb=pg.inner_text('#gameFeedback');check('L8 ohne Splitter: kein Sieg, Meldung erscheint',modal() is None and len(fb)>10,fb);close();pg.click('#exitGame')
    # B1: Splitter mit vorgedrehter Auswahl richtet den Eingang zum Nachbarn aus
    fresh(8);piece('straight');cell(13);piece('splitter');pg.click('#rotateBtn');pg.click('#rotateBtn');cell(14)
    check('Splitter richtet Eingang nach Westen aus (0°)',pg.inner_text('#rotationLabel').startswith('0'),pg.inner_text('#rotationLabel'));pg.click('#exitGame')
    # B3: Portale
    pg.evaluate("HydraLevels.find(l=>l.id===18).inventory.portal=4")  # Testaufbau: mehr Portale als im Level
    fresh(18);piece('portal');cell(1);cell(5);piece('portal');cell(9);
    labs=[pg.eval_on_selector(f'[data-cell="{i}"] text','e=>e.textContent') for i in (1,5,9)]
    check('Portalbeschriftung 2,2,3 (Paar 1 ist fest)',labs==['2','2','3'],labs);pg.click('#exitGame')
    fresh(18);piece('portal')
    for i in (1,9,5,13):cell(i)   # falsche Reihenfolge: Paar 1 = (1,9), Paar 2 = (5,13)
    lab=lambda: [pg.eval_on_selector(f'[data-cell="{i}"] text','e=>e.textContent') for i in (1,5,9,13)]
    check('Falsche Reihenfolge koppelt falsch',lab()==['2','3','2','3'],lab())
    cell(9)
    check('Antippen mit Portal-Werkzeug koppelt um',lab()==['2','2','3','3'],lab())
    fixed=[pg.eval_on_selector(f'[data-cell="{i}"] text','e=>e.textContent') for i in (26,46)]
    check('Festes Paar bleibt beim Umkoppeln unverändert',fixed==['1','1'],fixed);pg.click('#exitGame')
    # V2.22.0: Ventil (Level 237, Einfach 53): festes Feld mit Pfeil, nicht bebaubar, Referenz per UI gelöst
    fresh(237);lv=pg.evaluate("HydraLevels.find(l=>l.id==237)");v=lv['valves'][0];vi=v['y']*lv['cols']+v['x']
    lab=pg.get_attribute(f'[data-cell="{vi}"]','aria-label') or ''
    check('Ventil: Feld zeigt Farbe und Richtung',lab.startswith('Ventil A, Durchfluss nur nach') and pg.is_visible(f'[data-cell="{vi}"] .valve-svg'),lab)
    piece('straight');cell(vi);check('Ventil: Feld lässt sich nicht bebauen','Feld belegt' in pg.inner_text('#gameFeedback') and pg.evaluate("document.querySelectorAll('.board .pipe-svg:not(.valve-svg)').length")==0,pg.inner_text('#gameFeedback'))
    pg.click('#exitGame');m=play_solution(237)
    check('Level 237: Referenz durch das Ventil per UI gelöst',bool(m) and 'MISSION' in m,(m or 'kein Sieg')[:90])
    # A2: Import-Roundtrip
    save={'version':2,'xp':1180,'levels':{'1':{'completed':True,'stars':3,'bestPieces':3,'board':[]},'7':{'completed':True,'stars':3,'bestPieces':6,'board':[],'boardVersion':2},'8':{'completed':True,'stars':3,'bestPieces':5,'board':[],'boardVersion':3,'switchVerifiedBranches':[0,1]},'17':{'completed':True,'stars':3,'bestPieces':12,'board':[{'index':2,'type':'straight','rotation':0}]}},'settings':{'reducedMotion':False,'sound':False,'autoConnect':True,'unlockAll':True}}
    pg.evaluate("s=>localStorage.setItem('hydra-logic-v2-save',s)",json.dumps(save));pg.reload();pg.wait_for_selector('.home-screen')
    pg.click('[data-nav=settings]')
    with pg.expect_download() as d:pg.click('#exportSave')
    d.value.save_as('/tmp/export251.json');pg.set_input_files('#importSave','/tmp/export251.json');pg.wait_for_selector('.profile-hero')
    pg.evaluate("document.querySelector('[data-nav=levels]')?.click()");pg.wait_for_selector('.level-list')
    for n in (7,8,17):
        pg.evaluate(f"(()=>{{const d=document.querySelector('[data-level=\"{n}\"]')?.closest('details');if(d)d.open=true}})()")
        pg.click(f'[data-level="{n}"]');pg.wait_for_selector('.game-screen');pg.click('#exitGame');pg.wait_for_selector('.level-list')
    done=pg.eval_on_selector_all('.level-card.done','e=>e.map(x=>x.dataset.level)')
    sv=json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))
    check('Import/Migration behält gelöste Level 1,7,8,17',sorted(done)==['1','17','7','8'],done);check('XP unverändert',sv['xp']==1180,sv['xp'])
    # V2.15.1: Bretter werden nicht gespeichert – jede Mission beginnt leer, auch nach Verlassen
    check('Gespeicherte Bretter beim Laden/Import entfernt',all('board' not in v and 'switchVerifiedBranches' not in v for v in sv['levels'].values()),sv['levels'])
    placed="document.querySelectorAll('[data-cell]').length?[...document.querySelectorAll('[data-cell]')].filter(c=>/ Grad/.test(c.getAttribute('aria-label')||'')&&!/festes/.test(c.getAttribute('aria-label')||'')).length:-1"
    pg.evaluate("(()=>{const d=document.querySelector('[data-level=\"17\"]')?.closest('details');if(d)d.open=true})()");pg.click('[data-level="17"]');pg.wait_for_selector('.game-screen')
    check('Mission 17 startet mit leerem Brett',pg.evaluate(placed)==0,pg.evaluate(placed))
    free=pg.evaluate("[...document.querySelectorAll('[data-cell]')].find(c=>(c.getAttribute('aria-label')||'').startsWith('Freies Feld')).dataset.cell")
    pg.click(f'[data-cell="{free}"]');n1=pg.evaluate(placed)
    pg.click('#exitGame');pg.wait_for_selector('.level-list')
    pg.evaluate("(()=>{const d=document.querySelector('[data-level=\"17\"]')?.closest('details');if(d)d.open=true})()");pg.click('[data-level="17"]');pg.wait_for_selector('.game-screen')
    n2=pg.evaluate(placed);sv2=json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))
    check('Verlassen verwirft das Brett (gesetzt 1, danach 0, nichts gespeichert)',n1==1 and n2==0 and 'board' not in sv2['levels'].get('17',{}),(n1,n2,sv2['levels'].get('17')))
    pg.click('#exitGame');pg.wait_for_selector('.level-list')
    # Profil/Rang
    pg.evaluate("document.querySelector('[data-nav=home]')?.click()");pg.click('[data-nav=profile]') if pg.query_selector('[data-nav=profile]') else None
    # Layout
    rows=[]
    for w in (390,320):
        pg.set_viewport_size({'width':w,'height':844});pg.evaluate("document.querySelector('[data-nav=home]')?.click()")
        pg.evaluate("document.querySelector('[data-nav=levels]')?.click()");pg.wait_for_selector('.level-list')
        for n in range(1,NL+1):
            pg.evaluate(f"(()=>{{const d=document.querySelector('[data-level=\"{n}\"]')?.closest('details');if(d)d.open=true}})()");pg.click(f'[data-level="{n}"]');pg.wait_for_selector('.board')
            r=pg.evaluate("()=>({c:document.querySelector('.cell').getBoundingClientRect().width,o:document.documentElement.scrollWidth>innerWidth})")
            rows.append((w,n,round(r['c'],1),r['o']));pg.click('#exitGame');pg.wait_for_selector('.level-list')
    for w in (390,320):
        s=[r for r in rows if r[0]==w];print(f'   Zellgröße bei {w}px: min {min(x[2] for x in s)}px, <44px in {sum(1 for x in s if x[2]<44)}/{NL} Leveln')
        check(f'Kein horizontaler Überlauf bei {w}px',not any(x[3] for x in s))
    pg.set_viewport_size({'width':390,'height':844});pg.evaluate("document.querySelector('[data-level=\"19\"]').closest('details').open=true");pg.click('[data-level="19"]');pg.wait_for_selector('.board')
    sz=pg.evaluate("()=>{const r=s=>{const b=document.querySelector(s).getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height)};return {rot:r('#rotateBtn'),auto:r('.auto-connect')}}");print('   Touch-Ziele',sz)
    # Escape schließt Modal
    pg.click('#hintBtn');pg.keyboard.press('Escape');check('Escape schließt Dialog',not pg.is_visible('#modalBackdrop.show'))
    pg.click('#exitGame')
    # V2.7.4: Fortschritt in den Einstellungen zurücksetzen (Dialog fehlte außerhalb des Spielbildschirms)
    if pg.is_visible('.game-screen'):pg.click('#exitGame')
    pg.evaluate("document.querySelector('[data-nav=home]')?.click()");pg.click('[data-nav=settings]');pg.wait_for_selector('#resetAll')
    pg.click('#resetAll');check('Einstellungen: Zurücksetzen öffnet Bestätigung',pg.is_visible('#modalBackdrop.show') and pg.is_visible('#confirmYes'))
    pg.click('#modalBackdrop [data-modal-close]');check('Abbrechen lässt Spielstand unverändert',json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))['xp']>0)
    pg.click('#resetAll');pg.click('#confirmYes');sv=json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))
    check('Bestätigen löscht Fortschritt und XP',sv['xp']==0 and sv['levels']=={} and pg.is_visible('.home-screen'),(sv['xp'],len(sv['levels'])))
    # V2.7.5: Direktaufruf ?level=N (Sperren gelten weiter, Parameter wird entfernt)
    pg.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:{},settings:{reducedMotion:true,sound:false,autoConnect:true,unlockAll:true}}))")
    pg.goto(URL+'?level=14');pg.wait_for_selector('.game-screen')
    check('?level=14 öffnet Mission 14',pg.evaluate("document.body.dataset.view")=='game' and pg.inner_text('.gs-title h2')==pg.evaluate("HydraLevels[13].title"),pg.evaluate("location.search"))
    # V2.35.1: Aufgabe-Knopf (ⓘ) klappt die Aufgabe auf und zu, ohne Konsolenfehler
    e0=len(errs);pg.click('#infoBtn');i1=[pg.evaluate("document.querySelector('#gameDesc').hidden"),pg.get_attribute('#infoBtn','aria-label')]
    pg.click('#infoBtn');i2=[pg.evaluate("document.querySelector('#gameDesc').hidden"),pg.get_attribute('#infoBtn','aria-label')]
    check('Aufgabe-Knopf klappt auf und zu, ohne Fehler',i1==[False,'Aufgabe ausblenden'] and i2==[True,'Aufgabe anzeigen'] and len(errs)==e0,(i1,i2,errs[e0:]))
    pg.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:{},settings:{reducedMotion:true,sound:false,autoConnect:true,unlockAll:false}}))")
    pg.goto(URL+'?level=14');pg.wait_for_selector('.home-screen')
    check('Gesperrte Mission bleibt gesperrt',pg.evaluate("document.body.dataset.view")=='home' and 'gesperrt' in pg.inner_text('#toast'),pg.inner_text('#toast'))
    # V2.12.0: Stufen. Kopfzeile zeigt Stufe und Position; Mittel öffnet nach 10 gelösten Einfach-Missionen;
    # nach dem Sieg führt „Nächste Mission“ zur nächsten Mission der Stufe.
    T=pg.evaluate("HydraTiers");E0=T['tiers'][0]['ids'];M0=T['tiers'][1]['ids']
    def save9(n):pg.evaluate("ids=>localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:Object.fromEntries(ids.map(i=>[i,{completed:true,stars:3,bestPieces:1,board:[]}])),settings:{reducedMotion:true,sound:false,autoConnect:true,unlockAll:false}}))",E0[:n])
    save9(9);pg.goto(URL+f'?level={M0[0]}');pg.wait_for_selector('.home-screen')
    check('Mittel nach 9 Einfach-Missionen gesperrt','Mittel' in pg.inner_text('#toast') and '10' in pg.inner_text('#toast'),pg.inner_text('#toast'))
    pg.click('[data-nav="levels"]');lockTxt=pg.inner_text('details[data-tier="mittel"] summary')
    check('Übersicht: Mittel mit Schloss, Einfach 9/33',lockTxt.count('🔒')==1 and '9/' in pg.inner_text('details[data-tier="einfach"] summary'),lockTxt)
    save9(10);pg.goto(URL+f'?level={M0[0]}');pg.wait_for_selector('.game-screen')
    check('Mittel nach 10 Einfach-Missionen offen; Kopfzeile „Mittel 1“',pg.inner_text('.gs-kicker').startswith('MITTEL 1 ·'),pg.inner_text('.gs-kicker'))
    pg.goto(URL+f'?level={E0[9]}');pg.wait_for_selector('.game-screen')
    check('Einfach 10 bleibt nach dem Lösen spielbar, Kopfzeile „Einfach 10“',pg.inner_text('.gs-kicker').startswith('EINFACH 10 ·'),pg.inner_text('.gs-kicker'))
    pg.goto(URL+f'?level={E0[10]}');pg.wait_for_selector('.game-screen');lv=pg.evaluate(f"HydraLevels.find(l=>l.id=={E0[10]})");cols=lv['cols']
    for pc in lv['solution']:
        pg.click(f'[data-piece="{pc["type"]}"]');i=pc['y']*cols+pc['x'];pg.click(f'[data-cell="{i}"]')
        for _ in range(4):
            if f"{pc['rotation']*90} Grad" in (pg.get_attribute(f'[data-cell="{i}"]','aria-label') or ''):break
            pg.click('#rotateBtn')
    pg.click('#testBtn');pg.wait_for_selector('#nextLevel',timeout=5000);pg.click('#nextLevel');pg.wait_for_timeout(300)
    check('Nach dem Sieg: „Nächste Mission“ führt zu Einfach 12',pg.inner_text('.gs-kicker').startswith('EINFACH 12 ·'),pg.inner_text('.gs-kicker'))
    pg.goto(URL+'?level=999');pg.wait_for_selector('.home-screen')
    check('Unbekannte Mission: Hinweis statt Fehler','nicht gefunden' in pg.inner_text('#toast'),pg.inner_text('#toast'))
    # V2.7.5: Spielbildschirm ohne Scrollen und ohne abgeschnittene Bauteil-Beschriftung (alle Level, 390 und 320 px)
    # V2.20.0: zusätzlich Bauteilknöpfe mindestens 44 px breit (Level mit vier Bauteilarten)
    pg.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:{},settings:{reducedMotion:true,sound:false,autoConnect:true,unlockAll:true}}))")
    for w in (390,320):
        pg.set_viewport_size({'width':w,'height':844});bad=[]
        for n in range(1,len(pg.evaluate("HydraLevels"))+1):
            pg.goto(URL+f'?level={n}');pg.wait_for_selector('.game-screen')
            h=pg.evaluate("document.documentElement.scrollHeight");clip=pg.evaluate("[...document.querySelectorAll('.gs-dock .piece-btn')].filter(e=>e.querySelector('.gs-tile-label').scrollWidth>e.clientWidth-2||e.querySelector('.gs-tile-label').getBoundingClientRect().right>e.getBoundingClientRect().right+0.5||e.getBoundingClientRect().width<44).length")
            if h>844 or clip:bad.append((n,h,clip))
        check(f'{w}px: alle Spielbildschirme ohne Scrollen, ohne abgeschnittene Beschriftung, Bauteilknöpfe ≥ 44 px',not bad,bad)
    pg.set_viewport_size({'width':390,'height':844})
    # V2.18.0: kompakter Spielbildschirm. Installierte App auf dem iPhone nachgestellt: 844 px minus Home-Leiste (34) und
    # Notch (47) bzw. Dynamic Island (59), dazu 16 px Abstand oben. Alle Level: kein Scrollen, Ziele vollständig sichtbar,
    # Meldung höchstens zwei Zeilen; 8-spaltige Bretter behalten Felder >= 44 px.
    for top in (47,59):
        pg.set_viewport_size({'width':390,'height':844-34-top});bad=[];small=[];clipped=[]
        for n in range(1,len(pg.evaluate("HydraLevels"))+1):
            pg.goto(URL+f'?level={n}');pg.wait_for_selector('.game-screen')
            pg.add_style_tag(content='#app{padding-top:16px!important}');pg.evaluate("dispatchEvent(new Event('resize'))");pg.wait_for_timeout(120)
            r=pg.evaluate("(()=>{const c=document.querySelector('.gs-bar .gs-chips'),l=[...c.children].pop(),b=document.getElementById('board');return {h:document.documentElement.scrollHeight,cell:document.querySelector('.cell').getBoundingClientRect().width,cols:+getComputedStyle(b).getPropertyValue('--cols'),clip:l?l.getBoundingClientRect().right>c.getBoundingClientRect().right+0.5:false,msg:document.getElementById('gameFeedback').getBoundingClientRect().height}})()")
            if r['h']>844-34-top or r['msg']>64:bad.append((n,r['h'],round(r['msg'])))
            if r['cols']<=8 and r['cell']<44:small.append((n,round(r['cell'],1)))
            if r['clip']:clipped.append(n)
        check(f'Installierte App (oben {top}px): kein Scrollen, Meldung max. 2 Zeilen',not bad,bad)
        check(f'Installierte App (oben {top}px): Felder >= 44 px bei bis zu 8 Spalten',not small,small[:10])
        check(f'Installierte App (oben {top}px): Ziele vollständig sichtbar',not clipped,clipped[:10])
    pg.set_viewport_size({'width':390,'height':844})
    # Fluss-Vorschau (V2.11.0, Level 26 seit V2.11.0 Einführung Portale): Die Quelle zeigt nach Westen; nach Bogen und Gerade
    # fließt der Strom von oben ins Portal, der Pfeil erscheint unter dem Partnerportal (Austritt in Eintrittsrichtung).
    pg.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:{},settings:{unlockAll:true,autoConnect:true}}))")
    pg.goto(URL+'?level=26');pg.wait_for_selector('.game-screen')
    tipsJs="[...document.querySelectorAll('[data-cell]')].filter(c=>c.querySelector('.flow-tip')).map(c=>c.dataset.cell+':'+c.getAttribute('aria-label'))"
    tips=pg.evaluate(tipsJs)
    check('Fluss-Vorschau: Pfeil vor der Quelle (nach Westen)',tips==['0:Freies Feld, hier fließt Strom nach Westen weiter'],tips)
    pg.click('[data-piece="elbow"]');pg.click('[data-cell="0"]')
    for _ in range(4):
        if '90 Grad' in (pg.get_attribute('[data-cell="0"]','aria-label') or ''):break
        pg.click('#rotateBtn')
    pg.click('[data-piece="straight"]');pg.click('[data-cell="6"]')
    tips2=pg.evaluate(tipsJs)
    check('Fluss-Vorschau: nach Bogen und Gerade erscheint der Pfeil unter dem Partnerportal (nach Süden)',tips2==['9:Freies Feld, hier fließt Strom nach Süden weiter'],tips2)
    # V2.14.0: App teilen – Teilen-Menü des Systems (simuliert); ohne Teilen-Menü Dialog mit dem Link
    pg.goto(URL);pg.wait_for_selector('.home-screen')
    pg.evaluate("window.__shared=null;navigator.share=async d=>{window.__shared=d}");pg.click('.topbrand [data-share]');pg.wait_for_timeout(200)
    sh=pg.evaluate("window.__shared")
    check('App teilen: Teilen-Menü bekommt Titel und Link',bool(sh) and sh['title']=='Hydra-Logic' and sh['url'].startswith('http'),sh)
    pg.evaluate("navigator.share=undefined;window.__clip=null;Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__clip=t}}})")
    pg.click('.topbrand [data-share]');pg.wait_for_timeout(200);clip=pg.evaluate("window.isSecureContext?window.__clip:'(kein sicherer Kontext)'")
    check('App teilen ohne Teilen-Menü: Link in die Zwischenablage (sonst Dialog)',(clip or '').startswith('http') or clip=='(kein sicherer Kontext)',clip);close()
    pg.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('verweigert')}}})")
    pg.click('.topbrand [data-share]');pg.wait_for_selector('#modalExtra .share-field')
    check('App teilen ohne Teilen-Menü: Dialog zeigt den Link',pg.input_value('#modalExtra .share-field').startswith('http'),pg.input_value('#modalExtra .share-field'));close()
    check('Geteilter Text nennt die Installation',bool(sh) and 'Zum Home-Bildschirm' in sh.get('text',''),sh)
    # Installationsanleitung (V2.16.0)
    pg.click('[data-nav=settings]');pg.wait_for_selector('[data-install]');pg.click('[data-install]');pg.wait_for_selector('#modalExtra .install-guide')
    txt=pg.inner_text('#modalBackdrop')
    check('Anleitung: Schritte für iPhone (Safari) und Android (Chrome)',all(k in txt for k in ('Safari','Zum Home-Bildschirm','Hinzufügen','Chrome','App installieren','exportieren')),txt[:300])
    box=pg.evaluate("(()=>{const r=document.querySelector('.modal-card').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()")
    check('Anleitung passt bei 390 x 844 auf den Bildschirm',box[0]>=0 and box[1]<=box[2],box)
    pg.set_viewport_size({'width':320,'height':568});pg.wait_for_timeout(100)
    box=pg.evaluate("(()=>{const c=document.querySelector('.modal-card'),r=c.getBoundingClientRect();return [r.top,r.bottom,innerHeight,c.scrollHeight>c.clientHeight]})()")
    check('Anleitung bei 320 x 568: im Bild, Inhalt scrollbar',box[0]>=0 and box[1]<=box[2],box)
    pg.set_viewport_size({'width':390,'height':844})
    pg.click('#installShare');pg.wait_for_selector('#modalExtra .share-field')
    check('Anleitung: „Link teilen“ startet das Teilen',pg.input_value('#modalExtra .share-field').startswith('http'));close()
    # Leitwarte-Startbildschirm (V2.17.0): nächste Mission, Systemstatus je Stufe, Rang
    pg.evaluate("document.querySelector('[data-nav=home]')?.click()");pg.wait_for_selector('.home-screen .hs-mission')
    check('Start: Karte „Einsätze“ mit Stufe und Titel',pg.inner_text('.hs-ops .hs-next .hs-label').split(' ')[0] in ('EINFACH','MITTEL','SCHWER','EXPERTE') and len(pg.inner_text('.hs-ops .hs-next strong'))>2,pg.inner_text('.hs-ops .hs-next'))
    # V2.38.0: Story oben und abgesetzt, Systemstatus in der Einsatz-Karte, Dienstgrad statt Rang
    order=pg.evaluate("[...document.querySelectorAll('.home-screen > .gs-card')].map(e=>e.classList.contains('hs-story')?'story':e.classList.contains('hs-ops')?'ops':e.classList.contains('hs-rank')?'rank':'?')")
    check('Start: Reihenfolge Story, Einsätze, Dienstgrad; Systemstatus in der Einsatz-Karte',order[:2]==['story','ops'] and pg.query_selector('.hs-ops .hs-tiers') is not None and pg.query_selector('.hs-story .hs-skyline') is not None,order)
    check('Start: Systemstatus mit vier Stufen',pg.eval_on_selector_all('.hs-tier','e=>e.length')==4)
    pg.click('[data-tier-jump="mittel"]') if pg.query_selector('[data-tier-jump="mittel"]') else pg.click('.hs-tier:nth-child(3)')
    pg.wait_for_selector('details.level-group[open] .level-list')
    opened=pg.eval_on_selector_all('details.level-group[open]','e=>e.map(x=>x.dataset.tier)')
    check('Start: Stufe antippen öffnet genau diese Stufe',len(opened)==1 and opened[0]==pg.evaluate("HydraTiers.tiers[1].key"),opened)
    check('Unterseiten: Kopfzeile mit Zurück-Knopf (44 px)',pg.evaluate("(()=>{const c=getComputedStyle(document.querySelector('.ps-head .back-btn'));return parseFloat(c.width)>=44&&parseFloat(c.height)>=44})()"))
    pg.click('.ps-head .back-btn');pg.wait_for_selector('.home-screen')
    # V2.36.0: Rang-Karte erst ab den ersten XP; „Fortschritt“ unten bleibt immer erreichbar
    check('Start: ohne XP keine Rang-Karte',(pg.query_selector('.hs-rank') is None)==(json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))['xp']==0))
    pg.click('.hs-rank' if pg.query_selector('.hs-rank') else '.hs-nav [data-nav=profile]');pg.wait_for_selector('.profile-hero')
    check('Start: Rang bzw. „Fortschritt“ öffnet „Dein Fortschritt“ mit Stufentabelle',pg.eval_on_selector_all('.ps-trow','e=>e.length')==4)
    check('Fortschritt: Dienstgrad mit Abzeichen und Liste der 12 Dienstgrade',pg.query_selector('.profile-hero .grade-badge') is not None and pg.eval_on_selector_all('.grade-row','e=>e.length')==12 and pg.eval_on_selector_all('.grade-row.cur','e=>e.length')==1)
    pg.click('.ps-head .back-btn');pg.wait_for_selector('.home-screen')
    # V2.23.0: Handbuch und Kurzerklärung bei neuen Bauteilen
    pg.click('.topbrand [data-nav="handbook"]');pg.wait_for_selector('.hb-list')
    hb=pg.eval_on_selector_all('.hb-list .hb-item b','e=>e.map(x=>x.textContent)')
    check('Handbuch über die Kopfzeile: alle Bauteile und Regeln',all(k in hb for k in ['Gerade','Bogen','Splitter','Kreuzung','Portal','Messpunkt','Ventil','Ebenen','Schacht']) and pg.eval_on_selector_all('.hb-item svg','e=>e.length')==len(hb),hb)
    pg.click('.ps-head .back-btn');pg.wait_for_selector('.home-screen')
    pg.click('[data-nav="settings"]');pg.wait_for_selector('.ps-head')
    check('Handbuch in den Einstellungen verlinkt',pg.is_visible('.settings-group [data-nav="handbook"]'))
    pg.goto(URL);pg.wait_for_selector('.home-screen')
    ctx2=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg2=ctx2.new_page();pg2.on('pageerror',lambda e:errs.append(str(e)))
    pg2.goto(URL);pg2.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:{},settings:{unlockAll:true,autoConnect:true}}))")
    pg2.goto(URL+'?level=1');pg2.wait_for_selector('#modalExtra [data-intro]')
    t1=pg2.eval_on_selector_all('#modalExtra .hb-item b','e=>e.map(x=>x.textContent)')
    check('Kurzerklärung in Level 1: Ziel, Bedienung, Gerade',all(k in t1 for k in ['Ziel','Bedienung','Gerade']),t1)
    card=pg2.evaluate("(()=>{const r=document.querySelector('#modalBackdrop .modal-card').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()")
    check('Kurzerklärung passt auf den Bildschirm',card[0]>=0 and card[1]<=card[2],card)
    pg2.click('#modalBackdrop [data-modal-close]');pg2.wait_for_timeout(200)
    check('„Verstanden“ schließt die Kurzerklärung',not pg2.is_visible('#modalBackdrop.show'))
    pg2.goto(URL+'?level=10');pg2.wait_for_selector('.game-screen');pg2.wait_for_timeout(300)
    check('Level ohne neues Bauteil: keine Kurzerklärung',not pg2.is_visible('#modalExtra [data-intro]'))
    pg2.goto(URL+'?level=237');pg2.wait_for_selector('#modalExtra [data-intro]')
    check('Level 237: Kurzerklärung „Neu: Ventil“',pg2.inner_text('#modalTitle').strip()=='Neu: Ventil',pg2.inner_text('#modalTitle'))
    pg2.click('#modalActions [data-hb-all]');pg2.wait_for_timeout(200)
    check('„Alle Regeln“ zeigt das ganze Handbuch',pg2.eval_on_selector_all('#modalExtra .hb-item','e=>e.length')>=10)
    ctx2.close()
    # V2.36.0: Prototyp-Link ?ebenen entfällt (Inhalte deckt Story-Kapitel 1 ab) – Aufruf führt ohne Fehler zum Start
    pg.goto(URL+'?ebenen=1');pg.wait_for_selector('.home-screen')
    check('?ebenen: kein Prototyp mehr, Startbildschirm ohne Fehler',not pg.query_selector('#layerTabs') and not errs,errs)
    # V2.37.0: Prototyp Störfall (?stoerfall) – Übersicht, Startbrett mit altem Netz, Bruchstelle, Eingriffszähler, kein Spielstand
    before=pg.evaluate("localStorage.getItem('hydra-logic-v2-save')")
    pg.goto(URL+'?stoerfall');pg.wait_for_selector('[data-fault]')
    check('?stoerfall: Übersicht mit 5 Störfällen',pg.eval_on_selector_all('[data-fault]','e=>e.length')==5 and 'Tiefenalarm' in pg.inner_text('.ps-head'))
    pg.click('[data-fault="0"]');pg.wait_for_selector('#modalBackdrop.show')
    check('Störfall: Funkspruch erklärt Eingriffe und Ziel','Ziel: höchstens 2' in pg.inner_text('#modalExtra'),pg.inner_text('#modalExtra'))
    pg.click('#modalBackdrop [data-modal-close]');pg.wait_for_timeout(200)
    st=pg.evaluate("[document.querySelector('#faultCount').textContent,document.querySelectorAll('.cell.wall.crack').length,[...document.querySelectorAll('[data-cell]')].filter(b=>/Grad/.test(b.getAttribute('aria-label'))).length,document.documentElement.scrollHeight,innerHeight]")
    check('Störfall: Startbrett mit altem Netz, Bruchstelle, Zähler 0/2, kein Scrollen',st[0]=='0/2' and st[1]==1 and st[2]>=5 and st[3]<=st[4],st)
    cell=pg.evaluate("[...document.querySelectorAll('[data-cell]')].find(b=>/Grad/.test(b.getAttribute('aria-label'))).dataset.cell")
    pg.click(f'[data-cell="{cell}"]');pg.wait_for_timeout(100)
    c1=pg.inner_text('#faultCount')
    pg.click('#resetBtn');pg.wait_for_timeout(150)
    if pg.is_visible('#modalBackdrop.show'):
        pg.click('#modalActions .primary');pg.wait_for_timeout(150)
    c2=pg.inner_text('#faultCount')
    check('Störfall: Drehen zählt als Eingriff, Neustart stellt das alte Netz wieder her',c1=='1/2' and c2=='0/2' and pg.evaluate("document.querySelectorAll('.cell.wall.crack').length")==1,[c1,c2])
    pg.click('#exitGame');pg.wait_for_selector('[data-fault]')
    check('Störfall: Zurück führt zur Übersicht, Spielstand unverändert, keine Fehler',pg.evaluate("localStorage.getItem('hydra-logic-v2-save')")==before and not errs,errs)
    # V2.36.0: Story im Spielstand – Startbildschirm-Karte, Übernahme des Prototyp-Fortschritts, XP
    pg.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:700,levels:{1:{completed:true,stars:3,bestPieces:3}},settings:{}}));localStorage.setItem('hydra-logic-story-proto',JSON.stringify({done:{S1:3,S2:2,XX:3},hint:{layers:1}}))")
    pg.goto(URL);pg.wait_for_selector('.hs-story')
    sv=json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))
    check('Übernahme: Prototyp-Fortschritt im Spielstand, unbekannte Einträge verworfen, alter Schlüssel gelöscht',sv['story']=={'done':{'S1':3,'S2':2},'hint':{'layers':1}} and pg.evaluate("localStorage.getItem('hydra-logic-story-proto')") is None,sv.get('story'))
    check('Übernahme: XP für übernommene Story-Missionen gutgeschrieben (+200)',sv['xp']==900 and sv['levels']['1']['stars']==3,sv['xp'])
    check('Start: Story-Karte mit Kapitel, Fortschritt und nächster Mission','AKT I · KAPITEL 1/6' in pg.inner_text('.hs-story .gs-kicker') and pg.inner_text('.hs-story .hs-next strong').strip()=='Baugrube' and '2/9' in pg.inner_text('.hs-story-open'),pg.inner_text('.hs-story'))
    check('Start: Story-Übersicht-Knopf 44 px hoch',pg.evaluate("document.querySelector('.hs-story-open').getBoundingClientRect().height")>=44)
    check('Start mit Story-Karte: kein Scrollen bei 390 x 844',pg.evaluate('document.documentElement.scrollHeight<=innerHeight'))
    check('Start: Rang-Karte mit XP sichtbar',pg.query_selector('.hs-rank') is not None and '900 XP' in pg.inner_text('.hs-rank'))
    pg.click('.hs-story-open');pg.wait_for_selector('.story-chapter');check('Start: Story-Übersicht über die Karte erreichbar','STORY' in pg.inner_text('.ps-head'))
    check('Story-Übersicht: kein Prototyp-Hinweis mehr','PROTOTYP' not in pg.inner_text('.page-screen'))
    pg.click('.ps-head .back-btn');pg.wait_for_selector('.hs-story');pg.click('#storyContinue');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    check('Start: „Story fortsetzen“ startet die nächste Story-Mission',pg.inner_text('.gs-kicker').strip().startswith('KAPITEL 1 · MISSION 3'),pg.inner_text('.gs-kicker'))
    pg.click('#exitGame');pg.wait_for_selector('.story-chapter')
    pg.evaluate("localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:{},settings:{}}))")
    pg.goto(URL);pg.wait_for_selector('.hs-story')
    check('Neuer Spieler: Startbildschirm mit Einführung und „Story beginnen“ ohne Scrollen',pg.evaluate('document.documentElement.scrollHeight<=innerHeight') and 'Story beginnen' in pg.inner_text('#storyContinue'),pg.evaluate('[document.documentElement.scrollHeight,innerHeight]'))
    # V2.26.0: Story (?story) – Fortschritt (seit V2.36.0 im Spielstand), Funkspruch, Werkstatt mit fest eingebautem Schacht
    save_before=pg.evaluate("localStorage.getItem('hydra-logic-v2-save')")
    pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    cards=pg.eval_on_selector_all('.story-chapter[data-chapter="0"] .story-card','e=>e.map(x=>x.disabled)')
    check('Story: Kapitel 1 mit 9 Einträgen, nur der erste offen',len(cards)==9 and cards[0] is False and all(cards[1:]),cards)
    check('Story: Kapitel 2 gesperrt und zugeklappt, Kapitel 1 aufgeklappt',pg.evaluate("[...document.querySelectorAll('.story-chapter')].slice(0,2).map(d=>[d.open,d.classList.contains('locked')]).join('|')")=='true,false|false,true')
    check('Story: Werkstatt listet Teile',pg.eval_on_selector_all('.ws-part','e=>e.length')>=1)
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show')
    check('Story: Funkspruch vor der Mission',pg.inner_text('#modalKicker').startswith('FUNKSPRUCH'),pg.inner_text('#modalKicker'))
    pg.click('#modalBackdrop [data-modal-close]')
    check('Story: Kopfzeile „Kapitel 1 · Mission 1“, eine Etage ohne Ebenen-Tasten',pg.inner_text('.gs-kicker').strip().startswith('KAPITEL 1 · MISSION 1') and not pg.query_selector('#layerTabs'))
    pg.click('#exitGame');pg.wait_for_selector('.story-chapter');check('Story: Zurück führt zur Story-Übersicht',True)
    # V2.39.0: Funkreserve – Hinweis 1 frei, weitere kosten je 1 Funkspruch (Start 3), leere Reserve ohne Knopf mit Erklärung
    check('Funkreserve: eigene Karte in der Story-Übersicht mit 3 Funksprüchen','3 Funksprüche' in pg.inner_text('#radioCard') and 'Sparsam' in pg.inner_text('#radioCard'),pg.inner_text('#radioCard'))
    pg.goto(URL);pg.wait_for_selector('.hs-story');check('Funkreserve: Anzeige auf der Story-Karte des Startbildschirms','3' in pg.inner_text('.hs-story .radio-chip'))
    pg.evaluate('window.HYDRA_NO_INTRO=false');pg.click('.hs-story-open');pg.wait_for_selector('#modalBackdrop.show')
    check('Funkreserve: einmalige Erklärung beim ersten Öffnen der Story','FUNKRESERVE' in pg.inner_text('#modalTitle').upper() if pg.query_selector('#modalTitle') else 'Funksprüche' in pg.inner_text('#modalBackdrop'),pg.inner_text('#modalBackdrop'))
    pg.click('#modalBackdrop [data-modal-close]');pg.click('.ps-head .back-btn');pg.wait_for_selector('.hs-story');pg.click('.hs-story-open');pg.wait_for_selector('.story-chapter');pg.wait_for_timeout(300)
    check('Funkreserve: Erklärung erscheint nur einmal (Merker story.hint.radio)',not pg.is_visible('#modalBackdrop.show') and pg.evaluate("JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story.hint.radio")==1)
    pg.evaluate('window.HYDRA_NO_INTRO=true')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    check('Funkreserve: Anzeige im Spielkopf statt Sternen',pg.inner_text('#gsRadio').strip().endswith('3') and not pg.query_selector('.gs-stars'))
    pg.click('#hintBtn');pg.wait_for_selector('#modalBackdrop.show')
    check('Funkreserve: Hinweis 1 frei, Knopf für Hinweis 2 kostet 1 Funkspruch','Funkreserve: 3' in pg.inner_text('#modalExtra') and '1 Funkspruch' in (pg.get_attribute('#nextHint','aria-label') or ''),pg.inner_text('#modalExtra'))
    pg.click('#nextHint');sv=pg.evaluate("JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story")
    check('Funkreserve: Spielkopf zeigt nach dem Kauf 2',pg.inner_text('#gsRadio').strip().endswith('2'))
    check('Funkreserve: Hinweis 2 gekauft und gespeichert, Reserve 2',sv.get('hints')=={'S1':2} and 'Funkreserve: 2' in pg.inner_text('#modalExtra'),[sv,pg.inner_text('#modalExtra')])
    pg.click('#modalBackdrop [data-modal-close]');pg.click('#exitGame');pg.wait_for_selector('.story-chapter')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    pg.click('#hintBtn');pg.wait_for_selector('#modalBackdrop.show')
    check('Funkreserve: bezahlter Hinweis 2 bleibt frei (kein zweites Abbuchen)','Nächster Hinweis' in pg.inner_text('#nextHint'));pg.click('#nextHint')
    check('Funkreserve: Reserve unverändert 2 bei erneutem Ansehen','Funkreserve: 2' in pg.inner_text('#modalExtra'),pg.inner_text('#modalExtra'))
    pg.click('#modalBackdrop [data-modal-close]');pg.click('#exitGame');pg.wait_for_selector('.story-chapter')
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save'));v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:{},hints:{S2:3,S3:2}})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    pg.click('#hintBtn');pg.wait_for_selector('#modalBackdrop.show')
    check('Funkreserve leer: kein Kaufknopf, Mira erklärt neue Funksprüche',not pg.query_selector('#nextHint') and 'Logbuch' in pg.inner_text('#modalExtra'),pg.inner_text('#modalExtra'))
    pg.click('#modalBackdrop [data-modal-close]');pg.click('#exitGame');pg.wait_for_selector('.story-chapter')
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save'));v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:{}})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save')||'null')||{version:2,xp:0,levels:{},settings:{}};v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:{S1:3,S2:3,S3:2}})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    check('Story: Fund nach Mission drei – Schacht defekt in der Werkstatt',pg.query_selector('.ws-part.found') is not None)
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    pg.click('[data-piece="erase"]');pg.click('#layerTabs [data-layer="0"]');pg.click('[data-cell="4"]')
    check('Werkstatt: fest eingebauter Schacht lässt sich nicht entfernen',pg.eval_on_selector_all('#board .ly-shaft','e=>e.length')==1 and 'Fest eingebaut' in pg.inner_text('#gameFeedback'))
    pg.click('[data-piece="elbow"]');pg.click('[data-cell="4"]')
    check('Werkstatt: Schachtende lässt sich drehen',('Anschluss nach Osten' in (pg.get_attribute('[data-cell="4"]','aria-label') or '')))
    # V2.27.0: Kapitel 2 – Werkstatt mit fest eingebautem Splitter
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save')||'null')||{version:2,xp:0,levels:{},settings:{}};v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:{S1:3,S2:3,S3:3,R1:3,S4:3,S5:3,S6:3,S7:3,S8:3,H1:3,H2:3,H3:3,H4:3,H5:3,H6:3}})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    check('Story: Kapitel 1 erledigt und zugeklappt, Kapitel 2 aufgeklappt',pg.evaluate("[...document.querySelectorAll('.story-chapter')].slice(0,2).map(d=>d.open).join()")=='false,true')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    check('Story: Kopfzeile „Kapitel 2 · Werkstatt“',pg.inner_text('.gs-kicker').strip().startswith('KAPITEL 2 · WERKSTATT'),pg.inner_text('.gs-kicker'))
    pg.click('[data-piece="erase"]');pg.click('[data-cell="4"]')
    check('Werkstatt: fest eingebauter Splitter lässt sich nicht entfernen','Fest eingebaut' in pg.inner_text('#gameFeedback') and '180' in (pg.get_attribute('[data-cell="4"]','aria-label') or ''))
    pg.click('[data-piece="elbow"]');pg.click('[data-cell="4"]');pg.click('[data-cell="4"]')
    check('Werkstatt: Splitter lässt sich drehen',' 0 Grad' in ' '+(pg.get_attribute('[data-cell="4"]','aria-label') or ''),pg.get_attribute('[data-cell="4"]','aria-label'))
    pg.click('[data-cell="1"]')
    while ' 90 Grad' not in ' '+(pg.get_attribute('[data-cell="1"]','aria-label') or ''): pg.click('[data-cell="1"]')
    pg.click('#testBtn');pg.wait_for_selector('#storyBack',timeout=8000)
    check('Werkstatt: Splitter-Reparatur gelöst',pg.inner_text('#modalTitle').strip()=='REPARATUR ABGESCHLOSSEN')
    check('Story: erste Lösung bringt XP (+100 für die Werkstatt)','+100 XP' in pg.inner_text('#modalExtra'),pg.inner_text('#modalExtra'))
    pg.click('#storyBack');pg.wait_for_selector('.story-chapter')
    check('Werkstatt: Splitter repariert',pg.evaluate("[...document.querySelectorAll('.ws-part')][1].className").endswith('repaired'))
    # V2.28.0: Kapitel 3 – Werkstatt mit fest eingebauter Kreuzung (zwei Farben)
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save')||'null')||{version:2,xp:0,levels:{},settings:{}};v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:{S1:3,S2:3,S3:3,R1:3,S4:3,S5:3,S6:3,S7:3,S8:3,H1:3,H2:3,H3:3,H4:3,H5:3,H6:3,R2:3,H7:3,H8:3,G1:3,G2:3,G3:3,G4:3}})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    check('Werkstatt: Kreuzung fest eingebaut',pg.inner_text('.gs-kicker').strip().startswith('KAPITEL 3 · WERKSTATT') and pg.query_selector('#board .ly-cross') is not None)
    pg.click('[data-piece="straight"]');pg.click('[data-cell="5"]')
    check('Werkstatt: Kreuzung muss nicht gedreht werden','Kreuzung' in pg.inner_text('#gameFeedback'),pg.inner_text('#gameFeedback'))
    # V2.30.0: Kapitel 5 – vier Etagen: vier Ebenen-Tasten, Namen ohne Umbruch, kein Scrollen
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save')||'null')||{version:2,xp:0,levels:{},settings:{}};v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:Object.fromEntries('S1 S2 S3 R1 S4 S5 S6 S7 S8 H1 H2 H3 H4 H5 H6 R2 H7 H8 G1 G2 G3 G4 R3 G5 G6 G7 B1 B2 B3 R4 B4 B5 B6 B7 B8'.split(' ').map(k=>[k,3]))})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]')
    tabs=pg.eval_on_selector_all('#layerTabs .ly-tab b','e=>e.map(b=>[b.textContent,b.getClientRects().length===1&&b.scrollWidth<=b.clientWidth+1])')
    check('Story Kapitel 5: vier Ebenen-Tasten ohne Umbruch',pg.inner_text('.gs-kicker').strip().startswith('KAPITEL 5 · MISSION 1') and len(tabs)==4 and all(t[1] for t in tabs),tabs)
    check('Story Kapitel 5: kein Scrollen',pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1'))
    # V2.34.0: Einstieg in die Etagen – Erklärung bei der ersten Mission mit zwei Etagen, Tasten leuchten bis zum ersten Wechsel
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save')||'null')||{version:2,xp:0,levels:{},settings:{}};v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:{S1:3,S2:3,S3:3}})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show')
    check('Etagen: Erklärung „Neu: Etagen“ bei der ersten Mission mit zwei Etagen',pg.query_selector('#modalExtra .story-teach svg') is not None and 'NEU: ETAGEN' in pg.inner_text('#modalExtra').upper())
    pg.click('#modalBackdrop [data-modal-close]');pg.wait_for_timeout(150)
    t1=pg.evaluate("[!!document.querySelector('#layerTabs.teach'),!!document.querySelector('#ly3d.teach')]")
    pg.click('#layerTabs [data-layer="1"]');pg.wait_for_timeout(150)
    t2=pg.evaluate("[!!document.querySelector('.teach'),JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story.hint]")
    check('Etagen: Tasten und 3D leuchten bis zum ersten Wechsel, danach gemerkt',t1==[True,True] and t2==[False,{'layers':1}],(t1,t2))
    check('Etagen: kein Scrollen mit Erklärung',pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1'))
    pg.click('#ly3d');check('Etagen: 3D-Ansicht zeigt beide Etagen',pg.eval_on_selector_all('#board .ly-plane','e=>e.length')==2);pg.click('#ly3d')
    # V2.33.0: Logbuch – Wand mit Kerbe in „Baugrube“ (S3) antippen
    pg.evaluate("(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save')||'null')||{version:2,xp:0,levels:{},settings:{}};v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:{S1:3,S2:3}})");pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter')
    pg.click('.story-next');pg.wait_for_selector('#modalBackdrop.show');pg.click('#modalBackdrop [data-modal-close]');pg.wait_for_timeout(150)
    notch=pg.eval_on_selector('[data-cell="22"]','e=>e.classList.contains("notch")');pg.click('[data-cell="22"]');pg.wait_for_selector('#modalBackdrop.show')
    check('Logbuch: Kerbe sichtbar, Fund öffnet Eintrag und wird gespeichert',notch and 'LOGBUCH' in pg.inner_text('#modalKicker') and pg.evaluate("JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story.logbook.L1")==1,pg.inner_text('#modalKicker'))
    pg.click('#modalBackdrop [data-modal-close]')
    # V2.33.0: Ende von Akt I – Entscheidung zu HL-7 in der Story-Übersicht
    import glob as _g
    _ids=[m['id'] for f in sorted(_g.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','levels','story-*.json'))) for m in json.load(open(f,encoding='utf-8'))['missions']]
    pg.evaluate("ids=>(s=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save')||'null')||{version:2,xp:0,levels:{},settings:{}};v.story=s;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})({done:Object.fromEntries(ids.map(i=>[i,3]))})",_ids);pg.goto(URL+'?story');pg.wait_for_selector('.story-end')
    pg.click('#storyDecide');pg.wait_for_selector('[data-choice]');nopt=len(pg.query_selector_all('[data-choice]'));pg.click('[data-choice="isolate"]');pg.wait_for_selector('#storyBack')
    check('Ende Akt I: Entscheidung mit zwei Möglichkeiten, gespeichert',nopt==2 and 'ENDE VON AKT I' in pg.inner_text('#modalKicker') and pg.evaluate("JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story.choices.hl7")=='isolate')
    pg.click('#storyBack');pg.wait_for_selector('.story-end')
    check('Ende Akt I: Übersicht zeigt die Entscheidung','HL-7 isoliert lassen' in pg.inner_text('.story-end'),pg.inner_text('.story-end'))
    # V2.32.0: Story separat zurücksetzen (Story-Übersicht), Spielstand der Missionen bleibt
    pg.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('hydra-logic-v2-save'));v.xp=20000;localStorage.setItem('hydra-logic-v2-save',JSON.stringify(v))})()")
    pg.goto(URL+'?story');pg.wait_for_selector('.story-chapter');pg.click('#storyReset');pg.wait_for_selector('#confirmYes');pg.click('#confirmYes');pg.wait_for_selector('.story-next')
    check('Story zurücksetzen: Fortschritt leer, Story beginnt wieder bei Kapitel 1',pg.evaluate("JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story.done")=={} and 'Erster Anschluss' in pg.inner_text('.story-next'),pg.inner_text('.story-next'))
    check('Story: Spielstand der Einsätze unverändert',json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))['levels']==json.loads(save_before)['levels'])
    check('Story zurücksetzen: Story-XP abgezogen (20.000 − 14.300)',json.loads(pg.evaluate("localStorage.getItem('hydra-logic-v2-save')"))['xp']==5700)
    pg.goto(URL);pg.wait_for_selector('.home-screen');pg.click('[data-nav=settings]');pg.wait_for_selector('#storyResetSettings')
    check('Einstellungen: Story separat zurücksetzbar',pg.is_visible('#storyResetSettings') and 'Einsätze' in pg.inner_text('#resetAll'))
    pg.goto(URL);pg.wait_for_selector('.home-screen')
    check('Keine Konsolenfehler',not errs,errs)
    b.close()
print('FEHLER:',fails) if fails else print('ALLE E2E-CHECKS BESTANDEN')
sys.exit(1 if fails else 0)
