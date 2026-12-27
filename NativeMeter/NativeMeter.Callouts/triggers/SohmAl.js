(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"SohmAl",zoneId:zone_id_default.SohmAl,comments:{en:"pre-6.2 rework",de:"Vor der 6.2 Überarbeitung",fr:"Avant le remaniement 6.2",cn:"6.2改版前",ko:"6.2 개편 전",tc:"6.2改版前"},timelineFile:"sohm_al.txt",timelineTriggers:[{id:"Sohm Al Raskovnik Bloody Caress",regex:/Bloody Caress/,beforeSeconds:4,response:Responses.tankBuster("info")},{id:"Sohm Al Myath Third Leg Forward",regex:/Third Leg Forward/,beforeSeconds:4,response:Responses.tankBuster("info")},{id:"Sohm Al Tioman Abyssic Buster",regex:/Abyssic Buster/,beforeSeconds:4,response:Responses.tankCleave()}],triggers:[{id:"Sohm Al Myath Stack",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Sohm Al Myath Spread",type:"HeadMarker",netRegex:{id:"008C"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Sohm Al Myath Chyme",type:"AddedCombatant",netRegex:{name:"Chyme Of The Mountain",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Chyme Add",de:"Brei Add töten",fr:"Tuez l'add Chyme",ja:"キームス・マウンテンを倒す",cn:"击杀圣山之糜",ko:"산의 유미즙 처치",tc:"擊殺聖山之糜"}}},{id:"Sohm Al Tioman Meteor",type:"HeadMarker",netRegex:{id:"0007"},condition:conditions_default.targetIsYou(),response:Responses.meteorOnYou()}],timelineReplace:[{locale:"de",replaceSync:{"Chyme Of The Mountain":"Gebirgsbrei",Greenlinn:"Grünklippe","Hess Afah":"Hess Afah",Myath:"Myath",Raskovnik:"Raskovnik","The Wound":"Wunde",Tioman:"Tioman"},replaceText:{"Abyssic Buster":"Abyss-Sprenger","Acid Rain":"Säureregen","Bloody Caress":"Vampirranke","Chaos Blast":"Chaos-Knall",Comet:"Komet","Dark Star":"Dunkler Stern",Ensnare:"Anspringen","Floral Trap":"Saugfalle","Flower Devour":"Riesenappetit",Heavensfall:"Himmelsfall",Leafstorm:"Blättersturm","Mad Dash":"Tollwütiger Sprint","Meteor Impact":"Meteoreinschlag",Overbite:"Überbiss",Phytobeam:"Phytostrahl","Primordial Roar":"Urgebrüll","Razor Scales":"Messerscharfe Schuppen",Spit:"Hypersekretion","Sweet Scent":"Süßlicher Geruch","Third Leg Forward":"Drittes Bein"}},{locale:"fr",replaceSync:{"Chyme Of The Mountain":"Chyme des montagnes",Greenlinn:"Vertaven","Hess Afah":"Hess Afah",Myath:"Myath",Raskovnik:"Raskovnik","The Wound":"La Plaie",Tioman:"Tioman"},replaceText:{"Abyssic Buster":"Brisement abyssal","Acid Rain":"Pluie acide","Bloody Caress":"Caresse sanglante","Chaos Blast":"Explosion de chaos",Comet:"Comète","Dark Star":"Étoile noire",Ensnare:"Piégeage","Floral Trap":"Piège floral","Flower Devour":"Bâfrée",Heavensfall:"Chute céleste",Leafstorm:"Tempête de feuilles","Mad Dash":"Ruée démente","Meteor Impact":"Impact de météore",Overbite:"Morsure violente",Phytobeam:"Rayon solaire","Primordial Roar":"Rugissement primitif","Razor Scales":"Écailles rasantes",Spit:"Crachat","Sweet Scent":"Doux parfum","Third Leg Forward":"Fauchage"}},{locale:"ja",replaceSync:{"Chyme Of The Mountain":"キームス・マウンテン",Greenlinn:"碧の崖","Hess Afah":"ヘス・アファー",Myath:"マイス",Raskovnik:"ラスコヴニク","The Wound":"霊峰の傷",Tioman:"ティオマン"},replaceText:{"Abyssic Buster":"アビスバスター","Acid Rain":"アシッドレイン","Bloody Caress":"ブラッディカレス","Chaos Blast":"カオスブラスト",Comet:"コメット","Dark Star":"ダークスター",Ensnare:"エンスネア","Floral Trap":"フローラルトラップ","Flower Devour":"大食い",Heavensfall:"ヘヴンスフォール",Leafstorm:"リーフストーム","Mad Dash":"マッドダッシュ","Meteor Impact":"メテオインパクト",Overbite:"オーバーバイト",Phytobeam:"ソーラービーム","Primordial Roar":"プライモーディアルロア","Razor Scales":"レーザースケイル",Spit:"放出","Sweet Scent":"スイートセント","Third Leg Forward":"サードレッグ"}},{locale:"cn",replaceSync:{"Chyme Of The Mountain":"圣山之糜",Greenlinn:"碧崖","Hess Afah":"永望顶",Myath:"迈斯龙",Raskovnik:"破锁花王","The Wound":"灵伤",Tioman:"刁曼"},replaceText:{"Abyssic Buster":"深渊破坏","Acid Rain":"酸雨","Bloody Caress":"血腥的爱抚","Chaos Blast":"混沌爆破",Comet:"彗星","Dark Star":"暗星",Ensnare:"诱捕","Floral Trap":"鲜花陷阱","Flower Devour":"狼吞虎咽",Heavensfall:"惊天动地",Leafstorm:"绿叶风暴","Mad Dash":"疯狂泼溅","Meteor Impact":"陨石冲击",Overbite:"咬合",Phytobeam:"植物射线","Primordial Roar":"原始嚎叫","Razor Scales":"鳞刀",Spit:"吐出","Sweet Scent":"香气","Third Leg Forward":"第三腿前扫"}},{locale:"tc",replaceSync:{"Chyme Of The Mountain":"聖山之糜",Greenlinn:"碧崖","Hess Afah":"永望頂",Myath:"邁思",Raskovnik:"破鎖花王","The Wound":"靈傷",Tioman:"刁曼"},replaceText:{"Abyssic Buster":"深淵破壞","Acid Rain":"酸蝕雨","Bloody Caress":"血腥的愛撫","Chaos Blast":"混沌爆破",Comet:"隕星","Dark Star":"暗星",Ensnare:"誘捕","Floral Trap":"鮮花陷阱","Flower Devour":"狼吞虎嚥",Heavensfall:"驚天動地",Leafstorm:"綠葉風暴","Mad Dash":"瘋狂潑濺","Meteor Impact":"隕石衝擊",Overbite:"咬合",Phytobeam:"植物射線","Primordial Roar":"原始嚎叫","Razor Scales":"鱗刀",Spit:"吐出","Sweet Scent":"香氣","Third Leg Forward":"第三腿前掃"}},{locale:"ko",replaceSync:{"Chyme Of The Mountain":"산의 유미즙",Greenlinn:"청록 절벽","Hess Afah":"헤스 아파",Myath:"마이스",Raskovnik:"라스코브니크","The Wound":"영봉의 상처",Tioman:"티오만"},replaceText:{"Abyssic Buster":"심연의 파괴자","Acid Rain":"산성비","Bloody Caress":"피의 애무","Chaos Blast":"혼돈 폭풍",Comet:"혜성","Dark Star":"어둠의 별",Ensnare:"올가미","Floral Trap":"향기의 덫","Flower Devour":"폭식",Heavensfall:"천지 붕괴",Leafstorm:"잎사귀 폭풍","Mad Dash":"광분 질주","Meteor Impact":"운석 낙하",Overbite:"피개 교합",Phytobeam:"태양 광선","Primordial Roar":"태고의 포효","Razor Scales":"날카로운 비늘",Spit:"방출","Sweet Scent":"달콤한 향기","Third Leg Forward":"제3의 다리 전진"}}]},sohm_al_default=triggerSet;__add("03-hw/dungeon/sohm_al.txt",`hideall "--sync--"
hideall "--Reset--"
0 "Start" SystemLogMessage { id: "7DC", param1: "649" } window 0,1
6.2 "Bloody Caress" Ability { id: "ED1", source: "Raskovnik" } window 6.2,0
12.3 "--sync--" Ability { id: "ED2", source: "Raskovnik" }
17.9 "Acid Rain" Ability { id: "ED7", source: "Raskovnik" }
26.4 "Phytobeam" Ability { id: "ED5", source: "Raskovnik" }
33.6 "Bloody Caress" Ability { id: "ED1", source: "Raskovnik" } jump 6.2
39.7 "--sync--" # Ability { id: "ED2", source: "Raskovnik" }
45.3 "Acid Rain" # Ability { id: "ED7", source: "Raskovnik" }
53.9 "Phytobeam" # Ability { id: "ED5", source: "Raskovnik" }
61.1 "Bloody Caress" # Ability { id: "ED1", source: "Raskovnik" }
100.0 "--sync--" StartsUsing { id: "1395", source: "Raskovnik" } window 100,0
103.0 "Sweet Scent" Ability { id: "1395", source: "Raskovnik" } window 103,0
114.6 "Floral Trap" Ability { id: "1391", source: "Raskovnik" }
119.6 "Flower Devour" Ability { id: "1392", source: "Raskovnik" }
125.4 "Spit" Ability { id: "1393", source: "Raskovnik" }
126.5 "--sync--" Ability { id: "1394", source: "Raskovnik" }
136.0 "Floral Trap" Ability { id: "1391", source: "Raskovnik" } jump 114.6
141.0 "Flower Devour" # Ability { id: "1392", source: "Raskovnik" }
146.8 "Spit" # Ability { id: "1393", source: "Raskovnik" }
147.9 "--sync--" # Ability { id: "1394", source: "Raskovnik" }
157.1 "Floral Trap" # Ability { id: "1391", source: "Raskovnik" }
162.1 "Flower Devour" # Ability { id: "1392", source: "Raskovnik" }
167.9 "Spit" # Ability { id: "1393", source: "Raskovnik" }
200.0 "--sync--" StartsUsing { id: "1395", source: "Raskovnik" } window 97,0 jump 100
203.0 "Sweet Scent" Ability { id: "1395", source: "Raskovnik" } window 97,0 jump 103
214.8 "Floral Trap" # Ability { id: "1391", source: "Raskovnik" }
219.8 "Flower Devour" # Ability { id: "1392", source: "Raskovnik" }
225.6 "Spit" # Ability { id: "1393", source: "Raskovnik" }
226.7 "--sync--" # Ability { id: "1394", source: "Raskovnik" }
300.0 "--sync--" StartsUsing { id: "ED6", source: "Raskovnik" } window 300,0
303.0 "Leafstorm" Ability { id: "ED6", source: "Raskovnik" }
308.2 "Bloody Caress" Ability { id: "ED1", source: "Raskovnik" }
314.3 "--sync--" Ability { id: "ED2", source: "Raskovnik" }
319.9 "Acid Rain" Ability { id: "ED7", source: "Raskovnik" }
328.5 "Phytobeam" Ability { id: "ED5", source: "Raskovnik" }
333.7 "Bloody Caress" Ability { id: "ED1", source: "Raskovnik" }
342.8 "Leafstorm" Ability { id: "ED6", source: "Raskovnik" } jump 303
348.0 "Bloody Caress" # Ability { id: "ED1", source: "Raskovnik" }
354.1 "--sync--" # Ability { id: "ED2", source: "Raskovnik" }
359.7 "Acid Rain" # Ability { id: "ED7", source: "Raskovnik" }
368.2 "Phytobeam" # Ability { id: "ED5", source: "Raskovnik" }
373.4 "Bloody Caress" # Ability { id: "ED1", source: "Raskovnik" }
500.0 "--sync--" StartsUsing { id: "1395", source: "Raskovnik" } window 500,0 jump 100
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "64C" } window 1000,1
1006.1 "Third Leg Forward" Ability { id: "1382", source: "Myath" } window 6.1,5
1011.2 "Overbite" Ability { id: "EDB", source: "Myath" }
1019.3 "Razor Scales" Ability { id: "EDC", source: "Myath" }
1024.5 "Third Leg Forward" Ability { id: "1382", source: "Myath" }
1031.6 "Third Leg Forward" Ability { id: "1382", source: "Myath" }
1036.7 "Overbite" Ability { id: "EDB", source: "Myath" }
1044.8 "Razor Scales" Ability { id: "EDC", source: "Myath" } jump 1019.3
1050.0 "Third Leg Forward" # Ability { id: "1382", source: "Myath" }
1057.1 "Third Leg Forward" # Ability { id: "1382", source: "Myath" }
1062.2 "Overbite" # Ability { id: "EDB", source: "Myath" }
1070.3 "Razor Scales" # Ability { id: "EDC", source: "Myath" }
1075.5 "Third Leg Forward" # Ability { id: "1382", source: "Myath" }
1200.0 "Primordial Roar" Ability { id: "EE2", source: "Myath" } window 200,0
1207.1 "Third Leg Forward" Ability { id: "1382", source: "Myath" }
1214.2 "Ensnare" Ability { id: "EDD", source: "Myath" }
1219.2 "Mad Dash" Ability { id: "EE[01]", source: "Myath" }
1221.5 "Ensnare" Ability { id: "EDD", source: "Myath" }
1226.5 "Mad Dash" Ability { id: "EE[01]", source: "Myath" }
1229.0 "Ensnare" Ability { id: "EDD", source: "Myath" }
1236.1 "Mad Dash" Ability { id: "EE[01]", source: "Myath" }
1238.4 "Ensnare" Ability { id: "EDD", source: "Myath" }
1245.4 "Mad Dash" Ability { id: "EE[01]", source: "Myath" }
1249.8 "Third Leg Forward" Ability { id: "1382", source: "Myath" } window 30,5 jump 1006.1
1254.9 "Overbite" # Ability { id: "EDB", source: "Myath" }
1263.0 "Razor Scales" # Ability { id: "EDC", source: "Myath" }
1268.2 "Third Leg Forward" # Ability { id: "1382", source: "Myath" }
1275.3 "Third Leg Forward" # Ability { id: "1382", source: "Myath" }
1280.4 "Overbite" # Ability { id: "EDB", source: "Myath" }
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "64D" } window 2000,1
2006.0 "Abyssic Buster" Ability { id: "EE3", source: "Tioman" } window 6,6
2013.2 "Chaos Blast" Ability { id: "EE5", source: "Tioman" }
2016.5 "--sync--" Ability { id: "EEB", source: "Tioman" }
2020.4 "Abyssic Buster" Ability { id: "EE3", source: "Tioman" }
2030.0 "Comet" Ability { id: "EE6", source: "Tioman" }
2043.7 "Meteor Impact" Ability { id: "1387", source: "Tioman" }
2047.3 "Abyssic Buster" Ability { id: "EE3", source: "Tioman" } jump 2006
2054.5 "Chaos Blast" # Ability { id: "EE5", source: "Tioman" }
2057.8 "--sync--" # Ability { id: "EEB", source: "Tioman" }
2061.7 "Abyssic Buster" # Ability { id: "EE3", source: "Tioman" }
2071.3 "Comet" # Ability { id: "EE6", source: "Tioman" }
2084.9 "Meteor Impact" # Ability { id: "1387", source: "Tioman" }
2200.0 "Heavensfall" Ability { id: "EE7", source: "Tioman" } window 200,0
2223.5 "Dark Star" Ability { id: "EE4", source: "Tioman" } window 5,5
2246.9 "Dark Star" Ability { id: "EE4", source: "Tioman" } window 5,5
2270.4 "Dark Star" Ability { id: "EE4", source: "Tioman" } window 5,5 jump 2223.5
2293.8 "Dark Star" Ability { id: "EE4", source: "Tioman" } window 5,5
2317.3 "Dark Star" Ability { id: "EE4", source: "Tioman" } window 5,5
2300.0 "--sync--" Ability { id: "366", source: "Tioman" } window 100,0
2305.6 "Abyssic Buster" Ability { id: "EE3", source: "Tioman" } window 101,5 jump 2006
2312.8 "Chaos Blast" # Ability { id: "EE5", source: "Tioman" }
2316.1 "--sync--" # Ability { id: "EEB", source: "Tioman" }
2320.0 "Abyssic Buster" # Ability { id: "EE3", source: "Tioman" }
2329.6 "Comet" # Ability { id: "EE6", source: "Tioman" }
2343.2 "Meteor Impact" # Ability { id: "1387", source: "Tioman" }`);__add("03-hw/dungeon/sohm_al.ts",sohm_al_default);})();
