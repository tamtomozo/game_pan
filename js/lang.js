'use strict';
// ことば：にほんご と えいご（core.js の つぎに よみこむ）
//
// がめんの もじは T('key') で だす。{name} のような ところには T('key',{name:'...'}) で なかみを いれる。
// ステージ・パン・ボスの データは name:{ja:'...',en:'...'} のように かいて、L(...) で いまの ことばを とりだす。
// タイトルで L キー（または みぎうえの ボタン）で きりかえ。えらんだ ことばは ブラウザに おぼえておく。
const LANGS=['ja','en'];
const LANG_KEY='pan2-lang';
let LANG=(()=>{
  // index.html?lang=en のように URL で えらべる（LP の リンクから つかう）
  try{const q=new URLSearchParams(location.search).get('lang');if(LANGS.includes(q))return q;}catch(_){}
  try{const s=localStorage.getItem(LANG_KEY);if(LANGS.includes(s))return s;}catch(_){}
  return /^ja\b/i.test(navigator.language||'')?'ja':'en';
})();

const TEXT={
  ja:{
    docTitle:'やきたて！まるパン だいぼうけん',
    // タイトル
    title1:'やきたて！',title2:'まるパン だいぼうけん',
    titleHelp1:'←→ いどう　　Z / スペース ジャンプ（ながおしで ふんわり）',
    titleHelp2:'X ながおし：ぐざいを すいこんで へんしん　X：こうげき',
    titleHelp3:'↓ / C：ぐざいを はきだして まるパンに もどる',
    pressStart:'スペース / エンター で スタート！',
    langBtn:'English (L)',soundHint:'♪ クリックか キーで おとが なるよ',
    eraseBtn:'セーブを けす (R)',eraseAsk:'セーブを けしますか？',eraseLose:'クリアした ステージ {s}こ・たすけた なかま {f}にん・ハイスコア・ぼうしが きえちゃうよ',
    eraseNo:'やめる',eraseYes:'けす',eraseHelp:'←→ えらぶ　Z / エンター けってい　P / エスケープ やめる',
    // HUD
    spitHint:'　↓/C:はきだす',score:'スコア {n}',muted:'おと なし（M）',air:'あわ',pause:'ポーズ',
    helpLand:'←→:いどう　Z:ジャンプ(ながおし:ふんわり)　X:すいこみ/こうげき　↓/C:はきだす　P:ポーズ　M:おと',
    helpWater:'Z:およぐ(れんだで うえへ・ながおしで ゆっくり)　↓:はやく しずむ　シャボンに さわるか すいこんで あわ ほきゅう',
    // ポーズ
    paused:'ポーズちゅう',pauseResume:'つづける',pauseRestart:'ステージの さいしょから',pauseTitle:'タイトルへ もどる',pauseMap:'ちずへ もどる',
    pauseHelp:'↑↓ えらぶ　Z / エンター けってい　P / エスケープ もどる',
    // デバッグ
    debugTitle:'デバッグ：ステージを えらぶ',bossMark:'　★ボス',debugHelp:'↑↓ えらぶ　Z / エンター スタート　T / エスケープ もどる　R セーブを けす',
    // ステージ
    stageNo:'ステージ {n}',stageNoName:'ステージ {n}　{name}',areaNo:'エリア{n}　{name}',tryAgain:'もういっかい！',stillForm:'{name} の まま！',
    deadWater:'ふやけちゃった・・・',deadCrush:'つぶされちゃった・・・',deadBurn:'こげちゃった・・・',
    stageClear:'ステージクリア！',bonus:'ボーナス +{n}',nextArea:'つぎは {name} へ！',pressNext:'スペース で つぎへ',stageScore:'ステージの スコア {n}',newRecord:'しんきろく！',bestN:'ベスト {n}',pressToMap:'スペース で ちずへ',
    // プレイヤー・アイテム
    transform:'{name} に へんしん！',grain50:'こむぎ50こ！ +1',airRefill:'あわ ほきゅう！',heal:'げんき +2',
    bubblePop:'あわが われちゃった！',chocoHard:'かたい チョコ！ {name}の ひで とけるかも？',chocoMelt:'とろ〜り！',hookHint:'プレッツェル！ {name}の むちなら つかまれそう…',
    rockHard:'ゴツゴツいわ！ {name}の ごろごろなら くだけそう…',rockBreak:'ガラガラッ！',
    gateHint:'とびらが しまってる… どこかに スイッチが あるかも？',switchHint:'スイッチ！ {name}の ブーメランなら とどきそう…',switchOn:'カチッ！',
    ankoSink:'おもくて しずむ！',
    // なかま
    story:'こげこげ大王が パンの なかまを さらっちゃった！ たすけに いこう！',
    help:'たすけて〜',rescued:'{name}を たすけた！',rescuedSub:'ゴールで まってるね！',
    endFriends:'たすけた なかま  {n} / {m}',endStats:'スコア {s}　　こむぎ {g} こ',
    // ちず・セーブ
    pressContinue:'スペース / エンター で つづきから！',mapTitle:'ぼうけんの ちず',mapFriends:'なかま {n} / {m}',mapFriendsAll:'★ なかま ぜんいん！',mapWheat:'ためた こむぎ {n}こ',
    shopTitle:'パンこうぼう',shopBtn:'パンこうぼう (C)',shopNew:'NEW',shopBack:'← ちずへ',shopWheat:'ためた こむぎ {n}こ',shopNext:'つぎの ぼうしまで、こむぎ あと {n}こ',
    shopAll:'ぼうしは ぜんぶ そろった！',shopNeed:'{n}こ',shopWear:'かぶってる',shopNoHat:'ぼうし なし',shopLocked:'この ぼうしは、こむぎを あと {n}こ ためると もらえるよ',
    shopHelp:'←→↑↓ えらぶ　Z / エンター かぶる・はずす　P / エスケープ ちずへ',
    clearWheat:'こむぎ +{n}（ためた こむぎ {t}こ）',clearNewHat:'あたらしい ぼうしが もらえた！ パンこうぼうへ いこう',mapBestTotal:'ハイスコア ごうけい {n}',
    mapSomeLeft:'まだ たすけていない なかまが {n}にん いるよ！',mapAllSaved:'なかまは ぜんいん たすけた！',mapLocked:'まだ いけないよ',
    mapHelp:'←→ えらぶ　Z / エンター スタート（タップでも OK）　C パンこうぼう　P / エスケープ タイトルへ',saveErased:'セーブを けしました',squash:'ぺしゃんこ！',stomp:'ふみっ！',checkpoint:'チェックポイント！',goal:'ゴール',
    // ボス
    bossSleep:'ぐうぐう…',bubbleBurst:'パチーン！',bossWeak:'にがてだ！',bossWeakLabel:'にがて',
    // エンディング
    endTitle:'ぜんぶ おいしく やけました！',endText:'こげこげ大王を 3かいも やっつけて パンの せかいに へいわが もどった！',
    endScore:'スコア  {n}',endGrains:'あつめた こむぎ  {n} こ',pressMap:'スペース / エンター で ちずへ',
    endAllTitle:'なかまを ぜんいん たすけた！',endAllText:'パンの なかまが みんな そろって、パンの せかいは もう だいじょうぶ！',
    endLeft:'まだ さらわれた なかまが {n}にん！ ちずから さがしに いこう',endAllDone:'ぜんぶ クリア！ ほんとうに ありがとう！',
    // スマホの ボタン
    btnDown:'はく',btnAct:'すう',btnJump:'ジャンプ',
  },
  en:{
    docTitle:'Fresh Baked! Round Bun\'s Big Adventure',
    title1:'Fresh Baked!',title2:'Round Bun\'s Big Adventure',
    titleHelp1:'←→ Move    Z / Space Jump (hold to float)',
    titleHelp2:'Hold X: inhale a filling to transform    X: attack',
    titleHelp3:'↓ / C: spit out the filling to turn back',
    pressStart:'Press Space / Enter to start!',
    langBtn:'日本語 (L)',soundHint:'♪ Click or press a key for sound',
    eraseBtn:'Erase save (R)',eraseAsk:'Erase your save?',eraseLose:'You will lose {s} cleared stage(s), {f} saved friend(s), best scores and hats.',
    eraseNo:'Keep it',eraseYes:'Erase',eraseHelp:'←→ Choose   Z / Enter OK   P / Esc Cancel',
    spitHint:'  ↓/C: spit out',score:'Score {n}',muted:'Sound off (M)',air:'Air',pause:'Pause',
    helpLand:'←→: Move   Z: Jump (hold: float)   X: Inhale/Attack   ↓/C: Spit   P: Pause   M: Sound',
    helpWater:'Z: Swim (tap to go up, hold to go slow)   ↓: Sink fast   Touch or inhale bubbles for air',
    paused:'Paused',pauseResume:'Continue',pauseRestart:'Restart stage',pauseTitle:'Back to title',pauseMap:'Back to map',
    pauseHelp:'↑↓ Choose   Z / Enter OK   P / Esc Back',
    debugTitle:'Debug: choose a stage',bossMark:'  ★Boss',debugHelp:'↑↓ Choose   Z / Enter Start   T / Esc Back   R Erase save',
    stageNo:'Stage {n}',stageNoName:'Stage {n}  {name}',areaNo:'Area {n}  {name}',tryAgain:'Try again!',stillForm:'Still a {name}!',
    deadWater:'Too soggy...',deadCrush:'Squashed...',deadBurn:'Burnt...',
    stageClear:'Stage Clear!',bonus:'Bonus +{n}',nextArea:'Next: {name}!',pressNext:'Space: next',stageScore:'Stage score {n}',newRecord:'New record!',bestN:'Best {n}',pressToMap:'Space: map',
    transform:'You\'re a {name}!',grain50:'50 wheat! +1',airRefill:'Air refill!',heal:'Health +2',
    bubblePop:'Your bubble popped!',chocoHard:'Hard chocolate! Maybe the {name}\'s fire can melt it?',chocoMelt:'Melty!',hookHint:'A pretzel! The {name}\'s whip could grab it…',
    rockHard:'A rocky boulder! The {name}\'s roll could smash it…',rockBreak:'Crash!',
    gateHint:'The gate is shut… Maybe there\'s a switch somewhere?',switchHint:'A switch! The {name}\'s boomerang could reach it…',switchOn:'Click!',
    ankoSink:'So heavy, it sinks!',
    story:'The Burnt King took our bread friends! Let\'s go save them!',
    help:'Help!',rescued:'Saved the {name}!',rescuedSub:'See you at the goal!',
    endFriends:'Friends saved  {n} / {m}',endStats:'Score {s}    Wheat {g}',
    pressContinue:'Press Space / Enter to continue!',mapTitle:'Adventure Map',mapFriends:'Friends {n} / {m}',mapFriendsAll:'★ All friends!',mapWheat:'Wheat saved {n}',
    shopTitle:'Bakery',shopBtn:'Bakery (C)',shopNew:'NEW',shopBack:'← Map',shopWheat:'Wheat saved: {n}',shopNext:'{n} more wheat for the next hat',
    shopAll:'You have every hat!',shopNeed:'{n}',shopWear:'Wearing',shopNoHat:'No hat',shopLocked:'Save {n} more wheat to get this hat',
    shopHelp:'←→↑↓ Choose   Z / Enter Wear / Take off   P / Esc Map',
    clearWheat:'Wheat +{n} (saved: {t})',clearNewHat:'You got a new hat! Visit the Bakery',mapBestTotal:'Best total {n}',
    mapSomeLeft:'{n} friend(s) still need saving here!',mapAllSaved:'All friends here are saved!',mapLocked:'Not yet!',
    mapHelp:'←→ Choose   Z / Enter Start (or tap)   C Bakery   P / Esc Title',saveErased:'Save data erased',squash:'Squish!',stomp:'Stomp!',checkpoint:'Checkpoint!',goal:'GOAL',
    bossSleep:'Zzz…',bubbleBurst:'POP!',bossWeak:'He hates that!',bossWeakLabel:'Weakness',
    endTitle:'Everything is baked just right!',endText:'You beat the Burnt King 3 times. Peace is back in the bread world!',
    endScore:'Score  {n}',endGrains:'Wheat collected  {n}',pressMap:'Press Space / Enter for the map',
    endAllTitle:'You saved all your friends!',endAllText:'All the bread friends are back together. The bread world is safe at last!',
    endLeft:'{n} friend(s) are still missing! Find them from the map.',endAllDone:'All clear! Thank you so much!',
    btnDown:'Spit',btnAct:'Inhale',btnJump:'Jump',
  },
};

// がめんの もじ
function T(key,vars){
  let s=TEXT[LANG][key];if(s==null)s=TEXT.ja[key];if(s==null)return key;
  return vars?s.replace(/\{(\w+)\}/g,(m,k)=>vars[k]!=null?vars[k]:m):s;
}
// データの もじ（{ja,en} なら いまの ことばを えらぶ。ただの もじなら そのまま）
function L(v){
  if(v&&typeof v==='object'&&!Array.isArray(v))return v[LANG]!=null?v[LANG]:v.ja;
  return v;
}
function applyLang(){
  document.documentElement.lang=LANG;document.title=T('docTitle');
  const K={down:'btnDown',act:'btnAct',jump:'btnJump'};
  document.querySelectorAll('#touch .tb').forEach(b=>{if(K[b.dataset.k])b.textContent=T(K[b.dataset.k]);});
}
function setLang(l){
  LANG=l;try{localStorage.setItem(LANG_KEY,l);}catch(_){}
  applyLang();
}
function toggleLang(){setLang(LANGS[(LANGS.indexOf(LANG)+1)%LANGS.length]);}
applyLang();
