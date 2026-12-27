(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheBreathOfTheCreator",zoneId:zone_id_default.AlexanderTheBreathOfTheCreator,timelineFile:"a10n.txt",timelineTriggers:[{id:"A10N Goblin Rush",regex:/Goblin Rush/,beforeSeconds:5,suppressSeconds:5,response:Responses.miniBuster()},{id:"A10N Gobsway Rumblerocks",regex:/Gobsway Rumblerocks/,beforeSeconds:4,suppressSeconds:4,response:Responses.aoe()},{id:"A10N Laceration",regex:/Laceration/,beforeSeconds:5,suppressSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid side saws",de:"Weiche den Sägen an der Seite aus",fr:"Évitez les scies sur le côté",ja:"脇のノコギリを避ける",cn:"躲避场边电锯",ko:"옆쪽의 톱 피하기",tc:"躲避場邊電鋸"}}}],triggers:[{id:"A10N Frost Laser Trap",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AB1",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Frost Lasers",de:"Eislaser",fr:"Lasers de glace",ja:"罠: 氷",cn:"冰晶陷阱",ko:"얼음화살 함정",tc:"冰晶陷阱"}}},{id:"A10N Ceiling Weight Trap",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AB0",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Ceiling Weight",de:"Gewichte von der Decke",fr:"Poids du plafond",ja:"罠: 鉄球",cn:"铁球陷阱",ko:"철퇴 함정",tc:"鐵球陷阱"}}},{id:"A10N Single Charge In",type:"Ability",netRegex:{id:"1AB8",source:"Lamebrix Strikebocks",capture:!1},response:Responses.getIn()},{id:"A10N Single Charge Out",type:"Ability",netRegex:{id:"1AB9",source:"Lamebrix Strikebocks",capture:!1},response:Responses.getOut()},{id:"A10N Gobrush Rushgob",type:"StartsUsing",netRegex:{source:"Lamebrix Strikebocks",id:"1ACF"},response:Responses.tankBuster()},{id:"A10N Critical Wrath",type:"HeadMarker",netRegex:{id:"0019"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"A10N Bomb Toss",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"A10N Gobslash Slicetops",type:"HeadMarker",netRegex:{id:"0017"},alertText:(data,matches,output)=>data.me===matches.target?output.target():output.avoid(),outputStrings:{target:{en:"Get away--Laser on YOU",de:"Geh weg--Laser auf DIR",fr:"Éloignez-vous - Laser sur VOUS",ja:"自分にレーザー - 離れて",cn:"出人群，激光点名",ko:"멀리 - 선 대상자",tc:"出人群，雷射點名"},avoid:{en:"Avoid Prey Laser",de:"Weiche dem Markierungs-Laser aus",fr:"Évitez le laser",ja:"レーザーを避ける",cn:"躲避激光",ko:"선 피하기",tc:"躲避雷射"}}}],timelineReplace:[{locale:"en",replaceText:{"Gobspin Whooshdrops/Gobswipe Conklops":"Single Charge #1","Gobswipe Conklops/Gobspin Whooshdrops":"Single Charge #2"}},{locale:"de",replaceSync:{"Blizzard Arrow":"Eisregner",Buzzsaw:"Rotorsäge","Goblin of Fortune":"Helfenhand","Gobpress R-VI":"Gob-Roller VI","Lamebrix Strikebocks":"Wüterix (?:der|die|das) Söldner","The Excruciationator":"Multi-Martyrium","Weight of the World":"Schwere der Erde"},replaceText:{"Bomb Toss":"Bombenwurf","Critical Wrath":"Todsicherer Treffer",Frostbite:"Abfrieren",Gobbieboom:"Gobbombe","Goblin Rush":"Goblin-Rausch","Gobrush Rushgob":"Indigoblin-Rausch","Gobslash Slicetops":"Indigo-Vakuumhieb","Gobspin Whooshdrops":"Nichtgroße Gobwirbel","Gobsway Rumblerocks":"Riesengroße Schüttern","Gobswipe Conklops":"Unbremste Wirrschlagen","Illuminati Hand Cannon":"Indigohandkanone",Impact:"Impakt",Laceration:"Zerreißen","Single Charge":"Einzelaufladung","Steam Roller":"Dampfwalze",Trap:"Falle"}},{locale:"fr",replaceSync:{"Blizzard Arrow":"flèche de glace",Buzzsaw:"scie mécanique","Goblin of Fortune":"gobsoldat de fortune","Gobpress R-VI":"gobrouleau compresseur G-VI","Lamebrix Strikebocks":"Lamebrix le Mercenaire","The Excruciationator":"Plate-forme de torture polyvalente","Weight of the World":"Poids du monde"},replaceText:{"Bomb Toss":"Lancer de bombe","Critical Wrath":"Décision fatale",Frostbite:"Gelure",Gobbieboom:"Bombe gobeline","Goblin Rush":"Charge gobeline","Gobrush Rushgob":"Gobcharge gobeline","Gobslash Slicetops":"Gobtranchant du vide","Gobspin Whooshdrops":"Gobtoupie coupante","Gobsway Rumblerocks":"Gobbouleversement","Gobswipe Conklops":"Gobhachage sauvage","Illuminati Hand Cannon":"Main-canon indigo",Impact:"Impact",Laceration:"Lacération","Single Charge":"Rechargement simple","Steam Roller":"Compression",Trap:"Gobactivation de piège"}},{locale:"ja",replaceSync:{"Blizzard Arrow":"ブリザードアロー",Buzzsaw:"回転ノコギリ","Goblin of Fortune":"マーシナリー・ソルジャー","Gobpress R-VI":"VI号ゴブリローラー","Lamebrix Strikebocks":"傭兵のレイムプリクス","The Excruciationator":"科学的万能処刑場","Weight of the World":"大陸の重み"},replaceText:{"Bomb Toss":"爆弾投げ","Critical Wrath":"必中の決意",Frostbite:"フロストバイト",Gobbieboom:"ゴブ爆発","Goblin Rush":"ゴブリンラッシュ","Gobrush Rushgob":"ゴブ流ゴブリンラッシュ","Gobslash Slicetops":"ゴブ流真空斬り","Gobspin Whooshdrops":"ゴブ流回転斬り","Gobsway Rumblerocks":"ゴブ流大激震","Gobswipe Conklops":"ゴブ流乱れ斬り","Illuminati Hand Cannon":"イルミナティ・ハンドカノン",Impact:"インパクト",Laceration:"斬撃","Single Charge":"単発充填","Steam Roller":"ローラープレス",Trap:"罠起動"}},{locale:"cn",replaceSync:{"Blizzard Arrow":"冰箭发射器",Buzzsaw:"旋转链锯","Goblin of Fortune":"佣兵战士","Gobpress R-VI":"6号哥布林压路机","Lamebrix Strikebocks":"佣兵雷姆普里克斯","The Excruciationator":"科学万能处刑场","Weight of the World":"大陆之重"},replaceText:{"Bomb Toss":"投弹","Critical Wrath":"必中决心",Frostbite:"寒冰箭",Gobbieboom:"哥布爆炸","Goblin Rush":"哥布林冲锋","Gobrush Rushgob":"哥布流哥布林冲锋","Gobslash Slicetops":"哥布流真空斩","Gobspin Whooshdrops":"哥布流回旋斩","Gobsway Rumblerocks":"哥布流大怒震","Gobswipe Conklops":"哥布流乱斩","Illuminati Hand Cannon":"青蓝手炮",Impact:"冲击",Laceration:"斩击","Single Charge":"单发填充","Steam Roller":"蒸汽滚轮",Trap:"启动陷阱"}},{locale:"tc",replaceSync:{"Blizzard Arrow":"冰箭發射器",Buzzsaw:"旋轉鏈鋸","Goblin of Fortune":"傭兵戰士","Gobpress R-VI":"6號哥布林壓路機","Lamebrix Strikebocks":"傭兵雷姆普里克斯","The Excruciationator":"科學萬能處刑場","Weight of the World":"大陸之重"},replaceText:{"Bomb Toss":"投彈","Critical Wrath":"必中決心",Frostbite:"寒冰箭",Gobbieboom:"哥布爆炸","Goblin Rush":"哥布林衝鋒","Gobrush Rushgob":"哥布流哥布林衝鋒","Gobslash Slicetops":"哥布流真空斬","Gobspin Whooshdrops":"哥布流迴旋斬","Gobsway Rumblerocks":"哥布流大激震","Gobswipe Conklops":"哥布流亂斬","Illuminati Hand Cannon":"青藍手砲",Impact:"衝擊",Laceration:"斬擊","Single Charge":"單發填充","Steam Roller":"蒸氣滾輪",Trap:"啟動陷阱"}},{locale:"ko",replaceSync:{"Blizzard Arrow":"얼음 화살",Buzzsaw:"회전톱","Goblin of Fortune":"용병 전사","Gobpress R-VI":"VI호 고블린롤러","Lamebrix Strikebocks":"용병 레임브릭스","The Excruciationator":"과학적 만능처형장","Weight of the World":"대륙의 무게"},replaceText:{"Bomb Toss":"폭탄 던지기","Critical Wrath":"일격필중",Frostbite:"동상",Gobbieboom:"고블린 폭발","Goblin Rush":"고블린 돌진","Gobrush Rushgob":"고브류 고블린 돌진","Gobslash Slicetops":"고브류 진공베기","Gobspin Whooshdrops":"고브류 회전베기","Gobsway Rumblerocks":"고브류 대격진","Gobswipe Conklops":"고브류 연속베기","Illuminati Hand Cannon":"푸른손 화포",Impact:"임팩트",Laceration:"참격","Single Charge":"단발 충전","Steam Roller":"롤러 프레스",Trap:"함정 기동"}}]},a10n_default=triggerSet;__add("03-hw/raid/a10n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "736" } window 0,1
7.0 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" } window 7,3
10.1 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
15.2 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
22.2 "Illuminati Hand Cannon" Ability { id: "1AD2", source: "Lamebrix Strikebocks" }
34.4 "Gobslash Slicetops" Ability { id: "1AD1", source: "Lamebrix Strikebocks" }
37.5 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
45.6 "Gobrush Rushgob" Ability { id: "1ACF", source: "Lamebrix Strikebocks" }
49.7 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
56.7 "Trap" Ability { id: ["1AB0", "1AB1"], source: "Lamebrix Strikebocks" } window 56.7,5
58.0 "--sync--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
61.1 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
61.7 "Frostbite/Impact" Ability { id: ["1AC7", "1AC6"], source: ["Blizzard Arrow", "Weight of the World"] }
69.0 "Trap" Ability { id: ["1AB0", "1AB1"], source: "Lamebrix Strikebocks" }
70.3 "--sync--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
74.0 "Impact/Frostbite" Ability { id: ["1AC7", "1AC6"], source: ["Blizzard Arrow", "Weight of the World"] }
74.9 "Illuminati Hand Cannon" Ability { id: "1AD2", source: "Lamebrix Strikebocks" }
78.0 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
87.1 "Gobslash Slicetops" Ability { id: "1AD1", source: "Lamebrix Strikebocks" }
90.2 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
98.3 "Gobrush Rushgob" Ability { id: "1ACF", source: "Lamebrix Strikebocks" }
102.4 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
105.4 "--untargetable--"
105.4 "--sync--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" } window 20,20
110.7 "--targetable--"
111.1 "--sync--" StartsUsing { id: "1AC9", source: "Gobpress R-VI" } window 112,10
112.8 "--sync--" Ability { id: "1A9C", source: "Lamebrix Strikebocks" }
117.8 "Critical Wrath" Ability { id: "1ACD", source: "Lamebrix Strikebocks" }
122.9 "Illuminati Hand Cannon" Ability { id: "1AD2", source: "Lamebrix Strikebocks" }
126.2 "Steam Roller" Ability { id: "1ACA", source: "Gobpress R-VI" }
132.2 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
136.2 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
142.3 "Illuminati Hand Cannon" Ability { id: "1AD2", source: "Lamebrix Strikebocks" }
145.5 "Steam Roller" Ability { id: "1ACA", source: "Gobpress R-VI" }
156.2 "Bomb Toss" Ability { id: "1ACE", source: "Lamebrix Strikebocks" }
161.4 "Illuminati Hand Cannon" Ability { id: "1AD2", source: "Lamebrix Strikebocks" }
165.0 "Steam Roller" Ability { id: "1ACA", source: "Gobpress R-VI" }
170.2 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
174.3 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
180.4 "Illuminati Hand Cannon" Ability { id: "1AD2", source: "Lamebrix Strikebocks" }
184.3 "Steam Roller" Ability { id: "1ACA", source: "Gobpress R-VI" }
189.7 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
194.8 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
199.9 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
203.6 "Steam Roller Enrage?" Ability { id: "1ACA", source: "Gobpress R-VI" }
300.0 "--targetable--" NameToggle { name: "Lamebrix Strikebocks", toggle: "01" } window 190,10
309.2 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" } window 200,10
317.3 "Gobrush Rushgob" Ability { id: "1ACF", source: "Lamebrix Strikebocks" }
321.4 "--sync--" Ability { id: ["1AB8", "1AB9"], source: "Lamebrix Strikebocks" }
324.6 "--sync--" Ability { id: "1A97", source: "Lamebrix Strikebocks" }
325.5 "Gobspin Whooshdrops/Gobswipe Conklops" Ability { id: ["1ACB", "1ACC"], source: "Lamebrix Strikebocks" } window 25,10
331.6 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
335.6 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
339.7 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
344.7 "--sync--" Ability { id: ["1AB8", "1AB9"], source: "Lamebrix Strikebocks" }
347.9 "--sync--" Ability { id: "1A97", source: "Lamebrix Strikebocks" }
348.8 "Gobswipe Conklops/Gobspin Whooshdrops" Ability { id: ["1ACB", "1ACC"], source: "Lamebrix Strikebocks" } window 10,10
355.9 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
360.0 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
368.1 "Gobrush Rushgob" Ability { id: "1ACF", source: "Lamebrix Strikebocks" }
372.3 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
377.3 "Laceration #1" Ability { id: "1AC8", source: "Buzzsaw" } window 30,2.5
380.3 "Laceration #2" Ability { id: "1AC8", source: "Buzzsaw" }
383.3 "Laceration #3" Ability { id: "1AC8", source: "Buzzsaw" }
385.3 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
389.3 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
393.3 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
398.2 "Trap #1" Ability { id: ["1AB0", "1AB1"], source: "Lamebrix Strikebocks" } window 100,2.5
402.3 "Trap #2" Ability { id: ["1AB0", "1AB1"], source: "Lamebrix Strikebocks" }
403.2 "Frostbite/Impact" Ability { id: ["1AC7", "1AC6"], source: ["Blizzard Arrow", "Weight of the World"] }
403.6 "--sync--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
407.3 "Impact/Frostbite" Ability { id: ["1AC7", "1AC6"], source: ["Blizzard Arrow", "Weight of the World"] }
408.9 "Illuminati Hand Cannon" Ability { id: "1AD2", source: "Lamebrix Strikebocks" }
418.1 "Gobslash Slicetops" Ability { id: "1AD1", source: "Lamebrix Strikebocks" }
422.1 "Goblin Rush" Ability { id: "1A17", source: "Lamebrix Strikebocks" }
430.2 "Gobrush Rushgob" Ability { id: "1ACF", source: "Lamebrix Strikebocks" }
434.3 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
440.4 "--sync--" Ability { id: "1A9C", source: "Lamebrix Strikebocks" } window 30,30
444.4 "Laceration #1" Ability { id: "1AC8", source: "Buzzsaw" }
445.4 "Critical Wrath" Ability { id: "1ACD", source: "Lamebrix Strikebocks" }
447.4 "Laceration #2" Ability { id: "1AC8", source: "Buzzsaw" }
450.4 "Laceration #3" Ability { id: "1AC8", source: "Buzzsaw" }
453.1 "Bomb Toss" Ability { id: "1ACE", source: "Lamebrix Strikebocks" }
465.1 "Gobbieboom?" Ability { id: "1AD3", source: "Goblin of Fortune" }
467.2 "Gobrush Rushgob" Ability { id: "1ACF", source: "Lamebrix Strikebocks" }
470.3 "Gobsway Rumblerocks" Ability { id: "1AD0", source: "Lamebrix Strikebocks" }
474.4 "--sync--" Ability { id: ["1AB8", "1AB9"], source: "Lamebrix Strikebocks" } window 30,10 jump 321.4
477.6 "Single Charge"
478.5 "Gobspin Whooshdrops/Gobswipe Conklops"
484.6 "Gobsway Rumblerocks"
488.6 "Goblin Rush"
492.7 "Gobsway Rumblerocks"
500.9 "Single Charge"
501.8 "Gobswipe Conklops/Gobspin Whooshdrops"
508.9 "Gobsway Rumblerocks"
513.0 "Goblin Rush"`);__add("03-hw/raid/a10n.ts",a10n_default);})();
