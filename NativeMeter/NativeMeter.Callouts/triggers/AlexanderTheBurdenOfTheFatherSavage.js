(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheBurdenOfTheFatherSavage",zoneId:zone_id_default.AlexanderTheBurdenOfTheFatherSavage,timelineFile:"a4s.txt",timelineTriggers:[{id:"A4S Hydrothermal Missile",regex:/Hydrothermal Missile/,beforeSeconds:5,suppressSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"A4S Discoid Marker",type:"HeadMarker",netRegex:{id:"00AE"},alertText:(data,matches,output)=>{if(data.me===matches.target)return output.orbsOnYou()},infoText:(data,matches,output)=>{if(data.me===matches.target)return output.orbsOn({player:data.party.member(matches.target)})},outputStrings:{orbsOn:{en:"Orbs on ${player}",de:"Orbs auf ${player}",fr:"Orbes sur ${player}",ja:"${player}に玉",cn:"球点${player}",ko:'"${player}" 구슬',tc:"球點 ${player}"},orbsOnYou:{en:"Orbs on YOU",de:"Orbs auf DIR",fr:"Orbes sur VOUS",ja:"自分に玉",cn:"球点名",ko:"구슬 대상자",tc:"球點名"}}},{id:"A4S Stun Leg",type:"LosesEffect",netRegex:{effectId:"27"},condition:data=>data.CanStun(),alertText:(_data,matches,output)=>output.text({name:matches.target}),outputStrings:{text:{en:"Stun ${name}",de:"Unterbreche ${name}",fr:"Étourdissez ${name}",ja:"スタン: ${name}",cn:"眩晕${name}",ko:"${name}기절 시키기",tc:"眩暈 ${name}"}}},{id:"A4S Mortal Revolution",type:"StartsUsing",netRegex:{source:"The Manipulator",id:"13E7",capture:!1},response:Responses.aoe("alert")},{id:"A4S Carnage",type:"StartsUsing",netRegex:{source:"The Manipulator",id:"F5E",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Laser Tethers",de:"Laser Verbindungen",fr:"Liens laser",ja:"レーザー線",cn:"激光连线",ko:"레이저 선",tc:"雷射連線"}}},{id:"A4S Judgment Nisi A",type:"StartsUsing",netRegex:{source:"The Manipulator",id:"F64"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Nisi A on YOU",de:"Nisi A auf DIR",fr:"Peine A sur VOUS",ja:"自分に仮判決α",cn:"蓝BUFF点名",ko:"임시 판결 A 대상자",tc:"藍BUFF點名"}}},{id:"A4S Judgment Nisi B",type:"StartsUsing",netRegex:{source:"The Manipulator",id:"F65"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Nisi B on YOU",de:"Nisi B auf DIR",fr:"Peine B sur VOUS",ja:"自分に仮判決β",cn:"红BUFF点名",ko:"임시 판결 B 대상자",tc:"紅BUFF點名"}}},{id:"A4S Carnage Zero",type:"StartsUsing",netRegex:{source:"The Manipulator",id:"F5E",capture:!1},response:Responses.spread("alert")}],timelineReplace:[{locale:"de",replaceSync:{"The Manipulator":"Manipulator"},replaceText:{"Carnage(?! Zero)":"Carnage","Carnage Zero":"Carnage Zero",Discoid:"Diskoid","Emergency Quarantine":"Notquarantäne","Hydrothermal Missile":"Hydrothermales Geschoss","Jagd Doll":"Jagdpuppe","Judgment Nisi":"Vorläufige Vollstreckung","Mortal Revolution":"Rechte Retribution","Perpetual Ray":"Perpetueller Strahl","Royal Pentacle":"Penta-Kaustik","Seed Of The Sky":"Samen des Himmels","Straf Doll":"Strafpuppe"}},{locale:"fr",replaceSync:{"The Manipulator":"Manipulateur"},replaceText:{"Carnage(?! Zero)":"Carnage","Carnage Zero":"Carnage Zéro",Discoid:"Discoïde","Emergency Quarantine":"Quarantaine d'urgence","Hydrothermal Missile":"Missile hydrothermique","Jagd Doll":"Poupée jagd","Judgment Nisi":"Jugement conditionnel","Mortal Revolution":"Révolution mortelle","Perpetual Ray":"Rayon perpétuel","Royal Pentacle":"Pentacle royal","Seed Of The Sky":"Graine du ciel","Straf Doll":"Poupée straf"}},{locale:"ja",replaceSync:{"The Manipulator":"マニピュレーター"},replaceText:{"Carnage(?! Zero)":"カーネイジ","Carnage Zero":"カーネイジ・ゼロ",Discoid:"ディスコイド","Emergency Quarantine":"緊急隔離","Hydrothermal Missile":"蒸気ミサイル","Jagd Doll":"ヤークトドール","Judgment Nisi":"ジャッジメントナイサイ","Mortal Revolution":"モータルレボリューション","Perpetual Ray":"パーペチュアルレイ","Royal Pentacle":"スチームジャッジ","Seed Of The Sky":"シード・オブ・スカイ","Straf Doll":"ストラッフドール"}},{locale:"cn",replaceSync:{"The Manipulator":"操纵者"},replaceText:{"Carnage(?! Zero)":"灭绝","Carnage Zero":"零式灭绝",Discoid:"圆盘","Emergency Quarantine":"紧急隔离","Hydrothermal Missile":"蒸汽导弹","Jagd Doll":"狩猎人偶","Judgment Nisi":"非最终审判","Mortal Revolution":"致命进化","Perpetual Ray":"永恒射线","Royal Pentacle":"蒸汽审判","Seed Of The Sky":"天空之种","Straf Doll":"惩罚人偶"}},{locale:"tc",replaceSync:{"The Manipulator":"操縱者"},replaceText:{"Carnage(?! Zero)":"滅絕","Carnage Zero":"零式滅絕",Discoid:"圓盤","Emergency Quarantine":"緊急隔離","Hydrothermal Missile":"蒸氣導彈","Jagd Doll":"狩獵人偶","Judgment Nisi":"非最終審判","Mortal Revolution":"致命進化","Perpetual Ray":"永恆射線","Royal Pentacle":"蒸氣審判","Seed Of The Sky":"天空之種","Straf Doll":"懲罰人偶"}},{locale:"ko",replaceSync:{"The Manipulator":"조종자"},replaceText:{"Carnage(?! Zero)":"대학살","Carnage Zero":"대학살의 근원",Discoid:"원반","Emergency Quarantine":"긴급 격리","Hydrothermal Missile":"증기 미사일","Jagd Doll":"인형 수렵병","Judgment Nisi":"임시처분","Mortal Revolution":"필멸의 격변","Perpetual Ray":"영원한 빛줄기","Royal Pentacle":"증기 심판","Seed Of The Sky":"하늘의 원천","Straf Doll":"인형 기총병"}}]},a4s_default=triggerSet;__add("03-hw/raid/a4s.txt",`0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
3.0 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" } window 3,13
14.1 "Discoid" Ability { id: "F61", source: "The Manipulator" }
21.2 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
21.2 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
26.3 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
26.4 "--stun--" duration 5
32.2 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
41.3 "Emergency Quarantine" Ability { id: "F62", source: "The Manipulator" }
43.4 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
48.5 "Discoid" Ability { id: "F61", source: "The Manipulator" }
53.6 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
55.6 "--stun--" duration 5
58.6 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
61.4 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
71.5 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
85.6 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
96.7 "Discoid" Ability { id: "F61", source: "The Manipulator" } window 20,20 jump 14.1
103.8 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
103.8 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
108.9 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
109.0 "--stun--" duration 5
114.8 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
123.9 "Emergency Quarantine" #Ability { id: "F62", source: "The Manipulator" }
126.0 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
131.1 "Discoid" #Ability { id: "F61", source: "The Manipulator" }
136.2 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
138.2 "--stun--" duration 5
141.2 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
144.0 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
154.1 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
500.0 "--sync--" NameToggle { name: "The Manipulator", toggle: "01" } window 500,0
512.1 "--untargetable--"
516.2 "--sync--" StartsUsing { id: "13E7", source: "The Manipulator" } window 517,5
522.2 "Mortal Revolution" Ability { id: "13E7", source: "The Manipulator" }
524.2 "--targetable--"
532.3 "Emergency Quarantine" Ability { id: "F62", source: "The Manipulator" }
543.4 "Carnage" Ability { id: "F63", source: "The Manipulator" }
545.5 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
547.6 "--stun--" duration 5
553.4 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
564.5 "Carnage" Ability { id: "F63", source: "The Manipulator" }
566.6 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
569.6 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
578.7 "Emergency Quarantine" Ability { id: "F62", source: "The Manipulator" }
580.8 "--stun--" duration 5
586.6 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
590.7 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
597.8 "Carnage" Ability { id: "F63", source: "The Manipulator" }
602.9 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
612.9 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
625.0 "Emergency Quarantine" Ability { id: "F62", source: "The Manipulator" } window 30,30 jump 532.3
636.1 "Carnage" #Ability { id: "F63", source: "The Manipulator" }
638.2 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
640.3 "--stun--" duration 5
646.1 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
657.2 "Carnage" #Ability { id: "F63", source: "The Manipulator" }
659.3 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
662.3 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
671.4 "Emergency Quarantine" #Ability { id: "F62", source: "The Manipulator" }
673.5 "--stun--" duration 5
679.3 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
683.4 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
690.5 "Carnage" #Ability { id: "F63", source: "The Manipulator" }
695.6 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
705.6 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
1000.0 "--sync--" NameToggle { name: "The Manipulator", toggle: "01" } window 490,0
1012.1 "--untargetable--"
1016.2 "--sync--" StartsUsing { id: "13E7", source: "The Manipulator" } window 490,5
1022.2 "Mortal Revolution" Ability { id: "13E7", source: "The Manipulator" }
1024.2 "--targetable--"
1027.4 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" } window 10,10
1034.5 "Carnage" Ability { id: "F63", source: "The Manipulator" }
1040.2 "Straf Doll x1"
1040.2 "Jagd Doll x3"
1044.6 "--stun--" duration 5
1050.4 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
1057.6 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
1062.6 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
1071.7 "Carnage" Ability { id: "F63", source: "The Manipulator" }
1075.4 "--stun--" duration 5
1081.2 "Perpetual Ray x2" #Ability { id: "F5D", source: "The Manipulator" }
1098.9 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" } window 10,10
1107.5 "Straf Doll x1"
1107.5 "Jagd Doll x3"
1108.0 "--stun--" duration 5
1113.8 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
1120.8 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
1124.8 "Carnage" Ability { id: "F63", source: "The Manipulator" }
1129.9 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
1129.9 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
1135.6 "--stun--" duration 5
1141.4 "Perpetual Ray x2" #Ability { id: "F5D", source: "The Manipulator" }
1160.2 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" } window 10,10
1167.3 "Carnage" Ability { id: "F63", source: "The Manipulator" } window 20,20 jump 1034.5
1173.0 "Straf Doll x1"
1173.0 "Jagd Doll x3"
1177.4 "--stun--" duration 5
1183.2 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
1190.4 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
1195.4 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
1204.5 "Carnage" #Ability { id: "F63", source: "The Manipulator" }
1208.2 "--stun--" duration 5
1214.0 "Perpetual Ray x2" #Ability { id: "F5D", source: "The Manipulator" }
1231.7 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
1240.3 "Straf Doll x1"
1240.3 "Jagd Doll x3"
1240.8 "--stun--" duration 5
1246.6 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
1253.6 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
1257.6 "Carnage" #Ability { id: "F63", source: "The Manipulator" }
1262.7 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
1262.7 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
1268.4 "--stun--" duration 5
1274.2 "Perpetual Ray x2" #Ability { id: "F5D", source: "The Manipulator" }
1500.0 "--sync--" NameToggle { name: "The Manipulator", toggle: "01" } window 490,0
1512.1 "--untargetable--"
1516.2 "--sync--" StartsUsing { id: "13E7", source: "The Manipulator" } window 490,5
1522.2 "Mortal Revolution" Ability { id: "13E7", source: "The Manipulator" }
1524.2 "--targetable--"
1528.4 "Judgment Nisi" Ability { id: "F64", source: "The Manipulator" }
1535.9 "Straf Doll x1"
1535.9 "Jagd Doll x3"
1540.6 "--stun--" duration 5
1546.4 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
1556.5 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
1563.5 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" } window 10,10
1573.6 "Discoid" Ability { id: "F61", source: "The Manipulator" }
1582.8 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
1587.8 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
1589.8 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" } window 10,10
1598.0 "Straf Doll x1"
1598.0 "Jagd Doll x3"
1605.0 "--stun--" duration 5
1610.8 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
1615.9 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" } window 10,10
1621.0 "Discoid" Ability { id: "F61", source: "The Manipulator" } window 30,30 jump 1573.6
1630.2 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
1635.2 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
1637.2 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" } window 10,10
1645.4 "Straf Doll x1"
1645.4 "Jagd Doll x3"
1652.4 "--stun--" duration 5
1658.2 "Perpetual Ray x2" #Ability { id: "F5F", source: "The Manipulator" }
2000.0 "--sync--" NameToggle { name: "The Manipulator", toggle: "01" } window 490,0
2012.1 "--untargetable--"
2016.2 "--sync--" StartsUsing { id: "13E7", source: "The Manipulator" } window 490,5
2022.2 "Mortal Revolution" Ability { id: "13E7", source: "The Manipulator" }
2024.2 "--targetable--"
2033.3 "Carnage Zero" Ability { id: "F5E", source: "The Manipulator" }
2041.4 "Discoid" Ability { id: "F61", source: "The Manipulator" }
2052.5 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
2053.5 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
2058.6 "Carnage Zero" Ability { id: "F5E", source: "The Manipulator" }
2072.8 "Royal Pentacle" Ability { id: "F66", source: "The Manipulator" }
2074.9 "Perpetual Ray x5" duration 8.4 #Ability { id: "13B6", source: "The Manipulator" }
2085.4 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
2105.6 "Carnage" Ability { id: "F63", source: "The Manipulator" }
2114.6 "Straf Doll x1"
2114.6 "Jagd Doll x3"
2116.8 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
2122.9 "Carnage Zero" Ability { id: "F5E", source: "The Manipulator" }
2122.9 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
2128.0 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
2140.0 "Carnage Zero" Ability { id: "F5E", source: "The Manipulator" }
2148.2 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
2161.3 "Carnage Zero" Ability { id: "F5E", source: "The Manipulator" }
2169.5 "Discoid" Ability { id: "F61", source: "The Manipulator" }
2180.6 "Seed Of The Sky" Ability { id: "13D0", source: "The Manipulator" }
2181.6 "Hydrothermal Missile" Ability { id: "F5B", source: "The Manipulator" }
2186.7 "Carnage Zero" Ability { id: "F5E", source: "The Manipulator" }
2200.9 "Royal Pentacle" Ability { id: "F66", source: "The Manipulator" } window 40,40 jump 2072.8
2203.0 "Perpetual Ray x5" duration 8.4 #Ability { id: "13B6", source: "The Manipulator" }
2213.5 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
2233.7 "Carnage" #Ability { id: "F63", source: "The Manipulator" }
2244.9 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
2251.0 "Carnage Zero" #Ability { id: "F5E", source: "The Manipulator" }
2251.0 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
2256.1 "Seed Of The Sky" #Ability { id: "13D0", source: "The Manipulator" }
2268.1 "Carnage Zero" #Ability { id: "F5E", source: "The Manipulator" }
2276.3 "Hydrothermal Missile" #Ability { id: "F5B", source: "The Manipulator" }
2500.0 "--sync--" StartsUsing { id: "13E7", source: "The Manipulator" } window 480,480
2506.0 "Mortal Revolution Enrage" Ability { id: "13E7", source: "The Manipulator" }`);__add("03-hw/raid/a4s.ts",a4s_default);})();
