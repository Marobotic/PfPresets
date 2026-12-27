(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var chargeOutputStrings={getIn:outputs_default.in,getOut:{en:"Out",de:"Raus",fr:"Exterieur",ja:"外へ",cn:"远离",ko:"밖으로",tc:"遠離"},spread:outputs_default.spread,stackMarker:outputs_default.stackMarker,unknown:outputs_default.unknown},triggerSet={id:"AlexanderTheBreathOfTheCreatorSavage",zoneId:zone_id_default.AlexanderTheBreathOfTheCreatorSavage,timelineFile:"a10s.txt",initData:()=>({charges:[]}),timelineTriggers:[{id:"A10S Goblin Rush",regex:/Goblin Rush/,beforeSeconds:5,suppressSeconds:1,response:Responses.miniBuster()},{id:"A10S Gobbie Adds",regex:/Gobbie Adds/,beforeSeconds:0,suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hit Adds With Weight Trap",de:"Adds mit Gewichtsfalle treffen",fr:"Frappez les Adds avec le Piège à poids",ja:"鉄球ギミックを使って雑魚を倒す",cn:"使用铁球陷阱击中小怪",ko:"철퇴 함정으로 쫄 맞추기",tc:"使用鐵球陷阱擊中小怪"}}}],triggers:[{id:"A10S Floor Spike Trap",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AB2",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Floor Spikes",de:"Boden-Stachel",fr:"Pics au sol",ja:"罠: 棘",cn:"地刺陷阱",ko:"가시 함정",tc:"地刺陷阱"}}},{id:"A10S Frost Laser Trap",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AB1",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Frost Lasers",de:"Eislaser",fr:"Lasers de glace",ja:"罠: 氷",cn:"冰晶陷阱",ko:"얼음화살 함정",tc:"冰晶陷阱"}}},{id:"A10S Ceiling Weight Trap",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AB0",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Ceiling Weight",de:"Gewichte von der Decke",fr:"Poids du plafond",ja:"罠: 鉄球",cn:"铁球陷阱",ko:"철퇴 함정",tc:"鐵球陷阱"}}},{id:"A10S Charge Marker",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AB[89AB]"},preRun:(data,matches)=>{let chargeMap={"1AB8":"getIn","1AB9":"getOut","1ABA":"spread","1ABB":"stackMarker"};data.charges.push(chargeMap[matches.id]??"unknown")},response:(data,_matches,output)=>{output.responseOutputStrings=chargeOutputStrings;let severity=data.charges.length>1?"infoText":"alertText",charge=data.charges[data.charges.length-1]??"unknown";return{[severity]:output[charge]()}}},{id:"A10S Charge 1",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1A9[789]",capture:!1},run:data=>data.charges.shift()},{id:"A10S Charge Double Triple",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1A9[ABCE]",capture:!1},suppressSeconds:.5,response:(data,_matches,output)=>{if(output.responseOutputStrings=chargeOutputStrings,data.charges.length===0)return;let charge=data.charges.shift();if(charge!==void 0)return{alertText:output[charge]()}}},{id:"A10S Charge Clear",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1A9[789]",capture:!1},delaySeconds:10,run:data=>{data.charges=[]}},{id:"A10S Gobrush Rushgob",type:"StartsUsing",netRegex:{source:"Lamebrix Strikebocks",id:"1A9F"},response:Responses.tankBuster()},{id:"A10S Slicetops Tether",type:"Tether",netRegex:{source:"Lamebrix Strikebocks",id:"0039"},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.tankSwapGetAway()},alertText:(data,matches,output)=>{if(data.me!==matches.target){if(data.role==="tank")return output.tankSwap();if(data.role==="healer"||data.job==="BLU")return output.shieldPlayer({player:data.party.member(matches.target)})}},outputStrings:{tankSwap:outputs_default.tankSwap,shieldPlayer:{en:"Shield ${player}",de:"Schild ${player}",fr:"Bouclier ${player}",ja:"${player}にバリア",cn:"单盾${player}",ko:'"${player}" 보호막',tc:"單盾 ${player}"},tankSwapGetAway:{en:"Tank Swap, Get Away",de:"Tankwechsel, geh weg",fr:"Tank swap, éloignez-vous",ja:"タンクスイッチ、離れる",cn:"换T并且远离",ko:"탱 교대, 멀리가기",tc:"換T並且遠離"}}},{id:"A10S Gobsnick Leghops",type:"StartsUsing",netRegex:{source:"Lamebrix Strikebocks",id:"1AA4",capture:!1},response:Responses.stopEverything()},{id:"A10S Brighteyes Tracker",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AA9",capture:!1},run:data=>{data.seenBrighteyes=!0}},{id:"A10S Brighteyes Cleanup",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1AA9",capture:!1},delaySeconds:20,suppressSeconds:20,run:data=>delete data.seenBrighteyes},{id:"A10S Brighteyes Prey Marker",type:"HeadMarker",netRegex:{id:"0029"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Prey on YOU",de:"Makierung auf DIR",fr:"Marquage sur VOUS",ja:"自分に狙い目",cn:"火圈点名",ko:"징 대상자",tc:"火圈點名"}}},{id:"A10S Brighteyes Prey Marker Pass",type:"HeadMarker",netRegex:{id:"0029"},condition:(data,matches)=>data.me===matches.target&&!data.seenBrighteyes,delaySeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Pass Prey",de:"Makierung weitergeben",fr:"Passez la marque",ja:"狙い目を渡す",cn:"传递点名",ko:"징 넘김",tc:"傳遞點名"}}},{id:"A10S Gobslice Mooncrops",type:"StartsUsing",netRegex:{source:"Lamebrix Strikebocks",id:"1A92",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hit Floor Trap",de:"Aktiviere Bodenfalle",fr:"Activez le Piège au sol",ja:"棘を踏む",cn:"踩地刺陷阱",ko:"가시함정 밟기",tc:"踩地刺陷阱"}}},{id:"A10S Gobslice Mooncrops Cast",type:"StartsUsing",netRegex:{source:"Lamebrix Strikebocks",id:"1A8F",capture:!1},response:Responses.getOut("info")},{id:"A10S Gobspin Zoomdrops",type:"Ability",netRegex:{source:"Lamebrix Strikebocks",id:"1A8F",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hit Boss With Ice",de:"Boss mit Eis treffen",fr:"Frappez le boss avec la Glace",ja:"氷を踏んでボスを打つ",cn:"使用冰晶陷阱击中boss",ko:"보스에게 얼음함정 맞히기",tc:"使用冰晶陷阱擊中boss"}}}],timelineReplace:[{locale:"de",replaceSync:{Buzzsaw:"Rotorsäge","Gobpress R-VI":"Gob-Roller VI","Lamebrix Strikebocks":"Wüterix (?:der|die|das) Söldner","Lameprix Strikedocks":"Wüterix (?:der|die|das) Trickser","The Excruciationator":"Multi-Martyrium","Weight Of The World":"Schwere der Erde"},replaceText:{"(?!--)mechanic":"Mechanik","--in/out--":"--Rein/Raus--","--out/in--":"--Raus/Rein--","--spread/stack--":"--Verteilen/Sammeln--","--stack/spread--":"--Sammeln/Verteilen--","\\(Stack/Spread\\)":"(Sammeln/Verteilen)","Brighteyes(?! Markers)":"Zielheften Auge","Brighteyes Markers":"Zielheften Auge Markierungen","Clone Add":"Klon Add",Discharge:"Abfeuern","Double Charge":"Doppelaufladung","Floor Trap":"Boden-Falle","Frost Trap":"Eisstrahl-Falle",Frostbite:"Abfrieren","Gobbie Adds":"Gobbie Adds","Goblin Rush":"Goblin-Rausch","Gobrush Rushgob":"Indigoblin-Rausch ","Gobslash Slicetops":"Indigo-Vakuumhieb","Gobslice Mooncrops":"Schlitzensichel","Gobsnick Leghops":"Gob am Berg","Gobspin Zoomdrops":"Große Gobwirbel","Gobsway Rumblerocks":"Riesengroße Schüttern","Gobswish Spraymops":"Fährliche Fächer","Illuminati Hand Cannon":"Indigohandkanone",Impact:"Impakt",Laceration:"Zerreißen","Single Charge":"Einzelaufladung","Steam Roller":"Dampfwalze",Stoneskin:"Steinhaut","Triple Charge":"Dreifachaufladung","Weight Trap":"Gewichts-Falle","Leghops\\?/Charge":"Gob am Berg?/Aufladung"}},{locale:"fr",replaceSync:{Buzzsaw:"Scie mécanique","Gobpress R-VI":"Gobrouleau compresseur G-VI","Lamebrix Strikebocks":"Lamebrix le Mercenaire","Lameprix Strikedocks":"Lamebrix le Diversif","The Excruciationator":"la plate-forme de torture polyvalente","Weight Of The World":"Poids du monde"},replaceText:{"(?!--)mechanic":"Mécanique","--in/out--":"--intérieur/extérieur--","--out/in--":"--extérieur/intérieur--","--spread/stack--":"--dispersion/package--","--stack/spread--":"--package/dispersion--","\\(Stack/Spread\\)":"(Package/Dispersion)","Brighteyes Markers":"Marquage Œil vif","Brighteyes(?! Markers)":"Œil vif","Clone Add":"Add Clone",Discharge:"Mitraillage","Double Charge":"Rechargement double","Floor Trap":"Piège au sol","Frost Trap":"Piège de glace",Frostbite:"Gelure","Gobbie Adds x3":"Adds x3 Gob","Goblin Rush":"Charge gobeline","Gobrush Rushgob":"Gobcharge gobeline","Gobslash Slicetops":"Gobtranchant du vide","Gobslice Mooncrops":"Gobcroissant lacérant","Gobsnick Leghops":"Gobfeinte mortelle","Gobspin Zoomdrops":"Gobtoupie mégatranchante","Gobsway Rumblerocks":"Gobbouleversement","Gobswish Spraymops":"Gobdécoupage brutal","Illuminati Hand Cannon":"Main-canon indigo",Impact:"Impact",Laceration:"Lacération","Leghops\\?/Charge":"Mortelle ?/Charge","Single Charge":"Rechargement simple","Steam Roller":"Compression",Stoneskin:"Cuirasse","Triple Charge":"Rechargement triple","Weight Trap":"Piège à poids"}},{locale:"ja",replaceSync:{Buzzsaw:"回転ノコギリ","Gobpress R-VI":"VI号ゴブリローラー","Lamebrix Strikebocks":"傭兵のレイムプリクス","Lameprix Strikedocks":"偽兵のレイムプリクス","The Excruciationator":"科学的万能処刑場","Weight Of The World":"大陸の重み"},replaceText:{"(?!--)mechanic":"ギミック","--in/out--":"--中/外--","--out/in--":"--外/中--","--spread/stack--":"--散開/集合--","--stack/spread--":"--集合/散開--","\\(Stack/Spread\\)":"(集合/散開)","\\)\\?":") ?","Brighteyes Markers":"狙い目マーキング","Brighteyes(?! Markers)":"狙い目","Clone Add":"雑魚: ミラージュ",Discharge:"銃撃","Double Charge":"二連充填","Floor Trap":"罠ギミック","Frost Trap":"罠: 氷",Frostbite:"フロストバイト","Gobbie Adds x3":"雑魚: 3 ゴブ","Goblin Rush":"ゴブリンラッシュ","Gobrush Rushgob":"ゴブ流ゴブリンラッシュ","Gobslash Slicetops":"ゴブ流真空斬り","Gobslice Mooncrops":"ゴブ流三日月斬り","Gobsnick Leghops":"ゴブ流後の先","Gobspin Zoomdrops":"ゴブ流大回転斬り","Gobsway Rumblerocks":"ゴブ流大激震","Gobswish Spraymops":"ゴブ流飛水断ち","Illuminati Hand Cannon":"イルミナティ・ハンドカノン",Impact:"衝撃",Laceration:"斬撃","Leghops\\?/Charge":"ゴブ流後の先?/充填","Single Charge":"単発充填","Steam Roller":"ローラープレス",Stoneskin:"ストンスキン","Triple Charge":"三連充填","Weight Trap":"罠: 鉄球"}},{locale:"cn",replaceSync:{Buzzsaw:"旋转链锯","Gobpress R-VI":"6号哥布林压路机","Lamebrix Strikebocks":"佣兵雷姆普里克斯","Lameprix Strikedocks":"虚兵雷姆普里克斯","The Excruciationator":"科学万能处刑场","Weight Of The World":"大陆之重"},replaceText:{"(?!--)mechanic":"机制","--in/out--":"--内/外--","--out/in--":"--外/内--","--spread/stack--":"--分散/集合--","--stack/spread--":"--集合/分散--","\\)\\?":") ?",Brighteyes:"目标","Clone Add":"分身出现",Discharge:"枪击","Double Charge":"二连填充","Floor Trap":"地刺陷阱","Frost Trap":"冰晶陷阱",Frostbite:"寒冰箭","Gobbie Adds":"哥布林出现","Goblin Rush":"哥布林冲锋","Gobrush Rushgob":"哥布流哥布林冲锋","Gobslash Slicetops":"哥布流真空斩","Gobslice Mooncrops":"哥布流月牙斩","Gobsnick Leghops":"哥布流后之先","Gobspin Zoomdrops":"哥布流大回旋斩","Gobsway Rumblerocks":"哥布流大怒震","Gobswish Spraymops":"哥布流断瀑斩","Illuminati Hand Cannon":"青蓝手炮",Impact:"锤击",Laceration:"斩击","Single Charge":"单发填充","Steam Roller":"蒸汽滚轮",Stoneskin:"石肤","Triple Charge":"三连填充","Weight Trap":"铁球陷阱","Leghops\\?/Charge":"哥布流后之先?/冲锋"}},{locale:"tc",replaceSync:{Buzzsaw:"旋轉鏈鋸","Gobpress R-VI":"6號哥布林壓路機","Lamebrix Strikebocks":"傭兵雷姆普里克斯","Lameprix Strikedocks":"虛兵雷姆普里克斯","The Excruciationator":"科學萬能處刑場","Weight Of The World":"大陸之重"},replaceText:{"(?!--)mechanic":"機制","--in/out--":"--內/外--","--out/in--":"--外/內--","--spread/stack--":"--分散/集合--","--stack/spread--":"--集合/分散--","\\)\\?":") ?",Brighteyes:"目標","Clone Add":"分身出現",Discharge:"槍擊","Double Charge":"二連填充","Floor Trap":"啟動陷阱","Frost Trap":"啟動陷阱",Frostbite:"寒冰箭","Gobbie Adds":"哥布林出現","Goblin Rush":"哥布林衝鋒","Gobrush Rushgob":"哥布流哥布林衝鋒","Gobslash Slicetops":"哥布流真空斬","Gobslice Mooncrops":"哥布流月牙斬","Gobsnick Leghops":"哥布流後之先","Gobspin Zoomdrops":"哥布流大迴旋斬","Gobsway Rumblerocks":"哥布流大激震","Gobswish Spraymops":"哥布流斷瀑斬","Illuminati Hand Cannon":"青藍手砲",Impact:"錘擊",Laceration:"斬擊","Single Charge":"單發填充","Steam Roller":"蒸氣滾輪",Stoneskin:"石膚","Triple Charge":"三連填充","Weight Trap":"啟動陷阱","Leghops\\?/Charge":"哥布流後之先?/衝鋒"}},{locale:"ko",replaceSync:{Buzzsaw:"회전톱","Gobpress R-VI":"VI호 고블린롤러","Lamebrix Strikebocks":"용병 레임브릭스","Lameprix Strikedocks":"가짜 용병 레임프릭스","The Excruciationator":"과학적 만능처형장","Weight Of The World":"쇠구슬"},replaceText:{"(?!--)mechanic":"기믹","--in/out--":"--안/밖--","--out/in--":"--밖/안--","--spread/stack--":"--산개/쉐어--","--stack/spread--":"--쉐어/산개--",Brighteyes:"표적","Clone Add":"분신 등장",Discharge:"총격","Double Charge":"2연속 충전","Floor Trap":"가시 함정","Frost Trap":"얼음화살 함정",Frostbite:"동상","Gobbie Adds":"고블린 등장","Goblin Rush":"고블린 돌진","Gobrush Rushgob":"고브류 고블린 돌진","Gobslash Slicetops":"고브류 진공베기","Gobslice Mooncrops":"고브류 초승달베기","Gobsnick Leghops":"고브류 되받아치기","Gobspin Zoomdrops":"고브류 대회전베기","Gobsway Rumblerocks":"고브류 대격진","Gobswish Spraymops":"고브류 물보라베기","Illuminati Hand Cannon":"푸른손 화포",Impact:"충격",Laceration:"참격","Single Charge":"단발 충전","Steam Roller":"롤러 프레스",Stoneskin:"스톤스킨","Triple Charge":"3연속 충전","Weight Trap":"철퇴 함정","Leghops\\?/Charge":"되받아치기?/충전"}}]},a10s_default=triggerSet;__add("03-hw/raid/a10s.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
6.5 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" } window 7,2.5
9.6 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
14.7 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
18.8 "--sync--" Ability { id: "1AB[AB]", source: "Lamebrix Strikebocks" }
22.1 "Single Charge" Ability { id: "1A97", source: "Lamebrix Strikebocks" }
22.9 "--spread/stack--" Ability { id: "1A9[CE]", source: "Lamebrix Strikebocks" }
30.3 "Floor Trap" Ability { id: "1AB2", source: "Lamebrix Strikebocks" } window 31,5
31.6 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
35.7 "--sync--" Ability { id: "1AB[AB]", source: "Lamebrix Strikebocks" }
39.0 "Single Charge (Stack/Spread)" Ability { id: "1A97", source: "Lamebrix Strikebocks" }
39.8 "--stack/spread--" Ability { id: "1A9[CE]", source: "Lamebrix Strikebocks" }
50.0 "Gobslash Slicetops" Ability { id: "1AA1", source: "Lamebrix Strikebocks" }
53.1 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
61.2 "Gobrush Rushgob" Ability { id: "1A9F", source: "Lamebrix Strikebocks" }
64.4 "--sync--" Ability { id: "1AA6", source: "Lamebrix Strikebocks" } # discharge puddles appear
67.6 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
73.6 "Frost Trap" Ability { id: "1AB1", source: "Lamebrix Strikebocks" } window 75,5
74.9 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
76.5 "Discharge" Ability { id: "1AA7", source: "Lamebrix Strikebocks" }
78.5 "Frostbite" Ability { id: "1A8E", source: "Lamebrix Strikebocks" }
88.0 "Gobsnick Leghops" Ability { id: "1AA4", source: "Lamebrix Strikebocks" }
90.2 "Clone Add"
90.2 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
92.5 "--sync--" Ability { id: "1AB8", source: "Lamebrix Strikebocks" }
95.8 "Single Charge" Ability { id: "1A97", source: "Lamebrix Strikebocks" }
96.6 "--in--" Ability { id: "1A9A", source: "Lamebrix Strikebocks" }
103.7 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
105.3 "Gobswish Spraymops" Ability { id: "1AA3", source: "Lameprix Strikedocks" }
113.9 "Gobrush Rushgob" Ability { id: "1A9F", source: "Lamebrix Strikebocks" }
118.5 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
119.5 "Gobswish Spraymops" Ability { id: "1AA3", source: "Lameprix Strikedocks" }
120.7 "--sync--" Ability { id: "1AA6", source: "Lamebrix Strikebocks" } # discharge puddles appear
126.6 "Weight Trap" Ability { id: "1AB0", source: "Lamebrix Strikebocks" } window 127,5
128.0 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
131.6 "Impact" Ability { id: "1A8B", source: "Weight Of The World" }
135.7 "Discharge" Ability { id: "1AA7", source: "Lamebrix Strikebocks" }
144.3 "Gobslash Slicetops" Ability { id: "1AA1", source: "Lamebrix Strikebocks" }
147.4 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
151.6 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
159.7 "--sync--" #Ability { id: "1AB[89]", source: "Lamebrix Strikebocks" }
161.7 "--sync--" #Ability { id: "1AB[89]", source: "Lamebrix Strikebocks" }
165.0 "Double Charge" Ability { id: "1A98", source: "Lamebrix Strikebocks" }
165.8 "--in/out--" Ability { id: "1A9[AB]", source: "Lamebrix Strikebocks" }
168.8 "--out/in--" Ability { id: "1A9[AB]", source: "Lamebrix Strikebocks" }
171.9 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
178.2 "Leghops?/Charge (In)?"
184.0 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
187.2 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
195.3 "Gobrush Rushgob" Ability { id: "1A9F", source: "Lamebrix Strikebocks" }
199.5 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
200.5 "--untargetable--" NameToggle { name: "Lamebrix Strikebocks", toggle: "00" } window 201,5
201.6 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" } window 20,5
207.0 "Brighteyes Markers" Ability { id: "1AA9", source: "Lamebrix Strikebocks" } window 210,5
212.0 "Brighteyes" Ability { id: "1AAA", source: "Lamebrix Strikebocks" }
212.1 "Illuminati Hand Cannon" Ability { id: "1AA8", source: "Lamebrix Strikebocks" }
216.3 "Brighteyes Markers" Ability { id: "1AA9", source: "Lamebrix Strikebocks" }
221.2 "Steam Roller" Ability { id: "1A95", source: "Gobpress R-VI" }
221.2 "Brighteyes" Ability { id: "1AAA", source: "Lamebrix Strikebocks" }
231.5 "Illuminati Hand Cannon" Ability { id: "1AA8", source: "Lamebrix Strikebocks" }
234.7 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
238.9 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
240.5 "Steam Roller" Ability { id: "1A95", source: "Gobpress R-VI" }
241.6 "Brighteyes Markers" Ability { id: "1AA9", source: "Lamebrix Strikebocks" }
246.6 "Brighteyes" Ability { id: "1AAA", source: "Lamebrix Strikebocks" }
246.7 "Illuminati Hand Cannon" Ability { id: "1AA8", source: "Lamebrix Strikebocks" }
250.9 "Brighteyes Markers" Ability { id: "1AA9", source: "Lamebrix Strikebocks" }
255.9 "Brighteyes" Ability { id: "1AAA", source: "Lamebrix Strikebocks" }
259.8 "Steam Roller" Ability { id: "1A95", source: "Gobpress R-VI" }
268.1 "Illuminati Hand Cannon" Ability { id: "1AA8", source: "Lamebrix Strikebocks" }
271.3 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
275.5 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
279.1 "Steam Roller" Ability { id: "1A95", source: "Gobpress R-VI" }
285.8 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
289.9 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
294.1 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
298.2 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
298.4 "Steam Roller Enrage" Ability { id: "1A95", source: "Gobpress R-VI" }
302.4 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
500.0 "--targetable--" NameToggle { name: "Lamebrix Strikebocks", toggle: "01" } window 500,0
509.0 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" } window 305,5
517.1 "Gobrush Rushgob" Ability { id: "1A9F", source: "Lamebrix Strikebocks" }
521.3 "--sync--" #Ability { id: "1AB[89AB]", source: "Lamebrix Strikebocks" }
523.3 "--sync--" #Ability { id: "1AB[89AB]", source: "Lamebrix Strikebocks" }
525.3 "--sync--" #Ability { id: "1AB[89AB]", source: "Lamebrix Strikebocks" }
528.5 "Triple Charge" Ability { id: "1A99", source: "Lamebrix Strikebocks" } window 530,10
529.3 "--mechanic 1--" Ability { id: "1A9[ABCE]", source: "Lamebrix Strikebocks" }
532.4 "--mechanic 2--" Ability { id: "1A9[ABCE]", source: "Lamebrix Strikebocks" }
536.9 "--mechanic 3--" Ability { id: "1A9[ABCE]", source: "Lamebrix Strikebocks" }
542.0 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
546.1 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
550.2 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
554.3 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
559.4 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
561.7 "--sync--" Ability { id: "1AB8", source: "Lamebrix Strikebocks" }
565.0 "Single Charge" Ability { id: "1A97", source: "Lamebrix Strikebocks" }
565.8 "--in--" Ability { id: "1A9A", source: "Lamebrix Strikebocks" }
575.0 "Gobspin Zoomdrops" Ability { id: "1A8F", source: "Lamebrix Strikebocks" }
576.9 "Stoneskin"
580.2 "Gobspin Zoomdrops" Ability { id: "1A91", source: "Lamebrix Strikebocks" }
586.2 "Gobspin Zoomdrops" Ability { id: "1A91", source: "Lamebrix Strikebocks" }
592.2 "Gobspin Zoomdrops" Ability { id: "1A91", source: "Lamebrix Strikebocks" } window 3,100
594.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
596.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
598.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
600.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
602.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
604.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
606.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
608.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
610.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
612.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
614.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
616.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
618.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
620.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
622.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
624.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
626.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
628.2 "Gobspin Zoomdrops" #Ability { id: "1A91", source: "Lamebrix Strikebocks" }
700.0 "Frostbite" Ability { id: "1A8E", source: "Lamebrix Strikebocks" } window 125,0
712.8 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
720.9 "Gobrush Rushgob" Ability { id: "1A9F", source: "Lamebrix Strikebocks" }
724.1 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
735.3 "Gobslice Mooncrops" Ability { id: "1A92", source: "Lamebrix Strikebocks" }
739.4 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
745.7 "Leghops?/Charge (In)?"
749.9 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
754.0 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
758.1 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
762.2 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
765.3 "Brighteyes Markers" Ability { id: "1AA9", source: "Lamebrix Strikebocks" }
769.2 "Laceration" #Ability { id: "1A94", source: "Buzzsaw" }
770.3 "Brighteyes" Ability { id: "1AAA", source: "Lamebrix Strikebocks" }
770.9 "Illuminati Hand Cannon" Ability { id: "1AA8", source: "Lamebrix Strikebocks" }
772.3 "Laceration" #Ability { id: "1A94", source: "Buzzsaw" }
775.1 "Brighteyes Markers" Ability { id: "1AA9", source: "Lamebrix Strikebocks" }
775.4 "Laceration" #Ability { id: "1A94", source: "Buzzsaw" }
778.2 "--sync--" Ability { id: "1AB9", source: "Lamebrix Strikebocks" }
778.4 "Laceration" #Ability { id: "1A94", source: "Buzzsaw" }
780.1 "Brighteyes" Ability { id: "1AAA", source: "Lamebrix Strikebocks" }
781.5 "Single Charge" Ability { id: "1A97", source: "Lamebrix Strikebocks" }
782.3 "--out--" Ability { id: "1A9B", source: "Lamebrix Strikebocks" }
786.4 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
795.6 "Gobslash Slicetops" Ability { id: "1AA1", source: "Lamebrix Strikebocks" }
803.7 "Gobrush Rushgob" Ability { id: "1A9F", source: "Lamebrix Strikebocks" }
806.9 "--sync--" Ability { id: "1AA6", source: "Lamebrix Strikebocks" } # discharge puddles appear
811.8 "Frost Trap" Ability { id: "1AB1", source: "Lamebrix Strikebocks" }
814.9 "Discharge" Ability { id: "1AA7", source: "Lamebrix Strikebocks" }
815.9 "Weight Trap" Ability { id: "1AB0", source: "Lamebrix Strikebocks" }
816.8 "Frostbite" Ability { id: "1A8E", source: "Lamebrix Strikebocks" }
817.2 "--jump--" Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
820.8 "Impact" Ability { id: "1A8B", source: "Weight Of The World" }
824.9 "Discharge" Ability { id: "1AA7", source: "Lamebrix Strikebocks" }
827.1 "Gobbie Adds x3 (NE)"
828.4 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
832.5 "Gobsway Rumblerocks" Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
840.7 "Gobsnick Leghops" Ability { id: "1AA4", source: "Lamebrix Strikebocks" }
845.6 "Laceration" #Ability { id: "1A94", source: "Buzzsaw" }
847.8 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
848.6 "Laceration" #Ability { id: "1A94", source: "Buzzsaw" }
851.6 "Laceration" #Ability { id: "1A94", source: "Buzzsaw" }
855.9 "Gobrush Rushgob" Ability { id: "1A9F", source: "Lamebrix Strikebocks" }
860.0 "Goblin Rush" Ability { id: "1A16", source: "Lamebrix Strikebocks" }
868.1 "--sync--" #Ability { id: "1AB[89AB]", source: "Lamebrix Strikebocks" }
870.1 "--sync--" #Ability { id: "1AB[89AB]", source: "Lamebrix Strikebocks" }
872.1 "--sync--" #Ability { id: "1AB[89AB]", source: "Lamebrix Strikebocks" }
875.3 "Triple Charge" Ability { id: "1A99", source: "Lamebrix Strikebocks" } window 300,300 jump 528.5
876.1 "--mechanic 1--" #Ability { id: "1A9[ABCE]", source: "Lamebrix Strikebocks" }
879.2 "--mechanic 2--" #Ability { id: "1A9[ABCE]", source: "Lamebrix Strikebocks" }
883.7 "--mechanic 3--" #Ability { id: "1A9[ABCE]", source: "Lamebrix Strikebocks" }
888.8 "Goblin Rush" #Ability { id: "1A16", source: "Lamebrix Strikebocks" }
892.9 "Gobsway Rumblerocks" #Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
897.0 "Goblin Rush" #Ability { id: "1A16", source: "Lamebrix Strikebocks" }
901.1 "Gobsway Rumblerocks" #Ability { id: "1AA0", source: "Lamebrix Strikebocks" }
906.2 "--jump--" #Ability { id: "1AA2", source: "Lamebrix Strikebocks" }
908.5 "--sync--" #Ability { id: "1AB8", source: "Lamebrix Strikebocks" }
911.8 "Single Charge" #Ability { id: "1A97", source: "Lamebrix Strikebocks" }
912.6 "--in--" #Ability { id: "1A9A", source: "Lamebrix Strikebocks" }`);__add("03-hw/raid/a10s.ts",a10s_default);})();
