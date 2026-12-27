(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"TheBowlOfEmbers",zoneId:zone_id_default.TheBowlOfEmbers,timelineFile:"ifrit-nm.txt",timelineTriggers:[{id:"IfritNM Inner",regex:/Radiant Plume \(inner\)/,beforeSeconds:3.5,response:Responses.getOut()},{id:"IfritNM Outer",regex:/Radiant Plume \(outer\)/,beforeSeconds:3.5,response:Responses.getIn()},{id:"IfritNM Nail Add",regex:/Nail Add/,beforeSeconds:.5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Nail",de:"infernalische Fessel zerstören",fr:"Détruisez le clou",ja:"炎獄の楔を討つ",cn:"击杀火狱之楔",ko:"말뚝 파괴하기",tc:"擊殺火獄之楔"}}}],triggers:[],timelineReplace:[{locale:"de",replaceSync:{Ifrit:"Ifrit"},replaceText:{Eruption:"Eruption",Hellfire:"Höllenfeuer",Incinerate:"Einäschern","Nail Add":"Fessel Add","Radiant Plume":"Scheiterhaufen","Vulcan Burst":"Feuerstoß"}},{locale:"fr",replaceSync:{Ifrit:"Ifrit"},replaceText:{Eruption:"Éruption",Hellfire:"Flammes de l'enfer",Incinerate:"Incinération","Nail Add":"Add Clou","Radiant Plume":"Panache radiant","Vulcan Burst":"Explosion volcanique"}},{locale:"ja",replaceSync:{Ifrit:"イフリート"},replaceText:{Eruption:"エラプション",Hellfire:"地獄の火炎",Incinerate:"インシネレート","Nail Add":"雑魚: 炎獄の楔","Radiant Plume":"光輝の炎柱","Vulcan Burst":"バルカンバースト"}},{locale:"cn",replaceSync:{Ifrit:"伊弗利特"},replaceText:{Eruption:"地火喷发",Hellfire:"地狱之火炎",Incinerate:"烈焰焚烧","Nail Add":"火狱之楔出现","Radiant Plume":"光辉炎柱","Vulcan Burst":"火神爆裂"}},{locale:"tc",replaceSync:{Ifrit:"伊弗利特"},replaceText:{Eruption:"噴發",Hellfire:"地獄之火炎",Incinerate:"烈焰焚燒","Nail Add":"火獄之楔出現","Radiant Plume":"光輝炎柱","Vulcan Burst":"火神爆裂"}},{locale:"ko",replaceSync:{Ifrit:"이프리트"},replaceText:{Eruption:"용암 분출",Hellfire:"지옥의 화염",Incinerate:"소각","Nail Add":"말뚝 소환","Radiant Plume":"광휘의 불기둥","Vulcan Burst":"폭렬 난사"}}]},ifrit_nm_default=triggerSet;__add("02-arr/trial/ifrit-nm.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
1.2 "Incinerate" Ability { id: "1C5", source: "Ifrit" } window 10,10
9.1 "Vulcan Burst" Ability { id: "1C6", source: "Ifrit" }
17.1 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
30.0 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
42.9 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
50.7 "Vulcan Burst" Ability { id: "1C6", source: "Ifrit" } window 30,30 jump 9.1
58.7 "Incinerate"
71.6 "Incinerate"
84.5 "Incinerate"
92.3 "Vulcan Burst"
100.3 "Incinerate"
113.2 "Incinerate"
126.1 "Incinerate"
200.0 "--sync--" BattleTalk2 { npcNameId: "04A1", instanceContentTextId: "0A29" } window 200,0
201.0 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
209.0 "Eruption" Ability { id: "1C7", source: "Ifrit" } window 210,5
213.5 "Vulcan Burst" Ability { id: "1C6", source: "Ifrit" }
220.4 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
228.5 "Eruption" Ability { id: "1C7", source: "Ifrit" }
237.1 "Incinerate" Ability { id: "1C5", source: "Ifrit" } window 10,10 jump 220.4
245.2 "Eruption"
253.8 "Incinerate"
261.9 "Eruption"
270.5 "Incinerate"
278.6 "Eruption"
300.0 "--sync--" BattleTalk2 { npcNameId: "04A1", instanceContentTextId: "0A2A" } window 300,0
305.0 "Nail Add"
306.7 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
314.4 "Vulcan Burst" Ability { id: "1C6", source: "Ifrit" }
322.3 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
335.1 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
341.7 "--untargetable--"
344.3 "--sync--" StartsUsing { id: "1CA", source: "Ifrit" } window 500,0
346.3 "Hellfire" Ability { id: "1CA", source: "Ifrit" }
350.7 "--targetable--"
352.6 "Incinerate" Ability { id: "1C5", source: "Ifrit" }
361.7 "Eruption" Ability { id: "1C7", source: "Ifrit" }
370.4 "Radiant Plume (inner)" Ability { id: "1C8", source: "Ifrit" }
378.8 "Radiant Plume (outer)" Ability { id: "1C8", source: "Ifrit" }
385.0 "Incinerate" Ability { id: "1C5", source: "Ifrit" } window 20,20 jump 352.6
394.1 "Eruption"
402.8 "Radiant Plume (inner)"
411.2 "Radiant Plume (outer)"
417.4 "Incinerate"
426.5 "Eruption"
435.2 "Radiant Plume (inner)"
443.6 "Radiant Plume (outer)"`);__add("02-arr/trial/ifrit-nm.ts",ifrit_nm_default);})();
