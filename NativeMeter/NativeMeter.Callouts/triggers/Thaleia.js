(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var eulogiaFormMap={"8A0A":"left","8A0D":"right","8A10":"inside","8A0B":"left","8A0E":"right","8A11":"inside","8A0C":"left","8A0F":"right","8A12":"inside"},triggerSet={id:"Thaleia",zoneId:zone_id_default.Thaleia,timelineFile:"thaleia.txt",initData:()=>({busterTargets:[],soaringMinuet:!1,eulogiaForms:[]}),timelineTriggers:[{id:"Thaleia Thaliak Rheognosis Knockback",regex:/^Rheognosis$/,beforeSeconds:5,suppressSeconds:5,response:Responses.knockback()}],triggers:[{id:"Thaleia Thaliak Katarraktes",type:"StartsUsing",netRegex:{id:"88D1",source:"Thaliak",capture:!1},response:Responses.bleedAoe()},{id:"Thaleia Thaliak Thlipsis",type:"StartsUsing",netRegex:{id:"88D8",source:"Thaliak"},response:Responses.stackMarkerOn()},{id:"Thaleia Thaliak Left Bank",type:"StartsUsing",netRegex:{id:"88D2",source:"Thaliak",capture:!1},response:Responses.goRight()},{id:"Thaleia Thaliak Right Bank",type:"StartsUsing",netRegex:{id:"88D3",source:"Thaliak",capture:!1},response:Responses.goLeft()},{id:"Thaleia Thaliak Left Bank Hieroglyphika",type:"StartsUsing",netRegex:{id:"8C2C",source:"Thaliak",capture:!1},delaySeconds:12,response:Responses.goRight()},{id:"Thaleia Thaliak Right Bank Hieroglyphika",type:"StartsUsing",netRegex:{id:"8C2D",source:"Thaliak",capture:!1},delaySeconds:12,response:Responses.goLeft()},{id:"Thaleia Thaliak Hydroptosis",type:"StartsUsing",netRegex:{id:"88D5",source:"Thaliak"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Thaleia Thaliak Rhyton",type:"HeadMarker",netRegex:{id:"01D7"},delaySeconds:(data,matches)=>(data.busterTargets.push(matches.target),data.busterTargets.length===3?0:.5),response:(data,_matches,output)=>{if(output.responseOutputStrings={tankCleaveOnYou:outputs_default.tankCleaveOnYou,tankCleaves:outputs_default.tankBusterCleaves},data.busterTargets.length!==0)return data.busterTargets.includes(data.me)?data.role!=="tank"&&data.job!=="BLU"?{alarmText:output.tankCleaveOnYou()}:{alertText:output.tankCleaveOnYou()}:{infoText:output.tankCleaves()}},run:data=>data.busterTargets=[]},{id:"Thaleia Thaliak Rheognosis",type:"StartsUsing",netRegex:{id:"88C4",source:"Thaliak",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look for knockback position",de:"Nach Rückstoß Position schauen",fr:"Repérez la zone de poussée",ja:"ノックバック位置へ",cn:"寻找击退位置",ko:"넉백 위치 찾기",tc:"尋找擊退位置"}}},{id:"Thaleia Thaliak Rheognosis Petrine",type:"StartsUsing",netRegex:{id:"88C5",source:"Thaliak",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback + Rolling stones",de:"Rückstoß + rollende Steine",fr:"Poussée + Rocher",ja:"ノックバック + 石AOE",cn:"击退 + 滚石直线AoE",ko:"넉백 + 돌 피하기",tc:"擊退 + 滾石直線AoE"}}},{id:"Thaleia Thaliak Hieroglyphika",type:"StartsUsing",netRegex:{id:"88CF",source:"Thaliak",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go to rotated safe zone",de:"Geh zum rotierten sicheren Feld",fr:"Allez dans une zone sûre après rotation",ja:"安置へ移動",cn:"去旋转后的安全区",ko:"회전한 뒤의 안전 지대로 가기",tc:"去旋轉後的安全區"}}},{id:"Thaleia Llymlaen Tempest",type:"StartsUsing",netRegex:{id:"880B",source:"Llymlaen",capture:!1},response:Responses.aoe()},{id:"Thaleia Llymlaen Seafoam Spiral",type:"StartsUsing",netRegex:{id:"880D",source:"Llymlaen",capture:!1},response:Responses.getUnder()},{id:"Thaleia Llymlaen Wind Rose",type:"StartsUsing",netRegex:{id:"880C",source:"Llymlaen",capture:!1},response:Responses.getOut()},{id:"Thaleia Llymlaen Navigator's Trident Knockback",type:"StartsUsing",netRegex:{id:"8811",source:"Llymlaen",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback",de:"Rückstoß",fr:"Poussée",ja:"まもなくノックバック",cn:"击退",ko:"넉백",tc:"擊退"}}},{id:"Thaleia Llymlaen Surging Wave",type:"StartsUsing",netRegex:{id:"8812",source:"Llymlaen",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Far knockback",de:"Weiter Rückstoß",fr:"Poussée au loin",ja:"遠くノックバック",cn:"长距离击退",ko:"멀리 넉백",tc:"長距離擊退"}}},{id:"Thaleia Llymlaen Left Strait",type:"StartsUsing",netRegex:{id:"8851",source:"Llymlaen",capture:!1},response:Responses.goRight()},{id:"Thaleia Llymlaen Right Strait",type:"StartsUsing",netRegex:{id:"8852",source:"Llymlaen",capture:!1},response:Responses.goLeft()},{id:"Thaleia Llymlaen Deep Dive",type:"StartsUsing",netRegex:{id:["8819","8834"],source:"Llymlaen"},response:Responses.stackMarkerOn()},{id:"Thaleia Llymlaen Stormwinds",type:"StartsUsing",netRegex:{id:"881F",source:"Llymlaen"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Thaleia Llymlaen Torrential Tridents",type:"StartsUsing",netRegex:{id:"881A",source:"Llymlaen",capture:!1},durationSeconds:12,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Last trident => 1st trident",de:"Letzer Dreizack => erster Dreizack",fr:"Dernier trident -> 1er trident",ja:"最後の槍 => 1番目の槍へ",cn:"最后一个三叉戟 => 第一个三叉戟",ko:"마지막 창 => 1번째 창으로",tc:"最後一個三叉戟 => 第一個三叉戟"}}},{id:"Thaleia Llymlaen Godsbane",type:"StartsUsing",netRegex:{id:"8824",source:"Llymlaen",capture:!1},response:Responses.bleedAoe()},{id:"Thaleia Oschon Sudden Downpour",type:"StartsUsing",netRegex:{id:["8999","899A"],source:"Oschon",capture:!1},response:Responses.aoe()},{id:"Thaleia Oschon Trek Shot",type:"StartsUsing",netRegex:{id:"898E",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go to side of the arrow (Boss doesn't move)",de:"Geh seitlich des Pfeils (Boss bewegt sich nicht)",fr:"Allez sur les côtés de la flèche (le boss ne bouge pas)",ja:"矢印の横へ (ボスは動かない)",cn:"去箭头两侧 (Boss不会移动)",ko:"화살표 옆으로 (보스는 움직이지 않음)",tc:"去箭頭兩側 (Boss不會移動)"}}},{id:"Thaleia Oschon Reproduce",type:"StartsUsing",netRegex:{id:"8989",source:"Oschon",capture:!1},alertText:(data,_matches,output)=>data.soaringMinuet?output.two():output.one(),outputStrings:{one:{en:"Go to side of the arrow",de:"Geh seitlich des Pfeils",fr:"Allez sur les côtés de la flèche",ja:"矢印の横へ",cn:"去箭头两侧",ko:"화살표 옆으로",tc:"去箭頭兩側"},two:{en:"Corner between two arrows",de:"Ecke zwichen 2 Pfeilen",fr:"Coin entre les 2 flèches",ja:"2つの矢印の隅",cn:"去两箭头间角落",ko:"두 화살표 사이로",tc:"去兩箭頭間角落"}}},{id:"Thaleia Oschon Flinted Foehn",type:"HeadMarker",netRegex:{id:"013C"},alertText:(data,matches,output)=>data.me===matches.target?output.stackMarkerOnYou():output.stackMarkerOn({player:data.party.member(matches.target)}),outputStrings:{stackMarkerOn:{en:"6x Stack on ${player}",de:"6x Sammeln auf ${player}",fr:"Package x6 sur ${player}",cn:"6x 分摊点 ${player}",ko:"6x 쉐어: ${player}",tc:"6x 分攤點 ${player}"},stackMarkerOnYou:{en:"6x Stack on You",de:"6x Sammeln auf Dir",fr:"Package x6 sur Vous",cn:"6x 分摊点名",ko:"6x 쉐어 대상자",tc:"6x 分攤點名"}}},{id:"Thaleia Oschon Soaring Minuet",type:"StartsUsing",netRegex:{id:["8D0E","8994"],source:"Oschon",capture:!1},response:Responses.getBehind(),run:data=>data.soaringMinuet=!0},{id:"Thaleia Oschon The Arrow / Eulogia Sunbeam",type:"HeadMarker",netRegex:{id:["0158","01F4"]},delaySeconds:(data,matches)=>(data.busterTargets.push(matches.target),data.busterTargets.length===3?0:.5),response:(data,_matches,output)=>{if(output.responseOutputStrings={tankCleaveOnYou:outputs_default.tankCleaveOnYou,tankCleaves:outputs_default.tankBusterCleaves},data.busterTargets.length!==0)return data.busterTargets.includes(data.me)?data.role!=="tank"&&data.job!=="BLU"?{alarmText:output.tankCleaveOnYou()}:{alertText:output.tankCleaveOnYou()}:{infoText:output.tankCleaves()}},run:data=>data.busterTargets=[]},{id:"Thaleia Oschon Climbing Shot",type:"StartsUsing",netRegex:{id:["8990","8991","8992","8993"],source:"Oschon",capture:!1},suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback to safe corner",de:"Rückstoß in die sichere Ecke",fr:"Poussée vers un coin sûr",ja:"AOEがないどころへ + ノックバック",cn:"击退到安全角落",ko:"안전한 구석으로 넉백되기",tc:"擊退到安全角落"}}},{id:"Thaleia Oschon Lofty Peaks",type:"StartsUsing",netRegex:{id:"89A7",source:"Oschon",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"(second phase)",de:"Oschon zweite Phase",fr:"Oshon : deuxième phase",ja:"すぐ大きくなる",cn:"(二阶段)",ko:"(2페이즈)",tc:"(二階段)"}}},{id:"Thaleia Oschon Piton Pull NE/SW",type:"StartsUsing",netRegex:{id:"89A9",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text({front:output.dirNE(),back:output.dirSW()}),outputStrings:{text:{en:"${front} / ${back}",de:"${front} / ${back}",fr:"${front} / ${back}",cn:"${front} / ${back}",ko:"${front} / ${back}",tc:"${front} / ${back}"},dirNE:outputs_default.dirNE,dirSW:outputs_default.dirSW}},{id:"Thaleia Oschon Piton Pull NW/SE",type:"StartsUsing",netRegex:{id:"89AA",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text({front:output.dirNW(),back:output.dirSE()}),outputStrings:{text:{en:"${front} / ${back}",de:"${front} / ${back}",fr:"${front} / ${back}",cn:"${front} / ${back}",ko:"${front} / ${back}",tc:"${front} / ${back}"},dirNW:outputs_default.dirNW,dirSE:outputs_default.dirSE}},{id:"Thaleia Oschon Altitude",type:"StartsUsing",netRegex:{id:"89AF",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go to safe zone",de:"Geh in den sicheren Bereich",fr:"Allez dans une zone sûre",ja:"安置で待機",cn:"去安全区",ko:"안전지대로",tc:"去安全區"}}},{id:"Thaleia Oschon Wandering Shot North",type:"StartsUsing",netRegex:{id:"8CF6",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"South (away from orb)",de:"Süden (weg vom Orb)",fr:"Sud (loin de l'orbe)",cn:"下 (远离球)",ko:"남쪽 (구슬에서 멀리)",tc:"南 (遠離球)"}}},{id:"Thaleia Oschon Wandering Shot South",type:"StartsUsing",netRegex:{id:"8CF7",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"North (away from orb)",de:"Norden (weg vom Orb)",fr:"Nord (loin de l'orbe)",cn:"上 (远离球)",ko:"북쪽 (구슬에서 멀리)",tc:"北 (遠離球)"}}},{id:"Thaleia Oschon Wandering Volley North",type:"StartsUsing",netRegex:{id:"89AC",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback to south safe spot",de:"Rückstoß zum südlichen sicheren Zone",fr:"Poussée vers la zone sûre au Sud",cn:"击退到下方安全区",ko:"남쪽 안전지대로 넉백되기",tc:"擊退到南方安全區"}}},{id:"Thaleia Oschon Wandering Volley South",type:"StartsUsing",netRegex:{id:"89AD",source:"Oschon",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback to north safe spot",de:"Rückstoß zum nördliche sicheren Zone",fr:"Poussée vers la zone sûre au Nord",cn:"击退到上方安全区",ko:"북쪽 안전지대로 넉백되기",tc:"擊退到北方安全區"}}},{id:"Thaleia Eulogia Dawn of Time",type:"StartsUsing",netRegex:{id:"8A03",source:"Eulogia",capture:!1},response:Responses.aoe()},{id:"Thaleia Eulogia Forms",type:"StartsUsing",netRegex:{id:Object.keys(eulogiaFormMap),source:"Eulogia"},durationSeconds:data=>data.eulogiaForms.length<2?4:19,infoText:(data,matches,output)=>{let form=eulogiaFormMap[matches.id.toUpperCase()]??"unknown";if(data.eulogiaForms.push(form),data.eulogiaForms.length===3){let[form1,form2,form3]=data.eulogiaForms.map(x=>output[x]());return data.eulogiaForms=[],output.text({form1,form2,form3})}return output[form]()},outputStrings:{text:{en:"${form1} => ${form2} => ${form3}",de:"${form1} => ${form2} => ${form3}",fr:"${form1} => ${form2} => ${form3}",ja:"${form1} => ${form2} => ${form3}",cn:"${form1} => ${form2} => ${form3}",ko:"${form1} => ${form2} => ${form3}",tc:"${form1} => ${form2} => ${form3}"},left:outputs_default.left,right:outputs_default.right,inside:outputs_default.in,unknown:outputs_default.unknown}},{id:"Thaleia Eulogia the Whorl",type:"StartsUsing",netRegex:{id:"8A2F",source:"Eulogia",capture:!1},response:Responses.bigAoe()},{id:"Thaleia Eulogia Love's Light",type:"StartsUsing",netRegex:{id:"8A30",source:"Eulogia",capture:!1},durationSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Start from the bright moon",de:"Starte vom hellen Mond",fr:"Commencez depuis la lune pleine",ja:"明るい月から",cn:"从亮月亮开始",ko:"밝은 달부터 시작",tc:"從亮月亮開始"}}},{id:"Thaleia Eulogia Hydrostasis",type:"StartsUsing",netRegex:{id:"8A37",source:"Eulogia",capture:!1},durationSeconds:13,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"3 => 1 => 2",de:"3 => 1 => 2",fr:"3 -> 1 -> 2",ja:"3 => 1 => 2",cn:"3 => 1 => 2",ko:"3 => 1 => 2",tc:"3 => 1 => 2"}}},{id:"Thaleia Eulogia Hieroglyphika",type:"StartsUsing",netRegex:{id:"8A43",source:"Eulogia",capture:!1},durationSeconds:20,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go to rotated safe zone",de:"Geh in den sicheren Bereich",fr:"Allez dans une zone sûre après rotation",ja:"安置へ移動",cn:"去旋转后的安全区",ko:"회전한 뒤의 안전 지대로 가기",tc:"去旋轉後的安全區"}}},{id:"Thaleia Eulogia Hand of the Destroyer Red",type:"StartsUsing",netRegex:{id:"8A47",source:"Eulogia",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Be on blue half",de:"Geh zur blauen Seite",fr:"Placez-vous sur la moitié bleue",ja:"青い安置",cn:"站蓝色半场",ko:"파란색 쪽으로",tc:"站藍色半場"}}},{id:"Thaleia Eulogia Hand of the Destroyer Blue",type:"StartsUsing",netRegex:{id:"8A48",source:"Eulogia",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Be on red half",de:"Geh zur roten Seite",fr:"Placez-vous sur la moitié rouge",ja:"赤い安置",cn:"站红色半场",ko:"빨간색 쪽으로",tc:"站紅色半場"}}},{id:"Thaleia Eulogia Torrential Tridents",type:"StartsUsing",netRegex:{id:"8A4E",source:"Eulogia",capture:!1},durationSeconds:8,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Last trident => 1st trident",de:"Letzer Dreizack => erster Dreizack",fr:"Dernier trident -> 1er trident",ja:"最後の槍 => 1番目の槍へ",cn:"最后一个三叉戟 => 第一个三叉戟",ko:"마지막 창 => 1번째 창으로",tc:"最後一個三叉戟 => 第一個三叉戟"}}},{id:"Thaleia Eulogia Destructive Bolt",type:"StartsUsing",netRegex:{id:"8CFD",source:"Eulogia"},response:Responses.stackMarkerOn()},{id:"Thaleia Eulogia Byregot's Strike",type:"StartsUsing",netRegex:{id:"8A52",source:"Eulogia",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback (with lightning)",de:"Rückstoß (mit Blitzen)",fr:"Poussée (avec éclair)",ja:"ノックバック (雷)",cn:"击退 (带闪电)",ko:"넉백 (번개 장판)",tc:"擊退 (帶閃電)"}}},{id:"Thaleia Eulogia Thousandfold Thrust",type:"HeadMarker",netRegex:{id:["0182","0183","0184","0185"],target:"Eulogia"},alertText:(_data,matches,output)=>({"0182":output.back(),"0183":output.front(),"0184":output.left(),"0185":output.right()})[matches.id],outputStrings:{front:outputs_default.front,back:outputs_default.back,left:outputs_default.left,right:outputs_default.right}},{id:"Thaleia Eulogia As Above So Below",type:"StartsUsing",netRegex:{id:["8A5B","8A5C"],source:"Eulogia"},infoText:(_data,matches,output)=>matches.id==="8A5B"?output.red():output.blue(),outputStrings:{red:{en:"Blue is safe",de:"Blau ist sicher",fr:"Le bleu est sûr",ja:"青安置",cn:"蓝色安全",ko:"파랑이 안전",tc:"藍色安全"},blue:{en:"Red is safe",de:"Rot ist sicher",fr:"Le rouge est sûr",ja:"赤安置",cn:"橙色安全",ko:"빨강이 안전",tc:"紅色安全"}}},{id:"Thaleia Eulogia Climbing Shot",type:"StartsUsing",netRegex:{id:"8D0B",source:"Eulogia",capture:!1},response:Responses.knockback()},{id:"Thaleia Eulogia Soaring Minuet",type:"StartsUsing",netRegex:{id:"8A69",source:"Eulogia",capture:!1},response:Responses.getBehind()},{id:"Thaleia Eulogia Eudaimon Eorzea",type:"StartsUsing",netRegex:{id:"8A2C",source:"Eulogia",capture:!1},durationSeconds:18,response:Responses.aoe()}],timelineReplace:[{locale:"en",replaceText:{"Blueblossoms/Giltblossoms":"Blue/Giltblossoms","Left Bank/Right Bank":"Left/Right Bank","Left Strait/Right Strait":"Left/Right Strait","Right Bank/Left Bank":"Right/Left Bank"}},{locale:"de",replaceSync:{Eulogia:"Eulogia","Llymlaen(?!')":"Llymlaen","Oschon(?!')":"Oschon","Oschon's Avatar":"Oschons Abbild",Perykos:"Perykos",Thalaos:"Thalaos","Thaliak(?!')":"Thaliak"},replaceText:{Altitude:"Höhenlage","Arrow Trail":"Pfeilschweif","As Above, So Below":"Flamme von Leben und Tod",Blueblossoms:"Blaublüten","Byregot's Strike":"Byregots Schlag","Climbing Shot":"Aufsteigender Schuss","Dawn of Time":"Himmlischer Blitz","Deep Dive":"Tiefes Eintauchen","Denizens of the Deep":"Bewohner der Tiefe","Destructive Bolt":"Zerstörerischer Blitzschlag","Dire Straits":"Beidseitige Säuberung",Downhill:"Regenguss","Eudaimon Eorzea":"Eudaimon Eorzea","First Blush":"Lunarer Schuss","First Form":"Primärhaltung","Flinted Foehn":"Föhnpfeil","Full Bright":"Voller Glanz",Giltblossoms:"Goldblüten",Godsbane:"Göttliche Geißel","Great Whirlwind":"Windhose","Hand of the Destroyer":"Vernichtungsschlag des Zerstörers","Hard Water":"Reißendes Wasser",Hieroglyphika:"Hieroglyphen",Hydroptosis:"Hydroptose",Hydrostasis:"Hydrostase",Katarraktes:"Katarakt",Landing:"Schnelle Landung","Left Bank":"Linkes Ufer","Left Strait":"Linkes Fahrwasser","Lightning Bolt":"Keraunisches Feld","Lofty Peaks":"Orogenese","Love's Light":"Licht der Liebe",Maelstrom:"Mahlstrom","Matron's Breath":"Nophicas Atem","Moving Mountains":"Tektonisches Beben","Navigator's Trident":"Llymlaens Dreizack","Peak Peril":"Tektonische Turbulenz","Piton Pull":"Hakengriff",Quintessence:"Kriegerischer Übermut","Radiant Finish":"Letzter Fächertanz","Radiant Rhythm":"Fächertanz",Reproduce:"Teilung des Selbsts","Rheognosis(?! Petrine)":"Rheognose","Rheognosis Petrine":"Rheognose Petros",Rhyton:"Rhyton","Right Bank":"Rechtes Ufer","Right Strait":"Rechtes Fahrwasser","Seafoam Spiral":"Kreisförmige Welle","Second Form":"Sekundärhaltung","Serpents' Tide":"Schlangenflut",Shockwave:"Schockwelle","Soaring Minuet":"Pfeil des Wanderers","Solar Fans":"Fächerschneide",Stormwhorl:"Meerestornado",Stormwinds:"Meerestornado","Stormy Seas":"Stürmische See","Sudden Downpour":"Platzregen",Sunbeam:"Sonnenstrahl","Surging Wave":"Wellenstoß","Swinging Draw":"Schweifender Pfeil",Tempest:"Schwerer Sturm","Tetraktuos Kosmos":"Tetraktuos Kosmos",Tetraktys:"Tetraktuos","The Arrow":"Oschons Pfeil","The Builder's Art":"Byregots göttliche Macht","The Destroyer's Might":"Rhalghrs göttliche Macht","The Fury's Ambition":"Halones göttliche Macht","The Keeper's Gravity":"Althyks göttliche Macht","The Lover's Devotion":"Menphinas göttliche Macht","The Matron's Plenty":"Nophicas göttliche Macht","The Navigator's Command":"Llymlaens göttliche Macht","The Scholar's Wisdom":"Thaliaks göttliche Macht","The Spinner's Cunning":"Nymeias göttliche Macht","The Traders' Equity":"Nald'thals göttliche Macht","The Wanderer's Whimsy":"Oschons göttliche Macht","The Warden's Radiance":"Azeymas göttliche Macht","The Whorl":"Göttlicher Schöpfungswirbel","Third Form":"Tertiärhaltung",Thlipsis:"Drangsal","Thousandfold Thrust":"Tausendfacher Stoß","Time and Tide":"Zeit und Gezeiten","To the Last":"Endlose Wellen","Torrential Tridents":"Himmlische Harpunen","Trek Shot":"Langsamer Pfeil","Wandering Shot":"Umherschweifender Schuss","Wandering Volley":"Streifschüsse","Wind Rose":"Kreisförmiger Wirbel"}},{locale:"fr",replaceSync:{Eulogia:"Eulogie","Llymlaen(?!')":"Llymlaen","Oschon(?!')":"Oschon","Oschon's Avatar":"double d'Oschon",Perykos:"Pérykos",Thalaos:"Thalaos","Thaliak(?!')":"Thaliak"},replaceText:{Altitude:"Altitude","Arrow Trail":"Traînées de flèches","As Above, So Below":"Flamme de vie, flamme de mort",Blueblossoms:"Pétales d'azur","Byregot's Strike":"Foreuse de Byregot","Climbing Shot":"Tir ascendant","Dawn of Time":"Éclair céleste","Deep Dive":"Noyade abyssale","Denizens of the Deep":"Appel des serpents marins","Destructive Bolt":"Foudre destructrice","Dire Straits":"Éradication totale",Downhill:"Averse pénétrante","Eudaimon Eorzea":"Eudémon éorzéen","First Blush":"Scintillement sélénien","First Form":"Posture primaire","Flinted Foehn":"Flèches de foehn","Full Bright":"Nuit de pleine lune",Giltblossoms:"Pétales dorés",Godsbane:"Fléau divin","Great Whirlwind":"Grand tourbillon","Hand of the Destroyer":"Main du Destructeur","Hard Water":"Oppression aqueuse",Hieroglyphika:"Hiéroglyphe",Hydroptosis:"Hydroptôse",Hydrostasis:"Hydrostase",Katarraktes:"Cataracte",Landing:"Atterrissage rapide","Left Bank":"Débordement rive gauche","Left Strait":"Éradication à bâbord","Lightning Bolt":"Éclair de foudre","Lofty Peaks":"Orogenèse","Love's Light":"Brillance de l'amour",Maelstrom:"Maelström","Matron's Breath":"Souffle de la Mère","Moving Mountains":"Secousse tectonique","Navigator's Trident":"Trident de Llymlaen","Peak Peril":"Turbulence tectonique","Piton Pull":"Arrachement de pitons",Quintessence:"Exaltation guerrière","Radiant Finish":"Final enflammé","Radiant Rhythm":"Rythme enflammé",Reproduce:"Clonage","Rheognosis(?! Petrine)":"Leonosis","Rheognosis Petrine":"Leonosis petros",Rhyton:"Rhyton","Right Bank":"Débordement rive droite","Right Strait":"Éradication à tribord","Seafoam Spiral":"Vague circulaire","Second Form":"Posture secondaire","Serpents' Tide":"Ruée serpentine",Shockwave:"Onde de choc","Soaring Minuet":"Flèche du menuet","Solar Fans":"Éventails solaires",Stormwhorl:"Tornade marine",Stormwinds:"Brise marine","Stormy Seas":"Déchaînement marin","Sudden Downpour":"Déluge dru",Sunbeam:"Rayon de soleil","Surging Wave":"Transperce-vague","Swinging Draw":"Tir oscillant",Tempest:"Grande tempête","Tetraktuos Kosmos":"Tetractys cosmos",Tetraktys:"Tetractys","The Arrow":"Flèche d'Oschon","The Builder's Art":"Pouvoir divin de Byregot","The Destroyer's Might":"Pouvoir divin de Rhalgr","The Fury's Ambition":"Pouvoir divin de Halone","The Keeper's Gravity":"Pouvoir divin d'Althyk","The Lover's Devotion":"Pouvoir divin de Menphina","The Matron's Plenty":"Pouvoir divin de Nophica","The Navigator's Command":"Pouvoir divin de Llymlaen","The Scholar's Wisdom":"Pouvoir divin de Thaliak","The Spinner's Cunning":"Pouvoir divin de Nymeia","The Traders' Equity":"Pouvoir divin de Nald'thal","The Wanderer's Whimsy":"Pouvoir divin d'Oschon","The Warden's Radiance":"Pouvoir divin d'Azeyma","The Whorl":"Vortex génésiaque","Third Form":"Posture tertiaire",Thlipsis:"Tribulation","Thousandfold Thrust":"Transpercement millénaire","Time and Tide":"Manipulation temporelle","To the Last":"Vagues infinies","Torrential Tridents":"Pluie de tridents","Trek Shot":"Flèches languissantes","Wandering Shot":"Tir errant","Wandering Volley":"Tir de barrage errant","Wind Rose":"Bourrasque circulaire"}},{locale:"ja",replaceSync:{Eulogia:"エウロギア","Llymlaen(?!')":"リムレーン","Oschon(?!')":"オシュオン","Oschon's Avatar":"オシュオンの分体",Perykos:"ペリュコス",Thalaos:"サラオス","Thaliak(?!')":"サリャク"},replaceText:{Altitude:"アルティチュード","Arrow Trail":"アロートレイル","As Above, So Below":"死生択一の炎",Blueblossoms:"青花散","Byregot's Strike":"ビエルゴズ・ストライク","Climbing Shot":"クライムシュート","Dawn of Time":"星天極光","Deep Dive":"海淵落とし","Denizens of the Deep":"海蛇招来","Destructive Bolt":"壊雷撃","Dire Straits":"両舷掃討",Downhill:"ダウンヒル","Eudaimon Eorzea":"エウダイモン・エオルゼア","First Blush":"月閃","First Form":"壱の構え","Flinted Foehn":"フェーンアロー","Full Bright":"月夜の巡り",Giltblossoms:"黄花散",Godsbane:"ゴッズベーン","Great Whirlwind":"大旋風","Hand of the Destroyer":"壊神創幻撃","Hard Water":"重水塊",Hieroglyphika:"ヒエログリュフィカ",Hydroptosis:"ヒュドルピトシス",Hydrostasis:"ヒュドルスタシス",Katarraktes:"カタラクティス",Landing:"落着","Left Bank":"左岸氾濫","Left Strait":"左舷掃討","Lightning Bolt":"落雷","Lofty Peaks":"風天の霊峰","Love's Light":"慈愛の月",Maelstrom:"メイルシュトローム","Matron's Breath":"豊穣の息吹","Moving Mountains":"造山振動","Navigator's Trident":"リムレーンズトライデント","Peak Peril":"造山乱流","Piton Pull":"ハーケンブリング",Quintessence:"武気発揚","Radiant Finish":"焔扇流舞・終炎","Radiant Rhythm":"焔扇流舞",Reproduce:"分体生成","Rheognosis(?! Petrine)":"レーオノシス","Rheognosis Petrine":"レーオノシス・ペトゥロス",Rhyton:"リュトン","Right Bank":"右岸氾濫","Right Strait":"右舷掃討","Seafoam Spiral":"輪の波浪","Second Form":"弐の構え","Serpents' Tide":"海蛇の進撃",Shockwave:"衝撃波","Soaring Minuet":"メヌエットアロー","Solar Fans":"紅炎扇刃",Stormwhorl:"時化の渦風",Stormwinds:"時化の潮風","Stormy Seas":"大時化起こし","Sudden Downpour":"ダウンポール",Sunbeam:"太陽光","Surging Wave":"波穿ち","Swinging Draw":"スイングアロー",Tempest:"大海嵐","Tetraktuos Kosmos":"テトラクテュス・コスモス",Tetraktys:"テトラクテュス","The Arrow":"オシュオンの矢","The Builder's Art":"ビエルゴの神力","The Destroyer's Might":"ラールガーの神力","The Fury's Ambition":"ハルオーネの神力","The Keeper's Gravity":"アルジクの神力","The Lover's Devotion":"メネフィナの神力","The Matron's Plenty":"ノフィカの神力","The Navigator's Command":"リムレーンの神力","The Scholar's Wisdom":"サリャクの神力","The Spinner's Cunning":"ニメーヤの神力","The Traders' Equity":"ナルザルの神力","The Wanderer's Whimsy":"オシュオンの神力","The Warden's Radiance":"アーゼマの神力","The Whorl":"創世の神渦","Third Form":"参の構え",Thlipsis:"スリプシス","Thousandfold Thrust":"サウザンスラスト","Time and Tide":"時間操作","To the Last":"千波万波","Torrential Tridents":"銛の雨","Trek Shot":"トレックアロー","Wandering Shot":"ワンダリングショット","Wandering Volley":"ワンダリングバラージ","Wind Rose":"円の旋風"}},{locale:"cn",replaceSync:{Eulogia:"欧罗基亚","Llymlaen(?!')":"利姆莱茵","Oschon(?!')":"奥修昂","Oschon's Avatar":"奥修昂的分身",Perykos:"珀琉喀斯",Thalaos:"撒拉奥斯","Thaliak(?!')":"沙利亚克"},replaceText:{Altitude:"高空箭雨","Arrow Trail":"箭踪","As Above, So Below":"生死抉择之炎",Blueblossoms:"蓝花飞散","Byregot's Strike":"工艺神击","Climbing Shot":"攀跃射击","Dawn of Time":"星天极光","Deep Dive":"坠海渊","Denizens of the Deep":"召唤海蛇","Destructive Bolt":"坏灭雷击","Dire Straits":"两舷横扫",Downhill:"落山箭","Eudaimon Eorzea":"福润艾欧泽亚","First Blush":"月闪","First Form":"壹之体势","Flinted Foehn":"焚风箭","Full Bright":"月夜巡游",Giltblossoms:"黄花飞散",Godsbane:"神祸","Great Whirlwind":"大龙卷风","Hand of the Destroyer":"幻天破坏拳","Hard Water":"重水块",Hieroglyphika:"圣书体",Hydroptosis:"水之倾泻",Hydrostasis:"水之停滞",Katarraktes:"飞瀑",Landing:"落地","Left Bank":"左岸泛滥","Left Strait":"左舷横扫","Lightning Bolt":"落雷","Lofty Peaks":"风天灵峰","Love's Light":"慈爱的月亮",Maelstrom:"巨旋涡","Matron's Breath":"丰饶的吐息","Moving Mountains":"造山震动","Navigator's Trident":"海洋女神的尖枪","Peak Peril":"造山乱流","Piton Pull":"拔拽绳钩",Quintessence:"武意高昂","Radiant Finish":"炎扇流舞·终炎","Radiant Rhythm":"炎扇流舞",Reproduce:"生成分裂体","Rheognosis(?! Petrine)":"知识的激流","Rheognosis Petrine":"知识的激流·滚岩",Rhyton:"流动","Right Bank":"右岸泛滥","Right Strait":"右舷横扫","Seafoam Spiral":"海浪回环","Second Form":"贰之体势","Serpents' Tide":"海蛇突进",Shockwave:"冲击波","Soaring Minuet":"小步舞箭","Solar Fans":"红炎扇刃",Stormwhorl:"暴雨涡风",Stormwinds:"暴雨潮风","Stormy Seas":"召唤大暴风雨","Sudden Downpour":"暴雨箭",Sunbeam:"太阳光","Surging Wave":"破浪","Swinging Draw":"摇荡射击",Tempest:"大暴风","Tetraktuos Kosmos":"圣十结构·秩序",Tetraktys:"圣十结构","The Arrow":"放浪神之箭","The Builder's Art":"比尔格之技艺","The Destroyer's Might":"拉尔戈之威能","The Fury's Ambition":"哈罗妮之壮志","The Keeper's Gravity":"阿尔基克之重力","The Lover's Devotion":"梅茵菲娜之慈爱","The Matron's Plenty":"诺菲卡之丰饶","The Navigator's Command":"莉姆莱茵之敕令","The Scholar's Wisdom":"沙利亚克之灵慧","The Spinner's Cunning":"妮美雅之精巧","The Traders' Equity":"纳尔札尔之公正","The Wanderer's Whimsy":"奥修昂之离奇","The Warden's Radiance":"阿泽玛之光辉","The Whorl":"创世神涡","Third Form":"叁之体势",Thlipsis:"磨难","Thousandfold Thrust":"千枪连刺","Time and Tide":"时间操纵","To the Last":"怒涛滚滚","Torrential Tridents":"尖枪雨","Trek Shot":"撤步射击","Wandering Shot":"放浪射击","Wandering Volley":"放浪群射","Wind Rose":"狂风旋圆"}},{locale:"tc",replaceSync:{Eulogia:"歐羅基亞","Llymlaen(?!')":"利姆萊茵","Oschon(?!')":"奧修昂","Oschon's Avatar":"奧修昂的分身",Perykos:"珀琉喀斯",Thalaos:"撒拉奧斯","Thaliak(?!')":"沙利亞克"},replaceText:{Altitude:"高空箭雨","Arrow Trail":"箭蹤","As Above, So Below":"生死抉擇之炎",Blueblossoms:"藍花飛散","Byregot's Strike":"工藝神擊","Climbing Shot":"攀躍射擊","Dawn of Time":"星天極光","Deep Dive":"墜海淵","Denizens of the Deep":"召喚海蛇","Destructive Bolt":"壞滅雷擊","Dire Straits":"兩舷橫掃",Downhill:"落山箭","Eudaimon Eorzea":"福潤艾奧傑亞","First Blush":"月閃","First Form":"壹之體勢","Flinted Foehn":"焚風箭","Full Bright":"月夜巡遊",Giltblossoms:"黃花飛散",Godsbane:"神禍","Great Whirlwind":"大旋風","Hand of the Destroyer":"幻天破壞拳","Hard Water":"重水塊",Hieroglyphika:"聖書體",Hydroptosis:"水之傾瀉",Hydrostasis:"水之停滯",Katarraktes:"飛瀑",Landing:"落地","Left Bank":"左岸氾濫","Left Strait":"左舷橫掃","Lightning Bolt":"落雷","Lofty Peaks":"風天靈峰","Love's Light":"慈愛的月亮",Maelstrom:"巨旋渦","Matron's Breath":"豐饒的吐息","Moving Mountains":"造山震動","Navigator's Trident":"海之女神的尖槍","Peak Peril":"造山亂流","Piton Pull":"拔拽繩鉤",Quintessence:"武意高昂","Radiant Finish":"炎扇流舞·終炎","Radiant Rhythm":"炎扇流舞",Reproduce:"生成分裂體","Rheognosis(?! Petrine)":"知識的激流","Rheognosis Petrine":"知識的激流·滾岩",Rhyton:"流動","Right Bank":"右岸氾濫","Right Strait":"右舷橫掃","Seafoam Spiral":"海浪回環","Second Form":"貳之體勢","Serpents' Tide":"海蛇突進",Shockwave:"衝擊波","Soaring Minuet":"小步舞箭","Solar Fans":"紅炎扇刃",Stormwhorl:"暴雨渦風",Stormwinds:"暴雨潮風","Stormy Seas":"召喚大暴風雨","Sudden Downpour":"暴雨箭",Sunbeam:"太陽光","Surging Wave":"破浪","Swinging Draw":"搖盪射擊",Tempest:"大暴風","Tetraktuos Kosmos":"聖十結構·秩序",Tetraktys:"聖十結構","The Arrow":"放浪神之箭","The Builder's Art":"比爾格之技藝","The Destroyer's Might":"拉爾戈之威能","The Fury's Ambition":"哈羅妮之壯志","The Keeper's Gravity":"阿爾基克之重力","The Lover's Devotion":"梅茵菲娜之慈愛","The Matron's Plenty":"諾菲卡之豐饒","The Navigator's Command":"利姆萊茵之敕令","The Scholar's Wisdom":"沙利亞克之靈慧","The Spinner's Cunning":"妮美雅之精巧","The Traders' Equity":"納爾札爾之公正","The Wanderer's Whimsy":"奧修昂之離奇","The Warden's Radiance":"阿澤瑪之光輝","The Whorl":"創世神渦","Third Form":"三之體勢",Thlipsis:"磨難","Thousandfold Thrust":"千槍連刺","Time and Tide":"時間操縱","To the Last":"怒濤滾滾","Torrential Tridents":"尖槍雨","Trek Shot":"撤步射擊","Wandering Shot":"放浪射擊","Wandering Volley":"放浪群射","Wind Rose":"狂風旋圓"}},{locale:"ko",replaceSync:{Eulogia:"에울로기아","Llymlaen(?!')":"리믈렌","Oschon(?!')":"오쉬온","Oschon's Avatar":"오쉬온의 분신",Perykos:"페뤼코스",Thalaos:"살라오스의 유해","Thaliak(?!')":"살리아크"},replaceText:{"\\(cast\\)":"(시전)",Altitude:"해발고도","Arrow Trail":"화살 둘레길","As Above, So Below":"생사택일의 화염",Blueblossoms:"푸른꽃 만발","Byregot's Strike":"비레고의 강타","Climbing Shot":"등반 사격","Dawn of Time":"성천극광","Deep Dive":"해연 강하","Denizens of the Deep":"바다뱀 소환","Destructive Bolt":"파괴번개 일격","Dire Straits":"양현 소탕",Downhill:"내리막","Eudaimon Eorzea":"에우다이몬 에오르제아","First Blush":"달의 섬광","First Form":"첫 번째 태세","Flinted Foehn":"높새바람 화살","Full Bright":"환한 달밤",Giltblossoms:"노란꽃 만발",Godsbane:"신의 재앙","Great Whirlwind":"대선풍","Hand of the Destroyer":"파괴신 창환격","Hard Water":"무거운 물덩어리",Hieroglyphika:"신성문자",Hydroptosis:"쏟아지는 물",Hydrostasis:"우뚝 선 물",Katarraktes:"홍수",Landing:"발착장","Left Bank":"좌측 범람","Left Strait":"좌현 소탕","Lightning Bolt":"낙뢰","Lofty Peaks":"풍천의 영봉","Love's Light":"자애로운 달",Maelstrom:"흑와 투기장","Matron's Breath":"풍요의 숨결","Moving Mountains":"조산 진동","Navigator's Trident":"리믈렌의 삼지창","Peak Peril":"조산 난류","Piton Pull":"갈고리 당기기",Quintessence:"투기 발양","Radiant Finish":"불부채춤 마무리","Radiant Rhythm":"불부채춤",Reproduce:"분신 생성","Rheognosis(?! Petrine)":"지식의 격류","Rheognosis Petrine":"지식의 격류: 물바위",Rhyton:"유동","Right Bank":"우측 범람","Right Strait":"우현 소탕","Seafoam Spiral":"외곽 물너울","Second Form":"두 번째 태세","Serpents' Tide":"바다뱀 진격",Shockwave:"충격파","Soaring Minuet":"무곡 화살","Solar Fans":"홍염 부채칼",Stormwhorl:"풍파의 회오리바람",Stormwinds:"풍파의 바닷바람","Stormy Seas":"대풍파 일으키기","Sudden Downpour":"화살 폭우",Sunbeam:"태양광","Surging Wave":"파도 꿰뚫기","Swinging Draw":"순회 화살",Tempest:"대해풍","Tetraktuos Kosmos":"테트락티스 코스모스",Tetraktys:"테트락티스","The Arrow":"오쉬온의 화살","The Builder's Art":"비레고의 신력","The Destroyer's Might":"랄거의 신력","The Fury's Ambition":"할로네의 신력","The Keeper's Gravity":"알디크의 신력","The Lover's Devotion":"메느피나의 신력","The Matron's Plenty":"노피카의 신력","The Navigator's Command":"리믈렌의 신력","The Scholar's Wisdom":"살리아크의 신력","The Spinner's Cunning":"니메이아의 신력","The Traders' Equity":"날달의 신력","The Wanderer's Whimsy":"오쉬온의 신력","The Warden's Radiance":"아제마의 신력","The Whorl":"창세의 소용돌이","Third Form":"세 번째 태세",Thlipsis:"고난","Thousandfold Thrust":"천 갈래 찌르기","Time and Tide":"시간 조작","To the Last":"천파만파","Torrential Tridents":"작살비","Trek Shot":"유람 화살","Wandering Shot":"방랑 사격","Wandering Volley":"방랑 일제 사격","Wind Rose":"내곽 회오리"}}]},thaleia_default=triggerSet;__add("06-ew/alliance/thaleia.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,100000 jump 0
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1169" } window 10000,0
1005.0 "--sync--" StartsUsing { id: "88D1", source: "Thaliak" } window 10,10
1010.0 "Katarraktes" Ability { id: "88D1", source: "Thaliak" }
1016.1 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1023.4 "Rheognosis (cast)" Ability { id: "88C4", source: "Thaliak" }
1029.5 "--sync--" Ability { id: "88C6", source: "Thaliak" }
1043.6 "Rheognosis" Ability { id: "88C7", source: "Thaliak" }
1051.6 "Thlipsis" Ability { id: "88D8", source: "Thaliak" }
1059.7 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1067.0 "Left Bank/Right Bank" Ability { id: ["88D2", "88D3"], source: "Thaliak" }
1074.1 "Right Bank/Left Bank" Ability { id: ["88D3", "88D2"], source: "Thaliak" }
1080.2 "Hydroptosis" Ability { id: "88D4", source: "Thaliak" }
1092.3 "Rhyton" Ability { id: "88D6", source: "Thaliak" }
1099.5 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1107.8 "Tetraktys (cast)" Ability { id: "88C9", source: "Thaliak" }
1115.8 "Tetraktys 1" Ability { id: "88CA", source: "Thaliak" }
1118.4 "Tetraktys 2" #Ability { id: "88CA", source: "Thaliak" }
1120.8 "Tetraktys 3" #Ability { id: "88CA", source: "Thaliak" }
1123.2 "Tetraktys 4" #Ability { id: "88CB", source: "Thaliak" }
1125.6 "Tetraktys 5 " #Ability { id: "88CB", source: "Thaliak" }
1128.0 "Tetraktys 6" #Ability { id: "88CB", source: "Thaliak" }
1133.9 "Tetraktuos Kosmos 1 (cast)" Ability { id: "88CC", source: "Thaliak" }
1142.8 "Tetraktuos Kosmos 1" Ability { id: "88CD", source: "Thaliak" }
1145.1 "Tetraktuos Kosmos 2 (cast)" Ability { id: "88CC", source: "Thaliak" }
1154.0 "Tetraktuos Kosmos 2" Ability { id: "88CD", source: "Thaliak" }
1164.3 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1171.5 "Rheognosis Petrine" Ability { id: "88C5", source: "Thaliak" }
1177.6 "--sync--" Ability { id: "88C6", source: "Thaliak" }
1191.7 "Rheognosis" Ability { id: "88C7", source: "Thaliak" }
1197.7 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1205.1 "Hieroglyphika 1" Ability { id: "88CF", source: "Thaliak" }
1225.1 "--sync--" Ability { id: "88D0", source: "Thaliak" }
1234.5 "Hieroglyphika 2" Ability { id: "88CF", source: "Thaliak" }
1254.5 "--sync--" Ability { id: "88D0", source: "Thaliak" }
1258.6 "Left Bank/Right Bank" Ability { id: ["8C2C", "8C2D"], source: "Thaliak" }
1264.7 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1272.9 label "thaliak-loop"
1272.9 "Tetraktys (cast)" Ability { id: "88C9", source: "Thaliak" }
1280.9 "Tetraktys 1" Ability { id: "88CA", source: "Thaliak" }
1283.5 "Tetraktys 2" #Ability { id: "88CA", source: "Thaliak" }
1285.9 "Tetraktys 3" #Ability { id: "88CA", source: "Thaliak" }
1288.3 "Tetraktys 4" #Ability { id: "88CB", source: "Thaliak" }
1290.7 "Tetraktys 5" #Ability { id: "88CB", source: "Thaliak" }
1293.1 "Tetraktys 6" #Ability { id: "88CB", source: "Thaliak" }
1297.1 "Tetraktuos Kosmos 1 (cast)" Ability { id: "88CC", source: "Thaliak" }
1306.0 "Tetraktuos Kosmos 1" Ability { id: "88CD", source: "Thaliak" }
1308.3 "Tetraktuos Kosmos 2 (cast)" Ability { id: "88CC", source: "Thaliak" }
1317.2 "Tetraktuos Kosmos 2" Ability { id: "88CD", source: "Thaliak" }
1331.6 "Rhyton" Ability { id: "88D6", source: "Thaliak" }
1337.7 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1344.9 "Rheognosis Petrine" Ability { id: "88C5", source: "Thaliak" }
1351.0 "--sync--" Ability { id: "88C6", source: "Thaliak" }
1365.1 "Rheognosis" Ability { id: "88C7", source: "Thaliak" }
1373.1 "Thlipsis" Ability { id: "88D8", source: "Thaliak" }
1379.2 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1386.5 "Hieroglyphika" Ability { id: "88CF", source: "Thaliak" }
1406.5 "--sync--" Ability { id: "88D0", source: "Thaliak" }
1410.5 "Left Bank/Right Bank" Ability { id: ["8C2C", "8C2D"], source: "Thaliak" }
1416.6 "Hydroptosis" Ability { id: "88D4", source: "Thaliak" }
1427.7 "Katarraktes" Ability { id: "88D1", source: "Thaliak" }
1433.9 "--middle--" Ability { id: "88DB", source: "Thaliak" }
1442.1 "Tetraktys (cast)" Ability { id: "88C9", source: "Thaliak" } window 40,40 forcejump "thaliak-loop"
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "116A" } window 10000,0
2007.1 "--sync--" StartsUsing { id: "880B", source: "Llymlaen" } window 10,10
2012.1 "Tempest" Ability { id: "880B", source: "Llymlaen" }
2023.2 "Seafoam Spiral/Wind Rose" Ability { id: ["880D", "880C"], source: "Llymlaen" }
2032.3 "Wind Rose/Seafoam Spiral" Ability { id: ["880C", "880D"], source: "Llymlaen" }
2041.6 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2049.4 "Navigator's Trident" Ability { id: "880E", source: "Llymlaen" }
2050.5 "Dire Straits 1" #Ability { id: ["880F", "8810"], source: "Llymlaen" }
2052.3 "Dire Straits 2" #Ability { id: ["880F", "8810"], source: "Llymlaen" }
2052.7 "--jump--" Ability { id: "8CCF", source: "Llymlaen" }
2060.9 "Navigator's Trident" Ability { id: "8811", source: "Llymlaen" }
2064.0 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2073.0 "Seafoam Spiral/Wind Rose" Ability { id: ["880D", "880C"], source: "Llymlaen" }
2084.0 "Surging Wave" Ability { id: "8812", source: "Llymlaen" }
2085.2 "Shockwave" Ability { id: "8814", source: "Llymlaen" }
2105.2 "Left Strait/Right Strait" Ability { id: ["8851", "8852"], source: "Llymlaen" }
2113.4 "Deep Dive" Ability { id: "8819", source: "Llymlaen" }
2122.6 "--sync--" StartsUsing { id: "881A", source: "Llymlaen" } window 20,20
2126.6 "Torrential Tridents" Ability { id: "881A", source: "Llymlaen" }
2129.4 "Landing 1" #Ability { id: "881B", source: "Trident" }
2130.4 "Landing 2" #Ability { id: "881B", source: "Trident" }
2131.4 "Landing 3" #Ability { id: "881B", source: "Trident" }
2132.4 "Landing 4" #Ability { id: "881B", source: "Trident" }
2133.4 "Landing 5" #Ability { id: "881B", source: "Trident" }
2134.4 "Landing 6" #Ability { id: "881B", source: "Trident" }
2142.4 "Landing 1" #Ability { id: "881C", source: "Trident" }
2143.4 "Landing 2" #Ability { id: "881C", source: "Trident" }
2144.4 "Landing 3" #Ability { id: "881C", source: "Trident" }
2145.4 "Landing 4" #Ability { id: "881C", source: "Trident" }
2146.4 "Landing 5" #Ability { id: "881C", source: "Trident" }
2147.4 "Landing 6" #Ability { id: "881C", source: "Trident" }
2147.8 "Stormy Seas" Ability { id: "881D", source: "Llymlaen" }
2152.6 "Stormwhorl 1" #Ability { id: "881E", source: "Llymlaen" }
2154.6 "Stormwhorl 2" #Ability { id: "881E", source: "Llymlaen" }
2156.6 "Stormwhorl 3" #Ability { id: "881E", source: "Llymlaen" }
2157.6 "Stormwinds" Ability { id: "881F", source: "Llymlaen" }
2166.0 "--jump--" Ability { id: "8809", source: "Llymlaen" }
2171.3 "Denizens of the Deep" Ability { id: "8820", source: "Llymlaen" }
2178.2 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2185.3 "Wind Rose" Ability { id: "880C", source: "Llymlaen" }
2185.4 "Serpents' Tide 1" Ability { id: ["8828", "8829"], source: "Thalaos" }
2196.5 "Serpents' Tide 2" Ability { id: ["8828", "8829"], source: "Thalaos" }
2201.3 "  /Right Strait" Ability { id: ["8851", "8852"], source: "Llymlaen" }
2207.4 "Serpents' Tide 3" Ability { id: ["8828", "8829"], source: "Thalaos" }
2212.0 "Maelstrom" Ability { id: "882A", source: "Llymlaen" }
2213.3 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2217.3 "--sync--" Ability { id: "8824", source: "Llymlaen" }
2220.3 "Godsbane" Ability { id: "8821", source: "Llymlaen" }
2230.5 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2238.3 label "llymlaen-loop"
2238.3 "Navigator's Trident" Ability { id: "880E", source: "Llymlaen" }
2239.3 "Dire Straits 1" #Ability { id: ["880F", "8810"], source: "Llymlaen" }
2241.1 "Dire Straits 2" #Ability { id: ["880F", "8810"], source: "Llymlaen" }
2241.5 "--jump--" Ability { id: "8CCF", source: "Llymlaen" }
2249.7 "Navigator's Trident" Ability { id: "8811", source: "Llymlaen" }
2250.8 "Serpents' Tide" Ability { id: ["8828", "8829"], source: "Thalaos" }
2252.8 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2261.8 "Seafoam Spiral/Wind Rose" Ability { id: ["880D", "880C"], source: "Llymlaen" }
2272.8 "Surging Wave" Ability { id: "8812", source: "Llymlaen" }
2274.0 "Shockwave" Ability { id: "8814", source: "Llymlaen" }
2281.9 "--sync--" Ability { id: "8815", source: "Llymlaen" }
2282.1 "To the Last 1" #Ability { id: "8817", source: "Llymlaen" }
2284.1 "To the Last 2" #Ability { id: "8817", source: "Llymlaen" }
2286.2 "To the Last 3" #Ability { id: "8817", source: "Llymlaen" }
2294.3 "Left Strait/Right Strait" Ability { id: ["8851", "8852"], source: "Llymlaen" }
2297.4 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2304.6 "Hard Water 1" Ability { id: "8835", source: "Perykos" }
2306.6 "Hard Water 2" Ability { id: "8836", source: "Thalaos" }
2308.5 "Deep Dive 3" Ability { id: "8834", source: "Llymlaen" }
2314.7 "--sync--" StartsUsing { id: "881A", source: "Llymlaen" } window 20,20
2318.7 "Torrential Tridents" Ability { id: "881A", source: "Llymlaen" }
2321.5 "Landing 1" #Ability { id: "881B", source: "Trident" }
2322.5 "Landing 2" #Ability { id: "881B", source: "Trident" }
2323.5 "Landing 3" #Ability { id: "881B", source: "Trident" }
2324.5 "Landing 4" #Ability { id: "881B", source: "Trident" }
2325.5 "Landing 5" #Ability { id: "881B", source: "Trident" }
2326.5 "Landing 6" #Ability { id: "881B", source: "Trident" }
2336.5 "Landing 1" #Ability { id: "881C", source: "Trident" }
2337.5 "Landing 2" #Ability { id: "881C", source: "Trident" }
2338.5 "Landing 3" #Ability { id: "881C", source: "Trident" }
2339.5 "Landing 4" #Ability { id: "881C", source: "Trident" }
2340.5 "Landing 5" #Ability { id: "881C", source: "Trident" }
2340.9 "Stormy Seas" Ability { id: "881D", source: "Llymlaen" }
2341.3 "Landing 6" #Ability { id: "881C", source: "Trident" }
2345.5 "Stormwhorl 1" #Ability { id: "881E", source: "Llymlaen" }
2347.5 "Stormwhorl 2" #Ability { id: "881E", source: "Llymlaen" }
2349.5 "Stormwhorl 3" #Ability { id: "881E", source: "Llymlaen" }
2350.7 "Stormwinds" Ability { id: "881F", source: "Llymlaen" }
2355.0 "Serpents' Tide" Ability { id: "8829", source: "Thalaos" }
2359.6 "Maelstrom" Ability { id: "882A", source: "Llymlaen" }
2363.9 "Seafoam Spiral/Wind Rose" Ability { id: ["880D", "880C"], source: "Llymlaen" }
2366.0 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2370.0 "--sync--" Ability { id: "8824", source: "Llymlaen" }
2373.0 "Godsbane" Ability { id: "8821", source: "Llymlaen" }
2392.2 "Seafoam Spiral/Wind Rose" Ability { id: ["880D", "880C"], source: "Llymlaen" }
2394.3 "Stormy Seas" Ability { id: "881D", source: "Llymlaen" }
2399.1 "Stormwhorl 1" #Ability { id: "881E", source: "Llymlaen" }
2401.1 "Stormwhorl 2" #Ability { id: "881E", source: "Llymlaen" }
2403.1 "Stormwhorl 3" #Ability { id: "881E", source: "Llymlaen" }
2404.1 "Stormwinds" #Ability { id: "881F", source: "Llymlaen" }
2410.4 "Left Strait/Right Strait" Ability { id: ["8851", "8852"], source: "Llymlaen" }
2421.5 "Tempest" Ability { id: "880B", source: "Llymlaen" }
2431.8 "--middle--" Ability { id: "8809", source: "Llymlaen" }
2439.6 "Navigator's Trident" Ability { id: "880E", source: "Llymlaen" } window 40,40 forcejump "llymlaen-loop"
3000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "116B" } window 10000,0
3010.0 "--sync--" Ability { id: "8999", source: "Oschon" } window 10,10
3014.0 "Sudden Downpour" Ability { id: "8999", source: "Oschon" }
3018.1 "--middle--" Ability { id: "8998", source: "Oschon" }
3019.3 "--sync--" Ability { id: "882F", source: "Oschon" }
3025.3 "--sync--" Ability { id: "898E", source: "Oschon" }
3028.9 "Trek Shot" Ability { id: "8C44", source: "Oschon" }
3033.6 "--middle--" Ability { id: "8998", source: "Oschon" }
3037.7 "Reproduce" Ability { id: "8989", source: "Oschon" }
3040.7 "--sync--" Ability { id: ["8830", "8831"], source: "Oschon" }
3047.7 "--sync--" Ability { id: ["898A", "898B"], source: "Oschon's Avatar" }
3053.8 "Swinging Draw" Ability { id: "898C", source: "Oschon's Avatar" }
3054.9 "--middle--" Ability { id: "8998", source: "Oschon" }
3059.2 "Reproduce" Ability { id: "8989", source: "Oschon" }
3062.2 "--sync--" Ability { id: ["8830", "8831"], source: "Oschon" }
3069.2 "--sync--" Ability { id: ["898A", "898B"], source: "Oschon's Avatar" }
3075.3 "Swinging Draw x2" Ability { id: "898C", source: "Oschon's Avatar" }
3076.4 "--middle--" Ability { id: "8998", source: "Oschon" }
3082.0 "Flinted Foehn x6" Ability { id: "89A3", source: "Oschon" } duration 5.6
3094.2 "Soaring Minuet" Ability { id: "8D0E", source: "Oschon" }
3101.3 "The Arrow" Ability { id: "899B", source: "Oschon" }
3109.4 label "oschon-p1-loop"
3109.4 "Reproduce" Ability { id: "8989", source: "Oschon" }
3112.4 "--sync--" Ability { id: ["8830", "8831"], source: "Oschon" }
3119.4 "--sync--" Ability { id: ["898A", "898B"], source: "Oschon's Avatar" }
3125.5 "Swinging Draw x2" Ability { id: "898C", source: "Oschon's Avatar" }
3129.5 "Sudden Downpour" Ability { id: "8999", source: "Oschon" }
3133.6 "--middle--" Ability { id: "8998", source: "Oschon" }
3137.9 "Downhill (cast)" Ability { id: "899F", source: "Oschon" }
3145.0 "Climbing Shot" Ability { id: ["8990", "8991", "8992", "8993"], source: "Oschon" }
3146.8 "Downhill" Ability { id: "89A1", source: "Oschon" }
3153.1 "Soaring Minuet" Ability { id: "8994", source: "Oschon" }
3160.8 "Flinted Foehn x6" Ability { id: "89A3", source: "Oschon" } duration 5.6
3168.1 "--sync--" Ability { id: ["882E", "882F"], source: "Oschon" }
3174.1 "--sync--" Ability { id: ["898D", "898E"], source: "Oschon" }
3177.7 "Trek Shot" Ability { id: ["898F", "8C44"], source: "Oschon" }
3184.4 "Sudden Downpour 1" Ability { id: "8999", source: "Oschon" }
3190.5 "Sudden Downpour 2" Ability { id: "8999", source: "Oschon" }
3197.7 "--middle--" Ability { id: "8998", source: "Oschon" }
3202.0 "Reproduce" Ability { id: "8989", source: "Oschon" } window 40,40 forcejump "oschon-p1-loop"
3493.6 "--middle--" Ability { id: "8998", source: "Oschon" }
3500.0 "--sync--" StartsUsing { id: "89A7", source: "Oschon" } window 500,0
3505.0 "Lofty Peaks" Ability { id: "89A7", source: "Oschon" }
3505.0 "--untargetable--"
3506.0 "Moving Mountains 1" #Ability { id: "8CE3", source: "Oschon" }
3507.6 "Moving Mountains 2" #Ability { id: "8CE3", source: "Oschon" }
3509.2 "Moving Mountains 3" #Ability { id: "8CE3", source: "Oschon" }
3513.1 "Peak Peril" Ability { id: "8CE4", source: "Oschon" }
3528.9 "Shockwave" Ability { id: "89A8", source: "Oschon" }
3530.9 "--targetable--"
3544.0 "Piton Pull 1" Ability { id: ["89A9", "89AA"], source: "Oschon" }
3556.1 "Piton Pull 2" Ability { id: ["89A9", "89AA"], source: "Oschon" }
3568.2 "Altitude" Ability { id: "89AF", source: "Oschon" }
3578.9 "Flinted Foehn x6" Ability { id: "89A4", source: "Oschon" } duration 5.6
3595.1 "Wandering Shot 1" Ability { id: ["8CF6", "8CF7"], source: "Oschon" }
3598.8 "Great Whirlwind 1" Ability { id: "89AE", source: "Oschon" }
3609.4 "Wandering Shot 2" Ability { id: ["8CF6", "8CF7"], source: "Oschon" }
3613.1 "Great Whirlwind 2" Ability { id: "89AE", source: "Oschon" }
3622.5 "The Arrow" Ability { id: "899C", source: "Oschon" }
3631.7 label "oschon-p2-loop"
3631.7 "Arrow Trail" Ability { id: "89B2", source: "Oschon" } duration 18
3642.9 "Downhill 1" Ability { id: "8C45", source: "Oschon" }
3646.9 "Downhill 2" Ability { id: "8C45", source: "Oschon" }
3650.9 "Downhill 3" Ability { id: "8C45", source: "Oschon" }
3657.9 "Piton Pull" Ability { id: ["89A9", "89AA"], source: "Oschon" }
3668.1 "Downhill (cast)" Ability { id: "89A0", source: "Oschon" }
3681.2 "Wandering Volley" Ability { id: ["89AC", "89AD"], source: "Oschon" }
3682.4 "Downhill" Ability { id: "89A2", source: "Oschon" }
3684.7 "Great Whirlwind" Ability { id: "89AE", source: "Oschon" }
3692.1 "Piton Pull" Ability { id: ["89A9", "89AA"], source: "Oschon" }
3702.6 "Flinted Foehn x6" Ability { id: "89A4", source: "Oschon" } duration 5.6
3715.6 "The Arrow" Ability { id: "899C", source: "Oschon" }
3724.7 "Altitude" Ability { id: "89AF", source: "Oschon" }
3736.8 "Sudden Downpour 1" Ability { id: "899A", source: "Oschon" }
3746.9 "Sudden Downpour 2" Ability { id: "899A", source: "Oschon" }
3758.1 "Arrow Trail" Ability { id: "89B2", source: "Oschon" } window 40,40 forcejump "oschon-p2-loop"
4000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "116D" } window 10000,0
4009.6 "--sync--" StartsUsing { id: "8A03", source: "Eulogia" } window 10,10
4014.6 "Dawn of Time" Ability { id: "8A03", source: "Eulogia" }
4019.9 "--sync--" Ability { id: "8A02", source: "Eulogia" }
4022.0 "--sync--" Ability { id: "8A08", source: "Eulogia" }
4031.4 "First Form" Ability { id: ["8A0A", "8A0D", "8A10"], source: "Eulogia" }
4038.5 "Second Form" Ability { id: ["8A0B", "8A0E", "8A11"], source: "Eulogia" }
4045.6 "Third Form" Ability { id: ["8A0C", "8A0F", "8A12"], source: "Eulogia" }
4049.7 "--sync--" Ability { id: "8A16", source: "Eulogia" }
4049.9 "Quintessence 1" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4053.6 "Quintessence 2" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4057.2 "Quintessence 3" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4071.5 "--sync--" Ability { id: "8A02", source: "Eulogia" }
4073.7 "--sync--" Ability { id: "8A08", source: "Eulogia" }
4083.1 "First Form" Ability { id: ["8A0A", "8A0D", "8A10"], source: "Eulogia" }
4090.3 "Second Form" Ability { id: ["8A0B", "8A0E", "8A11"], source: "Eulogia" }
4097.4 "Third Form" Ability { id: ["8A0C", "8A0F", "8A12"], source: "Eulogia" }
4101.5 "--sync--" Ability { id: "8A16", source: "Eulogia" }
4101.7 "Quintessence 1" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4105.4 "Quintessence 2" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4109.0 "Quintessence 3" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4122.0 "Sunbeam" Ability { id: "8A00", source: "Eulogia" }
4128.2 "--middle--" Ability { id: "8A02", source: "Eulogia" }
4137.4 "The Whorl" Ability { id: "8A2F", source: "Eulogia" }
4144.5 "Love's Light" Ability { id: "8A30", source: "Eulogia" }
4152.6 "Full Bright" Ability { id: "8A31", source: "Eulogia" }
4163.7 "First Blush 1" Ability { id: "8A33", source: "Eulogia" }
4165.7 "First Blush 2" Ability { id: "8A34", source: "Eulogia" }
4167.7 "First Blush 3" Ability { id: "8A35", source: "Eulogia" }
4169.7 "First Blush 4" Ability { id: "8A36", source: "Eulogia" }
4172.7 "Solar Fans" Ability { id: "8A3B", source: "Eulogia" }
4175.8 "Radiant Rhythm 1" #Ability { id: "8A3D", source: "Eulogia" }
4177.9 "Radiant Rhythm 2" #Ability { id: "8A3D", source: "Eulogia" }
4180.0 "Radiant Rhythm 3" #Ability { id: "8A3D", source: "Eulogia" }
4182.1 "Radiant Rhythm 4" #Ability { id: "8A3D", source: "Eulogia" }
4187.6 "Radiant Finish" Ability { id: "8A40", source: "Eulogia" }
4193.7 "Hydrostasis (cast)" Ability { id: "8A37", source: "Eulogia" }
4201.7 "Time and Tide" Ability { id: "8A32", source: "Eulogia" }
4204.6 "Hydrostasis 3" Ability { id: "8A38", source: "Eulogia" }
4207.6 "Hydrostasis 1" Ability { id: "8A39", source: "Eulogia" }
4210.6 "Hydrostasis 2" Ability { id: "8A3A", source: "Eulogia" }
4218.9 "Destructive Bolt" Ability { id: "8CEC", source: "Eulogia" }
4223.0 "--middle--" Ability { id: "8A02", source: "Eulogia" }
4230.3 "Hieroglyphika" Ability { id: "8A43", source: "Eulogia" }
4247.4 "--sync--" Ability { id: "8A44", source: "Eulogia" }
4252.2 "Hand of the Destroyer" Ability { id: ["8A47", "8A48"], source: "Eulogia" }
4256.3 "--middle--" Ability { id: "8A02", source: "Eulogia" }
4261.4 "Matron's Breath" Ability { id: "8A4B", source: "Eulogia" }
4276.5 "Blueblossoms/Giltblossoms 1" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
4280.1 "Blueblossoms/Giltblossoms 2" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
4283.7 "Blueblossoms/Giltblossoms 3" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
4287.3 "Blueblossoms/Giltblossoms 4" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
4290.7 "Torrential Tridents" Ability { id: "8A4E", source: "Eulogia" }
4291.6 "Landing 1" #Ability { id: "8A4F", source: "Trident" }
4292.7 "Landing 2" #Ability { id: "8A4F", source: "Trident" }
4293.8 "Landing 3" #Ability { id: "8A4F", source: "Trident" }
4294.9 "Landing 4" #Ability { id: "8A4F", source: "Trident" }
4295.9 "Landing 5" #Ability { id: "8A4F", source: "Trident" }
4297.0 "Landing 6" #Ability { id: "8A4F", source: "Trident" }
4305.1 "Lightning Bolt 1" #Ability { id: "8A50", source: "Trident" }
4306.1 "Lightning Bolt 2" #Ability { id: "8A50", source: "Trident" }
4307.1 "Lightning Bolt 3" #Ability { id: "8A50", source: "Trident" }
4308.1 "Lightning Bolt 4" #Ability { id: "8A50", source: "Trident" }
4309.1 "Lightning Bolt 5" #Ability { id: "8A50", source: "Trident" }
4310.1 "Lightning Bolt 6" #Ability { id: "8A50", source: "Trident" }
4316.7 "Destructive Bolt" Ability { id: "8CEC", source: "Eulogia" }
4327.1 "Byregot's Strike" Ability { id: "8A52", source: "Eulogia" }
4334.0 "Thousandfold Thrust" Ability { id: ["8A57", "8A58"], source: "Eulogia" } duration 5.4
4343.0 "--middle--" Ability { id: "8A02", source: "Eulogia" }
4350.2 "As Above, So Below" Ability { id: ["8A5B", "8A5C"], source: "Eulogia" }
4362.3 "Climbing Shot" Ability { id: ["8D0A", "8D0B"], source: "Eulogia" }
4372.8 "Soaring Minuet" Ability { id: "8A69", source: "Eulogia" }
4377.1 "--middle--" Ability { id: "8A08", source: "Eulogia" }
4382.9 "The Builder's Art" Ability { id: "8A22", source: "Eulogia" }
4384.5 "The Destroyer's Might" Ability { id: "8A23", source: "Eulogia" }
4386.1 "The Warden's Radiance" Ability { id: "8A24", source: "Eulogia" }
4387.5 "The Traders' Equity" Ability { id: "8A25", source: "Eulogia" }
4389.1 "The Matron's Plenty" Ability { id: "8A26", source: "Eulogia" }
4390.7 "The Keeper's Gravity" Ability { id: "8A27", source: "Eulogia" }
4392.1 "The Fury's Ambition" Ability { id: "8A28", source: "Eulogia" }
4393.7 "The Lover's Devotion" Ability { id: "8A29", source: "Eulogia" }
4395.3 "The Scholar's Wisdom" Ability { id: "8A2A", source: "Eulogia" }
4396.7 "The Spinner's Cunning" Ability { id: "8A2B", source: "Eulogia" }
4398.3 "The Navigator's Command" Ability { id: "8A2D", source: "Eulogia" }
4399.9 "The Wanderer's Whimsy" Ability { id: "8A2E", source: "Eulogia" }
4402.2 "Eudaimon Eorzea" Ability { id: "8A2C", source: "Eulogia" }
4418.0 "--sync--" Ability { id: "8A02", source: "Eulogia" }
4420.3 label "Quintessence"
4420.3 "--sync--" Ability { id: "8A08", source: "Eulogia" }
4429.7 "First Form" Ability { id: ["8A0A", "8A0D", "8A10"], source: "Eulogia" }
4436.9 "Second Form" Ability { id: ["8A0B", "8A0E", "8A11"], source: "Eulogia" }
4444.1 "Third Form" Ability { id: ["8A0C", "8A0F", "8A12"], source: "Eulogia" }
4448.2 "--sync--" Ability { id: "8A16", source: "Eulogia" }
4448.4 "Quintessence 1" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4452.1 "Quintessence 2" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4455.7 "Quintessence 3" Ability { id: ["8A17", "8A18", "8A19"], source: "Eulogia" }
4468.5 "Sunbeam" Ability { id: "8A00", source: "Eulogia" }
4476.9 "--middle--" Ability { id: "8A02", source: "Eulogia" }
4486.2 "The Whorl" Ability { id: "8A2F", source: "Eulogia" }
4400.0 "--sync--" StartsUsing { id: "8A3B", source: "Eulogia" } window 0,10000 jump "Solar Fans"
4400.0 "--sync--" StartsUsing { id: "8A4B", source: "Eulogia" } window 0,10000 jump "Matron's Breath"
4400.0 "--sync--" StartsUsing { id: ["8A5B", "8A5C"], source: "Eulogia" } window 0,10000 jump "As Above, So Below"
4400.0 "--sync--" StartsUsing { id: "8A4E", source: "Eulogia" } window 0,10000 jump "Torrential Tridents"
4400.0 "--sync--" StartsUsing { id: "8A30", source: "Eulogia" } window 0,10000 jump "Love's Light"
4400.0 "--sync--" StartsUsing { id: "8A43", source: "Eulogia" } window 0,10000 jump "Hieroglyphika"
4400.0 "--sync--" StartsUsing { id: "8A37", source: "Eulogia" } window 0,10000 jump "Hydrostasis"
4400.0 "--sync--" StartsUsing { id: "8A52", source: "Eulogia" } window 0,10000 jump "Byregot's Strike"
4400.0 "--sync--" Ability { id: "8A08", source: "Eulogia" } window 0,10000 jump "Quintessence"
5000.0 label "Solar Fans"
5000.0 "--sync--" StartsUsing { id: "8A3B", source: "Eulogia" }
5003.0 "Solar Fans" Ability { id: "8A3B", source: "Eulogia" }
5006.1 "Radiant Rhythm 1" #Ability { id: "8A3D", source: "Eulogia" }
5008.2 "Radiant Rhythm 2" #Ability { id: "8A3D", source: "Eulogia" }
5010.3 "Radiant Rhythm 3" #Ability { id: "8A3D", source: "Eulogia" }
5012.4 "Radiant Rhythm 4" #Ability { id: "8A3D", source: "Eulogia" }
5017.8 "Radiant Finish" Ability { id: "8A40", source: "Eulogia" }
5100.0 label "Matron's Breath"
5100.0 "--sync--"StartsUsing { id: "8A4B", source: "Eulogia" }
5103.0 "Matron's Breath" Ability { id: "8A4B", source: "Eulogia" }
5118.1 "Blueblossoms/Giltblossoms 1" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
5121.7 "Blueblossoms/Giltblossoms 2" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
5125.3 "Blueblossoms/Giltblossoms 3" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
5128.9 "Blueblossoms/Giltblossoms 4" Ability { id: ["8A4C", "8A4D"], source: "Eulogia" }
5200.0 label "As Above, So Below"
5200.0 "--sync--" StartsUsing { id: ["8A5B", "8A5C"], source: "Eulogia" }
5205.0 "As Above, So Below" Ability { id: ["8A5B", "8A5C"], source: "Eulogia" }
5217.1 "Climbing Shot" Ability { id: ["8D0A", "8D0B"], source: "Eulogia" }
5227.4 "Soaring Minuet" Ability { id: "8A69", source: "Eulogia" }
5237.6 "Destructive Bolt" Ability { id: "8CEC", source: "Eulogia" }
5300.0 label "Torrential Tridents"
5300.0 "--sync--" StartsUsing { id: "8A4E", source: "Eulogia" }
5302.0 "Torrential Tridents" Ability { id: "8A4E", source: "Eulogia" }
5302.9 "Landing 1" #Ability { id: "8A4F", source: "Trident" }
5304.0 "Landing 2" #Ability { id: "8A4F", source: "Trident" }
5305.1 "Landing 3" #Ability { id: "8A4F", source: "Trident" }
5306.2 "Landing 4" #Ability { id: "8A4F", source: "Trident" }
5307.2 "Landing 5" #Ability { id: "8A4F", source: "Trident" }
5308.3 "Landing 6" #Ability { id: "8A4F", source: "Trident" }
5316.4 "Lightning Bolt 1" #Ability { id: "8A50", source: "Trident" }
5317.4 "Lightning Bolt 2" #Ability { id: "8A50", source: "Trident" }
5318.4 "Lightning Bolt 3" #Ability { id: "8A50", source: "Trident" }
5319.4 "Lightning Bolt 4" #Ability { id: "8A50", source: "Trident" }
5320.4 "Lightning Bolt 5" #Ability { id: "8A50", source: "Trident" }
5321.4 "Lightning Bolt 6" #Ability { id: "8A50", source: "Trident" }
5400.0 label "Love's Light"
5400.0 "--sync--" StartsUsing { id: "8A30", source: "Eulogia" }
5404.0 "Love's Light" Ability { id: "8A30", source: "Eulogia" }
5412.1 "Full Bright" Ability { id: "8A31", source: "Eulogia" }
5423.2 "First Blush 1" Ability { id: "8A33", source: "Eulogia" }
5425.2 "First Blush 2" Ability { id: "8A34", source: "Eulogia" }
5427.2 "First Blush 3" Ability { id: "8A35", source: "Eulogia" }
5429.2 "First Blush 4" Ability { id: "8A36", source: "Eulogia" }
5500.0 label "Hieroglyphika"
5500.0 "--sync--" StartsUsing { id: "8A43", source: "Eulogia" }
5505.0 "Hieroglyphika" Ability { id: "8A43", source: "Eulogia" }
5522.1 "--sync--" Ability { id: "8A44", source: "Eulogia" }
5526.8 "Hand of the Destroyer" Ability { id: ["8A47", "8A48"], source: "Eulogia" }
5537.9 "Destructive Bolt" Ability { id: "8CEC", source: "Eulogia" }
5600.0 label "Hydrostasis"
5600.0 "--sync--" Ability { id: "8A37", source: "Eulogia" }
5604.0 "Hydrostasis" Ability { id: "8A37", source: "Eulogia" }
5612.0 "Time and Tide" Ability { id: "8A32", source: "Eulogia" }
5614.9 "Hydrostasis 3" Ability { id: "8A38", source: "Eulogia" }
5617.9 "Hydrostasis 1" Ability { id: "8A39", source: "Eulogia" }
5620.9 "Hydrostasis 2" Ability { id: "8A3A", source: "Eulogia" }
5700.0 label "Byregot's Strike"
5700.0 "--sync--" Ability { id: "8A52", source: "Eulogia" }
5706.0 "Byregot's Strike" Ability { id: "8A52", source: "Eulogia" }
5712.9 "Thousandfold Thrust" Ability { id: ["8A57", "8A58"], source: "Eulogia" } duration 5.4
5727.1 "Destructive Bolt" Ability { id: "8CEC", source: "Eulogia" }`);__add("06-ew/alliance/thaleia.ts",thaleia_default);})();
