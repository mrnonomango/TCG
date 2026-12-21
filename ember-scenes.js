'use strict';
const games=[
 ['Pokémon',[['Thursday','7:00 PM'],['Saturday','3:00 PM']]],
 ['Riftbound',[['Wednesday','6:45 PM'],['Friday','7:00 PM']]],
 ['One Piece',[['Wednesday','7:15 PM'],['Friday','7:15 PM'],['Sunday','3:00 PM']]],
 ['Cyberpunk',[['Tuesday','6:00 PM']]],
 ['Lorcana',[['Thursday','6:35 PM']]]
];
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),images={};
const intermission=canvas.dataset.break==='true';
let stamp='--:--',plate;
import('./scene-clock.js').then(m=>m.followClock(s=>{stamp=s})).catch(err=>console.error('Clock unavailable',err));
const keys=['pokemon','riftbound','onepiece','cyberpunk','lorcana'],cream='#fff9ed',gold='#ffcb54';
const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x)),mod=(a,b)=>(a%b+b)%b;
function gradient(x,y,u,v,stops){let g=ctx.createLinearGradient(x,y,u,v);for(let [p,c] of stops)g.addColorStop(p,c);return g}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function panel(x,b,c){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,0);ctx.lineTo(b,1080);ctx.lineTo(0,1080);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function text(str,x,y,size,color=cream,align='center',space=0){
ctx.font='700 '+size+'px Barlow';ctx.fillStyle=color;ctx.textAlign=align;ctx.letterSpacing=space+'px';ctx.fillText(str,x,y)}
function logo(img,x,y,w,h){let s=Math.min(w/img.width,h/img.height);ctx.drawImage(img,x+(w-s*img.width)/2,y+(h-s*img.height)/2,img.width*s,img.height*s)}
function art(i,age){let im=images[keys[i]+'.jpg'],s=Math.max(988/im.width,1080/im.height)*(1+.04*ease((age+.35)/10.7));ctx.drawImage(im,1426-s*im.width/2,540-s*im.height/2,s*im.width,s*im.height)}
function glow(x,y,r,color){const lg=ctx.createRadialGradient(x,y,0,x,y,r);lg.addColorStop(0,color);lg.addColorStop(1,'#ff510000');rect(x-r,y-r,r*2,r*2,lg)}
function decor(t){
ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1300,0);ctx.lineTo(907,1080);ctx.lineTo(0,1080);ctx.closePath();ctx.clip()
let a=t*Math.PI/6
ctx.save()
ctx.transform(1,0,-.364,1,0,0)
let stops=[-80,96,122,185,312,1003,1090,1104,1218,1255,1308]
for(let i=0;i<stops.length-1;i++){
let x=stops[i],w=stops[i+1]-x,h=280+200*Math.sin(a+i*.56)
rect(x,0,w+1,1080,gradient(x,-h,x+w*.48,1320-h,[[0,'#35020b'],[.35,'#a6091a'],[.55,'#ee2723'],[.72,'#b00b17'],[1,'#4b020c']]))
rect(x,0,Math.min(25,w*.5),1080,gradient(x,0,x+Math.min(25,w*.5),0,[[0,'#17000691'],[1,'#2c000000']]))
rect(x+w-3,0,3,1080,gradient(0,h-370,0,h+600,[[0,'#83000a'],[.5,'#ffaaa070'],[1,'#55000c']]))
if(i===1||i===6)rect(x+5,0,3,1080,gradient(0,0,0,1080,[[0,'#9d4105'],[.35,'#ffe3a7'],[.66,'#da7211'],[1,'#762708']]))
}
ctx.restore()
rect(0,465,1300,615,gradient(0,465,0,1080,[[0,'#24000900'],[1,'#2a000a98']]))
ctx.restore()
let pulse=.5+.5*Math.sin(t*1.55)
 glow(552,300,418,'rgba(255,159,23,'+(.55+.26*pulse)+')')
 glow(568,110,139,'rgba(255,203,20,'+(.41+.33*pulse)+')')
 for(let i=0;i<24;i++){
 let y=mod(i*187-54*t,490)+13,x=553+(i%2?-1:1)*(172+((i*37)%147))+14*Math.sin(t+i)
 ctx.globalAlpha=Math.sin(Math.PI*(y-13)/490)*.85;glow(x,y,12,'#ff9a1f');rect(x,y,2,5,'#fff1b2')
 }ctx.globalAlpha=1
if(!plate){
 plate=document.createElement('canvas');plate.width=690;plate.height=676;
 const c=plate.getContext('2d'),im=images['shop.png'],w=556*im.width/im.height;
 c.shadowColor='#ffb52b';for(let blur of [28,16,0]){c.shadowBlur=blur;c.drawImage(im,(690-w)/2,60,w,556)}
}
ctx.drawImage(plate,207,-42)
}
function brand(t,br){
let p=mod(t+1.9,9)/9*2040-480;
panel(1350,950,gradient(0,0,0,1080,[[0,'#ab530b'],[.22,'#ffdc78'],[.5,'#ffad18'],[.73,'#ffdc6a'],[1,'#ae5306']]));
panel(1350,950,gradient(0,p-220,0,p+220,[[0,'#fff9c000'],[.5,'#ffffdfed'],[1,'#fff9c000']]));
panel(1331,931,'#0d0c10');panel(1306,913,'#690b0c');
decor(t);
text('REDLANDS, CA',552,627,47,gold,'center',6);
rect(237,610,133,2,gold);rect(731,610,133,2,gold);
ctx.save();ctx.shadowColor='#3803049c';ctx.shadowOffsetY=5;ctx.shadowBlur=5;
text(br?'BE RIGHT BACK':'STREAM STARTING SOON',526,755,br?121:91,cream,'center',br?3:1);
if(br)text('NEXT ROUND IN',522,823,43,gold,'center',6);
let pos=br?[305,430,520,610,735]:[280,425,520,615,760];
if(stamp.length===5){
[...stamp].forEach((v,i)=>text(v,pos[i],br?1031:1015,br?244:288,i===2?gold:cream));
}else text(stamp,520,br?1031:1015,Math.min(224,1350/stamp.length));
ctx.restore()}
function schedule(i,opacity){
const rows=games[i][1],n=rows.length,y=[0,893,867,810][n],width=[482,530,508,515,600][i],height=[214,228,166,189,260][i];
ctx.save();ctx.globalAlpha=opacity;ctx.shadowBlur=12;ctx.shadowColor='#000a';logo(images[keys[i]+'.png'],1545-width/2,y-height-59,width,height);ctx.shadowBlur=0;
text('WEEKLY PLAY / PT',1545,y,35,gold,'center',4);
rect(1249,y-14,104,2,'#e8b54cb8');rect(1737,y-14,104,2,'#e8b54cb8');
rows.forEach(([day,time],j)=>{let line=y+(n===1?96:72)+j*70;
text(day.toUpperCase(),1249,line,n===1?72:58,cream,'left',1);text(time,1841,line,n===1?72:58,gold,'right');
if(j<n-1)rect(1249,line+16,592,1,'#ffd37565')});ctx.restore()}
function render(t){
let cut=Math.floor((t+5)/10),delta=t-cut*10,i=mod(cut,5),old=mod(i-1,5),a=ease((delta+.35)/.7);
if(a<1)art(old,delta+10);
if(a>0){ctx.globalAlpha=a;art(i,delta);ctx.globalAlpha=1}
rect(930,325,990,755,gradient(0,325,0,1080,[[0,'#08080a00'],[.37,'#08080a56'],[.68,'#08080adc'],[1,'#08080aff']]));
brand(t,intermission);
schedule(delta<0?old:i,ease(Math.abs(delta)/.31));
}
async function start(){
 const names=['shop.png',...keys.flatMap(k=>[k+'.jpg',k+'.png'])];
 await Promise.all([document.fonts.load('700 50px Barlow'),...names.map(async name=>{
 const im=new Image();im.src='./scenes/'+name;await im.decode();images[name]=im;
 })]);
 const began=performance.now();
 function draw(now){render(.4+Math.max(0,now-began)/1000);requestAnimationFrame(draw)}
 draw(began);
}
start().catch(err=>{console.error('Scene load failed',err);setTimeout(()=>location.reload(),5000)});
