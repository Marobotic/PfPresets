(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"ThePoolOfTribute",zoneId:zone_id_default.ThePoolOfTribute,timelineFile:"susano.txt",timelineTriggers:[{id:"Susano Assail",regex:/Assail/,beforeSeconds:6,response:Responses.miniBuster()}],triggers:[{id:"Susano Brightstorm",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Susano Seasplitter",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback on YOU",de:"Rückstoß auf DIR",fr:"Poussée sur VOUS",cn:"击退点名",ko:"넉백 대상자",tc:"擊退點名"}}},{id:"Susano Ukehi",type:"StartsUsing",netRegex:{source:"Susano",id:"2026",capture:!1},response:Responses.aoe()},{id:"Susano Stormsplitter",type:"StartsUsing",netRegex:{source:"Susano",id:"2023"},response:Responses.tankCleave("alert")}],timelineReplace:[{locale:"de",replaceSync:{"Ama-No-Iwato":"Ama no Iwato","Dark Cloud":"dunkl(?:e|er|es|en) Wolke",Susano:"Susano"},replaceText:{"Ame-No-Murakumo":"Ame no Murakumo",Assail:"Anstürmen",Brightstorm:"Heller Sturm","Dark Levin":"violett(?:e|er|es|en) Blitz","Rasen Kaikyo":"Rasen Kaikyo",Seasplitter:"Seespalter",Stormsplitter:"Sturmspalter","The Hidden Gate":"Verschwundenes Tor","The Parting Clouds":"Wolkenriss","The Sealed Gate":"Versiegeltes Tor",Ukehi:"Ukehi","Yasakani-No-Magatama":"Yasakani no Magatama","Yata-No-Kagami":"Yata no Kagami"}},{locale:"fr",replaceSync:{"Ama-No-Iwato":"ama no iwato","Dark Cloud":"nuage sombre",Susano:"Susano"},replaceText:{"Ame-No-Murakumo":"Ame no Murakumo",Assail:"Ordre de couverture",Brightstorm:"Claire tempête","Dark Levin":"foudre violette","Rasen Kaikyo":"Rasen Kaikyo",Seasplitter:"Fendeur de mers",Stormsplitter:"Fendeur de tempêtes","The Hidden Gate":"Porte cachée","The Parting Clouds":"Dispersion de nuages","The Sealed Gate":"Porte scellée",Ukehi:"Ukehi","Yasakani-No-Magatama":"Yasakani no Magatama","Yata-No-Kagami":"Yata no Kagami"}},{locale:"ja",replaceSync:{"Ama-No-Iwato":"天岩戸","Dark Cloud":"暗雲",Susano:"スサノオ"},replaceText:{"Ame-No-Murakumo":"アメノムラクモ",Assail:"攻撃指示",Brightstorm:"晴嵐","Dark Levin":"紫電","Rasen Kaikyo":"螺旋海峡",Seasplitter:"海割り",Stormsplitter:"海嵐斬","The Hidden Gate":"岩戸隠れ","The Parting Clouds":"雲間放電","The Sealed Gate":"岩戸閉め",Ukehi:"宇気比","Yasakani-No-Magatama":"ヤサカニノマガタマ","Yata-No-Kagami":"ヤタノカガミ"}},{locale:"cn",replaceSync:{"Ama-No-Iwato":"天之岩户","Dark Cloud":"暗云",Susano:"须佐之男"},replaceText:{"Ame-No-Murakumo":"天之丛云",Assail:"强击",Brightstorm:"晴岚","Dark Levin":"紫电","Rasen Kaikyo":"螺旋海峡",Seasplitter:"断海",Stormsplitter:"破浪斩","The Hidden Gate":"岩户隐","The Parting Clouds":"云间放电","The Sealed Gate":"岩户闭合",Ukehi:"祈请","Yasakani-No-Magatama":"八尺琼勾玉","Yata-No-Kagami":"八咫镜"}},{locale:"tc",replaceSync:{"Ama-No-Iwato":"天之岩戶","Dark Cloud":"暗雲",Susano:"須佐之男"},replaceText:{"Ame-No-Murakumo":"天之叢雲",Assail:"強擊",Brightstorm:"晴嵐","Dark Levin":"紫電","Rasen Kaikyo":"螺旋海峽",Seasplitter:"斷海",Stormsplitter:"破浪斬","The Hidden Gate":"岩戶隱","The Parting Clouds":"雲間放電","The Sealed Gate":"岩戶閉合",Ukehi:"祈請","Yasakani-No-Magatama":"八尺瓊勾玉","Yata-No-Kagami":"八咫鏡"}},{locale:"ko",replaceSync:{"Ama-No-Iwato":"신의 바위","Dark Cloud":"암운",Susano:"스사노오"},replaceText:{"Ame-No-Murakumo":"아메노무라쿠모",Assail:"공격 지시",Brightstorm:"산바람","Dark Levin":"번갯불","Rasen Kaikyo":"나선 해협",Seasplitter:"바다 가르기",Stormsplitter:"해풍참","The Hidden Gate":"바위 숨기기","The Parting Clouds":"구름 방전","The Sealed Gate":"바위 조이기",Ukehi:"내기 선언","Yasakani-No-Magatama":"야사카니의 곡옥","Yata-No-Kagami":"야타의 거울"}}]},susano_default=triggerSet;__add("04-sb/trial/susano.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Yata-No-Kagami"
hideall "Yasakani-No-Magatama"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
8.5 "Assail" Ability { id: "201C", source: "Susano" } window 10,0
19.6 "Rasen Kaikyo" Ability { id: "201D", source: "Susano" }
32.8 "Yata-No-Kagami" Ability { id: "201F", source: "Susano" }
38.9 "Brightstorm" Ability { id: "2020", source: "Susano" }
47.1 "Assail" Ability { id: "201C", source: "Susano" }
54.3 "Yasakani-No-Magatama" Ability { id: "25A1", source: "Susano" }
63.0 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
73.5 "Yata-No-Kagami" Ability { id: "201F", source: "Susano" }
77.8 "Seasplitter" Ability { id: "25BD", source: "Susano" }
82.6 "Rasen Kaikyo" Ability { id: "201D", source: "Susano" }
89.8 "Brightstorm" Ability { id: "2020", source: "Susano" }
98.9 "Assail" Ability { id: "201C", source: "Susano" }
112.1 "Yata-No-Kagami" Ability { id: "201F", source: "Susano" }
116.4 "Seasplitter" Ability { id: "25BD", source: "Susano" }
118.2 "Brightstorm" Ability { id: "2020", source: "Susano" }
125.4 "Yasakani-No-Magatama" Ability { id: "25A1", source: "Susano" }
134.1 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
138.5 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
142.9 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
147.5 "Assail" Ability { id: "201C", source: "Susano" }
160.7 "Yata-No-Kagami" Ability { id: "201F", source: "Susano" }
165.0 "Seasplitter" Ability { id: "25BD", source: "Susano" }
166.8 "Brightstorm" Ability { id: "2020", source: "Susano" }
174.6 "--untargetable--"
300.0 "--sync--" Ability { id: "21C6", source: "Susano" } window 300,100
305.2 "--targetable--"
305.2 "--Dark Levin--"
308.2 "--Dark Levin--"
312.2 "--Dark Levin--"
400.0 "Ame-No-Murakumo" Ability { id: "2022", source: "Susano" } window 400,0
404.0 "Ame-No-Murakumo" Ability { id: "218C", source: "Susano" }
413.6 "--targetable--"
425.9 "Stormsplitter" Ability { id: "2023", source: "Susano" }
431.1 "The Hidden Gate" Ability { id: "2024", source: "Susano" }
456.6 "The Sealed Gate" Ability { id: "2025", source: "Ama-No-Iwato" }
458.7 "Rasen Kaikyo" Ability { id: "201D", source: "Susano" }
466.8 "Ukehi" Ability { id: "2026", source: "Susano" }
478.1 "Stormsplitter" Ability { id: "2023", source: "Susano" }
488.3 "Yata-No-Kagami" Ability { id: "201F", source: "Susano" }
492.6 "Seasplitter" Ability { id: "25BD", source: "Susano" }
494.4 "Brightstorm" Ability { id: "2020", source: "Susano" }
499.5 "Rasen Kaikyo" Ability { id: "201D", source: "Susano" }
507.6 "Ukehi" Ability { id: "2026", source: "Susano" }
514.9 "Yasakani-No-Magatama" Ability { id: "25A1", source: "Susano" }
523.6 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
528.0 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
532.4 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
540.1 "Stormsplitter" Ability { id: "2023", source: "Susano" }
548.3 "Rasen Kaikyo" Ability { id: "201D", source: "Susano" }
552.4 "Brightstorm" Ability { id: "2020", source: "Susano" }
554.5 "The Hidden Gate" Ability { id: "2024", source: "Susano" }
573.1 "Ukehi" Ability { id: "2026", source: "Susano" }
580.0 "The Sealed Gate" Ability { id: "2025", source: "Ama-No-Iwato" }
588.4 "Stormsplitter" Ability { id: "2023", source: "Susano" }
593.5 "Rasen Kaikyo" Ability { id: "201D", source: "Susano" }
595.8 "Yata-No-Kagami" Ability { id: "201F", source: "Susano" }
600.1 "Seasplitter" Ability { id: "25BD", source: "Susano" }
601.9 "Brightstorm" Ability { id: "2020", source: "Susano" }
605.1 "Yasakani-No-Magatama" Ability { id: "25A1", source: "Susano" }
613.8 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
618.2 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
622.6 "The Parting Clouds" Ability { id: "259F", source: "Dark Cloud" }
624.2 "Rasen Kaikyo" Ability { id: "201D", source: "Susano" }
633.3 "Ukehi" Ability { id: "2026", source: "Susano" }
646.6 "Stormsplitter" Ability { id: "2023", source: "Susano" } window 40,100 jump 478.1
656.8 "Yata-No-Kagami" #Ability { id: "201F", source: "Susano" }
661.1 "Seasplitter" #Ability { id: "25BD", source: "Susano" }
662.9 "Brightstorm" #Ability { id: "2020", source: "Susano" }
668.0 "Rasen Kaikyo" #Ability { id: "201D", source: "Susano" }
676.1 "Ukehi" #Ability { id: "2026", source: "Susano" }
683.4 "Yasakani-No-Magatama" #Ability { id: "25A1", source: "Susano" }`);__add("04-sb/trial/susano.ts",susano_default);})();
