from PIL import Image,ImageFilter; import numpy as np,glob,os,zipfile,io
O='public/'; S='work/'
c=np.asarray(Image.open(S+'tree/jac/textures/jacaranda_tree_leaves_diff_1k.jpg').convert('RGB')).astype(float); a=np.clip((c.max(2)-26)/26,0,1)
Image.fromarray(np.dstack([np.clip(c+(1-a)[...,None]*np.array([70,88,38]),0,255),a*255]).astype('uint8')).save(O+'tree/leaves_c.webp',quality=88)
B=S+'pplorig/'; os.makedirs(B,exist_ok=True)
for f in sorted(glob.glob(O+'ppl/*.webp')):
    n=os.path.basename(f)
    if n=='cow.webp': continue
    if not os.path.exists(B+n): open(B+n,'wb').write(open(f,'rb').read())   # keep originals so this is repeatable
    A=np.asarray(Image.open(B+n).convert('RGBA')).astype(float); R,G,Bl=A[...,0],A[...,1],A[...,2]; mx=A[...,:3].max(2); mn=A[...,:3].min(2); s=(mx-mn)/np.maximum(mx,1); h=(G-Bl)/np.maximum(R-Bl,1)
    skin=(R>G)&(G>Bl)&(s>.2)&(s<.72)&(mx>70)&(h>.18)&(h<.72); face=np.zeros_like(skin); face[0:200,1130:1430]=True; ref=mx[skin&face]; m=float(np.median(ref)) if ref.size>200 else 0
    k=float(np.clip(150/max(m,1),.5,1)) if m else 1; w=np.asarray(Image.fromarray((skin*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))).astype(float)/255
    t=np.array([k,k*.93 if k<1 else 1,k*.86 if k<1 else 1]); C=A.copy(); C[...,:3]*=(1-w[...,None]*(1-t)); Image.fromarray(C.astype('uint8')).save(f,quality=88); print(n,round(m),round(k,2))
for z in ['018A','019A','020A']:
    q=zipfile.ZipFile(S+f'fac/Facade{z}.zip')
    for k,s in [('Color','c'),('NormalGL','n'),('Roughness','r')]: Image.open(io.BytesIO(q.read(f'Facade{z}_1K-JPG_{k}.jpg'))).convert('RGB').save(O+f'tex/fac{z}_{s}.webp',quality=86)
for z,b in [('018A','018B'),('020A','020B')]:
    q=zipfile.ZipFile(S+f'fac/Facade{b}.zip'); Image.open(io.BytesIO(q.read(f'Facade{b}_1K-JPG_Emission.jpg'))).convert('RGB').save(O+f'tex/fac{z}_e.webp',quality=80)
