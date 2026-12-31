"""Move an mp4's index (moov) to the front so browsers can start at once.
No re-encoding. Usage: python tools/faststart.py public/videos/*.mp4"""
import struct
import sys


def boxes(b, s, e):
    while s + 8 <= e:
        z, t = struct.unpack('>I4s', b[s:s + 8]); h = 8
        if z == 1:
            z = struct.unpack('>Q', b[s + 8:s + 16])[0]; h = 16
        z = z or e - s
        yield t, s, h, z
        s += z


def shift(m, s, e, d):
    for t, o, h, z in boxes(m, s, e):
        if t in (b'moov', b'trak', b'mdia', b'minf', b'stbl'):
            shift(m, o + h, o + z, d)
        elif t in (b'stco', b'co64'):
            f, w = ('>I', 4) if t == b'stco' else ('>Q', 8)
            n = struct.unpack('>I', m[o + h + 4:o + h + 8])[0]
            for i in range(n):
                p = o + h + 8 + i * w
                m[p:p + w] = struct.pack(f, struct.unpack(f, m[p:p + w])[0] + d)


for p in sys.argv[1:]:
    b = open(p, 'rb').read()
    top = list(boxes(b, 0, len(b)))
    names = [t[0] for t in top]
    if names.index(b'moov') < names.index(b'mdat'):
        continue
    _, o, _, z = top[names.index(b'moov')]
    at = top[names.index(b'mdat')][1]
    m = bytearray(b[o:o + z])
    shift(m, 0, len(m), len(m))
    open(p, 'wb').write(b[:at] + m + b[at:o] + b[o + z:])
    print('ok', p)
