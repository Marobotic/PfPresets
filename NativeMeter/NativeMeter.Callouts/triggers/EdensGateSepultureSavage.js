(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"EdensGateSepultureSavage",zoneId:zone_id_default.EdensGateSepultureSavage,timelineFile:"e4s.txt",initData:()=>({plateFracture:[],gaolPlayers:[],gaolPlayerCount:0}),timelineTriggers:[{id:"E4S Earthen Anguish",regex:/Earthen Anguish/,beforeSeconds:3,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.tankBusters}}],triggers:[{id:"E4S Earthen Gauntlets",type:"Ability",netRegex:{id:"40E6",source:"Titan",capture:!1},run:data=>{data.phase="landslide",delete data.printedBury}},{id:"E4S Earthen Armor",type:"Ability",netRegex:{id:["40E7","40E9"],source:"Titan",capture:!1},run:data=>{data.phase="armor",delete data.printedBury}},{id:"E4S Stonecrusher",type:"StartsUsing",netRegex:{id:"4116",source:"Titan"},response:Responses.tankBuster("info")},{id:"E4S Pulse of the Land",type:"HeadMarker",netRegex:{id:"00B9"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Yellow Spread",de:"Gelb Verteilen",fr:"Dispersion des jaunes",cn:"黄标分散",ko:"노란색 산개",tc:"黃標分散"}}},{id:"E4S Evil Earth",type:"StartsUsing",netRegex:{id:"410C",source:"Titan",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look for Evil Earth Marker",de:"Schau nach den Grimm der Erde Marker",fr:"Repérez une marque de Terre maléfique",ja:"範囲見て",cn:"确认扩散标记位置",ko:"사악한 대지 패턴 확인",tc:"確認擴散標記位置"}}},{id:"E4S Force of the Land",type:"HeadMarker",netRegex:{id:"00BA"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Orange Stack",de:"Orange Sammeln",fr:"Package des oranges",cn:"橙标分摊",ko:"주황색 쉐어",tc:"橙標分攤"}}},{id:"E4S Voice of the Land",type:"StartsUsing",netRegex:{id:"4114",source:"Titan",capture:!1},response:Responses.aoe()},{id:"E4S Geocrush",type:"StartsUsing",netRegex:{id:"4113",source:"Titan",capture:!1},response:Responses.knockback()},{id:"E4S Massive Landslide - Front",type:"Ability",netRegex:{id:"40E6",source:"Titan",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Landslide: In Front",de:"Armberge: Vor ihm",fr:"Glissement : Devant",ja:"ランスラ: 正面へ",cn:"面前躲避",ko:"완갑: 정면",tc:"面前躲避"}}},{id:"E4S Massive Landslide - Sides",type:"Ability",netRegex:{id:"4117",source:"Titan",capture:!1},response:Responses.goSides("info")},{id:"E4S Landslide",type:"StartsUsing",netRegex:{id:"411A",source:"Titan",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Back Corners",de:"Hintere Ecken",fr:"Coins arrière",ja:"ランスラくるよ",cn:"后方角落",ko:"뒤쪽 구석으로",tc:"後方角落"}}},{id:"E4S Crumbling Down",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bomb on YOU",de:"Bombe auf DIR",fr:"Bombe sur VOUS",ja:"マーカーついた",cn:"陨石点名",ko:"거리감쇠 징 대상자",tc:"隕石點名"}}},{id:"E4S Bury Directions",type:"Ability",netRegex:{id:"4142",source:"Bomb Boulder"},condition:data=>!data.printedBury,durationSeconds:7,alertText:(data,matches,output)=>{let x=parseFloat(matches.x),y=parseFloat(matches.y);if(data.phase==="armor"){if(x<95)return data.printedBury=!0,output.hideBehindEast();if(x>105)return data.printedBury=!0,output.hideBehindWest()}else if(data.phase==="landslide"){let xMiddle=x<105&&x>95,yMiddle=y<105&&y>95;return xMiddle&&yMiddle?void 0:(data.printedBury=!0,!xMiddle&&!yMiddle?output.goCardinalsFirst():output.goCornersFirst())}},outputStrings:{hideBehindEast:{en:"Hide Behind East",de:"Im Osten vestecken",fr:"Cachez-vous derrière à l'est",ja:"東",cn:"右边躲避",ko:"동쪽으로",tc:"東邊躲避"},hideBehindWest:{en:"Hide Behind West",de:"Im Westen vestecken",fr:"Cachez-vous derrière à l'ouest",ja:"西",cn:"左边躲避",ko:"서쪽으로",tc:"西邊躲避"},goCardinalsFirst:{en:"Go Cardinals First",de:"Zuerst zu den Seiten gehen",fr:"Allez aux cardinaux en premier",ja:"まずは十字",cn:"先去正点",ko:"먼저 측면으로 이동",tc:"先去正點"},goCornersFirst:{en:"Go Corners First",de:"Zuerst in die Ecken gehen",fr:"Allez dans les coins en premier",ja:"まずはコーナー",cn:"先去角落",ko:"먼저 구석으로 이동",tc:"先去角落"}}},{id:"E4S Fault Line - Sides",type:"Ability",netRegex:{id:"40E8",source:"Titan",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Wheels: On Sides",de:"Räder: Zur Seite",fr:"Roues : Sur les côtés",ja:"車輪: 横へ",cn:"车轮：两侧",ko:"바퀴: 옆으로",tc:"車輪: 兩側"}}},{id:"E4S Fault Line - Front",type:"Ability",netRegex:{id:"411F",source:"Titan",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Tank Charge",de:"Tank wird angefahren",fr:"Charge tank",ja:"タンクに突進",cn:"坦克冲锋",ko:"탱커를 향해 돌진",tc:"坦克衝鋒"}}},{id:"E4S Magnitude 5.0",type:"StartsUsing",netRegex:{id:"4121",source:"Titan",capture:!1},response:Responses.getUnder("alert")},{id:"E4S Earthen Fury",type:"StartsUsing",netRegex:{id:"4124",source:"Titan Maximum",capture:!1},response:Responses.bigAoe(),run:data=>data.plateFracture=[]},{id:"E4S Earthen Fury with Bleed",type:"StartsUsing",netRegex:{id:"413A",source:"Titan Maximum",capture:!1},response:Responses.bleedAoe()},{id:"E4S Earthen Fist - Left/Right",type:"StartsUsing",netRegex:{id:"412F",source:"Titan Maximum",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.leftThenRight}},{id:"E4S Earthen Fist - Right/Left",type:"StartsUsing",netRegex:{id:"4130",source:"Titan Maximum",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.rightThenLeft}},{id:"E4S Earthen Fist - 2x Left",type:"StartsUsing",netRegex:{id:"4131",source:"Titan Maximum",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Left => Stay Left",de:"Links, Links bleiben",fr:"À gauche, puis restez",ja:"ずっと左",cn:"一直在左",ko:"왼쪽 => 왼쪽",tc:"一直在左"}}},{id:"E4S Earthen Fist - 2x Right",type:"StartsUsing",netRegex:{id:"4132",source:"Titan Maximum",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Right => Stay Right",de:"Rechts, Rechts bleiben",fr:"À droite, puis restez",ja:"ずっと右",cn:"一直在右",ko:"오른쪽 => 오른쪽",tc:"一直在右"}}},{id:"E4S Dual Earthen Fists",type:"StartsUsing",netRegex:{id:"4135",source:"Titan Maximum",capture:!1},response:Responses.knockback("info")},{id:"E4S Weight of the World",type:"HeadMarker",netRegex:{id:"00BB"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Blue Weight",de:"Blau Gewicht",fr:"Poids bleu",cn:"蓝标大陆之重",ko:"파란징 대륙의 무게",tc:"藍標大陸之重"}}},{id:"E4S Megalith",type:"HeadMarker",netRegex:{id:"005D"},alertText:(data,matches,output)=>data.role!=="tank"?output.awayFromTanks():matches.target===data.me?output.stackOnYou():output.stackOn({player:data.party.member(matches.target)}),outputStrings:{awayFromTanks:outputs_default.avoidTankCleave,stackOnYou:outputs_default.sharedTankbusterOnYou,stackOn:outputs_default.sharedTankbusterOnPlayer}},{id:"E4S Granite Gaol Collect",type:"HeadMarker",netRegex:{id:"00BF"},run:(data,matches)=>data.gaolPlayers.push(matches.target)},{id:"E4S Granite Gaol",type:"HeadMarker",netRegex:{id:"00BF",capture:!1},condition:data=>data.gaolPlayers.length===2&&data.gaolPlayers.includes(data.me),alarmText:(data,_matches,output)=>{let[first,second]=data.gaolPlayers,other=first===data.me?second:first;return output.text({player:data.party.member(other)})},outputStrings:{text:{en:"Gaol on YOU (w/${player})",de:"Gefängnis auf DIR (mit ${player})",fr:"Geôle sur VOUS (avec ${player})",cn:"石牢点名 (与${player})",ko:"돌감옥 대상자 (+${player})",tc:"石牢點名 (與 ${player})"}}},{id:"E4S Plate Fracture - Front Right",type:"StartsUsing",netRegex:{id:"4125",source:"Titan Maximum",capture:!1},durationSeconds:6,infoText:(data,_matches,output)=>{let last=data.plateFracture[data.plateFracture.length-1];return data.plateFracture.length===2||last==="backRight"?output.left():data.plateFracture.length===1||last==="frontLeft"?output.back():output.leftOrBack()},run:data=>data.plateFracture.push("frontRight"),outputStrings:{leftOrBack:{en:"Left (or Back)",de:"Links (oder Hinten)",fr:"Gauche (ou Arrière)",ja:"右前壊れるよ",cn:"左 (或 后)",ko:"왼쪽 (또는 뒤)",tc:"左 (或 後)"},left:outputs_default.left,back:outputs_default.back}},{id:"E4S Plate Fracture - Back Right",type:"StartsUsing",netRegex:{id:"4126",source:"Titan Maximum",capture:!1},durationSeconds:6,infoText:(data,_matches,output)=>{let last=data.plateFracture[data.plateFracture.length-1];return data.plateFracture.length===2||last==="frontRight"?output.left():data.plateFracture.length===1||last==="backLeft"?output.front():output.leftOrFront()},run:data=>data.plateFracture.push("backRight"),outputStrings:{leftOrFront:{en:"Left (or Front)",de:"Links (oder Vorne)",fr:"Gauche (ou Devant)",ja:"右後ろ壊れるよ",cn:"左 (或 前)",ko:"왼쪽 (또는 앞)",tc:"左 (或 前)"},left:outputs_default.left,front:outputs_default.front}},{id:"E4S Plate Fracture - Back Left",type:"StartsUsing",netRegex:{id:"4127",source:"Titan Maximum",capture:!1},durationSeconds:6,infoText:(data,_matches,output)=>{let last=data.plateFracture[data.plateFracture.length-1];return data.plateFracture.length===2||last==="frontLeft"?output.right():data.plateFracture.length===1||last==="backRight"?output.front():output.frontOrRight()},run:data=>data.plateFracture.push("backLeft"),outputStrings:{frontOrRight:{en:"Right (or Front)",de:"Rechts (oder Vorne)",fr:"Droite (ou Devant)",ja:"左後ろ壊れるよ",cn:"右 (或 前)",ko:"오른쪽 (또는 앞)",tc:"右 (或 前)"},right:outputs_default.right,front:outputs_default.front}},{id:"E4S Plate Fracture - Front Left",type:"StartsUsing",netRegex:{id:"4128",source:"Titan Maximum",capture:!1},durationSeconds:6,infoText:(data,_matches,output)=>{let last=data.plateFracture[data.plateFracture.length-1];return data.plateFracture.length===2||last==="backLeft"?output.right():data.plateFracture.length===1||last==="frontRight"?output.back():output.backOrRight()},run:data=>data.plateFracture.push("frontLeft"),outputStrings:{backOrRight:{en:"Right (or Back)",de:"Rechts (oder Hinten)",fr:"Droite (ou Arrière)",ja:"左前壊れるよ",cn:"右 (或 后)",ko:"오른쪽 (또는 뒤)",tc:"右 (或 後)"},right:outputs_default.right,back:outputs_default.back}},{id:"E4S Tumult",type:"StartsUsing",netRegex:{id:"412A",source:"Titan Maximum",capture:!1},response:Responses.aoe()}],timelineReplace:[{locale:"de",replaceSync:{"Bomb Boulder":"Bomber-Brocken","(?<!Gigan)Titan":"Titan","Titan Maximum":"Gigantitan"},replaceText:{"Bomb Boulders":"Tumulus","Crumbling Down":"Felsfall","Dual Earthen Fists":"Gaias Hammerfaust","Earthen Anguish":"Gaias Pein","Earthen Armor":"Basaltpanzer","(?<! )Earthen Fist":"Gaias Faust","Earthen Fury":"Gaias Zorn","Earthen Gauntlets":"Gaia-Armberge","Earthen Wheels(?!/)":"Gaia-Räder","Earthen Wheels/Gauntlets":"Gaia-Räder/Armberge","Evil Earth":"Grimm der Erde","Force of the Land":"Gaias Tosen",Geocrush:"Kraterschlag","(?<! )Landslide":"Bergsturz","Magnitude 5.0":"Magnitude 5.0",Megalith:"Megalithenbrecher",Orogenesis:"Orogenese","Plate Fracture":"Felsberster","Pulse of the Land":"Gaias Beben","Right/Left Landslide":"Rechter/Linker Bergsturz","Rock Throw":"Granitgefängnis","Seismic Wave":"Seismische Welle",Stonecrusher:"Felsbrecher","Tectonic Uplift":"Tektonische Hebung",Tumult:"Katastrophales Beben","Voice of the Land":"Aufschrei der Erde","Weight of the Land":"Gaias Gewicht","Weight of the World":"Schwere der Erde"}},{locale:"fr",replaceSync:{"Bomb Boulder":"Bombo Rocher","Titan(?! )":"Titan","Titan Maximum":"Maxi Titan"},replaceText:{"\\?":" ?","Bomb Boulders":"Bombo rocher","Crumbling Down":"Chute de monolithes","Dual Earthen Fists":"Frappe de la terre","Earthen Anguish":"Peine de la terre","Earthen Armor":"Armure tellurique","(?<! )Earthen Fist":"Poing de la terre","Earthen Fury":"Fureur tellurique","Earthen Gauntlets":"Poing tellurique","Earthen Wheels(?!/)":"Pas tellurique","Earthen Wheels/Gauntlets":"Pas/Poing tellurique","Evil Earth":"Terre maléfique","Force of the Land":"Grondement tellurique",Geocrush:"Broie-terre","(?<! )Landslide":"Glissement de terrain","Magnitude 5.0":"Magnitude 5",Megalith:"Écrasement mégalithique",Orogenesis:"Orogenèse","Plate Fracture":"Fracture rocheuse","Pulse of the Land":"Vibration tellurique","Right/Left Landslide":"Glissement dextre/senestre","Rock Throw":"Jeté de rocs","Seismic Wave":"Ondes sismiques",Stonecrusher:"Éruption tellurique","Tectonic Uplift":"Soulèvement tectonique",Tumult:"Tumulte","Voice of the Land":"Hurlement tellurique","Weight of the Land":"Poids de la terre","Weight of the World":"Poids du monde"}},{locale:"ja",replaceSync:{"Bomb Boulder":"ボムボルダー","Titan(?! )":"タイタン","Titan Maximum":"マキシタイタン"},replaceText:{"\\?":"?","Bomb Boulders":"ボムボルダー","Crumbling Down":"岩盤崩落","Dual Earthen Fists":"大地の両拳","Earthen Anguish":"大地の痛み","Earthen Armor":"大地の鎧","(?<! )Earthen Fist":"大地の拳","Earthen Fury":"大地の怒り","Earthen Gauntlets":"大地の手甲","Earthen Wheels(?!/)":"大地の車輪","Earthen Wheels/Gauntlets":"大地の車輪/手甲","Evil Earth":"イビルアース","Force of the Land":"大地の轟き",Geocrush:"ジオクラッシュ","(?<! )Landslide":"ランドスライド","Magnitude 5.0":"マグニチュード5.0",Megalith:"メガリスクラッシュ",Orogenesis:"オーロジェニー","Plate Fracture":"ロックフラクチャー","Pulse of the Land":"大地の響き","Right/Left Landslide":"レフト/ライト・ランドスライド","Rock Throw":"グラナイト・ジェイル","Seismic Wave":"サイズミックウェーブ",Stonecrusher:"ロッククラッシュ","Tectonic Uplift":"クラスタルアップリフト",Tumult:"激震","Voice of the Land":"大地の叫び","Weight of the Land":"大地の重み","Weight of the World":"大陸の重み"}},{locale:"cn",replaceSync:{"Bomb Boulder":"爆破岩石","Titan(?! )":"泰坦","Titan Maximum":"极大泰坦"},replaceText:{"Bomb Boulders":"爆破岩石","Crumbling Down":"岩层崩落","Dual Earthen Fists":"大地之双拳","Earthen Anguish":"大地之痛","Earthen Armor":"大地之铠","(?<! )Earthen Fist":"大地之拳","Earthen Fury":"大地之怒","Earthen Gauntlets":"大地之手甲","Earthen Wheels(?!/)":"大地之车轮","Earthen Wheels/Gauntlets":"大地之车轮/手甲","Evil Earth":"邪土","Force of the Land":"大地之轰",Geocrush:"大地粉碎","(?<! )Landslide":"地裂","Magnitude 5.0":"震级5.0",Megalith:"巨石",Orogenesis:"造山","Plate Fracture":"岩盘粉碎","Pulse of the Land":"大地之响","Right/Left Landslide":"右/左地裂","Rock Throw":"花岗岩牢狱","Seismic Wave":"地震波",Stonecrusher:"崩岩","Tectonic Uplift":"地壳上升",Tumult:"怒震","Voice of the Land":"大地之号","Weight of the Land":"大地之重","Weight of the World":"大陆之重"}},{locale:"tc",replaceSync:{"Bomb Boulder":"爆破岩石","Titan(?! )":"泰坦","Titan Maximum":"極大泰坦"},replaceText:{"Bomb Boulders":"爆破岩石","Crumbling Down":"岩層崩落","Dual Earthen Fists":"大地之雙拳","Earthen Anguish":"大地之痛","Earthen Armor":"大地之鎧","(?<! )Earthen Fist":"大地之拳","Earthen Fury":"大地之怒","Earthen Gauntlets":"大地之手甲","Earthen Wheels(?!/)":"大地之車輪","Earthen Wheels/Gauntlets":"大地之車輪/手甲","Evil Earth":"邪土","Force of the Land":"大地轟鳴",Geocrush:"大地撞擊","(?<! )Landslide":"地裂","Magnitude 5.0":"震級5.0",Megalith:"巨石",Orogenesis:"造山","Plate Fracture":"岩盤粉碎","Pulse of the Land":"大地之響","Right/Left Landslide":"右/左地裂","Rock Throw":"花崗岩牢獄","Seismic Wave":"地震波",Stonecrusher:"崩岩","Tectonic Uplift":"地殼上升",Tumult:"激震","Voice of the Land":"大地之吼","Weight of the Land":"大地重壓","Weight of the World":"大陸之重"}},{locale:"ko",replaceSync:{"Bomb Boulder":"바위폭탄","Titan(?! )":"타이탄","Titan Maximum":"거대 타이탄"},replaceText:{"Bomb Boulders":"바위폭탄","Crumbling Down":"암반 낙하","Dual Earthen Fists":"대지의 두 주먹","Earthen Anguish":"대지의 고통","Earthen Armor":"대지의 갑옷","(?<! )Earthen Fist":"대지의 주먹","Earthen Fury":"대지의 분노","Earthen Gauntlets":"대지의 완갑","Earthen Wheels(?!/)":"대지의 바퀴","Earthen Wheels/Gauntlets":"대지의 바퀴/완갑","Evil Earth":"사악한 대지","Force of the Land":"대지의 고동",Geocrush:"대지 붕괴","(?<! )Landslide":"산사태","Magnitude 5.0":"진도 5.0",Megalith:"거석 붕괴",Orogenesis:"조산 운동","Plate Fracture":"지각판 파쇄","Pulse of the Land":"대지의 울림","Right/Left Landslide":"좌/우측 산사태","Rock Throw":"화강암 감옥","Seismic Wave":"지진파",Stonecrusher:"암석 붕괴","Tectonic Uplift":"지각 융기",Tumult:"격진","Voice of the Land":"대지의 외침","Weight of the Land":"대지의 무게","Weight of the World":"대륙의 무게"}}]},e4s_default=triggerSet;__add("05-shb/raid/e4s.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Earthen Armor"
hideall "Earthen Gauntlets"
hideall "Earthen Wheels"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
11.0 "--sync--" StartsUsing { id: "4116", source: "Titan" } window 11,5
16.0 "Stonecrusher 1" Ability { id: "4116", source: "Titan" }
19.1 "Stonecrusher 2" #Ability { id: "4143", source: "Titan" }
22.1 "Stonecrusher 3" #Ability { id: "4143", source: "Titan" }
34.2 "Weight of the Land" Ability { id: "4108", source: "Titan" }
37.2 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
39.5 "Evil Earth" Ability { id: "410B", source: "Titan" }
48.4 "Force of the Land" Ability { id: "4107", source: "Titan" }
54.6 "Voice of the Land" Ability { id: "4114", source: "Titan" }
66.8 "Geocrush" Ability { id: "4113", source: "Titan" }
70.5 "Earthen Wheels/Gauntlets?"
70.5 "--sync--" Ability { id: "40E8", source: "Titan" } window 100,100 jump 270.5
70.5 "--sync--" Ability { id: "40E6", source: "Titan" } window 100,100 jump 570.5
270.5 "Earthen Wheels" Ability { id: "40E8", source: "Titan" }
277.7 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
277.7 "Force of the Land" Ability { id: "4107", source: "Titan" }
286.0 "Magnitude 5.0" Ability { id: "4121", source: "Titan" } window 10,10
289.1 "Earthen Armor" Ability { id: "40E9", source: "Titan" }
291.0 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
307.2 "Crumbling Down" Ability { id: "410E", source: "Titan" }
315.3 "Bomb Boulders" Ability { id: "4109", source: "Titan" }
327.4 "Seismic Wave" Ability { id: "4110", source: "Titan" }
340.7 "Voice of the Land" Ability { id: "4114", source: "Titan" }
350.0 "Stonecrusher 1" Ability { id: "4116", source: "Titan" }
353.1 "Stonecrusher 2" #Ability { id: "4143", source: "Titan" }
356.1 "Stonecrusher 3" #Ability { id: "4143", source: "Titan" }
372.4 "Geocrush" Ability { id: "4113", source: "Titan" }
376.2 "Earthen Gauntlets" Ability { id: "40E6", source: "Titan" }
382.6 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
382.6 "Force of the Land" Ability { id: "4107", source: "Titan" }
396.7 "Voice of the Land" Ability { id: "4114", source: "Titan" }
407.5 "Landslide" Ability { id: "411A", source: "Titan" }
413.5 "Right/Left Landslide" Ability { id: "411[CD]", source: "Titan" }
420.7 "Earthen Armor" Ability { id: "40E7", source: "Titan" }
425.7 "--untargetable--"
431.1 "Orogenesis" #Ability { id: "4371", source: "Titan" }
570.5 "Earthen Gauntlets" Ability { id: "40E6", source: "Titan" }
576.8 "Force of the Land" Ability { id: "4107", source: "Titan" }
576.8 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
590.8 "Voice of the Land" Ability { id: "4114", source: "Titan" }
601.5 "Landslide" Ability { id: "411A", source: "Titan" }
607.5 "Right/Left Landslide" Ability { id: "411[CD]", source: "Titan" }
614.7 "Earthen Armor" Ability { id: "40E7", source: "Titan" }
632.9 "Crumbling Down" Ability { id: "410E", source: "Titan" }
641.1 "Bomb Boulders" Ability { id: "4109", source: "Titan" }
653.1 "Seismic Wave" Ability { id: "4110", source: "Titan" }
666.4 "Voice of the Land" Ability { id: "4114", source: "Titan" }
675.6 "Stonecrusher 1" Ability { id: "4116", source: "Titan" }
678.7 "Stonecrusher 2" #Ability { id: "4143", source: "Titan" }
681.8 "Stonecrusher 3" #Ability { id: "4143", source: "Titan" }
698.1 "Geocrush" Ability { id: "4113", source: "Titan" }
702.0 "Earthen Wheels" Ability { id: "40E8", source: "Titan" }
709.0 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
709.0 "Force of the Land" Ability { id: "4107", source: "Titan" }
717.6 "Magnitude 5.0" Ability { id: "4121", source: "Titan" } window 10,10
720.7 "Earthen Armor" Ability { id: "40E9", source: "Titan" }
722.6 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
725.8 "--untargetable--"
730.5 "Orogenesis" #Ability { id: "4371", source: "Titan" }
1000.0 "Orogenesis" Ability { id: "4371", source: "Titan" } window 1000,0
1026.3 "--targetable--"
1033.1 "Earthen Fury" Ability { id: "4124", source: "Titan Maximum" }
1048.3 "Earthen Fist" Ability { id: ["4130", "4131", "4132", "412F"], source: "Titan Maximum" }
1053.2 "Weight of the Land" Ability { id: "4108", source: "Titan" }
1061.9 "Dual Earthen Fists" Ability { id: "4135", source: "Titan Maximum" }
1065.9 "Earthen Anguish" Ability { id: "4137", source: "Titan" }
1071.8 "Megalith" Ability { id: "4138", source: "Titan Maximum" }
1088.0 "Tectonic Uplift" Ability { id: "4122", source: "Titan Maximum" } window 20,20
1100.1 "Force of the Land" Ability { id: "4107", source: "Titan" }
1100.1 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
1108.2 "Earthen Fury" Ability { id: "4124", source: "Titan Maximum" }
1122.3 "Rock Throw" Ability { id: "412D", source: "Titan Maximum" }
1135.1 "Plate Fracture 1" Ability { id: "43EA", source: "Titan" }
1149.2 "Plate Fracture 2" Ability { id: "43EA", source: "Titan" }
1162.4 "Plate Fracture 3" Ability { id: "43EA", source: "Titan" }
1171.9 "Earthen Fury" Ability { id: "4124", source: "Titan Maximum" }
1180.7 "Tumult x5" Ability { id: "412A", source: "Titan Maximum" } duration 6
1197.4 "Dual Earthen Fists" Ability { id: "4135", source: "Titan Maximum" }
1201.4 "Earthen Anguish" Ability { id: "4137", source: "Titan" }
1208.3 "Earthen Fist" Ability { id: ["4130", "4131", "4132", "412F"], source: "Titan Maximum" }
1225.7 "Tectonic Uplift" Ability { id: "4122", source: "Titan Maximum" }
1226.6 "Force of the Land" Ability { id: "4107", source: "Titan" }
1249.0 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
1263.2 "Weight of the World" Ability { id: "442B", source: "Titan Maximum" }
1275.1 "Force of the Land" Ability { id: "4107", source: "Titan" }
1283.4 "Earthen Fury" Ability { id: "4124", source: "Titan Maximum" }
1292.2 "Tumult x5" Ability { id: "412A", source: "Titan Maximum" } duration 6
1314.4 "Plate Fracture 1" Ability { id: "43EA", source: "Titan" }
1324.0 "Megalith" Ability { id: "4138", source: "Titan Maximum" }
1337.7 "Plate Fracture 2" Ability { id: "43EA", source: "Titan" }
1340.7 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
1340.7 "Force of the Land" Ability { id: "4107", source: "Titan" }
1349.1 "Earthen Fury" Ability { id: "4124", source: "Titan Maximum" }
1359.3 "--untargetable--"
1359.3 "Orogenesis" Ability { id: "4372", source: "Titan Maximum" } window 1500,1500
1364.3 "--targetable--"
1373.3 "Earthen Fury" Ability { id: "413A", source: "Titan Maximum" }
1392.6 "Force of the Land" Ability { id: "4107", source: "Titan" }
1392.6 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
1401.9 "Dual Earthen Fists" Ability { id: "4135", source: "Titan Maximum" }
1406.0 "Earthen Anguish" Ability { id: "4137", source: "Titan" }
1414.6 "Voice of the Land" Ability { id: "4114", source: "Titan" }
1417.4 "Tumult x5" Ability { id: "412A", source: "Titan Maximum" } duration 6
1426.9 "Voice of the Land" Ability { id: "4114", source: "Titan" }
1438.1 "Earthen Fury" Ability { id: "413A", source: "Titan Maximum" }
1457.3 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
1457.3 "Force of the Land" Ability { id: "4107", source: "Titan" }
1468.4 "Earthen Fist" Ability { id: ["4130", "4131", "4132", "412F"], source: "Titan Maximum" }
1479.5 "Stonecrusher 1" Ability { id: "4116", source: "Titan" }
1482.6 "Stonecrusher 2" #Ability { id: "4143", source: "Titan" }
1485.7 "Stonecrusher 3" #Ability { id: "4143", source: "Titan" }
1491.8 "Megalith" Ability { id: "4138", source: "Titan Maximum" }
1504.1 "Earthen Fury" Ability { id: "413A", source: "Titan Maximum" }
1523.4 "Pulse of the Land" Ability { id: "4106", source: "Titan" }
1523.4 "Force of the Land" Ability { id: "4107", source: "Titan" }
1534.3 "Earthen Fist" Ability { id: ["4130", "4131", "4132", "412F"], source: "Titan Maximum" }
1543.4 "Voice of the Land" Ability { id: "4114", source: "Titan" }
1546.2 "Tumult x5" Ability { id: "412A", source: "Titan Maximum" } duration 6
1555.6 "Voice of the Land" Ability { id: "4114", source: "Titan" }
1558.4 "Tumult x5" Ability { id: "412A", source: "Titan Maximum" } duration 6
1567.9 "Voice of the Land" Ability { id: "4114", source: "Titan" }
1581.1 "Earthen Fury Enrage" Ability { id: "4140", source: "Titan Maximum" }`);__add("05-shb/raid/e4s.ts",e4s_default);})();
