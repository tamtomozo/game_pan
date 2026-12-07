'use strict';
// セーブ：クリアした ステージ・たすけた なかま・ハイスコアを ブラウザに おぼえる
// =====================================================================
//  ・クリアしたとき と なかまを たすけたとき に すぐ かきこむ
//  ・ステージは '1-2' のような ラベル、なかまは '1-2:0'（ステージの なんばんめ）で おぼえる
//    （ステージを あいだに ふやしても ずれにくいように ばんごう ではなく ラベルで）
//  ・ステージは じゅんばんに ひらく：1-1 と、クリアした ステージの つぎ まで あそべる
//  ・ためた こむぎ（wheat）・かぶっている ぼうし（hat）・こうぼうで みた ぼうしの かず（hatSeen）：js/bakery.js
//  ・ハイスコア：ステージごとの いちばん いい てん（best）と、1-1 から とおしで あそんだ ときの いちばん いい てん（bestRun）
//  ・デバッグメニュー（タイトルで T）で R を おすと けせる
// =====================================================================
const SAVE_KEY='pan2-save';
const SAVE={cleared:new Set(),best:{},bestRun:0,wheat:0,hat:null,hatSeen:0}; // wheat・hat・hatSeen：js/bakery.js
function loadSave(){
  try{
    const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
    if(d&&d.v===1){
      (d.cleared||[]).forEach(l=>SAVE.cleared.add(l));(d.rescued||[]).forEach(id=>G.rescued.add(id));
      if(d.best&&typeof d.best==='object')for(const l in d.best)if(d.best[l]>0)SAVE.best[l]=d.best[l]|0;
      SAVE.bestRun=d.bestRun|0;SAVE.wheat=d.wheat|0;SAVE.hat=typeof d.hat==='string'?d.hat:null;SAVE.hatSeen=d.hatSeen|0;
    }
  }catch(_){}
}
function writeSave(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({v:1,cleared:[...SAVE.cleared],rescued:[...G.rescued],best:SAVE.best,bestRun:SAVE.bestRun,wheat:SAVE.wheat,hat:SAVE.hat,hatSeen:SAVE.hatSeen}));}catch(_){}
}
function eraseSave(){
  SAVE.cleared.clear();G.rescued.clear();SAVE.best={};SAVE.bestRun=0;SAVE.wheat=0;SAVE.hat=null;SAVE.hatSeen=0;markMapSeen();
  try{localStorage.removeItem(SAVE_KEY);}catch(_){}
}
function hasSave(){return SAVE.cleared.size>0||G.rescued.size>0;}
function isCleared(i){return SAVE.cleared.has(stageLabel(i));}
function isOpen(i){return i===0||isCleared(i)||isCleared(i-1);}
function markCleared(i){SAVE.cleared.add(stageLabel(i));writeSave();}
// ハイスコア
function bestOf(i){return SAVE.best[stageLabel(i)]||0;}
function bestTotal(){let n=0;for(const l in SAVE.best)n+=SAVE.best[l];return n;}
// ステージを クリアしたとき：その ステージで かせいだ てんを くらべる（prevBest：まえの ベスト、newBest：こうしん した）
function recordScore(i){
  const l=stageLabel(i),sc=G.score-G.stageScore,old=SAVE.best[l]||0;
  G.clearScore=sc;G.prevBest=old;G.newBest=sc>old;
  if(G.newBest)SAVE.best[l]=sc;
  writeSave();
}
// 1-1 から とおしで さいごまで あそんだか（エンディングで ぜんたいの スコアを くらべる）
function isFullRun(){return G.runFrom===0&&G.stage===STAGES.length-1;}
function recordRun(){
  G.prevRun=SAVE.bestRun;G.newRun=isFullRun()&&G.score>SAVE.bestRun;
  if(G.newRun){SAVE.bestRun=G.score;writeSave();}
}
function allRescued(){return allFriends().every(f=>G.rescued.has(f.id));}
function isComplete(){return STAGES.every((_,i)=>isCleared(i))&&allRescued();} // ぜんぶ クリアして なかまも ぜんいん
// ちずで さいごに みせた もの（つぎに ちずを ひらいたとき、あたらしく ふえた はた・なかまを ぴょこっと だす。js/map.js）
const MAP_SEEN={cleared:new Set(),rescued:new Set()};
function markMapSeen(){MAP_SEEN.cleared=new Set(SAVE.cleared);MAP_SEEN.rescued=new Set(G.rescued);}
loadSave();markMapSeen();

// ---------- プレイヤーが セーブを けす（タイトルの ひだりうえの ボタン か R キー） ----------
//  ・セーブが あるときだけ ボタンを だす
//  ・おすと「ほんとうに けす？」の かくにん。さいしょは「やめる」を えらんでおく（まちがえて けさないように）
//  ・けえる もの（クリアした ステージの かず・たすけた なかま）を みせる
const ERASE_BTN={x:14,y:14,w:156,h:38};
function eraseRect(i){return{x:W/2-210+i*230,y:300,w:190,h:50};} // 0:やめる 1:けす
function openErase(){G.state='erase';G.esel=0;sfx('pause');}
function updateErase(){
  let choose=-1;
  if(P.left||P.right||PK.up||PK.down){G.esel=1-G.esel;sfx('sel');}
  if(PK.ok)choose=G.esel;
  if(P.pause)choose=0;
  if(G.click)for(let i=0;i<2;i++)if(inRect(G.click,eraseRect(i)))choose=i;
  if(choose<0)return;
  G.state='title';
  if(choose===1){eraseSave();sfx('crumble');G.erasedT=G.t;}
  else sfx('pause');
}
function drawEraseBtn(){
  const r=ERASE_BTN;
  if(!hasSave()){ // けした すぐあとは おなじ ばしょに「けしました」
    const k=G.erasedT==null?0:Math.min(1,(150-(G.t-G.erasedT))/30);
    if(G.state!=='title'||k<=0)return;
    ctx.save();ctx.globalAlpha=k;rr(ctx,r.x,r.y,r.w+30,r.h,12);ctx.fillStyle='rgba(255,236,180,0.95)';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#d08a3a';ctx.stroke();
    txt(T('saveErased'),r.x+(r.w+30)/2,r.y+r.h/2+1,16,'#7a3a10',null,undefined,undefined,r.w+14);ctx.restore();
    return;
  }
  rr(ctx,r.x,r.y,r.w,r.h,12);ctx.fillStyle='rgba(255,248,230,0.9)';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#c08a4a';ctx.stroke();
  txt(T('eraseBtn'),r.x+r.w/2,r.y+r.h/2+1,16,'#7a3a10',null,undefined,undefined,r.w-16);
}
function drawErase(){
  const c=ctx;
  c.fillStyle='rgba(30,15,5,0.55)';c.fillRect(0,0,W,H);
  rr(c,W/2-280,110,560,300,24);c.fillStyle='#fff8e4';c.fill();c.lineWidth=4;c.strokeStyle='#d0883a';c.stroke();
  txt(T('eraseAsk'),W/2,152,30,'#ff8a2a','#6a2a08',undefined,6,520);
  txt(T('eraseLose',{s:SAVE.cleared.size,f:G.rescued.size}),W/2,194,17,'#8a4a20',null,undefined,undefined,520);
  // きえちゃう なかま（しょんぼり）
  const fr=allFriends().filter(f=>G.rescued.has(f.id)),gap=Math.min(62,500/Math.max(1,fr.length)),sc=Math.min(1,gap/56);
  fr.forEach((f,i)=>{c.save();c.translate(W/2+(i-(fr.length-1)/2)*gap,258);c.scale(sc,sc);drawFriend(c,f.kind,{face:1,happy:false});c.restore();});
  ['eraseNo','eraseYes'].forEach((s,i)=>{
    const r=eraseRect(i),on=i===G.esel,col=i?'#ff9a8a':'#ffd36a';
    rr(c,r.x,r.y,r.w,r.h,14);c.fillStyle=on?col:'#fff';c.fill();c.lineWidth=on?3:2;c.strokeStyle=on?(i?'#b03020':'#c0501a'):'#d8b890';c.stroke();
    txt(T(s),r.x+r.w/2,r.y+r.h/2+1,20,on?'#7a2a08':'#8a5a30',null,undefined,undefined,r.w-20);
  });
  txt(T('eraseHelp'),W/2,384,14,'#a0603a',null,undefined,undefined,520);
}
