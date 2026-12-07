'use strict';
// セーブ：クリアした ステージ と たすけた なかまを ブラウザに おぼえる
// =====================================================================
//  ・クリアしたとき と なかまを たすけたとき に すぐ かきこむ
//  ・ステージは '1-2' のような ラベル、なかまは '1-2:0'（ステージの なんばんめ）で おぼえる
//    （ステージを あいだに ふやしても ずれにくいように ばんごう ではなく ラベルで）
//  ・ステージは じゅんばんに ひらく：1-1 と、クリアした ステージの つぎ まで あそべる
//  ・デバッグメニュー（タイトルで T）で R を おすと けせる
// =====================================================================
const SAVE_KEY='pan2-save';
const SAVE={cleared:new Set()};
function loadSave(){
  try{
    const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
    if(d&&d.v===1){(d.cleared||[]).forEach(l=>SAVE.cleared.add(l));(d.rescued||[]).forEach(id=>G.rescued.add(id));}
  }catch(_){}
}
function writeSave(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({v:1,cleared:[...SAVE.cleared],rescued:[...G.rescued]}));}catch(_){}
}
function eraseSave(){
  SAVE.cleared.clear();G.rescued.clear();
  try{localStorage.removeItem(SAVE_KEY);}catch(_){}
}
function hasSave(){return SAVE.cleared.size>0||G.rescued.size>0;}
function isCleared(i){return SAVE.cleared.has(stageLabel(i));}
function isOpen(i){return i===0||isCleared(i)||isCleared(i-1);}
function markCleared(i){SAVE.cleared.add(stageLabel(i));writeSave();}
loadSave();
