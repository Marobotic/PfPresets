(()=>{var m=__shared["resources/outputs"],outputs_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"DeltascapeV30",zoneId:zone_id_default.DeltascapeV30,timelineFile:"o3n.txt",initData:()=>({holyCounter:0,gameCount:0,phaseNumber:1}),timelineTriggers:[{id:"O3N Frost Breath",regex:/Frost Breath/,beforeSeconds:4,response:Responses.tankCleave("alert")}],triggers:[{id:"O3N Phase Tracker",type:"StartsUsing",netRegex:{id:"2304",source:"Halicarnassus",capture:!1},run:data=>data.phaseNumber+=1},{id:"O3N Spellblade Holy Standard",type:"HeadMarker",netRegex:{id:["0064","0065"]},condition:(data,matches)=>data.phaseNumber===2?!1:(data.holyTargets??(data.holyTargets=[]),data.holyTargets.push(matches.target),data.holyTargets.length===3),alertText:(data,_matches,output)=>{if(data.holyTargets?.[0]===data.me)return output.stackOnYou();for(let i=1;i<3;i++)if(data.holyTargets?.[i]===data.me)return output.out();return output.stackOnHolytargets({player:data.holyTargets?.[0]})},run:data=>delete data.holyTargets,outputStrings:{stackOnYou:outputs_default.stackOnYou,out:{en:"Out",de:"Raus",fr:"Extérieur",ja:"外へ",cn:"远离",ko:"밖으로",tc:"遠離"},stackOnHolytargets:outputs_default.stackOnPlayer}},{id:"O3N Spellblade Holy Cave",type:"HeadMarker",netRegex:{id:"0065"},condition:(data,matches)=>data.phaseNumber===2&&data.me===matches.target,response:Responses.spread()},{id:"O3N Spellblade Holy Mindjack",type:"HeadMarker",netRegex:{id:"0064"},condition:data=>data.phaseNumber<3?!1:data.holyCounter%2===0,response:Responses.stackMarkerOn(),run:data=>{data.holyCounter+=1,delete data.holyTargets}},{id:"O3N The Queen's Waltz: Crystal Square",type:"StartsUsing",netRegex:{id:"2471",source:"Halicarnassus",capture:!1},infoText:(_data,_matches,output)=>output.getOnCrystalSquare(),tts:(_data,_matches,output)=>output.blueSquare(),outputStrings:{getOnCrystalSquare:{en:"Get on crystal square",de:"Kristallfeld",fr:"Allez sur un carré de cristal",ja:"青い床に",cn:"站在蓝地板",ko:"파란 장판으로",tc:"站在藍地板"},blueSquare:{en:"blue square",de:"blaues feld",fr:"Carré bleu",ja:"青い床",cn:"蓝地板",ko:"파란 장판",tc:"藍地板"}}},{id:"O3N Great Dragon",type:"AddedCombatant",netRegex:{name:"Great Dragon",capture:!1},condition:data=>data.role==="tank",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Grab dragon",de:"Drachen nehmen",fr:"Attrapez le dragon",ja:"ドラゴンを取って",cn:"拉住巨龙",ko:"용 잡기",tc:"拉住巨龍"}}},{id:"O3N Game Counter Initialize",type:"StartsUsing",netRegex:{id:"2304",source:"Halicarnassus",capture:!1},run:data=>data.gameCount=1},{id:"O3N Good Ribbit",type:"StartsUsing",netRegex:{id:"2466",source:"Halicarnassus",capture:!1},condition:data=>data.phaseNumber===3&&data.gameCount%2===0,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get hit by Ribbit",de:"Lass dich von Quaaak treffen",fr:"Faites-vous frapper par Coâââ",ja:"クルルルルを受ける",cn:"BOSS正面吃呱呱",ko:"개굴장판 맞기",tc:"BOSS正面吃呱呱"}}},{id:"O3N Bad Ribbit",type:"StartsUsing",netRegex:{id:"2466",source:"Halicarnassus",capture:!1},condition:data=>!(data.phaseNumber===3&&data.gameCount%2===0),response:Responses.awayFromFront()},{id:"O3N The Game",type:"StartsUsing",netRegex:{id:"246D",source:"Halicarnassus",capture:!1},infoText:(data,_matches,output)=>{if(data.phaseNumber===3&&data.gameCount%2===0)return output.standOnFrogTile();if(data.role==="tank")return output.standOnShield();if(data.role==="healer")return output.standOnCross();if(data.role==="dps")return output.standOnSword()},run:data=>data.gameCount+=1,outputStrings:{standOnFrogTile:{en:"Stand on frog tile",de:"Auf Frosch-Fläche stehen",fr:"Placez-vous sur la grenouille",ja:"カエルパネルを踏む",cn:"站在呱呱方块",ko:"개구리 장판으로",tc:"站在呱呱方塊"},standOnShield:{en:"Stand on shield",de:"Auf Schild-Fläche stehen",fr:"Placez-vous sur le bouclier",ja:"タンクパネルを踏む",cn:"站在坦克方块",ko:"방패 장판으로",tc:"站在坦克方塊"},standOnCross:{en:"Stand on cross",de:"Auf Kreuz-Fläche stehen",fr:"Placez-vous sur la croix",ja:"ヒーラーパネルを踏む",cn:"站在治疗方块",ko:"십자가 장판으로",tc:"站在治療方塊"},standOnSword:{en:"Stand on sword",de:"Auf Schwert-Fläche stehen",fr:"Placez-vous sur l'épée",ja:"DPSパネルを踏む",cn:"站在DPS方块",ko:"검 장판으로",tc:"站在DPS方塊"}}},{id:"O3N Mindjack Forward",type:"StartsUsing",netRegex:{id:"2467",source:"Halicarnassus",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Mindjack: Forward",de:"Geistlenkung: Vorwärts",fr:"Contrainte mentale : vers l'avant",ja:"マインドジャック: 前進",cn:"精神控制：向前",ko:"정신 장악: 앞쪽",tc:"精神控制：向前"}}},{id:"O3N Mindjack Backward",type:"StartsUsing",netRegex:{id:"2468",source:"Halicarnassus",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Mindjack: Back",de:"Geistlenkung: Zurück",fr:"Contrainte mentale : vers l'arrière",ja:"マインドジャック: 後退",cn:"精神控制：向后",ko:"정신 장악: 뒤쪽",tc:"精神控制：向後"}}},{id:"O3N Mindjack Left",type:"StartsUsing",netRegex:{id:"2469",source:"Halicarnassus",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Mindjack: Left",de:"Geistlenkung: Links",fr:"Contrainte mentale : vers la gauche",ja:"マインドジャック: 左折",cn:"精神控制：向左",ko:"정신 장악: 왼쪽",tc:"精神控制：向左"}}},{id:"O3N Mindjack Right",type:"StartsUsing",netRegex:{id:"246A",source:"Halicarnassus",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Mindjack: Right",de:"Geistlenkung: Rechts",fr:"Contrainte mentale : vers la droite",ja:"マインドジャック: 右折",cn:"精神控制：向右",ko:"정신 장악: 오른쪽",tc:"精神控制：向右"}}}],timelineReplace:[{locale:"de",replaceSync:{"Aetherial Tear":"Ätherspalt","Great Dragon":"Riesendrache",Halicarnassus:"Halikarnassos","Soul Reaper":"Seelenschnitter"},replaceText:{"\\(avoid\\)":"(ausweichen)","\\(Starry End\\)":"(Sternhimmel Ende)","\\(symbols\\)":"(Symbole)","\\(take\\)":"(drin stehen)","\\(toad\\)":"(Frosch)","Aetherial Pull":"Einsaugen","Aetherial Tear":"Ätherspalt","Cross Reaper":"Sensenschwung","Dimensional Wave":"Dimensionswelle","Frost Breath":"Frostiger Atem","Gusting Gouge":"Meißelstoß","Holy Blur":"Heiliger Nebel","Holy Edge":"Heiliger Grat",Mindjack:"Geistlenkung","Panel Swap":"Neuaufstellung","Place Dark Token":"Todesspielstein","Place Token":"Spielstein",Ribbit:"Quaaak","Spellblade Blizzard III":"Magieklinge Eisga","Spellblade Fire III":"Magieklinge Feuga","Spellblade Holy":"Magieklinge Sanctus","Spellblade Thunder III":"Magieklinge Blitzga","Sword Dance":"Schwerttanz","The Game":"Spielbeginn","The Playing Field":"Spielfeld","The Queen's Waltz":"Tanz der Königin",Ultimum:"Ende der Dimension",Uplift:"Erhöhung"}},{locale:"fr",replaceSync:{"Aetherial Tear":"Déchirure dimensionnelle","Great Dragon":"dragon suprême",Halicarnassus:"Halicarnasse","Soul Reaper":"faucheur d'âmes"},replaceText:{"\\(avoid\\)":"(éviter)","\\(Starry End\\)":"(Fin étoilée)","\\(Sword Dance\\)":"(Danse du sabre)","\\(symbols\\)":"(symboles)","\\(take\\)":"(prendre)","\\(toad\\)":"(crapaud)","\\(Uplift\\)":"(Exhaussement)","Aetherial Pull":"Aspiration","Aetherial Tear":"Déchirure dimensionnelle","Cross Reaper":"Fauchaison","Dimensional Wave":"Onde dimensionnelle","Frost Breath\\?":"Souffle glacé ?","Gusting Gouge":"Gouge cisaillante","Holy Blur":"Brume sacrée","Holy Edge":"Taille sacrée",Mindjack:"Contrainte mentale","Panel Swap":"Remplacement des cases","Place Dark Token":"Pions obscurs en jeu","Place Token":"Pion en jeu",Ribbit:"Coâââ","Spellblade Blizzard III":"Magilame Méga Glace","Spellblade Fire III":"Magilame Méga Feu","Spellblade Holy":"Magilame Miracle","Spellblade Thunder III":"Magilame Méga Foudre","Sword Dance":"Danse du sabre","The Game":"Début de partie","The Playing Field":"Plateau de jeu","The Queen's Waltz":"Danse de la reine",Ultimum:"Déclin dimensionnel"}},{locale:"ja",replaceSync:{"Aetherial Tear":"次元の裂け目","Great Dragon":"ドラゴングレイト",Halicarnassus:"ハリカルナッソス","Soul Reaper":"ソウルリーパー"},replaceText:{"Aetherial Pull":"吸引","Aetherial Tear":"次元の裂け目","Cross Reaper":"クロスリーパー","Dimensional Wave":"次元波動","Frost Breath":"フロストブレス","Gusting Gouge":"ガスティンググージ","Holy Blur":"ホーリーミスト","Holy Edge":"ホーリーエッジ",Mindjack:"マインドジャック","Panel Swap":"パネルシャッフル","Place Dark Token":"サモンデストークン","Place Token":"サモントークン",Ribbit:"クルルルル！","Spellblade Blizzard III":"魔法剣ブリザガ","Spellblade Fire III":"魔法剣ファイガ","Spellblade Holy":"魔法剣ホーリー","Spellblade Thunder III":"魔法剣サンダガ","Sword Dance":"剣の舞い","The Game":"ゲームスタート","The Playing Field":"ゲームボード","The Queen's Waltz":"女王の舞い",Ultimum:"次元の終焉",Uplift:"隆起"}},{locale:"cn",replaceSync:{"Aetherial Tear":"次元裂缝","Great Dragon":"巨龙",Halicarnassus:"哈利卡纳苏斯","Soul Reaper":"灵魂收割者"},replaceText:{"Aetherial Pull":"吸引","Aetherial Tear":"次元裂缝","Cross Reaper":"交叉斩击","Dimensional Wave":"次元波动","Frost Breath":"寒霜吐息","Gusting Gouge":"削风","Holy Blur":"神圣雾","Holy Edge":"神圣刃",Mindjack:"精神控制","Panel Swap":"刷新盘面","Place Dark Token":"召唤死形","Place Token":"召唤魔形",Ribbit:"呱呱呱呱呱！","Spellblade Blizzard III":"魔法剑·冰封","Spellblade Fire III":"魔法剑·爆炎","Spellblade Holy":"魔法剑·神圣","Spellblade Thunder III":"魔法剑·暴雷","Sword Dance":"剑舞","The Game":"游戏开始","The Playing Field":"游戏盘面","The Queen's Waltz":"女王之舞",Ultimum:"次元终结",Uplift:"隆起"}},{locale:"tc",replaceSync:{"Aetherial Tear":"次元裂縫","Great Dragon":"巨龍",Halicarnassus:"哈利卡納蘇斯","Soul Reaper":"靈魂收割者"},replaceText:{"Aetherial Pull":"吸引","Aetherial Tear":"次元裂縫","Cross Reaper":"交錯收割","Dimensional Wave":"次元波動","Frost Breath":"寒霜吐息","Gusting Gouge":"削風","Holy Blur":"神聖霧","Holy Edge":"神聖刃",Mindjack:"精神控制","Panel Swap":"刷新面板","Place Dark Token":"召喚死形","Place Token":"召喚魔形",Ribbit:"呱呱呱呱呱！","Spellblade Blizzard III":"魔法劍·大暴雪","Spellblade Fire III":"魔法劍·大火焰","Spellblade Holy":"魔法劍·神聖","Spellblade Thunder III":"魔法劍·大雷電","Sword Dance":"劍舞","The Game":"遊戲開始","The Playing Field":"遊戲面板","The Queen's Waltz":"女王之舞",Ultimum:"次元終結",Uplift:"隆起"}},{locale:"ko",replaceSync:{"Aetherial Tear":"차원의 틈새","Great Dragon":"거대 드래곤",Halicarnassus:"할리카르나소스","Soul Reaper":"영혼 수확자"},replaceText:{"Aetherial Pull":"흡인","Aetherial Tear":"차원의 틈새","Cross Reaper":"사신의 낫","Dimensional Wave":"차원 파동","Frost Breath":"서리 숨결","Gusting Gouge":"칼날 돌풍","Holy Blur":"성스러운 안개","Holy Edge":"성스러운 칼날",Mindjack:"정신 장악","Panel Swap":"판 바꾸기","Place Dark Token":"죽음의 토큰 소환","Place Token":"토큰 소환",Ribbit:"개굴개굴!","Spellblade Blizzard III":"마법검 블리자가","Spellblade Fire III":"마법검 파이가","Spellblade Holy":"마법검 홀리","Spellblade Thunder III":"마법검 선더가","Sword Dance":"칼춤","The Game":"게임 시작","The Playing Field":"게임판","The Queen's Waltz":"여왕의 춤",Ultimum:"차원의 종언",Uplift:"융기"}}]},o3n_default=triggerSet;__add("04-sb/raid/o3n.txt",`0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
9.7 "Ribbit (avoid)" Ability { id: "2466", source: "Halicarnassus" } window 9.7,10
17.3 "Spellblade Thunder III" Ability { id: "2462", source: "Halicarnassus" }
22.4 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
31.4 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" } window 30,30
36.5 "Spellblade Blizzard III" Ability { id: "2461", source: "Halicarnassus" }
41.6 "Spellblade Fire III" Ability { id: "2460", source: "Halicarnassus" }
49.8 "Place Dark Token" Ability { id: "22FC", source: "Halicarnassus" }
61.9 "The Queen's Waltz (Sword Dance)" Ability { id: "246F", source: "Halicarnassus" } window 30,30
62.2 "Cross Reaper" Ability { id: "246B", source: "Soul Reaper" }
70.0 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
80.2 "The Game (symbols)" Ability { id: "246D", source: "Halicarnassus" }
89.4 "Panel Swap" Ability { id: "2304", source: "Halicarnassus" }
100.5 "The Queen's Waltz" Ability { id: "2471", source: "Halicarnassus" }
110.7 "Place Token" Ability { id: "22FB", source: "Halicarnassus" } window 30,30
126.7 "Frost Breath?" # Ability { id: "2476", source: "Great Dragon" }
128.8 "The Queen's Waltz (Uplift)" Ability { id: "2471", source: "Halicarnassus" }
133.9 "Spellblade Blizzard III" Ability { id: "2461", source: "Halicarnassus" }
134.7 "Frost Breath?" # Ability { id: "2476", source: "Great Dragon" }
139.0 "Spellblade Fire III" Ability { id: "2460", source: "Halicarnassus" }
142.8 "Frost Breath?" # Ability { id: "2476", source: "Great Dragon" }
143.7 "Spellblade Thunder III" Ability { id: "2462", source: "Halicarnassus" }
150.9 "Frost Breath?" # Ability { id: "2476", source: "Great Dragon" }
151.8 "Mindjack" Ability { id: "246[789A]", source: "Halicarnassus" } window 30,30
158.9 "The Queen's Waltz (Uplift)" Ability { id: "2471", source: "Halicarnassus" }
165.1 "Ribbit (avoid)" Ability { id: "2466", source: "Halicarnassus" }
172.2 "Place Dark Token" Ability { id: "22FC", source: "Halicarnassus" }
177.3 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
184.6 "Cross Reaper" Ability { id: "246B", source: "Soul Reaper" }
186.3 "Holy Edge" Ability { id: "2463", source: "Halicarnassus" }
190.4 "The Queen's Waltz (Uplift)" Ability { id: "2471", source: "Halicarnassus" }
202.4 "Aetherial Tear" Ability { id: "2474", source: "Halicarnassus" } window 202.4,5
206.5 "--untargetable--"
216.6 "Aetherial Pull" Ability { id: "2475", source: "Aetherial Tear" }
272.9 "Ultimum (Starry End)" # Ability { id: "2477", source: "Halicarnassus" }
300.0 "Panel Swap" Ability { id: "2304", source: "Halicarnassus" } window 150,10
305.1 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
313.3 "Ribbit (avoid)" Ability { id: "2466", source: "Halicarnassus" }
320.5 "The Game (symbols)" Ability { id: "246D", source: "Halicarnassus" }
329.6 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
334.7 "Mindjack" Ability { id: "246[789A]", source: "Halicarnassus" } window 30,30
338.6 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
340.4 "Spellblade Thunder III" Ability { id: "2462", source: "Halicarnassus" }
347.6 "Place Dark Token" Ability { id: "22FC", source: "Halicarnassus" }
360.0 "Gusting Gouge" Ability { id: "246C", source: "Soul Reaper" }
361.7 "Spellblade Blizzard III" Ability { id: "2461", source: "Halicarnassus" }
368.9 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
377.1 "Ribbit (take)" Ability { id: "2466", source: "Halicarnassus" } window 30,30
384.2 "The Game (toad)" Ability { id: "246D", source: "Halicarnassus" }
394.3 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
403.5 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
407.6 "Spellblade Fire III" Ability { id: "2460", source: "Halicarnassus" }
412.5 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
412.7 "The Queen's Waltz (Sword Dance)" Ability { id: "246F", source: "Halicarnassus" } window 30,30
421.8 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
430.0 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
438.2 "Ribbit (avoid)" Ability { id: "2466", source: "Halicarnassus" }
445.3 "The Game (symbols)" Ability { id: "246D", source: "Halicarnassus" }
454.4 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
459.6 "Mindjack" Ability { id: "246[789A]", source: "Halicarnassus" } window 30,30
463.5 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
465.3 "Spellblade Thunder III" Ability { id: "2462", source: "Halicarnassus" }
472.4 "Place Dark Token" Ability { id: "22FC", source: "Halicarnassus" }
484.8 "Gusting Gouge" Ability { id: "246C", source: "Soul Reaper" }
486.5 "Spellblade Blizzard III" Ability { id: "2461", source: "Halicarnassus" }
493.7 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
501.9 "Ribbit (take)" Ability { id: "2466", source: "Halicarnassus" } window 30,30
509.1 "The Game (toad)" Ability { id: "246D", source: "Halicarnassus" }
519.3 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
528.5 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
532.6 "Spellblade Fire III" Ability { id: "2460", source: "Halicarnassus" }
537.5 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
537.7 "The Queen's Waltz (Sword Dance)" Ability { id: "246F", source: "Halicarnassus" } window 30,30
546.8 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
555.0 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
563.2 "Ribbit (avoid)" Ability { id: "2466", source: "Halicarnassus" }
570.3 "The Game (symbols)" Ability { id: "246D", source: "Halicarnassus" }
579.5 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
584.6 "Mindjack" Ability { id: "246[789A]", source: "Halicarnassus" } window 30,30
588.5 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
590.3 "Spellblade Thunder III" Ability { id: "2462", source: "Halicarnassus" }
597.4 "Place Dark Token" Ability { id: "22FC", source: "Halicarnassus" }
609.9 "Gusting Gouge" Ability { id: "246C", source: "Soul Reaper" }
611.6 "Spellblade Blizzard III" Ability { id: "2461", source: "Halicarnassus" }
618.8 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
626.9 "Ribbit (take)" Ability { id: "2466", source: "Halicarnassus" } window 30,30
634.0 "The Game (toad)" Ability { id: "246D", source: "Halicarnassus" }
644.1 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
653.3 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
657.4 "Spellblade Fire III" Ability { id: "2460", source: "Halicarnassus" }
662.3 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
662.5 "The Queen's Waltz (Sword Dance)" Ability { id: "246F", source: "Halicarnassus" } window 30,30
671.7 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
679.9 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
688.0 "Ribbit (avoid)" Ability { id: "2466", source: "Halicarnassus" }
695.1 "The Game (symbols)" Ability { id: "246D", source: "Halicarnassus" }
704.3 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
709.4 "Mindjack" Ability { id: "246[789A]", source: "Halicarnassus" } window 30,30
713.3 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
715.0 "Spellblade Thunder III" Ability { id: "2462", source: "Halicarnassus" }
722.1 "Place Dark Token" Ability { id: "22FC", source: "Halicarnassus" }
734.6 "Gusting Gouge" Ability { id: "246C", source: "Soul Reaper" }
736.3 "Spellblade Blizzard III" Ability { id: "2461", source: "Halicarnassus" }
743.5 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
751.6 "Ribbit (take)" Ability { id: "2466", source: "Halicarnassus" } window 30,30
758.7 "The Game (toad)" Ability { id: "246D", source: "Halicarnassus" }
768.8 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
777.9 "Spellblade Holy" Ability { id: "22EF", source: "Halicarnassus" }
782.1 "Spellblade Fire III" Ability { id: "2460", source: "Halicarnassus" }
787.0 "Holy Blur" Ability { id: "2464", source: "Halicarnassus" }
787.2 "The Queen's Waltz (Sword Dance)" Ability { id: "246F", source: "Halicarnassus" } window 30,30
796.3 "Dimensional Wave" Ability { id: "2465", source: "Halicarnassus" }
804.5 "The Playing Field" Ability { id: "2300", source: "Halicarnassus" }
811.6 "The Game (enrage)" Ability { id: "246D", source: "Halicarnassus" }`);__add("04-sb/raid/o3n.ts",o3n_default);})();
