(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var sharedOutputStrings={fire:{en:"Stop",de:"Stopp",fr:"Stop",ja:"動かない",cn:"停停停",ko:"멈추기",tc:"停停停"},blizzard:{en:"Move",de:"Bewegen",fr:"Bougez",ja:"動け",cn:"动动动",ko:"움직이기",tc:"動動動"},holy:{en:"Stack",de:"Stacken",fr:"Packez-vous",ja:"スタック",cn:"集合",ko:"쉐어",tc:"集合"},stone:{en:"Protean",de:"Himmelsrichtungen",fr:"Positions",ja:"散開",cn:"八方分散",ko:"위치 산개",tc:"八方分散"}},imbuedOutputStrings={...sharedOutputStrings,swordIn:outputs_default.in,swordOut:{en:"Out",de:"Raus",fr:"Exterieur",ja:"外へ",cn:"远离",ko:"밖으로",tc:"遠離"}},quintupleOutputStrings={...sharedOutputStrings,flash:{en:"Look Away",de:"Wegschauen",fr:"Regardez ailleurs",ja:"見ない",cn:"背对",ko:"뒤돌기",tc:"背對"}},triggerSet={id:"TheSeatOfSacrificeExtreme",zoneId:zone_id_default.TheSeatOfSacrificeExtreme,timelineFile:"wol-ex.txt",timelineTriggers:[{id:"WOLEx Limit Break",regex:/Limit Break/,beforeSeconds:8,alertText:(data,_matches,output)=>{let num=data.limitBreak;switch(delete data.limitBreak,num){case 1:return output.limitBreak1();case 2:return output.limitBreak2();case 3:return output.limitBreak3()}},outputStrings:{limitBreak1:{en:"role positions",de:"Rollenposition",fr:"Positions par rôle",ja:"ロール特定位置へ",cn:"职能三刀站位",ko:"직업군별 위치로",tc:"職能站位"},limitBreak2:{en:"healer stacks",de:"Heiler stacks",fr:"Packages sur les healers",ja:"ヒーラーと集合",cn:"双奶分组分摊",ko:"좌우 산개",tc:"雙補分組分攤"},limitBreak3:{en:"meteor",de:"Meteor",fr:"Météore",ja:"メテオ",cn:"陨石",ko:"메테오",tc:"隕石"}}}],triggers:[{id:"WOLEx Terror Unleashed",type:"Ability",netRegex:{source:"Warrior Of Light",id:"4F09",capture:!1},condition:data=>data.role==="healer"||data.job==="BLU",suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Heal All to Full",de:"Alle vollheilen",fr:"Soignez tout le monde complètement",ja:"全員のHPを満タンに！",cn:"奶满全队",ko:"전원 체력 풀피로",tc:"補滿全隊"}}},{id:"WOLEx Bait Confiteor",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F43",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Confiteor",de:"Confiteor ködern",fr:"Attirez les zones au sol",ja:"ソーレムコンフィテオル",cn:"诱导庄严悔罪",ko:"장판 유도하기",tc:"誘導莊嚴悔罪"}}},{id:"WOLEx To The Limit",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F3[456]"},run:(data,matches)=>{matches.id==="4F34"&&(data.limitBreak=1),matches.id==="4F35"&&(data.limitBreak=2),matches.id==="4F36"&&(data.limitBreak=3)}},{id:"WOLEx Absolute Stone III",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F2C",capture:!1},infoText:(_data,_matches,output)=>output.stone(),outputStrings:{stone:imbuedOutputStrings.stone}},{id:"WOLEx Imbued Absolute Fire III",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF3",capture:!1},run:data=>{data.imbued??(data.imbued=[]),data.imbued.push("fire")}},{id:"WOLEx Imbued Absolute Blizzard III",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF4",capture:!1},run:data=>{data.imbued??(data.imbued=[]),data.imbued.push("blizzard")}},{id:"WOLEx Imbued Absolute Holy",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF5",capture:!1},run:data=>{data.imbued??(data.imbued=[]),data.imbued.push("holy")}},{id:"WOLEx Imbued Absolute Stone III",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF6",capture:!1},run:data=>{data.imbued??(data.imbued=[]),data.imbued.push("stone")}},{id:"WOLEx Imbued Coruscance In",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F4A",capture:!1},preRun:data=>{data.imbued??(data.imbued=[]),data.imbued.push("swordIn")},alertText:(data,_matches,output)=>{let msg=data.imbued?.map(key=>output[key]())?.join(" + ");return delete data.imbued,msg},outputStrings:imbuedOutputStrings},{id:"WOLEx Imbued Coruscance Out",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F49",capture:!1},preRun:data=>{data.imbued??(data.imbued=[]),data.imbued.push("swordOut")},alertText:(data,_matches,output)=>{let msg=data.imbued?.map(key=>output[key]())?.join(" + ");return delete data.imbued,msg},outputStrings:imbuedOutputStrings},{id:"WOLEx The Bitter End",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F0A"},response:Responses.tankBusterSwap()},{id:"WOLEx Summon Wyrm",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F41",capture:!1},delaySeconds:6,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Avoid Wyrm Dash",de:"Wyrm-Ansturm ausweichen",fr:"Évitez la charge du Wyrm",ja:"竜を避ける",cn:"躲避巴哈冲锋",ko:"용 돌진 피하기",tc:"躲避巴哈衝鋒"}}},{id:"WOLEx Absolute Flash",type:"HeadMarker",netRegex:{id:"00B3"},suppressSeconds:5,response:Responses.lookAwayFromTarget()},{id:"WOLEx Elddragon Dive",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F0B",capture:!1},response:Responses.aoe()},{id:"WOLEx Add Phase",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"5151",capture:!1},run:data=>data.isAddPhase=!0},{id:"WOLEx Fatal Cleave / Blade Of Shadow",type:"StartsUsing",netRegex:{source:["Spectral Warrior","Spectral Dark Knight"],id:"515[47]",capture:!1},suppressSeconds:2,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.tankBusters}},{id:"WOLEx Berserk / Deep Darkside",type:"StartsUsing",netRegex:{source:["Spectral Warrior","Spectral Dark Knight"],id:"515[68]",capture:!1},condition:data=>data.CanSilence(),suppressSeconds:2,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Interrupt",de:"Unterbreche",fr:"Interrompez",ja:"沈黙",cn:"插言",ko:"기술 시전 끊기",tc:"插言"}}},{id:"WOLEx Adds Deluge of Death Marker",type:"HeadMarker",netRegex:{id:"0057"},condition:(data,matches)=>!data.ultimateSeen&&data.me===matches.target,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Flare on YOU",de:"Flare auf DIR",fr:"Brasier sur VOUS",ja:"自分にフレア",cn:"核爆点名",ko:"플레어 대상자",tc:"核爆點名"}}},{id:"WOLEx Spectral Egi Flare Breath",type:"Tether",netRegex:{source:"Spectral Egi",id:"0054"},condition:conditions_default.targetIsYou(),suppressSeconds:4,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Point Tether Out",de:"Verbindung nach draußen richten",fr:"Pointez le lien vers l'extérieur",ja:"線を外に引く",cn:"连线拉向场外",ko:"선 연결 바깥으로 빼기",tc:"連線拉向場外"}}},{id:"WOLEx Ultimate Crossover",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"5152",capture:!1},delaySeconds:4,alarmText:(data,_matches,output)=>{if(data.role==="tank"||data.job==="BLU")return output.text()},run:data=>{data.isAddPhase=!1,data.ultimateSeen=!0},outputStrings:{text:{en:"TANK LB!!",de:"TANK LB!!",fr:"LB TANK !!",ja:"タンクLB!!",cn:"坦克LB！！",ko:"탱리밋!!",tc:"坦克LB!!"}}},{id:"WOLEx Spectral Black Mage / White Mage",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F37",capture:!1},condition:data=>data.ultimateSeen&&!data.calledSpectral,preRun:data=>data.calledSpectral=!0,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Black Mage + White Mage",de:"Schwarzmagier + Weißmagier",fr:"Mage noir + Mage blanc",ja:"黒魔導士 + 白魔導士",cn:"黑魔法师 + 白魔法师",ko:"흑마도사 + 백마도사",tc:"黑魔法師 + 白魔法師"}}},{id:"WOLEx Summoner / Warrior",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF[34]",capture:!1},condition:data=>data.ultimateSeen&&!data.calledSpectral,preRun:data=>data.calledSpectral=!0,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Summoner + Warrior",de:"Beschwörer + Krieger",fr:"Invocateur + Guerrier",ja:"召喚師 + 戦士",cn:"召唤师 + 战士",ko:"소환사 + 전사",tc:"召喚師 + 戰士"}}},{id:"WOLEx Spectral Bard / Dark Knight",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4F3[456]",capture:!1},condition:data=>data.ultimateSeen&&!data.calledSpectral,preRun:data=>data.calledSpectral=!0,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dark Knight + Bard",de:"Dunkelritter + Barde",fr:"Chevalier noir + Barde",ja:"暗黒騎士 + 吟遊詩人",cn:"暗黑骑士 + 吟游诗人",ko:"암흑기사 + 음유시인",tc:"暗黑騎士 + 吟遊詩人"}}},{id:"WOLEx Spectral Ninja",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF[56]",capture:!1},condition:data=>data.ultimateSeen&&!data.calledSpectral,preRun:data=>data.calledSpectral=!0,alertText:(_data,_matches,output)=>output.text(),run:data=>data.ninja=!0,outputStrings:{text:{en:"Ninja",de:"Ninja",fr:"Ninja",ja:"忍者",cn:"忍者",ko:"닌자",tc:"忍者"}}},{id:"WOLEx Spectral Tell Cleanup",type:"Ability",netRegex:{source:"Warrior Of Light",id:"4F45",capture:!1},run:data=>data.calledSpectral=!1},{id:"WOLEx Spectral Ninja Cleanup",type:"StartsUsing",netRegex:{source:["Warrior Of Light","Spectral Ninja"],id:"4EFD",capture:!1},delaySeconds:30,run:data=>delete data.ninja},{id:"WOLEx Suiton: San",type:"StartsUsing",netRegex:{source:["Warrior Of Light","Spectral Ninja"],id:"4EFD",capture:!1},delaySeconds:7,response:Responses.knockback()},{id:"WOLEx Katon: San",type:"HeadMarker",netRegex:{id:"00A1",capture:!1},condition:data=>data.ultimateSeen&&data.ninja||data.isAddPhase,suppressSeconds:2,response:Responses.stackMarker()},{id:"WOLEx Perfect Decimation",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Warrior Cleave on YOU",de:"Krieger Cleave auf DIR",fr:"Cleave du Guerrier sur VOUS",ja:"自分に戦士の範囲攻撃",cn:"战士扇形点名",ko:"전사 범위 공격 대상자",tc:"戰士扇形點名"}}},{id:"WOLEx Brimstone Earth",type:"HeadMarker",netRegex:{id:"0067"},condition:conditions_default.targetIsYou(),alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Puddle on YOU",de:"Fläche auf DIR",fr:"Zone au sol sur VOUS",ja:"自分に水溜り",cn:"扩散AOE点名",ko:"장판 대상자",tc:"擴散AOE點名"}}},{id:"WOLEx Deluge of Death Marker",type:"HeadMarker",netRegex:{id:"0057"},condition:(data,matches)=>data.ultimateSeen&&data.me===matches.target,alarmText:(_data,_matches,output)=>output.text(),run:data=>data.deluge=!0,outputStrings:{text:{en:"Flare on YOU",de:"Flare auf DIR",fr:"Brasier sur VOUS",ja:"自分にフレア",cn:"核爆点名",ko:"플레어 대상자",tc:"核爆點名"}}},{id:"WOLEx Absolute Holy",type:"HeadMarker",netRegex:{id:"00A1"},condition:data=>!data.ninja&&!data.isAddPhase,delaySeconds:(data,matches)=>matches.target!==data.me?.4:0,alertText:(data,matches,output)=>{if(matches.target===data.me)return output.stackOnYou?.();if(!data.deluge)return output.stackOnTarget?.({player:data.party.member(matches.target)})},outputStrings:{stackOnYou:outputs_default.stackOnYou,stackOnTarget:outputs_default.stackOnPlayer}},{id:"WOLEx Coruscant Saber Out",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF1",capture:!1},response:Responses.getOut()},{id:"WOLEx Coruscant Saber In",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EF2",capture:!1},response:Responses.getIn()},{id:"WOLEx Quintuplecast",type:"StartsUsing",netRegex:{source:"Warrior Of Light",id:"4EEF",capture:!1},run:data=>{data.quintuplecasting=!0,data.quintuplecasts=[]}},{id:"WOLEx Quintuplecast List",type:"Ability",netRegex:{source:"Warrior Of Light",id:"4EEF",capture:!1},durationSeconds:18.5,infoText:(data,_matches,output)=>data.quintuplecasts?.map(key=>output[key]())?.join(" > "),tts:null,outputStrings:quintupleOutputStrings},{id:"WOLEx Quintuplecast Individual",type:"Ability",netRegex:{source:"Warrior Of Light",id:["4EEF","4EF0"],capture:!1},durationSeconds:3,alertText:(data,_matches,output)=>{let next=data.quintuplecasts?.shift();if(next!==void 0)return output[next]()},outputStrings:quintupleOutputStrings},{id:"WOLEx Quintuplecast Blizzard",type:"HeadMarker",netRegex:{id:"00E2",capture:!1},condition:data=>data.quintuplecasting,durationSeconds:2,suppressSeconds:5,infoText:(_data,_matches,output)=>`(${output.blizzard().toLowerCase()})`,run:data=>data.quintuplecasts?.push("blizzard"),outputStrings:{blizzard:quintupleOutputStrings.blizzard}},{id:"WOLEx Quintuplecast Holy",type:"HeadMarker",netRegex:{id:"00DD",capture:!1},condition:data=>data.quintuplecasting,durationSeconds:2,suppressSeconds:5,infoText:(_data,_matches,output)=>`(${output.holy().toLowerCase()})`,run:data=>data.quintuplecasts?.push("holy"),outputStrings:{holy:quintupleOutputStrings.holy}},{id:"WOLEx Quintuplecast Stone",type:"HeadMarker",netRegex:{id:"00DE",capture:!1},condition:data=>data.quintuplecasting,durationSeconds:2,suppressSeconds:5,infoText:(_data,_matches,output)=>`(${output.stone().toLowerCase()})`,run:data=>data.quintuplecasts?.push("stone"),outputStrings:{stone:quintupleOutputStrings.stone}},{id:"WOLEx Quintuplecast Fire",type:"HeadMarker",netRegex:{id:"00E4",capture:!1},condition:data=>data.quintuplecasting,durationSeconds:2,suppressSeconds:5,infoText:(_data,_matches,output)=>`(${output.fire().toLowerCase()})`,run:data=>data.quintuplecasts?.push("fire"),outputStrings:{fire:quintupleOutputStrings.fire}},{id:"WOLEx Quintuplecast Flash",type:"HeadMarker",netRegex:{id:"00DF",capture:!1},condition:data=>data.quintuplecasting,durationSeconds:2,suppressSeconds:5,infoText:(_data,_matches,output)=>`(${output.flash().toLowerCase()})`,run:data=>data.quintuplecasts?.push("flash"),outputStrings:{flash:quintupleOutputStrings.flash}}],timelineReplace:[{locale:"de",replaceSync:{"Spectral Ninja":"Phantom-Ninja","Warrior Of Light":"Krieger des Lichts","Spectral Dark Knight":"Phantom-Dunkelritter","Spectral Warrior":"Phantom-Berserker","Spectral Black Mage":"Phantom-Schwarzmagier","Spectral Summoner":"Phantom-Beschwörer","Spectral Egi":"Phantom-Primae","Wyrm Of Light":"Wyrm des Lichts","Spectral Bard":"Phantom-Barde","Spectral White Mage":"Phantom-Weißmagier"},replaceText:{"Absolute Flash":"Absolutes Blitzlicht","Absolute Holy":"Absolutes Sanctus","Absolute Stone III":"Absolutes Steinga",Berserk:"Tollwut","Blade Of Shadow":"Magische Schattenklinge","Brimstone Earth":"Schwefelerde","(?<!\\w)Cast":"Zauber",Cauterize:"Kauterisieren","Coruscant Saber":"Gleißender Säbel","Deep Darkside":"Totale Finsternis","Deluge Of Death":"Tödlicher Sturzregen","Elddragon Dive":"Altdrachensturz","Fatal Cleave":"Fatales Niedermähen",Fire:"Feuga","Flare Breath":"Flare-Atem","(?<!Absolute )Holy":"Sanctus",Ice:"Eisga","Imbued Coruscance":"Magieklingentechnik: Gleißender Säbel","Imbued(?! Coruscance)":"Magieklinge des absoluten","Katon\\: San":"Katon: San","Limit(?! Break)":"Limit","Limit Break":"Limitrausch","Meteor Impact":"Meteoreinschlag","Perfect Decimation":"Perfektes Dezimieren",Quintuplecast:"Fünffachzauber","Radiant Braver":"Gleißende Gerechtigkeit","Radiant Desperado":"Gleißender Desperado","Radiant Meteor":"Gleißender Meteor","Shining Wave":"Leuchtwelle","Solemn Confiteor":"Feierlicher Confiteor","Specter Of Light":"Heldenruf","Specter -> BLM/WHM":"Heldenruf -> SMA/WMA","(?<!Absolute )Stone(?! Earth)":"Steinga","Suiton\\: San":"Suiton: San","Summon(?! Wyrm)":"Beschwörung","Summon Wyrm":"Drachenbeschwörung","Sword Of Light":"Schwert des Lichts","Terror Unleashed":"Entfesselter Terror","The Bitter End":"Schwertschimmer","To The Limit":"Bis ans Limit",Twincast:"Dualzauber","Ultimate Crossover":"Ultimative Kreuzigung"}},{locale:"fr",replaceSync:{"Spectral Ninja":"ninja spectral","Warrior Of Light":"Guerrier de la Lumière primordial","Spectral Dark Knight":"chevalier noir spectral","Spectral Warrior":"berserker spectral","Spectral Black Mage":"mage noir spectral","Spectral Summoner":"invocatrice spectrale","Spectral Egi":"Egi spectral","Wyrm Of Light":"wyrm de Lumière","Spectral Bard":"barde spectral","Spectral White Mage":"mage blanc spectral"},replaceText:{"Absolute Flash":"Magilame Flash","Absolute Holy":"Miracle absolu","Absolute Stone III":"Méga Terre absolue",Berserk:"Furie","Blade Of Shadow":"Tranchant maléfique d'ombre","Brimstone Earth":"Terre de soufre","(?<!\\w)Cast":"Incantation",Cauterize:"Cautérisation","Coruscant Saber":"Fureur flamboyante","Deep Darkside":"Ténèbres intérieures absolues","Deluge Of Death":"Averse mortelle","Elddragon Dive":"Piqué du dragon ancien","Fatal Cleave":"Fendoir fatal","Flare Breath":"Souffle brasier","Fire/Ice -> SMN/WAR":"Feu/Glace -> INV/GUE","(?<!\\w )Holy":"Mirace absolu","Imbued Coruscance":"Magilame Fureur flamboyante","Imbued Holy":"Magilame Miracle","Imbued Stone":"Magilame Méga Terre","Imbued Fire/Blizzard":"Magilame Méga Feu/Glace","Imbued Fire/Ice":"Magilame Méga Feu/Glace","Imbued Ice/Fire":"Magilame Méga Glace/Feu","Katon\\: San":"Katon : San","Limit Break":"Transcendance","Limit -> DRK/BRD":"Transcendance -> CHN/BRD","Meteor Impact":"Impact de météore","Perfect Decimation":"Décimation parfaite",Quintuplecast:"Quintuple sort","Radiant Braver":"Âme brave flamboyante","Radiant Desperado":"Desperado flamboyant","Radiant Meteor":"Météore flamboyant","Shining Wave":"Épée flamboyante","Solemn Confiteor":"Confiteor solennel","Specter -> BLM/WHM":"Spectres -> MNO/MBL","Specter Of Light":"Sommation des braves","(?<!\\w )Stone(?! Earth)":"Méga Terre","Suiton\\: San":"Suiton : San","Summon(?! Wyrm)":"Invocation","Summon Wyrm":"Invocation de wyrm","Sword Of Light":"Lame de Lumière","Terror Unleashed":"Déchaînement de la terreur","The Bitter End":"Éradication","To The Limit":"Pas vers la transcendance",Twincast:"Tandem","Ultimate Crossover":"Taillade croisée ultime"}},{locale:"ja",replaceSync:{"Spectral Ninja":"幻光の忍者","Warrior Of Light":"ウォーリア・オブ・ライト","Spectral Dark Knight":"幻光の暗黒騎士","Spectral Warrior":"幻光の狂戦士","Spectral Black Mage":"幻光の黒魔道士","Spectral Summoner":"幻光の召喚士","Spectral Egi":"幻光の召喚獣","Wyrm Of Light":"ウィルム・オブ・ライト","Spectral Bard":"幻光の吟遊詩人","Spectral White Mage":"幻光の白魔道士"},replaceText:{"Absolute Flash":"アブソリュートフラッシュ","Absolute Holy":"アブソリュートホーリー","Absolute Stone III":"アブソリュートストンガ",Berserk:"ベルセルク","Blade Of Shadow":"漆黒の魔剣","BLM/WHM":"黒魔／白魔","Brimstone Earth":"ブリムストーンアース","(?<!\\w)Cast(?= )":"五連魔",Cauterize:"カータライズ","Coruscant Saber":"ブライトセイバー","Deep Darkside":"真暗黒","Deluge Of Death":"ヘビーレイン・オブ・デス","DRK/BRD":"暗黒／詩人","Elddragon Dive":"エンシェントドラゴンダイブ","Fatal Cleave":"フェイタルクリーヴ","(?<!Imbued )Fire/Ice":"魔法剣 (火／氷)","Flare Breath":"フレアブレス","Imbued Coruscance":"魔法剣技：ブライトセイバー","Imbued Fire/Ice":"魔法剣 (火／氷)","Imbued Holy":"魔法剣 (光)","Imbued Ice/Fire":"魔法剣 (氷／火)","Imbued Stone(?!/)":"魔法剣 (土)","Imbued Stone/Holy":"魔法剣 (土/光)","Katon\\: San":"火遁の術：参","(?<! )Limit(?! Break)":"リミットチャージ","Limit Break":"リミットブレイク","Meteor Impact":"メテオインパクト","(?<= )NIN":"忍者","Perfect Decimation":"パーフェクトデシメート",Quintuplecast:"五連魔","Radiant Braver":"ブライトブレイバー","Radiant Desperado":"ブライトデスペラード","Radiant Meteor":"ブライトメテオ","Shining Wave":"シャイニングウェーブ","SMN/WAR":"召喚／戦士","Solemn Confiteor":"ソーレムコンフィテオル","Specter Of Light":"幻光召喚","(?<!Imbued )Stone/Holy":"魔法剣 (土/光)","Suiton\\: San":"水遁の術：参","Summon(?! Wyrm)":"召喚","Summon Wyrm":"サモン・ウィルム","Sword Of Light":"ソード・オブ・ライト","Terror Unleashed":"アンリーシュ・テラー","The Bitter End":"エンドオール","To The Limit":"リミットチャージ",Twincast:"ふたりがけ","Ultimate Crossover":"アルティメット・クロスオーバー"}},{locale:"cn",replaceSync:{"Spectral Ninja":"幻光忍者","Warrior Of Light":"光之战士","Spectral Dark Knight":"幻光暗黑骑士","Spectral Warrior":"幻光狂战士","Spectral Black Mage":"幻光黑魔法师","Spectral Summoner":"幻光召唤师","Spectral Egi":"幻光召唤兽","Wyrm Of Light":"光之真龙","Spectral Bard":"幻光吟游诗人","Spectral White Mage":"幻光白魔法师"},replaceText:{"Absolute Flash":"绝对闪光","Absolute Holy":"绝对神圣","Absolute Stone III":"绝对垒石",Berserk:"狂暴","Blade Of Shadow":"漆黑魔剑","BLM/WHM":"黒魔／白魔","Brimstone Earth":"狱火大地","(?<!\\w)Cast(?= )":"五连",Cauterize:"灼热俯冲","Coruscant Saber":"光明利剑","Deep Darkside":"深度暗黑","Deluge Of Death":"死亡暴雨","DRK/BRD":"黑骑／诗人","Elddragon Dive":"远古龙炎冲","Fatal Cleave":"夺命飞环","(?<! )Fire/Ice":"火/冰","Flare Breath":"核爆吐息","(?<! )Holy":"神圣","Imbued Coruscance":"魔法剑技·光明利剑","Imbued Fire/Ice":"魔法剑(火／冰)","Imbued Holy":"魔法剣 (光)","Imbued Ice/Fire":"魔法剣 (冰／火)","Imbued Stone":"魔法剣  (土)","Katon\\: San":"叁式火遁之术","(?<! )Limit(?! Break)":"极限技","Limit Break":"极限技","Meteor Impact":"陨石冲击","(?<= )NIN":"忍者","Perfect Decimation":"完美地毁人亡",Quintuplecast:"五连咏唱","Radiant Braver":"光之勇猛烈斩","Radiant Desperado":"光之亡命暴徒","Radiant Meteor":"光之陨石流星","Shining Wave":"光芒波动","SMN/WAR":"召唤／战士","Solemn Confiteor":"庄严悔罪","Specter Of Light":"幻光召唤","(?<! )Stone(?! Earth)":"飞石","Suiton\\: San":"叁式水遁之术","Summon(?! Wyrm)":"召唤","Summon Wyrm":"真龙召唤","Sword Of Light":"光之剑","Terror Unleashed":"恐惧释放","The Bitter End":"尽灭","To The Limit":"突破极限",Twincast:"合力咏唱","Ultimate Crossover":"究极·交汇"}},{locale:"tc",replaceSync:{"Spectral Ninja":"幻光忍者","Warrior Of Light":"光之戰士","Spectral Dark Knight":"幻光暗黑騎士","Spectral Warrior":"幻光狂戰士","Spectral Black Mage":"幻光黑魔道士","Spectral Summoner":"幻光召喚士","Spectral Egi":"幻光召喚獸","Wyrm Of Light":"光之真龍","Spectral Bard":"幻光吟遊詩人","Spectral White Mage":"幻光白魔道士"},replaceText:{"Absolute Flash":"絕對閃光","Absolute Holy":"絕對神聖","Absolute Stone III":"絕對大巨岩",Berserk:"狂暴","Blade Of Shadow":"漆黑魔劍","BLM/WHM":"黑魔/白魔","Brimstone Earth":"獄火大地","(?<!\\w)Cast(?= )":"五連",Cauterize:"灼熱俯衝","Coruscant Saber":"光明利劍","Deep Darkside":"深度暗黑","Deluge Of Death":"死亡暴雨","DRK/BRD":"黑騎/詩人","Elddragon Dive":"遠古龍炎衝","Fatal Cleave":"奪命飛環","(?<! )Fire/Ice":"火/冰","Flare Breath":"火光吐息","(?<! )Holy":"神聖","Imbued Coruscance":"魔法劍技·光明利劍","Imbued Fire/Ice":"魔法劍 (火/冰)","Imbued Holy":"魔法劍 (光)","Imbued Ice/Fire":"魔法劍 (冰/火)","Imbued Stone":"魔法劍 (土)","Katon\\: San":"三式火遁之術","(?<! )Limit(?! Break)":"極限爆發","Limit Break":"極限爆發","Meteor Impact":"隕石衝擊","(?<= )NIN":"忍者","Perfect Decimation":"完美地毀人亡",Quintuplecast:"五連詠唱","Radiant Braver":"光之英勇斬擊","Radiant Desperado":"光之亡命之徒","Radiant Meteor":"光之隕石流星","Shining Wave":"光芒波動","SMN/WAR":"召喚/戰士","Solemn Confiteor":"莊嚴悔罪","Specter Of Light":"幻光召喚","(?<! )Stone(?! Earth)":"巨岩","Suiton\\: San":"三式水遁之術","Summon(?! Wyrm)":"召喚","Summon Wyrm":"真龍召喚","Sword Of Light":"光之劍","Terror Unleashed":"恐懼釋放","The Bitter End":"盡滅","To The Limit":"突破極限",Twincast:"合力詠唱","Ultimate Crossover":"究極·交匯"}},{locale:"ko",replaceSync:{"Warrior Of Light":"빛의 전사","Spectral Bard":"환상빛의 음유시인","Spectral Black Mage":"환상빛의 흑마도사","Spectral Dark Knight":"환상빛의 암흑기사","Spectral Egi":"환상빛의 소환수","Spectral Ninja":"환상빛의 닌자","Spectral Summoner":"환상빛의 소환사","Spectral Warrior":"환상빛의 전사","Spectral White Mage":"환상빛의 백마도사","Wyrm Of Light":"빛의 비룡"},replaceText:{"Absolute Flash":"앱솔루트 플래시","Absolute Holy":"앱솔루트 홀리","Absolute Stone III":"앱솔루트 스톤가",Berserk:"광폭화","Blade Of Shadow":"칠흑의 마검","BLM/WHM":"흑마／백마","Brimstone Earth":"유황 지대","(?<!\\w)Cast(?= )":"시전",Cauterize:"인두질","Coruscant Saber":"빛나는 도검","Deep Darkside":"진 암흑","Deluge Of Death":"죽음의 화살 폭우","DRK/BRD":"암기／음유","Elddragon Dive":"고룡 강타","Fatal Cleave":"치명적인 참수","(?<! )Fire/Ice":"파이가/블리자가","Flare Breath":"타오르는 숨결","(?<! )Holy":"홀리","Imbued Coruscance":"마법검: 빛나는 도검","Imbued Fire/Ice":"마법검 파이가/블리자가","Imbued Holy":"마법검 홀리","Imbued Ice/Fire":"마법검 블리자가/파이가","Imbued Stone":"마법검 스톤","Katon\\: San":"화둔술 3","(?<! )Limit(?! Break)":"리미트","Limit Break":"리미트 브레이크","Meteor Impact":"운석 낙하","(?<= )NIN":"닌자","Perfect Decimation":"완전 섬멸",Quintuplecast:"오연속 마법","Radiant Braver":"빛나는 브레이버","Radiant Desperado":"빛나는 무법자","Radiant Meteor":"빛나는 메테오","Shining Wave":"찬란한 파동","SMN/WAR":"소환사／전사","Solemn Confiteor":"엄숙한 기도","Specter Of Light":"환상빛 소환","(?<! )Stone(?! Earth)":"스톤","Suiton\\: San":"수둔술 3","Summon(?! Wyrm)":"소환","Summon Wyrm":"비룡 소환","Sword Of Light":"빛의 검","Terror Unleashed":"공포 촉발","The Bitter End":"파국","To The Limit":"리미트 축적",Twincast:"합동 시전","Ultimate Crossover":"궁극의 협력기"}}]},wol_ex_default=triggerSet;__add("05-shb/trial/wol-ex.txt",`hideall "--sync--"
hideall "--Reset--"
hideall "Limit Break"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
9.7 "Terror Unleashed" Ability { id: "4F09", source: "Warrior Of Light" } window 20,20
15.8 "To The Limit 3" Ability { id: "4F36", source: "Warrior Of Light" }
27.6 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
32.1 "Absolute Stone III" Ability { id: "4F2C", source: "Warrior Of Light" }
41.2 "Limit Break" Ability { id: "4EFB", source: "Warrior Of Light" }
41.3 "Radiant Meteor" Ability { id: "4EFC", source: "Warrior Of Light" }
49.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
54.6 "Imbued Stone" Ability { id: "4EF6", source: "Warrior Of Light" }
63.7 "Imbued Fire/Ice" Ability { id: "4EF[34]", source: "Warrior Of Light" }
76.8 "Imbued Coruscance" Ability { id: "4F4[9A]", source: "Warrior Of Light" }
84.0 "To The Limit 2" Ability { id: "4F35", source: "Warrior Of Light" }
92.1 "Sword Of Light" Ability { id: "4F42", source: "Warrior Of Light" }
109.4 "Absolute Holy" Ability { id: "4F2B", source: "Warrior Of Light" }
110.4 "Shining Wave" Ability { id: "4F08", source: "Warrior Of Light" }
118.6 "Limit Break" Ability { id: "53CB", source: "Warrior Of Light" }
119.0 "Radiant Desperado 1" Ability { id: "4EF9", source: "Warrior Of Light" }
123.3 "Radiant Desperado 2" Ability { id: "4EFA", source: "Warrior Of Light" }
127.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
132.7 "To The Limit 1" Ability { id: "4F34", source: "Warrior Of Light" }
140.8 "Imbued Holy" Ability { id: "4EF5", source: "Warrior Of Light" }
149.9 "Imbued Ice/Fire" Ability { id: "4EF[34]", source: "Warrior Of Light" }
163.0 "Imbued Coruscance" Ability { id: "4F4[9A]", source: "Warrior Of Light" }
173.1 "Limit Break" Ability { id: "515C", source: "Warrior Of Light" }
173.4 "Radiant Braver" Ability { id: "4EF7", source: "Warrior Of Light" }
186.5 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
192.7 "Summon Wyrm" Ability { id: "4F41", source: "Warrior Of Light" }
198.8 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
200.8 "Absolute Flash" Ability { id: "4F2F", source: "Warrior Of Light" }
202.9 "Cauterize" Ability { id: "4F07", source: "Wyrm Of Light" }
209.0 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
217.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
222.8 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" } window 300,10
225.9 "--untargetable--"
226.0 "--sync--" Ability { id: "5151", source: "Warrior Of Light" }
231.2 "--adds targetable--"
239.3 "Deluge Of Death" Ability { id: "4F3B", source: "Spectral Bard" }
241.3 "Twincast" Ability { id: "4F3D", source: "Spectral Black Mage" }
243.3 "--sync--" Ability { id: "4F39", source: "Spectral Ninja" }
244.0 "--sync--" Ability { id: "531E", source: "Spectral White Mage" }
245.4 "Fatal Cleave" Ability { id: "5154", source: "Spectral Warrior" }
245.4 "Blade Of Shadow" Ability { id: "5157", source: "Spectral Dark Knight" }
246.3 "Summon" Ability { id: "4F3F", source: "Spectral Summoner" }
247.4 "Deluge Of Death" Ability { id: "4F02", source: "Spectral Bard" }
251.0 "--sync--" Ability { id: "531E", source: "Spectral Bard" }
251.4 "Katon: San" Ability { id: "4EFE", source: "Spectral Ninja" }
253.4 "Meteor Impact" Ability { id: "5098", source: "Spectral Black Mage" }
255.1 "--sync--" Ability { id: "531E", source: "Spectral Ninja" }
258.4 "Berserk" #Ability { id: "5156", source: "Spectral Warrior" }
258.4 "Deep Darkside" #Ability { id: "5158", source: "Spectral Dark Knight" }
260.4 "Flare Breath" Ability { id: "4F40", source: "Spectral Summoner" }
266.2 "--sync--" Ability { id: "531E", source: "Spectral Summoner" }
272.6 "Fatal Cleave" Ability { id: "5154", source: "Spectral Warrior" }
272.6 "Blade Of Shadow" Ability { id: "5157", source: "Spectral Dark Knight" }
288.8 "Fatal Cleave" Ability { id: "5154", source: "Spectral Warrior" }
288.8 "Blade Of Shadow" Ability { id: "5157", source: "Spectral Dark Knight" }
305.4 "Fatal Cleave" Ability { id: "5154", source: "Spectral Warrior" }
305.4 "Blade Of Shadow" Ability { id: "5157", source: "Spectral Dark Knight" }
500.0 "--sync--" Ability { id: "5152", source: "Warrior Of Light" } window 500,0
506.1 "Ultimate Crossover" Ability { id: "5153", source: "Warrior Of Light" }
513.1 "--targetable--"
517.3 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
519.6 "--sync--" StartsUsing { id: "4F73", source: "Warrior Of Light" } window 5,5 jump 1519.5
522.6 "Specter -> BLM/WHM" #Ability { id: "4F73", source: "Warrior Of Light" }
527.8 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" } window 40,40 jump 1527.8
519.6 "--sync--" StartsUsing { id: "4F3[456]", source: "Warrior Of Light" } window 5,5 jump 2519.6
522.6 "Limit -> DRK/BRD" #Ability { id: "4F3[456]", source: "Warrior Of Light" }
534.0 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" } window 40,40 jump 2534
519.6 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" } window 40,40 jump 3519.6
522.6 "Stone/Holy -> NIN" #Ability { id: "4EF[56]", source: "Warrior Of Light" }
519.6 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" } window 40,40 jump 4519.7
522.6 "Fire/Ice -> SMN/WAR" #Ability { id: "4EF[34]", source: "Warrior Of Light" }
1517.3 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
1519.5 "--sync--" StartsUsing { id: "4F37", source: "Warrior Of Light" }
1522.5 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
1525.6 "--sync--" StartsUsing { id: "4F3[56]", source: "Warrior Of Light" }
1527.8 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" }
1528.6 "To The Limit" Ability { id: "4F3[456]", source: "Warrior Of Light" }
1530.8 "Twincast" Ability { id: "4F3D", source: "Spectral Black Mage" }
1533.2 "--sync--" Ability { id: "531E", source: "Spectral White Mage" }
1533.2 "--sync--" Ability { id: "531E", source: "Spectral Black Mage" }
1545.3 "Meteor Impact 1" #Ability { id: "4F03", source: "Spectral Black Mage" }
1547.3 "Meteor Impact 2" #Ability { id: "4F03", source: "Spectral Black Mage" }
1549.4 "Meteor Impact 3" #Ability { id: "4F03", source: "Spectral Black Mage" }
1551.4 "Meteor Impact 4" #Ability { id: "4F03", source: "Spectral Black Mage" }
1553.4 "Meteor Impact 5" #Ability { id: "4F03", source: "Spectral Black Mage" }
1555.4 "Meteor Impact 6" #Ability { id: "4F03", source: "Spectral Black Mage" }
1557.4 "Meteor Impact 7" #Ability { id: "4F03", source: "Spectral Black Mage" }
1557.8 "Summon Wyrm" Ability { id: "4F41", source: "Warrior Of Light" }
1559.4 "Meteor Impact 8" #Ability { id: "4F03", source: "Spectral Black Mage" }
1567.9 "Coruscant Saber" Ability { id: "4EF[12]", source: "Warrior Of Light" }
1568.0 "Cauterize" Ability { id: "4F07", source: "Wyrm Of Light" }
1580.2 "Limit Break" Ability { id: ["4EFB", "53CB", "515C"], source: "Warrior Of Light" }
1593.1 "--sync--" StartsUsing { id: "4F0A", source: "Warrior Of Light" } window 10,10
1598.1 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
1605.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
1619.6 "Quintuplecast" Ability { id: "4EEF", source: "Warrior Of Light" }
1622.8 "Cast 1" Ability { id: "4EF0", source: "Warrior Of Light" }
1625.9 "Cast 2" Ability { id: "4EF0", source: "Warrior Of Light" }
1629.0 "Cast 3" Ability { id: "4EF0", source: "Warrior Of Light" }
1632.1 "Cast 4" Ability { id: "4EF0", source: "Warrior Of Light" }
1635.2 "Cast 5" Ability { id: "4EF0", source: "Warrior Of Light" }
1650.2 "Shining Wave" Ability { id: "4F08", source: "Warrior Of Light" }
1651.4 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
1661.7 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
1664.0 "--sync--" StartsUsing { id: "4F3[456]", source: "Warrior Of Light" } window 5,5 jump 7002.2
1667.0 "Limit -> DRK/BRD" #Ability { id: "4F3[456]", source: "Warrior Of Light" }
1678.3 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" } window 40,40 jump 7016.6
1664.0 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" } window 40,40 jump 8002.3
1667.0 "Stone/Holy -> NIN" #Ability { id: "4EF[56]", source: "Warrior Of Light" }
1664.0 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" } window 40,40 jump 9002.3
1667.0 "Fire/Ice -> SMN/WAR" #Ability { id: "4EF[34]", source: "Warrior Of Light" }
2517.3 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
2519.6 "--sync--" StartsUsing { id: "4F3[46]", source: "Warrior Of Light" }
2522.6 "To The Limit" Ability { id: "4F3[456]", source: "Warrior Of Light" }
2530.8 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
2534.0 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" }
2537.0 "--sync--" Ability { id: "4F43", source: "Warrior Of Light" }
2540.6 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
2544.1 "Brimstone Earth" Ability { id: "4F3A", source: "Spectral Dark Knight" }
2547.4 "--sync--" Ability { id: "531E", source: "Spectral Dark Knight" }
2548.4 "Deluge Of Death" Ability { id: "4F3B", source: "Spectral Bard" }
2552.0 "--sync--" Ability { id: "531E", source: "Spectral Bard" }
2556.6 "Absolute Holy" Ability { id: "4F2B", source: "Warrior Of Light" }
2556.6 "Deluge Of Death" Ability { id: "4F02", source: "Spectral Bard" }
2563.6 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
2571.8 "Limit Break" Ability { id: ["4EFB", "53CB", "515C"], source: "Warrior Of Light" }
2584.1 "--sync--" StartsUsing { id: "4F0A", source: "Warrior Of Light" } window 10,10
2589.1 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
2596.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
2610.6 "Quintuplecast" Ability { id: "4EEF", source: "Warrior Of Light" }
2613.8 "Cast 1" Ability { id: "4EF0", source: "Warrior Of Light" }
2616.9 "Cast 2" Ability { id: "4EF0", source: "Warrior Of Light" }
2620.0 "Cast 3" Ability { id: "4EF0", source: "Warrior Of Light" }
2623.1 "Cast 4" Ability { id: "4EF0", source: "Warrior Of Light" }
2626.2 "Cast 5" Ability { id: "4EF0", source: "Warrior Of Light" }
2641.2 "Shining Wave" Ability { id: "4F08", source: "Warrior Of Light" }
2642.4 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
2652.7 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
2655.0 "--sync--" StartsUsing { id: "4F73", source: "Warrior Of Light" } window 5,5 jump 6002.4
2658.0 "Specter -> BLM/WHM" #Ability { id: "4F73", source: "Warrior Of Light" }
2663.4 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" } window 40,40 jump 6010.7
2655.0 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" } window 40,40 jump 8002.3
2658.0 "Stone/Holy -> NIN" #Ability { id: "4EF[56]", source: "Warrior Of Light" }
2655.0 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" } window 40,40 jump 9002.3
2658.0 "Fire/Ice -> SMN/WAR" #Ability { id: "4EF[34]", source: "Warrior Of Light" }
3517.3 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
3519.6 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" }
3522.6 "Imbued Stone/Holy" Ability { id: "4EF[56]", source: "Warrior Of Light" }
3531.7 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
3540.0 "--sync--" Ability { id: "4F38", source: "Spectral Ninja" }
3547.1 "--sync--" Ability { id: "4F39", source: "Spectral Ninja" }
3550.5 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
3554.1 "Suiton: San" Ability { id: "4EFD", source: "Spectral Ninja" }
3557.2 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
3557.2 "Katon: San" Ability { id: "4EFE", source: "Spectral Ninja" }
3558.0 "--sync--" Ability { id: "531E", source: "Spectral Ninja" }
3566.6 "Imbued Coruscance" Ability { id: "4F4[9A]", source: "Warrior Of Light" }
3575.7 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
3589.0 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
3596.3 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
3610.5 "Quintuplecast" Ability { id: "4EEF", source: "Warrior Of Light" }
3613.7 "Cast 1" Ability { id: "4EF0", source: "Warrior Of Light" }
3616.8 "Cast 2" Ability { id: "4EF0", source: "Warrior Of Light" }
3619.9 "Cast 3" Ability { id: "4EF0", source: "Warrior Of Light" }
3623.0 "Cast 4" Ability { id: "4EF0", source: "Warrior Of Light" }
3626.1 "Cast 5" Ability { id: "4EF0", source: "Warrior Of Light" }
3641.1 "Shining Wave" Ability { id: "4F08", source: "Warrior Of Light" }
3642.3 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
3652.6 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
3654.9 "--sync--" StartsUsing { id: "4F73", source: "Warrior Of Light" } window 5,5 jump 6002.4
3657.9 "Specter -> BLM/WHM" #Ability { id: "4F73", source: "Warrior Of Light" }
3663.3 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" } window 40,40 jump 6010.7
3654.9 "--sync--" StartsUsing { id: "4F3[456]", source: "Warrior Of Light" } window 5,5 jump 7002.2
3657.9 "Limit -> DRK/BRD" #Ability { id: "4F3[456]", source: "Warrior Of Light" }
3669.2 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" } window 40,40 jump 7016.6
3654.9 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" } window 40,40 jump 9002.3
3657.9 "Fire/Ice -> SMN/WAR" #Ability { id: "4EF[34]", source: "Warrior Of Light" }
4517.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
4519.7 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" }
4522.7 "Imbued Fire/Ice" Ability { id: "4EF[34]", source: "Warrior Of Light" }
4531.9 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
4540.2 "Summon" Ability { id: "4F3F", source: "Spectral Summoner" }
4554.4 "Flare Breath" Ability { id: "4F40", source: "Spectral Summoner" }
4554.7 "Perfect Decimation" Ability { id: "4F05", source: ["Spectral Warrior", "Warrior Of Light"] }
4554.9 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
4566.1 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
4566.5 "Flare Breath" Ability { id: "4F40", source: "Spectral Summoner" }
4566.9 "Perfect Decimation" Ability { id: "4F05", source: ["Spectral Warrior", "Warrior Of Light"] }
4568.2 "--sync--" Ability { id: "531E", source: "Spectral Warrior" }
4572.4 "--sync--" Ability { id: "531E", source: "Spectral Summoner" }
4572.8 "Summon Wyrm" Ability { id: "4F41", source: "Warrior Of Light" }
4576.0 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
4583.1 "Cauterize" Ability { id: "4F07", source: "Wyrm Of Light" }
4585.2 "Imbued Coruscance" Ability { id: "4F4[9A]", source: "Warrior Of Light" }
4594.3 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
4607.6 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
4614.9 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
4629.1 "Quintuplecast" Ability { id: "4EEF", source: "Warrior Of Light" }
4632.3 "Cast 1" Ability { id: "4EF0", source: "Warrior Of Light" }
4635.4 "Cast 2" Ability { id: "4EF0", source: "Warrior Of Light" }
4638.5 "Cast 3" Ability { id: "4EF0", source: "Warrior Of Light" }
4641.6 "Cast 4" Ability { id: "4EF0", source: "Warrior Of Light" }
4644.7 "Cast 5" Ability { id: "4EF0", source: "Warrior Of Light" }
4659.7 "Shining Wave" Ability { id: "4F08", source: "Warrior Of Light" }
4660.9 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
4671.2 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
4673.5 "--sync--" StartsUsing { id: "4F73", source: "Warrior Of Light" } window 5,5 jump 6002.4
4676.5 "Specter -> BLM/WHM" #Ability { id: "4F73", source: "Warrior Of Light" }
4681.9 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" } window 40,40 jump 6010.7
4673.5 "--sync--" StartsUsing { id: "4F3[456]", source: "Warrior Of Light" } window 5,5 jump 7002.2
4676.5 "Limit -> DRK/BRD" #Ability { id: "4F3[456]", source: "Warrior Of Light" }
4687.8 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" } window 40,40 jump 7016.6
4673.5 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" } window 40,40 jump 8002.3
4676.5 "Stone/Holy -> NIN" #Ability { id: "4EF[56]", source: "Warrior Of Light" }
6000.0 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
6002.4 "--sync--" StartsUsing { id: "4F37", source: "Warrior Of Light" }
6005.4 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
6008.6 "--sync--" StartsUsing { id: "4F3[56]", source: "Warrior Of Light" }
6010.7 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" }
6011.6 "To The Limit" Ability { id: "4F3[456]", source: "Warrior Of Light" }
6013.7 "Twincast" Ability { id: "4F3D", source: "Spectral Black Mage" }
6016.2 "--sync--" Ability { id: "531E", source: "Spectral White Mage" }
6028.3 "Meteor Impact 1" #Ability { id: "4F03", source: "Warrior Of Light" }
6030.3 "Meteor Impact 2" #Ability { id: "4F03", source: "Spectral Black Mage" }
6032.3 "Meteor Impact 3" #Ability { id: "4F03", source: "Spectral Black Mage" }
6034.3 "Meteor Impact 4" #Ability { id: "4F03", source: "Spectral Black Mage" }
6036.3 "Meteor Impact 5" #Ability { id: "4F03", source: "Spectral Black Mage" }
6038.3 "Meteor Impact 6" #Ability { id: "4F03", source: "Spectral Black Mage" }
6040.3 "Meteor Impact 7" #Ability { id: "4F03", source: "Spectral Black Mage" }
6040.8 "Summon Wyrm" Ability { id: "4F41", source: "Warrior Of Light" }
6042.3 "Meteor Impact 8" #Ability { id: "4F03", source: "Spectral Black Mage" }
6050.9 "Coruscant Saber" Ability { id: "4EF[12]", source: "Warrior Of Light" }
6051.0 "Cauterize" Ability { id: "4F07", source: "Wyrm Of Light" }
6063.1 "Limit Break" Ability { id: ["4EFB", "53CB", "515C"], source: "Warrior Of Light" }
6075.9 "--sync--" StartsUsing { id: "4F0A", source: "Warrior Of Light" } window 10,10
6080.9 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
6084.1 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
6086.4 "--sync--" StartsUsing { id: "4F3[456]", source: "Warrior Of Light" } window 5,5 jump 7002.2
6089.4 "Limit -> DRK/BRD" #Ability { id: "4F3[456]", source: "Warrior Of Light" }
6100.7 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" } window 40,40 jump 7016.6
6086.4 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" } window 40,40 jump 8002.3
6089.4 "Stone/Holy -> NIN" #Ability { id: "4EF[56]", source: "Warrior Of Light" }
6086.4 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" } window 40,40 jump 9002.3
6089.4 "Fire/Ice -> SMN/WAR" #Ability { id: "4EF[34]", source: "Warrior Of Light" }
7000.0 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
7002.2 "--sync--" StartsUsing { id: "4F3[46]", source: "Warrior Of Light" }
7005.2 "To The Limit" Ability { id: "4F3[456]", source: "Warrior Of Light" }
7013.4 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
7016.6 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" }
7019.6 "--sync--" Ability { id: "4F43", source: "Warrior Of Light" }
7023.2 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
7026.8 "Brimstone Earth" Ability { id: "4F3A", source: "Spectral Dark Knight" }
7030.1 "--sync--" Ability { id: "531E", source: "Spectral Dark Knight" }
7031.1 "Deluge Of Death" Ability { id: "4F3B", source: "Spectral Bard" }
7034.7 "--sync--" Ability { id: "531E", source: "Spectral Bard" }
7039.3 "Deluge Of Death" Ability { id: "4F02", source: "Spectral Bard" }
7039.3 "Absolute Holy" Ability { id: "4F2B", source: "Warrior Of Light" }
7046.3 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
7054.6 "Limit Break" Ability { id: ["4EFB", "53CB", "515C"], source: "Warrior Of Light" }
7066.8 "--sync--" StartsUsing { id: "4F0A", source: "Warrior Of Light" } window 10,10
7071.8 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
7079.1 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
7081.4 "--sync--" StartsUsing { id: "4F73", source: "Warrior Of Light" } window 5,5 jump 6002.4
7084.4 "Specter -> BLM/WHM" #Ability { id: "4F73", source: "Warrior Of Light" }
7089.8 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" } window 40,40 jump 6010.7
7081.4 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" } window 40,40 jump 8002.3
7084.4 "Stone/Holy -> NIN" #Ability { id: "4EF[56]", source: "Warrior Of Light" }
7081.4 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" } window 40,40 jump 9002.3
7084.4 "Fire/Ice -> SMN/WAR" #Ability { id: "4EF[34]", source: "Warrior Of Light" }
8000.0 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
8002.3 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" }
8005.3 "Imbued Stone/Holy" Ability { id: "4EF[56]", source: "Warrior Of Light" }
8014.4 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
8022.7 "--sync--" Ability { id: "4F38", source: "Spectral Ninja" }
8029.8 "--sync--" Ability { id: "4F39", source: "Spectral Ninja" }
8033.2 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
8036.8 "Suiton: San " Ability { id: "4EFD", source: "Spectral Ninja" }
8039.8 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
8039.9 "Katon: San " Ability { id: "4EFE", source: "Spectral Ninja" }
8040.7 "--sync--" Ability { id: "531E", source: "Spectral Ninja" }
8049.1 "Imbued Coruscance" Ability { id: "4F4[9A]", source: "Warrior Of Light" }
8058.2 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
8071.5 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
8074.7 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
8077.0 "--sync--" StartsUsing { id: "4F73", source: "Warrior Of Light" } window 5,5 jump 6002.4
8080.0 "Specter -> BLM/WHM" #Ability { id: "4F73", source: "Warrior Of Light" }
8085.4 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" } window 40,40 jump 6010.7
8077.0 "--sync--" StartsUsing { id: "4F3[456]", source: "Warrior Of Light" } window 5,5 jump 7002.2
8080.0 "Limit -> DRK/BRD" #Ability { id: "4F3[456]", source: "Warrior Of Light" }
8091.3 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" } window 40,40 jump 7016.6
8077.0 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" } window 40,40 jump 9002.3
8080.0 "Fire/Ice -> SMN/WAR" #Ability { id: "4EF[34]", source: "Warrior Of Light" }
9000.0 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
9002.3 "--sync--" StartsUsing { id: "4EF[34]", source: "Warrior Of Light" }
9005.3 "Imbued Fire/Ice" Ability { id: "4EF[34]", source: "Warrior Of Light" }
9014.3 "Specter Of Light" Ability { id: "4F37", source: "Warrior Of Light" }
9022.6 "Summon" Ability { id: "4F3F", source: "Spectral Summoner" }
9036.7 "Flare Breath" Ability { id: "4F40", source: "Spectral Summoner" }
9037.0 "Perfect Decimation" Ability { id: "4F05", source: ["Spectral Warrior", "Warrior Of Light"] }
9037.2 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
9048.5 "Solemn Confiteor" Ability { id: "4F0C", source: "Warrior Of Light" }
9048.8 "Flare Breath" Ability { id: "4F40", source: "Spectral Summoner" }
9049.2 "Perfect Decimation" Ability { id: "4F05", source: ["Spectral Warrior", "Warrior Of Light"] }
9050.8 "--sync--" Ability { id: "531E", source: "Spectral Warrior" }
9054.8 "--sync--" Ability { id: "531E", source: "Spectral Summoner" }
9055.2 "Summon Wyrm" Ability { id: "4F41", source: "Warrior Of Light" }
9058.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
9065.5 "Cauterize" Ability { id: "4F07", source: "Wyrm Of Light" }
9067.8 "Imbued Coruscance" Ability { id: "4F4[9A]", source: "Warrior Of Light" }
9076.9 "Elddragon Dive" Ability { id: "4F0B", source: "Warrior Of Light" }
9090.2 "The Bitter End" Ability { id: "4F0A", source: "Warrior Of Light" }
9093.4 "--middle--" Ability { id: "4F45", source: "Warrior Of Light" }
9095.7 "--sync--" StartsUsing { id: "4F73", source: "Warrior Of Light" } window 5,5 jump 6002.4
9098.7 "Specter -> BLM/WHM" #Ability { id: "4F73", source: "Warrior Of Light" }
9104.1 "--sync--" StartsUsing { id: "4F3D", source: "Spectral Black Mage" } window 40,40 jump 6010.7
9095.7 "--sync--" StartsUsing { id: "4F3[456]", source: "Warrior Of Light" } window 5,5 jump 7002.2
9098.7 "Limit -> DRK/BRD" #Ability { id: "4F3[456]", source: "Warrior Of Light" }
9110.0 "--sync--" StartsUsing { id: "4F43", source: "Warrior Of Light" } window 40,40 jump 7016.6
9095.7 "--sync--" StartsUsing { id: "4EF[56]", source: "Warrior Of Light" } window 40,40 jump 8002.3
9098.7 "Stone/Holy -> NIN" #Ability { id: "4EF[56]", source: "Warrior Of Light" }`);__add("05-shb/trial/wol-ex.ts",wol_ex_default);})();
