# Varre o MP4 decodificado (todos os quadros, a cada N) e conta pixels verdes. Uso: verde_mp4.py video.mp4 [passo=5]
import sys, subprocess, numpy as np
v = sys.argv[1]; step = int(sys.argv[2]) if len(sys.argv) > 2 else 5
W, H = 720, 1280
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', v, '-vf', f"select='not(mod(n,{step}))'", '-vsync', 'vfr', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
n = bad = worst = tot = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    a = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
    mx = a.max(2); mn = a.min(2); d = mx - mn + 1e-6; r, g, bl = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - bl) / d) % 6, np.where(mx == g, (bl - r) / d + 2, (r - g) / d + 4)) * 60
    m = (h > 75) & (h < 165) & (d / (mx + 1e-6) > 0.25) & (mx > 0.18)
    c = int(m.sum()); n += 1; tot += c; worst = max(worst, c); bad += c > 0
print(f'quadros analisados: {n} | com verde: {bad} | pior: {worst} px | total: {tot}')
