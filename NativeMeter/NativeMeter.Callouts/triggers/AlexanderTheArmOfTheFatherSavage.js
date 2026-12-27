(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlexanderTheArmOfTheFatherSavage",zoneId:zone_id_default.AlexanderTheArmOfTheFatherSavage,timelineFile:"a3s.txt",timelineTriggers:[{id:"A3S Wash Away",regex:/Wash Away/,beforeSeconds:5,response:Responses.knockback()},{id:"A3S Splash",regex:/Splash/,beforeSeconds:5,response:Responses.aoe()},{id:"A3S Hand of Stuff",regex:/Hand of Prayer\/Parting/,beforeSeconds:5,condition:data=>data.role==="tank"||data.job==="BLU",suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move Bosses",de:"Bosse bewegen",fr:"Déplacez les boss",ja:"ボス動かして",cn:"移动Boss",ko:"보스 이동 주차",tc:"移動Boss"}}}],triggers:[{id:"A3S Sluice",type:"HeadMarker",netRegex:{id:"001A"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Sluice on YOU",de:"Schleusenöffnung auf DIR",fr:"Éclusage sur Vous",ja:"自分にスルース",cn:"蓝点名",ko:"봇물 대상자",tc:"藍點名"}}},{id:"A3S Digititis Tank",type:"HeadMarker",netRegex:{id:"0025"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Tank Debuff",de:"Tank Debuff",fr:"Debuff vulnérabilité",ja:"タンクデバフ",cn:"坦克 Debuff",ko:"탱커 디버프",tc:"坦克 Debuff"}}},{id:"A3S Digititis Healer",type:"HeadMarker",netRegex:{id:"0022"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Healer Debuff",de:"Heiler Debuff",fr:"Debuff soins",ja:"ヒーラーデバフ",cn:"奶妈 Debuff",ko:"힐러 디버프",tc:"補師 Debuff"}}},{id:"A3S Digititis Damage",type:"HeadMarker",netRegex:{id:"0024"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Damage Debuff",de:"DD Debuff",fr:"Debuff dégats",ja:"DPSデバフ",cn:"DPS Debuff",ko:"딜러 디버프",tc:"DPS Debuff"}}},{id:"A3S Equal Concentration",type:"Ability",netRegex:{source:["Liquid Limb","Living Liquid"],id:"F09",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Burn Higher HP Hand",de:"Fokusiere Hand mit mehr HP",fr:"Focus sur la main aux PV les plus élevés",ja:"HPが高い手を討つ",cn:"转火血多手",ko:"HP 더 많은 손에 집중",tc:"轉火血多手"}}},{id:"A3S Drainage You",type:"Tether",netRegex:{id:"0005",target:"Living Liquid"},condition:(data,matches)=>matches.source===data.me,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drainage on YOU",de:"Entwässerung auf DIR",fr:"Drainage sur VOUS",ja:"自分にドレナージ",cn:"连线点名",ko:"하수로 대상자",tc:"連線點名"}}},{id:"A3S Drainage Tank",type:"Tether",netRegex:{id:"0005",target:"Living Liquid",capture:!1},condition:data=>data.role==="tank",suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get drainage tether",de:"Hole die Entwässerungs-Verbindung",fr:"Prenez un lien de drainage",ja:"線を取る",cn:"接线",ko:"하수로 선 가져오기",tc:"接線"}}},{id:"A3S Ferrofluid Tether",type:"Tether",netRegex:{id:"0026"},run:(data,matches)=>{data.ferroTether??(data.ferroTether={}),data.ferroTether[matches.source]=matches.target,data.ferroTether[matches.target]=matches.source}},{id:"A3S Ferrofluid Signs",type:"HeadMarker",netRegex:{id:["0030","0031"]},run:(data,matches)=>{data.ferroMarker??(data.ferroMarker={}),data.ferroMarker[matches.target]=matches.id}},{id:"A3S Ferrofluid",type:"StartsUsing",netRegex:{source:"Living Liquid",id:"F01"},alertText:(data,matches,output)=>{data.ferroTether??(data.ferroTether={}),data.ferroMarker??(data.ferroMarker={});let partner=data.ferroTether[data.me],marker1=data.ferroMarker[data.me],marker2=data.ferroMarker[partner??""];return partner===void 0||marker1===void 0||marker2===void 0?`${matches.ability} (???)`:marker1===marker2?output.repel({player:data.party.member(partner)}):output.attract({player:data.party.member(partner)})},outputStrings:{repel:{en:"Repel: close to ${player}",de:"Abstoß: nahe bei ${player}",fr:"Répulsion : Rapprochez-vous de ${player}",ja:"同じ極: ${player}に近づく",cn:"同极：靠近${player}",ko:"반발: ${player}와 가까이 붙기",tc:"同極：靠近 ${player}"},attract:{en:"Attract: away from ${player}",de:"Anziehung: weg von ${player}",fr:"Attraction : Éloignez-vous de ${player}",ja:"異なる極: ${player}から離れる",cn:"异极：远离${player}",ko:"자력: ${player}와 떨어지기",tc:"異極：遠離 ${player}"}}},{id:"A3S Cascade",type:"StartsUsing",netRegex:{source:"Living Liquid",id:"EFE",capture:!1},response:Responses.aoe()},{id:"A3S Throttle",type:"Ability",netRegex:{source:"Liquid Rage",id:"F1A"},condition:data=>data.CanCleanse(),alertText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Throttle on ${player}",de:"Vollgas auf ${player}",fr:"Geôle liquide sur ${player}",ja:"${player}に窒息",cn:"窒息点${player}",ko:'"${player}" 액체 감옥',tc:"窒息點 ${player}"}}},{id:"A3S Fluid Claw",type:"HeadMarker",netRegex:{id:"0010"},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.clawOnYou()},infoText:(data,matches,output)=>{if(data.me!==matches.target)return output.clawOn({player:data.party.member(matches.target)})},outputStrings:{clawOn:{en:"Claw on ${player}",de:"Klaue auf ${player}",fr:"Griffe sur ${player}",ja:"${player}にフルイドクロー",cn:"抓奶手点${player}",ko:'"${player}" 액체 발톱',tc:"抓補手點 ${player}"},clawOnYou:{en:"Claw on YOU",de:"Klaue auf DIR",fr:"Griffe sur VOUS",ja:"自分にフルイドクロー",cn:"抓奶手点名",ko:"액체 발톱 대상자",tc:"抓補手點名"}}},{id:"A3S Embolus",type:"Ability",netRegex:{source:"Living Liquid",id:"F1B",capture:!1},condition:data=>data.role==="tank"||data.job==="BLU",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Embolus: Move Boss",de:"Pfropfen: Boss bewegen",fr:"Caillot : Déplacez le boss",ja:"エンボラス: ボスを引いて離れる",cn:"水球出现：拉走BOSS",ko:"물구슬: 보스 주차 옮기기",tc:"水球出現：拉走BOSS"}}}],timelineReplace:[{locale:"de",replaceSync:{"Condensate Demineralizer \\.9":"Kondensatoranlage 9","Hydrate Core":"Hydratkern","Liquid Limb":"belebt(?:e|er|es|en) Hand","Liquid Rage":"levitiert(?:e|er|es|en) Rage","Living Liquid":"belebt(?:e|er|es|en) Wasser"},replaceText:{Cascade:"Kaskade",Digititis:"Digititis",Drainage:"Entwässerung",Embolus:"Pfropfen","Equal Concentration":"Isotonie",Ferrofluid:"Ferrofluid","Fluid Claw":"Amorphe Klaue","Fluid Strike":"Flüssiger Schlag","Fluid Swing":"Flüssiger Schwung","Gear Lubricant":"Getriebeschmiermittel","Hand Of Pain":"Qualhand","Hand Of Prayer/Parting":"Betende/Scheidende Hand",Hydromorph:"Hydromorphose",Magnetism:"Magnetismus","Piston Lubricant":"Kolbenschmiermittel","Protean Wave":"Proteische Welle",Repel:"Repulsion",Sluice:"Schleusenöffnung",Splash:"Schwall",Throttle:"Erstickung","Wash Away":"Wegspülen"}},{locale:"fr",replaceSync:{"Condensate Demineralizer \\.9":"grand condensateur GC-9","Hydrate Core":"Noyau d'hydrate","Liquid Limb":"Membre liquide","Liquid Rage":"Furie liquide","Living Liquid":"Liquide vivant"},replaceText:{Cascade:"Cascade",Digititis:"Phalangette",Drainage:"Drainage",Embolus:"Caillot","Equal Concentration":"Nivellement aqueux",Ferrofluid:"Ferrofluide","Fluid Claw":"Griffe fluide","Fluid Strike":"Frappe fluide","Fluid Swing":"Coup fluide","Gear Lubricant":"Lubrifiant d'engrenage","Hand Of Pain":"Main de douleur","Hand Of Prayer/Parting":"Main de prière/séparation",Hydromorph:"Hydromorphe","Magnetism/Repel":"Magnétisme/Répulsion","Piston Lubricant":"Lubrifiant de piston","Protean Wave":"Vague inconstante",Sluice:"Éclusage",Splash:"Éclaboussement",Throttle:"Geôle liquide","Wash Away":"Lessivage"}},{locale:"ja",replaceSync:{"Condensate Demineralizer \\.9":"第9大型復水器","Hydrate Core":"ハイドレードコア","Liquid Limb":"リキッドハンド","Liquid Rage":"リキッドレイジ","Living Liquid":"リビングリキッド"},replaceText:{Cascade:"カスケード",Digititis:"ゆびさき",Drainage:"ドレナージ",Embolus:"エンボラス","Equal Concentration":"水量均等化",Ferrofluid:"マグネット","Fluid Claw":"フルイドクロー","Fluid Strike":"フルイドストライク","Fluid Swing":"フルイドスイング","Gear Lubricant":"ギアオイル","Hand Of Pain":"ハンド・オブ・ペイン","Hand Of Prayer":"ハンド・オブ・プレイヤー",Hydromorph:"ハイドロモーフ",Magnetism:"磁力","Piston Lubricant":"ピストンオイル","Protean Wave":"プロティアンウェイブ",Repel:"反発",Sluice:"スルース",Splash:"スプラッシュ",Throttle:"窒息","Wash Away":"ウォッシュアウェイ"}},{locale:"cn",replaceSync:{"Condensate Demineralizer \\.9":"第9大型冷凝器","Hydrate Core":"水合核心","Liquid Limb":"活水之手","Liquid Rage":"活水之怒","Living Liquid":"有生命活水"},replaceText:{Cascade:"倾泻",Digititis:"指尖",Drainage:"排水",Embolus:"栓塞","Equal Concentration":"水量均等化",Ferrofluid:"磁石","Fluid Claw":"流体之爪","Fluid Strike":"流体强袭","Fluid Swing":"流体摆动","Gear Lubricant":"齿轮润滑剂","Hand Of Pain":"苦痛之手","Hand Of Prayer":"祈祷之手",Hydromorph:"水态转换",Magnetism:"磁力","Piston Lubricant":"活塞润滑剂","Protean Wave":"万变水波",Repel:"相斥",Sluice:"冲洗",Splash:"溅开",Throttle:"窒息","Wash Away":"冲净"}},{locale:"tc",replaceSync:{"Condensate Demineralizer \\.9":"第9大型冷凝器","Hydrate Core":"水合核心","Liquid Limb":"活水之手","Liquid Rage":"活水之怒","Living Liquid":"有生命活水"},replaceText:{Cascade:"傾瀉",Digititis:"指尖",Drainage:"排水",Embolus:"填充水壓","Equal Concentration":"水量均等化",Ferrofluid:"磁石","Fluid Claw":"流體之爪","Fluid Strike":"流體強襲","Fluid Swing":"流體擺動","Gear Lubricant":"齒輪潤滑劑","Hand Of Pain":"苦痛之手","Hand Of Prayer":"祈禱之手",Hydromorph:"水態轉換",Magnetism:"磁力","Piston Lubricant":"活塞潤滑劑","Protean Wave":"萬變水波",Repel:"相斥",Sluice:"沖洗",Splash:"濺開",Throttle:"液體監獄","Wash Away":"沖淨"}},{locale:"ko",replaceSync:{"Condensate Demineralizer \\.9":"제9대형복수기","Hydrate Core":"액화 핵","Liquid Limb":"액체 손","Liquid Rage":"분노한 액체","Living Liquid":"살아있는 액체"},replaceText:{Cascade:"폭포수",Digititis:"지목",Drainage:"하수로",Embolus:"응고체","Equal Concentration":"수량 균등화",Ferrofluid:"자석","Fluid Claw":"액체 발톱","Fluid Strike":"유체 강타","Fluid Swing":"유체 타격","Gear Lubricant":"기어 윤활유","Hand Of Pain":"고통의 손길","Hand Of Prayer/Parting":"기도/작별의 손길",Hydromorph:"액상 변이",Magnetism:"자력","Piston Lubricant":"피스톤 윤활유","Protean Wave":"변화의 물결",Repel:"반발",Sluice:"봇물",Splash:"물장구",Throttle:"질식","Wash Away":"싹쓸이"}}]},a3s_default=triggerSet;__add("03-hw/raid/a3s.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
7.0 "Fluid Swing" Ability { id: "EF3", source: "Living Liquid" }
17.2 "Protean Wave" Ability { id: "EF5", source: "Living Liquid" }
18.8 "Protean Wave" Ability { id: "EF6", source: "Living Liquid" }
21.9 "Fluid Swing" Ability { id: "EF3", source: "Living Liquid" }
25.0 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
32.3 "Fluid Swing" Ability { id: "EF3", source: "Living Liquid" }
44.4 "Sluice" Ability { id: "EFA", source: "Living Liquid" }
49.6 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
54.9 "Fluid Swing" Ability { id: "EF3", source: "Living Liquid" }
56.8 "--untargetable--"
58.9 "--sync--" Ability { id: "F28", source: "Hydrate Core" }
60.0 "--sync--" Ability { id: "F22", source: "Living Liquid" }
60.4 "Hydromorph" Ability { id: "F29", source: "Hydrate Core" }
62.4 "--sync--" Ability { id: "1040", source: "Hydrate Core" }
63.9 "--targetable--"
70.0 "Fluid Strike" Ability { id: "F05", source: "Living Liquid" }
77.1 "Wash Away" Ability { id: "F07", source: "Living Liquid" }
85.2 "Digititis" Ability { id: "F08", source: "Living Liquid" }
90.4 "Fluid Strike" Ability { id: "F05", source: "Living Liquid" }
100.5 "Fluid Strike" Ability { id: "F05", source: "Living Liquid" }
107.6 "Wash Away" Ability { id: "F07", source: "Living Liquid" }
109.6 "--split--"
115.8 "Fluid Strike" Ability { id: "F06", source: "Living Liquid" }
125.0 "Hand Of Prayer/Parting" Ability { id: "F0[BC]", source: ["Living Liquid", "Liquid Limb"] }
136.9 "Digititis" Ability { id: "F08", source: "Living Liquid" }
137.1 "Equal Concentration" Ability { id: "F09", source: "Liquid Limb" }
137.1 "--dps burn--" duration 27.4
141.1 "Fluid Strike x2" Ability { id: "F06", source: "Living Liquid" }
149.2 "Fluid Strike x2" Ability { id: "F06", source: "Living Liquid" }
157.4 "Fluid Strike x2" Ability { id: "F06", source: "Living Liquid" }
164.5 "Hand Of Pain" Ability { id: "F0A", source: "Living Liquid" }
174.7 "Hand Of Prayer/Parting" Ability { id: "F0[BC]", source: ["Living Liquid", "Liquid Limb"] }
178.8 "Fluid Strike x2" Ability { id: "F06", source: "Living Liquid" }
183.8 "--sync--" Ability { id: "F28", source: "Hydrate Core" }
184.9 "--sync--" Ability { id: "F24", source: "Living Liquid" }
185.3 "Hydromorph" Ability { id: "F29", source: "Hydrate Core" }
187.3 "--sync--" Ability { id: "1040", source: "Hydrate Core" }
192.0 "Piston Lubricant x2"
201.1 "Gear Lubricant x3"
208.4 "Drainage x2" #Ability { id: "F10", source: "Living Liquid" }
214.8 "Gear Lubricant x2"
214.8 "Piston Lubricant x1"
227.2 "Ferrofluid" Ability { id: "F12", source: "Living Liquid" }
227.7 "Magnetism/Repel" Ability { id: "F1[35]", source: "Living Liquid" }
230.3 "Gear Lubricant x4"
237.5 "Drainage x2" #Ability { id: "F10", source: "Living Liquid" }
243.6 "Gear Lubricant x3"
252.0 "Ferrofluid" Ability { id: "F12", source: "Living Liquid" }
252.5 "Magnetism/Repel" Ability { id: "F1[35]", source: "Living Liquid" }
254.8 "Piston Lubricant x4"
279.4 "--sync--" Ability { id: "F28", source: "Hydrate Core" }
280.5 "--sync--" Ability { id: "F26", source: "Living Liquid" }
280.9 "Hydromorph" Ability { id: "F29", source: "Hydrate Core" }
282.9 "--sync--" Ability { id: "1040", source: "Hydrate Core" }
284.5 "--targetable--"
284.5 "--sync--" Ability { id: "EFD", source: "Living Liquid" }
294.6 "Cascade 1" Ability { id: "EFE", source: "Living Liquid" } window 300,10
304.8 "Ferrofluid" Ability { id: "F01", source: "Living Liquid" }
306.0 "Magnetism/Repel" Ability { id: "F1[35]", source: "Living Liquid" }
310.0 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
315.3 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
325.4 "Sluice" Ability { id: "EFA", source: "Living Liquid" }
328.6 "Protean Wave" Ability { id: "EF5", source: "Living Liquid" }
330.3 "Protean Wave" Ability { id: "EF6", source: "Living Liquid" }
334.4 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
340.5 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
345.8 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
355.9 "Sluice" Ability { id: "EFA", source: "Living Liquid" }
361.0 "Digititis" Ability { id: "F00", source: "Living Liquid" }
364.2 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
370.3 "Cascade 2" Ability { id: "EFE", source: "Living Liquid" } window 40,40
380.1 "Throttle" #Ability { id: "F02", source: "Living Liquid" }
384.0 "Fluid Claw" Ability { id: "F0D", source: "Liquid Limb" }
385.0 "--targetable--"
385.3 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
390.6 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
398.7 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
402.8 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
418.1 "Digititis" Ability { id: "F00", source: "Living Liquid" }
422.3 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
426.4 "Splash x6" #Ability { id: "EF4", source: "Living Liquid" } duration 5.5
435.0 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
441.1 "Cascade 3" Ability { id: "EFE", source: "Living Liquid" } window 40,40
450.3 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
453.5 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
455.5 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
455.6 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
459.4 "Drainage" Ability { id: "F18", source: "Liquid Rage" }
461.6 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
463.3 "Ferrofluid" Ability { id: "F01", source: "Living Liquid" }
464.5 "Magnetism/Repel" Ability { id: "F1[35]", source: "Living Liquid" }
471.5 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
476.6 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
478.7 "Embolus" Ability { id: "F1B", source: "Liquid Rage" }
478.8 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
488.7 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
496.9 "Embolus" Ability { id: "F1B", source: "Liquid Rage" }
496.9 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
500.8 "Sluice" Ability { id: "EFA", source: "Living Liquid" }
500.8 "Drainage" Ability { id: "F18", source: "Liquid Rage" }
503.2 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
508.9 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
516.1 "Cascade 4" Ability { id: "EFE", source: "Living Liquid" } window 40,40
526.3 "Ferrofluid" Ability { id: "F01", source: "Living Liquid" }
527.5 "Magnetism/Repel" Ability { id: "F1[35]", source: "Living Liquid" }
531.5 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
537.0 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
547.1 "Sluice" Ability { id: "EFA", source: "Living Liquid" }
550.4 "Protean Wave" Ability { id: "EF5", source: "Living Liquid" }
552.1 "Protean Wave" Ability { id: "EF6", source: "Living Liquid" }
556.2 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
562.3 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
567.6 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
577.7 "Sluice" Ability { id: "EFA", source: "Living Liquid" }
582.8 "Digititis" Ability { id: "F00", source: "Living Liquid" }
586.0 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
592.1 "Cascade 5" Ability { id: "EFE", source: "Living Liquid" } window 40,40
602.0 "Throttle" #Ability { id: "F02", source: "Living Liquid" }
605.9 "Fluid Claw" Ability { id: "F0D", source: "Liquid Limb" }
606.9 "--targetable--"
607.1 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
612.4 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
620.5 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
624.6 "Splash x3" #Ability { id: "EF4", source: "Living Liquid" } duration 2.2
639.9 "Digititis" Ability { id: "F00", source: "Living Liquid" }
644.0 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
648.1 "Splash x6" #Ability { id: "EF4", source: "Living Liquid" } duration 5.5
656.7 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
662.8 "Cascade 6" Ability { id: "EFE", source: "Living Liquid" } window 40,40
672.0 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
675.2 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
677.2 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
677.4 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
681.2 "Drainage" Ability { id: "F18", source: "Liquid Rage" }
683.4 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
685.2 "Ferrofluid" Ability { id: "F01", source: "Living Liquid" }
686.4 "Magnetism/Repel" Ability { id: "F1[35]", source: "Living Liquid" }
693.4 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
698.6 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
700.6 "Embolus" Ability { id: "F1B", source: "Liquid Rage" }
700.7 "Throttle" #Ability { id: "F1A", source: "Liquid Rage" }
710.5 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
718.7 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
718.7 "Embolus" Ability { id: "F1B", source: "Liquid Rage" }
722.6 "Sluice" Ability { id: "EFA", source: "Living Liquid" }
722.6 "Drainage" Ability { id: "F18", source: "Liquid Rage" }
725.3 "Protean Wave" Ability { id: "F19", source: "Liquid Rage" }
730.7 "Fluid Swing" Ability { id: "EFC", source: "Living Liquid" }
737.8 "Cascade 7" Ability { id: "EFE", source: "Living Liquid" } window 40,40
748.0 "Ferrofluid" Ability { id: "F01", source: "Living Liquid" }
749.2 "Magnetism/Repel" Ability { id: "F1[35]", source: "Living Liquid" }
751.2 "--sync--" StartsUsing { id: "EFF", source: "Living Liquid" } window 1000,1000
761.2 "Cascade Enrage" Ability { id: "EFF", source: "Living Liquid" }`);__add("03-hw/raid/a3s.ts",a3s_default);})();
