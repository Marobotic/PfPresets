(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"TheAetherochemicalResearchFacility",zoneId:zone_id_default.TheAetherochemicalResearchFacility,comments:{en:"pre-6.3 rework",de:"Vor der 6.3 Überarbeitung",fr:"Avant le remaniement 6.3",cn:"6.3改版前",ko:"6.3 개편 전",tc:"6.3改版前"},timelineFile:"aetherochemical_research_facility.txt",timelineTriggers:[{id:"Facility Bastardbluss",regex:/Bastardbluss/,beforeSeconds:4,response:Responses.tankBuster()},{id:"Facility Hood Swing",regex:/Hood Swing/,beforeSeconds:4,response:Responses.tankBuster()},{id:"Facility Chthonic Hush",regex:/Chthonic Hush/,beforeSeconds:4,response:Responses.tankCleave()},{id:"Facility Height Of Chaos",regex:/Height Of Chaos/,beforeSeconds:4,response:Responses.tankCleave()}],triggers:[{id:"Facility Petrifaction",type:"StartsUsing",netRegex:{id:"10EB",source:"Harmachis",capture:!1},response:Responses.lookAway()},{id:"Facility Inertia Stream",type:"Ability",netRegex:{id:"10ED",source:"Harmachis"},condition:data=>data.role!=="tank",response:Responses.stackMarkerOn()},{id:"Facility Dark Orb",type:"StartsUsing",netRegex:{id:"10FC",source:["Igeyorhm","Lahabrea"]},response:Responses.tankBuster()},{id:"Facility Shadow Flare",type:"StartsUsing",netRegex:{id:"1109",source:"Ascian Prime",capture:!1},response:Responses.aoe()},{id:"Facility Annihilation",type:"StartsUsing",netRegex:{id:"110A",source:"Ascian Prime",capture:!1},response:Responses.aoe()},{id:"Facility Universal Manipulation",type:"StartsUsing",netRegex:{id:"1105",source:"Ascian Prime"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-6,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in dark portal",de:"Im dunklen Portal stehen",fr:"Placez-vous dans un portail noir",ja:"黒い玉に入る",cn:"进入黑洞",ko:"검은 포탈에 들어가기",tc:"進入黑洞"}}},{id:"Facility Chaosphere",type:"AddedCombatant",netRegex:{name:"Chaosphere",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid your orb--pop others'",de:"Weiche deinem Orb aus - löse die Orbs der anderen aus",fr:"Évitez votre orbe, éclatez les autres",ja:"自分の玉を避け、他人の玉を砕く",cn:"躲开自己的球，去撞别人的球",ko:"내 구체는 피하고, 다른 구체 터트리기",tc:"躲開自己的球，去撞別人的球"}}}],timelineReplace:[{locale:"de",replaceSync:{"Analysis and Proving":"Prototypentest","Ascian Prime":"Prim-Ascian",Blizzardsphere:"Eissphäre",Chaosphere:"Chaossphäre","Evaluation and Authentication":"Evaluation und Zertifikation",Firesphere:"Feuersphäre",Harmachis:"Harmachis",Igeyorhm:"Igeyorhm",Lahabrea:"Lahabrea","Magitek Turret I(?!I)":"Magitek-Geschütz I","Magitek Turret II":"Magitek-Geschütz II","Regula van Hydrus":"Regula van Hydrus"},replaceText:{"Aetherochemical Grenado":"Magitek-Granate","Ancient Circle":"Orbis Antiquus","Ancient Eruption":"Antike Eruption",Annihilation:"Annihilation","Ballistic Missile":"Ballistische Rakete",Bastardbluss:"Bastardschuss","Blizzard Burst":"Eissplitter","Blizzard Sphere":"Eissphäre","Chthonic Hush":"Chthonisches Schweigen","Circle of Flames":"Feuerkreis","Dark Blizzard II":"Dunkel-Eisra","Dark Fire II":"Dunkel-Feura","Dark Orb":"Dunkler Orbis","End of Days":"Megiddoflamme","Entropic Flame":"Entropische Flamme","Fire Burst":"Feuerknall","Gaseous Bomb":"Ballistische Rakete","Height of Chaos":"Klimax des Chaos","Hood Swing":"Kapuzenschwung","Inertia Stream":"Trägheitsstrom",Judgment:"Aburteilung",Ka:"Ka","Magitek Slug":"Magitek-Projektil","Magitek Spread":"Magitek-Streuschuss","Magitek Turret":"Magitek-Gefechtsturm",Permafrost:"Pergelisol",Petrifaction:"Versteinerung","Riddle of the Sphinx":"Rätsel der Sphinx","Sea of Pitch":"Pech-See","Self-detonate":"Zerbersten","Shadow Flare":"Schattenflamme","Steel Scales":"Stahlschuppen","Universal Manipulation":"Umwertung aller Werte","Weighing of the Heart":"Gewissensprüfung"}},{locale:"fr",replaceSync:{"Analysis and Proving":"Analyse et Essai","Ascian Prime":"Primo-Ascien",Blizzardsphere:"Sphère de glace",Chaosphere:"Sphère de chaos","Evaluation and Authentication":"Évaluation et Authentification",Firesphere:"Sphère de feu",Harmachis:"Horemakhet",Igeyorhm:"Igeyorhm",Lahabrea:"Lahabrea","Magitek Turret I(?!I)":"Tourelle magitek TM-I","Magitek Turret II":"Tourelle magitek TM-II","Regula van Hydrus":"Regula van Hydrus"},replaceText:{"\\?":" ?","Aetherochemical Grenado":"Grenade magitek","Ancient Circle":"Cercle ancien","Ancient Eruption":"Éruption ancienne",Annihilation:"Annihilation","Ballistic Missile":"Missiles balistiques",Bastardbluss:"Lacération vicieuse","Blizzard Burst":"Explosion glaciale","Blizzard Sphere":"Sphère de glace","Chthonic Hush":"Silence chthonien","Circle of Flames":"Cercle de flammes","Dark Blizzard II":"Extra Glace ténébreuse","Dark Fire II":"Extra Feu ténébreux","Dark Orb":"Orbe ténébreux","End of Days":"Jugement dernier","Entropic Flame":"Flamme entropique","Fire Burst":"Explosion ardente","Gaseous Bomb":"Bombe gazeuse","Height of Chaos":"Apogée du chaos","Hood Swing":"Coup de capot","Inertia Stream":"Courant apathique",Judgment:"Jugement",Ka:"Ka","Magitek Slug":"Projectile magitek","Magitek Spread":"Ensemencement magitek","Magitek Turret":"Tourelle magitek",Permafrost:"Pergélisol",Petrifaction:"Pétrification","Riddle of the Sphinx":"Énigme du Sphinx","Sea of Pitch":"Océan de goudron","Self-detonate":"Auto-atomisation","Shadow Flare":"Éruption ténébreuse","Steel Scales":"Écailles d'acier","Universal Manipulation":"Manipulation universelle","Weighing of the Heart":"Pesée du cœur"}},{locale:"ja",replaceSync:{"Analysis and Proving":"試作機実験庫","Ascian Prime":"アシエン・プライム",Blizzardsphere:"ブリザードスフィア",Chaosphere:"カオススフィア","Evaluation and Authentication":"評価試験場",Firesphere:"ファイアスフィア",Harmachis:"ハルマキス",Igeyorhm:"アシエン・イゲオルム",Lahabrea:"アシエン・ラハブレア","Magitek Turret I(?!I)":"魔導タレットI","Magitek Turret II":"魔導タレットII","Regula van Hydrus":"レグラ・ヴァン・ヒュドルス"},replaceText:{"(?<= )Appears":"出現","Aetherochemical Grenado":"魔導榴弾","Ancient Circle":"エンシェントリング","Ancient Eruption":"エンシェントエラプション",Annihilation:"アナイアレイション","Ballistic Missile":"バリスティックミサイル",Bastardbluss:"ガンバスタード","Blizzard Burst":"ブリザードバースト","Blizzard Sphere":"ブリザードスフィア","Chthonic Hush":"クトニオスハッシュ","Circle of Flames":"サークル・オブ・フレイム","Dark Blizzard II":"ダークブリザラ","Dark Fire II":"ダークファイラ","Dark Orb":"ダークオーブ","End of Days":"メギドフレイム","Entropic Flame":"エントロピックフレイム","Fire Burst":"ファイアバースト","Gaseous Bomb":"気化爆弾","Height of Chaos":"ハイト・オブ・カオス","Hood Swing":"フードスイング","Inertia Stream":"イナーシャストリーム",Judgment:"ジャッジメント",Ka:"カー","Magitek Slug":"魔導スラッグショット","Magitek Spread":"魔導バックショット","Magitek Turret":"魔導タレット",Permafrost:"永久凍土",Petrifaction:"ペトリファクション","Riddle of the Sphinx":"謎かけ","Sea of Pitch":"シー・オブ・ピッチ","Self-detonate":"爆発霧散","Shadow Flare":"シャドウフレア","Steel Scales":"スチールスケール","Universal Manipulation":"法則改変","Weighing of the Heart":"転生の儀"}},{locale:"cn",replaceSync:{"Analysis and Proving":"试验机评测库","Ascian Prime":"至尊无影",Blizzardsphere:"寒冰晶球",Chaosphere:"混沌晶球","Evaluation and Authentication":"评测场",Firesphere:"烈火晶球",Harmachis:"赫鲁玛奇斯",Igeyorhm:"以格约姆",Lahabrea:"拉哈布雷亚","Magitek Turret I(?!I)":"魔导炮塔I","Magitek Turret II":"魔导炮塔II","Regula van Hydrus":"雷古拉·范·休著斯"},replaceText:{"Aetherochemical Grenado":"魔导榴弹","Ancient Circle":"古代圆环","Ancient Eruption":"古火喷发",Annihilation:"湮灭","Ballistic Missile":"弹道导弹",Bastardbluss:"重枪剑","Blizzard Burst":"冰结球炸裂","Blizzard Sphere":"冰结球","Chthonic Hush":"地府安宁","Circle of Flames":"地层断裂","Dark Blizzard II":"暗冰冻","Dark Fire II":"暗烈炎","Dark Orb":"暗天球","End of Days":"末日之火","Entropic Flame":"熵火","Fire Burst":"火炎球炸裂","Gaseous Bomb":"气化炸弹","Height of Chaos":"混沌之巅","Hood Swing":"甩头攻击","Inertia Stream":"惰性流",Judgment:"制裁",Ka:"灵","Magitek Slug":"魔导独头弹","Magitek Spread":"魔导扩散弹","Magitek Turret":"魔导炮塔",Permafrost:"永久冻土",Petrifaction:"石化","Riddle of the Sphinx":"斯芬克斯之谜","Sea of Pitch":"沥青海","Self-detonate":"雾散爆发","Shadow Flare":"暗影核爆","Steel Scales":"钢鳞","Universal Manipulation":"法则变更","Weighing of the Heart":"转生之仪"}},{locale:"tc",replaceSync:{"Analysis and Proving":"試驗機評測庫","Ascian Prime":"至尊無影",Blizzardsphere:"寒冰晶球",Chaosphere:"混沌幻光球","Evaluation and Authentication":"評測場",Firesphere:"烈火晶球",Harmachis:"赫魯瑪奇斯",Igeyorhm:"以格約姆",Lahabrea:"拉哈布雷亞","Magitek Turret I(?!I)":"魔導砲塔I","Magitek Turret II":"魔導砲塔II","Regula van Hydrus":"雷古拉·范·休著斯"},replaceText:{"Aetherochemical Grenado":"魔導榴彈","Ancient Circle":"古代圓環","Ancient Eruption":"古火噴發",Annihilation:"湮滅","Ballistic Missile":"彈道導彈",Bastardbluss:"重槍劍","Blizzard Burst":"寒冰晶球炸裂","Blizzard Sphere":"寒冰晶球","Chthonic Hush":"地府安寧","Circle of Flames":"地層斷裂","Dark Blizzard II":"暗中暴雪","Dark Fire II":"暗中火焰","Dark Orb":"暗天球","End of Days":"米吉多火光","Entropic Flame":"熵火","Fire Burst":"烈火晶球炸裂","Gaseous Bomb":"氣化炸彈","Height of Chaos":"混沌之巔","Hood Swing":"甩頭攻擊","Inertia Stream":"惰性流",Judgment:"制裁",Ka:"靈","Magitek Slug":"魔導獨頭彈","Magitek Spread":"魔導擴散彈","Magitek Turret":"魔導砲塔",Permafrost:"永久凍土",Petrifaction:"石化","Riddle of the Sphinx":"斯芬克斯之謎","Sea of Pitch":"瀝青海","Self-detonate":"霧散爆發","Shadow Flare":"暗影火光","Steel Scales":"鋼鱗","Universal Manipulation":"法則變更","Weighing of the Heart":"轉生之儀"}},{locale:"ko",replaceSync:{"Analysis and Proving":"견본 기체 실험고","Ascian Prime":"아씨엔 프라임",Blizzardsphere:"눈보라 구체",Chaosphere:"혼돈의 구체","Evaluation and Authentication":"평가시험장",Firesphere:"불의 구체",Harmachis:"하르마키스",Igeyorhm:"아씨엔 이게요름",Lahabrea:"아씨엔 라하브레아","Magitek Turret I(?!I)":"마도 포탑 I","Magitek Turret II":"마도 포탑 II","Regula van Hydrus":"레굴라 반 히드루스"},replaceText:{"Aetherochemical Grenado":"마도 유탄","Ancient Circle":"고대의 고리","Ancient Eruption":"고대의 불기둥",Annihilation:"멸절","Ballistic Missile":"탄도 미사일",Bastardbluss:"건바스타드","Blizzard Burst":"블리자드 버스트","Blizzard Sphere":"눈보라 구체","Chthonic Hush":"지하신의 침묵","Circle of Flames":"화염의 원","Dark Blizzard II":"다크 블리자라","Dark Fire II":"다크 파이라","Dark Orb":"암흑 구체","End of Days":"메기도 플레임","Entropic Flame":"불확실한 불꽃","Fire Burst":"파이어 버스트","Gaseous Bomb":"기화 폭탄","Height of Chaos":"혼돈의 정점","Hood Swing":"머리 휘두르기","Inertia Stream":"관성 기류",Judgment:"심판의 날",Ka:"카","Magitek Slug":"마도 슬러그탄","Magitek Spread":"마도 난사","Magitek Turret":"마도 포탑",Permafrost:"영원의 동토",Petrifaction:"석화","Riddle of the Sphinx":"수수께끼","Sea of Pitch":"역청의 바다","Self-detonate":"자가폭발","Shadow Flare":"섀도우 플레어","Steel Scales":"강철 비늘","Universal Manipulation":"법칙 변조","Weighing of the Heart":"윤회 의식"}}]},aetherochemical_research_facility_default=triggerSet;__add("03-hw/dungeon/aetherochemical_research_facility.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "63E" }
6.3 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" } window 6.3,5
13.4 "Judgment" Ability { id: "10DD", source: "Regula van Hydrus" } window 13.4,2.5
18.6 "Judgment" Ability { id: "10DE", source: "Regula van Hydrus" }
25.5 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
37.8 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
44.9 "Judgment" Ability { id: "10DD", source: "Regula van Hydrus" } window 15,3
50.1 "Judgment" Ability { id: "10DE", source: "Regula van Hydrus" }
57.0 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
69.3 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" } jump 37.8
76.4 "Judgment"
81.6 "Judgment"
88.5 "Bastardbluss"
100.8 "Bastardbluss"
150.0 "Magitek Turret" Ability { id: "10E0", source: "Regula van Hydrus" } window 150,5
152.4 "--sync--" Ability { id: "10DF", source: "Regula van Hydrus" }
157.8 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
161.4 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
165.1 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
166.4 "--sync--" Ability { id: "10DF", source: "Regula van Hydrus" }
171.6 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
175.5 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
179.2 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
180.5 "--sync--" Ability { id: "10DF", source: "Regula van Hydrus" }
185.4 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
188.8 "Self-detonate?" Ability { id: "10E3", source: "Magitek Turret I" }
189.2 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
193.0 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
199.3 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" } window 50,1
202.4 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
209.7 "Judgment" Ability { id: "10DD", source: "Regula van Hydrus" } window 15,2.5
215.0 "Judgment" Ability { id: "10DE", source: "Regula van Hydrus" }
221.9 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" } window 10,10
234.2 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
237.5 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
244.7 "Judgment" Ability { id: "10DD", source: "Regula van Hydrus" }
249.9 "Judgment" Ability { id: "10DE", source: "Regula van Hydrus" } jump 215
256.8 "Bastardbluss"
269.1 "Bastardbluss"
272.4 "Bastardbluss"
279.6 "Judgment"
284.8 "Judgment"
330.1 "Magitek Turret" Ability { id: "10E0", source: "Regula van Hydrus" } window 130,5
332.5 "--sync--" Ability { id: "10DF", source: "Regula van Hydrus" }
337.8 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
340.7 "Aetherochemical Grenado" Ability { id: "10E2", source: "Magitek Turret II" }
341.4 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
345.0 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
345.7 "Aetherochemical Grenado" Ability { id: "10E2", source: "Magitek Turret II" }
346.2 "--sync--" Ability { id: "10DF", source: "Regula van Hydrus" }
350.9 "Aetherochemical Grenado" Ability { id: "10E2", source: "Magitek Turret II" }
351.4 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
355.1 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
356.1 "Aetherochemical Grenado" Ability { id: "10E2", source: "Magitek Turret II" }
358.8 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
360.0 "--sync--" Ability { id: "10DF", source: "Regula van Hydrus" }
361.3 "Aetherochemical Grenado" Ability { id: "10E2", source: "Magitek Turret II" }
365.0 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
368.0 "Self-detonate?" Ability { id: "10E3", source: ["Magitek Turret I", "Magitek Turret II"] }
368.7 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
372.5 "Magitek Slug" Ability { id: "10DB", source: "Regula van Hydrus" }
373.7 "--sync--" Ability { id: "10DF", source: "Regula van Hydrus" }
379.3 "Magitek Spread" Ability { id: "10DC", source: "Regula van Hydrus" } window 150,5
386.5 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
389.6 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
392.7 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
399.8 "Judgment" Ability { id: "10DD", source: "Regula van Hydrus" }
405.0 "Judgment" Ability { id: "10DE", source: "Regula van Hydrus" }
414.9 "Magitek Spread" Ability { id: "10DC", source: "Regula van Hydrus" } window 15,15
422.0 "Bastardbluss" Ability { id: "10DA", source: "Regula van Hydrus" }
429.1 "Magitek Turret" Ability { id: "10E0", source: "Regula van Hydrus" } window 50,5 jump 330.1
436.8 "Magitek Slug"
439.7 "Aetherochemical Grenado"
440.4 "Magitek Slug"
444.0 "Magitek Slug"
444.7 "Aetherochemical Grenado"
449.9 "Aetherochemical Grenado"
450.4 "Magitek Slug"
454.1 "Magitek Slug"
455.1 "Aetherochemical Grenado"
457.8 "Magitek Slug"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "63F" } window 1000,5
1008.6 "Weighing of the Heart" Ability { id: "10E8", source: "Harmachis" } window 9,9
1011.7 "Steel Scales" Ability { id: "10EA", source: "Harmachis" }
1014.8 "Hood Swing" Ability { id: "10E9", source: "Harmachis" }
1019.0 "Weighing of the Heart" Ability { id: "138F", source: "Harmachis" }
1024.6 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" }
1033.3 "Riddle of The Sphinx" Ability { id: "10E4", source: "Harmachis" }
1040.3 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" }
1049.0 "Riddle of The Sphinx" Ability { id: "10E4", source: "Harmachis" }
1056.0 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" }
1064.7 "Riddle of The Sphinx" Ability { id: "10E4", source: "Harmachis" }
1071.7 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" }
1080.4 "Riddle of The Sphinx" Ability { id: "10E4", source: "Harmachis" } jump 1049
1087.4 "Chthonic Hush"
1096.1 "Riddle of The Sphinx"
1103.1 "Chthonic Hush"
1133.5 "Weighing of the Heart" Ability { id: "ECE", source: "Harmachis" } window 130,5
1139.6 "Petrifaction" Ability { id: "10EB", source: "Harmachis" }
1142.8 "Circle of Flames x2" # Same ID for both, syncing breaks things
1145.9 "Weighing of the Heart" Ability { id: "138F", source: "Harmachis" }
1151.5 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" } window 10,10
1160.1 "Riddle of The Sphinx" Ability { id: "10E4", source: "Harmachis" }
1169.4 "Ka" Ability { id: "10E6", source: "Harmachis" }
1177.0 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" } window 10,10
1185.6 "Riddle of The Sphinx" Ability { id: "10E4", source: "Harmachis" }
1194.9 "Ka" Ability { id: "10E6", source: "Harmachis" } jump 1169.4
1202.5 "Chthonic Hush"
1211.1 "Riddle of The Sphinx"
1220.4 "Ka"
1228.0 "Chthonic Hush"
1250.0 "Weighing of the Heart" Ability { id: "ED0", source: "Harmachis" } window 250,5
1253.2 "Inertia Stream" Ability { id: "10ED", source: "Harmachis" }
1258.3 "Ballistic Missile 1" Ability { id: "10EE", source: "Harmachis" }
1259.3 "Ballistic Missile 2" Ability { id: "12A3", source: "Harmachis" }
1260.4 "Ballistic Missile 3" Ability { id: "10EF", source: "Harmachis" }
1265.6 "Gaseous Bomb" Ability { id: "10F0", source: "Harmachis" } window 10,10
1269.7 "Weighing of the Heart" Ability { id: "138F", source: "Harmachis" }
1275.2 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" }
1283.8 "Riddle of The Sphinx" Ability { id: "10E4", source: "Harmachis" }
1293.1 "Ka" Ability { id: "10E6", source: "Harmachis" }
1300.4 "Weighing of the Heart"
1300.4 "--sync--" Ability { id: "ED0", source: "Harmachis" } jump 1250 # Machina
1300.4 "--sync--" Ability { id: "10E8", source: "Harmachis" } jump 1350 # Cobra
1300.4 "--sync--" Ability { id: "ECE", source: "Harmachis" } jump 1400 # Naga
1303.5 "Steel Scales?"
1303.6 "Inertia Stream?"
1306.5 "Petrifaction?"
1350.0 "Weighing of the Heart" Ability { id: "10E8", source: "Harmachis" }
1353.3 "Steel Scales" Ability { id: "10EA", source: "Harmachis" } window 10,10
1356.5 "Hood Swing" Ability { id: "10E9", source: "Harmachis" }
1360.5 "Weighing of the Heart" Ability { id: "138F", source: "Harmachis" }
1366.2 "Chthonic Hush" Ability { id: "10E7", source: "Harmachis" } window 10,10 jump 1275.2
1374.8 "Riddle of The Sphinx"
1384.1 "Ka"
1391.4 "Weighing of the Heart"
1394.5 "Steel Scales?"
1394.6 "Inertia Stream?"
1397.5 "Petrifaction?"
1400.0 "Weighing of the Heart" Ability { id: "ECE", source: "Harmachis" }
1406.1 "Petrifaction" Ability { id: "10EB", source: "Harmachis" }
1409.3 "Circle of Flames x2" # Same ID for both, syncing breaks things
1412.4 "Weighing of the Heart" Ability { id: "138F", source: "Harmachis" }
1418.0 "Chthonic Hush" Ability { id: "10E8", source: "Harmachis" } window 10,10 jump 1275.2
1426.6 "Riddle of The Sphinx"
1435.9 "Ka"
1443.2 "Weighing of the Heart"
1446.3 "Steel Scales?"
1446.4 "Inertia Stream?"
1449.3 "Petrifaction?"
2000.5 "--sync--" Ability { id: "10F1", source: "Igeyorhm" } window 2000.5,0
2008.6 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" } window 9,5
2009.0 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2015.8 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2020.9 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" } window 15,15
2023.4 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2024.5 "Sea Of Pitch" Ability { id: "12DE", source: "Igeyorhm" }
2029.0 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2037.2 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2037.7 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2044.3 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2049.5 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" } window 15,15
2052.2 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2057.7 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2066.0 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" } jump 2037.2
2066.5 "End Of Days"
2073.1 "Dark Orb"
2078.3 "Sea Of Pitch"
2081.0 "End Of Days"
2086.5 "Dark Orb"
2094.8 "Dark Orb"
2100.0 "Blizzard Sphere" Ability { id: "10F5", source: "Igeyorhm" } window 100,5
2105.2 "Blizzard Burst" Ability { id: "10FE", source: "Blizzardsphere" }
2108.3 "Fire Burst" Ability { id: "10FF", source: "Firesphere" }
2115.4 "Blizzard Burst" Ability { id: "10FE", source: "Blizzardsphere" }
2118.5 "Fire Burst" Ability { id: "10FF", source: "Firesphere" }
2122.6 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" } window 20,20
2123.8 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2131.7 "Shadow Flare" Ability { id: "10FA", source: "Igeyorhm" }
2137.4 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2142.9 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2148.1 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" } window 20,20
2151.9 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2156.3 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2163.5 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" } window 20,20
2165.3 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2172.5 "Shadow Flare" Ability { id: "10FA", source: "Igeyorhm" }
2179.7 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2183.6 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2188.8 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" } window 20,20
2193.0 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2197.0 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2204.2 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" } window 20,20
2207.4 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2213.2 "Shadow Flare" Ability { id: "10FA", source: "Igeyorhm" }
2220.8 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2224.4 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2229.6 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" } window 20,20
2235.3 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2237.9 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2245.0 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" } window 20,20
2248.7 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2254.1 "Shadow Flare" Ability { id: "10FA", source: "Igeyorhm" }
2263.0 "End Of Days" Ability { id: "10FD", source: "Lahabrea" }
2265.5 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2270.6 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" } window 20,20
2276.4 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2278.8 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2285.9 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" } window 15,15
2295.0 "Shadow Flare" Ability { id: "10FA", source: "Igeyorhm" }
2306.2 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2311.3 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" }
2319.6 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2326.7 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" } window 15,15
2335.8 "Shadow Flare" Ability { id: "10FA", source: "Igeyorhm" }
2346.9 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2352.1 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" }
2360.3 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2367.4 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" } window 15,15
2376.6 "Shadow Flare" Ability { id: "10FA", source: "Igeyorhm" }
2387.8 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" }
2392.9 "Sea Of Pitch" Ability { id: "10FB", source: "Igeyorhm" }
2401.2 "Dark Orb" Ability { id: "10FC", source: "Igeyorhm" } jump 2360.3
2408.4 "Dark Blizzard II"
2417.5 "Shadow Flare"
2428.7 "Dark Orb"
2433.8 "Sea Of Pitch"
2442.1 "Dark Orb"
2500.0 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" } window 400,5
2505.1 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2510.2 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" }
2514.5 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2517.3 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" } window 20,20
2524.4 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2528.9 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2534.0 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2539.1 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" }
2543.4 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2546.2 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" } window 20,20
2553.3 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" } jump 2274.4
2557.8 "End Of Days"
2562.9 "Dark Orb"
2568.0 "Sea Of Pitch"
2572.3 "End Of Days"
2575.1 "Dark Fire II"
2582.2 "Dark Orb"
2600.0 "Permafrost" Ability { id: "10F4", source: "Igeyorhm" } window 500,5
2604.0 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2609.1 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2614.2 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2623.4 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2624.6 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2632.4 "Shadow Flare" Ability { id: "1381", source: "Lahabrea" } window 20,20
2638.0 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" }
2643.5 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2648.7 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" } window 20,20
2652.8 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2657.0 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2664.1 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" } window 20,20
2666.3 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" }
2673.4 "Shadow Flare" Ability { id: "1381", source: "Lahabrea" }
2680.9 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2684.5 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2689.8 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" } window 20,20
2694.3 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" }
2697.9 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2705.1 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2708.8 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2714.3 "Shadow Flare" Ability { id: "1381", source: "Lahabrea" } window 20,20
2722.3 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" }
2725.4 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2730.5 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" } window 20,20
2736.9 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2738.7 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2745.9 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" } window 20,20
2750.4 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" }
2755.1 "Shadow Flare" Ability { id: "1381", source: "Lahabrea" }
2765.1 "End Of Days" Ability { id: "10FD", source: "Igeyorhm" }
2766.4 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2771.5 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" } window 20,20
2778.6 "Dark Blizzard II" Ability { id: "10F2", source: "Igeyorhm" }
2779.6 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2786.8 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2795.9 "Shadow Flare" Ability { id: "1381", source: "Lahabrea" }
2807.2 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2812.3 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" } window 20,20
2820.7 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2827.8 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" }
2837.0 "Shadow Flare" Ability { id: "1381", source: "Lahabrea" }
2848.3 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2853.4 "Sea Of Pitch" Ability { id: "10FB", source: "Lahabrea" } window 20,20
2861.8 "Dark Orb" Ability { id: "10FC", source: "Lahabrea" }
2868.9 "Dark Fire II" Ability { id: "10F7", source: "Lahabrea" } jump 2827.8
2878.1 "Shadow Flare"
2889.4 "Dark Orb"
2894.5 "Sea Of Pitch"
2902.9 "Dark Orb"
2910.0 "Dark Fire II"
3002.3 "--sync--" Ability { id: "1100", source: "Ascian Prime" } window 3003,2
3005.8 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" } window 5.8,5
3013.0 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" }
3022.1 "Shadow Flare" Ability { id: "1109", source: "Ascian Prime" } window 15,15
3028.2 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3038.0 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3045.2 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" }
3054.3 "Shadow Flare" Ability { id: "1109", source: "Ascian Prime" } window 15,15
3060.4 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" } jump 3028.2
3070.2 "Height Of Chaos"
3077.4 "Ancient Eruption"
3086.5 "Shadow Flare"
3092.6 "Height Of Chaos"
3100.0 "--sync--" AddedCombatant { name: "Firesphere" } window 100,5
3110.0 "Ancient Circle Appears"
3115.1 "Ancient Circle" Ability { id: "1102", source: "Ascian Prime" }
3123.1 "Annihilation" Ability { id: "110A", source: "Ascian Prime" } window 25,5
3132.1 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" }
3147.3 "Universal Manipulation" Ability { id: "1105", source: "Ascian Prime" }
3156.4 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" } window 50,5
3163.5 "Entropic Flame" Ability { id: "1107", source: "Ascian Prime" }
3168.6 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3175.7 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" } window 15,15
3184.8 "Shadow Flare" Ability { id: "1109", source: "Ascian Prime" }
3194.0 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3201.1 "Entropic Flame" Ability { id: "1107", source: "Ascian Prime" } window 30,30
3206.2 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3213.3 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" }
3222.4 "Shadow Flare" Ability { id: "1109", source: "Ascian Prime" } window 15,15 jump 3184.8
3231.6 "Height Of Chaos"
3238.7 "Entropic Flame"
3243.8 "Height Of Chaos"
3250.9 "Ancient Eruption"
3260.0 "Shadow Flare"
3300.0 "--sync--" AddedCombatant { name: "Firesphere" } window 200,5
3304.6 "Ancient Circle Appears"
3309.7 "Ancient Circle" Ability { id: "1102", source: "Ascian Prime" }
3314.7 "Ancient Circle Appears"
3319.8 "Ancient Circle" Ability { id: "1102", source: "Ascian Prime" }
3322.8 "Annihilation" Ability { id: "110A", source: "Ascian Prime" } window 30,30
3331.8 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" }
3347.0 "Universal Manipulation" Ability { id: "1105", source: "Ascian Prime" }
3356.2 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" } window 50,5
3363.3 "Entropic Flame" Ability { id: "1107", source: "Ascian Prime" }
3368.5 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3375.6 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" } window 15,15
3384.8 "Shadow Flare" Ability { id: "1109", source: "Ascian Prime" }
3390.9 "Height Of Chaos x3" duration 5.0
3402.7 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3409.8 "Entropic Flame" Ability { id: "1107", source: "Ascian Prime" }
3415.0 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" }
3422.1 "Ancient Eruption" Ability { id: "1103", source: "Ascian Prime" } window 15,15
3431.3 "Shadow Flare" Ability { id: "1109", source: "Ascian Prime" }
3437.4 "Height Of Chaos x3" duration 5.0
3449.2 "Height Of Chaos" Ability { id: "1101", source: "Ascian Prime" } jump 3402.7
3456.3 "Entropic Flame"
3461.5 "Height Of Chaos"
3468.6 "Ancient Eruption"
3477.8 "Shadow Flare"`);__add("03-hw/dungeon/aetherochemical_research_facility.ts",aetherochemical_research_facility_default);})();
