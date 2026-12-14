"""Builds the industry embeds: industries-embed.html (the list of all industries) and one file per industry
(pages/NN-industry-<slug>.html) that opens on that industry. All share the same design and built-in content.
The header (promo bar, menu bar, mega menu, log in, phone menu) is the home page's, via ../pages/navkit.py."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'pages'))
import navkit

os.chdir(HERE)
src = open('industries.src.html').read()

# 1) styles: drop the simple menu bar, add the home page header + mega menu
a, b = src.index('/* ---------- menu bar ---------- */'), src.index('/* ---------- list page ---------- */')
src = src[:a] + src[b:]
src = src.replace('</style>', navkit.css() + '\n</style>', 1)

# 2) markup: the home page header
a = src.index('<header class="mb" id="mb">'); b = src.index('</header>', a) + len('</header>')
src = src[:a] + navkit.markup('/industries', '#talk', False) + src[b:]

# 3) scripts: the old burger gives way to the header scripts
old = """  const mb = $('mb'), burger = mb.querySelector('.mb__burger');
  burger.addEventListener('click', () => { const o = mb.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });"""
new = """  const mb = $('mb');
  const closeMenu = () => { mb.classList.remove('is-open'); const b = mb.querySelector('.mb__menu'); if (b) b.setAttribute('aria-expanded', 'false'); };"""
assert src.count(old) == 1; src = src.replace(old, new)
assert src.count("mb.classList.remove('open')") == 2
src = src.replace("mb.classList.remove('open')", 'closeMenu()')
src = src.replace('</body>', '<script>' + navkit.js(False) + '</script>\n</body>', 1)

items = json.load(open('items.json'))
data = json.dumps(items, ensure_ascii=False).replace('</', '<\\/')
base = src.replace('__IND_DATA__', data)
os.makedirs('pages', exist_ok=True)
open('industries-embed.html', 'w').write(base.replace("'__DEFAULT_SLUG__'", "''"))
for i, it in enumerate(items, 1):
    slug = it['data']['slug']
    open(f'pages/{i:02d}-industry-{slug}.html', 'w').write(base.replace("'__DEFAULT_SLUG__'", "'" + slug + "'"))
print('built', len(items), 'industry files')
