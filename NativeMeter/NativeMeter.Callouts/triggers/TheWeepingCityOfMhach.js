(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheWeepingCityOfMhach",zoneId:zone_id_default.TheWeepingCityOfMhach,timelineFile:"weeping_city.txt",timelineTriggers:[{id:"Weeping City Dark Spike",regex:/Dark Spike/,beforeSeconds:4,response:Responses.tankBuster()},{id:"Weeping City Widow's Kiss",regex:/The Widow's Kiss/,beforeSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand on webs",de:"Auf den Spinnennetzen stehen",fr:"Placez-vous dans les toiles",ja:"アンキレーウェブに入る",cn:"站在网上",ko:"거미줄 위에 서기",tc:"站在網上"}}},{id:"Weeping City Punishing Ray",regex:/Punishing Ray/,beforeSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Puddles",de:"Flächen nehmen",fr:"Allez dans les zones au sol",ja:"踏む",cn:"踩圈",ko:"바닥 장판 밟기",tc:"踩圈"}}},{id:"Weeping City Bloodied Nail",regex:/Bloodied Nail/,beforeSeconds:4,suppressSeconds:10,response:Responses.tankBuster()},{id:"Weeping City Split End",regex:/Split End/,beforeSeconds:4,suppressSeconds:10,response:Responses.tankCleave()},{id:"Weeping City Aura Burst",regex:/Aura Burst/,beforeSeconds:4,response:Responses.aoe()}],triggers:[{id:"Weeping City HeadMarker Arachne",type:"SystemLogMessage",netRegex:{id:"7DC",param1:"6E0",capture:!1},run:data=>data.arachneStarted=!0},{id:"Weeping City HeadMarker Ozma",type:"SystemLogMessage",netRegex:{id:"7DC",param1:"6E5",capture:!1},run:data=>{data.arachneStarted=!1,data.ozmaStarted=!0}},{id:"Weeping City HeadMarker Calofisteri",type:"SystemLogMessage",netRegex:{id:"7DC",param1:"6E6",capture:!1},run:data=>{data.ozmaStarted=!1,data.calStarted=!0}},{id:"Weeping City Sticky Wicket",type:"HeadMarker",netRegex:{id:"003C",capture:!1},suppressSeconds:10,response:Responses.spread()},{id:"Weeping City Shadow Burst",type:"HeadMarker",netRegex:{id:"003E"},condition:data=>data.arachneStarted,response:Responses.stackMarkerOn()},{id:"Weeping City Frond Affeared",type:"StartsUsing",netRegex:{id:"183A",source:"Arachne Eve",capture:!1},response:Responses.lookAway()},{id:"Weeping City Arachne Web",type:"HeadMarker",netRegex:{id:"0017"},condition:(data,matches)=>data.arachneStarted&&data.me===matches.target,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop Web Outside",de:"Spinnennetz draußen ablegen",fr:"Déposez les toiles à l'extérieur",ja:"ウェブを外周に捨てる",cn:"蛛网点名，放在场边",ko:"거미줄 바깥쪽으로 빼기",tc:"蛛網點名，放在場邊"}}},{id:"Weeping City Brand Of The Fallen",type:"HeadMarker",netRegex:{id:"0037"},condition:conditions_default.targetIsYou(),response:Responses.doritoStack()},{id:"Weeping City Dark Eruption",type:"HeadMarker",netRegex:{id:"0019"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Puddles on YOU",de:"Pfützen auf DIR",fr:"Zones au sol sur VOUS",ja:"自分に床範囲",cn:"圈圈点名",ko:"장판 바깥에 깔기",tc:"圈圈點名"}}},{id:"Weeping City Beguiling Mist",type:"StartsUsing",netRegex:{id:"17CE",source:"Summoned Succubus"},condition:data=>data.CanSilence(),response:Responses.interrupt()},{id:"Weeping City Mortal Ray",type:"StartsUsing",netRegex:{id:"17D4",source:"Summoned Haagenti"},response:Responses.lookAwayFromSource()},{id:"Weeping City Hell Wind",type:"StartsUsing",netRegex:{id:"17CB",source:"Forgall",capture:!1},response:Responses.hpTo1Aoe()},{id:"Weeping City Mega Death",type:"StartsUsing",netRegex:{id:"17CA",source:"Forgall",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in one puddle",de:"In einer Fläche stehen",fr:"Placez-vous dans une zone au sol",ja:"範囲に入る",cn:"站在圈里",ko:"장판 하나만 밟기",tc:"站在圈裡"}}},{id:"Weeping City Meteor Impact",type:"HeadMarker",netRegex:{id:"0039"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop meteor back or left",de:"Meteor hinten oder links ablegen",fr:"Déposez le météore derrière ou à gauche",ja:"メテオ、後ろや左に置く",cn:"流星点名，放在背后或左边",ko:"메테오 뒤/왼쪽으로 빼기",tc:"隕石點名，放在背後或左邊"}}},{id:"Weeping City Execration",type:"Ability",netRegex:{id:"1826",source:"Ozma",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get off rectangle platform",de:"Von der plattform runter gehen",fr:"Descendez de la plateforme rectangle",ja:"通路で回避",cn:"离开平台",ko:"통로로 이동",tc:"離開平台"}}},{id:"Weeping City Flare Star Ring",type:"Ability",netRegex:{id:"1803",source:"Ozma",capture:!1},response:Responses.getIn()},{id:"Weeping City Tank Lasers",type:"Ability",netRegex:{id:"1803",source:"Ozma",capture:!1},delaySeconds:4,alertText:(data,_matches,output)=>data.role==="tank"?output.tankLasers():output.avoidTanks(),outputStrings:{tankLasers:{en:"Tank lasers--Avoid party",de:"Tank lasers--Weg von der Party",fr:"Tank lasers - Évitez le groupe",ja:"タンクレーザー - 外に",cn:"坦克激光--远离人群",ko:"탱커 레이저-- 파티원 피하기",tc:"坦克雷射--遠離人群"},avoidTanks:{en:"Avoid tanks",de:"Weg von den Tanks",fr:"Évitez les tanks",ja:"タンクから離れる",cn:"远离坦克",ko:"탱커 피하기",tc:"遠離坦克"}}},{id:"Weeping City Flare Star Orbs",type:"AddedCombatant",netRegex:{npcBaseId:"4889",capture:!1},condition:data=>data.role==="tank"||data.role==="healer"||data.job==="BLU",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get orbs",de:"Kugeln nehmen",fr:"Prenez les orbes",ja:"玉を取る",cn:"撞球",ko:"구슬 부딪히기",tc:"撞球"}}},{id:"Weeping City Acceleration Bomb",type:"GainsEffect",netRegex:{effectId:"430"},condition:conditions_default.targetIsYou(),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-3,response:Responses.stopEverything()},{id:"Weeping City Assimilation",type:"StartsUsing",netRegex:{id:"1802",source:"Ozmashade",capture:!1},response:Responses.lookAway()},{id:"Weeping City Meteor Stack",type:"HeadMarker",netRegex:{id:"003E",capture:!1},condition:data=>data.ozmaStarted,suppressSeconds:5,response:Responses.stackMarker()},{id:"Weeping City Coif Change Left",type:"Ability",netRegex:{id:"180A",source:"Calofisteri",capture:!1},response:Responses.goRight()},{id:"Weeping City Coif Change Right",type:"Ability",netRegex:{id:"180E",source:"Calofisteri",capture:!1},response:Responses.goLeft()},{id:"Weeping City Living Lock Axes",type:"AddedCombatant",netRegex:{npcNameId:["4899","4900"],capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Close to axes, avoid bulbs",de:"Nahe den Äxten, vermeide Knospen",fr:"Restez proche des haches, évitez les bulbes",ja:"刃物の髪に近づき、丸い髪から離れる",cn:"靠近斧状发，远离球状发",ko:"도끼모양에 붙고, 둥근모양은 피하기",tc:"靠近斧狀發，遠離球狀發"}}},{id:"Weeping City Living Lock Scythes",type:"AddedCombatant",netRegex:{npcNameId:"4898",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid scythe line AoEs",de:"Weiche den Sensen AOEs aus",fr:"Évitez les AoEs en lignes des faux",ja:"十字AoE",cn:"躲避镰刀直线AOE",ko:"직선 장판 피하기",tc:"躲避鐮刀直線AOE"}}},{id:"Weeping City Entanglement",type:"AddedCombatant",netRegex:{npcNameId:"4904",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid purple circles",de:"Vermeide die lilanen Flächen",fr:"Évitez les cercles violets",ja:"紫の円範囲を避ける",cn:"远离紫圈",ko:"보라색 원 피하기",tc:"遠離紫圈"}}},{id:"Weeping City Garrotte",type:"Ability",netRegex:{id:"181D",source:"Entanglement",capture:!1},suppressSeconds:5,response:Responses.killExtraAdd()},{id:"Weeping City Particle Beam",type:"HeadMarker",netRegex:{id:"0017"},condition:data=>data.calStarted,alertText:(data,matches,output)=>data.me===matches.target?output.skyLaserOnYou():output.avoidSkyLasers(),outputStrings:{skyLaserOnYou:{en:"16x Sky Laser on YOU!",de:"16x Himmelslaser auf DIR!",fr:"16x Lasers du ciel sur VOUS",ja:"自分に16連撃潜地式波動砲！",cn:"16连追踪AOE点名",ko:"16 추적 레이저 대상자",tc:"16連追蹤AOE點名"},avoidSkyLasers:{en:"Avoid Sky Lasers",de:"Himmelslaser ausweichen",fr:"Évitez les lasers du ciel",ja:"潜地式波動砲を避ける",cn:"躲避追踪AOE",ko:"추적 레이저 피하기",tc:"躲避追蹤AOE"}}},{id:"Weeping City Dancing Mad",type:"Ability",netRegex:{id:"1819",source:"Calofisteri",capture:!1},response:Responses.aoe()},{id:"Weeping City Penetration",type:"StartsUsing",netRegex:{id:"1822",source:"Calofisteri",capture:!1},response:Responses.lookAway()},{id:"Weeping City Depth Charge",type:"StartsUsing",netRegex:{id:"1820",source:"Calofisteri",capture:!1},response:Responses.awayFromFront()}],timelineReplace:[{locale:"de",replaceSync:{"Arachne Eve":"Arachne (?:der|die|das) Ahnin",Calofisteri:"Calofisteri",Entanglement:"Verfilzung",Forgall:"Forgall","Living Lock":"lebend(?:e|er|es|en) Locke","Ozma(?!shade)":"Yadis",Ozmashade:"Yadis-Schatten","Poison Mist":"Giftnebel","Shriveled Talon":"verschrumpelt(?:e|er|es|en) Harpyie","Singularity Fragment":"Singularitätsfragment","Summoned Haagenti":"beschworen(?:e|er|es|en) Haagenti","Summoned Succubus":"beschworen(?:e|er|es|en) Sukkubus","The Gloriole":"Aureole","The Queen's Room":"Spinnenfalle","The Shrine Of The Goetic":"Altar der Goëtie","The Tomb Of The Nullstone":"Kammer des Nullsteins"},replaceText:{"Acceleration Bomb":"Beschleunigungsbombe","Arachne Web":"Arachne-Netz","Aura Burst":"Auraknall","Black Hole":"Schwarzes Loch","Bloodied Nail":"Blutiger Nagel","Brand of the Fallen":"Brandzeichen der Opferung","Coif Change":"Typveränderung",Cube:"Kubus","Dancing Mad":"Wilder Tanz","Dark Eruption":"Dunkle Eruption","Dark Spike":"Dunkler Stachel","Depth Charge":"Tiefenangriff","Evil Curl":"Böse Locke","Evil Mist":"Bösartiger Nebel","Evil Switch":"Böse Strähne","Evil Tress":"Böse Mähne",Execration:"Exsekration","(?<! )Explosion":"Explosion",Extension:"Strähnchen","Feint Particle Beam":"Schein-Partikelstrahl","Flare Star":"Flare-Stern","Frond Affeared":"Antlitz der Angst",Haircut:"Haarschnitt","Hell Wind":"Höllenwind",Holy:"Sanctus",Implosion:"Implosion","Mana Drain":"Magische Anziehung","Mana Explosion":"Mana-Explosion","Mega Death":"Megatod","Megiddo Flame":"Megiddoflamme","Meteor(?![\\w\\s])":"Meteor","Meteor Headmarkers":"Meteor Markierungen","Meteor Impact":"Meteoreinschlag",Necropurge:"Nekrobuße",Penetration:"Durchdringen",Pitfall:"Berstender Boden","Punishing Ray":"Strafender Strahl",Pyramid:"Pyramide","Shadow Burst":"Schattenstoß","Silken Spray":"Seidengespinst",Sphere:"Kugel","Split End":"Gespaltene Spitzen","Sticky Wicket":"Klebfadenfetzen","Tank Lasers":"Tank Laser","The Widow's Embrace":"Eiserne Umgarnung","The Widow's Kiss":"Seidige Umgarnung",Transfiguration:"Transfiguration",Tremblor:"Erdbeben"}},{locale:"fr",replaceSync:{"Arachne Eve":"Arachné mère",Calofisteri:"Calofisteri",Entanglement:"emmêlement",Forgall:"Forgall","Living Lock":"mèche animée","Ozma(?!shade)":"Ozma",Ozmashade:"ombre d'Ozma","Poison Mist":"Brume empoisonnée","Shriveled Talon":"dépouille de Harpie féroce","Singularity Fragment":"fragment de singularité","Summoned Haagenti":"haagenti adjuré","Summoned Succubus":"succube adjuré","The Gloriole":"Hauteurs de la pyramide","The Queen's Room":"Domaine de la Tisseuse","The Shrine Of The Goetic":"Sanctuaire du Goétique","The Tomb Of The Nullstone":"Tombeau de la Clef de voûte"},replaceText:{"\\?":" ?","Acceleration Bomb":"Bombe accélératrice","Arachne Web":"Toile d'Arachné","Aura Burst":"Déflagration d'aura","Black Hole":"Trou noir","Bloodied Nail":"Ongles sanglants","Brand of the Fallen":"Marque des déchus","Coif Change":"Recoiffage",Cube:"Cube","Dancing Mad":"Danse effrénée","Dark Eruption":"Éruption ténébreuse","Dark Spike":"Pointe ténébreuse","Depth Charge":"Charge des profondeurs","Evil Curl":"Boucle maléfique","Evil Mist":"Brume maléfique","Evil Switch":"Fouetté maléfique","Evil Tress":"Tresse maléfique",Execration:"Exécration","(?<! )Explosion":"Explosion",Extension:"Extension","Feint Particle Beam":"Rayon pénétrant","Flare Star":"Astre flamboyant","Frond Affeared":"Fronde effrayante",Haircut:"Coupe de cheveux","Hell Wind":"Vent infernal",Holy:"Miracle",Implosion:"Implosion","Mana Drain":"Inspiration de magie","Mana Explosion":"Explosion de mana","Mega Death":"Mégamort","Megiddo Flame":"Flamme de Megiddo","Meteor(?![\\w\\s])":"Météore","Meteor Headmarkers":"Marqueurs de météores","Meteor Impact":"Impact de météore",Necropurge:"Nécropurge",Penetration:"Pénétration",Pitfall:"Embûche","Punishing Ray":"Rayon punitif",Pyramid:"Pyramide","Shadow Burst":"Salve ténébreuse","Silken Spray":"Aspersion de soie",Sphere:"Sphère","Split End":"Pointes fourchues","Sticky Wicket":"Projectile collant","Tank Lasers":"Tank lasers","The Widow's Embrace":"Gravité arachnéenne","The Widow's Kiss":"Attraction arachnéenne",Transfiguration:"Transmutation",Tremblor:"Tremblement de terre"}},{locale:"ja",replaceSync:{"Arachne Eve":"アルケニー",Calofisteri:"カロフィステリ",Forgall:"フォルガル",Entanglement:"魔髪の縛め","Living Lock":"カロフィステリの魔髪","Ozma(?!shade)":"オズマ",Ozmashade:"オズマの影","Poison Mist":"毒霧","Shriveled Talon":"大鷲連合の遺骸","Singularity Fragment":"圧縮世界の断片","Summoned Haagenti":"サモン・ハーゲンティ","Summoned Succubus":"サモン・サキュバス","The Gloriole":"ピラミッド上部層","The Queen's Room":"蜘蛛女の狩場","The Shrine Of The Goetic":"神託の祭壇","The Tomb Of The Nullstone":"要の玄室"},replaceText:{"Acceleration Bomb":"加速度爆弾","Arachne Web":"アンキレーウェブ","Aura Burst":"オーラバースト","Black Hole":"ブラックホール","Bloodied Nail":"ブラッディネイル","Brand of the Fallen":"生贄の烙印","Coif Change":"魔髪変化",Cube:"立方体状態","Dancing Mad":"ダンシングマッド","Dark Eruption":"ダークエラプション","Dark Spike":"ダークスパイク","Depth Charge":"デプスチャージ","Evil Curl":"イビルカール","Evil Mist":"イビルミスト","Evil Switch":"イビルスウィッチ","Evil Tress":"イビルトレス",Execration:"エクセクレイション","(?<! )Explosion":"爆発",Extension:"エクステンション","Feint Particle Beam":"潜地式波動砲","Flare Star":"フレアスター","Frond Affeared":"恐怖のまなざし",Haircut:"ヘアカット","Hell Wind":"ヘルウィンド",Holy:"ホーリー",Implosion:"インプロージョン","Mana Drain":"魔力吸引","Mana Explosion":"魔力爆発","Mega Death":"オーバーデス","Megiddo Flame":"メギドフレイム","Meteor(?![\\w\\s])":"メテオ","Meteor Headmarkers":"メテオ マーキング","Meteor Impact":"メテオインパクト",Necropurge:"ネクロパージ",Penetration:"ペネトレーション",Pitfall:"強襲","Punishing Ray":"パニッシュレイ",Pyramid:"三角錐状態","Shadow Burst":"シャドウバースト","Silken Spray":"シルクスプレー",Sphere:"球体状態","Split End":"スプリットエンド","Sticky Wicket":"スティッキーウィケット","Tank Lasers":"タンクレザー","The Widow's Embrace":"蜘蛛の大罠","The Widow's Kiss":"蜘蛛の罠",Transfiguration:"形態変化",Tremblor:"地震"}},{locale:"cn",replaceSync:{"Arachne Eve":"阿剌克涅",Calofisteri:"卡洛菲斯提莉",Forgall:"弗加尔",Entanglement:"魔发束缚","Living Lock":"卡洛菲斯提莉的魔发","Ozma(?!shade)":"奥兹玛",Ozmashade:"奥兹玛之影","Poison Mist":"毒雾","Shriveled Talon":"猛禽联盟遗骸","Singularity Fragment":"压缩世界的断片","Summoned Haagenti":"被召唤出的哈加提","Summoned Succubus":"被召唤出的梦魔","The Gloriole":"金字塔上层","The Queen's Room":"女王蛛猎场","The Shrine Of The Goetic":"神谕祭坛","The Tomb Of The Nullstone":"契约石玄室"},replaceText:{"Acceleration Bomb":"加速度炸弹","Arachne Web":"阿剌克涅之网","Aura Burst":"灵气爆","Black Hole":"黑洞","Bloodied Nail":"血爪","Brand of the Fallen":"祭品烙印","Coif Change":"魔发变化",Cube:"立方体形态","Dancing Mad":"魔发狂舞","Dark Eruption":"暗炎喷发","Dark Spike":"暗之刺爪","Depth Charge":"蓄力冲击","Evil Curl":"罪恶发旋","Evil Mist":"恶魔毒雾","Evil Switch":"罪恶发钩","Evil Tress":"罪恶发团",Execration:"缩小射线","(?<! )Explosion":"爆炸",Extension:"接发","Feint Particle Beam":"潜地式波动炮","Flare Star":"耀星","Frond Affeared":"恐惧视线",Haircut:"魔发斩","Hell Wind":"地狱之风",Holy:"神圣",Implosion:"向心聚爆","Mana Drain":"魔力吸收","Mana Explosion":"魔力爆炸","Mega Death":"超即死","Megiddo Flame":"米吉多烈焰","Meteor(?![\\w\\s])":"陨石","Meteor Headmarkers":"陨石点名","Meteor Impact":"陨石冲击",Necropurge:"死灵潜质",Penetration:"透耳尖啸",Pitfall:"强袭","Punishing Ray":"惩戒之光",Pyramid:"三角锥形态","Shadow Burst":"暗影爆","Silken Spray":"喷吐蛛丝",Sphere:"球形态","Split End":"发梢分裂","Sticky Wicket":"粘液弹","Tank Lasers":"坦克激光","The Widow's Embrace":"大蜘蛛陷阱","The Widow's Kiss":"蜘蛛陷阱",Transfiguration:"形态变化",Tremblor:"地震"}},{locale:"tc",replaceSync:{"Arachne Eve":"阿剌克涅",Calofisteri:"卡洛菲斯提莉",Forgall:"弗加爾",Entanglement:"魔髮束縛","Living Lock":"卡洛菲斯提莉的魔髮","Ozma(?!shade)":"奧斯瑪",Ozmashade:"奧斯瑪之影","Poison Mist":"毒霧","Shriveled Talon":"猛禽聯盟遺骸","Singularity Fragment":"壓縮世界的斷片","Summoned Haagenti":"被召喚出的哈加提","Summoned Succubus":"被召喚出的魅魔","The Gloriole":"金字塔上層","The Queen's Room":"女王蛛獵場","The Shrine Of The Goetic":"神諭祭壇","The Tomb Of The Nullstone":"契約石玄室"},replaceText:{"Acceleration Bomb":"加速度炸彈","Arachne Web":"阿剌克涅之網","Aura Burst":"鬥氣爆裂","Black Hole":"黑洞","Bloodied Nail":"血爪","Brand of the Fallen":"祭品烙印","Coif Change":"魔髮變化",Cube:"立方體形態","Dancing Mad":"魔髮狂舞","Dark Eruption":"暗炎噴發","Dark Spike":"暗之刺爪","Depth Charge":"蓄力衝擊","Evil Curl":"罪惡發旋","Evil Mist":"惡魔毒霧","Evil Switch":"罪惡發鉤","Evil Tress":"罪惡發團",Execration:"縮小射線","(?<! )Explosion":"爆炸",Extension:"接髮","Feint Particle Beam":"潛地式波動砲","Flare Star":"耀星","Frond Affeared":"恐懼視線",Haircut:"魔髮斬","Hell Wind":"地獄之風",Holy:"神聖",Implosion:"向心聚爆","Mana Drain":"魔力吸收","Mana Explosion":"魔力爆炸","Mega Death":"超致死一擊","Megiddo Flame":"米吉多火光","Meteor(?![\\w\\s])":"隕石","Meteor Headmarkers":"隕石點名","Meteor Impact":"隕石衝擊",Necropurge:"死靈潛質",Penetration:"透耳尖嘯",Pitfall:"破土突襲","Punishing Ray":"懲戒之光",Pyramid:"三角錐形態","Shadow Burst":"暗影爆","Silken Spray":"噴吐蛛絲",Sphere:"球形態","Split End":"髮梢分裂","Sticky Wicket":"黏液彈","Tank Lasers":"坦克雷射","The Widow's Embrace":"大蜘蛛陷阱","The Widow's Kiss":"蜘蛛陷阱",Transfiguration:"形態變化",Tremblor:"地震"}},{locale:"ko",replaceSync:{"Arachne Eve":"아라크네",Calofisteri:"칼로피스테리",Forgall:"포르갈",Entanglement:"머리카락 포박","Living Lock":"칼로피스테리의 머리카락","Ozma(?!shade)":"오즈마",Ozmashade:"오즈마의 그림자","Poison Mist":"독안개","Shriveled Talon":"참수리연합 주검","Singularity Fragment":"압축세계의 단편","Summoned Haagenti":"소환된 하겐티","Summoned Succubus":"소환된 서큐버스","The Gloriole":"피라미드 상층부","The Queen's Room":"거미 여왕의 사냥터","The Shrine Of The Goetic":"신탁의 제단","The Tomb Of The Nullstone":"쐐기 안치소"},replaceText:{"Acceleration Bomb":"가속도 폭탄","Arachne Web":"아라크네의 거미줄","Aura Burst":"오라 폭발","Black Hole":"블랙홀","Bloodied Nail":"핏빛 손톱","Brand of the Fallen":"산제물 낙인","Coif Change":"머리카락 변화",Cube:"사각형","Dancing Mad":"춤추는 광기","Dark Eruption":"황천의 불기둥","Dark Spike":"어둠의 내리치기","Depth Charge":"심연 돌격","Evil Curl":"악마의 곱슬머리","Evil Mist":"악마의 안개","Evil Switch":"악마의 머리채","Evil Tress":"악마의 땋은머리",Execration:"혐오의 저주","(?<! )Explosion":"폭발",Extension:"머리카락 연장","Feint Particle Beam":"위장형 파동포","Flare Star":"타오르는 별","Frond Affeared":"섬뜩한 시선",Haircut:"머리카락 참격","Hell Wind":"황천의 바람",Holy:"홀리",Implosion:"내파","Mana Drain":"마력 흡입","Mana Explosion":"마력 폭발","Mega Death":"범람하는 죽음","Megiddo Flame":"메기도 플레임","Meteor(?![\\w\\s])":"메테오","Meteor Headmarkers":"메테오 머리징","Meteor Impact":"운석 낙하",Necropurge:"사령 침잠",Penetration:"침투",Pitfall:"강습","Punishing Ray":"응징의 빛줄기",Pyramid:"삼각형","Shadow Burst":"그림자 폭발","Silken Spray":"거미줄 분사",Sphere:"원","Split End":"쪼개기","Sticky Wicket":"끈끈이 구멍","Tank Lasers":"탱 레이저","The Widow's Embrace":"큰거미의 포옹","The Widow's Kiss":"거미 덫",Transfiguration:"형태 변화",Tremblor:"지진"}}]},weeping_city_default=triggerSet;__add("03-hw/alliance/weeping_city.txt",`hideall "--Reset--"
hideall "--sync--"
0 "--sync--" SystemLogMessage { id: "7DC", param1: "6E0" }
9.8 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
21.6 "Silken Spray" Ability { id: "1824", source: "Arachne Eve" }
30.4 "Arachne Web x3" duration 5 # Ability { id: "185E", source: "Arachne Eve" }
36.8 "--untargetable--"
41.9 "Tremblor x3" Ability { id: "1837", source: "Arachne Eve" } # 3 separate abilities, 1837/1836/1835
48.4 "--sync--" Ability { id: "1889", source: "Arachne Eve" }
49.9 "Pitfall" Ability { id: "1825", source: "Arachne Eve" }
51.9 "--targetable--"
52.1 "--sync--" Ability { id: "1847", source: "Arachne Eve" } # Sticky Wicket head markers
55.7 "Sticky Wicket x3" # Ability { id: "183F", source: "Arachne Eve" }
64.1 "Silken Spray" Ability { id: "1824", source: "Arachne Eve" }
95.7 "Implosion" Ability { id: "1833", source: "Arachne Eve" } window 95.7,2.5
113.9 "Implosion" Ability { id: "1833", source: "Arachne Eve" }
132.1 "Implosion" Ability { id: "1833", source: "Arachne Eve" }
150.3 "Implosion" Ability { id: "1833", source: "Arachne Eve" } jump 95.7
168.5 "Implosion"
186.7 "Implosion"
197.3 "Dark Spike" StartsUsing { id: "1823", source: "Arachne Eve" } window 100,5
206.3 "--sync--" Ability { id: "1847", source: "Arachne Eve" }
210.5 "Sticky Wicket x3" # Ability { id: "183F", source: "Arachne Eve" }
212.1 "--untargetable--"
216.7 "Tremblor x3" Ability { id: "1837", source: "Arachne Eve" }
223.9 "--sync--" Ability { id: "1889", source: "Arachne Eve" }
225.5 "Pitfall" Ability { id: "1825", source: "Arachne Eve" }
227.5 "--targetable--"
233.2 "Arachne Web x3" duration 5 # Ability { id: "185E", source: "Arachne Eve" }
246.3 "Shadow Burst" Ability { id: "1838", source: "Arachne Eve" }
253.0 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
264.4 "Frond Affeared" Ability { id: "183A", source: "Arachne Eve" } window 30,30
271.1 "Silken Spray" Ability { id: "1824", source: "Arachne Eve" }
277.9 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
287.7 "Arachne Web x3" duration 5 # Ability { id: "185E", source: "Arachne Eve" }
294.2 "--untargetable--"
297.9 "The Widow's Kiss" duration 5 # Ability { id: "1842", source: "Arachne Eve" }
305.9 "The Widow's Embrace" Ability { id: "1888", source: "Arachne Eve" }
308.5 "Pitfall" Ability { id: "1845", source: "Arachne Eve" }
310.5 "--targetable--"
317.2 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
347.2 "Implosion" Ability { id: "1833", source: "Arachne Eve" } window 147,5
365.4 "Implosion" Ability { id: "1833", source: "Arachne Eve" }
383.6 "Implosion" Ability { id: "1833", source: "Arachne Eve" } jump 347.2
401.8 "Implosion"
420.0 "Implosion"
464.9 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" } window 120,5
476.4 "Arachne Web x3" duration 5 # Ability { id: "185E", source: "Arachne Eve" }
483.8 "--sync--" Ability { id: "1847", source: "Arachne Eve" }
487.4 "Sticky Wicket x3" # Ability { id: "183F", source: "Arachne Eve" }
489.8 "--untargetable--"
494.4 "Tremblor x3" Ability { id: "1837", source: "Arachne Eve" }
501.3 "The Widow's Kiss x3" duration 5 # Ability { id: "1842", source: "Arachne Eve" }
509.3 "The Widow's Embrace" Ability { id: "1888", source: "Arachne Eve" }
511.9 "Pitfall" Ability { id: "1845", source: "Arachne Eve" }
513.9 "--targetable--"
520.6 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
526.4 "Silken Spray" Ability { id: "1824", source: "Arachne Eve" }
535.0 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
546.3 "Frond Affeared" Ability { id: "183A", source: "Arachne Eve" } window 30,30
559.7 "Shadow Burst" Ability { id: "1838", source: "Arachne Eve" }
565.2 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
572.2 "--sync--" Ability { id: "1847", source: "Arachne Eve" }
575.9 "Sticky Wicket x3" # Ability { id: "183F", source: "Arachne Eve" }
578.3 "--untargetable--"
582.9 "Tremblor x3" Ability { id: "1837", source: "Arachne Eve" }
589.4 "--sync--" Ability { id: "1889", source: "Arachne Eve" } window 100,5
590.9 "Pitfall" Ability { id: "1825", source: "Arachne Eve" }
592.9 "--targetable--"
604.6 "Arachne Web x3" duration 5 # Ability { id: "185E", source: "Arachne Eve" }
617.8 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
623.3 "Silken Spray" Ability { id: "1824", source: "Arachne Eve" }
631.8 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
642.8 "Frond Affeared" Ability { id: "183A", source: "Arachne Eve" } window 30,30
656.5 "Shadow Burst" Ability { id: "1838", source: "Arachne Eve" }
662.0 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
677.0 "Arachne Web x3" duration 5 # Ability { id: "185E", source: "Arachne Eve" }
681.2 "--untargetable--"
684.9 "The Widow's Kiss x3" duration 5 # Ability { id: "1842", source: "Arachne Eve" }
692.9 "The Widow's Embrace" Ability { id: "1888", source: "Arachne Eve" }
695.4 "Pitfall" Ability { id: "1845", source: "Arachne Eve" }
697.4 "--targetable--"
703.4 "--sync--" Ability { id: "1847", source: "Arachne Eve" }
707.1 "Sticky Wicket x3" # Ability { id: "183F", source: "Arachne Eve" }
716.1 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
721.6 "Silken Spray" Ability { id: "1824", source: "Arachne Eve" }
730.1 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
741.1 "Frond Affeared" Ability { id: "183A", source: "Arachne Eve" } window 30,30
754.7 "Shadow Burst" Ability { id: "1838", source: "Arachne Eve" }
760.2 "Dark Spike" Ability { id: "1823", source: "Arachne Eve" }
767.2 "--sync--" Ability { id: "1847", source: "Arachne Eve" }
770.8 "Sticky Wicket x3" # Ability { id: "183F", source: "Arachne Eve" }
773.0 "--untargetable--"
777.6 "Tremblor x3" # Ability { id: "1837", source: "Arachne Eve" }
784.1 "--sync--" Ability { id: "1889", source: "Arachne Eve" } jump 589.4
785.6 "Pitfall"
787.6 "--targetable--"
799.3 "Arachne Web"
812.5 "Dark Spike"
818.0 "Silken Spray"
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6E3" } window 1000,5
1014.2 "Necropurge" Ability { id: "17D7", source: "Shriveled Talon" }
1024.4 "Megiddo Flame" Ability { id: "17C0", source: "Forgall" }
1032.4 "Necropurge" Ability { id: "17BE", source: "Forgall" }
1060.7 "Megiddo Flame" Ability { id: "17C0", source: "Forgall" }
1066.7 "Punishing Ray" Ability { id: "17C4", source: "Forgall" }
1081.0 "Brand of the Fallen" Ability { id: "17CC", source: "Forgall" } window 20,20
1090.3 "Evil Mist" Ability { id: "17C5", source: "Forgall" }
1101.3 "Necropurge" Ability { id: "17D7", source: "Shriveled Talon" }
1118.3 "Necropurge" Ability { id: "17BE", source: "Forgall" }
1131.6 "Necropurge" Ability { id: "17BF", source: "Forgall" }
1132.8 "Brand of the Fallen" Ability { id: "17CC", source: "Forgall" } window 20,20
1141.1 "--sync--" Ability { id: "17C2", source: "Forgall" } # Dark Eruption markers go out.
1146.3 "Dark Eruption x3" # Ability { id: "17C3", source: "Forgall" }
1163.2 "--sync--" Ability { id: "17C7", source: "Forgall" } window 163.2,0 # Pushes at 50% HP.
1350.0 "Mana Explosion" Ability { id: "17C8", source: "Forgall" } window 350,5
1360.2 "Necropurge" Ability { id: "17BE", source: "Forgall" } window 200,5
1373.4 "Necropurge" Ability { id: "17BF", source: "Forgall" }
1373.4 "--sync--" Ability { id: "17D8", source: "Poison Mist" }
1377.5 "Mega Death" Ability { id: "17CA", source: "Forgall" } window 20,20
1388.5 "--sync--" Ability { id: "17C2", source: "Forgall" }
1393.7 "Dark Eruption x3" # Ability { id: "17C3", source: "Forgall" }
1395.7 "Megiddo Flame" Ability { id: "17C0", source: "Forgall" }
1400.9 "Evil Mist" Ability { id: "17C5", source: "Forgall" }
1414.9 "Necropurge" Ability { id: "17BF", source: "Forgall" }
1414.9 "--sync--" Ability { id: "17D8", source: "Poison Mist" }
1419.1 "Mega Death" Ability { id: "17CA", source: "Forgall" } window 20,20
1439.2 "Hell Wind" Ability { id: "17CB", source: "Forgall" }
1453.3 "Brand of the Fallen" Ability { id: "17CC", source: "Forgall" }
1459.5 "Punishing Ray" Ability { id: "17C4", source: "Forgall" }
1465.6 "Brand of the Fallen" Ability { id: "17CC", source: "Forgall" }
1481.9 "Necropurge" Ability { id: "17BE", source: "Forgall" } jump 1360.2
1495.1 "Necropurge"
1499.1 "Mega Death"
1515.4 "Dark Eruption x3"
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6E5" } window 2000,5
2015.0 "Meteor Headmarkers"
2024.0 "Meteor Impact" Ability { id: "1935", source: "Singularity Fragment" }
2045.5 "Transfiguration (Pyramid/Cube?)" Ability { id: "1826", source: "Ozma" } jump 2150
2045.5 "--sync--" Ability { id: "1803", source: "Ozma" } jump 2250
2052.6 "Execration?"
2052.6 "Flare Star?"
2059.0 "Explosion x5?"
2073.9 "Acceleration Bomb?"
2150.0 "Transfiguration (Pyramid)" Ability { id: "1826", source: "Ozma" }
2157.1 "Execration" Ability { id: "1828", source: "Ozma" }
2178.4 "Acceleration Bomb" Ability { id: "182F", source: "Ozma" }
2195.7 "Transfiguration (Sphere)" Ability { id: "1827", source: "Ozma" }
2199.1 "--sync--" StartsUsing { id: "1800", source: "Ozma" } window 48.8,5
2203.8 "Black Hole" Ability { id: "1800", source: "Ozma" } window 53,5 jump 2400
2250.0 "Transfiguration (Cube)" Ability { id: "1803", source: "Ozma" }
2257.0 "Flare Star" Ability { id: "1805", source: "Ozma" }
2288.0 "Holy" Ability { id: "182E", source: "Ozma" }
2300.0 "Transfiguration (Sphere)" Ability { id: "1804", source: "Ozma" }
2303.3 "--sync--" StartsUsing { id: "1800", source: "Ozma" } window 53.3,5
2308.0 "Black Hole" Ability { id: "1800", source: "Ozma" } window 58,5 jump 2400
2400.0 "Black Hole" # seems to be a 55% HP push.
2594.4 "--sync--" Ability { id: "182D", source: "Ozma" } window 194.4,0
2600.0 "--sync--" Ability { id: "1826", source: "Ozma" } window 200,5 jump 2700
2600.0 "--sync--" Ability { id: "1803", source: "Ozma" } window 200,5 jump 3000
2700.0 "Transfiguration (Pyramid)" Ability { id: "1826", source: "Ozma" }
2707.0 "Execration" Ability { id: "1828", source: "Ozma" }
2728.0 "Acceleration Bomb" Ability { id: "182F", source: "Ozma" }
2745.0 "Transfiguration (Sphere)" Ability { id: "1827", source: "Ozma" } window 45,5
2763.0 "Meteor Impact" Ability { id: "1935", source: "Singularity Fragment" }
2790.8 "Transfiguration (Cube/Pyramid?)" Ability { id: "1826", source: "Ozma" } window 50,5 jump 3200
2790.8 "--sync--" Ability { id: "1803", source: "Ozma" } window 50,5 jump 3400
2797.8 "Execration?"
2797.8 "Flare Star?"
2809.8 "Holy?"
2813.8 "Acceleration Bomb?"
2816.8 "Meteor Impact?"
3000.0 "Transfiguration (Cube)" Ability { id: "1803", source: "Ozma" }
3007.0 "Flare Star" Ability { id: "1805", source: "Ozma" }
3011.0 "Tank Lasers" # Ability { id: "1831", source: "Ozma" }
3029.7 "Transfiguration (Sphere)" Ability { id: "1804", source: "Ozma" }
3047.9 "Meteor Impact" Ability { id: "1935", source: "Singularity Fragment" }
3080.8 "Transfiguration (Cube/Pyramid?)" Ability { id: "1826", source: "Ozma" } window 50,5 jump 3200
3080.8 "--sync--" Ability { id: "1803", source: "Ozma" } window 50,5 jump 3400
3087.8 "Execration?"
3087.8 "Flare Star?"
3091.8 "Tank Lasers?"
3099.8 "Holy?"
3103.8 "Acceleration Bomb?"
3200.0 "Transfiguration (Pyramid)" Ability { id: "1826", source: "Ozma" }
3207.0 "Execration" Ability { id: "1828", source: "Ozma" }
3223.0 "Acceleration Bomb" Ability { id: "182F", source: "Ozma" }
3226.0 "Meteor Impact" Ability { id: "1935", source: "Singularity Fragment" }
3246.5 "Meteor" # Ability { id: "182D", source: "Ozma" }
3261.0 "Acceleration Bomb" Ability { id: "182F", source: "Ozma" }
3263.0 "Transfiguration (Sphere)" Ability { id: "1827", source: "Ozma" } window 50,5
3275.0 "Transfiguration (Cube/Pyramid?)" Ability { id: "1826", source: "Ozma" } window 50,5 jump 3200
3275.0 "--sync--" Ability { id: "1803", source: "Ozma" } jump 3400
3282.0 "Execration?"
3282.0 "Flare Star?"
3286.0 "Tank Lasers?"
3294.0 "Holy?"
3298.0 "Acceleration Bomb?"
3400.0 "Transfiguration (Cube)" Ability { id: "1803", source: "Ozma" }
3407.0 "Flare Star" Ability { id: "1805", source: "Ozma" }
3411.0 "Tank Lasers" # Ability { id: "1831", source: "Ozma" }
3419.2 "Holy" Ability { id: "182E", source: "Ozma" }
3435.1 "Meteor Impact" Ability { id: "1935", source: "Singularity Fragment" }
3441.3 "Holy" Ability { id: "182E", source: "Ozma" }
3456.6 "Meteor" # Ability { id: "182D", source: "Ozma" }
3463.2 "Transfiguration (Sphere)" Ability { id: "1804", source: "Ozma" } window 50,5
3475.2 "Transfiguration (Cube/Pyramid?)" Ability { id: "1826", source: "Ozma" } window 50,5 jump 3200
3475.2 "--sync--" Ability { id: "1803", source: "Ozma" } window 50,5 jump 3400
3482.2 "Execration?"
3482.2 "Flare Star?"
3486.2 "Tank Lasers?"
3494.2 "Holy?"
3498.2 "Acceleration Bomb?"
4000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "6E6" } window 4000,5
4004.1 "Bloodied Nail x4" # Ability { id: "181F", source: "Calofisteri" }
4018.8 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" } window 18.8,5
4027.8 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4030.8 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4035.8 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4040.8 "Extension" Ability { id: "1812", source: "Calofisteri" }
4043.8 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4047.8 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4051.9 "--sync--" Ability { id: "18(0D|11)", source: "Calofisteri" } window 51,5
4054.9 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" }
4063.9 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4066.9 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4071.9 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4076.9 "Extension" Ability { id: "1812", source: "Calofisteri" }
4079.9 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4083.9 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4090.9 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4093.9 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4096.9 "Aura Burst" Ability { id: "1821", source: "Calofisteri" }
4099.8 "--sync--" Ability { id: "18(0D|11)", source: "Calofisteri" } window 40,5
4101.4 "--untargetable--"
4103.8 "Dancing Mad" Ability { id: "1818", source: "Calofisteri" } window 103.8,5
4112.3 "Feint Particle Beam x16" Ability { id: "1927", source: "Calofisteri" } duration 10
4131.6 "Feint Particle Beam x16" Ability { id: "1927", source: "Calofisteri" } duration 10
4140.9 "Feint Particle Beam x16" Ability { id: "1927", source: "Calofisteri" } jump 4112.3
4160.8 "Feint Particle Beam x16"
4200.0 "Mana Drain" Ability { id: "1819", source: "Calofisteri" } window 80,5
4204.0 "Dancing Mad" Ability { id: "181A", source: "Calofisteri" }
4212.9 "--targetable--"
4215.0 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" }
4224.0 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4227.0 "--sync--" Ability { id: "18(0D|11)", source: "Calofisteri" }
4232.0 "Extension" Ability { id: "1812", source: "Calofisteri" }
4237.0 "--sync--" Ability { id: "1813", source: "Calofisteri" }
4238.0 "Bloodied Nail x3" # Ability { id: "181F", source: "Calofisteri" }
4249.0 "Evil Curl/Evil Tress" Ability { id: "181[67]", source: "Living Lock" }
4251.5 "Extension" Ability { id: "1812", source: "Calofisteri" }
4253.5 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" } window 15,15
4262.5 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4268.5 "Aura Burst" Ability { id: "1821", source: "Calofisteri" }
4273.5 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4278.5 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4280.5 "--sync--" Ability { id: "18(0D|11)", source: "Calofisteri" } window 27,15
4285.5 "Extension" Ability { id: "1812", source: "Calofisteri" }
4290.5 "--sync--" Ability { id: "1813", source: "Calofisteri" }
4293.4 "Penetration" Ability { id: "1822", source: "Calofisteri" }
4296.9 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" } window 15,15
4307.2 "Depth Charge" Ability { id: "1820", source: "Calofisteri" }
4311.2 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4317.2 "--sync--" Ability { id: "18(0D|11)", source: "Calofisteri" }
4322.2 "Extension" Ability { id: "1812", source: "Calofisteri" }
4325.2 "Bloodied Nail x3" # Ability { id: "181F", source: "Calofisteri" }
4332.2 "Aura Burst" Ability { id: "1821", source: "Calofisteri" }
4338.7 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" } window 15,15
4339.2 "Evil Switch" Ability { id: "1815", source: "Living Lock" }
4345.7 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4351.7 "Extension" Ability { id: "1812", source: "Calofisteri" }
4356.7 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4358.7 "--sync--" Ability { id: "18(0D|11)", source: "Calofisteri" }
4363.7 "Extension" Ability { id: "1812", source: "Calofisteri" }
4367.7 "Bloodied Nail x3" # Ability { id: "181F", source: "Calofisteri" }
4377.2 "Aura Burst" Ability { id: "1821", source: "Calofisteri" }
4379.2 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" } window 15,15
4380.7 "Evil Curl/Evil Tress" Ability { id: "181[67]", source: "Living Lock" }
4386.3 "Haircut" Ability { id: "180[BF]", source: "Calofisteri" }
4392.3 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4397.3 "Split End" Ability { id: "18(0C|10)", source: "Calofisteri" }
4402.3 "Aura Burst" Ability { id: "1821", source: "Calofisteri" }
4404.3 "--sync--" Ability { id: "18(0D|11)", source: "Calofisteri" }
4409.3 "Extension" Ability { id: "1812", source: "Calofisteri" }
4414.3 "--sync--" Ability { id: "1813", source: "Calofisteri" }
4417.7 "Penetration" Ability { id: "1822", source: "Calofisteri" }
4421.2 "Evil Curl/Evil Tress" Ability { id: "181[67]", source: "Living Lock" }
4421.2 "Coif Change" Ability { id: "180[AE]", source: "Calofisteri" } window 15,15 jump 4296.9
4431.5 "Depth Charge"
4435.5 "Haircut"
4446.5 "Extension"
4449.5 "Bloodied Nail x3"
4456.5 "Aura Burst"`);__add("03-hw/alliance/weeping_city.ts",weeping_city_default);})();
