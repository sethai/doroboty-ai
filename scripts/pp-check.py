#!/usr/bin/env python3
r"""Run the Panel & Piksel skill checks against the running dev server (npm run dev).

Usage (from the repository root):
  python3 scripts/pp-check.py check  [--persona ID] [--split-system] <check_screen.py args…>
  python3 scripts/pp-check.py render [--persona ID] <render_check.py args…>

--persona ID     The skill scripts start a fresh Chrome profile, so role-gated hash routes render the person
                 picker. The persona is chosen in the app's own picker / localStorage state before each check.
                 IDs: candidate-anna, candidate-marek, employer-brightlabs, employer-northstar, operator.
--split-system   Vite dev injects host + system CSS as one <style>; check_screen.py then treats it as inlined
                 system CSS and skips every host and screen rule. This links the system files from
                 src/panel-piksel/ as files, src/app/pp-*.css as screen CSS and the host CSS compiled without
                 the system (.pp-check/host.css, git-ignored) as a separate sheet; add
                 `--ignore-file 'pp-check/host\.css'` to see the migrated screen without host noise.

Skill files (~/.claude/skills/panel-piksel-ui/scripts) are imported, never modified. Routes: docs/pp-trasy*.txt,
baseline: docs/pp-baseline.json, migration notes: docs/tasks/panel-piksel-migration.md.
"""
import json, os, sys, tempfile

SKILL = os.path.expanduser('~/.claude/skills/panel-piksel-ui/scripts')
sys.path.insert(0, SKILL)
import render_check  # noqa: E402

KEY = 'doroboty.prototype.v1'
mode, args = sys.argv[1], sys.argv[2:]
persona = None
split = '--split-system' in args
if split:
    args.remove('--split-system')
ROOT = os.getcwd()
if split:
    import re as _re0
    src = open(os.path.join(ROOT, 'src/app/globals.css'), encoding='utf-8').read()
    src = _re0.sub(r'@import "\.\./panel-piksel/[^"]+";\n', '', src)
    src = _re0.sub(r'@import "tailwindcss"( source\("[^"]*"\))?;', lambda m: '@import "tailwindcss" source("%s/src");' % ROOT, src)
    src = _re0.sub(r'@import "\./([^"]+)"', lambda m: '@import "%s/src/app/%s"' % (ROOT, m.group(1)), src)
    src = src.replace('@import "../../tokens.css"', '@import "%s/tokens.css"' % ROOT)
    src = _re0.sub(r'url\("\.\./\.\./', 'url("%s/' % ROOT, src)
    os.makedirs(os.path.join(ROOT, '.pp-check'), exist_ok=True)
    open(os.path.join(ROOT, '.pp-check/host.css'), 'w', encoding='utf-8').write(src)
if '--persona' in args:
    i = args.index('--persona')
    persona = args[i + 1]
    del args[i:i + 2]

_goto = render_check.CDP.goto


def goto(self, url, wait_sel=None):
    _goto(self, url, None)
    if persona:
        if not self.eval('!!localStorage.getItem(%s)' % json.dumps(KEY)):
            # Nothing persisted yet: choose the persona in the app's own picker.
            order = ['candidate-anna', 'candidate-marek', 'employer-brightlabs', 'employer-northstar', 'operator']
            _goto(self, url.split('#')[0] + '#/auth/sign-in', 'main h1')
            self.eval('[...document.querySelectorAll("main button")].filter(b => b.textContent.startsWith("Wejdź jako"))[%d].click()'
                      % order.index(persona))
            self.eval('new Promise(r => setTimeout(r, 800))')
        changed = self.eval(
            '(() => { const raw = localStorage.getItem(%s); if (!raw) return "missing";'
            ' const s = JSON.parse(raw); if (s.activePersonId === %s) return false;'
            ' s.activePersonId = %s; localStorage.setItem(%s, JSON.stringify(s)); return true; })()'
            % (json.dumps(KEY), json.dumps(persona), json.dumps(persona), json.dumps(KEY)))
        if changed == 'missing':
            raise RuntimeError('brak stanu aplikacji w localStorage')
        if changed:
            self.send('Page.reload', {})
            self.eval('new Promise(r => setTimeout(r, 1200))')
    _goto(self, url, wait_sel)


render_check.CDP.goto = goto

if mode == 'render':
    sys.argv = ['render_check.py'] + args
    render_check.main()
elif mode == 'check':
    import check_screen

    _shared = {}

    def render_dom(url, tmp):
        cdp = _shared.get('cdp')
        if cdp is None:
            cdp = _shared['cdp'] = render_check.CDP(render_check.find_chrome(), tempfile.mkdtemp())
        cdp.send('Emulation.setDeviceMetricsOverride', {'width': 1280, 'height': 900, 'deviceScaleFactor': 1, 'mobile': False})
        cdp.goto(url, 'main h1')
        out = cdp.eval('"<!DOCTYPE html>" + document.documentElement.outerHTML')
        if '<base ' not in out:
            import re
            out = re.sub(r'(<head[^>]*>)', r'\1<base href="%s">' % url, out, count=1)
        if split:
            # Vite dev serves host + system CSS as one <style>; check_screen would treat it as inlined system
            # and skip every host/screen rule. Link the system files as files and host CSS (compiled without the
            # system, .pp-check/host.css) as a separate sheet.
            import re as _re
            sysdir = os.path.join(ROOT, 'src/panel-piksel')
            links = ''.join('<link rel="stylesheet" href="%s">' % os.path.join(sysdir, n)
                            for n in ('fonts.css', 'tokens.css', 'components.css', 'icons.css'))
            import glob as _glob
            links += ''.join('<link rel="stylesheet" href="%s">' % f for f in sorted(_glob.glob(os.path.join(ROOT, 'src/app/pp-*.css'))))
            links += '<link rel="stylesheet" href="%s">' % (url.split('#')[0].rstrip('/') + '/.pp-check/host.css?direct')
            out, n = _re.subn(r'<style[^>]*data-vite-dev-id="[^"]*globals\.css"[^>]*>.*?</style>', lambda m: links, out, count=1, flags=_re.S)
            if n != 1:
                raise RuntimeError('nie znaleziono arkusza globals.css w DOM')
        path = os.path.join(tmp, ''.join(c if c.isalnum() else '-' for c in url)[-80:] + '.html')
        open(path, 'w', encoding='utf-8').write(out)
        return path

    check_screen.render_dom = render_dom
    sys.argv = ['check_screen.py'] + args
    try:
        check_screen.main()
    finally:
        if _shared.get('cdp'):
            _shared['cdp'].close()
else:
    sys.exit('mode: check | render')
