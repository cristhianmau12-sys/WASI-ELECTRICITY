# Esquina de WASI Electricidad en 3D, a partir de las fotos reales (medidas estimadas).
# Origen: esquina de la franja. Fachada A (portal) hacia -X, mira a -Y. Fachada B (vidrieras) hacia +Y, mira a +X.
import sys;sys.path.insert(0,'/tmp/r')
from lib import *
import json
from bpy_extras.object_utils import world_to_camera_view as w2c
mode,wm,w,h,spp,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
reset();S=bpy.context.scene;P=mode=='p'
def paint(name,c,rough=.7,var=.12,bump=.12,sc=3):
    k=M(name);tc=k.add('ShaderNodeTexCoord');n=k.add('ShaderNodeTexNoise',i_Scale=sc,i_Detail=9,i_Roughness=.65);k.ln(tc.outputs['Object'],n.inputs['Vector'])
    r=k.ramp([(.3,tuple(a*(1-var) for a in c)),(.7,tuple(min(1,a*(1+var*.4)) for a in c))]);k.ln(n.outputs[0],r.inputs[0]);k.ln(r.outputs[0],k.b.inputs['Base Color'])
    b=k.add('ShaderNodeBump',i_Strength=bump,i_Distance=.01);k.ln(n.outputs[0],b.inputs['Height']);k.ln(b.outputs[0],k.b.inputs['Normal']);k.b.inputs['Roughness'].default_value=rough;return k.m
F0_=2.92
ora=paint('franja',(.80,.115,.018),.38,.10,.03,1.2);wall=paint('pared',(.74,.74,.72),.8,.12,.1);orp=paint('columna',(.82,.33,.03),.5);trim=paint('marco',(.72,.20,.03),.5)
cap=paint('losa',(.06,.06,.06),.9,.4);con=paint('vereda',(.27,.26,.24),.85,.35,.4,1.4);curb=paint('bordillo',(.42,.32,.10),.85,.55,.4,2.2);sof=paint('cielo raso',(.78,.78,.76),.8,.05)
def worn(name,c,dirt,rough=.8,z0=.05,z1=.75,amt=.5,streak=0,bump=.12,r0=.60,r1_=.98):
    # pared con zócalo sucio (z0..z1) y chorreaduras verticales
    k=M(name);g=k.add('ShaderNodeNewGeometry');n=k.add('ShaderNodeTexNoise',i_Scale=2.4,i_Detail=9,i_Roughness=.68);k.ln(g.outputs['Position'],n.inputs['Vector'])
    mp=k.add('ShaderNodeMapping');mp.inputs['Scale'].default_value=(5,5,.35);k.ln(g.outputs['Position'],mp.inputs['Vector']);n2=k.add('ShaderNodeTexNoise',i_Scale=1.2,i_Detail=7,i_Roughness=.6);k.ln(mp.outputs[0],n2.inputs['Vector'])
    se=k.add('ShaderNodeSeparateXYZ');k.ln(g.outputs['Position'],se.inputs[0]);mr=k.add('ShaderNodeMapRange');mr.inputs[1].default_value=z1;mr.inputs[2].default_value=z0;k.ln(se.outputs[2],mr.inputs[0])
    ad=k.add('ShaderNodeMath',operation='MULTIPLY_ADD');k.ln(mr.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.55;k.ln(n.outputs[0],ad.inputs[2])
    r1=k.ramp([(r0,(0,0,0)),(r1_,(amt,)*3)]);k.ln(ad.outputs[0],r1.inputs[0]);r2=k.ramp([(.50,(0,0,0)),(.72,(streak,)*3)]);k.ln(n2.outputs[0],r2.inputs[0])
    mx=k.add('ShaderNodeMath',operation='MAXIMUM');k.ln(r1.outputs[0],mx.inputs[0]);k.ln(r2.outputs[0],mx.inputs[1])
    m=k.add('ShaderNodeMix',data_type='RGBA');k.ln(mx.outputs[0],m.inputs[0]);m.inputs[6].default_value=(*c,1);m.inputs[7].default_value=(*dirt,1);k.ln(m.outputs[2],k.b.inputs['Base Color']);k.b.inputs['Roughness'].default_value=rough
    b=k.add('ShaderNodeBump',i_Strength=bump,i_Distance=.01);k.ln(n.outputs[0],b.inputs['Height']);k.ln(b.outputs[0],k.b.inputs['Normal']);return k.m
wall=worn('pared',(.78,.78,.76),(.20,.19,.13),streak=.10);cap=worn('losa',(.30,.31,.31),(.035,.036,.03),.95,F0_+1.0,F0_+1.55,.95,.9,.5);capA=worn('losaA',(.27,.29,.30),(.07,.075,.075),.9,F0_+1.0,F0_+1.3,.5,.35,.2)
curb=worn('bordillo',(.52,.36,.07),(.075,.075,.05),.9,-.22,.14,.95,1,.7,.50,.74)
con=worn('vereda',(.31,.30,.28),(.10,.10,.075),.9,-3,-2,0,.7,.5)
brn=paint('marco viejo',(.30,.085,.03),.55,.3);dark=simple('perfil',(.02,.02,.022),.4,.4);gal=simple('galv',(.35,.36,.38),.4,.8)
def tile():
    k=M('ceramica');tc=k.add('ShaderNodeTexCoord');b=k.add('ShaderNodeTexBrick',i_Scale=1.0,i_Mortar_Size=.006);b.offset=0
    b.inputs['Brick Width'].default_value=.45;b.inputs['Row Height'].default_value=.45;b.inputs['Color1'].default_value=(.72,.72,.70,1);b.inputs['Color2'].default_value=(.66,.66,.65,1);b.inputs['Mortar'].default_value=(.35,.35,.34,1)
    k.ln(tc.outputs['Object'],b.inputs['Vector']);k.ln(b.outputs[0],k.b.inputs['Base Color']);k.b.inputs['Roughness'].default_value=.16;return k.m
tl=tile()
F0,F1=2.92,4.02;Rr=1.0;LA,LB=13.0,17.0
arc=[(-Rr+Rr*math.sin(a),Rr-Rr*math.cos(a)) for a in [math.pi/2*i/20 for i in range(21)]]
path=[(-LA,0)]+arc+[(0,LB)]
def strip(name,pth,z0,z1,m):
    v=[(x,y,z) for x,y in pth for z in(z0,z1)];return obj(name,mesh(name,v,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(len(pth)-1)],m,False))
st_=strip('franja',path,F0,F1,ora)
for p in st_.data.polygons:p.use_smooth=True
st_.data.set_sharp_from_angle(angle=.3) if hasattr(st_.data,'set_sharp_from_angle') else None
def grow(d): return [(-LA,-d)]+[(-Rr+(Rr+d)*math.sin(a),Rr-(Rr+d)*math.cos(a)) for a in [math.pi/2*i/20 for i in range(21)]]+[(d,LB)]
def slab(name,pth,z0,z1,m):
    q=pth+[(-LA,LB)];n=len(q);v=[(x,y,z0) for x,y in q]+[(x,y,z1) for x,y in q];return obj(name,mesh(name,v,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)],m,False))
slab('remate',grow(.015),F1,F1+.035,dark);o_=slab('losa',grow(-.10),F1,F1+.20,cap);o_.data.materials.append(capA)
for p_ in o_.data.polygons: p_.material_index=1 if p_.center.x<-.75 and p_.center.y<1 else 0
[box('esc',(x,.75,F1+.2+h_/2),(l_,1.1,h_),capA,.01) for x,l_,h_ in((-11.6,3.6,.07),(-7.6,4.4,.17),(-3.6,3.6,.10))];[box('esc',(-.75,y,F1+.2+h_/2),(1.1,l_,h_),cap,.01) for y,l_,h_ in((3.4,3.2,.08),(7.0,4.0,.13),(11,4,.05),(15,3,.10))];strip('perf',grow(.012),F0-.03,F0+.02,dark)
# cielo raso del alero (deja libre el interior)
AW,BW=1.65,-1.05   # pared A en y=AW, pared B en x=BW
obj('raso',mesh('raso',[(-LA,.0,F0),(-1.0,0,F0),(0,1.0,F0),(0,LB,F0),(BW-.1,LB,F0),(BW-.1,AW+.1,F0),(-LA,AW+.1,F0)],[(0,1,5,6),(1,2,5),(2,3,4,5)],sof,False))
# juntas de los paneles
for x in(-.98,-3.6,-6.15,-6.53,-8.98,-11.4): box('j',(x,-.002,(F0+F1)/2),(.014,.012,F1-F0),dark,0)
for y in(1.02,1.24,3.75,6.05,8.35,10.7,13.1,15.4): box('j',(.002,y,(F0+F1)/2),(.012,.014,F1-F0),dark,0)
glass=M('vidrio');glass.b.inputs['Base Color'].default_value=(.9,.95,.95,1);tb_=glass.add('ShaderNodeBsdfTransparent');gb=glass.add('ShaderNodeBsdfGlossy',i_Roughness=.02);fr=glass.add('ShaderNodeFresnel',i_IOR=1.45);mx_=glass.add('ShaderNodeMixShader');glass.ln(fr.outputs[0],mx_.inputs[0]);glass.ln(tb_.outputs[0],mx_.inputs[1]);glass.ln(gb.outputs[0],mx_.inputs[2]);glass.ln(mx_.outputs[0],glass.out.inputs['Surface']);glass=glass.m
# paredes con vanos
def wallA(x0,x1): box('pa',((x0+x1)/2,AW,F0/2),(x1-x0,.18,F0),wall,.004)
OP=2.28
A_=[(-10.55,-6.95),(-5.75,-1.95)];xs=[-LA]+[a for p in A_ for a in p]+[BW+.08]
for i in range(0,len(xs),2): wallA(xs[i],xs[i+1])
for a,b in A_:
    box('dn',((a+b)/2,AW,(OP+F0)/2),(b-a,.18,F0-OP),wall,0);box('mt',((a+b)/2,AW-.04,OP-.03),(b-a+.06,.24,.16),trim,.006);[box('lama',((a+b)/2,AW+.02,OP-.13-.055*k_),(b-a-.12,.03,.048),trim,.012) for k_ in range(3 if a<-8 else 1)]
    box('mp',((a+b)/2+.15,AW-.02,OP/2),(.075,.075,OP),orp,.006);box('riel',((a+b)/2,AW,.166),(b-a,.10,.012),gal,.002)
B_=[(2.75,5.55),(6.35,8.75)];ys=[AW-.084]+[a for p in B_ for a in p]+[LB]
for i in range(0,len(ys),2): box('pb',(BW,(ys[i]+ys[i+1])/2,F0/2),(.18,ys[i+1]-ys[i],F0),wall,.004)
for a,b in B_:
    c=(a+b)/2;box('dn',(BW,c,(OP+F0)/2+.04),(.18,b-a,F0-OP-.08),wall,0);box('zo',(BW+.10,c,.085),(.20,b-a+.22,.11),trim,.012);box('zo2',(BW,c,.15),(.10,b-a,.05),brn,.004);box('mt',(BW+.01,c,OP+.03),(.2,b-a,.10),trim,.004)
    box('mj',(BW-.03,a+.02,OP/2),(.08,.035,OP),brn,.003);box('mj',(BW-.01,b-.05,OP/2),(.13,.10,OP),brn,.004)
    box('ma',(BW-.03,c+.12,1.2),(.03,.03,2.1),gal,0);obj('v',mesh('v',[(BW,a,.18),(BW,b,.18),(BW,b,OP),(BW,a,OP)],[(0,1,2,3)],glass,False))
# columnas
lathe('col',[(.175,0),(.175,F0)],orp,48,(-6.5,.42,0));box('col',(-1.35,.42,F0/2),(.30,.30,F0),orp,.012)
pvc=simple('pvc',(.80,.80,.77),.45);tube('baj',[[(-1.57,.33,.16),(-1.57,.33,F0)]],.045,pvc,res=4);[box('abr',(-1.57,.33,z),(.11,.11,.03),gal,.004) for z in(.7,1.7,2.6)]
tube('esc1',[[(-1.3,.3,F0-.32),(-.35,.12,F0-.02)]],.028,dark,res=3)
def tex(name,f,rough=.5):
    k=M(name);t=k.add('ShaderNodeTexImage');t.image=bpy.data.images.load(f);k.ln(t.outputs[0],k.b.inputs['Base Color']);k.b.inputs['Roughness'].default_value=rough;return k.m
af=tex('afiche','/tmp/r/afiche.png',.35);ca_=tex('cajas','/tmp/r/atlas.png',.5)
o=lathe('colv',[(.175,0),(.175,F0)],orp,48,(-11.7,.42,0));o=lathe('colaf',[(.18,.55),(.18,F0-.15)],af,48,(-11.7,.42,0));uv=o.data.uv_layers.new(name='UVMap')
for p in o.data.polygons:
    for li in p.loop_indices: c=o.data.vertices[o.data.loops[li].vertex_index].co;uv.data[li].uv=((math.atan2(c.y,c.x)/(2*math.pi))%1,(c.z-.55)/(F0-.7))
paper=simple('papel',(.80,.79,.74),.7);box('aviso',(-6.42,.235,1.62),(.15,.012,.21),paper,0,(0,0,.4));box('aviso',(-6.32,AW-.095,1.72),(.20,.006,.24),paper,0);box('aviso2',(-10.72,AW-.095,1.55),(.16,.006,.22),paper,0)
# cajas con empaque genérico: todas en una sola malla
BV=[];BF=[];BU=[]
_im=bpy.data.images['atlas.png'];_px=__import__('numpy').array(_im.pixels[:]).reshape(1280,1280,4)[::-1];CL=[i for i in range(64) if _px[i//8*160:i//8*160+160,i%8*160:i%8*160+160,:3].mean()>.62] or [0]
rb=random.Random(11)
def tb(c,s_,cell=None,rot=0):
    cell=rb.randrange(64) if cell is None else cell;cu,cv=(cell%8)/8,(7-cell//8)/8;i=len(BV);co=[(a*s_[0]/2,b*s_[1]/2,d*s_[2]/2) for a in(-1,1) for b in(-1,1) for d in(-1,1)];q0,q1=math.cos(rot),math.sin(rot)
    BV.extend((c[0]+x*q0-y*q1,c[1]+x*q1+y*q0,c[2]+z) for x,y,z in co)
    for f_,ax in(((0,1,3,2),0),((4,6,7,5),0),((0,4,5,1),1),((2,3,7,6),1),((0,2,6,4),2),((1,5,7,3),2)):
        BF.append(tuple(i+k_ for k_ in f_))
        for k_ in f_: p=(k_>>2&1,k_>>1&1,k_&1);u,v_=[(p[1],p[2]),(p[0],p[2]),(p[0],p[1])][ax];BU.append((cu+(.004+u*.117),cv+(.004+v_*.117)))
# interior: disposición tomada de las fotos (mostradores de vidrio, tablero de herramientas, rollos, parlante); empaques genéricos sin marcas
IN=paint('int',(.74,.74,.71),.8,.05);yel=paint('amar',(.86,.50,.03),.6,.05);gr=simple('estante',(.035,.037,.042),.4,.4);navy=paint('azulm',(.02,.07,.26),.6,.05);teal=simple('expo',(.03,.20,.19),.5);blk=simple('negro',(.012,.012,.013),.55);wht=simple('blanco',(.80,.80,.79),.3,0,0,.3);tubo=simple('tuboaz',(.03,.16,.45),.4);nar=simple('tubona',(.85,.20,.02),.45);car=paint('carton',(.45,.31,.17),.85,.15);verd=paint('planta',(.05,.20,.04),.8,.6,.8,18);alu=simple('aluminio',(.55,.56,.58),.3,.9)
LW=-12.35
box('ib',(-7,6.6,1.5),(12,.1,3),IN,0);box('ic',(-3.0,9.2,1.5),(3.9,.1,3),IN,0);box('iw',(-5.0,8,1.5),(.1,2.8,3),yel,0);box('itecho',(-7,5.4,F0-.02),(12,7.6,.05),IN,0)
# pared izquierda: abajo amarilla, arriba tablero azul de exhibición con luminarias
box('iz',(LW,4.2,.62),(.1,5,.98),yel,0);box('iz2',(LW,4.2,2.0),(.1,5,1.8),wht,0);box('tab',(LW+.07,3.6,1.72),(.04,3.0,1.15),navy,.004)
for i in range(9):
    for j in range(3):
        y=2.25+i*.33;z=1.32+j*.38
        if (q_:=rb.random())<.28: lathe('pl',[(.001,.02),(.07,.02),(.075,0)],wht,28,(LW+.09,y,z),rot=(0,math.pi/2,0))
        elif q_<.75: box('pl',(LW+.10,y,z),(.03,rb.choice((.12,.16,.22)),rb.choice((.10,.14))),rb.choice((wht,wht,gal)),.006)
# tablero ranurado con herramientas colgadas en el fondo
box('peg',(-9.2,6.5,1.72),(5.6,.05,1.35),wht,0)
for k_ in range(9): box('ran',(-9.2,6.47,1.12+k_*.15),(5.6,.012,.012),gal,0)
hc=[simple('hr%d'%i,c,.4) for i,c in enumerate([(.65,.03,.02),(.02,.02,.022),(.75,.25,.02),(.02,.10,.35),(.45,.46,.48),(.02,.25,.12),(.80,.62,.05)])]
for i in range(44):
    for j in range(4):
        if rb.random()<.86:
            x=-11.9+i*.123;z=2.25-j*.32;hh=rb.uniform(.12,.26);m_=rb.choice(hc)
            box('hm',(x,6.43,z-hh/2),(rb.uniform(.025,.05),.03,hh),m_,.006)
            if rb.random()<.6: box('hm2',(x,6.42,z-.02),(rb.uniform(.07,.10),.035,rb.uniform(.03,.06)),rb.choice(hc),.008)
grc=simple('estante claro',(.50,.52,.54),.4,.3)
def shelf(x0,x1,y,ax=0,zs=(.22,.62,1.02,1.42,1.82,2.22),dn=.95,big=1,gr=gr):
    pr=lambda u,d:((u,y+d) if ax==0 else (y+d,u))
    for z in zs:
        c=pr((x0+x1)/2,0);box('e',(*c,z),((x1-x0),.38,.03) if ax==0 else (.38,(x1-x0),.03),gr,0);u=x0+.05
        while u<x1-.15:
            a=rb.uniform(.09,.26)*big;hh=rb.uniform(.10,.30);c=pr(u+a/2,rb.uniform(-.05,.03));cell=None
            if rb.random()<dn:
                k_=rb.randrange(64);n_=rb.choice((1,1,2,3)) if hh<.16 else 1
                for q_ in range(n_):
                    if (q_+1)*hh<.35: tb((*c,z+.016+hh*(q_+.5)),(a,.26,hh*.98) if ax==0 else (.26,a,hh*.98),k_,rb.uniform(-.04,.04))
            u+=a+rb.uniform(.004,.03)
    for u in(x0,x1):
        for d in(-.17,.17): c=pr(u,d);box('m',(*c,1.2),(.035,.035,2.4),gr,0)
shelf(-6.4,-5.1,6.25);shelf(-4.6,-1.5,8.9);shelf(3.0,5.5,-2.55,1,dn=.8,gr=grc);shelf(6.4,8.7,-2.2,1,dn=.9,gr=grc);shelf(2.4,3.6,-3.6,1,gr=grc)
# mostradores de vidrio con marco negro y tres repisas
def vit(x0,x1,y,h_=.98,d=.5):
    for x in(x0,x1):
        for yy in(y-d/2,y+d/2): box('vm',(x,yy,.16+h_/2),(.03,.03,h_),blk,0)
    for z in(.18,.16+h_): 
        for yy in(y-d/2,y+d/2): box('vm',((x0+x1)/2,yy,z),(x1-x0,.03,.035),blk,0)
        for x in(x0,x1): box('vm',(x,y,z),(.03,d,.035),blk,0)
    for z in(.22,.50,.78):
        box('vr',((x0+x1)/2,y,z),(x1-x0-.02,d-.04,.012),wht if z<.3 else gal,0);u=x0+.05
        while u<x1-.12:
            a=rb.uniform(.07,.17);hh=rb.uniform(.06,.19)
            if rb.random()<.95: tb((u+a/2,y+rb.uniform(-.09,-.02),z+.01+hh/2),(a,.2,hh),rb.choice(CL) if rb.random()<.7 else None,rb.uniform(-.06,.06))
            u+=a+.012
    obj('vv',mesh('vv',[(x0,y-d/2-.01,.2),(x1,y-d/2-.01,.2),(x1,y-d/2-.01,.14+h_),(x0,y-d/2-.01,.14+h_)],[(0,1,2,3)],glass,False))
    obj('vl',mesh('vl',[(x1+.01,y-d/2,.2),(x1+.01,y+d/2,.2),(x1+.01,y+d/2,.14+h_),(x1+.01,y-d/2,.14+h_)],[(0,1,2,3)],glass,False));box('vt',((x0+x1)/2,y,.17+h_),(x1-x0,d,.012),simple('cristal',(.55,.62,.62),.06),0)
for a in(-11.6,-10.05,-8.5,-6.95): vit(a,a+1.5,4.5)
for x,y,rz in((-9.6,4.55,.5),(-6.3,4.55,.7)): box('mon',(x,y,1.42),(.50,.03,.31),blk,.006,(0,0,rz));box('mon2',(x,y+.03,1.23),(.05,.04,.16),blk,0);box('mon3',(x,y+.02,1.16),(.22,.16,.015),blk,.003)
for i in range(16): u=rb.uniform(-11.4,-5.7);tb((u,4.5+rb.uniform(-.1,.12),1.20+.05),(rb.uniform(.1,.24),.18,.13),None,rb.uniform(-.4,.4))
# rollos de cable y manguera, parlante, tubos, cartones, escoba
def coils(x,y,n,rr=.31,m_=blk):
    for k_ in range(n): q=rr*rb.uniform(.95,1.05);tube('rollo',[[(x+rb.uniform(-.01,.01)+(q-.045*w_)*math.cos(a),y+(q-.045*w_)*math.sin(a),.21+k_*.085+.012*w_) for a in [2*math.pi*i/40 for i in range(40)]] for w_ in range(3)],.036,m_,res=2,cyc=True)
coils(-5.0,2.75,6);coils(-3.35,3.5,5);coils(-3.0,2.9,3,.28,navy);coils(-10.0,2.9,4,.27,simple('rojo',(.5,.03,.02),.5));coils(-4.4,3.6,7)
box('parl',(-4.05,2.75,.71),(.46,.42,1.10),blk,.02,(0,0,.45))
for z in(.45,.93):
    for a,b_,m_ in((.185,.012,gal),(.165,.02,gr),(.06,.03,blk)): lathe('cono',[(.001,b_),(a,b_),(a+.006,0)],m_,40,(-4.05+math.sin(.45)*.215,2.75-math.cos(.45)*.215,z),rot=(math.pi/2,0,.45))
for i in range(7): tube('tb',[[(-2.55-i*.045,3.4+.02*i,.16),(-2.75-i*.05,4.6,2.45)]],.017,tubo,res=2)
lathe('tn',[(.001,.95),(.10,.95),(.10,.16)],nar,32,(-9.1,2.5,0));lathe('tn',[(.001,.75),(.07,.75),(.07,.16)],nar,32,(-8.85,2.65,0))
for i in range(4): box('ct',(-10.15+i*.03,2.35+i*.09,.65),(.40,.02,.95),car,.002,(-.12,0,.5))
box('mv',(LW+.10,2.05,1.0),(.08,.5,1.1),verd,.02);tube('esco',[[(-7.35,2.1,.3),(-7.2,1.95,1.5)]],.012,nar,res=2);box('esco2',(-7.36,2.11,.22),(.28,.07,.12),blk,.01,(0,0,.3))
# tablero vertical de interruptores y luminarias junto a la jamba derecha
box('exb',(-2.75,2.02,1.12),(.62,.06,1.90),teal,.01);box('exc',(-2.75,1.985,2.0),(.62,.02,.13),wht,0)
for j in range(6):
    for i in range(2):
        x=-2.89+i*.28;z=.34+j*.27
        if (i+j)%3==0: lathe('pl',[(.001,.02),(.09,.02),(.095,0)],wht,28,(x,1.985,z),rot=(math.pi/2,0,0))
        else: box('pl',(x,1.98,z),(.18,.025,.18),wht,.006);box('pl2',(x,1.965,z),(.10,.012,.12),gal,.003)
# vidrieras: cajas de cartón al pie, caballetes, panel solar y cinta en X
for i in range(9): tb((-1.42-rb.uniform(0,.12),3.45+(i%4)*.44,.33+.29*(i//4)),(.36,.42,.28),rb.choice((2, 5, 10, 11, 13, 15, 17, 19, 21, 22, 24, 31, 33, 34, 36, 38, 39, 44, 45, 50, 51, 52, 54, 60)),rb.uniform(-.05,.05))
for y0 in(3.05,): tube('cab',[[(-1.9,y0,.16),(-1.75,y0+.28,1.25),(-1.9,y0+.56,.16)],[(-1.5,y0,.16),(-1.75,y0+.28,1.25),(-1.5,y0+.56,.16)],[(-1.9,y0+.1,.5),(-1.5,y0+.1,.5)],[(-1.9,y0+.17,.85),(-1.5,y0+.17,.85)]],.018,alu,res=2)
k=M('solar');tc=k.add('ShaderNodeTexCoord');b_=k.add('ShaderNodeTexBrick',i_Scale=1.0,i_Mortar_Size=.004);b_.offset=0;b_.inputs['Brick Width'].default_value=.16;b_.inputs['Row Height'].default_value=.16;b_.inputs['Color1'].default_value=(.006,.012,.045,1);b_.inputs['Color2'].default_value=(.008,.016,.06,1);b_.inputs['Mortar'].default_value=(.45,.47,.5,1);mp_=k.add('ShaderNodeMapping');mp_.inputs['Rotation'].default_value=(0,math.pi/2,0);k.ln(tc.outputs['Object'],mp_.inputs['Vector']);sx=k.add('ShaderNodeSeparateXYZ');cx=k.add('ShaderNodeCombineXYZ');k.ln(tc.outputs['Object'],sx.inputs[0]);k.ln(sx.outputs[1],cx.inputs[0]);k.ln(sx.outputs[2],cx.inputs[1]);k.ln(cx.outputs[0],b_.inputs['Vector']);k.ln(b_.outputs[0],k.b.inputs['Base Color']);k.b.inputs['Roughness'].default_value=.12
box('solar',(-1.24,7.0,1.08),(.035,1.0,1.75),k.m,0,(0,-.08,0));[box('sm',(-1.24+.08*(.0 if abs(z)<.5 else z*1.0),7.0+y,1.08+z),(.045,sy_,sz_),alu,.002,(0,-.08,0)) for y,z,sy_,sz_ in((0,.875,1.03,.035),(0,-.875,1.03,.035),(.5,0,.035,1.78),(-.5,0,.035,1.78))]
cin=simple('cinta',(.75,.76,.78),.6)
for y in(4.15,7.6):
    for s_ in(-1,1): box('cx',(BW+.012,y,1.42),(.004,.045,.62),cin,0,(s_*.72,0,0))
# piso, vereda, calle
box('piso',(-LA/2-.55,5.72,.09),(LA-1.0,7.94,.14),tl,0);box('portal',(-LA/2-.4,.95,.09),(LA-.8,1.6,.14),tl,0);box('canto',(-LA/2-.4,.14,.085),(LA-.8,.07,.15),trim,.004)
sw=lambda d:[(-40,-d)]+[(-Rr+(Rr+d)*math.sin(a),Rr-(Rr+d)*math.cos(a)) for a in [math.pi/2*i/20 for i in range(21)]]+[(d,45)]
def reg(nm,d,z,m):
    q=sw(d)+[(-40,45)];return obj(nm,mesh(nm,[(x,y,z) for x,y in q]+[(x,y,z-.4) for x,y in q],[tuple(range(len(q)))]+[(k,k+len(q),k+1+len(q),k+1) for k in range(len(q)-1)],m,False))
reg('vereda',1.75,.02,con);
q0,q1=sw(1.75),sw(1.92);v=[];f=[]
for (a,b),(c,d) in zip(q0,q1): v+=[(a,b,.025),(c,d,.02),(c,d,-.2)]
for i in range(len(q0)-1): f+=[(3*i,3*i+1,3*i+4,3*i+3),(3*i+1,3*i+2,3*i+5,3*i+4)]
obj('bord',mesh('b',v,f,curb,False))
# asfalto mojado, como en la foto de día
k=M('asfalto');tc=k.add('ShaderNodeTexCoord');n=k.add('ShaderNodeTexNoise',i_Scale=.32,i_Detail=6,i_Roughness=.6);n2=k.add('ShaderNodeTexNoise',i_Scale=70,i_Detail=3)
for a in(n,n2):k.ln(tc.outputs['Object'],a.inputs['Vector'])
rr=k.ramp([(.40,(.07,.07,.07)),(.60,(.42,.42,.42))]);k.ln(n.outputs[0],rr.inputs[0]);k.ln(rr.outputs[0],k.b.inputs['Roughness'])
cr=k.ramp([(.40,(.012,.012,.014)),(.62,(.045,.044,.043))]);k.ln(n.outputs[0],cr.inputs[0]);k.ln(cr.outputs[0],k.b.inputs['Base Color'])
ml=k.add('ShaderNodeMath',operation='MULTIPLY');k.ln(n2.outputs[0],ml.inputs[0]);k.ln(rr.outputs[0],ml.inputs[1]);bp=k.add('ShaderNodeBump',i_Strength=.5,i_Distance=.012);k.ln(ml.outputs[0],bp.inputs['Height']);k.ln(bp.outputs[0],k.b.inputs['Normal'])
obj('calle',mesh('c',[(-90,-90,-.13),(90,-90,-.13),(90,90,-.13),(-90,90,-.13)],[(0,1,2,3)],k.m,False))
# juntas de vereda y señalización gastada
for i in range(26): box('jv',(-26+i*2.6-.9,-.85,.018),(.018,1.72,.008),dark,0) if -26+i*2.6<0 else None
for i in range(16): box('jv',(.85,2+i*2.6,.018),(1.72,.018,.008),dark,0)
k=M('pintura');tc=k.add('ShaderNodeTexCoord');n=k.add('ShaderNodeTexNoise',i_Scale=2.6,i_Detail=9,i_Roughness=.75);k.ln(tc.outputs['Object'],n.inputs['Vector']);rr=k.ramp([(.46,(0,0,0)),(.62,(.8,.8,.8))]);k.ln(n.outputs[0],rr.inputs[0]);k.ln(rr.outputs[0],k.b.inputs['Alpha']);k.b.inputs['Base Color'].default_value=(.42,.42,.40,1);k.b.inputs['Roughness'].default_value=.5
for i in range(7): obj('z',mesh('z',[(-7.5+i*.95,-5.6,-.126),(-7.05+i*.95,-5.6,-.126),(-7.05+i*.95,-2.7,-.126),(-7.5+i*.95,-2.7,-.126)],[(0,1,2,3)],k.m,False))
uvm=mesh('cajas',BV,BF,ca_,False);u_=uvm.uv_layers.new(name='UVMap');u_.data.foreach_set('uv',[a for p in BU for a in p]);obj('cajas',uvm)
# sol de vereda: semáforo, tacho, rejilla, pasto en el bordillo
verde=simple('poste verde',(.008,.045,.03),.4,.2,0,.3);sx_,sy_=.74,-.86
lathe('sem',[(.001,.02),(.20,.02),(.20,.07),(.13,.12),(.10,.34),(.052,.42),(.052,3.66),(.063,3.68),(.001,3.74)],verde,40,(sx_,sy_,0))
sm=obj('semr',None,(sx_+.12,sy_+.09,3.2),(0,0,.76+1.95),.84)
def ch(o): o.parent=sm;return o
ch(box('sb',(.0,-.24,0),(.34,.20,.98),blk,.02));ch(box('sv',(0,-.128,0),(.30,.02,.92),simple('chapa',(.05,.15,.07),.6),.004));ch(box('svm',(0,-.135,0),(.40,.02,1.04),blk,.01));[ch(box('sa',(0,-.07,z),(.05,.14,.04),verde,0)) for z in(-.36,.36)]
for z,c in((.31,(.16,.008,.006)),(0,(.18,.09,.006)),(-.31,(.006,.10,.05))):
    ch(lathe('lente',[(.001,.012),(.09,.006),(.115,0)],simple('l',c,.12,0,0,.6),32,(0,-.342,z),rot=(math.pi/2,0,0)))
    ch(obj('vis',mesh('vis',[(.135*math.cos(a),y,z+.135*math.sin(a)) for a in [math.pi*(-.08+1.16*i/16) for i in range(17)] for y in(-.34,-.52)],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(16)],blk)))
rj=paint('tacho',(.50,.022,.016),.45,.12);lathe('tac',[(.13,.02),(.17,.62)],rj,4,(-2.15,-.42,.0),rot=(0,0,math.pi/4+.2));tb_g=simple('tapa',(.20,.21,.22),.5);box('tap',(-2.15,-.42,.70),(.30,.30,.16),tb_g,.05,(0,0,.2));box('tap2',(-2.11,-.585,.70),(.20,.012,.10),blk,.004,(0,0,.2))
for k_ in range(9): box('rej',(-.05+k_*.055,-1.28,.024),(.03,.34,.012),dark,0,(0,0,0))
box('rejm',(.17,-1.28,.021),(.56,.42,.006),blk,0)
gs=leafmat('pasto',(.03,.07,.012),(.14,.22,.04),.3)
def tuft(seed):
    q=random.Random(seed);v=[];f=[]
    for _ in range(34):
        a=q.uniform(0,6.28);l=q.uniform(.05,.17);x,y=q.gauss(0,.05),q.gauss(0,.05);dx,dy=math.cos(a)*l*q.uniform(.2,.9),math.sin(a)*l*q.uniform(.2,.9);nx,ny=-math.sin(a)*.005,math.cos(a)*.005;i=len(v)
        v+=[(x-nx,y-ny,0),(x+nx,y+ny,0),(x+dx*.5+nx,y+dy*.5+ny,l*.65),(x+dx*.5-nx,y+dy*.5-ny,l*.65),(x+dx,y+dy,l*.8)];f+=[(i,i+1,i+2,i+3),(i+3,i+2,i+4)]
    return mesh('tuft',v,f,gs)
tf=[tuft(i) for i in range(6)];rg=random.Random(21);cv=sw(1.95);cum=[]
for (a,b),(c,d) in zip(cv,cv[1:]):
    L_=math.hypot(c-a,d-b);n_=int(L_*(13 if a<-2.5 else 5))+1
    for _ in range(n_):
        t=rg.random();x,y=a+(c-a)*t,b+(d-b)*t
        if x<-24 or y>26: continue
        dens=noise.noise((x*.55,y*.55,3));
        if dens<(-.12 if x<-2.5 else .12): continue
        obj('pasto',rg.choice(tf),(x+rg.gauss(0,.05),y+rg.gauss(0,.05),-.13 if rg.random()<.75 else .02),(0,0,rg.uniform(0,6)),rg.uniform(.7,1.7))
for y in [2.2+rg.random()*9 for _ in range(26)]: obj('pasto',rg.choice(tf),(BW+.12+rg.random()*.05,y,.02),(0,0,rg.uniform(0,6)),rg.uniform(.3,.8))
# grietas de la vereda
for _ in range(16):
    x,y=(rg.uniform(-11,.2),rg.uniform(-1.6,-.1)) if rg.random()<.6 else (rg.uniform(.1,1.6),rg.uniform(1,9));p=[(x,y,.0215)];a=rg.uniform(0,6.28)
    for _ in range(9): a+=rg.uniform(-.7,.7);x+=math.cos(a)*.11;y+=math.sin(a)*.11;p.append((x,y,.0215))
    tube('gr',[p],.0035,blk,res=0)
rm_=random.Random(3)
for x in(-10.6,-9.1,-7.6,-5.4,-4.0,-2.6): box('her',(x,.05,F0-.045),(.36,.05,.02),blk,0);box('her2',(x-.17,.02,F0-.05),(.03,.07,.09),gal,0)
for y in(1.9,3.9,5.9,8.0,10.2,12.4): box('her',(-.05,y,F0-.045),(.05,.36,.02),blk,0);box('her2',(-.02,y+.17,F0-.05),(.07,.03,.09),gal,0)
for _ in range(16): x=rm_.uniform(-11,-1.4);box('marca',(x,AW-.093,rm_.uniform(2.42,2.8)),(.018,.004,rm_.uniform(.03,.10)),brn if rm_.random()<.3 else blk,0,(0,rm_.uniform(-.5,.5),0))
for _ in range(18): y=rm_.uniform(1.9,12);box('marca',(BW+.093,y,rm_.uniform(2.42,2.82)),(.004,.016,rm_.uniform(.02,.08)),blk,0,(rm_.uniform(-.5,.5),0,0))
azs=simple('azul gastado',(.05,.20,.42),.7);obj('tri',mesh('tri',[(-1.42,AW-.094,1.62),(-1.17,AW-.094,1.62),(-1.19,AW-.094,1.98)],[(0,1,2)],azs,False))
# ---------- letrero
face=emis('cara',2.6);face.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.86,.86,.84,1);side=emis('canto',.6);side.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.7,.7,.69,1)
blue=simple('azul',(.008,.045,.40),.6);blue.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.12;_b=blue.node_tree.nodes['Principled BSDF'].inputs;_b['Emission Color'].default_value=(.012,.06,.75,1);_b['Emission Strength'].default_value=1.0;bolt=emis('rayo',5.5,(1,.36,.045));bolt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.85,.40,.06,1);led=emis('led',4)
fo=bpy.data.fonts.load('/tmp/r/mont-900.ttf');fo2=bpy.data.fonts.load('/tmp/r/mont-800.ttf')
def text(t,width,sp,fo=fo,dp=.055):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=fo;c.size=1;c.extrude=.0;c.space_character=sp;c.resolution_u=12;o=obj('t',c);bpy.context.view_layer.update()
    x=[q.co.x for q in o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().vertices];k=width/(max(x)-min(x));c.extrude=dp/k;bpy.context.view_layer.update()
    m=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);m.transform(Matrix.Rotation(math.pi/2,4,'X')@Matrix.Scale(k,4)@Matrix.Translation((-min(x),0,0)));m.materials.clear();m.materials.append(face);m.materials.append(side)
    for p in m.polygons: p.material_index=0 if p.normal.y<-.95 else 1; p.use_smooth=False
    return m
HS=[(32,2.6),(62,17.4),(49.2,17.4),(49.2,36.4),(14.8,36.4),(14.8,17.4),(2,17.4)];BO=[(33.3,10.6),(39.6,10.6),(35.3,18.6),(37.9,18.1),(34.1,24.6),(36.4,24.2),(26.6,36.1),(30.6,26.3),(28.1,26.8),(31.2,20.6),(28.6,21)]
def poly(pts,y0,y1,m): 
    pts=list(reversed(pts));n=len(pts);v=[(x,y0,z) for x,z in pts]+[(x,y1,z) for x,z in pts];return mesh('p',v,[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[((k+1)%n,k,n+k,n+(k+1)%n) for k in range(n)],m,False)
q=1.22/60;loc=lambda p,g=1:[((x-32)*q*g,(20-y)*q*g) for x,y in p]
def off(pts,d):
    n=len(pts);A_r=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n));sg=1 if A_r>0 else -1;o=[]
    for i in range(n):
        a,b,c=Vector(pts[i-1]),Vector(pts[i]),Vector(pts[(i+1)%n]);u=(b-a).normalized();v=(c-b).normalized();n1=Vector((u.y,-u.x))*sg;n2=Vector((v.y,-v.x))*sg;m=(n1+n2);m=m/max(.35,m.dot(n1));o.append(tuple(b+m*d))
    return o
mW=text('WASI',2.95,1.11);mE=text('Electricidad',3.7,1.26,fo2,.032);mH=poly(loc(HS),-.062,.03,blue);mO=poly(off(loc(HS),.055),-.05,.04,face);mB=poly([(a*1.12-.0,b*.98-.012) for a,b in loc(BO)],-.085,-.05,bolt)
hl=bpy.data.curves.new('hl','CURVE');hl.dimensions='3D';hl.bevel_depth=.018;sp_=hl.splines.new('POLY');sp_.points.add(6);sp_.points.foreach_set('co',[a for x,z in loc(HS,1.05) for a in(x,.0,z-.004,1)]);sp_.use_cyclic_u=True;hl.materials.append(led)
bs=mesh('bs',[(-.46,-.06,-.462),(.46,-.06,-.462),(.46,-.06,-.415),(-.46,-.06,-.415)],[(0,1,2,3)],face,False)
az2=simple('azul2',(.008,.05,.36),.6);o=obj('casita',poly(loc(HS,.72),-.02,.02,az2),(-9.6,6.36,2.12));o=obj('calco',poly(loc(HS,.20),-.003,.003,az2),(-6.35,AW-.099,1.76));zb=F0+.21;zc=(F0+F1)/2
def sign(o,ang,place):
    MM=Matrix.Translation((*o,0))@Matrix.Rotation(ang,4,'Z')
    for m,g,u,z in place: a=obj('s',m);a.matrix_world=MM@Matrix.Translation((u,-.09,z));a.lightgroup=g or ''
def pl(w,e,i): return [(mW,'let',w,zb),(mE,'let',e,zb+.02),(mO,'let',i,zc),(mH,'let',i,zc),(bs,'let',i,zc),(hl,'let',i,zc),(mB,'bolt',i,zc)]
sign((0,0),0,pl(-10.95,-7.45,-2.5));sign((0,0),math.pi/2,pl(1.35,4.75,9.75))
# brazos de luz de la losa, cables, palmera
for x,y,dx,dy in((-9.9,1.1,0,-1),(-5.2,1.1,0,-1),(-1.2,3.2,1,0),(-1.2,8.6,1,0)):
    e_=(x+dx*2.5,y+dy*2.5,F1+1.12);tube('br',[[(x,y,F1+.2),e_,(e_[0]+dx*.10,e_[1]+dy*.10,e_[2]-.01)]],.019,gal,res=3);lathe('camp',[(.001,.05),(.035,.045),(.05,0),(.10,-.09)],gal,24,(e_[0]+dx*.14,e_[1]+dy*.14,e_[2]-.02),rot=(-dy*-.5,dx*-.5,0))
for x,y,h_ in((-1.7,6.4,1.5),(-2.0,10.2,2.1),(-7.0,2.5,1.0)): tube('ant',[[(x,y,F1),(x,y,F1+h_)]]+[[(x-.28+.05*q_,y,F1+h_-.12*q_),(x+.28-.05*q_,y,F1+h_-.12*q_)] for q_ in range(1,4)],.007,gal,res=1)
g1=leafmat('h1',(.012,.05,.012),(.05,.14,.03));g2=leafmat('h2',(.02,.07,.014),(.08,.18,.035));tr=simple('tronco',(.09,.065,.045),.9)
pal=[leaf_palm(g1,1.7,34,d,i) for i,d in enumerate((.6,.9,1.15))];ban=[leaf_banana(g2,1.5,.2,d,i) for i,d in enumerate((.7,1.0,1.25))]
rosette('p',pal,(-7.6,12.4,0),26,1.55,6.9,(-.35,1.0),tr,2);mon=[leaf_banana(g2,.5,.09,d,i) for i,d in enumerate((.6,.9))];[rosette('m',mon,(-.75-.2*(i%2),5.6+.32*i,F1+.2),9,rb.uniform(.55,.95),.05,(.2,1.2),None,i) for i in range(5)]
r=random.Random(9);box('edif',(-7,21,1.6),(11,7,3.2),con,.01);box('vecino',(-22.1,6.2,1.7),(18,7,3.4),paint('vec',(.24,.25,.24),.9),.01)
# local vecino: franja más clara, afiches sin texto, heladera
vo=paint('franja vecina',(.86,.34,.05),.5,.1,.03);box('fv',(-17.0,.15,(F0+F1)/2),(8.0,.28,F1-F0),vo,.004);box('fv2',(-17.0,.3,F1+.1),(8,.5,.2),cap,0);box('rv',(-17,1.4,F0+.02),(8,2.6,.04),sof,0);box('pv',(-17,2.7,F0/2),(8,.12,F0),paint('fv',(.10,.11,.11),.7),0);box('hel',(-13.7,2.2,1.0),(.75,.65,1.75),wht,.02);box('pis',(-17,1.2,.09),(8,2.4,.14),tl,0)
o=box('ban',(-15.2,1.55,2.45),(4.2,.04,.62),af,0);u_=o.data.uv_layers.new(name='UVMap')
for p in o.data.polygons:
    for li in p.loop_indices: c=o.data.vertices[o.data.loops[li].vertex_index].co;u_.data[li].uv=(c.x/2.2,c.z/1.4+.3)
for i in range(70):
    x,y=(r.uniform(-60,-12),r.uniform(13,40)) if r.random()<.5 else (r.uniform(-14,34),r.uniform(26,62));rosette('t',pal if r.random()<.55 else ban,(x,y,0),15,r.uniform(1.4,2.4),r.uniform(1.2,4.6),(-.2,.8),tr,i)
for i in range(75):
    x,y=r.uniform(-16,16),r.uniform(30,58);rosette('t',pal if r.random()<.5 else ban,(x,y,0),15,r.uniform(1.3,2.2),r.uniform(.8,3.6),(-.2,.8),tr,200+i)
box('fondo1',(9.5,21,1.7),(6,7,3.4),con,.01);box('fondo2',(9.8,29,2),(6,6,4),wall,.01);box('fondo3',(-4,24,1.6),(9,6,3.2),paint('v2',(.33,.31,.27),.9),.01)
for i in range(14): x=r.uniform(9,34);y=r.uniform(20,46);box('ca',(x+6,y,1.6),(r.uniform(4,8),r.uniform(4,7),r.uniform(2.8,4.2)),r.choice([wall,cap,con]),.01)
wire=lambda a,b,s:tube('w',[[(mix_(a[0],b[0],t/24),mix_(a[1],b[1],t/24),mix_(a[2],b[2],t/24)-s*4*(t/24)*(1-t/24)) for t in range(25)]],.012,dark,res=1)
mix_=lambda a,b,t:a+(b-a)*t
for k_,z in enumerate((7.6,7.9,8.4)): wire((-30,-3.6,z),(5.5,14,z-.4),.7+.1*k_)
tube('poste',[[(5.4,14,-.2),(5.4,14,9)]],.13,con,res=4);box('cru',(5.4,14,8.3),(1.9,.10,.12),con,.01,(0,0,.6));box('cru',(5.4,14,7.6),(1.5,.10,.10),con,.01,(0,0,.6));lathe('trafo',[(.001,.8),(.24,.8),(.26,.74),(.26,.04),(.001,0)],gal,32,(5.05,13.8,6.2));[lathe('ais',[(.04,0),(.055,.05),(.03,.1),(.05,.14),(.001,.17)],wht,16,(5.4+u*math.cos(.6),14+u*math.sin(.6),8.36)) for u in(-.85,-.4,.4,.85)];wire((5.4,14,6.4),(-.6,9,F1+.3),.35);wire((5.4,14,7.6),(-16,1,F1+.5),.7)
# luz del local
def area(p,sx,sy,e,c=(1,.97,.89)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=obj('a',l,p);o.lightgroup='shop';o.visible_camera=False;return o
for x in(-10,-7.4,-4.8,-2.6): area((x,4.6,F0-.1),1.2,.5,95)
area((-2.2,7.4,F0-.1),1.2,.5,95);dl=emis('dl',14,(1,.95,.86))
for x,y in((-8.8,.75),(-4.2,.75),(-1.3,1.0),(-.5,4.2),(-.5,7.6)):
    area((x,y,F0-.06),.3,.3,26);lg(box('dl',(x,y,F0-.015),(.36,.16,.02) if y<2 else (.16,.36,.02),dl,0),'shop')
area((-15,1.4,F0-.1),2.4,.5,34,(.86,1,.95));area((-13.7,1.8,1.4),.5,1.2,5,(.85,1,.95)).rotation_euler=(-math.pi/2,0,0)
# ---------- cielo
Wd=bpy.data.worlds.new('w');S.world=Wd;Wd.use_nodes=True;Wd.lightgroup='sky';Wd.mist_settings.start=300;Wd.mist_settings.depth=10;Wd.mist_settings.falloff='LINEAR';nt=Wd.node_tree;nd=nt.nodes;bg=nd['Background']
def add(t,**kw):
    a=nd.new(t)
    for x,y in kw.items(): setattr(a,x,y)
    return a
tc=add('ShaderNodeTexCoord');se=add('ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Generated'],se.inputs[0])
G=dict(gold=[(0,(1.0,.50,.17)),(.10,(1.0,.60,.30)),(.26,(.72,.60,.56)),(.55,(.30,.42,.62)),(1,(.16,.27,.50))],
 dusk=[(0,(1.0,.20,.045)),(.07,(.90,.17,.07)),(.18,(.50,.12,.17)),(.38,(.17,.075,.21)),(1,(.035,.035,.13))],
 night=[(0,(.10,.17,.33)),(.12,(.055,.10,.23)),(.4,(.022,.045,.12)),(1,(.008,.018,.06))])[wm]
cl=dict(gold=((1,.62,.34),.9),dusk=((1,.17,.09),.85),night=((.06,.09,.17),.5))[wm]
ab=add('ShaderNodeMath',operation='ABSOLUTE');nt.links.new(se.outputs[2],ab.inputs[0])
rp=add('ShaderNodeValToRGB');e=rp.color_ramp.elements
while len(e)<len(G): e.new(.5)
for a,(p,c_) in zip(e,G): a.position=p;a.color=(*c_,1)
nt.links.new(ab.outputs[0],rp.inputs[0])
# nubes en bandas, más densas cerca del horizonte
dv=add('ShaderNodeVectorMath',operation='DIVIDE');cb=add('ShaderNodeCombineXYZ');ad=add('ShaderNodeMath',operation='ADD');ad.inputs[1].default_value=.09;nt.links.new(ab.outputs[0],ad.inputs[0])
for z in range(3): nt.links.new(ad.outputs[0],cb.inputs[z])
nt.links.new(tc.outputs['Generated'],dv.inputs[0]);nt.links.new(cb.outputs[0],dv.inputs[1])
mp=add('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.55,.8,0);mp.inputs['Location'].default_value=(3.1,1.7,0);nt.links.new(dv.outputs[0],mp.inputs[0])
nz=add('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.0;nz.inputs['Detail'].default_value=9;nz.inputs['Roughness'].default_value=.56;nz.inputs['Distortion'].default_value=.35;nt.links.new(mp.outputs[0],nz.inputs['Vector'])
mr=add('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';mr.inputs[1].default_value=.42;mr.inputs[2].default_value=.64;mr.inputs[4].default_value=cl[1];nt.links.new(nz.outputs[0],mr.inputs[0])
mx=add('ShaderNodeMix',data_type='RGBA');nt.links.new(mr.outputs[0],mx.inputs[0]);nt.links.new(rp.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*cl[0],1)
# resplandor alrededor del sol

if P: loc_,tgt,ln=(8.3,-8.9,1.62),(-.25,.35,1.62),0
else: loc_,tgt,ln=(9.9,-10.9,1.62),(-.55,.75,1.62),0
dv_=Vector(tgt)-Vector(loc_);D=dv_.length;az=math.atan2(dv_.y,dv_.x)
SD=Vector((math.cos(az-(.06 if P else .16)),math.sin(az-(.06 if P else .16)),.07)).normalized()
dt=add('ShaderNodeVectorMath',operation='DOT_PRODUCT');dt.inputs[1].default_value=SD;nt.links.new(tc.outputs['Generated'],dt.inputs[0])
pw=add('ShaderNodeMath',operation='POWER');mxx=add('ShaderNodeMath',operation='MAXIMUM');mxx.inputs[1].default_value=0;nt.links.new(dt.outputs['Value'],mxx.inputs[0]);nt.links.new(mxx.outputs[0],pw.inputs[0]);pw.inputs[1].default_value=26 if wm=='gold' else 12
sc=add('ShaderNodeVectorMath',operation='SCALE');sc.inputs[0].default_value=dict(gold=(2.6,1.45,.5),dusk=(1.5,.35,.06),night=(.05,.08,.14))[wm];nt.links.new(pw.outputs[0],sc.inputs['Scale'])
aa=add('ShaderNodeVectorMath',operation='ADD');nt.links.new(mx.outputs[2],aa.inputs[0]);nt.links.new(sc.outputs[0],aa.inputs[1]);nt.links.new(aa.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1

fd=Vector((math.cos(az+.5),math.sin(az+.5),-.32))
if wm=='gold': sun(fd,1.5,.25,'sky',(1,.66,.40))
if wm=='dusk': sun(fd,.28,.5,'sky',(1,.42,.32))
if P: cc=cam(loc_,tgt,24*D/11.4,36,'VERTICAL',D,4,(0,.10));cc.data.sensor_height=24
else: cc=cam(loc_,tgt,36*D/14.6,36,'HORIZONTAL',D,4,(-.012,.045))
S.render.resolution_x=w;S.render.resolution_y=h;bpy.context.view_layer.update()
far=Vector(cc.location)+SD*200
A={a:[round(z,4) for z in w2c(S,cc,Vector(p))[:2]] for a,p in dict(bolt=(-2.5,-.17,zc),boltu=(-2.5,-.17,zc+.5),sun=far,w0=(.1,1.35,zb),w1=(.1,4.2,zb+.7),c=(0,.3,F0)).items()}
json.dump(A,open(out+'_a.json','w'));print(A)
if wm!='gold':
    for o in list(S.objects):
        if o.type=='LIGHT' and o.lightgroup=='shop': bpy.data.objects.remove(o);continue
        if o.lightgroup in('bolt','let','shop'):
            for sl in o.material_slots:
                b=sl.material and sl.material.node_tree.nodes.get('Principled BSDF')
                if b: b.inputs['Emission Strength'].default_value=0
if wm!='gold':
    # farola de sodio de la calle: baña la franja como en la foto de noche
    l=bpy.data.lights.new('sod','AREA');l.size=2.2;l.energy=dict(dusk=260,night=330)[wm];l.color=(1,.60,.28);o=obj('sod',l,(7.5,-9.5,7.5));o.rotation_euler=(Vector((-1.5,1,3.2))-o.location).to_track_quat('-Z','Y').to_euler();o.lightgroup='sky';o.visible_camera=False;o.visible_glossy=False
    lg(lathe('foc',[(.001,-.09),(.12,-.06),(.14,.02),(.001,.05)],emis('sodio',40,(1,.55,.16)),24,(8.6,19,6.6)),'sky')
tube('farola',[[(9.6,20,-.1),(9.6,20,6.6),(9.2,19.6,6.75),(8.6,19,6.65)]],.06,gal,res=3)
setup(w,h,spp,['sky','bolt','let','shop'] if wm=='gold' else ['sky'],out)
bpy.ops.render.render()
