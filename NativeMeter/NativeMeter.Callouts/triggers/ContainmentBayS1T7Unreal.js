(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"ContainmentBayS1T7Unreal",zoneId:zone_id_default.ContainmentBayS1T7Unreal,timelineFile:"sephirot-un.txt",initData:()=>({phase:1,pillarActive:!1}),timelineTriggers:[{id:"SephirotUn Tiferet",regex:/Tiferet/,beforeSeconds:4,suppressSeconds:5,response:Responses.aoe()},{id:"SephirotUn Triple Trial",regex:/Triple Trial/,beforeSeconds:4,response:Responses.tankCleave()},{id:"SephirotUn Ein Sof Rage",regex:/Ein Sof \(4 puddles\)/,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move to safe quadrant",de:"Beweg dich in den sicheren Quadranten",fr:"Allez sur un quart safe",ja:"安置へ移動",cn:"移动到安全区域",ko:"안전한 지역으로 이동",tc:"移動到安全區域"}}},{id:"SephirotUn Ein Sof Ratzon",regex:/Ein Sof \(1 puddle\)/,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait toward puddle",de:"In Richtung Fläche ködern",fr:"Attendez devant la zone au sol",ja:"緑ドームの方へ誘導",cn:"靠近圈圈集合诱导AOE",ko:"장판 쪽으로 아인 유도",tc:"靠近圈圈集合誘導AOE"}}},{id:"SephirotUn Yesod Bait",regex:/Yesod/,beforeSeconds:6,alertText:(data,_matches,output)=>data.pillarActive?output.withPillar():output.noPillar(),outputStrings:{noPillar:{en:"Bait Yesod",de:"Yesod ködern",fr:"Attirez Yesod",ja:"イェソドクラッシュ誘導",cn:"集合诱导基盘碎击",ko:"예소드 붕괴 유도",tc:"集合誘導基盤碎擊"},withPillar:{en:"Bait Yesod inside puddle",de:"Yesod in die Fläche ködern",fr:"Attirez Yesod dans une zone au sol",ja:"青いサークルの中でイェソドクラッシュ誘導",cn:"圈圈内集合诱导基盘碎击",ko:"장판 안에 예소드 유도하기",tc:"圈圈內集合誘導基盤碎擊"}}},{id:"SephirotUn Pillar Activate",regex:/Pillar of Mercy 1/,beforeSeconds:10,run:data=>data.pillarActive=!0},{id:"SephirotUn Pillar Deactivate",regex:/Pillar of Mercy 3/,run:data=>data.pillarActive=!1}],triggers:[{id:"SephirotUn Main Tank",type:"Ability",netRegex:{id:"368",source:"Sephirot"},condition:(data,matches)=>data.mainTank!==matches.target,run:(data,matches)=>data.mainTank=matches.target},{id:"SephirotUn Chesed Buster",type:"StartsUsing",netRegex:{id:"7694",source:"Sephirot"},response:Responses.tankBuster()},{id:"SephirotUn Ein",type:"StartsUsing",netRegex:{id:"7696",source:"Sephirot",capture:!1},response:Responses.getBehind()},{id:"SephirotUn Ratzon Spread",type:"HeadMarker",netRegex:{id:["0046","0047"]},condition:conditions_default.targetIsYou(),infoText:(_data,matches,output)=>matches.id==="0046"?output.green():output.purple(),outputStrings:{purple:{en:"Purple spread",de:"Lila verteilen",fr:"Violet écartez-vous",ja:"紫散会",cn:"紫圈分散",ko:"보라색 징 산개",tc:"紫圈分散"},green:{en:"Green spread",de:"Grün verteilen",fr:"Vert écartez-vous",ja:"緑散会",cn:"绿圈分散",ko:"초록색 징 산개",tc:"綠圈分散"}}},{id:"SephirotUn Fiendish Rage",type:"HeadMarker",netRegex:{id:"0048",capture:!1},condition:data=>data.phase===1,suppressSeconds:10,alertText:(data,_matches,output)=>data.me===data.mainTank?output.noStack():output.stack(),outputStrings:{noStack:{en:"Don't Stack!",de:"Nicht sammeln!",fr:"Ne vous packez pas !",ja:"頭割りに参加しないで",cn:"不要重合！",ko:"겹치면 안됨!",tc:"不要重合！"},stack:{en:"Group Stacks",de:"In der Gruppe sammeln",fr:"Package en groupe",ja:"グループ頭割り",cn:"分组集合",ko:"그룹 쉐어",tc:"分組集合"}}},{id:"SephirotUn Da'at Spread",type:"StartsUsing",netRegex:{id:"769F",source:"Sephirot",capture:!1},response:Responses.spread()},{id:"SephirotUn Malkuth",type:"StartsUsing",netRegex:{id:"76AF",source:"Sephirot",capture:!1},response:Responses.knockback()},{id:"SephirotUn Yesod Move",type:"StartsUsing",netRegex:{id:"76AB",source:"Sephirot",capture:!1},suppressSeconds:2,response:Responses.moveAway("alarm")},{id:"SephirotUn Force Against Might",type:"GainsEffect",netRegex:{effectId:"3ED"},condition:conditions_default.targetIsYou(),alertText:(_data,matches,output)=>output.text({force:matches.effect}),run:(data,matches)=>data.force=matches.effectId,outputStrings:{text:{en:"Orange (${force})",de:"Orange (${force})",fr:"${force} Orange",ja:"自分に${force}",cn:"橙点名 (${force})",ko:"노랑 (${force})",tc:"橙點名 (${force})"}}},{id:"SephirotUn Force Against Magic",type:"GainsEffect",netRegex:{effectId:"3EE"},condition:conditions_default.targetIsYou(),alertText:(_data,matches,output)=>output.text({force:matches.effect}),run:(data,matches)=>data.force=matches.effectId,outputStrings:{text:{en:"Green (${force})",de:"Grün (${force})",fr:"${force} Vert",ja:"自分に${force}",cn:"绿点名 (${force})",ko:"초록 (${force})",tc:"綠點名 (${force})"}}},{id:"SephirotUn Gevurah Chesed",type:"StartsUsing",netRegex:{id:"76A5",capture:!1},alertText:(data,_matches,output)=>data.force!==void 0?data.force==="3ED"?output.left():output.right():output.aoe(),outputStrings:{left:outputs_default.left,right:outputs_default.right,aoe:outputs_default.aoe}},{id:"SephirotUn Chesed Gevurah",type:"StartsUsing",netRegex:{id:"76A6",capture:!1},alertText:(data,_matches,output)=>data.force!==void 0?data.force==="3EE"?output.left():output.right():output.aoe(),outputStrings:{left:outputs_default.left,right:outputs_default.right,aoe:outputs_default.aoe}},{id:"SephirotUn Fiendish Wail",type:"Ability",netRegex:{id:"76A2",source:"Sephirot",capture:!1},alertText:(data,_matches,output)=>data.force==="3ED"||data.force===void 0&&data.role==="tank"?output.getTower():output.avoidTower(),outputStrings:{getTower:{en:"Get a tower",de:"Nimm einen Turm",fr:"Prenez une tour",ja:"塔を踏む",cn:"踩塔",ko:"기둥 밟기",tc:"踩塔"},avoidTower:{en:"Avoid towers",de:"Turm meiden",fr:"Évitez les tours",ja:"塔から離れる",cn:"躲塔",ko:"기둥 피하기",tc:"躲塔"}}},{id:"SephirotUn Da'at Tethers",type:"Tether",netRegex:{id:"0030",capture:!1},suppressSeconds:30,alertText:(data,_matches,output)=>data.force==="3EE"?output.magic():output.might(),outputStrings:{might:{en:"Get Away, Avoid Puddles + Tethers",de:"Geh weg, weiche Flächen und Verbindungen aus",fr:"Éloignez-vous, Évitez les zones au sol et les liens",ja:"離れる、AOEと線回避",cn:"远离, 躲避圈圈 + 连线",ko:"멀리 떨어지고, 장판 + 선 피하기",tc:"遠離, 躲避圈圈 + 連線"},magic:{en:"Go Front; Get Tether",de:"Geh nach Vorne; Nimm eine Verbindung",fr:"Allez devant puis prenez les liens",ja:"前へ、線取り",cn:"去前面; 接线",ko:"앞으로 가서 선 가져가기",tc:"去前面; 接線"}}},{id:"SephirotUn Force Against Lose",type:"LosesEffect",netRegex:{effectId:["3ED","3EE"],capture:!1},run:data=>delete data.force},{id:"SephirotUn Earth Shaker Collect",type:"HeadMarker",netRegex:{id:"0028"},run:(data,matches)=>{data.shakerTargets=data.shakerTargets??(data.shakerTargets=[]),data.shakerTargets.push(matches.target)}},{id:"SephirotUn Earth Shaker Call",type:"HeadMarker",netRegex:{id:"0028",capture:!1},delaySeconds:.5,suppressSeconds:1,alertText:(data,_matches,output)=>data.shakerTargets?.includes(data.me)?output.shakerTarget():output.shakerAvoid(),outputStrings:{shakerTarget:{en:"Earth Shaker (Max Melee)",de:"Erdstoß (Max Nahkampf)",fr:"Secousse (Max Melée)",ja:"アスシェイカー",cn:"大地摇动 (最远近战距离)",ko:"어스징 (칼끝딜 거리)",tc:"大地搖動 (最遠近戰距離)"},shakerAvoid:{en:"Avoid Earth Shakers",de:"Weiche Erdstoß aus",fr:"Évitez les secousses",ja:"アスシェイカー回避",cn:"躲避大地摇动",ko:"어스징 피하기",tc:"躲避大地搖動"}}},{id:"SephirotUn Earth Shaker Cleanup",type:"HeadMarker",netRegex:{id:"0028",capture:!1},delaySeconds:5,run:data=>delete data.shakerTargets},{id:"SephirotUn Storm of Words Revelation",type:"StartsUsing",netRegex:{id:"7680",source:"Storm of Words",capture:!1},alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Storm of Words",de:"Wörtersturm besiegen",fr:"Tuez Tempête de mots ou mourrez",ja:"ストーム・オブ・ワードから攻撃",cn:"击杀言语风暴!",ko:"신언의 폭풍 제거",tc:"擊殺言語風暴!"}}},{id:"SephirotUn Ascension",type:"HeadMarker",netRegex:{id:"003E",capture:!1},response:Responses.stackMarker()}],timelineReplace:[{locale:"de",replaceSync:{"Coronal Wind":"Koronalwind",Sephirot:"Sephirot","Storm Of Words":"Wörtersturm"},replaceText:{Tethers:"Verbindungen",spread:"verteilen",puddles:"Flächen","puddle(?!s)":"Fläche","Adds Spawn":"Adds erscheinen",Ascension:"Himmelfahrt",Chesed:"Chesed","Da'at":"Da'at","Earth Shaker":"Erdstoß","Ein Sof":"En Sof","Fiendish Rage":"Dämonischer Zorn","Fiendish Wail":"Dämonische Klage","Force Field":"Kraftfeld","Impact of Hod":"Macht von Hod","Life Force":"Lebenskraft",Malkuth:"Malkuth","Pillar of Mercy":"Pfeiler der Gnade","Pillar of Severity":"Pfeiler der Strenge",Ratzon:"Ratzon",Spirit:"Geist",Tiferet:"Tiferet","Triple Trial":"Tripel-Triade",Yesod:"Yesod"}},{locale:"fr",replaceSync:{"Coronal Wind":"vent coronaire",Sephirot:"Sephirot","Storm Of Words":"tempête de mots"},replaceText:{"Adds Spawn":"Apparition d'adds",Ascension:"Ascension",Chesed:"Chesed","Chesed Gevurah":"Chesed Gevurah","Da'at Tethers":"Liens Da'at","Da'at spread":"Dispersion Da'at","Earth Shaker":"Secousse","Ein Sof":"Ein Sof","Fiendish Rage":"Colère de Sephirot","Fiendish Wail":"Plainte de Sephirot","Force Field":"Champ de force","Impact of Hod":"Impact Hod","Life Force":"Force vitale",Malkuth:"Malkuth","Pillar of Mercy":"Pilier de la miséricorde","Pillar of Severity":"Pilier de la rigueur",Ratzon:"Ratzon",Spirit:"Esprit",Tiferet:"Tiferet","Triple Trial":"Triple coup",Yesod:"Yesod"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Coronal Wind":"コロナルウィンド",Sephirot:"セフィロト","Storm Of Words":"ストーム・オブ・ワード"},replaceText:{"Adds Spawn":"雑魚",Ascension:"アセンション","(?! )Chesed(?! )":"ケセド","Chesed Gevurah":"ケセド・ゲブラー","Da'at":"ダアト","Earth Shaker":"アースシェイカー","Ein Sof(?! )":"アイン・ソフ","Ein Sof Ohr":"アイン・ソフ・オウル","Fiendish Rage":"魔神の怒り","Fiendish Wail":"魔神の嘆き","Force Field":"フォースフィールド","Impact of Hod":"ホドインパクト","Life Force":"ライフフォース",Malkuth:"マルクト","Pillar of Mercy":"ピラー・オブ・メルシー","Pillar of Severity":"ピラー・オブ・セベリティ",Ratzon:"ラツォン","(?<= )spread":"散開",Spirit:"スピリット","(?<= )Tethers":"線",Tiferet:"ティファレト","Triple Trial":"トリプルブロー",Yesod:"イェソドクラッシュ"}},{locale:"cn",replaceSync:{"Coronal Wind":"冠状气流",Sephirot:"萨菲洛特","Storm Of Words":"言语风暴"},replaceText:{"puddle(?:s)?":"圈圈",spread:"散开",Tethers:"连线","Adds Spawn":"小怪出现",Ascension:"上升气流","Chesed(?! Gevurah)":"仁慈","Chesed Gevurah":"仁慈之严酷","Da'at":"知识","Earth Shaker":"大地摇动","Ein Sof":"无限","Fiendish Rage":"魔神之怒","Fiendish Wail":"魔神之叹","Force Field":"力场","Impact of Hod":"荣光撞击","Life Force":"生命领域",Malkuth:"王国","Pillar of Mercy":"慈悲之柱","Pillar of Severity":"严厉之柱",Ratzon:"意志",Spirit:"圣灵领域",Tiferet:"美丽","Triple Trial":"三重强击",Yesod:"基盘碎击"}},{locale:"tc",replaceSync:{"Coronal Wind":"冠狀氣流",Sephirot:"賽菲羅特","Storm Of Words":"言語風暴"},replaceText:{"puddle(?:s)?":"圈圈",spread:"散開",Tethers:"連線","Adds Spawn":"小怪出現",Ascension:"上升氣流","Chesed(?! Gevurah)":"仁慈","Chesed Gevurah":"嚴酷之仁慈","Da'at":"知識","Earth Shaker":"大地搖動","Ein Sof":"無限","Fiendish Rage":"魔神之怒","Fiendish Wail":"魔神之嘆","Force Field":"力場","Impact of Hod":"榮光撞擊","Life Force":"生命領域",Malkuth:"王國","Pillar of Mercy":"慈悲之柱","Pillar of Severity":"嚴厲之柱",Ratzon:"意志",Spirit:"聖靈領域",Tiferet:"美麗","Triple Trial":"三重強擊",Yesod:"基盤碎擊"}},{locale:"ko",replaceSync:{"Coronal Wind":"관상기류",Sephirot:"세피로트","Storm Of Words":"신언의 폭풍"},replaceText:{"puddle(?:s)?":"장판","Adds Spawn":"쫄 등장",Ascension:"승천","Chesed(?! Gevurah)":"헤세드","Chesed Gevurah":"헤세드 게부라","Da'at spread":"다아트 산개","Da'at Tethers":"다아트 선","Earth Shaker":"요동치는 대지","Ein Sof(?! Ohr)":"아인 소프","Ein Sof Ohr":"아인 소프 오르","Fiendish Rage":"마신의 분노","Fiendish Wail":"마신의 탄식","Force Field":"역장","Impact of Hod":"호드 대충격","Life Force":"생명의 권능",Malkuth:"말쿠트","Pillar of Mercy":"자비의 기둥","Pillar of Severity":"준엄의 기둥",Ratzon:"라촌",Spirit:"성령의 은사",Tiferet:"티페레트","Triple Trial":"삼중 강타",Yesod:"예소드 붕괴"}}]},sephirot_un_default=triggerSet;__add("06-ew/trial/sephirot-un.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
7.1 "Triple Trial" Ability { id: "7693", source: "Sephirot" } window 7.1,5
11.2 "Tiferet" Ability { id: "7695", source: "Sephirot" }
17.4 "Tiferet" Ability { id: "7695", source: "Sephirot" }
21.6 "Triple Trial" Ability { id: "7693", source: "Sephirot" }
25.6 "Ein Sof (4 puddles)" Ability { id: "769B", source: "Sephirot" }
29.7 "Tiferet" Ability { id: "7695", source: "Sephirot" }
38.3 "Fiendish Rage 1" Ability { id: "769A", source: "Sephirot" }
42.0 "Fiendish Rage 2" Ability { id: "769A", source: "Sephirot" }
49.2 "Tiferet" Ability { id: "7695", source: "Sephirot" }
53.3 "Tiferet" Ability { id: "7695", source: "Sephirot" }
59.4 "Chesed" Ability { id: "7694", source: "Sephirot" } window 20,20
61.6 "Triple Trial" Ability { id: "7693", source: "Sephirot" }
67.7 "Ein Sof (1 puddle)" Ability { id: "769B", source: "Sephirot" }
70.9 "Tiferet" Ability { id: "7695", source: "Sephirot" }
81.3 "Ratzon" # Ability { id: "7697", source: "Sephirot" }
85.5 "Tiferet" Ability { id: "7695", source: "Sephirot" }
89.6 "Tiferet" Ability { id: "7695", source: "Sephirot" }
95.7 "Chesed" Ability { id: "7694", source: "Sephirot" } window 20,20
97.9 "Triple Trial" Ability { id: "7693", source: "Sephirot" }
101.9 "Ein Sof (4 puddles)" Ability { id: "769B", source: "Sephirot" }
106.0 "Tiferet" Ability { id: "7695", source: "Sephirot" }
114.6 "Fiendish Rage 1" Ability { id: "769A", source: "Sephirot" }
118.3 "Fiendish Rage 2" Ability { id: "769A", source: "Sephirot" }
125.5 "Tiferet" Ability { id: "7695", source: "Sephirot" }
129.6 "Tiferet" Ability { id: "7695", source: "Sephirot" }
135.7 "Chesed" Ability { id: "7694", source: "Sephirot" } window 20,20
137.9 "Triple Trial" Ability { id: "7693", source: "Sephirot" }
144.0 "Ein Sof (1 puddle)" Ability { id: "769B", source: "Sephirot" }
147.2 "Tiferet" Ability { id: "7695", source: "Sephirot" }
157.6 "Ratzon" # Ability { id: "7697", source: "Sephirot" }
161.8 "Tiferet" Ability { id: "7695", source: "Sephirot" }
165.9 "Tiferet" Ability { id: "7695", source: "Sephirot" }
172.0 "Chesed" Ability { id: "7694", source: "Sephirot" } window 20,20 jump 95.7
174.2 "Triple Trial"
178.2 "Ein Sof (4 puddles)"
182.3 "Tiferet"
190.9 "Fiendish Rage 1"
194.6 "Fiendish Rage 2"
201.8 "Tiferet"
205.9 "Tiferet"
500.0 "--sync--" NameToggle { name: "Sephirot", toggle: "00" } window 500,0
1000.0 "Ein Sof Ohr" Ability { id: "769E", source: "Sephirot" } window 1000,5
1013.2 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 30,30
1016.2 "Force Field" Ability { id: "76B4", source: "Sephirot" }
1028.4 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1029.0 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1034.6 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1042.7 "Da'at Tethers" duration 5 #Ability { id: "769F", source: "Sephirot" }
1053.3 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1060.3 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1060.9 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1068.4 "Earth Shaker" Ability { id: "76AA", source: "Sephirot" }
1070.1 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 20,20
1077.7 "Da'at spread" duration 3.2 #Ability { id: "76AD", source: "Sephirot" }
1085.1 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1092.2 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1092.9 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1101.0 "Pillar of Mercy 1" Ability { id: "76AD", source: "Sephirot" }
1101.3 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 20,20
1106.2 "Pillar of Mercy 2" Ability { id: "76AD", source: "Sephirot" }
1110.1 "Pillar of Mercy 3" Ability { id: "76AD", source: "Sephirot" }
1119.3 "Earth Shaker" Ability { id: "76AA", source: "Sephirot" }
1128.8 "Da'at spread" duration 3.2 #Ability { id: "76AD", source: "Sephirot" }
1129.7 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 20,20
1136.1 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1143.2 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1143.8 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1149.4 "Malkuth" Ability { id: "76AF", source: "Sephirot" } window 30,30
1150.5 "Adds Spawn" AddedCombatant { name: "Storm Of Words" }
1158.7 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1159.3 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1164.9 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1166.5 "Yesod" Ability { id: "76AB", source: "Sephirot" }
1172.2 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1172.8 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1185.8 "Yesod" Ability { id: "76AB", source: "Sephirot" }
1188.4 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1189.0 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1191.6 "Pillar of Severity" Ability { id: "76B2", source: "Sephirot" }
1195.3 "Impact of Hod" Ability { id: "76BA", source: "Sephirot" }
1199.7 "Ascension" Ability { id: "76B1", source: "Coronal Wind" }
1210.4 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 30,30
1213.5 "Force Field" Ability { id: "76B4", source: "Sephirot" }
1225.7 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1226.3 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1231.9 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1240.0 "Da'at Tethers" duration 5 #Ability { id: "769F", source: "Sephirot" }
1250.6 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1257.6 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1258.2 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1265.7 "Earth Shaker" Ability { id: "76AA", source: "Sephirot" }
1267.4 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 20,20
1275.0 "Da'at spread" duration 3.2 #Ability { id: "76AD", source: "Sephirot" }
1282.4 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1289.5 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1290.2 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1298.3 "Pillar of Mercy 1" Ability { id: "76AD", source: "Sephirot" }
1298.6 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 20,20
1303.5 "Pillar of Mercy 2" Ability { id: "76AD", source: "Sephirot" }
1307.4 "Pillar of Mercy 3" Ability { id: "76AD", source: "Sephirot" }
1316.6 "Earth Shaker" Ability { id: "76AA", source: "Sephirot" }
1326.1 "Da'at spread" duration 3.2 #Ability { id: "76AD", source: "Sephirot" }
1327.0 "Yesod" Ability { id: "76AB", source: "Sephirot" } window 20,20
1333.4 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1340.5 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1341.1 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1346.7 "Malkuth" Ability { id: "76AF", source: "Sephirot" }
1347.8 "Adds Spawn" AddedCombatant { name: "Storm Of Words" }
1356.0 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1356.6 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1362.2 "Fiendish Wail" Ability { id: "76A3", source: "Sephirot" }
1363.8 "Yesod" Ability { id: "76AB", source: "Sephirot" }
1369.5 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1370.1 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1382.9 "Yesod" Ability { id: "76AB", source: "Sephirot" }
1385.7 "Chesed Gevurah" Ability { id: ["76A5", "76A6"], source: "Sephirot" }
1386.3 "Life Force + Spirit" Ability { id: ["76A7", "76A8"], source: "Sephirot" }
1388.9 "Pillar of Severity" Ability { id: "76B2", source: "Sephirot" }
1392.6 "Impact of Hod" Ability { id: "76BA", source: "Sephirot" }
1397.0 "Pillar of Severity Enrage" Ability { id: "76B2", source: "Sephirot" }`);__add("06-ew/trial/sephirot-un.ts",sephirot_un_default);})();
