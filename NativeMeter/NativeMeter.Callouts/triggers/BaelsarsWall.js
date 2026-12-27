(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"BaelsarsWall",zoneId:zone_id_default.BaelsarsWall,comments:{en:"pre-6.3 rework",de:"Vor der 6.3 Überarbeitung",fr:"Avant le remaniement 6.3",cn:"6.3改版前",ko:"6.3 개편 전",tc:"6.3改版前"},timelineFile:"baelsars_wall.txt",timelineTriggers:[{id:"Baelsar Magitek Cannon",regex:/Magitek Cannon/,beforeSeconds:4,response:Responses.tankBuster()},{id:"Baelsar Dull Blade",regex:/Dull Blade/,beforeSeconds:4,response:Responses.miniBuster()}],triggers:[{id:"Baelsar Magitek Claw",type:"StartsUsing",netRegex:{id:"1CB2",source:"Magitek Predator"},response:Responses.tankBuster()},{id:"Baelsar Magitek Ray",type:"StartsUsing",netRegex:{id:"1CB3",source:"Magitek Predator",capture:!1},response:Responses.awayFromFront()},{id:"Baelsar Needle Burst",type:"StartsUsing",netRegex:{id:"1DC8",source:"Magitek Vanguard D-1"},condition:data=>data.CanStun(),response:Responses.stun()},{id:"Baelsar Launcher",type:"StartsUsing",netRegex:{id:"1CBC",source:"Magitek Predator",capture:!1},response:Responses.aoe()},{id:"Baelsar Dynamic Sensory Jammer",type:"GainsEffect",netRegex:{effectId:"46C"},condition:conditions_default.targetIsYou(),response:Responses.stopEverything()},{id:"Baelsar Griffin Beak",type:"StartsUsing",netRegex:{id:"1CC3",source:"The Griffin",capture:!1},response:Responses.aoe()},{id:"Baelsar Flash Powder",type:"StartsUsing",netRegex:{id:"1CC4",source:"The Griffin"},response:Responses.lookAwayFromSource()},{id:"Baelsar Griffin Claw",type:"StartsUsing",netRegex:{id:"1CC2",source:"The Griffin"},response:Responses.tankBuster()},{id:"Baelsar Big Boot",type:"HeadMarker",netRegex:{id:"1CC4"},condition:conditions_default.targetIsYou(),response:Responses.knockbackOn()},{id:"Baelsar Restraint Collar",type:"StartsUsing",netRegex:{id:"1CC8",source:"The Griffin"},condition:conditions_default.targetIsNotYou(),alertText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Break chain on ${player}",de:"Kette von ${player} brechen",fr:"Cassez la chaînes sur ${player}",ja:"${player}の線を破れ",cn:"击破 ${player} 的锁链",ko:"${player}의 사슬 부수기",tc:"擊破 ${player} 的鎖鏈"}}}],timelineReplace:[{locale:"de",replaceSync:{"Armored Weapon":"Panzerwaffe","Blade Of The Griffin":"Greifenklinge","Magitek Bit":"Éjection de drones","Magitek Predator":"Magitek-Prädator","Magitek Vanguard D-1":"Magitek-Frontbrecher D-1","The Airship Landing":"Luftschiff-Landeplatz","(?<! )The Griffin":"Ilberd","The Magitek Installation":"Magitek-Lager","Via Praetoria":"Via Praetoria"},replaceText:{"--teleport(?!ation)":"--Teleport","Assault Cannon":"Canon d'assaut","Beak Of The Griffin":"Greifenschnabel","Big Boot":"Beherzter Tritt","Claw Of The Griffin":"Greifenklaue",Corrosion:"Korrosion","Diffractive Laser":"Laser diffractif","Distress Beacon":"Appel de renforts","Dull Blade":"Stumpfklinge","Dynamic Sensory Jammer":"Brouilleur sensoriel","Flash Powder":"Blendpulver","Gull Dive":"Tauchflug",Launcher:"Raketenwerfer",Lionshead:"Löwenkopf","Magitek Bit":"Éjection de drones","Magitek Cannon":"Canon magitek","Magitek Claw":"Griffes magitek","Magitek Missile":"Missiles magitek","Magitek Ray":"Rayon magitek","Restraint Collar":"Chaîne de fer","Sanguine Blade":"Sanguis-Klinge"}},{locale:"fr",replaceSync:{"Armored Weapon":"Arme blindée","Blade Of The Griffin":"Lame du Griffon","Magitek Bit":"Drone magitek","Magitek Predator":"Prédateur magitek","Magitek Vanguard D-1":"Avant-garde magitek de défense","The Airship Landing":"terrain d'atterrissage","(?<! )The Griffin":"Ilberd le Griffon","The Magitek Installation":"hangar magitek","Via Praetoria":"Via Praetoria"},replaceText:{"\\?":" ?","--teleport":"--téléportation","Assault Cannon":"Cannon d'assaut","Beak Of The Griffin":"Bec du Griffon","Big Boot":"Chassé destructeur","Claw Of The Griffin":"Serre du Griffon",Corrosion:"Désagrégation","Diffractive Laser":"Laser diffractif","Distress Beacon":"Appel de renforts","Dull Blade":"Lame émoussée","Dynamic Sensory Jammer":"Brouilleur sensoriel","Flash Powder":"Poudre aveuglante","Gull Dive":"Piqué de l'aigle",Launcher:"Lance-roquettes",Lionshead:"Tête de lion","Magitek Bit":"Éjection de drones","Magitek Cannon":"Canon magitek","Magitek Claw":"Griffes magitek","Magitek Missile":"Missiles magitek","Magitek Ray":"Rayon magitek","Restraint Collar":"Chaîne de fer","Sanguine Blade":"Lame sanguine"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Armored Weapon":"アームドウェポン","Blade Of The Griffin":"グリフィンブレード","Magitek Bit":"魔導ビット","Magitek Predator":"魔導プレデター","Magitek Vanguard D-1":"魔導ヴァンガード防衛型","The Airship Landing":"飛空戦艦発着場","(?<! )The Griffin":"鉄面のイルベルド","The Magitek Installation":"魔導兵器格納庫","Via Praetoria":"ヴィア・プラエトリア"},replaceText:{"Assault Cannon":"アサルトカノン","Beak Of The Griffin":"ビーク・オブ・グリフィン","Big Boot":"ビックブート","Claw Of The Griffin":"クロウ・オブ・グリフィン",Corrosion:"溶解","Diffractive Laser":"拡散レーザー","Distress Beacon":"援軍要請","Dull Blade":"ダルブレード","Dynamic Sensory Jammer":"動体感知ジャマー","Flash Powder":"フラッシュパウダー","Gull Dive":"ガルダイブ",Launcher:"ランチャー",Lionshead:"ライオンヘッド","Magitek Bit":"ビット射出","Magitek Cannon":"魔導カノン","Magitek Claw":"魔導クロー","Magitek Missile":"魔導ミサイル","Magitek Ray":"魔導レーザー","Restraint Collar":"鉄鎖","Sanguine Blade":"サングインブレード"}},{locale:"cn",replaceSync:{"Armored Weapon":"武装重甲","Blade Of The Griffin":"狮鹫之刃","Magitek Bit":"魔导浮游炮","Magitek Predator":"魔导猎手","Magitek Vanguard D-1":"魔导先锋防卫型","The Airship Landing":"飞空战舰着陆场","(?<! )The Griffin":"铁面公卿 伊尔伯德","The Magitek Installation":"魔导兵器仓库","Via Praetoria":"天营路"},replaceText:{"--teleport":"--传送","Assault Cannon":"突击加农炮","Beak Of The Griffin":"狮鹫之喙","Big Boot":"大靴重踹","Claw Of The Griffin":"狮鹫之爪",Corrosion:"溶解","Diffractive Laser":"扩散射线","Distress Beacon":"请求支援","Dull Blade":"钝剑","Dynamic Sensory Jammer":"运动体探知干扰器","Flash Powder":"闪光粉","Gull Dive":"海鸟冲",Launcher:"火箭炮",Lionshead:"狮子首","Magitek Bit":"浮游炮射出","Magitek Cannon":"魔导加农炮","Magitek Claw":"魔导爪","Magitek Missile":"魔导飞弹","Magitek Ray":"魔导激光","Restraint Collar":"锁链","Sanguine Blade":"嗜血刃"}},{locale:"tc",replaceSync:{"Armored Weapon":"武裝重甲","Blade Of The Griffin":"獅鷲之刃","Magitek Bit":"魔導浮游砲","Magitek Predator":"魔導獵手","Magitek Vanguard D-1":"魔導先鋒防衛型","The Airship Landing":"飛空戰艦著陸場","(?<! )The Griffin":"鐵面公卿 伊爾伯德","The Magitek Installation":"魔導兵器倉庫","Via Praetoria":"天營路"},replaceText:{"--teleport":"--傳送","Assault Cannon":"突擊加農砲","Beak Of The Griffin":"獅鷲之喙","Big Boot":"大靴重踹","Claw Of The Griffin":"獅鷲之爪",Corrosion:"溶解","Diffractive Laser":"擴散雷射","Distress Beacon":"請求支援","Dull Blade":"鈍劍","Dynamic Sensory Jammer":"運動體探知干擾器","Flash Powder":"閃光粉","Gull Dive":"海鳥衝",Launcher:"火箭砲",Lionshead:"獅子首","Magitek Bit":"浮游砲射出","Magitek Cannon":"魔導加農砲","Magitek Claw":"魔導爪","Magitek Missile":"魔導飛彈","Magitek Ray":"魔導雷射","Restraint Collar":"鎖鏈","Sanguine Blade":"嗜血刃"}},{locale:"ko",replaceSync:{"Armored Weapon":"무장 병기","Blade Of The Griffin":"그리핀의 검","Magitek Bit":"비트 사출","Magitek Predator":"마도 프레데터","Magitek Vanguard D-1":"마도 뱅가드 방어형","The Airship Landing":"골드 소서 비공정 승강장","(?<! )The Griffin":"철가면 일베르드","The Magitek Installation":"마도 병기 격납고","Via Praetoria":"근위대의 길"},replaceText:{"--teleport":"--순간 이동","Assault Cannon":"맹공포","Beak Of The Griffin":"그리핀의 부리","Big Boot":"걷어차기","Claw Of The Griffin":"그리핀의 발톱",Corrosion:"용해","Diffractive Laser":"확산 레이저","Distress Beacon":"지원 요청","Dull Blade":"무딘 칼날","Dynamic Sensory Jammer":"동작 감지 교란","Flash Powder":"플래시 파우더","Gull Dive":"갈매기 강하",Launcher:"척탄",Lionshead:"사자 머리","Magitek Bit":"비트 사출","Magitek Cannon":"마도포","Magitek Claw":"마도 서슬발톱","Magitek Missile":"마도 미사일","Magitek Ray":"마도 레이저","Restraint Collar":"쇠사슬","Sanguine Blade":"핏빛 칼날"}}]},baelsars_wall_default=triggerSet;__add("03-hw/dungeon/baelsars_wall.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "746" } window 0,1
10.5 "Magitek Claw" Ability { id: "1CB2", source: "Magitek Predator" }
26.8 "Magitek Ray" Ability { id: "1CB3", source: "Magitek Predator" }
34.1 "Magitek Missile" Ability { id: "1CB4", source: "Magitek Predator" }
44.4 "Magitek Ray" Ability { id: "1CB3", source: "Magitek Predator" }
54.5 "Magitek Claw" Ability { id: "1CB2", source: "Magitek Predator" } window 5,5
68.7 "Magitek Missile" Ability { id: "1CB4", source: "Magitek Predator" }
70.8 "Magitek Missile" Ability { id: "1CB4", source: "Magitek Predator" }
73.2 "--sync--" StartsUsing { id: "1CB3", source: "Magitek Predator" } window 10,10
75.9 "Magitek Ray" Ability { id: "1CB3", source: "Magitek Predator" } jump 44.4
89.0 "Magitek Claw"
98.4 "Magitek Missile"
100.6 "Magitek Missile"
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "747" } window 1000,5
1007.1 "Magitek Cannon" Ability { id: "1CB8", source: "Armored Weapon" } window 7.1,5
1013.2 "Launcher" Ability { id: "1CBC", source: "Armored Weapon" }
1019.4 "Dynamic Sensory Jammer" Ability { id: "1CB9", source: "Armored Weapon" } duration 6
1033.7 "Diffractive Laser" Ability { id: "1CBB", source: "Armored Weapon" }
1039.9 "Distress Beacon?" Ability { id: "1CBE", source: "Armored Weapon" } window 39.9,5 jump 1100
1039.9 "Magitek Bit?" Ability { id: "1CBD", source: "Armored Weapon" } window 39.9,5 jump 1155.6
1049.1 "Launcher?"
1051.8 "Assault Cannon?"
1053.2 "Magitek Cannon?"
1054.1 "Diffractive Laser?"
1100.0 "Distress Beacon" Ability { id: "1CBE", source: "Armored Weapon" }
1109.2 "Launcher" Ability { id: "1CBC", source: "Armored Weapon" }
1113.3 "Magitek Cannon" Ability { id: "1CB8", source: "Armored Weapon" }
1120.4 "Launcher" Ability { id: "1CBC", source: "Armored Weapon" }
1125.5 "Dynamic Sensory Jammer" Ability { id: "1CB9", source: "Armored Weapon" } duration 6
1133.3 "Diffractive Laser" Ability { id: "1CBB", source: "Armored Weapon" } window 10,10
1137.4 "Magitek Cannon" Ability { id: "1CB8", source: "Armored Weapon" }
1144.4 "Launcher" Ability { id: "1CBC", source: "Armored Weapon" }
1155.6 "Magitek Bit" Ability { id: "1CBD", source: "Armored Weapon" } window 30,30
1161.5 "--sync--" Ability { id: "1CBF", source: "Magitek Bit" }
1167.5 "Assault Cannon" Ability { id: "1CC0", source: "Magitek Bit" }
1169.8 "Diffractive Laser" Ability { id: "1CBB", source: "Armored Weapon" } window 10,10
1175.9 "Launcher" Ability { id: "1CBC", source: "Armored Weapon" }
1181.0 "Dynamic Sensory Jammer" Ability { id: "1CB9", source: "Armored Weapon" } duration 6
1188.9 "Diffractive Laser" Ability { id: "1CBB", source: "Armored Weapon" }
1193.0 "Magitek Cannon" Ability { id: "1CB8", source: "Armored Weapon" }
1200.0 "Launcher" Ability { id: "1CBC", source: "Armored Weapon" }
1211.2 "Distress Beacon" Ability { id: "1CBE", source: "Armored Weapon" } window 30,30 jump 1100
1220.4 "Launcher"
1224.5 "Magitek Cannon"
1231.6 "Launcher"
1236.7 "Dynamic Sensory Jammer"
1244.5 "Diffractive Laser"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "748" } window 2000,5
2006.1 "Dull Blade" Ability { id: "1CC1", source: "The Griffin" } window 6.1,5
2012.2 "Beak Of The Griffin" Ability { id: "1CC3", source: "The Griffin" }
2019.3 "Flash Powder" Ability { id: "1CC4", source: "The Griffin" }
2021.4 "--teleport--" Ability { id: "1CC6", source: "The Griffin" }
2026.9 "Sanguine Blade" Ability { id: "1CC5", source: "The Griffin" }
2036.0 "Claw Of The Griffin" Ability { id: "1CC2", source: "The Griffin" } window 36,6
2046.2 "Gull Dive x7" duration 5.6 # Ability { id: "1CCB", source: "Blade Of The Griffin" }
2053.1 "Lionshead" Ability { id: "1CCA", source: "The Griffin" }
2060.3 "Dull Blade" Ability { id: "1CC1", source: "The Griffin" }
2066.4 "Flash Powder" Ability { id: "1CC4", source: "The Griffin" } window 30,30
2071.6 "Big Boot" Ability { id: "1CC7", source: "The Griffin" }
2077.7 "Corrosion" Ability { id: "1CCC", source: "Blade Of The Griffin" } window 30,30
2077.8 "--teleport--" Ability { id: "1CC6", source: "The Griffin" }
2083.3 "Sanguine Blade" Ability { id: "1CC5", source: "The Griffin" }
2088.5 "Dull Blade" Ability { id: "1CC1", source: "The Griffin" }
2095.6 "Restraint Collar" Ability { id: "1CC8", source: "The Griffin" } window 30,30
2104.7 "Beak Of The Griffin" Ability { id: "1CC3", source: "The Griffin" }
2108.8 "Dull Blade" Ability { id: "1CC1", source: "The Griffin" }
2111.9 "--teleport 1--" # Ability { id: "1CC6", source: "The Griffin" }
2112.7 "--teleport 2--" # Ability { id: "1CC6", source: "The Griffin" }
2118.2 "Sanguine Blade" Ability { id: "1CC5", source: "The Griffin" }
2125.3 "Beak Of The Griffin" Ability { id: "1CC3", source: "The Griffin" }
2133.4 "Claw Of The Griffin" Ability { id: "1CC2", source: "The Griffin" } window 30,30 jump 2036
2139.6 "Gull Dive"
2146.5 "Lionshead"
2153.7 "Dull Blade"
2159.8 "Flash Powder"
2164.9 "Big Boot"`);__add("03-hw/dungeon/baelsars_wall.ts",baelsars_wall_default);})();
