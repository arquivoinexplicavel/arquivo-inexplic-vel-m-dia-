#!/usr/bin/env bash
# Varredura AMPLA de verde: 16 vistas (8 direções x 2 inclinações) por cena e horário, além do preview. Cobre janelas, céu, fachadas e tetos.
# Uso: bash motor3d/tools/validar_amplo.sh [pasta_saida=/tmp/validar_amplo] [cenas...]   (padrão: os 15 locais x 3 horários = 45 combinações)
set -u
OUT="${1:-/tmp/validar_amplo}"; shift || true
CENAS=("$@"); [ ${#CENAS[@]} -eq 0 ] && CENAS=(rua apartamento cafe praca beco metro hospital mercado escritorio escola quarto cozinha vagao terraco ponte)
cd "$(dirname "$0")/../.."; mkdir -p "$OUT"; ruim=0
FR=$(python3 -c "print(','.join(str(i*10+5) for i in range(16)))")
for n in "${CENAS[@]}"; do python3 motor3d/tools/gerar_amplo.py "$n"
  for h in dia entardecer noite; do
    TESTE=previews/_amplo_$n CENA=$n HORA=$h W="${W:-540}" node motor3d/tools/render3d.js "$OUT/${n}_$h" "$FR" >/dev/null 2>"$OUT/${n}_$h.log"; rc=$?
    if [ $rc -eq 3 ] || [ $rc -eq 1 ]; then echo "FALHOU render/auditoria: $n/$h (código $rc)"; ruim=1; continue; fi
    printf '%-12s %-11s ' "$n" "$h"; python3 motor3d/tools/varredura_verde.py "$OUT/${n}_$h" | tail -1 || ruim=1
  done; rm -f "motor3d/shots/previews/_amplo_$n.json"
done
exit $ruim
