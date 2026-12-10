"""Sinh nhân vật mặt trời cho widget: 3 kiểu mặt (A, B, C) x 5 trạng thái. Chạy: python3 scripts/gen_widget_art.py"""
import math, os, re

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'widget')
INK, BLUSH, CHEEK = '#4A3426', '#F28F8A', 0.5

def st(d, w=7): return f'<path d="{d}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
def star(x, y, s=1): return f'<path d="M{x} {y-12*s} l{3*s} {9*s} l{9*s} {3*s} l-{9*s} {3*s} l-{3*s} {9*s} l-{3*s} -{9*s} l-{9*s} -{3*s} l{9*s} -{3*s}z" fill="#F6C97A"/>'
def heart(x, y, s=1): return f'<path d="M{x} {y+14*s} c-{22*s} -{14*s} -{20*s} -{34*s} -{6*s} -{34*s} c{4*s} 0 {6*s} {3*s} {6*s} {6*s} c0 -{3*s} {2*s} -{6*s} {6*s} -{6*s} c{14*s} 0 {16*s} {20*s} -{6*s} {34*s}z" fill="{BLUSH}"/>'
def rays():
    return ''.join(f'<line x1="{200+118*math.cos(a):.1f}" y1="{205+118*math.sin(a):.1f}" x2="{200+140*math.cos(a):.1f}" y2="{205+140*math.sin(a):.1f}" stroke="#F2B382" stroke-width="10" stroke-linecap="round"/>' for a in [2*math.pi*i/12 for i in range(12)])
whisk = f'<g stroke="{INK}" stroke-width="3" stroke-linecap="round"><path d="M120 214 h-16 M120 226 h-16"/><path d="M280 214 h16 M280 226 h16"/></g>'
brows = st('M156 184 L186 174', 6) + st('M244 184 L214 174', 6)

def oval(x, ry=14, hl=True):
    return f'<ellipse cx="{x}" cy="196" rx="9" ry="{ry}" fill="{INK}"/>' + (f'<circle cx="{x+3}" cy="{196-ry*0.45:.0f}" r="4" fill="#fff"/><circle cx="{x-3}" cy="{196+ry*0.5:.0f}" r="2" fill="#fff"/>' if hl else '')
def rnd(x, r=12): return f'<circle cx="{x}" cy="196" r="{r}" fill="{INK}"/><circle cx="{x+4}" cy="191" r="5" fill="#fff"/>'
tongue = f'<path d="M194 241 q6 12 12 0z" fill="{BLUSH}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
dmouth = f'<path d="M184 222 h32 q-2 24 -16 24 q-14 0 -16 -24z" fill="#8A3F36"/><path d="M191 238 q9 -8 18 0 q-4 7 -9 7 q-5 0 -9 -7z" fill="{BLUSH}"/>'
def lid(x): return f'<ellipse cx="{x}" cy="200" rx="10" ry="8" fill="{INK}"/><path d="M{x-14} 194 h28" stroke="#E9A97A" stroke-width="12"/><path d="M{x-14} 194 h28" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'

FACES = {
 'A': {'joy': oval(170,16)+oval(230,16)+dmouth, 'happy': oval(170)+oval(230)+f'<path d="M188 224 h24 q-2 18 -12 18 q-10 0 -12 -18z" fill="#8A3F36"/>', 'calm': oval(170,12,False)+oval(230,12,False)+st('M186 234 q14 10 28 0'),
       'tired': lid(170)+lid(230)+st('M188 238 h24'), 'tender': oval(170,13)+oval(230,13)+brows+st('M186 240 q14 -8 28 0')},
 'B': {'joy': st('M154 202 q16 -22 32 0',7)+st('M214 202 q16 -22 32 0',7)+st('M180 228 q10 14 20 0 q10 14 20 0',6)+whisk, 'happy': st('M156 198 q14 14 28 0',6)+st('M216 198 q14 14 28 0',6)+st('M182 230 q9 12 18 0 q9 12 18 0',6)+whisk,
       'calm': st('M158 198 q12 8 24 0',6)+st('M218 198 q12 8 24 0',6)+st('M188 232 q6 7 12 0 q6 7 12 0',5), 'tired': st('M156 198 h28',6)+st('M216 198 h28',6)+st('M190 236 h20',5),
       'tender': st('M158 200 q12 8 24 0',6)+st('M218 200 q12 8 24 0',6)+st('M156 184 L184 176',5)+st('M244 184 L216 176',5)+st('M190 238 q10 -6 20 0',5)},
 'C': {'joy': rnd(170,14)+rnd(230,14)+st('M176 226 q24 26 48 0',7)+tongue, 'happy': rnd(170)+rnd(230)+st('M180 228 q20 18 40 0',6)+tongue, 'calm': rnd(170,10)+rnd(230,10)+st('M184 232 q16 12 32 0',6),
       'tired': lid(170)+lid(230)+st('M186 238 q14 -4 28 0',6), 'tender': rnd(170,11)+rnd(230,11)+brows+st('M186 240 q14 -8 28 0',6)},
}
def sun(style, mood):
    extra = ''
    if mood == 'joy': extra = star(66,110,1.3)+star(338,120,1)+star(318,300,0.9)
    if mood == 'tender': extra = heart(310,150,0.9)
    if mood == 'tired': extra = st('M286 160 q10 -4 16 4',5)+'<path d="M296 176 q-6 12 0 16 q6 -4 0 -16z" fill="#9BD0EA"/>'
    cheeks = f'<ellipse cx="146" cy="228" rx="19" ry="12" fill="{BLUSH}" opacity="{CHEEK}"/><ellipse cx="254" cy="228" rx="19" ry="12" fill="{BLUSH}" opacity="{CHEEK}"/>'
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><defs><radialGradient id="h" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FBD9B0" stop-opacity="0.75"/><stop offset="0.6" stop-color="#FBD9B0" stop-opacity="0.25"/><stop offset="1" stop-color="#FBD9B0" stop-opacity="0"/></radialGradient><radialGradient id="b" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#F6BE8E"/><stop offset="1" stop-color="#E9A97A"/></radialGradient></defs>'
            f'<circle cx="200" cy="205" r="190" fill="url(#h)"/>{rays() if mood=="joy" else ""}<circle cx="200" cy="205" r="104" fill="url(#b)"/>{cheeks}{FACES[style][mood]}{extra}</svg>')

moods = ['joy', 'happy', 'calm', 'tired', 'tender']
os.makedirs(OUT, exist_ok=True)
for s in 'ABC':
    for m in moods:
        open(os.path.join(OUT, f'sun_{m}_{s.lower()}.svg'), 'w').write(sun(s, m))
# bản xem trước: 5 cột x 3 hàng
cell, gap = 240, 12
W, H = 5*(cell+gap)+gap, 3*(cell+gap)+gap
side = max(W, H)
out = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {side} {side}" width="{side}" height="{side}"><rect width="{side}" height="{side}" fill="#fff"/>'
for r, s in enumerate('ABC'):
    for c, m in enumerate(moods):
        inner = re.sub(r'<svg[^>]*>|</svg>', '', sun(s, m))
        inner = re.sub(r'id="(\w)"', lambda k: f'id="{k.group(1)}{r}{c}"', inner); inner = re.sub(r'url\(#(\w)\)', lambda k: f'url(#{k.group(1)}{r}{c})', inner)
        x, y = gap + c*(cell+gap), gap + r*(cell+gap)
        out += f'<g transform="translate({x} {y})"><rect width="{cell}" height="{cell}" rx="28" fill="#F6F4EE"/><g transform="scale({cell/400})">{inner}</g></g>'
open(os.path.join(OUT, 'preview_styles.svg'), 'w').write(out + '</svg>')
