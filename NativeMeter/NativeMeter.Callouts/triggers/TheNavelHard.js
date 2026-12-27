(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"TheNavelHard",zoneId:zone_id_default.TheNavelHard,timelineFile:"titan-hm.txt",timelineTriggers:[{id:"TitanHm Mountain Buster",regex:/Mountain Buster/,beforeSeconds:7,condition:data=>data.role==="healer"||data.role==="tank",response:Responses.tankBuster()},{id:"TitanHm Mountain Buster Avoid",regex:/Mountain Buster/,beforeSeconds:7,condition:data=>data.role!=="healer"&&data.role!=="tank",response:Responses.tankCleave()},{id:"TitanHm Rock Buster",regex:/Rock Buster/,beforeSeconds:6,response:Responses.tankCleave()},{id:"TitanHm Tumult",regex:/Tumult/,beforeSeconds:5,response:Responses.aoe()}],triggers:[{id:"TitanHm Damage Down",type:"GainsEffect",netRegex:{effectId:"3E"},condition:data=>data.CanCleanse(),infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Cleanse ${player}",de:"Reinige ${player}",fr:"Guérison sur ${player}",ja:"${player}にエスナ",cn:"康复${player}",ko:"${player}에스나",tc:"康復${player}"}}}],timelineReplace:[{locale:"de",replaceSync:{"Bomb Boulder":"Bomber-Brocken",Titan:"Titan"},replaceText:{"\\(clock\\)":"(Uhrzeiger)",Burst:"Einschlag",Bury:"Begraben","Earthen Fury":"Gaias Zorn",Geocrush:"Geo-Stoß",Landslide:"Bergsturz","Mountain Buster":"Bergsprenger","Rock Buster":"Steinsprenger","Rock Throw":"Granitgefängnis",Tumult:"Urerschütterung","Weight Of The Land":"Gaias Gewicht"}},{locale:"fr",replaceSync:{"Bomb Boulder":"Bombo Rocher",Titan:"Titan"},replaceText:{"\\(clock\\)":"(sens horaire)","\\(diamond\\)":"(diamant)","\\(line\\)":"(ligne)",Burst:"Explosion",Bury:"Ensevelissement","Earthen Fury":"Fureur tellurique",Geocrush:"Broie-terre",Landslide:"Glissement de terrain","Mountain Buster":"Casse-montagnes","Rock Buster":"Casse-roc","Rock Throw":"Jeté de rocs",Tumult:"Tumulte","Weight Of The Land":"Poids de la terre"}},{locale:"ja",replaceSync:{"Bomb Boulder":"ボムボルダー",Titan:"タイタン"},replaceText:{"\\(clock\\)":"(時針回り)","\\(diamond\\)":"(ダイヤモンド)","\\(line\\)":"(一直線)",Burst:"大爆発",Bury:"衝撃","Earthen Fury":"大地の怒り",Geocrush:"ジオクラッシュ",Landslide:"ランドスライド","Mountain Buster":"マウンテンバスター","Rock Buster":"ロックバスター","Rock Throw":"グラナイト・ジェイル",Tumult:"激震","Weight Of The Land":"大地の重み"}},{locale:"cn",replaceSync:{"Bomb Boulder":"爆破岩石",Titan:"泰坦"},replaceText:{"\\(clock\\)":"(顺时针)","\\(diamond\\)":"(钻石)","\\(line\\)":"(直线)",Burst:"爆炸",Bury:"塌方","Earthen Fury":"大地之怒",Geocrush:"大地粉碎",Landslide:"地裂","Mountain Buster":"山崩","Rock Buster":"碎岩","Rock Throw":"花岗岩牢狱",Tumult:"怒震","Weight Of The Land":"大地之重"}},{locale:"tc",replaceSync:{"Bomb Boulder":"爆破岩石",Titan:"泰坦"},replaceText:{"\\(clock\\)":"(順時針)","\\(diamond\\)":"(鑽石)","\\(line\\)":"(直線)",Burst:"爆炸",Bury:"塌方","Earthen Fury":"大地之怒",Geocrush:"大地撞擊",Landslide:"地裂","Mountain Buster":"山崩","Rock Buster":"岩石破壞者","Rock Throw":"花崗岩牢獄",Tumult:"激震","Weight Of The Land":"大地重壓"}},{locale:"ko",replaceSync:{"Bomb Boulder":"바위폭탄",Titan:"타이탄"},replaceText:{"\\(clock\\)":"(시계 방향)","\\(diamond\\)":"(3방향)","\\(line\\)":"(직선)",Burst:"대폭발",Bury:"충격","Earthen Fury":"대지의 분노",Geocrush:"대지 붕괴",Landslide:"산사태","Mountain Buster":"산 쪼개기","Rock Buster":"바위 쪼개기","Rock Throw":"화강암 감옥",Tumult:"격진","Weight Of The Land":"대지의 무게"}}]},titan_hm_default=triggerSet;__add("02-arr/trial/titan-hm.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
5.0 "Rock Buster" Ability { id: "550", source: "Titan" } window 5,50
11.2 "Landslide" Ability { id: "554", source: "Titan" }
17.4 "Tumult x2" duration 1.2 #Ability { id: "551", source: "Titan" }
23.7 "Rock Buster" #Ability { id: "550", source: "Titan" }
29.9 "Landslide" #Ability { id: "554", source: "Titan" }
36.1 "Tumult x2" duration 1.2 #Ability { id: "551", source: "Titan" }
42.4 "Rock Buster" #Ability { id: "550", source: "Titan" }
48.6 "Landslide" #Ability { id: "554", source: "Titan" }
54.8 "Tumult x2" duration 1.2 #Ability { id: "551", source: "Titan" }
200.0 "--sync--" StartsUsing { id: "555", source: "Titan" } window 200,0
203.0 "Geocrush" Ability { id: "555", source: "Titan" }
211.4 "Weight Of The Land" Ability { id: "552", source: "Titan" }
217.6 "Rock Buster" Ability { id: "550", source: "Titan" }
221.8 "Landslide" Ability { id: "554", source: "Titan" }
229.9 "Tumult x3" duration 2.4 #Ability { id: "551", source: "Titan" }
239.4 "Weight Of The Land" Ability { id: "552", source: "Titan" } window 40,40 jump 211.4
245.6 "Rock Buster" #Ability { id: "550", source: "Titan" }
249.8 "Landslide" #Ability { id: "554", source: "Titan" }
257.9 "Tumult x3" duration 2.4 #Ability { id: "551", source: "Titan" }
267.4 "Weight Of The Land" #Ability { id: "552", source: "Titan" }
273.6 "Rock Buster" #Ability { id: "550", source: "Titan" }
277.8 "Landslide" #Ability { id: "554", source: "Titan" }
285.9 "Tumult x3" duration 2.4 #Ability { id: "551", source: "Titan" }
400.0 "--sync--" StartsUsing { id: "555", source: "Titan" } window 199,0
403.0 "Geocrush" Ability { id: "555", source: "Titan" }
411.9 "Landslide" Ability { id: "554", source: "Titan" }
420.0 "Weight Of The Land" Ability { id: "552", source: "Titan" }
425.1 "Bury (clock)" duration 4 #Ability { id: "41B", source: "Bomb Boulder" }
429.9 "Rock Buster" Ability { id: "550", source: "Titan" }
434.3 "Burst" duration 4 #Ability { id: "41C", source: "Bomb Boulder" }
439.5 "Landslide" Ability { id: "554", source: "Titan" }
445.6 "Weight Of The Land" Ability { id: "552", source: "Titan" }
449.7 "Rock Throw" Ability { id: "285", source: "Titan" }
456.8 "Rock Buster" Ability { id: "550", source: "Titan" }
459.8 "Tumult x3" duration 2.4 #Ability { id: "551", source: "Titan" }
469.5 "Landslide" Ability { id: "554", source: "Titan" }
477.6 "Weight Of The Land" Ability { id: "552", source: "Titan" }
482.7 "Bury (diamond)" duration 2 #Ability { id: "41B", source: "Bomb Boulder" }
487.5 "Rock Buster" Ability { id: "550", source: "Titan" }
491.9 "Burst" duration 3 #Ability { id: "41C", source: "Bomb Boulder" }
497.2 "Landslide" Ability { id: "554", source: "Titan" }
503.3 "Weight Of The Land" Ability { id: "552", source: "Titan" }
507.6 "Rock Throw" Ability { id: "285", source: "Titan" }
514.8 "Rock Buster" Ability { id: "550", source: "Titan" }
517.8 "Tumult x3" duration 2.4 #Ability { id: "551", source: "Titan" }
528.1 "Landslide" Ability { id: "554", source: "Titan" }
536.2 "Weight Of The Land" Ability { id: "552", source: "Titan" } window 30,30 jump 420
541.3 "Bury (clock)" duration 4 #Ability { id: "41B", source: "Bomb Boulder" }
546.1 "Rock Buster" #Ability { id: "550", source: "Titan" }
550.5 "Burst" duration 4 #Ability { id: "41C", source: "Bomb Boulder" }
555.7 "Landslide" #Ability { id: "554", source: "Titan" }
561.8 "Weight Of The Land" #Ability { id: "552", source: "Titan" }
565.9 "Rock Throw" #Ability { id: "285", source: "Titan" }
573.0 "Rock Buster" #Ability { id: "550", source: "Titan" }
576.0 "Tumult x3" duration 2.4 #Ability { id: "551", source: "Titan" }
585.7 "Landslide" #Ability { id: "554", source: "Titan" }
593.8 "Weight Of The Land" #Ability { id: "552", source: "Titan" }
800.0 "--sync--" StartsUsing { id: "555", source: "Titan" } window 399,0
803.0 "Geocrush" Ability { id: "555", source: "Titan" }
805.3 "--targetable--"
812.3 "Rock Throw" Ability { id: "285", source: "Titan" }
816.4 "Rock Buster" Ability { id: "550", source: "Titan" }
820.6 "Landslide" Ability { id: "554", source: "Titan" }
828.7 "Weight Of The Land" Ability { id: "552", source: "Titan" }
834.8 "Tumult x3" duration 2.4 #Ability { id: "551", source: "Titan" }
842.5 "Rock Throw" Ability { id: "285", source: "Titan" }
846.6 "Rock Buster" Ability { id: "550", source: "Titan" }
850.8 "Landslide" Ability { id: "554", source: "Titan" }
858.9 "Weight Of The Land" Ability { id: "552", source: "Titan" }
868.2 "--untargetable--"
873.7 "Earthen Fury" Ability { id: "556", source: "Titan" } window 1000,30
878.4 "--targetable--"
882.5 "Mountain Buster" Ability { id: "283", source: "Titan" }
886.6 "Tumult x4" duration 3.6 #Ability { id: "551", source: "Titan" }
895.3 "Weight Of The Land" Ability { id: "552", source: "Titan" }
900.4 "Bury (line)" duration 2 #Ability { id: "41B", source: "Bomb Boulder" }
908.4 "Landslide" Ability { id: "554", source: "Titan" }
909.4 "Burst" duration 3 #Ability { id: "41C", source: "Bomb Boulder" }
912.6 "Rock Buster" Ability { id: "550", source: "Titan" }
916.6 "Mountain Buster" Ability { id: "283", source: "Titan" }
922.7 "Weight Of The Land" Ability { id: "552", source: "Titan" }
927.2 "Rock Throw" Ability { id: "285", source: "Titan" }
937.5 "Landslide" Ability { id: "554", source: "Titan" }
941.6 "Rock Buster" Ability { id: "550", source: "Titan" }
945.6 "Mountain Buster" Ability { id: "283", source: "Titan" }
949.7 "Tumult x4" duration 3.6 #Ability { id: "551", source: "Titan" }
958.4 "Weight Of The Land" Ability { id: "552", source: "Titan" }
963.5 "Bury (clock)" duration 4 #Ability { id: "41B", source: "Bomb Boulder" }
972.0 "Landslide" Ability { id: "554", source: "Titan" }
972.7 "Burst" duration 4 #Ability { id: "41C", source: "Bomb Boulder" }
976.2 "Rock Buster" Ability { id: "550", source: "Titan" }
980.2 "Mountain Buster" Ability { id: "283", source: "Titan" }
986.3 "Weight Of The Land" Ability { id: "552", source: "Titan" }
990.9 "Rock Throw" Ability { id: "285", source: "Titan" }
1001.1 "Landslide" Ability { id: "554", source: "Titan" }
1005.2 "Rock Buster" Ability { id: "550", source: "Titan" }
1009.2 "Mountain Buster" Ability { id: "283", source: "Titan" }
1013.3 "Tumult x4" duration 3.6 #Ability { id: "551", source: "Titan" }
1022.0 "Weight Of The Land" Ability { id: "552", source: "Titan" }
1027.1 "Bury (line)" duration 2 #Ability { id: "41B", source: "Bomb Boulder" }
1035.4 "Landslide" Ability { id: "554", source: "Titan" }
1036.2 "Burst" duration 3 #Ability { id: "41C", source: "Bomb Boulder" }
1039.6 "Rock Buster" Ability { id: "550", source: "Titan" }
1043.6 "Mountain Buster" Ability { id: "283", source: "Titan" }
1049.7 "Weight Of The Land" Ability { id: "552", source: "Titan" }
1054.5 "Rock Throw" Ability { id: "285", source: "Titan" }
1064.8 "Landslide" Ability { id: "554", source: "Titan" }
1068.9 "Rock Buster" Ability { id: "550", source: "Titan" }
1072.9 "Mountain Buster" Ability { id: "283", source: "Titan" }
1077.0 "Tumult x4" duration 3.6 #Ability { id: "551", source: "Titan" }
1085.7 "Weight Of The Land" Ability { id: "552", source: "Titan" }
1090.8 "Bury (diamond)" duration 2 #Ability { id: "41B", source: "Bomb Boulder" }
1099.3 "Landslide" Ability { id: "554", source: "Titan" }
1100.0 "Burst" duration 3 #Ability { id: "41C", source: "Bomb Boulder" }
1103.5 "Rock Buster" Ability { id: "550", source: "Titan" }
1107.5 "Mountain Buster" Ability { id: "283", source: "Titan" }
1113.6 "Weight Of The Land" Ability { id: "552", source: "Titan" }
1118.2 "Rock Throw" Ability { id: "285", source: "Titan" }
1128.5 "Landslide" Ability { id: "554", source: "Titan" }
1132.6 "Rock Buster" Ability { id: "550", source: "Titan" }
1136.6 "Mountain Buster" Ability { id: "283", source: "Titan" }
1140.7 "Tumult x5" duration 4.8 #Ability { id: "551", source: "Titan" }
1150.6 "Weight Of The Land" Ability { id: "552", source: "Titan" } window 20,20 jump 895.3
1155.7 "Bury (line)" #duration 2 #Ability { id: "41B", source: "Bomb Boulder" }
1163.7 "Landslide" #Ability { id: "554", source: "Titan" }
1164.7 "Burst" duration 3 #Ability { id: "41C", source: "Bomb Boulder" }
1167.9 "Rock Buster" #Ability { id: "550", source: "Titan" }
1171.9 "Mountain Buster" #Ability { id: "283", source: "Titan" }
1178.0 "Weight Of The Land" #Ability { id: "552", source: "Titan" }
1182.5 "Rock Throw" #Ability { id: "285", source: "Titan" }
1192.8 "Landslide" #Ability { id: "554", source: "Titan" }
1196.9 "Rock Buster" #Ability { id: "550", source: "Titan" }
1200.9 "Mountain Buster" #Ability { id: "283", source: "Titan" }
1205.0 "Tumult x4" duration 3.6 #Ability { id: "551", source: "Titan" }
1213.7 "Weight Of The Land" #Ability { id: "552", source: "Titan" }`);__add("02-arr/trial/titan-hm.ts",titan_hm_default);})();
