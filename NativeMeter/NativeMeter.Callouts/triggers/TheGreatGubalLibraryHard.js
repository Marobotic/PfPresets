(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheGreatGubalLibraryHard",zoneId:zone_id_default.TheGreatGubalLibraryHard,timelineFile:"gubal_library_hard.txt",timelineTriggers:[{id:"Gubal Hard Triclip",regex:/Triclip/,beforeSeconds:5,response:Responses.tankBuster()},{id:"Gubal Hard Searing Wind",regex:/Searing Wind/,beforeSeconds:5,response:Responses.tankCleave()},{id:"Gubal Hard Properties of Darkness",regex:/Darkness \(buster\)/,beforeSeconds:5,response:Responses.tankBuster()}],triggers:[{id:"Gubal Hard Bibliocide",type:"StartsUsing",netRegex:{id:"1945",source:"Liquid Flame",capture:!1},response:Responses.aoe()},{id:"Gubal Hard Ferrofluid",type:"HeadMarker",netRegex:{id:["0030","0031"]},condition:(data,matches)=>data.me===matches.target||matches.targetId.startsWith("4"),preRun:(data,matches)=>{data.markers??(data.markers=[]),data.markers.push(matches.id)},infoText:(data,_matches,output)=>{if(data.markers?.length===2){let sameMarkers=data.markers[0]===data.markers[1];return delete data.markers,sameMarkers?output.closeToBoss():output.awayFromBoss()}},outputStrings:{closeToBoss:{en:"Close to boss",de:"Nahe zum Boss",fr:"Rapprochez-vous du boss",ja:"ボスに近づく",cn:"靠近boss",ko:"보스와 가까이 서기",tc:"靠近boss"},awayFromBoss:{en:"Away from boss",de:"Weg vom Boss",fr:"Éloignez-vous du boss",ja:"ボスから離れる",cn:"远离boss",ko:"보스와 떨어지기",tc:"遠離boss"}}},{id:"Gubal Hard Slosh",type:"Tether",netRegex:{id:"0039",source:"Liquid Flame"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from boss",de:"Weg vom Boss",fr:"Éloignez-vous du boss",ja:"ボスから離れる",cn:"远离boss",ko:"멀어지기",tc:"遠離boss"}}},{id:"Gubal Hard Sunseal",type:"GainsEffect",netRegex:{effectId:"46F"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in red",de:"Im Roten stehen",fr:"Placez-vous dans le rouge",ja:"赤色に入る",cn:"站在红色",ko:"빨강장판에 서기",tc:"站在紅色"}}},{id:"Gubal Hard Moonseal",type:"GainsEffect",netRegex:{effectId:"470"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in blue",de:"Im Blauen stehen",fr:"Placez-vous dans le bleu",ja:"青色に入る",cn:"站在蓝色",ko:"파랑장판에 서기",tc:"站在藍色"}}},{id:"Gubal Hard Condensed Libra",type:"StartsUsing",netRegex:{id:"198D",source:"Mechanoscribe",capture:!1},infoText:(data,_matches,output)=>{if(data.CanSilence())return output.interruptMechanoscribe();if(data.CanStun())return output.stunMechanoscribe()},outputStrings:{interruptMechanoscribe:{en:"Interrupt Mechanoscribe",de:"unterbreche Mechanoscholar",fr:"Interrompez le Mécano-scribe",ja:"沈黙：メカノスクライブ",cn:"打断人偶",ko:"기계 서기 차단",tc:"打斷人偶"},stunMechanoscribe:{en:"Stun Mechanoscribe",de:"betäube Mechanoscholar",fr:"Étourdissez le Mécano-scribe",ja:"スタン：メカノスクライブ",cn:"眩晕人偶",ko:"기계 서기 기절",tc:"眩暈人偶"}}},{id:"Gubal Hard Properties of Quakes",type:"StartsUsing",netRegex:{id:"1956",source:"Strix",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in light circle",de:"Im hellen Kreis stehen",fr:"Placez-vous dans le cercle blanc",ja:"白い輪に入る",cn:"去白色区域",ko:"빛 장판으로",tc:"去白色區域"}}},{id:"Gubal Hard Properties of Tornadoes",type:"StartsUsing",netRegex:{id:"1957",source:"Strix",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in dark circle",de:"Im dunklen Kreis stehen",fr:"Placez-vous dans le cercle noir",ja:"黒い輪に入る",cn:"去黑色区域",ko:"어둠 장판으로",tc:"去黑色區域"}}},{id:"Gubal Hard Properties of Imps",type:"StartsUsing",netRegex:{id:"1959",source:"Strix",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Cleanse in green circle",de:"Im grünen Kreis reinigen",fr:"Purifiez-vous dans le cercle vert",ja:"緑の輪に入る",cn:"去绿色区域",ko:"초록 장판으로",tc:"去綠色區域"}}},{id:"Gubal Hard Properties of Thunder",type:"StartsUsing",netRegex:{id:"195A",source:"Strix",capture:!1},response:Responses.spread()},{id:"Gubal Hard Properties of Darkness II",type:"StartsUsing",netRegex:{id:"1955",source:"Strix",capture:!1},response:Responses.aoe()},{id:"Gubal Hard Ecliptic Meteor",type:"StartsUsing",netRegex:{id:"195D",source:"Behemoth Ward",capture:!1},delaySeconds:14,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hide behind boulder",de:"Hinter dem Brocken verstecken",fr:"Cachez-vous derrière le rocher",ja:"メテオの後ろに",cn:"站在陨石后",ko:"운석 뒤에 숨기",tc:"站在隕石後"}}}],timelineReplace:[{locale:"de",replaceSync:{"Behemoth Ward":"Buch-Behemoth","Demon of the Tome":"Bücherdämon","Liquid Flame":"flüssig(?:e|er|es|en) Flamme",Mechanoscribe:"Mechanoscholar",Meteor:"Meteor","Middle Shelf Tome":"Pappband",Strix:"Strix","The Astrology and Astromancy Camera":"Astrologische und Astronomische Gewölbe","The Hall of Magicks":"Halle der Magie","The Rare Tomes Room":"Abteilung für seltene Schriften","Top Shelf Tome":"Prachtband"},replaceText:{"\\(buster\\)":"(Tankbuster)",Bibliocide:"Bibliozid","Book Drop":"Buch fällt","Check Out":"Anthologie",Discontinue:"Druck einstellen","Ecliptic Meteor":"Ekliptik-Meteor",Folio:"Foliant","Form Shift":"Formwechsel","Frightful Roar":"Furchtbares Brüllen","Hand/Tornado":"Hand/Tornado",Issue:"Publizieren",Magnetism:"Magnetismus","Meteor Impact":"Meteoreinschlag","Properties Of Darkness":"Theorie der Dunkelung","Properties Of Imps":"Über Flusskobolde","Properties Of Quakes":"Theorie des Seisga","Properties Of Thunder III":"Theorie des Blitzga","Properties Of Tornados":"Theorie des Tornado","Quakes/Tornados":"Seisga/Tornados",Repel:"Abstoßung","Sea Of Flames":"Flammenmeer","Seal Of Night And Day":"Siegel","Searing Wind":"Versengen",Slosh:"Durchbläuen",Triclip:"Dreischnitt"}},{locale:"fr",replaceSync:{"Behemoth Ward":"Béhémoth conjuré","Demon of the Tome":"Démon du Tome","Liquid Flame":"Flamme liquide",Mechanoscribe:"Mécano-scribe",Meteor:"Météore","Middle Shelf Tome":"Livre broché",Strix:"Strix","The Astrology and Astromancy Camera":"dôme d'astrologie et d'astromancie","The Hall of Magicks":"puits des magies","The Rare Tomes Room":"dôme des manuscrits rares","Top Shelf Tome":"Livre relié"},replaceText:{"\\?":" ?",Bibliocide:"Bibliocide","Book Drop":"Laché de livre","Check Out":"Anthologie",Discontinue:"Arrêt de publication","Ecliptic Meteor":"Météore écliptique",Folio:"Réimpression","Form Shift":"Glissement de posture","Frightful Roar":"Rugissement effroyable","Hand/Tornado":"Main/Tornade",Issue:"Publication","Magnetism/Repel":"Attraction/Répulsion","Meteor Impact":"Impact de météore","Properties Of Darkness II":"Propriétés d'Extra Obscurité","Properties Of Darkness(?! II)":"Propriétés d'Obscurité","Properties Of Imps":"Propriétés de Coup du kappa","Properties Of Quakes":"Propriétés de Méga Séisme","Properties Of Thunder III":"Propriétés de Méga Foudre","Properties Of Tornados":"Propriétés de Tornade","Quakes/Tornados":"Séismes/Tornades","Sea Of Flames":"Mer de flammes","Seal Of Night And Day":"Gravure","Searing Wind":"Carbonisation",Slosh:"Ruée",Triclip:"Triclip"}},{locale:"ja",replaceSync:{"Behemoth Ward":"ベヒーモス・ワード","Demon of the Tome":"デモン・オブ・トーム","Liquid Flame":"リクイドフレイム",Mechanoscribe:"メカノスクライブ",Meteor:"メテオ","Middle Shelf Tome":"並製本",Strix:"ストリックス","The Astrology and Astromancy Camera":"占星学研究室","The Hall of Magicks":"魔書の翼廊","The Rare Tomes Room":"思想稀覯書庫","Top Shelf Tome":"上製本"},replaceText:{"\\(buster\\)":"(バスター)",Bibliocide:"火炎","Book Drop":"本落下","Check Out":"選書",Discontinue:"廃刊","Ecliptic Meteor":"エクリプスメテオ",Folio:"重版","Form Shift":"演武","Frightful Roar":"フライトフルロア","Hand/Tornado":"手/竜卷",Issue:"刊行",Magnetism:"磁力","Meteor Impact":"メテオインパクト","Properties Of Darkness II":"ダークラの章","Properties Of Darkness(?! II)":"ダークの章","Properties Of Imps":"カッパの章","Properties Of Quakes":"クエイガの章","Properties Of Thunder III":"サンダガの章","Properties Of Tornados":"トルネドの章","Quakes/Tornados":"クエイガの章/トルネドの章",Repel:"反発","Sea Of Flames":"シー・オブ・フレイム","Seal Of Night And Day":"刻印","Searing Wind":"熱風",Slosh:"突進",Triclip:"トライクリップ"}},{locale:"cn",replaceSync:{"Behemoth Ward":"贝希摩斯护卫","Demon of the Tome":"书中恶魔","Liquid Flame":"液态火焰",Mechanoscribe:"自走人偶抄写员",Meteor:"陨石","Middle Shelf Tome":"平装本",Strix:"博学林鸮","The Astrology and Astromancy Camera":"占星学研究室","The Hall of Magicks":"魔书翼廊","The Rare Tomes Room":"思想珍秘书库","Top Shelf Tome":"精装本"},replaceText:{"\\?":" ?",Bibliocide:"焚书","Book Drop":"书落下","Check Out":"选集",Discontinue:"停刊","Ecliptic Meteor":"黄道陨石",Folio:"再版","Form Shift":"演武","Frightful Roar":"骇人嚎叫","Hand/Tornado":"手/龙卷",Issue:"发行","Magnetism/Repel":"磁力/相斥","Meteor Impact":"陨石冲击","Properties Of Darkness II":"昏暗之章","Properties Of Darkness(?! II)":"黑暗之章","Properties Of Imps":"河童之章","Properties Of Quakes":"爆震之章","Properties Of Thunder III":"暴雷之章","Properties Of Tornados":"龙卷之章","Quakes/Tornados":"爆震/龙卷","Sea Of Flames":"火海","Seal Of Night And Day":"刻印","Searing Wind":"热风",Slosh:"突进",Triclip:"三连爪"}},{locale:"tc",replaceSync:{"Behemoth Ward":"凶惡巨獸護衛","Demon of the Tome":"書中惡魔","Liquid Flame":"液態火焰",Mechanoscribe:"自走人偶抄寫員",Meteor:"隕石","Middle Shelf Tome":"平裝本",Strix:"博學林鴞","The Astrology and Astromancy Camera":"占星學研究室","The Hall of Magicks":"魔書翼廊","The Rare Tomes Room":"思想珍秘書庫","Top Shelf Tome":"精裝本"},replaceText:{"\\?":" ?",Bibliocide:"烈火","Book Drop":"發行","Check Out":"選集",Discontinue:"停刊","Ecliptic Meteor":"黃道隕石",Folio:"再版","Form Shift":"演武","Frightful Roar":"駭人嚎叫","Hand/Tornado":"手/龍捲",Issue:"發行","Magnetism/Repel":"磁力/相斥","Meteor Impact":"隕石衝擊","Properties Of Darkness II":"昏暗之章","Properties Of Darkness(?! II)":"黑暗之章","Properties Of Imps":"河童之章","Properties Of Quakes":"爆震之章","Properties Of Thunder III":"大雷電之章","Properties Of Tornados":"龍捲風之章","Quakes/Tornados":"爆震/龍捲風","Sea Of Flames":"火海","Seal Of Night And Day":"刻印","Searing Wind":"熱風",Slosh:"突進",Triclip:"三連爪"}},{locale:"ko",replaceSync:{"Behemoth Ward":"고서의 베히모스","Demon of the Tome":"고서의 악마","Liquid Flame":"액체 불꽃",Mechanoscribe:"기계 서기",Meteor:"메테오","Middle Shelf Tome":"문고본",Strix:"스트릭스","The Astrology and Astromancy Camera":"점성학 연구실","The Hall of Magicks":"악마서 복도","The Rare Tomes Room":"사상희귀서고","Top Shelf Tome":"양장본"},replaceText:{Bibliocide:"화염","Book Drop":"책 떨어짐","Check Out":"도서 선정",Discontinue:"폐간","Ecliptic Meteor":"황도 메테오",Folio:"증쇄","Form Shift":"연무","Frightful Roar":"끔찍한 포효","Hand/Tornado":"손/토네이도",Issue:"간행",Magnetism:"자력","Meteor Impact":"운석 낙하","Properties Of Darkness":"다크의 장","Properties Of Imps":"물요정의 장","Properties Of Quakes":"퀘이가의 장","Properties Of Thunder III":"선더가의 장","Properties Of Tornados":"토네이도의 장",Repel:"반발","Sea Of Flames":"화염의 바다","Seal Of Night And Day":"각인","Searing Wind":"열풍",Slosh:"돌진",Triclip:"삼단베기","Quakes/Tornados":"퀘이가/토네이도"}}]},gubal_library_hard_default=triggerSet;__add("03-hw/dungeon/gubal_library_hard.txt",`hideall "--Reset--"
hideall "--sync--"
0 "--sync--" SystemLogMessage { id: "7DC", param1: "657" }
6.1 "Triclip" Ability { id: "193A", source: "Demon of the Tome" } window 6.1,5
17.3 "Folio" Ability { id: "193C", source: "Demon of the Tome" }
23.4 "--sync--" Ability { id: "193D", source: "Top Shelf Tome" }
24.0 "Book Drop" Ability { id: "193E", source: "Top Shelf Tome" }
29.5 "Triclip" Ability { id: "193A", source: "Demon of the Tome" } window 15,15
38.7 "Folio" Ability { id: "193C", source: "Demon of the Tome" }
44.8 "--sync--" Ability { id: "193D", source: "Top Shelf Tome" }
45.4 "Book Drop" Ability { id: "193E", source: "Top Shelf Tome" }
47.0 "Issue" Ability { id: "193F", source: "Middle Shelf Tome" } window 15,15
52.6 "Discontinue" Ability { id: "1940", source: "Middle Shelf Tome" }
58.3 "Frightful Roar" Ability { id: "193B", source: "Demon of the Tome" }
63.5 "Triclip" Ability { id: "193A", source: "Demon of the Tome" } window 15,15
71.5 "Folio" Ability { id: "193C", source: "Demon of the Tome" }
77.6 "Issue"
82.2 "Discontinue"
83.6 "Issue"
84.2 "Discontinue x3"
102.7 "Triclip" Ability { id: "193A", source: "Demon of the Tome" } window 15,15
111.9 "Folio" Ability { id: "193C", source: "Demon of the Tome" }
118.0 "--sync--" Ability { id: "193D", source: "Top Shelf Tome" }
118.6 "Book Drop" Ability { id: "193E", source: "Top Shelf Tome" }
120.2 "Issue" Ability { id: "193F", source: "Middle Shelf Tome" } window 15,15
125.8 "Discontinue" Ability { id: "1940", source: "Middle Shelf Tome" }
131.5 "Frightful Roar" Ability { id: "193B", source: "Demon of the Tome" }
136.7 "Triclip" Ability { id: "193A", source: "Demon of the Tome" }
144.7 "Folio" Ability { id: "193C", source: "Demon of the Tome" }
150.8 "Issue"
155.4 "Discontinue"
156.8 "Issue"
157.4 "Discontinue x3"
175.9 "Triclip" Ability { id: "193A", source: "Demon of the Tome" } window 15,15 jump 102.7
185.1 "Folio"
191.8 "Book Drop"
193.4 "Issue"
199.0 "Discontinue"
204.7 "Frightful Roar"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "658" } window 1000,0
1007.3 "Searing Wind" Ability { id: "1944", source: "Liquid Flame" } window 7.3,5
1014.3 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" }
1025.7 "Sea Of Flames x3"
1030.5 "Slosh" Ability { id: "1947", source: "Liquid Flame" } window 10,10
1034.6 "Searing Wind" Ability { id: "1944", source: "Liquid Flame" }
1042.7 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" }
1054.3 "--sync--" GainsEffect { effectId: '2FF' } window 54,20 jump 1100 # Chiromorph
1054.3 "--sync--" GainsEffect { effectId: '300' } window 54,20 jump 1200 # Anemomorph
1054.3 "Hand/Tornado?"
1100.0 "--sync--" # No actual sync; this is a jump destination
1108.4 "Seal Of Night And Day" Ability { id: "1949", source: "Liquid Flame" } window 10,10
1112.5 "Searing Wind" Ability { id: "1948", source: "Liquid Flame" }
1116.4 "Searing Wind" Ability { id: "1948", source: "Liquid Flame" }
1126.5 "Seal Of Night And Day" Ability { id: "1949", source: "Liquid Flame" } window 10,10
1130.6 "Searing Wind" Ability { id: "1948", source: "Liquid Flame" }
1134.7 "Searing Wind" Ability { id: "1948", source: "Liquid Flame" }
1138.9 "Searing Wind" Ability { id: "1948", source: "Liquid Flame" }
1149.1 "--sync--" GainsEffect { effectId: '300' } window 49,20 jump 1200 # jump to ignore phantom line
1149.1 "Form Shift"
1200.0 "--sync--" # No actual sync; this is a jump destination
1204.5 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" } window 10,10
1215.4 "Magnetism/Repel?" Ability { id: "194[CD]", source: "Liquid Flame" }
1226.9 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" }
1237.8 "Magnetism/Repel" Ability { id: "194[CD]", source: "Liquid Flame" }
1246.1 "--sync--" GainsEffect { effectId: '2FF' } window 46,20 jump 1100 # jump to ignore phantom line
1246.1 "Form Shift"
1300.0 "--sync--" GainsEffect { effectId: '2FE' } window 200,10 # no phantom line problem here
1307.5 "Searing Wind" Ability { id: "1944", source: "Liquid Flame" } window 10,20
1314.7 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" }
1326.0 "Sea Of Flames x3"
1331.3 "Slosh" Ability { id: "1947", source: "Liquid Flame" } window 10,10
1335.5 "Searing Wind" Ability { id: "1944", source: "Liquid Flame" }
1343.8 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" }
1355.2 "Searing Wind" Ability { id: "1944", source: "Liquid Flame" } window 10,20
1362.4 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" }
1373.8 "Sea Of Flames x3"
1379.0 "Slosh" Ability { id: "1947", source: "Liquid Flame" } window 10,10
1383.2 "Searing Wind" Ability { id: "1944", source: "Liquid Flame" }
1391.5 "Bibliocide" Ability { id: "1945", source: "Liquid Flame" } jump 1343.8
1402.9 "Searing Wind"
1410.1 "Bibliocide"
1421.4 "Sea Of Flames x3"
1426.7 "Slosh"
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "706" } window 2000,5
2009.2 "Check Out" Ability { id: "194E", source: "Strix" } window 9.2,10
2017.5 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2029.6 "Properties Of Quakes" Ability { id: "1956", source: "Strix" }
2033.8 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2040.1 "Check Out" Ability { id: "194E", source: "Strix" } window 10,10
2048.4 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2056.7 "Properties Of Darkness II" Ability { id: "1955", source: "Strix" }
2069.9 "Properties Of Tornados" Ability { id: "1957", source: "Strix" }
2074.2 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2082.4 "Properties Of Imps" Ability { id: "1959", source: "Strix" } window 30,30
2085.5 "Properties Of Darkness" Ability { id: "1954", source: "Strix" }
2094.7 "Properties Of Thunder III" Ability { id: "195A", source: "Strix" }
2109.2 "Check Out" Ability { id: "194E", source: "Strix" }
2125.6 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2126.1 "--sync--" Ability { id: "1A6A", source: "Meteor" }
2126.7 "Meteor Impact" Ability { id: "195E", source: "Behemoth Ward" }
2133.8 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2135.1 "--sync--" Ability { id: "1A6A", source: "Meteor" }
2135.6 "Meteor Impact" Ability { id: "195E", source: "Behemoth Ward" }
2143.7 "Ecliptic Meteor" Ability { id: "195D", source: "Behemoth Ward" }
2144.7 "--sync--" Ability { id: "195C", source: "Behemoth Ward" }
2155.0 "Check Out" Ability { id: "194E", source: "Strix" } window 20,20
2172.3 "Quakes/Tornados" Ability { id: "195[67]", source: "Strix" }
2178.6 "Properties Of Darkness II" Ability { id: "1955", source: "Strix" }
2181.8 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2188.1 "Properties Of Imps" Ability { id: "1959", source: "Strix" } window 30,25
2196.3 "Properties Of Thunder III" Ability { id: "195A", source: "Strix" }
2203.5 "Properties Of Darkness II" Ability { id: "1955", source: "Strix" }
2207.7 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2214.9 "Check Out" Ability { id: "194E", source: "Strix" } window 20,20
2232.3 "Quakes/Tornados" Ability { id: "195[67]", source: "Strix" }
2238.6 "Properties Of Darkness II" Ability { id: "1955", source: "Strix" }
2241.8 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" }
2248.1 "Properties Of Imps" Ability { id: "1959", source: "Strix" } window 30,25
2256.3 "Properties Of Thunder III" Ability { id: "195A", source: "Strix" }
2263.5 "Properties Of Darkness II" Ability { id: "1955", source: "Strix" }
2267.7 "Properties Of Darkness (buster)" Ability { id: "1954", source: "Strix" } jump 2207.7
2274.9 "Check Out"
2292.2 "Quakes/Tornados"
2298.5 "Properties Of Darkness II"
2301.7 "Properties Of Darkness (buster)"
2308.0 "Properties Of Imps"`);__add("03-hw/dungeon/gubal_library_hard.ts",gubal_library_hard_default);})();
