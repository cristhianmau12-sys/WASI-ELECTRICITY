import sys;sys.path.insert(0,'/tmp/r')
from lib import *
k,w,h,spp,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
reset();S=bpy.context.scene
# encuadre: ancho visible en metros a la altura del objeto
if k=='pendant': pendant((0,0,0),'own',3,110);vis=.76;cz=.09;tilt=-.10
if k=='bulb': bulb((0,0,0),'own',3,4.2);vis=.145;cz=.045;tilt=-.06
if k=='flood': flood((0,0,0),(math.radians(10),0,math.radians(26)),'own',12);vis=.42;cz=.035;tilt=-.05
D=vis*6
asp=h/w
cam((0,-D*math.cos(tilt),D*math.sin(tilt)+cz),(0,0,cz),36*D/vis)
def area(loc,size,e,g):
    l=bpy.data.lights.new('a','AREA');l.size=size*vis;l.energy=e*vis*vis;o=obj('a',l,[a*vis for a in loc]);o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.lightgroup=g
area((-2.2,-1.6,1.6),1.6,62,'key');area((2.4,1.6,1.2),1.2,70,'key');area((.5,-3,-1.2),2.5,9,'key')
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.lightgroup='key';W.node_tree.nodes['Background'].inputs[0].default_value=(.07,.08,.1,1)
setup(w,h,spp,['key','own'],out,True)
bpy.ops.render.render()
