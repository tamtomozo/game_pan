'use strict';
// ちず：つづきから あそぶ ステージを えらぶ（タイトルで スタート。セーブが ある ときだけ）
// =====================================================================
//  ・エリアごとに いろの ちがう ふだに ステージを ならべ、みちで つなぐ
//  ・クリアした ステージには はた、まだ いけない ステージには かぎ
//  ・ステージの したに なかま（たすけた こは いろつき、まだの こは「？」の かげ）
//  ・←→（↑↓）で えらぶ、Z / エンター で スタート、タップで すぐ スタート、P / エスケープ で タイトルへ
//  ・まえに ちずを みてから ふえた はた・なかまは、ちずを ひらくと じゅんばんに ぴょこっと でてくる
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
function friendLeft(i){return(STAGES[i].friends||[]).filter((k,n)=>!G.rescued.has(friendId(i,n))).length;}
function mapFriendPos(i,n){const m=mapNode(i),len=(STAGES[i].friends||[]).length;return{x:m.x+(n-(len-1)/2)*34,y:m.y+m.r+34};}
// sel：さいしょに えらんでおく ステージ（なければ まだ クリアしていない ステージ → なかまが のこっている ステージ）
function openMap(sel){
  G.state='map';sfx('pause');
  let s=sel!=null?sel:STAGES.findIndex((_,i)=>isOpen(i)&&!isCleared(i));
  if(s<0)s=STAGES.findIndex((_,i)=>friendLeft(i)>0);
  if(s<0)s=STAGES.length-1;
  G.msel=s;
  // あたらしく ふえた もの
  G.mapNew=[];G.mapT=0;
  STAGES.forEach((st,i)=>{
    if(isCleared(i)&&!MAP_SEEN.cleared.has(stageLabel(i)))G.mapNew.push({type:'flag',i});
    (st.friends||[]).forEach((k,n)=>{const id=friendId(i,n);if(G.rescued.has(id)&&!MAP_SEEN.rescued.has(id))G.mapNew.push({type:'friend',i,n});});
  });
  G.mapNew.forEach((e,j)=>e.at=24+j*16);
  markMapSeen();
}
// ふえた ものの でかた（0：まだ でていない → 1：でた。ふえていない ものは 1）
function mapPop(type,i,n){
  const e=(G.mapNew||[]).find(e=>e.type===type&&e.i===i&&(n==null||e.n===n));
  return e?Math.max(0,Math.min(1,(G.mapT-e.at)/14)):1;
}
function updateMapPops(){
  G.mapT++;
  for(const e of G.mapNew||[])if(G.mapT===e.at){
    const m=mapNode(e.i),p=e.type==='flag'?{x:m.x+30,y:m.y-40}:mapFriendPos(e.i,e.n);
    sparkle(p.x,p.y,e.type==='flag'?6:10,e.type==='flag'?'#ffd36a':'#fff8c0');sfx(e.type==='flag'?'switch':'pop');
  }
}
const SHOP_BTN={x:16,y:22,w:210,h:40}; // パンこうぼう（js/bakery.js）
function updateMap(){
  updateMapPops();
  if(P.spit||(G.click&&inRect(G.click,SHOP_BTN))){openShop();return;}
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
  const all=allFriends(),got=all.filter(f=>G.rescued.has(f.id)).length,full=got===all.length;
  rr(c,W-196,22,180,40,14);c.fillStyle=full?'#ffe27a':'rgba(255,248,230,0.92)';c.fill();c.lineWidth=2.5;c.strokeStyle=full?'#d08a1a':'#c08a4a';c.stroke();
  txt(T(full?'mapFriendsAll':'mapFriends',{n:got,m:all.length}),W-106,43,17,'#7a3a10',null,undefined,undefined,160);
  // パンこうぼう（ひだりうえ）と ためた こむぎ。ハイスコアの ごうけいは なかまの した
  const sb=SHOP_BTN,nw=hasNewHat();
  rr(c,sb.x,sb.y,sb.w,sb.h,14);c.fillStyle=nw?'#ffe9a8':'rgba(255,248,230,0.92)';c.fill();c.lineWidth=2.5;c.strokeStyle=nw?'#e0a020':'#c08a4a';c.stroke();
  c.save();c.translate(sb.x+24,sb.y+33);c.scale(0.62,0.62);drawBread(c,'plain',{face:1,happy:true,hat:wornHat()||'chef'});c.restore();
  txt(T('shopBtn'),sb.x+sb.w/2+14,sb.y+21,16,'#7a3a10',null,undefined,undefined,sb.w-56);
  if(nw){const s=1+Math.sin(G.t*0.15)*0.08;c.save();c.translate(sb.x+sb.w-6,sb.y+2);c.scale(s,s);rr(c,-22,-10,44,20,10);c.fillStyle='#ff6a5a';c.fill();txt(T('shopNew'),0,1,12,'#fff',null);c.restore();}
  if(SAVE.wheat>0){drawGrain(sb.x+16,sb.y+sb.h+14,0.8);txt(T('mapWheat',{n:SAVE.wheat}),sb.x+28,sb.y+sb.h+14,14,'#fff','#5a2a0c','left',undefined,180);}
  const tot=bestTotal();
  if(tot>0)txt(T('mapBestTotal',{n:tot}),W-106,76,14,'#fff','#5a2a0c',undefined,undefined,180);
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
    const a=mapNode(i),b=mapNode(i+1),done=isCleared(i)&&mapPop('flag',i)>0;
    c.setLineDash(done?[]:[2,10]);c.strokeStyle=done?'#c0501a':'rgba(120,80,40,0.55)';c.lineWidth=done?6:5;
    c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2,Math.min(a.y,b.y)-30,b.x,b.y);c.stroke();
  }
  c.setLineDash([]);
  // ステージ
  STAGES.forEach((s,i)=>{
    const fk=mapPop('flag',i),m=mapNode(i),open=isOpen(i),done=isCleared(i)&&fk>0,on=i===G.msel,a=s.area||1,[bg,line]=MAP_AREA_COL[a]||['#eee','#999'];
    if(on){const k=Math.sin(G.t*0.15)*3;ell(c,m.x,m.y,m.r+9+k,m.r+9+k,'rgba(255,255,255,0.45)','#fff',3);}
    ell(c,m.x,m.y,m.r,m.r,open?'#fffaf0':'#c8c0b8',done?'#e0a020':open?line:'#8a8078',done?5:3);
    if(open)txt(stageLabel(i),m.x,m.y+(s.boss?4:1),18,'#5a2a0c',null);
    else drawLock(c,m.x,m.y);
    if(s.boss&&open)txt('★',m.x,m.y-13,13,'#ff6a5a',null);
    if(done){ // はた（あたらしい はたは ぴょこっと）
      const k=easeOutBack(fk);c.save();c.translate(m.x+21,m.y-20);c.scale(k,k);
      c.fillStyle='#8a5a2a';c.fillRect(-1,-26,3,26);
      c.beginPath();c.moveTo(2,-26);c.lineTo(19,-20);c.lineTo(2,-14);c.closePath();c.fillStyle='#ff6a5a';c.fill();c.restore();
    }
    // なかま
    const fr=s.friends||[];
    fr.forEach((k,n)=>{
      const{x:fx,y:fy}=mapFriendPos(i,n),pk=mapPop('friend',i,n);
      if(G.rescued.has(friendId(i,n))&&pk>0){const sc=0.62*easeOutBack(pk),hop=Math.sin(pk*Math.PI)*14;c.save();c.translate(fx,fy-hop);c.scale(sc,sc);drawFriend(c,k,{face:1,happy:true});c.restore();}
      else{drawFriendSil(c,k,fx,fy,0.62);txt('?',fx,fy-12,15,'#fff','#5a2a0c');}
    });
  });
  // えらんでいる ステージの うえで まるパンが はねる
  const m=mapNode(G.msel),b=Math.abs(Math.sin(G.t*0.12));
  c.save();c.translate(m.x,m.y-m.r-4-b*14);c.scale(0.95,0.95*(b<0.15?0.85:1));drawBread(c,'plain',{face:1,happy:b>0.5,hat:wornHat()});c.restore();
  // せつめい
  const s=STAGES[G.msel],fr=s.friends||[],left=friendLeft(G.msel);
  rr(c,W/2-300,422,600,64,16);c.fillStyle='rgba(255,250,235,0.94)';c.fill();c.lineWidth=3;c.strokeStyle='#d0a060';c.stroke();
  txt(T('stageNoName',{n:stageLabel(G.msel),name:L(s.name)}),W/2,442,20,'#7a3a10',null,undefined,undefined,560);
  // 2ぎょうめ：なかまの ようす と この ステージの ベスト
  const best=bestOf(G.msel),fx=best?W/2-80:W/2;
  if(fr.length)txt(left?T('mapSomeLeft',{n:left}):T('mapAllSaved'),fx,468,15,left?'#c0501a':'#3a8a2a',null,undefined,undefined,best?400:560);
  if(best)txt(T('bestN',{n:best}),fr.length?W/2+205:W/2,468,15,'#7a3a10',null,undefined,undefined,150);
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

// =====================================================================
//  クリアした あとの ながれ
//  ・はじめて クリアした ステージ → つぎの ステージへ（いままでどおり）
//  ・まえに クリアした ステージを もういちど → ちずへ もどる（みのがした なかまを さがしに きたとき）
//  ・さいごの ステージを はじめて クリア → エンディング → ちずへ（まだの なかまが いれば ちずで さがせる）
//  ・さいごの ひとりを たすけて「ぜんぶ クリア・なかま ぜんいん」に なった → とくべつな エンディング
// =====================================================================
function clearNext(){
  if(!G.doneAtEntry&&isComplete())return'ending';
  if(G.replay)return'map';
  return G.stage<STAGES.length-1?'next':'ending';
}
function goAfterClear(){
  const nx=clearNext();
  if(nx==='next'){
    const i=G.stage+1;
    G.carryForm=(STAGES[i].area||1)===(STAGES[G.stage].area||1)?player.form:'plain'; // おなじ エリアなら パンの かたちを もちこす
    enterStage(i);
  }
  else if(nx==='map'){openMap(G.stage);playBGM('title');}
  else openEnding(isComplete());
}
function openEnding(all){G.state='ending';G.endT=0;G.endAll=all;recordRun();playBGM('title');}
