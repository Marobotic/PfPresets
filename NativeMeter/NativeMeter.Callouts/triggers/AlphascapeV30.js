(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"AlphascapeV30",zoneId:zone_id_default.AlphascapeV30,timelineFile:"o11n.txt",timelineTriggers:[{id:"O11N Blaster",regex:/Blaster/,beforeSeconds:3,condition:data=>data.role==="tank"||data.job==="BLU",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Tank Tether",de:"Tank Verbindung",fr:"Lien tank",ja:"タンク 線を取る",cn:"坦克接线远离人群",ko:"탱 블래스터 징",tc:"坦克接線遠離人群"}}}],triggers:[{id:"O11N Atomic Ray",type:"StartsUsing",netRegex:{id:"3286",source:"Omega",capture:!1},response:Responses.aoe()},{id:"O11N Mustard Bomb",type:"StartsUsing",netRegex:{id:"3287",source:"Omega"},response:Responses.tankBuster("alarm")},{id:"O11N Cannon Cleanup",type:"StartsUsing",netRegex:{id:"328[13]",source:"Omega",capture:!1},delaySeconds:15,run:data=>delete data.lastWasStarboard},{id:"O11N Starboard Cannon 1",type:"StartsUsing",netRegex:{id:"328[12]",source:"Omega",capture:!1},condition:data=>data.lastWasStarboard===void 0,response:Responses.goLeft(),run:data=>data.lastWasStarboard=!0},{id:"O11N Larboard Cannon 1",type:"StartsUsing",netRegex:{id:"328[34]",source:"Omega",capture:!1},condition:data=>data.lastWasStarboard===void 0,response:Responses.goRight(),run:data=>data.lastWasStarboard=!1},{id:"O11N Starboard Cannon 2",type:"StartsUsing",netRegex:{id:"3282",source:"Omega",capture:!1},condition:data=>data.lastWasStarboard!==void 0,alertText:(data,_matches,output)=>data.lastWasStarboard?output.moveLeft():output.stayLeft(),outputStrings:{moveLeft:{en:"Move (Left)",de:"Bewegen (Links)",fr:"Bougez (À gauche)",ja:"動け (左へ)",cn:"穿（左边）",ko:"이동 (왼쪽)",tc:"移動（左邊）"},stayLeft:{en:"Stay (Left)",de:"Stehenbleiben (Links)",fr:"Restez (À gauche)",ja:"そのまま (左に)",cn:"停（左边）",ko:"멈추기 (왼쪽)",tc:"停（左邊）"}}},{id:"O11N Larboard Cannon 2",type:"StartsUsing",netRegex:{id:"3284",source:"Omega",capture:!1},condition:data=>data.lastWasStarboard!==void 0,alertText:(data,_matches,output)=>data.lastWasStarboard?output.stayRight():output.moveRight(),outputStrings:{stayRight:{en:"Stay (Right)",de:"Stehenbleiben (Rechts)",fr:"Restez (À droite)",ja:"そのまま (右に)",cn:"停（右边）",ko:"멈추기 (오른쪽)",tc:"停（右邊）"},moveRight:{en:"Move (Right)",de:"Bewegen (Rechts)",fr:"Bougez (À droite)",ja:"動け (右へ)",cn:"穿（右边）",ko:"이동 (오른쪽)",tc:"移動（右邊）"}}},{id:"O11N Ballistic Missile",type:"HeadMarker",netRegex:{id:"0065"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop Fire Outside",de:"Feuer draußen ablegen",fr:"Déposez le feu à l'extérieur",cn:"远离放火圈",ko:"불 장판 바깥으로 유도",tc:"遠離放火圈"}}},{id:"O11N Electric Slide",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"O11N Delta Attack",type:"StartsUsing",netRegex:{id:"327B",source:"Omega",capture:!1},delaySeconds:3,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Use duty action on Conductive Focus",de:'Benutze Spezialkommando auf "Ziel des Blitzstrahls"',fr:"Utilisez l'action spéciale sur le Point de convergence électrique",cn:"对雷力投射点使用任务指令",ko:"뇌력 투사 지점에 교란기 사용",tc:"對雷力投射點使用任務指令"}}}],timelineReplace:[{locale:"de",replaceSync:{"Engaging Delta Attack protocol":"Reinitialisiere Deltaprotokoll","Level Checker":"Monitor",Omega:"Omega","Program failure detected":"<biep> Programmfehler registriert.","Rocket Punch":"Raketenschlag"},replaceText:{"Atomic Ray":"Atomstrahlung","Ballistic Impact":"Ballistischer Einschlag","Ballistic Missile":"Ballistische Rakete",Blaster:"Blaster","Delta Attack":"Delta-Attacke","Electric Slide":"Elektrosturz",Executable:"Programmstart",Flamethrower:"Flammenwerfer","Force Quit":"Erzwungenes Herunterfahren","Mustard Bomb":"Senfbombe","Peripheral Synthesis":"Ausdrucken","Program Loop":"Programmschleife",Reformat:"Optimierung",Reset:"Zurücksetzen",Rush:"Stürmen","Starboard/Larboard Cannon":"Steuerbord/Backbord Kanone"}},{locale:"fr",replaceSync:{"Engaging Delta Attack protocol":"Nécessité d'utiliser l'attaque Delta","Level Checker":"vérifiniveau",Omega:"Oméga","Program failure detected":"Arrêt de la boucle de programme Alpha...","Rocket Punch":"Astéropoing"},replaceText:{"\\?":" ?","Atomic Ray":"Rayon atomique","Ballistic Impact":"Impact de missile","Ballistic Missile":"Tir de missile",Blaster:"Électrochoc","Delta Attack":"Attaque Delta","Electric Slide":"Glissement Oméga",Executable:"Exécution de programme",Flamethrower:"Lance-flammes","Force Quit":"Interruption forcée","Mustard Bomb":"Obus d'ypérite","Peripheral Synthesis":"Impression","Program Loop":"Boucle de programme",Reformat:"Optimisation",Reset:"Réinitialisation",Rush:"Ruée","Starboard/Larboard Cannon":"Tribord/Bâbord"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Engaging Delta Attack protocol":"デルタアタックの必要性を認定します","Level Checker":"レベルチェッカー",Omega:"オメガ","Program failure detected":"サークルプログラム・アルファの失敗を確認……","Rocket Punch":"ロケットパンチ"},replaceText:{"Atomic Ray":"アトミックレイ","Ballistic Impact":"ミサイル着弾","Ballistic Missile":"ミサイル発射",Blaster:"ブラスター","Delta Attack":"デルタアタック","Electric Slide":"オメガスライド",Executable:"プログラム実行",Flamethrower:"火炎放射","Force Quit":"強制終了","Mustard Bomb":"マスタードボム","Peripheral Synthesis":"プリントアウト","Program Loop":"サークルプログラム",Reformat:"最適化",Reset:"初期化",Rush:"突進","Starboard/Larboard Cannon":"右舷/左舷・波動砲"}},{locale:"cn",replaceSync:{"Engaging Delta Attack protocol":"认定有必要使用三角攻击。","Level Checker":"等级检测仪",Omega:"欧米茄","Program failure detected":"确认到循环程序·阿尔法启动失败……","Rocket Punch":"火箭飞拳"},replaceText:{"Atomic Ray":"原子射线","Ballistic Impact":"导弹命中","Ballistic Missile":"导弹发射",Blaster:"冲击波","Delta Attack":"三角攻击","Electric Slide":"欧米茄滑跃",Executable:"运行程序",Flamethrower:"火焰喷射器","Force Quit":"强制结束","Mustard Bomb":"芥末爆弹","Peripheral Synthesis":"生成外设","Program Loop":"循环程序",Reformat:"最优化",Reset:"初始化",Rush:"突进","Starboard/Larboard Cannon":"右/左舷齐射·波动炮"}},{locale:"tc",replaceSync:{"Engaging Delta Attack protocol":"認定有必要使用三角攻擊。","Level Checker":"等級檢測儀",Omega:"歐米茄","Program failure detected":"確認到循環程式·阿爾法啟動失敗……","Rocket Punch":"火箭拳擊"},replaceText:{"Atomic Ray":"原子射線","Ballistic Impact":"導彈命中","Ballistic Missile":"導彈發射",Blaster:"衝擊波","Delta Attack":"三角攻擊","Electric Slide":"歐米茄滑躍",Executable:"執行程式",Flamethrower:"火炎放射","Force Quit":"強制結束","Mustard Bomb":"芥末炸彈","Peripheral Synthesis":"生成外設","Program Loop":"循環程式",Reformat:"最佳化",Reset:"初始化",Rush:"突進","Starboard/Larboard Cannon":"右/左舷齊射·波動砲"}},{locale:"ko",replaceSync:{"Engaging Delta Attack protocol":"델타 공격의 필요성을 인정합니다","Level Checker":"레벨 측정기",Omega:"오메가","Program failure detected":"순환 프로그램 알파 실패 확인…….","Rocket Punch":"로켓 주먹"},replaceText:{"Atomic Ray":"원자 파동","Ballistic Impact":"미사일 착탄","Ballistic Missile":"미사일 발사",Blaster:"블래스터","Delta Attack":"델타 공격","Electric Slide":"오메가 슬라이드",Executable:"프로그램 실행",Flamethrower:"화염 방사","Force Quit":"강제 종료","Mustard Bomb":"겨자 폭탄","Peripheral Synthesis":"출력","Program Loop":"순환 프로그램",Reformat:"최적화",Reset:"초기화",Rush:"돌진","Starboard/Larboard Cannon":"좌/우현 사격 파동포"}}]},o11n_default=triggerSet;__add("04-sb/raid/o11n.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
12.8 "Atomic Ray" Ability { id: "3286", source: "Omega" } window 20,80
24.9 "Mustard Bomb" Ability { id: "3287", source: "Omega" }
27.0 "Ballistic Missile?" Ability { id: "327E", source: "Omega" } window 30,40 jump 2227
37.1 "Flamethrower?"
38.1 "Starboard/Larboard Cannon?" Ability { id: "328[13]", source: "Omega" } window 40,40 jump 1138.1
43.8 "Starboard/Larboard Cannon?"
1138.1 "Starboard/Larboard Cannon" Ability { id: "328[13]", source: "Omega" }
1143.8 "Starboard/Larboard Cannon" Ability { id: "328[24]", source: "Omega" }
1146.5 "Ballistic Missile" Ability { id: "327E", source: "Omega" }
1156.7 "Flamethrower" Ability { id: "327D", source: "Omega" }
1156.7 "Ballistic Impact" Ability { id: "327F", source: "Omega" }
1167.8 "Mustard Bomb" Ability { id: "3287", source: "Omega" } # drift 0.044
1178.7 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" } window 50,10 jump 2478.7
1203.5 "Peripheral Synthesis"
1217.6 "Flamethrower"
1227.8 "Atomic Ray"
2227.0 "Ballistic Missile" Ability { id: "327E", source: "Omega" }
2237.1 "Flamethrower" Ability { id: "327D", source: "Omega" }
2237.1 "Ballistic Impact" Ability { id: "327F", source: "Omega" }
2248.2 "Mustard Bomb" Ability { id: "3287", source: "Omega" }
2261.4 "Starboard/Larboard Cannon" Ability { id: "328[13]", source: "Omega" }
2267.0 "Starboard/Larboard Cannon" Ability { id: "328[24]", source: "Omega" }
2278.7 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" } window 50,10 jump 2478.7
2303.5 "Peripheral Synthesis"
2317.6 "Flamethrower"
2327.8 "Atomic Ray"
2478.7 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" }
2503.5 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" }
2517.6 "Flamethrower" Ability { id: "327D", source: "Omega" }
2527.8 "Atomic Ray" Ability { id: "3286", source: "Omega" }
2534.5 "Program Loop" Ability { id: "3273", source: "Omega" } window 150,150
2534.5 "--untargetable--"
2549.6 "Executable 1" Ability { id: "35A8", source: "Level Checker" }
2570.6 "Executable 2" Ability { id: "35A8", source: "Level Checker" }
2574.6 "Reset" Ability { id: "35AA", source: "Level Checker" }
2578.6 "Reformat" Ability { id: "35A9", source: "Level Checker" }
2587.6 "--sync--" StartsUsing { id: "327A", source: "Level Checker" }
2611.6 "Force Quit" Ability { id: "327A", source: "Level Checker" }
2996.0 "--sync--" BattleTalk2 { instanceContentTextId: "4E8D" } window 2996,100
3007.0 "--sync--" StartsUsing { id: "327B", source: "Omega" } window 3007,100
3037.0 "Delta Attack" Ability { id: "327B", source: "Omega" } window 3037,100
3048.4 "--targetable--"
3060.3 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" } window 10,10
3070.5 "Flamethrower" Ability { id: "327D", source: "Omega" }
3072.9 "Rush" Ability { id: "359C", source: "Rocket Punch" }
3078.7 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" }
3081.8 "Ballistic Missile" Ability { id: "327E", source: "Omega" }
3091.3 "Rush" Ability { id: "359C", source: "Rocket Punch" } # drift -0.041999
3091.9 "Ballistic Impact" Ability { id: "327F", source: "Omega" }
3101.0 "Electric Slide" Ability { id: "3285", source: "Omega" }
3115.3 "Mustard Bomb" Ability { id: "3287", source: "Omega" }
3117.6 "Blaster" Ability { id: "3280", source: "Omega" }
3127.7 "Starboard/Larboard Cannon" Ability { id: "328[13]", source: "Omega" }
3133.4 "Starboard/Larboard Cannon" Ability { id: "328[24]", source: "Omega" }
3140.1 "Atomic Ray" Ability { id: "3286", source: "Omega" }
3150.3 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" } # drift 0.046
3163.0 "Rush" Ability { id: "359C", source: "Rocket Punch" }
3175.1 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" }
3185.3 "Flamethrower" Ability { id: "327D", source: "Omega" }
3187.6 "Rush" Ability { id: "359C", source: "Rocket Punch" }
3196.4 "Atomic Ray" Ability { id: "3286", source: "Omega" }
3204.5 "Ballistic Missile" Ability { id: "327E", source: "Omega" } # drift 0.042
3214.6 "Flamethrower" Ability { id: "327D", source: "Omega" }
3214.6 "Ballistic Impact" Ability { id: "327F", source: "Omega" }
3221.7 "Starboard/Larboard Cannon" Ability { id: "328[13]", source: "Omega" }
3227.3 "Starboard/Larboard Cannon" Ability { id: "328[24]", source: "Omega" }
3237.1 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" }
3249.8 "Rush" Ability { id: "359C", source: "Rocket Punch" }
3255.6 "Electric Slide" Ability { id: "3285", source: "Omega" } # drift -0.049
3262.7 "Starboard/Larboard Cannon" Ability { id: "328[13]", source: "Omega" }
3268.4 "Starboard/Larboard Cannon" Ability { id: "328[24]", source: "Omega" }
3275.0 "Atomic Ray" Ability { id: "3286", source: "Omega" } # drift 0.042999
3290.3 "Mustard Bomb" Ability { id: "3287", source: "Omega" }
3303.5 "Mustard Bomb" Ability { id: "3287", source: "Omega" }
3305.6 "Blaster" Ability { id: "3280", source: "Omega" } # drift 0.046001
3314.8 "Atomic Ray" Ability { id: "3286", source: "Omega" }
3320.9 "Atomic Ray" Ability { id: "3286", source: "Omega" }
3334.2 "Peripheral Synthesis" Ability { id: "3270", source: "Omega" } window 50,50 jump 3060.3
3344.4 "Flamethrower"
3346.8 "Rush"
3352.6 "Peripheral Synthesis"
3355.7 "Ballistic Missile"`);__add("04-sb/raid/o11n.ts",o11n_default);})();
