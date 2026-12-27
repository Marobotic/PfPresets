(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"DomaCastle",zoneId:zone_id_default.DomaCastle,timelineFile:"doma_castle.txt",timelineTriggers:[{id:"Doma Castle Magitek Rearguard Cermet Pile",regex:/Cermet Pile/,beforeSeconds:4,response:Responses.tankCleave()}],triggers:[{id:"Doma Castle Magitek Hexadrone 2-Tonze Magitek Missile",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Doma Castle Magitek Hexadrone Magitek Missiles",type:"StartsUsing",netRegex:{source:"Magitek Hexadrone",id:"20A4",capture:!1},infoText:(data,_matches,output)=>data.seenTowers?output.getTowers():output.getTower(),run:data=>data.seenTowers=!0,outputStrings:{getTower:{en:"Get Tower",de:"Turm nehmen",fr:"Prenez la tour",ja:"塔を踏む",cn:"踩塔",ko:"장판 들어가기",tc:"踩塔"},getTowers:{en:"Get Towers",de:"Türme nehmen",fr:"Prenez les tours",ja:"塔を踏む",cn:"踩塔",ko:"장판 하나씩 들어가기",tc:"踩塔"}}},{id:"Doma Castle Hypertuned Grynewaht Delay-Action Charge",type:"HeadMarker",netRegex:{id:"0063"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Doma Castle Hypertuned Grynewaht Thermobaric Charge",type:"GainsEffect",netRegex:{effectId:"4E5"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop Charge Away",de:"Lege Markierung weit weg ab",fr:"Déposez la charge au loin",ja:"マーカーを外に捨てる",cn:"将标记放远",ko:"징 멀리 두고 오기",tc:"將標記放遠"}}}],timelineReplace:[{locale:"de",replaceSync:{"Hexadrone Bit":"Hexadrohnen-Modul","Hypertuned Grynewaht":"hyperisiert(?:e|er|es|en) Grynewaht","Magitek Chakram":"Magitek-Chakram","Magitek Hexadrone":"Magitek-Hexadrohne","Magitek Rearguard":"Magitek-Rückendecker","Rearguard Bit":"Rückendecker-Drohne","Retuned Magitek Bit":"verbessert(?:e|er|es|en) Magitek-Drohne","The Third Armory":"Dritte Waffenkammer","The Training Grounds":"Exerzierplatz","The Hall Of The Scarlet Swallow":"Halle der Blutroten Schwalbe"},replaceText:{"2-Tonze Magitek Missile":"Magitek-Großrakete","Bits Activate":"Aktivierung der Module","Cermet Pile":"Cermet-Pfahl",Chainsaw:"Kettensäge","Circle Of Death":"Todeskreis","Clean Cut":"Durchschlag","Delay-Action Charge":"Zeitzünder","Garlean Fire":"Garleischer Brandsatz",Gunsaw:"Kanonensäge","Hexadrone Bits":"Hexadrohnen-Module","Magitek Bits":"Magitek-Drohnen","Magitek Missiles":"Magitek-Rakete","Magitek Ray":"Magitek-Laser","Rearguard Mines":"Rückendecker-Minen","Thermobaric Charge":"Aerosolbombe"}},{locale:"fr",replaceSync:{"Hexadrone Bit":"module d'hexadrone","Hypertuned Grynewaht":"Grynewaht hyper-renforcé","Magitek Chakram":"chakram magitek","Magitek Hexadrone":"hexadrone magitek","Magitek Rearguard":"arrière-garde magitek","Rearguard Bit":"drone d'arrière-garde","Retuned Magitek Bit":"drone magitek reréglé","The Third Armory":"Arsenal A3","The Training Grounds":"Terrain de manœuvres","The Hall Of The Scarlet Swallow":"Salle de l'Hirondelle écarlate"},replaceText:{"2-Tonze Magitek Missile":"Missiles magitek de 2 tonz","Bits Activate":"Activation des modules","Cermet Pile":"Amas de cermet",Chainsaw:"Tronçonneuse","Circle Of Death":"Cercle de la mort","Clean Cut":"Tranchage net","Delay-Action Charge":"Charge à retardement","Hexadrone Bits":"Modules d'hexadrone","Magitek Bits":"Drones magitek","Garlean Fire":"Feu garlemaldais",Gunsaw:"Canon-tronçonneur","Magitek Missiles":"Missiles magitek","Magitek Ray":"Rayon magitek","Rearguard Mines":"Drones d'arrière-garde","Thermobaric Charge":"Charge thermobarique"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Hexadrone Bit":"ヘキサローラー・ビット","Hypertuned Grynewaht":"強化グリーンワート","Magitek Chakram":"魔導チャクラム","Magitek Hexadrone":"魔導ヘキサローラー","Magitek Rearguard":"魔導リアガード","Rearguard Bit":"リアガード・ビット","Retuned Magitek Bit":"魔導ビット改","The Third Armory":"第III兵器庫","The Training Grounds":"練兵場","The Hall Of The Scarlet Swallow":"赤燕の間"},replaceText:{"2-Tonze Magitek Missile":"大型魔導ミサイル","Cermet Pile":"サーメットパイル",Chainsaw:"チェーンソー","Circle Of Death":"サークル・オブ・デス","Clean Cut":"激突","Delay-Action Charge":"時限爆弾","Hexadrone Bits":"ヘキサローラー・ビット","Magitek Bits":"魔導ビット","Garlean Fire":"ガレアンファイア",Gunsaw:"ガンチェーンソー","Magitek Missiles":"魔導ミサイル","Magitek Ray":"魔導レーザー","Thermobaric Charge":"気化爆弾"}},{locale:"cn",replaceSync:{"Hexadrone Bit":"魔导六轮装甲浮游炮","Hypertuned Grynewaht":"强化格林瓦特","Magitek Chakram":"魔导战轮","Magitek Hexadrone":"魔导六轮装甲","Magitek Rearguard":"魔导后卫","Rearguard Bit":"魔导后卫浮游炮","Retuned Magitek Bit":"改良版魔导浮游炮","The Third Armory":"第三兵器库","The Training Grounds":"练兵场","The Hall Of The Scarlet Swallow":"赤燕之间"},replaceText:{"2-Tonze Magitek Missile":"大型魔导导弹","Bits Activate":"浮游炮激活","Cermet Pile":"陶瓷合金桩",Chainsaw:"链锯","Circle Of Death":"死亡回旋","Clean Cut":"激突","Delay-Action Charge":"定时炸弹","Garlean Fire":"加雷马火炎",Gunsaw:"链锯枪","Hexadrone Bits":"魔导六轮装甲浮游炮","Magitek Bits":"魔导浮游炮","Magitek Missiles":"魔导飞弹","Magitek Ray":"魔导激光","Rearguard Mines":"魔导后卫炸雷","Thermobaric Charge":"气化炸弹"}},{locale:"tc",replaceSync:{"Hexadrone Bit":"魔導六輪裝甲浮游砲","Hypertuned Grynewaht":"強化格林瓦特","Magitek Chakram":"魔導戰輪","Magitek Hexadrone":"魔導六輪裝甲","Magitek Rearguard":"魔導後衛","Rearguard Bit":"魔導後衛浮游砲","Retuned Magitek Bit":"改良版魔導浮游砲","The Third Armory":"第三兵器庫","The Training Grounds":"練兵場","The Hall Of The Scarlet Swallow":"赤燕之間"},replaceText:{"2-Tonze Magitek Missile":"大型魔導飛彈","Bits Activate":"浮游砲啟動","Cermet Pile":"陶瓷合金樁",Chainsaw:"鏈鋸","Circle Of Death":"死亡迴旋","Clean Cut":"激突","Delay-Action Charge":"定時炸彈","Garlean Fire":"加雷馬火焰",Gunsaw:"鏈鋸槍","Hexadrone Bits":"魔導六輪裝甲浮游砲","Magitek Bits":"魔導浮游砲","Magitek Missiles":"魔導飛彈","Magitek Ray":"魔導雷射","Rearguard Mines":"魔導後衛炸雷","Thermobaric Charge":"氣化炸彈"}},{locale:"ko",replaceSync:{"Hexadrone Bit":"헥사롤러 비트","Hypertuned Grynewaht":"강화된 그륀바트","Magitek Chakram":"마도 차크람","Magitek Hexadrone":"마도 헥사롤러","Magitek Rearguard":"마도 리어가드","Rearguard Bit":"리어가드 비트","Retuned Magitek Bit":"개량형 마도 비트","The Third Armory":"제III병기고","The Training Grounds":"연병장","The Hall Of The Scarlet Swallow":"세키엔의 방"},replaceText:{"2-Tonze Magitek Missile":"대형 마도 미사일","Bits Activate":"비트 활성화","Cermet Pile":"합금 말뚝",Chainsaw:"전기톱","Circle Of Death":"죽음의 원","Clean Cut":"격돌","Delay-Action Charge":"시한폭탄","Garlean Fire":"갈레안 파이어",Gunsaw:"기관총","Hexadrone Bits":"헥사롤러 비트","Magitek Bits":"마도 비트","Magitek Missiles":"마도 미사일","Magitek Ray":"마도 레이저","Rearguard Mines":"리어가드 폭뢰","Thermobaric Charge":"기화폭탄"}}]},doma_castle_default=triggerSet;__add("04-sb/dungeon/doma_castle.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "7C1" }
7.4 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 10,10
15.0 "Garlean Fire" Ability { id: "209E", source: "Magitek Rearguard" }
30.6 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
35.6 "Rearguard Mines" #AddedCombatant { name: "Rearguard Mine" }
37.8 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 10,10
40.8 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
43.4 "Garlean Fire" Ability { id: "209E", source: "Magitek Rearguard" }
48.9 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
53.9 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
60.9 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 10,5
68.5 "Rearguard Mines" #AddedCombatant { name: "Rearguard Mine" }
70.7 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 5,10
73.7 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
76.4 "Garlean Fire" Ability { id: "209E", source: "Magitek Rearguard" }
81.9 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
86.0 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 10,10
88.9 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
91.6 "Garlean Fire" Ability { id: "209E", source: "Magitek Rearguard" }
97.2 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
98.7 "Rearguard Mines" #AddedCombatant { name: "Rearguard Mine" }
101.3 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 10,10
104.3 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
107.0 "Garlean Fire" Ability { id: "209E", source: "Magitek Rearguard" }
112.5 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
115.6 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 10,10
118.6 "Magitek Ray" Ability { id: "20A1", source: "Rearguard Bit" }
131.3 "Rearguard Mines" #AddedCombatant { name: "Rearguard Mine" }
133.2 "Cermet Pile" Ability { id: "209D", source: "Magitek Rearguard" } window 5,10 jump 70.7
136.2 "Magitek Ray"
138.9 "Garlean Fire"
144.4 "Magitek Ray"
148.5 "Cermet Pile"
151.4 "Magitek Ray"
154.1 "Garlean Fire"
159.7 "Magitek Ray"
161.2 "Rearguard Mines"
1000 "Start" SystemLogMessage { id: "7DC", param1: "7C2" } window 1000,0
1010.6 "Circle Of Death" Ability { id: "20A2", source: "Magitek Hexadrone" }
1018.9 "2-Tonze Magitek Missile" Ability { id: "20A3", source: "Magitek Hexadrone" }
1024.1 "Hexadrone Bits" AddedCombatant { name: "Hexadrone Bit" }
1029.6 "Bits Activate"
1039.6 "Circle Of Death" Ability { id: "20A2", source: "Magitek Hexadrone" }
1045.7 "Hexadrone Bits" AddedCombatant { name: "Hexadrone Bit" }
1049.8 "Circle Of Death" Ability { id: "20A2", source: "Magitek Hexadrone" }
1051.2 "Bits Activate"
1064.5 "Magitek Missiles" Ability { id: "20A5", source: "Magitek Hexadrone" }
1068.9 "Hexadrone Bits" AddedCombatant { name: "Hexadrone Bit" }
1074.4 "Bits Activate"
1077.3 "2-Tonze Magitek Missile" Ability { id: "20A3", source: "Magitek Hexadrone" }
1083.9 "Circle Of Death" Ability { id: "20A2", source: "Magitek Hexadrone" }
1090.0 "Hexadrone Bits" AddedCombatant { name: "Hexadrone Bit" }
1095.5 "Bits Activate"
1098.6 "Magitek Missiles" Ability { id: "20A5", source: "Magitek Hexadrone" }
1111.2 "Hexadrone Bits" AddedCombatant { name: "Hexadrone Bit" }
1112.9 "Magitek Missiles" Ability { id: "20A5", source: "Magitek Hexadrone" }
1116.7 "Bits Activate"
1125.6 "Circle Of Death" Ability { id: "20A2", source: "Magitek Hexadrone" }
1132.0 "Hexadrone Bits" AddedCombatant { name: "Hexadrone Bit" }
1137.5 "Bits Activate"
1140.0 "2-Tonze Magitek Missile" Ability { id: "20A3", source: "Magitek Hexadrone" }
1150.1 "Magitek Missiles" Ability { id: "20A5", source: "Magitek Hexadrone" }
1159.5 "Hexadrone Bits" AddedCombatant { name: "Hexadrone Bit" }
1165.0 "Bits Activate"
1168.0 "2-Tonze Magitek Missile" Ability { id: "20A3", source: "Magitek Hexadrone" }
1174.6 "Circle Of Death" Ability { id: "20A2", source: "Magitek Hexadrone" } jump 1083.9
1180.7 "Hexadrone Bits"
1186.2 "Bits Activate"
1189.3 "Magitek Missiles"
1201.9 "Hexadrone Bits"
1203.6 "Magitek Missiles"
1207.4 "Bits Activate"
2000 "Start" SystemLogMessage { id: "7DC", param1: "7C3" } window 2000,0
2009.4 "Chainsaw" Ability { id: "20A8", source: "Hypertuned Grynewaht" } duration 5.5
2022.7 "--center--"
2022.7 "Delay-Action Charge" Ability { id: "20AD", source: "Hypertuned Grynewaht" } window 10,10 # boss walks center before using
2023.1 "Gunsaw" Ability { id: "20AA", source: "Hypertuned Grynewaht" } duration 5
2045.4 "Thermobaric Charge" Ability { id: "20AF", source: "Hypertuned Grynewaht" }
2053.8 "--center--" Ability { id: "20B0", source: "Hypertuned Grynewaht" } window 10,10
2062.0 "Gunsaw" Ability { id: "20AA", source: "Hypertuned Grynewaht" } duration 5
2075.3 "Delay-Action Charge" Ability { id: "20AD", source: "Hypertuned Grynewaht" }
2075.3 "Clean Cut" #Ability { id: "20B1", source: "Magitek Chakram" }
2076.7 "--center--" Ability { id: "20B0", source: "Hypertuned Grynewaht" } window 10,10
2084.9 "Gunsaw" Ability { id: "20AA", source: "Hypertuned Grynewaht" } duration 5
2098.2 "Delay-Action Charge" Ability { id: "20AD", source: "Hypertuned Grynewaht" }
2098.2 "Clean Cut" #Ability { id: "20B1", source: "Magitek Chakram" }
2102.6 "Magitek Bits" AddedCombatant { name: "Retuned Magitek Bit" }
2108.1 "Bits Activate"
2117.9 "Chainsaw" Ability { id: "20A8", source: "Hypertuned Grynewaht" } duration 5.5
2120.9 "Thermobaric Charge" Ability { id: "20AF", source: "Hypertuned Grynewaht" }
2127.9 "--center--" Ability { id: "20B0", source: "Hypertuned Grynewaht" } window 10,10
2134.2 "Gunsaw" Ability { id: "20AA", source: "Hypertuned Grynewaht" } duration 5
2147.5 "Delay-Action Charge" Ability { id: "20AD", source: "Hypertuned Grynewaht" }
2149.5 "Clean Cut" Ability { id: "20B1", source: "Magitek Chakram" }
2152.6 "--center--" Ability { id: "20B0", source: "Hypertuned Grynewaht" } window 10,10
2160.8 "Gunsaw" Ability { id: "20AA", source: "Hypertuned Grynewaht" } duration 5
2174.1 "Delay-Action Charge" Ability { id: "20AD", source: "Hypertuned Grynewaht" }
2174.1 "Clean Cut" #Ability { id: "20B1", source: "Magitek Chakram" }
2179.7 "--center--" Ability { id: "20B0", source: "Hypertuned Grynewaht" } window 10,10
2179.7 "Magitek Bits" AddedCombatant { name: "Retuned Magitek Bit" }
2185.2 "Bits Activate"
2194.8 "Chainsaw" Ability { id: "20A8", source: "Hypertuned Grynewaht" } duration 5.5
2199.9 "Thermobaric Charge" Ability { id: "20AF", source: "Hypertuned Grynewaht" }
2201.2 "Clean Cut" Ability { id: "20B1", source: "Magitek Chakram" }
2208.5 "--center--" Ability { id: "20B0", source: "Hypertuned Grynewaht" } window 10,10
2216.7 "Gunsaw" Ability { id: "20AA", source: "Hypertuned Grynewaht" } duration 5
2230.0 "Delay-Action Charge" Ability { id: "20AD", source: "Hypertuned Grynewaht" }
2230.0 "Clean Cut" #Ability { id: "20B1", source: "Magitek Chakram" }
2232.5 "Magitek Bits" AddedCombatant { name: "Retuned Magitek Bit" }
2238.0 "Bits Activate"
2245.7 "Chainsaw" Ability { id: "20A8", source: "Hypertuned Grynewaht" } duration 5.5
2253.4 "Thermobaric Charge" Ability { id: "20AF", source: "Hypertuned Grynewaht" }
2259.8 "Chainsaw" Ability { id: "20A8", source: "Hypertuned Grynewaht" } duration 5.5
2274.0 "--center--" Ability { id: "20B0", source: "Hypertuned Grynewaht" } window 10,10
2282.2 "Gunsaw" Ability { id: "20AA", source: "Hypertuned Grynewaht" } duration 5
2295.5 "Delay-Action Charge" Ability { id: "20AD", source: "Hypertuned Grynewaht" } jump 2230
2295.5 "Clean Cut"
2298.0 "Magitek Bits"
2303.5 "Bits Activate"
2308.5 "Chainsaw" duration 5.5
2316.2 "Thermobaric Charge"
2322.6 "Chainsaw" duration 5.5`);__add("04-sb/dungeon/doma_castle.ts",doma_castle_default);})();
