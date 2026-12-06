'use strict';
// しかけ：その パンでしか とおれない ばしょ
// =====================================================================
//  チョコの かべ（C）：カレーパンの 火で あたためると とける
//   ・火が あたっている あいだ だんだん やわらかくなり、CHOCO_HEAT フレームで とける
//   ・とけると すぐ うえの チョコも じゅんばんに とけおちる
//     （じめんの たかさで 火を はくだけで、たかい かべも ぜんぶ ひらく）
//   ・ほかの こうげき（むち・ブーメラン・ごろごろ・ほし）は カチン！と はねかえる
//   ・カレーパン いがいで ぶつかったり たたいたりすると ヒントを だす
//   じょうたいは lv.heat・lv.heatT・lv.melt に ある（js/world.js の loadStage で つくる）
// =====================================================================
const CHOCO_HEAT=30;   // とけるまでに 火を あてる フレームすう（だいたい 0.5びょう）
const CHOCO_CHAIN=7;   // とけたあと、うえの チョコが とけるまでの まち
const CHOCO_COLS=['#5a2a10','#7a3e1a','#a0602e'];

// 火が あたった（1フレームに 1かいだけ かぞえる）
function heatChoco(tx,ty){
  const k=tx+','+ty;
  if(lv.heatT[k]===G.t)return;
  lv.heatT[k]=G.t;
  const h=(lv.heat[k]||0)+1;lv.heat[k]=h;
  if(G.t%4===0)addP({type:'smoke',x:tx*TS+rand(4,28),y:ty*TS+rand(0,12),vx:rand(-0.4,0.4),vy:-rand(0.6,1.2),life:20,size:3,color:'rgba(255,240,225,0.6)',drag:0.95});
  if(h>=CHOCO_HEAT)meltChoco(tx,ty,true);
}
// とける。うえに チョコが あれば すこし あとで それも とける
function meltChoco(tx,ty,byFire){
  if(lv.t[ty][tx]!=='C')return;
  lv.t[ty][tx]='.';
  const k=tx+','+ty;delete lv.heat[k];delete lv.heatT[k];
  const cx=tx*TS+16,cy=ty*TS+16;
  for(let i=0;i<9;i++)addP({x:cx+rand(-12,12),y:cy+rand(-8,12),vx:rand(-1.2,1.2),vy:rand(-1.5,0.5),life:(rand(26,42))|0,size:rand(2.5,4.5),color:CHOCO_COLS[i%3],g:0.25,drag:0.98});
  for(let i=0;i<3;i++)addP({type:'smoke',x:cx+rand(-10,10),y:cy+rand(-6,6),vy:-rand(0.5,1.2),life:24,size:5,color:'rgba(255,236,220,0.55)',drag:0.95});
  sfx('melt');
  if(byFire&&G.t-lv.chocoTextT>40){lv.chocoTextT=G.t;popText(cx,cy-24,T('chocoMelt'),'#ffe0b0');}
  if(tileAt(tx,ty-1)==='C')lv.melt.push({tx,ty:ty-1,t:CHOCO_CHAIN});
}
// 火 いがいの こうげきが あたった
function chocoBlock(tx,ty){
  if(G.t-lv.chocoBlockT<14)return;
  lv.chocoBlockT=G.t;
  const cx=tx*TS+16,cy=ty*TS+16;
  sfx('clink');sparkle(cx,cy,3,'#ffe6c0');
  chocoHint(tx,ty);
}
// 「カレーパンの ひで とけるかも？」（かべの うえに すこし ながく だして、しばらくは くりかえさない）
function chocoHint(tx,ty){
  if(player.form==='curry'||G.t-lv.chocoHintT<240)return;
  lv.chocoHintT=G.t;
  while(tileAt(tx,ty-1)==='C')ty--;
  addP({type:'text',x:clamp(tx*TS+16,cam.x+180,cam.x+W-180),y:ty*TS-22,vy:-0.5,life:130,text:T('chocoHard',{name:L(FORMS.curry.name)}),color:'#fff',drag:0.98});
}
function updateGimmicks(){
  const list=lv.melt;lv.melt=[];
  for(const m of list){if(--m.t<=0)meltChoco(m.tx,m.ty,false);else lv.melt.push(m);}
  // チョコに ぶつかったら ヒント
  const p=player;
  if(p.hitWall&&!p.dead){
    const tx=Math.floor((p.hitWall>0?p.x+p.w+2:p.x-2)/TS),ty=Math.floor((p.y+p.h/2)/TS);
    if(tileAt(tx,ty)==='C')chocoHint(tx,ty);
  }
  hookHint();
}
// ---------- えがく ----------
function mixRGB(a,b,t){return'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';}
function drawChoco(c,x,y,tx,ty){
  const k=tx+','+ty,heat=clamp((lv.heat[k]||0)/CHOCO_HEAT,0,1);
  const soft=lv.melt.some(m=>m.tx===tx&&m.ty===ty)?1:heat; // とけおちる じゅんばんまちも やわらかく みせる
  const hot=lv.heatT[k]>G.t-4;
  const wob=soft>0?Math.sin(G.t*0.6+tx*1.7)*soft*1.4:0;
  const base=mixRGB([92,46,18],[150,84,42],soft),hi=mixRGB([140,82,42],[205,138,78],soft),lo=mixRGB([48,22,8],[96,48,20],soft);
  // ふち と いたチョコの ひとかけ
  rr(c,x+1,y+1+wob*0.4,TS-2,TS-2-wob*0.4,6);c.fillStyle=lo;c.fill();c.lineWidth=1.5;c.strokeStyle='#2e1406';c.stroke();
  rr(c,x+5,y+5,TS-10,TS-11,4);c.fillStyle=base;c.fill();
  c.fillStyle=hi;c.fillRect(x+7,y+6,TS-15,2.5);c.fillRect(x+6,y+8,2.5,TS-17);
  ell(c,x+12,y+11,4,2,'rgba(255,255,255,'+(0.16+soft*0.4)+')',null,0,-0.4);
  // とけかけ：おもてを とけた チョコが たれていく（したの マスに かくれないように マスの なかに かく）
  if(soft>0){
    for(let i=0;i<3;i++){
      const dx=x+9+i*7+hash(tx,ty+i)*3,len=(6+hash(tx+i,ty)*10)*soft+Math.sin(G.t*0.12+i+tx)*soft*1.5;
      ell(c,dx,y+7+len*0.5,2.2,len*0.5+1,hi);
      ell(c,dx,y+7+len,2.7,2.7,hi);
    }
  }
  if(hot){c.save();c.globalCompositeOperation='lighter';rr(c,x+1,y+1,TS-2,TS-2,6);c.fillStyle='rgba(255,120,40,0.22)';c.fill();c.restore();}
}

// =====================================================================
//  プレッツェルの フック（J）：ウインナーパンの むちで つかまって ぶらさがる
//   ・とどく ところで X を おすと つかまる（X を おしている あいだ ぶらさがる）
//   ・←→ で ゆらす。X を はなすか ジャンプで とびだす（ふくらみジャンプが また 2かい つかえる）
//   ・ウインナーパンの ときは とどく フックが ひかる。ほかの パンで ちかづくと ヒントを だす
//   p.swing={hook,a:かくど（ました が 0、みぎが +）,w:まわる はやさ,L:なわの ながさ,Lgoal:たぐりよせる ながさ}
// =====================================================================
const HOOK_REACH=200;      // つかまれる きょり
const HOOK_ROPE=[80,120];  // なわの ながさ（この はばに たぐりよせる）
const HOOK_PUMP=0.0028;    // ←→ で ゆらす つよさ
const HOOK_FLING=11;       // とびだす はやさの さいだい

// とどく フック（うえに ある ものだけ。むいている ほうを すこし ゆうせん）
function hookInReach(p){
  const cx=p.x+p.w/2,cy=p.y+p.h/2;let best=null,bs=1e9;
  for(const h of lv.hooks){
    const dx=h.x-cx,dy=h.y-cy,d=Math.hypot(dx,dy);
    if(d>HOOK_REACH||dy>-8)continue;
    const s=d+(Math.abs(dx)>16&&Math.sign(dx)===-p.face?80:0);
    if(s<bs){bs=s;best=h;}
  }
  return best;
}
function grabHook(p,h){
  const dx=p.x+p.w/2-h.x,dy=p.y+p.h/2-h.y,L=Math.hypot(dx,dy)||1,a=Math.atan2(dx,dy);
  let w=(p.vx*Math.cos(a)-p.vy*Math.sin(a))/L; // いまの いきおいを ふりこの いきおいに
  if(Math.abs(w)<0.02)w=p.face*0.03;          // とまっていても すこし ゆれはじめる
  p.swing={hook:h,a,w,L,Lgoal:clamp(L,HOOK_ROPE[0],HOOK_ROPE[1])};
  p.whip=0;p.roll=0;p.jumps=2;p.flingT=0;p.s=1.2;p.sv=0;
  h.wob=1;sfx('grab');ring(h.x,h.y,'#fff',24);sparkle(h.x,h.y,4);
}
function updateSwing(p){
  const s=p.swing,h=s.hook,move=(K.left?-1:0)+(K.right?1:0);
  if(!K.act||P.jump||p.hurtT>0||p.form!=='wiener'){releaseSwing(p,P.jump);return;}
  s.L+=(s.Lgoal-s.L)*0.12;
  s.w+=-(lv.ph.grav/s.L)*Math.sin(s.a)+move*HOOK_PUMP;
  s.w=clamp(s.w*0.996,-0.14,0.14);
  s.a+=s.w;
  if(Math.abs(s.a)>2){s.a=Math.sign(s.a)*2;s.w*=-0.2;} // まうえ ちかくまで きたら はねかえる
  const tx=h.x+Math.sin(s.a)*s.L-p.w/2,ty=h.y+Math.cos(s.a)*s.L-p.h/2;
  p.prevBottom=p.y+p.h;p.curX=0;
  p.vx=tx-p.x;p.vy=ty-p.y;moveBody(p);
  if(Math.abs(p.x-tx)>0.5||Math.abs(p.y-ty)>0.5){ // かべや じめんに ぶつかった：いまの いちから ふりなおす
    s.a=Math.atan2(p.x+p.w/2-h.x,p.y+p.h/2-h.y);s.w*=0.5;
  }
  if(Math.abs(s.w)>0.01)p.face=s.w>0?1:-1;
  if(Math.abs(s.a)<0.1&&Math.abs(s.w)>0.06&&G.t%8===0)addP({type:'wind',x:p.x+p.w/2-p.face*30,y:p.y+p.h/2,sx:p.x+p.w/2-p.face*30,sy:p.y+p.h/2,tx:p.x+p.w/2-p.face*60,ty:p.y+p.h/2,life:10,color:'rgba(255,255,255,0.7)'});
}
function releaseSwing(p,jump){
  const s=p.swing;p.swing=null;
  let vx=Math.cos(s.a)*s.w*s.L*1.15,vy=-Math.sin(s.a)*s.w*s.L*1.15;
  const sp=Math.hypot(vx,vy);if(sp>HOOK_FLING){vx*=HOOK_FLING/sp;vy*=HOOK_FLING/sp;}
  p.vx=vx;p.vy=jump?Math.min(vy,0)-5:vy-1.5;
  p.jumps=2;p.flingT=26;p.coyote=0;p.jbuf=0;p.onGround=false;
  if(Math.abs(p.vx)>0.5)p.face=p.vx>0?1:-1;
  p.s=1.25;p.sv=0;sfx('fling');ring(p.x+p.w/2,p.y+p.h/2,'rgba(255,255,255,0.8)',18);
}
function hookHint(){
  const p=player;
  if(p.dead||p.form==='wiener'||G.t-lv.hookHintT<480)return;
  const cx=p.x+p.w/2,cy=p.y+p.h/2;
  for(const h of lv.hooks){
    if(Math.abs(h.x-cx)<90&&h.y<cy&&cy-h.y<HOOK_REACH){
      lv.hookHintT=G.t;
      addP({type:'text',x:clamp(h.x,cam.x+200,cam.x+W-200),y:h.y-34,vy:-0.4,life:150,text:T('hookHint',{name:L(FORMS.wiener.name)}),color:'#fff',drag:0.98});
      return;
    }
  }
}
// ---------- えがく ----------
function drawHooks(){
  const c=ctx,p=player,near=p.form==='wiener'&&!p.swing&&!p.dead?hookInReach(p):null;
  for(const h of lv.hooks){
    if(h.x<cam.x-60||h.x>cam.x+W+60)continue;
    h.wob*=0.95;
    const sw=Math.sin(G.t*0.35)*h.wob*0.35;
    if(h===near){ // とどく：ひかる わ
      const k=0.5+0.5*Math.sin(G.t*0.2);
      c.save();c.globalCompositeOperation='lighter';ell(c,h.x,h.y,20+k*4,20+k*4,'rgba(255,240,180,'+(0.18+k*0.15)+')');c.restore();
      ell(c,h.x,h.y,19+k*4,19+k*4,null,'rgba(255,255,255,'+(0.5+k*0.4)+')',2);
    }
    c.save();c.translate(h.x,h.y-16);
    ell(c,0,0,4.5,4.5,'#c8c0b0','#5a5048',1.5);   // くぎ
    c.rotate(sw);
    c.strokeStyle='#8a5a2a';c.lineWidth=2;c.beginPath();c.moveTo(0,2);c.lineTo(0,8);c.stroke();
    c.translate(0,16);drawPretzel(c);
    c.restore();
  }
}
function drawPretzel(c){
  const path=()=>{c.beginPath();c.ellipse(0,0,11,9,0,0,Math.PI*2);c.moveTo(-9,-4);c.quadraticCurveTo(-1,3,5,9);c.moveTo(9,-4);c.quadraticCurveTo(1,3,-5,9);};
  c.lineCap='round';c.lineJoin='round';
  path();c.strokeStyle='#5a2a0c';c.lineWidth=7.5;c.stroke();
  path();c.strokeStyle='#c8742a';c.lineWidth=4.5;c.stroke();
  c.beginPath();c.ellipse(0,0,11,9,0,Math.PI*1.1,Math.PI*1.6);c.strokeStyle='rgba(255,220,160,0.8)';c.lineWidth=1.5;c.stroke();
  c.fillStyle='#fff';for(const[x,y]of[[-8,-5],[3,-9],[9,1],[-10,4],[1,6]])c.fillRect(x,y,1.6,1.6); // しお
}
// ウインナーの なわ（ぶらさがっている とき）
function drawRope(p){
  const h=p.swing.hook,cx=p.x+p.w/2,cy=p.y+p.h*0.5,a=Math.atan2(h.y-cy,h.x-cx),n=7;
  for(let i=1;i<=n;i++){
    const t=i/n,x=lerp(cx,h.x,t),y=lerp(cy,h.y,t),last=i===n;
    ropeSeg(x,y,last?11:8,last?7:5.5,a,last?'#d0503a':'#c2402c');
  }
}
function ropeSeg(x,y,rx,ry,a,col){ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,7);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#5a1a10';ctx.stroke();}
