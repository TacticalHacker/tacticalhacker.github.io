import os, subprocess, textwrap
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

OUT = '/home/claude/tactical-hacker-brand'
F = '/home/claude/fonts'
CHAKRA = f'{F}/fontsource-chakra-petch-5.3.1/package/files/chakra-petch-latin-700-normal.woff'
MONO = f'{F}/fontsource-jetbrains-mono-5.3.1/package/files/jetbrains-mono-latin-800-normal.woff'
INTER = f'{F}/fontsource-inter-5.3.2/package/files/inter-latin-500-normal.woff'

C = dict(charcoal='#1C1917', alabaster='#FAF9F6', coral='#F97316', mint='#10B981',
         white='#FFFFFF', stone='#57534E', stone_light='#A8A29E', sand='#E7E5E4')

# ---- polished mark geometry (radius 6 everywhere, no inner scratch lines) ----
T = 'M20,10 H58 L66,18 H100 L108,10 H128 Q134,10 134,16 V34 Q134,40 128,40 H80 V128 Q80,134 74,134 H62 Q56,134 56,128 V40 H34 V52 Q34,58 28,58 H20 Q14,58 14,52 V16 Q14,10 20,10 Z'
H = 'M92,52 H100 Q106,52 106,58 V76 H148 V96 H106 V128 Q106,134 100,134 H92 Q86,134 86,128 V58 Q86,52 92,52 Z'
W = 'M158,10 H202 Q208,10 208,16 V128 Q208,134 202,134 H154 Q148,134 148,128 V20 Z'
MX, MY, MW, MH = 8, 4, 206, 136   # crop box of the mark


def mark_group(letters, small=False):
    g = f'<path d="{T}" fill="{letters}"/><path d="{H}" fill="{letters}"/><path d="{W}" fill="{C["coral"]}"/>'
    if small:
        g += f'<circle cx="166" cy="64" r="10" fill="{C["charcoal"]}"/><circle cx="190" cy="64" r="10" fill="{C["charcoal"]}"/>'
    else:
        g += (f'<rect x="162" y="24" width="32" height="5" rx="2.5" fill="{C["white"]}"/>'
              f'<rect x="162" y="35" width="32" height="5" rx="2.5" fill="{C["white"]}"/>'
              f'<circle cx="168" cy="64" r="6.5" fill="{C["charcoal"]}"/><circle cx="188" cy="64" r="6.5" fill="{C["charcoal"]}"/>'
              f'<circle cx="198" cy="124" r="4" fill="{C["mint"]}"/>')
    return g


def svg(w, h, body, vb=None, bg=None):
    vb = vb or f'0 0 {w} {h}'
    b = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{b}{body}</svg>\n'


class Txt:
    def __init__(self, path):
        self.f = TTFont(path)
        self.gs = self.f.getGlyphSet()
        self.cmap = self.f.getBestCmap()
        self.upm = self.f['head'].unitsPerEm
        self.cap = self.f['OS/2'].sCapHeight

    def path(self, text, size, x, y, spacing_em=0.0):
        s = size / self.upm
        d, cx = [], 0.0
        for i, ch in enumerate(text):
            gname = self.cmap[ord(ch)]
            g = self.gs[gname]
            pen = SVGPathPen(self.gs)
            g.draw(TransformPen(pen, (s, 0, 0, -s, x + cx, y)))
            d.append(pen.getCommands())
            cx += g.width * s + (spacing_em * size if i < len(text) - 1 else 0)
        return ' '.join(d), cx

    def cap_h(self, size):
        return self.cap * size / self.upm


chakra, mono, inter = Txt(CHAKRA), Txt(MONO), Txt(INTER)


def wordmark(x, cy, size, word_color):
    """'>_ TACTICAL HACKER' centred vertically on cy; returns (svg, width)."""
    base = cy + chakra.cap_h(size) / 2
    p1, w1 = mono.path('>_', size, x, base)
    gap = size * 0.4
    p2, w2 = chakra.path('TACTICAL HACKER', size, x + w1 + gap, base, spacing_em=0.12)
    return (f'<path d="{p1}" fill="{C["coral"]}"/><path d="{p2}" fill="{word_color}"/>', w1 + gap + w2)


def placed_mark(x, y, h, letters, small=False):
    s = h / MH
    return f'<g transform="translate({x},{y}) scale({s}) translate({-MX},{-MY})">{mark_group(letters, small)}</g>', MW * s


def horizontal(letters, word_color, mark_h=136, size=44):
    m, mw = placed_mark(0, 0, mark_h, letters)
    gap = mark_h * 0.26
    wm, ww = wordmark(mw + gap, mark_h / 2, size * mark_h / 136, word_color)
    return m + wm, mw + gap + ww, mark_h


def stacked(letters, word_color, mark_h=272, size=40):
    _, ww = wordmark(0, 0, size, word_color)
    mw = MW * mark_h / MH
    W_ = max(mw, ww)
    m, _ = placed_mark((W_ - mw) / 2, 0, mark_h, letters)
    wm, _ = wordmark((W_ - ww) / 2, mark_h + 36 + chakra.cap_h(size) / 2, size, word_color)
    return m + wm, W_, mark_h + 36 + chakra.cap_h(size) + 4


def write(rel, content):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(content)
    return p


def png(svg_rel, png_rel, w=None, h=None):
    src = os.path.join(OUT, svg_rel)
    dst = os.path.join(OUT, png_rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    cmd = ['rsvg-convert', src, '-o', dst]
    if w: cmd += ['-w', str(w)]
    if h: cmd += ['-h', str(h)]
    subprocess.run(cmd, check=True)


os.makedirs(OUT, exist_ok=True)

# ---- SVG masters ----
vb = f'{MX} {MY} {MW} {MH}'
write('svg/mark-on-dark.svg', svg(MW * 4, MH * 4, mark_group(C['alabaster']), vb))
write('svg/mark-on-light.svg', svg(MW * 4, MH * 4, mark_group(C['charcoal']), vb))
write('svg/mark-small-on-dark.svg', svg(MW, MH, mark_group(C['alabaster'], True), vb))
write('svg/mark-small-on-light.svg', svg(MW, MH, mark_group(C['charcoal'], True), vb))
for name, letters, word in [('on-dark', C['alabaster'], C['alabaster']), ('on-light', C['charcoal'], C['charcoal'])]:
    body, w, h = horizontal(letters, word)
    pd = 16
    write(f'svg/logo-horizontal-{name}.svg', svg(round(w + 2*pd), round(h + 2*pd), body, f'{-pd} {-pd} {w + 2*pd:.1f} {h + 2*pd:.1f}'))
    body, w, h = stacked(letters, word)
    pd = 28
    write(f'svg/logo-stacked-{name}.svg', svg(round(w + 2*pd), round(h + 2*pd), body, f'{-pd} {-pd} {w + 2*pd:.1f} {h + 2*pd:.1f}'))

# ---- transparent PNGs ----
for n in ['mark-on-dark', 'mark-on-light']:
    png(f'svg/{n}.svg', f'png/{n}-1024.png', w=1024)
    png(f'svg/{n}.svg', f'png/{n}-512.png', w=512)
for n in ['logo-horizontal-on-dark', 'logo-horizontal-on-light', 'logo-stacked-on-dark', 'logo-stacked-on-light']:
    png(f'svg/{n}.svg', f'png/{n}-2000w.png', w=2000)


# ---- avatars (square, circle-crop safe) ----
def avatar(size, rel):
    mh = size * 0.40
    m, mw = placed_mark((size - MW * mh / MH) / 2, (size - mh) / 2, mh, C['alabaster'])
    write(rel, svg(size, size, m, bg=C['charcoal']))

avatar(800, 'social/youtube-avatar-800.svg'); png('social/youtube-avatar-800.svg', 'social/youtube-avatar-800.png')
avatar(500, 'social/github-avatar-500.svg'); png('social/github-avatar-500.svg', 'social/github-avatar-500.png')


# ---- favicons ----
def fav(size, rel, radius=True):
    mh = size * 0.54
    m, _ = placed_mark((size - MW * mh / MH) / 2, (size - mh) / 2, mh, C['alabaster'], small=True)
    r = size * 0.22 if radius else 0
    body = f'<rect width="{size}" height="{size}" rx="{r}" fill="{C["charcoal"]}"/>' + m
    write(rel, svg(size, size, body))

fav(64, 'favicon/favicon.svg')
for s in (16, 32, 48):
    png('favicon/favicon.svg', f'favicon/favicon-{s}.png', w=s)
fav(180, 'favicon/apple-touch-icon.svg', radius=False)
png('favicon/apple-touch-icon.svg', 'favicon/apple-touch-icon.png')
subprocess.run(['convert'] + [f'{OUT}/favicon/favicon-{s}.png' for s in (16, 32, 48)] + [f'{OUT}/favicon/favicon.ico'], check=True)
os.remove(f'{OUT}/favicon/apple-touch-icon.svg')

TAGLINE = 'Production-ready templates for Node/AWS and Java/Spring'


def centered_lockup(Wd, Hd, mark_h, tag_size, cy, url=None):
    body, w, h = horizontal(C['alabaster'], C['alabaster'], mark_h=mark_h, size=44)
    x0, y0 = (Wd - w) / 2, cy - h / 2
    out = f'<g transform="translate({x0:.1f},{y0:.1f})">{body}</g>'
    tp, tw = inter.path(TAGLINE, tag_size, 0, 0)
    ty = y0 + h + tag_size * 2.0
    out += f'<path transform="translate({(Wd - tw) / 2:.1f},{ty:.1f})" d="{tp}" fill="{C["stone_light"]}"/>'
    if url:
        up, uw = mono.path(url, tag_size * 0.8, 0, 0)
        out += f'<path transform="translate({(Wd - uw) / 2:.1f},{ty + tag_size * 1.9:.1f})" d="{up}" fill="{C["coral"]}"/>'
    return out


# ---- OG image 1200x630 ----
og = centered_lockup(1200, 630, 150, 30, 270, url='github.com/TacticalHacker')
og = f'<rect x="0" y="618" width="1200" height="12" fill="{C["coral"]}"/>' + og
write('social/og-image-1200x630.svg', svg(1200, 630, og, bg=C['charcoal']))
png('social/og-image-1200x630.svg', 'social/og-image-1200x630.png')

# ---- YouTube banner 2560x1440 (safe area 1546x423 centred) ----
bn = centered_lockup(2560, 1440, 220, 40, 690)
write('social/youtube-banner-2560x1440.svg', svg(2560, 1440, bn, bg=C['charcoal']))
png('social/youtube-banner-2560x1440.svg', 'social/youtube-banner-2560x1440.png')
# safe-area preview for checking only
prev = bn + f'<rect x="{(2560 - 1546) / 2}" y="{(1440 - 423) / 2}" width="1546" height="423" fill="none" stroke="{C["mint"]}" stroke-width="4" stroke-dasharray="16 12"/>'
write('/home/claude/check/banner-safe.svg', svg(2560, 1440, prev, bg=C['charcoal']))

write('README.md', textwrap.dedent(f'''\
    # Tactical Hacker — brand assets

    ## Colours
    | Role | Name | Hex |
    |---|---|---|
    | Canvas background | Warm Alabaster | `#FAF9F6` |
    | Card / surface | Pure White | `#FFFFFF` |
    | Primary ink, dark backgrounds | Deep Charcoal | `#1C1917` |
    | Muted ink | Warm Stone | `#57534E` |
    | Primary accent, tower, `>_` | Warm Coral | `#F97316` |
    | Secondary pop, status dot | Soft Mint | `#10B981` |
    | Borders | Light Sand | `#E7E5E4` |

    ## Fonts
    - Wordmark: **Chakra Petch 700**, tracking +0.12em (outlined to paths in the SVGs)
    - `>_` prompt: **JetBrains Mono 800**
    - Body / taglines: **Inter**

    ## Which file where
    | Use | File |
    |---|---|
    | YouTube profile picture | `social/youtube-avatar-800.png` |
    | YouTube channel banner | `social/youtube-banner-2560x1440.png` |
    | GitHub org avatar | `social/github-avatar-500.png` |
    | Website favicon | `favicon/favicon.ico`, `favicon/favicon.svg`, `favicon/apple-touch-icon.png` |
    | Link previews (`og:image`) | `social/og-image-1200x630.png` |
    | Site header, README header | `svg/logo-horizontal-on-dark.svg` / `-on-light.svg` |
    | Video intro, merch | `svg/logo-stacked-*.svg`, `svg/mark-*.svg` |
    | Below ~48 px | `svg/mark-small-*.svg` (no slots or status dot) |

    "on-dark" = alabaster letters for charcoal backgrounds; "on-light" = charcoal letters for alabaster/white backgrounds.

    ## Website `<head>`
    ```html
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <meta property="og:image" content="https://<your-domain>/og-image-1200x630.png">
    ```

    ## Rules
    - Keep clear space around the mark of at least the tower's width.
    - The tower is always coral; letters are charcoal or alabaster only.
    - Do not add gradients, glows or outlines.
    '''))
print('done')
