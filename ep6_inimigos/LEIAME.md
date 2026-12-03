# Ep. 6 — "Eu Não Tenho Inimigos" (mercado, entardecer, estilo anime)

Status: **PREVIEWS PARA APROVAÇÃO** (sem render final, sem SFX/música/mix). Branch `feat/cidade-inimigos`.

- Áudio: `tools/tratar_audio.py` (corta silêncios > 0,35 s, mantém as pausas secas, `atempo=1.10`, limitador) → `input/voiceover_tratado.wav` (74,33 s). Tempos do Whisper em `work/words.json`; legendas do ROTEIRO (`work/roteiro.txt`) em `work/legendas.json` (`tools/legendas.py`).
- Shots: `python3 ep6_inimigos/tools/gerar_shots.py` → `motor3d/shots/ep6/ep6.json` (41 shots). Atores ocultados por corte de rosto: `work/ocultar.json` (`tools/autocortar.py`).
- Motor novo (opt-in no JSON): `cinema.anime` (cel-shading + rim light + bloom, `motor3d/src/anime.js`), `cinema.estabilizarChao`, `cinema.v3p`, `shot.atores` (rig2 qualquer elenco), `extras:"mercado"` (porta, feixes de sol, halo, motas, cestinha: `motor3d/src/extras_mercado.js`), rosto anime (`rosto_anime.js`), elenco (`personagens_mercado.js`). `zona_livre.js` agora também checa CORTADO (rosto parcialmente fora do quadro) e conta os atores.
- Previews: `bash ep6_inimigos/tools/previews.sh` (3D + overlay + guardas + varredura de verde). Folha de shots: `bash ep6_inimigos/tools/folha_shots.sh`.
- Falta (depois da aprovação): render final em 3 processos, SFX/música (`sfx.py`, `duck_music.py`, `mix.sh` do ep5), encode, `guarda_mp4.py <dec> <fonte> 3 1`, QA.
