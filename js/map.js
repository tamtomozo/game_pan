'use strict';
// ちず：つづきから あそぶ ステージを えらぶ（タイトルで スタート。セーブが ある ときだけ）
// =====================================================================
//  ・エリアごとに いろの ちがう ふだに ステージを ならべ、みちで つなぐ
//  ・クリアした ステージには はた、まだ いけない ステージには かぎ
//  ・ステージの したに なかま（たすけた こは いろつき、まだの こは「？」の かげ）
//  ・←→（↑↓）で えらぶ、Z / エンター で スタート、タップで すぐ スタート、P / エスケープ で タイトルへ
// =====================================================================
const MAP_AREA_COL={1:['#ffeab8','#d8a040'],2:['#d4ecff','#5aa8d8'],3:['#eadfce','#9a8a76']}; // ふだの いろ・ふち
const MAP_TOP=96,MAP_BOT=404;

function mapAreas(){const a=[];STAGES.forEach((s,i)=>{const n=s.area||1;if(!a.includes(n))a.push(n);});return a;}
// ステージの まるの いち
function mapNode(i){
  const areas=mapAreas(),a=STAGES[i].area||1,ai=areas.indexOf(a),aw=(W-80)/areas.length;
  const list=STAGES.map((s,j)=>j).filter(j=>(STAGES[j].area||1)===a),j=list.indexOf(i);
  const x=40+ai*aw+aw*(j+0.5)/list.length,y=[300,214,300,214][j%4];
  return{x,y,r:30};
}
function openMap(){
  G.state='map';sfx('pause');
  let s=STAGES.findIndex((_,i)=>isOpen(i)&&!isCleared(i)); // まだ クリアしていない さいしょの ステージ
  if(s<0)s=STAGES.length-1;
  G.msel=s;
}
function updateMap(){
  const n=STAGES.length;
  const go=d=>{const nx=G.msel+d;if(nx>=0&&nx<n&&isOpen(nx)){G.msel=nx;sfx('sel');}else sfx('hit');};
  if(P.left||PK.up)go(-1);
  if(P.right||PK.down)go(1);
  if(P.pause){G.state='title';sfx('pause');return;}
  if(G.click){
    for(let i=0;i<n;i++){const m=mapNode(i);if(Math.hypot(G.click.x-m.x,G.click.y-m.y)<m.r+12){
      if(isOpen(i)){G.msel=i;startGame(i);}else{sfx('hit');popText(m.x,m.y-40,T('mapLocked'),'#fff');}
      return;
    }}
    return; // ちずの そとを タップしても はじめない
  }
  if(PK.ok||P.start){audioInit();startGame(G.msel);}
}
function drawMap(){
  const c=ctx,areas=mapAreas(),aw=(W-80)/areas.length;
  drawBG('field',G.t*0.5);
  c.fillStyle='rgba(60,30,10,0.25)';c.fillRect(0,0,W,H);
  txt(T('mapTitle'),W/2,44,34,'#ffd36a','#7a3a10',undefined,7);
  const all=allFriends(),got=all.filter(f=>G.rescued.has(f.id)).length;
  rr(c,W-196,22,180,40,14);c.fillStyle='rgba(255,248,230,0.92)';c.fill();c.lineWidth=2.5;c.strokeStyle='#c08a4a';c.stroke();
  txt(T('mapFriends',{n:got,m:all.length}),W-106,43,17,'#7a3a10',null,undefined,undefined,160);
  // エリアの ふだ
  areas.forEach((a,ai)=>{
    const x=40+ai*aw+6,[bg,line]=MAP_AREA_COL[a]||['#eee','#999'];
    rr(c,x,MAP_TOP,aw-12,MAP_BOT-MAP_TOP,18);c.fillStyle=bg;c.fill();c.lineWidth=3;c.strokeStyle=line;c.stroke();
    txt(L(AREA_NAMES[a]),x+(aw-12)/2,MAP_TOP+24,18,'#fff',line,undefined,5,aw-30);
    drawMapMotif(c,a,x+(aw-12)/2,MAP_BOT-18);
  });
  // みち
  c.lineCap='round';
  for(let i=0;i<STAGES.length-1;i++){
    const a=mapNode(i),b=mapNode(i+1),done=isCleared(i);
    c.setLineDash(done?[]:[2,10]);c.strokeStyle=done?'#c0501a':'rgba(120,80,40,0.55)';c.lineWidth=done?6:5;
    c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2,Math.min(a.y,b.y)-30,b.x,b.y);c.stroke();
  }
  c.setLineDash([]);
  // ステージ
  STAGES.forEach((s,i)=>{
    const m=mapNode(i),open=isOpen(i),done=isCleared(i),on=i===G.msel,a=s.area||1,[bg,line]=MAP_AREA_COL[a]||['#eee','#999'];
    if(on){const k=Math.sin(G.t*0.15)*3;ell(c,m.x,m.y,m.r+9+k,m.r+9+k,'rgba(255,255,255,0.45)','#fff',3);}
    ell(c,m.x,m.y,m.r,m.r,open?'#fffaf0':'#c8c0b8',done?'#e0a020':open?line:'#8a8078',done?5:3);
    if(open)txt(stageLabel(i),m.x,m.y+(s.boss?4:1),18,'#5a2a0c',null);
    else drawLock(c,m.x,m.y);
    if(s.boss&&open)txt('★',m.x,m.y-13,13,'#ff6a5a',null);
    if(done){ // はた
      c.fillStyle='#8a5a2a';c.fillRect(m.x+20,m.y-46,3,26);
      c.beginPath();c.moveTo(m.x+23,m.y-46);c.lineTo(m.x+40,m.y-40);c.lineTo(m.x+23,m.y-34);c.closePath();c.fillStyle='#ff6a5a';c.fill();
    }
    // なかま
    const fr=s.friends||[];
    fr.forEach((k,n)=>{
      const fx=m.x+(n-(fr.length-1)/2)*34,fy=m.y+m.r+34;
      if(G.rescued.has(friendId(i,n))){c.save();c.translate(fx,fy);c.scale(0.62,0.62);drawFriend(c,k,{face:1,happy:true});c.restore();}
      else{drawFriendSil(c,k,fx,fy,0.62);txt('?',fx,fy-12,15,'#fff','#5a2a0c');}
    });
  });
  // えらんでいる ステージの うえで まるパンが はねる
  const m=mapNode(G.msel),b=Math.abs(Math.sin(G.t*0.12));
  c.save();c.translate(m.x,m.y-m.r-4-b*14);c.scale(0.95,0.95*(b<0.15?0.85:1));drawBread(c,'plain',{face:1,happy:b>0.5});c.restore();
  // せつめい
  const s=STAGES[G.msel],fr=s.friends||[],left=fr.filter((k,n)=>!G.rescued.has(friendId(G.msel,n))).length;
  rr(c,W/2-300,422,600,64,16);c.fillStyle='rgba(255,250,235,0.94)';c.fill();c.lineWidth=3;c.strokeStyle='#d0a060';c.stroke();
  txt(T('stageNoName',{n:stageLabel(G.msel),name:L(s.name)}),W/2,442,20,'#7a3a10',null,undefined,undefined,560);
  if(fr.length)txt(left?T('mapSomeLeft',{n:left}):T('mapAllSaved'),W/2,468,15,left?'#c0501a':'#3a8a2a',null,undefined,undefined,560);
  txt(T('mapHelp'),W/2,514,15,'#fff','#5a2a0c',undefined,undefined,W-40);
  drawParticles();
}
function drawLock(c,x,y){
  c.strokeStyle='#5a524a';c.lineWidth=3;c.beginPath();c.arc(x,y-4,7,Math.PI,0);c.stroke();
  rr(c,x-10,y-4,20,15,3);c.fillStyle='#8a8078';c.fill();c.lineWidth=2;c.stroke();
  ell(c,x,y+3,2,2,'#3a342e');
}
// エリアの ちいさな しるし（パン・なみ・やま）
function drawMapMotif(c,a,x,y){
  c.save();c.globalAlpha=0.5;
  if(a===1){c.translate(x,y+8);c.scale(0.7,0.7);drawBread(c,'plain',{face:1,happy:true});}
  else if(a===2){c.strokeStyle='#5aa8d8';c.lineWidth=3;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(x-30+k*4,y+k*6);c.quadraticCurveTo(x-15+k*4,y-8+k*6,x+k*4,y+k*6);c.quadraticCurveTo(x+15+k*4,y+8+k*6,x+30+k*4,y+k*6);c.stroke();}}
  else{c.fillStyle='#9a8a76';c.beginPath();c.moveTo(x-34,y+8);c.lineTo(x-10,y-16);c.lineTo(x+2,y-4);c.lineTo(x+14,y-14);c.lineTo(x+34,y+8);c.closePath();c.fill();}
  c.restore();
}
