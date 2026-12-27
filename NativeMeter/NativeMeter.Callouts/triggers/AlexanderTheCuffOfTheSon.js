(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheCuffOfTheSon",zoneId:zone_id_default.AlexanderTheCuffOfTheSon,timelineFile:"a6n.txt",timelineTriggers:[{id:"A6N Mind Blast",regex:/Mind Blast/,beforeSeconds:4,response:Responses.aoe()},{id:"A6N Brute Force",regex:/Brute Force/,beforeSeconds:4,condition:data=>data.role==="tank"||data.role==="healer"||data.job==="BLU",response:Responses.miniBuster()},{id:"A6N Magicked Mark",regex:/Magicked Mark/,beforeSeconds:4,condition:data=>data.role==="tank"||data.role==="healer"||data.job==="BLU",response:Responses.miniBuster()}],triggers:[{id:"A6N Minefield",type:"StartsUsing",netRegex:{source:"Blaster",id:"170D",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.avoidMines(),outputStrings:{avoidMines:{en:"Avoid Mines",de:"Mienen vermeiden",fr:"Évitez les mines",ja:"地雷を踏まない",cn:"躲开地雷",ko:"지뢰 피하기",tc:"躲開地雷"}}},{id:"A6N Supercharge",type:"StartsUsing",netRegex:{source:"Blaster Mirage",id:"1713",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dodge Mirage Charge",de:"Superladung ausweichen",fr:"Esquivez la charge de la réplique",ja:"スーパーチャージを避ける",cn:"躲开冲锋",ko:"환영 돌진 피하기",tc:"躲開衝鋒"}}},{id:"A6N Low Arithmeticks",type:"GainsEffect",netRegex:{effectId:"3FD"},condition:conditions_default.targetIsYou(),suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go High",de:"Geh Hoch",fr:"Allez en haut",ja:"高い床に乗る",cn:"去高地",ko:"높은곳으로",tc:"去高地"}}},{id:"A6N High Arithmeticks",type:"GainsEffect",netRegex:{effectId:"3FE"},condition:conditions_default.targetIsYou(),suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go Low",de:"Geh Runter",fr:"Allez en bas",ja:"低い床に乗る",cn:"去低地",ko:"낮은곳으로",tc:"去低地"}}},{id:"A6N Bio-arithmeticks",type:"StartsUsing",netRegex:{source:"Swindler",id:"171F",capture:!1},response:Responses.aoe()},{id:"A6N Enumeration",type:"HeadMarker",netRegex:{id:["0040","0041","0042"]},infoText:(data,matches,output)=>{let count=2+parseInt(matches.id,16)-parseInt("0040",16);return output.text({player:data.party.member(matches.target),count})},outputStrings:{text:{en:"${player}: ${count}",de:"${player}: ${count}",fr:"${player}: ${count}",ja:"${player}: ${count}",cn:"${player}: ${count}",ko:"${player}: ${count}",tc:"${player}: ${count}"}}},{id:"A6N Super Cyclone",type:"StartsUsing",netRegex:{source:"Vortexer",id:"1728",capture:!1},response:Responses.knockback()},{id:"A6N Ultra Flash",type:"StartsUsing",netRegex:{source:"Vortexer",id:"1722",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hide Behind Ice",de:"Hinter dem Eis verstecken",fr:"Cachez-vous derrière la glace",ja:"氷柱の後ろに",cn:"躲在冰柱之后",ko:"얼음 뒤에 숨기",tc:"躲在冰柱之後"}}},{id:"A6N Ice Marker",type:"HeadMarker",netRegex:{id:"0043"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Ice: Freeze Tornado",de:"Eis: Tornado einfrieren",fr:"Glace : Gelez la tornade",ja:"氷柱: 竜巻を凍結",cn:"冰点名: 冻结龙卷风",ko:"얼음: 물기둥 얼리기",tc:"冰點名: 凍結龍捲風"}}},{id:"A6N Compressed Water Initial",type:"GainsEffect",netRegex:{effectId:"3FF"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Water on YOU",de:"Wasser auf DIR",fr:"Eau sur VOUS",ja:"自分に水",cn:"水点名",ko:"물징 대상자",tc:"水點名"}}},{id:"A6N Compressed Water Explode",type:"GainsEffect",netRegex:{effectId:"3FF"},condition:conditions_default.targetIsYou(),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop Water Soon",de:"Gleich Wasser ablegen",fr:"Déposez l'eau bientôt",ja:"水来るよ",cn:"即将水分摊",ko:"곧 물징 폭발",tc:"即將水分攤"}}}],timelineReplace:[{locale:"en",replaceText:{"Single Buster/Double Buster/Rocket Drill":"Buster/Drill"}},{locale:"de",replaceSync:{"Blaster(?! Mirage)":"Blaster","Blaster Mirage":"Blaster-Replikant",Brawler:"Blechbrecher","Machinery Bay 67":"Kampfmaschinen-Baracke 67","Machinery Bay 68":"Kampfmaschinen-Baracke 68","Machinery Bay 69":"Kampfmaschinen-Baracke 69","Machinery Bay 70":"Kampfmaschinen-Baracke 70",Swindler:"Schwindler",Vortexer:"Wirbler"},replaceText:{"--unseal--":"--öffnen--",Attachment:"Anlegen","Ballistic Missile":"Ballistische Rakete","Bio-Arithmeticks":"Biomathematik","Brute Force":"Brutaler Schlag","Crashing Wave":"Brechende Welle","Earth Missile":"Erd-Geschoss","Elemental Jammer":"Elementarstörer",Enumeration:"Zählen",Height:"Nivellierung","Ice Missile":"Eisgeschoss","Magicked Mark":"Magiegeschoss","Mind Blast":"Geiststoß",Mirage:"Illusion","Super Cyclone":"Superzyklon","Ultra Flash":"Ultrablitz",Minefield:"Minenfeld",Supercharge:"Superladung","Single Buster":"Einzelsprenger","Double Buster":"Doppelsprenger","Rocket Drill":"Raketenbohrer"}},{locale:"fr",replaceSync:{"Blaster(?! Mirage)":"Fracasseur","Blaster Mirage":"réplique du Fracasseur",Brawler:"Bagarreur","Machinery Bay 67":"Hangar d'armement HA-67","Machinery Bay 68":"Hangar d'armement HA-68","Machinery Bay 69":"Hangar d'armement HA-69","Machinery Bay 70":"Hangar d'armement HA-70",Swindler:"Arnaqueur",Vortexer:"Tourbillonneur"},replaceText:{"--unseal--":"--descellement--",Attachment:"Extension","Ballistic Missile":"Missiles balistiques","Bio-Arithmeticks":"Biomathématiques","Brute Force":"Force brute","Crashing Wave":"Vague percutante","Earth Missile":"Missile de terre","Elemental Jammer":"Grippage élémentaire",Enumeration:"Compte",Height:"Dénivellation","Ice Missile":"Missile de glace","Magicked Mark":"Tir magique","Mind Blast":"Explosion mentale",Mirage:"Mirage","Super Cyclone":"Super cyclone","Ultra Flash":"Ultraflash",Minefield:"Champ de mines",Supercharge:"Super charge","Single Buster/Double Buster/Rocket Drill":"Réacteur/Foreuse"}},{locale:"ja",replaceSync:{"Blaster(?! Mirage)":"ブラスター","Blaster Mirage":"ブラスター・ミラージュ",Brawler:"ブロウラー","Machinery Bay 67":"第67機工兵格納庫","Machinery Bay 68":"第68機工兵格納庫","Machinery Bay 69":"第69機工兵格納庫","Machinery Bay 70":"第70機工兵格納庫",Swindler:"スウィンドラー",Vortexer:"ボルテッカー"},replaceText:{"--unseal--":"--エリア開放--",Attachment:"アタッチメント","Ballistic Missile":"ミサイル発射","Bio-Arithmeticks":"生命計算術","Brute Force":"ブルートパンチ","Crashing Wave":"クラッシュウェーブ","Earth Missile":"アースミサイル","Elemental Jammer":"エレメンタルジャミング",Enumeration:"カウント",Height:"ハイト","Ice Missile":"アイスミサイル","Magicked Mark":"マジックショット","Mind Blast":"マインドブラスト",Mirage:"ミラージュシステム","Super Cyclone":"スーパーサイクロン","Ultra Flash":"ウルトラフラッシュ",Minefield:"地雷散布",Supercharge:"スーパーチャージ","Single Buster":"バスターアタック","Double Buster":"ダブルバスターアタック","Rocket Drill":"ロケットドリル"}},{locale:"cn",replaceSync:{"Blaster(?! Mirage)":"爆破者","Blaster Mirage":"爆破者幻象",Brawler:"争斗者","Machinery Bay 67":"第67机工兵仓库","Machinery Bay 68":"第68机工兵仓库","Machinery Bay 69":"第69机工兵仓库","Machinery Bay 70":"第70机工兵仓库",Swindler:"欺诈者",Vortexer:"环旋者"},replaceText:{"--unseal--":"--解除封锁--",Attachment:"配件更换","Ballistic Missile":"导弹发射","Bio-Arithmeticks":"生命计算术","Brute Force":"残暴铁拳","Crashing Wave":"冲击波","Earth Missile":"大地导弹","Elemental Jammer":"元素干扰",Enumeration:"计数",Height:"高度算术","Ice Missile":"寒冰导弹","Magicked Mark":"魔力射击","Mind Blast":"精神冲击",Mirage:"幻影系统","Super Cyclone":"超级气旋","Ultra Flash":"究极闪光",Minefield:"地雷散布",Supercharge:"超突击","Single Buster":"破坏炮击","Double Buster":"双重破坏炮击","Rocket Drill":"火箭飞钻"}},{locale:"tc",replaceSync:{"Blaster(?! Mirage)":"爆破者","Blaster Mirage":"爆破者幻象",Brawler:"爭鬥者","Machinery Bay 67":"第67機工兵倉庫","Machinery Bay 68":"第68機工兵倉庫","Machinery Bay 69":"第69機工兵倉庫","Machinery Bay 70":"第70機工兵倉庫",Swindler:"欺詐者",Vortexer:"環旋者"},replaceText:{"--unseal--":"--解除封鎖--",Attachment:"配件更換","Ballistic Missile":"導彈發射","Bio-Arithmeticks":"生命計算術","Brute Force":"殘暴鐵拳","Crashing Wave":"衝擊波","Earth Missile":"大地導彈","Elemental Jammer":"元素干擾",Enumeration:"計數",Height:"高度算術","Ice Missile":"寒冰導彈","Magicked Mark":"魔力射擊","Mind Blast":"精神衝擊",Mirage:"幻影系統","Super Cyclone":"超級颶風","Ultra Flash":"究極閃光",Minefield:"地雷散佈",Supercharge:"超突擊","Single Buster":"破壞砲擊","Double Buster":"雙重破壞砲擊","Rocket Drill":"火箭飛鑽"}},{locale:"ko",replaceSync:{"Blaster(?! Mirage)":"폭파자","Blaster Mirage":"폭파자의 환영",Brawler:"폭격자","Machinery Bay 67":"제67기공병 격납고","Machinery Bay 68":"제68기공병 격납고","Machinery Bay 69":"제69기공병 격납고","Machinery Bay 70":"제70기공병 격납고",Swindler:"조작자",Vortexer:"교반자"},replaceText:{"--unseal--":"--봉인 해제--",Attachment:"무기 장착","Ballistic Missile":"미사일 발사","Bio-Arithmeticks":"생명계산술","Brute Force":"폭력적인 주먹","Crashing Wave":"충격의 파도","Earth Missile":"대지 미사일","Elemental Jammer":"원소 간섭",Enumeration:"계산",Height:"고도","Ice Missile":"얼음 미사일","Magicked Mark":"마법 사격","Mind Blast":"정신파괴",Mirage:"환영 시스템","Super Cyclone":"대형 돌개바람","Ultra Flash":"초섬광",Minefield:"지뢰 살포",Supercharge:"강력 돌진","Single Buster":"한손 버스터","Double Buster":"양손 버스터","Rocket Drill":"한손 드릴"}}]},a6n_default=triggerSet;__add("03-hw/raid/a6n.txt",`0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6B7" } window 1,0
6.8 "Brute Force" Ability { id: "170A", source: "Blaster" } window 6.8,5
10.9 "Mind Blast" Ability { id: "170B", source: "Blaster" }
15.0 "Ballistic Missile" Ability { id: "15F4", source: "Blaster" }
19.1 "Brute Force" Ability { id: "170A", source: "Blaster" }
20.0 "Minefield" Ability { id: "170D", source: "Blaster" }
29.2 "Brute Force" Ability { id: "170A", source: "Blaster" }
33.3 "Mind Blast" Ability { id: "170B", source: "Blaster" }
42.5 "Mirage" Ability { id: "1712", source: "Blaster Mirage" } window 15,15
48.7 "Supercharge" # Ability { id: "1713", source: "Blaster Mirage" }
53.8 "Mind Blast" Ability { id: "170B", source: "Blaster" }
61.9 "Brute Force" Ability { id: "170A", source: "Blaster" } jump 6.8
66.0 "Mind Blast"
70.1 "Ballistic Missile"
74.2 "Brute Force"
75.1 "Minefield"
84.3 "Brute Force"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6B8" } window 1000,0
1008.7 "Magicked Mark" Ability { id: "1715", source: "Brawler" } window 8.7,5
1010.8 "Attachment" Ability { id: "1601", source: "Brawler" }
1017.0 "Single Buster/Double Buster/Rocket Drill" Ability { id: ["1717", "1718", "1719"], source: "Brawler" }
1022.1 "Magicked Mark" Ability { id: "1715", source: "Brawler" }
1024.2 "Attachment" Ability { id: "1601", source: "Brawler" } window 5,5
1030.3 "Single Buster/Double Buster/Rocket Drill" Ability { id: ["1717", "1718", "1719"], source: "Brawler" }
1035.4 "Magicked Mark" Ability { id: "1715", source: "Brawler" } jump 1022.1
1037.5 "Attachment"
1043.6 "Single Buster/Double Buster/Rocket Drill"
1048.7 "Magicked Mark"
1050.8 "Attachment"
1057.1 "Single Buster/Double Buster/Rocket Drill"
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6B9" } window 2000,0
2006.5 "Magicked Mark" Ability { id: "171B", source: "Swindler" }
2015.6 "Height" Ability { id: "171C", source: "Swindler" } window 15.6,20
2018.8 "Magicked Mark" Ability { id: "171B", source: "Swindler" }
2026.9 "Bio-Arithmeticks" Ability { id: "171F", source: "Swindler" }
2029.0 "Magicked Mark" Ability { id: "171B", source: "Swindler" }
2034.0 "Enumeration" Ability { id: "171E", source: "Swindler" } window 20,20
2039.1 "Magicked Mark" Ability { id: "171B", source: "Swindler" }
2044.2 "Bio-Arithmeticks" Ability { id: "171F", source: "Swindler" }
2052.4 "Magicked Mark" Ability { id: "171B", source: "Swindler" } jump 2006.5
2061.5 "Height"
2064.7 "Magicked Mark"
2072.8 "Bio-Arithmeticks"
2074.9 "Magicked Mark"
2079.9 "Enumeration"
3000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6BA" } window 3000,0
3007.3 "Brute Force" Ability { id: "1721", source: "Vortexer" } window 7.3,5
3017.4 "Elemental Jammer" Ability { id: "161B", source: "Vortexer" }
3019.5 "Ballistic Missile" Ability { id: "1622", source: "Vortexer" }
3023.6 "Brute Force" Ability { id: "1721", source: "Vortexer" }
3025.5 "Earth Missile" Ability { id: "1726", source: "Vortexer" }
3031.7 "Super Cyclone" Ability { id: "1728", source: "Vortexer" } window 15,15
3039.1 "Crashing Wave" Ability { id: "1724", source: "Vortexer" }
3040.9 "Brute Force" Ability { id: "1721", source: "Vortexer" }
3047.0 "Ballistic Missile" Ability { id: "1622", source: "Vortexer" }
3052.3 "Ice Missile" Ability { id: "1727", source: "Vortexer" }
3059.1 "Super Cyclone" Ability { id: "1728", source: "Vortexer" }
3065.3 "Brute Force" Ability { id: "1721", source: "Vortexer" }
3080.4 "Ultra Flash" Ability { id: "1722", source: "Vortexer" } window 30,30
3082.5 "Brute Force" Ability { id: "1721", source: "Vortexer" } jump 3007.3
3092.6 "Elemental Jammer"
3094.7 "Ballistic Missile"
3098.8 "Brute Force"
3100.7 "Earth Missile"
3106.9 "Super Cyclone"`);__add("03-hw/raid/a6n.ts",a6n_default);})();
