(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"HellsLid",zoneId:zone_id_default.HellsLid,timelineFile:"hells_lid.txt",timelineTriggers:[{id:"Hells Lid Stone Cudgel",regex:/Stone Cudgel/,beforeSeconds:4,suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from club/shield",de:"Weg von der Keule/dem Schild",fr:"Éloignez-vous du bouclier/fauche",ja:"岩棍棒から離れる",cn:"远离棍棍和盾盾",ko:"검/방패에게서 멀어지기",tc:"遠離棍和盾"}}},{id:"Hells Lid Whittret",regex:/Whipping Whittret/,beforeSeconds:4,response:Responses.tankBuster()},{id:"Hells Lid Caduceus",regex:/Caduceus/,beforeSeconds:4,response:Responses.tankBuster()}],triggers:[{id:"Hells Lid Swing",type:"StartsUsing",netRegex:{id:"27BE",source:"Otake-Maru",capture:!1},response:Responses.getOut()},{id:"Hells Lid Targeted Leap",type:"HeadMarker",netRegex:{id:"0001"},infoText:(data,matches,output)=>data.me===matches.target?output.targetText():output.otherText(),outputStrings:{targetText:{en:"Boss chasing--GET AWAY",de:"Boss-Verfolgung--RENN WEG",fr:"Ruée du boss -- ÉLOIGNEZ-VOUS",ja:"ボス追いつけるよ～早く走れ！",cn:"BOSS追逐点名———快跑鸭",ko:"보스 추격중 --도망가세요",tc:"BOSS追逐點名———快跑"},otherText:{en:"Avoid boss",de:"Weiche dem Boss aus",fr:"Évitez le boss",ja:"ボスから離れる",cn:"远离BOSS",ko:"도망가기",tc:"遠離BOSS"}}},{id:"Hells Lid Circling Winds",type:"StartsUsing",netRegex:{id:"27C8",source:"Kamaitachi",capture:!1},response:Responses.getIn()},{id:"Hells Lid Rolling Winds",type:"StartsUsing",netRegex:{id:"27C9",source:"Kamaitachi",capture:!1},response:Responses.goSides()},{id:"Hells Lid Sinister Tide",type:"StartsUsing",netRegex:{id:"27D4",source:"Genbu",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid water orb",de:"Weiche dem Wasser-Orb aus",fr:"Évitez l'orbe d'eau",ja:"水玉から離れる",cn:"躲避水球移动路径",ko:"물구슬 피하기",tc:"躲避水球移動路徑"}}},{id:"Hells Lid Hell Of Waste",type:"HeadMarker",netRegex:{id:"002B"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Hells Lid Hell Of Waves",type:"StartsUsing",netRegex:{id:"27D3",source:"Genbu",capture:!1},response:Responses.knockback()}],timelineReplace:[{locale:"de",replaceSync:{Demonsgate:"Dämonentor","The Furnace":"Höllenkessel",Genbu:"Genbu",Kamaitachi:"Kamaitachi","Otake-Maru":"Otake-Maru","The Polished Shell":"Schildpanzer","Volcanic Debris":"Schlacke"},replaceText:{"10-Tonze Slash":"11-Tonzen-Schlag","100-Tonze Swing":"100-Tonzen-Schwung",Caduceus:"Caduceus","Circling Winds":"Sturmkreis",Disrobe:"Abmanteln","Divine Cataract":"Wasserwand","Eruptive Leap":"Eruptiver Sprung","Hell Of Waste":"Windhölle","Hell Of Water":"Wasserhölle","Hell Of Waves":"Wellenhölle","Late Harvest":"Späte Ernte","Reaper's Gale":"Sensenwind","Rolling Winds":"Wirbelnde Bö","Shell Shower":"Panzerquetsche","Sinister Tide":"Tückische Gezeiten","Stone Cudgel":"Felsknüttel","The Patient Blade":"Geduldige Klinge","Volcanic Debris":"Schlacke","Whipping Whittret":"Wieselpeitsche","Whisper In The Wind":"Flüstern des Windes"}},{locale:"fr",replaceSync:{Demonsgate:"Porte des Oni","The Furnace":"Chaudron des enfers",Genbu:"Genbu",Kamaitachi:"Kamaitachi","Otake-Maru":"Ôtake Maru","The Polished Shell":"Vénérable Carapace","Volcanic Debris":"Débris volcanique"},replaceText:{"10-Tonze Slash":"Taillade de 10 tonz","100-Tonze Swing":"Swing de 100 tonz",Caduceus:"Caducée","Circling Winds":"Vents circulaires",Disrobe:"Déshabillage","Divine Cataract":"Cataracte divine","Eruptive Leap":"Bond éruptif","Hell Of Waste":"Enfer de vent","Hell Of Water":"Enfer d'eau","Hell Of Waves":"Enfer de vagues","Late Harvest":"Moisson tardive","Reaper's Gale":"Rafale fauchante","Rolling Winds":"Vents perçants","Shell Shower":"Pluie de carapaces","Sinister Tide":"Marée sinistre","Stone Cudgel":"Gourdin de pierre","The Patient Blade":"Lame patiente","Volcanic Debris":"Débris volcanique","Whipping Whittret":"Fouine fouettante","Whisper In The Wind":"Murmure du vent"}},{locale:"ja",replaceSync:{Demonsgate:"鬼之門","The Furnace":"獄之釜",Genbu:"玄武",Kamaitachi:"カマイタチ","Otake-Maru":"オオタケ丸","The Polished Shell":"亀甲舞台","Volcanic Debris":"噴石"},replaceText:{"10-Tonze Slash":"10トンズ・スラッシュ","100-Tonze Swing":"100トンズ・スイング",Caduceus:"蛇杖撃","Circling Winds":"疾風衝",Disrobe:"無手法","Divine Cataract":"玄天武水壁","Eruptive Leap":"噴火飛び","Hell Of Waste":"玄冥瀑","Hell Of Water":"玄冥流","Hell Of Waves":"玄冥波","Late Harvest":"野鎌","Reaper's Gale":"鎌風","Rolling Winds":"突風衝","Shell Shower":"亀甲流","Sinister Tide":"迷潮流","Stone Cudgel":"岩棍棒","The Patient Blade":"構え太刀","Volcanic Debris":"噴石","Whipping Whittret":"鞭イタチ","Whisper In The Wind":"風の呼び声"}},{locale:"cn",replaceSync:{Demonsgate:"鬼之门","The Furnace":"狱之釜",Genbu:"玄武",Kamaitachi:"镰鼬","Otake-Maru":"大岳丸","The Polished Shell":"龟甲舞台","Volcanic Debris":"喷石"},replaceText:{"10-Tonze Slash":"十吨挥打","100-Tonze Swing":"百吨回转",Caduceus:"蛇杖击","Circling Winds":"疾风冲",Disrobe:"徒手","Divine Cataract":"玄天武水壁","Eruptive Leap":"爆发跳跃","Hell Of Waste":"玄冥瀑","Hell Of Water":"玄冥流","Hell Of Waves":"玄冥波","Late Harvest":"野镰","Reaper's Gale":"镰风","Rolling Winds":"突风冲","Shell Shower":"龟甲流","Sinister Tide":"迷潮","Stone Cudgel":"岩棍","The Patient Blade":"镰鼬斩","Volcanic Debris":"喷石","Whipping Whittret":"鞭鼬","Whisper In The Wind":"风的呼声"}},{locale:"tc",replaceSync:{Demonsgate:"鬼之門","The Furnace":"獄之釜",Genbu:"玄武",Kamaitachi:"鐮鼬","Otake-Maru":"大岳丸","The Polished Shell":"龜甲舞臺","Volcanic Debris":"噴石"},replaceText:{"10-Tonze Slash":"十噸揮打","100-Tonze Swing":"百噸迴轉",Caduceus:"蛇杖擊","Circling Winds":"疾風衝",Disrobe:"徒手","Divine Cataract":"玄天武水壁","Eruptive Leap":"噴火飛び","Hell Of Waste":"玄冥瀑","Hell Of Water":"玄冥流","Hell Of Waves":"玄冥波","Late Harvest":"野鐮","Reaper's Gale":"鐮風","Rolling Winds":"突風衝","Shell Shower":"龜甲流","Sinister Tide":"迷潮","Stone Cudgel":"岩棍","The Patient Blade":"鐮鼬斬","Volcanic Debris":"噴石","Whipping Whittret":"鞭鼬","Whisper In The Wind":"風的呼聲"}},{locale:"ko",replaceSync:{Demonsgate:"귀문","The Furnace":"지옥솥",Genbu:"현무",Kamaitachi:"카마이타치","Otake-Maru":"오오타케마루","The Polished Shell":"귀갑 무대","Volcanic Debris":"화산재"},replaceText:{"10-Tonze Slash":"10톤즈 베기","100-Tonze Swing":"100톤즈 휘두르기",Caduceus:"뱀 지팡이","Circling Winds":"질풍 충격",Disrobe:"마구잡이","Divine Cataract":"현천무수벽","Eruptive Leap":"분화","Hell Of Waste":"명계의 검은 폭발","Hell Of Water":"명계의 검은 물","Hell Of Waves":"명계의 검은 파도","Late Harvest":"늦수확","Reaper's Gale":"낫바람","Rolling Winds":"돌풍 충격","Shell Shower":"귀갑류","Sinister Tide":"어지러운 파도","Stone Cudgel":"돌방망이","The Patient Blade":"족제비 칼날","Volcanic Debris":"용암 조각","Whipping Whittret":"족제비 채찍","Whisper In The Wind":"바람의 속삭임"}}]},hells_lid_default=triggerSet;__add("04-sb/dungeon/hells_lid.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "954" } window 0,1
19.7 "100-Tonze Swing" Ability { id: "27BE", source: "Otake-Maru" } window 19.7,5
27.3 "Volcanic Debris x8" # Ability { id: "27C5", source: "Volcanic Debris" }
28.3 "10-Tonze Slash" Ability { id: "27BF", source: "Otake-Maru" }
39.4 "100-Tonze Swing" Ability { id: "27BE", source: "Otake-Maru" } window 20,20
56.2 "Eruptive Leap" Ability { id: "27C4", source: "Otake-Maru" }
57.3 "Disrobe 1" Ability { id: "27C1", source: "Otake-Maru" }
62.1 "Disrobe 2" Ability { id: "27C2", source: "Otake-Maru" }
69.3 "Eruptive Leap" Ability { id: "27C4", source: "Otake-Maru" }
70.4 "Stone Cudgel" Ability { id: "27C3", source: "Otake-Maru" }
73.1 "Eruptive Leap" Ability { id: "27C4", source: "Otake-Maru" }
74.2 "Stone Cudgel" Ability { id: "27C3", source: "Otake-Maru" }
79.9 "10-Tonze Slash" Ability { id: "27BF", source: "Otake-Maru" }
101.1 "100-Tonze Swing" Ability { id: "27BE", source: "Otake-Maru" } window 20,20
108.8 "Eruptive Leap" Ability { id: "27C4", source: "Otake-Maru" }
109.9 "Disrobe 1" Ability { id: "27C1", source: "Otake-Maru" }
114.6 "Disrobe 2" Ability { id: "27C2", source: "Otake-Maru" }
115.7 "Volcanic Debris x14" # Ability { id: "27C5", source: "Volcanic Debris" }
121.9 "Eruptive Leap" Ability { id: "27C4", source: "Otake-Maru" }
123.0 "Stone Cudgel" Ability { id: "27C3", source: "Otake-Maru" }
125.6 "Eruptive Leap" Ability { id: "27C4", source: "Otake-Maru" }
126.7 "Stone Cudgel" Ability { id: "27C3", source: "Otake-Maru" }
132.4 "10-Tonze Slash" Ability { id: "27BF", source: "Otake-Maru" }
168.6 "100-Tonze Swing" Ability { id: "27BE", source: "Otake-Maru" } window 20,20 jump 101.1
176.3 "Eruptive Leap"
177.4 "Disrobe1 "
182.1 "Disrobe 2"
183.2 "Volcanic Debris x14"
189.4 "Eruptive Leap"
190.5 "Stone Cudgel"
193.1 "Eruptive Leap"
194.2 "Stone Cudgel"
199.9 "10-Tonze Slash"
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "956" } window 1000,1
1011.5 "Whipping Whittret" Ability { id: "27C6", source: "Kamaitachi" } window 11.5,5
1024.1 "Circling Winds" Ability { id: "27C8", source: "Kamaitachi" }
1037.8 "The Patient Blade" Ability { id: "27C7", source: "Kamaitachi" }
1050.5 "Rolling Winds" Ability { id: "27C9", source: "Kamaitachi" }
1064.2 "Whisper In The Wind" Ability { id: "27CA", source: "Kamaitachi" }
1066.3 "--untargetable--"
1066.4 "--sync--" Ability { id: "284F", source: "Kamaitachi" } window 66.4,5
1084.2 "Late Harvest" Ability { id: "27CC", source: "Kamaitachi" } window 30,0
1084.8 "Late Harvest" # Ability { id: "27CC", source: "Kamaitachi" }
1085.4 "Late Harvest" # Ability { id: "27CC", source: "Kamaitachi" }
1092.2 "Late Harvest" Ability { id: "27CC", source: "Kamaitachi" } window 5,0
1092.8 "Late Harvest" # Ability { id: "27CC", source: "Kamaitachi" }
1093.4 "Late Harvest" # Ability { id: "27CC", source: "Kamaitachi" }
1099.2 "Reaper's Gale" Ability { id: "27CB", source: "Kamaitachi" }
1099.3 "--sync--" Ability { id: "2967", source: "Kamaitachi" }
1105.6 "--targetable--"
1110.9 "The Patient Blade" Ability { id: "27C7", source: "Kamaitachi" } window 50,5
1116.6 "Whipping Whittret" Ability { id: "27C6", source: "Kamaitachi" }
1127.2 "Circling Winds" Ability { id: "27C8", source: "Kamaitachi" }
1138.9 "Rolling Winds" Ability { id: "27C9", source: "Kamaitachi" }
1151.6 "The Patient Blade" Ability { id: "27C7", source: "Kamaitachi" } window 30,30 jump 1110.9
1157.3 "Whipping Whittret"
1167.9 "Circling Winds"
1179.6 "Rolling Winds"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "959" } window 2000,1
2005.0 "Caduceus" Ability { id: "27CF", source: "Genbu" } window 5,5
2013.1 "Hell Of Water" Ability { id: "27D0", source: "Genbu" }
2021.9 "Hell Of Waste" Ability { id: "27D1", source: "Genbu" }
2033.6 "Sinister Tide" Ability { id: "27D4", source: "Genbu" }
2050.7 "Caduceus" Ability { id: "27CF", source: "Genbu" } window 20,20
2055.8 "Sinister Tide" Ability { id: "27D4", source: "Genbu" }
2079.0 "Hell Of Water" Ability { id: "27D0", source: "Genbu" }
2085.7 "Sinister Tide" Ability { id: "27D4", source: "Genbu" }
2092.9 "Hell Of Waste" Ability { id: "27D1", source: "Genbu" }
2103.6 "Caduceus" Ability { id: "27CF", source: "Genbu" } window 20,20
2109.7 "--untargetable--"
2113.9 "Hell Of Waves" Ability { id: "27D3", source: "Genbu" } window 113.9,5
2125.4 "Shell Shower" Ability { id: "2850", source: "Genbu" }
2140.5 "Shell Shower" Ability { id: "2850", source: "Genbu" }
2155.6 "Shell Shower" Ability { id: "2850", source: "Genbu" }
2170.6 "Shell Shower" Ability { id: "2850", source: "Genbu" }
2175.3 "Divine Cataract" Ability { id: "27D7", source: "Genbu" } window 61.4,10
2178.3 "--targetable--"
2182.4 "Sinister Tide" Ability { id: "27D4", source: "Genbu" } window 20,20
2189.5 "Hell Of Waste/Hell Of Waves" Ability { id: "27(D1|7E)", source: "Genbu" }
2202.6 "Hell Of Water" Ability { id: "27D0", source: "Genbu" } window 15,15
2208.3 "Caduceus" Ability { id: "27CF", source: "Genbu" } window 15,15
2214.4 "Sinister Tide" Ability { id: "27D4", source: "Genbu" } window 20,20 jump 2182.4
2221.5 "Hell Of Waste/Hell Of Waves"
2234.6 "Hell Of Water"
2240.3 "Caduceus"`);__add("04-sb/dungeon/hells_lid.ts",hells_lid_default);})();
