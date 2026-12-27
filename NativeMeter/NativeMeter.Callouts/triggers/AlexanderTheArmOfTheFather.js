(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheArmOfTheFather",zoneId:zone_id_default.AlexanderTheArmOfTheFather,timelineFile:"a3n.txt",timelineTriggers:[{id:"A3N Splash",regex:/Splash/,beforeSeconds:5,response:Responses.aoe()},{id:"A3N Fluid Swing",regex:/Fluid Swing/,beforeSeconds:4,response:Responses.tankCleave()},{id:"A3N Fluid Strike 1",regex:/Wash Away/,beforeSeconds:12,response:Responses.tankCleave()}],triggers:[{id:"A3N Wash Away",type:"StartsUsing",netRegex:{id:"12FF",source:"Living Liquid",capture:!1},response:Responses.goMiddle()},{id:"A3N Cascade",type:"StartsUsing",netRegex:{id:"12F7",source:"Living Liquid",capture:!1},response:Responses.aoe()},{id:"A3N Sluice",type:"HeadMarker",netRegex:{id:"001A"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Sluice on YOU",de:"Schleusenöffnung auf DIR",fr:"Éclusage sur Vous",ja:"自分にスルース",cn:"蓝点名",ko:"봇물 대상자",tc:"藍點名"}}},{id:"A3N Fluid Strike 2",type:"Ability",netRegex:{id:"12FF",source:"Living Liquid",capture:!1},delaySeconds:5,suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"3x Tank Cleave",de:"3x Tank Cleave",fr:"Tank Cleave x3",ja:"タンク強攻撃x3",cn:"3x 顺劈",ko:"광역 탱버 3번",tc:"3x 順劈"}}},{id:"A3N Fluid Strike 3",type:"AddedCombatant",netRegex:{name:"Liquid Limb",capture:!1},suppressSeconds:60,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Repeated tank cleaves",de:"Wiederholte Tank Cleaves",fr:"Répétition de Tank cleaves",ja:"連続タンク強攻撃",cn:"多重顺劈",ko:"광역 탱버 반복",tc:"多重順劈"}}},{id:"A3N Drainage You",type:"Tether",netRegex:{id:"0005",target:"Living Liquid"},condition:(data,matches)=>matches.source===data.me,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drainage on YOU",de:"Entwässerung auf DIR",fr:"Drainage sur VOUS",ja:"自分にドレナージ",cn:"连线点名",ko:"하수로 대상자",tc:"連線點名"}}},{id:"A3N Drainage Tank",type:"Tether",netRegex:{id:"0005",target:"Living Liquid",capture:!1},condition:data=>data.role==="tank",suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get drainage tether",de:"Hole die Entwässerungs-Verbindung",fr:"Prenez un lien de drainage",ja:"線を取る",cn:"接线",ko:"하수로 선 가져오기",tc:"接線"}}},{id:"A3N Ferrofluid Tether",type:"Tether",netRegex:{id:"0026"},run:(data,matches)=>{data.ferroTether??(data.ferroTether={}),data.ferroTether[matches.source]=matches.target,data.ferroTether[matches.target]=matches.source}},{id:"A3N Ferrofluid Signs",type:"HeadMarker",netRegex:{id:["0030","0031"]},run:(data,matches)=>{data.ferroMarker??(data.ferroMarker={}),data.ferroMarker[matches.target]=matches.id}},{id:"A3N Ferrofluid Call",type:"StartsUsing",netRegex:{id:"1306",source:"Living Liquid"},alertText:(data,matches,output)=>{data.ferroTether??(data.ferroTether={}),data.ferroMarker??(data.ferroMarker={});let partner=data.ferroTether[data.me],marker1=data.ferroMarker[data.me],marker2=data.ferroMarker[partner??""];return partner===void 0||marker1===void 0||marker2===void 0?`${matches.ability} (???)`:marker1===marker2?output.repel({player:data.party.member(partner)}):output.attract({player:data.party.member(partner)})},outputStrings:{repel:{en:"Repel: close to ${player}",de:"Abstoß: nahe bei ${player}",fr:"Répulsion : Rapprochez-vous de ${player}",ja:"同じ極: ${player}に近づく",cn:"同极：靠近${player}",ko:"반발: ${player}와 가까이 붙기",tc:"同極：靠近 ${player}"},attract:{en:"Attract: away from ${player}",de:"Anziehung: weg von ${player}",fr:"Attraction : Éloignez-vous de ${player}",ja:"異なる極: ${player}から離れる",cn:"异极：远离${player}",ko:"자력: ${player}와 떨어지기",tc:"異極：遠離 ${player}"}}},{id:"A3N FerrofluidCleanup",type:"Ability",netRegex:{id:"1306",source:"Living Liquid",capture:!1},delaySeconds:5,run:data=>{delete data.ferroMarker,delete data.ferroTether}}],timelineReplace:[{locale:"de",replaceSync:{"Condensate Demineralizer .9":"Kondensatoranlage 9","Hydrate Core":"Hydratkern","Liquid Limb":"belebt(?:e|er|es|en) Hand","Living Liquid":"belebt(?:e|er|es|en) Wasser"},replaceText:{"--Liquid Limb spawns--":"--Belebte Hand erscheint--",Cascade:"Cascade",Drainage:"Entwässerung","Fluid Strike":"Flüssiger Schlag","Fluid Swing":"Flüssiger Schwung",Hydromorph:"Hydromorphose",Magnetism:"Magnetismus","Protean Wave":"Proteische Welle",Repel:"Abstoßung",Sluice:"Schleusenöffnung",Splash:"Schwall",Valve:"Ventil","Wash Away":"Wegspülen"}},{locale:"fr",replaceSync:{"Condensate Demineralizer .9":"Grand condensateur GC-9","Hydrate Core":"noyau d'hydrate","Liquid Limb":"membre liquide","Living Liquid":"liquide vivant"},replaceText:{"--Liquid Limb spawns--":"--Apparition du membre liquide--",Cascade:"Cascade",Drainage:"Drainage","Fluid Strike":"Frappe fluide","Fluid Swing":"Coup fluide",Hydromorph:"Hydromorphe",Magnetism:"Magnétisme","Protean Wave":"Vague inconstante",Repel:"Répulsion",Sluice:"Éclusage",Splash:"Éclaboussement",Valve:"Ouverture de valve","Wash Away":"Lessivage"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Condensate Demineralizer .9":"第9大型復水器","Hydrate Core":"ハイドレードコア","Liquid Limb":"リキッドハンド","Living Liquid":"リビングリキッド"},replaceText:{Cascade:"カスケード",Drainage:"ドレナージ","Fluid Strike":"フルイドストライク","Fluid Swing":"フルイドスイング",Hydromorph:"ハイドロモーフ",Magnetism:"磁力","Protean Wave":"プロティアンウェイブ",Repel:"反発",Sluice:"スルース",Splash:"スプラッシュ",Valve:"バルブオープン","Wash Away":"ウォッシュアウェイ"}},{locale:"cn",replaceSync:{"Condensate Demineralizer .9":"第9大型冷凝器","Hydrate Core":"水合核心","Liquid Limb":"活水之手","Living Liquid":"有生命活水"},replaceText:{"--Liquid Limb spawns--":"--活水之手出现--",Cascade:"瀑泻",Drainage:"排水","Fluid Strike":"流体强袭","Fluid Swing":"流体摆动",Hydromorph:"水态转换",Magnetism:"磁力","Protean Wave":"万变水波",Repel:"相斥",Sluice:"冲洗",Splash:"溅开",Valve:"水阀","Wash Away":"冲净"}},{locale:"tc",replaceSync:{"Condensate Demineralizer .9":"第9大型冷凝器","Hydrate Core":"水合核心","Liquid Limb":"活水之手","Living Liquid":"有生命活水"},replaceText:{"--Liquid Limb spawns--":"--活水之手出現--",Cascade:"傾瀉",Drainage:"排水","Fluid Strike":"流體強襲","Fluid Swing":"流體擺動",Hydromorph:"水態轉換",Magnetism:"磁力","Protean Wave":"萬變水波",Repel:"相斥",Sluice:"沖洗",Splash:"濺開",Valve:"水閥","Wash Away":"沖淨"}},{locale:"ko",replaceSync:{"Condensate Demineralizer .9":"제9대형복수기","Hydrate Core":"액화 핵","Liquid Limb":"액체 손","Living Liquid":"살아있는 액체"},replaceText:{"--Liquid Limb spawns--":"--액체 손 등장--",Cascade:"캐스케이드",Drainage:"하수로","Fluid Strike":"유체 강타","Fluid Swing":"유체 타격",Hydromorph:"액상 변이",Magnetism:"자력","Protean Wave":"변화의 물결",Repel:"반발",Sluice:"봇물",Splash:"물장구",Valve:"밸브 개방","Wash Away":"싹쓸이"}}]},a3n_default=triggerSet;__add("03-hw/raid/a3n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "66C" } window 10000,10000
7.5 "Fluid Swing" Ability { id: "12EE", source: "Living Liquid" }
11.6 "Splash x3" duration 3 #Ability { id: "12EF", source: "Living Liquid" }
19.9 "Protean Wave" Ability { id: "12F0", source: "Living Liquid" }
23.5 "Fluid Swing" Ability { id: "12EE", source: "Living Liquid" }
27.6 "Splash x3" duration 3 #Ability { id: "12EF", source: "Living Liquid" }
32.9 "Fluid Swing" Ability { id: "12EE", source: "Living Liquid" }
39.0 "Sluice" Ability { id: "12F2", source: "Living Liquid" }
42.0 "--sync--" Ability { id: "12F3", source: "Living Liquid" }
44.0 "--sync--" Ability { id: "12F4", source: "Living Liquid" }
47.2 "Fluid Swing" Ability { id: "12EE", source: "Living Liquid" }
53.3 "Splash x3" duration 3 #Ability { id: "12EF", source: "Living Liquid" }
57.5 "--untargetable--"
59.5 "--sync--" Ability { id: "F28", source: "Hydrate Core" }
60.6 "--sync--" Ability { id: "F22", source: "Living Liquid" } window 60.6,10
61.0 "Hydromorph" Ability { id: "F29", source: "Hydrate Core" }
63.0 "--sync--" Ability { id: "1040", source: "Hydrate Core" }
64.5 "--targetable--"
70.6 "Fluid Strike" Ability { id: "12FD", source: "Living Liquid" }
77.7 "Wash Away" Ability { id: "12FF", source: "Living Liquid" }
87.9 "Fluid Strike" #Ability { id: "12FD", source: "Living Liquid" }
91.0 "Fluid Strike" #Ability { id: "12FD", source: "Living Liquid" }
94.1 "Fluid Strike" #Ability { id: "12FD", source: "Living Liquid" }
98.1 "--Liquid Limb spawns--"
104.2 "Fluid Strike" #Ability { id: "12FE", source: "Living Liquid" }
109.3 "Fluid Strike" #Ability { id: "12FE", source: "Living Liquid" }
111.4 "Fluid Strike" #Ability { id: "12FE", source: "Living Liquid" }
116.5 "Fluid Strike" #Ability { id: "12FE", source: "Living Liquid" }
118.6 "Fluid Strike" #Ability { id: "12FE", source: "Living Liquid" }
123.7 "Fluid Strike" #Ability { id: "12FE", source: "Living Liquid" }
125.8 "Fluid Strike" #Ability { id: "12FE", source: "Living Liquid" }
128.8 "--untargetable--"
132.1 "--sync--" Ability { id: "F28", source: "Hydrate Core" } window 68,5
133.2 "--sync--" Ability { id: "F24", source: "Living Liquid" }
133.6 "Hydromorph" Ability { id: "F29", source: "Hydrate Core" }
135.7 "--sync--" Ability { id: "1040", source: "Hydrate Core" }
157.9 "Drainage" Ability { id: "1304", source: "Living Liquid" }
178.6 "Drainage" Ability { id: "1304", source: "Living Liquid" }
200.2 "--sync--" Ability { id: "F28", source: "Hydrate Core" } window 71.4,5
201.3 "--sync--" Ability { id: "F26", source: "Living Liquid" }
201.7 "Hydromorph" Ability { id: "F29", source: "Hydrate Core" }
205.2 "--targetable--"
211.3 "Fluid Swing" Ability { id: "12EE", source: "Living Liquid" } jump 7.5
215.4 "Splash x3"
223.7 "Protean Wave"
227.3 "Fluid Swing"
231.4 "Splash x3"
236.7 "Fluid Swing"
300.0 "Valve" Ability { id: "12F6", source: "Living Liquid" } window 300,5
310.1 "Cascade" Ability { id: "12F7", source: "Living Liquid" }
316.3 "Fluid Swing" Ability { id: "12F5", source: "Living Liquid" }
319.5 "Fluid Swing" Ability { id: "12F5", source: "Living Liquid" }
326.6 "Sluice" Ability { id: "12F2", source: "Living Liquid" }
329.6 "--sync--" Ability { id: "12F3", source: "Living Liquid" }
331.6 "--sync--" Ability { id: "12F4", source: "Living Liquid" }
335.9 "Magnetism/Repel" Ability { id: ["1307", "1309"], source: "Living Liquid" }
344.0 "Fluid Swing" Ability { id: "12F5", source: "Living Liquid" } window 17.4,2.5
346.1 "Splash x4" # Ability { id: "12EF", source: "Living Liquid" }
350.5 "Fluid Swing" Ability { id: "12F5", source: "Living Liquid" }
359.8 "Magnetism/Repel" Ability { id: ["1307", "1309"], source: "Living Liquid" }
365.9 "Fluid Swing" Ability { id: "12F5", source: "Living Liquid" } window 10,2.5
372.0 "Sluice" Ability { id: "12F2", source: "Living Liquid" }
375.0 "--sync--" Ability { id: "12F3", source: "Living Liquid" }
377.0 "--sync--" Ability { id: "12F4", source: "Living Liquid" }
378.7 "Protean Wave" Ability { id: "12F0", source: "Living Liquid" }
381.4 "Fluid Swing" Ability { id: "12F5", source: "Living Liquid" }
387.5 "Cascade" Ability { id: "12F7", source: "Living Liquid" } window 60,30 jump 310.1
393.7 "Fluid Swing"
396.9 "Fluid Swing"
404.0 "Sluice"
413.3 "Magnetism/Repel"
421.4 "Fluid Swing"`);__add("03-hw/raid/a3n.ts",a3n_default);})();
