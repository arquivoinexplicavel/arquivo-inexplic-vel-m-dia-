import sys, glob, os
from PIL import Image, ImageDraw
d, out, cols, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
fs = sorted(glob.glob(d + '/f*.png'))[a:b]
tw, th = 360, 640
rows = (len(fs) + cols - 1) // cols
im = Image.new('RGB', (cols * tw, rows * th), (20, 20, 20))
for i, f in enumerate(fs):
    x = Image.open(f).convert('RGB').resize((tw, th))
    ImageDraw.Draw(x).text((6, 6), os.path.basename(f)[1:6], fill=(255, 255, 0))
    im.paste(x, ((i % cols) * tw, (i // cols) * th))
im.save(out, quality=88)
