(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"ContainmentBayZ1T9Extreme",zoneId:zone_id_default.ContainmentBayZ1T9Extreme,timelineFile:"zurvan-ex.txt",initData:()=>({isPhaseOne:!0}),timelineTriggers:[{id:"ZurvanEX Metal Cutter",regex:/Metal Cutter/,beforeSeconds:4,suppressSeconds:data=>data.isPhaseOne===!0?10:16,response:Responses.tankCleave()}],triggers:[{id:"ZurvanEX Phase Tracker",type:"Ability",netRegex:{id:"1C50",source:"Zurvan",capture:!1},run:data=>data.isPhaseOne=!1},{id:"ZurvanEX Wave Cannon Avoid",type:"HeadMarker",netRegex:{id:"000E"},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.waveCannonTarget()},alertText:(data,matches,output)=>{if(data.me!==matches.target)return output.avoidWaveCannon({target:data.party.member(matches.target)})},outputStrings:{waveCannonTarget:{en:"Wave Cannon on YOU",de:"Wellenkanone auf DIR",fr:"Canon plasma sur VOUS",ja:"波動砲対象",cn:"波动炮点名",ko:"파동포 대상자",tc:"波動砲點名"},avoidWaveCannon:{en:"Away from ${target} -- Wave Cannon",de:"Weg von ${target} -- Wellenkanone",fr:"Éloignez-vous de ${target} -- Canon plasma",ja:"${target} から離れる -- 波動砲",cn:"远离 ${target} -- 波动炮",ko:"${target} 피하기 -- 파동포",tc:"遠離 ${target} -- 波動砲"}}},{id:"ZurvanEX Wave Cannon Stack",type:"StartsUsing",netRegex:{id:"1C72",source:"Zurvan",capture:!1},alertText:(data,_matches,output)=>{if(data?.waveTarget!==data.me)return data.waveTarget===void 0?output.unknownStackTarget():output.stackOn({player:data.party.member(data.waveTarget)})},outputStrings:{unknownStackTarget:outputs_default.stackMarker,stackOn:outputs_default.stackOnPlayer}},{id:"ZurvanEX Wave Cannon Stack Cleanup",type:"Ability",netRegex:{id:"1C72",source:"Zurvan",capture:!1},run:data=>delete data.waveTarget},{id:"ZurvanEX Demon Claw",type:"StartsUsing",netRegex:{id:"1C71",source:"Zurvan"},preRun:(data,matches)=>data.waveTarget??(data.waveTarget=matches.target),alertText:(data,matches,output)=>{if(matches.target===data.me)return output.demonClawYou()},outputStrings:{demonClawYou:{en:"Knockback from boss on YOU",de:"Rückstoß vom Boss auf DIR",fr:"Poussée depuis le boss sur VOUS",ja:"デモンクロー ノックバック対象",cn:"BOSS击退点名",ko:"넉백공격 대상자",tc:"BOSS擊退點名"}}},{id:"ZurvanEX Flaming Halberd",type:"HeadMarker",netRegex:{id:"002C"},condition:conditions_default.targetIsYou(),suppressSeconds:1,response:Responses.spread()},{id:"ZurvanEX Demonic Dive",type:"HeadMarker",netRegex:{id:"003E"},delaySeconds:1,alertText:(data,matches,output)=>{if(data?.flameTarget!==data.me)return matches.target===data.me?output.stackYou():output.stackOn({player:data.party.member(matches.target)})},outputStrings:{stackYou:outputs_default.stackOnYou,stackOn:outputs_default.stackOnPlayer}},{id:"ZurvanEX Cool Flame Call",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),preRun:(data,matches)=>data.flameTarget??(data.flameTarget=matches.target),alertText:(_data,_matches,output)=>output.demonicSpread(),outputStrings:{demonicSpread:{en:"Spread -- Don't stack!",de:"Verteilen -- Nicht aufeinander!",fr:"Écartez-vous - Ne vous packez pas !",ja:"散開 -- 重ならないで！",cn:"分散 -- 别去分摊！",ko:"산개 -- 쉐어맞으면 안됨!",tc:"分散 -- 別去分攤！"}}},{id:"ZurvanEX Cool Flame Cleanup",type:"Ability",netRegex:{id:"1C56",source:"Zurvan",capture:!1},run:data=>delete data.flameTarget},{id:"ZurvanEX Biting Halberd",type:"StartsUsing",netRegex:{id:"1C59",source:"Zurvan",capture:!1},response:Responses.getBehind()},{id:"ZurvanEX Tail End",type:"StartsUsing",netRegex:{id:"1C5A",source:"Zurvan",capture:!1},response:Responses.getOut()},{id:"ZurvanEX Ciclicle",type:"StartsUsing",netRegex:{id:"1C5B",source:"Zurvan",capture:!1},response:Responses.getIn()},{id:"ZurvanEX Ice And Fire",type:"Ability",netRegex:{id:"1C58",source:"Zurvan",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stay outside hitbox",de:"Auserhalb der Hitbox stehen",fr:"Restez à l'extérieur de la hitbox",ja:"範囲攻撃を避ける",cn:"站在目标圈外",ko:"히트박스 밖으로",tc:"站在目標圈外"}}},{id:"ZurvanEX Meracydian Fear",type:"StartsUsing",netRegex:{id:"1E36",source:"Execrated Wile"},response:Responses.lookAwayFromSource()},{id:"ZurvanEX Tyrfing",type:"StartsUsing",netRegex:{id:"1C6D",source:"Zurvan"},response:Responses.tankCleave()},{id:"ZurvanEX Southern Cross Stack",type:"StartsUsing",netRegex:{id:"1C5C",source:"Zurvan",capture:!1},suppressSeconds:1,alarmText:(_data,_matches,output)=>output.baitSouthernCross(),outputStrings:{baitSouthernCross:{en:"Bait Ice Puddles",de:"Eisflächen ködern",fr:"Bait les puddles de glace",ja:"氷範囲を捨てる",cn:"诱导冰圈",ko:"얼음장판 유도",tc:"誘導冰圈"}}},{id:"ZurvanEX Southern Cross Move",type:"StartsUsing",netRegex:{id:"1C5D",source:"Zurvan",capture:!1},suppressSeconds:5,response:Responses.moveAway()},{id:"ZurvanEX Infinite Tethers",type:"Tether",netRegex:{id:["0005","0008"]},condition:(data,matches)=>[matches.source,matches.target].includes(data.me),preRun:(data,matches)=>{let buddy=data.me===matches.source?matches.target:matches.source;data.tetherBuddy??(data.tetherBuddy=buddy)},alertText:(data,_matches,output)=>output.tetherBuddy({buddy:data.party.member(data.tetherBuddy)}),outputStrings:{tetherBuddy:{en:"Tethered with ${buddy}",de:"Mit ${buddy} verbunden",fr:"Lié avec ${buddy}",ja:"${buddy} とペア",cn:"与 ${buddy} 连线",ko:"선 연결 ${buddy}",tc:"與 ${buddy} 連線"}}},{id:"ZurvanEX Infinite Debuffs",type:"GainsEffect",netRegex:{effectId:["477","478"]},condition:conditions_default.targetIsYou(),preRun:(data,matches)=>{let element=matches.effectId==="477"?"fire":"ice";data.infiniteElement??(data.infiniteElement=element)},delaySeconds:2,infoText:(data,_matches,output)=>{let element=output.unknown();return data.infiniteElement==="fire"&&(element=output.fire()),data.infiniteElement==="ice"&&(element=output.ice()),output.infiniteDebuff({element})},outputStrings:{infiniteDebuff:{en:"${element} on you",de:"${element} auf dir",fr:"${element} sur vous",ja:"${element} 付与",cn:"${element} 点名",ko:"${element}",tc:"${element} 點名"},fire:{en:"Fire",de:"Feuer",fr:"Feu",ja:"炎",cn:"火",ko:"불",tc:"火"},ice:{en:"Ice",de:"Eis",fr:"Glace",ja:"氷",cn:"冰",ko:"얼음",tc:"冰"},unknown:outputs_default.unknown}},{id:"ZurvanEX Broken Seal",type:"StartsUsing",netRegex:{id:"1DC7",source:"Zurvan",capture:!1},alertText:(data,_matches,output)=>{let element=output.unknown();data.infiniteElement==="fire"&&(element=output.fire()),data.infiniteElement==="ice"&&(element=output.ice());let buddy=data.tetherBuddy;return output.sealTowers({element,buddy:data.party.member(buddy)})},outputStrings:{sealTowers:{en:"${element} towers with ${buddy}",de:"${element} Türme mit ${buddy}",fr:"Tour de ${element} avec ${buddy}",ja:"${buddy} と ${element} の塔に入る",cn:"与${buddy}踩${element}塔",ko:"${element} 기둥 +${buddy}",tc:"與 ${buddy} 踩 ${element} 塔"},fire:{en:"Fire",de:"Feuer",fr:"Feu",ja:"炎",cn:"火",ko:"불",tc:"火"},ice:{en:"Ice",de:"Eis",fr:"Glace",ja:"氷",cn:"冰",ko:"얼음",tc:"冰"},unknown:outputs_default.unknown}},{id:"ZurvanEX Seal Cleanup",type:"Ability",netRegex:{id:"1DC7",source:"Zurvan",capture:!1},run:data=>{delete data.tetherBuddy,delete data.infiniteElement}}],timelineReplace:[{locale:"de",replaceSync:{"Execrated Wile":"verflucht(?:e|er|es|en) List",Zurvan:"Zurvan"},replaceText:{"\\(circles\\)":"(Kreise)","\\(explosion\\)":"(Explosion)","\\(puddle\\)":"(Fläche)","\\(snapshot\\)":"(Speichern)","\\(avoid\\)":"(Vermeiden)","\\(stack\\)":"(Sammeln)","Ahura Mazda":"Ahura Mazda","Biting Halberd":"Beißende Hellebarde","Broken Seal":"Endloses Siegel",Ciclicle:"Cyclotit","Cool Flame":"Kühle Flamme","Demonic Dive":"Dämonenschwung","Fire III":"Feuga","Flaming Halberd":"Flammenhellebarde","Flare Star":"Flare-Stern","Ice and Fire":"Eis und Feuer","Infinite Fire":"Endloses Feuer","Infinite Ice":"Endloses Eis","Metal Cutter":"Metallschneider",Sarva:"Sarva",Soar:"Auffliegen","Southern Cross":"Kreuz des Südens","Tail End":"Schweifspitze","The Demon's Claw":"Klaue des Dämonen","Twin Spirit":"Zwiegeist",Tyrfing:"Tyrfing","Wave Cannon":"Wellenkanone","the Purge":"Läuterung"}},{locale:"fr",replaceSync:{"Execrated Wile":"ruse honnie",Zurvan:"Zurvan"},replaceText:{"\\(circles\\)":"(Cerles)","\\(explosion\\)":"(Explosion)","\\(puddle\\)":"(Puddle)","\\(snapshot\\)":"(Copie)","\\(avoid\\)":"(Évitez)","\\(stack\\)":"(Package)","Ahura Mazda":"Ahura Mazda","Biting Halberd":"Hallebarde mordante","Broken Seal":"Marque brisée",Ciclicle:"Cyclictite","Cool Flame":"Flamme froide","Demonic Dive":"Plongeon du démon","Fire III":"Méga Feu","Flaming Halberd":"Hallebarde de flammes","Flare Star":"Astre flamboyant","Ice and Fire":"Glace et feu","Infinite Fire":"Feu infini","Infinite Ice":"Glace infinie","Metal Cutter":"Métaillade",Sarva:"Sarva",Soar:"Ascension","Southern Cross":"Croix du sud","Tail End":"Pointe de queue","The Demon's Claw":"Griffe du démon","Twin Spirit":"Double spirituel",Tyrfing:"Tyrfing","Wave Cannon":"Canon plasma","the Purge":"Purge"}},{locale:"ja",replaceSync:{"Execrated Wile":"テンパード・ワイル",Zurvan:"ズルワーン"},replaceText:{"Ahura Mazda":"アフラ・マズダー","Biting Halberd":"バイティングハルバード","Broken Seal":"氷炎の紋",Ciclicle:"シクリクル","Cool Flame":"クールフレイム","Demonic Dive":"デモンダイブ","Fire III":"ファイガ","Flaming Halberd":"フレイムハルバード","Flare Star":"フレアスター","Ice and Fire":"アイス・アンド・ファイア","Infinite Fire":"炎の刻印","Infinite Ice":"氷の刻印","Metal Cutter":"メタルカッター",Sarva:"変異",Soar:"飛翔","Southern Cross":"サザンクロス","Tail End":"テイルエンド","The Demon's Claw":"デモンクロー","Twin Spirit":"ツインスピリット",Tyrfing:"ティルフィング","Wave Cannon":"波動砲","the Purge":"パージ"}},{locale:"cn",replaceSync:{"Execrated Wile":"狡诈信徒",Zurvan:"祖尔宛"},replaceText:{"\\(circles\\)":"(圆)","\\(explosion\\)":"(爆炸)","\\(puddle\\)":"(圈)","\\(snapshot\\)":"(快照)","\\(avoid\\)":"(躲避)","\\(stack\\)":"(集合)","Ahura Mazda":"阿胡拉·马兹达","Biting Halberd":"刺骨冰戟","Broken Seal":"冰炎之纹",Ciclicle:"旋冰射线","Cool Flame":"冷炎","Demonic Dive":"鬼神冲","Fire III":"爆炎","Flaming Halberd":"焚身炎戟","Flare Star":"耀星","Ice and Fire":"冰与火","Infinite Fire":"炎之刻印","Infinite Ice":"冰之刻印","Metal Cutter":"金属利刃",Sarva:"变异",Soar:"飞翔","Southern Cross":"南十字星","Tail End":"煞尾","The Demon's Claw":"鬼神之爪","Twin Spirit":"多重灵身",Tyrfing:"提尔锋","Wave Cannon":"波动炮","the Purge":"肃清"}},{locale:"tc",replaceSync:{"Execrated Wile":"狡詐信徒",Zurvan:"祖爾宛"},replaceText:{"\\(circles\\)":"(圓)","\\(explosion\\)":"(爆炸)","\\(puddle\\)":"(圈)","\\(snapshot\\)":"(快照)","\\(avoid\\)":"(躲避)","\\(stack\\)":"(集合)","Ahura Mazda":"阿胡拉·馬茲達","Biting Halberd":"刺骨冰戟","Broken Seal":"冰炎之紋",Ciclicle:"旋冰射線","Cool Flame":"冷炎","Demonic Dive":"鬼神衝","Fire III":"大火焰","Flaming Halberd":"焚身炎戟","Flare Star":"耀星","Ice and Fire":"冰與火","Infinite Fire":"炎之刻印","Infinite Ice":"冰之刻印","Metal Cutter":"金屬利刃",Sarva:"變異",Soar:"飛翔","Southern Cross":"南十字星","Tail End":"煞尾","The Demon's Claw":"鬼神之爪","Twin Spirit":"多重靈身",Tyrfing:"提爾鋒","Wave Cannon":"波動砲","the Purge":"肅清"}},{locale:"ko",replaceSync:{"Execrated Wile":"책략의 신도",Zurvan:"주르반"},replaceText:{"\\(circles\\)":"(원)","\\(explosion\\)":"(폭발)","\\(puddle\\)":"(장판)","\\(snapshot\\)":"(유도)","\\(avoid\\)":"(피하기)","\\(stack\\)":"(쉐어)","Ahura Mazda":"아후라 마즈다","Biting Halberd":"매서운 얼음창","Broken Seal":"얼음불 문장",Ciclicle:"얼음 선풍","Cool Flame":"서늘한 불덩이","Demonic Dive":"귀신강하","Fire III":"파이가","Flaming Halberd":"화염창","Flare Star":"타오르는 별","Ice and Fire":"얼음과 불","Infinite Fire":"불의 각인","Infinite Ice":"얼음의 각인","Metal Cutter":"금속 절단",Sarva:"변이",Soar:"비상","Southern Cross":"남십자성","Tail End":"꼬리 쓸기","The Demon's Claw":"귀신의 발톱","Twin Spirit":"쌍둥이 영혼",Tyrfing:"티르핑","Wave Cannon":"파동포","the Purge":"숙청"}}]},zurvan_ex_default=triggerSet;__add("03-hw/trial/zurvan-ex.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
6.4 "Metal Cutter" Ability { id: "1E3F", source: "Zurvan" } window 6.5,2.5
10.5 "Metal Cutter" Ability { id: "1E3F", source: "Zurvan" }
16.6 "Flare Star (circles)" Ability { id: "1C4E", source: "Zurvan" }
17.3 "Flare Star (explosion)" Ability { id: "1C4F", source: "Zurvan" }
21.9 "Metal Cutter" Ability { id: "1E3F", source: "Zurvan" }
28.0 "Metal Cutter" Ability { id: "1E3F", source: "Zurvan" }
35.0 "Flare Star (circles)" Ability { id: "1C4E", source: "Zurvan" }
35.7 "Flare Star (explosion)" Ability { id: "1C4F", source: "Zurvan" }
40.6 "the Purge" Ability { id: "1C50", source: "Zurvan" } window 40.6,10
49.6 "--untargetable--"
58.6 "--targetable--"
61.7 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" } window 61.7,2.5 # Different from preliminary phase, so this is safe.
66.8 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
73.9 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
80.0 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
85.1 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
90.2 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
95.3 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
102.4 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
108.5 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" } jump 80
113.6 "Metal Cutter"
118.7 "Metal Cutter"
123.8 "Metal Cutter"
130.9 "Wave Cannon (avoid)"
137.0 "Metal Cutter"
142.1 "Metal Cutter"
200.0 "Sarva" Ability { id: "1C51", source: "Zurvan" } window 200,10
206.1 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
211.2 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
221.3 "Soar" Ability { id: "1E09", source: "Zurvan" } window 30,30
221.4 "--untargetable--"
230.4 "Flaming Halberd" Ability { id: "1C54", source: "Zurvan" }
235.5 "Demonic Dive" Ability { id: "1C55", source: "Zurvan" }
236.4 "Cool Flame" Ability { id: "1C56", source: "Zurvan" }
238.5 "--targetable--"
241.6 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
246.7 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
254.8 "The Demon's Claw" Ability { id: "1C71", source: "Zurvan" }
261.9 "Wave Cannon (stack)" Ability { id: "1C72", source: "Zurvan" }
268.0 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
273.1 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
283.1 "Soar" Ability { id: "1E09", source: "Zurvan" } window 30,30
283.2 "--untargetable--"
292.2 "Flaming Halberd" Ability { id: "1C54", source: "Zurvan" }
297.3 "Demonic Dive" Ability { id: "1C55", source: "Zurvan" }
298.2 "Cool Flame" Ability { id: "1C56", source: "Zurvan" }
300.3 "--targetable--"
303.4 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
311.5 "The Demon's Claw" Ability { id: "1C71", source: "Zurvan" }
318.6 "Wave Cannon (stack)" Ability { id: "1C72", source: "Zurvan" }
324.7 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
329.8 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
339.8 "Soar" Ability { id: "1E09", source: "Zurvan" } window 30,30 jump 221.3
339.8 "Twin Spirit"
339.9 "--untargetable--"
348.9 "Flaming Halberd"
348.9 "Twin Spirit"
354.0 "Demonic Dive"
355.0 "Cool Flame"
357.1 "--targetable--"
400.0 "Sarva" Ability { id: "1C57", source: "Zurvan" } window 150,50
403.1 "Ice and Fire" Ability { id: "1C58", source: "Zurvan" } window 403.1,10
407.2 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
411.2 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
415.2 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
423.2 "Biting Halberd" Ability { id: "1C59", source: "Zurvan" }
429.3 "Southern Cross (snapshot)" Ability { id: "1C5C", source: "Zurvan" } window 430,10
432.9 "Southern Cross (puddle)" Ability { id: "1C5D", source: "Zurvan" }
434.6 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
444.7 "Biting Halberd/Ciclicle/Tail End" Ability { id: ["1C59", "1C5A", "1C5B"], source: "Zurvan" }
448.8 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
452.9 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
457.0 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
465.1 "Biting Halberd" Ability { id: "1C59", source: "Zurvan" } window 15,15 jump 423.2
471.2 "Southern Cross (snapshot)"
474.8 "Southern Cross (puddle)"
476.5 "Metal Cutter"
486.6 "Biting Halberd/Ciclicle/Tail End"
494.9 "Metal Cutter"
500.0 "--sync--" Ability { id: "1C5E", source: "Zurvan" } window 500,10
990.3 "Sarva" Ability { id: "1C5F", source: "Zurvan" } window 500,10
1000.0 "Ahura Mazda" Ability { id: "1C60", source: "Zurvan" } window 1000,10
1018.2 "--targetable--"
1024.4 "Infinite Fire/Infinite Ice" Ability { id: ["1C67", "1C68"], source: "Zurvan" }
1032.5 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
1039.7 "Tyrfing x5" Ability { id: "1C6D", source: "Zurvan" } duration 5 window 1040,5
1044.8 "Fire III" Ability { id: "1C6F", source: "Zurvan" }
1050.9 "Southern Cross (snapshot)" Ability { id: "1C5C", source: "Zurvan" }
1054.5 "Southern Cross (puddle)" Ability { id: "1C5D", source: "Zurvan" }
1056.2 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1065.3 "Broken Seal" Ability { id: "1DC7", source: "Zurvan" } window 30,30
1081.0 "Biting Halberd/Ciclicle/Tail End" Ability { id: ["1C59", "1C5B", "1C5A"], source: "Zurvan" }
1086.3 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1091.1 "Infinite Fire/Infinite Ice" Ability { id: ["1C67", "1C68"], source: "Zurvan" }
1099.5 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
1106.6 "Tyrfing x6" Ability { id: "1C6D", source: "Zurvan" } duration 6
1112.7 "Fire III" Ability { id: "1C6F", source: "Zurvan" }
1118.8 "Southern Cross (snapshot)" Ability { id: "1C5C", source: "Zurvan" }
1122.4 "Southern Cross (puddle)" Ability { id: "1C5D", source: "Zurvan" }
1124.1 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1133.2 "Broken Seal" Ability { id: "1DC7", source: "Zurvan" }
1147.9 "Biting Halberd/Ciclicle/Tail End" Ability { id: ["1C59", "1C5B", "1C5A"], source: "Zurvan" }
1154.0 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1164.1 "Soar" Ability { id: "1E09", source: "Zurvan" } window 100,20
1164.2 "--untargetable--"
1173.2 "Flaming Halberd" Ability { id: "1C54", source: "Zurvan" }
1178.3 "Demonic Dive" Ability { id: "1C55", source: "Zurvan" }
1179.2 "Cool Flame" Ability { id: "1C56", source: "Zurvan" }
1181.3 "--targetable--"
1187.4 "The Demon's Claw" Ability { id: "1C71", source: "Zurvan" }
1194.5 "Wave Cannon (stack)" Ability { id: "1C72", source: "Zurvan" }
1200.6 "Infinite Fire/Infinite Ice" Ability { id: ["1C67", "1C68"], source: "Zurvan" }
1208.7 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
1215.8 "Tyrfing x7" Ability { id: "1C6D", source: "Zurvan" } duration 7
1222.9 "Fire III" Ability { id: "1C6F", source: "Zurvan" }
1229.0 "Southern Cross (snapshot)" Ability { id: "1C5C", source: "Zurvan" }
1232.6 "Southern Cross (puddle)" Ability { id: "1C5D", source: "Zurvan" }
1234.3 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1243.4 "Broken Seal" Ability { id: "1DC7", source: "Zurvan" } window 30,30
1258.4 "Biting Halberd/Ciclicle/Tail End" Ability { id: ["1C59", "1C5B", "1C5A"], source: "Zurvan" }
1264.5 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1269.6 "Infinite Fire/Infinite Ice" Ability { id: ["1C67", "1C68"], source: "Zurvan" }
1277.7 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
1284.8 "Tyrfing x8" Ability { id: "1C6D", source: "Zurvan" } duration 8
1292.9 "Fire III" Ability { id: "1C6F", source: "Zurvan" }
1299.0 "Southern Cross (snapshot)" Ability { id: "1C5C", source: "Zurvan" }
1302.6 "Southern Cross (puddle)" Ability { id: "1C5D", source: "Zurvan" }
1304.3 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1313.4 "Broken Seal" Ability { id: "1DC7", source: "Zurvan" }
1328.6 "Biting Halberd/Ciclicle/Tail End" Ability { id: ["1C59", "1C5B", "1C5A"], source: "Zurvan" }
1334.8 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1344.8 "Soar" Ability { id: "1E09", source: "Zurvan" } window 100,20
1344.9 "--untargetable--"
1353.9 "Flaming Halberd" Ability { id: "1C54", source: "Zurvan" }
1359.0 "Demonic Dive" Ability { id: "1C55", source: "Zurvan" }
1359.9 "Cool Flame" Ability { id: "1C56", source: "Zurvan" }
1362.0 "--targetable--"
1368.1 "The Demon's Claw" Ability { id: "1C71", source: "Zurvan" }
1375.2 "Wave Cannon (stack)" Ability { id: "1C72", source: "Zurvan" }
1381.3 "Infinite Fire/Infinite Ice" Ability { id: ["1C67", "1C68"], source: "Zurvan" }
1389.5 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
1396.6 "Tyrfing x9" Ability { id: "1C6D", source: "Zurvan" } duration 9
1405.7 "Fire III" Ability { id: "1C6F", source: "Zurvan" }
1411.8 "Southern Cross (snapshot)" Ability { id: "1C5C", source: "Zurvan" }
1415.4 "Southern Cross (puddle)" Ability { id: "1C5D", source: "Zurvan" }
1417.1 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1426.2 "Broken Seal" Ability { id: "1DC7", source: "Zurvan" } window 30,30
1441.2 "Biting Halberd/Ciclicle/Tail End" Ability { id: ["1C59", "1C5B", "1C5A"], source: "Zurvan" }
1447.4 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1452.5 "Infinite Fire/Infinite Ice" Ability { id: ["1C67", "1C68"], source: "Zurvan" }
1460.6 "Wave Cannon (avoid)" Ability { id: "1C73", source: "Zurvan" }
1467.7 "Tyrfing x10" Ability { id: "1C6D", source: "Zurvan" } duration 10
1475.8 "Fire III" Ability { id: "1C6F", source: "Zurvan" }
1481.9 "Southern Cross (snapshot)" Ability { id: "1C5C", source: "Zurvan" }
1485.5 "Southern Cross (puddle)" Ability { id: "1C5D", source: "Zurvan" }
1487.2 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1496.3 "Broken Seal" Ability { id: "1DC7", source: "Zurvan" }
1511.5 "Biting Halberd/Ciclicle/Tail End" Ability { id: ["1C59", "1C5B", "1C5A"], source: "Zurvan" }
1517.7 "Metal Cutter" Ability { id: "1C70", source: "Zurvan" }
1527.7 "Soar" Ability { id: "1E09", source: "Zurvan" }
1527.8 "--untargetable--"
1989.7 "--sync--" StartsUsing { id: "1E59", source: "Zurvan" } window 2000,100
1998.8 "Flame Halberd Enrage" Ability { id: "1E59", source: "Zurvan" }
1998.8 "--untargetable--"
2000.0 "--sync--" Ability { id: "1E58", source: "Zurvan" }`);__add("03-hw/trial/zurvan-ex.ts",zurvan_ex_default);})();
