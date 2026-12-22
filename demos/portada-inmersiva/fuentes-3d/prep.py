# EXR -> texturas webp (raíz cuadrada, con escala por capa) + scene.json
from dec import *;from PIL import Image,ImageFilter
import json,os
src,dst=sys.argv[1:3];J={}
def enc(x,name,q,mode='RGB',al=None):
    s=float(min(max(np.percentile(x,99.8),.02),3.2));v=np.sqrt(np.clip(x/s,0,1))
    rng=np.random.default_rng(1);v=np.clip(v*255+rng.random(v.shape[:2])[...,None]*.9-.45+.5,0,255).astype('u1')
    im=Image.fromarray(v)
    if al is not None: im.putalpha(Image.fromarray((np.clip(al,0,1)*255+.5).astype('u1')))
    im.save(f'{dst}/{name}.webp',quality=q,method=6,alpha_quality=90);return round(s,4)
for t in 'pl':
    r=load(f'{src}/{t}');r.setdefault('mist',np.clip((np.minimum(r['z'],50)-7.2)/22,0,1));m=r['mist'][...,None]*.8;m[r['z']>1e4]*=.55
    w=dict(sky=r['sky']*(1-m)+m*.75,day=r['day']*(1-m)+m*.10,dusk=r['dusk']*(1-m)+m*.14,l1=r['l1'],l2=r['l2'],l3=r['l3'])
    J[t]=dict(size=r['sky'].shape[1::-1],scale={k:enc(v,f'{t}-{k}',{'sky':84,'day':84,'dusk':82}.get(k,93)) for k,v in w.items()},a=json.load(open(f'{src}/{t}/_a.json')))
    d=np.clip((r['z']-3.6)/(9-3.6),0,1);im=Image.fromarray(((1-d)*255).astype('u1'));W=480 if t=='l' else 270
    im=im.resize((W,round(W*im.height/im.width))).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3));im.save(f'{dst}/{t}-z.webp',quality=70)
for i in (1,2,3):
    r=load(f'{src}/c{i}');a=r['a'][...,None];k=np.where(a>.004,r['key']/np.maximum(a,.004),0)
    # sangrado de color para bordes limpios
    J[f'c{i}']=dict(key=enc(k,f'c{i}-key',86,al=r['a']),own=enc(r['own'],f'c{i}-own',84))
json.dump(J,open(f'{dst}/scene.json','w'));print(json.dumps(J));print(sum(os.path.getsize(f'{dst}/{f}') for f in os.listdir(dst))//1024,'KB')
