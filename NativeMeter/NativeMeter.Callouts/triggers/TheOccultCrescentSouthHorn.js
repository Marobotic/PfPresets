(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/occult_crescent_common"],occult_crescent_common_default=m2.default,{}=m2;var m3=__shared["resources/outputs"],outputs_default=m3.default,{}=m3;var m4=__shared["resources/overlay_plugin_api"],overlay_plugin_api_default=m4.default,{addOverlayListener,callOverlayHandler,dispatchOverlayEvent,init,removeOverlayListener,setOverlayHandlerOverride}=m4;var m5=__shared["resources/responses"],responses_default=m5.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m5;var m6=__shared["resources/util"],util_default=m6.default,{Directions,allJobs,casterDpsJobs,craftingJobs,dpsJobs,gatheringJobs,getSortDirectionsClockwiseFunction,getSortPointsClockwiseFunction,healerJobs,limitedJobs,meleeDpsJobs,rangedDpsJobs,tankJobs}=m6;var m7=__shared["resources/zone_id"],zone_id_default=m7.default,{}=m7;var ceIds={calamityBound:"32F",companyOfStone:"343",crawlingDeath:"330",cursedConcern:"32B",eternalWatch:"329",flameOfDusk:"32A",fromTimesBygone:"323",noiseComplaint:"327",onTheHunt:"338",scourgeOfTheMind:"320",sharkAttack:"32E",theBlackRegiment:"322",theUnbridled:"348",trialByClaw:"349",withExtremePredjudice:"339",demonTablet:"33B",centralGallery:"33F",deadStars:"33C",upperExterior:"340",marbleDragon:"33D",bindingLock:"341",infamyOfBloodMagitaur:"33E"},headMarkerData={demonTabletTankbuster:"01F1",demonTabletLaunchNorthStack:"023E",demonTabletLaunchSouthStack:"023F",deadStarsTether:"0136",deadStarsBossTether:"00F9",deadStarsTankbuster:"01D7",deadStarsAvalaunchStack:"0064",deadStarsSnowballTether:"00F6",deadStarsSnowballTether2:"0001",prongedPassageStack:"0064",marbleDragonTankbuster:"00DA",marbleDragonWickedWater:"0017",magitaurBigRuinousRune:"023D",magitaurSmallRuinousRune:"0159"},demonTabletCenterY=379,demonTabletFindGravityCorner=(x,y)=>{if(x>687&&x<689){if(y>351&&y<353||y>394.5&&y<396.5)return!0;if(y>361.5&&y<363.5||y>387&&y<389)return!1}else if(x>711&&x<713){if(y>361.5&&y<363.5||y>405&&y<407)return!0;if(y>369&&y<371||y>394.5&&y<396.5)return!1}},deadStarsCenterX=-800,deadStarsCenterY=360,deadStarsRedEffectId="1159",deadStarsBlueEffectId="115A",deadStarsRedHitId="A5E3",deadStarsBlueHitId="A5E4",deadStarsOutputStrings={lineStacksOnPlayers:{en:"Line Stacks on ${player1}, ${player2}, ${player3}",de:"In Linien sammeln auf ${player1}, ${player2}, ${player3}",fr:"Packages en ligne sur ${player1}, ${player2}, ${player3}",cn:"直线分摊点 ${player1}, ${player2}, ${player3}",ko:"직선 쉐어 대상자 ${player1}, ${player2}, ${player3}",tc:"直線分攤點 ${player1}, ${player2}, ${player3}"},lineStackOnYouTankCleave:{en:"Line Stack on YOU, Avoid Tank Cleave",de:"In einer Linie sammeln auf DIR, Vermeide Tank-Cleave",fr:"Package en ligne sur VOUS, évitez le tank cleave",cn:"直线分摊点名，躲避坦克顺劈",ko:"직선 쉐어 대상자, 광역 탱버 피하기",tc:"直線分攤點名，躲避坦克順劈"},lineStackOnYou:{en:"Line Stack on YOU",de:"Linien Stack auf DIR",fr:"Package en ligne sur VOUS",ja:"直線頭割り",cn:"直线分摊点名",ko:"직선 쉐어 대상자",tc:"直線分攤點名"}},deadStarsFindSafeSpot=(ooze1,ooze2)=>{let safeDirNums=[1,3,5,7].filter(dirNum=>dirNum!==ooze1&&dirNum!==ooze2),safe1=safeDirNums[0],safe2=safeDirNums[1];return safe1===7&&safe2===1||safe1===1&&safe2===7?0:safe1===1&&safe2===3||safe1===3&&safe2===1?2:safe1===3&&safe2===5||safe1===5&&safe2===3?4:safe1===5&&safe2===7||safe1===7&&safe2===5?6:safe1===3&&safe2===7||safe1===7&&safe2===3?3:safe1===1&&safe2===5||safe1===5&&safe2===1?1:-1},deadStarsMapOutput=["north","northeast","east","southeast","south","southwest","west","northwest","unknown"],prongedPassageCenterY=315,marbleDragonCenterX=-337,marbleDragonCenterY=157,getPuddleLocation=(x,y)=>{if(x>-338&&x<-336)return"center";if(x>-322&&x<-319){if(y>140&&y<142)return"NE";if(y>172&&y<174)return"SE"}if(x>-354&&x<-352){if(y>140&&y<142)return"NW";if(y>172&&y<174)return"SW"}},magitaurOutputStrings={rune1BigAoeOnYou:{en:"Big AOE on YOU, Go to Wall by Purple Circle",de:"Große AoE auf DIR, Geh zur Wand bei einem lilanen Kreis",fr:"Grosse AoE sur VOUS, allez vers le mur près du cercle violet",cn:"大圈点名, 去紫圈墙边",ko:"큰 징 대상자, 보라색 원이 있는 벽 쪽으로 이동",tc:"大圈點名, 去紫圈牆邊"},rune1SmallAoeOnYou:{en:"Small aoe on YOU, Stay Square => Between Squares",de:"Kleine AoE auf DIR, Steh im Viereck => Zwichen den Vierecken",fr:"Petite AoE sur VOUS, restez sur le carré => Entre les carrés",cn:"小圈点名, 留在方块内 => 方块间",ko:"작은 징 대상자, 네모 칸 안에 있기 => 네모 칸 사이로 이동",tc:"小圈點名, 留在方塊內 => 方塊間"},rune1BigAoeOnPlayer:{en:"Big AOE on ${player}, Be on Square",de:"Große AoE auf ${player}, Steh im Viereck",fr:"Grosse AoE sur ${player}, placez-vous sur un carré",cn:"大圈点 ${player}, 去方块内",ko:"${player} 큰 징 대상자, 네모 칸 안에 있기",tc:"大圈點 ${player}, 去方塊內"},rune1SmallAoesOnPlayers:{en:"Small aoes on ${player1}, ${player2}, ${player3}",de:"Kleine AoEs auf ${player1}, ${player2}, ${player3}",fr:"Petites AoE sur ${player1}, ${player2}, ${player3}",cn:"小圈点 ${player1}, ${player2}, ${player3}",ko:"${player1}, ${player2}, ${player3} 작은 징 대상자",tc:"小圈點 ${player1}, ${player2}, ${player3}"},rune1SmallAoEStayThenIn:{en:"Stay for AOE => In, Between Squares",de:"Stehenbleiben für AOE => Rein, Zwichen den Vierecken",fr:"Restez pour l'AoE => Intérieur, entre les carrés",cn:"留在方块外 => 内, 方块间",ko:"징 대기 => 네모 칸 사이로 이동",tc:"留在方塊外 => 內, 方塊間"},rune2BigAoeOnYouLater:{en:"Big AOE on YOU (Later)",de:"Große AOE auf DIR (Später)",fr:"Grosse AoE sur VOUS (après)",cn:"大圈点名 (稍后)",ko:"큰 징 대상자 (나중에)",tc:"大圈點名 (稍後)"},rune2SmallAoeOnYouLater:{en:"Small aoe on YOU (Later)",de:"Kleine AOE auf DIR (Später)",fr:"Petite AoE sur VOUS (après)",cn:"小圈点名 (稍后)",ko:"작은 징 대상자 (나중에)",tc:"小圈點名 (稍後)"},rune2InBigAoeOnYou:{en:"In, Between Squares => To Wall",de:"Rein, Zwichen den Vierecken => Zur Wand",fr:"Intérieur, entre les carrés => Vers le mur",cn:"内, 方块间 => 去墙边",ko:"안, 네모 칸 사이 => 벽 쪽으로",tc:"內, 方塊間 => 去牆邊"},rune2InSmallAoeOnYou:{en:"In, Between Squares => Solo Square",de:"Rein, Zwichen den Vierecken => Einzelnes Viereck",fr:"Intérieur, entre les carrés => Carré en solo",cn:"内, 方块间 => 单人方块",ko:"안, 네모 칸 사이 => 혼자 네모 칸 안에",tc:"內, 方塊間 => 單人方塊"},rune2AoesOnPlayers:{en:"AOEs on ${player1}, ${player2}, ${player3}",de:"AOEs auf ${player1}, ${player2}, ${player3}",fr:"AoE sur ${player1}, ${player2}, ${player3}",cn:"圈点 ${player1}, ${player2}, ${player3}",ko:"${player1}, ${player2}, ${player3} 징 대상자",tc:"圈點 ${player1}, ${player2}, ${player3}"},rune2AvoidPlayers:{en:"On Square, Avoid ${player1} & ${player2}",de:"Aufs Viereck, Vermeide ${player1} & ${player2}",fr:"Sur un carré, évitez ${player1} et ${player2}",cn:"方块内, 远离 ${player1} 和 ${player2}",ko:"네모 칸 안에 있기, ${player1} & ${player2} 피하기",tc:"方塊內, 遠離 ${player1} 和 ${player2}"},rune2SmallAoeOnYouReminder:{en:"Small aoe on YOU, Be on Square (Solo)",de:"Kleine AoE auf DIR, Sei auf einem Viereck (Alleine)",fr:"Petite AoE sur VOUS, placez-vous sur un carré (solo)",cn:"小圈点名, 去方块内 (单人)",ko:"작은 징 대상자, 네모 칸 안에 있기 (혼자)",tc:"小圈點名, 去方塊內 (單人)"},rune2BigAoeOnYouReminder:{en:"Big AOE on YOU, Go to Wall by Purple Circle",de:"Große AoE auf DIR, Geh zur Wand bei einem lilanen Kreis",fr:"Grosse AoE sur VOUS, allez vers le mur près du cercle violet",cn:"大圈点名, 去紫圈墙边",ko:"큰 징 대상자, 보라색 원이 있는 벽 쪽으로 이동",tc:"大圈點名, 去紫圈牆邊"},inThenOnSquare:{en:"In, between Squares => On Square",de:"Rein, Zwichen den Vierecken => Auf ein Viereck",fr:"Intérieur, entre les carrés => Sur un carré",cn:"内, 方块间 => 方块内",ko:"안, 네모 칸 사이 => 네모 칸 안으로",tc:"內, 方塊間 => 方塊內"},northeastOff:{en:"Northeast Off",de:"Nordosten aus",fr:"Nord-Est désactivé",cn:"右上外",ko:"북동쪽 밖",tc:"东北外"},northeastOn:{en:"Northeast On",de:"Nordosten an",fr:"Nord-Est activé",cn:"右上内",ko:"북동쪽 안",tc:"东北內"},southOff:{en:"South Off",de:"Süden aus",fr:"Sud désactivé",cn:"下方外",ko:"남쪽 밖",tc:"南方外"},southOn:{en:"South On",de:"Süden an",fr:"Sud activé",cn:"下方内",ko:"남쪽 안",tc:"南方內"},northwestOff:{en:"Northwest Off",de:"Nordwesten aus",fr:"Nord-Ouest désactivé",cn:"左上外",ko:"북서쪽 밖",tc:"西北外"},out:{en:"Out, Square Corner",de:"Raus, Ecke des Vierecks",fr:"Extérieur, coin du carré",cn:"外, 方块角落",ko:"밖, 네모 칸 모서리",tc:"外, 方塊角落"},in:{en:"In, between Squares",de:"Rein, Zwichen den Vierecken",fr:"Intérieur, entre les carrés",cn:"内, 方块间",ko:"안, 네모 칸 사이",tc:"內, 方塊間"}},phantomJobEffectIds=["1092","1106","1107","1108","1109","1110","1111","110A","110B","110C","110D","110E","110F","12C3","12C4","12C5","14D0","14D1","14D2","14D3","14D4","14D5","14D6","14D7"],triggerSet={id:"TheOccultCrescentSouthHorn",zoneId:zone_id_default.TheOccultCrescentSouthHorn,comments:{en:"Occult Crescent South Horn critical encounter triggers/timeline.",de:"Kreszentia Südexpedition kritische Begegnungen Triggers/Timeline.",fr:"Triggers/timeline du combattant critique de la Corne sud du Croissant occulte.",cn:"蜃景幻界新月岛 南征之章 紧急遭遇战 触发器/时间轴。",ko:"초승달 섬: 남부편 비상 조우 트리거/타임라인",tc:"蜃景幻界新月島 南征之章 緊急遭遇戰 觸發器/時間軸。"},config:[{id:"demonTabletRotation",name:{en:"Forked Tower: Blood Demon Tablet Rotation Strategy",de:"Fork-Turm: Blut Dämonentafel Rotationsstrategie",fr:"Tour fourchue : Sang - Stratégie de rotation de la muraille démonique",cn:"两歧塔力之塔 恶魔板 旋转策略",ko:"포크타워: 악마의 석판 회전 전략",tc:"兩歧塔力之塔 惡魔板 旋轉策略"},type:"select",options:{en:{"Less movement by calling direction to go around instead of get behind.":"optimization","Early movement with get behind calls.":"none"},de:{"Weniger Bewegung, indem man die Richtung zum Umrunden anweist, anstatt sich hinter den Gegner zu begeben.":"optimization","Frühe Bewegung mit „Geh Hinter“-Rufen.":"none"},cn:{"提示绕行方向(非绕后)，减少移动量":"optimization","提前提示绕后，方便提早移动":"none"},ko:{"뒤로 가라고 지시하는 대신 계속 돌라고 지시함으로써 움직임을 줄입니다.":"optimization","빠른 이동을 위해 뒤로 가라는 지시를 호출합니다.":"none"},tc:{"提示繞行方向(非繞後)，減少移動量":"optimization","提前提示繞後，方便提早移動":"none"}},default:"none"},{id:"deadStarsVengefulDirection",name:{en:"Forked Tower: Blood Dead Stars Vengeful Direction Strategy",de:"Fork-Turm: Blut Astronomischer Trio Rache-Richtungs Strategy",fr:"Tour fourchue : Sang - Stratégie de direction vengeresse du trio de la Fosse",cn:"两歧塔力之塔 星头三兄弟 复仇方向策略",ko:"포크타워: 별머리 삼인조 복수의 파이가/블리자가/바이오가 방향 전략",tc:"兩歧塔力之塔 星頭三兄弟 復仇方向策略"},type:"select",options:{en:{"Direction: Just call the 8-way direction of the safe spot.":"direction","Waymark: Call the ABBA/FOE/CAFE Waymark of the safe spot.":"waymark","Both: Call both direction and waymark of the safe spot.":"both"},de:{"Richtung: Nennen Sie einfach die 8-Wege-Richtung des sicheren Ortes.":"direction","Wegmarkierung: Nennen Sie die ABBA/FOE/CAFE-Wegmarkierung des sicheren Ortes.":"waymark","Beides: Nennen Sie sowohl die Richtung als auch die Wegmarkierung des sicheren Ortes.":"both"},cn:{"方向: 仅提示安全点八方方向。":"direction","标点: 根据 ABBA/FOE/CAFE 坐标播报安全点。":"waymark","全部: 同时播报安全点的方向和标点。":"both"},ko:{"방향: 안전 지점의 8방향만 호출합니다.":"direction","바닥징: 안전 지점의 ABBA/FOE/CAFE 바닥징을 호출합니다.":"waymark","둘 다: 안전 지점의 방향과 바닥징을 모두 호출합니다.":"both"},tc:{"方向: 僅提示安全點八方方向.":"direction","標點: 根據 ABBA/FOE/CAFE 坐標播報安全點.":"waymark","全部: 同時播報安全點的方向和標點.":"both"}},default:"direction"},{id:"marbleDragonImitationRainStrategy",name:{en:"Forked Tower: Blood Marble Dragon Imitation Rain 1 and 5 Strategy",de:"Fork-Turm: Blut Marmordrache Falscher Regen 1 und 5 Strategie",fr:"Tour fourchue : Sang - Stratégie Réplique de pluie 1 et 5 du dragon marmoréen",cn:"两歧塔力之塔 大理石龙 仿效雨 1和5 策略",ko:"포크타워: 대리석 드래곤 모방된 비 1, 5 전략",tc:"兩歧塔力之塔 大理石龍 仿效雨 1和5 策略"},type:"select",options:{en:{"Cross-based: Calls based on southern cross puddle.":"cross","Ice-based: Calls based on Ice Puddle nearest to wall.":"ice"},de:{"Kreuzbasiert: Ansagen basieren auf der südlichen Kreuzpfütze.":"cross","Eisbasiert: Ansagen basieren auf der Eispfütze, die der Wand am nächsten liegt.":"ice"},cn:{"十字基准: 根据十字冰圈位置提示":"cross","冰基准: 根据离墙最近的冰圈提示":"ice"},ko:{"십자 기준: 남쪽 십자 장판에 따라 호출":"cross","얼음 기준: 벽에 가장 가까운 얼음 장판에 따라 호출":"ice"},tc:{"十字基準: 根據十字冰圈位置提示":"cross","冰基準: 根據離牆最近的冰圈提示":"ice"}},default:"cross"},{id:"magitaurDaggers",name:{en:"Forked Tower: Blood Magitaur Dagger Strategy",de:"Fork-Turm: Blut Magitaurus Dolchstrategie",fr:"Tour fourchue : Sang - Stratégie des dagues du magitaure",cn:"两歧塔力之塔 魔陶洛斯 暗杀短剑 策略",ko:"포크타워: 마기타우로스 단검 전략",tc:"兩歧塔力之塔 魔陶洛斯 暗殺短劍 策略"},type:"select",options:{en:{"BAP Daggers (Number and Letter Floor Markers)":"bap","No strategy (Y-Pattern and ⅄-Pattern)":"none"},de:{"BAP Dolche (Zahlen und Buchstaben Bodenmarkierungen)":"bap","Keine Strategie (Y-Muster und ⅄-Muster)":"none"},cn:{"BAP短剑标记(数字和字母场景标记)":"bap","无特定策略(Y型与⅄型)":"none"},ko:{"BAP 단검 (숫자 및 알파벳 바닥 징)":"bap","전략 없음 (Y-패턴 및 ⅄-패턴)":"none"},tc:{"BAP短劍標記(數字和字母場景標記)":"bap","無特定策略(Y型與⅄型)":"none"}},default:"none"}],timelineFile:"occult_crescent_south_horn.txt",initData:()=>({demonTabletChiselTargets:[],demonTabletRotationCounter:0,demonTabletIsFrontSide:!0,demonTabletCometSouthTargets:[],demonTabletCometNorthTargets:[],demonTabletHasMeteor:!1,deadStarsIsSlice2:!1,deadStarsSliceTargets:[],deadStarsFirestrikeTargets:[],deadStarsIsVengeful:!1,deadStarsVengeful1:[],deadStarsVengeful2:[],deadStarsOozeCount:0,deadStarsWasHitByOoze:!1,deadStarsWasVennDiagramed:!1,deadStarsLiquifiedNereid:[],deadStarsLiquifiedTriton:[],deadStarsSnowballTetherCount:0,prongedPassageActLoc:{},prongedPassageIdolCastCount:{north:0,south:0},marbleDragonImitationRainCount:0,marbleDragonImitationBlizzardCount:0,marbleDragonImitationRainCrosses:[],marbleDragonTankbusterFilter:!1,marbleDragonDelugeTargets:[],marbleDragonIsFrigidDive:!1,marbleDragonHasWickedWater:!1,magitaurCriticalBlowCount:0,magitaurRuneTargets:[],magitaurRuinousRuneCount:0,magitaurRune2Targets:[],magitaurLancelightCount:0}),resetWhenOutOfCombat:!1,timelineTriggers:[{id:"Occult Crescent Marble Dragon Draconiform Motion Bait",regex:/Draconiform Motion/,beforeSeconds:6.3,alertText:(data,_matches,output)=>{if(data.marbleDragonImitationRainDir!==void 0&&data.marbleDragonImitationRainCount<6)return output.baitCleaveThenDir({dir:output[data.marbleDragonImitationRainDir]()});if(data.marbleDragonImitationRainCount>=6){if(data.marbleDragonTwisterClock==="clockwise")return output.baitCleaveThenDir({dir:output.northSouth()});if(data.marbleDragonTwisterClock==="counterclockwise")return output.baitCleaveThenDir({dir:output.eastWest()})}return output.baitCleave()},outputStrings:{east:outputs_default.east,west:outputs_default.west,eastWest:{en:"East/West",de:"Osten/Westen",fr:"Est/Ouest",cn:"东/西",ko:"동/서",tc:"東/西"},northSouth:{en:"North/South",de:"Norden/Süden",fr:"Nord/Sud",cn:"南/北",ko:"남/북",tc:"南/北"},baitCleave:{en:"Bait Cleave",de:"Cleave ködern",fr:"Attirez le cleave",cn:"诱导顺劈",ko:"휩쓸기 유도",tc:"誘導順劈"},baitCleaveThenDir:{en:"Bait Cleave => ${dir}",de:"Cleave ködern => ${dir}",fr:"Attirez le cleave => ${dir}",cn:"诱导顺劈 => ${dir}",ko:"휩쓸기 유도 => ${dir}",tc:"誘導順劈 => ${dir}"}}},{id:"Occult Crescent Magitaur Rune Axe Square Position",regex:/Rune Axe/,beforeSeconds:7,alertText:(_data,_matches,output)=>output.squarePosition(),outputStrings:{squarePosition:{en:"Rune Axe Square Position",de:"Runenaxt Viereck Position",fr:"Position carré Hache runique",cn:"符文之斧方块站位",ko:"룬 도끼 플랫폼 위치로",tc:"符文之斧方塊站位"}}},{id:"Occult Crescent Magitaur Holy Lance Square Position",regex:/Holy Lance/,beforeSeconds:7,alertText:(_data,_matches,output)=>output.squarePosition(),outputStrings:{squarePosition:{en:"Holy Lance Square Position",de:"Heiligenspeer Viereck Position",fr:"Position carré Lance sacrée",cn:"圣枪方块站位",ko:"신성한 창 플랫폼 위치로",tc:"聖槍方塊站位"}}}],triggers:[{id:"Occult Crescent South Horn Critical Encounter",type:"ActorControl",netRegex:{command:"80000014"},run:(data,matches)=>{if(matches.data0==="00"){data.ce!==void 0&&data.options.Debug&&console.log(`Stop CE: ${data.ce}`),data.StopCombat(),delete data.ce;return}delete data.ce;let ceId=matches.data0.toUpperCase();for(let key in ceIds)if(ceIds[key]===ceId){data.options.Debug&&console.log(`Start CE: ${key} (${ceId})`),data.ce=key;return}data.options.Debug&&console.log(`Start CE: ??? (${ceId})`)}},{id:"Occult Crescent South Horn Phantom Job Tracker",type:"GainsEffect",netRegex:{effectId:[...phantomJobEffectIds],capture:!0},condition:conditions_default.targetIsYou(),run:(data,matches)=>{data.phantomJob=matches.effectId;let jobData=matches.count?.padStart(4,"0");jobData!==void 0&&(data.phantomJobLevel=parseInt(jobData.slice(2),16))}},{id:"Occult Crescent Forked Tower: Blood Clear Data",type:"SystemLogMessage",netRegex:{id:"7DE",capture:!1},run:data=>{delete data.demonTabletIsFrontRight,delete data.demonTabletCometeor,delete data.demonTabletMeteor,delete data.demonTabletGravityTowers,delete data.deadStarsOoze,delete data.deadStarsSnowballTetherDirNum,delete data.marbleDragonImitationRainDir,delete data.marbleDragonTwisterClock,delete data.marbleDragonDiveDirNum,delete data.magitaurRuneAxeDebuff,delete data.magitaurBigRune2Target,delete data.bossDir,delete data.playerDir,data.demonTabletChiselTargets=[],data.demonTabletRotationCounter=0,data.demonTabletIsFrontSide=!0,data.demonTabletCometSouthTargets=[],data.demonTabletCometNorthTargets=[],data.demonTabletHasMeteor=!1,data.deadStarsIsSlice2=!1,data.deadStarsSliceTargets=[],data.deadStarsFirestrikeTargets=[],data.deadStarsIsVengeful=!1,data.deadStarsVengeful1=[],data.deadStarsVengeful2=[],data.deadStarsOozeCount=0,data.deadStarsWasHitByOoze=!1,data.deadStarsWasVennDiagramed=!1,data.deadStarsLiquifiedNereid=[],data.deadStarsLiquifiedTriton=[],data.deadStarsSnowballTetherCount=0,data.prongedPassageActLoc={},data.prongedPassageIdolCastCount={north:0,south:0},data.marbleDragonImitationRainCount=0,data.marbleDragonImitationBlizzardCount=0,data.marbleDragonImitationRainCrosses=[],data.marbleDragonTankbusterFilter=!1,data.marbleDragonDelugeTargets=[],data.marbleDragonIsFrigidDive=!1,data.marbleDragonHasWickedWater=!1,data.magitaurCriticalBlowCount=0,data.magitaurRuneTargets=[],data.magitaurRuinousRuneCount=0,data.magitaurRune2Targets=[],data.magitaurLancelightCount=0}},{id:"Occult Crescent Cloister Demon Tidal Breath",type:"StartsUsing",netRegex:{source:"Cloister Demon",id:"A190",capture:!1},response:Responses.getBehind()},{id:"Occult Crescent Berserker Scathing Sweep",type:"StartsUsing",netRegex:{source:"Crescent Berserker",id:"A6C3",capture:!1},response:Responses.getBehind()},{id:"Occult Crescent Crescent Berserker Damage Up",type:"GainsEffect",netRegex:{effectId:"3D",target:"Crescent Berserker",capture:!0},condition:data=>data.phantomJob===void 0||data.phantomJobLevel===void 0?!1:occult_crescent_common_default.canDispel(data.phantomJob,data.phantomJobLevel),infoText:(_data,matches,output)=>output.dispel({name:matches.target}),outputStrings:{dispel:{en:"Dispel ${name}",de:"Entferne ${name}",fr:"Dissipez ${name}",ja:"${name}にバフ解除",cn:"驱散 ${name} 的BUFF",ko:"${name} 버프 해제",tc:"驅散 ${name} 的BUFF"}}},{id:"Occult Crescent Hinkypunk Dread Dive",type:"StartsUsing",netRegex:{source:"Hinkypunk",id:"A1A4",capture:!0},response:Responses.tankBuster()},{id:"Occult Crescent Hinkypunk Shades Nest",type:"StartsUsing",netRegex:{source:"Hinkypunk",id:["A19C","A19D","A430","A431"],capture:!0},suppressSeconds:1,response:Responses.getIn(),run:(_data,matches)=>console.log(`Shades Nest: ${matches.id}`)},{id:"Occult Crescent Hinkypunk Shades Crossing",type:"StartsUsing",netRegex:{source:"Hinkypunk",id:["A19F","A1A0","A432","A433"],capture:!0},suppressSeconds:1,response:Responses.getIntercards(),run:(_data,matches)=>console.log(`Shades Nest: ${matches.id}`)},{id:"Occult Crescent Hinkypunk Lamplight",type:"StartsUsing",netRegex:{source:"Hinkypunk",id:["A1A5","A310"],capture:!1},suppressSeconds:1,response:Responses.aoe()},{id:"Occult Crescent Black Star Choco Windstorm",type:"StartsUsing",netRegex:{source:"Black Star",id:"A0BB",capture:!1},response:Responses.getOut()},{id:"Occult Crescent Black Star Choco Cyclone",type:"StartsUsing",netRegex:{source:"Black Star",id:"A0BC",capture:!1},response:Responses.getIn()},{id:"Occult Crescent Neo Garula Squash",type:"StartsUsing",netRegex:{source:"Neo Garula",id:"A0E5",capture:!0},response:Responses.tankBuster()},{id:"Occult Crescent Neo Garula Damage Up",type:"GainsEffect",netRegex:{effectId:"489",target:"Neo Garula",capture:!0},condition:data=>data.phantomJob===void 0||data.phantomJobLevel===void 0?!1:occult_crescent_common_default.canDispel(data.phantomJob,data.phantomJobLevel),infoText:(_data,matches,output)=>output.dispel({name:matches.target}),outputStrings:{dispel:{en:"Dispel ${name}",de:"Entferne ${name}",fr:"Dissipez ${name}",ja:"${name}にバフ解除",cn:"驱散 ${name} 的BUFF",ko:"${name} 버프 해제",tc:"驅散 ${name} 的BUFF"}}},{id:"Occult Crescent Lion Rampant Fearsome Glint",type:"StartsUsing",netRegex:{source:"Lion Rampant",id:"A1C3",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Death Claw Dirty Nails",type:"StartsUsing",netRegex:{source:"Death Claw",id:"A174",capture:!0},response:Responses.tankBuster()},{id:"Occult Crescent Death Claw Grip of Poison",type:"StartsUsing",netRegex:{source:"Death Claw",id:"A175",capture:!1},response:Responses.bleedAoe()},{id:"Occult Crescent Death Claw Vertical Crosshatch",type:"StartsUsing",netRegex:{source:"Death Claw",id:["A16B","A172"],capture:!1},response:Responses.getSidesThenFrontBack("alert")},{id:"Occult Crescent Death Claw Horizontal Crosshatch",type:"StartsUsing",netRegex:{source:"Death Claw",id:["A16C","A173"],capture:!1},response:Responses.getFrontBackThenSides("alert")},{id:"Occult Crescent Repaired Lion Holy Blaze",type:"StartsUsing",netRegex:{source:"Repaired Lion",id:"A151",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Repaired Lion Scratch",type:"StartsUsing",netRegex:{source:"Repaired Lion",id:"A155",capture:!0},response:Responses.tankBuster()},{id:"Occult Crescent Nymian Petalodus Hydrocleave",type:"StartsUsing",netRegex:{source:"Nymian Petalodus",id:"A88D",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Giant Bird Gale Cannon",type:"StartsUsing",netRegex:{source:"Giant Bird",id:"A13A",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Sisyphus Trounce",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A3F4",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Sisyphus Thunder IV",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A407",capture:!1},response:Responses.aoe()},{id:"Occult Crescent Sisyphus Thunderous Memory Wedge",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A3FA",capture:!0},suppressSeconds:1,infoText:(_data,matches,output)=>{let intercardSafe=["dirN","dirE","dirS","dirW"],cardinalSafe=["dirNE","dirSE","dirSW","dirNW"],heading=parseFloat(matches.heading),dirNum=Directions.hdgTo8DirNum(heading),dir=Directions.output8Dir[dirNum];return dir===void 0?output.unknown():cardinalSafe.includes(dir)?output.cardinals():intercardSafe.includes(dir)?output.intercards():(console.log("ID: ",matches.id," heading: ",matches.heading," unknown dir???"),output.unknown())},outputStrings:{intercards:outputs_default.intercards,cardinals:outputs_default.cardinals,unknown:outputs_default.unknown}},{id:"Occult Crescent Sisyphus Thunderous Memory In",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A3F[78]",capture:!1},suppressSeconds:1,response:Responses.getIn()},{id:"Occult Crescent Sisyphus Thunderous Memory Out",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A3F[56]",capture:!1},suppressSeconds:1,response:Responses.getOut()},{id:"Occult Crescent Sisyphus Resounding Memory Collector",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A3FA",capture:!0},suppressSeconds:1,run:(data,matches)=>{let intercardSafe=["dirN","dirE","dirS","dirW"],cardinalSafe=["dirNE","dirSE","dirSW","dirNW"],heading=parseFloat(matches.heading),dirNum=Directions.hdgTo8DirNum(heading),dir=Directions.output8Dir[dirNum];dir===void 0?data.sisyphusResoundingMemoryWedge="unknown":cardinalSafe.includes(dir)?data.sisyphusResoundingMemoryWedge="cardinals":intercardSafe.includes(dir)?data.sisyphusResoundingMemoryWedge="intercards":(console.log("ID: ",matches.id," heading: ",matches.heading," unknown dir???"),delete data.sisyphusResoundingMemoryWedge)}},{id:"Occult Crescent Sisyphus Resounding Memory",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A3F[CD]",capture:!0},delaySeconds:.3,infoText:(data,matches,output)=>{let dir=matches.id==="A3FC"?"out":"in",wedge=data.sisyphusResoundingMemoryWedge??"unknown";return output.combined({dir:output[dir](),wedge:output[wedge]()})},run:data=>delete data.sisyphusResoundingMemoryWedge,outputStrings:{in:outputs_default.in,out:outputs_default.out,cardinals:outputs_default.cardinals,intercards:outputs_default.intercards,unknown:outputs_default.unknown,combined:{en:"${dir} + ${wedge}",de:"${dir} + ${wedge}",fr:"${dir} + ${wedge}",cn:"${dir} + ${wedge}",ko:"${dir} + ${wedge}",tc:"${dir} + ${wedge}"}}},{id:"Occult Crescent Sisyphus Thrice Come Thunder",type:"StartsUsing",netRegex:{source:"Sisyphus",id:"A3FF",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dodge expanding rings",de:"Weiche größer werdende Ringe aus",fr:"Esquivez les anneaux en expansion",cn:"躲避扩散环",ko:"퍼지는 고리 장판 피하기",tc:"躲避擴散環"}}},{id:"Occult Crescent Dehumidifier Fluid Swing",type:"StartsUsing",netRegex:{source:"Dehumidifier",id:"768F",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Advanced Aevis Zombie Breath",type:"StartsUsing",netRegex:{source:"Advanced Aevis",id:"A414",capture:!1},response:Responses.getBehind()},{id:"Occult Crescent Advanced Aevis Triple Flight",type:"StartsUsing",netRegex:{source:"Advanced Aevis",id:"A41C",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"In => Out => Sides",de:"Rein => Raus => Seiten",fr:"Intérieur => Extérieur => Côtés",cn:"靠近 => 远离 => 两侧",ko:"안 => 밖 => 양 옆",tc:"靠近 => 遠離 => 兩側"}}},{id:"Occult Crescent Advanced Aevis Quarry Lake",type:"StartsUsing",netRegex:{source:"Advanced Aevis",id:"A41[23]",capture:!1},suppressSeconds:1,response:Responses.lookAway()},{id:"Occult Crescent Advanced Aevis Breath Wing",type:"StartsUsing",netRegex:{source:"Advanced Aevis",id:"A418",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Out => In => Sides",de:"Raus => Rein => Seiten",fr:"Extérieur => Intérieur => Côtés",cn:"远离 => 靠近 => 两侧",ko:"밖 => 안 => 양 옆",tc:"遠離 => 靠近 => 兩側"}}},{id:"Occult Crescent Ropross Biting Scratch",type:"StartsUsing",netRegex:{source:"Ropross",id:"A1AC",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Ropross Aero IV",type:"StartsUsing",netRegex:{source:"Ropross",id:"A1AF",capture:!1},response:Responses.aoe()},{id:"Occult Crescent Lifereaper Soul Sweep",type:"StartsUsing",netRegex:{source:"Lifereaper",id:["A4C1","A4C5"],capture:!1},response:Responses.getBehind()},{id:"Occult Crescent Lifereaper Menace",type:"StartsUsing",netRegex:{source:"Lifereaper",id:["A4BF","A4C4"],capture:!1},response:Responses.getOut()},{id:"Occult Crescent Lifereaper Dismal Roar",type:"StartsUsing",netRegex:{source:"Lifereaper",id:"A4C9",capture:!1},response:Responses.aoe()},{id:"Occult Crescent Lifereaper Sweeping Charge",type:"StartsUsing",netRegex:{source:"Lifereaper",id:"A4C2",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Follow Dash => Get Behind",de:"Ansturm folgen => Geh hinter den Boss",fr:"Suivez la ruée => Placez-vous derrière",cn:"跟随冲锋 => 去背后",ko:"돌진 따라가기 => 보스 뒤로",tc:"跟隨衝鋒 => 去背後"}}},{id:"Occult Crescent Lifereaper Menacing Charge",type:"StartsUsing",netRegex:{source:"Lifereaper",id:"A4C3",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away After Dash",de:"Nach dem Ansturm weggehen",fr:"Éloignez-vous après la ruée",cn:"冲锋后远离",ko:"돌진 후 멀어지기",tc:"衝鋒後遠離"}}},{id:"Occult Crescent Gilded Headstone Flaring Epigraph",type:"StartsUsing",netRegex:{source:"Gilded Headstone",id:"A350",capture:!1},suppressSeconds:1,response:Responses.aoe()},{id:"Occult Crescent Gilded Headstone Epigraph",type:"StartsUsing",netRegex:{source:"Gilded Headstone",id:"A33E",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Gilded Headstone Erosive Eye Look Away",type:"StartsUsing",netRegex:{source:"Gilded Headstone",id:"A34[01]",capture:!1},response:Responses.lookAway()},{id:"Occult Crescent Gilded Headstone Erosive Eye Look Towards",type:"StartsUsing",netRegex:{source:"Gilded Headstone",id:"A34[23]",capture:!1},response:Responses.lookTowards()},{id:"Occult Crescent Execrator Mini",type:"StartsUsing",netRegex:{source:"Execrator",id:"A826",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Execrator Dark Mist",type:"StartsUsing",netRegex:{source:"Execrator",id:"A828",capture:!1},response:Responses.getOut()},{id:"Occult Crescent Observer Stare",type:"StartsUsing",netRegex:{source:"Observer",id:"A904",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Observer Oogle",type:"StartsUsing",netRegex:{source:"Observer",id:"A823",capture:!1},response:Responses.lookAway()},{id:"Occult Nammu Receding Twin Tides",type:"StartsUsing",netRegex:{source:"Nammu",id:"A32D",capture:!1},response:Responses.getOutThenIn()},{id:"Occult Nammu Encroaching Twin Tides",type:"StartsUsing",netRegex:{source:"Nammu",id:"A330",capture:!1},response:Responses.getInThenOut()},{id:"Occult Nammu Left Twin Tentacle",type:"StartsUsing",netRegex:{source:"Nammu",id:"A333",capture:!1},response:Responses.goRightThenLeft()},{id:"Occult Nammu Right Twin Tentacle",type:"StartsUsing",netRegex:{source:"Nammu",id:"A335",capture:!1},response:Responses.goLeftThenRight()},{id:"Occult Nammu Void Water IV",type:"StartsUsing",netRegex:{source:"Nammu",id:"A33[9A]",capture:!1},suppressSeconds:1,response:Responses.aoe()},{id:"Occult Crescent Demon Tablet Demonic Dark II",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:"A306",capture:!1},response:Responses.bigAoe()},{id:"Occult Crescent Demon Tablet Ray of Dangers Near/Expulsion Afar",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:["A2F3","A2F4"],capture:!0},alertText:(_data,matches,output)=>matches.id==="A2F3"?output.out():output.inKnockback(),outputStrings:{out:outputs_default.out,inKnockback:{en:"In => Knockback",de:"Rein => Rückstoß",fr:"Intérieur => Poussée",cn:"内 => 击退",ko:"안 => 넉백",tc:"內 => 擊退"}}},{id:"Occult Crescent Demon Tablet Ray of Expulsion Afar Knockback",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:"A2F4",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-6,response:Responses.knockback()},{id:"Occult Crescent Demon Tablet Occult Chisel",type:"HeadMarker",netRegex:{id:[headMarkerData.demonTabletTankbuster],capture:!0},response:(data,matches,output)=>{if(output.responseOutputStrings={tankbustersOnPlayers:{en:"Tankbusters on ${player1}, ${player2}, ${player3}",de:"Tankbusters auf ${player1}, ${player2}, ${player3}",fr:"Tank busters sur ${player1}, ${player2}, ${player3}",cn:"坦克死刑点 ${player1}, ${player2}, ${player3}",ko:"탱버 대상자 ${player1}, ${player2}, ${player3}",tc:"坦克死刑點 ${player1}, ${player2}, ${player3}"},tankBusterOnYou:outputs_default.tankBusterOnYou},data.demonTabletChiselTargets.push(matches.target),data.demonTabletChiselTargets.length<3)return;let target1=data.demonTabletChiselTargets[0],target2=data.demonTabletChiselTargets[1],target3=data.demonTabletChiselTargets[2];return data.me===target1||data.me===target2||data.me===target3?{alertText:output.tankBusterOnYou()}:{infoText:output.tankbustersOnPlayers({player1:data.party.member(target1),player2:data.party.member(target2),player3:data.party.member(target3)})}},run:data=>{data.demonTabletChiselTargets.length===3&&(data.demonTabletChiselTargets=[])}},{id:"Occult Crescent Demon Tablet Demonograph of Dangears Near/Expulsion Afar",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:["A2F6","A2F7"],capture:!0},alertText:(_data,matches,output)=>matches.id==="A2F6"?output.out():output.inKnockback(),outputStrings:{out:outputs_default.out,inKnockback:{en:"In => Knockback",de:"Rein => Rückstoß",fr:"Intérieur => Poussée",cn:"内 => 击退",ko:"안 => 넉백",tc:"內 => 擊退"}}},{id:"Occult Crescent Demon Tablet Demonograph of Expulsion Afar Knockback",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:"A2F7",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-6,response:Responses.knockback()},{id:"Occult Crescent Demon Tablet Rotate Left/Right",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:["A302","A301"],capture:!0},promise:async(data,matches)=>{if(data.demonTabletRotationCounter%2)return;let combatants=(await callOverlayHandler({call:"getCombatants",names:[data.me]})).combatants,me=combatants[0];if(combatants.length!==1||me===void 0){console.error(`Occult Crescent Demon Tablet Rotate Left/Right: Wrong combatants count ${combatants.length}`);return}let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Demon Tablet Rotate Left/Right: Wrong actor count ${actors.length}`);return}let bossDirNum=Directions.hdgTo4DirNum(actor.Heading),playerDirNum=(y=>y<demonTabletCenterY?0:y>demonTabletCenterY?2:-1)(me.PosY);data.demonTabletIsFrontSide=playerDirNum===bossDirNum},alertText:(data,matches,output)=>data.demonTabletRotationCounter%2?data.demonTabletIsFrontSide&&data.triggerSetConfig.demonTabletRotation==="optimization"?matches.id==="A301"?output.goRightAround():output.goLeftAround():matches.id==="A301"?output.leftBehind():output.rightBehind():data.demonTabletIsFrontSide&&data.triggerSetConfig.demonTabletRotation!=="optimization"?matches.id==="A301"?output.leftThenGetBehind():output.rightThenGetBehind():matches.id==="A301"?output.left():output.right(),run:data=>{data.demonTabletRotationCounter=data.demonTabletRotationCounter+1},outputStrings:{left:outputs_default.left,right:outputs_default.right,leftBehind:{en:"Left (Behind Boss)",de:"Links (Hinter den Boss)",fr:"Gauche (derrière le boss)",cn:"左侧 (Boss后方)",ko:"왼쪽 (보스 뒤)",tc:"左側 (Boss後方)"},rightBehind:{en:"Right (Behind Boss)",de:"Rechts (Hinter den Boss)",fr:"Droite (derrière le boss)",cn:"右侧 (Boss后方)",ko:"오른쪽 (보스 뒤)",tc:"右側 (Boss後方)"},leftThenGetBehind:{en:"Left => Get Behind",de:"Links => Hinter den Boss",fr:"Gauche => Allez derrière",cn:"左侧 => 去Boss后方",ko:"왼쪽 => 보스 뒤로",tc:"左側 => 去Boss後方"},rightThenGetBehind:{en:"Right => Get Behind",de:"Rechts => Hinter den Boss",fr:"Droite => Allez derrière",cn:"右侧 => 去Boss后方",ko:"오른쪽 => 보스 뒤로",tc:"右側 => 去Boss後方"},goRightAround:{en:"Go Right and Around",de:"Geh nach Rechts und drumherum",fr:"Allez à droite et contournez",cn:"右侧绕行",ko:"오른쪽으로 돌아가기",tc:"右側繞行"},goLeftAround:{en:"Go Left and Around",de:"Geh nach Links und drumherum",fr:"Allez à gauche et contournez",cn:"左侧绕行",ko:"왼쪽으로 돌아가기",tc:"左側繞行"}}},{id:"Occult Crescent Demon Tablet Cometeor of Dangers Near/Expulsion Afar",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:["A2E4","A2E5"],capture:!0},preRun:(data,matches)=>{data.demonTabletCometeor=matches.id==="A2E4"?"near":"afar"},delaySeconds:.5,promise:async data=>{let meteors=(await callOverlayHandler({call:"getCombatants"})).combatants.filter(c=>c.BNpcID===2014582),meteor=meteors[0];if(meteor===void 0||meteors.length!==1){console.error(`Occult Crescent Demon Tablet Cometeor of Dangers Near/Expulsion Afar: Wrong meteor count ${meteors.length}`);return}meteor.PosY===349?data.demonTabletMeteor="north":meteor.PosY===409&&(data.demonTabletMeteor="south")},alertText:(data,matches,output)=>{let north1=data.demonTabletCometNorthTargets[0],north2=data.demonTabletCometNorthTargets[1],south1=data.demonTabletCometSouthTargets[0],south2=data.demonTabletCometSouthTargets[1];if(data.me===north1||data.me===north2||data.me===south1||data.me===south2)return;let mech=matches.id==="A2E4"?"out":"inKnockback",dir=((hasMeteor,meteorDir)=>{if(meteorDir!==void 0){if(hasMeteor)return meteorDir;if(meteorDir==="north")return"south";if(meteorDir==="south")return"north"}return"unknown"})(data.demonTabletHasMeteor,data.demonTabletMeteor);return dir==="unknown"?data.demonTabletHasMeteor?output.hasMeteorMech({mech:output[mech]()}):output[mech]():data.demonTabletHasMeteor?output.hasMeteorDirMech({dir:output[dir](),mech:output[mech]()}):output.dirMech({dir:output[dir](),mech:output[mech]()})},run:data=>{data.demonTabletCometNorthTargets.length===2&&data.demonTabletCometSouthTargets.length===2&&(data.demonTabletCometNorthTargets=[],data.demonTabletCometSouthTargets=[])},outputStrings:{north:outputs_default.north,south:outputs_default.south,out:outputs_default.out,inKnockback:{en:"In => Knockback",de:"Rein => Rückstoß",fr:"Intérieur => Poussée",cn:"内 => 击退",ko:"안 => 넉백",tc:"內 => 擊退"},dirMech:{en:"${dir} & ${mech}",de:"${dir} & ${mech}",fr:"${dir} et ${mech}",cn:"${dir} 和 ${mech}",ko:"${dir} & ${mech}",tc:"${dir} 和 ${mech}"},hasMeteorMech:{en:"Meteor on YOU, ${mech}",de:"Meteor auf DIR, ${mech}",fr:"Météore sur VOUS, ${mech}",cn:"陨石点名, ${mech}",ko:"메테오 대상자, ${mech}",tc:"隕石點名, ${mech}"},hasMeteorDirMech:{en:"Meteor on YOU, Go ${dir} & ${mech}",de:"Meteor auf DIR, Geh nach ${dir} & ${mech}",fr:"Météore sur VOUS, allez ${dir} et ${mech}",cn:"陨石点名, 去${dir} 并 ${mech}",ko:"메테오 대상자, ${dir}으로 & ${mech}",tc:"隕石點名, 去${dir} 並 ${mech}"}}},{id:"Occult Crescent Demon Tablet Cometeor of Dangers Near/Expulsion Afar Knockback",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:"A2E5",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-6,response:Responses.knockback()},{id:"Occult Crescent Demon Tablet Crater Later Gains Effect",type:"GainsEffect",netRegex:{effectId:"1102",capture:!0},condition:conditions_default.targetIsYou(),run:data=>{data.demonTabletHasMeteor=!0}},{id:"Occult Crescent Demon Tablet Crater Later Loses Effect",type:"LosesEffect",netRegex:{effectId:"1102",capture:!0},condition:conditions_default.targetIsYou(),delaySeconds:6,run:data=>{data.demonTabletHasMeteor=!1}},{id:"Occult Crescent Demon Tablet Portentous Comet",type:"HeadMarker",netRegex:{id:[headMarkerData.demonTabletLaunchSouthStack,headMarkerData.demonTabletLaunchNorthStack],capture:!0},condition:(data,matches)=>(matches.id===headMarkerData.demonTabletLaunchSouthStack&&data.demonTabletCometSouthTargets.push(matches.target),matches.id===headMarkerData.demonTabletLaunchNorthStack&&data.demonTabletCometNorthTargets.push(matches.target),data.demonTabletCometNorthTargets.length===2&&data.demonTabletCometSouthTargets.length===2),delaySeconds:data=>{let north1=data.demonTabletCometNorthTargets[0],north2=data.demonTabletCometNorthTargets[1],south1=data.demonTabletCometSouthTargets[0],south2=data.demonTabletCometSouthTargets[1];return data.me===north1||data.me===north2||data.me===south1||data.me===south2?0:9.7},durationSeconds:data=>{let north1=data.demonTabletCometNorthTargets[0],north2=data.demonTabletCometNorthTargets[1],south1=data.demonTabletCometSouthTargets[0],south2=data.demonTabletCometSouthTargets[1];return data.me===north1||data.me===north2||data.me===south1||data.me===south2?16.7:7},response:(data,_matches,output)=>{output.responseOutputStrings={stackLaunchTowardsBoss:{en:"Stack, Launch towards Boss",de:"Sammeln, Fliege zum Boss",fr:"Package, lancement vers le boss",cn:"集合, 向Boss方向击飞",ko:"쉐어, 보스를 향해 발사",tc:"集合, 向Boss方向擊飛"},stackLaunchOverBoss:{en:"Stack, Launch over Boss",de:"Sammeln, Fliege über den Boss",fr:"Package, lancement par-dessus le boss",cn:"集合, 越过Boss击飞",ko:"쉐어, 보스를 넘어 발사",tc:"集合, 越過Boss擊飛"},goNorthOutStackOnYou:{en:"Go North Out => Stack Launch Marker on You",de:"Geh nördlich raus => Sammel-Flug Marker auf DIR",fr:"Allez Nord extérieur => Package du marqueur de lancement sur vous",cn:"去上方外侧 => 集合击飞点名",ko:"북쪽 바깥으로 => 쉐어 발사 대상자",tc:"去上方外側 => 集合擊飛點名"},goNorthInStackOnYou:{en:"Go North In (Knockback) => Stack Launch Marker on You",de:"Geh nördlich rein (Rückstoß) => Sammel-Flug Marker auf DIR",fr:"Allez Nord intérieur (poussée) => Package du marqueur de lancement sur vous",cn:"去上方内侧 (击退) => 集合击飞点名",ko:"북쪽 안쪽으로 (넉백) => 쉐어 발사 대상자",tc:"去上方內側 (擊退) => 集合擊飛點名"},goSouthOutStackOnYou:{en:"Go South Out => Stack Launch Marker on You",de:"Geh südlich raus => Sammel-Flug Marker auf DIR",fr:"Allez Sud extérieur => Package du marqueur de lancement sur vous",cn:"去下方外侧 => 集合击飞点名",ko:"남쪽 바깥으로 => 쉐어 발사 대상자",tc:"去下方外側 => 集合擊飛點名"},goSouthInStackOnYou:{en:"Go South In (Knockback) => Stack Launch Marker on You",de:"Geh südlich rein (Rückstoß) => Sammel-Flug Marker auf DIR",fr:"Allez Sud intérieur (poussée) => Package du marqueur de lancement sur vous",cn:"去下方内侧 (击退) => 集合击飞点名",ko:"남쪽 안쪽으로 (넉백) => 쉐어 발사 대상자",tc:"去下方內側 (擊退) => 集合擊飛點名"}};let north1=data.demonTabletCometNorthTargets[0],north2=data.demonTabletCometNorthTargets[1],south1=data.demonTabletCometSouthTargets[0],south2=data.demonTabletCometSouthTargets[1];return data.me===north1||data.me===north2?data.demonTabletCometeor==="near"?{alertText:output.goSouthOutStackOnYou()}:{alertText:output.goSouthInStackOnYou()}:data.me===south1||data.me===south2?data.demonTabletCometeor==="near"?{alertText:output.goNorthOutStackOnYou()}:{alertText:output.goNorthInStackOnYou()}:data.demonTabletHasMeteor?{alertText:output.stackLaunchOverBoss()}:{infoText:output.stackLaunchTowardsBoss()}}},{id:"Occult Crescent Demon Tablet Summon",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:"A30D",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Add Positions and Out",de:"Positioniere Add und Raus",fr:"Positions des adds et extérieur",cn:"小怪站位并远离",ko:"쫄 위치 및 밖으로",tc:"小怪站位並遠離"}}},{id:"Occult Crescent Demon Tablet Gravity Towers Collect",type:"StartsUsingExtra",netRegex:{id:"A2F1",capture:!0},suppressSeconds:1,run:(data,matches)=>{if(parseFloat(matches.y)<demonTabletCenterY){data.demonTabletGravityTowers="north";return}data.demonTabletGravityTowers="south"}},{id:"Occult Crescent Demon Tablet Gravity of Dangears Near/Expulsion Afar",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:["A2EA","AA01"],capture:!0},alertText:(data,matches,output)=>{let towers=data.demonTabletGravityTowers==="north"?output.north():data.demonTabletGravityTowers==="south"?output.south():void 0;return matches.id==="A2EA"?towers!==void 0?output.dirOutThenTowers({dir:towers}):output.goTowerSideOut():towers!==void 0?output.dirInThenTowers({dir:towers}):output.goTowerSideOut()},outputStrings:{north:outputs_default.north,south:outputs_default.south,dirOutThenTowers:{en:"${dir} Out => Towers",de:"${dir} Raus => Türme",fr:"${dir} extérieur => Tours",cn:"${dir} 外侧 => 塔",ko:"${dir} 밖으로 => 탑",tc:"${dir} 外側 => 塔"},goTowerSideOut:{en:"Go Towers Side and Out",de:"Geh zu den Turm-Seiten und Raus",fr:"Allez du côté des tours, extérieur",cn:"去塔侧并远离",ko:"탑 쪽 밖으로",tc:"去塔側並遠離"},dirInThenTowers:{en:"${dir} In => Knockback => Towers",de:"${dir} Rein => Rückstoß => Türme",fr:"${dir} intérieur => Poussée => Tours",cn:"${dir} 内侧 => 击退 => 塔",ko:"${dir} 안 => 넉백 => 탑",tc:"${dir} 內側 => 擊退 => 塔"},goTowerSideIn:{en:"Go Towers Side and In => Knockback",de:"Geh zu den Turm-Seiten und Rein => Rückstoß",fr:"Allez du côté des tours, intérieur => Poussée",cn:"去塔侧并内侧 => 击退",ko:"탑 쪽 안으로 => 넉백",tc:"去塔側並內側 => 擊退"}}},{id:"Occult Crescent Demon Tablet Gravity of Dangears Near/Expulsion Afar Knockback",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:"AA01",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-6,response:Responses.knockback()},{id:"Occult Crescent Demon Tablet Erase Gravity Safe Corner (Early)",type:"StartsUsing",netRegex:{id:"A2E9",capture:!1},delaySeconds:.5,durationSeconds:21,promise:async data=>{let statues=(await callOverlayHandler({call:"getCombatants"})).combatants.filter(c=>c.BNpcID===2014581);if(statues===void 0||statues.length!==4){console.error(`Occult Crescent Demon Tablet Summon Statue Locations: Wrong statue count ${statues.length}`);return}if(statues[0]===void 0){console.error("Occult Crescent Demon Tablet Summon Statue Locations: Invalid statue data.");return}let statue=statues[0],x=statue.PosX,y=statue.PosY;data.demonTabletIsFrontRight=demonTabletFindGravityCorner(x,y),data.demonTabletIsFrontRight===void 0&&console.error(`Occult Crescent Demon Tablet Statue Locations: Unrecognized coordinates (${x}, ${y})`)},infoText:(data,_matches,output)=>{if(data.demonTabletIsFrontRight!==void 0)return data.demonTabletIsFrontRight?output.frontRightLater():output.backLeftLater()},outputStrings:{frontRightLater:{en:"Front Right (Later)",de:"Vorne Rechts (Später)",fr:"Avant droite (après)",cn:"右前 (稍后)",ko:"앞 오른쪽 (나중에)",tc:"右前 (稍後)"},backLeftLater:{en:"Back Left (Later)",de:"Hinten Links (Später)",fr:"Arrière gauche (après)",cn:"左后 (稍后)",ko:"뒤 왼쪽 (나중에)",tc:"左後 (稍後)"}}},{id:"Occult Crescent Demon Tablet Erase Gravity Collect",type:"StartsUsingExtra",netRegex:{id:"A2EB",capture:!0},suppressSeconds:1,run:(data,matches)=>{let x=parseFloat(matches.x),y=parseFloat(matches.y);data.demonTabletIsFrontRight=demonTabletFindGravityCorner(x,y),data.demonTabletIsFrontRight===void 0&&console.error(`Occult Crescent Demon Tablet Erase Gravity Collect: Unrecognized coordinates (${x}, ${y})`)}},{id:"Occult Crescent Demon Tablet Gravity/Ground Towers",type:"StartsUsing",netRegex:{source:"Demon Tablet",id:["A2EA","AA01"],capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime),infoText:(data,_matches,output)=>{let corner=data.demonTabletIsFrontRight===void 0?output.safeCorner():data.demonTabletIsFrontRight?output.frontRight():output.backLeft();return output.towersThenSafeSpot({towers:output.getTowers(),corner})},outputStrings:{towersThenSafeSpot:{en:"${towers} => ${corner}",de:"${towers} => ${corner}",fr:"${towers} => ${corner}",cn:"${towers} => ${corner}",ko:"${towers} => ${corner}",tc:"${towers} => ${corner}"},getTowers:outputs_default.getTowers,frontRight:{en:"Front Right",de:"Vorne Rechts",fr:"Avant Droit",ja:"前右",cn:"右前",ko:"앞 오른쪽",tc:"右前"},backLeft:{en:"Back Left",de:"Hinten Links",fr:"Arrière Gauche",ja:"後左",cn:"左后",ko:"뒤 왼쪽",tc:"左後"},safeCorner:{en:"Safe Corner",de:"Sichere Ecken",fr:"Coin sûr",cn:"安全角落",ko:"안전한 구석",tc:"安全角落"}}},{id:"Occult Crescent Demon Tablet Gravity/Ground Tower Explosion",type:"Ability",netRegex:{source:"Demon Tablet",id:["A2F1","A2EF"],capture:!1},suppressSeconds:1,alertText:(data,_matches,output)=>data.demonTabletIsFrontRight===void 0?output.avoidFallingStatues():data.demonTabletIsFrontRight?output.frontRight():output.backLeft(),outputStrings:{avoidFallingStatues:{en:"Avoid Falling Statues",de:"Vermeide fallende Statuen",fr:"Évitez les statues qui tombent",cn:"躲避下落雕像",ko:"떨어지는 석상 피하기",tc:"躲避下落雕像"},frontRight:{en:"Front Right",de:"Vorne Rechts",fr:"Avant Droit",ja:"前右",cn:"右前",ko:"앞 오른쪽",tc:"右前"},backLeft:{en:"Back Left",de:"Hinten Links",fr:"Arrière Gauche",ja:"後左",cn:"左后",ko:"뒤 왼쪽",tc:"左後"}}},{id:"Occult Crescent Tower Manticore Left/Right Hammer",type:"StartsUsing",netRegex:{source:"Tower Manticore",id:["A7BF","A7C0"],capture:!0},infoText:(_data,matches,output)=>matches.id==="A7BF"?output.rightThenLeft():output.leftThenRight(),outputStrings:{leftThenRight:outputs_default.leftThenRight,rightThenLeft:outputs_default.rightThenLeft}},{id:"Occult Crescent Tower Manticore Left/Right Hammer Followup",type:"Ability",netRegex:{source:"Tower Manticore",id:["A7BF","A7C0"],capture:!0},suppressSeconds:1,alertText:(_data,matches,output)=>matches.id==="A7BF"?output.left():output.right(),outputStrings:{left:outputs_default.left,right:outputs_default.right}},{id:"Occult Crescent Dead Stars Decisive Battle",type:"StartsUsing",netRegex:{source:"Phobos",id:"A5FC",capture:!1},response:Responses.aoe()},{id:"Occult Crescent Dead Stars Boss Tether",type:"Tether",netRegex:{id:[headMarkerData.deadStarsBossTether],capture:!0},condition:(data,matches)=>data.me===matches.source,infoText:(_data,matches,output)=>output.boss({boss:matches.target}),outputStrings:{boss:{en:"Tethered to ${boss}",de:"Verbunden zum ${boss}",fr:"Lié à ${boss}",cn:"连线 ${boss}",ko:"${boss} 연결됨",tc:"連線 ${boss}"}}},{id:"Occult Crescent Dead Stars Slice 'n' Dice",type:"HeadMarker",netRegex:{id:[headMarkerData.deadStarsTankbuster],capture:!0},response:(data,matches,output)=>{if(output.responseOutputStrings={tankCleavesOnPlayers:{en:"Tank Cleaves on ${player1}, ${player2}, ${player3}",de:"Tank-Cleaves auf ${player1}, ${player2}, ${player3}",fr:"Tank cleaves sur ${player1}, ${player2}, ${player3}",cn:"坦克顺劈点 ${player1}, ${player2}, ${player3}",ko:"광역 탱버 대상자 ${player1}, ${player2}, ${player3}",tc:"坦克順劈點 ${player1}, ${player2}, ${player3}"},tankCleaveOnYou:outputs_default.tankCleaveOnYou,tankCleaveOnYouLineStack:{en:"Tank Cleave on YOU, Avoid Line Stack",de:"Tank Cleave auf DIR, Vermeide Linien-sammeln",fr:"Tank cleave sur VOUS, évitez le package en ligne",cn:"坦克顺劈点名, 避开直线分摊",ko:"광역 탱버 대상자, 직선 쉐어 피하기",tc:"坦克順劈點名, 避開直線分攤"}},data.deadStarsSliceTargets.push(matches.target),data.deadStarsSliceTargets.length<3)return;let target1=data.deadStarsSliceTargets[0],target2=data.deadStarsSliceTargets[1],target3=data.deadStarsSliceTargets[2];if(data.me===target1||data.me===target2||data.me===target3)return data.deadStarsIsSlice2?{alertText:output.tankCleaveOnYouLineStack()}:{alertText:output.tankCleaveOnYou()};if(!data.deadStarsIsSlice2)return{infoText:output.tankCleavesOnPlayers({player1:data.party.member(target1),player2:data.party.member(target2),player3:data.party.member(target3)})}},run:data=>{data.deadStarsSliceTargets.length===3&&!data.deadStarsIsSlice2&&(data.deadStarsSliceTargets=[],data.deadStarsIsSlice2=!0)}},{id:"Occult Crescent Dead Stars Three-Body Problem",type:"StartsUsing",netRegex:{source:["Phobos","Nereid","Triton"],id:"A5B5",capture:!1},infoText:(_data,_matches,output)=>output.outOfHitbox(),outputStrings:{outOfHitbox:outputs_default.outOfHitbox}},{id:"Occult Crescent Dead Stars Primordial Chaos",type:"StartsUsing",netRegex:{source:"Phobos",id:"A5D9",capture:!1},response:Responses.aoe()},{id:"Occult Crescent Dead Stars Nova/Ice Ooze Gains Effect",type:"GainsEffect",netRegex:{effectId:[deadStarsRedEffectId,deadStarsBlueEffectId],capture:!0},condition:conditions_default.targetIsYou(),run:(data,matches)=>{data.deadStarsOoze=matches}},{id:"Occult Crescent Dead Stars Nova/Ice Ooze Loses Effect",type:"LosesEffect",netRegex:{effectId:[deadStarsRedEffectId,deadStarsBlueEffectId],capture:!0},condition:conditions_default.targetIsYou(),run:data=>{delete data.deadStarsOoze}},{id:"Occult Crescent Dead Stars Nova/Ice Ooze Initial",type:"GainsEffect",netRegex:{effectId:[deadStarsRedEffectId,deadStarsBlueEffectId],capture:!0},condition:(data,matches)=>data.me===matches.target&&data.deadStarsOozeCount===0,infoText:(_data,matches,output)=>{let num=parseInt(matches.count,16);if(matches.effectId===deadStarsBlueEffectId)switch(num){case 1:return output.blue();case 2:return output.blueTwo();case 3:return output.blueThree()}switch(num){case 1:return output.red();case 2:return output.redTwo();case 3:return output.redThree()}},outputStrings:{blue:{en:"+1 Blue",de:"+1 Blau",fr:"+1 Bleu",cn:"+1 蓝",ko:"+1 파랑",tc:"+1 藍"},blueTwo:{en:"+2 Blue",de:"+2 Blau",fr:"+2 Bleu",cn:"+2 蓝",ko:"+2 파랑",tc:"+2 藍"},blueThree:{en:"+3 Blue",de:"+3 Blau",fr:"+3 Bleu",cn:"+3 蓝",ko:"+3 파랑",tc:"+3 藍"},red:{en:"+1 Red",de:"+1 Rot",fr:"+1 Rouge",cn:"+1 红",ko:"+1 빨강",tc:"+1 紅"},redTwo:{en:"+2 Red",de:"+2 Rot",fr:"+2 Rouge",cn:"+2 红",ko:"+2 빨강",tc:"+2 紅"},redThree:{en:"+3 Red",de:"+3 Rot",fr:"+3 Rouge",cn:"+3 红",ko:"+3 빨강",tc:"+3 紅"}}},{id:"Occult Crescent Dead Stars Frozen Fallout Locations",type:"Ability",netRegex:{source:["Phobos","Triton"],id:["A5DF","A5E0"],capture:!0},preRun:(data,matches)=>{let dirNum=Directions.xyTo8DirNum(parseFloat(matches.x),parseFloat(matches.y),deadStarsCenterX,deadStarsCenterY);matches.id==="A5DF"&&data.deadStarsLiquifiedTriton.push(dirNum),matches.id==="A5E0"&&data.deadStarsLiquifiedNereid.push(dirNum)},infoText:(data,matches,output)=>{if(data.deadStarsLiquifiedTriton.length!==4&&data.deadStarsLiquifiedNereid.length!==4)return;let redOoze=data.deadStarsLiquifiedTriton,blueOoze=data.deadStarsLiquifiedNereid;if(redOoze===void 0||blueOoze===void 0)return;if(data.deadStarsOoze===void 0){let dirNums2=matches.id==="A5DF"?redOoze:blueOoze;if(dirNums2[0]===void 0||dirNums2[1]===void 0||dirNums2[2]===void 0||dirNums2[3]===void 0)return;let dirs=[output[Directions.outputFrom8DirNum(dirNums2[0])](),output[Directions.outputFrom8DirNum(dirNums2[1])](),output[Directions.outputFrom8DirNum(dirNums2[2])](),output[Directions.outputFrom8DirNum(dirNums2[3])]()];return matches.id==="A5DF"?output.red({dirs}):matches.id==="A5E0"?output.blue({dirs}):void 0}let dirNums=data.deadStarsOoze.effectId===deadStarsBlueEffectId?redOoze:blueOoze;if(dirNums[0]===void 0||dirNums[1]===void 0||dirNums[2]===void 0||dirNums[3]===void 0||redOoze[1]===void 0||blueOoze[1]===void 0||redOoze[2]===void 0||blueOoze[2]===void 0||redOoze[3]===void 0||blueOoze[3]===void 0)return;let hitSpots=[output[Directions.outputFrom8DirNum(dirNums[0])](),output[Directions.outputFrom8DirNum(dirNums[1])](),output[Directions.outputFrom8DirNum(dirNums[2])]()],safeSpots=[output[Directions.outputFrom8DirNum(deadStarsFindSafeSpot(blueOoze[1],redOoze[1]))](),output[Directions.outputFrom8DirNum(deadStarsFindSafeSpot(blueOoze[2],redOoze[2]))](),output[Directions.outputFrom8DirNum(deadStarsFindSafeSpot(blueOoze[3],redOoze[3]))]()],count=parseInt(data.deadStarsOoze.count,16);if(count===1){if(data.deadStarsOoze.effectId===deadStarsBlueEffectId)return output.red1({hit1:hitSpots[0],safe1:safeSpots[0],safe2:safeSpots[1],safe3:safeSpots[2]});if(data.deadStarsOoze.effectId===deadStarsRedEffectId)return output.blue1({hit1:hitSpots[0],safe1:safeSpots[0],safe2:safeSpots[1],safe3:safeSpots[2]})}if(count===2){if(data.deadStarsOoze.effectId===deadStarsBlueEffectId)return output.red2({hit1:hitSpots[0],hit2:hitSpots[1],safe1:safeSpots[1],safe2:safeSpots[2]});if(data.deadStarsOoze.effectId===deadStarsRedEffectId)return output.blue2({hit1:hitSpots[0],hit2:hitSpots[1],safe1:safeSpots[1],safe2:safeSpots[2]})}if(count===3){if(data.deadStarsOoze.effectId===deadStarsBlueEffectId)return output.blue3({hit1:hitSpots[0],hit2:hitSpots[1],hit3:hitSpots[2],safe1:safeSpots[2]});if(data.deadStarsOoze.effectId===deadStarsRedEffectId)return output.blue3({hit1:hitSpots[0],hit2:hitSpots[1],hit3:hitSpots[2],safe1:safeSpots[2]})}},tts:null,outputStrings:{...Directions.outputStrings8Dir,red:{en:"Red: ${dirs}",de:"Rot: ${dirs}",fr:"Rouge : ${dirs}",cn:"红: ${dirs}",ko:"빨강: ${dirs}",tc:"紅: ${dirs}"},blue:{en:"Blue: ${dirs}",de:"Blau: ${dirs}",fr:"Bleu : ${dirs}",cn:"蓝: ${dirs}",ko:"파랑: ${dirs}",tc:"藍: ${dirs}"},red1:{en:"${hit1} => ${safe1} => ${safe2} => ${safe3}",de:"${hit1} => ${safe1} => ${safe2} => ${safe3}",fr:"${hit1} => ${safe1} => ${safe2} => ${safe3}",cn:"${hit1} => ${safe1} => ${safe2} => ${safe3}",ko:"${hit1} => ${safe1} => ${safe2} => ${safe3}",tc:"${hit1} => ${safe1} => ${safe2} => ${safe3}"},blue1:{en:"${hit1} => ${safe1} => ${safe2} => ${safe3}",de:"${hit1} => ${safe1} => ${safe2} => ${safe3}",fr:"${hit1} => ${safe1} => ${safe2} => ${safe3}",cn:"${hit1} => ${safe1} => ${safe2} => ${safe3}",ko:"${hit1} => ${safe1} => ${safe2} => ${safe3}",tc:"${hit1} => ${safe1} => ${safe2} => ${safe3}"},red2:{en:"${hit1} => ${hit2} => ${safe1} => ${safe2}",de:"${hit1} => ${hit2} => ${safe1} => ${safe2}",fr:"${hit1} => ${hit2} => ${safe1} => ${safe2}",cn:"${hit1} => ${hit2} => ${safe1} => ${safe2}",ko:"${hit1} => ${hit2} => ${safe1} => ${safe2}",tc:"${hit1} => ${hit2} => ${safe1} => ${safe2}"},blue2:{en:"${hit1} => ${hit2} => ${safe1} => ${safe2}",de:"${hit1} => ${hit2} => ${safe1} => ${safe2}",fr:"${hit1} => ${hit2} => ${safe1} => ${safe2}",cn:"${hit1} => ${hit2} => ${safe1} => ${safe2}",ko:"${hit1} => ${hit2} => ${safe1} => ${safe2}",tc:"${hit1} => ${hit2} => ${safe1} => ${safe2}"},red3:{en:"${hit1} => ${hit2} => ${hit3} => ${safe1}",de:"${hit1} => ${hit2} => ${hit3} => ${safe1}",fr:"${hit1} => ${hit2} => ${hit3} => ${safe1}",cn:"${hit1} => ${hit2} => ${hit3} => ${safe1}",ko:"${hit1} => ${hit2} => ${hit3} => ${safe1}",tc:"${hit1} => ${hit2} => ${hit3} => ${safe1}"},blue3:{en:"${hit1} => ${hit2} => ${hit3} => ${safe1}",de:"${hit1} => ${hit2} => ${hit3} => ${safe1}",fr:"${hit1} => ${hit2} => ${hit3} => ${safe1}",cn:"${hit1} => ${hit2} => ${hit3} => ${safe1}",ko:"${hit1} => ${hit2} => ${hit3} => ${safe1}",tc:"${hit1} => ${hit2} => ${hit3} => ${safe1}"}}},{id:"Occult Crescent Dead Stars Nova/Ice Ooze 1",type:"Ability",netRegex:{source:["Phobos","Triton"],id:["A5DF","A5E0"],capture:!1},condition:data=>data.deadStarsLiquifiedTriton.length===1&&data.deadStarsLiquifiedNereid.length===1,infoText:(data,_matches,output)=>{let redOoze=data.deadStarsLiquifiedTriton,blueOoze=data.deadStarsLiquifiedNereid;if(redOoze===void 0||blueOoze===void 0||redOoze[0]===void 0||blueOoze[0]===void 0)return;let red=output[deadStarsMapOutput[redOoze[0]]??"unknown"](),blue=output[deadStarsMapOutput[blueOoze[0]]??"unknown"]();return data.deadStarsOoze===void 0?output.getHitBothOoze({red,blue}):data.deadStarsOoze.effectId===deadStarsBlueEffectId?output.getHitRedOoze({hit:red}):output.getHitBlueOoze({hit:blue})},outputStrings:{northeast:outputs_default.northeast,southeast:outputs_default.southeast,southwest:outputs_default.southwest,northwest:outputs_default.northwest,unknown:outputs_default.unknown,getHitRedOoze:{en:"${hit} for Ooze",de:"${hit} für Schleim",fr:"${hit} pour Toxicité",cn:"${hit} 吃软泥",ko:"${hit} 슬라임 맞기",tc:"${hit} 吃軟泥"},getHitBlueOoze:{en:"${hit} for Ooze",de:"${hit} für Schleim",fr:"${hit} pour Toxicité",cn:"${hit} 吃软泥",ko:"${hit} 슬라임 맞기",tc:"${hit} 吃軟泥"},getHitBothOoze:{en:"Red: ${red}, Blue: ${blue}",de:"Rot: ${red}, Blau: ${blue}",fr:"Rouge : ${red}, Bleu : ${blue}",cn:"红: ${red}, 蓝: ${blue}",ko:"빨강: ${red}, 파랑: ${blue}",tc:"紅: ${red}, 藍: ${blue}"}}},{id:"Occult Crescent Dead Stars Nova/Ice Ooze Counter",type:"StartsUsing",netRegex:{id:[deadStarsRedHitId,deadStarsBlueHitId],capture:!1},suppressSeconds:1,run:data=>{data.deadStarsOozeCount=data.deadStarsOozeCount+1}},{id:"Occult Crescent Dead Stars Nova/Ice Ooze Hit Tracker",type:"Ability",netRegex:{id:[deadStarsRedHitId,deadStarsBlueHitId],capture:!0},condition:conditions_default.targetIsYou(),run:data=>{data.deadStarsWasHitByOoze&&(data.deadStarsWasVennDiagramed=!0),data.deadStarsWasHitByOoze=!0}},{id:"Occult Crescent Dead Stars Nova/Ice Ooze 2-4 (Hit by Ooze)",type:"Ability",netRegex:{id:[deadStarsRedHitId,deadStarsBlueHitId],capture:!0},condition:conditions_default.targetIsYou(),delaySeconds:.1,suppressSeconds:1,alertText:(data,matches,output)=>{if(data.deadStarsOoze!==void 0){let dirNums=data.deadStarsOoze.effectId===deadStarsBlueEffectId?data.deadStarsLiquifiedTriton:data.deadStarsLiquifiedNereid;if(dirNums[0]===void 0||dirNums[1]===void 0||dirNums[2]===void 0||dirNums[3]===void 0)return;let count=parseInt(data.deadStarsOoze.count,16),predict=(effectId,id)=>effectId===deadStarsBlueEffectId&&id===deadStarsRedHitId||effectId===deadStarsRedEffectId&&id===deadStarsBlueHitId?-1:effectId===deadStarsBlueEffectId&&id===deadStarsBlueHitId||effectId===deadStarsRedEffectId&&id===deadStarsRedHitId?1:0;if((data.deadStarsWasVennDiagramed?count:count+predict(data.deadStarsOoze.effectId,matches.id))!==0){if(dirNums[data.deadStarsOozeCount]===1)return output.getHit({dir:output.northeast()});if(dirNums[data.deadStarsOozeCount]===3)return output.getHit({dir:output.southeast()});if(dirNums[data.deadStarsOozeCount]===5)return output.getHit({dir:output.southwest()});if(dirNums[data.deadStarsOozeCount]===7)return output.getHit({dir:output.northwest()})}}else if(!data.deadStarsWasVennDiagramed){let dirNums=matches.id===deadStarsBlueHitId?data.deadStarsLiquifiedTriton:data.deadStarsLiquifiedNereid;if(dirNums[data.deadStarsOozeCount]===1)return output.getHit({dir:output.northeast()});if(dirNums[data.deadStarsOozeCount]===3)return output.getHit({dir:output.southeast()});if(dirNums[data.deadStarsOozeCount]===5)return output.getHit({dir:output.southwest()});if(dirNums[data.deadStarsOozeCount]===7)return output.getHit({dir:output.northwest()})}let blueOoze=data.deadStarsLiquifiedNereid[data.deadStarsOozeCount],redOoze=data.deadStarsLiquifiedTriton[data.deadStarsOozeCount];if(blueOoze===void 0||redOoze===void 0)return;let safeSpot=deadStarsFindSafeSpot(blueOoze,redOoze);if(safeSpot!==1&&safeSpot!==3)return output[deadStarsMapOutput[safeSpot]??"unknown"]();let dir1=output[deadStarsMapOutput[safeSpot]??"unknown"](),dir2=safeSpot===1?output.southwest():output.northwest();return output.safeSpots({dir1,dir2})},run:data=>{data.deadStarsWasVennDiagramed&&(data.deadStarsWasVennDiagramed=!1)},outputStrings:{north:outputs_default.north,northeast:outputs_default.northeast,east:outputs_default.east,southeast:outputs_default.southeast,south:outputs_default.south,southwest:outputs_default.southwest,west:outputs_default.west,northwest:outputs_default.northwest,unknown:outputs_default.unknown,getHit:{en:"${dir} for Ooze",de:"${dir} für Schleim",fr:"${dir} pour la Toxicité",cn:"去${dir}吃软泥",ko:"${dir} 슬라임 맞기",tc:"去${dir}吃軟泥"},safeSpot:{en:"${dir} Safe Spot",de:"Sichere Stelle ${dir}",fr:"${dir} Zone safe",ja:"${dir}に安置",cn:"去${dir}方安全点",ko:"${dir} 안전 지대",tc:"去${dir}方安全點"},safeSpots:{en:"${dir1} / ${dir2} Safe Spots",de:"${dir1} / ${dir2} Sichere Zonen",fr:"Zones sûres ${dir1} / ${dir2}",cn:"${dir1} / ${dir2} 安全点",ko:"${dir1} / ${dir2} 안전 지대",tc:"${dir1} / ${dir2} 安全點"}}},{id:"Occult Crescent Dead Stars Nova/Ice Ooze 2-4 (Dodged Ooze)",type:"Ability",netRegex:{id:[deadStarsRedHitId,deadStarsBlueHitId],capture:!1},delaySeconds:.1,suppressSeconds:1,alertText:(data,_matches,output)=>{if(data.deadStarsWasHitByOoze)return;if(data.deadStarsOoze!==void 0){let dirNums=data.deadStarsOoze.effectId===deadStarsBlueEffectId?data.deadStarsLiquifiedTriton:data.deadStarsLiquifiedNereid;if(dirNums[0]===void 0||dirNums[1]===void 0||dirNums[2]===void 0||dirNums[3]===void 0)return;if(dirNums[data.deadStarsOozeCount]===1)return output.getHit({dir:output.northeast()});if(dirNums[data.deadStarsOozeCount]===3)return output.getHit({dir:output.southeast()});if(dirNums[data.deadStarsOozeCount]===5)return output.getHit({dir:output.southwest()});if(dirNums[data.deadStarsOozeCount]===7)return output.getHit({dir:output.northwest()})}let blueOoze=data.deadStarsLiquifiedNereid[data.deadStarsOozeCount],redOoze=data.deadStarsLiquifiedTriton[data.deadStarsOozeCount];if(blueOoze===void 0||redOoze===void 0)return;let safeSpot=deadStarsFindSafeSpot(blueOoze,redOoze);if(safeSpot!==1&&safeSpot!==3)return output[deadStarsMapOutput[safeSpot]??"unknown"]();let dir1=output[deadStarsMapOutput[safeSpot]??"unknown"](),dir2=safeSpot===1?output.southwest():output.northwest();return output.safeSpots({dir1,dir2})},run:data=>{data.deadStarsWasHitByOoze=!1},outputStrings:{north:outputs_default.north,northeast:outputs_default.northeast,east:outputs_default.east,southeast:outputs_default.southeast,south:outputs_default.south,southwest:outputs_default.southwest,west:outputs_default.west,northwest:outputs_default.northwest,unknown:outputs_default.unknown,getHit:{en:"${dir} for Ooze",de:"${dir} für Schleim",fr:"${dir} pour Toxicité",cn:"去${dir}吃软泥",ko:"${dir} 슬라임 맞기",tc:"去${dir}吃軟泥"},safeSpot:{en:"${dir} Safe Spot",de:"Sichere Stelle ${dir}",fr:"${dir} Zone safe",ja:"${dir}に安置",cn:"去${dir}方安全点",ko:"${dir} 안전 지대",tc:"去${dir}方安全點"},safeSpots:{en:"${dir1} / ${dir2} Safe Spots",de:"${dir1} / ${dir2} Sichere Zonen",fr:"Zones sûres ${dir1} / ${dir2}",cn:"${dir1} / ${dir2} 安全点",ko:"${dir1} / ${dir2} 안전 지대",tc:"${dir1} / ${dir2} 安全點"}}},{id:"Occult Crescent Dead Stars Noxious Nova",type:"StartsUsing",netRegex:{source:"Phobos",id:"A5E5",capture:!1},response:Responses.aoe()},{id:"Occult Crescent Dead Stars Vengeful Tracker",type:"Ability",netRegex:{source:["Phobos","Nereid","Triton"],id:"A5BC",capture:!1},suppressSeconds:1,run:data=>data.deadStarsIsVengeful=!0},{id:"Occult Crescent Dead Stars Vengeful Direction",type:"AbilityExtra",netRegex:{id:"A5B4",capture:!0},condition:data=>data.deadStarsIsVengeful,preRun:(data,matches)=>{let x=parseFloat(matches.x),y=parseFloat(matches.y);data.deadStarsVengeful1.length!==2?data.deadStarsVengeful1=[x,y]:data.deadStarsVengeful2.length!==2&&(data.deadStarsVengeful2=[x,y])},durationSeconds:7.5,infoText:(data,_matches,output)=>{let boss1=data.deadStarsVengeful1,boss2=data.deadStarsVengeful2;if(boss1[0]===void 0||boss1[1]===void 0||boss2[0]===void 0||boss2[1]===void 0)return;let x=(boss1[0]+boss2[0])/2,y=(boss1[1]+boss2[1])/2,dirNum=Directions.xyTo8DirNum(x,y,deadStarsCenterX,deadStarsCenterY),dir=Directions.outputFrom8DirNum(dirNum);if(data.triggerSetConfig.deadStarsVengefulDirection==="direction")return output[dir]();let waymark="unknown";return dir==="dirN"?waymark="waymarkA":dir==="dirSW"?waymark="waymark2and3":dir==="dirSE"&&(waymark="waymarkCandD"),waymark==="unknown"||data.triggerSetConfig.deadStarsVengefulDirection==="both"?output.combined({waymark:output[waymark](),dir:output[dir]()}):output[waymark]()},run:data=>{data.deadStarsVengeful1.length===2&&data.deadStarsVengeful2.length===2&&(data.deadStarsVengeful1=[],data.deadStarsVengeful2=[],data.deadStarsIsVengeful=!1)},outputStrings:{...Directions.outputStrings8Dir,unknown:outputs_default.unknown,waymarkA:{en:"A",de:"A",fr:"A",cn:"A 点",ko:"A",tc:"A 點"},waymark2and3:{en:"2/3",de:"2/3",fr:"2/3",cn:"2 或 3 点",ko:"2/3",tc:"2 或 3 點"},waymarkCandD:{en:"C/D",de:"C/D",fr:"C/D",cn:"C 或 D 点",ko:"C/D",tc:"C 或 D 點"},combined:{en:"${waymark} (${dir})",de:"${waymark} (${dir})",fr:"${waymark} (${dir})",cn:"${waymark} (${dir})",ko:"${waymark} (${dir})",tc:"${waymark} (${dir})"}}},{id:"Occult Crescent Dead Stars Delta Attack",type:"StartsUsing",netRegex:{source:"Phobos",id:"A5FD",capture:!1},durationSeconds:7,response:Responses.bigAoe()},{id:"Occult Crescent Dead Stars Firestrike",type:"Ability",netRegex:{source:["Phobos","Nereid","Triton"],id:"A604",capture:!0},response:(data,matches,output)=>{if(output.responseOutputStrings=deadStarsOutputStrings,data.deadStarsFirestrikeTargets.push(matches.target),data.deadStarsFirestrikeTargets.length<3)return;let target1=data.deadStarsFirestrikeTargets[0],target2=data.deadStarsFirestrikeTargets[1],target3=data.deadStarsFirestrikeTargets[2];return data.me===target1||data.me===target2||data.me===target3?{alertText:output.lineStackOnYou()}:{infoText:output.lineStacksOnPlayers({player1:data.party.member(target1),player2:data.party.member(target2),player3:data.party.member(target3)})}},run:data=>{data.deadStarsFirestrikeTargets.length===3&&(data.deadStarsFirestrikeTargets=[])}},{id:"Occult Crescent Dead Stars Snowball Flight Positions",type:"StartsUsing",netRegex:{source:"Nereid",id:"A5CE",capture:!1},infoText:(_data,_matches,output)=>output.chargePositions(),outputStrings:{chargePositions:{en:"Wild Charge Positions",de:"Wilde Rage Positionen",fr:"Positions Ruée sauvage",cn:"狂野冲锋站位",ko:"직선 쉐어 위치로",tc:"狂野衝鋒站位"}}},{id:"Occult Crescent Dead Stars Snowball Flight Knockback",type:"StartsUsing",netRegex:{source:"Nereid",id:"A5CE",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-.7,response:Responses.knockback()},{id:"Occult Crescent Dead Stars Snowball Tether/Knockback",type:"Tether",netRegex:{id:[headMarkerData.deadStarsSnowballTether],capture:!0},preRun:data=>{data.deadStarsSnowballTetherCount=data.deadStarsSnowballTetherCount+1},promise:async(data,matches)=>{if(data.me!==matches.target)return;let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Dead Stars Snowball Tether: Wrong actor count ${actors.length}`);return}let dirNum=Directions.xyTo8DirNum(actor.PosX,actor.PosY,deadStarsCenterX,deadStarsCenterY);data.deadStarsSnowballTetherDirNum=(dirNum+4)%8},response:(data,matches,output)=>{if(output.responseOutputStrings={...Directions.outputStrings8Dir,knockbackTetherDir:{en:"Tether: Knockback to ${dir} => Stack at Wall",de:"Verbindung: Rückstoß nach ${dir} => An der Wand sammeln",fr:"Lien : poussée vers ${dir} => Package au mur",cn:"连线: 击退到${dir} => 靠墙分摊",ko:"선: ${dir}쪽으로 넉백 => 벽에서 쉐어",tc:"連線: 擊退到${dir} => 靠牆分攤"},knockbackToSnowball:{en:"Knockback to Snowball => Stack at Wall",de:"Rückstoß zum Schneeball => An der Wand sammeln",fr:"Poussée vers la boule de neige => Package au mur",cn:"击退到雪球 => 靠墙分摊",ko:"눈덩이 쪽으로 넉백 => 벽에서 쉐어",tc:"擊退到雪球 => 靠牆分攤"}},data.deadStarsSnowballTetherDirNum!==void 0&&data.me===matches.target){let dir=output[Directions.outputFrom8DirNum(data.deadStarsSnowballTetherDirNum)]();return{alarmText:output.knockbackTetherDir({dir})}}if(data.deadStarsSnowballTetherDirNum===void 0&&data.deadStarsSnowballTetherCount===2)return{alertText:output.knockbackToSnowball()}}},{id:"Occult Crescent Dead Stars Firestrike 2",type:"Ability",netRegex:{source:["Phobos","Nereid","Triton","Frozen Phobos"],id:"A607",capture:!0},delaySeconds:.1,response:(data,matches,output)=>{if(output.responseOutputStrings=deadStarsOutputStrings,data.deadStarsFirestrikeTargets.push(matches.target),data.deadStarsFirestrikeTargets.length<3)return;let strikeTarget1=data.deadStarsFirestrikeTargets[0],strikeTarget2=data.deadStarsFirestrikeTargets[1],strikeTarget3=data.deadStarsFirestrikeTargets[2];if(data.me===strikeTarget1||data.me===strikeTarget2||data.me===strikeTarget3)return{alertText:output.lineStackOnYouTankCleave()};let sliceTarget1=data.deadStarsSliceTargets[0],sliceTarget2=data.deadStarsSliceTargets[1],sliceTarget3=data.deadStarsSliceTargets[2];if(!(data.me===sliceTarget1||data.me===sliceTarget2||data.me===sliceTarget3))return{infoText:output.lineStacksOnPlayers({player1:data.party.member(strikeTarget1),player2:data.party.member(strikeTarget2),player3:data.party.member(strikeTarget3)})}},run:data=>{data.deadStarsFirestrikeTargets.length===3&&(data.deadStarsFirestrikeTargets=[],data.deadStarsSliceTargets=[])}},{id:"Occult Crescent Dead Stars Six-handed Fistfight",type:"StartsUsing",netRegex:{source:"Phobos",id:"A5E7",capture:!1},infoText:(_data,_matches,output)=>output.outOfMiddleGroups(),outputStrings:{outOfMiddleGroups:{en:"Out of Middle, Group Positions",de:"Raus aus der Mitte, Gruppen Positionen",fr:"Hors du milieu, positions de groupe",cn:"远离中间, 分组站位",ko:"중앙 피하기, 그룹별 위치",tc:"遠離中間, 分組站位"}}},{id:"Occult Crescent Dead Stars Six-handed Fistfight AoE",type:"StartsUsing",netRegex:{source:"Dead Stars",id:"A5E9",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5.2,suppressSeconds:1,response:Responses.bigAoe()},{id:"Occult Crescent Dead Stars Collateral Damage",type:"StartsUsing",netRegex:{source:"Dead Stars",id:"A5ED",capture:!1},infoText:(_data,_matches,output)=>output.jetsThenSpread(),outputStrings:{jetsThenSpread:{en:"Dodge Two Jets => Spread",de:"Weiche 2 Angriffen aus => Verteilen",fr:"Esquivez les deux jets => Dispersion",cn:"躲避两次X波 => 分散",ko:"독파 두 번 피하기 => 산개",tc:"躲避兩次X波 => 分散"}}},{id:"Occult Crescent Dead Stars Collateral Damage Spread",type:"StartsUsing",netRegex:{source:"Dead Stars",id:"A5ED",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)+2,alertText:(_data,_matches,output)=>output.spread(),outputStrings:{spread:outputs_default.spread}},{id:"Occult Crescent Pronged Passage Paralyze III",type:"StartsUsing",netRegex:{source:"Tower Bhoot",id:"A903",capture:!0},promise:async(data,matches)=>{let combatants=(await callOverlayHandler({call:"getCombatants",names:[data.me]})).combatants,me=combatants[0];if(combatants.length!==1||me===void 0){console.error(`Occult Crescent Pronged Passage Paralyze III: Wrong combatants count ${combatants.length}`);return}let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Pronged Passage Paralyze III: Wrong actor count ${actors.length}`);return}data.prongedPassageActLoc[data.me]=me.PosY<prongedPassageCenterY?"north":"south",actor.PosY<prongedPassageCenterY&&(data.prongedPassageActLoc[matches.sourceId]="north"),actor.PosY>prongedPassageCenterY&&(data.prongedPassageActLoc[matches.sourceId]="south")},response:(data,matches,output)=>{if(output.responseOutputStrings={interruptBhoot:{en:"Interrupt Bhoot",de:"Bhut unterbrechen",fr:"Interrompez le bhut",cn:"打断浮灵",ko:"브후트 차단",tc:"打斷浮靈"},northInterrupt:{en:"North: Interrupt Bhoot",de:"Norden: Bhut unterbrechen",fr:"Nord : interrompez le bhut",cn:"左桥: 打断浮灵",ko:"왼쪽 다리: 브후트 차단",tc:"左橋: 打斷浮靈"},southInterrupt:{en:"South: Interrupt Bhoot",de:"Süden: Bhut unterbrechen",fr:"Sud : interrompez le bhut",cn:"右桥: 打断浮灵",ko:"오른쪽 다리: 브후트 차단",tc:"右橋: 打斷浮靈"}},data.CanSilence()&&data.role==="tank"&&data.prongedPassageActLoc[matches.sourceId]===data.prongedPassageActLoc[data.me])return{alarmText:output.interruptBhoot()};if(data.CanSilence()&&data.role!=="tank"){if(data.prongedPassageActLoc[matches.sourceId]==="north")return{infoText:output.northInterrupt()};if(data.prongedPassageActLoc[matches.sourceId]==="south")return{infoText:output.southInterrupt()}}}},{id:"Occult Crescent Pronged Passage Arcane Spear",type:"StartsUsing",netRegex:{source:"Trap",id:"A441",capture:!0},suppressSeconds:1,promise:async(data,matches)=>{let combatants=(await callOverlayHandler({call:"getCombatants",names:[data.me]})).combatants,me=combatants[0];if(combatants.length!==1||me===void 0){console.error(`Occult Crescent Pronged Passage Arcane Spear: Wrong combatants count ${combatants.length}`);return}let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Pronged Passage Arcane Spear: Wrong actor count ${actors.length}`);return}data.prongedPassageActLoc[data.me]=me.PosY<prongedPassageCenterY?"north":"south",actor.PosY<prongedPassageCenterY&&(data.prongedPassageActLoc[matches.sourceId]="north"),actor.PosY>prongedPassageCenterY&&(data.prongedPassageActLoc[matches.sourceId]="south")},alertText:(data,matches,output)=>{if(data.prongedPassageActLoc[matches.sourceId]===data.prongedPassageActLoc[data.me])return output.wildChargeEast()},outputStrings:{wildChargeEast:{en:"Wild Charge (East), Stack in a Row",de:"Ansturm (Osten), In einer Reihe sammeln",fr:"Ruée sauvage (Est), package en ligne",cn:"狂野冲锋(右), 在同一行集合",ko:"직선 쉐어 (동쪽), 한 줄로 서기",tc:"狂野衝鋒(東), 在同一行集合"}}},{id:"Occult Crescent Pronged Passage Dense Darkness",type:"StartsUsing",netRegex:{source:"Tower Abyss",id:"A3A8",capture:!0},promise:async(data,matches)=>{let combatants=(await callOverlayHandler({call:"getCombatants",names:[data.me]})).combatants,me=combatants[0];if(combatants.length!==1||me===void 0){console.error(`Occult Crescent Pronged Passage Dense Darkness: Wrong combatants count ${combatants.length}`);return}let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Pronged Passage Dense Darkness: Wrong actor count ${actors.length}`);return}data.prongedPassageActLoc[data.me]=me.PosY<prongedPassageCenterY?"north":"south",actor.PosY<prongedPassageCenterY&&(data.prongedPassageActLoc[matches.sourceId]="north"),actor.PosY>prongedPassageCenterY&&(data.prongedPassageActLoc[matches.sourceId]="south")},infoText:(data,matches,output)=>{if(data.prongedPassageActLoc[matches.sourceId]==="north")return output.northAoEDispel();if(data.prongedPassageActLoc[matches.sourceId]==="south")return output.southAoEDispel()},outputStrings:{northAoEDispel:{en:"North: AoE (Dispel if Possible)",de:"Norden: AoE (Kreszenter Bann wenn möglich)",fr:"Nord : AoE (dissipez si possible)",cn:"左桥: AOE (能驱散就驱散)",ko:"왼쪽 다리: 전체공격 (가능하면 디스펠)",tc:"左橋: AOE (能驅散就驅散)"},southAoEDispel:{en:"South: AoE (Dispel if Possible)",de:"Süden: AoE (Entfernen wenn möglich)",fr:"Sud : AoE (dissipez si possible)",cn:"右桥: AOE (能驱散就驱散)",ko:"오른쪽 다리: 전체공격 (가능하면 디스펠)",tc:"右橋: AOE (能驅散就驅散)"}}},{id:"Occult Crescent Pronged Passage Ancient Aero III",type:"StartsUsing",netRegex:{source:"Tower Idol",id:"A61F",capture:!0},condition:data=>!!(data.phantomJob===void 0||data.phantomJobLevel===void 0||occult_crescent_common_default.canFreeze(data.phantomJob,data.phantomJobLevel)),promise:async(data,matches)=>{let combatants=(await callOverlayHandler({call:"getCombatants",names:[data.me]})).combatants,me=combatants[0];if(combatants.length!==1||me===void 0){console.error(`Occult Crescent Pronged Passage Ancient Aero III: Wrong combatants count ${combatants.length}`);return}let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Pronged Passage Ancient Aero III: Wrong actor count ${actors.length}`);return}data.prongedPassageActLoc[data.me]=me.PosY<prongedPassageCenterY?"north":"south";let bridge=actor.PosY<prongedPassageCenterY?"north":"south";data.prongedPassageActLoc[data.me]===bridge&&(data.prongedPassageIdolCastCount[bridge]=(data.prongedPassageIdolCastCount[bridge]??0)+1)},infoText:(data,_matches,output)=>{let myBridge=data.prongedPassageActLoc[data.me];if(myBridge!==void 0&&data.prongedPassageIdolCastCount[myBridge]===6)return data.prongedPassageIdolCastCount={},output.romeo()},outputStrings:{romeo:{en:"Romeo's Ballad (if possible)",de:"Liebliche Klänge (wenn möglich)",fr:"Lied arrêté (si possible)",cn:"爱之歌 (能用就用)",ko:"사랑의 노래 (가능하면)",tc:"愛之歌 (能用就用)"}}},{id:"Occult Crescent Pronged Passage Close Call to Detonate / Far Cry to Detonate",type:"StartsUsing",netRegex:{source:"Tower Progenitrix",id:["A620","A622"],capture:!0},promise:async data=>{let combatants=(await callOverlayHandler({call:"getCombatants",names:[data.me]})).combatants,me=combatants[0];if(combatants.length!==1||me===void 0){console.error(`Occult Crescent Pronged Passage Close Call to Detonate / Far Cry to Detonat: Wrong combatants count ${combatants.length}`);return}data.prongedPassageActLoc[data.me]=me.PosY<prongedPassageCenterY?"north":"south"},response:(data,matches,output)=>{output.responseOutputStrings={topApart:{en:"Top row (bosses apart)",de:"Obere Reihe (Bosse auseinander)",fr:"Rangée du haut (boss éloignés)",cn:"上排 (BOSS远离)",ko:"위쪽 줄 (보스 멀리)",tc:"上排 (BOSS遠離)"},bottomApart:{en:"Bottom row (bosses apart)",de:"Untere Reihe (Bosse auseinander)",fr:"Rangée du bas (boss éloignés)",cn:"下排 (BOSS远离)",ko:"아래쪽 줄 (보스 멀리)",tc:"下排 (BOSS遠離)"},bossesApart:{en:"Move bosses apart",de:"Bewege Bosse auseinander",fr:"Éloignez les boss l'un de l'autre",cn:"让BOSS远离",ko:"보스 멀리 떨어뜨리기",tc:"讓BOSS遠離"},topTogether:{en:"Top row (bosses together)",de:"Obere Reihe (Bosse zusammen)",fr:"Rangée du haut (boss ensemble)",cn:"上排 (BOSS靠近)",ko:"위쪽 줄 (보스 가까이)",tc:"上排 (BOSS靠近)"},bottomTogether:{en:"Bottom row (bosses together)",de:"Untere Reihe (Bosse zusammen)",fr:"Rangée du bas (boss ensemble)",cn:"下排 (BOSS靠近)",ko:"아래쪽 줄 (보스 가까이)",tc:"下排 (BOSS靠近)"},bossesTogether:{en:"Move bosses together",de:"Bewege Bosse zusammen",fr:"Rapprochez les boss",cn:"让BOSS靠近",ko:"보스 가까이 모으기",tc:"讓BOSS靠近"}};let myBridge=data.prongedPassageActLoc[data.me];return matches.id==="A620"?myBridge==="north"?data.role==="tank"?{alertText:output.topApart()}:{infoText:output.topApart()}:myBridge==="south"?data.role==="tank"?{alertText:output.bottomApart()}:{infoText:output.bottomApart()}:{infoText:output.bossesApart()}:myBridge==="north"?data.role==="tank"?{alertText:output.bottomTogether()}:{infoText:output.bottomTogether()}:myBridge==="south"?data.role==="tank"?{alertText:output.topTogether()}:{infoText:output.topTogether()}:{infoText:output.bossesTogether()}}},{id:"Occult Crescent Pronged Passage Arcane Spear 2",type:"StartsUsing",netRegex:{source:"Trap",id:"A6F4",capture:!1},suppressSeconds:1,alertText:(_data,_matches,output)=>output.wildChargeEast(),outputStrings:{wildChargeEast:{en:"Wild Charge (East), Stack in a Row",de:"Ansturm (Osten), In einer Reihe sammeln",fr:"Ruée sauvage (Est), package en ligne",cn:"狂野冲锋(右), 在同一行集合",ko:"직선 쉐어 (동쪽), 한 줄로 서기",tc:"狂野衝鋒(東), 在同一行集合"}}},{id:"Occult Crescent Pronged Passage Bombshell Drop",type:"StartsUsing",netRegex:{source:["Tower Progenitrix","Tower Progenitor"],id:["A626","A627"],capture:!1},suppressSeconds:1,alertText:(data,_matches,output)=>data.role==="tank"?output.pullBossAway():output.killAdds(),outputStrings:{pullBossAway:{en:"Pull boss away from bombs",de:"Zieh Boss weg von den Bomben",fr:"Éloignez le boss des bombes",cn:"将BOSS拉离炸弹",ko:"보스를 폭탄에서 멀리 떨어뜨리기",tc:"將BOSS拉離炸彈"},killAdds:outputs_default.killAdds}},{id:"Occult Crescent Pronged Passage Punishing Pounce",type:"HeadMarker",netRegex:{id:[headMarkerData.prongedPassageStack],capture:!0},condition:data=>data.prongedPassageActLoc[data.me]!==void 0,promise:async(data,matches)=>{let combatants=(await callOverlayHandler({call:"getCombatants",names:[data.me]})).combatants,me=combatants[0];if(combatants.length!==1||me===void 0){console.error(`Occult Crescent Pronged Passage Punishing Pounce: Wrong combatants count ${combatants.length}`);return}let actors=(await callOverlayHandler({call:"getCombatants",names:[matches.target]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Pronged Passage Punishing Pounce: Wrong actor count ${actors.length}`);return}data.prongedPassageActLoc[data.me]=me.PosY<prongedPassageCenterY?"north":"south",actor.PosY<prongedPassageCenterY&&(data.prongedPassageActLoc[matches.target]="north"),actor.PosY>prongedPassageCenterY&&(data.prongedPassageActLoc[matches.target]="south")},infoText:(data,matches,output)=>{if(data.prongedPassageActLoc[matches.target]===data.prongedPassageActLoc[data.me])return output.stackOnPlayer({player:data.party.member(matches.target)})},outputStrings:{stackOnPlayer:outputs_default.stackOnPlayer}},{id:"Occult Crescent Marble Dragon Tankbuster Filter",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"77F1",capture:!1},run:data=>data.marbleDragonTankbusterFilter=!0},{id:"Occult Crescent Marble Dragon Imitation Star",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"77F1",capture:!1},response:Responses.bleedAoe()},{id:"Occult Crescent Marble Dragon Draconiform Motion",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"77C1",capture:!1},alertText:(data,_matches,output)=>{if(data.marbleDragonImitationRainDir!==void 0&&data.marbleDragonImitationRainCount<6)return output[data.marbleDragonImitationRainDir]();if(data.marbleDragonImitationRainCount>=6){if(data.marbleDragonTwisterClock==="clockwise")return output.northSouth();if(data.marbleDragonTwisterClock==="counterclockwise")return output.eastWest()}return output.sides()},run:data=>{delete data.marbleDragonImitationRainDir},outputStrings:{east:outputs_default.east,west:outputs_default.west,eastWest:{en:"East/West",de:"Osten/Westen",fr:"Est/Ouest",cn:"左/右",ko:"동/서",tc:"東/西"},northSouth:{en:"North/South",de:"Norden/Süden",fr:"Nord/Sud",cn:"上/下",ko:"남/북",tc:"北/南"},sides:outputs_default.sides}},{id:"Occult Crescent Marble Dragon Imitation Rain Counter",type:"Ability",netRegex:{source:"Marble Dragon",id:"7687",capture:!1},run:data=>{data.marbleDragonImitationRainCount=data.marbleDragonImitationRainCount+1,data.marbleDragonImitationBlizzardCount=0,data.marbleDragonImitationRainCount===5&&delete data.marbleDragonTwisterClock}},{id:"Occult Crescent Marble Dragon Imitation Rain 1 and 5 Direction (Cross-based)",type:"Ability",netRegex:{source:"Marble Dragon",id:"7797",capture:!1},condition:data=>(data.marbleDragonImitationRainCount===1||data.marbleDragonImitationRainCount===5)&&data.triggerSetConfig.marbleDragonImitationRainStrategy==="cross",delaySeconds:.5,suppressSeconds:1,promise:async data=>{let crosses=(await callOverlayHandler({call:"getCombatants"})).combatants.filter(c=>c.BNpcID===2014547);if(crosses.length!==2||crosses[0]===void 0){console.error(`Occult Crescent Marble Dragon Imitation Rain 1 and 5 Direction (Cross-based): Wrong actor count ${crosses.length}`);return}let x=crosses[0].PosX,y=crosses[0].PosY;x>-332&&x<-330&&y>172&&y<174||x>-344&&x<-342&&y>140&&y<142?data.marbleDragonImitationRainDir="east":x>-344&&x<-342&&y>172&&y<174||x>-332&&x<-330&&y>140&&y<142?data.marbleDragonImitationRainDir="west":console.error(`Occult Crescent Marble Dragon Imitation Rain 1 and 5 Direction (Cross-based): Unexpected coordinates (${x}, ${y})`)},infoText:(data,_matches,output)=>{if(data.marbleDragonImitationRainDir===void 0)return;let dir=data.marbleDragonImitationRainDir,dir1=output[dir]();if(data.marbleDragonHasWickedWater){let dir2=output.wickedWater({dir:dir1});return dir==="east"?output.eastThenWickedWater({dir1,dir2}):output.westThenWickedWater({dir1,dir2})}return dir==="east"?output.eastLater({dir:dir1}):output.westLater({dir:dir1})},outputStrings:{east:outputs_default.east,west:outputs_default.west,eastLater:{en:"(${dir} Later)",de:"(${dir} Später)",fr:"(${dir} après)",cn:"(稍后 ${dir})",ko:"(나중에 ${dir})",tc:"(稍後 ${dir})"},westLater:{en:"(${dir} Later)",de:"(${dir} Später)",fr:"(${dir} après)",cn:"(稍后 ${dir})",ko:"(나중에 ${dir})",tc:"(稍後 ${dir})"},eastThenWickedWater:{en:"(${dir1} Later => ${dir2})",de:"(${dir1} Später => ${dir2})",fr:"(${dir1} après => ${dir2})",cn:"(稍后 ${dir1} => ${dir2})",ko:"(나중에 ${dir1} => ${dir2})",tc:"(稍後 ${dir1} => ${dir2})"},westThenWickedWater:{en:"(${dir1} Later => ${dir2})",de:"(${dir1} Später => ${dir2})",fr:"(${dir1} après => ${dir2})",cn:"(稍后 ${dir1} => ${dir2})",ko:"(나중에 ${dir1} => ${dir2})",tc:"(稍後 ${dir1} => ${dir2})"},wickedWater:{en:"Get Hit ${dir}",de:"Werde ${dir} getroffen",fr:"Prenez le coup ${dir}",cn:"站在${dir}吃圈",ko:"${dir} 맞기",tc:"站在${dir}吃圈"}}},{id:"Occult Crescent Marble Dragon Imitation Rain 1 and 5 Collect (Ice-based)",type:"StartsUsingExtra",netRegex:{id:"75E4",capture:!0},condition:data=>(data.marbleDragonImitationRainCount===1||data.marbleDragonImitationRainCount===5)&&data.triggerSetConfig.marbleDragonImitationRainStrategy==="ice",suppressSeconds:1,run:(data,matches,_output)=>{let x=parseFloat(matches.x),y=parseFloat(matches.y);if(x>-320&&x<-318&&y<marbleDragonCenterY||x>-345&&x<-342&&y>marbleDragonCenterY){data.marbleDragonImitationRainDir="east";return}if((x>-345&&x<-342&&y<marbleDragonCenterY||x>-320&&x<-318&&y>marbleDragonCenterY)&&(data.marbleDragonImitationRainDir="east"),x>-355&&x<-352&&y<marbleDragonCenterY||x>-332&&x<-330&&y>marbleDragonCenterY){data.marbleDragonImitationRainDir="west";return}if(x>-332&&x<-330&&y<marbleDragonCenterY||x>-356&&x<-352&&y>marbleDragonCenterY){data.marbleDragonImitationRainDir="west";return}console.error(`Occult Crescent Marble Dragon Imitation Rain 1 and 5 Collect (Ice-based): Unexpected coordinates (${x}, ${y})`)}},{id:"Occult Crescent Marble Dragon Imitation Blizzard Counter",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:["7614","7602"],capture:!1},suppressSeconds:1,run:data=>{data.marbleDragonImitationBlizzardCount=data.marbleDragonImitationBlizzardCount+1}},{id:"Occult Crescent Marble Dragon Dread Deluge",type:"HeadMarker",netRegex:{id:[headMarkerData.marbleDragonTankbuster],capture:!0},condition:data=>data.marbleDragonTankbusterFilter,response:(data,matches,output)=>{if(output.responseOutputStrings={tankBusterBleeds:{en:"Tankbuster Bleeds",de:"Tankbuster Blutung",fr:"Tankbuster Saignements",cn:"坦克流血死刑",ko:"출혈 탱버",tc:"坦克流血死刑"},tankBusterBleedOnYou:{en:"Tankbuster bleed on YOU",de:"Tankbuster Blutung auf DIR",fr:"Tankbuster Saignement sur VOUS",cn:"坦克流血死刑点名",ko:"출혈 탱버 대상자",tc:"坦克流血死刑點名"}},data.marbleDragonDelugeTargets.push(matches.target),data.marbleDragonDelugeTargets.length<6)return;let target1=data.marbleDragonDelugeTargets[0],target2=data.marbleDragonDelugeTargets[1],target3=data.marbleDragonDelugeTargets[2],target4=data.marbleDragonDelugeTargets[3],target5=data.marbleDragonDelugeTargets[4],target6=data.marbleDragonDelugeTargets[6];return data.me===target1||data.me===target2||data.me===target3||data.me===target4||data.me===target5||data.me===target6?{alertText:output.tankBusterBleedOnYou()}:data.role==="tank"||data.role==="healer"?{alertText:output.tankBusterBleeds()}:{infoText:output.tankBusterBleeds()}},run:data=>{data.marbleDragonDelugeTargets.length===6&&(data.marbleDragonDelugeTargets=[])}},{id:"Occult Crescent Marble Dragon Imitation Rain 2 Direction",type:"Ability",netRegex:{source:"Marble Dragon",id:"7797",capture:!1},condition:data=>data.marbleDragonImitationRainCount===2,delaySeconds:.5,suppressSeconds:1,promise:async data=>{let crosses=(await callOverlayHandler({call:"getCombatants"})).combatants.filter(c=>c.BNpcID===2014547);if(crosses.length!==3||crosses===void 0){console.error(`Occult Crescent Marble Dragon Imitation Rain 2 Direction: Wrong actor count ${crosses.length}`);return}let cross1=crosses[0],cross2=crosses[1],cross3=crosses[2];if(cross1===void 0||cross2===void 0||cross3===void 0){console.error("Occult Crescent Marble Dragon Imitation Rain 2 Direction: Invalid actors.");return}let getCrossLocation=combatant=>{let x=combatant.PosX,y=combatant.PosY,result=getPuddleLocation(x,y);return result===void 0&&console.error(`Occult Crescent Marble Dragon Imitation Rain 2 Direction: Unexpected puddle location (${x}, ${y})`),result},cross1Location=getCrossLocation(cross1),cross2Location=getCrossLocation(cross2),cross3Location=getCrossLocation(cross3);if(cross1Location!=="center"&&cross1Location!==void 0&&data.marbleDragonImitationRainCrosses.push(cross1Location),cross2Location!=="center"&&cross2Location!==void 0&&data.marbleDragonImitationRainCrosses.push(cross2Location),cross3Location!=="center"&&cross3Location!==void 0&&data.marbleDragonImitationRainCrosses.push(cross3Location),data.marbleDragonImitationRainCrosses!==void 0){let dir=data.marbleDragonImitationRainCrosses[0];(dir==="NE"||dir==="SW")&&(data.marbleDragonImitationRainDir="west"),(dir==="NW"||dir==="SE")&&(data.marbleDragonImitationRainDir="east")}},infoText:(data,_matches,output)=>{if(data.marbleDragonImitationRainDir!==void 0)return output[data.marbleDragonImitationRainDir]()},outputStrings:{east:{en:"(East Later)",de:"(Osten Später)",fr:"(Est après)",cn:"(稍后左)",ko:"(나중에 동쪽)",tc:"(稍後東)"},west:{en:"(West Later)",de:"(Westen Später)",fr:"(Ouest après)",cn:"(稍后右)",ko:"(나중에 서쪽)",tc:"(稍後西)"}}},{id:"Occult Crescent Marble Dragon Imitation Rain 2 Pattern",type:"AddedCombatant",netRegex:{name:"Icewind",capture:!0},condition:data=>data.marbleDragonImitationRainCount===2,delaySeconds:5.7,suppressSeconds:1,promise:async(data,matches)=>{let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.id,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Marble Dragon Imitation Rain 2 Pattern: Wrong actor count ${actors.length}`);return}let x=actor.PosX,facing=Directions.hdgTo16DirNum(actor.Heading),side=(x2=>{if(x2>-363&&x2<-361)return"west";if(x2>-313&&x2<-311)return"east"})(x);side==="west"&&facing>=0&&facing<=3||side==="east"&&facing>=8&&facing<=11?data.marbleDragonTwisterClock="clockwise":(side==="west"&&facing>=5&&facing<=8||side==="east"&&(facing>=13&&facing<=15||facing===0))&&(data.marbleDragonTwisterClock="counterclockwise")},infoText:(data,_matches,output)=>{if(data.marbleDragonTwisterClock===void 0)return;let clock=data.marbleDragonTwisterClock,crosses=data.marbleDragonImitationRainCrosses;return crosses===void 0||crosses[0]===void 0&&crosses[1]===void 0?output[clock]():clock==="clockwise"&&(crosses[0]==="NE"||crosses[0]==="SW"||crosses[1]==="NE"||crosses[1]==="SW")||clock==="counterclockwise"&&(crosses[0]==="NW"||crosses[0]==="SE"||crosses[1]==="NW"||crosses[1]==="SE")?output.circlesFirst({clock:output[clock]()}):clock==="clockwise"&&(crosses[0]==="NW"||crosses[0]==="SE"||crosses[1]==="NW"||crosses[1]==="SE")||clock==="counterclockwise"&&(crosses[0]==="NE"||crosses[0]==="SW"||crosses[1]==="NE"||crosses[1]==="SW")?output.crossesFirst({clock:output[clock]()}):output[clock]()},outputStrings:{crossesFirst:{en:"Crosses First + ${clock}",de:"Kreuze zuerst + ${clock}",fr:"Croix d'abord + ${clock}",cn:"先十字 + ${clock}",ko:"십자 먼저 + ${clock}",tc:"先十字 + ${clock}"},circlesFirst:{en:"Circles First + ${clock}",de:"Kreise zuerst + ${clock}",fr:"Cercles d'abord + ${clock}",cn:"先圆圈 + ${clock}",ko:"원 먼저 + ${clock}",tc:"先圓圈 + ${clock}"},clockwise:outputs_default.clockwise,counterclockwise:outputs_default.counterclockwise}},{id:"Occult Crescent Marble Dragon Imitation Rain 2 Dodge 1",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:["7614","7602"],capture:!0},condition:data=>data.marbleDragonImitationRainCount===2&&data.marbleDragonImitationBlizzardCount===1,delaySeconds:(_data,matches)=>parseFloat(matches.castTime),suppressSeconds:1,response:(_data,matches,output)=>{output.responseOutputStrings={dirESE:outputs_default.dirESE,dirWSW:outputs_default.dirWSW,cross1Dodge:{en:"${dir}",de:"${dir}",fr:"${dir}",cn:"${dir}",ko:"${dir}",tc:"${dir}"},circles1Dodge:{en:"${dir}",de:"${dir}",fr:"${dir}",cn:"${dir}",ko:"${dir}",tc:"${dir}"}};let x=parseFloat(matches.x),y=parseFloat(matches.y),loc=getPuddleLocation(x,y);if(loc!==void 0){if(matches.id==="7614"){if(loc==="NW"||loc==="SE")return{infoText:output.cross1Dodge({dir:output.dirESE()})};if(loc==="NE"||loc==="SW")return{infoText:output.cross1Dodge({dir:output.dirWSW()})}}if(loc==="NW"||loc==="SE")return{alertText:output.circles1Dodge({dir:output.dirWSW()})};if(loc==="NE"||loc==="SW")return{alertText:output.circles1Dodge({dir:output.dirESE()})}}}},{id:"Occult Crescent Marble Dragon Imitation Rain 2 Dodge 2",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"7614",capture:!0},condition:data=>data.marbleDragonImitationRainCount===2&&data.marbleDragonImitationBlizzardCount===2,delaySeconds:(_data,matches)=>parseFloat(matches.castTime),suppressSeconds:1,alertText:(data,_matches,output)=>{let crosses=data.marbleDragonImitationRainCrosses;return crosses===void 0||crosses[0]===void 0?output.twoDirs({dir1:output.east(),dir2:output.west()}):crosses[0]==="NE"||crosses[0]==="SW"?output.west():crosses[0]==="NW"||crosses[0]==="SE"?output.east():output.twoDirs({dir1:output.east(),dir2:output.west()})},outputStrings:{east:outputs_default.east,west:outputs_default.west,twoDirs:{en:"${dir1}/${dir2}",de:"${dir1}/${dir2}",fr:"${dir1}/${dir2}",cn:"${dir1}/${dir2}",ko:"${dir1}/${dir2}",tc:"${dir1}/${dir2}"}}},{id:"Occult Crescent Marble Dragon Imitation Rain 2 Frigid Twister Reminder",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:["7614","7602"],capture:!0},condition:data=>data.marbleDragonImitationRainCount===2&&data.marbleDragonImitationBlizzardCount===3,delaySeconds:(_data,matches)=>parseFloat(matches.castTime),suppressSeconds:1,infoText:(_data,_matches,output)=>output.avoidTwister(),outputStrings:{avoidTwister:{en:"Avoid Twister",de:"Vermeide Wirbelsturm",fr:"Évitez la tornade",cn:"远离龙卷风",ko:"회오리 피하기",tc:"遠離龍捲風"}}},{id:"Occult Crescent Marble Dragon Frigid Dive Direction",type:"Ability",netRegex:{source:"Marble Dragon",id:"7795",capture:!0},promise:async(data,matches)=>{let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Marble Dragon Frigid Dive Direction: Wrong actor count ${actors.length}`);return}data.marbleDragonDiveDirNum=Directions.xyTo8DirNum(actor.PosX,actor.PosY,marbleDragonCenterX,marbleDragonCenterY)},alertText:(data,_matches,output)=>{if(data.marbleDragonDiveDirNum===void 0)return output.bossDiveThenTowers();let dir1=output[Directions.outputFrom8DirNum(data.marbleDragonDiveDirNum)](),dir2=output[Directions.outputFrom8DirNum((data.marbleDragonDiveDirNum+4)%8)]();return output.diveDirsThenTowers({dir1,dir2})},run:data=>{data.marbleDragonIsFrigidDive=!0},outputStrings:{...Directions.outputStrings8Dir,diveDirsThenTowers:{en:"${dir1}/${dir2} Dive => Towers",de:"${dir1}/${dir2} Sturz => Türme",fr:"Plongeon ${dir1}/${dir2} => Tours",cn:"${dir1}/${dir2} 俯冲 => 塔",ko:"${dir1}/${dir2} 강하 => 탑",tc:"${dir1}/${dir2} 俯衝 => 塔"},bossDiveThenTowers:{en:"Boss Dive => Towers",de:"Boss Sturz => Türme",fr:"Plongeon du boss => Tours",cn:"BOSS俯冲 => 塔",ko:"보스 강하 => 탑",tc:"BOSS俯衝 => 塔"}}},{id:"Occult Crescent Marble Dragon Towers 1 and 3",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"93BB",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime),alertText:(data,_matches,output)=>{if(data.marbleDragonDiveDirNum===void 0)return output.towersUnknownDir();let dir1=output[Directions.outputFrom8DirNum(data.marbleDragonDiveDirNum)](),dir2=output[Directions.outputFrom8DirNum((data.marbleDragonDiveDirNum+4)%8)]();return data.marbleDragonDiveDirNum%2===0?output.towerDirsThenIntercardTowers({dir1,dir2}):output.towerDirsThenCardinalTowers({dir1,dir2})},outputStrings:{...Directions.outputStrings8Dir,towersUnknownDir:{en:"Towers => Cardinal/Intercard Towers",de:"Türme => Kardinale/Interkardinale Türme",fr:"Tours => Tours cardinales/intercardinales",cn:"塔 => 正点/斜点塔",ko:"탑 => 십자/대각선 탑",tc:"塔 => 正點/斜點塔"},towerDirsThenCardinalTowers:{en:"${dir1}/${dir2} Towers => Cardinal Towers",de:"${dir1}/${dir2} Türme => Kardinale Türme",fr:"Tours ${dir1}/${dir2} => Tours cardinales",cn:"${dir1}/${dir2} 塔 => 正点塔",ko:"${dir1}/${dir2} 탑 => 십자 탑",tc:"${dir1}/${dir2} 塔 => 正點塔"},towerDirsThenIntercardTowers:{en:"${dir1}/${dir2} Towers => Intercard Towers",de:"${dir1}/${dir2} Türme => Interkardinale Türme",fr:"Tours ${dir1}/${dir2} => Tours intercardinales",cn:"${dir1}/${dir2} 塔 => 斜点塔",ko:"${dir1}/${dir2} 탑 => 대각선 탑",tc:"${dir1}/${dir2} 塔 => 斜點塔"}}},{id:"Occult Crescent Marble Dragon Towers 2 and 4",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"7614",capture:!0},condition:data=>data.marbleDragonIsFrigidDive,delaySeconds:(_data,matches)=>parseFloat(matches.castTime),suppressSeconds:1,alertText:(data,_matches,output)=>data.marbleDragonDiveDirNum===void 0?output.unknownTowers():data.marbleDragonDiveDirNum%2===0?output.intercardTowers():output.cardinalTowers(),outputStrings:{...Directions.outputStrings8Dir,unknownTowers:{en:"Cardinal/Intercard Towers",de:"Kardinale/Interkardinale Türme",fr:"Tours cardinales/intercardinales",cn:"正点/斜点塔",ko:"십자/대각선 탑",tc:"正點/斜點塔"},cardinalTowers:{en:"Cardinal Towers",de:"Kardinale Türme",fr:"Tours cardinales",cn:"正点塔",ko:"십자 탑",tc:"正點塔"},intercardTowers:{en:"Intercardinal Towers",de:"Interkardinale Türme",fr:"Tours intercardinales",cn:"斜点塔",ko:"대각선 탑",tc:"斜點塔"}}},{id:"Occult Crescent Marble Dragon Frigid Dive Cleanup",type:"Ability",netRegex:{source:"Marble Dragon",id:"7615",capture:!1},condition:data=>data.marbleDragonIsFrigidDive,delaySeconds:1,suppressSeconds:1,run:data=>{data.marbleDragonIsFrigidDive=!1,data.marbleDragonDiveDirNum=void 0}},{id:"Occult Crescent Marble Dragon Lifeless Legacy",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"7798",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-7,response:Responses.bigAoe()},{id:"Occult Crescent Marble Dragon Wicked Water",type:"HeadMarker",netRegex:{id:[headMarkerData.marbleDragonWickedWater],capture:!0},condition:conditions_default.targetIsYou(),durationSeconds:20,infoText:(_data,_matches,output)=>output.wickedWaterOnYou(),run:data=>data.marbleDragonHasWickedWater=!0,outputStrings:{wickedWaterOnYou:{en:"Wicked Water on YOU",de:"Verfluchtes Wasser auf DIR",fr:"Eau abjecte sur VOUS",cn:"水圈点名",ko:"저주받은 물 대상자",tc:"水圈點名"}}},{id:"Occult Crescent Marble Dragon Wicked Water Reminder",type:"HeadMarker",netRegex:{id:[headMarkerData.marbleDragonWickedWater],capture:!0},condition:conditions_default.targetIsYou(),delaySeconds:20,alertText:(_data,_matches,output)=>output.getHitByIceExplosion(),outputStrings:{getHitByIceExplosion:{en:"Get hit by ice explosion",de:"Werde von der Eis-Explosion getroffen",fr:"Prenez l'explosion de glace",cn:"吃冰圈爆炸",ko:"얼음 폭발 맞기",tc:"吃冰圈爆炸"}}},{id:"Occult Crescent Marble Dragon Gelid Gaol",type:"GainsEffect",netRegex:{effectId:"10EF",capture:!1},condition:data=>!data.marbleDragonHasWickedWater,suppressSeconds:47,alertText:(_data,_matches,output)=>output.breakGaols(),outputStrings:{breakGaols:{en:"Break Gaols",de:"Gefängnis zerstören",fr:"Brisez les geôles",cn:"打破冰牢",ko:"감옥 부수기",tc:"打破冰牢"}}},{id:"Occult Crescent Marble Dragon Imitation Rain 6 and 7 Puddles",type:"Ability",netRegex:{source:"Marble Dragon",id:"7797",capture:!1},condition:data=>data.marbleDragonImitationRainCount===6||data.marbleDragonImitationRainCount===7,delaySeconds:.5,suppressSeconds:1,promise:async data=>{let crosses=(await callOverlayHandler({call:"getCombatants"})).combatants.filter(c=>c.BNpcID===2014547);if(crosses.length!==2||crosses===void 0){console.error(`Occult Crescent Marble Dragon Imitation Rain 6 and 7 Puddles: Wrong actor count ${crosses.length}`);return}let cross1=crosses[0],cross2=crosses[1];if(cross1===void 0||cross2===void 0){console.error("Occult Crescent Marble Dragon Imitation Rain 6 and 7 Puddles: Invalid actors.");return}let getPuddleLocation2=(x,y)=>{if(x>-338&&x<-336){if(y>134&&y<136)return"N";if(y>178&&y<180)return"S"}if(y>156&&y<158){if(x>-316&&x<-314)return"E";if(x>-360&&x<-358)return"W"}},getCrossLocation=combatant=>{let x=combatant.PosX,y=combatant.PosY,result=getPuddleLocation2(x,y);return result===void 0&&console.error(`Occult Crescent Marble Dragon Imitation Rain 6 and 7 Puddles: Unexpected puddle location (${x}, ${y})`),result},cross1Location=getCrossLocation(cross1),cross2Location=getCrossLocation(cross2);if(data.marbleDragonImitationRainCrosses=[],cross1Location!==void 0&&data.marbleDragonImitationRainCrosses.push(cross1Location),cross2Location!==void 0&&data.marbleDragonImitationRainCrosses.push(cross2Location),data.marbleDragonImitationRainCrosses!==void 0){let dir=data.marbleDragonImitationRainCrosses[0];(dir==="N"||dir==="S")&&(data.marbleDragonImitationRainDir="east"),(dir==="E"||dir==="W")&&(data.marbleDragonImitationRainDir="north")}},infoText:(data,_matches,output)=>{if(data.marbleDragonImitationRainCount!==7||data.marbleDragonImitationRainDir===void 0||data.marbleDragonTwisterClock===void 0)return;let clock=data.marbleDragonTwisterClock,crosses=data.marbleDragonImitationRainCrosses;if(!(crosses===void 0||crosses[0]===void 0)){if(clock==="clockwise"&&(crosses[0]==="N"||crosses[0]==="S")||clock==="counterclockwise"&&(crosses[0]==="E"||crosses[0]==="W"))return output.circlesFirst();if(clock==="clockwise"&&(crosses[0]==="E"||crosses[0]==="W")||clock==="counterclockwise"&&(crosses[0]==="N"||crosses[0]==="S"))return output.crossesFirst()}},outputStrings:{circlesFirst:{en:"Circles First",de:"Kreise zuerst",fr:"Cercles d'abord",cn:"先圆圈",ko:"원 먼저",tc:"先圓圈"},crossesFirst:{en:"Crosses First",de:"Kreuze zuerst",fr:"Croix d'abord",cn:"先十字",ko:"십자 먼저",tc:"先十字"}}},{id:"Occult Crescent Marble Dragon Imitation Rain 6 Pattern",type:"AddedCombatant",netRegex:{name:"Icewind",capture:!0},condition:data=>data.marbleDragonImitationRainCount===6,delaySeconds:5.7,suppressSeconds:1,promise:async(data,matches)=>{let actors=(await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.id,16)]})).combatants,actor=actors[0];if(actors.length!==1||actor===void 0){console.error(`Occult Crescent Marble Dragon Imitation Rain 6 Pattern: Wrong actor count ${actors.length}`);return}let x=actor.PosX,facing=Directions.hdgTo16DirNum(actor.Heading),side=(x2=>{if(x2<marbleDragonCenterX)return"southwest";if(x2>marbleDragonCenterX)return"northeast"})(x);side==="southwest"&&facing>=13&&facing<=15||side==="northeast"&&facing>=5&&facing<=7?data.marbleDragonTwisterClock="clockwise":(side==="southwest"&&facing>=5&&facing<=7||side==="northeast"&&facing>=13&&facing<=15)&&(data.marbleDragonTwisterClock="counterclockwise")},infoText:(data,_matches,output)=>{if(data.marbleDragonTwisterClock===void 0)return;let clock=data.marbleDragonTwisterClock,crosses=data.marbleDragonImitationRainCrosses,dir=clock==="clockwise"?output.northSouth():output.eastWest();return crosses===void 0||crosses[0]===void 0?output.dirClock({dir,clock:output[clock]()}):clock==="clockwise"&&(crosses[0]==="N"||crosses[0]==="S")||clock==="counterclockwise"&&(crosses[0]==="E"||crosses[0]==="W")?output.dirCirclesFirst({dir,clock:output[clock]()}):clock==="clockwise"&&(crosses[0]==="E"||crosses[0]==="W")||clock==="counterclockwise"&&(crosses[0]==="N"||crosses[0]==="S")?output.dirCrossesFirst({dir,clock:output[clock]()}):output.dirClock({dir,clock:output[clock]()})},outputStrings:{eastWest:{en:"East/West",de:"Osten/Westen",fr:"Est/Ouest",cn:"左/右",ko:"동/서",tc:"東/西"},northSouth:{en:"North/South",de:"Norden/Süden",fr:"Nord/Sud",cn:"上/下",ko:"남/북",tc:"北/南"},dirCrossesFirst:{en:"${dir}: Crosses First + ${clock}",de:"${dir}: Kreuze zuerst + ${clock}",fr:"${dir} : Croix d'abord + ${clock}",cn:"${dir}: 先十字 + ${clock}",ko:"${dir}: 십자 먼저 + ${clock}",tc:"${dir}: 先十字 + ${clock}"},dirCirclesFirst:{en:"${dir}: Circles First + ${clock}",de:"${dir}: Kreise zuerst + ${clock}",fr:"${dir} : Cercles d'abord + ${clock}",cn:"${dir}: 先圆圈 + ${clock}",ko:"${dir}: 원 먼저 + ${clock}",tc:"${dir}: 先圓圈 + ${clock}"},dirClock:{en:"${dir}: ${clock}",de:"${dir}: ${clock}",fr:"${dir} : ${clock}",cn:"${dir}: ${clock}",ko:"${dir}: ${clock}",tc:"${dir}: ${clock}"},clockwise:outputs_default.clockwise,counterclockwise:outputs_default.counterclockwise}},{id:"Occult Crescent Marble Dragon Towers 5 and 6",type:"StartsUsingExtra",netRegex:{id:"A716",capture:!0},condition:data=>!data.marbleDragonIsFrigidDive,suppressSeconds:1,alertText:(data,matches,output)=>{let x=parseFloat(matches.x),y=parseFloat(matches.y),clock=data.marbleDragonTwisterClock,dir=clock==="clockwise"?output.eastWest():output.northSouth();return x>-332&&x<-330||x>-344&&x<-342?clock!==void 0?output.getVerticalTowersDir({dir}):output.getVerticalTowers():y>150&&y<152||y>162&&y<164?clock!==void 0?output.getHorizontalTowersDir({dir}):output.getHorizontalTowers():(console.error(`Occult Crescent Marble Dragon Towers 5 and 6: Unrecognized coordinates (${x}, ${y})`),clock!==void 0?output.getTowersDir({text:output.getTowers(),dir}):output.getTowers())},outputStrings:{eastWest:{en:"East/West",de:"Osten/Westen",fr:"Est/Ouest",cn:"左/右",ko:"동/서",tc:"東/西"},northSouth:{en:"North/South",de:"Norden/Süden",fr:"Nord/Sud",cn:"上/下",ko:"남/북",tc:"北/南"},getTowers:outputs_default.getTowers,getVerticalTowers:{en:"Get Vertical Towers",de:"Nimm vertikale Türme",fr:"Prenez les tours verticales",cn:"去竖排塔",ko:"수직 탑 밟기",tc:"去豎排塔"},getHorizontalTowers:{en:"Get Horizontal Towers",de:"Nimm horizontale Türme",fr:"Prenez les tours horizontales",cn:"去横排塔",ko:"수평 탑 밟기",tc:"去橫排塔"},getTowersDir:{en:"${text} => ${dir}",de:"${text} => ${dir}",fr:"${text} => ${dir}",cn:"${text} => ${dir}",ko:"${text} => ${dir}",tc:"${text} => ${dir}"},getVerticalTowersDir:{en:"Get Vertical Towers => ${dir}",de:"Nimm vertikale Türme => ${dir}",fr:"Prenez les tours verticales => ${dir}",cn:"去竖排塔 => ${dir}",ko:"수직 탑 밟기 => ${dir}",tc:"去豎排塔 => ${dir}"},getHorizontalTowersDir:{en:"Get Horizontal Towers => ${dir}",de:"Nimm horizontale Türme => ${dir}",fr:"Prenez les tours horizontales => ${dir}",cn:"去横排塔 => ${dir}",ko:"수평 탑 밟기 => ${dir}",tc:"去橫排塔 => ${dir}"}}},{id:"Occult Crescent Marble Dragon Imitation Rain 6 and 7 Second Safe Spots",type:"StartsUsing",netRegex:{source:"Marble Dragon",id:"7615",capture:!0},condition:data=>!data.marbleDragonIsFrigidDive,delaySeconds:(_data,matches)=>parseFloat(matches.castTime),suppressSeconds:1,alertText:(data,_matches,output)=>{let clock=data.marbleDragonTwisterClock;if(clock==="clockwise")return output.eastWest();if(clock==="counterclockwise")return output.northSouth()},outputStrings:{eastWest:{en:"East/West",de:"Osten/Westen",fr:"Est/Ouest",cn:"左/右",ko:"동/서",tc:"東/西"},northSouth:{en:"North/South",de:"Norden/Süden",fr:"Nord/Sud",cn:"上/下",ko:"남/북",tc:"北/南"}}},{id:"Occult Crescent Guardian Wraith Scream",type:"StartsUsing",netRegex:{source:"Guardian Wraith",id:"A7CE",capture:!1},response:Responses.getOut()},{id:"Occult Crescent Guardian Golem Toxic Minerals",type:"GainsEffect",netRegex:{effectId:"115C",capture:!0},condition:(data,matches)=>!!(data.me===matches.target&&(data.phantomJob===void 0||data.phantomJobLevel===void 0||occult_crescent_common_default.canCleanse(data.phantomJob,data.phantomJobLevel))),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-20+.5,suppressSeconds:1,infoText:(_data,_matches,output)=>output.recuperation(),outputStrings:{recuperation:{en:"Recuperation (if possible)",de:"Gesundung (wenn möglich)",fr:"Récupération (si possible)",cn:"痊愈宣告 (能用就用)",ko:"치유 선고 (가능하면)",tc:"痊癒宣告 (能用就用)"}}},{id:"Occult Crescent Guardian Bersker Raging Slice",type:"StartsUsing",netRegex:{source:"Guardian Berserker",id:"A7CF",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Guardian Knight Buster Knuckles",type:"StartsUsing",netRegex:{source:"Guardian Knight",id:"A7D4",capture:!1},response:Responses.getOutThenIn()},{id:"Occult Crescent Guardian Knight Earthquake",type:"StartsUsing",netRegex:{source:"Guardian Knight",id:"A7D4",capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime),response:Responses.getIn()},{id:"Occult Crescent Guardian Knight Line of Fire",type:"StartsUsing",netRegex:{source:"Guardian Knight",id:"A7D5",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Guardian Weapon Whirl of Rage",type:"StartsUsing",netRegex:{source:"Guardian Weapon",id:"A708",capture:!1},infoText:(_data,_matches,output)=>output.outOfMelee(),outputStrings:{outOfMelee:outputs_default.outOfMelee}},{id:"Occult Crescent Guardian Weapon Smite of Rage",type:"StartsUsing",netRegex:{source:"Guardian Weapon",id:"A707",capture:!1},response:Responses.awayFromFront()},{id:"Occult Crescent Master Lockward",type:"AddedCombatant",netRegex:{name:"Master Lockward",capture:!1},infoText:(_data,_matches,output)=>output.spawned(),outputStrings:{spawned:{en:"Master Lockward spawned",de:"Alpha-Schlosswächter ist erschienen",fr:"Le Maître des serrures apparait",cn:"首领看锁人出现",ko:"대장 자물쇠지기 등장",tc:"首領看鎖人出現"}}},{id:"Occult Crescent Magitaur Unsealed Aura",type:"StartsUsing",netRegex:{source:"Magitaur",id:"A264",capture:!1},response:Responses.aoe()},{id:"Occult Crescent Magitaur Unseal Tank Autos Near/Far",type:"Ability",netRegex:{source:"Magitaur",id:["A241","A242"],capture:!0},alertText:(_data,matches,output)=>matches.id==="A241"?output.tanksNear():output.tanksFar(),outputStrings:{tanksFar:{en:"Tanks Far (Party Close) x3",de:"Tanks entfernt (Gruppe nahe) x3",fr:"Tanks loin (groupe proche) x3",cn:"坦克远离 (人群靠近) x3",ko:"탱커 멀리 (본대 가까이) x3",tc:"坦克遠離 (人群靠近) x3"},tanksNear:{en:"Tanks Close (Party Far) x3",de:"Tanks nahe (Gruppe entfernt) x3",fr:"Tanks proches (groupe loin) x3",cn:"坦克靠近 (人群远离) x3",ko:"탱커 가까이 (본대 멀리) x3",tc:"坦克靠近 (人群遠離) x3"}}},{id:"Occult Crescent Magitaur Assassin's Dagger Pattern",type:"StartsUsingExtra",netRegex:{id:"A261",capture:!0},suppressSeconds:1,infoText:(data,matches,output)=>{let x=parseFloat(matches.x),y=parseFloat(matches.y);if(y>-691&&y<-688||y>-643&&y<-640)return data.triggerSetConfig.magitaurDaggers==="bap"?output.startOnLetters():output.pattern1();if(y>-660&&y<-657||y>-707&&y<-704)return data.triggerSetConfig.magitaurDaggers==="bap"?output.startOnNumbers():output.pattern2();console.error(`Occult Crescent Magitaur Assassin's Dagger Pattern: Unrecognized coordinates (${x}, ${y})`)},tts:(data,matches,output)=>{let y=parseFloat(matches.y);if((y>-691&&y<-688||y>-643&&y<-640)&&data.triggerSetConfig.magitaurDaggers==="none")return output.pattern1TtsText()},outputStrings:{startOnLetters:{en:"Start on Letters",de:"Starte auf Buchstaben",fr:"Commencez sur les lettres",cn:"字母点开始",ko:"알파벳에서 시작",tc:"字母點開始"},startOnNumbers:{en:"Start on Numbers",de:"Starte auf Zahlen",fr:"Commencez sur les chiffres",cn:"数字点开始",ko:"숫자에서 시작",tc:"數字點開始"},pattern1:{en:"⅄ Daggers",de:"⅄ Dolche",fr:"Dagues ⅄",cn:"⅄ 形短剑",ko:"⅄ 단검",tc:"⅄ 形短劍"},pattern1TtsText:{en:"Flipped Y Daggers",de:"Umgedrehte Y Dolche",fr:"Dagues Y inversé",cn:"倒 Y 形短剑",ko:"역 Y 단검",tc:"倒 Y 形短劍"},pattern2:{en:"Y Daggers",de:"Y Dolche",fr:"Dagues Y",cn:"Y 形短剑",ko:"Y 단검",tc:"Y 形短劍"}}},{id:"Occult Crescent Magitaur Critical Axeblow/Lanceblow Counter",type:"StartsUsing",netRegex:{source:"Magitaur",id:["A247","A24B"],capture:!1},run:data=>{data.magitaurCriticalBlowCount=data.magitaurCriticalBlowCount+1}},{id:"Occult Crescent Magitaur Critical Axeblow/Lanceblow",type:"StartsUsing",netRegex:{source:"Magitaur",id:["A247","A24B"],capture:!0},condition:data=>data.magitaurCriticalBlowCount!==5&&data.magitaurCriticalBlowCount!==9,alertText:(_data,matches,output)=>matches.id==="A247"?output.out():output.in(),outputStrings:magitaurOutputStrings},{id:"Occult Crescent Magitaur Forked Fury",type:"StartsUsing",netRegex:{source:"Magitaur",id:"A265",capture:!1},alertText:(data,_matches,output)=>data.role==="tank"?output.nearFarTankCleave():output.avoidCleave(),outputStrings:{avoidCleave:{en:"Be on boss hitbox (avoid tank cleaves)",de:"Geh auf den Kreis vom Boss (vermeide Tank Cleaves)",fr:"Sur la hitbox (évitez les tanks cleaves)",ja:"ボス背面のサークル上に",cn:"站在目标圈上 (远离坦克死刑)",ko:"보스 히트박스 경계에 있기 (광역 탱버 피하기)",tc:"站在目標圈上 (遠離坦克死刑)"},nearFarTankCleave:{en:"Near and far tank cleave => 2 tank autos",de:"Nah und entfernte Tank-Cleaves => 2 Tank Autoangriffe",fr:"Tank cleave proche et loin => 2 attaques auto sur le tank",cn:"近远坦克死刑 => 2次坦克普攻",ko:"근거리/원거리 광역탱버 => 탱커 평타 2회",tc:"近遠坦克死刑 => 2次坦克普攻"}}},{id:"Occult Crescent Magitaur Aura Burst / Holy Canisters",type:"StartsUsing",netRegex:{source:"Magitaur",id:["A25A","A25B"],capture:!0},infoText:(_data,matches,output)=>matches.id==="A25A"?output.yellowCanisters():output.blueCanisters(),outputStrings:{blueCanisters:{en:"Attack Blue Canisters (Lance)",de:"Greife blaue Kanister an (Lanze)",fr:"Attaquez les cuves bleues (Lance)",cn:"攻击蓝色罐子 (枪)",ko:"파란색 통 공격 (창)",tc:"攻擊藍色罐子 (槍)"},yellowCanisters:{en:"Attack Yellow Canisters (Axe)",de:"Greife gelbe Kanister an (Axt)",fr:"Attaquez les cuves jaunes (Hache)",cn:"攻击黄色罐子 (斧)",ko:"노란색 통 공격 (도끼)",tc:"攻擊黃色罐子 (斧)"}}},{id:"Occult Crescent Magitaur Aura Burst / Holy",type:"StartsUsing",netRegex:{source:"Magitaur",id:["A25A","A25B"],capture:!0},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,response:Responses.aoe()},{id:"Occult Crescent Magitaur Sage's Staff",type:"Ability",netRegex:{source:"Magitaur",id:"A25E",capture:!1},delaySeconds:8.5,suppressSeconds:1,alertText:(_data,_matches,output)=>output.lineStackStaff(),outputStrings:{lineStackStaff:{en:"Line stack at staff",de:"In eine rLinie sammeln beim Stab",fr:"Package en ligne au bâton",cn:"直线分摊法杖伤害",ko:"지팡이 직선 쉐어",tc:"直線分攤法杖傷害"}}},{id:"Occult Crescent Magitaur Rune Axe Debuffs",type:"GainsEffect",netRegex:{effectId:["10F0","10F1"],capture:!0},condition:conditions_default.targetIsYou(),response:(data,matches,output)=>(output.responseOutputStrings=magitaurOutputStrings,parseFloat(matches.duration)<15?matches.effectId==="10F1"?(data.magitaurRuneAxeDebuff="big1",{alarmText:output.rune1BigAoeOnYou()}):(data.magitaurRuneAxeDebuff="small1",{infoText:output.rune1SmallAoeOnYou()}):matches.effectId==="10F1"?(data.magitaurRuneAxeDebuff="big2",{infoText:output.rune2BigAoeOnYouLater()}):(data.magitaurRuneAxeDebuff="small2",{infoText:output.rune2SmallAoeOnYouLater()}))},{id:"Occult Crescent Magitaur Ruinous Rune Counter",type:"HeadMarker",netRegex:{id:[headMarkerData.magitaurBigRuinousRune,headMarkerData.magitaurSmallRuinousRune],capture:!1},suppressSeconds:1,run:data=>{data.magitaurRuinousRuneCount=data.magitaurRuinousRuneCount+1}},{id:"Occult Crescent Magitaur Big Ruinous Rune 1 Target",type:"HeadMarker",netRegex:{id:[headMarkerData.magitaurBigRuinousRune],capture:!0},condition:data=>data.magitaurRuinousRuneCount===1&&data.magitaurRuneAxeDebuff===void 0,response:(data,matches,output)=>{output.responseOutputStrings=magitaurOutputStrings;let target=matches.target;return{infoText:output.rune1BigAoeOnPlayer({player:data.party.member(target)})}}},{id:"Occult Crescent Magitaur Small Ruinous Rune 1 Targets",type:"HeadMarker",netRegex:{id:[headMarkerData.magitaurSmallRuinousRune],capture:!0},condition:data=>data.magitaurRuinousRuneCount===2,response:(data,matches,output)=>{if(output.responseOutputStrings=magitaurOutputStrings,data.magitaurRuneTargets.push(matches.target),data.magitaurRuneTargets.length<3||data.magitaurRuneAxeDebuff!==void 0)return;let target1=data.magitaurRuneTargets[0],target2=data.magitaurRuneTargets[1],target3=data.magitaurRuneTargets[2];return{infoText:output.rune1SmallAoesOnPlayers({player1:data.party.member(target1),player2:data.party.member(target2),player3:data.party.member(target3)})}}},{id:"Occult Crescent Magitaur Rune Axe Lanceblow",type:"Ability",netRegex:{source:"Magitaur",id:"A251",capture:!1},condition:data=>data.magitaurRuinousRuneCount===2,suppressSeconds:1,alertText:(data,_matches,output)=>{let target1=data.magitaurRuneTargets[0],target2=data.magitaurRuneTargets[1],target3=data.magitaurRuneTargets[2];return data.me===target1||data.me===target2||data.me===target3?output.rune1SmallAoEStayThenIn():output.in()},outputStrings:magitaurOutputStrings},{id:"Occult Crescent Magitaur Ruinous Rune 2 Targets",type:"HeadMarker",netRegex:{id:[headMarkerData.magitaurBigRuinousRune,headMarkerData.magitaurSmallRuinousRune],capture:!0},condition:data=>data.magitaurRuinousRuneCount===3,preRun:(data,matches)=>{matches.id===headMarkerData.magitaurBigRuinousRune?data.magitaurBigRune2Target=matches.target:matches.id===headMarkerData.magitaurSmallRuinousRune&&data.magitaurRune2Targets.push(matches.target)},response:(data,_matches,output)=>{if(output.responseOutputStrings=magitaurOutputStrings,data.magitaurBigRune2Target===void 0||data.magitaurRune2Targets.length<2)return;let rune1Small1=data.magitaurRuneTargets[0],rune1Small2=data.magitaurRuneTargets[1],rune1Small3=data.magitaurRuneTargets[2];if(data.me===rune1Small1||data.me===rune1Small2||data.me===rune1Small3)return;let big=data.magitaurBigRune2Target,small1=data.magitaurRune2Targets[0],small2=data.magitaurRune2Targets[1];if(!(data.me===big||data.me===small1||data.me===small2))return{infoText:output.rune2AoesOnPlayers({player1:data.party.member(big),player2:data.party.member(small1),player3:data.party.member(small2)})}}},{id:"Occult Crescent Magitaur Small Ruinous Rune Lanceblow Reminder",type:"Ability",netRegex:{source:"Magitaur",id:"A250",capture:!0},condition:(data,matches)=>matches.target===data.me&&data.magitaurRuinousRuneCount===3,alertText:(data,_matches,output)=>{let big=data.magitaurBigRune2Target,small1=data.magitaurRune2Targets[0],small2=data.magitaurRune2Targets[1];return data.me===big?output.rune2InBigAoeOnYou():data.me===small1||data.me===small2?output.rune2InSmallAoeOnYou():output.inThenOnSquare()},outputStrings:magitaurOutputStrings},{id:"Occult Crescent Magitaur Small Ruinous Rune 1 Ability Tracker",type:"Ability",netRegex:{source:"Magitaur",id:"A250",capture:!1},condition:data=>data.magitaurRuinousRuneCount===3,delaySeconds:1,suppressSeconds:1,run:data=>{data.magitaurRuinousRuneCount=4}},{id:"Occult Crescent Magitaur Ruinous Rune 2 Reminder",type:"Ability",netRegex:{source:"Magitaur",id:["A24E","A24D"],capture:!1},condition:data=>data.magitaurRuinousRuneCount===4,suppressSeconds:1,alertText:(data,_matches,output)=>{let big=data.magitaurBigRune2Target,small1=data.magitaurRune2Targets[0],small2=data.magitaurRune2Targets[1];return data.me===big?output.rune2BigAoeOnYouReminder():data.me===small1||data.me===small2?output.rune2SmallAoeOnYouReminder():output.rune2AvoidPlayers({player1:data.party.member(small1),player2:data.party.member(small2)})},run:data=>{data.magitaurRuinousRuneCount=5},outputStrings:magitaurOutputStrings},{id:"Occult Crescent Magitaur Lancepoint Debuffs Initial",type:"GainsEffect",netRegex:{effectId:"10F2",capture:!0},condition:conditions_default.targetIsYou(),durationSeconds:(_data,matches)=>parseFloat(matches.duration),suppressSeconds:34,infoText:(_data,matches,output)=>{let duration=parseFloat(matches.duration);return duration<18?output.shortStackOnYou():duration<26?output.mediumStackOnYou():output.longStackOnYou()},outputStrings:{shortStackOnYou:{en:"Short Stack on YOU (17)",de:"Kurzer Sammel-Debuff auf DIR (17)",fr:"Package court sur VOUS (17)",cn:"短分摊点名 (17秒)",ko:"짧은 쉐어징 (17초)",tc:"短分攤點名 (17秒)"},mediumStackOnYou:{en:"Medium Stack on YOU (25)",de:"Mittlerer Sammel-Debuff auf DIR (25)",fr:"Package moyen sur VOUS (25)",cn:"中分摊点名 (25秒)",ko:"중간 쉐어징 (25초)",tc:"中分攤點名 (25秒)"},longStackOnYou:{en:"Long Stack on YOU (33)",de:"Langer Sammel-Debuff auf DIR (33)",fr:"Package long sur VOUS (33)",cn:"长分摊点名 (33秒)",ko:"긴 쉐어징 (33초)",tc:"長分攤點名 (33秒)"}}},{id:"Occult Crescent Magitaur Lancelight On/Off Square",type:"Ability",netRegex:{source:"Luminous Lance",id:"A256",capture:!1},suppressSeconds:1,response:(data,_matches,output)=>{switch(output.responseOutputStrings=magitaurOutputStrings,data.magitaurLancelightCount=data.magitaurLancelightCount+1,data.magitaurLancelightCount){case 1:return{infoText:output.northeastOff()};case 4:return{infoText:output.northeastOn()};case 5:return{infoText:output.southOff()};case 8:return{infoText:output.southOn()};case 9:return{infoText:output.northwestOff()};case 12:return{alertText:output.out()}}}},{id:"Occult Crescent Magitaur Holy Lance Critical Lanceblow",type:"StartsUsing",netRegex:{source:"Magitaur",id:"A24B",capture:!1},condition:data=>data.magitaurCriticalBlowCount===9,alertText:(_data,_matches,output)=>output.in(),outputStrings:magitaurOutputStrings}],timelineReplace:[{locale:"en",replaceText:{"Close Call to Detonate / Far Cry to Detonate":"Close/Far to Detonate","Cometeor of Dangers Near / Cometeor of Expulsion Afar":"Cometeor Near/Far","Critical Axeblow / Critical Lanceblow":"Critical Axe/Lanceblow","Critical Lanceblow / Critical Axeblow":"CriticalLanceblow/Axeblow","Demonograph of Dangers Near / Demonograph of Expulsion Afar":"Deomograph Near/Far","Gravity of Dangers Near / Gravity of Expulsion Afar":"Gravity Near/Far","Ray of Dangers Near / Ray of Expulsion Afar":"Ray Near/Far","Rotate Right / Rotate Left":"Rotate Left/Right","Shades' Crossing/Shades' Nest":"Shades' Crossing/Nest","Shades' Nest/Shade's Crossing":"Shades' Nest/Crossing","Twopenny Inflation / Onepenny Inflation / Fourpenny Inflation":"Penny Inflation (knockback)","Vertical Crosshatch/Horizontal Crosshatch":"Vertical/Horizontal Crosshatch"}},{locale:"de",missingTranslations:!0,replaceSync:{"Advanced Aevis":"entwickelt(?:e|er|es|en) Avis","Assassin's Dagger":"Assassinendolch","Axe Empowerment Conduit":"magisch(?:e|er|es|en) Axtverstärker","Ball of Fire":"Feuerball","Black Chocobo":"schwarz(?:e|er|es|en) Chocobo","Black Star":"Schwarz(?:e|er|es|en) Stern",Chatterbird:"Schnatterer",Clawmarks:"Nagelmal","Cloister Demon":"Klosterdämon","Command Urn":"Kommandopott","Crescent Berserker":"kreszent(?:e|er|es|en) Berserker","Crystal Dragon":"Kristalldrache","Dead Stars":"astronomisch(?:e|er|es|en) Trio","Death Claw":"Todesklaue",Dehumidifier:"Entfeuchter","Demon Tablet":"Dämonentafel","Draconic Double":"Kristalldrachenphantom",Execrator:"Exekutor","Frozen Phobos":"tiefgekühlt(?:e|er|es|en) Phobos","Frozen Triton":"tiefgekühlt(?:e|er|es|en) Triton","Gaseous Nereid":"brennend(?:e|er|es|en) Nereid","Gaseous Phobos":"brennend(?:e|er|es|en) Phobos","Giant Bird":"Roch","Gilded Headstone":"Golden(?:e|er|es|en) Grabstein","Guardian Berserker":"Wächter-Berserker","Guardian Knight":"Wächter-Ritter","Guardian Weapon":"Wächter-Waffe","Guardian Wraith":"Wächter-Geist",Hinkypunk:"Irrwisch","Holy Sphere":"Lichtsphäre","Ice Golem":"Eisgolem",Icewind:"Eiswind","Jesting Jackanapes":"Garkimasera","Lance Empowerment Conduit":"magisch(?:e|er|es|en) Lanzenverstärker",Lifereaper:"Seelensammler","Lion Rampant":"ungezügelt(?:e|er|es|en) Löwe","Liquified Triton":"geschmolzen(?:e|er|es|en) Triton","Luminous Lance":"Lichtspeer",Magitaur:"Magitaurus","Marble Dragon":"Marmordrache","Master Lockward":"Alpha-Schlosswächter",Megaloknight:"Megalo-Ritter","Mysterious Mindflayer":"Gedankenschinder","Mythic Idol":"mystisch(?:e|er|es|en) Idol","Mythic Mirror":"mystisch(?:e|er|es|en) Idolphantom",Nammu:"Nammu","Neo Garula":"Neo Garula","(?<! )Nereid":"Nereid","Nymian Petalodus":"nymeisch(?:e|er|es|en) Petalodus",Observer:"Inselbeobachter","Occult Knight":"kreszent(?:e|er|es|en) Ritter","Ochre Stone":"Felsen","Petalodus Progeny":"Petalodus-Nachwuchs","Phantom Claw":"Illusions-Todesklaue","(?<! )Phobos":"Phobos","Repaired Lion":"restauriert(?:e|er|es|en) Löwe",Ropross:"Loploth","Sage's Staff":"Stab des Weisen",Sisyphus:"Sisyphos",Tentacle:"Tentakel","Tower Abyss":"Blut-Abyssus","Tower Bhoot":"Turm-Bhut","Tower Idol":"Blut-Götze","Tower Manticore":"Blut-Manticore","Tower Progenitor":"Blut-Progenitor","Tower Progenitrix":"Blut-Progenitrix","Trade Tortoise":"Münzkröte",Trap:"Falle","(?<! )Triton(?!\\w)":"Triton","Universal Empowerment Conduit":"Verstärkungskontrolle","Vassal Vessel":"Vasallenpuppe"},replaceText:{"Zwei-Groschen-Fluch / Ein-Groschen-Fluch / Vier-Groschen-Fluch":"Zwei-/Ein-/Vier- Groschen-Fluch","Vertikale Doppelnägel/Horizontale Doppelnägel":"Vertikale/Horizontale Doppelnägel","\\(circles":"(Kreise","\\+ cross":"+ Kreuz","/cross":"/Kreuz","--adds":"--Adds","--Bomb Mirror--":"--Bomben-Spiegel--","--Burns":"--Verbrennen","--Demon Mirror--":"--Dämonen-Spiegel--","--forced move--":"--erzwungene Bewegung--","--golems":"--Golems","--holy spheres":"--Sanctus Spheren","--ice golems--":"--Eisgolems--","--ice sprites--":"--Eis-Exergon--","--Icicle Puddles--":"--Eiszapfen Flächen--","--Mythic Mirror":"--mystisches Idolphantom","--reseal\\?--":"--versiegeln?--","--sand spheres":"--Sand Spheren","--Swords Mirror--":"--Schwert-Spiegel--","--tentacles":"--Tentakeln","--towers":"--Türme","--twisters start--":"--Wirbelsturm startet--","--twisters end--":"--Wirbelsturm endet--","--wind spheres":"--Wind Spheren","spot--":"Stelle--","(?<!un)targetable--":"anvisierbar--","(?<!--)untargetable--":"nicht anvisierbar--","/ Holy":"/ Sanctus","\\(1\\)":"(1)","\\(2\\)":"(2)","\\(3\\)":"(3)","\\(across land\\)":"(übers Land)","\\(Blue\\)":"(Blau)","\\(cast\\)":"(wirken)","\\(castbar\\)":"(Zauberleiste)","\\(Cards":"(Kardinal)",Intercards:"Interkardinal","\\(circle\\)":"(Kreise)","\\(circles\\)":"(Kreise)","\\(Clear\\)":"(Geschafft)","\\(cross\\)":"(Kreuz)","\\(crosses\\)":"(Kreuze)","\\(Crystal\\)":"(Kristall)","\\(Final\\)":"(Finale)","\\(Green\\)":"(Grün)","\\(H Pattern\\)":"(H Muster)","\\(jump\\)":"(Sprung)","\\(knockback\\)":"(Rückstoß)","\\(Lightning\\)":"(Blitz)","\\(marker\\)":"(Markierung)","\\(Move\\)":"(Bewegen)","\\(No Crystal\\)":"(Kein Kristall)","\\(Red\\)":"(Rot)","\\(resurface\\)":"(auftauchen)","\\(Section":"(Abschnitt","\\(side":"(Seite","\\(spreads\\)":"(verteilen)","\\(Stop\\)":"(Stopp)","\\(submerge\\)":"(untertauchen)","\\(tankbusters\\)":"(TankBuster)","\\(towers\\)":"(Türme)","\\(Wind\\)":"(Wind)","Aetherial Exchange":"Ätherwechsel","Aetherial Ray":"Ätherstrahl","Aetheric Burst":"Ätherschub","Agitated Groan":"Zornesbrüllen","Ancient Aero III":"Antikes Windga","Ancient Holy":"Sanctus Antiquus","Ancient Stone III":"Antikes Steinga","Arcane Blast":"Magischer Schlag","Arcane Design":"Arkaner Entwurf","Arcane Light":"Arkanes Licht","Arcane Orb Spiral":"Arkaner Orb Spirale","Arcane Reaction":"Abwehrstrahl","Arcane Recoil":"Abwehrfeuer","Arcane Spear":"Kreszenter Speer",Assail:"Anstürmen","Assassin's Dagger":"Assassinendolch","Augmentation of Beacons":"Spektrale Anrufung","Augmentation of Roundels":"Glühende Anrufung","Augmentation of Stones":"Steinerne Anrufung","Aura Burst":"Auraknall",Avalaunch:"Durchschlagendes Firngeschoss",Axeglow:"Glanz der Axt","Ball of Ice":"Kontakteis","Barefisted Death":"Mit bloßen Händen","Bedrock Uplift":"Bodenhebung","Big(?! Burst)":"Groß","Big Burst":"Detonation","Birdserk Rush":"Sturmklatsche","Blast Knuckles":"Knöchelsprenger","Blazing Belligerent":"Dickes Feuermännchen","Blazing Flare":"Loderndes Flare","Blizzard Trap":"Eisfalle",Blowout:"Verwehung","Boil Over":"Rasender Schlag","Bombshell Drop":"Kanonenfutter","Bright Pulse":"Glühen","Cage of Fire":"Kerkerschuss","Carving Rune":"Schneidende Runen","Channeled Rage":"Tobsucht","Chilling Collision":"Eisiger Einschlag","Choco Aero II":"Chocobo-Windga","Choco Beak":"Chocobo-Schnabel","Choco Blades":"Chocobo-Klinge","Choco Cyclone":"Chocobo-Zyklon","Choco Doublades":"Doppelte Chocobo-Klinge","Choco Maelfeather":"Schwanzfeder","Choco Slaughter":"Chocobo-Schlachter","Choco Windstorm":"Chocobo-Sturm","Clawing Shadow":"Schattenklauen",Clawmarks:"Nagelmal","Close Call to Detonate":"Nahexplosive Deklaration","Collateral Balls":"Kollateral Schüsse","Collateral Damage":"Kollateralschaden","Collateral Jets":"Kollateral Wellen","Cometeor of Dangers Near":"Schmetternder Dämonen-Cometeor","Cometeor of Expulsion Afar":"Ächtender Dämonen-Cometeor","Cost of Living":"Altgroschen-Fluch","Critical Axeblow":"Kritischer Axttreffer","Critical Lanceblow":"Kritischer Speertreffer","Crystal Call":"Kristallisierung","Crystal Mirror":"Kristallene Transposition","Crystallized Energy":"Kristallene Woge","(?<! )Dark II":"Negra","Death Ray":"Todesstrahl","Decisive Battle":"Entscheidungsschlacht",Decompress:"Druckexplosion","Deep Freeze":"Tiefkühlung","Delta Attack":"Delta-Attacke","Demonic Dark II":"Dämonen-Negra","Demonograph of Dangers Near":"Schmetternde Dämonenglyphe","Demonograph of Expulsion Afar":"Ächtende Dämonenglyphe",Demonography:"Dämonenglyphe","(?<!-)Destruct":"Selbstzerstörungsbefehl","Dirty Nails":"Dreckige Klauen","(?<! )Dive":"Tauchen","Double Cast":"Zweifacher Zauber","Draconiform Motion":"Geschick der Drachen","Dread Deluge":"Schreckensflut","Dread Dive":"Furchtabtaucher","Dualfist Flurry":"Knöchelgeflock",Earthquake:"Erdbeben","Elemental Impact":"Einschlag","End of History":"Kreszente Apokalypse","Epicenter Shock":"Epizentrischer Schock","Erase Gravity":"Mikro-Schwerkraft","Excruciating Equilibrium":"Schmerzhaftes Unentschieden","(?<![\\w|\\s])Explosion(?! )":"Explosion","Falling Rock":"Steinschlag","Far Cry to Detonate":"Fernexplosive Deklaration","Fearsome Facet":"Phantomkristalle","Fearsome Glint":"Schauriges Schimmern","Fire Spread":"Brandstiftung","Fire Trap":"Feuerfalle",Firestrike:"Schweres Steinschloss","Flame Thrower":"Flammensturm",Flatten:"Einstampfen","Flock of Souls":"Gegabelter Blitz","Forked Fury":"Fork-Zorn","Fourpenny Inflation":"Vier-Groschen-Fluch","Frigid Dive":"Froststurz","Frigid Twister":"Eistornado","Frozen Fallout":"Giftmännchenflug","Frozen Heart":"Herz aus Eis","Fusion Burst":"Fusionsknall","Geothermal Rupture":"Geothermale Explosion",Gigaflare:"Gigaflare","Gravity of Dangers Near":"Schmetternde Mikro-Schwerkraft","Gravity of Expulsion Afar":"Ächtende Mikro-Schwerkraft","Great Ball of Fire":"Feuerball","Heated Outburst":"Jähzorn",Heave:"Vogelklatsche","Heightened Rage":"Wilder Furor","Hoard Wealth":"Preissturzflut","(?<! )Holy(?! )":"Sanctus","Holy Blaze":"Heiliger Glanz","Holy IV":"Giga-Sanctus","Holy Lance":"Heiligenspeer","Hopping Mad":"Tobender Stoß","Horizontal Crosshatch":"Horizontale Doppelnägel",Hydrocleave:"Wasserpein","Icebound Buffoon":"Dickes Schneemännchen","Ill-gotten Goods":"Verwunschenes Pfand","Imitation Blizzard":"Falscher Schneesturm","Imitation Icicle":"Falscher Eiszapfen","Imitation Rain":"Falscher Regen","Imitation Star":"Falscher Stern","Karmic Drain":"Karmischer Entzug","Knuckle Crusher":"Knöchelknacker","Knuckle Down":"Knöcheltreffer","Lacunate Stream":"Glyphenfluss",Lamplight:"Schauerlichter","(?<! )Lance":"Lanze",Lancelight:"Glanz des Speeres",Landing:"落着","Lethal Nails":"Todesnägel","Lifeless Legacy":"Lebloses Erbe","Light Surge":"Lichtbombe","Lightning Charge":"Geladener Blitz","Lightning Crossing":"Fächerblitz","Line of Fire":"Schussbahn","Lots Cast":"Magieexplosion","Made Magic":"Magiefeuer","Mammoth Bolt":"Plasmaregen","Mana Expulsion":"Manaplosion","Manifold Marks":"Multimal","Marine Mayhem":"Meereschaos","Material World":"Verwünscherei","Mind Blast":"Geiststoß",Moatmaker:"Knöchelwelle",Molt:"Obsession","Mystic Heat":"Mystische Hitze","Noisome Nuisance":"Dickes Giftmännchen","Noxious Nova":"Giftige Explosion","Occult Chisel":"Magia-Glyphen","Onepenny Inflation":"Ein-Groschen-Fluch","Open Water":"Freiwasser","Pelagic Cleaver":"Pelagische Pein","Portentous Comet(?!eor)":"Dämonen-Cometeor","Portentous Cometeor":"Dämonen-Cometeor","Primal Roar":"Lautes Gebrüll","Primordial Chaos":"Giftgalliges Paradies","Prismatic Wing":"Kristallene Schwingen","Punishing Pounce":"Verbrannter Hopser","Radiant Wave":"Strahlende Welle","Raking Scratch":"Harkenkratzer","Ray of Dangers Near":"Schmetternder Dunkelstrahl","Ray of Expulsion Afar":"Ächtender Dunkelstrahl","Ray of Ignorance":"Dunkelstrahl",Recharge:"Aufladen","Recommended for You":"Wärmste Empfehlung","Restore Gravity":"Erdung","Return(?!\\w)":"Rückführung",Returns:"Rückführung",Rockslide:"Erdrutsch","Rotate Left":"Linksdrehung","Rotate Right":"Rechtsdrehung",Rotation:"Drehung","Ruby Blaze":"Rubinfäule","Ruinous Rune":"Ruinöse Runen","(?<! )Rumble":"Grollen","Rune Axe":"Runenaxt","(?<![\\w|\\s])Rush(?!\\w)":"Stürmen","Rushing Rumble":"Grollendes Stürmen","Sage's Staff":"Stab des Weisen","Sand Surge":"Erdbombe","Scathing Sweep":"Seitenhieb","(?<! )Scratch":"Schramme","Seal Asunder":"Siegelbruch","Self-destruct":"Selbstzerstörung","Shades' Crossing":"Schattenkreuz","Shades' Nest":"Nest der Schatten","Shifting Shape":"Bauchschnitt",Shockwave:"Schockwelle","Six-Handed Fistfight":"Handgemenge","Skulking Orders":"Strafbefehl","Slice 'n' Dice":"Aufschlitzer","Slice 'n' Strike":"Schweres Steinschlitzschloss",Small:"Klein","Snow Boulder":"Firngeschoss","Snowball Flight":"Amok-Schneemann","Spinning Siege":"Wirbelschuss","Spirit Sling":"Geistgeschoss",Squash:"Trampeltier",Steelstrike:"Stahlstreich","Stone Swell":"Steinflut",Summon:"Beschwörung","Sunderseal Roar":"Berstendes Gebrüll","Surprise Attack":"Überraschungsangriff","(?<!S)Tell":"Zeichen","The Grip of Poison":"Tückische Resonanz","Three-Body Problem":"Mond-Manöver","Three-Body Probl─":"Mond-Manöver?","Threefold Marks":"Tripelmal","Tidal Breath":"Hauch der Gezeiten","To the Winds":"Explosive Verstreuung","Twopenny Inflation":"Zwei-Groschen-Fluch","Unseal(?!ed)":"Entsiegelung","Unsealed Aura":"Entsiegelte Aura","Vengeful Bio III":"Rache-Bioga","Vengeful Blizzard III":"Rache-Eisga","Vengeful Fire III":"Rache-Feuga","Vertical Crosshatch":"Vertikale Doppelnägel","Void Death IV":"Nichts-Todka","Void Thunder III":"Nichts-Blitzga",Wallop:"Eindreschen",Waterspout:"Wasserhose","What're You Buying?":"Kauf was!","White-hot Rage":"Jähzorniger Schub","Wicked Water":"Verfluchtes Wasser","Wind Surge":"Windbombe","Withering Eternity":"Welkendes Zeitalter"}},{locale:"fr",replaceSync:{"Advanced Aevis":"eibis évolué","Assassin's Dagger":"dague d'assassin","Axe Empowerment Conduit":"décupleur magique de hache","Ball of Fire":"orbe de feu","Black Chocobo":"chocobo noir","Black Star":"Étoile noire",Chatterbird:"papoteur",Clawmarks:"griffure","Cloister Demon":"démon du Cloître","Command Urn":"urne de commande","Crescent Berserker":"berserker de Lunule","Crystal Dragon":"dragon cristallin","Dead Stars":"trio de la Fosse","Death Claw":"Griffe de mort",Dehumidifier:"déshumidificateur","Demon Tablet":"muraille démonique","Draconic Double":"double de dragon cristallin",Execrator:"bourrelle","Frozen Phobos":"Phobos gelé","Frozen Triton":"Tritonien gelé","Gaseous Nereid":"Néregat enflammé","Gaseous Phobos":"Phobos enflammé","Giant Bird":"oiseau géant","Gilded Headstone":"pierre tombale dorée","Guardian Berserker":"berserker gardien","Guardian Knight":"chevalier gardien","Guardian Weapon":"arme gardienne","Guardian Wraith":"spectre gardien",Hinkypunk:"follet folâtre","Holy Sphere":"orbe de lumière","Ice Golem":"golem de glace",Icewind:"vent glacé","Jesting Jackanapes":"galkimasera","Lance Empowerment Conduit":"décupleur magique de lance",Lifereaper:"collecteur de vies","Lion Rampant":"lion rampant","Liquified Triton":"Tritonien fondu","Luminous Lance":"lance de lumière",Magitaur:"magitaure","Marble Dragon":"dragon marmoréen","Master Lockward":"maître des serrures",Megaloknight:"mégalochevalier","Mysterious Mindflayer":"ensorceleur","Mythic Idol":"idole mythique","Mythic Mirror":"double d'idole mythique",Nammu:"Nammu","Neo Garula":"néo-garula","(?<! )Nereid":"Néregat","Nymian Petalodus":"petalodus de Nym",Observer:"insulobservateur","Occult Knight":"chevalier de Lunule","Ochre Stone":"rocher instable massif","Petalodus Progeny":"rejeton de petalodus","Phantom Claw":"mirage de Griffe de mort","(?<! )Phobos":"Phobos","Repaired Lion":"lion réparé",Ropross:"Ropross","Sage's Staff":"bâton de sage",Sisyphus:"Sisyphos",Tentacle:"tentacule","Tower Abyss":"arabesque de la Tour","Tower Bhoot":"bhut de la Tour","Tower Idol":"idole de la Tour","Tower Manticore":"manticore de la Tour","Tower Progenitor":"papa bombo de la Tour","Tower Progenitrix":"maman bombo de la Tour","Trade Tortoise":"tortue à pièces",Trap:"piège","(?<! )Triton(?!\\w)":"Tritonien","Universal Empowerment Conduit":"unité de contrôle général","Vassal Vessel":"poupée vassale"},replaceText:{"--reseal\\?--":"--Rescellement ?--","--adds-targetable--":"--Adds ciblables--","--forced move--":"--déplacement forcé--","--wind spheres x(\\d)--":"--sphères de vent x$1--","--sand spheres x(\\d)--":"--sphères de sable x$1--","--holy spheres x(\\d)--":"--sphères sacrées x$1--","--Bomb Mirror--":"--Miroir Bombe--","--Demon Mirror--":"--Miroir Démon--","--Swords Mirror--":"--Miroir Épées--","--Mythic Mirror x2--":"--Double d'idole mythique x2--","Arcane Orb Spiral (\\d)":"Orbe arcanique spirale $1","--tentacles x6--":"--tentacules x6--","Tidal Guillotine":"Marée-guillotine",resurface:"émergence","across land":"à travers la terre",submerge:"immersion","--Tell (\\d)--":"--Indice $1--","--knockback\\?--":"--poussée ?--","--Nereid untargetable--":"--Néregat non ciblable--","--Nereid targetable--":"--Néregat ciblable--","--Triton untargetable--":"--Triton non ciblable--","--Triton targetable--":"--Triton ciblable--","--Phobos untargetable--":"--Phobos non ciblable--","--Phobos targetable--":"--Phobos ciblable--","--Snowballs targetable--":"--Boules de neige ciblables--","--Snowballs untargetable--":"--Boules de neige non ciblables--","--Fireballs targetable--":"--Boules de feu ciblables--","--Bosses untargetable--":"--Boss non ciblables--","--Dead Stars targetable--":"--Trio de la Fosse ciblable--","Collateral Jets (\\d)":"Vagues collatérales $1","Collateral Balls (\\d) x(\\d)":"Boules collatérales $1 x$2","--Burns \\(Section (\\d)\\)--":"--Brûlures (Section $1)--","--Burns \\(Final\\)--":"--Brûlures (Final)--","--adds--":"--Adds--","--Icicle Puddles--":"--Flaques de glaçons--","--twisters end--":"--fin des tornades--","--ice golems--":"--golems de glace--","--towers x(\\d)--":"--tours x$1--","--ice sprites--":"--esprits de glace--","--Big Rune Marker--":"--Marqueur de grande rune--","--Small Rune Markers x(\\d)--":"--Marqueurs de petite rune x$1--","Lance (\\d+)":"Lance $1","Aetherial Exchange":"Changement éthéréen","Aetherial Ray":"Rayon éthéré","Aetheric Burst":"Explosion éthérée","Agitated Groan":"Rugissement rageur","Ancient Aero III":"Méga Vent ancien","Ancient Holy":"Miracle ancien","Ancient Stone III":"Méga Terre ancienne","Arcane Blast":"Explosion arcanique","Arcane Design":"Dessein arcanique","Arcane Light":"Éclat arcanique","Arcane Reaction":"Rayon de riposte","Arcane Recoil":"Canon de riposte","Arcane Spear":"Magi Lance",Assail:"Ordre de couverture","Assassin's Dagger":"dague d'assassin","Augmentation of Beacons":"Invocation spectrale","Augmentation of Roundels":"Invocation lumineuse","Augmentation of Stones":"Invocation rocheuse","Aura Burst":"Déflagration d'aura",Avalaunch:"Boule de neige bondissante",Axeglow:"Hache chatoyante","Ball of Ice":"Boule de glace","Barefisted Death":"Poing de la mort","Bedrock Uplift":"Surrection","Big Burst":"Grosse explosion","Birdserk Rush":"Ruée soulevante","Blast Knuckles":"Poing explosif","Blazing Belligerent":"Boubou-boule de feu","Blazing Flare":"Brasier ardent","Blizzard Trap":"Piège de glace",Blowout:"Expulsion","Boil Over":"Poussée de colère","Bombshell Drop":"Bombordement","Bright Pulse":"Éclat","Cage of Fire":"Canon encageant","Carving Rune":"Rune découpante","Channeled Rage":"Accès de fureur","Chilling Collision":"Impact glacé","Choco Aero II":"Choco-Extra Vent","Choco Beak":"Choco-bec","Choco Blades":"Choco-lame","Choco Cyclone":"Choco-cyclone","Choco Doublades":"Double choco-lame","Choco Maelfeather":"Penne","Choco Slaughter":"Choco-massacre","Choco Windstorm":"Choco-tempête","Clawing Shadow":"Serres brumeuses",Clawmarks:"griffure","Close Call to Detonate":"Annonce d'explosion proche","Collateral Damage":"Dégâts collatéraux","Cometeor of Dangers Near":"Cométéore démoniaque écrasant","Cometeor of Expulsion Afar":"Cométéore démoniaque balayant","Cost of Living":"Rafale de pièces anciennes","Critical Axeblow":"Fendoir critique","Critical Lanceblow":"Pique critique","Crystal Call":"Cristallisation","Crystal Mirror":"Transfert cristallin","Crystallized Energy":"Onde cristalline","(?<! )Dark II":"Extra Ténèbres","Death Ray":"Rayon de la mort","Decisive Battle":"Combat décisif",Decompress:"Explosion écrasante","Deep Freeze":"Congélation","Delta Attack":"Attaque Delta","Demonic Dark II":"Extra Ténèbres démoniaques","Demonograph of Dangers Near":"Glyphe démoniaque écrasant","Demonograph of Expulsion Afar":"Glyphe démoniaque balayant",Demonography:"Glyphe démoniaque","(?<!(-|Descellement ))Destruct":"Ordre de sacrifice","Dirty Nails":"Serres putrides","(?<! )Dive":"Plongeon océanique","Double Cast":"Double incantation","Draconiform Motion":"Motion draconique","Dread Deluge":"Déluge effroyable","Dread Dive":"Plongeon d'effroi","Dualfist Flurry":"Avalanche de poings",Earthquake:"Tremblement de terre","Elemental Impact":"Impact de canon","End of History":"Magi Apocalypse","Epicenter Shock":"Épicentre électrique","Erase Gravity":"Microgravité","Excruciating Equilibrium":"Douleur partagée","(?<![\\w|\\s])Explosion(?! )":"Explosion","Falling Rock":"Chute de pierre","Far Cry to Detonate":"Annonce d'explosion distante","Fearsome Facet":"Cristaux spectraux","Fearsome Glint":"Éclair effrayant","Fire Spread":"Nappe de feu","Fire Trap":"Piège de feu",Firestrike:"Artillerie lourde","Flame Thrower":"Crache-flammes",Flatten:"Aplatissement","Flock of Souls":"Envolée d'âmes","Forked Fury":"Furie fourchue","Fourpenny Inflation":"Rafale maudite à quatre sous","Frigid Dive":"Piqué glacé","Frigid Twister":"Tornades de glace","Frozen Fallout":"Lancer de boule de poison","Frozen Heart":"Cœur glacé","Fusion Burst":"Fusion explosive","Geothermal Rupture":"Explosion géothermique",Gigaflare:"GigaBrasier","Gravity of Dangers Near":"Microgravité écrasante","Gravity of Expulsion Afar":"Microgravité balayante","Great Ball of Fire":"Orbes de feu","Heated Outburst":"Courroux ardent",Heave:"Soulèvement","Heightened Rage":"Déchaînement de rage","Hoard Wealth":"Vague de prix cassés","(?<! )Holy(?! )":"Miracle","Holy Blaze":"Embrasement sacré","Holy IV":"Giga Miracle","Holy Lance":"Lance sacrée","Hopping Mad":"Impulsion frénétique","Horizontal Crosshatch":"Intersection horizontale",Hydrocleave:"Fendoir fluide","Icebound Buffoon":"Boubou-boule de neige","Ill-gotten Goods":"Prêt punitif","Imitation Blizzard":"Réplique de blizzard","Imitation Icicle":"Réplique de stalactite","Imitation Rain":"Réplique de pluie","Imitation Star":"Réplique d'étoile","Karmic Drain":"Érosion d'existence","Knuckle Crusher":"Poing écrasant","Knuckle Down":"Impact du poing","Lacunate Stream":"Flux glyphique",Lamplight:"Lueur fantôme",Lancelight:"Lance lumineuse",Landing:"落着","Lethal Nails":"Griffes mortelles","Lifeless Legacy":"Morne héritage","Light Surge":"Explosion sacrée","Lightning Charge":"Surcharge survoltée","Lightning Crossing":"Vague voltaïque","Line of Fire":"Canon linéaire","Lots Cast":"Bombe ensorcelée","Made Magic":"Déferlante magique","Mammoth Bolt":"Chute de plasma","Mana Expulsion":"Explosion de mana","Manifold Marks":"Marques multiples","Marine Mayhem":"Mutilation marine","Material World":"Marchandises maudites","Mind Blast":"Explosion mentale",Moatmaker:"Vague de poings",Molt:"Possession","Mystic Heat":"Rayon mystique","Noisome Nuisance":"Boubou-boule de poison","Noxious Nova":"Explosion toxique","Occult Chisel":"Glyphe Magia","Onepenny Inflation":"Rafale maudite à un sou","Open Water":"Eaux libres","Pelagic Cleaver":"Fendoir pélagique","Portentous Comet(?!eor)":"Comète démoniaque","Portentous Cometeor":"Cométéore démoniaque","Primal Roar":"Rugissement furieux","Primordial Chaos":"Paradis empoisonné","Prismatic Wing":"Aile cristalline","Punishing Pounce":"Bond belliqueux","Radiant Wave":"Onde radiante","Raking Scratch":"Griffes ratisseuses","Ray of Dangers Near":"Rayon ténébreux écrasant","Ray of Expulsion Afar":"Rayon ténébreux balayant","Ray of Ignorance":"Rayon ténébreux",Recharge:"Recharge","Recommended for You":"Produit désigné","Restore Gravity":"Réinitialisation de gravité",Return:"Rapatriement",Rockslide:"Éboulement","Rotate Left":"Pivot à gauche","Rotate Right":"Pivot à droite",Rotation:"Pivot","Ruby Blaze":"Malédiction incandescente","Ruinous Rune":"Rune ruineuse","(?<! )Rumble":"Ébranlement","Rune Axe":"Hache runique","(?<![\\w|\\s])Rush(?!\\w)":"Ruée","Rushing Rumble":"Ruée ébranlante","Sage's Staff":"bâton de sage","Sand Surge":"Explosion tellurique","Scathing Sweep":"Fauche latérale","(?<! )Scratch":"Griffade","Seal Asunder":"Descellement destructeur","Self-destruct":"Auto-destruction","Shades' Crossing":"Croix ombrale","Shades' Nest":"Cercle ombral","Shifting Shape":"Incision ventrale",Shockwave:"Onde de choc","Six-Handed Fistfight":"Empoignade effrénée","Skulking Orders":"Ordre d'élimination","Slice 'n' Dice":"Éventrement","Slice 'n' Strike":"Éventrement et artillerie lourde","Snow Boulder":"Bloc de neige","Snowball Flight":"Branle-bas de boule de neige","Spinning Siege":"Canon tournoyant","Spirit Sling":"Canon à mana",Squash:"Piétinement implacable",Steelstrike:"Frappe d'épée","Stone Swell":"Houle rocheuse",Summon:"Invocation","Sunderseal Roar":"Rugissement libérateur","Surprise Attack":"Attaque surprise","The Grip of Poison":"Résonnance de la malfaisance","Three-Body Problem":"Satellites combinés","Three-Body Probl─":"Satellites combinés ?","Threefold Marks":"Triple marque","Tidal Breath":"Souffle supratidal","To the Winds":"Éparpillement venteux","Twopenny Inflation":"Rafale maudite à deux sous","Unseal(?!ed)":"Descellage","Unsealed Aura":"Libération d'aura","Vengeful Bio III":"Méga Bactérie vengeresse","Vengeful Blizzard III":"Méga Glace vengeresse","Vengeful Fire III":"Méga Feu vengeur","Vertical Crosshatch":"Intersection verticale","Void Death IV":"Giga Mort du néant","Void Thunder III":"Méga Foudre du néant",Wallop:"Rossée",Waterspout:"Inondation","What're You Buying?":"Obligation d'achat","White-hot Rage":"Rage incandescente","Wicked Water":"Eau abjecte","Wind Surge":"Explosion aérienne","Withering Eternity":"Ère d'extinction"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Advanced Aevis":"アドバンスドエイビス","Assassin's Dagger":"アサシンダガー","Axe Empowerment Conduit":"魔道増幅器【アクス】","Ball of Fire":"火球","Black Chocobo":"黒チョコボ","Black Star":"ブラックスター",Chatterbird:"チャッター",Clawmarks:"ネイルマーク","Cloister Demon":"クロイスターデーモン","Command Urn":"コマンドポット","Crescent Berserker":"クレセント・バーサーカー","Crystal Dragon":"水晶竜","Dead Stars":"星頭の三人組","Death Claw":"デスクロー",Dehumidifier:"ディヒューミディファイア","Demon Tablet":"デモンズ・タブレット","Draconic Double":"水晶竜の幻影",Execrator:"イグゼクレーター","Frozen Phobos":"凍ったフォーボス","Frozen Triton":"凍ったトライトン","Gaseous Nereid":"燃えたネレゲイド","Gaseous Phobos":"燃えたフォーボス","Giant Bird":"巨大鳥","Gilded Headstone":"ゴールデンブロックス","Guardian Berserker":"ガード・バーサーカー","Guardian Knight":"ガード・ナイト","Guardian Weapon":"ガード・ウェポン","Guardian Wraith":"ガード・レイス",Hinkypunk:"ヒンキーパンク","Holy Sphere":"光球","Ice Golem":"アイスゴーレム",Icewind:"氷風","Jesting Jackanapes":"ガルキマセラ","Lance Empowerment Conduit":"魔道増幅器【ランス】",Lifereaper:"ライフギャザラー","Lion Rampant":"ランパントライオン","Liquified Triton":"溶けたトライトン","Luminous Lance":"光の槍",Magitaur:"マギタウロス","Marble Dragon":"マーブルドラゴン","Master Lockward":"アルファ・ロックワード",Megaloknight:"メガロナイト","Mysterious Mindflayer":"マインドフレイア","Mythic Idol":"ミシカルアイドル","Mythic Mirror":"ミシカルアイドルの幻影",Nammu:"ナンム","Neo Garula":"ネオガルラ","(?<! )Nereid":"ネレゲイド","Nymian Petalodus":"ニーム・ペタロドゥス",Observer:"アイルオブザーバー","Occult Knight":"クレセントナイト","Ochre Stone":"大岩石","Petalodus Progeny":"ペタロドゥス・プロジェニー","Phantom Claw":"ミラージュ・デスクロー","(?<! )Phobos":"フォーボス","Repaired Lion":"リペアドライオン",Ropross:"ロプロス","Sage's Staff":"賢者の杖",Sisyphus:"シジフォス",Tentacle:"触手","Tower Abyss":"タワー・アビス","Tower Bhoot":"タワー・ブフート","Tower Idol":"タワー・アイドル","Tower Manticore":"タワー・マンティコア","Tower Progenitor":"タワー・ファザーボム","Tower Progenitrix":"タワー・マザーボム","Trade Tortoise":"コイントートス",Trap:"トラップ","(?<! )Triton(?!\\w)":"トライトン","Universal Empowerment Conduit":"増幅統括器","Vassal Vessel":"ヴァッサルドール"},replaceText:{"Aetherial Exchange":"エーテルチェンジ","Aetherial Ray":"エーテルレイ","Aetheric Burst":"エーテルバースト","Agitated Groan":"怒りの咆哮","Ancient Aero III":"エンシェントエアロガ","Ancient Holy":"エンシェントホーリー","Ancient Stone III":"エンシェントストンガ","Arcane Blast":"マジックブラスト","Arcane Design":"魔連弾","Arcane Light":"魔閃光","Arcane Reaction":"反応魔光","Arcane Recoil":"反応砲撃","Arcane Spear":"マギスピア",Assail:"攻撃指示","Assassin's Dagger":"アサシンダガー","Augmentation of Beacons":"魔砲召喚","Augmentation of Roundels":"光球召喚","Augmentation of Stones":"岩石召喚","Aura Burst":"オーラバースト",Avalaunch:"跳ね飛び豪雪球",Axeglow:"アクスオーラ","Ball of Ice":"氷結","Barefisted Death":"ナックル・オブ・デス","Bedrock Uplift":"地盤隆起","Big Burst":"大爆発","Birdserk Rush":"突進しゃくり上げ","Blast Knuckles":"ブラストナックル","Blazing Belligerent":"やりすぎ火だるま","Blazing Flare":"ブレイジングフレア","Blizzard Trap":"ブリザドトラップ",Blowout:"ブロウアウト","Boil Over":"怒発","Bombshell Drop":"ボムボム","Bright Pulse":"閃光","Cage of Fire":"ケージキャノン","Carving Rune":"カーヴィングルーン","Channeled Rage":"激怒","Chilling Collision":"アイスインパクト","Choco Aero II":"チョコエアロラ","Choco Beak":"チョコビーク","Choco Blades":"チョコブレード","Choco Cyclone":"チョコサイクロン","Choco Doublades":"ダブルチョコブレード","Choco Maelfeather":"テイルフェザー","Choco Slaughter":"チョコスローター","Choco Windstorm":"チョコストーム","Clawing Shadow":"ヘイズクロー",Clawmarks:"ネイルマーク","Close Call to Detonate":"爆発宣言：近","Collateral Damage":"とばっちり","Cometeor of Dangers Near":"圧潰式デモンズコメテオ","Cometeor of Expulsion Afar":"排斥式デモンズコメテオ","Cost of Living":"古銭爆風","Critical Axeblow":"クリティカルアクス","Critical Lanceblow":"クリティカルランス","Crystal Call":"晶石生成","Crystal Mirror":"晶石転移","Crystallized Energy":"水晶波動","(?<! )Dark II":"ダーラ","Death Ray":"デスレイ","Decisive Battle":"決戦",Decompress:"圧縮爆発","Deep Freeze":"氷結","Delta Attack":"デルタアタック","Demonic Dark II":"デモンズダーラ","Demonograph of Dangers Near":"圧潰式デモンズグリフ","Demonograph of Expulsion Afar":"排斥式デモンズグリフ",Demonography:"デモンズグリフ","(?<!-)Destruct":"自爆指示","Dirty Nails":"ダーティクロー","(?<! )Dive":"飛び込み","Double Cast":"ダブルキャスト","Draconiform Motion":"ドラゴニックムーブ","Dread Deluge":"ドレッドデリージュ","Dread Dive":"ドレッドダイヴ","Dualfist Flurry":"ナックルアバランチ",Earthquake:"地震","Elemental Impact":"着弾","End of History":"マギ・アポカリプス","Epicenter Shock":"円状放雷","Erase Gravity":"マイクログラビティ","Excruciating Equilibrium":"痛み分け","Explosion(?! )":"爆発","Falling Rock":"落石","Far Cry to Detonate":"爆発宣言：遠","Fearsome Facet":"幻影晶石","Fearsome Glint":"フィアーサムグリント","Fire Spread":"放火","Fire Trap":"ファイアトラップ",Firestrike:"重火砲","Flame Thrower":"火炎放射",Flatten:"押しつぶす","Flock of Souls":"分霊","Forked Fury":"フォークフューリー","Fourpenny Inflation":"四銭の呪爆風","Frigid Dive":"フロストダイブ","Frigid Twister":"アイストルネード","Frozen Fallout":"毒だるま飛ばし","Frozen Heart":"フローズンハート","Fusion Burst":"融合爆発","Geothermal Rupture":"地熱爆破",Gigaflare:"ギガフレア","Gravity of Dangers Near":"圧潰式マイクログラビティ","Gravity of Expulsion Afar":"排斥式マイクログラビティ","Great Ball of Fire":"火球","Heated Outburst":"気炎",Heave:"しゃくり上げ","Heightened Rage":"大激怒","Hoard Wealth":"価値暴落の波動","(?<! )Holy(?! )":"ホーリー","Holy Blaze":"ホーリーブレイズ","Holy IV":"ホーリジャ","Holy Lance":"ホーリーランス","Hopping Mad":"震撃怒涛","Horizontal Crosshatch":"ホリゾンタル・ダブルネイル",Hydrocleave:"ウォータークリーヴ","Icebound Buffoon":"やりすぎ雪だるま","Ill-gotten Goods":"呪物貸与","Imitation Blizzard":"イミテイトブリザード","Imitation Icicle":"イミテイトアイシクル","Imitation Rain":"イミテイトレイン","Imitation Star":"イミテイトスター","Karmic Drain":"ライフエロージョン","Knuckle Crusher":"クラッシュナックル","Knuckle Down":"ナックルインパクト","Lacunate Stream":"グリフストリーム",Lamplight:"スプークライツ",Lancelight:"ランスオーラ",Landing:"落着","Lethal Nails":"デスネイル","Lifeless Legacy":"ライフレス・レガシー","Light Surge":"光爆","Lightning Charge":"過雷流","Lightning Crossing":"扇状放雷","Line of Fire":"ラインキャノン","Lots Cast":"魔爆発","Made Magic":"魔力放出","Mammoth Bolt":"大落雷","Mana Expulsion":"マナプロ―ジョン","Manifold Marks":"マルチプルマーク","Marine Mayhem":"マリーンメイヘム","Material World":"呪物発動","Mind Blast":"マインドブラスト",Moatmaker:"ナックルウェーブ",Molt:"憑依","Mystic Heat":"魔熱線","Noisome Nuisance":"やりすぎ毒だるま","Noxious Nova":"毒素爆散","Occult Chisel":"グリフマギア","Onepenny Inflation":"一銭の呪爆風","Open Water":"オープン・ウォーター","Pelagic Cleaver":"ペラジッククリーヴ","Portentous Comet(?!eor)":"デモンズコメット","Portentous Cometeor":"デモンズコメテオ","Primal Roar":"大咆哮","Primordial Chaos":"毒々パラダイス","Prismatic Wing":"水晶の翼","Punishing Pounce":"ペンペンリープ","Radiant Wave":"ブライトノイズ","Raking Scratch":"ネイルストリーク","Ray of Dangers Near":"圧潰式ダークレイ","Ray of Expulsion Afar":"排斥式ダークレイ","Ray of Ignorance":"ダークレイ",Recharge:"魔力供給","Recommended for You":"商品指定","Restore Gravity":"グラビティリセット",Return:"デジョン",Rockslide:"ロックスライド","Rotate Left":"レフトターン","Rotate Right":"ライトターン",Rotation:"ターン","Ruby Blaze":"赤熱の呪い","Ruinous Rune":"ルイナスルーン","(?<! )Rumble":"地揺らし","Rune Axe":"ルーンアクス","(?<![\\w|\\s])Rush(?!\\w)":"突進","Rushing Rumble":"突進地揺らし","Sage's Staff":"賢者の杖","Sand Surge":"土爆","Scathing Sweep":"横薙ぎ","(?<! )Scratch":"スクラッチ","Seal Asunder":"封印破壊","Self-destruct":"自爆","Shades' Crossing":"クロスシェイド","Shades' Nest":"シェイドフープ","Shifting Shape":"開腹",Shockwave:"衝撃波","Six-Handed Fistfight":"取っ組み合い","Skulking Orders":"パニッシングオーダー","Slice 'n' Dice":"切り裂き","Slice 'n' Strike":"切り裂いて重火砲","Snow Boulder":"豪雪球","Snowball Flight":"爆走雪だるま","Spinning Siege":"スピニングキャノン","Spirit Sling":"マナキャノン",Squash:"踏み潰し",Steelstrike:"ソードストライク","Stone Swell":"ロックスウェル",Summon:"召喚","Sunderseal Roar":"壊封の咆哮","Surprise Attack":"ハイドアタック","The Grip of Poison":"邪気の共振","Three-Body Problem":"サテライトコンビネーション","Three-Body Probl─":"サテライトコンビネーション？","Threefold Marks":"トリプルマーク","Tidal Breath":"タイダルブレス","To the Winds":"爆発四散","Twopenny Inflation":"二銭の呪爆風","Unseal(?!ed)":"封印解放","Unsealed Aura":"アンシール・オーラ","Vengeful Bio III":"リベンジバイオガ","Vengeful Blizzard III":"リベンジブリザガ","Vengeful Fire III":"リベンジファイガ","Vertical Crosshatch":"バーチカル・ダブルネイル","Void Death IV":"ヴォイド・デスジャ","Void Thunder III":"ヴォイド・サンダガ",Wallop:"叩きつけ",Waterspout:"オーバーフラッド","What're You Buying?":"購買命令","White-hot Rage":"気炎怒涛","Wicked Water":"カースドウォーター","Wind Surge":"風爆","Withering Eternity":"ウィザリング・エイジ"}},{locale:"cn",replaceSync:{"Advanced Aevis":"高等魔鸟","Assassin's Dagger":"暗杀短剑","Ball of Fire":"火球","Black Chocobo":"黑陆行鸟","Black Star":"黑色天星",Chatterbird:"叽喳鸟",Clawmarks:"抓痕","Cloister Demon":"回廊恶魔","Command Urn":"指令罐","Crescent Berserker":"新月狂战士","Crystal Dragon":"水晶龙","Dead Stars":"星头三兄弟","Death Claw":"死亡爪",Dehumidifier:"除湿之火","Demon Tablet":"恶魔板","Draconic Double":"水晶龙的幻影",Execrator:"执行者","Frozen Phobos":"冰冻的福博斯","Gaseous Nereid":"燃烧的涅瑞伊得","Gaseous Phobos":"燃烧的福博斯","Giant Bird":"巨大鸟","Gilded Headstone":"金色石碑","Guardian Berserker":"狂战士守卫","Guardian Knight":"骑士守卫","Guardian Weapon":"兵装守卫","Guardian Wraith":"幽灵守卫",Hinkypunk:"鬼火苗","Holy Sphere":"光球","Ice Golem":"寒冰巨像",Icewind:"冰风","Jesting Jackanapes":"小妖魔",Lifereaper:"生命收割者","Lion Rampant":"跃立狮","Liquified Triton":"融化的特里同","Luminous Lance":"光枪",Magitaur:"魔陶洛斯",Nammu:"纳木","Marble Dragon":"大理石龙","Master Lockward":"首领看锁人",Megaloknight:"巨型骑士","Mysterious Mindflayer":"夺心魔","Mythic Idol":"神秘土偶","Mythic Mirror":"神秘土偶的幻影","Neo Garula":"进化加鲁拉",Nereid:"涅瑞伊得","Nymian Petalodus":"尼姆瓣齿鲨",Observer:"岛屿监视者","Occult Knight":"新月骑士","Ochre Stone":"巨岩","Petalodus Progeny":"子代瓣齿鲨","Phantom Claw":"死亡爪的幻影","(?<! )Phobos":"福博斯","Repaired Lion":"复原狮像",Ropross:"罗普罗斯","Sage's Staff":"贤者之杖",Sisyphus:"西西弗斯",Tentacle:"触手","Tower Abyss":"两歧塔深渊","Tower Bhoot":"两歧塔浮灵","Tower Idol":"两歧塔石偶","Tower Manticore":"两歧塔曼提克","Tower Progenitor":"两歧塔爆弹之父","Tower Progenitrix":"两歧塔爆弹之母","Trade Tortoise":"金钱龟",Trap:"陷阱","(?<! )Triton":"特里同","Vassal Vessel":"下属人偶"},replaceText:{"--adds--":"--小怪--","--adds-targetable--":"--小怪可选中--","--Big Rune Marker":"--大圈点名","--Bomb Mirror--":"--爆弹怪幻影--","--Bosses untargetable--":"--BOSS 不可选中--","--Burns":"--雷区","--Dead Stars targetable--":"--星头三兄弟可选中--","--Demon Mirror--":"--64页幻影--","--dive spot--":"--俯冲--","--Fireballs targetable--":"--火球可选中--","--forced move--":"--强制移动--","--golems ":"--巨像","--holy spheres":"--光球","--ice golems--":"--寒冰巨像--","--ice sprites--":"--冰元精--","--Icicle Puddles--":"--水圈--","--knockback":"--击退","--Mythic Mirror":"--神秘幻影","--Nereid targetable--":"--涅瑞伊得可选中--","--Nereid untargetable--":"--涅瑞伊得不可选中--","--Phobos targetable--":"--福博斯可选中--","--Phobos untargetable--":"--福博斯得不可选中--","--reseal":"--重封印","--sand spheres":"--土球","--Small Rune Markers":"--小圈点名","--Snowballs targetable--":"--雪球可选中--","--Snowballs untargetable--":"--雪球不可选中--","--Swords Mirror--":"--飞剑幻影--","--tentacles":"--触手","--towers":"--塔","--Triton targetable--":"--特里同可选中--","--Triton untargetable--":"--特里同不可选中--","--twisters end--":"--龙卷结束--","--twisters start--":"--龙卷开始--","--wind spheres":"--风球","\\(across land\\)":"(横穿场地)","\\(Big\\)":"(大)","\\(Blowout\\)":"(轰飞)","\\(Blue\\)":"(蓝)","\\(Cards":"(正点","\\(cast\\)":"(读条)","\\(castbar\\)":"(读条)","\\(circle(s)?":"(圆圈","\\(Clear\\)":"(清场)","cross(es)?\\)":"十字)","cross(es)?\\?\\)":"十字?)","\\(Crystal\\)":"(有光元精)","\\(Final\\)":"(最终)","\\(Green\\)":"(绿)","\\(H Pattern\\)":"(H 型)","\\(in\\)":"(内)","Intercards\\)":"斜点)","Intercards\\?\\)":"斜点?)","\\(jump\\)":"(跳)","\\(knockback\\)":"(击退)","\\(Lightning\\)":"(雷)","\\(marker\\)":"(点名)","\\(Move\\)":"(动)","\\(No Crystal\\)":"(无光元精)","\\(out\\)":"(外)","\\(Red\\)":"(红)","\\(resurface\\)":"(上浮)","\\(Section":"(区域","\\(Shades' Crossing\\)":"(暗影交错)","\\(Shades' Nest\\)":"(暗影环)","\\(side":"(侧","\\(Small\\)":"(小)","\\(spreads\\)":"(分散)","\\(Stop\\)":"(停)","\\(submerge\\)":"(下潜)","\\(tankbusters\\)":"(死刑)","\\(towers":"(塔","\\(Wind\\)":"(风)","Aetherial Exchange":"以太交换","Aetherial Ray":"以太射线","Aetheric Burst":"以太爆发","Agitated Groan":"盛怒咆哮","Ancient Aero III":"古代暴风","Arcane Blast":"魔力冲击","Ancient Holy":"古代神圣","Ancient Stone III":"古代垒石","Arcane Design":"魔连弹","Arcane Light":"魔闪光","Arcane Orb Spiral":"魔光弹","Arcane Spear":"魔枪",Assail:"攻击指示","Assassin's Dagger":"暗杀短剑","Augmentation of Beacons":"召唤魔炮","Augmentation of Roundels":"召唤光球","Augmentation of Stones":"召唤岩石","Aura Burst":"灵气爆",Avalaunch:"冲天大雪球",Axeglow:"斧灵气","Ball of Ice":"冻结","Barefisted Death":"一拳毙命","Bedrock Uplift":"地面隆起","Big Burst":"大爆炸","Big Ruinous Rune":"破灭符文 (大)","Birdserk Rush":"突进掀地","Blast Knuckles":"冲击拳","Blazing Belligerent":"过热火球","Blazing Flare":"炽热核爆","Blizzard Trap":"冰结陷阱",Blowout:"轰飞","Boil Over":"发怒","Bombshell Drop":"爆爆爆弹","Bright Pulse":"闪光","Cage of Fire":"牢笼炮","Carving Rune":"符文镌刻","Channeled Rage":"燥怒","Chilling Collision":"凝冰冲击","Choco Aero II":"陆行鸟烈风","Choco Beak":"陆行鸟攻击","Choco Blades":"陆行鸟风刃","Choco Cyclone":"陆行鸟旋风","Choco Doublades":"双重陆行鸟风刃","Choco Maelfeather":"尾羽","Choco Slaughter":"陆行鸟杀戮","Choco Windstorm":"陆行鸟风暴","Clawing Shadow":"雾霾爪",Clawmarks:"抓痕","Close Call to Detonate":"爆炸声明：近","Collateral Balls":"飞来X弹","Collateral Damage":"飞来横祸","Collateral Jets":"飞来X波","Cometeor of Dangers Near":"压溃式恶魔微型陨石","Cometeor of Expulsion Afar":"排斥式恶魔微型陨石","Cost of Living":"古币爆风","Critical Axeblow":"致命斧","Critical Lanceblow":"致命枪","Crystal Call":"生成晶石","Crystal Mirror":"转移晶石","Crystallized Chaos":"水晶乱流","Crystallized Energy":"水晶波动","(?<! )Dark II":"昏暗","Death Ray":"死亡射线","Decisive Battle":"决战",Decompress:"压缩爆炸","Deep Freeze":"冻结","Delta Attack":"三角攻击","Demonic Dark II":"恶魔昏暗","Demonograph of Dangers Near":"压溃式恶魔录","Demonograph of Expulsion Afar":"排斥式恶魔录",Demonography:"恶魔录","(?<!-)Destruct":"自爆指令","Dirty Nails":"腐坏爪","(?<! )Dive(?! )":"跳入","Double Cast":"双重咏唱","Dread Deluge":"恐慌泛滥","Dread Dive":"落喙俯冲","Draconiform Motion":"龙态行动","Dualfist Flurry":"重拳崩",Earthquake:"地震","Elemental Impact":"轰击","End of History":"魔启示","Epicenter Shock":"圆状放雷","Erase Gravity":"微重力","Excruciating Equilibrium":"要死一起死",Exodus:"众生离绝",Explosion:"爆炸","Falling Rock":"落石","Far Cry to Detonate":"爆炸声明：远","Fearsome Facet":"幻影晶石","Fearsome Glint":"裂魄惊芒爪","Flame Thrower":"火炎放射",Flatten:"跺脚","Flock of Souls":"附魂","Fire Spread":"喷火","Fire Trap":"火炎陷阱",Firestrike:"重火炮","Forked Fury":"两歧之怒","Fourpenny Inflation":"四币咒爆风","Frigid Dive":"寒霜俯冲","Frigid Twister":"寒冰龙卷","Frozen Fallout":"毒液块飞跃","Frozen Heart":"霜冻之心","Fusion Burst":"融合爆炸","Geothermal Rupture":"地热爆破",Gigaflare:"十亿核爆","Gravity of Dangers Near":"压溃式微重力","Gravity of Expulsion Afar":"排斥式微重力","Great Ball of Fire":"火球","Heated Outburst":"气焰",Heave:"掀地","Heightened Rage":"狂怒","Hoard Wealth":"价格暴跌的波动","(?<!t )Holy(?! )":"神圣","Holy Blaze":"圣焰","Holy IV":"极圣","Holy Lance":"圣枪","Hopping Mad":"震击怒涛","Horizontal Crosshatch":"横向双重抓",Hydrocleave:"深水切割者","Icebound Buffoon":"过冷雪球","Ill-gotten Goods":"咒物赊卖","Imitation Blizzard":"仿效冰结","Imitation Icicle":"仿效冰柱","Imitation Rain":"仿效雨","Imitation Star":"仿效星","Karmic Drain":"生命侵蚀","Knuckle Crusher":"碎地拳","Knuckle Down":"重拳冲击","Lacunate Stream":"魔录奔流",Lamplight:"幽魂光","(?<! )Lance(?<! )":"光枪",Landing:"落地","Lethal Nails":"死亡甲","Lifeless Legacy":"无命遗产","Light Surge":"光爆","Lightning Charge":"过雷流","Lightning Crossing":"扇状放雷","Line of Fire":"直线炮","Lots Cast":"魔爆炸","Made Magic":"释放魔力","Mammoth Bolt":"大落雷","Mana Expulsion":"魔力冲动","Manifold Marks":"多重抓痕","Marine Mayhem":"海之骚动","Material World":"咒物起效","Mind Blast":"精神冲击",Moatmaker:"重拳波",Molt:"附身","Mystic Heat":"魔射线","Noisome Nuisance":"过激毒球","Noxious Nova":"毒素爆散","Occult Chisel":"魔录凿刻","Onepenny Inflation":"一币咒爆风","Open Water":"开放水域","Pelagic Cleaver":"深海切割者","Portentous Comet(?!eor)":"恶魔彗星","Portentous Cometeor":"恶魔微型陨石","Primal Roar":"大咆哮","Primordial Chaos":"毒液乐园","Prismatic Wing":"水晶之翼","Punishing Pounce":"怒骂猛扑","Radiant Wave":"光明噪声","Raking Scratch":"尖甲疾袭","Ray of Dangers Near":"压溃式暗黑射线","Ray of Expulsion Afar":"排斥式暗黑射线","Ray of Ignorance":"暗黑射线",Recharge:"魔力供给","Recommended for You":"商品指定",Recuperation:"痊愈宣告","Restore Gravity":"重力重置","Return(?!s)":"返回",Returns:"回返",Rockslide:"岩石崩溃","Rotate Right":"右转向","Rotate Left":"左转向",Rotation:"转向","Ruby Blaze":"炽热诅咒","(?<! )Ruinous Rune":"破灭符文","(?<! )Rumble":"跺地","Rune Axe":"符文之斧","(?<! |C)Rush(?!ing|er)":"突进","Rushing Rumble(?! )":"突进跺地","Rushing Rumble Rampage":"连续突进跺地","Sage's Staff":"贤者之杖","Sand Surge":"土爆","Scathing Sweep":"横砍","(?<! )Scratch":"抓击","Seal Asunder":"封印破坏","Self-destruct":"自爆","Shades' Crossing":"暗影交错","Shades' Nest":"暗影环","Shifting Shape":"开腹",Shockwave:"冲击波","Six-Handed Fistfight":"窝里斗","Slice 'n' Dice":"斩切","Slice 'n' Strike":"斩切再开炮","Skulking Orders":"处刑令","Small Ruinous Rune":"破灭符文 (小)","Snow Boulder":"大雪球","Snowball Flight":"雪球狂奔","Spinning Siege":"回旋炮","Spirit Sling":"魔力炮",Squash:"踩扁",Steelstrike:"飞剑强袭","Stone Swell":"岩石隆起","Sunderseal Roar":"破封的咆哮",Summon:"召唤","Surprise Attack":"暗袭",Tell:"显现","The Grip of Poison":"邪气的共振","Three-Body Probl─":"三体问题？","Three-Body Problem":"三体问题","Threefold Marks":"三重抓痕","Tidal Breath":"怒潮吐息","Tidal Guillotine":"怒潮断头台","To the Winds":"爆炸四散","Twopenny Inflation":"二币咒爆风","Unseal(?!ed)":"封印解除","Unsealed Aura":"灵气释放","Vertical Crosshatch":"纵向双重抓","Vengeful Bio III":"复仇剧毒菌","Vengeful Blizzard III":"复仇冰封","Vengeful Fire III":"复仇爆炎","Void Death IV":"虚空极死","Void Thunder III":"虚空暴雷",Wallop:"敲击",Waterspout:"海龙卷","What're You Buying\\?":"强买强卖","Wind Surge":"风爆","Withering Eternity":"无终的枯朽","White-hot Rage":"气焰怒涛","Wild Charge":"狂野冲锋","Wicked Water":"诅咒之水"}},{locale:"tc",replaceSync:{"Advanced Aevis":"高等魔鳥","Assassin's Dagger":"暗殺短劍","Ball of Fire":"火球","Black Chocobo":"黑陸行鳥","Black Star":"黑色天星",Chatterbird:"嘰喳鳥",Clawmarks:"抓痕","Cloister Demon":"回廊惡魔","Command Urn":"指令罐","Crescent Berserker":"新月狂戰士","Crystal Dragon":"水晶龍","Dead Stars":"星頭三兄弟","Death Claw":"死亡厲爪",Dehumidifier:"除濕之火","Demon Tablet":"惡魔板","Draconic Double":"水晶龍的幻影",Execrator:"執行者","Frozen Phobos":"冰凍的福博斯","Gaseous Nereid":"燃燒的涅瑞伊得","Gaseous Phobos":"燃燒的福博斯","Giant Bird":"巨大鳥","Gilded Headstone":"金色石面","Guardian Berserker":"狂戰士守衛","Guardian Knight":"騎士守衛","Guardian Weapon":"兵裝守衛","Guardian Wraith":"幽靈守衛",Hinkypunk:"鬼火苗","Holy Sphere":"光球","Ice Golem":"寒冰巨像",Icewind:"冰風","Jesting Jackanapes":"小妖魔",Lifereaper:"生命收割者","Lion Rampant":"躍立獅","Liquified Triton":"融化的特里同","Luminous Lance":"光槍",Magitaur:"魔陶洛斯",Nammu:"納木","Marble Dragon":"大理石龍","Master Lockward":"首領看鎖人",Megaloknight:"巨型騎士","Mysterious Mindflayer":"奪心魔","Mythic Idol":"神秘土偶","Mythic Mirror":"神秘土偶的幻影","Neo Garula":"進化加魯拉",Nereid:"涅瑞伊得","Nymian Petalodus":"尼姆瓣齒鯊",Observer:"島嶼監視者","Occult Knight":"新月騎士","Ochre Stone":"巨岩","Petalodus Progeny":"子代瓣齒鯊","Phantom Claw":"死亡厲爪的幻影","(?<! )Phobos":"福博斯","Repaired Lion":"復原獅像",Ropross:"羅普羅斯","Sage's Staff":"賢者之杖",Sisyphus:"西西弗斯",Tentacle:"觸手","Tower Abyss":"兩歧塔深淵","Tower Bhoot":"兩歧塔浮靈","Tower Idol":"兩歧塔石偶","Tower Manticore":"兩歧塔蠍尾獅","Tower Progenitor":"兩歧塔炸彈之父","Tower Progenitrix":"兩歧塔炸彈之母","Trade Tortoise":"金錢龜",Trap:"陷阱","(?<! )Triton":"特里同","Vassal Vessel":"下屬人偶"},replaceText:{"--adds--":"--小怪--","--adds-targetable--":"--小怪可選中--","--Big Rune Marker":"--大圈點名","--Bomb Mirror--":"--炸彈怪幻影--","--Bosses untargetable--":"--BOSS 不可選中--","--Burns":"--雷區","--Dead Stars targetable--":"--星頭三兄弟可選中--","--Demon Mirror--":"--64頁幻影--","--dive spot--":"--俯衝--","--Fireballs targetable--":"--火球可選中--","--forced move--":"--強制移動--","--golems ":"--巨像","--holy spheres":"--光球","--ice golems--":"--寒冰巨像--","--ice sprites--":"--冰元精--","--Icicle Puddles--":"--模仿冰柱--","--knockback":"--擊退","--Mythic Mirror":"--神秘幻影","--Nereid targetable--":"--涅瑞伊得可選中--","--Nereid untargetable--":"--涅瑞伊得不可選中--","--Phobos targetable--":"--福博斯可選中--","--Phobos untargetable--":"--福博斯得不可選中--","--reseal":"--重封印","--sand spheres":"--土球","--Small Rune Markers":"--小圈點名","--Snowballs targetable--":"--雪球可選中--","--Snowballs untargetable--":"--雪球不可選中--","--Swords Mirror--":"--飛劍幻影--","--tentacles":"--觸手","--towers":"--塔","--Triton targetable--":"--特里同可選中--","--Triton untargetable--":"--特里同不可選中--","--twisters end--":"--龍捲結束--","--twisters start--":"--龍捲開始--","--wind spheres":"--風球","\\(across land\\)":"(橫穿場地)","\\(Big\\)":"(大)","\\(Blowout\\)":"(轟飛)","\\(Blue\\)":"(藍)","\\(Cards":"(正點","\\(cast\\)":"(讀條)","\\(castbar\\)":"(讀條)","\\(circle(s)?":"(圓圈","\\(Clear\\)":"(清場)","cross(es)?\\)":"十字)","cross(es)?\\?\\)":"十字?)","\\(Crystal\\)":"(有光元精)","\\(Final\\)":"(最終)","\\(Green\\)":"(綠)","\\(H Pattern\\)":"(H 型)","\\(in\\)":"(內)","Intercards\\)":"斜點)","Intercards\\?\\)":"斜點?)","\\(jump\\)":"(跳)","\\(knockback\\)":"(擊退)","\\(Lightning\\)":"(雷)","\\(marker\\)":"(點名)","\\(Move\\)":"(動)","\\(No Crystal\\)":"(無光元精)","\\(out\\)":"(外)","\\(Red\\)":"(紅)","\\(resurface\\)":"(上浮)","\\(Section":"(區域","\\(Shades' Crossing\\)":"(暗影交錯)","\\(Shades' Nest\\)":"(暗影環)","\\(side":"(側","\\(Small\\)":"(小)","\\(spreads\\)":"(分散)","\\(Stop\\)":"(停)","\\(submerge\\)":"(下潛)","\\(tankbusters\\)":"(死刑)","\\(towers":"(塔","\\(Wind\\)":"(風)","Aetherial Exchange":"乙太交換","Aetherial Ray":"乙太射線","Aetheric Burst":"乙太爆發","Agitated Groan":"盛怒咆哮","Ancient Aero III":"古代大勁風","Arcane Blast":"魔力衝擊","Ancient Holy":"古代神聖","Ancient Stone III":"古代大巨岩","Arcane Design":"魔連彈","Arcane Light":"魔閃光","Arcane Orb Spiral":"魔光彈","Arcane Spear":"魔槍",Assail:"攻擊指示","Assassin's Dagger":"暗殺短劍","Augmentation of Beacons":"召喚魔砲","Augmentation of Roundels":"召喚光球","Augmentation of Stones":"召喚岩石","Aura Burst":"鬥氣爆裂",Avalaunch:"沖天大雪球",Axeglow:"斧靈氣","Ball of Ice":"凍結","Barefisted Death":"一拳斃命","Bedrock Uplift":"地面隆起","Big Burst":"大爆炸","Big Ruinous Rune":"破滅符文 (大)","Birdserk Rush":"突進掀地","Blast Knuckles":"衝擊拳","Blazing Belligerent":"過熱火球","Blazing Flare":"熾熱火光","Blizzard Trap":"暴雪陷阱",Blowout:"轟飛","Boil Over":"發怒","Bombshell Drop":"爆爆爆彈","Bright Pulse":"閃光","Cage of Fire":"牢籠砲","Carving Rune":"符文鐫刻","Channeled Rage":"激怒","Chilling Collision":"凝冰衝擊","Choco Aero II":"陸行鳥中勁風","Choco Beak":"陸行鳥攻擊","Choco Blades":"陸行鳥風刃","Choco Cyclone":"陸行鳥旋風","Choco Doublades":"雙重陸行鳥風刃","Choco Maelfeather":"尾羽","Choco Slaughter":"陸行鳥殺戮","Choco Windstorm":"陸行鳥風暴","Clawing Shadow":"霧霾爪",Clawmarks:"抓痕","Close Call to Detonate":"爆炸聲明：近","Collateral Balls":"飛來X弹","Collateral Damage":"飛來橫禍","Collateral Jets":"飛來X波","Cometeor of Dangers Near":"壓潰式惡魔微型隕石","Cometeor of Expulsion Afar":"排斥式惡魔微型隕石","Cost of Living":"古幣爆風","Critical Axeblow":"致命斧","Critical Lanceblow":"致命槍","Crystal Call":"生成晶石","Crystal Mirror":"轉移晶石","Crystallized Chaos":"水晶亂流","Crystallized Energy":"水晶波動","(?<! )Dark II":"中闇波","Death Ray":"死亡射線","Decisive Battle":"決戰",Decompress:"壓縮爆炸","Deep Freeze":"凍結","Delta Attack":"三角攻擊","Demonic Dark II":"惡魔中闇波","Demonograph of Dangers Near":"壓潰式惡魔錄","Demonograph of Expulsion Afar":"排斥式惡魔錄",Demonography:"惡魔錄","(?<!-)Destruct":"自爆指令","Dirty Nails":"腐壞爪","(?<! )Dive(?! )":"跳入","Double Cast":"雙重詠唱","Dread Deluge":"恐慌氾濫","Dread Dive":"落喙俯衝","Draconiform Motion":"龍態行動","Dualfist Flurry":"重拳崩",Earthquake:"地震","Elemental Impact":"轟擊","End of History":"魔啟示","Epicenter Shock":"圓狀放雷","Erase Gravity":"微重力","Excruciating Equilibrium":"要死一起死",Exodus:"眾生離絕",Explosion:"爆炸","Falling Rock":"落石","Far Cry to Detonate":"爆炸聲明：遠","Fearsome Facet":"幻影晶石","Fearsome Glint":"裂魄驚芒爪","Flame Thrower":"火炎放射",Flatten:"壓潰","Flock of Souls":"附魂","Fire Spread":"噴火","Fire Trap":"火焰陷阱",Firestrike:"重火砲","Forked Fury":"兩歧之怒","Fourpenny Inflation":"四幣咒爆風","Frigid Dive":"寒霜俯衝","Frigid Twister":"寒冰龍捲","Frozen Fallout":"毒液塊飛躍","Frozen Heart":"霜凍之心","Fusion Burst":"融合爆炸","Geothermal Rupture":"地熱爆破",Gigaflare:"十億火光","Gravity of Dangers Near":"壓潰式微重力","Gravity of Expulsion Afar":"排斥式微重力","Great Ball of Fire":"火球","Heated Outburst":"氣焰",Heave:"掀地","Heightened Rage":"大激怒","Hoard Wealth":"價格暴跌的波動","(?<!t )Holy(?! )":"神聖","Holy Blaze":"聖焰","Holy IV":"極聖","Holy Lance":"神聖長槍","Hopping Mad":"震擊怒濤","Horizontal Crosshatch":"橫向雙重抓",Hydrocleave:"深水切割者","Icebound Buffoon":"過冷雪球","Ill-gotten Goods":"咒物賒賣","Imitation Blizzard":"模仿暴雪","Imitation Icicle":"模仿冰柱","Imitation Rain":"模仿雨","Imitation Star":"模仿星","Karmic Drain":"生命侵蝕","Knuckle Crusher":"碎地拳","Knuckle Down":"重拳衝擊","Lacunate Stream":"魔錄奔流",Lamplight:"幽魂光","(?<! )Lance(?<! )":"致命槍",Landing:"落地","Lethal Nails":"死亡甲","Lifeless Legacy":"無命遺產","Light Surge":"光爆","Lightning Charge":"過雷流","Lightning Crossing":"扇狀放雷","Line of Fire":"直線砲","Lots Cast":"魔爆炸","Made Magic":"釋放魔力","Mammoth Bolt":"大落雷","Mana Expulsion":"魔力衝動","Manifold Marks":"多重抓痕","Marine Mayhem":"海之騷動","Material World":"咒物發動","Mind Blast":"精神衝擊",Moatmaker:"重拳波",Molt:"附身","Mystic Heat":"魔射線","Noisome Nuisance":"過激毒球","Noxious Nova":"毒素爆散","Occult Chisel":"魔錄鑿刻","Onepenny Inflation":"一幣咒爆風","Open Water":"開放水域","Pelagic Cleaver":"深海切割者","Portentous Comet(?!eor)":"惡魔隕星","Portentous Cometeor":"惡魔微型隕石","Primal Roar":"大咆哮","Primordial Chaos":"毒液樂園","Prismatic Wing":"水晶之翼","Punishing Pounce":"怒駡猛撲","Radiant Wave":"光明雜訊","Raking Scratch":"尖甲疾襲","Ray of Dangers Near":"壓潰式暗黑射線","Ray of Expulsion Afar":"排斥式暗黑射線","Ray of Ignorance":"暗黑射線",Recharge:"魔力供給","Recommended for You":"商品指定",Recuperation:"痊癒宣告","Restore Gravity":"重力重置","Return(?!s)":"返回",Returns:"回返",Rockslide:"土石崩落","Rotate Right":"右轉向","Rotate Left":"左轉向",Rotation:"轉向","Ruby Blaze":"熾熱詛咒","(?<! )Ruinous Rune":"破滅符文","(?<! )Rumble":"跺地","Rune Axe":"符文斧","(?<! |C)Rush(?!ing|er)":"突進","Rushing Rumble(?! )":"突進跺地","Rushing Rumble Rampage":"連續突進跺地","Sage's Staff":"賢者之杖","Sand Surge":"土爆","Scathing Sweep":"橫砍","(?<! )Scratch":"抓擊","Seal Asunder":"封印破壞","Self-destruct":"自爆","Shades' Crossing":"暗影交錯","Shades' Nest":"暗影環","Shifting Shape":"開腹",Shockwave:"衝擊波","Six-Handed Fistfight":"扭打成一團","Slice 'n' Dice":"斬切","Slice 'n' Strike":"斬切再開砲","Skulking Orders":"處刑令","Small Ruinous Rune":"破滅符文","Snow Boulder":"大雪球","Snowball Flight":"雪球狂奔","Spinning Siege":"迴旋砲","Spirit Sling":"魔力砲",Squash:"踩扁",Steelstrike:"飛劍強襲","Stone Swell":"岩石隆起","Sunderseal Roar":"破封的咆哮",Summon:"召喚","Surprise Attack":"暗襲",Tell:"顯現","The Grip of Poison":"邪氣的共振","Three-Body Probl─":"三體問題？","Three-Body Problem":"三體問題","Threefold Marks":"三重抓痕","Tidal Breath":"怒潮吐息","Tidal Guillotine":"怒潮斷頭臺","To the Winds":"爆炸四散","Twopenny Inflation":"二幣咒爆風","Unseal(?!ed)":"封印解除","Unsealed Aura":"靈氣釋放","Vertical Crosshatch":"縱向雙重抓","Vengeful Bio III":"復仇重度毒化","Vengeful Blizzard III":"復仇大暴雪","Vengeful Fire III":"復仇大火焰","Void Death IV":"虛空極死","Void Thunder III":"虛空大雷電",Wallop:"打擊",Waterspout:"海龍捲","What're You Buying\\?":"強買強賣","Wind Surge":"風爆","Withering Eternity":"無終的枯朽","White-hot Rage":"氣焰怒濤","Wild Charge":"狂野蓄力","Wicked Water":"詛咒之水"}},{locale:"ko",replaceSync:{"Advanced Aevis":"진화한 에이비스","Assassin's Dagger":"암살자의 단검","Ball of Fire":"화염 구체","Black Chocobo":"검은 초코보","Black Star":"검은 죽음의 운성",Chatterbird:"재잘이",Clawmarks:"손톱자국","Cloister Demon":"회랑 악마","Command Urn":"지휘관 항아리","Crescent Berserker":"초승달 광전사","Crystal Dragon":"수정룡","Dead Stars":"별머리 삼인조","Death Claw":"죽음손아귀",Dehumidifier:"제습마","Demon Tablet":"악마의 석판","Draconic Double":"수정룡의 환영",Execrator:"주술마녀","Frozen Phobos":"얼어붙은 포보스","Frozen Triton":"얼어붙은 트리톤","Gaseous Nereid":"불타는 네레게이드","Gaseous Phobos":"불타는 포보스","Giant Bird":"거대 새","Gilded Headstone":"금빛 묘비","Guardian Berserker":"경비 광전사","Guardian Knight":"경비 기사","Guardian Weapon":"경비 무기마","Guardian Wraith":"경비 망령",Hinkypunk:"힝키펑크","Holy Sphere":"빛구슬","Ice Golem":"얼음 골렘",Icewind:"얼음 바람","Jesting Jackanapes":"가르키마세라",Lifereaper:"생명 수확자","Lion Rampant":"직립 사자","Liquified Triton":"녹은 트리톤","Luminous Lance":"빛나는 창",Magitaur:"마기타우로스","Marble Dragon":"대리석 드래곤","Master Lockward":"대장 자물쇠지기",Megaloknight:"거대 기사","Mysterious Mindflayer":"정신탈취자","Mythic Idol":"신비로운 우상","Mythic Mirror":"신비로운 우상의 환영",Nammu:"남무","Neo Garula":"네오 가루라",Nereid:"네레게이드","Nymian Petalodus":"니므 페탈로두스",Observer:"섬 감시자","Occult Knight":"초승달 기사","Ochre Stone":"거대한 암석","Petalodus Progeny":"어린 니므 페탈로두스","Phantom Claw":"죽음손아귀의 환영","(?<! )Phobos":"포보스","Repaired Lion":"복원된 사자",Ropross:"로프로스","Sage's Staff":"현자의 지팡이",Sisyphus:"시시포스",Tentacle:"문어발","Tower Abyss":"타워 나락영혼","Tower Bhoot":"타워 브후트","Tower Idol":"타워 토우","Tower Manticore":"타워 만티코어","Tower Progenitor":"타워 아빠 봄","Tower Progenitrix":"타워 엄마 봄","Trade Tortoise":"동전거북",Trap:"함정 기동","(?<! )Triton":"트리톤","Vassal Vessel":"병졸 인형"},replaceText:{"--reseal\\?--":"--재봉인?--","--adds-targetable--":"--쫄 타겟 가능--","--forced move--":"--강제 이동--","--wind spheres x(\\d)--":"--바람 구슬 x$1--","--sand spheres x(\\d)--":"--땅 구슬 x$1--","--holy spheres x(\\d)--":"--빛 구슬 x$1--","--Bomb Mirror--":"--폭탄 환영--","--Demon Mirror--":"--악마 환영--","--Swords Mirror--":"--검 환영--","--Mythic Mirror x2--":"--신비로운 우상의 환영 x2--","--tentacles x6--":"--문어발 x6--","--Tell (\\d)":"--예고 $1","--knockback\\?--":"--넉백?--","--Nereid untargetable--":"--네레게이드 타겟 불가--","--Triton untargetable--":"--트리톤 타겟 불가--","--Nereid targetable--":"--네레게이드 타겟 가능--","--Triton targetable--":"--트리톤 타겟 가능--","--Phobos untargetable--":"--포보스 타겟 불가--","--Phobos targetable--":"--포보스 타겟 가능--","--Snowballs untargetable--":"--눈덩이 타겟 불가--","--Snowballs targetable--":"--눈덩이 타겟 가능--","--Fireballs targetable--":"--불구슬 타겟 가능--","--Bosses untargetable--":"--보스 타겟 불가--","--Dead Stars targetable--":"--별머리 삼인조 타겟 가능--","--Burns":"--화염","--adds--":"--쫄--","--Icicle Puddles--":"--고드름 장판--","--twisters start--":"--회오리 출발--","--twisters end--":"--회오리 도착--","--ice golems--":"--얼음 골렘--","--dive spot--":"--강하 위치 지정--","--towers x(\\d)--":"--타워 x$1--","--golems":"--골렘","--ice sprites--":"--얼음 정령--","--Big Rune Marker--":"--큰 룬 징--","--Small Rune Markers x(\\d)--":"--작은 룬 징 x$1--","\\(in\\)":"(안)","\\(jump\\)":"(점프)","\\(Lightning\\)":"(번개)","\\(out\\)":"(밖)","\\(Wind\\)":"(바람)","\\(H Pattern\\)":"(H자형 패턴)","\\(Red\\)":"(빨강)","\\(Stop\\)":"(멈추기)","\\(Blue\\)":"(파랑)","\\(Move\\)":"(움직이기)","\\(Green\\)":"(초록)","\\(tankbusters\\)":"(탱버)","\\(spreads\\)":"(산개)","\\(Cards/Intercards\\?\\)":"(십자/대각선?)","\\(Cards\\)":"(십자)","\\(Intercards\\)":"(대각선)","\\(cast\\)":"(시전)","\\(No Crystal\\)":"(수정 없음)","\\(Crystal\\)":"(수정)","\\(Big\\)":"(큰)","\\(Small\\)":"(작은)","\\(resurface\\)":"(떠오름)","\\(across land\\)":"(가로지름)","\\(submerge\\)":"(잠수)","\\(marker\\)":"(징)","\\(knockback\\)":"(넉백)","\\(Clear\\)":"(클리어)","\\(side (\\d)\\)":"($1측)","\\(Section (\\d)\\)":"($1구역)","\\(Final\\)":"(마지막)","\\(circles \\+ cross(?:\\?)?\\)":"(원 + 십자?)","\\(circles?\\)":"(원)","\\(castbar\\)":"(시전바)","\\(circles/cross(?:es)?\\?\\)":"(원/십자?)","\\(cross(?:es)?\\)":"(십자)","\\(towers \\+ cross\\)":"(탑 + 십자)","\\(towers\\)":"(탑)","Aetherial Exchange":"에테르 변환","Aetheric Burst":"에테르 분출","Aetherial Ray":"에테르 광선","Agitated Groan":"노여운 포효","Ancient Aero III":"에인션트 에어로가","Ancient Holy":"에인션트 홀리","Ancient Stone III":"에인션트 스톤가","Arcane Blast":"마법 폭발","Arcane Design":"마연탄","Arcane Light":"마섬광","Arcane Spear":"마기 창","Arcane Orb Spiral":"나선형 마광탄",Assail:"공격 지시","Assassin's Dagger":"암살자의 단검","Augmentation of Beacons":"마법포 소환","Augmentation of Roundels":"빛구슬 소환","Augmentation of Stones":"암석 소환","Aura Burst":"오라 폭발",Avalaunch:"펄쩍펄쩍 눈덩이",Axeglow:"도끼 오라","Ball of Ice":"빙결","Barefisted Death":"죽음의 주먹","Bedrock Uplift":"지반 융기","Big Burst":"대폭발","Big Ruinous Rune":"큰 파멸의 룬","Birdserk Rush":"돌진 흐느낌","Blast Knuckles":"주먹 작렬","Blazing Belligerent":"너무한 불덩이","Blazing Flare":"플레어 작열","Blizzard Trap":"블리자드 함정",Blowout:"밀어내기","Boil Over":"노발","Bombshell Drop":"봄봄","Bright Pulse":"섬광","Cage of Fire":"감옥 기공포","Carving Rune":"절단의 룬","Channeled Rage":"진노","Chilling Collision":"얼음 충격","Choco Aero II":"초코 에어로라","Choco Beak":"초코 공격","Choco Blades":"초코 칼날","Choco Cyclone":"초코 태풍","Choco Doublades":"초코 연속 칼날","Choco Maelfeather":"꼬리 깃털","Choco Slaughter":"초코 살육","Choco Windstorm":"초코 폭풍","Clawing Shadow":"안개 발톱",Clawmarks:"손톱자국","Close Call to Detonate / Far Cry to Detonate":"폭발 선언: 근거리/원거리","Collateral Balls":"후림불 화/빙/독탄","Collateral Damage":"후림불","Collateral Jets":"후림불 열/한/독파","Cometeor of Dangers Near / Cometeor of Expulsion Afar":"압축식/배척식 악마의 코메테오","Cost of Living":"동전 폭풍","Critical Lanceblow":"창 치명타","Critical Axeblow":"도끼 치명타","Crystal Call":"수정석 생성","Crystal Mirror":"수정석 이동","Crystallized Energy":"수정 파동","(?<! )Dark II":"다라","Death Ray":"죽음의 광선","Decisive Battle":"결전",Decompress:"압축 폭발","Deep Freeze":"빙결","Delta Attack":"델타 공격","Demonic Dark II":"악마의 다라","Demonograph of Dangers Near / Demonograph of Expulsion Afar":"압축식/배척식 악마의 상형문자",Demonography:"악마의 상형문자","(?<!-)Destruct":"자폭 지시","Dirty Nails":"더러운 발톱","(?<![ -])Dive":"뛰어들기","Double Cast":"이중 마술","Draconiform Motion":"용의 몸짓","Dread Deluge":"공포 엄습","Dread Dive":"공포의 강하","Dualfist Flurry":"주먹질 쇄도",Earthquake:"지진","Elemental Impact":"착탄","End of History":"마기 대재앙","Epicenter Shock":"원형 번갯불","Erase Gravity":"미세 중력","Excruciating Equilibrium":"고통 분담",Explosion:"폭발","Falling Rock":"낙석","Fearsome Facet":"환영 수정석","Fearsome Glint":"무시무시한 빛","Fire Spread":"방화","Fire Trap":"파이어 함정",Firestrike:"중화포","Flame Thrower":"화염방사",Flatten:"짓이기기","Flock of Souls":"영체 분열","Forked Fury":"포크 분노","Frigid Dive":"서리 강하","Frigid Twister":"얼음 회오리","Frozen Fallout":"독덩이 날리기","Frozen Heart":"얼음 심장","Fusion Burst":"융합 폭발","Geothermal Rupture":"지열 폭발",Gigaflare:"기가플레어","Gravity of Dangers Near / Gravity of Expulsion Afar":"압축식/배척식 미세 중력","Great Ball of Fire":"불덩이","Heated Outburst":"기염",Heave:"흐느낌","Heightened Rage":"대진노","Hoard Wealth":"가치 폭락 파동","(?<! )Holy(?! )":"홀리","Holy Blaze":"신성한 빛줄기","Holy IV":"홀리쟈","Holy Lance":"신성한 창","Hopping Mad":"노도의 도끼질",Hydrocleave:"물의 도끼날","Icebound Buffoon":"너무한 눈덩이","Ill-gotten Goods":"저주 물건 대여","Imitation Blizzard":"모방된 블리자드","Imitation Icicle":"모방된 고드름","Imitation Rain":"모방된 비","Imitation Star":"모방된 별","Karmic Drain":"생명 부식","Knuckle Crusher":"바닥 주먹질","Knuckle Down":"주먹 충격파","Lacunate Stream":"상형문자 급류",Lamplight:"영체의 빛","Lance (\\d+)":"창 $1",Landing:"착륙","Lethal Nails":"죽음의 손톱","Line of Fire":"직선 기공포","Lifeless Legacy":"죽음의 산물","Light Surge":"빛의 폭발","Lightning Charge":"과잉 뇌류","Lightning Crossing":"부채꼴 번갯불","Lots Cast":"마폭발","Made Magic":"마력 방출","Mammoth Bolt":"대낙뢰","Mana Expulsion":"마나 파열","Manifold Marks":"다중 손톱자국","Marine Mayhem":"바다의 파괴력","Material World":"저주 물건 발동","Mind Blast":"정신파괴",Moatmaker:"주먹질 파도",Molt:"빙의","Mystic Heat":"마열선","Noisome Nuisance":"너무한 독덩이","Noxious Nova":"독소 폭산","Occult Chisel":"상형문자 새김","Open Water":"개방 수역","Pelagic Cleaver":"대양의 도끼날","Portentous Comet(?!eor)":"악마의 혜성","Portentous Cometeor":"악마의 코메테오","Primal Roar":"대포효","Primordial Chaos":"독극락","Prismatic Wing":"수정 날개","Punishing Pounce":"회초리 도약","Radiant Wave":"밝은 소음","Raking Scratch":"연속 손톱","Ray of Dangers Near / Ray of Expulsion Afar":"압축식/배척식 암흑 광선","Ray of Ignorance":"암흑 광선",Recharge:"마력 공급","Recommended for You":"상품 지정","Restore Gravity":"중력 초기화","Return(?!s)":"데존",Returns:"리턴",Rockslide:"낙석","Rotate Right / Rotate Left":"왼쪽/오른쪽 회전",Rotation:"회전","Ruby Blaze":"적열 저주","(?<! )Rumble(?! )":"땅 흔들기","Rune Axe":"룬 도끼","(?<![C ])Rush(?!ing)":"돌진","Rushing Rumble(?! )":"돌진 땅 흔들기","Rushing Rumble Rampage":"연속 돌진 땅 흔들기","Sage's Staff":"현자의 지팡이","Sand Surge":"땅 폭발","Scathing Sweep":"가로 후리기","(?<! )Scratch":"생채기","Seal Asunder":"봉인 파괴","Self-destruct":"자폭","Shades' Crossing":"십자 그림자","Shades' Nest":"외곽 그림자","Shifting Shape":"개복",Shockwave:"충격파","Six-Handed Fistfight":"치고받기","Skulking Orders":"처벌 지시","Slice 'n' Dice":"조각내기","Slice 'n' Strike":"조각내고 중화포","Small Ruinous Rune":"작은 파멸의 룬","Snow Boulder":"거대 눈덩이","Snowball Flight":"폭주 눈사람","Spinning Siege":"회전 기공포","Spirit Sling":"마나포",Squash:"밟아 뭉개기",Steelstrike:"검 돌격","Stone Swell":"암석 융기",Summon:"소환","Sunderseal Roar":"해방의 포효","Surprise Attack":"불시 공격","The Grip of Poison":"사악한 공명","Three-Body Problem":"위성 연계 공격","Three-Body Probl─":"위성 연계 공격?","Threefold Marks":"삼중 손톱자국","Tidal Breath":"해일 숨결","Tidal Guillotine":"해일 단두대","To the Winds":"폭발 분산","Twopenny Inflation / Onepenny Inflation / Fourpenny Inflation":"한/두/네 닢 저주 폭풍 (넉백)","Unseal(?!ed)":"봉인 해방","Unsealed Aura":"오라 해방","Vengeful Bio III":"복수의 바이오가","Vengeful Blizzard III":"복수의 블리자가","Vengeful Fire III":"복수의 파이가","Vertical Crosshatch/Horizontal Crosshatch":"세로/가로 이중 손톱","Void Death IV":"보이드 데스쟈","Void Thunder III":"보이드 선더가",Wallop:"매질",Waterspout:"물폭풍","What're You Buying\\?":"구매 명령","White-hot Rage":"노도의 기염","Wicked Water":"저주받은 물","Wind Surge":"바람 폭발","Withering Eternity":"쇠퇴의 시대"}}]},occult_crescent_south_horn_default=triggerSet;__add("07-dt/eureka/occult_crescent_south_horn.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "80000014", data0: "00" } window 0,100000 jump 0
0.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,100000 jump 0
1000.0 "--sync--" ActorControl { command: "80000014", data0: "32F" } window 100000,0
1100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
1117.3 "--sync--" StartsUsing { id: "A178", source: "Cloister Demon" } window 117.3,2
1122.0 "Sunderseal Roar" Ability { id: "A178", source: "Cloister Demon" }
1124.2 "Seal Asunder" StartsUsing { id: "A17B", source: "Cloister Demon" } duration 33
1137.2 "Void Thunder III" Ability { id: "A18E", source: "Cloister Demon" }
1140.8 "Void Thunder III" Ability { id: "A18E", source: "Cloister Demon" }
1144.4 "Void Thunder III" Ability { id: "A18E", source: "Cloister Demon" }
1147.8 "Void Thunder III" Ability { id: "A18E", source: "Cloister Demon" }
1157.2 "--reseal?--" Ability { id: "A17A", source: "Cloister Demon" } window 33,2 jump "oc-calamity-bound-seal-1"
1157.2 "Seal Asunder?" Ability { id: "A17B", source: "Cloister Demon" } jump "oc-calamity-bound-enrage-1"
1170.6 "Great Ball of Fire?" #Ability { id: "A18A", source: "Cloister Demon" }
1182.3 "Explosion?" #Ability { id: "A18D", source: "Ball of Fire" }
1187.3 "Explosion?" #Ability { id: "A18D", source: "Ball of Fire" }
1195.7 "Gigaflare?" #Ability { id: "A192", source: "Cloister Demon" }
1205.0 "Tidal Breath?" #Ability { id: "A190", source: "Cloister Demon" }
1256.9 label "oc-calamity-bound-seal-1"
1270.6 "Great Ball of Fire" Ability { id: "A18A", source: "Cloister Demon" }
1282.3 "Explosion" Ability { id: "A18D", source: "Ball of Fire" }
1287.3 "Explosion" Ability { id: "A18D", source: "Ball of Fire" }
1295.7 "Gigaflare" Ability { id: "A192", source: "Cloister Demon" }
1305.0 "Tidal Breath" Ability { id: "A190", source: "Cloister Demon" }
1322.1 "Sunderseal Roar" Ability { id: "A178", source: "Cloister Demon" }
1324.3 "Seal Asunder" StartsUsing { id: "A17C", source: "Cloister Demon" } duration 40
1334.2 "Karmic Drain" Ability { id: "A18F", source: "Cloister Demon" }
1337.8 "Karmic Drain" Ability { id: "A18F", source: "Cloister Demon" }
1364.3 "--reseal?--" Ability { id: "A17A", source: "Cloister Demon" } window 40,2 jump "oc-calamity-bound-seal-2"
1364.3 "Seal Asunder?" Ability { id: "A17C", source: "Cloister Demon" } jump "oc-calamity-bound-enrage-2"
1368.7 "Blazing Flare?" #Ability { id: "A18B", source: "Cloister Demon" } duration 28.6
1380.3 "Explosion?" #Ability { id: "A18D", source: "Ball of Fire" }
1392.3 "Explosion?" #Ability { id: "A18D", source: "Ball of Fire" }
1397.5 "Tidal Breath?" #Ability { id: "A190", source: "Cloister Demon" }
1409.5 "Gigaflare?" #Ability { id: "A192", source: "Cloister Demon" }
1457.0 label "oc-calamity-bound-seal-2"
1468.7 "Blazing Flare" Ability { id: "A18B", source: "Cloister Demon" } duration 28.6
1480.3 "Explosion" Ability { id: "A18D", source: "Ball of Fire" }
1492.3 "Explosion" Ability { id: "A18D", source: "Ball of Fire" }
1497.5 "Tidal Breath" Ability { id: "A190", source: "Cloister Demon" }
1509.5 "Gigaflare" Ability { id: "A192", source: "Cloister Demon" }
1520.7 label "oc-calamity-bound-loop"
1525.7 "Sunderseal Roar" Ability { id: "A178", source: "Cloister Demon" }
1527.9 "Seal Asunder" StartsUsing { id: "A17D", source: "Cloister Demon" } duration 46
1533.9 "--adds-targetable--"
1542.9 "Karmic Drain" Ability { id: "A18F", source: "Cloister Demon" }
1546.5 "Karmic Drain" Ability { id: "A18F", source: "Cloister Demon" }
1557.9 "--adds-targetable--"
1573.9 "--reseal?--" Ability { id: "A17A", source: "Cloister Demon" } window 46,2 jump "oc-calamity-bound-seal-3"
1573.9 "Seal Asunder?" Ability { id: "A17D", source: "Cloister Demon" } jump "oc-calamity-bound-enrage-3"
1576.2 "Gigaflare" #Ability { id: "A192", source: "Cloister Demon" }
1587.5 "Blazing Flare" #Ability { id: "A18B", source: "Cloister Demon" } duration 28.6
1599.2 "Explosion" #Ability { id: "A18D", source: "Ball of Fire" }
1611.2 "Explosion" #Ability { id: "A18D", source: "Ball of Fire" }
1616.3 "Tidal Breath" #Ability { id: "A190", source: "Cloister Demon" }
1660.6 label "oc-calamity-bound-seal-3"
1676.2 "Gigaflare" Ability { id: "A192", source: "Cloister Demon" }
1687.5 "Blazing Flare" Ability { id: "A18B", source: "Cloister Demon" } duration 28.6
1699.2 "Explosion" Ability { id: "A18D", source: "Ball of Fire" }
1711.2 "Explosion" Ability { id: "A18D", source: "Ball of Fire" }
1716.3 "Tidal Breath" Ability { id: "A190", source: "Cloister Demon" }
1739.5 "--sync--" StartsUsing { id: "A178", source: "Cloister Demon" } forcejump "oc-calamity-bound-loop"
1794.6 label "oc-calamity-bound-enrage-1"
1803.5 "--reseal?--" Ability { id: "A17A", source: "Cloister Demon" } window 9,2 jump "oc-calamity-bound-seal-1"
1803.6 "Void Death IV (Enrage)" Ability { id: "A187", source: "Cloister Demon" }
1854.6 label "oc-calamity-bound-enrage-2"
1863.5 "--reseal?--" Ability { id: "A17A", source: "Cloister Demon" } window 9,2 jump "oc-calamity-bound-seal-2"
1863.6 "Void Death IV (Enrage)" Ability { id: "A187", source: "Cloister Demon" }
1954.6 label "oc-calamity-bound-enrage-3"
1963.5 "--reseal?--" Ability { id: "A17A", source: "Cloister Demon" } window 9,2 jump "oc-calamity-bound-seal-3"
1963.6 "Void Death IV (Enrage)" Ability { id: "A187", source: "Cloister Demon" }
2000.0 "--sync--" ActorControl { command: "80000014", data0: "343" } window 100000,0
2100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
2245.3 "--sync--" StartsUsing { id: "A359", source: "Occult Knight" } window 250,2
2250.3 "Line of Fire 1 (middle)" Ability { id: "A359", source: "Occult Knight" }
2252.3 "Line of Fire 2 (H Pattern)" #Ability { id: "A35A", source: "Occult Knight" } # This coincides with another A359
2254.3 "Line of Fire 3 (inner)" #Ability { id: "A35A", source: "Occult Knight" }
2256.3 "Line of Fire 4 (outer)" #Ability { id: "A35A", source: "Occult Knight" }
2267.3 "Knuckle Crusher 1 (middle)" #Ability { id: "A35B", source: "Occult Knight" }
2268.3 "Knuckle Crusher 2" #Ability { id: "A35B", source: "Occult Knight" }
2269.3 "Knuckle Crusher 3" #Ability { id: "A35B", source: "Occult Knight" }
2270.3 "Knuckle Crusher 4" #Ability { id: "A35B", source: "Occult Knight" }
2271.3 "Knuckle Crusher 5" #Ability { id: "A35B", source: "Occult Knight" }
2271.3 "--adds-targetable--"
2273.3 "--adds-targetable--"
2276.3 "Knuckle Down 1" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2278.0 "Knuckle Down 2" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2279.6 "Knuckle Down 3" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2281.2 "Knuckle Down 4" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2282.9 "--adds-targetable--"
2426.5 "--sync--" StartsUsing { id: "A35F", source: "Occult Knight" } window 440,100
2434.5 "Spinning Siege 1" Ability { id: "A35F", source: "Occult Knight" }
2436.2 "Spinning Siege 2" #Ability { id: "A360", source: "Occult Knight" }
2437.9 "Spinning Siege 3" #Ability { id: "A360", source: "Occult Knight" }
2439.6 "Spinning Siege 4" #Ability { id: "A360", source: "Occult Knight" }
2441.3 "Spinning Siege 5" #Ability { id: "A360", source: "Occult Knight" }
2443.0 "Spinning Siege 6" #Ability { id: "A360", source: "Occult Knight" }
2449.4 "Blast Knuckles" Ability { id: "A362", source: "Occult Knight" }
2450.4 "--knockback--" Ability { id: "A3A3", source: "Occult Knight" }
2451.4 "Cage of Fire 1" #Ability { id: "A361", source: "Occult Knight" }
2453.4 "Cage of Fire 2" #Ability { id: "A361", source: "Occult Knight" }
2455.4 "--adds-targetable--"
2456.4 "Knuckle Down 1" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2458.1 "Knuckle Down 2" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2459.8 "Knuckle Down 3" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2461.5 "Knuckle Down 4" #Ability { id: "A35C", source: "Occult Knight" } duration 0.8
2463.2 "--adds-targetable--"
2608.4 "--sync--" StartsUsing { id: "A363", source: "Occult Knight" } window 620,4
2611.4 "Moatmaker 1" Ability { id: "A363", source: "Occult Knight" }
2613.4 "Dualfist Flurry 1" Ability { id: "A364", source: "Occult Knight" } duration 0.9
2614.5 "Dualfist Flurry 2" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2615.5 "Dualfist Flurry 3" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2616.5 "Moatmaker 2" #Ability { id: "A363", source: "Occult Knight" }
2616.5 "Dualfist Flurry 4" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2617.4 "Dualfist Flurry 1" Ability { id: "A364", source: "Occult Knight" } duration 0.9
2617.5 "Dualfist Flurry 5" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2618.4 "Dualfist Flurry 2" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2618.4 "Dualfist Flurry 6" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2619.3 "Dualfist Flurry 3" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2620.4 "Dualfist Flurry 4" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2621.3 "Dualfist Flurry 5" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2621.3 "Moatmaker 3" #Ability { id: "A363", source: "Occult Knight" }
2622.3 "Dualfist Flurry 6" #Ability { id: "A365", source: "Occult Knight" } duration 0.9
2624.3 "--adds-targetable--"
2626.2 "Knuckle Down" #Ability { id: "A35C", source: "Occult Knight" }
2626.5 "Moatmaker 4" #Ability { id: "A363", source: "Occult Knight" }
2626.9 "Knuckle Down 1" #Ability { id: "A35D", source: "Occult Knight" } duration 0.8
2628.5 "Knuckle Down 2" #Ability { id: "A35D", source: "Occult Knight" } duration 0.8
2628.5 "--adds-targetable--"
2630.1 "Knuckle Down 3" #Ability { id: "A35D", source: "Occult Knight" } duration 0.8
2631.7 "Knuckle Down 4" #Ability { id: "A35D", source: "Occult Knight" } duration 0.8
2632.5 "--adds-targetable--"
2783.2 "--sync--" AddedCombatant { name: "Megaloknight" } window 800,100
2790.5 "--sync--" StartsUsing { id: "A366", source: "Megaloknight" }
2790.6 "--adds-targetable--"
2799.0 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2809.6 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2820.3 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2830.9 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2841.5 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2852.1 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2862.7 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2873.3 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
2880.5 "Barefisted Death (Enrage)" Ability { id: "A366", source: "Megaloknight" }
2882.6 "Barefisted Death (Enrage)" Ability { id: "A367", source: "Megaloknight" }
2883.9 "Spirit Sling" Ability { id: "A36A", source: "Occult Knight" }
3000.0 "--sync--" ActorControl { command: "80000014", data0: "330" } window 100000,0
3100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
3105.1 "--sync--" StartsUsing { id: "A174", source: "Death Claw" } window 105,2
3110.2 "Dirty Nails" Ability { id: "A174", source: "Death Claw" }
3122.6 "Clawmarks" Ability { id: "A15D", source: "Death Claw" }
3131.1 "Lethal Nails" Ability { id: "A163", source: "Clawmarks" }
3135.2 "Lethal Nails" Ability { id: "A164", source: "Clawmarks" }
3146.6 "Vertical Crosshatch/Horizontal Crosshatch" Ability { id: "A16[BC]", source: "Death Claw" }
3146.7 "--sync--" Ability { id: "A16D", source: "Death Claw" } window 1,1
3148.7 "Raking Scratch" Ability { id: "A16D", source: "Death Claw" }
3158.8 "Skulking Orders" Ability { id: "A16E", source: "Death Claw" }
3161.9 "Clawing Shadow" Ability { id: "A16F", source: "Phantom Claw" }
3169.9 "The Grip of Poison" Ability { id: "A176", source: "Death Claw" }
3179.8 label "crosshatch-loop"
3179.8 "Threefold Marks" Ability { id: "A15E", source: "Death Claw" }
3188.3 "Lethal Nails" Ability { id: "A163", source: "Clawmarks" }
3192.4 "Lethal Nails" Ability { id: "A164", source: "Clawmarks" }
3196.4 "Lethal Nails" Ability { id: "A165", source: "Clawmarks" }
3205.5 "Vertical Crosshatch/Horizontal Crosshatch" Ability { id: "A17[23]", source: "Death Claw" }
3205.6 "--sync--" Ability { id: "A16D", source: "Death Claw" } window 1,1
3207.6 "Raking Scratch" Ability { id: "A16D", source: "Death Claw" }
3221.6 "The Grip of Poison" Ability { id: "A176", source: "Death Claw" }
3236.1 "Vertical Crosshatch/Horizontal Crosshatch" Ability { id: "A16[BC]", source: "Death Claw" }
3236.2 "--sync--" Ability { id: "A16D", source: "Death Claw" } window 1,1
3238.2 "Raking Scratch" Ability { id: "A16D", source: "Death Claw" }
3248.3 "Skulking Orders" Ability { id: "A171", source: "Death Claw" }
3251.4 "Clawing Shadow" Ability { id: "A16F", source: "Phantom Claw" }
3256.9 "Clawing Shadow" Ability { id: "A16F", source: "Phantom Claw" }
3273.4 "The Grip of Poison" Ability { id: "A176", source: "Death Claw" }
3286.5 "Manifold Marks" Ability { id: "A15F", source: "Death Claw" }
3295.0 "Lethal Nails" Ability { id: "A163", source: "Clawmarks" }
3299.1 "Lethal Nails" Ability { id: "A164", source: "Clawmarks" }
3304.9 "Vertical Crosshatch/Horizontal Crosshatch" Ability { id: "A17[23]", source: "Death Claw" }
3305.0 "--sync--" Ability { id: "A16D", source: "Death Claw" } window 1,1
3307.0 "Raking Scratch" Ability { id: "A16D", source: "Death Claw" }
3321.1 "Dirty Nails" Ability { id: "A174", source: "Death Claw" }
3332.2 "The Grip of Poison" Ability { id: "A176", source: "Death Claw" }
3344.5 "Threefold Marks" Ability { id: "A15E", source: "Death Claw" } forcejump "crosshatch-loop"
4000.0 "--sync--" ActorControl { command: "80000014", data0: "32B" } window 100000,0
4100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
4128.8 "--sync--" StartsUsing { id: "A22E", source: "Trade Tortoise" } window 130,5
4131.8 "Ill-gotten Goods (Red)" Ability { id: "A22E", source: "Trade Tortoise" }
4138.9 "Material World " Ability { id: "A22D", source: "Trade Tortoise" }
4146.8 "Ruby Blaze (Stop)" #Ability { id: "A23D" }
4153.0 "Ill-gotten Goods (Blue)" Ability { id: "A22E", source: "Trade Tortoise" }
4160.1 "Material World" Ability { id: "A22D", source: "Trade Tortoise" }
4168.0 "Deep Freeze (Move)"
4174.2 "Ill-gotten Goods (Green)" Ability { id: "A22E", source: "Trade Tortoise" }
4181.3 "Material World" Ability { id: "A22D", source: "Trade Tortoise" }
4189.6 "--forced move--" duration 3
4196.4 "Earthquake" Ability { id: "A238", source: "Trade Tortoise" } duration 1
4207.7 "Recommended for You" Ability { id: "A409", source: "Trade Tortoise" }
4235.8 "What're You Buying?" Ability { id: "A22B", source: "Trade Tortoise" }
4242.8 "Material World" Ability { id: "A22D", source: "Trade Tortoise" }
4267.1 "Twopenny Inflation / Onepenny Inflation / Fourpenny Inflation" Ability { id: ["A915", "A231", "A230"], source: "Trade Tortoise" }
4267.1 "Cost of Living" #Ability { id: "A232", source: "Trade Tortoise" }
4275.4 label "oc-cursed-concern-loop"
4279.4 "Recommended for You" Ability { id: "A409", source: "Trade Tortoise" }
4307.5 "What're You Buying?" Ability { id: "A9BC", source: "Trade Tortoise" }
4319.6 "Waterspout" Ability { id: "A236", source: "Trade Tortoise" } duration 10
4325.7 "Material World" Ability { id: "A22D", source: "Trade Tortoise" }
4329.9 "Waterspout 1" #Ability { id: "A237", source: "Trade Tortoise" }
4330.9 "Waterspout 2" #Ability { id: "A237", source: "Trade Tortoise" }
4331.8 "Waterspout 3" #Ability { id: "A237", source: "Trade Tortoise" }
4332.7 "Waterspout 4" #Ability { id: "A237", source: "Trade Tortoise" }
4333.6 "Waterspout 5" #Ability { id: "A237", source: "Trade Tortoise" }
4334.6 "Waterspout 6" #Ability { id: "A237", source: "Trade Tortoise" }
4335.5 "Waterspout 7" #Ability { id: "A237", source: "Trade Tortoise" }
4336.4 "Waterspout 8" #Ability { id: "A237", source: "Trade Tortoise" }
4337.3 "Waterspout (middle)" #Ability { id: "A237", source: "Trade Tortoise" }
4351.1 "Twopenny Inflation / Onepenny Inflation / Fourpenny Inflation" Ability { id: ["A915", "A231", "A230"], source: "Trade Tortoise" }
4351.1 "Cost of Living" #Ability { id: "A232", source: "Trade Tortoise" }
4353.1 "Hoard Wealth 1" Ability { id: "A96C", source: "Trade Tortoise" }
4356.1 "Hoard Wealth 2" Ability { id: "A96C", source: "Trade Tortoise" }
4368.8 "Earthquake" Ability { id: "A238", source: "Trade Tortoise" } duration 1
4379.2 "--sync--" StartsUsing { id: "A409", source: "Trade Tortoise" } forcejump "oc-cursed-concern-loop"
5000.0 "--sync--" ActorControl { command: "80000014", data0: "329" } window 100000,0
5100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
5117.2 "--sync--" StartsUsing { id: "A13F", source: "Repaired Lion" } window 120,5
5122.2 "Radiant Wave" Ability { id: "A13F", source: "Repaired Lion" } duration 1
5127.9 "Aetherial Exchange" Ability { id: "A140", source: "Repaired Lion" }
5128.9 "--wind spheres x2--" #Ability { id: "A13C", source: "Repaired Lion" }
5128.9 "--sand spheres x2--" #Ability { id: "A141", source: "Repaired Lion" }
5129.9 "--sync--" StartsUsing { id: "A148", source: "Repaired Lion" } jump "oc-eternal-watch-stone-tutorial"
5129.9 "--sync--" StartsUsing { id: "A146", source: "Repaired Lion" } jump "oc-eternal-watch-aero-tutorial"
5133.9 "Ancient Stone III/Ancient Aero III?" #Ability { id: ["A148", "A146"], source: "Repaired Lion" } duration 1
5137.6 "Sand Surge/Wind Surge?" #Ability { id: ["A150", "A14F"], source: "Holy Sphere" }
5141.2 "Ancient Aero III/Ancient Stone III?" #Ability { id: ["A146", "A148"], source: "Repaired Lion" } duration 1
5144.9 "Wind Surge/Sand Surge?" #Ability { id: ["A14F", "A150"], source: "Holy Sphere" }
5149.6 "Holy Blaze" #Ability { id: "A151", source: "Repaired Lion" }
5158.4 "Scratch" #Ability { id: "A155", source: "Repaired Lion" }
5229.9 label "oc-eternal-watch-aero-tutorial"
5233.9 "Ancient Aero III" Ability { id: "A146", source: "Repaired Lion" } duration 1
5237.6 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5241.2 "Ancient Stone III" Ability { id: "A148", source: "Repaired Lion" } duration 1
5244.9 "Sand Surge" Ability { id: "A150", source: "Holy Sphere" }
5245.8 "--sync--" StartsUsing { id: "A151", source: "Repaired Lion" } jump "oc-eternal-watch-stone-aero-tutorial-end"
5249.8 "Holy Blaze" #Ability { id: "A151", source: "Repaired Lion" }
5258.7 "Scratch" #Ability { id: "A155", source: "Repaired Lion" }
5270.8 "Radiant Wave" #Ability { id: "A13F", source: "Repaired Lion" } duration 1
5330.3 label "oc-eternal-watch-stone-tutorial"
5334.3 "Ancient Stone III" Ability { id: "A148", source: "Repaired Lion" } duration 1
5338.0 "Sand Surge" Ability { id: "A150", source: "Holy Sphere" }
5341.4 "Ancient Aero III" Ability { id: "A146", source: "Repaired Lion" } duration 1
5345.0 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5345.6 label "oc-eternal-watch-stone-aero-tutorial-end"
5349.6 "Holy Blaze" Ability { id: "A151", source: "Repaired Lion" }
5358.4 "Scratch" Ability { id: "A155", source: "Repaired Lion" }
5370.8 "Radiant Wave" Ability { id: "A13F", source: "Repaired Lion" } duration 1
5372.9 "Ancient Holy" Ability { id: "A143", source: "Repaired Lion" }
5383.9 "--holy spheres x4--" #Ability { id: ["A1B3", "A144"], source: "Repaired Lion" }
5386.4 "Light Surge" Ability { id: "A14E", source: "Holy Sphere" }
5388.2 "Holy Blaze" Ability { id: "A151", source: "Repaired Lion" }
5397.0 "Scratch" Ability { id: "A155", source: "Repaired Lion" }
5406.1 label "oc-eternal-watch-loop"
5411.1 "Radiant Wave" Ability { id: "A13F", source: "Repaired Lion" } duration 1
5416.2 "Aetherial Exchange" Ability { id: "A140", source: "Repaired Lion" }
5417.2 "--wind spheres x6--" #Ability { id: "A13C", source: "Repaired Lion" }
5417.2 "--sand spheres x6--" #Ability { id: "A141", source: "Repaired Lion" }
5429.8 "Double Cast" Ability { id: ["A14B", "A14A"], source: "Repaired Lion" }
5430.2 "Ancient Stone III" Ability { id: "A14D", source: "Repaired Lion" }
5430.2 "Ancient Aero III" #Ability { id: "A14C", source: "Repaired Lion" }
5432.8 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5432.8 "Sand Surge" #Ability { id: "A150", source: "Holy Sphere" }
5434.2 "Ancient Stone III" Ability { id: "A14D", source: "Repaired Lion" }
5434.2 "Ancient Aero III" #Ability { id: "A14C", source: "Repaired Lion" }
5436.8 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5436.8 "Sand Surge" #Ability { id: "A150", source: "Holy Sphere" }
5438.2 "Ancient Stone III" Ability { id: "A14D", source: "Repaired Lion" }
5438.2 "Ancient Aero III" #Ability { id: "A14C", source: "Repaired Lion" }
5440.9 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5440.9 "Sand Surge" #Ability { id: "A150", source: "Holy Sphere" }
5452.9 "Double Cast" Ability { id: ["A14A", "A14B"], source: "Repaired Lion" }
5453.3 "Ancient Stone III" Ability { id: "A14D", source: "Repaired Lion" }
5453.3 "Ancient Aero III" #Ability { id: "A14C", source: "Repaired Lion" }
5455.9 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5455.9 "Sand Surge" #Ability { id: "A150", source: "Holy Sphere" }
5457.3 "Ancient Stone III" Ability { id: "A14D", source: "Repaired Lion" }
5457.3 "Ancient Aero III" #Ability { id: "A14C", source: "Repaired Lion" }
5459.9 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5459.9 "Sand Surge" #Ability { id: "A150", source: "Holy Sphere" }
5461.3 "Ancient Stone III" Ability { id: "A14D", source: "Repaired Lion" }
5461.3 "Ancient Aero III" #Ability { id: "A14C", source: "Repaired Lion" }
5463.9 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5463.9 "Sand Surge" #Ability { id: "A150", source: "Holy Sphere" }
5468.8 "Holy Blaze" Ability { id: "A151", source: "Repaired Lion" }
5478.6 "Scratch" Ability { id: "A155", source: "Repaired Lion" }
5491.5 "Radiant Wave" Ability { id: "A13F", source: "Repaired Lion" }
5493.6 "Ancient Holy" Ability { id: "A142", source: "Repaired Lion" }
5498.6 "Aetherial Exchange" Ability { id: "A140", source: "Repaired Lion" }
5499.6 "--wind spheres x2--" #Ability { id: "A13C", source: "Repaired Lion" }
5499.6 "--sand spheres x2--" #Ability { id: "A141", source: "Repaired Lion" }
5504.5 "--holy spheres x4--" #Ability { id: ["A1B3", "A144"], source: "Repaired Lion" }
5506.8 "--sync--" StartsUsing { id: "A148", source: "Repaired Lion" } jump "oc-eternal-watch-stone"
5506.8 "--sync--" StartsUsing { id: "A146", source: "Repaired Lion" } jump "oc-eternal-watch-aero"
5507.8 "Light Surge" Ability { id: "A14E", source: "Holy Sphere" }
5510.8 "Ancient Stone III/Ancient Aero III?" #Ability { id: ["A148", "A146"], source: "Repaired Lion" }
5606.8 label "oc-eternal-watch-stone"
5607.8 "Light Surge" Ability { id: "A14E", source: "Holy Sphere" }
5610.8 "Ancient Stone III" Ability { id: "A148", source: "Repaired Lion" } duration 1
5614.4 "Sand Surge" Ability { id: "A150", source: "Holy Sphere" }
5618.0 "Ancient Aero III" Ability { id: "A146", source: "Repaired Lion" } duration 1
5621.7 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5622.4 "--sync--" StartsUsing { id: "A151", source: "Repaired Lion" } jump "oc-eternal-watch-p1-end"
5626.4 "Holy Blaze" #Ability { id: "A151", source: "Repaired Lion" }
5705.9 label "oc-eternal-watch-aero"
5707.1 "Light Surge" Ability { id: "A14E", source: "Holy Sphere" }
5709.9 "Ancient Aero III" Ability { id: "A146", source: "Repaired Lion" } duration 1
5713.5 "Wind Surge" Ability { id: "A14F", source: "Holy Sphere" }
5717.1 "Ancient Stone III" Ability { id: "A148", source: "Repaired Lion" } duration 1
5720.8 "Sand Surge" Ability { id: "A150", source: "Holy Sphere" }
5721.4 label "oc-eternal-watch-p1-end"
5725.4 "Holy Blaze" Ability { id: "A151", source: "Repaired Lion" }
5735.2 "Scratch" Ability { id: "A155", source: "Repaired Lion" }
5742.5 "--sync--" StartsUsing { id: "A13F", source: "Repaired Lion" } forcejump "oc-eternal-watch-loop"
7000.0 "--sync--" ActorControl { command: "80000014", data0: "323" } window 100000,0
7100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
7118.6 "--sync--" StartsUsing { id: "A0B1", source: "Mythic Idol" } window 120,5
7123.6 "Mystic Heat" Ability { id: "A0B1", source: "Mythic Idol" }
7129.5 "--middle--"
7133.4 "Shifting Shape" Ability { id: "A0A6", source: "Mythic Idol" }
7135.5 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7136.5 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" }
7139.6 "--Bomb Mirror--" Ability { id: "A0A9", source: "Mythic Mirror" }
7145.6 "Shifting Shape" Ability { id: "A0A6", source: "Mythic Idol" }
7147.8 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7148.8 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" }
7149.1 "Big Burst" Ability { id: "A0AA", source: "Mythic Mirror" }
7151.9 "--Demon Mirror--" Ability { id: "A0A9", source: "Mythic Mirror" }
7157.9 "Shifting Shape" Ability { id: "A0A6", source: "Mythic Idol" }
7160.0 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7161.0 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" }
7161.4 "Death Ray" Ability { id: "A0AD", source: "Mythic Mirror" }
7164.2 "--Swords Mirror--" Ability { id: "A0A9", source: "Mythic Mirror" }
7173.8 "Steelstrike" Ability { id: "A0AB", source: "Mythic Mirror" }
7179.9 "--middle--"
7183.4 "Arcane Design" Ability { id: "A0AE", source: "Mythic Idol" }
7186.3 "--1--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7186.7 "--2--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7187.1 "--3--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7187.5 "--4--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7187.9 "--5--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7188.3 "--6--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7188.7 "--7--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7189.1 "--8--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7192.3 "Arcane Orb Spiral 1" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7192.7 "Arcane Orb Spiral 2" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7193.1 "Arcane Orb Spiral 3" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7193.5 "Arcane Orb Spiral 4" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7193.9 "Arcane Orb Spiral 5" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7194.3 "Arcane Orb Spiral 6" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7194.7 "Arcane Orb Spiral 7" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7195.1 "Arcane Orb Spiral 8" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7197.6 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" } window 5,5
7204.6 "Lots Cast" Ability { id: "A0B2", source: "Mythic Idol" } duration 0.8
7210.4 "Lots Cast (tankbusters)" Ability { id: "A0B3", source: "Mythic Idol" }
7211.4 "Lots Cast (spreads)" Ability { id: "A0B4", source: "Mythic Idol" }
7215.0 "Mystic Heat" Ability { id: "A0B1", source: "Mythic Idol" }
7218.1 "--middle--"
7218.6 label "oc-from-times-bygone-loop"
7221.6 "Shifting Shape" Ability { id: "A0A6", source: "Mythic Idol" }
7223.7 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7230.3 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7231.0 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7232.6 "--sync--" StartsUsing { id: "A0AA", source: "Mythic Mirror" } jump "oc-from-times-bygone-burst1"
7232.6 "--sync--" StartsUsing { id: "A0AD", source: "Mythic Mirror" } jump "oc-from-times-bygone-death1"
7236.9 "--sync--" #Ability { id: "A0A7", source: "Mythic Idol" }
7237.6 "--Mythic Mirror x2--" #Ability { id: "A0A9", source: "Mythic Mirror" }
7240.6 "Steelstrike" #Ability { id: "A0AB", source: "Mythic Mirror" }
7240.6 "Big Burst/Death Ray?" #Ability { id: ["A0AA", "A0AD"], source: "Mythic Mirror" }
7345.4 label "oc-from-times-bygone-death1"
7349.7 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7350.4 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7353.4 "Steelstrike" Ability { id: "A0AB", source: "Mythic Mirror" }
7353.4 "Death Ray" #Ability { id: "A0AD", source: "Mythic Mirror" }
7356.3 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7357.0 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7358.6 "--sync--" StartsUsing { id: "A0AA", source: "Mythic Mirror" } jump "oc-from-times-bygone-burst2"
7358.6 "--sync--" StartsUsing { id: "A0AD", source: "Mythic Mirror" } jump "oc-from-times-bygone-death2"
7360.0 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7360.0 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7362.9 "--sync--" #Ability { id: "A0A8", source: "Mythic Idol" }
7363.6 "--Mythic Mirror x2--" #Ability { id: "A0A9", source: "Mythic Mirror" }
7366.6 "Steelstrike" #Ability { id: "A0AB", source: "Mythic Mirror" }
7366.6 "Big Burst/Death Ray?" #Ability { id: ["A0AA", "A0AD"], source: "Mythic Mirror" }
7373.2 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7373.2 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7458.6 label "oc-from-times-bygone-death2"
7460.0 "Death Ray/Big Burst" Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7460.0 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7462.9 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" }
7463.6 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7466.6 "Steelstrike" Ability { id: "A0AB", source: "Mythic Mirror" }
7466.6 "Death Ray" #Ability { id: "A0AD", source: "Mythic Mirror" }
7473.2 "Death Ray/Big Burst" Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7473.2 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7474.1 "--sync--" StartsUsing { id: "A0B2", source: "Mythic Idol" } jump "oc-from-times-bygone-p1-end"
7479.1 "Lots Cast" #Ability { id: "A0B2", source: "Mythic Idol" } duration 0.8
7484.9 "Lots Cast (tankbusters)" #Ability { id: "A0B3", source: "Mythic Idol" }
7485.9 "Lots Cast (spreads)" #Ability { id: "A0B4", source: "Mythic Idol" }
7489.6 "Mystic Heat" #Ability { id: "A0B1", source: "Mythic Idol" }
7496.7 "Arcane Light" #Ability { id: "A0B5", source: "Mythic Idol" } duration 0.9
7558.6 label "oc-from-times-bygone-burst2"
7560.0 "Death Ray/Big Burst" Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7560.0 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7562.9 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" }
7563.6 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7566.6 "Steelstrike" Ability { id: "A0AB", source: "Mythic Mirror" }
7566.6 "Big Burst" #Ability { id: "A0AA", source: "Mythic Mirror" }
7573.2 "Death Ray/Big Burst" Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7573.2 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7574.1 "--sync--" StartsUsing { id: "A0B2", source: "Mythic Idol" } jump "oc-from-times-bygone-p1-end"
7579.1 "Lots Cast" #Ability { id: "A0B2", source: "Mythic Idol" } duration 0.8
7584.9 "Lots Cast (tankbusters)" #Ability { id: "A0B3", source: "Mythic Idol" }
7585.9 "Lots Cast (spreads)" #Ability { id: "A0B4", source: "Mythic Idol" }
7589.6 "Mystic Heat" #Ability { id: "A0B1", source: "Mythic Idol" }
7596.7 "Arcane Light" #Ability { id: "A0B5", source: "Mythic Idol" } duration 0.9
7632.6 label "oc-from-times-bygone-burst1"
7636.9 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7637.6 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7640.6 "Steelstrike" Ability { id: "A0AB", source: "Mythic Mirror" }
7640.6 "Big Burst" #Ability { id: "A0AA", source: "Mythic Mirror" }
7643.5 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7644.2 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7645.8 "--sync--" StartsUsing { id: "A0AA", source: "Mythic Mirror" } jump "oc-from-times-bygone-burst2"
7645.8 "--sync--" StartsUsing { id: "A0AD", source: "Mythic Mirror" } jump "oc-from-times-bygone-death2"
7647.2 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7647.2 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7650.1 "--sync--" #Ability { id: "A0A8", source: "Mythic Idol" }
7650.8 "--Mythic Mirror x2--" #Ability { id: "A0A9", source: "Mythic Mirror" }
7653.8 "Death Ray/Big Burst?" #Ability { id: ["A0AA", "A0AD"], source: "Mythic Mirror" }
7653.8 "Steelstrike" #Ability { id: "A0AB", source: "Mythic Mirror" }
7660.4 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7660.4 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7661.3 label "oc-from-times-bygone-p1-end"
7666.3 "Lots Cast" Ability { id: "A0B2", source: "Mythic Idol" } duration 0.8
7672.1 "Lots Cast (tankbusters)" Ability { id: "A0B3", source: "Mythic Idol" }
7673.1 "Lots Cast (spreads)" Ability { id: "A0B4", source: "Mythic Idol" }
7676.8 "Mystic Heat" Ability { id: "A0B1", source: "Mythic Idol" }
7683.9 "Arcane Light" Ability { id: "A0B5", source: "Mythic Idol" } duration 0.9
7693.7 "--middle--"
7697.2 "Arcane Design" Ability { id: "A0AE", source: "Mythic Idol" }
7700.1 "--1--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7700.5 "--2--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7700.9 "--3--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7701.3 "--4--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7701.7 "--5--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7702.1 "--6--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7702.5 "--7--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7702.9 "--8--" #Ability { id: "A0AF", source: "Mythic Idol" } duration 0.5
7705.7 "--sync--" Ability { id: "A0A7", source: "Mythic Idol" }
7706.0 "Arcane Orb Spiral 1" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7706.4 "Arcane Orb Spiral 2" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7706.8 "Arcane Orb Spiral 3" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7707.2 "Arcane Orb Spiral 4" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7707.6 "Arcane Orb Spiral 5" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7708.0 "Arcane Orb Spiral 6" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7708.2 "--Mythic Mirror x2--" Ability { id: "A0A9", source: "Mythic Mirror" }
7708.3 "Arcane Orb Spiral 7" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7708.7 "Arcane Orb Spiral 8" #Ability { id: "A0B0", source: "Mythic Idol" } duration 0.5
7708.9 "--sync--" StartsUsing { id: "A0AB", source: "Mythic Mirror" } jump "oc-from-times-bygone-steelstrike"
7709.2 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" } jump "oc-from-times-bygone-no-steelstrike"
7716.9 "Death Ray + Big Burst?" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7716.9 "Steelstrike + Death Ray?" #Ability { id: "A0AB", source: "Mythic Mirror" }
7716.9 "Steelstrike + Big Burst?" #Ability { id: "A0AB", source: "Mythic Mirror" }
7725.3 "Arcane Light" #Ability { id: "A0B5", source: "Mythic Idol" } duration 0.9
7730.9 "--middle--"
7734.4 "Shifting Shape" #Ability { id: "A0A6", source: "Mythic Idol" }
7736.5 "--sync--" #Ability { id: "A0A7", source: "Mythic Idol" }
7743.1 "--sync--" #Ability { id: "A0A7", source: "Mythic Idol" }
7743.8 "--Mythic Mirror x2--" #Ability { id: "A0A9", source: "Mythic Mirror" }
7809.2 label "oc-from-times-bygone-no-steelstrike"
7816.9 "Death Ray/Big Burst" Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7816.9 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7820.3 "--sync--" StartsUsing { id: "A0B5", source: "Mythic Idol" } jump "oc-from-times-bygone-pre-loop"
7825.3 "Arcane Light" #Ability { id: "A0B5", source: "Mythic Idol" } duration 0.9
7830.9 "--middle--"
7834.4 "Shifting Shape" #Ability { id: "A0A6", source: "Mythic Idol" }
7836.5 "--sync--" #Ability { id: "A0A7", source: "Mythic Idol" }
7843.1 "--sync--" #Ability { id: "A0A7", source: "Mythic Idol" }
7843.8 "--Mythic Mirror x2--" #Ability { id: "A0A9", source: "Mythic Mirror" }
7908.9 label "oc-from-times-bygone-steelstrike"
7909.2 "--sync--" Ability { id: "A0A8", source: "Mythic Idol" }
7916.9 "Steelstrike" Ability { id: "A0AB", source: "Mythic Mirror" }
7916.9 "Death Ray/Big Burst" #Ability { id: ["A0AD", "A0AA"], source: "Mythic Mirror" }
7920.3 label "oc-from-times-bygone-pre-loop"
7925.3 "Arcane Light" Ability { id: "A0B5", source: "Mythic Idol" } duration 0.9
7930.9 "--middle--"
7931.4 "--sync--" StartsUsing { id: "A0A6", source: "Mythic Idol" } forcejump "oc-from-times-bygone-loop"
8000.0 "--sync--" ActorControl { command: "80000014", data0: "327" } window 100000,0
8100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
8117.4 "--sync--" StartsUsing { id: "A0E5", source: "Neo Garula" } window 120,5
8122.4 "Squash" Ability { id: "A0E5", source: "Neo Garula" }
8128.7 "--middle--"
8128.7 "--sync--" StartsUsing { id: "A0DF", source: "Neo Garula" } window 5,5 jump "oc-noise-complaint-crossing1-cards"
8128.7 "--sync--" StartsUsing { id: "A0DE", source: "Neo Garula" } window 5,5 jump "oc-noise-complaint-crossing1-intercards"
8132.2 "Lightning Crossing (Cards/Intercards?)" #Ability { id: ["A0DF", "A0DE"], source: "Neo Garula" }
8141.5 "Heave" #Ability { id: "A8FE", source: "Neo Garula" }
8150.9 "Heave" #Ability { id: "A8FE", source: "Neo Garula" }
8156.0 "--middle--" #StartsUsing { id: "A0E4", source: "Neo Garula" } window 5,5
8161.0 "Agitated Groan" #Ability { id: "A0E4", source: "Neo Garula" } duration 0.9
8177.1 "Rushing Rumble" #Ability { id: "A0D7", source: "Neo Garula" }
8228.7 label "oc-noise-complaint-crossing1-cards"
8232.2 "Lightning Crossing (Cards)" Ability { id: "A0DF", source: "Neo Garula" }
8237.5 "--sync--" StartsUsing { id: "A8FE", source: "Neo Garula" } jump "oc-noise-compliant-crossingl-end"
8241.5 "Heave" #Ability { id: "A8FE", source: "Neo Garula" }
8250.9 "Heave" #Ability { id: "A8FE", source: "Neo Garula" }
8256.0 "--middle--" #StartsUsing { id: "A0E4", source: "Neo Garula" } window 5,5
8261.0 "Agitated Groan" #Ability { id: "A0E4", source: "Neo Garula" } duration 0.9
8277.1 "Rushing Rumble" #Ability { id: "A0D7", source: "Neo Garula" }
8328.7 label "oc-noise-complaint-crossing1-intercards"
8332.2 "Lightning Crossing (Intercards)" Ability { id: "A0DE", source: "Neo Garula" }
8337.5 label "oc-noise-compliant-crossingl-end"
8341.5 "Heave" Ability { id: "A8FE", source: "Neo Garula" }
8350.9 "Heave" Ability { id: "A8FE", source: "Neo Garula" }
8356.0 "--middle--" StartsUsing { id: "A0E4", source: "Neo Garula" } window 5,5
8361.0 "Agitated Groan" Ability { id: "A0E4", source: "Neo Garula" } duration 0.9
8377.1 "Rushing Rumble" Ability { id: "A0D7", source: "Neo Garula" }
8377.3 "Rush" #Ability { id: "A0DA", source: "Neo Garula" }
8378.0 "--sync--" Ability { id: "A0DD", source: "Chatterbird" }
8380.4 "Rumble" Ability { id: "A0DB", source: "Neo Garula" }
8381.5 "Lightning Crossing" Ability { id: "A7E8", source: "Neo Garula" }
8397.5 label "oc-noise-complaint-loop"
8397.5 "--middle--"
8402.5 "Agitated Groan" Ability { id: "A0E4", source: "Neo Garula" } duration 0.9
8410.6 "Birdserk Rush" Ability { id: "A0D8", source: "Neo Garula" }
8410.8 "Rush" #Ability { id: "A0DA", source: "Neo Garula" }
8415.0 "Heave" Ability { id: "A0DC", source: "Neo Garula" }
8426.6 "Squash" Ability { id: "A0E5", source: "Neo Garula" }
8436.3 "--middle--"
8441.3 "Lightning Charge" Ability { id: "A0E1", source: "Neo Garula" } window 5,5
8443.5 "--sync--" StartsUsing { id: "A0DF", source: "Neo Garula" } jump "oc-noise-complaint-crossing2-cards"
8443.5 "--sync--" StartsUsing { id: "A0DE", source: "Neo Garula" } jump "oc-noise-complaint-crossing2-intercards"
8447.0 "Lightning Crossing (Cards/Intercards?)" #Ability { id: ["A0DF", "A0DE"], source: "Neo Garula" }
8447.2 "Epicenter Shock 1" #Ability { id: "A0E2", source: "Neo Garula" }
8451.2 "Epicenter Shock 2" #Ability { id: "A0E2", source: "Neo Garula" }
8452.4 "Mammoth Bolt" #Ability { id: "A0E3", source: "Neo Garula" }
8455.1 "Lightning Crossing (Cards/Intercards?)" #Ability { id: "["A0DF", "A0DE"], source: "Neo Garula" }
8469.4 "--middle--" #StartsUsing { id: "A0E4", source: "Neo Garula" } window 5,5
8543.5 label "oc-noise-complaint-crossing2-cards"
8547.0 "Lightning Crossing (Cards)" Ability { id: "A0DF", source: "Neo Garula" }
8547.2 "Epicenter Shock 1" #Ability { id: "A0E2", source: "Neo Garula" }
8551.2 "Epicenter Shock 2" Ability { id: "A0E2", source: "Neo Garula" }
8551.6 "--sync--" StartsUsing { id: "A0DF", source: "Neo Garula" } jump "oc-noise-complaint-crossing3-cards"
8551.6 "--sync--" StartsUsing { id: "A0DE", source: "Neo Garula" } jump "oc-noise-complaint-crossing3-intercards"
8552.4 "Mammoth Bolt" #Ability { id: "A0E3", source: "Neo Garula" }
8555.1 "Lightning Crossing (Cards/Intercards?)" #Ability { id: ["A0DF", "A0DE"], source: "Neo Garula" }
8569.4 "--middle--" #StartsUsing { id: "A0E4", source: "Neo Garula" } window 5,5
8643.5 label "oc-noise-complaint-crossing2-intercards"
8647.0 "Lightning Crossing (Intercards)" Ability { id: "A0DE", source: "Neo Garula" }
8647.2 "Epicenter Shock 1" #Ability { id: "A0E2", source: "Neo Garula" }
8651.2 "Epicenter Shock 2" Ability { id: "A0E2", source: "Neo Garula" }
8651.6 "--sync--" StartsUsing { id: "A0DF", source: "Neo Garula" } jump "oc-noise-complaint-crossing3-cards"
8651.6 "--sync--" StartsUsing { id: "A0DE", source: "Neo Garula" } jump "oc-noise-complaint-crossing3-intercards"
8652.4 "Mammoth Bolt" #Ability { id: "A0E3", source: "Neo Garula" }
8655.1 "Lightning Crossing (Cards/Intercards?)" #Ability { id: ["A0DF", "A0DE"], source: "Neo Garula" }
8669.4 "--middle--" #StartsUsing { id: "A0E4", source: "Neo Garula" } window 5,5
8674.4 "Agitated Groan" #Ability { id: "A0E4", source: "Neo Garula" } duration 0.9
8683.5 "Rushing Rumble Rampage" #Ability { id: "A0D9", source: "Neo Garula" }
8751.6 label "oc-noise-complaint-crossing3-cards"
8752.4 "Mammoth Bolt" Ability { id: "A0E3", source: "Neo Garula" }
8755.1 "Lightning Crossing (Cards)" Ability { id: "A0DF", source: "Neo Garula" }
8769.4 "--middle--" StartsUsing { id: "A0E4", source: "Neo Garula" } window 5,5 jump "oc-noise-complaint-crossing3-end"
8774.4 "Agitated Groan" #Ability { id: "A0E4", source: "Neo Garula" } duration 0.9
8783.5 "Rushing Rumble Rampage" #Ability { id: "A0D9", source: "Neo Garula" }
8783.7 "Rush" #Ability { id: "A0DA", source: "Neo Garula" }
8784.4 "--sync--" #Ability { id: "A0DD", source: "Chatterbird" }
8786.8 "Rumble" #Ability { id: "A0DB", source: "Neo Garula" }
8851.6 label "oc-noise-complaint-crossing3-intercards"
8852.4 "Mammoth Bolt" Ability { id: "A0E3", source: "Neo Garula" }
8855.1 "Lightning Crossing (Intercards)" Ability { id: "A0DE", source: "Neo Garula" }
8869.4 "--middle--" StartsUsing { id: "A0E4", source: "Neo Garula" }
8869.4 label "oc-noise-complaint-crossing3-end"
8874.4 "Agitated Groan" Ability { id: "A0E4", source: "Neo Garula" } duration 0.9
8883.5 "Rushing Rumble Rampage" Ability { id: "A0D9", source: "Neo Garula" }
8883.7 "Rush" #Ability { id: "A0DA", source: "Neo Garula" }
8884.4 "--sync--" Ability { id: "A0DD", source: "Chatterbird" }
8886.8 "Rumble" Ability { id: "A0DB", source: "Neo Garula" }
8887.9 "Lightning Crossing" Ability { id: "A7E8", source: "Neo Garula" }
8890.9 "Rush" Ability { id: "A0DA", source: "Neo Garula" }
8891.6 "--sync--" Ability { id: "A0DD", source: "Chatterbird" }
8894.0 "Rumble" Ability { id: "A0DB", source: "Neo Garula" }
8895.1 "Lightning Crossing" Ability { id: "A7E8", source: "Neo Garula" }
8898.1 "Rush" Ability { id: "A0DA", source: "Neo Garula" }
8898.8 "--sync--" Ability { id: "A0DD", source: "Chatterbird" }
8901.2 "Rumble" Ability { id: "A0DB", source: "Neo Garula" }
8902.3 "Lightning Crossing" Ability { id: "A7E8", source: "Neo Garula" }
8915.6 "Squash" Ability { id: "A0E5", source: "Neo Garula" }
8931.8 "--middle--" StartsUsing { id: "A0E4", source: "Neo Garula" } forcejump "oc-noise-complaint-loop"
9000.0 "--sync--" ActorControl { command: "80000014", data0: "338" } window 100000,0
9100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
9119.0 "--sync--" StartsUsing { id: "A1C3", source: "Lion Rampant" } window 120,5
9125.0 "Fearsome Glint" Ability { id: "A1C3", source: "Lion Rampant" }
9135.2 "Augmentation of Beacons" Ability { id: "A1B9", source: "Lion Rampant" }
9153.0 "Aetherial Ray x4" Ability { id: "A1BA", source: "Lion Rampant" }
9166.0 "Aetherial Ray x4" Ability { id: "A1BA", source: "Lion Rampant" }
9170.6 "Fearsome Glint" Ability { id: "A1C3", source: "Lion Rampant" }
9178.7 "Shockwave (cast)" Ability { id: "A1C4", source: "Lion Rampant" }
9179.6 "Shockwave 1" #Ability { id: "A1C6", source: "Lion Rampant" }
9180.8 "Shockwave 2" #Ability { id: "A1C6", source: "Lion Rampant" }
9181.9 "Shockwave 3" #Ability { id: "A1C6", source: "Lion Rampant" }
9183.0 "Shockwave 4" #Ability { id: "A1C6", source: "Lion Rampant" }
9187.3 label "oc-on-the-hunt-loop"
9190.3 "Augmentation of Roundels" Ability { id: "A1BC", source: "Lion Rampant" }
9196.4 "Augmentation of Stones" Ability { id: "A1BD", source: "Lion Rampant" }
9202.5 "Augmentation of Beacons" Ability { id: "A1B9", source: "Lion Rampant" }
9211.6 "Falling Rock (cast)" Ability { id: "A1C1", source: "Lion Rampant" }
9216.5 "Falling Rock 1" #Ability { id: "A1C2", source: "Lion Rampant" }
9218.5 "Falling Rock 2" #Ability { id: "A1C2", source: "Lion Rampant" }
9220.5 "Falling Rock 3" #Ability { id: "A1C2", source: "Lion Rampant" }
9223.2 "Aetherial Ray x4" Ability { id: "A1BA", source: "Lion Rampant" }
9225.9 "Flatten x4 (No Crystal)" Ability { id: "A1C0", source: "Ochre Stone" }
9225.9 "Flatten x5 (Crystal)" #Ability { id: "A1BE", source: "Ochre Stone" }
9225.9 "Decompress x5" #Ability { id: "A1BF", source: "Ochre Stone" }
9236.0 "Augmentation of Beacons" Ability { id: "A1B9", source: "Lion Rampant" }
9248.3 "--Aetherial Ray x4?--" Ability { id: "A1BA", source: "Lion Rampant" } window 2,5 jump "oc-on-the-hunt-p1-ray"
9248.3 "--Bright Pulse x4?--" Ability { id: "A1BB", source: "Lion Rampant" } window 2,5 jump "oc-on-the-hunt-p1-pulse"
9251.3 "Bright Pulse x4/Aetherial Ray x4?" #Ability { id: ["A1BB", "A1BA"], source: "Lion Rampant" }
9261.2 "Aetherial Ray x4/Bright Pulse x4?" #Ability { id: ["A1BA", "A1BB"], source: "Lion Rampant" }
9264.2 "Bright Pulse x4/Aetherial Ray x4?" #Ability { id: ["A1BB", "A1BA"], source: "Lion Rampant" }
9270.5 "Fearsome Glint" #Ability { id: "A1C3", source: "Lion Rampant" }
9278.6 "Shockwave (cast)" #Ability { id: "A1C4", source: "Lion Rampant" }
9279.5 "Shockwave 1" #Ability { id: "A1C6", source: "Lion Rampant" }
9280.6 "Shockwave 2" #Ability { id: "A1C6", source: "Lion Rampant" }
9281.7 "Shockwave 3" #Ability { id: "A1C6", source: "Lion Rampant" }
9282.8 "Shockwave 4" #Ability { id: "A1C6", source: "Lion Rampant" }
9348.3 label "oc-on-the-hunt-p1-ray"
9351.3 "Bright Pulse x4" Ability { id: "A1BB", source: "Lion Rampant" }
9361.2 "Aetherial Ray x4" Ability { id: "A1BA", source: "Lion Rampant" } window 2,4
9364.2 "Bright Pulse x4" Ability { id: "A1BB", source: "Lion Rampant" }
9370.5 "Fearsome Glint" Ability { id: "A1C3", source: "Lion Rampant" }
9378.6 "Shockwave (cast)" Ability { id: "A1C4", source: "Lion Rampant" }
9379.5 "Shockwave 1" #Ability { id: "A1C6", source: "Lion Rampant" }
9380.6 "Shockwave 2" #Ability { id: "A1C6", source: "Lion Rampant" }
9381.7 "Shockwave 3" #Ability { id: "A1C6", source: "Lion Rampant" }
9382.8 "Shockwave 4" #Ability { id: "A1C6", source: "Lion Rampant" }
9393.1 "--sync--" StartsUsing { id: "A1BC", source: "Lion Rampant" } forcejump "oc-on-the-hunt-loop"
9553.0 label "oc-on-the-hunt-p1-pulse"
9556.0 "Aetherial Ray x4" Ability { id: "A1BA", source: "Lion Rampant" }
9568.9 "Bright Pulse x4" Ability { id: "A1BB", source: "Lion Rampant" } window 2,4
9571.9 "Aetherial Ray x4" Ability { id: "A1BA", source: "Lion Rampant" }
9578.3 "Fearsome Glint" Ability { id: "A1C3", source: "Lion Rampant" }
9586.4 "Shockwave (cast)" Ability { id: "A1C4", source: "Lion Rampant" }
9587.3 "Shockwave 1" #Ability { id: "A1C6", source: "Lion Rampant" }
9588.4 "Shockwave 2" #Ability { id: "A1C6", source: "Lion Rampant" }
9589.5 "Shockwave 3" #Ability { id: "A1C6", source: "Lion Rampant" }
9590.6 "Shockwave 4" #Ability { id: "A1C6", source: "Lion Rampant" }
9600.9 "--sync--" StartsUsing { id: "A1BC", source: "Lion Rampant" } forcejump "oc-on-the-hunt-loop"
10000.0 "--sync--" ActorControl { command: "80000014", data0: "320" } window 100000,0
10100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
10117.1 "--sync--" StartsUsing { id: "A0D2", source: "Mysterious Mindflayer" } window 120,5
10123.1 "Dark II" Ability { id: "A0D2", source: "Mysterious Mindflayer" }
10132.5 "Summon" Ability { id: "A0D0", source: "Mysterious Mindflayer" }
10138.6 "Mind Blast" Ability { id: "A0CF", source: "Mysterious Mindflayer" } duration 1
10148.7 "--forced move--" duration 6
10153.7 "Fire Trap" Ability { id: "A122", source: "Jesting Jackanapes" }
10153.7 "Blizzard Trap" #Ability { id: "A123", source: "Jesting Jackanapes" }
10159.1 "Summon" Ability { id: "A0D0", source: "Mysterious Mindflayer" }
10160.0 "--tentacles x6--" Ability { id: "A127", source: "Tentacle" }
10165.1 "Recharge" Ability { id: "A0D1", source: "Mysterious Mindflayer" }
10173.0 "Wallop x3 (Big)" Ability { id: "A129", source: "Tentacle" }
10173.0 "Wallop x3 (Small)" #Ability { id: "A128", source: "Tentacle" }
10178.2 "Void Thunder III" Ability { id: "A0D4", source: "Mysterious Mindflayer" }
10181.8 label "oc-scourge-of-the-mind-loop"
10184.8 "Summon" Ability { id: "A0D0", source: "Mysterious Mindflayer" }
10190.9 "Mind Blast" Ability { id: "A0CF", source: "Mysterious Mindflayer" } duration 1
10207.0 "Surprise Attack 1 x4" Ability { id: "A126", source: "Jesting Jackanapes" }
10210.0 "Surprise Attack 2 x4" Ability { id: "A126", source: "Jesting Jackanapes" }
10211.0 "Summon" Ability { id: "A0D0", source: "Mysterious Mindflayer" }
10211.5 "--forced move--" duration 6
10211.9 "--tentacles x6--" Ability { id: "A127", source: "Tentacle" }
10217.1 "Recharge" Ability { id: "A0D1", source: "Mysterious Mindflayer" }
10217.5 "Fire Trap x2" Ability { id: "A122", source: "Jesting Jackanapes" }
10217.5 "Blizzard Trap x2" #Ability { id: "A123", source: "Jesting Jackanapes" }
10224.9 "Wallop x3 (Big)" Ability { id: "A129", source: "Tentacle" }
10224.9 "Wallop x3 (Small)" #Ability { id: "A128", source: "Tentacle" }
10238.2 "Arcane Blast" Ability { id: "A0D3", source: "Mysterious Mindflayer" } duration 1
10249.5 "Summon" Ability { id: "A0D0", source: "Mysterious Mindflayer" }
10250.4 "--tentacles x6--" Ability { id: "A127", source: "Tentacle" }
10255.5 "Recharge" Ability { id: "A0D1", source: "Mysterious Mindflayer" }
10263.4 "Wallop x3 (Big)" Ability { id: "A129", source: "Tentacle" }
10263.4 "Wallop x3 (Small)" #Ability { id: "A128", source: "Tentacle" }
10263.7 "Summon" Ability { id: "A0D0", source: "Mysterious Mindflayer" }
10264.6 "--tentacles x6--" Ability { id: "A127", source: "Tentacle" }
10273.6 "Wallop x5 (Small)" Ability { id: "A162", source: "Tentacle" }
10284.9 "Dark II" Ability { id: "A0D2", source: "Mysterious Mindflayer" }
10292.1 "Void Thunder III" Ability { id: "A0D4", source: "Mysterious Mindflayer" }
10298.4 "--sync--" StartsUsing { id: "A0D0", source: "Mysterious Mindflayer" } forcejump "oc-scourge-of-the-mind-loop"
11000.0 "--sync--" ActorControl { command: "80000014", data0: "32E" } window 100000,0
11100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
11117.2 "--sync--" StartsUsing { id: "A2D9", source: "Nymian Petalodus" } window 120,5
11122.2 "Marine Mayhem" Ability { id: "A2D9", source: "Nymian Petalodus" }
11141.9 "Pelagic Cleaver 1" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11144.7 "--sync--" Ability { id: "A2DD", source: "Petalodus Progeny" }
11145.1 "Pelagic Cleaver 2" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11147.9 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11148.2 "Pelagic Cleaver 3" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11151.0 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11151.3 "Pelagic Cleaver 4" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11154.2 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11154.5 "Pelagic Cleaver 5" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11157.3 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11157.6 "Pelagic Cleaver 6" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11160.5 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11160.8 "Pelagic Cleaver 7" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11163.6 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11163.9 "Pelagic Cleaver 8" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11166.7 "--sync--" Ability { id: "A2DD", source: "Petalodus Progeny" }
11175.9 "--north--"
11179.4 "Dive" Ability { id: "A2CC", source: "Nymian Petalodus" }
11179.4 "--untargetable--"
11183.4 "--sync--" Ability { id: "A2D3", source: "Petalodus Progeny" }
11185.4 "--adds-targetable--"
11194.0 "Tidal Guillotine 1 (resurface)" Ability { id: "A2CD", source: "Nymian Petalodus" } duration 1
11196.7 "Tidal Guillotine 2 (across land)" Ability { id: "A88C", source: "Nymian Petalodus" } duration 0.8
11199.5 "Tidal Guillotine 3 (submerge)" Ability { id: "A2CF", source: "Nymian Petalodus" } duration 0.8
11211.4 "Tidal Guillotine 1 (resurface)" Ability { id: "A2CD", source: "Nymian Petalodus" } duration 1
11214.1 "Tidal Guillotine 2 (across land)" Ability { id: "A88C", source: "Nymian Petalodus" } duration 0.8
11216.9 "Tidal Guillotine 3 (submerge)" Ability { id: "A2CF", source: "Nymian Petalodus" } duration 0.8
11228.8 "Tidal Guillotine (resurface)" Ability { id: "A2CD", source: "Nymian Petalodus" } duration 1
11230.9 "--targetable--"
11237.0 label "oc-shark-attack-loop"
11242.0 "Open Water" Ability { id: "A2D6", source: "Nymian Petalodus" } duration 41.3
11258.8 "Pelagic Cleaver 1" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11261.6 "--sync--" Ability { id: "A2DD", source: "Petalodus Progeny" }
11262.0 "Pelagic Cleaver 2" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11264.8 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11265.1 "Pelagic Cleaver 3" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11267.9 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11268.2 "Pelagic Cleaver 4" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11271.0 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11271.3 "Pelagic Cleaver 5" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11274.1 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11274.4 "Pelagic Cleaver 6" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11277.2 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11277.5 "Pelagic Cleaver 7" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11280.3 "--sync--" #Ability { id: "A2DD", source: "Petalodus Progeny" }
11280.6 "Pelagic Cleaver 8" Ability { id: "A2D5", source: "Petalodus Progeny" } duration 0.8
11283.5 "--sync--" Ability { id: "A2DD", source: "Petalodus Progeny" }
11293.8 "Hydrocleave" Ability { id: "A88D", source: "Nymian Petalodus" }
11312.1 "Tidal Guillotine 1 (resurface)" Ability { id: "A2CE", source: "Petalodus Progeny" } duration 1
11314.8 "Tidal Guillotine 2 (across land)" Ability { id: "A88C", source: "Petalodus Progeny" } duration 0.8
11317.6 "Tidal Guillotine 3 (submerge)" Ability { id: "A2D0", source: "Petalodus Progeny" } duration 0.8
11321.4 "Hydrocleave" Ability { id: "A88D", source: "Nymian Petalodus" }
11329.5 "Tidal Guillotine 1 (resurface)" Ability { id: "A2CE", source: "Petalodus Progeny" } duration 1
11332.2 "Tidal Guillotine 2 (across land)" Ability { id: "A88C", source: "Petalodus Progeny" } duration 0.8
11334.9 "Tidal Guillotine 3 (submerge)" Ability { id: "A2D0", source: "Petalodus Progeny" } duration 0.8
11340.0 "Hydrocleave" Ability { id: "A88D", source: "Nymian Petalodus" }
11346.9 "Tidal Guillotine 1 (resurface)" Ability { id: "A2CE", source: "Petalodus Progeny" } duration 1
11349.6 "Tidal Guillotine 2 (across land)" Ability { id: "A88C", source: "Petalodus Progeny" } duration 0.8
11352.4 "Tidal Guillotine 3 (submerge)" Ability { id: "A2D0", source: "Petalodus Progeny" } duration 0.8
11358.8 "Hydrocleave" Ability { id: "A88D", source: "Nymian Petalodus" }
11370.9 "Marine Mayhem" Ability { id: "A2D9", source: "Nymian Petalodus" }
11379.0 "--sync--" StartsUsing { id: "A2D6", source: "Nymian Petalodus" } forcejump "oc-shark-attack-loop"
12000.0 "--sync--" ActorControl { command: "80000014", data0: "322" } window 100000,0
12100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
12243.1 "--sync--" AddedCombatant { name: "Black Chocobo" } window 130,2
12247.3 "--sync--" StartsUsing { id: "A0CB", source: "Black Chocobo" } window 135,20
12252.3 "Choco Beak" Ability { id: "A0CB", source: "Black Chocobo" }
12392.9 "--sync--" AddedCombatant { name: "Black Chocobo" } window 140,2
12397.6 "--sync--" StartsUsing { id: "A0CC", source: "Black Chocobo" } window 250,10
12402.6 label "black-regiment-malefeather-loop"
12402.6 "Choco Maelfeather" Ability { id: "A0CC", source: "Black Chocobo" }
12414.8 "Choco Maelfeather" Ability { id: "A0CC", source: "Black Chocobo" } forcejump "black-regiment-malefeather-loop"
12544.0 "--sync--" AddedCombatant { name: "Black Star" } window 445,2
12553.4 "--sync--" StartsUsing { id: "A0BB", source: "Black Star" } window 20,20
12560.4 "Choco Windstorm" Ability { id: "A0BB", source: "Black Star" }
12569.5 "Choco Cyclone" Ability { id: "A0BC", source: "Black Star" }
12589.2 "Choco Windstorm" Ability { id: "A0BB", source: "Black Star" }
12589.3 "Choco Beak" #Ability { id: "A0CB", source: "Black Chocobo" }
12603.9 "Choco Cyclone" Ability { id: "A0BC", source: "Black Star" }
12603.9 "Choco Maelfeather" #Ability { id: "A0CC", source: "Black Chocobo" }
12618.3 "Choco Slaughter" Ability { id: "A0BF", source: "Black Star" } duration 4.4
12619.4 "Choco Slaughter 1" #Ability { id: "A0C0", source: "Black Star" }
12620.5 "Choco Slaughter 2" #Ability { id: "A0C0", source: "Black Star" }
12621.4 "Choco Slaughter" Ability { id: "A0BF", source: "Black Star" } duration 4.4
12621.6 "Choco Slaughter 3" #Ability { id: "A0C0", source: "Black Star" }
12622.5 "Choco Slaughter 1" #Ability { id: "A0C0", source: "Black Star" }
12622.7 "Choco Slaughter 4" #Ability { id: "A0C0", source: "Black Star" }
12623.6 "Choco Slaughter 2" #Ability { id: "A0C0", source: "Black Star" }
12624.7 "Choco Slaughter 3" #Ability { id: "A0C0", source: "Black Star" }
12625.8 "Choco Slaughter 4" #Ability { id: "A0C0", source: "Black Star" }
12626.5 "Choco Doublades" Ability { id: "A0C1", source: "Black Star" }
12626.5 "Choco Blades" #Ability { id: "A0C3", source: "Black Star" }
12628.5 label "black-regiment-loop"
12628.5 "--middle--" Ability { id: "A0C2", source: "Black Star" }
12629.5 "Choco Blades" Ability { id: "A0C4", source: "Black Star" }
12631.5 "Choco Beak" Ability { id: "A0CB", source: "Black Chocobo" }
12633.5 "Choco Aero II" Ability { id: "A0CA", source: "Black Star" }
12651.5 "Choco Windstorm" Ability { id: "A0BB", source: "Black Star" }
12651.6 "Choco Beak" #Ability { id: "A0CB", source: "Black Chocobo" }
12660.6 "Choco Cyclone" Ability { id: "A0BC", source: "Black Star" }
12660.8 "Choco Maelfeather" #Ability { id: "A0CC", source: "Black Chocobo" }
12670.7 "Choco Aero II" #Ability { id: "A0CA", source: "Black Star" }
12672.7 "Choco Aero II" #Ability { id: "A0CA", source: "Black Star" }
12685.0 "Choco Windstorm" Ability { id: "A0BB", source: "Black Star" }
12685.1 "Choco Beak" #Ability { id: "A0CB", source: "Black Chocobo" }
12699.7 "Choco Cyclone" Ability { id: "A0BC", source: "Black Star" }
12699.7 "Choco Maelfeather" #Ability { id: "A0CC", source: "Black Chocobo" }
12714.4 "Choco Slaughter" Ability { id: "A0BF", source: "Black Star" } duration 4.4
12715.5 "Choco Slaughter 1" #Ability { id: "A0C0", source: "Black Star" }
12716.6 "Choco Slaughter 2" #Ability { id: "A0C0", source: "Black Star" }
12717.5 "Choco Slaughter" Ability { id: "A0BF", source: "Black Star" } duration 4.4
12717.7 "Choco Slaughter 3" #Ability { id: "A0C0", source: "Black Star" }
12718.6 "Choco Slaughter 1" #Ability { id: "A0C0", source: "Black Star" }
12718.8 "Choco Slaughter 4" #Ability { id: "A0C0", source: "Black Star" }
12719.7 "Choco Slaughter 2" #Ability { id: "A0C0", source: "Black Star" }
12720.8 "Choco Slaughter 3" #Ability { id: "A0C0", source: "Black Star" }
12721.9 "Choco Slaughter 4" #Ability { id: "A0C0", source: "Black Star" }
12722.6 "Choco Doublades" Ability { id: "A0C1", source: "Black Star" }
12722.6 "Choco Blades" #Ability { id: "A0C3", source: "Black Star" }
12724.6 "--middle--" Ability { id: "A0C2", source: "Black Star" } forcejump "black-regiment-loop"
13000.0 "--sync--" ActorControl { command: "80000014", data0: "348" } window 100000,0
13100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
13105.1 "--sync--" StartsUsing { id: "7845", source: "Crescent Berserker" } window 105,2
13111.1 "Boil Over" Ability { id: "7845", source: "Crescent Berserker" }
13124.0 "Scathing Sweep" Ability { id: "A6C3", source: "Crescent Berserker" }
13133.4 "Scathing Sweep" Ability { id: "A6C3", source: "Crescent Berserker" }
13145.1 "Channeled Rage" Ability { id: "7847", source: "Crescent Berserker" }
13158.3 "Hopping Mad (jump)" Ability { id: "91BA", source: "Crescent Berserker" }
13159.3 "Hopping Mad (out)" Ability { id: "91CB", source: "Crescent Berserker" }
13161.3 "Bedrock Uplift (in)" Ability { id: "93AF", source: "Crescent Berserker" }
13171.4 "Heightened Rage" Ability { id: "93B7", source: "Crescent Berserker" }
13185.5 "Hopping Mad (jump)" Ability { id: "7848", source: "Crescent Berserker" }
13186.5 "Hopping Mad (out)" Ability { id: "7898", source: "Crescent Berserker" }
13188.5 "Bedrock Uplift (in)" Ability { id: "93AD", source: "Crescent Berserker" }
13192.0 "Hopping Mad (jump)" Ability { id: "7896", source: "Crescent Berserker" }
13192.9 "Hopping Mad (out)" Ability { id: "7899", source: "Crescent Berserker" }
13194.9 "Bedrock Uplift (in)" Ability { id: "93AE", source: "Crescent Berserker" }
13198.9 "Hopping Mad (jump)" Ability { id: "7897", source: "Crescent Berserker" }
13199.7 "Hopping Mad (out)" Ability { id: "90B1", source: "Crescent Berserker" }
13201.7 "Bedrock Uplift (in)" Ability { id: "93AF", source: "Crescent Berserker" }
13214.4 label "scathing-sweep-loop"
13214.4 "White-hot Rage" Ability { id: "93A8", source: "Crescent Berserker" }
13222.4 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13223.7 "Scathing Sweep" Ability { id: "A6C3", source: "Crescent Berserker" }
13226.3 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13233.4 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13235.1 "Scathing Sweep" Ability { id: "A6C3", source: "Crescent Berserker" }
13237.4 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13244.9 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13246.5 "Scathing Sweep" Ability { id: "A6C3", source: "Crescent Berserker" }
13248.9 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13258.2 "Heightened Rage" Ability { id: "93B7", source: "Crescent Berserker" }
13268.4 "White-hot Rage" Ability { id: "93A8", source: "Crescent Berserker" }
13277.4 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13281.4 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13281.4 "Hopping Mad (jump)" Ability { id: "7848", source: "Crescent Berserker" }
13282.4 "Hopping Mad (out)" Ability { id: "7898", source: "Crescent Berserker" }
13284.4 "Bedrock Uplift (in)" Ability { id: "93AD", source: "Crescent Berserker" }
13287.2 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13287.7 "Hopping Mad (jump)" Ability { id: "7896", source: "Crescent Berserker" }
13288.6 "Hopping Mad (out)" Ability { id: "7899", source: "Crescent Berserker" }
13290.6 "Bedrock Uplift (in)" Ability { id: "93AE", source: "Crescent Berserker" }
13293.9 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13294.6 "Hopping Mad (jump)" Ability { id: "7897", source: "Crescent Berserker" }
13295.4 "Hopping Mad (out)" Ability { id: "90B1", source: "Crescent Berserker" }
13297.5 "Bedrock Uplift (in)" Ability { id: "93AF", source: "Crescent Berserker" }
13304.9 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13309.6 "Scathing Sweep" Ability { id: "A6C3", source: "Crescent Berserker" }
13311.9 "Heated Outburst" Ability { id: "93AC", source: "Crescent Berserker" }
13322.7 "Boil Over" Ability { id: "7845", source: "Crescent Berserker" }
13332.9 "White-hot Rage" Ability { id: "93A8", source: "Crescent Berserker" } forcejump "scathing-sweep-loop"
14000.0 "--sync--" ActorControl { command: "80000014", data0: "349" } window 100000,0
14100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
14105.1 "--sync--" StartsUsing { id: "A323", source: "Crystal Dragon" } window 105,2
14110.1 "Primal Roar" Ability { id: "A323", source: "Crystal Dragon" }
14116.3 "--sync--" StartsUsing { id: "A315", source: "Crystal Dragon" }
14119.3 "Fearsome Facet" Ability { id: "A315", source: "Crystal Dragon" }
14129.4 "Prismatic Wing (Lightning)" Ability { id: "A70E", source: "Draconic Double" }
14134.3 "Made Magic (Lightning)" Ability { id: "A710", source: "Draconic Double" }
14142.4 "--sync--" StartsUsing { id: "A315", source: "Crystal Dragon" }
14145.4 "Fearsome Facet" Ability { id: "A315", source: "Crystal Dragon" }
14155.5 "Prismatic Wing (Wind)" Ability { id: "A70F", source: "Draconic Double" }
14160.1 "Made Magic (Wind)" Ability { id: "A711", source: "Draconic Double" }
14172.2 "--sync--" StartsUsing { id: "A315", source: "Crystal Dragon" }
14175.2 "Fearsome Facet" Ability { id: "A315", source: "Crystal Dragon" }
14185.5 "Prismatic Wing" Ability { id: "A70[EF]", source: "Draconic Double" }
14187.5 "Crystal Mirror" Ability { id: "A31A", source: "Crystal Dragon" }
14190.3 "Made Magic" Ability { id: "A71[01]", source: "Draconic Double" }
14200.1 "Crystal Call" Ability { id: "A314", source: "Crystal Dragon" }
14204.3 "--sync--" StartsUsing { id: "A31B", source: "Crystal Dragon" }
14211.2 "Crystallized Energy (1)" Ability { id: "A6E8", source: "Crystal Dragon" }
14215.2 "Crystallized Energy (2)" Ability { id: "A31E", source: "Crystal Dragon" }
14228.3 "Primal Roar" Ability { id: "A323", source: "Crystal Dragon" }
14240.8 "Crystal Call" Ability { id: "A314", source: "Crystal Dragon" }
14244.0 label "crystallized-chaos-loop"
14244.0 "--sync--" StartsUsing { id: "A31C", source: "Crystal Dragon" } window 5,5
14254.0 "Crystallized Energy (1)" Ability { id: "A6EC", source: "Crystal Dragon" }
14258.0 "Crystallized Energy (2)" Ability { id: "A31E", source: "Crystal Dragon" }
14262.0 "Crystallized Energy (3)" Ability { id: "A31E", source: "Crystal Dragon" }
14275.1 "Primal Roar" Ability { id: "A323", source: "Crystal Dragon" } window 5,5
14287.6 "--sync--" StartsUsing { id: "A315", source: "Crystal Dragon" } window 5,5
14290.7 "Fearsome Facet" Ability { id: "A315", source: "Crystal Dragon" }
14300.8 "Prismatic Wing" Ability { id: "A70[EF]", source: "Draconic Double" }
14302.8 "Crystal Mirror" Ability { id: "A31A", source: "Crystal Dragon" }
14305.6 "Made Magic" Ability { id: "A71[01]", source: "Draconic Double" }
14307.4 "--sync--" StartsUsing { id: "A31C", source: "Crystal Dragon" } window 5,5
14317.4 "Crystallized Energy (1)" Ability { id: "A6EC", source: "Crystal Dragon" }
14321.4 "Crystallized Energy (2)" Ability { id: "A31E", source: "Crystal Dragon" }
14325.4 "Crystallized Energy (3)" Ability { id: "A31E", source: "Crystal Dragon" }
14341.5 "Primal Roar" Ability { id: "A323", source: "Crystal Dragon" } window 5,5
14354.9 "--sync--" StartsUsing { id: "A315", source: "Crystal Dragon" }
14358 "Fearsome Facet" Ability { id: "A315", source: "Crystal Dragon" }
14368.1 "Prismatic Wing" Ability { id: "A70[EF]", source: "Draconic Double" }
14370.1 "Crystal Mirror" Ability { id: "A31A", source: "Crystal Dragon" }
14372.7 "Made Magic" Ability { id: "A71[01]", source: "Draconic Double" }
14374.8 "--sync--" StartsUsing { id: "A31C", source: "Crystal Dragon" } window 5,5
14384.8 "Crystallized Energy (1)" Ability { id: "A6EC", source: "Crystal Dragon" }
14388.8 "Crystallized Energy (2)" Ability { id: "A31E", source: "Crystal Dragon" }
14392.8 "Crystallized Energy (3)" Ability { id: "A31E", source: "Crystal Dragon" }
14408.9 "Primal Roar" Ability { id: "A323", source: "Crystal Dragon" } window 5,5
14424.2 "--sync--" StartsUsing { id: "A315", source: "Crystal Dragon" }
14427.3 "Fearsome Facet" Ability { id: "A315", source: "Crystal Dragon" }
14437.4 "Prismatic Wing" Ability { id: "A70[EF]", source: "Draconic Double" }
14439.4 "Crystal Mirror" Ability { id: "A31A", source: "Crystal Dragon" }
14442 "Made Magic" Ability { id: "A71[01]", source: "Draconic Double" }
14443.9 "--sync--" StartsUsing { id: "A31C", source: "Crystal Dragon" } forcejump "crystallized-chaos-loop"
15000.0 "--sync--" ActorControl { command: "80000014", data0: "339" } window 100000,0
15100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
15117.0 "--sync--" StartsUsing { id: "A1C8", source: "Command Urn" } window 120,5
15120.0 "Summon" Ability { id: "A1C8", source: "Command Urn" }
15126.1 "Assail" Ability { id: "A1C9", source: "Command Urn" }
15133.0 "Stone Swell" Ability { id: "A1CC", source: "Vassal Vessel" }
15141.1 "Stone Swell" Ability { id: "A1CC", source: "Vassal Vessel" }
15149.2 "Stone Swell" #Ability { id: "A1CC", source: "Vassal Vessel" }
15149.2 "Assail" Ability { id: "A1C9", source: "Command Urn" }
15156.1 "Rockslide" Ability { id: "A1CD", source: "Vassal Vessel" }
15164.2 "Rockslide" Ability { id: "A1CD", source: "Vassal Vessel" }
15172.3 "Rockslide" Ability { id: "A1CD", source: "Vassal Vessel" }
15176.3 "Aetheric Burst" Ability { id: "A1D0", source: "Command Urn" }
15177.7 "--adds-targetable--"
15192.5 "Summon" Ability { id: "A1C8", source: "Command Urn" }
15197.7 "Assail" Ability { id: "A1C9", source: "Command Urn" }
15204.5 "Stone Swell" #Ability { id: "A1CC", source: "Vassal Vessel" }
15206.1 "Stone Swell" #Ability { id: "A1CC", source: "Vassal Vessel" }
15207.5 "Stone Swell" #Ability { id: "A1CC", source: "Vassal Vessel" }
15209.1 "Stone Swell" #Ability { id: "A1CC", source: "Vassal Vessel" }
15210.7 "Stone Swell" #Ability { id: "A1CC", source: "Vassal Vessel" }
15212.3 "Stone Swell" #Ability { id: "A1CC", source: "Vassal Vessel" }
15215.2 "Destruct" Ability { id: "A1CE", source: "Command Urn" }
15215.2 "--adds-targetable--"
15257.3 "Summon" Ability { id: "A1C8", source: "Command Urn" }
15262.4 label "oc-extreme-prejudice-loop"
15262.4 "Assail" Ability { id: "A1C9", source: "Command Urn" }
15269.3 "Rockslide/Stone Swell?" #Ability { id: ["9A2F", "9A2E"], source: "Vassal Vessel" }
15269.3 "--sync--" Ability { id: "9A2F", source: "Vassal Vessel" } jump "oc-extreme-prejudice-rockslide"
15269.3 "--sync--" Ability { id: "9A2E", source: "Vassal Vessel" } jump "oc-extreme-prejudice-stoneswell"
15269.3 "Rockslide/Stone Swell?" #Ability { id: ["9A2F", "92AE"], source: "Vassal Vessel" }
15274.3 "Stone Swell/Rockslide?" #Ability { id: ["9A2E", "9A2F"], source: "Vassal Vessel" }
15279.4 "Rockslide/Stone Swell?" #Ability { id: ["9A2F", "92AE"], source: "Vassal Vessel" }
15284.4 "Stone Swell/Rockslide?" #Ability { id: ["9A2E", "9A2F"], source: "Vassal Vessel" }
15289.5 "Rockslide/Stone Swell?" #Ability { id: ["9A2F", "92AE"], source: "Vassal Vessel" }
15294.5 "Stone Swell/Rockslide?" #Ability { id: ["9A2E", "9A2F"], source: "Vassal Vessel" }
15369.3 label "oc-extreme-prejudice-rockslide"
15369.3 "Rockslide" #Ability { id: "9A2F", source: "Vassal Vessel" }
15374.3 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15379.4 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15384.4 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15389.5 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15394.5 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15399.6 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15404.6 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15409.7 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15414.7 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15421.4 "Aetheric Burst" Ability { id: "A1D0", source: "Command Urn" }
15437.5 "Assail" Ability { id: "A1C9", source: "Command Urn" } forcejump "oc-extreme-prejudice-loop"
15594.6 label "oc-extreme-prejudice-stoneswell"
15594.6 "Stone Swell" #Ability { id: "9A2E", source: "Vassal Vessel" }
15599.6 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15604.7 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15609.7 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15614.8 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15619.8 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15624.9 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15629.9 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15635.0 "Stone Swell" Ability { id: "9A2E", source: "Vassal Vessel" }
15640.0 "Rockslide" Ability { id: "9A2F", source: "Vassal Vessel" }
15646.7 "Aetheric Burst" Ability { id: "A1D0", source: "Command Urn" }
15662.8 "Assail" Ability { id: "A1C9", source: "Command Urn" } forcejump "oc-extreme-prejudice-loop"
16000.0 "--sync--" ActorControl { command: "80000014", data0: "32A" } window 100000,0
16100.0 "--sync--" InCombat { inGameCombat: "1" } window 100,3
16119.1 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } window 120,5
16124.1 "Lamplight" Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
16137.4 "Dread Dive" Ability { id: "A1A4", source: "Hinkypunk" }
16144.8 "--Tell 1 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
16145.1 "--sync--" StartsUsing { id: "A1A1", source: "Hinkypunk" } jump "oc-flame-of-dusk-tutorial-crossing"
16145.1 "--sync--" StartsUsing { id: "A19E", source: "Hinkypunk" } jump "oc-flame-of-dusk-tutorial-nest"
16147.6 "--Tell 2--" #Ability { id: ["A1A1", "A19E"], source: "Hinkypunk" }
16150.4 "--Tell 3 (Blowout)--" #Ability { id: "A1A3", source: "Hinkypunk" }
16153.2 "--Tell 4--" #Ability { id: ["A19E", "A1A1"], source: "Hinkypunk" }
16154.4 "Molt" #Ability { id: "A198", source: "Hinkypunk" }
16155.4 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
16155.4 "--untargetable--"
16157.2 "--targetable--"
16160.4 "Blowout" #Ability { id: "A1A2", source: "Hinkypunk" }
16161.3 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
16245.1 label "oc-flame-of-dusk-tutorial-crossing"
16247.6 "--Tell 2 (Shades' Crossing)--" Ability { id: "A1A1", source: "Hinkypunk" }
16250.4 "--Tell 3 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
16253.2 "--Tell 4 (Shades' Nest)--" Ability { id: "A19E", source: "Hinkypunk" }
16254.4 "Molt" Ability { id: "A198", source: "Hinkypunk" }
16255.4 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16255.4 "--untargetable--"
16257.2 "--targetable--"
16260.4 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
16261.3 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
16261.6 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16261.6 "--untargetable--"
16263.5 "--targetable--"
16265.6 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
16266.8 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16266.8 "--untargetable--"
16268.7 "--targetable--"
16270.8 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
16271.7 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
16272.0 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16272.0 "--untargetable--"
16273.9 "--targetable--"
16276.0 "Shades' Nest" Ability { id: "A19D", source: "Hinkypunk" } duration 0.9
16277.2 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16277.2 "--untargetable--"
16279.1 "--targetable--"
16281.6 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } jump "oc-flame-of-dusk-loop"
16286.6 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
16294.9 "Dread Dive" #Ability { id: "A1A4", source: "Hinkypunk" }
16307.7 "Flock of Souls" #Ability { id: "A19A", source: "Hinkypunk" }
16308.7 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
16316.8 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
16319.6 "--Tell 2--" #Ability { id: ["A19E", "A1A1", "A1A3"], source: "Hinkypunk" }
16322.4 "--Tell 3--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
16325.2 "--Tell 4--" #Ability { id: ["A19E", "A1A1", "A1A3"], source: "Hinkypunk" }
16445.1 label "oc-flame-of-dusk-tutorial-nest"
16447.6 "--Tell 2 (Shades' Nest)--" Ability { id: "A19E", source: "Hinkypunk" }
16450.4 "--Tell 3 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
16453.2 "--Tell 4 (Shades' Crossing)--" Ability { id: "A1A1", source: "Hinkypunk" }
16454.4 "Molt" Ability { id: "A198", source: "Hinkypunk" }
16455.4 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16455.4 "--untargetable--"
16457.2 "--targetable--"
16460.4 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
16461.3 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
16461.6 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16461.6 "--untargetable--"
16463.5 "--targetable--"
16465.6 "Shades' Nest" Ability { id: "A19D", source: "Hinkypunk" } duration 0.9
16466.8 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16466.8 "--untargetable--"
16468.7 "--targetable--"
16470.8 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
16471.7 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
16472.0 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16472.0 "--untargetable--"
16473.9 "--targetable--"
16476.0 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
16477.2 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16477.2 "--untargetable--"
16479.1 "--targetable--"
16481.6 label "oc-flame-of-dusk-loop"
16486.6 "Lamplight" Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
16494.9 "Dread Dive" Ability { id: "A1A4", source: "Hinkypunk" }
16507.7 "Flock of Souls" Ability { id: "A19A", source: "Hinkypunk" }
16508.7 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16514.3 "--sync--" StartsUsing { id: "A1A3", source: "Hinkypunk" } jump "oc-flame-of-dusk-blowout1"
16514.3 "--sync--" StartsUsing { id: "A19E", source: "Hinkypunk" } jump "oc-flame-of-dusk-nest1"
16514.3 "--sync--" StartsUsing { id: "A1A1", source: "Hinkypunk" } jump "oc-flame-of-dusk-crossing1"
16516.8 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
16519.6 "--Tell 2--" #Ability { id: ["A19E", "A1A1", "A1A3"], source: "Hinkypunk" }
16522.4 "--Tell 3--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
16525.2 "--Tell 4--" #Ability { id: ["A19E", "A1A1", "A1A3"], source: "Hinkypunk" }
16526.3 "Molt" #Ability { id: "A199", source: "Hinkypunk" }
16527.3 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
16531.1 "Blowout/Shades' Nest/Shades' Crossing?" #Ability { id: ["A1A2", "A19D", "A1A0"], source: "Hinkypunk" } duration 0.9
16532.0 "--knockback?--" #Ability { id: "A1B5", source: "Hinkypunk" }
16534.2 "Shades' Nest/Shades' Crossing/Blowout?" #Ability { id: ["A19D", "A1A0", "A1A2"], source: "Hinkypunk" } duration 0.9
16537.2 "Shades' Nest (middle)" #Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
16614.3 label "oc-flame-of-dusk-blowout1"
16616.8 "--Tell 1 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
16619.6 "--Tell 2 (Shades' Nest)--" Ability { id: "A19E", source: "Hinkypunk" }
16622.4 "--Tell 3 (Shades' Crossing)--" Ability { id: "A1A1", source: "Hinkypunk" }
16625.2 "--Tell 4 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
16626.3 "Molt" Ability { id: "A199", source: "Hinkypunk" }
16627.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16631.1 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
16632.0 "--knockback--" Ability { id: "A1B5", source: "Hinkypunk" }
16634.2 "Shades' Nest" Ability { id: "A19D", source: "Hinkypunk" } duration 0.9
16637.2 "Shades' Nest (middle)" Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
16640.2 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16644.0 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
16645.6 "--sync--" StartsUsing { id: "A19F", source: "Hinkypunk" } jump "oc-flame-of-dusk-blowout-crossing"
16645.6 "--sync--" StartsUsing { id: "A19C", source: "Hinkypunk" } jump "oc-flame-of-dusk-blowout-nest"
16647.1 "Blowout" #Ability { id: "A1A2", source: "Hinkypunk" }
16648.0 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
16648.3 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
16650.6 "Shades' Crossing (Intercards)/Shades' Nest (middle)?" #Ability { id: ["A19F", "A19C"], source: "Hinkypunk" } duration 0.9
16659.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
16814.3 label "oc-flame-of-dusk-nest1"
16816.8 "--Tell 1 (Shades' Nest)--" Ability { id: "A19E", source: "Hinkypunk" }
16819.6 "--Tell 2 (Shades' Crossing)--" Ability { id: "A1A1", source: "Hinkypunk" }
16822.4 "--Tell 3 (Shades' Crossing)--" Ability { id: "A1A1", source: "Hinkypunk" }
16825.2 "--Tell 4 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
16826.3 "Molt" Ability { id: "A199", source: "Hinkypunk" }
16827.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16831.1 "Shades' Nest" Ability { id: "A19D", source: "Hinkypunk" }
16834.2 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
16837.2 "Shades' Nest (middle)" Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
16840.2 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
16844.0 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" }
16845.6 "--sync--" StartsUsing { id: "A19F", source: "Hinkypunk" } jump "oc-flame-of-dusk-blowout-crossing"
16845.6 "--sync--" StartsUsing { id: "A19C", source: "Hinkypunk" } jump "oc-flame-of-dusk-blowout-nest"
16847.1 "Blowout" #Ability { id: "A1A2", source: "Hinkypunk" }
16848.0 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
16848.3 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
16850.6 "Shades' Crossing (Intercards)/Shades' Nest (middle)?" #Ability { id: ["A19F", "A19C"], source: "Hinkypunk" } duration 0.9
16859.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17014.3 label "oc-flame-of-dusk-crossing1"
17016.8 "--Tell 1 (Shades' Crossing)--" Ability { id: "A1A1", source: "Hinkypunk" }
17019.6 "--Tell 2 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
17019.9 "--sync--" StartsUsing { id: "A1A3", source: "Hinkypunk" } jump "oc-flame-of-dusk-crossing1-blowout"
17019.9 "--sync--" StartsUsing { id: "A19E", source: "Hinkypunk" } jump "oc-flame-of-dusk-crossing1-nest"
17022.4 "--Tell 3--" #Ability { id: ["A1A3", "A19E"], source: "Hinkypunk" }
17025.2 "--Tell 4--" #Ability { id: ["A19E", "A1A1"], source: "Hinkypunk" }
17026.3 "Molt" #Ability { id: "A199", source: "Hinkypunk" }
17027.3 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17031.1 "Shades' Crossing" #Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
17034.2 "Blowout" #Ability { id: "A1A2", source: "Hinkypunk" }
17035.1 "--knockback--" #Ability { id: "A1B5", source: "Hinkypunk" }
17037.2 "Shades' Nest (middle)" #Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
17040.2 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17044.0 "Blowout/Shades' Nest?" #Ability { id: ["A1A2", "A19D"], source: "Hinkypunk" } duration 0.9
17044.9 "--knockback?--" #Ability { id: "A1B5", source: "Hinkypunk" }
17047.1 "Shades' Nest/Shades' Crossing?" #Ability { id: ["A19D", "A1A0"], source: "Hinkypunk" } duration 0.9
17048.3 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17119.9 label "oc-flame-of-dusk-crossing1-blowout"
17122.4 "--Tell 3 (Blowout)--" Ability { id: "A1A3", source: "Hinkypunk" }
17125.2 "--Tell 4 (Shades' Nest)--" Ability { id: "A19E", source: "Hinkypunk" }
17126.3 "Molt" Ability { id: "A199", source: "Hinkypunk" }
17127.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17131.1 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
17134.2 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
17135.1 "--knockback--" Ability { id: "A1B5", source: "Hinkypunk" }
17137.2 "Shades' Nest (middle)" Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
17140.2 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17144.0 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
17144.9 "--knockback--" Ability { id: "A1B5", source: "Hinkypunk" }
17145.6 "--sync--" StartsUsing { id: "A19F", source: "Hinkypunk" } jump "oc-flame-of-dusk-nest-crossing"
17145.6 "--sync--" StartsUsing { id: "A19C", source: "Hinkypunk" } jump "oc-flame-of-dusk-nest-nest"
17147.1 "Shades' Nest" #Ability { id: "A19D", source: "Hinkypunk" } duration 0.9
17148.3 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17150.6 "Shades' Crossing (Intercards)/Shades' Nest (middle)?" #Ability { id: ["A19F", "A19C"], source: "Hinkypunk" } duration 0.9
17159.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17219.9 label "oc-flame-of-dusk-crossing1-nest"
17222.4 "--Tell 3 (Shades' Nest)--" Ability { id: "A19E", source: "Hinkypunk" }
17225.2 "--Tell 4 (Shades' Crossing)--" Ability { id: "A1A1", source: "Hinkypunk" }
17226.3 "Molt" Ability { id: "A199", source: "Hinkypunk" }
17227.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17231.1 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
17234.2 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
17235.1 "--knockback--" Ability { id: "A1B5", source: "Hinkypunk" }
17237.2 "Shades' Nest (middle)" Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
17240.2 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17244.0 "Shades' Nest" Ability { id: "A19D", source: "Hinkypunk" } duration 0.9
17245.6 "--sync--" StartsUsing { id: "A19F", source: "Hinkypunk" } jump "oc-flame-of-dusk-crossing-crossing"
17245.6 "--sync--" StartsUsing { id: "A19C", source: "Hinkypunk" } jump "oc-flame-of-dusk-crossing-nest"
17247.1 "Shades' Crossing" #Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
17248.3 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17250.6 "Shades' Crossing (Intercards)/Shades' Nest (middle)?" #Ability { id: ["A19F", "A19C"], source: "Hinkypunk" } duration 0.9
17259.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17345.6 label "oc-flame-of-dusk-blowout-nest"
17347.1 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
17348.0 "--knockback--" Ability { id: "A1B5", source: "Hinkypunk" }
17348.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17350.6 "Shades' Nest (middle)" Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
17354.7 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } jump "oc-flame-of-dusk-end"
17359.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17367.9 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17376.2 "Dread Dive" #Ability { id: "A1A4", source: "Hinkypunk" }
17388.5 "Flock of Souls" #Ability { id: "A19A", source: "Hinkypunk" }
17389.5 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17397.6 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
17445.6 label "oc-flame-of-dusk-nest-nest"
17447.1 "Shades' Nest" Ability { id: "A19D", source: "Hinkypunk" } duration 0.9
17448.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17450.6 "Shades' Nest (middle)" Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
17454.7 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } jump "oc-flame-of-dusk-end"
17459.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17467.9 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17476.2 "Dread Dive" #Ability { id: "A1A4", source: "Hinkypunk" }
17488.5 "Flock of Souls" #Ability { id: "A19A", source: "Hinkypunk" }
17489.5 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17497.6 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
17545.6 label "oc-flame-of-dusk-crossing-nest"
17547.1 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
17548.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17550.6 "Shades' Nest (middle)" Ability { id: "A19C", source: "Hinkypunk" } duration 0.9
17554.7 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } jump "oc-flame-of-dusk-end"
17559.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17567.9 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17576.2 "Dread Dive" #Ability { id: "A1A4", source: "Hinkypunk" }
17588.5 "Flock of Souls" #Ability { id: "A19A", source: "Hinkypunk" }
17589.5 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17597.6 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
17645.6 label "oc-flame-of-dusk-blowout-crossing"
17647.1 "Blowout" Ability { id: "A1A2", source: "Hinkypunk" }
17648.0 "--knockback--" Ability { id: "A1B5", source: "Hinkypunk" }
17648.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17650.6 "Shades' Crossing (Intercards)" Ability { id: "A19F", source: "Hinkypunk" } duration 0.9
17654.7 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } jump "oc-flame-of-dusk-end"
17659.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17667.9 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17676.2 "Dread Dive" #Ability { id: "A1A4", source: "Hinkypunk" }
17688.5 "Flock of Souls" #Ability { id: "A19A", source: "Hinkypunk" }
17689.5 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17697.6 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
17745.6 label "oc-flame-of-dusk-nest-crossing"
17747.1 "Shades' Nest" Ability { id: "A19D", source: "Hinkypunk" } duration 0.9
17748.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17750.6 "Shades' Crossing (Intercards)" Ability { id: "A19F", source: "Hinkypunk" } duration 0.9
17754.7 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } jump "oc-flame-of-dusk-end"
17759.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17767.9 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17776.2 "Dread Dive" #Ability { id: "A1A4", source: "Hinkypunk" }
17788.5 "Flock of Souls" #Ability { id: "A19A", source: "Hinkypunk" }
17789.5 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17797.6 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
17845.6 label "oc-flame-of-dusk-crossing-crossing"
17847.1 "Shades' Crossing" Ability { id: "A1A0", source: "Hinkypunk" } duration 0.9
17848.3 "--sync--" Ability { id: "A19B", source: "Hinkypunk" }
17850.6 "Shades' Crossing (Intercards)" Ability { id: "A19F", source: "Hinkypunk" } duration 0.9
17854.7 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } jump "oc-flame-of-dusk-end"
17859.7 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17867.9 "Lamplight" #Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17876.2 "Dread Dive" #Ability { id: "A1A4", source: "Hinkypunk" }
17888.5 "Flock of Souls" #Ability { id: "A19A", source: "Hinkypunk" }
17889.5 "--sync--" #Ability { id: "A19B", source: "Hinkypunk" }
17897.6 "--Tell 1--" #Ability { id: ["A1A3", "A19E", "A1A1"], source: "Hinkypunk" }
17954.7 label "oc-flame-of-dusk-end"
17959.7 "Lamplight" Ability { id: "A1A5", source: "Hinkypunk" } duration 0.9
17962.9 "--sync--" StartsUsing { id: "A1A5", source: "Hinkypunk" } window 5,5 forcejump "oc-flame-of-dusk-loop"
20000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1450" } window 100000,0
20003.0 "--sync--" Ability { id: "A309", source: "Demon Tablet" }
20003.8 "--sync--" Ability { id: "A30A", source: "Demon Tablet" }
20004.1 "--sync--" StartsUsing { id: "A306", source: "Demon Tablet" } window 100,50
20009.1 "Demonic Dark II" Ability { id: "A306", source: "Demon Tablet" }
20025.2 "Ray of Dangers Near / Ray of Expulsion Afar" Ability { id: ["A2F3", "A2F4"], source: "Demon Tablet" }
20025.6 "Ray of Ignorance" Ability { id: "A2F5", source: "Demon Tablet" }
20025.6 "Landing" #Ability { id: "A354", source: "Demon Tablet" }
20038.3 "Ray of Dangers Near / Ray of Expulsion Afar" Ability { id: ["A2F3", "A2F4"], source: "Demon Tablet" }
20038.7 "Ray of Ignorance" Ability { id: "A2F5", source: "Demon Tablet" }
20038.7 "Landing" #Ability { id: "A354", source: "Demon Tablet" }
20052.8 "Occult Chisel" Ability { id: ["A307", "A308"], source: "Demon Tablet" }
20068.9 "Demonograph of Dangers Near / Demonograph of Expulsion Afar" Ability { id: ["A2F6", "A2F7"], source: "Demon Tablet" }
20069.3 "Landing" Ability { id: "A354", source: "Demon Tablet" }
20073.7 "Explosion" Ability { id: "A2F8", source: "Demon Tablet" }
20086.8 "Rotate Right / Rotate Left" Ability { id: ["A301", "A302"], source: "Demon Tablet" }
20087.7 "Rotation" Ability { id: ["A304", "A303"], source: "Demon Tablet" }
20099.0 "Rotate Right / Rotate Left" Ability { id: ["A301", "A302"], source: "Demon Tablet" }
20099.9 "Rotation" Ability { id: ["A304", "A303"], source: "Demon Tablet" }
20103.2 "Lacunate Stream" Ability { id: "A300", source: "Demon Tablet" }
20123.3 "Cometeor of Dangers Near / Cometeor of Expulsion Afar" Ability { id: ["A2E4", "A2E5"], source: "Demon Tablet" }
20123.7 "Landing" Ability { id: "A354", source: "Demon Tablet" }
20130.3 "Portentous Comet" Ability { id: ["A2E8", "A2E7"], source: "Demon Tablet" }
20137.3 "Portentous Cometeor" Ability { id: "A2E6", source: "Demon Tablet" }
20151.0 "Rotate Right / Rotate Left" Ability { id: ["A301", "A302"], source: "Demon Tablet" }
20151.9 "Rotation" Ability { id: ["A304", "A303"], source: "Demon Tablet" }
20163.2 "Rotate Right / Rotate Left" Ability { id: ["A301", "A302"], source: "Demon Tablet" }
20164.1 "Rotation" Ability { id: ["A304", "A303"], source: "Demon Tablet" }
20167.4 "Lacunate Stream" Ability { id: "A300", source: "Demon Tablet" }
20187.5 "Summon" Ability { id: "A30D", source: "Demon Tablet" }
20188.9 "--adds-targetable--"
20233.7 "Summon" Ability { id: "A2E9", source: "Demon Tablet" }
20239.7 "Demonography" Ability { id: "A2EE", source: "Demon Tablet" }
20251.7 "Gravity of Dangers Near / Gravity of Expulsion Afar" Ability { id: ["A2EA", "AA01"], source: "Demon Tablet" }
20252.1 "Landing" Ability { id: "A354", source: "Demon Tablet" }
20255.7 "Erase Gravity" Ability { id: "A2EB", source: "Demon Tablet" }
20261.4 "Explosion" Ability { id: ["A2F1", "A2EF"], source: "Demon Tablet" }
20265.7 "Restore Gravity" Ability { id: "A2EC", source: "Demon Tablet" }
20267.7 "Landing" Ability { id: "A2ED", source: "Demon Tablet" }
20281.8 "Rotate Right / Rotate Left" Ability { id: ["A301", "A302"], source: "Demon Tablet" }
20282.7 "Rotation" Ability { id: ["A304", "A303"], source: "Demon Tablet" }
20294.0 "Rotate Right / Rotate Left" Ability { id: ["A301", "A302"], source: "Demon Tablet" }
20294.8 "Rotation" Ability { id: ["A304", "A303"], source: "Demon Tablet" }
20298.1 "Lacunate Stream" Ability { id: "A300", source: "Demon Tablet" }
20318.2 "Cometeor of Dangers Near / Cometeor of Expulsion Afar" Ability { id: ["A2E4", "A2E5"], source: "Demon Tablet" }
20318.6 "Landing" Ability { id: "A354", source: "Demon Tablet" }
20325.2 "Portentous Comet" Ability { id: ["A2E8", "A2E7"], source: "Demon Tablet" }
20332.2 "Portentous Cometeor" Ability { id: "A2E6", source: "Demon Tablet" }
20347.8 "Ray of Dangers Near / Ray of Expulsion Afar" Ability { id: ["A2F3", "A2F4"], source: "Demon Tablet" }
20348.2 "Ray of Ignorance" Ability { id: "A2F5", source: "Demon Tablet" }
20348.2 "Landing" #Ability { id: "A354", source: "Demon Tablet" }
20362.3 "Occult Chisel" Ability { id: ["A307", "A308"], source: "Demon Tablet" }
20373.4 "Demonic Dark II" Ability { id: "A306", source: "Demon Tablet" }
20395.4 "End of History (Enrage)" Ability { id: "A30B", source: "Demon Tablet" }
20396.3 "End of History (Enrage)" Ability { id: "A355", source: "Demon Tablet" }
20397.6 "End of History (Enrage)" Ability { id: "A30C", source: "Demon Tablet" }
20397.6 label "oc-demon-tablet-enrage-loop"
20398.4 "End of History (Enrage)" Ability { id: "A355", source: "Demon Tablet" }
20399.6 "End of History (Enrage)" Ability { id: "A30C", source: "Demon Tablet" } jump "oc-demon-tablet-enrage-loop"
20400.4 "End of History (Enrage)" #Ability { id: "A355", source: "Demon Tablet" }
30000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1451" } window 100000,0
30008.2 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30010.5 "--sync--" StartsUsing { id: "A5FC", source: "Phobos" } window 100,50
30016.5 "Decisive Battle" Ability { id: "A5FC", source: "Phobos" }
30026.7 "Slice 'n' Dice" Ability { id: "A601", source: "Phobos" }
30031.9 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30039.7 "Three-Body Probl─" Ability { id: "A5B5", source: "Phobos" }
30040.8 "Three-Body Problem" Ability { id: "A9BD", source: "Nereid" }
30041.4 "Noisome Nuisance" Ability { id: "A637", source: "Phobos" }
30041.7 "--Nereid untargetable--"
30041.7 "--Triton untargetable--"
30053.7 "Primordial Chaos" Ability { id: "A5D9", source: "Phobos" }
30058.9 "Frozen Fallout" StartsUsing { id: "A5DD", source: "Phobos" } duration 10
30061.5 "Frozen Fallout Tell 1" Ability { id: "A5E0", source: "Phobos" }
30064.1 "Frozen Fallout Tell 2" Ability { id: "A5E0", source: "Triton" }
30066.5 "Frozen Fallout Tell 3" Ability { id: "A5E0", source: "Phobos" }
30068.9 "Frozen Fallout Tell 4" Ability { id: "A5E0", source: "Triton" }
30070.3 "Frozen Fallout 1" Ability { id: "A5E3", source: "Liquified Triton" }
30075.7 "Frozen Fallout 2" Ability { id: "A5E3", source: "Liquified Triton" }
30081.1 "Frozen Fallout 3" Ability { id: "A5E3", source: "Liquified Triton" }
30086.5 "Frozen Fallout 4" Ability { id: "A5E3", source: "Liquified Triton" }
30096.5 "Noxious Nova" Ability { id: "A5E6", source: "Phobos" }
30096.6 "--sync--" Ability { id: "A5BB", source: "Nereid" }
30100.7 "--Nereid targetable--"
30100.7 "--Triton targetable--"
30100.7 "--sync--" Ability { id: "A5BC", source: "Nereid" }
30102.7 "--sync--" Ability { id: "A5B4", source: "Nereid" }
30110.6 "Vengeful Blizzard III" Ability { id: "A5BE", source: "Nereid" }
30110.6 "Vengeful Fire III" #Ability { id: "A5BD", source: "Triton" }
30111.0 "--sync--" Ability { id: "A5BA", source: "Phobos" }
30115.2 "Excruciating Equilibrium" Ability { id: "A5F8", source: "Phobos" }
30120.6 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30127.6 "Delta Attack 1" Ability { id: "A5FD", source: "Phobos" }
30128.7 "Delta Attack 2" Ability { id: "A5FE", source: "Phobos" }
30129.9 "Delta Attack 3" Ability { id: "A5FE", source: "Phobos" }
30135.0 "Firestrike (marker)" Ability { id: "A604", source: "Phobos" }
30140.0 "Firestrike" Ability { id: "A603", source: "Phobos" }
30145.2 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30152.9 "Three-Body Probl─" Ability { id: "A5B5", source: "Nereid" }
30154.1 "Three-Body Problem" Ability { id: "A5B8", source: "Phobos" }
30154.7 "Icebound Buffoon" Ability { id: "A636", source: "Nereid" }
30155.0 "--Phobos untargetable--"
30155.0 "--Triton untargetable--"
30155.0 "--Snowballs targetable--"
30169.0 "Snowball Flight" Ability { id: "A5CE", source: "Nereid" }
30169.0 "Snow Boulder 1" #Ability { id: "A5D0", source: "Frozen Phobos" }
30171.5 "Snow Boulder 2" Ability { id: "A5D0", source: "Frozen Phobos" }
30174.0 "Snow Boulder 3" Ability { id: "A5D0", source: "Frozen Phobos" }
30179.0 "Chilling Collision" Ability { id: "A5B6", source: "Nereid" }
30180.1 "Chilling Collision (knockback)" Ability { id: "A5D4", source: "Nereid" }
30181.5 "Avalaunch" Ability { id: "A89A", source: "Frozen Phobos" }
30199.8 "To the Winds" Ability { id: "A5D5", source: "Nereid" }
30199.8 "--Snowballs untargetable--"
30199.8 "Self-destruct (Enrage)" #Ability { id: "A5D6", source: "Frozen Triton" }
30200.4 "Self-destruct (Enrage)" #Ability { id: "A5D8", source: "Frozen Triton" }
30204.1 "--Phobos targetable--"
30204.1 "--Triton targetable--"
30204.1 "--sync--" Ability { id: "A5BC", source: "Phobos" } window 100,0
30206.1 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30214.0 "Vengeful Bio III" Ability { id: "A5BF", source: "Phobos" }
30214.0 "Vengeful Fire III" #Ability { id: "A5BD", source: "Triton" }
30214.4 "--sync--" Ability { id: "A5BA", source: "Nereid" }
30218.6 "Excruciating Equilibrium" Ability { id: "A5F8", source: "Phobos" }
30223.7 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30231.0 "Delta Attack 1" Ability { id: "A5FD", source: "Phobos" }
30232.1 "Delta Attack 2" Ability { id: "A5FE", source: "Phobos" }
30233.2 "Delta Attack 3" Ability { id: "A5FE", source: "Phobos" }
30238.3 "Firestrike (marker)" Ability { id: "A607", source: "Phobos" }
30243.3 "Slice 'n' Strike" Ability { id: "A605", source: "Phobos" }
30244.5 "Firestrike" #Ability { id: "A606", source: "Phobos" }
30250.7 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30258.2 "Three-Body Probl─" Ability { id: "A5B5", source: "Triton" }
30259.4 "Three-Body Problem" Ability { id: "A5B7", source: "Phobos" }
30260.0 "Blazing Belligerent" Ability { id: "A635", source: "Triton" }
30260.2 "--Phobos untargetable--"
30260.2 "--Nereid untargetable--"
30274.1 "Elemental Impact 1" Ability { id: "A5C0", source: "Gaseous Phobos" }
30274.5 "Fire Spread 1" Ability { id: "A908", source: "Triton" }
30275.1 "--Fireballs targetable--"
30278.1 "Elemental Impact 2" Ability { id: "A5C1", source: "Gaseous Phobos" }
30278.7 "Fire Spread 2" Ability { id: "A908", source: "Triton" }
30282.3 "Elemental Impact 3" Ability { id: "A5C1", source: "Gaseous Phobos" }
30282.9 "Fire Spread 3" #Ability { id: "A908", source: "Triton" }
30287.5 "Geothermal Rupture" Ability { id: "A5C9", source: "Triton" }
30289.6 "Flame Thrower" Ability { id: "A5CC", source: "Triton" }
30290.6 "Geothermal Rupture 1" Ability { id: "A5CA", source: "Triton" }
30292.6 "Geothermal Rupture 2" Ability { id: "A5CA", source: "Triton" }
30294.6 "Geothermal Rupture 3" Ability { id: "A5CA", source: "Triton" }
30294.6 "Flame Thrower" #Ability { id: "A5CB", source: "Triton" }
30299.6 "Elemental Impact 1" Ability { id: "A5C2", source: "Gaseous Phobos" }
30300.0 "Fire Spread 1" Ability { id: "A908", source: "Triton" }
30303.7 "Elemental Impact 2" Ability { id: "A5C1", source: "Gaseous Phobos" }
30304.1 "Fire Spread 2" #Ability { id: "A908", source: "Triton" }
30307.8 "Elemental Impact 3" Ability { id: "A5C1", source: "Gaseous Phobos" }
30308.2 "Fire Spread 3" Ability { id: "A908", source: "Triton" }
30320.0 "To the Winds" Ability { id: "A5C5", source: "Triton" }
30320.0 "Self-destruct" #Ability { id: "A5C6", source: "Gaseous Phobos" }
30320.0 "Self-destruct" #Ability { id: "A5C6", source: "Gaseous Nereid" }
30320.0 "Self-destruct (Enrage)" #Ability { id: "A5C7", source: "Gaseous Nereid" }
30320.7 "Self-destruct (Enrage)" #Ability { id: "A5C8", source: "Triton" }
30324.2 "--Nereid targetable--"
30324.2 "--Phobos targetable--"
30324.2 "--sync--" Ability { id: "A5BC", source: "Phobos" } window 100,0
30326.2 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30334.1 "Vengeful Bio III" Ability { id: "A5BF", source: "Phobos" }
30334.1 "Vengeful Blizzard III" #Ability { id: "A5BE", source: "Nereid" }
30334.5 "--sync--" Ability { id: "A5BA", source: "Triton" }
30338.7 "Excruciating Equilibrium" Ability { id: "A5F8", source: "Phobos" }
30340.8 "--sync--" Ability { id: "A5B4", source: "Phobos" }
30357.9 "Six-Handed Fistfight" Ability { id: "A5E7", source: "Phobos" }
30357.9 "--Bosses untargetable--"
30359.4 "--Dead Stars targetable--"
30370.4 "Collateral Damage" Ability { id: "A5ED", source: "Dead Stars" } duration 11.5
30370.4 "Collateral Jets 1" #Ability { id: "A5F0", source: "Dead Stars" }
30372.3 "Collateral Jets 2" #Ability { id: "A5F0", source: "Dead Stars" }
30377.2 "Collateral Balls 1 x8" #Ability { id: "A5F2", source: "Triton" }
30378.0 "Collateral Balls 2 x8" #Ability { id: "A5F2", source: "Triton" }
30378.8 "Collateral Balls 3 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30379.6 "Collateral Balls 4 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30380.4 "Collateral Balls 5 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30381.2 "Collateral Balls 6 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30391.2 "Collateral Damage" Ability { id: "A5ED", source: "Dead Stars" } duration 11.5
30391.2 "Collateral Jets 1" #Ability { id: "A5F0", source: "Dead Stars" }
30392.9 "Collateral Jets 2" #Ability { id: "A5F0", source: "Dead Stars" }
30398.1 "Collateral Balls 1 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30399.0 "Collateral Balls 2 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30399.8 "Collateral Balls 3 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30400.7 "Collateral Balls 4 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30401.7 "Collateral Balls 5 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30402.7 "Collateral Balls 6 x8" #Ability { id: "A5F2", source: "Dead Stars" }
30417.4 "Fusion Burst (Enrage)" Ability { id: "A5F4", source: "Dead Stars" }
30417.4 "Fusion Burst (Enrage)" #Ability { id: "A5F5", source: "Dead Stars" }
30417.4 "--untargetable--"
30422.3 "Fusion Burst (Enrage)" Ability { id: "A641", source: "Dead Stars" }
30422.3 label "oc-dead-stars-enrage-loop"
30427.0 "Fusion Burst (Enrage)" Ability { id: "A641", source: "Dead Stars" } jump "oc-dead-stars-enrage-loop"
30600.0 "--sync--" StartsUsing { id: "A5F7", source: "Phobos" } window 600,2
30606.0 "Return (Clear)" Ability { id: "A5F7", source: "Phobos" }
40000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1454" } window 100000,0
40005.3 "--sync--" StartsUsing { id: "A441", source: "Trap" } window 20,5
40011.3 "Arcane Spear (side 1)" Ability { id: "A441", source: "Trap" }
40016.1 "Arcane Spear (side 2)" Ability { id: "A441", source: "Trap" }
40041.1 "Arcane Spear (side 1)" Ability { id: "A441", source: "Trap" }
40045.8 "Arcane Spear (side 2)" Ability { id: "A441", source: "Trap" }
40045.8 "--Burns (Section 1)--" Ability { id: "A43F", source: "Trap" }
40082.8 "--Burns (Section 2)--" Ability { id: "A43F", source: "Trap" }
40119.8 "--Burns (Section 3)--" Ability { id: "A43F", source: "Trap" }
40120.0 "--Burns (Section 4)--" Ability { id: "A43F", source: "Trap" }
40142.6 "--Burns (Section 5)--" Ability { id: "A43F", source: "Trap" }
40170.9 "--Burns (Final)--" Ability { id: "A43F", source: "Trap" }
40343.0 "--sync--" StartsUsing { id: ["A621", "A623", "A620", "A622"], source: ["Tower Progenitor", "Tower Progenitrix"] } window 350,20
40346.0 "Close Call to Detonate / Far Cry to Detonate" #Ability { id: ["A621", "A623", "A620", "A622"], source: ["Tower Progenitor", "Tower Progenitrix"] }
40363.2 "Arcane Spear" Ability { id: "A6F4", source: "Trap" }
40367.2 "Bombshell Drop" Ability { id: ["A626", "A627"], source: ["Tower Progenitrix", "Tower Progenitor"] }
40367.2 "--adds--"
40391.4 "Arcane Spear" Ability { id: "A6F4", source: "Trap" }
40391.4 label "oc-pronged-bridge-loop"
40391.4 "Close Call to Detonate / Far Cry to Detonate" #Ability { id: ["A621", "A623", "A620", "A622"], source: ["Tower Progenitor", "Tower Progenitrix"] }
40405.5 "Punishing Pounce" Ability { id: ["A628", "A629"], source: ["Tower Progenitrix", "Tower Progenitor"] }
40420.5 "Arcane Spear" Ability { id: "A6F4", source: "Trap" }
40421.5 "Bombshell Drop" Ability { id: ["A626", "A627"], source: ["Tower Progenitrix", "Tower Progenitor"] }
40421.5 "--adds--"
40449.7 "Arcane Spear" Ability { id: "A6F4", source: "Trap" } jump "oc-pronged-bridge-loop"
40449.7 "Close Call to Detonate / Far Cry to Detonate" #Ability { id: ["A621", "A623", "A620", "A622"], source: ["Tower Progenitor", "Tower Progenitrix"] }
40463.9 "Punishing Pounce" #Ability { id: ["A628", "A629"], source: ["Tower Progenitrix", "Tower Progenitor"] }
40478.9 "Arcane Spear" #Ability { id: "A6F4", source: "Trap" }
40479.9 "Bombshell Drop" #Ability { id: ["A626", "A627"], source: ["Tower Progenitrix", "Tower Progenitor"] }
40479.9 "--adds--"
50000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1452" } window 100000,0
50006.0 "--sync--" StartsUsing { id: "77F1", source: "Marble Dragon" } window 100,50
50011.0 "Imitation Star" Ability { id: "77F1", source: "Marble Dragon" } duration 1.9
50025.3 "Draconiform Motion" Ability { id: "77C1", source: "Marble Dragon" }
50030.4 "Imitation Rain" Ability { id: "7687", source: "Marble Dragon" }
50032.4 "--middle--" Ability { id: "756C", source: "Marble Dragon" }
50037.7 "Imitation Icicle" Ability { id: "756F", source: "Marble Dragon" }
50046.0 "Draconiform Motion" Ability { id: "77C1", source: "Marble Dragon" }
50046.4 "--Icicle Puddles--" Ability { id: "75E4", source: "Marble Dragon" }
50047.6 "Ball of Ice 1" #Ability { id: "A715", source: "Marble Dragon" }
50048.6 "Ball of Ice 2" #Ability { id: "A715", source: "Marble Dragon" }
50049.6 "Ball of Ice 3" #Ability { id: "A715", source: "Marble Dragon" }
50050.0 "--sync--" StartsUsing { id: "7614", source: "Marble Dragon" } jump "oc-md-p1+"
50050.6 "Ball of Ice 4" #Ability { id: "A715", source: "Marble Dragon" }
50051.0 "Imitation Blizzard 1 (circles + cross?)" Ability { id: "7602", source: "Marble Dragon" } jump "oc-md-p1o"
50052.0 "Imitation Blizzard 2 (circles + cross?)" #Ability { id: "7602", source: "Marble Dragon" }
50053.0 "Imitation Blizzard 3 (circles + cross?)" #Ability { id: "7614", source: "Marble Dragon" }
50054.0 "Imitation Blizzard 4 (circle)" #Ability { id: "7602", source: "Marble Dragon" }
50065.0 "Dread Deluge (castbar)" #Ability { id: "77E8", source: "Marble Dragon" }
50067.0 "Dread Deluge x6" #Ability { id: "77F0", source: "Marble Dragon" }
50072.1 "Imitation Rain" #Ability { id: "7687", source: "Marble Dragon" }
50150.0 label "oc-md-p1+"
50150.6 "Ball of Ice 4" #Ability { id: "A715", source: "Marble Dragon" }
50151.0 "Imitation Blizzard 1 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50152.0 "Imitation Blizzard 2 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50153.0 "Imitation Blizzard 3 (circles)" #Ability { id: "7602", source: "Marble Dragon" }
50154.0 "Imitation Blizzard 4 (circle)" #Ability { id: "7602", source: "Marble Dragon" }
50162.0 "--sync--" StartsUsing { id: "77E8", source: "Marble Dragon" } jump "oc-md-p1-end"
50165.0 "Dread Deluge (castbar)" #Ability { id: "77E8", source: "Marble Dragon" }
50167.0 "Dread Deluge x6" #Ability { id: "77F0", source: "Marble Dragon" }
50172.1 "Imitation Rain" #Ability { id: "7687", source: "Marble Dragon" }
50178.1 "Frigid Twister" #Ability { id: "7638", source: "Marble Dragon" }
50180.2 "--middle--" #Ability { id: "756C", source: "Marble Dragon" }
50183.0 "--twisters start--" #Ability { id: "76CF", source: "Marble Dragon" }
50251.0 label "oc-md-p1o"
50252.0 "Imitation Blizzard 2 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50253.0 "Imitation Blizzard 3 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50254.0 "Imitation Blizzard 4 (circle)" #Ability { id: "7602", source: "Marble Dragon" }
50262.0 label "oc-md-p1-end"
50265.0 "Dread Deluge (castbar)" Ability { id: "77E8", source: "Marble Dragon" }
50267.0 "Dread Deluge x6" #Ability { id: "77F0", source: "Marble Dragon" }
50272.1 "Imitation Rain" Ability { id: "7687", source: "Marble Dragon" }
50278.1 "Frigid Twister" Ability { id: "7638", source: "Marble Dragon" }
50280.2 "--middle--" Ability { id: "756C", source: "Marble Dragon" }
50283.0 "--twisters start--" #Ability { id: "76CF", source: "Marble Dragon" }
50286.3 "Draconiform Motion" Ability { id: "77C1", source: "Marble Dragon" }
50287.2 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
50289.5 "--sync--" StartsUsing { id: "7614", source: "Marble Dragon" } jump "oc-md-p2+"
50289.5 "--sync--" StartsUsing { id: "7602", source: "Marble Dragon" } jump "oc-md-p2o"
50290.5 "Imitation Blizzard (circles/cross?)" #Ability { id: ["7602", "7614"], source: "Marble Dragon" }
50389.4 label "oc-md-p2+"
50390.4 "Imitation Blizzard (cross)" Ability { id: "7614", source: "Marble Dragon" }
50390.8 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
50394.1 "Imitation Blizzard (circles)" Ability { id: "7602", source: "Marble Dragon" }
50394.4 "Ball of Ice" #Ability { id: "A715", source: "Marble Dragon" }
50397.7 "Imitation Blizzard (cross)" Ability { id: "7614", source: "Marble Dragon" } jump "oc-md-p2-end"
50402.4 "--twisters end--" #Ability { id: "76CF", source: "Marble Dragon" }
50404.2 "Dread Deluge (castbar)" #Ability { id: "77E8", source: "Marble Dragon" }
50406.2 "Dread Deluge x6" #Ability { id: "77F0", source: "Marble Dragon" }
50413.4 "--middle--" #Ability { id: "756C", source: "Marble Dragon" }
50589.5 label "oc-md-p2o"
50590.5 "Imitation Blizzard (circles)" Ability { id: "7602", source: "Marble Dragon" }
50590.9 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
50594.2 "Imitation Blizzard (circles + cross)" Ability { id: "7614", source: "Marble Dragon" }
50594.5 "Ball of Ice" #Ability { id: "A715", source: "Marble Dragon" }
50597.8 "Imitation Blizzard (circles)" Ability { id: "7602", source: "Marble Dragon" }
50597.8 label "oc-md-p2-end"
50602.4 "--twisters end--" #Ability { id: "76CF", source: "Marble Dragon" }
50604.2 "Dread Deluge (castbar)" Ability { id: "77E8", source: "Marble Dragon" }
50606.2 "Dread Deluge x6" #Ability { id: "77F0", source: "Marble Dragon" }
50613.4 "--middle--" Ability { id: "756C", source: "Marble Dragon" }
50620.3 "Withering Eternity" Ability { id: "76D3", source: "Marble Dragon" } window 620,5
50622.3 "Imitation Rain" Ability { id: "7687", source: "Marble Dragon" }
50622.3 "--untargetable--"
50622.3 "--ice golems--"
50625.1 "--dive spot--" Ability { id: "7795", source: "Marble Dragon" }
50634.3 "Frigid Dive" Ability { id: "7796", source: "Marble Dragon" }
50635.7 "--towers x2--" Ability { id: "A716", source: "Marble Dragon" }
50635.7 "Ball of Ice (center)" #Ability { id: "A715", source: "Marble Dragon" }
50639.3 "Imitation Blizzard (towers + cross)" Ability { id: "7615", source: "Marble Dragon" }
50639.7 "--towers x4--" Ability { id: "A716", source: "Marble Dragon" }
50643.3 "Imitation Blizzard (towers)" Ability { id: "7615", source: "Marble Dragon" }
50647.3 "Imitation Rain" Ability { id: "7687", source: "Marble Dragon" }
50649.3 "--dive spot--" Ability { id: "7795", source: "Marble Dragon" }
50658.5 "Frigid Dive" Ability { id: "7796", source: "Marble Dragon" }
50659.9 "--towers x2--" Ability { id: "A716", source: "Marble Dragon" }
50659.9 "Ball of Ice (center)" #Ability { id: "A715", source: "Marble Dragon" }
50663.5 "Imitation Blizzard (towers + cross)" Ability { id: "7615", source: "Marble Dragon" }
50663.9 "--towers x4--" Ability { id: "A716", source: "Marble Dragon" }
50667.5 "Imitation Blizzard (towers)" #Ability { id: "7615", source: "Marble Dragon" }
50670.3 "Frozen Heart" Ability { id: "93BF", source: "Ice Golem" }
50671.1 "--golems enrage--"
50671.5 "--sync--" Ability { id: "76D0", source: "Marble Dragon" }
50673.5 "--targetable--"
50674.1 "--ice sprites--"
50709.5 "Lifeless Legacy" Ability { id: "7798", source: "Marble Dragon" } duration 1.9
50723.7 "Wicked Water" Ability { id: "77E7", source: "Marble Dragon" } window 750,5
50725.8 "Imitation Rain" Ability { id: "7687", source: "Marble Dragon" }
50727.5 "--middle--" Ability { id: "756C", source: "Marble Dragon" }
50732.9 "Imitation Icicle" Ability { id: "756F", source: "Marble Dragon" }
50741.2 "Draconiform Motion" Ability { id: "77C1", source: "Marble Dragon" }
50741.6 "--Icicle Puddles--" Ability { id: "75E4", source: "Marble Dragon" }
50742.7 "Ball of Ice 1" #Ability { id: "A715", source: "Marble Dragon" }
50743.7 "Ball of Ice 2" #Ability { id: "A715", source: "Marble Dragon" }
50744.7 "Ball of Ice 3" #Ability { id: "A715", source: "Marble Dragon" }
50745.1 "--sync--" StartsUsing { id: "7614", source: "Marble Dragon" } jump "oc-md-p3+"
50745.7 "Ball of Ice 4" #Ability { id: "A715", source: "Marble Dragon" }
50746.1 "Imitation Blizzard 1 (circles + cross?)" Ability { id: "7602", source: "Marble Dragon" } jump "oc-md-p3o"
50747.1 "Imitation Blizzard 2 (circles + cross?)" #Ability { id: "7602", source: "Marble Dragon" }
50748.1 "Imitation Blizzard 3 (circles + cross?)" #Ability { id: "7614", source: "Marble Dragon" }
50749.1 "Imitation Blizzard 4 (circle)" #Ability { id: "7602", source: "Marble Dragon" }
50765.1 "Imitation Star" #Ability { id: "77F1", source: "Marble Dragon" } duration 2.9
50778.3 "Imitation Rain" #Ability { id: "7687", source: "Marble Dragon" }
50845.1 label "oc-md-p3+"
50845.7 "Ball of Ice 4" #Ability { id: "A715", source: "Marble Dragon" }
50846.1 "Imitation Blizzard 1 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50847.1 "Imitation Blizzard 2 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50848.1 "Imitation Blizzard 3 (circles)" #Ability { id: "7602", source: "Marble Dragon" }
50849.1 "Imitation Blizzard 4 (circle)" #Ability { id: "7602", source: "Marble Dragon" }
50860.1 "--sync--" StartsUsing { id: "77F1", source: "Marble Dragon" } jump "oc-md-p3-end"
50865.1 "Imitation Star" #Ability { id: "77F1", source: "Marble Dragon" } duration 2.9
50878.3 "Imitation Rain" #Ability { id: "7687", source: "Marble Dragon" }
50884.3 "Frigid Twister" #Ability { id: "7638", source: "Marble Dragon" }
50886.4 "--middle--" #Ability { id: "756C", source: "Marble Dragon" }
50889.2 "--twisters start--" #Ability { id: "76CF", source: "Marble Dragon" }
50892.5 "Draconiform Motion" #Ability { id: "77C1", source: "Marble Dragon" }
50946.1 label "oc-md-p3o"
50947.1 "Imitation Blizzard 2 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50948.1 "Imitation Blizzard 3 (circles + cross)" #Ability { id: "7614", source: "Marble Dragon" }
50949.1 "Imitation Blizzard 4 (circle)" #Ability { id: "7602", source: "Marble Dragon" }
50960.1 label "oc-md-p3-end"
50965.1 "Imitation Star" Ability { id: "77F1", source: "Marble Dragon" } duration 2.9
50978.3 "Imitation Rain" Ability { id: "7687", source: "Marble Dragon" }
50984.3 "Frigid Twister" Ability { id: "7638", source: "Marble Dragon" }
50986.4 "--middle--" Ability { id: "756C", source: "Marble Dragon" }
50989.2 "--twisters start--" #Ability { id: "76CF", source: "Marble Dragon" }
50992.5 "Draconiform Motion" Ability { id: "77C1", source: "Marble Dragon" }
50993.7 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
50996.3 "--sync--" StartsUsing { id: "7602", source: "Marble Dragon" } jump "oc-md-p4o"
50996.3 "--sync--" StartsUsing { id: "7614", source: "Marble Dragon" } jump "oc-md-p4+"
50997.3 "Imitation Blizzard (circles/crosses?)" #Ability { id: "7602", source: "Marble Dragon" }
51096.3 label "oc-md-p4+"
51096.7 "Imitation Blizzard (crosses)" Ability { id: "7614", source: "Marble Dragon" }
51097.1 "--towers x6--" Ability { id: "A716", source: "Marble Dragon" }
51100.4 "Imitation Blizzard (towers)" Ability { id: "7615", source: "Marble Dragon" }
51102.6 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
51105.9 "Imitation Blizzard (circles)" Ability { id: "7602", source: "Marble Dragon" }
51107.4 "--middle--" Ability { id: "756C", source: "Marble Dragon" }
51107.4 "Imitation Rain" #Ability { id: "7687", source: "Marble Dragon" }
51112.2 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
51113.3 "Draconiform Motion" Ability { id: "77C1", source: "Marble Dragon" }
51115.4 "Imitation Blizzard (circles)" Ability { id: "7602", source: "Marble Dragon" }
51115.8 "--towers x6--" Ability { id: "A716", source: "Marble Dragon" }
51119.1 "Imitation Blizzard (towers)" #Ability { id: "7615", source: "Marble Dragon" }
51121.3 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
51124.6 "Imitation Blizzard (crosses)" Ability { id: "7614", source: "Marble Dragon" }
51129.4 "--twisters end--" #Ability { id: "76CF", source: "Marble Dragon" }
51132.3 "--sync--" StartsUsing { id: "77F1", source: "Marble Dragon" } jump "oc-md-p4-end"
51137.3 "Imitation Star" #Ability { id: "77F1", source: "Marble Dragon" }
51148.4 "Dread Deluge" #Ability { id: "77E8", source: "Marble Dragon" }
51150.4 "Dread Deluge x6" #Ability { id: "77F0", source: "Marble Dragon" }
51182.5 "Lifeless Legacy (Enrage)" #Ability { id: "756D", source: "Marble Dragon" }
51295.7 label "oc-md-p4o"
51296.7 "Imitation Blizzard (circles)" Ability { id: "7602", source: "Marble Dragon" }
51297.1 "--towers x6--" Ability { id: "A716", source: "Marble Dragon" }
51300.4 "Imitation Blizzard (towers)" Ability { id: "7615", source: "Marble Dragon" }
51302.6 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
51305.9 "Imitation Blizzard (crosses)" #Ability { id: "7614", source: "Marble Dragon" }
51307.3 "--middle--" Ability { id: "756C", source: "Marble Dragon" }
51307.3 "Imitation Rain" #Ability { id: "7687", source: "Marble Dragon" }
51312.2 "Ball of Ice" Ability { id: "A715", source: "Marble Dragon" }
51313.0 "Draconiform Motion" Ability { id: "77C1", source: "Marble Dragon" }
51315.4 "Imitation Blizzard (cross)" Ability { id: "7614", source: "Marble Dragon" }
51315.8 "--towers x6--" Ability { id: "A716", source: "Marble Dragon" }
51319.1 "Imitation Blizzard (towers)" Ability { id: "7615", source: "Marble Dragon" }
51321.3 "Ball of Ice" #Ability { id: "A715", source: "Marble Dragon" }
51324.6 "Imitation Blizzard (circles)" #Ability { id: "7602", source: "Marble Dragon" }
51329.4 "--twisters end--" #Ability { id: "76CF", source: "Marble Dragon" }
51331.8 label "oc-md-p4-end"
51336.8 "Imitation Star" Ability { id: "77F1", source: "Marble Dragon" } duration 2.9
51347.9 "Dread Deluge (castbar)" Ability { id: "77E8", source: "Marble Dragon" }
51349.9 "Dread Deluge x6" #Ability { id: "77F0", source: "Marble Dragon" }
51382.0 "Lifeless Legacy (Enrage)" Ability { id: "756D", source: "Marble Dragon" }
51383.9 "Lifeless Legacy (Enrage)" Ability { id: "9ECD", source: "Marble Dragon" }
51386.7 "Lifeless Legacy (Enrage)" Ability { id: "756E", source: "Marble Dragon" }
51386.7 label "oc-marble-dragon-enrage-loop"
51391.4 "Lifeless Legacy (Enrage)" Ability { id: "756E", source: "Marble Dragon" } jump "oc-marble-dragon-enrage-loop"
60000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "1453" } window 100000,0
60010.1 "--sync--" StartsUsing { id: "A264", source: "Magitaur" } window 100,50
60014.3 "Unsealed Aura" Ability { id: "A264", source: "Magitaur" } duration 1
60030.3 "Unseal" Ability { id: ["A241", "A242"], source: "Magitaur" }
60044.9 "--middle--" Ability { id: "A1B7", source: "Magitaur" }
60051.1 "Assassin's Dagger (castbar)" Ability { id: "A260", source: "Magitaur" } duration 22
60051.4 "Assassin's Dagger 1" Ability { id: "A261", source: "Assassin's Dagger" }
60053.4 "Assassin's Dagger 1 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60055.4 "Assassin's Dagger 2" #Ability { id: "A262", source: "Assassin's Dagger" }
60057.4 "Assassin's Dagger 2 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60059.1 "--sync--" StartsUsing { id: "A247", source: "Magitaur" } jump "oc-magitaur-daggers-axe"
60059.1 "--sync--" StartsUsing { id: "A24B", source: "Magitaur" } jump "oc-magitaur-daggers-lance"
60059.4 "Assassin's Dagger 3" #Ability { id: "A262", source: "Assassin's Dagger" }
60061.4 "Assassin's Dagger 3 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60063.4 "Assassin's Dagger 4" #Ability { id: "A262", source: "Assassin's Dagger" }
60064.1 "Critical Axeblow / Critical Lanceblow?" #Ability { id: ["A247", "A24B"], source: "Magitaur" } duration 1.1
60065.4 "Assassin's Dagger 4 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60067.4 "Assassin's Dagger 5" #Ability { id: "A262", source: "Assassin's Dagger" }
60069.4 "Assassin's Dagger 5 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60071.4 "Assassin's Dagger 6" #Ability { id: "A262", source: "Assassin's Dagger" }
60073.4 "Assassin's Dagger 6 Returns" #Ability { id: "A263", source: "Assassin's Dagger" }
60074.4 "Critical Lanceblow / Critical Axeblow?" #Ability { id: ["A24B", "A247"], source: "Magitaur" } duration 1.1
60159.1 label "oc-magitaur-daggers-axe"
60159.4 "Assassin's Dagger 3" #Ability { id: "A262", source: "Assassin's Dagger" }
60161.4 "Assassin's Dagger 3 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60163.4 "Assassin's Dagger 4" #Ability { id: "A262", source: "Assassin's Dagger" }
60164.1 "Critical Axeblow" Ability { id: "A247", source: "Magitaur" } duration 1.1
60164.1 "--sync--" #Ability { id: "A24C", source: "Magitaur" } # Only after Lanceblow A24B
60165.4 "Assassin's Dagger 4 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60167.4 "Assassin's Dagger 5" #Ability { id: "A262", source: "Assassin's Dagger" }
60169.4 "Assassin's Dagger 5 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60171.4 "Assassin's Dagger 6" #Ability { id: "A262", source: "Assassin's Dagger" }
60173.4 "Assassin's Dagger 6 Returns" Ability { id: "A263", source: "Assassin's Dagger" }
60174.4 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" } duration 1.1
60174.4 "--sync--" #Ability { id: "A24C", source: "Magitaur" } # Only after Lanceblow A24B
60185.0 "Forked Fury" #Ability { id: "A265", source: "Magitaur" }
60195.0 "--middle--" #Ability { id: "A1B7", source: "Magitaur" }
60259.1 label "oc-magitaur-daggers-lance"
60259.4 "Assassin's Dagger 3" #Ability { id: "A262", source: "Assassin's Dagger" }
60261.4 "Assassin's Dagger 3 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60263.4 "Assassin's Dagger 4" #Ability { id: "A262", source: "Assassin's Dagger" }
60264.1 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" } duration 1.1
60264.1 "--sync--" #Ability { id: "A24C", source: "Magitaur" } # Only after Lanceblow A24B
60265.4 "Assassin's Dagger 4 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60267.4 "Assassin's Dagger 5" #Ability { id: "A262", source: "Assassin's Dagger" }
60269.4 "Assassin's Dagger 5 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60271.4 "Assassin's Dagger 6" #Ability { id: "A262", source: "Assassin's Dagger" }
60273.4 "Assassin's Dagger 6 Returns" Ability { id: "A263", source: "Assassin's Dagger" }
60274.4 "Critical Axeblow" Ability { id: "A247", source: "Magitaur" } duration 1.1
60285.0 "Forked Fury" Ability { id: "A265", source: "Magitaur" } duration 0.6 window 300,5
60295.0 "--middle--" Ability { id: "A1B7", source: "Magitaur" }
60315.4 "Aura Burst / Holy" Ability { id: ["A25A", "A25B"], source: "Magitaur" } duration 1
60329.5 "--middle--" Ability { id: "A1B7", source: "Magitaur" }
60336.2 "Sage's Staff" Ability { id: "A25E", source: "Magitaur" }
60339.1 "--sync--" StartsUsing { id: "A247", source: "Magitaur" } jump "oc-magitaur-staff-axe"
60339.1 "--sync--" StartsUsing { id: "A24B", source: "Magitaur" } jump "oc-magitaur-staff-lance"
60344.6 "Critical Axeblow / Critical Lanceblow?" #Ability { id: ["A247", "A24B"], source: "Magitaur" } duration 1.1
60344.6 "--sync--" #Ability { id: "A24C", source: "Magitaur" } # Only after Lanceblow A24B
60350.6 "Mana Expulsion" #Ability { id: "A25F", source: "Sage's Staff" }
60353.6 "Sage's Staff" #Ability { id: "A25E", source: "Magitaur" }
60361.8 "Critical Lanceblow / Critical Axeblow?" #Ability { id: ["A24B", "A247"], source: "Magitaur" } duration 1.1
60361.8 "--sync--" #Ability { id: "A24C", source: "Magitaur" } # Only after Lanceblow A24B
60368.0 "Mana Expulsion" #Ability { id: "A25F", source: "Sage's Staff" }
60372.0 "Unsealed Aura" #Ability { id: "A264", source: "Magitaur" } duration 1
60386.0 "Unseal" #Ability { id: "A241", source: "Magitaur" }
60439.1 label "oc-magitaur-staff-axe"
60444.6 "Critical Axeblow" Ability { id: "A247", source: "Magitaur" } duration 1.1
60450.6 "Mana Expulsion" Ability { id: "A25F", source: "Sage's Staff" }
60453.6 "Sage's Staff" Ability { id: "A25E", source: "Magitaur" }
60461.8 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" } duration 1.1 jump "oc-magitaur-staff-end"
60461.8 "--sync--" #Ability { id: "A24C", source: "Magitaur" } # Only after Lanceblow A24B
60468.0 "Mana Expulsion" #Ability { id: "A25F", source: "Sage's Staff" }
60472.0 "Unsealed Aura" #Ability { id: "A264", source: "Magitaur" } duration 1
60486.0 "Unseal" #Ability { id: "A241", source: "Magitaur" }
60498.6 "--middle--" #Ability { id: "A1B7", source: "Magitaur" }
60539.1 label "oc-magitaur-staff-lance"
60544.6 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" } duration 1.1
60544.6 "--sync--" #Ability { id: "A24C", source: "Magitaur" } # Only after Lanceblow A24B
60550.6 "Mana Expulsion" Ability { id: "A25F", source: "Sage's Staff" }
60553.6 "Sage's Staff" Ability { id: "A25E", source: "Magitaur" }
60561.8 "Critical Axeblow" Ability { id: "A247", source: "Magitaur" } duration 1.1
60561.8 label "oc-magitaur-staff-end"
60568.0 "Mana Expulsion" Ability { id: "A25F", source: "Sage's Staff" }
60572.0 "Unsealed Aura" Ability { id: "A264", source: "Magitaur" } duration 1
60586.0 "Unseal" Ability { id: "A241", source: "Magitaur" }
60598.6 "--middle--" Ability { id: "A1B7", source: "Magitaur" }
60605.0 "Rune Axe" Ability { id: "A24F", source: "Magitaur" }
60607.1 "--Big Rune Marker--" HeadMarker { id: "023D" }
60611.0 "--Small Rune Markers x3--" #HeadMarker { id: "0159" }
60615.1 "Big Ruinous Rune" #Ability { id: "A251", source: "Magitaur" }
60615.1 "Axeglow" Ability { id: "A254", source: "Magitaur" }
60618.9 "--Big Rune Marker--" HeadMarker { id: "023D" }
60618.9 "--Small Rune Markers x2--" #HeadMarker { id: "0159" }
60619.0 "Carving Rune" #Ability { id: "A252", source: "Magitaur" }
60619.0 "Small Ruinous Rune x3" #Ability { id: "A250", source: "Magitaur" }
60619.0 "Axeglow" Ability { id: "A253", source: "Magitaur" }
60620.2 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" }
60620.2 "--sync--" #Ability { id: "A24C", source: "Magitaur" }
60620.9 "Carving Rune" #Ability { id: "A252", source: "Magitaur" }
60622.9 "Carving Rune" #Ability { id: "A252", source: "Magitaur" }
60624.9 "Carving Rune" #Ability { id: "A252", source: "Magitaur" }
60626.9 "Big Ruinous Rune" #Ability { id: "A251", source: "Magitaur" }
60626.9 "Small Ruinous Rune x2" #Ability { id: "A250", source: "Magitaur" }
60626.9 "Axeglow" Ability { id: "A253", source: "Magitaur" }
60626.9 "Axeglow" #Ability { id: "A254", source: "Magitaur" }
60638.8 "Forked Fury" Ability { id: "A265", source: "Magitaur" } duration 0.6
60648.8 "--middle--" Ability { id: "A1B7", source: "Magitaur" }
60669.2 "Aura Burst / Holy" Ability { id: ["A25A", "A25B"], source: "Magitaur" } duration 1
60679.1 "Assassin's Dagger (castbar)" Ability { id: "A260", source: "Magitaur" } duration 22 window 10,5
60679.4 "Assassin's Dagger 1" Ability { id: "A261", source: "Assassin's Dagger" }
60681.4 "Assassin's Dagger 1 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60683.4 "Assassin's Dagger 2" #Ability { id: "A262", source: "Assassin's Dagger" }
60685.4 "Assassin's Dagger 2 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60687.4 "Assassin's Dagger 3" #Ability { id: "A262", source: "Assassin's Dagger" }
60689.4 "Assassin's Dagger 3 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60691.4 "Assassin's Dagger 4" #Ability { id: "A262", source: "Assassin's Dagger" }
60692.1 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" } duration 1.1
60692.1 "--sync--" #Ability { id: "A24C", source: "Magitaur" }
60693.3 "Assassin's Dagger 4 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60695.3 "Assassin's Dagger 5" #Ability { id: "A262", source: "Assassin's Dagger" }
60697.3 "Assassin's Dagger 5 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60699.3 "Assassin's Dagger 6" #Ability { id: "A262", source: "Assassin's Dagger" }
60701.3 "Assassin's Dagger 6 Returns" Ability { id: "A263", source: "Assassin's Dagger" }
60702.3 "Critical Axeblow" Ability { id: "A247", source: "Magitaur" } duration 1.1
60712.5 "Unseal" Ability { id: ["A241", "A242"], source: "Magitaur" }
60725.1 "--middle--" Ability { id: "A1B7", source: "Magitaur" }
60731.8 "Holy Lance" Ability { id: "A255", source: "Magitaur" }
60741.2 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" } duration 1.1
60741.2 "--sync--" #Ability { id: "A24C", source: "Magitaur" }
60745.9 "Lance 1" #Ability { id: "A256", source: "Luminous Lance" }
60747.9 "Lance 2" #Ability { id: "A256", source: "Luminous Lance" }
60749.9 "Holy IV" Ability { id: "A257", source: "Magitaur" }
60749.9 "Lance 3" #Ability { id: "A256", source: "Luminous Lance" }
60751.9 "Lance 4" #Ability { id: "A256", source: "Luminous Lance" }
60753.9 "Lance 5" #Ability { id: "A256", source: "Luminous Lance" }
60755.9 "Lance 6" #Ability { id: "A256", source: "Luminous Lance" }
60757.9 "Holy IV" Ability { id: "A257", source: "Magitaur" }
60757.9 "Lance 7" #Ability { id: "A256", source: "Luminous Lance" }
60759.9 "Lance 8" #Ability { id: "A256", source: "Luminous Lance" }
60761.9 "Lance 9" #Ability { id: "A256", source: "Luminous Lance" }
60763.9 "Lance 10" #Ability { id: "A256", source: "Luminous Lance" }
60765.9 "Holy IV" Ability { id: "A257", source: ["Magitaur", "Luminous Lance"] }
60765.9 "Lance 11" #Ability { id: "A256", source: "Luminous Lance" }
60767.9 "Lance 12" #Ability { id: "A256", source: "Luminous Lance" }
60769.7 "Critical Axeblow" Ability { id: "A247", source: "Magitaur" } duration 1.1
60779.0 "Unsealed Aura" Ability { id: "A264", source: "Magitaur" } duration 1
60788.4 "Forked Fury" Ability { id: "A265", source: "Magitaur" } duration 0.6
60798.4 "--middle--" Ability { id: "A1B7", source: "Magitaur" }
60819.0 "Aura Burst / Holy" Ability { id: ["A25A", "A25B"], source: "Magitaur" } duration 1
60828.8 "Assassin's Dagger (castbar)" Ability { id: "A260", source: "Magitaur" } duration 22
60829.1 "Assassin's Dagger 1" Ability { id: "A261", source: "Assassin's Dagger" }
60831.1 "Assassin's Dagger 1 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60833.1 "Assassin's Dagger 2" #Ability { id: "A262", source: "Assassin's Dagger" }
60835.1 "Assassin's Dagger 2 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60837.1 "Assassin's Dagger 3" #Ability { id: "A262", source: "Assassin's Dagger" }
60839.1 "Assassin's Dagger 3 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60841.1 "Assassin's Dagger 4" #Ability { id: "A262", source: "Assassin's Dagger" }
60841.8 "Critical Lanceblow" Ability { id: "A24B", source: "Magitaur" } duration 1.1
60841.8 "--sync--" #Ability { id: "A24C", source: "Magitaur" }
60843.0 "Assassin's Dagger 4 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60845.0 "Assassin's Dagger 5" #Ability { id: "A262", source: "Assassin's Dagger" }
60847.0 "Assassin's Dagger 5 Returns" #Ability { id: "A262", source: "Assassin's Dagger" }
60849.0 "Assassin's Dagger 6" #Ability { id: "A262", source: "Assassin's Dagger" }
60851.0 "Assassin's Dagger 6 Returns" Ability { id: "A263", source: "Assassin's Dagger" }
60852.0 "Critical Axeblow" Ability { id: "A247", source: "Magitaur" } duration 1.1
60879.4 "Unsealed Aura (Enrage)" Ability { id: "A267", source: "Magitaur" }
60880.3 "Unsealed Aura (Enrage)" Ability { id: "9BE8", source: "Magitaur" }
60883.4 "Unsealed Aura" Ability { id: "A268", source: "Magitaur" }
60883.4 label "oc-magitaur-enrage-loop"
60887.8 "Unsealed Aura" Ability { id: "A268", source: "Magitaur" } jump "oc-magitaur-enrage-loop"`);__add("07-dt/eureka/occult_crescent_south_horn.ts",occult_crescent_south_horn_default);})();
