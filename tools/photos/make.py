# фото товара → картинка для сайта: фон вырезан, предмет по центру 900×900, мягкая тень, webp
# python make.py <out dir> name=путь[@fill][#crop:x0,y0,x1,y1][#white:x0,y0,x1,y1]...[#minpart:0.004] ...
#   crop/white — доли от размера фото: обрезать до рамки / закрасить белым (логотип, подпись)
#   minpart — убрать отдельные пятна меньше этой доли от площади предмета (буквы, значки)
import sys, os
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter
from rembg import remove, new_session
S = new_session('isnet-general-use')
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for arg in sys.argv[2:]:
    name, src = arg.split('=', 1)
    src, *opts = src.split('#')
    fill = 0.82; minpart = 0.004
    if '@' in src: src, fill = src.rsplit('@', 1); fill = float(fill)
    im = Image.open(src).convert('RGB')
    for o in opts:
        k, v = o.split(':', 1)
        if k == 'minpart': minpart = float(v); continue
        f = [float(t) for t in v.split(',')]
        b = (round(f[0] * im.width), round(f[1] * im.height), round(f[2] * im.width), round(f[3] * im.height))
        if k == 'crop': im = im.crop(b)
        elif k == 'white': im.paste((255, 255, 255), b)
    if max(im.size) < 1600:   # маленькие фото увеличиваем до вырезания — край маски получается ровнее
        k = 1600 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    cut = remove(im, session=S, post_process_mask=True)
    a = np.asarray(cut)[..., 3].copy()
    lab, n = ndimage.label(a > 8)
    if n > 1:
        areas = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
        small = [i + 1 for i, ar in enumerate(areas) if ar < minpart * areas.sum()]
        if small:
            a[np.isin(lab, small)] = 0
            cut.putalpha(Image.fromarray(a))
    ys, xs = np.where(a > 8)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    # предмет обрезан краем фото (кабель уходит за кадр) — тень не рисуем, иначе она «висит» отдельно
    edge = xs.min() <= 2 or ys.min() <= 2 or xs.max() >= a.shape[1] - 3 or ys.max() >= a.shape[0] - 3
    obj = cut.crop(box)
    W = 900; k = fill * W / max(obj.size)
    obj = obj.resize((max(1, round(obj.width * k)), max(1, round(obj.height * k))), Image.LANCZOS)
    canvas = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    x, y = (W - obj.width) // 2, (W - obj.height) // 2
    # тень: силуэт предмета, сжатый по высоте, размытый и сдвинутый вниз
    al = obj.split()[3]
    sh = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    m = Image.new('L', (W, W), 0)
    flat = al.resize((obj.width, max(1, obj.height // 6)))
    m.paste(flat, (x, y + obj.height - flat.height // 2))
    m = m.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.55))
    sh.putalpha(m)
    if not edge: canvas.alpha_composite(sh)
    canvas.alpha_composite(obj, (x, y))
    canvas.save(os.path.join(out, name + '.webp'), 'WEBP', quality=90, method=6)
    print(name, obj.size)
