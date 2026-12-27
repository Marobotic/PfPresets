(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"DeltascapeV20",zoneId:zone_id_default.DeltascapeV20,timelineFile:"o2n.txt",timelineTriggers:[{id:"O2N Paranormal Wave",regex:/Paranormal Wave/,beforeSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"O2N Levitation Gain",type:"GainsEffect",netRegex:{effectId:"556"},condition:conditions_default.targetIsYou(),run:data=>data.levitating=!0},{id:"O2N Levitation Lose",type:"LosesEffect",netRegex:{effectId:"556"},condition:conditions_default.targetIsYou(),run:data=>data.levitating=!1},{id:"O2N Gravitational Manipulation Stack",type:"HeadMarker",netRegex:{id:"0071"},alertText:(data,matches,output)=>data.me===matches.target?output.stackMarkerOnYou():output.stackOn({player:data.party.member(matches.target)}),outputStrings:{stackMarkerOnYou:{en:"Stack marker on YOU",de:"Sammeln Marker auf DIR",fr:"Marqueur de package sur VOUS",ja:"自分に集合",cn:"分摊点名",ko:"쉐어징 대상자",tc:"分攤點名"},stackOn:outputs_default.stackOnPlayer}},{id:"O2N Gravitational Manipulation Float",type:"HeadMarker",netRegex:{id:"0071"},condition:(data,matches)=>!data.levitating&&conditions_default.targetIsNotYou()(data,matches),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Levitate",de:"Schweben",fr:"Lévitation",ja:"浮上",cn:"浮空",ko:"공중부양",tc:"浮空"}}},{id:"O2N Evilsphere",type:"StartsUsing",netRegex:{id:"250F",source:"Catastrophe"},response:Responses.tankBuster()},{id:"O2N -100Gs",type:"StartsUsing",netRegex:{id:"24FF",source:"Catastrophe",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"-100 Gs: Go north/south",de:"-100G: Nach Norden/Süden",fr:"Gravité -100 : Allez au nord/sud",ja:"-100 G: 北/南へ",cn:"去上/下半场边缘",ko:"중력 마이너스 100: 남/북쪽으로",tc:"去北/南半場邊緣"}}},{id:"O2N Demon Eye",type:"StartsUsing",netRegex:{id:"250D",source:"Catastrophe",capture:!1},response:Responses.lookAway()},{id:"O2N Earthquake",type:"StartsUsing",netRegex:{id:"2512",source:"Catastrophe",capture:!1},alertText:(data,_matches,output)=>{if(!data.levitating)return output.levitate()},infoText:(data,_matches,output)=>{if(data.levitating)return output.earthquake()},outputStrings:{earthquake:{en:"Earthquake",de:"Erdbeben",fr:"Grand séisme",ja:"地震",cn:"地震",ko:"대지진",tc:"地震"},levitate:{en:"Levitate",de:"Schweben",fr:"Lévitation",ja:"浮上",cn:"浮空",ko:"공중부양",tc:"浮空"}}},{id:"O2N Gravitational Wave",type:"StartsUsing",netRegex:{id:"2510",source:"Catastrophe",capture:!1},response:Responses.aoe()},{id:"O2N Six Fulms Under",type:"GainsEffect",netRegex:{effectId:"237"},condition:conditions_default.targetIsYou(),delaySeconds:5,suppressSeconds:10,alertText:(data,_matches,output)=>{if(!data.levitating)return output.levitate()},infoText:(data,_matches,output)=>{if(data.levitating)return output.sixFulmsUnder()},tts:(_data,_matches,output)=>output.float(),outputStrings:{sixFulmsUnder:{en:"6 Fulms Under",de:"Versinkend",fr:"Enfoncement",ja:"沈下",cn:"下陷",ko:"하강",tc:"下陷"},levitate:{en:"Levitate",de:"Schweben",fr:"Lévitation",ja:"浮上",cn:"浮空",ko:"공중부양",tc:"浮空"},float:{en:"float",de:"schweben",fr:"Flottez",ja:"浮上",cn:"浮空",ko:"공중부양",tc:"浮空"}}},{id:"O2N Antilight",type:"StartsUsing",netRegex:{id:"2502",source:"Catastrophe",capture:!1},preRun:data=>data.antiCounter??(data.antiCounter=0),durationSeconds:data=>data.antiCounter===0&&data.levitating?3:8,alertText:(data,_matches,output)=>data.antiCounter===0?data.levitating?void 0:output.levitate():data.antiCounter&&data.antiCounter%3===1?output.goCenterAndDontLevitate():output.dontLevitate(),infoText:(data,_matches,output)=>{if(data.antiCounter===0&&data.levitating)return output.antilight()},run:data=>{data.antiCounter=(data.antiCounter??0)+1,data.antiCounter+=1},outputStrings:{antilight:{en:"Antilight",de:"Dunkellicht",fr:"Lumière obscure",ja:"暗黒光",cn:"暗黑光",ko:"암흑광",tc:"暗黑光"},levitate:{en:"Levitate",de:"Levitation",fr:"Lévitation",ja:"浮上",cn:"浮空",ko:"공중부양",tc:"浮空"},goCenterAndDontLevitate:{en:"Go center and don't levitate",de:"Geh in die Mitte und nicht schweben",fr:"Allez au centre et pas de lévitation",ja:"中央に浮かばず集合",cn:"中间集合不要浮空",ko:"공중부양 하지않고 가운데로",tc:"中間集合不要浮空"},dontLevitate:{en:"Don't levitate",de:"Nicht schweben",fr:"Pas de lévitation",ja:"浮上はしない",cn:"不要浮空",ko:"공중부양 하지않기",tc:"不要浮空"}}}],timelineReplace:[{locale:"de",replaceSync:{"Potent Petrosphere":"Petrosphäre I","(?<! )Petrosphere":"Petrosphäre II","Fleshy Member":"Tentakel",Catastrophe:"Katastroph"},replaceText:{Tremblor:"Erschütterung","Paranormal Wave":"Paranormale Welle","Maniacal Probe":"Tentakeltanz","Main Quake":"Hauptbeben","Gravitational Wave":"Gravitationswelle","Gravitational Manipulation":"Schwerkraftmanipulation","Gravitational Explosion":"Gravitationsknall","Gravitational Distortion":"Massenverzerrung","(?<! )Explosion":"Explosion",Evilsphere:"Sphäre des Bösen",Erosion:"Erosion",Epicenter:"Epizentrum",Earthquake:"Erdbeben","Demon Eye":"Dämonenauge",Antilight:"Dunkles Licht","(?<!-)100 Gs":"100 G","-100 Gs":"Minus 100 G"}},{locale:"fr",replaceSync:{"Potent Petrosphere":"super pétrosphère","(?<! )Petrosphere":"pétrosphère","Fleshy Member":"tentacule",Catastrophe:"Catastrophe"},replaceText:{Tremblor:"Tremblement de terre","Paranormal Wave":"Onde maudite","Maniacal Probe":"Farandole de tentacules","Main Quake":"Secousse principale","Gravitational Wave":"Onde gravitationnelle","Gravitational Manipulation":"Manipulation gravitationnelle","Gravitational Explosion":"Explosion gravitationnelle","Gravitational Distortion":"Distorsion gravitationnelle","(?<! )Explosion":"Explosion",Evilsphere:"Sphère démoniaque",Erosion:"Érosion",Epicenter:"Épicentre",Earthquake:"Grand séisme","Demon Eye":"Œil diabolique",Antilight:"Lumière obscure","(?<!-)100 Gs":"Gravité 100","-100 Gs":"Gravité -100"}},{locale:"ja",replaceSync:{"Potent Petrosphere":"ペトロスフィアII","(?<! )Petrosphere":"ペトロスフィアI","Fleshy Member":"触手",Catastrophe:"カタストロフィー"},replaceText:{Tremblor:"地震","Paranormal Wave":"呪詛波","Maniacal Probe":"触手乱舞","Main Quake":"本震","Gravitational Wave":"重力波","Gravitational Manipulation":"重力操作","Gravitational Explosion":"重力爆発","Gravitational Distortion":"重力歪曲","(?<! )Explosion":"爆散",Evilsphere:"イビルスフィア",Erosion:"浸食",Epicenter:"震源生成",Earthquake:"大地震","Demon Eye":"悪魔の瞳",Antilight:"暗黒光","(?<!-)100 Gs":"重力100","-100 Gs":"重力マイナス100"}},{locale:"cn",replaceSync:{"Potent Petrosphere":"石化球II","(?<! )Petrosphere":"石化球I","Fleshy Member":"触手",Catastrophe:"灾变者"},replaceText:{Tremblor:"地震","Paranormal Wave":"诅咒波","Maniacal Probe":"触手乱舞","Main Quake":"主震","Gravitational Wave":"重力波","Gravitational Manipulation":"重力操纵","Gravitational Explosion":"重力爆发","Gravitational Distortion":"重力扭曲","(?<! )Explosion":"爆炸",Evilsphere:"邪球",Erosion:"侵入",Epicenter:"震源制造",Earthquake:"大地震","Demon Eye":"恶魔之瞳",Antilight:"暗黑光","(?<!-)100 Gs":"重力100","-100 Gs":"重力-100"}},{locale:"tc",replaceSync:{"Potent Petrosphere":"石化球II","(?<! )Petrosphere":"石化球I","Fleshy Member":"觸手",Catastrophe:"災變者"},replaceText:{Tremblor:"地震","Paranormal Wave":"詛咒波","Maniacal Probe":"觸手亂舞","Main Quake":"主震","Gravitational Wave":"重力波","Gravitational Manipulation":"重力操縱","Gravitational Explosion":"重力爆發","Gravitational Distortion":"重力扭曲","(?<! )Explosion":"爆炸",Evilsphere:"邪球",Erosion:"侵入",Epicenter:"震源製造",Earthquake:"大地震","Demon Eye":"惡魔之瞳",Antilight:"暗黑光","(?<!-)100 Gs":"重力100","-100 Gs":"重力-100"}},{locale:"ko",replaceSync:{"Potent Petrosphere":"석화 구체 II","(?<! )Petrosphere":"석화 구체 I","Fleshy Member":"촉수",Catastrophe:"카타스트로피"},replaceText:{Tremblor:"지진","Paranormal Wave":"저주 파동","Maniacal Probe":"촉수 난무","Main Quake":"본진","Gravitational Wave":"중력파","Gravitational Manipulation":"중력 조작","Gravitational Explosion":"중력 폭발","Gravitational Distortion":"중력 왜곡","(?<! )Explosion":"폭산",Evilsphere:"악의 세력권",Erosion:"침식",Epicenter:"진원 생성",Earthquake:"대지진","Demon Eye":"악마의 눈동자",Antilight:"암흑광","(?<!-)100 Gs":"중력 100","-100 Gs":"중력 -100"}}]},o2n_default=triggerSet;__add("04-sb/raid/o2n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
5.6 "Tremblor" Ability { id: "2511", source: "Catastrophe" } window 5.6,2
9.2 "Tremblor" Ability { id: "2511", source: "Catastrophe" }
17.8 "Earthquake" Ability { id: "2512", source: "Catastrophe" }
25.0 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
32.1 "Evilsphere" Ability { id: "250F", source: "Catastrophe" }
37.3 "Gravitational Distortion" Ability { id: "250A", source: "Catastrophe" }
53.4 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
65.5 "Gravitational Manipulation" Ability { id: "2504", source: "Catastrophe" }
72.7 "Gravitational Explosion" Ability { id: "2506", source: "Catastrophe" }
79.7 "Paranormal Wave" Ability { id: "250E", source: "Catastrophe" }
87.8 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
98.0 "Maniacal Probe" Ability { id: "258F", source: "Catastrophe" }
104.1 "Erosion" Ability { id: "2590", source: "Fleshy Member" } window 30,30
108.2 "Epicenter" Ability { id: "24A2", source: "Catastrophe" }
116.3 "Gravitational Wave" Ability { id: "2510", source: "Catastrophe" }
126.3 "Main Quake" Ability { id: "24A5", source: "Catastrophe" }
133.4 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
141.5 "Antilight" Ability { id: "2502", source: "Catastrophe" }
153.6 "Demon Eye" Ability { id: "250D", source: "Catastrophe" }
154.6 "Explosion" Ability { id: "2513", source: "Petrosphere" }
156.8 "Paranormal Wave" Ability { id: "250E", source: "Catastrophe" }
165.9 "Evilsphere" Ability { id: "250F", source: "Catastrophe" }
171.1 "Paranormal Wave" Ability { id: "250E", source: "Catastrophe" }
179.3 "Antilight" Ability { id: "2502", source: "Catastrophe" }
189.4 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
192.5 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
199.6 "Demon Eye" Ability { id: "250D", source: "Catastrophe" }
207.8 "Maniacal Probe" Ability { id: "258F", source: "Catastrophe" }
213.9 "Erosion" Ability { id: "2590", source: "Fleshy Member" } window 30,30
218.0 "Epicenter" Ability { id: "24A2", source: "Catastrophe" }
236.2 "Main Quake" Ability { id: "24A5", source: "Catastrophe" }
243.1 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
257.3 " -100 Gs" Ability { id: "24FF", source: "Catastrophe" }
264.8 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
268.4 "Gravitational Wave" Ability { id: "2510", source: "Catastrophe" } window 30,30
280.5 "Evilsphere" Ability { id: "250F", source: "Catastrophe" }
290.7 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
298.8 "Antilight" Ability { id: "2502", source: "Catastrophe" }
308.0 "Gravitational Distortion" Ability { id: "250A", source: "Catastrophe" }
312.0 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
329.1 "Maniacal Probe" Ability { id: "258F", source: "Catastrophe" }
335.2 "Erosion" Ability { id: "2590", source: "Fleshy Member" }
339.2 "Epicenter" Ability { id: "24A2", source: "Catastrophe" }
344.3 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
354.5 "Demon Eye" Ability { id: "250D", source: "Catastrophe" }
357.4 "Main Quake" Ability { id: "24A5", source: "Catastrophe" }
362.7 "Gravitational Wave" Ability { id: "2510", source: "Catastrophe" } window 30,30
372.8 "Antilight" Ability { id: "2502", source: "Catastrophe" }
379.9 "Tremblor" Ability { id: "2511", source: "Catastrophe" }
383.6 "Tremblor" Ability { id: "2511", source: "Catastrophe" }
386.0 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
392.3 "Earthquake" Ability { id: "2512", source: "Catastrophe" } window 30,30
400.5 "Gravitational Wave" Ability { id: "2510", source: "Catastrophe" }
410.6 "Antilight" Ability { id: "2502", source: "Catastrophe" }
415.7 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
423.7 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
425.8 "Demon Eye" Ability { id: "250D", source: "Catastrophe" } window 30,30
441.0 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
449.1 "Antilight" Ability { id: "2502", source: "Catastrophe" }
458.3 "Gravitational Distortion" Ability { id: "250A", source: "Catastrophe" }
462.3 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
479.4 "Maniacal Probe" Ability { id: "258F", source: "Catastrophe" }
485.5 "Erosion" Ability { id: "2590", source: "Fleshy Member" }
489.5 "Epicenter" Ability { id: "24A2", source: "Catastrophe" }
494.7 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
504.9 "Demon Eye" Ability { id: "250D", source: "Catastrophe" }
507.8 "Main Quake" Ability { id: "24A5", source: "Catastrophe" } window 30,30
513.1 "Gravitational Wave" Ability { id: "2510", source: "Catastrophe" } window 30,30
523.2 "Antilight" Ability { id: "2502", source: "Catastrophe" }
530.3 "Tremblor" Ability { id: "2511", source: "Catastrophe" }
534.0 "Tremblor" Ability { id: "2511", source: "Catastrophe" }
536.4 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
542.7 "Earthquake" Ability { id: "2512", source: "Catastrophe" } window 30,30
550.9 "Gravitational Wave" Ability { id: "2510", source: "Catastrophe" }
561.0 "Antilight" Ability { id: "2502", source: "Catastrophe" }
566.1 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
574.1 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
576.2 "Demon Eye" Ability { id: "250D", source: "Catastrophe" } window 30,30
591.4 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
599.5 "Antilight" Ability { id: "2502", source: "Catastrophe" }
608.7 "Gravitational Distortion" Ability { id: "250A", source: "Catastrophe" } window 30,30
612.7 "Explosion" Ability { id: "2503", source: "Potent Petrosphere" }
629.8 "Maniacal Probe" Ability { id: "258F", source: "Catastrophe" }
635.9 "Erosion" Ability { id: "2590", source: "Fleshy Member" }
639.9 "Epicenter" Ability { id: "24A2", source: "Catastrophe" }
645.1 "100 Gs" Ability { id: "24FB", source: "Catastrophe" }
655.3 "Demon Eye" Ability { id: "250D", source: "Catastrophe" } window 30,30
658.2 "Main Quake" Ability { id: "24A5", source: "Catastrophe" } jump 507.8
663.5 "Gravitational Wave"
673.6 "Antilight"
680.7 "Tremblor"
684.4 "Tremblor"
686.8 "Explosion"
693.1 "Earthquake"`);__add("04-sb/raid/o2n.ts",o2n_default);})();
