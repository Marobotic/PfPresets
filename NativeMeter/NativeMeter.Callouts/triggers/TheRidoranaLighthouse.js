(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/not_reached"],not_reached_default=m2.default,{UnreachableCode}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var mathDirection=(mathBaseValue,correctMath,output)=>{if(mathBaseValue===void 0)return;if(mathBaseValue<1||mathBaseValue>9){console.error(`Bad math: ${mathBaseValue}`);return}let correctValue=correctMath[mathBaseValue];if(correctValue===void 0)throw new UnreachableCode;return[output.stayOut(),output.standIn1(),output.standIn2(),output.standIn3(),output.standIn4()][correctValue]},mathOutputStrings={stayOut:{en:"Stay out",de:"Draußen stehen",fr:"Restez à l'extérieur",ja:"入らない",cn:"不踩圈",ko:"바깥에 있기",tc:"不踩圈"},standIn1:{en:"Stand in 1",de:"In 1 stehen",fr:"Placez-vous sur le 1",ja:"１を踏む",cn:"站在 1",ko:"답: 1",tc:"站在 1"},standIn2:{en:"Stand in 2",de:"In 2 stehen",fr:"Placez-vous sur le 2",ja:"２を踏む",cn:"站在 2",ko:"답: 2",tc:"站在 2"},standIn3:{en:"Stand in 3",de:"In 3 stehen",fr:"Placez-vous sur le 3",ja:"３を踏む",cn:"站在 3",ko:"답: 3",tc:"站在 3"},standIn4:{en:"Stand in 4",de:"In 4 stehen",fr:"Placez-vous sur le 4",ja:"４を踏む",cn:"站在 4",ko:"답: 4",tc:"站在 4"}},triggerSet={id:"TheRidoranaLighthouse",zoneId:zone_id_default.TheRidoranaLighthouse,timelineFile:"ridorana_lighthouse.txt",timelineTriggers:[{id:"Ridorana Stone Breath",regex:/Stone Breath/,beforeSeconds:7,response:Responses.getBehind()}],triggers:[{id:"Ridorana Famfrit Tide Pode",type:"StartsUsing",netRegex:{id:"2C3E",source:"Famfrit, The Darkening Cloud"},response:Responses.tankBuster()},{id:"Ridorana Famfrit Tsunami 1",type:"StartsUsing",netRegex:{id:"2C50",source:"Famfrit, The Darkening Cloud",capture:!1},delaySeconds:4.5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look for Tsunami",de:"Auf Krug achten",fr:"Repérez le Tsunami",ja:"水瓶が向いてる方向から離れる",cn:"离开水瓶口方向",ko:"대해일 확인",tc:"離開水瓶口方向"}}},{id:"Ridorana Famfrit Tsunami 2",type:"StartsUsing",netRegex:{id:"2C50",source:"Famfrit, The Darkening Cloud",capture:!1},delaySeconds:16.5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look for Tsunami",de:"Auf Krug achten",fr:"Repérez le Tsunami",ja:"水瓶が向いてる方向から離れる",cn:"离开水瓶口方向",ko:"대해일 확인",tc:"離開水瓶口方向"}}},{id:"Ridorana Famfrit Tsunami 3",type:"StartsUsing",netRegex:{id:"2C50",source:"Famfrit, The Darkening Cloud",capture:!1},delaySeconds:28.5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look for Tsunami",de:"Auf Krug achten",fr:"Repérez le Tsunami",ja:"水瓶が向いてる方向から離れる",cn:"离开水瓶口方向",ko:"대해일 확인",tc:"離開水瓶口方向"}}},{id:"Ridorana Famfrit Dark Cannonade",type:"HeadMarker",netRegex:{id:"0037"},condition:conditions_default.targetIsYou(),response:Responses.doritoStack()},{id:"Ridorana Famfrit Briny Cannonade",type:"HeadMarker",netRegex:{id:"008B"},condition:conditions_default.targetIsYou(),response:Responses.spread()},{id:"Ridorana Famfrit Dark Rain",type:"AddedCombatant",netRegex:{name:"Dark Rain",capture:!1},suppressSeconds:10,response:Responses.killAdds()},{id:"Ridorana Belias Fire",type:"StartsUsing",netRegex:{id:"2CDB",source:"Belias, The Gigas"},response:Responses.tankBuster()},{id:"Ridorana Belias Time Eruption",type:"StartsUsing",netRegex:{id:"2CDE",source:"Belias, The Gigas",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand on Slow Clock",de:"In der langsamen Uhr stehen",fr:"Placez-vous sur une horloge lente",ja:"遅い時計で待機（早い方が爆発したらすぐ安置へ）",cn:"站慢速时钟，快速炸后穿",ko:"느린 시계 위로",tc:"先站慢速時鐘"}}},{id:"Ridorana Belias Hand of Time",type:"GainsEffect",netRegex:{effectId:"212"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stretch Tether Outside",de:"Verbindung nach außen strecken",fr:"Étirez le lien vers l'exterieur",ja:"線を伸ばして外に向ける",cn:"将连线朝外远离人群",ko:"줄 바깥으로 늘이기",tc:"將連線朝外遠離人群"}}},{id:"Ridorana Belias Time Bomb",type:"StartsUsing",netRegex:{id:"2CE6",source:"Belias, The Gigas",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stop Clocks",de:"Uhrzeiger nach außen",fr:"Arrêtez les horloges",ja:"針を外に向ける",cn:"将指针踩到朝外",ko:"시간 폭탄",tc:"將指針踩到朝外"}}},{id:"Ridorana Belias Gigas",type:"AddedCombatant",netRegex:{name:"Gigas",capture:!1},suppressSeconds:10,response:Responses.killAdds()},{id:"Ridorana Construct Destroy",type:"StartsUsing",netRegex:{id:["2C5A","2C71"],source:"Construct 7"},response:Responses.tankBuster()},{id:"Ridorana Construct Accelerate Spread",type:"HeadMarker",netRegex:{id:"008A"},condition:conditions_default.targetIsYou(),preRun:data=>data.accelerateSpreadOnMe=!0,response:Responses.spread()},{id:"Ridorana Construct Accelerate Stack",type:"HeadMarker",netRegex:{id:"0064"},condition:data=>!data.accelerateSpreadOnMe,response:Responses.stackMarkerOn()},{id:"Ridorana Construct Accelerate Cleanup",type:"StartsUsing",netRegex:{id:"2C65",source:"Construct 7",capture:!1},run:data=>delete data.accelerateSpreadOnMe},{id:"Ridorana Construct Math Setup",type:"StartsUsing",netRegex:{id:"2C6C",source:"Construct 7",capture:!1},run:data=>data.mathBaseValue=0},{id:"Ridorana Construct Math HP Check 1",type:"GainsEffect",netRegex:{effectId:"615"},condition:conditions_default.targetIsYou(),preRun:data=>{!data.mathBaseValue&&data.currentHP>0&&data.currentHP<10&&(data.mathBaseValue=data.currentHP)}},{id:"Ridorana Construct Math HP Check 2",type:"GainsEffect",netRegex:{effectId:"615"},condition:conditions_default.targetIsYou(),preRun:data=>{!data.mathBaseValue&&data.currentHP>0&&data.currentHP<10&&(data.mathBaseValue=data.currentHP)},delaySeconds:.5},{id:"Ridorana Construct Divide By Five",type:"StartsUsing",netRegex:{id:"2CCD",source:"Construct 7",capture:!1},alertText:(data,_matches,output)=>{let correctMath=[-1,4,3,2,1,0,4,3,2,1];return mathDirection(data.mathBaseValue,correctMath,output)},outputStrings:mathOutputStrings},{id:"Ridorana Construct Divide By Four",type:"StartsUsing",netRegex:{id:"2CCC",source:"Construct 7",capture:!1},alertText:(data,_matches,output)=>{let correctMath=[-1,3,2,1,0,3,2,1,0,3];return mathDirection(data.mathBaseValue,correctMath,output)},outputStrings:mathOutputStrings},{id:"Ridorana Construct Divide By Three",type:"StartsUsing",netRegex:{id:"2CCA",source:"Construct 7",capture:!1},alertText:(data,_matches,output)=>{let correctMath=[-1,2,1,0,2,1,0,2,1,0];return mathDirection(data.mathBaseValue,correctMath,output)},outputStrings:mathOutputStrings},{id:"Ridorana Construct Indivisible",type:"StartsUsing",netRegex:{id:"2CCE",source:"Construct 7",capture:!1},alertText:(data,_matches,output)=>{let correctMath=[-1,1,0,0,1,0,1,0,3,2];return mathDirection(data.mathBaseValue,correctMath,output)},outputStrings:mathOutputStrings},{id:"Ridorana Construct Pulverize",type:"StartsUsing",netRegex:{id:"2C61",source:"Construct 7",capture:!1},response:Responses.getOut()},{id:"Ridorana Construct Dispose",type:"StartsUsing",netRegex:{id:["2C5F","2CE9"],source:"Construct 7",capture:!1},response:Responses.getBehind()},{id:"Ridorana Construct Acceleration Bomb",type:"GainsEffect",netRegex:{effectId:"568"},condition:conditions_default.targetIsYou(),delaySeconds:2,response:Responses.stopEverything()},{id:"Ridorana Yiazmat Rake Buster",type:"StartsUsing",netRegex:{id:"2D4E",source:"Yiazmat"},response:Responses.tankBuster()},{id:"Ridorana Yiazmat Rake Charge",type:"StartsUsing",netRegex:{id:"2E32",source:"Yiazmat",capture:!1},response:Responses.awayFromFront()},{id:"Ridorana Yiazmat White Breath",type:"StartsUsing",netRegex:{id:"2C31",source:"Yiazmat",capture:!1},response:Responses.getUnder()},{id:"Ridorana Yiazmat Magnetic Negative",type:"GainsEffect",netRegex:{effectId:"60F"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move to Positive",de:"Ins Positive laufen",fr:"Allez sur le positif",ja:"プラス（＋）へ",cn:"移动到正极",ko:"+전하 쪽으로",tc:"移動到正極"}}},{id:"Ridorana Yiazmat Magnetic Positive",type:"GainsEffect",netRegex:{effectId:"60E"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move to Negative",de:"Ins Negative laufen",fr:"Allez sur le négatif",ja:"マイナス（－）へ",cn:"移动到负极",ko:"-전하 쪽으로",tc:"移動到負極"}}},{id:"Ridorana Yiazmat Archaeodemon",type:"AddedCombatant",netRegex:{name:"Archaeodemon",capture:!1},suppressSeconds:10,response:Responses.killAdds()},{id:"Ridorana Yiazmat Heart",type:"AddedCombatant",netRegex:{name:"Heart Of The Dragon",capture:!1},suppressSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Heart",de:"Herz",fr:"Tuer le cœur",ja:"心核を討つ",cn:"消灭boss核心",ko:"심핵 처리",tc:"擊殺boss核心"}}}],timelineReplace:[{locale:"de",replaceSync:{Archaeodemon:"Archaeodämon","Belias, The Gigas":"Dämonid Belias","Construct 7":"Automat Nr\\. 7","Dark Rain":"Dunkler Regen","Echoes from Time's Garden":"Garten ewiger Zeit","Famfrit, The Darkening Cloud":"Dunkelfürst Famfrit","(?<!Belias, The )Gigas":"Diener von Belias","Heart of the Dragon":"Herz des Drachen","The Cleft of Profaning Wind":"Kluft entweihender Winde","The Clockwork Coliseum":"Kolosseum von Gog","The Spire's Bounds":"Katastase",Yiazmat:"Yiasmat"},replaceText:{"\\(close\\)":"(Nahe)","\\(cross\\)":"(Kreuz)","\\(combo\\)":"(Kombo)","\\(orbit\\)":"(Orbit)","\\(far\\)":"(Entfernt)","\\(single\\)":"(Einzeln)",Accelerate:"Beschleunigen","Annihilation Mode":"Auslöschungsmodul","Archaeodemon spawn":"Archaeodämon erscheint","Area Lockdown":"Gebiet geschlossen","Briny Cannonade":"Aquarion",Compress:"Zerdrücken","Computation Mode":"Standardmodul","Crimson Cyclone":"Zinnober-Zyklon","(?<! )Cyclone":"Zyklon","Dark Cannonade":"Dunkler Blitz","Dark Ewer":"Dunkler Wasserkrug","Dark Rain":"Dunkler Regen","Darkening Deluge":"Düstere Flut","Darkening Rainfall":"Verdunkelnder Niederschlag","Death Strike":"Extonso Tod",Destroy:"Zerstören",Dispose:"Entsorgen",Division:"Division","Dust Storm":"Staubsturm","(?<![\\w| ])Eruption":"Eruption","Fast Hands":"Schnelle Hände","(?<!\\w)Fire(?! )":"Feuer","Fire IV":"Feuka","Gale Gaol":"Windgefängnis","Gigas spawns":"Gigas erscheint","Growing Threat":"Mirakel","Gust Front":"Böenfront",Hellfire:"Höllenfeuer",Ignite:"Entzünden",Incinerate:"Einäschern",Karma:"Lebensbruch",Lithobrake:"Erledigen","Magnetic Genesis":"Magnetische Stabilisierung","Magnetic Lysis":"Magnetische Auflösung",Pulverize:"Zermahlen","(?<!\\w)Rake":"Prankenhieb","Slow Hands":"Langsame Hände","Solar Storm":"Sonnensturm","Stone Breath":"Petri-Atem",Subtract:"Subtrahieren",Summon:"Beschwörung","Tartarus Mode":"Tartarus-Modul","The Hand Of Time":"Die Hand der Zeit","Tide Pod":"Gezeitenschlag","Time Bomb":"Zeitbombe","Time Eruption":"Zeiteruption",Tsunami:"Sturzflut","Unholy Darkness":"Unheiliges Dunkel",Ventilate:"Abkühlen","Water IV":"Giga-Aqua","White Breath":"Kalkatem"}},{locale:"fr",replaceSync:{Archaeodemon:"archéodémon","Belias, The Gigas":"Bélias le Titan","Construct 7":"Bâtisseur n°7","Dark Rain":"sphère d'eau ténébreuse","Echoes from Time's Garden":"Jardin d'un autre temps","Famfrit, The Darkening Cloud":"Famfrit le Nuage Ténébreux","(?<! )Gigas":"serviteur de Bélias","Heart of the Dragon":"cœur de Yiazmat","The Cleft of Profaning Wind":"la corniche des Vents distordants","The Clockwork Coliseum":"l'arène de Goug","The Spire's Bounds":"l'orée des Cieux",Yiazmat:"Yiazmat"},replaceText:{"\\(close\\)":"(proche)","\\(combo\\)":"(combo)","\\(far\\)":"(loin)","\\(single\\)":"(unique)",Accelerate:"Aplatir","Annihilation Mode":"Module Exterminator","Archaeodemon spawn":"Apparition des Archéodémons","Area Lockdown":"Verrouillage de la zone","Briny Cannonade":"Aqua-canon",Compress:"Écraser","Computation Mode":"Module d'arithmétique","Crimson Cyclone":"Cyclone écarlate","(?<! )Cyclone":"Cyclone","Dark Cannonade":"Bombardement ténébreux","Dark Ewer":"Aiguières ténèbreuses","Dark Rain":"Trombe d'eau","Darkening Deluge":"Nuage stagnant","Darkening Rainfall":"Averse ténébreuse","Death Strike":"Pentacle mortel",Destroy:"Détruire",Dispose:"Annihiler",Division:"Division","Dust Storm":"Tempête de poussière","(?<![\\w| ])Eruption":"Éruption","Fast Hands":"Mains rapides","(?<!\\w)Fire(?! )":"Feu","Fire IV":"Giga Feu","Gale Gaol":"Prison de vent","Gigas spawns":"Apparition des serviteurs de Bélias","Growing Threat":"Exacerbation","Gust Front":"Front de rafales",Hellfire:"Flammes de l'enfer",Ignite:"Carboniser",Incinerate:"Incinérer",Karma:"Souffrance",Lithobrake:"Percuter","Magnetic Genesis":"Stabilisation du champ magnétique","Magnetic Lysis":"Dérèglement magnétique",Pulverize:"Broyer","(?<!\\w)Rake":"Griffes","Slow Hands":"Mains lente","Solar Storm":"Tempête solaire","Stone Breath":"Souffle pétrifiant",Subtract:"Soustraire",Summon:"Invocation","Tartarus Mode":"Module Tartaros","The Hand Of Time":"Trotteuse de l'au-delà","Tide Pod":"Frappe aqueuse","Time Bomb":"Bombe à retardement","Time Eruption":"Éruption à retardement",Tsunami:"Tsunami","Unholy Darkness":"Miracle sombre",Ventilate:"Réfrigérer","Water IV":"Giga eau","White Breath":"Souffle blanc"}},{locale:"ja",replaceSync:{Archaeodemon:"アルケオデーモン","Belias, The Gigas":"魔人ベリアス","Construct 7":"労働七号","Dark Rain":"暗黒の雨水","Echoes from Time's Garden":"はるかなる時の庭","Famfrit, The Darkening Cloud":"暗黒の雲ファムフリート","(?<! )Gigas":"魔人兵","Heart of the Dragon":"ヤズマットの心核","The Cleft of Profaning Wind":"異なる風吹く白き戦場","The Clockwork Coliseum":"ゴーグ・コロセウム","The Spire's Bounds":"至頂の封域",Yiazmat:"鬼龍ヤズマット"},replaceText:{"\\(close\\)":"(近い)","\\(combo\\)":"(コンボ)","\\(orbit\\)":"(曲線)","\\(far\\)":"(遠い)","\\(single\\)":"(一撃)",Accelerate:"突貫する","Annihilation Mode":"ジェノサイドチップ","Archaeodemon spawn":"アルケオデーモン","Area Lockdown":"領域封鎖","Briny Cannonade":"蒼の砲撃",Compress:"圧縮する","Computation Mode":"算術チップ","Crimson Cyclone":"クリムゾンサイクロン","(?<! )Cyclone":"サイクロン","Dark Cannonade":"闇の砲撃","Dark Ewer":"暗雲の水瓶","Dark Rain":"暗雲の雨水","Darkening Deluge":"暗雲の淀み","Darkening Rainfall":"暗雲の雨","Death Strike":"必殺",Destroy:"破壊する",Dispose:"処理する",Division:"算術","Dust Storm":"ダストストーム","(?<![\\w| ])Eruption":"エラプション","Fast Hands":"早い手","(?<!\\w)Fire(?! )":"ファイア","Fire IV":"ファイジャ","Gale Gaol":"風牢","Gigas spawns":"ギガス","Growing Threat":"驚異","Gust Front":"ガストフロント",Hellfire:"地獄の火炎",Ignite:"放熱する",Incinerate:"焼却する",Karma:"ライフブレイク",Lithobrake:"落着する","Magnetic Genesis":"磁場生成","Magnetic Lysis":"磁場崩壊",Pulverize:"粉砕する","(?<!\\w)Rake":"ひっかき","Slow Hands":"遅い手","Solar Storm":"ソーラーストーム","Stone Breath":"ペトロブレス",Subtract:"減算する",Summon:"召喚","Tartarus Mode":"タルタロスチップ","The Hand Of Time":"異界の時針","Tide Pod":"水流弾","Time Bomb":"タイムボム","Time Eruption":"タイムエラプション",Tsunami:"大海嘯","Unholy Darkness":"ダークホーリー",Ventilate:"冷却する","Water IV":"ウォタジャ","White Breath":"ホワイトブレス"}},{locale:"cn",replaceSync:{Archaeodemon:"古恶魔","Belias, The Gigas":"魔人贝利亚斯","Construct 7":"劳动七号","Dark Rain":"暗黑雨水","Echoes from Time's Garden":"悠久时光庭园","Famfrit, The Darkening Cloud":"暗黑之云法姆弗里特","(?<! )Gigas":"魔人兵","Heart of the Dragon":"鬼龙的核心","The Cleft of Profaning Wind":"吹拂异风的白色战场","The Clockwork Coliseum":"高古斗技场","The Spire's Bounds":"至顶封域",Yiazmat:"鬼龙雅兹玛特"},replaceText:{"\\(close\\)":"(靠近)","\\(cross\\)":"(X)","\\(combo\\)":"(组合)","\\(orbit\\)":"(曲线)","\\(far\\)":"(远离)","\\(single\\)":"(单个)",Accelerate:"执行贯穿","Annihilation Mode":"灭绝芯片","Archaeodemon spawn":"古恶魔出现","Area Lockdown":"区域封锁","Briny Cannonade":"苍炮击",Compress:"执行压缩","Computation Mode":"算术芯片","Crimson Cyclone":"深红旋风","(?<! )Cyclone":"气旋","Dark Cannonade":"暗炮击","Dark Ewer":"暗云水瓶","Dark Rain":"暗黑雨水","Darkening Deluge":"暗云沉淀","Darkening Rainfall":"暗云之雨","Death Strike":"必杀",Destroy:"执行破坏",Dispose:"执行清理",Division:"除法","Dust Storm":"尘暴","(?<![\\w| ])Eruption":"地火喷发","Fast Hands":"快手","(?<!\\w)Fire(?! )":"火炎","Fire IV":"炽炎","Gale Gaol":"风牢","Gigas spawns":"魔人兵出现","Growing Threat":"惊异","Gust Front":"飑风",Hellfire:"地狱之火炎",Ignite:"执行放热",Incinerate:"执行焚烧",Karma:"生命停止",Lithobrake:"执行落地","Magnetic Genesis":"磁场生成","Magnetic Lysis":"磁场崩坏",Pulverize:"执行粉碎","(?<!\\w)Rake":"利爪","Slow Hands":"慢手","Solar Storm":"太阳风暴","Stone Breath":"石化吐息",Subtract:"执行减算",Summon:"召唤","Tartarus Mode":"冥狱芯片","The Hand Of Time":"异界时针","Tide Pod":"水流弹","Time Bomb":"时空爆弹","Time Eruption":"时空地火喷发",Tsunami:"大海啸","Unholy Darkness":"黑暗神圣",Ventilate:"执行冷却","Water IV":"骇水","White Breath":"苍白吐息"}},{locale:"tc",replaceSync:{Archaeodemon:"古惡魔","Belias, The Gigas":"魔人貝利亞斯","Construct 7":"勞動七號","Dark Rain":"暗黑雨水","Echoes from Time's Garden":"悠久時光庭園","Famfrit, The Darkening Cloud":"黑暗之雲法姆弗里特","(?<! )Gigas":"魔人兵","Heart of the Dragon":"鬼龍的核心","The Cleft of Profaning Wind":"吹拂異風的白色戰場","The Clockwork Coliseum":"高古鬥技場","The Spire's Bounds":"至頂封域",Yiazmat:"鬼龍雅茲瑪特"},replaceText:{"\\(close\\)":"(靠近)","\\(cross\\)":"(X)","\\(combo\\)":"(組合)","\\(orbit\\)":"(曲線)","\\(far\\)":"(遠離)","\\(single\\)":"(單個)",Accelerate:"執行貫穿","Annihilation Mode":"滅絕晶片","Archaeodemon spawn":"古惡魔出現","Area Lockdown":"區域封鎖","Briny Cannonade":"蒼砲擊",Compress:"執行壓縮","Computation Mode":"算術晶片","Crimson Cyclone":"深紅旋風","(?<! )Cyclone":"颶風","Dark Cannonade":"暗砲擊","Dark Ewer":"暗雲水瓶","Dark Rain":"暗雲雨水","Darkening Deluge":"暗雲沉澱","Darkening Rainfall":"暗雲之雨","Death Strike":"必殺",Destroy:"執行破壞",Dispose:"執行清理",Division:"算術","Dust Storm":"塵暴","(?<![\\w| ])Eruption":"噴發","Fast Hands":"時空噴發","(?<!\\w)Fire(?! )":"火焰","Fire IV":"超火焰","Gale Gaol":"風牢","Gigas spawns":"魔人兵出現","Growing Threat":"驚異","Gust Front":"颮風",Hellfire:"地獄之火炎",Ignite:"執行放熱",Incinerate:"執行焚燒",Karma:"生命停止",Lithobrake:"執行落地","Magnetic Genesis":"磁場生成","Magnetic Lysis":"磁場崩壞",Pulverize:"執行粉碎","(?<!\\w)Rake":"利爪","Slow Hands":"時空噴發","Solar Storm":"太陽風暴","Stone Breath":"石化吐息",Subtract:"執行減算",Summon:"召喚","Tartarus Mode":"冥獄晶片","The Hand Of Time":"異界時針","Tide Pod":"水流彈","Time Bomb":"時空炸彈","Time Eruption":"時空噴發",Tsunami:"大海嘯","Unholy Darkness":"黑暗神聖",Ventilate:"執行冷卻","Water IV":"超水花","White Breath":"蒼白吐息"}},{locale:"ko",replaceSync:{Archaeodemon:"원시 악마","Belias, The Gigas":"마인 벨리아스","Construct 7":"노동 7호","Dark Rain":"암흑의 빗물","Echoes from Time's Garden":"아득한 시간의 정원","Famfrit, The Darkening Cloud":"암흑의 구름 팜프리트","(?<! )Gigas":"마인병","Heart of the Dragon":"야즈마트의 심핵","The Cleft of Profaning Wind":"다른 바람이 부는 하얀 전장","The Clockwork Coliseum":"거그 투기장","The Spire's Bounds":"정점의 봉인 영역",Yiazmat:"귀룡 야즈마트"},replaceText:{"\\(close\\)":"(가까이)","\\(cross\\)":"(X)","\\(combo\\)":"(콤보)","\\(far\\)":"(멀리)","\\(orbit\\)":"(떠있음)","\\(single\\)":"(1회)",Accelerate:"관통","Annihilation Mode":"제노사이드 칩","Archaeodemon spawn":"원시 악마 생성","Area Lockdown":"지역 봉쇄","Briny Cannonade":"푸른 포격",Compress:"압축","Computation Mode":"계산 칩","Crimson Cyclone":"진홍 회오리","(?<! )Cyclone":"회오리","Dark Cannonade":"어둠의 포격","Dark Ewer":"암운의 물병","Dark Rain":"암운의 빗물","Darkening Deluge":"암운의 웅덩이","Darkening Rainfall":"암운의 비","Death Strike":"필살",Destroy:"파괴",Dispose:"처리",Division:"나눗셈","Dust Storm":"먼지 폭풍","(?<![\\w| ])Eruption":"용암 분출","Fast Hands":"빠른 시계 터짐","(?<!\\w)Fire(?! )":"파이어","Fire IV":"파이쟈","Gale Gaol":"바람 감옥","Gigas spawns":"마인병 생성","Growing Threat":"경이","Gust Front":"돌풍전선",Hellfire:"지옥의 화염",Ignite:"열 방출",Incinerate:"소각",Karma:"생명 파괴",Lithobrake:"착륙","Magnetic Genesis":"자기장 생성","Magnetic Lysis":"자기장 붕괴",Pulverize:"분쇄","(?<!\\w)Rake":"할퀴기","Slow Hands":"느린 시계 터짐","Solar Storm":"태양 폭풍","Stone Breath":"석화 숨결",Subtract:"뺄셈",Summon:"소환","Tartarus Mode":"타르타로스 칩","The Hand Of Time":"이계의 시침","Tide Pod":"물 탄환","Time Bomb":"시간 폭탄","Time Eruption":"시간의 불기둥",Tsunami:"대해일","Unholy Darkness":"다크 홀리",Ventilate:"냉각","Water IV":"워터쟈","White Breath":"하얀 숨결"}}]},ridorana_lighthouse_default=triggerSet;__add("04-sb/alliance/ridorana_lighthouse.txt",`hideall "--Reset--"
hideall "--sync--"
0 "Start" SystemLogMessage { id: "7DC", param1: "998" } window 0,1
13 "Tide Pod" Ability { id: "2C3E", source: "Famfrit, The Darkening Cloud" } window 13,1
26 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
35 "Briny Cannonade" Ability { id: "2C45", source: "Famfrit, The Darkening Cloud" }
47 "Tsunami" Ability { id: "2C50", source: "Famfrit, The Darkening Cloud" }
54 "Tsunami" duration 3
66 "Tsunami" duration 3
78 "Tsunami" duration 3
86 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
97 "Dark Ewer (cross)" Ability { id: "2C43", source: "Famfrit, The Darkening Cloud" }
110 "Tide Pod" Ability { id: "2C3E", source: "Famfrit, The Darkening Cloud" }
118 "Briny Cannonade" Ability { id: "2C41", source: "Famfrit, The Darkening Cloud" }
119 "Briny Cannonade" Ability { id: "2C45", source: "Famfrit, The Darkening Cloud" }
124 "Dark Ewer (orbit)" Ability { id: "2C43", source: "Famfrit, The Darkening Cloud" }
139 "Dark Rain" Ability { id: "2C40", source: "Famfrit, The Darkening Cloud" }
151 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
164 "Darkening Rainfall" Ability { id: "2C3F", source: "Famfrit, The Darkening Cloud" }
169 "Darkening Deluge" Ability { id: "2C56", source: "Famfrit, The Darkening Cloud" }
176 "Dark Cannonade" Ability { id: "2C42", source: "Famfrit, The Darkening Cloud" }
200 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
208 "Tsunami" Ability { id: "2C50", source: "Famfrit, The Darkening Cloud" }
215 "Tsunami" duration 3
227 "Tsunami" duration 3
228 "Briny Cannonade" Ability { id: "2C45", source: "Famfrit, The Darkening Cloud" }
239 "Tsunami" duration 3
247 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
259 "Tide Pod" Ability { id: "2C3E", source: "Famfrit, The Darkening Cloud" }
272 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
279 "Tide Pod" Ability { id: "2C3E", source: "Famfrit, The Darkening Cloud" }
291 "Dark Ewer (cross)" Ability { id: "2C43", source: "Famfrit, The Darkening Cloud" }
302 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
311 "Briny Cannonade" Ability { id: "2C45", source: "Famfrit, The Darkening Cloud" }
318 "Dark Ewer (orbit)" Ability { id: "2C43", source: "Famfrit, The Darkening Cloud" }
324 "Tsunami" Ability { id: "2C48", source: "Famfrit, The Darkening Cloud" }
331 "Tsunami" duration 3
343 "Tsunami" duration 3
355 "Tsunami" duration 3
357 "Briny Cannonade" Ability { id: "2C45", source: "Famfrit, The Darkening Cloud" }
364 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
371 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" }
386 "Tide Pod" Ability { id: "2C3E", source: "Famfrit, The Darkening Cloud" }
397 "Tide Pod" Ability { id: "2C3E", source: "Famfrit, The Darkening Cloud" }
404 "Water IV" Ability { id: "2C3D", source: "Famfrit, The Darkening Cloud" } jump 151
418 "Darkening Rainfall"
423 "Darkening Deluge"
430 "Dark Cannonade"
1000 "Start" SystemLogMessage { id: "7DC", param1: "99A" } window 1000,0
1012 "Fire" Ability { id: "2CDB", source: "Belias, the Gigas" } window 1012,5
1024 "Fire IV" Ability { id: "2CDC", source: "Belias, the Gigas" }
1033 "Time Eruption" Ability { id: "2CDE", source: "Belias, the Gigas" }
1038 "Fast Hands" Ability { id: "2CDF", source: "Belias, the Gigas" }
1041 "Slow Hands" Ability { id: "2CE0", source: "Belias, the Gigas" }
1041 "--untargetable--"
1048 "Crimson Cyclone" Ability { id: "2CE2", source: "Belias, the Gigas" }
1051 "Crimson Cyclone" Ability { id: "2D5F", source: "Belias, the Gigas" }
1054 "--targetable--"
1062 "Fire" Ability { id: "2CDB", source: "Belias, the Gigas" }
1070 "Fire IV" Ability { id: "2CDC", source: "Belias, the Gigas" }
1079 "The Hand Of Time" Ability { id: "2CE5", source: "Belias, the Gigas" }
1089 "Fire IV" Ability { id: "2CDC", source: "Belias, the Gigas" }
1095 "Eruption" duration 4
1100 "Fire" Ability { id: "2CDB", source: "Belias, the Gigas" }
1110 "Fire IV" Ability { id: "2CDC", source: "Belias, the Gigas" }
1118 "Gigas spawns"
1300 "Hellfire" Ability { id: "2CE8", source: "Belias, the Gigas" } window 5000,700
1313 "Time Bomb" duration 15
1322 "Fire" Ability { id: "2CDB", source: "Belias, the Gigas" }
1342 "The Hand Of Time" Ability { id: "2CE5", source: "Belias, the Gigas" }
1345 "--untargetable--"
1352 "Crimson Cyclone" Ability { id: "2CE2", source: "Belias, the Gigas" }
1355 "Crimson Cyclone" Ability { id: "2D5F", source: "Belias, the Gigas" }
1358 "--targetable--"
1365 "Fire IV" Ability { id: "2CDC", source: "Belias, the Gigas" }
1375 "Time Eruption" Ability { id: "2CDE", source: "Belias, the Gigas" }
1380 "Fast Hands" Ability { id: "2CDF", source: "Belias, the Gigas" }
1380 "Time Bomb" duration 15
1383 "Slow Hands" Ability { id: "2CE0", source: "Belias, the Gigas" }
1396 "Fire" Ability { id: "2CDB", source: "Belias, the Gigas" }
1411 "The Hand Of Time" Ability { id: "2CE5", source: "Belias, the Gigas" }
1421 "Fire IV" Ability { id: "2CDC", source: "Belias, the Gigas" }
1422 "Eruption" duration 4
1436 "Time Bomb" duration 15
1442 "--untargetable--"
1449 "Crimson Cyclone" Ability { id: "2CE2", source: "Belias, the Gigas" }
1451 "Crimson Cyclone" Ability { id: "2D5F", source: "Belias, the Gigas" }
1454 "--targetable--"
1466 "Time Eruption" Ability { id: "2CDE", source: "Belias, the Gigas" }
1471 "Fast Hands" Ability { id: "2CDF", source: "Belias, the Gigas" }
1474 "Slow Hands" Ability { id: "2CE0", source: "Belias, the Gigas" }
1486 "The Hand Of Time" Ability { id: "2CE5", source: "Belias, the Gigas" } jump 1342
1489 "--untargetable--"
1496 "Crimson Cyclone"
1499 "Crimson Cyclone"
1502 "--targetable--"
1509 "Fire IV"
2000 "Start" SystemLogMessage { id: "7DC", param1: "99C" } window 2000,0
2016 "Destroy" Ability { id: "2C5A", source: "Construct 7" } window 2016,0
2026 "Ignite" Ability { id: "2C67", source: "Construct 7" }
2029 "Accelerate" Ability { id: "2C65", source: "Construct 7" }
2043 "Pulverize (close)" Ability { id: "2C61", source: "Construct 7" }
2048 "Pulverize (far)" Ability { id: "2C62", source: "Construct 7" }
2049 "Compress" Ability { id: "2C5C", source: "Construct 7" }
2057 "--untargetable--" Ability { id: "2C66", source: "Construct 7" }
2072 "Ignite" Ability { id: "2C67", source: "Construct 7" }
2074 "Lithobrake" Ability { id: "2C68", source: "Construct 7" }
2083 "Dispose" duration 5
2101 "Incinerate" Ability { id: "2C64", source: "Construct 7" }
2113 "Computation Mode" Ability { id: "2C57", source: "Construct 7" } # drift -0.356
2120 "Subtract" Ability { id: "2C6C", source: "Construct 7" } # drift 0.204
2138 "Division" Ability { id: "2CC(A|C|D|E)", source: "Construct 7" } # drift 0.246
2153 "Division" Ability { id: "2CC(A|C|D|E)", source: "Construct 7" } # drift 0.355
2168 "Incinerate" Ability { id: "2CC8", source: "Construct 7" }
2176 "Tartarus Mode" Ability { id: "2C58", source: "Construct 7" }
2178 "--untargetable--" Ability { id: "2C63", source: "Construct 7" }
2230 "Area Lockdown"
2244 "--sync--" StartsUsing { id: "2C59", source: "Construct 7" } window 5000,766
2254 "Annihilation Mode" Ability { id: "2C59", source: "Construct 7" } window 5000,756
2264 "Destroy" Ability { id: "2C71", source: "Construct 7" }
2274 "Ignite" Ability { id: "2C67", source: "Construct 7" }
2277 "Accelerate" Ability { id: "2C65", source: "Construct 7" } window 150,150
2291 "Pulverize (close)" Ability { id: "2C61", source: "Construct 7" }
2296 "Pulverize (far)" duration 4
2297 "Compress" Ability { id: "2C5D", source: "Construct 7" }
2310 "Incinerate" Ability { id: "2D5C", source: "Construct 7" }
2322 "Computation Mode" Ability { id: "2C57", source: "Construct 7" }
2329 "Subtract" Ability { id: "2C6C", source: "Construct 7" }
2347 "Division" Ability { id: "2CC(A|C|D|E)", source: "Construct 7" }
2362 "Division" Ability { id: "2CC(A|C|D|E)", source: "Construct 7" }
2377 "Incinerate" Ability { id: "2D5D", source: "Construct 7" }
2383 "--untargetable--"
2392 "Ignite" Ability { id: "2C66", source: "Construct 7" }
2401 "Lithobrake" Ability { id: "2D1E", source: "Construct 7" }
2410 "Dispose" duration 9
2431 "Incinerate" Ability { id: "2D5C", source: "Construct 7" }
2444 "Ventilate" Ability { id: "2C69", source: "Construct 7" }
2454 "Destroy" Ability { id: "2C71", source: "Construct 7" }
2464 "Ignite" Ability { id: "2C67", source: "Construct 7" }
2467 "Accelerate" Ability { id: "2C65", source: "Construct 7" }
2481 "Pulverize (close)" Ability { id: "2C61", source: "Construct 7" }
2486 "Pulverize (far)" duration 4
2487 "Compress" Ability { id: "2C5D", source: "Construct 7" }
2495 "--untargetable--"
2504 "Ignite" Ability { id: "2C66", source: "Construct 7" } jump 2392
2513 "Lithobrake"
2522 "Dispose"
3000 "Start" SystemLogMessage { id: "7DC", param1: "99D" } window 3000,0
3016 "Rake (single)" Ability { id: "2C26", source: "Yiazmat" } window 3016,0
3026 "Gust Front" duration 4
3034 "Stone Breath" Ability { id: "2C29", source: "Yiazmat" }
3046 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3059 "White Breath" Ability { id: "2C31", source: "Yiazmat" }
3074 "Magnetic Lysis" Ability { id: "2C2A", source: "Yiazmat" }
3082 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3088 "Gust Front" duration 4
3092 "Stone Breath" Ability { id: "2C29", source: "Yiazmat" }
3098 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3101 "Magnetic Genesis" Ability { id: "2C2B", source: "Yiazmat" }
3114 "Rake (combo)" duration 14
3134 "White Breath" Ability { id: "2C31", source: "Yiazmat" }
3149 "Rake (single)" Ability { id: "2C26", source: "Yiazmat" }
3160 "Gust Front" duration 4
3162 "Stone Breath" Ability { id: "2C29", source: "Yiazmat" }
3175 "Summon" Ability { id: "2C37", source: "Yiazmat" }
3186 "Magnetic Lysis" Ability { id: "2C2A", source: "Yiazmat" }
3194 "White Breath" Ability { id: "2C31", source: "Yiazmat" }
3201 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3208 "Death Strike" Ability { id: "2C34", source: "Yiazmat" }
3213 "Magnetic Genesis" Ability { id: "2C2B", source: "Yiazmat" }
3222 "Cyclone" Ability { id: "2C23", source: "Yiazmat" } duration 4
3241 "Archaeodemon spawn"
3248 "Gust Front" duration 4
3250 "Karma/Unholy Darkness"
3258 "Death Strike" Ability { id: "2C33", source: "Yiazmat" }
3262 "Karma/Unholy Darkness"
3301 "Enrage"
3400 "Solar Storm" Ability { id: "2C2C", source: "Yiazmat" } window 5000,600
3420 "Rake (combo)" duration 14
3425 "Gust Front" duration 4
3439 "White Breath" Ability { id: "2C31", source: "Yiazmat" }
3450 "Rake (single)" Ability { id: "2C26", source: "Yiazmat" }
3456 "Magnetic Lysis" Ability { id: "2C2A", source: "Yiazmat" }
3463 "Rake (combo)" duration 14
3481 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3483 "Magnetic Genesis" Ability { id: "2C2B", source: "Yiazmat" }
3493 "Cyclone" Ability { id: "2C23", source: "Yiazmat" } duration 4
3505 "Death Strike" Ability { id: "2C34", source: "Yiazmat" }
3510 "Gust Front" duration 4
3520 "White Breath" Ability { id: "2C31", source: "Yiazmat" }
3531 "Rake (single)" Ability { id: "2C26", source: "Yiazmat" }
3537 "Magnetic Lysis" Ability { id: "2C2A", source: "Yiazmat" }
3544 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3551 "White Breath" Ability { id: "2C31", source: "Yiazmat" }
3553 "Gust Front" duration 4
3561 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3565 "Magnetic Genesis" Ability { id: "2C2B", source: "Yiazmat" }
3577 "Gale Gaol" Ability { id: "2C2D", source: "Yiazmat" }
3584 "Gust Front" duration 4
3587 "Stone Breath" Ability { id: "2C29", source: "Yiazmat" }
3595 "Rake (single)" Ability { id: "2C26", source: "Yiazmat" }
3600 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3610 "Magnetic Lysis" Ability { id: "2C2A", source: "Yiazmat" } jump 3456
3617 "Rake (combo)"
3634 "Dust Storm"
3694 "--sync--" StartsUsing { id: "2C32", source: "Yiazmat" } window 5000,306
3700 "Growing Threat" Ability { id: "2C32", source: "Yiazmat" } window 5000,300
3707 "Rake (combo)" duration 14
3727 "White Breath" Ability { id: "2C31", source: "Yiazmat" }
3734 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }
3740 "Rake (combo)" duration 14
3752 "Gust Front" duration 4
3761 "Stone Breath" Ability { id: "2C29", source: "Yiazmat" }
3767 "Dust Storm" Ability { id: "2C36", source: "Yiazmat" }`);__add("04-sb/alliance/ridorana_lighthouse.ts",ridorana_lighthouse_default);})();
