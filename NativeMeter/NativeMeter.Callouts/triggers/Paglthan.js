(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"Paglthan",zoneId:zone_id_default.Paglthan,timelineFile:"paglthan.txt",timelineTriggers:[{id:"Paglthan Spike Flail",regex:/Spike Flail/,beforeSeconds:4,response:Responses.goSides()}],triggers:[{id:"Paglthan Critical Rip",type:"StartsUsing",netRegex:{id:"5C4E",source:"Amhuluk"},response:Responses.tankBuster()},{id:"Paglthan Electric Burst",type:"StartsUsing",netRegex:{id:"5C4D",source:"Amhuluk",capture:!1},response:Responses.aoe()},{id:"Paglthan Lightning Rod Gain",type:"GainsEffect",netRegex:{effectId:"A0E"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go to a lightning rod",de:"Geh zu einem Blitzableiter",fr:"Allez sur un paratonnerre",ja:"避雷針に円範囲を転嫁",cn:"把雷传给避雷针",ko:"장판 기둥에 넘기기",tc:"把雷傳給避雷針"}}},{id:"Paglthan Lightning Rod Lose",type:"LosesEffect",netRegex:{effectId:"A0E"},condition:conditions_default.targetIsYou(),response:Responses.goMiddle()},{id:"Paglthan Ballistic",type:"StartsUsing",netRegex:{id:"5C97",source:"Magitek Fortress",capture:!1},response:Responses.knockback()},{id:"Paglthan Defensive Reaction",type:"StartsUsing",netRegex:{id:"5C9E",source:"Magitek Core",capture:!1},response:Responses.aoe()},{id:"Paglthan Twisted Scream",type:"StartsUsing",netRegex:{id:"5B47",source:"Lunar Bahamut",capture:!1},response:Responses.aoe()},{id:"Paglthan Akh Morn",type:"HeadMarker",netRegex:{id:"005D"},response:Responses.stackMarkerOn()},{id:"Paglthan Mega Flare Spread",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Paglthan Mega Flare Move",type:"Ability",netRegex:{id:"5B4D",source:"Lunar Bahamut"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from circles",de:"Weg von den Kreisen",fr:"Éloignez-vous des cercles",ja:"円を避ける",cn:"远离圈圈",ko:"장판 피하기",tc:"遠離圈圈"}}},{id:"Paglthan Kan Rhai Marker",type:"HeadMarker",netRegex:{id:"0104"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kan Rhai on YOU",de:"Kan Rhai auf DIR",fr:"Kan Rhai sur VOUS",ja:"自分にカン・ラーイ",cn:"十字多段AoE点名",ko:"십자 장판 대상자",tc:"十字多段AOE點名"}}},{id:"Paglthan Kan Rhai Move",type:"Ability",netRegex:{id:"5B4F",source:"Lunar Bahamut",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from crosses",de:"Weg von dem Kreuz",fr:"Éloignez-vous des croix",ja:"十字から離れる",cn:"远离十字",ko:"십자 피하기",tc:"遠離十字"}}},{id:"Paglthan Lunar Flare Reset",type:"Ability",netRegex:{id:"5B49",source:"Lunar Bahamut",capture:!1},run:data=>data.lunarFlares=0},{id:"Paglthan Lunar Flare Collect",type:"StartsUsing",netRegex:{id:"5B4[AB]",source:"Lunar Bahamut",capture:!1},run:data=>data.lunarFlares=(data.lunarFlares??0)+1},{id:"Paglthan Lunar Flare",type:"StartsUsing",netRegex:{id:"5B4[AB]",source:"Lunar Bahamut",capture:!1},delaySeconds:.5,suppressSeconds:1,alertText:(data,_matches,output)=>{if(data.lunarFlares===5)return output.getOutsideBetweenCircles();if(data.lunarFlares===8)return output.getMiddle()},outputStrings:{getMiddle:{en:"Get Middle",de:"In die Mitte gehen",fr:"Allez au milieu",ja:"中心へ",cn:"中间",ko:"중앙으로",tc:"中間"},getOutsideBetweenCircles:{en:"Get Outside Between Circles",de:"Geh zum Rand zwichen den Kreisen",fr:"Allez à l'extérieur entre les cercles",ja:"外周の円の隙間へ",cn:"去外圈交接处",ko:"바깥 장판 사이로",tc:"去外圈交接處"}}},{id:"Paglthan Flatten",type:"StartsUsing",netRegex:{id:"5B58",source:"Lunar Bahamut"},response:Responses.tankBuster()},{id:"Paglthan Giga Flare",type:"StartsUsing",netRegex:{id:"5B57",source:"Lunar Bahamut",capture:!1},response:Responses.aoe()}],timelineReplace:[{locale:"de",replaceSync:{Amhuluk:"Amhuluk","Lunar Bahamut":"Luna-Bahamut","Magitek Fortress":"Magitek-Festung","Magitek Core":"Magitek-Reaktor",Sunseat:"Dämmergarten","The Gathering Ring":"Festplatz von Zolm'ak"},replaceText:{"\\(circles\\)":"(Kreise)","\\(explosions\\)":"(Explosionen)","--Levin orbs--":"--Elektrosphären--","Akh Morn":"Akh Morn","Big Burst":"Detonation","Critical Rip":"Kritischer Riss","Electric Burst":"Stromstoß",Flatten:"Einebnen",Gigaflare:"Gigaflare","Kan Rhai":"Kan Rhai","Lightning Bolt":"Blitzschlag","Lunar Flare":"Lunaflare","Megaflare(?! Dive)":"Megaflare","Megaflare Dive":"Megaflare-Sturz","Perigean Breath":"Perigäum-Atem","Spike Flail":"Dornendresche",Thundercall:"Donnerruf","Twisted Scream":"Verzerrtes Brüllen",Upburst:"Quantengravitation","Wide Blaster":"Weitwinkel-Blaster"}},{locale:"fr",replaceSync:{Amhuluk:"Amhuluk","Lunar Bahamut":"Luna-Bahamut","Magitek Fortress":"forteresse magitek","Magitek Core":"réacteur magitek",Sunseat:"Clos du Crépuscule","The Gathering Ring":"Autel de Zolm'ak"},replaceText:{"\\(circles\\)":"(cercles)","\\(explosions\\)":"(explosions)","--Levin orbs--":"--Orbes de foudre--","Akh Morn":"Akh Morn","Big Burst":"Grosse explosion","Critical Rip":"Griffure critique","Electric Burst":"Salve électrique",Flatten:"Compression",Gigaflare:"GigaBrasier","Kan Rhai":"Kan Rhai","Lightning Bolt":"Éclair de foudre","Lunar Flare":"LunaBrasier","Megaflare(?! Dive)":"MégaBrasier","Megaflare Dive":"Plongeon MégaBrasier","Perigean Breath":"Souffle de périgée","Spike Flail":"Fléau à pointes",Thundercall:"Drain fulminant","Twisted Scream":"Hurlement de l'Anomalie",Upburst:"Saillie","Wide Blaster":"Fulguration large"}},{locale:"ja",missingTranslations:!0,replaceSync:{Amhuluk:"アムルック","Lunar Bahamut":"ルナバハムート","Magitek Fortress":"魔導フォートレス","Magitek Core":"魔導コア",Sunseat:"黄昏の庭","The Gathering Ring":"ゾレマク祭場"},replaceText:{"Akh Morn":"アク・モーン","Big Burst":"大爆発","Critical Rip":"クリティカルリップ","Electric Burst":"エレクトリックバースト",Flatten:"フラッテン",Gigaflare:"ギガフレア","Kan Rhai":"カン・ラーイ","Lightning Bolt":"落雷","Lunar Flare":"ルナフレア","Megaflare(?! Dive)":"メガフレア","Megaflare Dive":"メガフレアダイブ","Perigean Breath":"ペリジアンブレス","Spike Flail":"スパイクフレイル",Thundercall:"招雷","Twisted Scream":"異形の咆哮",Upburst:"突出","Wide Blaster":"ワイドブラスター"}},{locale:"cn",replaceSync:{Amhuluk:"阿姆鲁克","Lunar Bahamut":"真月巴哈姆特","Magitek Fortress":"魔导要塞","Magitek Core":"魔导核心",Sunseat:"黄昏庭园","The Gathering Ring":"佐尔玛刻祭场"},replaceText:{"\\(circles\\)":"(预兆)","\\(explosions\\)":"(爆炸)","--Levin orbs--":"--电球--","Akh Morn":"死亡轮回","Big Burst":"大爆炸","Critical Rip":"暴击撕裂","Electric Burst":"电光爆发",Flatten:"夷为平地",Gigaflare:"十亿核爆","Kan Rhai":"天光交错","Lightning Bolt":"落雷","Lunar Flare":"真月核爆","Megaflare(?! Dive)":"百万核爆","Megaflare Dive":"百万核爆冲","Perigean Breath":"近地吐息","Spike Flail":"刃尾横扫",Thundercall:"招雷","Twisted Scream":"异形咆哮",Upburst:"顶起","Wide Blaster":"广域冲击波"}},{locale:"tc",replaceSync:{Amhuluk:"阿姆魯克","Lunar Bahamut":"真月巴哈姆特","Magitek Fortress":"魔導要塞","Magitek Core":"魔導核心",Sunseat:"黃昏庭園","The Gathering Ring":"佐爾瑪刻祭場"},replaceText:{"\\(circles\\)":"(預兆)","\\(explosions\\)":"(爆炸)","--Levin orbs--":"--電球--","Akh Morn":"死亡輪迴","Big Burst":"大爆炸","Critical Rip":"暴擊撕裂","Electric Burst":"電流爆裂",Flatten:"夷為平地",Gigaflare:"十億火光","Kan Rhai":"天光交錯","Lightning Bolt":"落雷","Lunar Flare":"真月火光","Megaflare(?! Dive)":"百萬火光","Megaflare Dive":"百萬火光衝","Perigean Breath":"近地吐息","Spike Flail":"刃尾橫掃",Thundercall:"招雷","Twisted Scream":"異形咆哮",Upburst:"頂起","Wide Blaster":"廣域衝擊波"}},{locale:"ko",replaceSync:{Amhuluk:"아물룩","Lunar Bahamut":"루나 바하무트","Magitek Fortress":"마도 요새","Magitek Core":"마도핵",Sunseat:"황혼의 뜰","The Gathering Ring":"졸마크 제단"},replaceText:{"\\(circles\\)":"원","\\(explosions\\)":"(폭발)","--Levin orbs--":"--번개 구슬--","Akh Morn":"아크 몬","Big Burst":"대폭발","Critical Rip":"찢어가르기","Electric Burst":"전하 폭발",Flatten:"압사",Gigaflare:"기가플레어","Kan Rhai":"칸 라이","Lightning Bolt":"번개 발생","Lunar Flare":"루나 플레어","Megaflare(?! Dive)":"메가플레어","Megaflare Dive":"메가플레어 다이브","Perigean Breath":"근지점 입김","Spike Flail":"가시 매타작",Thundercall:"초뢰","Twisted Scream":"기괴한 포효",Upburst:"돌출","Wide Blaster":"광범위 블래스터"}}]},paglthan_default=triggerSet;__add("05-shb/dungeon/paglthan.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "B7B" } window 0,1
12.6 "Critical Rip" Ability { id: "5C4E", source: "Amhuluk" } window 12.6,10
18.8 "--sync--" Ability { id: "5C51", source: "Amhuluk" }
30.2 "Lightning Bolt" Ability { id: "5C4B", source: "Amhuluk" }
31.0 "--sync--" Ability { id: "5C4C", source: "Amhuluk" }
36.8 "Electric Burst" Ability { id: "5C4D", source: "Amhuluk" }
48.0 "Thundercall" Ability { id: "5C50", source: "Amhuluk" } window 48,10
48.5 "--Levin orbs--"
61.3 "Wide Blaster" Ability { id: "60C5", source: "Amhuluk" } window 61.3,10
63.9 "Spike Flail" Ability { id: "5C4F", source: "Amhuluk" }
66.1 "--sync--" Ability { id: "5C51", source: "Amhuluk" }
77.6 "Lightning Bolt" Ability { id: "5C4B", source: "Amhuluk" }
78.4 "--sync--" Ability { id: "5C4C", source: "Amhuluk" }
84.2 "Electric Burst" Ability { id: "5C4D", source: "Amhuluk" }
95.4 "Critical Rip" Ability { id: "5C4E", source: "Amhuluk" } window 45,30
107.5 "Thundercall" Ability { id: "5C50", source: "Amhuluk" }
108.0 "--Levin orbs--"
109.6 "--sync--" Ability { id: "5C51", source: "Amhuluk" }
121.0 "Lightning Bolt" Ability { id: "5C4B", source: "Amhuluk" }
121.8 "--sync--" Ability { id: "5C4C", source: "Amhuluk" }
127.6 "Electric Burst" Ability { id: "5C4D", source: "Amhuluk" }
137.7 "Wide Blaster" Ability { id: "60C5", source: "Amhuluk" } window 30,30
140.3 "Spike Flail" Ability { id: "5C4F", source: "Amhuluk" }
160.4 "Critical Rip" Ability { id: "5C4E", source: "Amhuluk" } jump 95.4
172.5 "Thundercall"
173.0 "--Levin orbs--"
186.0 "Lightning Bolt"
192.6 "Electric Burst"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "B7D" } window 2000,5
2010.0 "Twisted Scream" Ability { id: "5B47", source: "Lunar Bahamut" } window 2010,10
2015.0 "Upburst x4" # Ability { id: "605B", source: "Lunar Nail" }
2021.6 "Big Burst x4" # Ability { id: "5B48", source: "Lunar Nail" }
2029.2 "Perigean Breath" Ability { id: "5B59", source: "Lunar Bahamut" } window 30,10
2042.4 "Akh Morn x4" Ability { id: "5B55", source: "Lunar Bahamut" } duration 5
2062.8 "Megaflare x3" Ability { id: "5B4C", source: "Lunar Bahamut" }
2064.8 "--sync--" Ability { id: "5B4D", source: "Lunar Bahamut" }
2068.9 "--sync--" Ability { id: "5B4E", source: "Lunar Bahamut" }
2071.0 "Twisted Scream" Ability { id: "5B47", source: "Lunar Bahamut" }
2076.0 "Upburst x4" # Ability { id: "605B", source: "Lunar Nail" }
2082.6 "Big Burst x4" # Ability { id: "5B48", source: "Lunar Nail" }
2083.9 "Megaflare Dive" Ability { id: "5B52", source: "Lunar Bahamut" } window 30,30
2095.7 "Kan Rhai" Ability { id: "5B4F", source: "Lunar Bahamut" }
2097.3 "--sync--" Ability { id: "5B51", source: "Lunar Bahamut" }
2107.4 "Lunar Flare (circles)" Ability { id: "5B49", source: "Lunar Bahamut" }
2119.5 "Lunar Flare (explosions)" Ability { id: "5B4A", source: "Lunar Bahamut" }
2131.6 "Gigaflare" Ability { id: "5B57", source: "Lunar Bahamut" } window 131.6,10
2150.7 "Akh Morn x4" Ability { id: "5B55", source: "Lunar Bahamut" } duration 5
2168.1 "Twisted Scream" Ability { id: "5B47", source: "Lunar Bahamut" }
2173.1 "Upburst x4" # Ability { id: "605B", source: "Lunar Nail" }
2179.7 "Big Burst x4" # Ability { id: "5B48", source: "Lunar Nail" }
2191.3 "Lunar Flare (circles)" Ability { id: "5B49", source: "Lunar Bahamut" } window 30,30
2203.4 "Lunar Flare (explosions)" Ability { id: ["5B4A", "5B4B"], source: "Lunar Bahamut" }
2215.5 "Kan Rhai" Ability { id: "5B4F", source: "Lunar Bahamut" }
2217.1 "--sync--" Ability { id: "5B51", source: "Lunar Bahamut" }
2223.5 "Flatten" Ability { id: "5B58", source: "Lunar Bahamut" }
2241.6 "Gigaflare" Ability { id: "5B57", source: "Lunar Bahamut" } jump 2131.6
2260.7 "Akh Morn x4"
2278.1 "Twisted Scream"
2283.1 "Upburst x4"
2289.7 "Big Burst x4"
2301.3 "Lunar Flare (circles)"`);__add("05-shb/dungeon/paglthan.ts",paglthan_default);})();
