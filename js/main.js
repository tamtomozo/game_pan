'use strict';
// メインループ（さいごに よみこむ）
// =====================================================================
//  メインループ（update）
// =====================================================================
// ---------- 一時停止 ----------
const PAUSE_BTN={x:W/2-56,y:10,w:112,h:36};
function pauseItems(){return['pauseResume','pauseRestart',hasSave()?'pauseMap':'pauseTitle'];} // T() の キー。セーブが あれば ちずへ もどる
const LANG_BTN={x:W-170,y:14,w:156,h:38}; // タイトルの ことば きりかえ
function inRect(pt,r){return pt.x>=r.x&&pt.x<=r.x+r.w&&pt.y>=r.y&&pt.y<=r.y+r.h;}
function menuRect(i){return{x:W/2-170,y:H/2-46+i*62,w:340,h:50};}
function updatePauseMenu(){
  const n=pauseItems().length;let choose=-1;
  if(PK.up){G.psel=(G.psel+n-1)%n;sfx('sel');}
  if(PK.down){G.psel=(G.psel+1)%n;sfx('sel');}
  if(PK.ok)choose=G.psel;
  if(G.click)for(let i=0;i<n;i++)if(inRect(G.click,menuRect(i)))choose=i;
  if(choose<0)return;
  G.paused=false;sfx('pause');
  if(choose===1)restartStage();
  else if(choose===2){if(hasSave())openMap(G.stage);else G.state='title';playBGM('title');}
}
// ---------- デバッグメニュー（タイトルで T キー。がめんには ださない）：すきな ステージから はじめる ----------
function debugRect(i){const per=9,col=Math.floor(i/per),cols=Math.ceil(STAGES.length/per);return{x:W/2-cols*215+col*430+10,y:96+(i%per)*42,w:410,h:36};}
function openDebugMenu(){
  G.state='debug';sfx('pause');
  if(G.dsel==null){const top=Math.max(...STAGES.map(s=>s.area||1));G.dsel=STAGES.findIndex(s=>(s.area||1)===top);} // さいしょは いちばん あたらしい エリア
}
function updateDebugMenu(){
  const n=STAGES.length;let choose=-1;
  if(PK.up){G.dsel=(G.dsel+n-1)%n;sfx('sel');}
  if(PK.down){G.dsel=(G.dsel+1)%n;sfx('sel');}
  if(PK.ok)choose=G.dsel;
  if(G.click)for(let i=0;i<n;i++)if(inRect(G.click,debugRect(i)))choose=i;
  if(P.debug||P.pause){G.state='title';sfx('pause');return;}
  if(P.erase){eraseSave();sfx('crumble');G.erasedT=G.t;return;} // R：セーブを けす
  if(choose>=0){G.dsel=choose;audioInit();startGame(choose);}
}
function update(){
  G.t++;
  if(P.mute){muted=!muted;}
  if(G.state==='title'){
    if(G.t%2===0)updateParticles();
    if(P.debug){openDebugMenu();return;}
    if(P.lang||(G.click&&inRect(G.click,LANG_BTN))){toggleLang();sfx('sel');return;}
    if(hasSave()&&(P.erase||(G.click&&inRect(G.click,ERASE_BTN)))){openErase();return;} // セーブを けす（js/save.js）
    if(P.start||P.jump){audioInit();if(hasSave())openMap();else startGame();} // セーブが あれば ちずへ（js/map.js）
    return;
  }
  if(G.state==='erase'){updateErase();return;}
  if(G.state==='debug'){updateDebugMenu();return;}
  if(G.state==='map'){updateMap();updateParticles();return;}
  if(G.state==='shop'){updateShop();updateParticles();return;} // パンこうぼう（js/bakery.js）
  if(G.state==='ending'){G.endT++;updateParticles();
    const every=G.endAll?10:30; // ぜんいん たすけた ときは きらきら おおめ
    if(G.endT%every===0)sparkle(rand(100,W-100),rand(80,300),6,['#ffe27a','#ffb0c0','#b0e0ff'][G.endT/every%3|0]);
    if(G.endT>90&&(P.start||P.jump))openMap();return;} // エンディングの あとは ちずへ（まだの なかまを さがせる）
  if(G.state==='play'){
    const btn=G.click&&inRect(G.click,PAUSE_BTN);
    if(P.pause||btn){G.paused=!G.paused;G.psel=0;sfx('pause');if(btn)G.click=null;}
    else if(G.paused)updatePauseMenu();
  }
  if(G.paused)return;
  if(G.banner&&--G.banner.t<=0)G.banner=null;
  G.shake=G.shake>0.5?G.shake*0.85:0;
  if(G.flash>0)G.flash=Math.max(0,G.flash-0.06);
  if(G.freeze>0){G.freeze--;springPlayer();updateParticles();return;}
  if(G.state==='clear'){updateClear();updateParticles();updateCamera();return;}
  updatePlayer();
  if(G.state!=='play')return;
  updateEnemies();updateBoss();updateProjs();updateItems();updateObjs();updateGimmicks();updateParticles();updateCamera();
}

// ---------- draw ----------
function draw(){
  ctx.setTransform(SK,0,0,SK,0,0);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  if(G.state==='title'){drawTitle();return;}
  if(G.state==='erase'){drawTitle();drawErase();return;}
  if(G.state==='debug'){drawDebugMenu();return;}
  if(G.state==='map'){drawMap();return;}
  if(G.state==='shop'){drawShop();return;}
  if(G.state==='ending'){drawEnding();return;}
  const shx=G.shake?rand(-G.shake,G.shake):0,shy=G.shake?rand(-G.shake,G.shake):0;
  drawBG(G.theme,cam.x,cam.y);
  ctx.save();ctx.translate(-Math.round(cam.x)+shx,-Math.round(cam.y)+shy);
  drawTiles();drawVents();drawHooks();drawSwitches();drawSigns();drawItems();
  const under=player.dead&&player.crushed; // つぶされた パンは いわの したに
  if(under)drawPlayer();
  for(const e of enemies)drawEnemy(e);
  drawBoss();drawProjs();if(!under)drawPlayer();if(G.state==='clear')drawClearFriends();drawParticles();
  ctx.restore();
  if(lv.dark)drawDarkness(shx,shy);
  if(G.flash>0){ctx.fillStyle=`rgba(255,250,220,${G.flash*0.6})`;ctx.fillRect(0,0,W,H);}
  drawHUD();drawBanner();
  if(player.dead){
    if(lv.water)txt(T('deadWater'),W/2,H/2,48,'#eaf6ff','#0a3a6a',undefined,8);
    else if(player.crushed)txt(T('deadCrush'),W/2,H/2,48,'#fff','#3a342e',undefined,8);
    else txt(T('deadBurn'),W/2,H/2,48,'#fff','#3a1a0a',undefined,8);
  }
  if(G.state==='clear'){
    const k=Math.min(1,G.clearT/20);
    ctx.save();ctx.translate(W/2,H/2-40);ctx.scale(easeOutBack(k),easeOutBack(k));
    txt(T('stageClear'),0,0,60,'#ffd36a','#7a3a10',undefined,10);ctx.restore();
    if(G.clearT>40)txt(T('bonus',{n:G.clearBonus}),W/2,H/2+30,26,'#fff','#7a3a10');
    if(G.clearT>70)drawClearScore(H/2+66);
    if(G.clearT>85)drawClearWheat(H/2+98);
    const nx=STAGES[G.stage+1],go=clearNext();
    if(G.clearT>90&&go==='next'&&(nx.area||1)!==(STAGES[G.stage].area||1))txt(T('nextArea',{name:L(AREA_NAMES[nx.area||1])}),W/2,H/2+192,26,'#bff0ff','#0a3a6a');
    if(G.clearT>150&&Math.floor(G.t/25)%2===0)txt(T(go==='map'?'pressToMap':'pressNext'),W/2,H/2+156,20,'#fff','#c0501a');
  }
  if(G.state==='play')drawPauseBtn();
  if(G.paused)drawPauseMenu();
}

// ---------- loop ----------
let last=performance.now(),acc=0;const STEP=1000/60;
function frame(now){
  acc+=Math.min(100,now-last);last=now;let n=0;
  while(acc>=STEP){update();for(const k in P)P[k]=false;for(const k in PK)PK[k]=false;G.click=null;acc-=STEP;if(++n>5){acc=0;break;}}
  draw();requestAnimationFrame(frame);
}
playBGM('title');
requestAnimationFrame(frame);
