(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"StormsCrown",zoneId:zone_id_default.StormsCrown,timelineFile:"barbariccia.txt",timelineTriggers:[{id:"Barbariccia Knuckle Drum",regex:/Knuckle Drum/,beforeSeconds:5,response:Responses.bigAoe()},{id:"Barbariccia Blow Away",regex:/Blow Away/,beforeSeconds:5,response:Responses.getTogether("info")}],triggers:[{id:"Barbariccia Void Aero IV",type:"StartsUsing",netRegex:{id:"75B6",source:"Barbariccia",capture:!1},response:Responses.aoe()},{id:"Barbariccia Savage Barbery Donut",type:"StartsUsing",netRegex:{id:"75BA",source:"Barbariccia",capture:!1},response:Responses.getIn()},{id:"Barbariccia Savage Barbery Line",type:"StartsUsing",netRegex:{id:"75C0",source:"Barbariccia",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Out and Away",de:"Raus und Weg",fr:"Extérieur et loin",ja:"外へ",cn:"外侧远离",ko:"밖으로",tc:"外側遠離"}}},{id:"Barbariccia Hair Raid Wall",type:"StartsUsing",netRegex:{id:"75C2",source:"Barbariccia",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Wall",de:"Wand",fr:"Mur",ja:"壁へ",cn:"去场边",ko:"벽으로",tc:"去場邊"}}},{id:"Barbariccia Void Aero III",type:"StartsUsing",netRegex:{id:"75B7",source:"Barbariccia"},response:Responses.sharedTankBuster()},{id:"Barbariccia Deadly Twist",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Barbariccia Hair Spray",type:"HeadMarker",netRegex:{id:"0175"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Barbariccia Brutal Rush Move",type:"Ability",netRegex:{id:"75C6",source:"Barbariccia"},condition:conditions_default.targetIsYou(),response:Responses.moveAway()},{id:"Barbariccia Boulder",type:"HeadMarker",netRegex:{id:"0160"},condition:conditions_default.targetIsYou(),response:Responses.awayFrom()},{id:"Barbariccia Boulder Break Tankbuster",type:"StartsUsing",netRegex:{id:"73CF",source:"Voidwalker",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.tankBusters}},{id:"Barbariccia Bold Boulder",type:"StartsUsing",netRegex:{id:"75D6",source:"Barbariccia"},infoText:(data,matches,output)=>{if(data.boldBoulderTarget=matches.target,data.me===matches.target)return output.flareOnYou()},run:data=>delete data.boldBoulderTarget,outputStrings:{flareOnYou:{en:"Flare on YOU",de:"Flare auf DIR",fr:"Brasier sur VOUS",ja:"自分にフレア",cn:"核爆点名",ko:"플레어 대상자",tc:"核爆點名"}}},{id:"Barbariccia Trample",type:"HeadMarker",netRegex:{id:"0064"},condition:data=>data.boldBoulderTarget!==data.me,delaySeconds:.5,response:Responses.stackMarkerOn()},{id:"Barbariccia Touchdown",type:"StartsUsing",netRegex:{id:"746D",source:"Barbariccia"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,response:Responses.knockback()},{id:"Barbariccia Impact",type:"StartsUsing",netRegex:{id:"75D8",source:"Barbariccia"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,response:Responses.knockback("info")}],timelineReplace:[{locale:"de",replaceSync:{Barbariccia:"Barbarizia",Voidwalker:"Nichtswandler"},replaceText:{"Blow Away":"Hauerwelle","Bold Boulder":"Feister Fels","Boulder Break":"Felsbruch","Brush with Death":"Haaresbreite","Brutal Rush":"Grausame Hatz",Catabasis:"Katabasis","Curling Iron":"In Schale","Deadly Twist":"Flechtfolter","Dry Blows":"Haue",Fetters:"Fesselung","Hair Raid":"Haarstreich","Hair Spray":"Wildwuchs",Impact:"Impakt","Knuckle Drum":"Kahlhieb","Savage Barbery":"Brutale Barbierei","Secret Breeze":"Heimlicher Hauch","Teasing Tangles":"Sinistre Strähnen","Tornado Chain":"Kettenorkan",Touchdown:"Himmelssturz",Trample:"Trampeln","Void Aero(?! )":"Nichtswind","Void Aero III":"Nichts-Windga","Void Aero IV":"Nichts-Windka",Voidstrom:"Nichtssturm","Winding Gale":"Windende Winde"}},{locale:"fr",replaceSync:{Barbariccia:"Barbariccia",Voidwalker:"marcheuse du néant"},replaceText:{"Blow Away":"Coups convulsifs","Bold Boulder":"Grand conglomérat","Boulder Break":"Conglomérat pesant","Brush with Death":"Brossage mortel","Brutal Rush":"Ruée brutale",Catabasis:"Catabase","Curling Iron":"Boucle de fer","Deadly Twist":"Nœud fatal","Dry Blows":"Coups secs",Fetters:"Attache","Hair Raid":"Raid capillaire","Hair Spray":"Tresse laquée",Impact:"Impact","Knuckle Drum":"Batterie de poings","Savage Barbery":"Barbarie sauvage","Secret Breeze":"Brise secrète","Teasing Tangles":"Emmêlement railleur","Tornado Chain":"Chaîne de tornades",Touchdown:"Atterrissage",Trample:"Martèlement","Void Aero(?! )":"Vent du néant","Void Aero III":"Méga Vent du néant","Void Aero IV":"Giga Vent du néant",Voidstrom:"Tempête du néant","Winding Gale":"Vent sinueux"}},{locale:"ja",replaceSync:{Barbariccia:"バルバリシア",Voidwalker:"ヴォイドウォーカー"},replaceText:{"Blow Away":"拳震動地","Bold Boulder":"大岩礫","Boulder Break":"重岩礫","Brush with Death":"呪髪操作","Brutal Rush":"ブルータルラッシュ",Catabasis:"カタバシス","Curling Iron":"呪髪装衣","Deadly Twist":"呪髪穿","Dry Blows":"拳震",Fetters:"拘束","Hair Raid":"ヘアレイド","Hair Spray":"呪髪針",Impact:"衝撃","Knuckle Drum":"ナックルビート","Savage Barbery":"サベッジバルバリー","Secret Breeze":"シークレットブリーズ","Teasing Tangles":"呪髪拘束","Tornado Chain":"チェイントルネード",Touchdown:"タッチダウン",Trample:"踏みつけ","Void Aero(?! )":"ヴォイド・エアロ","Void Aero III":"ヴォイド・エアロガ","Void Aero IV":"ヴォイド・エアロジャ",Voidstrom:"ヴォイドストーム","Winding Gale":"ウィンディングゲイル"}},{locale:"cn",replaceSync:{Barbariccia:"巴尔巴莉希娅",Voidwalker:"虚无行者"},replaceText:{"Blow Away":"重拳激震","Bold Boulder":"巨岩砾","Boulder Break":"砾岩碎","Brush with Death":"咒发操控","Brutal Rush":"残暴冲锋",Catabasis:"落狱煞","Curling Iron":"咒发武装","Deadly Twist":"咒发刺","Dry Blows":"拳震",Fetters:"拘束","Hair Raid":"咒发突袭","Hair Spray":"咒发针",Impact:"冲击","Knuckle Drum":"怒拳连震","Savage Barbery":"野蛮剃","Secret Breeze":"隐秘之风","Teasing Tangles":"咒发拘束","Tornado Chain":"龙卷连风",Touchdown:"空降",Trample:"踩踏","Void Aero(?! )":"虚空疾风","Void Aero III":"虚空暴风","Void Aero IV":"虚空飙风",Voidstrom:"虚无风暴","Winding Gale":"追命狂风"}},{locale:"tc",replaceSync:{Barbariccia:"巴爾巴莉希亞",Voidwalker:"虛無行者"},replaceText:{"Blow Away":"重拳激震","Bold Boulder":"巨岩礫","Boulder Break":"礫岩碎","Brush with Death":"咒髮操控","Brutal Rush":"殘暴衝鋒",Catabasis:"落獄煞","Curling Iron":"咒髮武裝","Deadly Twist":"咒髮刺","Dry Blows":"拳震",Fetters:"拘束","Hair Raid":"咒髮突襲","Hair Spray":"咒髮針",Impact:"衝擊","Knuckle Drum":"怒拳連震","Savage Barbery":"野蠻剃","Secret Breeze":"隱秘之風","Teasing Tangles":"咒髮拘束","Tornado Chain":"龍捲連風",Touchdown:"空降",Trample:"踩踏","Void Aero(?! )":"虛空勁風","Void Aero III":"虛空大勁風","Void Aero IV":"虛空超勁風",Voidstrom:"虛無風暴","Winding Gale":"追命狂風"}},{locale:"ko",replaceSync:{Barbariccia:"바르바리차",Voidwalker:"보이드워커"},replaceText:{"Blow Away":"융기격","Bold Boulder":"큰 바윗덩이","Boulder Break":"무거운 바윗덩이","Brush with Death":"머리털 조작","Brutal Rush":"사나운 돌격",Catabasis:"카타바시스","Curling Iron":"머리털 갑옷","Deadly Twist":"머리털 송곳","Dry Blows":"지진격",Fetters:"구속","Hair Raid":"머리칼 급습","Hair Spray":"머리털 바늘",Impact:"충격","Knuckle Drum":"주먹 연타","Savage Barbery":"난폭한 이발","Secret Breeze":"은밀한 바람","Teasing Tangles":"머리털 구속","Tornado Chain":"연속 회오리",Touchdown:"착지",Trample:"짓밟기","Void Aero(?! )":"보이드 에어로","Void Aero III":"보이드 에어로가","Void Aero IV":"보이드 에어로쟈",Voidstrom:"보이드의 폭풍","Winding Gale":"휘도는 큰바람"}}]},barbariccia_default=triggerSet;__add("06-ew/trial/barbariccia.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Brush with Death"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
15.1 "Void Aero IV" Ability { id: "75B6", source: "Barbariccia" } window 16,10
22.3 "--sync--" Ability { id: "7381", source: "Barbariccia" }
34.6 "Savage Barbery" Ability { id: "75C1", source: "Barbariccia" } window 10,10
41.6 "Hair Raid" Ability { id: "75C2", source: "Barbariccia" }
50.8 "Void Aero III" Ability { id: "75B7", source: "Barbariccia" }
56.9 "--sync--" Ability { id: "7381", source: "Barbariccia" }
67.3 "Savage Barbery" Ability { id: "75BA", source: "Barbariccia" }
76.4 "Hair Raid" Ability { id: "75C2", source: "Barbariccia" }
88.6 "Void Aero IV" Ability { id: "75B6", source: "Barbariccia" }
95.8 "--sync--" Ability { id: "7381", source: "Barbariccia" }
101.4 "Teasing Tangles" Ability { id: "75DE", source: "Barbariccia" }
102.2 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
103.7 "--sync--" Ability { id: "75AC", source: "Barbariccia" }
111.5 "Secret Breeze" Ability { id: "75C4", source: "Barbariccia" } window 10,10
114.5 "Secret Breeze" Ability { id: "75C5", source: "Barbariccia" }
118.7 "Brush with Death" Ability { id: "75A3", source: "Barbariccia" } window 10,10
124.5 "Deadly Twist" Ability { id: "75DC", source: "Barbariccia" }
129.8 "--sync--" Ability { id: "7381", source: "Barbariccia" }
142.0 "Savage Barbery" Ability { id: "75C1", source: "Barbariccia" }
143.1 "Brush with Death" Ability { id: "75A4", source: "Barbariccia" }
152.2 "Hair Raid" Ability { id: "75C2", source: "Barbariccia" }
160.0 "Hair Spray" Ability { id: "75DB", source: "Barbariccia" }
168.5 "Void Aero IV" Ability { id: "75B6", source: "Barbariccia" }
175.6 "Void Aero III" Ability { id: "75B7", source: "Barbariccia" }
182.7 "--sync--" Ability { id: "7381", source: "Barbariccia" }
188.5 "Teasing Tangles" Ability { id: "75DE", source: "Barbariccia" }
189.3 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
190.8 "--sync--" Ability { id: "75AC", source: "Barbariccia" }
198.6 "Secret Breeze" Ability { id: "75C4", source: "Barbariccia" } window 10,10
199.6 "Secret Breeze" Ability { id: "75C5", source: "Barbariccia" }
205.7 "Void Aero" Ability { id: "746A", source: "Barbariccia" }
208.8 "--sync--" Ability { id: "7380", source: "Barbariccia" }
210.5 "Void Aero" Ability { id: "746B", source: "Barbariccia" }
212.9 "--sync--" Ability { id: "7381", source: "Barbariccia" }
219.5 "Curling Iron" Ability { id: "75B2", source: "Barbariccia" }
225.3 "Voidstrom" Ability { id: "75BD", source: "Barbariccia" } duration 2 window 10,10
230.3 "Catabasis" Ability { id: "75E3", source: "Barbariccia" }
262.4 "Brutal Rush 1" Ability { id: "75C6", source: "Barbariccia" } window 5,5
264.0 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
265.7 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
267.3 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" } window 20,20
270.1 "Winding Gale" Ability { id: "75CA", source: "Barbariccia" }
273.6 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
289.5 "Deadly Twist" Ability { id: "75DC", source: "Barbariccia" }
295.6 "Boulder Break" Ability { id: "73CF", source: "Barbariccia" }
295.7 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
317.8 "Trample" Ability { id: "75DA", source: "Barbariccia" }
317.9 "Bold Boulder" Ability { id: "75D6", source: "Barbariccia" }
320.9 "--sync--" Ability { id: "7582", source: "Barbariccia" }
322.0 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
325.1 "Tornado Chain (out)" Ability { id: "758E", source: "Barbariccia" }
327.7 "Tornado Chain (in)" Ability { id: "758F", source: "Barbariccia" }
331.3 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
332.8 "Hair Spray" Ability { id: "75DB", source: "Barbariccia" }
344.7 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
346.3 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
348.0 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
349.7 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
351.3 "Blow Away" Ability { id: "7595", source: "Barbariccia" }
354.9 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
356.5 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
358.1 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
359.8 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
361.4 "--sync--" Ability { id: "7582", source: "Barbariccia" }
362.5 "Teasing Tangles" Ability { id: "75DF", source: "Barbariccia" }
363.3 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
364.8 "--sync--" Ability { id: "75AC", source: "Barbariccia" }
368.1 "Tornado Chain (out)" Ability { id: "758E", source: "Barbariccia" }
370.7 "Tornado Chain (in)" Ability { id: "758F", source: "Barbariccia" }
375.3 "Touchdown" Ability { id: "746D", source: "Barbariccia" }
377.4 "--sync--" Ability { id: "7582", source: "Barbariccia" }
383.5 "Boulder Break" Ability { id: "73CF", source: "Barbariccia" }
383.6 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
396.8 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
398.6 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
400.2 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
401.9 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
404.3 "Impact" Ability { id: "75D8", source: "Barbariccia" }
406.7 "Dry Blows" Ability { id: "7593", source: "Barbariccia" }
412.5 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
414.2 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
416.0 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
417.6 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
420.2 "Teasing Tangles" Ability { id: "75DF", source: "Barbariccia" }
421.0 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
422.5 "--sync--" Ability { id: "75AC", source: "Barbariccia" }
423.3 "--sync--" Ability { id: "7582", source: "Barbariccia" }
428.0 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
440.1 "Tornado Chain (out)" Ability { id: "758E", source: "Barbariccia" }
442.7 "Tornado Chain (in)" Ability { id: "758F", source: "Barbariccia" }
446.3 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
459.7 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
461.3 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
462.9 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
464.6 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
467.4 "Winding Gale" Ability { id: "75CA", source: "Barbariccia" }
470.9 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
486.8 "Deadly Twist" Ability { id: "75DC", source: "Barbariccia" }
492.9 "Boulder Break" Ability { id: "73CF", source: "Barbariccia" }
493.0 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
515.1 "Trample" Ability { id: "75DA", source: "Barbariccia" }
515.2 "Bold Boulder" Ability { id: "75D6", source: "Barbariccia" }
518.2 "--sync--" Ability { id: "7582", source: "Barbariccia" }
519.3 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
522.4 "Tornado Chain (out)" Ability { id: "758E", source: "Barbariccia" }
525.0 "Tornado Chain (in)" Ability { id: "758F", source: "Barbariccia" }
528.6 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
530.1 "Hair Spray" Ability { id: "75DB", source: "Barbariccia" }
542.0 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
543.6 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
545.4 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
547.2 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
548.8 "Blow Away" Ability { id: "7595", source: "Barbariccia" }
552.5 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
554.3 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
556.0 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
557.6 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
559.2 "--sync--" Ability { id: "7582", source: "Barbariccia" }
560.3 "Teasing Tangles" Ability { id: "75DF", source: "Barbariccia" }
561.1 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
562.6 "--sync--" Ability { id: "75AC", source: "Barbariccia" }
565.9 "Tornado Chain (out)" Ability { id: "758E", source: "Barbariccia" }
568.5 "Tornado Chain (in)" Ability { id: "758F", source: "Barbariccia" }
571.6 "--sync--" Ability { id: "7380", source: "Barbariccia" }
573.1 "Touchdown" Ability { id: "746D", source: "Barbariccia" }
575.3 "--sync--" Ability { id: "7582", source: "Barbariccia" }
581.4 "Boulder Break" Ability { id: "73CF", source: "Barbariccia" }
581.5 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
594.7 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
596.4 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
598.0 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
599.6 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
602.1 "Impact" Ability { id: "75D8", source: "Barbariccia" }
604.3 "Dry Blows" Ability { id: "7593", source: "Barbariccia" }
609.9 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
611.6 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
613.4 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
615.2 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
617.8 "Teasing Tangles" Ability { id: "75DF", source: "Barbariccia" }
618.6 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
620.9 "--sync--" Ability { id: "7582", source: "Barbariccia" }
625.6 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
637.7 "Tornado Chain (out)" Ability { id: "758E", source: "Barbariccia" }
640.3 "Tornado Chain (in)" Ability { id: "758F", source: "Barbariccia" }
643.9 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
657.3 "Brutal Rush 1" #Ability { id: "75C6", source: "Barbariccia" }
659.0 "Brutal Rush 2" #Ability { id: "75C6", source: "Barbariccia" }
660.6 "Brutal Rush 3" #Ability { id: "75C6", source: "Barbariccia" }
662.3 "Brutal Rush 4" Ability { id: "75C7", source: "Barbariccia" }
663.9 "--sync--" Ability { id: "7582", source: "Barbariccia" }
665.1 "Winding Gale" Ability { id: "75CA", source: "Barbariccia" }
668.6 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
684.5 "Deadly Twist" Ability { id: "75DC", source: "Barbariccia" }
690.6 "Boulder Break" Ability { id: "73CF", source: "Barbariccia" }
690.7 "Knuckle Drum" Ability { id: "7597", source: "Barbariccia" }
712.7 "Trample" Ability { id: "75DA", source: "Barbariccia" } window 10,10 jump 317.8`);__add("06-ew/trial/barbariccia.ts",barbariccia_default);})();
