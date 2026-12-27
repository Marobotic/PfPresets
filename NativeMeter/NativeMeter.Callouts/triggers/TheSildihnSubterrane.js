(()=>{var m=__shared["resources/outputs"],outputs_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var leftDoorYesPump=["standOnBlue","standOnBlue","knockback","launch","loopStart","charge","gigantomill","knockback","launchOrSwing"],leftDoorNoPump=["standOnBlue","standOnBlue","launch","loopStart","charge","launchOrSwing"],middleDoorLeftHandle=["standOnBlue","standOnBlue","knockback","launch","loopStart","gigantomill","charge","knockback","launchOrSwing"],middleDoorRightHandle=["standOnBlue","standOnBlue","boulders","launch","loopStart","charge","gigantomill","boulders","launchOrSwing"],rightDoorYesCeruleum=["standOnBlue","standOnBlue","launch","loopStart","gigantomill","charge","launchOrSwing"],rightDoorNoCeruleum=["standOnBlue","standOnBlue","launch","loopStart","charge","launchOrSwing"],triggerSet={id:"TheSildihnSubterrane",zoneId:zone_id_default.TheSildihnSubterrane,timelineFile:"the_sildihn_subterrane.txt",initData:()=>({catapultCount:0,catapultMechs:["standOnBlue","standOnBlue"],barrelActive:!1}),timelineTriggers:[{id:"Sildihn Geryon Intake",regex:/Intake/,beforeSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback onto Blue",de:"Rückstoß auf Blau",fr:"Poussée sur le bleu",ja:"青にノックバック",cn:"击退至蓝色",ko:"파란색쪽으로 넉백",tc:"擊退至藍色"}}}],triggers:[{id:"Sildihn Geryon Seal Left Mechs",type:"SystemLogMessage",netRegex:{id:"7DC",param1:"1068",capture:!1},run:data=>data.catapultMechs=leftDoorYesPump},{id:"Sildihn Geryon Runaway Sludge Mechs",type:"StartsUsing",netRegex:{id:"74D6",source:"Geryon the Steer",capture:!1},suppressSeconds:9999,run:data=>data.catapultMechs=leftDoorNoPump},{id:"Sildihn Geryon Intake Mechs",type:"MapEffect",netRegex:{flags:"00020001",location:"09",capture:!1},suppressSeconds:9999,run:data=>data.catapultMechs=middleDoorLeftHandle},{id:"Sildihn Geryon Boulder Mechs",type:"MapEffect",netRegex:{flags:"20000004",location:"0A",capture:!1},suppressSeconds:9999,run:data=>data.catapultMechs=middleDoorRightHandle},{id:"Sildihn Geryon Seal Right Mechs",type:"SystemLogMessage",netRegex:{id:"7DC",param1:"106D",capture:!1},run:data=>data.catapultMechs=rightDoorNoCeruleum},{id:"Sildihn Geryon Suddenly Sewage Mechs",type:"Ability",netRegex:{id:"74D8",source:"Geryon the Steer",capture:!1},suppressSeconds:9999,run:data=>data.catapultMechs=rightDoorYesCeruleum},{id:"Sildihn Geryon Colossal Strike",type:"StartsUsing",netRegex:{id:"74CF",source:"Geryon the Steer"},response:Responses.tankBuster()},{id:"Sildihn Geryon Subterranean Shudder",type:"StartsUsing",netRegex:{id:"74D2",source:"Geryon the Steer",capture:!1},response:Responses.aoe()},{id:"Sildihn Geryon Exploding Catapult",type:"StartsUsing",netRegex:{id:"74C7",source:"Geryon the Steer",capture:!1},response:Responses.aoe(),run:data=>data.barrelActive=!0},{id:"Sildihn Geryon Exploding Catapult Cleanup",type:"StartsUsing",netRegex:{id:"74C7",source:"Geryon the Steer",capture:!1},delaySeconds:17,run:data=>data.barrelActive=!1},{id:"Sildihn Geryon Exploding Catapult Barrels",type:"StartsUsing",netRegex:{id:"74C7",source:"Geryon the Steer",capture:!1},delaySeconds:6.5,infoText:(data,_matches,output)=>{let mech=data.catapultMechs[data.catapultCount];if(mech==="loopStart"&&(data.catapultCount++,mech=data.catapultMechs[data.catapultCount]),data.catapultCount>=0&&data.catapultCount++,data.catapultCount>=data.catapultMechs.length&&(data.catapultCount=data.catapultMechs.indexOf("loopStart")),mech!==void 0&&!(mech==="launch"||mech==="charge"||mech==="launchOrSwing"||mech==="knockback")){if(mech==="standOnBlue"||mech==="gigantomill")return output.standOnBlue();if(mech==="boulders")return output.avoidBoulders()}},outputStrings:{standOnBlue:{en:"Stand on Blue",de:"Bei Blau stehen",fr:"Restez sur le bleu",ja:"青へ",cn:"站蓝色",ko:"파란색쪽으로",tc:"站藍色"},avoidBoulders:{en:"Stand on Blue (avoid boulders)",de:"Bei Blau stehen (vermeide Steine)",fr:"Restez sur le bleu (évitez les rochers)",ja:"青へ (岩回避)",cn:"站蓝色 (躲避岩石)",ko:"파란색쪽으로 (바위 피하기)",tc:"站藍色 (躲避岩石)"}}},{id:"Sildihn Geryon Shockwave",type:"StartsUsing",netRegex:{id:"74CE",source:"Geryon the Steer",capture:!1},response:Responses.knockback()},{id:"Sildihn Geryon Runaway Runoff",type:"StartsUsing",netRegex:{id:"74D7",source:"Geryon the Steer",capture:!1},delaySeconds:3,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback onto Blue",de:"Rückstoß zu Blau",fr:"Poussée sur le bleu",ja:"青へノックバック",cn:"击退至蓝色",ko:"파란색쪽으로 넉백",tc:"擊退至藍色"}}},{id:"Sildihn Geryon Colossal Swing",type:"StartsUsing",netRegex:{id:"74D1",source:"Geryon the Steer",capture:!1},alertText:(data,_matches,output)=>data.barrelActive?output.getBehindOnBlue():output.getBehind(),outputStrings:{getBehind:outputs_default.getBehind,getBehindOnBlue:{en:"Get Behind on Blue",de:"Geh hinter Blau",fr:"Allez derrière le bleu",ja:"ボスの後ろの青へ",cn:"BOSS后蓝色",ko:"보스 뒤 파란색쪽으로",tc:"BOSS後藍色"}}},{id:"Sildihn Geryon Colossal Launch",type:"StartsUsing",netRegex:{id:"74C8",source:"Geryon the Steer",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand on Red",de:"Bei Rot stehen",fr:"Restez sur le rouge",ja:"赤へ",cn:"站红色",ko:"빨간색쪽으로",tc:"站紅色"}}},{id:"Sildihn Geryon Colossal Charge Left",type:"StartsUsing",netRegex:{id:"74CD",source:"Geryon the Steer",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand on Right Blue",de:"Steh bei dem rechten Blau",fr:"Restez sur le bleu à droite",ja:"右の青へ",cn:"站右侧蓝色",ko:"오른쪽 파란색쪽으로",tc:"站右側藍色"}}},{id:"Sildihn Geryon Colossal Charge Right",type:"StartsUsing",netRegex:{id:"74CC",source:"Geryon the Steer",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand on Left Blue",de:"Steh bei dem linken Blau",fr:"Restez sur le bleu à gauche",ja:"左の青へ",cn:"站左侧蓝色",ko:"왼쪽 파란색쪽으로",tc:"站左側藍色"}}},{id:"Sildihn Geryon Gigantomill Left",type:"StartsUsing",netRegex:{id:"74CA",source:"Geryon the Steer",capture:!1},response:Responses.goLeft("info")},{id:"Sildihn Geryon Gigantomill Right",type:"StartsUsing",netRegex:{id:"74C9",source:"Geryon the Steer",capture:!1},response:Responses.goRight("info")},{id:"Sildihn Silkie Total Wash",type:"StartsUsing",netRegex:{id:"772C",source:"Silkie",capture:!1},response:Responses.aoe()},{id:"Sildihn Silkie Squeaky Right",type:"StartsUsing",netRegex:{id:"772D",source:"Silkie",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Back Left",de:"Nach hinten links",fr:"Arrière Gauche",ja:"後ろ左",cn:"左后",ko:"뒤 왼쪽",tc:"左後"}}},{id:"Sildihn Silkie Squeaky Left",type:"StartsUsing",netRegex:{id:"772E",source:"Silkie",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Back Right",de:"Nach hinten rechts",fr:"Arrière Droite",ja:"後ろ右",cn:"右后",ko:"뒤 오른쪽",tc:"右後"}}},{id:"Sildihn Silkie Carpet Buster",type:"StartsUsing",netRegex:{id:"772B",source:"Silkie"},response:Responses.tankBuster()},{id:"Sildihn Silkie Dust Bluster",type:"StartsUsing",netRegex:{id:"7744",source:"Silkie",capture:!1},response:Responses.knockback()},{id:"Sildihn Silkie Wash Out",type:"StartsUsing",netRegex:{id:"7745",source:"Silkie",capture:!1},delaySeconds:3,response:Responses.knockback()},{id:"Sildihn Silkie Chilling Duster",type:"StartsUsing",netRegex:{id:"7738",source:"Silkie",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Intercards",de:"Interkardinal",fr:"Intercardinal",ja:"斜め",cn:"斜角",ko:"대각선 쪽으로",tc:"斜角"}}},{id:"Sildihn Silkie Chilling Duster Slippery",type:"StartsUsing",netRegex:{id:"773B",source:"Silkie",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Follow => Intercards",de:"Folgen => Interkardinal",fr:"Suivez -> Intercardinal",ja:"近づく => 斜め",cn:"跟随 => 斜角",ko:"따라가기 => 대각선 쪽으로",tc:"跟隨 => 斜角"}}},{id:"Sildihn Silkie Chilling Duster Puffs",type:"StartsUsing",netRegex:{id:"773F",source:"Silkie",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Crosses from Silkie and Puffs",de:'Weiche den "+" von Silkie und den Puscheln aus',fr:"Évitez les croix de Silkie et des pompons",ja:"ボスとたまの斜め",cn:"躲避boss和绒球的十字AoE",ko:"보스와 구슬의 십자방향 피하기",tc:"躲避boss和絨球的十字AoE"}}},{id:"Sildihn Silkie Bracing Duster",type:"StartsUsing",netRegex:{id:"7739",source:"Silkie",capture:!1},response:Responses.getUnder()},{id:"Sildihn Silkie Bracing Duster Slippery",type:"StartsUsing",netRegex:{id:"773C",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Follow => Under",de:"Folgen => Unter Ihn",fr:"Suivez -> Dessous",ja:"近づく => 下へ",cn:"跟随 => 脚下",ko:"따라가기 => 밑으로",tc:"跟隨 => 腳下"}}},{id:"Sildihn Gladiator Flash of Steel",type:"StartsUsing",netRegex:{id:"7656",source:"Gladiator of Sil'dih",capture:!1},response:Responses.aoe()},{id:"Sildihn Gladiator Sculptor's Passion",type:"StartsUsing",netRegex:{id:"764A",source:"Gladiator of Sil'dih",capture:!1},response:Responses.getBehind()},{id:"Sildihn Gladiator Mighty Smite",type:"StartsUsing",netRegex:{id:"7657",source:"Gladiator of Sil'dih"},response:Responses.tankBuster()},{id:"Sildihn Gladiator Shattering Steel",type:"StartsUsing",netRegex:{id:"764B",source:"Gladiator of Sil'dih",capture:!1},delaySeconds:7,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get in big wind circle",de:"Geh in den großen Wind-Kreis",fr:"Allez dans le grand cercle de vent",ja:"風ゆかの中へ",cn:"站进大风圈",ko:"큰 바람장판 안으로",tc:"站進大風圈"}}},{id:"Sildihn Gladiator Ring of Might 1",type:"StartsUsing",netRegex:{id:"763F",source:"Gladiator of Sil'dih",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Outside Inner Ring (1)",de:"Außerhalb des inneren Ringes (1)",fr:"À l'extérieur de l'anneau intérieur (1)",ja:"リングチャージ１",cn:"出内圈 (1)",ko:"안쪽 고리 밖으로 (1)",tc:"出內圈 (1)"}}},{id:"Sildihn Gladiator Ring of Might 2",type:"StartsUsing",netRegex:{id:"7640",source:"Gladiator of Sil'dih",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Outside Middle Ring (2)",de:"Außerhalb des mittleren Ringes (2)",fr:"À l'extérieur de l'anneau central (2)",ja:"リングチャージ２",cn:"出中圈 (2)",ko:"중간 고리 밖으로 (2)",tc:"出中圈 (2)"}}},{id:"Sildihn Gladiator Ring of Might 3",type:"StartsUsing",netRegex:{id:"7641",source:"Gladiator of Sil'dih",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Outside Outer Ring (3)",de:"Außerhalb des äußeren Ringes (3)",fr:"À l'extérieur de l'anneau extérieur (3)",ja:"リングチャージ３",cn:"出外圈 (3)",ko:"바깥쪽 고리 밖으로 (3)",tc:"出外圈 (3)"}}},{id:"Sildihn Gladiator Ring of Might Followup",type:"Ability",netRegex:{id:["763F","7640","7641"],source:"Gladiator of Sil'dih",capture:!1},suppressSeconds:1,response:Responses.getIn("info")},{id:"Sildihn Gladiator Rush of Might 1",type:"StartsUsing",netRegex:{id:"763A",source:"Gladiator of Sil'dih",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Behind Close Mark (1)",de:"Hinter der nächsten Markierung (1)",fr:"Derrière la marque de fermeture (1)",ja:"1番目",cn:"刻度 (1)",ko:"첫번째 선 뒤 (1)",tc:"刻度 (1)"}}},{id:"Sildihn Gladiator Rush of Might 2",type:"StartsUsing",netRegex:{id:"763B",source:"Gladiator of Sil'dih",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Behind Middle Mark (2)",de:"Hinter der mittleren Markierung (2)",fr:"Derrière la marque centrale (2)",ja:"2番目",cn:"刻度 (2)",ko:"두번째 선 뒤 (2)",tc:"刻度 (2)"}}},{id:"Sildihn Gladiator Rush of Might 3",type:"StartsUsing",netRegex:{id:"763C",source:"Gladiator of Sil'dih",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Behind Far Mark (3)",de:"Hinter der entfernten Markierung (3)",fr:"Derrière la marque éloignée (3)",ja:"3番目",cn:"刻度 (3)",ko:"세번째 선 뒤 (3)",tc:"刻度 (3)"}}},{id:"Sildihn Gladiator Rush of Might Followup",type:"Ability",netRegex:{id:"763D",source:"Gladiator of Sil'dih",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move Through",de:"Durchlaufen",fr:"Passez à travers",ja:"ボスをまたいで移動",cn:"穿穿穿",ko:"보스 통과하기",tc:"穿穿穿"}}},{id:"Sildihn Shadowcaster Show of Strength",type:"StartsUsing",netRegex:{id:"74AE",source:"Shadowcaster Zeless Gah",capture:!1},response:Responses.aoe()},{id:"Sildihn Shadowcaster Firesteel Fracture",type:"StartsUsing",netRegex:{id:"74AC",source:"Shadowcaster Zeless Gah"},response:Responses.tankBuster()},{id:"Sildihn Shadowcaster Infern Gale",type:"Ability",netRegex:{id:"74A2",source:"Shadowcaster Zeless Gah",capture:!1},delaySeconds:1.4,response:Responses.knockback()},{id:"Sildihn Shadowcaster Infern Wellw",type:"Ability",netRegex:{id:"74A7",source:"Shadowcaster Zeless Gah",capture:!1},delaySeconds:5,response:Responses.drawIn()},{id:"Sildihn Thorne Cogwheel",type:"StartsUsing",netRegex:{id:"70EB",source:"Thorne Knight",capture:!1},response:Responses.aoe()},{id:"Sildihn Thorne Blistering Blow",type:"StartsUsing",netRegex:{id:"70EA",source:"Thorne Knight"},response:Responses.tankBuster()},{id:"Sildihn Fore Honor",type:"StartsUsing",netRegex:{id:"70EC",source:"Thorne Knight",capture:!1},response:Responses.getBehind()},{id:"Sildihn Slashburn Reversed",type:"HeadMarker",netRegex:{id:"016B",target:"Thorne Knight",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Reversed Slashburn",de:"Umgekehrter Brandschlitzer",fr:"Renversement",ja:"ゆか反転",cn:"翻转",ko:"장판 반전",tc:"翻轉"}}}],timelineReplace:[{locale:"en",replaceText:{"Colossal Launch / Colossal Swing":"Colossal Launch/Swing","Squeaky Left/Squeaky Right":"Squeaky Left/Right","Bracing Suds / Chilling Suds":"Bracing/Chilling Suds","Bracing Duster / Chilling Duster":"Bracing/Chilling Duster"}},{locale:"de",replaceSync:{"Amalj'aa Artillery Carriage":"Amalj'aa-Artillerie","Antique Boulder":"locker(?:e|er|es|en) Felsen","Arcane Font":"arkan(?:e|er|es|en) Tafel","Ball of Fire":"Feuerball","Cold Arms' Quietus":"Haus der kalten Waffen","Eastern Ewer":"Waschkrug","Eternal Ease":"Ewiger Einklang","Geryon the Steer":"Geryon (?:der|die|das) Gewaltsam(?:e|er|es|en)","Gladiator of Sil'dih":"Gladiator von Sil'dih","Hateful Visage":"Hassendes Haupt","Infern Brand":"Infernales Mal","Magicked Puppet":"magisch(?:e|er|es|en) Marionette","Powder Keg":"Pulverfass",Regret:"Bedauern","Shadowcaster Zeless Gah":"Schattenwirker Zeless Gah","Silken Puff":"weich(?:e|er|es|en) Puschel",Silkie:"Silkie","The Cornice Of Favor":"Kranz der Gunst","The Forgotten Forecourt":"Vergessener Vorhof","The Settling Basin":"Absatzbecken","The Sifting Site":"Siebstätte","The Silt Pump":"Schlickpumpe","Thorne Knight":"Ritter der Thorne"},replaceText:{"--draw in--":"--Ranziehen","\\(in\\)":"(Rein)","\\(out\\)":"(Raus)","\\(far\\)":"(Weit weg)","\\(near\\)":"(Nah ran)","\\(mid\\)":"(Mitte)","Amalj'aa Artillery":"Amalj'aa-Artillerie","Biting Wind":"Heftiger Wind","Blaze of Glory":"Heilige Kreuzflamme","Blazing Benifice":"Heiliger Feuereifer","Blistering Blow":"Schwelender Schlag","Bracing Duster":"Spritziger Wedel","Bracing Suds":"Spritziger Schaum","Brim Over":"Hundert Flüsse","(?<!Slash)Burn":"Verbrennung","Carpet Beater":"Teppichklopfer","Cast Shadow":"Schattenfall","Chilling Duster":"Kalter Wedel","Chilling Suds":"Kalter Schaum",Cogwheel:"Glutwind","Colossal Charge":"Kolossale Rage","Colossal Launch":"Kolossaler Schuss","Colossal Slam":"Kolossaler Schlag","Colossal Strike":"Kolossaler Streich","Colossal Swing":"Kolossaler Schwung","Cryptic Portal":"Kryptisches Portal","Deep Clean":"Großes Reinemachen","Dust Bluster":"Staubbläser","Eastern Ewers":"Waschkrug","Exploding Catapult":"Berstendes Katapult",Explosion:"Explosion","Firesteel Fracture":"Feuerstahl-Brecher","Flash of Steel":"Blitzender Stahl","Fore Honor":"Vorfeuer","Fresh Puff":"Frischer Puschel",Gigantomill:"Titanomühle","Gladiator of Sil'dih":"Gladiator von Sil'dih","Golden Flame":"Goldene Flamme","Hateful Visage":"Hassendes Haupt","Infern Brand":"Infernales Mal","Infern Gale":"Infernaler Wind","Infern Ward":"Infernale Wehr","Infern Well":"Infernaler Brunnen",Intake:"Einsaugen",Landing:"Schnelle Landung","Magic Cannon":"Magische Kanone","Mighty Smite":"Mächtiger Streich","Puff and Tumble":"Puschelputz","Pure Fire":"Reines Feuer","Rack and Ruin":"Düster Gram","Ring of Might":"Rausch der Macht",Rinse:"Spülung","Rolling Boulder":"Rollender Fels","Runaway Runoff":"Entfesselter Guss","Runaway Sludge":"Entfesselter Schlamm","Rush of Might":"Rausch der Macht","Sculptor's Passion":"Bildners Hohn","Shattering Steel":"Schmetternder Stahl",Shockwave:"Schockwelle","Show of Strength":"Kraftakt","Signal Flare":"Signalfeuer","Silver Flame":"Silberne Flamme",Slashburn:"Brandschlitzer","Slippery Soap":"Schmierige Seife","Soap's Up":"Einseifen","Soaping Spree":"Seifentaumel","Spot Remover":"Fleckweg","Spring to Life":"Zum Leben erwacht","Squeaky Left":"Blitzelinks","Squeaky Right":"Blitzerechts","Subterranean Shudder":"Schauder der Unterstadt","Suddenly Sewage":"Entfesseltes Abwasser","Sundered Remains":"Tote Trümmer","Total Wash":"Vollwäsche","Wash Out":"Abwasch","Wrath of Ruin":"Düster Zorn"}},{locale:"fr",replaceSync:{"Amalj'aa Artillery Carriage":"canon de campagne amalj'aa","Antique Boulder":"roche instable","Arcane Font":"sphère arcanique","Ball of Fire":"Boule de flammes","Cold Arms' Quietus":"Entrepôt des armes sacrées","Eastern Ewer":"cruche orientale","Eternal Ease":"Tombe du héros trépassé","Geryon the Steer":"Géryon le Dominateur","Gladiator of Sil'dih":"gladiateur sildien","Hateful Visage":"Visage de haine","Infern Brand":"Étendard sacré","Magicked Puppet":"soldat-mage des Thorne","Powder Keg":"tonneau de poudre",Regret:"Regret","Shadowcaster Zeless Gah":"Zeless Gah la Flamme ombrée","Silken Puff":"pompon de Silkie",Silkie:"Silkie","The Cornice Of Favor":"Arène des Faveurs","The Forgotten Forecourt":"Avant-cour abandonnée","The Settling Basin":"Bassin de sédiments","The Sifting Site":"Site de filtrage","The Silt Pump":"Salle des pompes à limon","Thorne Knight":"chevalier-mage des Thorne"},replaceText:{"--draw in--":"--Attirez dedans--","\\(in\\)":"(Intérieur)","\\(out\\)":"(Extérieur)","\\(far\\)":"(Éloigné)","\\(near\\)":"(Proche)","\\(mid\\)":"(Milieu)","Amalj'aa Artillery":"Artillerie amalj'aa","Biting Wind":"Tornade","Blaze of Glory":"Croix des flammes sacrées","Blazing Benifice":"Canon des flammes sacrées","Blistering Blow":"Coup fulgurant","Bracing Duster":"Plumeau tonifiant","Bracing Suds":"Mousse tonifiante","Brim Over":"Ras-le-bord","(?<!Slash)Burn":"Combustion","Carpet Beater":"Tapette à tapis","Cast Shadow":"Ombre crépitante","Chilling Duster":"Plumeau givré","Chilling Suds":"Mousse givrée",Cogwheel:"Souffle ardent","Colossal Charge":"Ruée colossale","Colossal Launch":"Lancer colossal","Colossal Slam":"Coup colossal","Colossal Strike":"Frappe colossale","Colossal Swing":"Swing colossal","Cryptic Portal":"Portail cryptique","Deep Clean":"Grand nettoyage","Dust Bluster":"Dépoussiérage","Eastern Ewers":"Aiguière aqueuse","Exploding Catapult":"Catapulte explosive",Explosion:"Explosion","Firesteel Fracture":"Choc brasero","Flash of Steel":"Éclair d'acier","Fore Honor":"Lueur ardente","Fresh Puff":"Pompon lustré",Gigantomill:"Broyage colossal","Gladiator of Sil'dih":"gladiateur sildien","Golden Flame":"Flamme dorée","Hateful Visage":"Visage de haine","Infern Brand":"Étendard sacré","Infern Gale":"Brise infernale","Infern Ward":"Barrière infernale","Infern Well":"Fourneau infernal",Intake:"Aspiration",Landing:"Atterrissage rapide","Magic Cannon":"Canon magique","Mighty Smite":"Taillade belliqueuse","Puff and Tumble":"Pompon culbuteur","Pure Fire":"Feu immaculé","Rack and Ruin":"Dévastation immémoriale","Ring of Might":"Rafale de puissance",Rinse:"Rinçage","Rolling Boulder":"Rocher roulant","Runaway Runoff":"Éruption boueuse","Runaway Sludge":"Éruption fangeuse","Rush of Might":"Déferlement de puissance","Sculptor's Passion":"Canon belliqueux","Shattering Steel":"Ravage d'acier",Shockwave:"Onde de choc","Show of Strength":"Cri du guerrier","Signal Flare":"Brasier du tocsin","Silver Flame":"Flamme argentée",Slashburn:"Taillade enflammée","Slippery Soap":"Bain moussant glissant","Soap's Up":"Bain moussant explosif","Soaping Spree":"Bain moussant public","Spot Remover":"Antitaches","Spring to Life":"Source de vie","Squeaky Left":"Frottage gauche","Squeaky Right":"Frottage droit","Subterranean Shudder":"Frémissement souterrain","Suddenly Sewage":"Éruption crasseuse","Sundered Remains":"Soulèvement belliqueux","Total Wash":"Lavage intégral","Wash Out":"Essorage","Wrath of Ruin":"Colère immémoriale"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Amalj'aa Artillery Carriage":"アマルジャ式野砲","Antique Boulder":"岩石","Arcane Font":"立体魔法陣","Ball of Fire":"火炎球","Cold Arms' Quietus":"聖火兵器安置場","Eastern Ewer":"洗い壺","Eternal Ease":"勇士たちの寝所","Geryon the Steer":"覇道のゲーリュオン","Gladiator of Sil'dih":"シラディハ・グラディアトル","Hateful Visage":"呪像起動","Infern Brand":"呪具設置","Magicked Puppet":"ソーン・マジックソルジャー","Powder Keg":"樽爆弾",Regret:"後悔","Shadowcaster Zeless Gah":"影火のゼレズ・ガー","Silken Puff":"シルキーズ・ポンポン",Silkie:"シルキー","The Cornice Of Favor":"御前闘技台","The Forgotten Forecourt":"花園の前庭","The Settling Basin":"汚泥処理池","The Sifting Site":"沈石搬出施設","The Silt Pump":"泥水ポンプ棟","Thorne Knight":"ソーン・マジックナイト"},replaceText:{"Amalj'aa Artillery":"アマルジャ式野砲","Biting Wind":"烈風","Blaze of Glory":"十字聖火","Blazing Benifice":"聖火砲","Blistering Blow":"乱斬り","Bracing Duster":"そよそよダスター","Bracing Suds":"そよそよシャンプー","Brim Over":"現出","(?<!Slash)Burn":"燃焼","Carpet Beater":"カーペットビーター","Cast Shadow":"影火呪式","Chilling Duster":"ひえひえダスター","Chilling Suds":"ひえひえシャンプー",Cogwheel:"焔剣熱風斬","Colossal Charge":"コロッサスチャージ","Colossal Launch":"コロッサスローンチ","Colossal Slam":"コロッサススラム","Colossal Strike":"コロッサスストライク","Colossal Swing":"コロッサススイング","Cryptic Portal":"転移の呪印","Deep Clean":"大掃除","Dust Bluster":"ダストブロワー","Eastern Ewers":"洗い壺","Exploding Catapult":"爆弾ブン投げ",Explosion:"爆発","Firesteel Fracture":"石火豪打","Flash of Steel":"闘人の波動","Fore Honor":"前方焔剣閃","Fresh Puff":"ポンポン創出",Gigantomill:"コロッサスミル","Gladiator of Sil'dih":"シラディハ・グラディアトル","Golden Flame":"黄金の閃火","Hateful Visage":"呪像起動","Infern Brand":"呪具設置","Infern Gale":"呪具暴風","Infern Ward":"呪具警陣","Infern Well":"呪具吸炎",Intake:"吸引",Landing:"落着","Magic Cannon":"魔力砲","Mighty Smite":"闘人の斬撃","Puff and Tumble":"ポンポンはたきがけ","Pure Fire":"劫火","Rack and Ruin":"亡念弾","Ring of Might":"大剛の旋撃",Rinse:"すすぎ洗い","Rolling Boulder":"転石","Runaway Runoff":"水塊噴出","Runaway Sludge":"泥塊噴出","Rush of Might":"大剛の突撃","Sculptor's Passion":"闘人砲","Shattering Steel":"激発の波動",Shockwave:"衝撃波","Show of Strength":"勇士の咆哮","Signal Flare":"烽火連天","Silver Flame":"白銀の閃火",Slashburn:"刀撃火種","Slippery Soap":"すべってシャンプーボム","Soap's Up":"シャンプーボム","Soaping Spree":"みんなでシャンプーボム","Spot Remover":"水撒き","Spring to Life":"兵装発動","Squeaky Left":"左水拭き","Squeaky Right":"右水拭き","Subterranean Shudder":"連鎖振動波","Suddenly Sewage":"汚水噴出","Sundered Remains":"闘場隆起","Total Wash":"水洗い","Wash Out":"洗い流す","Wrath of Ruin":"亡念励起"}},{locale:"cn",replaceSync:{"Amalj'aa Artillery Carriage":"蜥蜴人式野炮","Antique Boulder":"岩石","Arcane Font":"立体魔法阵","Ball of Fire":"火球","Cold Arms' Quietus":"圣火兵器放置处","Eastern Ewer":"倒水瓶","Eternal Ease":"勇士安睡之地","Geryon the Steer":"征服者 革律翁","Gladiator of Sil'dih":"希拉狄哈剑斗士","Hateful Visage":"亡国咒像","Infern Brand":"蜥蜴人咒具","Magicked Puppet":"索恩自走士兵","Powder Keg":"大桶炸弹",Regret:"亡念","Shadowcaster Zeless Gah":"鬼阴火 泽雷斯·夏","Silken Puff":"羽衣精的绒球",Silkie:"羽衣精","The Cornice Of Favor":"御前斗技台","The Forgotten Forecourt":"花园前庭","The Settling Basin":"污泥处理池","The Sifting Site":"滤石设施","The Silt Pump":"泥水泵","Thorne Knight":"索恩自走人偶"},replaceText:{"--draw in--":"--拉入--","\\(in\\)":"(内)","\\(out\\)":"(外)","\\(far\\)":"(远)","\\(near\\)":"(近)","\\(mid\\)":"(中间)","Amalj'aa Artillery":"蜥蜴人式野炮","Biting Wind":"烈风","Blaze of Glory":"十字圣火","Blazing Benifice":"圣火炮","Blistering Blow":"乱刃斩","Bracing Duster":"风清除尘","Bracing Suds":"风清泡泡","Brim Over":"显现","(?<!Slash)Burn":"燃烧","Carpet Beater":"拍毯子","Cast Shadow":"影火咒式","Chilling Duster":"冰凉除尘","Chilling Suds":"冰凉泡泡",Cogwheel:"炎剑热风斩","Colossal Charge":"巨大冲锋","Colossal Launch":"巨大锤击","Colossal Slam":"巨大抨击","Colossal Strike":"巨大强击","Colossal Swing":"巨大挥打","Cryptic Portal":"传送咒印","Deep Clean":"大扫除","Dust Bluster":"掸土","Eastern Ewers":"倒水瓶","Exploding Catapult":"投掷炸弹",Explosion:"爆炸","Firesteel Fracture":"石火豪打","Flash of Steel":"斗士波动","Fore Honor":"前方炎剑闪","Fresh Puff":"创造绒球",Gigantomill:"粉碎旋击","Gladiator of Sil'dih":"希拉狄哈剑斗士","Golden Flame":"黄金闪火","Hateful Visage":"启动咒像","Infern Brand":"设置咒具","Infern Gale":"咒具暴风","Infern Ward":"咒具警阵","Infern Well":"咒具吸炎",Intake:"吸引",Landing:"落地","Magic Cannon":"魔力炮","Mighty Smite":"斗士斩击","Puff and Tumble":"绒球翻滚","Pure Fire":"劫火","Rack and Ruin":"亡念弹","Ring of Might":"刚武旋击",Rinse:"漂洗","Rolling Boulder":"滚动巨石","Runaway Runoff":"水流喷涌","Runaway Sludge":"污泥喷涌","Rush of Might":"刚武突击","Sculptor's Passion":"斗士炮","Shattering Steel":"激发波动",Shockwave:"冲击波","Show of Strength":"勇士的咆哮","Signal Flare":"烽火连天","Silver Flame":"白银闪火",Slashburn:"刀击火种","Slippery Soap":"泡泡滑行","Soap's Up":"泡泡破裂","Soaping Spree":"泡泡总动员","Spot Remover":"洒水","Spring to Life":"发动兵装","Squeaky Left":"左擦擦","Squeaky Right":"右擦擦","Subterranean Shudder":"连锁震动波","Suddenly Sewage":"污水喷涌","Sundered Remains":"场地隆起","Total Wash":"水洗","Wash Out":"冲水","Wrath of Ruin":"亡念激起"}},{locale:"tc",replaceSync:{"Amalj'aa Artillery Carriage":"蜥蜴人式野砲","Antique Boulder":"岩石","Arcane Font":"立體魔法陣","Ball of Fire":"火球","Cold Arms' Quietus":"聖火兵器放置處","Eastern Ewer":"倒水瓶","Eternal Ease":"勇士安睡之地","Geryon the Steer":"征服者 革律翁","Gladiator of Sil'dih":"希拉狄哈劍鬥士","Hateful Visage":"亡國咒像","Infern Brand":"蜥蜴人咒具","Magicked Puppet":"索恩自走士兵","Powder Keg":"大桶炸彈",Regret:"亡念","Shadowcaster Zeless Gah":"鬼陰火 澤雷斯・夏","Silken Puff":"羽衣精的絨球",Silkie:"羽衣精","The Cornice Of Favor":"御前鬥技台","The Forgotten Forecourt":"花園前庭","The Settling Basin":"污泥處理池","The Sifting Site":"濾石設施","The Silt Pump":"泥水泵","Thorne Knight":"索恩自走人偶"},replaceText:{"--draw in--":"咒具吸炎","\\(in\\)":"(內)","\\(out\\)":"(外)","\\(far\\)":"(遠)","\\(near\\)":"(近)","\\(mid\\)":"(中間)","Amalj'aa Artillery":"蜥蜴人式野砲","Biting Wind":"烈風","Blaze of Glory":"十字聖火","Blazing Benifice":"聖火砲","Blistering Blow":"亂刃斬","Bracing Duster":"風清除塵","Bracing Suds":"風清泡泡","Brim Over":"顯現","(?<!Slash)Burn":"燃燒","Carpet Beater":"拍毯子","Cast Shadow":"影火咒式","Chilling Duster":"冰涼除塵","Chilling Suds":"冰涼泡泡",Cogwheel:"炎劍熱風斬","Colossal Charge":"巨大衝鋒","Colossal Launch":"巨大錘擊","Colossal Slam":"巨大抨擊","Colossal Strike":"巨大強擊","Colossal Swing":"巨大揮打","Cryptic Portal":"傳送咒印","Deep Clean":"大掃除","Dust Bluster":"撣土","Eastern Ewers":"倒水瓶","Exploding Catapult":"投擲炸彈",Explosion:"爆炸","Firesteel Fracture":"石火豪打","Flash of Steel":"鬥士波動","Fore Honor":"前方炎劍閃","Fresh Puff":"創造絨球",Gigantomill:"粉碎旋擊","Gladiator of Sil'dih":"希拉狄哈劍鬥士","Golden Flame":"黃金閃火","Hateful Visage":"啟動咒像","Infern Brand":"設置咒具","Infern Gale":"咒具暴風","Infern Ward":"咒具警陣","Infern Well":"咒具吸炎",Intake:"吸引",Landing:"落地","Magic Cannon":"魔力砲","Mighty Smite":"鬥士斬擊","Puff and Tumble":"絨球翻滾","Pure Fire":"劫火","Rack and Ruin":"亡念彈","Ring of Might":"剛武旋擊",Rinse:"漂洗","Rolling Boulder":"滾動巨石","Runaway Runoff":"水流噴湧","Runaway Sludge":"污泥噴湧","Rush of Might":"剛武突擊","Sculptor's Passion":"鬥士砲","Shattering Steel":"激發波動",Shockwave:"衝擊波","Show of Strength":"勇士的咆哮","Signal Flare":"烽火連天","Silver Flame":"白銀閃火",Slashburn:"刀擊火種","Slippery Soap":"泡泡滑行","Soap's Up":"泡泡破裂","Soaping Spree":"泡泡總動員","Spot Remover":"灑水","Spring to Life":"發動兵裝","Squeaky Left":"左擦擦","Squeaky Right":"右擦擦","Subterranean Shudder":"連鎖震動波","Suddenly Sewage":"污水噴湧","Sundered Remains":"場地隆起","Total Wash":"水洗","Wash Out":"沖水","Wrath of Ruin":"亡念激起"}},{locale:"ko",replaceSync:{"Amalj'aa Artillery Carriage":"아말쟈식 야전포","Antique Boulder":"암석","Arcane Font":"입체마법진","Ball of Fire":"불덩이","Cold Arms' Quietus":"성화병기 안치장","Eastern Ewer":"물동이","Eternal Ease":"용사들의 침소","Geryon the Steer":"패도의 게리온","Gladiator of Sil'dih":"실디하 검투사","Hateful Visage":"망국의 저주상","Infern Brand":"아말쟈 주술도구","Magicked Puppet":"손 마법병사","Powder Keg":"나무통 폭탄",Regret:"망념","Shadowcaster Zeless Gah":"그림자불 젤레즈 가","Silken Puff":"실키 폼폼",Silkie:"실키","The Cornice Of Favor":"어전 투기대","The Forgotten Forecourt":"화원 앞뜰","The Settling Basin":"진흙 처리 연못","The Sifting Site":"암석 반출 시설","The Silt Pump":"흙탕물 양수실","Thorne Knight":"손 마법기사"},replaceText:{"--draw in--":"--당겨짐--","\\(in\\)":"(안)","\\(out\\)":"(밖)","\\(far\\)":"(멀리)","\\(near\\)":"(가까이)","\\(mid\\)":"(중간)","Amalj'aa Artillery":"아말쟈식 야전포","Biting Wind":"맹렬한 바람","Blaze of Glory":"십자성화","Blazing Benifice":"성화포","Blistering Blow":"마구베기","Bracing Duster":"산들산들 닦기","Bracing Suds":"산들산들 비누거품","Brim Over":"물동이 출현","(?<!Slash)Burn":"연소","Carpet Beater":"융단 털기","Cast Shadow":"그림자불 주술식","Chilling Duster":"오들오들 닦기","Chilling Suds":"오들오들 비누거품",Cogwheel:"염검열풍참","Colossal Charge":"우람한 돌진","Colossal Launch":"우람한 내려찍기","Colossal Slam":"우람한 후려치기","Colossal Strike":"우람한 내려치기","Colossal Swing":"우람한 휘두르기","Cryptic Portal":"묵직한 문","Deep Clean":"대청소","Dust Bluster":"먼지 털기","Eastern Ewers":"물동이","Exploding Catapult":"폭탄 내던지기",Explosion:"폭발","Firesteel Fracture":"석화호타","Flash of Steel":"투사의 파동","Fore Honor":"전방 염검섬","Fresh Puff":"폼폼 만들기",Gigantomill:"우람한 으깨기","Gladiator of Sil'dih":"실디하 검투사","Golden Flame":"황금 섬화","Hateful Visage":"망국의 저주상","Infern Brand":"아말쟈 주술도구","Infern Gale":"주술도구 폭풍","Infern Ward":"주술도구 경비진","Infern Well":"주술도구 흡염",Intake:"흡인",Landing:"발착장","Magic Cannon":"마력포","Mighty Smite":"투사의 참격","Puff and Tumble":"폼폼 먼지떨이","Pure Fire":"겁화","Rack and Ruin":"망념탄","Ring of Might":"강력한 회전격",Rinse:"헹구기","Rolling Boulder":"구르는 돌","Runaway Runoff":"물덩이 분출","Runaway Sludge":"흙덩이 분출","Rush of Might":"강력한 돌격","Sculptor's Passion":"투사포","Shattering Steel":"격발의 파동",Shockwave:"충격파","Show of Strength":"용사의 포효","Signal Flare":"연속 봉화","Silver Flame":"백은 섬화",Slashburn:"검격 불씨","Slippery Soap":"미끄덩 비누 폭탄","Soap's Up":"비누 폭탄","Soaping Spree":"다 함께 비누 폭탄","Spot Remover":"물 뿌리기","Spring to Life":"병기 발동","Squeaky Left":"왼쪽 물걸레질","Squeaky Right":"오른쪽 물걸레질","Subterranean Shudder":"연쇄 진동파","Suddenly Sewage":"구정물 분출","Sundered Remains":"검투장 융기","Total Wash":"물청소","Wash Out":"씻어내기","Wrath of Ruin":"망념 상기"}}]},the_sildihn_subterrane_default=triggerSet;__add("06-ew/dungeon/the_sildihn_subterrane.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,100000 jump 0
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1068" } window 100000,0
1005.6 "--sync--" StartsUsing { id: "74CF", source: "Geryon the Steer" }
1010.6 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
1019.7 "--sync--" StartsUsing { id: "74C7", source: "Geryon the Steer" } window 20,20 jump 1219.7
1024.7 "Exploding Catapult?" #Ability { id: "74C7", source: "Geryon the Steer" }
1014.7 "--sync--" StartsUsing { id: "74D2", source: "Geryon the Steer" } window 20,20 jump 2014.7
1019.7 "Subterranean Shudder" #Ability { id: "74D2", source: "Geryon the Steer" }
1219.7 "--sync--" StartsUsing { id: "74C7", source: "Geryon the Steer" }
1224.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1241.5 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1246.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1256.3 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
1261.7 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1265.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1272.8 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
1283.9 "Runaway Runoff" Ability { id: "74D7", source: "Geryon the Steer" }
1288.3 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1292.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1295.8 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
1304.0 "Colossal Launch" Ability { id: "74C8", source: "Geryon the Steer" }
1309.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
1310.6 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1316.5 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1327.6 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
1333.0 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1338.0 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
1347.4 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1355.5 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
1364.4 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1365.8 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
1367.6 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
1369.4 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
1371.2 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
1373.0 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
1382.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1389.8 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
1400.9 "Runaway Runoff" Ability { id: "74D7", source: "Geryon the Steer" }
1405.5 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1410.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1413.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
1421.5 "Colossal Launch / Colossal Swing" Ability { id: ["74C8", "74D1"], source: "Geryon the Steer" } # only seen Launch
1428.1 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1434.9 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
1445.3 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
1449.4 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
1456.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1467.8 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
1473.2 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1478.2 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
1487.6 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1495.7 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
1504.6 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
1506.0 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
1507.8 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
1509.6 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
1511.4 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
1513.2 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
1522.9 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
1530.0 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" } window 80,80 jump 1389.8
1541.1 "Runaway Runoff" #Ability { id: "74D7", source: "Geryon the Steer" }
1545.7 "Explosion" #Ability { id: "74D[45]", source: "Powder Keg" }
1550.3 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
1553.4 "--sync--" #Ability { id: "74C6", source: "Geryon the Steer" }
1561.7 "Colossal Launch" #Ability { id: "74C8", source: "Geryon the Steer" }
1568.3 "Explosion" #Ability { id: "74D[45]", source: "Powder Keg" }
2014.7 "--sync--" StartsUsing { id: "74D2", source: "Geryon the Steer" }
2019.7 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
2025.8 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
2026.8 "Runaway Sludge" Ability { id: "74D6", source: "Geryon the Steer" }
2033.1 "Shockwave" Ability { id: "74CE", source: "Geryon the Steer" }
2042.3 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
2059.0 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
2063.6 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
2073.8 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
2079.2 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
2083.2 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
2086.3 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
2094.5 "Colossal Launch" Ability { id: "74C8", source: "Geryon the Steer" }
2101.2 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
2104.8 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
2106.9 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
2111.9 "Runaway Sludge" Ability { id: "74D6", source: "Geryon the Steer" }
2117.1 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
2118.9 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
2120.7 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
2122.5 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
2124.3 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
2129.0 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
2136.3 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
2147.4 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
2152.8 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
2157.8 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
2167.2 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
2173.3 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
2174.3 "Runaway Sludge" Ability { id: "74D6", source: "Geryon the Steer" }
2180.6 "Shockwave" Ability { id: "74CE", source: "Geryon the Steer" }
2190.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
2193.8 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
2202.0 "Colossal Launch / Colossal Swing" Ability { id: ["74C8", "74D1"], source: "Geryon the Steer" }
2208.7 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
2215.3 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
2225.7 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
2235.8 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" } window 40,40 jump 2104.8
2237.9 "--sync--" #Ability { id: "74C6", source: "Geryon the Steer" }
2242.9 "Runaway Sludge" #Ability { id: "74D6", source: "Geryon the Steer" }
2248.1 "--sync--" #Ability { id: "74C[9A]", source: "Geryon the Steer" }
2249.9 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
2251.7 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
2253.5 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
2255.3 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
3000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1070" } window 100000,0
3005.0 "--sync--" StartsUsing { id: "74CF", source: "Geryon the Steer" }
3010.0 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
3019.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3035.8 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3040.4 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3050.6 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
3056.0 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3060.0 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
3067.1 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
3062.1 "--sync--" MapEffect { flags: "00020001", location: "09" } window 70,70 jump 3262.1
3076.2 "Intake?" #Ability { id: "74D9", source: "Geryon the Steer" }
3062.1 "--sync--" MapEffect { flags: "20000004", location: "0A" } window 70,70 jump 4062.1
3078.2 "Rolling Boulder?" #Ability { id: "74DA", source: "Geryon the Steer" }
3076.2 "--sync--" Ability { id: "74D9", source: "Geryon the Steer" } window 70,70 jump 3276.2
3078.2 "--sync--" Ability { id: "74DA", source: "Geryon the Steer" } window 70,70 jump 4078.2
3260.0 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
3262.1 "--sync--" MapEffect { flags: "00020001", location: "09" }
3267.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3276.2 "Intake" Ability { id: "74D9", source: "Geryon the Steer" } window 300,10
3280.6 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3285.2 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3288.3 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
3296.5 "Colossal Launch" Ability { id: "74C8", source: "Geryon the Steer" }
3303.2 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3306.8 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3314.9 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
3323.9 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3325.3 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
3327.1 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
3328.9 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
3330.7 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
3332.5 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
3336.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
3343.5 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3354.6 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
3360.0 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3365.0 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
3374.4 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
3381.5 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3390.6 "Intake" Ability { id: "74D9", source: "Geryon the Steer" }
3395.0 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3399.6 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3402.7 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
3410.8 "Colossal Launch / Colossal Swing" Ability { id: ["74C8", "74D1"], source: "Geryon the Steer" } # only seen Launch
3417.5 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3424.3 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
3433.7 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
3442.8 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3450.9 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
3459.6 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3461.0 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
3462.8 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
3464.6 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
3466.4 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
3468.2 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
3471.9 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
3479.2 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
3490.3 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
3495.7 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
3500.7 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
3510.1 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" } window 80,80 jump 3374.4
3517.2 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
3526.3 "Intake" #Ability { id: "74D9", source: "Geryon the Steer" }
3530.7 "Explosion" #Ability { id: "74D[45]", source: "Powder Keg" }
3535.3 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
4060.0 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
4067.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4078.2 "Rolling Boulder" #Ability { id: "74DA", source: "Geryon the Steer" }
4081.7 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4086.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4089.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
4097.3 "Colossal Launch" Ability { id: "74C8", source: "Geryon the Steer" }
4102.5 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
4103.9 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4109.8 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4120.9 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
4126.3 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4131.3 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
4140.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4148.8 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
4157.6 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4159.0 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
4160.8 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
4162.6 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
4164.4 "Gigantomill 3 " #Ability { id: "74CB", source: "Geryon the Steer" }
4166.2 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
4174.9 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
4182.0 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4193.1 "Rolling Boulder" #Ability { id: "74DA", source: "Geryon the Steer" }
4196.6 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4201.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4204.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
4212.3 "Colossal Launch / Colossal Swing" Ability { id: ["74C8", "74D1"], source: "Geryon the Steer" } # only seen Swing
4218.0 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4224.7 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
4234.1 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
4238.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
4245.5 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4256.6 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
4262.0 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4267.0 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
4276.4 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
4284.5 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
4293.4 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
4294.8 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
4296.6 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
4298.4 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
4300.2 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
4302.0 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
4310.7 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" } window 70,70 jump 4174.9
4317.8 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
4328.9 "Rolling Boulder" #Ability { id: "74DA", source: "Geryon the Steer" }
4332.4 "Explosion" #Ability { id: "74D[45]", source: "Powder Keg" }
4336.9 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
5000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "106D" } window 100000,0
5005.0 "--sync--" StartsUsing { id: "74CF", source: "Geryon the Steer" }
5010.0 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
5020.1 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
5023.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" } window 30,30 jump 6023.2
5030.2 "Suddenly Sewage 1" #Ability { id: "74D8", source: "Geryon the Steer" }
5032.2 "Suddenly Sewage 2" #Ability { id: "74D8", source: "Geryon the Steer" }
5040.2 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5056.9 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5061.5 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5071.7 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
5077.1 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5081.1 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5084.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
5092.4 "Colossal Launch" Ability { id: "74C8", source: "Geryon the Steer" }
5099.1 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5102.7 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5110.8 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
5119.7 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5121.1 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
5122.9 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
5124.7 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
5126.5 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
5128.3 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
5132.0 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
5139.3 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5150.4 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
5155.8 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5160.8 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
5170.2 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
5174.3 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
5180.3 "Suddenly Sewage 1" #Ability { id: "74D8", source: "Geryon the Steer" }
5181.7 "Colossal Swing" Ability { id: "74D1", source: "Geryon the Steer" }
5182.3 "Suddenly Sewage 2" #Ability { id: "74D8", source: "Geryon the Steer" }
5190.9 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5194.0 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
5202.4 "Colossal Launch / Colossal Swing" Ability { id: ["74C8", "74D1"], source: "Geryon the Steer" }
5209.1 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5215.8 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
5225.2 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
5234.3 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5242.4 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
5251.3 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5252.7 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
5254.5 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
5256.3 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
5258.1 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
5259.9 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
5263.6 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
5270.9 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
5282.0 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
5287.4 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
5292.4 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
5301.8 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" } window 70,70 jump 5370.2
5305.9 "--sync--" #Ability { id: "74C6", source: "Geryon the Steer" }
5311.9 "Suddenly Sewage 1" #Ability { id: "74D8", source: "Geryon the Steer" }
5313.3 "Colossal Swing" #Ability { id: "74D1", source: "Geryon the Steer" }
5313.9 "Suddenly Sewage 2" #Ability { id: "74D8", source: "Geryon the Steer" }
5322.5 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
6020.1 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
6023.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
6033.6 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
6035.4 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
6037.2 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
6039.0 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
6040.8 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
6049.5 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
6066.2 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
6070.8 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
6081.0 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
6086.4 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
6090.4 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
6093.5 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
6101.6 "Colossal Launch" Ability { id: "74C8", source: "Geryon the Steer" }
6108.3 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
6108.9 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
6116.2 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
6127.3 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
6132.7 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
6137.7 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
6147.1 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" }
6150.2 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
6160.5 "--sync--" Ability { id: "74C[9A]", source: "Geryon the Steer" }
6162.3 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
6164.1 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
6165.9 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
6167.7 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
6176.4 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
6179.5 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
6187.7 "Colossal Launch / Colossal Swing" Ability { id: ["74C8", "74D1"], source: "Geryon the Steer" }
6194.4 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
6201.0 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
6210.4 "Colossal Strike" Ability { id: "74CF", source: "Geryon the Steer" }
6214.5 "--sync--" Ability { id: "74C6", source: "Geryon the Steer" }
6221.8 "Exploding Catapult" Ability { id: "74C7", source: "Geryon the Steer" }
6232.9 "Colossal Charge" Ability { id: "74C[CD]", source: "Geryon the Steer" }
6238.3 "Explosion" Ability { id: "74D[45]", source: "Powder Keg" }
6243.3 "Colossal Slam" Ability { id: "74D0", source: "Geryon the Steer" }
6252.7 "Subterranean Shudder" Ability { id: "74D2", source: "Geryon the Steer" } window 70,70 jump 6147.1
6255.8 "--sync--" #Ability { id: "74C6", source: "Geryon the Steer" }
6266.1 "--sync--" #Ability { id: "74C[9A]", source: "Geryon the Steer" }
6267.9 "Gigantomill 1" #Ability { id: "74CB", source: "Geryon the Steer" }
6269.7 "Gigantomill 2" #Ability { id: "74CB", source: "Geryon the Steer" }
6271.5 "Gigantomill 3" #Ability { id: "74CB", source: "Geryon the Steer" }
6273.3 "Gigantomill 4" #Ability { id: "74CB", source: "Geryon the Steer" }
6282.0 "Exploding Catapult" #Ability { id: "74C7", source: "Geryon the Steer" }
7000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1069" } window 100000,0
7009.3 "--sync--" StartsUsing { id: "772C", source: "Silkie" } window 10,10
7014.3 "Total Wash" Ability { id: "772C", source: "Silkie" }
7022.0 "Squeaky Left/Squeaky Right" Ability { id: ["772E", "772D"], source: "Silkie" }
7040.9 "Carpet Beater" Ability { id: "772B", source: "Silkie" }
7051.6 "Squeaky Left/Squeaky Right" Ability { id: ["772E", "772D"], source: "Silkie" }
7069.6 "Chilling Suds" Ability { id: "7736", source: "Silkie" }
7076.7 "Soap's Up" Ability { id: "7737", source: "Silkie" }
7077.7 "Chilling Duster" Ability { id: "7738", source: "Silkie" }
7086.8 "Bracing Suds" Ability { id: "7735", source: "Silkie" }
7093.9 "Soap's Up" Ability { id: "7737", source: "Silkie" }
7094.9 "Bracing Duster" Ability { id: "7739", source: "Silkie" }
7104.0 "Bracing Suds / Chilling Suds" Ability { id: ["7735", "7736"], source: "Silkie" }
7112.8 "Slippery Soap" Ability { id: "773A", source: "Silkie" }
7116.2 "Bracing Duster / Chilling Duster" Ability { id: ["773B", "773C"], source: "Silkie" }
7128.3 "Spot Remover" Ability { id: "7742", source: "Silkie" }
7137.4 "Dust Bluster" Ability { id: "7744", source: "Silkie" }
7148.5 "Total Wash" Ability { id: "772C", source: "Silkie" }
7196.9 "--sync--" StartsUsing { id: "773D", source: "Silkie" } window 20,100
7200.9 "Fresh Puff" Ability { id: "773D", source: "Silkie" }
7210.3 "Chilling Suds" Ability { id: "7736", source: "Silkie" }
7217.0 "Squeaky Left/Squeaky Right" Ability { id: ["772E", "772D"], source: "Silkie" }
7233.9 "Soaping Spree" Ability { id: "773E", source: "Silkie" }
7234.9 "Chilling Duster" Ability { id: "773F", source: "Silken Puff" }
7245.0 "Total Wash" Ability { id: "772C", source: "Silkie" }
7256.2 "Bracing Suds / Chilling Suds" Ability { id: ["7735", "7736"], source: "Silkie" }
7264.0 "Slippery Soap" Ability { id: "773A", source: "Silkie" }
7267.6 "Bracing Duster / Chilling Duster" Ability { id: ["773B", "773C"], source: "Silkie" }
7278.8 "Squeaky Left/Squeaky Right" Ability { id: ["772E", "772D"], source: "Silkie" }
7298.7 "Carpet Beater" Ability { id: "772B", source: "Silkie" }
7306.4 "Spot Remover" Ability { id: "7742", source: "Silkie" }
7315.5 "Dust Bluster" Ability { id: "7744", source: "Silkie" }
7326.6 "Total Wash" Ability { id: "772C", source: "Silkie" }
7337.7 "Bracing Suds / Chilling Suds" Ability { id: ["7735", "7736"], source: "Silkie" }
7345.4 "Slippery Soap" Ability { id: "773A", source: "Silkie" }
7348.8 "Bracing Duster / Chilling Duster" Ability { id: ["773B", "773C"], source: "Silkie" }
7359.9 "Squeaky Left/Squeaky Right" Ability { id: ["772E", "772D"], source: "Silkie" } window 20,20 jump 7278.8
7379.8 "Carpet Beater" #Ability { id: "772B", source: "Silkie" }
7387.5 "Spot Remover" #Ability { id: "7742", source: "Silkie" }
7396.6 "Dust Bluster" #Ability { id: "7744", source: "Silkie" }
7407.7 "Total Wash" #Ability { id: "772C", source: "Silkie" }
7418.8 "Bracing Suds / Chilling Suds" #Ability { id: ["7735", "7736"], source: "Silkie" }
7426.5 "Slippery Soap" #Ability { id: "773A", source: "Silkie" }
7429.9 "Bracing Duster / Chilling Duster" #Ability { id: ["773B", "773C"], source: "Silkie" }
8000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1071" } window 100000,0
8007.0 "--sync--" StartsUsing { id: "7656", source: "Gladiator of Sil'dih" } window 20,20
8012.0 "Flash of Steel" Ability { id: "7656", source: "Gladiator of Sil'dih" }
8019.2 "--middle--" Ability { id: "7639", source: "Gladiator of Sil'dih" }
8031.4 "Ring of Might (out)" Ability { id: ["763F", "7640", "7641"], source: "Gladiator of Sil'dih" }
8031.4 "--sync--" Ability { id: "77BF", source: "Gladiator of Sil'dih" }
8033.4 "Ring of Might (in)" Ability { id: ["7642", "7643", "7644"], source: "Gladiator of Sil'dih" }
8044.6 "Sculptor's Passion" Ability { id: "764A", source: "Gladiator of Sil'dih" }
8050.8 "--middle--" Ability { id: "7639", source: "Gladiator of Sil'dih" }
8063.6 "Ring of Might (out)" Ability { id: ["763F", "7640", "7641"], source: "Gladiator of Sil'dih" }
8063.6 "--sync--" Ability { id: "77BF", source: "Gladiator of Sil'dih" }
8065.6 "Ring of Might (in)" Ability { id: ["7642", "7643", "7644"], source: "Gladiator of Sil'dih" }
8078.8 "Flash of Steel?" Ability { id: "764C", source: "Gladiator of Sil'dih" }
8117.0 "--sync--" StartsUsing { id: "7657", source: "Gladiator of Sil'dih" } window 120,20
8122.0 "Mighty Smite" Ability { id: "7657", source: "Gladiator of Sil'dih" }
8128.1 "--corner--" Ability { id: "7639", source: "Gladiator of Sil'dih" }
8141.3 "Rush of Might (near)" Ability { id: "763D", source: "Gladiator of Sil'dih" }
8143.3 "Rush of Might (far)" Ability { id: "763E", source: "Gladiator of Sil'dih" }
8152.0 "Wrath of Ruin" Ability { id: "7645", source: "Gladiator of Sil'dih" }
8164.2 "Rack and Ruin 1" Ability { id: "7646", source: "Regret" }
8165.2 "Sculptor's Passion" Ability { id: "764A", source: "Gladiator of Sil'dih" }
8167.2 "Rack and Ruin 2" Ability { id: "7646", source: "Regret" }
8167.3 "--sync--" Ability { id: "7639", source: "Gladiator of Sil'dih" }
8180.5 "Rush of Might (near)" Ability { id: "763D", source: "Gladiator of Sil'dih" }
8182.5 "Rush of Might (far)" Ability { id: "763E", source: "Gladiator of Sil'dih" }
8198.2 "Flash of Steel" Ability { id: "7656", source: "Gladiator of Sil'dih" }
8206.3 "Sundered Remains" Ability { id: "7648", source: "Gladiator of Sil'dih" }
8214.4 "--middle--" Ability { id: "7639", source: "Gladiator of Sil'dih" }
8218.4 "Sundered Remains (mid)" #Ability { id: "7649", source: "Gladiator of Sil'dih" }
8226.9 "Ring of Might (out)" Ability { id: ["763F", "7640", "7641"], source: "Gladiator of Sil'dih" }
8226.9 "--sync--" Ability { id: "77BF", source: "Gladiator of Sil'dih" }
8228.9 "Ring of Might (in)" Ability { id: ["7642", "7643", "7644"], source: "Gladiator of Sil'dih" }
8240.1 "Mighty Smite" Ability { id: "7657", source: "Gladiator of Sil'dih" }
8253.2 "Wrath of Ruin" Ability { id: "7645", source: "Gladiator of Sil'dih" }
8259.3 "--corner--" Ability { id: "7639", source: "Gladiator of Sil'dih" }
8265.3 "Rack and Ruin 1" Ability { id: "7646", source: "Regret" }
8268.3 "Rack and Ruin 2" Ability { id: "7646", source: "Regret" }
8272.4 "Rush of Might (near)" Ability { id: "763D", source: "Gladiator of Sil'dih" }
8274.4 "Rush of Might (far)" Ability { id: "763E", source: "Gladiator of Sil'dih" }
8291.1 "Flash of Steel" Ability { id: "7656", source: "Gladiator of Sil'dih" } window 70,70 jump 8198.2
8299.2 "Sundered Remains" #Ability { id: "7648", source: "Gladiator of Sil'dih" }
8307.3 "--middle--" #Ability { id: "7639", source: "Gladiator of Sil'dih" }
8311.3 "Sundered Remains (mid)" #Ability { id: "7649", source: "Gladiator of Sil'dih" }
8319.8 "Ring of Might (out)" #Ability { id: ["763F", "7640", "7641"], source: "Gladiator of Sil'dih" }
8319.8 "--sync--" #Ability { id: "77BF", source: "Gladiator of Sil'dih" }
8321.8 "Ring of Might (in)" #Ability { id: ["7642", "7643", "7644"], source: "Gladiator of Sil'dih" }
9000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "106E" } window 100000,0
9010.6 "--sync--" StartsUsing { id: "74AE", source: "Shadowcaster Zeless Gah" } window 20,20
9015.6 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
9019.7 "--sync--" StartsUsing { id: "74A2", source: "Shadowcaster Zeless Gah" } window 20,20 jump 10019.7
9023.7 "Infern Gale?" #Ability { id: "74A2", source: "Shadowcaster Zeless Gah" }
9023.8 "--sync--" StartsUsing { id: "7491", source: "Shadowcaster Zeless Gah" } window 20,20 jump 11023.8
9027.8 "Infern Brand?" #Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
9019.7 "--sync--" StartsUsing { id: "74A7", source: "Shadowcaster Zeless Gah" } window 20,20 jump 12019.7
9023.7 "Infern Well?" #Ability { id: "74A7", source: "Shadowcaster Zeless Gah" }
10000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "106E" }
10010.6 "--sync--" StartsUsing { id: "74AE", source: "Shadowcaster Zeless Gah" } window 20,20
10015.6 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
10019.7 "--sync--" StartsUsing { id: "74A2", source: "Shadowcaster Zeless Gah" }
10023.7 "Infern Gale" Ability { id: "74A2", source: "Shadowcaster Zeless Gah" }
10024.5 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
10030.1 "--knockback--" Ability { id: "74A3", source: "Infern Brand" }
10041.0 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10052.3 "Burn" Ability { id: "748F", source: "Ball of Fire" }
10060.2 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
10068.3 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10077.5 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
10082.0 "Burn" Ability { id: "748F", source: "Ball of Fire" }
10085.6 "Infern Gale" Ability { id: "74A2", source: "Shadowcaster Zeless Gah" }
10086.4 "--sync--" Ability { id: "7495", source: "Infern Brand" }
10092.0 "--knockback--" Ability { id: "74A3", source: "Infern Brand" }
10102.9 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10111.1 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
10111.9 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
10120.3 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
10124.1 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
10126.5 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
10133.6 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
10134.3 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
10136.3 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
10141.9 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
10154.1 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10166.3 "Cryptic Portal" Ability { id: "7493", source: "Shadowcaster Zeless Gah" }
10170.8 "Burn" Ability { id: "748F", source: "Ball of Fire" }
10175.6 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
10187.7 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10190.9 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
10196.1 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
10196.9 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
10203.3 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
10207.1 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
10213.5 "Infern Gale" Ability { id: "74A2", source: "Shadowcaster Zeless Gah" }
10214.3 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
10217.7 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
10219.9 "--knockback--" Ability { id: "74A3", source: "Infern Brand" }
10224.8 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
10225.5 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
10227.5 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
10233.2 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
10245.4 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10252.5 "Infern Gale" Ability { id: "74A2", source: "Shadowcaster Zeless Gah" }
10253.3 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
10258.8 "--knockback--" Ability { id: "74A3", source: "Infern Brand" }
10260.6 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
10265.1 "Burn" Ability { id: "748F", source: "Ball of Fire" }
10269.9 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
10278.0 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10290.2 "Cryptic Portal" Ability { id: "7493", source: "Shadowcaster Zeless Gah" }
10294.7 "Burn" Ability { id: "748F", source: "Ball of Fire" }
10299.3 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
10311.5 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10314.7 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
10320.1 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
10320.9 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
10327.2 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
10331.0 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
10337.4 "Infern Gale" Ability { id: "74A2", source: "Shadowcaster Zeless Gah" }
10338.2 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
10341.6 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
10343.8 "--knockback--" Ability { id: "74A3", source: "Infern Brand" }
10348.6 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
10349.3 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
10351.3 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
10357.0 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" } window 30,30 jump 10233.2
10369.2 "Infern Brand" #Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
10376.3 "Infern Gale" #Ability { id: "74A2", source: "Shadowcaster Zeless Gah" }
10377.1 "--sync--" #Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
11000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "106E" }
11010.6 "--sync--" StartsUsing { id: "74AE", source: "Shadowcaster Zeless Gah" } window 20,20
11015.6 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
11023.8 "--sync--" StartsUsing { id: "7491", source: "Shadowcaster Zeless Gah" }
11027.8 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11039.1 "Blazing Benifice" Ability { id: "74A5", source: "Arcane Font" }
11047.0 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
11055.1 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11066.5 "Burn" Ability { id: "748F", source: "Ball of Fire" }
11078.4 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11087.6 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
11092.1 "Blazing Benifice" Ability { id: "74A5", source: "Arcane Font" }
11097.7 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
11105.9 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11115.1 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
11119.6 "Burn" Ability { id: "748F", source: "Ball of Fire" }
11128.3 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11136.4 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
11137.2 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
11145.5 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
11149.3 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
11157.7 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11169.0 "Burn" Ability { id: "748F", source: "Ball of Fire" }
11177.8 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
11182.3 "Blazing Benifice" Ability { id: "74A5", source: "Arcane Font" }
11189.0 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
11193.2 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
11200.3 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
11201.0 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
11203.0 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
11213.7 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
11225.9 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11229.1 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
11234.4 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
11235.2 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
11241.6 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
11245.4 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
11249.6 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
11250.3 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
11252.3 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
11258.0 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
11270.2 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11281.5 "Blazing Benifice" Ability { id: "74A5", source: "Arcane Font" }
11282.3 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
11286.8 "Burn" Ability { id: "748F", source: "Ball of Fire" }
11293.5 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
11301.6 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11312.9 "Burn" Ability { id: "748F", source: "Ball of Fire" }
11321.7 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
11326.2 "Blazing Benifice" Ability { id: "74A5", source: "Arcane Font" }
11332.8 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
11345.0 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11348.2 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
11353.4 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
11354.2 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
11360.5 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
11364.3 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
11368.4 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
11369.1 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
11371.1 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
11376.7 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" } window 30,30 jump 11258
11388.9 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
11400.2 "Blazing Benifice" Ability { id: "74A5", source: "Arcane Font" }
11401.0 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
11405.5 "Burn" Ability { id: "748F", source: "Ball of Fire" }
11412.2 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
12000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "106E" }
12010.6 "--sync--" StartsUsing { id: "74AE", source: "Shadowcaster Zeless Gah" } window 20,20
12015.6 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
12019.7 "--sync--" StartsUsing { id: "74A7", source: "Shadowcaster Zeless Gah" }
12023.7 "Infern Well" Ability { id: "74A7", source: "Shadowcaster Zeless Gah" }
12024.6 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12032.2 "--sync--" Ability { id: "74A8", source: "Infern Brand" }
12033.7 "--draw in--" Ability { id: "74AA", source: "Infern Brand" }
12043.1 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12054.5 "Burn" Ability { id: "748F", source: "Ball of Fire" }
12062.5 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
12070.6 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12079.8 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
12084.3 "Burn" Ability { id: "748F", source: "Ball of Fire" }
12087.9 "Infern Well" Ability { id: "74A7", source: "Shadowcaster Zeless Gah" }
12088.7 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12096.2 "--sync--" Ability { id: "74A8", source: "Infern Brand" }
12097.7 "--draw in--" Ability { id: "74AA", source: "Infern Brand" }
12107.1 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12115.2 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
12116.0 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12124.4 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
12128.2 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
12130.6 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
12137.8 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
12138.5 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
12140.5 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
12146.1 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
12158.3 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12170.5 "Cryptic Portal" Ability { id: "7493", source: "Shadowcaster Zeless Gah" }
12175.0 "Burn" Ability { id: "748F", source: "Ball of Fire" }
12179.7 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
12191.9 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12195.0 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
12200.4 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
12201.2 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12207.5 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
12211.3 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
12217.7 "Infern Well" Ability { id: "74A7", source: "Shadowcaster Zeless Gah" }
12218.5 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12223.9 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
12226.1 "--sync--" Ability { id: "74A8", source: "Infern Brand" }
12227.6 "--draw in--" Ability { id: "74AA", source: "Infern Brand" }
12231.1 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
12231.8 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
12233.8 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
12239.4 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
12251.6 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12258.7 "Infern Well" Ability { id: "74A7", source: "Shadowcaster Zeless Gah" }
12259.5 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12267.1 "--sync--" Ability { id: "74A8", source: "Infern Brand" }
12268.6 "--draw in--" Ability { id: "74AA", source: "Infern Brand" }
12268.9 "Cryptic Portal" Ability { id: "7492", source: "Shadowcaster Zeless Gah" }
12273.4 "Burn" Ability { id: "748F", source: "Ball of Fire" }
12278.2 "Firesteel Fracture" Ability { id: "74AC", source: "Shadowcaster Zeless Gah" }
12286.3 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12298.5 "Cryptic Portal" Ability { id: "7493", source: "Shadowcaster Zeless Gah" }
12303.0 "Burn" Ability { id: "748F", source: "Ball of Fire" }
12307.6 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" }
12319.8 "Infern Brand" Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12322.9 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
12328.1 "Infern Ward" Ability { id: "7496", source: "Shadowcaster Zeless Gah" }
12328.9 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12335.2 "--sync--" Ability { id: "749F", source: "Shadowcaster Zeless Gah" }
12339.0 "Pure Fire" Ability { id: "74A0", source: "Shadowcaster Zeless Gah" }
12345.4 "Infern Well" Ability { id: "74A7", source: "Shadowcaster Zeless Gah" }
12346.2 "--sync--" Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
12351.6 "--sync--" Ability { id: "74BE", source: "Shadowcaster Zeless Gah" }
12353.8 "--sync--" Ability { id: "74A8", source: "Infern Brand" }
12355.3 "Infern Well" Ability { id: "74AA", source: "Infern Brand" }
12358.8 "--sync--" Ability { id: "749A", source: "Shadowcaster Zeless Gah" }
12359.5 "Cast Shadow 1" Ability { id: "749B", source: "Shadowcaster Zeless Gah" }
12361.5 "Cast Shadow 2" Ability { id: "749D", source: "Shadowcaster Zeless Gah" }
12367.1 "Show of Strength" Ability { id: "74AE", source: "Shadowcaster Zeless Gah" } window 30,30 jump 12239.4
12379.3 "Infern Brand" #Ability { id: "7491", source: "Shadowcaster Zeless Gah" }
12386.4 "Infern Well" #Ability { id: "74A7", source: "Shadowcaster Zeless Gah" }
12387.2 "--sync--" #Ability { id: "7495", source: "Shadowcaster Zeless Gah" }
13000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1076" } window 100000,0
13011.8 "--sync--" StartsUsing { id: "70EB", source: "Thorne Knight" }
13016.8 "Cogwheel" Ability { id: "70EB", source: "Thorne Knight" }
13030.3 "Spring to Life" Ability { id: ["70ED", "70EE"], source: "Thorne Knight" }
13031.1 "--sync--" Ability { id: "7126", source: "Magicked Puppet" }
13034.1 "Magic Cannon" Ability { id: "70F7", source: "Magicked Puppet" }
13034.7 "Amalj'aa Artillery" Ability { id: "70F8", source: "Amalj'aa Artillery Carriage" }
13037.1 "--sync--" Ability { id: "7127", source: "Magicked Puppet" }
13052.5 "Blistering Blow" Ability { id: "70EA", source: "Thorne Knight" }
13064.6 "Spring to Life" Ability { id: ["70ED", "70EE"], source: "Thorne Knight" }
13065.4 "--sync--" Ability { id: "7126", source: "Magicked Puppet" }
13068.4 "Magic Cannon" Ability { id: "70F7", source: "Magicked Puppet" }
13069.1 "Amalj'aa Artillery" Ability { id: "70F8", source: "Amalj'aa Artillery Carriage" }
13071.5 "--sync--" Ability { id: "7127", source: "Magicked Puppet" }
13075.1 "Fore Honor" Ability { id: "70EC", source: "Thorne Knight" }
13090.8 "Slashburn" Ability { id: ["70EF", "70F0", "70F1", "7102"], source: "Thorne Knight" }
13103.5 "--sync--" Ability { id: "70F5", source: "Thorne Knight" }
13105.0 "Signal Flare 1" #Ability { id: "70FB", source: "Thorne Knight" }
13106.6 "Signal Flare 2" #Ability { id: "70FB", source: "Thorne Knight" }
13108.2 "Signal Flare 3" #Ability { id: "70FB", source: "Thorne Knight" }
13114.1 "Blistering Blow" Ability { id: "70EA", source: "Thorne Knight" }
13131.1 "Slashburn" Ability { id: ["70EF", "70F0", "70F1", "7102"], source: "Thorne Knight" }
13142.7 "Blaze of Glory" Ability { id: "70F4", source: "Thorne Knight" }
13152.6 "Spring to Life" Ability { id: ["70ED", "70EE"], source: "Thorne Knight" }
13153.4 "--sync--" Ability { id: "7126", source: "Magicked Puppet" }
13156.3 "Magic Cannon" Ability { id: "70F7", source: "Magicked Puppet" }
13157.0 "Amalj'aa Artillery" Ability { id: "70F8", source: "Amalj'aa Artillery Carriage" }
13157.0 "Explosion" Ability { id: "70FD", source: "Ball of Fire" }
13159.4 "--sync--" Ability { id: "7127", source: "Magicked Puppet" }
13169.2 "Slashburn" Ability { id: ["70EF", "70F0", "70F1", "7102"], source: "Thorne Knight" }
13178.7 "Blaze of Glory" Ability { id: "70F4", source: "Thorne Knight" }
13193.1 "Explosion" Ability { id: "70FD", source: "Ball of Fire" }
13193.1 "Slashburn" Ability { id: ["70EF", "70F0", "70F1", "7102"], source: "Thorne Knight" }
13205.7 "--sync--" Ability { id: "70F5", source: "Thorne Knight" }
13207.3 "Signal Flare 1" #Ability { id: "70FB", source: "Thorne Knight" }
13208.9 "Signal Flare 2" #Ability { id: "70FB", source: "Thorne Knight" }
13210.4 "Signal Flare 3" #Ability { id: "70FB", source: "Thorne Knight" }
13214.3 "Fore Honor" Ability { id: "70EC", source: "Thorne Knight" }
13221.4 "Cogwheel" Ability { id: "70EB", source: "Thorne Knight" }
13234.1 "Blaze of Glory" Ability { id: "70F4", source: "Thorne Knight" }
13244.1 "Spring to Life" Ability { id: ["70ED", "70EE"], source: "Thorne Knight" }
13244.9 "--sync--" Ability { id: "7126", source: "Magicked Puppet" }
13247.9 "Magic Cannon" Ability { id: "70F7", source: "Magicked Puppet" }
13248.5 "Amalj'aa Artillery" Ability { id: "70F8", source: "Amalj'aa Artillery Carriage" }
13248.5 "Explosion" Ability { id: "70FD", source: "Ball of Fire" }
13250.9 "--sync--" Ability { id: "7127", source: "Magicked Puppet" }
13253.2 "Cogwheel" Ability { id: "70EB", source: "Thorne Knight" }
13265.8 "Blaze of Glory" Ability { id: "70F4", source: "Thorne Knight" }
13280.3 "Slashburn" Ability { id: ["70EF", "70F0", "70F1", "7102"], source: "Thorne Knight" }
13280.3 "Explosion" Ability { id: "70FD", source: "Ball of Fire" }
13293.0 "--sync--" Ability { id: "70F5", source: "Thorne Knight" }
13294.6 "Signal Flare 1" #Ability { id: "70FB", source: "Thorne Knight" }
13296.2 "Signal Flare 2" #Ability { id: "70FB", source: "Thorne Knight" }
13297.7 "Signal Flare 3" #Ability { id: "70FB", source: "Thorne Knight" }
13301.6 "Fore Honor" Ability { id: "70EC", source: "Thorne Knight" }
13308.8 "Cogwheel" Ability { id: "70EB", source: "Thorne Knight" } window 40,40 jump 13221.4
13321.5 "Blaze of Glory" #Ability { id: "70F4", source: "Thorne Knight" }
13331.5 "Spring to Life" #Ability { id: ["70ED", "70EE"], source: "Thorne Knight" }
13332.3 "--sync--" #Ability { id: "7126", source: "Magicked Puppet" }
13335.3 "Magic Cannon" #Ability { id: "70F7", source: "Magicked Puppet" }
13335.9 "Amalj'aa Artillery" #Ability { id: "70F8", source: "Amalj'aa Artillery Carriage" }
13335.9 "Explosion" #Ability { id: "70FD", source: "Ball of Fire" }
13338.3 "--sync--" #Ability { id: "7127", source: "Magicked Puppet" }`);__add("06-ew/dungeon/the_sildihn_subterrane.ts",the_sildihn_subterrane_default);})();
