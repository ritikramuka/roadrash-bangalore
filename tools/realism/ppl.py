import glob,os,shutil
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
b='work/rb/'; out='public/'
def one(w):
    # atlas 1536x1024: body [0,1024), head top-right 512, opacity(alpha) bottom-right 512
    A=Image.new('RGBA',(1536,1024),(0,0,0,255)); g=lambda k:(glob.glob(b+w+'__*'+k+'.tga') or [None])[0]
    A.paste(Image.open(g('body_color')).convert('RGB').resize((1024,1024),Image.LANCZOS),(0,0)); A.paste(Image.open(g('head_color')).convert('RGB').resize((512,512),Image.LANCZOS),(1024,0))
    o=g('opacity_color'); info=''
    if o:
        t=Image.open(o).convert('RGBA').resize((512,512),Image.LANCZOS); A.paste(t,(1024,512)); info=str(t.getchannel('A').getextrema())
    A.save(out+'ppl/'+w+'.webp',quality=88,method=4); shutil.copy(b+w+'__'+w+'.fbx',out+'ppl/'+w+'.fbx'); return w,info,os.path.getsize(out+'ppl/'+w+'.webp')//1024
ws=sorted({os.path.basename(x).split('__')[0] for x in glob.glob(b+'*_Adult_*.fbx')+glob.glob(b+'Business*.fbx')+glob.glob(b+'Police*.fbx')+glob.glob(b+'Delivery*.fbx')})
with ThreadPoolExecutor(3) as p:
    for r in p.map(one,ws): print(*r)
Image.open(b+'Cow__cow_brown_color.tga').convert('RGB').resize((1024,1024)).save(out+'ppl/cow.webp',quality=88); shutil.copy(b+'Cow__Cow_Brown_01.fbx',out+'ppl/cow.fbx')
