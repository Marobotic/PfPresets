(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"AlexanderTheSoulOfTheCreator",zoneId:zone_id_default.AlexanderTheSoulOfTheCreator,timelineFile:"a12n.txt",timelineTriggers:[{id:"A12N Tank Limit Break",regex:/Divine Judgment/,beforeSeconds:5,suppressSeconds:9999,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Limit break now!",de:"Limit break jetzt!",fr:"Transcendance maintenant !",ja:"タンクLBを！",cn:"坦克LB！",ko:"지금 탱리밋 사용!",tc:"坦克LB！"}}},{id:"A12N Divine Spear",regex:/Divine Spear/,beforeSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"A12N Punishing Heat",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"1AE4"},response:Responses.tankBuster()},{id:"A12N Blazing Scourge",type:"HeadMarker",netRegex:{id:"001E"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"A12N Mega Holy",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"1AE7",capture:!1},response:Responses.aoe()},{id:"A12N Aggravated Assault",type:"HeadMarker",netRegex:{id:"0010"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),run:data=>data.assault=!0,outputStrings:{text:{en:"Spread (Don't Stack!)",de:"Verteilen (Ohne stacken)",fr:"Dispersez-vous (Pas de package !)",ja:"散開（重ならないように）",cn:"分散（不去分摊！）",ko:"산개（모이지마세요!）",tc:"分散（不去分攤！）"}}},{id:"A12N Heat And Solidarity",type:"HeadMarker",netRegex:{id:"003E"},delaySeconds:.5,alertText:(data,matches,output)=>{if(!data.assault)return data.me===matches.target?output.stackOnYou():output.stackOn({player:data.party.member(matches.target)})},run:data=>delete data.assault,outputStrings:{stackOnYou:outputs_default.stackOnYou,stackOn:outputs_default.stackOnPlayer}},{id:"A12N Laser Sacrament",type:"StartsUsing",netRegex:{source:"Alexander Prime",id:"1AE5",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Lasers",de:"Laser",fr:"Lasers",ja:"レーザー",cn:"十字圣礼",ko:"십자 성례",tc:"十字聖禮"}}},{id:"A12N Communion Tether",type:"Tether",netRegex:{source:"Alexander",id:"0036"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Puddle Tether on YOU",de:"Flächen-Verbindung auf dir",fr:"Lien Zone au sol sur VOUS",ja:"自分に線",cn:"放圈连线点名",ko:"장판 남기는 선 대상자",tc:"放圈連線點名"}}}],timelineReplace:[{locale:"de",replaceSync:{"(?<! )Alexander(?! )":"Alexander","Alexander Prime":"Prim-Alexander","Judgment Crystal":"Urteilskristall","The General's Might":"Arrhidaios (?:der|die|das) Stark(?:e|er|es|en)","The General's Time":"Arrhidaios (?:der|die|das) Kolossal(?:e|er|es|en)","The General's Wing":"Arrhidaios (?:der|die|das) Überwältigend(?:e|er|es|en)"},replaceText:{"(?<!Radiant )Sacrament":"Sakrament","Almost Holy":"Semi-Sanctus","Arrhidaeus's Lanner":"Arrhidaios der Bote","Blazing Scourge":"Peitschendes Licht","Chastening Heat":"Brennende Verdammung",Chronofoil:"Zeitschwingen",Communion:"Kommunion",Confession:"Bekenntnis","Divine Judgment":"Göttliches Urteil","Divine Spear":"Heiliger Speer","Gravitational Anomaly":"Gravitationsanomalie","Half Gravity":"Semi-Gravitas","Holy Bleed":"Sanctus-Einschlag","Holy Scourge":"Peitschende Gloriole",Inception:"Raumzeit-Eingriff","Incinerating Heat":"Sengende Hitze","Judgment Crystal":"Urteilskristall","Mega Holy":"Super-Sanctus","Plaint Of Solidarity":"Kollektivurteil","Punishing Heat":"Brennendes Urteil","Radiant Sacrament":"Brennendes Sakrament",Smash:"Schmettern","Summon Alexander":"Alexanders Beschwörung","Temporal Stasis":"Zeitstillstand",Tetrashatter:"Kristallbruch","The General's Might":"Arrhidaios der Starke","The General's Time":"Arrhidaios der Kolossale","The General's Wing":"Arrhidaios der Überwältigende","Void Of Repentance":"Kammer der Buße","timegate(?!s)":"Zeittor","timegates active":"Zeittore Aktiv",timestop:"Zeitstopp"}},{locale:"fr",replaceSync:{"(?<! )Alexander(?! )":"Alexander","Alexander Prime":"Primo-Alexander","Judgment Crystal":"Cristal du jugement","The General's Might":"Pouvoir d'Arrhabée","The General's Time":"Temps d'Arrhabée","The General's Wing":"Aile d'Arrhabée"},replaceText:{"(?<! )Sacrament":"Sacrement","--timestop--":"--arrêt du temps--","\\(Radiant\\?\\) Sacrament":"Sacrement (rayonnant ?)","Almost Holy(?!\\?)":"Quasi-Miracle","Almost Holy\\?":"Quasi-Miracle ?","Arrhidaeus's Lanner":"Messager d'Arrhabée","Blazing Scourge":"Lumière fustigeante","Chastening Heat":"Chaleur de l'ordalie",Chronofoil:"Ailes du temps",Communion:"Communion",Confession:"Confession","Divine Judgment":"Jugement divin","Divine Spear":"Épieu divin","Gravitational Anomaly":"Anomalie gravitationnelle","Half Gravity":"Demi-Pesanteur","Holy Bleed":"Impact miraculeux","Holy Scourge":"Lumière fustigeante",Inception:"Commencement","Incinerating Heat":"Chaleur purifiante","Judgment Crystal":"Cristal du jugement","Mega Holy":"Méga Miracle","Plaint Of Solidarity":"Ordalie de la solidarité","Punishing Heat":"Chaleur punitive","Radiant Sacrament":"Sacrement rayonnant",Smash:"Fracassement","Summon Alexander":"Invocation d'Alexander","Temporal Stasis":"Stase temporelle",Tetrashatter:"Rupture","The General's Might":"Pouvoir d'Arrhabée","The General's Time":"Temps d'Arrhabée","The General's Wing":"Aile d'Arrhabée","timegate(?!s)":"Porte temporelle","timegates active":"Porte temporelle active","Void Of Repentance":"Vide du repentir"}},{locale:"ja",replaceSync:{"(?<! )Alexander(?! )":"アレキサンダー","Alexander Prime":"アレキサンダー・プライム","Judgment Crystal":"審判の結晶","The General's Might":"アリダイオス・マイト","The General's Time":"アリダイオス・タイム","The General's Wing":"アリダイオス・ウィング"},replaceText:{"--timestop--":"--時間停止--","(?<! )Sacrament":"十字の秘蹟","\\(Radiant\\?\\) Sacrament":"十字の秘蹟/拝火の秘蹟","Almost Holy":"プチホーリー","Arrhidaeus's Lanner":"アリダイオス・ランナー","Blazing Scourge":"白光の鞭","Chastening Heat":"神罰の熱線",Chronofoil:"時の翼",Communion:"コミュニオン",Confession:"強制告解","Divine Judgment":"聖なる審判","Divine Spear":"聖なる炎","Gravitational Anomaly":"重力異常","Half Gravity":"プチグラビデ","Holy Bleed":"ホーリーバースト","Holy Scourge":"聖光の鞭",Inception:"時空潜行","Incinerating Heat":"浄化の熱線","Judgment Crystal":"審判の結晶","Mega Holy":"メガホーリー","Plaint Of Solidarity":"連帯の神判","Punishing Heat":"懲罰の熱線","Radiant Sacrament":"拝火の秘蹟",Smash:"スマッシュ","Summon Alexander":"アレキサンダー召喚","Temporal Stasis":"時間停止",Tetrashatter:"結晶破裂","The General's Might":"アリダイオス・マイト","The General's Time":"アリダイオス・タイム","The General's Wing":"アリダイオス・ウィング","timegate(?!s)":"タイムゲート","timegates active":"タイムゲート起動","Void Of Repentance":"懺悔の間"}},{locale:"cn",replaceSync:{"(?<! )Alexander(?! )":"亚历山大","Alexander Prime":"至尊亚历山大","Judgment Crystal":"审判结晶","The General's Might":"阿里达乌斯之力","The General's Time":"阿里达乌斯之时","The General's Wing":"阿里达乌斯之翼"},replaceText:{"(?<!Radiant )Sacrament":"十字圣礼","Almost Holy":"小神圣","Arrhidaeus's Lanner":"阿里达乌斯之速","Blazing Scourge":"白光之鞭","Chastening Heat":"神罚射线",Chronofoil:"光阴之翼",Communion:"圣餐",Confession:"强制告解","Divine Judgment":"神圣审判","Divine Spear":"圣炎","Gravitational Anomaly":"重力异常","Half Gravity":"小重力","Holy Bleed":"神圣爆发","Holy Scourge":"圣光之鞭",Inception:"时空潜行","Incinerating Heat":"净化射线","Judgment Crystal":"审判结晶","Mega Holy":"百万神圣","Plaint Of Solidarity":"连带神判","Punishing Heat":"惩戒射线","Radiant Sacrament":"拜火圣礼",Smash:"碎击斩","Summon Alexander":"召唤亚历山大","Temporal Stasis":"时间停止",Tetrashatter:"结晶破碎","The General's Might":"阿里达乌斯之力","The General's Time":"阿里达乌斯之时","The General's Wing":"阿里达乌斯之翼","Void Of Repentance":"忏悔区","timegate(?!s)":"时空门","timegates active":"时空门激活",timestop:"时停"}},{locale:"tc",replaceSync:{"(?<! )Alexander(?! )":"亞歷山大","Alexander Prime":"至尊亞歷山大","Judgment Crystal":"審判結晶","The General's Might":"阿里達烏斯之力","The General's Time":"阿里達烏斯之時","The General's Wing":"阿里達烏斯之翼"},replaceText:{"(?<!Radiant )Sacrament":"十字聖禮","Almost Holy":"小神聖","Arrhidaeus's Lanner":"阿里達烏斯之速","Blazing Scourge":"白光之鞭","Chastening Heat":"神罰射線",Chronofoil:"光陰之翼",Communion:"聖餐",Confession:"強制告解","Divine Judgment":"神聖審判","Divine Spear":"神聖火焰","Gravitational Anomaly":"重力異常","Half Gravity":"小重力","Holy Bleed":"神聖爆發","Holy Scourge":"聖光之鞭",Inception:"時空潛行","Incinerating Heat":"淨化射線","Judgment Crystal":"審判結晶","Mega Holy":"百萬神聖","Plaint Of Solidarity":"連帶神判","Punishing Heat":"懲戒射線","Radiant Sacrament":"拜火聖禮",Smash:"碎擊斬","Summon Alexander":"召喚亞歷山大","Temporal Stasis":"時間停止",Tetrashatter:"結晶破碎","The General's Might":"阿里達烏斯之力","The General's Time":"阿里達烏斯之時","The General's Wing":"阿里達烏斯之翼","Void Of Repentance":"懺悔區","timegate(?!s)":"時空門","timegates active":"時空門啟動",timestop:"時停"}},{locale:"ko",replaceSync:{"(?<! )Alexander(?! )":"알렉산더","Alexander Prime":"알렉산더 프라임","Judgment Crystal":"심판의 결정체","The General's Might":"아리다이오스의 권력","The General's Time":"아리다이오스의 시간","The General's Wing":"아리다이오스의 날개"},replaceText:{"(?<!Radiant )Sacrament":"십자 성례","Almost Holy":"프티 홀리","Arrhidaeus's Lanner":"아리다이오스의 전령","Blazing Scourge":"백광의 채찍","Chastening Heat":"신벌의 열선",Chronofoil:"시간의 날개",Communion:"성체 배령",Confession:"강제 고해","Divine Judgment":"신성한 심판","Divine Spear":"신성한 불꽃","Gravitational Anomaly":"중력 이상","Half Gravity":"프티 그라비데","Holy Bleed":"성스러운 폭발","Holy Scourge":"성광의 채찍",Inception:"시공 잠행","Incinerating Heat":"정화의 열선","Judgment Crystal":"심판의 결정체","Mega Holy":"메가 홀리","Plaint Of Solidarity":"연대의 심판","Punishing Heat":"징벌의 열선","Radiant Sacrament":"원형 성례",Smash:"박살","Summon Alexander":"알렉산더 소환","Temporal Stasis":"시간 정지",Tetrashatter:"결정체 파열","The General's Might":"아리다이오스의 권력","The General's Time":"아리다이오스의 시간","The General's Wing":"아리다이오스의 날개","Void Of Repentance":"참회의 방","timegate(?!s)":"시간 차원문","timegates active":"시간 차원문 활성화",timestop:"시간 정지"}}]},a12n_default=triggerSet;__add("03-hw/raid/a12n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
6.4 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" } window 6.4,5
14.5 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" }
22.6 "Punishing Heat" Ability { id: "1AE4", source: "Alexander Prime" }
31.8 "Sacrament" Ability { id: "1AE5", source: "Alexander Prime" } window 30,30
36.0 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
44.1 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" }
51.2 "--sync--" Ability { id: "1AE8", source: "Alexander Prime" }
53.3 "Blazing Scourge" Ability { id: "1AE9", source: "Alexander Prime" }
56.4 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
61.4 "--untargetable--" NameToggle { name: "Alexander Prime", toggle: "00" } window 61.4,5
161.9 "--sync--" Ability { id: "1A18", source: "Alexander" } window 161.9,5
171.6 "Divine Judgment" Ability { id: "1AEF", source: "Alexander" }
182.4 "--targetable--"
185.4 "Chronofoil" Ability { id: "19FA", source: "Alexander Prime" } window 185.4,5
199.6 "Temporal Stasis" Ability { id: "1AF0", source: "Alexander Prime" }
203.7 "--untargetable--"
203.7 "Plaint Of Solidarity" Ability { id: "1AF2", source: "Alexander Prime" }
206.9 "--targetable--"
212.0 "Sacrament" Ability { id: "1AE5", source: "Alexander Prime" }
217.2 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
223.3 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" }
229.6 "Punishing Heat" Ability { id: "1AE4", source: "Alexander Prime" }
234.8 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
244.9 "Temporal Stasis" Ability { id: "1AF0", source: "Alexander Prime" } window 30,30
249.0 "--untargetable--"
249.0 "Plaint Of Solidarity" Ability { id: "1AF2", source: "Alexander Prime" }
252.2 "--targetable--"
257.3 "Sacrament" Ability { id: "1AE5", source: "Alexander Prime" }
266.5 "--sync--" Ability { id: "1AE8", source: "Alexander Prime" }
268.7 "Blazing Scourge" Ability { id: "1AE9", source: "Alexander Prime" }
274.6 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" }
278.8 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
282.8 "--untargetable--"
286.1 "--targetable--"
290.1 "Timegate" Ability { id: "1A03", source: "Alexander Prime" } window 290,5
309.7 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
318.8 "Punishing Heat" Ability { id: "1AE4", source: "Alexander Prime" }
325.9 "--sync--" Ability { id: "1AE8", source: "Alexander Prime" }
328.0 "Blazing Scourge" Ability { id: "1AE9", source: "Alexander Prime" } window 30,5
332.9 "Sacrament" Ability { id: "1AE5", source: "Alexander Prime" }
342.1 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" } window 50,5
346.2 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
354.3 "Punishing Heat" Ability { id: "1AE4", source: "Alexander Prime" }
369.5 "--sync--" Ability { id: "1AEA", source: "Alexander Prime" }
374.6 "--sync--" Ability { id: "1AE8", source: "Alexander Prime" }
375.5 "Gravitational Anomaly" Ability { id: "1AEB", source: "Alexander Prime" } window 100,10
376.8 "Blazing Scourge" Ability { id: "1AE9", source: "Alexander Prime" }
378.8 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
386.9 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" }
395.0 "Punishing Heat" Ability { id: "1AE4", source: "Alexander Prime" }
399.2 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
408.3 "Temporal Stasis" Ability { id: "1AF0", source: "Alexander Prime" }
412.4 "Plaint Of Solidarity" Ability { id: "1AF2", source: "Alexander Prime" }
415.4 "--sync--" Ability { id: "1AEA", source: "Alexander Prime" }
421.4 "Gravitational Anomaly" Ability { id: "1AEB", source: "Alexander Prime" }
422.6 "Sacrament" Ability { id: "1AE5", source: "Alexander Prime" }
429.8 "Incinerating Heat" Ability { id: "1AF3", source: "Alexander Prime" }
436.0 "Summon Alexander" Ability { id: "1A0A", source: "Alexander Prime" } window 412.8,5
446.2 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
454.3 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" }
461.2 "Communion x4" # Ability { id: "1AFC", source: "Alexander" }
470.6 "Temporal Stasis" Ability { id: "1AF0", source: "Alexander Prime" } window 30,30
474.7 "--untargetable--"
474.7 "Plaint Of Solidarity" Ability { id: "1AF2", source: "Alexander Prime" }
477.9 "--targetable--"
481.4 "Communion x4" # Ability { id: "1AFC", source: "Alexander" }
483.0 "Sacrament" Ability { id: "1AE5", source: "Alexander Prime" }
499.2 "Punishing Heat" Ability { id: "1AE4", source: "Alexander Prime" } window 30,30
503.4 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" }
511.5 "Mega Holy" Ability { id: "1AE7", source: "Alexander Prime" }
521.7 "Divine Spear" Ability { id: "1AE3", source: "Alexander Prime" } jump 446.2
529.8 "Mega Holy"
536.7 "Communion x4"
546.1 "Temporal Stasis"
550.2 "--untargetable--"
550.2 "Plaint Of Solidarity"
553.4 "--targetable--"`);__add("03-hw/raid/a12n.ts",a12n_default);})();
