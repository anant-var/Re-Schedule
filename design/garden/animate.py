from draw import render,out,Image
from PIL import ImageDraw
def template(n,c):
 board=Image.open(out.parent/'boards'/('Board-'+str(n)+'.png')).convert('RGB')
 x=round(66+c*(1708-390)/3)
 return board.crop((x,114,x+390,958))
screens=[template(10,i) for i in range(4)]+[template(11,i) for i in range(2)]
frames=[]
duration=[]
for i in range(6,155):
 t=i/10
 phase=0 if i<29 else 1 if i<56 else 4 if i<79 else 2 if i<102 else 3 if i<133 else 5
 screen=screens[phase].copy()
 screen.paste(render(t).resize((384,416),Image.Resampling.NEAREST),(3,83))
 canvas=Image.new('RGB',(422,876),'#dfe8df')
 mask=Image.new('L',(390,844),0)
 ImageDraw.Draw(mask).rounded_rectangle((0,0,389,843),radius=28,fill=255)
 canvas.paste(screen,(16,16),mask)
 frames.append(canvas)
 duration.append(1200 if i in [26,48,69,88,125,154] else 100)
frames[0].save(out/'Willowbrook.gif',save_all=True,append_images=frames[1:],duration=duration,loop=0,disposal=1,optimize=True)
im=Image.open(out/'Willowbrook.gif')
print(im.n_frames,im.size)
im.seek(62)
im.convert('RGB').save(out/'Preview.png')

