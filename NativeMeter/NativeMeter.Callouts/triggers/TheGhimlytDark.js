(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheGhimlytDark",zoneId:zone_id_default.TheGhimlytDark,comments:{en:"pre-6.5 rework",de:"Vor der 6.5 Überarbeitung",fr:"Avant le remaniement 6.5",cn:"6.5改版前",ko:"6.5 개편 전",tc:"6.5改版前"},timelineFile:"ghimlyt_dark.txt",timelineTriggers:[{id:"Ghimlyt Dark Prometheus Laser",regex:/Heat/,beforeSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid wall laser",de:"Weiche dem Wand-Laser aus",fr:"Évitez le laser du mur",ja:"レーザーを避ける",cn:"躲避墙壁激光",ko:"벽 레이저 피하기",tc:"躲避牆壁雷射"}}}],triggers:[{id:"Ghimlyt Dark Jarring Blow",type:"StartsUsing",netRegex:{id:"376E",source:"Mark III-B Magitek Colossus"},response:Responses.tankBuster()},{id:"Ghimlyt Dark Wild Fire Beam",type:"HeadMarker",netRegex:{id:"008B"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Ghimlyt Dark Ceruleum Vent",type:"StartsUsing",netRegex:{id:"3773",source:"Mark III-B Magitek Colossus",capture:!1},response:Responses.aoe()},{id:"Ghimlyt Dark Magitek Ray",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Ghimlyt Dark Magitek Slash",type:"HeadMarker",netRegex:{id:["00A7","00A8"]},infoText:(_data,matches,output)=>matches.id==="00A7"?output.left():output.right(),outputStrings:{left:{en:"Rotate left",de:"Nach links rotieren",fr:"Tournez vers la gauche",ja:"左回転",cn:"向左转",ko:"왼쪽으로 회전",tc:"向左轉"},right:{en:"Rotate right",de:"Nach rechts rotieren",fr:"Tournez vers la droite",ja:"右回転",cn:"向右转",ko:"오른쪽으로 회전",tc:"向右轉"}}},{id:"Ghimlyt Dark Nitrospin",type:"StartsUsing",netRegex:{id:"3455",source:"Prometheus",capture:!1},response:Responses.aoe()},{id:"Ghimlyt Dark Cermet Drill",type:"StartsUsing",netRegex:{id:"3459",source:"Prometheus"},response:Responses.tankBuster()},{id:"Ghimlyt Dark Freezing Missile",type:"StartsUsing",netRegex:{id:"345C",source:"Prometheus",capture:!1},suppressSeconds:5,response:Responses.goMiddle()},{id:"Ghimlyt Dark Artifical Plasma",type:"StartsUsing",netRegex:{id:"3727",source:"Julia Quo Soranus",capture:!1},response:Responses.aoe()},{id:"Ghimlyt Dark Innocence",type:"StartsUsing",netRegex:{id:"3729",source:"Julia Quo Soranus"},response:Responses.tankBuster()},{id:"Ghimlyt Dark Delta Trance",type:"StartsUsing",netRegex:{id:"372A",source:"Annia Quo Soranus"},response:Responses.tankBuster()},{id:"Ghimlyt Dark Heirsbane",type:"HeadMarker",netRegex:{id:"0001"},condition:(_data,matches)=>!matches.targetId.startsWith("4"),response:Responses.tankBuster()},{id:"Ghimlyt Dark Order To Bombard",type:"Ability",netRegex:{id:"3710",source:"Annia Quo Soranus",capture:!1},response:Responses.knockback()},{id:"Ghimlyt Dark Covering Fire",type:"HeadMarker",netRegex:{id:"0078"},condition:conditions_default.targetIsYou(),response:Responses.spread()}],timelineReplace:[{locale:"de",replaceSync:{"Annia Quo Soranus":"Annia quo Soranus","Ceruleum Tank":"Erdseim-Tank","Julia Quo Soranus":"Julia quo Soranus","Mark III-B Magitek Colossus":"Magitek-Stahlriese",Prometheus:"Prometheus","Soranus Duo":"tödlich(?:e|er|es|en) Schwesternpaar Julia und Annia","The Field Of Dust":"Feld des Staubs","The Impact Crater":"Bombenkrater","The Provisional Imperial Landing":"Provisorischer Landeplatz"},replaceText:{"\\(windup\\)":"(Vorbereitung)","\\(cast\\)":"(Wirkung)","Aglaia Bite":"Aglaia-Biss","Angry Salamander":"Zorniger Salamander","Artificial Boost":"Magitek-Verstärker","Artificial Plasma":"Magitek-Plasma",Bombardment:"Bombardement",Burst:"Explosion","Ceruleum Vent":"Erdseim-Entlüfter","Commence Air Strike":"Abwurfbefehl","Covering Fire":"Artillerieangriff",Crossbones:"Totenschädel",Crosshatch:"Kreuzmanöver","Delta Trance":"Delta-Trance",Exhaust:"Exhaustor","Freezing Missile":"Frostrakete",Heat:"Hitzestrahl",Heirsbane:"Erbenbann","Imperial Authority":"Imperiale Autorität",Innocence:"Unschuld","Jarring Blow":"Harter Aufschlag","Magitek Ray":"Magitek-Laser","Magitek Slash":"Magitek-Schlag","Missile Impact":"Raketenangriff","Needle Gun":"Nadelgewitter",Nitrospin:"Nitroturbine","Oil Shower":"Kerosindusche","Order To Bombard":"Bombardierungsbefehl","Order To Fire":"Feuerbefehl","Order To Support":"Artilleriebefehl",Quaternity:"Verwertung",Roundhouse:"Rückhandschlag","Stunning Sweep":"Blitzfeger","The Order":"Befehl",Tunnel:"Tauchgang","Unbreakable Cermet Drill":"Verstärkter Cermet-Bohrer","Wild Fire Beam":"Diffuser Feuerstrahl"}},{locale:"fr",replaceSync:{"Annia Quo Soranus":"Annia quo Soranus","Ceruleum Tank":"réservoir de céruleum","Julia Quo Soranus":"Julia quo Soranus","Mark III-B Magitek Colossus":"colosse magitek IIIB",Prometheus:"Prometheus","Soranus Duo":"duo Soranus","The Field Of Dust":"Champ de poussière","The Impact Crater":"Gigantesque cratère","The Provisional Imperial Landing":"Aire d'atterrissage provisoire"},replaceText:{"\\?":" ?","\\(windup\\)":"(préparation)","\\(cast\\)":"(lancement)","Aglaia Bite":"Morsure d'Aglaia","Angry Salamander":"Colère de la salamandre","Artificial Boost":"Amplificateur magitek","Artificial Plasma":"Plasma magitek",Bombardment:"Bombardement",Burst:"Explosion","Ceruleum Vent":"Exutoire à céruleum","Commence Air Strike":"Largage de matériel","Covering Fire":"Tir de couverture",Crossbones:"Tête de mort",Crosshatch:"Croisillons","Delta Trance":"Transe delta",Exhaust:"Échappement","Freezing Missile":"Missile cryogène",Heat:"Rayons infrarouges",Heirsbane:"Fléau de l'héritier","Imperial Authority":"Autorité impériale",Innocence:"Innocence","Jarring Blow":"Impact redoutable","Magitek Ray":"Rayon magitek","Magitek Slash":"Taillade magitek","Missile Impact":"Frappe de missile","Needle Gun":"Pistolet à clous",Nitrospin:"Nitrotourbillon","Oil Shower":"Pluie de kérosène","Order To Bombard":"Ordre de bombardement","Order To Fire":"Ordre d'attaquer","Order To Support":"Demande d'appui",Quaternity:"Équarrissage",Roundhouse:"Crochet","Stunning Sweep":"Balayette étourdissante","The Order":"Directive",Tunnel:"Enfouissement","Unbreakable Cermet Drill":"Foret en cermet renforcé","Wild Fire Beam":"Rayon de feu diffusé"}},{locale:"ja",replaceSync:{"Annia Quo Soranus":"アンニア・クォ・ソラノス","Ceruleum Tank":"青燐水タンク","Julia Quo Soranus":"ユリア・クォ・ソラノス","Mark III-B Magitek Colossus":"魔導コロッサスIIIB型",Prometheus:"プロメテウス","Soranus Duo":"ユリア＆アンニア ","The Field Of Dust":"薄汚れた広場","The Impact Crater":"巨大爆撃痕","The Provisional Imperial Landing":"帝国軍仮設ランディング"},replaceText:{"\\(windup\\)":"(発射)","\\(cast\\)":"(着弾)","Aglaia Bite":"アグライアバイト","Angry Salamander":"炎獣心火撃","Artificial Boost":"魔導ブースター","Artificial Plasma":"魔導プラズマ",Bombardment:"爆撃",Burst:"爆発","Ceruleum Vent":"セルレアムベント","Commence Air Strike":"投下要請","Covering Fire":"援護射撃",Crossbones:"クロスボーン",Crosshatch:"クロスハッチ","Delta Trance":"デルタトランス",Exhaust:"エグゾースト","Freezing Missile":"冷凍ミサイル",Heat:"熱線",Heirsbane:"No.IX","Imperial Authority":"インペリアルオーソリティ",Innocence:"イノセンス","Jarring Blow":"ハードヒット","Magitek Ray":"魔導レーザー","Magitek Slash":"マジテックスラッシュ","Missile Impact":"ミサイル攻撃","Needle Gun":"ニードルガン",Nitrospin:"ニトロスピン","Oil Shower":"ケロシンシャワー","Order To Bombard":"爆撃命令","Order To Fire":"攻撃命令","Order To Support":"援護命令",Quaternity:"クォターニティ",Roundhouse:"無尽旋風斬","Stunning Sweep":"雷光水面蹴","The Order":"オーダー",Tunnel:"潜航","Unbreakable Cermet Drill":"超硬サーメットドリル","Wild Fire Beam":"拡散ファイアビーム"}},{locale:"cn",replaceSync:{"Annia Quo Soranus":"安妮亚・库奥・索拉努斯","Ceruleum Tank":"青磷水罐","Julia Quo Soranus":"茱莉亚・库奥・索拉努斯","Mark III-B Magitek Colossus":"魔导巨兵三型B式",Prometheus:"普罗米修斯","Soranus Duo":"茱莉亚&安妮亚","The Field Of Dust":"破乱的广场","The Impact Crater":"大爆炸痕迹","The Provisional Imperial Landing":"帝国临时飞艇坪"},replaceText:{"\\(windup\\)":"(发射)","\\(cast\\)":"(判定)","Aglaia Bite":"典雅女神枪","Angry Salamander":"炎兽心火击","Artificial Boost":"魔导增幅器","Artificial Plasma":"魔导离子",Bombardment:"轰炸",Burst:"爆炸","Ceruleum Vent":"青磷放射","Commence Air Strike":"请求投放","Covering Fire":"掩护射击",Crossbones:"剔骨十字",Crosshatch:"交叉冲击","Delta Trance":"三角迷失斩",Exhaust:"排气","Freezing Missile":"冷冻导弹",Heat:"射线",Heirsbane:"遗祸","Imperial Authority":"帝国权威",Innocence:"无罪斩","Jarring Blow":"沉重一击","Magitek Ray":"魔导激光","Magitek Slash":"魔导斩","Missile Impact":"导弹攻击","Needle Gun":"飞针枪",Nitrospin:"爆炸回旋","Oil Shower":"黄雨","Order To Bombard":"轰炸命令","Order To Fire":"攻击命令","Order To Support":"掩护命令",Quaternity:"四位一体",Roundhouse:"无尽旋风斩","Stunning Sweep":"雷光水面踢","The Order":"下令",Tunnel:"潜航","Unbreakable Cermet Drill":"超硬陶瓷合金钻头","Wild Fire Beam":"扩散火焰光束"}},{locale:"tc",replaceSync:{"Annia Quo Soranus":"安妮亞・庫奧・索拉努斯","Ceruleum Tank":"青磷水罐","Julia Quo Soranus":"茱莉亞・庫奧・索拉努斯","Mark III-B Magitek Colossus":"魔導巨兵三型B式",Prometheus:"普羅米修士","Soranus Duo":"茱莉亞&安妮亞","The Field Of Dust":"破亂的廣場","The Impact Crater":"大爆炸痕跡","The Provisional Imperial Landing":"帝國臨時飛艇坪"},replaceText:{"\\(windup\\)":"(發射)","\\(cast\\)":"(判定)","Aglaia Bite":"典雅女神槍","Angry Salamander":"炎獸心火擊","Artificial Boost":"魔導增幅器","Artificial Plasma":"魔導離子",Bombardment:"轟炸",Burst:"爆炸","Ceruleum Vent":"青磷放射","Commence Air Strike":"請求投放","Covering Fire":"掩護射擊",Crossbones:"剔骨十字",Crosshatch:"交叉衝擊","Delta Trance":"三角迷失斬",Exhaust:"排氣","Freezing Missile":"冷凍導彈",Heat:"射線",Heirsbane:"遺禍","Imperial Authority":"帝國權威",Innocence:"無罪斬","Jarring Blow":"強打","Magitek Ray":"魔導雷射","Magitek Slash":"魔導斬","Missile Impact":"導彈攻擊","Needle Gun":"針槍",Nitrospin:"爆炸迴旋","Oil Shower":"黃雨","Order To Bombard":"轟炸命令","Order To Fire":"攻擊命令","Order To Support":"掩護命令",Quaternity:"四位一體",Roundhouse:"無盡旋風斬","Stunning Sweep":"雷光水面踢","The Order":"下令",Tunnel:"潛航","Unbreakable Cermet Drill":"超硬陶瓷合金鑽頭","Wild Fire Beam":"擴散火焰光束"}},{locale:"ko",replaceSync:{"Annia Quo Soranus":"안니아 쿠오 소라누스","Ceruleum Tank":"청린수 탱크","Julia Quo Soranus":"율리아 쿠오 소라누스","Mark III-B Magitek Colossus":"마도 콜로서스 III-B형",Prometheus:"프로메테우스","Soranus Duo":"율리아와 안니아","The Field Of Dust":"먼지투성이 광장","The Impact Crater":"거대한 폭격 흔적","The Provisional Imperial Landing":"제국군 가설 비행장"},replaceText:{"Aglaia Bite":"아글라이아 쌍격","Angry Salamander":"맹수화염격","Artificial Boost":"마도 부스터","Artificial Plasma":"마도 플라스마",Bombardment:"폭격",Burst:"폭발","Ceruleum Vent":"청린 방출","Commence Air Strike":"투하 요청","Covering Fire":"지원 사격",Crossbones:"십자베기",Crosshatch:"십자선","Delta Trance":"무아삼각권",Exhaust:"고갈","Freezing Missile":"냉동 미사일",Heat:"열선",Heirsbane:"제IX호","Imperial Authority":"제국의 권위",Innocence:"순수","Jarring Blow":"단단한 공격","Magitek Ray":"마도 레이저","Magitek Slash":"마도 참격","Missile Impact":"미사일 공격","Needle Gun":"바늘총",Nitrospin:"니트로 회전","Oil Shower":"기름 세례","Order To Bombard":"폭격 명령","Order To Fire":"공격 명령","Order To Support":"지원 명령",Quaternity:"사위일체",Roundhouse:"종횡질풍참","Stunning Sweep":"뇌광수면축","The Order":"명령",Tunnel:"잠항","Unbreakable Cermet Drill":"초경도 합금 드릴","Wild Fire Beam":"확산 화염 광선"}}]},ghimlyt_dark_default=triggerSet;__add("04-sb/dungeon/ghimlyt_dark.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "AB8" } window 0,1
12.9 "Jarring Blow" Ability { id: "376E", source: "Mark III-B Magitek Colossus" }
15.0 "--sync--" Ability { id: "3771", source: "Mark III-B Magitek Colossus" }
22.1 "Wild Fire Beam" Ability { id: "3772", source: "Mark III-B Magitek Colossus" } window 30,30
28.8 "Magitek Slash x5" Ability { id: "3774", source: "Mark III-B Magitek Colossus" } duration 8
45.5 "Exhaust" Ability { id: "3770", source: "Mark III-B Magitek Colossus" }
55.7 "Ceruleum Vent" Ability { id: "3773", source: "Mark III-B Magitek Colossus" }
68.0 "Magitek Slash x5" Ability { id: "3774", source: "Mark III-B Magitek Colossus" } duration 8
80.2 "Magitek Slash x5" Ability { id: "3774", source: "Mark III-B Magitek Colossus" } duration 8
97.4 "Magitek Ray" Ability { id: "376F", source: "Mark III-B Magitek Colossus" }
102.6 "Exhaust" Ability { id: "3770", source: "Mark III-B Magitek Colossus" }
116.8 "Ceruleum Vent" Ability { id: "3773", source: "Mark III-B Magitek Colossus" } window 20,20
120.0 "--sync--" Ability { id: "3771", source: "Mark III-B Magitek Colossus" }
127.1 "Wild Fire Beam" Ability { id: "3772", source: "Mark III-B Magitek Colossus" }
133.1 "Magitek Ray" Ability { id: "376F", source: "Mark III-B Magitek Colossus" }
138.3 "Exhaust" Ability { id: "3770", source: "Mark III-B Magitek Colossus" }
143.7 "Exhaust" Ability { id: "3770", source: "Mark III-B Magitek Colossus" }
156.0 "Jarring Blow" Ability { id: "376E", source: "Mark III-B Magitek Colossus" } window 30,30
162.1 "Ceruleum Vent" Ability { id: "3773", source: "Mark III-B Magitek Colossus" }
169.3 "Ceruleum Vent" Ability { id: "3773", source: "Mark III-B Magitek Colossus" }
176.5 "Magitek Slash x5" Ability { id: "3774", source: "Mark III-B Magitek Colossus" } jump 68
188.7 "Magitek Slash x5"
205.9 "Magitek Ray"
211.1 "Exhaust"
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "ABB" } window 1000,1
1012.2 "Nitrospin" Ability { id: "3455", source: "Prometheus" }
1023.4 "Needle Gun" Ability { id: "345A", source: "Prometheus" }
1031.1 "--untargetable--"
1031.2 "Tunnel" Ability { id: "3457", source: "Prometheus" } window 31.2,5
1042.8 "Heat" duration 4 # Ability { id: "3458", source: "Prometheus" }
1048.0 "--targetable--"
1056.2 "Unbreakable Cermet Drill" Ability { id: "3459", source: "Prometheus" } window 30,30
1068.3 "Needle Gun" Ability { id: "345A", source: "Prometheus" }
1075.4 "Needle Gun/Oil Shower" Ability { id: ["345A", "3456"], source: "Prometheus" }
1086.4 "Nitrospin" Ability { id: "3455", source: "Prometheus" }
1097.8 "Freezing Missile (windup)" Ability { id: "345B", source: "Prometheus" }
1100.4 "--untargetable--"
1100.5 "Tunnel" Ability { id: "3457", source: "Prometheus" } window 30,30
1108.9 "Freezing Missile (cast)" Ability { id: "345C", source: "Prometheus" }
1113.1 "Heat" duration 4 # Ability { id: "3458", source: "Prometheus" }
1118.2 "--targetable--"
1131.5 "Unbreakable Cermet Drill" Ability { id: "3459", source: "Prometheus" } jump 1056.2
1143.6 "Needle Gun"
1150.7 "Needle Gun/Oil Shower"
1161.9 "Nitrospin"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "ABD" } window 2000,5
2000.4 "--sync--" Ability { id: "370F", source: "Annia Quo Soranus" } jump 2097
2000.4 "--sync--" Ability { id: "370E", source: "Julia Quo Soranus" } jump 2297
2003.4 "Artificial Plasma?"
2010.6 "Heirsbane?"
2011.6 "Angry Salamander?"
2011.8 "Innocence?"
2013.5 "Delta Trance?"
2018.2 "Heirsbane?"
2020.9 "Commence Air Strike?"
2097.0 "--sync--" Ability { id: "370F", source: "Annia Quo Soranus" }
2100.0 "Artificial Plasma" Ability { id: "3727", source: "Julia Quo Soranus" }
2108.2 "Angry Salamander" # Ability { id: "372C", source: "Annia Quo Soranus" }
2108.4 "Innocence" Ability { id: "3729", source: "Julia Quo Soranus" }
2117.5 "Commence Air Strike" Ability { id: "3716", source: "Julia Quo Soranus" }
2119.3 "--sync--" Ability { id: "370E", source: "Julia Quo Soranus" }
2121.8 "Roundhouse" Ability { id: "3718", source: "Annia Quo Soranus" }
2124.7 "Heirsbane" Ability { id: "3719", source: "Julia Quo Soranus" } window 15,15
2127.6 "Burst x5" duration 8 # Ability { id: "371A", source: "Ceruleum Tank" }
2132.3 "Angry Salamander" Ability { id: "372C", source: "Annia Quo Soranus" }
2145.2 "Artificial Plasma" Ability { id: "3727", source: "Julia Quo Soranus" }
2147.9 "Angry Salamander" Ability { id: "372C", source: "Annia Quo Soranus" }
2151.4 "--sync--" Ability { id: "370E", source: "Julia Quo Soranus" }
2153.2 "The Order" Ability { id: "3713", source: "Julia Quo Soranus" } window 30,30
2158.3 "Order To Fire" Ability { id: "372D", source: "Annia Quo Soranus" }
2158.3 "Missile Impact" Ability { id: "372E", source: "Annia Quo Soranus" }
2159.3 "The Order" Ability { id: "39BA", source: "Julia Quo Soranus" }
2159.3 "Quaternity" Ability { id: "3989", source: "Soranus Duo" }
2164.6 "Artificial Plasma" Ability { id: "3727", source: "Julia Quo Soranus" }
2168.8 "Angry Salamander" Ability { id: "372C", source: "Annia Quo Soranus" }
2174.9 "Artificial Plasma" Ability { id: "3727", source: "Julia Quo Soranus" }
2182.2 "Angry Salamander" Ability { id: "372C", source: "Annia Quo Soranus" }
2183.2 "Innocence" Ability { id: "3729", source: "Julia Quo Soranus" }
2192.5 "Commence Air Strike" Ability { id: "3716", source: "Julia Quo Soranus" } window 30,30
2194.1 "--sync--" Ability { id: "370E", source: "Julia Quo Soranus" }
2194.8 "Aglaia Bite" # Ability { id: "3717", source: "Annia Quo Soranus" }
2196.9 "Aglaia Bite/Roundhouse" # Ability { id: "371[78]", source: "Annia Quo Soranus" }
2199.6 "Heirsbane" Ability { id: "3719", source: "Julia Quo Soranus" }
2202.5 "Burst x5" duration 12 # Ability { id: "371A", source: "Ceruleum Tank" }
2207.2 "Angry Salamander" Ability { id: "372C", source: "Annia Quo Soranus" }
2220.2 "Artificial Plasma" Ability { id: "3727", source: "Julia Quo Soranus" }
2222.8 "Angry Salamander" Ability { id: "372C", source: "Annia Quo Soranus" }
2226.3 "--sync--" Ability { id: "370E", source: "Julia Quo Soranus" }
2228.1 "The Order" Ability { id: "3713", source: "Julia Quo Soranus" } window 30,30 jump 2153.2
2233.2 "Order To Fire"
2233.2 "Missile Impact"
2234.2 "The Order"
2234.2 "Quaternity"
2239.5 "Artificial Plasma"
2243.7 "Angry Salamander"
2249.8 "Artificial Plasma"
2257.1 "Angry Salamander"
2258.1 "Innocence"
2297.0 "--sync--" Ability { id: "370E", source: "Julia Quo Soranus" }
2307.2 "Heirsbane" Ability { id: "372B", source: "Julia Quo Soranus" }
2310.3 "Delta Trance" Ability { id: "372A", source: "Annia Quo Soranus" }
2314.9 "Heirsbane" Ability { id: "372B", source: "Julia Quo Soranus" }
2321.3 "The Order" Ability { id: "3713", source: "Julia Quo Soranus" }
2325.1 "Order To Bombard" Ability { id: "3710", source: "Annia Quo Soranus" }
2327.5 "--sync--" Ability { id: "370F", source: "Annia Quo Soranus" }
2329.5 "The Order" Ability { id: "3714", source: "Julia Quo Soranus" } window 30,30
2329.7 "Crossbones" Ability { id: "3C80", source: "Soranus Duo" }
2331.6 "Angry Salamander" Ability { id: "372C", source: "Annia Quo Soranus" }
2332.4 "Bombardment" Ability { id: "3711", source: "Annia Quo Soranus" }
2340.5 "The Order" Ability { id: "3713", source: "Julia Quo Soranus" }
2341.9 "Artificial Plasma" Ability { id: "3728", source: "Annia Quo Soranus" }
2347.1 "Quaternity" Ability { id: "3733", source: "Soranus Duo" }
2347.1 "The Order" Ability { id: "39BA", source: "Julia Quo Soranus" } window 30,30
2351.7 "Delta Trance" Ability { id: "372A", source: "Annia Quo Soranus" }
2355.8 "Heirsbane" Ability { id: "372B", source: "Julia Quo Soranus" }
2361.8 "Stunning Sweep" Ability { id: "3712", source: "Annia Quo Soranus" }
2363.1 "Heirsbane" Ability { id: "372B", source: "Julia Quo Soranus" }
2370.8 "Artificial Plasma" Ability { id: "3728", source: "Annia Quo Soranus" }
2382.3 "The Order" Ability { id: "3713", source: "Julia Quo Soranus" }
2386.1 "Order To Bombard" Ability { id: "3710", source: "Annia Quo Soranus" }
2388.5 "--sync--" Ability { id: "370F", source: "Annia Quo Soranus" }
2390.5 "The Order" Ability { id: "3714", source: "Julia Quo Soranus" } window 30,30 jump 2329.5
2390.7 "Crossbones"
2392.6 "Angry Salamander"
2393.4 "Bombardment"
2401.5 "The Order"
2402.9 "Artificial Plasma"
2408.1 "Quaternity"
2408.1 "The Order"
2412.7 "Delta Trance"
2416.8 "Heirsbane"
2494.3 "Order To Support" Ability { id: "371B", source: "Annia Quo Soranus" } window 494.3,5
2500.0 "Crosshatch" Ability { id: "3721", source: "Soranus Duo" } window 500,5
2506.6 "--sync--" Ability { id: "3723", source: "Annia Quo Soranus" }
2506.8 "--sync--" Ability { id: "384B", source: "Julia Quo Soranus" }
2507.1 "--sync--" Ability { id: "384C", source: "Annia Quo Soranus" }
2507.4 "--sync--" Ability { id: "3724", source: "Julia Quo Soranus" }
2508.2 "--sync--" Ability { id: "396A", source: "Annia Quo Soranus" }
2508.6 "--sync--" Ability { id: "3969", source: "Julia Quo Soranus" }
2508.7 "Crosshatch 1" # Ability { id: "3722", source: "Annia Quo Soranus" }
2508.9 "Crosshatch 2" # Ability { id: "3722", source: "Julia Quo Soranus" }
2509.0 "--sync--" Ability { id: "384D", source: "Annia Quo Soranus" }
2509.4 "Covering Fire?" Ability { id: "371C", source: "Annia Quo Soranus" }
2509.4 "Crosshatch 3" # Ability { id: "3722", source: "Annia Quo Soranus" }
2509.6 "--sync--" Ability { id: "396B", source: "Julia Quo Soranus" }
2509.9 "Crosshatch 4" # Ability { id: "3722", source: "Julia Quo Soranus" }
2511.1 "Crosshatch 5" # Ability { id: "3722", source: "Annia Quo Soranus" }
2511.8 "Crosshatch 6" # Ability { id: "3722", source: "Julia Quo Soranus" }
2512.3 "Crosshatch 7" # Ability { id: "3722", source: "Annia Quo Soranus" }
2512.8 "Crosshatch 8" # Ability { id: "3722", source: "Julia Quo Soranus" }
2515.9 "--sync--" Ability { id: "3726", source: "Julia Quo Soranus" }
2516.0 "--sync--" Ability { id: "3725", source: "Annia Quo Soranus" }
2519.0 "--sync--" Ability { id: "370F", source: "Annia Quo Soranus" } window 10,10 jump 2097
2519.0 "--sync--" Ability { id: "370E", source: "Julia Quo Soranus" } window 10,10 jump 2297
2522.4 "Artificial Plasma?"
2529.6 "Heirsbane?"
2530.6 "Angry Salamander?"
2530.8 "Innocence?"
2532.5 "Delta Trance?"
2537.2 "Heirsbane?"
2539.9 "Commence Air Strike?"
2597.3 "Artificial Boost" StartsUsing { id: "3730", source: "Annia Quo Soranus" } window 597.3,0
2600.0 "Artificial Boost" Ability { id: "3730", source: "Annia Quo Soranus" } window 600,5
2603.2 "Imperial Authority" StartsUsing { id: "3732", source: "Annia Quo Soranus" } duration 39.7
2642.9 "Imperial Authority Enrage" Ability { id: "3732", source: "Annia Quo Soranus" }`);__add("04-sb/dungeon/ghimlyt_dark.ts",ghimlyt_dark_default);})();
