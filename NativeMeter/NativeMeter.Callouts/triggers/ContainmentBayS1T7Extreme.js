(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"ContainmentBayS1T7Extreme",zoneId:zone_id_default.ContainmentBayS1T7Extreme,timelineFile:"sephirot-ex.txt",initData:()=>({phase:1,pillarActive:!1}),timelineTriggers:[{id:"SephirotEx Tiferet",regex:/Tiferet/,beforeSeconds:4,suppressSeconds:5,response:Responses.aoe()},{id:"SephirotEx Triple Trial",regex:/Triple Trial/,beforeSeconds:4,response:Responses.tankCleave()},{id:"SephirotEx Ein Sof Rage",regex:/Ein Sof \(4 puddles\)/,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move to safe quadrant",de:"Beweg dich in den sicheren Quadranten",fr:"Allez dans le quart sur",cn:"移动到安全区域",ko:"안전한 지역으로 이동",tc:"移動到安全區域"}}},{id:"SephirotEx Ein Sof Ratzon",regex:/Ein Sof \(1 puddle\)/,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait toward puddle",de:"In Richtung Fläche ködern",fr:"Bait vers le puddle",cn:"靠近圈圈集合诱导AOE",ko:"장판 쪽으로 아인 유도",tc:"靠近圈圈集合誘導AOE"}}},{id:"SephirotEx Yesod Bait",regex:/Yesod/,beforeSeconds:6,alertText:(data,_matches,output)=>data.pillarActive?output.withPillar():output.noPillar(),outputStrings:{noPillar:{en:"Bait Yesod",de:"Yesod ködern",fr:"Attirez Yesod",cn:"集合诱导基盘碎击",ko:"예소드 붕괴 유도",tc:"集合誘導基盤碎擊"},withPillar:{en:"Bait Yesod inside puddle",de:"Yesod in die Fläche ködern",fr:"Attirez Yesod dans le puddle",cn:"圈圈内集合诱导基盘碎击",ko:"장판 안에 예소드 유도하기",tc:"圈圈內集合誘導基盤碎擊"}}},{id:"SephirotEx Pillar Activate",regex:/Pillar of Mercy 1/,beforeSeconds:10,run:data=>data.pillarActive=!0},{id:"SephirotEx Pillar Deactivate",regex:/Pillar of Mercy 3/,run:data=>data.pillarActive=!1}],triggers:[{id:"SephirotEx Main Tank",type:"Ability",netRegex:{id:"368",source:"Sephirot"},condition:(data,matches)=>data.mainTank!==matches.target,run:(data,matches)=>data.mainTank=matches.target},{id:"SephirotEx Chesed Buster",type:"StartsUsing",netRegex:{id:"1567",source:"Sephirot"},response:Responses.tankBuster()},{id:"SephirotEx Ain",type:"StartsUsing",netRegex:{id:"1569",source:"Sephirot",capture:!1},response:Responses.getBehind()},{id:"SephirotEx Ratzon Spread",type:"HeadMarker",netRegex:{id:["0046","0047"]},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"SephirotEx Fiendish Rage",type:"HeadMarker",netRegex:{id:"0048",capture:!1},condition:data=>data.phase===1,suppressSeconds:10,alertText:(data,_matches,output)=>data.me===data.mainTank?output.noStack():output.stack(),outputStrings:{noStack:{en:"Don't Stack!",de:"Nicht sammeln!",fr:"Ne vous packez pas !",cn:"别去分摊！",ko:"겹치면 안됨!",tc:"別去分攤！"},stack:{en:"Group Stacks",de:"In der Gruppe sammeln",fr:"Package en groupe",cn:"分组分摊",ko:"그룹 쉐어",tc:"分組分攤"}}},{id:"SephirotEx Da'at Spread",type:"StartsUsing",netRegex:{id:"1572",source:"Sephirot",capture:!1},response:Responses.spread()},{id:"SephirotEx Malkuth",type:"StartsUsing",netRegex:{id:"1582",source:"Sephirot",capture:!1},response:Responses.knockback()},{id:"SephirotEx Yesod Move",type:"StartsUsing",netRegex:{id:"157E",source:"Sephirot",capture:!1},suppressSeconds:2,response:Responses.moveAway("alarm")},{id:"SephirotEx Force Against Might",type:"GainsEffect",netRegex:{effectId:"3ED"},condition:conditions_default.targetIsYou(),alertText:(_data,matches,output)=>output.text({force:matches.effect}),run:(data,matches)=>data.force=matches.effectId,outputStrings:{text:{en:"Orange (${force})",de:"Orange (${force})",fr:"${force} Orange",ja:"自分に${force}",cn:"橙点名 ${force}",ko:"노랑 (${force})",tc:"橙點名 ${force}"}}},{id:"SephirotEx Force Against Magic",type:"GainsEffect",netRegex:{effectId:"3EE"},condition:conditions_default.targetIsYou(),alertText:(_data,matches,output)=>output.text({force:matches.effect}),run:(data,matches)=>data.force=matches.effectId,outputStrings:{text:{en:"Green (${force})",de:"Grün (${force})",fr:"${force} Vert",ja:"自分に${force}",cn:"绿点名 ${force}",ko:"초록 (${force})",tc:"綠點名 ${force}"}}},{id:"SephirotEx Gevurah Chesed",type:"StartsUsing",netRegex:{id:"1578",capture:!1},alertText:(data,_matches,output)=>data.force!==void 0?data.force==="3ED"?output.left():output.right():output.aoe(),outputStrings:{left:outputs_default.left,right:outputs_default.right,aoe:outputs_default.aoe}},{id:"SephirotEx Chesed Gevurah",type:"StartsUsing",netRegex:{id:"1579",capture:!1},alertText:(data,_matches,output)=>data.force!==void 0?data.force==="3EE"?output.left():output.right():output.aoe(),outputStrings:{left:outputs_default.left,right:outputs_default.right,aoe:outputs_default.aoe}},{id:"SephirotEx Fiendish Wail",type:"Ability",netRegex:{id:"1575",source:"Sephirot",capture:!1},alertText:(data,_matches,output)=>data.force==="3ED"||data.force===void 0&&data.role==="tank"?output.getTower():output.avoidTower(),outputStrings:{getTower:{en:"Get a tower",de:"Nimm einen Turm",fr:"Prenez une tour",cn:"踩塔",ko:"기둥 밟기",tc:"踩塔"},avoidTower:{en:"Avoid towers",de:"Turm meiden",fr:"Évitez les tours",cn:"不去踩塔",ko:"기둥 피하기",tc:"不去踩塔"}}},{id:"SephirotEx Da'at Tethers",type:"Tether",netRegex:{id:"0030",capture:!1},suppressSeconds:30,alertText:(data,_matches,output)=>data.force==="3EE"?output.magic():output.might(),outputStrings:{might:{en:"Get Away, Avoid Puddles + Tethers",de:"Geh weg, weiche Flächen und Verbindungen aus",fr:"Sortez, évitez les puddles et les liens",cn:"远离, 躲避圈圈 + 连线",ko:"멀리 떨어지고, 장판 + 선 피하기",tc:"遠離, 躲避圈圈 + 連線"},magic:{en:"Go Front; Get Tether",de:"Geh nach Vorne; Nimm eine Verbindung",fr:"Allez devant, prenez les liens",cn:"去前面; 接线",ko:"앞으로 가서 선 가져가기",tc:"去前面; 接線"}}},{id:"SephirotEx Force Against Lose",type:"LosesEffect",netRegex:{effectId:["3ED","3EE"],capture:!1},run:data=>delete data.force},{id:"SephirotEx Earth Shaker Collect",type:"HeadMarker",netRegex:{id:"0028"},run:(data,matches)=>{data.shakerTargets=data.shakerTargets??(data.shakerTargets=[]),data.shakerTargets.push(matches.target)}},{id:"SephirotEx Earth Shaker Call",type:"HeadMarker",netRegex:{id:"0028",capture:!1},delaySeconds:.5,suppressSeconds:1,alertText:(data,_matches,output)=>data.shakerTargets?.includes(data.me)?output.shakerTarget():output.shakerAvoid(),outputStrings:{shakerTarget:{en:"Earth Shaker (Max Melee)",de:"Erdstoß (Max Nahkampf)",fr:"Secousse (Max CàC)",cn:"大地摇动 (最远近战距离)",ko:"어스징 (칼끝딜 거리)",tc:"大地搖動 (最遠近戰距離)"},shakerAvoid:{en:"Avoid Earth Shakers",de:"Weiche Erdstoß aus",fr:"Évitez les secousses",cn:"躲避大地摇动",ko:"어스징 피하기",tc:"躲避大地搖動"}}},{id:"SephirotEx Earth Shaker Cleanup",type:"HeadMarker",netRegex:{id:"0028",capture:!1},delaySeconds:5,run:data=>delete data.shakerTargets},{id:"SephirotEx Storm of Words Revelation",type:"StartsUsing",netRegex:{id:"1583",source:"Storm of Words",capture:!1},alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Storm of Words",de:"Wörtersturm besiegen",fr:"Tuez Tempête de mots ou mourrez",cn:"击杀言语风暴!",ko:"신언의 폭풍 제거",tc:"擊殺言語風暴!"}}},{id:"SephirotEx Ascension",type:"HeadMarker",netRegex:{id:"003E",capture:!1},response:Responses.stackMarker()}],timelineReplace:[{locale:"de",replaceSync:{"Coronal Wind":"Koronalwind",Sephirot:"Sephirot","Storm Of Words":"Wörtersturm"},replaceText:{Tethers:"Verbindungen",spread:"verteilen",puddles:"Flächen","puddle(?!s)":"Fläche","Adds Spawn":"Adds erscheinen",Ascension:"Himmelfahrt",Chesed:"Chesed","Da'at":"Da'at","Earth Shaker":"Erdstoß","Ein Sof":"En Sof","Fiendish Rage":"Dämonischer Zorn","Fiendish Wail":"Dämonische Klage","Force Field":"Kraftfeld","Impact of Hod":"Macht von Hod","Life Force":"Lebenskraft",Malkuth:"Malkuth","Pillar of Mercy":"Pfeiler der Gnade","Pillar of Severity":"Pfeiler der Strenge",Ratzon:"Ratzon",Spirit:"Geist",Tiferet:"Tiferet","Triple Trial":"Tripel-Triade",Yesod:"Yesod"}},{locale:"fr",replaceSync:{"Coronal Wind":"vent coronaire",Sephirot:"Sephirot","Storm Of Words":"tempête de mots"},replaceText:{"Adds Spawn":"Apparition d'adds",Ascension:"Ascension",Chesed:"Chesed","Chesed Gevurah":"Chesed Gevurah","Da'at Tethers":"Liens Da'at","Da'at spread":"Dispersion Da'at","Earth Shaker":"Secousse","Ein Sof":"Ein Sof","Fiendish Rage":"Colère de Sephirot","Fiendish Wail":"Plainte de Sephirot","Force Field":"Champ de force","Impact of Hod":"Impact Hod","Life Force":"Force vitale",Malkuth:"Malkuth","Pillar of Mercy":"Pilier de la miséricorde","Pillar of Severity":"Pilier de la rigueur",Ratzon:"Ratzon",Spirit:"Esprit",Tiferet:"Tiferet","Triple Trial":"Triple coup",Yesod:"Yesod"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Coronal Wind":"コロナルウィンド",Sephirot:"セフィロト","Storm Of Words":"ストーム・オブ・ワード"},replaceText:{"Adds Spawn":"雑魚",Ascension:"アセンション","(?! )Chesed(?! )":"ケセド","Chesed Gevurah":"ケセド・ゲブラー","Da'at":"ダアト","Earth Shaker":"アースシェイカー","Ein Sof(?! )":"アイン・ソフ","Ein Sof Ohr":"アイン・ソフ・オウル","Fiendish Rage":"魔神の怒り","Fiendish Wail":"魔神の嘆き","Force Field":"フォースフィールド","Impact of Hod":"ホドインパクト","Life Force":"ライフフォース",Malkuth:"マルクト","Pillar of Mercy":"ピラー・オブ・メルシー","Pillar of Severity":"ピラー・オブ・セベリティ",Ratzon:"ラツォン","(?<= )spread":"散開",Spirit:"スピリット","(?<= )Tethers":"線",Tiferet:"ティファレト","Triple Trial":"トリプルブロー",Yesod:"イェソドクラッシュ"}},{locale:"cn",replaceSync:{"Coronal Wind":"冠状气流",Sephirot:"萨菲洛特","Storm Of Words":"言语风暴"},replaceText:{"puddle(?:s)?":"圈圈",spread:"散开",Tethers:"连线","Adds Spawn":"小怪出现",Ascension:"上升气流","Chesed(?! Gevurah)":"仁慈","Chesed Gevurah":"仁慈之严酷","Da'at":"知识","Earth Shaker":"大地摇动","Ein Sof(?! Ohr)":"无限","Ein Sof Ohr":"无限光","Fiendish Rage":"魔神之怒","Fiendish Wail":"魔神之叹","Force Field":"力场","Impact of Hod":"荣光撞击","Life Force":"生命领域",Malkuth:"王国","Pillar of Mercy":"慈悲之柱","Pillar of Severity":"严厉之柱",Ratzon:"意志",Spirit:"圣灵领域",Tiferet:"美丽","Triple Trial":"三重强击",Yesod:"基盘碎击"}},{locale:"tc",replaceSync:{"Coronal Wind":"冠狀氣流",Sephirot:"賽菲羅特","Storm Of Words":"言語風暴"},replaceText:{"puddle(?:s)?":"圈圈",spread:"散開",Tethers:"連線","Adds Spawn":"小怪出現",Ascension:"上升氣流","Chesed(?! Gevurah)":"仁慈","Chesed Gevurah":"嚴酷之仁慈","Da'at":"知識","Earth Shaker":"大地搖動","Ein Sof(?! Ohr)":"無限","Ein Sof Ohr":"無限光","Fiendish Rage":"魔神之怒","Fiendish Wail":"魔神之嘆","Force Field":"力場","Impact of Hod":"榮光撞擊","Life Force":"生命領域",Malkuth:"王國","Pillar of Mercy":"慈悲之柱","Pillar of Severity":"嚴厲之柱",Ratzon:"意志",Spirit:"聖靈領域",Tiferet:"美麗","Triple Trial":"三重強擊",Yesod:"基盤碎擊"}},{locale:"ko",replaceSync:{"Coronal Wind":"관상기류",Sephirot:"세피로트","Storm Of Words":"신언의 폭풍"},replaceText:{"puddle(?:s)?":"장판","Adds Spawn":"쫄 등장",Ascension:"승천","Chesed(?! Gevurah)":"헤세드","Chesed Gevurah":"헤세드 게부라","Da'at spread":"다아트 산개","Da'at Tethers":"다아트 선","Earth Shaker":"요동치는 대지","Ein Sof(?! Ohr)":"아인 소프","Ein Sof Ohr":"아인 소프 오르","Fiendish Rage":"마신의 분노","Fiendish Wail":"마신의 탄식","Force Field":"역장","Impact of Hod":"호드 대충격","Life Force":"생명의 권능",Malkuth:"말쿠트","Pillar of Mercy":"자비의 기둥","Pillar of Severity":"준엄의 기둥",Ratzon:"라촌",Spirit:"성령의 은사",Tiferet:"티페레트","Triple Trial":"삼중 강타",Yesod:"예소드 붕괴"}}]},sephirot_ex_default=triggerSet;__add("03-hw/trial/sephirot-ex.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
7.1 "Triple Trial" Ability { id: "1566", source: "Sephirot" } window 7.1,5
11.2 "Tiferet" Ability { id: "1568", source: "Sephirot" }
17.4 "Tiferet" Ability { id: "1568", source: "Sephirot" }
21.6 "Triple Trial" Ability { id: "1566", source: "Sephirot" }
25.6 "Ein Sof (4 puddles)" Ability { id: "156E", source: "Sephirot" }
29.7 "Tiferet" Ability { id: "1568", source: "Sephirot" }
38.3 "Fiendish Rage 1" Ability { id: "156D", source: "Sephirot" }
42.0 "Fiendish Rage 2" Ability { id: "156D", source: "Sephirot" }
49.2 "Tiferet" Ability { id: "1568", source: "Sephirot" }
53.3 "Tiferet" Ability { id: "1568", source: "Sephirot" }
59.4 "Chesed" Ability { id: "1567", source: "Sephirot" } window 20,20
61.6 "Triple Trial" Ability { id: "1566", source: "Sephirot" }
67.7 "Ein Sof (1 puddle)" Ability { id: "156E", source: "Sephirot" }
70.9 "Tiferet" Ability { id: "1568", source: "Sephirot" }
81.3 "Ratzon" # Ability { id: "156B", source: "Sephirot" }
85.5 "Tiferet" Ability { id: "1568", source: "Sephirot" }
89.6 "Tiferet" Ability { id: "1568", source: "Sephirot" }
95.7 "Chesed" Ability { id: "1567", source: "Sephirot" } window 20,20
97.9 "Triple Trial" Ability { id: "1566", source: "Sephirot" }
101.9 "Ein Sof (4 puddles)" Ability { id: "156E", source: "Sephirot" }
106.0 "Tiferet" Ability { id: "1568", source: "Sephirot" }
114.6 "Fiendish Rage 1" Ability { id: "156D", source: "Sephirot" }
118.3 "Fiendish Rage 2" Ability { id: "156D", source: "Sephirot" }
125.5 "Tiferet" Ability { id: "1568", source: "Sephirot" }
129.6 "Tiferet" Ability { id: "1568", source: "Sephirot" }
135.7 "Chesed" Ability { id: "1567", source: "Sephirot" } window 20,20
137.9 "Triple Trial" Ability { id: "1566", source: "Sephirot" }
144.0 "Ein Sof (1 puddle)" Ability { id: "156E", source: "Sephirot" }
147.2 "Tiferet" Ability { id: "1568", source: "Sephirot" }
157.6 "Ratzon" # Ability { id: "156B", source: "Sephirot" }
161.8 "Tiferet" Ability { id: "1568", source: "Sephirot" }
165.9 "Tiferet" Ability { id: "1568", source: "Sephirot" }
172.0 "Chesed" Ability { id: "1567", source: "Sephirot" } window 20,20 jump 95.7
174.2 "Triple Trial"
178.2 "Ein Sof (4 puddles)"
182.3 "Tiferet"
190.9 "Fiendish Rage 1"
194.6 "Fiendish Rage 2"
201.8 "Tiferet"
205.9 "Tiferet"
500.0 "--sync--" NameToggle { name: "Sephirot", toggle: "00" } window 500,0
1000.0 "Ein Sof Ohr" Ability { id: "1571", source: "Sephirot" } window 1000,5
1013.2 "Yesod" Ability { id: "157E", source: "Sephirot" } window 30,30
1016.2 "Force Field" Ability { id: "1587", source: "Sephirot" }
1028.4 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1029.0 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1034.6 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1042.7 "Da'at Tethers" duration 5 #Ability { id: "1574", source: "Sephirot" }
1053.3 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1060.3 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1060.9 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1068.4 "Earth Shaker" Ability { id: "157D", source: "Sephirot" }
1070.1 "Yesod" Ability { id: "157E", source: "Sephirot" } window 20,20
1077.7 "Da'at spread" duration 3.2 #Ability { id: "1573", source: "Sephirot" }
1085.1 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1092.2 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1092.9 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1101.0 "Pillar of Mercy 1" Ability { id: "1580", source: "Sephirot" }
1101.3 "Yesod" Ability { id: "157E", source: "Sephirot" } window 20,20
1106.2 "Pillar of Mercy 2" Ability { id: "1580", source: "Sephirot" }
1110.1 "Pillar of Mercy 3" Ability { id: "1580", source: "Sephirot" }
1119.3 "Earth Shaker" Ability { id: "157D", source: "Sephirot" }
1128.8 "Da'at spread" duration 3.2 #Ability { id: "1573", source: "Sephirot" }
1129.7 "Yesod" Ability { id: "157E", source: "Sephirot" } window 20,20
1136.1 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1143.2 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1143.8 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1149.4 "Malkuth" Ability { id: "1582", source: "Sephirot" } window 30,30
1150.5 "Adds Spawn" AddedCombatant { name: "Storm Of Words" }
1158.7 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1159.3 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1164.9 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1166.5 "Yesod" Ability { id: "157E", source: "Sephirot" }
1172.2 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1172.8 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1185.8 "Yesod" Ability { id: "157E", source: "Sephirot" }
1188.4 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1189.0 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1191.6 "Pillar of Severity" Ability { id: "1585", source: "Sephirot" }
1195.3 "Impact of Hod" Ability { id: "172C", source: "Sephirot" }
1199.7 "Ascension" Ability { id: "1584", source: "Coronal Wind" }
1210.4 "Yesod" Ability { id: "157E", source: "Sephirot" } window 30,30
1213.5 "Force Field" Ability { id: "1587", source: "Sephirot" }
1225.7 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1226.3 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1231.9 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1240.0 "Da'at Tethers" duration 5 #Ability { id: "1574", source: "Sephirot" }
1250.6 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1257.6 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1258.2 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1265.7 "Earth Shaker" Ability { id: "157D", source: "Sephirot" }
1267.4 "Yesod" Ability { id: "157E", source: "Sephirot" } window 20,20
1275.0 "Da'at spread" duration 3.2 #Ability { id: "1573", source: "Sephirot" }
1282.4 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1289.5 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1290.2 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1298.3 "Pillar of Mercy 1" Ability { id: "1580", source: "Sephirot" }
1298.6 "Yesod" Ability { id: "157E", source: "Sephirot" } window 20,20
1303.5 "Pillar of Mercy 2" Ability { id: "1580", source: "Sephirot" }
1307.4 "Pillar of Mercy 3" Ability { id: "1580", source: "Sephirot" }
1316.6 "Earth Shaker" Ability { id: "157D", source: "Sephirot" }
1326.1 "Da'at spread" duration 3.2 #Ability { id: "1573", source: "Sephirot" }
1327.0 "Yesod" Ability { id: "157E", source: "Sephirot" } window 20,20
1333.4 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1340.5 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1341.1 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1346.7 "Malkuth" Ability { id: "1582", source: "Sephirot" }
1347.8 "Adds Spawn" AddedCombatant { name: "Storm Of Words" }
1356.0 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1356.6 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1362.2 "Fiendish Wail" Ability { id: "1576", source: "Sephirot" }
1363.8 "Yesod" Ability { id: "157E", source: "Sephirot" }
1369.5 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1370.1 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1382.9 "Yesod" Ability { id: "157E", source: "Sephirot" }
1385.7 "Chesed Gevurah" Ability { id: ["1578", "1579"], source: "Sephirot" }
1386.3 "Life Force + Spirit" Ability { id: ["157A", "157B"], source: "Sephirot" }
1388.9 "Pillar of Severity" Ability { id: "1585", source: "Sephirot" }
1392.6 "Impact of Hod" Ability { id: "172C", source: "Sephirot" }
1397.0 "Pillar of Severity Enrage" Ability { id: "1585", source: "Sephirot" }`);__add("03-hw/trial/sephirot-ex.ts",sephirot_ex_default);})();
