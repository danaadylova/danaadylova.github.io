# Paints the unwoven picture behind the home page's living tapestry, and the maps that tell
# src/js/tapestry.js what moves (map1: r = sway, g = brook, b = open sky; map2: r = along the brook, g = along the thread).
#   pip install numpy cairocffi opencv-python-headless
#   python3 scripts/tapestry/paint.py            (writes into src/img/theme/)
# If the fox, owl, tower or stars move, change their coordinates in tapestry.js too. The still pictures
# tapestry-{1200,2400}.webp are then re-saved from the page: gardenTapestry.at(2.2) at those canvas sizes.
import os, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "img", "theme")
import numpy as np, cairocffi as C, cv2, math
R=np.random.default_rng(21);W,H,B=2400,1170,118
s=C.ImageSurface(C.FORMAT_RGB24,W,H);c=C.Context(s)
def hx(h): return tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
def col(h,v=0.0,a=1):
    k=1+R.normal(0,v) if v else 1; r,g,b=hx(h);c.set_source_rgba(min(r*k,1),min(g*k,1),min(b*k,1),a)
def poly(p):
    c.move_to(*p[0]);[c.line_to(*q) for q in p[1:]];c.close_path();c.fill()
def leaf(x,y,l,a,w,h,v=.12):
    ca,sa=math.cos(a),math.sin(a);f=lambda u,q:(x+u*ca-q*sa,y+u*sa+q*ca)
    col(h,v);c.move_to(x,y);c.curve_to(*f(l*.3,-w),*f(l*.7,-w*.8),*f(l,0));c.curve_to(*f(l*.7,w*.8),*f(l*.3,w),x,y);c.fill()
def big(x,y,l,a,w,d,m,li,bend=.12):
    # two-tone leaf with lobes and veins, the verdure signature
    c.save();c.translate(x,y);c.rotate(a);n=7
    for sg,base in((-1,m),(1,d)):
        col(base,.06);c.move_to(0,0)
        for i in range(n):
            t0,t1=i/n,(i+1)/n;e=lambda t:w*math.sin(math.pi*min(1,t*.9+.06))**.8
            c.curve_to(l*(t0+.02),sg*e(t0)*1.12,l*(t0+.09),sg*e(t1)*1.22,l*t1,sg*e(t1)*(.86 if i<n-1 else 0))
        c.line_to(0,0);c.fill()
    col(li);c.set_line_width(max(2,l*.018));c.move_to(0,0);c.line_to(l*.95,0);c.stroke();c.set_line_width(max(1.4,l*.010))
    for i in range(1,n):
        t=i/n;e=w*math.sin(math.pi*min(1,t*.9+.06))**.8
        for sg in(-1,1): c.move_to(l*(t-.06),0);c.curve_to(l*t,sg*e*.3,l*(t+.03),sg*e*.55,l*(t+.07),sg*e*.8);c.stroke()
    c.restore()
SW=[]
snap=lambda:np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4)[...,:3].copy()
def clump(cx,cy,rx,ry,tones,sz,dens=1.0,blobs=None):
    """foliage as overlapping lit masses"""
    k=blobs or max(5,int(rx*ry/2600));P=[]
    for i in range(k):
        a=R.random()*6.28;q=R.random()**.55;P.append((cx+rx*q*math.cos(a)*.82,cy+ry*q*math.sin(a)*.82,min(rx,ry)*(.34+.22*R.random())))
    P.sort(key=lambda p:p[1]-p[2]*.2)
    col(tones[0])
    for x,y,r in P: c.arc(x+r*.06,y+r*.08,r*.86,0,7);c.fill()
    SW.append((cx,cy,rx,ry,min(1,sz/15)))
    for x,y,r in P:
        n=int(dens*r*r/(sz*sz)*5.2)
        for j,(tone,ox,oy,rr,f) in enumerate(((tones[0],.1,.16,1.1,1),(tones[1],-.04,-.04,.92,.8),(tones[2],-.2,-.24,.66,.42),(tones[3],-.3,-.38,.42,.17))):
            for _ in range(int(n*f)):
                a=R.random()*6.28;q=math.sqrt(R.random())*r*rr;px,py=x+ox*r+q*math.cos(a),y+oy*r+q*math.sin(a)*.86
                leaf(px,py,sz*(.8+.6*R.random()),math.atan2(py-y+r*.5,px-x)+R.normal(0,.6),sz*.27,tone)
def trunk(pts,w0,w1,d,m,l):
    n=60;P=np.array(pts,float);t=np.linspace(0,len(P)-1,n);X=np.interp(t,range(len(P)),P[:,0]);Y=np.interp(t,range(len(P)),P[:,1])
    X=cv2.GaussianBlur(X.reshape(-1,1),(1,15),0,borderType=cv2.BORDER_REPLICATE).ravel();ws=np.linspace(w0,w1,n)*(1+.25*np.exp(-np.arange(n)/5))
    col(d);poly([(x-w,y) for x,y,w in zip(X,Y,ws)]+[(x+w,y) for x,y,w in list(zip(X,Y,ws))[::-1]])
    for i in range(int(w0*5)):
        q=R.random()*1.8-.9;st=int(R.random()*(n-14));ln=6+int(R.random()*8);k=slice(st,st+ln)
        col(l if q<-.35 and R.random()<.6 else (m if q<.35 else d),.12);c.set_line_width(2+R.random()*3)
        for j,(x,y,w) in enumerate(zip(X[k],Y[k],ws[k])): (c.move_to if j==0 else c.line_to)(x+w*q+R.normal(0,.8),y)
        c.stroke()
# --- sky, low light behind dark woods
g=C.LinearGradient(0,B,0,620)
for p,h in((0,'#0f2029'),(.32,'#213c43'),(.6,'#4d6a63'),(.82,'#97976f'),(1,'#d3b67a')): g.add_color_stop_rgb(p,*hx(h))
c.set_source(g);c.paint()
MX,MY=1040,318
for rr,al in((330,.05),(240,.07),(170,.09),(118,.13)):
    q=C.RadialGradient(MX,MY,40,MX,MY,rr);q.add_color_stop_rgba(0,.96,.87,.64,al*2.4);q.add_color_stop_rgba(1,.96,.87,.64,0);c.set_source(q);c.paint()
q=C.RadialGradient(MX-14,MY-16,8,MX,MY,66);q.add_color_stop_rgb(0,*hx('#fff3cf'));q.add_color_stop_rgb(1,*hx('#ecd59a'));c.set_source(q);c.arc(MX,MY,64,0,7);c.fill()
for x,y,q in((-20,8,17),(16,-22,12),(22,20,9),(-8,34,8),(-30,-22,7)): col('#dcc184',a=.30);c.arc(MX+x,MY+y,q,0,7);c.fill()
for x,y,w in((770,395,150),(1180,372,120),(1450,420,190),(620,452,130),(1010,462,170)):   # thin cloud bands
    for k in range(5): col('#e2cd96',a=.10);c.save();c.translate(x+R.normal(0,30),y+k*5-10);c.scale(w*(1-.13*k),4.5);c.arc(0,0,1,0,7);c.restore();c.fill()
# hills
def hill(y0,amp,ph,h,f=1):
    col(h);poly([(0,H)]+[(x,y0-amp*(math.sin(x/420*f+ph)+.45*math.sin(x/170*f+ph*2))) for x in range(0,W+1,16)]+[(W,H)])
hill(560,34,1.2,'#6f8076');hill(590,26,2.6,'#4f665c',1.2)
# small tower on the far hill
col('#8d8f74');c.rectangle(1268,478,34,88);c.fill();c.rectangle(1302,512,58,54);c.fill();col('#5d6a5c');c.rectangle(1290,478,12,88);c.fill()
col('#7a4331');poly([(1260,480),(1285,428),(1310,480)]);poly([(1298,514),(1312,488),(1352,488),(1366,514)])
col('#e0bd6b');c.rectangle(1279,500,7,13);c.fill();c.rectangle(1322,530,7,11);c.fill();c.rectangle(1340,530,7,11);c.fill()
hill(622,18,.3,'#3c5545',1.5)
def fir(x,y,h,tn):
    for i in range(7):
        t=i/7;w=h*.30*(1-t*.86);yy=y-h*t*.86
        col(tn[0],.05);poly([(x-w,yy),(x,yy-h*.27),(x+w,yy)]);col(tn[1],.05);poly([(x-w*.9,yy-1),(x-w*.1,yy-h*.24),(x-w*.15,yy-1)])
for ly,(y0,h,tn,st) in enumerate(((590,62,('#5f7a70','#75897a'),30),(612,84,('#456459','#5c7966'),36),(640,104,('#2c4a3e','#456248'),43))):
    for x in np.arange(120,2290,st):
        x+=R.normal(0,9);gap=abs(x-1330)<(105 if ly<2 else 70);cas=1230<x<1400
        if (ly==2 and gap) or (cas and ly<2 and R.random()<.8): continue
        hh=h*(.7+.6*R.random())
        if R.random()<.55: fir(x,y0+R.normal(0,4),hh,tn)
        else:
            col(tn[0],.04)
            for q in range(5): c.arc(x+R.normal(0,hh*.2),y0-hh*(.25+.4*R.random()),hh*.24,0,7);c.fill()
            for q in range(26): leaf(x+R.normal(0,hh*.24),y0-hh*(.2+.6*R.random()),8,R.random()*6,2.4,tn[1],.06)
S_SKY=snap()
# meadow
g=C.LinearGradient(0,620,0,H)
for p,h in((0,'#75834d'),(.09,'#566a3d'),(.26,'#334a2b'),(.6,'#1d301e'),(1,'#101b15')): g.add_color_stop_rgb(p,*hx(h))
c.set_source(g);poly([(0,H)]+[(x,642+7*math.sin(x/160)) for x in range(0,W+1,16)]+[(W,H)]) if not c.set_source(g) else None
for i in range(9000):
    y=640+(R.random()**.8)*(H-668);k=(y-630)/520;x=R.random()*W;l=5+k*24
    leaf(x,y,l,-1.57+R.normal(0,.35),1+k*2.2,['#53683a','#3b522e','#223821','#7d8648'][int(R.random()*3.25)])
# brook
def brook(off,sc,h):
    L=[];Rr=[]
    for t in np.linspace(0,1,70):
        y=640+t*470;w=(9+t*t*150)*sc;x=1330+math.sin(t*5.4+.3)*95*(.35+t)-t*70+off*t;L.append((x-w,y));Rr.append((x+w,y))
    col(h);poly(L+Rr[::-1]);return L,Rr
S_PRE=snap()
brook(0,1.16,'#1b2a22');bl,br=brook(0,1,'#46646a')
for i in range(420):
    k=int(R.random()**.8*69);a,b=bl[k],br[k];w=b[0]-a[0];x=a[0]+w*(.08+.75*R.random());l=w*(.05+.2*R.random())
    col(['#a9b59b','#6d8a88','#2c464e','#d3cba0'][int(R.random()*3.5)],.06);c.set_line_width(1.5+k*.035);c.move_to(x,a[1]);c.curve_to(x+l*.3,a[1]-2,x+l*.6,a[1]+2,min(x+l,b[0]-4),a[1]);c.stroke()
S_BR=snap()
for i in range(46):
    k=int(8+R.random()*60);p=(bl if R.random()<.5 else br)[k];r=3+k*.2
    c.save();c.translate(p[0]+R.normal(0,4),p[1]);c.scale(r*1.5,r);col('#4a4a3c',.15);c.arc(0,0,1,0,7);c.fill();col('#8f8b6c',.1);c.arc(-.2,-.3,.6,0,7);c.fill();c.restore()
D=('#0f1d17','#1d3525','#38532f','#727f3f');E=('#14261c','#29452b','#4f6a36','#94944c');F=('#1a2a1a','#3a4a24','#69702f','#a8964a')
S_MEAD=snap()
# understory
U=[]
while len(U)<74:
    x=B+R.random()*(W-2*B);y=668+R.random()**1.1*300;t=(y-640)/470;bx=1330+math.sin(t*5.4+.3)*95*(.35+t)-t*70
    if abs(x-bx)<70+t*170 or (690<x<1260 and y>790): continue
    U.append((y,x))
for i,(y,x) in enumerate(sorted(U)):
    k=(y-640)/330;r=44+k*58
    if i%4==3 and k>.25:
        for a in np.linspace(-1.1,1.1,6): big(x,y+20,70+k*75,-1.57+a,(70+k*75)*.2,'#1b3326','#365438','#7f8d52')
    else: clump(x,y,r*1.35,r*.8,(D,E,F,D)[i%4],8+k*7,.9)
# middle trees
for x,y,h,rx,T in((700,760,330,150,E),(1720,752,320,165,F),(880,700,190,88,D),(1590,694,175,84,E)):
    trunk([(x,y),(x+8,y-h*.4),(x-6,y-h*.75)],h*.05,h*.03,'#22190f','#4a3822','#7d6539')
    clump(x,y-h*.86,rx,h*.44,T,13)
# deer at the edge of the clearing
def deer(x,y,k):
    c.save();c.translate(x,y);c.scale(k,k)
    col('#0f1a13',a=.45);c.save();c.scale(52,7);c.arc(0,0,1,0,7);c.restore();c.fill()
    c.set_line_cap(1)
    for lx,ly,cc in((-30,-44,'#6e4a26'),(30,-46,'#6e4a26'),(-20,-44,'#93652f'),(38,-46,'#93652f')):
        col(cc);c.set_line_width(6);c.move_to(lx,ly);c.line_to(lx+2,-22);c.line_to(lx-1,-1);c.stroke()
    col('#a87439');c.move_to(-40,-62);c.curve_to(-20,-80,30,-78,48,-66);c.curve_to(56,-54,46,-38,30,-38);c.curve_to(0,-34,-30,-36,-40,-46);c.close_path();c.fill()
    c.move_to(-34,-72);c.curve_to(-46,-96,-56,-108,-62,-120);c.line_to(-46,-126);c.curve_to(-34,-104,-22,-92,-14,-72);c.close_path();c.fill()
    c.move_to(-84,-112);c.curve_to(-78,-126,-58,-134,-46,-126);c.curve_to(-44,-114,-62,-108,-82,-107);c.close_path();c.fill()
    col('#e4d0a0');c.move_to(48,-66);c.curve_to(58,-62,58,-52,50,-48);c.close_path();c.fill();c.move_to(-34,-50);c.curve_to(-6,-40,18,-42,36,-44);c.line_to(30,-38);c.line_to(-30,-38);c.close_path();c.fill()
    for i in range(13): c.arc(-24+i*5.2,-66+(i%3)*7,1.9,0,7);c.fill()
    col('#8a5a2a');poly([(-46,-126),(-34,-138),(-38,-122)]);col('#20140c');c.arc(-63,-120,1.9,0,7);c.fill();c.arc(-83,-110,2.4,0,7);c.fill()
    col('#c9ab6e');c.set_line_width(2.8)
    for q in(0,9): c.move_to(-54+q,-130);c.curve_to(-60+q*2,-146,-48+q*2,-158,-54+q*3,-172);c.stroke();c.move_to(-55+q*1.6,-148);c.line_to(-66+q*2,-158);c.stroke();c.move_to(-51+q*2,-160);c.line_to(-42+q*2,-168);c.stroke()
    c.restore()
deer(1500,800,.92)
S_DEER=snap()
# millefleurs: small flowers strewn over the green
for i in range(430):
    x=B+20+R.random()*(W-2*B-40);y=690+R.random()**.9*330;t=(y-640)/470;bx=1330+math.sin(t*5.4+.3)*95*(.35+t)-t*70
    if abs(x-bx)<22+t*170 or (480<x<1200 and y>800) or (1400<x<1580 and 640<y<806): continue
    k=(y-640)/370;z=4+k*9;h=['#e6d6a8','#c9603a','#b56a78','#8fa9b0','#dcae52'][int(R.random()*5)]
    col('#6f8248');c.set_line_width(1+k*1.4);c.move_to(x,y);c.line_to(x+R.normal(0,2),y+z*2.2);c.stroke()
    for j in range(5): leaf(x,y,z,j*1.257+R.random()*.3,z*.36,h,.06)
    col('#e9c877' if h!='#dcae52' else '#8f3a1e');c.arc(x,y,z*.26,0,7);c.fill()
# great framing trees
trunk([(338,560),(470,430),(600,330)],26,10,'#1d150e','#46341f','#8a7040');trunk([(330,470),(230,360),(150,250)],24,10,'#1d150e','#46341f','#7a6338')
trunk([(2072,600),(1950,440),(1850,340)],24,9,'#1d150e','#46341f','#8a7040');trunk([(2080,500),(2190,380),(2270,300)],22,9,'#1d150e','#46341f','#7a6338')
trunk([(330,1010),(352,760),(322,520),(372,250),(400,60)],62,34,'#1d150e','#46341f','#8a7040')
trunk([(2075,1000),(2050,760),(2090,520),(2040,260),(2030,60)],58,32,'#1d150e','#46341f','#8a7040')
for x,y,rx,ry,T in((190,250,190,150,D),(430,175,250,120,D),(650,240,170,105,E),(240,440,130,80,E),(600,318,120,58,F),(2210,260,190,150,D),(1980,175,250,115,D),(1770,235,170,100,E),(2230,450,120,78,E),(1880,350,120,62,F),(1000,120,170,50,D),(1480,118,170,48,D),(820,140,190,84,E),(1640,140,190,84,F),(1240,112,230,36,D),(700,150,150,100,D),(1790,150,170,95,D),(1690,135,170,80,D),(300,330,150,90,E),(2100,340,150,90,E)): clump(x,y,rx,ry,T,17)
def owl(x,y,k):
    c.save();c.translate(x,y);c.scale(k,k)
    q=C.RadialGradient(-8,-14,4,0,0,46);q.add_color_stop_rgb(0,*hx('#b98d55'));q.add_color_stop_rgb(1,*hx('#5a3c20'));c.set_source(q)
    c.move_to(-22,-34);c.curve_to(-36,0,-26,38,0,42);c.curve_to(26,38,36,0,22,-34);c.curve_to(10,-44,-10,-44,-22,-34);c.fill()
    col('#5a3c20');poly([(-24,-28),(-25,-54),(-6,-40)]);poly([(24,-28),(25,-54),(6,-40)])
    col('#e6d3a3');c.save();c.translate(0,14);c.scale(16,23);c.arc(0,0,1,0,7);c.restore();c.fill()
    for i in range(5):
        for j in range(4): col('#7a5630');poly([(-12+j*8-(i%2)*3,0+i*8),(-9+j*8-(i%2)*3,5+i*8),(-6+j*8-(i%2)*3,0+i*8)])
    col('#e6d3a3')
    for e in(-11,11): c.arc(e,-20,12,0,7);c.fill()
    for e in(-11,11): col('#e2a93a');c.arc(e,-20,8,0,7);c.fill();col('#1c120b');c.arc(e,-20,4.4,0,7);c.fill()
    col('#c98a3a');poly([(-4,-14),(4,-14),(0,-4)])
    col('#4a3018')
    for sg in(-1,1): c.move_to(sg*22,-22);c.curve_to(sg*38,2,sg*28,28,sg*12,36);c.curve_to(sg*20,14,sg*20,-4,sg*22,-22);c.fill()
    col('#c98a3a');c.set_line_width(4)
    for e in(-8,8): c.move_to(e,38);c.line_to(e,47);c.stroke()
    c.restore()
owl(462,398,1.12)
S_OWL=snap()
# shrubs behind the foreground
for x,y,rx,ry,T in((150,800,130,105,D),(500,860,120,70,E),(2260,810,130,110,D),(1900,850,140,76,E),(760,905,95,48,D),(1650,880,95,50,D)): clump(x,y,rx,ry,T,14)
# --- sleeping fox, yarn, book
fx,fy=946,912
S_BF=snap()
c.save();c.translate(fx,fy);c.scale(1.3,1.3)
def fur(n,reg,cols,l,w=2):
    for _ in range(n):
        x,y,a=reg();col(cols[int(R.random()*len(cols))],.08);c.set_line_width(w);L=l*(.7+.6*R.random());c.move_to(x,y);c.curve_to(x+L*.4*math.cos(a-.2),y+L*.4*math.sin(a-.2),x+L*.7*math.cos(a),y+L*.7*math.sin(a),x+L*math.cos(a+.25),y+L*math.sin(a+.25));c.stroke()
col('#0b140f',a=.6);c.save();c.translate(0,58);c.scale(150,17);c.arc(0,0,1,0,7);c.restore();c.fill()
q=C.RadialGradient(15,-60,10,0,0,150);q.add_color_stop_rgb(0,*hx('#d98443'));q.add_color_stop_rgb(.55,*hx('#a9522a'));q.add_color_stop_rgb(1,*hx('#5f2912'));c.set_source(q)
c.move_to(-112,40);c.curve_to(-130,-40,-54,-92,18,-86);c.curve_to(92,-82,140,-28,126,34);c.curve_to(70,66,-60,66,-112,40);c.fill()
def body():
    a=R.random()*math.pi;q=math.sqrt(R.random());x=4+112*q*math.cos(a);y=30-108*q*math.sin(a);return x,y,math.atan2(-(x-4)/112,-(30-y)/108*1.0)+math.pi+R.normal(0,.16) if False else math.atan2((x-4)*.9,(30-y))+R.normal(0,.18)
fur(1500,body,['#b9602f','#9a4824','#cf7a3c','#8a3d1c','#c76d35'],13,1.9)
def back():
    a=.45+R.random()*2.0;q=.965+.03*R.random();return 5+122*q*math.cos(a),32-117*q*math.sin(a),math.atan2(-math.cos(a),-math.sin(a))+R.normal(0,.12)
fur(260,back,['#f0b46c','#e39a55','#f7d79a'],11,1.6)
col('#6b2f15',a=.75);c.set_line_width(3.2);c.move_to(66,-44);c.curve_to(24,-26,20,18,52,42);c.stroke()
# tail: thick brush from behind, round the front, cream tip under the chin
def tp(t): # centre line
    P=((124,6),(140,74),(30,86),(-62,66));u=1-t;return tuple(u**3*P[0][i]+3*u*u*t*P[1][i]+3*u*t*t*P[2][i]+t**3*P[3][i] for i in(0,1))
def tw(t): return 11+19*math.sin(math.pi*min(1,t*.86+.1))
pts=[]
for sg in(1,-1):
    r_=[]
    for i in range(31):
        t=i/30;x,y=tp(t);x2,y2=tp(min(1,t+.02));x1,y1=tp(max(0,t-.02));d=math.hypot(x2-x1,y2-y1);nx,ny=-(y2-y1)/d,(x2-x1)/d;w=tw(t)*(1 if t<.93 else (1-t)/.07);r_.append((x+sg*nx*w,y+sg*ny*w))
    pts+=r_ if sg==1 else r_[::-1]
col('#8f4320');poly(pts)
def tail():
    t=R.random();x,y=tp(t);x2,y2=tp(min(1,t+.03));a=math.atan2(y2-y,x2-x) if t<.97 else 3.4;o=(R.random()*2-1)*tw(t)*(1 if t<.9 else (1-t)*7);return x-math.sin(a)*o,y+math.cos(a)*o,a+o*.012,t,o/tw(t)
for i in range(1500):
    x,y,a,t,o=tail();cr=t>.70+.05*math.sin(i)
    col((['#f1e2b8','#e2cd9a','#fbf1d2'] if cr else (['#d98443','#c76d35','#a9522a'] if o>-.2 else ['#8a3d1c','#6b2f15','#a9522a']))[i%3],.05);c.set_line_width(2);c.move_to(x,y);c.line_to(x+15*math.cos(a),y+15*math.sin(a));c.stroke()
# head
hx0,hy0=-76,14
for X,Y,tl in((-112,-14,-.22),(-54,-22,.16)):
    c.save();c.translate(X,Y);c.rotate(tl);col('#7a3518');c.move_to(-19,12);c.curve_to(-17,-22,-6,-50,0,-60);c.curve_to(10,-46,22,-20,23,12);c.close_path();c.fill()
    col('#2a160e');c.move_to(-9,8);c.curve_to(-8,-16,-3,-34,1,-42);c.curve_to(7,-32,13,-12,14,8);c.close_path();c.fill();col('#d9b98a')
    for i in range(7): c.set_line_width(1.8);c.move_to(-7+i*3,8);c.line_to(-4+i*1.6,-14-4*(i%3));c.stroke()
    c.restore()
q=C.RadialGradient(-80,-8,6,-78,14,66);q.add_color_stop_rgb(0,*hx('#dd8a48'));q.add_color_stop_rgb(1,*hx('#a14c25'));c.set_source(q)
c.move_to(-158,48);c.curve_to(-140,20,-134,-24,-92,-28);c.curve_to(-46,-34,-22,-8,-14,34);c.curve_to(-34,40,-40,54,-62,56);c.curve_to(-96,62,-140,60,-158,48);c.fill()
def face():
    a=R.random()*6.28;q=math.sqrt(R.random());return -76+48*q*math.cos(a),4+26*q*math.sin(a),.25+R.normal(0,.3)+(0 if True else 0)
fur(300,face,['#d98443','#c76d35','#b9602f','#e39a55'],9,1.6)
col('#f3e5bd');c.move_to(-158,49);c.curve_to(-136,34,-118,32,-98,38);c.curve_to(-76,44,-52,34,-14,33);c.curve_to(-32,44,-40,56,-64,57);c.curve_to(-100,62,-140,60,-158,49);c.fill()
def chk(): 
    x=-126+104*R.random();return x,44+9*R.random()-(0 if x<-60 else (x+60)*.12),.15+R.normal(0,.25)
fur(170,chk,['#fbf1d2','#e2cd9a','#f3e5bd'],9,1.5)
col('#22130c');c.save();c.translate(-155,45);c.scale(7.5,5.6);c.arc(0,0,1,0,7);c.restore();c.fill();col('#8a7a66');c.arc(-157,43,1.6,0,7);c.fill()
col('#22130c');c.set_line_width(3.4);c.set_line_cap(1);c.move_to(-112,16);c.curve_to(-106,25,-94,26,-86,18);c.stroke();c.set_line_width(1.8)
for x,y in((-108,21),(-101,24),(-94,23)): c.move_to(x,y);c.line_to(x-3,y+6);c.stroke()
c.set_line_width(1.4);c.move_to(-150,51);c.curve_to(-140,55,-130,55,-122,52);c.stroke()
col('#f6ead0',a=.7);c.set_line_width(1)
for d in(-5,0,6): c.move_to(-134,46);c.line_to(-168,38+d*2);c.stroke()
c.restore()
S_FOX=snap()
# golden thread from the ball wandering to the brook and up the trees
def thread(w,h):
    col(h);c.set_line_width(w);c.move_to(1168,962);c.curve_to(1220,1010,1120,1035,1030,1020);c.curve_to(880,995,760,1040,660,1000);c.curve_to(560,965,500,1010,420,960);c.curve_to(372,925,300,890,392,820);c.curve_to(450,770,250,745,300,690);c.curve_to(350,645,440,650,384,600);c.stroke()
thread(9,'#2a1d10');thread(5,'#d8a94a')
def book(x,y,w,h,cl,dk,tilt=0):
    c.save();c.translate(x,y);c.rotate(tilt);col(dk);c.rectangle(0,-h,w,h);c.fill();col('#e9d9b0');c.rectangle(w*.05,-h+5,w*.95-2,h-10);c.fill()
    col('#c9b483');c.set_line_width(1.3)
    for i in range(4): c.move_to(w*.06,-h+8+i*(h-16)/3.4);c.line_to(w-3,-h+8+i*(h-16)/3.4);c.stroke()
    col(cl);c.rectangle(0,-h,w,5);c.fill();c.rectangle(0,-5,w,5);c.fill();c.rectangle(0,-h,w*.09,h);c.fill();col('#dcae52');c.rectangle(w*.025,-h+7,w*.045,3);c.fill();c.rectangle(w*.025,-11,w*.045,3);c.fill();c.restore()
col('#0b140f',a=.55);c.save();c.translate(574,1010);c.scale(92,12);c.arc(0,0,1,0,7);c.restore();c.fill()
book(498,1010,152,32,'#7a2f3b','#4d1c2b');book(512,978,132,27,'#3f6277','#20303f');book(502,951,120,24,'#b5562c','#7a3518',-.035)
col('#8f3a1e');poly([(598,951),(610,951),(610,1002),(604,994),(598,1002)])
def needle(x,y,l,a):
    c.save();c.translate(x,y);c.rotate(a);c.set_line_cap(1);col('#3a2414');c.set_line_width(9);c.move_to(0,0);c.line_to(l,0);c.stroke();col('#d8bd84');c.set_line_width(5.5);c.move_to(0,0);c.line_to(l,0);c.stroke();col('#a8482a');c.arc(l,0,8,0,7);c.fill();c.restore()
needle(1140,950,118,-1.05);needle(1196,950,112,-2.0)
def ball(x,y,r):
    c.save();c.translate(x,y);col('#101a12',a=.6);c.save();c.translate(4,r*.9);c.scale(r*1.2,r*.28);c.arc(0,0,1,0,7);c.restore();c.fill()
    col('#8a5a1f');c.arc(0,0,r,0,7);c.fill();c.arc(0,0,r,0,7);c.clip()
    for k,(rot,hs) in enumerate(((.5,('#c08a35','#dcb158')),(-.7,('#a87429','#e6c475')),(1.5,('#c9963f','#8a5a1f')))):
        c.save();c.rotate(rot)
        for i in range(9):
            u=(i-4)*r*.115+(k-1)*r*.42;col(hs[i%2]);c.set_line_width(r*.085);c.move_to(-r*1.1,u);c.curve_to(-r*.4,u-r*.34,r*.4,u-r*.34,r*1.1,u);c.stroke()
        c.restore()
    c.restore()
ball(1168,925,54)
needle(1168,905,62,-1.05) if False else None
# --- foreground verdure
def rosette(x,y,l,n,d,m,li,spread=1.25):
    A=sorted(np.linspace(-spread,spread,n),key=lambda a:-abs(a))
    for a in A: big(x,y,l*(1-.18*abs(a)/spread+R.normal(0,.05)),-1.57+a+R.normal(0,.06),l*.21,d,m,li)
def fern(x,y,l,a,h):
    for i in range(20):
        t=i/20;bx=x+l*t*math.cos(a+t*.5);by=y+l*t*math.sin(a+t*.5)
        for sg in(-1,1): leaf(bx,by,l*.24*(1-t*.8),a+t*.5+sg*1.05,l*.024,h)
def flower(x,y,r,h,mid='#d9ab4a',n=6):
    col('#5a6f35');c.set_line_width(4);c.move_to(x,y);c.curve_to(x+6,y+40,x-6,y+70,x+3,y+120);c.stroke()
    for i in range(n): a=i*6.283/n+.3;leaf(x,y,r,a,r*.36,h,.06)
    col(mid);c.arc(x,y,r*.24,0,7);c.fill()
for i in range(64):
    X=B+R.random()*(W-2*B)
    if 470<X<1270: continue
    fern(X,1090+R.normal(0,18),120+R.random()*70,-1.57+R.normal(0,.55),['#2b4527','#41592d','#1c3322'][i%3])
for x,y,l,n,T in((210,1075,215,7,('#1d3a26','#3e6037','#8f9a55')),(392,1106,160,6,('#25401f','#55692f','#a8a35a')),(1520,1100,165,7,('#1b3a30','#3b6350','#8fa57c')),(1800,1092,170,6,('#2c4220','#5f7031','#b3a657')),(2180,1075,220,7,('#1d3a26','#41633a','#8f9a55')),(1350,1104,140,6,('#25401f','#4f6630','#a3a058')),(2000,1100,175,6,('#1b3a30','#3b6350','#8fa57c'))): rosette(x,y,l,n,*T)
for x,y,r,h in((330,930,25,'#d9caa0'),(372,985,20,'#d9caa0'),(1425,1000,22,'#d9caa0'),(1655,1000,24,'#a8482a'),(1702,955,19,'#a8482a'),(1920,1000,22,'#8f4a55'),(2060,985,23,'#d9caa0'),(2025,1035,18,'#d9caa0'),(150,960,20,'#8f4a55'),(2270,950,20,'#a8482a'),(1080,1060,16,'#8f4a55')): flower(x,y,r,h)
def shroom(x,y,k):
    col('#d8c79c');c.move_to(x-7*k,y);c.curve_to(x-5*k,y-16*k,x-5*k,y-22*k,x-4*k,y-30*k);c.line_to(x+5*k,y-30*k);c.curve_to(x+5*k,y-18*k,x+6*k,y-10*k,x+8*k,y);c.close_path();c.fill()
    col('#8e3a22');c.move_to(x-24*k,y-26*k);c.curve_to(x-20*k,y-56*k,x+20*k,y-56*k,x+24*k,y-26*k);c.curve_to(x+8*k,y-20*k,x-8*k,y-20*k,x-24*k,y-26*k);c.fill()
    col('#e2d1a4')
    for a,b in((-9,-38),(4,-44),(12,-33)): c.arc(x+a*k,y+b*k,2.8*k,0,7);c.fill()
shroom(1240,1035,1.15);shroom(1278,1044,.8);shroom(690,1040,.8)
# --- border
col('#1c1210')
for r in((0,0,W,B),(0,H-B,W,B),(0,0,B,H),(W-B,0,B,H)): c.rectangle(*r);c.fill()
def rail(o,w,h): col(h);c.set_line_width(w);c.rectangle(o,o,W-2*o,H-2*o);c.stroke()
rail(5,10,'#6b4a26');rail(13,4,'#c79f50');rail(B-6,12,'#5a2320');rail(B-15,4,'#c79f50');rail(B+1,3,'#c79f50')
def fruit(x,y,r):
    col('#7d2b1e');c.arc(x,y,r,0,7);c.fill();col('#b04c2c');c.arc(x-r*.18,y-r*.2,r*.7,0,7);c.fill();col('#d98a55');c.arc(x-r*.35,y-r*.38,r*.24,0,7);c.fill();leaf(x,y-r*.9,r*1.0,-.7,r*.25,'#8c944c')
def side(x0,y0,dx,dy,L,n):
    nx,ny=-dy,dx;f=lambda t,o:(x0+dx*t+nx*o,y0+dy*t+ny*o);wv=L/n;A=19
    col('#7d7a3e');c.set_line_width(5)
    for i,t in enumerate(np.linspace(0,L,int(L/6))):
        (c.move_to if i==0 else c.line_to)(*f(t,A*math.sin(t/wv*math.pi)))
    c.stroke();base=math.atan2(dy,dx)
    for i in range(n):
        t=(i+.5)*wv;sg=1 if i%2==0 else -1
        for k,(dt,o,a,l) in enumerate(((-.34,.4,-1.0,40),(-.12,1,-.5,36),(.2,.9,.6,36),(.4,.3,1.1,34))):
            p=f(t+dt*wv,sg*A*o);big(*p,l,base+sg*(-a if k<2 else a)*1.0,l*.27,'#33502f','#66773b','#b3a55c')
            q=f(t+dt*wv,sg*A*o);leaf(*q,24,base-sg*1.7+R.normal(0,.25),6,'#4d6637')
        if i%2==0: fruit(*f(t,-sg*17),14)
        else:
            x,y=f(t,-sg*17)
            for j in range(6): leaf(x,y,16,j*1.047,5.5,'#d9c795',.05)
            col('#c79f50');c.arc(x,y,4.5,0,7);c.fill()
m=B/2-1
side(B,m,1,0,W-2*B,22);side(B,H-m,1,0,W-2*B,22);side(m,B,0,1,H-2*B,9);side(W-m,B,0,1,H-2*B,9)
for x,y in((m,m),(W-m,m),(m,H-m),(W-m,H-m)):
    col('#4a1c1c');c.rectangle(x-43,y-43,86,86);c.fill()
    for j in range(8): leaf(x,y,40 if j%2==0 else 28,j*math.pi/4,6 if j%2==0 else 5,'#d3ab56',.05)
    col('#efdca8');c.arc(x,y,5,0,7);c.fill()
a=np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4)[...,:3].copy() # BGR

final=a
same=lambda x,y:(np.abs(x.astype(int)-y).sum(2)<6).astype(np.float32)
sky=same(S_SKY,final);inner=np.zeros((H,W),np.float32);inner[B+3:H-B-3,B+3:W-B-3]=1
back=np.maximum(sky,same(S_MEAD,final)*np.clip((760-np.arange(H)[:,None])/110,0,1))*inner
# brook: water and distance along it
wat=np.zeros((H,W),np.float32);alo=np.zeros((H,W),np.float32)
for k in range(69):
    p=np.array([bl[k],br[k],br[k+1],bl[k+1]],np.int32);cv2.fillPoly(wat,[p],1.);cv2.fillPoly(alo,[p],k/69)
wat*=same(S_BR,final)*inner;wat=cv2.morphologyEx(wat,cv2.MORPH_CLOSE,np.ones((3,3)))
fxm=(np.abs(S_FOX.astype(int)-S_BF).sum(2)>6)
sw=np.zeros((H,W),np.float32)
for x,y,rx,ry,w in SW: cv2.ellipse(sw,(int(x),int(y)),(int(rx*1.05),int(ry*1.05)),0,0,360,float(.45+.55*w),-1)
low=np.clip((np.arange(H)[:,None]-930)/120,0,1);yy_=np.arange(H)[:,None]
sw=np.maximum(sw,.55*low*np.ones((1,W)))
for x0,x1,y0 in((285,400,540),(2010,2110,520)): sw[y0:,x0:x1]*=.15
sw[same(S_SKY,final)>0]*=.6
sw[cv2.dilate(fxm.astype(np.uint8),np.ones((25,25)))>0]=0
sw[860:1012,480:670]=0;sw[840:1000,1085:1240]=0;sw[330:460,420:505]=0;sw[640:806,1400:1580]*=.0
sw=cv2.GaussianBlur(sw*inner,(0,0),13)*cv2.GaussianBlur(inner,(0,0),9)**3
# thread: distance along it, for the travelling glint
T=[];
def bz(p):
    for i in range(0,len(p)-3,3):
        for t in np.linspace(0,1,60): u=1-t;T.append(u**3*p[i]+3*u*u*t*p[i+1]+3*u*t*t*p[i+2]+t**3*p[i+3])
bz(np.array([(1168,962),(1220,1010),(1120,1035),(1030,1020),(880,995),(760,1040),(660,1000),(560,965),(500,1010),(420,960),(372,925),(300,890),(392,820),(450,770),(250,745),(300,690),(350,645),(440,650),(384,600)],float))
thr=np.zeros((H,W),np.float32)
for i in range(len(T)-1): cv2.line(thr,tuple(int(v) for v in T[i]),tuple(int(v) for v in T[i+1]),.08+.92*i/len(T),9)
gold=(final[...,2].astype(int)-final[...,0]>70)&(final[...,2]>170)&(final[...,1]>120);thr*=gold
sz=(1200,585);dn=lambda m,i=cv2.INTER_AREA:cv2.resize(m,sz,interpolation=i)
m1=np.dstack([dn(back),dn(wat),dn(sw)]);m2=np.dstack([dn(np.zeros_like(thr)),dn(thr,cv2.INTER_NEAREST),dn(alo,cv2.INTER_NEAREST)])
cv2.imwrite(OUT+'/tapestry-map1.webp',(m1*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101]);cv2.imwrite(OUT+'/tapestry-map2.webp',(m2*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])
# light: glow from the moon and horizon, dark corners, only inside the border
f=final.astype(np.float32)/255;Y,X=np.mgrid[0:H,0:W].astype(np.float32)
gl=np.exp(-(((X-1130)/620)**2+((Y-560)/230)**2));gl2=np.exp(-(((X-1160)/420)**2+((Y-880)/170)**2))
vg=1-.50*np.clip(((X-W/2)/(W*.5))**2*.75+((Y-H*.55)/(H*.62))**2*.55,0,1)**1.5
g2=f*vg[...,None]*(1+.16*gl2[...,None])+gl[...,None]*np.array([.10,.17,.20],np.float32)*(1-f)*.75
im=cv2.GaussianBlur(inner,(0,0),1.2)[...,None];f=g2*im+f*(1-im)
f=np.clip((f-.5)*1.06+.5,0,1)
out=(f*255).astype(np.uint8)
cv2.imwrite(OUT+'/painting-2400.webp',out,[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(OUT+'/painting-1200.webp',cv2.resize(out,(1200,585),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
