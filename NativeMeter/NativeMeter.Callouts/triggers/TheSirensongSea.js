(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheSirensongSea",zoneId:zone_id_default.TheSirensongSea,timelineFile:"sirensong_sea.txt",timelineTriggers:[{id:"Sirensong Lorelei Head Butt",regex:/Head Butt/,beforeSeconds:6,response:Responses.tankBuster()}],triggers:[{id:"Sirensong Lugat Hydroball",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Sirensong Lugat Sea Swallows All",type:"StartsUsing",netRegex:{source:"Lugat",id:"1F58",capture:!1},response:Responses.drawIn()},{id:"Sirensong Lugat Overtow",type:"StartsUsing",netRegex:{source:"Lugat",id:"1F59",capture:!1},response:Responses.knockback("info")},{id:"Sirensong Governor Shadowflow",type:"StartsUsing",netRegex:{source:"The Governor",id:"1F5E",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Shadows",de:"Schatten ausweichen",fr:"Évitez les ombres",ja:"影を避ける",cn:"避开阴影",ko:"그림자 피하기",tc:"避開陰影"}}},{id:"Sirensong Governor Bloodburst",type:"StartsUsing",netRegex:{source:"The Governor",id:"1F5C",capture:!1},response:Responses.aoe()},{id:"Sirensong Governor Enter Night",type:"HeadMarker",netRegex:{id:"0016"},condition:conditions_default.targetIsYou(),response:Responses.getOut()},{id:"Sirensong Fleshless Captive Seductive Scream",type:"StartsUsing",netRegex:{source:"Fleshless Captive",id:"2352"},response:Responses.stunOrInterruptIfPossible()},{id:"Sirensong Lorelei Morbid Advance",type:"StartsUsing",netRegex:{source:"Lorelei",id:"1F65",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Forward March",de:"Marchiere Vorwärts",fr:"Marche avant forcée",ja:"強制移動: 前",cn:"强制移动: 前",ko:"정신 장악: 앞",tc:"強制移動: 前"}}},{id:"Sirensong Lorelei Morbid Retreat",type:"StartsUsing",netRegex:{source:"Lorelei",id:"1F66",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Backwards March",de:"Marchiere Rückwärts",fr:"Marche forcée en arrière",ja:"強制移動: 後ろ",cn:"强制移动: 后",ko:"정신 장악: 뒤",tc:"強制移動: 後"}}},{id:"Sirensong Lorelei Somber Melody",type:"StartsUsing",netRegex:{source:"Lorelei",id:"1F67",capture:!1},response:Responses.aoe()}],timelineReplace:[{locale:"en",replaceText:{"Morbid Advance/Morbid Retreat":"Morbid Advance/Retreat"}},{locale:"de",replaceSync:{"Spae Rock":"Gespensterfelsen",Lugat:"Lugat","Warden's Delight":"Trauersteg","The Governor":"Friedhofsvorsteher","The Groveller":"Knecht","Glowering Krautz":"Krautz-Leuchtturm",Lorelei:"Loreley","Fleshless Captive":"entfleischt(?:e|er|es|en) Gefangen(?:e|er|es|en)"},replaceText:{"Amorphous Applause":"Amorpher Applaus",Hydroball:"Wasserbombe","Sea Swallows All":"Strudel","Concussive Oscillation":"Erschütternde Oszillation",Overtow:"Schnellfluss",Shadowflow:"Schattenfluss",Bloodburst:"Blutstoß","Enter Night":"Einbruch der Nacht","Shadow Split":"Splitterschatten","Virgin Tears":"Jungferntränen","Morbid Advance":"Morbider Marsch","Morbid Retreat":"Morbider Rückzug","Head Butt":"Kopfstoß","Somber Melody":"Schwermütige Melodie","Void Water III":"Nichts-Aquaga"}},{locale:"fr",replaceSync:{"Spae Rock":"Rocher aux Spectres",Lugat:"Lugat","Warden's Delight":"Délice du gardien","The Governor":"Gouverneur","The Groveller":"Quémandeur","Glowering Krautz":"Phare de Krautz",Lorelei:"Lorelei","Fleshless Captive":"fantôme de prisonnier"},replaceText:{"Amorphous Applause":"Applaudissement amorphe",Hydroball:"Hydroballe","Sea Swallows All":"Gouffre de la mer","Concussive Oscillation":"Oscillation commotionnelle",Overtow:"Débordement",Shadowflow:"Flux d'ombre",Bloodburst:"Explosion sanguine","Enter Night":"Appel de la nuit","Shadow Split":"Division d'ombre","Virgin Tears":"Larmes de vierge","Morbid Advance/Morbid Retreat":"Avancée/Retraite morbide","Head Butt":"Coup de tête","Somber Melody":"Sombre mélodie","Void Water III":"Méga Eau du néant"}},{locale:"ja",replaceSync:{"Spae Rock":"亡霊の岩場",Lugat:"ルガト","Warden's Delight":"看守長の遊技場","The Governor":"ガバナー","The Groveller":"グロヴェラー","Glowering Krautz":"クラウツ大灯台",Lorelei:"ローレライ","Fleshless Captive":"レイス・プリズナー"},replaceText:{"Amorphous Applause":"ハンドクラップ",Hydroball:"ハイドロボール","Sea Swallows All":"ホワールプール","Concussive Oscillation":"コンカシヴ・オレーション",Overtow:"ハイフロウ",Shadowflow:"シャドウフロウ",Bloodburst:"ブラッドバースト","Enter Night":"エンターナイト","Shadow Split":"シャドウスプリット","Virgin Tears":"乙女の涙","Morbid Advance":"デスマーチ：前進","Morbid Retreat":"デスマーチ：後退","Head Butt":"ヘッドバット","Somber Melody":"ソンバーメロディー","Void Water III":"ヴォイド・ウォタガ"}},{locale:"cn",replaceSync:{"Spae Rock":"亡灵岩场",Lugat:"卢加特","Warden's Delight":"狱长的娱乐场","The Governor":"狱长","The Groveller":"奴仆","Glowering Krautz":"克劳茨大灯塔",Lorelei:"罗蕾莱","Fleshless Captive":"幽灵囚徒"},replaceText:{"Amorphous Applause":"莫名击掌",Hydroball:"水力球","Sea Swallows All":"漩涡","Concussive Oscillation":"振荡气流",Overtow:"潮起",Shadowflow:"暗影流",Bloodburst:"血爆","Enter Night":"入夜","Shadow Split":"暗影分裂","Virgin Tears":"少女之泪","Morbid Advance":"死亡行进：前","Morbid Retreat":"死亡行进：后","Head Butt":"冲顶","Somber Melody":"忧郁旋律","Void Water III":"虚空狂水"}},{locale:"tc",replaceSync:{"Spae Rock":"亡靈岩場",Lugat:"盧加特","Warden's Delight":"獄長的娛樂場","The Governor":"獄長","The Groveller":"奴僕","Glowering Krautz":"克勞茨大燈塔",Lorelei:"羅蕾萊","Fleshless Captive":"幽靈囚徒"},replaceText:{"Amorphous Applause":"莫名擊掌",Hydroball:"水力球","Sea Swallows All":"漩渦","Concussive Oscillation":"振盪氣流",Overtow:"潮起",Shadowflow:"暗影流",Bloodburst:"血爆","Enter Night":"入夜","Shadow Split":"暗影分裂","Virgin Tears":"少女之淚","Morbid Advance":"死亡行進：前","Morbid Retreat":"死亡行進：後","Head Butt":"頭撞","Somber Melody":"憂鬱旋律","Void Water III":"虛空大水花"}},{locale:"ko",replaceSync:{"Spae Rock":"망령의 바위터",Lugat:"루가트","Warden's Delight":"간수장의 놀이터","The Governor":"간수장","The Groveller":"그림자 죄수","Glowering Krautz":"크라우츠 대등대",Lorelei:"로렐라이","Fleshless Captive":"망령 죄수"},replaceText:{"Amorphous Applause":"무형의 갈채",Hydroball:"물탄환","Sea Swallows All":"소용돌이","Concussive Oscillation":"격렬한 진동",Overtow:"높은 밀물",Shadowflow:"그림자 흐름",Bloodburst:"피의 범람","Enter Night":"밤의 서막","Shadow Split":"그림자 분열","Virgin Tears":"소녀의 눈물","Morbid Advance":"죽음의 전진","Morbid Retreat":"죽음의 후진","Head Butt":"박치기","Somber Melody":"침울한 선율","Void Water III":"보이드 워터가"}}]},sirensong_sea_default=triggerSet;__add("04-sb/dungeon/sirensong_sea.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start" SystemLogMessage { id: "7DC", param1: "7A9" } window 0,1
18.5 "Amorphous Applause" Ability { id: "1F56", source: "Lugat" }
29.6 "Hydroball" Ability { id: "1F57", source: "Lugat" }
41.4 "Sea Swallows All" Ability { id: "1F58", source: "Lugat" }
47.1 "Concussive Oscillation" Ability { id: "1F5B", source: "Lugat" }
54.0 "Amorphous Applause" Ability { id: "1F56", source: "Lugat" }
70.2 "Amorphous Applause" Ability { id: "1F56", source: "Lugat" }
80.0 "Overtow" Ability { id: "1F59", source: "Lugat" }
87.3 "Hydroball" Ability { id: "1F57", source: "Lugat" }
94.5 "Amorphous Applause" Ability { id: "1F56", source: "Lugat" }
110.7 "Amorphous Applause" Ability { id: "1F56", source: "Lugat" }
120.2 "Sea Swallows All" Ability { id: "1F58", source: "Lugat" } window 30,30 jump 41.4
125.9 "Concussive Oscillation" #Ability { id: "1F5B", source: "Lugat" }
132.8 "Amorphous Applause" #Ability { id: "1F56", source: "Lugat" }
149.0 "Amorphous Applause" #Ability { id: "1F56", source: "Lugat" }
158.8 "Overtow" #Ability { id: "1F59", source: "Lugat" }
166.1 "Hydroball" #Ability { id: "1F57", source: "Lugat" }
173.3 "Amorphous Applause" #Ability { id: "1F56", source: "Lugat" }
189.5 "Amorphous Applause" #Ability { id: "1F56", source: "Lugat" }
1000.0 "Start" SystemLogMessage { id: "7DC", param1: "7AB" } window 1000,5
1017.5 "Shadowflow" Ability { id: "1F5E", source: "The Governor" }
1018.0 "--sync--" Ability { id: "1F5F", source: "The Governor" }
1034.6 "Bloodburst" Ability { id: "1F5C", source: "The Governor" }
1042.8 "Enter Night" Ability { id: "1F60", source: "The Governor" } window 10,10
1055.9 "--sync--" StartsUsing { id: "1F5C", source: "The Governor" } window 10,10
1059.9 "Bloodburst" Ability { id: "1F5C", source: "The Governor" }
1065.0 "--sync--" StartsUsing { id: "1F61", source: "The Governor" } window 10,10
1068.0 "Shadow Split" Ability { id: "1F61", source: "The Governor" }
1076.2 "Shadowflow" Ability { id: "1F5E", source: "The Governor" }
1076.7 "--sync--" Ability { id: "1F5F", source: "The Governor" }
1077.1 "Shadowflow" Ability { id: "1F62", source: "The Groveller" }
1093.4 "Bloodburst" Ability { id: "1F5C", source: "The Governor" }
1102.6 "Enter Night" Ability { id: "1F60", source: "The Governor" } window 30,30 jump 1042.8
1115.7 "--sync--" #StartsUsing { id: "1F5C", source: "The Governor" } window 10,10
1119.7 "Bloodburst" #Ability { id: "1F5C", source: "The Governor" }
1124.8 "--sync--" #StartsUsing { id: "1F61", source: "The Governor" } window 10,10
1127.8 "Shadow Split" #Ability { id: "1F61", source: "The Governor" }
1136.0 "Shadowflow" #Ability { id: "1F5E", source: "The Governor" }
1136.5 "--sync--" #Ability { id: "1F5F", source: "The Governor" }
1136.9 "Shadowflow" #Ability { id: "1F62", source: "The Groveller" }
1153.2 "Bloodburst" #Ability { id: "1F5C", source: "The Governor" }
2000.0 "Start" SystemLogMessage { id: "7DC", param1: "7AD" } window 2000,5
2011.5 "Virgin Tears" Ability { id: "1F69", source: "Lorelei" }
2024.7 "Morbid Advance/Morbid Retreat" Ability { id: "1F6[56]", source: "Lorelei" }
2033.9 "Head Butt" Ability { id: "1F64", source: "Lorelei" }
2041.1 "Virgin Tears" Ability { id: "1F69", source: "Lorelei" }
2054.2 "Morbid Advance/Morbid Retreat" Ability { id: "1F6[56]", source: "Lorelei" }
2062.3 "Somber Melody" Ability { id: "1F67", source: "Lorelei" }
2066.0 "Head Butt" Ability { id: "1F64", source: "Lorelei" }
2072.2 "Virgin Tears" Ability { id: "1F69", source: "Lorelei" }
2085.4 "Morbid Advance/Morbid Retreat" Ability { id: "1F6[56]", source: "Lorelei" }
2094.6 "Head Butt" Ability { id: "1F64", source: "Lorelei" }
2102.8 "Virgin Tears" Ability { id: "1F69", source: "Lorelei" } window 10,10
2116.5 "Morbid Advance/Morbid Retreat" Ability { id: "1F6[56]", source: "Lorelei" }
2123.7 "Void Water III" Ability { id: "1F68", source: "Lorelei" }
2129.8 "Somber Melody" Ability { id: "1F67", source: "Lorelei" }
2135.0 "Head Butt" Ability { id: "1F64", source: "Lorelei" }
2143.6 "Void Water III" Ability { id: "1F68", source: "Lorelei" }
2155.9 "Virgin Tears" Ability { id: "1F69", source: "Lorelei" } window 10,10
2169.1 "Morbid Advance/Morbid Retreat" Ability { id: "1F6[56]", source: "Lorelei" }
2176.4 "Void Water III" Ability { id: "1F68", source: "Lorelei" }
2182.5 "Somber Melody" Ability { id: "1F67", source: "Lorelei" }
2187.7 "Head Butt" Ability { id: "1F64", source: "Lorelei" }
2196.3 "Void Water III" Ability { id: "1F68", source: "Lorelei" }
2208.5 "Virgin Tears" Ability { id: "1F69", source: "Lorelei" } window 30,30 jump 2155.9
2221.7 "Morbid Advance/Morbid Retreat" #Ability { id: "1F6[56]", source: "Lorelei" }
2229.0 "Void Water III" #Ability { id: "1F68", source: "Lorelei" }
2235.1 "Somber Melody" #Ability { id: "1F67", source: "Lorelei" }
2240.3 "Head Butt" #Ability { id: "1F64", source: "Lorelei" }
2248.9 "Void Water III" #Ability { id: "1F68", source: "Lorelei" }`);__add("04-sb/dungeon/sirensong_sea.ts",sirensong_sea_default);})();
