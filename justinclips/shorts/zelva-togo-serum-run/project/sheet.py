import sys,glob,os
from PIL import Image, ImageDraw, ImageFont
fs=sys.argv[3:]; out=sys.argv[1]; cols=int(sys.argv[2])
w,h=240,424; rows=(len(fs)+cols-1)//cols
c=Image.new('RGB',(w*cols,(h+22)*rows),'white'); d=ImageDraw.Draw(c)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
for i,p in enumerate(fs):
    x,y=(i%cols)*w,(i//cols)*(h+22)
    c.paste(Image.open(p).convert('RGB').resize((w,h)),(x,y+22)); d.text((x+4,y+2),os.path.basename(p)[:-4],fill='black',font=f)
c.save(out,quality=88)
