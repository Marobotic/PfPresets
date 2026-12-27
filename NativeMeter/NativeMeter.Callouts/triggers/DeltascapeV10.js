(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"DeltascapeV10",zoneId:zone_id_default.DeltascapeV10,timelineFile:"o1n.txt",timelineTriggers:[{id:"O1N Wyrm Tail",regex:/Wyrm Tail/,beforeSeconds:4,response:Responses.miniBuster()}],triggers:[{id:"O1N Blaze",type:"StartsUsing",netRegex:{id:"23E1",source:"Alte Roite"},response:Responses.stackMarkerOn()},{id:"O1N Breath Wing",type:"StartsUsing",netRegex:{id:"23DE",source:"Alte Roite",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Breath Wing: Be beside boss",de:"Atemschwinge: Neben Boss gehen",fr:"Aile déferlante : Placez-vous à côté du boss",ja:"ブレスウィング: ボスに近づく",cn:"站boss附近",ko:"날개바람: 보스 옆으로",tc:"站boss附近"}}},{id:"O1N Clamp",type:"StartsUsing",netRegex:{id:"23E2",source:"Alte Roite",capture:!1},response:Responses.awayFromFront()},{id:"O1N Downburst",type:"StartsUsing",netRegex:{id:"1ED8",source:"Alte Roite",capture:!1},response:Responses.knockback()},{id:"O1N Roar",type:"StartsUsing",netRegex:{id:"23DC",source:"Alte Roite",capture:!1},response:Responses.aoe()},{id:"O1N Charybdis",type:"StartsUsing",netRegex:{id:"23DB",source:"Alte Roite",capture:!1},condition:data=>data.role==="healer"||data.job==="BLU",response:Responses.hpTo1Aoe("alert")},{id:"O1N Twin Bolt",type:"StartsUsing",netRegex:{id:"23D7",source:"Alte Roite"},response:Responses.tankBuster()},{id:"O1N Levinbolt",type:"StartsUsing",netRegex:{id:"23D9",source:"Alte Roite",capture:!1},response:Responses.spread()}],timelineReplace:[{locale:"de",replaceSync:{"Ball Of Fire":"Feuerkugel","Alte Roite":"Alte Roite"},replaceText:{"Wyrm Tail":"Antiker Drachenschweif","Twin Bolt":"Zwillingsschlag","The Classical Elements":"Klassisches Element",Roar:"Brüllen",Levinbolt:"Blitzschlag","Flash Freeze":"Blitzeis",Flame:"Flamme",Downburst:"Fallböe",Clamp:"Klammer",Charybdis:"Charybdis",Burn:"Verbrennung","Breath Wing":"Atemschwinge",Blaze:"Frost"}},{locale:"fr",replaceSync:{"Ball Of Fire":"boule ardente","Alte Roite":"Alte Roite"},replaceText:{"Wyrm Tail":"Queue du dragon ancestral","Twin Bolt":"Éclairs jumeaux","The Classical Elements":"Élément neutre",Roar:"Rugissement",Levinbolt:"Fulguration","Flash Freeze":"Glaciation instantanée",Flame:"Flamme",Downburst:"Rafale descendante",Clamp:"Pinçage",Charybdis:"Charybde",Burn:"Combustion","Breath Wing":"Aile déferlante",Blaze:"Givre"}},{locale:"ja",replaceSync:{"Ball Of Fire":"火炎球","Alte Roite":"アルテ・ロイテ"},replaceText:{"Wyrm Tail":"太古の龍尾","Twin Bolt":"ツインボルト","The Classical Elements":"クラシカルエレメント",Roar:"咆哮",Levinbolt:"稲妻","Flash Freeze":"フラッシュフリーズ",Flame:"炎",Downburst:"ダウンバースト",Clamp:"クランプ",Charybdis:"ミールストーム",Burn:"燃焼","Breath Wing":"ブレスウィング",Blaze:"ブレイズ"}},{locale:"cn",replaceSync:{"Ball Of Fire":"火焰球","Alte Roite":"老者"},replaceText:{"Wyrm Tail":"太古龙尾","Twin Bolt":"双重落雷","The Classical elements":"经典元素",Roar:"咆哮",Levinbolt:"闪电","Flash Freeze":"闪耀冻结",Flame:"火焰",Downburst:"下行突风",Clamp:"压迫",Charybdis:"大漩涡",Burn:"燃烧","Breath Wing":"风息之翼",Blaze:"冰焰"}},{locale:"tc",replaceSync:{"Ball Of Fire":"火焰球","Alte Roite":"老者"},replaceText:{"Wyrm Tail":"太古龍尾","Twin Bolt":"雙重落雷","The Classical elements":"經典元素",Roar:"咆哮",Levinbolt:"雷電","Flash Freeze":"閃耀凍結",Flame:"火焰",Downburst:"下行突風",Clamp:"壓迫",Charybdis:"大漩渦",Burn:"燃燒","Breath Wing":"風息之翼",Blaze:"冰焰"}},{locale:"ko",replaceSync:{"Alte Roite":"알테 로이테","Ball Of Fire":"화염 구체"},replaceText:{"Wyrm Tail":"태고의 용 꼬리","Twin Bolt":"이중 낙뢰","The Classical Elements":"고대의 원소",Roar:"포효",Levinbolt:"우레","Flash Freeze":"급속 동결",Flame:"불꽃",Downburst:"하강 기류",Clamp:"압박",Charybdis:"대소용돌이",Burn:"연소","Breath Wing":"날개바람",Blaze:"화염"}}]},o1n_default=triggerSet;__add("04-sb/raid/o1n.txt",`0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
6.6 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" } window 6.6,2.5
12.8 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
19.0 "Flame" Ability { id: "23DD", source: "Alte Roite" } window 19,10
29.1 "Roar" Ability { id: "23DC", source: "Alte Roite" }
37.3 "Flame" Ability { id: "23DD", source: "Alte Roite" }
38.1 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
52.6 "Breath Wing" Ability { id: "23DE", source: "Alte Roite" } window 30,30
56.8 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
62.7 "Roar" Ability { id: "23DC", source: "Alte Roite" }
68.9 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
75.0 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
82.7 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
87.2 "Clamp" Ability { id: "23E2", source: "Alte Roite" } window 30,30
93.4 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
99.5 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
112.7 "Levinbolt" Ability { id: "23DA", source: "Alte Roite" } window 30,30
118.7 "Blaze" Ability { id: "23E1", source: "Alte Roite" }
125.9 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
140.3 "The Classical Elements" Ability { id: "23E0", source: "Alte Roite" } window 30,30
143.4 "Flame" Ability { id: "23DD", source: "Alte Roite" }
145.5 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
155.6 "Downburst" Ability { id: "1ED8", source: "Alte Roite" }
162.9 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
166.9 "Levinbolt" Ability { id: "23DA", source: "Alte Roite" } window 30,30
171.9 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
178.0 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
185.7 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
191.2 "Flame" Ability { id: "23DD", source: "Alte Roite" }
194.3 "Flame" Ability { id: "23DD", source: "Alte Roite" }
209.7 "Breath Wing" Ability { id: "23DE", source: "Alte Roite" } window 30,30
210.4 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
213.8 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
216.8 "Roar" Ability { id: "23DC", source: "Alte Roite" }
223.0 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
229.1 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
236.2 "Charybdis" Ability { id: "23DB", source: "Alte Roite" } window 30,30
243.3 "Roar" Ability { id: "23DC", source: "Alte Roite" }
249.4 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
257.1 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
261.6 "Clamp" Ability { id: "23E2", source: "Alte Roite" }
267.7 "Roar" Ability { id: "23DC", source: "Alte Roite" }
278.1 "The Classical Elements" Ability { id: "23E0", source: "Alte Roite" } window 30,30
281.3 "Flame" Ability { id: "23DD", source: "Alte Roite" }
284.4 "Flame" Ability { id: "23DD", source: "Alte Roite" }
289.5 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
299.6 "Downburst" Ability { id: "1ED8", source: "Alte Roite" } window 30,30
300.4 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
303.9 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
309.8 "Blaze" Ability { id: "23E1", source: "Alte Roite" }
322.0 "Charybdis" Ability { id: "23DB", source: "Alte Roite" } window 30,30
329.1 "Roar" Ability { id: "23DC", source: "Alte Roite" }
331.2 "Flame" Ability { id: "23DD", source: "Alte Roite" }
333.3 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
343.4 "Downburst" Ability { id: "1ED8", source: "Alte Roite" }
350.7 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
354.7 "Levinbolt" Ability { id: "23DA", source: "Alte Roite" } window 30,30
361.3 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
366.8 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
372.9 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
380.6 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
386.1 "Flame" Ability { id: "23DD", source: "Alte Roite" }
389.2 "Flame" Ability { id: "23DD", source: "Alte Roite" }
404.6 "Breath Wing" Ability { id: "23DE", source: "Alte Roite" } window 30,30
405.3 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
408.7 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
411.7 "Roar" Ability { id: "23DC", source: "Alte Roite" }
417.9 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
424.0 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
431.1 "Charybdis" Ability { id: "23DB", source: "Alte Roite" }
438.2 "Roar" Ability { id: "23DC", source: "Alte Roite" }
444.3 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
452.0 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
456.5 "Clamp" Ability { id: "23E2", source: "Alte Roite" }
462.6 "Roar" Ability { id: "23DC", source: "Alte Roite" }
473.0 "The Classical Elements" Ability { id: "23E0", source: "Alte Roite" }
476.2 "Flame" Ability { id: "23DD", source: "Alte Roite" }
479.3 "Flame" Ability { id: "23DD", source: "Alte Roite" }
484.4 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
494.5 "Downburst" Ability { id: "1ED8", source: "Alte Roite" }
495.3 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
498.8 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
504.7 "Blaze" Ability { id: "23E1", source: "Alte Roite" }
516.8 "Charybdis" Ability { id: "23DB", source: "Alte Roite" } window 30,30
523.9 "Roar" Ability { id: "23DC", source: "Alte Roite" }
526.0 "Flame" Ability { id: "23DD", source: "Alte Roite" }
528.1 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
538.2 "Downburst" Ability { id: "1ED8", source: "Alte Roite" }
545.5 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
549.6 "Levinbolt" Ability { id: "23DA", source: "Alte Roite" } window 30,30
556.2 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
561.7 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
567.8 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
575.5 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
581.0 "Flame" Ability { id: "23DD", source: "Alte Roite" }
584.1 "Flame" Ability { id: "23DD", source: "Alte Roite" }
599.5 "Breath Wing" Ability { id: "23DE", source: "Alte Roite" } window 30,30
600.2 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
603.6 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
606.6 "Roar" Ability { id: "23DC", source: "Alte Roite" }
612.8 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
618.9 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
626.0 "Charybdis" Ability { id: "23DB", source: "Alte Roite" } window 30,30
633.1 "Roar" Ability { id: "23DC", source: "Alte Roite" }
639.2 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
646.9 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
651.4 "Clamp" Ability { id: "23E2", source: "Alte Roite" }
657.5 "Roar" Ability { id: "23DC", source: "Alte Roite" }
667.9 "The Classical Elements" Ability { id: "23E0", source: "Alte Roite" }
671.1 "Flame" Ability { id: "23DD", source: "Alte Roite" }
674.2 "Flame" Ability { id: "23DD", source: "Alte Roite" }
679.3 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
689.4 "Downburst" Ability { id: "1ED8", source: "Alte Roite" }
690.2 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
693.6 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
699.5 "Blaze" Ability { id: "23E1", source: "Alte Roite" }
711.7 "Charybdis" Ability { id: "23DB", source: "Alte Roite" } window 30,30
718.8 "Roar" Ability { id: "23DC", source: "Alte Roite" }
720.9 "Flame" Ability { id: "23DD", source: "Alte Roite" }
723.0 "Flash Freeze" Ability { id: "23DF", source: "Alte Roite" }
733.1 "Downburst" Ability { id: "1ED8", source: "Alte Roite" }
740.4 "Burn" Ability { id: "23D5", source: "Ball Of Fire" }
744.5 "Levinbolt" Ability { id: "23DA", source: "Alte Roite" } window 30,30
751.1 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
756.6 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
762.7 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
769.8 "Charybdis" Ability { id: "23DB", source: "Alte Roite" }
776.9 "Roar" Ability { id: "23DC", source: "Alte Roite" } window 30,15
783.0 "Wyrm Tail" Ability { id: "23D6", source: "Alte Roite" }
790.7 "Twin Bolt x2" # Ability { id: "23D8", source: "Alte Roite" }
795.2 "Clamp" Ability { id: "23E2", source: "Alte Roite" }
801.3 "Roar" Ability { id: "23DC", source: "Alte Roite" }
803.5 "Flame" Ability { id: "23DD", source: "Alte Roite" } window 50,5
820.7 "Burn Enrage" Ability { id: "23E4", source: "Ball Of Fire" }`);__add("04-sb/raid/o1n.ts",o1n_default);})();
