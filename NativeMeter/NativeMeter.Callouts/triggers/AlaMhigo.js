(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlaMhigo",zoneId:zone_id_default.AlaMhigo,timelineFile:"ala_mhigo.txt",timelineTriggers:[{id:"Ala Mhigo Umoving Troika",regex:/Unmoving Troika/,beforeSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"Ala Mhigo Electromagnetic Field",type:"StartsUsing",netRegex:{id:"204D",source:"Magitek Scorpion",capture:!1},response:Responses.aoe()},{id:"Ala Mhigo Mana Burst",type:"StartsUsing",netRegex:{id:"204F",source:"Aulus Mal Asina",capture:!1},response:Responses.aoe()},{id:"Ala Mhigo Demimagicks",type:"StartsUsing",netRegex:{id:"205D",source:"Aulus Mal Asina",capture:!1},response:Responses.spread()},{id:"Ala Mhigo Storm",type:"StartsUsing",netRegex:{id:["2066","2587"],source:"Zenos Yae Galvus",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Out of blue circle",de:"Raus aus dem blauen Kreis",fr:"Sortez du cercle bleu",ja:"青い円から離れる",cn:"离开蓝圈",ko:"파란 원 바깥으로",tc:"離開藍圈"}}},{id:"Ala Mhigo Swell",type:"StartsUsing",netRegex:{id:["2065","2586"],source:"Zenos Yae Galvus",capture:!1},response:Responses.knockback()},{id:"Ala Mhigo Sword",type:"StartsUsing",netRegex:{id:["2068","2588"],source:"Zenos Yae Galvus",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Protean",de:"Um den Boss verteilen",fr:"Changement",ja:"ボスを基準として散開",cn:"绕boss散开",ko:"산개",tc:"繞boss散開"}}},{id:"Ala Mhigo Lightless Spark",type:"Tether",netRegex:{id:"0029",source:"Zenos Yae Galvus"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Face tether out",de:"Verbindung nach draußen richten",fr:"Lien vers l'extérieur",ja:"線を外へ向ける",cn:"向场外引导连线",ko:"본진 바깥으로 선 유도하기",tc:"向場外引導連線"}}},{id:"Ala Mhigo Concentrativity",type:"StartsUsing",netRegex:{id:"206D",source:"Zenos Yae Galvus",capture:!1},response:Responses.aoe()}],timelineReplace:[{locale:"de",replaceSync:{"Aulus Mal Asina":"Aulus mal Asina","Magitek Scorpion":"Wachskorpion","Prototype Bit":"experimentell(?:e|er|es|en) Drohne","Rhalgr's Gate":"Rhalgrs Tor","The Chamber of Knowledge":"Wiege des Wissens","The Hall of the Griffin":"Halle des Greifen","The Storm":"Durch den Mahlstrom","Zenos Yae Galvus":"Zenos yae Galvus"},replaceText:{"Aetherochemical Grenado":"Magitek-Granate","Art of the Storm":"Kunst des Sturmes","Art of the Swell":"Kunst des Windes","Art of the Sword":"Kunst des Schwertes",Concentrativity:"Konzentriertheit",Demimagicks:"Demimagie","Electromagnetic Field":"Elektromagnetisches Feld","Integrated Aetheromodulator":"Linearbeschleuniger","Lightless Spark":"Lichtloser Funke","Lock On":"Feststellen","Magitek Disruptor":"Magitek-Disruptor","Magitek Ray":"Magitek-Laser","Mana Burst":"Mana-Knall",Mindjack:"Gehirnwäsche","Order To Charge":"Angriffsbefehl","Order To Fire":"Feuerbefehl","Storm, Swell, Sword":"Wind, Sturm, Schwert","Storm\\?/Swell\\?(?!/Sword)":"Wind?/Sturm?","Storm\\?/Swell\\?/Sword\\?":"Wind?/Sturm?/Schwert?","Swell/Sword":"Sturm/Win","Tail Laser":"Schweiflaser","Target Search":"Zielsucher","Unmoving Troika":"Unbewegte Troika","Vein Splitter":"Erdader-Spalter"}},{locale:"fr",replaceSync:{"Aulus Mal Asina":"Aulus mal Asina","Magitek Scorpion":"Scorpion magitek","Prototype Bit":"Drone prototype","Rhalgr's Gate":"Porte de Rhalgr","The Chamber of Knowledge":"Chambre du Savoir","The Hall of the Griffin":"Salle du Griffon","The Storm":"Spirale du chaos","Zenos Yae Galvus":"Zenos yae Galvus"},replaceText:{"\\?":" ?","Aetherochemical Grenado":"Grenade magitek","Art of the Storm":"Art de l'orage","Art of the Swell":"Art de la tempête","Art of the Sword":"Art de l'épée",Concentrativity:"Kenki concentré",Demimagicks:"Demimagie","Electromagnetic Field":"Champ électromagnétique","Integrated Aetheromodulator":"Rayon accélérateur","Lightless Spark":"Étincelle sans lueur","Lock On":"Verrouillage","Magitek Disruptor":"Disrupteur magitek","Magitek Ray":"Rayon magitek","Mana Burst":"Explosion de mana",Mindjack:"Détournement cérébral","Order To Charge":"Ordre d'attaquer","Order To Fire":"Ordre d'attaquer","(?<!Art of the )Storm":"Tempête","(?<!Art of the )Swell":"Orage","(?<!Art of the )Sword":"Épée","Tail Laser":"Laser caudal","Target Search":"Recherche de cible","Unmoving Troika":"Troïka immobile","Vein Splitter":"Fendeur du sol"}},{locale:"ja",replaceSync:{"Aulus Mal Asina":"アウルス・マル・アシナ","Magitek Scorpion":"ガードスコーピオン","Prototype Bit":"実験型ビット","Rhalgr's Gate":"壊神門前","The Chamber of Knowledge":"アシナ仮設実験場","The Hall of the Griffin":"鷲獅子の間","The Storm":"混沌の渦動","Zenos Yae Galvus":"ゼノス・イェー・ガルヴァス"},replaceText:{"Aetherochemical Grenado":"魔導榴弾","Art of the Storm":"雷切一閃","Art of the Swell":"風断一閃","Art of the Sword":"妖刀一閃",Concentrativity:"圧縮剣気",Demimagicks:"デミマジック","Electromagnetic Field":"電磁フィールド","Integrated Aetheromodulator":"加速レーザー","Lightless Spark":"無明閃","Lock On":"ロックオン","Magitek Disruptor":"魔導ジャマー","Magitek Ray":"魔導レーザー","Mana Burst":"マナバースト",Mindjack:"ブレインジャック","Order To Charge":"出撃命令","Order To Fire":"攻撃命令","Storm, Swell, Sword":"秘剣風雷妖","Storm\\?/Swell\\?(?!/Sword)":"風?/雷?","Storm\\?/Swell\\?/Sword\\?":"風?/雷?/妖?","Swell/Sword":"雷/妖","Tail Laser":"テイルレーザー","Target Search":"ターゲット・サーチ","Unmoving Troika":"不動三段","Vein Splitter":"地脈断ち"}},{locale:"cn",replaceSync:{"Aulus Mal Asina":"奥卢斯·玛尔·亚希纳","Magitek Scorpion":"守卫机蝎","Prototype Bit":"试验型魔导浮游炮","Rhalgr's Gate":"破坏神之门","The Chamber of Knowledge":"亚希纳临时实验场","The Hall of the Griffin":"狮鹫之间","The Storm":"混沌波动","Zenos Yae Galvus":"芝诺斯·耶·加尔乌斯"},replaceText:{"Aetherochemical Grenado":"魔导榴弹","Art of the Storm":"雷切一闪","Art of the Swell":"风断一闪","Art of the Sword":"妖刀一闪",Concentrativity:"压缩剑气",Demimagicks:"亚魔法","Electromagnetic Field":"电磁力场","Integrated Aetheromodulator":"加速激光","Lightless Spark":"无明闪","Lock On":"锁定目标","Magitek Disruptor":"魔导干扰器","Magitek Ray":"魔导激光","Mana Burst":"魔力爆发",Mindjack:"精神劫持","Order To Charge":"出击命令","Order To Fire":"攻击命令","Storm, Swell, Sword":"秘剑风雷妖","Storm\\?/Swell\\?(?!/Sword)":"雷切?/风断?","Storm\\?/Swell\\?/Sword\\?":"雷切?/风断?/妖刀?","Swell/Sword":"风断/妖刀","Tail Laser":"尾部射线","Target Search":"寻找目标","Unmoving Troika":"不动三段","Vein Splitter":"地脉断"}},{locale:"tc",replaceSync:{"Aulus Mal Asina":"奧盧斯・瑪爾・亞希納","Magitek Scorpion":"守衛機蠍","Prototype Bit":"試驗型魔導浮游砲","Rhalgr's Gate":"破壞神之門","The Chamber of Knowledge":"亞希納臨時實驗場","The Hall of the Griffin":"獅鷲之間","The Storm":"混沌波動","Zenos Yae Galvus":"芝諾斯・耶・加爾烏斯"},replaceText:{"Aetherochemical Grenado":"魔導榴彈","Art of the Storm":"雷切一閃","Art of the Swell":"風斷一閃","Art of the Sword":"妖刀一閃",Concentrativity:"壓縮劍氣",Demimagicks:"亞魔法","Electromagnetic Field":"電磁力場","Integrated Aetheromodulator":"加速雷射","Lightless Spark":"無明閃","Lock On":"鎖定目標","Magitek Disruptor":"魔導干擾器","Magitek Ray":"魔導雷射","Mana Burst":"魔力爆發",Mindjack:"精神劫持","Order To Charge":"出擊命令","Order To Fire":"攻擊命令","Storm, Swell, Sword":"秘劍風雷妖","Storm\\?/Swell\\?(?!/Sword)":"雷切?/風斷?","Storm\\?/Swell\\?/Sword\\?":"雷切?/風斷?/妖刀?","Swell/Sword":"風斷/妖刀","Tail Laser":"尾部射線","Target Search":"尋找目標","Unmoving Troika":"不動三段","Vein Splitter":"地脈斷"}},{locale:"ko",replaceSync:{"Aulus Mal Asina":"아울루스 말 아시나","Magitek Scorpion":"경비 전갈","Prototype Bit":"실험형 비트","Rhalgr's Gate":"파괴신의 문","The Chamber of Knowledge":"아시나 가설 실험장","The Hall of the Griffin":"그리핀 전당","The Storm":"뇌절","Zenos Yae Galvus":"제노스 예 갈부스"},replaceText:{"Aetherochemical Grenado":"마도 유탄","Art of the Storm":"뇌절일섬","Art of the Swell":"풍단일섬","Art of the Sword":"요도일섬",Concentrativity:"압축 검기",Demimagicks:"유사 마법","Electromagnetic Field":"전자기장","Integrated Aetheromodulator":"가속 레이저","Lightless Spark":"무명섬","Lock On":"조준","Magitek Disruptor":"마도 교란기","Magitek Ray":"마도 레이저","Mana Burst":"마나 폭발",Mindjack:"두뇌 장악","Order To Charge":"출격 명령","Order To Fire":"공격 명령","Storm, Swell, Sword":"비검 풍뇌요","Storm\\?/Swell\\?(?!/Sword)":"뇌절?/풍단?","Storm\\?/Swell\\?/Sword\\?":"뇌절?/풍단?/요도?","Swell/Sword":"풍단/요도","Tail Laser":"꼬리 레이저","Target Search":"대상 찾기","Unmoving Troika":"부동삼단","Vein Splitter":"지맥 끊기"}}]},ala_mhigo_default=triggerSet;__add("04-sb/dungeon/ala_mhigo.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Start--" SystemLogMessage { id: "7DC", param1: "8F1" }
9.6 "Electromagnetic Field" Ability { id: "204D", source: "Magitek Scorpion" } window 10,5
18.8 "Target Search" Ability { id: "2046", source: "Magitek Scorpion" }
29.4 "Lock On" Ability { id: "2047", source: "Magitek Scorpion" }
31.5 "Tail Laser" Ability { id: "2048", source: "Magitek Scorpion" } window 5,5
56.7 "Electromagnetic Field" Ability { id: "204D", source: "Magitek Scorpion" }
64.9 "Target Search" Ability { id: "2046", source: "Magitek Scorpion" }
72.2 "Tail Laser" Ability { id: "2048", source: "Magitek Scorpion" } window 5,5
75.5 "Lock On" Ability { id: "2047", source: "Magitek Scorpion" }
85.5 "Tail Laser" Ability { id: "2048", source: "Magitek Scorpion" } window 5,5
93.9 "Lock On" Ability { id: "2047", source: "Magitek Scorpion" }
101.6 "Electromagnetic Field" Ability { id: "204D", source: "Magitek Scorpion" }
111.8 "Electromagnetic Field" Ability { id: "204D", source: "Magitek Scorpion" }
126.0 "Electromagnetic Field" Ability { id: "204D", source: "Magitek Scorpion" } jump 56.7
134.2 "Target Search"
141.5 "Tail Laser"
144.8 "Lock On"
154.8 "Tail Laser"
163.2 "Lock On"
1000.0 "--Start--" SystemLogMessage { id: "7DC", param1: "8F2" } window 1000,5
1013.0 "Mana Burst" Ability { id: "204F", source: "Aulus mal Asina" } window 14,5
1019.1 "Order to Charge" Ability { id: "2057", source: "Aulus mal Asina" }
1020.0 "--sync--" Ability { id: "2053", source: "Prototype Bit" }
1025.3 "Order to Fire" Ability { id: "2058", source: "Aulus mal Asina" }
1028.9 "Aetherochemical Grenado" Ability { id: "205A", source: "Prototype Bit" }
1033.3 "Integrated Aetheromodulator" Ability { id: "205B", source: "Prototype Bit" }
1035.3 "--sync--" Ability { id: "2053", source: "Prototype Bit" }
1053.3 "Mana Burst" Ability { id: "204F", source: "Aulus mal Asina" }
1059.4 "Order to Charge" Ability { id: "2057", source: "Aulus mal Asina" }
1060.3 "--sync--" Ability { id: "2053", source: "Prototype Bit" } jump 1020
1065.6 "Order to Fire" #Ability { id: "2058", source: "Aulus mal Asina" }
1069.2 "Aetherochemical Grenado" #Ability { id: "205A", source: "Prototype Bit" }
1073.7 "Integrated Aetheromodulator" #Ability { id: "205B", source: "Prototype Bit" }
1075.7 "--sync--" #Ability { id: "2053", source: "Prototype Bit" }
1093.7 "Mana Burst" #Ability { id: "204F", source: "Aulus mal Asina" }
1099.8 "Order to Charge" #Ability { id: "2057", source: "Aulus mal Asina" }
1500.0 "--sync--" StartsUsing { id: "2050", source: "Aulus Mal Asina" } window 500,1
1503.0 "Magitek Disruptor" Ability { id: "2050", source: "Aulus mal Asina" }
1508.0 "Mindjack" Ability { id: "204E", source: "Aulus mal Asina" }
1509.2 "--sync--" Ability { id: "2053", source: "Prototype Bit" }
1517.8 "Magitek Ray" Ability { id: "2054", source: "Prototype Bit" }
1522.2 "Magitek Ray" Ability { id: "2054", source: "Prototype Bit" } jump 1517.8
1528.3 "Magitek Ray"
1534.3 "Magitek Ray"
1540.3 "Magitek Ray"
1546.3 "Magitek Ray"
1600.0 "--sync--" Ability { id: "2053", source: "Prototype Bit" } window 85,1
1615.0 "Mana Burst" Ability { id: "204F", source: "Aulus mal Asina" }
1621.1 "Order to Charge" Ability { id: "2057", source: "Aulus mal Asina" }
1622.0 "--sync--" Ability { id: "2053", source: "Prototype Bit" }
1627.3 "Order to Fire" Ability { id: "2058", source: "Aulus mal Asina" }
1630.3 "Integrated Aetheromodulator" Ability { id: "205B", source: "Prototype Bit" }
1630.7 "Aetherochemical Grenado" Ability { id: "205A", source: "Prototype Bit" }
1635.2 "Integrated Aetheromodulator" Ability { id: "205B", source: "Prototype Bit" }
1635.2 "Demimagicks" Ability { id: "205D", source: "Aulus mal Asina" }
1637.3 "--sync--" Ability { id: "2053", source: "Prototype Bit" }
1645.3 "Mana Burst" Ability { id: "204F", source: "Aulus mal Asina" }
1658.5 "Mana Burst" Ability { id: "204F", source: "Aulus mal Asina" }
1664.6 "Order to Charge" Ability { id: "2057", source: "Aulus mal Asina" }
1665.5 "--sync--" Ability { id: "2053", source: "Prototype Bit" } jump 1622
1670.8 "Order to Fire" #Ability { id: "2058", source: "Aulus mal Asina" }
1673.8 "Integrated Aetheromodulator" #Ability { id: "205B", source: "Prototype Bit" }
1674.4 "Aetherochemical Grenado" #Ability { id: "205A", source: "Prototype Bit" }
1678.8 "Integrated Aetheromodulator" #Ability { id: "205B", source: "Prototype Bit" }
1678.8 "Demimagicks" #Ability { id: "205D", source: "Aulus mal Asina" }
1680.9 "--sync--" #Ability { id: "2053", source: "Prototype Bit" }
1688.9 "Mana Burst" #Ability { id: "204F", source: "Aulus mal Asina" }
1702.1 "Mana Burst" #Ability { id: "204F", source: "Aulus mal Asina" }
1708.2 "Order to Charge" #Ability { id: "2057", source: "Aulus mal Asina" }
2000.0 "--Start--" SystemLogMessage { id: "7DC", param1: "8F3" } window 2000,5
2009.7 "--sync--" Ability { id: "205F", source: "Zenos Yae Galvus" } window 10,5
2023.4 "Storm?/Swell?" Ability { id: "206[56]", source: "Zenos Yae Galvus" } window 5,5
2032.8 "Unmoving Troika" Ability { id: "2060", source: "Zenos Yae Galvus" }
2050.6 "Storm?/Swell?" Ability { id: "206[56]", source: "Zenos Yae Galvus" } window 5,5
2059.3 "Art of the Sword" Ability { id: "2068", source: "Zenos Yae Galvus" } window 5,5
2068.5 "Unmoving Troika" Ability { id: "2060", source: "Zenos Yae Galvus" }
2088.4 "Storm?/Swell?" Ability { id: "206[56]", source: "Zenos Yae Galvus" } window 5,5
2097.1 "Art of the Sword" Ability { id: "2068", source: "Zenos Yae Galvus" } window 5,5
2106.4 "Unmoving Troika" Ability { id: "2060", source: "Zenos Yae Galvus" }
2126.2 "Storm?/Swell?" Ability { id: "206[56]", source: "Zenos Yae Galvus" } window 5,5
2134.9 "Art of the Sword" Ability { id: "2068", source: "Zenos Yae Galvus" } window 5,5
2144.2 "Unmoving Troika" Ability { id: "2060", source: "Zenos Yae Galvus" } jump 2068.5
2164.0 "Storm?/Swell?"
2172.7 "Art of the Sword"
2182.0 "Unmoving Troika"
2201.8 "Storm?/Swell?"
2210.5 "Art of the Sword"
2219.8 "Unmoving Troika"
2300.0 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" } window 300,5
2307.5 "Vein Splitter" Ability { id: "24B6", source: "Zenos Yae Galvus" }
2310.1 "Vein Splitter" Ability { id: "206C", source: "Zenos Yae Galvus" }
2323.3 "Lightless Spark" Ability { id: "206B", source: "Zenos Yae Galvus" }
2331.6 "Unmoving Troika" Ability { id: "2060", source: "Zenos Yae Galvus" }
2341.7 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2354.4 "Storm?/Swell?/Sword?" Ability { id: "206[568]", source: "Zenos Yae Galvus" } window 5,5
2366.5 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2371.7 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" }
2379.3 "Art of the Swell?" Ability { id: "2065", source: "Zenos Yae Galvus" } window 5,5 jump 2600
2379.3 "Art of the Storm?" Ability { id: "2066", source: "Zenos Yae Galvus" } window 5,5 jump 2500
2381.8 "Vein Splitter"
2385.3 "Lightless Spark?"
2388.0 "Art of the Sword"
2396.3 "Unmoving Troika"
2406.3 "Concentrativity"
2500.0 "Art of the Storm" Ability { id: "2066", source: "Zenos Yae Galvus" } window 5,5
2502.5 "Vein Splitter" Ability { id: "206C", source: "Zenos Yae Galvus" }
2508.7 "Art of the Sword" Ability { id: "2068", source: "Zenos Yae Galvus" } window 5,5
2517.0 "Unmoving Troika" Ability { id: "2060", source: "Zenos Yae Galvus" }
2527.0 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2539.3 "Storm?/Swell?/Sword?" Ability { id: "206[568]", source: "Zenos Yae Galvus" } window 5,5
2551.4 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2556.4 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" } window 20,20
2564.0 "Art of the Swell?" Ability { id: "2065", source: "Zenos Yae Galvus" } window 5,5 jump 2600
2564.0 "Art of the Storm?" Ability { id: "2066", source: "Zenos Yae Galvus" } window 5,5 jump 2500
2566.5 "Vein Splitter"
2570.0 "Lightless Spark?"
2572.7 "Art of the Sword"
2581.0 "Unmoving Troika"
2591.0 "Concentrativity"
2600.0 "Art of the Swell" Ability { id: "2065", source: "Zenos Yae Galvus" } window 5,5
2602.5 "Vein Splitter" Ability { id: "206C", source: "Zenos Yae Galvus" }
2606.0 "Lightless Spark" Ability { id: "206B", source: "Zenos Yae Galvus" }
2608.7 "Art of the Sword" Ability { id: "2068", source: "Zenos Yae Galvus" } window 5,5
2617.0 "Unmoving Troika" Ability { id: "2060", source: "Zenos Yae Galvus" }
2627.0 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2639.8 "Storm?/Swell?/Sword?" Ability { id: "206[568]", source: "Zenos Yae Galvus" } window 5,5
2651.8 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2656.8 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" } window 20,20
2664.4 "Art of the Storm?" Ability { id: "2066", source: "Zenos Yae Galvus" } window 5,5 jump 2500
2664.4 "Art of the Swell?" Ability { id: "2065", source: "Zenos Yae Galvus" } window 5,5 jump 2600
2666.9 "Vein Splitter"
2670.4 "Lightless Spark?"
2673.1 "Art of the Sword"
2681.4 "Unmoving Troika"
2691.4 "Concentrativity"
2700.0 "--sync--" Ability { id: "206E", source: "Zenos Yae Galvus" } window 700,5
2706.0 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" }
2712.7 "Swell/Sword" Ability { id: "258[68]", source: "Zenos Yae Galvus" } window 5,5
2715.1 "Art of the Storm" Ability { id: "2587", source: "Zenos Yae Galvus" } window 5,5
2732.0 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" }
2739.1 "Swell/Sword" Ability { id: "258[68]", source: "Zenos Yae Galvus" } window 5,5
2741.1 "Art of the Storm" Ability { id: "2587", source: "Zenos Yae Galvus" } window 5,5
2763.0 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" }
2769.6 "Swell/Sword" Ability { id: "258[68]", source: "Zenos Yae Galvus" } window 5,5
2772.0 "Art of the Storm" Ability { id: "2587", source: "Zenos Yae Galvus" } window 5,5
2789.0 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" }
2796.0 "Swell/Sword" Ability { id: "258[68]", source: "Zenos Yae Galvus" } window 5,5
2798.0 "Art of the Storm" Ability { id: "2587", source: "Zenos Yae Galvus" } window 5,5
2815.0 "--sync--" Ability { id: "239F", source: "Zenos Yae Galvus" }
2822.0 "Swell/Sword" Ability { id: "258[68]", source: "Zenos Yae Galvus" } window 5,5
2824.0 "Art of the Storm" Ability { id: "2587", source: "Zenos Yae Galvus" } window 5,5
2836.1 "Storm, Swell, Sword" Ability { id: "206F", source: "Zenos Yae Galvus" } window 135,10
2839.0 "--sync--" Ability { id: "239E", source: "The Storm" }
2843.1 "Storm, Swell, Sword" Ability { id: "2070", source: "Zenos Yae Galvus" } window 5,5
2855.9 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" } window 20,5
2866.1 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2876.3 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" }
2886.5 "Concentrativity" Ability { id: "206D", source: "Zenos Yae Galvus" } jump 2855.9
2896.7 "Concentrativity"
2906.9 "Concentrativity"
2917.1 "Concentrativity"
2927.3 "Concentrativity"
2937.5 "Concentrativity"`);__add("04-sb/dungeon/ala_mhigo.ts",ala_mhigo_default);})();
