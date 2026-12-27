(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"Xelphatol",zoneId:zone_id_default.Xelphatol,comments:{en:"pre-6.3 rework",de:"Vor der 6.3 Überarbeitung",fr:"Avant le remaniement 6.3",cn:"6.3改版前",ko:"6.3 개편 전",tc:"6.3改版前"},timelineFile:"xelphatol.txt",timelineTriggers:[{id:"Xelphatol Short Burst",regex:/Short Burst/,beforeSeconds:4,suppressSeconds:5,response:Responses.tankBuster()},{id:"Xelphatol On Low",regex:/On Low/,beforeSeconds:5,response:Responses.tankCleave()},{id:"Xelphatol Ixali Aero Buster",regex:/Ixali Aero \(buster\)/,beforeSeconds:4,response:Responses.tankBuster()}],triggers:[{id:"Xelphatol Long Burst",type:"StartsUsing",netRegex:{id:"19C8",source:"Nuzal Hueloc",capture:!1},response:Responses.aoe()},{id:"Xelphatol Hot Blast",type:"StartsUsing",netRegex:{id:"19CC",source:"Floating Turret",capture:!1},response:Responses.getUnder()},{id:"Xelphatol On High",type:"StartsUsing",netRegex:{id:"19CF",source:"Dotoli Ciloc",capture:!1},response:Responses.knockback()},{id:"Xelphatol Dark Wings",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Puddle on YOU",de:"Fläche auf DIR",fr:"Zone au sol sur VOUS",ja:"自分に風",cn:"风圈点名",ko:"장판 대상자",tc:"風圈點名"}}},{id:"Xelphatol Ixali Aero AOE",type:"StartsUsing",netRegex:{id:"19D5",source:"Tozol Huatotl",capture:!1},response:Responses.aoe()},{id:"Xelphatol Bill",type:"HeadMarker",netRegex:{id:"0046"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Xelphatol Hawk",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()}],timelineReplace:[{locale:"de",replaceSync:{"Abalathian Hornbill":"abalathisch(?:e|er|es|en) Hornrabe","Dotoli Ciloc":"Dotoli Ciloc",Garuda:"Garuda","Nuzal Hueloc":"Nuzal Hueloc","The Cage":"Halbhöhle","The Tlachtli":"Tlachtli","The Vortex":"Ursprung des Windes","Tozol Huatotl":"Tozol Huatotl","Floating Turret":"Schwebend(?:e|er|es|en) Geschütz"},replaceText:{"\\(buster\\)":"(Tankbuster)","\\(line\\)":"(Line)","\\(aoe\\)":"(AoE)","Aerial Blast":"Windschlag","Air Raid":"Luftangriff",Bill:"Schnabel","Dark Wings":"Dunkle Schwingen","Eye Of The Storm":"Auge des Sturms",Ingurgitate:"Fütterung","Ixali Aero(?! I)":"Ixal-Wind","Ixali Aero II(?!I)":"Ixal-Windra","Ixali Aero III":"Ixal-Windga",Lift:"Aufsteigen","Long Burst":"Aero-Schuss","Mistral Song":"Mistral-Song","On High":"Brausender Fächersturm","On Low":"Fächersturm","Short Burst":"Kurzer Knall","Summon Garuda":"Beschwörung Garudas",Swiftfeather:"Leichte Feder","Wicked Wheel":"Rad der Bosheit","Wind Blast":"Windknall"}},{locale:"fr",replaceSync:{"Abalathian Hornbill":"bucorve d'Abalathia","Dotoli Ciloc":"Dotoli Ciloc","Floating Turret":"tourelle volante",Garuda:"Garuda","Nuzal Hueloc":"Nuzal Hueloc","The Cage":"Le Nichoir","The Tlachtli":"Tlachtli","The Vortex":"Source des rafales","Tozol Huatotl":"Tozol Huatotl"},replaceText:{"\\(buster\\)":"(Tank buster)","\\(line\\)":"(Ligne)","\\(aoe\\)":"(AoE)","Aerial Blast":"Rafale aérienne","Air Raid":"Raid aérien",Bill:"Bec solide","Dark Wings":"Ailes sombres","Eye Of The Storm":"Œil du cyclone",Ingurgitate:"Nourrissage","Ixali Aero(?! I)":"Vent ixal","Ixali Aero II(?!I)":"Extra Vent ixal","Ixali Aero III":"Méga Vent ixal",Lift:"Montée","Long Burst":"Gros éclatement","Mistral Song":"Chant du mistral","On High":"Grand éventement","On Low":"Éventement","Short Burst":"Petit éclatement","Summon Garuda":"Invocation de Garuda",Swiftfeather:"Plume vive","Wicked Wheel":"Roue mauvaise","Wind Blast":"Coup de vent"}},{locale:"ja",replaceSync:{"Abalathian Hornbill":"アバラシア・ホーンビル","Dotoli Ciloc":"旋風のドトリ・シロック",Garuda:"ガルーダ","Nuzal Hueloc":"飛天のヌザル・フェロック","The Cage":"営巣地門前","The Tlachtli":"タパソリ闘技場","The Vortex":"神前祭壇","Tozol Huatotl":"晴嵐のトゾル・ファトトル","Floating Turret":"バルーンタレット"},replaceText:{"\\(buster\\)":"(タンクバスター)","\\(line\\)":"(直線範囲)","\\(aoe\\)":"(AoE)","Aerial Blast":"エリアルブラスト","Air Raid":"エアレイド",Bill:"ソリッドビル","Dark Wings":"黒風","Eye Of The Storm":"アイ・オブ・ストーム",Ingurgitate:"給餌","Ixali Aero(?! I)":"イクサリエアロ","Ixali Aero II(?!I)":"イクサリエアロラ","Ixali Aero III":"イクサリエアロガ",Lift:"上昇","Long Burst":"エアロショット","Mistral Song":"ミストラルソング","On High":"大扇風","On Low":"扇風","Short Burst":"ショットバースト","Summon Garuda":"ガルーダ召喚",Swiftfeather:"スウィフトフェザー","Wicked Wheel":"ウィケッドホイール","Wind Blast":"ウィンドブラスト"}},{locale:"cn",replaceSync:{"Abalathian Hornbill":"阿巴拉提亚犀鸟","Dotoli Ciloc":"旋风扇 德托里·西罗克",Garuda:"迦楼罗","Nuzal Hueloc":"飞天枪 奴扎尔·怀罗克","The Cage":"巢营门前","The Tlachtli":"塔帕索利斗技场","The Vortex":"风神祭坛","Tozol Huatotl":"晴天霹雳 托佐尔·法托特尔","Floating Turret":"气球炮塔"},replaceText:{"\\(buster\\)":"(死刑)","\\(line\\)":"(直线)","\\(aoe\\)":"(AOE)","Aerial Blast":"大气爆发","Air Raid":"空袭",Bill:"坚喙","Dark Wings":"黑旋风","Eye Of The Storm":"台风眼",Ingurgitate:"掠食","Ixali Aero(?! I)":"鸟人疾风","Ixali Aero II(?!I)":"鸟人烈风","Ixali Aero III":"鸟人暴风",Lift:"上升","Long Burst":"疾风射击","Mistral Song":"寒风之歌","On High":"大扇风","On Low":"扇风","Short Burst":"爆裂射击","Summon Garuda":"召唤迦楼罗",Swiftfeather:"身轻如燕","Wicked Wheel":"邪轮旋风","Wind Blast":"烈风爆射"}},{locale:"tc",replaceSync:{"Abalathian Hornbill":"阿巴拉提亞犀鳥","Dotoli Ciloc":"旋風扇德托里・西羅克",Garuda:"迦樓羅","Nuzal Hueloc":"飛天槍 奴札爾・懷羅克","The Cage":"巢營門前","The Tlachtli":"塔帕索利鬥技場","The Vortex":"風神祭壇","Tozol Huatotl":"晴天霹靂 托佐爾・法托特爾","Floating Turret":"氣球砲塔"},replaceText:{"\\(buster\\)":"(死刑)","\\(line\\)":"(直線)","\\(aoe\\)":"(AOE)","Aerial Blast":"大氣爆發","Air Raid":"空襲",Bill:"堅喙","Dark Wings":"黑旋風","Eye Of The Storm":"颱風眼",Ingurgitate:"掠食","Ixali Aero(?! I)":"鳥人勁風","Ixali Aero II(?!I)":"鳥人中勁風","Ixali Aero III":"鳥人大勁風",Lift:"上升","Long Burst":"勁風射擊","Mistral Song":"寒風之歌","On High":"大扇風","On Low":"扇風","Short Burst":"爆裂射擊","Summon Garuda":"召喚迦樓羅",Swiftfeather:"身輕如燕","Wicked Wheel":"邪輪旋風","Wind Blast":"烈風爆射"}},{locale:"ko",replaceSync:{"Abalathian Hornbill":"아발라시아 뿔부리","Dotoli Ciloc":"선풍의 도톨리 실록",Garuda:"가루다","Nuzal Hueloc":"비천의 누잘 후엘록","The Cage":"거주지 입구","The Tlachtli":"타팍솔리 투기장","The Vortex":"접신 제단","Tozol Huatotl":"청풍의 토졸 후아토틀","Floating Turret":"기구 포탑"},replaceText:{"Aerial Blast":"대기 폭발","Air Raid":"공습",Bill:"단단한 부리","Dark Wings":"흑풍","Eye Of The Storm":"태풍의 눈",Ingurgitate:"먹이 주기","Ixali Aero(?! I)":"이크살 에어로","Ixali Aero II(?!I)":"이크살 에어로라","Ixali Aero III":"이크살 에어로가",Lift:"상승","Long Burst":"바람 사격","Mistral Song":"삭풍의 노래","On High":"대선풍","On Low":"선풍","Short Burst":"폭렬 사격","Summon Garuda":"가루다 소환",Swiftfeather:"깃털 바람","Wicked Wheel":"마녀의 수레바퀴","Wind Blast":"바람 분출"}}]},xelphatol_default=triggerSet;__add("03-hw/dungeon/xelphatol.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "6FD" } window 0,1
7.0 "Short Burst" Ability { id: "19C6", source: "Nuzal Hueloc" } window 7,5
15.1 "Wind Blast" Ability { id: "19C7", source: "Nuzal Hueloc" }
19.2 "Short Burst" Ability { id: "19C6", source: "Nuzal Hueloc" }
24.3 "Lift" Ability { id: "19C9", source: "Nuzal Hueloc" } window 24.3,5
24.8 "--untargetable--"
28.5 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" } window 5,6
36.6 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" }
48.1 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" }
59.6 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" } jump 36.6
71.1 "Air Raid"
82.6 "Air Raid"
94.1 "Air Raid"
100.0 "--sync--" NameToggle { name: "Nuzal Hueloc", toggle: "01" } window 100,5
121.3 "Wind Blast" Ability { id: "19C7", source: "Nuzal Hueloc" } window 21.3,5
129.5 "Long Burst" Ability { id: "19C8", source: "Nuzal Hueloc" }
132.7 "Short Burst" Ability { id: "19C6", source: "Nuzal Hueloc" }
139.8 "Wind Blast" Ability { id: "19C7", source: "Nuzal Hueloc" } jump 121.3
148.0 "Long Burst"
151.2 "Short Burst"
158.3 "Wind Blast"
166.5 "Long Burst"
169.7 "Short Burst"
200.0 "--sync--" StartsUsing { id: "19C9", source: "Nuzal Hueloc" } window 100,5
202.7 "Lift" Ability { id: "19C9", source: "Nuzal Hueloc" }
203.2 "--untargetable--"
206.9 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" }
214.6 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" }
226.1 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" }
237.6 "Air Raid" Ability { id: "19CA", source: "Nuzal Hueloc" } jump 206.9
249.1 "Air Raid"
260.6 "Air Raid"
272.1 "Air Raid"
300.0 "--sync--" NameToggle { name: "Nuzal Hueloc", toggle: "01" } window 100,5
305.3 "Short Burst" Ability { id: "19C6", source: "Nuzal Hueloc" } window 5,10
314.4 "Wind Blast" Ability { id: "19C7", source: "Nuzal Hueloc" }
323.5 "Long Burst" Ability { id: "19C8", source: "Nuzal Hueloc" }
330.7 "Short Burst" Ability { id: "19C6", source: "Nuzal Hueloc" } jump 305.3
339.8 "Wind Blast"
348.9 "Long Burst"
356.1 "Short Burst"
365.2 "Wind Blast"
374.3 "Long Burst"
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "6FE" } window 1000,5
1012.4 "On Low" Ability { id: "19CE", source: "Dotoli Ciloc" }
1024.5 "On High" Ability { id: "19CF", source: "Dotoli Ciloc" } window 24.5,10
1036.7 "On Low" Ability { id: "19CE", source: "Dotoli Ciloc" }
1045.2 "Dark Wings" Ability { id: "19D0", source: "Dotoli Ciloc" }
1055.2 "Swiftfeather" Ability { id: "19D1", source: "Dotoli Ciloc" }
1057.6 "On Low" Ability { id: "19CE", source: "Dotoli Ciloc" }
1068.0 "Dark Wings" Ability { id: "19D0", source: "Dotoli Ciloc" }
1074.6 "On High" Ability { id: "19CF", source: "Dotoli Ciloc" } window 20,20
1076.8 "Dark Wings" Ability { id: "19D0", source: "Dotoli Ciloc" }
1091.8 "On Low" Ability { id: "19CE", source: "Dotoli Ciloc" } jump 1036.7
1100.3 "Dark Wings"
1110.3 "Swiftfeather"
1112.7 "On Low"
1123.1 "Dark Wings"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "6FF" } window 2000,5
2007.1 "Ixali Aero (buster)" Ability { id: "19D3", source: "Tozol Huatotl" } window 7.1,5
2014.2 "Ixali Aero III (aoe)" Ability { id: "19D5", source: "Tozol Huatotl" }
2023.7 "Bill" Ability { id: "19DA", source: "Abalathian Hornbill" }
2028.5 "Ixali Aero (buster)" Ability { id: "19D3", source: "Tozol Huatotl" }
2035.6 "Ixali Aero II (line)" Ability { id: "19D4", source: "Tozol Huatotl" }
2045.3 "Ingurgitate" Ability { id: "19D9", source: "Abalathian Hornbill" } window 10,10
2050.9 "Ixali Aero III (aoe)" Ability { id: "19D5", source: "Tozol Huatotl" }
2055.0 "Ixali Aero (buster)" Ability { id: "19D3", source: "Tozol Huatotl" }
2063.1 "Summon Garuda" Ability { id: "19D7", source: "Tozol Huatotl" } window 63.1,10
2072.7 "Bill" Ability { id: "19DA", source: "Abalathian Hornbill" }
2072.9 "Eye Of The Storm" Ability { id: "19DB", source: "Garuda" }
2074.8 "Mistral Song" Ability { id: "19DC", source: "Garuda" } window 20,20
2078.5 "Ixali Aero II (line)" Ability { id: "19D4", source: "Tozol Huatotl" }
2084.7 "Ixali Aero (buster)" Ability { id: "19D3", source: "Tozol Huatotl" }
2091.8 "Ixali Aero III (aoe)" Ability { id: "19D5", source: "Tozol Huatotl" }
2102.5 "Ingurgitate" Ability { id: "19D9", source: "Abalathian Hornbill" }
2107.1 "Ixali Aero II (line)" Ability { id: "19D4", source: "Tozol Huatotl" }
2112.2 "Ixali Aero III (aoe)" Ability { id: "19D5", source: "Tozol Huatotl" }
2115.4 "Ixali Aero (buster)" Ability { id: "19D3", source: "Tozol Huatotl" }
2127.3 "Summon Garuda" Ability { id: "19D7", source: "Tozol Huatotl" } window 30,30
2136.7 "Bill" Ability { id: "19DA", source: "Abalathian Hornbill" }
2139.0 "Eye Of The Storm" Ability { id: "19DB", source: "Garuda" }
2139.0 "Wicked Wheel" Ability { id: "19DD", source: "Garuda" }
2145.2 "Aerial Blast" Ability { id: "19DE", source: "Garuda" }
2150.7 "Ixali Aero III (aoe)" Ability { id: "19D5", source: "Tozol Huatotl" }
2161.0 "Ixali Aero (buster)" Ability { id: "19D3", source: "Tozol Huatotl" }
2168.1 "Ixali Aero III (aoe)" Ability { id: "19D5", source: "Tozol Huatotl" }
2178.8 "Ingurgitate" Ability { id: "19D9", source: "Abalathian Hornbill" } window 30,30
2183.4 "Ixali Aero II (line)" Ability { id: "19D4", source: "Tozol Huatotl" }
2188.5 "Ixali Aero III (aoe)" Ability { id: "19D5", source: "Tozol Huatotl" }
2191.7 "Ixali Aero (buster)" Ability { id: "19D3", source: "Tozol Huatotl" }
2202.5 "Summon Garuda" Ability { id: "19D7", source: "Tozol Huatotl" } jump 2063.1
2212.1 "Bill"
2212.3 "Eye Of The Storm"
2214.2 "Mistral Song"
2217.9 "Ixali Aero II (line)"
2224.1 "Ixali Aero (buster)"
2231.2 "Ixali Aero III (aoe)"`);__add("03-hw/dungeon/xelphatol.ts",xelphatol_default);})();
