(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"AbyssosTheSeventhCircle",zoneId:zone_id_default.AbyssosTheSeventhCircle,timelineFile:"p7n.txt",initData:()=>({busterTargets:[]}),timelineTriggers:[{id:"P7N Burst",regex:/Burst/,beforeSeconds:4,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get towers",de:"Türme nehmen",fr:"Prenez les tours",ja:"塔へ",cn:"踩塔",ko:"기둥 들어가기",tc:"踩塔"}}}],triggers:[{id:"P7N Bough Of Attis Out",type:"StartsUsing",netRegex:{id:"77F9",source:"Agdistis",capture:!1},response:Responses.getOut()},{id:"P7N Bough Of Attis In",type:"StartsUsing",netRegex:{id:"77FE",source:"Agdistis",capture:!1},response:Responses.getIn()},{id:"P7N Bough Of Attis Left",type:"StartsUsing",netRegex:{id:"77FC",source:"Agdistis",capture:!1},response:Responses.goLeft()},{id:"P7N Bough Of Attis Right",type:"StartsUsing",netRegex:{id:"77FB",source:"Agdistis",capture:!1},response:Responses.goRight()},{id:"P7N Hemitheos Holy Spread",type:"HeadMarker",netRegex:{id:"0137"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"P7N Hemitheos Glare",type:"StartsUsing",netRegex:{id:"79FA",source:"Agdistis",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move center when safe",de:"Geh in die Mitte, wenn es sicher ist",fr:"Allez au centre quand il est sûr",ja:"安置に入る",cn:"安全时去中间",ko:"중앙 바닥이 생기면 들어가기",tc:"安全時去中間"}}},{id:"P7N Immortals Obol",type:"StartsUsing",netRegex:{id:"77F5",source:"Agdistis",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get to edge (in circle)",de:"Geh zum Rand (in den Kreisen)",fr:"Allez sur le bord (dans le cercle)",ja:"外側の隅へ (円の中)",cn:"去边缘 (圆圈中)",ko:"구석으로 (원 안으로)",tc:"去邊緣 (圓圈中)"}}},{id:"P7N Hemitheos Aero II Collect",type:"HeadMarker",netRegex:{id:"016C"},run:(data,matches)=>data.busterTargets.push(matches.target)},{id:"P7N Hemitheos Aero II Call",type:"HeadMarker",netRegex:{id:"016C",capture:!1},delaySeconds:.3,suppressSeconds:5,alertText:(data,_matches,output)=>data.busterTargets.includes(data.me)?output.markerYou():output.avoid(),outputStrings:{markerYou:outputs_default.tankCleave,avoid:outputs_default.avoidTankCleave}},{id:"P7N Hemitheos Aero II Cleanup",type:"HeadMarker",netRegex:{id:"016C",capture:!1},delaySeconds:5,run:data=>data.busterTargets=[]},{id:"P7N Spark Of Life",type:"StartsUsing",netRegex:{id:"780B",source:"Agdistis",capture:!1},response:Responses.bleedAoe()},{id:"P7N Static Moon",type:"StartsUsing",netRegex:{id:"7802",source:"Immature Io",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Behemoths",de:"Behemoths ausweichen",fr:"Évitez les Behemoths",ja:"ベヒーモスから離れる",cn:"躲避贝爷",ko:"베히모스 피하기",tc:"躲避貝爺"}}},{id:"P7N Stymphalian Strike",type:"StartsUsing",netRegex:{id:"7803",source:"Immature Stymphalide",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid line dashes",de:"Linien Anstürme ausweichen",fr:"Évitez les ruées en ligne",ja:"突進回避",cn:"躲避直线冲锋",ko:"직선 돌진 피하기",tc:"躲避直線衝鋒"}}},{id:"P7N Blades Of Attis",type:"StartsUsing",netRegex:{id:"7805",source:"Agdistis",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Exaflares",de:"Exaflares ausweichen",fr:"Évitez les brasiers",ja:"エクサプレア",cn:"躲避地火",ko:"엑사플레어 피하기",tc:"躲避地火"}}},{id:"P7N Hemitheos Aero IV",type:"StartsUsing",netRegex:{id:"7840",source:"Agdistis"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-6,response:Responses.knockback("info")}],timelineReplace:[{locale:"de",replaceSync:{Agdistis:"Agdistis","Immature Io":"unreif(?:e|er|es|en) Io","Immature Stymphalide":"unreif(?:e|er|es|en) Stymphalides"},replaceText:{left:"Links",right:"Rechts",lines:"Linien",triangle:"Dreieck","Blades of Attis":"Schwertblatt des Attis","Bough of Attis":"Ast des Attis",Burst:"Explosion","Forbidden Fruit":"Frucht des Lebens","Hemitheos's Aero II":"Hemitheisches Windra","Hemitheos's Aero IV":"Hemitheisches Windka","Hemitheos's Glare III":"Hemitheisches Blendga","Hemitheos's Holy":"Hemitheisches Sanctus","Immortal's Obol":"Leitstab des Lebens","Shadow of Attis":"Lichttropfen des Attis","Spark of Life":"Schein des Lebens","Static Moon":"Statischer Mond","Stymphalian Strike":"Vogelschlag"}},{locale:"fr",replaceSync:{Agdistis:"Agdistis","Immature Io":"io immature","Immature Stymphalide":"stymphalide immature"},replaceText:{left:"Gauche",right:"Droite",lines:"Ligne","Blades of Attis":"Lames d'Attis","Bough of Attis":"Grandes branches d'Attis",Burst:"Explosion","Forbidden Fruit":"Fruits de la vie","Hemitheos's Aero II":"Extra Vent d'hémithéos","Hemitheos's Aero IV":"Giga Vent d'hémithéos","Hemitheos's Glare III":"Méga Chatoiement d'hémithéos","Hemitheos's Holy":"Miracle d'hémithéos","Immortal's Obol":"Branche de vie et de mort","Shadow of Attis":"Rai d'Attis","Spark of Life":"Étincelle de vie","Static Moon":"Lune statique","Stymphalian Strike":"Assaut stymphalide"}},{locale:"ja",replaceSync:{Agdistis:"アグディスティス","Immature Io":"イマチュア・イーオー","Immature Stymphalide":"イマチュア・ステュムパリデス"},replaceText:{"Blades of Attis":"アッティスの刃葉","Bough of Attis":"アッティスの巨枝",Burst:"爆発","Forbidden Fruit":"生命の果実","Hemitheos's Aero II":"ヘーミテオス・エアロラ","Hemitheos's Aero IV":"ヘーミテオス・エアロジャ","Hemitheos's Glare III":"ヘーミテオス・グレアガ","Hemitheos's Holy":"ヘーミテオス・ホーリー","Immortal's Obol":"生滅の導枝","Shadow of Attis":"アッティスの光雫","Spark of Life":"生命の光芒","Static Moon":"スタティックムーン","Stymphalian Strike":"バードストライク"}},{locale:"cn",replaceSync:{Agdistis:"阿格狄斯提斯","Immature Io":"未成熟的伊娥","Immature Stymphalide":"未成熟的铁爪怪鸟"},replaceText:{left:"左",right:"右",lines:"直线",triangle:"三角","Blades of Attis":"阿提斯的叶刃","Bough of Attis":"阿提斯的巨枝",Burst:"爆炸","Forbidden Fruit":"生命之果","Hemitheos's Aero II":"半神烈风","Hemitheos's Aero IV":"半神飙风","Hemitheos's Glare III":"半神闪灼","Hemitheos's Holy":"半神神圣","Immortal's Obol":"不灭者的导枝","Shadow of Attis":"阿提斯的光露","Spark of Life":"生命的光芒","Static Moon":"静电之月","Stymphalian Strike":"怪鸟强袭"}},{locale:"tc",replaceSync:{Agdistis:"阿格狄斯提斯","Immature Io":"未成熟的伊娥","Immature Stymphalide":"未成熟的鐵爪怪鳥"},replaceText:{left:"左",right:"右",lines:"直線",triangle:"三角","Blades of Attis":"阿提斯的葉刃","Bough of Attis":"阿提斯的巨枝",Burst:"爆炸","Forbidden Fruit":"生命之果","Hemitheos's Aero II":"半神・中勁風","Hemitheos's Aero IV":"半神超勁風","Hemitheos's Glare III":"半神閃灼","Hemitheos's Holy":"半神神聖","Immortal's Obol":"不滅者的導枝","Shadow of Attis":"阿提斯的光露","Spark of Life":"生命的光芒","Static Moon":"靜電之月","Stymphalian Strike":"怪鳥強襲"}},{locale:"ko",replaceSync:{Agdistis:"아그디스티스","Immature Io":"덜 자란 이오","Immature Stymphalide":"덜 자란 스팀팔로스 괴조"},replaceText:{left:"왼",right:"오른",lines:"직선",triangle:"삼각","Blades of Attis":"아티스의 칼날잎","Bough of Attis":"아티스의 큰가지",Burst:"폭발","Forbidden Fruit":"생명의 열매","Hemitheos's Aero II":"헤미테오스 에어로라","Hemitheos's Aero IV":"헤미테오스 에어로쟈","Hemitheos's Glare III":"헤미테오스 글레어가","Hemitheos's Holy":"헤미테오스 홀리","Immortal's Obol":"생멸의 가지","Shadow of Attis":"아티스의 빛방울","Spark of Life":"생명의 광망","Static Moon":"정전기 달","Stymphalian Strike":"괴조 충돌"}}]},p7n_default=triggerSet;__add("06-ew/raid/p7n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
3.0 "--sync--" Ability { id: "78E3", source: "Agdistis" } window 3,0
15.8 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" } window 16,5
23.4 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
37.6 "Hemitheos's Holy" Ability { id: "7808", source: "Agdistis" }
44.0 "Hemitheos's Glare III" Ability { id: "77F8", source: "Agdistis" }
54.1 "Bough of Attis (in)" Ability { id: "77FE", source: "Agdistis" }
64.5 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
72.1 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
81.9 "Immortal's Obol" Ability { id: "77F5", source: "Agdistis" }
102.0 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
109.6 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
119.7 "Hemitheos's Aero II" Ability { id: "7809", source: "Agdistis" } window 215,10
128.9 "Spark of Life" Ability { id: "780B", source: "Agdistis" }
143.2 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
154.9 "Static Moon" Ability { id: "7802", source: "Immature Io" } window 155,10
166.9 "Blades of Attis (lines)" Ability { id: "7805", source: "Agdistis" }
184.1 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
195.8 "Stymphalian Strike" Ability { id: "7803", source: "Immature Stymphalide" } window 50,50
216.9 "Hemitheos's Glare III" Ability { id: "79FA", source: "Agdistis" }
224.5 "Blades of Attis (triangle)" Ability { id: "7805", source: "Agdistis" }
238.5 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
246.1 "Bough of Attis (left/right)" Ability { id: "77FB", source: "Agdistis" }
249.5 "--sync--" StartsUsing { id: "7800", source: "Agdistis" } window 30,30 jump 400
250.6 "--sync--" StartsUsing { id: "7807", source: "Agdistis" } window 30,30 jump 1000
258.2 "Forbidden Fruit?"
260.4 "Hemitheos's Holy?"
266.8 "Hemitheos's Glare III?"
270.3 "Static Moon?"
270.3 "Hemitheos's Holy?"
276.9 "Bough of Attis?"
280.1 "Immortal's Obol?"
287.3 "Bough of Attis?"
400.0 "--sync--" StartsUsing { id: "7800", source: "Agdistis" }
408.7 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
420.8 "Static Moon" Ability { id: "7802", source: "Immature Io" }
420.8 "Hemitheos's Holy" Ability { id: "7808", source: "Agdistis" }
430.6 "Immortal's Obol" Ability { id: "77F5", source: "Agdistis" }
450.9 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
464.3 "Bough of Attis (in)" Ability { id: "77FE", source: "Agdistis" }
465.7 "Static Moon" Ability { id: "7802", source: "Immature Io" }
475.9 "Hemitheos's Aero II" Ability { id: "7809", source: "Agdistis" } window 30,30
489.2 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
492.3 "Shadow of Attis" Ability { id: "783C", source: "Agdistis" }
500.7 "Static Moon/Stymphalian Strike" Ability { id: ["7802", "7803"], source: ["Immature Io", "Immature Stymphalide"] }
505.4 "Burst" Ability { id: "783D", source: "Agdistis" }
513.6 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
521.2 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
530.4 "Spark of Life" Ability { id: "780B", source: "Agdistis" }
539.5 "Spark of Life" Ability { id: "780B", source: "Agdistis" }
548.6 "Spark of Life" Ability { id: "780B", source: "Agdistis" }
563.8 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
576.9 "Hemitheos's Aero IV" Ability { id: "7840", source: "Agdistis" } window 30,30
580.5 "Stymphalian Strike" Ability { id: "7803", source: "Immature Stymphalide" }
580.5 "Static Moon" Ability { id: "7802", source: "Immature Io" }
588.2 "Blades of Attis (lines)" Ability { id: "7805", source: "Agdistis" }
599.5 "Hemitheos's Holy" Ability { id: "7808", source: "Agdistis" }
607.8 "Spark of Life" Ability { id: "780B", source: "Agdistis" }
616.9 "Hemitheos's Aero II" Ability { id: "7809", source: "Agdistis" }
636.1 "Hemitheos's Glare III" Ability { id: "79FA", source: "Agdistis" } window 30,30
643.7 "Blades of Attis (triangle)" Ability { id: "7805", source: "Agdistis" }
658.0 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
665.6 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
669.1 "--sync--" StartsUsing { id: "7800", source: "Agdistis" } window 30,30 jump 400
670.2 "--sync--" StartsUsing { id: "7807", source: "Agdistis" } window 30,30 jump 1000
677.8 "Forbidden Fruit?"
680.0 "Hemitheos's Holy?"
686.4 "Hemitheos's Glare III?"
689.9 "Static Moon?"
689.9 "Hemitheos's Holy?"
696.5 "Bough of Attis?"
699.7 "Immortal's Obol?"
706.9 "Bough of Attis?"
1000.0 "--sync--" StartsUsing { id: "7807", source: "Agdistis" }
1009.8 "Hemitheos's Holy" Ability { id: "7808", source: "Agdistis" }
1016.2 "Hemitheos's Glare III" Ability { id: "77F8", source: "Agdistis" } window 30,30
1026.3 "Bough of Attis (in)" Ability { id: "77FE", source: "Agdistis" }
1036.7 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
1044.3 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
1054.1 "Immortal's Obol" Ability { id: "77F5", source: "Agdistis" } window 30,30
1074.2 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
1081.8 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
1091.9 "Hemitheos's Aero II" Ability { id: "7809", source: "Agdistis" } window 30,30
1101.1 "Spark of Life" Ability { id: "780B", source: "Agdistis" }
1115.5 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
1127.2 "Static Moon" Ability { id: "7802", source: "Immature Io" }
1139.2 "Blades of Attis" Ability { id: "7805", source: "Agdistis" }
1156.9 "Forbidden Fruit" Ability { id: "7801", source: "Agdistis" }
1168.6 "Stymphalian Strike" Ability { id: "7803", source: "Immature Stymphalide" }
1189.8 "Hemitheos's Glare III" Ability { id: "79FA", source: "Agdistis" } window 30,30
1197.4 "Blades of Attis" Ability { id: "7805", source: "Agdistis" }
1211.7 "Bough of Attis (out)" Ability { id: "77F9", source: "Agdistis" }
1219.3 "Bough of Attis (left/right)" Ability { id: ["77FB", "77FC"], source: "Agdistis" }
1222.5 "--sync--" StartsUsing { id: "7800", source: "Agdistis" } window 30,30 jump 400
1223.6 "--sync--" StartsUsing { id: "7807", source: "Agdistis" } window 30,30 jump 1000
1231.2 "Forbidden Fruit?"
1233.4 "Hemitheos's Holy?"
1239.8 "Hemitheos's Glare III?"
1243.3 "Static Moon?"
1243.3 "Hemitheos's Holy?"
1249.9 "Bough of Attis?"
1253.1 "Immortal's Obol?"
1260.3 "Bough of Attis?"`);__add("06-ew/raid/p7n.ts",p7n_default);})();
