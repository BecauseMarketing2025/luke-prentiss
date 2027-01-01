"""Builds the Texas Pro Fleet site pages (one HTML embed per page) and the shared page code.
   python3 build_pages.py   →  embeds/page-*.html, page-code-site.js, seo-pack.json
Reuses the design system from ../industries/industries.src.html so every page matches."""
import json, os, re, html
import navkit
from content import PAGES, PHONE_DISPLAY, PHONE_HREF, EMAIL

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = open(os.path.join(ROOT, 'industries', 'industries.src.html')).read()
HOME = open(os.path.join(ROOT, 'homepage-embed.html')).read()
INDS = [x['data'] for x in json.load(open(os.path.join(ROOT, 'industries', 'items.json')))]
INDS.sort(key=lambda x: x.get('order', 99))
SITE = 'https://www.texasprofleet.com'
LOGO = 'https://static.wixstatic.com/media/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png'
LOGO_IMG = f'{LOGO}/v1/fit/w_800,h_260,al_c,q_90/d12b1c_3196120b0a99477eab868fbb16df7440~mv2.png'

BASE_CSS = SRC[SRC.index('<style>') + 7:SRC.index('</style>')]
# the simple industries menu bar is replaced by the home page header (navkit)
_a, _b = BASE_CSS.index('/* ---------- menu bar ---------- */'), BASE_CSS.index('/* ---------- list page ---------- */')
BASE_CSS = BASE_CSS[:_a] + BASE_CSS[_b:]
# keep the shared parts; the list/industry-specific blocks aren't needed here but are harmless and small
SRX_CSS = '\n'.join(l for l in HOME.splitlines() if l.startswith(('html.srx-open', '.srx', '@keyframes srxSpin')))

PAGE_CSS = r'''
/* ================= site pages ================= */
.ih--page{min-height:min(78vh,760px)}
.ph{position:relative;background:var(--navy);color:#fff;overflow:hidden;padding:clamp(70px,13vh,150px) 0 clamp(50px,9vh,100px)}
.ph::before{content:"";position:absolute;inset:0;background:radial-gradient(80% 120% at 100% 0,rgba(214,173,104,.18),rgba(214,173,104,0) 60%)}
.ph .wrap{position:relative}
.ph .k{margin-top:22px}.ph .h1{margin-top:12px;max-width:20ch}.ph .lede{margin-top:18px}
.ph--legal .h1{font-size:clamp(2.1rem,4vw,3.4rem)}
.sec--sand{background:var(--sand)}
.sec--tight{padding:clamp(52px,8vh,96px) 0}
.on-dark .h2 em{color:var(--amber-2)}
.btn--light{background:#fff;color:var(--navy)}.btn--light::after{background:var(--sand)}
.lnk{font-weight:600;font-size:.98rem;color:var(--amber-deep);text-decoration:none;border-bottom:1.5px solid currentColor;padding-bottom:2px}
.on-dark .lnk{color:var(--amber-2)}
.note{margin-top:16px;font-size:.84rem;color:var(--slate)}
.on-dark .note{color:var(--mist)}
.h3{font-family:var(--wide);font-weight:500;font-size:clamp(1.5rem,2.4vw,2.1rem);line-height:1.1;letter-spacing:-.03em;font-variation-settings:"wdth" 112;font-stretch:112%}
.h3 em{font-style:normal;color:var(--amber)}
.card-s{background:var(--paper);border-radius:20px;box-shadow:0 1px 0 var(--stone),0 24px 40px -36px rgba(14,28,38,.5)}
/* numbered steps */
.steps2{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:clamp(12px,1.6vw,22px)}
.steps2 li{background:var(--paper);border-radius:18px;padding:26px 22px;box-shadow:0 1px 0 var(--stone)}
.steps2 span{font-size:.8rem;font-weight:600;letter-spacing:.14em;color:var(--amber-deep)}
.steps2 b{display:block;margin-top:14px;font-size:1.1rem;font-weight:600;line-height:1.25;letter-spacing:-.01em}
.steps2 p{margin-top:8px;font-size:.93rem;line-height:1.55;color:var(--slate)}
.sec--sand .steps2 li{box-shadow:none}
/* comparison table */
.cmp,.sch{background:var(--paper);border-radius:20px;overflow:hidden;box-shadow:0 1px 0 var(--stone),0 30px 50px -40px rgba(14,28,38,.5)}
.cmp__r{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1fr) minmax(0,1fr)}
.cmp__r>span,.sch__r>span{padding:16px 22px;border-top:1px solid var(--stone);font-size:.95rem;line-height:1.45}
.cmp__h>span,.sch__h>span{background:var(--navy);color:#fff;font-weight:600;border-top:0;font-size:.9rem}
.cmp__r>span:first-child{font-weight:600}
@media(max-width:700px){.cmp__r{grid-template-columns:1fr 1fr}.cmp__r>span:first-child{grid-column:1/-1;padding-bottom:4px;background:var(--ivory)}.cmp__h>span:first-child{display:none}}
.sch{overflow-x:auto}
.sch__r{display:grid;grid-template-columns:minmax(220px,2fr) repeat(4,minmax(110px,1fr));min-width:680px}
.sch__r>span:nth-child(n+2){font-variant-numeric:tabular-nums}
.sch__t>span{background:var(--ivory);font-weight:600}
.up{color:#237A4B}.dn{color:#A4522F}
/* split with tick list */
.split2{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:clamp(28px,6vw,96px);align-items:center}
@media(max-width:860px){.split2{grid-template-columns:minmax(0,1fr)}}
.ticks{list-style:none}
.ticks li{position:relative;padding:18px 0 18px 32px;border-top:1px solid var(--stone)}
.ticks li:last-child{border-bottom:1px solid var(--stone)}
.ticks li::before{content:"";position:absolute;left:3px;top:27px;width:9px;height:9px;background:var(--amber);transform:rotate(45deg);border-radius:1px}
.ticks b{display:block;font-weight:600;font-size:1.05rem;line-height:1.3}
.ticks span{display:block;margin-top:4px;font-size:.93rem;line-height:1.5;color:var(--slate)}
.ticks--s{margin-top:22px}.ticks--s li{padding:13px 0 13px 28px}.ticks--s li::before{top:21px}
.ticks--s b,.ticks--s span{display:inline;font-size:.97rem}.ticks--s span{margin:0 0 0 4px}
.on-dark .ticks li{border-color:rgba(255,255,255,.14)}.on-dark .ticks span{color:var(--mist)}.on-dark .ticks li::before{background:var(--amber-2)}
/* vehicle categories (dark) */
.cats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,1.6vw,22px)}
.cat{background:rgba(255,255,255,.05);border-radius:18px;padding:26px 22px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.cat b{display:block;font-size:1.1rem;font-weight:600}
.cat p{margin-top:8px;color:#C9D2D9;font-size:.93rem;line-height:1.55}
.brands{margin-top:30px;color:var(--mist);font-size:.92rem;line-height:1.7}
@media(max-width:1060px){.cats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.cats{grid-template-columns:minmax(0,1fr)}}
/* myths */
.myths{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,1.6vw,22px)}
.myth{background:var(--paper);border-radius:20px;padding:30px 26px;box-shadow:0 1px 0 var(--stone),0 24px 40px -36px rgba(14,28,38,.5)}
.myth span{font-size:.74rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--amber-deep)}
.myth b{display:block;margin-top:14px;font-size:1.18rem;line-height:1.3;font-weight:600;letter-spacing:-.01em}
.myth p{margin-top:16px;padding-top:16px;border-top:1px solid var(--stone);color:var(--slate);font-size:.95rem;line-height:1.6}
.myth p em{font-style:normal;font-weight:600;color:var(--navy)}
@media(max-width:960px){.myths{grid-template-columns:minmax(0,1fr)}}
/* two kinds of health */
.health{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.health>div{background:var(--paper);border-radius:20px;padding:28px 26px;box-shadow:0 1px 0 var(--stone),0 24px 40px -36px rgba(14,28,38,.5)}
.health>div:last-child{background:var(--navy);color:#fff}
.health span{font-size:.74rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--amber-deep)}
.health>div:last-child span{color:var(--amber-2)}
.health ul{list-style:none;margin-top:18px;display:grid;gap:12px;font-size:1rem}
.health li{position:relative;padding-left:20px}
.health li::before{content:"";position:absolute;left:0;top:.6em;width:7px;height:7px;background:var(--amber);transform:rotate(45deg)}
@media(max-width:560px){.health{grid-template-columns:minmax(0,1fr)}}
/* keep / monitor / replace / add */
.calls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,1.6vw,22px)}
.call{background:var(--paper);border-radius:18px;padding:26px 22px;border-top:4px solid var(--c)}
.call i{display:block;width:12px;height:12px;border-radius:50%;background:var(--c)}
.call b{display:block;margin-top:14px;font-size:1.25rem;font-weight:600;letter-spacing:-.01em}
.call p{margin-top:8px;font-size:.93rem;line-height:1.55;color:var(--slate)}
.call--keep{--c:#2E7D5B}.call--monitor{--c:#C08A2E}.call--replace{--c:#B4452F}.call--add{--c:#2F6FA3}
@media(max-width:1060px){.calls{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.calls{grid-template-columns:minmax(0,1fr)}}
.sup__a{text-decoration:none;color:inherit}
.sup__a i{font-style:normal;font-size:.8rem;font-weight:600;letter-spacing:.06em}
.sup__a b::after{content:" \2192";color:var(--amber-2);transition:margin .3s}
.sup__a:hover b::after{margin-left:6px}
/* report tiers */
.tiers{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(12px,1.6vw,22px)}
.tier{display:flex;flex-direction:column;background:var(--paper);border-radius:22px;padding:clamp(26px,3vw,42px);box-shadow:0 1px 0 var(--stone),0 30px 50px -40px rgba(14,28,38,.5)}
.tier__k{font-size:.74rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--amber-deep)}
.tier>b{display:block;margin-top:12px;font-size:clamp(1.4rem,2vw,1.8rem);font-weight:600;line-height:1.15;letter-spacing:-.02em}
.tier>p{margin-top:10px;color:var(--slate)}
.tier ul{list-style:none;margin:22px 0 28px;display:grid;gap:10px 22px;flex:1;align-content:start}
.tier li{position:relative;padding-left:20px;font-size:.97rem}
.tier li::before{content:"";position:absolute;left:0;top:.6em;width:7px;height:7px;background:var(--amber);transform:rotate(45deg)}
.tier .btn{align-self:flex-start}
.tier--dark{background:var(--navy);color:#fff}.tier--dark .tier__k{color:var(--amber-2)}.tier--dark>p{color:#C9D2D9}
.tier--dark ul{grid-template-columns:1fr 1fr}.tier--dark li::before{background:var(--amber-2)}
@media(max-width:960px){.tiers{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.tier--dark ul{grid-template-columns:minmax(0,1fr)}}
/* sample report preview card */
.pvcard{display:block;width:100%;text-align:left;background:#fff;color:var(--navy);border:0;border-radius:22px;padding:clamp(20px,2.4vw,30px);cursor:pointer;box-shadow:0 40px 70px -40px rgba(0,0,0,.65);transition:transform .45s var(--ease)}
.pvcard:hover{transform:translateY(-4px)}
.pvcard>span{display:block}
.pvcard__top{display:flex!important;justify-content:space-between;align-items:center;gap:12px}
.pvcard__top b{font-weight:600}
.pvcard__top em{font-style:normal;font-size:.68rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;background:var(--amber);color:#fff;padding:5px 10px;border-radius:999px}
.pvcard__k{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:20px}
.pvcard__k>span{background:var(--ivory);border-radius:12px;padding:12px}
.pvcard__k small{display:block;font-size:.72rem;color:var(--slate)}
.pvcard__k b{display:block;margin-top:2px;font-size:clamp(1rem,1.6vw,1.3rem);font-weight:600}
.pvcard__mix{display:flex!important;gap:2px;height:12px;margin-top:18px;border-radius:6px;overflow:hidden}
.pv-k{background:#2E7D5B}.pv-m{background:#C08A2E}.pv-r{background:#B4452F}.pv-a{background:#2F6FA3}
.pvcard__leg{display:flex!important;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:.8rem;color:var(--slate)}
.pvcard__go{margin-top:20px;font-weight:600;color:var(--amber-deep)}
@media(max-width:560px){.pvcard__k{grid-template-columns:1fr 1fr}}
/* stats */
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(18px,3vw,44px)}
.stat{border-top:2px solid var(--navy);padding-top:20px}
.stat b{display:block;font-weight:500;font-size:clamp(2.6rem,5vw,4.2rem);line-height:1;letter-spacing:-.045em;font-variation-settings:"wdth" 116;font-stretch:116%}
.stat span{display:block;margin-top:14px;color:var(--slate);font-size:.95rem;line-height:1.5;max-width:28ch}
@media(max-width:860px){.stats{grid-template-columns:1fr 1fr}}
/* contact cards */
.reach{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,1.6vw,22px)}
.rc{display:block;background:var(--paper);border-radius:20px;padding:28px 26px;text-decoration:none;box-shadow:0 1px 0 var(--stone),0 24px 40px -36px rgba(14,28,38,.5);transition:transform .45s var(--ease)}
a.rc:hover{transform:translateY(-4px)}
.rc span{font-size:.74rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--amber-deep)}
.rc b{display:block;margin-top:12px;font-size:clamp(1.1rem,1.6vw,1.35rem);font-weight:600;overflow-wrap:anywhere}
.rc small{display:block;margin-top:6px;color:var(--slate);font-size:.9rem}
@media(max-width:860px){.reach{grid-template-columns:minmax(0,1fr)}}
/* buying / selling */
.duo{display:grid;grid-template-columns:1fr 1fr;gap:clamp(12px,1.6vw,22px)}
.duo__c{background:var(--paper);border-radius:24px;padding:clamp(28px,4vw,52px);box-shadow:0 1px 0 var(--stone),0 30px 50px -40px rgba(14,28,38,.5)}
.duo__c .h3{margin-top:14px}
.duo__c>p{margin-top:14px;color:var(--slate)}
.duo__c--dark{background:var(--navy);color:#fff}.duo__c--dark .k{color:var(--amber-2)}.duo__c--dark>p{color:#C9D2D9}.duo__c--dark .h3 em{color:var(--amber-2)}
.duo__c--dark .ticks li{border-color:rgba(255,255,255,.14)}.duo__c--dark .ticks span{color:var(--mist)}
@media(max-width:860px){.duo{grid-template-columns:minmax(0,1fr)}}
/* legal */
.prose{max-width:780px}
.prose h2{font-size:1.35rem;font-weight:600;letter-spacing:-.01em;margin:38px 0 10px}
.prose p,.prose li{color:#3E4A55;font-size:1rem;line-height:1.7}
.prose p+p{margin-top:12px}
.prose ul{padding-left:20px;display:grid;gap:8px}
.prose a{color:var(--amber-deep)}
.draft{background:#FFF4DE;border-radius:12px;padding:12px 16px;font-size:.9rem;color:#7A5418;margin-bottom:28px}
/* keep exploring */
.lks{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:clamp(12px,1.6vw,22px);margin-top:30px}
.lk{position:relative;display:flex;flex-direction:column;background:var(--paper);border-radius:18px;padding:24px 22px 64px;text-decoration:none;box-shadow:0 1px 0 var(--stone),0 24px 40px -36px rgba(14,28,38,.5);transition:transform .45s var(--ease),box-shadow .45s var(--ease)}
.lk:hover{transform:translateY(-4px);box-shadow:0 1px 0 var(--stone),0 34px 50px -30px rgba(14,28,38,.55)}
.lk__k{font-size:.72rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--amber-deep)}
.lk b{margin-top:10px;font-size:1.15rem;font-weight:600;line-height:1.25;letter-spacing:-.01em}
.lk>span:not(.lk__k){margin-top:8px;font-size:.92rem;line-height:1.5;color:var(--slate)}
.lk i{position:absolute;left:22px;bottom:20px;width:30px;height:30px;border-radius:50%;background:var(--navy);transition:background .3s}
.lk i::after{content:"";position:absolute;left:50%;top:50%;width:7px;height:7px;border-top:1.6px solid #fff;border-right:1.6px solid #fff;transform:translate(-65%,-50%) rotate(45deg)}
.lk:hover i{background:var(--amber)}
/* forms: forecast extras */
.form fieldset{border:0;margin-top:20px}
.form legend{font-size:.72rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--amber-deep)}
.form fieldset .fields{margin-top:12px}
.fields--3{grid-template-columns:repeat(3,minmax(0,1fr))}
.fields--3 .f--two{grid-column:span 2}
@media(max-width:560px){.fields--3{grid-template-columns:minmax(0,1fr)}.fields--3 .f--two{grid-column:auto}}
/* footer (site version) */
.ftr__g--site{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1.9fr)}
.ftr__ind{columns:2;column-gap:24px;display:block!important}
.ftr__ind li{break-inside:avoid;margin-bottom:9px}
.ftr__c{list-style:none;margin-top:18px;display:grid;gap:8px;font-size:.92rem}
.ftr__c a{color:#fff}
@media(max-width:1060px){.ftr__g--site{grid-template-columns:1fr 1fr}.ftr__g--site>div:first-child{grid-column:1/-1}}
@media(max-width:560px){.ftr__g--site{grid-template-columns:minmax(0,1fr)}.ftr__ind{columns:2}}
'''

NAV = [('Commercial Leasing', '/commercial-leasing'), ('Fleet Strategy', '/fleet-strategy'), ('Industries', '/industries'), ('Reports', '/fleet-reports'), ('About Us', '/about')]
PANEL_EXTRA = [('Buying or Selling a Business', '/business-transitions'), ('Contact', '/contact'), ('Customer log in', '/my-fleet')]


def header(page, talk):
    cur = page['path']
    nav = ''.join(f'<a href="{h}" data-nav{" aria-current=\"page\"" if h == cur else ""}>{t}</a>' for t, h in NAV)
    panel = ''.join(f'<a href="{h}" data-nav>{t}</a>' for t, h in NAV + PANEL_EXTRA)
    talk_attr = '' if talk.startswith('#') else ' data-nav'
    return f'''<header class="mb" id="mb">
  <div class="wrap">
    <a class="mb__brand" href="/" data-nav aria-label="Texas Pro Fleet home"><span class="tpf tpf--white"><img src="{LOGO_IMG}" alt="Texas Pro Fleet"></span></a>
    <nav aria-label="Main">{nav}</nav>
    <div class="mb__r">
      <a class="btn btn--gold btn--mb" href="{talk}"{talk_attr} data-cta="{page['key']}_header_schedule">Schedule Strategy Call <i class="btn__d"></i></a>
      <button class="mb__burger" type="button" aria-label="Menu" aria-expanded="false"><i></i></button>
    </div>
  </div>
  <div class="mb__panel">{panel}<a class="btn btn--gold" href="{talk}"{talk_attr}>Schedule Strategy Call <i class="btn__d"></i></a></div>
</header>'''


def footer():
    half = (len(INDS) + 1) // 2
    ind = ''.join(f'<li><a href="/industries/{x["slug"]}" data-nav>{html.escape(x["title"])}</a></li>' for x in INDS)
    return f'''<footer class="ftr on-dark">
  <div class="wrap">
    <div class="ftr__g ftr__g--site">
      <div><a href="/" data-nav aria-label="Texas Pro Fleet home"><span class="tpf tpf--white" style="height:34px"><img src="{LOGO_IMG}" alt="Texas Pro Fleet" loading="lazy"></span></a>
        <p>Commercial vehicle leasing and fleet strategy for growing businesses across Texas. One vehicle or an entire fleet.</p>
        <ul class="ftr__c"><li><a href="{PHONE_HREF}" data-cta="footer_phone">{PHONE_DISPLAY}</a></li><li><a href="mailto:{EMAIL}" data-cta="footer_email">{EMAIL}</a></li></ul></div>
      <div><p class="ftr__t">Services</p><ul><li><a href="/commercial-leasing" data-nav>Commercial leasing</a></li><li><a href="/fleet-strategy" data-nav>Fleet strategy</a></li><li><a href="/fleet-reports" data-nav>Fleet Forecast &amp; reports</a></li><li><a href="/business-transitions" data-nav>Buying or selling a business</a></li></ul></div>
      <div><p class="ftr__t">Company</p><ul><li><a href="/" data-nav>Home</a></li><li><a href="/about" data-nav>About us</a></li><li><a href="/contact" data-nav>Contact</a></li><li><a href="/industries" data-nav>Industries</a></li><li><a href="/my-fleet" data-nav>Customer log in</a></li></ul></div>
      <div><p class="ftr__t">Industries</p><ul class="ftr__ind">{ind}</ul></div>
    </div>
    <div class="ftr__b"><span>&copy; <span id="yr">2026</span> Texas Pro Fleet &middot; TexasProFleet.com</span><span><a href="https://www.becausemarketing.net/" target="_blank" rel="noopener">Proudly built by Because Marketing</a></span><span><a href="/privacy-policy" data-nav>Privacy</a> &nbsp;&middot;&nbsp; <a href="/terms" data-nav>Terms</a></span></div>
  </div>
</footer>'''


def hero(p):
    crumb = f'<nav class="crumb" aria-label="Breadcrumb"><a href="/" data-nav>Home</a><i></i><span>{p.get("nav") or "Page not found"}</span></nav>'
    if p.get('legal') or p.get('notfound'):
        acts = ''
        if p.get('notfound'):
            acts = '<div class="actions" style="margin-top:30px"><a class="btn btn--gold" href="/" data-nav>Back to home <i class="btn__d"></i></a><a class="btn btn--ghost" href="/contact" data-nav>Contact us</a></div>'
        return f'<section class="ph on-dark{" ph--legal" if p.get("legal") else ""}"><div class="wrap">{crumb}<p class="k">{p["k"]}</p><h1 class="h1">{p["h1"]}</h1><p class="lede">{p["lede"]}</p>{acts}</div></section>'
    primary = p.get('hero_cta', ('Schedule Strategy Call', '#talk'))
    if p['key'] == 'reports':
        ghost = '<a class="btn btn--ghost" href="#sample" data-report data-cta="reports_hero_sample">Explore the sample report</a>'
    elif p['key'] == 'contact':
        ghost = f'<a class="btn btn--ghost" href="{PHONE_HREF}" data-cta="contact_hero_phone">Call {PHONE_DISPLAY}</a>'
    else:
        ghost = f'<a class="btn btn--ghost" href="/fleet-reports#forecast" data-nav data-cta="{p["key"]}_hero_forecast">Get a free Fleet Forecast</a>'
    chips = ''.join(f'<a href="{h}">{t}</a>' for t, h in p.get('chips', []))
    return f'''<section class="ih ih--page on-dark" id="ih">
  <div class="ih__img"><img src="{p["img"]}" alt="{p["img_alt"]}" fetchpriority="high"></div>
  <div class="wrap">
    {crumb}
    <p class="k">{p["k"]}</p>
    <h1 class="h1">{p["h1"]}</h1>
    <p class="lede">{p["lede"]}</p>
    <div class="actions"><a class="btn btn--gold" href="{primary[1]}" data-cta="{p["key"]}_hero_primary">{primary[0]} <i class="btn__d"></i></a>{ghost}</div>
    <div class="ih__chips">{chips}</div>
  </div>
</section>'''


def strategy_form(p):
    return f'''<div class="form rv" data-form="strategy_call">
        <form novalidate>
          <p class="form__h">Schedule Strategy Call</p>
          <p class="form__sub">Tell us a little about your vehicles. We&rsquo;ll take it from there.</p>
          <div class="fields">
            <div class="f"><label for="sc-name">Your name</label><input id="sc-name" name="name" autocomplete="name" required><span class="err"></span></div>
            <div class="f"><label for="sc-co">Company</label><input id="sc-co" name="company" autocomplete="organization" required><span class="err"></span></div>
            <div class="f"><label for="sc-phone">Mobile</label><input id="sc-phone" name="phone" type="tel" autocomplete="tel" required><span class="err"></span></div>
            <div class="f"><label for="sc-email">Email</label><input id="sc-email" name="email" type="email" autocomplete="email" required><span class="err"></span></div>
            <div class="f"><label for="sc-count">Vehicles in your business</label><select id="sc-count" name="vehicle_count" required><option value="">Select</option><option>1</option><option>2–5</option><option>6–15</option><option>16–25</option><option>26–100</option><option>More than 100</option></select><span class="err"></span></div>
            <div class="f"><label for="sc-time">Next vehicle decision</label><select id="sc-time" name="timing" required><option value="">Select</option><option>This month</option><option>In 1–3 months</option><option>In 3–6 months</option><option>Just planning ahead</option></select><span class="err"></span></div>
            <div class="f f--full"><label for="sc-msg">What&rsquo;s changing in your business? <em>(optional)</em></label><textarea id="sc-msg" name="changing"></textarea></div>
          </div>
          <div class="form__foot"><button class="btn btn--gold" type="submit"><span>Schedule Strategy Call</span> <i class="btn__d"></i></button><small>No obligation. Your details stay with our fleet team.</small></div>
          <p class="fail" role="alert"></p>
        </form>
        <div class="done" tabindex="-1"><div class="done__mark"></div><h3>Request sent.</h3><p>We&rsquo;ll be in touch to confirm a time.</p></div>
      </div>'''


FORECAST_FORM = '''<div class="form rv" data-form="equity_forecast">
        <form novalidate>
          <p class="form__h">Request your Fleet Forecast</p>
          <p class="form__sub">About two minutes. Estimates are fine. Have the VIN, odometer and payoff handy if you can.</p>
          <fieldset><legend>The vehicle</legend>
            <div class="fields fields--3">
              <div class="f f--two"><label for="ef-veh">Start with one vehicle <em>(largest or most urgent)</em></label><input id="ef-veh" name="vehicle" autocomplete="off" placeholder="e.g. 2022 Ford F-250" required><span class="err"></span></div>
              <div class="f"><label for="ef-count">Vehicles in your fleet</label><select id="ef-count" name="vehicle_count" required><option value="">Select</option><option>1</option><option>2–5</option><option>6–15</option><option>16–25</option><option>26–100</option><option>More than 100</option></select><span class="err"></span></div>
              <div class="f"><label for="ef-miles">Current mileage</label><input id="ef-miles" name="mileage" inputmode="numeric" placeholder="e.g. 48,000" required><span class="err"></span></div>
              <div class="f"><label for="ef-annual">Miles per year</label><input id="ef-annual" name="annual_miles" inputmode="numeric" placeholder="e.g. 25,000" required><span class="err"></span></div>
              <div class="f"><label for="ef-payoff">Payoff <em>(estimate)</em></label><input id="ef-payoff" name="payoff" inputmode="numeric" placeholder="$" required><span class="err"></span></div>
            </div>
          </fieldset>
          <fieldset><legend>Where to send it</legend>
            <div class="fields">
              <div class="f"><label for="ef-name">Your name</label><input id="ef-name" name="name" autocomplete="name" required><span class="err"></span></div>
              <div class="f"><label for="ef-co">Company</label><input id="ef-co" name="company" autocomplete="organization" required><span class="err"></span></div>
              <div class="f"><label for="ef-phone">Mobile</label><input id="ef-phone" name="phone" type="tel" autocomplete="tel" required><span class="err"></span></div>
              <div class="f"><label for="ef-email">Email</label><input id="ef-email" name="email" type="email" autocomplete="email" required><span class="err"></span></div>
            </div>
          </fieldset>
          <div class="form__foot"><button class="btn btn--gold" type="submit"><span>Request my Fleet Forecast</span> <i class="btn__d"></i></button><small>Used only to prepare your forecast and contact you about it.</small></div>
          <p class="fail" role="alert"></p>
        </form>
        <div class="done" tabindex="-1"><div class="done__mark"></div><h3>Forecast requested.</h3><p>We&rsquo;ll review the details and call you to walk through where the vehicle stands and the timing options.</p></div>
      </div>'''

FORECAST_SEC = f'''<section class="sec cta" id="forecast"><div class="wrap"><div class="cta__g">
      <div>
        <p class="k rv">Complimentary Fleet Forecast</p>
        <h2 class="h2 rv" style="margin-top:14px">Start with <em>one vehicle</em>.</h2>
        <p class="lede rv" style="margin-top:16px">A 2&ndash;3 page financial snapshot of estimated equity, mileage and warranty exposure, early replacement opportunities and three prioritized next steps. We walk you through it by phone.</p>
        <ul class="cta__pts rv"><li>Free, with no obligation</li><li>Estimates are fine; we confirm the details with you</li><li>Your largest or most urgent vehicle first, the rest of the fleet after</li></ul>
      </div>
      {FORECAST_FORM}
    </div></div></section>'''


def cta(p):
    if not p.get('cta_h'):
        return ''
    pts = '<li>One vehicle or an entire fleet, with no minimums</li><li>Any make or model, through nine company-owned dealerships and a nationwide network</li><li>Leasing, purchasing, or buying and selling a business</li>'
    return f'''<section class="sec cta" id="talk"><div class="wrap"><div class="cta__g">
      <div>
        <p class="k rv">Schedule a strategy call</p>
        <h2 class="h2 rv" style="margin-top:14px">{p["cta_h"]}</h2>
        <p class="lede rv" style="margin-top:16px">{p["cta_p"]}</p>
        <ul class="cta__pts rv">{pts}</ul>
        <p class="rv" style="margin-top:26px;font-size:.95rem">Prefer the phone? <a class="lnk" href="{PHONE_HREF}" data-cta="{p["key"]}_cta_phone">{PHONE_DISPLAY}</a></p>
      </div>
      {strategy_form(p)}
    </div></div></section>'''


def sample_parts():
    a = HOME.index('<div class="srx" id="srx"')
    b = HOME.index('</script>', HOME.index('id="sr-data"')) + len('</script>')
    markup = HOME[a:b]
    s = HOME.index("(() => {\n  const box = document.getElementById('srx')")
    e = HOME.index('/* ---------- forms', s)
    js = HOME[s:e].rstrip()
    js = js.replace('CONFIG.fleetIcons', 'FLEET_ICONS').replace('Fleet Snapshot', 'Fleet Forecast')
    i0 = HOME.index('fleetIcons: {'); i1 = HOME.index('\n  },', HOME.index("service: {", i0)) + 4
    icons = HOME[i0 + len('fleetIcons: '):i1]
    return markup, 'const FLEET_ICONS = ' + icons + ';\n' + js


JS = r'''
(() => {
  'use strict';
  const PAGE = __PAGE__;
  const $ = id => document.getElementById(id);
  const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const toParent = m => { if (inFrame) try { parent.postMessage(m, '*'); } catch (e) {} };
  const track = (event, detail) => toParent({ type: 'lp-event', event, detail: Object.assign({ page: PAGE.key }, detail || {}) });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ($('yr')) $('yr').textContent = new Date().getFullYear();

  // hero image settles in
  const ih = $('ih'); if (ih) requestAnimationFrame(() => requestAnimationFrame(() => ih.classList.add('in')));

  // reveal on scroll
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  document.querySelectorAll('.rv,.diff').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  // one FAQ open at a time
  document.addEventListener('toggle', e => { const d = e.target; if (d.tagName !== 'DETAILS' || !d.open) return; d.parentNode.querySelectorAll('details[open]').forEach(o => { if (o !== d) o.open = false; }); }, true);

  // the header (mega menu, phone menu, log in) runs in its own script below
  const mb = $('mb');
  const closeMenu = () => { mb.classList.remove('is-open'); const b = mb.querySelector('.mb__menu'); if (b) b.setAttribute('aria-expanded', 'false'); };

  const go = id => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); };

  // links: other pages go through the page code (so Wix changes the page); anchors on this page scroll
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.dataset.cta) track('cta_click', { label: a.dataset.cta });
    const h = a.getAttribute('href') || '';
    if (a.hasAttribute('data-nav')) {
      e.preventDefault(); closeMenu();
      const [pq, hash] = h.split('#'), [path, qs] = pq.split('?'), sec = hash || new URLSearchParams(qs || '').get('go');
      if (path === PAGE.path) { if (sec) go(sec); else scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
      const dest = hash ? path + '?go=' + encodeURIComponent(hash) : path;
      if (inFrame) toParent({ type: 'lp-nav', path: dest }); else location.href = dest;
      return;
    }
    if (h.startsWith('#') && h.length > 1 && document.getElementById(h.slice(1))) { e.preventDefault(); closeMenu(); go(h.slice(1)); }
  });

  // lead forms: same message and fields as the home page, so they land in the same Leads collection
  const digits = s => String(s || '').replace(/\D/g, '');
  const RULES = {
    name: v => v.trim().length > 1 || 'Enter your name.',
    company: v => v.trim().length > 1 || 'Enter your company name.',
    phone: v => { const d = digits(v); return (d.length === 10 || (d.length === 11 && d[0] === '1')) || 'Enter a 10-digit US mobile number.'; },
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter an email address like name@company.com.',
    vehicle: v => v.trim().length > 3 || 'Enter the year, make and model.',
    mileage: v => digits(v).length > 0 || 'Enter the current mileage.',
    annual_miles: v => digits(v).length > 0 || 'Enter roughly how many miles it drives a year.',
    payoff: v => digits(v).length > 0 || 'Enter an approximate payoff. A rough figure is fine.',
    vehicle_count: v => !!v || 'Choose how many vehicles you run.',
    timing: v => !!v || 'Choose one.'
  };
  const pending = {};
  let utm = {};
  try { utm = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => k.startsWith('utm_'))); } catch (e) {}
  document.querySelectorAll('.form[data-form]').forEach(wrap => {
    const f = wrap.querySelector('form'), fail = wrap.querySelector('.fail'), btn = f.querySelector('button[type=submit]'), label = btn.querySelector('span').textContent, kind = wrap.dataset.form;
    const finish = ok => {
      btn.disabled = false; btn.querySelector('span').textContent = label;
      if (ok) { wrap.classList.add('is-done'); wrap.querySelector('.done').focus(); track('lead_submit', { form: kind }); }
      else fail.textContent = 'That didn’t go through. Please try again, or call us at ' + PAGE.phone + '.';
    };
    f.addEventListener('submit', e => {
      e.preventDefault(); fail.textContent = '';
      const data = Object.fromEntries(new FormData(f)); let ok = true;
      [...f.elements].forEach(el => {
        if (!el.name || !RULES[el.name] || !el.required) return;
        const r = RULES[el.name](String(data[el.name] || '')), box = el.closest('.f');
        box.classList.toggle('bad', r !== true); box.querySelector('.err').textContent = r === true ? '' : r;
        if (r !== true && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      data.changing = '[' + PAGE.nav + '] ' + (data.changing || '');
      btn.disabled = true; btn.querySelector('span').textContent = 'Sending…';
      if (!inFrame) { setTimeout(() => finish(true), 500); return; }
      const id = kind + '-' + Date.now(); pending[id] = finish;
      toParent({ type: 'lp-lead', id, form: kind, data, hc: window.__hc ? window.__hc(f) : null, page: PAGE.key, ts: new Date().toISOString(), utm });
      setTimeout(() => { if (pending[id]) { delete pending[id]; finish(false); } }, 12000);
    });
  });

  addEventListener('message', e => {
    const m = e.data || {};
    if (m.type === 'lp-lead-ack' && pending[m.id]) { const fn = pending[m.id]; delete pending[m.id]; fn(!!m.ok); }
    if (m.type === 'site-go' && m.id) setTimeout(() => go(String(m.id)), 150);
  });

  // outside Wix, ?go=<section> or #<section> jumps there (handy for previews)
  const q = new URLSearchParams(location.search).get('go'); if (q) setTimeout(() => go(q), 200);
  toParent({ type: 'site-hello', page: PAGE.key });
})();
'''


def build_page(p, sample):
    if p.get('raw'):
        return p['raw']
    talk = '#talk' if p.get('cta_h') else '/contact'
    body = p['body']
    if p.get('forecast'):
        body = body.replace('<!--FORECAST-->', FORECAST_SEC)
    c = cta(p)
    if '<!--CTA-->' in body:
        body = body.replace('<!--CTA-->', c)
    elif c:
        m = body.find('<section class="sec sec--tight" aria-labelledby="more-h"')
        body = body[:m] + c + body[m:] if m >= 0 else body + c
    page_js = JSON_PAGE(p)
    extra_markup, extra_js, extra_css = '', '', ''
    if p.get('sample'):
        extra_markup, sjs = sample
        extra_css = SRX_CSS
        # the sample's "Request yours" jumps to this page's forecast form; track comes from the main script scope
        extra_js = '(() => {\nconst track = (event, detail) => { try { if (window.self !== window.top) parent.postMessage({ type: "lp-event", event, detail: detail || {} }, "*"); } catch (e) {} };\n' + sjs + '\n})();'
    out = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{p["title"]}</title>
<meta name="description" content="{p["desc"]}">
<!--
  TEXAS PRO FLEET · TexasProFleet.com · {p["nav"] or "404"} page embed · {p["path"]} · v1
  Wix Studio: an HTML embed with the ID html1, full width. Paste page-code-site.js into this page's code.
  Search engines read the title, description and structured data that the page code sets, plus any native
  Wix text on the page. Messages to the page: site-hello, lp-nav {{ path }}, lp-lead, lp-event.
-->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,300..800;1,100,400&display=swap" rel="stylesheet">
<style>{BASE_CSS}{PAGE_CSS}{navkit.css()}{extra_css}{p.get('css', '')}
</style>
</head>
<body>
{navkit.markup(p['path'], talk, bool(p.get('sample')))}
<main id="main">
{hero(p)}
{body}
</main>
{footer()}
{extra_markup}
<script>{JS.replace("__PAGE__", page_js)}</script>
<script>{navkit.js(bool(p.get('sample')))}</script>
{"<script>" + extra_js + "</script>" if extra_js else ""}
{"<script>" + p["js"] + "</script>" if p.get("js") else ""}
</body>
</html>
'''
    return out


def JSON_PAGE(p):
    return json.dumps({'key': p['key'], 'path': p['path'], 'nav': p['nav'] or '404', 'phone': PHONE_DISPLAY})


def strip(s):
    s = re.sub(r'<[^>]+>', '', s)
    return html.unescape(s).replace(' ', ' ').strip()


def og_image(u):
    # social previews: Wix-hosted images as a 1200x630 crop (the logo: fitted, not cropped) instead of multi-MB originals
    if 'static.wixstatic.com/media/' in u:
        base = u.split('/v1/')[0]
        if base.lower().endswith(('.png', '.jpg', '.jpeg')):
            return base + ('/v1/fit/w_1200,h_630,al_c,q_90/og.png' if base == LOGO else '/v1/fill/w_1200,h_630,al_c,q_80/og.jpg')
    if 'images.unsplash.com' in u:
        return u.replace('&w=2000', '&w=1200&h=630')
    return u

def seo_table():
    org = {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'Texas Pro Fleet', 'url': SITE + '/', 'logo': LOGO,
           'telephone': '+1-713-715-4653', 'email': EMAIL, 'areaServed': {'@type': 'State', 'name': 'Texas'},
           'description': 'Commercial vehicle leasing and fleet strategy for growing businesses across Texas.'}
    table = {}
    for p in PAGES:
        url = SITE + p['path']
        graph = [org, {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': strip(p['title']), 'description': strip(p['desc']), 'isPartOf': {'@type': 'WebSite', 'url': SITE + '/', 'name': 'Texas Pro Fleet'}, 'publisher': {'@id': SITE + '/#org'}}]
        if p['key'] != '404':
            graph.append({'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': p['nav'], 'item': url}]})
        if p.get('service'):
            graph.append({'@type': 'Service', 'name': p['service'], 'serviceType': p['service'], 'provider': {'@id': SITE + '/#org'}, 'areaServed': {'@type': 'State', 'name': 'Texas'}, 'url': url, 'description': strip(p['desc'])})
        if p['key'] == 'contact':
            graph.append({'@type': 'ContactPage', 'url': url, 'name': 'Contact Texas Pro Fleet'})
        if p['key'] == 'about':
            graph.append({'@type': 'AboutPage', 'url': url, 'name': 'About Texas Pro Fleet'})
        if p.get('faqs'):
            graph.append({'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': strip(q), 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in p['faqs']]})
        table[p['path'].strip('/')] = {'key': p['key'], 'title': strip(p['title']), 'description': strip(p['desc']), 'noindex': p['key'] == '404',
                                       'og': {'title': strip(p['title']), 'description': strip(p['desc']), 'image': og_image(p.get('img') or LOGO), 'url': url},
                                       'ld': {'@context': 'https://schema.org', '@graph': graph}}
    return table


PAGE_CODE = r'''// =====================================================================
// TEXAS PRO FLEET · SITE PAGES · page code (Velo) · v2
// Paste this SAME code into the page code of EACH of these pages:
//   /commercial-leasing  /fleet-strategy  /fleet-reports  /about  /contact
//   /business-transitions  /privacy-policy  /terms  and the 404 (Page not found) page
// Each page has one HTML embed with the ID  html1  showing that page's embed file.
// It sets the page's search title, description, social preview and structured data,
// moves between pages, and saves form leads into the same Leads collection as the home page.
// Leads fields: form, name, company, phone, email, vehicleCount, timing, changing, preference,
//               vehicle, mileage, annualMiles, payoff, page, utm, submittedAt
// =====================================================================

import wixData from 'wix-data';
import wixLocationFrontend from 'wix-location-frontend';
import wixSeoFrontend from 'wix-seo-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import { submitLead } from 'backend/leadSubmit.web';

const EMBED_ID = '#html1';
const LEADS = 'Leads';

// Search title, description and structured data for every page (built from the page content)
const SEO = __SEO__;

// If a page's URL slug was left as Wix created it, it still gets the right SEO.
// (Set the slugs to the ones above so the links between pages land correctly.)
const ALIASES = {
    'about-us': 'about',
    'buying-or-selling-a-business': 'business-transitions',
    'business': 'business-transitions',
    'privacy': 'privacy-policy',
    'terms-of-use': 'terms',
    'terms-and-conditions': 'terms',
    'contact-us': 'contact',
    'reports': 'fleet-reports',
    'fleet-forecast': 'fleet-reports'
};

$w.onReady(function () {
    const embed = $w(EMBED_ID);
    const path = (wixLocationFrontend.path || []).join('/').toLowerCase();
    const seo = SEO[path] || SEO[ALIASES[path]] || SEO['404'];
    const goTo = String((wixLocationFrontend.query || {}).go || '');

    setSeo(seo);

    embed.onMessage(async (event) => {
        const msg = event.data;
        if (!msg || typeof msg !== 'object') return;
        switch (msg.type) {
            case 'site-hello':
                if (goTo) embed.postMessage({ type: 'site-go', id: goTo });
                break;
            case 'lp-nav':
            case 'ind-nav': {
                const p = String(msg.path || '/');
                if (p.startsWith('/') && !p.startsWith('//')) wixLocationFrontend.to(p);
                break;
            }
            case 'lp-lead': {
                // Checked on the server (backend/leadSubmit.web.js): human check, size caps, rate limits, then the Leads insert.
                const d = Object.assign({}, msg.data || {});
                if (!d.preference) d.preference = (msg.form === 'equity_forecast' ? 'forecast' : 'schedule');
                try {
                    const r = await submitLead({ form: msg.form || '', data: d, page: msg.page || seo.key, utm: msg.utm || {}, hc: msg.hc || null });
                    embed.postMessage({ type: 'lp-lead-ack', id: msg.id, ok: !!(r && r.ok), error: r && r.error ? r.error : '' });
                    if (r && r.ok) track('lead_submit', { form: msg.form || '', page: msg.page || seo.key });
                } catch (err) {
                    console.error('Lead submit failed', err);
                    embed.postMessage({ type: 'lp-lead-ack', id: msg.id, ok: false, error: 'server' });
                }
                break;
            }
            case 'lp-event':
                track(msg.event, msg.detail);
                break;
            default:
                break;
        }
    });
});

function setSeo(seo) {
    try {
        wixSeoFrontend.setTitle(seo.title);
        const tags = [
            { name: 'description', content: seo.description },
            { property: 'og:title', content: seo.og.title },
            { property: 'og:description', content: seo.og.description },
            { property: 'og:image', content: seo.og.image },
            { property: 'og:url', content: seo.og.url },
            { property: 'og:type', content: 'website' },
            { name: 'twitter:card', content: 'summary_large_image' }
        ];
        if (seo.noindex) tags.push({ name: 'robots', content: 'noindex' });
        wixSeoFrontend.setMetaTags(tags);
        wixSeoFrontend.setStructuredData([seo.ld]);
    } catch (e) { /* SEO is best effort; never block the page */ }
}

function track(eventName, detail) {
    try {
        wixWindowFrontend.trackEvent('CustomEvent', { eventCategory: 'site', eventAction: eventName, eventLabel: detail ? JSON.stringify(detail) : '' });
    } catch (e) { /* analytics must never block the page */ }
}
'''

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'embeds'), exist_ok=True)
    sample = sample_parts()
    for p in PAGES:
        out = build_page(p, sample)
        open(os.path.join(HERE, 'embeds', p['file']), 'w').write(out)
        print(f'{p["file"]:36s} {len(out)//1024:5d} KB')
    seo = seo_table()
    open(os.path.join(HERE, 'page-code-site.js'), 'w').write(PAGE_CODE.replace('__SEO__', json.dumps(seo, indent=4, ensure_ascii=False)))
    json.dump(seo, open(os.path.join(HERE, 'seo-pack.json'), 'w'), indent=2, ensure_ascii=False)
    print('page code + seo pack written')
