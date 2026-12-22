import sys;sys.path.insert(0,'/tmp/r')
from lib import *
import json
from bpy_extras.object_utils import world_to_camera_view as w2c
mode,w,h,spp,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
reset();S=bpy.context.scene
P=mode=='p'
L1=(-.12,-.35,2.42) if P else (-.05,-.35,2.12)
L2=(.66,.75,1.86) if P else (1.75,.75,1.92)
L3=(-.86,1.75,1.74) if P else (-1.95,1.75,2.25)
X0=.12 if P else .55       # borde izquierdo del muro
wd=wood('madera',(.075,.032,.014),(.30,.15,.07),0);wv=wood('poste',(.07,.033,.016),(.25,.13,.062),2);wy=wood('viga',(.06,.028,.013),(.22,.11,.05),1)
tb=wood('mesa',(.11,.046,.018),(.42,.21,.09),0,.8,.32,.15);cy=cane('cana',((.26,.15,.07),(.52,.35,.18)));cl=plaster()
# piso
for i in range(34): box('tabla',(-4+i*.26,-1.2,-.02),(.252,6.2,.04),wood('piso',(.06,.03,.016),(.2,.105,.055),1,1,.42) if i==0 else bpy.data.materials['piso'],.004)
box('bajo',(0,-1.2,-.12),(12,6.4,.1),simple('neg',(.01,.008,.006),1),0)
# muro de barro + nicho
box('muro',(X0+3,1.55,1.6),(6,.28,3.6),cl,.03)
# cielo raso inclinado de caña
sl=.13
for i in range(150):
    x=-4.2+i*.056;tube('c',[[(x+.012*math.sin(i*7),-1.9,3.02-.0),(x,1.95,3.02+3.85*sl*-1+.5)]],.027,cy,res=2) if False else None
st=[[(-4.2+i*.056,-2.2,3.42),(-4.2+i*.056+.01*math.sin(i*5),2.35,2.86)] for i in range(150)]
tube('canas',st,.0275,cy,res=2);box('techo',(0,.1,3.22),(8.6,4.9,.03),wd,0,(-.1225,0,0))
for x in ((-2.75,-1.05,.55,2.1,3.7) if not P else (-1.7,-.62,.42,1.5)): tube('viga',[[(x,-2.2,3.32),(x+.02,2.4,2.765)]],.062,wy,res=5)
tube('dintel',[[(-5,1.6,2.80),(5,1.6,2.80)]],.075,wd,res=5)
for x in ((-3.15,X0-.12) if not P else (-1.55,X0-.10)): tube('poste',[[(x,1.45,0),(x+.015,1.45,1.4),(x,1.45,2.8)]],.085,wv,res=6)
# baranda de caña
for z in(.22,.95): tube('bar',[[(-5,1.45,z),(X0-.1,1.45,z+.01)]],.03,cy,res=3)
tube('barr',[[(-5+i*.125,1.45,.2),(-5+i*.125,1.45,.95)] for i in range(int((X0+4.9)/.125))],.013,cy,res=2)
# poste del reflector en el jardín
tube('pj',[[(L3[0]-.02,L3[1]+.16,0),(L3[0]-.02,L3[1]+.16,L3[2]+.45)]],.05,wv,res=5)
flood(L3,(math.radians(16),0,math.radians(26)),'l3',45,1.0)
sp=bpy.data.lights.new('sp','SPOT');sp.energy=150;sp.spot_size=2.2;sp.spot_blend=.9;sp.shadow_soft_size=.12;q=obj('sp',sp,(L3[0]+.06,L3[1]-.12,L3[2]-.02));q.rotation_euler=Vector((.35,.42,-.75)).to_track_quat('-Z','Y').to_euler();q.lightgroup='l3'
sp2=sp.copy();q=obj('sp2',sp2,(L3[0]-.15,L3[1]+.3,L3[2]+.1));q.rotation_euler=Vector((-.1,.95,-.28)).to_track_quat('-Z','Y').to_euler();q.lightgroup='l3';sp2.energy=560
pendant(L1,'l1',1.3,520,1.0);bulb(L2,'l2',1.2,700,1.35)
# mesa con canto vivo
n=60;v=[];tw=1.05 if P else 1.75
for z in(.70,.785):
    for k in range(2*n):
        s=-1 if k<n else 1;t=(k%n)/(n-1);t=t if k<n else 1-t
        v.append(((t-.5)*2*tw+(.0 if P else .05),-.55+s*(.44+.05*noise.noise((t*4,s*3,1))),z+(0 if z>.75 else .02*noise.noise((t*6,s,2)))))
m=2*n;f=[tuple(range(m,2*m)),tuple(reversed(range(m)))]+[(k,(k+1)%m,m+(k+1)%m,m+k) for k in range(m)]
o=obj('mesa',mesh('mesa',v,f,tb,False));b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=3
for x in(-tw*.7,tw*.7): box('pata',(x,-.55,.35),(.09,.6,.7),wd,.01)
# cuenco tallado, vasijas, plantas
bw=wood('cuenco',(.10,.038,.014),(.34,.15,.06),0,1.6,.3,.12)
bx=-.12 if P else .0
o=lathe('cuenco',[(.001,.0),(.09,.0),(.17,.03),(.255,.095),(.285,.135),(.275,.137),(.235,.095),(.15,.045),(.001,.03)],bw,96,(bx,-.62,.787),wob=.28);o.scale=(1.15,.8,1)
fr=simple('fruta',(.55,.13,.02),.4);fr2=simple('fruta2',(.62,.36,.04),.4)
for i,(x,y) in enumerate([(-.09,0),(.06,.04),(.0,-.07),(.14,-.03)]): lathe('fruta',[(.0005,-.05)]+[(.05*math.sin(a),-.048*math.cos(a)) for a in [math.pi*k/16 for k in range(1,16)]]+[(.0005,.046)],fr if i%2 else fr2,40,(bx+x,-.62+y,.787+.095))
cer=simple('ceram',(.30,.12,.06),.7);cer2=simple('ceram2',(.62,.55,.45),.8)
vas=[(.001,0),(.06,0),(.105,.06),(.12,.13),(.095,.21),(.05,.25),(.055,.29),(.045,.29),(.04,.24)]
g1=leafmat('hoja1',(.012,.05,.012),(.06,.17,.03));g2=leafmat('hoja2',(.02,.07,.014),(.10,.22,.035));tr=simple('tronco',(.09,.065,.045),.9)
ban=[leaf_banana(g2,1.5,.2,d,i) for i,d in enumerate((.7,1.0,1.25))];pal=[leaf_palm(g1,1.7,36,d,i) for i,d in enumerate((.6,.9,1.15))];mon=[leaf_mon(g1,.42,i) for i in range(3)]
# repisa bajo el foco
sx=L2[0]
box('repisa',(sx,1.28,1.08),(.95 if not P else .62,.27,.045),tb,.008)
for dx,s_,mt in((-.27,.8,cer),(.0,.62,cer2),(.24,.95,cer)):
    if P: dx*=.72
    lathe('vasija',[(a*s_,z*s_) for a,z in vas],mt,64,(sx+dx,1.27,1.103))
rosette('m',mon,(sx+(.24 if not P else .17),1.27,1.103+.26),6,.42,tilt=(-.2,.7),seed=5)
if not P:
    lathe('maceta',[(.001,0),(.17,0),(.23,.36),(.24,.38),(.21,.38),(.2,.33),(.001,.33)],cer,64,(2.75,.9,0));rosette('p',pal,(2.75,.9,.33),9,.75,tilt=(.1,.75),seed=3)
    lathe('maceta2',[(.001,0),(.10,0),(.13,.17),(.125,.18),(.001,.16)],cer2,64,(-1.25,-.5,.787));rosette('m',mon,(-1.25,-.5,.95),9,.62,tilt=(-.3,.8),seed=9)
else:
    lathe('maceta2',[(.001,0),(.075,0),(.10,.14),(.095,.15),(.001,.13)],cer2,64,(-.62,-.45,.787));rosette('m',mon,(-.62,-.45,.92),8,.46,tilt=(-.3,.8),seed=9)
# selva
gnd=simple('tierra',(.05,.045,.02),1);obj('suelo',mesh('s',[(-40,1.9,-.35),(40,1.9,-.35),(40,60,-.1),(-40,60,-.1)],[(0,1,2,3)],gnd))
q=random.Random(21)
for i in range(105):
    y=2.5+11*q.random()**1.4;x=q.uniform(-1,1)*(1.6+y*.75)-1.3
    if abs(x-L3[0])<.75 and y<3.4 and x>L3[0]-.2: y+=2
    if y<3 and x>X0+.4: continue
    k=q.random()
    if k<.36: rosette('b',ban,(x,y,-.3),8,q.uniform(.7,1.15),q.uniform(.1,1.0),(.0,.8),tr,i)
    elif k<.8: rosette('p',pal,(x,y,-.3),11,q.uniform(.7,1.3),q.uniform(0,.9),(.0,.8),tr,i)
    else: rosette('m',mon,(x,y,-.3),14,q.uniform(1,2),.2,(-.3,.9),None,i)
for i in range(40):
    y=q.uniform(6,20);x=q.uniform(-1,1)*(3+y*.62)-1.5;H=q.uniform(1.6,6.5)
    rosette('tree',pal if q.random()<.65 else ban,(x,y,-.3),17,q.uniform(1.5,2.4),H,(-.2,.8),tr,100+i)
# cortina de hojas fuera de cámara: sombras de sol sobre el muro
fr0=len(S.objects);
for i,(x,y,z,s) in enumerate([(-2.6,-3.2,2.9,1.0),(-1.5,-3.6,3.2,1.0),(-3.4,-2.6,2.2,1.0),(-.6,-3.9,3.4,.9),(-2.2,-4.2,3.9,1.0)]): 
    b4=set(S.objects);rosette('p',pal,(x,y,z),6,s,tilt=(-.5,.8),seed=40+i)
    for o in set(S.objects)-b4: o.visible_camera=False
# mundo
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.lightgroup='sky';W.mist_settings.start=7.2;W.mist_settings.depth=22;W.mist_settings.falloff='LINEAR';bg=W.node_tree.nodes['Background'];nt=W.node_tree
tc=nt.nodes.new('ShaderNodeTexCoord');sep=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sep.inputs[0]);nt.links.new(sep.outputs[2],rp.inputs[0]);rp.color_ramp.elements[0].color=(1,1,1,1);rp.color_ramp.elements[1].color=(.55,.62,.72,1);rp.color_ramp.elements[1].position=.6;nt.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1
sun((3.3,3.4,-1.42),6,.009,'day');sun((4.2,2.9,-.75),4,.02,'dusk')
if P: c=cam((-.02,-5.6,1.45),(-.02,0,1.62),24*5.0/3.0*1.0,36,'VERTICAL',5.1,1.6)
else: c=cam((0,-5.3,1.48),(.0,0,1.68),36,36,'HORIZONTAL',4.9,1.6)
S.render.resolution_x=w;S.render.resolution_y=h;bpy.context.view_layer.update()
A={k:[round(a,4) for a in w2c(S,c,Vector(p))[:2]] for k,p in dict(l1=L1,l2=L2,l3=L3,l1u=(L1[0],L1[1],L1[2]+.1),l2u=(L2[0],L2[1],L2[2]+.1),l3u=(L3[0],L3[1],L3[2]+.1)).items()}
json.dump(A,open(out+'_a.json','w'));print(A)
if len(sys.argv)>6: S.render.threads_mode="FIXED";S.render.threads=2
setup(w,h,spp,['sky','day','dusk','l1','l2','l3'],out)
bpy.ops.render.render()
