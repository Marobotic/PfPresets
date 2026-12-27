(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheFinalCoilOfBahamutTurn4",zoneId:zone_id_default.TheFinalCoilOfBahamutTurn4,timelineFile:"t13.txt",initData:()=>({gigaflare:0}),timelineTriggers:[{id:"T13 Dive Warning",regex:/Megaflare Dive/,beforeSeconds:5,response:Responses.stackMiddle()}],triggers:[{id:"T13 Gigaflare Phase Change",type:"StartsUsing",netRegex:{id:"BB9",source:"Bahamut Prime",capture:!1},condition:data=>data.gigaflare<=2,sound:"Long",infoText:(data,_matches,output)=>{if(data.gigaflare!==0)return output.text()},run:data=>data.gigaflare++,outputStrings:{text:{en:"Stack Center for Dives",de:"In der Mitte sammeln für Sturzbombe",fr:"Packez-vous au centre pour les plongeons",ja:"中央待機、メガフレアダイブを待つ",cn:"中间集合等待俯冲",ko:"기가플레어 집합",tc:"中間集合等待俯衝"}}},{id:"T13 Flatten",type:"StartsUsing",netRegex:{id:"BAE",source:"Bahamut Prime"},alertText:(data,matches,output)=>{if(matches.target===data.me)return output.flattenOnYou()},infoText:(data,matches,output)=>{if(matches.target!==data.me)return output.flattenOn({player:data.party.member(matches.target)})},outputStrings:{flattenOn:{en:"Flatten on ${player}",de:"Einebnen auf ${player}",fr:"Compression sur ${player}",ja:"${player}にフラッテン",cn:"死刑点${player}",ko:"짓뭉개기 ${player}",tc:"死刑點${player}"},flattenOnYou:{en:"Flatten on YOU",de:"Einebnen auf DIR",fr:"Compression sur VOUS",ja:"自分にフラッテン",cn:"死刑",ko:"짓뭉개기",tc:"死刑"}}},{id:"T13 Megaflare Share",type:"HeadMarker",netRegex:{id:"0027"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Megaflare Stack",de:"Megaflare Sammeln",fr:"MégaBrasier, Packez-vous",ja:"メガフレア、集合",cn:"百万核爆集合",ko:"메가플레어 쉐어",tc:"百萬核爆集合"}}},{id:"T13 Earthshaker",type:"HeadMarker",netRegex:{id:"0028"},condition:conditions_default.targetIsYou(),response:Responses.earthshaker()},{id:"T13 Tempest Wing",type:"Tether",netRegex:{id:"0004",target:"Bahamut Prime"},condition:(data,matches)=>data.me===matches.source,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Tempest Tether on YOU",de:"Sturm Verbindung auf DIR",fr:"Liens de tempête sur VOUS",ja:"自分にテンペストウィング",cn:"风圈点名",ko:"폭풍 줄 대상자",tc:"風圈點名"}}},{id:"T13 Akh Morn",type:"StartsUsing",netRegex:{id:"BC2",source:"Bahamut Prime"},alertText:(data,matches,output)=>{if(matches.target===data.me)return output.akhMornOnYou()},infoText:(data,matches,output)=>{if(matches.target!==data.me)return output.akhMornOn({player:data.party.member(matches.target)})},outputStrings:{akhMornOn:{en:"Akh Morn on ${player}",de:"Akh Morn auf ${player}",fr:"Akh Morn sur ${player}",ja:"${player}にアク・モーン",cn:"死亡轮回点${player}",ko:'"${player}" 아크몬',tc:"死亡輪迴點${player}"},akhMornOnYou:{en:"Akh Morn on YOU",de:"Akh Morn auf DIR",fr:"Akh Morn sur VOUS",ja:"自分にアク・モーン",cn:"死亡轮回点名",ko:"아크몬 대상자",tc:"死亡輪迴點名"}}}],timelineReplace:[{locale:"de",replaceSync:{"Bahamut Prime":"Prim-Bahamut","The Storm of Meracydia":"Sturm von Meracydia"},replaceText:{"Akh Morn":"Akh Morn",Blood:"Blut","Dark Aether":"Dunkeläther","Double Dive":"Doppelschwinge","Earth Shaker":"Erdstoß","Flare Breath":"Flare-Atem","Flare Star":"Flare-Stern",Flatten:"Einebnen",Gigaflare:"Gigaflare","Gust Add":"Wind Add","MF Pepperoni":"MF Fläche","MF Share":"MF Sammeln","MF Spread":"MF Verteilen","MF Tower\\(s\\)":"MF Türme","MF Tower(?!\\(s)":"MF Turm",Megaflare:"Megaflare","Pain Add":"Schmerz Add","Rage Of Bahamut":"Bahamuts Zorn","Shadow Add":"Schatten Add","Sin Add":"Sünde Add","Storm Add":"Sturm Add","Tempest Wing":"Sturm-Schwinge",Teraflare:"Teraflare"}},{locale:"fr",replaceSync:{"Bahamut Prime":"Primo-Bahamut","The Storm of Meracydia":"Tempête De Méracydia"},replaceText:{"Akh Morn":"Akh Morn","(?<! )Blood Add":"Add Sang","Blood, Pain Adds":"Adds Sang, Douleur","1x Dark Aether Orb":"1x Orbe d'éther sombre","Dark Aether Orbs":"Orbes d'éther sombre","Double Dive":"Plongeon double","Earth Shaker Marker":"Marquage Secousse","Earth Shaker(?! Marker)":"Secousse","Flare Breath":"Souffle brasier","Flare Star":"Astre flamboyant",Flatten:"Compression",Gigaflare:"GigaBrasier","2x Gust Adds":"Adds 2x Bourrasque","3x Gust Adds":"Adds 3x Bourrasque","MF Pepperoni":"MB Zones au sol","MF Share":"MB Partagez","MF Spread":"MB Dispersez-vous","MF Tower":"MB Tour","Megaflare Dive":"Plongeon Mégabrasier","Megaflare(?! Dive)":"MégaBrasier","(?<! )Pain Add":"Add Douleur","Rage Of Bahamut":"Courroux de Bahamut","Shadow Add":"Add Ombre","(?<! )Sin Add":"Add Péché","2x Sin Adds":"Adds 2x Péché","Storm Add":"Add Tempête","Tempest Wing Tethers":"Liens Aile de tempête","Tempest Wing(?! Tethers)":"Aile de tempête",Teraflare:"TéraBrasier"}},{locale:"ja",replaceSync:{"Bahamut Prime":"バハムート・プライム","The Storm of Meracydia":"メラシディアン・ストーム"},replaceText:{"Akh Morn":"アク・モーン","(?<! )Blood Add":"雑魚: ブラッド","Blood, Pain Adds":"雑魚: ブラッド + ペイン","1x Dark Aether Orb":"1x ダークエーテル","Dark Aether Orbs":"ダークエーテル","Double Dive":"ダブルダイブ","Earth Shaker":"アースシェイカー","Flare Breath":"フレアブレス","Flare Star":"フレアスター",Flatten:"フラッテン",Gigaflare:"ギガフレア","2x Gust Adds":"雑魚: 2x ガスト","3x Gust Adds":"雑魚: 3x ガスト","(?<= )Marker":"マーカー","MF Pepperoni":"メガ: AoE","MF Share":"メガ: 頭割り","MF Spread":"メガ: 散開","MF Tower(\\(s\\))?":"メガ: 塔",Megaflare:"メガフレア","(?<! )Pain Add":"雑魚: ペイン","Rage Of Bahamut":"龍神の咆吼","Shadow Add":"雑魚: シャドウ","(?<! )Sin Add":"雑魚: シン","2x Sin Adds":"雑魚: 2x シン","Storm Add":"雑魚: ストーム","Tempest Wing Tethers":"テンペストウィング・線","Tempest Wing(?! Tethers)":"テンペストウィング",Teraflare:"テラフレア"}},{locale:"cn",replaceSync:{"Bahamut Prime":"至尊巴哈姆特","The Storm of Meracydia":"美拉西迪亚的怒雨"},replaceText:{"Akh Morn":"死亡轮回","(?<! )Blood Add":"血仇出现","Blood, Pain Adds":"血仇, 苦痛出现","1x Dark Aether Orb":"1x暗以太","Dark Aether Orbs":"暗以太","Double Dive":"双重俯冲","Earth Shaker Marker":"大地摇动点名","Earth Shaker(?! Marker)":"大地摇动","Flare Breath":"核爆吐息","Flare Star":"耀星",Flatten:"夷为平地",Gigaflare:"十亿核爆","2x Gust Adds":"2x悲风出现","3x Gust Adds":"3x悲风出现","MF Pepperoni":"百万核爆放粑粑","MF Share":"百万核爆分摊","MF Spread":"百万核爆分散","MF Tower":"百万核爆踩塔","Megaflare Dive":"百万核爆冲","Megaflare(?! Dive)":"百万核爆","(?<! )Pain Add":"苦痛出现","Rage Of Bahamut":"龙神咆哮","Shadow Add":"怨影出现","(?<! )Sin Add":"罪恶出现","2x Sin Adds":"2x罪恶出现","Storm Add":"怒雨出现","Tempest Wing Tethers":"风暴之翼连线","Tempest Wing(?! Tethers)":"风暴之翼",Teraflare:"万亿核爆"}},{locale:"tc",replaceSync:{"Bahamut Prime":"至尊巴哈姆特","The Storm of Meracydia":"美拉西迪亞的怒雨"},replaceText:{"Akh Morn":"死亡輪迴","(?<! )Blood Add":"血仇出現","Blood, Pain Adds":"血仇, 苦痛出現","1x Dark Aether Orb":"1x暗以太","Dark Aether Orbs":"暗以太","Double Dive":"雙重俯衝","Earth Shaker Marker":"大地搖動點名","Earth Shaker(?! Marker)":"大地搖動","Flare Breath":"火光吐息","Flare Star":"耀星",Flatten:"夷為平地",Gigaflare:"十億火光","2x Gust Adds":"2x悲風出現","3x Gust Adds":"3x悲風出現","MF Pepperoni":"百萬火光","MF Share":"百萬火光","MF Spread":"百萬火光","MF Tower":"百萬火光","Megaflare Dive":"百萬火光衝","Megaflare(?! Dive)":"百萬火光","(?<! )Pain Add":"苦痛出現","Rage Of Bahamut":"龍神咆哮","Shadow Add":"怨影出現","(?<! )Sin Add":"罪惡出現","2x Sin Adds":"2x罪惡出現","Storm Add":"怒雨出現","Tempest Wing Tethers":"風暴之翼連線","Tempest Wing(?! Tethers)":"風暴之翼",Teraflare:"億萬火光"}},{locale:"ko",replaceSync:{"Bahamut Prime":"바하무트 프라임","The Storm of Meracydia":"메라시디아의 폭풍"},replaceText:{"Akh Morn":"아크 몬","Blood, Pain Adds":"선혈, 고통 쫄","Blood Add":"선혈 쫄","Sin Add(s)?":"원죄 쫄","(?<! )Pain Add":"고통 쫄","Storm Add":"폭풍 쫄","Shadow Add":"그림자 쫄","Gust Add(s)?":"돌풍 쫄","Dark Aether Orb(s)?":"어둠의 에테르 구슬","Double Dive":"이중 강하","Earth Shaker":"요동치는 대지","Flare Breath":"타오르는 숨결","Flare Star":"타오르는 별",Flatten:"짓뭉개기",Gigaflare:"기가플레어","Megaflare(?! Dive)":"메가플레어","Megaflare Dive":"메가플레어 다이브","MF Pepperoni":"메가플레어 원형 장판","MF Share":"메가플레어 쉐어","MF Spread":"메가플레어 산개","MF Tower(\\(s\\))?":"메가플레어 기둥",Marker:"징",Tethers:"선","Rage Of Bahamut":"용신의 포효","Tempest Wing":"폭풍우 날개",Teraflare:"테라플레어"}}]},t13_default=triggerSet;__add("02-arr/raid/t13.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
7.0 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" } window 7,10
15.1 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" } window 80,80
18.8 "MF Spread" #Ability { id: "BB0", source: "Bahamut Prime" }
20.5 "MF Pepperoni" #Ability { id: "BB1", source: "Bahamut Prime" }
22.6 "MF Share" Ability { id: "BB2", source: "Bahamut Prime" }
25.1 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" } window 10,5
33.1 "Flatten" Ability { id: "BAE", source: "Bahamut Prime" } window 30,30
35.2 "Flare Breath x3" duration 4
45.4 "Earth Shaker Marker"
50.4 "Earth Shaker x3" duration 4
56.6 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
64.7 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" } window 80,80
68.4 "MF Spread"
70.1 "MF Pepperoni"
72.2 "MF Share"
74.7 "Flare Breath"
82.7 "Flatten"
84.8 "Flare Breath x3"
95.0 "Earth Shaker Marker"
100.0 "Earth Shaker x3"
195.0 "--sync--" StartsUsing { id: "BB9", source: "Bahamut Prime" } window 200,0
200.0 "Gigaflare" Ability { id: "BB9", source: "Bahamut Prime" } window 200,5
203.0 "Shadow Add (N)"
212.3 "Flare Star" Ability { id: "BBB", source: "Bahamut Prime" }
214.1 "(1x Dark Aether Orb)"
220.5 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
226.6 "(3x Dark Aether Orbs)"
234.5 "Flatten" Ability { id: "BAE", source: "Bahamut Prime" }
237.8 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
238.4 "(3x Dark Aether Orbs)"
252.8 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
256.0 "MF Spread"
258.0 "MF Pepperoni"
260.3 "MF Share"
261.9 "MF Tower" Ability { id: "BB3", source: "Bahamut Prime" }
263.0 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
269.1 "Rage Of Bahamut" Ability { id: "BBD", source: "Bahamut Prime" }
270.1 "Shadow Add (SW)"
278.3 "Flare Star" Ability { id: "BBB", source: "Bahamut Prime" }
280.1 "(3x Dark Aether Orbs)"
286.5 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
292.1 "(3x Dark Aether Orbs)"
300.5 "Flatten" Ability { id: "BAE", source: "Bahamut Prime" }
303.8 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
304.6 "(2x Dark Aether Orbs)"
318.8 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
322.0 "MF Spread"
324.0 "MF Pepperoni"
326.3 "MF Share"
327.9 "MF Tower" Ability { id: "BB3", source: "Bahamut Prime" }
329.0 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
335.1 "Rage Of Bahamut" Ability { id: "BBD", source: "Bahamut Prime" }
336.1 "Shadow Add (SE)"
344.3 "Flare Star" Ability { id: "BBB", source: "Bahamut Prime" }
346.1 "(3x Dark Aether Orbs)"
352.5 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
358.1 "(3x Dark Aether Orbs)"
366.5 "Flatten" Ability { id: "BAE", source: "Bahamut Prime" }
369.8 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
370.6 "(2x Dark Aether Orbs)"
384.8 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
388.0 "MF Spread"
390.0 "MF Pepperoni"
392.3 "MF Share"
393.9 "MF Tower" Ability { id: "BB3", source: "Bahamut Prime" }
395.0 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
401.1 "Rage Of Bahamut" Ability { id: "BBD", source: "Bahamut Prime" }
402.1 "Shadow Add"
410.3 "Flare Star" Ability { id: "BBB", source: "Bahamut Prime" } window 50,50 jump 344.3
412.1 "(3x Dark Aether Orbs)"
418.5 "Flare Breath"
424.1 "(3x Dark Aether Orbs)"
432.5 "Flatten"
435.8 "Flare Breath"
436.6 "(2x Dark Aether Orbs)"
450.8 "Megaflare"
454.0 "MF Spread"
456.0 "MF Pepperoni"
458.3 "MF Share"
459.9 "MF Tower"
461.0 "Flare Breath"
467.1 "Rage Of Bahamut"
495.0 "--sync--" StartsUsing { id: "BB9", source: "Bahamut Prime" } window 290,0
500.0 "Gigaflare" Ability { id: "BB9", source: "Bahamut Prime" }
505.4 "--sync--" Ability { id: "BBE", source: "Bahamut Prime" }
508.5 "--sync--" Ability { id: "BBF", source: "Bahamut Prime" }
514.7 "Megaflare Dive" Ability { id: "BC0", source: "Bahamut Prime" }
516.6 "Double Dive" Ability { id: "BC8", source: "The Storm of Meracydia" }
517.8 "--sync--" Ability { id: "BBE", source: "Bahamut Prime" }
518.7 "MF Spread"
520.9 "MF Pepperoni"
523.0 "MF Share"
525.1 "Blood, Pain Adds (E/W)"
545.5 "3x Gust Adds"
571.2 "2x Sin Adds (N/S)"
599.7 "--sync--" Ability { id: "BBF", source: "Bahamut Prime" }
605.8 "Megaflare Dive" Ability { id: "BC0", source: "Bahamut Prime" }
607.7 "Double Dive" Ability { id: "BC8", source: "The Storm of Meracydia" }
608.9 "--sync--" Ability { id: "BBE", source: "Bahamut Prime" }
609.8 "MF Spread"
612.0 "MF Pepperoni"
614.1 "MF Share"
620.3 "Storm Add (Center)"
631.1 "Blood Add (N)"
641.1 "2x Gust Adds (S)"
651.6 "Sin Add (E)"
672.2 "Pain Add (W)"
692.8 "--sync--" Ability { id: "BBF", source: "Bahamut Prime" }
698.9 "Megaflare Dive" Ability { id: "BC0", source: "Bahamut Prime" }
702.1 "--sync--" Ability { id: "BBE", source: "Bahamut Prime" }
702.9 "MF Spread"
705.1 "MF Pepperoni"
707.2 "MF Share"
725.4 "Teraflare" Ability { id: "BC1", source: "Bahamut Prime" } window 700,700
735.6 "--sync--" Ability { id: "BBE", source: "Bahamut Prime" }
737.8 "--sync--" Ability { id: "BBF", source: "Bahamut Prime" }
745.1 "Akh Morn x2" Ability { id: "BC2", source: "Bahamut Prime" } duration 2.1 window 40,40
759.5 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
764.6 "MF Pepperoni"
766.6 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
767.3 "MF Share" Ability { id: "BB2", source: "Bahamut Prime" }
767.9 "--sync--" Ability { id: "C89", source: "Bahamut Prime" } # Tempest Wing Gust?
768.6 "MF Tower(s)" Ability { id: "BB3", source: "Bahamut Prime" }
781.7 "Earth Shaker Marker"
786.7 "Earth Shaker x3" duration 4
787.7 "Tempest Wing Tethers"
793.7 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
794.9 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
795.9 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
807.1 "Akh Morn x3" Ability { id: "BC2", source: "Bahamut Prime" } duration 3.1 window 40,40
822.3 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
827.4 "MF Pepperoni"
829.4 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
830.1 "MF Share" Ability { id: "BB2", source: "Bahamut Prime" }
830.7 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
831.4 "MF Tower(s)" Ability { id: "BB3", source: "Bahamut Prime" }
844.5 "Earth Shaker Marker"
849.5 "Earth Shaker x3" duration 4
850.5 "Tempest Wing Tethers"
856.5 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
857.7 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
858.7 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
871.4 "Gigaflare" Ability { id: "BB9", source: "Bahamut Prime" } window 100,100
880.8 "Akh Morn x4" Ability { id: "BC2", source: "Bahamut Prime" } duration 4.1 window 40,40
897.2 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
902.3 "MF Pepperoni"
904.3 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
905.0 "MF Share" Ability { id: "BB2", source: "Bahamut Prime" }
905.6 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
906.3 "MF Tower(s)" Ability { id: "BB3", source: "Bahamut Prime" }
919.4 "Earth Shaker Marker"
924.4 "Earth Shaker x3" duration 4
925.4 "Tempest Wing Tethers"
931.4 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
932.6 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
933.6 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
944.8 "Akh Morn x5" Ability { id: "BC2", source: "Bahamut Prime" } duration 5.1 window 40,40
962.2 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
967.3 "MF Pepperoni"
969.3 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
970.0 "MF Share" Ability { id: "BB2", source: "Bahamut Prime" }
970.6 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
971.3 "MF Tower(s)" Ability { id: "BB3", source: "Bahamut Prime" }
984.4 "Earth Shaker Marker"
989.4 "Earth Shaker x3" duration 4
990.4 "Tempest Wing Tethers"
996.4 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
997.6 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
998.6 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
1011.3 "Gigaflare" Ability { id: "BB9", source: "Bahamut Prime" } window 100,100
1020.7 "Akh Morn x6" Ability { id: "BC2", source: "Bahamut Prime" } duration 6.1 window 40,40
1039.1 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
1044.2 "MF Pepperoni"
1046.2 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
1046.9 "MF Share" Ability { id: "BB2", source: "Bahamut Prime" }
1047.5 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
1048.2 "MF Tower(s)" Ability { id: "BB3", source: "Bahamut Prime" }
1061.3 "Earth Shaker Marker"
1066.3 "Earth Shaker x3" duration 4
1067.3 "Tempest Wing Tethers"
1073.3 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
1074.5 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
1075.5 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
1086.7 "Akh Morn x7" Ability { id: "BC2", source: "Bahamut Prime" } duration 7.1 window 40,40
1106.1 "Megaflare" Ability { id: "BAF", source: "Bahamut Prime" }
1111.2 "MF Pepperoni"
1113.2 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
1113.9 "MF Share" Ability { id: "BB2", source: "Bahamut Prime" }
1114.5 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
1115.2 "MF Tower(s)" Ability { id: "BB3", source: "Bahamut Prime" }
1128.3 "Earth Shaker Marker"
1133.3 "Earth Shaker x3" duration 4
1134.3 "Tempest Wing Tethers"
1140.3 "Tempest Wing" Ability { id: "BC4", source: "Bahamut Prime" }
1141.5 "--sync--" Ability { id: "C89", source: "Bahamut Prime" }
1142.5 "Flare Breath" Ability { id: "BAD", source: "Bahamut Prime" }
1155.2 "Gigaflare" Ability { id: "BB9", source: "Bahamut Prime" } window 100,100
2000.0 "--sync--" StartsUsing { id: "BBA", source: "Bahamut Prime" } window 2000,2000
2010.0 "Gigaflare Enrage"
2025.2 "Gigaflare Enrage"
2037.4 "Gigaflare Enrage"`);__add("02-arr/raid/t13.ts",t13_default);})();
