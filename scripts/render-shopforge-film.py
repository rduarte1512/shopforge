"""Reproducible, silent 30-second ShopForge product film.
Run with Pillow, Inter (or DejaVu Sans) and ffmpeg installed."""
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
from pathlib import Path
import math, subprocess

W,H,FPS=1280,720,24
M,DARK,WHITE,MUT,INK,GRAY,BORDER,LIGHT,GREEN='#a3f5b5','#0b1712','#f3f8f4','#a9bfb0','#173b2a','#607467','#dce8df','#edf3ee','#258858'
OUT=Path(__file__).resolve().parents[1]/'public'/'media'
OUT.mkdir(parents=True,exist_ok=True)
@lru_cache(None)
def ft(sz,weight='Regular'):
    for path in [f'/usr/share/fonts/opentype/inter/Inter-{weight}.otf',f'/usr/share/fonts/truetype/inter/Inter-{weight}.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if weight!='Regular' else '')+'.ttf']:
        if Path(path).exists(): return ImageFont.truetype(path,sz)
    raise RuntimeError('No suitable font installed')
def tx(d,xy,s,sz=20,c=WHITE,w='Regular',a=None): d.text(xy,s,font=ft(sz,w),fill=c,anchor=a)
def rr(d,b,r,f,o=None,width=1): d.rounded_rectangle(tuple(map(int,b)),radius=r,fill=f,outline=o,width=width)
def ln(d,pts,c,w=2): d.line(pts,fill=c,width=w,joint='curve')
def ease(x): return 1-(1-max(0,min(1,x)))**3
def bag(d,x,y,s=40):
    rr(d,(x,y,x+s,y+s),int(s*.25),M)
    q=lambda a,b:(x+a*s/40,y+b*s/40)
    d.rounded_rectangle([q(10,14),q(30,31)],radius=max(2,int(s*.08)),outline=INK,width=max(2,int(s*.05)))
    d.arc([q(15,8),q(25,20)],180,360,fill=INK,width=max(2,int(s*.05)))
def spark(d,x,y,c=GREEN): d.polygon([(x,y-9),(x+3,y-3),(x+9,y),(x+3,y+3),(x,y+9),(x-3,y+3),(x-9,y),(x-3,y-3)],fill=c)
BG=Image.new('RGB',(W,H))
BG.putdata([tuple(int(v+k*math.exp(-(((x-990)/650)**2+((y-340)/450)**2))*.78) for v,k in zip((11,23,18),(12,38,23))) for y in range(H) for x in range(W)])
d=ImageDraw.Draw(BG)
for x in range(0,W,48): ln(d,[(x,0),(x,H)],'#16291f',1)
for y in range(0,H,48): ln(d,[(0,y),(W,y)],'#16291f',1)
def product(d,x,y,w,h,k):
    colors=['#d8c5ae','#b6c8ba','#c8c5dd'];rr(d,(x,y,x+w,y+h),8,colors[k]);cx=x+w/2;cy=y+h/2
    d.ellipse((cx-w*.25,y+h*.79,cx+w*.25,y+h*.87),fill=['#b8a58d','#9bad9e','#b1aec5'][k])
    if k==0:
        d.arc((cx-w*.15,cy-h*.34,cx+w*.15,cy+h*.05),180,360,fill='#624b36',width=5);d.polygon([(cx-w*.22,cy-h*.17),(cx+w*.22,cy-h*.17),(cx+w*.28,cy+h*.31),(cx-w*.28,cy+h*.31)],fill='#947451');rr(d,(cx-6,cy+3,cx+6,cy+11),2,'#d8bc8a')
    elif k==1:
        d.polygon([(cx-w*.18,cy-h*.31),(cx-w*.34,cy-h*.12),(cx-w*.28,cy+h*.27),(cx-w*.14,cy+h*.1),(cx-w*.14,cy+h*.37),(cx+w*.14,cy+h*.37),(cx+w*.14,cy+h*.1),(cx+w*.28,cy+h*.27),(cx+w*.34,cy-h*.12),(cx+w*.18,cy-h*.31)],fill='#55796b');ln(d,[(cx,cy-h*.21),(cx,cy+h*.36)],'#c5d8cc',2)
    else:
        d.polygon([(cx-w*.3,cy+h*.13),(cx-w*.17,cy-h*.04),(cx-w*.03,cy-h*.28),(cx+w*.1,cy-h*.25),(cx+w*.17,cy),(cx+w*.31,cy+h*.12),(cx+w*.33,cy+h*.26),(cx-w*.31,cy+h*.26)],fill='#69678d');ln(d,[(cx-w*.29,cy+h*.22),(cx+w*.32,cy+h*.22)],'#eee5d6',5)
def window(title,selected,head,sub):
    im=Image.new('RGBA',(660,454));d=ImageDraw.Draw(im);rr(d,(1,1,659,453),18,'#f7faf7','#a1b7a8',2);rr(d,(2,2,658,44),17,'white');d.rectangle((2,29,658,44),fill='white');ln(d,[(2,44),(658,44)],BORDER,1)
    for i,c in enumerate(['#f1a19a','#e9cb77','#80c899']): d.ellipse((16+i*13,17,24+i*13,25),fill=c)
    tx(d,(61,21),'ShopForge / '+title,12,GRAY,'SemiBold','lm');tx(d,(641,21),'Studio North  •  Exemplo',11,GRAY,'Medium','rm');d.rectangle((2,45,144,435),fill=LIGHT);rr(d,(2,419,144,452),15,LIGHT);d.rectangle((125,419,144,452),fill=LIGHT);ln(d,[(144,45),(144,451)],BORDER,1);bag(d,14,60,28);tx(d,(49,74),'Studio North',11,INK,'Bold','lm')
    for i,s in enumerate(['Dashboard','Produtos','Editor de loja','ForgePilot','Growth Lab','ForgeAds']):
        y=105+i*37;active=s==selected
        if active: rr(d,(10,y,136,y+30),7,INK)
        c=M if active else GRAY;rr(d,(18,y+9,28,y+19),3,None,c);tx(d,(36,y+15),s,11,c,'SemiBold','lm')
    tx(d,(15,425),'SHOPFORGE STUDIO',8,GRAY,'SemiBold');tx(d,(163,61),sub,11,GRAY,'Medium');tx(d,(163,79),head,24,INK,'Bold');return im,d
def card(d,b): rr(d,b,10,'white',BORDER)
def store():
    im,d=window('Editor','Editor de loja','A tua loja, à tua maneira.','Editor visual / Tema');card(d,(164,120,316,425));tx(d,(176,133),'Secções',13,INK,'Bold')
    for i,s in enumerate(['Cabeçalho','Banner principal','Produtos','Rodapé']):
        y=160+i*40;rr(d,(174,y,305,y+32),6,'#dbeade' if i==1 else LIGHT);tx(d,(184,y+16),s,11,INK,'Medium','lm')
    tx(d,(176,333),'Identidade visual',11,GRAY,'Medium')
    for i,c in enumerate(['#263b30','#dbe4d4','#c78f6c']): d.ellipse((177+i*30,354,197+i*30,374),fill=c)
    rr(d,(176,389,304,415),6,INK);tx(d,(240,402),'Guardar alterações',10,WHITE,'SemiBold','mm');card(d,(327,120,640,425));tx(d,(340,135),'STUDIO NORTH',12,INK,'Bold');tx(d,(625,136),'Menu',10,GRAY,'Medium','ra');rr(d,(339,160,628,285),8,'#dce7da');product(d,498,167,119,108,0);tx(d,(349,175),'NOVA COLEÇÃO',9,GRAY,'SemiBold');tx(d,(349,194),'O essencial,',19,INK,'Bold');tx(d,(349,217),'reinventado.',19,INK,'Bold');rr(d,(349,247,467,269),5,INK);tx(d,(408,258),'Descobrir coleção',9,WHITE,'Medium','mm')
    for i,k in enumerate(['Mala','Casaco','Sapatilhas']):
        x=339+i*98;product(d,x,298,91,83,i);tx(d,(x,388),k,10,INK,'SemiBold');tx(d,(x,402),['€49,90','€79,90','€65,00'][i],9,GRAY)
    return im
def dash():
    im,d=window('Dashboard','Dashboard','O teu negócio, num só lugar.','Visão geral / Últimos 7 dias')
    for i,(k,v,s) in enumerate([('Vendas','€2 480','+12,4%'),('Pedidos','48','+8 pedidos'),('Visitantes','1 240','12 online')]):
        x=164+i*160;card(d,(x,120,x+152,204));tx(d,(x+12,132),k,11,GRAY,'Medium');tx(d,(x+12,150),v,24,INK,'Bold');tx(d,(x+12,183),s,10,GREEN,'SemiBold')
    card(d,(164,216,640,425));tx(d,(179,231),'Evolução das vendas',13,INK,'Bold');tx(d,(625,232),'Últimos 7 dias',10,GRAY,'Medium','ra')
    for j in range(4): ln(d,[(185,271+j*36),(620,271+j*36)],'#e5eee8',1)
    for i,v in enumerate([32,48,41,63,53,75,68,92,79,103,91,120,107,137]):
        x=187+i*31;rr(d,(x,395-v,x+21,395),4,'#67bd89' if i!=13 else GREEN)
    for i,s in enumerate(['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']): tx(d,(198+i*65,406),s,9,GRAY,'Medium','mm')
    return im
def pilot():
    im,d=window('ForgePilot','ForgePilot','O teu copiloto de negócio.','Command Center / Copilot');card(d,(164,120,462,425));spark(d,183,140);tx(d,(200,140),'ForgePilot',13,GREEN,'Bold','lm');rr(d,(185,161,450,207),9,LIGHT);tx(d,(196,172),'Como posso melhorar a minha loja?',11,INK,'Medium');rr(d,(175,220,450,341),9,'#f5faf5','#cde5d4');spark(d,190,237);tx(d,(205,237),'Recomendação',10,GREEN,'Bold','lm')
    for i,s in enumerate(['Começa pela página de produto.','Revê a descrição, as fotografias','e a proposta de valor antes de','testar um novo título.']): tx(d,(186,252+i*16),s,11,INK,'SemiBold' if i==0 else 'Regular')
    rr(d,(186,315,322,335),5,INK);tx(d,(254,325),'Pré-visualizar proposta',9,WHITE,'Medium','mm');rr(d,(175,383,450,412),6,LIGHT);tx(d,(186,397),'Escreve a tua pergunta...',10,GRAY,'Medium','lm');tx(d,(437,397),'↑',17,GREEN,'Bold','rm')
    for i,(s,v) in enumerate([('Action Engine','Rever antes de aplicar'),('Autopilot','Monitorizar oportunidades'),('Experiments','Comparar variantes')]):
        y=120+i*102;card(d,(473,y,640,y+89));spark(d,489,y+19);tx(d,(505,y+19),s,11,INK,'Bold','lm');tx(d,(484,y+43),v,10,GRAY,'Medium');rr(d,(484,y+60,560,y+78),8,'#e4f3e7');tx(d,(522,y+69),'Disponível',9,GREEN,'SemiBold','mm')
    return im
def growth():
    im,d=window('Growth Lab','Growth Lab','Conhece os teus clientes.','Funil de conversão / Últimos 7 dias');card(d,(164,120,451,425));tx(d,(178,136),'Jornada do visitante',13,INK,'Bold')
    for i,(k,v,p) in enumerate([('Visitantes','1 240',1),('Viram produtos','860',.69),('Carrinho','184',.15),('Checkout','92',.075)]):
        y=172+i*58;tx(d,(180,y),k,12,INK,'Medium');tx(d,(434,y),v,12,INK,'Bold','ra');rr(d,(180,y+21,434,y+35),7,'#e5eee8');rr(d,(180,y+21,180+254*p,y+35),7,GREEN)
    card(d,(463,120,640,425));spark(d,481,143);tx(d,(499,143),'Oportunidade',11,GREEN,'Bold','lm')
    for i,s in enumerate(['Melhora a','passagem para','o carrinho.']): tx(d,(478,174+i*23),s,17,INK,'Bold')
    rr(d,(476,263,627,352),8,'#e7f4e9');tx(d,(486,276),'Sugestão',11,GREEN,'Bold')
    for i,s in enumerate(['Rever informações','de entrega e chamada','para ação.']): tx(d,(486,295+i*16),s,10,INK)
    tx(d,(478,392),'Dados ilustrativos',10,GRAY,'Medium');return im
def ads():
    im,d=window('ForgeAds','ForgeAds','Planeia campanhas melhores.','Campaign Builder / Budget Lab');card(d,(164,120,385,425));tx(d,(177,135),'Orçamento diário',12,GRAY,'Medium');tx(d,(177,154),'€50',30,INK,'Bold');rr(d,(178,198,371,205),3,LIGHT);rr(d,(178,198,274,205),3,GREEN);d.ellipse((268,195,280,208),fill=GREEN);tx(d,(178,218),'7 dias de campanha',10,GRAY,'Medium')
    for i,(s,v) in enumerate([('Alcance estimado','~24 000'),('Visitas estimadas','~558'),('Compras estimadas','~11')]):
        y=248+i*49;tx(d,(178,y),s,10,GRAY,'Medium');tx(d,(178,y+15),v,17,INK,'Bold')
    tx(d,(178,405),'Simulação ilustrativa',9,GRAY,'Medium');card(d,(396,120,640,425));tx(d,(409,135),'Pré-visualização do anúncio',11,INK,'Bold');tx(d,(410,159),'NORTH STUDIO  •  Patrocinado',9,GRAY,'Medium');rr(d,(409,179,628,324),7,'#d5e6d9');product(d,515,190,101,119,0);tx(d,(419,194),'COLEÇÃO 01',9,GRAY,'SemiBold');tx(d,(419,222),'Leva o',18,INK,'Bold');tx(d,(419,244),'essencial.',18,INK,'Bold');rr(d,(419,278,497,300),4,INK);tx(d,(458,289),'Descobrir',9,WHITE,'Medium','mm');tx(d,(410,338),'O essencial, reinventado.',11,INK,'SemiBold');rr(d,(410,365,626,397),6,LIGHT);tx(d,(518,381),'Pré-visualização • Meta Ads',10,GRAY,'Medium','mm');tx(d,(410,407),'Sem publicação automática.',9,GRAY,'Medium');return im
scenes=[('01 / CRIAÇÃO','Da ideia à','tua loja.','Cria com IA. Personaliza sem código.',['Criação assistida por IA','Editor visual e identidade'],store),('02 / GESTÃO','Tudo sob','controlo.','Produtos, encomendas e vendas.',['Catálogo e inventário','Clientes e atividade da loja'],dash),('03 / FORGEPILOT','Decide com','inteligência.','IA para analisar, sugerir e melhorar.',['Copilot e recomendações','Alterações sujeitas a aprovação'],pilot),('04 / GROWTH LAB','Transforma dados','em decisões.','Percebe o funil e as oportunidades.',['Visitantes e conversões','Oportunidades baseadas em dados'],growth),('05 / FORGEADS','Investe com','um plano.','Cria anúncios e simula resultados.',['Criativos e pré-visualização','Orçamentos e cenários estimados'],ads)]
def paste(im,ov,xy,p=1):
    if p<.999:
        ov=ov.copy();ov.putalpha(ov.getchannel('A').point(lambda x:int(x*max(0,p))))
    im.paste(ov,tuple(map(int,xy)),ov)
def title(out=False):
    bg=BG.copy();d=ImageDraw.Draw(bg)
    for r in [215,278,342]: d.ellipse((640-r,360-r,640+r,360+r),outline='#244635',width=1)
    ov=Image.new('RGBA',(W,H));a=ImageDraw.Draw(ov);bag(a,608,123,64);tx(a,(640,212),'ShopForge.',33,WHITE,'Bold','mt')
    if not out:
        tx(a,(640,284),'A tua ideia.',76,WHITE,'Bold','mt');tx(a,(640,370),'O teu negócio.',76,M,'Bold','mt');tx(a,(640,481),'Cria, gere e faz crescer a tua loja online.',23,MUT,'Medium','mt')
        for i,s in enumerate(['CRIAR','GERIR','CRESCER']):
            x=480+i*160;tx(a,(x,552),s,13,M,'SemiBold','mm')
            if i<2: ln(a,[(x+63,552),(x+97,552)],'#51785b',1)
    else:
        tx(a,(640,280),'O futuro da tua loja',63,WHITE,'Bold','mt');tx(a,(640,355),'começa aqui.',75,M,'Bold','mt');rr(a,(530,483,750,539),13,M);tx(a,(640,511),'Começa grátis  →',20,INK,'Bold','mm');tx(a,(640,577),'Cria a tua conta na ShopForge.',17,MUT,'Medium','mm')
    return bg,ov
def feature(i):
    bg=BG.copy();d=ImageDraw.Draw(bg);label,l1,l2,sub,extras,fun=scenes[i];bag(d,64,43,38);tx(d,(112,62),'ShopForge.',24,WHITE,'Bold','lm');tx(d,(1216,61),'APRESENTAÇÃO DA PLATAFORMA',11,MUT,'SemiBold','rm');tx(d,(1215,608),'Interface e dados de demonstração',11,MUT,'Medium','ra')
    for j in range(5): rr(d,(64+j*34,650,64+j*34+25,654),2,M if j<=i else '#355442')
    tx(d,(1216,652),f'0{i+1} / 05',12,MUT,'SemiBold','rm')
    ov=Image.new('RGBA',(490,440));a=ImageDraw.Draw(ov);ww=int(a.textlength(label,font=ft(12,'SemiBold')))+24;rr(a,(0,0,ww,28),14,'#203a2b');tx(a,(12,14),label,12,M,'SemiBold','lm');tx(a,(0,67),l1,48 if i==3 else 52,WHITE,'Bold');tx(a,(0,129),l2,58,M,'Bold');tx(a,(0,214),sub,19,MUT,'Medium');ln(a,[(0,270),(58,270)],M,3)
    for j,s in enumerate(extras):
        y=297+j*36;a.ellipse((0,y+3,17,y+20),outline='#4d8962',width=1);ln(a,[(4,y+12),(7,y+15),(13,y+8)],M,2);tx(a,(28,y+12),s,15,WHITE,'Medium','lm')
    return bg,ov,fun()
def frame(idx,t):
    p=ease(t/.65);q=ease((t-.12)/.75)
    if idx in [0,6]:
        bg,ov=layers[idx];im=bg.copy();paste(im,ov,(0,(1-p)*22),p)
    else:
        bg,ov,ui=layers[idx];im=bg.copy();paste(im,ov,(64,182+(1-p)*22),p);x=555+(1-q)*35;y=134+(1-q)*20;paste(im,ui,(x,y),q)
        if 1.05<t<3.65:
            targets=[(850,390),(1150,405),(845,456),(858,385),(828,336)];a,b=targets[idx-1];z=ease((t-1.05)/.55);cx=a+(1-z)*75;cy=b+(1-z)*65;d=ImageDraw.Draw(im);d.polygon([(cx,cy),(cx+4,cy+20),(cx+9,cy+14),(cx+17,cy+19),(cx+20,cy+15),(cx+12,cy+9),(cx+19,cy+7)],fill=WHITE,outline=INK)
            if 1.72<t<2.15:
                r=7+32*(t-1.72);d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=GREEN,width=2)
    return im
layers=[title()]+[feature(i) for i in range(5)]+[title(True)]
frame(0,2).save(OUT/'shopforge-capa.jpg',quality=93)
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/'shopforge-apresentacao.mp4')]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i,n in enumerate([72,115,115,115,115,116,72]):
    for f in range(n):
        im=frame(i,f/FPS)
        if i<6 and n-f<5: im=Image.blend(BG,im,(n-f)/5)
        p.stdin.write(im.tobytes())
p.stdin.close()
if p.wait()!=0: raise RuntimeError('ffmpeg failed')
