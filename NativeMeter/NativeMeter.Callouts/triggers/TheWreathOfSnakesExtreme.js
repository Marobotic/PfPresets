(()=>{var m=__shared["resources/outputs"],outputs_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/util"],util_default=m3.default,{Directions,allJobs,casterDpsJobs,craftingJobs,dpsJobs,gatheringJobs,getSortDirectionsClockwiseFunction,getSortPointsClockwiseFunction,healerJobs,limitedJobs,meleeDpsJobs,rangedDpsJobs,tankJobs}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"TheWreathOfSnakesExtreme",zoneId:zone_id_default.TheWreathOfSnakesExtreme,timelineFile:"seiryu-ex.txt",timelineTriggers:[{id:"SeiryuEx Split Group",regex:/Forbidden Arts 1/,beforeSeconds:4,response:Responses.healerGroups()},{id:"SeiryuEx Line Stack",regex:/Forbidden Arts$/,beforeSeconds:1,suppressSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.stackMarker}},{id:"SeiryuEx Tether",regex:/Kanabo/,beforeSeconds:7,alertText:(data,_matches,output)=>data.role==="tank"||data.job==="BLU"?output.grabTether():output.avoidTether(),outputStrings:{grabTether:{en:"Grab Tank Tether, Point Cleave Away",de:"Nimm Tank-Verbindung, zeige den Cleave weg",fr:"Prenez le lien Tank, visez l'extérieur",cn:"接走坦克连线，引导扇形远离人群",ko:"탱커 선 가져오기, 탱버 밖으로 향하게 하기",tc:"接走坦克連線，引導扇形遠離人群"},avoidTether:outputs_default.avoidTankCleaves}}],triggers:[{id:"SeiryuEx Aramitama Tracking",type:"StartsUsing",netRegex:{id:"37E4",source:"Seiryu",capture:!1},run:data=>data.blazing=!0},{id:"SeiryuEx Fifth Element",type:"StartsUsing",netRegex:{id:"37C3",source:"Seiryu",capture:!1},response:Responses.aoe()},{id:"SeiryuEx Cursekeeper",type:"StartsUsing",netRegex:{id:"37D2",source:"Seiryu"},alertText:(data,matches,output)=>{if(matches.target===data.me)return output.tankSwap();if(data.role==="tank")return output.swapThenBuster()},outputStrings:{tankSwap:outputs_default.tankSwap,swapThenBuster:{en:"Swap, then Buster",de:"Tankwechsel, danach Tankbuster",fr:"Tank swap puis Tank buster",ja:"スイッチ後強攻撃",cn:"换T+死刑",ko:"교대 후 탱버",tc:"換坦 + 死刑"}}},{id:"SeiryuEx Infirm Soul",type:"StartsUsing",netRegex:{id:"37D2",source:"Seiryu",capture:!1},condition:data=>data.role!=="tank",delaySeconds:3,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away From Tanks",de:"Weg von den Tanks",fr:"Éloignez-vous des Tanks",ja:"タンクから離れる",cn:"远离坦克",ko:"탱커한테서 멀어지기",tc:"遠離坦克"}}},{id:"SeiryuEx Ascending Tracking",type:"StartsUsing",netRegex:{id:"3C25",source:"Seiryu",capture:!1},run:data=>data.markers=[]},{id:"SeiryuEx Ascending Stack",type:"StartsUsing",netRegex:{id:"3C25",source:"Seiryu",capture:!1},delaySeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.baitPuddles}},{id:"SeiryuEx Ascending Marker Tracking",type:"HeadMarker",netRegex:{id:"00A9"},condition:data=>data.blazing,run:(data,matches)=>{data.markers??(data.markers=[]),data.markers.push(matches.target)}},{id:"SeiryuEx Ascending Marker You",type:"HeadMarker",netRegex:{id:"00A9"},condition:(data,matches)=>data.blazing&&matches.target===data.me,infoText:(data,_matches,output)=>data.role==="tank"||data.role==="healer"?output.spreadDpsGetTowers():output.spreadTanksHealersGetTowers(),outputStrings:{spreadDpsGetTowers:{en:"Spread (dps get towers)",de:"Verteilen (nicht in den Turm)",fr:"Dispersion (DPS prenez les tours)",ja:"散開 (DPSが塔)",cn:"分散（DPS踩塔）",ko:"산개 (딜러 기둥 처리)",tc:"分散（DPS踩塔）"},spreadTanksHealersGetTowers:{en:"Spread (tanks/healers get towers)",de:"Verteilen (nicht in den Turm)",fr:"Dispersion (Tanks/Healers prenez les tours)",ja:"散開 (タンクヒラが塔)",cn:"分散（坦克/治疗踩塔）",ko:"산개 (탱/힐 기둥 처리)",tc:"分散（坦克/治療踩塔）"}}},{id:"SeiryuEx Ascending Tower You",type:"HeadMarker",netRegex:{id:"00A9",capture:!1},condition:data=>!data.blazing||data.markers?.length!==4?!1:!data.markers.includes(data.me),alarmText:(data,_matches,output)=>data.role==="tank"||data.role==="healer"?output.getTowerTankHealerTowers():output.getTowerDpsTowers(),outputStrings:{getTowerTankHealerTowers:{en:"Get Tower (tank/healer towers)",de:"In den Turm",fr:"Prenez votre tour (tours T/H)",ja:"塔 (タンクヒラが塔)",cn:"踩塔（坦克/治疗踩塔）",ko:"기둥 처리 (탱/힐)",tc:"踩塔（坦克/治療踩塔）"},getTowerDpsTowers:{en:"Get Tower (dps towers)",de:"In den Turm",fr:"Prenez votre tour (tours DPS)",ja:"塔 (DPSが塔)",cn:"踩塔（DPS踩塔）",ko:"기둥 처리 (딜러)",tc:"踩塔（DPS踩塔）"}}},{id:"SeiryuEx Handprint East",type:"Ability",netRegex:{id:"37E5",source:"Yama-No-Shiki",capture:!1},response:Responses.goEast()},{id:"SeiryuEx Handprint West",type:"Ability",netRegex:{id:"37E6",source:"Yama-No-Shiki",capture:!1},response:Responses.goWest()},{id:"SeiryuEx Find Sneks",type:"StartsUsingExtra",netRegex:{id:"37F7",capture:!0},alarmText:(data,matches,output)=>{let safeDir4Num=(Directions.hdgTo4DirNum(parseFloat(matches.heading))+2)%4;if(safeDir4Num!==1&&safeDir4Num!==3)return data.withForce===void 0?output.goToUnknownSnakes():output.outOfMiddleUnknownSnakes();let safeDir=Directions.outputFromCardinalNum(safeDir4Num);return data.withForce===void 0?output.goToSnakes({dir:output[safeDir]()}):output.outOfMiddleTowardSnakes({dir:output[safeDir]()})},run:data=>data.withForce=!0,outputStrings:{dirE:outputs_default.east,dirW:outputs_default.west,goToSnakes:{en:"Go ${dir} Toward Snakes",de:"Geh Richtung ${dir} zu den Schlangen",fr:"Allez ${dir} vers les serpents",cn:"向 ${dir} 蛇走",ko:"${dir} 뱀 쪽으로 가기",tc:"向 ${dir} 蛇走"},goToUnknownSnakes:{en:"Go Toward Snakes",de:"Geh zu den Schlangen",fr:"Allez vers les serpents",cn:"向蛇走",ko:"뱀 쪽으로 가기",tc:"向蛇走"},outOfMiddleTowardSnakes:{en:"Out Of Middle, Knockback To ${dir}",de:"Raus aus der Mitte, Rückstoß nach ${dir}",fr:"Loin du centre, Poussée vers ${dir}",cn:"离开中间，击退到 ${dir}",ko:"중앙 피하기, ${dir}으로 넉백",tc:"離開中間，擊退到 ${dir}"},outOfMiddleUnknownSnakes:{en:"Out Of Middle, Knockback Toward Snakes",de:"Raus aus der Mitte, Rückstoß zu den Schlangen",fr:"Loin du centre, Poussée vers les serpents",cn:"离开中间，向蛇击退",ko:"중앙 피하기, 뱀 쪽으로 넉백",tc:"離開中間，向蛇擊退"}}},{id:"SeiryuEx Silence",type:"StartsUsing",netRegex:{id:"37F4",source:"Numa-No-Shiki"},condition:data=>data.CanSilence(),response:Responses.interrupt()},{id:"SeiryuEx Stack",type:"AddedCombatant",netRegex:{name:"Ao-No-Shiki",capture:!1},infoText:(data,_matches,output)=>data.role==="tank"||data.role==="healer"?output.stackSouth():output.stackIfNoTether(),outputStrings:{stackSouth:{en:"Stack South",de:"Im Süden stacken",fr:"Packez-vous au sud",ja:"南でスタック",cn:"下半场边缘分摊",ko:"남쪽에서 모이기",tc:"南半場邊緣分攤"},stackIfNoTether:{en:"Stack if no tether",de:"Stacken, wenn keine Verbindung",fr:"Packez-vous si pas de lien",ja:"線無しはスタック",cn:"无连线则去分摊",ko:"징 없으면 모이기",tc:"無連線則去分攤"}}},{id:"SeiryuEx Sigil Single Out",type:"StartsUsing",netRegex:{id:"3A01",source:"Seiryu",capture:!1},response:Responses.getOut("info")},{id:"SeiryuEx Sigil In Out 1",type:"StartsUsing",netRegex:{id:"3A05",source:"Seiryu",capture:!1},response:Responses.getInThenOut()},{id:"SeiryuEx Sigil In Out 2",type:"StartsUsing",netRegex:{id:"3A05",source:"Seiryu",capture:!1},delaySeconds:2.7,response:Responses.getOut("info")},{id:"SeiryuEx Sigil Out In 1",type:"StartsUsing",netRegex:{id:"3A03",source:"Seiryu",capture:!1},response:Responses.getOutThenIn()},{id:"SeiryuEx Sigil Out In 2",type:"StartsUsing",netRegex:{id:"3A03",source:"Seiryu",capture:!1},delaySeconds:2.7,response:Responses.getIn("info")},{id:"SeiryuEx Swim Lessons",type:"StartsUsing",netRegex:{id:"37CB",capture:!1},delaySeconds:28,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Pop Sprint",de:"Sprinten",fr:"Sprintez",ja:"スプリント",cn:"冲刺上岸！",ko:"전력 질주",tc:"衝刺上岸！"}}}],timelineReplace:[{locale:"de",replaceSync:{"Aka-no-shiki":"Aka no Shiki","Ao-no-shiki":"Ao no Shiki","Blue Orochi":"blau(?:e|er|es|en) Orochi","Iwa-no-shiki":"Iwa no Shiki","Numa-no-shiki":"Numa no Shiki",Seiryu:"Seiryu","Ten-no-shiki":"Ten no Shiki","Yama-no-shiki":"Yama no Shiki"},replaceText:{"--large add spawns--":"--großes Add erscheint--","--small adds spawn--":"--kleine Adds erscheinen--","100-tonze Swing":"100-Tonzen-Schwung","Blazing Aramitama":"Flammende Aramitama","Blue Bolt":"Blauer Blitz","Coursing River":"Woge der Schlange",Cursekeeper:"Wächter des Fluchs","Dragon's Wake":"Erwachen des Drachen","Fifth Element":"Fünftes Element","Forbidden Arts":"Verbotene Künste","Force of Nature":"Naturgewalt",Handprint:"Handabdruck","In/Out":"Rein/Raus",Kanabo:"Kanabo","Kuji-kiri":"Kuji-kiri","Onmyo Sigil":"Onmyo-Siegel","Out/In":"Raus/Rein","Red Rush":"Roter Ansturm","Serpent Ascending":"Aufstieg der Schlange","Serpent Descending":"Niedergang der Schlange","Serpent's Fang":"Schlangengiftzahn","Strength of Spirit":"Stärke des Geistes","Summon Shiki":"Shiki-Beschwörung","Yama-kagura":"Yamakagura"}},{locale:"fr",replaceSync:{"Aka-no-shiki":"shiki écarlate","Ao-no-shiki":"shiki céruléen","Blue Orochi":'"orochi azur',"Iwa-no-shiki":"shiki rocailleux","Numa-no-shiki":"shiki uligineux",Seiryu:"Seiryû","Ten-no-shiki":"shiki céleste","Yama-no-shiki":"shiki montagneux"},replaceText:{"--small adds spawn--":"--Apparition des petits adds--","--large add spawns--":"--Apparition des grands adds--","100-tonze Swing":"Swing de 100 tonz","Blazing Aramitama":"Aramitama incandescent","Blue Bolt":"Percée bleue","Coursing River":"Vague de serpents",Cursekeeper:"Katashiro","Dragon's Wake":"Ascension draconique","Fifth Element":"Cinq éléments","Forbidden Arts":"Lame interdite","Force of Nature":"Main écrasante",Handprint:"Main lourde","In/Out":"Intérieur/Extérieur",Kanabo:"Massue démoniaque","Kuji-kiri":"Kuji-kiri","Onmyo Sigil":"Onmyo","Out/In":"Extérieur/Intérieur","Red Rush":"Percée rouge","Serpent Ascending":"Serpent levant","Serpent Descending":"Serpent couchant","Serpent's Fang":"Dent de serpent","Strength of Spirit":"Chakra","Summon Shiki":"Invocation de shiki","Yama-kagura":"Yama-kagura"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Aka-no-shiki":"紅の式鬼","Ao-no-shiki":"蒼の式鬼","Blue Orochi":"青のオロチ","Iwa-no-shiki":"岩の式鬼","Numa-no-shiki":"沼の式鬼",Seiryu:"青龍","Ten-no-shiki":"天の式鬼","Yama-no-shiki":"山の式鬼"},replaceText:{"100-tonze Swing":"100トンズ・スイング","Blazing Aramitama":"荒魂燃焼","Blue Bolt":"青の突進","Coursing River":"蛇崩",Cursekeeper:"呪怨の形代","Dragon's Wake":"雲蒸龍変","Fifth Element":"陰陽五行","Forbidden Arts":"刀禁呪","Force of Nature":"大圧殺",Handprint:"圧殺掌","In/Out":"中/外",Kanabo:"鬼に金棒","Kuji-kiri":"九字切り","Onmyo Sigil":"陰陽の印","Out/In":"外/中","Red Rush":"赤の突進","Serpent Ascending":"登り龍","Serpent Descending":"降り蛇","Serpent's Fang":"蛇牙","Strength of Spirit":"霊気","Summon Shiki":"式鬼召喚","Yama-kagura":"山神楽"}},{locale:"cn",replaceSync:{"Aka-no-shiki":"红之式鬼","Ao-no-shiki":"苍之式鬼","Blue Orochi":"青之大蛇","Iwa-no-shiki":"岩之式鬼","Numa-no-shiki":"沼之式鬼",Seiryu:"青龙","Ten-no-shiki":"天之式鬼","Yama-no-shiki":"山之式鬼"},replaceText:{"--small adds spawn--":"--小小怪生成--","--large add spawns--":"--大小怪生成--","100-tonze Swing":"百吨回转","Blazing Aramitama":"荒魂燃烧","Blue Bolt":"青突进","Coursing River":"蛇崩",Cursekeeper:"咒怨的替身","Dragon's Wake":"云蒸龙变","Fifth Element":"阴阳五行","Forbidden Arts":"刀禁咒","Force of Nature":"大压杀",Handprint:"压杀掌","In/Out":"靠近/远离",Kanabo:"如虎添翼","Kuji-kiri":"九字切","Onmyo Sigil":"阴阳之印","Out/In":"远离/靠近","Red Rush":"赤突进","Serpent Ascending":"升龙","Serpent Descending":"降蛇","Serpent's Fang":"蛇牙","Strength of Spirit":"灵气","Summon Shiki":"式鬼召唤","Yama-kagura":"山神乐"}},{locale:"tc",replaceSync:{"Aka-no-shiki":"紅之式鬼","Ao-no-shiki":"蒼之式鬼","Blue Orochi":"青之大蛇","Iwa-no-shiki":"岩之式鬼","Numa-no-shiki":"沼之式鬼",Seiryu:"青龍","Ten-no-shiki":"天之式鬼","Yama-no-shiki":"山之式鬼"},replaceText:{"--small adds spawn--":"--小怪(小)出現--","--large add spawns--":"--小怪(大)出現--","100-tonze Swing":"百噸迴轉","Blazing Aramitama":"荒魂燃燒","Blue Bolt":"青突進","Coursing River":"蛇崩",Cursekeeper:"咒怨的替身","Dragon's Wake":"雲蒸龍變","Fifth Element":"陰陽五行","Forbidden Arts":"刀禁咒","Force of Nature":"大壓殺",Handprint:"壓殺掌","In/Out":"蛇眼之印",Kanabo:"如虎添翼","Kuji-kiri":"九字切","Onmyo Sigil":"陰陽之印","Out/In":"靠近/遠離","Red Rush":"赤突進","Serpent Ascending":"升蛇","Serpent Descending":"降蛇","Serpent's Fang":"蛇牙","Strength of Spirit":"靈氣","Summon Shiki":"式鬼召喚","Yama-kagura":"山神樂"}},{locale:"ko",replaceSync:{"Aka-no-shiki":"붉은 사역귀","Ao-no-shiki":"푸른 사역귀","Blue Orochi":"푸른 이무기","Iwa-no-shiki":"바위 사역귀","Numa-no-shiki":"늪 사역귀",Seiryu:"청룡","Ten-no-shiki":"하늘 사역귀","Yama-no-shiki":"산 사역귀"},replaceText:{"--small adds spawn--":"--작은 쫄 등장--","--large add spawns--":"--큰 쫄 등장--","100-tonze Swing":"100톤즈 휘두르기","Blazing Aramitama":"아라미타마 연소","Blue Bolt":"푸른 돌진","Coursing River":"뱀의 행진",Cursekeeper:"저주 인형","Dragon's Wake":"운증용변","Fifth Element":"음양오행","Forbidden Arts":"금단의 주술검","Force of Nature":"대압살",Handprint:"압살장","In/Out":"안/밖",Kanabo:"도깨비 방망이","Kuji-kiri":"구자호신법","Onmyo Sigil":"음양의 인","Out/In":"밖/안","Red Rush":"붉은 돌진","Serpent Ascending":"승천하는 뱀","Serpent Descending":"강림하는 뱀","Serpent's Fang":"뱀송곳니","Strength of Spirit":"영기","Summon Shiki":"사역귀 소환","Yama-kagura":"산타령"}}]},seiryu_ex_default=triggerSet;__add("04-sb/trial/seiryu-ex.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
12.5 "Fifth Element" Ability { id: "37C3", source: "Seiryu" } window 13,5
20.5 "--middle--" Ability { id: "37C4", source: "Seiryu" }
27.0 "Kuji-kiri" Ability { id: "37E1", source: "Seiryu" }
30.0 "--jump--" Ability { id: "37D5", source: "Seiryu" }
36.5 "Onmyo Sigil" Ability { id: "3A01", source: "Seiryu" }
46.5 "Cursekeeper" Ability { id: "37D2", source: "Seiryu" }
62.8 "Summon Shiki" Ability { id: "37CE", source: "Seiryu" }
64.8 "--untargetable--"
69.8 "--sync--" Ability { id: "37EF", source: "Seiryu" }
75.8 "Red Rush" Ability { id: "37F1", source: "Aka-no-shiki" }
75.8 "Blue Bolt" Ability { id: "37F0", source: "Ao-no-shiki" }
80.5 "100-tonze Swing" Ability { id: "37ED", source: "Iwa-no-shiki" }
87.2 "Yama-kagura" Ability { id: "3C21", source: "Ten-no-shiki" }
89.5 "Kanabo" Ability { id: "37EE", source: "Iwa-no-shiki" }
91.4 "--small adds spawn--"
91.4 "--large add spawns--"
108.4 "--small adds spawn--"
116.6 "--large add spawns--"
125.4 "--small adds spawn--"
160.0 "Enrage"
400.0 "Strength of Spirit" Ability { id: "37C9", source: "Seiryu" } window 400,0
427.0 "Dragon's Wake" Ability { id: "37CB", source: "Seiryu" }
429.5 "--targetable--"
437.5 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
448.0 "Coursing River" Ability { id: "37F6", source: "Blue Orochi" }
462.0 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
466.5 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
470.0 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
478.0 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
478.0 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
486.5 "Force of Nature" Ability { id: "37EB", source: "Yama-no-shiki" }
488.5 "Coursing River" Ability { id: "37F6", source: "Blue Orochi" }
494.3 "Forbidden Arts" Ability { id: "37C7", source: "Seiryu" }
496.3 "Forbidden Arts" Ability { id: "37C8", source: "Seiryu" }
504.3 "--north--" Ability { id: "37C4", source: "Seiryu" }
511.9 "Blazing Aramitama" Ability { id: "37E4", source: "Seiryu" }
515.9 "--jump--" Ability { id: "37D5", source: "Seiryu" }
522.4 "In/Out" Ability { id: ["3A05", "3A03"], source: "Seiryu" }
525.4 "Out/In" Ability { id: ["3A06", "3A04"], source: "Seiryu" }
531.9 "--middle--" Ability { id: "37C4", source: "Seiryu" }
538.6 "Kuji-kiri" Ability { id: "37E1", source: "Seiryu" }
541.6 "--jump--" Ability { id: "37D5", source: "Seiryu" }
548.1 "In/Out" Ability { id: ["3A05", "3A03"], source: "Seiryu" }
551.1 "Out/In" Ability { id: ["3A06", "3A04"], source: "Seiryu" }
558.6 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
572.6 "Serpent Ascending" Ability { id: "3C25", source: "Seiryu" }
578.6 "Serpent Descending" Ability { id: "37DE", source: "Seiryu" }
582.6 "Serpent's Fang" Ability { id: "37DF", source: "Seiryu" }
589.8 "Forbidden Arts 1" Ability { id: "3C22", source: "Seiryu" }
592.0 "Forbidden Arts 2" Ability { id: "3C23", source: "Seiryu" }
599.0 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
611.0 "Cursekeeper" Ability { id: "37D2", source: "Seiryu" }
624.1 "Cursekeeper" Ability { id: "37D2", source: "Seiryu" }
633.3 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
646.3 "Summon Shiki" Ability { id: "37CD", source: "Seiryu" }
652.3 "--jump--" Ability { id: "37D5", source: "Seiryu" }
658.4 "100-tonze Swing" Ability { id: "37ED", source: "Iwa-no-shiki" }
658.8 "In/Out" Ability { id: ["3A05", "3A03"], source: "Seiryu" }
661.8 "Out/In" Ability { id: ["3A06", "3A04"], source: "Seiryu" }
667.5 "Kanabo" Ability { id: "37EE", source: "Iwa-no-shiki" }
671.3 "--sync--" Ability { id: "37EF", source: "Ao-no-shiki" }
676.3 "Serpent Ascending" Ability { id: "37DC", source: "Seiryu" }
677.3 "Red Rush" Ability { id: "37F1", source: "Aka-no-shiki" }
677.3 "Blue Bolt" Ability { id: "37F0", source: "Ao-no-shiki" }
678.3 "--middle--" Ability { id: "37C4", source: "Seiryu" }
685.0 "Kuji-kiri" Ability { id: "37E1", source: "Seiryu" }
691.9 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
697.1 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
700.0 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
708.0 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
708.6 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
716.5 "Force of Nature" Ability { id: "37EB", source: "Yama-no-shiki" }
719.1 "Coursing River" Ability { id: "37F6", source: "Blue Orochi" }
721.6 "--jump--" Ability { id: "37D5", source: "Seiryu" }
728.1 "In/Out" Ability { id: ["3A05", "3A03"], source: "Seiryu" }
731.1 "Out/In" Ability { id: ["3A06", "3A04"], source: "Seiryu" }
733.9 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
741.9 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
749.9 "Handprint" Ability { id: "37E8", source: "Yama-no-shiki" }
751.0 "Summon Shiki" Ability { id: "37D0", source: "Seiryu" }
758.4 "Force of Nature" Ability { id: "37EB", source: "Yama-no-shiki" }
761.5 "Coursing River" Ability { id: "37F6", source: "Blue Orochi" }
768.6 "Forbidden Arts 1" Ability { id: "3C22", source: "Seiryu" }
770.6 "Forbidden Arts 2" Ability { id: "3C23", source: "Seiryu" }
777.6 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
794.6 "Cursekeeper" Ability { id: "37D2", source: "Seiryu" }
807.8 "Cursekeeper" Ability { id: "37D2", source: "Seiryu" }
817.0 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
823.0 "--jump--" Ability { id: "37D5", source: "Seiryu" }
829.5 "In/Out" Ability { id: ["3A05", "3A03"], source: "Seiryu" }
832.5 "Out/In" Ability { id: ["3A06", "3A04"], source: "Seiryu" }
839.0 "Serpent Ascending" Ability { id: "3C25", source: "Seiryu" }
842.5 "--middle--" Ability { id: "37C4", source: "Seiryu" }
845.0 "Serpent Descending" Ability { id: "37DE", source: "Seiryu" }
849.0 "Serpent's Fang" Ability { id: "37DF", source: "Seiryu" }
849.0 "Kuji-kiri" Ability { id: "37E1", source: "Seiryu" }
857.6 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
869.6 "--middle--" Ability { id: "37C4", source: "Seiryu" }
876.9 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
883.9 "Fifth Element" Ability { id: "37C3", source: "Seiryu" }
906.0 "Enrage" Ability { id: "3CA9", source: "Seiryu" }`);__add("04-sb/trial/seiryu-ex.ts",seiryu_ex_default);})();
