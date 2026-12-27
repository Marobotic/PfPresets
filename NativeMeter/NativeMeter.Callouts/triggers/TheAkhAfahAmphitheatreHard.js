(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheAkhAfahAmphitheatreHard",zoneId:zone_id_default.TheAkhAfahAmphitheatreHard,timelineFile:"shiva-hm.txt",timelineTriggers:[{id:"ShivaHm Absolute Zero",regex:/Absolute Zero/,beforeSeconds:5,suppressSeconds:10,response:Responses.aoe()},{id:"ShivaHm Icebrand",regex:/Icebrand/,beforeSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"ShivaHm Hailstorm Marker",type:"HeadMarker",netRegex:{id:"001D"},condition:conditions_default.targetIsYou(),response:Responses.spread("alert")},{id:"ShivaHm Glacier Bash",type:"StartsUsing",netRegex:{id:"9A1",capture:!1},response:Responses.getBehind("info")},{id:"ShivaHm Permafrost",type:"StartsUsing",netRegex:{id:"999",capture:!1},response:Responses.stopMoving("alert")},{id:"ShivaHm Ice Boulder",type:"Ability",netRegex:{id:"9A3"},condition:conditions_default.targetIsNotYou(),infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Free ${player}",de:"Befreie ${player}",fr:"Libérez ${player}",ja:"${player}を救う",cn:"解救${player}",ko:"${player}감옥 해제",tc:"解救${player}"}}}],timelineReplace:[{locale:"de",replaceSync:{"Ice Soldier":"Eissoldat",Shiva:"Shiva"},replaceText:{"\\(circle\\)":"(Kreis)","\\(cross\\)":"(Kreuz)","Absolute Zero":"Absoluter Nullpunkt","Diamond Dust":"Diamantenstaub","Dreams Of Ice":"Eisige Träume","Frost Blade":"Frostklinge","Frost Staff":"Froststab","Glacier Bash":"Gletscherlauf",Hailstorm:"Hagelsturm","Heavenly Strike":"Himmelszorn",Icebrand:"Eisbrand","Icicle Impact":"Eiszapfen-Schlag",Melt:"Schmelzen",Permafrost:"Permafrost"}},{locale:"fr",replaceSync:{"Ice Soldier":"soldat de glace",Shiva:"Shiva"},replaceText:{"\\?":" ?","\\(circle\\)":"(cercle)","\\(cross\\)":"(croix)","Absolute Zero":"Zéro absolu","Diamond Dust":"Poussière de diamant","Dreams Of Ice":"Illusions glacées","Frost Blade":"Lame glaciale","Frost Staff":"Bâton glacial","Glacier Bash":"Effondrement de glacier",Hailstorm:"Averse de grêle","Heavenly Strike":"Frappe céleste",Icebrand:"Épée de glace","Icicle Impact":"Impact de stalactite",Melt:"Fonte",Permafrost:"Permafrost"}},{locale:"ja",replaceSync:{"Ice Soldier":"アイスソルジャー",Shiva:"シヴァ"},replaceText:{"\\(circle\\)":"(輪)","\\(cross\\)":"(十字)","Absolute Zero":"絶対零度","Diamond Dust":"ダイアモンドダスト","Dreams Of Ice":"氷結の幻想","Frost Blade":"凍てつく剣","Frost Staff":"凍てつく杖","Glacier Bash":"グレイシャーバッシュ",Hailstorm:"ヘイルストーム","Heavenly Strike":"ヘヴンリーストライク",Icebrand:"アイスブランド","Icicle Impact":"アイシクルインパクト",Melt:"ウェポンメルト",Permafrost:"パーマフロスト"}},{locale:"cn",replaceSync:{"Ice Soldier":"寒冰士兵",Shiva:"希瓦"},replaceText:{"\\(circle\\)":"(圆)","\\(cross\\)":"(十字)","Absolute Zero":"绝对零度","Diamond Dust":"钻石星尘","Dreams Of Ice":"寒冰的幻想","Frost Blade":"冰霜之剑","Frost Staff":"冰霜之杖","Glacier Bash":"冰河怒击",Hailstorm:"冰雹","Heavenly Strike":"天降一击",Icebrand:"冰印剑","Icicle Impact":"冰柱冲击",Melt:"武器融化",Permafrost:"永久冻土"}},{locale:"tc",replaceSync:{"Ice Soldier":"寒冰士兵",Shiva:"濕婆"},replaceText:{"\\(circle\\)":"(圓)","\\(cross\\)":"(十字)","Absolute Zero":"絕對零度","Diamond Dust":"鑽石星塵","Dreams Of Ice":"寒冰的幻想","Frost Blade":"冰霜之劍","Frost Staff":"冰霜之杖","Glacier Bash":"冰河怒擊",Hailstorm:"冰雹","Heavenly Strike":"極樂冰柱",Icebrand:"冰印劍","Icicle Impact":"冰柱衝擊",Melt:"武器融化",Permafrost:"永久凍土"}},{locale:"ko",replaceSync:{"Ice Soldier":"얼음 병사",Shiva:"시바"},replaceText:{"\\(circle\\)":"(원형)","\\(cross\\)":"(십자)","Absolute Zero":"절대영도","Diamond Dust":"다이아몬드 더스트","Dreams Of Ice":"빙결의 환상","Frost Blade":"얼어붙은 검","Frost Staff":"얼어붙은 지팡이","Glacier Bash":"빙하 강타",Hailstorm:"우박 폭풍","Heavenly Strike":"천상의 일격",Icebrand:"얼음의 낙인","Icicle Impact":"고드름 낙하",Melt:"무기 용해",Permafrost:"영구동토"}}]},shiva_hm_default=triggerSet;__add("02-arr/trial/shiva-hm.txt",`hideall "--sync--"
hideall "--Reset--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
2.0 "--sync--" Ability { id: "99A", source: "Shiva" } window 10,10
10.0 "--sync--" Ability { id: "995", source: "Shiva" } window 10,100 jump 200
200.0 "Frost Staff" Ability { id: "995", source: "Shiva" }
208.1 "Hailstorm" Ability { id: "997", source: "Shiva" }
221.7 "Absolute Zero" Ability { id: "99C", source: "Shiva" } window 30,30 jump 221.7
244.7 "Absolute Zero" #Ability { id: "99C", source: "Shiva" }
267.7 "Absolute Zero" #Ability { id: "99C", source: "Shiva" }
400.0 "Melt" Ability { id: "C7F", source: "Shiva" } window 200,0
409.2 "Icicle Impact (cross)" Ability { id: "99E", source: "Shiva" }
417.3 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
427.9 "Frost Blade" Ability { id: "993", source: "Shiva" }
433.0 "Icebrand" Ability { id: "996", source: "Shiva" }
439.3 "Heavenly Strike" Ability { id: "9A0", source: "Shiva" }
451.9 "Glacier Bash" Ability { id: "9A1", source: "Shiva" }
468.7 "Heavenly Strike" Ability { id: "9A0", source: "Shiva" }
481.1 "Glacier Bash" Ability { id: "9A1", source: "Shiva" } window 20,20 jump 451.9
497.9 "Heavenly Strike" #Ability { id: "9A0", source: "Shiva" }
800.0 "Melt" Ability { id: "994", source: "Shiva" } window 800,0
806.2 "--adds targetable--" AddedCombatant { name: "Ice Soldier" } window 807,2.5
809.9 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
823.6 "Frost Staff?" Ability { id: "995", source: "Shiva" } window 100,100 jump 1023.6
825.4 "Frost Blade?" Ability { id: "993", source: "Shiva" } window 100,100 jump 1225.4
1023.6 "Frost Staff" Ability { id: "995", source: "Shiva" }
1031.7 "Hailstorm" Ability { id: "997", source: "Shiva" }
1044.3 "Absolute Zero" Ability { id: "99C", source: "Shiva" }
1051.6 "Melt" Ability { id: "C7F", source: "Shiva" } window 100,10
1052.7 "--untargetable--"
1063.9 "--frozen--" Ability { id: "C16", source: "Shiva" } window 1100,10
1068.8 "Diamond Dust" Ability { id: "98A", source: "Shiva" }
1076.0 "--targetable--"
1079.1 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
1088.3 "Icicle Impact (circle)" duration 4 #Ability { id: "99E", source: "Shiva" }
1095.3 "Frost Staff?" Ability { id: "995", source: "Shiva" } window 50,90 jump 1400
1095.3 "Frost Blade?" Ability { id: "993", source: "Shiva" } window 50,90 jump 1600
1225.4 "Frost Blade" Ability { id: "993", source: "Shiva" }
1230.5 "Icebrand" Ability { id: "996", source: "Shiva" }
1236.8 "Heavenly Strike" Ability { id: "9A0", source: "Shiva" }
1249.2 "Glacier Bash" Ability { id: "9A1", source: "Shiva" }
1256.6 "Melt" Ability { id: "994", source: "Shiva" } window 100,10
1257.7 "--untargetable--"
1268.9 "--frozen--" Ability { id: "C16", source: "Shiva" }
1273.8 "Diamond Dust" Ability { id: "98A", source: "Shiva" }
1281.0 "--targetable--"
1284.2 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
1293.4 "Icicle Impact (circle)" duration 4 #Ability { id: "99E", source: "Shiva" }
1300.6 "Frost Staff?" Ability { id: "995", source: "Shiva" } window 50,90 jump 1400
1300.6 "Frost Blade?" Ability { id: "993", source: "Shiva" } window 50,90 jump 1600
1400.0 "Frost Staff" Ability { id: "995", source: "Shiva" }
1408.1 "Hailstorm" Ability { id: "997", source: "Shiva" }
1421.7 "Absolute Zero" Ability { id: "99C", source: "Shiva" }
1432.2 "Melt" Ability { id: "C7F", source: "Shiva" }
1434.3 "Permafrost" Ability { id: "999", source: "Shiva" }
1440.5 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
1450.7 "Icicle Impact" Ability { id: "99E", source: "Shiva" }
1454.7 "Frost Staff?" Ability { id: "995", source: "Shiva" } window 50,90 jump 1800
1454.7 "Frost Blade?" Ability { id: "993", source: "Shiva" } window 50,90 jump 2000
1600.0 "Frost Blade" Ability { id: "993", source: "Shiva" }
1605.3 "Icebrand" Ability { id: "996", source: "Shiva" }
1611.7 "Heavenly Strike" Ability { id: "9A0", source: "Shiva" } window 10,10
1624.2 "Glacier Bash" Ability { id: "9A1", source: "Shiva" }
1634.8 "Melt" Ability { id: "994", source: "Shiva" }
1636.9 "Permafrost" Ability { id: "999", source: "Shiva" }
1643.1 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
1653.3 "Icicle Impact" #Ability { id: "99E", source: "Shiva" }
1657.6 "Frost Staff?" Ability { id: "995", source: "Shiva" } window 90,90 jump 1800
1657.6 "Frost Blade?" Ability { id: "993", source: "Shiva" } window 90,90 jump 2000
1800.0 "Frost Staff" Ability { id: "995", source: "Shiva" }
1808.1 "Hailstorm" Ability { id: "997", source: "Shiva" }
1818.6 "Absolute Zero" Ability { id: "99C", source: "Shiva" }
1823.9 "Absolute Zero" Ability { id: "99C", source: "Shiva" }
1829.2 "Melt" Ability { id: "C7F", source: "Shiva" }
1831.3 "Permafrost" Ability { id: "999", source: "Shiva" }
1837.5 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
1847.8 "Icicle Impact" Ability { id: "99E", source: "Shiva" }
1851.8 "Frost Staff?" Ability { id: "995", source: "Shiva" } window 90,90 jump 1800
1851.8 "Frost Blade?" Ability { id: "993", source: "Shiva" } window 90,90 jump 2000
2000.0 "Frost Blade" Ability { id: "993", source: "Shiva" }
2005.1 "Icebrand" Ability { id: "996", source: "Shiva" } window 5,5
2014.5 "Heavenly Strike" Ability { id: "9A0", source: "Shiva" } window 5,5
2024.9 "Glacier Bash" Ability { id: "9A1", source: "Shiva" }
2030.2 "Melt" Ability { id: "994", source: "Shiva" }
2032.3 "Permafrost" Ability { id: "999", source: "Shiva" }
2038.5 "Dreams Of Ice" Ability { id: "99D", source: "Shiva" }
2048.7 "Icicle Impact" #Ability { id: "99E", source: "Shiva" }
2053.5 "Frost Staff?" Ability { id: "995", source: "Shiva" } window 90,90 jump 1800
2053.5 "Frost Blade?" Ability { id: "993", source: "Shiva" } window 90,90 jump 2000`);__add("02-arr/trial/shiva-hm.ts",shiva_hm_default);})();
