import sys
from PIL import Image, ImageDraw
from pathlib import Path
fs=sys.argv[2:]; tw,th=230,402; cols=min(len(fs),6); rows=(len(fs)+cols-1)//cols
s=Image.new('RGB',(cols*tw,rows*(th+22)),'white'); d=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGB');a.thumbnail((tw,th));x,y=(i%cols)*tw,(i//cols)*(th+22)
    s.paste(a,(x,y+22)); d.text((x+4,y+4),Path(f).stem,fill='black')
s.save(sys.argv[1])
