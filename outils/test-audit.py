#!/usr/bin/env python3
"""Défauts trouvés par l'audit du 17/12/2026, pour qu'ils ne reviennent pas : chrono de repos lisible, onglet Club d'un membre, identifiants
des clubs affichés correctement, droits entre co-coachs, douleur signalée sur la séance du jour, minuteur gardé d'un écran à l'autre, textes sur bannières.
Le serveur des clubs est remplacé par un faux module : rien n'est envoyé. Captures dans /tmp/2work-audit (FR clair)."""
import functools, http.server, pathlib, re, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path('/tmp/2work-audit'); OUT.mkdir(exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
# faux serveur : un club, 4 membres, et des identifiants contenant des guillemets
FAUX = r'''
const T = d => ({ toDate: () => new Date(d), toMillis: () => d }), now = Date.now(), role = globalThis.roleTest || "membre", moi = { coach: "u1", cocoach: "u2", membre: "u3" }[role];
const ID = 'x" data-casse="1';
const cb = { id: "CLUBTEST01", nom: "Club test", sport: "Boxe", desc: "", role, partage: true, partageOui: true, dl: false, muet: false, motif: "", coach: "u1", mesSec: [], mesDem: [], sections: [{ id: ID, nom: "Loisir" }], planning: {}, prev: null };
const mb = [["u1", "coach1", "coach"], ["u2", "adjoint", "cocoach"], ["u3", "leo", "membre"], ["u5", "adjoint2", "cocoach"]].map(([id, pseudo, role]) => ({ id, uid: id, pseudo, role, depuis: T(now), sections: [] }));
const ecoute = v => (...a) => { const f = a.find(x => typeof x === "function"); setTimeout(() => f(v), 10); return () => {}; }, rien = async () => {};
export const PSEUDO_OK = /^[A-Za-z0-9_.-]{3,20}$/, uid = () => moi, langue = () => {};
export const surCompte = f => { setTimeout(() => f({ uid: moi, email: "a@b.fr", pseudo: "leo" }), 20); };
export const mesClubs = async () => ({ clubs: [{ ...cb }], attente: [], retraits: [], nais: "2000-01-01", sansFiche: false });
export const ecouterMineurs = ecoute(new Set()), ecouterMembres = ecoute(mb), ecouterDemandes = ecoute([]), ecouterFaits = ecoute([]), ecouterPrevSem = ecoute(null);
export const ecouterSeances = ecoute([{ id: ID, titre: "Séance", date: new Date().toISOString().slice(0, 10), note: "", base: "boxe", auteur: "u1", sec: "" }]);
export const ecouterMessages = ecoute([{ id: ID, uid: "u5", pseudo: "adjoint2", texte: "Bonjour", t: T(now), reac: {} }]), ecouterSignalements = ecoute([{ id: ID, m: ID, extrait: "x", auteur: "leo" }]);
export const reglerPartage = async (c, v) => { (window.partages = window.partages || []).push(v); };
export const maPrev = async () => null, prevSemaines = async () => ({}), prevNoms = async () => [], retoursDepuis = async () => [], faitsDe = async (c, l) => Object.fromEntries(l.map(s => [s.id, []])), mesFaits = async () => ({}), prochaines = async () => [], dernierMessage = async () => null, semaineSeances = async () => [];
export const invitation = async () => "abcdefghj", nouvelleInvitation = invitation, accordSauvegarde = rien, infoSauvegarde = async () => null, purgerAnciens = rien, envoyerRetour = rien, retirerRetour = rien, modifierClub = rien, modifierPlanning = rien, marquerFait = rien, mesRetoursEffacer = rien, publier = rien;
'''
PREPARE = '''([lang, theme]) => { localStorage.clear(); stocker('langue', lang); stocker('theme', theme === 'dark' ? 'sombre' : 'clair'); sessionStorage.setItem('guideInstall', '1');
  stocker("saisonVue", String(kCourant()));
  stocker('bienvenue', '1'); stocker('bienvenue2', '1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV]));
  stocker('historique', JSON.stringify(Array.from({ length: 20 }, (_, i) => ({ j: decaler(jourCle(), i - 21), t: 'Étirements ' + i, m: 'seance', s: 1500, n: 8, c: 'complet', ef: 5 })))); }'''
# contraste entre la couleur d'un texte et le fond réellement affiché derrière lui (texte rendu transparent le temps de la capture)
def contraste(page, sel):
    page.evaluate("s => document.querySelector(s).scrollIntoView({ block: 'center' })", sel); page.wait_for_timeout(250)
    i = page.evaluate('''s => { const e = document.querySelector(s), r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), c = getComputedStyle(e).color.match(/[\\d.]+/g).map(Number); e.style.setProperty('visibility', 'hidden', 'important'); return { b: [b.x, b.y, b.width, b.height], c }; }''', sel)
    x, y, w, h = i['b']; png = page.screenshot(clip={'x': x, 'y': y, 'width': max(1, w), 'height': max(1, h)})
    page.evaluate("s => document.querySelector(s).style.removeProperty('visibility')", sel)
    fond = page.evaluate('''async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, v = [0, 1, 2].map(k => { const l = []; for (let p = k; p < d.length; p += 4) l.push(d[p]); return l.sort((a, b) => a - b)[l.length >> 1]; }); return v; }''', __import__('base64').b64encode(png).decode())
    lum = lambda c: sum(k * ((v / 255 / 12.92) if v / 255 <= .03928 else ((v / 255 + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), c))
    a, b = sorted((lum(i['c'][:3]), lum(fond)), reverse=True); return round((a + .05) / (b + .05), 2)
def verif(ok, texte): assert ok, texte
with sync_playwright() as p:
    nav = p.chromium.launch(args=['--no-sandbox'])
    for lang, theme, role in [('fr', 'light', 'membre'), ('en', 'dark', 'membre'), ('fr', 'dark', 'cocoach'), ('en', 'light', 'coach')]:
        c = nav.new_context(**p.devices['Pixel 7'], color_scheme=theme, reduced_motion='reduce', service_workers='block')
        c.add_init_script(f"globalThis.roleTest = '{role}'"); page = c.new_page(); errors = []; cap = lang == 'fr' and theme == 'light'
        page.on('pageerror', lambda e: errors.append(e.stack[:500]))
        page.route(re.compile(r'googleapis|gstatic'), lambda r: r.abort()); page.route(re.compile(r'js/serveur\.js'), lambda r: r.fulfill(status=200, content_type='text/javascript', body=FAUX))
        page.goto(f'http://127.0.0.1:{srv.server_port}/'); page.evaluate(PREPARE, [lang, theme]); page.reload(); page.wait_for_timeout(1500)
        photo = lambda n: page.screenshot(path=str(OUT / f'{n}.png')) if cap else None
        # 1. séance du jour : salle de muscu ou programme + douleur au genou → séance gardée, alerte et option sans douleur
        page.evaluate('''() => { ecrireProfil('sportsPratiques', ['muscu']); stocker('historique', JSON.stringify([...lireHist(), { j: decaler(jourCle(), -1), t: 'Étirements', m: 'calme', s: 600, n: 6, c: 'etir' }]));
          ecran('menu'); majSemaine(); window.avant = document.querySelector('#scOuvrir strong').textContent; stockerForme({ [jourCle()]: { h: 7.5, q: 4, e: 4, c: 2, st: 2, dl: 2, z: ['genou'], rv: 420 } }); majSemaine(); }''')
        r = page.evaluate("() => [avant, document.querySelector('#scOuvrir strong').textContent, (document.querySelector('#scOuvrir .sc-alerte') || {}).textContent || '', !!$('scB') && $('scB').classList.contains('sc-reco'), !!$('scGo')]")
        verif(r[0] == r[1] and ('genou' in r[2] or 'knee' in r[2]) and r[3] and r[4], f'douleur signalée : {r}'); page.evaluate('scrollTo(0, 0)'); page.wait_for_timeout(400); photo('1-douleur')
        page.evaluate("() => { const D = seanceDuJour(); stocker('forme', '{}'); const q = questionnaire; questionnaire = f => { stockerForme({ [jourCle()]: { h: 7.5, q: 4, e: 4, c: 2, st: 2, dl: 2, z: ['genou'], rv: 420 } }); f(false); }; lancerDuJour(undefined, D); questionnaire = q; }")
        verif(page.evaluate("() => !!$('sjDl') && !!$('sjGo')"), 'alerte avant le départ'); page.wait_for_timeout(500); photo('2-depart'); page.evaluate('fermerFeuille()')
        # 2. chrono de repos
        page.evaluate("() => { ouvrirRoutine('legDay'); demarrer(); }"); page.wait_for_timeout(700); page.evaluate('suivant(true)'); page.wait_for_timeout(700); photo('3-repos')
        v = contraste(page, '#time'); verif(v >= 4.5, f'chrono de repos : contraste {v}'); page.evaluate("() => { clearInterval(timer); ecran('menu'); }"); page.wait_for_timeout(400)
        # 3. minuteur : garde le temps d'un écran à l'autre, se met en pause pendant une séance, sonne et s'enregistre hors de son écran
        page.evaluate("() => { ouvrirMinuteur(); }"); page.wait_for_timeout(200); page.evaluate("() => { document.querySelector('#oCorps [data-v=\"emom\"], #oCorps [data-k=\"emom\"]')?.click(); mn.type = 'emom'; mn.min = 1; $('mnGo').click(); }"); page.wait_for_timeout(300)
        for js in ['ouvrirTests()', "ecran('menu')", 'ouvrirBiblio()']: page.evaluate('() => {' + js + '}'); page.wait_for_timeout(250)
        verif(page.evaluate('() => mn.marche && mnEcoule() > .9'), 'minuteur toujours en marche'); page.evaluate('() => ouvrirMinuteur()'); page.wait_for_timeout(250)
        verif(page.evaluate("() => mn.marche && !/^1:00$/.test($('mnTemps').textContent)"), 'minuteur retrouvé'); photo('4-minuteur')
        n = page.evaluate('() => { ouvrirTests(); mn.t0 -= 60000; return lireHist().length; }'); page.wait_for_timeout(400); verif(page.evaluate('() => !mn.marche && lireHist().length') == n + 1, 'EMOM fini ailleurs, enregistré une fois')
        page.evaluate("() => { ouvrirMinuteur(); }"); page.wait_for_timeout(150); page.evaluate("() => { $('mnGo').click(); ouvrirRoutine('legDay'); demarrer(); }"); page.wait_for_timeout(300); verif(page.evaluate('() => !mn.marche && mn.cumul > 0'), 'pause pendant une séance')
        page.evaluate("() => { clearInterval(timer); clearInterval(tPret); ecran('menu'); }"); page.wait_for_timeout(300)
        # 4. textes posés sur les bannières et l'orbe de niveau
        page.evaluate("() => ouvrirArene('plus')"); page.wait_for_timeout(1200)
        for s in ['small', 'em', '.lg-titre', '.lg-gain b', '.lg-plus']: v = contraste(page, '.lg-heros ' + s); verif(v >= 4.5, f'ligue, {s} : {v}')
        photo('5-ligue')
        # l'annonce de saison, déjà vue, ne doit pas couvrir les mesures
        page.evaluate("() => { const c = etatJeu().cur; stocker('saisonVue', String(c.k)); stocker('rangVu', c.k + ':' + c.idx); }")
        # le buste de la vitalité est le personnage 3D, la légende du calendrier suit les couleurs des cases
        page.evaluate("() => ouvrirMesStats(0)")
        verif(page.evaluate("() => { const f = s => getComputedStyle(document.querySelector(s)).backgroundColor; return [1, 2, 3, 4].every(n => !document.querySelector('.chaleur i.n' + n) || f('.chaleur i.n' + n) === f('.legende-ch i.n' + n)); }"), 'légende du calendrier')
        page.evaluate("() => ecran('menu')"); page.wait_for_timeout(1200)
        for g in ['g', 'f']:
            page.evaluate("async g => { $('vitaAv').innerHTML = avatarSvg(60, { ...lireAvatar(), g }); }", g); page.wait_for_timeout(1200)
            verif(page.evaluate("async () => { const i = document.querySelector('#vitaAv image'); if (!i) return false; const m = new Image(); m.src = i.href.baseVal; await m.decode(); return m.naturalWidth > 100; }"), 'buste 3D ' + g)
        photo('9-vitalite')
        if page.query_selector('#arBan'):
            for s in ['b', 'small']: v = contraste(page, '#arBan ' + s); verif(v >= 4.5, f'récompenses, {s} : {v}')
            photo('6-recompenses')
        page.evaluate('() => ouvrirMoi()'); page.wait_for_timeout(1200); v = contraste(page, '.moi-orbe b'); photo('7-moi'); verif(v >= 3, f'niveau dans Moi : {v}')
        # 5. clubs : chaque onglet s'ouvre, les identifiants restent intacts, droits selon le rôle
        page.evaluate("() => ouvrirClubs()"); page.wait_for_timeout(900); page.evaluate("() => ouvrirClubs({ vue: 'club', c: 'CLUBTEST01', onglet: 'seances' })"); page.wait_for_timeout(700)
        # onglet Clubs de la barre : un seul club s'ouvre directement, un second appui montre la liste, le chat garde toute la hauteur
        nav_vis = "() => getComputedStyle($('nav')).display !== 'none'"
        page.evaluate("() => ecran('menu')"); page.wait_for_timeout(700); page.click('#nClubs'); page.wait_for_timeout(900)
        verif(page.evaluate("() => ecranCourant === 'clubs' && CL.vue === 'club' && $('nClubs').getAttribute('aria-current') === 'page'") and page.evaluate(nav_vis), 'Clubs depuis la barre'); photo('8-clubs-barre')
        page.click('#nClubs'); page.wait_for_timeout(500); verif(page.evaluate("() => CL.vue === 'liste' && !!$('clCreer')"), 'second appui : la liste'); photo('8-clubs-liste')
        page.evaluate("() => ouvrirClubs({ vue: 'club', c: 'CLUBTEST01', onglet: 'chat', depuisAccueil: true })"); page.wait_for_timeout(800); verif(not page.evaluate(nav_vis), 'chat : barre cachée'); photo('8-clubs-chat')
        page.evaluate("() => $('nProgres').click()"); page.wait_for_timeout(500); verif(page.evaluate("() => desab.length") == 0, 'lectures en direct coupées en quittant les clubs'); page.evaluate("() => ouvrirClubs({ vue: 'club', c: 'CLUBTEST01', onglet: 'chat', depuisAccueil: true })"); page.wait_for_timeout(800)
        page.click('#clRetour'); page.wait_for_timeout(500); verif(page.evaluate("() => ecranCourant") == 'menu', 'retour à l’accueil'); page.evaluate("() => ouvrirClubs({ vue: 'club', c: 'CLUBTEST01', onglet: 'seances', depuisAccueil: false })"); page.wait_for_timeout(700)
        for o in page.evaluate("() => [...document.querySelectorAll('[data-ong]')].map(b => b.dataset.ong)"):
            page.evaluate("o => document.querySelector(`[data-ong=\"${o}\"]`).click()", o); page.wait_for_timeout(400); verif(not page.query_selector('[data-casse]'), 'identifiant mal affiché : ' + o)
            if o == 'reglages' and role != 'coach':
                verif(page.evaluate("() => !!$('ptOn') && !!$('ptDl')"), 'partage réglable par ' + role); photo('8-club-membre')
                page.evaluate("() => $('ptOn').click()"); page.wait_for_timeout(200); verif(page.evaluate('() => window.partages && partages[0].partage === false'), 'partage arrêté')
            if o == 'membres' and role != 'membre':
                for u, oui in [('u3', True), ('u5', role == 'coach')]:
                    page.evaluate("u => document.querySelector(`[data-mb=\"${u}\"]`).click()", u); page.wait_for_timeout(150); verif(page.evaluate("() => !!$('maExcl')") == oui, f'exclusion de {u} par {role}'); page.evaluate('fermerFeuille()'); page.wait_for_timeout(150)

        # 6. séance du jour variée, exercices à risque signalés, 3D gardée hors ligne, nouveauté annoncée aux anciens utilisateurs
        r = page.evaluate('''() => { const garde = { ...localStorage }; let n = 0, rep = [], tab = [], bats = [];
            for (const o of ['forme', 'perte', 'perf', 'souplesse', 'muscle']) for (const c of new Set((Array.isArray(PLANS[o]) ? PLANS[o] : PLANS.forme).map(y => y.replace('@', 'complet')).filter(y => !y.startsWith('C:')))) for (const v of [null, { h: 6, q: 3, e: 2, c: 2, st: 2 }, { h: 5.5, q: 2, e: 3, c: 2, st: 3 }, { h: 8, q: 5, e: 5, c: 1, st: 1 }]) {
              const x = tpl(c, 'inter'); if (!x) continue;
              stocker('profil', JSON.stringify({ ...lireProfil(), objectif: o, sportsPratiques: [] })); stocker('historique', JSON.stringify([{ j: decaler(jourCle(), -2), t: x.t + ' · Intermédiaire', m: 'libre', s: 900, n: 9 }])); stocker('forme', JSON.stringify(v ? { [jourCle()]: { ...v, dl: 0, z: [], rv: 420 } } : {}));
              const B = batterieMaintenant(), b = B ? Math.round(B.conseil) : null, S = seanceDuJour(null); n++; bats.push(b);
              if (S && S.t === x.t) rep.push([o, c, b]); if (S && b !== null && b < 50 && S.ico === '🔥') tab.push([o, c, b]); }
            localStorage.clear(); Object.entries(garde).forEach(([k, v]) => localStorage.setItem(k, v)); return { n, rep, tab, bats: [...new Set(bats)] }; }''')
        verif(r['n'] > 40 and any(b and b < 50 for b in r['bats']) and not r['rep'] and not r['tab'], r)
        page.evaluate('''() => { stocker('forme', JSON.stringify({ [jourCle()]: { h: 8, q: 4, e: 4, c: 1, st: 1, dl: 2, z: ['genou'], rv: 420 } })); tpl('R:bas', 'inter').go(); }'''); page.wait_for_timeout(900)
        verif(page.evaluate("() => !!routine.plan && !!document.querySelector('#pList .dl-alerte') && !$('dlRetirer')"), 'exercices à risque signalés'); photo('10-risque')
        verif(page.evaluate('''() => { const n = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine'); Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true });
            const u = x => new URL(x, location.href).href, g = { ...lireAvatar(), g: 'g' }, f = { ...g, g: 'f' }; MOI_GARDEES = new Set(); const sans = !perso3d(g) && !perso3d(f);
            MOI_GARDEES = new Set([u(reglages3d(g).base)]); const ok = perso3d(g) && !perso3d(f); MOI_GARDEES.add(u(IM3.calques[teteFille(f)].p)); const ok2 = perso3d(f); delete navigator.onLine; return sans && ok && ok2; }'''), '3D gardée hors ligne')
        verif(page.evaluate("() => NOUVEAUTES.length > 0 && NOUVEAUTES.length <= 6 && NOUVEAUTES.every(n => n[1].length < 170) && INFOS.every(x => RUBRIQUES.some(r => r[0] === x[0]))"), 'nouveauté annoncée')

        verif(not errors, errors); print(f'✓ {lang} {theme} {role}'); c.close()
    nav.close()
