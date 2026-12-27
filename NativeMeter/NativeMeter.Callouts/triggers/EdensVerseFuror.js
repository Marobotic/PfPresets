(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"EdensVerseFuror",zoneId:zone_id_default.EdensVerseFuror,timelineFile:"e6n.txt",timelineTriggers:[{id:"E6N Downburst",regex:/Downburst/,beforeSeconds:5,response:Responses.knockback("info")}],triggers:[{id:"E6N Superstorm",type:"StartsUsing",netRegex:{source:"Garuda",id:"4BD7",capture:!1},response:Responses.aoe()},{id:"E6N Ferostorm",type:"StartsUsing",netRegex:{source:["Garuda","Raktapaksa"],id:["4BD[DEF]","4BE[345]"],capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid green nails",de:"Weiche den grünen Nägeln aus",fr:"Évitez les griffes",ja:"緑の爪を避ける",cn:"躲避风牙",ko:"초록 발톱 피하기",tc:"躲避風牙"}}},{id:"E6N Air Bump",type:"HeadMarker",netRegex:{id:"00D3"},suppressSeconds:1,infoText:(data,matches,output)=>data.me===matches.target?output.enumerationOnYou():output.enumeration(),outputStrings:{enumerationOnYou:{en:"Enumeration on YOU",de:"Enumeration aud DIR",fr:"Énumération sur VOUS",ja:"自分にエアーバンプ",cn:"蓝圈分摊点名",ko:"2인 장판 대상자",tc:"藍圈分攤點名"},enumeration:{en:"Enumeration",de:"Enumeration",fr:"Énumération",ja:"エアーバンプ",cn:"蓝圈分摊",ko:"2인 장판",tc:"藍圈分攤"}}},{id:"E6N Inferno Howl",type:"StartsUsing",netRegex:{source:["Ifrit","Raktapaksa"],id:"4BF1",capture:!1},response:Responses.aoe()},{id:"E6N Hands of Flame Start",type:"StartsUsing",netRegex:{source:["Ifrit","Raktapaksa"],id:"4CFE",capture:!1},preRun:data=>data.handsOfFlame=!0},{id:"E6N Hands of Flame Tether",type:"Tether",netRegex:{id:"0068"},condition:data=>data.handsOfFlame,infoText:(data,matches,output)=>{if(data.me===matches.target)return output.chargeOnYou();if(!(data.role!=="tank"||data.phase==="both"))return output.tankSwap()},outputStrings:{chargeOnYou:{en:"Charge on YOU",de:"Ansturm auf DIR",fr:"Charge sur VOUS",ja:"自分に突進",cn:"冲锋点名",ko:"돌진 대상자",tc:"衝鋒點名"},tankSwap:outputs_default.tankSwap}},{id:"E6N Hands of Flame Cast",type:"Ability",netRegex:{source:["Ifrit","Raktapaksa"],id:"4BE9",capture:!1},preRun:data=>data.handsOfFlame=!1,suppressSeconds:1},{id:"E6N Instant Incineration",type:"StartsUsing",netRegex:{source:["Ifrit","Raktapaksa"],id:"4BED"},response:Responses.tankBuster()},{id:"E6N Hands of Hell",type:"HeadMarker",netRegex:{id:"0016"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Tether Marker on YOU",de:"Verbindung auf DIR",fr:"Marque de lien sur VOUS",ja:"自分に線マーカー",cn:"连线点名",ko:"징 대상자",tc:"連線點名"}}},{id:"E6N Strike Spark",type:"Ability",netRegex:{source:"Ifrit",id:"4F98",capture:!1},condition:data=>!data.seenSpark,alertText:(_data,_matches,output)=>output.text(),run:data=>data.seenSpark=!0,outputStrings:{text:{en:"Move to Ifrit",de:"Zu Ifrit bewegen",fr:"Allez sur Ifrit",ja:"イフリートところへ",cn:"去脚下",ko:"이프리트로 이동",tc:"去腳下"}}},{id:"E6N Storm Of Fury",type:"StartsUsing",netRegex:{source:"Raktapaksa",id:"4BE6",capture:!1},response:Responses.stackThenSpread()}],timelineReplace:[{locale:"de",replaceSync:{Raktapaksa:"Raktapaksa",Ifrit:"Ifrit",Garuda:"Garuda"},replaceText:{"Vacuum Slice":"Vakuumschnitt",Touchdown:"Himmelssturz",Thorns:"Dornen",Superstorm:"Sturm der Zerstörung","Strike Spark":"Feuerfunken","Storm Of Fury":"Wütender Sturm","Radiant Plume":"Scheiterhaufen","Occluded Front":"Okklusion","Irresistible Pull":"Saugkraft","Instant Incineration":"Explosive Flamme","Inferno Howl":"Glühendes Gebrüll","Hot Foot":"Fliegendes Feuer","Heat Burst":"Hitzewelle","Hands Of Hell":"Faust des Schicksals","Hands Of Flame":"Flammenfaust",Firestorm:"Feuersturm",Ferostorm:"Angststurm",Eruption:"Eruption",Downburst:"Fallböe","Conflag Strike":"Feuersbrunst","Air Bump":"Aufsteigende Böe"}},{locale:"fr",replaceSync:{Raktapaksa:"Raktapaksa",Ifrit:"Ifrit",Garuda:"Garuda"},replaceText:{"Vacuum Slice":"Lacération du vide",Touchdown:"Atterrissage",Thorns:"Lardoir",Superstorm:"Tempête dévastatrice","Strike Spark":"Ignescences","Storm Of Fury":"Tempête déchaînée","Radiant Plume":"Panache radiant","Occluded Front":"Front occlus","Irresistible Pull":"Force d'aspiration","Instant Incineration":"Uppercut enflammé","Inferno Howl":"Rugissement ardent","Hot Foot":"Jet d'ignescence","Heat Burst":"Vague de chaleur","Hands Of Hell":"Frappe purgatrice","Hands Of Flame":"Frappe enflammée",Firestorm:"Tempête de feu",Ferostorm:"Tempête déchaînée",Eruption:"Éruption",Downburst:"Rafale descendante","Conflag Strike":"Ekpurosis","Air Bump":"Rafale ascendante"}},{locale:"ja",replaceSync:{Raktapaksa:"ラクタパクシャ",Ifrit:"イフリート",Garuda:"ガルーダ"},replaceText:{"Vacuum Slice":"バキュームスラッシュ",Touchdown:"タッチダウン",Thorns:"早贄",Superstorm:"スーパーストーム","Strike Spark":"ファイアスパーク","Storm Of Fury":"フューリアスストーム","Radiant Plume":"光輝の炎柱","Occluded Front":"オクルーデッドフロント","Irresistible Pull":"吸引力","Instant Incineration":"爆裂炎","Inferno Howl":"灼熱の咆哮","Hot Foot":"飛び火","Heat Burst":"熱波","Hands Of Hell":"業炎拳","Hands Of Flame":"火炎拳",Firestorm:"ファイアストーム",Ferostorm:"フィアスストーム",Eruption:"エラプション",Downburst:"ダウンバースト","Conflag Strike":"コンフラグレーションストライク","Air Bump":"エアーバンプ"}},{locale:"cn",replaceSync:{Garuda:"迦楼罗",Ifrit:"伊弗利特",Raktapaksa:"赤翼罗羯坨博叉"},replaceText:{Ferostorm:"凶猛风暴",Superstorm:"超级风暴","Air Bump":"空气弹垫",Thorns:"血祭",Downburst:"下行突风","Storm Of Fury":"暴怒风暴","Vacuum Slice":"真空斩","Occluded Front":"锢囚锋","Irresistible Pull":"吸引力",Touchdown:"空降","Hands Of Flame":"火焰拳","Hands Of Hell":"业火拳","Instant Incineration":"爆裂炎",Eruption:"地火喷发","Strike Spark":"火花爆","Hot Foot":"飞火","Inferno Howl":"灼热的咆哮",Firestorm:"火焰流","Radiant Plume":"光辉炎柱","Heat Burst":"热波","Conflag Strike":"瞬燃强袭"}},{locale:"tc",replaceSync:{Garuda:"迦樓羅",Ifrit:"伊弗利特",Raktapaksa:"赤翼羅羯坨博叉"},replaceText:{Ferostorm:"凶猛風暴",Superstorm:"超級風暴","Air Bump":"空氣彈墊",Thorns:"血祭",Downburst:"下行突風","Storm Of Fury":"暴怒風暴","Vacuum Slice":"真空斬","Occluded Front":"錮囚鋒","Irresistible Pull":"吸引力",Touchdown:"空降","Hands Of Flame":"火焰拳","Hands Of Hell":"業火拳","Instant Incineration":"爆裂炎",Eruption:"噴發","Strike Spark":"火花爆","Hot Foot":"飛火","Inferno Howl":"灼熱咆哮",Firestorm:"火焰流","Radiant Plume":"光輝炎柱","Heat Burst":"熱波","Conflag Strike":"瞬燃強襲"}},{locale:"ko",replaceSync:{Garuda:"가루다",Ifrit:"이프리트",Raktapaksa:"락타팍샤"},replaceText:{Ferostorm:"사나운 폭풍",Superstorm:"초폭풍","Air Bump":"상향 기류",Thorns:"생꼬치",Downburst:"하강 기류","Storm Of Fury":"분노의 폭풍","Vacuum Slice":"진공베기","Occluded Front":"폐색 전선","Irresistible Pull":"흡인력",Touchdown:"착지","Hands Of Flame":"화염권","Hands Of Hell":"업염권","Instant Incineration":"폭렬염",Eruption:"용암 분출","Strike Spark":"불놀이","Hot Foot":"불똥","Inferno Howl":"작열의 포효",Firestorm:"불보라","Radiant Plume":"광휘의 불기둥","Heat Burst":"열파","Conflag Strike":"대화재"}}]},e6n_default=triggerSet;__add("05-shb/raid/e6n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
13.5 "Ferostorm" # Ability { id: "4BD[DEF]", source: "Garuda" }
20.6 "Superstorm" Ability { id: "4BD7", source: "Garuda" } window 21,30
31.4 "Air Bump" Ability { id: "4BD1", source: "Garuda" }
36.8 "Thorns" Ability { id: "4BDA", source: "Garuda" }
48.0 "Downburst" Ability { id: "4BDB", source: "Garuda" } window 30,30
54.6 "Air Bump" Ability { id: "4BD1", source: "Garuda" }
60.0 "Thorns" Ability { id: "4BDA", source: "Garuda" }
72.2 "Storm Of Fury" Ability { id: "4BE0", source: "Garuda" }
75.4 "--sync--" Ability { id: "4BD0", source: "Garuda" }
81.7 "Vacuum Slice" Ability { id: "4BD5", source: "Garuda" }
88.8 "Occluded Front" Ability { id: "4BD2", source: "Garuda" } window 30,30
98.3 "Irresistible Pull" Ability { id: "4BD6", source: "Garuda" }
111.0 "--untargetable--"
114.1 "Touchdown" Ability { id: "4BE8", source: "Ifrit" } window 30,30
115.5 "--targetable--"
129.2 "Hands Of Flame" Ability { id: "4CFE", source: "Ifrit" }
143.6 "Hands Of Hell" Ability { id: "4CFF", source: "Ifrit" }
152.3 "Instant Incineration" Ability { id: "4BED", source: "Ifrit" } window 30,30
156.9 "Eruption" Ability { id: "4BF3", source: "Ifrit" }
166.1 "Strike Spark" Ability { id: "4BD3", source: "Ifrit" }
177.5 "Hot Foot" Ability { id: "4BEF", source: "Ifrit" }
188.2 "Inferno Howl" Ability { id: "4BF1", source: "Ifrit" } window 30,30
196.3 "--untargetable--"
200.6 "--targetable--"
207.2 "Vacuum Slice" Ability { id: "4BD5", source: "Garuda" } window 30,30
209.9 "Eruption" Ability { id: "4BF3", source: "Ifrit" }
209.9 "Eruption" Ability { id: "4BF4", source: "Ifrit" }
213.1 "--sync--" Ability { id: "4F98", source: "Ifrit" }
214.3 "Occluded Front" Ability { id: "4BD2", source: "Garuda" }
221.2 "Hot Foot" Ability { id: "4BEF", source: "Ifrit" }
223.8 "Irresistible Pull" Ability { id: "4BD6", source: "Garuda" } window 30,30
228.0 "Air Bump" Ability { id: "4BD1", source: "Garuda" }
233.3 "Thorns" Ability { id: "4BDA", source: "Garuda" }
237.9 "Hands Of Hell" Ability { id: "4CFF", source: "Ifrit" }
245.5 "Ferostorm" # Ability { id: "4BD[DEF]", source: "Garuda" }
250.2 "--untargetable--"
267.9 "Firestorm" Ability { id: "4BD8", source: "Raktapaksa" } window 30,30
272.1 "--targetable--"
283.2 "Radiant Plume" Ability { id: "4BF2", source: "Raktapaksa" }
286.2 "Ferostorm" # Ability { id: "4BE[345]", source: "Raktapaksa" }
297.3 "Hands Of Flame" Ability { id: "4CFE", source: "Raktapaksa" } window 30,30
301.1 "Heat Burst" Ability { id: "4C1E", source: "Raktapaksa" }
311.2 "Eruption" Ability { id: "4BF4", source: "Raktapaksa" }
312.6 "Thorns" Ability { id: "4BDA", source: "Raktapaksa" }
313.7 "Hands Of Hell" Ability { id: "4CFF", source: "Raktapaksa" }
317.6 "Heat Burst" Ability { id: "4C1E", source: "Raktapaksa" }
325.2 "--untargetable--"
325.2 "Downburst" Ability { id: "4BDC", source: "Raktapaksa" } window 30,30
329.5 "--targetable--"
336.6 "Radiant Plume" Ability { id: "4BF2", source: "Raktapaksa" }
341.6 "Eruption" Ability { id: "4BF4", source: "Raktapaksa" }
348.1 "Radiant Plume" Ability { id: "4BF2", source: "Raktapaksa" }
353.1 "Eruption" Ability { id: "4BF4", source: "Raktapaksa" }
360.4 "Conflag Strike" Ability { id: "4BEE", source: "Raktapaksa" } window 30,30
375.6 "Ferostorm" # Ability { id: "4BE[345]", source: "Raktapaksa" }
377.6 "Air Bump" Ability { id: "4BD4", source: "Raktapaksa" }
382.5 "Thorns" Ability { id: "4BDA", source: "Raktapaksa" } window 30,30
390.7 "Storm Of Fury" Ability { id: "4BE6", source: "Raktapaksa" }
391.7 "Eruption" Ability { id: "4BF4", source: "Raktapaksa" }
401.4 "Inferno Howl" Ability { id: "4BF1", source: "Raktapaksa" }
415.6 "Eruption" Ability { id: "4BF4", source: "Raktapaksa" }
416.6 "Hands Of Hell" Ability { id: "4CFF", source: "Raktapaksa" } window 30,30
420.5 "Heat Burst" Ability { id: "4C1E", source: "Raktapaksa" }
427.2 "Instant Incineration" Ability { id: "4BED", source: "Raktapaksa" }
433.4 "Radiant Plume" Ability { id: "4BF2", source: "Raktapaksa" }
439.4 "Inferno Howl" Ability { id: "4BF1", source: "Raktapaksa" } window 30,30
454.6 "Ferostorm" # Ability { id: "4BE[345]", source: "Raktapaksa" }
456.6 "Air Bump" Ability { id: "4BD4", source: "Raktapaksa" }
461.5 "Thorns" Ability { id: "4BDA", source: "Raktapaksa" } window 30,30
469.7 "Storm Of Fury" Ability { id: "4BE6", source: "Raktapaksa" }
470.7 "Eruption" Ability { id: "4BF4", source: "Raktapaksa" }
480.4 "Inferno Howl" Ability { id: "4BF1", source: "Raktapaksa" }
494.6 "Eruption" Ability { id: "4BF4", source: "Raktapaksa" }
495.6 "Hands Of Hell" Ability { id: "4CFF", source: "Raktapaksa" } window 30,30
499.5 "Heat Burst" Ability { id: "4C1E", source: "Raktapaksa" }
506.2 "Instant Incineration" Ability { id: "4BED", source: "Raktapaksa" }
512.4 "Radiant Plume" Ability { id: "4BF2", source: "Raktapaksa" }
518.4 "Inferno Howl" Ability { id: "4BF1", source: "Raktapaksa" } window 30,30 jump 439.4
533.6 "Ferostorm"
535.6 "Air Bump"
540.5 "Thorns"
548.7 "Storm Of Fury"
549.7 "Eruption"
559.4 "Inferno Howl"
573.6 "Eruption"`);__add("05-shb/raid/e6n.ts",e6n_default);})();
