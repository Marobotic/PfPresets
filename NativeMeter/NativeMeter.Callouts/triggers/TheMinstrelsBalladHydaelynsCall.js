(()=>{var m=__shared["resources/outputs"],outputs_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var storedMechanicsOutputStrings={spread:outputs_default.spread,groups:{en:"Healer Groups",de:"Heiler-Gruppen",fr:"Groupes sur les heals",ja:"ヒラに頭割り",cn:"治疗分组分摊",ko:"힐러 그룹 쉐어",tc:"治療分組分攤"},stack:{en:"Party Stack",de:"Mit der Party sammeln",fr:"Package en équipe",ja:"全員集合",cn:"全体分摊",ko:"파티 전체 쉐어",tc:"全體分攤"}},crystallizeOutputStrings={...storedMechanicsOutputStrings,crystallize:{en:"Crystallize: ${name}",de:"Kristalisieren: ${name}",fr:"Cristallisation : ${name}",ja:"クリスタライズ: ${name}",cn:"水晶化: ${name}",ko:"크리스탈화: ${name}",tc:"水晶化: ${name}"}},comboOutputStrings={...storedMechanicsOutputStrings,combo:{en:"${first} => ${second}",de:"${first} => ${second}",fr:"${first} => ${second}",ja:"${first} => ${second}",cn:"${first} => ${second}",ko:"${first} => ${second}",tc:"${first} => ${second}"}},triggerSet={id:"TheMinstrelsBalladHydaelynsCall",zoneId:zone_id_default.TheMinstrelsBalladHydaelynsCall,timelineFile:"hydaelyn-ex.txt",timelineTriggers:[{id:"HydaelynEx Marker Equinox",regex:/Equinox/,beforeSeconds:3.5,durationSeconds:data=>data.crystallize?6.5:3.5,alertText:(data,_matches,output)=>data.crystallize?output.combo({first:output.intercards(),second:output[data.crystallize]()}):output.intercards(),run:data=>delete data.crystallize,outputStrings:{...comboOutputStrings,intercards:{en:"Intercards",de:"Interkardinal",fr:"Intercardinal",ja:"斜めへ",cn:"四角",ko:"대각선 쪽으로",tc:"四角"}}}],triggers:[{id:"HydaelynEx Heros's Radiance",type:"StartsUsing",netRegex:{id:"65C1",source:"Hydaelyn",capture:!1},response:Responses.aoe()},{id:"HydaelynEx Shining Saber",type:"StartsUsing",netRegex:{id:"68C8",source:"Hydaelyn",capture:!1},durationSeconds:data=>data.crystallize?7:4,alertText:(data,_matches,output)=>data.crystallize?output.combo({first:output.stack(),second:output[data.crystallize]()}):output.stack(),run:data=>delete data.crystallize,outputStrings:comboOutputStrings},{id:"HydaelynEx Magos's Raidance",type:"StartsUsing",netRegex:{id:"65C2",source:"Hydaelyn",capture:!1},response:Responses.aoe()},{id:"HydaelynEx Parhelion Tracker",type:"StartsUsing",netRegex:{id:"65B0",source:"Hydaelyn",capture:!1},run:data=>data.parhelion=!0},{id:"HydaelynEx Crystallize Water",type:"Ability",netRegex:{id:["659A","6ED5"],source:"Hydaelyn",capture:!1},infoText:(_data,_matches,output)=>output.crystallize({name:output.groups()}),run:data=>data.crystallize="groups",outputStrings:crystallizeOutputStrings},{id:"HydaelynEx Crystallize Water Parhelion",type:"Ability",netRegex:{id:["659A","6ED5"],source:"Hydaelyn",capture:!1},condition:data=>data.parhelion,delaySeconds:5,alertText:(_data,_matches,output)=>output.groups(),run:data=>{delete data.crystallize,delete data.parhelion},outputStrings:{groups:crystallizeOutputStrings.groups}},{id:"HydaelynEx Crystallize Ice",type:"Ability",netRegex:{id:["659C","659D"],source:"Hydaelyn",capture:!1},infoText:(_data,_matches,output)=>output.crystallize({name:output.spread()}),run:data=>data.crystallize="spread",outputStrings:crystallizeOutputStrings},{id:"HydaelynEx Crystallize Stone",type:"Ability",netRegex:{id:["659B","659E"],source:"Hydaelyn",capture:!1},infoText:(_data,_matches,output)=>output.crystallize({name:output.stack()}),run:data=>data.crystallize="stack",outputStrings:crystallizeOutputStrings},{id:"HydaelynEx Marker Anthelion",type:"GainsEffect",netRegex:{effectId:"8E1",source:"Hydaelyn",count:"1B5",capture:!1},delaySeconds:2.5,durationSeconds:data=>data.crystallize?6.5:3.5,alertText:(data,_matches,output)=>data.crystallize?output.combo({first:output.in(),second:output[data.crystallize]()}):output.in(),run:data=>delete data.crystallize,outputStrings:{...comboOutputStrings,in:outputs_default.in}},{id:"HydaelynEx Marker Highest Holy",type:"GainsEffect",netRegex:{effectId:"8E1",source:"Hydaelyn",count:"1B4",capture:!1},delaySeconds:2.5,durationSeconds:data=>data.crystallize?6.5:3.5,alertText:(data,_matches,output)=>data.crystallize?output.combo({first:output.out(),second:output[data.crystallize]()}):output.out(),run:data=>delete data.crystallize,outputStrings:{...comboOutputStrings,out:outputs_default.out}},{id:"HydaelynEx Aureole",type:"StartsUsing",netRegex:{id:["6C91","6F11"],source:"Hydaelyn",capture:!1},alertText:(data,_matches,output)=>data.crystallize?output.combo({first:output.sides(),second:output[data.crystallize]()}):output.sides(),run:data=>delete data.crystallize,outputStrings:{...comboOutputStrings,sides:outputs_default.sides}},{id:"HydaelynEx Lateral Aureole",type:"StartsUsing",netRegex:{id:["65C5","6F13"],source:"Hydaelyn",capture:!1},alertText:(data,_matches,output)=>data.crystallize?output.combo({first:output.frontBack(),second:output[data.crystallize]()}):output.frontBack(),run:data=>delete data.crystallize,outputStrings:{...comboOutputStrings,frontBack:outputs_default.goFrontBack}},{id:"HydaelynEx Mousa's Scorn",type:"StartsUsing",netRegex:{id:"65C0",source:"Hydaelyn"},response:Responses.sharedTankBuster()},{id:"HydaelynEx Crystal of Light",type:"Ability",netRegex:{id:"65BE",source:"Crystal of Light",capture:!0},suppressSeconds:60,infoText:(data,matches,output)=>{let isSouthFirst=parseFloat(matches.y)>100;return data.role==="tank"?output.dirEchoes({dir:isSouthFirst?output.north():output.south()}):output.dirCrystals({dir:isSouthFirst?output.south():output.north()})},outputStrings:{dirCrystals:{en:"${dir} Crystals first",de:"Kristall im ${dir} zuerst",fr:"Premiers cristaux au ${dir} ",ja:"${dir}のクリスタルから",cn:"先攻击 ${dir} 水晶",ko:"${dir} 크리스탈 먼저",tc:"先攻擊 ${dir} 水晶"},dirEchoes:{en:"Move Echoes ${dir} first",de:"Bewege Echoes zuerst nach ${dir}",fr:"Déplacez les échos au ${dir} en premier",ja:"${dir}に誘導",cn:"先拉回声到 ${dir} ",ko:"쫄 ${dir}으로 먼저 데려가기",tc:"先拉回聲到 ${dir}"},north:outputs_default.north,south:outputs_default.south}},{id:"HydaelynEx Exodus",type:"Ability",netRegex:{id:"6B55",source:"Hydaelyn",capture:!1},delaySeconds:5,response:Responses.aoe()},{id:"HydaelynEx Halo",type:"StartsUsing",netRegex:{id:"65A5",source:"Hydaelyn",capture:!1},response:Responses.aoe()},{id:"HydaelynEx Radiant Halo",type:"StartsUsing",netRegex:{id:"6B54",source:"Hydaelyn",capture:!1},response:Responses.aoe()},{id:"HydaelynEx Heros's Sundering",type:"StartsUsing",netRegex:{id:"65BF",source:"Hydaelyn"},response:Responses.tankCleave("alert")},{id:"HydaelynEx Infralateral Arc",type:"StartsUsing",netRegex:{id:"6669",source:"Hydaelyn",capture:!1},durationSeconds:4,infoText:(_data,_matches,output)=>output.rolePositions(),outputStrings:{rolePositions:{en:"Role positions",de:"Rollenposition",fr:"Positions par rôle",ja:"ロール特定位置へ",cn:"职能三刀站位",ko:"직업별 산개위치로",tc:"職能三刀站位"}}},{id:"HydaelynEx Heros's Glory",type:"StartsUsing",netRegex:{id:"65A8",source:"Hydaelyn",capture:!1},response:Responses.getBehind()},{id:"HydaelynEx Parhelic Circle",type:"StartsUsing",netRegex:{id:"65AC",source:"Hydaelyn",capture:!1},durationSeconds:9,alertText:(_data,_matches,output)=>output.combo({first:output.avoid(),second:output.spread()}),run:data=>delete data.crystallize,outputStrings:{...comboOutputStrings,avoid:{en:"Avoid Line Ends",de:"Weiche den Enden der Linien aus",fr:"Évitez les fins de lignes",ja:"線の端から離れる",cn:"远离线末端",ko:"선의 끝부분 피하기",tc:"遠離線末端"}}},{id:"HydaelynEx Echoes",type:"StartsUsing",netRegex:{id:"65B5",source:"Hydaelyn",capture:!1},infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stack 5x",de:"5x Sammeln",fr:"5x Packages",ja:"頭割り５回",cn:"5连分摊",ko:"쉐어 5번",tc:"5連分攤"}}},{id:"HydaelynEx Bright Spectrum",type:"StartsUsing",netRegex:{id:"65B9",source:"Hydaelyn"},preRun:(data,matches)=>(data.brightSpectrumStack??(data.brightSpectrumStack=[])).push(matches.target),infoText:(data,matches,output)=>{if(data.me===matches.target)return output.spread()},outputStrings:{spread:outputs_default.spread}},{id:"HydaelynEx Dichroic Spectrum",type:"StartsUsing",netRegex:{id:"65B8",source:"Hydaelyn"},infoText:(data,matches,output)=>{if(!data.brightSpectrumStack?.includes(data.me)&&(data.me===matches.target||data.role==="tank"))return output.sharedTankbuster()},run:data=>delete data.brightSpectrumStack,outputStrings:{sharedTankbuster:outputs_default.sharedTankbuster}}],timelineReplace:[{locale:"de",replaceSync:{"Crystal of Light":"Lichtkristall",Hydaelyn:"Hydaelyn","Mystic Refulgence":"Truglicht",Parhelion:"Parhelion"},replaceText:{"--transition--":"--Übergang--","--top-middle":"--Oben-Mitte","--middle":"--Mitte",Anthelion:"Anthelion",Aureole:"Aureole",Beacon:"Lichtschein","Bright Spectrum":"Gleißendes Spektrum","Crystalline Blizzard III":"Kristall-Eisga","Crystalline Stone III":"Kristall-Steinga","Crystalline Water/Stone III":"Kristall-Aquaga/Steinga","Crystalline Water III":"Kristall-Aquaga",Crystallize:"Kristallisieren","Dichroic Spectrum":"Dichroitisches Spektrum",Echoes:"Echos",Equinox:"Äquinoktium",Exodus:"Exodus","(?<!Radiant )Halo":"Halo","Heros's Glory":"Glorie des Heros","Heros's Radiance":"Glanz des Heros","Heros's Sundering":"Schlag des Heros","Highest Holy":"Höchstes Sanctus",Incandescence:"Inkandeszenz","Infralateral Arc":"Infralateralbogen","Lateral Aureole":"Lateralaureole","Light of the Crystal":"Licht des Kristalls",Lightwave:"Lichtwoge","Magos's Radiance":"Glanz des Magos","Mousa's Scorn":"Zorn der Mousa","Parhelic Circle":"Horizontalkreis","(?<!Sub)Parhelion":"Parhelion","Pure Crystal":"Reiner Kristall","Radiant Halo":"Strahlender Halo","Shining Saber":"Strahlender Säbel",Subparhelion:"Subparhelion"}},{locale:"fr",replaceSync:{"Crystal of Light":"Cristal De Lumière",Hydaelyn:"Hydaelyn","Mystic Refulgence":"illusion de Lumière",Parhelion:"Parhélie"},replaceText:{"\\?":" ?","--top-middle":"--En haut au milieu","--middle":"--Milieu",Anthelion:"Anthélie","Aureole/Lateral Aureole":"Auréole/Auréole latérale",Beacon:"Rayon de Lumière","Bright Spectrum":"Spectre lumineux","Crystalline Blizzard III":"Méga Glace cristallisée","Crystalline Stone III":"Méga Terre cristallisée","Crystalline Water III":"Méga Eau cristallisée","Crystalline Water/Stone III":"Méga Eau/Terre cristallisée",Crystallize:"Cristallisation","Dichroic Spectrum":"Spectre dichroïque",Echoes:"Échos",Equinox:"Équinoxe",Exodus:"Exode","(?<!Radiant )Halo":"Halo","Heros's Glory":"Gloire du héros","Heros's Radiance":"Radiance du héros","Heros's Sundering":"Fragmentation du héros","Highest Holy":"Miracle suprême",Incandescence:"Incandescence","Infralateral Arc":"Arc infralatéral","Light of the Crystal":"Lumière du cristal",Lightwave:"Vague de Lumière","Magos's Radiance":"Radiance du mage","Mousa's Scorn":"Mépris de la muse","Parhelic Circle":"Cercle parhélique","(?<!Sub)Parhelion":"Parhélie","Pure Crystal":"Cristal pur","Radiant Halo":"Halo radiant","Shining Saber":"Sabre de brillance",Subparhelion:"Subparhélie"}},{locale:"ja",replaceSync:{"Crystal of Light":"光のクリスタル",Hydaelyn:"ハイデリン","Mystic Refulgence":"幻想光",Parhelion:"パルヘリオン"},replaceText:{"--middle":"--中央","--top-middle":"--中央前方",Anthelion:"アントゥヘリオン","Aureole/Lateral Aureole":"(サイド?) オーレオール",Beacon:"光芒","Bright Spectrum":"ブライトスペクトル","Crystalline Blizzard III":"クリスタル・ブリザガ","Crystalline Stone III":"クリスタル・ストンガ","Crystalline Water III":"クリスタル・ウォタガ","Crystalline Water/Stone III":"クリスタル・ウォタガ/ストンガ",Crystallize:"クリスタライズ","Dichroic Spectrum":"ダイクロイックスペクトル",Echoes:"エコーズ",Equinox:"エクイノックス",Exodus:"エクソダス","(?<!Radiant )Halo":"ヘイロー","Heros's Glory":"ヘロイスグローリー","Heros's Radiance":"ヘロイスラジエンス","Heros's Sundering":"ヘロイスサンダリング","Highest Holy":"ハイエストホーリー",Incandescence:"幻閃光","Infralateral Arc":"ラテラルアーク","Light of the Crystal":"ライト・オブ・クリスタル",Lightwave:"ライトウェーブ","Magos's Radiance":"マゴスラジエンス","Mousa's Scorn":"ムーサスコーン","Parhelic Circle":"パーヘリックサークル","(?<!Sub)Parhelion":"パルヘリオン","Pure Crystal":"ピュアクリスタル","Radiant Halo":"レディアントヘイロー","Shining Saber":"シャイニングセイバー",Subparhelion:"サブパルヘリオン"}},{locale:"cn",replaceSync:{"Crystal of Light":"光之水晶",Hydaelyn:"海德林","Mystic Refulgence":"幻想光",Parhelion:"幻日"},replaceText:{"--top-middle":"--前方中间","--middle":"--中间",Anthelion:"反假日",Aureole:"晕光",Beacon:"光芒","Bright Spectrum":"明亮光谱","Crystalline Blizzard III":"水晶冰封","Crystalline Stone III":"水晶垒石","Crystalline Water III":"水晶狂水","Crystalline Water/Stone III":"水晶狂水/垒石",Crystallize:"结晶","Dichroic Spectrum":"二色光谱",Echoes:"回声",Equinox:"昼夜二分",Exodus:"众生离绝","(?<!Radiant )Halo":"光环","Heros's Glory":"守护者的荣耀","Heros's Radiance":"守护者的光辉","Heros's Sundering":"守护者的斩断","Highest Holy":"至高神圣",Incandescence:"幻闪光","Infralateral Arc":"外侧晕弧","Lateral Aureole":"侧晕光","Light of the Crystal":"水晶之光",Lightwave:"光波","Magos's Radiance":"魔法师的光辉","Mousa's Scorn":"演艺家的蔑视","Parhelic Circle":"幻日环","(?<!Sub)Parhelion":"幻日","Pure Crystal":"纯净水晶","Radiant Halo":"明辉光环","Shining Saber":"光芒刃",Subparhelion:"映幻日"}},{locale:"tc",replaceSync:{"Crystal of Light":"光之水晶",Hydaelyn:"海德林","Mystic Refulgence":"幻想光",Parhelion:"幻日"},replaceText:{"--top-middle":"--前方中間","--middle":"--中間",Anthelion:"反假日",Aureole:"暈光",Beacon:"光芒","Bright Spectrum":"明亮光譜","Crystalline Blizzard III":"水晶大暴雪","Crystalline Stone III":"水晶大巨岩","Crystalline Water III":"水晶大水花","Crystalline Water/Stone III":"水晶大水花/巨岩",Crystallize:"結晶","Dichroic Spectrum":"二色光譜",Echoes:"回聲",Equinox:"晝夜二分",Exodus:"眾生離絕","(?<!Radiant )Halo":"光環","Heros's Glory":"守護者的榮耀","Heros's Radiance":"守護者的光輝","Heros's Sundering":"守護者的斬斷","Highest Holy":"至高神聖",Incandescence:"幻閃光","Infralateral Arc":"外側暈弧","Lateral Aureole":"側暈光","Light of the Crystal":"水晶之光",Lightwave:"光波","Magos's Radiance":"魔道士的光輝","Mousa's Scorn":"演藝家的蔑視","Parhelic Circle":"幻日環","(?<!Sub)Parhelion":"幻日","Pure Crystal":"純淨水晶","Radiant Halo":"明輝光環","Shining Saber":"光芒刃",Subparhelion:"映幻日"}},{locale:"ko",replaceSync:{"Crystal of Light":"빛의 크리스탈",Hydaelyn:"하이델린","Mystic Refulgence":"환상빛",Parhelion:"무리해"},replaceText:{"--top-middle":"--위쪽 중앙","--middle":"--중앙",Anthelion:"맞무리해",Aureole:"후광",Beacon:"광망","Bright Spectrum":"환한 분광","Crystalline Blizzard III":"크리스탈 블리자가","Crystalline Stone III":"크리스탈 스톤가","Crystalline Water III":"크리스탈 워터가","Crystalline Water/Stone III":"크리스탈 워터가/스톤가",Crystallize:"크리스탈화","Dichroic Spectrum":"이분광",Echoes:"되울림",Equinox:"이분점",Exodus:"엑소더스","Heros's Glory":"헤로이스의 영광","Heros's Radiance":"헤로이스의 광휘","Heros's Sundering":"헤로이스의 절단","Highest Holy":"지고의 홀리",Incandescence:"환섬광","Infralateral Arc":"접선호","Lateral Aureole":"측면 후광","Light of the Crystal":"크리스탈의 빛",Lightwave:"빛의 파도","Magos's Radiance":"마고스의 광휘","Mousa's Scorn":"무사의 경멸","Parhelic Circle":"무리해고리","Pure Crystal":"순수 크리스탈","Radiant Halo":"눈부신 빛무리","Shining Saber":"찬란한 검",Subparhelion:"무리햇빛","(?<!Radiant )Halo":"빛무리","(?<!Sub)Parhelion":"무리해"}}]},hydaelyn_ex_default=triggerSet;__add("06-ew/trial/hydaelyn-ex.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
11.0 "--sync--" StartsUsing { id: "65C1", source: "Hydaelyn" } window 15,15
16.0 "Heros's Radiance" Ability { id: "65C1", source: "Hydaelyn" }
26.1 "Shining Saber" Ability { id: "68C8", source: "Hydaelyn" }
35.6 "Crystallize" Ability { id: "659A", source: "Hydaelyn" }
44.8 "--sync--" Ability { id: "6598", source: "Hydaelyn" } jump 144.8
44.8 "--sync--" Ability { id: "6594", source: "Hydaelyn" } jump 242.9
44.8 "Highest Holy/Anthelion?" #Ability { id: ["6598", "6594"], source: "Hydaelyn" }
47.9 "--sync--" #Ability { id: "65A[01]", source: "Hydaelyn" }
48.8 "Crystalline Water III" #Ability { id: "65A2", source: "Hydaelyn" }
56.4 "Magos's Radiance/Mousa's Scorn?" #Ability { id: ["65C2", "65C0"], source: "Hydaelyn" }
66.6 "Aureole/Lateral Aureole?" #Ability { id: ["6C91", "6F13"], source: "Hydaelyn" }
144.8 "Highest Holy" Ability { id: "6598", source: "Hydaelyn" }
147.9 "--sync--" Ability { id: "65A0", source: "Hydaelyn" }
148.8 "Crystalline Water III" Ability { id: "65A2", source: "Hydaelyn" }
156.4 "Magos's Radiance" Ability { id: "65C2", source: "Hydaelyn" }
166.6 "Aureole/Lateral Aureole" Ability { id: ["6C91", "6F13"], source: "Hydaelyn" }
175.7 "Crystallize" Ability { id: "659C", source: "Hydaelyn" }
184.9 "Anthelion" Ability { id: "6594", source: "Hydaelyn" }
188.0 "--sync--" Ability { id: "65A1", source: "Hydaelyn" }
188.9 "Crystalline Blizzard III" Ability { id: "65A4", source: "Hydaelyn" }
197.1 "Mousa's Scorn" Ability { id: "65C0", source: "Hydaelyn" }
207.3 "Aureole/Lateral Aureole" Ability { id: ["6F11", "65C5"], source: "Hydaelyn" } jump 307.1
216.6 "Crystallize" #Ability { id: ["659E", "6ED5", "659A", "659B"], source: "Hydaelyn" }
225.8 "Equinox" #Ability { id: "65C3", source: "Hydaelyn" }
228.9 "--sync--" #Ability { id: "659F", source: "Hydaelyn" }
229.8 "Crystalline Water/Stone III" #Ability { id: "65A[23]", source: "Hydaelyn" }
231.9 "--untargetable--"
242.9 "Anthelion" Ability { id: "6594", source: "Hydaelyn" }
246.0 "--sync--" Ability { id: "65A1", source: "Hydaelyn" }
246.9 "Crystalline Water III" Ability { id: "65A2", source: "Hydaelyn" }
255.1 "Mousa's Scorn" Ability { id: "65C0", source: "Hydaelyn" }
265.3 "Aureole/Lateral Aureole" Ability { id: ["6F11", "65C5"], source: "Hydaelyn" }
276.1 "Crystallize" Ability { id: "659D", source: "Hydaelyn" }
285.3 "Highest Holy" Ability { id: "6598", source: "Hydaelyn" }
288.4 "--sync--" Ability { id: "65A0", source: "Hydaelyn" }
289.2 "Crystalline Blizzard III" Ability { id: "65A4", source: "Hydaelyn" }
296.9 "Magos's Radiance" Ability { id: "65C2", source: "Hydaelyn" }
307.1 "Aureole/Lateral Aureole" Ability { id: ["6C91", "6F13"], source: "Hydaelyn" }
316.4 "Crystallize" Ability { id: ["659E", "6ED5", "659A", "659B"], source: "Hydaelyn" }
325.6 "Equinox" Ability { id: "65C3", source: "Hydaelyn" }
328.7 "--sync--" Ability { id: "659F", source: "Hydaelyn" }
329.6 "Crystalline Water/Stone III" Ability { id: "65A[23]", source: "Hydaelyn" }
331.7 "--untargetable--"
336.2 "--sync--" Ability { id: "65BC", source: "Hydaelyn" } window 350,10
344.3 "Pure Crystal" Ability { id: "65BD", source: "Hydaelyn" }
344.3 "--targetable--"
1433.6 "Exodus" Ability { id: "65BB", source: "Hydaelyn" } window 2000,10
1448.4 "Exodus" Ability { id: "662B", source: "Hydaelyn" }
1453.7 "--targetable--"
1468.8 "Halo" Ability { id: "65A5", source: "Hydaelyn" }
1476.9 "Lightwave" Ability { id: "6693", source: "Hydaelyn" }
1488.7 "Light of the Crystal" #Ability { id: "65A6", source: "Hydaelyn" }
1490.7 "--top-middle--" Ability { id: "65A9", source: "Hydaelyn" }
1490.8 "Light of the Crystal" #Ability { id: "65A6", source: "Hydaelyn" }
1496.6 "Infralateral Arc x3" Ability { id: "6669", source: "Hydaelyn" } duration 3.2
1497.8 "Light of the Crystal" Ability { id: "65A6", source: "Hydaelyn" }
1505.8 "Lightwave" Ability { id: "6693", source: "Hydaelyn" }
1509.0 "--top-middle--" Ability { id: "65A9", source: "Hydaelyn" }
1515.4 "Heros's Glory" Ability { id: "65A8", source: "Hydaelyn" }
1520.5 "Light of the Crystal" Ability { id: "65A6", source: "Hydaelyn" }
1523.9 "Light of the Crystal" Ability { id: "65A6", source: "Hydaelyn" }
1527.1 "Light of the Crystal" #Ability { id: "65A6", source: "Hydaelyn" }
1528.7 "--top-middle--" Ability { id: "65A9", source: "Hydaelyn" }
1529.9 "Light of the Crystal" Ability { id: "65A6", source: "Hydaelyn" }
1535.1 "Heros's Glory" Ability { id: "65A8", source: "Hydaelyn" }
1536.3 "Light of the Crystal" Ability { id: "65A6", source: "Hydaelyn" }
1544.6 "Halo" Ability { id: "65A5", source: "Hydaelyn" }
1555.7 "Heros's Sundering" Ability { id: "65BF", source: "Hydaelyn" }
1565.8 "Shining Saber" Ability { id: "68C8", source: "Hydaelyn" }
1575.3 "--sync--" Ability { id: "6594", source: "Hydaelyn" } jump 1675.3
1575.3 "--sync--" Ability { id: "6598", source: "Hydaelyn" } jump 1966.1
1575.3 "Anthelion/Highest Holy?" #Ability { id: ["6594", "6598"], source: "Hydaelyn" }
1585.5 "Mousa's Scorn/Magos's Radiance?" #Ability { id: ["65C0", "65C2"], source: "Hydaelyn" }
1590.7 "--middle?--" #Ability { id: "6E7A", source: "Hydaelyn" }
1594.6 "Crystallize?" #Ability { id: "659C", source: "Hydaelyn" }
1597.2 "Parhelion?" Ability { id: ["65B0", "65AC"], source: "Hydaelyn" }
1597.8 "--top-middle?--" #Ability { id: "65A9", source: "Hydaelyn" }
1605.4 "Parhelic Circle?" #Ability { id: "65AC", source: "Hydaelyn" }
1675.3 "Anthelion" Ability { id: "6594", source: "Hydaelyn" }
1685.5 "Mousa's Scorn" Ability { id: "65C0", source: "Hydaelyn" }
1690.7 "--middle--" Ability { id: "6E7A", source: "Hydaelyn" }
1697.2 "Parhelion" Ability { id: "65B0", source: "Hydaelyn" }
1697.5 "Beacon 1" #Ability { id: "65B2", source: "Parhelion" }
1699.1 "Beacon 2" #Ability { id: "65B2", source: "Parhelion" }
1700.7 "Beacon 3" #Ability { id: "65B2", source: "Parhelion" }
1706.0 "Crystallize" Ability { id: "6ED5", source: "Hydaelyn" }
1714.1 "Subparhelion" Ability { id: "6C56", source: "Hydaelyn" }
1716.1 "Crystalline Water III" Ability { id: "65A2", source: "Hydaelyn" }
1716.3 "Beacon 1" #Ability { id: "65B3", source: "Parhelion" }
1717.2 "--sync--" Ability { id: "65A1", source: "Hydaelyn" }
1717.9 "Beacon 2" #Ability { id: "65B3", source: "Parhelion" }
1719.5 "Beacon 3" #Ability { id: "65B3", source: "Parhelion" }
1724.4 "Aureole/Lateral Aureole" Ability { id: ["6F11", "65C5"], source: "Hydaelyn" }
1733.5 "Highest Holy" Ability { id: "6598", source: "Hydaelyn" }
1743.6 "Magos's Radiance" Ability { id: "65C2", source: "Hydaelyn" }
1752.7 "Crystallize" Ability { id: "659C", source: "Hydaelyn" }
1755.9 "--top-middle--" Ability { id: "65A9", source: "Hydaelyn" }
1763.5 "Parhelic Circle" Ability { id: "65AC", source: "Hydaelyn" }
1764.3 "--sync--" Ability { id: "65AE", source: "Mystic Refulgence" }
1765.4 "Incandescence" Ability { id: "65AF", source: "Mystic Refulgence" }
1766.7 "--sync--" Ability { id: "65A0", source: "Hydaelyn" }
1768.9 "Crystalline Blizzard III" Ability { id: "65A4", source: "Hydaelyn" }
1774.7 "Aureole/Lateral Aureole" Ability { id: ["6C91", "6F13"], source: "Hydaelyn" }
1783.8 "Equinox" Ability { id: "65C3", source: "Hydaelyn" }
1791.0 "--middle--" Ability { id: "65A9", source: "Hydaelyn" }
1797.6 "Radiant Halo" Ability { id: "65B4", source: "Hydaelyn" }
1806.7 "Lightwave" Ability { id: "669[345]", source: "Hydaelyn" } jump 2206.7
1826.3 "Echoes x5" #Ability { id: "65B5", source: "Hydaelyn" } duration 4.5
1834.0 "Bright Spectrum" #Ability { id: "65B9", source: "Hydaelyn" }
1834.0 "Dichroic Spectrum" #Ability { id: "65B8", source: "Hydaelyn" }
1846.3 "Crystallize" #Ability { id: "659A", source: "Hydaelyn" }
1966.1 "Highest Holy" Ability { id: "6598", source: "Hydaelyn" }
1976.3 "Magos's Radiance" Ability { id: "65C2", source: "Hydaelyn" }
1985.4 "Crystallize" Ability { id: "659C", source: "Hydaelyn" }
1988.6 "--top-middle--" Ability { id: "65A9", source: "Hydaelyn" }
1996.3 "Parhelic Circle" Ability { id: "65AC", source: "Hydaelyn" }
1997.1 "--sync--" Ability { id: "65AE", source: "Mystic Refulgence" }
1998.2 "Incandescence" Ability { id: "65AF", source: "Mystic Refulgence" }
1999.5 "--sync--" Ability { id: "65A0", source: "Hydaelyn" }
2001.7 "Crystalline Blizzard III" Ability { id: "65A4", source: "Hydaelyn" }
2007.6 "Aureole/Lateral Aureole" Ability { id: ["6C91", "6F13"], source: "Hydaelyn" }
2016.7 "Anthelion" Ability { id: "6594", source: "Hydaelyn" }
2026.9 "Mousa's Scorn" Ability { id: "65C0", source: "Hydaelyn" }
2032.1 "--middle--" Ability { id: "6E7A", source: "Hydaelyn" }
2038.7 "Parhelion" Ability { id: "65B0", source: "Hydaelyn" }
2039.0 "Beacon 1" #Ability { id: "65B2", source: "Parhelion" }
2040.6 "Beacon 2" #Ability { id: "65B2", source: "Parhelion" }
2042.2 "Beacon 3" #Ability { id: "65B2", source: "Parhelion" }
2047.5 "Crystallize" Ability { id: "6ED5", source: "Hydaelyn" }
2055.6 "Subparhelion" Ability { id: "6C56", source: "Hydaelyn" }
2057.6 "Crystalline Water III" Ability { id: "65A2", source: "Hydaelyn" }
2057.8 "Beacon 1" #Ability { id: "65B3", source: "Parhelion" }
2058.7 "--sync--" Ability { id: "65A1", source: "Hydaelyn" }
2059.4 "Beacon 2" #Ability { id: "65B3", source: "Parhelion" }
2061.0 "Beacon 3" #Ability { id: "65B3", source: "Parhelion" }
2065.8 "Aureole/Lateral Aureole" Ability { id: ["6F11", "65C5"], source: "Hydaelyn" }
2074.9 "Equinox" Ability { id: "65C3", source: "Hydaelyn" }
2082.1 "--top-middle--" Ability { id: "65A9", source: "Hydaelyn" }
2088.6 "Radiant Halo" Ability { id: "65B4", source: "Hydaelyn" }
2097.7 "Lightwave" Ability { id: "669[345]", source: "Hydaelyn" } jump 2206.7
2117.2 "Echoes x5" #Ability { id: "65B5", source: "Hydaelyn" }
2125.0 "Bright Spectrum" #Ability { id: "65B9", source: "Hydaelyn" }
2125.0 "Dichroic Spectrum" #Ability { id: "65B8", source: "Hydaelyn" }
2137.3 "Crystallize" #Ability { id: "659A", source: "Hydaelyn" }
2206.7 "Lightwave" Ability { id: "669[345]", source: "Hydaelyn" }
2226.3 "Echoes x5" Ability { id: "65B5", source: "Hydaelyn" } duration 4.5
2234.0 "Bright Spectrum" Ability { id: "65B9", source: "Hydaelyn" }
2234.0 "Dichroic Spectrum" Ability { id: "65B8", source: "Hydaelyn" }
2246.3 "Crystallize" Ability { id: "659A", source: "Hydaelyn" }
2253.9 "Shining Saber" Ability { id: "68C8", source: "Hydaelyn" }
2258.2 "Crystalline Water III" Ability { id: "65A2", source: "Hydaelyn" }
2263.2 "Highest Holy/Anthelion" Ability { id: ["6594", "6598"], source: "Hydaelyn" }
2266.3 "--sync--" Ability { id: "65A[01]", source: "Hydaelyn" }
2274.4 "Lightwave" Ability { id: "669[345]", source: "Hydaelyn" }
2293.9 "Echoes x5" Ability { id: "65B[67]", source: "Hydaelyn" }
2301.8 "Bright Spectrum" Ability { id: "65B9", source: "Hydaelyn" }
2301.8 "Dichroic Spectrum" Ability { id: "65B8", source: "Hydaelyn" }
2314.0 "Crystallize" Ability { id: "659[CD]", source: "Hydaelyn" }
2321.7 "Aureole/Lateral Aureole" Ability { id: ["6C91", "6F13", "6F11", "65C5"], source: "Hydaelyn" }
2325.9 "Crystalline Blizzard III" Ability { id: "65A4", source: "Hydaelyn" }
2330.9 "Highest Holy/Anthelion" Ability { id: ["6594", "6598"], source: "Hydaelyn" }
2334.0 "--sync--" Ability { id: "65A[01]", source: "Hydaelyn" }
2342.1 "Crystallize" Ability { id: "659E", source: "Hydaelyn" }
2350.3 "Aureole/Lateral Aureole" Ability { id: ["6C91", "6F13", "6F11", "65C5"], source: "Hydaelyn" }
2354.5 "Crystalline Stone III" Ability { id: "65A3", source: "Hydaelyn" }
2359.5 "Equinox" Ability { id: "65C3", source: "Hydaelyn" }
2362.6 "--sync--" Ability { id: "659F", source: "Hydaelyn" }
2369.7 "--sync--" StartsUsing { id: "5FFB", source: "Hydaelyn" } window 100,10
2379.7 "Heros's Radiance Enrage" Ability { id: "5FFB", source: "Hydaelyn" }`);__add("06-ew/trial/hydaelyn-ex.ts",hydaelyn_ex_default);})();
