#!/usr/bin/env python3
"""Rebuild everything and refresh the ready-to-use folders.

  python3 build_all.py

Source of truth (edit these):
  homepage-embed.html                      home page embed
  industries/industries.src.html + items.json + content.py   industries embeds
  pages/content.py + pages/build_pages.py + pages/navkit.py   the 9 site pages
  portal-embed.html, report-builder-embed.html, report-page-embed.html
  backend/*.js, pagecode/*.js              Velo code

Generated (never hand-edit):
  industries/industries-embed.html, industries/pages/*.html, pages/embeds/*.html, pages/page-code-site.js
  docs/   the embeds under their final names; this folder is what GitHub Pages serves
  wix-code/  every Velo file, named for where it goes in the Wix editor
"""
import os, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
def run(cwd, *cmd):
    r = subprocess.run([sys.executable, *cmd], cwd=os.path.join(ROOT, cwd), capture_output=True, text=True)
    if r.returncode: sys.exit(f'{cwd}: {cmd} failed\n{r.stdout}{r.stderr}')
run('humancheck', 'build.py')   # backend/humanCheck.js + humancheck/client.generated.js
run('industries', 'build.py')
run('pages', 'build_pages.py')

def cp(src, dst):
    dst = os.path.join(ROOT, dst); os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(os.path.join(ROOT, src), dst)

shutil.rmtree(os.path.join(ROOT, 'docs'), ignore_errors=True)
shutil.rmtree(os.path.join(ROOT, 'wix-code'), ignore_errors=True)
os.makedirs(os.path.join(ROOT, 'docs'), exist_ok=True)
open(os.path.join(ROOT, 'docs', '.nojekyll'), 'w').close()   # serve files as-is (skip Jekyll)
shutil.copytree(os.path.join(ROOT, 'media'), os.path.join(ROOT, 'docs', 'media'))   # explainer video + poster
cp('homepage-embed.html', 'docs/home.html')
cp('industries/industries-embed.html', 'docs/industries-list.html')
cp('industries/pages/01-industry-roofing-construction.html', 'docs/industries-item.html')   # one embed serves every industry
for f in sorted(os.listdir(os.path.join(ROOT, 'pages', 'embeds'))):
    cp('pages/embeds/' + f, 'docs/' + f)
cp('portal-embed.html', 'docs/portal.html')
cp('report-builder-embed.html', 'docs/report-builder.html')
cp('report-page-embed.html', 'docs/report.html')

for f in sorted(os.listdir(os.path.join(ROOT, 'backend'))):
    cp('backend/' + f, 'wix-code/backend/' + f)
for f in sorted(os.listdir(os.path.join(ROOT, 'pagecode'))):
    cp('pagecode/' + f, 'wix-code/pages/' + f)
cp('pages/page-code-site.js', 'wix-code/pages/page-code-site.js')
cp('industries/page-code-industries.js', 'wix-code/pages/page-code-industries.js')   # source lives next to the industries builder
# human check: every served embed that has a form gets the question box (answers are checked on the server)
_hc = open(os.path.join(ROOT, 'humancheck', 'client.generated.js'), encoding='utf-8').read()
for f in sorted(os.listdir(os.path.join(ROOT, 'docs'))):
    if not f.endswith('.html'): continue
    fp = os.path.join(ROOT, 'docs', f); h = open(fp, encoding='utf-8').read()
    if ('data-form=' in h or 'id="ix-form"' in h) and '</body>' in h:
        k = h.rfind('</body>'); open(fp, 'w', encoding='utf-8').write(h[:k] + '<script>' + _hc + '</script>\n' + h[k:])
# hosted copies are for the Wix iframes only: keep search engines from indexing them as duplicates of the real pages
# public pages: Google may read them as part of the texasprofleet.com page that frames them (indexifembedded). Everything else stays fully hidden.
PUBLIC = {'home.html', 'industries-list.html', 'industries-item.html', 'page-commercial-leasing.html', 'page-fleet-strategy.html', 'page-fleet-reports.html', 'page-about.html',
          'page-contact.html', 'page-business-transitions.html', 'page-privacy-policy.html', 'page-terms.html', 'page-404.html'}
for f in os.listdir(os.path.join(ROOT, 'docs')):
    if f.endswith('.html'):
        fp = os.path.join(ROOT, 'docs', f); h = open(fp).read()
        if 'name="robots"' not in h:
            robots = 'noindex,indexifembedded' if f in PUBLIC else 'noindex,nofollow'
            h = h.replace('<head>', f'<head>\n<meta name="robots" content="{robots}">', 1)
            open(fp, 'w').write(h)
open(os.path.join(ROOT, 'docs', 'robots.txt'), 'w').write('User-agent: *\nDisallow: /\n')
print('built docs/ and wix-code/')
