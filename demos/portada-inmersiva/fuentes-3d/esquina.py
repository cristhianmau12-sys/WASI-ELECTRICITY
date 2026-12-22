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
ora=paint('franja',(.80,.115,.018),.38,.10,.03,1.2);wall=paint('pared',(.74,.74,.72),.8,.12,.1);orp=paint('columna',(.83,.27,.025),.5);trim=paint('marco',(.72,.20,.03),.5)
cap=paint('losa',(.06,.06,.06),.9,.4);con=paint('vereda',(.27,.26,.24),.85,.35,.4,1.4);curb=paint('bordillo',(.42,.32,.10),.85,.55,.4,2.2);sof=paint('cielo raso',(.78,.78,.76),.8,.05)
dark=simple('perfil',(.02,.02,.022),.4,.4);gal=simple('galv',(.35,.36,.38),.4,.8)
def tile():
    k=M('ceramica');tc=k.add('ShaderNodeTexCoord');b=k.add('ShaderNodeTexBrick',i_Scale=1.0,i_Mortar_Size=.006);b.offset=0
    b.inputs['Brick Width'].default_value=.45;b.inputs['Row Height'].default_value=.45;b.inputs['Color1'].default_value=(.72,.72,.70,1);b.inputs['Color2'].default_value=(.66,.66,.65,1);b.inputs['Mortar'].default_value=(.35,.35,.34,1)
    k.ln(tc.outputs['Object'],b.inputs['Vector']);k.ln(b.outputs[0],k.b.inputs['Base Color']);k.b.inputs['Roughness'].default_value=.16;return k.m
tl=tile()
F0,F1=2.92,4.02;Rr=1.0;LA,LB=13.0,12.5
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
slab('losa',grow(.07),F1,F1+.13,cap);strip('perf',grow(.012),F0-.03,F0+.02,dark)
# cielo raso del alero (deja libre el interior)
AW,BW=1.65,-1.05   # pared A en y=AW, pared B en x=BW
obj('raso',mesh('raso',[(-LA,.0,F0),(-1.0,0,F0),(0,1.0,F0),(0,LB,F0),(BW-.1,LB,F0),(BW-.1,AW+.1,F0),(-LA,AW+.1,F0)],[(0,1,5,6),(1,2,5),(2,3,4,5)],sof,False))
# juntas de los paneles
for x in(-1.05,-3.6,-6.45,-6.85,-9.3,-11.9): box('j',(x,-.002,(F0+F1)/2),(.014,.012,F1-F0),dark,0)
for y in(1.05,3.35,5.6,7.4,9.9): box('j',(.002,y,(F0+F1)/2),(.012,.014,F1-F0),dark,0)
# paredes con vanos
def wallA(x0,x1): box('pa',((x0+x1)/2,AW,F0/2),(x1-x0,.18,F0),wall,.004)
OP=2.28
A_=[(-10.55,-6.95),(-5.75,-1.95)];xs=[-LA]+[a for p in A_ for a in p]+[BW+.08]
for i in range(0,len(xs),2): wallA(xs[i],xs[i+1])
for a,b in A_:
    box('dn',((a+b)/2,AW,(OP+F0)/2),(b-a,.18,F0-OP),wall,0);box('mt',((a+b)/2,AW-.02,OP-.05),(b-a,.2,.10),trim,.004)
    box('mp',((a+b)/2+.15,AW-.02,OP/2),(.07,.07,OP),orp,.004)
    for x in(a+.03,b-.03): box('mj',(x,AW-.02,OP/2),(.06,.2,OP),trim,.004)
B_=[(2.75,5.55),(6.35,8.75)];ys=[AW-.084]+[a for p in B_ for a in p]+[LB]
for i in range(0,len(ys),2): box('pb',(BW,(ys[i]+ys[i+1])/2,F0/2),(.18,ys[i+1]-ys[i],F0),wall,.004)
glass=M('vidrio');glass.b.inputs['Base Color'].default_value=(.9,.95,.95,1);tb_=glass.add('ShaderNodeBsdfTransparent');gb=glass.add('ShaderNodeBsdfGlossy',i_Roughness=.02);fr=glass.add('ShaderNodeFresnel',i_IOR=1.45);mx_=glass.add('ShaderNodeMixShader');glass.ln(fr.outputs[0],mx_.inputs[0]);glass.ln(tb_.outputs[0],mx_.inputs[1]);glass.ln(gb.outputs[0],mx_.inputs[2]);glass.ln(mx_.outputs[0],glass.out.inputs['Surface']);glass=glass.m
for a,b in B_:
    c=(a+b)/2;box('dn',(BW,c,(OP+F0)/2+.04),(.18,b-a,F0-OP-.08),wall,0);box('zo',(BW,c,.13),(.24,b-a,.10),trim,.004);box('mt',(BW+.01,c,OP+.03),(.2,b-a,.10),trim,.004)
    for y in(a+.03,b-.03): box('mj',(BW+.01,y,OP/2),(.2,.06,OP),trim,.004)
    box('ma',(BW,c,1.2),(.05,.045,2.1),dark,0);obj('v',mesh('v',[(BW,a,.18),(BW,b,.18),(BW,b,OP),(BW,a,OP)],[(0,1,2,3)],glass,False))
# columnas
for x in(-1.35,-6.5,-11.6): lathe('col',[(.17,0),(.17,F0)],orp,48,(x,.42,0))
# interior neutro: volúmenes genéricos, no reproduce el surtido real
IN=paint('int',(.72,.72,.69),.8,.05);yel=paint('amar',(.80,.45,.05),.7,.05);gr=simple('estante',(.10,.11,.12),.5,.3)
box('ib',(-7,6.6,1.5),(12,.1,3),IN,0);box('ic',(-3.0,9.2,1.5),(3.9,.1,3),IN,0);box('iw',(-5.0,8,1.5),(.1,2.8,3),yel,0);box('iz',(-LA,4,1.5),(.1,5.5,3),yel,0);box('itecho',(-7,5.4,F0-.02),(12,7.6,.05),IN,0)
bx=[simple('cj%d'%i,c,.55) for i,c in enumerate([(.55,.54,.51),(.07,.13,.27),(.38,.13,.05),(.22,.22,.22),(.42,.32,.20),(.34,.26,.17),(.66,.66,.64),(.60,.59,.56),(.10,.11,.13)])];r=random.Random(4)
def shelf(x0,x1,y,ax=0,zs=(.30,.68,1.06,1.44,1.82,2.18)):
    pr=lambda u,d:((u,y+d) if ax==0 else (y+d,u))
    for z in zs:
        c=pr((x0+x1)/2,0);box('e',(*c,z),((x1-x0),.36,.025) if ax==0 else (.36,(x1-x0),.025),gr,0);u=x0+.05
        while u<x1-.15:
            a=r.uniform(.07,.22);hh=r.uniform(.08,.31);c=pr(u+a/2,r.uniform(-.06,.04))
            if r.random()<.94: box('c',(*c,z+.013+hh/2),(a,.24,hh) if ax==0 else (.24,a,hh),r.choice(bx),.004)
            u+=a+r.uniform(.004,.02)
    for u in(x0,x1): c=pr(u,0);box('m',(*c,1.1),(.03,.36,2.2) if ax==0 else (.36,.03,2.2),gr,0)
shelf(2.0,6.4,-12.75,1);shelf(-12,-8.7,6.3);shelf(-8.4,-5.4,6.3);shelf(2.9,5.4,-2.15,1);shelf(6.5,8.6,-1.75,1);shelf(-4.6,-1.6,8.9)
for x0,x1 in((-10.3,-7.2),(-5.4,-2.5)): box('mo',((x0+x1)/2,4.4,.45),(x1-x0,.55,.9),bx[0],.01);box('mv',((x0+x1)/2,4.4,.96),(x1-x0,.6,.05),gr,.004)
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
for i in range(26): box('jv',(-26+i*1.5-.9,-.85,.018),(.018,1.72,.008),dark,0) if -26+i*1.5<0 else None
for i in range(16): box('jv',(.85,2+i*1.5,.018),(1.72,.018,.008),dark,0)
k=M('pintura');tc=k.add('ShaderNodeTexCoord');n=k.add('ShaderNodeTexNoise',i_Scale=2.6,i_Detail=9,i_Roughness=.75);k.ln(tc.outputs['Object'],n.inputs['Vector']);rr=k.ramp([(.46,(0,0,0)),(.62,(.8,.8,.8))]);k.ln(n.outputs[0],rr.inputs[0]);k.ln(rr.outputs[0],k.b.inputs['Alpha']);k.b.inputs['Base Color'].default_value=(.42,.42,.40,1);k.b.inputs['Roughness'].default_value=.5
for i in range(7): obj('z',mesh('z',[(-7.5+i*.95,-5.6,-.126),(-7.05+i*.95,-5.6,-.126),(-7.05+i*.95,-2.7,-.126),(-7.5+i*.95,-2.7,-.126)],[(0,1,2,3)],k.m,False))
# ---------- letrero
face=emis('cara',3.0);face.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.86,.86,.84,1);side=emis('canto',1.0);side.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.7,.7,.69,1)
blue=simple('azul',(.012,.05,.36),.3,0,0,.4);_b=blue.node_tree.nodes['Principled BSDF'].inputs;_b['Emission Color'].default_value=(.012,.06,.75,1);_b['Emission Strength'].default_value=1.0;bolt=emis('rayo',5.5,(1,.36,.045));bolt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.85,.40,.06,1);led=emis('led',4)
fo=bpy.data.fonts.load('/tmp/r/sign-l.ttf')
def text(t,width,sp):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=fo;c.size=1;c.extrude=.0;c.space_character=sp;c.resolution_u=12;o=obj('t',c);bpy.context.view_layer.update()
    x=[q.co.x for q in o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().vertices];k=width/(max(x)-min(x));c.extrude=.04/k;bpy.context.view_layer.update()
    m=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);m.transform(Matrix.Rotation(math.pi/2,4,'X')@Matrix.Scale(k,4)@Matrix.Translation((-min(x),0,0)));m.materials.clear();m.materials.append(face);m.materials.append(side)
    for p in m.polygons: p.material_index=0 if p.normal.y<-.95 else 1; p.use_smooth=False
    return m
HS=[(32,2.6),(62,17.4),(49.2,17.4),(49.2,36.4),(14.8,36.4),(14.8,17.4),(2,17.4)];BO=[(33.3,10.6),(39.6,10.6),(35.3,18.6),(37.9,18.1),(34.1,24.6),(36.4,24.2),(26.6,36.1),(30.6,26.3),(28.1,26.8),(31.2,20.6),(28.6,21)]
def poly(pts,y0,y1,m): 
    pts=list(reversed(pts));n=len(pts);v=[(x,y0,z) for x,z in pts]+[(x,y1,z) for x,z in pts];return mesh('p',v,[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[((k+1)%n,k,n+k,n+(k+1)%n) for k in range(n)],m,False)
q=1.22/60;loc=lambda p,g=1:[((x-32)*q*g,(20-y)*q*g) for x,y in p]
mW=text('WASI',2.85,1.03);mE=text('Electricidad',3.7,1.16);mH=poly(loc(HS),-.05,.03,blue);mB=poly([(a*1.0,b*.9-.012) for a,b in loc(BO)],-.075,-.05,bolt)
hl=bpy.data.curves.new('hl','CURVE');hl.dimensions='3D';hl.bevel_depth=.018;sp_=hl.splines.new('POLY');sp_.points.add(6);sp_.points.foreach_set('co',[a for x,z in loc(HS,1.05) for a in(x,.0,z-.004,1)]);sp_.use_cyclic_u=True;hl.materials.append(led)
bs=mesh('bs',[(-.44,-.05,-.385),(.44,-.05,-.385),(.44,-.05,-.35),(-.44,-.05,-.35)],[(0,1,2,3)],blue,False)
zb=F0+.21;zc=(F0+F1)/2
def sign(o,ang,place):
    MM=Matrix.Translation((*o,0))@Matrix.Rotation(ang,4,'Z')
    for m,g,u,z in place: a=obj('s',m);a.matrix_world=MM@Matrix.Translation((u,-.09,z));a.lightgroup=g or ''
def pl(w,e,i): return [(mW,'let',w,zb),(mE,'let',e,zb+.02),(mH,'let',i,zc),(bs,'let',i,zc),(hl,'let',i,zc),(mB,'bolt',i,zc)]
sign((0,0),0,pl(-11.15,-7.65,-2.45));sign((0,0),math.pi/2,pl(1.35,4.75,9.75))
# brazos de luz de la losa, cables, palmera
for x,y,dx,dy in((-9.5,.6,0,-1),(-4.6,.6,0,-1),(-.9,3.0,1,0),(-.9,8,1,0)):
    tube('br',[[(x,y,F1+.1),(x+dx*1.5,y+dy*1.5,F1+.75),(x+dx*1.7,y+dy*1.7,F1+.76)]],.022,gal,res=3);box('lm',(x+dx*1.8,y+dy*1.8,F1+.74),(.16 if dx==0 else .34,.34 if dx==0 else .16,.06),gal,.01)
g1=leafmat('h1',(.012,.05,.012),(.05,.14,.03));g2=leafmat('h2',(.02,.07,.014),(.08,.18,.035));tr=simple('tronco',(.09,.065,.045),.9)
pal=[leaf_palm(g1,1.7,34,d,i) for i,d in enumerate((.6,.9,1.15))];ban=[leaf_banana(g2,1.5,.2,d,i) for i,d in enumerate((.7,1.0,1.25))]
rosette('p',pal,(-5.2,9.5,0),20,1.45,5.7,(-.3,.9),tr,2);rosette('p',pal,(-3.4,13,0),18,1.2,4.9,(-.3,.9),tr,5)
r=random.Random(9);box('edif',(-6,16,2.1),(11,7,4.2),wall,.01);box('vecino',(-22.1,6.2,1.7),(18,9,3.4),paint('vec',(.24,.25,.24),.9),.01)
for i in range(70):
    x,y=(r.uniform(-60,-12),r.uniform(13,40)) if r.random()<.5 else (r.uniform(-14,34),r.uniform(26,62));rosette('t',pal if r.random()<.55 else ban,(x,y,0),15,r.uniform(1.7,3.0),r.uniform(2.5,8.5),(-.2,.8),tr,i)
for i in range(75):
    x,y=r.uniform(-16,16),r.uniform(30,58);rosette('t',pal if r.random()<.5 else ban,(x,y,0),15,r.uniform(1.6,2.8),r.uniform(1.0,6.5),(-.2,.8),tr,200+i)
box('fondo1',(9.5,21,1.7),(6,7,3.4),con,.01);box('fondo2',(9.8,29,2),(6,6,4),wall,.01);box('fondo3',(-4,24,1.6),(9,6,3.2),paint('v2',(.33,.31,.27),.9),.01)
for i in range(14): x=r.uniform(9,34);y=r.uniform(20,46);box('ca',(x+6,y,1.6),(r.uniform(4,8),r.uniform(4,7),r.uniform(2.8,4.2)),r.choice([wall,cap,con]),.01)
wire=lambda a,b,s:tube('w',[[(mix_(a[0],b[0],t/24),mix_(a[1],b[1],t/24),mix_(a[2],b[2],t/24)-s*4*(t/24)*(1-t/24)) for t in range(25)]],.012,dark,res=1)
mix_=lambda a,b,t:a+(b-a)*t
for k_,z in enumerate((7.6,7.9,8.4)): wire((-30,-3.6,z),(5.5,14,z-.4),.7+.1*k_)
tube('poste',[[(5.4,14,-.2),(5.4,14,9)]],.13,con,res=4)
# luz del local
def area(p,sx,sy,e,c=(1,.93,.82)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=obj('a',l,p);o.lightgroup='shop';o.visible_camera=False;return o
for x in(-10,-7.4,-4.8,-2.6): area((x,4.6,F0-.1),1.2,.5,52)
area((-2.2,7.4,F0-.1),1.2,.5,52);dl=emis('dl',14,(1,.95,.86))
for x,y in((-8.8,.75),(-4.2,.75),(-1.3,1.0),(-.5,4.2),(-.5,7.6)):
    area((x,y,F0-.06),.3,.3,26);lg(box('dl',(x,y,F0-.015),(.36,.16,.02) if y<2 else (.16,.36,.02),dl,0),'shop')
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
A={a:[round(z,4) for z in w2c(S,cc,Vector(p))[:2]] for a,p in dict(bolt=(-2.45,-.17,zc),boltu=(-2.45,-.17,zc+.5),sun=far,w0=(.1,1.35,zb),w1=(.1,4.2,zb+.7),c=(0,.3,F0)).items()}
json.dump(A,open(out+'_a.json','w'));print(A)
if wm!='gold':
    for o in list(S.objects):
        if o.type=='LIGHT' and o.lightgroup=='shop': bpy.data.objects.remove(o);continue
        if o.lightgroup in('bolt','let','shop'):
            for sl in o.material_slots:
                b=sl.material and sl.material.node_tree.nodes.get('Principled BSDF')
                if b: b.inputs['Emission Strength'].default_value=0
setup(w,h,spp,['sky','bolt','let','shop'] if wm=='gold' else ['sky'],out)
bpy.ops.render.render()
