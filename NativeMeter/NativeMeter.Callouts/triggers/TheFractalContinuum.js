(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"TheFractalContinuum",zoneId:zone_id_default.TheFractalContinuum,timelineFile:"fractal_continuum.txt",timelineTriggers:[{id:"Fractal Atmospheric Displacement",regex:/Atmospheric Displacement/,beforeSeconds:5,response:Responses.aoe()},{id:"Fractal Sanctification",regex:/Sanctification/,beforeSeconds:5,response:Responses.tankCleave()},{id:"Fractal Unholy",regex:/Unholy/,beforeSeconds:5,response:Responses.aoe()}],triggers:[{id:"Fractal Rapid Sever",type:"StartsUsing",netRegex:{id:"F7A",source:"Phantom Ray"},response:Responses.tankBuster()},{id:"Fractal Slash",type:"StartsUsing",netRegex:{id:"F83",source:"Minotaur",capture:!1},response:Responses.awayFromFront()},{id:"Fractal Swipe",type:"StartsUsing",netRegex:{id:"F81",source:"Minotaur",capture:!1},response:Responses.awayFromFront()},{id:"Fractal Small Swing",type:"StartsUsing",netRegex:{id:"F82",source:"Minotaur",capture:!1},response:Responses.getOut()},{id:"Fractal Big Swing",type:"StartsUsing",netRegex:{id:"F87",source:"Minotaur",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Use a cage",de:"Benutze einen Käfig",fr:"Utilisez un incubateur",ja:"キメラ培養器を使う",cn:"打开笼子",ko:"키메라 배양기 사용하기",tc:"打開籠子"}}},{id:"Fractal Aetherochemical Bomb",type:"GainsEffect",netRegex:{effectId:"2D3",capture:!1},condition:data=>data.CanCleanse(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Cleanse bomb",de:"Reinige Bomben-Debuff",fr:"Guérison => Debuff bombe",ja:"エスナ：魔科学爆弾",cn:"康复魔炸弹",ko:"폭탄 디버프 해제",tc:"復原 魔炸彈debuff"}}},{id:"Fractal Alarums",type:"AddedCombatant",netRegex:{name:"Clockwork Alarum",capture:!1},suppressSeconds:5,response:Responses.killAdds()}],timelineReplace:[{locale:"de",replaceSync:{"Clockwork Alarum":"Uhrwerk-Alarm","Exhibit level III":"Ausstellungssektor III",Minotaur:"Minotaurus","Phantom Ray":"Phantomschimmer","Repository Node":"Verwahrungsknoten","The Curator":"Kurator","The high-level incubation bay":"Inkubationskammer","The reality augmentation bay":"Dilatationskammer"},replaceText:{"(?<!1)111-Tonze Swing":"111-Tonzen-Schwung","10-Tonze Slash":"11-Tonzen-Schlag","11-Tonze Swipe":"11-Tonzen-Hieb","1111-Tonze Swing":"1111-Tonzen-Schwung","Aetherochemical Explosive":"Ätherochemisches Explosivum","Aetherochemical Mine":"Ätherochemische Mine","Atmospheric Compression":"Schnittdruck","Atmospheric Displacement":"Schnitttest","Damage Up":"Schaden +","Disorienting Groan":"Kampfgebrüll","Double Sever":"Zweifachabtrennung",Feast:"Festmahl","Rapid Sever":"Radikale Abtrennung",Sanctification:"Sanktifikation","The Educator":"Zuchtmeister",Unholy:"Unheilig","Zoom In":"Heranholen"}},{locale:"fr",replaceSync:{"Clockwork Alarum":"Alarum mécanique","Exhibit level III":"secteur d'exposition III",Minotaur:"Minotaure","Phantom Ray":"Rayon fantomatique","Repository Node":"Sphère de dépôt","The Curator":"Conservateur","The high-level incubation bay":"la Chambre d'incubation chimérique","The reality augmentation bay":"la Salle de distorsion de la réalité"},replaceText:{"\\?":" ?","(?<!1)111-Tonze Swing":"Swing de 111 tonz","10-Tonze Slash":"Taillade de 10 tonz","11-Tonze Swipe":"Fauche de 11 tonz","1111-Tonze Swing":"Swing de 1111 tonz","Aetherochemical Explosive":"Bombe magismologique","Aetherochemical Mine":"Mine magismologique","Atmospheric Compression":"Écrasement","Atmospheric Displacement":"Moulinet infernal","Damage Up":"Bonus de dégats","Disorienting Groan":"Cri désorientant","Double Sever":"Double tranchage",Feast:"Festin","Rapid Sever":"Tranchage rapide",Sanctification:"Sanctification","The Educator":"Disciplinaire",Unholy:"Sombre miracle","Zoom In":"Charge"}},{locale:"ja",replaceSync:{"Clockwork Alarum":"アラガンワーク・アラーム","Exhibit level III":"第III展示区",Minotaur:"ミノタウロス","Phantom Ray":"ファントムレイ","Repository Node":"収蔵システム","The Curator":"キュレーター","The high-level incubation bay":"特級キメラ培養室","The reality augmentation bay":"現実拡張室"},replaceText:{"(?<!1)111-Tonze Swing":"111トンズ・スイング","10-Tonze Slash":"10トンズ・スラッシュ","11-Tonze Swipe":"11トンズ・スワイプ","1111-Tonze Swing":"1111トンズ・スイング","Aetherochemical Explosive":"魔科学爆弾","Aetherochemical Mine":"魔科学地雷","Atmospheric Compression":"剣圧","Atmospheric Displacement":"剣風","Damage Up":"ダメージ上昇","Disorienting Groan":"雄叫び","Double Sever":"多重斬り",Feast:"フィースト","Rapid Sever":"滅多斬り",Sanctification:"聖別の光","The Educator":"エデュケーター",Unholy:"アンホーリー","Zoom In":"ズームイン"}},{locale:"cn",replaceSync:{"Clockwork Alarum":"发条报警虫","Exhibit level III":"第三展示区",Minotaur:"弥诺陶洛斯","Phantom Ray":"幻影光","Repository Node":"收藏系统","The Curator":"博物总管","The high-level incubation bay":"特级合成兽培养室","The reality augmentation bay":"现实增强室"},replaceText:{"(?<!1)111-Tonze Swing":"百十一吨回转","10-Tonze Slash":"十吨挥打","11-Tonze Swipe":"十一吨横扫","1111-Tonze Swing":"千百十一吨回转","Aetherochemical Explosive":"魔科学炸弹","Aetherochemical Mine":"魔科学地雷","Atmospheric Compression":"剑压","Atmospheric Displacement":"剑风","Damage Up":"伤害提高","Disorienting Groan":"吼叫","Double Sever":"多重斩击",Feast:"飨宴","Rapid Sever":"急促斩击",Sanctification:"祝圣之光","The Educator":"管教",Unholy:"邪圣","Zoom In":"放大"}},{locale:"tc",replaceSync:{"Clockwork Alarum":"發條報警蟲","Exhibit level III":"第三展示區",Minotaur:"米諾陶洛斯","Phantom Ray":"魅影射線","Repository Node":"收藏系統","The Curator":"博物總管","The high-level incubation bay":"特級合成獸培養室","The reality augmentation bay":"現實增強室"},replaceText:{"(?<!1)111-Tonze Swing":"百十一噸迴轉","10-Tonze Slash":"十噸揮打","11-Tonze Swipe":"十一噸橫掃","1111-Tonze Swing":"千百十一噸迴轉","Aetherochemical Explosive":"魔科學炸彈","Aetherochemical Mine":"魔科學地雷","Atmospheric Compression":"劍壓","Atmospheric Displacement":"劍風","Damage Up":"超頻","Disorienting Groan":"吼叫","Double Sever":"多重斬擊",Feast:"饗宴","Rapid Sever":"急促斬擊",Sanctification:"祝聖之光","The Educator":"管教",Unholy:"邪聖","Zoom In":"放大"}},{locale:"ko",replaceSync:{"Clockwork Alarum":"알라그 태엽경보장치","Exhibit level III":"제III전시구역",Minotaur:"미노타우로스","Phantom Ray":"환영 광선","Repository Node":"소장 시스템","The Curator":"전시 책임자","The high-level incubation bay":"특급 키메라 배양실","The reality augmentation bay":"현실확장실"},replaceText:{"(?<!1)111-Tonze Swing":"111톤즈 휘두르기","10-Tonze Slash":"10톤즈 베기","11-Tonze Swipe":"11톤즈 후려치기","1111-Tonze Swing":"1111톤즈 휘두르기","Aetherochemical Explosive":"마과학 폭탄","Aetherochemical Mine":"마과학 지뢰","Atmospheric Compression":"검압","Atmospheric Displacement":"칼바람","Damage Up":"주는 피해량 증가","Disorienting Groan":"우렁찬 외침","Double Sever":"다중 베기",Feast:"사육제","Rapid Sever":"마구 베기",Sanctification:"축성의 빛","The Educator":"교육자",Unholy:"부정함","Zoom In":"확대"}}]},fractal_continuum_default=triggerSet;__add("03-hw/dungeon/fractal_continuum.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "60D" } window 0,1
10.3 "Rapid Sever" Ability { id: "F7A", source: "Phantom Ray" } window 15,15
16.6 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
21.4 "Double Sever 1" Ability { id: "F7[BC]", source: "Phantom Ray" }
25.6 "Double Sever 2" Ability { id: "F7[BC]", source: "Phantom Ray" }
27.4 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
41.5 "Rapid Sever" Ability { id: "F7A", source: "Phantom Ray" } window 15,15
47.7 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
52.5 "Double Sever 1" Ability { id: "F7[BC]", source: "Phantom Ray" }
56.5 "Double Sever 2" Ability { id: "F7[BC]", source: "Phantom Ray" }
58.3 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
72.4 "Rapid Sever" Ability { id: "F7A", source: "Phantom Ray" } window 15,15 jump 41.5
78.6 "Atmospheric Displacement"
83.3 "Double Sever 1"
87.4 "Double Sever 2"
89.2 "Atmospheric Displacement"
100.0 "Damage Up" Ability { id: "F7F", source: "Phantom Ray" } window 100,30 #Overclock
104.8 "Double Sever 1" Ability { id: "F7[BC]", source: "Phantom Ray" }
107.6 "Atmospheric Compression" Ability { id: "F80", source: "Phantom Ray" }
109.0 "Double Sever 2" Ability { id: "F7[BC]", source: "Phantom Ray" }
111.8 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
118.9 "Rapid Sever" Ability { id: "F7A", source: "Phantom Ray" }
124.0 "Rapid Sever" Ability { id: "F7A", source: "Phantom Ray" }
128.2 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
133.1 "Double Sever 1" Ability { id: "F7[BC]", source: "Phantom Ray" }
137.3 "Double Sever 2" Ability { id: "F7[BC]", source: "Phantom Ray" }
139.0 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
146.1 "Atmospheric Displacement" Ability { id: "F7E", source: "Phantom Ray" }
148.4 "Damage Up" Ability { id: "F7F", source: "Phantom Ray" } window 15,15 jump 100
153.2 "Double Sever 1"
156.0 "Atmospheric Compression"
157.4 "Double Sever 2"
160.2 "Atmospheric Displacement"
167.3 "Rapid Sever"
172.4 "Rapid Sever"
176.6 "Atmospheric Displacement"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "60E" } window 1999,5
1008.8 "11-Tonze Swipe" Ability { id: "F81", source: "Minotaur" } window 9,9
1019.0 "111-Tonze Swing" Ability { id: "F82", source: "Minotaur" } window 20,20
1028.2 "Disorienting Groan" Ability { id: "F84", source: "Minotaur" }
1029.4 "Zoom In x3" Ability { id: "F86", source: "Minotaur" } duration 3.7
1034.3 "10-Tonze Slash" Ability { id: "F83", source: "Minotaur" } window 20,20
1043.5 "11-Tonze Swipe" Ability { id: "F81", source: "Minotaur" }
1048.0 "--sync--" HeadMarker { id: "0036", target: "Minotaur" } window 45,15 jump 1151
1064.2 "Feast?"
1064.3 "1111-Tonze Swing?" Ability { id: "F87", source: "Minotaur" } window 1,10 jump 1167.3
1076.4 "11-Tonze Swipe"
1086.7 "111-Tonze Swing"
1151.0 "--sync--" #landing for correct cage use
1167.2 "Feast" Ability { id: "F88", source: "Minotaur" } window 15,15
1167.3 "--sync--" #landing for missed cage
1179.4 "11-Tonze Swipe" Ability { id: "F81", source: "Minotaur" } window 15,15
1189.7 "111-Tonze Swing" Ability { id: "F82", source: "Minotaur" } window 20,20
1199.0 "Disorienting Groan" Ability { id: "F84", source: "Minotaur" }
1200.1 "Zoom In x3" Ability { id: "F86", source: "Minotaur" } duration 3.7
1204.7 "10-Tonze Slash" Ability { id: "F83", source: "Minotaur" } window 20,20
1214.0 "11-Tonze Swipe" Ability { id: "F81", source: "Minotaur" }
1219.0 "--sync--" HeadMarker { id: "0036", target: "Minotaur" } window 45,15 jump 1151
1235.2 "Feast?"
1235.3 "1111-Tonze Swing?" Ability { id: "F87", source: "Minotaur" } window 1,10 jump 1167.3
1247.4 "11-Tonze Swipe"
1263.6 "111-Tonze Swing"
2000 "--sync--" SystemLogMessage { id: "7DC", param1: "612" } window 2000,0
2006.2 "Sanctification" Ability { id: "F89", source: "The Curator" } window 7,7
2011.4 "Unholy" Ability { id: "F8A", source: "The Curator" }
2020.6 "Sanctification" Ability { id: "F89", source: "The Curator" }
2028.8 "Aetherochemical Explosive" Ability { id: "F8B", source: "The Curator" } window 15,15
2033.0 "Unholy" Ability { id: "F8A", source: "The Curator" }
2035.8 "Sanctification" Ability { id: "F89", source: "The Curator" }
2042.0 "Unholy" Ability { id: "F8A", source: "The Curator" }
2044.1 "Sanctification" Ability { id: "F89", source: "The Curator" }
2053.2 "Aetherochemical Explosive" Ability { id: "F8B", source: "The Curator" }
2066.4 "The Educator" Ability { id: "F8D", source: "The Curator" } window 30,30
2073.2 "Sanctification" Ability { id: "F89", source: "The Curator" }
2078.4 "Unholy" Ability { id: "F8A", source: "The Curator" }
2087.6 "Sanctification" Ability { id: "F89", source: "The Curator" }
2095.8 "Aetherochemical Explosive" Ability { id: "F8B", source: "The Curator" }
2100.0 "Unholy" Ability { id: "F8A", source: "The Curator" }
2102.8 "Sanctification" Ability { id: "F89", source: "The Curator" }
2109.0 "Unholy" Ability { id: "F8A", source: "The Curator" }
2111.1 "Sanctification" Ability { id: "F89", source: "The Curator" }
2120.2 "Aetherochemical Explosive" Ability { id: "F8B", source: "The Curator" }
2133.4 "The Educator" Ability { id: "F8D", source: "The Curator" } window 30,30
2140.2 "Sanctification" Ability { id: "F89", source: "The Curator" } window 15,15 jump 2073.2
2145.4 "Unholy"
2154.6 "Sanctification"
2162.8 "Aetherochemical Explosive"
2167.0 "Unholy"
2169.8 "Sanctification"
2200.0 "Sanctification" Ability { id: "F89", source: "The Curator" }
2203.9 "Aetherochemical Mine" Ability { id: "F8F", source: "Repository Node" } window 2200,10
2205.2 "Unholy" Ability { id: "F8A", source: "The Curator" }
2214.6 "Sanctification" Ability { id: "F89", source: "The Curator" }
2222.7 "Aetherochemical Explosive" Ability { id: "F8B", source: "The Curator" }
2225.0 "Aetherochemical Mine" Ability { id: "F8F", source: "Repository Node" } window 10,10
2226.8 "Unholy" Ability { id: "F8A", source: "The Curator" }
2229.0 "Sanctification" Ability { id: "F89", source: "The Curator" }
2235.0 "Unholy" Ability { id: "F8A", source: "The Curator" }
2237.4 "Sanctification" Ability { id: "F89", source: "The Curator" }
2242.0 "Aetherochemical Mine" Ability { id: "F8F", source: "Repository Node" }
2246.5 "Aetherochemical Explosive" Ability { id: "F8B", source: "The Curator" } window 10,10
2259.7 "The Educator" Ability { id: "F8D", source: "The Curator" }
2267.0 "Sanctification" Ability { id: "F89", source: "The Curator" } window 15,15 jump 2196.1
2270.9 "Aetherochemical Mine"
2272.2 "Unholy"
2281.6 "Sanctification"
2289.7 "Aetherochemical Explosive"
2292.0 "Aetherochemical Mine"
2293.8 "Unholy"
2296.0 "Sanctification"`);__add("03-hw/dungeon/fractal_continuum.ts",fractal_continuum_default);})();
