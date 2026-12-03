# Ep. "O Ciclope da Praça" (branch `feat/cidade-ciclope`)

Motor: `motor3d/` com `"cinema": {fluidez, tinta:"auto", ambiente:"auto", visual:"v3", articulacao:true}`. Cenários `praca` e `beco` em `entardecer` (sem cenário novo). Base: `987d8d4` (v3 + Rig 2).

**Premissa da série (Polo quer voltar pra casa):** o episódio é de cidade, sem avanço direto. Aproxima o Polo de casa só no sentido de que ele aprende a não brigar com o que não entende; não o afasta.

## Entregas (`out/`)
- `ciclope_da_praca_tiktok.mp4` (com música), `ciclope_da_praca_tiktok_sem_musica.mp4`, `capa_ciclope.png`, `folha_contato_1fps.png`.
- 1080×1920, 30 fps, 3246 quadros, 108,20 s (narração tratada: 108,1947 s). −14,0 LUFS, pico ≤ −1,5 dBFS.

## Pipeline (ordem)
1. `tools/tratar_audio.py` (corta silêncios > 0,4 s, `atempo=1.08`, 0,4 s a seco antes de "Eita bicho louco, véi.") → `work/voz_tratada.wav`.
2. `tools/legendas.py` (texto do roteiro do usuário + tempo do áudio) → `work/legendas.json`.
3. `tools/gerar_shots.py` → `motor3d/shots/ciclope.json` (54 shots, média 2,0 s, máx. 3,8 s). Checagens: `motor3d/tools/qa_ciclope.js`, `zona_livre.js`.
4. Render: `render_all.sh` (3 processos) + `tools/compor.js` (overlay `web/overlay.js`: legendas, vinheta, pergunta final).
5. Som: `sfx.py`, `music.py`, `mix.sh` (ducking, −14 LUFS, TP −1,6). Voz ≈ 22,9 dB acima da música.
6. Encode + zero verde: `malha_verde.sh` (malha fechada: `guarda_mp4.py <dec> <fonte> 3 1`, passada 1 do x264 congelada). `qa_final.sh` mede formato, quadros pretos/congelados e loudness. `HQ=1` liga a versão CRF 16 (não convergiu a 0 px; fica opcional e não foi entregue).

## Lições deste episódio
- Lágrima da Cara: a cor cinza-azulada virava verde depois de tinta + mistura e do x264. Corrigida em `motor3d/src/elenco_ciclope.js` (`#7f9cff`).
- Re-rodar a 2ª passada do x264 a cada volta muda o ruído e a malha não fecha: congelar `-passlogfile`.
- Áudio AAC a 192k estoura +3,4 dBFS no transiente da narração em 22,36 s (só sem música). Usar **256k** (`encode.sh`, `malha_verde.sh`).
- Sentado (`sit`) é só frontal e lê como "em pé atrás do banco"; contornado com enquadramento no peito (s48, s53).
