(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"StormsCrownExtreme",zoneId:zone_id_default.StormsCrownExtreme,timelineFile:"barbariccia-ex.txt",initData:()=>({secretBreezeCount:0,boldBoulderTargets:[],boulderBreakCount:0,hairFlayUpbraidTargets:[],blowAwayCount:0,blowAwayPuddleCount:0}),timelineTriggers:[{id:"BarbaricciaEx Knuckle Drum",regex:/Knuckle Drum/,beforeSeconds:5,suppressSeconds:15,response:Responses.bigAoe()},{id:"BarbaricciaEx Blow Away",regex:/Blow Away/,beforeSeconds:10,durationSeconds:5,suppressSeconds:15,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stack to Bait Puddles",de:"Sammeln um Flächen zu ködern",fr:"Packez-vous pour déposer les flaques",ja:"AOE誘導のために頭割り",cn:"集合诱导黄圈",ko:"장판 유도를 위해 모이기",tc:"集合誘導黃圈"}}}],triggers:[{id:"BarbaricciaEx Curling Iron Cleanup",type:"StartsUsing",netRegex:{id:"75B2",source:"Barbariccia",capture:!1},suppressSeconds:5,run:data=>{delete data.barberyMechanic,delete data.nextBarberyMechanic}},{id:"BarbaricciaEx Void Aero IV",type:"StartsUsing",netRegex:{id:"7570",source:"Barbariccia",capture:!1},response:Responses.aoe()},{id:"BarbaricciaEx Savage Barbery Donut",type:"StartsUsing",netRegex:{id:"7574",source:"Barbariccia",capture:!1},response:Responses.getIn()},{id:"BarbaricciaEx Savage Barbery Line",type:"StartsUsing",netRegex:{id:"757A",source:"Barbariccia",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Out and Away",de:"Raus und Weg",fr:"Extérieur et derrière",ja:"外へ",cn:"外侧远离",ko:"밖으로",tc:"外側遠離"}}},{id:"BarbaricciaEx Hair Raid Donut",type:"StartsUsing",netRegex:{id:"757E",source:"Barbariccia",capture:!1},durationSeconds:data=>data.nextBarberyMechanic===void 0?void 0:5,alertText:(data,_matches,output)=>data.nextBarberyMechanic==="stack"?output.inAndHealerGroups():data.nextBarberyMechanic==="spread"?output.inThenSpread():output.in(),outputStrings:{in:outputs_default.in,inThenSpread:{en:"In => Spread",de:"Rein => Verteilen",fr:"Intérieur -> Écartez-vous",ja:"中 => 散会",cn:"靠近 => 分散",ko:"안으로 => 산개",tc:"靠近 => 分散"},inAndHealerGroups:{en:"In => Healer Groups",de:"Rein => Heiler Gruppen",fr:"Intérieur -> Groupes sur les heals",ja:"中 => ヒーラと4:4頭割り",cn:"靠近 => 治疗分组分摊",ko:"안으로 => 힐러 그룹 쉐어",tc:"靠近 => 治療分組分攤"}}},{id:"BarbaricciaEx Hair Raid Donut Move",type:"Ability",netRegex:{id:"757F",source:"Barbariccia",capture:!1},condition:data=>data.barberyMechanic==="spread",suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Spread Out",de:"Außen Verteilen",fr:"Écartez-vous",ja:"散会",cn:"分散",ko:"산개",tc:"分散"}}},{id:"BarbaricciaEx Hair Raid Wall",type:"StartsUsing",netRegex:{id:"757C",source:"Barbariccia",capture:!1},durationSeconds:data=>data.nextBarberyMechanic===void 0?void 0:5,alertText:(data,_matches,output)=>data.nextBarberyMechanic==="stack"?output.wallAndHealerGroups():data.nextBarberyMechanic==="spread"?output.wallThenSpread():output.wall(),outputStrings:{wall:{en:"Wall",de:"Wand",fr:"Mur",ja:"壁へ",cn:"去场边",ko:"벽으로",tc:"去場邊"},wallAndHealerGroups:{en:"Wall + Healer Groups",de:"Wand + Heiler Gruppen",fr:"Mur + Groupes sur les heals",ja:"壁へ + ヒーラと4:4頭割り",cn:"去场边 + 治疗分组分摊",ko:"벽으로 + 힐러 그룹 쉐어",tc:"去場邊 + 治療分組分攤"},wallThenSpread:{en:"Wall => Spread",de:"Wand => Verteilen",fr:"Mur -> Écartez-vous",ja:"壁へ => 散会",cn:"去场边 => 分散",ko:"벽으로 => 산개",tc:"去場邊 => 分散"}}},{id:"BarbaricciaEx Hair Raid Wall Move",type:"Ability",netRegex:{id:"757D",source:"Barbariccia",capture:!1},condition:data=>data.barberyMechanic==="spread",suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Spread Out",de:"Außen Verteilen",fr:"Écartez-vous",ja:"散会",cn:"分散",ko:"산개",tc:"分散"}}},{id:"BarbaricciaEx Hair Spray",type:"StartsUsing",netRegex:{id:"75A6",source:"Barbariccia",capture:!1},suppressSeconds:1,infoText:(data,_matches,output)=>{if(data.barberyMechanic="spread",data.nextBarberyMechanic??(data.nextBarberyMechanic="stack"),data.nextBarberyMechanic==="spread"){delete data.nextBarberyMechanic;return}return output.spread()},outputStrings:{spread:outputs_default.spread}},{id:"BarbaricciaEx Deadly Twist",type:"StartsUsing",netRegex:{id:"75A7",source:"Barbariccia",capture:!1},suppressSeconds:2,infoText:(data,_matches,output)=>{if(data.barberyMechanic="stack",data.nextBarberyMechanic??(data.nextBarberyMechanic="spread"),data.nextBarberyMechanic==="stack"){delete data.nextBarberyMechanic;return}return output.groups()},outputStrings:{groups:outputs_default.healerGroups}},{id:"BarbaricciaEx Void Aero III",type:"StartsUsing",netRegex:{id:"7571",source:"Barbariccia"},response:Responses.tankBusterSwap()},{id:"BarbaricciaEx Secret Breeze 1",type:"Ability",netRegex:{id:"7413",source:"Barbariccia",capture:!1},suppressSeconds:1,alertText:(_data,_matches,output)=>output.protean(),outputStrings:{protean:{en:"Protean Spread",de:"in Himmelsrichtungen verteilen",fr:"Positions écartées",ja:"散会",cn:"八方分散",ko:"8방향 산개",tc:"八方分散"}}},{id:"BarbaricciaEx Secret Breeze Others",type:"StartsUsing",netRegex:{id:"7580",source:"Barbariccia",capture:!1},preRun:data=>data.secretBreezeCount++,durationSeconds:3,alertText:(data,_matches,output)=>{if(data.secretBreezeCount!==1)return output.protean()},outputStrings:{protean:{en:"Protean",de:"Himmelsrichtungen",fr:"Positions",ja:"散開",cn:"八方分散",ko:"8방향 산개",tc:"八方分散"}}},{id:"BarbaricciaEx Boulder Break",type:"StartsUsing",netRegex:{id:"7383",source:"Barbariccia"},response:Responses.sharedTankBuster()},{id:"BarbaricciaEx Brittle Boulder 1",type:"Ability",netRegex:{id:"7383",source:"Barbariccia",capture:!1},durationSeconds:8,suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Middle => Out + Spread",de:"In der Mitte Ködern => Raus (verteilen)",fr:"Posez au centre -> Écartez-vous à l'extérieur",ja:"真ん中で誘導 => 散開",cn:"中间诱导 => 远离 + 分散",ko:"중앙에 장판 유도 => 밖으로 산개",tc:"中間誘導 => 遠離 + 分散"}}},{id:"BarbaricciaEx Boulder",type:"HeadMarker",netRegex:{id:"0173",capture:!1},suppressSeconds:2,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Out + Spread",de:"Raus + Verteilen",fr:"Extérieur + Écartez-vous",ja:"外へ + 散会",cn:"远离 + 分散",ko:"밖으로 + 산개",tc:"遠離 + 分散"}}},{id:"BarbaricciaEx Brutal Rush",type:"Tether",netRegex:{id:"0011"},condition:(data,matches)=>matches.source===data.me,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Brutal Rush tether on You",de:"Grausame Hatz Verbindung auf DIR",fr:"Lien de Ruée brutale sur VOUS",ja:"自分に突進",cn:"冲拳点名",ko:"나에게 선 연결",tc:"衝拳點名"}}},{id:"BarbaricciaEx Brutal Rush Move",type:"Ability",netRegex:{id:["7583","7584"],source:"Barbariccia"},condition:(data,matches)=>data.blowAwayPuddleCount!==0&&data.blowAwayPuddleCount!==4?!1:matches.target===data.me,response:Responses.moveAway()},{id:"BarbaricciaEx Hair Flay",type:"StartsUsing",netRegex:{id:"7413",source:"Barbariccia"},alertText:(data,matches,output)=>{if(data.hairFlayUpbraidTargets.push(matches.target),data.me===matches.target)return output.spread()},outputStrings:{spread:outputs_default.spread}},{id:"BarbaricciaEx Upbraid",type:"StartsUsing",netRegex:{id:"75A8",source:"Barbariccia"},alertText:(data,matches,output)=>{if(data.hairFlayUpbraidTargets.push(matches.target),data.me===matches.target)return output.partnerStack()},outputStrings:{partnerStack:{en:"Partner Stack",de:"Mit Partner sammeln",fr:"Package partenaire",ja:"ペア",cn:"2 人分摊",ko:"2인 쉐어",tc:"2 人分攤"}}},{id:"BarbaricciaEx Upbraid Untargeted",type:"StartsUsing",netRegex:{id:"75A8",source:"Barbariccia",capture:!1},delaySeconds:.5,suppressSeconds:2,alertText:(data,_matches,output)=>{if(!data.hairFlayUpbraidTargets.includes(data.me))return output.partnerStack()},run:data=>data.hairFlayUpbraidTargets=[],outputStrings:{partnerStack:{en:"Partner Stack (unmarked)",de:"Mit Partner sammeln (nicht markiert)",fr:"Package partenaire (sans marque)",ja:"ペア (マーカーなし)",cn:"2 人分摊 (无点名)",ko:"2인 쉐어 (징 없음)",tc:"2 人分攤 (無點名)"}}},{id:"BarbaricciaEx Bold Boulder",type:"StartsUsing",netRegex:{id:"759B",source:"Barbariccia"},infoText:(data,matches,output)=>{if(data.boldBoulderTargets.push(matches.target),data.me===matches.target)return output.flareOnYou()},outputStrings:{flareOnYou:{en:"Flare on YOU",de:"Flare auf DIR",fr:"Brasier sur VOUS",ja:"自分にフレア",cn:"核爆点名",ko:"플레어 대상자",tc:"核爆點名"}}},{id:"BarbaricciaEx Trample",type:"StartsUsing",netRegex:{id:"759B",source:"Barbariccia",capture:!1},delaySeconds:.5,suppressSeconds:1,infoText:(data,_matches,output)=>{if(!data.boldBoulderTargets.includes(data.me))return output.stackMarker()},run:data=>data.boldBoulderTargets=[],outputStrings:{stackMarker:outputs_default.stackMarker}},{id:"BarbaricciaEx Blow Away Reset",type:"Ability",netRegex:{id:"7595",source:"Barbariccia",capture:!1},run:data=>{data.blowAwayCount++,data.blowAwayPuddleCount=0}},{id:"BarbaricciaEx Blow Away Puddle Count",type:"StartsUsing",netRegex:{id:"7596",source:"Barbariccia",capture:!1},preRun:data=>data.blowAwayPuddleCount++,suppressSeconds:1,alertText:(data,_matches,output)=>{if(data.blowAwayCount===2&&data.blowAwayPuddleCount===4)return output.stackMiddle()},infoText:(data,_matches,output)=>output[`num${data.blowAwayPuddleCount}`](),outputStrings:{num1:outputs_default.num1,num2:outputs_default.num2,num3:outputs_default.num3,num4:outputs_default.num4,stackMiddle:{en:"Bait Middle",de:"Mitte ködern",fr:"Attirez au milieu",ja:"真ん中で誘導",cn:"中间诱导",ko:"중앙에 유도하기",tc:"中間誘導"}}},{id:"BarbaricciaEx Impact",type:"StartsUsing",netRegex:{id:"75A0",source:"Barbariccia"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,response:Responses.knockback()},{id:"BarbaricciaEx Playstation Hair Chains",type:"HeadMarker",netRegex:{},condition:conditions_default.targetIsYou(),alertText:(_data,matches,output)=>{switch(matches.id){case"016F":return output.circle();case"0170":return output.triangle();case"0171":return output.square();case"0172":return output.cross()}},outputStrings:{circle:{en:"Red Circle",de:"Roter Kreis",fr:"Cercle rouge",ja:"赤まる",cn:"红圆圈",ko:"빨강 동그라미",tc:"紅圓圈"},triangle:{en:"Green Triangle",de:"Grünes Dreieck",fr:"Triangle vert",ja:"緑さんかく",cn:"绿三角",ko:"초록 삼각",tc:"綠三角"},square:{en:"Purple Square",de:"Lilanes Viereck",fr:"Carré violet",ja:"紫しかく",cn:"紫方块",ko:"보라 사각",tc:"紫方塊"},cross:{en:"Blue X",de:"Blaues X",fr:"Croix bleue",ja:"青バツ",cn:"蓝 X",ko:"파랑 X",tc:"藍 X"}}}],timelineReplace:[{locale:"de",replaceSync:{Barbariccia:"Barbarizia","Stiff Breeze":"Föhn"},replaceText:{ground:"Boden",line:"Linie",donut:"Donut",protean:"Himmelsrichtungen","Blow Away":"Hauerwelle","Blustery Ruler":"Tosende Herrin","Bold Boulder":"Feister Fels","(?<!(Brittle|Bold) )Boulder(?! Break)":"Fels","Boulder Break":"Felsbruch","Brittle Boulder":"Feiner Fels","Brush with Death":"Haaresbreite","Brutal Gust":"Grausame Bö","Brutal Rush":"Grausame Hatz",Catabasis:"Katabasis","Curling Iron":"In Schale","Deadly Twist":"Flechtfolter","Dry Blows":"Haue",Entanglement:"Fesselnde Strähnen",Fetters:"Fesselung","Hair Raid":"Haarstreich","Hair Spray":"Wildwuchs",Impact:"Impakt","Iron Out":"Coiffure","Knuckle Drum":"Kahlhieb",Maelstrom:"Charybdis","Raging Storm":"Tobender Sturm","Savage Barbery":"Brutale Barbierei","Secret Breeze":"Heimlicher Hauch","(?<!(Teasing |En))Tangle":"Strähne","Teasing Tangles":"Sinistre Strähnen","Tornado Chain":"Kettenorkan",Tousle:"Föhn",Trample:"Trampeln",Upbraid:"Sturmfrisur","Void Aero III":"Nichts-Windga","Void Aero IV":"Nichts-Windka",Voidstrom:"Nichtssturm","Winding Gale":"Windende Winde"}},{locale:"fr",replaceSync:{Barbariccia:"Barbariccia","Stiff Breeze":"rafale de vent"},replaceText:{ground:"Sol",line:"Ligne",donut:"Donut",protean:"Positions","Blow Away":"Coups convulsifs","Blustery Ruler":"Despote venteux","Bold Boulder":"Grand conglomérat","(?<!(Brittle|Bold) )Boulder(?! Break)":"Conglomérat","Boulder Break":"Conglomérat pesant","Brittle Boulder":"Petit conglomérat","Brush with Death":"Brossage mortel","Brutal Gust":"Rafale brutale","Brutal Rush":"Ruée brutale",Catabasis:"Catabase","Curling Iron":"Boucle de fer","Deadly Twist":"Nœud fatal","Dry Blows":"Coups secs",Entanglement:"Enchevêtrement",Fetters:"Attache","Hair Raid":"Raid capillaire","Hair Spray":"Tresse laquée",Impact:"Impact","Iron Out":"Repassage capillaire","Knuckle Drum":"Batterie de poings",Maelstrom:"Charybde","Raging Storm":"Tempête enragée","Savage Barbery":"Barbarie sauvage","Secret Breeze":"Brise secrète","(?<!(Teasing |En))Tangle":"Emmêlement","Teasing Tangles":"Emmêlement railleur","Tornado Chain":"Chaîne de tornades",Tousle:"Ébourrifage",Trample:"Martèlement",Upbraid:"Natte sermonneuse","Void Aero III":"Méga Vent du néant","Void Aero IV":"Giga Vent du néant",Voidstrom:"Tempête du néant","Winding Gale":"Vent sinueux"}},{locale:"ja",replaceSync:{Barbariccia:"バルバリシア","Stiff Breeze":"荒風"},replaceText:{"Blow Away":"拳震動地","Blustery Ruler":"ブロウルーラー","Bold Boulder":"大岩礫","(?<!(Brittle|Bold) )Boulder(?! Break)":"岩礫","Boulder Break":"重岩礫","Brittle Boulder":"小岩礫","Brush with Death":"呪髪操作","Brutal Gust":"ブルータルガスト","Brutal Rush":"ブルータルラッシュ",Catabasis:"カタバシス","Curling Iron":"呪髪装衣","Deadly Twist":"呪髪穿","Dry Blows":"拳震",Entanglement:"呪髪呪縛",Fetters:"拘束","Hair Raid":"ヘアレイド","Hair Spray":"呪髪針",Impact:"衝撃","Iron Out":"髪衣還元","Knuckle Drum":"ナックルビート",Maelstrom:"ミールストーム","Raging Storm":"レイジングストーム","Savage Barbery":"サベッジバルバリー","Secret Breeze":"シークレットブリーズ","(?<!(Teasing |En))Tangle":"呪髪","Teasing Tangles":"呪髪拘束","Tornado Chain":"チェイントルネード",Tousle:"荒風",Trample:"踏みつけ",Upbraid:"呪髪嵐","Void Aero III":"ヴォイド・エアロガ","Void Aero IV":"ヴォイド・エアロジャ",Voidstrom:"ヴォイドストーム","Winding Gale":"ウィンディングゲイル"}},{locale:"cn",replaceSync:{Barbariccia:"巴尔巴莉希娅","Stiff Breeze":"荒风"},replaceText:{ground:"地面",line:"直线",donut:"月环",protean:"八方","Blow Away":"重拳激震","Blustery Ruler":"天风主宰","Bold Boulder":"巨岩砾","(?<!(Brittle|Bold) )Boulder(?! Break)":"岩砾","Boulder Break":"砾岩碎","Brittle Boulder":"小岩砾","Brush with Death":"咒发操控","Brutal Gust":"残暴突风","Brutal Rush":"残暴冲锋",Catabasis:"落狱煞","Curling Iron":"咒发武装","Deadly Twist":"咒发刺","Dry Blows":"拳震",Entanglement:"咒发束缚",Fetters:"拘束","Hair Raid":"咒发突袭","Hair Spray":"咒发针",Impact:"冲击","Iron Out":"咒发卸甲","Knuckle Drum":"怒拳连震",Maelstrom:"大漩涡","Raging Storm":"愤怒风暴","Savage Barbery":"野蛮剃","Secret Breeze":"隐秘之风","(?<!(Teasing |En))Tangle":"咒发","Teasing Tangles":"咒发拘束","Tornado Chain":"龙卷连风",Tousle:"荒风",Trample:"踩踏",Upbraid:"咒发突","Void Aero III":"虚空暴风","Void Aero IV":"虚空飙风",Voidstrom:"虚无风暴","Winding Gale":"追命狂风"}},{locale:"tc",replaceSync:{Barbariccia:"巴爾巴莉希亞","Stiff Breeze":"荒風"},replaceText:{ground:"地面",line:"直線",donut:"月環",protean:"八方","Blow Away":"重拳激震","Blustery Ruler":"天風主宰","Bold Boulder":"巨岩礫","(?<!(Brittle|Bold) )Boulder(?! Break)":"岩礫","Boulder Break":"礫岩碎","Brittle Boulder":"小岩礫","Brush with Death":"咒髮操控","Brutal Gust":"殘暴突風","Brutal Rush":"殘暴衝鋒",Catabasis:"落獄煞","Curling Iron":"咒髮武裝","Deadly Twist":"咒髮刺","Dry Blows":"拳震",Entanglement:"咒髮束縛",Fetters:"拘束","Hair Raid":"咒髮突襲","Hair Spray":"咒髮針",Impact:"衝擊","Iron Out":"咒髮卸甲","Knuckle Drum":"怒拳連震",Maelstrom:"大漩渦","Raging Storm":"憤怒風暴","Savage Barbery":"野蠻剃","Secret Breeze":"隱秘之風","(?<!(Teasing |En))Tangle":"咒髮","Teasing Tangles":"咒髮拘束","Tornado Chain":"龍捲連風",Tousle:"荒風",Trample:"踩踏",Upbraid:"咒髮突","Void Aero III":"虛空大勁風","Void Aero IV":"虛空超勁風",Voidstrom:"虛無風暴","Winding Gale":"追命狂風"}},{locale:"ko",replaceSync:{Barbariccia:"바르바리차","Stiff Breeze":"바람타래"},replaceText:{ground:"바닥",line:"직선",donut:"도넛",protean:"8방","Blow Away":"융기격","Blustery Ruler":"바람의 지배자","Bold Boulder":"큰 바윗덩이","(?<!(Brittle|Bold) )Boulder(?! Break)":"바윗덩이","Boulder Break":"무거운 바윗덩이","Brittle Boulder":"작은 바윗덩이","Brush with Death":"머리털 조작","Brutal Gust":"사나운 돌풍","Brutal Rush":"사나운 돌격",Catabasis:"카타바시스","Curling Iron":"머리털 갑옷","Deadly Twist":"머리털 송곳","Dry Blows":"지진격",Entanglement:"머리카락 포박",Fetters:"구속","Hair Raid":"머리칼 급습","Hair Spray":"머리털 바늘",Impact:"충격","Iron Out":"머리털 복원","Knuckle Drum":"주먹 연타",Maelstrom:"흑와 투기장","Raging Storm":"성난 폭풍","Savage Barbery":"난폭한 이발","Secret Breeze":"은밀한 바람","(?<!(Teasing |En))Tangle":"요술 머리털","Teasing Tangles":"머리털 구속","Tornado Chain":"연속 회오리",Tousle:"바람타래",Trample:"짓밟기",Upbraid:"머리털 용오름","Void Aero III":"보이드 에어로가","Void Aero IV":"보이드 에어로쟈",Voidstrom:"보이드의 폭풍","Winding Gale":"휘도는 큰바람"}}]},barbariccia_ex_default=triggerSet;__add("06-ew/trial/barbariccia-ex.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Brush with Death"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
10.1 "--sync--" StartsUsing { id: "7570", source: "Barbariccia" } window 11,10
15.1 "Void Aero IV" Ability { id: "7570", source: "Barbariccia" }
22.3 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
25.7 "--sync--" StartsUsing { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" } window 10,10
31.7 "--sync--" Ability { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" }
32.7 "Savage Barbery (line/donut)" Ability { id: ["7574", "757A"], source: "Barbariccia" }
34.8 "Savage Barbery (out)" Ability { id: ["7575", "757B"], source: "Barbariccia" }
35.8 "Brush with Death" Ability { id: "75A4", source: "Barbariccia" }
44.9 "--sync--" Ability { id: ["757C", "757E"], source: "Barbariccia" }
46.9 "Hair Raid" Ability { id: ["757D", "757F"], source: "Barbariccia" }
49.1 "Hair Spray/Deadly Twist" Ability { id: ["75A6", "75A7"], source: "Barbariccia" }
51.0 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
54.4 "--sync--" StartsUsing { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" } window 10,10
60.4 "--sync--" Ability { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" }
61.4 "Savage Barbery (donut/line)" Ability { id: ["757A", "7574"], source: "Barbariccia" }
63.5 "Savage Barbery (out)" Ability { id: ["757B", "7575"], source: "Barbariccia" }
64.5 "Brush with Death" Ability { id: "75A4", source: "Barbariccia" }
73.6 "--sync--" Ability { id: ["757E", "757C"], source: "Barbariccia" }
75.6 "Hair Raid" Ability { id: ["757F", "757D"], source: "Barbariccia" }
77.9 "Deadly Twist/Hair Spray" Ability { id: ["75A7", "75A6"], source: "Barbariccia" }
85.8 "Void Aero IV" Ability { id: "7570", source: "Barbariccia" }
92.9 "Void Aero III" Ability { id: "7571", source: "Barbariccia" }
100.1 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
107.2 "Teasing Tangles" Ability { id: "75A9", source: "Barbariccia" }
108.0 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
109.5 "--sync--" Ability { id: "75AC", source: "Barbariccia" }
110.3 "Brush with Death" Ability { id: "75A3", source: "Barbariccia" }
119.1 "Upbraid" Ability { id: "75A8", source: "Barbariccia" }
119.6 "Secret Breeze (ground)" #Ability { id: "7415", source: "Barbariccia" }
121.6 "Secret Breeze (protean)" #Ability { id: "7581", source: "Barbariccia" }
130.7 "Void Aero IV" Ability { id: "7570", source: "Barbariccia" }
137.9 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
146.3 "--sync--" Ability { id: "75B2", source: "Barbariccia" }
152.0 "Voidstrom" duration 2 #Ability { id: "7577", source: "Barbariccia" }
154.5 "Curling Iron" Ability { id: "75B3", source: "Barbariccia" }
156.9 "--sync--" Ability { id: "75B4", source: "Barbariccia" }
160.6 "--untargetable--"
163.7 "--sync--" Ability { id: "7488", source: "Barbariccia" }
171.7 "Catabasis" Ability { id: "7576", source: "Barbariccia" }
171.8 "--targetable--"
175.9 "Brutal Rush 1" #Ability { id: "7583", source: "Barbariccia" }
177.7 "Brutal Rush 2" #Ability { id: "7583", source: "Barbariccia" }
179.4 "Brutal Rush 3" #Ability { id: "7583", source: "Barbariccia" }
181.2 "Brutal Rush 4" Ability { id: "7584", source: "Barbariccia" }
190.1 "Winding Gale" Ability { id: "7486", source: "Barbariccia" }
190.9 "Boulder Break" Ability { id: "7383", source: "Barbariccia" }
192.7 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
203.8 "Brittle Boulder" Ability { id: "759E", source: "Barbariccia" }
204.6 "Winding Gale" Ability { id: "7486", source: "Barbariccia" }
204.8 "Boulder" Ability { id: "759D", source: "Barbariccia" }
208.4 "Tornado Chain (out)" Ability { id: "758C", source: "Barbariccia" }
210.9 "Tornado Chain (in)" Ability { id: "758D", source: "Barbariccia" }
212.0 "Upbraid" Ability { id: "75A8", source: "Barbariccia" }
214.9 "Brutal Rush 1" #Ability { id: "7583", source: "Barbariccia" }
216.5 "Brutal Rush 2" #Ability { id: "7583", source: "Barbariccia" }
218.3 "Brutal Rush 3" #Ability { id: "7583", source: "Barbariccia" }
219.9 "Brutal Rush 4" Ability { id: "7584", source: "Barbariccia" }
222.9 "--sync--" Ability { id: "7597", source: "Barbariccia" }
225.2 "Knuckle Drum" duration 7.5 #Ability { id: "7598", source: "Barbariccia" }
232.7 "--sync--" Ability { id: "7599", source: "Barbariccia" }
234.8 "Blow Away" Ability { id: "7595", source: "Barbariccia" }
238.5 "Brutal Rush 1" #Ability { id: "7583", source: "Barbariccia" }
240.1 "Brutal Rush 2" #Ability { id: "7583", source: "Barbariccia" }
241.7 "Brutal Rush 3" #Ability { id: "7583", source: "Barbariccia" }
243.3 "Brutal Rush 4" Ability { id: "7584", source: "Barbariccia" }
244.9 "--sync--" Ability { id: "759A", source: "Barbariccia" }
250.1 "Impact" Ability { id: "759F", source: "Barbariccia" }
252.9 "Bold Boulder" Ability { id: "759B", source: "Barbariccia" }
253.3 "Trample" Ability { id: "75A2", source: "Barbariccia" }
259.1 "Brutal Rush 1" #Ability { id: "7583", source: "Barbariccia" }
260.7 "Brutal Rush 2" #Ability { id: "7583", source: "Barbariccia" }
262.3 "Brutal Rush 3" #Ability { id: "7583", source: "Barbariccia" }
264.0 "Brutal Rush 4" Ability { id: "7584", source: "Barbariccia" }
266.7 "Teasing Tangles" Ability { id: "75AA", source: "Barbariccia" }
267.5 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
269.0 "--sync--" Ability { id: "75AC", source: "Barbariccia" }
270.8 "Blustery Ruler" Ability { id: "7591", source: "Barbariccia" }
278.0 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
279.1 "Dry Blows" duration 8.2 #Ability { id: "7594", source: "Barbariccia" }
285.7 "Tornado Chain (out)" Ability { id: "758C", source: "Barbariccia" }
288.1 "Tornado Chain (in)" Ability { id: "758D", source: "Barbariccia" }
290.0 "Upbraid" Ability { id: "75A8", source: "Barbariccia" }
291.0 "--sync--" Ability { id: "7597", source: "Barbariccia" }
293.3 "Knuckle Drum" duration 7.5 #Ability { id: "7598", source: "Barbariccia" }
300.8 "--sync--" Ability { id: "7599", source: "Barbariccia" }
304.2 "--sync--" Ability { id: "75B5", source: "Barbariccia" }
309.4 "Voidstrom" duration 2 #Ability { id: "7577", source: "Barbariccia" }
312.4 "Iron Out" Ability { id: "7455", source: "Barbariccia" }
318.5 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
325.6 "Entanglement" Ability { id: "75AD", source: "Barbariccia" }
326.4 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
327.9 "--sync--" Ability { id: "75AF", source: "Barbariccia" }
335.1 "--sync--" Ability { id: "7580", source: "Barbariccia" }
336.1 "Secret Breeze (ground)" #Ability { id: "7415", source: "Barbariccia" }
338.2 "Secret Breeze (protean)" #Ability { id: "7581", source: "Barbariccia" }
341.4 "--sync--" StartsUsing { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" } window 10,10
347.4 "--sync--" Ability { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" }
348.4 "Savage Barbery (line/donut)" Ability { id: ["7574", "757A"], source: "Barbariccia" }
350.5 "Savage Barbery (out)" Ability { id: ["7575", "757B"], source: "Barbariccia" }
351.5 "Brush with Death" Ability { id: "75A4", source: "Barbariccia" }
360.6 "--sync--" Ability { id: ["757C", "757E"], source: "Barbariccia" }
362.6 "Hair Raid" Ability { id: ["757D", "757F"], source: "Barbariccia" }
364.9 "Deadly Twist/Hair Spray" Ability { id: ["75A7", "75A6"], source: "Barbariccia" }
373.8 "Void Aero IV" Ability { id: "7570", source: "Barbariccia" }
380.9 "Void Aero III" Ability { id: "7571", source: "Barbariccia" }
388.1 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
395.2 "Entanglement" Ability { id: "75AD", source: "Barbariccia" }
396.0 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
397.5 "--sync--" Ability { id: "75AF", source: "Barbariccia" }
400.4 "Brush with Death" Ability { id: "75A3", source: "Barbariccia" }
409.2 "Upbraid" Ability { id: "75A8", source: "Barbariccia" }
410.7 "--sync--" StartsUsing { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" } window 10,10
416.7 "--sync--" Ability { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" }
417.7 "Savage Barbery (donut/line)" Ability { id: ["757A", "7574"], source: "Barbariccia" }
419.8 "Savage Barbery (out)" Ability { id: ["757B", "7575"], source: "Barbariccia" }
426.8 "--sync--" Ability { id: ["757C", "757E"], source: "Barbariccia" }
428.8 "Hair Raid" Ability { id: ["757D", "757F"], source: "Barbariccia" }
430.7 "Hair Spray/Deadly Twist" Ability { id: ["75A6", "75A7"], source: "Barbariccia" }
439.9 "Void Aero IV" Ability { id: "7570", source: "Barbariccia" }
447.1 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
455.4 "--sync--" Ability { id: "75B2", source: "Barbariccia" }
460.7 "Voidstrom" duration 2 #Ability { id: "7577", source: "Barbariccia" }
463.7 "Curling Iron" Ability { id: "75B3", source: "Barbariccia" }
468.8 "Brutal Rush 1" #Ability { id: "7583", source: "Barbariccia" }
470.6 "Brutal Rush 2" #Ability { id: "7583", source: "Barbariccia" }
472.3 "Brutal Rush 3" #Ability { id: "7583", source: "Barbariccia" }
474.1 "Brutal Rush 4" Ability { id: "7584", source: "Barbariccia" }
477.1 "--sync--" Ability { id: "7597", source: "Barbariccia" }
479.4 "Knuckle Drum" duration 7.5 #Ability { id: "7598", source: "Barbariccia" }
486.9 "--sync--" Ability { id: "7599", source: "Barbariccia" }
489.0 "Blow Away" Ability { id: "7595", source: "Barbariccia" }
500.5 "Brutal Rush 1" #Ability { id: "7583", source: "Barbariccia" }
502.1 "Brutal Rush 2" #Ability { id: "7583", source: "Barbariccia" }
503.1 "Brittle Boulder" Ability { id: "759E", source: "Barbariccia" }
503.7 "Brutal Rush 3" #Ability { id: "7583", source: "Barbariccia" }
504.1 "Boulder" Ability { id: "759D", source: "Barbariccia" }
505.4 "Brutal Rush 4" Ability { id: "7584", source: "Barbariccia" }
509.2 "Brush with Death" Ability { id: "75A5", source: "Barbariccia" }
513.1 "Tornado Chain (out)" Ability { id: "758C", source: "Barbariccia" }
515.6 "Tornado Chain (in)" Ability { id: "758D", source: "Barbariccia" }
518.5 "Impact" Ability { id: "759F", source: "Barbariccia" }
521.0 "Hair Spray" Ability { id: "75A6", source: "Barbariccia" }
522.8 "Brutal Rush 1" #Ability { id: "7583", source: "Barbariccia" }
524.4 "Brutal Rush 2" #Ability { id: "7583", source: "Barbariccia" }
526.2 "Brutal Rush 3" #Ability { id: "7583", source: "Barbariccia" }
527.9 "Brutal Rush 4" Ability { id: "7584", source: "Barbariccia" }
530.6 "Blustery Ruler" Ability { id: "7591", source: "Barbariccia" }
538.9 "Dry Blows" duration 8.2 #Ability { id: "7594", source: "Barbariccia" }
543.6 "Tornado Chain (out)" Ability { id: "758C", source: "Barbariccia" }
546.2 "Tornado Chain (in)" Ability { id: "758D", source: "Barbariccia" }
548.8 "Boulder Break" Ability { id: "7383", source: "Barbariccia" }
554.2 "Winding Gale" Ability { id: "7486", source: "Barbariccia" }
561.9 "Tornado Chain (out)" Ability { id: "758C", source: "Barbariccia" }
564.4 "Tornado Chain (in)" Ability { id: "758D", source: "Barbariccia" }
569.2 "Winding Gale" Ability { id: "7486", source: "Barbariccia" }
572.0 "Trample" Ability { id: "75A2", source: "Barbariccia" }
572.9 "Bold Boulder" Ability { id: "759B", source: "Barbariccia" }
576.9 "--sync--" Ability { id: "7597", source: "Barbariccia" }
579.2 "Knuckle Drum" duration 7.5 #Ability { id: "7598", source: "Barbariccia" }
586.7 "--sync--" Ability { id: "7599", source: "Barbariccia" }
589.0 "--sync--" Ability { id: "75B5", source: "Barbariccia" }
594.2 "Voidstrom" duration 2 #Ability { id: "7577", source: "Barbariccia" }
597.2 "Iron Out" Ability { id: "7455", source: "Barbariccia" }
603.3 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
610.4 "Entanglement" Ability { id: "75AD", source: "Barbariccia" }
611.2 "Fetters" Ability { id: "75B0", source: "Barbariccia" }
612.7 "--sync--" Ability { id: "75AF", source: "Barbariccia" }
619.9 "--sync--" Ability { id: "7580", source: "Barbariccia" }
620.9 "Secret Breeze (ground)" #Ability { id: "7415", source: "Barbariccia" }
622.9 "Secret Breeze (protean)" #Ability { id: "7581", source: "Barbariccia" }
626.2 "--sync--" StartsUsing { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" } window 10,10
632.2 "--sync--" Ability { id: ["7573", "7464", "7465", "7466", "7489", "748B"], source: "Barbariccia" }
633.2 "Savage Barbery (line/donut)" Ability { id: ["7574", "757A"], source: "Barbariccia" }
635.3 "Savage Barbery (out)" Ability { id: ["7575", "757B"], source: "Barbariccia" }
636.3 "Brush with Death" Ability { id: "75A4", source: "Barbariccia" }
645.4 "--sync--" Ability { id: ["757C", "757E"], source: "Barbariccia" }
647.4 "Hair Raid" Ability { id: ["757D", "757F"], source: "Barbariccia" }
649.7 "Hair Spray/Deadly Twist" Ability { id: ["75A6", "75A7"], source: "Barbariccia" }
658.6 "Void Aero IV" Ability { id: "7570", source: "Barbariccia" }
660.7 "Raging Storm" Ability { id: "7572", source: "Barbariccia" }
664.0 "--sync--" StartsUsing { id: "75BE", source: "Barbariccia" } window 700,10
673.0 "Maelstrom (enrage)" Ability { id: "75BE", source: "Barbariccia" }`);__add("06-ew/trial/barbariccia-ex.ts",barbariccia_ex_default);})();
