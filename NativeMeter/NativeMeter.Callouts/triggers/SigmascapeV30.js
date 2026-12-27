(()=>{var m=__shared["resources/responses"],responses_default=m.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"SigmascapeV30",zoneId:zone_id_default.SigmascapeV30,timelineFile:"o7n.txt",timelineTriggers:[{id:"O7N Chakra Burst Towers",regex:/Chakra Burst/,beforeSeconds:9,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Towers",de:"Türme nehmen",fr:"Prenez les tours",ja:"塔を踏む",cn:"踩塔",ko:"장판 하나씩 들어가기",tc:"踩塔"}}}],triggers:[{id:"O7N Diffractive Plasma",type:"StartsUsing",netRegex:{id:"276E",source:"Guardian",capture:!1},response:Responses.aoe()},{id:"O7N Magitek Ray",type:"StartsUsing",netRegex:{id:"276B",source:"Guardian",capture:!1},response:Responses.awayFromFront()},{id:"O7N Arm And Hammer",type:"StartsUsing",netRegex:{id:"276C",source:"Guardian"},response:Responses.tankBuster()},{id:"O7N Shockwave",type:"StartsUsing",netRegex:{id:"2766",source:"Guardian",capture:!1},response:Responses.knockback()},{id:"O7N Diffractive Laser",type:"GainsEffect",netRegex:{effectId:"5D2",capture:!1},suppressSeconds:5,response:Responses.getOut()},{id:"O7N Prey",type:"HeadMarker",netRegex:{id:"001E"},response:Responses.preyOn("info")},{id:"O7N Bomb Deployment",type:"StartsUsing",netRegex:{id:"2762",source:"Guardian",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in glowing bomb circle",de:"Steh im grün-leuchtenden Kreis der Bombe",fr:"Placez-vous dans le cercle lumineux",cn:"踩发光的导线",ko:"장판에 한명씩 들어가기",tc:"踩發光的導線"}}},{id:"O7N Demon Simulation",type:"StartsUsing",netRegex:{id:"2752",source:"Guardian",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Activate 3 person towers",de:"Aktiviere 3 Spieler-Türme",fr:"Activez les tours avec 3 personnes",cn:"3人踩塔",ko:"3인장판 처리하기",tc:"3人踩塔"}}},{id:"O7N Kill Phase Adds",type:"AddedCombatant",netRegex:{npcNameId:["7018","7110","7111","7113"]},infoText:(_data,matches,output)=>output.kill({name:matches.name}),outputStrings:{kill:{en:"Kill ${name} add",de:"Besiege ${name} Add",fr:"Tuez l'add ${name}",cn:"击杀 ${name} 小怪",ko:"${name} 처치",tc:"擊殺 ${name} 小怪"}}}],timelineReplace:[{locale:"de",replaceSync:{"Air Force":"Luftwaffe",Bibliotaph:"Bibliotaph",Dadaluma:"Dadarma",Guardian:"Wächter",Tentacle:"Tentakel",Ultros:"Ultros","WEAPON SYSTEMS ONLINE":"Feuerkontrollsystem aktiviert"},replaceText:{"Arm And Hammer":"Arm-Hammer","Aura Cannon":"Aura-Kanone","Bomb Deployment":"Bombeneinsatz","Burst/Darkness":"Burst/Dunkelheit","Chain Cannon":"Kettenkanone","Chakra Burst":"Chakra-Ausbruch","Demon Simulation":"Dämonensimulation","Diffractive Laser":"Diffusionslaser","Diffractive Plasma":"Diffusionsplasma",Ink:"Tinte",Load:"Laden","Magitek Ray":"Magitek-Laser","Main Cannon":"Hauptkanone","Missile Simulation":"Raketensimulation","Plane Laser":"Luftwaffe Add Laser",Prey:"Beute","Run Program":"Programm starten",Shockwave:"Schockwelle","Tentacle Simulation":"Tentakelsimulation","Tentacle(?! )":"Tentakel",Wallop:"Tentakelklatsche"}},{locale:"fr",replaceSync:{"Air Force":"force aérienne",Bibliotaph:"bibliotaphe",Dadaluma:"Dadaluma",Guardian:"gardien",Tentacle:"Tentacule",Ultros:"Orthros","WEAPON SYSTEMS ONLINE":"Démarrage du système de contrôle"},replaceText:{"Arm And Hammer":"Marteau stratégique","Aura Cannon":"Rayon d'aura","Bomb Deployment":"Déploiement de bombes","Burst/Darkness":"Explosion/Aura","Chain Cannon":"Canon automatique","Chakra Burst":"Explosion d'aura","Demon Simulation":"Chargement : démon","Diffractive Laser":"Laser diffracteur","Diffractive Plasma":"Plasma diffracteur",Ink:"Encre",Load:"Chargement","Magitek Ray":"Rayon magitek","Main Cannon":"Canon principal","Missile Simulation":"Chargement : missiles","Plane Laser":"Laser d'avion",Prey:"Proie","Run Program":"Programme de matérialisation",Shockwave:"Onde de choc","Tentacle Simulation":"Chargement : tentacule","Tentacle(?! )":"Tentacule",Wallop:"Taloche tentaculaire"}},{locale:"ja",replaceSync:{"Air Force":"エアフォース",Bibliotaph:"ビブリオタフ",Dadaluma:"ダダルマー",Guardian:"ガーディアン",Tentacle:"たこあし",Ultros:"オルトロス","WEAPON SYSTEMS ONLINE":"ファイアコントロールシステム起動"},replaceText:{"Arm And Hammer":"アームハンマー","Aura Cannon":"オーラキャノン","Bomb Deployment":"爆弾設置","Burst/Darkness":"バースト/ダークネス","Chain Cannon":"チェーンガン","Chakra Burst":"チャクラバースト","Demon Simulation":"ローディング：デーモン","Diffractive Laser":"拡散レーザー","Diffractive Plasma":"拡散プラズマ",Ink:"墨",Load:"ローディング","Magitek Ray":"魔導レーザー","Main Cannon":"メインカノン","Missile Simulation":"ローディング：ミサイル","Plane Laser":"エアフォース レザー",Prey:"プレイ","Run Program":"実体化プログラム",Shockwave:"衝撃波","Tentacle Simulation":"ローディング：たこあし","Tentacle(?! )":"たこあし",Wallop:"叩きつけ"}},{locale:"cn",replaceSync:{"Air Force":"空军装甲",Bibliotaph:"永世珍本",Dadaluma:"达达鲁玛",Guardian:"守护者",Tentacle:"腕足",Ultros:"奥尔特罗斯","WEAPON SYSTEMS ONLINE":"武器火控系统启动"},replaceText:{"Arm And Hammer":"臂锤","Aura Cannon":"斗气炮","Bomb Deployment":"设置炸弹","Burst/Darkness":"脉轮爆发/黑暗","Chain Cannon":"链式机关炮","Chakra Burst":"脉轮爆发","Demon Simulation":"加载恶魔模拟程序","Diffractive Laser":"扩散射线","Diffractive Plasma":"扩散离子",Ink:"墨汁",Load:"加载","Magitek Ray":"魔导激光","Main Cannon":"主加农炮","Missile Simulation":"加载导弹模拟程序","Plane Laser":"小飞机激光",Prey:"猎物","Run Program":"实体化程序",Shockwave:"冲击波","Tentacle Simulation":"加载腕足模拟程序","Tentacle(?! )":"触手(?! )",Wallop:"敲击"}},{locale:"tc",replaceSync:{"Air Force":"空軍裝甲",Bibliotaph:"永世珍本",Dadaluma:"達達魯瑪",Guardian:"守護者",Tentacle:"腕足",Ultros:"奧爾特羅斯","WEAPON SYSTEMS ONLINE":"武器火控系統啟動"},replaceText:{"Arm And Hammer":"臂錘","Aura Cannon":"鬥氣砲","Bomb Deployment":"設置炸彈","Burst/Darkness":"魔法爆發/深暗","Chain Cannon":"鏈式機關砲","Chakra Burst":"脈輪爆發","Demon Simulation":"載入惡魔模擬程式","Diffractive Laser":"擴散雷射","Diffractive Plasma":"擴散離子",Ink:"墨汁",Load:"載入","Magitek Ray":"魔導雷射","Main Cannon":"主加農砲","Missile Simulation":"載入導彈模擬程式","Plane Laser":"小飛機雷射",Prey:"導彈","Run Program":"實體化程式",Shockwave:"衝擊波","Tentacle Simulation":"載入腕足模擬程式","Tentacle(?! )":"腕足",Wallop:"打擊"}},{locale:"ko",replaceSync:{"Air Force":"에어포스",Bibliotaph:"비블리오타프",Dadaluma:"다다루마",Guardian:"가디언",Tentacle:"문어발",Ultros:"오르트로스","WEAPON SYSTEMS ONLINE":"병기 제어 시스템 기동……"},replaceText:{"Arm And Hammer":"양팔 내리치기","Aura Cannon":"오라 포격","Bomb Deployment":"폭탄 설치","Burst/Darkness":"마법작렬/보이드","Chain Cannon":"기관총","Chakra Burst":"차크라 폭발","Demon Simulation":"불러오기: 악마","Diffractive Laser":"확산 레이저","Diffractive Plasma":"확산 플라스마",Ink:"먹물",Load:"불러오기","Magitek Ray":"마도 레이저","Main Cannon":"주포","Missile Simulation":"불러오기: 미사일","Plane Laser":"에어포스 레이저",Prey:"표식","Run Program":"실체화 프로그램",Shockwave:"충격파","Tentacle Simulation":"불러오기: 문어발","Tentacle(?! )":"문어발",Wallop:"매질"}}]},o7n_default=triggerSet;__add("04-sb/raid/o7n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
11 "Magitek Ray" Ability { id: "276B", source: "Guardian" } window 11,10
21 "Arm And Hammer" Ability { id: "276C", source: "Guardian" }
31 "Prey" Ability { id: "276D", source: "Guardian" }
39 "Load" Ability { id: "275C", source: "Guardian" }
200 "--sync--" GainsEffect { effectId: "5D1", effect: "Ultros Simulation", target: "Guardian" } window 2000,2000
203 "Ink" Ability { id: "275D", source: "Guardian" }
209 "Diffractive Plasma" Ability { id: "276E", source: "Guardian" }
219 "Tentacle Simulation" Ability { id: "275E", source: "Guardian" }
223 "Tentacle" Ability { id: "275F", source: "Tentacle" }
229 "Wallop" Ability { id: "2760", source: "Tentacle" }
231 "Run Program" Ability { id: "276F", source: "Guardian" }
237 "--untargetable--" Ability { id: "2937", source: "Guardian" }
244 "Chain Cannon" duration 2
250 "Main Cannon" Ability { id: "2771", source: "Guardian" }
253 "--targetable--" Ability { id: "2938", source: "Guardian" }
260 "Diffractive Plasma" Ability { id: "276E", source: "Guardian" }
266 "Magitek Ray" Ability { id: "276B", source: "Guardian" } # drift 0.35
275 "Arm And Hammer" Ability { id: "276C", source: "Guardian" }
284 "Load" Ability { id: "275C", source: "Guardian" }
400 "--sync--" GainsEffect { effectId: "5D3", effect: "Dadaluma Simulation", target: "Guardian" } window 2000,2000
404 "Shockwave" Ability { id: "2766", source: "Guardian" }
415 "--sync--" Ability { id: "276B", source: "Guardian" } jump 1215 # rare version
424 "Chakra Burst" Ability { id: "276A", source: "Guardian" }
427 "Run Program" Ability { id: "276F", source: "Guardian" }
436 "Aura Cannon"
441 "Prey" Ability { id: "276D", source: "Guardian" }
449 "Magitek Ray" Ability { id: "276B", source: "Guardian" }
460 "Load" Ability { id: "275C", source: "Guardian" }
600 "--sync--" GainsEffect { effectId: "5D2", effect: "Air Force Simulation", target: "Guardian" } window 2000,2000
604 "Diffractive Laser" Ability { id: "2761", source: "Guardian" }
613 "Missile Simulation" Ability { id: "2764", source: "Guardian" }
614 "--sync--" Ability { id: "276F", source: "Guardian" } jump 1014 # rare version
623 "Diffractive Plasma" Ability { id: "276E", source: "Guardian" }
637 "Bomb Deployment" Ability { id: "2762", source: "Guardian" }
648 "Arm And Hammer" Ability { id: "276C", source: "Guardian" }
659 "Run Program" Ability { id: "276F", source: "Guardian" }
672 "Prey" Ability { id: "276D", source: "Guardian" }
678 "Plane Laser"
682 "Diffractive Plasma" Ability { id: "276E", source: "Guardian" }
688 "Load" Ability { id: "275C", source: "Guardian" }
800 "--sync--" GainsEffect { effectId: "5D4", effect: "Bibliotaph Simulation", target: "Guardian" } window 2000,2000
817 "Demon Simulation" Ability { id: "2752", source: "Guardian" }
824 "Run Program" Ability { id: "276F", source: "Guardian" }
838 "Burst/Darkness" Ability { id: "29(BF|C0)", source: "Bibliotaph" }
840 "Magitek Ray" Ability { id: "276B", source: "Guardian" }
851 "Arm And Hammer" Ability { id: "276C", source: "Guardian" }
860 "Diffractive Plasma" Ability { id: "276E", source: "Guardian" }
870 "Load" Ability { id: "275C", source: "Guardian" }
1000 "--sync--"
1004 "Diffractive Laser" Ability { id: "2761", source: "Guardian" }
1014 "Run Program" Ability { id: "276F", source: "Guardian" }
1033 "Missile Simulation" Ability { id: "2764", source: "Guardian" }
1034 "Plane Laser"
1036 "--untargetable--" Ability { id: "2937", source: "Guardian" }
1043 "Chain Cannon" duration 2
1049 "Main Cannon" Ability { id: "2771", source: "Guardian" }
1052 "--targetable--" Ability { id: "2938", source: "Guardian" }
1062 "Bomb Deployment" Ability { id: "2762", source: "Guardian" }
1085 "Load" Ability { id: "275C", source: "Guardian" }
1200 "--sync--"
1204 "Shockwave" Ability { id: "2766", source: "Guardian" }
1215 "Magitek Ray" Ability { id: "276B", source: "Guardian" }
1224 "Chakra Burst" Ability { id: "276A", source: "Guardian" }
1227 "Magitek Ray" Ability { id: "276B", source: "Guardian" }
1238 "Diffractive Plasma" Ability { id: "276E", source: "Guardian" }
1246 "Prey" Ability { id: "276D", source: "Guardian" }
1254 "Arm And Hammer" Ability { id: "276C", source: "Guardian" }
1266 "Load" Ability { id: "275C", source: "Guardian" }`);__add("04-sb/raid/o7n.ts",o7n_default);})();
