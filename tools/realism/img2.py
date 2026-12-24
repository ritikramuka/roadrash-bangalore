from PIL import Image,ImageFilter; import numpy as np
O='public/'
def L(p): return np.asarray(Image.open(O+p).convert('RGBA')).astype(float)
def S(a,p,q=88): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+p,quality=q)
def lowsat(a): mx=a[...,:3].max(2); mn=a[...,:3].min(2); return mx,(mx-mn)/np.maximum(mx,1)
H=1024; yy,xx=np.mgrid[0:1024,0:1536]
def khaki(src,dst,shirt,pants):
    a=L(src); mx,s=lowsat(a); body=xx<1024
    if shirt is not None:
        w=(body&(s<.16)&(mx>60))[...,None]; a[...,:3]=np.where(w,mx[...,None]/245*np.array(shirt),a[...,:3])
    if pants is not None:
        t=body&(yy<470)&((xx<312)|(xx>712)); l=np.clip(90+ (mx-22)*2.6,40,200)[...,None]/110
        a[...,:3]=np.where(t[...,None],l*np.array(pants),a[...,:3])
    S(a,dst)
khaki('ppl/Business_Male_06.webp','ppl/driver.webp',(176,140,84),(74,58,38))
khaki('ppl/Police_Male_05.webp','ppl/Police_Male_05.webp' if False else 'ppl/police.webp',None,(134,104,62))
a=L('tex/fac018A_c.webp'); mx,s=lowsat(a); r,g,b=a[...,0],a[...,1],a[...,2]; wall=((r>b+8)|((mx>150)&(s<.08)&(np.abs(r-b)<6)&False))
w=np.asarray(Image.fromarray((wall*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.8))).astype(float)[...,None]/255
lum=np.asarray(Image.fromarray(a.mean(2).astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float)
pl=np.asarray(Image.open(O+'tex/'+[f for f in __import__('os').listdir(O+'tex') if f.startswith('concrete_c') or f.startswith('plaster_c')][0]).convert('L').resize((1024,1024))).astype(float); pl=pl/pl.mean()
wallc=(170+ (lum-lum[wall].mean())*.6)[...,None]*pl[...,None]**.8*np.array([1.04,1,.94]); a=a[...,:3]*(1-w)+wallc*w; S(a,'tex/fac_flat_c.webp',86)
n=np.asarray(Image.open(O+'tex/fac018A_n.webp').convert('RGB')).astype(float); S(n*(1-w)+np.array([128,128,255.])*w,'tex/fac_flat_n.webp',86)
l=L('tree/leaves_c.webp'); lu=l[...,:3].mean(2)[...,None]/105; p=l.copy(); p[...,:3]=lu*np.array([226,150,190])+18; S(p,'tree/leaves_p.webp')
im=Image.new('RGB',(1500,500)); [im.paste(Image.open(O+f).convert('RGB').resize((500,500) if 'tex' in f else (500,333)),(i*500,0)) for i,f in enumerate(['ppl/driver.webp','ppl/police.webp','tex/fac_flat_c.webp'])]; im.save('chk3.jpg')
