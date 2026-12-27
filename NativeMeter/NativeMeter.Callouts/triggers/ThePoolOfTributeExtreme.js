(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"ThePoolOfTributeExtreme",zoneId:zone_id_default.ThePoolOfTributeExtreme,timelineFile:"susano-ex.txt",timelineTriggers:[{id:"SusEx Cloud",regex:/--knockback cloud--/,beforeSeconds:6,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"look for cloud",de:"Nach Wolke ausschau halten",fr:"Cherchez le nuage",ja:"雷雲を探せ",cn:"确认雷云位置",ko:"구름 확인",tc:"確認雷雲位置"}}},{id:"SusEx Assail",regex:/Assail/,beforeSeconds:6,response:Responses.miniBuster()}],triggers:[{id:"SusEx Thundercloud Tracker",type:"AddedCombatant",netRegex:{name:"Thunderhead",capture:!1},run:data=>data.cloud=!0},{id:"SusEx Thundercloud Cleanup",type:"StartsUsing",netRegex:{id:"2041",source:"Thunderhead",target:"Thunderhead",capture:!1},run:data=>data.cloud=!1},{id:"SusEx Churning Gain",type:"GainsEffect",netRegex:{effectId:"4F6",capture:!1},condition:data=>!data.churning,run:data=>data.churning=!0},{id:"SusEx Churning Lose",type:"LosesEffect",netRegex:{effectId:"4F6",capture:!1},condition:data=>data.churning,run:data=>data.churning=!1},{id:"SusEx Stormsplitter",type:"StartsUsing",netRegex:{source:"Susano",id:"2033"},response:Responses.tankBusterSwap("alert","info")},{id:"SusEx Knockback",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),alertText:(data,_matches,output)=>data.cloud?output.knockbackWithCloud():data.churning?output.knockbackWithDice():output.knockback(),tts:(data,_matches,output)=>data.cloud?output.knockbackWithCloudTTS():data.churning?output.knockbackWithDiceTTS():output.knockbackTTS(),outputStrings:{knockbackWithCloud:{en:"Knockback on you (cloud)",de:"Rückstoss auf Dir (Wolke)",fr:"Poussée sur VOUS (nuage)",ja:"自分にノックバック (雷雲)",cn:"击退点名（雷云）",ko:"넉백 대상자 (구름)",tc:"擊退點名（雷雲）"},knockbackWithDice:{en:"Knockback + dice (STOP)",de:"Rückstoss + Würfel (STOPP)",fr:"Poussée + dé (ARRÊTEZ)",ja:"ノックバック + 禍泡 (そのまま)",cn:"击退 + 停手",ko:"넉백 + 주사위 (가만히)",tc:"擊退 + 停手"},knockback:outputs_default.knockbackOnYou,knockbackWithCloudTTS:{en:"knockback with cloud",de:"Rückstoß mit wolke",fr:"Poussée avec nuage",ja:"雷雲ノックバック",cn:"雷云击退",ko:"넉백과 구름 장판",tc:"雷雲擊退"},knockbackWithDiceTTS:{en:"Knockback with dice",de:"Rückstoß mit Würfel",fr:"Poussée avec dé",ja:"禍泡ノックバック",cn:"停手击退",ko:"넉백과 주사위",tc:"停手擊退"},knockbackTTS:outputs_default.knockback}},{id:"SusEx Brightstorm Stack",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"SusEx Levinbolt",type:"HeadMarker",netRegex:{id:"006E"},condition:conditions_default.targetIsYou(),alertText:(data,_matches,output)=>data.cloud?output.levinboltWithCloud():output.levinboltOnYou(),tts:(data,_matches,output)=>data.cloud?output.levinboltWithCloudTTS():output.levinboltOnYouTTS(),outputStrings:{levinboltWithCloud:{en:"Levinbolt on you (cloud)",de:"Blitz auf Dir (Wolke)",fr:"Fulguration sur VOUS (nuage)",ja:"自分に稲妻 (雷雲)",cn:"闪电点名（雷云）",ko:"우레 대상자 (구름)",tc:"閃電點名（雷雲）"},levinboltOnYou:{en:"Levinbolt on you",de:"Blitz auf dir",fr:"Fulguration sur VOUS",ja:"自分に稲妻",cn:"闪电点名",ko:"우레 대상자",tc:"閃電點名"},levinboltWithCloudTTS:{en:"bolt with cloud",de:"blitz mit wolke",fr:"foudre avec nuage",ja:"雷雲 稲妻",cn:"闪电带雷云",ko:"구름 번개",tc:"閃電帶雷雲"},levinboltOnYouTTS:{en:"bolt",de:"blitz",fr:"foudre",ja:"稲妻",cn:"闪电",ko:"번개",tc:"閃電"}}},{id:"SusEx Levinbolt Stun",type:"HeadMarker",netRegex:{id:"006F"},infoText:(data,matches,output)=>{if(data.role==="tank")return output.text({player:data.party.member(matches.target)})},outputStrings:{text:{en:"Stun: ${player}",de:"Paralyse ${player}",fr:"Étourdi(e) :  ${player}",ja:"${player}にスタン",cn:"${player} 眩晕",ko:"${player}스턴",tc:"${player} 眩暈"}}},{id:"SusEx Churning",type:"GainsEffect",netRegex:{effectId:"4F6"},condition:conditions_default.targetIsYou(),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-3,response:Responses.stopEverything("alert")}],timelineReplace:[{locale:"en",replaceText:{"Yata-No-Kagami":"--knockback--"}},{locale:"de",replaceSync:{"Ame-No-Murakumo":"Ame no Murakumo",Susano:"Susano",Thunderhead:"Gewitterwolke","Ama-No-Iwato":"Ama no Iwato"},replaceText:{"(?<! )cloud":"Wolke","Ame-No-Murakumo(?! )":"Ame No Murakumo",Assail:"Schwere Attacke",Churn:"Schaum","Dark Levin":"violetter Blitz",Knockback:"Rückstoß",Levinbolt:"Keraunisches Feld","Rasen Kaikyo":"Rasen Kaikyo",Seasplitter:"Seespalter",Stun:"Betäuben",Stormsplitter:"Sturmspalter","The Hidden Gate":"Verschwundenes Tor","The Sealed Gate":"Versiegeltes Tor",Ukehi:"Ukehi","Yata-No-Kagami":"Yata no Kagami",Brightstorm:"Heller Sturm","Yasakani-No-Magatama":"Yasakani no Magatama","The Parting Clouds":"Wolkenriss"}},{locale:"fr",replaceSync:{"Ame-No-Murakumo":"Ame no Murakumo",Susano:"Susano",Thunderhead:"nuage orageux","Ama-No-Iwato":"ama no iwato"},replaceText:{"(?<! )cloud":"nuage",Assail:"Assaut",Churn:"Agitation","Dark Levin":"foudre violette",Knockback:"Poussée",Levinbolt:"Fulguration","Rasen Kaikyo":"Rasen Kaikyo",Seasplitter:"Fendeur de mers",Stun:"Étourdissement",Stormsplitter:"Fendeur de tempêtes","The Hidden Gate":"Porte cachée","The Sealed Gate":"Porte scellée",Ukehi:"Ukehi","Yata-No-Kagami":"--poussée--",Brightstorm:"Claire tempête","Yasakani-No-Magatama":"Yasakani no Magatama","The Parting Clouds":"Dispersion de nuages","Ame-No-Murakumo(?! )":"Ame no Murakumo"}},{locale:"ja",replaceSync:{"Ame-No-Murakumo":"アメノムラクモ",Susano:"スサノオ",Thunderhead:"雷雲","Ama-No-Iwato":"天岩戸"},replaceText:{Assail:"強撃",Churn:"禍泡付着","Dark Levin":"紫電",Knockback:"ノックバック",Levinbolt:"稲妻",Phase:"フェイス","Rasen Kaikyo":"螺旋海峡",Seasplitter:"海割り",Stormsplitter:"海嵐斬","The Hidden Gate":"岩戸隠れ","The Sealed Gate":"岩戸閉め",Ukehi:"宇気比","(?<! )cloud":"雲","Ame-No-Murakumo(?! )":"アメノムラクモ",Stun:"スタン","Yata-No-Kagami":"ヤタノカガミ",Brightstorm:"晴嵐","Yasakani-No-Magatama":"ヤサカニノマガタマ","The Parting Clouds":"雲間放電"}},{locale:"cn",replaceSync:{"Ame-No-Murakumo":"天之丛云",Susano:"须佐之男",Thunderhead:"雷云","Ama-No-Iwato":"天之岩户"},replaceText:{Assail:"强击",Churn:"祸泡附身","Dark Levin":"紫电",Knockback:"击退",Levinbolt:"闪电",Phase:"阶段","Rasen Kaikyo":"螺旋海峡",Seasplitter:"断海",Stormsplitter:"破浪斩","The Hidden Gate":"岩户隐","The Sealed Gate":"岩户闭合",Ukehi:"祈请","(?<! )cloud":"云","Ame-No-Murakumo(?! )":"天之丛云",Stun:"眩晕","Yata-No-Kagami":"八咫镜",Brightstorm:"晴岚","Yasakani-No-Magatama":"八尺琼勾玉","The Parting Clouds":"云间放电"}},{locale:"tc",replaceSync:{"Ame-No-Murakumo":"天之叢雲",Susano:"須佐之男",Thunderhead:"雷雲","Ama-No-Iwato":"天之岩戶"},replaceText:{Assail:"強擊",Churn:"禍泡附身","Dark Levin":"紫電",Knockback:"擊退",Levinbolt:"閃電",Phase:"階段","Rasen Kaikyo":"螺旋海峽",Seasplitter:"斷海",Stormsplitter:"破浪斬","The Hidden Gate":"岩戶隱","The Sealed Gate":"岩戶閉合",Ukehi:"祈請","(?<! )cloud":"雲","Ame-No-Murakumo(?! )":"天之叢雲",Stun:"眩暈","Yata-No-Kagami":"八咫鏡",Brightstorm:"晴嵐","Yasakani-No-Magatama":"八尺瓊勾玉","The Parting Clouds":"雲間放電"}},{locale:"ko",replaceSync:{"Ame-No-Murakumo(?! )":"아메노무라쿠모",Susano:"스사노오",Thunderhead:"번개구름","Ama-No-Iwato":"신의 바위"},replaceText:{Assail:"강력 공격",Churn:"재앙거품 부착","Dark Levin":"번갯불",Knockback:"넉백",Levinbolt:"우레",Phase:"페이즈","Rasen Kaikyo":"나선 해협",Seasplitter:"바다 가르기",Stun:"기절",Stormsplitter:"해풍참","The Hidden Gate":"바위 숨기기","The Sealed Gate":"바위 조이기",Ukehi:"내기 선언","(?<! )cloud":"구름","Ame-No-Murakumo(?! )":"아메노무라쿠모","Yata-No-Kagami":"야타의 거울",Brightstorm:"산바람","Yasakani-No-Magatama":"야사카니의 곡옥","The Parting Clouds":"구름 방전"}}]},susano_ex_default=triggerSet;__add("04-sb/trial/susano-ex.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Yasakani-No-Magatama"
hideall "--knockback cloud--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
9.1 "Assail" Ability { id: "202C", source: "Susano" } window 10,10
12.3 "Churn" Ability { id: "203E", source: "Susano" }
36.4 "Yata-No-Kagami" Ability { id: "202F", source: "Susano" }
40.7 "Seasplitter" Ability { id: "25BD", source: "Susano" }
42.5 "Brightstorm" Ability { id: "2030", source: "Susano" }
47.7 "Assail" Ability { id: "202C", source: "Susano" }
50.8 "Churn" Ability { id: "203E", source: "Susano" }
58.8 "Rasen Kaikyo" Ability { id: "202D", source: "Susano" }
70.0 "Yasakani-No-Magatama" Ability { id: "2040", source: "Susano" }
77.1 "Yata-No-Kagami" Ability { id: "202F", source: "Susano" }
81.4 "Seasplitter" Ability { id: "25BD", source: "Susano" }
81.5 "The Parting Clouds" Ability { id: "2041", source: "Thunderhead" }
88.2 "Assail" Ability { id: "202C", source: "Susano" }
93.8 "--untargetable--"
300.0 "--sync--" Ability { id: "21C6", source: "Susano" } window 300,100
305.6 "--targetable--"
305.6 "--Dark Levin 1--"
308.4 "--Dark Levin 2--"
311.5 "--Dark Levin 3--"
314.4 "--Dark Levin 4--"
400.0 "Ame-No-Murakumo" Ability { id: "2032", source: "Susano" } window 400,100
404.1 "Ame-No-Murakumo" Ability { id: "218C", source: "Susano" }
413.6 "--targetable--"
425.9 "Stormsplitter" Ability { id: "2033", source: "Susano" }
432.6 "Levinbolt 1" Ability { id: "203C", source: "Susano" }
438.1 "Levinbolt 2" Ability { id: "203C", source: "Susano" }
443.5 "Levinbolt 3" Ability { id: "203C", source: "Susano" }
449.0 "Levinbolt 4" Ability { id: "203C", source: "Susano" }
458.9 "Ukehi x2" Ability { id: "2036", source: "Susano" }
467.2 "Yasakani-No-Magatama" Ability { id: "2040", source: "Susano" }
474.5 "--knockback cloud--"
474.5 "Yata-No-Kagami" Ability { id: "202F", source: "Susano" }
478.8 "Seasplitter" Ability { id: "25BD", source: "Susano" }
478.9 "The Parting Clouds" Ability { id: "2041", source: "Thunderhead" }
480.6 "Brightstorm" Ability { id: "2030", source: "Susano" }
490.8 "Stormsplitter" Ability { id: "2033", source: "Susano" }
495.9 "Yasakani-No-Magatama" Ability { id: "2040", source: "Susano" }
497.5 "Levinbolt 1" Ability { id: "203C", source: "Susano" }
503.0 "Levinbolt 2" Ability { id: "203C", source: "Susano" }
506.7 "The Parting Clouds" Ability { id: "2041", source: "Thunderhead" }
508.5 "Levinbolt 3" Ability { id: "203C", source: "Susano" }
514.0 "Levinbolt 4" Ability { id: "203C", source: "Susano" }
521.1 "Ukehi x3" Ability { id: "2036", source: "Susano" }
531.5 "The Hidden Gate" Ability { id: "2034", source: "Susano" }
547.2 "Rasen Kaikyo" Ability { id: "202D", source: "Susano" }
554.5 "Stormsplitter" Ability { id: "2033", source: "Susano" }
557.1 "The Sealed Gate" Ability { id: "2035", source: "Ama-No-Iwato" }
566.7 "Levinbolt Stun 1" Ability { id: "203C", source: "Susano" }
573.2 "Levinbolt Stun 2" Ability { id: "203C", source: "Susano" }
579.7 "Levinbolt Stun 3" Ability { id: "203C", source: "Susano" }
586.2 "Levinbolt Stun 4" Ability { id: "203C", source: "Susano" }
592.6 "Ukehi x3" Ability { id: "2036", source: "Susano" }
604.0 "Churn" Ability { id: "203E", source: "Susano" }
611.2 "Yata-No-Kagami" Ability { id: "202F", source: "Susano" }
615.5 "Seasplitter" Ability { id: "25BD", source: "Susano" }
617.3 "Brightstorm" Ability { id: "2030", source: "Susano" }
622.4 "Rasen Kaikyo" Ability { id: "202D", source: "Susano" }
632.7 "Stormsplitter" Ability { id: "2033", source: "Susano" }
642.9 "Levinbolt Stun 1" Ability { id: "203C", source: "Susano" }
649.3 "Levinbolt Stun 2" Ability { id: "203C", source: "Susano" }
655.9 "Levinbolt Stun 3" Ability { id: "203C", source: "Susano" }
662.4 "Levinbolt Stun 4" Ability { id: "203C", source: "Susano" }
669.8 "Ukehi x3" Ability { id: "2036", source: "Susano" }
676.1 "Churn" Ability { id: "203E", source: "Susano" }
684.1 "Rasen Kaikyo 1" Ability { id: "202D", source: "Susano" }
689.3 "Rasen Kaikyo 2" Ability { id: "202D", source: "Susano" }
701.6 "Stormsplitter" Ability { id: "2033", source: "Susano" }
706.7 "Yasakani-No-Magatama" Ability { id: "2040", source: "Susano" }
708.3 "Levinbolt 1" Ability { id: "203C", source: "Susano" }
713.8 "Levinbolt 2" Ability { id: "203C", source: "Susano" }
713.8 "Rasen Kaikyo" Ability { id: "202D", source: "Susano" }
717.4 "The Parting Clouds" Ability { id: "2041", source: "Thunderhead" }
719.2 "Levinbolt 3" Ability { id: "203C", source: "Susano" }
723.9 "Rasen Kaikyo" Ability { id: "202D", source: "Susano" }
724.7 "Levinbolt 4" Ability { id: "203C", source: "Susano" }
728.1 "Yasakani-No-Magatama" Ability { id: "2040", source: "Susano" }
735.3 "--knockback cloud--"
735.3 "Yata-No-Kagami" Ability { id: "202F", source: "Susano" }
739.6 "Seasplitter" Ability { id: "25BD", source: "Susano" }
739.7 "The Parting Clouds" Ability { id: "2041", source: "Thunderhead" }
741.4 "Brightstorm" Ability { id: "2030", source: "Susano" }
748.5 "Ukehi x3" Ability { id: "2036", source: "Susano" }
760.0 "The Hidden Gate" Ability { id: "2034", source: "Susano" }
776.0 "Stormsplitter" Ability { id: "2033", source: "Susano" }
781.1 "Yasakani-No-Magatama" Ability { id: "2040", source: "Susano" }
782.7 "Levinbolt 1" Ability { id: "203C", source: "Susano" }
785.6 "The Sealed Gate" Ability { id: "2035", source: "Ama-No-Iwato" }
788.2 "Levinbolt 2" Ability { id: "203C", source: "Susano" }
791.9 "The Parting Clouds" Ability { id: "2041", source: "Thunderhead" }
793.7 "Levinbolt 3" Ability { id: "203C", source: "Susano" }
797.3 "Seasplitter" Ability { id: "25BD", source: "Susano" }
799.2 "Levinbolt 4" Ability { id: "203C", source: "Susano" }
807.3 "Yasakani-No-Magatama" Ability { id: "2040", source: "Susano" }
812.4 "Rasen Kaikyo" Ability { id: "202D", source: "Susano" }
814.8 "Yata-No-Kagami" Ability { id: "202F", source: "Susano" }
819.1 "Seasplitter" Ability { id: "25BD", source: "Susano" }
819.2 "The Parting Clouds" Ability { id: "2041", source: "Thunderhead" }
820.9 "Brightstorm" Ability { id: "2030", source: "Susano" }
826.0 "Rasen Kaikyo" Ability { id: "202D", source: "Susano" }
832.1 "Ukehi x3" Ability { id: "2036", source: "Susano" }
843.6 "The Hidden Gate" Ability { id: "2034", source: "Susano" } window 40,40 jump 531.5
859.3 "Rasen Kaikyo" #Ability { id: "202D", source: "Susano" }
866.6 "Stormsplitter" #Ability { id: "2033", source: "Susano" }
869.2 "The Sealed Gate" #Ability { id: "2035", source: "Ama-No-Iwato" }`);__add("04-sb/trial/susano-ex.ts",susano_ex_default);})();
