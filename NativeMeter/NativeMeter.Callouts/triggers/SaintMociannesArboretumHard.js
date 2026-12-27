(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"SaintMociannesArboretumHard",zoneId:zone_id_default.SaintMociannesArboretumHard,timelineFile:"st_mocianne_hard.txt",timelineTriggers:[{id:"St Mocianne Hard Quickmire",regex:/Quickmire/,beforeSeconds:7,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Be On A Platform",de:"Sei auf einer Plattform",fr:"Restez sur une plateforme ",ja:"円形床の上へ",cn:"站台子上",ko:"원형 바닥 위로",tc:"站圓形平台上"}}}],triggers:[{id:"St Mocianne Hard Frond Fatale",type:"StartsUsing",netRegex:{id:"31A4",source:"Withered Belladonna"},condition:data=>data.CanSilence(),response:Responses.interrupt()},{id:"St Mocianne Hard Vine Whip",type:"StartsUsing",netRegex:{id:"2E48",source:"Nullchu"},response:Responses.tankBuster()},{id:"St Mocianne Hard Sludge Bomb",type:"HeadMarker",netRegex:{id:"0001"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Sludge puddle on YOU",de:"Schlammfläche auf DIR",fr:"Zone de poison au sol sur VOUS",ja:"自分にスラッジボム",cn:"泥浆炸弹点名",ko:"독장판 대상자",tc:"泥漿炸彈點名"}}},{id:"St Mocianne Hard Fault Warren",type:"HeadMarker",netRegex:{id:"003E"},suppressSeconds:5,response:Responses.stackMarkerOn()},{id:"St Mocianne Hard Taproot",type:"HeadMarker",netRegex:{id:"008D"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"St Mocianne Hard Devour",type:"StartsUsing",netRegex:{id:"2E4F",source:"Nullchu",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get behind flower",de:"Geh hinter die Blume",fr:"Passez derrière la plante",ja:"ボスの後ろへ",cn:"躲背后",ko:"꽃 뒤로",tc:"躲背後"}}},{id:"St Mocianne Hard Stone II",type:"StartsUsing",netRegex:{id:"312A",source:"Lakhamu"},response:Responses.tankBuster()},{id:"St Mocianne Hard Tectonics",type:"StartsUsing",netRegex:{id:"312C",source:"Lakhamu",capture:!1},response:Responses.aoe()},{id:"St Mocianne Hard Landslip",type:"StartsUsing",netRegex:{id:"3132",source:"Lakhamu"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-6,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Conveyors: Avoid Golem Lines",de:"Transportbänder: Weiche den Golemlinien aus",fr:"Transporteurs : Évitez les lignes des golems",ja:"強制移動: ゴーレムの直線を避ける",cn:"传送: 注意躲开巨像的直线AoE",ko:"넉백: 골렘이 있는 줄 피하기",tc:"傳送: 躲開魔像的直線AoE"}}},{id:"St Mocianne Hard Eath Shaker",type:"HeadMarker",netRegex:{id:"0028"},condition:conditions_default.targetIsYou(),response:Responses.earthshaker()},{id:"St Mocianne Empty Gaze",type:"StartsUsing",netRegex:{id:"312B",source:"Lakhamu"},response:Responses.lookAwayFromSource()},{id:"St Mocianne Mudsling",type:"StartsUsing",netRegex:{id:"3135",source:"Tokkapchi"},response:Responses.tankBuster()},{id:"St Mocianne Hard Quagmire",type:"HeadMarker",netRegex:{id:"008B"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Spread + Stay Off Platforms",de:"Verteilen + runter von den Plattformen",fr:"Dispersion + Restez hors des platesformes",ja:"散開、円形床に落とさないよう",cn:"分散，出台子",ko:"산개, 초록 장판 피하기",tc:"分散，遠離圓形平台"}}},{id:"St Mocianne Hard Mud Pie",type:"StartsUsing",netRegex:{id:"3137",source:"Tokkapchi",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Push Mud Pie On Platform",de:"Schiebe Schlammklumpen auf eine Plattform",fr:"Poussez la Boule de boue sur la platesforme",ja:"スライムを円形床に吹き飛ばす",cn:"把小怪推到台子上",ko:"진흙 슬라임 초록 장판으로",tc:"把小怪推到圓形平台上"}}},{id:"St Mocianne Hard Feculent Flood",type:"StartsUsing",netRegex:{id:"313C",source:"Tokkapchi",capture:!1},alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Push Mud Pie Out Of Cone",de:"Schiebe Schlammklumpen aus der Kegel-AoE",fr:"Poussez la Boule de boue hors du cône",ja:"スライムを範囲外へ吹き飛ばす",cn:"把小怪推出AoE",ko:"진흙 슬라임 초록 장판 바깥으로",tc:"把小怪推出AoE"}}}],timelineReplace:[{locale:"de",replaceSync:{Kingsloam:"Hort des Schlammkönigs",Lakhamu:"Lakhamu",Nullchu:"Nullchu","Silt Golem":"Schlickgolem","The Soil Bed":"Das Beet",Tokkapchi:"Tokkapchi",Zymology:"Zymologie","Withered Belladonna":"verwittert(?:e|er|es|en) Belladonna"},replaceText:{"Bog Bequest":"Maliziöser Modder",Devour:"Verschlingen","Earth Shaker":"Erdstoß",Earthquake:"Erdbeben","Empty Gaze":"Stierer Blick","Fault Warren":"Pfahlwurzel","Feculent Flood":"Modrige Flut","From Mud":"Schlammgeburt",Landslip:"Einsturz","Mud Pie":"Schlammklumpen",Mudsling:"Schlammschleuder","Odious Air":"Abstoßender Odem","Odious Atmosphere":"Abstoßende Atmosphäre",Quagmire:"Morast",Quickmire:"Schlammspritzer",Rockslide:"Erdrutsch","Sludge Bomb":"Schlammbombe","Stone II":"Steinra",Taproot:"Pfahlwurzel",Tectonics:"Tektonik","Vine Whip":"Rankenpeitsche"}},{locale:"fr",replaceSync:{Kingsloam:"Salle d'audience du roi fangeux",Lakhamu:"Lakhamu",Nullchu:"nullchu","Silt Golem":"golem de bourbe","The Soil Bed":"La Litière",Tokkapchi:"Tokkapchi",Zymology:"Zymologie","Withered Belladonna":"belladone flétrie"},replaceText:{"\\?":" ?","Bog Bequest":"Sotomusô-gadoue",Devour:"Dévoration","Earth Shaker":"Secousse",Earthquake:"Grand séisme","Empty Gaze":"Œil terne","Fault Warren":"Faille des élus","Feculent Flood":"Sukuinage-gadoue","From Mud":"Yobidashi-gadoue",Landslip:"Sol mouvant","Mud Pie":"Boule de boue",Mudsling:"Mandale bourbeuse","Odious Air":"Pestilence","Odious Atmosphere":"Air vicié",Quagmire:"Bourbe",Quickmire:"Jaillissement de bourbe",Rockslide:"Éboulement","Sludge Bomb":"Bombe de vase","Stone II":"Extra Terre",Taproot:"Racine pivotante",Tectonics:"Diastrophisme","Vine Whip":"Fouet de vigne"}},{locale:"ja",replaceSync:{Kingsloam:"汚泥王の謁見室",Lakhamu:"ラハム",Nullchu:"ヌルチュー","Silt Golem":"シルトゴーレム","The Soil Bed":"沃土の寝室",Tokkapchi:"トカップチ",Zymology:"腐臭の庭","Withered Belladonna":"ウィザード・ベラドンナ"},replaceText:{"Bog Bequest":"ドロドロ外無双",Devour:"捕食","Earth Shaker":"アースシェイカー",Earthquake:"大地震","Empty Gaze":"虚無の瞳","Fault Warren":"フォルトウォーレン","Feculent Flood":"ドロドロ掬い投げ","From Mud":"ドロドロ呼び出し",Landslip:"地滑り","Mud Pie":"泥団子",Mudsling:"ドロドロ突っ張り","Odious Air":"オディアスエアー","Odious Atmosphere":"オディアスアトモスフィアー",Quagmire:"汚泥",Quickmire:"汚泥噴出",Rockslide:"ロックスライド","Sludge Bomb":"スラッジボム","Stone II":"ストンラ",Taproot:"タップルート",Tectonics:"地殻変動","Vine Whip":"ヴァインウィップ"}},{locale:"cn",replaceSync:{Kingsloam:"污泥王谒见室",Lakhamu:"拉哈穆",Nullchu:"泥口花","Silt Golem":"淤泥巨像","The Soil Bed":"沃土寝室",Tokkapchi:"枯腐泥妖",Zymology:"腐臭庭园","Withered Belladonna":"枯萎剧毒美人"},replaceText:{"Bog Bequest":"污泥外无双",Devour:"捕食","Earth Shaker":"大地摇动",Earthquake:"大地震","Empty Gaze":"空洞之瞳","Fault Warren":"地层穿刺","Feculent Flood":"污泥破散","From Mud":"污泥呼唤",Landslip:"滑坡","Mud Pie":"泥丸子",Mudsling:"污泥猛抽","Odious Air":"恶意毒气","Odious Atmosphere":"恶意毒境",Quagmire:"污泥",Quickmire:"污泥喷出",Rockslide:"岩石崩溃","Sludge Bomb":"泥浆炸弹","Stone II":"坚石",Taproot:"主根",Tectonics:"地壳变动","Vine Whip":"藤鞭"}},{locale:"tc",replaceSync:{Kingsloam:"污泥王謁見室",Lakhamu:"拉哈穆",Nullchu:"爛泥食腐獸","Silt Golem":"淤泥魔像","The Soil Bed":"沃土寢室",Tokkapchi:"枯腐泥妖",Zymology:"腐臭庭園","Withered Belladonna":"枯萎劇毒美人"},replaceText:{"Bog Bequest":"污泥外無雙",Devour:"捕食","Earth Shaker":"大地搖動",Earthquake:"大地震","Empty Gaze":"空洞之瞳","Fault Warren":"地層穿刺","Feculent Flood":"污泥潑灑","From Mud":"污泥呼喚",Landslip:"滑坡","Mud Pie":"泥球",Mudsling:"污泥猛抽","Odious Air":"惡意毒氣","Odious Atmosphere":"惡意毒境",Quagmire:"污泥",Quickmire:"污泥噴出",Rockslide:"岩石崩潰","Sludge Bomb":"泥漿炸彈","Stone II":"中巨岩",Taproot:"主根",Tectonics:"地殼變動","Vine Whip":"藤鞭"}},{locale:"ko",replaceSync:{Kingsloam:"진흙왕의 알현실",Lakhamu:"라하무",Nullchu:"누루츄","Silt Golem":"실트 골렘","The Soil Bed":"비옥토 침실",Tokkapchi:"진흙장사",Zymology:"썩은 내 정원","Withered Belladonna":"시든 벨라돈나"},replaceText:{"Bog Bequest":"흙흙 밭다리",Devour:"포식","Earth Shaker":"요동치는 대지",Earthquake:"요동치는 대지","Empty Gaze":"허무한 눈동자","Fault Warren":"촉수 융기","Feculent Flood":"흙흙 배지기","From Mud":"흙흙 불러내기",Landslip:"흐르는 대지","Mud Pie":"흙경단",Mudsling:"흙흙 때리기","Odious Air":"끔찍한 공기","Odious Atmosphere":"끔찍한 대기",Quagmire:"진흙탕",Quickmire:"진흙 분출",Rockslide:"낙석","Sludge Bomb":"진흙 폭탄","Stone II":"스톤라",Taproot:"원뿌리",Tectonics:"지각 변동","Vine Whip":"덩굴 채찍"}}]},st_mocianne_hard_default=triggerSet;__add("04-sb/dungeon/st_mocianne_hard.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "68D" } window 0,1
9.7 "Odious Air" Ability { id: "2E49", source: "Nullchu" } window 9.7,5
21.8 "Vine Whip" Ability { id: "2E48", source: "Nullchu" }
33.9 "--sync--" Ability { id: "2E4D", source: "Nullchu" }
36.9 "Sludge Bomb" Ability { id: "2E4E", source: "Nullchu" }
42.4 "Fault Warren" Ability { id: "2E4A", source: "Nullchu" }
53.9 "Devour" Ability { id: "2E4F", source: "Nullchu" } window 53.9,10
57.8 "Odious Atmosphere" Ability { id: "2E50", source: "Nullchu" } duration 6
74.3 "Vine Whip" Ability { id: "2E48", source: "Nullchu" }
84.8 "Taproot" Ability { id: "2E4B", source: "Nullchu" }
95.3 "Devour" Ability { id: "2E4F", source: "Nullchu" } window 15,15
99.2 "Odious Atmosphere" Ability { id: "2E50", source: "Nullchu" } duration 6
116.7 "Vine Whip" Ability { id: "2E48", source: "Nullchu" }
122.7 "--sync--" Ability { id: "2E4D", source: "Nullchu" }
125.7 "Sludge Bomb" Ability { id: "2E4E", source: "Nullchu" }
130.2 "Devour" Ability { id: "2E4F", source: "Nullchu" } window 15,15
134.1 "Odious Atmosphere" Ability { id: "2E50", source: "Nullchu" } duration 6
146.9 "Odious Air" Ability { id: "2E49", source: "Nullchu" }
157.6 "--sync--" Ability { id: "2E4D", source: "Nullchu" }
160.6 "Sludge Bomb" Ability { id: "2E4E", source: "Nullchu" }
166.1 "Fault Warren" Ability { id: "2E4A", source: "Nullchu" } window 30,30
174.6 "Devour" Ability { id: "2E4F", source: "Nullchu" }
178.3 "Odious Atmosphere" Ability { id: "2E50", source: "Nullchu" } duration 6
190.8 "Taproot" Ability { id: "2E4B", source: "Nullchu" }
205.9 "--sync--" Ability { id: "2E4D", source: "Nullchu" }
208.9 "Sludge Bomb" Ability { id: "2E4E", source: "Nullchu" }
214.3 "Fault Warren" Ability { id: "2E4A", source: "Nullchu" }
225.8 "Devour" Ability { id: "2E4F", source: "Nullchu" } window 30,30 jump 53.9
229.7 "Odious Atmosphere"
246.2 "Vine Whip"
256.7 "Taproot"
267.2 "Devour"
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "AAA" } window 1000,5
1008.9 "Stone II" Ability { id: "312A", source: "Lakhamu" } window 1008.9,10
1019.5 "Tectonics" Ability { id: "312C", source: "Lakhamu" }
1039.1 "Landslip" Ability { id: "3132", source: "Lakhamu" }
1041.1 "Rockslide" Ability { id: "3134", source: "Silt Golem" } window 1041.1,10
1049.2 "Earthquake (inner)" Ability { id: "312E", source: "Lakhamu" }
1051.8 "Earthquake (outer)" Ability { id: "312F", source: "Lakhamu" }
1062.3 "Earth Shaker" Ability { id: "3130", source: "Lakhamu" }
1074.0 "Empty Gaze" Ability { id: "312B", source: "Lakhamu" } window 1074.0,10
1086.1 "Landslip" Ability { id: "3132", source: "Lakhamu" }
1088.2 "Rockslide" Ability { id: "3134", source: "Silt Golem" }
1091.3 "Earthquake (inner)?" Ability { id: "312E", source: "Lakhamu" } jump 1200
1093.8 "Earthquake (outer)?"
1094.8 "Earth Shaker?" Ability { id: "3130", source: "Lakhamu" } jump 1400
1110.9 "Tectonics"
1120.0 "Stone II"
1132.7 "Empty Gaze"
1144.8 "Landslip"
1200.0 "Earthquake (inner)" Ability { id: "312E", source: "Lakhamu" }
1202.5 "Earthquake (outer)" Ability { id: "312F", source: "Lakhamu" }
1219.6 "Tectonics" Ability { id: "312C", source: "Lakhamu" } window 30,30
1228.7 "Stone II" Ability { id: "312A", source: "Lakhamu" }
1241.4 "Empty Gaze" Ability { id: "312B", source: "Lakhamu" }
1253.5 "Landslip" Ability { id: "3132", source: "Lakhamu" } window 30,30
1255.6 "Rockslide" Ability { id: "3134", source: "Silt Golem" }
1258.7 "Earthquake (inner)?" Ability { id: "312E", source: "Lakhamu" } jump 1200
1261.3 "Earthquake (outer)?"
1261.3 "Earth Shaker?" Ability { id: "3130", source: "Lakhamu" } jump 1400
1278.4 "Tectonics"
1287.4 "Stone II"
1300.1 "Empty Gaze"
1312.2 "Landslip"
1400.0 "Earth Shaker" Ability { id: "3130", source: "Lakhamu" }
1414.7 "Tectonics" Ability { id: "312C", source: "Lakhamu" } window 30,30
1423.8 "Stone II" Ability { id: "312A", source: "Lakhamu" }
1436.5 "Empty Gaze" Ability { id: "312B", source: "Lakhamu" }
1448.7 "Landslip" Ability { id: "3132", source: "Lakhamu" } window 30,30
1450.7 "Rockslide" Ability { id: "3134", source: "Silt Golem" }
1453.8 "Earthquake (inner)?" Ability { id: "312E", source: "Lakhamu" } jump 1200
1455.8 "Earthquake (outer)?"
1455.8 "Earth Shaker?" Ability { id: "3130", source: "Lakhamu" } jump 1400
1469.5 "Tectonics"
1478.6 "Stone II"
1491.2 "Empty Gaze"
1503.3 "Landslip"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "AAF" } window 2000,5
2008.6 "Mudsling" Ability { id: "3135", source: "Tokkapchi" }
2021.8 "Quickmire" Ability { id: "3136", source: "Tokkapchi" }
2028.8 "Quagmire" Ability { id: "3138", source: "Tokkapchi" }
2042.4 "Quickmire" Ability { id: "3136", source: "Tokkapchi" }
2043.7 "--center--" Ability { id: "313E", source: "Tokkapchi" } window 2043.7,10
2048.5 "Mud Pie" Ability { id: "3137", source: "Tokkapchi" }
2060.7 "Quickmire" Ability { id: "3136", source: "Tokkapchi" }
2068.7 "Quagmire" Ability { id: "3138", source: "Tokkapchi" }
2084.3 "Quickmire" Ability { id: "3136", source: "Tokkapchi" }
2091.3 "Bog Bequest" Ability { id: "313B", source: "Tokkapchi" } window 2091.3,30
2098.9 "From Mud" Ability { id: "313D", source: "Tokkapchi" }
2106.3 "--center--" Ability { id: "313E", source: "Tokkapchi" } window 30,30
2111.1 "Mud Pie" Ability { id: "3137", source: "Tokkapchi" }
2123.2 "Quickmire" Ability { id: "3136", source: "Tokkapchi" }
2133.2 "Quagmire" Ability { id: "3138", source: "Tokkapchi" }
2147.4 "Feculent Flood" Ability { id: "313C", source: "Tokkapchi" } window 30,30
2157.5 "Quagmire" Ability { id: "3138", source: "Tokkapchi" }
2169.1 "Quickmire" Ability { id: "3136", source: "Tokkapchi" }
2174.1 "Bog Bequest" Ability { id: "313B", source: "Tokkapchi" } window 30,30
2187.7 "Quickmire" Ability { id: "3136", source: "Tokkapchi" }
2190.7 "Mudsling" Ability { id: "3135", source: "Tokkapchi" }
2195.0 "--center--" Ability { id: "313E", source: "Tokkapchi" } window 30,30 jump 2106.3
2199.8 "Mud Pie"
2211.9 "Quickmire"
2221.9 "Quagmire"
2236.1 "Feculent Flood"`);__add("04-sb/dungeon/st_mocianne_hard.ts",st_mocianne_hard_default);})();
