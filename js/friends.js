'use strict';
// なかま：こげこげ大王に さらわれた パンの なかま
// =====================================================================
//  ・ステージに F と かいて、friends:['croissant',...] に だれが いるかを じゅんばんに かく（signs と おなじ）
//  ・こげこげの おりに とじこめられている。さわると たすけられて「ゴールで まってるね！」と とんでいく
//  ・やられても たすけた なかまは そのまま（G.rescued に '1-2:0' のように おぼえ、ブラウザにも セーブする）
//  ・クリアのとき とびだしてきて いっしょに よろこぶ。エンディングに ぜんいん ならぶ
// =====================================================================
const FRIENDS={
  croissant:{name:{ja:'クロワッサン',en:'Croissant'}},
  cornet:{name:{ja:'チョココロネ',en:'Choco Cornet'}},
  shokupan:{name:{ja:'しょくパン',en:'Loaf Bread'}},
  cream:{name:{ja:'クリームパン',en:'Cream Bun'}},
  donut:{name:{ja:'ドーナツ',en:'Donut'}},
  roll:{name:{ja:'バターロール',en:'Butter Roll'}},
  sandwich:{name:{ja:'サンドイッチ',en:'Sandwich'}},
  muffin:{name:{ja:'マフィン',en:'Muffin'}},
  bagel:{name:{ja:'ベーグル',en:'Bagel'}},
  nikuman:{name:{ja:'にくまん',en:'Steamed Bun'}},
  pancake:{name:{ja:'ホットケーキ',en:'Pancake'}},
};
function friendId(stage,n){return stageLabel(stage)+':'+n;} // '1-2:0' のように（セーブに つかう。js/save.js）
// ぜんぶの ステージの なかま（エンディング・HUD で つかう）
function allFriends(){const a=[];STAGES.forEach((s,i)=>(s.friends||[]).forEach((k,n)=>a.push({kind:k,id:friendId(i,n)})));return a;}

// ---------- たすける ----------
function rescueFriend(it){
  if(it.free)return;
  it.free=true;it.t=0;G.rescued.add(it.id);writeSave();
  const cx=it.x+it.w/2,cy=it.y+it.h/2;
  burst(cx,cy,['#3a2414','#6a4a2a','#ff8a3a'],14,5);ring(cx,cy,'#fff',40);sparkle(cx,cy,12,'#fff6b0');
  sfx('rescue');addScore(500,cx,cy-30);G.keepScore+=500;
  setBanner(T('rescued',{name:L(FRIENDS[it.kind].name)}),T('rescuedSub'),150);
}
// たすけた あと：その ばで よろこんでから、そらへ とんでいく
function updateFreeFriend(it){
  it.t++;
  if(it.t>45){it.vy=(it.vy||0)-0.35;it.x+=2.5;it.y+=it.vy;if(G.t%3===0)sparkle(it.x+it.w/2,it.y+it.h,1,'#fff6b0');}
  if(it.t>140)it.dead=true;
}
// ---------- えがく ----------
// なかま 1にん（あしもとが 0。drawBread と おなじ むき）
function drawFriend(c,kind,o={}){
  c.lineJoin='round';c.lineCap='round';
  const grad=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
  if(kind==='croissant'){
    const segs=[[-18,-8,7,6,-0.9],[18,-8,7,6,0.9],[-11,-13,8,8,-0.45],[11,-13,8,8,0.45],[0,-15,10.5,10,0]];
    for(const[x,y,rx,ry,r]of segs){
      c.beginPath();c.ellipse(x,y,rx,ry,r,0,7);c.fillStyle=grad(y-ry,y+ry,'#c8741e','#f2c070');c.fill();c.lineWidth=2;c.strokeStyle='#6a3a10';c.stroke();
      c.strokeStyle='rgba(255,236,190,0.6)';c.lineWidth=1.3;c.beginPath();c.ellipse(x,y-ry*0.2,rx*0.55,ry*0.5,r,Math.PI*1.1,Math.PI*1.9);c.stroke();
    }
    c.save();c.translate(0,-4);drawFace(c,10,21,o);c.restore();
  }else if(kind==='cornet'){
    c.beginPath();c.moveTo(-25,-9);c.lineTo(13,-25);c.quadraticCurveTo(21,-12,13,0);c.closePath();
    c.fillStyle=grad(-25,0,'#a8601e','#e8b060');c.fill();c.lineWidth=2;c.strokeStyle='#5a2a0c';c.stroke();
    c.save();c.clip();c.strokeStyle='rgba(90,42,12,0.55)';c.lineWidth=1.6;
    for(let x=-18;x<14;x+=8){c.beginPath();c.moveTo(x,-30);c.quadraticCurveTo(x-6,-12,x+2,4);c.stroke();}
    c.restore();
    ell(c,14,-12.5,5.5,12.5,'#5a2a10','#2e1406',2);ell(c,14.5,-14,3,7,'#7a3e1a');ell(c,13.5,-18,1.4,2.6,'rgba(255,255,255,0.5)');
    c.save();c.translate(-3,0);drawFace(c,10,21,o);c.restore();
  }else if(kind==='shokupan'){
    const body=()=>{c.beginPath();c.moveTo(-17,0);c.lineTo(-17,-19);c.arc(-8.5,-19,8.5,Math.PI,0);c.arc(8.5,-19,8.5,Math.PI,0);c.lineTo(17,0);c.closePath();};
    body();c.fillStyle='#b8681e';c.fill();c.lineWidth=2;c.strokeStyle='#5a2a0c';c.stroke();
    c.save();c.translate(0,-1.5);c.scale(0.84,0.86);body();c.fillStyle=grad(-28,0,'#fff3d8','#f4dcae');c.fill();c.restore();
    c.save();c.translate(0,-2);drawFace(c,15,26,o);c.restore();
  }else if(kind==='cream'){
    const bumps=[[-14,-13],[-4.7,-17.5],[4.7,-17.5],[14,-13]];
    c.beginPath();c.moveTo(-19,0);c.lineTo(-19,bumps[0][1]);
    for(const[x,y]of bumps){c.lineTo(x-4.9,y);c.arc(x,y,4.9,Math.PI,0);}
    c.lineTo(19,0);c.closePath();
    c.fillStyle=grad(-23,0,'#d8902e','#f8dc98');c.fill();c.lineWidth=2;c.strokeStyle='#6a3a10';c.stroke();
    c.strokeStyle='rgba(106,58,16,0.55)';c.lineWidth=1.4;for(const[x,y]of bumps.slice(0,3)){c.beginPath();c.moveTo(x+4.9,y+0.5);c.lineTo(x+4.6,y+4);c.stroke();}
    ell(c,-9,-16,3,1.6,'rgba(255,255,255,0.45)',null,0,-0.4);
    c.save();c.translate(0,0);drawFace(c,16,28,o);c.restore();
  }else if(kind==='roll'){ // よこながの うずまき
    c.beginPath();c.ellipse(0,-12,21,12,0,0,7);c.fillStyle=grad(-24,0,'#b8641a','#f0c070');c.fill();c.lineWidth=2;c.strokeStyle='#6a3a10';c.stroke();
    c.save();c.beginPath();c.ellipse(0,-12,21,12,0,0,7);c.clip();c.strokeStyle='rgba(106,58,16,0.5)';c.lineWidth=1.6;
    for(const x of[-13,-4,5,14]){c.beginPath();c.moveTo(x-3,-25);c.quadraticCurveTo(x+4,-12,x-3,1);c.stroke();}
    c.restore();
    ell(c,-8,-19,6,2.5,'rgba(255,255,255,0.45)',null,0,-0.2);
    c.save();c.translate(0,1);drawFace(c,12,22,o);c.restore();
  }else if(kind==='sandwich'){ // さんかくの サンドイッチ（したから ぐが のぞく）
    c.beginPath();c.moveTo(-19,-2);c.quadraticCurveTo(0,4,19,-2);c.lineTo(19,-6);c.lineTo(-19,-6);c.closePath();c.fillStyle='#8ad04a';c.fill(); // レタス
    ell(c,-6,-3,6,2.5,'#ff6a5a');ell(c,9,-3,5,2.5,'#ffd84a');
    c.beginPath();c.moveTo(-20,-5);c.lineTo(0,-36);c.lineTo(20,-5);c.closePath();
    c.fillStyle='#fff6e0';c.fill();c.lineWidth=5;c.strokeStyle='#d8a050';c.stroke();c.lineWidth=1.8;c.strokeStyle='#7a4a1e';c.stroke();
    c.save();c.translate(0,-3);drawFace(c,11,20,o);c.restore();
  }else if(kind==='muffin'){ // かみの カップ と チョコチップの あたま
    c.beginPath();c.moveTo(-15,0);c.lineTo(-18,-17);c.lineTo(18,-17);c.lineTo(15,0);c.closePath();c.fillStyle='#ffb0c8';c.fill();c.lineWidth=2;c.strokeStyle='#a04a64';c.stroke();
    c.strokeStyle='rgba(160,74,100,0.5)';c.lineWidth=1.3;for(let x=-12;x<=12;x+=6){c.beginPath();c.moveTo(x*1.12,-17);c.lineTo(x,0);c.stroke();}
    c.beginPath();c.moveTo(-21,-16);c.bezierCurveTo(-22,-38,22,-38,21,-16);c.closePath();c.fillStyle=grad(-36,-16,'#9a5a22','#d8964a');c.fill();c.lineWidth=2;c.strokeStyle='#5a2a0c';c.stroke();
    for(const[x,y]of[[-10,-25],[2,-30],[11,-22],[-3,-20],[14,-28]])ell(c,x,y,2,1.6,'#3a1a08');
    c.save();c.translate(0,4);drawFace(c,12,20,o);c.restore();
  }else if(kind==='bagel'){ // ひらたい わ と ごま
    c.beginPath();c.ellipse(0,-12,21,12,0,0,7);c.fillStyle=grad(-24,0,'#a85a1e','#e0a050');c.fill();c.lineWidth=2;c.strokeStyle='#5a2a0c';c.stroke();
    ell(c,0,-17,6,2.6,'#6a3a10');ell(c,0,-17.3,4.6,1.6,'#3a1a08');
    ell(c,-10,-18,6,2.5,'rgba(255,255,255,0.35)',null,0,-0.3);
    for(const[x,y,r]of[[-14,-14,0.4],[13,-15,-0.4],[8,-21,0.2],[-7,-22,-0.2],[16,-9,0.6],[-16,-8,-0.6]]){c.save();c.translate(x,y);c.rotate(r);ell(c,0,0,1.6,0.9,'#fff6d8');c.restore();}
    c.save();c.translate(0,2);drawFace(c,12,17,o);c.restore();
  }else if(kind==='nikuman'){ // しろい まんじゅう と ひだ
    c.beginPath();c.moveTo(-19,-1);c.bezierCurveTo(-23,-24,-6,-31,0,-32);c.bezierCurveTo(6,-31,23,-24,19,-1);c.quadraticCurveTo(0,2,-19,-1);c.closePath();
    c.fillStyle=grad(-32,0,'#ffffff','#f0e8dc');c.fill();c.lineWidth=2;c.strokeStyle='#a89880';c.stroke();
    c.strokeStyle='rgba(168,152,128,0.7)';c.lineWidth=1.4;for(const a of[-0.9,-0.45,0,0.45,0.9]){c.beginPath();c.moveTo(0,-31);c.quadraticCurveTo(Math.sin(a)*10,-27,Math.sin(a)*15,-22+Math.abs(a)*4);c.stroke();}
    ell(c,0,-32,2.6,2,'#f4ece0','#a89880',1.4);
    c.save();c.translate(0,0);drawFace(c,15,24,o);c.restore();
  }else if(kind==='pancake'){ // 2まい かさねて バター と シロップ
    for(const[y,k]of[[-6,1],[-16,0.96]]){
      c.beginPath();c.ellipse(0,y,21*k,6,0,0,7);c.fillStyle='#f4d08a';c.fill();c.lineWidth=2;c.strokeStyle='#8a5a1e';c.stroke();
      c.beginPath();c.ellipse(0,y-2.5,20*k,4.5,0,0,7);c.fillStyle='#b86a22';c.fill();
    }
    c.beginPath();c.moveTo(-14,-19);c.quadraticCurveTo(-15,-12,-12,-10);c.quadraticCurveTo(-10,-12,-10,-19);c.fillStyle='#c0701a';c.fill(); // シロップ
    rr(c,-5,-24,10,6,1.5);c.fillStyle='#fff0a0';c.fill();c.lineWidth=1.3;c.strokeStyle='#c8a030';c.stroke();
    c.save();c.translate(0,2);drawFace(c,13,16,o);c.restore();
  }else{ // donut
    c.beginPath();c.ellipse(0,-14,18,14,0,0,7);c.fillStyle=grad(-28,0,'#c87830','#e8a860');c.fill();c.lineWidth=2;c.strokeStyle='#6a3a10';c.stroke();
    c.save();c.beginPath();c.ellipse(0,-14,18,14,0,0,7);c.clip();
    c.beginPath();c.moveTo(-19,-12);for(let x=-19;x<=19;x+=4.75)c.quadraticCurveTo(x+2.4,-6+((x+19)/4.75%2?3:-1),x+4.75,-11);c.lineTo(19,-30);c.lineTo(-19,-30);c.closePath();
    c.fillStyle='#ff9ac0';c.fill();c.strokeStyle='#c8507a';c.lineWidth=1.4;c.stroke();
    for(const[x,y,col,r]of[[-10,-22,'#7ad0ff',0.5],[-3,-25,'#ffe27a',-0.4],[7,-23,'#9ad46e',0.9],[12,-17,'#fff',0.2],[-14,-15,'#ffe27a',1.2]]){c.save();c.translate(x,y);c.rotate(r);c.fillStyle=col;c.fillRect(-2,-0.8,4,1.6);c.restore();}
    c.restore();
    ell(c,0,-20,5.5,3,'#6a3a10');ell(c,0,-20.5,4.2,2,'#3a1a08');
    c.save();c.translate(0,3);drawFace(c,13,17,o);c.restore();
  }
}
// かげ（まだ たすけていない なかまを「？」で みせる）。いちど かいたら おぼえておく
const FRIEND_SIL={};
function friendSil(kind){
  if(FRIEND_SIL[kind])return FRIEND_SIL[kind];
  const cv=document.createElement('canvas');cv.width=80;cv.height=60;const c=cv.getContext('2d');
  c.translate(40,52);drawFriend(c,kind,{face:1});
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';c.fillStyle='rgba(60,32,14,0.75)';c.fillRect(0,0,80,60);
  return FRIEND_SIL[kind]=cv;
}
function drawFriendSil(c,kind,x,y,s){const cv=friendSil(kind);c.drawImage(cv,x-40*s,y-52*s,80*s,60*s);}

// ステージに いる なかま（おり の なか／たすけた あと）
function drawFriendItem(it){
  const c=ctx,cx=it.x+it.w/2,by=it.y+it.h;
  if(it.free){
    const hop=it.t<45?Math.abs(Math.sin(it.t*0.21))*16:0,k=it.t>110?(140-it.t)/30:1;
    c.save();c.globalAlpha=clamp(k,0,1);c.translate(cx,by-hop);c.rotate(it.t>45?Math.sin(it.t*0.3)*0.3:0);drawFriend(c,it.kind,{face:1,happy:true});c.restore();
    return;
  }
  const p=player,near=Math.hypot(p.x+p.w/2-cx,p.y+p.h/2-(by-20))<260;
  c.save();c.translate(cx,by);
  c.fillStyle='rgba(40,20,10,0.25)';c.beginPath();c.ellipse(0,0,22,4,0,0,7);c.fill();
  c.save();c.translate(0,-3+Math.sin(G.t*0.08)*1);drawFriend(c,it.kind,{face:near&&p.x+p.w/2<cx?-1:1,mouth:near?'open':'smile',blink:Math.floor(G.t/90)%4===0&&G.t%90<8});c.restore();
  // こげこげの おり
  c.strokeStyle='#2e1a0e';c.lineWidth=3.2;
  c.beginPath();c.moveTo(-23,-2);c.lineTo(-23,-32);c.quadraticCurveTo(0,-50,23,-32);c.lineTo(23,-2);c.stroke();
  for(const x of[-11.5,0,11.5]){c.beginPath();c.moveTo(x,-2);c.lineTo(x,x===0?-41:-38);c.stroke();}
  rr(c,-26,-4,52,6,3);c.fillStyle='#3a2414';c.fill();
  ell(c,0,-43,4,4,'#3a2414');
  for(const[x,y]of[[-23,-20],[11.5,-30],[23,-12]]){ell(c,x,y,1.8,1.8,'rgba(255,140,60,'+(0.5+0.4*Math.sin(G.t*0.1+x))+')');}
  c.restore();
  if(near)txt(T('help'),cx,by-62+Math.sin(G.t*0.12)*3,13,'#fff','#5a2a0c');
}
// クリアのとき：この ステージで たすけた なかまが とびだしてきて いっしょに よろこぶ
function drawClearFriends(){
  const list=(STAGES[G.stage].friends||[]).map((k,n)=>({kind:k,id:friendId(G.stage,n)})).filter(f=>G.rescued.has(f.id));
  const p=player,cx=p.x+p.w/2,by=p.y+p.h;
  list.forEach((f,i)=>{
    const t=G.clearT-24-i*10;if(t<0)return;
    const k=Math.min(1,t/12),x=cx+(i%2?-1:1)*(50+(i>>1)*44),hop=Math.abs(Math.sin(G.t*0.12+i*1.3))*22;
    ctx.save();ctx.translate(x,by-hop);ctx.scale(easeOutBack(k),easeOutBack(k));drawFriend(ctx,f.kind,{face:i%2?1:-1,happy:hop>12,mouth:hop>16?'open':'smile'});ctx.restore();
  });
}
// クリアの とちゅうで なかまが とびだす おと（updateClear から よぶ）
function updateClearFriends(){
  const n=(STAGES[G.stage].friends||[]).filter((k,i)=>G.rescued.has(friendId(G.stage,i))).length,p=player;
  for(let i=0;i<n;i++)if(G.clearT===24+i*10){sfx('pop');sparkle(p.x+p.w/2+(i%2?-1:1)*(50+(i>>1)*44),p.y+p.h-20,8);}
}
// HUD：この ステージの なかま（たすけていない なかまは かげと「？」）
function drawFriendSlots(){
  const fr=STAGES[G.stage].friends;if(!fr||!fr.length)return;
  const c=ctx,w=24+fr.length*48,x0=W-w-10;
  rr(c,x0,74,w,46,14);c.fillStyle='rgba(255,248,230,0.88)';c.fill();c.lineWidth=2.5;c.strokeStyle='#c08a4a';c.stroke();
  fr.forEach((k,n)=>{
    const x=x0+36+n*48,y=113;
    if(G.rescued.has(friendId(G.stage,n))){c.save();c.translate(x,y);c.scale(0.72,0.72);drawFriend(c,k,{face:1,happy:true});c.restore();}
    else{drawFriendSil(c,k,x,y,0.72);txt('?',x,y-14,18,'#fff','#5a2a0c');}
  });
}
// エンディング：ぜんいんを ならべる
function drawEndingFriends(y0){
  const all=allFriends(),gap=Math.min(96,(W-120)/Math.max(1,all.length));
  all.forEach((f,i)=>{
    const x=W/2+(i-(all.length-1)/2)*gap;
    if(G.rescued.has(f.id)){
      const s=Math.abs(Math.sin(G.t*0.08+i*0.8)),y=y0-s*18;
      ctx.save();ctx.translate(x,y);ctx.scale(1.25,1.25);drawFriend(ctx,f.kind,{face:x<W/2?1:-1,happy:s>0.6,mouth:s>0.85?'open':'smile'});ctx.restore();
    }else{drawFriendSil(ctx,f.kind,x,y0,1.25);txt('?',x,y0-20,22,'#fff','#5a2a0c');}
  });
}
