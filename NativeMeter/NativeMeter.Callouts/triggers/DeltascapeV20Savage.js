(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"DeltascapeV20Savage",zoneId:zone_id_default.DeltascapeV20Savage,timelineFile:"o2s.txt",timelineTriggers:[{id:"O2S Double Stack",regex:/Gravitational Manipulation/,beforeSeconds:6,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"DPS: Levitate",de:"DDs hoch",fr:"DPS : Lévitation",ja:"DPS: 浮上",cn:"DPS浮空",ko:"딜러: 공중부양",tc:"DPS浮空"}}},{id:"O2S Paranormal Wave",regex:/Paranormal Wave/,beforeSeconds:5,suppressSeconds:10,response:Responses.tankCleave()}],triggers:[{id:"O2S Phase Probe Tracker",type:"StartsUsing",netRegex:{id:"235A",source:"Catastrophe",capture:!1},run:data=>{data.probeCount=(data.probeCount??0)+1,data.dpsProbe=data.probeCount===2||data.probeCount===4,data.myProbe=data.dpsProbe===data.role.startsWith("dps")}},{id:"O2S Levitation Gain",type:"GainsEffect",netRegex:{effectId:"556"},condition:conditions_default.targetIsYou(),run:data=>data.levitating=!0},{id:"O2S Levitation Lose",type:"LosesEffect",netRegex:{effectId:"556"},condition:conditions_default.targetIsYou(),run:data=>data.levitating=!1},{id:"O2S Evilsphere",type:"StartsUsing",netRegex:{id:"2371",source:"Catastrophe"},response:Responses.tankBusterSwap()},{id:"O2S 100Gs",type:"HeadMarker",netRegex:{id:"0069"},preRun:(data,matches)=>{data.blueCircle??(data.blueCircle=[]),data.blueCircle.push(matches.target)},delaySeconds:.3,response:(data,_matches,output)=>{if(output.responseOutputStrings={onYou:{en:"100Gs on YOU",de:"100Gs auf DIR",fr:"Gravité 100 sur VOUS",cn:"重力100点名",ko:"중력 100 대상자",tc:"重力100點名"},beIn:{en:"Be in 100Gs Circle",de:"Sei in einem 100Gs Kreis",fr:"Placez-vous dans le centre de gravité 100",cn:"站在重力100圈内",ko:"중력 100 원 안에 있기",tc:"站在重力100圈內"}},!!data.blueCircle)return data.blueCircle.includes(data.me)?{alertText:output.onYou()}:{infoText:output.beIn()}},run:data=>delete data.blueCircle},{id:"O2S -100Gs",type:"StartsUsing",netRegex:{id:"235E",source:"Catastrophe",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"-100 Gs: Go north/south and look away",de:"-100G: Nach Norden/Süden und wegschauen",fr:"Gravité -100 : Allez au nord/sud et détournez le regard",ja:"-100 G: 北/南へ、ボスを見ないで",cn:"去上/下半场边缘并背对boss",ko:"중력 마이너스 100: 남/북쪽에서 바깥쪽 보기",tc:"去北/南半場邊緣並背對boss"}}},{id:"O2S Death's Gaze",type:"StartsUsing",netRegex:{id:"236F",source:"Catastrophe",capture:!1},response:Responses.lookAway("alert")},{id:"O2S Earthquake",type:"StartsUsing",netRegex:{id:"2374",source:"Catastrophe",capture:!1},alertText:(data,_matches,output)=>{if(!data.levitating)return output.earthquakeLevitate()},infoText:(data,_matches,output)=>{if(data.levitating)return output.earthquake()},tts:(data,_matches,output)=>{if(!data.levitating)return output.levitate()},outputStrings:{earthquake:{en:"Earthquake",de:"Erdbeben",fr:"Grand séisme",ja:"地震",cn:"地震",ko:"대지진",tc:"地震"},earthquakeLevitate:{en:"Earthquake: Levitate",de:"Erdbeben: Schweben",fr:"Grand séisme : Lévitation",ja:"地震: 浮上",cn:"地震：浮空",ko:"대지진: 공중부양",tc:"地震：浮空"},levitate:{en:"levitate",de:"schweben",fr:"Lévitation",ja:"浮上",cn:"浮空",ko:"공중부양",tc:"浮空"}}},{id:"O2S Elevated",type:"GainsEffect",netRegex:{effectId:"54E",capture:!1},condition:data=>data.job!=="BLU",alarmText:(data,_matches,output)=>{if(data.role.startsWith("dps")&&!data.levitating)return output.dpsLevitate()},infoText:(data,_matches,output)=>{if(!data.role.startsWith("dps"))return output.dpsUpTanksHealersDown()},tts:(_data,_matches,output)=>output.dpsUp(),outputStrings:{dpsUpTanksHealersDown:{en:"DPS up, T/H down",de:"DDs hoch, T/H runter",fr:"DPS en haut, T/H en bas",ja:"DPS浮上 タンクヒラ降下",cn:"DPS浮空，T奶落地",ko:"딜러 공중부양, 탱힐 강하",tc:"DPS浮空，坦補落地"},dpsLevitate:{en:"DPS: Levitate",de:"DDs: Schweben",fr:"DPS : Lévitation",ja:"DPS: 浮上",cn:"DPS浮空",ko:"딜러: 공중부양",tc:"DPS浮空"},dpsUp:{en:"dps up",de:"dee dees hoch",fr:"DPS en haut",ja:"DPS浮上",cn:"DPS浮空",ko:"딜러 공중부양",tc:"DPS浮空"}}},{id:"O2S Gravitational Wave",type:"StartsUsing",netRegex:{id:"2372",source:"Catastrophe",capture:!1},response:Responses.aoe()},{id:"O2S Maniacal Probe",type:"StartsUsing",netRegex:{id:"235A",source:"Catastrophe",capture:!1},condition:data=>data.job!=="BLU",alertText:(data,_matches,output)=>{if(data.myProbe)return data.dpsProbe?output.maniacalProbeDps():output.maniacalProbeTanksHealers()},infoText:(data,_matches,output)=>{if(!data.myProbe)return data.dpsProbe?output.maniacalProbeDps():output.maniacalProbeTanksHealers()},tts:(data,_matches,output)=>data.dpsProbe?output.dpsProbe():output.tankHealProbe(),outputStrings:{maniacalProbeTanksHealers:{en:"Maniacal Probe: Tanks & Healers",de:"Tentakeltanz: Tanks & Heiler",fr:"Farandole de tentacules : Tank et Heals",ja:"触手乱舞: タンク/ヒーラー",cn:"T奶触手",ko:"촉수 난무: 탱/힐",tc:"觸手: 坦&補"},maniacalProbeDps:{en:"Maniacal Probe: DPS",de:"Tentakeltanz: DDs",fr:"Farandole de tentacules : DPS",ja:"触手乱舞: DPS",cn:"DPS触手",ko:"촉수 난무: 딜러",tc:"觸手: DPS"},dpsProbe:{en:"dps probe",de:"dee dees tentakel",fr:"DPS tentacules",ja:"dpsに触手乱舞",cn:"dps触手",ko:"딜러 촉수 난무",tc:"DPS觸手"},tankHealProbe:{en:"tank heal probe",de:"tenks heiler tentakel",fr:"Tank/Heal tentacules",ja:"タンクヒラに触手乱舞",cn:"T奶触手",ko:"탱힐 촉수난무",tc:"坦補觸手"}}},{id:"O2S Maniacal Probe You",type:"HeadMarker",netRegex:{id:"0005 "},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Probe on YOU",de:"Sonde auf DIR",fr:"Sonde sur VOUS",cn:"触手点名",ko:"촉수 대상자",tc:"觸手點名"}}},{id:"O2S Unstable Gravity",type:"GainsEffect",netRegex:{effectId:"550"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Elevate (Unstable Gravity)",de:"Sei erhöht (Schwerkraftschwankung)",fr:"Élévation (Gravité instable)",cn:"浮空 (重力爆发)",ko:"공중부양하기 (중력 폭발)",tc:"浮空 (重力爆發)"}}},{id:"O2S Unstable Gravity Delayed",type:"GainsEffect",netRegex:{effectId:"550"},condition:conditions_default.targetIsYou(),delaySeconds:9,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Knocked to Edge",de:"Zur Kante zurückstoßen lassen",fr:"Faites-vous pousser au bord",cn:"击退到场边",ko:"가장자리로 넉백되기",tc:"擊退到場邊"}}},{id:"O2S 6 Fulms Under Gain",type:"GainsEffect",netRegex:{effectId:"237"},condition:(data,matches)=>!data.under&&matches.target===data.me,delaySeconds:5,alertText:(data,_matches,output)=>{if(!data.levitating)return output.sixFulmsUnderLevitate()},infoText:(data,_matches,output)=>{if(data.levitating)return output.sixFulmsUnder()},tts:(_data,_matches,output)=>output.float(),run:data=>data.under=!0,outputStrings:{sixFulmsUnder:{en:"6 Fulms Under",de:"Versinkend",fr:"Enfoncement",ja:"沈下",cn:"下陷",ko:"하강",tc:"下陷"},sixFulmsUnderLevitate:{en:"6 Fulms Under: Levitate",de:"Versinkend: Schweben",fr:"Enfoncement : Lévitation",ja:"沈下: 浮上",cn:"下陷：浮空",ko:"하강: 공중부양",tc:"下陷：浮空"},float:{en:"float",de:"schweben",fr:"Flottez",ja:"浮上",cn:"浮空",ko:"공중부양",tc:"浮空"}}},{id:"O2S 6 Fulms Under Lose",type:"LosesEffect",netRegex:{effectId:"237"},condition:conditions_default.targetIsYou(),run:data=>data.under=!1}],timelineReplace:[{locale:"de",replaceSync:{Catastrophe:"Katastroph","Fleshy Member":"Tentakel"},replaceText:{"\\(ground\\)":"(Boden)","-100 Gs":"Minus 100 G","(?<!-)100 Gs":"100 G",Antilight:"Dunkellicht","Death's Gaze":"Todesblick","Double Stack":"Doppelt Sammeln",Earthquake:"Erdbeben",Epicenter:"Epizentrum",Evilsphere:"Sphäre des Bösen","Gravitational Distortion":"Massenverzerrung","Gravitational Wave":"Gravitationswelle","Long Drop":"Tiefer Fall","Paranormal Wave":"Paranormale Welle",Probes:"Sonden","Unstable Gravity":"Schwerkraftschwankung",Tremblor:"Erschütterung","Gravitational Manipulation":"Schwerkraftmanipulation","Gravitational Explosion":"Gravitationsknall",Erosion:"Erosion","Main Quake":"Hauptbeben","Maniacal Probe":"Tentakeltanz","Gravitational Collapse":"Gravitationseinbruch"}},{locale:"fr",replaceSync:{Catastrophe:"Catastrophe","Fleshy Member":"tentacule"},replaceText:{"\\(ground\\)":"sol","-100 Gs":"Gravité -100","(?<!-)100 Gs":"Gravité 100",Antilight:"Lumière obscure","Death's Gaze":"Œil de la Mort","Double Stack":"Double package",Earthquake:"Grand séisme",Epicenter:"Épicentre",Erosion:"Érosion",Evilsphere:"Sphère démoniaque","Gravitational Collapse":"","Gravitational Distortion":"Distorsion gravitationnelle","Gravitational Explosion":"Explosion gravitationnelle","Gravitational Manipulation":"Manipulation gravitationnelle","Gravitational Wave":"Onde gravitationnelle","Long Drop":"Chute ininterrompue","Main Quake":"Secousse principale","Maniacal Probe":"Farandole de tentacules","Paranormal Wave":"Onde maudite",Tremblor:"Tremblement de terre","Unstable Gravity":"Gravité instable"}},{locale:"ja",replaceSync:{Catastrophe:"カタストロフィー","Fleshy Member":"触手"},replaceText:{"\\(T/H\\)":"(タンク/ヒラ)","-100 Gs":"重力マイナス100","(?<!-)100 Gs":"重力100",Antilight:"暗黒光","Death's Gaze":"死神の瞳","Double Stack":"二重頭割り",Earthquake:"大地震",Epicenter:"震源生成",Evilsphere:"イビルスフィア","Gravitational Distortion":"重力歪曲","Gravitational Wave":"重力波","Long Drop":"自由落下","Paranormal Wave":"呪詛波",Probes:"触手乱舞","Unstable Gravity":"グラビティバースト",Tremblor:"地震","Gravitational Manipulation":"重力操作","Gravitational Explosion":"重力爆発",Erosion:"浸食","Main Quake":"本震","Maniacal Probe":"触手乱舞","Gravitational Collapse":"重力崩壊"}},{locale:"cn",replaceSync:{Catastrophe:"灾变者","Fleshy Member":"触手"},replaceText:{"\\(T/H\\)":"(T/奶)","-100 Gs":"重力-100","(?<!-)100 Gs":"重力100",Antilight:"暗黑光","Death's Gaze":"死神之瞳","Double Stack":"二连分摊",Earthquake:"大地震",Epicenter:"震源制造",Evilsphere:"邪球","Gravitational Distortion":"重力扭曲","Gravitational Wave":"重力波","Long Drop":"自由落体","Paranormal Wave":"诅咒波",Probes:"引导","Unstable Gravity":"重力爆发",Tremblor:"地震","Gravitational Manipulation":"重力操纵","Gravitational Explosion":"重力爆发",Erosion:"侵入","Main Quake":"主震","Maniacal Probe":"触手乱舞","Gravitational Collapse":"重力崩坏"}},{locale:"tc",replaceSync:{Catastrophe:"災變者","Fleshy Member":"觸手"},replaceText:{"\\(T/H\\)":"(坦/補)","-100 Gs":"重力-100","(?<!-)100 Gs":"重力100",Antilight:"暗黑光","Death's Gaze":"死神之瞳","Double Stack":"二連分攤",Earthquake:"大地震",Epicenter:"震源製造",Evilsphere:"邪球","Gravitational Distortion":"重力扭曲","Gravitational Wave":"重力波","Long Drop":"自由落體","Paranormal Wave":"詛咒波",Probes:"引導","Unstable Gravity":"重力爆發",Tremblor:"地震","Gravitational Manipulation":"重力操縱","Gravitational Explosion":"重力爆發",Erosion:"侵入","Main Quake":"主震","Maniacal Probe":"觸手亂舞","Gravitational Collapse":"重力崩壞"}},{locale:"ko",replaceSync:{Catastrophe:"카타스트로피","Fleshy Member":"촉수"},replaceText:{"-100 Gs":"중력 -100","(?<!-)100 Gs":"중력 100",Antilight:"암흑광","(?<!Epi)center":"중앙","Death's Gaze":"사신의 눈동자","Double Stack":"이중쉐어",Earthquake:"대지진",Epicenter:"진원 생성",Evilsphere:"악의 세력권","Gravitational Distortion":"중력 왜곡","Gravitational Wave":"중력파","Long Drop":"자유낙하","Paranormal Wave":"저주 파동",Probes:"촉수 유도","Unstable Gravity":"중력 폭발","T/H":"탱/힐",Tremblor:"지진","Gravitational Manipulation":"중력 조작","Gravitational Explosion":"중력 폭발",Erosion:"침식","Main Quake":"본진","Maniacal Probe":"촉수 난무","Gravitational Collapse":"중력 붕괴"}}]},o2s_default=triggerSet;__add("04-sb/raid/o2s.txt",`hideall "--sync--"
hideall "--Reset--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
5.0 "Tremblor" Ability { id: "2373", source: "Catastrophe" } window 5,2.5
8.7 "Tremblor" Ability { id: "2373", source: "Catastrophe" }
17.4 "Earthquake" Ability { id: "2374", source: "Catastrophe" } window 18,10
24.6 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
32.8 "Antilight (center)" Ability { id: "2361", source: "Catastrophe" }
50.0 "Gravitational Wave" Ability { id: "2372", source: "Catastrophe" }
60.3 "Gravitational Manipulation" Ability { id: "2363", source: "Catastrophe" }
63.4 "Gravitational Distortion" Ability { id: "2369", source: "Catastrophe" }
67.5 "Gravitational Explosion" Ability { id: "2367", source: "Catastrophe" }
73.6 "Paranormal Wave 1" Ability { id: "2370", source: "Catastrophe" }
78.8 "Paranormal Wave 2" Ability { id: "2370", source: "Catastrophe" }
89.0 "Evilsphere" Ability { id: "2371", source: "Catastrophe" }
96.2 "Paranormal Wave 3" Ability { id: "2370", source: "Catastrophe" }
106.3 "Maniacal Probe (T/H)" Ability { id: "235A", source: "Catastrophe" }
116.4 "Erosion" Ability { id: "235B", source: "Fleshy Member" }
117.5 "Death's Gaze" Ability { id: "236F", source: "Catastrophe" }
122.7 "Epicenter" Ability { id: "2357", source: "Catastrophe" }
129.9 "Gravitational Wave" Ability { id: "2372", source: "Catastrophe" }
137.1 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
140.9 "Main Quake" Ability { id: "2359", source: "Catastrophe" }
145.2 "Gravitational Wave" Ability { id: "2372", source: "Catastrophe" }
150.5 "Paranormal Wave 1" Ability { id: "2370", source: "Catastrophe" }
160.7 "Gravitational Manipulation" Ability { id: "2363", source: "Catastrophe" }
167.9 "Gravitational Explosion" Ability { id: "2367", source: "Catastrophe" }
175.8 "Paranormal Wave 2" Ability { id: "2370", source: "Catastrophe" }
185.8 "Evilsphere" Ability { id: "2371", source: "Catastrophe" }
192.8 "Paranormal Wave 3" Ability { id: "2370", source: "Catastrophe" }
207.8 "-100 Gs" Ability { id: "235E", source: "Catastrophe" }
217.8 "Death's Gaze" Ability { id: "236F", source: "Catastrophe" }
227.8 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
235.8 "Antilight (center)" Ability { id: "2361", source: "Catastrophe" }
238.3 "Unstable Gravity (T/H)" Ability { id: "236C", source: "Catastrophe" }
243.3 "Gravitational Wave" Ability { id: "2372", source: "Catastrophe" }
254.3 "Long Drop" Ability { id: "236B", source: "Catastrophe" }
265.2 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
273.2 "Antilight (ground)" Ability { id: "2361", source: "Catastrophe" }
277.2 "Tremblor" Ability { id: "2373", source: "Catastrophe" }
280.7 "Tremblor" Ability { id: "2373", source: "Catastrophe" }
289.2 "Earthquake" Ability { id: "2374", source: "Catastrophe" }
299.2 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
314.2 "Maniacal Probe (DPS)" Ability { id: "235A", source: "Catastrophe" }
324.2 "Erosion" Ability { id: "235B", source: "Fleshy Member" }
325.2 "Death's Gaze" Ability { id: "236F", source: "Catastrophe" }
330.2 "Epicenter" Ability { id: "2357", source: "Catastrophe" }
339.2 "Gravitational Manipulation" Ability { id: "2363", source: "Catastrophe" }
346.2 "Gravitational Explosion" Ability { id: "2367", source: "Catastrophe" }
348.2 "Main Quake" Ability { id: "2359", source: "Catastrophe" }
349.2 "Antilight (center)" Ability { id: "2361", source: "Catastrophe" }
351.7 "Unstable Gravity (DPS)" Ability { id: "236C", source: "Catastrophe" }
356.7 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
367.7 "Long Drop" Ability { id: "236B", source: "Catastrophe" }
377.6 "Paranormal Wave 1" Ability { id: "2370", source: "Catastrophe" }
382.6 "Paranormal Wave 2" Ability { id: "2370", source: "Catastrophe" }
392.6 "Evilsphere" Ability { id: "2371", source: "Catastrophe" }
399.6 "Paranormal Wave 3" Ability { id: "2370", source: "Catastrophe" }
409.6 "Antilight (ground)" Ability { id: "2361", source: "Catastrophe" }
416.6 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
427.6 "Maniacal Probe (T/H)" Ability { id: "235A", source: "Catastrophe" }
437.6 "Erosion" Ability { id: "235B", source: "Fleshy Member" }
438.6 "Death's Gaze" Ability { id: "236F", source: "Catastrophe" }
443.6 "Epicenter" Ability { id: "2357", source: "Catastrophe" }
452.6 "Gravitational Manipulation" Ability { id: "2363", source: "Catastrophe" }
459.6 "Gravitational Explosion" Ability { id: "2367", source: "Catastrophe" }
461.6 "Main Quake" Ability { id: "2359", source: "Catastrophe" }
462.6 "Antilight (center)" Ability { id: "2361", source: "Catastrophe" }
465.1 "Unstable Gravity (T/H)" Ability { id: "236C", source: "Catastrophe" }
470.1 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
481.1 "Long Drop" Ability { id: "236B", source: "Catastrophe" }
482.0 "Gravitational Distortion" Ability { id: "2369", source: "Catastrophe" }
489.0 "Death's Gaze" Ability { id: "236F", source: "Catastrophe" }
497.0 "Gravitational Wave" Ability { id: "2372", source: "Catastrophe" }
499.0 "Paranormal Wave 1" Ability { id: "2370", source: "Catastrophe" }
507.0 "Antilight (ground)" Ability { id: "2361", source: "Catastrophe" }
514.0 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
519.0 "Paranormal Wave 2" Ability { id: "2370", source: "Catastrophe" }
531.0 "Evilsphere" Ability { id: "2371", source: "Catastrophe" }
538.0 "Paranormal Wave 3" Ability { id: "2370", source: "Catastrophe" }
548.0 "Gravitational Manipulation" Ability { id: "2363", source: "Catastrophe" }
550.0 "Gravitational Distortion" Ability { id: "2369", source: "Catastrophe" }
555.0 "Gravitational Explosion" Ability { id: "2367", source: "Catastrophe" }
562.0 "Antilight (ground)" Ability { id: "2361", source: "Catastrophe" }
568.0 "Tremblor" #Ability { id: "2373", source: "Catastrophe" }
568.5 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
570.5 "Tremblor" #Ability { id: "2373", source: "Catastrophe" }
579.0 "Earthquake" Ability { id: "2374", source: "Catastrophe" }
587.0 "Gravitational Wave" Ability { id: "2372", source: "Catastrophe" }
600.0 "Gravitational Collapse" Ability { id: "235D", source: "Catastrophe" }
600.0 "-100 Gs" Ability { id: "235E", source: "Catastrophe" }
610.0 "Death's Gaze" Ability { id: "236F", source: "Catastrophe" }
615.0 "Antilight (ground)" Ability { id: "2361", source: "Catastrophe" }
621.0 "Tremblor" #Ability { id: "2373", source: "Catastrophe" }
621.5 "100 Gs" Ability { id: "2355", source: "Catastrophe" }
623.5 "Tremblor" #Ability { id: "2373", source: "Catastrophe" }
632.0 "Earthquake" Ability { id: "2374", source: "Catastrophe" }
633.3 "--sync--" StartsUsing { id: "25A2", source: "Catastrophe" }
643.3 "Gravitational Wave Enrage" Ability { id: "25A2", source: "Catastrophe" }`);__add("04-sb/raid/o2s.ts",o2s_default);})();
