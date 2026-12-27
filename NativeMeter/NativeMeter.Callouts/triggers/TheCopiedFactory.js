(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"TheCopiedFactory",zoneId:zone_id_default.TheCopiedFactory,timelineFile:"the_copied_factory.txt",timelineTriggers:[{id:"Copied Flight Unit Lightfast",regex:/Lightfast Blade/,beforeSeconds:15,infoText:(data,_matches,output)=>{if(data.lightfastCount=(data.lightfastCount??0)+1,data.lightfastCount===3)return output.text()},outputStrings:{text:{en:"Be Near Boss",de:"sei in der Nähe des Bosses",fr:"Placez-vous près du boss",ja:"ボスに貼りつく",cn:"靠近Boss",ko:"보스 근처로",tc:"靠近Boss"}}},{id:"Copied Engels Demolish Structure",regex:/Demolish Structure/,beforeSeconds:15,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move to South Edge",de:"zur südlichen Kante",fr:"Allez vers le bord sud",ja:"南へ",cn:"前往下半场边缘",ko:"남쪽으로",tc:"前往南半場邊緣"}}}],triggers:[{id:"Copied Serial Forceful Impact",type:"StartsUsing",netRegex:{id:"48CF",source:"Serial-Jointed Command Model",capture:!1},response:Responses.aoe()},{id:"Copied Serial Energy Assault",type:"StartsUsing",netRegex:{id:"48B5",source:"Serial-Jointed Command Model",capture:!1},response:Responses.getBehind()},{id:"Copied Serial High-Caliber Laser",type:"StartsUsing",netRegex:{id:"48FA",source:"Serial-Jointed Service Model",capture:!1},suppressSeconds:15,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look for Lasers",de:"Pass auf die Laser auf",fr:"Repérez les lasers",ja:"レーザーを避ける",cn:"小心激光",ko:"레이저 확인",tc:"小心雷射"}}},{id:"Copied Serial Clanging Blow",type:"StartsUsing",netRegex:{id:"48CE",source:"Serial-Jointed Command Model"},response:Responses.tankBuster()},{id:"Copied Serial Centrifugal Spin",type:"StartsUsing",netRegex:{id:"48C8",source:"Serial-Jointed Command Model",capture:!1},response:Responses.goSides()},{id:"Copied Serial Sidestriking Spin",type:"StartsUsing",netRegex:{id:"48CA",source:"Serial-Jointed Command Model",capture:!1},response:Responses.goFrontBack()},{id:"Copied Serial Shockwave",type:"StartsUsing",netRegex:{id:"48C3",source:"Serial-Jointed Command Model",capture:!1},response:Responses.knockback("info")},{id:"Copied Hobbes Laser-Resistance Test",type:"StartsUsing",netRegex:{id:"4805",source:"Hobbes",capture:!1},response:Responses.aoe()},{id:"Copied Hobbes Right Arm",type:"SystemLogMessage",netRegex:{id:"253D",capture:!1},infoText:(_data,_matches,output)=>output.text(),run:data=>data.alliance??(data.alliance="A"),outputStrings:{text:{en:"Dodge Moving Circle",de:"Bewegenden Kreisen ausweichen",fr:"Esquivez les cercles mouvants",ja:"動いてるサークルを避ける",cn:"躲避旋转扇形和月环",ko:"시계방향 회전하면서 나오는 장판 피하기",tc:"躲避旋轉扇形和月環"}}},{id:"Copied Hobbes Flamethrowers",type:"SystemLogMessage",netRegex:{id:"253B",capture:!1},alertText:(_data,_matches,output)=>output.text(),run:data=>data.alliance??(data.alliance="B"),outputStrings:{text:{en:"Look Behind For Flamethrowers",de:"Flammenwerfer hinter dir",fr:"Repérez les lance-flammes derrière",ja:"後ろに火炎放射器",cn:"观察后方喷火",ko:"뒤에서 불 나오는 곳 확인",tc:"小心後方噴火"}}},{id:"Copied Hobbes Left Arm 1",type:"SystemLogMessage",netRegex:{id:"253C",capture:!1},durationSeconds:6,response:Responses.getOut("info"),run:data=>data.alliance??(data.alliance="C")},{id:"Copied Hobbes Left Arm 2",type:"SystemLogMessage",netRegex:{id:"253C",capture:!1},delaySeconds:8,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dodge Falling Walls",de:"Den fallenden Wände asuweichen",fr:"Esquivez les murs tombants",ja:"倒れてくる壁を避ける",cn:"躲避倒塌箱壁",ko:"넘어지는 벽 피하기",tc:"躲避倒塌箱壁"}}},{id:"Copied Hobbes Left Arm 3",type:"SystemLogMessage",netRegex:{id:"253C",capture:!1},delaySeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Spread Tethers",de:"Verbindungen Verteilen",fr:"Dispersez les liens",ja:"線を重ならないように散開",cn:"散开放置连线",ko:"산개 선 (탱 혼자도 가능)",tc:"散開放置連線"}}},{id:"Copied Hobbes Short Missile",type:"HeadMarker",netRegex:{id:"00C4"},condition:conditions_default.targetIsYou(),response:Responses.spread("alert")},{id:"Copied Hobbes Laser Sight",type:"StartsUsing",netRegex:{id:"4807",source:"Hobbes",capture:!1},response:Responses.stackMarker()},{id:"Copied Hobbes Electric Floor",type:"SystemLogMessage",netRegex:{id:"2538",capture:!1},durationSeconds:10,suppressSeconds:15,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dodge Electric Floor",de:"Elektrischem Boden ausweichen",fr:"Esquivez le sol électrifié",ja:"電気床を避ける",cn:"躲避带电地板",ko:"바닥 장판 피하기",tc:"躲避帶電地板"}}},{id:"Copied Hobbes Conveyer Belts",type:"SystemLogMessage",netRegex:{id:"2539",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Conveyor Belts",de:"Förderbänder",fr:"Tapis roulant",ja:"ローラーコンベア",cn:"传送带",ko:"컨베이어 벨트",tc:"傳送帶"}}},{id:"Copied Hobbes Oil 1",type:"SystemLogMessage",netRegex:{id:"253A",capture:!1},durationSeconds:3,suppressSeconds:15,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Oil Vats",de:"Ölbehälter",fr:"Cuves à huile",ja:"オイルが沸く",cn:"躲避热油地板",ko:"뚫린 바닥 피하기",tc:"躲避熱油地板"}}},{id:"Copied Hobbes Oil 2",type:"SystemLogMessage",netRegex:{id:"253A",capture:!1},delaySeconds:6,durationSeconds:3,suppressSeconds:15,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Oil Vats",de:"Ölbehälter",fr:"Cuves à huile",ja:"オイルが沸く",cn:"躲避热油地板",ko:"뚫린 바닥 피하기",tc:"躲避熱油地板"}}},{id:"Copied Goliath Tank Exploder",type:"Tether",netRegex:{id:"0011",source:"Medium Exploder"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Exploder on YOU",de:"Explosion auf DIR",fr:"Explosion sur VOUS",ja:"自分に自爆",cn:"自爆点名",ko:"폭발 징",tc:"自爆點名"}}},{id:"Copied Flight Unit 360 Bombing Manuever",type:"StartsUsing",netRegex:{id:"4941",source:"Flight Unit",capture:!1},response:Responses.aoe()},{id:"Copied Flight Unit Ballistic Impact",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),response:Responses.spread("alert")},{id:"Copied Engels Marx Smash Right",type:"StartsUsing",netRegex:{id:"4727",source:"Engels",capture:!1},response:Responses.goRight()},{id:"Copied Engels Marx Smash Left",type:"StartsUsing",netRegex:{id:"4726",source:"Engels",capture:!1},response:Responses.goLeft()},{id:"Copied Engels Marx Smash Forward",type:"StartsUsing",netRegex:{id:"472E",source:"Engels",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Front and Center",de:"Vorne und Mitte",fr:"Devant et au centre",ja:"前方の中へ",cn:"前方中间",ko:"앞으로 => 중앙으로",tc:"前方中間"}}},{id:"Copied Engels Marx Smash Back",type:"StartsUsing",netRegex:{id:"472A",source:"Engels",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Back and Sides",de:"Hinten und Seiten",fr:"Derrière et sur les côtés",ja:"後方の横へ",cn:"后方两侧",ko:"뒤로 => 양옆으로",tc:"後方兩側"}}},{id:"Copied Engels Marx Crush",type:"StartsUsing",netRegex:{id:"4746",source:"Engels",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Claws",de:"Klauen töten",fr:"Tuez les pinces",ja:"マルクスを倒す",cn:"击杀电锯",ko:"양옆 톱 처리",tc:"擊殺電鋸"}}},{id:"Copied Engels Precision Guided Missile",type:"HeadMarker",netRegex:{id:"00C6"},condition:conditions_default.targetIsYou(),response:Responses.tankBuster("info")},{id:"Copied Engels Diffuse Laser",type:"StartsUsing",netRegex:{id:"4755",source:"Engels",capture:!1},response:Responses.aoe()},{id:"Copied Engels Energy Barrage 1",type:"StartsUsing",netRegex:{id:"473C",source:"Engels",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go Sides (Near Front)",de:"Zu den Seiten (Nahe der Front)",fr:"Allez sur les côtés (vers l'avant)",ja:"横へ (前に近づく)",cn:"两侧（靠近前方）",ko:"양옆으로 (앞 근처)",tc:"兩側 (靠近前方)"}}},{id:"Copied Engels Energy Barrage",type:"StartsUsing",netRegex:{id:"473C",source:"Engels",capture:!1},delaySeconds:8,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Towers",de:"Türme nehmen",fr:"Prenez les tours",ja:"塔を踏む",cn:"踩塔",ko:"장판 하나씩 들어가기",tc:"踩塔"}}},{id:"Copied Engels Incendiary Bombing",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Puddle on YOU",de:"Fläche auf dir",fr:"Zone au sol sur VOUS",ja:"自分に水溜り",cn:"火圈点名",ko:"징 대상자",tc:"火圈點名"}}},{id:"Copied Engels Guided Missile",type:"HeadMarker",netRegex:{id:"00C5"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Out + Dodge Homing AoE",de:"Geh Raus + Zielsuch-AoE ausweichen",fr:"À l'extérieur + Esquivez l'AoE",ja:"外 + AoE",cn:"远离人群 + 躲避追踪AOE",ko:"바깥으로 빠지고 따라오는 장판 피하기",tc:"遠離人群 + 躲避追蹤AOE"}}},{id:"Copied Engels Reverse-Jointed Goliaths",type:"Ability",netRegex:{id:"473F",source:"Engels",capture:!1},durationSeconds:4,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Adds (Ignore Small)",de:"Adds (kleine ignorieren)",fr:"Adds (ignorez les petits)",ja:"雑魚 (小さいのは無視)",cn:"小怪（忽略小的）",ko:"쫄 나옴 (작은건 무시)",tc:"小怪 (無視小的)"}}},{id:"Copied Engels Incendiary Saturation Bombing",type:"StartsUsing",netRegex:{id:"474E",source:"Engels",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Front and Center",de:"Vorne und Mitte",fr:"Devant et au centre",ja:"前方の中へ",cn:"前方中间",ko:"앞 중앙",tc:"前方中間"}}},{id:"Copied Engels Marx Thrust",type:"StartsUsing",netRegex:{id:"48A8",source:"Engels",capture:!1},delaySeconds:9,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look For Wall Saws",de:"Halt nach den kleinen Sägen ausschau",fr:"Repérez les scies murales",ja:"マルクス突撃",cn:"观察两侧电锯",ko:"양옆 톱 확인",tc:"小心兩側電鋸"}}},{id:"Copied 9S Neutralization",type:"StartsUsing",netRegex:{id:"48F5",source:"9S-Operated Walking Fortress"},response:Responses.tankBuster()},{id:"Copied 9S Laser Saturation",type:"StartsUsing",netRegex:{id:"48F6",source:"9S-Operated Walking Fortress",capture:!1},response:Responses.aoe()},{id:"Copied 9S Laser Turret",type:"StartsUsing",netRegex:{id:"4A74",source:"9S-Operated Walking Fortress",capture:!1},response:Responses.awayFromFront()},{id:"Copied 9S Ballistic Impact",type:"HeadMarker",netRegex:{id:"008B"},condition:conditions_default.targetIsYou(),response:Responses.spread("alert")},{id:"Copied 9S Goliath Laser Turret",type:"HeadMarker",netRegex:{id:"00A4"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Laser Buster on YOU",de:"Laser Tankbuster auf DIR",fr:"Tank buster laser sur VOUS",ja:"自分にレーザー",cn:"激光点名",ko:"레이저 대상자",tc:"雷射點名"}}},{id:"Copied 9S Fore-Hind Cannons",type:"StartsUsing",netRegex:{id:"48DF",source:"9S-Operated Walking Fortress",capture:!1},response:Responses.goSides("info")},{id:"Copied 9S Dual-Flank Cannons",type:"StartsUsing",netRegex:{id:"48DE",source:"9S-Operated Walking Fortress",capture:!1},response:Responses.goFrontBack("info")},{id:"Copied 9S Engage Marx Support",type:"StartsUsing",netRegex:{id:"48D3",source:"9S-Operated Walking Fortress",capture:!1},delaySeconds:4,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dodge Overhead Saws",de:"Sägen über dem Kopf ausweichen",fr:"Esquivez les scies aériennes",ja:"マルクス支援",cn:"躲避头顶锯",ko:"톱 없는 쪽으로 피하기",tc:"躲避頭頂鋸"}}},{id:"Copied 9S Serial-Jointed Service Models",type:"Ability",netRegex:{id:"48EA",source:"9S-Operated Walking Fortress",capture:!1},response:Responses.killAdds()},{id:"Copied 9S Engage Goliath Tank Support",type:"StartsUsing",netRegex:{id:"48E5",source:"9S-Operated Walking Fortress",capture:!1},response:Responses.killAdds()},{id:"Copied 9S Hack Goliath Tank",type:"StartsUsing",netRegex:{id:"48E7",source:"9S-Operated Walking Fortress",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go Behind Untethered Tank",de:"Hinter den nicht verbundenen Panzer gehen",fr:"Allez derrière le tank non-lié",ja:"線のない戦車の後ろへ",cn:"躲到没连线的坦克后",ko:"연결되지 않은 탱크 뒤로 숨기",tc:"躲到沒連線的坦克後"}}},{id:"Copied 9S Shrapnel Impact",type:"StartsUsing",netRegex:{id:"48F3",source:"9S-Operated Walking Fortress",capture:!1},suppressSeconds:2,response:Responses.stackMarker("info")},{id:"Copied 9S Bubble",type:"StartsUsing",netRegex:{id:"48EB",source:"9S-Operated Walking Fortress",capture:!1},delaySeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get in the bubble",de:"Geh in die Kuppel",fr:"Allez dans la bulle",ja:"泡に入る",cn:"进入圈圈",ko:"안전지대 안으로 들어가기",tc:"進入圈圈"}}}],timelineReplace:[{locale:"de",replaceSync:{"9S-Operated Flight Unit":"9S' Flugeinheit","9S-Operated Walking Fortress":"9S' mehrbeinig(?:e|er|es|en) Panzer",Engels:"Engels","(?<! )Flight Unit":"Flugeinheit","Goliath Tank":"Goliath-Panzer",Hobbes:"Hobbes",Marx:"Marx","Medium Exploder":"mittelgroß(?:e|er|es|en) Selbstzerstörung","Multi-leg Medium Model":"mittelgroßes mehrbeiniges Modell","Quality assurance":"Warenkontrollhalle","Reverse-jointed Goliath":"Goliath mit Inversgelenk","Serial-jointed Command Model":"Befehlsmodell mit Omnigelenk","Serial-jointed Service Model":"Modell mit Omnigelenk","Small Biped":"kleiner Zweibeiner","Small Flyer":"kleine Flugeinheit","The forward deck":"vordere Deck","The rear deck":"hintere Deck","Warehouse A":"Warenlager A","Warehouse B":"Warenlager B","Warehouse C":"Warenlager C"},replaceText:{"360-Degree Bombing Maneuver":"Offensive: Raketenring",Adds:"Adds","Anti-Personnel Missile":"Antipersonenrakete","Area Bombardment":"Blindraketen","Area Bombing Maneuver":"Offensive: Raketensalve","Arm Laser":"Armlaser",Cannons:"Kanonen","Clanging Blow":"Schwerer Angriff","Convenient Self-Destruction":"Selbstsprengung","Crusher Adds":"Zangenrad Adds","Crushing Wheel":"Zangenradoffensive","Demolish Structure":"Terraintilgung","Diffuse Laser":"Diffusionslaser","Energy Assault":"Energieschauer","Energy Barrage":"Energetisches Sperrfeuer","Energy Blast":"Energetische Explosion","Energy Bombardment":"Energiemörser","Energy Ring":"Omnidirektionalenergie","Engage Goliath Tank Support":"Verstärkung: Goliath-Panzer","Engage Marx Support":"Verstärkung: Marx","Exploding Tethers":"Explodierende Verbindungen",Floor:"Boden","Forceful Impact":"Heftiges Beben","Frontal Somersault":"Sprungoffensive","Ground-To-Ground Missile":"Boden-Boden-Rakete","(?<! )Guided Missile":"Lenkraketen","Hack Goliath Tank":"Hacken: Goliath-Panzer","High-Caliber Laser":"Großkaliberlaser","High-Frequency Laser":"Hochfrequenzlaser","High-Powered Laser":"Hochleistungslaser","Incendiary Bombing":"Brandraketen","Incendiary Saturation Bombing":"Streubrandraketen","Laser Saturation":"Omnidirektionallaser","Laser Sight":"Laserbestrahlung","Laser Turret":"Hauptgeschützlaser","Laser-Resistance Test":"Laserresistenztest","Lightfast Blade":"Lichtklingenschnitt","Marx Activation":"Marx-Aktivierung","Marx Crush":"Marxsche Offensive","Marx Impact":"Marxscher Sturz","Marx Smash":"Marxscher Schlag","(?<= )Back":"Hinten","(?<= )Front":"Vorne","Marx Thrust":"Marxscher Ansturm",Neutralization:"Unterwerfung","Precision Guided Missile":"Schwere Lenkrakete","Radiate Heat":"Thermaloffensive","Ring Laser":"Ringlaser",Shockwave:"Schockwelle","Short-Range Missile":"Kurzstreckenrakete","Shrapnel Impact":"Wrackteilregen",Spin:"Rotation","Surface Missile":"Raketenschlag","Systematic Airstrike":"Luftformation","Systematic Siege":"Kesselformation","Systematic Suppression":"Artillerieformation","Systematic Targeting":"Jagdformation","Total Annihilation Maneuver":"Offensive: Totale Vernichtung",Undock:"Abdocken","Wall Mechanic":"Wand Mechanik"}},{locale:"fr",replaceSync:{"9S-operated Flight Unit":"9S : module de vol équipé","9S-Operated Walking Fortress":"9S : avec multipède esclave",Engels:"Engels","(?<! )Flight Unit":"Module de vol","Goliath Tank":"Char Goliath",Hobbes:"Hobbes",Marx:"Marx","Medium Exploder":"Unité kamikaze moyenne","Multi-leg Medium Model":"Multipède moyen","Quality assurance":"la salle de test","Reverse-jointed Goliath":"Goliath articulations inversées","Serial-jointed Command Model":"Modèle multiarticulé : commandant","Serial-jointed Service Model":"Modèle multiarticulé : soldat","Small Biped":"Petit bipède","Small Flyer":"Petite unité volante","The forward deck":"la plate-forme avant","The rear deck":"la plate-forme arrière","Warehouse A":"l'entrepôt A","Warehouse B":"l'entrepôt B","Warehouse C":"l'entrepôt C"},replaceText:{"\\?":" ?","360-Degree Bombing Maneuver":"Attaque : tir de missiles circulaire",Adds:"Adds","Anti-Personnel Missile":"Pluie de missiles antipersonnel","Area Bombardment":"Déluge de missiles","Area Bombing Maneuver":"Attaque : salve de missiles","Arm Laser":"Lasers brachiaux",Cannons:"Canons","Clanging Blow":"Attaque puissante","Convenient Self-Destruction":"Autodestruction","Crusher Adds":"Broyeurs","Crushing Wheel":"Scie circulaire","Demolish Structure":"Démolition de plate-forme","(?<!Wide-Angle )Diffuse Laser":"Laser diffractif","Energy Assault":"Tirs en éventail","Energy Barrage":"Rideau de balles","Energy Blast":"Fission de balle","Energy Bombardment":"Tirs courbes","Energy Ring":"Tirs multidirectionnels","Engage Goliath Tank Support":"Appel de renfort : char Goliath","Engage Marx Support":"Appel de renforts : Marx","Exploding Tethers":"Liens explosifs",Floor:"Sol","Forceful Impact":"Forte secousse","Frontal Somersault":"Attaque sautée","Ground-To-Ground Missile":"Missile sol-sol","(?<! )Guided Missile":"Missile à tête chercheuse","Hack Goliath Tank":"Piratage : char Goliath","High-Caliber Laser":"Laser à large faisceau","High-Frequency Laser":"Laser à haute fréquence","High-Powered Laser":"Laser surpuissant","Incendiary Bombing":"Missiles incendiaires","Incendiary Saturation Bombing":"Salve incendiaire","Laser Saturation":"Laser multidirectionnel","Laser Sight":"Rayon laser","Laser Turret":"Canon laser","Laser-Resistance Test":"Test de résistance au laser","Lightfast Blade":"Lame éclair","Marx Activation":"Activation de Marx","Marx Crush":"Pinçage de Marx","Marx Impact":"Chute de Marx","Marx Smash(?! )":"Coup de Marx","Marx Smash Back":"Coup de Marx Der","Marx Smash Front":"Coup de Marx Dev","Marx Smash B/F":"Coup de Marx Der/Dev","Marx Smash F/B":"Coup de Marx Dev/Der","Marx Smash L/R":"Coup de Marx G/D","Marx Smash R/L":"Coup de Marx D/G","Marx Thrust":"Charge de Marx",Neutralization:"Tir de suppression","Precision Guided Missile":"Missile à tête chercheuse ultraprécise","Radiate Heat":"Relâchement de chaleur","Ring Laser":"Anneau laser",Shockwave:"Onde de choc","Short-Range Missile":"Missiles à courte portée","Shrapnel Impact":"Chute de débris",Spin:"Gyrocoup","Surface Missile":"Missiles sol-sol","Systematic Airstrike":"Formation de bombardement","Systematic Siege":"Formation d'encerclement","Systematic Suppression":"Formation de balayage","Systematic Targeting":"Formation de tir","Total Annihilation Maneuver":"Attaque : bombardement dévastateur",Undock:"Désamarrage","Wall Mechanic":"Mécanique du mur","Wide-Angle Diffuse Laser":"Super laser diffractif"}},{locale:"ja",replaceSync:{"9S-operated Flight Unit":"９Ｓ：飛行ユニット装備","9S-Operated Walking Fortress":"９Ｓ：多脚戦車従属",Engels:"エンゲルス","(?<! )Flight Unit":"飛行ユニット","Goliath Tank":"大型戦車",Hobbes:"ホッブス",Marx:"マルクス","Medium Exploder":"中型自爆","Multi-leg Medium Model":"中型多脚","Quality assurance":"検品場","Reverse-jointed Goliath":"大型逆関節","Serial-jointed Command Model":"多関節型：司令機","Serial-jointed Service Model":"多関節型：兵隊機","Small Biped":"小型二足","Small Flyer":"小型飛行体","The forward deck":"前部甲板","The rear deck":"後部甲板","Warehouse A":"倉庫A","Warehouse B":"倉庫B","Warehouse C":"倉庫C"},replaceText:{"Front(?!al)":"前",Back:"後","360-Degree Bombing Maneuver":"攻撃：ミサイル円射","(?<! )Adds":"雑魚","Anti-Personnel Missile":"対人ミサイル乱射","Area Bombardment":"ミサイル乱射","Area Bombing Maneuver":"攻撃：ミサイル斉射","Arm Laser":"腕部レーザー",Cannons:"カノン","Clanging Blow":"強攻撃","Convenient Self-Destruction":"自爆攻撃","Crusher Adds":"マルクス挟撃","Crushing Wheel":"挟撃ホイール","Demolish Structure":"地形破壊攻撃","(?<! )Diffuse Laser":"拡散レーザー","Energy Assault":"連続エネルギー弾","Energy Barrage":"エネルギー弾幕","Energy Blast":"エネルギー炸裂","Energy Bombardment":"迫撃エネルギー弾","Energy Ring":"全方位エネルギー弾","Engage Goliath Tank Support":"支援要請：大型戦車","Engage Marx Support":"支援要請：マルクス","Exploding Tethers":"爆発",Floor:"床","Forceful Impact":"大震動","Frontal Somersault":"ジャンプ攻撃","Ground-To-Ground Missile":"地対地ミサイル","(?<! )Guided Missile":"誘導ミサイル","Hack Goliath Tank":"ハッキング：大型戦車","High-Caliber Laser":"大口径レーザー","High-Frequency Laser":"高周波レーザー","High-Powered Laser":"高出力レーザー","Incendiary Bombing":"焼尽ミサイル","Incendiary Saturation Bombing":"拡散焼尽ミサイル","Laser Saturation":"全方位レーザー","Laser Sight":"レーザー照射","Laser Turret":"主砲レーザー","Laser-Resistance Test":"耐レーザー検証","Lightfast Blade":"光刃斬機","Marx Activation":"マルクス起動","Marx Crush":"マルクス挟撃","Marx Impact":"マルクス落下","Marx Smash":"マルクス打撃","Marx Thrust":"マルクス突撃",Neutralization:"制圧射撃","Precision Guided Missile":"高性能誘導ミサイル","Radiate Heat":"放熱攻撃","Ring Laser":"リングレーザー","Serial-Jointed Adds":"多関節型雑魚",Shockwave:"衝撃波","Short-Range Missile":"短距離ミサイル","Shrapnel Impact":"残骸落下",Spin:"ぶん回す","Surface Missile":"対地ミサイル","Systematic Airstrike":"空爆陣形","Systematic Siege":"包囲陣形","Systematic Suppression":"掃射陣形","Systematic Targeting":"照準陣形","Tank Adds":"戦車","Total Annihilation Maneuver":"攻撃：殲滅爆撃",Undock:"ドッキング解除","Wide-Angle Diffuse Laser":"広拡散レーザー","Wall Mechanic":"壁のギミック"}},{locale:"cn",replaceSync:{"9S-operated Flight Unit":"9S：装备飞行装置","9S-Operated Walking Fortress":"9S：接入多脚战车",Engels:"昂格士","(?<! )Flight Unit":"飞行装置","Goliath Tank":"大型战车",Hobbes:"霍布斯",Marx:"麦喀士","Medium Exploder":"中型自爆","Multi-leg Medium Model":"中型多脚","Quality assurance":"质检场","Reverse-jointed Goliath":"大型逆关节","Serial-Jointed Command Model":"多关节型：司令机","Serial-Jointed Service Model":"多关节型：士兵机","Small Biped":"小型二足","Small Flyer":"小型飞行体","The forward deck":"前部甲板","The rear deck":"后部甲板","Warehouse A":"仓库A","Warehouse B":"仓库B","Warehouse C":"仓库C"},replaceText:{"360-Degree Bombing Maneuver":"攻击：周边导弹轰炸","Anti-Personnel Missile":"对人导弹乱射","Area Bombardment":"导弹乱射","Area Bombing Maneuver":"攻击：追踪导弹轰炸","Arm Laser":"腕部激光",Cannons:"加农","Clanging Blow":"强攻击","Convenient Self-Destruction":"自爆攻击","Crusher Adds":"粉碎机小怪","Tank Adds":"坦克小怪","Serial-Jointed Adds":"多关节型小怪","(?<! )Adds":"小怪","Crushing Wheel":"碾轮夹击","Demolish Structure":"地形破坏攻击","Wide-Angle Diffuse Laser":"广角扩散射线","(?<! )Diffuse Laser":"扩散射线","Energy Assault":"连续能量弹","Energy Barrage":"能量弹幕","Energy Blast":"能量炸裂","Energy Bombardment":"迫击能量弹","Energy Ring":"全方位能量弹","Engage Goliath Tank Support":"请求支援：大型战车","Engage Marx Support":"请求支援：麦喀士","Exploding Tethers":"爆炸连线",Floor:"地板","Forceful Impact":"大震动","Frontal Somersault":"跳跃攻击","Ground-To-Ground Missile":"地对地导弹","Precision Guided Missile":"高性能追踪导弹","(?<! )Guided Missile":"追踪导弹","Hack Goliath Tank":"骇入：大型战车","High-Caliber Laser":"大口径激光","High-Frequency Laser":"高周波激光","High-Powered Laser":"高功率激光","Incendiary Bombing":"燃烧导弹","Incendiary Saturation Bombing":"扩散燃烧导弹","Laser Saturation":"全方位激光","Laser Sight":"激光照射","Laser Turret":"主炮激光","Laser-Resistance Test":"耐激光检测","Lightfast Blade":"光刃斩机","Marx Activation":"麦喀士启动","Marx Crush":"麦喀士夹击","Marx Impact":"麦喀士冲击","Marx Smash L/R":"麦喀士打击左/右","Marx Smash R/L":"麦喀士打击右/左","Marx Smash Back":"麦喀士打击后","Marx Smash Front":"麦喀士打击前","Marx Smash F/B":"麦喀士打击前/后","Marx Smash B/F":"麦喀士打击后/前","Marx Smash(?! )":"麦喀士打击","Marx Thrust":"麦喀士突击",Neutralization:"压制射击","Radiate Heat":"放热攻击","Ring Laser":"环形激光",Shockwave:"冲击波","Short-Range Missile":"短途导弹","Shrapnel Impact":"残骸坠落",Spin:"中央/侧方旋转攻击","Surface Missile":"对地导弹","Systematic Airstrike":"空袭阵型","Systematic Siege":"包围阵型","Systematic Suppression":"扫射阵型","Systematic Targeting":"瞄准阵型","Total Annihilation Maneuver":"攻击：歼灭轰炸",Undock:"对接解除","Wall Mechanic":"墙机制"}},{locale:"tc",replaceSync:{"9S-operated Flight Unit":"9S：裝備飛行裝置","9S-Operated Walking Fortress":"9S：接入多腳戰車",Engels:"恩格斯","(?<! )Flight Unit":"飛行裝置","Goliath Tank":"大型戰車",Hobbes:"霍布斯",Marx:"麥喀士","Medium Exploder":"中型自爆","Multi-leg Medium Model":"中型多腳","Quality assurance":"質檢場","Reverse-jointed Goliath":"大型逆關節","Serial-Jointed Command Model":"多關節型：司令機","Serial-Jointed Service Model":"多關節型：士兵機","Small Biped":"小型二足","Small Flyer":"小型飛行體","The forward deck":"前部甲板","The rear deck":"後部甲板","Warehouse A":"倉庫A","Warehouse B":"倉庫B","Warehouse C":"倉庫C"},replaceText:{"360-Degree Bombing Maneuver":"攻擊：周邊導彈轟炸","Anti-Personnel Missile":"導彈命中","Area Bombardment":"導彈亂射","Area Bombing Maneuver":"攻擊：追蹤導彈轟炸","Arm Laser":"腕部雷射",Cannons:"大砲","Clanging Blow":"強攻擊","Convenient Self-Destruction":"自爆攻擊","Crusher Adds":"粉碎機小怪","Tank Adds":"坦克小怪","Serial-Jointed Adds":"多關節型小怪","(?<! )Adds":"小怪","Crushing Wheel":"碾輪夾擊","Demolish Structure":"地形破壞攻擊","Wide-Angle Diffuse Laser":"廣擴散雷射","(?<! )Diffuse Laser":"擴散雷射","Energy Assault":"連續能量彈","Energy Barrage":"能量彈幕","Energy Blast":"能量炸裂","Energy Bombardment":"迫擊能量彈","Energy Ring":"全方位能量彈","Engage Goliath Tank Support":"請求支援：大型戰車","Engage Marx Support":"請求支援：麥喀士","Exploding Tethers":"爆炸連線",Floor:"地板","Forceful Impact":"大震動","Frontal Somersault":"跳躍攻擊","Ground-To-Ground Missile":"導彈命中","Precision Guided Missile":"高性能追蹤導彈","(?<! )Guided Missile":"追蹤導彈","Hack Goliath Tank":"駭入：大型戰車","High-Caliber Laser":"大口徑雷射","High-Frequency Laser":"高周波雷射","High-Powered Laser":"高功率雷射","Incendiary Bombing":"燃燒導彈","Incendiary Saturation Bombing":"擴散燃燒導彈","Laser Saturation":"全方位雷射","Laser Sight":"雷射照射","Laser Turret":"主砲雷射","Laser-Resistance Test":"耐雷射檢測","Lightfast Blade":"光刃斬機","Marx Activation":"麥喀士啟動","Marx Crush":"麥喀士夾擊","Marx Impact":"麥喀士衝擊","Marx Smash L/R":"麥喀士打擊左/右","Marx Smash R/L":"麥喀士打擊右/左","Marx Smash Back":"麥喀士打擊後","Marx Smash Front":"麥喀士打擊前","Marx Smash F/B":"麥喀士打擊前/後","Marx Smash B/F":"麥喀士打擊後/前","Marx Smash(?! )":"麥喀士打擊","Marx Thrust":"麥喀士突擊",Neutralization:"壓制射擊","Radiate Heat":"放熱攻擊","Ring Laser":"環形雷射",Shockwave:"衝擊波","Short-Range Missile":"短途導彈","Shrapnel Impact":"殘骸墜落",Spin:"中央/側方旋轉攻擊","Surface Missile":"對地導彈","Systematic Airstrike":"空襲陣型","Systematic Siege":"包圍陣型","Systematic Suppression":"掃射陣型","Systematic Targeting":"瞄準陣型","Total Annihilation Maneuver":"攻擊：殲滅轟炸",Undock:"對接解除","Wall Mechanic":"牆機制"}},{locale:"ko",replaceSync:{"9S-operated Flight Unit":"9S: 비행 유닛 장비","9S-Operated Walking Fortress":"9S: 다각전차 종속",Engels:"엥겔스","(?<! )Flight Unit":"비행 유닛","(?<! )Goliath Tank":"대형 전차",Hobbes:"홉스",Marx:"마르크스","Medium Exploder":"중형 자폭","Multi-leg Medium Model":"중형 다각","Quality assurance":"검품장","Reverse-jointed Goliath":"대형 역관절","Serial-jointed Command Model":"다관절형: 사령기","Serial-jointed Service Model":"다관절형: 병정기","Small Biped":"소형 이족","Small Flyer":"소형 비행체","The forward deck":"전방 갑판","The rear deck":"후방 갑판","Warehouse A":"창고 A","Warehouse B":"창고 B","Warehouse C":"창고 C"},replaceText:{"Front(?!al)":"앞",Back:"뒤","F/B":"앞/뒤","B/F":"뒤/앞","L/R":"좌/우","R/L":"우/좌","360-Degree Bombing Maneuver":"공격: 미사일 원형 사격","Tank Adds":"대형 전차 쫄","Serial-Jointed Adds":" 다관절형 쫄","(?<! )Adds":"쫄","Anti-Personnel Missile":"대인 미사일 난사","Area Bombardment":"미사일 난사","Area Bombing Maneuver":"공격: 미사일 일제 사격","Arm Laser":"팔 레이저",Cannons:"일제 사격","Clanging Blow":"강공격","Convenient Self-Destruction":"자폭 공격","Crusher Adds":"분쇄","Crushing Wheel":"협공 차륜","Demolish Structure":"지형 파괴 공격","(?<! )Diffuse Laser":"확산 레이저","Energy Assault":"연속 에너지탄","Energy Barrage":"에너지 탄막","Energy Blast":"에너지 작렬","Energy Bombardment":"박격 에너지탄","Energy Ring":"전방위 에너지탄","Engage Goliath Tank Support":"지원 요청: 대형 전차","Engage Marx Support":"지원 요청: 마르크스","Exploding Tethers":"선: 폭발",Floor:"바닥 장판","Forceful Impact":"대진동","Frontal Somersault":"점프 공격","Ground-To-Ground Missile":"지대지 미사일","(?<! )Guided Missile":"유도 미사일","Hack Goliath Tank":"해킹: 대형 전차","High-Caliber Laser":"대구경 레이저","High-Frequency Laser":"고주파 레이저","High-Powered Laser":"고출력 레이저","Incendiary Bombing":"소진 미사일","Incendiary Saturation Bombing":"확산 소진 미사일","Laser Saturation":"전방위 레이저","Laser Sight":"레이저 광선","Laser Turret":"주포 레이저","Laser-Resistance Test":"레이저 저항 검증","Lightfast Blade":"빛의 칼날 베기","Marx Activation":"마르크스 기동","Marx Crush":"마르크스 협공","Marx Impact":"마르크스 낙하","Marx Smash":"마르크스 타격","Marx Thrust":"마르크스 돌격",Neutralization:"제압 사격","Precision Guided Missile":"고성능 유도 미사일","Radiate Heat":"열 방출 공격","Ring Laser":"고리 레이저",Shockwave:"충격파","Short-Range Missile":"단거리 미사일","Shrapnel Impact":"잔해 낙하",Spin:"회전 공격","Surface Missile":"대지 미사일","Systematic Airstrike":"공폭 진형","Systematic Siege":"포위 진형","Systematic Suppression":"소사 진형","Systematic Targeting":"조준 진형","Total Annihilation Maneuver":"공격: 섬멸 폭격",Undock:"도킹 해제","Wall Mechanic":"벽 기믹","Wide-Angle Diffuse Laser":"광확산 레이저"}}]},the_copied_factory_default=triggerSet;__add("05-shb/alliance/the_copied_factory.txt",`hideall "--Reset--"
hideall "--sync--"
100.0 "--sync--" SystemLogMessage { id: "7DC", param1: "D4C" } window 100,0
108.5 "Systematic Siege" Ability { id: "48B2", source: "Serial-jointed Command Model" } window 108.5,10
122.6 "Clanging Blow" Ability { id: "48CE", source: "Serial-jointed Command Model" }
134.1 "Energy Bombardment" Ability { id: "48B8", source: "Serial-jointed Command Model" }
143.3 "Forceful Impact" Ability { id: "48CF", source: "Serial-jointed Command Model" }
156.1 "Energy Assault" Ability { id: "48B5", source: "Serial-jointed Command Model" } duration 6.5
163.2 "--sync--" Ability { id: "4A10", source: "Serial-jointed Command Model" }
176.0 "Systematic Targeting" Ability { id: "48C4", source: "Serial-jointed Command Model" }
188.5 "High-Powered Laser" #Ability { id: "48C5", source: "Serial-jointed Service Model" }
193.8 "Forceful Impact" Ability { id: "48CF", source: "Serial-jointed Command Model" }
206.7 "Spin" Ability { id: "48C[A8]", source: "Serial-jointed Command Model" }
220.3 "Systematic Airstrike" Ability { id: "48B9", source: "Serial-jointed Command Model" } duration 24.8
234.2 "Clanging Blow" Ability { id: "48CE", source: "Serial-jointed Command Model" }
259.1 "Systematic Suppression" Ability { id: "48C6", source: "Serial-jointed Command Model" }
272.0 "High-Caliber Laser" #Ability { id: "48C7", source: "Serial-jointed Service Model" }
276.0 "High-Caliber Laser" #Ability { id: "48C7", source: "Serial-jointed Service Model" }
281.9 "Forceful Impact" Ability { id: "48CF", source: "Serial-jointed Command Model" }
292.3 "Systematic Siege" Ability { id: "48B2", source: "Serial-jointed Command Model" } window 150,5
303.2 "Energy Bombardment" Ability { id: "48B8", source: "Serial-jointed Command Model" }
306.8 "Systematic Targeting" Ability { id: "48C4", source: "Serial-jointed Command Model" }
317.8 "Clanging Blow" Ability { id: "48CE", source: "Serial-jointed Command Model" }
319.3 "High-Powered Laser" #Ability { id: "48C5", source: "Serial-jointed Service Model" }
332.1 "Spin" Ability { id: "48C[A8]", source: "Serial-jointed Command Model" }
343.2 "Forceful Impact" Ability { id: "48CF", source: "Serial-jointed Command Model" }
352.6 "Systematic Airstrike" Ability { id: "48B9", source: "Serial-jointed Command Model" } duration 24.8
371.5 "Shockwave" Ability { id: "48C3", source: "Serial-jointed Command Model" }
387.9 "Energy Ring" Ability { id: "48BB", source: "Serial-jointed Command Model" } duration 7.2
404.9 "Energy Assault" Ability { id: "48B5", source: "Serial-jointed Command Model" } duration 6.5
412.1 "--sync--" Ability { id: "4A10", source: "Serial-jointed Command Model" }
420.7 "Systematic Suppression" Ability { id: "48C6", source: "Serial-jointed Command Model" }
433.5 "High-Caliber Laser" #Ability { id: "48C7", source: "Serial-jointed Service Model" }
437.6 "High-Caliber Laser" #Ability { id: "48C7", source: "Serial-jointed Service Model" }
442.6 "Forceful Impact" Ability { id: "48CF", source: "Serial-jointed Command Model" }
457.4 "Spin" Ability { id: "48C[A8]", source: "Serial-jointed Command Model" }
468.5 "Clanging Blow" Ability { id: "48CE", source: "Serial-jointed Command Model" }
478.4 "Systematic Siege" Ability { id: "48B2", source: "Serial-jointed Command Model" } window 100,100 jump 292.3
489.3 "Energy Bombardment"
492.9 "Systematic Targeting"
503.9 "Clanging Blow"
505.4 "High-Powered Laser"
518.2 "Spin"
529.3 "Forceful Impact"
600.0 "--sync--" SystemLogMessage { id: "7DC", param1: "D4D" } window 600,0
700.0 "--sync--" NameToggle { name: "Small Flyer", toggle: "01" } window 100,0
715.5 "Frontal Somersault" Ability { id: "491B", source: "Small Biped" } window 116,2.5
721.4 "Frontal Somersault" Ability { id: "491B", source: "Small Biped" }
725.7 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
732.1 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
738.5 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
740.8 "Frontal Somersault" Ability { id: "491B", source: "Small Biped" }
746.9 "Frontal Somersault" Ability { id: "491B", source: "Small Biped" }
751.2 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
757.5 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
763.9 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
770.1 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
776.3 "High-Frequency Laser" Ability { id: "491E", source: "Multi-leg Medium Model" }
900.0 "--sync--" SystemLogMessage { id: "7DC", param1: "D4E" } window 900,0
913.0 "Laser-Resistance Test x3" Ability { id: "4805", source: "Hobbes" } duration 2.3 window 913,10
924.5 "--sync--" Ability { id: "480A", source: "Hobbes" }
926.0 "--sync--" Ability { id: "4913", source: "Hobbes" }
934.0 "Wall Mechanic 1"
969.6 "--sync--" Ability { id: "480A", source: "Hobbes" }
971.1 "--sync--" Ability { id: "4913", source: "Hobbes" }
979.1 "Wall Mechanic 2"
996.8 "Ring Laser" Ability { id: "47FF", source: "Hobbes" } duration 8.1
1030.5 "--sync--" Ability { id: "480A", source: "Hobbes" }
1032.1 "--sync--" Ability { id: "4913", source: "Hobbes" }
1040.1 "Wall Mechanic 3"
1061.3 "Laser Sight" Ability { id: "4807", source: "Hobbes" }
1090.7 "Floor 1" Ability { id: "481B", source: "Hobbes" }
1097.3 "Floor 2" Ability { id: "481B", source: "Hobbes" }
1114.1 "Laser-Resistance Test x4" Ability { id: "4805", source: "Hobbes" } duration 3.3
1128.6 "Floor 1" Ability { id: "481B", source: "Hobbes" }
1130.5 "Short-Range Missile" Ability { id: "4815", source: "Hobbes" }
1135.2 "Floor 2" Ability { id: "481B", source: "Hobbes" }
1143.7 "--sync--" Ability { id: "480A", source: "Hobbes" }
1149.2 "--sync--" Ability { id: "4913", source: "Hobbes" }
1149.6 "Laser Sight" Ability { id: "4807", source: "Hobbes" }
1157.2 "Wall Mechanic A"
1187.9 "Laser-Resistance Test x5" Ability { id: "4805", source: "Hobbes" } duration 4.3
1200.8 "Ring Laser" Ability { id: "47FF", source: "Hobbes" } duration 8.1
1203.4 "Floor 1" Ability { id: "481B", source: "Hobbes" }
1209.9 "Floor 2" Ability { id: "481B", source: "Hobbes" }
1218.2 "--sync--" Ability { id: "480A", source: "Hobbes" }
1223.8 "--sync--" Ability { id: "4913", source: "Hobbes" }
1224.2 "Short-Range Missile" Ability { id: "4815", source: "Hobbes" }
1231.8 "Wall Mechanic B"
1262.6 "Laser-Resistance Test x6" Ability { id: "4805", source: "Hobbes" } duration 5.3
1279.2 "Floor 1" Ability { id: "481B", source: "Hobbes" }
1281.2 "Laser Sight" Ability { id: "4807", source: "Hobbes" }
1285.8 "Floor 2" Ability { id: "481B", source: "Hobbes" }
1294.5 "--sync--" Ability { id: "480A", source: "Hobbes" }
1300.0 "--sync--" Ability { id: "4913", source: "Hobbes" }
1301.9 "Ring Laser" Ability { id: "47FF", source: "Hobbes" } duration 8.1
1308.0 "Wall Mechanic C"
1339.0 "Laser-Resistance Test x6" Ability { id: "4805", source: "Hobbes" } duration 5.3
1355.7 "Floor 1" Ability { id: "481B", source: "Hobbes" }
1357.7 "Short-Range Missile" Ability { id: "4815", source: "Hobbes" }
1362.3 "Floor 2" Ability { id: "481B", source: "Hobbes" }
1370.9 "--sync--" Ability { id: "480A", source: "Hobbes" }
1376.4 "--sync--" Ability { id: "4913", source: "Hobbes" }
1376.8 "Laser Sight" Ability { id: "4807", source: "Hobbes" }
1384.4 "Wall Mechanic A"
1414.9 "Laser-Resistance Test x6" Ability { id: "4805", source: "Hobbes" } duration 5.3
1429.0 "Ring Laser" Ability { id: "47FF", source: "Hobbes" } duration 8.1 window 100,100 jump 1200.8
1431.6 "Floor 1"
1438.1 "Floor 2"
1446.4 "--sync--"
1452.0 "--sync--"
1452.4 "Short-Range Missile"
1459.9 "Wall Mechanic B"
1500.0 "--sync--" SystemLogMessage { id: "7DC", param1: "D50" } window 1500,0
1509.0 "Energy Ring" Ability { id: "4932", source: "Goliath Tank" } duration 15.1 window 1509,10
1516.9 "Exploding Tethers"
1526.0 "Convenient Self-Destruction" Ability { id: "493C", source: "Medium Exploder" }
1533.9 "Laser Turret" Ability { id: "493B", source: "Goliath Tank" }
1547.2 "Energy Ring" Ability { id: "4932", source: "Goliath Tank" } duration 30
1561.1 "Exploding Tethers"
1570.2 "Convenient Self-Destruction" Ability { id: "493C", source: "Medium Exploder" }
1584.2 "Laser Turret" Ability { id: "493B", source: "Goliath Tank" }
1593.6 "Laser Turret" Ability { id: "493B", source: "Goliath Tank" }
1603.0 "Laser Turret" Ability { id: "493B", source: "Goliath Tank" }
1800.0 "--sync--" Ability { id: "493D", source: "Flight Unit" } window 300,0
1810.0 "--targetable--"
1817.2 "--sync--" Ability { id: "493F", source: "Flight Unit" }
1821.7 "Area Bombing Maneuver" Ability { id: "4942", source: "Flight Unit" } duration 9.1
1835.9 "360-Degree Bombing Maneuver" Ability { id: "4941", source: "Flight Unit" }
1851.3 "Lightfast Blade" Ability { id: "4940", source: "Flight Unit" }
1857.5 "--sync--" Ability { id: "493F", source: "Flight Unit" }
1861.8 "Area Bombing Maneuver" Ability { id: "4942", source: "Flight Unit" } duration 9.1
1871.1 "Lightfast Blade" Ability { id: "4940", source: "Flight Unit" }
1873.2 "--jump--" Ability { id: "493F", source: "Flight Unit" }
1879.7 "Lightfast Blade" Ability { id: "4940", source: "Flight Unit" }
1888.8 "360-Degree Bombing Maneuver" Ability { id: "4941", source: "Flight Unit" }
1899.1 "360-Degree Bombing Maneuver" Ability { id: "4941", source: "Flight Unit" }
1918.5 "Lightfast Blade" Ability { id: "4940", source: "Flight Unit" }
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "D52" } window 2000,0
2015.7 "Marx Smash L/R" Ability { id: "472[67]", source: "Engels" } window 2015.7,5
2029.6 "Marx Smash R/L" Ability { id: "472[67]", source: "Engels" }
2044.4 "Precision Guided Missile" Ability { id: "4754", source: "Engels" }
2055.8 "Incendiary Bombing" Ability { id: "4739", source: "Engels" }
2070.5 "Guided Missile" Ability { id: "4736", source: "Engels" } duration 3.4
2078.8 "Diffuse Laser" Ability { id: "4755", source: "Engels" }
2097.3 "Marx Smash Back" Ability { id: "472[AE]", source: "Engels" }
2115.9 "Marx Smash Front" Ability { id: "472[AE]", source: "Engels" }
2135.6 "Energy Barrage" Ability { id: "473C", source: "Engels" }
2143.4 "Laser Sight" Ability { id: "473A", source: "Engels" }
2154.1 "Energy Blast" Ability { id: "473E", source: "Engels" }
2156.7 "Surface Missile" Ability { id: "4733", source: "Engels" }
2171.6 "Precision Guided Missile" Ability { id: "4754", source: "Engels" }
2178.0 "Diffuse Laser" Ability { id: "4755", source: "Engels" }
2193.1 "--untargetable--"
2193.2 "--sync--" Ability { id: "473F", source: "Engels" } window 200,50
2197.0 "Adds"
2198.3 "--targetable--"
2214.5 "Arm Laser" #Ability { id: "4757", source: "Reverse-jointed Goliath" }
2229.7 "Arm Laser" #Ability { id: "4757", source: "Reverse-jointed Goliath" }
2244.9 "Arm Laser" #Ability { id: "4757", source: "Reverse-jointed Goliath" }
2258.3 "Enrage" # 60 seconds ???
2400.0 "Wide-Angle Diffuse Laser" Ability { id: "4740", source: "Engels" } window 200,0
2402.1 "Diffuse Laser" Ability { id: "4741", source: "Engels" }
2412.2 "--sync--" Ability { id: "4743", source: "Engels" }
2433.0 "Demolish Structure" Ability { id: "4744", source: "Engels" }
2442.2 "--targetable--"
2448.2 "Marx Activation" Ability { id: "48A8", source: "Engels" }
2466.3 "Marx Thrust" Ability { id: "4756", source: "Marx" }
2476.3 "Marx Thrust" Ability { id: "4756", source: "Marx" }
2478.5 "Area Bombardment" Ability { id: "4750", source: "Engels" }
2486.3 "Marx Thrust" Ability { id: "4756", source: "Marx" }
2491.1 "Incendiary Bombing" Ability { id: "4739", source: "Engels" }
2505.1 "Guided Missile" Ability { id: "4736", source: "Engels" }
2511.4 "Diffuse Laser" Ability { id: "4755", source: "Engels" }
2529.2 "Incendiary Bombing" Ability { id: "4739", source: "Engels" }
2533.7 "Marx Smash" Ability { id: "472E", source: "Engels" }
2553.9 "Incendiary Bombing" Ability { id: "4739", source: "Engels" }
2558.5 "Marx Smash" Ability { id: "472A", source: "Engels" }
2572.5 "Incendiary Saturation Bombing" Ability { id: "474E", source: "Engels" }
2581.2 "Crusher Adds"
2584.7 "Marx Crush" Ability { id: "4746", source: "Engels" }
2586.8 "Radiate Heat" Ability { id: "474C", source: "Engels" }
2586.8 "Radiate Heat" Ability { id: "474C", source: "Engels" }
2593.9 "Radiate Heat" Ability { id: "474C", source: "Engels" }
2600.0 "Crushing Wheel" Ability { id: "474B", source: "Marx [LR]" }
2600.7 "Radiate Heat" Ability { id: "474C", source: "Engels" }
2607.8 "Radiate Heat" Ability { id: "474C", source: "Engels" }
2614.1 "Crushing Wheel" Ability { id: "474B", source: "Marx [LR]" }
2621.8 "Radiate Heat" Ability { id: "474C", source: "Engels" }
2625.2 "Crushing Wheel Enrage?" Ability { id: "474B", source: "Marx [LR]" }
2700.0 "--targetable--" NameToggle { name: "Engels", toggle: "01" } window 150,0
2706.2 "--sync--" StartsUsing { id: "4733", source: "Engels" } window 150,5
2709.7 "Surface Missile" Ability { id: "4733", source: "Engels" }
2718.9 "Marx Smash" Ability { id: "472[67AE]", source: "Engels" }
2728.6 "Surface Missile" Ability { id: "4733", source: "Engels" }
2737.9 "Marx Smash" Ability { id: "472[67AE]", source: "Engels" }
2747.0 "Energy Barrage" Ability { id: "473C", source: "Engels" }
2754.8 "Laser Sight" Ability { id: "473A", source: "Engels" }
2765.5 "Energy Blast" Ability { id: "473E", source: "Engels" }
2768.1 "Surface Missile" Ability { id: "4733", source: "Engels" }
2776.8 "Diffuse Laser" Ability { id: "4755", source: "Engels" }
2790.6 "Precision Guided Missile" Ability { id: "4754", source: "Engels" }
2795.0 "Diffuse Laser" Ability { id: "4755", source: "Engels" }
2816.3 "Surface Missile" Ability { id: "4733", source: "Engels" }
2825.5 "Marx Smash" Ability { id: "472[67AE]", source: "Engels" }
2840.7 "Incendiary Bombing" Ability { id: "4739", source: "Engels" }
2845.5 "Marx Smash" Ability { id: "472[67AE]", source: "Engels" }
2859.3 "Marx Activation" Ability { id: "48A8", source: "Engels" } window 200,200 jump 2448.2
2877.4 "Marx Thrust"
2887.4 "Marx Thrust"
2889.6 "Area Bombardment"
2897.4 "Marx Thrust"
2902.2 "Incendiary Bombing"
2916.2 "Guided Missile"
3000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "D53" } window 3000,0
3013.3 "Neutralization" Ability { id: "48F5", source: "9S-Operated Walking Fortress" } window 3013.3,10
3021.5 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3030.2 "Laser Turret" Ability { id: "4A74", source: "9S-Operated Walking Fortress" }
3039.7 "Ground-To-Ground Missile" Ability { id: "4974", source: "9S-Operated Walking Fortress" }
3049.3 "Cannons" Ability { id: "48D[EF]", source: "9S-Operated Walking Fortress" }
3056.5 "Cannons" Ability { id: "48D[EF]", source: "9S-Operated Walking Fortress" }
3065.7 "Engage Marx Support" Ability { id: "48D3", source: "9S-Operated Walking Fortress" }
3081.9 "Marx Impact" Ability { id: "48D4", source: "Marx" }
3087.5 "Ground-To-Ground Missile" Ability { id: "4974", source: "9S-Operated Walking Fortress" }
3088.8 "Laser Turret" Ability { id: "4A74", source: "9S-Operated Walking Fortress" }
3094.7 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3108.2 "--untargetable--"
3108.2 "Undock" Ability { id: "4B37", source: "9S-Operated Walking Fortress" }
3108.5 "--sync--" Ability { id: "4A5D", source: "9S-Operated Flight Unit" }
3123.6 "--sync--" Ability { id: "48D8", source: "9S-Operated Flight Unit" }
3125.7 "--sync--" Ability { id: "48D9", source: "9S-Operated Walking Fortress" }
3128.2 "--sync--" Ability { id: "48DA", source: "9S-Operated Walking Fortress" }
3130.7 "--sync--" Ability { id: "48DB", source: "9S-Operated Walking Fortress" }
3136.7 "--sync--" Ability { id: "4B17", source: "9S-Operated Flight Unit" }
3138.9 "--sync--" Ability { id: "48D9", source: "9S-Operated Walking Fortress" }
3141.4 "--sync--" Ability { id: "48DA", source: "9S-Operated Walking Fortress" }
3143.9 "--sync--" Ability { id: "48DB", source: "9S-Operated Walking Fortress" }
3146.8 "--sync--" Ability { id: "48DD", source: "9S-Operated Walking Fortress" }
3151.7 "--targetable--"
3152.0 "--sync--" StartsUsing { id: "48F5", source: "9S-Operated Walking Fortress" }
3156.0 "Neutralization" Ability { id: "48F5", source: "9S-Operated Walking Fortress" }
3170.7 "Anti-Personnel Missile" #Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3172.7 "Anti-Personnel Missile" #Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3178.3 "Laser Turret" Ability { id: "4A74", source: "9S-Operated Walking Fortress" }
3187.6 "Engage Goliath Tank Support" Ability { id: "48E5", source: "9S-Operated Walking Fortress" }
3190.8 "Tank Adds"
3196.9 "--sync--" Ability { id: "48F8", source: "9S-Operated Walking Fortress" }
3202.5 "Ground-To-Ground Missile" Ability { id: "4974", source: "9S-Operated Walking Fortress" }
3209.2 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3217.4 "--sync--" Ability { id: "48F8", source: "9S-Operated Walking Fortress" } window 10,10 jump 3196.9
3223.0 "Ground-To-Ground Missile"
3229.7 "Laser Saturation"
3243.5 "Ground-To-Ground Missile"
3250.2 "Laser Saturation"
3264.0 "Ground-To-Ground Missile"
3270.7 "Laser Saturation"
3300.0 "--sync--" StartsUsing { id: "48E7", source: "9S-Operated Walking Fortress" } window 200,0
3310.0 "Hack Goliath Tank" Ability { id: "48E7", source: "9S-Operated Walking Fortress" }
3310.0 "Convenient Self-Destruction" Ability { id: "48E8", source: "Goliath Tank" }
3313.2 "Ground-To-Ground Missile" Ability { id: "48F8", source: "9S-Operated Walking Fortress" }
3318.9 "Convenient Self-Destruction" Ability { id: "48E9", source: "Goliath Tank" }
3325.4 "Cannons" Ability { id: "48D[EF]", source: "9S-Operated Walking Fortress" }
3336.5 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3342.6 "Neutralization" Ability { id: "48F5", source: "9S-Operated Walking Fortress" }
3353.5 "--untargetable--"
3353.6 "--sync--" Ability { id: "48EA", source: "9S-Operated Walking Fortress" }
3360.0 "Serial-Jointed Adds"
3362.7 "--targetable--"
3379.8 "Clanging Blow" Ability { id: "48F0", source: "Serial-jointed Service Model" }
3392.0 "Shrapnel Impact" Ability { id: "48F3", source: "9S-Operated Walking Fortress" }
3398.0 "Spin" Ability { id: "4A8[46]", source: "Serial-jointed Service Model" }
3407.1 "Clanging Blow" Ability { id: "48F0", source: "Serial-jointed Service Model" }
3421.4 "Shrapnel Impact" Ability { id: "48F3", source: "9S-Operated Walking Fortress" }
3422.3 "Spin" Ability { id: "4A8[46]", source: "Serial-jointed Service Model" }
3432.7 "Enrage?" # 70s ???
3500.0 "--sync--" StartsUsing { id: "48EB", source: "9S-Operated Walking Fortress" } window 300,0
3510.0 "Total Annihilation Maneuver" Ability { id: "48EB", source: "9S-Operated Walking Fortress" }
3520.0 "--targetable--"
3530.1 "Neutralization" Ability { id: "48F5", source: "9S-Operated Walking Fortress" }
3541.9 "Ground-To-Ground Missile" Ability { id: "4974", source: "9S-Operated Walking Fortress" }
3543.2 "Laser Turret" Ability { id: "4A74", source: "9S-Operated Walking Fortress" }
3562.0 "Anti-Personnel Missile" # Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3564.0 "Anti-Personnel Missile" # Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3566.0 "Anti-Personnel Missile" # Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3573.0 "Cannons" Ability { id: "48D[EF]", source: "9S-Operated Walking Fortress" }
3581.1 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3591.1 "--untargetable--"
3591.1 "Undock" Ability { id: "48D5", source: "9S-Operated Walking Fortress" }
3600.3 "--sync--" Ability { id: "48D8", source: "9S-Operated Flight Unit" }
3602.4 "--sync--" Ability { id: "48D9", source: "9S-Operated Walking Fortress" }
3604.9 "--sync--" Ability { id: "48DA", source: "9S-Operated Walking Fortress" }
3607.4 "--sync--" Ability { id: "48DB", source: "9S-Operated Walking Fortress" }
3611.4 "Anti-Personnel Missile" Ability { id: "4B11", source: "9S-Operated Walking Fortress" }
3614.6 "--sync--" Ability { id: "48D8", source: "9S-Operated Flight Unit" }
3616.7 "--sync--" Ability { id: "48D9", source: "9S-Operated Walking Fortress" }
3619.2 "--sync--" Ability { id: "48DA", source: "9S-Operated Walking Fortress" }
3621.7 "--sync--" Ability { id: "48DB", source: "9S-Operated Walking Fortress" }
3627.6 "Anti-Personnel Missile" Ability { id: "4B11", source: "9S-Operated Walking Fortress" }
3628.7 "--sync--" Ability { id: "4B17", source: "9S-Operated Flight Unit" }
3630.8 "--sync--" Ability { id: "48D9", source: "9S-Operated Walking Fortress" }
3633.3 "--sync--" Ability { id: "48DA", source: "9S-Operated Walking Fortress" }
3635.8 "--sync--" Ability { id: "48DB", source: "9S-Operated Walking Fortress" }
3638.8 "--sync--" Ability { id: "48DD", source: "9S-Operated Walking Fortress" }
3643.8 "--targetable--"
3643.9 "--sync--" StartsUsing { id: "48F6", source: "9S-Operated Walking Fortress" } window 10,10
3647.9 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3659.3 "Engage Marx Support" Ability { id: "48D3", source: "9S-Operated Walking Fortress" }
3674.5 "Ground-To-Ground Missile" Ability { id: "48F8", source: "9S-Operated Walking Fortress" }
3675.6 "Marx Impact" Ability { id: "48D4", source: "Marx" }
3681.6 "Cannons" Ability { id: "48D[EF]", source: "9S-Operated Walking Fortress" }
3693.9 "Neutralization" Ability { id: "48F5", source: "9S-Operated Walking Fortress" }
3705.7 "Ground-To-Ground Missile" Ability { id: "4974", source: "9S-Operated Walking Fortress" }
3706.9 "Laser Turret" Ability { id: "4A74", source: "9S-Operated Walking Fortress" }
3724.3 "Anti-Personnel Missile" #Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3726.3 "Anti-Personnel Missile" #Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3728.3 "Anti-Personnel Missile" #Ability { id: "48E4", source: "9S-Operated Walking Fortress" }
3735.4 "Cannons" Ability { id: "48D[EF]", source: "9S-Operated Walking Fortress" }
3743.5 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3755.3 "Ground-To-Ground Missile" Ability { id: "4974", source: "9S-Operated Walking Fortress" }
3756.5 "Laser Turret" Ability { id: "4A74", source: "9S-Operated Walking Fortress" }
3763.4 "Cannons" Ability { id: "48D[EF]", source: "9S-Operated Walking Fortress" }
3773.5 "Neutralization" Ability { id: "48F5", source: "9S-Operated Walking Fortress" }
3783.6 "Laser Saturation" Ability { id: "48F6", source: "9S-Operated Walking Fortress" }
3794.8 "Engage Marx Support" Ability { id: "48D3", source: "9S-Operated Walking Fortress" } window 100,100 jump 3659.3
3810.0 "Ground-To-Ground Missile"
3811.1 "Marx Impact"
3817.1 "Cannons"
3829.4 "Neutralization"
3841.2 "Ground-To-Ground Missile"
3842.4 "Laser Turret"`);__add("05-shb/alliance/the_copied_factory.ts",the_copied_factory_default);})();
