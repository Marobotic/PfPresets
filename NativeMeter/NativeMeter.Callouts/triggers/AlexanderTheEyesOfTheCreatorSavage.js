(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheEyesOfTheCreatorSavage",zoneId:zone_id_default.AlexanderTheEyesOfTheCreatorSavage,timelineFile:"a9s.txt",initData:()=>({stockpileCount:0}),timelineTriggers:[{id:"A9S Panzerschreck",regex:/Panzerschreck/,beforeSeconds:5,response:Responses.aoe()},{id:"A9S Power Generator",regex:/Power Generator/,infoText:(data,_matches,output)=>({1:output.oneEachNWSE(),2:output.twoNW(),4:output.oneNW(),5:output.twoSE(),6:output.oneNW(),7:output.twoSE(),8:output.oneNW()})[data.stockpileCount],outputStrings:{oneEachNWSE:{en:"Place Generators NW/SE",de:"Plaziere Generatoren NW/SO",fr:"Placez les Générateurs NO/SE",ja:"パワージェネレーターを北西/南東に運ぶ",cn:"搬运发电器到左上/右下",ko:"발전기 놓기: 북서/남동",tc:"搬運發電器到西北/東南"},twoNW:{en:"Place Generators NW",de:"Plaziere Generatoren NW",fr:"Placez les Générateurs NO",ja:"パワージェネレーターを北西に運ぶ",cn:"搬运发电器到左上",ko:"발전기 놓기: 북서",tc:"搬運發電器到西北"},oneNW:{en:"Place Generator NW",de:"Plaziere Generator NW",fr:"Placez les Générateurs NO",ja:"パワージェネレーターを北西に運ぶ",cn:"搬运发电器到左上",ko:"발전기 놓기: 북서/남동",tc:"搬運發電器到西北"},twoSE:{en:"Place Generators SE",de:"Plaziere Generatoren SO",fr:"Placez les Générateurs SE",ja:"パワージェネレーターを南東に運ぶ",cn:"搬运发电器到右下",ko:"발전기 놓기: 남동",tc:"搬運發電器到東南"}}},{id:"A9S Alarum",regex:/Alarum/,delaySeconds:1,infoText:(data,_matches,output)=>({5:output.southeast(),6:output.southwest(),7:output.southeast(),8:output.southwest()})[data.stockpileCount],outputStrings:{southeast:{en:"Kill Alarum SE",de:"SO Alarm besiegen",fr:"Tuez l'Alarum SE",ja:"南東のアラームを倒す",cn:"在右下击杀警报",ko:"남동쪽 경보기 없애기",tc:"在東南擊殺警報"},southwest:{en:"Kill Alarum SW",de:"SW Alarm besiegen",fr:"Tuez l'Alarum SO",ja:"南西のアラームを倒す",cn:"在左下击杀警报",ko:"남서쪽 경보기 없애기",tc:"在西南擊殺警報"}}},{id:"A9S Bomb Explosion",regex:/Explosion/,beforeSeconds:7,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bombs Soon",de:"Bomben bald",fr:"Bombes bientôt",ja:"まもなく爆弾",cn:"炸弹马上爆炸",ko:"곧 폭탄 폭발",tc:"炸彈即將爆炸"}}}],triggers:[{id:"A9S Stockpile Count",type:"StartsUsing",netRegex:{source:"Refurbisher 0",id:"1A38",capture:!1},run:data=>data.stockpileCount++},{id:"A9S Scrapline",type:"StartsUsing",netRegex:{source:"Refurbisher 0",id:"1A3C",capture:!1},alertText:(data,_matches,output)=>{if(data.mainTank!==data.me)return output.getBehind()},infoText:(data,_matches,output)=>{if(data.mainTank===data.me)return output.scraplineOnYou()},outputStrings:{scraplineOnYou:{en:"Scrapline on YOU",de:"Schrottlinie auf DIR",fr:"Corde à ferraille sur VOUS",ja:"自分にスクラップラリアット",cn:"死刑",ko:"후려갈기기 대상자",tc:"死刑"},getBehind:{en:"Get Behind",de:"Hinter ihn",fr:"Passez derrière",ja:"背面へ",cn:"去背后",ko:"보스 뒤로",tc:"去背後"}}},{id:"A9S Double Scrapline",type:"StartsUsing",netRegex:{source:"Refurbisher 0",id:"1A3D",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in Alarum Puddle",de:"In Alarm Fläche stehen",fr:"Placez-vous dans la zone de l'Alarum",ja:"紫色の沼に入る",cn:"站进紫色圈圈",ko:"경보기 장판 밟기",tc:"站進紫色圈圈"}}},{id:"A9S Scrap Rock",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Rock on YOU",de:"Stein auf DIR",fr:"Rocher sur VOUS",ja:"自分に落石",cn:"落石点名",ko:"돌 징 대상자",tc:"落石點名"}}},{id:"A9S Scrap Burst",type:"HeadMarker",netRegex:{id:"0017",capture:!1},delaySeconds:5,suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hide Fully Behind Rock",de:"Komplett hinter dem Stein verstecken",fr:"Cachez-vous derrière le rocher",ja:"壁の後ろに",cn:"躲在石头后",ko:"돌 뒤에 숨기",tc:"躲在石頭後"}}},{id:"A9S Scrap Bomb Stack",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"A9S Spread",type:"HeadMarker",netRegex:{id:"000E"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"A9S Auto",type:"Ability",netRegex:{source:"Refurbisher 0",id:"1AFE"},run:(data,matches)=>data.mainTank=matches.target},{id:"A9S Power Generator Add Tether",type:"Tether",netRegex:{id:"0011",capture:!1},suppressSeconds:30,infoText:(data,_matches,output)=>({1:output.northeast(),2:output.southeast(),4:output.southwest(),5:output.northwest(),6:output.southwest(),7:output.northwest(),8:output.southwest()})[data.stockpileCount],outputStrings:{northeast:{en:"Adds to NE Lava",de:"Adds in NO Lava",fr:"Adds dans la lave NE",ja:"北東でパワージェネレーターを倒す",cn:"拉小怪到右上击杀",ko:"쫄을 북동쪽 용암으로",tc:"拉小怪到東北擊殺"},southeast:{en:"Adds to SE Lava",de:"Adds in SO Lava",fr:"Adds dans la lave SE",ja:"南東でパワージェネレーターを倒す",cn:"拉小怪到右下击杀",ko:"쫄을 남동쪽 용암으로",tc:"拉小怪到東南擊殺"},southwest:{en:"Adds to SW Lava",de:"Adds in SW Lava",fr:"Adds dans la lave SO",ja:"南西でパワージェネレーターを倒す",cn:"拉小怪到左下击杀",ko:"쫄을 남서쪽 용암으로",tc:"拉小怪到西南擊殺"},northwest:{en:"Adds to NW Lava",de:"Adds in NW Lava",fr:"Adds dans la lave NO",ja:"北西でパワージェネレーターを倒す",cn:"拉小怪到左上击杀",ko:"쫄을 북서쪽 용암으로",tc:"拉小怪到西北擊殺"}}}],timelineReplace:[{locale:"de",replaceSync:{Bomb:"Bombe","Faust Z":"Endfaust","Full-Metal Faust":"Vollmetall-Faust","Refurbisher 0":"Rekompositor",Scrap:"Verschrotten","The Cranial Plate":"Schädeldecke","Life Support":"Wiederaufbereitungsanlage"},replaceText:{"--rocks fall--":"--Felsen fallen--","Acid Rain":"Säureregen",Alarum:"Alarm","(?<!Scrap )Bomb(?!e)":"Bombe",Explosion:"Explosion","Full-Metal Faust Add":"Vollmetall-Faust Add","Heat Shielding Reassembly":"Hitzeschild-Regeneration",Kaltstrahl:"Kaltstrahl",Lava:"Lava","Left Arm Reassembly":"Linke Regeneration","Panzer Vor":"Panzer vor",Panzerschreck:"Panzerschreck","Power Generator":"Generator","Right Arm Reassembly":"Rechte Regeneration","Scrap Bomb":"Schrottbombe","Scrap Burst":"Schrottknall","Scrap Storm":"Schrottsprengung","Scrap(?! )":"Verschrotten",Stockpile:"Absorption"}},{locale:"fr",replaceSync:{Bomb:"Bombe","Faust Z":"Endfaust","Full-Metal Faust":"Eisernfaust","Life Support":"la chambre de recyclage CR","Refurbisher 0":"Récupérateur",Scrap:"Ferraille","The Cranial Plate":"pont nasal"},replaceText:{"\\(NE/SW\\)":"(NE/SO)","\\(NW\\)":"(NO)","\\(NW/SE\\)":"(NO/SE)","\\(SW\\)":"(SO)","(?<!Double )Scrapline":"Corde à ferraille","(?<!Scrap )Bomb(?!e)":"Bombe","--rocks fall--":"--chute des rochers--","Acid Rain":"Pluie acide",Alarum:"Alarum","Double Scrapline":"Double corde à ferraille",Explosion:"Explosion","Full-Metal Faust Add":"Add Eisernfaust","Heat Shielding Reassembly":"Régénération du bouclier thermique",Kaltstrahl:"Kaltstrahl",Lava:"Lave","Left Arm Reassembly":"Régénération du bras gauche","Panzer Vor":"Panzer Vor",Panzerschreck:"Panzerschreck","Power Generator":"Générateur d'énergie","Right Arm Reassembly":"Régénération du bras droit","Scrap Bomb":"Bombe de ferraille","Scrap Burst":"Déflagration de ferraille","Scrap Storm":"Tempête de ferraille","Scrap(?! |line)":"Ferraille",Stockpile:"Agglomération"}},{locale:"ja",replaceSync:{Bomb:"爆弾","Faust Z":"ファイナル・ファウスト","Full-Metal Faust":"フルアーマー・ファウスト","Refurbisher 0":"リファビッシャー",Scrap:"スクラップパンチ","The Cranial Plate":"頭部甲板","Life Support":"再生処理室"},replaceText:{"--rocks fall--":"--落石--","Acid Rain":"酸性雨",Alarum:"アラーム","(?<!Scrap )Bomb":"爆弾","Double Scrapline":"ダブルラリアット",Explosion:"爆発","Full-Metal Faust Add":"雑魚: フルアーマー・ファウスト","Heat Shielding Reassembly":"装甲再生",Kaltstrahl:"カルトシュトラール",Lava:"ラーヴァ","Left Arm Reassembly":"左腕再生","Panzer Vor":"パンツァーフォー",Panzerschreck:"パンツァーシュレッケ","Power Generator":"パワージェネレーター","Right Arm Reassembly":"右腕再生","Scrap Bomb":"スクラップボム","Scrap Burst":"スクラップバースト","Scrap Storm":"スクラップストーム","Scrap(?! |line)":"スクラップパンチ","(?<! )Scrapline":"スクラップラリアット",Stockpile:"吸収"}},{locale:"cn",replaceSync:{Bomb:"炸弹","Faust Z":"终极浮士德","Full-Metal Faust":"全装甲浮士德","Life Support":"再生处理室","Refurbisher 0":"废品翻新装置",Scrap:"废料拳","The Cranial Plate":"头部甲板"},replaceText:{"(?<!Double )Scrapline":"废料碎颈臂","--rocks fall--":"--石头落下--","Acid Rain":"酸雨",Alarum:"警报","(?<!Scrap )Bomb":"炸弹","Double Scrapline":"二重碎颈臂",Explosion:"爆炸","Full-Metal Faust Add":"全装甲浮士德出现","Heat Shielding Reassembly":"装甲再生",Kaltstrahl:"寒光",Lava:"岩浆","Left Arm Reassembly":"左臂再生","Panzer Vor":"战车前进",Panzerschreck:"反坦克火箭筒","Power Generator":"动力发生器","Right Arm Reassembly":"右臂再生","Scrap Bomb":"废料炸弹","Scrap Burst":"废料爆发","Scrap Storm":"废料风暴","Scrap(?! |line)":"废料拳",Stockpile:"吸收"}},{locale:"tc",replaceSync:{Bomb:"炸彈","Faust Z":"終極浮士德","Full-Metal Faust":"全裝甲浮士德","Life Support":"再生處理室","Refurbisher 0":"廢品翻新裝置",Scrap:"廢料拳","The Cranial Plate":"頭部甲板"},replaceText:{"(?<!Double )Scrapline":"廢料金臂鉤","--rocks fall--":"--石頭落下--","Acid Rain":"酸蝕雨",Alarum:"警報","(?<!Scrap )Bomb":"炸彈","Double Scrapline":"二重金臂鉤",Explosion:"爆炸","Full-Metal Faust Add":"全裝甲浮士德出現","Heat Shielding Reassembly":"裝甲再生",Kaltstrahl:"寒光",Lava:"岩漿","Left Arm Reassembly":"左臂再生","Panzer Vor":"戰車前進",Panzerschreck:"反坦克火箭筒","Power Generator":"動力發生器","Right Arm Reassembly":"右臂再生","Scrap Bomb":"廢料炸彈","Scrap Burst":"廢料爆發","Scrap Storm":"廢料風暴","Scrap(?! |line)":"廢料拳",Stockpile:"吸收"}},{locale:"ko",replaceSync:{Bomb:"폭탄","Faust Z":"최종형 파우스트","Full-Metal Faust":"완전무장 파우스트","Life Support":"재생처리실","Refurbisher 0":"재생자",Scrap:"고물","The Cranial Plate":"머리 갑판"},replaceText:{"(?<!Double )Scrapline":"한팔 후려갈기기","--rocks fall--":"--바위 낙하--","Acid Rain":"산성비",Alarum:"경보기","(?<!Scrap )Bomb":"폭탄","Double Scrapline":"양팔 후려갈기기",Explosion:"폭발","Full-Metal Faust Add":"파우스트 등장","Heat Shielding Reassembly":"장갑 재생",Kaltstrahl:"냉병기 공격",Lava:"용암","Left Arm Reassembly":"왼팔 재생","Panzer Vor":"기갑 전진",Panzerschreck:"대전차포","Power Generator":"발전기","Right Arm Reassembly":"오른팔 재생","Scrap Bomb":"고철 폭탄","Scrap Burst":"고철 폭발","Scrap Storm":"고철 폭풍","Scrap(?! |line)":"고철 주먹",Stockpile:"흡수"}}]},a9s_default=triggerSet;__add("03-hw/raid/a9s.txt",`hideall "--rocks fall--"
hideall "--Reset--"
hideall "--sync--"
1000.0	"--sync--"	SystemLogMessage { id: "7DC", param1: "72F" } window 10000
1006.5 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" } window 1007,2.5
1013.6 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1020.7 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1027.8 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1030.9 "Panzerschreck" Ability { id: "1A2C", source: "Faust Z" }
1038.0 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1045.1 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1052.2 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1055.3 "Panzerschreck x2" duration 2.1 #Ability { id: "1A2C", source: "Faust Z" }
1059.5 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1066.6 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1073.7 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1080.8 "Panzerschreck x2" duration 2.1 #Ability { id: "1A2C", source: "Faust Z" }
1085.0 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1092.2 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1099.3 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1106.4 "Panzerschreck x2" duration 2.1 #Ability { id: "1A2C", source: "Faust Z" }
1110.6 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1117.7 "Kaltstrahl" Ability { id: "1A2B", source: "Faust Z" }
1126.1 "Panzerschreck Enrage" Ability { id: "1A2D", source: "Faust Z" } window 1200,100
1136.3 "Panzerschreck Enrage" #Ability { id: "1A2D", source: "Faust Z" }
1146.5 "Panzerschreck Enrage" #Ability { id: "1A2D", source: "Faust Z" }
1156.7 "Panzerschreck Enrage" #Ability { id: "1A2D", source: "Faust Z" }
1166.9 "Panzerschreck Enrage" #Ability { id: "1A2D", source: "Faust Z" }
2000.0	"--sync--"	SystemLogMessage { id: "7DC", param1: "730" } window 10000
2010.0 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" } window 2010,5
2012.1 "Right Arm Reassembly" Ability { id: "1A2E", source: "Refurbisher 0" }
2014.3 "Power Generator x2 (NE)"
2014.3 "Lava (NE)" duration 42
2023.4 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2034.4 "--rocks fall--" #AddedCombatant { name: "Scrap" }
2039.6 "Scrap Burst" Ability { id: "1A3A", source: "Refurbisher 0" }
2048.8 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2055.9 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2066.0 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2074.2 "Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 30,30
2078.2 "Power Generator x2 (SE)"
2078.2 "Lava (SE)" duration 42
2087.5 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2099.7 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2099.7 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2106.8 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2121.0 "Scrap Bomb" Ability { id: "1A3E", source: "Refurbisher 0" }
2133.2 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2141.4 "Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 30,30
2145.4 "Lava (NW)" duration 15
2146.6 "Full-Metal Faust Add"
2152.7 "Panzer Vor" Ability { id: "1C05", source: "Full-Metal Faust" }
2152.7 "--targetable--"
2160.7 "Lava (NE)" duration 15
2164.9 "Scrapline" Ability { id: "1A3C", source: "Refurbisher 0" }
2173.9 "Lava (SW)" duration 15
2180.2 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2189.3 "Lava (SE)" duration 15
2195.1 "--rocks fall--" #AddedCombatant { name: "Scrap" }
2200.3 "Scrap Burst" Ability { id: "1A3A", source: "Refurbisher 0" }
2215.5 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2226.5 "Power Generator x1 (SW)"
2226.5 "Alarum x1 (SW)"
2226.5 "Lava (SW)" duration 42
2238.7 "--rocks fall--" #AddedCombatant { name: "Scrap" }
2243.9 "Scrap Burst" Ability { id: "1A3A", source: "Refurbisher 0" }
2253.1 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2260.2 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2269.4 "Scrap Bomb" Ability { id: "1A3E", source: "Refurbisher 0" }
2281.6 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2283.7 "Left Arm Reassembly" Ability { id: "1A2F", source: "Refurbisher 0" }
2294.9 "Double Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 40,40
2298.9 "Power Generator x2 (NW)"
2298.9 "Alarum x1 (NW)"
2298.9 "Bomb x2 (NE)"
2298.9 "Lava (NW)" duration 42
2306.2 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2313.3 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2320.5 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2325.5 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2332.6 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2337.1 "Explosion (NE)" Ability { id: "1A35", source: "Bomb" }
2339.7 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2344.7 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2350.8 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2361.0 "Double Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 40,40
2365.0 "Power Generator x1 (SW)"
2365.0 "Alarum x1 (SW)"
2365.0 "Bomb x2 (NW/SE)"
2365.0 "Lava (NE/SW)" duration 42
2376.4 "Scrap Bomb" Ability { id: "1A3E", source: "Refurbisher 0" }
2384.6 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2398.5 "--rocks fall--" #AddedCombatant { name: "Scrap" }
2403.3 "Explosion (NW/SE)" Ability { id: "1A35", source: "Bomb" }
2403.7 "Scrap Burst" Ability { id: "1A3A", source: "Refurbisher 0" }
2418.9 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2429.1 "Double Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 40,40
2433.1 "Power Generator x2 (NW)"
2433.1 "Alarum (NW)"
2433.1 "Bomb x2 (NE)"
2433.1 "Lava (NW)" duration 42
2440.4 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2447.5 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2454.7 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2459.7 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2466.9 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2471.4 "Explosion (NE)" Ability { id: "1A35", source: "Bomb" }
2474.1 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2479.1 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2485.2 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2495.4 "Double Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 40,40
2499.4 "Power Generator x1 (SW)"
2499.4 "Alarum x1 (SW)"
2499.4 "Bomb x2 (NW/SE)"
2499.4 "Lava (NE/SW)" duration 42
2510.8 "Scrap Bomb" Ability { id: "1A3E", source: "Refurbisher 0" }
2524.9 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2537.7 "Explosion (NW/SE)" Ability { id: "1A35", source: "Bomb" }
2546.1 "Scrap Storm" Ability { id: "1A3B", source: "Refurbisher 0" }
2554.3 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2556.5 "Heat Shielding Reassembly" Ability { id: "1A30", source: "Refurbisher 0" }
2562.6 "Scrap Storm Enrage" Ability { id: "1A3B", source: "Refurbisher 0" }
2572.7 "Double Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 40,40
2576.7 "Power Generator x1 (NW)"
2576.7 "Alarum x1 (NW)"
2576.7 "Bomb x2 (NE)"
2576.7 "Lava (NW)" duration 42
2584.0 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2591.1 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2598.3 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2603.3 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2610.5 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2615.0 "Explosion (NE)" Ability { id: "1A35", source: "Bomb" }
2617.6 "Scrap" Ability { id: "1A39", source: "Refurbisher 0" }
2622.6 "Acid Rain" #Ability { id: "1C0A", source: "Refurbisher 0" }
2628.7 "Stockpile" Ability { id: "1A38", source: "Refurbisher 0" }
2638.9 "Double Scrapline" Ability { id: "1A3[CD]", source: "Refurbisher 0" } window 40,40
2642.9 "Power Generator x1 (SW)"
2642.9 "Alarum x1 (SW)"
2642.9 "Bomb x2 (NW/SE)"
2642.9 "Lava (NE/SW)" duration 42
2654.4 "Scrap Bomb" Ability { id: "1A3E", source: "Refurbisher 0" }
2659.2 "--sync--" StartsUsing { id: "1A3B", source: "Refurbisher 0" } window 50,10000
2659.5 "Scrap Storm Enrage" Ability { id: "1A3B", source: "Refurbisher 0" }
2659.5 "Scrap Storm Enrage" #Ability { id: "1A3B", source: "Refurbisher 0" }
2667.7 "Scrap Storm Enrage" #Ability { id: "1A3B", source: "Refurbisher 0" }
2675.9 "Scrap Storm Enrage" #Ability { id: "1A3B", source: "Refurbisher 0" }
2684.1 "Scrap Storm Enrage" #Ability { id: "1A3B", source: "Refurbisher 0" }
2692.3 "Scrap Storm Enrage" #Ability { id: "1A3B", source: "Refurbisher 0" }`);__add("03-hw/raid/a9s.ts",a9s_default);})();
