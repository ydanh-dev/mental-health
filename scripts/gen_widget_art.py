"""Sinh nhân vật widget Solen (kiểu mặt A: mắt bầu dục có chấm sáng). Chạy: python3 scripts/gen_widget_art.py"""
import math, os, re

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'widget')
INK, BLUSH = '#4A3426', '#F28F8A'

def st(d, w=7): return f'<path d="{d}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
def star(x, y, s=1, c='#F6C97A'): return f'<path d="M{x} {y-12*s} l{3*s} {9*s} l{9*s} {3*s} l-{9*s} {3*s} l-{3*s} {9*s} l-{3*s} -{9*s} l-{9*s} -{3*s} l{9*s} -{3*s}z" fill="{c}"/>'
def heart(x, y, s=1): return f'<path d="M{x} {y+14*s} c-{22*s} -{14*s} -{20*s} -{34*s} -{6*s} -{34*s} c{4*s} 0 {6*s} {3*s} {6*s} {6*s} c0 -{3*s} {2*s} -{6*s} {6*s} -{6*s} c{14*s} 0 {16*s} {20*s} -{6*s} {34*s}z" fill="{BLUSH}"/>'
def hand(x, y): return f'<circle cx="{x}" cy="{y}" r="22" fill="#E49A68"/>'
def rays(n=12, a0=0, a1=2*math.pi, cy=205):
    return ''.join(f'<line x1="{200+118*math.cos(a):.1f}" y1="{cy+118*math.sin(a):.1f}" x2="{200+140*math.cos(a):.1f}" y2="{cy+140*math.sin(a):.1f}" stroke="#F2B382" stroke-width="10" stroke-linecap="round"/>' for a in [a0+(a1-a0)*i/n for i in range(n)])
def cheeks(y=228, dx=54, op=0.5): return f'<ellipse cx="{200-dx}" cy="{y}" rx="19" ry="12" fill="{BLUSH}" opacity="{op}"/><ellipse cx="{200+dx}" cy="{y}" rx="19" ry="12" fill="{BLUSH}" opacity="{op}"/>'
def oval(x, y=196, ry=14, hl=True): return f'<ellipse cx="{x}" cy="{y}" rx="9" ry="{ry}" fill="{INK}"/>' + (f'<circle cx="{x+3}" cy="{y-ry*0.45:.0f}" r="4" fill="#fff"/><circle cx="{x-3}" cy="{y+ry*0.5:.0f}" r="2" fill="#fff"/>' if hl else '')
def lid(x): return f'<ellipse cx="{x}" cy="202" rx="10" ry="9" fill="{INK}"/><path d="M{x-14} 196 h28" stroke="#E9A97A" stroke-width="14"/><path d="M{x-14} 196 h28" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
brows = st('M156 184 L186 174', 6) + st('M244 184 L214 174', 6)
big = f'<path d="M176 224 q24 40 48 0z" fill="#8A3F36"/><path d="M190 240 q10 -9 20 0 q-4 8 -10 8 q-6 0 -10 -8z" fill="{BLUSH}"/>'
d_small = f'<path d="M188 224 h24 q-2 18 -12 18 q-10 0 -12 -18z" fill="#8A3F36"/>'
smile = st('M186 234 q14 10 28 0')
soft = st('M186 240 q14 -8 28 0')
yawn = '<ellipse cx="200" cy="240" rx="9" ry="12" fill="#8A3F36"/>'
o = '<circle cx="200" cy="238" r="8" fill="#8A3F36"/>'
closed = st('M158 198 q12 12 24 0', 6) + st('M218 198 q12 12 24 0', 6)
eyes = lambda ry=14, hl=True: oval(170, 196, ry, hl) + oval(230, 196, ry, hl)

DEFS = '<defs><radialGradient id="h" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FBD9B0" stop-opacity="0.75"/><stop offset="0.6" stop-color="#FBD9B0" stop-opacity="0.25"/><stop offset="1" stop-color="#FBD9B0" stop-opacity="0"/></radialGradient><radialGradient id="b" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#F6BE8E"/><stop offset="1" stop-color="#E9A97A"/></radialGradient><radialGradient id="m" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#F1E9CF" stop-opacity="0.5"/><stop offset="1" stop-color="#F1E9CF" stop-opacity="0"/></radialGradient></defs>'
def svg(body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">{DEFS}{body}</svg>'
def sun(face, before='', after='', halo=True):
    glow = '<circle cx="200" cy="205" r="190" fill="url(#h)"/>' if halo else ''
    return svg(f'{glow}{before}<circle cx="200" cy="205" r="104" fill="url(#b)"/>{cheeks()}{face}{after}')

def cloud(face, drops=''):
    sunb = '<circle cx="296" cy="130" r="46" fill="url(#b)"/>'
    c = '<g fill="#BBD6E4"><circle cx="146" cy="225" r="58"/><circle cx="214" cy="198" r="72"/><circle cx="272" cy="232" r="50"/><rect x="146" y="225" width="126" height="57"/></g>'
    return svg(f'{sunb}<g transform="translate(-30 -22) scale(1.15)">{c}{face}{drops}</g>')
cch = f'<ellipse cx="146" cy="240" rx="19" ry="12" fill="{BLUSH}" opacity="0.4"/><ellipse cx="262" cy="240" rx="19" ry="12" fill="{BLUSH}" opacity="0.4"/>'
def ceyes(ry=13): return oval(176, 222, ry) + oval(232, 222, ry)
def moon(face, extra=''):
    return svg(f'<circle cx="200" cy="205" r="190" fill="url(#m)"/><mask id="cut"><rect width="400" height="400" fill="#fff"/><circle cx="262" cy="170" r="92" fill="#000"/></mask><circle cx="190" cy="215" r="104" fill="#F1E9CF" mask="url(#cut)"/>{face}{extra}')
mcheek = f'<ellipse cx="140" cy="238" rx="15" ry="9" fill="{BLUSH}" opacity="0.4"/>'
Z = lambda x, y, s: st(f'M{x} {y} h{16*s} l-{16*s} {16*s} h{16*s}', 5).replace(INK, '#F1E9CF')

S = {
 'sun_joy': sun(eyes(16) + big, rays(), star(66,110,1.3)+star(338,120)+star(318,300,0.9)),
 'sun_happy': sun(eyes() + d_small),
 'sun_calm': sun(eyes(12, False) + smile),
 'sun_tired': sun(lid(170) + lid(230) + yawn, '', st('M286 160 q10 -4 16 4', 5) + '<path d="M296 176 q-6 12 0 16 q6 -4 0 -16z" fill="#9BD0EA"/>'),
 'sun_tender': sun(eyes(13) + brows + soft, '', heart(310,150,0.9)),
 'sun_hug': sun(eyes(13) + st('M186 236 q14 8 28 0'), '', heart(200,284,1.3)+hand(158,272)+hand(242,272)),
 'sun_wave': sun(eyes() + d_small, '', hand(298,158) + st('M336 118 l12 -10 M342 148 l16 0 M334 178 l12 10', 5)),
 'sun_breathe': sun(closed + o, '', '<g fill="none" stroke="#B9DCD3" stroke-width="5"><circle cx="200" cy="205" r="130" opacity="0.7"/><circle cx="200" cy="205" r="152" opacity="0.4"/></g>'),
 'sun_proud': sun(eyes(16) + big, rays(), hand(132,284)+star(70,100)+star(336,330,1.2)),
 'sun_sunrise': svg('<defs><clipPath id="cl"><rect width="400" height="290"/></clipPath></defs><circle cx="200" cy="290" r="190" fill="url(#h)"/><g clip-path="url(#cl)">' + rays(9, math.pi*1.05, math.pi*1.95, 290).replace('cy','cy') + '<circle cx="200" cy="290" r="104" fill="url(#b)"/>' + cheeks(268) + oval(170,238,12) + oval(230,238,12) + st('M184 266 q16 12 32 0') + '</g><path d="M0 290 q100 -28 200 -6 t200 -4 V400 H0z" fill="#BFDCD1"/><path d="M0 330 q120 -26 220 -4 t180 -6 V400 H0z" fill="#A8CFC2"/>'),
 'cloud_calm': cloud(cch + ceyes() + st('M190 248 q14 10 28 0')),
 'cloud_rain': cloud(cch + ceyes(12) + st('M164 204 L190 196', 5) + st('M244 204 L218 196', 5) + st('M192 252 q12 -7 24 0'), ''.join(f'<path d="M{x} {y} q-7 12 0 18 q7 -6 0 -18z" fill="#8EC5E8"/>' for x,y in ((140,306),(200,322),(260,306),(170,350),(230,352)))),
 'moon_sleepy': moon(st('M150 216 q12 14 26 0') + mcheek, star(300,110)+star(96,120,0.8)),
 'moon_zzz': moon(st('M150 216 q12 14 26 0') + mcheek + st('M142 258 q10 8 20 0', 5), Z(290,96,1)+Z(322,66,0.7)),
 'moon_awake': moon(oval(160,214,13) + st('M144 248 q10 7 20 0', 5) + mcheek, star(300,110)+star(96,130,0.8)+star(330,250,0.7)),
 'moon_tender': moon(oval(160,214,12) + st('M144 200 L172 192', 5) + st('M148 248 q10 -6 20 0', 5) + mcheek, heart(310,120,0.8)+star(96,130,0.7)),
}

# Nhân vật "cỏ": một mầm cỏ nhỏ ngồi trên gò đất, dùng cho Home thỉnh thoảng thay mặt trời.
_blades = ''.join(f'<path d="{d}" fill="{c}"/>' for d, c in [
    ('M168 200 Q158 135 148 104 Q186 138 192 200Z', '#5A9A8A'),
    ('M198 196 Q204 112 226 84 Q224 142 216 196Z', '#7BB5A5'),
    ('M232 200 Q250 146 278 130 Q258 170 246 202Z', '#5A9A8A'),
])
S['grass_sprout'] = svg(
    '<circle cx="200" cy="215" r="170" fill="url(#h)"/>' + _blades
    + '<path d="M84 290 Q84 192 200 192 Q316 192 316 290 Q316 340 200 340 Q84 340 84 290Z" fill="#8CC2B2"/>'
    + cheeks(268, 58) + oval(170, 252, 14) + oval(230, 252, 14)
    + f'<path d="M188 276 h24 q-2 16 -12 16 q-10 0 -12 -16z" fill="#8A3F36"/>'
)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(('.svg', '.png')):
            os.remove(os.path.join(OUT, f))
    for n, v in S.items():
        open(os.path.join(OUT, n + '.svg'), 'w', encoding='utf-8').write(v)
        # Bản dùng trong app: bỏ quầng sáng nền vì quầng đó lộ thành một đĩa phẳng trên nền tối.
        flat = re.sub(r'<circle[^>]*fill="url\(#(?:h|m)\)"[^>]*/>', '', v)
        open(os.path.join(OUT, 'ui_' + n + '.svg'), 'w', encoding='utf-8').write(flat)
    names = list(S); cell, gap, cols = 240, 12, 4
    side = cols * (cell + gap) + gap
    out = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {side} {side}" width="{side}" height="{side}"><rect width="{side}" height="{side}" fill="#fff"/>'
    for i, n in enumerate(names):
        inner = re.sub(r'<svg[^>]*>|</svg>', '', S[n])
        inner = re.sub(r'id="(\w+)"', lambda k: f'id="{k.group(1)}{i}"', inner)
        inner = re.sub(r'url\(#(\w+)\)', lambda k: f'url(#{k.group(1)}{i})', inner)
        x, y = gap + (i % cols) * (cell + gap), gap + (i // cols) * (cell + gap)
        out += f'<g transform="translate({x} {y})"><clipPath id="c{i}"><rect width="{cell}" height="{cell}" rx="28"/></clipPath><rect width="{cell}" height="{cell}" rx="28" fill="{"#12201C" if n.startswith("moon") else "#F6F4EE"}"/><g clip-path="url(#c{i})"><g transform="scale({cell/400})">{inner}</g></g></g>'
    open(os.path.join(OUT, 'preview.svg'), 'w').write(out + '</svg>')
