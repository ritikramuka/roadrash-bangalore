from PIL import Image, ImageFilter
import numpy as np
R='public/tree/'; S='work/'
c=np.asarray(Image.open(S+'tree/jac/textures/jacaranda_tree_leaves_diff_1k.jpg').convert('RGB')).astype(float); a=np.asarray(Image.open(R+'leaves_p.webp').getchannel('A')).astype(float)
print('mean lum inside/outside mask', c[a>200].mean(), c[a<20].mean())
# bleed leaf colour outward so filtered edges stay green, not black
w=(a>150).astype(float); acc=c*w[...,None]; out=c.copy(); done=w>0
for r in (2,4,8,16,40):
    def f(x):
        k=2*r+1; p=np.pad(x,((r+1,r),(r+1,r))); q=p.cumsum(0).cumsum(1); return (q[k:,k:]-q[:-k,k:]-q[k:,:-k]+q[:-k,:-k])/k/k
    ww=f(w); col=np.stack([f(acc[...,k]) for k in range(3)],-1)/np.maximum(ww,1e-4)[...,None]; m=(~done)&(ww>1e-3); out[m]=col[m]; done|=m
out[~done]=c[a>150].mean(0)
im=Image.fromarray(np.dstack([out,a]).clip(0,255).astype('uint8'),'RGBA'); im.save(R+'leaves_c.webp',quality=88,alpha_quality=95,exact=True); print(im.mode)
