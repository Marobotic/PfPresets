(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"AlphascapeV40Savage",zoneId:zone_id_default.AlphascapeV40Savage,timelineFile:"o12s.txt",timelineTriggers:[{id:"O12S Discharger",regex:/Discharger/,beforeSeconds:5,alertText:(data,_matches,output)=>data.seenDischarger?output.knockbackAndAvoid():output.knockback(),run:data=>data.seenDischarger=!0,outputStrings:{knockback:outputs_default.knockback,knockbackAndAvoid:{en:"Knockback F + Avoid M",de:"Rückstoß W + Weiche M aus",fr:"Poussée F + Évitez M",ja:"Fのノックバック + Mに避ける",cn:"女性击退 + 远离男性",ko:"F쪽에서 넉백, M 피하기",tc:"女性擊退 + 遠離男性"}}}],triggers:[{id:"O12S Ion Efflux Phase Reset",type:"StartsUsing",netRegex:{id:"3357",source:"Omega",capture:!1},run:data=>{data.isFinalOmega=!0,data.dpsShortStack=!0,data.helloDebuffs={},data.calledHelloNoMarker=!1,data.archiveMarkers={},data.armValue=0,data.numArms=0}},{id:"O12S Beyond Defense Spread",type:"StartsUsing",netRegex:{id:"332C",source:"Omega-M",capture:!1},response:Responses.spread()},{id:"O12S Beyond Defense Vuln",type:"Ability",netRegex:{id:"332C",source:"Omega-M"},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.text()},run:(data,matches)=>{data.beyondDefenseVuln??(data.beyondDefenseVuln=[]),data.beyondDefenseVuln.push(matches.target)},outputStrings:{text:{en:"Don't Stack!",de:"Nicht stacken!",fr:"Ne vous packez pas !",ja:"スタックするな！",cn:"别去分摊！",ko:"쉐어 맞지 말것",tc:"別去分攤！"}}},{id:"O12S Beyond Defense Stack",type:"Ability",netRegex:{id:"332C",source:"Omega-M",capture:!1},delaySeconds:.5,suppressSeconds:1,alertText:(data,_matches,output)=>{if(data.beyondDefenseVuln&&!data.beyondDefenseVuln.includes(data.me))return output.text()},run:data=>delete data.beyondDefenseVuln,outputStrings:{text:outputs_default.stackMarker}},{id:"O12S Superliminal Motion Initial",type:"StartsUsing",netRegex:{id:"3334",source:"Omega-M",capture:!1},condition:data=>data.weaponPhase!=="blades",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Behind => Spread",de:"Hinter => Verteilen",fr:"Derrière => Dispersez-vous",ja:"後ろ -> 散開",cn:"背后 => 分散",ko:"뒤 => 산개",tc:"背後 => 分散"}}},{id:"O12S Laser Shower",type:"StartsUsing",netRegex:{id:"3352",source:"Omega-M",capture:!1},response:Responses.aoe()},{id:"O12S Cosmo Memory",type:"StartsUsing",netRegex:{id:"3342",source:"Omega-M",capture:!1},response:Responses.bigAoe("alert")},{id:"O12S Local Resonance",type:"GainsEffect",netRegex:{target:"Omega",effectId:"67E",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move Bosses Apart",de:"Bosse auseinander ziehen",fr:"Déplacez les boss séparément",ja:"ボスを離して",cn:"拉开Boss",ko:"보스 떨어뜨리기",tc:"拉開Boss"}}},{id:"O12S Remote Resonance",type:"GainsEffect",netRegex:{target:"Omega",effectId:"67F",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move Bosses Together",de:"Bosse zusammenziehen",fr:"Déplacez les boss ensembles",ja:"ボスを重ねて",cn:"拉近Boss",ko:"보스 붙이기",tc:"拉近Boss"}}},{id:"O12S Solar Ray Collect",type:"StartsUsing",netRegex:{id:["3350","3351"],source:["Omega","Omega-M"]},run:(data,matches)=>{data.solarRayTargets??(data.solarRayTargets=[]),data.solarRayTargets.push(matches.target),data.seenSolarRay=!0}},{id:"O12S Solar Ray",type:"StartsUsing",netRegex:{id:["3350","3351"],source:["Omega","Omega-M"]},suppressSeconds:1,response:Responses.tankBuster()},{id:"O12S Solar Ray Not You",type:"StartsUsing",netRegex:{id:["3350","3351"],source:["Omega","Omega-M"],capture:!1},delaySeconds:.5,suppressSeconds:1,infoText:(data,_matches,output)=>{if(data.solarRayTargets&&!data.solarRayTargets.includes(data.me))return output.text()},run:data=>delete data.solarRayTargets,outputStrings:{text:outputs_default.avoidTankCleave}},{id:"O12S Shield Blades Setup",type:"Ability",netRegex:{id:["3350","3351"],source:["Omega","Omega-M"],capture:!1},condition:data=>data.role==="tank"||data.job==="BLU",suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),run:data=>delete data.weaponPhase,outputStrings:{text:{en:"Bring Bosses Middle, Face Eye",de:"Zieh Bosse zur Mitte, zum Auge drehen",fr:"Placez les boss au milieu, face à l'œil",ja:"ボスを中央に、目を見る",cn:"把BOSS拉到中间，面向眼睛",ko:"보스들 중앙으로 데려오고, 눈쪽 보기",tc:"把BOSS拉到中間，面向眼睛"}}},{id:"O12S Synthetic Blades",type:"StartsUsing",netRegex:{id:"3301",source:"Omega",capture:!1},condition:data=>data.seenSolarRay,infoText:(_data,_matches,output)=>output.text(),run:data=>data.weaponPhase="blades",outputStrings:{text:{en:"Get Middle (Blades)",de:"Zur Mitte (Schwerter)",fr:"Allez au milieu (Lames)",ja:"中へ (剣)",cn:"去中间 (剑)",ko:"중앙으로 (검)",tc:"去中間 (劍)"}}},{id:"O12S Blades Superliminal Steel",type:"Ability",netRegex:{id:"332F",source:"Omega",capture:!1},condition:data=>data.weaponPhase==="blades",alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Intercards + Stack",de:"Interkardinal + Sammeln",fr:"Intercardinal + Package",ja:"斜め + 頭割り",cn:"躲十字AoE + 分摊",ko:"대각선 + 쉐어",tc:"躲十字AoE + 分攤"}}},{id:"O12S Blades Superliminal Motion",type:"StartsUsing",netRegex:{id:"3334",source:"Omega",capture:!1},condition:data=>data.weaponPhase==="blades",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Behind => Out + Spread",de:"Hinter => Raus + Verteilen",fr:"Derrière => Extérieur + Dispersion",ja:"後ろ => 外へ + 散開",cn:"去背后 => 远离 + 分散",ko:"뒤 => 밖으로 + 산개",tc:"去背後 => 遠離 + 分散"}}},{id:"O12S Synthetic Shield",type:"StartsUsing",netRegex:{id:"32FD",source:"Omega-M",capture:!1},condition:data=>data.seenSolarRay,infoText:(_data,_matches,output)=>output.text(),run:data=>data.weaponPhase="shield",outputStrings:{text:{en:"Intercards + Spread (Shield)",de:"Interkardinal + Verteilen (Schild)",fr:"Intercardinal + Dispersion (Bouclier)",ja:"斜め + 散開 (盾)",cn:"躲十字AoE + 分散 (盾)",ko:"대각선 + 산개 (방패)",tc:"躲十字AoE + 分散 (盾)"}}},{id:"O12S Shield Beyond Strength",type:"Ability",netRegex:{id:"332E",source:"Omega-M",capture:!1},condition:data=>data.weaponPhase==="shield",suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Spread => Follow M",de:"Verteilen => Folge M",fr:"Dispersion => Suivez M",ja:"散開 -> Mを追う",cn:"分散 => 去男性脚下",ko:"산개 => M 따라가기",tc:"分散 => 去男性腳下"}}},{id:"O12S Shield Beyond Defense",type:"Ability",netRegex:{id:"3328",source:"Omega-M",capture:!1},condition:data=>data.weaponPhase==="shield",suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away from M",de:"Weg von M",fr:"Éloignez-vous de M",ja:"Mから離れる",cn:"远离男性",ko:"M으로부터 멀어지기",tc:"遠離男性"}}},{id:"O12S Optimized Blade Dance",type:"StartsUsing",netRegex:{id:["334B","334C"],source:["Omega","Omega-M"]},suppressSeconds:1,response:Responses.tankBuster()},{id:"O12S Electric Slide Marker",type:"HeadMarker",netRegex:{id:"009[12345678]"},condition:conditions_default.targetIsYou(),response:(_data,matches,output)=>{output.responseOutputStrings={square:{en:"#${num} Square",de:"#${num} Viereck",fr:"#${num} Carré",ja:"#${num} 四角",cn:"#${num} (男)",ko:"#${num} 짝수",tc:"#${num} (男)"},triangle:{en:"#${num} Triangle",de:"#${num} Dreieck",fr:"#${num} Triangle",ja:"#${num} 三角",cn:"#${num} （女）",ko:"#${num} 홀수",tc:"#${num} （女）"}};let id=matches.id;if(!id)return;let num=parseInt(id),isTriangle=num>=95;num-=90,isTriangle&&(num-=4);let isOdd=num%2,text=isTriangle?output.triangle({num}):output.square({num});return{[isOdd?"alertText":"infoText"]:text}}},{id:"O12S MF Stack Marker",type:"HeadMarker",netRegex:{id:"003E",capture:!1},condition:data=>!data.isFinalOmega,suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stack Groups",de:"Gruppen-Sammeln",fr:"Package en groupes",ja:"組み分け頭割り",cn:"分组分摊",ko:"그룹별 쉐어",tc:"分組分攤"}}},{id:"O12S Optimized Meteor",type:"HeadMarker",netRegex:{id:"0057"},condition:conditions_default.targetIsYou(),response:Responses.meteorOnYou()},{id:"O12S Optimized Sagittarius Arrow",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Arrow on YOU",de:"Pfeil auf DIR",fr:"Flèche sur VOUS",ja:"自分にアロー",cn:"天箭点名",ko:"나에게 화살징",tc:"天箭點名"}}},{id:"O12S Packet Filter F",type:"GainsEffect",netRegex:{effectId:"67D"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Attack Omega-M",de:"Omega-M angreifen",fr:"Attaquez Oméga-M",ja:"Mを攻撃",cn:"攻击男性",ko:"오메가 M 공격",tc:"攻擊男性"}}},{id:"O12S Packet Filter M",type:"GainsEffect",netRegex:{effectId:"67C"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Attack Omega-F",de:"Omega-W angreifen",fr:"Attaquez Oméga-F",ja:"Fを攻撃",cn:"攻击女性",ko:"오메가 F 공격",tc:"攻擊女性"}}},{id:"O12S Diffuse Wave Cannon Sides",type:"StartsUsing",netRegex:{id:"3367",source:"Omega",capture:!1},response:Responses.goSides("info")},{id:"O12S Diffuse Wave Cannon Front/Back",type:"StartsUsing",netRegex:{id:"3368",source:"Omega",capture:!1},response:Responses.goFrontBack("info")},{id:"O12S Oversampled Wave Cannon Right",type:"StartsUsing",netRegex:{id:"3364",source:"Omega",capture:!1},infoText:(data,_matches,output)=>data.role==="tank"||data.job==="BLU"?output.monitorsLeft():output.dodgeLeft(),outputStrings:{monitorsLeft:{en:"Monitors Left",de:"Monitore Links",fr:"Moniteurs à gauche",ja:"波動砲 (左)",cn:"左侧引导死刑",ko:"모니터 왼쪽",tc:"左側引導死刑"},dodgeLeft:{en:"Dodge Left",de:"Links ausweichen",fr:"Évitez à gauche",ja:"左側に離れる",cn:"远离左侧",ko:"오른쪽으로",tc:"遠離左側"}}},{id:"O12S Oversampled Wave Cannon Left",type:"StartsUsing",netRegex:{id:"3365",source:"Omega",capture:!1},infoText:(data,_matches,output)=>data.role==="tank"||data.job==="BLU"?output.monitorsRight():output.dodgeRight(),outputStrings:{monitorsRight:{en:"Monitors Right",de:"Monitore Rechts",fr:"Moniteurs à droite",ja:"波動砲 (右)",cn:"右侧引导死刑",ko:"모니터 오른쪽",tc:"右側引導死刑"},dodgeRight:{en:"Dodge Right",de:"Rechts ausweichen",fr:"Évitez à droite",ja:"右側に離れる",cn:"远离右侧",ko:"왼쪽으로",tc:"遠離右側"}}},{id:"O12S Target Analysis Target",type:"HeadMarker",netRegex:{id:"000E"},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.vulnOnYou()},infoText:(data,matches,output)=>{if(data.me!==matches.target&&!(data.role!=="tank"&&data.job!=="BLU"))return output.vulnOn({player:data.party.member(matches.target)})},outputStrings:{vulnOn:{en:"Vuln on ${player}",de:"Verwundbarkeit auf ${player}",fr:"Vulnérabilité sur ${player}",ja:"${player}に標的",cn:"蓝球点 ${player}",ko:'"${player}" 표적식별',tc:"藍球點 ${player}"},vulnOnYou:{en:"Vuln on YOU",de:"Verwundbarkeit auf DIR",fr:"Vulnérabilité sur VOUS",ja:"自分に標的",cn:"蓝球点名",ko:"표적식별 대상자",tc:"藍球點名"}}},{id:"O12S Local Tethers",type:"GainsEffect",netRegex:{effectId:"688"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Close Tethers",de:"Nahe Verbindungen",fr:"Liens proches",ja:"ニアー",cn:"近线",ko:"가까이 붙는 줄",tc:"近線"}}},{id:"O12S Far Tethers",type:"GainsEffect",netRegex:{effectId:"689"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Far Tethers",de:"Entfernte Verbindungen",fr:"Liens éloignés",ja:"ファー",cn:"远线",ko:"멀리 떨어지는 줄",tc:"遠線"}}},{id:"O12S Defamation",type:"GainsEffect",netRegex:{effectId:"681"},condition:conditions_default.targetIsYou(),alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Defamation on YOU",de:"Urteil auf DIR",fr:"Médisance sur VOUS",ja:"サークルついた",cn:"大圈点名",ko:"치명적오류:광역 8초",tc:"大圈點名"}}},{id:"O12S Latent Defect",type:"GainsEffect",netRegex:{effectId:"686"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Blue Marker",de:"Blauer Marker",fr:"Marqueur bleu",ja:"レイテントついた",cn:"蓝DNA点名",ko:"잠재적오류 10초",tc:"藍DNA點名"}}},{id:"O12S Rot",type:"GainsEffect",netRegex:{effectId:"682"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Rot",de:"Fäulnis",fr:"Pourriture",ja:"デグレードついた",cn:"红毒点名",ko:"치명적오류:전이 14초",tc:"紅毒點名"}}},{id:"O12S Hello World Stack",type:"GainsEffect",netRegex:{effectId:"680"},delaySeconds:(data,matches)=>matches.target===data.me?0:1,alertText:(data,matches,output)=>{let t=parseFloat(matches.duration);if(data.me===matches.target&&t>0)return t<=8?output.shortStackOnYou():output.longStackOnYou()},infoText:(data,matches,output)=>{let t=parseFloat(matches.duration);if(data.me!==matches.target&&data.dpsShortStack&&t>0&&t<=8&&(data.dpsShortStack=!1,data.job!=="BLU"))return output.shortStackOn({player:data.party.member(matches.target)})},outputStrings:{shortStackOn:{en:"Short Stack on ${player}",de:"Kurzer Stack auf ${player}",fr:"Marque courte sur ${player}",ja:"${player}に早シェア",cn:"短分摊点 ${player}",ko:'"${player}" 쉐어',tc:"短分攤點 ${player}"},shortStackOnYou:{en:"Short Stack on YOU",de:"Kurzer Stack auf YOU",fr:"Marque courte sur VOUS",ja:"自分に早シェア",cn:"短分摊点名",ko:"8초 치명적오류:분배(쉐어)",tc:"短分攤點名"},longStackOnYou:{en:"Long Stack on YOU",de:"Langer Stack auf YOU",fr:"Marque longue sur VOUS",ja:"自分に遅シェア",cn:"长分摊点名",ko:"13초 치명적오류:분배(쉐어)",tc:"長分攤點名"}}},{id:"O12S Hello World Initial Debuff Collect",type:"GainsEffect",netRegex:{effectId:["680","681","682","686"]},condition:data=>!data.calledHelloNoMarker,run:(data,matches)=>{data.helloDebuffs??(data.helloDebuffs={}),data.helloDebuffs[matches.target]=matches.effectId}},{id:"O12S Hello World No Marker",type:"GainsEffect",netRegex:{effectId:["680","681","682","686"],capture:!1},condition:data=>!data.calledHelloNoMarker,delaySeconds:.3,suppressSeconds:1,infoText:(data,_matches,output)=>{if(!(data.me in(data.helloDebuffs??{})))return output.text()},run:data=>data.calledHelloNoMarker=!0,outputStrings:{text:{en:"No Marker",de:"Kein Marker",fr:"Aucun marqueur",ja:"無職",cn:"无BUFF",ko:"무징 대상자",tc:"無BUFF"}}},{id:"O12S Hello World Tower Complete",type:"GainsEffect",netRegex:{effectId:"687"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move out for Defamation",de:"Rausgehen für Urteil",fr:"Sortez pour Médisance",ja:"サークルを捨てる",cn:"远离放大圈",ko:"잠재적 오류: 전이",tc:"遠離放大圈"}}},{id:"O12S Archive All Marker Tracking",type:"HeadMarker",netRegex:{id:["003E","0060"]},condition:data=>data.isFinalOmega,run:(data,matches)=>{data.archiveMarkers??(data.archiveMarkers={}),data.archiveMarkers[matches.target]=matches.id}},{id:"O12S Archive All No Marker",type:"HeadMarker",netRegex:{id:["003E","0060"],capture:!1},condition:data=>data.isFinalOmega?data.archiveMarkers&&Object.keys(data.archiveMarkers).length===5:!1,infoText:(data,_matches,output)=>{if(!(data.me in(data.archiveMarkers??{}))){for(let player in data.archiveMarkers)if(data.archiveMarkers[player]==="003E")return output.text({player:data.party.member(player)})}},outputStrings:{text:outputs_default.stackOnPlayer}},{id:"O12S Archive All Stack Marker",type:"HeadMarker",netRegex:{id:"003E"},condition:(data,matches)=>data.isFinalOmega&&matches.target===data.me,response:Responses.stackMarkerOn("info")},{id:"O12S Archive All Spread Marker",type:"HeadMarker",netRegex:{id:"0060"},condition:(data,matches)=>data.isFinalOmega&&matches.target===data.me,response:Responses.spread()},{id:"O12S Archive All Blue Arrow",type:"HeadMarker",netRegex:{target:"Rear Power Unit",id:"009D",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Back Left",de:"Hinten Links",fr:"Derrière à gauche",ja:"左後ろ",cn:"左后",ko:"좌측 후방",tc:"左後"}}},{id:"O12S Archive All Red Arrow",type:"HeadMarker",netRegex:{target:"Rear Power Unit",id:"009C",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Back Right",de:"Hinten Rechts",fr:"Derrière à droite",ja:"右後ろ",cn:"右后",ko:"우측 후방",tc:"右後"}}},{id:"O12S Archive  Peripheral Tracking",type:"HeadMarker",netRegex:{target:"Right Arm Unit",id:["009C","009D"]},run:(data,matches)=>{data.armValue??(data.armValue=0),data.numArms??(data.numArms=0),data.armValue*=2,matches.id==="009D"&&(data.armValue+=1),data.numArms++}},{id:"O12S Archive Peripheral",type:"HeadMarker",netRegex:{target:"Right Arm Unit",id:["009C","009D"],capture:!1},condition:data=>data.numArms===3,alertText:(data,_matches,output)=>!data.armValue||!(data.armValue>=0)||data.armValue>7?void 0:{0:output.east(),1:output.northeast(),2:void 0,3:output.northwest(),4:output.southeast(),5:void 0,6:output.southwest(),7:output.west()}[data.armValue],outputStrings:{east:outputs_default.east,northeast:outputs_default.northeast,northwest:outputs_default.northwest,southeast:outputs_default.southeast,southwest:outputs_default.southwest,west:outputs_default.west}}],timelineReplace:[{locale:"en",replaceText:{"Synthetic Blades/Synthetic Shield":"Synthetic Blades/Shield"}},{locale:"de",replaceSync:{"Left Arm Unit":"link(?:e|er|es|en) Arm","Omega(?!-)":"Omega","Omega-F":"Omega-W","Omega-M":"Omega-M","Optical Unit":"Optikmodul","Rear Power Unit":"hinter(?:e|er|es|en) Antriebseinheit","Right Arm Unit":"rechter Arm"},replaceText:{"Advanced Optical Laser":"Optischer Laser S","Advanced Suppression":"Hilfsprogramm S","(?<! )Archive All":"Alles archivieren","(?<! )Archive Peripheral":"Archiv-Peripherie","Beyond Defense":"Schildkombo S","Beyond Strength":"Schildkombo G","Cascading Latent Defect":"Latenter Defekt: Zersetzung","Colossal Blow":"Kolossaler Hieb","Cosmo Memory":"Kosmospeicher","Critical Error":"Schwerer Ausnahmefehler","Critical Overflow Bug":"Kritischer Bug: Überlauf","Critical Synchronization Bug":"Kritischer Bug: Synchronisierung","Critical Underflow Bug":"Kritischer Bug: Unterlauf","Delta Attack":"Delta-Attacke","Diffuse Wave Cannon":"Streuende Wellenkanone",Discharger:"Entlader","Efficient Bladework":"Effiziente Klingenführung","Electric Slide":"Elektrosturz",Firewall:"Sicherungssystem",Floodlight:"Flutlicht","Fundamental Synergy":"Synergieprogramm C","Hello, World":"Hallo, Welt!","Hyper Pulse":"Hyper-Impuls","Index and Archive Peripheral":"Archiv-Peripherie X","Ion Efflux":"Ionenstrom","Laser Shower":"Laserschauer","Operational Synergy":"Synergieprogramm W","(?<! )Optical Laser":"Optischer Laser F","Optimized Blade Dance":"Omega-Schwertertanz","Optimized Blizzard III":"Omega-Eisga","Optimized Fire III":"Omega-Feuga","Optimized Meteor":"Omega-Meteor","Optimized Sagittarius Arrow":"Omega-Choral der Pfeile","Oversampled Wave Cannon":"Fokussierte Wellenkanone",Patch:"Regression","Pile Pitch":"Neigungsstoß","Program Omega":"Programm Omega",Resonance:"Resonanz","Savage Wave Cannon":"Grausame Wellenkanone","Solar Ray":"Sonnenstrahl",Spotlight:"Scheinwerfer","Subject Simulation F":"Transformation W","Subject Simulation M":"Transformation M","Superliminal Motion":"Klingenkombo F","Superliminal Steel":"Klingenkombo B","(?<! )Suppression":"Hilfsprogramm F","Synthetic Blades":"Synthetische Klinge","Synthetic Shield":"Synthetischer Schild","Target Analysis":"Wellenkanone","(?<! )Wave Cannon":"Wellenkanone"}},{locale:"fr",replaceSync:{"Left Arm Unit":"unité bras gauche","Omega(?!-)":"Oméga","Omega-F":"Oméga-F","Omega-M":"Oméga-M","Optical Unit":"unité optique","Rear Power Unit":"unité arrière","Right Arm Unit":"unité bras droit"},replaceText:{"\\?":" ?","Advanced Optical Laser":"Laser optique S","Advanced Suppression":"Programme d'assistance S","(?<! )Archive All":"Archivage intégral","(?<! )Archive Peripheral":"Périphérique d'archivage","Beyond Defense":"Combo bouclier S","Beyond Strength":"Combo bouclier G","Cascading Latent Defect":"Bogue latent : dégradation","Colossal Blow":"Coup colossal","Cosmo Memory":"Cosmomémoire","Critical Error":"Erreur critique","Critical Overflow Bug":"Bogue critique : boucle","Critical Synchronization Bug":"Bogue critique : partage","Critical Underflow Bug":"Bogue critique : dégradation","Delta Attack":"Attaque Delta","Diffuse Wave Cannon":"Canon plasma diffuseur",Discharger:"Déchargeur","Efficient Bladework":"Lame active","Electric Slide":"Glissement Oméga",Firewall:"Programme protecteur",Floodlight:"Projecteur","Fundamental Synergy":"Programme synergique C","Hello, World":"Bonjour, le monde","Hyper Pulse":"Hyperpulsion","Index and Archive Peripheral":"Périphérique d'archivage X","Ion Efflux":"Fuite d'ions","Laser Shower":"Pluie de lasers","Operational Synergy":"Programme synergique W","(?<! )Optical Laser":"Laser optique F","Optimized Blade Dance":"Danse de la lame Oméga","Optimized Blizzard III":"Méga Glace Oméga","Optimized Fire III":"Méga Feu Oméga","Optimized Meteor":"Météore Oméga","Optimized Sagittarius Arrow":"Flèche du sagittaire Oméga","Oversampled Wave Cannon":"Canon plasma chercheur",Patch:"Bogue intentionnel","Pile Pitch":"Lancement de pieu","Program Omega":"Programme Oméga",Resonance:"Résonance","Savage Wave Cannon":"Canon plasma absolu","Solar Ray":"Rayon solaire",Spotlight:"Phare","Subject Simulation F":"Transformation F","Subject Simulation M":"Simulation de sujet M","Superliminal Motion":"Combo lame F","Superliminal Steel":"Combo lame B","(?<! )Suppression":"Programme d'assistance F","Synthetic Blades(?!/)":"Lame optionnelle","Synthetic Blades/Synthetic Shield":"Lame/Bouclier optionel","(?<!/)Synthetic Shield":"Bouclier optionnel","Target Analysis":"Analyse de cible","(?<! )Wave Cannon":"Canon plasma"}},{locale:"ja",replaceSync:{"Left Arm Unit":"レフトアームユニット","(?<! )Omega(?!-)":"オメガ","Omega-F":"オメガF","Omega-M":"オメガM","Optical Unit":"オプチカルユニット","Rear Power Unit":"リアユニット","Right Arm Unit":"ライトアームユニット","I am the Omega":"ワタシはオメガであり"},replaceText:{"Advanced Optical Laser":"オプチカルレーザーS","Advanced Suppression":"援護プログラムS","(?<! )Archive All":"アーカイブオール","(?<! )Archive Peripheral":"アーカイブアーム","Beyond Defense":"シールドコンボS","Beyond Strength":"シールドコンボG","Cascading Latent Defect":"レイテンドバグ：デグレード","Colossal Blow":"コロッサスブロー","Cosmo Memory":"コスモメモリー","Critical Error":"クリティカルエラー","Critical Overflow Bug":"クリティカルバグ：サークル","Critical Synchronization Bug":"クリティカルバグ：シェア","Critical Underflow Bug":"クリティカルバグ：デグレード","Delta Attack":"デルタアタック","Diffuse Wave Cannon":"拡散波動砲",Discharger:"ディスチャージャー","Efficient Bladework":"ソードアクション","Electric Slide":"オメガスライド",Firewall:"ガードプログラム",Floodlight:"フラッドライト","Fundamental Synergy":"連携プログラムC","Hello, World":"ハロー・ワールド","Hyper Pulse":"ハイパーパルス","Index and Archive Peripheral":"アーカイブアームX","Ion Efflux":"イオンエフラクス","Laser Shower":"レーザーシャワー","Operational Synergy":"連携プログラムW","(?<! )Optical Laser":"オプチカルレーザーF","Optimized Blade Dance":"ブレードダンス・オメガ","Optimized Blizzard III":"ブリザガ・オメガ","Optimized Fire III":"ファイラ・オメガ","Optimized Meteor":"メテオ・オメガ","Optimized Sagittarius Arrow":"サジタリウスアロー・オメガ","Oversampled Wave Cannon":"検知式波動砲",Patch:"エンバグ","Pile Pitch":"パイルピッチ","Program Omega":"プログラム・オメガ",Resonance:"レゾナンス","Savage Wave Cannon":"零式波動砲","Solar Ray":"ソーラレイ",Spotlight:"スポットライト","Subject Simulation F":"トランスフォームF","Subject Simulation M":"トランスフォームM","Superliminal Motion":"ブレードコンボF","Superliminal Steel":"ブレードコンボB","(?<! )Suppression":"援護プログラムF","Synthetic Blades":"ブレードオプション","Synthetic Shield":"シールドオプション","Target Analysis":"標的識別","(?<! )Wave Cannon":"波動砲"}},{locale:"cn",replaceSync:{"Left Arm Unit":"左臂组","Omega(?!-)":"欧米茄","Omega-F":"欧米茄F","Omega-M":"欧米茄M","Optical Unit":"视觉组","Rear Power Unit":"尾部组","Right Arm Unit":"右臂组"},replaceText:{"Advanced Optical Laser":"光学射线S","Advanced Suppression":"援护程序S","(?<! )Archive All":"全归档","(?<! )Archive Peripheral":"手臂归档","Beyond Defense":"盾连击S","Beyond Strength":"盾连击G","Cascading Latent Defect":"潜在错误：下溢","Colossal Blow":"巨能爆散","Cosmo Memory":"宇宙记忆","Critical Error":"严重错误","Critical Overflow Bug":"严重错误：上溢","Critical Synchronization Bug":"严重错误：同步","Critical Underflow Bug":"严重错误：下溢","Delta Attack":"三角攻击","Diffuse Wave Cannon":"扩散波动炮",Discharger:"能量放出","Efficient Bladework":"剑击","Electric Slide":"欧米茄滑跃",Firewall:"防御程序",Floodlight:"泛光灯","Fundamental Synergy":"协作程序C","Hello, World":"你好，世界","Hyper Pulse":"超能脉冲","Index and Archive Peripheral":"手臂归档X","Ion Efflux":"离子流出","Laser Shower":"激光骤雨","Operational Synergy":"协作程序W","(?<! )Optical Laser":"光学射线F","Optimized Blade Dance":"欧米茄刀光剑舞","Optimized Blizzard III":"欧米茄冰封","Optimized Fire III":"欧米茄烈炎","Optimized Meteor":"欧米茄陨石流星","Optimized Sagittarius Arrow":"欧米茄射手天箭","Oversampled Wave Cannon":"探测式波动炮",Patch:"补丁","Pile Pitch":"能量投射","Program Omega":"程序·欧米茄",Resonance:"共鸣","Savage Wave Cannon":"零式波动炮","Solar Ray":"太阳射线",Spotlight:"聚光灯","Subject Simulation F":"变形F","Subject Simulation M":"变形M","Superliminal Motion":"剑连击F","Superliminal Steel":"剑连击B","(?<! )Suppression":"援护程序F","Synthetic Blades":"合成剑","Synthetic Shield":"合成盾","Target Analysis":"目标识别","(?<! )Wave Cannon":"波动炮"}},{locale:"tc",replaceSync:{"Left Arm Unit":"左臂組","Omega(?!-)":"歐米茄","Omega-F":"歐米茄F","Omega-M":"歐米茄M","Optical Unit":"視覺組","Rear Power Unit":"尾部組","Right Arm Unit":"右臂組"},replaceText:{"Advanced Optical Laser":"光學射線S","Advanced Suppression":"援護程式S","(?<! )Archive All":"全歸檔","(?<! )Archive Peripheral":"手臂歸檔","Beyond Defense":"盾連擊S","Beyond Strength":"盾連擊G","Cascading Latent Defect":"潛在錯誤：下溢","Colossal Blow":"巨能爆散","Cosmo Memory":"宇宙記憶","Critical Error":"嚴重錯誤","Critical Overflow Bug":"嚴重錯誤：上溢","Critical Synchronization Bug":"嚴重錯誤：同步","Critical Underflow Bug":"嚴重錯誤：下溢","Delta Attack":"三角攻擊","Diffuse Wave Cannon":"擴散波動砲",Discharger:"能量放出","Efficient Bladework":"劍擊","Electric Slide":"歐米茄滑躍",Firewall:"防禦程式",Floodlight:"泛光燈","Fundamental Synergy":"協作程式C","Hello, World":"Hello, World","Hyper Pulse":"超能脈衝","Index and Archive Peripheral":"手臂歸檔X","Ion Efflux":"離子流出","Laser Shower":"雷射驟雨","Operational Synergy":"協作程式W","(?<! )Optical Laser":"光學射線F","Optimized Blade Dance":"歐米茄刀光劍舞","Optimized Blizzard III":"歐米茄大暴雪","Optimized Fire III":"歐米茄・中火焰","Optimized Meteor":"歐米茄隕石流星","Optimized Sagittarius Arrow":"歐米茄射手天箭","Oversampled Wave Cannon":"探測式波動砲",Patch:"更新","Pile Pitch":"能量投射","Program Omega":"程式·歐米茄",Resonance:"共鳴","Savage Wave Cannon":"零式波動砲","Solar Ray":"太陽射線",Spotlight:"聚光燈","Subject Simulation F":"變形F","Subject Simulation M":"變形M","Superliminal Motion":"劍連擊F","Superliminal Steel":"劍連擊B","(?<! )Suppression":"援護程式F","Synthetic Blades":"合成劍","Synthetic Shield":"合成盾","Target Analysis":"目標識別","(?<! )Wave Cannon":"波動砲"}},{locale:"ko",replaceSync:{"Left Arm Unit":"왼팔 유닛","Omega(?!-)":"오메가","Omega-F":"오메가 F","Omega-M":"오메가 M","Optical Unit":"광학 유닛","Rear Power Unit":"후면 유닛","Right Arm Unit":"오른팔 유닛"},replaceText:{"Advanced Optical Laser":"광학 레이저 S","Advanced Suppression":"지원 프로그램 S","(?<! )Archive All":"전체 기록 보존","(?<! )Archive Peripheral":"기록 보존 장치","Beyond Defense":"방패 연격 S","Beyond Strength":"방패 연격 G","Cascading Latent Defect":"잠재적 오류: 전이","Colossal Blow":"광역 폭파","Cosmo Memory":"세계의 기억","Critical Error":"치명적인 오류","Critical Overflow Bug":"치명적 오류: 광역","Critical Synchronization Bug":"치명적 오류: 분배","Critical Underflow Bug":"치명적 오류: 전이","Delta Attack":"델타 공격","Diffuse Wave Cannon":"확산 파동포",Discharger:"방출","Efficient Bladework":"검격","Electric Slide":"오메가 슬라이드",Firewall:"방어 프로그램",Floodlight:"투광 조명","Fundamental Synergy":"연계 프로그램 C","Hello, World":"헬로 월드","Hyper Pulse":"초파동 광선","Index and Archive Peripheral":"기록 보존 장치 X","Ion Efflux":"이온 유출","Laser Shower":"레이저 세례","Operational Synergy":"연계 프로그램 W","(?<! )Optical Laser":"광학 레이저 F","Optimized Blade Dance":"쾌검난무: 오메가","Optimized Blizzard III":"블리자가: 오메가","Optimized Fire III":"파이라: 오메가","Optimized Meteor":"메테오 : 오메가","Optimized Sagittarius Arrow":"궁수자리 화살: 오메가","Oversampled Wave Cannon":"감지식 파동포",Patch:"연쇄 오류","Pile Pitch":"에너지 투사","Program Omega":"프로그램: 오메가",Resonance:"공명","Savage Wave Cannon":"프로그램: 오메가","Solar Ray":"태양 광선",Spotlight:"집중 조명","Subject Simulation F":"형태 변경 F","Subject Simulation M":"형태 변경 M","Superliminal Motion":"칼날 연격 F","Superliminal Steel":"칼날 연격 B","(?<! )Suppression":"지원 프로그램 F","Synthetic Blades":"칼날 장착","Synthetic Shield":"방패 장착","Target Analysis":"표적 식별","(?<! )Wave Cannon":"파동포"}}]},o12s_default=triggerSet;__add("04-sb/raid/o12s.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "Start" BattleTalk2 { instanceContentTextId: "5078" } window 1,1
2.4 "--sync--" Ability { id: "337D", source: "Omega-M" } window 2.4,0.5 # first auto
11.7 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" } window 12,5
19.7 "Suppression" Ability { id: "3345", source: "Omega-M" }
26.6 "Beyond Defense" Ability { id: "332B", source: "Omega-M" }
26.7 "Optical Laser" Ability { id: "3347", source: "Optical Unit" }
26.9 "Beyond Defense" Ability { id: "332C", source: "Omega-M" }
30.1 "Pile Pitch" Ability { id: "332E", source: "Omega-M" }
49.1 "Subject Simulation F" Ability { id: "32F1", source: "Omega-M" }
61.2 "Discharger" Ability { id: "3327", source: "Omega-M" } # drift -0.044
73.2 "Synthetic Blades" Ability { id: "3301", source: "Omega-M" }
81.2 "Advanced Suppression" Ability { id: "3349", source: "Omega-M" }
87.2 "Superliminal Motion" Ability { id: "3334", source: "Omega-M" }
88.2 "Advanced Optical Laser" Ability { id: "334A", source: "Optical Unit" }
90.3 "Optimized Fire III" Ability { id: "3335", source: "Omega-M" } # drift 0.047
102.6 "Subject Simulation M" Ability { id: "32F4", source: "Omega-M" } window 200,10
108.9 "--untargetable--"
114.1 "Electric Slide" Ability { id: "3354", source: "Omega" }
122.7 "Discharger" Ability { id: "3327", source: "Omega" }
122.7 "Efficient Bladework" Ability { id: "3329", source: "Omega-M" }
125.7 "--targetable--"
132.0 "Firewall" Ability { id: "3339", source: "Omega" } window 132,0
141.2 "Resonance" Ability { id: "333B", source: "Omega" }
155.6 "Fundamental Synergy" Ability { id: "333D", source: "Omega" }
160.7 "Advanced Suppression" Ability { id: "3349", source: "Omega" }
163.9 "--untargetable--"
164.2 "Electric Slide 1"
166.0 "Electric Slide 2"
167.7 "Electric Slide 3"
167.8 "Advanced Optical Laser" Ability { id: "334A", source: "Optical Unit" }
169.4 "Electric Slide 4"
170.7 "--targetable--"
180.1 "Laser Shower" Ability { id: "3353", source: "Omega" }
189.3 "Solar Ray" Ability { id: "3351", source: "Omega" }
200.5 "Synthetic Blades/Synthetic Shield" Ability { id: "32FD", source: "Omega-M" } jump 1200.5  # shield -> blades path
200.5 "--sync--" Ability { id: "3301", source: "Omega" } jump 2200.5 # blades -> shield path
212.2 "Operational Synergy"
218.2 "Beyond Defense?"
218.2 "Superliminal Steel?"
219.8 "Optimized Blizzard III"
221.5 "Pile Pitch"
228.8 "Optimized Fire III"
1200.5 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" }
1212.2 "Operational Synergy" Ability { id: "3341", source: "Omega" }
1219.2 "Beyond Defense" Ability { id: "332B", source: "Omega-M" }
1219.4 "Optimized Blizzard III" Ability { id: "3333", source: "Omega" }
1222.7 "Pile Pitch" Ability { id: "332E", source: "Omega-M" }
1227.4 "Optimized Fire III" Ability { id: "3337", source: "Omega-F" }
1230.7 "Beyond Strength" Ability { id: "3328", source: "Omega-M" }
1233.7 "Efficient Bladework" Ability { id: "3329", source: "Omega-M" }
1234.4 "Laser Shower" Ability { id: "3353", source: "Omega" }
1241.4 "Laser Shower" Ability { id: "3353", source: "Omega" }
1250.9 "Firewall" Ability { id: "3339", source: "Omega" }
1260.1 "Resonance" Ability { id: "333B", source: "Omega" }
1274.5 "Fundamental Synergy" Ability { id: "333D", source: "Omega" }
1279.6 "Advanced Suppression" Ability { id: "3349", source: "Omega" }
1282.3 "--untargetable--"
1282.6 "Electric Slide 1" #Ability { id: "333F", source: "Omega" }
1284.3 "Electric Slide 2" #Ability { id: "333F", source: "Omega" }
1286.0 "Electric Slide 3" #Ability { id: "333F", source: "Omega" }
1286.5 "Advanced Optical Laser" Ability { id: "334A", source: "Optical Unit" }
1287.7 "Electric Slide 4" #Ability { id: "333F", source: "Omega" }
1289.0 "--targetable--"
1298.4 "Laser Shower" Ability { id: "3353", source: "Omega" }
1307.4 "Solar Ray" Ability { id: "3351", source: "Omega" }
1318.4 "Synthetic Blades" Ability { id: "3301", source: "Omega" }
1329.4 "Operational Synergy" Ability { id: "3341", source: "Omega" }
1334.4 "Superliminal Steel" Ability { id: "3331", source: "Omega-F" }
1337.6 "Optimized Blizzard III" Ability { id: "3332", source: "Omega" }
1337.7 "Pile Pitch" Ability { id: "332E", source: "Omega-M" }
1343.8 "Superliminal Motion" Ability { id: "3334", source: "Omega" }
1347.0 "Optimized Fire III" Ability { id: "3337", source: "Omega-F" }
1348.2 "Efficient Bladework" Ability { id: "332A", source: "Omega-M" }
1356.4 "Laser Shower" Ability { id: "3352", source: "Omega-M" }
1363.4 "Laser Shower" Ability { id: "3353", source: "Omega" }
1378.0 "Suppression" Ability { id: "3346", source: "Omega" } jump 2578
1385.1 "Optical Laser" # Cosmetic
1385.4 "Optimized Meteor"
1385.6 "Optimized Sagittarius Arrow"
1396.4 "Cosmo Memory"
1404.4 "Laser Shower"
2200.5 "Synthetic Blades" Ability { id: "3301", source: "Omega" }
2212.2 "Operational Synergy" Ability { id: "3341", source: "Omega" }
2217.2 "Superliminal Steel" Ability { id: "332F", source: "Omega" }
2220.3 "Optimized Blizzard III" Ability { id: "3332", source: "Omega" }
2220.3 "Pile Pitch" Ability { id: "332E", source: "Omega-M" }
2226.2 "Superliminal Motion" Ability { id: "3334", source: "Omega" }
2229.2 "Optimized Fire III" Ability { id: "3335", source: "Omega" }
2230.4 "Efficient Bladework" Ability { id: "332A", source: "Omega-M" }
2238.2 "Laser Shower" Ability { id: "3353", source: "Omega" }
2250.4 "Firewall" Ability { id: "3339", source: "Omega" }
2259.4 "Resonance" Ability { id: "333B", source: "Omega" }
2273.4 "Fundamental Synergy" Ability { id: "333D", source: "Omega" }
2278.4 "Advanced Suppression" Ability { id: "3349", source: "Omega" }
2281.6 "--untargetable--"
2282.0 "Electric Slide 1" #Ability { id: "333F", source: "Omega" }
2283.9 "Electric Slide 2" #Ability { id: "333F", source: "Omega" }
2285.5 "Advanced Optical Laser" Ability { id: "334A", source: "Optical Unit" }
2285.8 "Electric Slide 3" #Ability { id: "333F", source: "Omega" }
2287.7 "Electric Slide 4" #Ability { id: "333F", source: "Omega" }
2288.8 "--targetable--"
2298.2 "Laser Shower" Ability { id: "3353", source: "Omega" }
2306.2 "Solar Ray" Ability { id: "3351", source: "Omega" }
2317.2 "Synthetic Shield" Ability { id: "32FD", source: "Omega-M" }
2328.2 "Operational Synergy" Ability { id: "3341", source: "Omega" }
2335.1 "Beyond Defense" Ability { id: "332B", source: "Omega-M" }
2335.4 "Optimized Blizzard III" Ability { id: "3333", source: "Omega" }
2338.6 "Pile Pitch" Ability { id: "332E", source: "Omega-M" }
2343.4 "Optimized Fire III" Ability { id: "3336", source: "Omega" }
2346.6 "Beyond Strength" Ability { id: "3328", source: "Omega-M" }
2349.6 "Efficient Bladework" Ability { id: "3329", source: "Omega-M" }
2350.4 "Laser Shower" Ability { id: "3353", source: "Omega" }
2357.4 "Laser Shower" Ability { id: "3353", source: "Omega" }
2375.7 "Suppression" Ability { id: "3346", source: "Omega" } jump 2578
2382.7 "Optical Laser" # Cosmetic
2382.7 "Optimized Meteor"
2382.8 "Optimized Sagittarius Arrow"
2393.3 "Cosmo Memory"
2401.3 "Laser Shower"
2578.0 "Suppression" Ability { id: "3346", source: "Omega" }
2585.1 "Optical Laser" Ability { id: "3347", source: "Optical Unit" }
2585.4 "Optimized Meteor" Ability { id: "334F", source: "Omega-F" }
2585.6 "Optimized Sagittarius Arrow" Ability { id: "334D", source: "Omega-M" }
2596.4 "Cosmo Memory" Ability { id: "3343", source: "Omega" }
2604.4 "Laser Shower" Ability { id: "3353", source: "Omega" }
2612.4 "Optimized Blade Dance" Ability { id: "334C", source: "Omega" }
2630.4 "Advanced Suppression" Ability { id: "3349", source: "Omega" }
2637.4 "Advanced Optical Laser" Ability { id: "334A", source: "Optical Unit" }
2637.4 "Optimized Meteor" Ability { id: "334F", source: "Omega-F" }
2637.4 "Optimized Sagittarius Arrow" Ability { id: "334D", source: "Omega-M" }
2647.9 "Cosmo Memory" Ability { id: "3343", source: "Omega" }
2655.9 "Laser Shower" Ability { id: "3353", source: "Omega" }
2663.9 "Optimized Blade Dance" Ability { id: "334C", source: "Omega" }
2679.4 "Cosmo Memory" Ability { id: "33EC", source: "Omega" }
3000.0 "Start"
3002.5 "--sync--" Ability { id: "3380", source: "Omega" } window 3003,0
3016.0 "Target Analysis" Ability { id: "336C", source: "Omega" }
3019.0 "Savage Wave Cannon" Ability { id: "336D", source: "Omega" }
3027.5 "Patch" Ability { id: "3376", source: "Omega" }
3034.5 "Diffuse Wave Cannon" Ability { id: "336[78]", source: "Omega" } # drift 0.046001
3042.5 "Oversampled Wave Cannon" Ability { id: "336[45]", source: "Omega" }
3054.5 "Ion Efflux" Ability { id: "3357", source: "Omega" }
3062.6 "--sync--" Ability { id: "3381", source: "Omega" }
3069.9 "Hello, World" Ability { id: "336E", source: "Omega" }
3078.0 "Critical Synchronization Bug" #Ability { id: "336F", source: "Omega" }
3078.0 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3082.9 "Critical Synchronization Bug" #Ability { id: "336F", source: "Omega" }
3086.1 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3086.1 "Critical Synchronization Bug" #Ability { id: "336F", source: "Omega" }
3094.2 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3097.0 "Critical Error" Ability { id: "337E", source: "Omega" }
3105.1 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3105.1 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3113.1 "Ion Efflux" Ability { id: "3357", source: "Omega" }
3119.3 "--sync--" Ability { id: "3381", source: "Omega" }
3124.4 "Archive Peripheral" Ability { id: "3358", source: "Omega" } # drift -0.042999
3140.5 "Hyper Pulse" Ability { id: "335A", source: "Right Arm Unit" }
3145.6 "Target Analysis" Ability { id: "336C", source: "Omega" }
3149.0 "Savage Wave Cannon" Ability { id: "336D", source: "Omega" }
3152.0 "--sync--" Ability { id: "3359", source: "Omega" } # drift 0.05
3161.2 "Diffuse Wave Cannon" Ability { id: "336[78]", source: "Omega" }
3169.4 "Oversampled Wave Cannon" Ability { id: "336[45]", source: "Omega" }
3183.6 "Index and Archive Peripheral" Ability { id: "339A", source: "Omega" }
3188.8 "--sync--" Ability { id: "3381", source: "Omega" }
3197.8 "Hyper Pulse" Ability { id: "335C", source: "Right Arm Unit" } duration 6.5
3198.0 "Wave Cannon" Ability { id: "336A", source: "Omega" }
3206.2 "Target Analysis" Ability { id: "336C", source: "Omega" }
3209.2 "Savage Wave Cannon" Ability { id: "336D", source: "Omega" } # drift 0.047
3212.2 "--sync--" Ability { id: "3359", source: "Omega" }
3234.2 "Patch" Ability { id: "3376", source: "Omega" }
3241.2 "Diffuse Wave Cannon" Ability { id: "336[78]", source: "Omega" }
3249.4 "Oversampled Wave Cannon" Ability { id: "336[45]", source: "Omega" }
3261.5 "Ion Efflux" Ability { id: "3357", source: "Omega" } # drift -0.049001
3269.8 "Archive All" Ability { id: "335D", source: "Omega" }
3283.0 "Electric Slide" Ability { id: "3363", source: "Omega" } # drift 0.05
3289.1 "Delta Attack" Ability { id: "3378", source: "Omega" }
3292.2 "Floodlight" Ability { id: "337A", source: "Omega" }
3294.1 "Optimized Fire III" Ability { id: "3379", source: "Omega" } # drift 0.042001
3294.1 "Spotlight" Ability { id: "337B", source: "Omega" }
3297.0 "Colossal Blow" Ability { id: "3360", source: "Left Arm Unit" }
3299.3 "--sync--" Ability { id: "335E", source: "Omega" }
3307.5 "Diffuse Wave Cannon" Ability { id: "336[78]", source: "Omega" }
3320.8 "--sync--" Ability { id: "3381", source: "Omega" }
3328.0 "Hello, World" Ability { id: "336E", source: "Omega" }
3336.1 "Critical Synchronization Bug" #Ability { id: "336F", source: "Omega" }
3336.1 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3341.1 "Critical Synchronization Bug" #Ability { id: "336F", source: "Omega" }
3343.2 "Critical Underflow Bug" #Ability { id: "3371", source: "Omega" }
3344.2 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3344.2 "Critical Synchronization Bug" #Ability { id: "336F", source: "Omega" }
3344.2 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3345.8 "Critical Underflow Bug" #Ability { id: "3371", source: "Omega" }
3349.2 "Critical Underflow Bug" #Ability { id: "3371", source: "Omega" }
3352.2 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" }
3353.3 "Critical Underflow Bug" #Ability { id: "3371", source: "Omega" }
3355.3 "Critical Error" Ability { id: "337E", source: "Omega" }
3358.3 "Cascading Latent Defect" Ability { id: "3373", source: "Omega" }
3360.9 "Critical Underflow Bug" #Ability { id: "3371", source: "Omega" } # drift 0.042999
3362.6 "Critical Underflow Bug" #Ability { id: "3371", source: "Omega" }
3362.8 "Critical Underflow Bug" #Ability { id: "3371", source: "Omega" }
3363.4 "Critical Overflow Bug" #Ability { id: "34E7", source: "Omega" } # drift -0.041
3371.5 "Ion Efflux" Ability { id: "3357", source: "Omega" }
3377.7 "--sync--" Ability { id: "3381", source: "Omega" } # drift 0.042001
3382.7 "Archive Peripheral" Ability { id: "3358", source: "Omega" }
3399.0 "Hyper Pulse" Ability { id: "335A", source: "Right Arm Unit" } duration 6.5
3403.9 "Target Analysis" Ability { id: "336C", source: "Omega" }
3407.4 "Savage Wave Cannon" Ability { id: "336D", source: "Omega" } # drift 0.043999
3410.5 "--sync--" Ability { id: "3359", source: "Omega" }
3419.6 "Diffuse Wave Cannon" Ability { id: "336[78]", source: "Omega" }
3427.8 "Oversampled Wave Cannon" Ability { id: "336[45]", source: "Omega" }
3442.0 "Index and Archive Peripheral" Ability { id: "339A", source: "Omega" }
3447.2 "--sync--" Ability { id: "3381", source: "Omega" }
3456.3 "Hyper Pulse" Ability { id: "335C", source: "Right Arm Unit" } duration 6.5
3456.4 "Wave Cannon" Ability { id: "336A", source: "Omega" }
3464.5 "Target Analysis" Ability { id: "336C", source: "Omega" }
3467.8 "Savage Wave Cannon" Ability { id: "336D", source: "Omega" }
3470.9 "--sync--" Ability { id: "3359", source: "Omega" } # drift -0.047
3493.1 "Patch" Ability { id: "3376", source: "Omega" }
3500.2 "Diffuse Wave Cannon" Ability { id: "336[78]", source: "Omega" }
3508.4 "Oversampled Wave Cannon" Ability { id: "336[45]", source: "Omega" }
3520.7 "Ion Efflux" Ability { id: "3357", source: "Omega" }
3529.0 "Archive All" Ability { id: "335D", source: "Omega" } # drift -0.045999
3542.1 "Electric Slide" Ability { id: "3363", source: "Omega" }
3548.2 "Delta Attack" Ability { id: "3378", source: "Omega" }
3551.3 "Floodlight" Ability { id: "337A", source: "Omega" }
3553.3 "Optimized Fire III" Ability { id: "3379", source: "Omega" } # drift 0.043999
3553.3 "Spotlight" Ability { id: "337B", source: "Omega" }
3556.1 "Colossal Blow" Ability { id: "3360", source: "Left Arm Unit" }
3558.3 "--sync--" Ability { id: "335E", source: "Omega" }
3566.5 "Diffuse Wave Cannon" Ability { id: "336[78]", source: "Omega" } # drift -0.042
3579.8 "--sync--" Ability { id: "3381", source: "Omega" }
3585.2 "Program Omega" Ability { id: "360A", source: "Omega" }
3587.3 "Ion Efflux" Ability { id: "3355", source: "Omega" }
3596.4 "Ion Efflux" Ability { id: "35E1", source: "Omega" }
3599.6 "Ion Efflux" Ability { id: "3355", source: "Omega" }
3608.7 "Ion Efflux" Ability { id: "35E1", source: "Omega" }
3611.8 "Ion Efflux" Ability { id: "3355", source: "Omega" }
3620.9 "Ion Efflux" Ability { id: "35E1", source: "Omega" }
3624.1 "Ion Efflux" Ability { id: "3355", source: "Omega" }
3633.3 "Ion Efflux" Ability { id: "35E1", source: "Omega" }
3646.4 "Enrage" Ability { id: "337C", source: "Omega" }`);__add("04-sb/raid/o12s.ts",o12s_default);})();
