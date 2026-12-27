(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var albionWildBeastMapEffectFlag="00020001",albionWildBeastMapEffectLocations={21:["west","north"],22:["west","middlenorth"],23:["west","middlesouth"],24:["west","south"],25:["east","north"],26:["east","middlenorth"],27:["east","middlesouth"],28:["east","south"]},triggerSet={id:"LapisManalis",zoneId:zone_id_default.LapisManalis,timelineFile:"lapis_manalis.txt",timelineTriggers:[{id:"Lapis Manalis Cagnazzo Tsunami",regex:/Tsunami/,beforeSeconds:5,response:Responses.bigAoe()}],triggers:[{id:"Lapis Manalis Albus Griffin Winds of Winter",type:"StartsUsing",netRegex:{id:"8011",source:"Albus Griffin",capture:!1},response:Responses.aoe()},{id:"Lapis Albion Wild Beasts",type:"MapEffect",netRegex:{flags:albionWildBeastMapEffectFlag,location:Object.keys(albionWildBeastMapEffectLocations)},durationSeconds:8,infoText:(_data,matches,output)=>{let beasts=albionWildBeastMapEffectLocations[matches.location];return beasts===void 0||beasts[0]===void 0||beasts[1]===void 0?output.text({dir:output.unknown(),row:output.unknown()}):output.text({dir:output[beasts[0]](),row:output[beasts[1]]()})},outputStrings:{east:outputs_default.east,west:outputs_default.west,north:outputs_default.north,south:outputs_default.south,unknown:outputs_default.unknown,middlenorth:{en:"Middle-North",de:"Norden-Mittig",fr:"Milieu-Nord",ja:"中央ー北",cn:"中上",ko:"중앙-북쪽",tc:"中北"},middlesouth:{en:"Middle-South",de:"Süden-Mittig",fr:"Milieu-Sud",ja:"中央ー南",cn:"中下",ko:"중앙-남쪽",tc:"中南"},text:{en:"Stampede from ${dir} (${row} Row)",de:"Stampede von ${dir} (${row} Reihe)",fr:"Ruée depuis ${dir} (${row})",ja:"${dir}から突進 (${row}行)",cn:"${dir}冲锋 (${row} 行)",ko:"${dir}에서 돌진 (${row} 줄)",tc:"${dir}衝鋒 (${row} 行)"}}},{id:"Lapis Manalis Albion Albion's Embrace",type:"StartsUsing",netRegex:{id:"7A85",source:"Albion"},response:Responses.tankBuster()},{id:"Lapis Manalis Albion Right Slam",type:"StartsUsing",netRegex:{id:"802D",source:"Albion",capture:!1},response:Responses.goLeft()},{id:"Lapis Manalis Albion Left Slam",type:"StartsUsing",netRegex:{id:"802E",source:"Albion",capture:!1},response:Responses.goRight()},{id:"Lapis Manalis Albion Icebreaker",type:"StartsUsing",netRegex:{source:"Albion",id:"7A81",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from tethered rock",de:"Weg vom verbundenen Felsen",fr:"Éloignez-vous du rocher lié",ja:"線の繋がる石回避",cn:"远离连线石头",ko:"선 연결된 돌 피하기",tc:"遠離連線石頭"}}},{id:"Lapis Manalis Albion Icy Throes",type:"StartsUsing",netRegex:{id:"7A83",source:"Albion"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Lapis Manalis Albion Roar of Albion",type:"StartsUsing",netRegex:{id:"7A84",source:"Albion",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hide Behind Boulder",de:"Hinter Felsen verstecken",fr:"Cachez-vous derrière le rocher",ja:"ボルダーの後ろに",cn:"躲在石头后",ko:"돌 뒤에 숨기",tc:"躲在石頭後"}}},{id:"Lapis Manalis Galatea Magna Waxing Cycle",type:"StartsUsing",netRegex:{id:"7A91",source:"Galatea Magna",capture:!1},response:Responses.getOutThenIn()},{id:"Lapis Manalis Galatea Magna Waning Cycle",type:"StartsUsing",netRegex:{id:"7F6E",source:"Galatea Magna",capture:!1},response:Responses.getInThenOut()},{id:"Lapis Manalis Galatea Magna Soul Nebula",type:"StartsUsing",netRegex:{id:"7A9E",source:"Galatea Magna",capture:!1},response:Responses.aoe()},{id:"Lapis Manalis Galatea Soul Scythe",type:"StartsUsing",netRegex:{id:"7A9A",source:"Galatea Magna",capture:!1},response:Responses.getBehind()},{id:"Lapis Manalis Galatea Magna Doom",type:"GainsEffect",netRegex:{effectId:"D24",source:"Galatea Magna"},condition:data=>data.CanCleanse(),alertText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Esuna ${player}",de:"Medica ${player}",fr:"Guérison sur ${player}",ja:"${player} にエスナ",cn:"驱散: ${player}",ko:"${player} 에스나",tc:"驅散: ${player}"}}},{id:"Lapis Manalis Galatea Magna Glassy-eyed",type:"GainsEffect",netRegex:{effectId:"DB7",source:"Galatea Magna"},delaySeconds:(_data,matches)=>parseFloat(matches.duration)-3,suppressSeconds:1,response:Responses.lookAway()},{id:"Lapis Manalis Galatea Magna Tenebrism",type:"Ability",netRegex:{id:"7A96",source:"Galatea Magna",capture:!1},suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get towers",de:"Türme nehmen",fr:"Prenez les tours",ja:"塔へ",cn:"踩塔",ko:"기둥 들어가기",tc:"踩塔"}}},{id:"Lapis Manalis Galatea Magna Dark Harvest",type:"StartsUsing",netRegex:{id:"7A9F",source:"Galatea Magna"},response:Responses.tankBuster()},{id:"Lapis Manalis Cagnazzo Stygian Deluge",type:"StartsUsing",netRegex:{id:"79A3",source:"Cagnazzo",capture:!1},response:Responses.aoe()},{id:"Lapis Manalis Cagnazzo Body Slam",type:"StartsUsing",netRegex:{id:"7992",source:"Cagnazzo"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,response:Responses.knockback()},{id:"Lapis Manalis Cagnazzo Hydrofall",type:"StartsUsing",netRegex:{id:"7A90",source:"Cagnazzo"},response:Responses.stackMarkerOn()},{id:"Lapis Manalis Cagnazzo Neap Tide",type:"GainsEffect",netRegex:{effectId:"D01"},condition:conditions_default.targetIsYou(),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,response:Responses.spread()},{id:"Lapis Manalis Cagnazzo Spring Tide",type:"GainsEffect",netRegex:{effectId:"D00"},delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,response:Responses.stackMarkerOn()},{id:"Lapis Manalis Cagnazzo Voidcleaver",type:"StartsUsing",netRegex:{id:"7986",source:"Cagnazzo",capture:!1},response:Responses.aoe()},{id:"Lapis Manalis Cagnazzo Void Torrent",type:"StartsUsing",netRegex:{id:"798E",source:"Cagnazzo"},response:Responses.tankCleave()}],timelineReplace:[{locale:"en",replaceText:{"Left Slam/Right Slam":"Left/Right Slam","Waxing Cycle/Waning Cycle":"Waxing/Waning Cycle"}},{locale:"de",replaceSync:{Albion:"Albion","Albus Griffin":"Albus-Greif",Cagnazzo:"Cagnazzo",Deepspine:"Erdseim-Dornen","Galatea Magna":"Galatea Magna","No more games!":"Das ist euer Untergang!","The Forum Messorum":"Forum Messorem","The Silvan Throne":"Thron der Schneebestie"},replaceText:{"Albion's Embrace":"Albions Umarmung",Antediluvian:"Vorsintflutlich","Body Slam":"Bodenwelle",Burst:"Explosion","Call of the Mountain":"Ruf des Berges","Cursed Tide":"Fluch der Fluten","Dark Harvest":"Dunkle Ernte","Hydraulic Ram":"Hydroramme",Hydrofall:"Hydro-Sturz",Hydrovent:"Hydrovent",Icebreaker:"Eisbrecher","Icy Throes":"Eisige Agonie","Knock on Ice":"Eisklopfer","Left Slam":"Linker Arm von Albion",Lifescleaver:"Lebensschlitzer","Neap Tide":"Nipptide","Right Slam":"Rechter Arm von Albion","Roar of Albion":"Albion-Brüllen","Scarecrow Chase":"Bewegung & Kreuz","Soul Nebula":"Seelennebel","Soul Scythe":"Seelensense","Spring Tide":"Springtide","Stony Gaze":"Magisches Steinauge","Stygian Deluge":"Stygische Sintflut",Tenebrism:"Tenebrismus",Tsunami:"Tsunami","Void Miasma":"Nichtsfäule","Void Torrent":"Nichtshagel",Voidcleaver:"Nichtsschlitzer","Waning Cycle":"Kreis & Explosion","Waxing Cycle":"Explosion & Kreis","Wildlife Crossing":"Wilde Tiere"}},{locale:"fr",replaceSync:{Albion:"Albion","Albus Griffin":"griffon de l'Albus",Cagnazzo:"Cagnazzo",Deepspine:"Épines céruléennes","Galatea Magna":"Galatea Magna","The Forum Messorum":"Forum Messorem","The Silvan Throne":"Trône de la Bête des neiges","No more games!":"Vous voulez voir quand je m'énerve!?"},replaceText:{"Albion's Embrace":"Étreinte d'Albion",Antediluvian:"Antédiluvienne","Body Slam":"Charge physique",Burst:"Explosion","Call of the Mountain":"Appel bestial","Cursed Tide":"Maléfice submersif","Dark Harvest":"Sombre récolte","Hydraulic Ram":"Hydrotambourinage",Hydrofall:"Pilonnage hydrique",Hydrovent:"Hydro-exutoire",Icebreaker:"Briseur de glace","Icy Throes":"Jeté de glace","Knock on Ice":"Toucher de la glace","Left Slam":"Claque gauche d'Albion",Lifescleaver:"Couperet vital","Neap Tide":"Mortes-eaux submersives","Right Slam":"Claque droite d'Albion","Roar of Albion":"Rugissement d'Albion","Scarecrow Chase":"Mouvement et croix","Soul Nebula":"Nébuleuse animique","Soul Scythe":"Faux animique","Spring Tide":"Vives-eaux submersives","Stony Gaze":"Œil pétrifiant maudit","Stygian Deluge":"Déluge stygien",Tenebrism:"Ténébrisme",Tsunami:"Raz-de-marée","Void Miasma":"Miasmes du néant","Void Torrent":"Torrent du néant",Voidcleaver:"Couperet du néant","Waning Cycle":"Cercle et explosion","Waxing Cycle":"Explosion et cercle","Wildlife Crossing":"Traversée"}},{locale:"ja",replaceSync:{Albion:"アルビオン","Albus Griffin":"アルバス・グリフィン",Cagnazzo:"カイナッツォ",Deepspine:"青炎の棘","Galatea Magna":"ガラテア・マグナ","The Forum Messorum":"フォルム・メッソルム","The Silvan Throne":"雪獣の帝座","No more games!":"俺様の本気を……くらいやがれェ！！"},replaceText:{"Albion's Embrace":"アルビオンハグ",Antediluvian:"アンテディルヴィアン","Body Slam":"ボディスラム",Burst:"爆発","Call of the Mountain":"ビーストコール","Cursed Tide":"水禍の呪い","Dark Harvest":"ダークハーベスト","Hydraulic Ram":"ハイドロラミング",Hydrofall:"ハイドロフォール",Hydrovent:"ハイドロベント",Icebreaker:"アイスブレイカー","Icy Throes":"アイススロー","Knock on Ice":"ノックオンアイス","Left Slam":"レフト・アルビオンスラム",Lifescleaver:"ライフクリーバー","Neap Tide":"水禍の小潮","Right Slam":"ライト・アルビオンスラム","Roar of Albion":"アルビオンロア","Scarecrow Chase":"ムーブ＆クロス","Soul Nebula":"ソウルネビュラ","Soul Scythe":"ソウルサイズ","Spring Tide":"水禍の大潮","Stony Gaze":"呪いの石眼","Stygian Deluge":"スティギアンデリージュ",Tenebrism:"テネブリズム",Tsunami:"つなみ","Void Miasma":"ヴォイドの瘴気","Void Torrent":"ヴォイドトーレント",Voidcleaver:"ヴォイドクリーバー","Waning Cycle":"サークル＆バースト","Waxing Cycle":"バースト＆サークル","Wildlife Crossing":"駆け抜け"}},{locale:"cn",replaceSync:{Albion:"白雪兽","Albus Griffin":"白岭狮鹫",Cagnazzo:"凯纳槽",Deepspine:"青炎棘刺","Galatea Magna":"大型伽拉忒亚人偶","The Forum Messorum":"收割广场","The Silvan Throne":"雪兽皇座","No more games!":"我要用出全部力量！"},replaceText:{"Albion's Embrace":"雪兽拥抱",Antediluvian:"古洪将至","Body Slam":"猛撞",Burst:"爆炸","Call of the Mountain":"野性呼唤","Cursed Tide":"凶水之咒","Dark Harvest":"黑暗收割","Hydraulic Ram":"水力冲撞",Hydrofall:"水瀑",Hydrovent:"水涌",Icebreaker:"碎冰","Icy Throes":"投冰","Knock on Ice":"敲击冰面","Left Slam":"左侧猛击",Lifescleaver:"生命劈砍","Neap Tide":"凶水小潮","Right Slam":"右侧猛击","Roar of Albion":"雪兽怒号","Scarecrow Chase":"人偶追逐","Soul Nebula":"灵魂星云","Soul Scythe":"灵魂钐割","Spring Tide":"凶水大潮","Stony Gaze":"诅咒石眼","Stygian Deluge":"冥河泛滥",Tenebrism:"暗色主义",Tsunami:"大海啸","Void Miasma":"虚无瘴气","Void Torrent":"虚无洪流",Voidcleaver:"虚无劈砍","Waning Cycle":"环割圆切","Waxing Cycle":"圆切环割","Wildlife Crossing":"奔驰"}},{locale:"tc",replaceSync:{Albion:"白雪獸","Albus Griffin":"白嶺獅鷲",Cagnazzo:"凱納槽",Deepspine:"青炎棘刺","Galatea Magna":"大型伽拉忒亞人偶","The Forum Messorum":"收割廣場","The Silvan Throne":"雪獸皇座","No more games!":"我要用出全部力量！"},replaceText:{"Albion's Embrace":"雪獸擁抱",Antediluvian:"古洪將至","Body Slam":"猛撞",Burst:"爆炸","Call of the Mountain":"野性呼喚","Cursed Tide":"凶水之咒","Dark Harvest":"黑暗收割","Hydraulic Ram":"水力衝撞",Hydrofall:"水瀑",Hydrovent:"水湧",Icebreaker:"碎冰","Icy Throes":"投冰","Knock on Ice":"打擊冰面","Left Slam":"左側猛擊",Lifescleaver:"生命劈砍","Neap Tide":"凶水小潮","Right Slam":"右側猛擊","Roar of Albion":"雪獸怒號","Scarecrow Chase":"人偶追逐","Soul Nebula":"靈魂星雲","Soul Scythe":"靈魂鐮刀","Spring Tide":"凶水大潮","Stony Gaze":"詛咒石眼","Stygian Deluge":"冥河氾濫",Tenebrism:"暗色主義",Tsunami:"大海嘯","Void Miasma":"虛無瘴氣","Void Torrent":"虛無洪流",Voidcleaver:"虛無劈砍","Waning Cycle":"環割圓切","Waxing Cycle":"圓切環割","Wildlife Crossing":"奔馳"}},{locale:"ko",replaceSync:{Albion:"알비온","Albus Griffin":"알부스 그리핀",Cagnazzo:"카냐초",Deepspine:"푸른불 가시","Galatea Magna":"갈라테아 마그나","The Forum Messorum":"수확자의 광장","The Silvan Throne":"눈짐승의 왕좌","No more games!":"내 진짜 실력을…… 받아라!!"},replaceText:{"Albion's Embrace":"알비온의 포옹",Antediluvian:"태고의 물","Body Slam":"몸통 박기",Burst:"폭발","Call of the Mountain":"짐승 부르기","Cursed Tide":"수마의 저주","Dark Harvest":"어둠의 수확","Hydraulic Ram":"수력 격돌",Hydrofall:"물 쏟기",Hydrovent:"솟구치는 물",Icebreaker:"얼음 부수기","Icy Throes":"얼음 던지기","Knock on Ice":"얼음 두드리기","Left Slam":"알비온의 왼주먹",Lifescleaver:"생명의 살육자","Neap Tide":"수마의 작은물","Right Slam":"알비온의 오른주먹","Roar of Albion":"알비온의 포효","Scarecrow Chase":"이동 십자베기","Soul Nebula":"영혼의 성운","Soul Scythe":"영혼의 낫","Spring Tide":"수마의 큰물","Stony Gaze":"석화 저주의 눈","Stygian Deluge":"지저 대홍수",Tenebrism:"테네브리즘",Tsunami:"해일","Void Miasma":"보이드의 독기","Void Torrent":"보이드 급류",Voidcleaver:"보이드의 살육자","Waning Cycle":"회전 연속베기","Waxing Cycle":"연속 회전베기","Wildlife Crossing":"짐승 질주"}}]},lapis_manalis_default=triggerSet;__add("06-ew/dungeon/lapis_manalis.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,100000 jump 0
0.0 "--sync--" SystemLogMessage { id: "7DC", param1: "10B2" } window 0,1
6.0 "--sync--" Ability { id: "802C", source: "Albion" }
10.6 "Call of the Mountain" Ability { id: "7A7C", source: "Albion" }
12.9 "Wildlife Crossing 1" MapEffect { flags: "00020001" } duration 15 window 5,5
26.9 "Wildlife Crossing 2" MapEffect { flags: "00020001" } duration 15 window 5,5
41.4 "Albion's Embrace" Ability { id: "7A85", source: "Albion" }
48.4 "--sync--" Ability { id: "802C", source: "Albion" }
55.1 "Left Slam/Right Slam" Ability { id: ["802E", "802D"], source: "Albion" }
65.7 "Knock on Ice" Ability { id: "7A7F", source: "Albion" }
72.0 "Icebreaker" Ability { id: "7A81", source: "Albion" }
75.0 "--sync--" Ability { id: "7A82", source: "Albion" }
81.2 "Icy Throes" Ability { id: ["800F", "7A83"], source: "Albion" }
81.6 "--sync--" Ability { id: "802C", source: "Albion" }
86.2 "Icy Throes" Ability { id: "7FB9", source: "Albion" }
90.2 "Roar of Albion" Ability { id: "7A84", source: "Albion" }
103.3 "Call of the Mountain" Ability { id: "7A7C", source: "Albion" }
106.1 "Wildlife Crossing 1" MapEffect { flags: "00020001" } duration 15 window 5,5
108.7 "--sync--" Ability { id: "802C", source: "Albion" }
115.5 "Left Slam/Right Slam" Ability { id: ["802E", "802D"], source: "Albion" }
120.0 "Wildlife Crossing 2" MapEffect { flags: "00020001" } duration 15 window 5,5
123.9 "--sync--" Ability { id: "802C", source: "Albion" }
130.8 "Left Slam/Right Slam" Ability { id: ["802E", "802D"], source: "Albion" }
141.4 "Albion's Embrace" Ability { id: "7A85", source: "Albion" }
151.5 "Knock on Ice" Ability { id: "7A7F", source: "Albion" }
157.6 "Icebreaker" Ability { id: "7A81", source: "Albion" }
160.6 "--sync--" Ability { id: "7A82", source: "Albion" }
166.8 "Icy Throes" Ability { id: ["800F", "7A83"], source: "Albion" }
167.2 "--sync--" Ability { id: "802C", source: "Albion" }
171.8 "Icy Throes" Ability { id: "7FB9", source: "Albion" }
175.8 "Roar of Albion" Ability { id: "7A84", source: "Albion" } window 30,30 jump 90.2
188.9 "Call of the Mountain" #Ability { id: "7A7C", source: "Albion" }
191.7 "Wildlife Crossing 1" #MapEffect { flags: "00020001" } duration 15 window 5,5
194.3 "--sync--" #Ability { id: "802C", source: "Albion" }
201.1 "Left Slam/Right Slam" #Ability { id: ["802E", "802D"], source: "Albion" }
205.6 "Wildlife Crossing 2" #MapEffect { flags: "00020001" } duration 15 window 5,5
209.5 "--sync--" #Ability { id: "802C", source: "Albion" }
216.4 "Left Slam/Right Slam" #Ability { id: ["802E", "802D"], source: "Albion" }
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "10B3" } window 1000,1
1010.2 "--sync--" Ability { id: "7F71", source: "Galatea Magna" } # manually added for early sync
1015.2 "Waxing Cycle/Waning Cycle" Ability { id: ["7A91", "7F6E"], source: "Galatea Magna" }
1016.8 "--sync--" Ability { id: "7F6F", source: "Galatea Magna" }
1017.2 "Waxing Cycle/Waning Cycle" Ability { id: ["7A93", "7F70"], source: "Galatea Magna" }
1028.3 "Soul Scythe" Ability { id: "7A9A", source: "Galatea Magna" }
1037.4 "Soul Nebula" Ability { id: "7A9E", source: "Galatea Magna" }
1049.1 "--sync--" Ability { id: "7A9B", source: "Galatea Magna" }
1051.1 "Scarecrow Chase 1" Ability { id: "7FBF", source: "Galatea Magna" }
1054.1 "Scarecrow Chase 2" Ability { id: "7FBF", source: "Galatea Magna" }
1064.1 "Tenebrism" Ability { id: "7A96", source: "Galatea Magna" }
1071.1 "Burst 1" #Ability { id: "7A97", source: "Galatea Magna" }
1073.1 "Burst 2" #Ability { id: "7A97", source: "Galatea Magna" }
1075.1 "Burst 3" #Ability { id: "7A97", source: "Galatea Magna" }
1077.1 "Burst 4" #Ability { id: "7A97", source: "Galatea Magna" }
1079.1 "Stony Gaze x4" Ability { id: "7A99", source: "Galatea Magna" }
1091.1 "Waxing Cycle/Waning Cycle" Ability { id: ["7A91", "7F6E"], source: "Galatea Magna" }
1092.7 "--sync--" Ability { id: "7A92", source: "Galatea Magna" }
1093.9 "Waxing Cycle/Waning Cycle" Ability { id: ["7A93", "7F70"], source: "Galatea Magna" }
1103.1 "Soul Scythe" Ability { id: "7A9A", source: "Galatea Magna" }
1111.1 "Soul Nebula" Ability { id: "7A9E", source: "Galatea Magna" }
1122.8 "--sync--" Ability { id: "7A9B", source: "Galatea Magna" }
1124.8 "Scarecrow Chase 1" Ability { id: "7FBF", source: "Galatea Magna" }
1127.8 "Scarecrow Chase 2" Ability { id: "7FBF", source: "Galatea Magna" }
1130.8 "Scarecrow Chase 3" Ability { id: "7FBF", source: "Galatea Magna" }
1133.8 "Scarecrow Chase 4" Ability { id: "7FBF", source: "Galatea Magna" }
1140.8 "Tenebrism" Ability { id: "7A96", source: "Galatea Magna" }
1147.8 "Burst 1" #Ability { id: "7A97", source: "Galatea Magna" }
1149.8 "Burst 2" #Ability { id: "7A97", source: "Galatea Magna" }
1151.8 "Burst 3" #Ability { id: "7A97", source: "Galatea Magna" }
1153.8 "Burst 4" #Ability { id: "7A97", source: "Galatea Magna" }
1155.8 "Stony Gaze x4" Ability { id: "7A99", source: "Galatea Magna" }
1162.9 "Waxing Cycle/Waning Cycle" Ability { id: ["7A91", "7F6E"], source: "Galatea Magna" }
1164.5 "--sync--" Ability { id: "7A92", source: "Galatea Magna" }
1165.6 "Waxing Cycle/Waning Cycle" Ability { id: ["7A93", "7F70"], source: "Galatea Magna" }
1174.3 "Soul Scythe" Ability { id: "7A9A", source: "Galatea Magna" }
1182.3 "Soul Nebula" Ability { id: "7A9E", source: "Galatea Magna" }
1194.0 "--sync--" Ability { id: "7A9B", source: "Galatea Magna" }
1196.0 "Scarecrow Chase 1" Ability { id: "7FBF", source: "Galatea Magna" }
1199.0 "Scarecrow Chase 2" Ability { id: "7FBF", source: "Galatea Magna" }
1202.0 "Scarecrow Chase 3" Ability { id: "7FBF", source: "Galatea Magna" }
1205.1 "Scarecrow Chase 4" Ability { id: "7FBF", source: "Galatea Magna" }
1212.0 "Tenebrism" Ability { id: "7A96", source: "Galatea Magna" }
1219.0 "Burst 1" #Ability { id: "7A97", source: "Galatea Magna" }
1221.0 "Burst 2" #Ability { id: "7A97", source: "Galatea Magna" }
1223.0 "Burst 3" #Ability { id: "7A97", source: "Galatea Magna" }
1225.0 "Burst 4" #Ability { id: "7A97", source: "Galatea Magna" }
1227.0 "Stony Gaze x4" #Ability { id: "7A99", source: "Galatea Magna" }
1232.0 "Dark Harvest" Ability { id: "7A9F", source: "Galatea Magna" } # first time tankbuster is used
1244.1 "Waxing Cycle/Waning Cycle" Ability { id: ["7A91", "7F6E"], source: "Galatea Magna" }
1245.7 "--sync--" Ability { id: "7F6F", source: "Galatea Magna" }
1246.1 "Waxing Cycle/Waning Cycle" Ability { id: ["7A93", "7F70"], source: "Galatea Magna" }
1256.0 "Soul Scythe" Ability { id: "7A9A", source: "Galatea Magna" } window 30,30 jump 1174.3
1264.0 "Soul Nebula" #Ability { id: "7A9E", source: "Galatea Magna" }
1275.7 "--sync--" #Ability { id: "7A9B", source: "Galatea Magna" }
1277.7 "Scarecrow Chase 1" #Ability { id: "7FBF", source: "Galatea Magna" }
1280.7 "Scarecrow Chase 2" #Ability { id: "7FBF", source: "Galatea Magna" }
1283.7 "Scarecrow Chase 3" #Ability { id: "7FBF", source: "Galatea Magna" }
1286.7 "Scarecrow Chase 4" #Ability { id: "7FBF", source: "Galatea Magna" }
1293.6 "Tenebrism" #Ability { id: "7A96", source: "Galatea Magna" }
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "10B4" } window 2000,1
2015.6 "Stygian Deluge" Ability { id: "79A3", source: "Cagnazzo" }
2025.4 "--sync--" Ability { id: "798F", source: "Cagnazzo" }
2038.0 "Antediluvian 1" Ability { id: "7990", source: "Cagnazzo" }
2042.0 "Antediluvian 2" Ability { id: "7990", source: "Cagnazzo" }
2043.3 "--sync--" Ability { id: "7991", source: "Cagnazzo" }
2044.3 "Body Slam" Ability { id: ["7992", "7993"], source: "Cagnazzo" }
2046.0 "Antediluvian 3" Ability { id: "7990", source: "Cagnazzo" }
2051.1 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2060.9 "--sync--" Ability { id: "7FB4", source: "Cagnazzo" }
2062.8 "Hydraulic Ram" duration 6 #Ability { id: "7FB6", source: "Cagnazzo" }
2069.4 "--sync--" Ability { id: "7996", source: "Cagnazzo" }
2073.5 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2084.6 "--sync--" Ability { id: "7A8F", source: "Cagnazzo" }
2085.2 "Hydrofall" Ability { id: "7A90", source: "Cagnazzo" }
2095.9 "Cursed Tide" Ability { id: "799A", source: "Cagnazzo" }
2099.5 "--untargetable--"
2099.5 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2102.9 "--sync--" Ability { id: "799C", source: "Cagnazzo" }
2113.7 "Neap Tide" Ability { id: "799E", source: "Cagnazzo" }
2118.1 "Hydrovent" Ability { id: "79A0", source: "Cagnazzo" }
2124.7 "Spring Tide" Ability { id: "799F", source: "Cagnazzo" }
2134.1 "Hydrovent" Ability { id: "79A0", source: "Cagnazzo" }
2145.1 "Hydrovent" Ability { id: "79A0", source: "Cagnazzo" }
2500.0 "--sync--" GameLog { code: "0044", name: "Cagnazzo", line: "No more games!.*?" } window 500,0
2513.0 "Tsunami" Ability { id: "79A1", source: "Cagnazzo" } window 500,1 # if we miss the chatline sync we'll still resync here
2516.9 "--targetable--"
2523.0 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2530.1 "--sync--" Ability { id: "7986", source: "Cagnazzo" }
2531.0 "Voidcleaver" Ability { id: "7987", source: "Cagnazzo" }
2540.0 "Void Miasma 1" Ability { id: "7FB3", source: "Cagnazzo" }
2546.0 "Void Miasma 2" Ability { id: "7FB3", source: "Cagnazzo" }
2546.3 "--sync--" Ability { id: "7988", source: "Cagnazzo" }
2547.3 "Lifescleaver x8" Ability { id: "7989", source: "Cagnazzo" }
2552.0 "Void Miasma 3" Ability { id: "7FB3", source: "Cagnazzo" }
2556.7 "Void Torrent" Ability { id: "798E", source: "Cagnazzo" }
2564.5 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2574.3 "--sync--" Ability { id: "7FB4", source: "Cagnazzo" }
2576.2 "Hydraulic Ram" duration 6 #Ability { id: "7FB6", source: "Cagnazzo" }
2582.8 "--sync--" Ability { id: "7996", source: "Cagnazzo" }
2586.8 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2597.9 "Stygian Deluge" Ability { id: "79A3", source: "Cagnazzo" }
2609.7 "--sync--" Ability { id: "798F", source: "Cagnazzo" }
2622.3 "Antediluvian 1" Ability { id: "7990", source: "Cagnazzo" }
2626.3 "Antediluvian 2" Ability { id: "7990", source: "Cagnazzo" }
2627.6 "--sync--" Ability { id: "7991", source: "Cagnazzo" }
2628.6 "Body Slam" Ability { id: ["7992", "7993"], source: "Cagnazzo" }
2630.3 "Antediluvian 3" Ability { id: "7990", source: "Cagnazzo" }
2635.3 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2642.6 "--sync--" Ability { id: "7986", source: "Cagnazzo" }
2643.5 "Voidcleaver" Ability { id: "7987", source: "Cagnazzo" }
2652.5 "Void Miasma 1" Ability { id: "7FB3", source: "Cagnazzo" }
2658.5 "Void Miasma 2" Ability { id: "7FB3", source: "Cagnazzo" }
2658.7 "--sync--" Ability { id: "7988", source: "Cagnazzo" }
2659.7 "Lifescleaver x8" Ability { id: "7989", source: "Cagnazzo" }
2664.5 "Void Miasma 3" Ability { id: "7FB3", source: "Cagnazzo" }
2669.1 "Void Torrent" Ability { id: "798E", source: "Cagnazzo" }
2676.9 "--sync--" Ability { id: "799B", source: "Cagnazzo" }
2686.6 "--sync--" Ability { id: "7FB4", source: "Cagnazzo" } window 30,30 jump 2574.3
2688.5 "Hydraulic Ram" duration 6 #Ability { id: "7FB6", source: "Cagnazzo" }
2695.1 "--sync--" #Ability { id: "7996", source: "Cagnazzo" }
2699.2 "--sync--" #Ability { id: "799B", source: "Cagnazzo" }
2710.3 "Stygian Deluge" #Ability { id: "79A3", source: "Cagnazzo" }
2722.0 "--sync--" #Ability { id: "798F", source: "Cagnazzo" }`);__add("06-ew/dungeon/lapis_manalis.ts",lapis_manalis_default);})();
