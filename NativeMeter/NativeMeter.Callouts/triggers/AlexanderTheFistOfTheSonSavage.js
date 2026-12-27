(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var bombLocation=matches=>({x:Math.round((parseFloat(matches.x)+15)/10),y:Math.round((parseFloat(matches.y)+205)/10)}),triggerSet={id:"AlexanderTheFistOfTheSonSavage",zoneId:zone_id_default.AlexanderTheFistOfTheSonSavage,timelineFile:"a5s.txt",initData:()=>({bombCount:0,boostCount:0}),timelineTriggers:[{id:"A5S Kaltstrahl",regex:/Kaltstrahl/,suppressSeconds:9999,response:Responses.tankCleave()},{id:"A5S Panzerschreck",regex:/Panzerschreck/,beforeSeconds:10,suppressSeconds:10,response:Responses.aoe()},{id:"A5S Gobhook",regex:/Gobhook/,beforeSeconds:7,suppressSeconds:1,response:Responses.getBehind()},{id:"A5S Boost",regex:/Boost/,beforeSeconds:10,suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bird Soon (Purple)",de:"Vogel bald (Lila)",fr:"Oiseau bientôt (Violet)",ja:"まもなく鳥に変化 (紫の薬)",cn:"准备变鸟（紫药）",ko:"새 변신 준비 (보라)",tc:"準備變鳥（紫藥）"}}},{id:"A5S Bomb's Away Soon",regex:/Bomb's Away/,beforeSeconds:10,suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Gorilla Soon (Red)",de:"Gorilla bald (Rot)",fr:"Gorille bientôt (Rouge)",ja:"まもなくゴリラに変化 (赤の薬)",cn:"准备变猩猩（红药）",ko:"고릴라 변신 준비 (빨강)",tc:"準備變猩猩（紅藥）"}}},{id:"A5S Debuff Refresh",regex:/Disorienting Groan/,beforeSeconds:1,suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"refresh debuff in puddle soon",de:"Debuff in der Fläche bald erneuern",fr:"Rafraîchissez le debuff dans la zone au sol bientôt",ja:"薬でデバフを更新",cn:"踩圈刷新debuff",ko:"디버프 해제하기",tc:"踩圈刷新debuff"}}}],triggers:[{id:"A5S Gobcut Stack",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"A5S Concussion",type:"GainsEffect",netRegex:{effectId:"3E4"},condition:(data,matches)=>data.me!==matches.target?!1:data.role==="tank",response:Responses.tankBusterSwap()},{id:"A5S Concussion BLU",type:"GainsEffect",netRegex:{effectId:"3E4"},condition:(data,matches)=>data.me!==matches.target?!1:data.role!=="tank"&&data.job==="BLU",response:Responses.tankBusterSwap("info")},{id:"A5S Bomb Direction",type:"Ability",netRegex:{source:"Ratfinx Twinkledinks",id:"1590",capture:!1},preRun:data=>data.bombCount++,infoText:(data,_matches,output)=>data.bombCount===1?output.knockBombsIntoSpikey():output.knockBombsOppositeSpikey(),outputStrings:{knockBombsIntoSpikey:{en:"Knock Bombs Into Spikey",de:"Bombe in die Spike-Bombe stoßen",fr:"Poussez les bombes dans la bombe à pointe",ja:"トゲ爆弾を飛ばす",cn:"把炸弹拍到地雷处",ko:"지뢰쪽으로 폭탄 밀기",tc:"把炸彈拍到地雷處"},knockBombsOppositeSpikey:{en:"Knock Bombs Opposite Spikey",de:"Bombe gegnüber der Spike-Bombe stoßen",fr:"Poussez les bombes à l'opposé de la bombe à pointe",ja:"トゲ爆弾を対角に飛ばす",cn:"把炸弹拍到第一个地雷对角",ko:"지뢰 반대쪽으로 폭탄 밀기",tc:"把炸彈拍到第一個地雷對角"}}},{id:"A5S Boost Count",type:"Ability",netRegex:{source:"Ratfinx Twinkledinks",id:"16A6",capture:!1},run:data=>{data.boostCount++,data.boostBombs=[]}},{id:"A5S Bomb",type:"AddedCombatant",netRegex:{name:"Bomb"},preRun:(data,matches)=>{data.boostBombs??(data.boostBombs=[]),data.boostBombs.push(bombLocation(matches))},alertText:(data,_matches,output)=>{if(data.boostBombs&&data.boostCount===1){let firstBomb=data.boostBombs[0];if(!firstBomb)return;let index=firstBomb.x+firstBomb.y*4;return{0:output.northwestFirst(),3:output.northeastFirst(),12:output.southwestFirst(),15:output.southeastFirst()}[index]}},outputStrings:{northwestFirst:{en:"NW first",de:"NW zuerst",fr:"NO en premier",ja:"まずは北西",cn:"先左上",ko:"북서쪽 먼저",tc:"先西北"},northeastFirst:{en:"NE first",de:"NO zuerst",fr:"NE en premier",ja:"まずは北東",cn:"先右上",ko:"북동쪽 먼저",tc:"先東北"},southwestFirst:{en:"SW first",de:"SW zuerst",fr:"SO en premier",ja:"まずは南西",cn:"先左下",ko:"남서쪽 먼저",tc:"先西南"},southeastFirst:{en:"SE first",de:"SO zuerst",fr:"SE en premier",ja:"まずは南東",cn:"先右下",ko:"남동쪽 먼저",tc:"先東南"}}},{id:"A5S Prey",type:"HeadMarker",netRegex:{id:"001E"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Away",de:"Weg gehen",fr:"Éloignez-vous",ja:"外へ",cn:"远离boss和人群",ko:"멀리 떨어지기",tc:"遠離boss和人群"}}},{id:"A5S Prey Healer",type:"HeadMarker",netRegex:{id:"001E"},condition:data=>data.role==="healer",infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Shield ${player}",de:"Schild ${player}",fr:"Bouclier sur ${player}",ja:"${player}にバリア",cn:"给${player}单盾",ko:'"${player}" 에게 보호막',tc:"給 ${player} 單盾"}}},{id:"A5S Glupgloop",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"GLOOPYGLOOP~",de:"GLOOPYGLOOP~",fr:"Gobacide gluant",ja:"強酸性劇物薬",cn:"场边放毒圈",ko:"강산성 극약",tc:"場邊放毒圈"}}},{id:"A5S Snake Adds",type:"AddedCombatant",netRegex:{name:"Glassy-Eyed Cobra",capture:!1},suppressSeconds:5,response:Responses.killAdds()},{id:"A5S Steel Scales",type:"StartsUsing",netRegex:{source:"Glassy-Eyed Cobra",id:"16A2"},condition:data=>data.CanStun(),suppressSeconds:60,response:Responses.stun()},{id:"A5S Anti-Coagulant Cleanse",type:"GainsEffect",netRegex:{effectId:"3EC"},condition:conditions_default.targetIsYou(),durationSeconds:8,suppressSeconds:30,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Cleanse (Green)",de:"Reinigen (Grün)",fr:"Purifiez-vous (Vert)",ja:"エスナ (緑の薬)",cn:"解毒（绿药）",ko:"디버프 해제 (초록)",tc:"解毒（綠藥）"}}},{id:"A5S Gobbledygroper",type:"Ability",netRegex:{source:"Gobbledygroper",id:"366"},condition:conditions_default.targetIsYou(),suppressSeconds:100,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Break Tether (Blue)",de:"Verbindungen brechen (Blau)",fr:"Cassez le lien (Bleu)",ja:"線を断つ (青の薬)",cn:"消除连线（蓝药）",ko:"선 끊기 (파랑)",tc:"消除連線（藍藥）"}}},{id:"A5S Oogle",type:"StartsUsing",netRegex:{source:"Gobbledygawker",id:"169C",capture:!1},suppressSeconds:5,response:Responses.lookAway("alert")}],timelineReplace:[{locale:"de",replaceSync:{"(?<!Hummel)Faust":"Faust","(?<!Smart)Bomb":"Bombe",Hummelfaust:"Hummelfaust","Glassy-Eyed Cobra":"aufgerüstet(?:e|er|es|en) Kobra",Gobbledygawker:"Gobglotzer",Gobbledygroper:"Gobgreifer","Ratfinx Twinkledinks":"Ratfix Blinkdings",Smartbomb:"Best(?:e|er|es|en) Sprengenkörper","The Clevering":"Forschenraum"},replaceText:{"--big--":"--Groß--","--small--":"--Klein--","10-Tonze Slash":"11-Tonzen-Schlag","Big Burst":"Detonation","Bomb's Away":"Plumpsbombe",Boost:"Starksammeln",Cobra:"Kobra","Disorienting Groan":"Kampfgebrüll",Feast:"Festmahl",Glupgloop:"Sauresaft",Gobbledygawker:"Gobglotzer","Gobbledygroper Add":"Gobgreifer  Add","Gobcut/Straight":"Gobhaken/gerade",Gobdash:"Große Karacho",Gobhook:"Bogene Haken",Gobjab:"Hüpfzzu mal","Gobstraight/Cut":"Gobgerade/haken",Gobswing:"Schwirrenschwung",Guzzle:"Gluckgluck",Kaltstrahl:"Kaltstrahl",Minotaur:"Minotaurus",Oogle:"Steinstarren","Panzer Vor":"Panzer vor",Panzerschreck:"Panzerschreck",Regorge:"Auswürgen",Relaxant:"Ausnüchterung",Shabti:"Shabti","Shock Therapy":"Kleine Knisterklaps","Steel Scales":"Stahlschuppen","Tetra Burst":"Tetra-Detonation","The Lion's Breath":"Atem des Löwen","Yorn Pig":"Mankei"}},{locale:"fr",replaceSync:{"(?<!Smart)Bomb(?!e)":"Bombe","(?<!Hummel)Faust":"Faust","Glassy-Eyed Minotaur":"Minotaure au regard vide","Glassy-Eyed Cobra":"cobra au regard vide",Gobbledygawker:"Gobœil",Gobbledygroper:"Gobchimère",Hummelfaust:"Hummelfaust","Ratfinx Twinkledinks":"Ratfinx le Génie",Smartbomb:"mégagobbombe","The Clevering":"la gobexpérimentation super-avancée"},replaceText:{"\\(NW\\)":"(NO)","\\(SE/SW\\)":"(SE/SO)","--big--":"--grand--","--small--":"--petit--","10-Tonze Slash":"Taillade de 10 tonz","Big Burst":"Grande explosion","Bomb's Away":"Lâcher de bombe",Boost:"Contraction musculaire",Cobra:"Cobra","Disorienting Groan":"Cri désorientant",Feast:"Festin",Glupgloop:"Gobacide gluant",Gobbledygawker:"Gobœil","Gobbledygroper Add":"Add Gobchimère","Gobcut/Straight":"Uppercut/Direct du droit",Gobdash:"Gobcharge",Gobhook:"Gobcrochet",Gobjab:"Gobcoup du gauche","Gobstraight/Cut":"Direct du droit/Uppercut",Gobswing:"Gobcrochet plongeant",Guzzle:"Glouglou",Kaltstrahl:"Kaltstrahl",Minotaur:"Minotaure",Oogle:"Vue pétrifiante","Panzer Vor":"Panzer Vor",Panzerschreck:"Panzerschreck",Regorge:"Vomissure",Relaxant:"Décontracturant",Shabti:"Chaouabti","Shock Therapy":"Thérapie de choc","Steel Scales":"Écailles d'acier","Tetra Burst":"Explosion en croix","The Lion's Breath":"Souffle du lion","Yorn Pig":"Cochon de Yorn"}},{locale:"ja",replaceSync:{"(?<!Hummel)Faust":"ファウスト","(?<!Smart)Bomb":"爆弾",Hummelfaust:"ネオ・ファウスト",Gobbledygroper:"ゴブリキマイラ","Ratfinx Twinkledinks":"奇才のラットフィンクス",Smartbomb:"超高性能爆弾","The Clevering":"ゴブリサイエンス研究室","Glassy-Eyed Cobra":"ドーピング・コブラ",Gobbledygawker:"ゴブリアイ"},replaceText:{"--big--":"--巨大化--","--small--":"--小さくなる--","10-Tonze Slash":"10トンズ・スラッシュ","Big Burst":"大爆発","Bomb's Away":"爆弾投下",Boost:"力溜め",Cobra:"コブラ","Disorienting Groan":"雄叫び",Feast:"フィースト",Glupgloop:"強酸性劇物薬",Gobbledygawker:"ゴブリアイ","Gobbledygroper Add":"雑魚: ゴブリキマイラ","Gobcut/Straight":"衝撃のアッパー/渾身のストレート",Gobdash:"怒濤のダッシュブロー",Gobhook:"剛力のフック",Gobjab:"牽制のジャブ","Gobstraight/Cut":"渾身のストレート/衝撃のアッパー",Gobswing:"激震のオーバーハンド",Guzzle:"ガブ飲み",Kaltstrahl:"カルトシュトラール",Minotaur:"ミノタウロス",Oogle:"石化の視線","Panzer Vor":"パンツァーフォー",Panzerschreck:"パンツァーシュレッケ",Regorge:"リゴージ",Relaxant:"薬効切れ",Shabti:"シュワブチ","Shock Therapy":"雷気ショック","Steel Scales":"スチールスケール","Tetra Burst":"四方爆発","The Lion's Breath":"フレイムブレス","Yorn Pig":"モルモット"}},{locale:"cn",replaceSync:{"(?<!Smart)Bomb(?!e)":"炸弹","(?<!Hummel)Faust":"浮士德","Glassy-Eyed Minotaur":"兴奋弥诺陶洛斯",Gobbledygawker:"哥布之眼",Gobbledygroper:"哥布林奇美拉",Hummelfaust:"新型浮士德","Ratfinx Twinkledinks":"奇才 拉特芬克斯",Smartbomb:"超高性能炸弹","The Clevering":"哥布林科学研究室","Glassy-Eyed Cobra":"兴奋眼镜蛇"},replaceText:{"--big--":"--大--","--small--":"--小--","10-Tonze Slash":"十吨挥打","Big Burst":"大爆炸","Bomb's Away":"投放炸弹",Boost:"蓄力",Cobra:"Cobra","Disorienting Groan":"吼叫",Feast:"飨宴",Glupgloop:"强酸剧毒药",Gobbledygawker:"哥布之眼","Gobbledygroper Add":"哥布林奇美拉出现","Gobcut/Straight":"猛击上勾拳/全力重拳",Gobdash:"怒涛冲拳",Gobhook:"刚猛勾拳",Gobjab:"牵制刺拳","Gobstraight/Cut":"全力重拳/猛击上勾拳",Gobswing:"激震抛拳",Guzzle:"一饮而尽",Kaltstrahl:"寒光",Minotaur:"弥诺陶洛斯",Oogle:"石化视线","Panzer Vor":"战车前进",Panzerschreck:"反坦克火箭筒",Regorge:"喷毒",Relaxant:"药物失效",Shabti:"沙布提","Shock Therapy":"电气冲击","Steel Scales":"钢鳞","Tetra Burst":"四方爆炸","The Lion's Breath":"火焰吐息","Yorn Pig":"豚鼠"}},{locale:"tc",replaceSync:{"(?<!Smart)Bomb(?!e)":"炸彈","(?<!Hummel)Faust":"浮士德","Glassy-Eyed Minotaur":"興奮米諾陶洛斯",Gobbledygawker:"哥布之眼",Gobbledygroper:"哥布林奇美拉",Hummelfaust:"新型浮士德","Ratfinx Twinkledinks":"奇才 拉特芬克斯",Smartbomb:"超高性能炸彈","The Clevering":"哥布林科學研究室","Glassy-Eyed Cobra":"興奮眼鏡蛇"},replaceText:{"--big--":"--大--","--small--":"--小--","10-Tonze Slash":"十噸揮打","Big Burst":"大爆炸","Bomb's Away":"投放炸彈",Boost:"蓄力",Cobra:"眼鏡蛇","Disorienting Groan":"吼叫",Feast:"饗宴",Glupgloop:"強酸劇毒藥",Gobbledygawker:"哥布之眼","Gobbledygroper Add":"哥布林奇美拉出現","Gobcut/Straight":"猛擊上勾拳/全力重拳",Gobdash:"怒濤衝拳",Gobhook:"剛猛勾拳",Gobjab:"牽制刺拳","Gobstraight/Cut":"全力重拳/猛擊上勾拳",Gobswing:"激震拋拳",Guzzle:"一飲而盡",Kaltstrahl:"寒光",Minotaur:"米諾陶洛斯",Oogle:"石化視線","Panzer Vor":"戰車前進",Panzerschreck:"反坦克火箭筒",Regorge:"噴毒",Relaxant:"藥物失效",Shabti:"沙布提","Shock Therapy":"電氣衝擊","Steel Scales":"鋼鱗","Tetra Burst":"四方爆炸","The Lion's Breath":"烈焰吐息","Yorn Pig":"豚鼠"}},{locale:"ko",replaceSync:{"(?<!Hummel)Faust":"파우스트","(?<!Smart)Bomb":"폭탄",Hummelfaust:"네오 파우스트",Gobbledygroper:"고블키마이라","Ratfinx Twinkledinks":"재주꾼 랫핑크스",Smartbomb:"초고성능 폭탄","The Clevering":"고블린 과학 연구실",Gobbledygawker:"고블주시자","Glassy-Eyed Cobra":"약에 찌든 코브라","Glassy-Eyed Minotaur":"약에 찌든 미노타우로스"},replaceText:{"--big--":"--커짐--","--small--":"--작아짐--","10-Tonze Slash":"10톤즈 베기","Big Burst":"대폭발","Bomb's Away":"폭탄 투하",Boost:"힘 모으기",Cobra:"코브라","Disorienting Groan":"우렁찬 외침",Feast:"사육제",Glupgloop:"강산성 극약",Gobbledygawker:"고블주시자","Gobbledygroper Add":"고블주시자 등장","Gobcut/Straight":"올려치기/직격타",Gobdash:"노도의 접근 강타",Gobhook:"저력의 옆치기",Gobjab:"견제타",Gobswing:"격진의 주먹 휘두르기",Guzzle:"들이켜기","Gobstraight/Cut":"직격타/올려치기",Kaltstrahl:"냉병기 공격",Minotaur:"미노타우로스",Oogle:"석화 시선","Panzer Vor":"기갑 전진",Panzerschreck:"대전차포",Regorge:"게워내기",Relaxant:"약효 소진",Shabti:"샤브티","Shock Therapy":"감전 충격","Steel Scales":"강철 비늘","Tetra Burst":"사방 폭발","The Lion's Breath":"화염 숨결","Yorn Pig":"모르모트"}}]},a5s_default=triggerSet;__add("03-hw/raid/a5s.txt",`hideall "Guzzle"
hideall "Relaxant"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6AF" } window 1000,0
1009.8 "Kaltstrahl x1" Ability { id: "16CC", source: "Faust" } window 10,5
1018.9 "Kaltstrahl x2" Ability { id: "16CC", source: "Faust" } duration 2.1 window 5,0.5
1032.1 "Kaltstrahl x3" Ability { id: "16CC", source: "Faust" } duration 4.2 window 5,0.5
1043.4 "Kaltstrahl x3" Ability { id: "16CC", source: "Faust" } duration 4.2 window 5,0.5
1051.6 "--sync--" StartsUsing { id: "16D2", source: "Hummelfaust" } window 52,10
1053.4 "--sync--" Ability { id: "16CF", source: "Faust" } window 10,10 # Reducible Complexity
1056.0 "--sync--" Ability { id: "16CD", source: "Hummelfaust" } window 10,10 # Pressure Increase.
1056.6 "Panzer Vor" Ability { id: "16D2", source: "Hummelfaust" }
1065.2 "Kaltstrahl x2" Ability { id: "16CE", source: "Hummelfaust" } duration 2.1 window 5,0.5
1085.4 "Kaltstrahl x3" Ability { id: "16CE", source: "Hummelfaust" } duration 4.2 window 5,0.5
1101.7 "Panzerschreck" Ability { id: "16D0", source: "Hummelfaust" } window 15,15
1110.9 "Kaltstrahl x4" Ability { id: "16CE", source: "Hummelfaust" } duration 6.3 window 5,0.5
1128.3 "Panzerschreck" Ability { id: "16D0", source: "Hummelfaust" }
1134.4 "Panzerschreck" Ability { id: "16D0", source: "Hummelfaust" }
1138.5 "Kaltstrahl x4" Ability { id: "16CE", source: "Hummelfaust" } duration 6.3 window 5,0.5
1150.7 "--sync--" StartsUsing { id: "16D1", source: "Hummelfaust" } window 151,20
1154.7 "Panzerschreck Enrage" Ability { id: "16D1", source: "Hummelfaust" }
2000.0 "Start"
2001.0 "Guzzle" Ability { id: "1598", source: "Ratfinx Twinkledinks" } window 2001,30
2005.6 "--big--" Ability { id: "1599", source: "Ratfinx Twinkledinks" }
2009.1 "Gobjab 1" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2013.2 "Gobjab 2" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2017.3 "Gobjab 3" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2021.4 "Gobjab 4" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2028.5 "Gobstraight/Cut" Ability { id: "16A[AC]", source: "Ratfinx Twinkledinks" }
2041.1 "Gobdash" Ability { id: "16AF", source: "Ratfinx Twinkledinks" }
2047.3 "Relaxant" Ability { id: "159B", source: "Ratfinx Twinkledinks" } window 50,20
2049.4 "--small--" Ability { id: "1687", source: "Ratfinx Twinkledinks" }
2058.9 "Glupgloop" Ability { id: "16AE", source: "Ratfinx Twinkledinks" }
2068.0 "Cobra x2 (NE/SE)"
2069.0 "Glupgloop" Ability { id: "16AE", source: "Ratfinx Twinkledinks" }
2074.1 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2077.3 "Steel Scales" #Ability { id: "16A2", source: "Glassy-Eyed Cobra" }
2078.5 "Regorge" #Ability { id: "16A1", source: "Glassy-Eyed Cobra" }
2085.3 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2098.5 "Bomb's Away" Ability { id: "1590", source: "Ratfinx Twinkledinks" }
2112.4 "Tetra Burst" Ability { id: "16A3", source: "Bomb" }
2112.6 "Big Burst" Ability { id: "16A5", source: "Smartbomb" }
2118.6 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2123.8 "Guzzle" Ability { id: "1598", source: "Ratfinx Twinkledinks" } window 110,20
2128.4 "--big--" Ability { id: "1599", source: "Ratfinx Twinkledinks" }
2135.9 "Boost" Ability { id: "16A6", source: "Ratfinx Twinkledinks" }
2139.1 "Gobswing x4" duration 6.3 #Ability { id: "16A7", source: "Ratfinx Twinkledinks" }
2144.9 "Tetra Burst 1" #Ability { id: "16A3", source: "Bomb" }
2145.9 "Tetra Burst 2" #Ability { id: "16A3", source: "Bomb" }
2146.9 "Tetra Burst 3" #Ability { id: "16A3", source: "Bomb" }
2147.9 "Tetra Burst 4" #Ability { id: "16A3", source: "Bomb" }
2158.1 "Gobdash" Ability { id: "16AF", source: "Ratfinx Twinkledinks" }
2164.2 "Gobhook" Ability { id: "15A0", source: "Ratfinx Twinkledinks" }
2171.4 "Gobjab 1" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2175.5 "Gobjab 2" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2179.6 "Gobjab 3" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2183.7 "Gobjab 4" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2191.8 "Gobcut/Straight" Ability { id: "16A[AC]", source: "Ratfinx Twinkledinks" }
2201.0 "Relaxant" Ability { id: "159B", source: "Ratfinx Twinkledinks" } window 140,20
2203.1 "--small--" Ability { id: "1687", source: "Ratfinx Twinkledinks" }
2203.6 "Gobbledygroper Add"
2214.1 "The Lion's Breath" #Ability { id: "16A8", source: "Gobbledygroper" }
2230.6 "Glupgloop" Ability { id: "16AE", source: "Ratfinx Twinkledinks" }
2237.7 "Bomb's Away" Ability { id: "1590", source: "Ratfinx Twinkledinks" }
2242.8 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2243.0 "Tetra Burst" Ability { id: "16A3", source: "Bomb" }
2250.9 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2251.8 "Big Burst" Ability { id: "16A5", source: "Smartbomb" }
2252.0 "Tetra Burst" Ability { id: "16A3", source: "Bomb" }
2259.0 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2267.1 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2275.3 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2277.5 "Guzzle" Ability { id: "1598", source: "Ratfinx Twinkledinks" } window 140,20
2282.1 "--big--" Ability { id: "1599", source: "Ratfinx Twinkledinks" }
2289.6 "Boost" Ability { id: "16A6", source: "Ratfinx Twinkledinks" }
2292.8 "Gobswing x4" duration 6.3 #Ability { id: "16A7", source: "Ratfinx Twinkledinks" }
2298.7 "Tetra Burst x4" Ability { id: "16A3", source: "Bomb" }
2321.2 "Gobstraight/Cut" Ability { id: "16A[AC]", source: "Ratfinx Twinkledinks" }
2325.5 "Gobdash" Ability { id: "16AF", source: "Ratfinx Twinkledinks" }
2329.2 "Gobdash" Ability { id: "16AF", source: "Ratfinx Twinkledinks" }
2336.0 "Gobhook" Ability { id: "15A0", source: "Ratfinx Twinkledinks" }
2343.5 "Gobjab 1" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2347.6 "Gobjab 2" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2351.7 "Gobjab 3" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2355.8 "Gobjab 4" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2362.9 "Gobcut/Straight" Ability { id: "16A[AC]", source: "Ratfinx Twinkledinks" }
2381.1 "Relaxant" Ability { id: "159B", source: "Ratfinx Twinkledinks" } window 170,20
2383.2 "--small--" Ability { id: "1687", source: "Ratfinx Twinkledinks" }
2386.7 "Minotaur (NW)"
2386.7 "Yorn Pig x6 (NE)"
2390.8 "Gobbledygawker x2 (SE/SW)"
2398.1 "10-Tonze Slash" #Ability { id: "16A0", source: "Glassy-Eyed Minotaur" }
2399.2 "Oogle" #Ability { id: "169C", source: "Gobbledygawker" }
2407.6 "Yorn Pig x3 (NW)"
2410.8 "Glupgloop" Ability { id: "16AE", source: "Ratfinx Twinkledinks" }
2411.8 "Cobra (NE)"
2414.4 "Shabti (SE)"
2415.3 "Feast" #Ability { id: "169A", source: "Glassy-Eyed Minotaur" }
2420.4 "Disorienting Groan" #Ability { id: "169B", source: "Glassy-Eyed Minotaur" }
2433.5 "10-Tonze Slash" #Ability { id: "16A0", source: "Glassy-Eyed Minotaur" }
2435.0 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2443.2 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2451.4 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2459.5 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2467.7 "Shock Therapy" Ability { id: "159C", source: "Ratfinx Twinkledinks" }
2472.9 "Guzzle" Ability { id: "1598", source: "Ratfinx Twinkledinks" } window 190,20
2477.5 "--big--" Ability { id: "1599", source: "Ratfinx Twinkledinks" }
2485.0 "Gobjab 1" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2489.1 "Gobjab 2" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2493.2 "Gobjab 3" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2497.3 "Gobjab 4" Ability { id: "16A9", source: "Ratfinx Twinkledinks" }
2505.4 "Gobstraight/Cut" Ability { id: "16A[AC]", source: "Ratfinx Twinkledinks" }
2513.6 "Relaxant" Ability { id: "159B", source: "Ratfinx Twinkledinks" } window 180,20
2515.7 "--small--" Ability { id: "1687", source: "Ratfinx Twinkledinks" }
2516.4 "Gobbledygroper Add"
2526.7 "The Lion's Breath" #Ability { id: "16A8", source: "Gobbledygroper" }
2532.9 "The Lion's Breath" #Ability { id: "16A8", source: "Gobbledygroper" }
2543.3 "Glupgloop" Ability { id: "16AE", source: "Ratfinx Twinkledinks" }
2555.7 "Tetra Burst" Ability { id: "16A3", source: "Bomb" }
2700.0 "--sync--" StartsUsing { id: "159C", source: "Ratfinx Twinkledinks" } window 200,200
2703.0 "Shock Therapy Enrage" Ability { id: "159C", source: "Ratfinx Twinkledinks" }`);__add("03-hw/raid/a5s.ts",a5s_default);})();
