(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheSoulOfTheCreatorSavage",zoneId:zone_id_default.AlexanderTheSoulOfTheCreatorSavage,timelineFile:"a12s.txt",initData:()=>({scourge:[]}),timelineTriggers:[{id:"A12S Divine Spear",regex:/Divine Spear/,beforeSeconds:5,response:Responses.tankCleave()},{id:"A12S Holy Bleed",regex:/Holy Bleed/,beforeSeconds:5,response:Responses.bigAoe()}],triggers:[{id:"A12S Punishing Heat",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"19E9"},response:Responses.tankBuster()},{id:"A12S Holy Blazing Scourge You",type:"HeadMarker",netRegex:{id:"001E"},condition:(data,matches)=>data.scourge.length>2?!1:data.me===matches.target,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Scourge on YOU",de:"Licht auf DIR",fr:"Lumière sur VOUS",ja:"自分に白光の鞭",cn:"白光之鞭点名",ko:"성광의 채찍 대상자",tc:"白光之鞭點名"}}},{id:"A12S Blazing Scourge Collect",type:"HeadMarker",netRegex:{id:"001E"},run:(data,matches)=>data.scourge.push(matches.target)},{id:"A12S Blazing Scourge Report",type:"HeadMarker",netRegex:{id:"001E",capture:!1},condition:data=>data.scourge.length>2?!1:data.role==="healer"||data.job==="BLU",delaySeconds:.5,suppressSeconds:1,infoText:(data,_matches,output)=>{if(data.scourge.length>2)return!1;let names=data.scourge.map(x=>data.party.member(x)).sort();if(names.length!==0)return output.text({players:names})},outputStrings:{text:{en:"Scourge: ${players}",de:"Licht: ${players}",fr:"Lumière : ${players}",ja:"${players}に白光の鞭",cn:"白光之鞭点:${players}",ko:"성광의 채찍:${players}",tc:"白光之鞭點: ${players}"}}},{id:"A12S Mega Holy",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"19EE",capture:!1},response:Responses.aoe()},{id:"A12S Incinerating Heat",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"A12S Laser Sacrament",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"19EB",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Lasers",de:"Laser",fr:"Lasers",ja:"十字の秘蹟",cn:"十字圣礼",ko:"십자 성례",tc:"十字聖禮"}}},{id:"A12S Radiant Sacrament",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"19ED",capture:!1},response:Responses.getUnder("alert")},{id:"A12S House Arrest",type:"Tether",netRegex:{id:"001C"},condition:(data,matches)=>matches.source===data.me||matches.target===data.me,infoText:(data,matches,output)=>{let partner=matches.source===data.me?matches.target:matches.source;return output.text({player:data.party.member(partner)})},outputStrings:{text:{en:"Close Tethers (${player})",de:"Nahe Verbindungen (${player})",fr:"Liens proches (${player})",ja:"(${player})に近づく",cn:"靠近连线 (${player})",ko:"강제접근: 상대와 가까이 붙기 (${player})",tc:"靠近連線 (${player})"}}},{id:"A12S Restraining Order",type:"Tether",netRegex:{id:"001D"},condition:(data,matches)=>matches.source===data.me||matches.target===data.me,alertText:(data,matches,output)=>{let partner=matches.source===data.me?matches.target:matches.source;return output.text({player:data.party.member(partner)})},outputStrings:{text:{en:"Far Tethers (${player})",de:"Entfernte Verbindungen (${player})",fr:"Liens éloignés (${player})",ja:" (${player})から離れる",cn:"远离连线 (${player})",ko:"접근금지: 상대와 떨어지기 (${player})",tc:"遠離連線 (${player})"}}},{id:"A12S Shared Sentence",type:"GainsEffect",netRegex:{effectId:"462"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Shared Sentence",de:"Urteil Kollektivstrafe",fr:"Partagez peine collective",ja:"集団罰",cn:"集团罪",ko:"집단형: 쉐어",tc:"集團罪"}}},{id:"A12S Defamation",type:"GainsEffect",netRegex:{effectId:"460"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Defamation",de:"Ehrenstrafe",fr:"Diffamation",ja:"名誉罰",cn:"名誉罪",ko:"명예형: 멀리가기",tc:"名譽罪"}}},{id:"A12S Judgment Crystal",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Crystal on YOU",de:"Kristall auf DIR",fr:"Cristal sur VOUS",ja:"自分に結晶",cn:"结晶点名",ko:"나에게 수정",tc:"結晶點名"}}},{id:"A12S Holy Scourge",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"1A0B",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Shared Tankbuster",de:"geteilter Tankbuster",fr:"Partagez le Tank buster",ja:"頭割りタンクバスター",cn:"分摊死刑",ko:"쉐어 탱크버스터",tc:"分攤死刑"}}},{id:"A12S Chastening Heat",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"1A0D"},response:Responses.tankBusterSwap()},{id:"A12S Communion Tether",type:"Tether",netRegex:{source:"Alexander",id:"0036"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Puddle Tether on YOU",de:"Flächen-Verbindung auf dir",fr:"Lien Zone au sol sur VOUS",ja:"自分に線",cn:"放圈连线点名",ko:"장판 남기는 선 대상자",tc:"放圈連線點名"}}}],timelineReplace:[{locale:"de",replaceSync:{"(?<! )Alexander(?! )":"Alexander","Alexander Prime":"Prim-Alexander","Judgment Crystal":"Urteilskristall","The General's Might":"Arrhidaios (?:der|die|das) Stark(?:e|er|es|en)","The General's Time":"Arrhidaios (?:der|die|das) Kolossal(?:e|er|es|en)","The General's Wing":"Arrhidaios (?:der|die|das) Überwältigend(?:e|er|es|en)"},replaceText:{"(?<! )Sacrament":"Sakrament","\\(Radiant\\?\\) Sacrament":"(Brennendes?) Sakrament","Almost Holy":"Semi-Sanctus","Arrhidaeus's Lanner":"Arrhidaios der Bote","Blazing Scourge":"Peitschendes Licht","Chastening Heat":"Brennende Verdammung",Chronofoil:"Zeitschwingen",Communion:"Kommunion",Confession:"Bekenntnis","Divine Judgment":"Göttliches Urteil","Divine Spear":"Heiliger Speer","Gravitational Anomaly":"Gravitationsanomalie","Half Gravity":"Semi-Gravitas","Holy Bleed":"Sanctus-Einschlag","Holy Scourge":"Peitschende Gloriole",Inception:"Raumzeit-Eingriff","Incinerating Heat":"Sengende Hitze","Judgment Crystal":"Urteilskristall","Mega Holy":"Super-Sanctus","Punishing Heat":"Brennendes Urteil","Radiant Sacrament":"Brennendes Sakrament",Smash:"Schmettern","Summon Alexander":"Alexanders Beschwörung","Temporal Stasis":"Zeitstillstand",Tetrashatter:"Kristallbruch","The General's Might":"Arrhidaios der Starke","The General's Time":"Arrhidaios der Kolossale","The General's Wing":"Arrhidaios der Überwältigende","Void Of Repentance":"Kammer der Buße","timegate(?!s)":"Zeittor","timegates active":"Zeittore Aktiv",timestop:"Zeitstopp"}},{locale:"fr",replaceSync:{"(?<! )Alexander(?! )":"Alexander","Alexander Prime":"Primo-Alexander","Judgment Crystal":"Cristal du jugement","The General's Might":"Pouvoir d'Arrhabée","The General's Time":"Temps d'Arrhabée","The General's Wing":"Aile d'Arrhabée"},replaceText:{"\\(W\\)":"(O)","(?<! )Sacrament":"Sacrement","--timestop--":"--arrêt du temps--","\\(Radiant\\?\\) Sacrament":"Sacrement (rayonnant ?)","Almost Holy(?!\\?)":"Quasi-Miracle","Almost Holy\\?":"Quasi-Miracle ?","Arrhidaeus's Lanner":"Messager d'Arrhabée","Blazing Scourge":"Lumière fustigeante","Chastening Heat":"Chaleur de l'ordalie",Chronofoil:"Ailes du temps",Communion:"Communion",Confession:"Confession","Divine Judgment":"Jugement divin","Divine Spear":"Épieu divin","Gravitational Anomaly":"Anomalie gravitationnelle","Half Gravity":"Demi-Pesanteur","Holy Bleed":"Impact miraculeux","Holy Scourge":"Lumière fustigeante",Inception:"Commencement","Incinerating Heat":"Chaleur purifiante","Judgment Crystal":"Cristal du jugement","Mega Holy":"Méga Miracle","Punishing Heat":"Chaleur punitive","Radiant Sacrament":"Sacrement rayonnant",Smash:"Fracassement","Summon Alexander":"Invocation d'Alexander","Temporal Stasis":"Stase temporelle",Tetrashatter:"Rupture","The General's Might":"Pouvoir d'Arrhabée","The General's Time":"Temps d'Arrhabée","The General's Wing":"Aile d'Arrhabée",timegate:"Porte temporelle","Void Of Repentance":"Vide du repentir"}},{locale:"ja",replaceSync:{"(?<! )Alexander(?! )":"アレキサンダー","Alexander Prime":"アレキサンダー・プライム","Judgment Crystal":"審判の結晶","The General's Might":"アリダイオス・マイト","The General's Time":"アリダイオス・タイム","The General's Wing":"アリダイオス・ウィング"},replaceText:{"--timestop--":"--時間停止--","(?<! )Sacrament":"十字の秘蹟","Almost Holy":"プチホーリー","Arrhidaeus's Lanner":"アリダイオス・ランナー","Blazing Scourge":"白光の鞭","Chastening Heat":"神罰の熱線",Chronofoil:"時の翼",Communion:"コミュニオン",Confession:"強制告解","Divine Judgment":"聖なる審判","Divine Spear":"聖なる炎","Gravitational Anomaly":"重力異常","Half Gravity":"プチグラビデ","Holy Bleed":"ホーリーバースト","Holy Scourge":"聖光の鞭",Inception:"時空潜行","Incinerating Heat":"浄化の熱線","Judgment Crystal":"審判の結晶","Mega Holy":"メガホーリー","Punishing Heat":"懲罰の熱線","Radiant Sacrament":"拝火の秘蹟","\\(Radiant\\?\\) Sacrament":"十字/拝火の秘蹟",Smash:"スマッシュ","Summon Alexander":"アレキサンダー召喚","Temporal Stasis":"時間停止",Tetrashatter:"結晶破裂","The General's Might":"アリダイオス・マイト","The General's Time":"アリダイオス・タイム","The General's Wing":"アリダイオス・ウィング","timegate(?!s)":"タイムゲート","timegates active":"タイムゲート起動","Void Of Repentance":"懺悔の間"}},{locale:"cn",replaceSync:{"(?<! )Alexander(?! )":"亚历山大","Alexander Prime":"至尊亚历山大","Judgment Crystal":"审判结晶","The General's Might":"阿里达乌斯之力","The General's Time":"阿里达乌斯之时","The General's Wing":"阿里达乌斯之翼"},replaceText:{"(?<!Radiant )Sacrament":"十字圣礼","Almost Holy":"小神圣","Arrhidaeus's Lanner":"阿里达乌斯之速","Blazing Scourge":"白光之鞭","Chastening Heat":"神罚射线",Chronofoil:"光阴之翼",Communion:"圣餐",Confession:"强制告解","Divine Judgment":"神圣审判","Divine Spear":"圣炎","Gravitational Anomaly":"重力异常","Half Gravity":"小重力","Holy Bleed":"神圣爆发","Holy Scourge":"圣光之鞭",Inception:"时空潜行","Incinerating Heat":"净化射线","Judgment Crystal":"审判结晶","Mega Holy":"百万神圣","Punishing Heat":"惩戒射线","Radiant Sacrament":"拜火圣礼",Smash:"碎击斩","Summon Alexander":"召唤亚历山大","Temporal Stasis":"时间停止",Tetrashatter:"结晶破碎","The General's Might":"阿里达乌斯之力","The General's Time":"阿里达乌斯之时","The General's Wing":"阿里达乌斯之翼","Void Of Repentance":"忏悔区","timegate(?!s)":"时空门","timegates active":"时空门激活",timestop:"时停"}},{locale:"tc",replaceSync:{"(?<! )Alexander(?! )":"亞歷山大","Alexander Prime":"至尊亞歷山大","Judgment Crystal":"審判結晶","The General's Might":"阿里達烏斯之力","The General's Time":"阿里達烏斯之時","The General's Wing":"阿里達烏斯之翼"},replaceText:{"(?<!Radiant )Sacrament":"十字聖禮","Almost Holy":"小神聖","Arrhidaeus's Lanner":"阿里達烏斯之速","Blazing Scourge":"白光之鞭","Chastening Heat":"神罰射線",Chronofoil:"光陰之翼",Communion:"聖餐",Confession:"強制告解","Divine Judgment":"神聖審判","Divine Spear":"神聖火焰","Gravitational Anomaly":"重力異常","Half Gravity":"小重力","Holy Bleed":"神聖爆發","Holy Scourge":"聖光之鞭",Inception:"時空潛行","Incinerating Heat":"淨化射線","Judgment Crystal":"審判結晶","Mega Holy":"百萬神聖","Punishing Heat":"懲戒射線","Radiant Sacrament":"拜火聖禮",Smash:"粉碎","Summon Alexander":"召喚亞歷山大","Temporal Stasis":"時間停止",Tetrashatter:"結晶破碎","The General's Might":"阿里達烏斯之力","The General's Time":"阿里達烏斯之時","The General's Wing":"阿里達烏斯之翼","Void Of Repentance":"懺悔區","timegate(?!s)":"時空門","timegates active":"時空門啟動",timestop:"時停"}},{locale:"ko",replaceSync:{"(?<! )Alexander(?! )":"알렉산더","Alexander Prime":"알렉산더 프라임","Judgment Crystal":"심판의 결정체","The General's Might":"아리다이오스의 권력","The General's Time":"아리다이오스의 시간","The General's Wing":"아리다이오스의 날개"},replaceText:{"\\(Radiant\\?\\) Sacrament":"원형/십자 성례","(?<! )Sacrament":"십자 성례","Almost Holy":"프티 홀리","Arrhidaeus's Lanner":"아리다이오스의 전령","Blazing Scourge":"백광의 채찍","Chastening Heat":"신벌의 열선",Chronofoil:"시간의 날개",Communion:"성체 배령",Confession:"강제 고해","Divine Judgment":"신성한 심판","Divine Spear":"신성한 불꽃","Gravitational Anomaly":"중력 이상","Half Gravity":"프티 그라비데","Holy Bleed":"성스러운 폭발","Holy Scourge":"성광의 채찍",Inception:"시공 잠행","Incinerating Heat":"정화의 열선","Judgment Crystal":"심판의 결정체","Mega Holy":"메가 홀리","Punishing Heat":"징벌의 열선","Radiant Sacrament":"원형 성례",Smash:"박살","Summon Alexander":"알렉산더 소환","Temporal Stasis":"시간 정지",Tetrashatter:"결정체 파열","The General's Might":"아리다이오스의 권력","The General's Time":"아리다이오스의 시간","The General's Wing":"아리다이오스의 날개","Void Of Repentance":"참회의 방","timegate(?!s)":"시간 차원문","timegates active":"시간 차원문 활성화",timestop:"시간 정지"}}]},a12s_default=triggerSet;__add("03-hw/raid/a12s.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
7.0 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" } window 7,10
14.1 "Punishing Heat" Ability { id: "19E9", source: "Alexander Prime" }
17.3 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
23.4 "Blazing Scourge" Ability { id: "19EF", source: "Alexander Prime" } duration 6.3
30.5 "Incinerating Heat" Ability { id: "19EA", source: "Alexander Prime" }
35.7 "Mega Holy" Ability { id: "19EE", source: "Alexander Prime" }
40.8 "Mega Holy" Ability { id: "19EE", source: "Alexander Prime" }
45.9 "--sync--" Ability { id: "19F1", source: "Alexander Prime" }
51.9 "Gravitational Anomaly" Ability { id: "19F2", source: "Alexander Prime" }
54.0 "(Radiant?) Sacrament" Ability { id: "19E[BD]", source: "Alexander Prime" }
58.1 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
65.2 "Punishing Heat" Ability { id: "19E9", source: "Alexander Prime" }
67.2 "--untargetable--" NameToggle { name: "Alexander Prime", toggle: "00" } window 70,5
70.4 "--targetable--"
70.4 "Arrhidaeus's Lanner x8"
105.5 "The General's Wing x4"
113.7 "--sync--" StartsUsing { id: "19F7", source: "The General's Wing" } window 114,3
116.7 "Almost Holy" Ability { id: "19F7", source: "The General's Wing" }
124.9 "Almost Holy" Ability { id: "19F7", source: "The General's Wing" }
133.2 "Almost Holy" Ability { id: "19F7", source: "The General's Wing" }
139.2 "The General's Might (W)" AddedCombatant { name: "The General's Might" } window 150,5
139.2 "The General's Time (E)"
141.6 "Almost Holy?" Ability { id: "19F7", source: "The General's Wing" }
150.4 "Smash" Ability { id: "19F3", source: "The General's Might" } window 151,3
154.4 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
158.7 "Smash" Ability { id: "19F3", source: "The General's Might" }
163.7 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
167.0 "Smash" Ability { id: "19F3", source: "The General's Might" }
172.9 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
175.3 "Smash" Ability { id: "19F3", source: "The General's Might" }
182.2 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
183.6 "Smash" Ability { id: "19F3", source: "The General's Might" }
191.5 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
191.9 "Smash" Ability { id: "19F3", source: "The General's Might" }
200.2 "Smash" Ability { id: "19F3", source: "The General's Might" }
200.8 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
208.5 "Smash" Ability { id: "19F3", source: "The General's Might" }
210.1 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
216.8 "Smash" Ability { id: "19F3", source: "The General's Might" }
219.4 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
225.1 "Smash" Ability { id: "19F3", source: "The General's Might" }
228.8 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
233.4 "Smash" Ability { id: "19F3", source: "The General's Might" }
238.1 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
241.7 "Smash" Ability { id: "19F3", source: "The General's Might" }
247.4 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
250.0 "Smash" Ability { id: "19F3", source: "The General's Might" }
256.7 "Half Gravity" Ability { id: "19F5", source: "The General's Time" }
258.3 "Smash" Ability { id: "19F3", source: "The General's Might" }
265.5 "--sync--" Ability { id: "1A18", source: "Alexander" } window 300,300
275.2 "Divine Judgment" Ability { id: "19F9", source: "Alexander" }
286.0 "--targetable--"
289.0 "Chronofoil" Ability { id: "19FA", source: "Alexander Prime" }
308.1 "Temporal Stasis" Ability { id: "19FB", source: "Alexander Prime" } window 350,10
309.1 "--timestop--" duration 9
316.2 "--sync--" Ability { id: "19F1", source: "Alexander Prime" }
322.2 "Gravitational Anomaly" Ability { id: "19F2", source: "Alexander Prime" }
324.3 "(Radiant?) Sacrament" Ability { id: "19E[BD]", source: "Alexander Prime" }
329.4 "Mega Holy" Ability { id: "19EE", source: "Alexander Prime" }
335.6 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
342.7 "Punishing Heat" Ability { id: "19E9", source: "Alexander Prime" }
345.9 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
361.1 "Temporal Stasis" Ability { id: "19FB", source: "Alexander Prime" } window 30,30
362.1 "--timestop--" duration 9
369.2 "--sync--" Ability { id: "19F1", source: "Alexander Prime" }
375.2 "Gravitational Anomaly" Ability { id: "19F2", source: "Alexander Prime" }
377.3 "(Radiant?) Sacrament" Ability { id: "19E[BD]", source: "Alexander Prime" }
382.4 "Mega Holy" Ability { id: "19EE", source: "Alexander Prime" }
388.5 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
395.6 "Punishing Heat" Ability { id: "19E9", source: "Alexander Prime" }
398.8 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
409.1 "Timegate" Ability { id: "1A03", source: "Alexander Prime" } window 450,30
415.1 "--timegates active--"
430.2 "Judgment Crystal 1" Ability { id: "1A04", source: "Alexander Prime" }
443.8 "Judgment Crystal 2" Ability { id: "1A04", source: "Alexander Prime" }
451.9 "(Radiant?) Sacrament" Ability { id: "19E[BD]", source: "Alexander Prime" }
464.6 "Judgment Crystal 3" Ability { id: "1A04", source: "Alexander Prime" }
470.7 "Punishing Heat" Ability { id: "19E9", source: "Alexander Prime" }
484.3 "Judgment Crystal 4" Ability { id: "1A04", source: "Alexander Prime" }
501.4 "--untargetable--"
501.4 "Inception" Ability { id: "1A08", source: "Alexander Prime" } window 540,30
507.6 "Tetrashatter" Ability { id: "1A06", source: "Judgment Crystal" }
508.7 "--targetable--"
508.7 "Sacrament" Ability { id: "1A09", source: "Alexander Prime" }
516.8 "Radiant Sacrament" Ability { id: "19ED", source: "Alexander Prime" }
527.9 "Punishing Heat" Ability { id: "19E9", source: "Alexander Prime" }
532.1 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
539.2 "--sync--" Ability { id: "19F1", source: "Alexander Prime" }
545.2 "Gravitational Anomaly" Ability { id: "19F2", source: "Alexander Prime" }
546.4 "Incinerating Heat" Ability { id: "19EA", source: "Alexander Prime" }
557.6 "--untargetable--"
557.6 "Inception" Ability { id: "1A08", source: "Alexander Prime" } window 30,30
563.7 "Tetrashatter" Ability { id: "1A06", source: "Judgment Crystal" }
564.9 "--targetable--"
564.9 "Sacrament" Ability { id: "1A09", source: "Alexander Prime" }
573.0 "Radiant Sacrament" Ability { id: "19ED", source: "Alexander Prime" }
584.1 "Punishing Heat" Ability { id: "19E9", source: "Alexander Prime" }
588.3 "Divine Spear" Ability { id: "19E8", source: "Alexander Prime" }
595.4 "--sync--" Ability { id: "19F1", source: "Alexander Prime" }
601.4 "Gravitational Anomaly" Ability { id: "19F2", source: "Alexander Prime" }
602.6 "Incinerating Heat" Ability { id: "19EA", source: "Alexander Prime" }
611.8 "Summon Alexander" Ability { id: "1A0A", source: "Alexander Prime" } window 650,10
620.9 "Void Of Repentance" Ability { id: "1A0E", source: "Alexander Prime" }
632.0 "Confession 1" Ability { id: "1A12", source: "Alexander Prime" } window 2,2
636.0 "Confession 2" Ability { id: "1A12", source: "Alexander Prime" } window 2,2
640.0 "Confession 3" Ability { id: "1A12", source: "Alexander Prime" } window 2,2
643.1 "Incinerating Heat" Ability { id: "19EA", source: "Alexander Prime" } window 30,30
648.9 "Holy Bleed" Ability { id: "1A13", source: "Alexander" }
659.3 "Holy Scourge x4" Ability { id: "1A0B", source: "Alexander Prime" } duration 5.9
667.5 "Chastening Heat" Ability { id: "1A0D", source: "Alexander Prime" }
673.7 "Void Of Repentance" Ability { id: "1A0E", source: "Alexander Prime" }
679.4 "Communion x6" Ability { id: "1A15", source: "Alexander" } duration 13 window 2,2
684.8 "Confession 1" Ability { id: "1A12", source: "Alexander Prime" } window 2,2
686.0 "Sacrament" Ability { id: "19EB", source: "Alexander Prime" }
688.8 "Confession 2" Ability { id: "1A12", source: "Alexander Prime" } window 2,2
692.8 "Confession 3" Ability { id: "1A12", source: "Alexander Prime" } window 2,2
695.9 "Incinerating Heat" Ability { id: "19EA", source: "Alexander Prime" } window 30,30
701.7 "Holy Bleed" Ability { id: "1A13", source: "Alexander" }
712.1 "Holy Scourge x4" Ability { id: "1A0B", source: "Alexander Prime" } duration 5.9
720.3 "Chastening Heat" Ability { id: "1A0D", source: "Alexander Prime" }
726.5 "Void Of Repentance" Ability { id: "1A0E", source: "Alexander Prime" } window 40,40 jump 673.7
732.2 "Communion x6"
737.6 "Confession 1"
738.8 "Sacrament"
741.6 "Confession 2"
745.6 "Confession 3"
748.7 "Incinerating Heat"
754.5 "Holy Bleed"
764.9 "Holy Scourge x4"
773.1 "Chastening Heat"`);__add("03-hw/raid/a12s.ts",a12s_default);})();
