import json, sys, numpy as np, av
from faster_whisper import WhisperModel
def load(p):
    c = av.open(p); r = av.AudioResampler(format='flt', layout='mono', rate=16000); out=[]
    for fr in c.decode(audio=0):
        for x in r.resample(fr): out.append(x.to_ndarray().reshape(-1))
    return np.concatenate(out).astype(np.float32)
a = load('ep_contador/input/voiceover_original.wav')
m = WhisperModel("medium", device='cpu', compute_type='int8')
segs, info = m.transcribe(a, language='pt', word_timestamps=True, vad_filter=False, beam_size=5)
W=[]; 
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}")
    for w in s.words: W.append({'w':w.word.strip(),'s':round(w.start,3),'e':round(w.end,3)})
json.dump(W, open('ep_contador/work/words_medium.json','w'), ensure_ascii=False)
