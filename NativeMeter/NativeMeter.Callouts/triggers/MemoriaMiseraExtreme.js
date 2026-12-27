(()=>{var m=__shared["resources/outputs"],outputs_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"MemoriaMiseraExtreme",zoneId:zone_id_default.MemoriaMiseraExtreme,timelineFile:"varis-ex.txt",timelineTriggers:[{id:"VarisEx Ignis Est",regex:/^Ignis Est$/,beforeSeconds:7,durationSeconds:7,response:Responses.getOut("info")},{id:"VarisEx Ventus Est",regex:/^Ventus Est$/,beforeSeconds:7,durationSeconds:7,response:Responses.getIn("info")},{id:"VarisEx Festina Lente",regex:/^Festina Lente$/,beforeSeconds:6,durationSeconds:6,response:(data,_matches,output)=>(output.responseOutputStrings={dodgeClonesAndStack:{en:"Dodge Clones + Stack",de:"Klonen ausweichen und Sammeln",fr:"Esquivez les Clones + packez-vous",ja:"ターミナス・エストを避ける／頭割り集合",cn:"躲避剑气 + 集合分摊",ko:"분신 피하기 + 집합",tc:"躲避劍氣 + 集合分攤"},stackMarker:outputs_default.stackMarker},data.clonesActive?(data.suppressDodgeCloneCall=!0,{alertText:output.dodgeClonesAndStack()}):{alertText:output.stackMarker()})},{id:"VarisEx Magitek Burst",regex:/^Magitek Burst$/,beforeSeconds:15,durationSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Spread Soon",de:"Bald verteilen",fr:"Dispersez-vous bientôt",ja:"まもなく散開",cn:"即将散开",ko:"잠시후 산개",tc:"即將散開"}}}],triggers:[{id:"VarisEx Phase 2",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CCC",capture:!1},run:data=>data.phase=2},{id:"VarisEx Phase 5",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CE2",capture:!1},run:data=>data.phase=5},{id:"VarisEx Clones",type:"Ability",netRegex:{source:"Phantom Varis",id:"4CB3",capture:!1},run:data=>data.clonesActive=!0},{id:"VarisEx Altius",type:"StartsUsing",netRegex:{source:"Varis Yae Galvus",id:"4CCA",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Slashes",de:"Schnitte ködern",fr:"Attirez les taillades",ja:"縦へ、アルティウスを誘導",cn:"Boss身后诱导剑气方向",ko:"슬래시 유도",tc:"Boss身後誘導劍氣方向"}}},{id:"VarisEx Citius",type:"StartsUsing",netRegex:{source:"Varis Yae Galvus",id:"4CF0"},alertText:(data,matches,output)=>{let target=matches.target;return data.me===target?output.tankBusterOnYou():data.role==="dps"&&data.job!=="BLU"?output.avoidTankCleave():output.tankBusterOn({player:data.party.member(target)})},outputStrings:{tankBusterOnYou:outputs_default.tankBusterOnYou,avoidTankCleave:outputs_default.avoidTankCleave,tankBusterOn:outputs_default.tankBusterOnPlayer}},{id:"VarisEx Alea Iacta Est",type:"StartsUsing",netRegex:{source:"Varis Yae Galvus",id:"4CD2",capture:!1},response:Responses.getBehind()},{id:"VarisEx Alea Iacta Est Front",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CD5",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go Front",de:"Nach Vorne gehen",fr:"Allez devant",ja:"前へ",cn:"到正面",ko:"앞으로",tc:"到正面"}}},{id:"VarisEx Electrified Gunshield",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CD7",capture:!1},delaySeconds:21.5,response:Responses.knockback()},{id:"VarisEx Reinforced Gunshield",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CD9",capture:!1},delaySeconds:data=>data.phase===2?20:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stop attacking",de:"Angriffe stoppen",fr:"Arrêtez d'attaquer",ja:"ブロックしない側に攻撃",cn:"攻击未格挡的方向",ko:"공격 중지",tc:"攻擊未格擋的方向"}}},{id:"VarisEx Reinforced Gunshield Sides",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CDC",capture:!1},response:Responses.goFrontBack("info")},{id:"VarisEx Reinforced Gunshield Front",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CDB",capture:!1},response:Responses.goSides("info")},{id:"VarisEx Loaded Gunshield Final Warning",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CDE",capture:!1},response:(data,_matches,output)=>(output.responseOutputStrings={text:outputs_default.spread},{[data.phase===5?"alarmText":"alertText"]:output.text()})},{id:"VarisEx Reinforcements",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CEA",capture:!1},infoText:(data,_matches,output)=>data.role==="tank"?output.grabTethers():output.killAdds(),outputStrings:{grabTethers:{en:"Grab Tethers",de:"Verbindung nehmen",fr:"Prenez les liens",ja:"線を取る",cn:"接线",ko:"선 가로채기",tc:"接線"},killAdds:{en:"Kill adds",de:"Adds besiegen",fr:"Tuez les adds",ja:"雑魚を処理",cn:"击杀小怪",ko:"쫄 잡기",tc:"擊殺小怪"}}},{id:"VarisEx Festina Lente Cleanup",type:"Ability",netRegex:{source:"Varis Yae Galvus",id:"4CC9",capture:!1},delaySeconds:10,run:data=>delete data.suppressDodgeCloneCall},{id:"VarisEx Terminus Est Clones",type:"StartsUsing",netRegex:{source:"Terminus Est",id:"4CB4",capture:!1},condition:data=>data.clonesActive,infoText:(data,_matches,output)=>{if(!data.suppressDodgeCloneCall)return output.text()},run:data=>{delete data.suppressDodgeCloneCall,delete data.clonesActive},outputStrings:{text:{en:"Dodge Clones",de:"Klonen ausweichen",fr:"Esquivez les Clones",ja:"ターミナス・エストを避ける",cn:"躲避剑气",ko:"클론 피하기",tc:"躲避劍氣"}}},{id:"VarisEx Magitek Torch",type:"StartsUsing",netRegex:{source:"Gunshield",id:"4E4F",capture:!1},response:Responses.stackMarker("info")},{id:"VarisEx Magitek Spark",type:"StartsUsing",netRegex:{source:"Gunshield",id:"4E50",capture:!1},response:Responses.spread("alert")},{id:"VarisEx Fortius",type:"StartsUsing",netRegex:{source:"Varis Yae Galvus",id:"4CE[56]",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Puddles Out",de:"Flächen nach draußen ködern",fr:"Attirez les zones au sol à l'extérieur",ja:"外周に安置",cn:"外圈放黑泥",ko:"장판 바깥쪽으로 유도",tc:"外圈放黑泥"}}}],timelineReplace:[{locale:"de",replaceSync:{Bladesblood:"Bastardramme",Gunshield:"Gewehrschild","Ignis Est":"Ignis Est","Magitek Turret II":"Magitek-Geschütz II","Phantom Varis":"Varis-Doppelgänger","Terminus Est":"Terminus Est","Varis Yae Galvus":"Varis yae Galvus","Ventus Est":"Ventus Est"},replaceText:{"--clones appear\\?--":"--klone erscheinen?--","Aetherochemical Grenado":"Magitek-Granate","Alea Iacta Est":"Alea Iacta Est",Altius:"Altius","Blade's Pulse":"Klingenpuls",Citius:"Citius","Electrified Gunshield":"Gewehrschild: Magitek-Schock","Festina Lente":"Festina Lente",Fortius:"Fortius","(?<! )Gunshield":"Gewehrschild","Ignis Est":"Ignis Est","Loaded Gunshield":"Gewehrschild: Magitek-Knall","Magitek Burst":"Magitek-Knall","Magitek Shielding":"Magitek-Konter","Magitek Shock":"Magitek-Schock","Magitek Spark/Torch":"Magitek-Funke/Flamme ","Magitek Torch/Spark":"Magitek Flamme/Funke","Reinforced Gunshield":"Gewehrschild: Magitek-Konter",Reinforcements:"Unterstützungsbefehl",Shockwave:"Schockwelle","Terminus Est":"Terminus Est","Ventus Est":"Ventus Est","Vivere Militare Est":"Vivere Militare Est"}},{locale:"fr",replaceSync:{Bladesblood:"Onde De Choc",Gunshield:"Bouclier-Canon","Ignis Est":"Ignis Est","Magitek Turret II":"Tourelle Magitek TM-II","Phantom Varis":"Double De Varis","Terminus Est":"Terminus Est","Varis Yae Galvus":"Varis yae Galvus","Ventus Est":"Ventus Est"},replaceText:{"(?<! )\\?(?!--)":" ?","--clones appear\\?--":"apparition des clones ?","Aetherochemical Grenado":"Grenade Magitek","Alea Iacta Est":"Alea Jacta Est",Altius:"Altius","Blade's Pulse":"Duel d'armes",Citius:"Citius","Electrified Gunshield":"Bouclier-canon : Choc magitek","Ignis Est":"Ignis Est","Festina Lente":"Festina Lente",Fortius:"Fortius","(?<! )Gunshield":"bouclier-canon","Loaded Gunshield":"Bouclier-canon : Explosion magitek","Magitek Burst":"Explosion magitek","Magitek Shielding":"Contre magitek","Magitek Shock":"Choc magitek","Magitek Spark/Torch":"Étincelle/Flammes magitek","Magitek Torch/Spark":"Flammes/Étincelle magitek",Reinforcements:"Demande de renforts","Reinforced Gunshield":"Bouclier-canon : Contre magitek",Shockwave:"Onde de choc","Terminus Est":"Terminus Est","Ventus Est":"Ventus Est","Vivere Militare Est":"Vivere Militare Est"}},{locale:"ja",replaceSync:{Bladesblood:"剣気",Gunshield:"ガンシールド","Ignis Est":"イグニス・エスト","Magitek Turret II":"魔導タレットII","Phantom Varis":"ヴァリスの幻影","Terminus Est":"ターミナス・エスト","Varis Yae Galvus":"ヴァリス・イェー・ガルヴァス","Ventus Est":"ウェントゥス・エスト"},replaceText:{"--clones appear\\?--":"--幻影出現?--","Aetherochemical Grenado":"魔導榴弾","Alea Iacta Est":"アーレア・ヤクタ・エスト",Altius:"アルティウス","Blade's Pulse":"攻撃を受け止める",Citius:"キティウス","Electrified Gunshield":"ガンシールド：魔導ショック","Festina Lente":"フェスティナ・レンテ",Fortius:"フォルティウス","(?<! )Gunshield":"ガンシールド","Ignis Est":"イグニス・エスト","Loaded Gunshield":"ガンシールド：魔導バースト","Magitek Burst":"魔導バースト","Magitek Shielding":"魔導カウンター","Magitek Shock":"魔導ショック","Magitek Spark/Torch":"魔導スパーク／魔導フレーム","Magitek Torch/Spark":"魔導フレーム／魔導スパーク","Reinforced Gunshield":"ガンシールド：魔導カウンター",Reinforcements:"支援命令",Shockwave:"衝撃波","Terminus Est":"ターミナス・エスト","Ventus Est":"ウェントゥス・エスト","Vivere Militare Est":"ウィーウェレ・ミーリターレ・エスト"}},{locale:"cn",replaceSync:{Bladesblood:"剑气",Gunshield:"枪盾","Ignis Est":"是为烈火","Magitek Turret II":"魔导炮塔II","Phantom Varis":"瓦厉斯的幻影","Terminus Est":"恩惠终结","Varis Yae Galvus":"瓦厉斯·耶·加尔乌斯","Ventus Est":"是为疾风"},replaceText:{"--clones appear\\?--":"--幻影出现?--","Aetherochemical Grenado":"魔导榴弹","Alea Iacta Est":"大局已定",Altius:"更高","Blade's Pulse":"双T接刀",Citius:"更快","Electrified Gunshield":"枪盾：魔导冲击","Festina Lente":"从容不迫",Fortius:"更强","(?<! )Gunshield":"枪盾","Ignis Est":"是为烈火","Loaded Gunshield":"枪盾：魔导爆发","Magitek Burst":"魔导爆发","Magitek Shielding":"魔导反击","Magitek Shock":"魔导冲击","Magitek Spark/Torch":"魔导光刃／魔导火焰","Magitek Torch/Spark":"魔导火焰／魔导光刃","Reinforced Gunshield":"枪盾：魔导反击",Reinforcements:"支援命令",Shockwave:"冲击波","Terminus Est":"恩惠终结","Ventus Est":"是为疾风","Vivere Militare Est":"生者战也"}},{locale:"tc",replaceSync:{Bladesblood:"劍氣",Gunshield:"槍盾","Ignis Est":"是為烈火","Magitek Turret II":"魔導砲塔II","Phantom Varis":"瓦厲斯的幻影","Terminus Est":"恩惠終結","Varis Yae Galvus":"瓦厲斯・耶・加爾烏斯","Ventus Est":"是為疾風"},replaceText:{"--clones appear\\?--":"--幻影出現?--","Aetherochemical Grenado":"魔導榴彈","Alea Iacta Est":"大局已定",Altius:"更高","Blade's Pulse":"雙坦克接刀",Citius:"更快","Electrified Gunshield":"槍盾：魔導衝擊","Festina Lente":"從容不迫",Fortius:"更強","(?<! )Gunshield":"槍盾","Ignis Est":"是為烈火","Loaded Gunshield":"槍盾：魔導爆發","Magitek Burst":"魔導爆發","Magitek Shielding":"魔導反擊","Magitek Shock":"魔導衝擊","Magitek Spark/Torch":"魔導光刃/魔導火焰","Magitek Torch/Spark":"魔導火焰/魔導光刃","Reinforced Gunshield":"槍盾：魔導反擊",Reinforcements:"支援命令",Shockwave:"衝擊波","Terminus Est":"恩惠終結","Ventus Est":"是為疾風","Vivere Militare Est":"生者戰也"}},{locale:"ko",replaceSync:{Bladesblood:"검기",Gunshield:"건실드","Ignis Est":"파멸의 화염","Magitek Turret II":"마도 포탑 II","Phantom Varis":"바리스의 환영","Terminus Est":"파멸의 종착역","Varis Yae Galvus":"바리스 예 갈부스","Ventus Est":"파멸의 바람"},replaceText:{"--clones appear\\?--":"--분신 생성?--","Aetherochemical Grenado":"마도 유탄","Alea Iacta Est":"알레아 이악타 에스트",Altius:"알티우스","Blade's Pulse":"공격 막아내기",Citius:"키티우스","Electrified Gunshield":"건실드: 마도 쇼크","Festina Lente":"페스티나 렌테",Fortius:"포르티우스","(?<! )Gunshield":"건실드","Ignis Est":"파멸의 화염","Loaded Gunshield":"건실드: 마도 버스트","Magitek Burst":"마도 버스트","Magitek Shielding":"마도 카운터","Magitek Shock":"마도 쇼크","Magitek Spark/Torch":"마도 스파크/플레임","Magitek Torch/Spark":"마도 플레임/스파크","Reinforced Gunshield":"건실드: 마도 카운터",Reinforcements:"지원 명령",Shockwave:"충격 파동","Terminus Est":"파멸의 종착역","Ventus Est":"파멸의 바람","Vivere Militare Est":"위웨레 밀리타레 에스트"}}]},varis_ex_default=triggerSet;__add("05-shb/trial/varis-ex.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
19.0 "Altius" Ability { id: "4CCA", source: "Varis Yae Galvus" } window 19,5
28.5 "Alea Iacta Est" Ability { id: "4CD2", source: "Varis Yae Galvus" }
29.7 "--sync--" Ability { id: "4CD3", source: "Varis Yae Galvus" }
30.1 "--sync--" Ability { id: "4CD4", source: "Varis Yae Galvus" }
30.5 "--sync--" Ability { id: "4CD5", source: "Varis Yae Galvus" }
33.2 "--sync--" Ability { id: "4CD6", source: "Varis Yae Galvus" }
34.1 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
45.1 "Citius" Ability { id: "4CF0", source: "Varis Yae Galvus" }
56.0 "--sync--" Ability { id: "4CB5", source: "Varis Yae Galvus" }
64.2 "Ignis Est" Ability { id: "4CB6", source: "Ignis Est" }
64.2 "Festina Lente" Ability { id: "4CC9", source: "Varis Yae Galvus" }
82.4 "Electrified Gunshield" Ability { id: "4CD7", source: "Varis Yae Galvus" }
91.5 "Altius" Ability { id: "4CCA", source: "Varis Yae Galvus" }
100.4 "--sync--" Ability { id: "4CB5", source: "Varis Yae Galvus" }
101.6 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
108.5 "Ignis Est" Ability { id: "4CB6", source: "Ignis Est" }
109.6 "Magitek Shock" Ability { id: "4CDA", source: "Varis Yae Galvus" }
120.7 "Reinforced Gunshield" Ability { id: "4CD9", source: "Varis Yae Galvus" }
128.9 "Citius" Ability { id: "4CF0", source: "Varis Yae Galvus" }
132.0 "Magitek Shielding" Ability { id: "4CD[BC]", source: "Varis Yae Galvus" }
147.2 "Loaded Gunshield" Ability { id: "4CD8", source: "Varis Yae Galvus" }
156.0 "--sync--" Ability { id: "4CC6", source: "Varis Yae Galvus" }
163.6 "--sync--" Ability { id: "4CDE", source: "Varis Yae Galvus" }
164.2 "Ventus Est" Ability { id: "4CC7", source: "Ventus Est" }
166.7 "Magitek Burst" Ability { id: "4CDF", source: "Varis Yae Galvus" }
177.1 "--untargetable--"
177.1 "Vivere Militare Est" Ability { id: "4CCC", source: "Varis Yae Galvus" } window 180,50
192.3 "Blade's Pulse x2"
200.1 "--targetable--"
203.1 "Shockwave" #Ability { id: "4CCE", source: "Bladesblood" }
260.1 "Vivere Militare Est" Ability { id: "4CCF", source: "Bladesblood" } window 261,50
269.1 "--targetable--"
274.3 "--sync--" StartsUsing { id: "4CD8", source: "Varis Yae Galvus" } window 100,100 jump 500
274.3 "--sync--" StartsUsing { id: "4CD9", source: "Varis Yae Galvus" } window 100,100 jump 700
274.3 "--sync--" StartsUsing { id: "4CD7", source: "Varis Yae Galvus" } window 100,100 jump 900
279.3 "Loaded Gunshield?" #Ability { id: "4CD8", source: "Varis Yae Galvus" }
288.2 "--sync--" #Ability { id: "4CB5", source: "Varis Yae Galvus" }
292.5 "--sync--" #Ability { id: "4CDE", source: "Varis Yae Galvus" }
294.0 "--clones appear?--" #Ability { id: "4CB3", source: "Phantom Varis" }
295.6 "Magitek Burst?" #Ability { id: "4CDF", source: "Varis Yae Galvus" }
296.3 "Ignis Est?" #Ability { id: "4CB6", source: "Ignis Est" }
303.6 "Terminus Est?" #Ability { id: "4CB4", source: "Terminus Est" }
303.8 "Festina Lente?" #Ability { id: "4CC9", source: "Varis Yae Galvus" }
315.0 "Citius?" #Ability { id: "4CF0", source: "Varis Yae Galvus" }
279.3 "Reinforced Gunshield?" #Ability { id: "4CD9", source: "Varis Yae Galvus" }
288.4 "Altius?" #Ability { id: "4CCA", source: "Varis Yae Galvus" }
297.3 "--sync--" #Ability { id: "4CC6", source: "Varis Yae Galvus" }
298.5 "Terminus Est" #Ability { id: "4CB4", source: "Terminus Est" }
300.6 "Magitek Shielding" #Ability { id: "4CDB", source: "Varis Yae Galvus" }
305.4 "Ventus Est" #Ability { id: "4CC7", source: "Ventus Est" }
315.8 "Citius" #Ability { id: "4CF0", source: "Varis Yae Galvus" }
279.3 "Electrified Gunshield?" #Ability { id: "4CD7", source: "Varis Yae Galvus" }
284.4 "Reinforcements?" #Ability { id: "4CEA", source: "Varis Yae Galvus" }
290.3 "--clones appear?--" #Ability { id: "4CB3", source: "Phantom Varis" }
293.5 "Aetherochemical Grenado?" #Ability { id: "4CED", source: "Magitek Turret II" }
303.2 "Terminus Est?" #Ability { id: "4CB4", source: "Terminus Est" }
305.9 "Magitek Shock?" #Ability { id: "4CDA", source: "Varis Yae Galvus" }
316.8 "Alea Iacta Est?" #Ability { id: "4CD2", source: "Varis Yae Galvus" }
318.0 "--sync--" #Ability { id: "4CD3", source: "Varis Yae Galvus" }
318.4 "--sync--" #Ability { id: "4CD4", source: "Varis Yae Galvus" }
318.8 "--sync--" #Ability { id: "4CD5", source: "Varis Yae Galvus" }
321.5 "--sync--" #Ability { id: "4CD6", source: "Varis Yae Galvus" }
500.0 "--sync--" StartsUsing { id: "4CD8", source: "Varis Yae Galvus" }
505.0 "Loaded Gunshield" Ability { id: "4CD8", source: "Varis Yae Galvus" }
513.9 "--sync--" Ability { id: "4CB5", source: "Varis Yae Galvus" }
518.2 "--sync--" Ability { id: "4CDE", source: "Varis Yae Galvus" }
519.7 "--clones appear--" Ability { id: "4CB3", source: "Phantom Varis" }
521.3 "Magitek Burst" Ability { id: "4CDF", source: "Varis Yae Galvus" }
522.0 "Ignis Est" Ability { id: "4CB6", source: "Ignis Est" }
529.3 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
529.5 "Festina Lente" Ability { id: "4CC9", source: "Varis Yae Galvus" }
540.7 "Citius" Ability { id: "4CF0", source: "Varis Yae Galvus" }
554.3 "--sync--" StartsUsing { id: "4CD9", source: "Varis Yae Galvus" } window 10,10 jump 700
554.3 "--sync--" StartsUsing { id: "4CD7", source: "Varis Yae Galvus" } window 10,10 jump 900
559.3 "Reinforced Gunshield?" #Ability { id: "4CD9", source: "Varis Yae Galvus" }
568.4 "Altius?" #Ability { id: "4CCA", source: "Varis Yae Galvus" }
577.3 "--sync--" #Ability { id: "4CC6", source: "Varis Yae Galvus" }
578.5 "Terminus Est" #Ability { id: "4CB4", source: "Terminus Est" }
580.6 "Magitek Shielding" #Ability { id: "4CDB", source: "Varis Yae Galvus" }
585.4 "Ventus Est" #Ability { id: "4CC7", source: "Ventus Est" }
595.8 "Citius" #Ability { id: "4CF0", source: "Varis Yae Galvus" }
559.3 "Electrified Gunshield?" #Ability { id: "4CD7", source: "Varis Yae Galvus" }
564.4 "Reinforcements?" #Ability { id: "4CEA", source: "Varis Yae Galvus" }
570.3 "--clones appear?--" #Ability { id: "4CB3", source: "Phantom Varis" }
573.5 "Aetherochemical Grenado?" #Ability { id: "4CED", source: "Magitek Turret II" }
583.2 "Terminus Est?" #Ability { id: "4CB4", source: "Terminus Est" }
585.9 "Magitek Shock?" #Ability { id: "4CDA", source: "Varis Yae Galvus" }
596.8 "Alea Iacta Est?" #Ability { id: "4CD2", source: "Varis Yae Galvus" }
598.0 "--sync--" #Ability { id: "4CD3", source: "Varis Yae Galvus" }
598.4 "--sync--" #Ability { id: "4CD4", source: "Varis Yae Galvus" }
598.8 "--sync--" #Ability { id: "4CD5", source: "Varis Yae Galvus" }
601.5 "--sync--" #Ability { id: "4CD6", source: "Varis Yae Galvus" }
700.0 "--sync--" StartsUsing { id: "4CD9", source: "Varis Yae Galvus" }
705.0 "Reinforced Gunshield" Ability { id: "4CD9", source: "Varis Yae Galvus" }
714.1 "Altius" Ability { id: "4CCA", source: "Varis Yae Galvus" }
723.0 "--sync--" Ability { id: "4CC6", source: "Varis Yae Galvus" }
724.2 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
726.3 "Magitek Shielding" Ability { id: "4CD[BC]", source: "Varis Yae Galvus" }
731.1 "Ventus Est" Ability { id: "4CC7", source: "Ventus Est" }
741.5 "Citius" Ability { id: "4CF0", source: "Varis Yae Galvus" }
752.8 "--sync--" StartsUsing { id: "4CD8", source: "Varis Yae Galvus" } window 10,10 jump 500
752.8 "--sync--" StartsUsing { id: "4CD7", source: "Varis Yae Galvus" } window 10,10 jump 900
757.8 "Loaded Gunshield?" #Ability { id: "4CD8", source: "Varis Yae Galvus" }
766.7 "--sync--" #Ability { id: "4CB5", source: "Varis Yae Galvus" }
771.0 "--sync--" #Ability { id: "4CDE", source: "Varis Yae Galvus" }
772.5 "--clones appear?--" #Ability { id: "4CB3", source: "Phantom Varis" }
774.1 "Magitek Burst?" #Ability { id: "4CDF", source: "Varis Yae Galvus" }
774.8 "Ignis Est?" #Ability { id: "4CB6", source: "Ignis Est" }
782.1 "Terminus Est?" #Ability { id: "4CB4", source: "Terminus Est" }
782.3 "Festina Lente?" #Ability { id: "4CC9", source: "Varis Yae Galvus" }
793.5 "Citius?" #Ability { id: "4CF0", source: "Varis Yae Galvus" }
757.8 "Electrified Gunshield?" #Ability { id: "4CD7", source: "Varis Yae Galvus" }
762.9 "Reinforcements?" #Ability { id: "4CEA", source: "Varis Yae Galvus" }
768.8 "--clones appear?--" #Ability { id: "4CB3", source: "Phantom Varis" }
772.0 "Aetherochemical Grenado?" #Ability { id: "4CED", source: "Magitek Turret II" }
781.7 "Terminus Est?" #Ability { id: "4CB4", source: "Terminus Est" }
784.4 "Magitek Shock?" #Ability { id: "4CDA", source: "Varis Yae Galvus" }
795.3 "Alea Iacta Est?" #Ability { id: "4CD2", source: "Varis Yae Galvus" }
796.5 "--sync--" #Ability { id: "4CD3", source: "Varis Yae Galvus" }
796.9 "--sync--" #Ability { id: "4CD4", source: "Varis Yae Galvus" }
797.3 "--sync--" #Ability { id: "4CD5", source: "Varis Yae Galvus" }
800.0 "--sync--" #Ability { id: "4CD6", source: "Varis Yae Galvus" }
900.0 "--sync--" StartsUsing { id: "4CD7", source: "Varis Yae Galvus" }
905.0 "Electrified Gunshield" Ability { id: "4CD7", source: "Varis Yae Galvus" }
910.1 "Reinforcements" Ability { id: "4CEA", source: "Varis Yae Galvus" }
916.0 "--clones appear--" Ability { id: "4CB3", source: "Phantom Varis" }
919.2 "Aetherochemical Grenado" Ability { id: "4CED", source: "Magitek Turret II" }
928.9 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
931.6 "Magitek Shock" Ability { id: "4CDA", source: "Varis Yae Galvus" }
942.5 "Alea Iacta Est" Ability { id: "4CD2", source: "Varis Yae Galvus" }
943.7 "--sync--" Ability { id: "4CD3", source: "Varis Yae Galvus" }
944.1 "--sync--" Ability { id: "4CD4", source: "Varis Yae Galvus" }
944.5 "--sync--" Ability { id: "4CD5", source: "Varis Yae Galvus" }
947.2 "--sync--" Ability { id: "4CD6", source: "Varis Yae Galvus" }
958.7 "--sync--" StartsUsing { id: "4CD8", source: "Varis Yae Galvus" } window 10,10 jump 500
958.7 "--sync--" StartsUsing { id: "4CD9", source: "Varis Yae Galvus" } window 10,10 jump 700
963.7 "Loaded Gunshield?" #Ability { id: "4CD8", source: "Varis Yae Galvus" }
972.6 "--sync--" #Ability { id: "4CB5", source: "Varis Yae Galvus" }
976.9 "--sync--" #Ability { id: "4CDE", source: "Varis Yae Galvus" }
978.4 "--clones appear?--" #Ability { id: "4CB3", source: "Phantom Varis" }
980.0 "Magitek Burst?" #Ability { id: "4CDF", source: "Varis Yae Galvus" }
980.7 "Ignis Est?" #Ability { id: "4CB6", source: "Ignis Est" }
988.0 "Terminus Est?" #Ability { id: "4CB4", source: "Terminus Est" }
988.2 "Festina Lente?" #Ability { id: "4CC9", source: "Varis Yae Galvus" }
999.4 "Citius?" #Ability { id: "4CF0", source: "Varis Yae Galvus" }
963.7 "Reinforced Gunshield?" #Ability { id: "4CD9", source: "Varis Yae Galvus" }
972.8 "Altius?" #Ability { id: "4CCA", source: "Varis Yae Galvus" }
981.7 "--sync--" #Ability { id: "4CC6", source: "Varis Yae Galvus" }
982.9 "Terminus Est" #Ability { id: "4CB4", source: "Terminus Est" }
985.0 "Magitek Shielding" #Ability { id: "4CDB", source: "Varis Yae Galvus" }
989.8 "Ventus Est" #Ability { id: "4CC7", source: "Ventus Est" }
1000.2 "Citius" #Ability { id: "4CF0", source: "Varis Yae Galvus" }
1200.0 "--untargetable--"
1200.0 "--sync--" Ability { id: "4CE0", source: "Varis Yae Galvus" } window 1200,0
1200.1 "Gunshield"
1210.4 "Magitek Spark/Torch" Ability { id: ["4CE4", "4CE3"], source: "Gunshield" } window 10,5
1219.1 "Magitek Torch/Spark" Ability { id: ["4CE4", "4CE3"], source: "Gunshield" } window 5,5
1254.0 "Altius Enrage" Ability { id: "4CE1", source: "Varis Yae Galvus" }
1300.0 "--sync--" Ability { id: "4CE2", source: "Varis Yae Galvus" } window 1300,0
1303.0 "--targetable--"
1313.3 "Loaded Gunshield" Ability { id: "4CD8", source: "Varis Yae Galvus" }
1322.5 "--sync--" Ability { id: "4CE[56]", source: "Varis Yae Galvus" }
1323.3 "Fortius" Ability { id: "4CE7", source: "Varis Yae Galvus" }
1335.0 "--sync--" Ability { id: "4CDE", source: "Varis Yae Galvus" }
1338.0 "Magitek Burst" Ability { id: "4CDF", source: "Varis Yae Galvus" }
1343.3 "Festina Lente" Ability { id: "4CC9", source: "Varis Yae Galvus" }
1354.4 "Citius" Ability { id: "4CF0", source: "Varis Yae Galvus" }
1363.3 "--clones appear--" Ability { id: "4CB3", source: "Phantom Varis" }
1368.0 "Electrified Gunshield" Ability { id: "4CD7", source: "Varis Yae Galvus" }
1377.2 "--sync--" Ability { id: "4CE[56]", source: "Varis Yae Galvus" }
1378.0 "Fortius" Ability { id: "4CE7", source: "Varis Yae Galvus" }
1392.2 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
1394.6 "Magitek Shock" Ability { id: "4CDA", source: "Varis Yae Galvus" }
1408.5 "--clones appear--" Ability { id: "4CB3", source: "Phantom Varis" }
1412.9 "Altius" Ability { id: "4CCA", source: "Varis Yae Galvus" }
1421.2 "Festina Lente" Ability { id: "4CC9", source: "Varis Yae Galvus" }
1427.7 "--sync--" Ability { id: "4CC6", source: "Varis Yae Galvus" }
1435.1 "Alea Iacta Est" Ability { id: "4CD2", source: "Varis Yae Galvus" }
1436.3 "--sync--" Ability { id: "4CD3", source: "Varis Yae Galvus" }
1436.7 "--sync--" Ability { id: "4CD4", source: "Varis Yae Galvus" }
1437.1 "--sync--" Ability { id: "4CD5", source: "Varis Yae Galvus" }
1439.8 "--sync--" Ability { id: "4CD6", source: "Varis Yae Galvus" }
1440.9 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
1440.9 "Ventus Est" Ability { id: "4CC7", source: "Ventus Est" }
1451.5 "Citius" Ability { id: "4CF0", source: "Varis Yae Galvus" }
1461.0 "--sync--" Ability { id: "4CB5", source: "Varis Yae Galvus" }
1468.8 "Alea Iacta Est" Ability { id: "4CD2", source: "Varis Yae Galvus" }
1470.0 "--sync--" Ability { id: "4CD3", source: "Varis Yae Galvus" }
1470.4 "--sync--" Ability { id: "4CD4", source: "Varis Yae Galvus" }
1470.8 "--sync--" Ability { id: "4CD5", source: "Varis Yae Galvus" }
1473.5 "--sync--" Ability { id: "4CD6", source: "Varis Yae Galvus" }
1474.2 "Ignis Est" Ability { id: "4CB6", source: "Ignis Est" }
1492.4 "Loaded Gunshield" Ability { id: "4CD8", source: "Varis Yae Galvus" }
1501.6 "--sync--" Ability { id: "4CE[56]", source: "Varis Yae Galvus" }
1502.4 "Fortius" Ability { id: "4CE7", source: "Varis Yae Galvus" }
1514.1 "--sync--" Ability { id: "4CDE", source: "Varis Yae Galvus" }
1517.2 "Magitek Burst" Ability { id: "4CDF", source: "Varis Yae Galvus" }
1522.4 "Festina Lente" Ability { id: "4CC9", source: "Varis Yae Galvus" }
1533.7 "Citius" Ability { id: "4CF0", source: "Varis Yae Galvus" }
1542.5 "--clones appear--" Ability { id: "4CB3", source: "Phantom Varis" }
1547.0 "Electrified Gunshield" Ability { id: "4CD7", source: "Varis Yae Galvus" }
1556.3 "--sync--" Ability { id: "4CE[56]", source: "Varis Yae Galvus" }
1557.1 "Fortius" Ability { id: "4CE7", source: "Varis Yae Galvus" }
1571.3 "Terminus Est" Ability { id: "4CB4", source: "Terminus Est" }
1573.6 "Magitek Shock" Ability { id: "4CDA", source: "Varis Yae Galvus" }
1579.7 "--sync--" StartsUsing { id: "4CA9", source: "Varis Yae Galvus" } window 30,30
1589.7 "Altius Enrage" Ability { id: "4CA9", source: "Varis Yae Galvus" }`);__add("05-shb/trial/varis-ex.ts",varis_ex_default);})();
