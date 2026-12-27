(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheBurdenOfTheSon",zoneId:zone_id_default.AlexanderTheBurdenOfTheSon,timelineFile:"a8n.txt",timelineTriggers:[{id:"A8N Hydrothermal Missile",regex:/Hydrothermal Missile/,beforeSeconds:4,suppressSeconds:5,response:Responses.tankCleave()},{id:"A8N Flarethrower",regex:/Flarethrower/,beforeSeconds:4,response:Responses.tankCleave()},{id:"A8N Short Needle",regex:/Short Needle/,beforeSeconds:4,response:Responses.aoe()},{id:"A8N Super Jump Soon",regex:/Super Jump/,beforeSeconds:8,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Super Jump",de:"Supersprung ködern",fr:"Attirez le Super saut",ja:"スーパージャンプを誘導",cn:"引导超级跳",ko:"슈퍼 점프",tc:"引導超級跳"}}}],triggers:[{id:"A8N Megabeam Onslaughter",type:"StartsUsing",netRegex:{source:"Onslaughter",id:"1732",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Megabeamu~",de:"Megalaser~",fr:"Mégarayon~",ja:"メガビーム～",cn:"巨型光束炮~",ko:"고출력 광선~",tc:"巨型光束砲~"}}},{id:"A8N Megabeam Brute Justice",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"174F",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Megabeamu~!",de:"Megalaser~!",fr:"Mégarayon~ !",ja:"メガビーム～",cn:"巨型光束炮~!",ko:"고출력 광선~!",tc:"巨型光束砲~!"}}},{id:"A8N Execution",type:"Ability",netRegex:{source:"Onslaughter",id:"1632",capture:!1},condition:data=>data.role==="dps"||data.job==="BLU",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Regulators",de:"Dampfregler besiegen",fr:"Tuez les Régulateurs",ja:"スチームジャッジを倒す",cn:"击杀小怪",ko:"증기 감독 없애기",tc:"擊殺小怪"}}},{id:"A8N Perpetual Ray",type:"StartsUsing",netRegex:{source:"Onslaughter",id:"1730"},response:Responses.tankBuster()},{id:"A8N Low Arithmeticks",type:"GainsEffect",netRegex:{effectId:"3FD"},condition:conditions_default.targetIsYou(),durationSeconds:10,suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get High",de:"Geh nach Oben",fr:"Montez",ja:"高い床に乗る",cn:"去高地",ko:"높은곳으로",tc:"去高地"}}},{id:"A8N High Arithmeticks",type:"GainsEffect",netRegex:{effectId:"3FE"},condition:conditions_default.targetIsYou(),durationSeconds:10,suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Down",de:"Geh nach Unten",fr:"Descendez",ja:"低い床に乗る",cn:"去低地",ko:"낮은곳으로",tc:"去低地"}}},{id:"A8N Super Cyclone",type:"StartsUsing",netRegex:{source:"Vortexer",id:"1747",capture:!1},response:Responses.knockback()},{id:"A8N Enumeration",type:"HeadMarker",netRegex:{id:["0040","0041","0042"]},infoText:(data,matches,output)=>{let count=2+parseInt(matches.id,16)-parseInt("0040",16);return output.text({player:data.party.member(matches.target),count})},outputStrings:{text:{en:"${player}: ${count}",de:"${player}: ${count}",fr:"${player}: ${count}",ja:"${player}: ${count}",cn:"${player}: ${count}",ko:"${player}: ${count}",tc:"${player}: ${count}"}}},{id:"A8N Double Rocket Punch",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"174E"},response:Responses.tankBuster()},{id:"A8N Brute Active Tank",type:"Ability",netRegex:{source:"Brute Justice",id:"174C"},run:(data,matches)=>data.bruteTank=matches.target},{id:"A8N Long Needle Toggle",type:"Ability",netRegex:{source:"Brute Justice",id:["1750","1756"]},suppressSeconds:5,run:(data,matches)=>data.bruteTankOut=matches.id==="1756"},{id:"A8N Long Needle Party",type:"HeadMarker",netRegex:{id:"003E"},condition:data=>!(data.me===data.bruteTank&&data.bruteTankOut),response:Responses.stackMarkerOn()},{id:"A8N Long Needle Active Tank",type:"HeadMarker",netRegex:{id:"003E",capture:!1},condition:data=>data.me===data.bruteTank&&data.bruteTankOut,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Don't Stack! (tank cleave)",de:"Nicht Sammeln! (Tank Cleave)",fr:"Ne vous packez pas ! (tank cleave)",ja:"集まらない! (タンクへのスラッシュ)",cn:"别去分摊！（坦克顺劈）",ko:"산개하기! (광역 탱버)",tc:"別去分攤！（坦克順劈）"}}},{id:"A8N Apocalyptic Ray",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"1751",capture:!1},response:Responses.awayFromFront()},{id:"A8N Super Jump",type:"StartsUsing",netRegex:{source:"Brute Justice",id:"1750"},alertText:(data,matches,output)=>{if(data.me===matches.target)return output.superJumpOnYou()},infoText:(data,matches,output)=>{if(data.me!==matches.target)return output.superJumpOn({player:data.party.member(matches.target)})},outputStrings:{superJumpOn:{en:"Super Jump on ${player}",de:"Supersprung auf ${player}",fr:"Super saut sur ${player}",ja:"${player}にスーパージャンプ",cn:"超级跳点${player}",ko:'"${player}" 슈퍼 점프',tc:"超級跳點 ${player}"},superJumpOnYou:{en:"Super Jump on YOU",de:"Supersprung auf DIR",fr:"Super saut sur VOUS",ja:"自分にスーパージャンプ",cn:"超级跳点名",ko:"슈퍼 점프 대상자",tc:"超級跳點名"}}},{id:"A8N Mirage Marker",type:"HeadMarker",netRegex:{id:"0008"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Mirage on YOU",de:"Mirage auf DIR",fr:"Mirage sur VOUS",ja:"自分にミラージュ",cn:"分身点名",ko:"환영 징 대상자",tc:"分身點名"}}},{id:"A8N Ice Missile Marker",type:"HeadMarker",netRegex:{id:"0043"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Ice Missile on YOU",de:"Eis-Rakete auf DIR",fr:"Missile de glace sur VOUS",ja:"自分にアイスミサイル",cn:"冰点名",ko:"얼음 미사일 대상자",tc:"冰點名"}}},{id:"A8N Mirage Supercharge",type:"StartsUsing",netRegex:{source:"Blaster Mirage",id:"1749",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Mirage Dashes",de:"Weiche den Replikant Ansturm aus",fr:"Évitez la charge de la Réplique",ja:"ミラージュの正面から離れる",cn:"躲避分身冲锋",ko:"환영 돌진 피하기",tc:"躲避分身衝鋒"}}}],timelineReplace:[{locale:"de",replaceSync:{"Blaster Mirage":"Blaster-Replikant","Blaster(?! Mirage)":"Blaster",Brawler:"Blechbrecher","Brute Justice":"Brutalus","Hidden Mine":"Minenfalle",Onslaughter:"Schlachter","Steam Regulator B":"β-Dampfregler",Swindler:"Schwindler",Vortexer:"Wirbler"},replaceText:{"--orbs--":"--kugeln--","--regulator check--":"--dampfregler check--","100-Megatonze Shock":"100-Megatonzen-Schock","Apocalyptic Ray":"Apokalyptischer Strahl ",Attachment:"Anlegen","Ballistic Missile":"Ballistische Rakete","Brute Force":"Brutaler Schlag",Discoid:"Diskoid","Double Buster":"Doppelsprenger","Double Rocket Punch":"Doppelraketenschlag","Earth Missile":"Erd-Geschoss",Enumeration:"Zählen",Execution:"Exekutive",Flarethrower:"Großflammenwerfer",Height:"Nivellierung","Hydrothermal Missile":"Hydrothermales Geschoss","Ice Missile":"Eisgeschoss","J Kick":"Gewissenstritt","Long Needle":"Großes Kaliber","Magicked Mark":"Magiegeschoss","Mega Beam":"Megastrahl",Minefield:"Minenfeld","Mind Blast":"Geiststoß",Mirage:"Illusion","Missile Command":"Raketenkommando","Perpetual Ray":"Perpetueller Strahl","Seed of the Sky":"Samen des Himmels","Short Needle":"Kleines Kaliber","Single Buster":"Einzelsprenger","Super Cyclone":"Superzyklon","Super Jump":"Supersprung",Supercharge:"Superladung",Transform:"Geballte Rechtsgewalt"}},{locale:"fr",replaceSync:{"Blaster Mirage":"Réplique du Fracasseur","Blaster(?! Mirage)":"Fracasseur",Brawler:"Bagarreur","Brute Justice":"Justicier","Hidden Mine":"Explosion de mine",Onslaughter:"Attaqueur","Steam Regulator B":"Régulateur de vapeur β",Swindler:"Arnaqueur",Vortexer:"Tourbillonneur"},replaceText:{"--orbs--":"--orbes--","--regulator check--":"--vérification du régulateur--","100-Megatonze Shock":"Choc de 100 mégatonz","Apocalyptic Ray":"Rayon apocalyptique",Attachment:"Extension","Ballistic Missile":"Missiles balistiques","Brute Force":"Force brute",Discoid:"Discoïde","Double Buster":"Double pulsoréacteur","Double Rocket Punch":"Double coup de roquette","Earth Missile":"Missile de terre",Enumeration:"Compte",Execution:"Exécution",Flarethrower:"Lance-brasiers",Height:"Dénivellation","Hydrothermal Missile":"Missile hydrothermique","Ice Missile":"Missile de glace","J Kick":"Pied justicier","Long Needle":"Gros missiles","Magicked Mark":"Tir magique","Mega Beam":"Mégarayon",Minefield:"Champ de mines","Mind Blast":"Explosion mentale",Mirage:"Mirage","Missile Command":"Commande missile","Perpetual Ray":"Rayon perpétuel","Seed Of The Sky":"Graine du ciel","Short Needle":"Petits missiles","Single Buster":"Pulsoréacteur","Super Cyclone":"Super cyclone","Super Jump":"Super saut",Supercharge:"Super charge",Transform:"Assemblage Justicier"}},{locale:"ja",replaceSync:{"Blaster Mirage":"ブラスター・ミラージュ","Blaster(?! Mirage)":"ブラスター",Brawler:"ブロウラー","Brute Justice":"ブルートジャスティス","Hidden Mine":"地雷爆発",Onslaughter:"オンスローター","Steam Regulator B":"スチームジャッジβ",Swindler:"スウィンドラー",Vortexer:"ボルテッカー"},replaceText:{"--orbs--":"--オーブ--","--regulator check--":"--レギュレーターチェック--","100-Megatonze Shock":"100メガトンズショック","Apocalyptic Ray":"アポカリプティクレイ",Attachment:"アタッチメント","Ballistic Missile":"ミサイル発射","Brute Force":"ブルートパンチ",Discoid:"ディスコイド","Double Buster":"ダブルバスターアタック","Double Rocket Punch":"ダブルロケットパンチ","Earth Missile":"アースミサイル",Enumeration:"カウント",Execution:"執行準備",Flarethrower:"大火炎放射",Height:"ハイト","Hydrothermal Missile":"蒸気ミサイル","Ice Missile":"アイスミサイル","J Kick":"ジャスティスキック","Long Needle":"大型ミサイル","Magicked Mark":"マジックショット","Mega Beam":"メガビーム",Minefield:"地雷散布","Mind Blast":"マインドブラスト",Mirage:"ミラージュシステム","Missile Command":"ミサイル全弾発射","Perpetual Ray":"パーペチュアルレイ","Seed of the Sky":"シード・オブ・スカイ","Short Needle":"小型ミサイル","Single Buster":"バスターアタック","Super Cyclone":"スーパーサイクロン","Super Jump":"スーパージャンプ",Supercharge:"スーパーチャージ",Transform:"ジャスティス合体"}},{locale:"cn",replaceSync:{"Blaster Mirage":"爆破者幻象","Blaster(?! Mirage)":"爆破者",Brawler:"争斗者","Brute Justice":"残暴正义号","Hidden Mine":"地雷爆炸",Onslaughter:"突击者","Steam Regulator B":"蒸汽调整者β",Swindler:"欺诈者",Vortexer:"环旋者"},replaceText:{"--orbs--":"--球--","--regulator check--":"--调节器检查--","100-Megatonze Shock":"亿万吨震荡","Apocalyptic Ray":"末世宣言",Attachment:"配件更换","Ballistic Missile":"导弹发射","Brute Force":"残暴铁拳",Discoid:"圆盘","Double Buster":"双重破坏炮击","Double Rocket Punch":"双重火箭飞拳","Earth Missile":"大地导弹",Enumeration:"计数",Execution:"执行准备",Flarethrower:"大火炎放射",Height:"高度算术","Hydrothermal Missile":"蒸汽导弹","Ice Missile":"寒冰导弹","J Kick":"正义飞踢","Long Needle":"大型导弹","Magicked Mark":"魔力射击","Mega Beam":"巨型光束炮",Minefield:"地雷散布","Mind Blast":"精神冲击",Mirage:"幻影系统","Missile Command":"导弹齐发","Perpetual Ray":"永恒射线","Seed of the Sky":"天空之种","Short Needle":"小型导弹","Single Buster":"破坏炮击","Super Cyclone":"超级气旋","Super Jump":"超级跳跃",Supercharge:"超突击",Transform:"正义合体"}},{locale:"tc",replaceSync:{"Blaster Mirage":"爆破者幻象","Blaster(?! Mirage)":"爆破者",Brawler:"爭鬥者","Brute Justice":"殘暴正義號","Hidden Mine":"地雷爆炸",Onslaughter:"突擊者","Steam Regulator B":"蒸氣調整者β",Swindler:"欺詐者",Vortexer:"環旋者"},replaceText:{"--orbs--":"--球--","--regulator check--":"--調節器檢查--","100-Megatonze Shock":"億萬噸震盪","Apocalyptic Ray":"末世宣言",Attachment:"配件更換","Ballistic Missile":"導彈發射","Brute Force":"殘暴鐵拳",Discoid:"圓盤","Double Buster":"雙重破壞砲擊","Double Rocket Punch":"雙重火箭拳擊","Earth Missile":"大地導彈",Enumeration:"計數",Execution:"執行準備",Flarethrower:"大火炎放射",Height:"高度算術","Hydrothermal Missile":"蒸氣導彈","Ice Missile":"寒冰導彈","J Kick":"正義飛踢","Long Needle":"大型導彈","Magicked Mark":"魔力射擊","Mega Beam":"巨型光束砲",Minefield:"地雷散佈","Mind Blast":"精神衝擊",Mirage:"幻影系統","Missile Command":"導彈齊發","Perpetual Ray":"永恆射線","Seed of the Sky":"天空之種","Short Needle":"小型導彈","Single Buster":"破壞砲擊","Super Cyclone":"超級颶風","Super Jump":"超級跳躍",Supercharge:"超突擊",Transform:"正義合體"}},{locale:"ko",replaceSync:{"Blaster Mirage":"폭파자의 환영","Blaster(?! Mirage)":"폭파자",Brawler:"폭격자","Brute Justice":"포악한 심판자","Hidden Mine":"지뢰 폭발",Onslaughter:"맹습자","Steam Regulator B":"증기 감독 β",Swindler:"조작자",Vortexer:"교반자"},replaceText:{"--orbs--":"--구슬--","--regulator check--":"--증기 감옥 확인--","100-Megatonze Shock":"100메가톤즈 충격","Apocalyptic Ray":"파멸 계시",Attachment:"무기 장착","Auxiliary Power":"에너지 지원","Ballistic Missile":"미사일 발사","Brute Force":"폭력적인 주먹",Discoid:"원반","Double Buster":"양손 버스터","Double Rocket Punch":"양손 로켓 주먹","Earth Missile":"대지 미사일",Enumeration:"계산",Execution:"집행 준비",Flarethrower:"대화염방사",Height:"고도","Hydrothermal Missile":"증기 미사일","Ice Missile":"얼음 미사일","J Kick":"정의의 발차기","Long Needle":"대형 미사일","Magicked Mark":"마법 사격","Mega Beam":"고출력 광선",Minefield:"지뢰 살포","Mind Blast":"정신파괴",Mirage:"환영 시스템","Missile Command":"미사일 전탄 발사","Perpetual Ray":"영원한 빛줄기","Seed of the Sky":"하늘의 원천","Short Needle":"소형 미사일","Single Buster":"한손 버스터","Super Cyclone":"대형 돌개바람","Super Jump":"슈퍼 점프",Supercharge:"강력 돌진",Transform:"정의의 합체"}}]},a8n_default=triggerSet;__add("03-hw/raid/a8n.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Magicked Mark"
hideall "Brute Force"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
5.4 "Hydrothermal Missile" Ability { id: "172F", source: "Onslaughter" } window 5.4,5
12.6 "Mega Beam" Ability { id: "1732", source: "Onslaughter" }
18.8 "Perpetual Ray" Ability { id: "1730", source: "Onslaughter" }
24.0 "Hydrothermal Missile" # Ability { id: "172F", source: "Onslaughter" }
27.1 "Hydrothermal Missile" # Ability { id: "172F", source: "Onslaughter" }
33.2 "Execution" Ability { id: "1632", source: "Onslaughter" }
37.3 "Hydrothermal Missile" Ability { id: "172F", source: "Onslaughter" }
45.5 "Seed Of The Sky" Ability { id: "1731", source: "Onslaughter" }
52.5 "Mega Beam" Ability { id: "1732", source: "Onslaughter" }
55.2 "--regulator check--" # Ability { id: "1735", source: "Steam Regulator B" }
55.6 "Hydrothermal Missile" Ability { id: "172F", source: "Onslaughter" }
61.8 "Perpetual Ray" Ability { id: "1730", source: "Onslaughter" }
67.0 "Hydrothermal Missile" # Ability { id: "172F", source: "Onslaughter" }
70.1 "Hydrothermal Missile" # Ability { id: "172F", source: "Onslaughter" }
75.2 "Discoid" Ability { id: "162F", source: "Onslaughter" }
79.3 "Hydrothermal Missile" Ability { id: "172F", source: "Onslaughter" }
90.5 "Seed Of The Sky" Ability { id: "1731", source: "Onslaughter" }
95.5 "Mega Beam" Ability { id: "1732", source: "Onslaughter" }
98.6 "Hydrothermal Missile" Ability { id: "172F", source: "Onslaughter" }
104.7 "Perpetual Ray" Ability { id: "1730", source: "Onslaughter" } jump 18.8
109.9 "Hydrothermal Missile"
113.0 "Hydrothermal Missile"
119.1 "Execution"
123.2 "Hydrothermal Missile"
131.4 "Seed Of The Sky"
200.0 "--sync--" NameToggle { name: "Onslaughter", toggle: "00" } window 200,0
203.8 "--sync--" AddedCombatant { name: "Brawler" } window 150,30
206.2 "--targetable--"
214.3 "Magicked Mark" Ability { id: "173B", source: "Brawler" }
214.3 "Brute Force" Ability { id: "1744", source: "Vortexer" }
218.5 "Ballistic Missile" Ability { id: "1650", source: "Vortexer" } window 18,10
223.7 "Ice Missile" Ability { id: "1746", source: "Vortexer" }
224.5 "Earth Missile" Ability { id: "1745", source: "Vortexer" }
226.5 "Magicked Mark" Ability { id: "173B", source: "Brawler" }
226.6 "Brute Force" Ability { id: "1744", source: "Vortexer" }
229.6 "Attachment" Ability { id: "163C", source: "Brawler" }
235.7 "Single Buster/Double Buster" Ability { id: "173D", source: "Brawler" } window 30,30
238.7 "Brute Force" Ability { id: "1744", source: "Vortexer" }
241.8 "Ballistic Missile" Ability { id: "1650", source: "Vortexer" } window 15,15
242.8 "Magicked Mark" Ability { id: "173B", source: "Brawler" }
246.8 "Ice Missile" Ability { id: "1746", source: "Vortexer" }
247.8 "Earth Missile" Ability { id: "1745", source: "Vortexer" }
253.9 "Super Cyclone" Ability { id: "1747", source: "Vortexer" }
255.9 "Attachment" Ability { id: "163C", source: "Brawler" }
258.0 "Brute Force" Ability { id: "1744", source: "Vortexer" }
262.4 "Single Buster/Double Buster" Ability { id: "173C", source: "Brawler" } window 30,30
269.1 "Brute Force" Ability { id: "1744", source: "Vortexer" }
269.5 "Magicked Mark" Ability { id: "173B", source: "Brawler" }
273.2 "Ballistic Missile" Ability { id: "1650", source: "Vortexer" } window 15,15
278.2 "Ice Missile" Ability { id: "1746", source: "Vortexer" }
279.2 "Earth Missile" Ability { id: "1745", source: "Vortexer" }
281.3 "Brute Force" Ability { id: "1744", source: "Vortexer" }
281.7 "Magicked Mark" Ability { id: "173B", source: "Brawler" }
284.9 "Attachment" Ability { id: "163C", source: "Brawler" }
291.0 "Single Buster/Double Buster"
297.1 "Ballistic Missile"
302.1 "Ice Missile"
303.1 "Earth Missile"
309.2 "Super Cyclone"
311.2 "Attachment"
500.0 "--sync--" AddedCombatant { name: "Blaster" } window 300,30
502.1 "--targetable--"
510.3 "Magicked Mark" Ability { id: "173F", source: "Swindler" }
510.3 "Brute Force" Ability { id: "1738", source: "Blaster" }
520.4 "Height" Ability { id: "1740", source: "Swindler" } window 20.4,20
523.4 "Brute Force" Ability { id: "1738", source: "Blaster" }
523.6 "Magicked Mark" Ability { id: "173F", source: "Swindler" }
526.5 "Mind Blast" Ability { id: "1739", source: "Blaster" }
537.7 "Mirage" Ability { id: "1748", source: "Blaster Mirage" }
543.8 "Supercharge" # Ability { id: "1749", source: "Blaster Mirage" }
545.7 "Magicked Mark" Ability { id: "173F", source: "Swindler" }
546.0 "Brute Force" Ability { id: "1738", source: "Blaster" }
549.2 "Mind Blast" Ability { id: "1739", source: "Blaster" }
555.9 "Magicked Mark" Ability { id: "173F", source: "Swindler" }
556.3 "Brute Force" Ability { id: "1738", source: "Blaster" }
558.8 "Enumeration" Ability { id: "1742", source: "Swindler" }
563.4 "Mind Blast" Ability { id: "1739", source: "Blaster" }
565.0 "Magicked Mark" Ability { id: "173F", source: "Swindler" }
565.5 "Brute Force" Ability { id: "1738", source: "Blaster" }
575.1 "Height" Ability { id: "1740", source: "Swindler" }
578.3 "Magicked Mark" Ability { id: "173F", source: "Swindler" }
578.7 "Brute Force" Ability { id: "1738", source: "Blaster" }
581.8 "Mind Blast" Ability { id: "1739", source: "Blaster" }
593.0 "Mirage" Ability { id: "1748", source: "Blaster Mirage" }
599.1 "Supercharge"
604.5 "Mind Blast"
614.1 "Enumeration"
618.7 "Mind Blast"
800.0 "--sync--" AddedCombatant { name: "Brute Justice" } window 300,30
810.3 "--sync--" Ability { id: "1758", source: "Brute Justice" } window 610.3,30
813.0 "--targetable--"
826.9 "Double Rocket Punch" Ability { id: "174E", source: "Brute Justice" } window 26,30
829.0 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
832.4 "Flarethrower" Ability { id: "174D", source: "Brute Justice" }
833.0 "Long Needle" Ability { id: "1754", source: "Brute Justice" }
840.5 "Apocalyptic Ray" Ability { id: "1751", source: "Brute Justice" } duration 5 window 30,30
852.4 "Super Jump" Ability { id: "1750", source: "Brute Justice" }
858.6 "Flarethrower" Ability { id: "174D", source: "Brute Justice" }
863.7 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
865.7 "Short Needle x3" duration 6 # Ability { id: "1753", source: "Brute Justice" }
871.8 "Double Rocket Punch" Ability { id: "174E", source: "Brute Justice" } window 30,30
879.0 "Flarethrower" Ability { id: "174D", source: "Brute Justice" }
885.1 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
889.1 "Long Needle" Ability { id: "1754", source: "Brute Justice" }
897.1 "Mega Beam" Ability { id: "174F", source: "Brute Justice" } window 30,30
899.2 "--untargetable--"
902.4 "J Kick" Ability { id: "1756", source: "Brute Justice" }
914.7 "Minefield" Ability { id: "174A", source: "Hidden Mine" }
915.7 "Ice Missile" Ability { id: "1746", source: "Vortexer" }
916.7 "Earth Missile" Ability { id: "1745", source: "Vortexer" }
919.9 "Attachment" Ability { id: "163C", source: "Brawler" }
926.1 "Single Buster/Double Buster" Ability { id: "173D", source: "Brawler" }
932.0 "--sync--" Ability { id: "1636", source: "Brute Justice" }
933.1 "100-Megatonze Shock" Ability { id: "1736", source: "Onslaughter" }
936.9 "Height" Ability { id: "1740", source: "Swindler" }
939.4 "Mega Beam" Ability { id: "1732", source: "Onslaughter" }
947.8 "--targetable--"
957.9 "Double Rocket Punch" Ability { id: "174E", source: "Brute Justice" } window 30,30
960.1 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
964.0 "Flarethrower" Ability { id: "174D", source: "Brute Justice" }
964.0 "Long Needle" Ability { id: "1754", source: "Brute Justice" }
972.2 "Apocalyptic Ray" Ability { id: "1751", source: "Brute Justice" } duration 5 window 30,30
984.1 "Super Jump" Ability { id: "1750", source: "Brute Justice" }
990.3 "Flarethrower" Ability { id: "174D", source: "Brute Justice" }
995.4 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
997.4 "Short Needle x3" duration 6 # Ability { id: "1753", source: "Brute Justice" }
1003.4 "Double Rocket Punch" Ability { id: "174E", source: "Brute Justice" } window 30,30
1010.6 "Flarethrower" Ability { id: "174D", source: "Brute Justice" }
1016.7 "Missile Command" Ability { id: "1668", source: "Brute Justice" }
1020.7 "Long Needle" Ability { id: "1754", source: "Brute Justice" }
1028.8 "Mega Beam" Ability { id: "174F", source: "Brute Justice" } window 30,30
1030.9 "--untargetable--"
1034.1 "J Kick" Ability { id: "1756", source: "Brute Justice" }
1037.1 "--targetable--"
1047.2 "Double Rocket Punch" Ability { id: "174E", source: "Brute Justice" } jump 957.9
1049.4 "Missile Command"
1053.3 "Flarethrower"
1053.3 "Long Needle"
1061.5 "Apocalyptic Ray"`);__add("03-hw/raid/a8n.ts",a8n_default);})();
