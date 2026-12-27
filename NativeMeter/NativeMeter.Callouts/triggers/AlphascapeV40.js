(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"AlphascapeV40",zoneId:zone_id_default.AlphascapeV40,timelineFile:"o12n.txt",timelineTriggers:[{id:"O12N Knockback",regex:/Discharger/,beforeSeconds:5,response:Responses.knockback()}],triggers:[{id:"O12N Solar Ray",type:"StartsUsing",netRegex:{id:["330F","3310"],source:["Omega","Omega-M"]},suppressSeconds:1,response:Responses.tankCleave("alert")},{id:"O12N Optimized Blade Dance",type:"StartsUsing",netRegex:{id:["3321","3322"],source:["Omega","Omega-M"]},suppressSeconds:1,response:Responses.tankBuster()},{id:"O12N Laser Shower",type:"StartsUsing",netRegex:{id:["3311","3312"],source:["Omega","Omega-M"],capture:!1},suppressSeconds:1,response:Responses.aoe()},{id:"O12N Cosmo Memory",type:"StartsUsing",netRegex:{id:["331C","331D"],source:["Omega","Omega-M"],capture:!1},suppressSeconds:1,response:Responses.bigAoe()},{id:"O12N Efficient Bladework",type:"Ability",netRegex:{id:"32F4",source:"Omega-M",capture:!1},delaySeconds:8,response:Responses.getOut()},{id:"O12N Local Resonance",type:"GainsEffect",netRegex:{target:"Omega",effectId:"67E",capture:!1},condition:data=>data.role==="tank"||data.job==="BLU",alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move bosses apart",de:"Bosse auseinander ziehen",fr:"Déplacez les boss séparément",ja:"ボスを引き離す",cn:"拉开boss",ko:"보스 서로 떨어뜨리기",tc:"拉開boss"}}},{id:"O12N Optimized Meteor",type:"HeadMarker",netRegex:{id:"0057"},condition:conditions_default.targetIsYou(),response:Responses.meteorOnYou()},{id:"O12N Ground Zero",type:"HeadMarker",netRegex:{id:"008B"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.getOut(),run:(data,matches)=>data.groundZero=matches.target,outputStrings:{getOut:{en:"Get Out",de:"Raus da",fr:"Sortez",ja:"外へ",cn:"远离人群",ko:"파티에서 멀어지기",tc:"遠離人群"}}},{id:"O12N Goo Instructions",type:"HeadMarker",netRegex:{id:"008B",capture:!1},delaySeconds:8,infoText:(_data,_matches,output)=>output.text(),run:data=>delete data.groundZero,outputStrings:{text:{en:"Knockback from F; Away from M",de:"Rückstoß von F; Weg von M",fr:"Poussée depuis F; Éloignez-vous de M",cn:"被女性击退; 远离男性",ko:"F 넉백, M 광역기",tc:"被女性擊退; 遠離男性"}}},{id:"O12N Stack Marker",type:"HeadMarker",netRegex:{id:"003E"},delaySeconds:.3,infoText:(data,matches,output)=>{if(data.me!==data.groundZero)return data.me===matches.target?output.stackOnYou():output.stackOnPlayer({player:data.party.member(matches.target)})},outputStrings:{stackOnYou:outputs_default.stackOnYou,stackOnPlayer:outputs_default.stackOnPlayer}},{id:"O12N Optimized Fire III",type:"HeadMarker",netRegex:{id:"0060"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"O12N Packet Filter F",type:"GainsEffect",netRegex:{effectId:"67D"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Attack Omega-M",de:"Omega-M angreifen",fr:"Attaquez Oméga-M",ja:"オメガMに攻撃",cn:"攻击男性",ko:"오메가 M 공격",tc:"攻擊男性"}}},{id:"O12N Packet Filter M",type:"GainsEffect",netRegex:{effectId:"67C"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Attack Omega-F",de:"Omega-W angreifen",fr:"Attaquez Oméga-F",ja:"オメガFに攻撃",cn:"攻击女性",ko:"오메가 F 공격",tc:"攻擊女性"}}}],timelineReplace:[{locale:"de",replaceSync:{"Calculations indicate increased probability of defeat":"Warnung. Erhöhte Wahrscheinlichkeit einer Niederlage","Omega(?!-)":"Omega","Omega-M":"Omega-M","Optical Unit":"Optikmodul","Progress to party combat":"Initiiere Gruppenkampf","<blip> Limits of single combatant":"<biep> Leistungsgrenze als Einzelkämpfer","<blip> Warning\\. Calculations indicate":"<biep> Warnung. Erhöhte Wahrscheinlichkeit"},replaceText:{"Beyond Strength":"Schildkombo G","Cosmo Memory":"Kosmospeicher",Discharger:"Entlader","Efficient Bladework":"Effiziente Klingenführung","Electric Slide":"Elektrosturz",Firewall:"Sicherungssystem",Floodlight:"Flutlicht","Ground Zero":"Explosionszentrum","Laser Shower":"Laserschauer","Optical Laser":"Optischer Laser F","Optimized Blade Dance":"Omega-Schwertertanz","Optimized Blizzard III":"Omega-Eisga","Optimized Fire III":"Omega-Feuga","Optimized Meteor":"Omega-Meteor","Optimized Passage of Arms":"Optimierter Waffengang","Optimized Sagittarius Arrow":"Omega-Choral der Pfeile","Program Alpha":"Alpha-Programm",Resonance:"Resonanz","Solar Ray":"Sonnenstrahl",Spotlight:"Scheinwerfer","Subject Simulation F":"Transformation W","Subject Simulation M":"Transformation M","Superliminal Steel":"Klingenkombo B",Suppression:"Hilfsprogramm F","Synthetic Blades":"Synthetische Klinge","Synthetic Shield":"Synthetischer Schild"}},{locale:"fr",replaceSync:{"Calculations indicate increased probability of defeat":"Forte augmentation des probabilités de défaite","Omega(?!-)":"Oméga","Omega-M":"Oméga-M","Optical Unit":"unité optique","Progress to party combat":"Limites du combat en solitaire atteintes","<blip> Limits of single combatant":"Bip... Bip... Limites du combat en solitaire","<blip> Warning\\. Calculations indicate":"Alerte... Alerte... Forte augmentation"},replaceText:{"Beyond Strength":"Combo bouclier G","Cosmo Memory":"Cosmomémoire",Discharger:"Déchargeur","Efficient Bladework":"Lame active","Electric Slide":"Glissement Oméga",Firewall:"Programme protecteur",Floodlight:"Projecteur","Ground Zero":"Ruée féroce","Laser Shower":"Pluie de lasers","Optical Laser":"Laser optique F","Optimized Blade Dance":"Danse de la lame Oméga","Optimized Blizzard III":"Méga Glace Oméga","Optimized Fire III":"Méga Feu Oméga","Optimized Meteor":"Météore Oméga","Optimized Passage of Arms":"Passe d'armes Oméga","Optimized Sagittarius Arrow":"Flèche du sagittaire Oméga","Program Alpha":"Programme Alpha",Resonance:"Résonance","Solar Ray":"Rayon solaire",Spotlight:"Phare","Subject Simulation F":"Transformation F","Subject Simulation M":"Simulation de sujet M","Superliminal Steel":"Combo lame B",Suppression:"Programme d'assistance F","Synthetic Blades":"Lame optionnelle","Synthetic Shield":"Bouclier optionnel"}},{locale:"ja",replaceSync:{"Omega(?!-)":"オメガ","Omega-M":"オメガM","Optical Unit":"オプチカルユニット","Progress to party combat":"単独戦闘による限界を確認","<blip> Limits of single combatant":"分析……単独戦闘による","<blip> Warning\\. Calculations indicate":"警告……警告……敗北の危険性が上昇……"},replaceText:{"Beyond Strength":"シールドコンボG","Cosmo Memory":"コスモメモリー",Discharger:"ディスチャージャー","Efficient Bladework":"ソードアクション","Electric Slide":"オメガスライド",Firewall:"ガードプログラム",Floodlight:"フラッドライト","Ground Zero":"急襲","Laser Shower":"レーザーシャワー","Optical Laser":"オプチカルレーザーF","Optimized Blade Dance":"ブレードダンス・オメガ","Optimized Blizzard III":"ブリザガ・オメガ","Optimized Fire III":"ファイラ・オメガ","Optimized Meteor":"メテオ・オメガ","Optimized Passage of Arms":"パッセージ・オブ・オメガ","Optimized Sagittarius Arrow":"サジタリウスアロー・オメガ","Program Alpha":"プログラム・アルファ",Resonance:"レゾナンス","Solar Ray":"ソーラレイ",Spotlight:"スポットライト","Subject Simulation F":"トランスフォームF","Subject Simulation M":"トランスフォームM","Superliminal Steel":"ブレードコンボB",Suppression:"援護プログラムF","Synthetic Blades":"ブレードオプション","Synthetic Shield":"シールドオプション"}},{locale:"cn",replaceSync:{"Calculations indicate increased probability of defeat":"警告……警告……失败的危险性上升……","Omega(?!-)":"欧米茄","Omega-M":"欧米茄M","Optical Unit":"视觉组","Progress to party combat":"确认到单独战斗的极限","<blip> Limits of single combatant":"分析……确认到单","<blip> Warning\\. Calculations indicate":"警告……警告……失败的危险性上升……"},replaceText:{"Beyond Strength":"盾连击G","Cosmo Memory":"宇宙记忆",Discharger:"能量放出","Efficient Bladework":"剑击","Electric Slide":"欧米茄滑跃",Firewall:"防御程序",Floodlight:"泛光灯","Ground Zero":"急袭","Laser Shower":"激光骤雨","Optical Laser":"光学射线F","Optimized Blade Dance":"欧米茄刀光剑舞","Optimized Blizzard III":"欧米茄冰封","Optimized Fire III":"欧米茄烈炎","Optimized Meteor":"欧米茄陨石流星","Optimized Passage of Arms":"欧米茄通道","Optimized Sagittarius Arrow":"欧米茄射手天箭","Program Alpha":"程序·阿尔法",Resonance:"共鸣","Solar Ray":"太阳射线",Spotlight:"聚光灯","Subject Simulation F":"变形F","Subject Simulation M":"变形M","Superliminal Steel":"剑连击B",Suppression:"援护程序F","Synthetic Blades":"合成剑","Synthetic Shield":"合成盾"}},{locale:"tc",replaceSync:{"Calculations indicate increased probability of defeat":"警告……警告……失敗的危險性上升……","Omega(?!-)":"歐米茄","Omega-M":"歐米茄M","Optical Unit":"視覺組","Progress to party combat":"確認到單獨戰鬥的極限","<blip> Limits of single combatant":"分析……確認到單","<blip> Warning\\. Calculations indicate":"警告……警告……失敗的危險性上升……"},replaceText:{"Beyond Strength":"盾連擊G","Cosmo Memory":"宇宙記憶",Discharger:"能量放出","Efficient Bladework":"劍擊","Electric Slide":"急襲",Firewall:"防禦程式",Floodlight:"泛光燈","Ground Zero":"歐米茄滑躍","Laser Shower":"雷射驟雨","Optical Laser":"光學射線F","Optimized Blade Dance":"歐米茄刀光劍舞","Optimized Blizzard III":"歐米茄大暴雪","Optimized Fire III":"歐米茄・中火焰","Optimized Meteor":"歐米茄隕石流星","Optimized Passage of Arms":"歐米茄武裝戍衛","Optimized Sagittarius Arrow":"歐米茄射手天箭","Program Alpha":"程式·阿爾法",Resonance:"共鳴","Solar Ray":"太陽射線",Spotlight:"聚光燈","Subject Simulation F":"變形F","Subject Simulation M":"變形M","Superliminal Steel":"劍連擊B",Suppression:"援護程式F","Synthetic Blades":"合成劍","Synthetic Shield":"合成盾"}},{locale:"ko",replaceSync:{"Omega(?!-)":"오메가","Omega-M":"오메가 M","Optical Unit":"광학 유닛","Progress to party combat":"단독 전투 한계 확인","Calculations indicate increased probability of defeat":"패배 위험성 상승","<blip> Limits of single combatant":"분석…… 단독 전투 한계","<blip> Warning\\. Calculations indicate":"패배 위험성 상승"},replaceText:{"Beyond Strength":"방패 연격 G","Cosmo Memory":"세계의 기억",Discharger:"방출","Efficient Bladework":"검격","Electric Slide":"오메가 슬라이드",Firewall:"방어 프로그램",Floodlight:"투광 조명","Ground Zero":"급습","Laser Shower":"레이저 세례","Optical Laser":"광학 레이저 F","Optimized Blade Dance":"쾌검난무: 오메가","Optimized Blizzard III":"블리자가: 오메가","Optimized Fire III":"파이라: 오메가","Optimized Meteor":"메테오: 오메가","Optimized Passage of Arms":"오메가의 결의","Optimized Sagittarius Arrow":"궁수자리 화살: 오메가","Program Alpha":"프로그램 알파",Resonance:"공명","Solar Ray":"태양 광선",Spotlight:"집중 조명","Subject Simulation F":"형태 변경 F","Subject Simulation M":"형태 변경 M","Superliminal Steel":"칼날 연격 B",Suppression:"지원 프로그램 F","Synthetic Blades":"칼날 장착","Synthetic Shield":"방패 장착"}}]},o12n_default=triggerSet;__add("04-sb/raid/o12n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "Start"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
15.3 "Solar Ray" Ability { id: "330F", source: "Omega-M" } window 16,3
20.4 "Program Alpha" Ability { id: "3308", source: "Omega-M" }
23.5 "Floodlight" Ability { id: "3309", source: "Omega-M" }
27.5 "Spotlight" Ability { id: "330A", source: "Omega-M" }
27.7 "Efficient Bladework" Ability { id: "32FF", source: "Omega-M" }
38.0 "Subject Simulation F" Ability { id: "32F1", source: "Omega-M" }
50.4 "Discharger" Ability { id: "32F6", source: "Omega-M" }
61.7 "Optimized Fire III" Ability { id: "330D", source: "Omega-M" }
66.9 "Optimized Blizzard III" Ability { id: "3303", source: "Omega-M" }
75.1 "Laser Shower" Ability { id: "3312", source: "Omega-M" }
92.5 "Synthetic Blades" Ability { id: "3301", source: "Omega-M" }
100.6 "Optimized Fire III" Ability { id: "330D", source: "Omega-M" }
105.9 "Superliminal Steel" Ability { id: "3305", source: "Omega-M" }
111.0 "Optimized Blizzard III" Ability { id: "3303", source: "Omega-M" }
122.3 "Subject Simulation M" Ability { id: "32F4", source: "Omega-M" }
134.7 "Efficient Bladework" Ability { id: "32F3", source: "Omega-M" }
141.0 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" }
149.1 "Program Alpha" Ability { id: "3308", source: "Omega-M" }
152.2 "Floodlight" Ability { id: "3309", source: "Omega-M" }
156.2 "Spotlight" Ability { id: "330A", source: "Omega-M" }
156.4 "Beyond Strength" Ability { id: "3300", source: "Omega-M" }
162.6 "Efficient Bladework" Ability { id: "32FF", source: "Omega-M" }
175.9 "Laser Shower" Ability { id: "3311", source: "Omega-M" }
184.2 "Solar Ray" Ability { id: "330F", source: "Omega-M" } # drift -0.047
191.4 "Laser Shower" Ability { id: "3311", source: "Omega-M" } # drift 0.045
196.7 "Subject Simulation F" Ability { id: "32F1", source: "Omega-M" }
209.1 "Discharger" Ability { id: "32F6", source: "Omega-M" }
215.3 "Synthetic Blades" Ability { id: "3301", source: "Omega-M" }
223.5 "Optimized Fire III" Ability { id: "330D", source: "Omega-M" } # drift -0.043001
228.7 "Superliminal Steel" Ability { id: "3305", source: "Omega-M" } # drift -0.046
233.8 "Optimized Blizzard III" Ability { id: "3303", source: "Omega-M" }
246.9 "Laser Shower" Ability { id: "3312", source: "Omega-M" }
282.2 "Solar Ray" Ability { id: "330F", source: "Omega-M" } window 20,20 jump 15.3
287.3 "Program Alpha"
290.4 "Floodlight"
294.4 "Spotlight"
294.6 "Efficient Bladework"
304.9 "Subject Simulation F"
317.3 "Discharger"
500.0 "--sync--" BattleTalk2 { instanceContentTextId: "508C" } window 500,0
514.0 "Ground Zero" Ability { id: "3313", source: "Omega-M" } # drift 0.045001
514.0 "Electric Slide" Ability { id: "3314", source: "Omega" }
522.0 "Efficient Bladework" Ability { id: "32F3", source: "Omega-M" } # drift -0.045
522.0 "Discharger" Ability { id: "32F6", source: "Omega" }
526.3 "Optimized Passage of Arms" Ability { id: "3316", source: "Omega-M" } window 550,50
587.5 "Laser Shower Enrage"
700.0 "--sync--" Ability { id: "3319", source: "Omega" } window 700,0
711.0 "Ground Zero" Ability { id: "3313", source: "Omega-M" }
711.0 "Electric Slide" Ability { id: "3314", source: "Omega" }
719.1 "Efficient Bladework" Ability { id: "32F3", source: "Omega-M" } # drift -0.044
719.1 "Discharger" Ability { id: "32F6", source: "Omega" }
725.1 "Firewall" Ability { id: "3392", source: "Omega-M" } window 100,10
737.1 "Synthetic Blades/Shield" # branching
737.1 "--sync--" Ability { id: "32FD", source: "Omega-M" } window 20,20 jump 937.1 # shield
737.1 "--sync--" Ability { id: "3301", source: "Omega" } window 20,20 jump 1137.1 # blades
739.1 "Laser Shower"
937.1 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" }
939.1 "Laser Shower" Ability { id: "3312", source: "Omega" }
947.1 "Optimized Fire III" Ability { id: "330D", source: "Omega" }
947.1 "Beyond Strength" Ability { id: "3300", source: "Omega-M" }
952.1 "Optimized Blizzard III" Ability { id: "3303", source: "Omega" }
953.1 "Efficient Bladework" Ability { id: "32FF", source: "Omega-M" }
963.1 "Solar Ray" Ability { id: "330F", source: "Omega-M" }
985.4 "Cosmo Memory" Ability { id: "331B", source: "Omega-M" }
992.5 "Resonance" Ability { id: "3394", source: "Omega-M" } # drift -0.046001
1008.6 "Suppression" Ability { id: "331E", source: "Omega-M" } # drift -0.044999
1013.6 "Optical Laser" Ability { id: "3320", source: "Optical Unit" }
1016.6 "Optimized Meteor" Ability { id: "3325", source: "Omega-M" }
1016.8 "Optimized Sagittarius Arrow" Ability { id: "3323", source: "Omega-M" } # drift -0.044
1027.7 "Optimized Blade Dance" Ability { id: "3322", source: "Omega" }
1035.7 "Synthetic Blades" Ability { id: "3301", source: "Omega" } window 20,20 jump 1478.4
1037.7 "Laser Shower"
1044.9 "Program Alpha"
1044.9 "Optimized Fire III"
1047.9 "Floodlight"
1051.1 "Superliminal Steel"
1051.9 "Spotlight"
1055.9 "Efficient Bladework"
1056.1 "Optimized Blizzard III"
1137.1 "Synthetic Blades" Ability { id: "3301", source: "Omega" }
1139.1 "Laser Shower" Ability { id: "3311", source: "Omega-M" }
1146.4 "Program Alpha" Ability { id: "3308", source: "Omega-M" }
1146.5 "Optimized Fire III" Ability { id: "330D", source: "Omega" }
1149.5 "Floodlight" Ability { id: "3309", source: "Omega-M" }
1152.9 "Superliminal Steel" Ability { id: "3305", source: "Omega" }
1153.5 "Spotlight" Ability { id: "331A", source: "Omega-M" } # drift -0.049001
1157.6 "Efficient Bladework" Ability { id: "32FF", source: "Omega-M" }
1158.1 "Optimized Blizzard III" Ability { id: "3303", source: "Omega" }
1168.9 "Solar Ray" Ability { id: "330F", source: "Omega-M" }
1192.0 "Cosmo Memory" Ability { id: "331B", source: "Omega-M" }
1199.3 "Resonance" Ability { id: "3394", source: "Omega-M" }
1215.8 "Suppression" Ability { id: "331E", source: "Omega-M" }
1220.9 "Optical Laser" Ability { id: "3320", source: "Optical Unit" }
1224.1 "Optimized Meteor" Ability { id: "3325", source: "Omega-M" }
1224.3 "Optimized Sagittarius Arrow" Ability { id: "3323", source: "Omega-M" }
1235.4 "Optimized Blade Dance" Ability { id: "3322", source: "Omega" }
1243.6 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" } window 20,20 jump 1400
1245.6 "Laser Shower"
1254.1 "Optimized Fire III"
1254.2 "Beyond Strength"
1259.3 "Optimized Blizzard III"
1260.3 "Efficient Bladework"
1270.6 "Cosmo Memory"
1277.8 "Resonance"
1400.0 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" }
1402.0 "Laser Shower" Ability { id: "3312", source: "Omega" }
1410.5 "Optimized Fire III" Ability { id: "330D", source: "Omega" }
1410.6 "Beyond Strength" Ability { id: "3300", source: "Omega-M" }
1415.7 "Optimized Blizzard III" Ability { id: "3303", source: "Omega" }
1416.7 "Efficient Bladework" Ability { id: "32FF", source: "Omega-M" }
1427.0 "Cosmo Memory" Ability { id: "331B", source: "Omega-M" }
1434.2 "Resonance" Ability { id: "3394", source: "Omega-M" } # drift 0.045001
1450.8 "Suppression" Ability { id: "331E", source: "Omega-M" }
1455.8 "Optical Laser" Ability { id: "3320", source: "Optical Unit" }
1459.0 "Optimized Meteor" Ability { id: "3325", source: "Omega-M" }
1459.2 "Optimized Sagittarius Arrow" Ability { id: "3323", source: "Omega-M" }
1470.3 "Optimized Blade Dance" Ability { id: "3322", source: "Omega" }
1478.4 "Synthetic Blades" Ability { id: "3301", source: "Omega" }
1480.4 "Laser Shower" Ability { id: "3311", source: "Omega-M" }
1487.6 "Program Alpha" Ability { id: "3308", source: "Omega-M" }
1487.6 "Optimized Fire III" Ability { id: "330D", source: "Omega" }
1490.6 "Floodlight" Ability { id: "3309", source: "Omega-M" }
1493.8 "Superliminal Steel" Ability { id: "3305", source: "Omega" }
1494.6 "Spotlight" Ability { id: "331A", source: "Omega-M" }
1498.6 "Efficient Bladework" Ability { id: "32FF", source: "Omega-M" }
1498.8 "Optimized Blizzard III" Ability { id: "3303", source: "Omega" }
1509.8 "Cosmo Memory" Ability { id: "331B", source: "Omega-M" }
1516.8 "Resonance" Ability { id: "3394", source: "Omega-M" }
1532.9 "Suppression" Ability { id: "331E", source: "Omega-M" }
1537.9 "Optical Laser" Ability { id: "3320", source: "Optical Unit" }
1540.9 "Optimized Meteor" Ability { id: "3325", source: "Omega-M" }
1541.1 "Optimized Sagittarius Arrow" Ability { id: "3323", source: "Omega-M" }
1551.9 "Optimized Blade Dance" Ability { id: "3322", source: "Omega" }
1560.0 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" } window 20,20 jump 1400
1562.0 "Laser Shower"
1570.5 "Optimized Fire III"
1570.6 "Beyond Strength"
1575.7 "Optimized Blizzard III"
1576.7 "Efficient Bladework"
1587.0 "Cosmo Memory"
1594.2 "Resonance"
1800.0 "Enrage" BattleTalk2 { instanceContentTextId: "(508F|5090)" } window 1800,0
1806.0 "Laser Shower Enrage" Ability { id: "3311", source: "Omega-M" } window 20,20
1806.0 "Laser Shower Enrage" Ability { id: "3312", source: "Omega" } window 20,20
1812.0 "Laser Shower Enrage"
1818.0 "Laser Shower Enrage"
1824.0 "Laser Shower Enrage"
1832.0 "Laser Shower Enrage"
1838.0 "Laser Shower Enrage"`);__add("04-sb/raid/o12n.ts",o12n_default);})();
