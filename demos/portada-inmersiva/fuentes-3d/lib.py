import bpy, math, random
from mathutils import Vector, Matrix, noise
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name,v,f,mat=None,smooth=True,uv=None):
    m=bpy.data.meshes.new(name); m.from_pydata(v,[],f); m.update()
    if smooth: m.shade_smooth()
    if mat: m.materials.append(mat)
    return m
def obj(name,data,loc=(0,0,0),rot=(0,0,0),sc=1):
    o=bpy.data.objects.new(name,data); bpy.context.scene.collection.objects.link(o)
    o.location=loc;o.rotation_euler=rot;o.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc
    return o
def box(name,c,s,mat,bev=.006,rot=(0,0,0)):
    x,y,z=[a/2 for a in s]
    v=[(i,j,k) for i in(-x,x) for j in(-y,y) for k in(-z,z)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=obj(name,mesh(name,v,f,mat,False),c,rot)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    return o
def lathe(name,prof,mat,n=96,loc=(0,0,0),cap=False,rot=(0,0,0),wob=0):
    v=[];f=[]
    for r,z in prof:
        for i in range(n):
            a=2*math.pi*i/n; q=r*(1+wob*noise.noise((math.cos(a)*1.3,math.sin(a)*1.3,z*3)))
            v.append((q*math.cos(a),q*math.sin(a),z))
    for k in range(len(prof)-1):
        for i in range(n):
            j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    if cap: f.append(tuple(reversed(range(n)))); f.append(tuple((len(prof)-1)*n+i for i in range(n)))
    return obj(name,mesh(name,v,f,mat),loc,rot)
def tube(name,strands,rad,mat,flat=1,res=2,loc=(0,0,0),cyc=False):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=rad;c.bevel_resolution=res
    for pts in strands:
        s=c.splines.new('POLY');s.points.add(len(pts)-1)
        s.points.foreach_set('co',[a for p in pts for a in (*p,1)]);s.use_cyclic_u=cyc;s.use_smooth=True
    c.materials.append(mat);return obj(name,c,loc)
# ---------- materiales
class M:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.n=s.t.nodes;s.b=s.n.get('Principled BSDF');s.out=s.n.get('Material Output')
    def add(s,t,**k):
        n=s.n.new(t)
        for a,b in k.items():
            if a.startswith('i_'): n.inputs[a[2:].replace('_',' ')].default_value=b
            else: setattr(n,a,b)
        return n
    def ln(s,a,b): s.t.links.new(a,b)
    def ramp(s,stops):
        r=s.n.new('ShaderNodeValToRGB');e=r.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p;q.color=(*c,1)
        return r
def simple(name,col,rough=.5,metal=0,trans=0,coat=0):
    k=M(name);b=k.b.inputs;b['Base Color'].default_value=(*col,1);b['Roughness'].default_value=rough;b['Metallic'].default_value=metal;b['Transmission Weight'].default_value=trans;b['Coat Weight'].default_value=coat;return k.m
def wood(name,a,b,axis=0,scale=1,rough=.55,bump=.25):
    k=M(name);tc=k.add('ShaderNodeTexCoord');mp=k.add('ShaderNodeMapping')
    s=[14*scale]*3;s[axis]=1.1*scale;mp.inputs['Scale'].default_value=s
    oi=k.add('ShaderNodeObjectInfo');cm=k.add('ShaderNodeCombineXYZ')
    ml=k.add('ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=37;k.ln(oi.outputs['Random'],ml.inputs[0])
    for i in range(3):k.ln(ml.outputs[0],cm.inputs[i])
    k.ln(cm.outputs[0],mp.inputs['Location']);k.ln(tc.outputs['Object'],mp.inputs['Vector'])
    n1=k.add('ShaderNodeTexNoise',i_Scale=1.0,i_Detail=8,i_Distortion=1.6);n2=k.add('ShaderNodeTexNoise',i_Scale=6,i_Detail=6)
    k.ln(mp.outputs[0],n1.inputs['Vector']);k.ln(mp.outputs[0],n2.inputs['Vector'])
    r=k.ramp([(.28,a),(.5,tuple((x+y)/2 for x,y in zip(a,b))),(.72,b)]);k.ln(n1.outputs[0],r.inputs[0])
    hs=k.add('ShaderNodeHueSaturation');mr=k.add('ShaderNodeMapRange');mr.inputs[3].default_value=.7;mr.inputs[4].default_value=1.2
    k.ln(oi.outputs['Random'],mr.inputs[0]);k.ln(mr.outputs[0],hs.inputs['Value']);k.ln(r.outputs[0],hs.inputs['Color']);k.ln(hs.outputs[0],k.b.inputs['Base Color'])
    bp=k.add('ShaderNodeBump',i_Strength=bump,i_Distance=.01);k.ln(n2.outputs[0],bp.inputs['Height']);k.ln(bp.outputs[0],k.b.inputs['Normal'])
    k.b.inputs['Roughness'].default_value=rough;return k.m
def plaster():
    k=M('barro');tc=k.add('ShaderNodeTexCoord')
    a=k.add('ShaderNodeTexNoise',i_Scale=1.6,i_Detail=9,i_Roughness=.62);b=k.add('ShaderNodeTexNoise',i_Scale=22,i_Detail=9,i_Roughness=.7);v=k.add('ShaderNodeTexNoise',i_Scale=5,i_Detail=5)
    for n in(a,b,v):k.ln(tc.outputs['Object'],n.inputs['Vector'])
    r=k.ramp([(.3,(.33,.19,.105)),(.5,(.46,.29,.17)),(.7,(.58,.40,.25))]);k.ln(a.outputs[0],r.inputs[0]);k.ln(r.outputs[0],k.b.inputs['Base Color'])
    p=k.add('ShaderNodeBump',i_Strength=.55,i_Distance=.03);k.ln(v.outputs[0],p.inputs['Height'])
    q=k.add('ShaderNodeBump',i_Strength=.5,i_Distance=.012);k.ln(b.outputs[0],q.inputs['Height']);k.ln(p.outputs[0],q.inputs['Normal']);k.ln(q.outputs[0],k.b.inputs['Normal'])
    k.b.inputs['Roughness'].default_value=.9;return k.m
def leafmat(name,a,b,tr=.45):
    k=M(name);oi=k.add('ShaderNodeObjectInfo');tc=k.add('ShaderNodeTexCoord');n=k.add('ShaderNodeTexNoise',i_Scale=3,i_Detail=4);k.ln(tc.outputs['Object'],n.inputs['Vector'])
    ad=k.add('ShaderNodeMath',operation='ADD');k.ln(oi.outputs['Random'],ad.inputs[0]);k.ln(n.outputs[0],ad.inputs[1])
    ha=k.add('ShaderNodeMath',operation='MULTIPLY');ha.inputs[1].default_value=.5;k.ln(ad.outputs[0],ha.inputs[0])
    r=k.ramp([(.2,a),(.8,b)]);k.ln(ha.outputs[0],r.inputs[0]);k.ln(r.outputs[0],k.b.inputs['Base Color']);k.b.inputs['Roughness'].default_value=.38
    t=k.add('ShaderNodeBsdfTranslucent');g=k.add('ShaderNodeHueSaturation',i_Value=1.7,i_Saturation=1.15);k.ln(r.outputs[0],g.inputs['Color']);k.ln(g.outputs[0],t.inputs['Color'])
    m=k.add('ShaderNodeMixShader');m.inputs[0].default_value=tr;k.ln(k.b.outputs[0],m.inputs[1]);k.ln(t.outputs[0],m.inputs[2]);k.ln(m.outputs[0],k.out.inputs['Surface']);return k.m
def emis(name,st,col=(1,1,1),soft=False):
    k=M(name);k.b.inputs['Base Color'].default_value=(.8,.8,.8,1);k.b.inputs['Emission Color'].default_value=(*col,1);k.b.inputs['Emission Strength'].default_value=st;k.b.inputs['Roughness'].default_value=.25
    if soft:
        lw=k.add('ShaderNodeLayerWeight',i_Blend=.35);mr=k.add('ShaderNodeMapRange');mr.inputs[3].default_value=st;mr.inputs[4].default_value=st*.35;k.ln(lw.outputs['Facing'],mr.inputs[0]);k.ln(mr.outputs[0],k.b.inputs['Emission Strength'])
    return k.m
def cane(name='fibra',col=((.30,.15,.055),(.62,.38,.17))):
    k=M(name);tc=k.add('ShaderNodeTexCoord');n=k.add('ShaderNodeTexNoise',i_Scale=38,i_Detail=5);k.ln(tc.outputs['Object'],n.inputs['Vector'])
    r=k.ramp([(.3,col[0]),(.7,col[1])]);k.ln(n.outputs[0],r.inputs[0]);k.ln(r.outputs[0],k.b.inputs['Base Color']);k.b.inputs['Roughness'].default_value=.45
    t=k.add('ShaderNodeBsdfTranslucent');k.ln(r.outputs[0],t.inputs['Color']);m=k.add('ShaderNodeMixShader');m.inputs[0].default_value=.25
    k.ln(k.b.outputs[0],m.inputs[1]);k.ln(t.outputs[0],m.inputs[2]);k.ln(m.outputs[0],k.out.inputs['Surface']);return k.m
# ---------- productos (origen = punto de luz)
def lg(o,g): o.lightgroup=g; return o
def cord(top,mat,z0,loc,r=.0035): return tube('cable',[[(0,0,z0),(0,0,top)]],r,mat,loc=loc)
def pendant(loc,group,top,power,S=1.0):
    """Lámpara de fibra tejida. Boca de 0.27 m de radio."""
    can=cane();dark=simple('laton',(.32,.2,.09),.35,1);blk=simple('cord',(.02,.017,.015),.6)
    H=.46
    def rad(t): # t 0 boca -> 1 tope
        return (.262+.03*math.sin(math.pi*min(1,t*1.5)))*(1-max(0,(t-.32)/.68)**2.3*.80)
    def P(a,t,dr=0): return ((rad(t)+dr)*math.cos(a)*S,(rad(t)+dr)*math.sin(a)*S,(t*H-.16)*S)
    st=[];N=58;K=110
    for d in(1,-1):
        for i in range(N):
            p=[]
            for k in range(K+1):
                t=k/K;a=2*math.pi*i/N+d*t*1.75
                p.append(P(a,t,d*.0032*math.cos(math.pi*(t*1.75*N/math.pi))))
            st.append(p)
    w=tube('tejido',st,.0031*S,can,res=1,loc=loc)
    rib=[[P(2*math.pi*i/23,k/60,-.004) for k in range(61)] for i in range(23)]
    tube('costillas',rib,.0024*S,can,res=1,loc=loc)
    rings=[]
    for t,rr in((0,.0),(.012,.003),(.026,0),(.33,.003),(.35,.003),(.985,0),(1,0)):
        rings.append([P(2*math.pi*k/160,t,rr) for k in range(160)])
    tube('aros',rings,.0068*S,can,res=3,loc=loc,cyc=True)
    zt=(H-.16)*S
    lathe('tapa',[(0.001,zt+.05*S),(.02*S,zt+.048*S),(.026*S,zt+.02*S),(.07*S,zt+.004),(.07*S,zt-.004)],dark,64,loc)
    lathe('soq',[(.02*S,zt),(.021*S,.075*S),(.017*S,.055*S)],blk,48,loc)
    cord(top,blk,zt+.04*S,loc)
    lg(bulbglass(loc,power,.034*S),group)
def bulbglass(loc,power,r):
    pr=[(.0005,-r)]+[(r*math.sin(a),-r*math.cos(a)) for a in [math.pi*k/24 for k in range(1,17)]]+[(r*.6,r*1.25),(r*.5,r*1.7)]
    return lathe('luz',pr,emis('luz%d'%R.randrange(9999),power),48,loc)
def bulb(loc,group,top,power,S=1.0):
    """Foco LED A60 colgante con portalámparas."""
    blk=simple('soq',(.018,.018,.02),.32,0,0,.4);wh=simple('cuerpo',(.86,.86,.85),.28,0,0,.3);met=simple('rosca',(.75,.72,.66),.22,1);c=simple('cord2',(.02,.017,.015),.6)
    r=.031*S
    pr=[(.0003,-r)]+[(r*math.sin(a),-r*math.cos(a)) for a in [math.pi*k/40 for k in range(1,24)]]
    g=lathe('luz',pr,emis('globo',power,soft=True),96,loc);lg(g,group)
    e=pr[-1]
    lathe('cuerpo',[e,(e[0]*1.012,e[1]+.0015*S),(r*.93,r*.55),(r*.72,r*1.15),(r*.55,r*1.6),(r*.47,r*1.72),(r*.43,r*1.74)],wh,96,loc)
    lathe('rosca',[(r*(.43+.025*math.sin(k*1.5)),r*(1.74+k*.028)) for k in range(18)],met,64,loc)
    lathe('soq',[(r*.40,r*1.98),(r*.62,r*1.98),(r*.66,r*2.03),(r*.66,r*3.25),(r*.6,r*3.4),(r*.3,r*3.62),(r*.16,r*3.7),(r*.13,r*4.05)],blk,96,loc)
    cord(top,c,r*3.6,loc,.0034*S)
def flood(loc,rot,group,power,S=1.0,bracket=True):
    """Reflector LED plano. Mira hacia -Y local."""
    al=simple('alu',(.028,.03,.034),.38,.35,0,.2);gl=simple('marco',(.012,.012,.014),.18,0,0,.6);ref=simple('refl',(.75,.75,.75),.25,.6)
    root=obj('refl',None,loc,rot,S)
    def ch(o,p=None): o.parent=root; return o
    W,H,D=.30,.23,.034
    ch(box('cuerpo',(0,.012,0),(W,D,H),al,.012))
    for i in range(15): ch(box('aleta',(-W/2+.03+i*(W-.06)/14,.04,0),(.004,.03,H-.05),al,.001))
    ch(box('marco1',(0,-.008,H/2-.011),(W,.012,.022),gl,.004));ch(box('marco2',(0,-.008,-H/2+.011),(W,.012,.022),gl,.004))
    ch(box('marco3',(W/2-.011,-.008,0),(.022,.012,H),gl,.004));ch(box('marco4',(-W/2+.011,-.008,0),(.022,.012,H),gl,.004))
    ch(box('fondo',(0,-.0055,0),(W-.04,.002,H-.04),ref,0))
    led=emis('led%d'%R.randrange(9999),power)
    nx,ny=12,8
    for i in range(nx):
        for j in range(ny):
            o=ch(box('led',(-.112+i*.224/(nx-1),-.0085,-.074+j*.148/(ny-1)),(.0095,.004,.0095),led,.0015));lg(o,group)
    if bracket:
        for sx in(-1,1):
            ch(box('br',(sx*(W/2+.012),.02,.05),(.004,.026,.19),al,.0015))
            o=ch(lathe('perno',[(.001,-.009),(.012,-.009),(.012,.004)],simple('ac',(.6,.6,.6),.3,1),24,(sx*(W/2+.02),.02,0),rot=(0,math.pi/2,0)))
        ch(box('br2',(0,.02,.146),(W+.028,.026,.004),al,.0015))
    return root
# ---------- plantas
def leaf_banana(m,L=1.5,W=.2,droop=1.0,seed=0):
    r=random.Random(seed);v=[];f=[];n=22;c=6
    for i in range(n+1):
        t=i/n;a=.95-droop*1.5*t*t;y=0
        w=W*math.sin(math.pi*min(1,t*.93+.07))**.55*(1 if t<.97 else .4)
        x=L*t*math.cos(.4*droop*t);z=L*(.8*t-droop*.85*t*t)
        for j in range(-c,c+1):
            q=j/c;v.append((x,w*q,z+abs(q)*w*.35-(.02*math.sin(i*2.1+j)+.015*r.random())*abs(q)))
    for i in range(n):
        tear=[r.random()<.10 for _ in(0,1)]
        for j in range(2*c):
            if tear[j>=c] and abs(j-c+.5)>1.5: continue
            a=i*(2*c+1)+j;f.append((a,a+1,a+2*c+2,a+2*c+1))
    return mesh('ban',v,f,m)
def leaf_palm(m,L=1.7,n=34,droop=.8,seed=0):
    r=random.Random(seed);v=[];f=[]
    def C(t): return Vector((L*t*(1-.12*droop*t),0,L*(.62*t-droop*.8*t*t)))
    for k in range(20):
        a=C(k/20);b=C((k+1)/20);w=.011*(1-k/21);i=len(v)
        v+=[a+Vector((0,-w,0)),a+Vector((0,w,0)),b+Vector((0,w,0)),b+Vector((0,-w,0))];f.append((i,i+1,i+2,i+3))
    for s in(-1,1):
        for k in range(n):
            t=.14+.86*k/n;p=C(t);l=L*.36*math.sin(math.pi*min(.97,t*.8+.16))**.8*(.9+.2*r.random())
            d=Vector((.62+.4*t,s*(1-.25*t),-.12-.25*r.random())).normalized();side=Vector((d.y*-s,d.x*s,0)).normalized()*.017*L/1.5;i=len(v)
            m1=p+d*l*.45+side+Vector((0,0,.01));m2=p+d*l*.45-side;e=p+d*l+Vector((0,0,-l*.28))
            v+=[p,m1,e,m2];f.append((i,i+1,i+2,i+3))
    return mesh('pal',v,f,m)
def leaf_mon(m,L=.42,seed=0):
    r=random.Random(seed);v=[(0,0,0)];n=40
    for i in range(n+1):
        a=-math.pi*.93+2*math.pi*.93*i/n;q=.5*(1+.28*math.cos(a))*(1 if i%5 else .55)
        x=L*(.42+q*math.cos(a));y=L*q*math.sin(a)*1.0;v.append((x,y,.18*L*math.sin(x/L*2)-abs(y)*.25-.25*x*x))
    v[0]=(L*.42,0,.08*L);return mesh('mon',v,[(0,i,i+1) for i in range(1,n+1)],m)
def rosette(kind,protos,loc,n,sc,stem=0,tilt=(.1,.7),stemmat=None,seed=0):
    r=random.Random(seed);a0=r.random()*6
    for i in range(n):
        a=a0+i*2.399;o=obj('hoja',r.choice(protos),(loc[0],loc[1],loc[2]+stem),(r.uniform(-.25,.25),-r.uniform(*tilt),a),sc*r.uniform(.75,1.15))
    if stem and stemmat:
        tube('tallo',[[(loc[0]+.04*math.sin(k),loc[1],loc[2]+stem*k/5) for k in range(6)]],.035*sc if kind!='tree' else .045*sc,stemmat,res=3)
# ---------- render
def setup(w,h,spp,groups,out,transparent=False,threads=0):
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.015
    c.use_denoising=False;c.max_bounces=7;c.diffuse_bounces=4;c.glossy_bounces=3;c.transmission_bounces=4;c.transparent_max_bounces=6;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.render.film_transparent=transparent;s.render.use_persistent_data=True
    s.render.compositor_device='CPU'
    if threads: s.render.threads_mode='FIXED';s.render.threads=threads
    vl=s.view_layers[0];vl.use_pass_z=True;vl.use_pass_mist=True;vl.cycles.denoising_store_passes=True
    for g in groups: vl.lightgroups.add(name=g)
    t=bpy.data.node_groups.new('c','CompositorNodeTree');s.compositing_node_group=t
    rl=t.nodes.new('CompositorNodeRLayers');f=t.nodes.new('CompositorNodeOutputFile');f.directory=out;f.file_name='p';f.format.file_format='OPEN_EXR_MULTILAYER';f.format.color_depth='16'
    for g in groups:
        d=t.nodes.new('CompositorNodeDenoise');t.links.new(rl.outputs['Combined_'+g],d.inputs['Image']);t.links.new(rl.outputs['Denoising Albedo'],d.inputs['Albedo']);t.links.new(rl.outputs['Denoising Normal'],d.inputs['Normal'])
        f.file_output_items.new('RGBA',g);t.links.new(d.outputs[0],f.inputs[g])
    f.file_output_items.new('FLOAT','z');t.links.new(rl.outputs['Depth'],f.inputs['z'])
    f.file_output_items.new('FLOAT','mist');t.links.new(rl.outputs['Mist'],f.inputs['mist'])
    f.file_output_items.new('FLOAT','a');t.links.new(rl.outputs['Alpha'],f.inputs['a'])
def cam(loc,target,lens,sensor=36,fit='HORIZONTAL',dof=None,f=2.8,shift=(0,0)):
    c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_width=sensor;c.sensor_fit=fit;c.shift_x,c.shift_y=shift
    if dof: c.dof.use_dof=True;c.dof.focus_distance=dof;c.dof.aperture_fstop=f
    o=obj('cam',c,loc);o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o;return o
def sun(d,st,ang,g,col=(1,1,1)):
    l=bpy.data.lights.new(g,'SUN');l.energy=st;l.angle=ang;l.color=col;o=obj(g,l);o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler();o.lightgroup=g;return o
