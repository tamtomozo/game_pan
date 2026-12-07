'use strict';
// HUD・ポーズがめん・タイトル・エンディング
// ---------- HUD ----------
function drawHUD(){
  const p=player,c=ctx;
  rr(c,10,10,286,78,14);c.fillStyle='rgba(255,248,230,0.88)';c.fill();c.lineWidth=2.5;c.strokeStyle='#c08a4a';c.stroke();
  for(let i=0;i<G.maxHp;i++)drawHeart(30+i*26,30,9.5,i<p.hp);
  c.save();c.translate(36,80);c.scale(0.72,0.72);const bb=Math.sin(G.t*0.12)*0.05;c.scale(1-bb,1+bb);drawBread(c,p.form,{face:1,hat:wornHat()});c.restore();
  txt(L(FORMS[p.form].name),62,57,18,'#7a3a10',null,'left',undefined,226);
  txt(formDesc(p.form)+(p.form!=='plain'?T('spitHint'):''),62,76,12,'#a0603a',null,'left',undefined,226);
  rr(c,W-200,10,190,58,14);c.fillStyle='rgba(255,248,230,0.88)';c.fill();c.stroke();
  drawGrain(W-178,30,1.1);txt('× '+G.grains,W-160,30,18,'#7a3a10',null,'left');
  txt(T('score',{n:G.score}),W-20,53,16,'#7a3a10',null,'right',undefined,170);
  drawFriendSlots();
  if(muted)txt(T('muted'),W-105,STAGES[G.stage].friends?132:82,12,'#fff','#5a2a0c');
  if(lv.water){
    const a=clamp(p.air/AIR_MAX,0,1),low=a<0.25,fl=low&&Math.floor(G.t/8)%2===0;
    rr(c,10,94,226,30,12);c.fillStyle='rgba(235,250,255,0.88)';c.fill();c.lineWidth=2.5;c.strokeStyle=fl?'#e04a4a':'#5aa8d8';c.stroke();
    ell(c,30,109,9,9,'rgba(170,230,255,0.5)','#fff',2);ell(c,27,106,2.6,1.6,'#fff');
    txt(T('air'),58,109,14,'#2a6a9a',null,undefined,undefined,36);
    rr(c,80,103,144,12,6);c.fillStyle='#c8dce8';c.fill();
    if(a>0){rr(c,80,103,Math.max(0.5,144*a),12,6);c.fillStyle=low?(fl?'#ff6a6a':'#ff9a9a'):'#5ac8f4';c.fill();}
  }
  if(boss&&boss.state!=='sleep'&&boss.state!=='gone'){
    const bw=360,bx=W/2-bw/2,by=H-38;
    rr(c,bx-8,by-22,bw+16,44,12);c.fillStyle='rgba(30,10,5,0.75)';c.fill();
    const hc=boss.def.hudColors;
    txt(L(boss.def.hudName),W/2,by-10,13,hc[0],null);
    rr(c,bx,by,bw,12,6);c.fillStyle='#3a1a10';c.fill();
    rr(c,bx,by,Math.max(0.001,bw*boss.hp/boss.max),12,6);const hg=c.createLinearGradient(bx,0,bx+bw,0);hg.addColorStop(0,hc[1]);hg.addColorStop(1,hc[2]);c.fillStyle=hg;c.fill();
    if(boss.def.weak)drawBossWeak(bx+bw+14,by-22);
  }else if(G.stage===0&&!G.paused){
    txt(T('helpLand'),W/2,H-14,13,'#fff','rgba(70,35,10,0.75)',undefined,undefined,W-20);
  }else if(STAGES[G.stage].waterHint&&!G.paused){
    txt(T('helpWater'),W/2,H-14,13,'#fff','rgba(10,40,80,0.75)',undefined,undefined,W-20);
  }
}
// ボスの バーの よこ：にがてな パン。いま その パンなら きいろく ひかる。たたかいの はじめは ぴょこぴょこ
function drawBossWeak(x,y){
  const c=ctx,wk=boss.def.weak,on=player.form===wk,early=boss.state==='intro'||(G.weakSeenT!=null&&G.t-G.weakSeenT<180);
  if(boss.state==='intro')G.weakSeenT=G.t;
  const k=early?1+Math.abs(Math.sin(G.t*0.15))*0.12:1;
  c.save();c.translate(x+52,y+22);c.scale(k,k);
  rr(c,-52,-22,104,44,12);c.fillStyle='rgba(30,10,5,0.75)';c.fill();
  if(on){c.lineWidth=3;c.strokeStyle=`rgba(255,226,122,${0.6+Math.sin(G.t*0.2)*0.4})`;c.stroke();}
  c.save();c.translate(-30,14);c.scale(0.66,0.66);drawBread(c,wk,{face:1,happy:on});c.restore();
  txt(T('bossWeakLabel'),18,1,14,on?'#ffe27a':'#ffd8b0',null,undefined,undefined,56);
  c.restore();
}
function drawBanner(){
  const b=G.banner;if(!b)return;
  const age=b.max-b.t,k=age<14?easeOutBack(age/14):1,al=b.t<20?b.t/20:1;
  ctx.save();ctx.globalAlpha=al;ctx.translate(W/2,150);ctx.scale(k,k);
  ctx.font=`bold 36px ${FONT}`;let tw=Math.max(ctx.measureText(b.text).width,200);
  if(b.sub){ctx.font=`bold 18px ${FONT}`;tw=Math.max(tw,ctx.measureText(b.sub).width);}
  rr(ctx,-tw/2-34,-38,tw+68,b.sub?86:64,22);ctx.fillStyle='rgba(255,248,228,0.93)';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#d0883a';ctx.stroke();
  txt(b.text,0,-6,36,'#ff8a2a','#6a2a08',undefined,6);
  if(b.sub)txt(b.sub,0,30,18,'#7a3a10',null);
  ctx.restore();
}
// クリアの がめん：この ステージの スコアと ベスト（しんきろくの ときは ぴょこっと でて キラキラ）
function clearScoreFx(){if(G.clearT===71&&G.newBest&&G.prevBest>0){sfx('rescue');sparkle(cam.x+W/2,cam.y+H/2+66,14,'#ffe27a');}}
function drawClearScore(y){
  const s=T('stageScore',{n:G.clearScore});
  if(G.newBest&&G.prevBest>0){ // しんきろく
    const k=Math.min(1,(G.clearT-70)/16),b=1+Math.sin(G.t*0.2)*0.04;
    ctx.save();ctx.translate(W/2,y);ctx.scale(easeOutBack(k)*b,easeOutBack(k)*b);
    txt(T('newRecord')+'　'+s,0,0,22,'#ffe27a','#a0400a',undefined,6);ctx.restore();
  }
  else txt(G.prevBest>0?s+'　（'+T('bestN',{n:G.prevBest})+'）':s,W/2,y,20,'#fff','#7a3a10');
}
function drawPauseBtn(){
  const r=PAUSE_BTN,c=ctx;
  rr(c,r.x,r.y,r.w,r.h,12);c.fillStyle=G.paused?'rgba(255,211,106,0.95)':'rgba(255,248,230,0.88)';c.fill();c.lineWidth=2.5;c.strokeStyle='#c08a4a';c.stroke();
  c.fillStyle='#7a3a10';c.fillRect(r.x+18,r.y+10,5,16);c.fillRect(r.x+27,r.y+10,5,16);
  txt(T('pause'),r.x+70,r.y+r.h/2+1,16,'#7a3a10',null,undefined,undefined,72);
}
function drawPauseMenu(){
  const c=ctx;
  c.fillStyle='rgba(30,15,5,0.55)';c.fillRect(0,0,W,H);
  rr(c,W/2-220,H/2-150,440,330,24);c.fillStyle='rgba(255,248,228,0.97)';c.fill();c.lineWidth=4;c.strokeStyle='#d0883a';c.stroke();
  txt(T('paused'),W/2,H/2-108,36,'#ff8a2a','#6a2a08',undefined,6);
  pauseItems().forEach((s,i)=>{
    const r=menuRect(i),on=i===G.psel;
    rr(c,r.x,r.y,r.w,r.h,14);c.fillStyle=on?'#ffd36a':'#fff';c.fill();c.lineWidth=on?3:2;c.strokeStyle=on?'#c0501a':'#d8b890';c.stroke();
    txt(T(s),W/2+10,r.y+r.h/2+1,20,on?'#7a2a08':'#8a5a30',null,undefined,undefined,250);
    if(on){const b=Math.abs(Math.sin(G.t*0.15));c.save();c.translate(r.x+30,r.y+r.h-8-b*6);c.scale(0.8*(1+(b<0.2?0.12:0)),0.8*(1-(b<0.2?0.12:0)));drawBread(c,player.form,{face:1,happy:true,hat:wornHat()});c.restore();}
  });
  txt(T('pauseHelp'),W/2,H/2+152,14,'#a0603a',null,undefined,undefined,420);
}
function easeOutBack(t){const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);}

// ---------- タイトル / エンディング ----------
function drawBreadRow(y0,big){
  const forms=['curry','anko','plain','melon','wiener'];
  forms.forEach((f,i)=>{
    const a=G.t*0.07+i*0.9,s=Math.abs(Math.sin(a));
    const x=W/2+(i-2)*(big?120:100),y=y0-s*(big?70:50);
    let sy=s<0.25?0.72+s*1.1:1+(s-0.25)*0.12,sx=1/Math.pow(sy,0.85);
    ctx.fillStyle='rgba(60,30,10,0.18)';ctx.beginPath();ctx.ellipse(x,y0+2,22*(1-s*0.4),4,0,0,7);ctx.fill();
    ctx.save();ctx.translate(x,y);const sc=big&&f==='plain'?2.3:1.8;ctx.scale(sc*sx,sc*sy);drawBread(ctx,f,{face:i<2?1:i>2?-1:1,happy:s>0.6,mouth:s>0.8?'open':'smile',hat:f==='plain'?wornHat():null});ctx.restore();
  });
}
function drawTitle(){
  drawBG('field',G.t*1.5);
  const bob=Math.sin(G.t*0.05)*4;
  txt(T('title1'),W/2,92+bob,40,'#fff8e0','#a0521c',undefined,8);
  txt(T('title2'),W/2,152+bob,64,'#ffd36a','#7a3a10',undefined,11,W-60);
  drawBreadRow(345,true);
  txt(T('story'),W/2,200,17,'#fff','#7a3a10',undefined,undefined,W-80); // はねる パンより てまえに
  rr(ctx,W/2-330,385,660,108,16);ctx.fillStyle='rgba(255,250,235,0.9)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#d0a060';ctx.stroke();
  txt(T('titleHelp1'),W/2,408,17,'#6a3a10',null,undefined,undefined,640);
  txt(T('titleHelp2'),W/2,436,17,'#6a3a10',null,undefined,undefined,640);
  txt(T('titleHelp3'),W/2,464,17,'#6a3a10',null,undefined,undefined,640);
  if(Math.floor(G.t/30)%2===0)txt(T(hasSave()?'pressContinue':'pressStart'),W/2,518,24,'#fff','#c0501a');
  drawLangBtn();drawEraseBtn();
  if(audioLocked()&&!muted)drawSoundHint();
  drawParticles();
}
// おとが まだ なっていない ときの あんない（タイトルの うえの まんなか。js/audio.js）
function drawSoundHint(){
  const w=300,h=32,x=W/2-w/2,y=18,k=0.75+0.25*Math.sin(G.t*0.08);
  ctx.save();ctx.globalAlpha=k;rr(ctx,x,y,w,h,16);ctx.fillStyle='rgba(60,30,10,0.55)';ctx.fill();
  txt(T('soundHint'),W/2,y+h/2+1,15,'#fff',null,undefined,undefined,w-20);ctx.restore();
}
// ことばの きりかえボタン（タイトルの みぎうえ）
function drawLangBtn(){
  const r=LANG_BTN;
  rr(ctx,r.x,r.y,r.w,r.h,12);ctx.fillStyle='rgba(255,248,230,0.9)';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#c08a4a';ctx.stroke();
  txt(T('langBtn'),r.x+r.w/2,r.y+r.h/2+1,16,'#7a3a10',null,undefined,undefined,r.w-16);
}
// ---------- デバッグメニュー ----------
function drawDebugMenu(){
  const c=ctx;
  drawBG('field',G.t*1.5);c.fillStyle='rgba(30,15,5,0.55)';c.fillRect(0,0,W,H);
  txt(T('debugTitle'),W/2,50,32,'#ffd36a','#6a2a08',undefined,6);
  const AC={1:'#ffd36a',2:'#9ad8ff',3:'#d8c0a0'};
  STAGES.forEach((s,i)=>{
    const r=debugRect(i),on=i===G.dsel,a=s.area||1;
    rr(c,r.x,r.y,r.w,r.h,12);c.fillStyle=on?'#fff6d8':'rgba(255,248,228,0.85)';c.fill();
    c.lineWidth=on?4:2;c.strokeStyle=on?'#c0501a':'#d8b890';c.stroke();
    rr(c,r.x+8,r.y+6,64,r.h-12,8);c.fillStyle=AC[a]||'#ddd';c.fill();
    txt(stageLabel(i),r.x+40,r.y+r.h/2+1,18,'#5a2a0c',null);
    txt(L(s.name)+(s.boss?T('bossMark'):''),r.x+86,r.y+r.h/2+1,18,on?'#7a2a08':'#8a5a30',null,'left',undefined,r.w-96);
  });
  txt(T('debugHelp'),W/2,H-24,15,'#fff','#5a2a0c');
  if(G.erasedT!=null&&G.t-G.erasedT<120)txt(T('saveErased'),W/2,H-54,18,'#ffd36a','#5a2a0c');
}
function drawEnding(){
  drawBG('field',G.endT*2);
  const all=allFriends(),got=all.filter(f=>G.rescued.has(f.id)).length,left=all.length-got;
  txt(T(G.endAll?'endAllTitle':'endTitle'),W/2,110,46,'#ffd36a','#7a3a10',undefined,9,W-40);
  txt(T(G.endAll?'endAllText':'endText'),W/2,170,20,'#fff','#7a3a10',undefined,undefined,W-40);
  drawEndingFriends(248);
  drawBreadRow(360,false);
  // した の はこ：なかまの かず・（1-1 から とおしで あそんだ ときだけ）スコア・まだの なかまの あんない
  const lines=[[T('endFriends',{n:got,m:all.length}),26,'#c0501a']];
  if(isFullRun()){ // 1-1 から とおしの ときだけ。ベストと くらべる
    const rec=G.newRun&&G.prevRun>0?'　'+T('newRecord'):G.prevRun>0&&!G.newRun?'　'+T('bestN',{n:G.prevRun}):'';
    lines.push([T('endStats',{s:G.score,g:G.grains})+rec,17,G.newRun&&G.prevRun>0?'#d05a00':'#7a3a10']);
  }
  lines.push(left?[T('endLeft',{n:left}),17,'#3a7ab0']:[T('endAllDone'),17,'#3a8a2a']);
  const bh=lines.length*28+18;
  rr(ctx,W/2-240,392,480,bh,16);ctx.fillStyle=G.endAll?'rgba(255,240,190,0.95)':'rgba(255,250,235,0.92)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=G.endAll?'#e0a020':'#d0a060';ctx.stroke();
  lines.forEach(([s,size,col],j)=>txt(s,W/2,392+23+j*28+(j?2:0),size,col,null,undefined,undefined,460));
  if(G.endT>90&&Math.floor(G.t/30)%2===0)txt(T('pressMap'),W/2,516,20,'#fff','#c0501a');
  drawParticles();
}
