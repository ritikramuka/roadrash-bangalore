import sys; sys.path.insert(0,'work')
from rect import *
import json
hs=Image.open(S+'rf/hs.jpg'); vj=Image.open(S+'rf/vj.jpg'); kh=hs.width/960; kv=vj.width/960
sc=lambda q,k:[(a*k,b*k) for a,b in q]
# name: file quad W floors crop(l,t,r,b as fractions after straightening) windowThreshold
G={'pink':(B(32),[(498,85),(1140,575),(1082,1055),(414,765)],17,2,(0,0,.95,1),.62),
'times':(B(96),[(117,192),(714,156),(667,762),(89,808)],9.6,2,(0,0,.6,.9),.6),
'deco':(B(244),[(595,488),(1200,818),(1166,1296),(557,1166)],13,2,(.03,.04,.72,.97),.55),
'herald':(B(288),[(680,24),(1122,530),(1074,1098),(595,911)],11,2,(0,.13,1,1),.5),
'classic':(B(320),[(203,5),(811,400),(775,930),(162,627)],9.6,2,(0,.04,1,.98),.6),
'tan':(B(352),[(969,454),(1502,826),(1475,1229),(937,946)],16,2,(0,.02,.93,.98),.55),
'mirror':(B(648),[(689,606),(1302,592),(1265,1310),(606,1301)],18,4,(0,.02,.97,.7),.6),
'tower':(B(1776),[(324,168),(1019,371),(939,950),(190,859)],13,4,(.01,.135,.99,.985),.6),
'balcony':(B(3108),[(1167,36),(1525,389),(1452,985),(1094,735)],9,2,(0,0,.93,.59),.45),
'ochre':(B(3220),[(320,15),(829,29),(786,451),(320,431)],6.4,1,(0,.04,.97,.97),.5),
'purple':(B(3448),[(490,3),(1278,717),(1220,1160),(352,863)],14,2,(0,.13,.94,.97),.45),
'modern':(B(3604),[(1413,54),(1804,728),(1763,1079),(1318,642)],16,2,(0,.02,.93,.56),0),
'glassy':(None,sc([(527,252),(706,252),(720,418),(528,410)],kh),13,3,(0,0,1,1),9),
'grid':(None,sc([(367,350),(556,314),(561,467),(364,484)],kv),20,5,(0,0,1,1),.6)}
O='public/real/'; import os; os.makedirs(O,exist_ok=True); M={}
t=Image.new('RGB',(1900,1500)); d=ImageDraw.Draw(t); x=y=0; rh=0
for n,(f,q,W,fl,cr,th) in G.items():
    im={'glassy':hs,'grid':vj}.get(n) if f is None else Image.open(f); im=im.convert('RGB')
    h=int(fl*300); w=int(W/3.2*300); o=im.transform((w,h),Image.PERSPECTIVE,coef(q,w,h),Image.BICUBIC); o=o.crop((int(cr[0]*w),int(cr[1]*h),int(cr[2]*w),int(cr[3]*h)))
    W2=W*(cr[2]-cr[0]); fl2={'balcony':1,'modern':1,'mirror':3,'tower':3}.get(n,fl); tw=1024; thh=1024 if fl2>=3 else 512; o=o.resize((tw,thh),Image.LANCZOS)
    a=np.asarray(o).astype(float); L=a@[.3,.59,.11]; big=blur(a,90)@[.3,.59,.11]; g=(np.median(L)/np.maximum(big,20))**.65; a=a*g[...,None]
    m=np.median(a@[.3,.59,.11]); a=(a-m)*1.12+m; a=a*(148/np.percentile(a@[.3,.59,.11],70))**.8
    im2=Image.fromarray(a.clip(0,255).astype('uint8')).filter(ImageFilter.UnsharpMask(2.2,90,2)); a=np.asarray(im2).astype(float); L=a@[.3,.59,.11]
    if th>5: win=np.ones_like(L)*255
    else:
        ref=np.percentile(L,72); dark=(L<ref*th); blue=(a[...,2]>a[...,0]*1.06)&(L<ref*1.05); win=(dark|(blue&(n in('pink','mirror','tower','modern'))))*255.; win=blur(win,3); win=((win>125)*255.); win=blur(np.asarray(Image.fromarray(win.astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7))).astype(float),1.2)
    out=np.dstack([a,255-win*.85]).clip(0,255).astype('uint8'); Image.fromarray(out,'RGBA').save(O+n+'.webp',quality=84,alpha_quality=80,exact=True); M[n]=[round(W2,1),fl2]
    p=Image.new('RGB',(620,150)); p.paste(im2.resize((306,150)),(0,0)); p.paste(Image.fromarray(win.astype('uint8')).resize((306,150)),(312,0))
    if x+620>1890: x=0;y+=156
    t.paste(p,(x,y)); d.text((x+4,y+4),f'{n} {W2:.0f}m {fl2}f',fill=(255,0,0),stroke_width=2,stroke_fill=(255,255,255)); x+=632
t.crop((0,0,1900,y+156)).save(S+'rect2.jpg',quality=88); print(json.dumps(M)); os.system(f'du -sh {O}')
