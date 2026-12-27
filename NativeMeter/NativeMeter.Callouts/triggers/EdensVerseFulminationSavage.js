(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"EdensVerseFulminationSavage",zoneId:zone_id_default.EdensVerseFulminationSavage,timelineFile:"e5s.txt",timelineTriggers:[{id:"E5S Stepped Leader Next",regex:/^Stepped Leader$/,beforeSeconds:15,run:data=>data.steppedLeaderNext=!0}],triggers:[{id:"E5S Surge Protection Gain",type:"GainsEffect",netRegex:{effectId:"8B4"},condition:conditions_default.targetIsYou(),run:data=>data.surgeProtection=!0},{id:"E5S Surge Protection Loss",type:"LosesEffect",netRegex:{effectId:"8B4"},condition:conditions_default.targetIsYou(),run:data=>data.surgeProtection=!1},{id:"E5S Stratospear Summons",type:"Ability",netRegex:{id:"4BA5",source:"Ramuh",capture:!1},condition:data=>!data.seenFirstSpear,delaySeconds:5,infoText:(_data,_matches,output)=>output.text(),run:data=>data.seenFirstSpear=!0,outputStrings:{text:{en:"Look for small spear",de:"Halt nach kleinem Speer ausschau",fr:"Allez sur la petite lance",ja:"低い杖を探す",cn:"找短矛",ko:"작은 지팡이 확인",tc:"找短矛"}}},{id:"E5S Tribunal Summons",type:"StartsUsing",netRegex:{id:"4BAC",source:"Ramuh",capture:!1},infoText:(data,_matches,output)=>data.seenFirstAdd?output.lookForAdds():data.furysBoltActive?output.bigKnockback():output.shortKnockback(),run:data=>data.seenFirstAdd=!0,outputStrings:{lookForAdds:{en:"Look for adds",de:"Halt nach dem Add ausschau",fr:"Cherchez les adds",ja:"雑魚に注意",cn:"注意小怪冲锋",ko:"쫄 위치 확인",tc:"注意小怪衝鋒"},bigKnockback:{en:"Big Knockback",de:"Weiter Rückstoß",fr:"Forte poussée",ja:"遠いノックバック",cn:"长击退",ko:"긴 넉백",tc:"長擊退"},shortKnockback:{en:"Short Knockback",de:"Kurzer Rückstoß",fr:"Faible poussée",ja:"短いノックバック",cn:"短击退",ko:"짧은 넉백",tc:"短擊退"}}},{id:"E5S Fury's Bolt",type:"StartsUsing",netRegex:{id:"4BAA",source:"Ramuh",capture:!1},alertText:(data,_matches,output)=>{if(!data.surgeProtection&&!data.steppedLeaderNext)return output.text()},outputStrings:{text:{en:"Grab an orb",de:"Einen Orb nehmen",fr:"Prenez un orbe",ja:"雷玉を取る",cn:"吃球",ko:"구슬 줍기",tc:"吃球"}}},{id:"E5S Fury's Bolt Gain",type:"GainsEffect",netRegex:{effectId:"8B7",capture:!1},run:data=>data.furysBoltActive=!0},{id:"E5S Fury's Bolt Lose",type:"LosesEffect",netRegex:{effectId:"8B7",capture:!1},run:data=>data.furysBoltActive=!1},{id:"E5S Fury's Fourteen",type:"StartsUsing",netRegex:{id:"4BAB",source:"Ramuh",capture:!1},condition:data=>!data.furysFourteenCounter||data.furysFourteenCounter<2,alertText:(data,_matches,output)=>{if(!data.surgeProtection)return output.text()},run:data=>data.furysFourteenCounter=(data.furysFourteenCounter??0)+1,outputStrings:{text:{en:"Grab an orb",de:"Einen Orb nehmen",fr:"Prenez un orbe",ja:"雷玉を取る",cn:"吃球",ko:"구슬 줍기",tc:"吃球"}}},{id:"E5S Judgment Volts",type:"StartsUsing",netRegex:{id:"4BB5",source:"Ramuh",capture:!1},response:Responses.aoe()},{id:"E5S Stepped Leader",type:"StartsUsing",netRegex:{id:"4BC6",source:"Ramuh",capture:!1},alertText:(data,_matches,output)=>data.furysBoltActive?output.donutAoe():output.readySpread(),outputStrings:{readySpread:{en:"Ready Spread",de:"Bereitmachen zum Verteilen",fr:"Dispersion bientôt",ja:"散開準備",cn:"准备分散",ko:"산개 준비",tc:"準備分散"},donutAoe:{en:"donut AoE",de:"Donut AoE",fr:"AoE en donut",ja:"ドーナツ範囲",cn:"环形AOE",ko:"도넛 장판",tc:"環形AOE"}}},{id:"E5S Stepped Leader Spread",type:"StartsUsing",netRegex:{id:"4BC6",source:"Ramuh",capture:!1},condition:data=>!data.furysBoltActive,delaySeconds:3,response:Responses.moveAway("alarm")},{id:"E5S Stepped Leader Cast",type:"Ability",netRegex:{id:"4BC6",source:"Ramuh",capture:!1},run:data=>data.steppedLeaderNext=!1},{id:"E5S Crippling Blow",type:"StartsUsing",netRegex:{id:"4BCA",source:"Ramuh"},response:Responses.tankBuster()},{id:"E5S Stormcloud Summons",type:"StartsUsing",netRegex:{id:"4BB8",source:"Ramuh",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Position for Stormcloud",de:"Position für die Wolke",fr:"Positions pour les nuages",ja:"雷雲散開",cn:"雷云站位",ko:"번개 구름 위치 잡기",tc:"雷雲站位"}}},{id:"E5S Stormcloud Cleanse",type:"HeadMarker",netRegex:{id:"00D2"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Cleanse In Cloud",de:"In der Wolke reinigen",fr:"Purifiez-vous dans le nuage",ja:"雷雲の範囲攻撃でデバフ解除",cn:"雷云清Debuff",ko:"디버프 제거하기",tc:"雷雲清Debuff"}}},{id:"E5S Stormcloud Drop",type:"HeadMarker",netRegex:{id:"006E"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop Cloud Away",de:"Wolke drausen ablegen",fr:"Déposez le nuage à l'extérieur",ja:"外に雷雲を捨てる",cn:"远离放雷云",ko:"번개 구름 소환자",tc:"遠離放雷雲"}}},{id:"E5S Centaur's Charge",type:"StartsUsing",netRegex:{id:"4BAD",source:"Ramuh",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Be in your position",de:"Befinde dich auf deiner Position!",fr:"Placez-vous à votre position",ja:"突進、自分の位置へ",cn:"冲锋站位",ko:"자기 위치에 있기",tc:"衝鋒站位"}}},{id:"E5S Chain Lightning",type:"StartsUsing",netRegex:{id:"4BC4",source:"Ramuh",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Ready for Chain",de:"Bereit für Kettenblitz",fr:"Préparez-vous pour la chaine",ja:"チェインライトニング準備",cn:"雷光链",ko:"체인 라이트닝 준비",tc:"雷光鏈"}}},{id:"E5S Levinforce",type:"StartsUsing",netRegex:{id:"4BCC",source:"Ramuh",capture:!1},response:Responses.knockback()}],timelineReplace:[{locale:"de",replaceSync:{Stormcloud:"Cumulonimbus-Wolke",Ramuh:"Ramuh",Raiden:"Raiden","Will Of Ixion":"Ixion-Spiegelung"},replaceText:{"Volt Strike":"Voltschlag","Tribunal Summons":"Gedankenentstehung",Thunderstorm:"Gewitter","Stratospear Summons":"Stromgenerierung","Stormcloud Summons":"Elektrizitätsgenerierung","Stepped Leader":"Leuchtspur","Shock Blast":"Schockstoß","Lightning Bolt":"Blitzschlag",Levinforce:"Blitzkraft","Judgment Volts":"Gewitter des Urteils","Judgment Jolt":"Blitz des Urteils",Impact:"Impakt",Gallop:"Galopp","Fury's Fourteen":"Wütende Vierzehn","Fury's Bolt":"Wütender Blitz","Executor Summons":"Wächtergenerierung","Crippling Blow":"Verkrüppelnder Schlag","Chaos Strike":"Chaosschlag","Chain Lightning":"Kettenblitz","Centaur's Charge":"Zentaurenansturm"}},{locale:"fr",replaceSync:{stormcloud:"Cumulonimbus",Ramuh:"Ramuh",Raiden:"Raiden","Will Of Ixion":"Réplique d'Ixion"},replaceText:{"\\?":" ?","Volt Strike":"Frappe d'éclair","Tribunal Summons":"Manifestations de l'esprit",Thunderstorm:"Tempête de foudre","Stratospear Summons":"Conjuration de dards","Stormcloud Summons":"Nuage d'orage","Stepped Leader":"Traceur","Shock Blast":"Impact foudroyant","Lightning Bolt":"Éclair de foudre",Levinforce:"Déflagration fulgurante","Judgment Volts":"Éclair de chaleur du jugement","Judgment Jolt":"Front orageux du jugement",Impact:"Impact",Gallop:"Galop","Fury's Fourteen":"Boules de foudre - Quattordecim","Fury's Bolt":"Boules de foudre","Executor Summons":"Disjonction corporelle","Crippling Blow":"Coup handicapant","Chaos Strike":"Frappe chaotique","Chain Lightning":"Chaîne d'éclairs","Centaur's Charge":"Charge centaure"}},{locale:"ja",replaceSync:{stormcloud:"積乱雲",Ramuh:"ラムウ",Raiden:"ライディーン","Will Of Ixion":"イクシオン・ミラージュ"},replaceText:{"Volt Strike":"ボルトストライク","Tribunal Summons":"思念体生成",Thunderstorm:"サンダーストーム","Stratospear Summons":"武具生成","Stormcloud Summons":"雷雲生成","Stepped Leader":"ステップトリーダー","Shock Blast":"ショックブラスト","Lightning Bolt":"落雷",Levinforce:"ライトニングフォース","Judgment Volts":"裁きの熱雷","Judgment Jolt":"裁きの界雷",Impact:"衝撃",Gallop:"ギャロップ","Fury's Fourteen":"フォーティーン・チャージボルト","Fury's Bolt":"チャージボルト","Executor Summons":"分離体生成","Crippling Blow":"痛打","Chaos Strike":"カオスストライク","Chain Lightning":"チェインライトニング","Centaur's Charge":"セントールチャージ"}},{locale:"cn",replaceSync:{stormcloud:"雷暴云","(?<! )Ramuh":"拉姆","Will Of Ramuh":"拉姆幻影",Raiden:"雷电","Will Of Ixion":"伊克西翁幻影"},replaceText:{"Volt Strike":"雷电强袭","Tribunal Summons":"生成幻影",Thunderstorm:"雷暴","Stratospear Summons":"生成武具","Stormcloud Summons":"生成雷暴云","Stepped Leader":"梯级先导","Shock Strike":"轰雷","Shock Blast":"震荡爆雷","Shock(?! )":"放电","Lightning Bolt":"落雷",Levinforce:"雷霆之力","Judgment Volts":"制裁之热雷","Judgment Jolt":"制裁之界雷",Impact:"冲击",Gallop:"飞驰","Fury's Fourteen":"十四重蓄雷","Fury's Bolt":"蓄雷","Executor Summons":"生成仆从","Deadly Discharge":"死亡冲锋","Crippling Blow":"痛击","Chaos Strike":"混乱冲击","Chain Lightning":"雷光链","Centaur's Charge":"人马冲锋"}},{locale:"tc",replaceSync:{stormcloud:"雷暴雲","(?<! )Ramuh":"拉姆","Will Of Ramuh":"拉姆幻影",Raiden:"雷電","Will Of Ixion":"伊克西翁幻影"},replaceText:{"Volt Strike":"雷電強襲","Tribunal Summons":"生成幻影",Thunderstorm:"雷暴","Stratospear Summons":"生成武具","Stormcloud Summons":"生成雷暴雲","Stepped Leader":"梯級先導","Shock Strike":"轟雷","Shock Blast":"震盪爆雷","Shock(?! )":"放電","Lightning Bolt":"落雷",Levinforce:"雷霆之力","Judgment Volts":"制裁之熱雷","Judgment Jolt":"制裁之界雷",Impact:"衝擊",Gallop:"飛馳","Fury's Fourteen":"十四重蓄雷","Fury's Bolt":"蓄雷","Executor Summons":"生成僕從","Deadly Discharge":"死亡衝鋒","Crippling Blow":"痛擊","Chaos Strike":"混亂衝擊","Chain Lightning":"雷光鏈","Centaur's Charge":"人馬衝鋒"}},{locale:"ko",replaceSync:{stormcloud:"적란운","(?<! )Ramuh":"라무","Will Of Ramuh":"라무의 환영",Raiden:"뇌전","Will Of Ixion":"익시온의 환영"},replaceText:{"Volt Strike":"전기 충격","Tribunal Summons":"사념체 생성",Thunderstorm:"번개 폭풍","Stratospear Summons":"무기 생성","Stormcloud Summons":"번개구름 생성","Stepped Leader":"계단형 선도","Shock Strike":"번개 충격","Shock Blast":"번개 충격파","Shock(?! )":"방전","Lightning Bolt":"낙뢰",Levinforce:"천둥의 기세","Judgment Volts":"심판의 열뢰","Judgment Jolt":"심판의 계뢰",Impact:"충격",Gallop:"습보","Fury's Fourteen":"14연속 번개 충전","Fury's Bolt":"번개 충전","Executor Summons":"분리체 생성","Deadly Discharge":"죽음의 방전","Crippling Blow":"통타","Chaos Strike":"혼돈의 일격","Chain Lightning":"번개 사슬","Centaur's Charge":"켄타우로스 돌진"}}]},e5s_default=triggerSet;__add("05-shb/raid/e5s.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
12.0 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" } window 12,20
22.2 "Stratospear Summons" Ability { id: "4BA5", source: "Ramuh" }
27.1 "Impact" Ability { id: "4E3B", source: "Ramuh" }
35.6 "Judgment Jolt" Ability { id: "4BA6", source: "Ramuh" }
42.7 "Executor Summons" Ability { id: "4BBC", source: "Ramuh" }
52.2 "Fury's Bolt" Ability { id: "4BAA", source: "Ramuh" }
63.3 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
69.5 "Shock Blast" Ability { id: "4BBE", source: "Raiden" }
73.4 "Crippling Blow" Ability { id: "4BCA", source: "Ramuh" }
79.7 "Stormcloud Summons" Ability { id: "4BB8", source: "Ramuh" }
84.8 "Chaos Strike" Ability { id: "4BBB", source: "Ramuh" }
89.2 "--sync--" Ability { id: "4BCB", source: "Ramuh" }
89.9 "Lightning Bolt" duration 24.5 # Ability { id: "4BB9", source: "Stormcloud" }
96.2 "Levinforce" Ability { id: "4BCC", source: "Ramuh" }
110.6 "Fury's Bolt?" Ability { id: "4BAA", source: "Ramuh" }
117.7 "Tribunal Summons" Ability { id: "4BAC", source: "Ramuh" }
128.6 "Gallop" Ability { id: "4BB3", source: "Will Of Ixion" }
138.1 "Crippling Blow" Ability { id: "4BCA", source: "Ramuh" }
148.3 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
155.5 "Fury's Bolt" Ability { id: "4BAA", source: "Ramuh" }
163.6 "Thunderstorm" Ability { id: "4BBF", source: "Ramuh" }
174.5 "Volt Strike" Ability { id: "4BC3", source: "Ramuh" }
182.6 "Volt Strike" Ability { id: "4BC3", source: "Ramuh" }
189.1 "Executor Summons" Ability { id: "4BBC", source: "Ramuh" }
198.5 "Crippling Blow" Ability { id: "4BCA", source: "Ramuh" }
210.1 "Stepped Leader" Ability { id: "4BC7", source: "Ramuh" }
215.9 "Shock Blast" Ability { id: "4BBE", source: "Raiden" }
221.2 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
230.5 "Fury's Fourteen" Ability { id: "4BAB", source: "Ramuh" }
244.6 "Stratospear Summons" Ability { id: "4BA5", source: "Ramuh" }
249.5 "Impact" Ability { id: "4E3B", source: "Ramuh" }
253.0 "Tribunal Summons" Ability { id: "4BAC", source: "Ramuh" }
255.4 "--sync--" Ability { id: "4BCB", source: "Ramuh" }
262.3 "Centaur's Charge" Ability { id: "4BAD", source: "Ramuh" }
267.3 "Gallop" Ability { id: "4BB3", source: "Will Of Ixion" }
267.5 "Judgment Jolt" Ability { id: "4BA9", source: "Will Of Ramuh" }
279.1 "Fury's Bolt" Ability { id: "4BAA", source: "Ramuh" }
287.9 "Stepped Leader" Ability { id: "4BC8", source: "Ramuh" }
297.8 "Chain Lightning" Ability { id: "4BC4", source: "Ramuh" }
301.6 "Chain Lightning 1" #Ability { id: "4BC5", source: "Ramuh" }
305.2 "Crippling Blow" Ability { id: "4BCA", source: "Ramuh" }
305.3 "Chain Lightning 2" #Ability { id: "4BC5", source: "Ramuh" }
309.0 "Chain Lightning 3" #Ability { id: "4BC5", source: "Ramuh" }
312.7 "Chain Lightning 4" #Ability { id: "4BC5", source: "Ramuh" }
316.4 "Chain Lightning 5" #Ability { id: "4BC5", source: "Ramuh" }
317.4 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
320.1 "Chain Lightning 6" #Ability { id: "4BC5", source: "Ramuh" }
323.8 "Chain Lightning 7" #Ability { id: "4BC5", source: "Ramuh" }
327.5 "Chain Lightning 8" #Ability { id: "4BC5", source: "Ramuh" }
329.6 "Executor Summons" Ability { id: "4BBC", source: "Ramuh" }
337.0 "Fury's Bolt" Ability { id: "4BAA", source: "Ramuh" }
346.2 "Thunderstorm" Ability { id: "4BBF", source: "Ramuh" }
356.4 "Shock Blast" Ability { id: "4BBE", source: "Raiden" }
357.1 "Volt Strike" Ability { id: "4BC3", source: "Ramuh" }
365.2 "Volt Strike" Ability { id: "4BC3", source: "Ramuh" }
368.0 "Stepped Leader" Ability { id: "4BC7", source: "Ramuh" }
380.1 "Crippling Blow" Ability { id: "4BCA", source: "Ramuh" }
388.3 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
395.6 "Fury's Fourteen" Ability { id: "4BAB", source: "Ramuh" }
411.7 "Stratospear Summons" Ability { id: "4BA5", source: "Ramuh" }
416.6 "Impact" Ability { id: "4E3B", source: "Ramuh" }
420.1 "Tribunal Summons" Ability { id: "4BAC", source: "Ramuh" }
422.5 "--sync--" Ability { id: "4BCB", source: "Ramuh" }
429.4 "Centaur's Charge" Ability { id: "4BAD", source: "Ramuh" }
434.4 "Gallop" Ability { id: "4BB3", source: "Will Of Ixion" }
434.6 "Judgment Jolt" Ability { id: "4BA9", source: "Will Of Ramuh" }
440.2 "Fury's Bolt" Ability { id: "4BAA", source: "Ramuh" }
450.4 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
460.5 "Stormcloud Summons" Ability { id: "4BB8", source: "Ramuh" }
465.6 "Chaos Strike" Ability { id: "4BBB", source: "Ramuh" }
470.0 "--sync--" Ability { id: "4BCB", source: "Ramuh" }
470.7 "Lightning Bolt" duration 24.5 # Ability { id: "4BB9", source: "Stormcloud" }
477.0 "Levinforce" Ability { id: "4BCC", source: "Ramuh" }
487.4 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
502.6 "Chain Lightning" Ability { id: "4BC4", source: "Ramuh" }
506.4 "Chain Lightning 1" #Ability { id: "4BC5", source: "Ramuh" }
510.0 "Crippling Blow" Ability { id: "4BCA", source: "Ramuh" }
510.1 "Chain Lightning 2" #Ability { id: "4BC5", source: "Ramuh" }
513.8 "Chain Lightning 3" #Ability { id: "4BC5", source: "Ramuh" }
517.5 "Chain Lightning 4" #Ability { id: "4BC5", source: "Ramuh" }
521.2 "Chain Lightning 5" #Ability { id: "4BC5", source: "Ramuh" }
523.2 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
524.8 "Chain Lightning 6" #Ability { id: "4BC5", source: "Ramuh" }
528.5 "Chain Lightning 7" #Ability { id: "4BC5", source: "Ramuh" }
532.2 "Chain Lightning 8" #Ability { id: "4BC5", source: "Ramuh" }
539.7 "Stepped Leader" Ability { id: "4BC7", source: "Ramuh" }
545.8 "Fury's Bolt" Ability { id: "4BAA", source: "Ramuh" }
554.9 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
566.0 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
574.1 "Fury's Bolt" Ability { id: "4BAA", source: "Ramuh" }
583.2 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
594.3 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
605.4 "Judgment Volts" Ability { id: "4BB5", source: "Ramuh" }
612.3 "Fury's Fourteen" Ability { id: "4BAB", source: "Ramuh" }
628.4 "Stratospear Summons" Ability { id: "4BA5", source: "Ramuh" }`);__add("05-shb/raid/e5s.ts",e5s_default);})();
