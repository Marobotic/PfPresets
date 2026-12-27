(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/not_reached"],not_reached_default=m2.default,{UnreachableCode}=m2;var m3=__shared["resources/outputs"],outputs_default=m3.default,{}=m3;var m4=__shared["resources/overlay_plugin_api"],overlay_plugin_api_default=m4.default,{addOverlayListener,callOverlayHandler,dispatchOverlayEvent,init,removeOverlayListener,setOverlayHandlerOverride}=m4;var m5=__shared["resources/responses"],responses_default=m5.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m5;var m6=__shared["resources/zone_id"],zone_id_default=m6.default,{}=m6;var headmarker={mercifulArc:"00F3",burningChains:"00EE",earthshaker:"00ED",spitFlame1:"004F",spitFlame2:"0050",spitFlame3:"0051",spitFlame4:"0052",flare:"0057",reversal:"00FF",spiteSmite:"0017",wrath:"0100",foeSplitter:"00C6",thunder:"00A0",edictSuccess:"0088",edictFailure:"0089"},seekerCenterX=-.01531982,seekerCenterY=277.9735,avowedCenterX=-272,avowedCenterY=-82,tankBusterOnParty=(data,matches)=>matches.target===data.me?!0:data.role!=="healer"?!1:data.party.inParty(matches.target),getHeadmarkerId=(data,matches)=>{if(data.decOffset===void 0){if(data.firstUnknownHeadmarker===void 0)return"0000";data.decOffset=parseInt(matches.id,16)-parseInt(data.firstUnknownHeadmarker,16)}return`000${(parseInt(matches.id,16)-data.decOffset).toString(16).toUpperCase()}`.slice(-4)},triggerSet={id:"DelubrumReginaeSavage",zoneId:zone_id_default.DelubrumReginaeSavage,timelineFile:"delubrum_reginae_savage.txt",timelineTriggers:[{id:"DelubrumSav Seeker Baleful Comet",regex:/Baleful Comet 1/,beforeSeconds:8,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get in for comets",de:"Geh rein für Kometen",fr:"Entrez pour les comètes",ja:"中で避ける",cn:"中间躲避",ko:"중앙에서 운석 맞기",tc:"中間躲避"}}},{id:"DelubrumSav Avowed Glory Of Bozja",regex:/Glory Of Bozja(?! Enrage)/,beforeSeconds:8,preRun:data=>data.gloryOfBozjaCount=(data.gloryOfBozjaCount??0)+1,durationSeconds:8,suppressSeconds:1,alertText:(data,_matches,output)=>output.aoeNum({num:data.gloryOfBozjaCount}),outputStrings:{aoeNum:{en:"Big AOE + Bleed (#${num})",de:"Große AoE + Blutung (#${num})",fr:"Grosse AoE + Saignement (#${num})",ja:"全体攻撃 + 継続ダメージ (#${num})",cn:"高伤AoE + DoT (#${num})",ko:"쌘 광역 + 도트딜 (#${num})",tc:"高傷AOE + DoT (#${num})"}}},{id:"DelubrumSav Lord Vicious Swipe",regex:/Vicious Swipe/,beforeSeconds:5,suppressSeconds:1,response:Responses.knockback()},{id:"DelubrumSav Lord Thunderous Discharge",regex:/Thunderous Discharge/,beforeSeconds:7,suppressSeconds:1,response:Responses.aoe()},{id:"DelubrumSav Queen Empyrean Iniquity",regex:/Empyrean Iniquity/,beforeSeconds:9,durationSeconds:9,suppressSeconds:1,response:Responses.bigAoe("alert")},{id:"DelubrumSav Queen Gods Save The Queen",regex:/Gods Save The Queen$/,beforeSeconds:7,durationSeconds:5,suppressSeconds:1,response:Responses.aoe()}],triggers:[{id:"DelubrumSav Seeker Phase",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5AD3",capture:!1},run:data=>data.firstUnknownHeadmarker=headmarker.mercifulArc},{id:"DelubrumSav Seeker Verdant Tempest",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5AD3",capture:!1},response:Responses.aoe()},{id:"DelubrumSav Seeker Sword Cleanup",type:"StartsUsing",netRegex:{source:["Trinity Seeker","Seeker Avatar"],id:"5B61",capture:!1},run:data=>{delete data.seekerSwords,delete data.calledSeekerSwords,delete data.seekerFirstMercy}},{id:"DelubrumSav Seeker First Mercy",type:"Ability",netRegex:{source:["Trinity Seeker","Seeker Avatar"],id:"5B61"},run:(data,matches)=>data.seekerFirstMercy=matches},{id:"DelubrumSav Seeker Mercy Swords",type:"GainsEffect",netRegex:{target:["Trinity Seeker","Seeker Avatar"],effectId:"808"},condition:data=>!data.calledSeekerSwords,durationSeconds:10,alertText:(data,matches,output)=>{if(data.seekerSwords??(data.seekerSwords=[]),data.seekerSwords.push(matches.count.toUpperCase()),data.seekerSwords.length<=1||data.seekerSwords.length>=4)return;if(!data.seekerFirstMercy){console.error("Swords: missing first mercy");return}let posX=parseFloat(data.seekerFirstMercy.x)-seekerCenterX,posY=parseFloat(data.seekerFirstMercy.y)-seekerCenterY,isClone=Math.hypot(posX,posY)>10,pos=Math.round(2-2*Math.atan2(posX,posY)/Math.PI)%4,heading=Math.round(2-2*parseFloat(data.seekerFirstMercy.heading)/Math.PI)%4,cleaves=data.seekerSwords,rotateDir=dir=>(4+dir-(isClone?pos:0)+heading)%4;if(data.seekerSwords.length===2){let dir={north:0,east:1,south:2,west:3},cleavetoSafeZones={F7:[dir.south,dir.west],F8:[dir.west,dir.north],F9:[dir.east,dir.south],FA:[dir.north,dir.east]},cleave0=cleaves[0],cleave1=cleaves[1];if(cleave0===void 0||cleave1===void 0)throw new UnreachableCode;let first=cleavetoSafeZones[cleave0],second=cleavetoSafeZones[cleave1];if(first===void 0||second===void 0)throw new UnreachableCode;let intersect=first.filter(safe=>second.includes(safe));if(intersect.length===2){console.error(`Sword: weird intersect: ${JSON.stringify(data.seekerSwords)}`);return}if(intersect.length===0)return;let singleSafeZone=intersect[0];if(singleSafeZone===void 0)throw new UnreachableCode;let cardinal=rotateDir(singleSafeZone);if(isClone)return cardinal===dir.north?(data.calledSeekerSwords=!0,output.double({dir1:output.out(),dir2:output.in()})):cardinal===dir.south?(data.calledSeekerSwords=!0,output.double({dir1:output.in(),dir2:output.out()})):void 0;if(data.calledSeekerSwords=!0,cardinal===dir.north)return output.double({dir1:output.north(),dir2:output.south()});if(cardinal===dir.east)return output.double({dir1:output.east(),dir2:output.west()});if(cardinal===dir.south)return output.double({dir1:output.south(),dir2:output.north()});if(cardinal===dir.west)return output.double({dir1:output.west(),dir2:output.east()});data.calledSeekerSwords=!1;return}let finalCleaveList=["F7","F8","F9","FA"].filter(id=>!cleaves.includes(id)),finalCleave=finalCleaveList[0];if(finalCleave===void 0||finalCleaveList.length!==1){console.error(`Swords: bad intersection ${JSON.stringify(data.seekerSwords)}`);return}cleaves.push(finalCleave);let offsetDir={frontRight:0,backRight:1,backLeft:2,frontLeft:3},cleaveToOffsetDir={F7:offsetDir.frontRight,F8:offsetDir.backRight,FA:offsetDir.backLeft,F9:offsetDir.frontLeft},offsetCleaves=cleaves.map(id=>rotateDir(cleaveToOffsetDir[id]??0)),cloneOffsetCleaveToDirection={[offsetDir.frontRight]:output.in(),[offsetDir.backRight]:output.out(),[offsetDir.backLeft]:output.out(),[offsetDir.frontLeft]:output.in()},bossOffsetCleaveToDirection={[offsetDir.frontRight]:output.dirSW(),[offsetDir.backRight]:output.dirNW(),[offsetDir.backLeft]:output.dirNE(),[offsetDir.frontLeft]:output.dirSE()},offsetCleaveToDirection=isClone?cloneOffsetCleaveToDirection:bossOffsetCleaveToDirection;data.calledSeekerSwords=!0;let dirs=offsetCleaves.map(dir=>offsetCleaveToDirection[dir]);return output.quadruple({dir1:dirs[0],dir2:dirs[1],dir3:dirs[2],dir4:dirs[3]})},outputStrings:{north:outputs_default.north,east:outputs_default.east,south:outputs_default.south,west:outputs_default.west,in:outputs_default.in,out:outputs_default.out,dirNE:outputs_default.dirNE,dirSE:outputs_default.dirSE,dirSW:outputs_default.dirSW,dirNW:outputs_default.dirNW,double:{en:"${dir1} > ${dir2}",de:"${dir1} > ${dir2}",fr:"${dir1} > ${dir2}",ja:"${dir1} > ${dir2}",cn:"${dir1} > ${dir2}",ko:"${dir1} > ${dir2}",tc:"${dir1} > ${dir2}"},quadruple:{en:"${dir1} > ${dir2} > ${dir3} > ${dir4}",de:"${dir1} > ${dir2} > ${dir3} > ${dir4}",fr:"${dir1} > ${dir2} > ${dir3} > ${dir4}",ja:"${dir1} > ${dir2} > ${dir3} > ${dir4}",cn:"${dir1} > ${dir2} > ${dir3} > ${dir4}",ko:"${dir1} > ${dir2} > ${dir3} > ${dir4}",tc:"${dir1} > ${dir2} > ${dir3} > ${dir4}"}}},{id:"DelubrumSav Seeker Baleful Swath",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5A98",capture:!1},response:Responses.goFrontBack("info"),run:data=>data.firstUnknownHeadmarker=headmarker.burningChains},{id:"DelubrumSav Seeker Act Of Mercy",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5A97",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Go Intercardinal of Boss",de:"Geh in eine Intercardinale Himmelsrichtung vom Boss",fr:"Allez en intercardinal du boss",ja:"ボスの斜めへ",cn:"去Boss斜角",ko:"보스의 대각선 방향으로 피하기",tc:"去Boss斜角"}}},{id:"DelubrumSav Seeker Iron Impact",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5A99",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get Behind For Line Stack",de:"Geh hinter den Boss für Linien-Stack",fr:"Passez derrière pour le package en ligne",ja:"後ろに直線頭割りを準備",cn:"去后方，准备直线分摊",ko:"보스 뒤에서 직선 쉐어 맞기",tc:"去後方, 準備直線分攤"}}},{id:"DelubrumSav Seeker Baleful Onslaught Buster",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5AD5",capture:!1},response:(data,_matches,output)=>(output.responseOutputStrings={avoidTankCleave:outputs_default.avoidTankCleave,sharedTankBuster:{en:"Shared Tank Buster",de:"Geteilter Tank Buster",fr:"Partagez le Tank buster",ja:"頭割りタンクバスター",cn:"分摊死刑",ko:"쉐어 탱버",tc:"分攤死刑"}},data.role==="tank"||data.role==="healer"?{alertText:output.sharedTankBuster()}:{infoText:output.avoidTankCleave()})},{id:"DelubrumSav Seeker Baleful Onslaught Solo",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5AD6",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Solo Tank Cleave",de:"Solo Tank Cleave",fr:"Tank cleave solo",ja:"ソロタンクバスター",cn:"单吃死刑顺劈",ko:"광역 탱버 혼자맞기",tc:"單吃死刑順劈"}}},{id:"DelubrumSav Seeker Baleful Blade Out",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5ABE",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Hide Behind Barricade",de:"Hinter den Barrikaden verstecken",fr:"Cachez-vous derrière la barricade",ja:"柵の後ろに",cn:"躲在栅栏后",ko:"울타리 뒤에 숨기",tc:"躲在柵欄後"}}},{id:"DelubrumSav Seeker Baleful Blade Knockback",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5ABF",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback Into Barricade",de:"Rückstoß in die Barrikaden",fr:"Poussée contre la barricade",ja:"柵に吹き飛ばされる",cn:"击退到栅栏上",ko:"울타리로 넉백당하기",tc:"擊退到柵欄上"}}},{id:"DelubrumSav Seeker Merciful Moon",type:"StartsUsing",netRegex:{source:"Trinity Seeker",id:"5ACA",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Look Away From Orb",de:"Schau weg vom Orb",fr:"Ne regardez pas l'orbe",ja:"玉に背を向ける",cn:"背对白球",ko:"구슬에게서 뒤돌기",tc:"背對白球"}}},{id:"DelubrumSav Seeker Merciful Blooms",type:"Ability",netRegex:{source:"Aetherial Orb",id:"5AC9",capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Away From Purple",de:"Schau weg von Lila",fr:"Éloignez-vous du violet",ja:"花に避ける",cn:"远离紫花",ko:"꽃 장판에서 멀리 떨어지기",tc:"遠離紫花"}}},{id:"DelubrumSav Seeker Dead Iron",type:"Tether",netRegex:{target:"Trinity Seeker",id:"01DB"},condition:(data,matches)=>matches.source===data.me,alarmText:(_data,_matches,output)=>output.earthshaker(),outputStrings:{earthshaker:{en:"Earthshaker, away from boss",de:"Erdstoß, weg vom Boss",fr:"Secousse, éloignez-vous du boss",ja:"アースシェイカー、ボスから離れる",cn:"大地摇动，远离Boss",ko:"어스징, 보스에게서 떨어지기",tc:"大地搖動, 遠離Boss"}}},{id:"DelubrumSav Seeker Iron Splitter",type:"StartsUsing",netRegex:{source:["Trinity Seeker","Seeker Avatar"],id:"5AC0"},promise:async(data,matches)=>{let seekerData=await callOverlayHandler({call:"getCombatants",ids:[parseInt(matches.sourceId,16)]});if(seekerData===null){console.error("Iron Splitter: null data");return}if(seekerData.combatants.length!==1){console.error(`Iron Splitter: expected 1, got ${seekerData.combatants.length}`);return}let seeker=seekerData.combatants[0];if(!seeker)return;let x=seeker.PosX-seekerCenterX,y=seeker.PosY-seekerCenterY;data.splitterDist=Math.hypot(x,y)},alertText:(data,_matches,output)=>data.splitterDist===void 0?void 0:Math.floor(data.splitterDist/4)%2?output.goBlue():output.goWhite(),outputStrings:{goBlue:{en:"Blue Stone",de:"Blauer Stein",fr:"Pierre bleue",ja:"青い床へ",cn:"去蓝色",ko:"파랑 장판으로",tc:"去藍色"},goWhite:{en:"White Sand",de:"Weißer Sand",fr:"Sable blanc",ja:"白い床へ",cn:"去白色",ko:"모래 장판으로",tc:"去白色"}}},{id:"DelubrumSav Seeker Baleful Comet Direction",type:"Ability",netRegex:{source:"Seeker Avatar",id:"5AD7"},condition:(data,matches)=>(data.seekerCometIds??(data.seekerCometIds=[]),data.seekerCometIds.push(parseInt(matches.sourceId,16)),data.seekerCometIds.length===2),delaySeconds:.5,suppressSeconds:.5,promise:async data=>{let cometData=await callOverlayHandler({call:"getCombatants",ids:data.seekerCometIds?.slice(0,2)});if(cometData===null){console.error("Baleful Comet: null cometData");return}if(!cometData.combatants.length){console.error("Baleful Comet: empty combatants");return}if(cometData.combatants.length!==2){console.error(`Baleful Comet: weird length: ${cometData.combatants.length}`);return}data.seekerCometData=cometData.combatants},infoText:(data,_matches,output)=>{if(!data.seekerCometData)throw new UnreachableCode;let cometIds=data.seekerCometIds;if(!cometIds)throw new UnreachableCode;data.seekerCometData.sort((a,b)=>cometIds.indexOf(a.ID??0)-cometIds.indexOf(b.ID??0));let[firstDir,secondDir]=data.seekerCometData.map(comet=>{let x=comet.PosX-seekerCenterX,y=comet.PosY-seekerCenterY;return Math.round(4-4*Math.atan2(x,y)/Math.PI)%8});if(firstDir===void 0||secondDir===void 0)throw new UnreachableCode;let rotateStr=output.unknown(),safeDir;Math.abs(secondDir-firstDir)===1?(rotateStr=secondDir>firstDir?output.clockwise():output.counterclockwise(),safeDir=(secondDir>firstDir?firstDir-1+8:firstDir+1)%8):(rotateStr=firstDir===7?output.clockwise():output.counterclockwise(),safeDir=firstDir===7?safeDir=6:safeDir=1);let initialDir=["north","northeast","east","southeast","south","southwest","west","northwest"][safeDir];if(initialDir===void 0)throw new UnreachableCode;return output.text({dir:output[initialDir](),rotate:rotateStr})},outputStrings:{unknown:outputs_default.unknown,north:outputs_default.north,northeast:outputs_default.northeast,east:outputs_default.east,southeast:outputs_default.southeast,south:outputs_default.south,southwest:outputs_default.southwest,west:outputs_default.west,northwest:outputs_default.northwest,clockwise:{en:"Clockwise",de:"Im Uhrzeigersinn",fr:"Sens horaire",ja:"時針回り",cn:"顺时针",ko:"시계방향",tc:"順時針"},counterclockwise:{en:"Counter-clock",de:"Gegen den Uhrzeigersinn",fr:"Anti-horaire",ja:"逆時針回り",cn:"逆时针",ko:"반시계방향",tc:"逆時針"},text:{en:"Go ${dir}, then ${rotate}",de:"Geh nach ${dir}, danach ${rotate}",fr:"Direction ${dir}, puis ${rotate}",ja:"${dir}へ、そして${rotate}",cn:"去${dir}，然后${rotate}旋转",ko:"${dir}으로 간 뒤, ${rotate}",tc:"去${dir}, 然後${rotate}旋轉"}}},{id:"DelubrumSav Seeker Baleful Comet Cleanup",type:"Ability",netRegex:{source:"Seeker Avatar",id:"5AD7",capture:!1},delaySeconds:10,suppressSeconds:10,run:data=>delete data.seekerCometIds},{id:"DelubrumSav Seeker Burning Chains",type:"HeadMarker",netRegex:{},condition:(data,matches)=>data.me!==matches.target?!1:getHeadmarkerId(data,matches)===headmarker.burningChains,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Chain on YOU",de:"Kette auf DIR",fr:"Chaîne sur VOUS",ja:"自分に鎖",cn:"锁链点名",ko:"사슬 대상자",tc:"鎖鏈點名"}}},{id:"DelubrumSav Seeker Burning Chains Move",type:"GainsEffect",netRegex:{effectId:"301"},condition:conditions_default.targetIsYou(),response:Responses.breakChains()},{id:"DelubrumSav Seeker Merciful Arc",type:"HeadMarker",netRegex:{},condition:(data,matches)=>getHeadmarkerId(data,matches)===headmarker.mercifulArc,response:Responses.tankCleave()},{id:"DelubrumSav Dahu Shockwave",type:"StartsUsing",netRegex:{source:"Dahu",id:["5770","576F"]},suppressSeconds:10,alertText:(_data,matches,output)=>matches.id==="5770"?output.leftThenRight():output.rightThenLeft(),outputStrings:{leftThenRight:{en:"Left, Then Right",de:"Links, dann Rechts",fr:"À gauche, puis à droite",ja:"左 => 右",cn:"左 => 右",ko:"왼쪽 => 오른쪽",tc:"左 => 右"},rightThenLeft:{en:"Right, Then Left",de:"Rechts, dann Links",fr:"À droite, puis à gauche",ja:"右 => 左",cn:"右 => 左",ko:"오른쪽 => 왼쪽",tc:"右 => 左"}}},{id:"DelubrumSav Dahu Hot Charge",type:"StartsUsing",netRegex:{source:"Dahu",id:"5773",capture:!1},suppressSeconds:10,alertText:(data,_matches,output)=>data.seenHotCharge?output.oneOrTwoCharges():output.followSecondCharge(),run:data=>{data.seenHotCharge=!0,data.firstUnknownHeadmarker=headmarker.spitFlame1},outputStrings:{oneOrTwoCharges:{en:"Follow One or Two Charges",de:"Folge dem 1. oder 2. Ansturm",fr:"Suivez 1 ou 2 charges",ja:"1回目や2回目の突進に追う",cn:"紧跟第一次或第二次冲锋",ko:"첫번째나 두번째 돌진 따라가기",tc:"緊跟第一次或第二次衝鋒"},followSecondCharge:{en:"Follow Second Charge",de:"Folge dem 2. Ansturm",fr:"Suivez la deuxième charge",ja:"2回目の突進に追う",cn:"紧跟第二次冲锋",ko:"두번째 돌진 따라가기",tc:"緊跟第二次衝鋒"}}},{id:"DelubrumSav Dahu Spit Flame",type:"HeadMarker",netRegex:{},condition:(data,matches)=>{if(data.me!==matches.target)return!1;let id=getHeadmarkerId(data,matches);return id>=headmarker.spitFlame1&&id<=headmarker.spitFlame4},durationSeconds:7,alarmText:(data,matches,output)=>{let id=getHeadmarkerId(data,matches),num=parseInt(id,16)-parseInt(headmarker.spitFlame1,16)+1;return{1:output.one(),2:output.two(),3:output.three(),4:output.four()}[num]},outputStrings:{one:outputs_default.num1,two:outputs_default.num2,three:outputs_default.num3,four:outputs_default.num4}},{id:"DelubrumSav Dahu Feral Howl",type:"StartsUsing",netRegex:{source:"Dahu",id:"5767",capture:!1},alertText:(_data,_matches,output)=>output.knockback(),outputStrings:{knockback:{en:"Knockback to safe spot",de:"Rückstoß in den sicheren Bereich",fr:"Poussée en zone safe",ja:"安置へノックバック",cn:"击退到安全点",ko:"안전한 곳으로 넉백되기",tc:"擊退到安全點"}}},{id:"DelubrumSav Dahu Flare",type:"HeadMarker",netRegex:{},condition:(data,matches)=>data.me!==matches.target?!1:getHeadmarkerId(data,matches)===headmarker.flare,run:data=>data.hystericFlare=!0},{id:"DelubrumSav Dahu Hysteric Assault",type:"StartsUsing",netRegex:{source:"Dahu",id:"5778",capture:!1},response:(data,_matches,output)=>(output.responseOutputStrings={knockbackNoFlare:{en:"Knockback (no flare)",de:"Rückstoß (keine Flare)",fr:"Poussée (pas de brasier)",ja:"ノックバック (フレアなし)",cn:"击退 (无核爆)",ko:"넉백 (플레어 없음)",tc:"擊退 (無核爆)"},knockbackWithFlare:{en:"Flare + Knockback (get away)",de:"Flare + Rückstoß (geh weg)",fr:"Brasier + poussée (éloignez-vous)",ja:"フレア + ノックバック (離れる)",cn:"核爆 + 击退 (远离人群)",ko:"플레어 + 넉백 (멀리)",tc:"核爆 + 擊退 (遠離人群)"}},data.hystericFlare?{alarmText:output.knockbackWithFlare()}:{alertText:output.knockbackNoFlare()}),run:data=>delete data.hystericFlare},{id:"DelubrumSav Guard Blood And Bone Warrior and Knight",type:"StartsUsing",netRegex:{source:["Queen's Warrior","Queen's Knight"],id:["5831","5821"],capture:!1},suppressSeconds:1,response:Responses.aoe()},{id:"DelubrumSav Guard Queen's Shot and Blood And Bone Soldier",type:"StartsUsing",netRegex:{source:["Queen's Gunner","Queen's Soldier"],id:["5854","5841"],capture:!1},suppressSeconds:1,response:Responses.aoe()},{id:"DelubrumSav Guard Optimal Offensive Sword",type:"StartsUsing",netRegex:{source:"Queen's Knight",id:"5819",capture:!1},durationSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Take Outside Bombs",de:"Nimm die äußeren Bomben",fr:"Prenez les bombes extérieur",ja:"外の爆弾を取る",cn:"去外圈炸弹",ko:"바깥쪽의 폭탄 사용하기",tc:"去外圈炸彈"}}},{id:"DelubrumSav Guard Optimal Offensive Shield",type:"StartsUsing",netRegex:{source:"Queen's Knight",id:"581A",capture:!1},durationSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Knockback Away From Sphere",de:"Rückstoß weg von der Sphere",fr:"Poussée loin de la sphère",ja:"ノックバック、玉から離れる",cn:"击退到远离球的方向",ko:"구슬 쪽에서 넉백",tc:"擊退到遠離球的方向"}}},{id:"DelubrumSav Guard Optimal Play Sword",type:"StartsUsing",netRegex:{source:"Queen's Knight",id:"5816",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Out, Avoid Cleaves",de:"Raus, weiche den Cleaves aus",fr:"À l'extérieur, évitez les cleaves",ja:"外へ、範囲攻撃注意",cn:"远离，躲避光刃扇形",ko:"가시 피하면서 밖으로",tc:"遠離, 躲避光刃扇形"}}},{id:"DelubrumSav Guard Optimal Play Shield",type:"StartsUsing",netRegex:{source:"Queen's Knight",id:"5817",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"In, Avoid Cleaves",de:"Rein, weiche den Cleaves aus",fr:"À l'intérieur, évitez les cleaves",ja:"中へ、範囲攻撃注意",cn:"靠近，躲避光刃扇形",ko:"가시 피하면서 안으로",tc:"靠近, 躲避光刃扇形"}}},{id:"DelubrumSav Guard Yellow Tether",type:"Tether",netRegex:{source:"Queen's Warrior",target:"Queen's Knight",id:"0088",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Remove yellow; apply purple",de:"Entferne Gelb; nimm Lila",fr:"Retirez le jaune; appliquez le violet",ja:"スチールを切り、スペルを使用",cn:"点掉钢刺，使用铸魔",ko:"강철화살은 지우고, 마법연성 사용",tc:"點掉鋼刺, 使用鑄魔"}}},{id:"DelubrumSav Guard Purple Tether",type:"Tether",netRegex:{source:"Queen's Warrior",target:"Queen's Knight",id:"0089",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Remove purple; apply yellow",de:"Entferne Lila; nimm Gelb",fr:"Retirez le violet; appliquez le jaune",ja:"スペルを切り、スチールを使用",cn:"点掉铸魔，使用钢刺",ko:"마법연성은 지우고, 강철화살 사용",tc:"點掉鑄魔, 使用鋼刺"}}},{id:"DelubrumSav Guard Boost",type:"StartsUsing",netRegex:{source:"Queen's Warrior",id:"582D",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dispel Warrior Boost",de:"Reinige Kriegerin Buff",fr:"Dissipez le boost du Guerrier",ja:"ウォリアーにディスペル",cn:"驱魔 > 战士",ko:"여왕의 전사 디스펠",tc:"驅魔 > 戰士"}}},{id:"DelubrumSav Guard Higher Power",type:"StartsUsing",netRegex:{source:"Queen's Gunner",id:"5853",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dispel Gun Turrets",de:"Reinige Schützetürme",fr:"Dissipez la Tourelle dirigée",ja:"ガンナータレットにディスペル",cn:"驱魔 > 炮台",ko:"총포탑 디스펠",tc:"驅魔 > 炮台"}}},{id:"DelubrumSav Guard/Queen Bombslinger",type:"StartsUsing",netRegex:{source:"Queen's Warrior",id:["5AFE","5B3F"],capture:!1},run:data=>data.tetherIsBombslinger=!0},{id:"DelubrumSav Guard/Queen Bomb Reversal",type:"Tether",netRegex:{target:"Queen's Warrior",id:"0010",capture:!1},suppressSeconds:1,run:data=>data.tetherOnBomb=!0},{id:"DelubrumSav Guard/Queen Personal Reversal",type:"Tether",netRegex:{target:"Queen's Warrior",id:"0087"},condition:(data,matches)=>matches.source===data.me,run:data=>data.tetherOnSelf=!0},{id:"DelubrumSav Guard/Queen Reversal Of Forces",type:"StartsUsing",netRegex:{source:"Queen's Warrior",id:["5829","5A0E"],capture:!1},durationSeconds:11,alertText:(data,_matches,output)=>data.tetherIsBombslinger?data.tetherOnBomb?data.tetherOnSelf?output.bigWithTether():output.smallNoTether():data.tetherOnSelf?output.smallWithTether():output.bigNoTether():data.tetherOnSelf?output.windTether():output.lightningNoTether(),run:data=>{delete data.tetherIsBombslinger,delete data.tetherOnSelf,delete data.tetherOnBomb},outputStrings:{windTether:{en:"Wind (tethered)",de:"Wind (Verbindung)",fr:"Vent (lié)",ja:"風 (線)",cn:"风 (连线)",ko:"녹색 회오리 (선 연결)",tc:"風 (連線)"},lightningNoTether:{en:"Lightning (no tether)",de:"Blitz (keine Verbindung)",fr:"Lumière (non liée)",ja:"雷 (線なし)",cn:"重力 (无连线)",ko:"보라색 장판 (선 없음)",tc:"重力 (無連線)"},bigNoTether:{en:"Big Bomb (no tether)",de:"Große Bombe (keine Verbindung)",fr:"Grosse bombe (non liée)",ja:"大きい爆弾 (線なし)",cn:"大炸弹 (无连线)",ko:"큰 폭탄 (선 없음)",tc:"大炸彈 (無連線)"},bigWithTether:{en:"Big Bomb (tethered)",de:"Große Bombe (Verbindung)",fr:"Grosse bombe (liée)",ja:"大きい爆弾 (線)",cn:"大炸弹 (连线)",ko:"큰 폭탄 (선 연결)",tc:"大炸彈 (連線)"},smallNoTether:{en:"Small Bomb (no tether)",de:"Kleine Bombe (keine Verbindung)",fr:"Petite bombe (non liée)",ja:"小さい爆弾 (線なし)",cn:"小炸弹 (无连线)",ko:"작은 폭탄 (선 없음)",tc:"小炸彈 (無連線)"},smallWithTether:{en:"Small Bomb (tethered)",de:"Kleine Bombe (Verbindung)",fr:"Petite bombe (liée)",ja:"小さい爆弾 (線)",cn:"小炸弹 (连线)",ko:"작은 폭탄 (선 연결)",tc:"小炸彈 (連線)"}}},{id:"DelubrumSav Guard Fiery Portent",type:"StartsUsing",netRegex:{source:"Queen's Soldier",id:"583F"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,durationSeconds:5.5,response:Responses.stopEverything()},{id:"DelubrumSav Guard Icy Portent",type:"StartsUsing",netRegex:{source:"Queen's Soldier",id:"5840"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,durationSeconds:5.5,response:Responses.moveAround("alert")},{id:"DelubrumSav Guard Above Board Warning",type:"StartsUsing",netRegex:{source:"Queen's Warrior",id:["5826","5A0B"],capture:!1},delaySeconds:9.5,response:Responses.moveAway()},{id:"DelubrumSav Guard Queen's Shot",type:"StartsUsing",netRegex:{source:"Queen's Gunner",id:"584C",capture:!1},delaySeconds:3.5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Point at the Gunner",de:"Auf den Schützen zeigen",fr:"Pointez sur le Fusiller",ja:"切り目をガンナーに向く",cn:"将缺口对准枪手",ko:"총사쪽으로 위치 맞추기",tc:"將缺口對準槍手"}}},{id:"DelubrumSav Queen Queen's Shot",type:"StartsUsing",netRegex:{source:"Queen's Gunner",id:"5A2D",capture:!1},delaySeconds:3.5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Point at the Gunner (in northwest)",de:"Auf den Schützen zeigen (im Nord-Westen)",fr:"Pointez sur le Fusiller (au nord-ouest)",ja:"切り目を (北西) ガンナーに向く",cn:"将缺口对准左上枪手",ko:"(북서쪽에 있는) 총사쪽으로 위치 맞추기",tc:"將缺口對準西北槍手"}}},{id:"DelubrumSav Guard Queen's Shot Followup",type:"Ability",netRegex:{source:"Queen's Gunner",id:["584C","5A2D"],capture:!1},suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Point at the Turret",de:"Auf den Geschützturm zeigen",fr:"Pointez sur la Tourelle",ja:"切り目をタレットに向く",cn:"将缺口对准炮台",ko:"포탑쪽으로 위치 맞추기",tc:"將缺口對準炮台"}}},{id:"DelubrumSav Guard Coat of Arms",type:"StartsUsing",netRegex:{source:"Aetherial Ward",id:"5820"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-2.5,suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stop attacking",de:"Angriffe stoppen",fr:"Arrêtez d'attaquer",ja:"攻撃禁止",cn:"停止攻击",ko:"공격 중지",tc:"停止攻擊"}}},{id:"DelubrumSav Phantom Malediction Of Agony",type:"StartsUsing",netRegex:{source:"Bozjan Phantom",id:"57BD",capture:!1},response:Responses.aoe()},{id:"DelubrumSav Phantom Weave Miasma",type:"StartsUsing",netRegex:{source:"Bozjan Phantom",id:"57B2",capture:!1},infoText:(data,_matches,output)=>{if(data.weaveCount=(data.weaveCount||0)+1,data.weaveCount===1)return output.firstWeave();if(data.weaveCount===2)return output.secondWeave()},outputStrings:{firstWeave:{en:"Go North (donut bottom/circle top)",de:"Geh nach Norden (Donut unten/Kreise oben)",fr:"Allez au nord (donut en bas/cercle en haut)",ja:"北へ (下にドーナツ/上に円)",cn:"去上半场 下环上圆列 ",ko:"북쪽으로 (도넛이 아래, 원이 위인 곳)",tc:"去北半場 (下環/上圓)"},secondWeave:{en:"Stay South (square bottom/circle top)",de:"Geh nach Süden (Viereck unten/Kreise oben)",fr:"Restez au sud (carré en bas/cercle en haut)",ja:"南へ（下に四角/上に円）",cn:"待在下半场 下方上圆列 ",ko:"남쪽으로 (사각형이 아래, 원이 위인 곳)",tc:"待在南半場 (下方/上圓)"}}},{id:"DelubrumSav Phantom Stuffy Wrath",type:"AddedCombatant",netRegex:{npcNameId:"9756"},durationSeconds:5,suppressSeconds:1,response:(_data,matches,output)=>(output.responseOutputStrings={goSouth:{en:"Go South; Knockback to Glowing Donut",de:"Geh nach Süden; Rückstoß zum leuchtenden Donut",fr:"Allez au sud; Poussée vers le donut embrasé",ja:"南へ、光ってるドーナツへノックバック",cn:"去下半场 发光环形列 ",ko:"남쪽으로, 빛나는 도넛쪽으로 넉백",tc:"去南半場, 發光環形那一行"},goNorth:{en:"Go North; Knockback from Glowing Circle",de:"Geh nach Norden; Rückstoß zum leuchtenden Kreis",fr:"Allez au nord; Poussée depuis le cercle verdâtre",ja:"北へ、光ってる円からノックバック",cn:"去上半场 发光圆形列 ",ko:"북쪽으로, 빛나는 원에서 넉백",tc:"去北半場, 發光圓形那一行"}},parseFloat(matches.y)<-374?{alertText:output.goNorth()}:{alertText:output.goSouth()})},{id:"DelubrumSav Phantom Vile Wave",type:"StartsUsing",netRegex:{source:"Bozjan Phantom",id:"57BF",capture:!1},response:Responses.getBehind()},{id:"DelubrumSav Phantom Ice Spikes",type:"StartsUsing",netRegex:{source:"Bozjan Phantom",id:"57BC",capture:!1},delaySeconds:3,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stop Attacking, Dispel Ice Spikes",de:"Angriffe stoppen, entferne Eisstachel",fr:"Arrêtez d'attaquer, dissipez les pics de glace",ja:"攻撃停止、ファントムにディスペル",cn:"停手，驱魔 > 幻灵",ko:"공격 중지, 보스 디스펠",tc:"停手, 驅魔 > 幻靈"}}},{id:"DelubrumSav Phantom Excruciation",type:"StartsUsing",netRegex:{source:"Bozjan Phantom",id:"57BE"},condition:tankBusterOnParty,response:Responses.tankBuster()},{id:"DelubrumSav Avowed Wrath Of Bozja",type:"StartsUsing",netRegex:{source:"Trinity Avowed",id:"594E",capture:!1},response:(data,_matches,output)=>(output.responseOutputStrings={avoidTankCleave:outputs_default.avoidTankCleave,sharedTankBuster:{en:"Shared Tank Buster",de:"Geteilter Tank Buster",fr:"Partagez le Tank buster",ja:"頭割りタンクバスター",cn:"分摊死刑",ko:"쉐어 탱버",tc:"分攤死刑"}},data.role==="tank"||data.role==="healer"?{alertText:output.sharedTankBuster()}:{infoText:output.avoidTankCleave()})},{id:"DelubrumSav Avowed Fury Of Bozja",type:"StartsUsing",netRegex:{source:"Trinity Avowed",id:"5987",capture:!1},response:Responses.getOut(),run:data=>data.avowedPhase="staff"},{id:"DelubrumSav Avowed Flashvane",type:"StartsUsing",netRegex:{source:"Trinity Avowed",id:"5986",capture:!1},response:Responses.getBehind(),run:data=>data.avowedPhase="bow"},{id:"DelubrumSav Avowed Infernal Slash",type:"StartsUsing",netRegex:{source:"Trinity Avowed",id:"5985",capture:!1},alertText:(_data,_matches,output)=>output.text(),run:data=>data.avowedPhase="sword",outputStrings:{text:{en:"Get In Front",de:"Geh vor den Boss",fr:"Passez devant",ja:"ボスの正面へ",cn:"去Boss正面",ko:"보스 정면에 서기",tc:"去Boss正面"}}},{id:"DelubrumSav Avowed Hot And Cold Cleanup",type:"StartsUsing",netRegex:{source:"Trinity Avowed",id:["5BB0","5BAF","597B"],capture:!1},run:data=>{delete data.currentTemperature,delete data.currentBrand,delete data.forcedMarch,delete data.blades}},{id:"DelubrumSav Avowed Temperature Collect",type:"GainsEffect",netRegex:{effectId:["89C","89D","8DC","8E2","8A4"]},condition:conditions_default.targetIsYou(),run:(data,matches)=>{let temperature={"89C":0,"89D":1,"8DC":-1,"8E2":-2,"8A4":2};data.currentTemperature=temperature[matches.effectId.toUpperCase()]}},{id:"DelubrumSav Avowed Brand Collect",type:"GainsEffect",netRegex:{effectId:["8E5","8F3","8F4","8F8"]},condition:conditions_default.targetIsYou(),run:(data,matches)=>{let brand={"8E5":1,"8F3":2,"8F4":-1,"8F8":-2};data.currentBrand=brand[matches.effectId.toUpperCase()]}},{id:"DelubrumSav Avowed March Collect",type:"GainsEffect",netRegex:{effectId:["50D","50E","50F","510"]},condition:conditions_default.targetIsYou(),run:(data,matches)=>data.forcedMarch=matches.effectId.toUpperCase()},{id:"DelubrumSav Avowed Blade of Entropy Collect",type:"StartsUsing",netRegex:{source:["Trinity Avowed","Avowed Avatar"],id:["5942","5943","5946","5947","5956","5957","595A","595B"]},run:(data,matches)=>{data.blades??(data.blades={}),data.blades[parseInt(matches.sourceId,16)]=matches.id.toUpperCase()}},{id:"DelubrumSav Avowed Hot And Cold Shimmering Shot",type:"StartsUsing",netRegex:{source:"Trinity Avowed",id:"597F",capture:!1},durationSeconds:5,alertText:(data,_matches,output)=>{let currentBrand=data.currentBrand??0,effectiveTemperature=((data.currentTemperature??0)+currentBrand).toString(),tempToOutput={"-2":output.plusTwo(),"-1":output.plusOne(),0:output.emptySpot(),1:output.minusOne(),2:output.minusTwo()},arrowStr=effectiveTemperature in tempToOutput?tempToOutput[effectiveTemperature]:output.unknownTemperature(),marchStrMap={"50D":output.forwards(),"50E":output.backwards(),"50F":output.left(),510:output.right()};if(data.forcedMarch!==void 0){let marchStr=marchStrMap[data.forcedMarch];return output.marchToArrow({arrow:arrowStr,dir:marchStr})}return output.followArrow({arrow:arrowStr})},outputStrings:{plusTwo:{en:"+2 Heat Arrow",de:"+2 Heiß-Pfeile",fr:"La flèche de chaleur +2",ja:"炎属性+2",cn:"接火+2箭",ko:"+2 불 화살",tc:"接火+2箭"},plusOne:{en:"+1 Heat Arrow",de:"+1 Heiß-Pfeile",fr:"La flèche de chaleur +1",ja:"炎属性+1",cn:"接火+1箭",ko:"+1 불 화살",tc:"接火+1箭"},emptySpot:{en:"Empty Spot",de:"Leeres Feld",fr:"L'emplacement vide",ja:"そのままにする",cn:"不接箭",ko:"빈 자리",tc:"不接箭"},minusOne:{en:"-1 Cold Arrow",de:"-1 Kalt-Pfeile",fr:"La flèche de froid -1",ja:"氷属性-1",cn:"接冰-1箭",ko:"-1 얼음 화살",tc:"接冰-1箭"},minusTwo:{en:"-2 Cold Arrow",de:"-2 Kalt-Pfeile",fr:"La flèche de froid -2",ja:"氷属性-2",cn:"接冰-2箭",ko:"-2 얼음 화살",tc:"接冰-2箭"},unknownTemperature:{en:"Opposite Arrow",de:"Entgegengesetze Pfeile",fr:"La flèche de l'élément opposé",ja:"体温と逆のあみだ",cn:"接相反温度的箭",ko:"반대속성 화살",tc:"接相反溫度的箭"},forwards:{en:"forwards",de:"Vorwärts",fr:"vers l'avant",ja:"前",cn:"前",ko:"앞",tc:"前"},backwards:{en:"backwards",de:"Rückwärts",fr:"vers l'arrière",ja:"後ろ",cn:"后",ko:"뒤",tc:"後"},left:{en:"left",de:"Links",fr:"à gauche",ja:"左",cn:"左",ko:"왼쪽",tc:"左"},right:{en:"right",de:"Rechts",fr:"à droite",ja:"右",cn:"右",ko:"오른쪽",tc:"右"},followArrow:{en:"Follow ${arrow}",de:"Folge ${arrow}",fr:"Suivez ${arrow}",ja:"${arrow}に従う",cn:"${arrow}",ko:"${arrow}쪽으로",tc:"${arrow}"},marchToArrow:{en:"March ${dir} to ${arrow}",de:"Marchiere ${dir} zum ${arrow}",fr:"Marchez ${dir} de ${arrow}",ja:"強制移動: ${dir} > ${arrow}",cn:"强制移动：${dir} > ${arrow}",ko:"강제이동 ${dir} > ${arrow}",tc:"強制移動: ${dir} > ${arrow}"}}},{id:"DelubrumSav Avowed Hot And Cold Freedom Of Bozja",type:"StartsUsing",netRegex:{source:"Trinity Avowed",id:"597C",capture:!1},delaySeconds:7,durationSeconds:5,alertText:(data,_matches,output)=>{let currentBrand=data.currentBrand?data.currentBrand:0,effectiveTemperature=((data.currentTemperature?data.currentTemperature:0)+currentBrand).toString(),tempToOutput={"-2":output.plusTwo(),"-1":output.plusOne(),1:output.minusOne(),2:output.minusTwo()},meteorStr=effectiveTemperature in tempToOutput?tempToOutput[effectiveTemperature]:output.unknownTemperature(),marchStrMap={"50D":output.forwards(),"50E":output.backwards(),"50F":output.left(),510:output.right()};if(data.forcedMarch!==void 0){let marchStr=marchStrMap[data.forcedMarch];return output.marchToMeteor({meteor:meteorStr,dir:marchStr})}return output.goToMeteor({meteor:meteorStr})},outputStrings:{plusTwo:{en:"+2 Heat Meteor",de:"+2 Heiß-Meteor",fr:"Météore de chaleur +2",ja:"炎属性+2",cn:"火+2陨石",ko:"+2 불 운석",tc:"火+2隕石"},plusOne:{en:"+1 Heat Meteor",de:"+1 Heiß-Meteor",fr:"Météore de chaleur +1",ja:"炎属性+1",cn:"火+1陨石",ko:"+1 불 운석",tc:"火+1隕石"},minusOne:{en:"-1 Cold Meteor",de:"-1 Kalt-Meteor",fr:"Météore de froid -1",ja:"氷属性-1",cn:"冰-1陨石",ko:"-1 얼음 운석",tc:"冰-1隕石"},minusTwo:{en:"-2 Cold Meteor",de:"-2 Kalt-Meteor",fr:"Météore de froid -2",ja:"氷属性-2",cn:"冰-2陨石",ko:"-2 얼음 운석",tc:"冰-2隕石"},unknownTemperature:{en:"Opposite Meteor",de:"Entgegengesetzer Meteor",fr:"Météore de l'élément opposé",ja:"体温と逆のメテオを受ける",cn:"去相反温度的陨石",ko:"반대속성 운석",tc:"去相反溫度的隕石"},forwards:{en:"forwards",de:"Vorwärts",fr:"vers l'avant",ja:"前",cn:"前",ko:"앞",tc:"前"},backwards:{en:"backwards",de:"Rückwärts",fr:"vers l'arrière",ja:"後ろ",cn:"后",ko:"뒤",tc:"後"},left:{en:"left",de:"Links",fr:"à gauche",ja:"左",cn:"左",ko:"왼쪽",tc:"左"},right:{en:"right",de:"Rechts",fr:"à droite",ja:"右",cn:"右",ko:"오른쪽",tc:"右"},goToMeteor:{en:"Go to ${meteor} (watch clones)",de:"Gehe zum ${meteor} (beachte die Klone)",fr:"Allez au ${meteor} (regardez les clones)",ja:"${meteor}へ (分体を見る)",cn:"去${meteor}，观察分身",ko:"${meteor}쪽으로 (분신 위치 확인)",tc:"去${meteor}，觀察分身"},marchToMeteor:{en:"March ${dir} to ${meteor}",de:"Marchiere ${dir} zum ${meteor}",fr:"Marchez ${dir} du ${meteor}",ja:"強制移動: ${dir} > ${meteor}",cn:"强制移动：${dir} > ${meteor}",ko:"강제이동 ${dir} > ${meteor}",tc:"強制移動: ${dir} > ${meteor}"}}},{id:"DelubrumSav Avowed Hot And Cold Unwavering Apparations",type:"GainsEffect",netRegex:{target:"Avowed Avatar",effectId:["8F9","8FA","8FB","8FC"],capture:!1},delaySeconds:.5,durationSeconds:9.5,suppressSeconds:1,promise:async(data,_matches,output)=>{let trinityLocaleNames={en:"Trinity Avowed",de:"Trinität Der Eingeschworenen",fr:"Trinité féale",ja:"トリニティ・アヴァウ",cn:"誓约之三位一体",ko:"맹세의 삼위일체",tc:"誓約之三位一體"},avatarLocaleNames={en:"Avowed Avatar",de:"Spaltteil der Eingeschworenen",fr:"Clone de la Trinité féale",ja:"アヴァウドの分体",cn:"誓约之分身",ko:"맹세의 분열체",tc:"誓約之分身"},combatantNameBoss=null,combatantNameAvatar=null;combatantNameBoss=trinityLocaleNames[data.parserLang],combatantNameAvatar=avatarLocaleNames[data.parserLang];let combatantDataBoss=null,combatantDataAvatars=null;if(combatantNameBoss!==void 0&&(combatantDataBoss=await callOverlayHandler({call:"getCombatants",names:[combatantNameBoss]})),combatantNameAvatar!==void 0&&(combatantDataAvatars=await callOverlayHandler({call:"getCombatants",names:[combatantNameAvatar]})),combatantDataBoss===null){console.error("Trinity Avowed: null data"),delete data.safeZone;return}if(combatantDataAvatars===null){console.error("Avowed Avatar: null data"),delete data.safeZone;return}if(combatantDataAvatars.combatants.length<3){console.error(`Avowed Avatar: expected at least 3 combatants got ${combatantDataAvatars.combatants.length}`),delete data.safeZone;return}if(!data.blades){console.error("Avowed Avatar: missing blades"),delete data.safeZone;return}let getFacing=combatant=>(2-Math.round(combatant.Heading*4/Math.PI)/2)%4,getUnwaveringPosition=combatant=>{let y=combatant.PosY+87,x=combatant.PosX+277;return Math.round(2-2*Math.atan2(x,y)/Math.PI)%4},sortCombatants=(a,b)=>(a.ID??0)-(b.ID??0),eastCombatant=combatantDataBoss.combatants.sort(sortCombatants).shift(),[avatarOne,avatarTwo,avatarThree]=combatantDataAvatars.combatants.sort(sortCombatants);if(!avatarOne||!avatarTwo||!avatarThree)throw new UnreachableCode;let combatantPositions=[];combatantPositions[getUnwaveringPosition(avatarOne)]=avatarOne,combatantPositions[getUnwaveringPosition(avatarTwo)]=avatarTwo,combatantPositions[getUnwaveringPosition(avatarThree)]=avatarThree;let[northCombatant,,southCombatant,westCombatant]=combatantPositions;if(!northCombatant||!southCombatant||!westCombatant)throw new UnreachableCode;let northCombatantFacing=getFacing(northCombatant),southCombatantFacing=getFacing(southCombatant),eastCombatantBlade=data.blades[eastCombatant?.ID??0],northCombatantBlade=data.blades[northCombatant?.ID??0],westCombatantBlade=data.blades[westCombatant?.ID??0],southCombatantBlade=data.blades[southCombatant?.ID??0];if(eastCombatantBlade===void 0||northCombatantBlade===void 0||westCombatantBlade===void 0||southCombatantBlade===void 0)throw new UnreachableCode;let bladeValues={5942:1,5943:-1,5946:1,5947:-1,5956:2,5957:-2,"595A":2,"595B":-2},bladeSides={5942:1,5943:1,5946:0,5947:0,5956:1,5957:1,"595A":0,"595B":0},eastCombatantBladeValue=bladeValues[eastCombatantBlade],northCombatantBladeValue=bladeValues[northCombatantBlade],westCombatantBladeValue=bladeValues[westCombatantBlade],southCombatantBladeValue=bladeValues[southCombatantBlade];if(eastCombatantBladeValue===void 0||northCombatantBladeValue===void 0||westCombatantBladeValue===void 0||southCombatantBladeValue===void 0)throw new UnreachableCode;let dirNum={north:0,east:1,south:2,west:3},safeZone=null,adjacentZones={};if(northCombatantFacing===dirNum.north&&bladeSides[northCombatantBlade]||northCombatantFacing===dirNum.south&&!bladeSides[northCombatantBlade])safeZone=output.southwest(),adjacentZones={[dirNum.north]:eastCombatantBladeValue,[dirNum.east]:northCombatantBladeValue,[dirNum.south]:southCombatantBladeValue,[dirNum.west]:westCombatantBladeValue};else if(northCombatantFacing===dirNum.north&&!bladeSides[northCombatantBlade]||northCombatantFacing===dirNum.south&&bladeSides[northCombatantBlade])safeZone=output.southeast(),adjacentZones={[dirNum.north]:westCombatantBladeValue,[dirNum.east]:eastCombatantBladeValue,[dirNum.south]:southCombatantBladeValue,[dirNum.west]:northCombatantBladeValue};else if(southCombatantFacing===dirNum.south&&bladeSides[southCombatantBlade]||southCombatantFacing===dirNum.north&&!bladeSides[southCombatantBlade])safeZone=output.northeast(),adjacentZones={[dirNum.north]:northCombatantBladeValue,[dirNum.east]:eastCombatantBladeValue,[dirNum.south]:westCombatantBladeValue,[dirNum.west]:southCombatantBladeValue};else if(southCombatantFacing===dirNum.north&&bladeSides[southCombatantBlade]||southCombatantFacing===dirNum.south&&!bladeSides[southCombatantBlade])safeZone=output.northwest(),adjacentZones={[dirNum.north]:northCombatantBladeValue,[dirNum.east]:southCombatantBladeValue,[dirNum.south]:eastCombatantBladeValue,[dirNum.west]:westCombatantBladeValue};else{console.error(`Avowed Avatar: facing error, ${northCombatantFacing}, ${southCombatantFacing}, ${JSON.stringify(bladeSides[northCombatantBlade])}, ${JSON.stringify(bladeSides[southCombatantBlade])}`),data.safeZone=output.unknown();return}let currentBrand=data.currentBrand?data.currentBrand:0,effectiveTemperature=(data.currentTemperature?data.currentTemperature:0)+currentBrand,adjacentZone=null;if(effectiveTemperature!==0){let calculatedZones=Object.values(adjacentZones).map(i=>Math.abs(effectiveTemperature+i)),dirs={[dirNum.north]:output.north(),[dirNum.east]:output.east(),[dirNum.south]:output.south(),[dirNum.west]:output.west()},zoneClosestToZero=[...calculatedZones].sort((a,b)=>b-a).pop();if(zoneClosestToZero===void 0)throw new UnreachableCode;if(adjacentZone=dirs[calculatedZones.indexOf(zoneClosestToZero)],adjacentZone===void 0)throw new UnreachableCode}adjacentZone!==null?data.safeZone=output.getCleaved({dir1:safeZone,dir2:adjacentZone}):safeZone?data.safeZone=output.safeSpot({dir:safeZone}):(console.error("Avowed Avatar: undefined zones"),data.safeZone=output.unknown())},alertText:(data,_matches,output)=>data.safeZone??output.unknown(),outputStrings:{getCleaved:{en:"${dir1} Safe Spot => ${dir2} for cleave",de:"Sichere Stelle ${dir1} => ${dir2} für Cleave",fr:"${dir1} Zone safe => ${dir2} pour le cleave",ja:"${dir1}に安置 => ${dir2}範囲攻撃に",cn:"去${dir1}方安全点 => 去${dir2}方吃刀",ko:"${dir1} 안전 지대 => ${dir2} 광역 맞기",tc:"去${dir1}方安全點 => 去${dir2}方吃刀"},safeSpot:{en:"${dir} Safe Spot",de:"Sichere Stelle ${dir}",fr:"${dir} Zone safe",ja:"${dir}に安置",cn:"去${dir}方安全点",ko:"${dir} 안전 지대",tc:"去${dir}方安全點"},unknown:outputs_default.unknown,north:outputs_default.north,northeast:outputs_default.northeast,east:outputs_default.east,southeast:outputs_default.southeast,south:outputs_default.south,southwest:outputs_default.southwest,west:outputs_default.west,northwest:outputs_default.northwest}},{id:"DelubrumSav Avowed Gleaming Arrow Collect",type:"StartsUsing",netRegex:{source:"Avowed Avatar",id:"594D"},run:(data,matches)=>{data.unseenIds??(data.unseenIds=[]),data.unseenIds.push(parseInt(matches.sourceId,16))}},{id:"DelubrumSav Avowed Gleaming Arrow",type:"StartsUsing",netRegex:{source:"Avowed Avatar",id:"594D",capture:!1},delaySeconds:.5,suppressSeconds:10,promise:async data=>{let unseenIds=data.unseenIds;if(!unseenIds)return;let unseenData=await callOverlayHandler({call:"getCombatants",ids:unseenIds});if(unseenData===null){console.error("Gleaming Arrow: null data");return}if(unseenData.combatants.length!==unseenIds.length){console.error(`Gleaming Arrow: expected ${unseenIds.length}, got ${unseenData.combatants.length}`);return}data.unseenBadRows=[],data.unseenBadCols=[];for(let avatar of unseenData.combatants){let x=avatar.PosX-avowedCenterX,y=avatar.PosY-avowedCenterY,maxDist=22;if(Math.abs(x)<maxDist){let col=Math.round((x+20)/10);data.unseenBadCols.push(col)}if(Math.abs(y)<maxDist){let row=Math.round((y+20)/10);data.unseenBadRows.push(row)}}data.unseenBadRows.sort(),data.unseenBadCols.sort()},alertText:(data,_matches,output)=>{delete data.unseenIds;let rows=data.unseenBadRows,cols=data.unseenBadCols;if(!(!rows||!cols)){if(data.avowedPhase==="bow")return rows.includes(2)?output.bowLight():output.bowDark();if(data.avowedPhase==="staff"){if(cols.includes(1))return rows.includes(1)?output.staffOutsideCorner():output.staffOutsideColInsideRow();if(cols.includes(0))return rows.includes(0)?output.staffInsideCorner():output.staffInsideColOutsideRow()}}},outputStrings:{bowDark:{en:"Dark (E/W of center)",de:"Dunkel (O/W von der Mitte)",fr:"Foncée (E/O du centre)",ja:"ダーク床 (東/西)",cn:"内圈左/右暗色地板",ko:"어두운 타일 (맵 중앙의 왼/오른쪽)",tc:"內圈東/西暗色地板"},bowLight:{en:"Light (diagonal from center)",de:"Licht (Diagonal von der Mitte)",fr:"Claire (diagonale du centre)",ja:"ライト床 (中の対角)",cn:"内圈四角亮色地板",ko:"밝은 타일 (맵 중앙의 대각선)",tc:"內圈四角亮色地板"},staffOutsideCorner:{en:"Outside Corner",de:"Äußere Ecken",fr:"Coin extérieur",ja:"外のコーナー",cn:"外圈四角亮色地板",ko:"맵 구석의 밝은 타일",tc:"外圈四角亮色地板"},staffInsideCorner:{en:"Inside Corner",de:"Innere Ecken",fr:"Coin intérieur",ja:"中のコーナー",cn:"内圈四角亮色地板",ko:"구석에서 한칸 안쪽 밝은 타일",tc:"內圈四角亮色地板"},staffOutsideColInsideRow:{en:"N/S of Corner",de:"N/S von der Ecke",fr:"N/S du coin",ja:"南北行のダーク床",cn:"外圈上/下暗色地板",ko:"맵 구석에서 북/남쪽의 어두운 타일",tc:"外圈北/南暗色地板"},staffInsideColOutsideRow:{en:"E/W of Corner",de:"O/W von der Ecke",fr:"E/O du coin",ja:"東西列のダーク床",cn:"外圈左/右暗色地板",ko:"맵 구석에서 왼/오른쪽의 어두운 타일",tc:"外圈東/西暗色地板"}}},{id:"DelubrumSav Lord Foe Splitter",type:"StartsUsing",netRegex:{source:"Stygimoloch Lord",id:"57D7"},preRun:data=>data.firstUnknownHeadmarker=headmarker.foeSplitter,response:(data,matches,output)=>(output.responseOutputStrings={cleaveOnYou:outputs_default.tankCleaveOnYou,cleaveNoTarget:outputs_default.tankCleave,avoidCleave:outputs_default.avoidTankCleave,cleaveOn:{en:"Tank Cleave on ${player}",de:"Tank Cleave auf ${player}",fr:"Tank Cleave sur ${player}",ja:"${player}に範囲攻撃",cn:"顺劈: ${player}",ko:"${player}에게 광역 탱버",tc:"順劈: ${player}"}},matches.target===data.me?{alarmText:output.cleaveOnYou()}:tankBusterOnParty(data,matches)?{alertText:output.cleaveOn({player:data.party.member(matches.target)})}:{infoText:output.avoidCleave()})},{id:"DelubrumSav Lord Rapid Bolts",type:"HeadMarker",netRegex:{},condition:(data,matches)=>data.me!==matches.target?!1:getHeadmarkerId(data,matches)===headmarker.thunder,alarmText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Drop thunder outside",de:"Lege Blitz draußen ab",fr:"Déposez la foudre à l'extérieur",ja:"外に捨てる",cn:"外圈放雷",ko:"바깥에 번개장판 놓기",tc:"外圈放雷"}}},{id:"DelubrumSav Lord Labyrinthine Fate Collect",type:"GainsEffect",netRegex:{effectId:"97[EF]"},condition:conditions_default.targetIsYou(),preRun:(data,matches)=>{data.labyrinthineFate=matches.effectId.toUpperCase()},suppressSeconds:30,infoText:(data,_matches,output)=>{if(data.seenLabyrinthineFate){if(data.labyrinthineFate==="97F")return output.getOutLater();if(data.labyrinthineFate==="97E")return output.getInLater()}},run:data=>data.seenLabyrinthineFate=!0,outputStrings:{getOutLater:{en:"(sacrifice out, for later)",de:"(Heranziehen raus, für später)",fr:"(sacrifice à l'extérieur, pour plus tard)",ja:"(外の切れ目に引き付ける)",cn:"(外缺口等待吸引)",ko:"(저주의 말 시전하면 바깥쪽에 서기)",tc:"(外缺口等待吸引)"},getInLater:{en:"(wanderer in, for later)",de:"(Zurückschleudern rein, für später)",fr:"(errant à l'intérieur, pour plus tard)",ja:"(中の切れ目に吹き飛ばす)",cn:"(内缺口等待击退)",ko:"(저주의 말 시전하면 안쪽에 서기)",tc:"(內缺口等待擊退)"}}},{id:"DelubrumSav Lord Fateful Words",type:"StartsUsing",netRegex:{source:"Stygimoloch Lord",id:"57C9",capture:!1},alertText:(data,_matches,output)=>{if(data.labyrinthineFate==="97F")return output.getOut();if(data.labyrinthineFate==="97E")return output.getIn()},run:data=>delete data.labyrinthineFate,outputStrings:{getOut:outputs_default.out,getIn:outputs_default.in}},{id:"DelubrumSav Lord Devastating Bolt",type:"StartsUsing",netRegex:{source:"Stygimoloch Lord",id:"57C5",capture:!1},durationSeconds:4,suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get In Nook",de:"Geh in die Ecke",fr:"Allez dans un recoin",ja:"切れ目に入る",cn:"进入缺口",ko:"틈새에 들어가기",tc:"進入缺口"}}},{id:"DelubrumSav Lord 1111-Tonze Swing",type:"StartsUsing",netRegex:{source:"Stygimoloch Lord",id:"57D8",capture:!1},response:Responses.getOut()},{id:"DelubrumSav Queen Cleansing Slash",type:"StartsUsing",netRegex:{source:"The Queen",id:"59F5"},response:(data,matches,output)=>(output.responseOutputStrings={tankBusterAndSwap:{en:"Tank Buster + Swap",de:"Tankbuster + Wechsel",fr:"Tank buster + Swap",ja:"タンクバスター + スイッチ",cn:"死刑 + 换T",ko:"탱버 + 교대",tc:"死刑 + 換坦"},tankBusterOnYou:outputs_default.tankBusterOnYou,tankBusterOnPlayer:outputs_default.tankBusterOnPlayer,tankInvuln:{en:"Invuln Tank Buster",de:"Unverwundbarkeit für Tank Buster benutzen",fr:"Invincible sur le Tank buster",ja:"インビンでタンクバスターを受ける",cn:"开无敌吃死刑",ko:"무적기로 탱버 처리",tc:"開無敵吃死刑"}},data.me===matches.target?data.role==="tank"?data.job==="PLD"||data.job==="GNB"?{alertText:output.tankInvuln()}:{alertText:output.tankBusterAndSwap()}:{alarmText:output.tankBusterOnYou()}:{[data.role==="healer"||data.role==="tank"?"alertText":"infoText"]:output.tankBusterOnPlayer({player:matches.target})})},{id:"DelubrumSav Queen Cleansing Slash Doom",type:"GainsEffect",netRegex:{source:"The Queen",effectId:"38E"},condition:data=>data.CanCleanse(),infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Esuna ${player}",de:"Medica ${player}",fr:"Guérison sur ${player}",ja:"${player} にエスナ",cn:"驱散: ${player}",ko:"${player} 에스나",tc:"驅散: ${player}"}}},{id:"DelubrumSav Queen Dispel",type:"GainsEffect",netRegex:{target:"The Queen",effectId:"705",capture:!1},condition:data=>(data.queenDispelCount=(data.queenDispelCount||0)+1,data.queenDispelCount<=2),infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Dispel Queen",de:"Kriegsgöttin reinigen",fr:"Dissipez la Reine",ja:"ボスにディスペル",cn:"驱魔 > 女王",ko:"보스 디스펠",tc:"驅魔 > 女王"}}},{id:"DelubrumSav Queen Ball Lightning",type:"AddedCombatant",netRegex:{npcNameId:"7974",capture:!1},suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Reflect Orbs",de:"Reflektiere Orbs",fr:"Reflétez les orbes",ja:"雷玉にリフレク",cn:"反射雷球",ko:"리플렉트로 구슬 처리",tc:"反射雷球"}}},{id:"DelubrumSav Queen Ball Lightning Bubble",type:"WasDefeated",netRegex:{target:"Ball Lightning",capture:!1},suppressSeconds:20,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Get in Bubble",de:"Geh in die Blase",fr:"Allez dans la bulle",ja:"泡に入る",cn:"进雷护罩",ko:"보호막 안에 들어가기",tc:"進雷護罩"}}},{id:"DelubrumSav Queen Fiery Portent",type:"StartsUsing",netRegex:{source:"Queen's Soldier",id:"5A21"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,durationSeconds:5.5,response:Responses.stopEverything()},{id:"DelubrumSav Queen Icy Portent",type:"StartsUsing",netRegex:{source:"Queen's Soldier",id:"5A22"},delaySeconds:(_data,matches)=>parseFloat(matches.castTime)-5,durationSeconds:5.5,response:Responses.moveAround("alert")},{id:"DelubrumSav Queen Judgment Blade Right",type:"StartsUsing",netRegex:{source:"The Queen",id:"59F2",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Find Charge, Dodge Right",de:"Halte nach dem Ansturm ausschau, weiche nach rechts aus",fr:"Repérez la charge, esquivez à droite",ja:"右へ、突進を避ける",cn:"去右侧躲避冲锋",ko:"돌진 찾고, 오른쪽 피하기",tc:"去右側躲避衝鋒"}}},{id:"DelubrumSav Queen Judgment Blade Left",type:"StartsUsing",netRegex:{source:"The Queen",id:"59F1",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Find Charge, Dodge Left",de:"Halte nach dem Ansturm ausschau, weiche nach links aus",fr:"Repérez la charge, esquivez à gauche",ja:"左へ、突進を避ける",cn:"去左侧躲避冲锋",ko:"돌진 찾고, 왼쪽 피하기",tc:"去左側躲避衝鋒"}}},{id:"DelubrumSav Queen Guard AoEs",type:"StartsUsing",netRegex:{source:["Queen's Warrior","Queen's Knight","Queen's Gunner","Queen's Soldier"],id:["5A16","5A08","5A35","5A23"],capture:!1},suppressSeconds:5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Multiple AOEs",de:"Mehrere AoEs",fr:"Multiple AoEs",ja:"連続AoE",cn:"连续AoE",ko:"다중 광역공격",tc:"連續AOE"}}}],timelineReplace:[{locale:"en",replaceText:{"Right-Sided Shockwave/Left-Sided Shockwave":"Right/Left Shockwave","Left-Sided Shockwave/Right-Sided Shockwave":"Left/Right Shockwave","Sword Omen/Shield Omen":"Sword/Shield Omen","Shield Omen/Sword Omen":"Shield/Sword Omen","Flashvane/Fury Of Bozja/Infernal Slash":"Random Arsenal","Icy Portent/Fiery Portent":"Icy/Fiery Portent","Fiery Portent/Icy Portent":"Fiery/Icy Portent"}},{locale:"de",replaceSync:{"(?<!Crowned )Marchosias":"Marchosias","Aetherial Bolt":"Magiegeschoss","Aetherial Burst":"Magiebombe","Aetherial Orb":"Magiekugel","Aetherial Sphere":"Ätherwind","Aetherial Ward":"Barriere","Automatic Turret":"Selbstschuss-Gyrocopter","Avowed Avatar":"Spaltteil der Eingeschworenen","Ball Lightning":"Elektrosphäre","Ball Of Fire":"Feuerball","Bicolor Golem":"zweifarbig(?:e|er|es|en) Golem","Bozjan Phantom":"Bozja-Phantom","Bozjan Soldier":"Bozja-Soldat","Crowned Marchosias":"Marchosias-Leittier",Dahu:"Dahu","Dahu was defeated by":"hat Dahu besiegt","Grim Reaper":"Grausamer Schlitzer","Gun Turret":"Geschützturm","Immolating Flame":"Flammensturm","Pride of the Lion(?!ess)":"Saal des Löwen","Pride of the Lioness":"Segen der Löwin","Queen's Gunner":"Schütze der Königin","Queen's Knight":"Ritter der Königin","Queen's Soldier":"Soldat der Königin","Queen's Warrior":"Kriegerin der Königin",Queensheart:"Saal der Dienerinnen","Ruins Golem":"Ruinengolem","Sanguine Clot":"schauerlich(?:e|er|es|en) Blutgerinsel","Seeker Avatar":"Spaltteil der Sucher","Soldier Avatar":"Spaltteil des Soldaten","Spark Arrow":"Feuerpfeil","Spiritual Sphere":"Seelenwind","Stuffy Wraith":"muffig(?:e|er|es|en) Schrecken","Stygimoloch Lord":"Anführer-Stygimoloch","Stygimoloch Monk":"Stygimoloch","Stygimoloch Warrior":"Krieger-Stygimoloch","Tempestuous Orb":"groß(?:e|er|es|en) Eisball","The Hall of Hieromancy":"Halle des Orakels","The Hall of Supplication":"Große Gebetshalle","The Path of Divine Clarity":"Sanktuarium des Lebens","The Queen":"Kriegsgöttin","The Theater of One":"Einsame Arena","The Vault of Singing Crystal":"Ort des Klingenden Kristalls","Trinity Avowed":"Trinität der Eingeschworenen","Trinity Seeker":"Trinität der Sucher","Viscous Clot":"zäh(?:e|er|es|en) Blutgerinsel","Why\\.\\.\\.won't\\.\\.\\.you\\.\\.\\.":"Neiiin! Wie ist das möglich"},replaceText:{"(?<!C)Rush":"Stürmen","(?<!Inescapable )Entrapment":"Fallenlegen","--Spite Check--":"--Meditation Check--","--adds--":"--Adds--","--bleed--":"--Blutung--","--chains--":"--Ketten--","--stunned--":"--betäubt--","--tethers--":"--Verbindungen--","--unstunned--":"--nicht länger betäubt--","1111-Tonze Swing":"1111-Tonzen-Schwung","Above Board":"Über dem Feld","Act Of Mercy":"Schneller Stich des Dolches","Allegiant Arsenal":"Waffenwechsel","Aura Sphere":"Kampfwind","Automatic Turret":"Selbstschuss-Gyrocopter","Baleful Blade":"Stoß der Edelklinge","Baleful Comet":"Flammenstapel der Edelklinge","Baleful Firestorm":"Ätherflamme der Edelklinge","Baleful Onslaught":"Wilder Schlitzer der Edelklinge","Baleful Swathe":"Schwarzer Wirbel der Edelklinge","Beck And Call To Arms":"Feuerbefehl","Blade Of Entropy":"Eisflammenklinge","Blood And Bone":"Wellenschlag","Bloody Wraith":"blutrünstiger Schrecken",Bombslinger:"Bombenabwurf",Boost:"Kräfte sammeln","Bozjan Soldier":"Bozja-Soldat",Burn:"Verbrennung","Cleansing Slash":"Säubernder Schnitt","Coat Of Arms":"Trotz",Coerce:"Zwang","Core Combustion":"Brennender Kern","Crazed Rampage":"Gereizter Wutlauf","Creeping Miasma":"Miasmahauch","Crushing Hoof":"Tödlicher Druck","Dead Iron":"Woge der Feuerfaust","Death Scythe":"Todessichel","Devastating Bolt":"Heftiger Donner",Devour:"Verschlingen","Double Gambit":"Illusionsmagie","Elemental Arrow":"Element-Pfeil","Elemental Blast":"Element-Explosion","Elemental Brand":"Eisflammenfluch","Elemental Impact":"Einschlag","Empyrean Iniquity":"Empyreische Interdiktion",Excruciation:"Fürchterlicher Schmerz","Falling Rock":"Steinschlag","Fateful Words":"Worte des Verderbens","Feral Howl":"Wildes Heulen","Fiery Portent":"Fieberhitze",Firebreathe:"Lava-Atem","First Mercy":"1. Streich: Viererdolch-Haltung","Flailing Strike":"Wirbelnder Schlag","Flames Of Bozja":"Bozianische Flamme",Flashvane:"Schockpfeile","Focused Tremor":"Kontrolliertes Beben","Foe Splitter":"Tobender Teiler","Fool's Gambit":"Bezauberungsmagie","Forceful Strike":"Kraftvoller Schlag","Fourth Mercy":"4. Streich: Viererdolch-Haltung",Fracture:"Sprengung","Freedom Of Bozja":"Bozianische Freiheit","Fury Of Bozja":"Bozianische Wut","Gleaming Arrow":"Funkelnder Pfeil","Glory Of Bozja":"Stolz von Bozja","Gods Save The Queen":"Wächtergott der Königin","Great Ball Of Fire":"Feuerball","Gun Turret":"Geschützturm","Gunnhildr's Blades":"Gunnhildrs Schwert","Head Down":"Scharrende Hufe","Heaven's Wrath":"Heilige Perforation","Higher Power":"Elektrische Ladung","Hot And Cold":"Heiß und kalt","Hot Charge":"Heiße Rage","Hunter's Claw":"Jägerklaue","Hysteric Assault":"Hysterischer Ansturm","Ice Spikes":"Eisstachel","Icy Portent":"Frostwinde","Inescapable Entrapment":"Extrem-Fallenlegen","Infernal Slash":"Yama-Schnitt","Invert Miasma":"Umgekehrte Miasmakontrolle","Iron Impact":"Kanon der Feuerfaust","Iron Rose":"Rose des Hasses der Feuerfaust","Iron Splitter":"Furor der Feuerfaust","Judgment Blade":"Klinge des Urteils","Labyrinthine Fate":"Fluch des Herren des Labyrinths","Leaping Spark":"Endloser Donner","Left-Sided Shockwave":"Linke Schockwelle","Lethal Blow":"Verheerender Schlag","Lingering Miasma":"Miasmawolke","Lots Cast":"Magieexplosion","Maelstrom's Bolt":"Heiligenlichter","Malediction of Agony":"Pochender Fluch","Malediction of Ruin":"Fluch des Verfalls","Mana Flame":"Manaflamme","Manifest Avatar":"Teilung des Selbsts","Manipulate Miasma":"Miasmakontrolle","Memory of the Labyrinth":"Edikt des Herren des Labyrinths","Merciful Arc":"Fächertanz des Dolches","Merciful Blooms":"Kasha des Dolches","Merciful Breeze":"Yukikaze des Dolches","Merciful Moon":"Gekko des Dolches","Mercy Fourfold":"Viererdolch",Metamorphose:"Materiewandel","Misty Wraith":"flüchtiger Schrecken","Northswain's Glow":"Stella Polaris","Optimal Offensive":"Beste Attacke","Optimal Play":"Bestes Manöver","Pawn Off":"Kranzklinge","Phantom Edge":"Phantomklingen","Queen's Edict":"Hohes Edikt der Königin","Queen's Justice":"Hoheitliche Strafe","Queen's Shot":"Omnidirektionalschuss","Queen's Will":"Edikt der Königin","Quick March":"Marschbefehl","Rapid Bolts":"Kettenblitz","Rapid Sever":"Radikale Abtrennung",Reading:"Demontage","Relentless Battery":"Koordiniertes Manöver","Relentless Play":"Koordinierter Angriff","Rending Bolt":"Fallender Donner","Reverberating Roar":"Einsturzgefahr","Reversal Of Forces":"Materieinversion","Right-Sided Shockwave":"Rechte Schockwelle","Ruins Golem":"Ruinengolem","Sanguine Clot":"schauerliches Blutgerinsel","Seasons Of Mercy":"Setsugekka des Dolches","Second Mercy":"2. Streich: Viererdolch-Haltung","Secrets Revealed":"Enthüllte Geheimnisse","Shield Omen":"Schildhaltung","Shimmering Shot":"Glitzerpfeil","Shot In The Dark":"Einhändiger Schuss","Sniper Shot":"Fangschuss","Spiritual Sphere":"Seelenwind","Spit Flame":"Flammenspucke","Spiteful Spirit":"Meditation","Strongpoint Defense":"Absolutschild","Summon Adds":"Add-Beschwörung","Summon(?! Adds)":"Beschwörung","Sun's Ire":"Flammenschlag","Surge of Vigor":"Eifer","Surging Flames":"Feuerangriff","Surging Flood":"Wasserangriff","Swirling Miasma":"Miasmawirbel","Sword Omen":"Schwerthaltung","The Ends":"Kreuzschnitt","The Means":"Kreuzschlag","Third Mercy":"3. Streich: Viererdolch-Haltung","Thunderous Discharge":"Blitznetz","Turret's Tour":"Querschlägerhagel","Undying Hatred":"Über-Psychokinese","Unlucky Lot":"Magiebombe","Unrelenting Charge":"Ungestümer Ansturm","Unseen Eye":"Geist des Blütensturms","Unwavering Apparition":"Geist des Schlächters","Verdant Path":"Lehren des Grünen Pfades","Verdant Tempest":"Zauberwind des Grünen Pfades","Vicious Swipe":"Frenetischer Feger","Vile Wave":"Welle der Boshaftigkeit","Viscous Clot":"zähes Blutgerinsel","Weave Miasma":"Miasmathese","Weight Of Fortune":"Erdrückende Kraft",Whack:"Wildes Schlagen","Winds Of Fate":"Sturm der Gewalt","Winds Of Weight":"Erdrückender Sturm","Withering Curse":"Wichtelfluch","Wrath Of Bozja":"Bozianischer Zorn"}},{locale:"fr",replaceSync:{"(?<!Crowned )Marchosias":"marchosias","Aetherial Bolt":"petite bombe","Aetherial Burst":"énorme bombe","Aetherial Orb":"amas d'éther élémentaire","Aetherial Sphere":"sphère d'éther","Aetherial Ward":"Barrière magique","Automatic Turret":"Auto-tourelle","Avowed Avatar":"clone de la trinité féale","Ball Lightning":"Orbe de Foudre","Ball Of Fire":"Boule de flammes","Bicolor Golem":"golem bicolore","Bozjan Phantom":"fantôme bozjien","Bozjan Soldier":"soldat bozjien","Crowned Marchosias":"marchosias alpha",Dahu:"dahu","Grim Reaper":"Couperet funeste","Gun Turret":"Tourelle dirigée","Immolating Flame":"grande boule de feu tourbillonnante","Pride of the Lion(?!ess)":"Hall du Lion","Pride of the Lioness":"Bénédiction de la Lionne","Queen's Gunner":"fusilier de la reine","Queen's Knight":"chevalier de la reine","Queen's Soldier":"soldat de la reine","Queen's Warrior":"guerrière de la reine",Queensheart:"Chambre des prêtresses","Ruins Golem":"golem des ruines","Sanguine Clot":"caillot terrifiant","Seeker Avatar":"clone de la trinité soudée","Soldier Avatar":"double de soldat","Spark Arrow":"volée de flèches de feu","Spiritual Sphere":"sphère immatérielle","Stuffy Wraith":"spectre boursouflé","Stygimoloch Lord":"seigneur stygimoloch","Stygimoloch Monk":"stygimoloch","Stygimoloch Warrior":"guerrier stygimoloch","Tempestuous Orb":"grande boule de glace","The Hall of Hieromancy":"Salle des oracles","The Hall of Supplication":"Grande salle des prières","The Path of Divine Clarity":"Salle des sages","The Queen":"Garde-la-Reine","The Theater of One":"Amphithéâtre en ruines","The Vault of Singing Crystal":"Chambre des cristaux chantants","Trinity Avowed":"trinité féale","Trinity Seeker":"trinité soudée","Viscous Clot":"caillot visqueux","Why\\.\\.\\.won't\\.\\.\\.you\\.\\.\\.":"Grrroooargh.... Cette humaine... est forte..."},replaceText:{"\\?":" ?","--Spite Check--":"--Vague de brutalité--","--adds--":"--adds--","--bleed--":"--saignement--","--chains--":"--chaînes--","--stunned--":"--étourdi(e)--","--tethers--":"--liens--","--unstunned--":"--non étourdi(e)--","(?<!C)Rush":"Ruée","(?<!Inescapable )Entrapment":"Pose de pièges","1111-Tonze Swing":"Swing de 1111 tonz","Above Board":"Aire de flottement","Act Of Mercy":"Fendreciel rédempteur","Allegiant Arsenal":"Changement d'arme","Aura Sphere":"sphère de brutalité","Automatic Turret":"Auto-tourelle","Baleful Blade":"Assaut singulier","Baleful Comet":"Choc des flammes singulier","Baleful Firestorm":"Ruée de flammes singulière","Baleful Onslaught":"Fendoir singulier","Baleful Swathe":"Flux de noirceur singulier","Beck And Call To Arms":"Ordre d'attaquer","Blade Of Entropy":"Sabre du feu et de la glace","Blood And Bone":"Onde tranchante","Bloody Wraith":"spectre sanglant",Bombslinger:"Jet de bombe",Boost:"Renforcement","Bozjan Soldier":"soldat bozjien",Burn:"Combustion","Cleansing Slash":"Taillade purifiante","Coat Of Arms":"Bouclier directionnel",Coerce:"Ordre irrefusable","Core Combustion":"Noyau brûlant","Crazed Rampage":"Tranchage final","Creeping Miasma":"Coulée miasmatique","Crushing Hoof":"Saut pesant","Dead Iron":"Vague des poings de feu","Death Scythe":"Faux de la mort","Devastating Bolt":"Cercle de foudre",Devour:"Dévoration","Double Gambit":"Manipulation des ombres","Elemental Arrow":"Flèche élémentaire","Elemental Blast":"Explosion élémentaire","Elemental Brand":"Malédiction du feu et de la glace","Elemental Impact":"Impact","Empyrean Iniquity":"Injustice empyréenne",Excruciation:"Atroce douleur","Falling Rock":"Chute de pierre","Fateful Words":"Mots de calamité","Feral Howl":"Rugissement sauvage","Fiery Portent/Icy Portent":"Rideau de flammes/givre",Firebreathe:"Souffle de lave","First Mercy":"Première lame rédemptrice","Flailing Strike":"Hachage rotatif","Flames Of Bozja":"Flammes de Bozja","Flashvane(?!/)":"Flèches fulgurantes","Flashvane/Fury Of Bozja/Infernal Slash":"Arsenal aléatoire","Focused Tremor":"Séisme localisé","Foe Splitter":"Fendoir horizontal","Fool's Gambit":"Manipulation des sens","Forceful Strike":"Hachage surpuissant","Fourth Mercy":"Quatrième lame rédemptrice",Fracture:"Fracture","Freedom Of Bozja":"Liberté de Bozja","(?<!/)Fury Of Bozja(?!/)":"Furie de Bozja","Gleaming Arrow":"Flèche miroitante","Glory Of Bozja":"Gloire de Bozja","Gods Save The Queen":"Que les Dieux gardent la Reine","Great Ball Of Fire":"Boule de feu tourbillonante","Gun Turret":"Tourelle dirigée","Gunnhildr's Blades":"Lame de Gunnhildr","Head Down":"Charge bestiale","Heaven's Wrath":"Ire céleste","Higher Power":"Charge électrique","Hot And Cold":"Chaud et froid","Hot Charge":"Charge brûlante","Hunter's Claw":"Griffes prédatrices","Hysteric Assault":"Assaut forcené","Ice Spikes":"Pointes de glace","Icy Portent/Fiery Portent":"Rideau de givre/flammes","Inescapable Entrapment":"Parterre de pièges","(?<!/)Infernal Slash":"Taillade de Yama","Invert Miasma":"Contrôle des miasmes inversé","Iron Impact":"Canon d'ardeur des poings de feu","Iron Rose":"Canon de pugnacité des poings de feu","Iron Splitter":"Fracas des poings de feu","Judgment Blade":"Lame du jugement","Labyrinthine Fate":"Malédiction du seigneur du dédale","Leaping Spark":"Éclairs en série","Left-Sided Shockwave/Right-Sided Shockwave":"Onde de choc gauche/droite","Lethal Blow":"Charge ultime","Lingering Miasma":"Nuage miasmatique","Lots Cast":"Bombe ensorcelée","Maelstrom's Bolt":"Fulmination","Malediction of Agony":"Malédiction lancinante","Malediction of Ruin":"Malédiction dévastatrice","Mana Flame":"Flammes de mana","Manifest Avatar":"Clonage","Manipulate Miasma":"Contrôle des miasmes","Memory of the Labyrinth":"Appel du seigneur du dédale","Merciful Arc":"Éventail rédempteur","Merciful Blooms":"Kasha rédempteur","Merciful Breeze":"Yukikaze rédempteur","Merciful Moon":"Gekkô rédempteur","Mercy Fourfold":"Quatuor de lames rédemptrices",Metamorphose:"Nature changeante","Misty Wraith":"spectre vaporeux","Northswain's Glow":"Étoile du Nord","Optimal Offensive":"Charge de maître d'armes","Optimal Play":"Technique de maître d'armes","Pawn Off":"Sabre tournoyant","Phantom Edge":"Épées spectrales","Queen's Edict":"Injonction de Gunnhildr","Queen's Justice":"Châtiment royal","Queen's Shot":"Tir tous azimuts","Queen's Will":"Édit de Gunnhildr","Quick March":"Ordre de marche","Rapid Bolts":"Torrent d'éclairs","Rapid Sever":"Tranchage rapide",Reading:"Analyse des faiblesses","Relentless Battery":"Attaque coordonnée","Relentless Play":"Ordre d'attaque coordonnée","Rending Bolt":"Pluie de foudre","Reverberating Roar":"Cri disloquant","Reversal Of Forces":"Inversion des masses","Right-Sided Shockwave/Left-Sided Shockwave":"Onde de choc droite/gauche","Ruins Golem":"golem des ruines","Sanguine Clot":"caillot terrifiant","Seasons Of Mercy":"Setsugekka rédempteur","Second Mercy":"Deuxième lame rédemptrice","Secrets Revealed":"Corporification","Shield Omen/Sword Omen":"Posture du bouclier/épée","Shimmering Shot":"Flèches scintillantes","Shot In The Dark":"Tir à une main","Sniper Shot":"Entre les yeux","Spiritual Sphere":"sphère immatérielle","Spit Flame":"Crachat enflammé","Spiteful Spirit":"Sphère de brutalité","Strongpoint Defense":"Défense absolue","Summon(?! Adds)":"Invocation","Summon Adds":"Ajouts d'invocation","Sun's Ire":"Ire ardente","Surge of Vigor":"Zèle","Surging Flames":"Déferlante de feu","Surging Flood":"Déferlante d'eau","Swirling Miasma":"Anneau miasmatique","Sword Omen/Shield Omen":"Posture de l'épée/bouclier","The Ends":"Croix lacérante","The Means":"Croix perforante","Third Mercy":"Troisième lame rédemptrice","Thunderous Discharge":"Déflagration de foudre","Turret's Tour":"Ricochets frénétiques","Undying Hatred":"Psychokinèse","Unlucky Lot":"Déflagration éthérée","Unrelenting Charge":"Charge frénétique","Unseen Eye":"Spectres de l'ouragan de fleurs","Unwavering Apparition":"Spectres du chevalier implacable","Verdant Path":"École de la Voie verdoyante","Verdant Tempest":"Tempête de la Voie verdoyante","Vicious Swipe":"Vrille tranchante","Vile Wave":"Vague de malveillance","Viscous Clot":"caillot visqueux","Weave Miasma":"Miasmologie","Weight Of Fortune":"Pesanteur excessive",Whack:"Tannée","Winds Of Fate":"Tornade puissante","Winds Of Weight":"Pesanteur et légèreté","Withering Curse":"Malédiction de nanisme","Wrath Of Bozja":"Courroux de Bozja"}},{locale:"ja",missingTranslations:!0,replaceSync:{"(?<!Crowned )Marchosias":"マルコシアス","Aetherial Bolt":"魔弾","Aetherial Burst":"大魔弾","Aetherial Orb":"魔力塊","Aetherial Sphere":"魔気","Aetherial Ward":"魔法障壁","Automatic Turret":"オートタレット","Avowed Avatar":"アヴァウドの分体","Ball Lightning":"雷球","Ball Of Fire":"火炎球","Bicolor Golem":"バイカラー・ゴーレム","Bozjan Phantom":"ボズヤ・ファントム","Bozjan Soldier":"ボズヤ・ソルジャー","Crowned Marchosias":"アルファ・マルコシアス",Dahu:"ダウー","Grim Reaper":"グリムクリーバー","Gun Turret":"ガンタレット","Immolating Flame":"大火焔","Pride of the Lion(?!ess)":"雄獅子の広間","Pride of the Lioness":"雌獅子の加護","Queen's Gunner":"クイーンズ・ガンナー","Queen's Knight":"クイーンズ・ナイト","Queen's Soldier":"クイーンズ・ソルジャー","Queen's Warrior":"クイーンズ・ウォリアー",Queensheart:"巫女たちの広間","Ruins Golem":"ルーイン・ゴーレム","Sanguine Clot":"オウガリッシュ・クロット","Seeker Avatar":"シーカーの分体","Soldier Avatar":"ソルジャーの分体","Spark Arrow":"ファイアアロー","Spiritual Sphere":"霊気","Stuffy Wraith":"スタフィー・レイス","Stygimoloch Lord":"スティギモロク・ロード","Stygimoloch Monk":"スティギモロク","Stygimoloch Warrior":"スティギモロク・ウォリアー","Tempestuous Orb":"大氷球","The Hall of Hieromancy":"託宣所","The Hall of Supplication":"大祈祷所","The Path of Divine Clarity":"命の至聖所","The Queen":"セイブ・ザ・クイーン","The Theater of One":"円形劇場跡","The Vault of Singing Crystal":"響き合う水晶の間","Trinity Avowed":"トリニティ・アヴァウド","Trinity Seeker":"トリニティ・シーカー","Viscous Clot":"ヴィスカス・クロット","Why\\.\\.\\.won't\\.\\.\\.you\\.\\.\\.":"グオオオォォ…… 敗レル……ナンテ……"},replaceText:{"(?<!C)Rush":"突進","(?<!Inescapable )Entrapment":"掛罠","--adds--":"--雑魚--","--chains--":"--鎖--","1111-Tonze Swing":"1111トンズ・スイング","Above Board":"浮遊波","Act Of Mercy":"破天鋭刃風","Allegiant Arsenal":"ウェポンチェンジ","Aura Sphere":"闘気","Automatic Turret":"オートタレット","Baleful Blade":"豪剣強襲撃","Baleful Comet":"豪剣焔襲撃","Baleful Firestorm":"豪剣魔炎旋","Baleful Onslaught":"豪剣激烈斬","Baleful Swathe":"豪剣黒流破","Beck And Call To Arms":"攻撃命令","Blade Of Entropy":"氷炎刃","Blood And Bone":"波動斬","Bloody Wraith":"ブラッディ・レイス",Bombslinger:"爆弾投擲",Boost:"ためる","Bozjan Soldier":"ボズヤ・ソルジャー",Burn:"燃焼","Cleansing Slash":"乱命割殺斬","Coat Of Arms":"偏向防御",Coerce:"強要","Core Combustion":"心核熱","Crazed Rampage":"キリキリ舞い","Creeping Miasma":"瘴気流","Crushing Hoof":"重圧殺","Dead Iron":"熱拳振動波","Death Scythe":"デスサイズ","Devastating Bolt":"激雷",Devour:"捕食","Double Gambit":"幻影術","Elemental Brand":"氷炎の呪印","Elemental Impact":"着弾","Empyrean Iniquity":"天魔鬼神爆",Excruciation:"激痛","Falling Rock":"落石","Fateful Words":"呪いの言葉","Feral Howl":"フェラルハウル","Fiery Portent":"熱気術",Firebreathe:"ラーヴァブレス","First Mercy":"初手：鋭刃四刀の構え","Flailing Strike":"回転乱打","Flames Of Bozja":"フレイム・オブ・ボズヤ",Flashvane:"フラッシュアロー","Focused Tremor":"局所地震","Foe Splitter":"マキ割り","Fool's Gambit":"幻惑術","Forceful Strike":"剛力の一撃","Fourth Mercy":"四手：鋭刃四刀の構え",Fracture:"炸裂","Freedom Of Bozja":"リバティ・オブ・ボズヤ","Fury Of Bozja":"フューリー・オブ・ボズヤ","Gleaming Arrow":"グリッターアロー","Glory Of Bozja":"グローリー・オブ・ボズヤ","Gods Save The Queen":"ゴッド・セイブ・ザ・クイーン","Great Ball Of Fire":"火球","Gun Turret":"ガンタレット","Gunnhildr's Blades":"グンヒルドの剣","Head Down":"ビーストチャージ","Heaven's Wrath":"聖光爆裂斬","Higher Power":"雷気充填","Hot And Cold":"氷炎乱流","Hot Charge":"ホットチャージ","Hunter's Claw":"ハンタークロウ","Hysteric Assault":"ヒステリックアサルト","Ice Spikes":"アイススパイク","Icy Portent":"冷気術","Inescapable Entrapment":"掛罠祭り","Infernal Slash":"ヤーマスラッシュ","Invert Miasma":"反転瘴気操作","Iron Impact":"熱拳烈気砲","Iron Rose":"熱拳闘気砲","Iron Splitter":"熱拳地脈爆","Judgment Blade":"不動無明剣","Labyrinthine Fate":"迷宮王の呪い","Leaping Spark":"連雷","Left-Sided Shockwave":"レフトサイド・ショックウェーブ","Lethal Blow":"必殺の一撃","Lingering Miasma":"瘴気雲","Lots Cast":"魔爆発","Maelstrom's Bolt":"天鼓雷音稲妻斬","Malediction of Agony":"苦悶の呪詛","Malediction of Ruin":"破滅の呪詛","Mana Flame":"マナフレイム","Manifest Avatar":"分体生成","Manipulate Miasma":"瘴気操作","Memory of the Labyrinth":"迷宮王の大号令","Merciful Arc":"鋭刃舞踏扇","Merciful Blooms":"鋭刃花車","Merciful Breeze":"鋭刃雪風","Merciful Moon":"鋭刃月光","Mercy Fourfold":"鋭刃四刀流",Metamorphose:"性質変化","Misty Wraith":"ミスティ・レイス","Northswain's Glow":"北斗骨砕斬","Optimal Offensive":"武装突撃","Optimal Play":"武装戦技","Pawn Off":"旋回刃","Phantom Edge":"霊幻剣","Queen's Edict":"女王の大勅令","Queen's Justice":"処罰令","Queen's Shot":"全方位射撃","Queen's Will":"女王の勅令","Quick March":"行軍命令","Rapid Bolts":"多重雷","Rapid Sever":"滅多斬り",Reading:"解析","Relentless Battery":"連携戦技","Relentless Play":"連携命令","Rending Bolt":"雷鳴落","Reverberating Roar":"崩落誘発","Reversal Of Forces":"質量転換","Right-Sided Shockwave":"ライトサイド・ショックウェーブ","Ruins Golem":"ルーイン・ゴーレム","Sanguine Clot":"オウガリッシュ・クロット","Seasons Of Mercy":"鋭刃雪月花","Second Mercy":"二手：鋭刃四刀の構え","Secrets Revealed":"実体結像","Shield Omen":"盾の型","Shimmering Shot":"トゥインクルアロー","Shot In The Dark":"片手撃ち","Sniper Shot":"狙撃","Spiritual Sphere":"霊気","Spit Flame":"フレイムスピット","Spiteful Spirit":"闘気","Strongpoint Defense":"絶対防御","Summon Adds":"雑魚召喚","Summon(?! Adds)":"召喚","Sun's Ire":"焼討ち","Surge of Vigor":"奮発","Surging Flames":"火攻め","Surging Flood":"水攻め","Swirling Miasma":"瘴気輪","Sword Omen":"剣の型","The Ends":"十字斬","The Means":"十字撃","Third Mercy":"三手：鋭刃四刀の構え","Thunderous Discharge":"雷気発散","Turret's Tour":"跳弾乱舞","Undying Hatred":"超ねんりき","Unlucky Lot":"魔爆","Unrelenting Charge":"爆進","Unseen Eye":"花嵐の幻影","Unwavering Apparition":"羅刹の幻影","Verdant Path":"翠流派","Verdant Tempest":"翠流魔風塵","Vicious Swipe":"キリ揉み","Vile Wave":"悪意の波動","Viscous Clot":"ヴィスカス・クロット","Weave Miasma":"瘴気術","Weight Of Fortune":"過重力",Whack:"乱打","Winds Of Fate":"大烈風","Winds Of Weight":"過重烈風","Withering Curse":"こびとの呪い","Wrath Of Bozja":"ラース・オブ・ボズヤ"}},{locale:"cn",replaceSync:{"(?<!Crowned )Marchosias":"马可西亚斯","Aetherial Bolt":"魔弹","Aetherial Burst":"大魔弹","Aetherial Orb":"魔力块","Aetherial Sphere":"魔气","Aetherial Ward":"魔法障壁","Automatic Turret":"自动炮塔","Avowed Avatar":"誓约之分身","Ball Lightning":"雷球","Ball Of Fire":"火球","Bicolor Golem":"双色巨像","Bozjan Phantom":"博兹雅幻灵","Bozjan Soldier":"博兹雅士兵","Crowned Marchosias":"首领马可西亚斯",Dahu:"大兀","Grim Reaper":"死亡收割者","Gun Turret":"射击炮台","Immolating Flame":"大火焰","Pride of the Lion(?!ess)":"雄狮大厅","Pride of the Lioness":"雌狮大厅","Queen's Gunner":"女王枪手","Queen's Knight":"女王骑士","Queen's Soldier":"女王士兵","Queen's Warrior":"女王战士",Queensheart:"巫女大厅","Ruins Golem":"毁灭巨像","Sanguine Clot":"血色凝块","Seeker Avatar":"求道之分身","Soldier Avatar":"士兵的分身","Spark Arrow":"火光箭","Spiritual Sphere":"灵气","Stuffy Wraith":"沉闷幽灵","Stygimoloch Lord":"冥河之王","Stygimoloch Monk":"冥河武僧","Stygimoloch Warrior":"冥河战士","Tempestuous Orb":"大冰球","The Hall of Hieromancy":"神谕所","The Hall of Supplication":"大祈祷所","The Path of Divine Clarity":"生命至圣所","The Queen":"天佑女王","The Theater of One":"圆形剧场遗迹","The Vault of Singing Crystal":"和鸣水晶之间","Trinity Avowed":"誓约之三位一体","Trinity Seeker":"求道之三位一体","Viscous Clot":"粘液凝块","Why\\.\\.\\.won't\\.\\.\\.you\\.\\.\\.":"呜哦哦哦哦…… 难道会……输掉吗……"},replaceText:{"(?<!C)Rush":"突进","(?<!Inescapable )Entrapment":"设置陷阱","--Spite Check--":"--斗气波--","--adds--":"--小怪--","--bleed--":"--出血--","--chains--":"--锁链--","--stunned--":"--眩晕--","--tethers--":"--连线--","--unstunned--":"--眩晕结束--","1111-Tonze Swing":"千百十一吨回转","Above Board":"浮游波","Act Of Mercy":"破天慈刃风","Allegiant Arsenal":"变换武器","Aura Sphere":"斗气","Automatic Turret":"自动炮塔","Baleful Blade":"豪剑强袭击","Baleful Comet":"豪剑焰袭击","Baleful Firestorm":"豪剑魔炎旋","Baleful Onslaught":"豪剑激烈斩","Baleful Swathe":"豪剑黑流破","Beck And Call To Arms":"攻击命令","Blade Of Entropy":"冰炎刃","Blood And Bone":"波动斩","Bloody Wraith":"血腥幽灵",Bombslinger:"投掷炸弹",Boost:"蓄力","Bozjan Soldier":"博兹雅士兵",Burn:"燃烧","Cleansing Slash":"乱命割杀斩","Coat Of Arms":"偏向防御",Coerce:"强迫","Core Combustion":"核心燃烧","Crazed Rampage":"狂暴乱舞","Creeping Miasma":"瘴气流","Crushing Hoof":"重压杀","Dead Iron":"热拳振动波","Death Scythe":"死镰","Devastating Bolt":"激雷",Devour:"捕食","Double Gambit":"幻影术","Elemental Arrow":"元素箭","Elemental Blast":"元素爆破","Elemental Brand":"冰炎咒印","Elemental Impact":"中弹","Empyrean Iniquity":"天魔鬼神爆",Excruciation:"剧痛","Falling Rock":"落石","Fateful Words":"诅咒的危言","Feral Howl":"野性嚎叫","Fiery Portent":"热浪术",Firebreathe:"岩浆吐息","First Mercy":"慈悲四刀第一念","Flailing Strike":"回转乱打","Flames Of Bozja":"博兹雅火焰",Flashvane:"闪光箭","Focused Tremor":"局部地震","Foe Splitter":"劈裂","Fool's Gambit":"幻惑术","Forceful Strike":"刚力一击","Fourth Mercy":"慈悲四刀第四念",Fracture:"炸裂","Freedom Of Bozja":"博兹雅之自由","Fury Of Bozja":"博兹雅之怒","Gleaming Arrow":"闪耀箭","Glory Of Bozja":"博兹雅之荣","Gods Save The Queen":"神佑女王","Great Ball Of Fire":"火球","Gun Turret":"射击炮台","Gunnhildr's Blades":"女王之刃","Head Down":"兽性冲击","Heaven's Wrath":"圣光爆裂斩","Higher Power":"雷气充填","Hot And Cold":"冰炎乱流","Hot Charge":"炽热冲锋","Hunter's Claw":"狩猎者之爪","Hysteric Assault":"癫狂突袭","Ice Spikes":"冰棘屏障","Icy Portent":"寒气术","Inescapable Entrapment":"陷阱狂欢","Infernal Slash":"地狱斩","Invert Miasma":"瘴气反转","Iron Impact":"热拳烈气炮","Iron Rose":"热拳斗气炮","Iron Splitter":"热拳地脉爆","Judgment Blade":"不动无明剑","Labyrinthine Fate":"迷宫王的诅咒","Leaping Spark":"连雷","Left-Sided Shockwave":"左侧震荡波","Lethal Blow":"必杀一击","Lingering Miasma":"瘴气云","Lots Cast":"魔爆炸","Maelstrom's Bolt":"天鼓雷音惊电斩","Malediction of Agony":"苦闷的诅咒","Malediction of Ruin":"破灭的诅咒","Mana Flame":"魔力之炎","Manifest Avatar":"生成分裂体","Manipulate Miasma":"操作瘴气","Memory of the Labyrinth":"迷宫王的大号令","Merciful Arc":"慈悲舞动扇","Merciful Blooms":"慈悲花车","Merciful Breeze":"慈悲雪风","Merciful Moon":"慈悲月光","Mercy Fourfold":"慈悲四刀流",Metamorphose:"变换属性","Misty Wraith":"迷雾幽灵","Northswain's Glow":"北斗骨碎斩","Optimal Offensive":"武装突击","Optimal Play":"武装战技","Pawn Off":"旋回刃","Phantom Edge":"灵幻剑","Queen's Edict":"女王的大敕令","Queen's Justice":"处罚令","Queen's Shot":"全方位射击","Queen's Will":"女王的敕令","Quick March":"行军指令","Rapid Bolts":"多重雷","Rapid Sever":"急促斩击",Reading:"解析","Relentless Battery":"协作战技","Relentless Play":"协作指令","Rending Bolt":"雷鸣落","Reverberating Roar":"引发崩塌","Reversal Of Forces":"质量转换","Right-Sided Shockwave":"右侧震荡波","Ruins Golem":"毁灭巨像","Sanguine Clot":"血色凝块","Seasons Of Mercy":"慈悲雪月花","Second Mercy":"慈悲四刀第二念","Secrets Revealed":"实体成像","Shield Omen":"盾型","Shimmering Shot":"闪烁箭","Shot In The Dark":"单手射击","Sniper Shot":"狙击","Spiritual Sphere":"灵气","Spit Flame":"火涎","Spiteful Spirit":"斗气","Strongpoint Defense":"绝对防御","Summon Adds":"召唤小怪","Summon(?! Adds)":"召唤","Sun's Ire":"太阳之怒","Surge of Vigor":"奋发","Surging Flames":"火攻","Surging Flood":"水攻","Swirling Miasma":"瘴气圈","Sword Omen":"剑型","The Ends":"十字斩","The Means":"十字击","Third Mercy":"慈悲四刀第三念","Thunderous Discharge":"雷气散发","Turret's Tour":"跳弹乱舞","Undying Hatred":"超念力","Unlucky Lot":"魔爆","Unrelenting Charge":"高速冲锋","Unseen Eye":"风花舞的幻影","Unwavering Apparition":"罗刹的幻影","Verdant Path":"翠青流","Verdant Tempest":"翠青魔风尘","Vicious Swipe":"狂暴回转","Vile Wave":"恶意的波动","Viscous Clot":"粘液凝块","Weave Miasma":"瘴气术","Weight Of Fortune":"过重力",Whack:"乱打","Winds Of Fate":"大烈风","Winds Of Weight":"过重烈风","Withering Curse":"小人诅咒","Wrath Of Bozja":"博兹雅之愤"}},{locale:"tc",replaceSync:{"(?<!Crowned )Marchosias":"馬可西亞斯","Aetherial Bolt":"魔彈","Aetherial Burst":"大魔彈","Aetherial Orb":"魔力塊","Aetherial Sphere":"魔氣","Aetherial Ward":"魔法障壁","Automatic Turret":"自動砲臺","Avowed Avatar":"誓約之分身","Ball Lightning":"雷球","Ball Of Fire":"火球","Bicolor Golem":"雙色魔像","Bozjan Phantom":"博茲雅幻靈","Bozjan Soldier":"博茲雅士兵","Crowned Marchosias":"首領馬可西亞斯",Dahu:"大兀","Grim Reaper":"死亡收割者","Gun Turret":"射擊砲臺","Immolating Flame":"大火焰","Pride of the Lion(?!ess)":"雄獅大廳","Pride of the Lioness":"雌獅大廳","Queen's Gunner":"女王槍手","Queen's Knight":"女王騎士","Queen's Soldier":"女王士兵","Queen's Warrior":"女王戰士",Queensheart:"巫女大廳","Ruins Golem":"毀滅魔像","Sanguine Clot":"血色凝塊","Seeker Avatar":"求道之分身","Soldier Avatar":"士兵的分身","Spark Arrow":"火光箭","Spiritual Sphere":"靈氣","Stuffy Wraith":"沉悶幽靈","Stygimoloch Lord":"冥河之王","Stygimoloch Monk":"冥河武僧","Stygimoloch Warrior":"冥河戰士","Tempestuous Orb":"大冰球","The Hall of Hieromancy":"神諭所","The Hall of Supplication":"大祈禱所","The Path of Divine Clarity":"生命至聖所","The Queen":"天佑女王","The Theater of One":"圓形劇場遺跡","The Vault of Singing Crystal":"和鳴水晶之間","Trinity Avowed":"誓約之三位一體","Trinity Seeker":"求道之三位一體","Viscous Clot":"黏液凝塊","Why\\.\\.\\.won't\\.\\.\\.you\\.\\.\\.":"嗚哦哦哦哦…… 難道會……輸掉嗎……"},replaceText:{"(?<!C)Rush":"突進","(?<!Inescapable )Entrapment":"設置陷阱","--Spite Check--":"--鬥氣波--","--adds--":"--小怪--","--bleed--":"--出血--","--chains--":"--鎖鏈--","--stunned--":"--眩暈--","--tethers--":"--連線--","--unstunned--":"--眩暈結束--","1111-Tonze Swing":"千百十一噸迴轉","Above Board":"浮游波","Act Of Mercy":"破天慈刃風","Allegiant Arsenal":"變換武器","Aura Sphere":"鬥氣","Automatic Turret":"自動砲塔","Baleful Blade":"豪劍強襲擊","Baleful Comet":"豪劍焰襲擊","Baleful Firestorm":"豪劍魔炎旋","Baleful Onslaught":"豪劍激烈斬","Baleful Swathe":"豪劍黑流破","Beck And Call To Arms":"攻擊命令","Blade Of Entropy":"冰炎刃","Blood And Bone":"波動斬","Bloody Wraith":"血腥幽靈",Bombslinger:"投擲炸彈",Boost:"蓄力","Bozjan Soldier":"博茲雅士兵",Burn:"燃燒","Cleansing Slash":"亂命割殺斬","Coat Of Arms":"偏向防禦",Coerce:"強迫","Core Combustion":"核心燃燒","Crazed Rampage":"狂暴亂舞","Creeping Miasma":"瘴氣流","Crushing Hoof":"重壓殺","Dead Iron":"熱拳振動波","Death Scythe":"デスサイズ","Devastating Bolt":"激雷",Devour:"捕食","Double Gambit":"幻影術","Elemental Arrow":"熱浪箭","Elemental Blast":"強效凍結彈","Elemental Brand":"冰炎咒印","Elemental Impact":"轟擊","Empyrean Iniquity":"天魔鬼神爆",Excruciation:"劇痛","Falling Rock":"落石","Fateful Words":"詛咒的危言","Feral Howl":"野性嚎叫","Fiery Portent":"熱浪術",Firebreathe:"岩漿吐息","First Mercy":"慈悲四刀第一念","Flailing Strike":"迴轉亂打","Flames Of Bozja":"博茲雅火焰",Flashvane:"閃光箭","Focused Tremor":"局部地震","Foe Splitter":"劈裂","Fool's Gambit":"幻惑術","Forceful Strike":"剛力一擊","Fourth Mercy":"慈悲四刀第四念",Fracture:"炸裂","Freedom Of Bozja":"博茲雅之自由","Fury Of Bozja":"博茲雅之怒","Gleaming Arrow":"閃耀箭","Glory Of Bozja":"博茲雅之榮","Gods Save The Queen":"神佑女王","Great Ball Of Fire":"火球","Gun Turret":"射擊砲臺","Gunnhildr's Blades":"女王之刃","Head Down":"獸性衝擊","Heaven's Wrath":"聖光爆裂斬","Higher Power":"雷氣充填","Hot And Cold":"冰炎亂流","Hot Charge":"熾熱衝鋒","Hunter's Claw":"狩獵者之爪","Hysteric Assault":"癲狂突襲","Ice Spikes":"冰棘屏障","Icy Portent":"寒氣術","Inescapable Entrapment":"陷阱狂歡","Infernal Slash":"地獄斬","Invert Miasma":"瘴氣反轉","Iron Impact":"熱拳烈氣砲","Iron Rose":"熱拳鬥氣砲","Iron Splitter":"熱拳地脈爆","Judgment Blade":"不動無明劍","Labyrinthine Fate":"迷宮王的詛咒","Leaping Spark":"連雷","Left-Sided Shockwave":"左側衝擊狂潮","Lethal Blow":"必殺一擊","Lingering Miasma":"瘴氣雲","Lots Cast":"魔爆炸","Maelstrom's Bolt":"天鼓雷音閃電斬","Malediction of Agony":"苦悶的詛咒","Malediction of Ruin":"破滅的詛咒","Mana Flame":"魔力之炎","Manifest Avatar":"生成分裂體","Manipulate Miasma":"操作瘴氣","Memory of the Labyrinth":"迷宮王的大號令","Merciful Arc":"慈悲舞動扇","Merciful Blooms":"慈悲花車","Merciful Breeze":"慈悲雪風","Merciful Moon":"慈悲月光","Mercy Fourfold":"慈悲四刀流",Metamorphose:"變換屬性","Misty Wraith":"迷霧幽靈","Northswain's Glow":"北斗骨碎斬","Optimal Offensive":"武裝突擊","Optimal Play":"武裝戰技","Pawn Off":"旋回刃","Phantom Edge":"靈幻劍","Queen's Edict":"女王的大敕令","Queen's Justice":"處罰令","Queen's Shot":"全方位射擊","Queen's Will":"女王的敕令","Quick March":"行軍指令","Rapid Bolts":"多重雷","Rapid Sever":"急促斬擊",Reading:"解析","Relentless Battery":"協作戰技","Relentless Play":"協作指令","Rending Bolt":"雷鳴落","Reverberating Roar":"引發崩塌","Reversal Of Forces":"品質轉換","Right-Sided Shockwave":"右側衝擊狂潮","Ruins Golem":"毀滅魔像","Sanguine Clot":"血色凝塊","Seasons Of Mercy":"慈悲雪月花","Second Mercy":"慈悲四刀第二念","Secrets Revealed":"實體成像","Shield Omen":"盾型","Shimmering Shot":"閃爍箭","Shot In The Dark":"單手射擊","Sniper Shot":"狙擊","Spiritual Sphere":"靈氣","Spit Flame":"火涎","Spiteful Spirit":"鬥氣","Strongpoint Defense":"絕對防禦","Summon Adds":"召喚","Summon(?! Adds)":"召喚","Sun's Ire":"太陽之怒","Surge of Vigor":"奮發","Surging Flames":"火攻","Surging Flood":"水攻","Swirling Miasma":"瘴氣圈","Sword Omen":"劍型","The Ends":"十字斬","The Means":"十字擊","Third Mercy":"慈悲四刀第三念","Thunderous Discharge":"雷氣散發","Turret's Tour":"跳彈亂舞","Undying Hatred":"超念力","Unlucky Lot":"魔爆","Unrelenting Charge":"高速衝鋒","Unseen Eye":"風花舞的幻影","Unwavering Apparition":"羅剎的幻影","Verdant Path":"翠青流","Verdant Tempest":"翠青魔風塵","Vicious Swipe":"狂暴迴轉","Vile Wave":"惡意的波動","Viscous Clot":"黏液凝塊","Weave Miasma":"瘴氣術","Weight Of Fortune":"過重力",Whack:"亂打","Winds Of Fate":"大烈風","Winds Of Weight":"過重烈風","Withering Curse":"小人詛咒","Wrath Of Bozja":"博茲雅之憤"}},{locale:"ko",replaceSync:{"(?<!Crowned )Marchosias":"마르코시아스","Aetherial Bolt":"마탄","Aetherial Burst":"대마탄","Aetherial Orb":"마력 덩어리","Aetherial Sphere":"마기","Aetherial Ward":"마법 장벽","Automatic Turret":"자동포탑","Avowed Avatar":"맹세의 분열체","Ball Lightning":"뇌구","Ball Of Fire":"화염구","Bicolor Golem":"두 빛깔 골렘","Bozjan Phantom":"보즈야 유령","Bozjan Soldier":"보즈야 병사","Crowned Marchosias":"우두머리 마르코시아스",Dahu:"다후","Grim Reaper":"음산한 난도자","Gun Turret":"총포탑","Immolating Flame":"대화염","Pride of the Lion(?!ess)":"수사자의 방","Pride of the Lioness":"암사자의 방","Queen's Gunner":"여왕의 총사","Queen's Knight":"여왕의 기사","Queen's Soldier":"여왕의 병사","Queen's Warrior":"여왕의 전사",Queensheart:"무녀들의 방","Ruins Golem":"유적 골렘","Sanguine Clot":"핏빛 멍울","Seeker Avatar":"탐구의 분열체","Soldier Avatar":"병사 분열체","Spark Arrow":"불꽃 화살","Spiritual Sphere":"영기","Stuffy Wraith":"케케묵은 망령","Stygimoloch Lord":"스티키몰로크 군주","Stygimoloch Monk":"스티키몰로크","Stygimoloch Warrior":"스티기몰로크 전사","Tempestuous Orb":"거대 얼음 구체","The Hall of Hieromancy":"신탁소","The Hall of Supplication":"대기도소","The Path of Divine Clarity":"생명의 지성소","The Queen":"세이브 더 퀸","The Theater of One":"원형 극장 옛터","The Vault of Singing Crystal":"공명하는 수정의 방","Trinity Avowed":"맹세의 삼위일체","Trinity Seeker":"탐구의 삼위일체","Viscous Clot":"찐득한 멍울","Why\\.\\.\\.won't\\.\\.\\.you\\.\\.\\.":"그어어어어…… 내가…… 지다니……"},replaceText:{"(?<!C)Rush":"돌진","(?<!Inescapable )Entrapment":"함정 놓기","--Spite Check--":"--투기파--","--adds--":"--쫄--","--bleed--":"--고통--","--chains--":"--사슬--","--stunned--":"--기절--","--tethers--":"--선 연결--","--unstunned--":"--기절풀림--","1111-Tonze Swing":"1111톤즈 휘두르기","Above Board":"부유파","Act Of Mercy":"예리한 파천풍","Allegiant Arsenal":"무기 변경","Aura Sphere":"투기","Automatic Turret":"자동포탑","Baleful Blade":"호검 강습 공격","Baleful Comet":"호검 화염 습격","Baleful Firestorm":"호검 마염선","Baleful Onslaught":"호검 격렬참","Baleful Swathe":"호검 흑류파","Beck And Call To Arms":"공격 명령","Blade Of Entropy":"얼음불 칼날","Blood And Bone":"파동참","Bloody Wraith":"핏빛 망령",Bombslinger:"폭탄 투척",Boost:"힘 모으기","Bozjan Soldier":"보즈야 병사",Burn:"연소","Cleansing Slash":"난명할살참","Coat Of Arms":"편향 방어",Coerce:"강요","Core Combustion":"심핵열","Crazed Rampage":"나사 튕기기","Creeping Miasma":"독기 흐름","Crushing Hoof":"육중한 압살","Dead Iron":"불주먹 진동파","Death Scythe":"죽음의 낫","Devastating Bolt":"격뢰",Devour:"포식","Double Gambit":"환영술","Elemental Arrow":"속성 화살","Elemental Blast":"속성 운석 폭발","Elemental Brand":"얼음불 저주","Elemental Impact":"착탄","Empyrean Iniquity":"천마귀신폭",Excruciation:"격통","Falling Rock":"낙석","Fateful Words":"저주의 말","Feral Howl":"야성의 포효","Fiery Portent":"열기술",Firebreathe:"용암숨","First Mercy":"예리한 첫 번째 검","Flailing Strike":"회전 난타","Flames Of Bozja":"보즈야 플레임",Flashvane:"섬광 화살","Focused Tremor":"국소 지진","Foe Splitter":"장작 패기","Fool's Gambit":"환혹술","Forceful Strike":"강력한 일격","Fourth Mercy":"예리한 네 번째 검",Fracture:"작렬","Freedom Of Bozja":"보즈야의 자유","Fury Of Bozja":"보즈야의 분노","Gleaming Arrow":"현란한 화살","Glory Of Bozja":"보즈야의 영광","Gods Save The Queen":"갓 세이브 더 퀸","Great Ball Of Fire":"불덩이","Gun Turret":"총포탑","Gunnhildr's Blades":"군힐드의 검","Head Down":"야수 돌격","Heaven's Wrath":"성광폭렬참","Higher Power":"화력 보강","Hot And Cold":"빙염난류","Hot Charge":"맹렬한 돌진","Hunter's Claw":"사냥꾼의 발톱","Hysteric Assault":"발작 습격","Ice Spikes":"얼음 보호막","Icy Portent":"냉기술","Inescapable Entrapment":"함정 대잔치","Infernal Slash":"연옥 베기","Invert Miasma":"반전 독기 조작","Iron Impact":"불주먹 열기포","Iron Rose":"불주먹 투기포","Iron Splitter":"불주먹 지맥 폭발","Judgment Blade":"부동무명검","Labyrinthine Fate":"미궁왕의 저주","Leaping Spark":"연속 번개","Left-Sided Shockwave":"왼쪽 충격파","Lethal Blow":"필살의 일격","Lingering Miasma":"독기 구름","Lots Cast":"마폭발","Maelstrom's Bolt":"천고뇌음 번개 베기","Malediction of Agony":"고통의 저주","Malediction of Ruin":"파멸의 저주","Mana Flame":"마나 불꽃","Manifest Avatar":"분열체 생성","Manipulate Miasma":"독기 조작","Memory of the Labyrinth":"미궁왕의 대호령","Merciful Arc":"예리한 부채검","Merciful Blooms":"예리한 화차","Merciful Breeze":"예리한 설풍","Merciful Moon":"예리한 월광","Mercy Fourfold":"예리한 사도류",Metamorphose:"성질 변화","Misty Wraith":"안개 망령","Northswain's Glow":"북두골쇄참","Optimal Offensive":"무장 돌격","Optimal Play":"무장 전술","Pawn Off":"선회인","Phantom Edge":"영환검","Queen's Edict":"여왕의 대칙령","Queen's Justice":"처벌령","Queen's Shot":"전방위 사격","Queen's Will":"여왕의 칙령","Quick March":"행군 명령","Rapid Bolts":"다중 번개","Rapid Sever":"마구 베기",Reading:"해석","Relentless Battery":"연계 전술","Relentless Play":"연계 명령","Rending Bolt":"번개 떨구기","Reverberating Roar":"낙석 유발","Reversal Of Forces":"질량 전환","Right-Sided Shockwave":"오른쪽 충격파","Ruins Golem":"유적 골렘","Sanguine Clot":"핏빛 멍울","Seasons Of Mercy":"예리한 설월화","Second Mercy":"예리한 두 번째 검","Secrets Revealed":"실체 이루기","Shield Omen":"방패 태세","Shimmering Shot":"반짝반짝 화살","Shot In The Dark":"한손 쏘기","Sniper Shot":"저격","Spiritual Sphere":"영기","Spit Flame":"화염 뱉기","Spiteful Spirit":"투기","Strongpoint Defense":"절대 방어","Summon Adds":"쫄 소환","Summon(?! Adds)":"소환","Sun's Ire":"태워 없애기","Surge of Vigor":"발분","Surging Flames":"불공격","Surging Flood":"물공격","Swirling Miasma":"독기 고리","Sword Omen":"검 태세","The Ends":"십자참","The Means":"십자격","Third Mercy":"예리한 세 번째 검","Thunderous Discharge":"번개 발산","Turret's Tour":"도탄난무","Undying Hatred":"초염력","Unlucky Lot":"마폭","Unrelenting Charge":"폭주 돌진","Unseen Eye":"꽃폭풍의 환영","Unwavering Apparition":"나찰의 환영","Verdant Path":"취일문 유파","Verdant Tempest":"취일문 마풍진","Vicious Swipe":"나사 돌리기","Vile Wave":"악의의 파동","Viscous Clot":"찐득한 멍울","Weave Miasma":"독기술","Weight Of Fortune":"무거운 무게",Whack:"난타","Winds Of Fate":"대열풍","Winds Of Weight":"무거운 바람","Withering Curse":"작아지는 저주","Wrath Of Bozja":"보즈야의 격노"}}]},delubrum_reginae_savage_default=triggerSet;__add("05-shb/eureka/delubrum_reginae_savage.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
1000.0 "--sync--" AddedCombatant { name: "Viscous Clot" } window 1000,0
1000.0 "--Reset--" AddedCombatant { name: "Trinity Seeker" } window 0,1000 jump 0
1000.0 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" } window 1000,0
1005.3 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1012.1 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1024.1 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1025.4 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1027.5 "Bozjan Soldier x2" AddedCombatant { name: "Bozjan Soldier" }
1036.1 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1044.9 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1048.2 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1060.2 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1065.1 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1072.4 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1077.1 "Bozjan Soldier x2" AddedCombatant { name: "Bozjan Soldier" }
1084.3 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1085.0 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1096.1 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1105.2 "Sanguine Clot x3" AddedCombatant { name: "Sanguine Clot" }
1108.3 "Viscous Clot x2" AddedCombatant { name: "Viscous Clot" }
1120.0 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1125.2 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1127.4 "Bozjan Soldier x2" AddedCombatant { name: "Bozjan Soldier" }
1132.2 "Viscous Clot" AddedCombatant { name: "Viscous Clot" }
1144.2 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1156.2 "Viscous Clot x3" AddedCombatant { name: "Viscous Clot" }
1162.1 "Viscous Clot" AddedCombatant { name: "Viscous Clot" }
1165.4 "Sanguine Clot x2" AddedCombatant { name: "Sanguine Clot" }
1168.2 "Viscous Clot x2" AddedCombatant { name: "Viscous Clot" }
1172.7 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1177.4 "Bozjan Soldier x2" AddedCombatant { name: "Bozjan Soldier" }
1192.2 "Viscous Clot" AddedCombatant { name: "Viscous Clot" }
1204.2 "Viscous Clot x2" AddedCombatant { name: "Viscous Clot" }
1225.1 "Sanguine Clot" AddedCombatant { name: "Sanguine Clot" }
1227.2 "Bozjan Soldier x2" AddedCombatant { name: "Bozjan Soldier" }
1233.1 "Sanguine Clot x4" AddedCombatant { name: "Sanguine Clot" }
1277.3 "Bozjan Soldier x2" AddedCombatant { name: "Bozjan Soldier" }
1297.3 "Grim Reaper Enrage" AddedCombatant { name: "Grim Reaper" } window 300,10
1302.3 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1305.3 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1308.3 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1311.3 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1314.4 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1317.4 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1320.4 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1323.5 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1326.5 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1327.3 "Bozjan Soldier x2" AddedCombatant { name: "Bozjan Soldier" }
1329.5 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1332.6 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1335.6 "Death Scythe" Ability { id: "5747", source: "Grim Reaper" } window 5,10
1338.6 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1341.7 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" } window 10,10
1341.7 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1344.7 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1347.7 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1350.8 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1353.8 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1356.8 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
1359.8 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2000.0 "--sync--" NameToggle { name: "Bicolor Golem", toggle: "01" } window 2000,0
2000.0 "--Reset--" AddedCombatant { name: "Trinity Seeker" } window 0,1000 jump 0
2025.2 "Core Combustion" Ability { id: "5745", source: "Bicolor Golem" } window 2030,10
2026.1 "--bleed--" # from blue golem
2029.9 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2032.1 "--sync--" StartsUsing { id: "5558", source: "Bicolor Golem" } window 20,10
2037.1 "Metamorphose" Ability { id: "5558", source: "Bicolor Golem" }
2069.9 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2071.3 "--sync--" StartsUsing { id: "5558", source: "Bicolor Golem" } window 20,10
2076.3 "Metamorphose" Ability { id: "5558", source: "Bicolor Golem" }
2109.7 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2140.1 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2160.2 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2170.3 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2180.3 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2189.9 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2199.9 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2209.9 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2220.0 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2230.0 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2240.0 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2250.1 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2260.0 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2270.0 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2280.1 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2290.1 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2299.7 "Grim Reaper Enrage" AddedCombatant { name: "Grim Reaper" }
2300.2 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2305.0 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2308.0 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2310.1 "Ruins Golem x2" AddedCombatant { name: "Ruins Golem" }
2311.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2314.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2317.1 "Death Scythe" Ability { id: "5747", source: "Grim Reaper" } window 5,10
2320.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2323.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2326.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2329.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2332.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2335.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
2338.1 "Death Scythe" #Ability { id: "5747", source: "Grim Reaper" }
4000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "E1B" } window 20000,0
4000.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,2000 jump 0
4006.4 "--sync--" StartsUsing { id: "5AD3", source: "Trinity Seeker" } window 20,20
4011.4 "Verdant Tempest" Ability { id: "5AD3", source: "Trinity Seeker" }
4015.6 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4020.0 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4028.2 "First Mercy" Ability { id: "5B61", source: "Trinity Seeker" }
4031.4 "Second Mercy" Ability { id: "5B62", source: "Trinity Seeker" }
4034.6 "Third Mercy" Ability { id: "5B63", source: "Trinity Seeker" }
4037.8 "Fourth Mercy" Ability { id: "5B64", source: "Trinity Seeker" }
4040.2 "Mercy Fourfold 1" #Ability { id: "5B94", source: "Trinity Seeker" }
4042.1 "Mercy Fourfold 2" #Ability { id: "5B94", source: "Trinity Seeker" }
4042.8 "Seasons Of Mercy" Ability { id: "5AC7", source: "Seeker Avatar" }
4044.0 "Mercy Fourfold 3" #Ability { id: "5B94", source: "Trinity Seeker" }
4045.9 "Mercy Fourfold 4" #Ability { id: "5B94", source: "Trinity Seeker" }
4047.3 "Merciful Breeze" Ability { id: "5AC8", source: "Trinity Seeker" }
4048.8 "Merciful Moon" Ability { id: "5AC9", source: "Aetherial Orb" }
4051.3 "Merciful Breeze" Ability { id: "5AC8", source: "Trinity Seeker" }
4054.7 "Merciful Blooms" Ability { id: "5ACA", source: "Trinity Seeker" }
4062.0 "Verdant Tempest" Ability { id: "5AD3", source: "Trinity Seeker" }
4074.2 "Merciful Arc" Ability { id: "5AD4", source: "Trinity Seeker" }
4076.5 "--sync--" StartsUsing { id: "5A98", source: "Trinity Seeker" } window 80,20
4079.5 "Verdant Path" Ability { id: "5A98", source: "Trinity Seeker" }
4084.1 "Baleful Swathe" Ability { id: "5AD0", source: "Trinity Seeker" }
4092.2 "Baleful Onslaught" Ability { id: "5AD5", source: "Trinity Seeker" }
4099.3 "Phantom Edge" Ability { id: "5ABD", source: "Trinity Seeker" }
4105.5 "Baleful Onslaught" Ability { id: "5AD6", source: "Trinity Seeker" }
4115.6 "Phantom Edge?" Ability { id: "5ABD", source: "Trinity Seeker" }
4117.8 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4118.4 "--chains--" duration 3.1
4126.9 "Baleful Blade" Ability { id: "5AB[EF]", source: "Trinity Seeker" }
4132.1 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4138.8 "Baleful Comet 1" #Ability { id: "5AD7", source: "Seeker Avatar" }
4139.8 "Baleful Comet 2" #Ability { id: "5AD7", source: "Seeker Avatar" }
4140.8 "Baleful Comet 3" #Ability { id: "5AD7", source: "Seeker Avatar" }
4141.8 "Baleful Comet 4" #Ability { id: "5AD7", source: "Seeker Avatar" }
4142.2 "Phantom Edge?" Ability { id: "5ABD", source: "Trinity Seeker" }
4144.4 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4146.4 "Baleful Firestorm 1" #Ability { id: "5AD8", source: "Seeker Avatar" }
4148.4 "Baleful Firestorm 2" #Ability { id: "5AD8", source: "Seeker Avatar" }
4150.4 "Baleful Firestorm 3" #Ability { id: "5AD8", source: "Seeker Avatar" }
4152.4 "Baleful Firestorm 4" #Ability { id: "5AD8", source: "Seeker Avatar" }
4153.5 "Baleful Blade" Ability { id: "5AB[EF]", source: "Trinity Seeker" }
4162.6 "Verdant Tempest" Ability { id: "5AD3", source: "Trinity Seeker" }
4168.7 "--sync--" StartsUsing { id: "5A99", source: "Trinity Seeker" } window 200,20
4171.7 "Verdant Path" Ability { id: "5A99", source: "Trinity Seeker" }
4176.6 "Iron Impact" Ability { id: "5AD2", source: "Trinity Seeker" }
4180.7 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4184.9 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4196.6 "--jump--" Ability { id: "5A9A", source: "Trinity Seeker" }
4197.7 "Iron Rose" Ability { id: "5AD9", source: "Seeker Avatar" }
4203.5 "Iron Splitter" Ability { id: "5AC0", source: "Trinity Seeker" }
4207.7 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4211.9 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4216.1 "--jump--" Ability { id: "5A9A", source: "Trinity Seeker" }
4223.0 "Iron Splitter" Ability { id: "5AC0", source: "Trinity Seeker" }
4225.2 "Dead Iron" Ability { id: "5ACC", source: "Seeker Avatar" }
4228.3 "--jump--" Ability { id: "5A9A", source: "Trinity Seeker" }
4232.5 "Dead Iron" Ability { id: "5B44", source: "Seeker Avatar" }
4235.1 "Iron Splitter" Ability { id: "5AC0", source: "Trinity Seeker" }
4239.9 "Iron Rose" Ability { id: "5AD9", source: "Seeker Avatar" }
4251.3 "Verdant Tempest" Ability { id: "5AD3", source: "Trinity Seeker" }
4262.8 "--sync--" StartsUsing { id: "5A97", source: "Trinity Seeker" } window 300,10
4265.8 "Verdant Path" Ability { id: "5A97", source: "Trinity Seeker" }
4270.4 "Act Of Mercy" Ability { id: "5ACF", source: "Trinity Seeker" }
4276.5 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4280.8 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4286.9 "Baleful Comet 1" #Ability { id: "5AD7", source: "Seeker Avatar" }
4287.9 "Baleful Comet 2" #Ability { id: "5AD7", source: "Seeker Avatar" }
4288.9 "Baleful Comet 3" #Ability { id: "5AD7", source: " Seeker Avatar" }
4289.9 "Baleful Comet 4" #Ability { id: "5AD7", source: "Seeker Avatar" }
4290.9 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4294.5 "Baleful Firestorm" #Ability { id: "5AD8", source: "Seeker Avatar" }
4295.1 "First Mercy" Ability { id: "5B61", source: "Trinity Seeker" }
4296.5 "Baleful Firestorm" #Ability { id: "5AD8", source: "Seeker Avatar" }
4298.3 "Second Mercy" Ability { id: "5B62", source: "Trinity Seeker" }
4298.5 "Baleful Firestorm" #Ability { id: "5AD8", source: "Seeker Avatar" }
4300.5 "Baleful Firestorm" #Ability { id: "5AD8", source: "Seeker Avatar" }
4301.5 "Third Mercy" Ability { id: "5B63", source: "Trinity Seeker" }
4304.7 "Fourth Mercy" Ability { id: "5B64", source: "Trinity Seeker" }
4307.1 "Mercy Fourfold 1" #Ability { id: "5B94", source: "Trinity Seeker" }
4309.0 "Mercy Fourfold 2" #Ability { id: "5B94", source: "Trinity Seeker" }
4309.7 "Seasons Of Mercy" Ability { id: "5AC7", source: "Seeker Avatar" }
4311.0 "Mercy Fourfold 3" #Ability { id: "5B94", source: "Trinity Seeker" }
4312.9 "Mercy Fourfold 4" #Ability { id: "5B94", source: "Trinity Seeker" }
4314.3 "Merciful Breeze" Ability { id: "5AC8", source: "Trinity Seeker" }
4315.8 "Merciful Moon" Ability { id: "5AC9", source: "Aetherial Orb" }
4318.4 "Merciful Breeze" Ability { id: "5AC8", source: "Trinity Seeker" }
4321.8 "Merciful Blooms" Ability { id: "5ACA", source: "Trinity Seeker" }
4325.1 "--chains--" duration 3.1
4335.2 "Verdant Tempest" Ability { id: "5AD3", source: "Trinity Seeker" }
4346.5 "Merciful Arc" Ability { id: "5AD4", source: "Trinity Seeker" }
4349.7 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4354.0 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4361.2 "First Mercy" Ability { id: "5B61", source: "Trinity Seeker" }
4364.4 "Second Mercy" Ability { id: "5B62", source: "Trinity Seeker" }
4365.4 "--jump--" Ability { id: "5A9A", source: "Seeker Avatar" }
4367.6 "Third Mercy" Ability { id: "5B63", source: "Trinity Seeker" }
4370.8 "Fourth Mercy" Ability { id: "5B64", source: "Trinity Seeker" }
4371.6 "Iron Splitter" Ability { id: "5AC0", source: "Seeker Avatar" }
4373.2 "Mercy Fourfold 1" #Ability { id: "5B94", source: "Trinity Seeker" }
4375.1 "Mercy Fourfold 2" #Ability { id: "5B94", source: "Trinity Seeker" }
4377.0 "Mercy Fourfold 3" #Ability { id: "5B94", source: "Trinity Seeker" }
4378.9 "Mercy Fourfold 4" #Ability { id: "5B94", source: "Trinity Seeker" }
4380.6 "Iron Splitter" Ability { id: "5AC0", source: "Seeker Avatar" }
4382.8 "--jump--" Ability { id: "5A9A", source: "Seeker Avatar" }
4389.5 "Iron Splitter" Ability { id: "5AC0", source: "Seeker Avatar" }
4390.3 "Seasons Of Mercy" Ability { id: "5AC7", source: "Trinity Seeker" }
4394.8 "Merciful Breeze" Ability { id: "5AC8", source: "Trinity Seeker" }
4396.3 "Merciful Moon" Ability { id: "5AC9", source: "Aetherial Orb" }
4398.9 "Merciful Breeze" Ability { id: "5AC8", source: "Trinity Seeker" }
4400.9 "Iron Rose" Ability { id: "5AD9", source: "Seeker Avatar" }
4402.2 "Merciful Blooms" Ability { id: "5ACA", source: "Trinity Seeker" }
4412.3 "Verdant Tempest" Ability { id: "5AD3", source: "Trinity Seeker" }
4422.5 "--sync--" StartsUsing { id: "5A98", source: "Trinity Seeker" } window 300,10
4425.5 "Verdant Path" Ability { id: "5A98", source: "Trinity Seeker" }
4430.2 "Baleful Swathe" Ability { id: "5AD0", source: "Trinity Seeker" }
4433.4 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4437.8 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4448.0 "Phantom Edge" Ability { id: "5ABD", source: "Trinity Seeker" }
4450.2 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4451.1 "First Mercy" Ability { id: "5B61", source: "Seeker Avatar" }
4454.3 "Second Mercy" Ability { id: "5B62", source: "Seeker Avatar" }
4457.5 "Third Mercy" Ability { id: "5B63", source: "Seeker Avatar" }
4459.2 "Baleful Blade" Ability { id: "5ABF", source: "Trinity Seeker" }
4460.7 "Fourth Mercy" Ability { id: "5B64", source: "Seeker Avatar" }
4463.1 "Mercy Fourfold 1" #Ability { id: "5B94", source: "Trinity Seeker" }
4465.0 "Mercy Fourfold 2" #Ability { id: "5B94", source: "Trinity Seeker" }
4466.9 "Mercy Fourfold 3" #Ability { id: "5B94", source: "Trinity Seeker" }
4468.8 "Mercy Fourfold 4" #Ability { id: "5B94", source: "Trinity Seeker" }
4472.2 "--chains--" duration 3.1
4482.4 "Verdant Tempest" Ability { id: "5AD3", source: "Trinity Seeker" }
4484.6 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4488.8 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4498.4 "Phantom Edge?" Ability { id: "5ABD", source: "Trinity Seeker" }
4500.1 "--jump--" Ability { id: "5A9A", source: "Trinity Seeker" }
4504.9 "Iron Splitter" Ability { id: "5AC0", source: "Seeker Avatar" }
4509.2 "Baleful Blade" Ability { id: "5AB[EF]", source: "Trinity Seeker" }
4514.5 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4518.7 "Manifest Avatar" Ability { id: "5ADA", source: "Trinity Seeker" }
4530.9 "First Mercy" Ability { id: "5B61", source: "Seeker Avatar" }
4534.1 "Second Mercy" Ability { id: "5B62", source: "Seeker Avatar" }
4534.7 "--chains--" duration 3.1
4537.3 "Third Mercy" Ability { id: "5B63", source: "Seeker Avatar" }
4540.5 "Fourth Mercy" Ability { id: "5B64", source: "Seeker Avatar" }
4541.8 "Phantom Edge?" Ability { id: "5ABD", source: "Trinity Seeker" }
4543.0 "Mercy Fourfold 1" #Ability { id: "5B94", source: "Trinity Seeker" }
4544.0 "--middle--" Ability { id: "5A9A", source: "Trinity Seeker" }
4544.9 "Mercy Fourfold 2" #Ability { id: "5B94", source: "Trinity Seeker" }
4546.8 "Mercy Fourfold 3" #Ability { id: "5B94", source: "Trinity Seeker" }
4548.7 "Mercy Fourfold 4" #Ability { id: "5B94", source: "Trinity Seeker" }
4553.1 "Baleful Blade" Ability { id: "5AB[EF]", source: "Trinity Seeker" }
4562.3 "Phantom Edge?" Ability { id: "5ABD", source: "Trinity Seeker" }
4568.4 "Baleful Onslaught" Ability { id: "5AD[56]", source: "Trinity Seeker" }
4580.9 "--sync--" StartsUsing { id: "5BBA", source: "Trinity Seeker" } window 1000,10
4590.9 "Verdant Tempest Enrage" Ability { id: "5BBA", source: "Trinity Seeker" }
4593.0 "Verdant Tempest" Ability { id: "5BBB", source: "Trinity Seeker" } window 10,10 # x infinity
4595.0 "Verdant Tempest" Ability { id: "5BBB", source: "Trinity Seeker" }
4597.0 "Verdant Tempest" Ability { id: "5BBB", source: "Trinity Seeker" }
6000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "E1D" } window 6000,0
6000.0 "--Reset--" WasDefeated { target: "Dahu" } window 0,2000 jump 0
6008.4 "Reverberating Roar" Ability { id: "576D", source: "Dahu" } window 10,2.5
6014.5 "Reverberating Roar" Ability { id: "576D", source: "Dahu" }
6022.7 "Hot Charge 1" Ability { id: "5773", source: "Dahu" }
6027.5 "Hot Charge 2" Ability { id: "5773", source: "Dahu" }
6034.3 "Firebreathe" Ability { id: "5774", source: "Dahu" }
6046.5 "--sync--" Ability { id: "576A", source: "Marchosias" }
6051.8 "Head Down" Ability { id: "5768", source: "Marchosias" }
6057.5 "Head Down" Ability { id: "5768", source: "Marchosias" }
6061.4 "Spit Flame" Ability { id: "5776", source: "Dahu" }
6061.6 "Spit Flame 1" #Ability { id: "5777", source: "Dahu" }
6062.7 "Spit Flame 2" #Ability { id: "5777", source: "Dahu" }
6063.8 "Spit Flame 3" #Ability { id: "5777", source: "Dahu" }
6065.0 "Spit Flame 4" #Ability { id: "5777", source: "Dahu" }
6069.1 "Head Down" Ability { id: "5768", source: "Marchosias" }
6071.1 "Right-Sided Shockwave/Left-Sided Shockwave" #Ability { id: "57(70|6F)", source: "Dahu" }
6073.7 "Left-Sided Shockwave/Right-Sided Shockwave" #Ability { id: "577[12]", source: "Dahu" }
6074.8 "Head Down" Ability { id: "5768", source: "Marchosias" }
6081.4 "Feral Howl" Ability { id: "5767", source: "Dahu" }
6083.5 "--knockback--" Ability { id: "5B35", source: "Dahu" }
6084.9 "Hunter's Claw" Ability { id: "5769", source: "Marchosias" }
6091.5 "Firebreathe x5" Ability { id: "576B", source: "Dahu" } duration 8.7
6112.5 "--sync--" Ability { id: "576A", source: "Crowned Marchosias" }
6117.5 "--sync--" Ability { id: "576A", source: "Crowned Marchosias" }
6122.5 "--sync--" Ability { id: "576A", source: "Crowned Marchosias" }
6142.5 "--sync--" Ability { id: "576A", source: "Marchosias" }
6142.5 "Reverberating Roar" Ability { id: "576D", source: "Dahu" }
6147.6 "Falling Rock x6" duration 10 #Ability { id: "576E", source: "Dahu" }
6147.7 "Head Down" Ability { id: "5768", source: "Marchosias" }
6151.6 "Right-Sided Shockwave/Left-Sided Shockwave" #Ability { id: "57(70|6F)", source: "Dahu" }
6153.4 "Head Down" Ability { id: "5768", source: "Marchosias" }
6154.1 "Left-Sided Shockwave/Right-Sided Shockwave" #Ability { id: "577[12]", source: "Dahu" }
6159.1 "Head Down" Ability { id: "5768", source: "Marchosias" }
6164.7 "Spit Flame" Ability { id: "5776", source: "Dahu" }
6165.0 "Spit Flame 1" #Ability { id: "5777", source: "Dahu" }
6166.1 "Spit Flame 2" #Ability { id: "5777", source: "Dahu" }
6167.3 "Spit Flame 3" #Ability { id: "5777", source: "Dahu" }
6168.4 "Spit Flame 4" #Ability { id: "5777", source: "Dahu" }
6174.6 "Hysteric Assault" Ability { id: "5778", source: "Dahu" }
6175.5 "--knockback--" Ability { id: "5B43", source: "Dahu" }
6177.7 "Burn x2" Ability { id: "5463", source: "Dahu" }
6178.1 "Hunter's Claw" Ability { id: "5769", source: "Marchosias" }
6187.6 "Head Down" Ability { id: "5768", source: "Marchosias" }
6188.9 "Firebreathe x5" Ability { id: "576B", source: "Dahu" } duration 8.7
6209.9 "Right-Sided Shockwave/Left-Sided Shockwave" #Ability { id: "57(70|6F)", source: "Dahu" }
6212.5 "Left-Sided Shockwave/Right-Sided Shockwave" #Ability { id: "577[12]", source: "Dahu" }
6221.4 "Hot Charge 1" Ability { id: "5773", source: "Dahu" }
6226.2 "Hot Charge 2?" Ability { id: "5773", source: "Dahu" }
6228.0 "--sync--" StartsUsing { id: "5774", source: "Dahu" } window 20,20
6233.0 "Firebreathe" Ability { id: "5774", source: "Dahu" }
6246.3 "--sync--" Ability { id: "576A", source: "Crowned Marchosias" }
6251.3 "--sync--" Ability { id: "576A", source: "Crowned Marchosias" }
6252.2 "Reverberating Roar" Ability { id: "576D", source: "Dahu" }
6256.3 "--sync--" Ability { id: "576A", source: "Crowned Marchosias" }
6261.3 "Reverberating Roar" Ability { id: "576D", source: "Dahu" }
6289.5 "Reverberating Roar" Ability { id: "576D", source: "Dahu" }
6289.5 "--sync--" Ability { id: "576A", source: "Marchosias" }
6289.5 "--sync--" Ability { id: "576A", source: "Marchosias" }
6294.7 "Head Down" Ability { id: "5768", source: "Marchosias" }
6298.6 "Right-Sided Shockwave/Left-Sided Shockwave" #Ability { id: "57(70|6F)", source: "Dahu" }
6300.4 "Head Down" Ability { id: "5768", source: "Marchosias" }
6301.1 "Left-Sided Shockwave/Right-Sided Shockwave" #Ability { id: "577[12]", source: "Dahu" }
6306.0 "Head Down" Ability { id: "5768", source: "Marchosias" }
6306.0 "Head Down" Ability { id: "5768", source: "Marchosias" }
6311.7 "Spit Flame 1" Ability { id: "5776", source: "Dahu" }
6312.1 "Spit Flame 2" Ability { id: "5777", source: "Dahu" }
6313.3 "Spit Flame 3" Ability { id: "5777", source: "Dahu" }
6314.4 "Spit Flame 4" Ability { id: "5777", source: "Dahu" }
6320.6 "Hysteric Assault" Ability { id: "5778", source: "Dahu" }
6321.5 "--knockback--" Ability { id: "5B43", source: "Dahu" }
6323.7 "Burn x2" Ability { id: "5463", source: "Dahu" }
6324.1 "Hunter's Claw" Ability { id: "5769", source: "Marchosias" }
6334.4 "Head Down" Ability { id: "5768", source: "Marchosias" }
6335.2 "Firebreathe" Ability { id: "576B", source: "Dahu" }
6356.2 "Right-Sided Shockwave/Left-Sided Shockwave" #Ability { id: "57(70|6F)", source: "Dahu" }
6358.8 "Left-Sided Shockwave/Right-Sided Shockwave" #Ability { id: "577[12]", source: "Dahu" }
6367.8 "Hot Charge 1" Ability { id: "5773", source: "Dahu" }
6372.6 "Hot Charge 2?" Ability { id: "5773", source: "Dahu" }
6374.4 "--sync--" StartsUsing { id: "5774", source: "Dahu" } window 100,100 jump 6228
6379.4 "Firebreathe" Ability { id: "5774", source: "Dahu" }
6398.6 "Reverberating Roar" #Ability { id: "576D", source: "Dahu" }
6407.7 "Reverberating Roar" #Ability { id: "576D", source: "Dahu" }
6435.9 "Reverberating Roar" #Ability { id: "576D", source: "Dahu" }
8000.0 "--Reset--" ActorControlExtra { category: "0834", param2: "9AD" } window 0,2000 jump 0
8002.1 "--sync--" Ability { id: "1961", source: "Stygimoloch Warrior" } window 20000,0
8009.1 "--sync--" StartsUsing { id: "5796", source: "Stygimoloch Warrior" } window 20,20
8012.1 "Surge of Vigor" Ability { id: "5796", source: "Stygimoloch Warrior" }
8024.3 "Unrelenting Charge x3" Ability { id: "5799", source: "Stygimoloch Warrior" }
8035.4 "--north--" Ability { id: "577C", source: "Stygimoloch Warrior" }
8039.7 "Entrapment" Ability { id: "577D", source: "Stygimoloch Warrior" }
8040.5 "--knockback--" Ability { id: "577E", source: "Stygimoloch Warrior" }
8061.8 "Lethal Blow" Ability { id: "577F", source: "Stygimoloch Warrior" }
8067.9 "Vicious Swipe" Ability { id: "5797", source: "Stygimoloch Warrior" }
8069.9 "--knockback--"
8069.9 "Crazed Rampage" Ability { id: "5798", source: "Stygimoloch Warrior" }
8081.0 "Focused Tremor" Ability { id: "578E", source: "Stygimoloch Warrior" }
8083.2 "--corner--" Ability { id: "577C", source: "Stygimoloch Warrior" }
8089.8 "Focused Tremor 1" #Ability { id: "578F", source: "Stygimoloch Warrior" }
8091.8 "Focused Tremor 2" #Ability { id: "578F", source: "Stygimoloch Warrior" }
8093.8 "Focused Tremor 3" #Ability { id: "578F", source: "Stygimoloch Warrior" }
8095.8 "Focused Tremor 4" #Ability { id: "578F", source: "Stygimoloch Warrior" }
8099.4 "Forceful Strike" Ability { id: "5792", source: "Stygimoloch Warrior" }
8109.5 "--middle--" Ability { id: "577C", source: "Stygimoloch Warrior" }
8113.7 "Inescapable Entrapment" Ability { id: "5780", source: "Stygimoloch Warrior" }
8120.8 "--sync--" StartsUsing { id: "578[15]", source: "Stygimoloch Warrior" } window 20,20
8133.8 "Surging Flames/Withering Curse?" Ability { id: "578[15]", source: "Stygimoloch Warrior" }
8133.8 "--sync--" Ability { id: "5781", source: "Stygimoloch Warrior" } jump 8137.3 # if Surging Flames, skip +3.5s ahead
8136.4 "Devour?" Ability { id: "5789", source: "Stygimoloch Warrior" } # only if Withering Curse
8146.6 "--sync--" StartsUsing { id: "5796", source: "Stygimoloch Warrior" } window 20,20
8149.6 "Surge of Vigor" Ability { id: "5796", source: "Stygimoloch Warrior" }
8163.7 "Focused Tremor x16" Ability { id: "578E", source: "Stygimoloch Warrior" } duration 30.7
8167.8 "--middle--" Ability { id: "577C", source: "Stygimoloch Warrior" }
8178.2 "Flailing Strike x7" Ability { id: "578C", source: "Stygimoloch Warrior" } duration 8.7
8191.7 "Vicious Swipe" Ability { id: "5797", source: "Stygimoloch Warrior" }
8193.7 "--knockback--"
8193.7 "Crazed Rampage" Ability { id: "5798", source: "Stygimoloch Warrior" }
8202.9 "--middle--" Ability { id: "577C", source: "Stygimoloch Warrior" }
8207.2 "Inescapable Entrapment" Ability { id: "5780", source: "Stygimoloch Warrior" }
8210.4 "--sync--" StartsUsing { id: "578[15]", source: "Stygimoloch Warrior" } window 20,20
8223.4 "Surging Flames/Withering Curse?" Ability { id: "578[15]", source: "Stygimoloch Warrior" }
8223.4 "--sync--" Ability { id: "5781", source: "Stygimoloch Warrior" } jump 8223.9 # if Surging Flames, skip +3.5s ahead
8225.8 "Devour?" Ability { id: "5789", source: "Stygimoloch Warrior" } # only if Withering Curse
8229.9 "--sync--" StartsUsing { id: "5783", source: "Stygimoloch Warrior" } window 20,20
8239.9 "Surging Flood" Ability { id: "5783", source: "Stygimoloch Warrior" }
8248.1 "Leaping Spark x3" Ability { id: "578A", source: "Stygimoloch Warrior" }
8263.1 "Coerce" Ability { id: "579[345]", source: "Stygimoloch Warrior" } window 20,20
8269.1 "Surge of Vigor" Ability { id: "5796", source: "Stygimoloch Warrior" } window 20,20
8284.0 "Focused Tremor" Ability { id: "578E", source: "Stygimoloch Warrior" }
8286.3 "--corner--" Ability { id: "577C", source: "Stygimoloch Warrior" }
8292.8 "Focused Tremor 1" Ability { id: "578F", source: "Stygimoloch Warrior" }
8294.8 "Focused Tremor 2" #Ability { id: "578F", source: "Stygimoloch Warrior" }
8296.8 "Focused Tremor 3" #Ability { id: "578F", source: "Stygimoloch Warrior" }
8298.8 "Focused Tremor 4" #Ability { id: "578F", source: "Stygimoloch Warrior" }
8302.4 "Forceful Strike" Ability { id: "5792", source: "Stygimoloch Warrior" }
8315.1 "Surge of Vigor" Ability { id: "5796", source: "Stygimoloch Warrior" } window 20,20
8327.3 "Unrelenting Charge x3" Ability { id: "5799", source: "Stygimoloch Warrior" }
8336.3 "Vicious Swipe" Ability { id: "5797", source: "Stygimoloch Warrior" }
8338.3 "--knockback--"
8338.3 "Crazed Rampage" Ability { id: "5798", source: "Stygimoloch Warrior" }
8348.3 "--middle--" Ability { id: "577C", source: "Stygimoloch Warrior" }
8359.1 "Sun's Ire (Enrage)" Ability { id: "577A", source: "Stygimoloch Warrior" } window 20,20
10000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "E1E" } window 20000,0
10000.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,2000 jump 0
10002.5 "--sync--" Ability { id: "5858", source: "Queen's Gunner" } window 3,1
10011.5 "--sync--" StartsUsing { id: "5831", source: "Queen's Warrior" } window 20,20
10016.6 "Blood And Bone" Ability { id: "5831", source: "Queen's Warrior" }
10025.6 "Blood And Bone" Ability { id: "5841", source: "Queen's Soldier" }
10030.6 "--untargetable--"
10033.9 "--targetable--" NameToggle { name: "Queen's Knight", toggle: "01" } window 25,0
10051.1 "--sync--" StartsUsing { id: "5825", source: "Queen's Warrior" } window 60,20
10056.1 "Relentless Battery" Ability { id: "5825", source: "Queen's Warrior" }
10062.2 "Shield Omen/Sword Omen" Ability { id: "581[45]", source: "Queen's Knight" }
10063.2 "Bombslinger" Ability { id: "5AFE", source: "Queen's Warrior" }
10066.3 "--tethers--"
10069.3 "--untargetable--" # knight
10070.3 "Reversal Of Forces" Ability { id: "5829", source: "Queen's Warrior" }
10070.3 "--sync--" Ability { id: "5A94", source: "Queen's Warrior" }
10079.5 "Optimal Offensive" Ability { id: "581[9A]", source: "Queen's Knight" }
10081.1 "Unlucky Lot" #Ability { id: "581D", source: "Aetherial Sphere" }
10081.4 "Above Board" Ability { id: "5826", source: "Queen's Warrior" }
10082.4 "--stunned--" # 3 or 7 second stun
10084.5 "Lots Cast" #Ability { id: "5828", source: "Aetherial Bolt" }
10087.5 "Lots Cast" #Ability { id: "5827", source: "Aetherial Burst" }
10088.7 "Lots Cast" #Ability { id: "5BB7", source: "Aetherial Burst" }
10089.4 "--unstunned--"
10097.6 "Boost" Ability { id: "582D", source: "Queen's Warrior" }
10105.8 "Blood And Bone" Ability { id: "5831", source: "Queen's Warrior" }
10121.0 "Relentless Battery" Ability { id: "5825", source: "Queen's Warrior" }
10124.1 "--tethers--"
10128.1 "Reversal Of Forces" Ability { id: "5829", source: "Queen's Warrior" }
10136.2 "Shield Omen/Sword Omen" Ability { id: "581[45]", source: "Queen's Knight" }
10137.3 "Winds Of Weight" Ability { id: "582A", source: "Queen's Warrior" }
10137.3 "Winds Of Fate" Ability { id: "582C", source: "Queen's Warrior" }
10137.3 "Weight Of Fortune" Ability { id: "582B", source: "Queen's Warrior" }
10144.4 "Optimal Play" Ability { id: "581[67]", source: "Queen's Knight" }
10146.4 "Boost" Ability { id: "582D", source: "Queen's Warrior" }
10154.6 "Blood And Bone" Ability { id: "5831", source: "Queen's Warrior" }
10163.7 "Rapid Sever" Ability { id: "5832", source: "Queen's Warrior" }
10185.9 "Relentless Battery" Ability { id: "5825", source: "Queen's Warrior" }
10192.1 "Shield Omen/Sword Omen" Ability { id: "581[45]", source: "Queen's Knight" }
10193.0 "Bombslinger" Ability { id: "5AFE", source: "Queen's Warrior" }
10196.1 "--tethers--"
10199.1 "--untargetable--" # knight
10200.1 "Reversal Of Forces" Ability { id: "5829", source: "Queen's Warrior" }
10209.4 "Optimal Offensive" Ability { id: "581[9A]", source: "Queen's Knight" }
10211.0 "Unlucky Lot" #Ability { id: "581D", source: "Aetherial Sphere" }
10211.2 "Above Board" Ability { id: "5826", source: "Queen's Warrior" }
10211.2 "--sync--" Ability { id: "5B72", source: "Queen's Warrior" }
10212.2 "--stunned--" # 3 or 7 second stun
10214.2 "Lots Cast" #Ability { id: "5B6D", source: "Aetherial Burst" }
10217.2 "Lots Cast" #Ability { id: "5B6C", source: "Aetherial Bolt" }
10218.4 "Lots Cast" #Ability { id: "5BB7", source: "Aetherial Bolt" }
10219.2 "--unstunned--"
10227.3 "Boost" Ability { id: "582D", source: "Queen's Warrior" }
10235.5 "Blood And Bone" Ability { id: "5831", source: "Queen's Warrior" }
10250.7 "Relentless Battery" Ability { id: "5825", source: "Queen's Warrior" }
10253.8 "--tethers--"
10257.8 "Reversal Of Forces" Ability { id: "5829", source: "Queen's Warrior" }
10265.9 "Shield Omen/Sword Omen" Ability { id: "581[45]", source: "Queen's Knight" }
10267.0 "Winds Of Weight" Ability { id: "582A", source: "Queen's Warrior" }
10267.0 "Winds Of Fate" Ability { id: "582C", source: "Queen's Warrior" }
10267.0 "Winds Of Fate" Ability { id: "582C", source: "Queen's Warrior" }
10267.0 "Weight Of Fortune" Ability { id: "582B", source: "Queen's Warrior" }
10274.1 "Optimal Play" Ability { id: "581[67]", source: "Queen's Knight" }
10276.1 "Boost" Ability { id: "582D", source: "Queen's Warrior" }
10284.3 "Blood And Bone" Ability { id: "5831", source: "Queen's Warrior" }
10293.4 "Rapid Sever" Ability { id: "5832", source: "Queen's Warrior" }
10302.9 "--sync--" StartsUsing { id: "5823", source: "Queen's Knight" } window 300,10
10302.9 "--sync--" StartsUsing { id: "5833", source: "Queen's Warrior" } window 300,10
10312.9 "Blood and Bone Enrage" Ability { id: "5833", source: "Queen's Warrior" }
10316.0 "Blood and Bone Enrage" Ability { id: "5B9D", source: "Queen's Knight" } window 10,10 # x infinity
10319.1 "Blood and Bone Enrage" Ability { id: "5B9D", source: "Queen's Knight" }
10322.2 "Blood and Bone Enrage" Ability { id: "5B9D", source: "Queen's Knight" }
10600.0 "--sync--" NameToggle { name: "Queen's Gunner", toggle: "01" } window 600,0
10612.0 "--sync--" StartsUsing { id: "5844", source: "Queen's Gunner" } window 600,0
10617.0 "Relentless Battery" Ability { id: "5844", source: "Queen's Gunner" }
10623.2 "Great Ball Of Fire" Ability { id: "583B", source: "Queen's Soldier" }
10632.3 "Fool's Gambit" Ability { id: "583C", source: "Queen's Soldier" }
10635.2 "Automatic Turret" Ability { id: "584A", source: "Queen's Gunner" }
10641.3 "Reading" Ability { id: "584B", source: "Queen's Gunner" }
10647.9 "Burn" Ability { id: "583E", source: "Immolating Flame" }
10651.5 "Queen's Shot" Ability { id: "584C", source: "Queen's Gunner" }
10655.0 "Turret's Tour" Ability { id: "584E", source: "Automatic Turret" }
10665.6 "Rapid Sever" Ability { id: "5842", source: "Queen's Soldier" }
10665.6 "Shot In The Dark" Ability { id: "5855", source: "Queen's Gunner" }
10674.7 "Blood And Bone" Ability { id: "5841", source: "Queen's Soldier" }
10689.9 "Relentless Battery" Ability { id: "5844", source: "Queen's Gunner" }
10696.0 "Gun Turret" Ability { id: "584F", source: "Queen's Gunner" }
10696.8 "--targetable--" # gun turret
10703.1 "Higher Power" Ability { id: "5853", source: "Queen's Gunner" }
10710.1 "Sniper Shot" Ability { id: "5850", source: "Gun Turret" }
10715.0 "Blood And Bone" Ability { id: "5841", source: "Queen's Soldier" }
10728.4 "--gun turret enrage--"
10732.2 "Icy Portent/Fiery Portent" Ability { id: ["583F", "5840"], source: "Queen's Soldier" }
10747.4 "Relentless Battery" Ability { id: "5844", source: "Queen's Gunner" }
10753.5 "Double Gambit" Ability { id: "5837", source: "Queen's Soldier" }
10761.5 "Automatic Turret" Ability { id: "584A", source: "Queen's Gunner" }
10761.7 "Secrets Revealed" Ability { id: "5B6F", source: "Queen's Soldier" }
10767.7 "Reading" Ability { id: "584B", source: "Queen's Gunner" }
10777.9 "Queen's Shot" Ability { id: "584C", source: "Queen's Gunner" }
10778.3 "Pawn Off" Ability { id: "5839", source: "Soldier Avatar" }
10781.4 "Turret's Tour" Ability { id: "584E", source: "Automatic Turret" }
10792.1 "Blood And Bone" Ability { id: "5841", source: "Queen's Soldier" }
10801.3 "Shot In The Dark" Ability { id: "5855", source: "Queen's Gunner" }
10801.3 "Rapid Sever" Ability { id: "5842", source: "Queen's Soldier" }
10816.5 "Relentless Battery" Ability { id: "5844", source: "Queen's Gunner" }
10822.6 "Automatic Turret" Ability { id: "5845", source: "Queen's Gunner" }
10830.8 "Turret's Tour 1" Ability { id: "5846", source: "Queen's Gunner" }
10831.4 "Turret's Tour 2" Ability { id: "5848", source: "Automatic Turret" }
10837.6 "Fiery Portent/Icy Portent" Ability { id: ["583F", "5840"], source: "Queen's Soldier" }
10847.8 "Blood And Bone" Ability { id: "5841", source: "Queen's Soldier" }
10856.9 "Rapid Sever" Ability { id: "5842", source: "Queen's Soldier" }
10856.9 "Shot In The Dark" Ability { id: "5855", source: "Queen's Gunner" }
10865.7 "--sync--" StartsUsing { id: "5843", source: "Queen's Soldier" } window 300,10
10865.7 "--sync--" StartsUsing { id: "5856", source: "Queen's Gunner" } window 300,10
10875.7 "Blood And Bone Enrage" Ability { id: "5843", source: "Queen's Soldier" }
10878.8 "Blood And Bone Enrage" Ability { id: "5B9F", source: "Queen's Soldier" } window 10,10 # x infinity
10881.9 "Blood And Bone Enrage" Ability { id: "5B9F", source: "Queen's Soldier" }
10885.0 "Blood And Bone Enrage" Ability { id: "5B9F", source: "Queen's Soldier" }
10888.1 "Blood And Bone Enrage" Ability { id: "5B9F", source: "Queen's Soldier" }
11000.0 "--sync--" StartsUsing { id: "581E", source: "Queen's Knight" } window 1000,0
11005.0 "Strongpoint Defense" Ability { id: "581E", source: "Queen's Knight" }
11005.0 "Spiteful Spirit" Ability { id: "582E", source: "Queen's Warrior" }
11006.0 "--2x Aura Sphere--"
11007.9 "--12x Spiritual Sphere--"
11014.8 "Coat Of Arms" Ability { id: "5820", source: "Aetherial Ward" }
11016.0 "Fracture 1" Ability { id: "5B95", source: "Spiritual Sphere" }
11020.0 "Fracture 2" Ability { id: "5B95", source: "Spiritual Sphere" }
11020.0 "--Spite Check--"
11032.0 "Coat Of Arms" Ability { id: "5820", source: "Aetherial Ward" }
11037.9 "--12x Spiritual Sphere--"
11039.9 "--2x Aura Sphere--"
11046.0 "Fracture 1" Ability { id: "5B95", source: "Spiritual Sphere" }
11049.0 "Coat Of Arms" Ability { id: "5820", source: "Aetherial Ward" }
11050.0 "Fracture 2" Ability { id: "5B95", source: "Spiritual Sphere" }
11054.1 "--Spite Check--"
11066.1 "Coat Of Arms" Ability { id: "5820", source: "Aetherial Ward" }
11078.0 "Blood And Bone Enrage" Ability { id: "5909", source: "Queen's Knight" }
12000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "E1F" } window 20000,0
12000.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,2000 jump 0
12007.1 "--sync--" StartsUsing { id: "57BD", source: "Bozjan Phantom" } window 20000,0
12011.1 "Malediction of Agony" Ability { id: "57BD", source: "Bozjan Phantom" }
12019.2 "Weave Miasma" Ability { id: "57B2", source: "Bozjan Phantom" }
12035.4 "Manipulate Miasma" Ability { id: "57B3", source: "Bozjan Phantom" }
12036.4 "Swirling Miasma 1" Ability { id: "57B8", source: "Bozjan Phantom" }
12038.0 "Swirling Miasma 2" #Ability { id: "57B9", source: "Bozjan Phantom" }
12039.6 "Swirling Miasma 3" #Ability { id: "57B9", source: "Bozjan Phantom" }
12041.2 "Swirling Miasma 4" #Ability { id: "57B9", source: "Bozjan Phantom" }
12042.8 "Swirling Miasma 5" #Ability { id: "57B9", source: "Bozjan Phantom" }
12044.4 "Swirling Miasma 6" #Ability { id: "57B9", source: "Bozjan Phantom" }
12046.0 "Swirling Miasma 7" #Ability { id: "57B9", source: "Bozjan Phantom" }
12046.4 "Creeping Miasma 1" Ability { id: "57B4", source: "Bozjan Phantom" }
12047.6 "Swirling Miasma 8" #Ability { id: "57B9", source: "Bozjan Phantom" }
12047.9 "Creeping Miasma 2" #Ability { id: "57B5", source: "Bozjan Phantom" }
12049.5 "Creeping Miasma 3" #Ability { id: "57B5", source: "Bozjan Phantom" }
12051.1 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12052.7 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12054.3 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12055.9 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12057.5 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12063.5 "Weave Miasma" Ability { id: "57B2", source: "Bozjan Phantom" }
12079.6 "Invert Miasma" Ability { id: "59EE", source: "Bozjan Phantom" }
12080.6 "Creeping Miasma 1" Ability { id: "57B4", source: "Bozjan Phantom" }
12082.2 "Creeping Miasma 2" #Ability { id: "57B5", source: "Bozjan Phantom" }
12083.8 "Creeping Miasma 3" #Ability { id: "57B5", source: "Bozjan Phantom" }
12085.4 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12087.0 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12088.6 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12090.2 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12090.6 "Creeping Miasma 1" Ability { id: "57B4", source: "Bozjan Phantom" }
12091.8 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12092.0 "Creeping Miasma 2" #Ability { id: "57B5", source: "Bozjan Phantom" }
12093.6 "Creeping Miasma 3" #Ability { id: "57B5", source: "Bozjan Phantom" }
12095.2 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12096.8 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12098.4 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12100.0 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12100.7 "--middle--" Ability { id: "57AD", source: "Bozjan Phantom" }
12101.6 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12105.1 "Summon Adds" Ability { id: "57C0", source: "Bozjan Phantom" }
12105.8 "1x Misty Wraith"
12105.8 "2x Bloody Wraith"
12106.1 "--untargetable--"
12115.8 "2x Misty Wraith"
12115.8 "2x Bloody Wraith"
12128.0 "3x Misty Wraith"
12128.0 "3x Bloody Wraith"
12155.2 "Malediction of Ruin Enrage" Ability { id: "57C1", source: "Bozjan Phantom" }
12157.2 "--targetable--"
12162.3 "--sync--" StartsUsing { id: "57B2", source: "Bozjan Phantom" } window 100,50
12165.3 "Weave Miasma" Ability { id: "57B2", source: "Bozjan Phantom" }
12171.5 "Summon" Ability { id: "57BA", source: "Bozjan Phantom" }
12187.6 "Undying Hatred" Ability { id: "57C2", source: "Stuffy Wraith" }
12191.5 "Manipulate Miasma?" Ability { id: "57B3", source: "Bozjan Phantom" } jump 12300
12191.5 "Invert Miasma?" Ability { id: "59EE", source: "Bozjan Phantom" } jump 12500
12300.0 "Manipulate Miasma" Ability { id: "57B3", source: "Bozjan Phantom" }
12301.0 "Swirling Miasma 1" #Ability { id: "57B8", source: "Bozjan Phantom" }
12302.7 "Swirling Miasma 2" #Ability { id: "57B9", source: "Bozjan Phantom" }
12304.3 "Swirling Miasma 3" #Ability { id: "57B9", source: "Bozjan Phantom" }
12305.9 "Swirling Miasma 4" #Ability { id: "57B9", source: "Bozjan Phantom" }
12307.5 "Swirling Miasma 5" #Ability { id: "57B9", source: "Bozjan Phantom" }
12309.1 "Swirling Miasma 6" #Ability { id: "57B9", source: "Bozjan Phantom" }
12310.7 "Swirling Miasma 7" #Ability { id: "57B9", source: "Bozjan Phantom" }
12311.0 "Creeping Miasma 1" Ability { id: "57B4", source: "Bozjan Phantom" }
12312.2 "Swirling Miasma 8" #Ability { id: "57B9", source: "Bozjan Phantom" }
12312.4 "Creeping Miasma 2" #Ability { id: "57B5", source: "Bozjan Phantom" }
12314.0 "Creeping Miasma 3" #Ability { id: "57B5", source: "Bozjan Phantom" }
12314.0 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12315.6 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12317.0 "--middle--" Ability { id: "57AD", source: "Bozjan Phantom" } # "Transference"
12317.2 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12318.8 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12320.4 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12322.0 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12324.3 "Vile Wave" Ability { id: "57BF", source: "Bozjan Phantom" }
12340.4 "Ice Spikes" Ability { id: "57BC", source: "Bozjan Phantom" }
12351.5 "Excruciation" Ability { id: "57BE", source: "Bozjan Phantom" }
12357.6 "Malediction of Agony" Ability { id: "57BD", source: "Bozjan Phantom" }
12368.9 "Weave Miasma" Ability { id: "57B2", source: "Bozjan Phantom" } window 100,100 jump 12165.3
12375.0 "Summon" #Ability { id: "57BA", source: "Bozjan Phantom" }
12391.1 "Undying Hatred" #Ability { id: "57C2", source: "Stuffy Wraith" }
12395.0 "Manipulate Miasma?" #Ability { id: "57B3", source: "Bozjan Phantom" }
12395.0 "Invert Miasma?" #Ability { id: "59EE", source: "Bozjan Phantom" }
12500.0 "Invert Miasma" Ability { id: "59EE", source: "Bozjan Phantom" }
12501.0 "Creeping Miasma 1" Ability { id: "57B4", source: "Bozjan Phantom" }
12502.6 "Creeping Miasma 2" #Ability { id: "57B5", source: "Bozjan Phantom" }
12504.2 "Creeping Miasma 3" #Ability { id: "57B5", source: "Bozjan Phantom" }
12505.8 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12507.4 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12509.0 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12510.6 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12511.0 "Creeping Miasma 1" Ability { id: "57B4", source: "Bozjan Phantom" }
12512.5 "Creeping Miasma 2" #Ability { id: "57B5", source: "Bozjan Phantom" }
12514.1 "Creeping Miasma 3" #Ability { id: "57B5", source: "Bozjan Phantom" }
12515.7 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12517.1 "--middle--" Ability { id: "57AD", source: "Bozjan Phantom" } # "Transference"
12517.3 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12518.9 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12520.5 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12522.1 "Lingering Miasma" #Ability { id: "57B7", source: "Bozjan Phantom" }
12524.4 "Vile Wave" Ability { id: "57BF", source: "Bozjan Phantom" }
12540.5 "Ice Spikes" Ability { id: "57BC", source: "Bozjan Phantom" }
12551.6 "Excruciation" Ability { id: "57BE", source: "Bozjan Phantom" }
12557.7 "Malediction of Agony" Ability { id: "57BD", source: "Bozjan Phantom" }
12568.9 "Weave Miasma" Ability { id: "57B2", source: "Bozjan Phantom" } window 100,100 jump 12165.3
12575.1 "Summon" #Ability { id: "57BA", source: "Bozjan Phantom" }
12591.2 "Undying Hatred" #Ability { id: "57C2", source: "Stuffy Wraith" }
12595.1 "Manipulate Miasma?" #Ability { id: "57B3", source: "Bozjan Phantom" }
12595.1 "Invert Miasma?" #Ability { id: "59EE", source: "Bozjan Phantom" }
14000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "E20" } window 20000,0
14000.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,2000 jump 0
14006.7 "--sync--" StartsUsing { id: "594E", source: "Trinity Avowed" } window 10,10
14011.8 "Wrath Of Bozja" Ability { id: "594E", source: "Trinity Avowed" }
14019.9 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14029.2 "Allegiant Arsenal" Ability { id: "598[567]", source: "Trinity Avowed" }
14034.4 "Flashvane/Fury Of Bozja/Infernal Slash" Ability { id: ["594B", "594C", "594A"], source: "Trinity Avowed" }
14037.5 "--sync--" Ability { id: "5983", source: "Trinity Avowed" }
14042.6 "Allegiant Arsenal" Ability { id: "598[567]", source: "Trinity Avowed" }
14047.8 "Flashvane/Fury Of Bozja/Infernal Slash" Ability { id: ["594B", "594C", "594A"], source: "Trinity Avowed" }
14050.9 "--sync--" Ability { id: "5984", source: "Trinity Avowed" }
14056.0 "Allegiant Arsenal" # -> random jump to initial weapon phase
14053.0 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 10,10 jump 14100
14061.2 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
14053.0 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 10,10 jump 14700
14061.2 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
14053.0 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 10,10 jump 15300
14061.2 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
14100.0 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" }
14103.0 "Allegiant Arsenal" Ability { id: "5985", source: "Trinity Avowed" }
14108.2 "Infernal Slash" Ability { id: "594A", source: "Trinity Avowed" }
14115.6 "Hot And Cold" Ability { id: "5BAF", source: "Trinity Avowed" }
14122.7 "Unwavering Apparition" Ability { id: "5B3A", source: "Trinity Avowed" }
14128.7 "--untargetable--"
14138.8 "Blade Of Entropy 1" #Ability { id: "5959", source: "Trinity Avowed" }
14152.5 "Blade Of Entropy 2" #Ability { id: "5959", source: "Trinity Avowed" }
14155.6 "--targetable--"
14160.3 "--sync--" Ability { id: "5982", source: "Trinity Avowed" }
14167.4 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14175.3 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 70,10 jump 14900
14183.5 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
14175.3 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 70,10 jump 15500
14183.5 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
14300.0 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" }
14303.0 "Allegiant Arsenal" Ability { id: "5985", source: "Trinity Avowed" }
14308.2 "Infernal Slash" Ability { id: "594A", source: "Trinity Avowed" }
14315.6 "Hot And Cold" Ability { id: "5BAF", source: "Trinity Avowed" }
14322.7 "Unwavering Apparition" Ability { id: "5B3A", source: "Trinity Avowed" }
14328.7 "--untargetable--"
14338.8 "Blade Of Entropy 1" #Ability { id: "5959", source: "Trinity Avowed" }
14352.5 "Blade Of Entropy 2" #Ability { id: "5959", source: "Trinity Avowed" }
14355.6 "--targetable--"
14360.3 "--sync--" Ability { id: "5982", source: "Trinity Avowed" }
14367.4 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14375.3 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 70,10
14378.3 "Allegiant Arsenal" Ability { id: "5987", source: "Trinity Avowed" }
14383.5 "Fury Of Bozja" Ability { id: "594C", source: "Trinity Avowed" }
14389.6 "Hot And Cold" Ability { id: "597B", source: "Trinity Avowed" }
14396.7 "Quick March" Ability { id: "5981", source: "Trinity Avowed" }
14402.9 "Freedom Of Bozja" Ability { id: "597C", source: "Trinity Avowed" }
14410.3 "Elemental Impact" Ability { id: "4F52", source: "Tempestuous Orb" }
14420.1 "Elemental Blast" Ability { id: "592E", source: "Tempestuous Orb" }
14425.9 "--sync--" Ability { id: "5984", source: "Trinity Avowed" }
14433.0 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14444.5 "Allegiant Arsenal"
14441.5 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 40,10 jump 15900
14449.7 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
14441.5 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 40,10 jump 16100
14449.7 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
14441.5 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 40,10 jump 16300
14449.7 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
14500.0 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" }
14503.0 "Allegiant Arsenal" Ability { id: "5985", source: "Trinity Avowed" }
14508.2 "Infernal Slash" Ability { id: "594A", source: "Trinity Avowed" }
14515.6 "Hot And Cold" Ability { id: "5BAF", source: "Trinity Avowed" }
14522.7 "Unwavering Apparition" Ability { id: "5B3A", source: "Trinity Avowed" }
14528.7 "--untargetable--"
14538.8 "Blade Of Entropy 1" #Ability { id: "5959", source: "Trinity Avowed" }
14552.5 "Blade Of Entropy 2" #Ability { id: "5959", source: "Trinity Avowed" }
14555.6 "--targetable--"
14560.3 "--sync--" Ability { id: "5982", source: "Trinity Avowed" }
14567.4 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14575.3 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 70,10
14578.3 "Allegiant Arsenal" Ability { id: "5986", source: "Trinity Avowed" }
14583.5 "Flashvane" Ability { id: "594B", source: "Trinity Avowed" }
14589.6 "Quick March" Ability { id: "5BB3", source: "Trinity Avowed" }
14597.9 "Wrath Of Bozja" Ability { id: "5BB5", source: "Trinity Avowed" }
14604.0 "Flames Of Bozja" Ability { id: "597E", source: "Trinity Avowed" }
14614.1 "--sync--" Ability { id: "5B3D", source: "Trinity Avowed" }
14614.1 "Flames Of Bozja" Ability { id: "5939", source: "Trinity Avowed" }
14617.3 "Hot And Cold" Ability { id: "5BB0", source: "Trinity Avowed" }
14625.1 "Shimmering Shot" Ability { id: "597F", source: "Trinity Avowed" }
14641.4 "Elemental Arrow" Ability { id: "593A", source: "Spark Arrow" }
14646.7 "--sync--" Ability { id: "5983", source: "Trinity Avowed" } window 10,10 # some variance here
14653.8 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14664.2 "Allegiant Arsenal"
14661.2 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 40,10 jump 15900
14669.4 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
14661.2 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 40,10 jump 16100
14669.4 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
14661.2 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 40,10 jump 16300
14669.4 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
14700.0 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" }
14703.0 "Allegiant Arsenal" Ability { id: "5986", source: "Trinity Avowed" }
14708.2 "Flashvane" Ability { id: "594B", source: "Trinity Avowed" }
14714.3 "Quick March" Ability { id: "5BB3", source: "Trinity Avowed" }
14722.6 "Wrath Of Bozja" Ability { id: "5BB5", source: "Trinity Avowed" }
14728.7 "Flames Of Bozja" Ability { id: "597E", source: "Trinity Avowed" }
14738.8 "--sync--" Ability { id: "5B3D", source: "Trinity Avowed" }
14738.8 "Flames Of Bozja" Ability { id: "5939", source: "Trinity Avowed" }
14742.0 "Hot And Cold" Ability { id: "5BB0", source: "Trinity Avowed" }
14749.8 "Shimmering Shot" Ability { id: "597F", source: "Trinity Avowed" }
14766.1 "Elemental Arrow" Ability { id: "593A", source: "Spark Arrow" }
14771.4 "--sync--" Ability { id: "5983", source: "Trinity Avowed" } window 10,10 # some variance here
14778.5 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14788.9 "Allegiant Arsenal"
14785.9 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 70,10 jump 14300
14794.1 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
14785.9 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 70,10 jump 15700
14794.1 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
14900.0 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" }
14903.0 "Allegiant Arsenal" Ability { id: "5986", source: "Trinity Avowed" }
14908.2 "Flashvane" Ability { id: "594B", source: "Trinity Avowed" }
14914.3 "Quick March" Ability { id: "5BB3", source: "Trinity Avowed" }
14922.6 "Wrath Of Bozja" Ability { id: "5BB5", source: "Trinity Avowed" }
14928.7 "Flames Of Bozja" Ability { id: "597E", source: "Trinity Avowed" }
14938.8 "--sync--" Ability { id: "5B3D", source: "Trinity Avowed" }
14938.8 "Flames Of Bozja" Ability { id: "5939", source: "Trinity Avowed" }
14942.0 "Hot And Cold" Ability { id: "5BB0", source: "Trinity Avowed" }
14949.8 "Shimmering Shot" Ability { id: "597F", source: "Trinity Avowed" }
14966.1 "Elemental Arrow" Ability { id: "593A", source: "Spark Arrow" }
14971.4 "--sync--" Ability { id: "5983", source: "Trinity Avowed" } window 10,10 # some variance here
14978.5 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
14985.9 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 70,10
14988.9 "Allegiant Arsenal" Ability { id: "5987", source: "Trinity Avowed" }
14994.1 "Fury Of Bozja" Ability { id: "594C", source: "Trinity Avowed" }
15000.2 "Hot And Cold" Ability { id: "597B", source: "Trinity Avowed" }
15007.3 "Quick March" Ability { id: "5981", source: "Trinity Avowed" }
15013.5 "Freedom Of Bozja" Ability { id: "597C", source: "Trinity Avowed" }
15020.9 "Elemental Impact" Ability { id: "4F52", source: "Tempestuous Orb" }
15030.7 "Elemental Blast" Ability { id: "592E", source: "Tempestuous Orb" }
15036.5 "--sync--" Ability { id: "5984", source: "Trinity Avowed" }
15043.6 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15055.1 "Allegiant Arsenal"
15052.1 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 40,10 jump 15900
15060.3 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
15052.1 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 40,10 jump 16100
15060.3 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
15052.1 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 40,10 jump 16300
15060.3 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
15100.0 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" }
15103.0 "Allegiant Arsenal" Ability { id: "5986", source: "Trinity Avowed" }
15108.2 "Flashvane" Ability { id: "594B", source: "Trinity Avowed" }
15114.3 "Quick March" Ability { id: "5BB3", source: "Trinity Avowed" }
15122.6 "Wrath Of Bozja" Ability { id: "5BB5", source: "Trinity Avowed" }
15128.7 "Flames Of Bozja" Ability { id: "597E", source: "Trinity Avowed" }
15138.8 "--sync--" Ability { id: "5B3D", source: "Trinity Avowed" }
15138.8 "Flames Of Bozja" Ability { id: "5939", source: "Trinity Avowed" }
15142.0 "Hot And Cold" Ability { id: "5BB0", source: "Trinity Avowed" }
15149.8 "Shimmering Shot" Ability { id: "597F", source: "Trinity Avowed" }
15166.1 "Elemental Arrow" Ability { id: "593A", source: "Spark Arrow" }
15171.4 "--sync--" Ability { id: "5983", source: "Trinity Avowed" } window 10,10 # some variance here
15178.5 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15185.9 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 70,10
15188.9 "Allegiant Arsenal" Ability { id: "5985", source: "Trinity Avowed" }
15194.1 "Infernal Slash" Ability { id: "594A", source: "Trinity Avowed" }
15201.5 "Hot And Cold" Ability { id: "5BAF", source: "Trinity Avowed" }
15208.6 "Unwavering Apparition" Ability { id: "5B3A", source: "Trinity Avowed" }
15214.6 "--untargetable--"
15224.7 "Blade Of Entropy 1" #Ability { id: "5959", source: "Trinity Avowed" }
15238.4 "Blade Of Entropy 2" #Ability { id: "5959", source: "Trinity Avowed" }
15241.5 "--targetable--"
15246.2 "--sync--" Ability { id: "5982", source: "Trinity Avowed" }
15253.3 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15261.2 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 40,10 jump 15900
15269.4 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
15261.2 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 40,10 jump 16100
15269.4 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
15261.2 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 40,10 jump 16300
15269.4 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
15300.0 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" }
15303.0 "Allegiant Arsenal" Ability { id: "5987", source: "Trinity Avowed" }
15308.2 "Fury Of Bozja" Ability { id: "594C", source: "Trinity Avowed" }
15314.3 "Hot And Cold" Ability { id: "597B", source: "Trinity Avowed" }
15321.4 "Quick March" Ability { id: "5981", source: "Trinity Avowed" }
15327.6 "Freedom Of Bozja" Ability { id: "597C", source: "Trinity Avowed" }
15335.0 "Elemental Impact" Ability { id: "4F52", source: "Tempestuous Orb" }
15344.8 "Elemental Blast" Ability { id: "592E", source: "Tempestuous Orb" }
15350.6 "--sync--" Ability { id: "5984", source: "Trinity Avowed" }
15357.7 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15369.2 "Allegiant Arsenal"
15366.2 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 70,10 jump 14500
15374.4 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
15366.2 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 70,10 jump 15100
15374.4 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
15500.0 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" }
15503.0 "Allegiant Arsenal" Ability { id: "5987", source: "Trinity Avowed" }
15508.2 "Fury Of Bozja" Ability { id: "594C", source: "Trinity Avowed" }
15514.3 "Hot And Cold" Ability { id: "597B", source: "Trinity Avowed" }
15521.4 "Quick March" Ability { id: "5981", source: "Trinity Avowed" }
15527.6 "Freedom Of Bozja" Ability { id: "597C", source: "Trinity Avowed" }
15535.0 "Elemental Impact" Ability { id: "4F52", source: "Tempestuous Orb" }
15544.8 "Elemental Blast" Ability { id: "592E", source: "Tempestuous Orb" }
15550.6 "--sync--" Ability { id: "5984", source: "Trinity Avowed" }
15557.7 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15566.2 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 70,10
15569.2 "Allegiant Arsenal" Ability { id: "5986", source: "Trinity Avowed" }
15574.4 "Flashvane" Ability { id: "594B", source: "Trinity Avowed" }
15580.5 "Quick March" Ability { id: "5BB3", source: "Trinity Avowed" }
15588.8 "Wrath Of Bozja" Ability { id: "5BB5", source: "Trinity Avowed" }
15594.9 "Flames Of Bozja" Ability { id: "597E", source: "Trinity Avowed" }
15605.0 "--sync--" Ability { id: "5B3D", source: "Trinity Avowed" }
15605.0 "Flames Of Bozja" Ability { id: "5939", source: "Trinity Avowed" }
15608.2 "Hot And Cold" Ability { id: "5BB0", source: "Trinity Avowed" }
15616.0 "Shimmering Shot" Ability { id: "597F", source: "Trinity Avowed" }
15632.3 "Elemental Arrow" Ability { id: "593A", source: "Spark Arrow" }
15637.6 "--sync--" Ability { id: "5983", source: "Trinity Avowed" } window 10,10 # some variance here
15644.7 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15655.1 "Allegiant Arsenal"
15652.1 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 40,10 jump 15900
15660.3 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
15652.1 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 40,10 jump 16100
15660.3 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
15652.1 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 40,10 jump 16300
15660.3 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
15700.0 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" }
15703.0 "Allegiant Arsenal" Ability { id: "5987", source: "Trinity Avowed" }
15708.2 "Fury Of Bozja" Ability { id: "594C", source: "Trinity Avowed" }
15714.3 "Hot And Cold" Ability { id: "597B", source: "Trinity Avowed" }
15721.4 "Quick March" Ability { id: "5981", source: "Trinity Avowed" }
15727.6 "Freedom Of Bozja" Ability { id: "597C", source: "Trinity Avowed" }
15735.0 "Elemental Impact" Ability { id: "4F52", source: "Tempestuous Orb" }
15744.8 "Elemental Blast" Ability { id: "592E", source: "Tempestuous Orb" }
15750.6 "--sync--" Ability { id: "5984", source: "Trinity Avowed" }
15757.7 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15766.2 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 70,10
15769.2 "Allegiant Arsenal" Ability { id: "5985", source: "Trinity Avowed" }
15774.4 "Infernal Slash" Ability { id: "594A", source: "Trinity Avowed" }
15781.8 "Hot And Cold" Ability { id: "5BAF", source: "Trinity Avowed" }
15788.9 "Unwavering Apparition" Ability { id: "5B3A", source: "Trinity Avowed" }
15794.9 "--untargetable--"
15805.0 "Blade Of Entropy 1" #Ability { id: "5959", source: "Trinity Avowed" }
15818.7 "Blade Of Entropy 2" #Ability { id: "5959", source: "Trinity Avowed" }
15821.8 "--targetable--"
15826.5 "--sync--" Ability { id: "5982", source: "Trinity Avowed" }
15833.6 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15844.5 "Allegiant Arsenal"
15841.5 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 40,10 jump 15900
15849.7 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
15841.5 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 40,10 jump 16100
15849.7 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
15841.5 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 40,10 jump 16300
15849.7 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
15900.0 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" }
15903.0 "Allegiant Arsenal" Ability { id: "5985", source: "Trinity Avowed" }
15908.2 "Infernal Slash" Ability { id: "594A", source: "Trinity Avowed" }
15915.4 "Hot And Cold" Ability { id: "5BAF", source: "Trinity Avowed" }
15922.5 "Elemental Brand" Ability { id: "5BB1", source: "Trinity Avowed" }
15928.6 "Unwavering Apparition" Ability { id: "5B3A", source: "Trinity Avowed" }
15934.6 "--untargetable--"
15944.7 "Blade Of Entropy 1" #Ability { id: "5959", source: "Trinity Avowed" }
15958.7 "Blade Of Entropy 2" #Ability { id: "5959", source: "Trinity Avowed" }
15961.8 "--targetable--"
15966.2 "--sync--" Ability { id: "5982", source: "Trinity Avowed" }
15973.3 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
15984.6 "Allegiant Arsenal"
15981.6 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 70,10 jump 16100
15989.8 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
15981.6 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 70,10 jump 16300
15989.8 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
16100.0 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" }
16103.0 "Allegiant Arsenal" Ability { id: "5986", source: "Trinity Avowed" }
16108.2 "Flashvane" Ability { id: "594B", source: "Trinity Avowed" }
16114.3 "Unseen Eye" Ability { id: "5BB4", source: "Trinity Avowed" }
16120.5 "Flames Of Bozja" Ability { id: "597E", source: "Trinity Avowed" }
16125.6 "Gleaming Arrow" Ability { id: "594D", source: "Avowed Avatar" }
16130.6 "--sync--" Ability { id: "5B3D", source: "Trinity Avowed" }
16130.6 "Flames Of Bozja" Ability { id: "5939", source: "Trinity Avowed" }
16133.9 "Hot And Cold" Ability { id: "5BB0", source: "Trinity Avowed" }
16141.0 "Elemental Brand" Ability { id: "5BB2", source: "Trinity Avowed" }
16147.2 "Quick March" Ability { id: "5BB3", source: "Trinity Avowed" }
16154.0 "Shimmering Shot" Ability { id: "597F", source: "Trinity Avowed" }
16171.3 "Elemental Arrow" Ability { id: "593A", source: "Spark Arrow" }
16176.7 "--sync--" Ability { id: "5983", source: "Trinity Avowed" } window 10,10 # some variance here
16183.8 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
16192.3 "Wrath Of Bozja" Ability { id: "594E", source: "Trinity Avowed" }
16203.0 "Allegiant Arsenal" Ability { id: "5987", source: "Trinity Avowed" }
16200.0 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 70,10 jump 15900
16208.2 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
16200.0 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" } window 70,10 jump 16300
16208.2 "Fury Of Bozja?" #Ability { id: "594C", source: "Trinity Avowed" }
16300.0 "--sync--" StartsUsing { id: "5987", source: "Trinity Avowed" }
16303.0 "Allegiant Arsenal" Ability { id: "5987", source: "Trinity Avowed" }
16308.2 "Fury Of Bozja" Ability { id: "594C", source: "Trinity Avowed" }
16314.3 "Hot And Cold" Ability { id: "597B", source: "Trinity Avowed" }
16321.4 "Elemental Brand" Ability { id: "597D", source: "Trinity Avowed" }
16327.6 "Freedom Of Bozja" Ability { id: "597C", source: "Trinity Avowed" }
16333.7 "Unseen Eye" Ability { id: "5980", source: "Trinity Avowed" }
16335.0 "Elemental Impact" Ability { id: "4F52", source: "Tempestuous Orb" }
16344.8 "Elemental Blast" Ability { id: "592E", source: "Tempestuous Orb" }
16345.0 "Gleaming Arrow" Ability { id: "594D", source: "Avowed Avatar" }
16350.5 "--sync--" Ability { id: "5984", source: "Trinity Avowed" }
16357.6 "Glory Of Bozja" Ability { id: "594F", source: "Trinity Avowed" }
16369.4 "Allegiant Arsenal"
16366.4 "--sync--" StartsUsing { id: "5985", source: "Trinity Avowed" } window 70,10 jump 15900
16374.6 "Infernal Slash?" #Ability { id: "594A", source: "Trinity Avowed" }
16366.4 "--sync--" StartsUsing { id: "5986", source: "Trinity Avowed" } window 70,10 jump 16100
16374.6 "Flashvane?" #Ability { id: "594B", source: "Trinity Avowed" }
16500.0 "--sync--" StartsUsing { id: "5954", source: "Trinity Avowed" } window 2500,0
16512.0 "Glory Of Bozja Enrage" Ability { id: "5954", source: "Trinity Avowed" }
16512.0 "--untargetable--"
18000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "E22" } window 20000,0
18000.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,2000 jump 0
18008.3 "--sync--" StartsUsing { id: "57D7", source: "Stygimoloch Lord" } window 15,15
18015.3 "Foe Splitter" Ability { id: "57D7", source: "Stygimoloch Lord" }
18023.4 "Vicious Swipe" Ability { id: "5552", source: "Stygimoloch Lord" }
18028.5 "--sync--" Ability { id: "57CF", source: "Stygimoloch Lord" }
18028.5 "Whack 1" #Ability { id: "57D1", source: "Stygimoloch Lord" }
18030.5 "Whack 2" #Ability { id: "57D1", source: "Stygimoloch Lord" }
18032.5 "Whack 3" #Ability { id: "57D1", source: "Stygimoloch Lord" }
18042.8 "1111-Tonze Swing" Ability { id: "57D8", source: "Stygimoloch Lord" }
18056.0 "Rapid Bolts" Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
18063.1 "Rapid Bolts" Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
18070.4 "Rush" Ability { id: "57D9", source: "Stygimoloch Lord" }
18074.7 "Rush" Ability { id: "57D9", source: "Stygimoloch Lord" }
18200.0 "--untargetable--" Ability { id: "57DA", source: "Stygimoloch Lord" }
18201.5 "--sync--" StartsUsing { id: "57C3", source: "Stygimoloch Lord" } window 210,0
18204.5 "Memory of the Labyrinth" Ability { id: "57C3", source: "Stygimoloch Lord" }
18205.1 "--adds--"
18215.4 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18223.2 "Entrapment" Ability { id: "57DB", source: "Stygimoloch Monk" }
18232.8 "Labyrinthine Fate" Ability { id: "57C7", source: "Stygimoloch Lord" }
18233.4 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18241.1 "Fateful Words" Ability { id: "57C9", source: "Stygimoloch Lord" }
18247.2 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18251.3 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18251.7 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18257.5 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18269.3 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18271.7 "Labyrinthine Fate" Ability { id: "57C7", source: "Stygimoloch Lord" }
18277.9 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18282.4 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18287.2 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18288.3 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18296.4 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18296.6 "Fateful Words" Ability { id: "57C9", source: "Stygimoloch Lord" }
18304.7 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18305.2 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18309.1 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18313.6 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18323.3 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18327.4 "Labyrinthine Fate" Ability { id: "57C7", source: "Stygimoloch Lord" }
18333.7 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18338.2 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18341.3 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18344.0 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18352.3 "Fateful Words" Ability { id: "57C9", source: "Stygimoloch Lord" }
18359.3 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18360.5 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18364.8 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18369.3 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18377.4 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18383.1 "Labyrinthine Fate" Ability { id: "57C7", source: "Stygimoloch Lord" }
18389.4 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18393.9 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18395.4 "Mana Flame" Ability { id: "57DE", source: "Ball Of Fire" }
18399.7 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18408.0 "Fateful Words" Ability { id: "57C9", source: "Stygimoloch Lord" }
18416.2 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18420.5 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18425.0 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18438.8 "Labyrinthine Fate" Ability { id: "57C7", source: "Stygimoloch Lord" }
18445.1 "--sync--" Ability { id: "57C4", source: "Stygimoloch Lord" }
18449.6 "Devastating Bolt" Ability { id: "57C5", source: "Stygimoloch Lord" }
18455.4 "Rending Bolt" Ability { id: "57CB", source: "Stygimoloch Lord" }
18463.7 "Fateful Words" Ability { id: "57C9", source: "Stygimoloch Lord" } window 50,50 jump 18408
18471.9 "Rending Bolt" #Ability { id: "57CB", source: "Stygimoloch Lord" }
18476.2 "--sync--" #Ability { id: "57C4", source: "Stygimoloch Lord" }
18480.7 "Devastating Bolt" #Ability { id: "57C5", source: "Stygimoloch Lord" }
18494.5 "Labyrinthine Fate" #Ability { id: "57C7", source: "Stygimoloch Lord" }
18500.8 "--sync--" #Ability { id: "57C4", source: "Stygimoloch Lord" }
18505.3 "Devastating Bolt" #Ability { id: "57C5", source: "Stygimoloch Lord" }
18511.1 "Rending Bolt" #Ability { id: "57CB", source: "Stygimoloch Lord" }
19000.0 "--targetable--" NameToggle { name: "Stygimoloch Lord", toggle: "01" } window 800,0
19008.2 "--sync--" StartsUsing { id: "57D2", source: "Stygimoloch Lord" } window 1010,0
19013.2 "Thunderous Discharge" Ability { id: "57D2", source: "Stygimoloch Lord" }
19028.4 "Rapid Bolts 1" Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
19040.5 "1111-Tonze Swing" Ability { id: "57D8", source: "Stygimoloch Lord" }
19051.6 "Rapid Bolts 2" Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
19058.7 "Rapid Bolts 3" Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
19065.8 "Crushing Hoof" Ability { id: "57D5", source: "Stygimoloch Lord" }
19072.0 "--sync--" Ability { id: "57CF", source: "Stygimoloch Lord" }
19072.0 "Whack 1" #Ability { id: "57D1", source: "Stygimoloch Lord" }
19074.0 "Whack 2" #Ability { id: "57D1", source: "Stygimoloch Lord" }
19076.0 "Whack 3" #Ability { id: "57D1", source: "Stygimoloch Lord" }
19092.5 "Foe Splitter" Ability { id: "57D7", source: "Stygimoloch Lord" }
19097.7 "Vicious Swipe" Ability { id: "5552", source: "Stygimoloch Lord" }
19102.8 "--sync--" Ability { id: "57CF", source: "Stygimoloch Lord" }
19102.8 "Whack 1" #Ability { id: "57D1", source: "Stygimoloch Lord" }
19104.8 "Whack 2" #Ability { id: "57D1", source: "Stygimoloch Lord" }
19106.8 "Whack 3" #Ability { id: "57D1", source: "Stygimoloch Lord" }
19121.3 "Thunderous Discharge" Ability { id: "57D2", source: "Stygimoloch Lord" } window 80,80 jump 19013.2
19136.5 "Rapid Bolts 1" #Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
19148.6 "1111-Tonze Swing" #Ability { id: "57D8", source: "Stygimoloch Lord" }
19159.7 "Rapid Bolts 2" #Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
19166.8 "Rapid Bolts 3" #Ability { id: "57CD", source: "Stygimoloch Lord" } duration 12.8
20000.0 "--sync--" SystemLogMessage { id: "7DC", param1: "E23" } window 20000,0
20000.0 "--Reset--" SystemLogMessage { id: "7DE" } window 0,2000 jump 0
20010.3 "--sync--" StartsUsing { id: "59F9", source: "The Queen" } window 20,20
20015.3 "Empyrean Iniquity" Ability { id: "59F9", source: "The Queen" }
20025.5 "--sync--" Ability { id: "5BCB", source: "The Queen" }
20033.9 "Queen's Will" Ability { id: "59E6", source: "The Queen" }
20040.0 "Northswain's Glow" Ability { id: "59F3", source: "The Queen" }
20048.2 "Beck And Call To Arms" Ability { id: "5B99", source: "The Queen" }
20050.8 "Northswain's Glow" Ability { id: "59F4", source: "The Queen" }
20052.5 "The Means" Ability { id: "59E8", source: "Queen's Warrior" }
20052.5 "The Ends" Ability { id: "59E7", source: "Queen's Knight" }
20056.3 "Beck And Call To Arms" Ability { id: "5B9A", source: "The Queen" }
20060.6 "The Means" Ability { id: "59EA", source: "Queen's Gunner" }
20060.6 "The Ends" Ability { id: "59E9", source: "Queen's Soldier" }
20076.5 "Cleansing Slash 1" Ability { id: "59F5", source: "The Queen" }
20079.7 "Cleansing Slash 2" Ability { id: "5BB8", source: "The Queen" }
20088.8 "Empyrean Iniquity" Ability { id: "59F9", source: "The Queen" }
20097.0 "--sync--" Ability { id: "5BCB", source: "The Queen" }
20105.2 "Queen's Edict" Ability { id: "59EC", source: "The Queen" }
20108.3 "--untargetable--"
20124.7 "Beck And Call To Arms" Ability { id: "5B9B", source: "The Queen" }
20129.0 "The Means" Ability { id: "59E8", source: "Queen's Warrior" }
20129.0 "The Ends" Ability { id: "59E7", source: "Queen's Knight" }
20136.5 "Beck And Call To Arms" Ability { id: "5B9C", source: "The Queen" }
20140.8 "The Means" Ability { id: "59EA", source: "Queen's Gunner" }
20140.8 "The Ends" Ability { id: "59E9", source: "Queen's Soldier" }
20141.0 "Queen's Justice" Ability { id: "59EB", source: "The Queen" }
20156.0 "Queen's Justice" Ability { id: "59EB", source: "The Queen" }
20157.6 "Gunnhildr's Blades" Ability { id: "5B21", source: "The Queen" }
20160.7 "--targetable--"
20167.9 "--sync--" Ability { id: "5BCB", source: "The Queen" }
20171.3 "--sync--" Ability { id: "55A8", source: "The Queen" }
20178.4 "Gods Save The Queen" Ability { id: "59FA", source: "The Queen" }
20194.7 "--sync--" Ability { id: "5BCB", source: "The Queen" }
20198.1 "--sync--" Ability { id: "55A8", source: "The Queen" }
20203.1 "Unlucky Lot x5" duration 8 #Ability { id: "55B6", source: "Ball Lightning" }
20210.0 "Maelstrom's Bolt" Ability { id: "59EF", source: "The Queen" }
20224.2 "Relentless Play 1" Ability { id: "59FC", source: "The Queen" } window 20,20
20227.3 "--tethers--"
20231.3 "Reversal Of Forces" Ability { id: "5A0E", source: "Queen's Warrior" }
20231.3 "Automatic Turret" Ability { id: "5A2B", source: "Queen's Gunner" }
20235.3 "Northswain's Glow" Ability { id: "59F3", source: "The Queen" }
20237.4 "Reading" Ability { id: "5A2C", source: "Queen's Gunner" }
20246.0 "Northswain's Glow" Ability { id: "59F4", source: "The Queen" }
20246.3 "Winds Of Weight" Ability { id: "5A0F", source: "Queen's Warrior" }
20246.3 "Winds Of Fate" Ability { id: "5A11", source: "Queen's Warrior" }
20246.3 "Weight Of Fortune" Ability { id: "5A10", source: "Queen's Warrior" }
20247.5 "Queen's Shot" Ability { id: "5A2D", source: "Queen's Gunner" }
20251.0 "Turret's Tour" Ability { id: "5A2F", source: "Automatic Turret" }
20260.4 "Cleansing Slash 1" Ability { id: "59F5", source: "The Queen" }
20263.6 "Cleansing Slash 2" Ability { id: "5BB8", source: "The Queen" }
20276.8 "Relentless Play 2" Ability { id: "59FC", source: "The Queen" } window 20,20
20282.9 "Sword Omen/Shield Omen" Ability { id: "59F[DE]", source: "Queen's Knight" }
20287.9 "--untargetable--"
20292.5 "Double Gambit" Ability { id: "5A1B", source: "Queen's Soldier" }
20296.3 "Optimal Offensive" Ability { id: "5A0[23]", source: "Queen's Knight" }
20298.2 "Judgment Blade" Ability { id: "59F[12]", source: "The Queen" }
20298.9 "Unlucky Lot" Ability { id: "5A06", source: "Aetherial Sphere" }
20300.7 "Secrets Revealed" Ability { id: "5B8B", source: "Queen's Soldier" }
20300.8 "--sync--" Ability { id: "5B8C", source: "Soldier Avatar" }
20309.9 "Judgment Blade" Ability { id: "59F[12]", source: "The Queen" }
20312.6 "Pawn Off" Ability { id: "5A1D", source: "Soldier Avatar" }
20314.6 "--targetable--"
20324.7 "Empyrean Iniquity" Ability { id: "59F9", source: "The Queen" }
20332.9 "--sync--" Ability { id: "5BCB", source: "The Queen" }
20341.3 "Queen's Edict" Ability { id: "59EC", source: "The Queen" }
20344.4 "--untargetable--"
20360.8 "Beck And Call To Arms" Ability { id: "5B9B", source: "The Queen" }
20365.1 "The Means" Ability { id: "59E8", source: "Queen's Warrior" }
20365.1 "The Ends" Ability { id: "59E7", source: "Queen's Knight" }
20372.6 "Beck And Call To Arms" Ability { id: "5B9C", source: "The Queen" }
20376.9 "The Means" Ability { id: "59EA", source: "Queen's Gunner" }
20376.9 "The Ends" Ability { id: "59E9", source: "Queen's Soldier" }
20377.1 "Queen's Justice" Ability { id: "59EB", source: "The Queen" }
20392.1 "Queen's Justice" Ability { id: "59EB", source: "The Queen" }
20393.8 "Gunnhildr's Blades" Ability { id: "5B21", source: "The Queen" }
20396.9 "--targetable--"
20404.1 "Cleansing Slash 1" Ability { id: "59F5", source: "The Queen" }
20407.3 "Cleansing Slash 2" Ability { id: "5BB8", source: "The Queen" }
20422.5 "Relentless Play 3" Ability { id: "59FC", source: "The Queen" } window 20,20
20428.6 "Sword Omen/Shield Omen" Ability { id: "59F[DE]", source: "Queen's Knight" }
20437.9 "Automatic Turret" Ability { id: "5A26", source: "Queen's Gunner" }
20440.0 "Optimal Play" Ability { id: ["5A00", "59FF"], source: "Queen's Knight" }
20446.0 "Turret's Tour" Ability { id: "5A27", source: "Queen's Gunner" }
20446.6 "--sync--" Ability { id: "5BCB", source: "The Queen" }
20446.6 "Turret's Tour" #Ability { id: "5A29", source: "Automatic Turret" }
20447.6 "Turret's Tour" #Ability { id: "5A29", source: "Automatic Turret" }
20449.9 "--sync--" Ability { id: "55A8", source: "The Queen" }
20454.9 "Unlucky Lot x5" duration 8 #Ability { id: "55B6", source: "Ball Lightning" }
20461.8 "Maelstrom's Bolt" Ability { id: "59EF", source: "The Queen" }
20474.9 "Empyrean Iniquity" Ability { id: "59F9", source: "The Queen" }
20488.1 "Relentless Play 4" Ability { id: "59FC", source: "The Queen" } window 20,20
20494.2 "Bombslinger" Ability { id: "5B3F", source: "Queen's Warrior" }
20497.3 "--tethers--"
20501.3 "Reversal Of Forces" Ability { id: "5A0E", source: "Queen's Warrior" }
20503.2 "Heaven's Wrath" Ability { id: "59F6", source: "The Queen" }
20509.0 "--knockback--" Ability { id: "59F8", source: "The Queen" }
20511.3 "--untargetable--"
20512.2 "Icy Portent/Fiery Portent" Ability { id: "5A2[12]", source: "Queen's Soldier" }
20515.5 "Above Board" Ability { id: "5A0B", source: "Queen's Warrior" }
20515.5 "--sync--" Ability { id: "5B8E", source: "Queen's Warrior" }
20516.5 "--stunned--" # 3 or 7 second stun
20518.5 "Lots Cast" Ability { id: ["5B89", "5A0D"], source: ["Aetherial Burst", "Aetherial Bolt"] }
20521.5 "Lots Cast" #Ability { id: "5B88", source: "Aetherial Bolt" }
20522.7 "Lots Cast" #Ability { id: "5BB6", source: "Aetherial Bolt" }
20523.5 "--unstunned--"
20525.6 "--targetable--"
20530.7 "Relentless Play 5" Ability { id: "59FC", source: "The Queen" }
20538.8 "Blood And Bone" Ability { id: "5A08", source: "Queen's Knight" }
20538.8 "Blood And Bone" Ability { id: "5A16", source: "Queen's Warrior" }
20541.8 "Queen's Shot" Ability { id: "5A35", source: "Queen's Gunner" }
20541.8 "Blood And Bone" Ability { id: "5A23", source: "Queen's Soldier" }
20546.9 "Blood And Bone" Ability { id: "5A08", source: "Queen's Knight" }
20546.9 "Blood And Bone" Ability { id: "5A16", source: "Queen's Warrior" }
20549.9 "Queen's Shot" Ability { id: "5A35", source: "Queen's Gunner" }
20549.9 "Blood And Bone" Ability { id: "5A23", source: "Queen's Soldier" }
20552.7 "Empyrean Iniquity" Ability { id: "59F9", source: "The Queen" }
20558.9 "Blood And Bone" Ability { id: "5A08", source: "Queen's Knight" }
20561.9 "Blood And Bone" Ability { id: "5A16", source: "Queen's Warrior" }
20565.0 "Blood And Bone" Ability { id: "5A23", source: "Queen's Soldier" }
20567.9 "Queen's Shot" Ability { id: "5A35", source: "Queen's Gunner" }
20574.6 "--sync--" Ability { id: "55A8", source: "The Queen" }
20586.7 "Gods Save The Queen Enrage" Ability { id: "5B5A", source: "The Queen" }
20586.7 "--untargetable--"`);__add("05-shb/eureka/delubrum_reginae_savage.ts",delubrum_reginae_savage_default);})();
