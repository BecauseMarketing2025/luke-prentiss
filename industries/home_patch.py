import json, re
p='homepage-embed.html'; s=open(p).read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
items=json.load(open('industries/items.json'))
IND=[{'t':x['data']['title'],'s':x['data']['slug'],'d':x['data']['cardBlurb'],'img':x['data']['heroImage'],'ic':x['data']['icon']} for x in items]
cfg_ind = "  // Industries we serve (the Industries CMS collection drives the industry pages; keep this list in step for the menu, footer and home slider)\n  industries: [\n" + ",\n".join("    "+json.dumps(x, ensure_ascii=False) for x in IND) + "\n  ],\n"
rep("  images: {\n", cfg_ind + "  images: {\n")
a=s.index("        { t: 'Roofing & construction', d: 'A vehicle plan for your next crew'")
b=s.index("      ]", a)
FEAT=['roofing-construction','hvac-plumbing-electrical','oil-gas-field-services','landscaping-lawn-care']
byslug={x['s']:x for x in IND}
cards=",\n".join("        { t: %s, d: %s, href: '/industries/%s', nav: true, img: '%s' }"%(json.dumps(byslug[k]['t']),json.dumps(byslug[k]['d']),k,byslug[k]['img']) for k in FEAT)
s=s[:a]+cards+"\n"+s[b:]
rep("      cta: { label: 'All industries', href: '/industries', nav: true },","      cta: { label: 'All 16 industries', href: '/industries', nav: true },\n      more: true,   // lists every industry in CONFIG.industries under the cards")
rep("""<small>${esc(c.d)}</small><em>Explore &rarr;</em></a>`).join('')}</div>`;""","""<small>${esc(c.d)}</small><em>Explore &rarr;</em></a>`).join('')}</div>`
        + (g.more ? `<div class="mm__more"><p>All industries we serve</p><div>${(CONFIG.industries || []).map(x => `<a href="/industries/${esc(x.s)}" data-nav data-cta="mega_${key}_list">${esc(x.t)}</a>`).join('')}</div></div>` : '');""")
CSS_MM=""".mm__more{grid-column:2/-1;margin:-4px 0 4px;padding:16px 8px 0;border-top:1px solid var(--stone)}
.mm__more p{font-size:.68rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--amber-deep);margin-bottom:8px}
.mm__more div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px 18px}
.mm__more a{font-size:.84rem;color:#33414D;text-decoration:none;padding:5px 0;border-radius:4px;transition:color .2s}
.mm__more a:hover,.mm__more a:focus-visible{color:var(--amber-deep)}
"""
rep(".mm__cards{display:grid;", CSS_MM+".mm__cards{display:grid;")
rep("const items = (g.links || g.cards || (g.features || []).map(f => Object.assign({}, f, { d: f.d }))).filter(l => !l.soon);",
    "const items = (g.more ? (CONFIG.industries || []).map(x => ({ t: x.t, d: x.d, href: '/industries/' + x.s, nav: true })) : (g.links || g.cards || (g.features || []).map(f => Object.assign({}, f, { d: f.d })))).filter(l => !l.soon);")
rep("""        <p class="ftr__t ftr__t--2">Industries</p>
        <ul>
          <li><a href="/industries/roofing-construction" data-nav>Roofing &amp; construction</a></li>
          <li><a href="/industries/hvac-plumbing-electrical" data-nav>HVAC, plumbing &amp; electrical</a></li>
          <li><a href="/industries" data-nav>All industries</a></li>
        </ul>
""","")
links="".join('<li><a href="/industries/%s" data-nav>%s</a></li>'%(x['s'],x['t'].replace('&','&amp;')) for x in IND)
rep('    <div class="ftr__base">','''    <nav class="ftr__ind" aria-label="Industries we serve">
      <p class="ftr__t">Industries we serve <a href="/industries" data-nav>See all &rarr;</a></p>
      <ul>'''+links+'''</ul>
    </nav>
    <div class="ftr__base">''')
rep(".ftr__base{display:flex", """.ftr__ind{padding:0 0 clamp(28px,5vh,48px)}
.ftr__ind .ftr__t a{margin-left:14px;color:var(--amber-2)!important;letter-spacing:.08em}
.ftr__ind ul{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px 24px;font-size:.88rem}
.ftr__ind a{color:#AEB8C0}
@media(max-width:860px){.ftr__ind ul{grid-template-columns:1fr 1fr}}
.ftr__base{display:flex""")
a=s.index('    <div class="tcs">'); b=s.index('</section>', a)
s=s[:a]+'''    <div class="isl rv" id="isl" aria-roledescription="carousel" aria-label="Industries we serve">
      <div class="isl__track" id="isl-track" tabindex="0"></div>
      <div class="isl__bar"><a class="isl__all" href="/industries" data-nav data-cta="trade_all">See all 16 industries <i aria-hidden="true"></i></a><div class="isl__prog"><i id="isl-prog"></i></div><div class="isl__nav"><button type="button" aria-label="Previous industries"></button><button type="button" aria-label="Next industries"></button></div></div>
    </div>
  </div>
'''+s[b:]
CSS_ISL=open('industries/isl.css').read()
rep(".tcs{display:grid;", CSS_ISL+".tcs{display:grid;")
JS_ISL=open('industries/isl.js').read()
rep("/* ---------- FAQ: only one answer open at a time ---------- */", JS_ISL+"/* ---------- FAQ: only one answer open at a time ---------- */")
s=s.replace('v42 (oversight: no title chip on the photo)','v43 (16 industries: mega menu, footer and a sliding industry strip)')
open(p,'w').write(s)
print('ok')
