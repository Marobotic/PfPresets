(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AkadaemiaAnyder",zoneId:zone_id_default.AkadaemiaAnyder,timelineFile:"akadaemia_anyder.txt",timelineTriggers:[{id:"Anyder Lash",regex:/Lash/,beforeSeconds:5,suppressSeconds:10,response:Responses.miniBuster()},{id:"Anyder Putrid Breath",regex:/Putrid Breath/,beforeSeconds:5,response:Responses.awayFromFront("info")}],triggers:[{id:"Anyder Aquatic Lance",type:"HeadMarker",netRegex:{id:"0087"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"puddle on you",de:"Fläche auf DIR",fr:"Zone au sol sur VOUS",ja:"自分に水溜り",cn:"放水圈点名",ko:"징 대상자",tc:"放水圈點名"}}},{id:"Anyder Puncture",type:"StartsUsing",netRegex:{id:"3E04",source:["Cladoselache","Doliodus"]},response:Responses.tankBuster()},{id:"Anyder Tidal Guillotine",type:"StartsUsing",netRegex:{id:"3E0A",source:"Cladoselache",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away From Swimming Shark",de:"Weg vom schwimmenden Hai",fr:"Éloignez-vous du requin qui nage",ja:"水中サメから離れる",cn:"远离水中BOSS",ko:"물 속 상어 멀리 떨어지기",tc:"遠離水中Boss"}}},{id:"Anyder Pelagic Cleaver",type:"StartsUsing",netRegex:{id:"3E0B",source:"Doliodus",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Sides of Swimming Shark",de:"Zu den Seiten vom schwimmenden Hai",fr:"Sur les côtés du requin qui nage",ja:"水中サメの側へ",cn:"去水中BOSS的两侧",ko:"물 속 상어 측면으로 피하기",tc:"去水中Boss的兩側"}}},{id:"Anyder Marine Mayhem",type:"StartsUsing",netRegex:{id:"3E06",source:["Cladoselache","Doliodus"],capture:!1},response:Responses.aoe()},{id:"Anyder Sap Shower",type:"HeadMarker",netRegex:{id:"0078"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Anyder Arbor Storm",type:"StartsUsing",netRegex:{id:"3E17",source:"Morbol Marquis",capture:!1},response:Responses.aoe()},{id:"Anyder Noahionto",type:"StartsUsing",netRegex:{id:"430C",source:"Evil Armor"},condition:data=>data.CanStun()||data.CanSilence(),response:Responses.interrupt()},{id:"Anyder Shockbolt",type:"StartsUsing",netRegex:{id:"3E23",source:"Quetzalcoatl"},response:Responses.tankBuster()},{id:"Anyder Thunderbolt",type:"StartsUsing",netRegex:{id:"3E24",source:"Quetzalcoatl",capture:!1},response:Responses.aoe()},{id:"Anyder Thunderstorm",type:"StartsUsing",netRegex:{id:"3E1A",source:"Quetzalcoatl",capture:!1},delaySeconds:4.7,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"grab orbs",de:"Orbs nehmen",fr:"Prenez les orbes",ja:"雷丸を得る",cn:"吃球",ko:"구슬 줍기",tc:"吃球"}}}],timelineReplace:[{locale:"de",replaceSync:{"Morbol Marquis":"Marquis-Morbol","Evil Armor":"bös(?:e|er|es|en) Kampfmaschine",Quetzalcoatl:"Quetzalcoatl",Doliodus:"Doliodus",Cladoselache:"Cladoselache",Ichthyology:"Ichthyologie",Phytobiology:"Phytobiologie",Phantomology:"Phantomologie"},replaceText:{"Winding Current":"Spulenstrom","Tidal Guillotine":"Gezeitenguillotine",Thunderstorm:"Gewitter",Thunderbolt:"Donnerkeil","Shocking Plumage":"Elektrisierendes Gefieder",Shockbolt:"Blitzbogen","Sap Shower":"Pflanzensaftregen","Reverse Current":"Gegenstrom","Putrid Breath":"Fauliger Atem","Protolithic Puncture":"Paläolithische Punktion","Pelagic Cleaver":"Pelagische Pein","Marine Mayhem":"Meereschaos",Lash:"Peitschenschlag","Extensible Tendrils":"Streckende Ranken",Blossom:"Blüte","Arbor Storm":"Dornensturm","Aquatic Lance":"Aquaspeer","Carcharian Verve":"Haifischschwung"}},{locale:"fr",replaceSync:{"Morbol Marquis":"Marquis morbol","Evil Armor":"Armure maléfique",Quetzalcoatl:"Quetzalcóatl",Doliodus:"Doliodus",Cladoselache:"Cladoselache",Ichthyology:"département d'ichtyogénie",Phytobiology:"département de phytogénie",Phantomology:"département de phantasmagénie"},replaceText:{"Winding Current":"Volte-courant","Tidal Guillotine":"Marée-guillotine",Thunderstorm:"Feu purificateur",Thunderbolt:"Éclair","Shocking Plumage":"Plumage voltaïque",Shockbolt:"Arc d'éclair","Sap Shower":"Averse de sève","Reverse Current":"Contre-courant","Putrid Breath":"Haleine putride","Protolithic Puncture":"Ponction paléolithique","Pelagic Cleaver":"Fendoir pélagique","Marine Mayhem":"Mutilation marine",Lash:"Coup de fouet","Extensible Tendrils":"Cep extensible",Blossom:"Floraison","Arbor Storm":"Tempête de charmilles","Aquatic Lance":"Lance aquatique","Carcharian Verve":"Verve carcharienne"}},{locale:"ja",replaceSync:{"morbol marquis":"マーカス・モルボル","Evil Armor":"イビルアーマー",Quetzalcoatl:"ケツァクウァトル",Doliodus:"ドリオドゥス",Cladoselache:"クラドセラケ",Ichthyology:"水棲生物創造場",Phytobiology:"草木生物創造場",Phantomology:"幻想生物創造場"},replaceText:{"Winding Current":"ループカレント","Tidal Guillotine":"タイダルギロチン",Thunderstorm:"サンダーストーム",Thunderbolt:"サンダーボルト","Shocking Plumage":"ショッキング・プルーミッジ",Shockbolt:"ショックボルト","Sap Shower":"サップシャワー","Reverse Current":"リバースカレント","Putrid Breath":"忌まわしい嘆息","Protolithic Puncture":"プロトリシックパンクチャー","Pelagic Cleaver":"ペラジッククリーヴ","Marine Mayhem":"マリーンメイヘム",Lash:"ムチ打ち","Extensible Tendrils":"つるのムチ",Blossom:"ブロッサム","Arbor Storm":"アーバーストーム","Aquatic Lance":"アクアランス","Carcharian Verve":"カルカリアンヴァーヴ"}},{locale:"cn",replaceSync:{"Morbol Marquis":"侯爵魔界花","Evil Armor":"恶魔装甲",Quetzalcoatl:"克察尔科亚特尔",Doliodus:"原祖鲨",Cladoselache:"裂口鲨",Ichthyology:"水生生物创造场",Phytobiology:"草木生物创造场",Phantomology:"幻想生物创造场"},replaceText:{"Winding Current":"绕组电流","Tidal Guillotine":"怒潮断头台",Thunderstorm:"雷暴",Thunderbolt:"霹雳","Shocking Plumage":"羽翼震击",Shockbolt:"雷电震击","Sap Shower":"喷洒汁液","Reverse Current":"反转电流","Putrid Breath":"腐烂之息","Protolithic Puncture":"原始穿孔","Pelagic Cleaver":"深海切割者","Marine Mayhem":"海之骚动",Lash:"鞭打","Extensible Tendrils":"藤条抽打",Blossom:"花丛","Arbor Storm":"树木风暴","Aquatic Lance":"水之枪","Carcharian Verve":"鲨之气魄"}},{locale:"tc",replaceSync:{"Morbol Marquis":"侯爵毛爾波爾","Evil Armor":"惡魔裝甲",Quetzalcoatl:"克察爾科亞特爾",Doliodus:"原祖鯊",Cladoselache:"裂口鯊",Ichthyology:"水生生物創造場",Phytobiology:"草木生物創造場",Phantomology:"幻想生物創造場"},replaceText:{"Winding Current":"繞組電流","Tidal Guillotine":"怒潮斷頭臺",Thunderstorm:"雷暴",Thunderbolt:"霹靂","Shocking Plumage":"羽翼震擊",Shockbolt:"雷電震擊","Sap Shower":"噴灑汁液","Reverse Current":"反轉電流","Putrid Breath":"腐爛之息","Protolithic Puncture":"原始穿孔","Pelagic Cleaver":"深海切割者","Marine Mayhem":"海之騷動",Lash:"鞭打","Extensible Tendrils":"藤條抽打",Blossom:"花叢","Arbor Storm":"樹木風暴","Aquatic Lance":"水之槍","Carcharian Verve":"鯊之氣魄"}},{locale:"ko",replaceSync:{"Morbol Marquis":"몰볼 후작","Evil Armor":"사악한 갑옷",Quetzalcoatl:"케찰코아틀",Doliodus:"돌리오두스",Cladoselache:"클라도셀라케",Ichthyology:"수생 생물 창조장",Phytobiology:"초목 생물 창조장",Phantomology:"환상 생물 창조장"},replaceText:{"Winding Current":"원형전류","Tidal Guillotine":"해일 단두대",Thunderstorm:"번개 폭풍",Thunderbolt:"낙뢰","Shocking Plumage":"충격 깃털",Shockbolt:"충격 전류","Sap Shower":"수액 세례","Reverse Current":"역전류","Putrid Breath":"불길한 탄식","Protolithic Puncture":"원시 찌르기","Pelagic Cleaver":"대양의 도끼날","Marine Mayhem":"바다의 파괴력",Lash:"채찍","Extensible Tendrils":"덩굴 채찍",Blossom:"개화","Arbor Storm":"나무 폭풍","Aquatic Lance":"수창","Carcharian Verve":"상어의 기백"}}]},akadaemia_anyder_default=triggerSet;__add("05-shb/dungeon/akadaemia_anyder.txt",`hideall "--Reset--"
hideall "--sync--"
100.0 "--sync--" SystemLogMessage { id: "7DC", param1: "BC0" } window 100,0
110.5 "Protolithic Puncture" Ability { id: "3E04", source: "Cladoselache" } window 111,8
119.5 "Tidal Guillotine" Ability { id: "3E08", source: "Cladoselache" }
128.7 "--2x targetable--" NameToggle { name: "Doliodus", toggle: "01" }
129.7 "--1x targetable--" NameToggle { name: "Cladoselache", toggle: "00" }
138.5 "Pelagic Cleaver" Ability { id: "3E09", source: "Doliodus" }
150.5 "Tidal Guillotine" Ability { id: "3E0A", source: "Cladoselache" } window 10,10
152.7 "--2x targetable--" NameToggle { name: "Cladoselache", toggle: "01" }
154.7 "--1x targetable--" NameToggle { name: "Doliodus", toggle: "00" }
162.4 "Aquatic Lance" Ability { id: "3E05", source: "Cladoselache" }
173.5 "Protolithic Puncture" Ability { id: "3E04", source: "Cladoselache" }
179.9 "Pelagic Cleaver" Ability { id: "3E0B", source: "Doliodus" } window 10,10
181.5 "--untargetable--" NameToggle { name: "Cladoselache", toggle: "00" }
183.3 "--targetable--" NameToggle { name: "Doliodus", toggle: "01" }
189.4 "Marine Mayhem" Ability { id: "3E06", source: "Doliodus" }
199.8 "Protolithic Puncture" Ability { id: "3E04", source: "Doliodus" }
201.4 "Tidal Guillotine" Ability { id: "3E0A", source: "Cladoselache" } window 10,10
203.8 "--2x targetable--" NameToggle { name: "Cladoselache", toggle: "01" }
205.1 "--1x targetable--" NameToggle { name: "Doliodus", toggle: "00" }
213.2 "Aquatic Lance" Ability { id: "3E05", source: "Cladoselache" } window 30,30 jump 162.4
224.3 "Protolithic Puncture"
230.7 "Pelagic Cleaver"
232.3 "--untargetable--"
234.1 "--targetable--"
240.2 "Marine Mayhem"
250.6 "Protolithic Puncture"
252.2 "Tidal Guillotine"
254.6 "--2x targetable--"
255.9 "--1x targetable--"
300.0 "--sync--" StartsUsing { id: "3E07", source: ["Doliodus", "Cladoselache"] } window 300,0
302.0 "Carcharian Verve" Ability { id: "3E07", source: ["Doliodus", "Cladoselache"] } window 300,0
305.5 "Marine Mayhem" Ability { id: "3E06", source: ["Doliodus", "Cladoselache"] }
500.0 "--sync--" SystemLogMessage { id: "7DC", param1: "BC1" } window 500,0
505.0 "--sync--" Ability { id: "3E14", source: "Morbol Marquis" } window 505,5
508.5 "Lash" Ability { id: "3E16", source: "Morbol Marquis" }
516.1 "Sap Shower" Ability { id: "3E15", source: "Morbol Marquis" }
524.7 "Arbor Storm" Ability { id: "3E17", source: "Morbol Marquis" }
532.3 "--sync--" StartsUsing { id: "3E10", source: "Morbol Marquis" } window 30,10
537.3 "Extensible Tendrils" Ability { id: "3E10", source: "Morbol Marquis" } duration 25
564.7 "Putrid Breath" Ability { id: "3E12", source: "Morbol Marquis" }
569.0 "Lash" #Ability { id: "3E16", source: "Morbol Marquis" }
575.0 "Lash" #Ability { id: "3E16", source: "Morbol Marquis" }
581.1 "Blossom" Ability { id: "3E13", source: "Morbol Marquis" }
589.7 "Arbor Storm" Ability { id: "3E17", source: "Morbol Marquis" }
598.3 "--sync--" StartsUsing { id: "3E10", source: "Morbol Marquis" } window 10,10
603.3 "Extensible Tendrils" Ability { id: "3E10", source: "Morbol Marquis" } duration 25
611.4 "Sap Shower" Ability { id: "3E15", source: "Morbol Marquis" }
630.8 "Putrid Breath" Ability { id: "3E12", source: "Morbol Marquis" }
634.2 "Lash" Ability { id: "3E16", source: "Morbol Marquis" }
646.6 "Blossom" Ability { id: "3E13", source: "Morbol Marquis" }
653.3 "Sap Shower" Ability { id: "3E15", source: "Morbol Marquis" }
657.1 "Lash" Ability { id: "3E16", source: "Morbol Marquis" }
660.3 "--sync--" StartsUsing { id: "3E10", source: "Morbol Marquis" } window 10,10
665.3 "Extensible Tendrils" Ability { id: "3E10", source: "Morbol Marquis" }
692.6 "Putrid Breath" Ability { id: "3E12", source: "Morbol Marquis" }
699.0 "Arbor Storm" Ability { id: "3E17", source: "Morbol Marquis" }
707.6 "Blossom" Ability { id: "3E13", source: "Morbol Marquis" }
716.1 "Arbor Storm" Ability { id: "3E17", source: "Morbol Marquis" }
724.8 "--sync--" StartsUsing { id: "3E10", source: "Morbol Marquis" } window 10,10
729.8 "Extensible Tendrils" Ability { id: "3E10", source: "Morbol Marquis" } duration 25
737.9 "Sap Shower" Ability { id: "3E15", source: "Morbol Marquis" }
757.3 "Putrid Breath" Ability { id: "3E12", source: "Morbol Marquis" }
760.7 "Lash" Ability { id: "3E16", source: "Morbol Marquis" }
773.1 "Blossom" Ability { id: "3E13", source: "Morbol Marquis" } window 50,50 jump 646.6
779.8 "Sap Shower"
783.6 "Lash"
786.8 "--sync--"
791.8 "Extensible Tendrils"
819.1 "Putrid Breath"
825.5 "Arbor Storm"
834.1 "Blossom"
842.6 "Arbor Storm"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "BC2" } window 1000,0
1008.2 "Shockbolt" Ability { id: "3E23", source: "Quetzalcoatl" } window 1010,5
1017.9 "Thunderbolt" Ability { id: "3E24", source: "Quetzalcoatl" }
1031.4 "Thunderstorm" Ability { id: "3E1C", source: "Quetzalcoatl" }
1045.2 "Shocking Plumage" Ability { id: "3E21", source: "Quetzalcoatl" }
1057.5 "Thunderstorm" Ability { id: "3E1C", source: "Quetzalcoatl" }
1067.6 "Reverse Current" Ability { id: "3E1E", source: "Quetzalcoatl" }
1085.0 "Winding Current" Ability { id: "3E1F", source: "Quetzalcoatl" }
1099.2 "Thunderstorm" Ability { id: "3E1C", source: "Quetzalcoatl" }
1107.0 "Shocking Plumage" Ability { id: "3E21", source: "Quetzalcoatl" }
1113.5 "Shockbolt" Ability { id: "3E23", source: "Quetzalcoatl" }
1122.1 "Thunderbolt" Ability { id: "3E24", source: "Quetzalcoatl" }
1131.5 "Thunderstorm" Ability { id: "3E1C", source: "Quetzalcoatl" }
1140.3 "Shocking Plumage" Ability { id: "3E21", source: "Quetzalcoatl" }
1148.8 "Shocking Plumage" Ability { id: "3E21", source: "Quetzalcoatl" }
1155.2 "Thunderbolt" Ability { id: "3E24", source: "Quetzalcoatl" }
1163.6 "Reverse Current" Ability { id: "3E1E", source: "Quetzalcoatl" } window 50,50 jump 1067.6
1181.0 "Winding Current"
1195.2 "Thunderstorm"
1203.0 "Shocking Plumage"
1209.5 "Shockbolt"
1218.1 "Thunderbolt"
1227.5 "Thunderstorm"
1236.3 "Shocking Plumage"
1244.8 "Shocking Plumage"
1251.2 "Thunderbolt"`);__add("05-shb/dungeon/akadaemia_anyder.ts",akadaemia_anyder_default);})();
