(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"SohmAlHard",zoneId:zone_id_default.SohmAlHard,timelineFile:"sohm_al_hard.txt",timelineTriggers:[{id:"Sohm Al Hard Wild Horn",regex:/Wild Horn/,beforeSeconds:4,response:Responses.tankBuster()}],triggers:[{id:"Sohm Al Hard Inflammable Fumes",type:"Ability",netRegex:{id:"1C30",source:"The Leightonward",capture:!1},response:Responses.aoe()},{id:"Sohm Al Hard Glorious Blaze",type:"StartsUsing",netRegex:{id:"1C32",source:"Spore Sac",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from large pod",de:"Weg vom großen Pod",fr:"Éloignez-vous des spores",ja:"スポアサックから離れる",cn:"远离大孢囊",ko:"큰 포자 주머니에게서 떨어지기",tc:"遠離大孢囊"}}},{id:"Sohm Al Hard Excretion",type:"GainsEffect",netRegex:{effectId:"0E"},condition:data=>data.CanCleanse(),infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Cleanse ${player}",de:"Reinige ${player}",fr:"Guérison sur ${player}",ja:"エスナ：${player}",cn:"康复${player}",ko:"${player} 에스나",tc:"復原 ${player}"}}},{id:"Sohm Al Hard Ripper Claw",type:"StartsUsing",netRegex:{id:"1C37",source:"Gowrow",capture:!1},response:Responses.awayFromFront()},{id:"Sohm Al Hard Tail Smash",type:"StartsUsing",netRegex:{id:"1C35",source:"Gowrow",capture:!1},response:Responses.goFrontOrSides()},{id:"Sohm Al Hard Tail Swing",type:"StartsUsing",netRegex:{id:"1C36",source:"Gowrow",capture:!1},response:Responses.getOut()},{id:"Sohm Al Hard Wild Charge",type:"StartsUsing",netRegex:{id:"1C39",source:"Gowrow",capture:!1},response:Responses.awayFromFront()},{id:"Sohm Al Hard Hot Charge",type:"StartsUsing",netRegex:{id:"1C3A",source:"Gowrow",capture:!1},response:Responses.awayFromFront()},{id:"Sohm Al Hard Fireball",type:"StartsUsing",netRegex:{id:"1C3B",source:"Gowrow",capture:!1},response:Responses.awayFromFront()},{id:"Sohm Al Hard Lava Flow",type:"StartsUsing",netRegex:{id:"1C3C",source:"Gowrow",capture:!1},response:Responses.awayFromFront()},{id:"Sohm Al Hard Flying Press",type:"StartsUsing",netRegex:{id:"1C3E",source:"Lava Scorpion"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop puddle outside",de:"Fläche draußen ablegen",fr:"Déposez la zone au sol à l'extérieur",ja:"外周に置く",cn:"人群外放圈圈",ko:"바깥쪽으로 장판 유도하기",tc:"人群外放圈圈"}}},{id:"Sohm Al Hard Deadly Thrust",type:"StartsUsing",netRegex:{id:["1C40","1C48"],source:["Lava Scorpion","The Scorpion's Tail"]},response:Responses.tankBuster()},{id:"Sohm Al Hard Hiss",type:"StartsUsing",netRegex:{id:"1C45",source:"Lava Scorpion",capture:!1},response:Responses.killAdds()}],timelineReplace:[{locale:"de",replaceSync:{"The Wound":"Wunde","The Scorpion's Tail":"Schwanzskorpion","The Lava Tube":"Lavagrotte","The Leightonward":"Hortigolem","Small Spore Sac":"klein(?:e|er|es|en) Sporensack","(?<!Small )Spore Sac":"Sporensack","Lava Scorpion":"Lavaskorpion",Gowrow:"Gowrow"},replaceText:{"\\(Back\\)":"(Hinten)","\\(Front\\)":"(Vorne)","\\(Readies\\)":"(Vorbereitung)","\\(Ring\\)":"(Ring)","Wild Horn":"Wildes Horn","Spore Sac":"Sporensack","Realm Shaker":"Erderschütterer","Molten Silk":"Geschmolzene Seide","Inflammable Fumes":"Entzündliches Gas",Hiss:"Zischen","Glorious Blaze":"Zündung","Flying Press":"Flugdruck",Excretion:"Schleim","Deadly Thrust":"Tödliche Durchbohrung"}},{locale:"fr",replaceSync:{"The Wound":"La Plaie","The Lava Tube":"Tunnel de lave","The Leightonward":"Chortocyon","Small Spore Sac":"petit sac de spores","Lava Scorpion":"scorpion de lave","The Scorpion's Tail":"queue du scorpion","(?<!Small )Spore Sac":"Sac de spores",Gowrow:"Gowrow"},replaceText:{"\\(Back\\)":"(Derrière)","\\(Front\\)":"(Devant)","\\(Readies\\)":"(Préparation)","\\(Ring\\)":"(Anneau)","Wild Horn":"Corne sauvage","(?<!Small )Spore Sac":"Sac de spores","Realm Shaker":"Secousse tellurique","Molten Silk":"Soie en fusion","Inflammable Fumes":"Gaz inflammable",Hiss:"Sifflet","Glorious Blaze":"Embrasement","Flying Press":"Aplatissement",Excretion:"Mucus","Deadly Thrust":"Transpercement mortel"}},{locale:"ja",replaceSync:{"The Wound":"霊峰の傷","The Lava Tube":"大溶岩窟","The Leightonward":"レイトンワード","Small Spore Sac":"スモール・スポアサック","Lava Scorpion":"ラーヴァ・スコーピオン","The Scorpion's Tail":"テイル・スコーピオン","(?<!Small )Spore Sac":"スポアサック",Gowrow:"ガウロウ"},replaceText:{"\\(Adds x2\\)":"(2つ 雑魚)","\\(Adds x4\\)":"(4つ 雑魚)","\\(Back\\)":"(後ろ)","\\(Front\\)":"(前)","\\(Readies\\)":"(構え)","\\(Ring\\)":"(輪)","Wild Horn":"ワイルドホーン","Spore Sac":"スポアサック","Realm Shaker":"レルムシェーカー","Molten Silk":"モルテンシルク","Inflammable Fumes":"可燃性ガス",Hiss:"呼び寄せ","Glorious Blaze":"引火","Flying Press":"フライングプレス",Excretion:"粘液","Deadly Thrust":"デッドリースラスト"}},{locale:"cn",replaceSync:{Gowrow:"高牢怪龙","The Wound":"灵伤","The Scorpion's Tail":"尖尾蝎","The Lava Tube":"大熔岩窟","The Leightonward":"莱顿瓦德","Small Spore Sac":"小型孢囊","(?<!Small )Spore Sac":"孢囊","Lava Scorpion":"熔岩蝎"},replaceText:{"\\(Adds x2\\)":"(小怪x2)","\\(Adds x4\\)":"(小怪x4)","\\(Back\\)":"(后)","\\(Front\\)":"(前)","\\(Readies\\)":"(准备)","\\(Ring\\)":"(月环)","Wild Horn":"野性利角","Spore Sac":"孢囊","Realm Shaker":"震撼领域","Molten Silk":"炎丝喷射","Inflammable Fumes":"可燃性气体",Hiss:"呼唤","Glorious Blaze":"引火","Flying Press":"飞跃重压",Excretion:"粘液","Deadly Thrust":"致命尾刺"}},{locale:"tc",replaceSync:{Gowrow:"高牢怪龍","The Wound":"靈傷","The Scorpion's Tail":"尖尾蠍","The Lava Tube":"大熔岩窟","The Leightonward":"萊頓瓦德","Small Spore Sac":"小型孢囊","(?<!Small )Spore Sac":"孢囊","Lava Scorpion":"熔岩蠍"},replaceText:{"\\(Adds x2\\)":"(小怪x2)","\\(Adds x4\\)":"(小怪x4)","\\(Back\\)":"(後)","\\(Front\\)":"(前)","\\(Readies\\)":"(準備)","\\(Ring\\)":"(月環)","Wild Horn":"野性利角","Spore Sac":"孢囊","Realm Shaker":"震撼領域","Molten Silk":"炎絲噴射","Inflammable Fumes":"可燃性氣體",Hiss:"呼喚","Glorious Blaze":"引火","Flying Press":"飛躍重壓",Excretion:"黏液","Deadly Thrust":"致命尾刺"}},{locale:"ko",replaceSync:{Gowrow:"가우로우","The Wound":"영봉의 상처","The Lava Tube":"대용암굴","The Leightonward":"레이튼워드","Small Spore Sac":"작은 포자 주머니","Lava Scorpion":"용암 전갈","The Scorpion's Tail":"꼬리 전갈","(?<!Small )Spore Sac":"포자 주머니"},replaceText:{"Wild Horn":"사나운 뿔","Spore Sac":"포자 주머니","Realm Shaker":"파멸 영역","Molten Silk":"용암 분사","Inflammable Fumes":"가연성 가스",Hiss:"불러내기","Glorious Blaze":"불붙이기","Flying Press":"도약 내리찍기",Excretion:"점액","Deadly Thrust":"죽음의 꼬리"}}]},sohm_al_hard_default=triggerSet;__add("03-hw/dungeon/sohm_al_hard.txt",`hideall "--sync--"
hideall "--Reset--"
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "64C" } window 0,1
2.4 "--sync--" Ability { id: "5B5", source: "The Leightonward" } window 2.4,1
6.1 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" } window 6.1,5
13.2 "Inflammable Fumes (Readies)" Ability { id: "1C30", source: "The Leightonward" }
17.2 "Inflammable Fumes" Ability { id: "1C31", source: "The Leightonward" } window 15,15
22.4 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" }
27.5 "Spore Sac" Ability { id: "1C2F", source: "The Leightonward" }
33.6 "Inflammable Fumes (Readies)" Ability { id: "1C30", source: "The Leightonward" }
37.6 "Inflammable Fumes" Ability { id: "1C31", source: "The Leightonward" } window 15,15
40.7 "Glorious Blaze" Ability { id: "1C33", source: "Small Spore Sac" }
44.9 "Excretion" Ability { id: "1C2E", source: "The Leightonward" }
49.0 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" }
55.1 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" }
60.2 "Spore Sac" Ability { id: "1C2F", source: "The Leightonward" }
66.3 "Inflammable Fumes (Readies)" Ability { id: "1C30", source: "The Leightonward" }
70.3 "Inflammable Fumes" Ability { id: "1C31", source: "The Leightonward" } window 15,15
73.3 "Glorious Blaze" Ability { id: "1C33", source: "Small Spore Sac" }
84.6 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" }
92.9 "Excretion" Ability { id: "1C2E", source: "The Leightonward" }
98.0 "Spore Sac" Ability { id: "1C2F", source: "The Leightonward" }
104.2 "Inflammable Fumes (Readies)" Ability { id: "1C30", source: "The Leightonward" }
108.2 "Inflammable Fumes" Ability { id: "1C31", source: "The Leightonward" } window 15,15
111.2 "Glorious Blaze" Ability { id: "1C33", source: "Small Spore Sac" }
124.4 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" }
130.5 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" }
137.6 "Inflammable Fumes (Readies)" Ability { id: "1C30", source: "The Leightonward" }
141.6 "Inflammable Fumes" Ability { id: "1C31", source: "The Leightonward" } window 15,15
143.8 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" }
150.0 "Wild Horn" Ability { id: "1C2D", source: "The Leightonward" } jump 84.6
158.2 "Excretion"
163.3 "Spore Sac"
169.5 "Inflammable Fumes (Readies)"
173.5 "Inflammable Fumes"
176.5 "Glorious Blaze"
189.7 "Wild Horn"
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "763" } window 2000,1
2012.0 "Molten Silk (Front)" Ability { id: "1C43", source: "Lava Scorpion" } window 12,5
2022.2 "Flying Press" Ability { id: "1C3E", source: "Lava Scorpion" }
2038.4 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" }
2045.6 "Hiss (Adds x2)" Ability { id: "1C45", source: "Lava Scorpion" } window 15,15
2068.8 "Realm Shaker" Ability { id: "1C41", source: "Lava Scorpion" }
2079.4 "Flying Press" Ability { id: "1C3E", source: "Lava Scorpion" }
2091.6 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" }
2101.8 "Molten Silk (Front)" Ability { id: "1C43", source: "Lava Scorpion" }
2106.9 "Molten Silk (Back)" Ability { id: "1C44", source: "Lava Scorpion" }
2118.6 "Hiss (Adds x4)" Ability { id: "1C45", source: "Lava Scorpion" } window 15,15
2123.7 "Molten Silk (Ring)" Ability { id: "1C42", source: "Lava Scorpion" }
2129.8 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" }
2150.0 "Flying Press" Ability { id: "1C3E", source: "Lava Scorpion" }
2156.1 "Flying Press" Ability { id: "1C3E", source: "Lava Scorpion" }
2167.3 "Molten Silk (Front)" Ability { id: "1C43", source: "Lava Scorpion" }
2172.4 "Molten Silk (Back)" Ability { id: "1C44", source: "Lava Scorpion" }
2182.0 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" }
2187.1 "Flying Press" Ability { id: "1C3E", source: "Lava Scorpion" }
2196.3 "Realm Shaker" Ability { id: "1C41", source: "Lava Scorpion" } window 15,15
2202.0 "Molten Silk (Ring)" Ability { id: "1C42", source: "Lava Scorpion" }
2211.2 "Hiss (Adds x2)" Ability { id: "1C45", source: "Lava Scorpion" }
2221.3 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" }
2231.5 "Molten Silk (Back)" Ability { id: "1C44", source: "Lava Scorpion" }
2237.1 "Molten Silk (Front)" Ability { id: "1C43", source: "Lava Scorpion" }
2246.3 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" }
2254.5 "Realm Shaker" Ability { id: "1C41", source: "Lava Scorpion" } window 15,15
2260.2 "Molten Silk (Ring)" Ability { id: "1C42", source: "Lava Scorpion" }
2269.4 "Hiss (Adds x2)" Ability { id: "1C45", source: "Lava Scorpion" }
2279.5 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" }
2289.7 "Molten Silk (Back)" Ability { id: "1C44", source: "Lava Scorpion" }
2295.3 "Molten Silk (Front)" Ability { id: "1C43", source: "Lava Scorpion" }
2304.5 "Deadly Thrust" Ability { id: "1C40", source: "Lava Scorpion" } jump 2246.3
2312.7 "Realm Shaker"
2318.4 "Molten Silk (Ring)"
2327.6 "Hiss (Adds x2)"
2337.7 "Deadly Thrust"
2347.9 "Molten Silk (Back)"`);__add("03-hw/dungeon/sohm_al_hard.ts",sohm_al_hard_default);})();
