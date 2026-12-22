from dec import *;from PIL import Image
import json
src,dst=sys.argv[1:3];J=json.load(open(dst+'/scene.json'))
def enc(x,n,q,cap=3.2):
    s=float(min(max(x.max() if 'bolt' in n else np.percentile(x,99.9),.02),cap));v=np.sqrt(np.clip(x/s,0,1));rng=np.random.default_rng(1)
    Image.fromarray(np.clip(v*255+rng.random(v.shape[:2])[...,None]*.9+.05,0,255).astype('u1')).save(f'{dst}/{n}.webp',quality=q,method=6);return round(s,4)
for t in 'pl':
    if not all(glob.glob(f'{src}/{t}-{x}/p.exr') for x in('gold','dusk','night')): continue
    g,d,n=[load(f'{src}/{t}-{x}') for x in('gold','dusk','night')];k={}
    L=g['let'];mk=np.clip((L[...,2]-3*np.maximum(L[...,0],L[...,1]))/.12,0,1)[...,None]  # casa del logo: azul de marca
    fix=np.array([.42,1.08,1.0],np.float32)
    for r_ in(g,d,n): r_['sky']=r_['sky']*(1-mk)+r_['sky']*fix*mk
    b_=L[...,2:3]*np.array([.002,.12,.60],np.float32);g['let']=L*(1-mk)+b_*mk;g['bolt']=g['bolt']*(1-mk)+g['bolt']*np.array([.10,.22,.6],np.float32)*mk
    k['gold']=enc(g['sky'],f'v{t}-gold',84);k['dusk']=enc(d['sky'],f'v{t}-dusk',84);k['night']=enc(n['sky'],f'v{t}-night',86)
    k['bolt']=enc(g['bolt'],f'v{t}-bolt',88);k['let']=enc(g['let'],f'v{t}-let',90);k['shop']=enc(g['shop'],f'v{t}-shop',88)
    Image.fromarray((np.clip(g['mist'],0,1)*255).astype('u1')).save(f'{dst}/v{t}-mask.webp',quality=80,method=6)
    J['v'+t]=dict(size=g['sky'].shape[1::-1],scale=k,a=json.load(open(f'{src}/{t}-gold/_a.json')));print(t,k)
json.dump(J,open(dst+'/scene.json','w'))
