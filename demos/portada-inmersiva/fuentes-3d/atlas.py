# Atlas de empaques genéricos (sin marcas ni texto legible) para las cajas de las perchas
from PIL import Image,ImageDraw,ImageFilter
import random
r=random.Random(5);C=160;N=8;im=Image.new('RGB',(C*N,C*N),'white')
pal=[(24,70,160),(20,110,190),(230,232,235),(238,238,232),(205,60,30),(40,120,90),(70,72,78),(235,170,30),(95,160,215),(245,245,245)]
for i in range(N*N):
    x,y=i%N*C,i//N*C;c=Image.new('RGB',(C,C));d=ImageDraw.Draw(c);k=r.random()
    if k<.36: # cartón
        b=r.randint(150,190);d.rectangle((0,0,C,C),fill=(b,int(b*.78),int(b*.54)));d.rectangle((0,68,C,92),fill=(b+18,int(b*.9),int(b*.66)))
        for _ in range(r.randint(1,3)):
            a=r.randint(10,90);e=r.randint(8,130);d.rectangle((a,e,a+r.randint(20,60),e+r.randint(6,18)),fill=(int(b*.55),int(b*.42),int(b*.3)))
    else:
        bg=r.choice(pal);d.rectangle((0,0,C,C),fill=bg);s=r.choice(pal)
        if r.random()<.7: h=r.randint(24,60);yy=r.choice((0,C-h));d.rectangle((0,yy,C,yy+h),fill=s)
        cx,cy,q=r.randint(55,105),r.randint(60,100),r.randint(18,36);g=r.randint(190,250)
        (d.ellipse if r.random()<.6 else d.rectangle)((cx-q,cy-q,cx+q,cy+q),fill=(g,g,g),outline=(90,90,95),width=3)
        for j in range(r.randint(2,5)): a=r.randint(8,30);d.rectangle((a,118+j*8,a+r.randint(30,100),121+j*8),fill=(60,62,70) if sum(bg)>380 else (225,228,232))
    d.rectangle((0,0,C-1,C-1),outline=tuple(int(v*.6) for v in c.getpixel((3,80))),width=3);im.paste(c,(x,y))
im.save('/tmp/r/atlas.png')
# afiches del vecino: manchas rojas y crema, sin texto
p=Image.new('RGB',(256,512),(120,20,18));d=ImageDraw.Draw(p)
for _ in range(60):
    x,y,q=r.randint(-20,256),r.randint(-20,512),r.randint(12,50);d.ellipse((x,y,x+q*2,y+q),fill=r.choice([(150,34,28),(170,130,105),(120,12,14),(190,180,168),(60,40,30),(200,120,90)]))
for y in range(0,512,110): d.rectangle((0,y,256,y+22),fill=(50,60,30))
p.filter(ImageFilter.GaussianBlur(2.2)).save('/tmp/r/afiche.png')
