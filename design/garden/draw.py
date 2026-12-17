"""Original pixel artwork for the garden concept. Run with Python and Pillow."""
from PIL import Image,ImageDraw
from random import Random
from math import sin,cos,pi
from pathlib import Path
out=Path(__file__).parent
W,H=192,208
ink='303e39'; deep='254b42'; brown='703e31'; tan='efad62'; gold='ffdc68'; milk='fff5d6'
def C(c):return '#'+c
def box(x,y,w,h,c):d.rectangle((int(x),int(y),int(x+w-1),int(y+h-1)),fill=C(c))
def el(x,y,w,h,c):d.ellipse((int(x-w),int(y-h),int(x+w),int(y+h)),fill=C(c))
def ln(x,y,X,Y,c,w=1):d.line((int(x),int(y),int(X),int(Y)),fill=C(c),width=w)
def poly(coords,c):d.polygon(coords,fill=C(c))
def sprite(x,y,rows,pal,flip=False):
 for j,row in enumerate(rows):
  for i,k in enumerate(row[::-1] if flip else row):
   if k in pal:box(x+i,y+j,1,1,pal[k])
def tree(x,y,size=1,apples=True,age=4):
 def E(u,v,a,b,c):el(x+u*size,y+v*size,a*size,b*size,c)
 E(0,-1,18,4,'6da344')
 for w,c,o in [(10,brown,0),(7,'995338',0),(3,tan,-2)]:
  box(x-w//2+o,y-33*size,w,32*size,c)
 ln(x,y-10,x-10,y-24,brown,4);ln(x,y-15,x+12,y-25,brown,4)
 ln(x-3,y-6,x-9,y,brown,3);ln(x+2,y-6,x+8,y,brown,3)
 clusters=[(-13,-26,11),(13,-24,12),(1,-21,13),(-8,-36,12),(8,-35,13),(0,-44,11)]
 for u,v,a in clusters:E(u,v,a+1,a+1,deep)
 for u,v,a in clusters:
  E(u,v,a,a,'28734a');E(u-1,v-2,a-1,a-2,'4e993b');E(u-3,v-4,a-3,a-4,'8cbd38')
  for i in range(8):
   U=u+R.randrange(-a+2,a-1);V=v+R.randrange(-7,5)
   E(U,V,1.5,1, R.choice(['b7d94b','76ad35','cadd53','438743']))
 for j,(u,v) in enumerate([(-14,-30),(-4,-42),(12,-34),(5,-20),(-7,-23),(18,-25)]):
  if not apples:continue
  a=int(x+u*size);b=int(y+v*size)
  if age<1+j*.26:
   box(a-1,b-2,3,5,'fff3d8');box(a-2,b-1,5,3,'ffe5cb');box(a,b,1,1,'f08d40')
   continue
  if age<2.2+j*.26:
   el(a,b,2,2,'EFB542');box(a-1,b-1,2,1,'FFF29C')
   continue
  el(a,b,3,3,brown);el(a,b-1,3,2,'e34732');box(a-2,b-2,2,2,'ffac4e');box(a,b-4,1,2,brown);box(a+1,b-5,3,2,'335d33')
def cloud(x,y):
 for a,b,w,h in [(0,0,13,2),(-6,-2,5,3),(1,-4,6,5),(7,-2,4,3)]:el(x+a,y+b,w,h,'fff3d1')
def hut(x,y):
 el(x,y,32,5,'649943')
 box(x-23,y-30,48,30,brown);box(x-21,y-29,44,27,'ffc770')
 for i in range(6):box(x-21,y-25+i*4,44,1,'e9974d')
 box(x+10,y-48,8,18,brown);box(x+11,y-47,4,15,'dc8251');box(x+9,y-49,10,3,brown)
 for i in range(20):
  w=12+i
  box(x-w,y-47+i,2*w,2,brown)
  box(x-w+2,y-47+i,2*w-4,1,['d35534','e8753d','f59246','de5933'][i%4])
  if i%4==1:
   for j in range(x-w+3,x+w-2,6):box(j,y-47+i,2,2,'b8402a')
 box(x-31,y-27,62,3,brown)
 for a in [x-18,x+10]:
  box(a,y-20,10,12,brown);box(a+1,y-19,8,9,'6bb9bf');box(a+2,y-18,6,3,'b0ede3')
  box(a+4,y-20,2,11,brown);box(a,y-15,10,1,brown);box(a-1,y-10,12,2,'af4f32')
 box(x-6,y-21,14,21,brown);box(x-4,y-19,10,18,'3e7663');box(x-2,y-17,6,6,'ffde86');box(x+3,y-9,2,2,gold)
 box(x-9,y-2,20,3,brown);box(x-8,y-2,18,1,tan)
def fence(x,y,n):
 for j in [0,6]:
  box(x,y+j,n*11,4,brown);box(x,y+j,n*11,2,'edb667')
 for i in range(n+1):
  u=x+i*11;box(u-2,y-4,5,17,brown);box(u-1,y-5,3,16,'d28b48');box(u-1,y-5,2,13,'ffe39a')
def flower(x,y,c):
 ln(x,y,x,y+4,'316c38');box(x-2,y+2,2,1,'43803d');box(x-2,y-1,5,2,c);box(x-1,y-2,2,5,c);box(x-1,y-1,2,2,'ffa836')
def bed(x,y):
 el(x+33,y+29,34,5,'75a445')
 for i,c in enumerate([brown,'b76136','f6b959',brown,'a85d34']):
  box(x+i,y+i,68-i*2,32-i*2,c)
 box(x+2,y+30,64,1,'c6783d')
 for a in [x+2,x+64]:box(a,y+2,2,27,'ffce73')
 for j in [10,22]:
  box(x+6,y+j,56,4,'85432f')
  for i in range(28):
   box(x+R.randint(6,60),y+j+R.randint(-3,3),2,1,R.choice(['cc7a43','6d3829','cf874e']))
def veg(x,y,kind,stage):
 el(x,y,6,2,'6b3928')
 if stage<0:
  if stage==-2:box(x-2,y-1,5,1,'ddaf72');return
  ln(x,y,x-3,y-7,'845834',2);ln(x-3,y-7,x-6,y-4,'c39840',2);ln(x,y-2,x+4,y-4,'c39840',2);box(x+4,y-4,2,4,'8b6335');return
 if stage==0:box(x-1,y-2,3,2,tan);return
 if stage==1:
  box(x-1,y-4,2,5,deep);el(x-2,y-4,2,1,'93c331');el(x+2,y-5,2,1,'74b438');return
 if kind==0:
  if stage>=3:
   el(x,y-2,4,4,brown);el(x,y-2,3,3,'fa7e24');box(x-2,y-4,3,2,'ffbe4c');box(x+1,y-1,2,1,'de4a19')
  for a in [-4,0,4]:
   ln(x,y-4,x+a,y-10+abs(a)//2,deep,2);el(x+a,y-10+abs(a)//2,1,3,'4a9231');box(x+a-1,y-12+abs(a)//2,2,2,'abda37')
 if kind==1:
  box(x-1,y-11,2,11,deep)
  for a,b in [(-4,-5),(4,-9),(-3,-11),(3,-3)]:
   el(x+a,y+b,4,3,deep);el(x+a,y+b-1,3,2,'65a933');box(x+a-1,y+b-3,3,1,'b4d537')
  if stage==3:
   for a,b in [(-3,-7),(3,-4)]:
    el(x+a,y+b,3,3,'8e3228');el(x+a,y+b-1,3,2,'f34728');box(x+a-1,y+b-2,2,1,'ffcc6b')
 if kind==2:
  el(x,y-4,7,5,deep);el(x-3,y-6,4,4,'549439');el(x+3,y-6,4,4,'8bba30');el(x,y-8,4,4,'bdd94c');el(x,y-7,3,2,'86b736');box(x-2,y-11,4,2,'e2ef7a')
 if kind==3:
  el(x,y-5,7,5,brown);el(x,y-6,6,5,'f48b22');el(x,y-6,3,5,'be5522');el(x,y-6,2,5,'ffab29');box(x-1,y-13,2,3,deep);box(x+1,y-13,4,2,'55982d')
def rabbit(x,y,flip=False,down=False):
 a=['....xx..xx.......','...xwwxxwwx......','...xwpxxwpx......','...xwpxxwpx......','...xwwxwwx.......','..xxwwwwwxxx.....','.xwwwwwwwwwwxx...','xwwwwwwwwwwwwwx..','xwwxwwwwwwwwwwx.x','xwpwwwwwwwwwwwxwx','.xwwwwwwwwwssswx.','..xxswwwwsswwwx..','...xwwxxsxwwwwx..','...xxxx..xxxxx...']
 if down:a=['.................']*3+['......xxx........','.....xwwx........','.....xwpxxxx.....','...xxwwwwwwwxx...','..xwwwwwwwwwwwx..','.xwwwwwwwwwwwwx.x','xwwxwwwwwwwwwwxwx','xwpwwwwwwwwssswx.','.xwwwwwwwwswwwx..','..xxwwxxsxwwwwx..','...xxxx..xxxxx...']
 sprite(int(x)-8,int(y)-14,a,{'x':'544037','w':'fff7da','p':'eb8e82','s':'d8baa0'},flip)
def heart(x,y):
 sprite(x,y,['.rr.rr.','rhrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{'r':'f65054','h':'ffcc9a'})
def render(t):
 global d,R
 R=Random(234)
 im=Image.new('RGB',(W,H),'#7fd1ed');d=ImageDraw.Draw(im)
 for y,c in [(11,'90dcf1'),(24,'a9e7ee'),(33,'c4f0e4'),(41,'fcebb8')]:box(0,y,W,61-y,c)
 el(144,23,16,16,'fff1ad');el(144,23,12,12,'ffdb6d')
 for x,y in [(5,21),(48,15),(120,33),(169,11)]:cloud(int((x+t*12/16)%220)-6,y)
 for x,y in [(0,41),(32,29),(64,40),(89,25),(128,42),(168,33),(197,24)]:
  poly([(x-44,69),(x,y),(x+42,69)],'72b5b0')
  poly([(x,y),(x+9,y+8),(x+5,y+7),(x+2,y+10),(x-3,y+7),(x-11,y+10)],'e3f5de')
  poly([(x+2,y+10),(x+5,y+7),(x+10,y+9),(x+40,68),(x-6,68)],'5b9e9e')
 for a in range(-4,200,4):
  j=R.randint(42,57)
  for k in range(4):
   v=j+k*5;poly([(a,v),(a-4-k,v+10),(a+4+k,v+10)],['447e70','498866','356f5a','2c674b'][k])
 box(0,64,W,144,'92bf48');box(0,78,W,130,'abd453')
 for i in range(800):
  u=R.randrange(192);v=R.randrange(65,208)
  c=R.choice(['d2e756','82bd45','93bf36','b8df62','74ae40'])
  box(u,v,R.randint(1,4),1,c)
  if i%6==0:box(u+1,v-2,1,2,c)
 for v in range(79,208):
  a=int(96+4*sin(v/15));w=int(7+(v-79)/25)+R.randint(-1,1)
  box(a-w,v,w*2,1,'eebc73');box(a-w+2,v,w*2-4,1,'f9d886')
 for v in [96,139,180]:
  for j in range(-5,6):box(0,v+j,W,1,'f6cf7a' if abs(j)>3 else 'ffdf90')
 for i in range(90):
  u=R.randint(1,191);v=R.randint(82,205)
  if abs(u-96)<8 or min(abs(v-j) for j in [96,139,180])<4:box(u,v,3,1,'e5ad61')
 fence(1,67,6);fence(126,67,6)
 hut(96,82)
 for i in range(4):
  a=(t*3+i*6)%24
  el(int(109+a/2+sin(a)),int(31-a),int(1+a/7),int(1+a/10),'fff5da')
 tree(9,81,.72,False);tree(177,77,.79,False)
 tree(39,88,1.02);tree(150,89,.94,True,t)
 for x,y in [(14,86),(21,91),(51,86),(56,88),(73,86),(115,85),(125,86),(163,90),(179,88),(187,86)]:flower(x,y,R.choice(['fff8d5','ff8362','ffbf3c']))
 for x,y,kind in [(14,103,0),(111,103,1),(14,145,2),(111,145,3)]:
  bed(x,y)
  for j in range(2):
   for i in range(4):
    stage=3
    if kind==0:
     stage=min(3,1+int((t+i*.31+j*.18)/1.2))
     if i==3 and j and t>6.35:stage=0 if t<13.6 else 1
    if kind==1 and i==1 and j:
     if 7.5<t<9.6:stage=-1
     elif 9.6<=t<11.5:stage=-2
     elif t>=11.5:stage=min(3,int((t-11.5)*.86))
    if kind==3 and t<2.7 and j==0:stage=1 if t<1.6 else 2
    veg(x+11+i*15,y+10+j*13,kind,stage)
 for i in range(33):
  x=R.choice([R.randint(1,10),R.randint(181,191)]);y=R.randint(106,201)
  flower(x,y,R.choice(['fff0da','ffd250','ff8656','c597fa']))
 fence(0,188,4);fence(148,188,4)
 el(55,204,35,13,'548537');el(55,204,32,11,'f7d67c');el(55,204,30,10,'459aaa');el(55,206,30,9,'64c6d6')
 for i in range(6):box(int(32+i*8+sin(t*2+i)*3),198+(i*5)%9,6,1,'adeada')
 duck=int(52+sin(2*pi*t/16)*16)
 el(duck,201,6,3,'fff6d5');el(duck+4,197,3,3,'fff6d5');box(duck+5,196,1,1,ink);box(duck+7,198,3,1,'f79126')
 for x in [5,16,122,137,171,187]:
  for j in range(8):el(x+R.randrange(-9,9),R.randrange(201,212),6,6,R.choice(['32744a','4e923a','275f4a']))
  for j in range(4):flower(x+R.randrange(-6,7),R.randrange(193,206),R.choice([milk,gold,'ff855a']))
 if 3.3<=t<9.3:
  z=min(1,(t-3.3)/2.4,max(0,(9.3-t)/2))
  x=207-int(z*127);y=139-int(8*z)
  el(x,y,8,2,'968348')
  rabbit(x,y-int(abs(sin(z*5*pi))*6),t>7.3,5.9<t<6.6)
  if 6.3<t<7.6:heart(x-3,108-int((t-6.3)*8))
 if 9.7<t<13.4:
  for j in range(62):
   x=int((j*37-t*21)%192);y=int((j*73+t*85)%202);ln(x,y,x-1,y+3,'b1e2f6')
  if t>11.7:heart(134,99-int(5*(t-11.7)))
 if 13.4<t<15.9:
  for j in range(9):
   x=21+j*18;y=105+int(8*sin(j*5+t*2));r=int(1+sin(t*5+j)+.8)
   box(x-r,y,2*r+1,1,milk);box(x,y-r,1,2*r+1,milk)
 for i in range(3):
  x=int(85+72*sin(2*pi*t/16+2*i));y=int(78+12*sin(2*pi*t/8+4*i))
  r=1 if int(t*8+i)%2 else 2
  el(x-r,y,r,1,'fff49c');el(x+r,y-1,r,1,'fff49c');box(x,y,1,2,brown)
 if 10<t<12.8:
  u=int(96+(t-10)*14);v=100
  box(u-6,v-4,13,10,deep);box(u-5,v-3,11,8,'5bb5ae')
  box(u-3,v-2,2,6,'ace9d7')
  ln(u+6,v+3,u+14,v-3,deep,3);ln(u+6,v+2,u+14,v-4,'8edbca',2)
  d.arc((u-11,v-4,u-2,v+4),90,270,fill=C(deep),width=2)
  for j in range(4):
   g=(t*20+5*j)%22;box(u+15+int(g*.22),v-2+int(g),2,3,'8fe5ff')
 if t>15.4:
  for k in range(0,W,4):
   h=min(H,int((t-15.4)*460)+int(4*sin(k)))
   if h>0:box(k,0,4,h,'fff1c7')
 elif t<.6:
  for k in range(0,W,4):
   v=max(0,int(t*455)+int(4*sin(k)))
   if v<H:box(k,v,4,H-v,'fff1c7')
 return im
if __name__=='__main__':
 scenes=out.parents[1]/'assets'/'garden'
 scenes.mkdir(parents=True,exist_ok=True)
 for name,t in [('Sprouts',.6),('Harvest',3.1),('Pip',6.8),('Wilt',8.0),('Rain',10.6),('Return',15.0)]:
  render(t).resize((768,832),Image.Resampling.NEAREST).save(scenes/(name+'.png'))
 frames=[render(((i+6)%160)/10).resize((576,624),Image.Resampling.NEAREST) for i in range(160)]
 frames[0].save(out/'My-Garden.gif',save_all=True,append_images=frames[1:],duration=100,loop=0,optimize=True,disposal=1)

