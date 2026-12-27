(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"TheNavelUnreal",zoneId:zone_id_default.TheNavelUnreal,timelineFile:"titan-un.txt",timelineTriggers:[{id:"TitanUn Mountain Buster",regex:/Mountain Buster/,beforeSeconds:7,response:Responses.tankBuster()},{id:"TitanUn Mountain Buster Avoid",regex:/Mountain Buster/,beforeSeconds:7,condition:data=>data.role!=="healer"&&data.role!=="tank",response:Responses.tankCleave()},{id:"TitanUn Tumult",regex:/Tumult/,beforeSeconds:5,response:Responses.aoe()},{id:"TitanUn Gaoler Adds",regex:/Gaoler Adds/,beforeSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Gaoler Adds",de:"graniten Kerkermeister Adds",fr:"Adds Geôlier",ja:"雑魚: 子タイタン",cn:"小土豆出现",ko:"화강암 감옥 쫄",tc:"花崗石衛出現"}}},{id:"TitanUn Double Weight",regex:/Weight Of The Land 1/,beforeSeconds:4,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Double Weight",de:"Doppeltes Gaias Gewicht",fr:"Double poids",ja:"大地の重み2連",cn:"二连流沙",ko:"2연속 대지의 무게",tc:"二連流沙"}}}],triggers:[{id:"TitanUn Rock Throw",type:"Tether",netRegex:{id:"0007"},suppressSeconds:1,alertText:(data,matches,output)=>{if(matches.source===data.me||matches.target===data.me)return output.jailOnYou()},infoText:(data,matches,output)=>{if(matches.source!==data.me&&matches.target!==data.me)return output.jails()},outputStrings:{jailOnYou:{en:"Jail on YOU",de:"Gefängnis auf DIR",fr:"Geôle sur VOUS",ja:"自分にジェイル",cn:"石牢点名",ko:"돌감옥 대상자",tc:"石牢點名"},jails:{en:"Jails",de:"Gefängnis",fr:"Geôles",ja:"ジェイル",cn:"石牢",ko:"돌감옥",tc:"石牢"}}},{id:"TitanUn Upheaval",type:"StartsUsing",netRegex:{source:"Titan",id:"58F9",capture:!1},response:Responses.knockback("info")}],timelineReplace:[{locale:"de",replaceSync:{"Bomb Boulder":"Bomber-Brocken","Granite Gaoler":"graniten(?:e|er|es|en) Kerkermeister",Titan:"Titan"},replaceText:{"\\(all\\)":"(alle)","\\(clock\\)":"(Uhrzeiger)","\\(one side\\)":"(eine Seite)","\\(row 1\\)":"(Reihe 1)","\\(row 2\\)":"(Reihe 2)","\\(row 3\\)":"(Reihe 3)",Burst:"Einschlag",Bury:"Begraben","Earthen Fury":"Gaias Zorn","Gaoler Adds":"Kerkermeister Adds","Gaoler Landslide":"Kerkermeister Bergsturz","Gaoler Tumult":"Kerkermeister Urerschütterung ",Geocrush:"Geo-Stoß","(?<! )Landslide":"Bergsturz","Mountain Buster":"Bergsprenger","Rock Buster":"Steinsprenger","Rock Throw":"Granitgefängnis","(?<! )Tumult":"Urerschütterung",Upheaval:"Urtrauma","Weight Of The Land":"Gaias Gewicht"}},{locale:"fr",replaceSync:{"Bomb Boulder":"Bombo Rocher","Granite Gaoler":"Geôlier De Granite",Titan:"Titan"},replaceText:{"\\(all\\)":"(tous)","\\(clock\\)":"(sens horaire)","\\(one side\\)":"(un côté)","\\(row (\\d)\\)":"(rangée $1)",Burst:"Explosion",Bury:"Ensevelissement","Earthen Fury":"Fureur tellurique","Gaoler Adds":"Adds geôlier","Gaoler Landslide\\?":"Geôlier glissement ?","Gaoler Tumult":"Geôlier tumulte",Geocrush:"Broie-terre","(?<! )Landslide":"Glissement de terrain","Mountain Buster":"Casse-montagnes","Rock Buster":"Casse-roc","Rock Throw":"Jeté de rocs","(?<! )Tumult":"Tumulte",Upheaval:"Bouleversement","Weight Of The Land":"Poids de la terre"}},{locale:"ja",replaceSync:{"Bomb Boulder":"ボムボルダー","Granite Gaoler":"グラナイト・ジェイラー",Titan:"タイタン"},replaceText:{"\\(all\\)":"(全て)","\\(clock\\)":"(時針回り)","\\(one side\\)":"(一側)","\\(row 1\\)":"(1列)","\\(row 2\\)":"(2列)","\\(row 3\\)":"(3列)",Burst:"大爆発",Bury:"衝撃","Earthen Fury":"大地の怒り","Gaoler Adds":"雑魚: 子タイタン","Gaoler Landslide\\?":"子タイタン: ランドスライド?","Gaoler Tumult":"子タイタン: 激震",Geocrush:"ジオクラッシュ","(?<! )Landslide":"ランドスライド","Mountain Buster":"マウンテンバスター","Rock Buster":"ロックバスター","Rock Throw":"グラナイト・ジェイル","(?<! )Tumult":"激震",Upheaval:"大激震","Weight Of The Land":"大地の重み"}},{locale:"cn",replaceSync:{"Bomb Boulder":"爆破岩石","Granite Gaoler":"花岗石卫",Titan:"泰坦"},replaceText:{"\\(all\\)":"(全部)","\\(clock\\)":"(顺时针)","\\(one side\\)":"(一侧)","\\(row 1\\)":"(第1列)","\\(row 2\\)":"(第2列)","\\(row 3\\)":"(第3列)",Burst:"爆炸",Bury:"塌方","Earthen Fury":"大地之怒","Gaoler Adds":"花岗石卫出现","Gaoler Landslide":"花岗石卫地裂","Gaoler Tumult":"花岗石卫怒震",Geocrush:"大地粉碎","(?<! )Landslide":"地裂","Mountain Buster":"山崩","Rock Buster":"碎岩","Rock Throw":"花岗岩牢狱","(?<! )Tumult":"怒震",Upheaval:"大怒震","Weight Of The Land":"大地之重"}},{locale:"tc",replaceSync:{"Bomb Boulder":"爆破岩石","Granite Gaoler":"花崗石衛",Titan:"泰坦"},replaceText:{"\\(all\\)":"(全部)","\\(clock\\)":"(順時針)","\\(one side\\)":"(一側)","\\(row 1\\)":"(第1列)","\\(row 2\\)":"(第2列)","\\(row 3\\)":"(第3列)",Burst:"大爆炸",Bury:"塌方","Earthen Fury":"大地之怒","Gaoler Adds":"花崗石衛出現","Gaoler Landslide":"花崗石衛地裂","Gaoler Tumult":"激震",Geocrush:"大地撞擊","(?<! )Landslide":"地裂","Mountain Buster":"山崩","Rock Buster":"岩石破壞者","Rock Throw":"花崗岩牢獄","(?<! )Tumult":"激震",Upheaval:"大激震","Weight Of The Land":"大地重壓"}},{locale:"ko",replaceSync:{"Bomb Boulder":"바위폭탄","Granite Gaoler":"화강암 감옥",Titan:"타이탄"},replaceText:{"\\(all\\)":"(모두)","\\(clock\\)":"(시계 방향)","\\(one side\\)":"(한 방향)","\\(row 1\\)":"(1열)","\\(row 2\\)":"(2열)","\\(row 3\\)":"(3열)",Burst:"대폭발",Bury:"충격","Earthen Fury":"대지의 분노",Gaoler:"화강암 감옥",Adds:"쫄 추가",Geocrush:"대지 붕괴",Landslide:"산사태","Mountain Buster":"산 쪼개기","Rock Buster":"바위 쪼개기","Rock Throw":"화강암 감옥",Tumult:"격진",Upheaval:"대격진","Weight Of The Land":"대지의 무게"}}]},titan_un_default=triggerSet;__add("05-shb/trial/titan-un.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
10.0 "Landslide" Ability { id: "58FA", source: "Titan" } window 10,10
18.7 "Weight Of The Land" Ability { id: "58FE", source: "Titan" } window 20,5
22.3 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
27.5 "Tumult x4" duration 3.5 #Ability { id: "58F8", source: "Titan" }
37.3 "Landslide" Ability { id: "58FA", source: "Titan" }
41.4 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
48.0 "Weight Of The Land" Ability { id: "58FE", source: "Titan" }
55.7 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
62.0 "Landslide" Ability { id: "58FA", source: "Titan" } window 15,15 jump 10
70.2 "Weight Of The Land"
74.3 "Mountain Buster"
79.5 "Tumult x4" duration 3.5 #Ability { id: "58F8", source: "Titan" }
89.3 "Landslide"
93.4 "Mountain Buster"
99.5 "Weight Of The Land"
107.7 "Mountain Buster"
200.0 "--sync--" StartsUsing { id: "58FF", source: "Titan" } window 200,0
203.0 "Geocrush" Ability { id: "58FF", source: "Titan" }
212.6 "Landslide" Ability { id: "58FA", source: "Titan" }
216.7 "Rock Throw" Ability { id: "5ADD", source: "Titan" } duration 21.5
220.8 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
229.8 "Upheaval" Ability { id: "58F9", source: "Titan" }
234.8 "Landslide" Ability { id: "58FA", source: "Titan" }
242.0 "Tumult x4" duration 3.5 # Ability { id: "58F8", source: "Titan" }
251.0 "Weight Of The Land" Ability { id: "58FE", source: "Titan" } window 15,15
254.6 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
262.0 "Landslide" Ability { id: "58FA", source: "Titan" }
271.7 "Weight Of The Land" Ability { id: "58FE", source: "Titan" }
276.8 "Bury (one side)" Ability { id: "5AFB", source: "Bomb Boulder" }
278.0 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
287.4 "Burst" Ability { id: "5ADF", source: "Bomb Boulder" }
288.1 "Landslide" Ability { id: "58FA", source: "Titan" }
292.2 "Rock Throw" Ability { id: "5ADD", source: "Titan" } duration 21.5
296.3 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
305.4 "Upheaval" Ability { id: "58F9", source: "Titan" }
310.4 "Landslide" Ability { id: "58FA", source: "Titan" }
317.5 "Tumult x4" duration 3.5 #Ability { id: "58F8", source: "Titan" }
326.5 "Weight Of The Land" Ability { id: "58FE", source: "Titan" } window 15,15
330.1 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
337.3 "Landslide" Ability { id: "58FA", source: "Titan" }
347.0 "Weight Of The Land" Ability { id: "58FE", source: "Titan" }
351.7 "Bury (clock)" duration 4.2 #Ability { id: "5AFB", source: "Bomb Boulder" }
353.6 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
360.9 "Burst" duration 4.2 #Ability { id: "5ADF", source: "Bomb Boulder" }
363.9 "Landslide" Ability { id: "58FA", source: "Titan" } window 20,20 jump 212.6
368.0 "Rock Throw"
372.1 "Mountain Buster"
381.1 "Upheaval"
387.3 "Tumult x4"
395.8 "Weight Of The Land"
399.9 "Mountain Buster"
407.3 "Landslide"
416.5 "Weight Of The Land"
422.1 "Bury (one side)"
423.3 "Mountain Buster"
432.7 "Burst"
500.0 "--sync--" StartsUsing { id: "58FF", source: "Titan" } window 299,0
503.0 "Geocrush" Ability { id: "58FF", source: "Titan" }
515.6 "Weight Of The Land" Ability { id: "58FE", source: "Titan" }
521.2 "Rock Throw" Ability { id: "5ADD", source: "Titan" } duration 21.5
526.0 "Rock Buster" Ability { id: "58F6", source: "Titan" }
533.0 "Upheaval" Ability { id: "58F9", source: "Titan" }
538.0 "Landslide" Ability { id: "58FA", source: "Titan" }
544.0 "Tumult x4" duration 3.5 #Ability { id: "58F8", source: "Titan" }
553.1 "Weight Of The Land" Ability { id: "58FE", source: "Titan" } window 15,15
561.8 "Rock Buster" Ability { id: "58F6", source: "Titan" }
563.8 "Bury (clock)" duration 3 # Ability { id: "5AFB", source: "Bomb Boulder" }
570.8 "Landslide" Ability { id: "58FA", source: "Titan" }
572.9 "Burst" duration 3 # Ability { id: "5ADF", source: "Bomb Boulder" }
574.9 "Tumult x4" duration 3.5 #Ability { id: "58F8", source: "Titan" }
583.0 "Weight Of The Land" Ability { id: "58FE", source: "Titan" }
593.0 "--untargetable--"
700.0 "Earthen Fury" Ability { id: "5900", source: "Titan" } window 700,0
713.1 "Gaoler Adds (E/W)"
715.8 "Gaoler Tumult" #Ability { id: "5903", source: "Granite Gaoler" }
716.3 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
723.3 "Bury x4" #Ability { id: "5AFB", source: "Bomb Boulder" }
725.8 "Bury x4" #Ability { id: "5AFB", source: "Bomb Boulder" }
730.2 "Landslide" Ability { id: "58FA", source: "Titan" }
732.5 "Burst x4" #Ability { id: "5ADF", source: "Bomb Boulder" }
734.9 "Burst x4" #Ability { id: "5ADF", source: "Bomb Boulder" }
735.4 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
739.8 "Gaoler Landslide?" #Ability { id: "5902", source: "Granite Gaoler" }
744.0 "Weight Of The Land" Ability { id: "58FE", source: "Titan" }
749.7 "Rock Throw" Ability { id: "5ADD", source: "Titan" } duration 21.5
753.9 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
762.9 "Upheaval" Ability { id: "58F9", source: "Titan" }
767.9 "Landslide" Ability { id: "58FA", source: "Titan" }
779.0 "Mountain Buster" Ability { id: "58F7", source: "Titan" } window 15,15
783.2 "Tumult x4" duration 3.5 #Ability { id: "58F8", source: "Titan" }
792.2 "Weight Of The Land 1" #Ability { id: "58FE", source: "Titan" }
794.7 "Weight Of The Land 2" #Ability { id: "58FE", source: "Titan" }
799.9 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
804.1 "Bury (row 1)" #Ability { id: "5AFB", source: "Bomb Boulder" }
805.0 "Bury (row 2)" #Ability { id: "5AFB", source: "Bomb Boulder" }
806.1 "Bury (row 3)" #Ability { id: "5AFB", source: "Bomb Boulder" }
811.0 "Landslide" Ability { id: "58FA", source: "Titan" }
813.1 "Burst 1" #Ability { id: "5ADF", source: "Bomb Boulder" }
814.6 "Burst 2" #Ability { id: "5ADF", source: "Bomb Boulder" }
816.1 "Burst 3" #Ability { id: "5ADF", source: "Bomb Boulder" }
819.2 "Mountain Buster" Ability { id: "58F7", source: "Titan" }
832.7 "Bury (all)" Ability { id: "5AFB", source: "Bomb Boulder" }
837.0 "Tumult x4" duration 3.5 #Ability { id: "58F8", source: "Titan" }
845.9 "Weight Of The Land" Ability { id: "58FE", source: "Titan" }
852.5 "--untargetable--"
855.1 "Burst" Ability { id: "5ADF", source: "Bomb Boulder" }
856.7 "Geocrush" Ability { id: "58FF", source: "Titan" }
857.1 "--targetable--"
862.4 "Landslide" Ability { id: "58FA", source: "Titan" }
874.0 "Gaoler Adds (E/W)"
876.7 "Gaoler Tumult" #Ability { id: "5903", source: "Granite Gaoler" }
877.2 "Mountain Buster" Ability { id: "58F7", source: "Titan" } window 40,40 jump 716.3
884.2 "Bury x4"
886.7 "Bury x4"
891.1 "Landslide"
893.4 "Burst x4"
895.8 "Burst x4"
896.3 "Mountain Buster"
900.7 "Gaoler Landslide?"
904.4 "Weight Of The Land"
1000.0 "--sync--" StartsUsing { id: "5901", source: "Titan" } window 1000,1000
1010.0 "Upheaval Enrage" #Ability { id: "5901", source: "Titan" }
1022.0 "Upheaval Enrage" #Ability { id: "5901", source: "Titan" }
1034.0 "Upheaval Enrage" #Ability { id: "5901", source: "Titan" }
1046.0 "Upheaval Enrage" #Ability { id: "5901", source: "Titan" }`);__add("05-shb/trial/titan-un.ts",titan_un_default);})();
