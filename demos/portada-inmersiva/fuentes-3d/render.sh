cd /tmp/r; mkdir -p f/{c1,c2,c3,l,p}
P=v/bin/python
$P cut.py pendant 900 1100 80 /tmp/r/f/c1/; $P cut.py bulb 900 1100 48 /tmp/r/f/c2/; $P cut.py flood 900 1100 48 /tmp/r/f/c3/
$P house.py p 960 1920 72 /tmp/r/f/p/; $P house.py l 1920 1080 72 /tmp/r/f/l/; echo FIN
