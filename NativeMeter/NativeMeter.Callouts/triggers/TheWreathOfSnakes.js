(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"TheWreathOfSnakes",zoneId:zone_id_default.TheWreathOfSnakes,timelineFile:"seiryu.txt",timelineTriggers:[{id:"Seiryu Line Stack",regex:/Forbidden Arts/,beforeSeconds:1,suppressSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"line stack",de:"Linien-Stack",fr:"Packez-vous en ligne",ja:"スタック",cn:"直线分摊",ko:"직선 쉐어",tc:"直線分攤"}}}],triggers:[{id:"Seiryu Fifth Element",type:"StartsUsing",netRegex:{source:"Seiryu",id:"37FE",capture:!1},response:Responses.aoe()},{id:"Seiryu Serpent-Eye Sigil",type:"StartsUsing",netRegex:{source:"Seiryu",id:"3A08",capture:!1},response:Responses.getIn()},{id:"Seiryu Onmyo Sigil",type:"StartsUsing",netRegex:{source:"Seiryu",id:"3A07",capture:!1},response:Responses.getOut()},{id:"Seiryu Infirm Soul",type:"StartsUsing",netRegex:{source:"Seiryu",id:"37FD"},response:Responses.tankBuster()},{id:"Seiryu Serpent Ascending Towers",type:"Ability",netRegex:{source:"Seiryu",id:"3C25",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Towers",de:"Türme nehmen",fr:"Prenez les tours",ja:"塔を踏む",cn:"踩塔",ko:"장판 하나씩 들어가기",tc:"踩塔"}}},{id:"Seiryu Serpent Descending",type:"HeadMarker",netRegex:{id:"00A9"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Seiryu Blue Bolt",type:"Tether",netRegex:{source:"Ao-No-Shiki",id:"0011"},delaySeconds:.5,infoText:(data,matches,output)=>{if(!data.redRush?.includes(data.me))return matches.target===data.me?output.stackOnYou():output.stackOnPlayer({player:data.party.member(matches.target)})},run:data=>delete data.redRush,outputStrings:{stackOnPlayer:outputs_default.stackOnPlayer,stackOnYou:outputs_default.stackOnYou}},{id:"Seiryu Red Rush",type:"Tether",netRegex:{source:"Aka-No-Shiki",id:"0011"},alertText:(data,matches,output)=>{if(!data.redRush?.includes(data.me)&&data.me===matches.target)return output.text()},run:(data,matches)=>(data.redRush??(data.redRush=[])).push(matches.target),outputStrings:{text:{en:"Point Knockback Tether Outside",de:"Rückstoß-Verbindung nach draußen zeigen",fr:"Orientez les liens de poussée vers l'extérieur",cn:"将击退连线指向场外",ko:"외곽으로 유도하기",tc:"將擊退連線指向場外"}}},{id:"Seiryu Kanabo",type:"Tether",netRegex:{source:"Iwa-No-Shiki",id:"0011"},condition:conditions_default.targetIsYou(),suppressSeconds:1,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Point Cleave Tether Outside",de:"Cleave nach draußen zeigen",fr:"Orientez les liens de cleave vers l'extérieur",cn:"将顺劈连线指向场外",ko:"선 구석으로 유도하기",tc:"將順劈連線指向場外"}}},{id:"Seiryu Handprint East",type:"Ability",netRegex:{source:"Yama-No-Shiki",id:"37E5",capture:!1},response:Responses.goEast()},{id:"Seiryu Handprint West",type:"Ability",netRegex:{source:"Yama-No-Shiki",id:"37E6",capture:!1},response:Responses.goWest()}],timelineReplace:[{locale:"en",replaceText:{"Onmyo Sigil / Serpent-Eye Sigil":"Onmyo / Serpent-Eye Sigil","Serpent-Eye Sigil / Onmyo Sigil":"Serpent-Eye / Onmyo Sigil"}},{locale:"de",replaceSync:{"Aka-No-Shiki":"Aka no Shiki","Ao-No-Shiki":"Ao no Shiki","Blue Orochi":"blau(?:e|er|es|en) Orochi","Iwa-No-Shiki":"Iwa no Shiki",Seiryu:"Seiryu","Ten-No-Shiki":"Ten no Shiki","Yama-No-Shiki":"Yama no Shiki"},replaceText:{"100-Tonze Swing":"100-Tonzen-Schwung","Blue Bolt":"Blauer Blitz","Coursing River":"Woge der Schlange","Doro-No-Shiki":"Doro no Shiki","Dragon's Wake":"Erwachen des Drachen","Fifth Element":"Fünftes Element","Forbidden Arts":"Verbotene Künste","Force Of Nature":"Naturgewalt","Fortune-Blade Sigil":"Glücksklingen-Siegel",Handprint:"Handabdruck","Infirm Soul":"Kraftlose Seele",Kanabo:"Kanabo","Kuji-Kiri":"Kuji-kiri","Numa-No-Shiki":"Numa no Shiki","Onmyo Sigil":"Onmyo-Siegel","Red Rush":"Roter Ansturm","Serpent Ascending":"Aufstieg der Schlange","Serpent Descending":"Niedergang der Schlange","Serpent's Fang":"Schlangengiftzahn","Serpent-Eye Sigil":"Siegel des Schlangenauges","Strength Of Spirit":"Stärke des Geistes","Summon Shiki":"Shiki-Beschwörung","Yama-Kagura":"Yamakagura"}},{locale:"fr",replaceSync:{"Aka-No-Shiki":"shiki écarlate","Ao-No-Shiki":"shiki céruléen","Blue Orochi":"orochi azur","Iwa-No-Shiki":"shiki rocailleux",Seiryu:"Seiryû","Ten-No-Shiki":"shiki céleste","Yama-No-Shiki":"shiki montagneux"},replaceText:{"100-Tonze Swing":"Swing de 100 tonz","Blue Bolt":"Percée bleue","Coursing River":"Vague de serpents","Doro-No-Shiki":"shiki fangeux","Dragon's Wake":"Ascension draconique","Fifth Element":"Cinq éléments","Forbidden Arts":"Lame interdite","Force Of Nature":"Main écrasante","Fortune-Blade Sigil":"Lame solaire",Handprint:"Main lourde","Infirm Soul":"Onde d'amertume",Kanabo:"Massue démoniaque","Kuji-Kiri":"Kuji-kiri","Numa-No-Shiki":"shiki uligineux","Onmyo Sigil":"Onmyo","Red Rush":"Percée rouge","Serpent Ascending":"Dragon levant","Serpent Descending":"Serpent couchant","Serpent's Fang":"Dent de serpent","Serpent-Eye Sigil":"Œil de serpent","Strength Of Spirit":"Chakra","Summon Shiki":"Invocation de shiki","Yama-Kagura":"Yama-kagura"}},{locale:"ja",replaceSync:{"Aka-No-Shiki":"紅の式鬼","Ao-No-Shiki":"蒼の式鬼","Blue Orochi":"青のオロチ","Iwa-No-Shiki":"岩の式鬼",Seiryu:"青龍","Ten-No-Shiki":"天の式鬼","Yama-No-Shiki":"山の式鬼"},replaceText:{"100-Tonze Swing":"100トンズ・スイング","Blue Bolt":"青の突進","Coursing River":"蛇崩","Doro-No-Shiki":"泥の式鬼","Dragon's Wake":"雲蒸龍変","Fifth Element":"陰陽五行","Forbidden Arts":"刀禁呪","Force Of Nature":"大圧殺","Fortune-Blade Sigil":"陽の刀印",Handprint:"圧殺掌","Infirm Soul":"虚証弾",Kanabo:"鬼に金棒","Kuji-Kiri":"九字切り","Numa-No-Shiki":"沼の式鬼","Onmyo Sigil":"陰陽の印","Red Rush":"赤の突進","Serpent Ascending":"登り龍","Serpent Descending":"降り蛇","Serpent's Fang":"蛇牙","Serpent-Eye Sigil":"蛇眼の印","Strength Of Spirit":"霊気","Summon Shiki":"式鬼召喚","Yama-Kagura":"山神楽"}},{locale:"cn",replaceSync:{"Aka-No-Shiki":"红之式鬼","Ao-No-Shiki":"苍之式鬼","Blue Orochi":"青之大蛇","Iwa-No-Shiki":"岩之式鬼",Seiryu:"青龙","Ten-No-Shiki":"天之式鬼","Yama-No-Shiki":"山之式鬼"},replaceText:{"100-Tonze Swing":"百吨回转","Blue Bolt":"青突进","Coursing River":"蛇崩","Doro-No-Shiki":"泥之式鬼","Dragon's Wake":"云蒸龙变","Fifth Element":"阴阳五行","Forbidden Arts":"刀禁咒","Force Of Nature":"大压杀","Fortune-Blade Sigil":"阳之刀印",Handprint:"压杀掌","Infirm Soul":"虚证弹",Kanabo:"如虎添翼","Kuji-Kiri":"九字切","Numa-No-Shiki":"沼之式鬼","Onmyo Sigil":"阴阳之印","Red Rush":"赤突进","Serpent Ascending":"升龙","Serpent Descending":"降蛇","Serpent's Fang":"蛇牙","Serpent-Eye Sigil":"蛇眼之印","Strength Of Spirit":"灵气","Summon Shiki":"式鬼召唤","Yama-Kagura":"山神乐"}},{locale:"tc",replaceSync:{"Aka-No-Shiki":"紅之式鬼","Ao-No-Shiki":"蒼之式鬼","Blue Orochi":"青之大蛇","Iwa-No-Shiki":"岩之式鬼",Seiryu:"青龍","Ten-No-Shiki":"天之式鬼","Yama-No-Shiki":"山之式鬼"},replaceText:{"100-Tonze Swing":"百噸迴轉","Blue Bolt":"青突進","Coursing River":"蛇崩","Doro-No-Shiki":"泥之式鬼","Dragon's Wake":"雲蒸龍變","Fifth Element":"陰陽五行","Forbidden Arts":"刀禁咒","Force Of Nature":"大壓殺","Fortune-Blade Sigil":"陽之刀印",Handprint:"壓殺掌","Infirm Soul":"虛證彈",Kanabo:"如虎添翼","Kuji-Kiri":"九字切","Numa-No-Shiki":"沼之式鬼","Onmyo Sigil":"陰陽之印","Red Rush":"赤突進","Serpent Ascending":"升龍","Serpent Descending":"降蛇","Serpent's Fang":"蛇牙","Serpent-Eye Sigil":"蛇眼之印","Strength Of Spirit":"靈氣","Summon Shiki":"式鬼召喚","Yama-Kagura":"山神樂"}},{locale:"ko",replaceSync:{"Aka-No-Shiki":"붉은 사역귀","Ao-No-Shiki":"푸른 사역귀","Blue Orochi":"푸른 이무기","Iwa-No-Shiki":"바위 사역귀",Seiryu:"청룡","Ten-No-Shiki":"하늘 사역귀","Yama-No-Shiki":"산 사역귀"},replaceText:{"100-Tonze Swing":"100톤즈 휘두르기","Blue Bolt":"푸른 돌진","Coursing River":"뱀의 행진","Doro-No-Shiki":"진흙 사역귀","Dragon's Wake":"운증용변","Fifth Element":"음양오행","Forbidden Arts":"금단의 주술검","Force Of Nature":"대압살","Fortune-Blade Sigil":"양의 칼",Handprint:"압살장","Infirm Soul":"허증탄",Kanabo:"도깨비 방망이","Kuji-Kiri":"구자호신법","Numa-No-Shiki":"늪 사역귀","Onmyo Sigil":"음양의 인","Red Rush":"붉은 돌진","Serpent Ascending":"승천하는 용","Serpent Descending":"강림하는 뱀","Serpent's Fang":"뱀송곳니","Serpent-Eye Sigil":"뱀눈의 인","Strength Of Spirit":"영기","Summon Shiki":"사역귀 소환","Yama-Kagura":"산타령"}}]},seiryu_default=triggerSet;__add("04-sb/trial/seiryu.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
12.7 "Fifth Element" Ability { id: "37FE", source: "Seiryu" } window 13,10
24.8 "Infirm Soul" Ability { id: "37FD", source: "Seiryu" }
33.1 "--sync--" Ability { id: "37D5", source: "Seiryu" }
39.8 "Onmyo Sigil / Serpent-Eye Sigil" Ability { id: "3A0[78]", source: "Seiryu" }
52.9 "Serpent Descending" Ability { id: "3804", source: "Seiryu" }
54.1 "--sync--" Ability { id: "37D5", source: "Seiryu" }
60.8 "Serpent-Eye Sigil / Onmyo Sigil" Ability { id: "3A0[78]", source: "Seiryu" }
62.9 "--sync--" Ability { id: "37C4", source: "Seiryu" }
69.3 "Kuji-Kiri" Ability { id: "37E1", source: "Seiryu" }
71.8 "Fortune-Blade Sigil" Ability { id: "3806", source: "Seiryu" }
88.6 "Summon Shiki" Ability { id: "37CE", source: "Seiryu" }
90.7 "--untargetable--"
90.7 "--sync--" Ability { id: "37C4", source: "Seiryu" } window 20,50
95.7 "--sync--" Ability { id: "37EF", source: "Ao-No-Shiki" }
100.7 "--sync--" Ability { id: "37EC", source: "Iwa-No-Shiki" }
101.7 "Red Rush" Ability { id: "3C1D", source: "Aka-No-Shiki" }
101.7 "Blue Bolt" Ability { id: "3C1C", source: "Ao-No-Shiki" }
106.5 "100-Tonze Swing" Ability { id: "3C1E", source: "Iwa-No-Shiki" }
107.4 "3x Doro-No-Shiki"
107.4 "1x Numa-No-Shiki"
112.7 "Yama-Kagura" Ability { id: "3813", source: "Ten-No-Shiki" }
118.8 "Kanabo" Ability { id: "3C1F", source: "Iwa-No-Shiki" }
123.8 "3x Doro-No-Shiki"
123.8 "1x Numa-No-Shiki"
200.0 "--sync--" StartsUsing { id: "37C9", source: "Seiryu" } window 200,0
205.0 "Strength Of Spirit" Ability { id: "37C9", source: "Seiryu" }
208.1 "--sync--" Ability { id: "37CA", source: "Seiryu" }
232.1 "Dragon's Wake" Ability { id: "3800", source: "Seiryu" }
234.6 "--targetable--"
234.7 "--sync--" Ability { id: "37C4", source: "Seiryu" }
243.9 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
251.9 "Coursing River" Ability { id: "37F5", source: "Blue Orochi" }
262.0 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
270.0 "Coursing River" Ability { id: "37F5", source: "Blue Orochi" }
271.2 "Forbidden Arts 1" Ability { id: "37C5", source: "Seiryu" }
278.6 "Forbidden Arts 2" Ability { id: "3C72", source: "Seiryu" }
283.7 "Summon Shiki" Ability { id: "37CF", source: "Seiryu" }
293.8 "Handprint" Ability { id: "37E[56]", source: "Yama-No-Shiki" }
302.0 "Handprint" Ability { id: "37E[56]", source: "Yama-No-Shiki" }
309.8 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
310.1 "Handprint" Ability { id: "37E[56]", source: "Yama-No-Shiki" }
318.2 "Force Of Nature" Ability { id: "37E9", source: "Yama-No-Shiki" }
334.1 "--sync--" Ability { id: "37D5", source: "Seiryu" }
340.7 "Onmyo Sigil / Serpent-Eye Sigil" Ability { id: "3A0[78]", source: "Seiryu" }
342.9 "--sync--" Ability { id: "37C4", source: "Seiryu" }
349.0 "Serpent Descending" Ability { id: "3804", source: "Seiryu" }
349.7 "Kuji-Kiri" Ability { id: "37E1", source: "Seiryu" }
352.2 "Fortune-Blade Sigil" Ability { id: "3806", source: "Seiryu" }
356.8 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
370.0 "Infirm Soul" Ability { id: "37FD", source: "Seiryu" }
376.1 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
387.3 "Summon Shiki" Ability { id: "37CD", source: "Seiryu" }
393.4 "--sync--" Ability { id: "37EC", source: "Iwa-No-Shiki" }
394.6 "--sync--" Ability { id: "37D5", source: "Seiryu" }
399.2 "100-Tonze Swing" Ability { id: "3C1E", source: "Iwa-No-Shiki" }
401.2 "Onmyo Sigil / Serpent-Eye Sigil" Ability { id: "3A0[78]", source: "Seiryu" }
411.5 "Kanabo" Ability { id: "3C1F", source: "Iwa-No-Shiki" }
415.3 "--sync--" Ability { id: "37EF", source: "Ao-No-Shiki" }
421.3 "Red Rush" Ability { id: "3C1D", source: "Aka-No-Shiki" }
421.3 "Blue Bolt" Ability { id: "3C1C", source: "Ao-No-Shiki" }
424.4 "--sync--" Ability { id: "37C4", source: "Seiryu" }
429.3 "Serpent Descending" Ability { id: "3804", source: "Seiryu" }
430.3 "Yama-Kagura" Ability { id: "3813", source: "Ten-No-Shiki" }
431.0 "Kuji-Kiri" Ability { id: "37E1", source: "Seiryu" }
433.5 "Fortune-Blade Sigil" Ability { id: "3806", source: "Seiryu" }
443.2 "Handprint" Ability { id: "37E[56]", source: "Yama-No-Shiki" }
448.1 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
451.4 "Handprint" Ability { id: "37E[56]", source: "Yama-No-Shiki" }
456.2 "Coursing River" Ability { id: "37F5", source: "Blue Orochi" }
459.5 "Handprint" Ability { id: "37E[56]", source: "Yama-No-Shiki" }
467.7 "Force Of Nature" Ability { id: "37E9", source: "Yama-No-Shiki" }
470.2 "Serpent Ascending" Ability { id: "3C25", source: "Seiryu" }
480.4 "Serpent's Fang" Ability { id: "3A8C", source: "Seiryu" }
484.4 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
498.7 "--sync--" Ability { id: "37C4", source: "Seiryu" }
505.2 "Kuji-Kiri" Ability { id: "37E1", source: "Seiryu" }
505.6 "Serpent Descending" Ability { id: "3804", source: "Seiryu" }
507.7 "Fortune-Blade Sigil" Ability { id: "3806", source: "Seiryu" }
508.4 "--sync--" Ability { id: "37D5", source: "Seiryu" }
515.0 "Onmyo Sigil / Serpent-Eye Sigil" Ability { id: "3A0[78]", source: "Seiryu" }
524.1 "Infirm Soul" Ability { id: "37FD", source: "Seiryu" }
530.2 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
540.4 "--sync--" Ability { id: "37C4", source: "Seiryu" }
547.6 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
555.7 "Coursing River" Ability { id: "37F5", source: "Blue Orochi" }
558.8 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
565.9 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
573.9 "Coursing River" Ability { id: "37F5", source: "Blue Orochi" }
575.1 "Forbidden Arts" Ability { id: "37C5", source: "Seiryu" }
582.4 "Forbidden Arts" Ability { id: "3C72", source: "Seiryu" }
588.5 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
595.6 "Fifth Element" Ability { id: "37FE", source: "Seiryu" }
610.8 "Summon Shiki" Ability { id: "37CD", source: "Seiryu" } window 100,100 jump 387.3
616.9 "--sync--" #Ability { id: "37EC", source: "Iwa-No-Shiki" }
618.1 "--sync--" #Ability { id: "37D5", source: "Seiryu" }
622.7 "100-Tonze Swing" #Ability { id: "3C1E", source: "Iwa-No-Shiki" }
624.7 "Onmyo Sigil / Serpent-Eye Sigil" #ync /:Seiryu:3A0[78]:/
635.0 "Kanabo" #Ability { id: "3C1F", source: "Iwa-No-Shiki" }
638.8 "--sync--" #Ability { id: "37EF", source: "Ao-No-Shiki" }`);__add("04-sb/trial/seiryu.ts",seiryu_default);})();
