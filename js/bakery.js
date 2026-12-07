'use strict';
// パンこうぼう：ためた こむぎで ぼうしが もらえる（ちずから いく）
// =====================================================================
//  ・ステージを クリアすると、その ステージで ひろった こむぎを ためる（SAVE.wheat）
//    やられて もどった ぶん・とちゅうで ちずへ もどった ぶんは はいらない
//  ・ためた こむぎが HATS の need に とどくと ぼうしが もらえる（つかっても へらない）
//  ・パンこうぼうで えらんだ ぼうしを まるパンが かぶる（どの パンに へんしんしても）
//  ・あたらしく もらえた ぼうしは、ちずの ボタンと こうぼうの なかで「NEW」
// =====================================================================
const HATS=[
  {id:'chef',  need:50, name:{ja:'コックぼうし',en:'Chef Hat'}},
  {id:'beret', need:100,name:{ja:'ベレーぼう',en:'Beret'}},
  {id:'straw', need:200,name:{ja:'むぎわらぼうし',en:'Straw Hat'}},
  {id:'ribbon',need:300,name:{ja:'リボン',en:'Ribbon'}},
  {id:'silk',  need:400,name:{ja:'シルクハット',en:'Top Hat'}},
  {id:'flower',need:500,name:{ja:'はなかんむり',en:'Flower Crown'}},
  {id:'night', need:650,name:{ja:'ナイトキャップ',en:'Nightcap'}},
  {id:'crown', need:800,name:{ja:'おうかん',en:'Crown'}},
];
const SHOP_BACK={x:14,y:14,w:140,h:38};
function hatsGot(){return HATS.filter(h=>SAVE.wheat>=h.need).length;}
function nextHat(){return HATS.find(h=>SAVE.wheat<h.need);}
function wornHat(){const h=HATS.find(h=>h.id===SAVE.hat);return h&&SAVE.wheat>=h.need?h.id:null;}
function hasNewHat(){return hatsGot()>SAVE.hatSeen;}

// ステージを クリアしたとき：ひろった こむぎを ためる（js/objects.js の stageClear から）
function bankWheat(){
  const got=Math.max(0,G.grains-G.stageGrains),before=hatsGot();
  SAVE.wheat+=got;G.bankGot=got;G.newHat=hatsGot()>before;
  writeSave();
}
// クリアの がめんの 1ぎょう
function drawClearWheat(y){
  if(G.bankGot>0){const s=T('clearWheat',{n:G.bankGot,t:SAVE.wheat});drawGrain(W/2-txtW(s,18)/2-4,y,1);txt(s,W/2+8,y,18,'#fff','#7a3a10');}
  if(G.newHat&&G.clearT>100){
    const k=Math.min(1,(G.clearT-100)/16),b=1+Math.sin(G.t*0.2)*0.04;
    ctx.save();ctx.translate(W/2,y+28);ctx.scale(easeOutBack(k)*b,easeOutBack(k)*b);txt(T('clearNewHat'),0,0,20,'#ffe27a','#a0400a',undefined,6);ctx.restore();
  }
}
function clearWheatFx(){if(G.clearT===101&&G.newHat){sfx('rescue');sparkle(cam.x+W/2,cam.y+H/2+126,14,'#ffe27a');}}
function txtW(s,size){ctx.save();ctx.font=`bold ${size}px ${FONT}`;const w=ctx.measureText(s).width;ctx.restore();return w;}

// ---------- ぼうしの え（パンの あたまの うえ。drawBread から よぶ） ----------
// rx,h：パンの おおきさ（data.js の BREAD）。fd：むき（1 / -1）
function drawHat(c,id,rx,h,fd=1){
  c.save();c.translate(0,-h*0.86);const k=rx/17;c.scale(k*fd,k);
  c.lineJoin='round';c.lineCap='round';
  const line=(col,w=1.6)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke();};
  if(id==='chef'){
    c.fillStyle='#fffdf6';
    c.beginPath();c.arc(-8,-12,7,0,7);c.arc(0,-17,8.5,0,7);c.arc(8,-12,7,0,7);c.fill();
    c.beginPath();c.arc(-8,-12,7,Math.PI*0.75,Math.PI*1.7);c.arc(0,-17,8.5,Math.PI*1.15,Math.PI*1.85);c.arc(8,-12,7,Math.PI*1.3,Math.PI*0.25);line('#c9b8a0');
    rr(c,-11,-7,22,9,3);c.fillStyle='#fffdf6';c.fill();line('#c9b8a0');
  }else if(id==='beret'){
    c.beginPath();c.ellipse(3,-4,15,6.5,-0.18,0,7);c.fillStyle='#d8463a';c.fill();line('#8a2018');
    c.fillStyle='rgba(255,255,255,0.3)';c.beginPath();c.ellipse(-2,-7,6,2,-0.25,0,7);c.fill();
    rr(c,1.5,-13.5,3,5,1.5);c.fillStyle='#8a2018';c.fill();
  }else if(id==='straw'){
    c.beginPath();c.ellipse(0,-1,23,5.5,0,0,7);c.fillStyle='#f3d27a';c.fill();line('#a8741c');
    c.beginPath();c.ellipse(0,-3,11.5,10,0,Math.PI,Math.PI*2);c.closePath();c.fillStyle='#f3d27a';c.fill();line('#a8741c');
    c.fillStyle='#e0503a';c.fillRect(-11.3,-6.5,22.6,3.8);
    c.strokeStyle='rgba(168,116,28,0.45)';c.lineWidth=1;c.beginPath();for(let x=-17;x<=17;x+=5){c.moveTo(x,-3);c.lineTo(x*1.15,1);}c.stroke();
  }else if(id==='ribbon'){
    c.translate(7,-3);c.fillStyle='#ff7aa8';
    for(const s of[-1,1]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*12,-11,s*13,-1);c.quadraticCurveTo(s*12,6,0,0);c.fill();line('#b03a6a',1.5);}
    c.beginPath();c.moveTo(-1,1);c.lineTo(-5,9);c.moveTo(1,1);c.lineTo(5,9);line('#ff7aa8',3);
    c.beginPath();c.arc(0,0,3.6,0,7);c.fillStyle='#ff9ac0';c.fill();line('#b03a6a',1.5);
  }else if(id==='silk'){
    c.beginPath();c.ellipse(0,-1,16,3.8,0,0,7);c.fillStyle='#2e2a2a';c.fill();line('#111');
    rr(c,-10,-25,20,24,2.5);c.fillStyle='#2e2a2a';c.fill();line('#111');
    c.fillStyle='#d0463a';c.fillRect(-10,-8,20,4.2);
    c.fillStyle='rgba(255,255,255,0.22)';c.fillRect(-7,-23,3,13);
  }else if(id==='flower'){
    c.beginPath();c.ellipse(0,-1,15,4,0,Math.PI*1.05,Math.PI*1.95);line('#4a9a4a',2.4);
    const cols=['#ff8ab0','#ffd84a','#fff4f8','#ff8ab0','#ffd84a'];
    [-13,-6.5,0,6.5,13].forEach((x,i)=>{const y=-1-(1-(x/15)**2)*3.6;
      c.fillStyle=cols[i];for(let a=0;a<5;a++){c.beginPath();c.arc(x+Math.cos(a*1.257)*2.6,y+Math.sin(a*1.257)*2.6,2.3,0,7);c.fill();}
      c.fillStyle=i===1||i===4?'#ff9a3a':'#ffd84a';c.beginPath();c.arc(x,y,1.6,0,7);c.fill();});
  }else if(id==='night'){
    c.beginPath();c.moveTo(-12,-1);c.quadraticCurveTo(-8,-22,6,-23);c.quadraticCurveTo(15,-22,18,-12);c.quadraticCurveTo(10,-14,12,-1);c.closePath();
    c.fillStyle='#5a8ad8';c.fill();line('#2c4a8a');
    c.fillStyle='rgba(255,255,255,0.7)';for(const[x,y]of[[-4,-12],[3,-17],[6,-8]]){c.beginPath();c.arc(x,y,1.3,0,7);c.fill();}
    rr(c,-13.5,-5,27,6,3);c.fillStyle='#fffdf6';c.fill();line('#9ab0d8',1.3);
    c.beginPath();c.arc(18,-11,4.2,0,7);c.fillStyle='#fffdf6';c.fill();line('#9ab0d8',1.3);
  }else if(id==='crown'){
    c.beginPath();c.moveTo(-12,0);c.lineTo(12,0);c.lineTo(13,-12);c.lineTo(6.5,-6);c.lineTo(0,-15);c.lineTo(-6.5,-6);c.lineTo(-13,-12);c.closePath();
    const g=c.createLinearGradient(0,-15,0,0);g.addColorStop(0,'#fff0a0');g.addColorStop(1,'#f2b81e');c.fillStyle=g;c.fill();line('#a87a10');
    for(const[x,y]of[[-13,-12],[0,-15],[13,-12]]){c.beginPath();c.arc(x,y,2.2,0,7);c.fillStyle='#fff6c8';c.fill();line('#a87a10',1.2);}
    for(const[x,col]of[[-6.5,'#4aa0ff'],[0,'#ff4a6a'],[6.5,'#4ad07a']]){c.beginPath();c.arc(x,-3.6,2.1,0,7);c.fillStyle=col;c.fill();}
  }
  c.restore();
}

// ---------- パンこうぼうの がめん ----------
function hatRect(i){return{x:398+(i%4)*136,y:96+Math.floor(i/4)*164,w:124,h:152};}
function openShop(){
  G.state='shop';sfx('pause');G.shopT=0;
  G.hsel=Math.max(0,HATS.findIndex(h=>h.id===SAVE.hat));
  G.shopNewFrom=SAVE.hatSeen;SAVE.hatSeen=hatsGot();writeSave(); // ここまでに もらえた ぼうしは もう NEW では ない
}
function updateShop(){
  G.shopT++;
  const n=HATS.length;let choose=-1;
  if(P.left){G.hsel=(G.hsel+n-1)%n;sfx('sel');}
  if(P.right){G.hsel=(G.hsel+1)%n;sfx('sel');}
  if(PK.up||PK.down){G.hsel=(G.hsel+4)%n;sfx('sel');}
  if(P.pause||P.spit||(G.click&&inRect(G.click,SHOP_BACK))){G.state='map';sfx('pause');return;}
  if(PK.ok)choose=G.hsel;
  if(G.click)for(let i=0;i<n;i++)if(inRect(G.click,hatRect(i)))choose=i;
  if(choose<0)return;
  G.hsel=choose;const h=HATS[choose];
  if(SAVE.wheat<h.need){sfx('hit');G.shopLockT=G.t;return;}
  SAVE.hat=SAVE.hat===h.id?null:h.id;writeSave(); // おなじ ぼうしを もういちど えらぶと はずす
  if(SAVE.hat){sfx('switch');sparkle(206,212,12,'#ffe27a');}else sfx('pop');
}
function drawShop(){
  const c=ctx;
  drawBG('kitchen',G.t*0.3);c.fillStyle='rgba(60,30,10,0.22)';c.fillRect(0,0,W,H);
  txt(T('shopTitle'),W/2,44,34,'#ffd36a','#7a3a10',undefined,7);
  const r=SHOP_BACK;rr(c,r.x,r.y,r.w,r.h,12);c.fillStyle='rgba(255,248,230,0.92)';c.fill();c.lineWidth=2.5;c.strokeStyle='#c08a4a';c.stroke();
  txt(T('shopBack'),r.x+r.w/2,r.y+r.h/2+1,16,'#7a3a10',null,undefined,undefined,r.w-16);
  // ひだり：まるパン（えらんでいる ぼうしを ためしに かぶる）
  rr(c,36,96,340,316,22);c.fillStyle='rgba(255,250,235,0.95)';c.fill();c.lineWidth=3;c.strokeStyle='#d0a060';c.stroke();
  const sel=HATS[G.hsel],got=SAVE.wheat>=sel.need,show=got?sel.id:wornHat(),b=Math.abs(Math.sin(G.t*0.07));
  c.fillStyle='rgba(60,30,10,0.16)';c.beginPath();c.ellipse(206,300,62*(1-b*0.2),9,0,0,7);c.fill();
  c.save();c.translate(206,300-b*16);c.scale(3.4,3.4*(b<0.12?0.9:1));drawBread(c,'plain',{face:1,happy:b>0.4,hat:show});c.restore();
  txt(show?L(HATS.find(h=>h.id===show).name):T('shopNoHat'),206,338,22,'#7a3a10',null,undefined,undefined,300);
  // こむぎ と つぎの ぼうしまで
  drawGrain(76,372,1.2);txt(T('shopWheat',{n:SAVE.wheat}),92,372,18,'#7a3a10',null,'left',undefined,270);
  const nx=nextHat(),prev=[...HATS].reverse().find(h=>SAVE.wheat>=h.need),p0=prev?prev.need:0;
  rr(c,60,388,292,12,6);c.fillStyle='#ecd8b0';c.fill();
  const k=nx?(SAVE.wheat-p0)/(nx.need-p0):1;rr(c,60,388,Math.max(12,292*k),12,6);c.fillStyle='#f2b81e';c.fill();
  // みぎ：ぼうし
  HATS.forEach((h,i)=>{
    const q=hatRect(i),on=i===G.hsel,have=SAVE.wheat>=h.need,worn=wornHat()===h.id,isNew=have&&i>=G.shopNewFrom;
    rr(c,q.x,q.y,q.w,q.h,16);c.fillStyle=on?'#fff6d8':'rgba(255,248,228,0.9)';c.fill();c.lineWidth=on?4:2;c.strokeStyle=on?'#c0501a':worn?'#e0a020':'#d8b890';c.stroke();
    c.save();c.translate(q.x+q.w/2,q.y+90);c.scale(2.3,2.3); // h=0：ぼうしの したを ここに
    if(have)drawHat(c,h.id,17,0);
    else{c.filter='brightness(0) opacity(0.32)';drawHat(c,h.id,17,0);c.filter='none';}
    c.restore();
    if(have)txt(L(h.name),q.x+q.w/2,q.y+q.h-22,14,'#7a3a10',null,undefined,undefined,q.w-12);
    else{drawGrain(q.x+q.w/2-24,q.y+q.h-22,0.9);txt(T('shopNeed',{n:h.need}),q.x+q.w/2+6,q.y+q.h-22,16,'#8a6a4a',null,undefined,undefined,q.w-40);
      txt('?',q.x+q.w/2,q.y+70,26,'#fff','#8a6a4a');}
    if(worn){rr(c,q.x+q.w/2-38,q.y-10,76,22,11);c.fillStyle='#e0a020';c.fill();txt(T('shopWear'),q.x+q.w/2,q.y+1,12,'#fff',null,undefined,undefined,70);}
    if(isNew&&!worn){const s=1+Math.sin(G.t*0.15)*0.08;c.save();c.translate(q.x+q.w-14,q.y+12);c.scale(s,s);rr(c,-22,-10,44,20,10);c.fillStyle='#ff6a5a';c.fill();txt(T('shopNew'),0,1,12,'#fff',null);c.restore();}
  });
  // せつめい
  let msg=nx?T('shopNext',{n:nx.need-SAVE.wheat}):T('shopAll');
  if(!got&&G.shopLockT!=null&&G.t-G.shopLockT<90)msg=T('shopLocked',{n:sel.need-SAVE.wheat});
  rr(c,W/2-300,436,600,40,14);c.fillStyle='rgba(255,250,235,0.94)';c.fill();c.lineWidth=2.5;c.strokeStyle='#d0a060';c.stroke();
  txt(msg,W/2,457,17,nx?'#c0501a':'#3a8a2a',null,undefined,undefined,580);
  txt(T('shopHelp'),W/2,510,15,'#fff','#5a2a0c',undefined,undefined,W-40);
  drawParticles();
}
