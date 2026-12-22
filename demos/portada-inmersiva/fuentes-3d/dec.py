import OpenEXR,numpy as np,glob,sys
def load(d):
    f=sorted(glob.glob(d+'/*.exr'))[-1];out={}
    for part in OpenEXR.File(f,separate_channels=True).parts:
        for n,c in part.channels.items():
            k=n.split('.');out.setdefault(k[0] if len(k)>1 else n,{})[k[-1]]=np.asarray(c.pixels,np.float32)
    r={}
    for k,v in out.items(): r[k]=np.stack([v[x] for x in 'RGB'],-1) if 'R' in v else list(v.values())[0]
    return r
def tm(x):
    x=np.clip(x,0,None);a=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return (np.clip(a,0,1)**(1/2.2)*255).astype('u1')
