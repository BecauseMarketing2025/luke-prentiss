"""Shared site header (promo bar, menu bar, mega menu, log in menu, phone accordion menu),
extracted from the home page so every page uses the exact same header as home.
   css()               → header + mega menu styles
   markup(path, talk, has_sample) → <header> + scrim for a page
   js(has_sample)      → config + mega menu, sticky bar and log in scripts
"""
import json, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOME = open(os.path.join(ROOT, 'homepage-embed.html')).read()
LINES = HOME.split('\n')


def _between(start, end, inclusive_end=False):
    a = HOME.index(start)
    b = HOME.index(end, a)
    return HOME[a:b + (len(end) if inclusive_end else 0)]


def css():
    head = _between('.promo{display:block', '\n/* ====', False)       # promo, menu bar, log in, phone panel
    mega = _between('/* ---------- mega menu (desktop) ----------', '/* ---------- hero: "scroll to continue"', False)
    extra = '''
/* sub-pages: the bar is fixed, so the page starts below it */
.has-mb main{padding-top:122px}
@media(max-width:1060px){.has-mb main{padding-top:106px}}
.mb nav a[aria-current="page"]{opacity:1}.mb nav a[aria-current="page"]::after{transform:none}
.mb .wrap{max-width:var(--max)}
.has-mb section[id]{scroll-margin-top:70px}
@media(max-width:700px){
  .promo__v,.mb__lk{font-size:12px}
  .mb__brand{padding:8px 0}
  .mb__lk{display:inline-block;padding:12px 0 8px}
}
'''
    return '\n/* ===== site header (from the home page) ===== */\n' + head + '\n' + mega + extra


def _config():
    a = HOME.index('const CONFIG = {')
    b = HOME.index('\n};', a) + 3
    src = HOME[a:b] + '\nprocess.stdout.write(JSON.stringify({megaMenu:CONFIG.megaMenu,industries:CONFIG.industries,images:CONFIG.images,login:CONFIG.login}));'
    out = subprocess.run(['node', '-e', src], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


CFG = _config()


def config_for(has_sample):
    """Home-page anchors (#forecast, #sample) become links to the Reports page."""
    cfg = json.loads(json.dumps(CFG))

    def fix(o):
        if isinstance(o, dict):
            h = o.get('href')
            if h in ('#forecast', '#sample', '#rpt'):
                if h == '#forecast':
                    o['href'] = '#forecast' if has_sample else '/fleet-reports?go=forecast'
                    o['nav'] = not has_sample
                elif not has_sample:          # the sample report lives on the Reports page
                    o['href'] = '/fleet-reports?go=sample'; o['nav'] = True; o.pop('report', None)
            elif isinstance(h, str) and h.startswith('#'):
                o['href'] = '/' + h           # any other home section: back to home
                o['nav'] = True
            for v in o.values():
                fix(v)
        elif isinstance(o, list):
            for v in o:
                fix(v)
    fix(cfg)
    return cfg


def markup(path, talk, has_sample):
    h = _between('<header class="mb" id="mb">', '</header>', True)
    h = h.replace('href="#top" aria-label="Texas Pro Fleet, back to top"', 'href="/" data-nav aria-label="Texas Pro Fleet home"')
    talk_attr = '' if talk.startswith('#') else ' data-nav'
    h = h.replace('href="#talk"', f'href="{talk}"{talk_attr}')
    if not has_sample:
        h = h.replace('<a class="promo" href="#rpt" data-report', '<a class="promo" href="/fleet-reports?go=sample" data-nav')
    # mark the current page in the bar
    h = re.sub(r'(<nav aria-label="Main">.*?</nav>)', lambda m: m.group(1).replace(f'href="{path}" data-nav', f'href="{path}" data-nav aria-current="page"'), h, flags=re.S)
    return h + '\n<div class="mm-scrim" id="mm-scrim" aria-hidden="true"></div>'


def js(has_sample):
    mega = _between('/* ---------- mega menu: rich dropdowns', '/* ---------- button hover explainers', False)
    k = "[document.getElementById('story'), ...document.querySelectorAll('.on-dark')]"
    assert mega.count(k) == 1
    mega = mega.replace(k, k + '.filter(Boolean)')   # sub-pages have no #story section
    cfg = json.dumps(config_for(has_sample), ensure_ascii=False).replace('</', '<\\/')
    return ('/* ===== site header (from the home page): mega menu, sticky bar, log in ===== */\n(() => {\n'
            "const CONFIG = " + cfg + ";\n"
            "const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();\n"
            "const track = (event, detail) => { if (inFrame) try { parent.postMessage({ type: 'lp-event', event, detail: detail || {} }, '*'); } catch (e) {} };\n"
            "document.body.classList.add('has-mb');\n"
            + mega + '\n})();')
