(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheJadeStoaExtreme",zoneId:zone_id_default.TheJadeStoaExtreme,timelineFile:"byakko-ex.txt",timelineTriggers:[{id:"ByakkoEx Fell Swoop",regex:/Fell Swoop/,beforeSeconds:5,response:Responses.bigAoe("alert")}],triggers:[{id:"ByakkoEx Heavenly Strike",type:"StartsUsing",netRegex:{id:"27DA",source:"Byakko"},response:Responses.tankCleave("alert")},{id:"ByakkoEx Sweep The Leg Intermission",type:"StartsUsing",netRegex:{id:"27F4",source:"Byakko",capture:!1},response:Responses.getIn()},{id:"ByakkoEx Sweep The Leg Standard",type:"StartsUsing",netRegex:{id:"27DB",source:"Byakko",capture:!1},response:Responses.getBehind()},{id:"ByakkoEx Storm Pulse",type:"StartsUsing",netRegex:{id:"27DC",source:"Byakko",capture:!1},response:Responses.aoe()},{id:"ByakkoEx Distant Clap",type:"StartsUsing",netRegex:{id:"27DD",source:"Byakko",target:"Byakko",capture:!1},condition:data=>data.flareMarker!==data.me,delaySeconds:.1,response:Responses.getUnder()},{id:"ByakkoEx State Of Shock Tank 1",type:"StartsUsing",netRegex:{id:"27E0",source:"Byakko"},condition:(data,matches)=>data.role==="tank"&&matches.target!==data.me,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Provoke Boss",de:"Boss abspotten",fr:"Provoquez le Boss",ja:"挑発",cn:"挑衅",ko:"보스 도발",tc:"挑釁"}}},{id:"ByakkoEx State Of Shock Tank 2",type:"StartsUsing",netRegex:{id:"27E0",source:"Byakko"},condition:(data,matches)=>data.role==="tank"&&matches.target===data.me,delaySeconds:12,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Provoke Boss",de:"Boss abspotten",fr:"Provoquez le Boss",ja:"挑発",cn:"挑衅",ko:"보스 도발",tc:"挑釁"}}},{id:"ByakkoEx Roar Counter",type:"StartsUsing",netRegex:{id:"27F9",source:"Hakutei",capture:!1},run:data=>{data.roarCount=(data.roarCount??0)+1}},{id:"ByakkoEx Roar Of Thunder",type:"StartsUsing",netRegex:{id:"27F9",source:"Hakutei",capture:!1},delaySeconds:14,alarmText:(data,_matches,output)=>{if(data.roarCount===2&&(data.role==="tank"||data.job==="BLU"))return output.text()},outputStrings:{text:{en:"Tank LB NOW",de:"JETZT Tank LB",fr:"Transcendance Tank maintenant !",ja:"今タンクLB",cn:"坦克LB",ko:"탱리밋",tc:"坦克LB"}}},{id:"ByakkoEx Gale Force",type:"HeadMarker",netRegex:{id:"0065"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop bubble outside",de:"Blase außen ablegen",fr:"Déposez la bulle à l'extérieur",ja:"外にマーカーを置く",cn:"边缘放点名",ko:"장판 바깥에 깔기",tc:"邊緣放點名"}}},{id:"ByakkoEx Ominous Wind",type:"GainsEffect",netRegex:{effectId:"5C9"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Pink bubble",de:"Pinke Blase",fr:"Bulle violette",ja:"祟り目",cn:"和其他泡泡散开",ko:"핑크 구슬",tc:"和其他泡泡散開"}}},{id:"ByakkoEx Aratama",type:"HeadMarker",netRegex:{id:"0004"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Puddles on YOU",de:"Pfützen auf DIR",fr:"Zones au sol sur VOUS",ja:"自分に床範囲",cn:"放圈点名",ko:"장판 바깥에 깔기 (3번)",tc:"放圈點名"}}},{id:"ByakkoEx White Herald",type:"HeadMarker",netRegex:{id:"0057"},condition:conditions_default.targetIsYou(),response:Responses.awayFrom(),run:(data,matches)=>data.flareMarker=matches.target},{id:"ByakkoEx White Herald Cleanup",type:"Ability",netRegex:{id:"9C1A",source:"Hakutei",capture:!1},run:data=>delete data.flareMarker},{id:"ByakkoEx Tiger Add",type:"BattleTalk2",netRegex:{instanceContentTextId:"48AE",capture:!1},condition:data=>data.role==="tank"||data.job==="BLU",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Tiger Add",de:"Tiger Add",fr:"Add Tigre",ja:"虎分離",cn:"小老虎出现",ko:"호랑이 쫄",tc:"小老虎出現"}}},{id:"ByakkoEx Stake Counter",type:"StartsUsing",netRegex:{id:"27E2",source:"Byakko",capture:!1},run:data=>{data.stakeCount=(data.stakeCount??0)+1}},{id:"ByakkoEx Stake Counter Cleanup",type:"StartsUsing",netRegex:{id:"27E2",source:"Byakko",capture:!1},delaySeconds:20,run:data=>delete data.stakeCount},{id:"ByakkoEx Highest Stakes",type:"StartsUsing",netRegex:{id:"27E2",source:"Byakko",capture:!1},infoText:(data,_matches,output)=>output.text({num:data.stakeCount}),outputStrings:{text:{en:"Stack #${num}",de:"Stack #${num}",fr:"Packez-vous #${num}",ja:"頭割り #${num}",cn:"分摊 #${num}",ko:"쉐어 #${num}",tc:"分攤 #${num}"}}}],timelineReplace:[{locale:"de",replaceSync:{Byakko:"Byakko",Hakutei:"Hakutei","Twofold is my wrath, twice-cursed my foes!":"Stürmt los, meine zwei Gesichter!"},replaceText:{"--Hakutei Add--":"--Hakutei Add--","--tiger targetable--":"--Tiger anvisierbar--","--tiger untargetable--":"--Tiger nicht anvisierbar--","Answer On High":"Himmlische Antwort",Bombogenesis:"Plötzliches Orkantief",Clutch:"Umklammerung","Dance Of The Incomplete":"Tanz der zwei Gesichter","Distant Clap":"Donnergrollen","Fell Swoop":"Auf einen Streich","Fire And Lightning":"Feuer und Blitz","Gale Force":"Orkan","Heavenly Strike":"Himmlischer Schlag","Highest Stakes":"Höchstes Risiko","Hundredfold Havoc":"Hundertfache Verwüstung","Imperial Guard":"Herbststurm","Ominous Wind":"Unheilvoller Wind","State Of Shock":"Bannblitze","Steel Claw":"Stahlklaue","Storm Pulse":"Gewitterwelle","Sweep The Leg":"Vertikalität","The Roar Of Thunder":"Brüllen des Donners","The Voice Of Thunder":"Stimme des Donners","Unrelenting Anguish":"Pandämonium","White Herald":"Herbstböe"}},{locale:"fr",replaceSync:{Byakko:"Byakko",Hakutei:"Hakutei","Twofold is my wrath, twice-cursed my foes!":"Ma colère devient double !"},replaceText:{"--Hakutei Add--":"--Add Hakutei--","--tiger targetable--":"--tigre ciblable--","--tiger untargetable--":"--tigre non ciblable--","Answer On High":"Foudre céleste",Bombogenesis:"Bombogénèse",Clutch:"Empoignement","Dance Of The Incomplete":"Danse semi-bestiale","Distant Clap":"Tonnerre lointain","Fell Swoop":"Éléments déchaînés","Fire And Lightning":"Feu et foudre","Gale Force":"Coup de rafale","Heavenly Strike":"Frappe céleste","Highest Stakes":"Tout pour le tout","Hundredfold Havoc":"Ravages centuples","Imperial Guard":"Garde impériale","Ominous Wind":"Vent mauvais","State Of Shock":"Foudroiement brutal","Steel Claw":"Griffe d'acier","Storm Pulse":"Pulsion de tempête","Sweep The Leg":"Verticalité","The Roar Of Thunder":"Rugissement du tonnerre","The Voice Of Thunder":"Voix du tonnerre","Unrelenting Anguish":"Douleur continuelle","White Herald":"Héraut blanc"}},{locale:"ja",missingTranslations:!0,replaceSync:{Byakko:"白虎",Hakutei:"白帝","Twofold is my wrath, twice-cursed my foes!":"駆けろ、我が半身ッ！歯向かう者どもに、牙と爪を突き立ててやれ！"},replaceText:{"--tiger untargetable--":"--白帝タゲ不可--","Answer On High":"天つ雷",Bombogenesis:"爆弾低気圧",Clutch:"掌握","Dance Of The Incomplete":"半獣舞踏","Distant Clap":"遠雷","Fell Swoop":"迅雷風烈波","Fire And Lightning":"雷火一閃","Gale Force":"暴風","Heavenly Strike":"天雷掌","Highest Stakes":"乾坤一擲","Hundredfold Havoc":"百雷繚乱","Imperial Guard":"白帝一陣","Ominous Wind":"祟り風","State Of Shock":"呪縛雷","Steel Claw":"鉄爪斬","Storm Pulse":"風雷波動","Sweep The Leg":"旋体脚","The Roar Of Thunder":"雷轟","The Voice Of Thunder":"雷声","Unrelenting Anguish":"無間地獄","White Herald":"白帝衝"}},{locale:"cn",replaceSync:{Byakko:"白虎",Hakutei:"白帝","Twofold is my wrath, twice-cursed my foes!":"半身分离，助我杀敌！向胆敢抵抗的家伙们露出你的爪牙！"},replaceText:{"--Hakutei Add--":"--白帝出现--","--tiger targetable--":"--白帝可选中--","--tiger untargetable--":"--白帝无法选中--","Answer On High":"天雷",Bombogenesis:"炸弹低气压",Clutch:"紧握","Dance Of The Incomplete":"半兽舞蹈","Distant Clap":"远雷","Fell Swoop":"迅雷风烈波","Fire And Lightning":"雷火一闪","Gale Force":"暴风","Heavenly Strike":"天雷掌","Highest Stakes":"乾坤一掷","Hundredfold Havoc":"百雷缭乱","Imperial Guard":"白帝降临","Ominous Wind":"妖风","State Of Shock":"咒缚雷","Steel Claw":"铁爪斩","Storm Pulse":"风雷波动","Sweep The Leg":"旋体脚","The Roar Of Thunder":"雷轰","The Voice Of Thunder":"雷声","Unrelenting Anguish":"无间地狱","White Herald":"白帝冲"}},{locale:"tc",replaceSync:{Byakko:"白虎",Hakutei:"白帝","Twofold is my wrath, twice-cursed my foes!":"半身分離，助我殺敵！向膽敢抵抗的傢伙們露出你的爪牙！"},replaceText:{"--Hakutei Add--":"--白帝出現--","--tiger targetable--":"--白帝可選中--","--tiger untargetable--":"--白帝無法選中--","Answer On High":"天雷",Bombogenesis:"炸彈低氣壓",Clutch:"緊握","Dance Of The Incomplete":"半獸舞蹈","Distant Clap":"遠雷","Fell Swoop":"迅雷風烈波","Fire And Lightning":"雷火一閃","Gale Force":"暴風","Heavenly Strike":"天雷掌","Highest Stakes":"乾坤一擲","Hundredfold Havoc":"百雷繚亂","Imperial Guard":"白帝降臨","Ominous Wind":"妖風","State Of Shock":"咒縛雷","Steel Claw":"鐵爪斬","Storm Pulse":"風雷波動","Sweep The Leg":"旋體腳","The Roar Of Thunder":"雷轟","The Voice Of Thunder":"雷聲","Unrelenting Anguish":"無間地獄","White Herald":"白帝衝"}},{locale:"ko",replaceSync:{Byakko:"백호",Hakutei:"하얀 제왕","Twofold is my wrath, twice-cursed my foes!":"달려라! 나의 반신이여! 맞서는 자들에게 이빨과 발톱을 찔러넣어라!"},replaceText:{"--Hakutei Add--":"--하얀 제왕 등장--","--tiger targetable--":"--호랑이 타겟가능--","--tiger untargetable--":"--호랑이 타겟불가--","Answer On High":"하늘의 번개",Bombogenesis:"폭탄 저기압",Clutch:"장악","Dance Of The Incomplete":"반수의 춤","Distant Clap":"원뢰","Fell Swoop":"신뢰풍렬파","Fire And Lightning":"뇌화일섬","Gale Force":"폭풍","Heavenly Strike":"천뢰장","Highest Stakes":"건곤일척","Hundredfold Havoc":"백뢰요란","Imperial Guard":"제왕의 진격","Ominous Wind":"불길한 바람","State Of Shock":"주박뢰","Steel Claw":"강철 발톱","Storm Pulse":"풍뢰파동","Sweep The Leg":"돌려차기","The Roar Of Thunder":"뇌굉","The Voice Of Thunder":"뇌성","Unrelenting Anguish":"무간지옥","White Herald":"제왕의 충격"}}]},byakko_ex_default=triggerSet;__add("04-sb/trial/byakko-ex.txt",`hideall "--sync--"
hideall "--Reset--"
hideall "Answer On High"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
10.9 "Storm Pulse" Ability { id: "27DC", source: "Byakko" } window 11,5
17.1 "Heavenly Strike" Ability { id: "27DA", source: "Byakko" }
27.3 "State Of Shock 1" Ability { id: "27E0", source: "Byakko" }
28.5 "Clutch" Ability { id: "27E1", source: "Byakko" }
34.7 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
37.5 "State Of Shock 2" Ability { id: "2756", source: "Byakko" }
38.5 "Clutch" Ability { id: "27E1", source: "Byakko" }
44.7 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
55.5 "--center--" Ability { id: "2757", source: "Byakko" }
59.6 "Unrelenting Anguish" Ability { id: "27ED", source: "Byakko" }
65.8 "Storm Pulse" Ability { id: "27DC", source: "Byakko" }
68.0 "Ominous Wind" Ability { id: "27EB", source: "Byakko" }
77.4 "Fire And Lightning" Ability { id: "27D9", source: "Byakko" }
85.7 "--north--" Ability { id: "2757", source: "Byakko" }
87.3 "Dance Of The Incomplete" Ability { id: "25D1", source: "Byakko" }
92.2 "--Hakutei Add--"
103.4 "Storm Pulse" Ability { id: "27DC", source: "Byakko" }
103.4 "Steel Claw" Ability { id: "27DF", source: "Hakutei" }
109.6 "Steel Claw" Ability { id: "27DF", source: "Hakutei" }
113.7 "Heavenly Strike" Ability { id: "27DA", source: "Byakko" }
116.6 "--tiger untargetable--"
122.4 "White Herald" Ability { id: "27FA", source: "Hakutei" }
124.4 "--tiger targetable--"
124.8 "Distant Clap" Ability { id: "27DD", source: "Byakko" }
128.6 "Fire And Lightning" Ability { id: "27DE", source: "Hakutei" }
133.0 "Storm Pulse" Ability { id: "27DC", source: "Byakko" }
135.1 "--untargetable--"
135.2 "--sync--" Ability { id: "265E", source: "Hakutei" }
136.6 "The Voice Of Thunder" Ability { id: "27F7", source: "Hakutei" }
159.8 "The Roar Of Thunder" Ability { id: "27F9", source: "Hakutei" }
162.9 "--untargetable--"
191.1 "--sync--" Ability { id: "27EE", source: "Byakko" } window 200,5
197.2 "Sweep The Leg" Ability { id: "27F3", source: "Byakko" }
208.1 "Imperial Guard" Ability { id: "27F1", source: "Hakutei" }
208.4 "--sync--" Ability { id: "27EE", source: "Byakko" }
220.2 "Imperial Guard" Ability { id: "27F1", source: "Hakutei" }
222.6 "--sync--" Ability { id: "27EE", source: "Byakko" }
228.7 "Sweep The Leg" Ability { id: "27F3", source: "Byakko" }
237.3 "Imperial Guard" Ability { id: "27F1", source: "Hakutei" }
250.1 "--sync--" Ability { id: "2A2A", source: "Byakko" }
265.1 "Fell Swoop" Ability { id: "27FB", source: "Byakko" } window 300,10
273.1 "--targetable--"
284.4 "Heavenly Strike" Ability { id: "27DA", source: "Byakko" }
290.5 "Answer On High" Ability { id: "27E4", source: "Byakko" }
295.6 "Hundredfold Havoc" Ability { id: "27E5", source: "Byakko" } duration 3.2
296.6 "State Of Shock 1" Ability { id: "27E0", source: "Byakko" }
297.7 "Clutch" Ability { id: "27E1", source: "Byakko" }
298.6 "Hundredfold Havoc" Ability { id: "27E5", source: "Byakko" } duration 3.2
304.0 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
306.9 "State Of Shock 2" Ability { id: "2756", source: "Byakko" }
307.9 "Clutch" Ability { id: "27E1", source: "Byakko" }
314.1 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
320.8 "Sweep The Leg" Ability { id: "27DB", source: "Byakko" }
330.9 "--center--" Ability { id: "2757", source: "Byakko" } window 10,10
335.2 "Unrelenting Anguish" Ability { id: "27ED", source: "Byakko" }
341.4 "Storm Pulse x2" Ability { id: "27DC", source: "Byakko" }
345.6 "Bombogenesis" Ability { id: "27E7", source: "Byakko" }
351.6 "Ominous Wind" Ability { id: "27EB", source: "Byakko" }
353.6 "Gale Force" Ability { id: "27E8", source: "Byakko" }
361.0 "Fire And Lightning" Ability { id: "27D9", source: "Byakko" }
364.1 "--north--" Ability { id: "2757", source: "Byakko" }
369.9 "Fire And Lightning" Ability { id: "27D9", source: "Byakko" }
373.1 "--north--" Ability { id: "2757", source: "Byakko" }
374.5 "Dance Of The Incomplete" Ability { id: "25D1", source: "Byakko" }
379.5 "--tiger targetable--"
388.8 "--tiger untargetable--"
394.5 "White Herald" Ability { id: "27FA", source: "Hakutei" }
396.5 "--tiger targetable--"
396.8 "Distant Clap" Ability { id: "27DD", source: "Byakko" }
400.7 "Fire And Lightning" Ability { id: "27DE", source: "Hakutei" }
405.0 "Distant Clap" Ability { id: "27DD", source: "Byakko" }
408.9 "Fire And Lightning" Ability { id: "27DE", source: "Hakutei" }
416.1 "Steel Claw" Ability { id: "27DF", source: "Hakutei" }
416.4 "Heavenly Strike" Ability { id: "27DA", source: "Byakko" }
422.4 "--sync--" Ability { id: "265E", source: "Hakutei" }
423.9 "The Voice Of Thunder" Ability { id: "27F7", source: "Hakutei" }
436.5 "Storm Pulse x2" Ability { id: "27DC", source: "Byakko" }
447.1 "The Roar Of Thunder" Ability { id: "27F9", source: "Hakutei" }
450.6 "--sync--" Ability { id: "29E5", source: "Hakutei" }
451.5 "--sync--" Ability { id: "29E4", source: "Byakko" }
453.5 "--jump--" Ability { id: "2757", source: "Byakko" }
459.3 "Fire And Lightning" Ability { id: "27D9", source: "Byakko" }
474.5 "Storm Pulse x2" Ability { id: "27DC", source: "Byakko" }
484.8 "Bombogenesis" Ability { id: "27E7", source: "Byakko" }
487.0 "Answer On High" Ability { id: "27E4", source: "Byakko" }
492.0 "Hundredfold Havoc" Ability { id: "27E5", source: "Byakko" } duration 3.2
492.9 "Gale Force" Ability { id: "27E8", source: "Byakko" }
495.1 "Hundredfold Havoc" Ability { id: "27E5", source: "Byakko" } duration 3.2
495.8 "State Of Shock 1" Ability { id: "27E0", source: "Byakko" }
496.9 "Clutch" Ability { id: "27E1", source: "Byakko" }
503.2 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
505.8 "State Of Shock 2" Ability { id: "2756", source: "Byakko" }
506.9 "Clutch" Ability { id: "27E1", source: "Byakko" }
513.2 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
519.7 "Sweep The Leg" Ability { id: "27DB", source: "Byakko" }
534.2 "Heavenly Strike" Ability { id: "27DA", source: "Byakko" }
544.5 "Storm Pulse x2" Ability { id: "27DC", source: "Byakko" }
557.9 "Distant Clap" Ability { id: "27DD", source: "Byakko" }
564.1 "Heavenly Strike" Ability { id: "27DA", source: "Byakko" }
572.2 "--center--" Ability { id: "2757", source: "Byakko" }
576.3 "Unrelenting Anguish" Ability { id: "27ED", source: "Byakko" }
582.4 "Storm Pulse x2" Ability { id: "27DC", source: "Byakko" }
586.7 "Bombogenesis" Ability { id: "27E7", source: "Byakko" }
592.8 "Ominous Wind" Ability { id: "27EB", source: "Byakko" }
594.7 "Gale Force" Ability { id: "27E8", source: "Byakko" }
602.1 "Fire And Lightning" Ability { id: "27D9", source: "Byakko" }
605.3 "--north--" Ability { id: "2757", source: "Byakko" }
611.0 "Fire And Lightning" Ability { id: "27D9", source: "Byakko" }
626.2 "Storm Pulse x2" Ability { id: "27DC", source: "Byakko" }
634.4 "Answer On High" Ability { id: "27E4", source: "Byakko" }
639.4 "Hundredfold Havoc" Ability { id: "27E5", source: "Byakko" }
640.5 "State Of Shock 1" Ability { id: "27E0", source: "Byakko" }
641.6 "Clutch" Ability { id: "27E1", source: "Byakko" }
642.5 "Hundredfold Havoc" Ability { id: "27E5", source: "Byakko" }
647.9 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
650.8 "State Of Shock 2" Ability { id: "2756", source: "Byakko" }
651.8 "Clutch" Ability { id: "27E1", source: "Byakko" }
658.1 "Highest Stakes" Ability { id: "27E2", source: "Byakko" }
664.8 "Sweep The Leg" Ability { id: "27DB", source: "Byakko" }
674.9 "--center--" Ability { id: "2757", source: "Byakko" }
680.2 "Storm Pulse x4" Ability { id: "27DC", source: "Byakko" }
696.3 "Storm Pulse Enrage" Ability { id: "2A09", source: "Byakko" }`);__add("04-sb/trial/byakko-ex.ts",byakko_ex_default);})();
