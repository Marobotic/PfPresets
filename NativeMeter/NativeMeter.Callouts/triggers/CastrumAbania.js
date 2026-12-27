(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"CastrumAbania",zoneId:zone_id_default.CastrumAbania,timelineFile:"castrum_abania.txt",timelineTriggers:[{id:"CastrumAbania Magna Roader Wheel",regex:/Wheel/,beforeSeconds:4,response:Responses.tankBuster()},{id:"CastrumAbania Subject Number XXIV Sparking Current",regex:/Sparking Current/,beforeSeconds:4,response:Responses.spread()}],triggers:[{id:"CastrumAbania Magna Roader Fire III",type:"StartsUsing",netRegex:{source:"Magna Roader",id:"1F16",capture:!1},response:Responses.aoe(),run:data=>data.calledWildSpeed=data.calledUseCannon=!1},{id:"CastrumAbania Magna Roader Wild Speed",type:"StartsUsing",netRegex:{source:"Magna Roader",id:"207E",capture:!1},condition:data=>!data.calledWildSpeed,delaySeconds:6,response:Responses.killAdds(),run:data=>data.calledWildSpeed=!0},{id:"CastrumAbania Magna Roader Mark XLIII Mini Cannon",type:"NameToggle",netRegex:{name:"Mark XLIII Mini Cannon",toggle:"01",capture:!1},condition:data=>!data.calledUseCannon,delaySeconds:6,suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),run:data=>data.calledUseCannon=!0,outputStrings:{text:{en:"Fire cannon at boss",de:"Feuere Kanonen auf den Boss",fr:"Tirez le canon sur le boss",cn:"用炮射BOSS",ko:"보스 파동탄 맞추기",tc:"用炮射BOSS"}}},{id:"CastrumAbania Subject Number XXIV Elemental Overload",type:"StartsUsing",netRegex:{source:"Subject Number XXIV",id:"82A[89A-D]",capture:!1},response:Responses.aoe()},{id:"CastrumAbania Subject Number XXIV Fire II",type:"HeadMarker",netRegex:{id:"00A1"},response:Responses.stackMarkerOn()},{id:"CastrumAbania Subject Number XXIV Blizzard II",type:"HeadMarker",netRegex:{id:"0178"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"CastrumAbania Subject Number XXIV Thunder II",type:"StartsUsing",netRegex:{source:"Subject Number XXIV",id:"82B8",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.getTowers(),outputStrings:{getTowers:{en:"Get Towers",de:"Türme nehmen",fr:"Prenez les tours",ja:"塔を踏む",cn:"踩塔",ko:"장판 하나씩 들어가기",tc:"踩塔"}}},{id:"CastrumAbania Inferno Ketu Slash",type:"StartsUsing",netRegex:{source:"Inferno",id:["1F26","208B","208C"]},response:Responses.tankBuster()},{id:"CastrumAbania Inferno Adds",type:"AddedCombatant",netRegex:{npcNameId:"6270",capture:!1},response:Responses.killAdds()},{id:"CastrumAbania Inferno Rahu Ray",type:"HeadMarker",netRegex:{id:"004A"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"CastrumAbania Inferno Rahu Comet",type:"StartsUsing",netRegex:{source:"Inferno",id:["2088","2089"],capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Small comet knockback",de:"Kleiner Kometenrückstoß",fr:"Poussée de la petite comète",cn:"小彗星击退",ko:"작은 혜성 넉백",tc:"小彗星擊退"}}}],timelineReplace:[{locale:"de",replaceSync:{Inferno:"Inferno","Magna Roader":"Magna Rotula","Mark XLIII Mini Cannon":"Kleingeschütz Xliii","Project Aegis":"Projekt Aegis","Subject Number XXIV":"Experiment Nummer XXIV","Terrestrial Weaponry":"Bodenwaffenentwicklung","The Assessment Grounds":"Evaluationsgelände"},replaceText:{"--adds--":"--Adds--","Barrier Shift":"Barrierewechsel","Blizzard II":"Eisra","Elemental Overload":"Elementarschub","(?<!Magitek )Fire II(?!I)":"Feura","Gale Cut":"Sturmschnitt","Ice Grid":"Eisgitter","Ketu & Rahu":"Ketoh & Rahu","Ketu Cut":"Ketoh-Schnitt","Ketu Slash":"Ketoh-Hieb","Magitek Fire II(?!I)":"Magitek-Feura","Magitek Fire III":"Magitek-Feuga","Rahu Blaster":"Rahu-Blaster","Rahu Cut":"Rahu-Schnitt","Sparking Current":"Elektrofunke",Stab:"Durchstoß","System Error":"Systemfehler","Thunder II":"Blitzra",Towers:"Türme",Triflame:"Dreifachflamme",Wheel:"Rad","Wild Speed":"Heißlaufen"}},{locale:"fr",replaceSync:{Inferno:"Inferno","Magna Roader":"magna rouleur magitek","Mark XLIII Mini Cannon":"Mortier Type Xliii","Project Aegis":"Projet Aegis","Subject Number XXIV":"sujet expérimental Numéro XXIV","Terrestrial Weaponry":"Armement terrestre","The Assessment Grounds":"Terrain d'évaluation"},replaceText:{"--adds--":"--adds--","Barrier Shift":"Change-Barrière","Blizzard II":"Extra Glace","Elemental Overload":"Amplification élémentaire","(?<!Magitek )Fire II(?!I)":"Extra Feu","Gale Cut":"Chute de pointes","Ice Grid":"Lacis glacé","Ketu & Rahu":"Ketu et Rahu","Ketu Cut":"Dépassement Ketu","Ketu Slash":"Taillade Ketu","Magitek Fire II(?!I)":"Extra Feu magitek","Magitek Fire III":"Méga Feu magitek","Rahu Blaster":"Canon Rahu","Rahu Cut":"Dépassement Rahu","Sparking Current":"Courant étincelant",Stab:"Poignardage","System Error":"Erreur système","Thunder II":"Extra Foudre",Towers:"Tours",Triflame:"Triflamme",Wheel:"Roue","Wild Speed":"Course folle"}},{locale:"ja",replaceSync:{Inferno:"インフェルノ","Magna Roader":"魔導マグナローダー","Mark XLIII Mini Cannon":"Xliii式小臼砲","Project Aegis":"強化実験房","Subject Number XXIV":"実験体ナンバーXXIV","Terrestrial Weaponry":"陸戦兵器開発房","The Assessment Grounds":"性能試験場"},replaceText:{"--adds--":"--雑魚--","Barrier Shift":"バリアチェンジ","Blizzard II":"ブリザラ","Elemental Overload":"エレメンタルブースト","(?<!Magitek )Fire II(?!I)":"ファイラ","Gale Cut":"烈風殺","Ice Grid":"アイスグリッド","Ketu & Rahu":"ケトゥ＆ラフ","Ketu Cut":"ケトゥ・リミッターカット","Ketu Slash":"ケトゥ・スラッシュ","Magitek Fire II(?!I)":"魔導ファイラ","Magitek Fire III":"魔導ファイガ","Rahu Blaster":"ラフ・ブラスター","Rahu Cut":"ラフ・リミッターカット","Sparking Current":"カレントスパーク",Stab:"刺突",Towers:"塔","System Error":"システムエラー","Thunder II":"サンダラ",Triflame:"スリーフレイム",Wheel:"ホイール","Wild Speed":"暴走"}},{locale:"cn",replaceSync:{Inferno:"炼狱炎魔","Magna Roader":"魔导机车大魔","Mark XLIII Mini Cannon":"43式小迫击炮","Project Aegis":"强化实验室","Subject Number XXIV":"024号","Terrestrial Weaponry":"陆战兵器开发室","The Assessment Grounds":"性能试验场"},replaceText:{"--adds--":"--小怪--","Barrier Shift":"护盾转换","Blizzard II":"冰冻","Elemental Overload":"元素过载","(?<!Magitek )Fire II(?!I)":"烈炎","Gale Cut":"烈风杀","Ice Grid":"冰格","Ketu & Rahu":"罗睺计都","Ketu Cut":"计都限制器减档","Ketu Slash":"计都挥","Magitek Fire II(?!I)":"魔导烈炎","Magitek Fire III":"魔导爆炎","Rahu Blaster":"罗睺冲击波","Rahu Cut":"罗睺限制器减档","Sparking Current":"电流火花",Stab:"突刺","System Error":"系统错误","Thunder II":"震雷",Towers:"塔",Triflame:"三炎",Wheel:"车轮","Wild Speed":"猛冲"}},{locale:"tc",replaceSync:{Inferno:"煉獄炎魔","Magna Roader":"魔導機車大魔","Mark XLIII Mini Cannon":"43式小迫擊砲","Project Aegis":"強化實驗室","Subject Number XXIV":"實驗體024號","Terrestrial Weaponry":"陸戰兵器開發室","The Assessment Grounds":"性能試驗場"},replaceText:{"--adds--":"--小怪--","Barrier Shift":"變換護盾","Blizzard II":"中暴雪","Elemental Overload":"元素超載","(?<!Magitek )Fire II(?!I)":"中火焰","Gale Cut":"烈風殺","Ice Grid":"冰格","Ketu & Rahu":"羅睺計都","Ketu Cut":"計都限制器減檔","Ketu Slash":"計都揮","Magitek Fire II(?!I)":"魔導中火焰","Magitek Fire III":"魔導大火焰","Rahu Blaster":"羅睺衝擊波","Rahu Cut":"羅睺限制器減檔","Sparking Current":"電流火花",Stab:"突刺","System Error":"系統錯誤","Thunder II":"中雷電",Towers:"塔",Triflame:"三炎",Wheel:"車輪","Wild Speed":"猛衝"}},{locale:"ko",replaceSync:{Inferno:"인페르노","Magna Roader":"마도 마그나로더","Mark XLIII Mini Cannon":"XLIII식 소형 박격포","Project Aegis":"강화실험실","Subject Number XXIV":"실험체 XXIV호","Terrestrial Weaponry":"지상 병기 개발실","The Assessment Grounds":"성능 시험장"},replaceText:{"--adds--":"--쫄--","Barrier Shift":"보호막 변환","Blizzard II":"블리자라","Elemental Overload":"속성 충전","(?<!Magitek )Fire II(?!I)":"파이라","Gale Cut":"진공 칼날","Ice Grid":"얼음 격자","Ketu & Rahu":"케투와 라후","Ketu Cut":"케투 리미터 해제","Ketu Slash":"케투 난도질","Magitek Fire II(?!I)":"마도 파이라","Magitek Fire III":"마도 파이가","Rahu Blaster":"라후 폭파","Rahu Cut":"라후 리미터 해제","Sparking Current":"전류 방사",Stab:"찌르기","System Error":"시스템 오류","Thunder II":"선더라",Towers:"기둥",Triflame:"세 갈래 화염",Wheel:"바퀴","Wild Speed":"폭주"}}]},castrum_abania_default=triggerSet;__add("04-sb/dungeon/castrum_abania.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "790" } window 0,1
13.5 "Magitek Fire II" Ability { id: "1F15", source: "Magna Roader" }
18.6 "Magitek Fire II" Ability { id: "1F15", source: "Magna Roader" }
25.7 "Magitek Fire III" Ability { id: "1F16", source: "Magna Roader" }
35.5 "--untargetable--"
35.5 "--sync--" Ability { id: "207E", source: "Magna Roader" } window 5,5 # boss moves south first, can delay timeline
35.6 "Wild Speed 1" #Ability { id: "1FF8", source: "Magna Roader" }
36.6 "Wild Speed 2" #Ability { id: "1FF8", source: "Magna Roader" }
37.6 "Wild Speed 3" #Ability { id: "1FF8", source: "Magna Roader" }
38.6 "Wild Speed 4" #Ability { id: "1FF8", source: "Magna Roader" }
45.7 "--sync--" Ability { id: "207E", source: "Magna Roader" }
45.8 "Wild Speed 1" #Ability { id: "1FF8", source: "Magna Roader" }
46.8 "Wild Speed 2" #Ability { id: "1FF8", source: "Magna Roader" }
47.8 "Wild Speed 3" #Ability { id: "1FF8", source: "Magna Roader" }
48.8 "Wild Speed 4" #Ability { id: "1FF8", source: "Magna Roader" }
55.9 "--sync--" Ability { id: "207E", source: "Magna Roader" }
56.0 "Wild Speed 1" #Ability { id: "1FF8", source: "Magna Roader" }
57.0 "Wild Speed 2" #Ability { id: "1FF8", source: "Magna Roader" }
58.0 "Wild Speed 3" #Ability { id: "1FF8", source: "Magna Roader" }
59.0 "Wild Speed 4" #Ability { id: "1FF8", source: "Magna Roader" }
66.1 "--sync--" Ability { id: "207E", source: "Magna Roader" }
66.2 "Wild Speed 1" #Ability { id: "1FF8", source: "Magna Roader" }
67.2 "Wild Speed 2" #Ability { id: "1FF8", source: "Magna Roader" }
68.2 "Wild Speed 3" #Ability { id: "1FF8", source: "Magna Roader" }
69.2 "Wild Speed 4" #Ability { id: "1FF8", source: "Magna Roader" }
70.2 "--targetable--"
70.2 "--sync--" StartsUsing { id: "1F16", source: "Magna Roader" } window 40,10
73.2 "Magitek Fire III" Ability { id: "1F16", source: "Magna Roader" }
77.3 "Wheel" Ability { id: "1F14", source: "Magna Roader" } window 47,10 # can jump here instead after being hit with the cannons
84.8 "Magitek Fire II" Ability { id: "1F15", source: "Magna Roader" }
89.9 "Magitek Fire II" Ability { id: "1F15", source: "Magna Roader" }
94.1 "Wheel" Ability { id: "1F14", source: "Magna Roader" }
101.6 "Magitek Fire III" Ability { id: "1F16", source: "Magna Roader" }
105.7 "Wheel" Ability { id: "1F14", source: "Magna Roader" }
113.2 "Magitek Fire II" Ability { id: "1F15", source: "Magna Roader" }
118.4 "Magitek Fire II" Ability { id: "1F15", source: "Magna Roader" }
133.3 "--untargetable--"
133.3 "--sync--" Ability { id: "207E", source: "Magna Roader" } window 60,60 jump 35.5
133.4 "Wild Speed 1" #Ability { id: "1FF8", source: "Magna Roader" }
134.4 "Wild Speed 2" #Ability { id: "1FF8", source: "Magna Roader" }
135.4 "Wild Speed 3" #Ability { id: "1FF8", source: "Magna Roader" }
136.4 "Wild Speed 4" #Ability { id: "1FF8", source: "Magna Roader" }
143.5 "--sync--" #Ability { id: "207E", source: "Magna Roader" }
143.6 "Wild Speed 1" #Ability { id: "1FF8", source: "Magna Roader" }
144.6 "Wild Speed 2" #Ability { id: "1FF8", source: "Magna Roader" }
145.6 "Wild Speed 3" #Ability { id: "1FF8", source: "Magna Roader" }
146.6 "Wild Speed 4" #Ability { id: "1FF8", source: "Magna Roader" }
153.7 "--sync--" #Ability { id: "207E", source: "Magna Roader" }
153.8 "Wild Speed 1" #Ability { id: "1FF8", source: "Magna Roader" }
154.8 "Wild Speed 2" #Ability { id: "1FF8", source: "Magna Roader" }
155.8 "Wild Speed 3" #Ability { id: "1FF8", source: "Magna Roader" }
156.8 "Wild Speed 4" #Ability { id: "1FF8", source: "Magna Roader" }
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "791" } window 10000,0
1008.3 "--sync--" StartsUsing { id: "82A9", source: "Subject Number XXIV" } window 10,10 jump 1095 # fire phase first
1008.3 "--sync--" StartsUsing { id: "82A8", source: "Subject Number XXIV" } window 10,10 jump 1144.7 # ice phase first
1008.3 "--sync--" StartsUsing { id: "82AA", source: "Subject Number XXIV" } window 10,10 jump 1193.6 # thunder phase first
1013.2 "Elemental Overload (Random)"
1100.0 "Elemental Overload (Fire)" Ability { id: "82A(9|C)", source: "Subject Number XXIV" }
1112.2 "Triflame" Ability { id: "82B7", source: "Subject Number XXIV" }
1118.9 "Fire II" Ability { id: "82B6", source: "Subject Number XXIV" }
1130.0 "Triflame" Ability { id: "82B7", source: "Subject Number XXIV" }
1132.6 "Triflame" Ability { id: "82B7", source: "Subject Number XXIV" }
1133.6 "Fire II" Ability { id: "82B6", source: "Subject Number XXIV" }
1134.6 "System Error" Ability { id: "82B3", source: "Subject Number XXIV" }
1149.7 "Elemental Overload (Ice)" Ability { id: "82A(8|B)", source: "Subject Number XXIV" }
1161.1 "Ice Grid" Ability { id: "82B4", source: "Subject Number XXIV" }
1167.8 "Blizzard II" Ability { id: "82B5", source: "Subject Number XXIV" }
1178.8 "Ice Grid" Ability { id: "82B4", source: "Subject Number XXIV" }
1181.4 "Ice Grid" Ability { id: "82B4", source: "Subject Number XXIV" }
1182.4 "Blizzard II" Ability { id: "82B5", source: "Subject Number XXIV" }
1183.5 "System Error" Ability { id: "82B3", source: "Subject Number XXIV" }
1198.6 "Elemental Overload (Thunder)" Ability { id: "82A(A|D)", source: "Subject Number XXIV" }
1211.6 "Thunder II" Ability { id: "82B8", source: "Subject Number XXIV" }
1213.1 "--sync--" Ability { id: "82BB", source: "Subject Number XXIV" }
1218.1 "Sparking Current" Ability { id: "82BA", source: "Subject Number XXIV" }
1227.0 "--sync--" Ability { id: "82BB", source: "Subject Number XXIV" }
1230.4 "Thunder II" Ability { id: "82B8", source: "Subject Number XXIV" }
1232.1 "Sparking Current" Ability { id: "82BA", source: "Subject Number XXIV" }
1234.5 "Thunder II" Ability { id: "82B8", source: "Subject Number XXIV" }
1236.1 "System Error" Ability { id: "82B3", source: "Subject Number XXIV" }
1251.2 "Elemental Overload (Fire)" Ability { id: "82AC", source: "Subject Number XXIV" } jump 1100
1262.5 "Triflame" #Ability { id: "82B7", source: "Subject Number XXIV" }
1269.2 "Fire II" #Ability { id: "82B6", source: "Subject Number XXIV" }
1280.2 "Triflame" #Ability { id: "82B7", source: "Subject Number XXIV" }
1282.8 "Triflame" #Ability { id: "82B7", source: "Subject Number XXIV" }
1283.8 "Fire II" #Ability { id: "82B6", source: "Subject Number XXIV" }
1284.9 "System Error" #Ability { id: "82B3", source: "Subject Number XXIV" }
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "792" } window 10000,0
2010.4 "Ketu Slash" Ability { id: "1F26", source: "Inferno" }
2017.9 "Rahu Blaster" Ability { id: "1F29", source: "Inferno" }
2028.8 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2045.0 "Ketu Cut 1" Ability { id: "2086", source: "Inferno" } window 50,50
2054.7 "Ketu Slash" Ability { id: "208B", source: "Inferno" }
2062.3 "Rahu Blaster" Ability { id: "1F29", source: "Inferno" }
2069.8 "Ketu Slash" Ability { id: "208B", source: "Inferno" }
2079.9 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2087.9 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2096.8 "Rahu Blaster" Ability { id: "1F29", source: "Inferno" }
2104.3 "Ketu Slash" Ability { id: "208B", source: "Inferno" }
2119.2 "Rahu Cut 1" Ability { id: "2087", source: "Inferno" } window 50,50
2123.3 "--adds--"
2128.8 "Ketu Slash" Ability { id: "208B", source: "Inferno" }
2136.3 "Rahu Blaster" Ability { id: "208E", source: "Inferno" }
2143.9 "Ketu Slash" Ability { id: "208B", source: "Inferno" }
2151.4 "Rahu Blaster" Ability { id: "208E", source: "Inferno" }
2159.8 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2167.8 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2175.6 "Rahu Blaster" Ability { id: "208E", source: "Inferno" }
2183.1 "Ketu Slash" Ability { id: "208B", source: "Inferno" }
2197.9 "Ketu Cut 2" Ability { id: "2086", source: "Inferno" } window 50,50
2201.8 "--adds--"
2207.7 "Ketu Slash" Ability { id: "208C", source: "Inferno" }
2215.3 "Rahu Blaster" Ability { id: "208E", source: "Inferno" }
2222.9 "Ketu Slash" Ability { id: "208C", source: "Inferno" }
2230.4 "Rahu Blaster" Ability { id: "208E", source: "Inferno" }
2238.5 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2246.5 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2254.3 "Rahu Blaster" Ability { id: "208E", source: "Inferno" }
2261.9 "Ketu Slash" Ability { id: "208C", source: "Inferno" }
2276.8 "Rahu Cut 2" Ability { id: "2087", source: "Inferno" } window 150,150
2286.4 "Ketu Slash" Ability { id: "208C", source: "Inferno" }
2294.0 "Rahu Blaster" Ability { id: "208F", source: "Inferno" }
2301.5 "Ketu Slash" Ability { id: "208C", source: "Inferno" }
2309.0 "Rahu Blaster" Ability { id: "208F", source: "Inferno" }
2317.3 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2325.4 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2333.2 "Rahu Blaster" Ability { id: "208F", source: "Inferno" }
2340.7 "Ketu Slash" Ability { id: "208C", source: "Inferno" }
2351.6 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2359.7 "Ketu & Rahu" Ability { id: "1F25", source: "Inferno" }
2367.6 "Rahu Blaster" Ability { id: "208F", source: "Inferno" }
2375.2 "Ketu Slash" Ability { id: "208C", source: "Inferno" } window 20,200 jump 2340.7
2386.1 "Ketu & Rahu" #Ability { id: "1F25", source: "Inferno" }
2394.2 "Ketu & Rahu" #Ability { id: "1F25", source: "Inferno" }
2402.1 "Rahu Blaster" #Ability { id: "208F", source: "Inferno" }`);__add("04-sb/dungeon/castrum_abania.ts",castrum_abania_default);})();
