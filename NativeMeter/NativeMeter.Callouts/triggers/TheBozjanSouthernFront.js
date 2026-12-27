(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/regexes"],regexes_default=m3.default,{buildRegex}=m3;var m4=__shared["resources/responses"],responses_default=m4.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m4;var m5=__shared["resources/util"],util_default=m5.default,{Directions,allJobs,casterDpsJobs,craftingJobs,dpsJobs,gatheringJobs,getSortDirectionsClockwiseFunction,getSortPointsClockwiseFunction,healerJobs,limitedJobs,meleeDpsJobs,rangedDpsJobs,tankJobs}=m5;var m6=__shared["resources/zone_id"],zone_id_default=m6.default,{}=m6;var ceIds={kill:"1D4",hounds:"1CC",vigil:"1D0",aces:"1D2",shadow:"1CD",furlong:"1D5",choctober:"1CA",beast:"1DB",fires:"1D6",patriot:"1D1",trampled:"1CE",flames:"1D3",metal:"1CB",robots:"1DF",behemoth:"1DC",castrum:"1D7",albeleo:"1DA",adrammelech:"1D8"},orbNpcNameIdToOutputString={9443:"stop",9444:"move",9445:"knockback",9446:"out",9447:"in",9448:"rings"},orbOutputStrings={unknown:outputs_default.unknown,knockback:outputs_default.knockback,stop:{en:"Stop",de:"Stopp",fr:"Arrêtez",ja:"動かない",cn:"停停停",ko:"멈추기",tc:"停停停"},stopOutside:{en:"Stop (Out)",de:"Stop (Außen)",fr:"Arrêtez (Extérieur)",ja:"ストップ (外に)",cn:"停停停 (远离)",ko:"멈추기 (바깥에서)",tc:"停停停 (遠離)"},move:{en:"Move",de:"Bewegen",fr:"Bougez",ja:"動け",cn:"动动动",ko:"움직이기",tc:"動動動"},in:outputs_default.in,out:{en:"Out",de:"Raus",fr:"Exterieur",ja:"外へ",cn:"远离",ko:"밖으로",tc:"遠離"},rings:{en:"Rings",de:"Ringe",fr:"Anneaux",ja:"地震",cn:"扩散地震",ko:"고리장판",tc:"擴散地震"}},tankBusterOnParty=ceName=>(data,matches)=>ceName!==void 0&&data.ce!==ceName?!1:matches.target===data.me?!0:data.role!=="healer"?!1:data.party.inParty(matches.target),triggerSet={id:"TheBozjanSouthernFront",zoneId:zone_id_default.TheBozjanSouthernFront,comments:{en:"Castrum Lacus Litore triggers/timeline.  Missing almost all Critical Engagements.",de:"Castrum Lacus Litore Trigger/Timeline.  Es fehlen fast alle Kritische Gefechte.",fr:"Castrum Lacus Litore Trigger/Timeline. Absence de presque tous les engagements critiques.",cn:"帝国湖岸堡攻城战触发器/时间轴。几乎缺失所有CE (紧急遭遇战)。",ko:"카스트룸 라쿠스리토레 트리거/타임라인. 거의 모든 비상 교전 누락.",tc:"帝國湖岸堡攻城戰觸發器/時間軸。幾乎缺失所有CE (緊急遭遇戰)。"},timelineFile:"bozjan_southern_front.txt",timeline:[data=>['hideall "--helldiver--"',`20036.9 "--helldiver--" sync /${regexes_default.ability({id:"51FD",target:data.me}).source}/ window 100,100 jump 30036.9`]],resetWhenOutOfCombat:!1,timelineTriggers:[{id:"Bozja South Castrum Lyon Winds' Peak",regex:/Winds' Peak/,beforeSeconds:5,response:Responses.knockback()}],triggers:[{id:"Bozja South Critical Engagement",type:"ActorControl",netRegex:{command:"80000014"},run:(data,matches)=>{if(matches.data0==="00"){data.ce!==void 0&&data.options.Debug&&console.log(`Stop CE: ${data.ce}`),data.StopCombat(),delete data.ce;return}delete data.ce;let ceId=matches.data0.toUpperCase();for(let key in ceIds)if(ceIds[key]===ceId){data.options.Debug&&console.log(`Start CE: ${key} (${ceId})`),data.ce=key;return}data.options.Debug&&console.log(`Start CE: ??? (${ceId})`)}},{id:"Bozja South Choctober Choco Slash",type:"StartsUsing",netRegex:{source:"Red Comet",id:"506C"},condition:tankBusterOnParty("choctober"),response:Responses.tankBuster()},{id:"Bozja South Castrum Bottom Check",type:"Ability",netRegex:{source:"4th Legion Helldiver",id:"51FD"},condition:conditions_default.targetIsYou(),run:data=>data.helldiver=!0},{id:"Bozja South Castrum Helldiver MRV Missile",type:"StartsUsing",netRegex:{source:"4th Legion Helldiver",id:"51FC",capture:!1},condition:data=>data.helldiver,response:Responses.aoe()},{id:"Bozja South Castrum Helldiver Lateral Dive",type:"StartsUsing",netRegex:{source:"4th Legion Helldiver",id:"51EA",capture:!1},condition:data=>data.helldiver,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stand in dive charge",de:"Stehe im Ansturm",fr:"Restez dans la charge",ja:"直線頭割りに入る",cn:"进入直线分摊",ko:"돌진 장판 위에 서기",tc:"進入直線分攤"}}},{id:"Bozja South Castrum Helldiver Magitek Missiles",type:"StartsUsing",netRegex:{source:"4th Legion Helldiver",id:"51FF"},condition:tankBusterOnParty(),response:Responses.tankBuster()},{id:"Bozja South Castrum Helldiver Infrared Blast",type:"StartsUsing",netRegex:{source:"4th Legion Helldiver",id:"51EC",capture:!1},condition:data=>data.helldiver,delaySeconds:6,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Take one tether",de:"Nimm eine´Verbindung",fr:"Prenez un lien",ja:"線を取る",cn:"接线（吃一次）",ko:"선 하나 낚아채기",tc:"接線 (吃一次)"}}},{id:"Bozja South Castrum Helldiver Joint Attack",type:"StartsUsing",netRegex:{source:"4th Legion Helldiver",id:"51F2",capture:!1},condition:data=>data.helldiver,response:Responses.killAdds()},{id:"Bozja South Castrum Brionac Electric Anvil",type:"StartsUsing",netRegex:{source:"Brionac",id:"51DD"},condition:tankBusterOnParty(),response:Responses.tankBuster()},{id:"Bozja South Castrum Brionac False Thunder Left",type:"StartsUsing",netRegex:{source:"Brionac",id:"51CE",capture:!1},condition:data=>!data.helldiver,response:Responses.goLeft()},{id:"Bozja South Castrum Brionac False Thunder Right",type:"StartsUsing",netRegex:{source:"Brionac",id:"51CF",capture:!1},condition:data=>!data.helldiver,response:Responses.goRight()},{id:"Bozja South Castrum Brionac Anti-Warmachina Weaponry",type:"StartsUsing",netRegex:{source:"Brionac",id:"51CD",capture:!1},condition:data=>!data.helldiver,delaySeconds:6.5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Magitek Core",de:"Besiege Magitek-Reaktor",fr:"Tuez le Cœur magitek",ja:"魔導コアを撃破",cn:"击杀魔导核心",ko:"마도 핵 죽이기",tc:"擊殺魔導核心"}}},{id:"Bozja South Castrum Brionac Energy Generation",type:"StartsUsing",netRegex:{source:"Brionac",id:"51D0",capture:!1},condition:data=>!data.helldiver,preRun:data=>data.energyCount=(data.energyCount??0)+1,infoText:(data,_matches,output)=>{if(data.energyCount===1)return output.getUnderOrb();if(data.energyCount===2)return output.goCorner()},outputStrings:{getUnderOrb:{en:"Get Under Orb",de:"Geh unter einem Orb",fr:"Allez sous l'Orbe",ja:"白玉に安置",cn:"靠近白球",ko:"구슬 아래로",tc:"靠近白球"},goCorner:{en:"Go To Corner",de:"Geh in die Ecken",fr:"Allez dans un coin",ja:"コーナーへ",cn:"去角落",ko:"구석으로",tc:"去角落"}}},{id:"Bozja South Castrum Albeleo Baleful Gaze",type:"StartsUsing",netRegex:{source:"Albeleo's Monstrosity",id:"5404",capture:!1},suppressSeconds:3,response:Responses.lookAway()},{id:"Bozja South Castrum Albeleo Abyssal Cry",type:"StartsUsing",netRegex:{source:"Albeleo's Hrodvitnir",id:"5406"},condition:data=>data.CanSilence(),response:Responses.interrupt()},{id:"Bozja South Castrum Adrammelech Holy IV",type:"StartsUsing",netRegex:{source:"Adrammelech",id:"4F96",capture:!1},response:Responses.aoe()},{id:"Bozja South Castrum Adrammelech Flare",type:"StartsUsing",netRegex:{source:"Adrammelech",id:"4F95"},condition:tankBusterOnParty(),response:Responses.tankBuster()},{id:"Bozja South Castrum Adrammelech Meteor",type:"StartsUsing",netRegex:{source:"Adrammelech",id:"4F92",capture:!1},delaySeconds:4.5,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Kill Meteors",de:"Besiege die Meteore",fr:"Tuez les météores",ja:"メテオを撃破",cn:"击杀陨石",ko:"메테오 부수기",tc:"擊殺隕石"}}},{id:"Bozja South Castrum Adrammelech Orb Collector",type:"AddedCombatant",netRegex:{npcNameId:"944[3-8]"},run:(data,matches)=>{data.orbs??(data.orbs={}),data.orbs[matches.id.toUpperCase()]=matches.npcNameId}},{id:"Bozja South Castrum Adrammelech Curse of the Fiend Orbs",type:"StartsUsing",netRegex:{source:"Adrammelech",id:"4F7B",capture:!1},preRun:data=>data.fiendCount=(data.fiendCount??0)+1,durationSeconds:data=>Object.keys(data.orbs??{}).length===4?23:14,suppressSeconds:20,infoText:(data,_matches,output)=>{let sortedOrbs=Object.keys(data.orbs||{}).sort().reverse(),orbIdToNameId=data.orbs;if(delete data.orbs,!orbIdToNameId||sortedOrbs.length===0)return output.unknown();let orbOutput=data.orbOutput=sortedOrbs.map(orbId=>{let nameId=orbIdToNameId[orbId];return nameId===void 0?"unknown":orbNpcNameIdToOutputString[nameId]??"unknown"});if(orbOutput.length===2&&orbOutput[0]===orbOutput[1]&&(orbOutput.length=1),orbOutput.length>=2&&orbOutput[0]==="stop"&&orbOutput[1]==="rings"&&(orbOutput[0]="stopOutside"),orbOutput.length===4&&orbOutput[2]==="stop"&&orbOutput[3]==="rings"&&(orbOutput[2]="stopOutside"),orbOutput.length>1)return orbOutput.map(key=>output[key]()).join(" => ")},outputStrings:orbOutputStrings},{id:"Bozja South Castrum Adrammelech Accursed Becoming Orb 1",type:"Ability",netRegex:{source:"Adrammelech",id:"4F7B",capture:!1},delaySeconds:7.2-5,durationSeconds:4.5,alertText:(data,_matches,output)=>{data.orbOutput??(data.orbOutput=[]);let orb=data.orbOutput.shift();if(orb!==void 0)return output[orb]()},outputStrings:orbOutputStrings},{id:"Bozja South Castrum Adrammelech Accursed Becoming Orb 2",type:"Ability",netRegex:{source:"Adrammelech",id:"4F7B",capture:!1},delaySeconds:9-2.5,alertText:(data,_matches,output)=>{data.orbOutput??(data.orbOutput=[]);let orb=data.orbOutput.shift();if(orb!==void 0)return output[orb]()},outputStrings:orbOutputStrings},{id:"Bozja South Castrum Adrammelech Electric Charge Collector",type:"AddedCombatant",netRegex:{npcNameId:"9449"},run:(data,matches)=>{data.warped??(data.warped={}),data.warped[matches.id.toUpperCase()]={x:parseFloat(matches.x),y:parseFloat(matches.y)}}},{id:"Bozja South Castrum Adrammelech Shock",type:"Tether",netRegex:{source:"Adrammelech",target:"Electric Charge"},alertText:(data,matches,output)=>{if(!data.warped)return output.unknown();let loc=data.warped[matches.targetId.toUpperCase()];if(delete data.warped,!loc)return output.unknown();let adrammelechCenterX=80,adrammelechCenterY=-605;return loc.x>adrammelechCenterX?loc.y<adrammelechCenterY?output.southwest():output.northwest():loc.y<adrammelechCenterY?output.southeast():output.northeast()},outputStrings:{unknown:{en:"Go ???",de:"Gehe nach ???",fr:"Allez au ???",ja:"??? へ",cn:"去 ???",ko:"???쪽으로",tc:"去 ???"},northeast:{en:"Go northeast",de:"Gehe nach Nordosten",fr:"Allez au nord-est",ja:"北東へ",cn:"去右上",ko:"북동쪽으로",tc:"去東北"},southeast:{en:"Go southeast",de:"Gehe nach Südosten",fr:"Allez au sud-est",ja:"南東へ",cn:"去右下",ko:"남동쪽으로",tc:"去東南"},southwest:{en:"Go southwest",de:"Gehe nach Südwesten",fr:"Allez au sud-ouest",ja:"南西へ",cn:"去左下",ko:"남서쪽으로",tc:"去西南"},northwest:{en:"Go northwest",de:"Gehe nach Nordwesten",fr:"Allez au nord-ouest",ja:"北西へ",cn:"去左上",ko:"북서쪽으로",tc:"去西北"}}},{id:"Bozja South Castrum Dawon Molting Plumage",type:"StartsUsing",netRegex:{source:"Dawon",id:"517A",capture:!1},response:Responses.aoe()},{id:"Bozja South Castrum Dawon Molting Plumage Orbs",type:"StartsUsing",netRegex:{source:"Dawon",id:"517A",capture:!1},delaySeconds:5,alertText:(data,_matches,output)=>{let text=data.haveSeenMoltingPlumage?output.orbWithFlutter():output.justOrb();return data.haveSeenMoltingPlumage=!0,text},outputStrings:{justOrb:{en:"Get Under Light Orb",de:"Unter einem Lichtorb stellen",fr:"Allez sous un Orbe lumineux",ja:"白玉へ",cn:"靠近白球",ko:"하얀 구슬 안으로",tc:"靠近白球"},orbWithFlutter:{en:"Get Under Blown Light Orb",de:"Zu einem weggeschleuderten Lichtorb gehen",fr:"Allez sous un Orbe lumineux soufflé",ja:"吹き飛ばされた白玉へ",cn:"靠近吹动后的白球",ko:"하얀 구슬이 이동할 위치로",tc:"靠近吹動後的白球"}}},{id:"Bozja South Castrum Dawon Scratch",type:"StartsUsing",netRegex:{source:"Dawon",id:"517B"},condition:tankBusterOnParty(),response:Responses.tankBuster()},{id:"Bozja South Castrum Dawon Swooping Frenzy",type:"StartsUsing",netRegex:{source:"Dawon",id:"5175",capture:!1},suppressSeconds:9999,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Follow Boss",de:"Folge dem Boss",fr:"Suivez le Boss",ja:"ボスの後ろに追う",cn:"跟紧在Boss身后",ko:"보스 따라가기",tc:"緊跟在Boss身後"}}},{id:"Bozja South Castrum Lyon Passage",type:"ActorControlSelfExtra",netRegex:{category:util_default.actorControlType.logMsg,param1:"25AC",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Lyon Passage Open",de:"Lyon Zugang offen",fr:"Passage du Lyon ouvert",ja:"獣王ライオンフェイス開始",cn:"挑战兽王莱昂",ko:"라이언 포탈 개방",tc:"挑戰獸王萊昂"}}},{id:"Bozja South Castrum Lyon Twin Agonies",type:"StartsUsing",netRegex:{source:"Lyon The Beast King",id:"5174"},condition:tankBusterOnParty(),response:Responses.tankBuster()},{id:"Bozja South Castrum Lyon King's Notice",type:"StartsUsing",netRegex:{source:"Lyon The Beast King",id:"516E",capture:!1},response:Responses.lookAway()},{id:"Bozja South Castrum Lyon Taste of Blood",type:"StartsUsing",netRegex:{source:"Lyon The Beast King",id:"5173",capture:!1},response:Responses.getBehind()}],timelineReplace:[{locale:"de",replaceSync:{"Lyon the Beast King would do battle at Majesty's Place":"Der Bestienkönig will einen Kampf auf seinem Podest","Red Comet":"Rot(?:e|er|es|en) Meteor","Albeleo's Monstrosity":"Albeleos Biest","Albeleo's Hrodvitnir":"Hrodvitnir","Electric Charge":"Blitz","4Th Legion Helldiver":"Höllentaucher der IV\\. Legion",Adrammelech:"Adrammelech",Bladesmeet:"Hauptplatz der Wachen",Brionac:"Brionac",Dawon:"Dawon",Eaglesight:"Platz des Kämpferischen Adlers",Lightsphere:"Lichtkugel","Lyon The Beast King(?! would)":"Lyon (?:der|die|das) Bestienkönig","Majesty's Auspice":"Halle des Bestienkönigs",Shadowsphere:"Schattensphäre","The airship landing":"Flugplatz","The grand gates":"Haupttor","Verdant Plume":"blau(?:e|er|es|en) Feder"},replaceText:{"(?<!Command: )Chain Cannon":"Kettenkanone","(?<!Command: )Dive Formation":"Simultanattacke","(?<!Command: )Infrared Blast":"Hitzestrahlung","(?<!Command: )Lateral Dive":"Frontalangriff","--Lyon Passage--":"--Lyon Zugang--","Accursed Becoming":"Zaubersynthese","Aero IV":"Windka","Anti-Warmachina Weaponry":"Anti-Magitek-Attacke","Blizzard IV":"Eiska","Burst II":"Knall","Call Beast":"Ruppiges Rufen","Command: Chain Cannon":"Befehl: Kettenkanonensalve","Command: Dive Formation":"Befehl: Simultanattacke","Command: Infrared Blast":"Befehl: Hitzestrahlung","Command: Joint Attack":"Befehl: Antiobjektattacke","Command: Lateral Dive":"Befehl: Frontalangriff","Command: Suppressive Formation":"Antipersonenangriff","Curse Of The Fiend":"Zaubersiegel","Electric Anvil":"Elektroamboss","Energy Generation":"Energiegenerierung",Explosion:"Explosion","False Thunder":"Störsender","Fervid Pulse":"Flammenstoß","Fire IV":"Feuka",Flare:"Flare","Frigid Pulse":"Froststoß","Frigid/":"Frost/","Heart Of Nature":"Puls der Erde","Holy IV":"Giga-Sanctus",Lightburst:"Lichtstoß","Lightning Shower":"Blitzregen","Magitek Magnetism":"Magimagnetismus","Magitek Missiles":"Magitek-Rakete","Magnetic Jolt":"Magnetische Interferenz",Meteor:"Meteor","Molting Plumage":"Federsturm","Mrv Missile":"Multisprengkopf-Rakete","Nature's Blood":"Erdschneider","Nature's Pulse":"Erdrutsch",Obey:"Gehorchen",Orb:"Orb",Pentagust:"Pentagast","Polar Magnetism":"Konvertermagnet","Pole Shift":"Umpolung","Raging Winds":"Sturmflügel",Ready:"Bellendes Befehlen",Scratch:"Kräftiges Kratzen","Shadow Burst":"Schattenstoß",Shock:"Energetisierung","Stone IV":"Steinka","Surface Missile":"Antipersonenrakete","Swooping Frenzy":"Heftiges Schütteln","Taste Of Blood":"Blutiges Wehklagen","The King's Notice":"Herrschender Blick","Thunder IV":"Blitzka",Tornado:"Tornado","Twin Agonies":"Doppelter Tod",Voltstream:"Voltstrom","Warped Light":"Blitzartillerie","Water IV":"Giga-Aqua","Winds' Peak":"Katastrophale Windstärke"}},{locale:"fr",replaceSync:{"Lyon the Beast King would do battle at Majesty's Place":"Lyon attend des adversaires à sa taille sur la tribune des Souverains","Red Comet":"Comète Rouge","Albeleo's Monstrosity":"Bête D'Albeleo","Albeleo's Hrodvitnir":"Hródvitnir","Electric Charge":"Boule D'Énergie","4Th Legion Helldiver":"plongeur infernal de la 4e légion",Adrammelech:"Adrammelech",Bladesmeet:"Hall des Lames",Brionac:"Brionac",Dawon:"Dawon",Eaglesight:"Perchoir des Aigles",Lightsphere:"sphère de lumière","Lyon The Beast King(?! would)":"Lyon le Roi bestial","Majesty's Auspice":"Auditorium",Shadowsphere:"sphère ombrale","The airship landing":"Aire d'atterrissage","The grand gates":"Porte du castrum","Verdant Plume":"plume de sinople"},replaceText:{"--Lyon Passage--":"--Passage du Lyon --","(?<!Command: )Chain Cannon":"Canon automatique","(?<!Command: )Dive Formation":"Attaque groupée","(?<!Command: )Infrared Blast":"Rayonnement thermique","(?<!Command: )Lateral Dive":"Attaque frontale","Accursed Becoming":"Combinaison de sortilège","Aero IV":"Giga Vent","Anti-Warmachina Weaponry":"Attaque antimagitek","Blizzard IV":"Giga Glace","Burst II":"Bouillonnement","Call Beast":"Appel familier","Command: Chain Cannon":"Directive : Salve de canons automatiques","Command: Dive Formation":"Nouvelle directive : Attaque groupée antimatériel","Command: Infrared Blast":"Nouvelle directive : Rayonnement thermique antimatériel","Command: Joint Attack":"Nouvelle directive : Attaque ciblée antimatériel","Command: Lateral Dive":"Nouvelle directive : Attaque frontale antimatériel","Command: Suppressive Formation":"Neutralisation","Curse Of The Fiend":"Sceau magique","Electric Anvil":"Enclume électrique","Energy Generation":"Condensateur d'énergie",Explosion:"Explosion","False Thunder":"Foudre artificielle","(?<!Frigid/)Fervid Pulse":"Pulsation ardente","Fire IV":"Giga Feu",Flare:"Brasier","Frigid/Fervid Pulse":"Pulsation glacial/ardente","Frigid Pulse":"Pulsation glaciale","Heart Of Nature":"Pulsation sismique","Holy IV":"Giga Miracle",Lightburst:"Éclat de lumière","Lightning Shower":"Averse d'éclairs","Magitek Magnetism":"Électroaimant magitek","Magitek Missiles":"Missiles magitek","Magnetic Jolt":"Interférences magnétiques",Meteor:"Météore","Molting Plumage":"Mue de plumage","Mrv Missile":"Missile à tête multiple","Nature's Blood":"Onde fracturante","Nature's Pulse":"Onde brise-terre",Obey:"À l'écoute du maître",Orb:"Orbe",Pentagust:"Pentasouffle","Polar Magnetism":"Aimant à polarité inversée","Pole Shift":"Inversion des pôles","Raging Winds":"Rafales stagnantes",Ready:"Obéis !",Scratch:"Griffade","Shadow Burst":"Salve ténébreuse",Shock:"Décharge électrostatique","Stone IV":"Giga Terre","Surface Missile":"Missiles sol-sol","Swooping Frenzy":"Plongeon frénétique","Taste Of Blood":"Lamentation sanglante","The King's Notice":"Œil torve des conquérants","Thunder IV":"Giga Foudre",Tornado:"Tornade","Twin Agonies":"Double fracassage",Voltstream:"Flux voltaïque","Warped Light":"Artillerie éclair","Water IV":"Giga Eau","Winds' Peak":"Rafales furieuses"}},{locale:"ja",replaceSync:{"Lyon the Beast King would do battle at Majesty's Place":"獣王ライアンは、王者の円壇での戦いを望んでいるようだ","Red Comet":"レッドコメット","Albeleo's Monstrosity":"アルビレオズ・ビースト","Albeleo's Hrodvitnir":"アルビレオズ・フローズヴィトニル","Electric Charge":"雷気","4Th Legion Helldiver":"IVレギオン・ヘルダイバー",Adrammelech:"アドラメレク",Bladesmeet:"剣たちの大広間",Brionac:"ブリューナク",Dawon:"ドゥン",Eaglesight:"荒鷲の広場",Lightsphere:"ライトスフィア","Lyon The Beast King(?! would)":"獣王ライアン","Majesty's Auspice":"円壇の間",Shadowsphere:"シャドウスフィア","The airship landing":"飛空戦艦発着場","The grand gates":"城門","Verdant Plume":"濃緑の羽根"},replaceText:{"--Lyon Passage--":"--ライオンへ行きましょう--","(?<!Command: )Chain Cannon":"チェーンガン","(?<!Command: )Dive Formation":"一斉突撃","(?<!Command: )Infrared Blast":"熱線照射","(?<!Command: )Lateral Dive":"突進攻撃","Accursed Becoming":"魔法合成","Aero IV":"エアロジャ","Anti-Warmachina Weaponry":"対魔導兵器攻撃","Blizzard IV":"ブリザジャ","Burst II":"バースト","Call Beast":"よびだす","Command: Chain Cannon":"発令：チェーンガン斉射","Command: Dive Formation":"発令：対物一斉突撃","Command: Infrared Blast":"発令：対物熱線照射","Command: Joint Attack":"発令：対物集中攻撃","Command: Lateral Dive":"発令：対物突進攻撃","Command: Suppressive Formation":"制圧突撃","Curse Of The Fiend":"魔法印","Electric Anvil":"エレクトリックアンビル","Energy Generation":"エネルギー体生成",Explosion:"爆散","False Thunder":"フォルスサンダー","(?<!/)Fervid Pulse":"ファーヴィッドパルス","Fire IV":"ファイジャ",Flare:"フレア","Frigid Pulse":"フリジッドパルス","Frigid/Fervid Pulse":"フリジッドパルス/ファーヴィッドパルス","Heart Of Nature":"地霊脈","Holy IV":"ホーリジャ",Lightburst:"ライトバースト","Lightning Shower":"ライトニングシャワー","Magitek Magnetism":"魔導マグネット","Magitek Missiles":"魔導ミサイル","Magnetic Jolt":"磁力干渉",Meteor:"メテオ","Molting Plumage":"モルトプルメイジ","Mrv Missile":"多弾頭ミサイル","Nature's Blood":"波導地霊斬","Nature's Pulse":"波導地霊衝",Obey:"しじをきく",Orb:"玉",Pentagust:"ペンタガスト","Polar Magnetism":"転換マグネット","Pole Shift":"磁場転換","Raging Winds":"風烈飛翔流",Ready:"しじをさせろ",Scratch:"スクラッチ","Shadow Burst":"シャドウバースト",Shock:"放電","Stone IV":"ストンジャ","Surface Missile":"対地ミサイル","Swooping Frenzy":"スワープフレンジー","Taste Of Blood":"鬼哭血散斬","The King's Notice":"覇王邪視眼","Thunder IV":"サンダジャ",Tornado:"トルネド","Twin Agonies":"双魔邪王斬",Voltstream:"ボルトストリーム","Warped Light":"閃光砲","Water IV":"ウォタジャ","Winds' Peak":"超級烈風波"}},{locale:"cn",replaceSync:{"Lyon the Beast King would do battle at Majesty's Place":"兽王莱昂似乎很期待在王者圆坛战斗！","Red Comet":"红色彗星","Albeleo's Monstrosity":"阿尔贝雷欧的巨兽","Albeleo's Hrodvitnir":"阿尔贝雷欧的恶狼","Electric Charge":"雷气","4Th Legion Helldiver":"第四军团地狱潜者",Adrammelech:"阿德拉梅里克",Bladesmeet:"群刃大厅",Brionac:"布里欧纳克",Dawon:"达温",Eaglesight:"苍鹰广场",Lightsphere:"光耀晶球","Lyon The Beast King(?! would)":"兽王 莱昂","Majesty's Auspice":"圆坛之间",Shadowsphere:"暗影晶球","The airship landing":"飞空战舰着陆台","The grand gates":"城门","Verdant Plume":"浓绿之羽"},replaceText:{"--Lyon Passage--":"--兽王通道开启--","(?<!Command: )Chain Cannon":"链式机关炮","(?<!Command: )Dive Formation":"一齐突击","(?<!Command: )Infrared Blast":"热线照射","(?<!Command: )Lateral Dive":"突进攻击","Accursed Becoming":"魔法合成","Aero IV":"飙风","Anti-Warmachina Weaponry":"对魔导兵器攻击","Blizzard IV":"冰澈","Burst II":"磁暴","Call Beast":"呼叫","Command: Chain Cannon":"下令：链式机关炮齐射","Command: Dive Formation":"下令：对物一齐突击","Command: Infrared Blast":"下令：对物热线照射","Command: Joint Attack":"下令：对物集中攻击","Command: Lateral Dive":"下令：对物突进攻击","Command: Suppressive Formation":"下令：对人压制突击","Curse Of The Fiend":"魔法印","Electric Anvil":"电砧","Energy Generation":"生成能源体",Explosion:"爆炸","False Thunder":"伪雷","(?<!/)Fervid Pulse":"炙热脉冲","Fire IV":"炽炎",Flare:"核爆","Frigid Pulse":"寒冷脉冲","Frigid/Fervid Pulse":"寒冷脉冲/炙热脉冲","Heart Of Nature":"地灵脉","Holy IV":"极圣",Lightburst:"光爆破","Lightning Shower":"雷光雨","Magitek Magnetism":"魔导磁石","Magitek Missiles":"魔导飞弹","Magnetic Jolt":"磁力干涉",Meteor:"陨石流星","Molting Plumage":"换羽","Mrv Missile":"多弹头飞弹","Nature's Blood":"波导地灵斩","Nature's Pulse":"波导地灵冲",Obey:"服从",Orb:"球",Pentagust:"五向突风","Polar Magnetism":"转换磁石","Pole Shift":"磁场转换","Raging Winds":"风烈飞翔流",Ready:"准备",Scratch:"抓击","Shadow Burst":"暗影爆",Shock:"放电","Stone IV":"崩石","Surface Missile":"对地导弹","Swooping Frenzy":"狂乱猛冲","Taste Of Blood":"鬼哭血散斩","The King's Notice":"霸王邪视眼","Thunder IV":"霹雷",Tornado:"龙卷","Twin Agonies":"双魔邪王斩",Voltstream:"电压流","Warped Light":"闪光炮","Water IV":"骇水","Winds' Peak":"超级烈风波"}},{locale:"tc",replaceSync:{"Lyon the Beast King would do battle at Majesty's Place":"獸王萊昂似乎很期待在王者圓壇戰鬥！","Red Comet":"紅色隕星","Albeleo's Monstrosity":"阿爾貝雷歐的巨獸","Albeleo's Hrodvitnir":"阿爾貝雷歐的惡狼","Electric Charge":"雷氣","4Th Legion Helldiver":"第四軍團地獄潛者",Adrammelech:"阿德拉梅里克",Bladesmeet:"群刃大廳",Brionac:"布里歐納克",Dawon:"達溫",Eaglesight:"蒼鷹廣場",Lightsphere:"光耀晶球","Lyon The Beast King(?! would)":"獸王 萊昂","Majesty's Auspice":"圓壇之間",Shadowsphere:"暗影晶球","The airship landing":"飛空戰艦著陸台","The grand gates":"城門","Verdant Plume":"濃綠之羽"},replaceText:{"--Lyon Passage--":"--獸王通道開啟--","(?<!Command: )Chain Cannon":"鏈式機關砲","(?<!Command: )Dive Formation":"一齊突擊","(?<!Command: )Infrared Blast":"熱線照射","(?<!Command: )Lateral Dive":"突進攻擊","Accursed Becoming":"魔法合成","Aero IV":"超勁風","Anti-Warmachina Weaponry":"對魔導兵器攻擊","Blizzard IV":"超暴雪","Burst II":"爆發技","Call Beast":"呼叫","Command: Chain Cannon":"下令：鏈式機關砲齊射","Command: Dive Formation":"下令：對物一齊突擊","Command: Infrared Blast":"下令：對物熱線照射","Command: Joint Attack":"下令：對物集中攻擊","Command: Lateral Dive":"下令：對物突進攻擊","Command: Suppressive Formation":"下令：對人壓制突擊","Curse Of The Fiend":"魔法印","Electric Anvil":"電砧","Energy Generation":"生成能源體",Explosion:"爆炸","False Thunder":"偽雷","(?<!/)Fervid Pulse":"炙熱脈衝","Fire IV":"超火焰",Flare:"火光","Frigid Pulse":"寒冷脈衝","Frigid/Fervid Pulse":"寒冷脈衝/炙熱脈衝","Heart Of Nature":"地靈脈","Holy IV":"極聖",Lightburst:"光爆破","Lightning Shower":"雷光雨","Magitek Magnetism":"魔導磁石","Magitek Missiles":"魔導飛彈","Magnetic Jolt":"磁力干涉",Meteor:"隕石流星","Molting Plumage":"換羽","Mrv Missile":"多彈頭飛彈","Nature's Blood":"波導地靈斬","Nature's Pulse":"波導地靈衝",Obey:"服從",Orb:"球",Pentagust:"五向突風","Polar Magnetism":"轉換磁石","Pole Shift":"磁場轉換","Raging Winds":"風烈飛翔流",Ready:"準備",Scratch:"抓擊","Shadow Burst":"暗影爆",Shock:"放電","Stone IV":"超巨岩","Surface Missile":"對地導彈","Swooping Frenzy":"狂亂猛衝","Taste Of Blood":"鬼哭血散斬","The King's Notice":"霸王邪視眼","Thunder IV":"超雷電",Tornado:"龍捲風","Twin Agonies":"雙魔邪王斬",Voltstream:"電壓流","Warped Light":"閃光砲","Water IV":"ウォタジャ","Winds' Peak":"超級烈風波"}},{locale:"ko",replaceSync:{"Lyon the Beast King would do battle at Majesty's Place":"마수왕 라이언이 왕의 단상에서 싸우려고 합니다!","Red Comet":"붉은 혜성","Albeleo's Monstrosity":"알비레오의 야수","Albeleo's Hrodvitnir":"알비레오의 흐로드비트니르","Electric Charge":"번개기운","4Th Legion Helldiver":"IV군단 헬다이버",Adrammelech:"아드람멜렉",Bladesmeet:"검들의 대광장",Brionac:"브류나크",Dawon:"다우언",Eaglesight:"독수리 광장",Lightsphere:"빛 구체","Lyon The Beast King(?! would)":"마수왕 라이언","Majesty's Auspice":"단상",Shadowsphere:"그림자 구체","The airship landing":"골드 소서 비공정 승강장","The grand gates":"성문","Verdant Plume":"진녹색 날개"},replaceText:{"--Lyon Passage--":"--라이언 포탈 개방--","(?<!Command: )Chain Cannon":"기관총 일제 발사","(?<!Command: )Dive Formation":"대물 일제 돌격","(?<!Command: )Infrared Blast":"대물 열선","(?<!Command: )Lateral Dive":"대물 돌진 공격","Accursed Becoming":"마법 합성","Aero IV":"에어로쟈","Anti-Warmachina Weaponry":"마도 병기 대응 공격","Blizzard IV":"블리자쟈","Burst II":"버스트","Call Beast":"부르기","Command: Chain Cannon":"지령: 기관총 일제 발사","Command: Dive Formation":"지령: 대물 일제 돌격","Command: Infrared Blast":"지령: 대물 열선","Command: Joint Attack":"지령: 대물 집중 공격","Command: Lateral Dive":"지령: 대물 돌진 공격","Command: Suppressive Formation":"대인 제압 돌격","Curse Of The Fiend":"마법인","Electric Anvil":"전기 모루","Energy Generation":"에너지 구체 생성",Explosion:"폭산","False Thunder":"인공 번개","Frigid(?! )":"냉랭한","Fervid Pulse":"열렬한 고동","Fire IV":"파이쟈",Flare:"플레어","Frigid Pulse":"냉랭한 고동","Heart Of Nature":"지령맥","Holy IV":"홀리쟈",Lightburst:"빛 분출","Lightning Shower":"번개 세례","Magitek Magnetism":"마도 자석","Magitek Missiles":"마도 미사일","Magnetic Jolt":"자력 간섭",Meteor:"메테오","Molting Plumage":"털갈이","Mrv Missile":"다탄두 미사일","Nature's Blood":"파도지령참","Nature's Pulse":"파도지령충",Obey:"명령 따르기",Orb:"구슬",Pentagust:"다섯 갈래 돌풍","Polar Magnetism":"자석 변환","Pole Shift":"자기장 전환","Raging Winds":"풍렬비상류",Ready:"명령하기",Scratch:"생채기","Shadow Burst":"그림자 폭발",Shock:"방전","Stone IV":"스톤쟈","Surface Missile":"대지 미사일","Swooping Frenzy":"광란의 급강하","Taste Of Blood":"귀곡혈산참","The King's Notice":"패왕사시안","Thunder IV":"선더쟈",Tornado:"토네이도","Twin Agonies":"쌍마사왕참",Voltstream:"번개 급류","Warped Light":"섬광포","Water IV":"워터쟈","Winds' Peak":"초급렬풍파"}}]},bozjan_southern_front_default=triggerSet;__add("05-shb/eureka/bozjan_southern_front.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "80000014", data0: "00" } window 0,100000 jump 0
0.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,100000 jump 0
1000.0 "--sync--" ActorControl { command: "80000014", data0: "1D4" } window 100000,0
2000.0 "--sync--" ActorControl { command: "80000014", data0: "1CC" } window 100000,0
3000.0 "--sync--" ActorControl { command: "80000014", data0: "1D0" } window 100000,0
4000.0 "--sync--" ActorControl { command: "80000014", data0: "1D2" } window 100000,0
5000.0 "--sync--" ActorControl { command: "80000014", data0: "1CD" } window 100000,0
6000.0 "--sync--" ActorControl { command: "80000014", data0: "1D5" } window 100000,0
7000.0 "--sync--" ActorControl { command: "80000014", data0: "1CA" } window 100000,0
8000.0 "--sync--" ActorControl { command: "80000014", data0: "1DB" } window 100000,0
9000.0 "--sync--" ActorControl { command: "80000014", data0: "1D6" } window 100000,0
10000.0 "--sync--" ActorControl { command: "80000014", data0: "1D1" } window 100000,0
11000.0 "--sync--" ActorControl { command: "80000014", data0: "1CE" } window 100000,0
12000.0 "--sync--" ActorControl { command: "80000014", data0: "1D3" } window 100000,0
13000.0 "--sync--" ActorControl { command: "80000014", data0: "1CB" } window 100000,0
14000.0 "--sync--" ActorControl { command: "80000014", data0: "1DF" } window 100000,0
15000.0 "--sync--" ActorControl { command: "80000014", data0: "1DC" } window 100000,0
20000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "DD9" } window 100000,0
20000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "DD8" } window 100000,0
20014.7 "Electric Anvil" Ability { id: "51DC", source: "Brionac" }
20026.8 "False Thunder" Ability { id: "51C[EF]", source: "Brionac" }
20035.0 "Anti-Warmachina Weaponry" Ability { id: "51CD", source: "Brionac" }
20135.0 "--sync--" StartsUsing { id: "53C4", source: "Brionac" } window 100,50
20139.0 "Lightning Shower" Ability { id: "53C4", source: "Brionac" }
20146.1 "Energy Generation" Ability { id: "51D0", source: "Brionac" }
20158.2 "Lightburst" Ability { id: "51D1", source: "Lightsphere" }
20171.2 "False Thunder" Ability { id: "51C[EF]", source: "Brionac" }
20177.3 "Energy Generation" Ability { id: "51D0", source: "Brionac" }
20189.5 "Shadow Burst" Ability { id: "51D2", source: "Shadowsphere" }
20203.5 "Electric Anvil" Ability { id: "51DC", source: "Brionac" }
20218.8 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20222.8 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20226.9 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20230.9 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20238.8 "Energy Generation" Ability { id: "51D0", source: "Brionac" }
20250.9 "Pole Shift" Ability { id: "51D3", source: "Brionac" }
20254.9 "Shadow Burst" Ability { id: "51D2", source: "Shadowsphere" }
20254.9 "Lightburst" Ability { id: "51D1", source: "Lightsphere" }
20263.2 "Anti-Warmachina Weaponry" Ability { id: "51CD", source: "Brionac" }
20363.2 "--sync--" StartsUsing { id: "53C4", source: "Brionac" } window 100,50
20367.2 "Lightning Shower" Ability { id: "53C4", source: "Brionac" }
20374.3 "Energy Generation" Ability { id: "51D0", source: "Brionac" }
20384.4 "Magitek Magnetism" Ability { id: "51D5", source: "Brionac" }
20388.6 "Magnetic Jolt" Ability { id: "51D7", source: "Brionac" }
20389.4 "Lightburst" Ability { id: "51D1", source: "Lightsphere" }
20389.4 "Shadow Burst" Ability { id: "51D2", source: "Shadowsphere" }
20399.6 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20403.6 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20407.7 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20411.7 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20418.6 "False Thunder" Ability { id: "51CF", source: "Brionac" }
20427.9 "Anti-Warmachina Weaponry" Ability { id: "51CD", source: "Brionac" }
20527.9 "--sync--" StartsUsing { id: "51DC", source: "Brionac" } window 100,50
20531.9 "Electric Anvil" Ability { id: "51DC", source: "Brionac" }
20539.0 "Energy Generation" Ability { id: "51D0", source: "Brionac" }
20549.1 "Polar Magnetism" Ability { id: "51D9", source: "Brionac" }
20554.2 "Shadow Burst" Ability { id: "51D2", source: "Shadowsphere" }
20554.2 "Lightburst" Ability { id: "51D1", source: "Lightsphere" }
20565.4 "Energy Generation" Ability { id: "51D0", source: "Brionac" }
20565.4 "Voltstream" Ability { id: "51DB", source: "Brionac" }
20022.2 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
20036.9 "Mrv Missile" #Ability { id: "51FD", source: "4Th Legion Helldiver" }
30022.2 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30036.9 "Mrv Missile" Ability { id: "51FD", source: "4Th Legion Helldiver" } window 50,50
30049.1 "Command: Lateral Dive" Ability { id: "51EA", source: "4Th Legion Helldiver" }
30057.1 "Lateral Dive" Ability { id: "51EB", source: "4Th Legion Helldiver" }
30065.3 "Command: Suppressive Formation" Ability { id: "51F5", source: "4Th Legion Helldiver" }
30073.3 "Command: Suppressive Formation" Ability { id: "51F6", source: "4Th Legion Helldiver" }
30082.6 "Magitek Missiles" Ability { id: "51FE", source: "4Th Legion Helldiver" }
30097.8 "Command: Infrared Blast" Ability { id: "51EC", source: "4Th Legion Helldiver" }
30102.4 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30106.4 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30110.4 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30114.4 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30134.1 "Command: Chain Cannon" Ability { id: "51FB", source: "4Th Legion Helldiver" }
30138.9 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30140.8 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30142.9 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30144.9 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30153.4 "Magitek Missiles" Ability { id: "51FE", source: "4Th Legion Helldiver" } window 15,15
30167.6 "Command: Dive Formation" Ability { id: "51EF", source: "4Th Legion Helldiver" }
30179.6 "Dive Formation" Ability { id: "51F0", source: "4Th Legion Helldiver" }
30183.6 "Dive Formation" Ability { id: "51F0", source: "4Th Legion Helldiver" }
30187.6 "Dive Formation" Ability { id: "51F0", source: "4Th Legion Helldiver" }
30197.8 "Command: Lateral Dive" Ability { id: "51EA", source: "4Th Legion Helldiver" }
30203.9 "Command: Suppressive Formation" Ability { id: "51F5", source: "4Th Legion Helldiver" }
30205.8 "Lateral Dive" Ability { id: "51EB", source: "4Th Legion Helldiver" }
30209.8 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30211.9 "Command: Suppressive Formation" Ability { id: "51F6", source: "4Th Legion Helldiver" }
30232.6 "Magitek Missiles" Ability { id: "51FE", source: "4Th Legion Helldiver" }
30246.8 "Command: Joint Attack" Ability { id: "51F2", source: "4Th Legion Helldiver" }
30255.0 "Command: Infrared Blast" Ability { id: "51EC", source: "4Th Legion Helldiver" }
30259.6 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30263.6 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30265.3 "Surface Missile" Ability { id: "51F8", source: "4Th Legion Helldiver" }
30267.7 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30270.4 "Surface Missile" Ability { id: "51F8", source: "4Th Legion Helldiver" }
30271.6 "Infrared Blast" Ability { id: "51EE", source: "4Th Legion Helldiver" }
30278.2 "Command: Chain Cannon" Ability { id: "51FB", source: "4Th Legion Helldiver" }
30282.8 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30284.3 "Command: Suppressive Formation" Ability { id: "51F5", source: "4Th Legion Helldiver" }
30284.9 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30286.8 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30288.9 "Chain Cannon" duration 6.5 #Ability { id: "51F9", source: "4Th Legion Helldiver" }
30292.3 "Command: Suppressive Formation" Ability { id: "51F6", source: "4Th Legion Helldiver" }
40000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "DD5" } window 100000,0
50000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "DDA" } window 100000,0
50014.3 "Holy IV" Ability { id: "4F96", source: "Adrammelech" }
50021.8 "Curse Of The Fiend" Ability { id: "4F7A", source: "Adrammelech" }
50028.9 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50036.1 "Water IV" Ability { id: "53D8", source: "Adrammelech" }
50044.4 "Curse Of The Fiend" Ability { id: "4F7A", source: "Adrammelech" }
50051.5 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50058.7 "Fire IV/Blizzard IV" Ability { id: "545[AD]", source: "Adrammelech" }
50067.0 "Curse Of The Fiend" Ability { id: "4F7A", source: "Adrammelech" }
50074.1 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50081.3 "Stone IV/Aero IV/Thunder IV" Ability { id: "4F(7F|80|81)", source: "Adrammelech" }
50091.4 "Burst II" Ability { id: "4F8A", source: "Adrammelech" }
50102.5 "Warped Light" Ability { id: "4F8C", source: "Adrammelech" }
50105.5 "Shock" Ability { id: "4F8E", source: "Adrammelech" }
50116.0 "Curse Of The Fiend" Ability { id: "4F7A", source: "Adrammelech" }
50123.1 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50130.3 "Orb 1" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50132.1 "Orb 2" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50144.3 "Tornado" Ability { id: "4F8F", source: "Adrammelech" }
50151.4 "Flare" Ability { id: "4F95", source: "Adrammelech" }
50160.5 "Holy IV" Ability { id: "4F96", source: "Adrammelech" }
50168.7 "Meteor" Ability { id: "4F92", source: "Adrammelech" } duration 20.7
50194.3 "--sync--" StartsUsing { id: "4F7A", source: "Adrammelech" } window 70,20
50197.3 "Curse Of The Fiend" Ability { id: "4F7A", source: "Adrammelech" }
50204.4 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50211.6 "Orb 1" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50213.4 "Orb 2" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50213.5 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50220.7 "Orb 3" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50222.5 "Orb 4" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50230.7 "Flare" Ability { id: "4F95", source: "Adrammelech" }
50237.8 "Tornado" Ability { id: "4F8F", source: "Adrammelech" }
50244.9 "Meteor" Ability { id: "4F92", source: "Adrammelech" } duration 20.7
50262.6 "Burst II" Ability { id: "4F8A", source: "Adrammelech" }
50273.8 "Warped Light" Ability { id: "4F8C", source: "Adrammelech" }
50276.8 "Shock" Ability { id: "4F8E", source: "Adrammelech" }
50288.0 "Holy IV" Ability { id: "4F96", source: "Adrammelech" }
50295.1 "Holy IV" Ability { id: "4F96", source: "Adrammelech" }
50304.2 "Flare" Ability { id: "4F95", source: "Adrammelech" }
50316.7 "Curse Of The Fiend" Ability { id: "4F7A", source: "Adrammelech" }
50323.8 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50331.0 "Orb 1" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50332.8 "Orb 2" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50332.9 "Accursed Becoming" Ability { id: "4F7B", source: "Adrammelech" }
50340.1 "Orb 3" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50341.9 "Orb 4" #Ability { id: ["504D", "504A", "4F7D", "4F8[5-7]"], source: "Adrammelech" }
50350.1 "Flare" Ability { id: "4F95", source: "Adrammelech" }
50357.2 "Tornado" Ability { id: "4F8F", source: "Adrammelech" } window 100,100 jump 50237.8
50364.3 "Meteor"
50382.0 "Burst II"
50385.0 "Meteor"
50393.2 "Warped Light"
50396.2 "Shock"
50407.4 "Holy IV"
50414.5 "Holy IV"
50423.6 "Flare"
60000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "DDB" } window 100000,0
60014.3 "Molting Plumage" Ability { id: "517A", source: "Dawon" }
60025.9 "Explosion" Ability { id: "5182", source: "Verdant Plume" }
60033.5 "Scratch" Ability { id: "517B", source: "Dawon" }
60042.1 "Fervid Pulse" Ability { id: "5179", source: "Dawon" }
60050.6 "Swooping Frenzy" Ability { id: "5175", source: "Dawon" }
60058.4 "Frigid Pulse" Ability { id: "5178", source: "Dawon" }
60067.9 "Ready x3" duration 4.1 #Ability { id: "5191", source: "Lyon The Beast King" }
60074.9 "Obey" Ability { id: "517C", source: "Dawon" }
60077.0 "Swooping Frenzy" Ability { id: "517E", source: "Dawon" }
60079.8 "Frigid Pulse/Fervid Pulse" Ability { id: "51(7F|80)", source: "Dawon" }
60082.2 "Swooping Frenzy" Ability { id: "517E", source: "Dawon" }
60085.0 "Frigid Pulse/Fervid Pulse" Ability { id: "51(7F|80)", source: "Dawon" }
60087.4 "Swooping Frenzy" Ability { id: "517E", source: "Dawon" }
60090.2 "Frigid Pulse/Fervid Pulse" Ability { id: "51(7F|80)", source: "Dawon" }
60101.6 "Call Beast" Ability { id: "5192", source: "Lyon The Beast King" }
60107.6 "Molting Plumage" Ability { id: "517A", source: "Dawon" }
60119.2 "Explosion" Ability { id: "5182", source: "Verdant Plume" }
60128.9 "Pentagust" Ability { id: "5176", source: "Dawon" }
60139.6 "Scratch" Ability { id: "517B", source: "Dawon" }
60153.6 "--Lyon Passage--" # ??? double check this timing
60166.5 "Raging Winds" Ability { id: "5164", source: "Lyon The Beast King" } window 100,20
60172.6 "Winds' Peak" Ability { id: "516F", source: "Lyon The Beast King" }
60183.8 "Heart Of Nature" Ability { id: "515E", source: "Lyon The Beast King" }
60188.8 "Nature's Pulse" Ability { id: "5161", source: "Lyon The Beast King" }
60190.3 "Nature's Pulse" Ability { id: "5162", source: "Lyon The Beast King" }
60191.8 "Nature's Pulse" Ability { id: "5163", source: "Lyon The Beast King" }
60198.0 "Taste Of Blood" Ability { id: "5173", source: "Lyon The Beast King" }
60210.2 "Heart Of Nature" Ability { id: "515E", source: "Lyon The Beast King" } duration 6.6
60218.2 "Nature's Blood" Ability { id: "515F", source: "Lyon The Beast King" }
60218.3 "Winds' Peak" Ability { id: "516F", source: "Lyon The Beast King" }
60228.4 "Twin Agonies" Ability { id: "5174", source: "Lyon The Beast King" }
60241.6 "Heart Of Nature" Ability { id: "515E", source: "Lyon The Beast King" } duration 6.6
60248.7 "The King's Notice" Ability { id: "516E", source: "Lyon The Beast King" }
60249.6 "Nature's Blood" Ability { id: "515F", source: "Lyon The Beast King" }
60256.6 "Taste Of Blood" Ability { id: "5173", source: "Lyon The Beast King" }
60275.7 "Raging Winds Enrage" #Ability { id: "5164", source: "Lyon The Beast King" }
61000.0 "--sync--" StartsUsing { id: "517D", source: "Dawon" } window 1000,0
61002.0 "Ready x4" duration 6.1 #Ability { id: "5191", source: "Lyon The Beast King" }
61012.0 "Obey" Ability { id: "517D", source: "Dawon" }
61014.1 "Swooping Frenzy" Ability { id: "517E", source: "Dawon" }
61016.9 "Frigid/Fervid Pulse" Ability { id: "51(7F|80)", source: "Dawon" }
61019.3 "Swooping Frenzy" Ability { id: "517E", source: "Dawon" }
61022.1 "Frigid/Fervid Pulse" Ability { id: "51(7F|80)", source: "Dawon" }
61024.5 "Swooping Frenzy" Ability { id: "517E", source: "Dawon" }
61027.3 "Frigid/Fervid Pulse" Ability { id: "51(7F|80)", source: "Dawon" }
61029.7 "Swooping Frenzy" Ability { id: "517E", source: "Dawon" }
61032.5 "Frigid/Fervid Pulse" Ability { id: "51(7F|80)", source: "Dawon" }
61042.9 "Call Beast" Ability { id: "5192", source: "Lyon The Beast King" }
61048.9 "Molting Plumage" Ability { id: "517A", source: "Dawon" }
61060.5 "Explosion" Ability { id: "5182", source: "Verdant Plume" }
61070.0 "Swooping Frenzy" Ability { id: "5175", source: "Dawon" }
61075.8 "Pentagust" Ability { id: "5176", source: "Dawon" }
61087.5 "Scratch" Ability { id: "517B", source: "Dawon" }
61100.7 "Ready x4" duration 6.1 #Ability { id: "5191", source: "Lyon The Beast King" }
61110.7 "Obey" Ability { id: "517D", source: "Dawon" } window 90,90 jump 61012
61112.8 "Swooping Frenzy"
61115.6 "Frigid/Fervid Pulse"
61118.0 "Swooping Frenzy"
61120.8 "Frigid/Fervid Pulse"
61123.2 "Swooping Frenzy"
61126.0 "Frigid/Fervid Pulse"
61128.4 "Swooping Frenzy"
61131.2 "Frigid/Fervid Pulse"`);__add("05-shb/eureka/bozjan_southern_front.ts",bozjan_southern_front_default);})();
