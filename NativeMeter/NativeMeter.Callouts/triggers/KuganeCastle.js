(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"KuganeCastle",zoneId:zone_id_default.KuganeCastle,timelineFile:"kugane_castle.txt",timelineTriggers:[{id:"Kugane Castle Issen",regex:/Issen/,beforeSeconds:4,response:Responses.tankCleave()},{id:"Kugane Castle Wakizashi",regex:/Wakizashi/,beforeSeconds:4,response:Responses.tankBuster()}],triggers:[{id:"Kugane Castle Kenki Release",type:"StartsUsing",netRegex:{id:"1E93",source:"Zuiko-Maru",capture:!1},response:Responses.aoe()},{id:"Kugane Castle Helm Crack",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Kugane Castle Cordage",type:"Tether",netRegex:{id:"0011"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Harakiri tether on YOU",de:"Harakiri Verbindung auf DIR",fr:"Lien Harakiri sur VOUS",ja:"自分にはらきり",cn:"切腹点名",ko:"자폭 대상자",tc:"切腹點名"}}},{id:"Kugane Castle Clockwork Raiton",type:"HeadMarker",netRegex:{id:"005F"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Kugane Castle Gratuity",type:"Ability",netRegex:{id:"1EAE",source:"Kageyama",capture:!1},suppressSeconds:15,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Grab gold piles",de:"Sammle die Goldhaufen",fr:"Prenez les pièces d'or",ja:"大判小判を拾う",cn:"捡金币",ko:"금화 은화 줍기",tc:"撿金幣"}}},{id:"Kugane Castle Dragons Lair",type:"Ability",netRegex:{id:"1EA6",source:"Yojimbo",capture:!1},response:Responses.killAdds()}],timelineReplace:[{locale:"de",replaceSync:{Daigoro:"Daigoro","Dojun-Maru":"Dojun-Maru","Elite Onmitsu":"Joi Onmitsu",Kageyama:"Kageyama","The Budokan Training Grounds":"Budokan","The Keisen Garden":"Keisen-Garten","The Noh Theater":"Noh-Theater",Yojimbo:"Yojinbo","Zuiko-Maru":"Zuiko-Maru"},replaceText:{Clearout:"Kreisfeger","Clockwork Medium":"Mechanik-Medium","Clockwork Raiton":"Mechanik-Raiton","Dragon's Lair":"Drachenhort",Dragonfire:"Drachenfeuer",Dragonstrike:"Drachenschlag",Fragility:"Zerbrechlichkeit",Gratuity:"Zuwendung",Harakiri:"Harakiri","Helm Crack":"Helmspalter","Iai-Giri":"Iai-giri",Inoshikacho:"Ino-shika-cho",Issen:"Issen","Juji Shuriken":"Juji Shuriken","Kenki Release":"Entfesseltes Schwert","Metta-Giri":"Metta-giri","Tatami-Gaeshi":"Tatami-gaeshi",Wakizashi:"Wakizashi",Zanmato:"Zanmato","Zeni Masshigura":"Zeni Masshigura"}},{locale:"fr",replaceSync:{Daigoro:"Daigoro","Dojun-Maru":"Dôjun Maru","Elite Onmitsu":"onmitsu joi",Kageyama:"Kageyama","The Budokan Training Grounds":"Budokan","The Keisen Garden":"Keisen-en","The Noh Theater":"Théâtre de nô",Yojimbo:"Yojimbo","Zuiko-Maru":"Zuiko Maru"},replaceText:{"\\?":" ?",Clearout:"Fauchage","Clockwork Medium":"Kuchiyose mécanique","Clockwork Raiton":"Raiton mécanique","Dragon's Lair":"Fléau du dragon",Dragonfire:"Feu du dragon",Dragonstrike:"Frappe du dragon",Fragility:"Fragilité",Gratuity:"Gracieuseté",Harakiri:"Hara-kiri","Helm Crack":"Fendeur de casque","Iai-Giri":"Iai-giri",Inoshikacho:"Ino-shika-cho",Issen:"Issen","Juji Shuriken":"Juji Shuriken","Kenki Release":"Décharge Kenki","Metta-Giri":"Metta-giri","Tatami-Gaeshi":"Tatami-gaeshi",Wakizashi:"Wakizashi",Zanmato:"Zanmato","Zeni Masshigura":"Zeni Masshigura"}},{locale:"ja",replaceSync:{Daigoro:"ダイゴロウ","Dojun-Maru":"ドウジュン丸","Elite Onmitsu":"ジョウ・オンミツ",Kageyama:"カゲヤマ","The Budokan Training Grounds":"天守武道館","The Keisen Garden":"渓泉園","The Noh Theater":"天守能楽堂",Yojimbo:"ヨウジンボウ","Zuiko-Maru":"ズイコウ丸"},replaceText:{Clearout:"なぎ払い","Clockwork Medium":"からくり口寄せ","Clockwork Raiton":"からくり雷遁","Dragon's Lair":"雲蒸竜変",Dragonfire:"暴竜",Dragonstrike:"画竜点睛",Fragility:"儚き命",Gratuity:"心づけ",Harakiri:"腹切り","Helm Crack":"兜割り","Iai-Giri":"居合斬り",Inoshikacho:"猪鹿蝶",Issen:"一閃","Juji Shuriken":"十字手裏剣","Kenki Release":"剣気解放","Metta-Giri":"居合滅多斬り","Tatami-Gaeshi":"畳返しの術",Wakizashi:"脇差",Zanmato:"斬魔刀","Zeni Masshigura":"銭まっしぐら"}},{locale:"cn",replaceSync:{Daigoro:"大五郎","Dojun-Maru":"道顺丸","Elite Onmitsu":"攘夷隐密",Kageyama:"景山","The Budokan Training Grounds":"天守武道馆","The Keisen Garden":"溪泉园","The Noh Theater":"天守能乐堂",Yojimbo:"保镖","Zuiko-Maru":"瑞光丸"},replaceText:{Clearout:"横扫","Clockwork Medium":"机关召集","Clockwork Raiton":"机关雷遁","Dragon's Lair":"云蒸龙变",Dragonfire:"龙火",Dragonstrike:"画龙点睛",Fragility:"人生短暂",Gratuity:"赏钱",Harakiri:"切腹","Helm Crack":"破盔","Iai-Giri":"居合斩",Inoshikacho:"猪鹿蝶",Issen:"一闪","Juji Shuriken":"十字手里剑","Kenki Release":"剑气解放","Metta-Giri":"居合多段斩","Tatami-Gaeshi":"掀地板之术",Wakizashi:"腰刀",Zanmato:"斩魔刀","Zeni Masshigura":"见钱眼开"}},{locale:"tc",replaceSync:{Daigoro:"大五郎","Dojun-Maru":"道順丸","Elite Onmitsu":"攘夷隱秘",Kageyama:"景山","The Budokan Training Grounds":"天守武道館","The Keisen Garden":"溪泉園","The Noh Theater":"天守能樂堂",Yojimbo:"保鑣","Zuiko-Maru":"瑞光丸"},replaceText:{Clearout:"橫掃","Clockwork Medium":"機關召集","Clockwork Raiton":"機關雷遁","Dragon's Lair":"雲蒸龍變",Dragonfire:"龍火",Dragonstrike:"畫龍點睛",Fragility:"人生短暫",Gratuity:"賞錢",Harakiri:"切腹","Helm Crack":"破盔","Iai-Giri":"拔刀斬",Inoshikacho:"豬鹿蝶",Issen:"一閃","Juji Shuriken":"十字手裏劍","Kenki Release":"劍氣解放","Metta-Giri":"居合多段斬","Tatami-Gaeshi":"掀地板之術",Wakizashi:"腰刀",Zanmato:"斬魔刀","Zeni Masshigura":"見錢眼開"}},{locale:"ko",replaceSync:{Daigoro:"다이고로","Dojun-Maru":"도우준마루","Elite Onmitsu":"상급 밀정",Kageyama:"카게야마","The Budokan Training Grounds":"천수 무도관","The Keisen Garden":"케이센 정원","The Noh Theater":"가면극장",Yojimbo:"요우진보","Zuiko-Maru":"즈이코우마루"},replaceText:{Clearout:"휩쓸기","Clockwork Medium":"꼭두각시 소환","Clockwork Raiton":"꼭두각시 뇌둔술","Dragon's Lair":"운증용변",Dragonfire:"폭룡",Dragonstrike:"화룡점정",Fragility:"덧없는 목숨",Gratuity:"사례금",Harakiri:"공멸","Helm Crack":"투구 가르기","Iai-Giri":"거합 베기",Inoshikacho:"멧돼지사슴나비",Issen:"일섬","Juji Shuriken":"십자수리검","Kenki Release":"검기 해방","Metta-Giri":"거합 마구베기","Tatami-Gaeshi":"장판 뒤집기",Wakizashi:"소도",Zanmato:"참마도","Zeni Masshigura":"엽전 돌진"}}]},kugane_castle_default=triggerSet;__add("04-sb/dungeon/kugane_castle.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "7AF" } window 0,1
9.6 "Clearout" Ability { id: "1E92", source: "Zuiko-Maru" } window 9.6,5
21.8 "Kenki Release" Ability { id: "1E93", source: "Zuiko-Maru" } window 21.8,10
30.9 "Clearout" Ability { id: "1E92", source: "Zuiko-Maru" }
40.0 "Kenki Release" Ability { id: "1E93", source: "Zuiko-Maru" }
50.2 "Clearout" Ability { id: "1E92", source: "Zuiko-Maru" }
60.4 "Helm Crack" Ability { id: "1E94", source: "Zuiko-Maru" } window 15,15
65.5 "Kenki Release" Ability { id: "1E93", source: "Zuiko-Maru" }
75.8 "Clearout" Ability { id: "1E92", source: "Zuiko-Maru" }
86.0 "Kenki Release" Ability { id: "1E93", source: "Zuiko-Maru" }
98.2 "Helm Crack" Ability { id: "1E94", source: "Zuiko-Maru" } window 15,15
103.4 "Clearout" Ability { id: "1E92", source: "Zuiko-Maru" }
113.6 "Kenki Release" Ability { id: "1E93", source: "Zuiko-Maru" }
121.7 "Kenki Release" Ability { id: "1E93", source: "Zuiko-Maru" } jump 40
131.9 "Clearout"
142.1 "Helm Crack"
147.2 "Kenki Release"
157.4 "Clearout"
167.6 "Kenki Release"
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "7B3" } window 1000,5
1006.5 "Issen" Ability { id: "1E97", source: "Dojun-Maru" } window 1006.5,5
1016.6 "Clockwork Medium" Ability { id: "1E99", source: "Dojun-Maru" }
1019.8 "Issen" Ability { id: "1E97", source: "Dojun-Maru" }
1025.5 "Tatami-Gaeshi" Ability { id: "1E9D", source: "Elite Onmitsu" }
1027.6 "--sync--" Ability { id: "1E9A", source: "Elite Onmitsu" }
1028.9 "Clockwork Raiton" Ability { id: "1E9B", source: "Dojun-Maru" } window 1028.9,10
1036.1 "Issen" Ability { id: "1E97", source: "Dojun-Maru" }
1042.2 "Clockwork Medium" Ability { id: "1E99", source: "Dojun-Maru" }
1051.0 "Juji Shuriken" Ability { id: "1E98", source: "Dojun-Maru" }
1056.7 "Issen" Ability { id: "1E97", source: "Dojun-Maru" }
1061.8 "Issen" Ability { id: "1E97", source: "Dojun-Maru" }
1068.2 "Harakiri?" # Ability { id: "1E9F", source: "Elite Onmitsu" }
1070.1 "Juji Shuriken" Ability { id: "1E98", source: "Dojun-Maru" }
1079.3 "Clockwork Medium" Ability { id: "1E99", source: "Dojun-Maru" } window 15,15
1088.1 "Tatami-Gaeshi 1" Ability { id: "1E9D", source: "Elite Onmitsu" }
1091.5 "Clockwork Raiton" Ability { id: "1E9B", source: "Dojun-Maru" }
1092.1 "Tatami-Gaeshi 2" Ability { id: "1E9D", source: "Elite Onmitsu" }
1093.4 "Juji Shuriken" Ability { id: "1EA0", source: "Elite Onmitsu" }
1095.5 "--adds spawn--" Ability { id: "1E9A", source: "Elite Onmitsu" }
1096.7 "Juji Shuriken" Ability { id: "1E98", source: "Dojun-Maru" }
1099.4 "--sync--" Ability { id: "1E9A", source: "Elite Onmitsu" }
1103.8 "Issen" Ability { id: "1E97", source: "Dojun-Maru" } window 30,2.5
1111.1 "Issen" Ability { id: "1E97", source: "Dojun-Maru" } jump 1036.1
1117.2 "Clockwork Medium"
1126.0 "Juji Shuriken"
1131.7 "Issen"
1136.8 "Issen"
1143.2 "Harakiri?"
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "7B5" } window 2000,5
2009.5 "Iai-Giri" Ability { id: "1EA2", source: "Yojimbo" } window 2009.5,5
2012.7 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2018.9 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2024.9 "--untargetable--"
2028.9 "--sync--" Ability { id: "2517", source: "Kageyama" } window 2028.9,5
2031.0 "Gratuity" Ability { id: "1EAE", source: "Kageyama" }
2037.1 "Gratuity" Ability { id: "1EAE", source: "Kageyama" }
2039.1 "Zeni Masshigura x4" Ability { id: "1EA7", source: "Daigoro" }
2043.1 "--sync--" Ability { id: "2517", source: "Kageyama" }
2047.7 "Zeni Masshigura x4" Ability { id: "1EA7", source: "Daigoro" }
2059.2 "Zanmato" Ability { id: "2072", source: "Yojimbo" } window 2059.2,10
2062.2 "--targetable--"
2074.7 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2079.8 "Metta-Giri" Ability { id: "1EA3", source: "Yojimbo" }
2091.0 "Inoshikacho" Ability { id: "1EA5", source: "Yojimbo" } window 30,30
2096.2 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2100.2 "Fragility (inner)" # Ability { id: "1EAA", source: "Inoshikacho" }
2104.2 "Fragility (outer)" # Ability { id: "1EAA", source: "Inoshikacho" }
2106.2 "Iai-Giri" Ability { id: "1EA2", source: "Yojimbo" }
2115.1 "Dragon's Lair" Ability { id: "1EA6", source: "Yojimbo" }
2117.2 "--untargetable--"
2121.2 "--sync--" Ability { id: "2517", source: "Kageyama" }
2123.3 "Gratuity" Ability { id: "1EAE", source: "Kageyama" }
2125.3 "Dragonfire" # Ability { id: "1EAB", source: "Dragon's Head" }
2129.4 "Gratuity" Ability { id: "1EAE", source: "Kageyama" }
2131.4 "Zeni Masshigura x4" Ability { id: "1EA7", source: "Daigoro" } window 30,2.5
2135.4 "Gratuity" Ability { id: "1EAE", source: "Kageyama" }
2135.8 "Dragonfire" # Ability { id: "1EAB", source: "Dragon's Head" }
2138.6 "--sync--" Ability { id: "2517", source: "Kageyama" }
2140.1 "Zeni Masshigura x4" Ability { id: "1EA7", source: "Daigoro" }
2146.2 "Dragonfire" # Ability { id: "1EAB", source: "Dragon's Head" }
2148.8 "Zeni Masshigura x4" Ability { id: "1EA7", source: "Daigoro" }
2155.1 "Dragonstrike?" # Ability { id: "1EAD", source: "Dragon's Head" }
2159.5 "Zanmato" Ability { id: "2072", source: "Yojimbo" } window 90,10 # Making sure of no overlap with previous use.
2162.4 "--targetable--"
2176.9 "Metta-Giri" Ability { id: "1EA3", source: "Yojimbo" }
2184.1 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2189.2 "Inoshikacho" Ability { id: "1EA5", source: "Yojimbo" } window 30,30
2194.3 "Metta-Giri" Ability { id: "1EA3", source: "Yojimbo" }
2198.4 "Fragility (inner)" # Ability { id: "1EAA", source: "Inoshikacho" }
2202.4 "Fragility (outer)" # Ability { id: "1EAA", source: "Inoshikacho" }
2205.5 "Iai-Giri" Ability { id: "1EA2", source: "Yojimbo" }
2215.7 "Dragon's Lair" Ability { id: "1EA6", source: "Yojimbo" }
2224.9 "Iai-Giri" Ability { id: "1EA2", source: "Yojimbo" }
2225.9 "Dragonfire" # Ability { id: "1EAB", source: "Dragon's Head" }
2232.0 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2236.4 "Dragonfire" # Ability { id: "1EAB", source: "Dragon's Head" }
2238.0 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2245.1 "Iai-Giri" Ability { id: "1EA2", source: "Yojimbo" } window 15,15
2247.2 "Dragonfire" # Ability { id: "1EAB", source: "Dragon's Head" }
2255.2 "Metta-Giri" Ability { id: "1EA3", source: "Yojimbo" }
2255.8 "Dragonstrike?" # Ability { id: "1EAD", source: "Dragon's Head" }
2262.4 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2268.5 "Wakizashi" Ability { id: "1EA1", source: "Yojimbo" }
2278.7 "Metta-Giri" Ability { id: "1EA3", source: "Yojimbo" } jump 2176.9
2285.9 "Wakizashi"
2291.0 "Inoshikacho"
2296.1 "Metta-Giri"
2300.2 "Fragility (inner)"
2304.2 "Fragility (outer)"`);__add("04-sb/dungeon/kugane_castle.ts",kugane_castle_default);})();
