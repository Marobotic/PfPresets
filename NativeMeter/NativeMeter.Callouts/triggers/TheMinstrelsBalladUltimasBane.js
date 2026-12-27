(()=>{var m=__shared["resources/outputs"],outputs_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheMinstrelsBalladUltimasBane",zoneId:zone_id_default.TheMinstrelsBalladUltimasBane,timelineFile:"ultima-ex.txt",initData:()=>({plasmTargets:[],boomCounter:1}),timelineTriggers:[{id:"Ultima EX Homing Lasers",regex:/Homing Lasers/,beforeSeconds:4,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Spread--Homing Lasers",de:"Verteilen--Leitlaser",fr:"Écartez-vous - Lasers guidés",cn:"分散--追踪激光",ko:"산개--유도 레이저",tc:"分散--追蹤雷射"}}},{id:"Ultima EX Diffractive Laser",regex:/Diffractive Laser/,beforeSeconds:4,response:Responses.tankCleave()},{id:"Ultima EX Vulcan Burst",regex:/Vulcan Burst/,beforeSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Melee knockback",de:"Melee Rückstoß",fr:"Poussée",cn:"近战击退",ko:"근접 넉백",tc:"近戰擊退"}}}],triggers:[{id:"Ultima EX Tank Purge",type:"StartsUsing",netRegex:{id:"5EA",source:"The Ultima Weapon",capture:!1},response:Responses.bigAoe()},{id:"Ultima EX Viscous Aetheroplasm",type:"GainsEffect",netRegex:{effectId:"171",count:"04",capture:!1},condition:data=>data.role==="tank"||data.job==="BLU",alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.tankSwap}},{id:"Ultima EX Homing Aetheroplasm Collect",type:"Ability",netRegex:{id:"672"},run:(data,matches)=>{data.plasmTargets=data.plasmTargets??(data.plasmTargets=[]),data.plasmTargets.push(matches.target)}},{id:"Ultima EX Homing Aetheroplasm Call",type:"Ability",netRegex:{id:"672",capture:!1},delaySeconds:.5,suppressSeconds:5,infoText:(data,_matches,output)=>data.plasmTargets?.includes(data.me)?output.target():output.avoid(),outputStrings:{target:{en:"Homing Aetheroplasm on YOU",de:"Verfolgendes Ätheroplasma auf DIR",fr:"Laser + Éthéroplasma sur VOUS",cn:"追踪激光点名",ko:"에테르 폭뢰 대상자",tc:"追蹤雷射點名"},avoid:{en:"Avoid Homing Aetheroplasm",de:"Weiche dem verfolgendem Ätheroplasma aus",fr:"Évitez le laser + l'Éthéroplasma",cn:"躲避追踪激光",ko:"에테르 폭뢰 피하기",tc:"躲避追蹤雷射"}}},{id:"Ultima EX Homing Aetheroplasm Cleanup",type:"Ability",netRegex:{id:"672",capture:!1},delaySeconds:5,suppressSeconds:5,run:data=>delete data.plasmTargets},{id:"Ultima EX Aetheric Boom Orbs",type:"StartsUsing",netRegex:{id:"5E7",source:"The Ultima Weapon",capture:!1},alarmText:(data,_matches,output)=>output[`boom${data.boomCounter}`](),run:data=>data.boomCounter+=1,outputStrings:{boom1:{en:"Orbs: Cardinals",de:"Orbs: Kardinal",fr:"Orbes : Cardinaux",cn:"球: 十字",ko:"구슬: 십자",tc:"球: 十字"},boom2:{en:"Orbs: Cardinals (N/S first)",de:"Orbs: Kardinal (N/S zuerst)",fr:"Orbes : Cardinaux (N/S en premier)",cn:"球: 十字（先上/下）",ko:"구슬: 십자(남/북 먼저)",tc:"球: 十字（先上/下）"},boom3:{en:"Orbs: Intercardinals",de:"Orbs: Interkardinal",fr:"Orbes : Intercardinaux",cn:"球: 方形",ko:"구슬: 사각형",tc:"球: 方形"}}},{id:"Ultima EX Aetheric Boom Knockback",type:"StartsUsing",netRegex:{id:"5E7",source:"The Ultima Weapon",capture:!1},response:Responses.knockback()}],timelineReplace:[{locale:"de",replaceSync:{"The Ultima Weapon":"Ultima-Waffe","Ultima Garuda":"Ultima-Garuda","Ultima Ifrit":"Ultima-Ifrit","Ultima Titan":"Ultima-Titan"},replaceText:{"Aetheric Boom":"Ätherknall","Ceruleum Vent":"Erdseim-Entlüfter","Crimson Cyclone":"Zinnober-Zyklon","Diffractive Laser":"Diffraktiver Laser",Eruption:"Eruption","Eye of the Storm":"Auge des Sturms",Geocrush:"Geo-Stoß","Homing Lasers":"Leitlaser","Magitek Ray":"Magitek-Laser","Mistral Song":"Mistral-Song","Radiant Plume":"Scheiterhaufen","Tank Purge":"Tankreinigung",Ultima:"Ultima","Viscous Aetheroplasm":"Viskoses Ätheroplasma","Vulcan Burst":"Feuerstoß","Weight of the Land":"Gaias Gewicht"}},{locale:"fr",replaceSync:{"The Ultima Weapon":"Ultima Arma","Ultima Garuda":"Ultima-Garuda","Ultima Ifrit":"Ultima-Ifrit","Ultima Titan":"Ultima-Titan"},replaceText:{"Aetheric Boom":"Onde d'éther","Ceruleum Vent":"Exutoire à céruleum","Crimson Cyclone":"Cyclone écarlate","Diffractive Laser":"Laser diffractif",Eruption:"Éruption","Eye of the Storm":"Œil du cyclone",Geocrush:"Broie-terre","Homing Lasers":"Lasers autoguidés","Magitek Ray":"Rayon magitek","Mistral Song":"Chant du mistral","Radiant Plume":"Panache radiant","Tank Purge":"Vidange de réservoir",Ultima:"Ultima","Viscous Aetheroplasm":"Éthéroplasma poisseux","Vulcan Burst":"Explosion volcanique","Weight of the Land":"Poids de la terre"}},{locale:"ja",replaceSync:{"The Ultima Weapon":"アルテマウェポン","Ultima Garuda":"アルテマ・ガルーダ","Ultima Ifrit":"アルテマ・イフリート","Ultima Titan":"アルテマ・タイタン"},replaceText:{"Aetheric Boom":"エーテル波動","Ceruleum Vent":"セルレアムベント","Crimson Cyclone":"クリムゾンサイクロン","Diffractive Laser":"拡散レーザー",Eruption:"エラプション","Eye of the Storm":"アイ・オブ・ストーム",Geocrush:"ジオクラッシュ","Homing Lasers":"誘導レーザー","Magitek Ray":"魔導レーザー","Mistral Song":"ミストラルソング","Radiant Plume":"光輝の炎柱","Tank Purge":"魔導フレア",Ultima:"アルテマ","Viscous Aetheroplasm":"吸着式エーテル爆雷","Vulcan Burst":"バルカンバースト","Weight of the Land":"大地の重み"}},{locale:"cn",replaceSync:{"The Ultima Weapon":"究极神兵","Ultima Garuda":"究极迦楼罗","Ultima Ifrit":"究极伊弗利特","Ultima Titan":"究极泰坦"},replaceText:{"Aetheric Boom":"以太波动","Ceruleum Vent":"青磷放射","Crimson Cyclone":"深红旋风","Diffractive Laser":"扩散射线",Eruption:"地火喷发","Eye of the Storm":"台风眼",Geocrush:"大地粉碎","Homing Lasers":"诱导射线","Magitek Ray":"魔导激光","Mistral Song":"寒风之歌","Radiant Plume":"光辉炎柱","Tank Purge":"魔导核爆",Ultima:"究极","Viscous Aetheroplasm":"吸附式以太炸弹","Vulcan Burst":"火神爆裂","Weight of the Land":"大地之重"}},{locale:"tc",replaceSync:{"The Ultima Weapon":"究極武器","Ultima Garuda":"究極迦樓羅","Ultima Ifrit":"究極伊弗利特","Ultima Titan":"究極泰坦"},replaceText:{"Aetheric Boom":"乙太波動","Ceruleum Vent":"青磷放射","Crimson Cyclone":"深紅旋風","Diffractive Laser":"擴散雷射",Eruption:"噴發","Eye of the Storm":"颱風眼",Geocrush:"大地撞擊","Homing Lasers":"誘導射線","Magitek Ray":"魔導雷射","Mistral Song":"寒風之歌","Radiant Plume":"光輝炎柱","Tank Purge":"魔導火光",Ultima:"最終究極","Viscous Aetheroplasm":"吸附式乙太炸彈","Vulcan Burst":"火神爆裂","Weight of the Land":"大地重壓"}},{locale:"ko",replaceSync:{"The Ultima Weapon":"알테마 웨폰","Ultima Garuda":"알테마 가루다","Ultima Ifrit":"알테마 이프리트","Ultima Titan":"알테마 타이탄"},replaceText:{"Aetheric Boom":"에테르 파동","Ceruleum Vent":"청린 방출","Crimson Cyclone":"진홍 회오리","Diffractive Laser":"확산 레이저",Eruption:"용암 분출","Eye of the Storm":"태풍의 눈",Geocrush:"대지 붕괴","Homing Lasers":"유도 레이저","Magitek Ray":"마도 레이저","Mistral Song":"삭풍의 노래","Radiant Plume":"광휘의 불기둥","Tank Purge":"마도 플레어",Ultima:"알테마","Viscous Aetheroplasm":"흡착식 에테르 폭뢰","Vulcan Burst":"폭렬 난사","Weight of the Land":"대지의 무게"}}]},ultima_ex_default=triggerSet;__add("02-arr/trial/ultima-ex.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
3.2 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" } window 3.2,10
15.1 "Vulcan Burst" Ability { id: "5EE", source: "The Ultima Weapon" }
16.6 "Mistral Song" Ability { id: "5ED", source: "Ultima Garuda" }
26.4 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
29.7 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
33.0 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" } window 10,10
41.3 "Eye of the Storm" Ability { id: "5EF", source: "The Ultima Weapon" }
43.9 "Geocrush" Ability { id: "5F0", source: "Ultima Titan" }
48.4 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
51.7 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
55.0 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" } window 10,10 jump 3.2
66.9 "Vulcan Burst"
68.4 "Mistral Song"
78.2 "Homing Lasers"
81.5 "Ceruleum Vent"
84.8 "Viscous Aetheroplasm"
98.3 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" } window 98.3,5
100.0 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
103.0 "Weight of the Land" Ability { id: "5F2", source: "The Ultima Weapon" }
107.1 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
115.9 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" } window 30,30
119.3 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
125.6 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
129.6 "Weight of the Land" Ability { id: "5F2", source: "The Ultima Weapon" }
130.7 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
134.0 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
141.3 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
148.6 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
151.6 "Weight of the Land" Ability { id: "5F2", source: "The Ultima Weapon" }
152.7 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
156.0 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
164.8 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" } window 30,30
168.2 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
175.5 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
179.5 "Weight of the Land" Ability { id: "5F2", source: "The Ultima Weapon" }
179.6 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
182.9 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
190.3 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
195.7 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
198.6 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
201.6 "Weight of the Land" Ability { id: "5F2", source: "The Ultima Weapon" }
203.7 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
212.5 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" } window 30,30 jump 164.8
215.9 "Homing Lasers"
223.2 "Radiant Plume"
227.2 "Weight of the Land"
227.3 "Ceruleum Vent"
230.6 "Viscous Aetheroplasm"
297.3 "--sync--" StartsUsing { id: "5F4", source: "The Ultima Weapon" } window 297.3,0
300.0 "Eruption x5" duration 8 #Ability { id: "5F4", source: "The Ultima Weapon" }
306.6 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
315.3 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" } window 15,15
318.6 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
323.9 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
327.2 "Viscous Aetheroplasm?" #Ability { id: "5DF", source: "The Ultima Weapon" }
332.4 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" } window 10,2.5
335.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
337.9 "Crimson Cyclone" Ability { id: "5F5", source: "Ultima Ifrit" }
339.2 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
343.2 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
345.4 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" } window 15,15
345.9 "Crimson Cyclone" Ability { id: "5F5", source: "Ultima Ifrit" }
347.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
352.7 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
360.6 "Eruption x5" duration 8 #Ability { id: "5F4", source: "The Ultima Weapon" }
365.1 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
368.5 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
377.2 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" } window 15,15
380.6 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
385.2 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" } window 15,15 jump 547.3 # Radiant Plume
385.9 "Ceruleum Vent?" Ability { id: "5E0", source: "The Ultima Weapon" } window 15,15 jump 450
387.9 "Radiant Plume?"
389.2 "Viscous Aetheroplasm?"
390.7 "Crimson Cyclone?"
392.0 "Radiant Plume?"
396.0 "Radiant Plume?"
396.5 "Homing Lasers?"
450.0 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
453.3 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
460.6 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
466.0 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
466.5 "--sync--" StartsUsing { id: "5F4", source: "The Ultima Weapon" } window 30,1
469.2 "Eruption x5" duration 8 #Ability { id: "5F4", source: "The Ultima Weapon" }
475.0 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
483.8 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" } window 15,15
487.1 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
492.5 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
492.7 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" } window 20,20 jump 547.3 # Radiant Plume
495.4 "Radiant Plume?"
495.8 "Viscous Aetheroplasm?" Ability { id: "5DF", source: "The Ultima Weapon" } window 15,15 jump 650
498.2 "Crimson Cyclone?"
499.5 "Radiant Plume"
503.1 "Homing Lasers?"
503.5 "Radiant Plume?"
506.3 "Crimson Cyclone?"
547.3 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" }
550.0 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
552.8 "Crimson Cyclone" Ability { id: "5F5", source: "Ultima Ifrit" }
554.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
558.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
560.9 "Crimson Cyclone" Ability { id: "5F5", source: "Ultima Ifrit" }
561.1 "Ceruleum Vent?" #Ability { id: "5E0", source: "The Ultima Weapon" }
562.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
564.4 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
571.7 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
577.1 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
577.4 "--sync--" StartsUsing { id: "5F4", source: "The Ultima Weapon" } window 20,20 jump 466.5
580.1 "Eruption x5?"
580.4 "Viscous Aetheroplasm?" Ability { id: "5DF", source: "The Ultima Weapon" } window 5,5 jump 650
585.9 "Viscous Aetheroplasm?"
587.7 "Homing Lasers?"
593.0 "Ceruleum Vent?"
594.7 "Tank Purge"
650.0 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
658.7 "Tank Purge?" #Ability { id: "5EA", source: "The Ultima Weapon" }
662.0 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" } window 12,5
667.3 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
669.9 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" } window 15,15 jump 697.3 # Radiant Plume
670.7 "Viscous Aetheroplasm?" #Ability { id: "5DF", source: "The Ultima Weapon" }
671.0 "--sync--" StartsUsing { id: "5F4", source: "The Ultima Weapon" } window 15,15 jump 797.3 # Eruption
672.6 "Radiant Plume?"
673.7 "Eruption x5?"
675.4 "Crimson Cyclone?"
676.7 "Radiant Plume?"
678.0 "Homing Lasers?" Ability { id: "5E1", source: "The Ultima Weapon" } window 10,10 jump 900
680.7 "Radiant Plume?"
684.3 "Tank Purge?"
697.3 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" }
700.0 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
702.8 "Crimson Cyclone" Ability { id: "5F5", source: "Ultima Ifrit" }
704.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
708.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
710.9 "Crimson Cyclone" Ability { id: "5F5", source: "Ultima Ifrit" }
712.1 "Radiant Plume" Ability { id: "5F1", source: "The Ultima Weapon" }
716.1 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" } window 12,5
721.4 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
724.7 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
727.3 "--sync--" StartsUsing { id: "5F4", source: "The Ultima Weapon" } window 15,15 jump 797.3 # Eruption
730.0 "Eruption x5?"
732.0 "Homing Lasers?" Ability { id: "5E1", source: "The Ultima Weapon" } window 10,10 jump 900
737.3 "Ceruleum Vent?"
740.6 "Viscous Aetheroplasm?"
740.6 "Tank Purge?"
743.9 "Homing Lasers?"
797.3 "--sync--" StartsUsing { id: "5F4", source: "The Ultima Weapon" } window 2.5,0
800.0 "Eruption x5" duration 8 #Ability { id: "5F4", source: "The Ultima Weapon" }
810.6 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" } window 15,15
813.9 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
819.2 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
822.5 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
825.1 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" } window 15,15 jump 697.3 # Radiant Plume
827.8 "Radiant Plume?"
829.8 "Homing Lasers?" Ability { id: "5E1", source: "The Ultima Weapon" } window 10,10 jump 900
830.6 "Crimson Cyclone?"
831.9 "Radiant Plume?"
835.1 "Ceruleum Vent?"
835.9 "Radiant Plume?"
838.4 "Viscous Aetheroplasm?"
900.0 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
905.3 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
908.6 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
912.3 "--sync--" StartsUsing { id: "5F4", source: "The Ultima Weapon" } window 15,15 jump 797.3 # Eruption
913.2 "--sync--" StartsUsing { id: "5F1", source: "The Ultima Weapon" } window 15,15 jump 697.3 # Radiant Plume
915.0 "Eruption x5?"
915.9 "Radiant Plume?"
918.7 "Crimson Cyclone?"
920.0 "Radiant Plume?"
924.0 "Radiant Plume?"
924.1 "Tank Purge?"
927.4 "Homing Lasers?"
1000.0 "Aetheric Boom" Ability { id: "5E7", source: "The Ultima Weapon" } window 1000,5
1011.3 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1015.6 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
1019.9 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
1023.1 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1034.1 "Magitek Ray 1" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1037.1 "Magitek Ray 2" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1040.1 "Magitek Ray 3" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1042.7 "--sync--" StartsUsing { id: "5EA", source: "The Ultima Weapon" } window 45,45
1045.9 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" }
1049.2 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1052.5 "Diffractive Laser" Ability { id: "5E2", source: "The Ultima Weapon" } window 20,20
1054.8 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" } window 20,20
1059.1 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
1062.4 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1070.5 "Magitek Ray 1" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" } window 15,1
1073.5 "Magitek Ray 2" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1076.5 "Magitek Ray 3" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1080.8 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1084.1 "Diffractive Laser" Ability { id: "5E2", source: "The Ultima Weapon" } window 10,20
1086.4 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" } window 10,20
1090.7 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
1094.0 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1105.1 "Magitek Ray 1" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" } window 15,1
1108.1 "Magitek Ray 2" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1111.0 "Magitek Ray 3" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1113.6 "--sync--" StartsUsing { id: "5EA", source: "The Ultima Weapon" } window 45,45 jump 1042.7
1116.8 "Tank Purge" Ability { id: "5EA", source: "The Ultima Weapon" }
1120.2 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1123.5 "Diffractive Laser" Ability { id: "5E2", source: "The Ultima Weapon" }
1125.8 "Homing Lasers" Ability { id: "5E1", source: "The Ultima Weapon" }
1130.1 "Ceruleum Vent" Ability { id: "5E0", source: "The Ultima Weapon" }
1133.4 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
1141.5 "Magitek Ray 1" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1144.5 "Magitek Ray 2" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1147.5 "Magitek Ray 3" Ability { id: ["5E3", "5E4", "5E5"], source: "The Ultima Weapon" }
1151.8 "Viscous Aetheroplasm" Ability { id: "5DF", source: "The Ultima Weapon" }
9989.3 "--sync--" StartsUsing { id: "5EC", source: "The Ultima Weapon" } window 10000,0
10000.0 "Ultima Enrage" Ability { id: "5EC", source: "The Ultima Weapon" }`);__add("02-arr/trial/ultima-ex.ts",ultima_ex_default);})();
