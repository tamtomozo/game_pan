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
