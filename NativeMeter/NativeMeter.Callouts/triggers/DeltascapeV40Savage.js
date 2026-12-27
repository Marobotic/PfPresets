(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var shouldDieOnLaser=data=>!data.beyondDeath||data.omegaLaserCount===2&&data.omegaProbablyDiedOnLaser?!1:data.phase!=="omega"?!0:data.dieOnLaser===void 0||data.omegaLaserCount===void 0?!1:data.omegaLaserCount>=data.dieOnLaser,triggerSet={id:"DeltascapeV40Savage",zoneId:zone_id_default.DeltascapeV40Savage,timelineFile:"o4s.txt",timelineTriggers:[{id:"O4S Neo Vacuum Wave",regex:/Vacuum Wave/,beforeSeconds:8,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Vacuum Wave soon",de:"Vakuumwelle bald",fr:"Vague de vide bientôt",ja:"まもなく真空波",cn:"马上真空波",ko:"곧 진공파",tc:"即將真空波"}}}],triggers:[{id:"O4S Exdeath Thunder III Counter",type:"StartsUsing",netRegex:{id:"23F9",source:"Exdeath",capture:!1},run:data=>{data.thunderCount=(data.thunderCount??0)+1}},{id:"O4S Exdeath Fire III Counter",type:"StartsUsing",netRegex:{id:"23F5",source:"Exdeath",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Fire III",de:"Feuga",fr:"Méga Feu",ja:"ファイガ",cn:"散开",ko:"파이가",tc:"散開"}}},{id:"O4S Exdeath Blizzard III",type:"StartsUsing",netRegex:{id:"23F7",source:"Exdeath",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Blizzard III",de:"Eisga",fr:"Méga Glace",ja:"ブリザガ",cn:"诱导2连黄圈",ko:"블리자가",tc:"誘導2連黃圈"}}},{id:"O4S Exdeath Thunder III",type:"StartsUsing",netRegex:{id:"23F9",source:"Exdeath",capture:!1},alertText:(data,_matches,output)=>{if(data.role==="tank"||data.role==="healer")return output.thunderBuster()},infoText:(data,_matches,output)=>data.role==="tank"||data.role==="healer"?!1:output.thunder(),tts:(data,_matches,output)=>{if(data.role==="tank"||data.role==="healer")return output.thunderTTS()},outputStrings:{thunderBuster:{en:"Thunder III: Tank buster",de:"Blitzga: Tank buster",fr:"Méga Foudre : Tank buster",ja:"サンダガ: タンクバスター",cn:"死刑二连",ko:"선더가: 탱버",tc:"死刑二連"},thunder:{en:"Thunder III",de:"Blitzga",fr:"Méga Foudre",ja:"サンダガ",cn:"死刑",ko:"선더가",tc:"死刑"},thunderTTS:{en:"thunder",de:"blitzga",fr:"foudre",ja:"タンク大ダメージ",cn:"死刑",ko:"선더가",tc:"死刑"}}},{id:"O4S Exdeath Ultimate Fire III",type:"StartsUsing",netRegex:{id:"23FB",source:"Exdeath",capture:!1},response:Responses.stopMoving()},{id:"O4S Exdeath Ultimate Blizzard III",type:"StartsUsing",netRegex:{id:"23FC",source:"Exdeath",capture:!1},response:Responses.moveAround()},{id:"O4S Exdeath Ultimate Thunder III",type:"StartsUsing",netRegex:{id:"23FD",source:"Exdeath",capture:!1},response:Responses.getOut()},{id:"O4S Exdeath Flare",type:"StartsUsing",netRegex:{id:"2401",source:"Exdeath"},condition:(data,matches)=>(data.flareTargets??(data.flareTargets=[]),data.flareTargets.push(matches.target),data.flareTargets.length===3),alarmText:(data,_matches,output)=>{if(data.flareTargets?.includes(data.me))return output.text()},run:data=>delete data.flareTargets,outputStrings:{text:{en:"Flare on you",de:"Flare auf dir",fr:"Brasier sur vous",ja:"自分にフレア",cn:"核爆点名",ko:"플레어 대상자",tc:"核爆點名"}}},{id:"O4S Neo Grand Cross Alpha Tracker",type:"StartsUsing",netRegex:{id:"242B",source:"Neo Exdeath",capture:!1},run:data=>{data.phase="alpha",data.alphaCount=(data.alphaCount??0)+1,data.dieOnLaser=1}},{id:"O4S Neo Grand Cross Delta Tracker",type:"StartsUsing",netRegex:{id:"242C",source:"Neo Exdeath",capture:!1},run:data=>{data.phase="delta",delete data.waterHealer}},{id:"O4S Neo Grand Cross Omega Tracker",type:"StartsUsing",netRegex:{id:"242D",source:"Neo Exdeath",capture:!1},run:data=>{data.phase="omega",delete data.waterHealer,data.omegaLaserCount=1}},{id:"O4S Neo Neverwhere Tracker",type:"StartsUsing",netRegex:{id:"2426",source:"Neo Exdeath",capture:!1},run:data=>data.finalphase=!0},{id:"O4S Neo White Wound Gain",type:"GainsEffect",netRegex:{effectId:"564"},condition:conditions_default.targetIsYou(),run:data=>data.whiteWound=!0},{id:"O4S Neo White Wound Lost",type:"LosesEffect",netRegex:{effectId:"564"},condition:conditions_default.targetIsYou(),run:data=>data.whiteWound=!1},{id:"O4S Neo Black Wound Gain",type:"GainsEffect",netRegex:{effectId:"565"},condition:conditions_default.targetIsYou(),run:data=>data.blackWound=!0},{id:"O4S Neo Black Wound Lost",type:"LosesEffect",netRegex:{effectId:"565"},condition:conditions_default.targetIsYou(),run:data=>data.blackWound=!1},{id:"O4S Neo Beyond Death Gain",type:"GainsEffect",netRegex:{effectId:"566"},condition:conditions_default.targetIsYou(),run:data=>data.beyondDeath=!0},{id:"O4S Neo Beyond Death Lost",type:"LosesEffect",netRegex:{effectId:"566"},condition:conditions_default.targetIsYou(),run:data=>data.beyondDeath=!1},{id:"O4S Neo Allagan Field Gain",type:"GainsEffect",netRegex:{effectId:"1C6"},condition:conditions_default.targetIsYou(),run:data=>data.allaganField=!0},{id:"O4S Neo Allagan Field Lost",type:"LosesEffect",netRegex:{effectId:"1C6"},condition:conditions_default.targetIsYou(),run:data=>data.allaganField=!1},{id:"O4S Neo Flood of Naught: Inside",type:"StartsUsing",netRegex:{id:"240E",source:"Neo Exdeath",capture:!1},durationSeconds:6,alarmText:(data,_matches,output)=>{if(shouldDieOnLaser(data))return output.dieOnInside()},alertText:(data,_matches,output)=>{if(!shouldDieOnLaser(data))return output.goOutside()},tts:(data,_matches,output)=>shouldDieOnLaser(data)?output.dieInInIn():output.outOutOut(),outputStrings:{goOutside:{en:"Go Outside",de:"Nach Außen",fr:"Allez à l'extérieur",ja:"外に出る",cn:"去两侧",ko:"바깥으로",tc:"去兩側"},dieOnInside:{en:"Die on Inside",de:"Innen sterben",fr:"Mourrez à l'intérieur",ja:"中で死ぬ",cn:"去中间解死超",ko:"안쪽 레이저 맞기",tc:"去中間解死超"},dieInInIn:{en:"die in in in",de:"sterben rein rein rein",fr:"Mourrez à l'intérieur !",ja:"死になさい！",cn:"中间死超",ko:"안쪽 레이저 맞기",tc:"中間死超"},outOutOut:{en:"out out out",de:"raus raus raus",fr:"Extérieur !",ja:"出て出て！",cn:"去两侧",ko:"바깥으로",tc:"去兩側"}}},{id:"O4S Neo Flood of Naught: Outside",type:"StartsUsing",netRegex:{id:"240F",source:"Neo Exdeath",capture:!1},durationSeconds:6,alarmText:(data,_matches,output)=>{if(shouldDieOnLaser(data))return output.dieOnOutside()},alertText:(data,_matches,output)=>{if(!shouldDieOnLaser(data))return output.goInside()},tts:(data,_matches,output)=>shouldDieOnLaser(data)?output.dieOutOutOut():output.inInIn(),outputStrings:{goInside:{en:"Go Inside",de:"Rein gehen",fr:"Allez à l'intérieur",ja:"中に入る",cn:"去中间",ko:"안으로",tc:"去中間"},dieOnOutside:{en:"Die on Outside",de:"Außen sterben",fr:"Mourrez à l'extérieur",ja:"外で死ぬ",cn:"去两侧解死超",ko:"바깥 레이저 맞기",tc:"去兩側解死超"},dieOutOutOut:{en:"die out out out",de:"sterben raus raus raus",fr:"Mourrez à l'extérieur !",ja:"死になさい！",cn:"两侧死超",ko:"바깥 레이저 맞기",tc:"兩側死超"},inInIn:{en:"in in in",de:"rein rein rein",fr:"Intérieur !",ja:"入れ入れ",cn:"去中间",ko:"안으로",tc:"去中間"}}},{id:"O4S Neo Flood of Naught: Colors Purple Blue",type:"StartsUsing",netRegex:{id:"2411",source:"Neo Exdeath",capture:!1},durationSeconds:6,alarmText:(data,_matches,output)=>{if(shouldDieOnLaser(data))return data.blackWound?output.dieOnRightBlue():data.whiteWound?output.dieOnLeftPurple():output.dieOnColorSides()},alertText:(data,_matches,output)=>{if(!shouldDieOnLaser(data))return data.blackWound?output.leftOnPurple():data.whiteWound?output.rightOnBlue():output.colorSides()},tts:(_data,_matches,output)=>output.colors(),outputStrings:{leftOnPurple:{en:"Left On Purple",de:"Links auf Pink",fr:"À gauche sur le violet",ja:"左の紫色に",cn:"左边紫色",ko:"왼쪽 보라",tc:"左邊紫色"},rightOnBlue:{en:"Right On Blue",de:"Rechts auf Blau",fr:"À droite sur le bleu",ja:"右の青色に",cn:"右边蓝色",ko:"오른쪽 파랑",tc:"右邊藍色"},colorSides:{en:"Color sides",de:"Farbige Seiten",fr:"Côtés de couleur",ja:"デバフと異なる色へ",cn:"debuff异色侧",ko:"색깔 맞기",tc:"debuff異色側"},dieOnRightBlue:{en:"Die On Right Blue",de:"In Blauem rechts sterben",fr:"Mourrez à droite sur le bleu",ja:"右の青色で死ぬ",cn:"右边蓝色死超",ko:"오른쪽 파랑 맞기",tc:"右邊藍色死超"},dieOnLeftPurple:{en:"Die On Left Purple",de:"In Pinkem links sterben",fr:"Mourrez à gauche sur le violet",ja:"左の紫色で死ぬ",cn:"左边紫色死超",ko:"왼쪽 보라 맞기",tc:"左邊紫色死超"},dieOnColorSides:{en:"Die on color sides",de:"Auf Farben sterben",fr:"Mourrez sur les côtés de couleur",ja:"同じ色で死ぬ",cn:"debuff同色侧死超",ko:"색깔 맞기",tc:"debuff同色側死超"},colors:{en:"colors",de:"Farben",fr:"Couleurs",ja:"色",cn:"看颜色",ko:"색깔",tc:"看顏色"}}},{id:"O4S Neo Flood of Naught: Colors Blue Purple",type:"StartsUsing",netRegex:{id:"2412",source:"Neo Exdeath",capture:!1},durationSeconds:6,alarmText:(data,_matches,output)=>{if(shouldDieOnLaser(data))return data.blackWound?output.dieOnLeftBlue():data.whiteWound?output.dieOnRightPurple():output.dieOnColorSides()},alertText:(data,_matches,output)=>{if(!shouldDieOnLaser(data))return data.blackWound?output.beRightOnPurple():data.whiteWound?output.beLeftOnBlue():output.colorSides()},tts:(_data,_matches,output)=>output.colors(),outputStrings:{beRightOnPurple:{en:"Be Right On Purple",de:"Rechts auf Pink",fr:"Placez-vous à droite sur le violet",ja:"右の紫色に",cn:"右边紫色",ko:"오른쪽 보라 맞기",tc:"右邊紫色"},beLeftOnBlue:{en:"Be Left On Blue",de:"Links auf Blau",fr:"Placez-vous à gauche sur le bleu",ja:"左の青色に",cn:"左边蓝色",ko:"왼쪽 파랑 맞기",tc:"左邊藍色"},colorSides:{en:"Color sides",de:"Farbige Seiten",fr:"Côtés de couleur",ja:"デバフと異なる色へ",cn:"debuff异色侧",ko:"색깔 방향",tc:"debuff異色側"},dieOnLeftBlue:{en:"Die On Left Blue",de:"Auf Blauem links sterben",fr:"Mourrez à gauche sur le bleu",ja:"左の青色で死ぬ",cn:"左边蓝色死超",ko:"왼쪽 파랑 맞기",tc:"左邊藍色死超"},dieOnRightPurple:{en:"Die On Right Purple",de:"Auf Pinkem rechts sterben",fr:"Mourrez à droite sur le violet",ja:"右の紫色で死ぬ",cn:"右边紫色死超",ko:"오른쪽 보라 맞기",tc:"右邊紫色死超"},dieOnColorSides:{en:"Die on color sides",de:"Auf Farben sterben",fr:"Mourrez sur les côtés de couleur",ja:"同じ色で死ぬ",cn:"debuff同色侧死超",ko:"색깔 맞기",tc:"debuff同色側死超"},colors:{en:"colors",de:"farben",fr:"Couleurs",ja:"色",cn:"看颜色",ko:"색깔",tc:"看顏色"}}},{id:"O4S Neo Laser Counter",type:"StartsUsing",netRegex:{id:["240E","240F","2411","2412"],source:"Neo Exdeath",capture:!1},run:data=>{data.phase==="omega"&&(shouldDieOnLaser(data)&&(data.omegaProbablyDiedOnLaser=!0),data.omegaLaserCount=(data.omegaLaserCount??1)+1)}},{id:"O4S Neo Flood of Naught: Charge",type:"StartsUsing",netRegex:{id:"2416",source:"Neo Exdeath",capture:!1},infoText:(data,_matches,output)=>data.allaganField?data.role==="tank"?output.chargeBeBehindOtherTank():output.chargeBeInTheVeryBack():data.role==="tank"?output.chargeBeInFront():output.chargeBeBehindTanks(),tts:(_data,_matches,output)=>output.charge(),outputStrings:{chargeBeBehindOtherTank:{en:"Charge: be behind other tank",de:"Aufladung: hinter anderen Tank",fr:"Charge : Placez-vous derrière l'autre tank",ja:"運動会: 他のタンクの後ろに",cn:"站在另一个坦克后面",ko:"탱커 뒤에 있기",tc:"站在另一個坦克後面"},chargeBeInTheVeryBack:{en:"Charge: be in the very back",de:"Aufladung: Ganz nach hinten",fr:"Charge : Placez-vous tout au fond",ja:"運動会: 後ろの遠くへ",cn:"去最后",ko:"가장 뒤에 있기",tc:"去最後"},chargeBeInFront:{en:"Charge: be in front!",de:"Aufladung: Ganz nach vorn",fr:"Charge : Placez-vous devant !",ja:"運動会: 前方に",cn:"去最前",ko:"앞쪽으로",tc:"去最前"},chargeBeBehindTanks:{en:"Charge: be behind tanks",de:"Aufladung: Hinter die Tanks",fr:"Charge : Placez-vous derrière les tanks",ja:"運動会: タンクの後ろに",cn:"站在坦克后面",ko:"탱커 뒤로",tc:"站在坦克後面"},charge:{en:"charge",de:"aufladung",fr:"Charge",ja:"運動会",cn:"排队",ko:"무의 범람",tc:"排隊"}}},{id:"O4S Neo Double Attack",type:"StartsUsing",netRegex:{id:"241C",source:"Neo Exdeath",capture:!1},alertText:(data,_matches,output)=>data.role==="tank"?output.doubleAttack():output.doubleAttackGetOut(),tts:(_data,_matches,output)=>output.doubleAttack(),outputStrings:{doubleAttack:{en:"Double Attack",de:"Doppelangriff",fr:"Double attaque",ja:"ダブルアタック",cn:"双重攻击",ko:"이중 공격",tc:"雙重攻擊"},doubleAttackGetOut:{en:"Double Attack: Get out",de:"Doppelangriff: Raus da",fr:"Double attaque : À l'extérieur",ja:"ダブルアタック: 外へ",cn:"双重攻击：远离连线T",ko:"이중 공격: 밖으로",tc:"雙重攻擊：遠離連線T"}}},{id:"O4S Neo Grand Cross Alpha",type:"StartsUsing",netRegex:{id:"242B",source:"Neo Exdeath",capture:!1},infoText:(_data,_matches,output)=>output.text(),tts:(_data,_matches,output)=>output.tts(),outputStrings:{text:{en:"Grand Cross Alpha: Go to middle",de:"Supernova Alpha: In die Mitte",fr:"Croix suprême alpha : Allez au milieu",ja:"グランドクロス・アルファ: 中央に",cn:"前往中间集合",ko:"그랜드크로스: 알파, 중앙으로",tc:"前往中間集合"},tts:{en:"go to middle",de:"In die Mitte",fr:"Allez au milieu",ja:"中央に",cn:"前往中间",ko:"중앙으로",tc:"前往中間"}}},{id:"O4S Neo Grand Cross Delta",type:"StartsUsing",netRegex:{id:"242C",source:"Neo Exdeath",capture:!1},infoText:(data,_matches,output)=>data.role==="tank"?output.beInFront():data.role==="healer"?output.beOnSides():output.beInsideBoss(),tts:(data,_matches,output)=>data.role==="tank"?output.beInFrontTTS():data.role==="healer"?output.beOnSidesTTS():output.beInsideBossTTS(),outputStrings:{beInFront:{en:"Grand Cross Delta: Be in front of boss",de:"Supernova Delta: Vor den Boss",fr:"Croix suprême delta : Placez-vous devant le boss",ja:"グランドクロス・デルタ: ボスの前に",cn:"站在boss前面",ko:"그랜드크로스: 델타, 보스 범위 끝으로",tc:"站在boss前面"},beOnSides:{en:"Grand Cross Delta: Be on sides of boss",de:"Supernova Delta: An die Seiten vom Boss",fr:"Croix suprême delta : Placez-vous sur les côtés du boss",ja:"グランドクロス・デルタ: ボスの横に",cn:"站在boss侧面",ko:"그랜드크로스: 델타, 보스 옆쪽으로",tc:"站在boss側面"},beInsideBoss:{en:"Grand Cross Delta: Inside boss",de:"Supernvoa Delta: In den Boss",fr:"Croix suprême delta : À l'intérieur du boss",ja:"グランドクロス・デルタ: ボスの真ん中に",cn:"站在boss脚下",ko:"그랜드크로스: 델타, 보스 안쪽으로",tc:"站在boss腳下"},beInFrontTTS:{en:"delta: be in front",de:"delta: vor den boss",fr:"delta : Placez-vous devant",ja:"ボスの前に",cn:"去前面",ko:"델타, 보스 범위 끝으로",tc:"去前面"},beOnSidesTTS:{en:"delta: be on sides",de:"delta: an die seiten",fr:"delta : Placez-vous sur les côtés",ja:"ボスの横に",cn:"去两侧",ko:"델타, 보스 옆쪽으로",tc:"去兩側"},beInsideBossTTS:{en:"delta: be inside boss",de:"delta: in den boss",fr:"delta : À l'intérieur du boss",ja:"ボスの真ん中に",cn:"去boss脚下",ko:"델타, 보스 안쪽으로",tc:"去boss腳下"}}},{id:"O4S Neo Grand Cross Omega",type:"StartsUsing",netRegex:{id:"242D",source:"Neo Exdeath",capture:!1},response:Responses.goMiddle()},{id:"O4S Neo Forked Lightning",type:"GainsEffect",netRegex:{effectId:"24B"},condition:conditions_default.targetIsYou(),delaySeconds:1,response:Responses.spread()},{id:"O4S Neo Acceleration Bomb",type:"GainsEffect",netRegex:{effectId:"568"},condition:conditions_default.targetIsYou(),delaySeconds:(_data,matches)=>parseFloat(matches.duration)-4,alarmText:(data,_matches,output)=>data.phase==="omega"?output.lookAwayAndStop():output.stop(),outputStrings:{lookAwayAndStop:{en:"look away and stop",de:"wegschauen und stehenbleiben",fr:"Regardez ailleurs et arrêtez",ja:"見ない、動かない",cn:"看外面并静止",ko:"바라보지 말고 멈추기",tc:"看外面並靜止"},stop:{en:"stop",de:"Stopp",fr:"Arrêtez",ja:"動かない",cn:"静止",ko:"멈추기",tc:"靜止"}}},{id:"O4S Neo Acceleration Bomb Delta",type:"GainsEffect",netRegex:{effectId:"568"},condition:(data,matches)=>matches.target===data.me&&data.phase==="delta",infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Acceleration Bomb",de:"Beschleunigungsbombe",fr:"Bombe à accélération",ja:"加速度爆弾",cn:"加速度炸弹",ko:"가속도 폭탄",tc:"加速度炸彈"}}},{id:"O4S Neo Omega Shriek",type:"GainsEffect",netRegex:{effectId:"1C4"},condition:(data,matches)=>matches.target===data.me&&data.phase==="omega",delaySeconds:(_data,matches)=>parseFloat(matches.duration)-5,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"shriek: get mid, look away",de:"Schrei: Zur mitte und wegschauen",fr:"Cri : Allez au milieu, regardez ailleurs",ja:"呪詛の叫声: 中へ、外を向け",cn:"石化点名",ko:"중앙으로, 바깥보기",tc:"石化點名"}}},{id:"O4S Neo Water Tracker",type:"GainsEffect",netRegex:{effectId:"3FF"},run:(data,matches)=>data.waterHealer=matches.target},{id:"O4S Neo Water Me",type:"GainsEffect",netRegex:{effectId:"3FF"},condition:conditions_default.targetIsYou(),alarmText:(data,_matches,output)=>{if(data.phase==="delta")return output.waterOnYou();if(data.phase==="omega")return output.waterStackUnderNeo()},outputStrings:{waterOnYou:{en:"water on you",de:"wasser auf dir",fr:"Eau sur vous",ja:"自分に水属性圧縮",cn:"水点名",ko:"물 대상자",tc:"水點名"},waterStackUnderNeo:{en:"water: stack under neo",de:"Wasser: Unter Neo stacken",fr:"Eau : packez-vous sous Néo",ja:"水属性圧縮: ボスの下で頭割り",cn:"去boss脚下",ko:"물: 보스 아래 모이기",tc:"去boss腳下"}}},{id:"O4S Neo Beyond Death Delta Tank",type:"GainsEffect",netRegex:{effectId:"566"},condition:(data,matches)=>data.phase==="delta"&&matches.target===data.me&&data.role==="tank",delaySeconds:.5,infoText:(data,_matches,output)=>data.waterHealer!==void 0?output.stackOnWaterhealer({player:data.waterHealer}):output.stackOnWater(),outputStrings:{stackOnWaterhealer:outputs_default.stackOnPlayer,stackOnWater:{en:"Stack on water",de:"Bei Wasser stacken",fr:"Packez-vous sur l'eau",ja:"水持ちと頭割り",cn:"和水点名分摊",ko:"물 쉐어",tc:"和水點名分攤"}}},{id:"O4S Neo Beyond Death Delta Initial",type:"GainsEffect",netRegex:{effectId:"566"},condition:(data,matches)=>data.phase==="delta"&&matches.target===data.me&&data.role!=="tank",infoText:(_data,_matches,output)=>output.beyondDeath(),outputStrings:{beyondDeath:{en:"Beyond Death",de:"Jenseis Des Jenseits",fr:"Outre-mort",ja:"死の超越",cn:"超越死亡",ko:"죽음 초월",tc:"超越死亡"}}},{id:"O4S Neo Off Balance Omega",type:"GainsEffect",netRegex:{effectId:"569"},condition:(data,matches)=>data.phase==="omega"&&matches.target===data.me,delaySeconds:.5,infoText:(data,_matches,output)=>data.waterHealer!==void 0?output.stackUnderBossOnWaterhealer({waterHealer:data.waterHealer}):output.stackOnWater(),outputStrings:{stackUnderBossOnWaterhealer:{en:"Stack under boss on ${waterHealer}",de:"Unter Boss auf ${waterHealer} stacken",fr:"Packez-vous sous le boss sur ${waterHealer}",ja:"ボスの下で${waterHealer}と頭割り",cn:"去boss脚下水分摊 (${waterHealer})",ko:'보스 아래에서 "${waterHealer}"에게 모이기',tc:"去boss腳下水分攤 (${waterHealer})"},stackOnWater:{en:"Stack on water",de:"Auf Wasser stacken",fr:"Packez-vous sur l'eau",ja:"水と頭割り",cn:"和水点名分摊",ko:"물 쉐어",tc:"和水點名分攤"}}},{id:"O4S Neo Earthshaker on Tank",type:"HeadMarker",netRegex:{id:"0028"},condition:(data,matches)=>matches.target===data.me&&data.role==="tank",response:Responses.earthshaker("info")},{id:"O4S Neo Earthshaker on not Tank",type:"HeadMarker",netRegex:{id:"0028"},condition:(data,matches)=>matches.target===data.me&&data.role!=="tank",response:Responses.earthshaker("alarm")},{id:"O4S Neo Delta Attack",type:"StartsUsing",netRegex:{id:"241E",source:"Neo Exdeath",capture:!1},response:Responses.getTogether()},{id:"O4S Neo Almagest",type:"StartsUsing",netRegex:{id:"2417",source:"Neo Exdeath",capture:!1},alertText:(_data,_matches,output)=>output.almagest(),run:data=>{data.almagestCount=(data.almagestCount??0)+1},outputStrings:{almagest:{en:"Almagest",de:"Almagest",fr:"Almageste",ja:"アルマゲスト",cn:"大AOE",ko:"알마게스트",tc:"大AOE"}}},{id:"O4S Neo Flare",type:"StartsUsing",netRegex:{id:"2401",source:"Neo Exdeath"},condition:(data,matches)=>(data.flareTargets??(data.flareTargets=[]),data.flareTargets.push(matches.target),data.flareTargets.length===3),alarmText:(data,_matches,output)=>{if(data.flareTargets?.includes(data.me))return output.flareOnYou()},infoText:(data,_matches,output)=>{if(!data.flareTargets?.includes(data.me))return output.stack()},tts:(data,_matches,output)=>data.flareTargets?.includes(data.me)?output.flareOnYou():output.stackTTS(),run:data=>delete data.flareTargets,outputStrings:{stack:{en:"Light and Darkness: Stack",de:"Licht und Dunkel: Stack",fr:"Clair-obscur : Packez-vous",ja:"ライト・アンド・ダークネス: 頭割り",cn:"分摊点名",ko:"빛과 어둠: 모이기",tc:"分攤點名"},flareOnYou:{en:"Flare on you",de:"Flare auf dir",fr:"Brasier sur vous",ja:"自分にフレア",cn:"核爆点名",ko:"플레어 대상자",tc:"核爆點名"},stackTTS:{en:"stack",de:"stek",fr:"packez-vous",ja:"頭割り",cn:"分摊",ko:"모이기",tc:"分攤"}}}],timelineReplace:[{locale:"en",replaceText:{"Blizzard III/Fire III/Thunder III":"Blizzard/Fire/Thunder III"}},{locale:"de",replaceSync:{"(?<! )Exdeath":"Exdeath","Neo Exdeath":"Neo Exdeath"},replaceText:{"\\(charge\\)":"(Aufladung)","\\(colors":"(Farben","lasers\\)":"Laser)","Aero III":"Windga",Almagest:"Almagest","Black Hole":"Schwarzes Loch","Blizzard III":"Eisga",Charybdis:"Charybdis",Collision:"Aufprall","Delta Attack":"Delta-Attacke","Double Attack":"Doppelangriff",Dualcast:"Doppelzauber","Earth Shaker":"Erdstoß",Emptiness:"Tobende Leere","Final Battle":"Finaler Kampf","Fire III":"Feuga",Flare:"Flare","Flood of Naught":"Flut der Leere","Flying Frenzy":"Rasender Sturz","Frenzied Fist":"Rasende Faust","Frenzied Sphere":"Rasender Orbis","Grand Cross Alpha":"Supernova Alpha","Grand Cross Delta":"Supernova Delta","Grand Cross Omega":"Supernova Omega",Holy:"Sanctus","Light and Darkness":"Licht und Dunkelheit",Meteor:"Meteor",Neverwhere:"Nirgendwann","The Decisive Battle":"Entscheidungsschlacht","Thunder III":"Blitzga","Vacuum Wave":"Vakuumwelle","White Hole":"Weißes Loch","Zombie Breath":"Zombie-Atem"}},{locale:"fr",replaceSync:{"(?<! )Exdeath":"Exdeath","Neo Exdeath":"Néo-Exdeath"},replaceText:{"\\(colors\\)":"(couleurs)","\\(colors/lasers\\)":"(couleurs/lasers)","Aero III":"Méga Vent",Almagest:"Almageste","Black Hole":"Trou noir","Blizzard III(?!/)":"Méga Glace","Blizzard III/Fire III/Thunder III":"Méga Glace/Feu/Foudre",Charybdis:"Charybde",Collision:"Impact","Delta Attack":"Attaque Delta","Double Attack":"Double attaque",Dualcast:"Chaîne de sorts","Earth Shaker":"Secousse",Emptiness:"Désolation du néant","(?<!/)Fire III(?!/)":"Méga Feu",Flare:"Brasier","Flood of Naught":"Crue du néant","Flying Frenzy":"Démence","Frenzied Fist":"Poing de la démence","Frenzied Sphere":"Démence terminale","Grand Cross Alpha":"Croix suprême alpha","Grand Cross Delta":"Croix suprême delta","Grand Cross Omega":"Croix suprême oméga",Holy:"Miracle","Light and Darkness":"Clair-obscur",Meteor:"Météore",Neverwhere:"Anarchie","The Decisive Battle":"Combat décisif","The Final Battle":"Lutte finale","(?<!/)Thunder III":"Méga Foudre","Vacuum Wave":"Vague de vide","White Hole":"Trou blanc","Zombie Breath":"Haleine zombie"}},{locale:"ja",replaceSync:{"(?<! )Exdeath":"エクスデス","Neo Exdeath":"ネオエクスデス"},replaceText:{"Aero III":"エアロガ",Almagest:"アルマゲスト","Black Hole":"ブラックホール","Blizzard III":"ブリザガ",Charybdis:"ミールストーム",Collision:"衝撃","Delta Attack":"デルタアタック","Double Attack":"ダブルアタック",Dualcast:"連続魔","Earth Shaker":"アースシェイカー",Emptiness:"無の暴走","Final Battle":"最後の闘い","Fire III":"ファイガ",Flare:"フレア","Flying Frenzy":"狂乱","Flood of Naught":"無の氾濫","Frenzied Fist":"狂乱の拳","Frenzied Sphere":"狂乱の極地","Grand Cross Alpha":"グランドクロス・アルファ","Grand Cross Delta":"グランドクロス・デルタ","Grand Cross Omega":"グランドクロス・オメガ",Holy:"ホーリー","Light and Darkness":"ライト・アンド・ダークネス",Meteor:"メテオ",Neverwhere:"法則崩壊","The Decisive Battle":"決戦","Thunder III":"サンダガ","Vacuum Wave":"真空波","White Hole":"ホワイトホール","Zombie Breath":"ゾンビブレス"}},{locale:"cn",replaceSync:{"(?<! )Exdeath":"艾克斯迪司","Neo Exdeath":"新生艾克斯迪司"},replaceText:{"\\(charge\\)":"(排队)","\\(colors":"(鸳鸯锅","lasers\\)":"激光)","Aero III":"暴风",Almagest:"至高无上","Black Hole":"黑洞","Blizzard III":"冰封",Charybdis:"大漩涡",Collision:"冲击","Delta Attack":"三角攻击","Double Attack":"双重攻击",Tethers:"连线",Dualcast:"连续咏唱","Earth Shaker":"大地摇动",Emptiness:"无之失控","Final Battle":"最终之战","Fire III":"爆炎",Flare:"核爆","Flying Frenzy":"狂乱","Flood of Naught":"无之泛滥","Frenzied Fist":"狂乱之拳","Frenzied Sphere":"狂乱领域","Grand Cross Alpha":"大十字·阿尔法","Grand Cross Delta":"大十字·德尔塔","Grand Cross Omega":"大十字·欧米茄",Holy:"神圣","Light and Darkness":"光与暗",Meteor:"陨石",Neverwhere:"规律崩坏","The Decisive Battle":"决战","Thunder III":"暴雷","T/H":"T/奶","Vacuum Wave":"真空波","White Hole":"白洞","Zombie Breath":"死亡吐息"}},{locale:"tc",replaceSync:{"(?<! )Exdeath":"艾克斯迪司","Neo Exdeath":"新生艾克斯迪司"},replaceText:{"\\(charge\\)":"(排隊)","\\(colors":"(看顏色","lasers\\)":"雷射)","Aero III":"大勁風",Almagest:"至高無上","Black Hole":"黑洞","Blizzard III":"大暴雪",Charybdis:"大漩渦",Collision:"衝擊","Delta Attack":"三角攻擊","Double Attack":"雙重攻擊",Tethers:"連線",Dualcast:"連續魔法","Earth Shaker":"大地搖動",Emptiness:"無之失控","Final Battle":"最終之戰","Fire III":"大火焰",Flare:"火光","Flying Frenzy":"大狂亂","Flood of Naught":"無之氾濫","Frenzied Fist":"狂亂之拳","Frenzied Sphere":"狂亂領域","Grand Cross Alpha":"大十字·阿爾法","Grand Cross Delta":"大十字·德爾塔","Grand Cross Omega":"大十字·歐米茄",Holy:"神聖","Light and Darkness":"光與暗",Meteor:"隕石",Neverwhere:"規律崩壞","The Decisive Battle":"決戰","Thunder III":"大雷電","T/H":"坦/補","Vacuum Wave":"真空波","White Hole":"白洞","Zombie Breath":"殭屍吐息"}},{locale:"ko",replaceSync:{"(?<! )Exdeath":"엑스데스","Neo Exdeath":"네오 엑스데스"},replaceText:{"Aero III":"에어로가",Almagest:"알마게스트","Black Hole":"블랙홀","Blizzard III":"블리자가",Charybdis:"대소용돌이",Collision:"충격","Delta Attack":"델타 공격","Double Attack":"이중 공격",Dualcast:"연속 마법","Earth Shaker":"요동치는 대지",Emptiness:"무의 폭주","Fire III":"파이가",Flare:"플레어","Flood of Naught":"무의 범람","Final Battle":"마지막 싸움","Flying Frenzy":"광란","Frenzied Fist":"광란의 주먹","Frenzied Sphere":"광란의 극지","Grand Cross Alpha":"그랜드크로스: 알파","Grand Cross Delta":"그랜드크로스: 델타","Grand Cross Omega":"그랜드크로스: 오메가",Holy:"홀리","Light and Darkness":"빛과 어둠",Tethers:"선",Meteor:"메테오",Neverwhere:"법칙 붕괴","The Decisive Battle":"결전","Thunder III":"선더가","T/H":"탱/힐","Vacuum Wave":"진공파","White Hole":"화이트홀","Zombie Breath":"좀비 숨결"}}]},o4s_default=triggerSet;__add("04-sb/raid/o4s.txt",`hideall "--Reset--"
hideall "--sync--"
3.8 "--sync--" Ability { id: "23F2", source: "Exdeath" } window 3.8,0
12.2 "Dualcast" Ability { id: "23F4", source: "Exdeath" } window 12.2,5
16.8 "--sync--" Ability { id: "23F7", source: "Exdeath" }
17.3 "Blizzard III" # Ability { id: "23F8", source: "Exdeath" }
19.9 "Blizzard III" # Ability { id: "23F8", source: "Exdeath" }
24.8 "Dualcast" Ability { id: "23F4", source: "Exdeath" }
30.8 "--sync--" Ability { id: "23F9", source: "Exdeath" }
31.5 "Thunder III" # Ability { id: "23FA", source: "Exdeath" }
32.6 "Thunder III" # Ability { id: "23FA", source: "Exdeath" }
37.9 "Dualcast" Ability { id: "23F4", source: "Exdeath" }
42.5 "--sync--" Ability { id: "23F5", source: "Exdeath" }
43.1 "Fire III" # Ability { id: "23F6", source: "Exdeath" }
47.1 "Fire III" # Ability { id: "23F6", source: "Exdeath" }
53.6 "White Hole" Ability { id: "23FF", source: "Exdeath" }
64.7 "The Decisive Battle" Ability { id: "2408", source: "Exdeath" }
66.5 "--untargetable--"
70.6 "--sync--" Ability { id: "240A", source: "Exdeath" }
71.8 "Collision" Ability { id: "2409", source: "Exdeath" }
73.8 "Holy" Ability { id: "2403", source: "Exdeath" }
77.7 "Zombie Breath" Ability { id: "240B", source: "Exdeath" }
82.4 "Flare" Ability { id: "2401", source: "Exdeath" }
85.2 "--targetable--"
89.2 "Blizzard III/Fire III/Thunder III" Ability { id: "23F[BCD]", source: "Exdeath" } window 10,10
95.4 "Vacuum Wave" Ability { id: "23FE", source: "Exdeath" }
105.6 "White Hole" Ability { id: "23FF", source: "Exdeath" }
118.0 "Black Hole" Ability { id: "2406", source: "Exdeath" }
123.1 "Dualcast" Ability { id: "23F4", source: "Exdeath" }
127.7 "--sync--" Ability { id: "23F5", source: "Exdeath" }
128.3 "Fire III" # Ability { id: "23F6", source: "Exdeath" }
132.2 "Fire III" # Ability { id: "23F6", source: "Exdeath" }
134.8 "Holy" Ability { id: "240[23]", source: "Exdeath" }
144.0 "White Hole" Ability { id: "23FF", source: "Exdeath" }
153.1 "Dualcast" Ability { id: "23F4", source: "Exdeath" }
159.1 "--sync--" Ability { id: "23F9", source: "Exdeath" }
159.8 "Thunder III" # Ability { id: "23FA", source: "Exdeath" }
160.9 "Thunder III" # Ability { id: "23FA", source: "Exdeath" }
166.1 "Meteor" Ability { id: "2404", source: "Exdeath" }
179.4 "The Decisive Battle" Ability { id: "2408", source: "Exdeath" }
181.5 "--untargetable--"
185.3 "--sync--" Ability { id: "240A", source: "Exdeath" }
186.4 "Collision" Ability { id: "2409", source: "Exdeath" }
188.7 "Holy" Ability { id: "2403", source: "Exdeath" }
192.4 "Zombie Breath" Ability { id: "240B", source: "Exdeath" }
197.1 "Flare" Ability { id: "2401", source: "Exdeath" }
200.0 "--targetable--"
203.9 "Blizzard III/Fire III/Thunder III" Ability { id: "23F[BCD]", source: "Exdeath" }
210.3 "Vacuum Wave" Ability { id: "23FE", source: "Exdeath" }
220.5 "White Hole" Ability { id: "23FF", source: "Exdeath" }
232.8 "Black Hole" Ability { id: "2406", source: "Exdeath" }
237.9 "Dualcast" Ability { id: "23F4", source: "Exdeath" }
242.5 "--sync--" Ability { id: "23F7", source: "Exdeath" }
243.0 "Blizzard III" # Ability { id: "23F8", source: "Exdeath" }
245.6 "Blizzard III" # Ability { id: "23F8", source: "Exdeath" }
249.6 "Flare" Ability { id: "2401", source: "Exdeath" }
258.8 "White Hole" Ability { id: "23FF", source: "Exdeath" }
267.9 "Dualcast" Ability { id: "23F4", source: "Exdeath" }
274.0 "--sync--" Ability { id: "23F9", source: "Exdeath" }
274.7 "Thunder III" # Ability { id: "23FA", source: "Exdeath" }
275.8 "Thunder III" # Ability { id: "23FA", source: "Exdeath" }
281.0 "Meteor" Ability { id: "2404", source: "Exdeath" }
282.0 "--untargetable--"
1002.0 "--sync--" StartsUsing { id: "2417", source: "Neo Exdeath" } window 1002,5
1007.7 "Almagest" Ability { id: "2417", source: "Neo Exdeath" } window 1008,5
1016.7 "Aero III" Ability { id: "2419", source: "Neo Exdeath" }
1026.7 "Delta Attack" Ability { id: "241E", source: "Neo Exdeath" }
1027.2 "Blizzard III" # Ability { id: "23F8", source: "Neo Exdeath" }
1027.4 "Thunder III" # Ability { id: "23FA", source: "Neo Exdeath" }
1027.7 "Fire III" # Ability { id: "23F6", source: "Neo Exdeath" }
1028.4 "Thunder III" # Ability { id: "23FA", source: "Neo Exdeath" }
1030.2 "Blizzard III" # Ability { id: "23F8", source: "Neo Exdeath" }
1030.7 "Fire III" # Ability { id: "23F6", source: "Neo Exdeath" }
1042.7 "Grand Cross Alpha" Ability { id: "242B", source: "Neo Exdeath" }
1045.8 "--untargetable--"
1048.9 "--targetable--"
1053.7 "Flood Of Naught (charge)" Ability { id: "2416", source: "Neo Exdeath" }
1061.7 "Flood Of Naught (colors)" Ability { id: ["2411", "2412"], source: "Neo Exdeath" }
1073.2 "Double Attack" Ability { id: "241C", source: "Neo Exdeath" }
1083.8 "Emptiness x8" Ability { id: "2420", source: "Neo Exdeath" } duration 10
1091.8 "Flood Of Naught (lasers)" Ability { id: ["240E", "240F"], source: "Neo Exdeath" }
1101.9 "Aero III" Ability { id: "2419", source: "Neo Exdeath" }
1116.0 "Grand Cross Delta" Ability { id: "242C", source: "Neo Exdeath" } window 116,10
1129.0 "Flood Of Naught (colors/lasers)" Ability { id: ["2411", "2412", "240E", "240F"], source: "Neo Exdeath" }
1138.0 "Almagest" Ability { id: "2417", source: "Neo Exdeath" }
1149.1 "Aero III" Ability { id: "2419", source: "Neo Exdeath" }
1158.9 "Earth Shaker" Ability { id: "241A", source: "Neo Exdeath" }
1164.4 "Vacuum Wave" Ability { id: "241D", source: "Neo Exdeath" }
1178.4 "Emptiness x8" Ability { id: "2420", source: "Neo Exdeath" } duration 10
1186.4 "Light And Darkness" Ability { id: "241F", source: "Neo Exdeath" }
1189.5 "--untargetable--"
1192.4 "Flare" Ability { id: "2401", source: "Neo Exdeath" }
1192.4 "Holy" Ability { id: "2403", source: "Neo Exdeath" }
1192.8 "--targetable--"
1197.6 "Flood Of Naught (lasers)" Ability { id: ["240E", "240F"], source: "Neo Exdeath" }
1211.6 "Meteor" Ability { id: "2424", source: "Neo Exdeath" }
1212.3 "--adds targetable--"
1224.7 "Flood Of Naught (colors)" Ability { id: ["2411", "2412"], source: "Neo Exdeath" }
1237.4 "Charybdis" Ability { id: "2423", source: "Neo Exdeath" }
1244.9 "Double Attack" Ability { id: "241C", source: "Neo Exdeath" }
1260.4 "Almagest" Ability { id: "2417", source: "Neo Exdeath" }
1266.4 "Vacuum Wave" Ability { id: "241D", source: "Neo Exdeath" }
1272.4 "Aero III" Ability { id: "2419", source: "Neo Exdeath" }
1277.5 "Emptiness x8" Ability { id: "2420", source: "Neo Exdeath" } duration 10
1286.5 "Grand Cross Alpha" Ability { id: "242B", source: "Neo Exdeath" } window 170,10
1289.6 "--untargetable--"
1292.7 "--targetable--"
1297.5 "Flood Of Naught (charge)" Ability { id: "2416", source: "Neo Exdeath" }
1305.5 "Flood Of Naught (colors)" Ability { id: ["2411", "2412"], source: "Neo Exdeath" }
1322.5 "Delta Attack" Ability { id: "241E", source: "Neo Exdeath" }
1323.0 "Blizzard III" # Ability { id: "23F8", source: "Neo Exdeath" }
1323.2 "Thunder III" # Ability { id: "23FA", source: "Neo Exdeath" }
1323.5 "Fire III" # Ability { id: "23F6", source: "Neo Exdeath" }
1324.2 "Thunder III" # Ability { id: "23FA", source: "Neo Exdeath" }
1326.0 "Blizzard III" # Ability { id: "23F8", source: "Neo Exdeath" }
1326.5 "Fire III" # Ability { id: "23F6", source: "Neo Exdeath" }
1330.5 "Flood Of Naught (lasers)" Ability { id: ["240E", "240F"], source: "Neo Exdeath" }
1339.5 "Grand Cross Omega" Ability { id: "242D", source: "Neo Exdeath" } window 340,10
1345.5 "--untargetable--"
1346.5 "The Final Battle" Ability { id: "242A", source: "Neo Exdeath" }
1354.6 "Flood Of Naught (colors/lasers)" Ability { id: ["2411", "2412", "240E", "240F"], source: "Neo Exdeath" }
1359.6 "Flood Of Naught (colors/lasers)" Ability { id: ["2411", "2412", "240E", "240F"], source: "Neo Exdeath" }
1365.6 "Flood Of Naught (lasers)" Ability { id: ["240E", "240F"], source: "Neo Exdeath" }
1371.7 "--targetable--"
1378.1 "Flood Of Naught (charge)" Ability { id: "2416", source: "Neo Exdeath" }
1389.1 "Almagest" Ability { id: "2417", source: "Neo Exdeath" }
1396.3 "Emptiness x8" Ability { id: "2420", source: "Neo Exdeath" } duration 10
1404.4 "Flood Of Naught" Ability { id: ["2411", "2412", "240E", "240F"], source: "Neo Exdeath" }
1414.6 "Aero III" Ability { id: "2419", source: "Neo Exdeath" }
1428.6 "Grand Cross Delta" Ability { id: "242C", source: "Neo Exdeath" } window 90,10
1441.6 "Flood Of Naught (colors/lasers)" Ability { id: ["2411", "2412", "240E", "240F"], source: "Neo Exdeath" }
1450.6 "Almagest" Ability { id: "2417", source: "Neo Exdeath" }
1461.6 "Aero III" Ability { id: "2419", source: "Neo Exdeath" }
1471.3 "Earth Shaker" Ability { id: "241A", source: "Neo Exdeath" }
1476.8 "Vacuum Wave" Ability { id: "241D", source: "Neo Exdeath" }
1490.8 "Emptiness x8" Ability { id: "2420", source: "Neo Exdeath" } duration 10
1498.8 "Light And Darkness" Ability { id: "241F", source: "Neo Exdeath" }
1501.9 "--untargetable--"
1504.8 "Flare" Ability { id: "2401", source: "Neo Exdeath" }
1504.8 "Holy" Ability { id: "2403", source: "Neo Exdeath" }
1505.2 "--targetable--"
1509.8 "Flood Of Naught (lasers)" Ability { id: ["240E", "240F"], source: "Neo Exdeath" }
1523.8 "Meteor" Ability { id: "2424", source: "Neo Exdeath" }
1524.5 "--adds targetable--"
1536.8 "Flood Of Naught (colors)" Ability { id: ["2411", "2412"], source: "Neo Exdeath" }
1549.8 "Charybdis" Ability { id: "2423", source: "Neo Exdeath" }
1557.3 "Double Attack" Ability { id: "241C", source: "Neo Exdeath" }
1572.8 "Almagest" Ability { id: "2417", source: "Neo Exdeath" }
1578.8 "Vacuum Wave" Ability { id: "241D", source: "Neo Exdeath" }
1584.8 "Aero III" Ability { id: "2419", source: "Neo Exdeath" }
1589.9 "Emptiness x8" Ability { id: "2420", source: "Neo Exdeath" } duration 10
1598.9 "Grand Cross Alpha" Ability { id: "242B", source: "Neo Exdeath" } window 170,10
1602.0 "--untargetable--"
1605.3 "--targetable--"
1609.9 "Flood Of Naught (charge)" Ability { id: "2416", source: "Neo Exdeath" }
1617.9 "Flood Of Naught (colors)" Ability { id: ["2411", "2412"], source: "Neo Exdeath" }
1634.9 "Delta Attack" Ability { id: "241E", source: "Neo Exdeath" }
1635.4 "Blizzard III" # Ability { id: "23F8", source: "Neo Exdeath" }
1635.6 "Thunder III" # Ability { id: "23FA", source: "Neo Exdeath" }
1635.9 "Fire III" # Ability { id: "23F6", source: "Neo Exdeath" }
1636.6 "Thunder III" # Ability { id: "23FA", source: "Neo Exdeath" }
1638.4 "Blizzard III" # Ability { id: "23F8", source: "Neo Exdeath" }
1638.9 "Fire III" # Ability { id: "23F6", source: "Neo Exdeath" }
1642.9 "Flood Of Naught (lasers)" Ability { id: ["240E", "240F"], source: "Neo Exdeath" }
1652.1 "Neverwhere" Ability { id: "2426", source: "Neo Exdeath" } window 652.1,10
1660.2 "Charybdis" Ability { id: "2423", source: "Neo Exdeath" }
1663.4 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1664.4 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1671.2 "Frenzied Sphere 1" Ability { id: "2429", source: "Neo Exdeath" }
1673.2 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1674.1 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1681.0 "Frenzied Sphere 2" Ability { id: "2429", source: "Neo Exdeath" }
1683.2 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1684.1 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1691.0 "Frenzied Sphere 3" Ability { id: "2429", source: "Neo Exdeath" }
1693.2 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1694.1 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1701.0 "Frenzied Sphere 4" Ability { id: "2429", source: "Neo Exdeath" }
1703.2 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1704.1 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1711.0 "Frenzied Sphere 5" Ability { id: "2429", source: "Neo Exdeath" }
1713.2 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1714.1 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1721.0 "Frenzied Sphere 6" Ability { id: "2429", source: "Neo Exdeath" }
1723.2 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1724.1 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1731.0 "Frenzied Sphere 7" Ability { id: "2429", source: "Neo Exdeath" }
1733.2 "Flying Frenzy" Ability { id: "2427", source: "Neo Exdeath" }
1734.1 "Frenzied Fist x9" # Ability { id: "2428", source: "Neo Exdeath" }
1741.0 "Frenzied Sphere 8" Ability { id: "2429", source: "Neo Exdeath" }
1753.2 "Almagest (enrage)" Ability { id: "2418", source: "Neo Exdeath" }`);__add("04-sb/raid/o4s.ts",o4s_default);})();
