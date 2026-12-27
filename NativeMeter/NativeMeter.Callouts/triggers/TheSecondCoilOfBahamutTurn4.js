(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/util"],util_default=m4.default,{Directions,allJobs,casterDpsJobs,craftingJobs,dpsJobs,gatheringJobs,getSortDirectionsClockwiseFunction,getSortPointsClockwiseFunction,healerJobs,limitedJobs,meleeDpsJobs,rangedDpsJobs,tankJobs}=m4;var m5=__shared["resources/zone_id"],zone_id_default=m5.default,{}=m5;var diveDirections={unknown:outputs_default.unknown,north:outputs_default.dirN,northeast:outputs_default.dirNE,east:outputs_default.dirE,southeast:outputs_default.dirSE,south:outputs_default.dirS,southwest:outputs_default.dirSW,west:outputs_default.dirW,northwest:outputs_default.dirNW},triggerSet={id:"TheSecondCoilOfBahamutTurn4",zoneId:zone_id_default.TheSecondCoilOfBahamutTurn4,timelineFile:"t9.txt",initData:()=>({monitoringHP:!1,seenFinalPhase:!1,tetherCount:0,naelDiveMarkerCount:0}),timelineTriggers:[{id:"T9 Claw",regex:/Bahamut's Claw x5/,beforeSeconds:5,response:Responses.tankBuster()},{id:"T9 Dalamud Dive",regex:/Dalamud Dive/,beforeSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dive on Main Tank",de:"Sturz auf den Main Tank",fr:"Plongeon sur le Main Tank",ja:"MTに飛んでくる",cn:"凶鸟跳点MT",ko:"광역 탱버",tc:"兇鳥跳點MT"}}},{id:"T9 Super Nova",regex:/Super Nova x3/,beforeSeconds:4,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Super Novas Outside",de:"Köder Supernova draußen",fr:"Attirez les Supernovas à l'extérieur",ja:"スーパーノヴァを外に設置",cn:"人群外放黑洞",ko:"초신성 외곽으로 유도",tc:"人群外放黑洞"}}}],triggers:[{id:"T9 Raven Blight You",type:"GainsEffect",netRegex:{effectId:"1CA"},condition:conditions_default.targetIsYou(),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,durationSeconds:5,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Blight on YOU",de:"Pestschwinge auf DIR",fr:"Bile de rapace sur VOUS",ja:"自分に凶鳥毒気",cn:"毒气点名",ko:"흉조의 독 대상자",tc:"毒氣點名"}}},{id:"T9 Raven Blight Not You",type:"GainsEffect",netRegex:{effectId:"1CA"},condition:conditions_default.targetIsNotYou(),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,durationSeconds:5,infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Blight on ${player}",de:"Pestschwinge auf ${player}",fr:"Bile de rapace sur ${player}",ja:"${player}に凶鳥毒気",cn:"毒气点${player}",ko:"${player} 흉조의 독",tc:"毒氣點${player}"}}},{id:"T9 Meteor",type:"HeadMarker",netRegex:{id:"000[7A9]"},condition:conditions_default.targetIsYou(),response:Responses.meteorOnYou()},{id:"T9 Meteor Stream",type:"HeadMarker",netRegex:{id:"0008"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"T9 Stack",type:"HeadMarker",netRegex:{id:"000F"},alertText:(data,matches,output)=>data.me===matches.target?output.thermoOnYou():output.stackOn({player:data.party.member(matches.target)}),outputStrings:{thermoOnYou:{en:"Thermo on YOU",de:"Thermo auf DIR",fr:"Thermo sur VOUS",ja:"自分に頭割り",cn:"分摊点名",ko:"쉐어징 대상자",tc:"分攤點名"},stackOn:outputs_default.stackOnPlayer}},{id:"T9 Phase 2",type:"Ability",netRegex:{id:"7D5",source:"Nael Deus Darnus"},condition:data=>!data.beganMonitoringHp,preRun:data=>data.beganMonitoringHp=!0,promise:(_data,matches)=>util_default.watchCombatant({ids:[parseInt(matches.sourceId,16)]},ret=>ret.combatants.some(c=>c.CurrentHP/c.MaxHP<=.64)),sound:"Long"},{id:"T9 Earthshock",type:"StartsUsing",netRegex:{id:"7F5",source:"Dalamud Spawn",capture:!1},condition:data=>data.CanSilence(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Silence Blue Golem",de:"Blauen Golem verstummen",fr:"Interrompez le Golem bleu",ja:"沈黙：青ゴーレム",cn:"沉默蓝色小怪",ko:"파란골렘 기술끊기",tc:"沉默藍色小怪"}}},{id:"T9 Heavensfall",type:"StartsUsing",netRegex:{id:"83B",source:"Nael Deus Darnus",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Heavensfall",de:"Himmelssturz",fr:"Destruction universelle",ja:"天地崩壊",cn:"击退AOE",ko:"천지붕괴",tc:"擊退AOE"}}},{id:"T9 Garotte Twist Gain",type:"GainsEffect",netRegex:{effectId:"1CE"},condition:(data,matches)=>data.me===matches.target&&!data.garotte,infoText:(_data,_matches,output)=>output.text(),run:data=>data.garotte=!0,outputStrings:{text:{en:"Garotte on YOU",de:"Leicht fixierbar auf DIR",fr:"Sangle accélérée sur VOUS",ja:"自分に拘束加速",cn:"拘束加速点名",ko:"구속 가속",tc:"拘束加速點名"}}},{id:"T9 Ghost Death",type:"Ability",netRegex:{id:"7FA",source:"The Ghost Of Meracydia",capture:!1},condition:data=>data.garotte,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Cleanse Garotte",de:"reinige Leicht fixierbar",fr:"Dissipez Sangle accélérée",ja:"白い床に乗る",cn:"踩白圈",ko:"흰색 장판 밟기",tc:"踩白圈"}}},{id:"T9 Garotte Twist Lose",type:"LosesEffect",netRegex:{effectId:"1CE"},condition:(data,matches)=>data.me===matches.target&&data.garotte,run:data=>delete data.garotte},{id:"T9 Final Phase",type:"StartsUsing",netRegex:{id:"7E6",source:"Nael Deus Darnus",capture:!1},condition:data=>!data.seenFinalPhase,sound:"Long",run:data=>data.seenFinalPhase=!0},{id:"T9 Dragon Locations",type:"AddedCombatant",netRegex:{name:["Firehorn","Iceclaw","Thunderwing"]},run:(data,matches)=>{let idx={en:["firehorn","iceclaw","thunderwing"],de:["feuerhorn","eisklaue","donnerschwinge"],fr:["corne-de-feu","griffe-de-glace ","aile-de-foudre"],ja:["ファイアホーン","アイスクロウ","サンダーウィング"],cn:["火角","冰爪","雷翼"],ko:["화염뿔","얼음발톱","번개날개"],tc:["火角","冰爪","雷翼"]}[data.parserLang].indexOf(matches.name.toLowerCase());if(idx===-1)return;let x=parseFloat(matches.x),y=parseFloat(matches.y);if(x*x+y*y<400)return;let dir=Math.round(4-4*Math.atan2(x,y)/Math.PI)%8;data.dragons??(data.dragons=[0,0,0]),data.dragons[idx]=dir}},{id:"T9 Final Phase Reset",type:"StartsUsing",netRegex:{id:"7E6",source:"Nael Deus Darnus",capture:!1},run:data=>{if(data.tetherCount=0,data.naelDiveMarkerCount=0,data.naelMarks=["unknown","unknown"],data.safeZone="unknown",!data.dragons||data.dragons.length!==3)return;let dragons=data.dragons.sort(),[d0,d1,d2]=dragons;if(d0===void 0||d1===void 0||d2===void 0)return;let dirNames=["north","northeast","east","southeast","south","southwest","west","northwest"];data.naelMarks=[d0,d2].map(i=>dirNames[(i+1)%8]??"unknown");let possibleSafe=(d0-1+8)%8;(d2+2)%8===possibleSafe&&(possibleSafe=(d1+1)%8),data.safeZone=dirNames[possibleSafe]}},{id:"T9 Dragon Marks",type:"StartsUsing",netRegex:{id:"7E6",source:"Nael Deus Darnus",capture:!1},durationSeconds:12,infoText:(data,_matches,output)=>output.marks({dir1:output[data.naelMarks?.[0]??"unknown"](),dir2:output[data.naelMarks?.[1]??"unknown"]()}),outputStrings:{...diveDirections,marks:{en:"Marks: ${dir1}, ${dir2}",de:"Markierungen : ${dir1}, ${dir2}",fr:"Marques : ${dir1}, ${dir2}",ja:"マーカー: ${dir1}, ${dir2}",cn:"标记： ${dir1}, ${dir2}",ko:"카탈징: ${dir1}, ${dir2}",tc:"標記： ${dir1}, ${dir2}"}}},{id:"T9 Tether",type:"Tether",netRegex:{id:"0005",source:"Firehorn"},preRun:data=>{data.tetherCount++},alertText:(data,matches,output)=>{if(data.me===matches.target)return data.tetherCount%2?output.fireOutOnYou():output.fireInOnYou()},infoText:(data,matches,output)=>{if(data.me!==matches.target)return data.tetherCount%2?output.fireOutOn({player:data.party.member(matches.target)}):output.fireInOn({player:data.party.member(matches.target)})},outputStrings:{fireOutOnYou:{en:"Fire Out (on YOU)",de:"Feuer raus (auf DIR)",fr:"Feu extérieur (sur VOUS)",ja:"ファイヤ、外に (自分)",cn:"火球单吃点名",ko:"불 대상자 밖으로",tc:"火球單吃點名"},fireInOnYou:{en:"Fire In (on YOU)",de:"Feuer rein (auf DIR)",fr:"Feu intérieur (sur VOUS)",ja:"ファイヤ、頭割り (自分)",cn:"火球集合点名",ko:"불 대상자 같이맞기",tc:"火球集合點名"},fireOutOn:{en:"Fire Out (on ${player})",de:"Feuer raus (auf ${player})",fr:"Feu extérieur (sur ${player})",ja:"ファイヤ、外に (${player})",cn:"火球单吃点${player}",ko:"${player} 불 밖으로",tc:"火球單吃點${player}"},fireInOn:{en:"Fire In (on ${player})",de:"Feuer rein (auf ${player})",fr:"Feu intérieur (sur ${player})",ja:"ファイヤ、頭割り (${player})",cn:"火球集合点${player}",ko:"${player} 불 같이맞기",tc:"火球集合點${player}"}}},{id:"T9 Thunder",type:"Ability",netRegex:{source:"Thunderwing",id:"7FD"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Thunder on YOU",de:"Blitz auf DIR",fr:"Foudre sur VOUS",ja:"自分にサンダー",cn:"雷点名",ko:"번개 대상자",tc:"雷點名"}}},{id:"T9 Dragon Safe Zone",type:"HeadMarker",netRegex:{id:"0014",capture:!1},delaySeconds:3,durationSeconds:6,suppressSeconds:20,infoText:(data,_matches,output)=>output.safeZone({dir:output[data.safeZone??"unknown"]()}),outputStrings:{...diveDirections,safeZone:{en:"Safe zone: ${dir}",de:"Sichere Zone: ${dir}",fr:"Zone safe : ${dir}",ja:"安置: ${dir}",cn:"安全点在：${dir}",ko:"안전 지대: ${dir}",tc:"安全點在：${dir}"}}},{id:"T9 Dragon Marker",type:"HeadMarker",netRegex:{id:"0014"},condition:conditions_default.targetIsYou(),alarmText:(data,matches,output)=>{if(data.naelDiveMarkerCount??(data.naelDiveMarkerCount=0),matches.target!==data.me)return;let marker=["A","B","C"][data.naelDiveMarkerCount],dir=data.naelMarks?.[data.naelDiveMarkerCount];return output.goToMarkerInDir({marker,dir})},tts:(data,matches,output)=>{if(data.naelDiveMarkerCount??(data.naelDiveMarkerCount=0),matches.target===data.me)return output.goToMarker({marker:["A","B","C"][data.naelDiveMarkerCount]})},outputStrings:{goToMarkerInDir:{en:"Go To ${marker} (in ${dir})",de:"Gehe zu ${marker} (im ${dir})",fr:"Allez en ${marker} (direction ${dir})",ja:"${marker}に行く (あと ${dir}秒)",cn:"去${marker} (在 ${dir})",ko:"${marker}로 이동 (${dir}쪽)",tc:"去${marker} (在 ${dir})"},goToMarker:{en:"Go To ${marker}",de:"Gehe zu ${marker}",fr:"Allez en ${marker}",ja:"${marker}行くよ",cn:"去${marker}",ko:"${marker}로 이동",tc:"去${marker}"}}}],timelineReplace:[{locale:"de",replaceSync:{"Astral Debris":"Lichtgestein","Dalamud Fragment":"Dalamud-Bruchstück","Dalamud Spawn":"Dalamud-Golem",Firehorn:"Feuerhorn",Iceclaw:"Eisklaue","Nael Geminus":"Nael Geminus","Nael deus Darnus":"Nael deus Darnus",Ragnarok:"Ragnarök","The Ghost Of Meracydia":"Geist von Meracydia",Thunderwing:"Donnerschwinge","Umbral Debris":"Schattengestein"},replaceText:{"(?<! )Meteor(?! Stream)":"Meteor","Bahamut's Claw":"Klauen Bahamuts","Bahamut's Favor":"Bahamuts Segen","Binding Coil":"Verschlungene Schatten",Cauterize:"Kauterisieren","Chain Lightning":"Kettenblitz","Dalamud Dive":"Dalamud-Sturzflug",Divebomb:"Sturzbombe",Fireball:"Feuerball",Ghost:"Geist","Golem Meteors":"Golem Meteore",Heavensfall:"Himmelssturz","Iron Chariot":"Eiserner Streitwagen","Lunar Dynamo":"Lunarer Dynamo",Megaflare:"Megaflare","Meteor Stream":"Meteorflug","Raven Dive":"Bahamuts Schwinge",Ravensbeak:"Bradamante",Ravensclaw:"Silberklauen",Stardust:"Sternenstaub","Super Nova":"Supernova","Thermionic Beam":"Thermionischer Strahl"}},{locale:"fr",replaceSync:{"Astral Debris":"Débris Astral","Dalamud Fragment":"Débris De Dalamud","Dalamud Spawn":"Golem De Dalamud",Firehorn:"Corne-De-Feu",Iceclaw:"Griffe-De-Glace","Nael Geminus":"Nael Geminus","Nael deus Darnus":"Nael Deus Darnus",Ragnarok:"Ragnarok","The Ghost Of Meracydia":"Fantôme Méracydien",Thunderwing:"Aile-De-Foudre","Umbral Debris":"Débris Ombral"},replaceText:{"(?<! )Meteor(?! Stream)":"Météore","Bahamut's Claw":"Griffe de Bahamut","Bahamut's Favor":"Auspice du dragon","Binding Coil":"Écheveau entravant",Cauterize:"Cautérisation","Chain Lightning":"Chaîne d'éclairs","Dalamud Dive":"Chute de Dalamud","Divebomb Mark":"Bombe plongeante, marque",Fireball:"Boule de feu","Ghost Add":"Add Fantôme","Golem Meteors":"Golem de Dalamud",Heavensfall:"Destruction universelle","Iron Chariot":"Char de fer","Lunar Dynamo":"Dynamo lunaire",Megaflare:"MégaBrasier","Meteor Stream":"Rayon météore","Raven Dive":"Fonte du rapace",Ravensbeak:"Bec du rapace",Ravensclaw:"Serre du rapace",Stardust:"Poussière d'étoile","Super Nova":"Supernova","Thermionic Beam":"Rayon thermoïonique"}},{locale:"ja",replaceSync:{"Astral Debris":"アストラルデブリ","Dalamud Fragment":"ダラガブデブリ","Dalamud Spawn":"ダラガブゴーレム",Firehorn:"ファイアホーン",Iceclaw:"アイスクロウ","Nael Geminus":"ネール・ジェミナス","Nael deus Darnus":"ネール・デウス・ダーナス",Ragnarok:"ラグナロク","The Ghost Of Meracydia":"メラシディアン・ゴースト",Thunderwing:"サンダーウィング","Umbral Debris":"アンブラルデブリ"},replaceText:{"(?<! )Meteor(?! Stream)":"メテオ","Bahamut's Claw":"バハムートクロウ","Bahamut's Favor":"龍神の加護","Binding Coil":"バインディングコイル",Cauterize:"カータライズ","Chain Lightning":"チェインライトニング","Dalamud Dive":"ダラガブダイブ",Divebomb:"ダイブボム",Fireball:"ファイアボール","Ghost Add":"雑魚: ゴースト","Golem Meteors":"ゴーレムメテオ",Heavensfall:"天地崩壊","Iron Chariot":"アイアンチャリオット","Lunar Dynamo":"ルナダイナモ","(?<= )Mark(?= \\w)":"マーク",Megaflare:"メガフレア","Meteor Stream":"メテオストリーム","Raven Dive":"レイヴンダイブ",Ravensbeak:"レイヴェンズビーク",Ravensclaw:"レイヴェンズクロウ",Stardust:"スターダスト","Super Nova":"スーパーノヴァ","Thermionic Beam":"サーミオニックビーム"}},{locale:"cn",replaceSync:{"Astral Debris":"星极岩屑","Dalamud Fragment":"卫月岩屑","Dalamud Spawn":"卫月巨像",Firehorn:"火角",Iceclaw:"冰爪","Nael Geminus":"奈尔双生子","Nael deus Darnus":"奈尔·神·达纳斯",Ragnarok:"诸神黄昏","The Ghost Of Meracydia":"美拉西迪亚幽龙",Thunderwing:"雷翼","Umbral Debris":"灵极岩屑"},replaceText:{"(?<! )Meteor(?! Stream)":"陨石","Bahamut's Claw":"巴哈姆特之爪","Bahamut's Favor":"龙神的加护","Binding Coil":"拘束圈",Cauterize:"低温俯冲","Chain Lightning":"雷光链","Dalamud Dive":"月华冲",Divebomb:"爆破俯冲",Fireball:"烈火球",Ghost:"幽灵","Golem Meteors":"石头人陨石",Heavensfall:"天崩地裂","Iron Chariot":"钢铁战车","Lunar Dynamo":"月流电圈",Megaflare:"百万核爆","Meteor Stream":"陨石流","Raven Dive":"凶鸟冲",Ravensbeak:"凶鸟尖喙",Ravensclaw:"凶鸟利爪",Stardust:"星尘","Super Nova":"超新星","Thermionic Beam":"热离子光束"}},{locale:"tc",replaceSync:{"Astral Debris":"星極岩屑","Dalamud Fragment":"衛月岩屑","Dalamud Spawn":"衛月魔像",Firehorn:"火角",Iceclaw:"冰爪","Nael Geminus":"奈爾雙生子","Nael deus Darnus":"奈爾・神・達納斯",Ragnarok:"諸神黃昏","The Ghost Of Meracydia":"美拉西迪亞幽龍",Thunderwing:"雷翼","Umbral Debris":"靈極岩屑"},replaceText:{"(?<! )Meteor(?! Stream)":"隕石","Bahamut's Claw":"巴哈姆特之爪","Bahamut's Favor":"龍神的加護","Binding Coil":"拘束圈",Cauterize:"烈火燒灼","Chain Lightning":"雷光鏈","Dalamud Dive":"月華衝",Divebomb:"爆破俯衝",Fireball:"烈火球",Ghost:"幽靈","Golem Meteors":"石頭人隕石",Heavensfall:"天崩地裂","Iron Chariot":"鋼鐵戰車","Lunar Dynamo":"月流電圈",Megaflare:"百萬火光","Meteor Stream":"隕石流","Raven Dive":"凶鳥衝",Ravensbeak:"凶鳥尖喙",Ravensclaw:"凶鳥利爪",Stardust:"星塵","Super Nova":"超新星","Thermionic Beam":"熱離子光束"}},{locale:"ko",replaceSync:{"Astral Debris":"천상의 잔해","Dalamud Fragment":"달라가브의 잔해","Dalamud Spawn":"달라가브 골렘",Firehorn:"화염뿔",Iceclaw:"얼음발톱","Nael Geminus":"넬 게미누스","Nael deus Darnus":"넬 데우스 다르누스",Ragnarok:"라그나로크","The Ghost Of Meracydia":"메라시디아의 유령",Thunderwing:"번개날개","Umbral Debris":"저승의 잔해"},replaceText:{"(?<! )Meteor(?! Stream)":"메테오","Bahamut's Claw":"바하무트의 발톱","Bahamut's Favor":"용신의 가호","Binding Coil":"구속의 고리",Cauterize:"인두질","Chain Lightning":"번개 사슬","Dalamud Dive":"달라가브 강하",Divebomb:"급강하 폭격",Fireball:"화염구","Ghost Add":"유령 쫄","Golem Meteors":"골렘 메테오",Heavensfall:"천지붕괴","Iron Chariot":"강철 전차","Lunar Dynamo":"달의 원동력",Megaflare:"메가플레어","Meteor Stream":"유성 폭풍","Raven Dive":"흉조의 강하",Ravensbeak:"흉조의 부리",Ravensclaw:"흉조의 발톱",Stardust:"별조각","Super Nova":"초신성","Thermionic Beam":"열전자 광선","Mark A":"A징","Mark B":"B징"}}]},t9_default=triggerSet;__add("02-arr/raid/t9.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
5.5 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" } window 6,5
16.6 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
21.8 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
30.8 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
30.9 "Ravensbeak" Ability { id: "7D6", source: "Nael deus Darnus" } duration 13
36.2 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
40.8 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
42.6 "Thermionic Beam" Ability { id: "7DF", source: "Nael deus Darnus" }
43.6 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
44.0 "--sync--" Ability { id: "7D7", source: "Nael deus Darnus" }
48.3 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
58.6 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
63.4 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
67.6 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
69.4 "Lunar Dynamo" Ability { id: "7DA", source: "Nael deus Darnus" }
71.8 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
74.9 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
83.7 "Ravensbeak" Ability { id: "7D6", source: "Nael deus Darnus" } duration 13
89.5 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
95.0 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
96.6 "--sync--" Ability { id: "7D7", source: "Nael deus Darnus" }
104.0 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
107.2 "Meteor Stream" #Ability { id: "7DE", source: "Nael Geminus" }
112.3 "Meteor Stream" #Ability { id: "7DE", source: "Nael Geminus" }
115.4 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
119.7 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
130.2 "Ravensbeak" Ability { id: "7D6", source: "Nael deus Darnus" } duration 13
135.5 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
140.0 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
143.2 "--sync--" Ability { id: "7D7", source: "Nael deus Darnus" }
144.6 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
146.1 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
150.7 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
152.6 "Thermionic Beam" Ability { id: "7DF", source: "Nael deus Darnus" }
153.6 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
162.6 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
168.6 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
177.4 "Ravensbeak" Ability { id: "7D6", source: "Nael deus Darnus" } duration 13
177.7 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
183.9 "Lunar Dynamo" Ability { id: "7DA", source: "Nael deus Darnus" }
186.2 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
189.3 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
190.4 "--sync--" Ability { id: "7D7", source: "Nael deus Darnus" }
192.9 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
203.9 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
208.0 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
213.0 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
217.5 "Meteor Stream" #Ability { id: "7DE", source: "Nael Geminus" }
222.6 "Meteor Stream" #Ability { id: "7DE", source: "Nael Geminus" }
225.8 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
234.2 "Ravensbeak" Ability { id: "7D6", source: "Nael deus Darnus" } duration 13
239.6 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
245.8 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
254.8 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
255.5 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
260.1 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
262.1 "Thermionic Beam" Ability { id: "7DF", source: "Nael deus Darnus" }
263.1 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
266.4 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
277.3 "Ravensbeak" Ability { id: "7D6", source: "Nael deus Darnus" } duration 13
283.0 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
286.8 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
292.0 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
294.3 "Lunar Dynamo" Ability { id: "7DA", source: "Nael deus Darnus" }
296.7 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
299.9 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
307.9 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
314.3 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
322.8 "Ravensbeak" Ability { id: "7D6", source: "Nael deus Darnus" }
323.3 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
332.0 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
335.9 "--sync--" Ability { id: "7D7", source: "Nael deus Darnus" }
337.0 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
340.2 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
343.2 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
355.0 "Stardust" Ability { id: "877", source: "Nael deus Darnus" } duration 9
358.5 "Ravensclaw" Ability { id: "7D5", source: "Nael deus Darnus" }
364.0 "--sync--" Ability { id: "7E9", source: ["Astral Debris", "Umbral Debris"] }
366.0 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
370.5 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
372.7 "Thermionic Beam" Ability { id: "7DF", source: "Nael deus Darnus" }
373.7 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
500.0 "--untargetable--"
503.3 "Golem Meteors" HeadMarker { id: "0007" } duration 11 window 505,0
514.3 "--sync--" Ability { id: "7EB", source: "Dalamud Fragment" }
582.3 "Meteor 1/6" HeadMarker { id: "000[9A]" } duration 7 window 83,0
584.3 "Meteor 2/6" duration 7
586.3 "Meteor 3/6" duration 7
588.3 "Meteor 4/6" duration 7
590.5 "Meteor 5/6" duration 7
592.5 "Meteor 6/6" duration 7
598.3 "Golem Meteors" HeadMarker { id: "0007" } duration 11 window 80,80
609.3 "--sync--" Ability { id: "7EB", source: "Dalamud Fragment" }
683.5 "Megaflare" Ability { id: "7E7", source: "Nael deus Darnus" } window 700,700
693.6 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" } window 300,300
695.6 "--targetable--"
699.2 "--sync--" Ability { id: "83B", source: "Nael deus Darnus" }
701.9 "Heavensfall" Ability { id: "7E4", source: "Ragnarok" } window 702,10
714.3 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
716.0 "Ghost Add 1 (North)"
721.8 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
737.0 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
744.4 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
749.5 "--sync--" Ability { id: "83B", source: "Nael deus Darnus" }
752.2 "Heavensfall" Ability { id: "7E4", source: "Ragnarok" } window 40,40
755.9 "Super Nova x2" duration 2.3 #Ability { id: "7E0", source: "Nael deus Darnus" }
768.7 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
775.9 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
776.0 "Ghost Add 2 (East)"
791.3 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
798.5 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
803.5 "--sync--" Ability { id: "83B", source: "Nael deus Darnus" }
806.2 "Heavensfall" Ability { id: "7E4", source: "Ragnarok" } window 40,40
809.9 "Super Nova x2" duration 2.3 #Ability { id: "7E0", source: "Nael deus Darnus" }
822.7 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
829.9 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
836.0 "Ghost Add 3 (South)"
845.3 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
852.5 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
857.5 "--sync--" Ability { id: "83B", source: "Nael deus Darnus" }
860.2 "Heavensfall" Ability { id: "7E4", source: "Ragnarok" } window 40,40
863.9 "Super Nova x2" duration 2.3 #Ability { id: "7E0", source: "Nael deus Darnus" }
876.7 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
883.9 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
899.3 "Bahamut's Claw x2" #Ability { id: "871", source: "Nael deus Darnus" }
906.5 "Binding Coil" Ability { id: "7E2", source: "Nael deus Darnus" }
911.5 "--sync--" Ability { id: "83B", source: "Nael deus Darnus" } window 40,40 jump 857.5
914.2 "Heavensfall"
917.9 "Super Nova x2"
930.7 "Bahamut's Claw x2"
937.9 "Binding Coil"
953.3 "Bahamut's Claw x2"
960.5 "Binding Coil"
1000.0 "Bahamut's Favor" Ability { id: "7E6", source: "Nael deus Darnus" } window 1000,80
1003.1 "Bahamut's Claw x5" duration 2.9 #Ability { id: "871", source: "Nael deus Darnus" }
1013.9 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1014.4 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
1014.9 "Fireball (Out)" Ability { id: "7FB", source: "Firehorn" }
1019.0 "Lunar Dynamo" Ability { id: "7DA", source: "Nael deus Darnus" }
1025.9 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1026.9 "Fireball (In)" Ability { id: "7FB", source: "Firehorn" }
1038.0 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1039.0 "Fireball (Out)" Ability { id: "7FB", source: "Firehorn" }
1040.2 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
1041.9 "Super Nova x3" duration 3 #Ability { id: "7E0", source: "Nael deus Darnus" }
1047.4 "Thermionic Beam" Ability { id: "7DF", source: "Nael deus Darnus" }
1050.0 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1051.2 "Fireball (In)" Ability { id: "7FB", source: "Firehorn" }
1054.2 "Bahamut's Claw x5" duration 2.9 #Ability { id: "871", source: "Nael deus Darnus" }
1061.2 "Divebomb Mark A" duration 5
1067.3 "Divebomb Mark B" duration 5
1070.5 "Cauterize x2" Ability { id: "801", source: "Thunderwing" }
1070.6 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
1076.6 "Cauterize x1" Ability { id: "7FF", source: "Firehorn" }
1076.7 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
1080.8 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
1096.6 "Bahamut's Favor" Ability { id: "7E6", source: "Nael deus Darnus" } window 80,80
1099.7 "Bahamut's Claw x5" duration 2.9 #Ability { id: "871", source: "Nael deus Darnus" }
1110.4 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
1110.4 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1111.3 "Fireball (Out)" Ability { id: "7FB", source: "Firehorn" }
1114.9 "Lunar Dynamo" Ability { id: "7DA", source: "Nael deus Darnus" }
1122.5 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1123.4 "Fireball (In)" Ability { id: "7FB", source: "Firehorn" }
1134.4 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1135.5 "Fireball (Out)" Ability { id: "7FB", source: "Firehorn" }
1136.0 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
1137.8 "Super Nova x3" duration 3 #Ability { id: "7E0", source: "Nael deus Darnus" }
1143.8 "Thermionic Beam" Ability { id: "7DF", source: "Nael deus Darnus" }
1146.6 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1147.7 "Fireball (In)" Ability { id: "7FB", source: "Firehorn" }
1150.6 "Bahamut's Claw x5" duration 2.9 #Ability { id: "871", source: "Nael deus Darnus" }
1157.8 "Divebomb Mark A" duration 5
1163.9 "Divebomb Mark B" duration 5
1164.3 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
1167.1 "Cauterize x2" Ability { id: "7FF", source: "Firehorn" }
1168.1 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
1172.7 "Lunar Dynamo" Ability { id: "7DA", source: "Nael deus Darnus" }
1173.2 "Cauterize x1" Ability { id: "800", source: "Iceclaw" }
1193.1 "Bahamut's Favor" Ability { id: "7E6", source: "Nael deus Darnus" } window 80,80
1196.1 "Bahamut's Claw x5" duration 2.9 #Ability { id: "871", source: "Nael deus Darnus" }
1206.9 "Raven Dive" Ability { id: "7DD", source: "Nael deus Darnus" }
1207.0 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1207.9 "Fireball (Out)" Ability { id: "7FB", source: "Firehorn" }
1211.4 "Lunar Dynamo" Ability { id: "7DA", source: "Nael deus Darnus" }
1219.0 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1219.9 "Fireball (In)" Ability { id: "7FB", source: "Firehorn" }
1231.0 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1232.1 "Fireball (Out)" Ability { id: "7FB", source: "Firehorn" }
1232.6 "Iron Chariot" Ability { id: "7D8", source: "Nael deus Darnus" }
1234.4 "Super Nova x3" duration 3 #Ability { id: "7E0", source: "Nael deus Darnus" }
1240.5 "Thermionic Beam" Ability { id: "7DF", source: "Nael deus Darnus" }
1243.1 "Chain Lightning" Ability { id: "7FD", source: "Thunderwing" } duration 6
1244.4 "Fireball (In)" Ability { id: "7FB", source: "Firehorn" }
1247.4 "Bahamut's Claw x5" duration 2.9 #Ability { id: "871", source: "Nael deus Darnus" }
1254.4 "Divebomb Mark A" duration 5
1260.3 "Divebomb Mark B" duration 5
1263.7 "Cauterize x2" Ability { id: "801", source: "Thunderwing" }
1263.8 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
1269.6 "Cauterize x1" Ability { id: "7FF", source: "Firehorn" }
1269.9 "Meteor Stream" Ability { id: "7DE", source: "Nael Geminus" }
1274.5 "Dalamud Dive" Ability { id: "7DC", source: "Nael deus Darnus" }
1289.7 "Bahamut's Favor" Ability { id: "7E6", source: "Nael deus Darnus" } window 80,800 jump 1096.6
1292.8 "Bahamut's Claw x5"
1303.5 "Raven Dive"
1303.5 "Chain Lightning"
1304.4 "Fireball (Out)"
1308.0 "Lunar Dynamo"
1315.6 "Chain Lightning"
1316.5 "Fireball (In)"
1327.5 "Chain Lightning"
1328.6 "Fireball (Out)"
1329.1 "Iron Chariot"
1330.9 "Super Nova x3"
1336.9 "Thermionic Beam"
1339.7 "Chain Lightning"
1340.8 "Fireball (In)"
1343.7 "Bahamut's Claw x5"
1350.9 "Divebomb Mark A"
1357.0 "Divebomb Mark B"
1357.4 "Iron Chariot"
1360.2 "Cauterize x2"
1361.2 "Raven Dive"
1365.8 "Lunar Dynamo"
1366.3 "Cauterize x1"
2000.0 "Megaflare Enrage" Ability { id: "7E8", source: "Nael deus Darnus" } window 2000,2000
2008.5 "Megaflare Enrage"
2017.0 "Megaflare Enrage"
2025.5 "Megaflare Enrage"
2034.0 "Megaflare Enrage"`);__add("02-arr/raid/t9.ts",t9_default);})();
