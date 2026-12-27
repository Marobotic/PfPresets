(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"AlexanderTheBurdenOfTheSonSavage",zoneId:zone_id_default.AlexanderTheBurdenOfTheSonSavage,timelineFile:"a8s.txt",initData:()=>({longNeedlePrey:[]}),timelineTriggers:[{id:"A8S Hydrothermal Missile",regex:/Hydrothermal Missile/,beforeSeconds:3,response:Responses.tankCleave()},{id:"A8S Swindler Add",regex:/Swindler/,beforeSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Swindler Soon",de:"Bald Schwindler",fr:"Arnaqueur bientôt",ja:"まもなくスウィンドラー",cn:"欺诈者即将出现",ko:"곧 조작자 등장",tc:"欺詐者即將出現"}}},{id:"A8S Vortexer Add",regex:/Vortexer/,beforeSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Vortexer Soon",de:"Bald Vortexer",fr:"Tourbillonneur bientôt",ja:"まもなくボルテッカー",cn:"环旋者即将出现",ko:"곧 교반자 등장",tc:"環旋者即將出現"}}},{id:"A8S Flarethrower",regex:/Flarethrower/,beforeSeconds:3,response:Responses.tankCleave()},{id:"A8S Super Jump Soon",regex:/Super Jump/,beforeSeconds:8,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Super Jump",de:"Supersprung ködern",fr:"Attirez le Super saut",ja:"スーパージャンプを誘導",cn:"引导超级跳",ko:"슈퍼 점프",tc:"引導超級跳"}}}],triggers:[{id:"A8S Megabeam Onslaughter",type:"StartsUsing",netRegex:{source:"Onslaughter",id:"162E",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Megabeamu~",de:"Megalaser~",fr:"Mégarayon~",ja:"メガビーム～",cn:"巨型光束炮~",ko:"고출력 광선~",tc:"巨型光束砲~"}}},{id:"A8S Megabeam Brute Justice",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"1664",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Megabeamu~!",de:"Megalaser~!",fr:"Mégarayon~ !",ja:"メガビーム～",cn:"巨型光束炮~!",ko:"고출력 광선~!",tc:"巨型光束砲~!"}}},{id:"A8S Execution",type:"Ability",netRegex:{source:"Onslaughter",id:"1632",capture:!1},condition:data=>data.role==="dps"||data.job==="BLU",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Regulators",de:"Dampfregler besiegen",fr:"Tuez les Régulateurs",ja:"スチームジャッジを倒す",cn:"击杀小怪",ko:"증기 감독 없애기",tc:"擊殺小怪"}}},{id:"A8S Perpetual Ray",type:"StartsUsing",netRegex:{source:"Onslaughter",id:"162B"},response:Responses.tankBusterSwap()},{id:"A8S Blaster Mirage",type:"AddedCombatant",netRegex:{name:"Blaster Mirage",capture:!1},suppressSeconds:99999,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Mirage",de:"Mirage",fr:"Mirage",ja:"ミラージュ",cn:"幻象",ko:"환영",tc:"幻象"}}},{id:"A8S Discoid",type:"HeadMarker",netRegex:{id:"0023"},condition:(data,matches)=>data.me===matches.target&&!data.seenLinkUp,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Orb on YOU",de:"Orb auf DIR",fr:"Orbe sur VOUS",ja:"自分に玉",cn:"球点名",ko:"구슬 대상자",tc:"球點名"}}},{id:"A8S Mind Blast",type:"StartsUsing",netRegex:{source:"Blaster",id:"1639"},condition:data=>data.CanSilence(),response:Responses.interrupt("alarm")},{id:"A8S Low Arithmeticks",type:"GainsEffect",netRegex:{effectId:"3FD"},condition:conditions_default.targetIsYou(),durationSeconds:10,suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get High",de:"Geh nach Oben",fr:"Montez",ja:"高い床に乗る",cn:"去高地",ko:"높은곳으로",tc:"去高地"}}},{id:"A8S High Arithmeticks",type:"GainsEffect",netRegex:{effectId:"3FE"},condition:conditions_default.targetIsYou(),durationSeconds:10,suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Down",de:"Geh nach Unten",fr:"Descendez",ja:"低い床に乗る",cn:"去低地",ko:"낮은곳으로",tc:"去低地"}}},{id:"A8S Bio-Arithmeticks",type:"StartsUsing",netRegex:{source:"Swindler",id:"164A",capture:!1},response:Responses.aoe()},{id:"A8S Super Cyclone",type:"StartsUsing",netRegex:{source:"Vortexer",id:"1657",capture:!1},response:Responses.knockback("alarm")},{id:"A8S Compressed Lightning",type:"GainsEffect",netRegex:{effectId:"400"},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.thunderOnYou()},infoText:(data,matches,output)=>{if(data.me!==matches.target)return output.thunderOn({player:data.party.member(matches.target)})},run:(data,matches)=>data.lightning=matches.target,outputStrings:{thunderOn:{en:"Thunder on ${player}",de:"Blitz auf ${player}",fr:"Foudre sur ${player}",ja:"${player}に雷",cn:"雷点${player}",ko:'"${player}" 번개징',tc:"雷點 ${player}"},thunderOnYou:{en:"Thunder on YOU",de:"Blitz auf DIR",fr:"Foudre sur VOUS",ja:"自分に雷",cn:"雷点名",ko:"번개징 대상자",tc:"雷點名"}}},{id:"A8S Compressed Lightning Lose",type:"LosesEffect",netRegex:{effectId:"400",capture:!1},run:data=>delete data.lightning},{id:"A8S Compressed Lightning Soon",type:"GainsEffect",netRegex:{effectId:"400"},condition:data=>data.lightning!==void 0,delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,infoText:(data,_matches,output)=>output.text({player:data.party.member(data.lightning)}),outputStrings:{text:{en:"Thunder Soon on ${player}",de:"Blitz bald auf ${player}",fr:"Foudre bientôt sur ${player}",ja:"${player}に雷頭割り",cn:"即将雷分摊： ${player}",ko:'"${player}" 번개징 곧 터짐',tc:"即將雷分攤： ${player}"}}},{id:"A8S Enumeration",type:"HeadMarker",netRegex:{id:["0040","0041","0042"]},infoText:(data,matches,output)=>{let count=2+parseInt(matches.id,16)-parseInt("0040",16);return output.text({player:data.party.member(matches.target),count})},outputStrings:{text:{en:"${player}: ${count}",de:"${player}: ${count}",fr:"${player}: ${count}",ja:"${player}: ${count}",cn:"${player}: ${count}",ko:"${player}: ${count}",tc:"${player}: ${count}"}}},{id:"A8S Double Rocket Punch",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"1663"},alertText:(data,matches,output)=>{if(data.me===matches.target)return output.sharedTankbusterOnYou();if(data.role==="tank"||data.role==="healer")return output.sharedTankbusterOn({player:data.party.member(matches.target)})},outputStrings:{sharedTankbusterOnYou:{en:"Shared Tankbuster on YOU",de:"geteilter Tankbuster auf DIR",fr:"Tank buster à partager sur VOUS",ja:"自分にタンクシェア",cn:"分摊死刑点名",ko:"쉐어 탱버 대상자",tc:"分攤死刑點名"},sharedTankbusterOn:{en:"Shared Tankbuster on ${player}",de:"geteilter Tankbuster on ${player}",fr:"Tank buster à partager sur ${player}",ja:"${player} にタンクシェア",cn:"分摊死刑点 ${player}",ko:'"${player}" 쉐어 탱버',tc:"分攤死刑點 ${player}"}}},{id:"A8S Long Needle Stack Collect",type:"HeadMarker",netRegex:{id:"003E"},run:(data,matches)=>data.longNeedleStack=matches.target},{id:"A8S Long Needle Prey Collect",type:"HeadMarker",netRegex:{id:"001E"},run:(data,matches)=>data.longNeedlePrey.push(matches.target)},{id:"A8S Short Needle",type:"Ability",netRegex:{source:"Brute Justice",id:"1668",capture:!1},response:Responses.aoe()},{id:"A8S Long Needle",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"166A",capture:!1},condition:data=>data.longNeedleStack!==void 0&&data.longNeedlePrey.length!==0,suppressSeconds:10,alarmText:(data,_matches,output)=>{if(data.longNeedlePrey.includes(data.me))return output.preyGetOut()},alertText:(data,_matches,output)=>{if(data.longNeedlePrey.includes(data.me))return;let target=data.longNeedleStack;return target===data.me?output.stackOnYou():output.stackOn({player:data.party.member(target)})},run:data=>{delete data.longNeedleStack,data.longNeedlePrey=[]},outputStrings:{stackOnYou:outputs_default.stackOnYou,stackOn:outputs_default.stackOnPlayer,preyGetOut:{en:"Prey: Get Out",de:"Makiert: Geh raus",fr:"Marquage : À l'extérieur",ja:"赤いマーク: 外へ",cn:"红点名离开人群",ko:"빨간징: 밖으로",tc:"紅點名離開人群"}}},{id:"A8S Super Jump",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"1665"},alertText:(data,matches,output)=>{if(data.me===matches.target)return output.superJumpOnYou()},infoText:(data,matches,output)=>{if(data.me!==matches.target)return output.superJumpOn({player:data.party.member(matches.target)})},outputStrings:{superJumpOn:{en:"Super Jump on ${player}",de:"Supersprung auf ${player}",fr:"Super saut sur ${player}",ja:"${player}にスーパージャンプ",cn:"超级跳点${player}",ko:'"${player}" 슈퍼 점프',tc:"超級跳點 ${player}"},superJumpOnYou:{en:"Super Jump on YOU",de:"Supersprung auf DIR",fr:"Super saut sur VOUS",ja:"自分にスーパージャンプ",cn:"超级跳点名",ko:"슈퍼 점프 대상자",tc:"超級跳點名"}}},{id:"A8S Mirage Marker",type:"HeadMarker",netRegex:{id:"0008"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Mirage on YOU",de:"Mirage auf DIR",fr:"Mirage sur VOUS",ja:"自分にミラージュ",cn:"分身点名",ko:"환영 징 대상자",tc:"分身點名"}}},{id:"A8S Ice Missile Marker",type:"HeadMarker",netRegex:{id:"0043"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Ice Missile on YOU",de:"Eis-Rakete auf DIR",fr:"Missile de glace sur VOUS",ja:"自分にアイスミサイル",cn:"冰点名",ko:"얼음 미사일 대상자",tc:"冰點名"}}},{id:"A8S Hidden Minefield Intermission",type:"Ability",netRegex:{source:"Hidden Mine",id:"165E",capture:!1},condition:data=>!data.seenLinkUp,suppressSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Mines",de:"Mienen nehmen",fr:"Prenez les mines",ja:"地雷を踏む",cn:"踩雷",ko:"지뢰 밟기",tc:"踩雷"}}},{id:"A8S Mirage Blinder",type:"StartsUsing",netRegex:{source:"Blaster Mirage",id:"165A"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look Away from Mirage",de:"Von Replikant wegschauen",fr:"Ne regardez pas la Réplique",ja:"ミラージュを見ない",cn:"背对幻象",ko:"환영 쳐다보지 않기",tc:"背對幻象"}}},{id:"A8S Mirage Power Tackle",type:"StartsUsing",netRegex:{source:"Blaster Mirage",id:"165B"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look Towards Mirage",de:"Zu Replikant hinschauen",fr:"Regardez la Réplique",ja:"ミラージュを見る",cn:"面向幻象",ko:"환영 쳐다보기",tc:"面向幻象"}}},{id:"A8S Link Up",type:"Ability",netRegex:{source:"Brute Justice",id:"1673",capture:!1},run:data=>data.seenLinkUp=!0},{id:"A8S Verdict Min HP",type:"GainsEffect",netRegex:{effectId:"408"},condition:conditions_default.targetIsYou(),durationSeconds:8,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Min HP: Provoke Boss => Late NE Tornado",de:"Min HP: Boss herrausfordern => Später No Tornado",fr:"PV Min : Provocation Boss => Cyclone NE en retard",ja:"HP最小: ボスに挑発 => 北東竜巻",cn:"最少HP: 挑衅BOSS => 右上龙卷风",ko:"HP 최소: 보스 도발 => 북동쪽 회오리",tc:"最少HP: 挑釁BOSS => 東北龍捲風"}}},{id:"A8S Verdict Min HP Collect",type:"GainsEffect",netRegex:{effectId:"408"},run:(data,matches)=>data.verdictMin=matches.target},{id:"A8S Verdict Min HP Tornado",type:"GainsEffect",netRegex:{effectId:"408"},condition:conditions_default.targetIsYou(),delaySeconds:27,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get NE Tornado",de:"Nimm NO Tornado",fr:"Prenez le Cyclone NE",ja:"北東竜巻に",cn:"去右上龙卷风",ko:"북동쪽 회오리 밟기",tc:"去東北龍捲風"}}},{id:"A8S Verdict Max HP Collect",type:"GainsEffect",netRegex:{effectId:"407"},run:(data,matches)=>data.verdictMax=matches.target},{id:"A8S Verdict Max HP",type:"GainsEffect",netRegex:{effectId:"407"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Max HP: Provoke Boss Second",de:"Max HP: Boss als Zweites herrausfordern",fr:"PV Max : Seconde Provocation Boss",ja:"HP最大: 第二のボスを挑発",cn:"最多HP: 第二个挑衅BOSS",ko:"HP 최대: 두번째로 보스 도발",tc:"最多HP: 第二個挑釁BOSS"}}},{id:"A8S Verdict Max HP Provoke",type:"LosesEffect",netRegex:{effectId:"403"},condition:(data,matches)=>matches.target===data.verdictMin&&data.me===data.verdictMax,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Provoke Boss",de:"Boss herrausfordern",fr:"Provocation Boss",ja:"ボスを挑発",cn:"挑衅BOSS",ko:"보스 도발",tc:"挑釁BOSS"}}},{id:"A8S Verdict Max HP Blu Devour",type:"GainsEffect",netRegex:{effectId:"407"},condition:(data,matches)=>data.me===matches.target&&data.job==="BLU",delaySeconds:27,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Use Devour",de:"Benutze Verschlingen",fr:"Utilisez Dévoration",ja:"捕食を使う",cn:"使用捕食",ko:"포식 사용하기",tc:"使用捕食"}}},{id:"A8S Verdict Penalty 1",type:"GainsEffect",netRegex:{effectId:"409"},condition:conditions_default.targetIsYou(),durationSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Penalty 1: SW orb -> Share 2x North Orbs",de:"Schwächung 1: SW orb -> 2x nördliche Orbs teilen",fr:"Altération 1 : Orbe SO -> Partagez 2x Orbes Nord",ja:"1番: 南西にいる玉を喰らう => 北にいる玉と頭割り",cn:"1buff：吃左下球然后分摊上半场双球",ko:"약화 1: 남서쪽 구슬 -> 북쪽 구슬 2개",tc:"1buff：吃西南球 -> 分攤北面雙球"}}},{id:"A8S Verdict Penalty 2",type:"GainsEffect",netRegex:{effectId:"40A"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Penalty 2: NW Tornado",de:"Schwächung 2: NW Tornado",fr:"Altérations 2 : Cyclone NO",ja:"2番: 北西竜巻",cn:"2buff：左上龙卷风",ko:"약화 2: 북서쪽 회오리",tc:"2buff：西北龍捲風"}}},{id:"A8S Verdict Penalty 3",type:"GainsEffect",netRegex:{effectId:"40B"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Penalty 3: Get a South Tornado",de:"Schwächung 3: Nimm südlichen Tornado",fr:"Altérations 3 : Prenez le Cyclone Sud",ja:"3番: 南竜巻",cn:"3buff：下半场龙卷风",ko:"약화 3: 남쪽 회오리 중 하나 밟기",tc:"3buff：南面龍捲風"}}},{id:"A8S Verdict Penalty 3 Orb",type:"GainsEffect",netRegex:{effectId:"40B"},condition:conditions_default.targetIsYou(),delaySeconds:28,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Share last orb after gavel",de:"Orn mach Prozessende teilen",fr:"Partagez l'orbe après le procès",ja:"そして最後の玉と頭割り",cn:"等待闭庭判定后分摊最后球",ko:"폐정 이후 구슬 남은거 처리",tc:"等待閉庭判定後分攤最後球"}}},{id:"A8S Verdict Nisi A",type:"GainsEffect",netRegex:{effectId:"40C"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Blue Regulator -> Share 1x North Orb",de:"Blauer Dampfregler -> 1x nördlichen Orb teilen",fr:"Régulateur bleu -> Partagez 1x Orbe Nord",ja:"青いスチームジャッジ => 北の玉と頭割り",cn:"蓝色小怪然后上半场分摊球",ko:"파란색 쫄 -> 북쪽 구슬 하나 처리",tc:"藍色小怪 -> 北面分攤球"}}},{id:"A8S Verdict Nisi B",type:"GainsEffect",netRegex:{effectId:"40D"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Red Regulator -> Share 1x North Orb",de:"Roter Dampfregler -> 1x nördlichen Orb teilen",fr:"Régulateur rouge -> Partagez 1x Orbe Nord",ja:"赤いスチームジャッジ => 北の玉と頭割り",cn:"红色小怪然后上半场分摊球",ko:"빨간색 쫄 -> 북쪽 구슬 하나 처리",tc:"紅色小怪 -> 北面分攤球"}}},{id:"A8S Compressed Water",type:"GainsEffect",netRegex:{effectId:"3FF"},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.waterOnYou()},infoText:(data,matches,output)=>{if(data.me!==matches.target)return output.waterOn({player:data.party.member(matches.target)})},run:(data,matches)=>data.water=matches.target,outputStrings:{waterOn:{en:"Water on ${player}",de:"Wasser auf ${player}",fr:"Eau sur ${player}",ja:"${player}に水",cn:"水点${player}",ko:'"${player}" 물징',tc:"水點 ${player}"},waterOnYou:{en:"Water on YOU",de:"Wasser auf DIR",fr:"Eau sur VOUS",ja:"自分に水",cn:"水点名",ko:"물징 대상자",tc:"水點名"}}},{id:"A8S Compressed Water Lose",type:"LosesEffect",netRegex:{effectId:"3FF",capture:!1},run:data=>{delete data.water}},{id:"A8S Compressed Water Soon",type:"GainsEffect",netRegex:{effectId:"3FF"},condition:data=>data.water!==void 0,delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,infoText:(data,_matches,output)=>output.text({player:data.party.member(data.water)}),outputStrings:{text:{en:"Water Soon on ${player}",de:"Wasser bald auf ${player}",fr:"Eau bientôt sur ${player}",ja:"まもなく、${player}に頭割り",cn:"即将水分摊： ${player}",ko:'"${player}" 물징 곧 터짐',tc:"即將水分攤： ${player}"}}},{id:"A8S Final Punch",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"170C"},response:Responses.tankBusterSwap()},{id:"A8S Final Beam",type:"Ability",netRegex:{source:"Brute Justice",id:"1716",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stack for Final Beam",de:"Stack für Finaler Megastrahl",fr:"Packez-vous pour Mégarayon final",ja:"ファイナルメガビームに頭割り",cn:"集合分摊",ko:"최후의 고출력 광선 쉐어",tc:"集合分攤"}}}],timelineReplace:[{locale:"de",replaceSync:{"Blaster Mirage":"Blaster-Replikant","Blaster(?! Mirage)":"Blaster",Brawler:"Blechbrecher","Brute Justice":"Brutalus","Hidden Mine":"Minenfalle",Onslaughter:"Schlachter","Steam Chakram":"Dampf-Chakram","Steam Regulator B":"β-Dampfregler",Swindler:"Schwindler",Vortexer:"Wirbler"},replaceText:{"--orbs--":"--kugeln--","--regulator check--":"--dampfregler check--","100-Megatonze Shock":"100-Megatonzen-Schock","Apocalyptic Ray":"Apokalyptischer Strahl",Attachment:"Anlegen","Auxiliary Power":"Notstrom","Ballistic Missile":"Ballistische Rakete",Blaster:"Blaster",Blinder:"Blendgeschoss",Brawler:"Blechbrecher","Brute Force":"Brutaler Schlag","Crashing Thunder":"Brechende Welle",Discoid:"Diskoid","Double Buster":"Doppelsprenger","Double Drill Crush":"Doppeldrill","Double Rocket Punch":"Doppelraketenschlag","Drill Drive":"Bohrschub","Earth Missile":"Erd-Geschoss","Elemental Jammer":"Elementarstörer",Enumeration:"Zählen",Execution:"Exekutive","Eye of the Chakram":"Auge des Chakrams","Final Apocalypse":"Finaler Apokalyptischer Strahl","Final Beam":"Finaler Megastrahl","Final Punch":"Endgültiger Doppelraketenschlag",Flarethrower:"Großflammenwerfer",Gavel:"Prozessende",Height:"Nivellierung","Hidden Minefield":"Getarntes Minenfeld","Hydrothermal Missile":"Hydrothermales Geschoss","Ice Missile":"Eisgeschoss","J Kick":"Gewissenstritt","J Storm":"Gerechter Sturm","J Wave":"Gerechte Schockwelle",Justice:"Großer Richter",Legislation:"Legislative","Link-Up":"Zusammenschluss","Long Needle":"Großes Kaliber","Magicked Mark":"Magiegeschoss",Mechanic:"Mechanik","Mega Beam":"Megastrahl","Mind Blast":"Geiststoß",Mirage:"Illusion","Missile Command":"Raketenkommando","Perpetual Ray":"Perpetueller Strahl","Power Tackle":"Niederringen","Rocket Drill":"Raketenbohrer","Seed of the Sky":"Samen des Himmels","Short Needle":"Kleines Kaliber","Single Buster":"Einzelsprenger","Super Cyclone":"Superzyklon","Super Jump":"Supersprung",Supercharge:"Superladung",Swindler:"Schwindler",Transform:"Geballte Rechtsgewalt","Ultra Flash":"Ultrablitz",Verdict:"Prozesseröffnung",Vortexer:"Wirbler"}},{locale:"fr",replaceSync:{"Blaster Mirage":"Réplique du Fracasseur","Blaster(?! Mirage)":"Fracasseur",Brawler:"Bagarreur","Brute Justice":"Justicier","Hidden Mine":"mine furtive",Onslaughter:"Attaqueur","Steam Chakram":"Chakram de vapeur","Steam Regulator B":"Régulateur de vapeur β",Swindler:"Arnaqueur",Vortexer:"Tourbillonneur"},replaceText:{"--orbs--":"--orbes--","--regulator check--":"--vérification du régulateur--","100-Megatonze Shock":"Choc de 100 mégatonz","Apocalyptic Ray":"Rayon apocalyptique",Attachment:"Extension","Auxiliary Power":"Soutien énergétique","Ballistic Missile":"Missiles balistiques",Blaster:"Fracasseur",Blinder:"Missile aveuglant","Brawler(?! Mechanic)":"Bagarreur","Brawler Mechanic":"Mécanique du Bagarreur","Brute Force":"Force brute","Crashing Thunder":"Éclair percutant",Discoid:"Discoïde","Double Buster":"Double pulsoréacteur","Double Drill Crush":"Écrasement foreuse double","Double Rocket Punch":"Double coup de roquette","Drill Drive":"Frappe foreuse","Earth Missile":"Missile de terre","Elemental Jammer":"Grippage élémentaire",Enumeration:"Compte",Execution:"Exécution","Eye of the Chakram":"Œil du chakram","Final Apocalypse":"Rayon apocalyptique final","Final Beam":"Mégarayon final","Final Punch":"Double coup de roquette final",Flarethrower:"Lance-brasiers",Gavel:"Conclusion de procès",Height:"Dénivellation","Hidden Minefield":"Champ de mines caché","Hydrothermal Missile":"Missile hydrothermique","Ice Missile":"Missile de glace","J Kick":"Pied justicier","J Storm":"Tempête justicière","J Wave":"Onde de choc justicière",Justice:"Justicier",Legislation:"Législation","Link-Up":"Effort collectif","Long Needle":"Gros missiles","Magicked Mark":"Tir magique","Mega Beam":"Mégarayon","Mind Blast\\?":"Explosion mentale ?",Mirage:"Mirage","Missile Command":"Commande missile","Perpetual Ray":"Rayon perpétuel","Power Tackle":"Tacle puissant","Rocket Drill":"Roquette-foreuse","Seed Of The Sky":"Graine du ciel","Short Needle":"Petits missiles","Single Buster":"Pulsoréacteur","Super Cyclone":"Super cyclone","Super Jump":"Super saut",Supercharge:"Super charge",Swindler:"Arnaqueur",Transform:"Assemblage Justicier","Ultra Flash":"Ultraflash",Verdict:"Ouverture de procès",Vortexer:"Tourbillonneur"}},{locale:"ja",replaceSync:{"Blaster Mirage":"ブラスター・ミラージュ","Blaster(?! Mirage)":"ブラスター",Brawler:"ブロウラー","Brute Justice":"ブルートジャスティス","Hidden Mine":"ステルス地雷",Onslaughter:"オンスローター","Steam Chakram":"スチームチャクラム","Steam Regulator B":"スチームジャッジβ",Swindler:"スウィンドラー",Vortexer:"ボルテッカー"},replaceText:{"--orbs--":"--オーブ--","--regulator check--":"--レギュレーターチェック--","100-Megatonze Shock":"100メガトンズショック","Apocalyptic Ray":"アポカリプティクレイ",Attachment:"アタッチメント","Auxiliary Power":"エネルギー支援","Ballistic Missile":"ミサイル発射",Blaster:"ブラスター",Blinder:"ブラインダーミサイル","Brawler(?! Mechanic)":"ブロウラー","Brawler Mechanic":"ブロウラー ギミック","Brute Force":"ブルートパンチ","Crashing Thunder":"クラッシュサンダー",Discoid:"ディスコイド","Double Buster":"ダブルバスターアタック","Double Drill Crush":"ダブルドリルクラッシュ","Double Rocket Punch":"ダブルロケットパンチ","Drill Drive":"ドリルドライブ","Earth Missile":"アースミサイル","Elemental Jammer":"エレメンタルジャミング",Enumeration:"カウント",Execution:"執行準備","Eye of the Chakram":"ビームチャクラム","Final Apocalypse":"ファイナルアポカリプティクレイ","Final Beam":"ファイナルメガビーム","Final Punch":"ファイナルダブルロケットパンチ",Flarethrower:"大火炎放射",Gavel:"最後の審判：結審",Height:"ハイト","Hidden Minefield":"ステルス地雷","Hydrothermal Missile":"蒸気ミサイル","Ice Missile":"アイスミサイル","J Kick":"ジャスティスキック","J Storm":"ジャスティスストーム","J Wave":"ジャスティスショックウェーブ",Justice:"ジャスティス合神",Legislation:"法整備","Link-Up":"システムリンク","Long Needle":"大型ミサイル","Magicked Mark":"マジックショット","Mega Beam":"メガビーム","Mind Blast":"マインドブラスト",Mirage:"ミラージュシステム","Missile Command":"ミサイル全弾発射","Perpetual Ray":"パーペチュアルレイ","Power Tackle":"パワータックル","Rocket Drill":"ロケットドリル","Seed of the Sky":"シード・オブ・スカイ","Short Needle":"小型ミサイル","Single Buster":"バスターアタック","Super Cyclone":"スーパーサイクロン","Super Jump":"スーパージャンプ",Supercharge:"スーパーチャージ",Swindler:"スウィンドラー",Transform:"ジャスティス合体","Ultra Flash":"ウルトラフラッシュ",Verdict:"最後の審判：開廷",Vortexer:"ボルテッカー","Seed Of The Sky":"シード・オブ・スカイ","Eye Of The Chakram":"ビームチャクラム"}},{locale:"cn",replaceSync:{"Blaster Mirage":"爆破者幻象","Blaster(?! Mirage)":"爆破者",Brawler:"争斗者","Brute Justice":"残暴正义号","Hidden Mine":"隐形地雷",Onslaughter:"突击者","Steam Chakram":"蒸汽战轮","Steam Regulator B":"蒸汽调整者β",Swindler:"欺诈者",Vortexer:"环旋者"},replaceText:{"--orbs--":"--球--","--regulator check--":"--调节器检查--","100-Megatonze Shock":"亿万吨震荡","Apocalyptic Ray":"末世宣言",Attachment:"配件更换","Auxiliary Power":"能量支援","Ballistic Missile":"导弹发射",Blaster:"冲击波",Blinder:"混合导弹",Brawler:"争斗者","Brute Force":"残暴铁拳","Crashing Thunder":"冲击雷",Discoid:"圆盘","Double Buster":"双重破坏炮击","Double Drill Crush":"双重飞钻冲击","Double Rocket Punch":"双重火箭飞拳","Drill Drive":"钻头驱动","Earth Missile":"大地导弹","Elemental Jammer":"元素干扰",Enumeration:"计数",Execution:"执行准备","Eye of the Chakram":"激光战轮","Final Apocalypse":"终极末世宣言","Final Beam":"终极巨型光束炮","Final Punch":"终极双重火箭飞拳",Flarethrower:"大火炎放射",Gavel:"终审闭庭",Height:"高度算术","Hidden Minefield":"隐形地雷散布","Hydrothermal Missile":"蒸汽导弹","Ice Missile":"寒冰导弹","J Kick":"正义飞踢","J Storm":"正义风暴","J Wave":"正义震荡波",Justice:"正义合神",Legislation:"法制整顿","Link-Up":"系统连接","Long Needle":"大型导弹","Magicked Mark":"魔力射击",Mechanic:"争斗者变形","Mega Beam":"巨型光束炮","Mind Blast":"精神冲击",Mirage:"幻影系统","Missile Command":"导弹齐发","Perpetual Ray":"永恒射线","Power Tackle":"强力前冲拳","Rocket Drill":"火箭飞钻","Seed of the Sky":"天空之种","Short Needle":"小型导弹","Single Buster":"破坏炮击","Super Cyclone":"超级气旋","Super Jump":"超级跳跃",Supercharge:"超突击",Swindler:"欺诈者",Transform:"正义合体","Ultra Flash":"究极闪光",Verdict:"终审开庭",Vortexer:"环旋者"}},{locale:"tc",replaceSync:{"Blaster Mirage":"爆破者幻象","Blaster(?! Mirage)":"爆破者",Brawler:"爭鬥者","Brute Justice":"殘暴正義號","Hidden Mine":"隱形地雷",Onslaughter:"突擊者","Steam Chakram":"蒸氣戰輪","Steam Regulator B":"蒸氣調整者β",Swindler:"欺詐者",Vortexer:"環旋者"},replaceText:{"--orbs--":"--球--","--regulator check--":"--調節器檢查--","100-Megatonze Shock":"億萬噸震盪","Apocalyptic Ray":"末世宣言",Attachment:"配件更換","Auxiliary Power":"能量支援","Ballistic Missile":"導彈發射",Blaster:"衝擊波",Blinder:"混合導彈","Brawler(?! Mechanic)":"爭鬥者","Brawler Mechanic":"爭鬥者變形","Brute Force":"殘暴鐵拳","Crashing Thunder":"衝擊雷",Discoid:"圓盤","Double Buster":"雙重破壞砲擊","Double Drill Crush":"雙重飛鑽衝擊","Double Rocket Punch":"雙重火箭拳擊","Drill Drive":"鑽頭驅動","Earth Missile":"大地導彈","Elemental Jammer":"元素干擾",Enumeration:"計數",Execution:"執行準備","Eye of the Chakram":"雷射戰輪","Final Apocalypse":"終極末世宣言","Final Beam":"終極巨型光束砲","Final Punch":"終極雙重火箭拳擊",Flarethrower:"大火炎放射",Gavel:"終審閉庭",Height:"高度算術","Hidden Minefield":"隱形地雷散佈","Hydrothermal Missile":"蒸氣導彈","Ice Missile":"寒冰導彈","J Kick":"正義飛踢","J Storm":"正義風暴","J Wave":"正義衝擊狂潮",Justice:"正義合神",Legislation:"法制整頓","Link-Up":"系統連接","Long Needle":"大型導彈","Magicked Mark":"魔力射擊","Mega Beam":"巨型光束砲","Mind Blast":"精神衝擊",Mirage:"幻影系統","Missile Command":"導彈齊發","Perpetual Ray":"永恆射線","Power Tackle":"強力前衝拳","Rocket Drill":"火箭飛鑽","Seed of the Sky":"天空之種","Short Needle":"小型導彈","Single Buster":"破壞砲擊","Super Cyclone":"超級颶風","Super Jump":"超級跳躍",Supercharge:"超突擊",Swindler:"欺詐者",Transform:"正義合體","Ultra Flash":"究極閃光",Verdict:"終審開庭",Vortexer:"環旋者"}},{locale:"ko",replaceSync:{"Blaster Mirage":"폭파자의 환영","Blaster(?! Mirage)":"폭파자",Brawler:"폭격자","Brute Justice":"포악한 심판자","Hidden Mine":"은폐 지뢰",Onslaughter:"맹습자","Steam Chakram":"증기 차크람","Steam Regulator B":"증기 감독 β",Swindler:"조작자",Vortexer:"교반자"},replaceText:{"--orbs--":"--구슬--","--regulator check--":"--증기 감옥 확인--","100-Megatonze Shock":"100메가톤즈 충격","Apocalyptic Ray":"파멸 계시",Attachment:"무기 장착","Auxiliary Power":"에너지 지원","Ballistic Missile":"미사일 발사",Blaster:"폭파자",Blinder:"섬광 미사일","Brawler(?! Mechanic)":"폭격자","Brawler Mechanic":"한손/양손 버스터/드릴","Brute Force":"폭력적인 주먹","Crashing Thunder":"충격의 번개",Discoid:"원반","Double Buster":"양손 버스터","Double Drill Crush":"양손 드릴 분쇄","Double Rocket Punch":"양손 로켓 주먹","Drill Drive":"드릴 구동","Earth Missile":"대지 미사일","Elemental Jammer":"원소 간섭",Enumeration:"계산",Execution:"집행 준비","Eye of the Chakram":"광선 차크람","Final Apocalypse":"최후의 파멸 계시","Final Beam":"최후의 고출력 광선","Final Punch":"최후의 양손 로켓 주먹",Flarethrower:"대화염방사",Gavel:"최후의 심판: 폐정",Height:"고도","Hidden Minefield":"은폐 지뢰 살포","Hydrothermal Missile":"증기 미사일","Ice Missile":"얼음 미사일","J Kick":"정의의 발차기","J Storm":"정의의 폭풍","J Wave":"정의의 충격파",Justice:"정의의 합신",Legislation:"법률 정비","Link-Up":"시스템 연결","Long Needle":"대형 미사일","Magicked Mark":"마법 사격","Mega Beam":"고출력 광선","Mind Blast":"정신파괴",Mirage:"환영 시스템","Missile Command":"미사일 전탄 발사","Perpetual Ray":"영원한 빛줄기","Power Tackle":"강력 들이받기","Rocket Drill":"한손 드릴","Seed of the Sky":"하늘의 원천","Short Needle":"소형 미사일","Single Buster":"한손 버스터","Super Cyclone":"대형 돌개바람","Super Jump":"슈퍼 점프",Supercharge:"강력 돌진",Swindler:"조작자",Transform:"정의의 합체","Ultra Flash":"초섬광",Verdict:"최후의 심판: 개정",Vortexer:"교반자"}}]},a8s_default=triggerSet;__add("03-hw/raid/a8s.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Magicked Mark"
hideall "Brute Force"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
6.7 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" } window 7,5
15.9 "Seed Of The Sky" Ability { id: "162D", source: "Onslaughter" }
17.9 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
22.1 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
29.3 "Execution" Ability { id: "1632", source: "Onslaughter" }
31.5 "--targetable--"
31.5 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
38.7 "Seed Of The Sky" Ability { id: "162D", source: "Onslaughter" }
40.7 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
47.9 "Perpetual Ray" Ability { id: "162B", source: "Onslaughter" } duration 3.3
51.5 "--regulator check--" #Ability { id: "1634", source: "Steam Regulator B" }
54.7 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
61.8 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
66.0 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
73.2 "Legislation" Ability { id: "1631", source: "Onslaughter" }
78.3 "Discoid" Ability { id: "162F", source: "Onslaughter" }
79.9 "--orbs--"
80.5 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
90.7 "Seed Of The Sky" Ability { id: "162D", source: "Onslaughter" }
93.0 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
95.4 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
102.5 "Perpetual Ray" Ability { id: "162B", source: "Onslaughter" } duration 3.3
106.9 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
117.1 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
126.3 "Seed Of The Sky" Ability { id: "162D", source: "Onslaughter" }
127.4 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
132.6 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
138.7 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
145.8 "Perpetual Ray" Ability { id: "162B", source: "Onslaughter" } duration 3.3
150.2 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
155.3 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
164.5 "Seed Of The Sky" Ability { id: "162D", source: "Onslaughter" }
165.6 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
170.8 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
176.9 "Hydrothermal Missile" Ability { id: "162A", source: "Onslaughter" }
184.0 "Perpetual Ray" Ability { id: "162B", source: "Onslaughter" } duration 3.3 window 30,30 jump 145.8
188.4 "Hydrothermal Missile"
193.5 "Hydrothermal Missile"
202.7 "Seed Of The Sky"
203.8 "Mega Beam"
209.0 "Hydrothermal Missile"
215.1 "Hydrothermal Missile"
300.0 "--sync--" NameToggle { name: "Onslaughter", toggle: "00" } window 300,0
303.0 "--sync--" AddedCombatant { name: "Blaster" } window 303,30
304.0 "Blaster (north)"
304.0 "Brawler (middle)"
306.2 "--targetable--"
313.5 "Magicked Mark" Ability { id: "163B", source: "Brawler" } window 314,5
314.5 "Brute Force" Ability { id: "1638", source: "Blaster" }
316.6 "Auxiliary Power" Ability { id: "164B", source: "Brawler" }
319.8 "Attachment" Ability { id: "163C", source: "Brawler" }
322.4 "Mind Blast?" #Ability { id: "1639", source: "Blaster" } # 3 second cast, interruptible
324.5 "Brute Force" #Ability { id: "1638", source: "Blaster Mirage" }
325.6 "Brute Force" Ability { id: "1638", source: "Blaster" }
326.0 "Brawler Mechanic" Ability { id: ["163D", "163E", "163F", "1640"], source: "Brawler" }
329.4 "Swindler (east)" #NameToggle { name: "Swindler", toggle: "01" }
330.1 "Auxiliary Power" Ability { id: "164B", source: "Brawler" }
333.7 "Brute Force" Ability { id: "1638", source: "Blaster" }
334.2 "Magicked Mark" Ability { id: "163B", source: "Brawler" }
334.6 "Brute Force" #Ability { id: "1638", source: "Blaster Mirage" }
337.5 "Magicked Mark" Ability { id: "1646", source: "Swindler" }
341.7 "Brute Force" Ability { id: "1638", source: "Blaster" }
343.2 "Magicked Mark" Ability { id: "163B", source: "Brawler" }
346.3 "Auxiliary Power" Ability { id: "164B", source: "Brawler" }
348.5 "Height" Ability { id: "1647", source: "Swindler" }
349.4 "Attachment" Ability { id: "163C", source: "Brawler" }
352.4 "Vortexer (south)" #NameToggle { name: "Vortexer", toggle: "01" }
354.6 "Magicked Mark" Ability { id: "1646", source: "Swindler" }
355.5 "Brawler Mechanic" Ability { id: ["163D", "163E", "163F", "1640"], source: "Brawler" }
359.6 "Auxiliary Power" Ability { id: "164B", source: "Brawler" }
360.4 "Brute Force" Ability { id: "164D", source: "Vortexer" }
363.7 "Magicked Mark" Ability { id: "163B", source: "Brawler" }
370.4 "Brute Force" Ability { id: "164D", source: "Vortexer" }
372.8 "Magicked Mark" Ability { id: "163B", source: "Brawler" }
375.9 "Auxiliary Power" Ability { id: "164B", source: "Brawler" }
379.0 "Attachment" Ability { id: "163C", source: "Brawler" }
380.5 "Brute Force" Ability { id: "164D", source: "Vortexer" }
385.0 "Brawler Mechanic" Ability { id: ["163D", "163E", "163F", "1640"], source: "Brawler" }
390.2 "Auxiliary Power" Ability { id: "164B", source: "Brawler" }
390.6 "Brute Force" Ability { id: "164D", source: "Vortexer" }
393.4 "Attachment" Ability { id: "163C", source: "Brawler" }
399.5 "Brawler Mechanic" Ability { id: ["163D", "163E", "163F", "1640"], source: "Brawler" }
400.7 "Brute Force" Ability { id: "164D", source: "Vortexer" }
403.6 "Auxiliary Power" Ability { id: "164B", source: "Brawler" }
407.7 "Magicked Mark" Ability { id: "163B", source: "Brawler" }
600.0 "--sync--" StartsUsing { id: "1657", source: "Vortexer" } window 600,0
603.0 "Super Cyclone" Ability { id: "1657", source: "Vortexer" }
608.1 "Elemental Jammer" Ability { id: "167E", source: "Vortexer" }
615.4 "Ballistic Missile" Ability { id: "1650", source: "Vortexer" }
621.4 "Earth Missile" Ability { id: "1651", source: "Vortexer" }
645.8 "Ballistic Missile" Ability { id: "1650", source: "Vortexer" }
650.0 "Crashing Thunder" Ability { id: "164E", source: "Vortexer" }
651.7 "Earth Missile" Ability { id: "1651", source: "Vortexer" }
671.6 "Crashing Thunder" Ability { id: "164E", source: "Vortexer" }
676.1 "Ballistic Missile" Ability { id: "1650", source: "Vortexer" }
682.1 "Earth Missile" Ability { id: "1651", source: "Vortexer" }
800.0 "Transform" Ability { id: "167C", source: "Brute Justice" } window 800,0
802.7 "--targetable--"
810.9 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
818.0 "Double Rocket Punch" Ability { id: "1663", source: "Brute Justice" }
821.2 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
824.2 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
825.3 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
828.2 "Long Needle" Ability { id: "166C", source: "Brute Justice" }
831.1 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
831.6 "Mega Beam" Ability { id: "1664", source: "Brute Justice" }
837.0 "Super Jump" Ability { id: "1665", source: "Brute Justice" }
841.6 "Apocalyptic Ray" Ability { id: "1666", source: "Brute Justice" } duration 5
850.9 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
857.0 "Double Rocket Punch" Ability { id: "1663", source: "Brute Justice" }
859.1 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
862.2 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
865.2 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
866.3 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
869.2 "Long Needle" Ability { id: "166C", source: "Brute Justice" }
872.2 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
872.9 "Mega Beam" Ability { id: "1664", source: "Brute Justice" }
878.1 "Super Jump" Ability { id: "1665", source: "Brute Justice" }
881.2 "--untargetable--"
884.4 "J Kick" Ability { id: "166D", source: "Brute Justice" } window 890,5
892.7 "--sync--" Ability { id: "1636", source: "Brute Justice" }
893.9 "100-Megatonze Shock" Ability { id: "1635", source: "Onslaughter" }
894.7 "Mirage" Ability { id: "1658", source: "Blaster Mirage" }
895.7 "Attachment" Ability { id: "163C", source: "Brawler" }
899.7 "Supercharge" #Ability { id: "1659", source: "Blaster Mirage" }
901.9 "Double Buster" Ability { id: "163E", source: "Brawler" }
906.2 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
906.5 "Eye Of The Chakram" Ability { id: "1654", source: "Steam Chakram" }
914.0 "Attachment" Ability { id: "163C", source: "Brawler" }
915.5 "Height" Ability { id: "1647", source: "Swindler" }
915.6 "Ice Missile" #Ability { id: "1655", source: "Vortexer" }
916.4 "Earth Missile" Ability { id: "1651", source: "Vortexer" }
919.5 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
920.6 "Single Buster" Ability { id: "163D", source: "Brawler" }
933.1 "--targetable--"
936.2 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
943.3 "Double Rocket Punch" Ability { id: "1663", source: "Brute Justice" }
946.5 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
949.5 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
950.6 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
953.5 "Long Needle" Ability { id: "166C", source: "Brute Justice" }
956.4 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
956.9 "Mega Beam" Ability { id: "1664", source: "Brute Justice" }
962.3 "Super Jump" Ability { id: "1665", source: "Brute Justice" }
966.9 "Apocalyptic Ray" Ability { id: "1666", source: "Brute Justice" } duration 5
976.2 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
982.3 "Double Rocket Punch" Ability { id: "1663", source: "Brute Justice" }
984.4 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
987.5 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
990.5 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
991.6 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
994.5 "Long Needle" Ability { id: "166C", source: "Brute Justice" }
997.5 "Short Needle" Ability { id: "1669", source: "Brute Justice" }
998.2 "Mega Beam" Ability { id: "1664", source: "Brute Justice" }
1003.4 "Super Jump" Ability { id: "1665", source: "Brute Justice" }
1006.5 "--untargetable--"
1009.7 "J Kick" Ability { id: "166D", source: "Brute Justice" }
1012.0 "--targetable--"
1200.0 "--untargetable--"
1203.2 "J Kick" Ability { id: "166D", source: "Brute Justice" }
1211.5 "Attachment" Ability { id: "163C", source: "Brawler" } window 291.5,5
1211.5 "--sync--" Ability { id: "1636", source: "Brute Justice" }
1212.6 "100-Megatonze Shock" Ability { id: "1635", source: "Onslaughter" }
1217.5 "Hidden Minefield" Ability { id: "165E", source: "Hidden Mine" } duration 9 window 1220,5
1217.6 "Double Drill Crush" Ability { id: "1640", source: "Brawler" }
1218.6 "Drill Drive" Ability { id: "1641", source: "Brawler" }
1222.1 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
1223.7 "Attachment" Ability { id: "163C", source: "Brawler" }
1228.5 "Mirage" Ability { id: "1658", source: "Blaster Mirage" }
1229.8 "Rocket Drill" Ability { id: "163F", source: "Brawler" }
1232.6 "Mega Beam" Ability { id: "162E", source: "Onslaughter" }
1232.6 "Eye Of The Chakram" Ability { id: "1654", source: "Steam Chakram" }
1233.6 "Power Tackle" #Ability { id: "165B", source: "Blaster Mirage" }
1233.6 "Blinder" #Ability { id: "165A", source: "Blaster Mirage" }
1241.4 "Enumeration" Ability { id: "1649", source: "Swindler" }
1241.4 "Ultra Flash" Ability { id: "1656", source: "Vortexer" }
1252.1 "--targetable--" StartsUsing { id: "166E", source: "Brute Justice" } window 1255,100
1257.1 "Justice" Ability { id: "166E", source: "Brute Justice" }
1264.2 "Verdict" Ability { id: "166F", source: "Brute Justice" }
1296.3 "Gavel" Ability { id: "1670", source: "Brute Justice" }
1304.4 "--untargetable--"
1307.6 "J Kick" Ability { id: "166D", source: "Brute Justice" }
1310.6 "--targetable--"
1313.7 "Link-Up" Ability { id: "1673", source: "Brute Justice" }
1324.8 "Final Punch" Ability { id: "170C", source: "Brute Justice" }
1326.0 "Final Apocalypse" Ability { id: "1716", source: "Brute Justice" }
1332.1 "Final Beam" Ability { id: "1725", source: "Brute Justice" }
1335.2 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
1339.2 "Hidden Minefield" Ability { id: "165E", source: "Hidden Mine" } duration 9
1340.3 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
1341.4 "Long Needle" Ability { id: "166C", source: "Brute Justice" }
1353.6 "Eye Of The Chakram" Ability { id: "1654", source: "Steam Chakram" }
1354.6 "Enumeration" Ability { id: "1649", source: "Brute Justice" }
1360.0 "Mega Beam" Ability { id: "1664", source: "Brute Justice" }
1365.1 "Super Jump" Ability { id: "1665", source: "Brute Justice" }
1371.3 "Flarethrower" Ability { id: "1662", source: "Brute Justice" }
1376.4 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
1383.5 "Final Punch" Ability { id: "170C", source: "Brute Justice" }
1385.0 "Final Apocalypse" Ability { id: "1716", source: "Brute Justice" }
1391.1 "Final Beam" Ability { id: "1725", source: "Brute Justice" }
1398.2 "--untargetable--"
1401.4 "J Storm" Ability { id: "1674", source: "Brute Justice" } window 1500,1000
1403.4 "--targetable--"
1407.5 "J Wave" Ability { id: "1675", source: "Brute Justice" } window 100,100
1412.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1417.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1422.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1427.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1432.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1437.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1442.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1447.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }
1452.5 "J Wave" Ability { id: "1675", source: "Brute Justice" }`);__add("03-hw/raid/a8s.ts",a8s_default);})();
