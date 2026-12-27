(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var triggerSet={id:"DunScaith",zoneId:zone_id_default.DunScaith,timelineFile:"dun_scaith.txt",timelineTriggers:[{id:"Dun Scaith Spike Of Darkness",regex:/Spike Of Darkness/,beforeSeconds:4,response:Responses.tankBuster()}],triggers:[{id:"Dun Scaith Generic Stack-up",type:"HeadMarker",netRegex:{id:"003E"},response:Responses.stackMarkerOn()},{id:"Dun Scaith Void Death Circle",type:"StartsUsing",netRegex:{id:["1C7F","1C90"],source:"Deathgaze Hollow",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Out of death circle",de:"Raus aus den Todeskreisen",fr:"Sortez du cercle de mort",ja:"ヴォイド・デス、外へ",cn:"远离即死圈（还有一次吸引）",ko:"데스 장판 빠져나오기",tc:"遠離即死圈（還有一次吸引）"}}},{id:"Dun Scaith Doom",type:"StartsUsing",netRegex:{id:["1C84","1C85"],source:"Deathgaze Hollow",capture:!1},condition:data=>data.CanCleanse(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Cleanse Doom soon!",de:"Verhängnis bald reinigen!",fr:"Dissipez le Glas bientôt !",ja:"死の宣告、エスナ！",cn:"尽快驱散死亡宣告！",ko:"죽음의 선고 해제",tc:"盡快驅散死亡宣告！"}}},{id:"Dun Scaith Blizzard Pillars",type:"StartsUsing",netRegex:{id:"1C8B",source:"Deathgaze Hollow",capture:!1},suppressSeconds:5,response:Responses.knockback()},{id:"Dun Scaith Void Sprite",type:"AddedCombatant",netRegex:{npcNameId:"5508",capture:!1},suppressSeconds:10,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill sprites",de:"Exergone töten",fr:"Tuez les élémentaires",ja:"スプライトを倒す",cn:"击杀虚无元精",ko:"정령 잡기",tc:"擊殺虛無元精"}}},{id:"Dun Scaith Aero 2",type:"HeadMarker",netRegex:{id:"0046"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop Tornado outside",de:"Wirbel draußen ablegen",fr:"Déposez les tornades à l'extérieur",ja:"エアロガ、外に置く",cn:"场地边缘放风圈",ko:"회오리 외곽으로 유도",tc:"場地邊緣放風圈"}}},{id:"Dun Scaith Aero 3",type:"StartsUsing",netRegex:{id:["1C7B","1C8D"],source:"Deathgaze Hollow",capture:!1},suppressSeconds:5,response:Responses.knockback()},{id:"Dun Scaith Void Death Squares",type:"StartsUsing",netRegex:{id:["1C82","1C83"],source:"Deathgaze Hollow",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid death squares",de:"Weiche den Todes-Feldern aus",fr:"Évitez les carrés de mort",ja:"ヴォイド・デスジャ、エリアの外に",cn:"离开即死区域",ko:"검은 장판 피하기",tc:"離開即死區域"}}},{id:"Dun Scaith Scythe Drop",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop scythe outside",de:"Sense draußen ablegen",fr:"Déposez la faux à l'extérieur",ja:"ブラックウインド、外に置く",cn:"场地边缘放镰刀",ko:"낫 외곽으로 유도",tc:"場地邊緣放鐮刀"}}},{id:"Dun Scaith Jongleur's X",type:"StartsUsing",netRegex:{id:"1C98",source:"Ferdiad Hollow"},response:Responses.tankBuster()},{id:"Dun Scaith Atomos Setup",type:"AddedCombatant",netRegex:{npcNameId:["5510","5511"]},run:(data,matches)=>{data.cursing??(data.cursing=[]),data.wailing??(data.wailing=[]);let id=matches.id.toUpperCase();matches.npcNameId==="5510"?data.wailing.push(id):data.cursing.push(id)}},{id:"Dun Scaith Atomos Compile",type:"StartsUsing",netRegex:{id:["1C9F","1CA0"]},delaySeconds:.5,run:(data,matches)=>{data.sphere??(data.sphere=[]),data.donut??(data.donut=[]);let target=data.wailing?.includes(matches.targetId)?"wailing":"cursing";matches.id==="1C9F"?data.sphere.push(target):data.donut.push(target)}},{id:"Dun Scaith Atomos Response",type:"StartsUsing",netRegex:{id:["1C9F","1CA0"],capture:!1},delaySeconds:1,suppressSeconds:5,alertText:(data,_matches,output)=>data.donut?.length===2?output.goToAnyUntethered():data.sphere?.length===2?output.avoidAllUntethered():data.donut?.length===1?data.donut?.[0]==="wailing"?output.goToUntetheredBlue():output.goToUntetheredYellow():data.sphere?.[0]==="wailing"?output.avoidUntetheredBlue():output.avoidUntetheredYellow(),outputStrings:{goToAnyUntethered:{en:"Go To Any Untethered",de:"Gehe zu einem Unverbundenen",fr:"Allez sous une Gueule non liée",ja:"線のないアトモスに近づく",cn:"靠近任意无连线小怪",ko:"아무 아트모스 근처로",tc:"靠近任意無連線小怪"},avoidAllUntethered:{en:"Avoid All Untethered",de:"Vermeide alle Unverbundenen",fr:"Évitez toutes les Gueules non liées",ja:"線のないアトモスから離れる",cn:"远离所有无连线小怪",ko:"모든 아트모스 피하기",tc:"遠離所有無連線小怪"},goToUntetheredBlue:{en:"Go to Untethered Blue",de:"Gehe zu dem nicht verbundenen blauem Atomos",fr:"Allez sous une Gueule bleue non liée",ja:"線のない青色アトモスに近づく",cn:"靠近无连线蓝色小怪",ko:"파란 아트모스로 이동",tc:"靠近無連線藍色小怪"},goToUntetheredYellow:{en:"Go to Untethered Yellow",de:"Gehe zu dem nicht verbundenen gelben Atomos",fr:"Allez sous une Gueule jaune non liée",ja:"線のない黄色アトモスに近づく",cn:"靠近无连线黄色小怪",ko:"노란 아트모스로 이동",tc:"靠近無連線黃色小怪"},avoidUntetheredBlue:{en:"Avoid Untethered Blue",de:"Weiche dem nicht verbundenen blauem Atomos aus",fr:"Évitez une Gueule bleue non liée",ja:"線のない青色アトモスから離れる",cn:"远离无连线蓝色小怪",ko:"파란 아트모스 피하기",tc:"遠離無連線藍色小怪"},avoidUntetheredYellow:{en:"Avoid Untethered Yellow",de:"Weiche dem nicht verbundenen gelben Atomos aus",fr:"Évitez une Gueule jaune non liée",ja:"線のない黄色アトモスから離れる",cn:"远离无连线黄色小怪",ko:"노란 아트모스 피하기",tc:"遠離無連線黃色小怪"}}},{id:"Dun Scaith Atomos Cleanup",type:"Ability",netRegex:{id:["1CA1","1CA2"],capture:!1},run:data=>{delete data.cursing,delete data.wailing,delete data.sphere,delete data.donut}},{id:"Dun Scaith Blackfire",type:"StartsUsing",netRegex:{id:"1CAA",source:"Ferdiad Hollow",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid puddles",de:"Flächen ausweichen",fr:"Évitez les zones au sol",ja:"円範囲攻撃、避ける",cn:"躲避扩大AOE",ko:"장판 피하기",tc:"躲避擴大AOE"}}},{id:"Dun Scaith Debilitator Fire",type:"GainsEffect",netRegex:{effectId:"471",capture:!1},suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Change puddles to water",de:"Ändere Flächen zu Wasser",fr:"Changez les zones au sol en eau",ja:"青い水に入れ替える",cn:"将地上的圈踩成蓝色",ko:"파란 장판으로 바꾸기",tc:"將地上的圈踩成藍色"}}},{id:"Dun Scaith Debilitator Water",type:"GainsEffect",netRegex:{effectId:"485",capture:!1},suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Change puddles to fire",de:"Ändere Flächen zu Feuer",fr:"Changez les zones au sol en feu",ja:"赤い火に入れ替える",cn:"将地上的圈踩成红色",ko:"빨간 장판으로 바꾸기",tc:"將地上的圈踩成紅色"}}},{id:"Dun Scaith Proto-Ultima Raid Damage",type:"StartsUsing",netRegex:{id:["1E52","1D9D"],source:"Proto Ultima",capture:!1},response:Responses.aoe()},{id:"Dun Scaith Prey Markers",type:"GainsEffect",netRegex:{effectId:"232"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Prey--Avoid party and keep moving",de:"Markiert - Weg von der Gruppe und bleib in Bewegung",fr:"Marquage - Évitez les autres et bougez",ja:"マーキング - 外に移動し続ける",cn:"离开人群并保持移动",ko:"파티에서 떨어지고 계속 움직이기",tc:"離開人群並保持移動"}}},{id:"Dun Scaith Bit Circles",type:"AddedCombatant",netRegex:{npcNameId:"3782",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Bit AoEs",de:"Weiche den Bit AoEs aus",fr:"Évitez les AoE des forets",ja:"AoEを避ける",cn:"躲避浮游炮AOE",ko:"비트 장판 피하기",tc:"躲避浮游炮AOE"}}},{id:"Dun Scaith Aether Collectors",type:"AddedCombatant",netRegex:{npcNameId:"3781",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill collectors",de:"Ätherakkumulator besiegen",fr:"Détruisez les accumulateurs",ja:"エーテル集積器を倒す",cn:"击杀以太收集器",ko:"에테르 집적기 파괴",tc:"擊殺乙太收集器"}}},{id:"Dun Scaith Shadespin",type:"StartsUsing",netRegex:{id:"1D1[EF]",source:"Scathach",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid arm slaps",de:"Weiche den Armschlägen aus",fr:"Évitez les claques de bras",ja:"影の手を避ける",cn:"避开影之手方向",ko:"날개 피하기",tc:"避開影之手方向"}}},{id:"Dun Scaith Thirty Thorns",type:"Ability",netRegex:{id:["1D1B","1D2B"],source:"Scathach",capture:!1},suppressSeconds:5,response:Responses.outOfMelee()},{id:"Dun Scaith Thirty Arrows",type:"StartsUsing",netRegex:{id:"1D2F",source:"Scathach",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid line AoEs",de:"Weiche den Linien AoEs aus",fr:"Évitez les AoEs en ligne",ja:"直線AoEを避ける",cn:"躲避星状AOE",ko:"직선 장판 피하기",tc:"躲避星狀AOE"}}},{id:"Dun Scaith Thirty Souls",type:"StartsUsing",netRegex:{id:"1D32",source:"Scathach",capture:!1},response:Responses.aoe()},{id:"Dun Scaith Shadow Links",type:"SystemLogMessage",netRegex:{id:"ABB",capture:!1},suppressSeconds:5,response:Responses.stopMoving()},{id:"Dun Scaith Shadow Limb Spawn",type:"AddedCombatant",netRegex:{npcNameId:"5516",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill the hands",de:"Besiege die Hand",fr:"Tuez les mains",ja:"影の手を倒す",cn:"击杀影之手",ko:"손 처치하기",tc:"擊殺影之手"}}},{id:"Dun Scaith Connla Spawn",type:"StartsUsing",netRegex:{id:"1CD1",source:"Connla",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid AoE, Kill Connla",de:"Weiche AoE aus, besiege Connla",fr:"Évitez les AoE, tuez Connla",ja:"AoEを避け、コンラを倒す",cn:"远离衰减AOE，拉开并击杀康拉",ko:"장판 피하고 콘라 처치",tc:"遠離衰減AOE，拉開並擊殺康拉"}}},{id:"Dun Scaith Nox Orbs",type:"HeadMarker",netRegex:{id:"005C"},condition:conditions_default.targetIsYou(),suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Take orb outside",de:"Orb nach außen bringen",fr:"Prenez l'orbe à l'extérieur",ja:"黒い球体を外に引く",cn:"把球带出人群，移动到球不再出现为止",ko:"구슬 외곽으로 유도",tc:"把球帶出人群，移動到球不再出現為止"}}},{id:"Dun Scaith Shadethrust",type:"StartsUsing",netRegex:{id:["1D23","1C1A"],source:["Scathach","Diabolos Hollow"],capture:!1},response:Responses.awayFromFront()},{id:"Dun Scaith Ultimate Terror",type:"StartsUsing",netRegex:{id:"1C12",source:"Diabolos",capture:!1},response:Responses.getIn()},{id:"Dun Scaith Nightmare",type:"StartsUsing",netRegex:{id:["1C0E","1C20"],capture:!1},response:Responses.lookAway()},{id:"Dun Scaith Noctoshield",type:"GainsEffect",netRegex:{target:"Diabolos",effectId:"1AA",capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Boss hitting hard--Shield/Mitigate",de:"Harter Hit vom Boss - Schild/Milderung",fr:"Le boss frappe fort - Bouclier/Mitigation",ja:"大ダメージ物理タンクバスター - ダメージ軽減/バリア",cn:"高伤害AOE，注意减伤/治疗盾",ko:"탱커버스터 - 뎀감/보호막",tc:"高傷害AOE，注意減傷/治療盾"}}},{id:"Dun Scaith Ruinous Omen",type:"StartsUsing",netRegex:{id:["1C10","1C11"],source:"Diabolos",capture:!1},suppressSeconds:5,response:Responses.aoe()},{id:"Dun Scaith Deathgates",type:"AddedCombatant",netRegex:{npcNameId:"5523",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill the deathgates",de:"Besiege die Tore des Todes",fr:"Détruisez les portes de mort",ja:"召喚の扉を倒す",cn:"击杀召唤之门",ko:"소환의 문 파괴",tc:"擊殺召喚之門"}}},{id:"Dun Scaith Camisado",type:"StartsUsing",netRegex:{id:"1C19",source:"Diabolos Hollow"},response:Responses.tankBuster()},{id:"Dun Scaith Hollow Night",type:"HeadMarker",netRegex:{id:"005B"},alertText:(data,matches,output)=>matches.target===data.me?output.gazeStackOnYou():output.stackOnAndLookAway({player:data.party.member(matches.target)}),outputStrings:{gazeStackOnYou:{en:"Gaze stack on YOU",de:"Blick-Sammeln auf DIR",fr:"Package sur VOUS",ja:"自分に頭割り",cn:"分摊点名",ko:"시선 쉐어 대상자",tc:"分攤點名"},stackOnAndLookAway:{en:"Stack on ${player} and look away",de:"Sammeln bei ${player} und wewg schauen",fr:"Packez-vous sur ${player} et regardez ailleurs",ja:"${player}に頭割り、見ない",cn:"靠近并背对${player}分摊",ko:"${player} 쉐어, 바라보지않기",tc:"靠近並背對 ${player} 分攤"}}},{id:"Dun Scaith Hollow Omen",type:"StartsUsing",netRegex:{id:["1C22","1C23"],source:"Diabolos Hollow",capture:!1},suppressSeconds:5,response:Responses.bigAoe()},{id:"Dun Scaith Blindside",type:"HeadMarker",netRegex:{id:"005D"},response:Responses.stackMarkerOn()},{id:"Dun Scaith Earth Shaker",type:"HeadMarker",netRegex:{id:"0028"},condition:conditions_default.targetIsYou(),response:Responses.earthshaker()}],timelineReplace:[{locale:"de",replaceSync:{"Aether(?!i)":"Äthersphäre","Aether Collector":"Ätherakkumulator","Aetherial Chakram":"ätherisch(?:e|er|es|en) Chakram",Connla:"Connla","Cursing Atomos":"Fluch-Atomos",Deathgate:"Tor des Todes","Deathgaze Hollow":"Nihil-Thanatos","Diabolos Hollow":"Nihil-Diabolos","Diabolos(?! )":"Diabolos","Ferdiad Hollow":"Nihil-Ferdiad",Lifegate:"Tor des Lebens","Proto Bit":"Proto-Drohne","Proto Ultima":"Proto-Ultima",Scathach:"Scathach","Shadow Limb":"Schattenhand","Shadowcourt Jester":"Schattenhof-Narr","The Queen's Graces":"Anmut der Königin","The Queen's Pride":"Stolz der Königin","The Rostrum":"Podium","The main deck":"Hauptdeck","Void Sprite":"Nichts-Exergon","Wailing Atomos":"Heul-Atomos"},replaceText:{"--deathgate spawn--":"--Tor des Todes erscheint--","--lifegate spawn--":"--Tor des Lebens erscheint--","--shadows gather--":"--Schatten sammeln sich--","--towers appear--":"--Türme erscheinen--","Aether Bend":"Ätherbeugung","Aetherial Pool":"Ätherstau","Aetherochemical Flare":"Ätherochemisches Flare","Aetherochemical Laser":"Ätherochemischer Laser","Black Wind":"Schwarzer Wind",Blackbolt:"Schwarzer Schuss",Blackfire:"Schwarzfeuer","Blinding Shadow":"Blendender Schatten",Blindside:"Schwache Seite","Bolt Of Darkness":"Dunkles Geschoss","(?<! )Camisado":"Camisado","Citadel Buster":"Zitadellensprenger",Debilitator:"Schwachmacher","Diffractive Laser":"Diffraktiver Laser",Doomsay:"Todesfluch","Double Edge":"Doppelschliff","Dream Shroud":"Traumgewand","Earth Shaker":"Erdstoß",Eikonizer:"Ikonisator",Explosion:"Explosion",Flameflow:"Flammenstrom","Flare Star":"Flare-Stern","Hollow Camisado":"Hohles Camisado","Hollow Night(?!mare)":"Hohlnacht","Hollow Nightmare":"Hohler Albtraum","Hollow Omen":"Hohles Omen","Hollow Terror":"Hohler Terror",Hollowshield:"Hohlschild","Jester's Jig":"Narretei","Jester's Reap":"Narrensense","Jester's Reward":"Lohn des Possenreißers","Jongleur's X":"Jonglage","Juggling Sphere":"Jonglierball","Light Pillar":"Lichtsäule",Manos:"Manos","(?<!Hollow )Nightmare":"Albtraum","Night Terror":"Nachtterror",Noctoshield:"Nachtschild",Nox:"Nox","Particle Beam":"Partikelstrahl","Pavor Inanis":"Pavor Inanis",Pitfall:"Berstender Boden","Ruinous Omen":"Ruinöses Omen",Shadesmite:"Schattenhieb",Shadespin:"Dunkeldrehung",Shadethrust:"Schattenschub","Shadow Release":"Entschattung",Sleight:"Trick",Soar:"Auffliegen","Spike Of Darkness":"Spitze der Dunkelheit",Supernova:"Wahnstrahl","(?<!( |t))Terror":"Terror","Thirty Arrows":"Dreißig Pfeile","Thirty Cries":"Dreißig Schreie","Thirty Sickles":"Dreißig Sicheln","Thirty Souls":"Dreißig Seelen","Thirty Thorns":"Dreißig Dornen",Touchdown:"Himmelsturz","Ultimate Terror":"Ultimativer Terror","Void Aero II(?!I)":"Nichts-Windra","Void Aero III":"Nichts-Windga","Void Aero IV":"Nichts-Windka","Void Blizzard III":"Nichts-Eisga","Void Blizzard IV":"Nichts-Eiska","Void Death(?! IV)":"Nichts-Tod","Void Death IV":"Nichts-Todka",Wormhole:"Wurmloch"}},{locale:"fr",replaceSync:{"Aether(?!i)":"sphère éthérée","Aether Collector":"accumulateur d'éther","Aetherial Chakram":"chakram éthéré",Connla:"Connla","Cursing Atomos":"gueule maudissante",Deathgate:"porte de mort","Deathgaze Hollow":"mortalis nihil","Diabolos Hollow":"Diabolos nihil","Diabolos(?! )":"Diabolos","Ferdiad Hollow":"Ferdiad nihil",Lifegate:"porte de vie","Proto Bit":"proto-foret","Proto Ultima":"Proto-Ultima",Scathach:"Scáthach","Shadow Limb":"Mains d'ombre","Shadowcourt Jester":"bouffon de la Cour des ombres","The Queen's Graces":"Grâces de la Reine","The Queen's Pride":"Fierté de la Reine","The Rostrum":"Scène","The main deck":"Pont principal","Void Sprite":"élémentaire du vide","Wailing Atomos":"gueule gémissante"},replaceText:{"--deathgate spawn--":"--apparition des portes de mort--","--lifegate spawn--":"--apparition des portes de vie--","--shadows gather--":"--pouvoir des ombres--","--towers appear--":"--apparition des tours--","Aether Bend":"Diffraction éthérée","Aetherial Pool":"Attraction éthéréenne","Aetherochemical Flare":"Brasier magismologique","Aetherochemical Laser":"Laser magismologique","Black Wind":"Vent noir",Blackbolt:"Éclair noir",Blackfire:"Flamme noire","Blinding Shadow":"Ombre aveuglante",Blindside:"Mystification","Bolt Of Darkness":"Éclair des ténèbres","(?<!Hollow )Camisado(?! nihil)":"Camisado","Citadel Buster":"Casse-citadelle",Debilitator:"Débilitant","Diffractive Laser":"Rayon accélérateur",Doomsay:"Malédiction funeste","Double Edge":"Double tranchant","Dream Shroud":"Voile onirique","Earth Shaker":"Secousse",Eikonizer:"Casse-Primordial",Explosion:"Explosion",Flameflow:"Flot de flammes","Flare Star":"Astre flamboyant","Hollow Camisado":"Camisado nihil","Hollow Night(?!mare)":"Nuit nihil","Hollow Nightmare":"Cauchemar nihil","Hollow Omen":"Présage nihil","Hollow Terror":"Terreur nihil",Hollowshield:"Bouclier nihil","Jester's Jig":"Gigue du bouffon","Jester's Reap":"Bouffon du roi","Jester's Reward":"Récompense du bouffon","Jongleur's X":"Jongleur fou","Juggling Sphere":"Sphère jongleuse","Light Pillar":"Colonne lumineuse",Manos:"Concentration ombrale","Night Terror":"Terreur nocturne","(?<!Hollow )Nightmare":"Cauchemar",Noctoshield:"Nocto-bouclier",Nox:"Nox","Particle Beam":"Rayon explosif","Pavor Inanis":"Pavor inanis",Pitfall:"Embûche","Ruinous Omen":"Mauvais présage",Shadesmite:"Frappe ombrale",Shadespin:"Tourbillon ombral",Shadethrust:"Transpercement ténèbreux","Shadow Release":"Libération ombrale",Sleight:"Maestria",Soar:"Ascension","Spike Of Darkness":"Pointes des ténèbres",Supernova:"Démence spatiale","(?<! )Terror":"Terreur","Thirty Arrows":"Trente flèches","Thirty Cries":"Trente cris","Thirty Sickles":"Trente faucilles","Thirty Souls":"Trente âmes","Thirty Thorns":"Trente épines",Touchdown:"Atterrissage","Ultimate Terror":"Terreur ultime","Void Aero II(?!I)":"Extra Vent du néant","Void Aero III":"Méga Vent du néant","Void Aero IV":"Giga Vent du néant","Void Blizzard III":"Méga Glace du néant","Void Blizzard IV":"Giga Glace du néant","Void Death":"Mort du néant",Wormhole:"Vortex"}},{locale:"ja",replaceSync:{"Aether(?! |ial)":"エーテルスフィア","Aether Collector":"エーテル集積器","Aetherial Chakram":"エーテルチャクラム",Connla:"コンラ","Cursing Atomos":"怨声のアトモス",Deathgate:"召喚の扉","Deathgaze Hollow":"デスゲイズ・ホロー","Diabolos Hollow":"ディアボロス・ホロー","Diabolos(?! )":"ディアボロス","Ferdiad Hollow":"フェルディア・ホロー",Lifegate:"魔力の扉","Proto Bit":"プロトビット","Proto Ultima":"プロトアルテマ",Scathach:"スカアハ","Shadow Limb":"影の手","Shadowcourt Jester":"クィーンズ・ジェスター","The Queen's Graces":"女王の間","The Queen's Pride":"女王の観閲広場","The Rostrum":"道化の舞台","The main deck":"レディ・ラドリア号主甲板","Void Sprite":"ヴォイド・スプライト","Wailing Atomos":"虚声のアトモス"},replaceText:{"--deathgate spawn--":"--召喚の扉出現--","--lifegate spawn--":"--魔力の扉出現--","--shadows gather--":"--影の力を集めてる--","--towers appear--":"--塔出現--","Aether Bend":"エーテルベント","Aetherial Pool":"エーテリアルプール","Aetherochemical Flare":"魔科学フレア","Aetherochemical Laser":"魔科学レーザー","Black Wind":"ブラックウインド",Blackbolt:"ブラックボルト",Blackfire:"漆黒の炎","Blinding Shadow":"ブライテストシャドウ",Blindside:"ブラインドサイド","Bolt Of Darkness":"ダークネスボルト","(?<!Hollow )Camisado":"カミサドー","Citadel Buster":"シタデルバスター",Debilitator:"ウィークメーカー","Diffractive Laser":"拡散レーザー",Doomsay:"死の呪い","Double Edge":"諸刃の剣","Dream Shroud":"ドリームシュラウド","Earth Shaker":"アースシェイカー",Eikonizer:"プライマルバスター",Explosion:"爆発",Flameflow:"フレイムフロウ","Flare Star":"フレアスター","Hollow Camisado":"ホローカミサドー","Hollow Night(?!mare)":"ホローナイト","Hollow Nightmare":"ホローナイトメア","Hollow Omen":"ホローオーメン","Hollow Terror":"ホローテラー",Hollowshield:"ホローシールド","Jester's Jig":"ジェスターズジグ","Jester's Reap":"ジェスターズリープ","Jester's Reward":"ジェスターズリワード","Jongleur's X":"ダークジャグリング","Juggling Sphere":"ジャグリング・スフィア","Light Pillar":"リヒト・ゾイレ",Manos:"影の凝縮","Night Terror":"ナイトテラー","(?<!Hollow )Nightmare":"ナイトメア",Noctoshield:"ノクトシールド",Nox:"ノックス","Particle Beam":"波動爆発","Pavor Inanis":"パボルイナニス",Pitfall:"強襲","Ruinous Omen":"ルイナスオーメン",Shadesmite:"シェードスマイト",Shadespin:"シェードスピン",Shadethrust:"シャドウスラスト","Shadow Release":"影の解放",Sleight:"スレイト",Soar:"飛翔","Spike Of Darkness":"ダークネススパイク",Supernova:"インサニティサン","(?<! )Terror":"恐怖","Thirty Arrows":"サーティー・アローズ","Thirty Cries":"サーティー・クライス","Thirty Sickles":"サーティー・シックルズ","Thirty Souls":"サーティー・ソウルズ","Thirty Thorns":"サーティー・ソーンズ",Touchdown:"タッチダウン","Ultimate Terror":"アルティメットテラー","Void Aero II(?!I)":"ヴォイド・エアロラ","Void Aero III":"ヴォイド・エアロガ","Void Aero IV":"ヴォイド・エアロジャ","Void Blizzard III":"ヴォイド・ブリザガ","Void Blizzard IV":"ヴォイド・ブリザジャ","Void Death(?! )":"ヴォイド・デス","Void Death IV":"ヴォイド・デスジャ",Wormhole:"ワームホール"}},{locale:"cn",replaceSync:{"Aether(?! |ial)":"以太晶球","Aether Collector":"以太收集器","Aetherial Chakram":"以太轮",Connla:"康拉","Cursing Atomos":"怨声的阿托莫斯",Deathgate:"召唤之门","Deathgaze Hollow":"虚空死亡凝视","Diabolos Hollow":"虚空迪亚波罗斯","Diabolos(?! )":"迪亚波罗斯","Ferdiad Hollow":"虚空弗迪亚",Lifegate:"魔力之门","Proto Bit":"原型浮游炮","Proto Ultima":"究极神兵原型",Scathach:"斯卡哈","Shadow Limb":"影之手","Shadowcourt Jester":"女王小丑","The Queen's Graces":"女王之间","The Queen's Pride":"女王的阅兵广场","The Rostrum":"小丑舞台","The main deck":"主甲板","Void Sprite":"虚无元精","Wailing Atomos":"虚声的阿托莫斯"},replaceText:{"--deathgate spawn--":"--召唤之门出现--","--lifegate spawn--":"--魔力之门出现--","--shadows gather--":"--影之力--","--towers appear--":"--塔出现--","Aether Bend":"以太曲折","Aetherial Pool":"以太池","Aetherochemical Flare":"魔科学核爆","Aetherochemical Laser":"魔科学激光","Black Wind":"黑风",Blackbolt:"黑雷",Blackfire:"漆黑之炎","Blinding Shadow":"蔽目之影",Blindside:"盲点袭击","Bolt Of Darkness":"黑暗电光","(?<! )Camisado":"夜袭","Citadel Buster":"攻城炮",Debilitator:"弱点生成","Diffractive Laser":"扩散射线",Doomsay:"死亡诅咒","Double Edge":"双刃剑","Dream Shroud":"梦境之障","Earth Shaker":"大地摇动",Eikonizer:"荒蛮破坏者",Explosion:"爆炸",Flameflow:"烈炎流","Flare Star":"耀星","Hollow Camisado":"虚空夜袭","Hollow Night(?!mare)":"虚空暗夜","Hollow Nightmare":"虚空噩梦","Hollow Omen":"虚空预兆","Hollow Terror":"虚空恐惧",Hollowshield:"虚空之障","Jester's Jig":"小丑的吉格舞","Jester's Reap":"小丑收割","Jester's Reward":"小丑的奖励","Jongleur's X":"黑暗杂耍","Juggling Sphere":"杂耍球","Light Pillar":"光柱",Manos:"影子凝缩","Night Terror":"暗夜恐惧","(?<!Hollow )Nightmare":"噩梦",Noctoshield:"夜障",Nox:"夜","Particle Beam":"波动爆炸","Pavor Inanis":"虚空之惊",Pitfall:"强袭","Ruinous Omen":"破灭预兆",Shadesmite:"阴影重击",Shadespin:"阴影回旋",Shadethrust:"暗影直刺","Shadow Release":"影子释放",Sleight:"诡计",Soar:"飞翔","Spike Of Darkness":"黑暗钉刺",Supernova:"空间错乱","(?<! )Terror":"恐怖","Thirty Arrows":"三十矢","Thirty Cries":"三十泣","Thirty Sickles":"三十镰","Thirty Souls":"三十魂","Thirty Thorns":"三十棘",Touchdown:"空降","Ultimate Terror":"究极恐惧","Void Aero II(?!I)":"虚空烈风","Void Aero III":"虚空暴风","Void Aero IV":"虚空飙风","Void Blizzard III":"虚空冰封","Void Blizzard IV":"虚空冰澈","Void Death(?! )":"虚空即死","Void Death IV":"虚空极死",Wormhole:"虫洞"}},{locale:"tc",replaceSync:{"Aether(?! |ial)":"乙太晶球","Aether Collector":"乙太收集器","Aetherial Chakram":"乙太輪",Connla:"康拉","Cursing Atomos":"怨聲的亞特蒙斯",Deathgate:"召喚之門","Deathgaze Hollow":"虛空死亡凝視","Diabolos Hollow":"虛空迪亞布羅斯","Diabolos(?! )":"迪亞布羅斯","Ferdiad Hollow":"虛空弗迪亞",Lifegate:"魔力之門","Proto Bit":"原型浮游砲","Proto Ultima":"究極武器原型",Scathach:"斯卡哈","Shadow Limb":"影之手","Shadowcourt Jester":"女王小丑","The Queen's Graces":"女王之間","The Queen's Pride":"女王的閱兵廣場","The Rostrum":"小丑舞臺","The main deck":"主甲板","Void Sprite":"虛無元精","Wailing Atomos":"虛聲的亞特蒙斯"},replaceText:{"--deathgate spawn--":"--召喚之門出現--","--lifegate spawn--":"--魔力之門出現--","--shadows gather--":"--影之力--","--towers appear--":"--塔出現--","Aether Bend":"乙太曲折","Aetherial Pool":"乙太池","Aetherochemical Flare":"魔科學火光","Aetherochemical Laser":"魔科學雷射","Black Wind":"黑風",Blackbolt:"黑雷",Blackfire:"黑炎","Blinding Shadow":"蔽目之影",Blindside:"盲點襲擊","Bolt Of Darkness":"黑暗電光","(?<! )Camisado":"夜襲","Citadel Buster":"攻城砲",Debilitator:"弱點生成","Diffractive Laser":"擴散雷射",Doomsay:"死亡詛咒","Double Edge":"雙刃劍","Dream Shroud":"夢境之障","Earth Shaker":"大地搖動",Eikonizer:"荒蠻破壞者",Explosion:"爆炸",Flameflow:"中火焰流","Flare Star":"耀星","Hollow Camisado":"虛空夜襲","Hollow Night(?!mare)":"虛空暗夜","Hollow Nightmare":"虛空惡夢","Hollow Omen":"虛空預兆","Hollow Terror":"虛空恐懼",Hollowshield:"虛空之障","Jester's Jig":"小丑的吉格舞","Jester's Reap":"小丑收割","Jester's Reward":"小丑的獎勵","Jongleur's X":"黑暗雜耍","Juggling Sphere":"雜耍球","Light Pillar":"光柱",Manos:"影子凝縮","Night Terror":"暗夜恐懼","(?<!Hollow )Nightmare":"惡夢",Noctoshield:"夜障",Nox:"夜","Particle Beam":"波動爆炸","Pavor Inanis":"虛空之驚",Pitfall:"破空強襲","Ruinous Omen":"破滅預兆",Shadesmite:"陰影重擊",Shadespin:"陰影迴旋",Shadethrust:"陰影直刺","Shadow Release":"影子釋放",Sleight:"詭計",Soar:"飛翔","Spike Of Darkness":"黑暗釘刺",Supernova:"空間錯亂","(?<! )Terror":"恐怖","Thirty Arrows":"三十矢","Thirty Cries":"三十泣","Thirty Sickles":"三十鐮","Thirty Souls":"三十魂","Thirty Thorns":"三十棘",Touchdown:"空降","Ultimate Terror":"究極恐懼","Void Aero II(?!I)":"虛空・中勁風","Void Aero III":"虛空大勁風","Void Aero IV":"虛空超勁風","Void Blizzard III":"虛空大暴雪","Void Blizzard IV":"虛空超暴雪","Void Death(?! )":"虛空致死一擊","Void Death IV":"虛空極死",Wormhole:"蟲洞"}},{locale:"ko",replaceSync:{"Aether(?!i)":"에테르 구체","Aether Collector":"에테르 집적기","Aetherial Chakram":"에테르 차크람",Connla:"콘라","Cursing Atomos":"원성의 아토모스",Deathgate:"소환의 문","Deathgaze Hollow":"공허의 저승파수꾼","Diabolos Hollow":"공허의 디아볼로스","Diabolos(?! )":"디아볼로스","Ferdiad Hollow":"공허의 페르디아",Lifegate:"마력의 문","Proto Bit":"프로토 비트","Proto Ultima":"프로토 알테마",Scathach:"스카하크","Shadow Limb":"그림자 손","Shadowcourt Jester":"여왕의 어릿광대","The Queen's Graces":"여왕의 방","The Queen's Pride":"여왕의 사열 광장","The Rostrum":"광대의 무대","The main deck":"레이디 래들리아호 주 갑판","Void Sprite":"보이드 정령","Wailing Atomos":"허성의 아토모스"},replaceText:{"--deathgate spawn--":"--소환의 문 생성--","--lifegate spawn--":"--마력의 문 생성--","--shadows gather--":"--그림자 모임--","--towers appear--":"--기둥 생성--","Aether Bend":"에테르 굴절","Aetherial Pool":"에테르 웅덩이","Aetherochemical Flare":"마과학 플레어","Aetherochemical Laser":"마과학 레이저","Black Wind":"검은 바람",Blackbolt:"검은 전광",Blackfire:"칠흑의 불꽃","Blinding Shadow":"눈부신 그림자",Blindside:"맹점 기습","Bolt Of Darkness":"암흑포","(?<!Hollow )Camisado":"야습","Citadel Buster":"공성포",Debilitator:"약점 부여","Diffractive Laser":"확산 레이저",Doomsay:"죽음의 저주","Double Edge":"양날의 검","Dream Shroud":"꿈의 장막","Earth Shaker":"요동치는 대지",Eikonizer:"대 야만신포",Explosion:"폭발",Flameflow:"화염 순환","Flare Star":"타오르는 별","Hollow Camisado":"공허의 야습","Hollow Night(?!mare)":"공허의 밤","Hollow Nightmare":"공허의 악몽","Hollow Omen":"공허의 전조",Hollowshield:"공허의 방패","Jester's Jig":"광대의 춤","Jester's Reap":"광대의 낫질","Jester's Reward":"광대의 답례","Jongleur's X":"어둠의 곡예","Juggling Sphere":"마술 구체","Light Pillar":"빛 기둥",Manos:"그림자 응축","(?<!Hollow )Nightmare":"악몽",Noctoshield:"밤의 방패",Nox:"암야","Particle Beam":"파동 폭발","Pavor Inanis":"공허의 경외",Pitfall:"강습","Ruinous Omen":"재앙의 전조",Shadesmite:"그림자 강타",Shadespin:"그림자 회전",Shadethrust:"그림자 관통","Shadow Release":"그림자 해방",Sleight:"교묘한 술책",Soar:"비상","Spike Of Darkness":"어둠의 강타",Supernova:"광란의 태양","Ultimate Terror":"궁극의 공포","(?<!Ultimate )Terror":"공포","Thirty Arrows":"서른 화살","Thirty Cries":"서른 울음","Thirty Sickles":"서른 낫","Thirty Souls":"서른 혼","Thirty Thorns":"서른 가시",Touchdown:"착지","Void Aero II(?!I)":"보이드 에어로라","Void Aero III":"보이드 에어로가","Void Aero IV":"보이드 에어로쟈","Void Blizzard III":"보이드 블리자가","Void Blizzard IV":"보이드 블리자쟈","Void Death":"보이드 데스",Wormhole:"웜홀"}}]},dun_scaith_default=triggerSet;__add("03-hw/alliance/dun_scaith.txt",`hideall "--Reset--"
hideall "--sync--"
0 "--sync--" SystemLogMessage { id: "7DC", param1: "755" } window 0,5
6.7 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
11.8 "--sync--" Ability { id: "1C91", source: "Deathgaze Hollow" }
16.6 "--sync--" Ability { id: "1C92", source: "Deathgaze Hollow" }
19.0 "Void Death" Ability { id: "1C7F", source: "Deathgaze Hollow" }
23.6 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
31.6 "Void Aero II" Ability { id: "1C79", source: "Deathgaze Hollow" }
32.4 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
34.6 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
39.1 "Void Blizzard III" Ability { id: "1C75", source: "Deathgaze Hollow" }
39.6 "--sync--" Ability { id: "1C8A", source: "Deathgaze Hollow" }
48.1 "Void Aero III" Ability { id: "1C7B", source: "Deathgaze Hollow" }
54.1 "--sync--" Ability { id: "1C8E", source: "Deathgaze Hollow" }
54.1 "Void Aero III" Ability { id: "1C8D", source: "Deathgaze Hollow" }
56.1 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
62.1 "Doomsay" Ability { id: "1C8[45]", source: "Deathgaze Hollow" }
74.3 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
77.6 "--sync--" Ability { id: "1C91", source: "Deathgaze Hollow" }
82.4 "--sync--" Ability { id: "1C92", source: "Deathgaze Hollow" }
84.9 "Void Death" Ability { id: "1C7F", source: "Deathgaze Hollow" }
87.8 "--sync--" Ability { id: "1C81", source: "Deathgaze Hollow" } window 30,5
94.8 "Void Blizzard IV" Ability { id: "1C77", source: "Deathgaze Hollow" }
99.8 "Void Blizzard IV" Ability { id: "1C8B", source: "Deathgaze Hollow" }
103.8 "Void Aero IV" Ability { id: "1C7C", source: "Deathgaze Hollow" }
104.3 "--sync--" Ability { id: "1C8F", source: "Deathgaze Hollow" }
113.8 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
123.8 "Void Aero II" Ability { id: "1C78", source: "Deathgaze Hollow" }
124.6 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
129.8 "Void Aero III" Ability { id: "1C7A", source: "Deathgaze Hollow" }
139.8 "--sync--" Ability { id: "1C8E", source: "Deathgaze Hollow" }
139.8 "Void Aero III" Ability { id: "1C8D", source: "Deathgaze Hollow" }
139.8 "Bolt Of Darkness" Ability { id: "1C8[67]", source: "Deathgaze Hollow" }
140.6 "--sync--" Ability { id: "1C93", source: "Deathgaze Hollow" }
145.8 "Void Death IV" Ability { id: "1C8[23]", source: "Deathgaze Hollow" }
149.8 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
154.8 "Doomsay" Ability { id: "1C8[45]", source: "Deathgaze Hollow" }
159.8 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
168.8 "Void Aero II" Ability { id: "1C78", source: "Deathgaze Hollow" }
169.6 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
172.8 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
178.3 "Void Blizzard III" Ability { id: "1C74", source: "Deathgaze Hollow" }
178.8 "--sync--" Ability { id: "1C8A", source: "Deathgaze Hollow" }
184.3 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
189.3 "Void Death IV" Ability { id: "1C8[23]", source: "Deathgaze Hollow" }
194.3 "--sync--" Ability { id: "1C91", source: "Deathgaze Hollow" }
199.3 "--sync--" Ability { id: "1C92", source: "Deathgaze Hollow" }
201.7 "Void Death" Ability { id: "1C7E", source: "Deathgaze Hollow" }
204.3 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
209.3 "Doomsay" Ability { id: "1C8[45]", source: "Deathgaze Hollow" }
218.3 "Void Aero II" Ability { id: "1C78", source: "Deathgaze Hollow" }
219.1 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
228.3 "Void Blizzard IV" Ability { id: "1C76", source: "Deathgaze Hollow" }
233.3 "Void Blizzard IV" Ability { id: "1C8B", source: "Deathgaze Hollow" }
237.3 "Void Aero IV" Ability { id: "1C7D", source: "Deathgaze Hollow" }
237.8 "--sync--" Ability { id: "1C8F", source: "Deathgaze Hollow" }
247.3 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
257.3 "Void Aero II" Ability { id: "1C79", source: "Deathgaze Hollow" }
258.1 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
263.3 "Void Aero III" Ability { id: "1C7B", source: "Deathgaze Hollow" }
273.3 "--sync--" Ability { id: "1C8E", source: "Deathgaze Hollow" }
273.3 "Void Aero III" Ability { id: "1C8D", source: "Deathgaze Hollow" }
273.3 "Bolt Of Darkness" Ability { id: "1C8[67]", source: "Deathgaze Hollow" }
274.1 "--sync--" Ability { id: "1C93", source: "Deathgaze Hollow" }
279.3 "Void Death IV" Ability { id: "1C8[23]", source: "Deathgaze Hollow" }
283.3 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
288.3 "Doomsay" Ability { id: "1C8[45]", source: "Deathgaze Hollow" }
293.3 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
302.3 "Void Aero II" Ability { id: "1C79", source: "Deathgaze Hollow" }
303.1 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
306.3 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
311.8 "Void Blizzard III" Ability { id: "1C75", source: "Deathgaze Hollow" }
312.3 "--sync--" Ability { id: "1C8A", source: "Deathgaze Hollow" }
317.8 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
322.8 "Void Death IV" Ability { id: "1C8[23]", source: "Deathgaze Hollow" }
327.8 "--sync--" Ability { id: "1C91", source: "Deathgaze Hollow" }
332.8 "--sync--" Ability { id: "1C92", source: "Deathgaze Hollow" }
335.2 "Void Death" Ability { id: "1C7F", source: "Deathgaze Hollow" }
337.8 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
342.8 "Doomsay" Ability { id: "1C8[45]", source: "Deathgaze Hollow" }
351.8 "Void Aero II" Ability { id: "1C79", source: "Deathgaze Hollow" }
352.6 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
361.8 "Void Blizzard IV" Ability { id: "1C77", source: "Deathgaze Hollow" }
366.8 "Void Blizzard IV" Ability { id: "1C8B", source: "Deathgaze Hollow" }
370.8 "Void Aero IV" Ability { id: "1C7C", source: "Deathgaze Hollow" }
371.3 "--sync--" Ability { id: "1C8F", source: "Deathgaze Hollow" }
380.8 "Spike Of Darkness" Ability { id: "1E51", source: "Deathgaze Hollow" }
390.8 "Void Aero II" Ability { id: "1C78", source: "Deathgaze Hollow" }
391.6 "--sync--" Ability { id: "1C8C", source: "Deathgaze Hollow" }
396.8 "Void Aero III" Ability { id: "1C7A", source: "Deathgaze Hollow" }
406.8 "--sync--" Ability { id: "1C8E", source: "Deathgaze Hollow" }
406.8 "Void Aero III" Ability { id: "1C8D", source: "Deathgaze Hollow" }
406.8 "Bolt Of Darkness" Ability { id: "1C8[67]", source: "Deathgaze Hollow" }
407.6 "--sync--" Ability { id: "1C93", source: "Deathgaze Hollow" }
412.8 "Void Death IV" Ability { id: "1C8[23]", source: "Deathgaze Hollow" }
1000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "758" } window 1000,5
1014.2 "Black Wind x3" # Ability { id: "1CAC", source: "Ferdiad Hollow" }
1020.3 "Sleight" Ability { id: "1C99", source: "Ferdiad Hollow" }
1028.0 "Wormhole" Ability { id: "1C9A", source: "Ferdiad Hollow" }
1028.3 "--sync--" Ability { id: "1C49", source: ["Cursing Atomos", "Wailing Atomos"] }
1028.5 "Juggling Sphere" Ability { id: "1C(9F|A0)", source: ["Aether", "Aetherial Chakram"] }
1030.0 "--sync--" Ability { id: "1C9[CD]", source: ["Cursing Atomos", "Wailing Atomos"] }
1033.2 "Explosion" Ability { id: "1CA[12]", source: ["Aether", "Aetherial Chakram"] }
1039.2 "Jester's Reap" Ability { id: "1E41", source: "Ferdiad Hollow" }
1047.2 "Jongleur's X" Ability { id: "1C98", source: "Ferdiad Hollow" }
1052.2 "Sleight" Ability { id: "1C99", source: "Ferdiad Hollow" }
1060.5 "Wormhole" Ability { id: "1C9A", source: "Ferdiad Hollow" }
1060.8 "--sync--" Ability { id: "1C49", source: ["Cursing Atomos", "Wailing Atomos"] }
1061.0 "Juggling Sphere" Ability { id: "1C(9F|A0)", source: ["Aether", "Aetherial Chakram"] }
1062.5 "--sync--" Ability { id: "1C9[CD]", source: ["Cursing Atomos", "Wailing Atomos"] }
1065.7 "Explosion" Ability { id: "1CA[12]", source: ["Aether", "Aetherial Chakram"] }
1069.7 "Debilitator" Ability { id: "1CA6", source: "Ferdiad Hollow" }
1079.9 "Jongleur's X" Ability { id: "1C98", source: "Ferdiad Hollow" }
1087.4 "Flameflow" Ability { id: "1CA7", source: "Ferdiad Hollow" }
1089.9 "Sleight" Ability { id: "1C99", source: "Ferdiad Hollow" }
1089.9 "--untargetable--"
1095.9 "--sync--" Ability { id: "1C9E", source: "Wailing Atomos" } window 95.9,5
1131.1 "Jester's Reward" Ability { id: "1CA3", source: "Ferdiad Hollow" }
1300.0 "--sync--" StartsUsing { id: "1CA4", source: "Ferdiad Hollow" } window 300,5
1304.7 "Jester's Jig" Ability { id: "1CA4", source: "Ferdiad Hollow" }
1306.7 "--sync--" Ability { id: "1CA5", source: "Ferdiad Hollow" }
1319.0 "Sleight" Ability { id: "1C99", source: "Ferdiad Hollow" }
1327.5 "Wormhole" Ability { id: "1C9A", source: "Ferdiad Hollow" }
1327.8 "--sync--" Ability { id: "1C49", source: ["Cursing Atomos", "Wailing Atomos"] }
1328.0 "Juggling Sphere" Ability { id: "1C(9F|A0)", source: ["Aether", "Aetherial Chakram"] }
1329.6 "--sync--" Ability { id: "1C9[CD]", source: ["Cursing Atomos", "Wailing Atomos"] }
1333.0 "Explosion" Ability { id: "1CA[12]", source: ["Aether", "Aetherial Chakram"] } window 15,15
1338.1 "Jester's Reap" Ability { id: "1E41", source: "Ferdiad Hollow" }
1348.8 "Black Wind" # Ability { id: "1CAC", source: "Ferdiad Hollow" }
1362.4 "Blackfire" Ability { id: "1CAA", source: "Ferdiad Hollow" }
1372.7 "Jester's Reap" Ability { id: "1E41", source: "Ferdiad Hollow" }
1380.9 "Jongleur's X" Ability { id: "1C98", source: "Ferdiad Hollow" } window 15,15
1387.2 "Debilitator" Ability { id: "1CA6", source: "Ferdiad Hollow" }
1394.7 "Blackbolt" Ability { id: "1CAD", source: "Ferdiad Hollow" }
1405.2 "Flameflow" Ability { id: "1CA7", source: "Ferdiad Hollow" }
1411.4 "Jester's Reap" Ability { id: "1E41", source: "Ferdiad Hollow" }
1420.4 "Sleight" Ability { id: "1C99", source: "Ferdiad Hollow" } window 15,15 jump 1319
1428.9 "Wormhole"
1429.4 "Juggling Sphere"
1434.4 "Explosion"
1439.5 "Jester's Reap"
1450.2 "Black Wind"
2000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "759" } window 2000,5
2007.8 "Aether Bend" Ability { id: "1D99", source: "Proto Ultima" }
2018.4 "Aetherochemical Laser 1" Ability { id: "1D96", source: "Proto Ultima" }
2022.4 "Aetherochemical Laser 2" Ability { id: "1D98", source: "Proto Ultima" }
2026.4 "Aetherochemical Laser 3" Ability { id: "1D97", source: "Proto Ultima" }
2033.4 "Aetherochemical Flare" Ability { id: "1E52", source: "Proto Ultima" }
2034.6 "Diffractive Laser" # Ability { id: "1DAA", source: "Proto Ultima" }
2036.6 "--sync--" Ability { id: "1D9A", source: "Proto Ultima" } window 36,5 # Logs exist where this is first.
2042.6 "Light Pillar x8" duration 10 # Ability { id: "1DA8", source: "Proto Ultima" }
2053.4 "Aetherochemical Flare" Ability { id: "1E52", source: "Proto Ultima" }
2060.0 "Aether Bend" Ability { id: "1D99", source: "Proto Ultima" } window 30,15 jump 2007.8
2070.6 "Aetherochemical Laser 1"
2074.6 "Aetherochemical Laser 2"
2078.6 "Aetherochemical Laser 3"
2079.8 "Diffractive Laser"
2085.8 "Light Pillar x8"
2100.0 "--untargetable--" Ability { id: "1DA0", source: "Proto Ultima" } window 100,5
2110.6 "--sync--" Ability { id: "1DAC", source: "Proto Ultima" }
2110.6 "Eikonizer" Ability { id: "1DAD", source: "Proto Ultima" }
2117.5 "Aetherial Pool" Ability { id: "1DA3", source: "Proto Ultima" }
2119.1 "Flare Star" Ability { id: "1DA4", source: "Proto Ultima" }
2125.5 "Aetherial Pool" Ability { id: "1DA3", source: "Proto Ultima" }
2126.2 "--sync--" Ability { id: "1DA2", source: "Proto Ultima" }
2127.1 "Flare Star" Ability { id: "1DA4", source: "Proto Ultima" }
2131.2 "Citadel Buster" Ability { id: "1DAB", source: "Proto Ultima" }
2139.3 "Touchdown" Ability { id: "1D9C", source: "Proto Ultima" }
2139.3 "--targetable--"
2147.4 "Supernova" Ability { id: "1D9D", source: "Proto Ultima" }
2156.6 "--sync--" Ability { id: "1D9A", source: "Proto Ultima" }
2160.7 "Light Pillar x10" # Ability { id: "1DA5", source: "Proto Ultima" }
2194.7 "Aether Bend" Ability { id: "1D99", source: "Proto Ultima" } window 30,5
2200.7 "Aetherochemical Flare" Ability { id: "1E52", source: "Proto Ultima" }
2204.4 "Aetherochemical Laser 1" Ability { id: "1D96", source: "Proto Ultima" } window 45,5
2208.4 "Aetherochemical Laser 2" Ability { id: "1D97", source: "Proto Ultima" }
2213.4 "Aetherochemical Laser 3" Ability { id: "1D98", source: "Proto Ultima" }
2214.4 "Diffractive Laser" # Ability { id: "1DAA", source: "Proto Ultima" }
2216.4 "--sync--" Ability { id: "1D9A", source: "Proto Ultima" } window 30,30 jump 2156.6
2220.5 "Light Pillar x10"
2500.0 "--sync--" StartsUsing { id: "1DA9", source: "Proto Ultima" } window 2500,5
2559.7 "Supernova Enrage" Ability { id: "1DA9", source: "Proto Ultima" }
3000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "75A" } window 3000,5
3013.1 "Thirty Thorns" Ability { id: "1D2B", source: "Scathach" }
3030.2 "Thirty Arrows" Ability { id: "1D2F", source: "Scathach" } window 30,5
3037.4 "Manos" Ability { id: "1CD3", source: "Scathach" } window 30,5
3047.7 "--sync--" Ability { id: ["1D1[EF]"], source: "Scathach" }
3049.0 "Shadespin" Ability { id: "1D20", source: "Scathach" }
3052.8 "Thirty Sickles" Ability { id: "1D31", source: "Scathach" }
3056.0 "Soar" Ability { id: "1D1B", source: "Scathach" }
3060.0 "--sync--" Ability { id: "1D1C", source: "Scathach" }
3061.0 "Shadesmite" Ability { id: "1D1D", source: "Scathach" }
3070.8 "--shadows gather--"
3084.8 "Thirty Souls" Ability { id: "1D32", source: "Scathach" } window 30,5
3088.0 "Shadow Release" Ability { id: "1CD4", source: "Scathach" } window 90,5
3095.1 "--sync--" Ability { id: "1CD0", source: "Connla" }
3095.1 "Pitfall" Ability { id: "1CD1", source: "Connla" }
3101.1 "Thirty Thorns" Ability { id: "1D2B", source: "Scathach" }
3117.3 "Thirty Arrows" Ability { id: "1D2F", source: "Scathach" }
3130.4 "Thirty Souls" Ability { id: "1D32", source: "Scathach" } window 30,5
3133.6 "Manos" Ability { id: "1CD3", source: "Scathach" } window 30,5
3143.7 "--sync--" Ability { id: "1D1[EF]", source: "Scathach" }
3144.9 "Shadespin" Ability { id: "1D20", source: "Scathach" }
3151.9 "Nox x5" Ability { id: "1D22", source: "Scathach" }
3164.1 "Shadethrust" Ability { id: "1D23", source: "Scathach" }
3182.2 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3197.4 "Thirty Sickles" Ability { id: "1D31", source: "Scathach" } window 45,5
3199.4 "--shadows gather--"
3203.6 "Soar" Ability { id: "1D1B", source: "Scathach" }
3207.8 "--sync--" Ability { id: "1D1C", source: "Scathach" }
3208.7 "Shadesmite" Ability { id: "1D1D", source: "Scathach" } window 30,30 jump 3061
3218.5 "--shadows gather--"
3232.5 "Thirty Souls"
3235.7 "Shadow Release"
3242.8 "Pitfall"
3248.8 "Thirty Thorns"
3300.0 "--untargetable--" NameToggle { name: "Scathach", toggle: "00" } window 300,5
3302.2 "--sync--" AddedCombatant { name: "Shadowcourt Jester" } window 300,5
3323.6 "--towers appear--"
3333.6 "Particle Beam" Ability { id: "1D2[78]", source: "Scathach" }
3400.5 "--sync--" StartsUsing { id: "1D34", source: "Scathach" } window 100,5
3409.2 "Blinding Shadow" Ability { id: "1DAE", source: "Scathach" }
3411.4 "Shadow Release" Ability { id: "1CD4", source: "Scathach" }
3421.5 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3428.6 "Thirty Arrows" Ability { id: "1D2F", source: "Scathach" }
3435.6 "Particle Beam" Ability { id: "1D2[78]", source: "Scathach" }
3444.8 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3453.1 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3459.1 "Thirty Arrows" Ability { id: "1D2F", source: "Scathach" }
3469.4 "Thirty Cries" Ability { id: "1D33", source: "Scathach" }
3471.5 "Particle Beam" Ability { id: "1D2[78]", source: "Scathach" }
3480.7 "--sync--" Ability { id: "1CD0", source: "Connla" }
3480.7 "Pitfall" Ability { id: "1CD1", source: "Connla" }
3491.8 "Thirty Cries" Ability { id: "1D33", source: "Scathach" }
3494.9 "Thirty Thorns" Ability { id: "1D2B", source: "Scathach" }
3506.1 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3510.4 "Manos" Ability { id: "1CD3", source: "Scathach" }
3520.5 "--sync--" Ability { id: "1D1[EF]", source: "Scathach" }
3521.6 "Shadespin" Ability { id: "1D20", source: "Scathach" }
3523.6 "--shadows gather--"
3526.7 "Thirty Sickles" Ability { id: "1D31", source: "Scathach" }
3528.7 "--adds spawn--"
3535.9 "Nox x5" Ability { id: "1D22", source: "Scathach" }
3544.1 "Shadethrust" Ability { id: "1D23", source: "Scathach" }
3552.2 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3553.2 "--shadows gather--"
3557.4 "Soar" Ability { id: "1D1B", source: "Scathach" }
3561.4 "--sync--" Ability { id: "1D1C", source: "Scathach" }
3562.4 "Shadesmite" Ability { id: "1D1D", source: "Scathach" }
3571.5 "Shadethrust" Ability { id: "1D23", source: "Scathach" }
3575.5 "--shadows gather--"
3580.6 "--sync--" Ability { id: "1D1[EF]", source: "Scathach" }
3581.7 "Shadespin" Ability { id: "1D20", source: "Scathach" }
3588.8 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3599.0 "Thirty Souls" Ability { id: "1D32", source: "Scathach" }
3603.3 "Shadow Release" Ability { id: "1CD4", source: "Scathach" } window 30,30 jump 3409.2
3613.4 "Thirty Souls"
3620.5 "Thirty Arrows"
3627.5 "Particle Beam"
3636.7 "Thirty Souls"
4000.0 "--sync--" Ability { id: "1C0C", source: "Diabolos" } window 4000,1
4009.9 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4022.1 "Nightmare" Ability { id: "1C0E", source: "Diabolos" }
4032.3 "Ultimate Terror" Ability { id: "1C12", source: "Diabolos" } window 15,5
4050.5 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4053.5 "Noctoshield" Ability { id: "1C0F", source: "Diabolos" } window 10,5
4058.7 "Nightmare" Ability { id: "1C0E", source: "Diabolos" } window 10,5
4064.9 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4075.2 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4078.4 "Noctoshield" Ability { id: "1C0F", source: "Diabolos" }
4083.4 "Nightmare" Ability { id: "1C0E", source: "Diabolos" } window 10,5 jump 4058.7
4089.6 "Camisado"
4099.9 "Camisado"
4103.1 "Noctoshield"
4108.1 "Nightmare"
4149.0 "--sync--" StartsUsing { id: "1C10", source: "Diabolos" } window 150,5
4163.7 "Ruinous Omen" Ability { id: "1C10", source: "Diabolos" }
4164.7 "Ruinous Omen" Ability { id: "1C11", source: "Diabolos" }
4170.3 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4178.7 "Night Terror" Ability { id: "1C13", source: "Diabolos" }
4185.8 "Ultimate Terror" Ability { id: "1C12", source: "Diabolos" }
4190.0 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4195.1 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4203.5 "Nightmare" Ability { id: "1C0E", source: "Diabolos" }
4206.6 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4213.1 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4216.2 "Noctoshield" Ability { id: "1C0F", source: "Diabolos" }
4219.3 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4225.8 "Camisado" Ability { id: "1C0D", source: "Diabolos" }
4233.8 "Ultimate Terror" Ability { id: "1C12", source: "Diabolos" } window 15,15 jump 4185.8
4238.9 "Camisado"
4244.0 "Camisado"
4252.4 "Nightmare"
4255.5 "Camisado"
4262.0 "Camisado"
4274.0 "--sync--" NameToggle { name: "Diabolos", toggle: "00" } window 100,5
4286.2 "--lifegate spawn--" AddedCombatant { name: "Lifegate" } window 300,5
4300.0 "--sync--" Ability { id: "1C16", source: "Diabolos" } window 300,5
4320.0 "--deathgate spawn--" AddedCombatant { name: "Deathgate" } window 50,5
4477.1 "--sync--" Ability { id: "1AFB", source: "Diabolos" } window 177,5
4488.5 "--sync--" Ability { id: "1AFD", source: "Diabolos" }
4494.6 "Dream Shroud" Ability { id: "1DB1", source: "Diabolos Hollow" } window 194,5
4500.9 "--sync--" Ability { id: "1E3E", source: "Diabolos Hollow" } window 4501,1
4507.9 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" } window 5,5
4516.2 "Shadethrust" Ability { id: "1C1A", source: "Diabolos Hollow" } window 5,5
4523.6 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" } window 5,5
4530.8 "Shadethrust" Ability { id: "1C1A", source: "Diabolos Hollow" } window 5,5
4540.1 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" } window 5,5 jump 4507.9
4547.2 "Shadethrust"
4554.6 "Hollow Camisado"
4561.8 "Shadethrust"
4571.1 "Hollow Camisado"
4578.2 "Shadethrust"
4600.0 "Nox x5" Ability { id: "1C1C", source: "Diabolos Hollow" } window 100,5
4604.2 "Hollow Night" Ability { id: "1C1D", source: "Diabolos Hollow" }
4613.6 "Shadethrust" Ability { id: "1C1A", source: "Diabolos Hollow" }
4620.4 "Particle Beam" Ability { id: "1C2[456]", source: "Diabolos Hollow" }
4620.8 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" }
4624.1 "--deathgate spawn--" AddedCombatant { name: "Deathgate" } window 25,5
4627.1 "Hollowshield" Ability { id: "1C1E", source: "Diabolos Hollow" } window 27.1,5
4637.5 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" }
4646.8 "Shadethrust" Ability { id: "1C1A", source: "Diabolos Hollow" } window 20,10
4654.9 "Pavor Inanis" Ability { id: "1C1F", source: "Diabolos Hollow" } window 55,5
4665.3 "Hollow Night" Ability { id: "1C1D", source: "Diabolos Hollow" }
4677.4 "Hollow Nightmare" Ability { id: "1C20", source: "Diabolos Hollow" }
4690.9 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" } window 30,5
4700.2 "Nox x5" Ability { id: "1C1C", source: "Diabolos Hollow" } window 30,5
4705.2 "Hollow Nightmare" Ability { id: "1C20", source: "Diabolos Hollow" }
4718.4 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" }
4727.6 "Hollow Terror" Ability { id: "1C21", source: "Diabolos Hollow" }
4737.2 "Shadethrust" Ability { id: "1C1A", source: "Diabolos Hollow" } window 20,5
4751.0 "Shadethrust" Ability { id: "1C1A", source: "Diabolos Hollow" }
4753.5 "Particle Beam" Ability { id: "1C2[456]", source: "Diabolos Hollow" }
4760.3 "Pavor Inanis" Ability { id: "1C1F", source: "Diabolos Hollow" } window 30,30
4766.6 "Hollow Camisado" Ability { id: "1C19", source: "Diabolos Hollow" }
4774.9 "Nightmare/Terror" Ability { id: "1C2[01]", source: "Diabolos Hollow" }
4785.3 "--sync--" Ability { id: "1C18", source: "Diabolos Hollow" } window 785,5
4804.1 "--sync--" Ability { id: "1C22", source: "Diabolos Hollow" }
4809.2 "Hollow Omen" Ability { id: "1C23", source: "Diabolos Hollow" }
4818.3 "Double Edge" Ability { id: "1C2B", source: "Diabolos Hollow" }
4825.6 "Blindside" Ability { id: "1C28", source: "Diabolos Hollow" }
4828.7 "--sync--" Ability { id: "1C18", source: "Diabolos Hollow" }
4836.0 "Earth Shaker" Ability { id: "1C29", source: "Diabolos Hollow" } window 15,15
4844.0 "Blindside" Ability { id: "1C28", source: "Diabolos Hollow" }
4852.2 "Blindside" Ability { id: "1C28", source: "Diabolos Hollow" }
4855.4 "--sync--" Ability { id: "1C18", source: "Diabolos Hollow" }
4862.7 "Earth Shaker" Ability { id: "1C29", source: "Diabolos Hollow" }
4870.8 "Blindside" Ability { id: "1C28", source: "Diabolos Hollow" } window 10,5 jump 4825.6
4881.2 "Earth Shaker"
4889.2 "Blindside"
4897.4 "Blindside"
4907.9 "Earth Shaker"`);__add("03-hw/alliance/dun_scaith.ts",dun_scaith_default);})();
