#!/bin/bash
# template.html'deki oyun kodunu Node'da çalışacak game.js'e çevirir (simülasyonlar için).
# Kullanım: bash araclar/sim/build.sh   (template.html her değiştiğinde yeniden çalıştır)
set -e
D="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$D/../.." && pwd)"
python3 - "$ROOT/template.html" "$D/game.js" <<'PY'
import sys
s=open(sys.argv[1],encoding='utf-8').read();i=s.index('<script>');j=s.rindex('</script>')
js=s[i+8:j].replace('/*ART*/','new Proxy({},{get:()=>""})')
js+="\nglobal.__api={simulate,dailyOf,ABALL,ASYM_HP,asymHp,boyAtes,newG,canHam,canSig,LEG,MYTH,SCN_HERO_HP,PATHS,UNQ,godDeck,get G(){return G},CHARS,GODAB,GAB,TUNE,AB_CFG,scnCfg,ABIL,masterPool,VREQ,deckValid,abPool,specToCounts,DECK,aiMasterDeck,aiMasterAb,deckTypes,TLIM,setBoss:v=>{BOSS_DECK=v},runOf,get RUN(){return RUN},set RUN(v){RUN=v},shopBuy,shopGods,shopCards,shopAbs,newRun,PTS_CAP,baseUses,PRICE,runDeckSize,TUNE_SHOP,SCN_LUTUF,TALS,REV,evApply,evOptOk,canUpVal,canAddSp,spChoices,talOffer,runAbl,upValPrice,upSpPrice,scenarioProgress,setFast:v=>{FAST=v},evShopOffer,PROG:()=>PROG,runPut,FLOOR_RED,KATZ,SCN_OPP_HP};"
import os
js+='\n'+open(os.path.join(os.path.dirname(sys.argv[2]),'hizli.js'),encoding='utf-8').read()
open(sys.argv[2],'w',encoding='utf-8').write("require('./stub.js');\n"+js)
print('game.js hazir')
PY
