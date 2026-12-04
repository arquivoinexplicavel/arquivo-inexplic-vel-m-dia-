# Detector de verde (chroma key): conta pixels com matiz 75°–165°, saturação>0.25 e brilho>0.18.
import sys, glob
import numpy as np
from PIL import Image
bad = 0; worst = 0
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255
    mx = a.max(2); mn = a.min(2); d = mx - mn + 1e-6
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    sat = d / (mx + 1e-6)
    m = (h > 75) & (h < 165) & (sat > 0.25) & (mx > 0.18)
    n = int(m.sum()); worst = max(worst, n)
    if n: bad += 1; print(f.split('/')[-1], 'pixels verdes:', n)
print('quadros com verde:', bad, '| pior caso:', worst)
