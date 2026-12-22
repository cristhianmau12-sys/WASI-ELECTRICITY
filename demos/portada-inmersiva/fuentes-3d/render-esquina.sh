cd /tmp/r; mkdir -p g/{l,p}-{gold,dusk,night}
for t in p l; do [ $t = p ] && Z="960 1920" || Z="1920 1080"
for x in gold dusk night; do n=40; [ $x = gold ] && n=64; v/bin/python esquina.py $t $x $Z $n /tmp/r/g/$t-$x/; done; done; echo FIN
