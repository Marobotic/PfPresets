(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"EdensGateDescent",zoneId:zone_id_default.EdensGateDescent,timelineFile:"e2n.txt",timelineTriggers:[{id:"E2N Punishing Ray",regex:/Punishing Ray/,beforeSeconds:9,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Puddles",de:"Flächen nehmen",fr:"Allez dans les zones au sol",ja:"踏む",cn:"踩圈",ko:"장판 밟기",tc:"踩圈"}}}],triggers:[{id:"E2N Shadowflame Tank",type:"StartsUsing",netRegex:{id:"3E4D",source:"Voidwalker"},response:Responses.tankBuster()},{id:"E2N Shadowflame Healer",type:"StartsUsing",netRegex:{id:"3E4D",source:"Voidwalker",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.tankBusters}},{id:"E2N Entropy",type:"StartsUsing",netRegex:{id:"3E6D",source:"Voidwalker",capture:!1},response:Responses.aoe()},{id:"E2N Doomvoid Slicer",type:"StartsUsing",netRegex:{id:"3E3C",source:"Voidwalker",capture:!1},response:Responses.getUnder()},{id:"E2N Empty Hate",type:"StartsUsing",netRegex:{id:"3E46",source:"The Hand Of Erebos",capture:!1},response:Responses.knockback("info")},{id:"E2N Darkfire Counter",type:"StartsUsing",netRegex:{id:"3E42",source:"Voidwalker",capture:!1},run:data=>data.fireCount=(data.fireCount??0)+1},{id:"E2N Dark Fire No Waiting",type:"HeadMarker",netRegex:{id:"004C"},condition:conditions_default.targetIsYou(),response:Responses.spread("alert")},{id:"E2N Unholy Darkness No Waiting",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"E2N Shadoweye No Waiting",type:"HeadMarker",netRegex:{id:"00B3"},response:Responses.lookAwayFromTarget()},{id:"E2N Dark Fire Collect",type:"HeadMarker",netRegex:{id:"00B5"},run:(data,matches)=>{data.spell??(data.spell={}),data.spell[matches.target]="fire"}},{id:"E2N Dark Fire Waiting",type:"HeadMarker",netRegex:{id:"00B5"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Delayed Fire",de:"Verzögertes Feuer",fr:"Feu retardé",ja:"遅延ファイア",cn:"延迟火",ko:"지연술 파이가",tc:"延遲火"}}},{id:"E2N Countdown Marker Fire",type:"HeadMarker",netRegex:{id:"00B8"},condition:(data,matches)=>data.me===matches.target&&data.spell?.[data.me]==="fire",alertText:(data,_matches,output)=>data.fireCount===3?output.spreadDontStack():output.spread(),outputStrings:{spreadDontStack:{en:"Spread (don't stack!)",de:"Verteilen (nicht zusammen stehen)",fr:"Dispersez-vous (ne vous packez pas)",ja:"散開 (重ならない)",cn:"分散（别去分摊！）",ko:"산개 (쉐어 맞으면 안됨)",tc:"分散 (別去分攤!)"},spread:outputs_default.spread}},{id:"E2N Unholy Darkness Collect",type:"HeadMarker",netRegex:{id:"00B4"},run:(data,matches)=>{data.spell??(data.spell={}),data.spell[matches.target]="stack"}},{id:"E2N Unholy Darkness Waiting",type:"HeadMarker",netRegex:{id:"00B4"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Delayed Stack",de:"Verzögertes sammeln",fr:"Package retardé",ja:"遅延頭割り",cn:"延迟分摊",ko:"지연술 쉐어징",tc:"延遲分攤"}}},{id:"E2N Countdown Marker Unholy Darkness",type:"HeadMarker",netRegex:{id:"00B8"},condition:(data,matches)=>data.spell?.[data.me]==="fire"&&data.fireCount===3?!1:data.spell?.[matches.target]==="stack",response:Responses.stackMarkerOn()},{id:"E2N Shadoweye Collect",type:"HeadMarker",netRegex:{id:"00B7"},run:(data,matches)=>{data.spell??(data.spell={}),data.spell[matches.target]="eye"}},{id:"E2N Shadoweye Waiting",type:"HeadMarker",netRegex:{id:"00B7"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Delayed Shadoweye",de:"Verzögertes Schattenauge",fr:"Œil de l'ombre retardé",ja:"遅延シャドウアイ",cn:"延迟石化眼",ko:"지연술 그림자시선",tc:"延遲石化眼"}}},{id:"E2N Countdown Marker Shadoweye",type:"HeadMarker",netRegex:{id:"00B8"},condition:(data,matches)=>data.spell?.[matches.target]==="eye",delaySeconds:2,response:Responses.lookAwayFromTarget("alarm")},{id:"E2N Countdown Marker Shadoweye You",type:"HeadMarker",netRegex:{id:"00B8"},condition:(data,matches)=>data.me===matches.target&&data.spell?.[matches.target]==="eye",delaySeconds:2,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Eye on YOU",de:"Auge auf DIR",fr:"Œil de l'ombre sur VOUS",ja:"自分にシャドウアイ",cn:"石化眼点名",ko:"시선징 대상자",tc:"石化眼點名"}}},{id:"E2N Countdown Marker Cleanup",type:"HeadMarker",netRegex:{id:"00B8"},delaySeconds:10,run:(data,matches)=>delete data.spell?.[matches.target]}],timelineReplace:[{locale:"de",replaceSync:{"The Hand of Erebos":"Arm des Erebos",Voidwalker:"Nichtswandler"},replaceText:{"Dark Fire III":"Dunkel-Feuga","Doomvoid Guillotine":"Nichtsmarter-Fallbeil","Doomvoid Slicer":"Nichtsmarter-Sense","Empty Hate":"Gähnender Abgrund",Entropy:"Entropie","Punishing Ray":"Strafender Strahl",Shadoweye:"Schattenauge",Shadowflame:"Schattenflamme","Spell-In-Waiting":"Verzögerung","Unholy Darkness":"Unheiliges Dunkel"}},{locale:"fr",replaceSync:{"The Hand of Erebos":"Bras d'Érèbe",Voidwalker:"Marcheuse du néant"},replaceText:{"Dark Fire III":"Méga Feu ténébreux","Doomvoid Guillotine":"Guillotine du néant ravageur","Doomvoid Slicer":"Entaille du néant ravageur","Empty Hate":"Vaine malice",Entropy:"Entropie","Punishing Ray":"Rayon punitif",Shadoweye:"Œil de l'ombre",Shadowflame:"Flamme d'ombre","Spell-in-Waiting":"Déphasage incantatoire","Unholy Darkness":"Miracle sombre"}},{locale:"ja",replaceSync:{"The Hand of Erebos":"エレボスの巨腕",Voidwalker:"ヴォイドウォーカー"},replaceText:{"Dark Fire III":"ダークファイガ","Doomvoid Guillotine":"ドゥームヴォイド・ギロチン","Doomvoid Slicer":"ドゥームヴォイド・スライサー","Empty Hate":"虚ろなる悪意",Entropy:"エントロピー","Punishing Ray":"パニッシュレイ",Shadoweye:"シャドウアイ",Shadowflame:"シャドーフレイム","Spell-in-Waiting":"ディレイスペル","Unholy Darkness":"ダークホーリー"}},{locale:"cn",replaceSync:{"The Hand of Erebos":"厄瑞玻斯的巨腕",Voidwalker:"虚无行者"},replaceText:{"Dark Fire III":"黑暗爆炎","Doomvoid Guillotine":"末日虚无断","Doomvoid Slicer":"末日虚无切","Empty Hate":"空无的恶意",Entropy:"熵","Punishing Ray":"惩戒之光",Shadoweye:"暗影之眼",Shadowflame:"暗影炎","Spell-in-Waiting":"延迟咏唱","Unholy Darkness":"黑暗神圣"}},{locale:"tc",replaceSync:{"The Hand of Erebos":"厄瑞玻斯的巨腕",Voidwalker:"虛無行者"},replaceText:{"Dark Fire III":"黑暗大火焰","Doomvoid Guillotine":"末日虛無斷","Doomvoid Slicer":"末日虛無切","Empty Hate":"空無的惡意",Entropy:"熵","Punishing Ray":"懲戒之光",Shadoweye:"暗影之眼",Shadowflame:"暗影炎","Spell-in-Waiting":"延遲詠唱","Unholy Darkness":"黑暗神聖"}},{locale:"ko",replaceSync:{"The Hand of Erebos":"에레보스의 팔",Voidwalker:"보이드워커"},replaceText:{"Dark Fire III":"다크 파이가","Doomvoid Guillotine":"파멸의 보이드 절단","Doomvoid Slicer":"파멸의 보이드 베기","Empty Hate":"공허한 악의",Entropy:"엔트로피","Punishing Ray":"응징의 빛줄기",Shadoweye:"그림자 시선",Shadowflame:"그림자 불꽃","Spell-in-Waiting":"지연술","Unholy Darkness":"다크 홀리"}}]},e2n_default=triggerSet;__add("05-shb/raid/e2n.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Spell-In-Waiting"
0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
10.7 "Doomvoid Guillotine" Ability { id: "3E3B", source: "Voidwalker" } window 11,5
27.7 "Doomvoid Slicer" Ability { id: "3E3C", source: "Voidwalker" }
46.7 "Shadowflame" Ability { id: "3E4D", source: "Voidwalker" }
59.4 "Dark Fire III" Ability { id: "3E43", source: "Voidwalker" } window 60,5
67.4 "Unholy Darkness" Ability { id: "3E40", source: "Voidwalker" }
72.7 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
91.2 "Dark Fire III" Ability { id: "3E43", source: "Voidwalker" }
92.9 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
111.4 "Unholy Darkness" Ability { id: "3E40", source: "Voidwalker" }
113.3 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
127.3 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
146.4 "Dark Fire III" Ability { id: "3E43", source: "Voidwalker" }
146.4 "Unholy Darkness" Ability { id: "3E40", source: "Voidwalker" }
156.8 "Entropy" Ability { id: "3E6E", source: "Voidwalker" } window 200,5
167.3 "Empty Hate" Ability { id: "3E46", source: "The Hand of Erebos" }
174.3 "Doomvoid Guillotine" Ability { id: "3E3B", source: "Voidwalker" }
184.3 "Empty Hate" Ability { id: "3E46", source: "The Hand of Erebos" }
191.3 "Doomvoid Slicer" Ability { id: "3E3C", source: "Voidwalker" }
206.3 "Shadowflame" Ability { id: "3E4D", source: "Voidwalker" }
216.8 "Entropy" Ability { id: "3E6E", source: "Voidwalker" } window 50,5
223.3 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
230.3 "Punishing Ray" Ability { id: "3E47", source: "Voidwalker" }
241.3 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
252.4 "Unholy Darkness" Ability { id: "3E40", source: "Voidwalker" }
259.4 "Dark Fire III" Ability { id: "3E43", source: "Voidwalker" }
270.3 "Empty Hate" Ability { id: "3E46", source: "The Hand of Erebos" }
277.3 "Punishing Ray" Ability { id: "3E47", source: "Voidwalker" }
286.8 "Entropy" Ability { id: "3E6E", source: "Voidwalker" }
296.0 "Shadoweye" Ability { id: "40B7", source: "Voidwalker" }
301.3 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
316.3 "Doomvoid Guillotine" Ability { id: "3E3B", source: "Voidwalker" }
331.3 "Doomvoid Slicer" Ability { id: "3E3C", source: "Voidwalker" }
331.4 "Shadoweye" Ability { id: "40B7", source: "Voidwalker" }
351.8 "Entropy" Ability { id: "3E6E", source: "Voidwalker" }
360.3 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
366.3 "Empty Hate" Ability { id: "3E46", source: "The Hand of Erebos" }
374.3 "Punishing Ray" Ability { id: "3E47", source: "Voidwalker" }
383.3 "Spell-In-Waiting" Ability { id: "3E3E", source: "Voidwalker" }
394.5 "Unholy Darkness" Ability { id: "3E40", source: "Voidwalker" }
401.5 "Dark Fire III" Ability { id: "3E43", source: "Voidwalker" }
408.4 "Shadowflame" Ability { id: "3E4D", source: "Voidwalker" }
416.4 "Doomvoid Guillotine" Ability { id: "3E3B", source: "Voidwalker" }
426.4 "Empty Hate" Ability { id: "3E46", source: "The Hand of Erebos" }
431.4 "Doomvoid Slicer" Ability { id: "3E3C", source: "Voidwalker" }
441.1 "Shadoweye" Ability { id: "40B7", source: "Voidwalker" }
450.4 "Shadowflame" Ability { id: "3E4D", source: "Voidwalker" }
461.8 "Entropy" Ability { id: "3E6E", source: "Voidwalker" } window 50,50 jump 351.8
470.3 "Spell-In-Waiting"
476.3 "Empty Hate"
484.3 "Punishing Ray"
493.3 "Spell-In-Waiting"
504.5 "Unholy Darkness"
511.5 "Dark Fire III"
518.4 "Shadowflame"
526.4 "Doomvoid Guillotine"
536.4 "Empty Hate"
541.4 "Doomvoid Slicer"
551.1 "Shadoweye"
560.4 "Shadowflame"`);__add("05-shb/raid/e2n.ts",e2n_default);})();
