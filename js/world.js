'use strict';
// ゲームの じょうたい・ステージの よみこみ・ぶつり・パーティクル
// =====================================================================
//  ゲーム状態
// =====================================================================
const G={state:'title',stage:0,score:0,grains:0,t:0,freeze:0,shake:0,flash:0,banner:null,cp:null,stageGrains:0,carryForm:'plain',maxHp:5,paused:false,psel:0,click:null,clearT:0,endT:0,theme:'kitchen',rescued:new Set()}; // rescued：たすけた なかま（js/friends.js）
let lv,player,enemies=[],items=[],projs=[],parts=[],boss=null,signs=[],checks=[],goal=null;
const cam={x:0,y:ROWS*TS-H,minX:0,maxX:0,fy:0};

function isSolid(t){return t==='#'||t==='B'||t==='~'||t==='L'||t==='C'||t==='R'||t==='D';}
function tileAt(tx,ty){if(tx<0||tx>=lv.w)return'#';if(ty<0||ty>=lv.rows)return'.';return lv.t[ty][tx];}
function tileAtP(x,y){return tileAt(Math.floor(x/TS),Math.floor(y/TS));}

// n：ステージの たかさ（ふつうは ROWS。たてに ながい ステージは rows:30 のように かく）
function buildRows(chunks,n){
  const rows=Array(n).fill('');
  for(const s of chunks){
    const ch=s.split('\n').map(l=>l.trim()).filter(l=>l.length);
    const w=Math.max(...ch.map(r=>r.length)),pad=n-ch.length;
    for(let r=0;r<n;r++)rows[r]+=(r<pad?'':ch[r-pad]).padEnd(w,'.');
  }
  return rows;
}
function setBanner(text,sub,t,form){G.banner={text,sub,t,max:t,form};}

function loadStage(i,cp){
  const S=STAGES[i];G.stage=i;G.theme=S.theme;
  const rows=buildRows(S.chunks,S.rows||ROWS);
  lv={w:rows[0].length,rows:rows.length,t:rows.map(r=>r.split('')),wob:{},arenaX:null,arenaCol:null,arenaRow:null,locked:false,water:!!S.water,ph:PHYS[S.water?'water':'land'],dark:!!S.dark,darkK:1,vents:[],
    // しかけ（js/gimmicks.js）：チョコの あつさ・じゅんばんに とける／ひらく マス・フック・スイッチ・ヒントの まち
    heat:{},heatT:{},melt:[],hooks:[],switches:[],blockT:-99,hintT:-999,textT:-99};
  enemies=[];items=[];projs=[];parts=[];signs=[];checks=[];goal=null;boss=null;
  let start=null,si=0,fi=0;
  for(let x=0;x<lv.w;x++)for(let y=0;y<lv.rows;y++){
    const c=lv.t[y][x];let clear=true;
    if(c==='P')start={x,y};
    else if(ECHAR[c]){const D=ENEMY[ECHAR[c]];spawnEnemy(ECHAR[c],x*TS+(TS-D.w)/2,(y+1)*TS-D.h);}
    else if(c==='*')items.push({type:'grain',x:x*TS+8,y:y*TS+8,w:16,h:16,t:x*7});
    else if(c==='H')items.push({type:'heart',x:x*TS+5,y:y*TS+5,w:22,h:22,t:0});
    else if(c==='O')items.push({type:'air',x:x*TS+6,y:y*TS+6,w:20,h:20,t:x*5});
    else if(c==='F'){const id=friendId(i,fi),kind=(S.friends||[])[fi++]||'croissant';if(!G.rescued.has(id))items.push({type:'friend',kind,id,x:x*TS-4,y:(y+1)*TS-40,w:40,h:40,t:0});}
    else if(c==='J')lv.hooks.push({x:x*TS+16,y:y*TS+16,wob:0});
    else if(c==='T')lv.switches.push({x:x*TS+16,y:y*TS+16,on:false,t:0});
    else if(c==='o')lv.vents.push({x:x*TS+16,y:(y+1)*TS,t:(x*37)%150});
    else if(c==='S')signs.push({x:x*TS+16,y:(y+1)*TS,text:S.signs[si++]||''});
    else if(c==='K')checks.push({x:x*TS+16,y:(y+1)*TS,on:false});
    else if(c==='G')goal={x:x*TS+16,y:(y+1)*TS};
    else if(c==='|'){lv.arenaX=x*TS;lv.arenaCol=x;lv.arenaRow=y;}
    else if(c==='X')boss=makeBoss(S.boss,x,y);
    else clear=false;
    if(clear)lv.t[y][x]=(c==='*'&&x>0&&'<>^'.includes(lv.t[y][x-1]))?lv.t[y][x-1]:'.'; // ながれの なかの こむぎ
  }
  let sx=start.x*TS+4,sy=(start.y+1)*TS-26;
  if(cp){sx=cp.x-12;sy=cp.y-26;for(const k of checks)if(k.x===cp.x)k.on=true;}
  player={x:sx,y:sy,w:24,h:26,vx:0,vy:0,face:1,onGround:false,form:G.carryForm,hp:G.maxHp,inv:0,s:1,sv:0,jumps:2,coyote:0,jbuf:0,dropT:0,
    roll:0,rollCd:0,big:1,rot:0,whip:0,whipHit:new Set(),fireT:0,inhaling:false,blinkT:120,walkT:0,dead:false,deathT:0,springT:0,
    hurtT:0,needRelease:false,lastSafe:{x:sx,y:sy},t:0,air:AIR_MAX};
  // もちこした パンの かたちは この1かいだけ（やられたり やりなおしたりすると まるパン）
  const carried=player.form!=='plain';
  if(carried)player.needRelease=true; // X を おしたまま はじまっても すぐ こうげき しない
  G.carryForm='plain';
  cam.minX=0;cam.maxX=lv.w*TS-W;cam.x=clamp(player.x-W/2+80,cam.minX,cam.maxX);
  cam.fy=camFocusY(player);cam.y=camTargetY();
  if(carried)popText(Math.max(player.x+player.w/2,cam.x+110),player.y-30,T('stillForm',{name:L(FORMS[player.form].name)}),'#fff6b0');
  G.state='play';G.freeze=0;G.paused=false;G.flash=0;
  if(cp)setBanner(T('tryAgain'),'',70);
  else if(i>0&&(STAGES[i-1].area||1)!==(S.area||1))setBanner(T('areaNo',{n:S.area||1,name:L(AREA_NAMES[S.area||1])}),T('stageNoName',{n:stageLabel(i),name:L(S.name)}),200);
  else setBanner(T('stageNo',{n:stageLabel(i)}),L(S.name),160);
  playBGM(S.bgm);
}
function spawnEnemy(type,x,y){
  const D=ENEMY[type];
  const e={type,x,y,w:D.w,h:D.h,vx:0,vy:0,hp:D.hp,dir:-1,t:(Math.random()*60)|0,hit:0,shake:0,active:false,dead:false,suckT:0,thrown:0,rot:0,onGround:false,wind:0,windMax:1,act:'',dash:0,dashSp:0,cool:0,sqx:1,sqy:1,lean:0};
  e.pf=0;
  e.baseY=y;e.homeX=x; // ふわふわ うごく てきの きじゅん
  enemies.push(e);return e;
}
// あたらしい ステージに はいる（はいった ときの こむぎの かずを おぼえておく）
// stageScore：はいった ときの スコア。keepScore：やられても のこす ぶん（なかまを たすけた 点。なかまは もう でてこないので）
function enterStage(i){G.cp=null;G.stageGrains=G.grains;G.stageScore=G.score;G.keepScore=0;G.doneAtEntry=isComplete();loadStage(i);} // doneAtEntry：はいる まえから ぜんぶ クリア
// やられた / やりなおす ときは、こむぎも スコアも はいった ときに もどす（ひろいなおし・たおしなおしで ふやせないように）
function resetStageScore(){G.grains=G.stageGrains;G.score=G.stageScore+G.keepScore;}
// ステージの さいしょから やりなおす（こむぎは はいった ときの かずに もどす）
function restartStage(){G.cp=null;resetStageScore();loadStage(G.stage);}
function startGame(i=0){G.score=0;G.grains=0;G.carryForm='plain';G.runFrom=i;enterStage(i);} // たすけた なかまは セーブに のこる（js/save.js）

// ---------- 物理 ----------
function moveBody(b){
  b.hitWall=0;
  const dx=b.vx+(b.curX||0); // curX：ながれで おされる ぶん
  b.x+=dx;
  let x0=Math.floor(b.x/TS),x1=Math.floor((b.x+b.w-0.01)/TS),y0=Math.floor(b.y/TS),y1=Math.floor((b.y+b.h-0.01)/TS);
  if(dx>0){for(let ty=y0;ty<=y1;ty++)if(isSolid(tileAt(x1,ty))){b.x=x1*TS-b.w;b.vx=0;b.hitWall=1;break;}}
  else if(dx<0){for(let ty=y0;ty<=y1;ty++)if(isSolid(tileAt(x0,ty))){b.x=(x0+1)*TS;b.vx=0;b.hitWall=-1;break;}}
  const prevBottom=b.y+b.h;
  b.y+=b.vy;
  x0=Math.floor(b.x/TS);x1=Math.floor((b.x+b.w-0.01)/TS);y0=Math.floor(b.y/TS);y1=Math.floor((b.y+b.h-0.01)/TS);
  b.onGround=false;b.onDough=false;b.onOneWay=false;
  if(b.vy>0){
    let land=false,solid=false,dough=false;
    for(let tx=x0;tx<=x1;tx++){
      const t=tileAt(tx,y1);
      if(isSolid(t)){land=true;solid=true;if(t==='~')dough=true;}
      else if(t==='='&&!b.dropT&&prevBottom<=y1*TS+1)land=true;
    }
    if(land){b.y=y1*TS-b.h;b.vy=0;b.onGround=true;b.onDough=dough;b.onOneWay=!solid;}
  }else if(b.vy<0){
    for(let tx=x0;tx<=x1;tx++)if(isSolid(tileAt(tx,y0))){b.y=(y0+1)*TS;b.vy=0;break;}
  }
}
// kind：どの こうげきか。チョコの かべ C は 'fire'、ゴツゴツいわ R は 'roll' だけが きく（js/gimmicks.js）
function breakAt(x,y,r,kind){
  let hit=false;
  const x0=Math.floor((x-r)/TS),x1=Math.floor((x+r)/TS),y0=Math.floor((y-r)/TS),y1=Math.floor((y+r)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(ty<0||ty>=lv.rows||tx<0||tx>=lv.w)continue;
    if(lv.t[ty][tx]==='B'){
      lv.t[ty][tx]='.';hit=true;
      burst(tx*TS+16,ty*TS+16,['#f0d29a','#c99a5a','#fff0c8'],10,4);sfx('brk');G.shake=Math.max(G.shake,3);
    }else if(lv.t[ty][tx]==='C'){
      if(kind==='fire')heatChoco(tx,ty);else tileBlock(tx,ty);
    }else if(lv.t[ty][tx]==='R'){
      if(kind==='roll'){breakRock(tx,ty);hit=true;}else tileBlock(tx,ty);
    }else if(lv.t[ty][tx]==='D'&&kind!=='boomer'){ // ブーメランは とびらを すりぬける
      tileBlock(tx,ty);
    }
  }
  return hit;
}
// (x0,y0) から (x1,y1) まで かべが ない？（すいこみが かべごしに とどかないように）
function lineClear(x0,y0,x1,y1){
  const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/10);
  for(let i=1;i<n;i++){const t=i/n;if(isSolid(tileAtP(lerp(x0,x1,t),lerp(y0,y1,t))))return false;}
  return true;
}
function groundAhead(e,dist){
  const fx=e.dir>0?e.x+e.w+dist:e.x-dist;const t=tileAt(Math.floor(fx/TS),Math.floor((e.y+e.h+2)/TS));
  return isSolid(t)||t==='=';
}

// ---------- パーティクル ----------
function addP(o){const q=Object.assign({type:'dot',x:0,y:0,vx:0,vy:0,life:30,size:3,color:'#fff',g:0,drag:1},o);q.max=q.life;parts.push(q);return q;}
function burst(x,y,cols,n=12,sp=4){for(let i=0;i<n;i++){const a=rand(0,6.283),s=rand(sp*0.3,sp);addP({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:(rand(18,34))|0,size:rand(2,4.5),color:cols[i%cols.length],g:0.15,drag:0.96});}}
function sparkle(x,y,n=6,col='#fff8c0'){for(let i=0;i<n;i++){const a=rand(0,6.283),s=rand(1,3.5);addP({type:'star',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:(rand(20,36))|0,size:rand(4,8),color:col,drag:0.93});}}
function ring(x,y,color,size=30){addP({type:'ring',x,y,life:18,size,color});}
function dust(x,y,n=5,dir=0){for(let i=0;i<n;i++)addP({type:'smoke',x:x+rand(-8,8),y:y-rand(0,4),vx:rand(-1.2,1.2)+dir,vy:rand(-1,-0.2),life:(rand(16,26))|0,size:rand(4,7),color:'rgba(255,245,225,0.8)',drag:0.94});}
function bubbles(x,y,n=4,sp=1){for(let i=0;i<n;i++)addP({type:'bub',x:x+rand(-6,6),y:y+rand(-4,4),vx:rand(-0.6,0.6)*sp,vy:rand(-1.6,-0.6)*sp,life:(rand(30,55))|0,size:rand(2,4.5),color:'rgba(235,250,255,0.85)',g:-0.02,drag:0.97});}
function popText(x,y,s,color='#fff'){addP({type:'text',x,y,vy:-1.3,life:50,text:s,color,drag:0.97});}
function addScore(n,x,y){G.score+=n;if(x!=null)popText(x,y,'+'+n,'#fff6b0');}
