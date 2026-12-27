(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"AlexanderTheFistOfTheFatherSavage",zoneId:zone_id_default.AlexanderTheFistOfTheFatherSavage,timelineFile:"a1s.txt",initData:()=>({hydro:[],hyper:[]}),timelineTriggers:[{id:"A1S Emergency Liftoff",regex:/Emergency Liftoff/,beforeSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Liftoff Soon",de:"Bald abheben",fr:"Décollage bientôt",ja:"緊急上昇",cn:"即将上天",ko:"긴급 상승",tc:"即將上天"}}},{id:"A1S Gunnery Pod",regex:/Gunnery Pod/,beforeSeconds:4,response:Responses.aoe()}],triggers:[{id:"A1S Hydrothermal Collect",type:"HeadMarker",netRegex:{id:"001E"},run:(data,matches)=>data.hydro.push(matches.target)},{id:"A1S Hydrothermal You",type:"HeadMarker",netRegex:{id:"001E"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hydrothermal on You",de:"Hydrothermales auf DIR",fr:"Missile hydrothermique sur Vous",ja:"自分に蒸気ミサイル",cn:"导弹点名",ko:"증기 미사일 대상자",tc:"導彈點名"}}},{id:"A1S Hydrothermal Healer",type:"HeadMarker",netRegex:{id:"001E",capture:!1},suppressSeconds:2,infoText:(data,_matches,output)=>{if(data.hydro.length!==0)return output.text({players:data.hydro.map(x=>data.party.member(x))})},outputStrings:{text:{en:"Hydrothermal on ${players}",de:"Hydrothermales auf ${players}",fr:"Missile hydrothermique sur ${players}",ja:"${players}に蒸気ミサイル",cn:"导弹点${players}",ko:'"${players}" 증기 미사일',tc:"導彈點 ${players}"}}},{id:"A1S Hydrothermal Cleanup",type:"HeadMarker",netRegex:{id:"001E",capture:!1},delaySeconds:10,run:data=>data.hydro=[]},{id:"A1S Resin Bomb",type:"StartsUsing",netRegex:{id:"E46",source:"Oppressor",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Resin Bomb",de:"Köder Pechbombe",fr:"Attirez Bombe de résine",ja:"粘着弾",cn:"诱导粘着弹",ko:"점착탄",tc:"誘導黏著彈"}}},{id:"A1S Hypercompressed Collect",type:"StartsUsing",netRegex:{id:"E4A",source:["Oppressor","Oppressor 0\\.5"]},run:(data,matches)=>data.hyper.push(matches.target)},{id:"A1S Hypercompressed You",type:"StartsUsing",netRegex:{id:"E4A",source:["Oppressor","Oppressor 0\\.5"]},condition:conditions_default.targetIsYou(),suppressSeconds:2,response:Responses.tankBuster("alarm")},{id:"A1S Hypercompressed Other",type:"StartsUsing",netRegex:{id:"E4A",source:["Oppressor","Oppressor 0\\.5"],capture:!1},delaySeconds:.3,suppressSeconds:2,alertText:(data,_matches,output)=>{if(!data.hyper.includes(data.me))return output.text()},outputStrings:{text:outputs_default.tankBusters}},{id:"A1S Hypercompressed Delete",type:"StartsUsing",netRegex:{id:"E4A",source:["Oppressor","Oppressor 0\\.5"],capture:!1},delaySeconds:10,run:data=>data.hyper=[]}],timelineReplace:[{locale:"de",replaceSync:{"3000-Tonze Missile":"3000-Tonzen-Geschoss",Faust:"Faust","Hangar 8":"Lagerhalle 8","Machinery Bay 44":"Kampfmaschinen-Baracke 44","Oppressor(?! 0)":"Unterdrücker","Oppressor 0\\\\.5":"Unterdrücker 0,5"},replaceText:{"3000-Tonze Missile":"3000-Tonzen-Geschoss","Distress Beacon":"Notsignal","Emergency Deployment":"Noteinsatz","Emergency Liftoff":"Notstart","Gunnery Pod":"Waffenbehälter","Hydrothermal Missile":"Hydrothermales Geschoss","Hypercompressed Plasma":"Hyperkomprimiertes Plasma",Kaltstrahl:"Kaltstrahl","Missile Impact":"Raketenangriff","Photon Spaser":"Plasmonen-Spaser","Pressure Increase":"Druckanstieg","Quick Landing":"Schnelle Landung","Resin Bomb":"Pechbombe","Royal Fount":"Königsquelle","Self-Destruct":"Selbstzerstörung","Sturm Doll":"Sturmpuppe"}},{locale:"fr",replaceSync:{"3000-Tonze Missile":"Missile de 3000 tonz",Faust:"Faust","Hangar 8":"grand hangar GH-8","Machinery Bay 44":"hangar d'armement HA-44","Oppressor(?! 0)":"Oppresseur","Oppressor 0\\\\.5":"Oppresseur 0\\.5"},replaceText:{"3000-Tonze Missile":"Missile de 3000 tonz","Distress Beacon":"Fanal de détresse","Emergency Deployment":"Déploiement d'urgence","Emergency Liftoff":"Décollage d'urgence","Gunnery Pod":"Feu d'artillerie","Hydrothermal Missile":"Missile hydrothermique","Hypercompressed Plasma":"Plasma hypercomprimé",Kaltstrahl:"Kaltstrahl","Missile Impact":"Frappe de missile","Photon Spaser":"Spaser à photons","Pressure Increase":"Hausse de pression","Quick Landing":"Atterrissage rapide","Resin Bomb":"Bombe de résine","Royal Fount":"Source royale","Self-Destruct":"Auto-destruction","Sturm Doll Add":"Add Poupée sturm"}},{locale:"ja",replaceSync:{"3000-Tonze Missile":"超大型ミサイル",Faust:"ファウスト","Hangar 8":"第8大型格納庫","Machinery Bay 44":"第44機工兵格納庫","Oppressor(?! 0)":"オプレッサー","Oppressor 0\\\\.5":"オプレッサー・ゼロ"},replaceText:{"3000-Tonze Missile":"超大型ミサイル","Distress Beacon":"救援要請","Emergency Deployment":"緊急出撃","Emergency Liftoff":"緊急上昇","Gunnery Pod":"ガンポッドファイア","Hydrothermal Missile":"蒸気ミサイル","Hypercompressed Plasma":"ハイパープラズマ",Kaltstrahl:"カルトシュトラール","Missile Impact":"ミサイル攻撃","Photon Spaser":"フォトンスペーサー","Pressure Increase":"蒸気圧上昇","Quick Landing":"落着","Resin Bomb":"粘着弾","Royal Fount":"ロイヤルファウント","Self-Destruct":"自爆","Sturm Doll Add":"雑魚: シュツルムドール"}},{locale:"cn",replaceSync:{"3000-Tonze Missile":"超大型导弹",Faust:"浮士德","Hangar 8":"第8大型机库","Machinery Bay 44":"第44机工兵仓库","Oppressor(?! 0)":"压迫者","Oppressor 0\\\\.5":"压迫者零号"},replaceText:{"3000-Tonze Missile":"超大型导弹","Distress Beacon":"请求救援","Emergency Deployment":"紧急出击","Emergency Liftoff":"紧急上升","Gunnery Pod":"炮台散射","Hydrothermal Missile":"蒸汽导弹","Hypercompressed Plasma":"超压缩等离子",Kaltstrahl:"寒光","Missile Impact":"导弹攻击","Photon Spaser":"光子照射","Pressure Increase":"蒸汽压上升","Quick Landing":"落地","Resin Bomb":"粘着弹","Royal Fount":"皇泉射线","Self-Destruct":"自爆","Sturm Doll":"风暴人偶"}},{locale:"tc",replaceSync:{"3000-Tonze Missile":"超大型導彈",Faust:"浮士德","Hangar 8":"第8大型機庫","Machinery Bay 44":"第44機工兵倉庫","Oppressor(?! 0)":"壓迫者","Oppressor 0\\\\.5":"壓迫者零號"},replaceText:{"3000-Tonze Missile":"超大型導彈","Distress Beacon":"請求救援","Emergency Deployment":"緊急出擊","Emergency Liftoff":"緊急上升","Gunnery Pod":"砲臺散射","Hydrothermal Missile":"蒸氣導彈","Hypercompressed Plasma":"超壓縮等離子",Kaltstrahl:"寒光","Missile Impact":"導彈攻擊","Photon Spaser":"光子照射","Pressure Increase":"蒸氣壓上升","Quick Landing":"落地","Resin Bomb":"黏著彈","Royal Fount":"皇泉射線","Self-Destruct":"自爆","Sturm Doll":"風暴人偶"}},{locale:"ko",replaceSync:{"3000-Tonze Missile":"초대형 미사일",Faust:"파우스트","Hangar 8":"제8 대형 격납고","Machinery Bay 44":"제44 기공병 격납고","Oppressor(?! 0)":"억압자","Oppressor 0\\\\.5":"미완성 억압자"},replaceText:{"3000-Tonze Missile":"초대형 미사일","Distress Beacon":"구원 요청","Emergency Deployment":"긴급 출격","Emergency Liftoff":"긴급 상승","Gunnery Pod":"기관총 발사","Hydrothermal Missile":"증기 미사일","Hypercompressed Plasma":"초플라스마",Kaltstrahl:"냉병기 공격","Missile Impact":"미사일 공격","Photon Spaser":"광자포","Pressure Increase":"증기압 상승","Quick Landing":"경착륙","Resin Bomb":"점착탄","Royal Fount":"과열 분사","Self-Destruct":"자폭","Sturm Doll":"인형 폭기병"}}]},a1s_default=triggerSet;__add("03-hw/raid/a1s.txt",`hideall "--Reset--"
hideall "--sync--"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "65F" } window 1000,0
1006.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" } window 1006,5
1009.7 "Sturm Doll Add"
1016.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1019.0 "Pressure Increase 1" Ability { id: "E3D", source: "Faust" }
1026.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1029.7 "Sturm Doll Add"
1036.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1039.0 "Pressure Increase 2" Ability { id: "E3D", source: "Faust" }
1046.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1049.7 "Sturm Doll Add"
1056.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1059.0 "Pressure Increase 3" Ability { id: "E3D", source: "Faust" }
1066.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1069.7 "Sturm Doll Add"
1076.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1079.0 "Pressure Increase 4" Ability { id: "E3D", source: "Faust" }
1086.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1089.7 "Sturm Doll Add"
1096.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1099.0 "Pressure Increase 5" Ability { id: "E3D", source: "Faust" }
1106.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1109.7 "Sturm Doll Add"
1116.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1119.0 "Pressure Increase 6" Ability { id: "E3D", source: "Faust" }
1126.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1129.7 "Sturm Doll Add"
1136.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1139.0 "Pressure Increase 7" Ability { id: "E3D", source: "Faust" }
1146.0 "Kaltstrahl" Ability { id: "E3C", source: "Faust" }
1149.7 "Sturm Doll Add"
1152.0 "Pressure Increase 16" Ability { id: "E7E", source: "Faust" }
1159.0 "Kaltstrahl Enrage" Ability { id: "E7D", source: "Faust" }
1164.0 "Kaltstrahl Enrage" Ability { id: "E7D", source: "Faust" }
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "660" } window 2000,0
2007.0 "Royal Fount" Ability { id: "E40", source: "Oppressor" } window 2010,5
2011.1 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2016.2 "Hydrothermal Missile" Ability { id: "E43", source: "Oppressor" } duration 8
2018.3 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2024.1 "Photon Spaser" Ability { id: "E42", source: "Oppressor" }
2028.2 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2036.3 "Resin Bomb" Ability { id: "E46", source: "Oppressor" }
2038.4 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2044.2 "Photon Spaser" Ability { id: "E42", source: "Oppressor" }
2046.3 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2049.1 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2054.2 "Emergency Deployment" Ability { id: "E45", source: "Oppressor" }
2054.5 "--targetable--"
2061.3 "Hydrothermal Missile" Ability { id: "E43", source: "Oppressor" } duration 8
2063.4 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2066.5 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2069.6 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2075.2 "Photon Spaser" Ability { id: "E42", source: "Oppressor" }
2077.3 "Gunnery Pod" #Ability { id: "E41", source: "Oppressor" }
2079.4 "Gunnery Pod" #Ability { id: "E41", source: "Oppressor" }
2083.5 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2085.6 "Distress Beacon" Ability { id: "E48", source: "Oppressor" }
2096.3 "--targetable--"
2106.4 "3000-Tonze Missile" Ability { id: "E4B", source: "Oppressor" }
2112.6 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2117.7 "Emergency Deployment" Ability { id: "E45", source: "Oppressor" }
2118.0 "--targetable--"
2125.8 "Resin Bomb" Ability { id: "E46", source: "Oppressor" }
2128.0 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2133.7 "Photon Spaser" Ability { id: "E42", source: "Oppressor" }
2136.9 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2143.0 "Hydrothermal Missile" Ability { id: "E43", source: "Oppressor" }
2148.2 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2156.3 "Hypercompressed Plasma" Ability { id: "E4A", source: "Oppressor" }
2159.9 "Missile Impact" #Ability { id: "E4[DE]", source: "3000-Tonze Missile" }
2166.5 "Photon Spaser" Ability { id: "E42", source: "Oppressor" }
2173.7 "Gunnery Pod" Ability { id: "E41", source: "Oppressor" }
2182.8 "Royal Fount" Ability { id: "E40", source: "Oppressor" }
2188.9 "--untargetable--"
2189.0 "Emergency Liftoff" Ability { id: "E4F", source: "Oppressor" }
2203.7 "Resin Bomb 1" #Ability { id: "E52", source: "Oppressor 0.5" }
2204.7 "Resin Bomb 2" #Ability { id: "E52", source: "Oppressor" }
2205.7 "Resin Bomb 3" #Ability { id: "E52", source: "Oppressor" }
2206.7 "Resin Bomb 4" #Ability { id: "E52", source: "Oppressor 0.5" }
2207.7 "Resin Bomb 5" #Ability { id: "E52", source: "Oppressor" }
2208.7 "Resin Bomb 6" #Ability { id: "E52", source: "Oppressor" }
2209.7 "Resin Bomb 7" #Ability { id: "E52", source: "Oppressor 0.5" }
2210.7 "Resin Bomb 8" #Ability { id: "E52", source: "Oppressor 0.5" }
2210.7 "Quick Landing" Ability { id: "E51", source: "Oppressor" }
2215.8 "--targetable--"
2226.7 "3000-Tonze Missile" Ability { id: "E4B", source: "Oppressor" } window 100,100 jump 2106.4
2232.9 "Gunnery Pod"
2238.0 "Emergency Deployment"
2238.3 "--targetable--"
2246.1 "Resin Bomb"
2248.3 "Royal Fount"
2254.0 "Photon Spaser"
2257.2 "Gunnery Pod"
2263.3 "Hydrothermal Missile"
2268.5 "Royal Fount"
2276.6 "Hypercompressed Plasma"
2280.2 "Missile Impact"
3000.0 "--sync--" StartsUsing { id: "E49", source: "Oppressor" } window 3000,0
3000.0 "--sync--" StartsUsing { id: "E49", source: "Oppressor 0\\\\.5" } window 3000,0
3010.0 "Self-Destruct Enrage" Ability { id: "E49", source: "Oppressor" }`);__add("03-hw/raid/a1s.ts",a1s_default);})();
