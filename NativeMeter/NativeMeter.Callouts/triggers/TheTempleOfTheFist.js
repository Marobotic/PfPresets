(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheTempleOfTheFist",zoneId:zone_id_default.TheTempleOfTheFist,timelineFile:"temple_of_the_fist.txt",timelineTriggers:[{id:"Temple Pounce",regex:/Pounce/,beforeSeconds:5,response:Responses.tankBuster()},{id:"Temple Cardinal Shift",regex:/Cardinal Shift/,beforeSeconds:5,response:Responses.aoe()}],triggers:[{id:"Temple Electric Burst Sruti",type:"StartsUsing",netRegex:{id:"1FD6",source:"Coeurl Sruti",capture:!1},response:Responses.aoe()},{id:"Temple Electric Burst Smriti",type:"StartsUsing",netRegex:{id:"1FD6",source:"Coeurl Smriti",capture:!1},response:Responses.aoe()},{id:"Temple Fourfold Shear",type:"StartsUsing",netRegex:{id:"1FD9",source:"Arbuda"},response:Responses.tankBuster()},{id:"Temple Moonseal",type:"HeadMarker",netRegex:{id:"0059"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in blue",de:"Im Blauen stehen",fr:"Placez-vous dans le bleu",ja:"青色を踏む",cn:"站在蓝色区域",ko:"파랑장판에 서기",tc:"站在藍色區域"}}},{id:"Temple Sunseal",type:"HeadMarker",netRegex:{id:"0058"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in red",de:"Im Roten stehen",fr:"Placez-vous dans le rouge",ja:"赤色を踏む",cn:"站在红色区域",ko:"빨강장판에 서기",tc:"站在紅色區域"}}},{id:"Temple Port And Star",type:"StartsUsing",netRegex:{id:"1FDC",source:"Arbuda",capture:!1},response:Responses.goFrontBack()},{id:"Temple Fore And Aft",type:"StartsUsing",netRegex:{id:"1FDB",source:"Arbuda",capture:!1},response:Responses.goSides()},{id:"Temple Killer Instinct",type:"StartsUsing",netRegex:{id:"1FDE",source:"Arbuda",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"watch for safe",de:"nach sicherer Position schauen",fr:"Trouvez une zone safe",ja:"ブロックされてない方角から攻撃",cn:"攻击未格挡的方向",ko:"안전지대 찾기",tc:"攻擊未格擋的方向"}}},{id:"Temple Spirit Wave",type:"StartsUsing",netRegex:{id:"1FE7",source:"Ivon Coeurlfist",capture:!1},response:Responses.aoe()},{id:"Temple Touch Of Slaughter",type:"StartsUsing",netRegex:{id:"1FE6",source:"Ivon Coeurlfist"},condition:data=>data.role==="healer"||data.job==="BLU",infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Heal ${player} soon",de:"Bald ${player} heilen",fr:"Soignez ${player} bientôt",ja:"すぐに${player}をヒール",cn:"马上奶 ${player}",ko:"${player}힐 준비",tc:"馬上補 ${player}"}}},{id:"Temple Coeurl Heads",type:"Ability",netRegex:{id:"1FE9",source:"Ivon Coeurlfist",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid floating heads",de:"Weiche den fliegenden Köpfen aus",fr:"Évitez les têtes flottantes",ja:"ヘッドを避ける",cn:"避开漂浮的头",ko:"커얼머리 피하기",tc:"避開漂浮的頭"}}},{id:"Temple Rhalgr's Piece",type:"StartsUsing",netRegex:{id:"1FED",source:"Ivon Coeurlfist",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from marker",de:"Weg von den Markierungen",fr:"Éloignez-vous du marqueur",ja:"マーカーから離れる",cn:"远离标记",ko:"마커에게서 멀어지기",tc:"遠離標記"}}},{id:"Temple Rose Of Destruction",type:"StartsUsing",netRegex:{id:"1FEE",source:"Ivon Coeurlfist"},response:Responses.stackMarkerOn()}],timelineReplace:[{locale:"de",replaceSync:{Arbuda:"Arbuda","Coeurl Smriti":"Coeurl Smriti","Coeurl Sruti":"Coeurl Sruti",Guidance:"Unterweisung",Harmony:"Harmonie","Ivon Coeurlfist":"Ivon Coeurlfaust","Tourmaline Pond":"Turmalinteich"},replaceText:{"--Smriti Appears--":"--Smriti erscheint--","Basic Instinct":"Kampfinstinkt","Cardinal Shift":"Großrotation","Coeurl Whisper":"Coeurl-Flüstern","Electric Burst":"Stromstoß","Fourfold Shear":"Vierschere","Front/Back\\?Sides\\?":"Vorne/Hinten?Seiten?","Furious Fists":"Todeskralle","Heat Lightning":"Hitzeblitz",Hellseal:"Höllensiegel","Hurricane Kick":"Hurrikan-Tritt",Impact:"Einschlag","Killer Instinct":"Vorausahnung",Pounce:"Raubtiertatze","Radial Blaster":"Radial-Blaster","Rhalgr's Piece":"Gewalt des Zerstörers","Silent Roar":"Stilles Brüllen","Spirit Wave":"Mentale Welle",Tapas:"Kasteiung","The Rose Of Destruction":"Zermalmender Geist","Touch of Slaughter":"Hauch des Gemetzels","Wide Blaster":"Weitwinkel-Blaster"}},{locale:"fr",replaceSync:{Arbuda:"Arbuda","Coeurl Smriti":"Coeurl smriti","Coeurl Sruti":"Coeurl sruti",Guidance:"la Conduite",Harmony:"l'Harmonie","Ivon Coeurlfist":"Ivon le Coeurl","Tourmaline Pond":"l'étang de Tourmaline"},replaceText:{"--Smriti Appears--":"-- Apparition de Smriti --","Basic Instinct":"Instinct profond","Cardinal Shift":"Rotation cardinale","Coeurl Whisper":"Murmure du Coeurl","Electric Burst":"Salve électrique","Fourfold Shear":"Quadruple cisaille","Front/Back\\?Sides\\?":"Devant/Derrière ? Côtés ?","Furious Fists":"Poings furieux","Heat Lightning":"Éclair de chaleur",Hellseal:"Sceau infernal","Hurricane Kick":"Coup de pied ouragan",Impact:"Impact","Killer Instinct":"Instinct meurtrier",Pounce:"Attaque subite","Radial/Wide Blaster":"Fulguration radiale/large","Radial Blaster":"Fulguration radiale","Rhalgr's Piece":"Force de Rhalgr","Silent Roar":"Hurlement silencieux","Spirit Wave":"Onde spirituelle",Tapas:"Tapas","The Rose Of Destruction":"Rose de la destruction","Touch of Slaughter":"Toucher massacreur","(?<!Radial/)Wide Blaster":"Fulguration large"}},{locale:"ja",replaceSync:{Arbuda:"アブダ","Coeurl Smriti":"クァール・スムリティ","Coeurl Sruti":"クァール・シュルティ",Guidance:"導霊殿",Harmony:"陰陽苑","Ivon Coeurlfist":"双豹のイヴォン","Tourmaline Pond":"水苔池"},replaceText:{"--Smriti Appears--":"--雑魚: スムリティ--","Basic Instinct":"闘争本能","Cardinal Shift":"四剣大回転","Coeurl Whisper":"双豹招来","Electric Burst":"エレクトリックバースト","Fourfold Shear":"四連双斬","Front/Back\\?Sides\\?":"縦? 横?","Furious Fists":"双豹蒼連撃","Heat Lightning":"ヒートライトニング",Hellseal:"試練の刻印","Hurricane Kick":"霊魂旋風脚",Impact:"ラールガーズインパクト","Killer Instinct":"見切り",Pounce:"パウンス","Radial Blaster":"ラディアルブラスター","Rhalgr's Piece":"壊神拳","Silent Roar":"双豹撃","Spirit Wave":"真霊波",Tapas:"苦行","The Rose Of Destruction":"闘霊弾","Touch of Slaughter":"霊魂秘孔拳","Wide Blaster":"ワイドブラスター"}},{locale:"cn",replaceSync:{Arbuda:"额部陀","Coeurl Smriti":"凶豹所忆","Coeurl Sruti":"凶豹所闻",Guidance:"导灵殿",Harmony:"阴阳苑","Ivon Coeurlfist":"双豹伊沃恩","Tourmaline Pond":"水苔池"},replaceText:{"--Smriti Appears--":"--凶豹出现--","Basic Instinct":"斗争本能","Cardinal Shift":"四剑大回旋","Coeurl Whisper":"双豹招来","Electric Burst":"电光爆发","Fourfold Shear":"四连双斩","Front/Back\\?Sides\\?":"前/后?两侧?","Furious Fists":"双豹苍连击","Heat Lightning":"惊电",Hellseal:"试炼刻印","Hurricane Kick":"灵魂旋风脚",Impact:"拉尔戈冲击","Killer Instinct":"预判",Pounce:"爪袭","Radial Blaster":"放射冲击波","Rhalgr's Piece":"破坏神拳","Silent Roar":"双豹击","Spirit Wave":"真灵波",Tapas:"苦行","The Rose Of Destruction":"斗灵弹","Touch of Slaughter":"灵魂秘孔拳","Wide Blaster":"广域冲击波"}},{locale:"tc",replaceSync:{Arbuda:"額部陀","Coeurl Smriti":"凶豹所憶","Coeurl Sruti":"凶豹所聞",Guidance:"導靈殿",Harmony:"陰陽苑","Ivon Coeurlfist":"雙豹伊沃恩","Tourmaline Pond":"水苔池"},replaceText:{"--Smriti Appears--":"--凶豹出現--","Basic Instinct":"鬥爭本能","Cardinal Shift":"四劍大迴旋","Coeurl Whisper":"雙豹招來","Electric Burst":"電流爆裂","Fourfold Shear":"四連雙斬","Front/Back\\?Sides\\?":"前/後?兩側?","Furious Fists":"雙豹蒼連擊","Heat Lightning":"驚電",Hellseal:"試煉刻印","Hurricane Kick":"靈魂旋風腳",Impact:"拉爾戈衝擊","Killer Instinct":"預判",Pounce:"爪襲","Radial Blaster":"放射衝擊波","Rhalgr's Piece":"破壞神拳","Silent Roar":"雙豹擊","Spirit Wave":"真靈波",Tapas:"苦行","The Rose Of Destruction":"鬥靈彈","Touch of Slaughter":"靈魂秘孔拳","Wide Blaster":"廣域衝擊波"}},{locale:"ko",replaceSync:{Arbuda:"아부다","Coeurl Smriti":"커얼 스므리티","Coeurl Sruti":"커얼 슈루티",Guidance:"도령전",Harmony:"음양원","Ivon Coeurlfist":"쌍표범 이본","Tourmaline Pond":"물이끼 연못"},replaceText:{"--Smriti Appears--":"--스므리티 등장--","Basic Instinct":"투쟁 본능","Cardinal Shift":"사중 대회전","Coeurl Whisper":"쌍표범 소환","Electric Burst":"전하 폭발","Fourfold Shear":"사연속 베기","Front/Back\\?Sides\\?":"앞/뒤? 양옆?","Furious Fists":"쌍표창연격","Heat Lightning":"뜨거운 번개",Hellseal:"시련의 각인","Hurricane Kick":"영혼의 선풍각",Impact:"랄거의 충격","Killer Instinct":"간파",Pounce:"덮치기","Radial Blaster":"방사형 블래스터","Rhalgr's Piece":"파신권","Silent Roar":"쌍표격","Spirit Wave":"진령파",Tapas:"고행","The Rose Of Destruction":"투령탄","Touch of Slaughter":"영혼의 혈도 찌르기","Wide Blaster":"광범위 블래스터"}}]},temple_of_the_fist_default=triggerSet;__add("04-sb/dungeon/temple_of_the_fist.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "788" }
6.4 "Pounce" Ability { id: "1FD1", source: "Coeurl Sruti" } window 7,7
17.8 "Radial Blaster" Ability { id: "1FD3", source: "Coeurl Sruti" }
22.0 "Pounce" Ability { id: "1FD1", source: "Coeurl Sruti" }
38.5 "--Smriti Appears--" AddedCombatant { name: "Coeurl Smriti" } window 10,10
46.5 "Wide Blaster" Ability { id: "1FD4", source: "Coeurl Smriti" } window 15,15
46.5 "Radial Blaster" Ability { id: "1FD3", source: "Coeurl Sruti" }
52.6 "Pounce x2" Ability { id: "1FD1", source: "Coeurl Smriti" }
60.7 "Pounce x2" Ability { id: "1FD1", source: "Coeurl Smriti" }
72.3 "Wide Blaster" Ability { id: "1FD4", source: "Coeurl Smriti" } window 15,15
72.3 "Radial Blaster" Ability { id: "1FD3", source: "Coeurl Sruti" }
78.4 "Pounce x2" Ability { id: "1FD1", source: "Coeurl Smriti" }
86.5 "Pounce x2" Ability { id: "1FD1", source: "Coeurl Smriti" } jump 60.7
98.1 "Wide Blaster"
98.1 "Radial Blaster"
104.2 "Pounce"
112.3 "Pounce"
123.9 "Wide Blaster"
123.9 "Radial Blaster"
150.0 "Basic Instinct" Ability { id: "1FD5", source: ["Coeurl Sruti", "Coeurl Smriti"] } window 150,10
156.2 "Electric Burst" Ability { id: "1FD6", source: ["Coeurl Sruti", "Coeurl Smriti"] }
160.3 "Pounce" Ability { id: "1FD1", source: ["Coeurl Sruti", "Coeurl Smriti"] }
167.8 "Heat Lightning" Ability { id: "1FD7", source: "Coeurl Sruti" }
175.2 "Radial/Wide Blaster" Ability { id: "1FD[34]", source: ["Coeurl Sruti", "Coeurl Smriti"] }
180.4 "Pounce" Ability { id: "1FD1", source: ["Coeurl Sruti", "Coeurl Smriti"] }
191.6 "Electric Burst" Ability { id: "1FD6", source: ["Coeurl Sruti", "Coeurl Smriti"] } window 20,20
195.7 "Pounce" Ability { id: "1FD1", source: ["Coeurl Sruti", "Coeurl Smriti"] }
203.2 "Heat Lightning" Ability { id: "1FD7", source: ["Coeurl Sruti", "Coeurl Smriti"] }
210.6 "Radial/Wide Blaster" Ability { id: "1FD[34]", source: ["Coeurl Sruti", "Coeurl Smriti"] }
215.8 "Pounce" Ability { id: "1FD1", source: ["Coeurl Sruti", "Coeurl Smriti"] } jump 180.4
227.0 "Electric Burst"
231.1 "Pounce"
238.6 "Heat Lightning"
246.0 "Radial/Wide Blaster"
251.2 "Pounce"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "789" } window 1000,10
1006.5 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" } window 7,7
1014.6 "Fourfold Shear" Ability { id: "1FD9", source: "Arbuda" }
1022.6 "Front/Back?Sides?" Ability { id: "1FD[BC]", source: "Arbuda" }
1026.7 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" }
1033.8 "Killer Instinct" Ability { id: "1FDE", source: "Arbuda" }
1046.8 "Front/Back?Sides?" Ability { id: "1FD[BC]", source: "Arbuda" }
1055.0 "Fourfold Shear" Ability { id: "1FD9", source: "Arbuda" }
1064.9 "Hellseal" Ability { id: "1FE1", source: "Arbuda" }
1071.5 "Front/Back?Sides?" Ability { id: "1FD[BC]", source: "Arbuda" }
1075.6 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" }
1079.7 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" }
1088.9 "Tapas" Ability { id: "1FE3", source: "Arbuda" }
1094.9 "Front/Back?Sides?" Ability { id: "1FD[BC]", source: "Arbuda" }
1099.0 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" }
1107.2 "Fourfold Shear" Ability { id: "1FD9", source: "Arbuda" }
1115.2 "Front/Back?Sides?" Ability { id: "1FD[BC]", source: "Arbuda" }
1119.3 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" }
1126.4 "Killer Instinct" Ability { id: "1FDE", source: "Arbuda" }
1139.4 "Front/Back?Sides?" Ability { id: "1FD[BC]", source: "Arbuda" }
1147.7 "Fourfold Shear" Ability { id: "1FD9", source: "Arbuda" }
1157.4 "Hellseal" Ability { id: "1FE1", source: "Arbuda" }
1163.5 "Front/Back?Sides?" Ability { id: "1FD[BC]", source: "Arbuda" }
1167.6 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" }
1171.7 "Cardinal Shift" Ability { id: "1FDA", source: "Arbuda" }
1180.9 "Tapas" Ability { id: "1FE3", source: "Arbuda" }
1186.9 "Front/Back?Sides?"
1191.0 "Cardinal Shift"
1199.2 "Fourfold Shear"
1207.2 "Front/Back?Sides?"
1211.3 "Cardinal Shift"
1218.4 "Killer Instinct"
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "78A" } window 2000,10
2010.9 "Spirit Wave" Ability { id: "1FE7", source: "Ivon Coeurlfist" }
2018.6 "Hurricane Kick" Ability { id: "1FE5", source: "Ivon Coeurlfist" }
2026.7 "Touch of Slaughter" Ability { id: "1FE6", source: "Ivon Coeurlfist" }
2030.9 "Coeurl Whisper" Ability { id: "1FE9", source: "Ivon Coeurlfist" }
2042.0 "Silent Roar" Ability { id: "1FEB", source: "Ivon Coeurlfist" }
2062.0 "Rhalgr's Piece" Ability { id: "1FED", source: "Ivon Coeurlfist" }
2069.1 "The Rose Of Destruction" Ability { id: "1FEE", source: "Ivon Coeurlfist" } window 20,20
2073.7 "Hurricane Kick" Ability { id: "1FE5", source: "Ivon Coeurlfist" }
2086.1 "--sync--" Ability { id: "1FEC", source: "Ivon Coeurlfist" } window 80,5
2106.2 "Furious Fists" Ability { id: "1FEF", source: "Ivon Coeurlfist" }
2114.6 "Impact" Ability { id: "1FF1", source: "Ivon Coeurlfist" } window 120,20
2125.3 "Spirit Wave" Ability { id: "1FE7", source: "Ivon Coeurlfist" }
2127.5 "Coeurl Whisper" Ability { id: "1FE9", source: "Ivon Coeurlfist" }
2137.4 "Rhalgr's Piece" Ability { id: "1FED", source: "Ivon Coeurlfist" }
2142.8 "Silent Roar" Ability { id: "1FEB", source: "Ivon Coeurlfist" }
2156.9 "Touch of Slaughter" Ability { id: "1FE6", source: "Ivon Coeurlfist" } window 30,30
2161.6 "Hurricane Kick" Ability { id: "1FE5", source: "Ivon Coeurlfist" }
2175.8 "Spirit Wave" Ability { id: "1FE7", source: "Ivon Coeurlfist" }
2178.0 "Coeurl Whisper" Ability { id: "1FE9", source: "Ivon Coeurlfist" }
2187.2 "The Rose Of Destruction" Ability { id: "1FEE", source: "Ivon Coeurlfist" }
2192.3 "Silent Roar" Ability { id: "1FEB", source: "Ivon Coeurlfist" }
2210.5 "Spirit Wave" Ability { id: "1FE7", source: "Ivon Coeurlfist" } window 30,30
2212.7 "Coeurl Whisper" Ability { id: "1FE9", source: "Ivon Coeurlfist" }
2222.6 "Rhalgr's Piece" Ability { id: "1FED", source: "Ivon Coeurlfist" }
2228.0 "Silent Roar" Ability { id: "1FEB", source: "Ivon Coeurlfist" }
2242.1 "Touch of Slaughter" Ability { id: "1FE6", source: "Ivon Coeurlfist" } window 30,30
2246.8 "Hurricane Kick" Ability { id: "1FE5", source: "Ivon Coeurlfist" }
2261.0 "Spirit Wave" Ability { id: "1FE7", source: "Ivon Coeurlfist" }
2263.2 "Coeurl Whisper" Ability { id: "1FE9", source: "Ivon Coeurlfist" }
2272.4 "The Rose Of Destruction" Ability { id: "1FEE", source: "Ivon Coeurlfist" }
2277.5 "Silent Roar" Ability { id: "1FEB", source: "Ivon Coeurlfist" } jump 2192.3
2295.7 "Spirit Wave"
2297.9 "Coeurl Whisper"
2307.8 "Rhalgr's Piece"
2313.2 "Silent Roar"
2327.3 "Touch of Slaughter"`);__add("04-sb/dungeon/temple_of_the_fist.ts",temple_of_the_fist_default);})();
