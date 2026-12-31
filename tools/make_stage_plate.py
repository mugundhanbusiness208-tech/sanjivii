"""Empty stage for the video ring: public/projects/plate.jpg -> plate_stage.jpg

Fills the floor where the central figure used to stand with the wet floor on
either side of him. The rims of the old screens fade to
black: the live screens bring their own frames.
"""
import numpy as np
from PIL import Image, ImageFilter

src = Image.open('public/projects/plate.jpg').convert('RGB')
a = np.asarray(src).astype(np.float32)
H, W, _ = a.shape
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ss = lambda e0, e1, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - e0) / (e1 - e0), 0, 1))


def sample(x, y):
    x = np.clip(x, 0, W - 1); y = np.clip(y, 0, H - 1)
    x0 = x.astype(int); y0 = y.astype(int)
    x1 = np.minimum(x0 + 1, W - 1); y1 = np.minimum(y0 + 1, H - 1)
    fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
    return (a[y0, x0] * (1 - fx) + a[y0, x1] * fx) * (1 - fy) + (a[y1, x0] * (1 - fx) + a[y1, x1] * fx) * fy


CX, CY, RX, RY = 798, 738, 372, 90   # the floor circle


def drop(x):  # how far the circle's edge has curved away from its apex at x
    return RY * (1 - np.sqrt(np.clip(1 - ((x - CX) / RX) ** 2, 0, 1)))


vert = np.clip((yy - CY) / RY, -1, 1)   # rows above the centre curve down, below curve up
def side(sx):
    return sample(sx, yy - vert * (drop(sx) - drop(xx)))
# reflect each side about its seam: continuous there, so no visible patch edge
S0, S1 = 722.0, 878.0
t = ss(765, 835, xx)[..., None]
fill = side(2 * S0 - xx) * (1 - t) + side(2 * S1 - xx) * t
m = (ss(S0 - 8, S0 + 8, xx) * (1 - ss(S1 - 8, S1 + 8, xx)) * ss(500, 580, yy))[..., None]
out = a * (1 - m) + fill * m

ring = ss(400, 470, xx) * (1 - ss(1130, 1200, xx)) * (1 - ss(120, 215, yy))
floor = ss(560, 640, yy) * ss(230, 420, xx) * (1 - ss(1180, 1370, xx))
out *= np.clip(ring + floor, 0, 1)[..., None]

Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save('public/projects/plate_stage.jpg', quality=92)
