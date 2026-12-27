(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"CinderDrift",zoneId:zone_id_default.CinderDrift,timelineFile:"ruby_weapon.txt",timelineTriggers:[{id:"Ruby Magitek Meteor Behind",regex:/Magitek Meteor/,beforeSeconds:4,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hide Behind Meteor",de:"Hinter Meteor verstecken",fr:"Cachez-vous derrière le météore",ja:"コメットの後ろへ",cn:"躲在陨石后",ko:"운석 뒤에 숨기",tc:"躲在隕石後"}}},{id:"Ruby Magitek Meteor Away",regex:/Burst/,beforeSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away From Meteor",de:"Weg vom Meteor",fr:"Éloignez-vous du météore",ja:"コメットから離れる",cn:"远离陨石",ko:"운석에게서 멀어지기",tc:"遠離隕石"}}}],triggers:[{id:"Ruby Optimized Ultima",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AA8",capture:!1},response:Responses.aoe()},{id:"Ruby Stamp",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AC7"},response:Responses.tankBuster()},{id:"Ruby Undermine",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4A97",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from Lines",de:"Weg von den Linien",fr:"Éloignez-vous des sillons",ja:"線から離れる",cn:"远离线",ko:"선 피하기",tc:"遠離線"}}},{id:"Ruby Liquefaction",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4A96",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get On Lines",de:"Auf die Linien gehen",fr:"Allez sur les sillons",ja:"線の上へ",cn:"踩在线上",ko:"선 위로 올라가기",tc:"踩在線上"}}},{id:"Ruby Ruby Ray",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AC6",capture:!1},response:Responses.awayFromFront()},{id:"Ruby High-Powered Homing Lasers You",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AC5"},condition:conditions_default.targetIsYou(),response:Responses.stackMarkerOn()},{id:"Ruby High-Powered Homing Lasers",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AC5"},condition:conditions_default.targetIsNotYou(),suppressSeconds:1,response:Responses.stackMarker("info")},{id:"Ruby Dynamics",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AA0",capture:!1},response:Responses.getUnder()},{id:"Ruby Homing Laser",type:"HeadMarker",netRegex:{id:"008B"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Ruby Optimized Ultima Enrage",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AA9",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Enrage!",de:"Finalangriff!",fr:"Enrage !",ja:"時間切れ！",cn:"狂暴",ko:"전멸기!",tc:"狂暴!"}}},{id:"Ruby Meteor Stream",type:"HeadMarker",netRegex:{id:"00E0"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Ruby Ruby Claw",type:"StartsUsing",netRegex:{source:"Raven's Image",id:"4ABF"},condition:(data,matches)=>{if(data.role==="dps"&&data.job!=="BLU")return!1;let myColor=data.colors?.[data.me];return myColor!==void 0&&myColor===data.colors?.[matches.target]},suppressSeconds:1,response:Responses.tankBuster()},{id:"Ruby Bradamante",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid meteors with laser",de:"Meteore mit Laser vermeiden",fr:"Évitez les météores avec votre laser",ja:"レザーを避ける",cn:"避开陨石方向引导激光",ko:"레이저 대상자 - 탱커 피하기",tc:"避開隕石方向引導雷射"}}},{id:"Ruby Outrage",type:"StartsUsing",netRegex:{source:"The Ruby Weapon",id:"4AC8",capture:!1},response:Responses.aoe()}],timelineReplace:[{locale:"de",replaceSync:{"The Ruby Weapon":"Rubin-Waffe","Raven's Image":"Naels Trugbild",Comet:"Komet"},replaceText:{Undermine:"Untergraben",Stamp:"Zerstampfen","Spike Of Flame":"Flammenstachel","Ruby Ray":"Rubin-Strahl","Ruby Dynamics":"Rubin-Dynamo",Ravensflight:"Flug des Raben",Ravensclaw:"Rabenklauen","Optimized Ultima":"Ultima-System","Mark II Magitek Comet":"Magitek-Komet Stufe II","Magitek Meteor":"Magitek-Meteor","(?<! )Magitek Comet":"Magitek-Komet",Liquefaction:"Verflüssigen","(?<! )Homing Lasers":"Leitlaser","High-Powered Homing Lasers":"Hochenergie-Leitlaser",Helicoclaw:"Spiralklauen",Flexiclaw:"Flex-Klauen","Meteor Project":"Projekt Meteor","Negative Personae":"Persona Negativa","Meteor Stream":"Meteorflug","Ruby Claw":"Rubin-Klauen","Dalamud Impact":"Dalamud-Sturz",Outrage:"Empörung",Landing:"Einschlag",Burst:"Explosion",Bradamante:"Bradamante","--cutscene--":"--Zwischensequenz--"}},{locale:"fr",replaceSync:{Comet:"Comète","Raven's Image":"Spectre De Nael","The Ruby Weapon":"Arme Rubis"},replaceText:{"\\?":" ?","--cutscene--":"--cinématique--",Undermine:"Griffe souterraine",Stamp:"Piétinement sévère","Spike Of Flame":"Explosion de feu","Ruby Ray":"Rayon rubis","Ruby Dynamics":"Générateur rubis","Ruby Claw":"Griffe rubis",Ravensflight:"Vol du rapace",Ravensclaw:"Griffes du rapace",Outrage:"Indignation","Optimized Ultima":"Ultima magitek","Negative Personae":"Ipséité négative","Meteor Stream":"Rayon météore","Meteor Project":"Projet Météore","Mark II Magitek Comet":"Comète magitek II","Magitek Meteor":"Météore magitek","(?<! )Magitek Comet":"Comète magitek",Landing:"Chute de Météore",Liquefaction:"Sables mouvants","(?<! )Homing Lasers":"Lasers autoguidés","High-Powered Homing Lasers":"Lasers autoguidés surpuissants",Helicoclaw:"Héliogriffes",Flexiclaw:"Flexigriffes","Dalamud Impact":"Impact de Dalamud",Burst:"Éclats cosmique",Bradamante:"Bradamante"}},{locale:"ja",replaceSync:{"The Ruby Weapon":"ルビーウェポン","Raven's Image":"ネールの幻影",Comet:"コメット"},replaceText:{"--cutscene--":"--カットシン--",Undermine:"クローマイン",Stamp:"ストンピング","Spike Of Flame":"爆炎","Ruby Ray":"ルビーレイ","Ruby Dynamics":"ルビーダイナモ",Ravensflight:"レイヴェンダイブ",Ravensclaw:"レイヴェンクロー","Optimized Ultima":"魔導アルテマ",Liquefaction:"リクェファクション","(?<! )Homing Lasers":"誘導レーザー","High-Powered Homing Lasers":"高出力誘導レーザー",Helicoclaw:"スパイラルクロー",Flexiclaw:"フレキシブルクロー","Meteor Project":"メテオ計劃","Negative Personae":"ネガティブペルソナ","Meteor Stream":"メテオストリーム","Ruby Claw":"ルビークロー","Dalamud Impact":"ダラガブインパクト","Magitek Comet":"魔導コメット",Landing:"落着","Magitek Meteor":"魔導メテオ",Burst:"飛散",Bradamante:"ブラダマンテ",Outrage:"アウトレイジ"}},{locale:"cn",replaceSync:{"The Ruby Weapon":"红宝石神兵","Raven's Image":"奈尔的幻影",Comet:"彗星"},replaceText:{"--cutscene--":"--过场动画--",Stamp:"重踏","Optimized Ultima":"魔导究极",Flexiclaw:"潜地爪",Ravensclaw:"凶鸟爪","Spike Of Flame":"爆炎柱","Liqu[ei]faction":"地面液化","Ruby Ray":"红宝石射线",Helicoclaw:"螺旋爪","High-Powered Homing Lasers":"高功率诱导射线",Ravensflight:"凶鸟冲","(?<! )Homing Lasers":"诱导射线","Ruby Dynamics":"红宝石电圈",Undermine:"掘地雷","Meteor Project":"陨石计划","Negative Personae":"消极人格","Meteor Stream":"陨石流","Ruby Claw":"红宝石之爪","Dalamud Impact":"卫月冲击","(?<! )Magitek Comet":"魔导彗星",Landing:"落地","Magitek Meteor":"魔导陨石",Burst:"飞散","Mark II Magitek Comet":"魔导彗星II",Bradamante:"布拉达曼特",Outrage:"震怒"}},{locale:"tc",replaceSync:{"The Ruby Weapon":"紅寶石武器","Raven's Image":"奈爾的幻影",Comet:"隕星"},replaceText:{"--cutscene--":"--過場動畫--",Stamp:"踐踏","Optimized Ultima":"魔導究極",Flexiclaw:"潛地爪",Ravensclaw:"凶鳥爪","Spike Of Flame":"大火焰柱","Liqu[ei]faction":"地面液化","Ruby Ray":"紅寶石射線",Helicoclaw:"螺旋爪","High-Powered Homing Lasers":"高功率誘導射線",Ravensflight:"凶鳥衝","(?<! )Homing Lasers":"誘導射線","Ruby Dynamics":"紅寶石電圈",Undermine:"掘地雷","Meteor Project":"隕石計畫","Negative Personae":"消極人格","Meteor Stream":"隕石流","Ruby Claw":"紅寶石之爪","Dalamud Impact":"衛月衝擊","(?<! )Magitek Comet":"魔導隕星",Landing:"落地","Magitek Meteor":"魔導隕石",Burst:"飛散","Mark II Magitek Comet":"魔導隕星II",Bradamante:"布拉達曼特",Outrage:"震怒"}},{locale:"ko",replaceSync:{"The Ruby Weapon":"루비 웨폰","Raven's Image":"넬의 환영",Comet:"혜성"},replaceText:{"--cutscene--":"--컷신--",Stamp:"발구름","Optimized Ultima":"마도 알테마",Flexiclaw:"가변 발톱",Ravensclaw:"흉조 발톱","Spike Of Flame":"폭염","Liqu[ei]faction":"융해","Ruby Ray":"루비 광선",Helicoclaw:"나선 발톱","High-Powered Homing Lasers":"고출력 유도 레이저",Ravensflight:"흉조 돌진","(?<! )Homing Lasers":"유도 레이저","Ruby Dynamics":"루비의 원동력",Undermine:"발톱 지뢰","Meteor Project":"메테오 계획","Negative Personae":"부정적 페르소나","Meteor Stream":"유성 폭풍","Ruby Claw":"루비 발톱","Dalamud Impact":"달라가브 낙하","(?<! )Magitek Comet":"마도 혜성",Landing:"경착륙","Magitek Meteor":"마도 메테오",Burst:"산산조각","Mark II Magitek Comet":"마도 혜성 2",Bradamante:"브라다만테",Outrage:"격노"}}]},ruby_weapon_default=triggerSet;__add("05-shb/trial/ruby_weapon.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start"
2.0 "--sync--" Ability { id: "368", source: "The Ruby Weapon" } window 3,0
16.0 "Stamp" Ability { id: "4AC7", source: "The Ruby Weapon" } window 17,0
24.1 "Optimized Ultima" Ability { id: "4AA8", source: "The Ruby Weapon" }
31.3 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
36.7 "Flexiclaw" Ability { id: "4A92", source: "The Ruby Weapon" }
46.4 "Ravensclaw" Ability { id: "4A93", source: "The Ruby Weapon" }
47.0 "Spike Of Flame" Ability { id: "4A94", source: "The Ruby Weapon" }
53.6 "Liquefaction?/Undermine?" Ability { id: "4A9[67]", source: "The Ruby Weapon" }
70.6 "Ruby Ray" Ability { id: "4AC6", source: "The Ruby Weapon" }
79.7 "Optimized Ultima" Ability { id: "4AA8", source: "The Ruby Weapon" }
84.9 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
90.1 "Flexiclaw" Ability { id: "4A92", source: "The Ruby Weapon" }
98.7 "Helicoclaw" Ability { id: "4A99", source: "The Ruby Weapon" }
99.4 "Spike Of Flame" Ability { id: ["4A9A", "4D02"], source: "The Ruby Weapon" }
113.8 "High-Powered Homing Lasers" Ability { id: "4AC5", source: "The Ruby Weapon" }
120.5 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
130.8 "Ravensflight" Ability { id: "4AA1", source: "The Ruby Weapon" }
138.0 "--sync--" Ability { id: "4BCD", source: "The Ruby Weapon" }
154.3 "Stamp" Ability { id: "4AC7", source: "The Ruby Weapon" }
161.4 "Homing Lasers" Ability { id: "4AC2", source: "The Ruby Weapon" }
164.0 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
171.7 "Ruby Dynamics" Ability { id: "4AA0", source: "The Ruby Weapon" }
178.4 "Homing Lasers" Ability { id: "4AC3", source: "The Ruby Weapon" }
186.0 "Optimized Ultima" Ability { id: "4AA8", source: "The Ruby Weapon" }
191.2 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
196.4 "Flexiclaw" Ability { id: "4A92", source: "The Ruby Weapon" }
206.0 "Ravensclaw" Ability { id: "4A93", source: "The Ruby Weapon" }
206.6 "Spike Of Flame" Ability { id: "4A94", source: "The Ruby Weapon" }
213.1 "Undermine?/Liquifaction?" Ability { id: "4A9[67]", source: "The Ruby Weapon" }
224.8 "Ruby Ray" Ability { id: "4AC6", source: "The Ruby Weapon" }
233.9 "Optimized Ultima" Ability { id: "4AA8", source: "The Ruby Weapon" }
239.1 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
244.4 "Flexiclaw" Ability { id: "4A92", source: "The Ruby Weapon" }
253.0 "Helicoclaw" Ability { id: "4A99", source: "The Ruby Weapon" }
253.7 "Spike Of Flame" Ability { id: ["4A9A", "4D02"], source: "The Ruby Weapon" }
268.2 "High-Powered Homing Lasers" Ability { id: "4AC5", source: "The Ruby Weapon" }
274.9 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
285.2 "Ravensflight" Ability { id: "4AA1", source: "The Ruby Weapon" }
292.4 "--sync--" Ability { id: "4BCD", source: "The Ruby Weapon" }
308.7 "Stamp" Ability { id: "4AC7", source: "The Ruby Weapon" }
311.8 "--sync--" Ability { id: "4A9B", source: "The Ruby Weapon" }
314.0 "--sync--" StartsUsing { id: "4AA9", source: "The Ruby Weapon" } window 500,500
329.0 "Optimized Ultima Enrage" Ability { id: "4AA9", source: "The Ruby Weapon" }
500.0 "--cutscene--" Ability { id: "4E1C", source: "The Ruby Weapon" } duration 61.5 window 500,0
561.5 "--targetable--"
1000.0 "Start"
1000.5 "--sync--" Ability { id: "4CF6", source: "The Ruby Weapon" } window 1001,0
1007.0 "Meteor Project" Ability { id: "4AAA", source: "The Ruby Weapon" } window 1007,5
1014.2 "Negative Personae" Ability { id: "4ABD", source: "The Ruby Weapon" }
1023.3 "Meteor Stream" Ability { id: "4E71", source: "The Ruby Weapon" }
1031.8 "Ruby Claw" Ability { id: "4ABF", source: "Raven's Image" } duration 2.5
1039.5 "Meteor Stream" Ability { id: "4E71", source: "The Ruby Weapon" }
1052.0 "Ruby Claw" Ability { id: "4ABF", source: "Raven's Image" } duration 2.5
1057.7 "Meteor Stream" Ability { id: "4E71", source: "The Ruby Weapon" }
1069.0 "Dalamud Impact" Ability { id: "4AAE", source: "The Ruby Weapon" }
1080.9 "Meteor Project" Ability { id: "4AAA", source: "The Ruby Weapon" }
1094.2 "Magitek Comet" Ability { id: "4AB0", source: "The Ruby Weapon" }
1104.3 "Landing" Ability { id: "4E2B", source: "Comet" }
1114.9 "Magitek Meteor" Ability { id: "4AB2", source: "The Ruby Weapon" }
1115.9 "Burst" Ability { id: "4AB4", source: "Comet" }
1122.4 "Mark II Magitek Comet" Ability { id: "4AB6", source: "The Ruby Weapon" }
1150.5 "Bradamante" Ability { id: "4ABC", source: "The Ruby Weapon" }
1159.7 "Dalamud Impact" Ability { id: "4E51", source: "The Ruby Weapon" }
1171.7 "Meteor Project" Ability { id: "4AAC", source: "The Ruby Weapon" }
1181.9 "Outrage" Ability { id: "4AC8", source: "The Ruby Weapon" }
1192.0 "Outrage" Ability { id: "4AC8", source: "The Ruby Weapon" }
1202.1 "Outrage" Ability { id: "4AC8", source: "The Ruby Weapon" }
1212.2 "Meteor Stream" Ability { id: "4E71", source: "The Ruby Weapon" }
1220.5 "Meteor Stream" Ability { id: "4E71", source: "The Ruby Weapon" }
1230.7 "Outrage" Ability { id: "4AC8", source: "The Ruby Weapon" }`);__add("05-shb/trial/ruby_weapon.ts",ruby_weapon_default);})();
