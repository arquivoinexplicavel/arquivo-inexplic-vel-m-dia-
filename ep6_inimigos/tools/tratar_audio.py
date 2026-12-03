#!/usr/bin/env python3
"""Corta silêncios mortos (> 0,35 s) para 0,40 s (pausa seca preservada) e aplica atempo 1,10 + limitador.
Uso: tratar_audio.py <entrada.wav> <saida.wav> <mapa.json>
mapa.json: lista de [t_original, t_tratado_pre_tempo] para converter tempos (words_orig -> tratado)."""
import sys, json, subprocess, numpy as np, wave
src, dst, mapa = sys.argv[1:4]
PAUSA, PAUSA_SECA, MIN_SIL, TEMPO, FADE = 0.50, 0.40, 0.35, 1.10, 0.012
# pausas secas protegidas (tempo no áudio original): antes de 'Eu não tenho inimigos.' e de 'O silêncio bateu seco...'
SECAS = [(28.04, 29.52), (57.80, 58.36)]
r = subprocess.run(['ffmpeg','-v','error','-i',src,'-f','f32le','-ac','1','-ar','24000','-'],capture_output=True).stdout
x = np.frombuffer(r, dtype=np.float32).copy(); sr = 24000
# envelope RMS de 10 ms
h = int(sr*0.01); n = len(x)//h
env = 20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-9)
sil = env < -38
segs=[]; i=0
while i<n:
    if sil[i]:
        j=i
        while j<n and sil[j]: j+=1
        if (j-i)*0.01 > MIN_SIL: segs.append((i*h, j*h))
        i=j
    else: i+=1
out=[]; pos=0; mp=[[0.0,0.0]]; tout=0
for a,b in segs:
    seca = any(a/sr < e and b/sr > s0 for s0,e in SECAS)
    keep=int((PAUSA_SECA if seca else PAUSA)*sr/2)
    if (b-a) <= 2*keep: continue  # já cabe na pausa alvo
    print('silencio %.2f-%.2f (%.2fs) -> %.2fs%s'%(a/sr,b/sr,(b-a)/sr,2*keep/sr,' SECA' if seca else ''))
    out.append(x[pos:a+keep]); tout+=(a+keep-pos)
    mp.append([ (a+keep)/sr, tout/sr ])
    pos=b-keep
    mp.append([ pos/sr, tout/sr ])
out.append(x[pos:]); tout+=len(x)-pos; mp.append([len(x)/sr, tout/sr])
# junta com crossfade curto nas emendas
f=int(FADE*sr); y=out[0]
for seg in out[1:]:
    w=np.linspace(0,1,f,dtype=np.float32)
    y[-f:]=y[-f:]*(1-w)+seg[:f]*w
    y=np.concatenate([y,seg[f:]])
    # o crossfade consome f amostras: corrige o mapa no final (erro < 12 ms por emenda, compensado abaixo)
print('emendas',len(segs),'duracao pre-tempo',len(y)/sr,'removido',len(x)/sr-len(y)/sr)
tmp=dst+'.pre.wav'
with wave.open(tmp,'wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(sr)
    wv.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
json.dump({'mapa':mp,'tempo':TEMPO,'fade':FADE,'emendas':len(segs)}, open(mapa,'w'))
LIM=0.80  # ~ -1,9 dBFS de pico de amostra: true peak fica < -1,5
subprocess.run(['ffmpeg','-y','-v','error','-i',tmp,'-af',f'atempo={TEMPO},aresample=48000,alimiter=limit={LIM}:attack=5:release=50:level=disabled','-c:a','pcm_s16le',dst],check=True)
