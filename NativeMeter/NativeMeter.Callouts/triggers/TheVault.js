(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheVault",zoneId:zone_id_default.TheVault,timelineFile:"the_vault.txt",timelineTriggers:[{id:"The Vault Heavenly Slash",regex:/Heavenly Slash/,beforeSeconds:3.5,response:Responses.tankCleave()},{id:"The Vault Shining Blade",regex:/Shining Blade/,beforeSeconds:3,suppressSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid dashes",de:"Sprint ausweichen",fr:"Évitez les charges",ja:"ブレードを避ける",cn:"躲开冲锋",ko:"돌진 피하기",tc:"躲開衝鋒"}}},{id:"The Vault Heavy Swing",regex:/Heavy Swing/,beforeSeconds:4,response:Responses.tankCleave()},{id:"The Vault Altar Candle",regex:/Altar Candle/,beforeSeconds:5,response:Responses.tankBuster()}],triggers:[{id:"The Vault Holiest of Holy",type:"StartsUsing",netRegex:{id:"101E",source:"Ser Adelphel",capture:!1},response:Responses.aoe()},{id:"The Vault Holy Shield Bash",type:"StartsUsing",netRegex:{id:"101F",source:"Ser Adelphel"},condition:data=>data.role==="healer",alertText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Heal + shield ${player}",de:"Heilung + Schild ${player}",fr:"Soin + bouclier ${player}",ja:"すぐに${player}をヒールする",cn:"马上治疗${player}",ko:"${player} 강타 대상자",tc:"馬上治療 ${player}"}}},{id:"The Vault Execution",type:"HeadMarker",netRegex:{id:"0020"},response:Responses.awayFrom()},{id:"The Vault Black Nebula",type:"StartsUsing",netRegex:{id:"1042",source:"Face Of The Hero"},condition:data=>data.CanStun(),response:Responses.stun()},{id:"The Vault Faith Unmoving",type:"StartsUsing",netRegex:{id:"1027",source:"Ser Grinnaux",capture:!1},response:Responses.knockback()},{id:"The Vault Dimensional Torsion",type:"Tether",netRegex:{id:"0001",source:"Aetherial Tear"},condition:conditions_default.targetIsYou(),suppressSeconds:5,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from rifts",de:"Weg von de Ätherspalten",fr:"Éloignez-vous des déchirures",ja:"裂け目から離れる",cn:"远离黑圈",ko:"균열에서 멀리 떨어지기",tc:"遠離黑圈"}}},{id:"The Vault Altar Pyre",type:"StartsUsing",netRegex:{id:"1035",source:"Ser Charibert",capture:!1},response:Responses.aoe()},{id:"The Vault Holy Chains",type:"HeadMarker",netRegex:{id:"0061"},condition:conditions_default.targetIsYou(),response:Responses.breakChains()},{id:"The Vault Knights Activation",type:"HeadMarker",netRegex:{id:"0061",capture:!1},condition:data=>!data.knightsActive,run:data=>data.knightsActive=!0},{id:"The Vault Knights March",type:"AddedCombatant",netRegex:{name:["Dawn Knight","Dusk Knight"],capture:!1},condition:data=>data.knightsActive,suppressSeconds:4,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Evade marching knights",de:"Marschierenden Rittern ausweichen",fr:"Esquivez les chevaliers",ja:"ナイトを避ける",cn:"躲开人马",ko:"자동기사 피하기",tc:"躲開人馬"}}}],timelineReplace:[{locale:"de",replaceSync:{"Aetherial Tear":"Ätherspalt","Dawn Knight":"Dämmerross","Dusk Knight":"Morgenross","Face Of The Hero":"Gesicht des Helden","Ser Adelphel Brightblade":"Adelphel","Ser Adelphel(?! )":"Adelphel","Ser Charibert":"Charibert","Ser Grinnaux the Bull":"Grinnaux","Ser Grinnaux(?! )":"Grinnaux","The Chancel":"Bekenntnis des Glaubens","The Quire":"Chorempore","The chapter house":"Himmelsgewölbe"},replaceText:{Advent:"Wiederkunft","Altar Candle":"Altarkerze","Altar Pyre":"Scheiterhaufen","Black Knight's Tour":"Schwarzer Rösselsprung",Bloodstain:"Befleckung","Dimensional Collapse":"Dimensionskollaps","Dimensional Rip":"Dimensionsriss",Execution:"Exekution","Faith Unmoving":"Fester Glaube","Fast Blade":"Vortexschnitt","Heavenly Slash":"Himmelsschlag",Heavensflame:"Himmlische Flamme","Heavy Swing":"Schwerer Schwinger","Holiest Of Holy":"Quell der Heiligkeit","Holy Chain":"Heilige Kette","Holy Shield Bash":"Heiliger Schildschlag","Hyperdimensional Slash":"Hyperdimensionsschlag","Knights Appear":"Rosse erscheinen",Overpower:"Kahlrodung","Retreat(?!ing)":"Rückzug",Retreating:"zurückziehen",Rive:"Spalten","Sacred Flame":"Heilige Flamme","Shining Blade":"Glänzende Klinge","Solid Ascension":"Gipfelstürmer","White Knight's Tour":"Weißer Rösselsprung"}},{locale:"fr",replaceSync:{"Aetherial Tear":"Déchirure dimensionnelle","Dawn Knight":"Cavalier de l'aube","Dusk Knight":"Cavalier du crépuscule","Face Of The Hero":"Visage du héros","Ser Adelphel Brightblade":"Sire Adelphel","Ser Adelphel(?! )":"Sire Adelphel","Ser Charibert":"Sire Charibert","Ser Grinnaux the Bull":"Sire Grinnaux","Ser Grinnaux(?! )":"Sire Grinnaux","The Chancel":"salle de prière du sanctuaire de l'Azur","The Quire":"chœur","The chapter house":"kiosque du patio"},replaceText:{Advent:"Avènement","Altar Candle":"Cierge funéraire","Altar Pyre":"Bûcher funéraire","Black Knight's Tour":"Tour de cavalier noir",Bloodstain:"Tache de sang","Dimensional Collapse":"Effondrement dimensionnel","Dimensional Rip":"Déchirure dimensionnelle",Execution:"Exécution","Faith Unmoving":"Foi immuable","Fast Blade":"Lame rapide","Heavenly Slash":"Lacération céleste",Heavensflame:"Flamme céleste","Heavy Swing":"Swing céleste","Holiest Of Holy":"Saint des saints","Holy Chain":"Chaîne sacrée","Holy Shield Bash":"Coup de bouclier saint","Hyperdimensional Slash":"Lacération hyperdimensionnelle","Knights Appear":"Apparition des chevaliers",Overpower:"Domination","Retreat(?!ing)":"Retraite",Retreating:"Préparation de la retraite",Rive:"Coupure","Sacred Flame Enrage?":"Flamme sacrée Enrage ?","Shining Blade":"Lame brillante","Solid Ascension":"Ascension solide","White Knight's Tour":"Tour de cavalier blanc"}},{locale:"ja",replaceSync:{"Aetherial Tear":"次元の裂け目","Dawn Knight":"ドーン・オートナイト","Dusk Knight":"ダスク・オートナイト","Face Of The Hero":"フェイス・オブ・ヒーロー","Ser Adelphel Brightblade":"美剣のアデルフェル","Ser Adelphel(?! )":"聖騎士アデルフェル","Ser Charibert":"聖騎士シャリベル","Ser Grinnaux the Bull":"戦狂のグリノー","Ser Grinnaux(?! )":"聖騎士グリノー","The Chancel":"氷天宮礼拝堂","The Quire":"聖歌隊席","The chapter house":"庭園の小ホール"},replaceText:{Advent:"降臨","Altar Candle":"アルターキャンドル","Altar Pyre":"アルターパイヤ","Black Knight's Tour":"ブラックナイトツアー",Bloodstain:"ブラッドステイン","Dimensional Collapse":"ディメンションクラッシュ","Dimensional Rip":"ディメンションリップ",Execution:"エクスキューション","Faith Unmoving":"フェイスアンムーブ","Fast Blade":"ファストブレード","Heavenly Slash":"ヘヴンリースラッシュ",Heavensflame:"へヴンフレイム","Heavy Swing":"ヘヴンリースイング","Holiest Of Holy":"ホリエストホーリー","Holy Chain":"ホーリーチェーン","Holy Shield Bash":"ホーリーシールドバッシュ","Hyperdimensional Slash":"ハイパーディメンション","Knights Appear":"ナイト出現",Overpower:"オーバーパワー","Retreat(?!ing)":"撤退",Retreating:"撤退中",Rive:"ライブ","Sacred Flame":"聖火燃焼","Shining Blade":"シャイニングブレード","Solid Ascension":"ソリッドライズ","White Knight's Tour":"ホワイトナイトツアー"}},{locale:"cn",replaceSync:{"Aetherial Tear":"次元裂缝","Dawn Knight":"拂晓骑士","Dusk Knight":"黄昏骑士","Face Of The Hero":"英雄之相","Ser Adelphel Brightblade":"光辉剑 阿代尔斐尔","Ser Adelphel(?! )":"圣骑士阿代尔斐尔","Ser Charibert":"圣骑士沙里贝尔","Ser Grinnaux the Bull":"战争狂 格里诺","Ser Grinnaux(?! )":"圣骑士格里诺","The Chancel":"冰天宫礼拜堂","The Quire":"圣歌队席","The chapter house":"庭园小厅"},replaceText:{Advent:"降临","Altar Candle":"圣坛蜡烛","Altar Pyre":"圣坛火葬","Black Knight's Tour":"黑骑士之旅",Bloodstain:"染血剑","Dimensional Collapse":"空间破碎","Dimensional Rip":"空间裂痕",Execution:"处刑","Faith Unmoving":"坚定信仰","Fast Blade":"先锋剑","Heavenly Slash":"天斩",Heavensflame:"天火","Heavy Swing":"重挥","Holiest Of Holy":"至圣","Holy Chain":"圣锁","Holy Shield Bash":"圣盾猛击","Hyperdimensional Slash":"多维空间斩","Knights Appear":"骑士出现",Overpower:"超压斧",Retreat:"撤退",Rive:"撕裂斧","Sacred Flame":"圣火燃烧","Shining Blade":"光芒剑","Solid Ascension":"实体升天","White Knight's Tour":"白骑士之旅"}},{locale:"tc",replaceSync:{"Aetherial Tear":"次元裂縫","Dawn Knight":"拂曉騎士","Dusk Knight":"黃昏騎士","Face Of The Hero":"英雄之相","Ser Adelphel Brightblade":"光輝劍 阿代爾斐爾","Ser Adelphel(?! )":"聖騎士阿代爾斐爾","Ser Charibert":"聖騎士沙里貝爾","Ser Grinnaux the Bull":"戰爭狂 格里諾","Ser Grinnaux(?! )":"聖騎士格里諾","The Chancel":"冰天宮禮拜堂","The Quire":"聖歌隊席","The chapter house":"庭園小廳"},replaceText:{Advent:"再臨衝擊","Altar Candle":"聖壇蠟燭","Altar Pyre":"聖壇火葬","Black Knight's Tour":"黑騎士之旅",Bloodstain:"染血劍","Dimensional Collapse":"空間破碎","Dimensional Rip":"空間裂痕",Execution:"處刑","Faith Unmoving":"堅定信仰","Fast Blade":"先鋒劍","Heavenly Slash":"天斬",Heavensflame:"天火","Heavy Swing":"重揮","Holiest Of Holy":"至聖","Holy Chain":"聖鎖","Holy Shield Bash":"聖盾猛擊","Hyperdimensional Slash":"多維空間斬","Knights Appear":"騎士出現",Overpower:"超壓斧",Retreat:"撤退",Rive:"撕裂斧","Sacred Flame":"聖火燃燒","Shining Blade":"光芒劍","Solid Ascension":"實體升天","White Knight's Tour":"白騎士之旅"}},{locale:"ko",replaceSync:{"Aetherial Tear":"차원의 틈새","Dawn Knight":"여명의 자동기사","Dusk Knight":"황혼의 자동기사","Face Of The Hero":"영웅의 형상","Ser Adelphel Brightblade":"미검의 아델펠","Ser Adelphel(?! )":"성기사 아델펠","Ser Charibert":"성기사 샤리베르","Ser Grinnaux the Bull":"전쟁광 그리노","Ser Grinnaux(?! )":"성기사 그리노","The Chancel":"빙천궁 예배당","The Quire":"성가대석","The chapter house":"기사단 강당"},replaceText:{Advent:"강림","Altar Candle":"제단의 초","Altar Pyre":"제단의 장작","Black Knight's Tour":"흑기사 행진",Bloodstain:"핏자국","Dimensional Collapse":"차원 파괴","Dimensional Rip":"차원 찢기",Execution:"집행","Faith Unmoving":"굳건한 신앙","Fast Blade":"재빠른 검격","Heavenly Slash":"천상의 참격",Heavensflame:"천상의 불꽃","Heavy Swing":"천상의 징벌","Holiest Of Holy":"지고한 신성","Holy Chain":"거룩한 사슬","Holy Shield Bash":"성스러운 방패 강타","Hyperdimensional Slash":"고차원","Knights Appear":"자동 기사 생성",Overpower:"압도","Retreat(?!ing)":"철수",Retreating:"철수 중",Rive:"두 동강 내기","Sacred Flame":"성화 연소","Shining Blade":"찬란한 칼날","Solid Ascension":"불변의 승천","White Knight's Tour":"백기사 행진"}}]},the_vault_default=triggerSet;__add("03-hw/dungeon/the_vault.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "622" } window 0,1
5.4 "Fast Blade" Ability { id: "2CD", source: "Ser Adelphel Brightblade" } window 5.4,5
12.5 "Bloodstain" Ability { id: "44B", source: "Ser Adelphel Brightblade" }
15.8 "Fast Blade" Ability { id: "2CD", source: "Ser Adelphel Brightblade" }
26.5 "Fast Blade" Ability { id: "2CD", source: "Ser Adelphel Brightblade" }
33.6 "Bloodstain" Ability { id: "44B", source: "Ser Adelphel Brightblade" } window 10,10
36.8 "Fast Blade" Ability { id: "2CD", source: "Ser Adelphel Brightblade" }
47.5 "Fast Blade" Ability { id: "2CD", source: "Ser Adelphel Brightblade" } jump 26.5
54.7 "Bloodstain"
57.8 "Fast Blade"
68.7 "Fast Blade"
100.0 "Advent" Ability { id: "1373", source: "Ser Adelphel Brightblade" } window 100,30
102.1 "Advent" Ability { id: "101A", source: "Ser Adelphel Brightblade" }
110.3 "Holiest Of Holy" Ability { id: "101E", source: "Ser Adelphel" }
114.5 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" }
122.8 "Holy Shield Bash" Ability { id: "101F", source: "Ser Adelphel" } window 10,10
123.9 "Solid Ascension x2" Ability { id: "1020", source: "Ser Adelphel" }
131.8 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" }
140.0 "Holiest Of Holy" Ability { id: "101E", source: "Ser Adelphel" }
144.2 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" }
152.5 "Holy Shield Bash" Ability { id: "101F", source: "Ser Adelphel" } window 10,10
153.6 "Solid Ascension x2" Ability { id: "1020", source: "Ser Adelphel" }
161.5 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" } window 10,5 jump 131.8
169.7 "Holiest Of Holy"
173.9 "Heavenly Slash"
182.2 "Holy Shield Bash"
183.3 "Solid Ascension x2"
191.2 "Heavenly Slash"
300.0 "Shining Blade 1" Ability { id: "1022", source: "Ser Adelphel" } window 300,0
302.4 "Shining Blade 2" Ability { id: "1022", source: "Ser Adelphel" } window 2,2
304.6 "Shining Blade 3" Ability { id: "1022", source: "Ser Adelphel" } window 2,2
307.0 "Shining Blade 4" Ability { id: "1022", source: "Ser Adelphel" } window 2,2
309.0 "--Untargetable--"
311.7 "--Targetable--"
311.7 "Execution" Ability { id: "1023", source: "Ser Adelphel" }
322.8 "Holiest Of Holy" Ability { id: "101E", source: "Ser Adelphel" }
328.0 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" }
337.2 "Holy Shield Bash" Ability { id: "101F", source: "Ser Adelphel" } window 15,15
338.3 "Solid Ascension x2" Ability { id: "1020", source: "Ser Adelphel" }
349.1 "Holiest Of Holy" Ability { id: "101E", source: "Ser Adelphel" }
353.3 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" }
357.4 "Shining Blade 1" Ability { id: "1022", source: "Ser Adelphel" } window 2,2
359.8 "Shining Blade 2" Ability { id: "1022", source: "Ser Adelphel" } window 2,2
362.0 "Shining Blade 3" Ability { id: "1022", source: "Ser Adelphel" } window 2,2
364.4 "Shining Blade 4" Ability { id: "1022", source: "Ser Adelphel" } window 2,2
366.4 "--Untargetable--"
369.0 "--Targetable--"
369.1 "Execution" Ability { id: "1023", source: "Ser Adelphel" }
380.2 "Holiest Of Holy" Ability { id: "101E", source: "Ser Adelphel" }
385.4 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" }
394.6 "Holy Shield Bash" Ability { id: "101F", source: "Ser Adelphel" } window 15,15
395.7 "Solid Ascension x2" Ability { id: "1020", source: "Ser Adelphel" }
406.5 "Holiest Of Holy" Ability { id: "101E", source: "Ser Adelphel" }
410.7 "Heavenly Slash" Ability { id: "101D", source: "Ser Adelphel" } window 15,15 jump 353.3
414.8 "Shining Blade 1"
417.2 "Shining Blade 2"
419.4 "Shining Blade 3"
421.8 "Shining Blade 4"
426.5 "Execution"
437.6 "Holiest Of Holy"
441.9 "--sync--" Ability { id: "10A0", source: "Ser Adelphel Brightblade" } window 450,0
442.0 "Retreating" duration 8.0
450 "Retreat" Ability { id: "10A1", source: "Ser Adelphel Brightblade" }
1000 "--sync--" SystemLogMessage { id: "7DC", param1: "623" } window 1000,1
1006.7 "Overpower" Ability { id: "88C", source: "Ser Grinnaux the Bull" } window 6.7,5
1015.6 "Rive" Ability { id: "46F", source: "Ser Grinnaux the Bull" }
1018.9 "Overpower" Ability { id: "88C", source: "Ser Grinnaux the Bull" }
1031.2 "Overpower" Ability { id: "88C", source: "Ser Grinnaux the Bull" }
1039.9 "Rive" Ability { id: "46F", source: "Ser Grinnaux the Bull" }
1043.2 "Overpower" Ability { id: "88C", source: "Ser Grinnaux the Bull" }
1055.5 "Overpower" Ability { id: "88C", source: "Ser Grinnaux the Bull" }
1064.2 "Rive" Ability { id: "46F", source: "Ser Grinnaux the Bull" } window 15,15 jump 1039.9
1067.5 "Overpower"
1079.8 "Overpower"
1088.5 "Rive"
1100.0 "Advent" Ability { id: "1373", source: "Ser Grinnaux the Bull" } window 100,5
1101.0 "Advent" Ability { id: "1374", source: "Ser Grinnaux" }
1101.9 "--sync--" Ability { id: "101B", source: "Ser Grinnaux" }
1109.6 "Dimensional Collapse" Ability { id: "1028", source: "Ser Grinnaux" }
1113.7 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1118.0 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1125.1 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1130.3 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1134.4 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1139.4 "Faith Unmoving" Ability { id: "1027", source: "Ser Grinnaux" } window 15,15
1144.1 "Dimensional Collapse" Ability { id: "1028", source: "Ser Grinnaux" }
1152.3 "Dimensional Rip" Ability { id: "102C", source: "Ser Grinnaux" }
1155.5 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1161.6 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1166.8 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1170.8 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1177.4 "Dimensional Collapse" Ability { id: "1028", source: "Ser Grinnaux" } window 15,15
1182.5 "Faith Unmoving" Ability { id: "1027", source: "Ser Grinnaux" }
1192.7 "Dimensional Rip" Ability { id: "102C", source: "Ser Grinnaux" } window 15,15
1195.9 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1202.1 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1207.9 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1212.1 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1218.7 "Dimensional Collapse" Ability { id: "1028", source: "Ser Grinnaux" } window 15,15
1223.8 "Faith Unmoving" Ability { id: "1027", source: "Ser Grinnaux" }
1234.0 "Dimensional Rip" Ability { id: "102C", source: "Ser Grinnaux" } window 15,15
1237.1 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1243.3 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1248.8 "Hyperdimensional Slash" Ability { id: "1026", source: "Ser Grinnaux" }
1253.0 "Heavy Swing" Ability { id: "1025", source: "Ser Grinnaux" }
1259.6 "Dimensional Collapse" Ability { id: "1028", source: "Ser Grinnaux" } window 15,15
1264.7 "Faith Unmoving" Ability { id: "1027", source: "Ser Grinnaux" } jump 1182.5
1441.9 "--sync--" Ability { id: "10A0", source: "Ser Grinnaux the Bull" } window 500,10
1442.0 "Retreating" duration 8
1450.0 "Retreat" Ability { id: "10A1", source: "Ser Grinnaux the Bull" }
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "624" } window 2000,0
2006.3 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" } window 6.3,5
2015.0 "Heavensflame" Ability { id: "1031", source: "Ser Charibert" }
2019.2 "Holy Chain" Ability { id: "1033", source: "Ser Charibert" } window 15,15
2024.4 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" }
2028.7 "Knights Appear"
2037.6 "Altar Pyre" Ability { id: "1035", source: "Ser Charibert" } window 15,15
2046.6 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" }
2055.3 "Heavensflame" Ability { id: "1031", source: "Ser Charibert" }
2059.5 "Holy Chain" Ability { id: "1033", source: "Ser Charibert" } window 15,15
2064.7 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" }
2068.8 "Knights Appear"
2077.9 "Altar Pyre" Ability { id: "1035", source: "Ser Charibert" } window 15,15 jump 2037.6
2086.9 "Altar Candle"
2095.6 "Heavensflame"
2099.8 "Holy Chain"
2105.0 "Altar Candle"
2200.0 "--sync--" Ability { id: "1019", source: "Ser Charibert" } window 200,5
2205.1 "--sync--" Ability { id: "1018", source: "Ser Charibert" }
2207.2 "--sync--" Ability { id: "1036", source: "Ser Charibert" }
2218.4 "Black Knight's Tour" Ability { id: "1039", source: "Dusk Knight" }
2218.5 "White Knight's Tour" Ability { id: "1038", source: "Dawn Knight" }
2231.7 "Black Knight's Tour" Ability { id: "1039", source: "Dusk Knight" }
2231.9 "White Knight's Tour" Ability { id: "1038", source: "Dawn Knight" }
2245.0 "Black Knight's Tour" Ability { id: "1039", source: "Dusk Knight" }
2245.2 "White Knight's Tour" Ability { id: "1038", source: "Dawn Knight" }
2254.5 "Sacred Flame Enrage?"
2294.0 "--sync--" Ability { id: "1037", source: "Ser Charibert" } window 2294,0
2300.0 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" } window 100,20
2309.0 "Altar Pyre" Ability { id: "1035", source: "Ser Charibert" }
2316.3 "Knights Appear"
2318.6 "Heavensflame" Ability { id: "1031", source: "Ser Charibert" } window 15,15
2322.8 "Holy Chain" Ability { id: "1033", source: "Ser Charibert" }
2332.0 "Altar Pyre" Ability { id: "1035", source: "Ser Charibert" }
2336.1 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" }
2345.3 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" }
2354.3 "Altar Pyre" Ability { id: "1035", source: "Ser Charibert" }
2356.6 "Knights Appear"
2363.9 "Heavensflame" Ability { id: "1031", source: "Ser Charibert" } window 15,15
2368.1 "Holy Chain" Ability { id: "1033", source: "Ser Charibert" }
2377.3 "Altar Pyre" Ability { id: "1035", source: "Ser Charibert" }
2381.4 "Altar Candle" Ability { id: "1030", source: "Ser Charibert" } window 15,5 jump 2336.1
2390.6 "Altar Candle"
2399.6 "Altar Pyre"
2409.2 "Heavensflame"
2413.4 "Holy Chain"
2422.6 "Altar Pyre"`);__add("03-hw/dungeon/the_vault.ts",the_vault_default);})();
