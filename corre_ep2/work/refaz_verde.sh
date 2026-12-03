#!/bin/bash
cd /home/user/arquivo-inexplic-vel-m-dia-; E=corre_ep2
python3 $E/tools/guardas.py $E/work/frames $E/work/frames_guard
bash $E/encode.sh > /dev/null
bash $E/qa_verde_mp4.sh 4
