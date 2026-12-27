(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"TheNavel",zoneId:zone_id_default.TheNavel,timelineFile:"titan-nm.txt",timelineTriggers:[{id:"TitanNm Rock Buster",regex:/Rock Buster/,beforeSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"TitanNm Tumult",type:"Ability",netRegex:{id:"282",source:"Titan",capture:!1},suppressSeconds:2,response:Responses.aoe()},{id:"TitanNm Gaols",type:"GainsEffect",netRegex:{effectId:"124"},alertText:(data,matches,output)=>matches.target!==data.me?output.breakGaolOn({player:data.party.member(matches.target)}):output.gaolOnYou(),outputStrings:{breakGaolOn:{en:"Break Gaol on ${player}",de:"Zerstöre das Gefängnis von ${player}",fr:"Brisez la geôle sur ${player}",ja:"${player}にジェイル",cn:"石牢点${player}",ko:"${player} 돌감옥 해제",tc:"石牢點${player}"},gaolOnYou:{en:"Gaol on YOU",de:"Gefängnis auf DIR",fr:"Geôle sur VOUS",ja:"自分にジェイル",cn:"石牢点名",ko:"돌감옥 대상자",tc:"石牢點名"}}}],timelineReplace:[{locale:"de",replaceSync:{"Earthen Fury":"Gaias Zorn",Titan:"Titan"},replaceText:{"Earthen Fury":"Gaias Zorn",Geocrush:"Geo-Stoß",Landslide:"Bergsturz","Rock Buster":"Steinsprenger","Rock Throw":"Granitgefängnis",Tumult:"Urerschütterung","Weight Of The Land":"Gaias Gewicht"}},{locale:"fr",replaceSync:{"Earthen Fury":"Fureur tellurique",Titan:"Titan"},replaceText:{"Earthen Fury":"Fureur tellurique",Geocrush:"Broie-terre",Landslide:"Glissement de terrain","Rock Buster":"Casse-roc","Rock Throw":"Jeté de rocs",Tumult:"Tumulte","Weight Of The Land":"Poids de la terre"}},{locale:"ja",replaceSync:{"Earthen Fury":"大地の怒り",Titan:"タイタン"},replaceText:{"Earthen Fury":"大地の怒り",Geocrush:"ジオクラッシュ",Landslide:"ランドスライド","Rock Buster":"ロックバスター","Rock Throw":"グラナイト・ジェイル",Tumult:"激震","Weight Of The Land":"大地の重み"}},{locale:"cn",replaceSync:{"Earthen Fury":"大地之怒",Titan:"泰坦"},replaceText:{"Earthen Fury":"大地之怒",Geocrush:"大地粉碎",Landslide:"地裂","Rock Buster":"碎岩","Rock Throw":"花岗岩牢狱",Tumult:"怒震","Weight Of The Land":"大地之重"}},{locale:"tc",replaceSync:{"Earthen Fury":"大地之怒",Titan:"泰坦"},replaceText:{"Earthen Fury":"大地之怒",Geocrush:"大地撞擊",Landslide:"地裂","Rock Buster":"岩石破壞者","Rock Throw":"花崗岩牢獄",Tumult:"激震","Weight Of The Land":"大地重壓"}},{locale:"ko",replaceSync:{"Earthen Fury":"대지의 분노",Titan:"타이탄"},replaceText:{"Earthen Fury":"대지의 분노",Geocrush:"대지 붕괴",Landslide:"산사태","Rock Buster":"바위 쪼개기","Rock Throw":"화강암 감옥",Tumult:"격진","Weight Of The Land":"대지의 무게"}}]},titan_nm_default=triggerSet;__add("02-arr/trial/titan-nm.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
5.0 "Rock Buster" Ability { id: "281", source: "Titan" } window 5,5
7.0 "Tumult" Ability { id: "282", source: "Titan" }
16.1 "Tumult" Ability { id: "282", source: "Titan" }
19.2 "Rock Buster" Ability { id: "281", source: "Titan" }
25.2 "Tumult" Ability { id: "282", source: "Titan" } window 8,8
32.3 "Rock Buster" Ability { id: "281", source: "Titan" }
34.3 "Tumult" Ability { id: "282", source: "Titan" }
43.4 "Tumult" Ability { id: "282", source: "Titan" }
46.5 "Rock Buster" Ability { id: "281", source: "Titan" }
52.5 "Tumult" Ability { id: "282", source: "Titan" } window 8,8 jump 25.2
59.6 "Rock Buster"
61.6 "Tumult"
70.7 "Tumult"
73.8 "Rock Buster"
79.8 "Tumult"
200.0 "--sync--" StartsUsing { id: "28B", source: "Titan" } window 200,0
203.0 "Geocrush" Ability { id: "28B", source: "Titan" }
211.6 "Landslide" Ability { id: "28A", source: "Titan" } window 211,17
217.8 "Rock Buster" Ability { id: "281", source: "Titan" }
221.8 "Tumult" Ability { id: "282", source: "Titan" }
229.1 "Landslide" Ability { id: "28A", source: "Titan" }
235.3 "Rock Buster" Ability { id: "281", source: "Titan" }
239.3 "Tumult" Ability { id: "282", source: "Titan" } window 17,16
246.6 "Landslide" Ability { id: "28A", source: "Titan" }
252.8 "Rock Buster" Ability { id: "281", source: "Titan" }
256.8 "Tumult" Ability { id: "282", source: "Titan" } window 15,17
264.1 "Landslide" Ability { id: "28A", source: "Titan" }
270.2 "Rock Buster" Ability { id: "281", source: "Titan" }
274.2 "Tumult" Ability { id: "282", source: "Titan" } window 17,16 jump 239.3
281.6 "Landslide" Ability { id: "28A", source: "Titan" }
287.8 "Rock Buster" Ability { id: "281", source: "Titan" }
291.8 "Tumult" Ability { id: "282", source: "Titan" } window 15,17
299.1 "Landslide" Ability { id: "28A", source: "Titan" }
305.2 "Rock Buster" Ability { id: "281", source: "Titan" }
309.2 "Tumult" Ability { id: "282", source: "Titan" }
400.0 "--sync--" StartsUsing { id: "28B", source: "Titan" } window 196,0
403.0 "Geocrush" Ability { id: "28B", source: "Titan" }
413.6 "Rock Throw" Ability { id: "285", source: "Titan" }
421.5 "Landslide" Ability { id: "28A", source: "Titan" }
427.6 "Rock Buster" Ability { id: "281", source: "Titan" } window 20,15
431.6 "Tumult" Ability { id: "282", source: "Titan" }
435.1 "Rock Throw" Ability { id: "285", source: "Titan" }
442.9 "Landslide" Ability { id: "28A", source: "Titan" }
449.1 "Rock Buster" Ability { id: "281", source: "Titan" }
453.1 "Tumult" Ability { id: "282", source: "Titan" } window 16,25
464.6 "Landslide" Ability { id: "28A", source: "Titan" }
473.6 "Enrage"
600.0 "--sync--" StartsUsing { id: "28C", source: "Earthen Fury" } window 600,0
601.1 "Earthen Fury" Ability { id: "28C", source: "Titan" }
614.1 "Landslide" Ability { id: "28A", source: "Titan" }
620.2 "Rock Buster" Ability { id: "281", source: "Titan" }
624.2 "Weight Of The Land" Ability { id: "284", source: "Titan" } window 626,23
630.3 "Tumult x2" duration 2.5 #Ability { id: "282", source: "Titan" }
636.5 "Rock Throw" Ability { id: "285", source: "Titan" }
643.6 "Landslide" Ability { id: "28A", source: "Titan" }
649.7 "Rock Buster" Ability { id: "281", source: "Titan" }
653.7 "Weight Of The Land" Ability { id: "284", source: "Titan" } window 23,26
659.8 "Tumult x2" duration 2.5 #Ability { id: "282", source: "Titan" }
667.0 "Rock Throw" Ability { id: "285", source: "Titan" }
674.1 "Landslide" Ability { id: "28A", source: "Titan" }
680.2 "Rock Buster" Ability { id: "281", source: "Titan" }
684.2 "Weight Of The Land" Ability { id: "284", source: "Titan" } window 26,24
690.3 "Tumult x2" duration 2.5 #Ability { id: "282", source: "Titan" }
696.5 "Rock Throw" Ability { id: "285", source: "Titan" }
703.6 "Landslide" Ability { id: "28A", source: "Titan" }
709.7 "Rock Buster" Ability { id: "281", source: "Titan" }
713.7 "Weight Of The Land" Ability { id: "284", source: "Titan" }
719.8 "Tumult x2" duration 2.5 #Ability { id: "282", source: "Titan" } window 28,23
727.0 "Rock Throw" Ability { id: "285", source: "Titan" } window 29,28 jump 667
734.1 "Landslide"
740.2 "Rock Buster"
744.2 "Weight Of The Land"
750.3 "Tumult x2"
756.5 "Rock Throw"
763.6 "Landslide"
769.7 "Rock Buster"
773.7 "Weight Of The Land"
779.8 "Tumult x2"
787.0 "Rock Throw"`);__add("02-arr/trial/titan-nm.ts",titan_nm_default);})();
