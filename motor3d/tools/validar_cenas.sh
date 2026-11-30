#!/usr/bin/env bash
# Validação dos Pacotes de cenários (15 locais): renderiza cada cena em cada horário (dia | entardecer | noite) com o JSON de preview da cena
# e roda a varredura de 0 pixel verde (3 critérios) nos quadros. Também falha se o auditor de runtime (materiais/luzes/névoa) achar verde.
# Uso: bash motor3d/tools/validar_cenas.sh [pasta_saida=/tmp/validar_cenas] [cenas...]   (W=540 por padrão: rápido)
set -u
OUT="${1:-/tmp/validar_cenas}"; shift || true
CENAS=("$@"); [ ${#CENAS[@]} -eq 0 ] && CENAS=(rua apartamento cafe praca beco metro hospital mercado escritorio escola quarto cozinha vagao terraco ponte)   # os 15 locais = 45 combinações
cd "$(dirname "$0")/../.."; mkdir -p "$OUT"; ruim=0
for n in "${CENAS[@]}"; do for h in dia entardecer noite; do
  TESTE=previews/$n CENA=$n HORA=$h W="${W:-540}" node motor3d/tools/render3d.js "$OUT/${n}_$h" 0,27,55 >/dev/null 2>"$OUT/${n}_$h.log"; rc=$?
  # 3 = verde em material/luz/névoa; 1 = erro de execução; 2 = só avisos do GL (ex.: "GPU stall due to ReadPixels"), tolerado
  if [ $rc -eq 3 ] || [ $rc -eq 1 ]; then echo "FALHOU render/auditoria: $n/$h (código $rc; veja $OUT/${n}_$h.log)"; ruim=1; continue; fi
  printf '%-12s %-11s ' "$n" "$h"; python3 motor3d/tools/varredura_verde.py "$OUT/${n}_$h" | tail -1 || ruim=1
done; done
exit $ruim
