(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheAkhAfahAmphitheatreUnreal",zoneId:zone_id_default.TheAkhAfahAmphitheatreUnreal,timelineFile:"shiva-un.txt",timelineTriggers:[{id:"ShivaUn Absolute Zero",regex:/Absolute Zero/,beforeSeconds:5,suppressSeconds:10,response:Responses.aoe()},{id:"ShivaUn Icebrand",regex:/Icebrand/,beforeSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Party Share Tankbuster",de:"Tankbuster mit der Gruppe Teilen",fr:"Partagez le Tank buster avec le groupe",ja:"頭割りタンクバスター",cn:"团队分摊死刑",ko:"파티 쉐어 탱버",tc:"團隊分攤死刑"}}},{id:"ShivaUn Heavenly Strike",regex:/Heavenly Strike/,beforeSeconds:5,response:Responses.knockback("info")}],triggers:[{id:"ShivaUn Staff Phase",type:"Ability",netRegex:{source:"Shiva",id:"5367",capture:!1},response:(data,_matches,output)=>(output.responseOutputStrings={staffTankSwap:{en:"Staff (Tank Swap)",de:"Stab (Tankwechsel)",fr:"Bâton (Tank Swap)",ja:"杖 (スイッチ)",cn:"权杖（换T）",ko:"지팡이 (탱커 교대)",tc:"權杖 (換坦)"},staff:{en:"Staff",de:"Stab",fr:"Bâton",ja:"杖",cn:"权杖",ko:"지팡이",tc:"權杖"}},data.role==="tank"&&data.currentTank!==void 0&&data.blunt&&data.blunt[data.currentTank]?{alertText:output.staffTankSwap()}:{infoText:output.staff()}),run:data=>data.soonAfterWeaponChange=!0},{id:"ShivaUn Sword Phase",type:"Ability",netRegex:{source:"Shiva",id:"5366",capture:!1},response:(data,_matches,output)=>(output.responseOutputStrings={swordTankSwap:{en:"Sword (Tank Swap)",de:"Schwert (Tankwechsel)",fr:"Épée (Tank Swap)",ja:"剣 (スイッチ)",cn:"剑（换T）",ko:"검 (탱커 교대)",tc:"劍 (換坦)"},sword:{en:"Sword",de:"Schwert",fr:"Épée",ja:"剣",cn:"剑",ko:"검",tc:"劍"}},data.role==="tank"&&data.currentTank!==void 0&&data.slashing&&data.slashing[data.currentTank]?{alertText:output.swordTankSwap()}:{infoText:output.sword()}),run:data=>data.soonAfterWeaponChange=!0},{id:"ShivaUn Weapon Change Delayed",type:"Ability",netRegex:{source:"Shiva",id:["5366","5367"],capture:!1},delaySeconds:30,run:data=>data.soonAfterWeaponChange=!1},{id:"ShivaUn Slashing Resistance Down Gain",type:"GainsEffect",netRegex:{effectId:"23C"},run:(data,matches)=>{data.slashing??(data.slashing={}),data.slashing[matches.target]=!0}},{id:"ShivaUn Slashing Resistance Down Lose",type:"LosesEffect",netRegex:{effectId:"23C"},run:(data,matches)=>{data.slashing??(data.slashing={}),data.slashing[matches.target]=!1}},{id:"ShivaUn Blunt Resistance Down Gain",type:"GainsEffect",netRegex:{effectId:"23D"},run:(data,matches)=>{data.blunt??(data.blunt={}),data.blunt[matches.target]=!0}},{id:"ShivaUn Blunt Resistance Down Lose",type:"LosesEffect",netRegex:{effectId:"23D"},run:(data,matches)=>{data.blunt??(data.blunt={}),data.blunt[matches.target]=!1}},{id:"ShivaUn Current Tank",type:"Ability",netRegex:{source:"Shiva",id:"5365"},run:(data,matches)=>data.currentTank=matches.target},{id:"ShivaUn Hailstorm Marker",type:"HeadMarker",netRegex:{id:"001D"},condition:conditions_default.targetIsYou(),response:Responses.spread("alert")},{id:"ShivaUn Glacier Bash",type:"StartsUsing",netRegex:{id:"5375",capture:!1},response:Responses.getBehind("info")},{id:"ShivaUn Whiteout",type:"StartsUsing",netRegex:{id:"5376",capture:!1},response:Responses.getIn()},{id:"ShivaUn Diamond Dust",type:"Ability",netRegex:{source:"Shiva",id:"536C",capture:!1},run:data=>data.seenDiamondDust=!0},{id:"ShivaUn Frost Bow",type:"Ability",netRegex:{source:"Shiva",id:"5368",capture:!1},response:Responses.getBehind("alarm"),run:data=>{data.seenDiamondDust=!0}},{id:"ShivaUn Avalanche Marker Me",type:"HeadMarker",netRegex:{id:"001A"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback Laser on YOU",de:"Rückstoß-Laser auf DIR",fr:"Poussée-Laser sur VOUS",ja:"自分にノックバックレーザー",cn:"击退激光点名",ko:"넉백 레이저 대상자",tc:"擊退雷射點名"}}},{id:"ShivaUn Avalanche Marker Other",type:"HeadMarker",netRegex:{id:"001A"},condition:conditions_default.targetIsNotYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Laser",de:"Laser ausweichen",fr:"Évitez le laser",ja:"ノックバックレーザーを避ける",cn:"躲避击退激光",ko:"레이저 피하기",tc:"躲避擊退雷射"}}},{id:"ShivaUn Shiva Circles",type:"Ability",netRegex:{source:"Shiva",id:"537B"},condition:(data,matches)=>{if(!data.seenDiamondDust||data.soonAfterWeaponChange)return!1;let x=parseFloat(matches.x),y=parseFloat(matches.y);return Math.abs(x)<.1&&Math.abs(y)<.1},suppressSeconds:10,response:Responses.goMiddle("info")},{id:"ShivaUn Permafrost",type:"StartsUsing",netRegex:{id:"5369",capture:!1},response:Responses.stopMoving("alert")},{id:"ShivaUn Ice Boulder",type:"Ability",netRegex:{id:"537A"},condition:conditions_default.targetIsNotYou(),infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Free ${player}",de:"Befreie ${player}",fr:"Libérez ${player}",ja:"${player}を救って",cn:"解救${player}",ko:"${player}감옥 해제",tc:"解救 ${player}"}}}],timelineReplace:[{locale:"de",replaceSync:{"Ice Soldier":"Eissoldat",Shiva:"Shiva"},replaceText:{"\\(circle\\)":"(Kreis)","\\(cross\\)":"(Kreuz)","Absolute Zero":"Absoluter Nullpunkt",Avalanche:"Lawine","Diamond Dust":"Diamantenstaub","Dreams Of Ice":"Eisige Träume","Frost Blade":"Frostklinge","Frost Bow":"Frostbogen","Frost Staff":"Froststab","Glacier Bash":"Gletscherlauf","Glass Dance":"Gläserner Tanz",Hailstorm:"Hagelsturm","Heavenly Strike":"Himmelszorn",Icebrand:"Eisbrand","Icicle Impact":"Eiszapfen-Schlag",Melt:"Schmelzen",Permafrost:"Permafrost",Whiteout:"Schneeblindheit"}},{locale:"fr",replaceSync:{"Ice Soldier":"soldat de glace",Shiva:"Shiva"},replaceText:{"\\?":" ?","\\(circle\\)":"(cercle)","\\(cross\\)":"(croix)","Absolute Zero":"Zéro absolu",Avalanche:"Avalanche","Diamond Dust":"Poussière de diamant","Dreams Of Ice":"Illusions glacées","Frost Blade":"Lame glaciale","Frost Bow":"Arc glacial","Frost Staff":"Bâton glacial","Glacier Bash":"Effondrement de glacier","Glass Dance":"Danse de glace",Hailstorm:"Averse de grêle","Heavenly Strike":"Frappe céleste",Icebrand:"Épée de glace","Icicle Impact":"Impact de stalactite",Melt:"Fonte",Permafrost:"Permafrost",Whiteout:"Fusion Glaciation"}},{locale:"ja",replaceSync:{"Ice Soldier":"アイスソルジャー",Shiva:"シヴァ"},replaceText:{"\\?":" ?","\\(circle\\)":"(輪)","\\(cross\\)":"(十字)","Absolute Zero":"絶対零度",Avalanche:"アバランチ","Diamond Dust":"ダイアモンドダスト","Dreams Of Ice":"氷結の幻想","Frost Blade":"凍てつく剣","Frost Bow":"凍てつく弓","Frost Staff":"凍てつく杖","Glacier Bash":"グレイシャーバッシュ","Glass Dance":"氷雪乱舞",Hailstorm:"ヘイルストーム","Heavenly Strike":"ヘヴンリーストライク",Icebrand:"アイスブランド","Icicle Impact":"アイシクルインパクト",Melt:"ウェポンメルト",Permafrost:"パーマフロスト",Whiteout:"ホワイトアウト"}},{locale:"cn",replaceSync:{"Ice Soldier":"寒冰士兵",Shiva:"希瓦"},replaceText:{"\\?":" ?","\\(circle\\)":"(圆)","\\(cross\\)":"(十字)","Absolute Zero":"绝对零度",Avalanche:"雪崩","Diamond Dust":"钻石星尘","Dreams Of Ice":"寒冰的幻想","Frost Blade":"冰霜之剑","Frost Bow":"冰霜之弓","Frost Staff":"冰霜之杖","Glacier Bash":"冰河怒击","Glass Dance":"冰雪乱舞",Hailstorm:"冰雹","Heavenly Strike":"天降一击",Icebrand:"冰印剑","Icicle Impact":"冰柱冲击",Melt:"武器融化",Permafrost:"永久冻土",Whiteout:"白化视界"}},{locale:"tc",replaceSync:{"Ice Soldier":"寒冰士兵",Shiva:"濕婆"},replaceText:{"\\?":" ?","\\(circle\\)":"(圓)","\\(cross\\)":"(十字)","Absolute Zero":"絕對零度",Avalanche:"雪崩","Diamond Dust":"鑽石星塵","Dreams Of Ice":"寒冰的幻想","Frost Blade":"冰霜之劍","Frost Bow":"冰霜之弓","Frost Staff":"冰霜之杖","Glacier Bash":"冰河怒擊","Glass Dance":"冰雪亂舞",Hailstorm:"冰雹","Heavenly Strike":"極樂冰柱",Icebrand:"冰印劍","Icicle Impact":"冰柱衝擊",Melt:"武器融化",Permafrost:"永久凍土",Whiteout:"白化視界"}},{locale:"ko",replaceSync:{"Ice Soldier":"얼음 병사",Shiva:"시바"},replaceText:{"\\(circle\\)":"(원형)","\\(cross\\)":"(십자)","Absolute Zero":"절대영도",Avalanche:"눈사태","Diamond Dust":"다이아몬드 더스트","Dreams Of Ice":"빙결의 환상","Frost Blade":"얼어붙은 검","Frost Bow":"얼어붙은 활","Frost Staff":"얼어붙은 지팡이","Glacier Bash":"빙하 강타","Glass Dance":"빙설난무",Hailstorm:"우박 폭풍","Heavenly Strike":"천상의 일격",Icebrand:"얼음의 낙인","Icicle Impact":"고드름 낙하",Melt:"무기 용해",Permafrost:"영구동토",Whiteout:"폭설"}}]},shiva_un_default=triggerSet;__add("05-shb/trial/shiva-un.txt",`hideall "--sync--"
hideall "--Reset--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
2.0 "--sync--" Ability { id: "5365", source: "Shiva" } window 10,10
10.0 "--sync--" Ability { id: "5367", source: "Shiva" } window 10,100 jump 100
10.0 "--sync--" Ability { id: "5366", source: "Shiva" } window 10,100 jump 400
100.0 "Frost Staff" Ability { id: "5367", source: "Shiva" }
108.1 "Hailstorm" Ability { id: "536E", source: "Shiva" }
117.6 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
127.0 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
140.5 "Absolute Zero" Ability { id: "5370", source: "Shiva" } window 8,8 jump 117.6
149.9 "Absolute Zero" #Ability { id: "5370", source: "Shiva" }
163.4 "Absolute Zero" #Ability { id: "5370", source: "Shiva" }
173.8 "Absolute Zero" #Ability { id: "5370", source: "Shiva" }
200.0 "Melt" Ability { id: "53AE", source: "Shiva" } window 100,0
207.2 "Icicle Impact" #Ability { id: "537B", source: "Shiva" }
212.3 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" }
225.0 "Frost Blade" Ability { id: "5366", source: "Shiva" }
230.1 "Icebrand" Ability { id: "5373", source: "Shiva" }
235.4 "Heavenly Strike" Ability { id: "5374", source: "Shiva" }
245.0 "Glacier Bash" Ability { id: "5375", source: "Shiva" }
255.4 "Whiteout" Ability { id: "5376", source: "Shiva" }
263.9 "Heavenly Strike" Ability { id: "5374", source: "Shiva" }
273.5 "Glacier Bash" Ability { id: "5375", source: "Shiva" }
284.5 "Whiteout" Ability { id: "5376", source: "Shiva" }
292.8 "Heavenly Strike" Ability { id: "5374", source: "Shiva" } window 20,20 jump 235.4
302.4 "Glacier Bash" #Ability { id: "5375", source: "Shiva" }
312.8 "Whiteout" #Ability { id: "5376", source: "Shiva" }
321.3 "Heavenly Strike" #Ability { id: "5374", source: "Shiva" }
330.9 "Glacier Bash" #Ability { id: "5375", source: "Shiva" }
341.9 "Whiteout" #Ability { id: "5376", source: "Shiva" }
350.0 "--sync--" Ability { id: "5372", source: "Shiva" } window 350,0 jump 800
400.0 "Frost Blade" Ability { id: "5366", source: "Shiva" }
405.1 "Icebrand" Ability { id: "5373", source: "Shiva" }
410.3 "Heavenly Strike" Ability { id: "5374", source: "Shiva" }
419.9 "Glacier Bash" Ability { id: "5375", source: "Shiva" }
430.3 "Whiteout" Ability { id: "5376", source: "Shiva" }
438.8 "Heavenly Strike" Ability { id: "5374", source: "Shiva" }
448.4 "Glacier Bash" Ability { id: "5375", source: "Shiva" }
458.8 "Whiteout" Ability { id: "5376", source: "Shiva" }
467.2 "Heavenly Strike" Ability { id: "5374", source: "Shiva" } window 20,20 jump 410.3
477.3 "Glacier Bash" #Ability { id: "5375", source: "Shiva" }
487.7 "Whiteout" #Ability { id: "5376", source: "Shiva" }
496.2 "Heavenly Strike" #Ability { id: "5374", source: "Shiva" }
505.8 "Glacier Bash" #Ability { id: "5375", source: "Shiva" }
516.8 "Whiteout" #Ability { id: "5376", source: "Shiva" }
600.0 "Melt" Ability { id: "5372", source: "Shiva" } window 200,0
607.2 "Icicle Impact" #Ability { id: "537B", source: "Shiva" }
612.3 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" }
625.0 "Frost Staff" Ability { id: "5367", source: "Shiva" }
633.1 "Hailstorm" Ability { id: "536E", source: "Shiva" }
642.6 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
652.0 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
665.5 "Absolute Zero" Ability { id: "5370", source: "Shiva" } window 8,8 jump 642.6
674.9 "Absolute Zero" #Ability { id: "5370", source: "Shiva" }
688.4 "Absolute Zero" #Ability { id: "5370", source: "Shiva" }
698.8 "Absolute Zero" #Ability { id: "5370", source: "Shiva" }
750.0 "--sync--" Ability { id: "53AE", source: "Shiva" } window 350,0 jump 801
800.0 "--sync--" #Ability { id: "5372", source: "Shiva" }
801.0 "--sync--" #Ability { id: "53AE", source: "Shiva" }
806.6 "--adds targetable--" AddedCombatant { name: "Ice Soldier" } window 807,10
807.6 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" }
813.2 "Frost Blade" Ability { id: "5366", source: "Shiva" }
818.5 "Icebrand" Ability { id: "5373", source: "Shiva" }
828.0 "Glacier Bash" Ability { id: "5375", source: "Shiva" }
837.5 "Heavenly Strike" Ability { id: "5374", source: "Shiva" }
854.4 "Melt" Ability { id: "5372", source: "Shiva" } window 60,10
855.5 "--untargetable--"
866.7 "--frozen--" Ability { id: "53AC", source: "Shiva" } window 900,50
871.6 "Diamond Dust" Ability { id: "536C", source: "Shiva" }
878.7 "--targetable--"
878.9 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" }
885.8 "Frost Staff" Ability { id: "5367", source: "Shiva" }
888.1 "Icicle Impact (cross)" #Ability { id: "537B", source: "Shiva" }
893.9 "Hailstorm" Ability { id: "536E", source: "Shiva" }
896.0 "Icicle Impact (cross)" #Ability { id: "537B", source: "Shiva" }
908.6 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
920.2 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
925.4 "Melt" Ability { id: "53AE", source: "Shiva" }
932.6 "Icicle Impact (circle)" duration 4 #Ability { id: "537B", source: "Shiva" }
935.5 "Permafrost?" Ability { id: "5369", source: "Shiva" }
939.7 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" } window 20,10
942.8 "Frost Bow" Ability { id: "5368", source: "Shiva" }
947.9 "Glass Dance" Ability { id: "5378", source: "Shiva" }
970.5 "Avalanche" Ability { id: "5379", source: "Shiva" }
974.6 "Permafrost?" Ability { id: "5369", source: "Shiva" }
986.1 "Melt" Ability { id: "53AD", source: "Shiva" } window 20,20
988.3 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" }
996.2 "Frost Staff?" Ability { id: "5367", source: "Shiva" } window 100,50 jump 1096.2
996.2 "Frost Blade?" Ability { id: "5366", source: "Shiva" } window 100,50 jump 1296.2
1096.2 "Frost Staff" Ability { id: "5367", source: "Shiva" }
1098.1 "Icicle Impact (cross)" #Ability { id: "537B", source: "Shiva" }
1104.3 "Hailstorm" Ability { id: "536E", source: "Shiva" }
1106.1 "Icicle Impact (cross)" #Ability { id: "537B", source: "Shiva" }
1109.0 "Permafrost?" Ability { id: "5369", source: "Shiva" }
1117.8 "Absolute Zero" Ability { id: "5370", source: "Shiva" } window 20,2.5
1125.6 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
1133.0 "Absolute Zero" Ability { id: "5370", source: "Shiva" }
1138.0 "Absolute Zero" #Ability { id: "5370", source: "Shiva" }
1140.0 "Permafrost?" Ability { id: "5369", source: "Shiva" }
1149.4 "Melt" Ability { id: "53AE", source: "Shiva" } window 20,20
1156.6 "Icicle Impact (circle)" duration 4 #Ability { id: "537B", source: "Shiva" }
1159.5 "Permafrost?" Ability { id: "5369", source: "Shiva" }
1163.7 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" } window 20,20
1166.9 "Frost Bow" Ability { id: "5368", source: "Shiva" } window 100,20 jump 942.8
1172.0 "Glass Dance" #Ability { id: "5378", source: "Shiva" }
1194.6 "Avalanche" #Ability { id: "5379", source: "Shiva" }
1198.7 "Permafrost?" #Ability { id: "5369", source: "Shiva" }
1210.2 "Melt" #Ability { id: "53AD", source: "Shiva" } window 20,20
1212.4 "Dreams Of Ice" #Ability { id: "536A", source: "Shiva" }
1296.2 "Frost Blade" Ability { id: "5366", source: "Shiva" }
1298.5 "Icicle Impact (cross)" #Ability { id: "537B", source: "Shiva" }
1302.3 "Icebrand" Ability { id: "5373", source: "Shiva" }
1306.4 "Icicle Impact (cross)" #Ability { id: "537B", source: "Shiva" }
1306.4 "Permafrost?" Ability { id: "5369", source: "Shiva" }
1316.8 "--sync--" StartsUsing { id: "5375", source: "Shiva" } window 10,10
1319.0 "Glacier Bash" Ability { id: "5375", source: "Shiva" }
1329.4 "Whiteout" Ability { id: "5376", source: "Shiva" }
1334.7 "Heavenly Strike" Ability { id: "5374", source: "Shiva" }
1338.8 "Permafrost?" Ability { id: "5369", source: "Shiva" }
1350.7 "Melt" Ability { id: "5372", source: "Shiva" } window 20,10
1357.9 "Icicle Impact (circle)" duration 4 #Ability { id: "537B", source: "Shiva" }
1360.8 "Permafrost?" Ability { id: "5369", source: "Shiva" }
1365.0 "Dreams Of Ice" Ability { id: "536A", source: "Shiva" } window 20,20
1368.2 "Frost Bow" Ability { id: "5368", source: "Shiva" } window 100,20 jump 942.8
1373.3 "Glass Dance" #Ability { id: "5378", source: "Shiva" }
1395.9 "Avalanche" #Ability { id: "5379", source: "Shiva" }
1400.0 "Permafrost?" #Ability { id: "5369", source: "Shiva" }
1411.5 "Melt" #Ability { id: "53AD", source: "Shiva" } window 20,20
1413.7 "Dreams Of Ice" #Ability { id: "536A", source: "Shiva" }`);__add("05-shb/trial/shiva-un.ts",shiva_un_default);})();
