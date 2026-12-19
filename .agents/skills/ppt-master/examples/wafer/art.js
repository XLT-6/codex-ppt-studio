const c=document.querySelector('canvas'),g=c.getContext('2d'),W=800,H=500,PI=Math.PI,white='#f0f6ff',ice='#78e3f5',gold='#ffbd65',muted='#9bb3cb',bg='#081320'
function r(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function l(a,col,w=1,d=[]){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.strokeStyle=col;g.lineWidth=w;g.setLineDash(d);g.stroke();g.setLineDash([])}
function oval(x,y,rx,ry,f,s,w=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*PI);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function t(v,x,y,size=23,col=white,align='left'){g.font='500 '+size+'px "Microsoft YaHei",Arial';g.fillStyle=col;g.textAlign=align;g.fillText(v,x,y)}
function scale(x,y,u,v,colors){let q=g.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>q.addColorStop(i/(colors.length-1),a));return q}
function glow(x,y,w,color){let q=g.createRadialGradient(x,y,0,x,y,w);q.addColorStop(0,color);q.addColorStop(1,color.slice(0,7)+'00');oval(x,y,w,w,q)}
function ease(a,b,z){let f=Math.max(0,Math.min(1,(z-a)/(b-a)));return f*f*(3-2*f)}
function arrow(x,y,u,v,color,w=2){let a=Math.atan2(v-y,u-x);l([x,y,u,v],color,w);l([u-11*Math.cos(a-.5),v-11*Math.sin(a-.5),u,v,u-11*Math.cos(a+.5),v-11*Math.sin(a+.5)],color,w)}
function metal(x,u){return scale(x,0,u,0,['#3f5873','#97afc0','#f3faff','#6d869c','#2a394e','#0a1626','#142130','#28394c','#0b111b','#758c9e'])}

const photo=(id)=>document.getElementById(id)
function paint(s){g.setTransform(sx,0,0,sx,0,0);g.clearRect(0,0,ww,hh);g.lineCap='round';g.lineJoin='round';g.save();window['make_'+scene](s);g.restore()}
const steel=['#243950','#a8cbdc','#fafcfe','#7893a7','#22374d','#070e1b','#1a324b','#45667c','#0d1824','#59798d']
function ingot(x,y,w,h){
 g.save(); g.globalCompositeOperation='screen';g.drawImage(photo('rod'),0,317,1672,304,x,y,w,h);g.restore()
}
function wafer(x,y,u,v,grid=0){
 g.save();g.translate(x,y);glow(0,0,v*1.3,'#1b7cb859')
 oval(4,2,u,v,'#6f859a','#c0dbea',1.2)
 oval(2,1,u,v,'#122338','#0b1724',1)
 oval(0,0,u,v,scale(-u,-v*.45,u,v*.46,['#9bd2f3','#213a53','#0a1621','#182738','#6d91ad','#edf8ff','#8599a9','#0c1a2d','#16364f','#a3bbc8','#264059']),'#dae9f4',1.1)
 g.clip()
 if(grid){r(-u,-v,2*u,2*v,'#10212adb');for(let i=-9;i<=9;i++){let x=i*u/8,y=i*v/8;l([x,-v,x,v],'#80c4dd77');l([-u,y,u,y],'#80c4dd77')}r(u*.25,-v*.375,u*.25,v*.125,'#88efff85');l([u*.25,-v*.375,u*.5,-v*.375,u*.5,-v*.25,u*.25,-v*.25,u*.25,-v*.375],ice,2)}
 g.restore()
}
function pot(x,y,s,mode){
 g.save();g.translate(x,y);g.scale(s,s)
 glow(0,10,163,'#f080142a')
 let body=()=>{g.beginPath();g.moveTo(-118,-30);g.lineTo(-118,31);g.bezierCurveTo(-118,120,118,120,118,31);g.lineTo(118,-30);g.closePath()}
 body();g.fillStyle=metal(-118,118);g.fill();g.strokeStyle='#b2d6e2';g.lineWidth=1.4;g.stroke();oval(0,-30,118,30,'#364459','#bfcddb',2);oval(0,-29,106,23,'#4e220d','#eecc95',2)
 g.save();body();g.clip()
 for(let i=-14;i<100;i+=6){g.beginPath();g.ellipse(0,i,119,32,0,0,PI);g.strokeStyle='#e4f0ff35';g.stroke()}
 g.restore()
 if(mode=='feed'){g.save();oval(0,-40,105,37,'#10151b');g.clip();g.drawImage(photo('feed'),666,68,985,800,-136,-87,260,154);g.restore()}
 else{
 g.beginPath();g.moveTo(-104,-23);g.lineTo(-104,26);g.bezierCurveTo(-104,98,104,98,104,26);g.lineTo(104,-23);g.closePath();g.fillStyle=scale(0,-25,0,85,['#ffc445','#f97511','#ae3303','#491502']);g.fill()
 oval(0,-23,104,20,'#ff9f16','#fff6af',2)
 for(let i=0;i<6;i++)oval(0,-23,50+i*10,9+i*1.7,null,'#fff69d77',1)
 g.save();g.beginPath();g.moveTo(-6,-155);g.lineTo(-6,-122);g.lineTo(-46,-87);g.lineTo(-46,-23);g.bezierCurveTo(-46,-13,46,-13,46,-23);g.lineTo(46,-87);g.lineTo(6,-122);g.lineTo(6,-155);g.closePath();g.fillStyle=metal(-46,46);g.fill();g.clip();for(let i=-88;i<-19;i+=4)oval(0,i,47,6,null,'#e0e7fb25',.9);g.restore()
 for(let k of [-1,1]){g.save();g.scale(k,1);for(let j=0;j<3;j++){let size=mode=='magnet'?9:28;g.beginPath();g.ellipse(48,30,31-j*6,size-j*2,0,.25,5.9);g.strokeStyle='#fff3b5a1';g.lineWidth=1.5;g.stroke()}g.restore()}
 if(mode=='magnet'){for(let k of [-1,1]){r(k*150-11,-48,22,108,metal(k*150-11,k*150+11));for(let i=-38;i<56;i+=5)r(k*150-13,i,26,3,'#6fd8fa')}for(let i=-7;i<=68;i+=29)arrow(-133,i,133,i,'#95f2ff',2)}
 }
 g.restore()
}
function make_vessel(){pot(165,126,1.21,'feed')}
function make_tube(){pot(180,189,1.15,'cz')}
function make_magnet(){pot(180,189,1.08,'magnet')}
function make_fzc(){
 glow(180,170,132,'#f2681549')
 r(111,46,138,92,metal(111,249));oval(180,46,69,13,'#abbccb','#f7fbff')
 for(let i=51;i<134;i+=4)oval(180,i,69,13,null,'#dcebf71f')
 g.beginPath();g.moveTo(111,137);g.quadraticCurveTo(145,172,120,198);g.lineTo(240,198);g.quadraticCurveTo(215,172,249,137);g.closePath();g.fillStyle=scale(111,140,249,190,['#d86512','#ffe8a6','#ffb21d','#f97713']);g.fill()
 oval(180,137,69,12,'#58311a','#ffdc86',3)
 r(120,198,120,83,metal(120,240));oval(180,198,60,11,'#fcb73e','#ffffb2',2);oval(180,281,60,9,'#3f525c','#9bacba',1)
 for(let y=132;y<182;y+=21){g.beginPath();g.ellipse(180,y,112,28,0,-.62,PI+.62);g.strokeStyle=scale(68,0,292,0,['#9b4f26','#ffcd83','#792508','#ffa53c','#a64609']);g.lineWidth=12;g.stroke()}
}
function make_atlas(s){
 r(0,0,1160,300,bg);let p=ease(.1,2.76,s)
 l([32,148,1130,148],'#62829a',1.2,[3,7])
 
 for(let k=0;k<4;k++){
 let x=[114,423,742,1024][k];glow(x,148,145,'#1484b5'+Math.floor(20+60*Math.exp(-Math.pow(p*3-k,2)*4)).toString(16))
 g.globalAlpha=.58+.42*ease(k*.6,k*.6+.7,s+.2)
 if(k==0){pot(116,174,.91,'feed');for(let i=0;i<3;i++){g.save();g.translate(86+36*i,49+i*16+27*ease(0,.69,s));g.rotate(i+.3);g.drawImage(photo('feed'),929+i*72,266,99,104,-14,-16,29,33);g.restore()}}
 if(k==1)ingot(274,91,302,116)
 if(k==2)for(let i=0;i<5;i++)wafer(662+i*36,148,39,95)
 if(k==3)wafer(1026,148,99,103,1)
 g.globalAlpha=1
 }
 l([49,288,1110,288],'#38536a',1);l([49,288,49+p*1061,288],ice,1.4);glow(49+p*1061,288,31,'#85fbffd9');oval(49+p*1061,288,3,3,white)
}
function make_disks(){wafer(214,184,158,160);oval(214,345,9,9,bg);oval(341,159,9,9,gold);oval(341,159,17,17,null,gold,2)}
function make_grid(){wafer(174,174,164,164,1)}
function make_particles(){wafer(174,174,164,164,0);oval(174,174,163,163,'#08132095');for(let i=1;i<33;i++){let a=i*2.399,v=Math.sqrt(i/35)*158,x=174+v*Math.cos(a),y=174+v*Math.sin(a);glow(x,y,10,'#ffa32da0');oval(x,y,i%3+1.3,i%3+1.3,'#ffcc85')}}
function make_three(){for(let i=0;i<3;i++){let x=78+i*133;wafer(x,83,56,66);oval(x,83,47,56,null,gold,5)}}
function make_join(){r(0,0,1160,224,bg);
 l([60,113,1109,113],'#61879b',1,[3,6]);ingot(5,54,361,113);wafer(545,113,86,99,1)
 l([588,76,817,25,1138,25],ice,1.3);l([588,88,817,193,1138,193],ice,1.3)
 r(810,65,342,93,bg);l([812,110,1140,110],'#91aec5',1,[4,4])
 for(let j=0;j<18;j++){let pts=[];for(let i=0;i<=320;i+=2)pts.push(812+i+j*.7,103+Math.cos(i/39)*33+j*.9);l(pts,j===0?white:'#70d4ef92',1.1)}
}
function flat(s){
let a=ease(.5,2.8,s),b=ease(3,6.6,s),d=ease(6.8,8,s)
function p(x,z,k=1){return [350+x*240+z*74,248+z*(93-93*ease(6.4,8,s))-(1-b)*(x*86+z*12)-k*(49*Math.cos(2*PI*x)+13*Math.cos(PI*z))]}
for(let j=-32;j<=32;j++){
 let z=j/32,ar=[];for(let i=-78;i<=78;i++)ar.push(...p(i/78,z))
 let f=scale(70,0,610,0,['#fcb05f','#2779a4','#52b5ce','#ffb25d','#22729f','#55c7d8','#ffcc80'])
 l(ar,f,1.28)
}
for(let i=-35;i<=35;i++){let ar=[];for(let j=-27;j<=27;j++)ar.push(...p(i/35,j/27));l(ar,'#9ce2ff69',.92)}
g.globalAlpha=a;g.beginPath();for(let [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.lineTo(...p(x,z,0));g.closePath();g.fillStyle='#92ecff37';g.fill();g.strokeStyle=white;g.lineWidth=1.8;g.stroke()
l([...p(-1,-1,0),128,58,48,58],ice,1.8);t('最小二乘拟合平面',46,44,21,ice)
g.globalAlpha=1;t('局部表面  /  高度放大示意',32,477,18,muted)
return;let hi=p(0,0),lo=p(.5,1);l([...hi,...p(0,0,0)],gold,2.6);l([...lo,...p(.5,1,0)],gold,2.6)
for(let [u,v,y,txt] of [[hi[0],hi[1],186,'最高残差'],[lo[0],lo[1],310,'最低残差']]){oval(u,v,6,6,white);l([u,v,u+35,y,694,y],white,1.7,[5,5]);t(txt,700,y+6,18,white,'left')}
arrow(657,240,657,187,gold,3);arrow(657,240,657,309,gold,3);t('SFQR',682,255,26,gold)
g.globalAlpha=1
}
function pull(s){
let a=ease(.4,8.4,s),h=47+184*a,y=275-h,rad=12+110*ease(.05,.45,a)
glow(395,300,285,'#f676184b')
for(let x of [83,697]){for(let y=238;y<412;y+=22){r(x,y,26,15,scale(x,y,x+26,y,['#b64910','#ffb652','#ba450e']))}}
g.beginPath();g.moveTo(142,182);g.lineTo(142,341);g.quadraticCurveTo(142,440,253,440);g.lineTo(540,440);g.quadraticCurveTo(655,440,655,341);g.lineTo(655,182);g.strokeStyle='#98adbd';g.lineWidth=18;g.stroke()
g.save();g.clip();r(142,276,514,164,scale(0,276,0,441,['#ffe78d','#ff9c15','#bc4c06','#7e2301']))
for(let i=0;i<140;i++){let ang=i*2.4+s*(.55+i%4*.045),k=i%2===0?-1:1,rad=.22+((i*79)%121)/172,x=399+k*(123+111*Math.cos(ang)*rad),v=357+58*Math.sin(ang)*rad;l([x,v,x-10*k*Math.sin(ang),v+5*Math.cos(ang)],'#fff59d88',1.3)}
g.restore()
r(146,272,505,6,'#fff4a0')
r(390,0,18,y+48,metal(390,408))
g.beginPath();g.moveTo(390,y);g.lineTo(399-rad,Math.min(y+67,275));g.lineTo(399-rad,275);g.lineTo(399+rad,275);g.lineTo(399+rad,Math.min(y+67,275));g.lineTo(408,y);g.closePath();g.fillStyle=metal(399-rad,399+rad);g.fill();g.strokeStyle='#b5cad3';g.lineWidth=1.2;g.stroke()
for(let i=y+69;i<274;i+=6)l([400-rad,i,398+rad,i],'#ffffff24')
g.shadowBlur=18;g.shadowColor=gold;l([399-rad,274,399+rad,274],'#fffde8',5);g.shadowBlur=0
t('提拉',200,54,21,white);arrow(262,93,262,36,ice,3)
t('固液界面',597,147,23,gold);l([591,157,556,157,401+rad,274],gold,2)
t('硅熔体',399,375,24,white,'center');t('石英坩埚',580,475,21,muted);l([575,464,544,439],muted,1.5)
t('加热器',24,205,21,gold);l([74,215,96,237],gold,1.3)
}
function seg(s){
let fraction=.73*ease(.5,8.1,s),v=70+fraction*678
t('先凝固',53,58,22,muted);t('后凝固',739,58,22,muted,'right');arrow(159,50,630,50,ice)
r(50,130,698,207,scale(0,130,0,337,['#25517b','#143150','#1c4b6c']))
r(v,130,748-v,207,scale(0,130,0,337,['#a4491e','#6d2312','#b45516']))
let fixed=0
for(let i=0;i<90;i++){
 let k=(i+.5)/90,freeze=1-Math.pow(1-k,1/.35),solid=freeze<=fraction
 let x=solid?70+678*freeze:v+5+(735-v)*((k-1+Math.pow(1-fraction,.35))/Math.pow(1-fraction,.35))
 let y=150+((i*73+Math.round(31*Math.sin(i*i)))%168)+Math.sin(i*31+Math.min(freeze,fraction)*28)*7
 if(solid)fixed++
 glow(x,y,11,'#fff27bbb');oval(x,y,4.2,4.2,'#fff9c6')
}
l([v,110,v,350],white,3);t('界面',v,98,20,white,'center')
t('晶体',58,374,23,ice);t('剩余熔体',739,374,23,gold,'right')
oval(59,453,5,5,'#fff9c6');t('磷原子示意',75,460,19,muted)

}
function slice(s){
let a=ease(.8,6.2,s),b=ease(6.5,8.7,s),cy=205
let cut=343-275*a
function drum(x,y){r(x,y,455,38,scale(0,y,0,y+38,['#27384a','#9db6bd','#465b72','#152537']));oval(x+455,y+19,13,19,'#576e83','#8297a4')}
function disc(x,h){r(x,cy-118,h,236,scale(0,cy-118,0,cy+118,['#465664','#dfedf6','#697d92','#0e1f30','#08111d','#213249','#87959f','#192334']));for(let j=0;j<h;j+=2){l([x+j,cy-117,x+j,cy+117],j%10===0?'#ccf8ff23':'#040b1a2a',.6)};oval(x+h,cy,50,118,scale(x+h-54,cy-118,x+h+75,cy+116,['#bdd5e3','#4f6d88','#132a3c','#8cb0c3','#e8f4ff','#1f3645','#425a67']),'#c3dbe8',1.3)}
g.save();g.globalAlpha=1-ease(6.2,6.55,s);drum(58,cut-86)
if(!b)for(let i=0;i<19;i++){let x=221+i*18;l([x-117,cut-68,x,cut],'#addef4',1.2)}
g.restore();oval(200,cy,50,118,metal(150,250));disc(200,358)
for(let i=0;i<19;i++){
 let x=221+i*18
 g.save();g.beginPath();g.rect(0,343-275*a,800,320);g.clip();g.beginPath();g.ellipse(x,cy,50,118,0,-PI/2,PI/2);g.strokeStyle='#030914';g.lineWidth=3;g.stroke();g.restore()
 if(!b&&a>.05&&a<.95){let u=x+50*Math.sqrt(Math.max(0,1-((cut-205)/118)**2));glow(u,cut,13,'#ffa042aa')}
 if(s<6.5){g.globalAlpha=1-ease(6.2,6.5,s);let k=x+50*Math.sqrt(Math.max(0,1-((cut-205)/118)**2))
 l([k,cut,x+118,cut+68],ice,1.6);let v=(s*1.6+i*.1)%1;l([k+(x+118-k)*v,cut+68*v,k+(x+118-k)*v+6,cut+68*v+5],white,2);g.globalAlpha=1}
}
g.globalAlpha=1-ease(6.2,6.5,s);drum(255,cut+68);g.globalAlpha=1
if(b>.01){disc(558+124*b,10);t('切出的薄片',617,47,22,gold)}
if(!b){t('相对进给',43,200,20,white);t('走线',669,344,20,ice);arrow(636,358,729,412,ice,2.8);arrow(89,279,89,227,gold,2.8)}
t('多线切割原理示意',400,480,21,muted,'center')
}
function make_saw(s){r(0,0,800,500,bg);glow(421,260,261,'#22658466');slice(s);if(s>8.65){g.globalAlpha=ease(8.65,9.4,s);for(let i=0;i<6;i++)l([676+i*5,164,689+i*5,260],'#e3faff4f');oval(698,204,35,65,null,gold,2);l([697,268,696,367,639,391],gold,2);t('切割面',552,399,22,gold)}}
function make_phos(s){r(0,0,800,500,bg);seg(s);g.globalAlpha=ease(8,8.9,s);for(let x of [120,462]){l([x,130,x+83,130,x+83,337,x,337,x,130],ice,2);l([x+41,335,x+41,403],ice,1.3,[4,5])}t('前段',161,428,21,ice,'center');t('后段',503,428,21,ice,'center');t('等体积取样　后段磷浓度更高',740,468,22,white,'right')}
function make_cover(s){
g.drawImage(photo('wafer'),0,0,1280,720)
r(0,0,1280,720,scale(0,270,1020,620,['#081320','#081320f5','#0813207d','#08132000']))
g.save();g.translate(967,308);g.transform(1,-.43,.69,.33,0,0)
g.globalAlpha=ease(.18,1,s)*(1-ease(1.36,2.42,s));g.shadowBlur=6;g.shadowColor='#081320'
for(let i=-3;i<=4;i++){l([i*53,-135,i*53,180],'#D0FCFF',1.6);l([-159,i*45,212,i*45],'#c1efff',1.6)}
glow(-172+428*ease(.03,1.57,s),0,140,'#f5ffffeb')
g.globalAlpha=ease(.8,1.7,s);r(0,0,53,45,'#003a5677');l([0,0,53,0,53,45,0,45,0,0],ice,4);g.restore()
}
function make_rise(s){
r(0,0,800,500,bg)
let f=ease(.35,1.95,s)
g.save();g.globalAlpha=1-f;g.drawImage(photo('cinema'),566,325,1160,615,0,0,800,425)
r(0,344,800,87,scale(0,344,0,431,['#08132000',bg]))
g.beginPath();g.ellipse(400,251,158,47,0,.19,2.97);g.strokeStyle=ice;g.lineWidth=3;g.stroke();l([400,7,400,368],white,1.4,[10,8]);t('亮环',629,407,24,ice);l([505,286,580,399,613,399],ice,2.4);g.restore()
g.globalAlpha=f;pull(Math.max(0,s-1.7));g.globalAlpha=ease(6,8.5,s);for(let x of [367,400,433])arrow(x,258,x,165,gold,2.6)
t('导热',109,138,21,gold);l([163,134,210,134,365,196],gold,1.5);t('凝固放热',403,315,20,'#3f1a04','center')
}
function make_plate(){
for(let j of [0,1]){let y=j?192:19
r(15,y,444,57,metal(15,459));for(let i=1;i<444;i+=8)l([15+i,y,15+i,y+56],'#ebfeff23',1)
r(15,j?168:76,444,24,scale(0,j?168:76,0,j?192:100,['#396370','#8fcbda','#335266']))
for(let i=1;i<443;i+=11)r(13+i,j?168:89,4,11,'#1d404c')
arrow(j?309:151,y+28,j?151:309,y+28,white,3)}
r(44,100,361,68,scale(0,100,0,168,['#f4ffff','#7291af','#172b3f','#435e79','#deecff']));oval(405,134,18,34,scale(392,99,429,162,steel));t('硅片',215,144,25,white,'center')
l([368,96,431,96,431,172,368,172,368,96],gold,2.3)
}
function surface(s,stage){
r(0,0,800,420,bg)
let u=stage?1:ease(.35,3.75,s),v=stage?ease(.35,3.75,s):0
function y0(k,x){return 198+k*(136+14*Math.cos(x/86+1.7*k)+8*Math.sin(x/49)+4*Math.sin(x*1.6)+3*Math.sin(x*.48))}
function yn(k,x){return y0(k,x)*(1-u)+(198+k*(90-31*v))*u}
function line(k,fn){let a=[];for(let x=65;x<685;x+=1)a.push(x,fn(k,x));return a}
g.save();g.beginPath();for(let k of [-1,1])for(let i=0;i<620;i++){let x=k<0?65+i:684-i;g.lineTo(x,yn(k,x))}g.closePath();g.clip()
r(65,10,620,375,scale(0,60,0,344,['#2a4761','#e2f3ff','#566e89','#162b43','#465975','#b1c9d8','#506f89']))
for(let i=0;i<3300;i++){let x=65+i*71.322%620,y=35+i*i*57.78%318;l([x,y,x+3,y-1],'#e4f7ff2c',.7)}
for(let k of [-1,1]){
let yy=198+k*65
r(65,k<0?0:yy,619,k<0?yy:150,scale(0,yy,0,yy+k*57,['#ee8e3610','#f78c2fce','#cd5104']))
for(let x=86;x<678;x+=37){let y=yy+k*(3+Math.sin(4*x)*6+9);l([x+6,y+k*100,x-5,y+k*26,x+3,y+k*14,x,y],'#441600de',2);l([x-4,y+k*25,x-17,y+k*16],'#441600cc',1.6)}
}
g.restore()
for(let k of [-1,1]){l(line(k,y0),'#c9e5f87a',1,[5,5]);l(line(k,yn),'#e1edfa',2);if(u<1||v<.77){let p=yn(k,620);arrow(591,p+k*38,591,p+k*5,gold,2.6)}}
l([27,198,709,198],ice,1.4,[8,6]);t('中心基准',703,204,19,ice)
if(v>.6){g.globalAlpha=ease(.65,.94,v);for(let k of [-1,1]){let y=y0(k,681),z=yn(k,681);l([686,y,746,y,746,z,686,z],ice,1.6);t(k<0?'Δ₁':'Δ₂',755,(y+z)/2+8,22,ice)}}

}
function make_surf(s){surface(s,0)}
function make_etch(s){surface(s,1)}
function make_bar(){r(0,0,695,105,bg);ingot(0,0,692,104)}
function make_crystal(){g.save();g.beginPath();g.moveTo(44,82);g.lineTo(158,16);g.lineTo(277,28);g.lineTo(310,138);g.lineTo(218,235);g.lineTo(44,201);g.lineTo(8,161);g.closePath();g.clip();g.drawImage(photo('feed'),690,0,969,939,0,0,321,247);g.restore()}
function make_neck(){
r(46,21,370,87,scale(0,22,0,111,['#7291aa','#def3ff','#55718a','#182638','#435771']));oval(416,64,14,43,metal(404,431),'#c6e3f1');oval(46,64,14,43,'#30475e','#8aafce')
for(let j=0;j<4;j++){let y=40+j*14,x=178+j*49;l([44,y,x-86,y+1,x-37,y+(j<2?-9:9),x,j<2?21:108],gold,2.7);oval(x,j<2?21:108,4,4,gold)}
}
function make_longrod(){r(0,0,1280,720,bg);g.globalCompositeOperation="screen";g.drawImage(photo('rod'),0,0,1280,720)}
function make_cutV(s){make_saw(s*1.44)}
function make_planeV(s){r(0,0,800,500,bg);glow(334,260,300,'#22708a43');flat(s*1.5)}
function make_rough(){surface(0,0)}
function make_ground(){surface(5,0)}
function make_removed(){surface(5,1)}
function make_first(){r(0,0,800,500,bg);seg(.68)}
function make_last(){r(0,0,800,500,bg);seg(9)}
function make_slices(){for(let i=0;i<5;i++)wafer(65+i*36,122,44,104)}
function make_glass(){wafer(130,121,108,108,1)}
function ball(x,y,a,color,stroke){let q=g.createRadialGradient(x-a*.42,y-a*.42,0,x,y,a);q.addColorStop(0,'#f4fcff');q.addColorStop(.38,color);q.addColorStop(1,'#0b2039');oval(x,y,a,a,q,stroke,1)}
function make_dopant(){
 for(let k of [0,1]){
 let cx=171+k*368,cy=151;glow(cx,cy,141,k?'#1382a747':'#b96d2323')
 let nodes=[[0,0],[92,0],[0,91],[-92,0],[0,-91],[-92,-91],[92,-91],[-92,91],[92,91]]
 for(let [x,y] of nodes){if(x<92)l([cx+x,cy+y,cx+x+92,cy+y],'#557186',3);if(y<91)l([cx+x,cy+y,cx+x,cy+y+91],'#557186',3)}
 for(let [x,y] of nodes)ball(cx+x,cy+y,x||y?23:32,x||y?'#85a9cc':k?'#1badd9':'#ea8331','#b2d6f544')
 t(k?'P':'B',cx,cy+9,26,white,'center')
 for(let [x,y] of [[-46,0],[46,0],[0,-46],[0,46]]){oval(cx+x-6,cy+y-5,4,4,'#f5fafe');if(!k&&x>0){oval(cx+x+7,cy+y+4,7,7,bg,gold,2);l([cx+x+15,cy+3,cx+x+72,cy-40],gold,1.5);t('空穴',cx+100,cy-50,19,gold)}else{oval(cx+x+6,cy+y+5,4,4,'#f5fafe')}}
 if(k){glow(cx+51,cy-41,18,'#22f1fcaa');oval(cx+51,cy-41,6,6,ice);l([cx+61,cy-41,cx+109,cy-66],ice,1.5);t('电子',cx+100,cy-77,19,ice)}
 }}
function make_abrasive(){
 let pad=scale(0,40,0,144,['#49677c','#9bb7c7','#233c51'])
 for(let i=0;i<13;i++){r(25+i*40,25,35,75+10*Math.sin(i*2),pad);oval(42+i*40,103+Math.sin(i*2)*10,17.5,25,pad)}
 r(25,20,515,56,pad);r(25,132,515,57,'#1b465a')
 r(25,187,515,17,'#f8b562');r(25,204,515,62,scale(0,204,0,265,['#f8feff','#a3bbce','#33495b']))
 for(let j=0;j<52;j++){let x=39+(j*43)%488,y=119+Math.sin(j*351)*13+((j*17)%53);ball(x,y,5+j%6,'#71e3ff','#81eaff')}
 arrow(118,49,397,49,white,3)
}

