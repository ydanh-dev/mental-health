"""Sinh nền khung cảnh cho widget: 4 buổi x 2 cỡ (small, medium). Chạy: python3 scripts/gen_widget_scenes.py
Màu lấy từ DESIGN.md (sage + dawn). Ánh sáng ở trên, đồi sage ở dưới như logo."""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'widget', 'scenes')

SCENES = {
    # sky_top, sky_bottom, hill_back, hill_front, extra
    'dawn': ('#FBE4D0', '#F8CFB2', '#CFE6DE', '#A8D0C5', 'glow'),
    'day': ('#DCEEE8', '#F6F4EE', '#D4EBE5', '#A8D0C5', None),
    'dusk': ('#F4D0B0', '#EDAE86', '#7BB5A5', '#5A9A8A', 'glow'),
    'night': ('#1F3730', '#38594F', '#2B4B43', '#3B6258', 'stars'),
}
SIZES = {'small': (320, 320), 'medium': (640, 300)}


def svg(name, size):
    top, bottom, back, front, extra = SCENES[name]
    w, h = SIZES[size]
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*2}" height="{h*2}">',
        f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>'
        '<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#F6BE8E" stop-opacity="0.75"/><stop offset="1" stop-color="#F6BE8E" stop-opacity="0"/></radialGradient></defs>',
        f'<rect width="{w}" height="{h}" fill="url(#sky)"/>',
    ]
    if extra == 'glow':
        parts.append(f'<circle cx="{w*0.78}" cy="{h*0.74}" r="{h*0.55}" fill="url(#glow)"/>')
    if extra == 'stars':
        for i, (x, y, s) in enumerate([(0.12, 0.14, 1), (0.34, 0.08, 0.7), (0.58, 0.18, 0.9), (0.82, 0.1, 1.1), (0.92, 0.3, 0.7), (0.22, 0.34, 0.6)]):
            cx, cy, r = w * x, h * y, 3 * s
            parts.append(f'<path d="M{cx} {cy-r*2} l{r*0.5} {r*1.5} l{r*1.5} {r*0.5} l-{r*1.5} {r*0.5} l-{r*0.5} {r*1.5} l-{r*0.5} -{r*1.5} l-{r*1.5} -{r*0.5} l{r*1.5} -{r*0.5}z" fill="#F1E9CF" opacity="0.85"/>')
    parts.append(f'<path d="M0 {h*0.7} Q{w*0.3} {h*0.56} {w*0.6} {h*0.7} T{w} {h*0.66} V{h} H0Z" fill="{back}"/>')
    parts.append(f'<path d="M0 {h*0.84} Q{w*0.35} {h*0.7} {w*0.7} {h*0.84} T{w} {h*0.8} V{h} H0Z" fill="{front}"/>')
    parts.append('</svg>')
    return ''.join(parts)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name in SCENES:
        for size in SIZES:
            open(os.path.join(OUT, f'scene_{name}_{size}.svg'), 'w', encoding='utf-8').write(svg(name, size))
    print('ok')
