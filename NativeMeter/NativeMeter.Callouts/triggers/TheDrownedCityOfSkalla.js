(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheDrownedCityOfSkalla",zoneId:zone_id_default.TheDrownedCityOfSkalla,comments:{en:"pre-6.5 rework",de:"Vor der 6.5 Überarbeitung",fr:"Avant le remaniement 6.5",cn:"6.5改版前",ko:"6.5 개편 전",tc:"6.5改版前"},timelineFile:"drowned_city_of_skalla.txt",timelineTriggers:[{id:"Skalla Torpedo",regex:/Torpedo/,beforeSeconds:4,response:Responses.tankBuster()},{id:"Skalla Bubble Burst",regex:/Bubble Burst/,beforeSeconds:3,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Bubble Explosions",de:"Vermeide die Blasen-Explosionen",fr:"Évitez les explosions des bulles",ja:"泡の爆発から避ける",cn:"躲开泡泡爆炸",ko:"거품 폭발 피하기",tc:"躲開泡泡爆炸"}}}],triggers:[{id:"Skalla Rising Seas",type:"StartsUsing",netRegex:{id:"2650",source:"Kelpie",capture:!1},response:Responses.aoe()},{id:"Skalla Hydro Pull",type:"StartsUsing",netRegex:{id:"2651",source:"Kelpie",capture:!1},response:Responses.getOut()},{id:"Skalla Hydro Push",type:"StartsUsing",netRegex:{id:"2652",source:"Kelpie",capture:!1},response:Responses.knockback()},{id:"Skalla Bloody Puddle",type:"HeadMarker",netRegex:{id:"002B"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Skalla Rusting Claw",type:"StartsUsing",netRegex:{id:"2661",source:"Hrodric Poisontongue"},response:Responses.tankCleave()},{id:"Skalla Tail Drive",type:"StartsUsing",netRegex:{id:"2663",source:"Hrodric Poisontongue",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"tail cleave",de:"Schweif-Flächenangriff",fr:"Évitez la queue",ja:"しっぽ！",cn:"躲开背后",ko:"꼬리쓸기",tc:"躲開背後"}}},{id:"Skalla The Spin",type:"StartsUsing",netRegex:{id:"2664",source:"Hrodric Poisontongue",capture:!1},response:Responses.getOut()},{id:"Skalla Ring Of Chaos",type:"HeadMarker",netRegex:{id:"0079"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Ring on YOU",de:"Ring auf DIR",fr:"Anneau sur VOUS",ja:"自分にドーナツ範囲",cn:"环形AoE点名",ko:"나에게 도넛 장판",tc:"環形AoE點名"}}},{id:"Skalla Cross Of Chaos",type:"HeadMarker",netRegex:{id:"007A"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Cross on YOU",de:"Kreuz auf DIR",fr:"Croix sur VOUS",ja:"自分に十字範囲",cn:"十字AoE点名",ko:"나에게 십자 장판",tc:"十字AoE點名"}}},{id:"Skalla Circle Of Chaos",type:"HeadMarker",netRegex:{id:"001C"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Skalla Eye Of The Fire",type:"StartsUsing",netRegex:{id:"2665",source:"Hrodric Poisontongue",capture:!1},response:Responses.lookAway()},{id:"Skalla Words Of Woe",type:"StartsUsing",netRegex:{id:"2662",source:"Hrodric Poisontongue",capture:!1},response:Responses.awayFromFront()}],timelineReplace:[{locale:"en",replaceText:{"Cross Of Chaos/Circle Of Chaos":"Circle/Cross","Ring Of Chaos/Cross Of Chaos":"Cross/Ring","Ring Of Chaos/Circle Of Chaos":"Circle/Ring","Hydro Pull/Hydro Push":"Hydro Pull/Push","Order To Detonate \\(cast\\)":"Order To Detonate"}},{locale:"de",replaceSync:{"A Door Unopened":"Siegelpforte","Hrodric Poisontongue":"Hrodric Giftzunge",Hydrosphere:"Hydrosphäre",Kelpie:"Kelpie","The Golden Walls Of Ruin":"Theoderics Schatzkammer","The Green Screams":"Kelpies Revier","The Old One":"Altvorder(?:e|er|es|en)"},replaceText:{"Bloody Puddle":"Blutlache","Bubble Burst":"Platzende Blasen","Circle Of Chaos":"Chaoskreis","Cross Of Chaos":"Chaoskreuz","Eye Of The Fire":"Feuerauge",Gallop:"Galopp","Hydro Pull":"Hydrosog","Hydro Push":"Hydroschub","Mystic Flame":"Mystische Flamme","Mystic Light":"Mystisches Licht","Order To Detonate":"Selbstzerstörungsbefehl","Ring Of Chaos":"Chaosring","Rising Seas":"Steigender Spiegel","Rusting Claw":"Rostklaue","Self-Detonate":"Zerbersten","Shifting Light":"Lichtspiel","Tail Drive":"Schwanzfetzer","The Spin":"Doller Drall",Torpedo:"Torpedo","Words Of Woe":"Wehklagende Worte"}},{locale:"fr",replaceSync:{"A Door Unopened":"La voie scellée","Hrodric Poisontongue":"Hrodric le Médisant",Hydrosphere:"hydrosphère",Kelpie:"Kelpie","The Golden Walls Of Ruin":"Salle du trésor","The Green Screams":"Domaine de Kelpie","The Old One":"Ancien"},replaceText:{"\\?":" ?","\\(cast\\)":"(lancement)","Bloody Puddle":"Mare ensanglantée","Bubble Burst":"Bulles explosives","(?<!/)Cross Of Chaos(?!/)":"Croix du chaos","Cross Of Chaos/Circle Of Chaos":"Croix/Cercle du chaos","Eye Of The Fire":"Œil des flammes",Gallop:"Galop","Hydro Pull":"Hydrotraction","Hydro Push":"Hydropoussée","Mystic Flame":"Flammes mystiques","Mystic Light":"Lumière mystique","Order To Detonate":"Ordre de s'auto-détruire","Ring Of Chaos(?!/)":"Anneau du chaos","Ring Of Chaos/Cross Of Chaos":"Anneau/Croix du chaos","Ring Of Chaos/Circle Of Chaos":"Anneau/Cercle du chaos","Rising Seas":"Montée des eaux","Rusting Claw":"Griffes de ruine","Self-Detonate":"Auto-atomisation","Shifting Light":"Lumière tremblante","Tail Drive":"Coup de queue","The Spin":"Balayage",Torpedo:"Ruée saumâtre","Words Of Woe":"Mots de malheur"}},{locale:"ja",replaceSync:{"A Door Unopened":"封印された門扉","Hrodric Poisontongue":"直言のフロドリック",Hydrosphere:"ハイドロスフィア",Kelpie:"ケルピー","The Golden Walls Of Ruin":"テオドリックの黄金堂","The Green Screams":"ケルピーの縄張り","The Old One":"オールドワン"},replaceText:{"Bloody Puddle":"ブラッディパドル","Bubble Burst":"バブルバースト","Circle Of Chaos":"カオスサークル","Cross Of Chaos":"カオスクロス","Eye Of The Fire":"フィアーアイ",Gallop:"ギャロップ","Hydro Pull":"ハイドロプル","Hydro Push":"ハイドロプッシュ","Mystic Flame":"魔光炎","Mystic Light":"魔光線","Order To Detonate":"自爆命令","Ring Of Chaos":"カオスリング","Rising Seas":"ライジングシー","Rusting Claw":"ラスティクロウ","Self-Detonate":"爆発霧散","Shifting Light":"変化光","Tail Drive":"テイルドライブ","The Spin":"トルネードスピン",Torpedo:"トルペド","Words Of Woe":"ワード・オブ・ウー"}},{locale:"cn",replaceSync:{"A Door Unopened":"封闭的门扉","Hrodric Poisontongue":"直言不讳 赫罗德里克",Hydrosphere:"水化球体",Kelpie:"凯尔派","The Golden Walls Of Ruin":"黄金堂","The Green Screams":"凯尔派的领地","The Old One":"旧日灵偶"},replaceText:{"Bloody Puddle":"血池","Bubble Burst":"泡泡炸裂","Circle Of Chaos":"混沌之圈","Cross Of Chaos":"混沌十字","Eye Of The Fire":"惧乱之眼",Gallop:"飞驰","Hydro Pull":"水力吸引","Hydro Push":"水力推行","Mystic Flame":"魔光炎","Mystic Light":"魔光线","Order To Detonate":"自爆命令","Ring Of Chaos":"混沌之环","Rising Seas":"水平面上升","Rusting Claw":"锈爪","Self-Detonate":"雾散爆发","Shifting Light":"变化光","Tail Drive":"尾部打击","The Spin":"龙卷回旋",Torpedo:"鱼雷","Words Of Woe":"灾厄之语"}},{locale:"tc",replaceSync:{"A Door Unopened":"封閉的門扉","Hrodric Poisontongue":"直言不諱 赫羅德里克",Hydrosphere:"水化球體",Kelpie:"凱爾派","The Golden Walls Of Ruin":"黃金堂","The Green Screams":"凱爾派的領地","The Old One":"舊日靈偶"},replaceText:{"Bloody Puddle":"血池","Bubble Burst":"泡泡炸裂","Circle Of Chaos":"混沌之圈","Cross Of Chaos":"混沌十字","Eye Of The Fire":"懼亂之眼",Gallop:"ギャロップ","Hydro Pull":"水力吸引","Hydro Push":"水力推行","Mystic Flame":"魔光炎","Mystic Light":"魔光線","Order To Detonate":"自爆命令","Ring Of Chaos":"混沌之環","Rising Seas":"水平面上升","Rusting Claw":"鏽爪","Self-Detonate":"霧散爆發","Shifting Light":"變化光","Tail Drive":"尾部打擊","The Spin":"龍捲迴旋",Torpedo:"魚雷","Words Of Woe":"災厄之語"}},{locale:"ko",replaceSync:{"A Door Unopened":"봉인된 문","Hrodric Poisontongue":"입바른 흐로드릭",Hydrosphere:"액체 구체",Kelpie:"켈피","The Golden Walls Of Ruin":"테오도리크의 보물고","The Green Screams":"켈피의 영역","The Old One":"옛 존재"},replaceText:{"Bloody Puddle":"피 웅덩이","Bubble Burst":"거품 작렬","Circle Of Chaos":"혼돈의 원","Cross Of Chaos":"혼돈의 십자가","Eye Of The Fire":"공포의 눈동자",Gallop:"습보","Hydro Pull":"수력 당기기","Hydro Push":"수력 밀치기","Mystic Flame":"마광염","Mystic Light":"마광선","Order To Detonate":"자폭 명령","Ring Of Chaos":"혼돈의 고리","Rising Seas":"솟구치는 바다","Rusting Claw":"녹슨 발톱","Self-Detonate":"자가폭발","Shifting Light":"변화광","Tail Drive":"꼬리쓸기","The Spin":"대회전",Torpedo:"뒷발질","Words Of Woe":"비통한 외침"}}]},drowned_city_of_skalla_default=triggerSet;__add("04-sb/dungeon/drowned_city_of_skalla.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "93A" } window 0,1
7.4 "Torpedo" Ability { id: "264F", source: "Kelpie" } window 7.4,5
15.0 "Rising Seas" Ability { id: "2650", source: "Kelpie" }
26.7 "Gallop" Ability { id: "2653", source: "Kelpie" }
37.0 "Hydro Pull/Hydro Push" Ability { id: ["2651", "2652"], source: "Kelpie" }
43.5 "Torpedo" Ability { id: "264F", source: "Kelpie" }
51.1 "Rising Seas" Ability { id: "2650", source: "Kelpie" }
62.7 "Bloody Puddle" Ability { id: "2654", source: "Kelpie" }
65.9 "Gallop" Ability { id: "2653", source: "Kelpie" } window 20,20
73.9 "Bubble Burst" Ability { id: "261B", source: "Hydrosphere" }
76.2 "Hydro Pull/Hydro Push" Ability { id: ["2651", "2652"], source: "Kelpie" }
92.6 "Rising Seas" Ability { id: "2650", source: "Kelpie" }
102.2 "Torpedo" Ability { id: "264F", source: "Kelpie" } window 20,20
107.8 "Rising Seas" Ability { id: "2650", source: "Kelpie" }
117.3 "Bloody Puddle" Ability { id: "2654", source: "Kelpie" }
120.5 "Gallop" Ability { id: "2653", source: "Kelpie" }
128.6 "Bubble Burst" Ability { id: "261B", source: "Hydrosphere" }
130.7 "Hydro Pull/Hydro Push" Ability { id: ["2651", "2652"], source: "Kelpie" }
152.2 "Torpedo" Ability { id: "264F", source: "Kelpie" } window 20,20 jump 102.2
157.8 "Rising Seas"
167.3 "Bloody Puddle"
170.5 "Gallop"
178.6 "Bubble Burst"
180.7 "Hydro Push/Hydro Pull"
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "93C" } window 1000,5
1009.2 "Mystic Light" Ability { id: "2657", source: "The Old One" }
1015.0 "Mystic Flame" Ability { id: "2658", source: "The Old One" }
1018.1 "Order To Detonate (cast)" StartsUsing { id: "265B", source: "The Old One" } duration 19.7 window 18.1,5
1037.8 "Order To Detonate?" # Ability { id: "265B", source: "The Old One" }
1040.6 "Self-Detonate?" # Ability { id: "265C", source: "Subservient" }
1047.7 "Mystic Flame" Ability { id: "2658", source: "The Old One" } window 20,20
1058.8 "Mystic Light" Ability { id: "2657", source: "The Old One" }
1074.7 "Mystic Flame" Ability { id: "2658", source: "The Old One" } jump 1047.7
1085.8 "Mystic Light"
1101.7 "Mystic Flame"
1112.8 "Mystic Light"
1128.7 "Mystic Flame"
1139.8 "Mystic Light"
1200.0 "--sync--" StartsUsing { id: "265A", source: "The Old One" } window 200,10
1202.7 "Shifting Light" Ability { id: "265A", source: "The Old One" }
1205.8 "Order To Detonate (cast)" StartsUsing { id: "265B", source: "The Old One" } duration 19.7
1228.3 "Self-Detonate?" # Ability { id: "265C", source: "Subservient" }
1232.6 "--sync--" StartsUsing { id: "2657", source: "The Old One" } window 32.6,5
1236.3 "Mystic Light" Ability { id: "2657", source: "The Old One" }
1244.1 "Mystic Flame" Ability { id: "2658", source: "The Old One" }
1252.2 "Mystic Light" Ability { id: "2657", source: "The Old One" }
1269.0 "Mystic Light" Ability { id: "2657", source: "The Old One" } jump 1236.3
1276.8 "Mystic Flame"
1284.9 "Mystic Light"
1301.7 "Mystic Light"
1309.5 "Mystic Flame"
1317.6 "Mystic Light"
1400.0 "--sync--" StartsUsing { id: "265A", source: "The Old One" } window 190,5
1402.7 "Shifting Light" Ability { id: "265A", source: "The Old One" }
1405.8 "Order To Detonate (cast)" StartsUsing { id: "265B", source: "The Old One" } duration 19.7
1428.3 "Self-Detonate?" # Ability { id: "265C", source: "Subservient" }
1432.6 "--sync--" StartsUsing { id: "2657", source: "The Old One" } window 32.6,5
1436.3 "Mystic Light" Ability { id: "2657", source: "The Old One" }
1444.1 "Mystic Flame" Ability { id: "2658", source: "The Old One" }
1452.2 "Mystic Light" Ability { id: "2657", source: "The Old One" }
1469.0 "Mystic Light" Ability { id: "2657", source: "The Old One" } jump 1436.3
1476.8 "Mystic Flame"
1484.9 "Mystic Light"
1501.7 "Mystic Light"
1509.5 "Mystic Flame"
1517.6 "Mystic Light"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "93E" } window 2000,5
2012.6 "Rusting Claw" Ability { id: "2661", source: "Hrodric Poisontongue" } window 2012.6,0
2026.2 "Tail Drive" Ability { id: "2663", source: "Hrodric Poisontongue" }
2035.9 "The Spin" Ability { id: "2664", source: "Hrodric Poisontongue" } window 35.9,5
2041.6 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2046.7 "Ring Of Chaos" Ability { id: "2667", source: "Hrodric Poisontongue" }
2052.2 "Eye Of The Fire" Ability { id: "2665", source: "Hrodric Poisontongue" } window 2052.2,10
2057.9 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2063.0 "Cross Of Chaos/Circle Of Chaos" Ability { id: ["2668", "2669"], source: "Hrodric Poisontongue" }
2068.7 "Words Of Woe" Ability { id: "2662", source: "Hrodric Poisontongue" }
2074.4 "Words Of Woe" Ability { id: "2662", source: "Hrodric Poisontongue" }
2080.2 "Words Of Woe" Ability { id: "2662", source: "Hrodric Poisontongue" }
2087.9 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" } window 15,2.5 # Solo/duo runners will see only one or two lasers
2093.0 "Ring Of Chaos/Cross Of Chaos" Ability { id: ["2667", "2668"], source: "Hrodric Poisontongue" }
2095.5 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2100.6 "Ring Of Chaos" Ability { id: "2667", source: "Hrodric Poisontongue" }
2103.0 "Tail Drive" Ability { id: "2663", source: "Hrodric Poisontongue" }
2115.6 "The Spin" Ability { id: "2664", source: "Hrodric Poisontongue" } window 30,30
2126.3 "Rusting Claw" Ability { id: "2661", source: "Hrodric Poisontongue" }
2132.0 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2137.1 "Cross Of Chaos/Circle Of Chaos" Ability { id: ["2668", "2669"], source: "Hrodric Poisontongue" }
2139.6 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2144.7 "Ring Of Chaos" Ability { id: "2667", source: "Hrodric Poisontongue" }
2145.2 "Eye Of The Fire" Ability { id: "2665", source: "Hrodric Poisontongue" } window 30,30
2155.8 "Rusting Claw" Ability { id: "2661", source: "Hrodric Poisontongue" }
2166.4 "Tail Drive" Ability { id: "2663", source: "Hrodric Poisontongue" }
2174.1 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2179.2 "Ring Of Chaos/Circle Of Chaos" Ability { id: ["2667", "2669"], source: "Hrodric Poisontongue" }
2181.7 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2186.8 "Cross Of Chaos" Ability { id: "2668", source: "Hrodric Poisontongue" }
2187.5 "Words Of Woe" Ability { id: "2662", source: "Hrodric Poisontongue" }
2195.2 "--sync--" Ability { id: "2666", source: "Hrodric Poisontongue" }
2200.3 "Ring Of Chaos/Cross Of Chaos" Ability { id: ["2667", "2668"], source: "Hrodric Poisontongue" } jump 2093
2202.8 "--sync--"
2207.9 "Ring Of Chaos"
2210.3 "Tail Drive"
2222.9 "The Spin"
2233.6 "Rusting Claw"`);__add("04-sb/dungeon/drowned_city_of_skalla.ts",drowned_city_of_skalla_default);})();
