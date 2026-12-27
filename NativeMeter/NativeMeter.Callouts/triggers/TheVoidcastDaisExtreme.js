(()=>{var m=__shared["resources/outputs"],outputs_default=m.default,{}=m;var m2=__shared["resources/responses"],responses_default=m2.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m2;var m3=__shared["resources/zone_id"],zone_id_default=m3.default,{}=m3;var headmarkers={voidMeteor:"0158",spread:"0178",knockback:"01DA",flare:"01D9",cauterize:"0001",partnerStackAbyssalQuasar:"015B",healerStackImmolatingShade:"00A1",healerStackVoidBlizzardIII:"013E",partnerStackVoidAeroIII:"01C3"},arcticAssaultQuadrants={"00":"nw","01":"ne","02":"ne","03":"se","04":"sw","05":"se","06":"nw","07":"sw"},galeSphereOutputStrings={middle:outputs_default.middle,n:outputs_default.north,e:outputs_default.east,s:outputs_default.south,w:outputs_default.west,unknown:outputs_default.unknown,dirAndMechanic:{en:"${dir} + ${mechanic}",de:"${dir} + ${mechanic}",fr:"${dir} + ${mechanic}",ja:"${dir} + ${mechanic}",cn:"${dir} + ${mechanic}",ko:"${dir} + ${mechanic}",tc:"${dir} + ${mechanic}"},healerGroups:outputs_default.healerGroups,partnerStack:{en:"Partner Stack",de:"Mit Partner sammeln",fr:"Package partenaire",ja:"ペア",cn:"2 人分摊",ko:"2인 쉐어",tc:"2 人分攤"}},triggerSet={id:"TheVoidcastDaisExtreme",zoneId:zone_id_default.TheVoidcastDaisExtreme,timelineFile:"golbez-ex.txt",initData:()=>({terrastormCount:0,terrastormCombatantDirs:[],galeSphereShadows:[],galeSphereCasts:[],galeSafeSpots:[],arcticAssaultMapEffects:[],arcticAssaultCount:0,dragonsDescentMarker:[]}),timelineTriggers:[{id:"GolbezEx Flames of Eventide 1",regex:/Flames of Eventide 1/,beforeSeconds:5,suppressSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"GolbezEx Flames of Eventide Swap",type:"GainsEffect",netRegex:{effectId:"DF5",count:"01"},condition:(data,matches)=>data.me===matches.target?!1:data.role==="tank"||data.job==="BLU",suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.tankSwap}},{id:"GolbezEx Terrastorm 1",type:"MapEffect",netRegex:{location:"0[89]",flags:"00010004",capture:!0},alertText:(data,matches,output)=>{if(data.terrastormCount++,data.terrastormDir=matches.location==="08"?"nw":"ne",data.terrastormCount!==2)return data.terrastormDir==="nw"?output.dirNESW():output.dirNWSE()},outputStrings:{dirNWSE:{en:"NW / SE",de:"NW / SO",fr:"NO / SE",ja:"北西 / 南東",cn:"左上 / 右下",ko:"북서 / 남동",tc:"西北 / 東南"},dirNESW:{en:"NE / SW",de:"NO / SW",fr:"NE / SO",ja:"北東 / 南西",cn:"右上 / 左下",ko:"북동 / 남서",tc:"東北 / 西南"}}},{id:"GolbezEx Lingering Spark Bait",type:"StartsUsing",netRegex:{id:"8468",source:"Golbez",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bait Circles",de:"Kreise ködern",fr:"Déposez les cercles",ja:"AOE誘導",cn:"集合放圈",ko:"장판 유도",tc:"集合放圈"}}},{id:"GolbezEx Lingering Spark Move",type:"StartsUsing",netRegex:{id:"846A",source:"Golbez",capture:!1},suppressSeconds:3,response:Responses.moveAway()},{id:"GolbezEx Phases of the Blade",type:"StartsUsing",netRegex:{id:"86DB",source:"Golbez",capture:!1},durationSeconds:4,response:Responses.getBackThenFront("alert")},{id:"GolbezEx Phases of the Blade Followup",type:"Ability",netRegex:{id:"86DB",source:"Golbez",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.front(),outputStrings:{front:outputs_default.front}},{id:"GolbezEx Phases of the Shadow",type:"StartsUsing",netRegex:{id:"86E7",source:"Golbez",capture:!1},durationSeconds:4,alertText:(data,_matches,output)=>data.recordedShadowMechanic==="spread"?output.backThenFrontThenSpread():data.recordedShadowMechanic==="stack"?output.backThenFrontThenHealerGroups():output.backThenFront(),outputStrings:{backThenFront:outputs_default.backThenFront,backThenFrontThenHealerGroups:{en:"Back => Front => Out => Stacks",de:"Hinten => Vorne => Raus => Sammeln",fr:"Derrière => Devant => Extérieur => Package",ja:"後ろ => 前 => 外側 => ペア",cn:"后 => 前 => 钢铁 => 分组分摊",ko:"뒤 => 앞 => 밖 => 쉐어",tc:"後 => 前 => 鋼鐵 => 分組分攤"},backThenFrontThenSpread:{en:"Back => Front => Under => Spread",de:"Hinten => Vorne => Unter ihn => Verteilen",fr:"Derrière => Devant => Dessous => Écartez-vous",ja:"後ろ => 前 => 内側 => 散会",cn:"后 => 前 => 月环 => 分散",ko:"뒤 => 앞 => 안 => 산개",tc:"後 => 前 => 月環 => 分散"}}},{id:"GolbezEx Phases of the Shadow Followup",type:"Ability",netRegex:{id:"86E7",source:"Golbez",capture:!1},suppressSeconds:5,infoText:(data,_matches,output)=>data.recordedShadowMechanic==="spread"?output.frontThenSpread():data.recordedShadowMechanic==="stack"?output.frontThenHealerGroups():output.front(),run:data=>delete data.recordedShadowMechanic,outputStrings:{front:outputs_default.front,frontThenHealerGroups:{en:"Front => Out => Stacks",de:"Vorne => Raus => Sammeln",fr:"Devant => Extérieur => Package",ja:"前 => 外側 => ペア",cn:"前 => 钢铁 => 分组分摊",ko:"앞 => 밖 => 쉐어",tc:"前 => 鋼鐵 => 分組分攤"},frontThenSpread:{en:"Front => Under",de:"Vorne => Unter ihn",fr:"Devant => Dessous",ja:"前 => 内側",cn:"前 => 月环",ko:"앞 => 안",tc:"前 => 月環"}}},{id:"GolbezEx Rising Ring Followup",type:"Ability",netRegex:{id:"86ED",source:"Golbez",capture:!1},suppressSeconds:5,infoText:(_data,_matches,output)=>output.outAndSpread(),outputStrings:{outAndSpread:{en:"Spread Out",de:"Außen verteilen",fr:"Écartez-vous",ja:"散会",cn:"分散",ko:"산개",tc:"分散"}}},{id:"GolbezEx Binding Cold",type:"StartsUsing",netRegex:{id:"84B3",source:"Golbez",capture:!1},response:Responses.bleedAoe()},{id:"GolbezEx Void Meteor",type:"StartsUsing",netRegex:{id:"84AD",source:"Golbez",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:outputs_default.tankBusters}},{id:"GolbezEx Black Fang",type:"StartsUsing",netRegex:{id:"8471",source:"Golbez",capture:!1},response:Responses.bigAoe()},{id:"GolbezEx Abyssal Quasar",type:"StartsUsing",netRegex:{id:"84AB",source:"Golbez",capture:!1},suppressSeconds:3,alertText:(_data,_matches,output)=>output.partnerStack(),outputStrings:{partnerStack:{en:"Partner Stack",de:"Mit Partner sammeln",fr:"Package partenaire",ja:"ペア",cn:"2 人分摊",ko:"2인 쉐어",tc:"2 人分攤"}}},{id:"GolbezEx Eventide Triad",type:"StartsUsing",netRegex:{id:"8480",source:"Golbez",capture:!1},alertText:(_data,_matches,output)=>output.rolePositions(),outputStrings:{rolePositions:{en:"Role positions",de:"Rollenposition",fr:"Positions par rôle",ja:"ロール散会",cn:"职能三刀站位",ko:"직업군별 위치로",tc:"職能三刀站位"}}},{id:"GolbezEx Eventide Fall",type:"StartsUsing",netRegex:{id:"8485",source:"Golbez",capture:!1},suppressSeconds:3,response:Responses.healerGroups("alert")},{id:"GolbezEx Azdaja's Shadow Out Tell",type:"StartsUsing",netRegex:{id:"8478",source:"Golbez",capture:!1},infoText:(_data,_matches,output)=>output.text(),run:data=>data.recordedShadowMechanic="stack",outputStrings:{text:{en:"(out + healer groups, for later)",de:"(raus + Heiler Gruppen, für später)",fr:"(extérieur + groupes sur les heals, pour après)",ja:"(外 + 後でヒーラと4:4頭割り)",cn:"(稍后 钢铁 + 治疗分组分摊)",ko:"(밖으로 + 힐러 그룹 쉐어, 나중에)",tc:"(稍後 鋼鐵 + 治療分組分攤)"}}},{id:"GolbezEx Azdaja's Shadow In Tell",type:"StartsUsing",netRegex:{id:"8479",source:"Golbez",capture:!1},infoText:(_data,_matches,output)=>output.text(),run:data=>data.recordedShadowMechanic="spread",outputStrings:{text:{en:"(in + spread, for later)",de:"(rein + verteilen, für später)",fr:"(intérieur + dispersion, pour après)",ja:"(中 + 後で散会)",cn:"(稍后 月环 + 分散)",ko:"(안 + 산개, 나중에)",tc:"(稍後 月環 + 分散)"}}},{id:"GolbezEx Void Tornado / Void Aero III",type:"StartsUsing",netRegex:{id:"845[CD]",source:"Golbez"},suppressSeconds:30,run:(data,matches)=>{matches.id==="845D"?(data.firstGaleMechanic="healer",data.secondGaleMechanic="partner"):(data.firstGaleMechanic="partner",data.secondGaleMechanic="healer")}},{id:"GolbezEx Gale Sphere Collector",type:"StartsUsing",netRegex:{id:"845[89AB]",source:"Gale Sphere",capture:!0},run:(data,matches)=>{data.galeSafeSpots=[],data.galeSphereCasts.push({x:parseFloat(matches.x),y:parseFloat(matches.y),castTime:parseFloat(matches.castTime)})}},{id:"GolbezEx Gale Sphere Directions",type:"Ability",netRegex:{id:"84(?:4F|50|51|52)",source:"Golbez's Shadow",capture:!0},infoText:(data,matches,output)=>{switch(matches.id){case"844F":data.galeSphereShadows.push("n");break;case"8450":data.galeSphereShadows.push("e");break;case"8451":data.galeSphereShadows.push("w");break;case"8452":data.galeSphereShadows.push("s");break}if(data.galeSphereShadows.length<4)return;let[dir1,dir2,dir3,dir4]=data.galeSphereShadows;return data.galeSphereShadows=[],output.clones({dir1,dir2,dir3,dir4})},outputStrings:{n:outputs_default.dirN,e:outputs_default.dirE,s:outputs_default.dirS,w:outputs_default.dirW,unknown:outputs_default.unknown,clones:{en:"Clones: ${dir1}->${dir2}->${dir3}->${dir4}",de:"Klone: ${dir1}->${dir2}->${dir3}->${dir4}",fr:"Clones : ${dir1}->${dir2}->${dir3}->${dir4}",ja:"分身: ${dir1}->${dir2}->${dir3}->${dir4}",cn:"分身：${dir1}->${dir2}->${dir3}->${dir4}",ko:"분신：${dir1}->${dir2}->${dir3}->${dir4}",tc:"分身：${dir1}->${dir2}->${dir3}->${dir4}"}}},{id:"GolbezEx Gale Safe Spots",type:"StartsUsing",netRegex:{id:"845[89AB]",source:"Gale Sphere",capture:!1},condition:data=>data.galeSphereCasts.length===16,durationSeconds:15,infoText:(data,_matches,output)=>{let order=[],safeSpots={n:"unknown",e:"unknown",s:"unknown",w:"unknown"};data.galeSphereCasts.sort((left,right)=>left.castTime-right.castTime),data.galeSphereCasts.forEach(sphere=>{let dir;sphere.x>113?dir="e":sphere.y>113?dir="s":sphere.x<87?dir="w":dir="n",order.includes(dir)||order.push(dir)});let sphereDirections={n:data.galeSphereCasts.filter(sphere=>sphere.y<87),e:data.galeSphereCasts.filter(sphere=>sphere.x>113),s:data.galeSphereCasts.filter(sphere=>sphere.y>113),w:data.galeSphereCasts.filter(sphere=>sphere.x<87)},possibleDirs=["n","e","s","w"];for(let dir of possibleDirs){let spheres=sphereDirections[dir],key=["n","s"].includes(dir)?"x":"y",possibleSpots={112:["s","e"],102:["middle"],87:["n","w"]};for(let sphere of spheres)delete possibleSpots[Math.floor(sphere[key])];let remainingSpots=Object.values(possibleSpots),spot=remainingSpots[0];if(remainingSpots.length>1||!spot)continue;let finalSpot="unknown";spot[0]==="middle"?finalSpot="middle":finalSpot=key==="y"?spot[0]:spot[1],safeSpots[dir]=finalSpot??"unknown"}data.galeSafeSpots=[];for(let dir of order)data.galeSafeSpots.push(safeSpots[dir]);data.galeSphereCasts=[];let[dir1,dir2,dir3,dir4]=data.galeSafeSpots.map(x=>output[x]());if(!(dir1===void 0||dir2===void 0||dir3===void 0||dir4===void 0))return output.safeSpotList({dir1,dir2,dir3,dir4})},outputStrings:{safeSpotList:{en:"${dir1} => ${dir2} => ${dir3} => ${dir4}",de:"${dir1} => ${dir2} => ${dir3} => ${dir4}",fr:"${dir1} => ${dir2} => ${dir3} => ${dir4}",ja:"${dir1} => ${dir2} => ${dir3} => ${dir4}",cn:"${dir1} => ${dir2} => ${dir3} => ${dir4}",ko:"${dir1} => ${dir2} => ${dir3} => ${dir4}",tc:"${dir1} => ${dir2} => ${dir3} => ${dir4}"},...galeSphereOutputStrings}},{id:"GolbezEx Gale Initial Safe Spot",type:"StartsUsing",netRegex:{id:"845[89AB]",source:"Gale Sphere",capture:!1},condition:data=>data.galeSafeSpots.length===4,alertText:(data,_matches,output)=>{let spot=data.galeSafeSpots.shift();if(spot===void 0)return;let dir=output[spot](),mech=data.firstGaleMechanic;if(delete data.firstGaleMechanic,mech===void 0)return dir;let mechanicStr=mech==="partner"?output.partnerStack():output.healerGroups();return output.dirAndMechanic({dir,mechanic:mechanicStr})},outputStrings:galeSphereOutputStrings},{id:"GolbezEx Arctic Assault Collector",type:"MapEffect",netRegex:{location:"0[0-7]",flags:"00020001"},run:(data,matches)=>{if(delete data.arcticAssaultSafeSpots,data.arcticAssaultMapEffects.push(matches.location),data.arcticAssaultMapEffects.length<2)return;data.arcticAssaultCount++;let safe=["nw","ne","sw","se"];data.arcticAssaultSafeSpots=safe.filter(quadrant=>{for(let slot of data.arcticAssaultMapEffects)if(arcticAssaultQuadrants[slot]===quadrant)return!1;return!0}),data.arcticAssaultMapEffects=[]}},{id:"GolbezEx Terrastorm 2",type:"MapEffect",netRegex:{location:"0[0-7]",flags:"00020001",capture:!1},condition:data=>data.arcticAssaultCount===2&&data.arcticAssaultSafeSpots!==void 0,alertText:(data,_matches,output)=>{let[safe1,safe2]=data.arcticAssaultSafeSpots??[],terrastormDir=data.terrastormDir;if(terrastormDir===void 0||safe1===void 0||safe2===void 0)return;let isSafe1Safe=terrastormDir==="nw"&&safe1!=="nw"&&safe1!=="se"||terrastormDir==="ne"&&safe1!=="ne"&&safe1!=="sw",isSafe2Safe=terrastormDir==="nw"&&safe2!=="nw"&&safe2!=="se"||terrastormDir==="ne"&&safe2!=="ne"&&safe2!=="sw";if(isSafe1Safe&&isSafe2Safe||!isSafe1Safe&&!isSafe2Safe)return;let dir={ne:output.northeast(),se:output.southeast(),sw:output.southwest(),nw:output.northwest()}[isSafe1Safe?safe1:safe2];return output.text({dir})},outputStrings:{text:{en:"${dir} => Healer Groups",de:"${dir} => Heiler Gruppen",fr:"${dir} => Groupe sur les heals",ja:"${dir} => ヒーラと4:4頭割り",cn:"${dir} => 治疗分组分摊",ko:"${dir} => 힐러 그룹 쉐어",tc:"${dir} => 治療分組分攤"},northeast:outputs_default.northeast,southeast:outputs_default.southeast,southwest:outputs_default.southwest,northwest:outputs_default.northwest}},{id:"GolbezEx Gale Sphere Followup Safe Spots",type:"Ability",netRegex:{id:"845[89AB]",source:"Gale Sphere",capture:!1},suppressSeconds:1,alertText:(data,_matches,output)=>{let spot=data.galeSafeSpots.shift();if(spot===void 0)return;let nextSpot=data.galeSafeSpots[0]??"unknown";if(data.galeSafeSpots.length===2&&data.arcticAssaultSafeSpots!==void 0){if(spot==="w"&&data.arcticAssaultSafeSpots.includes("nw"))return output.northwest();if(spot==="w"&&data.arcticAssaultSafeSpots.includes("sw"))return output.southwest();if(spot==="e"&&data.arcticAssaultSafeSpots.includes("ne"))return output.northeast();if(spot==="e"&&data.arcticAssaultSafeSpots.includes("se"))return output.southeast();if(spot==="middle"){if(nextSpot==="n"){if(data.arcticAssaultSafeSpots.includes("nw"))return output.middleLean({dir:output.dirNW()});if(data.arcticAssaultSafeSpots.includes("ne"))return output.middleLean({dir:output.dirNE()})}else if(nextSpot==="s"){if(data.arcticAssaultSafeSpots.includes("sw"))return output.middleLean({dir:output.dirSW()});if(data.arcticAssaultSafeSpots.includes("se"))return output.middleLean({dir:output.dirSE()})}}}let dir=output[spot]();if(data.galeSafeSpots.length>0)return dir;let mech=data.secondGaleMechanic;if(delete data.secondGaleMechanic,mech===void 0)return dir;let mechanicStr=mech==="partner"?output.partnerStack():output.healerGroups();return output.dirAndMechanic({dir,mechanic:mechanicStr})},outputStrings:{...galeSphereOutputStrings,northwest:outputs_default.northwest,northeast:outputs_default.northeast,southwest:outputs_default.southwest,southeast:outputs_default.southeast,dirNW:outputs_default.dirNW,dirNE:outputs_default.dirNE,dirSW:outputs_default.dirSW,dirSE:outputs_default.dirSE,middleLean:{en:"Middle (lean ${dir})",de:"Mitte (${dir} halten)",fr:"Milieu (côté ${dir})",ja:"真ん中 (すこし${dir})",cn:"中间 (偏 ${dir})",ko:"중앙 (약간 ${dir})",tc:"中間 (偏 ${dir})"}}},{id:"GolbezEx Knockback Headmarker",type:"HeadMarker",netRegex:{id:headmarkers.knockback},alarmText:(data,matches,output)=>{if(data.me===matches.target)return output.text()},run:(data,matches)=>data.dragonsDescentMarker.push(matches.target),outputStrings:{text:{en:"Knockback on YOU",de:"Rückstoß auf DIR",fr:"Poussée sur VOUS",ja:"自分にノックバック",cn:"击退点名",ko:"넉백 대상자",tc:"擊退點名"}}},{id:"GolbezEx Flare Headmarker",type:"HeadMarker",netRegex:{id:headmarkers.flare},alertText:(data,matches,output)=>{if(data.me===matches.target)return output.text()},run:(data,matches)=>data.dragonsDescentMarker.push(matches.target),outputStrings:{text:{en:"Flare on YOU",de:"Flare auf DIR",fr:"Brasier sur VOUS",ja:"自分にフレア",cn:"陨石点名",ko:"플레어 대상자",tc:"隕石點名"}}},{id:"GolbezEx No Headmarker",type:"HeadMarker",netRegex:{id:headmarkers.flare,capture:!1},condition:data=>data.dragonsDescentMarker.length===3,infoText:(data,_matches,output)=>{if(!data.dragonsDescentMarker.includes(data.me))return output.text()},run:data=>data.dragonsDescentMarker=[],outputStrings:{text:{en:"Get Tower",de:"Nimm Turm",fr:"Prenez une tour",ja:"塔踏み",cn:"踩塔",ko:"기둥 들어가기",tc:"踩塔"}}}],timelineReplace:[{locale:"en",replaceText:{"Eventide Fall/Eventide Triad":"Eventide Fall/Triad","Void Aero III/Void Tornado":"Void Aero III/Tornado","Void Tornado/Void Aero III":"Void Tornado/Aero III"}},{locale:"de",replaceSync:{"Gale Sphere":"Windsphäre",Golbez:"Golbez","Shadow Dragon":"Schattendrache"},replaceText:{"\\(Enrage\\)":"(Finalangriff)","\\(big\\)":"(Groß)","\\(small\\)":"(Klein)","\\(light parties\\)":"(Leichter Trupp)","\\(spread\\)":"(Verteilen)","\\(explode\\)":"(Explodieren)","\\(snapshot\\)":"(Speichern)","\\(back\\)":"(Hinten)","\\(cast\\)":"(Aktivierung)","\\(front\\)":"(Vorne)","\\(out\\)":"(Raus)","\\(record\\)":"(Merken)","\\(under\\)":"(Unter)","\\(hit\\)":"(Treffer)","\\(preview\\)":"(Vorschau)","Abyssal Quasar":"Abyssus-Nova","Arctic Assault":"Frostschuss","Azdaja's Shadow":"Azdajas Schatten","Binding Cold":"Eisfessel","Black Fang":"Schwarze Fänge",Cauterize:"Kauterisieren","Double Meteor":"Doppel-Meteo","Dragon's Descent":"Fallender Drache","Eventide Fall":"Gebündelte Abendglut","Eventide Triad":"Dreifache Abendglut",Explosion:"Explosion","Flames of Eventide":"Flammen des Abendrots","Gale Sphere":"Windsphäre","Immolating Shade":"Äschernder Schatten","Lingering Spark":"Lauernder Funke","Phases of the Blade":"Sichelsturm","Phases of the Shadow":"Schwarzer Sichelsturm","Rising Beacon":"Hohes Fanal","Rising Ring":"Hoher Zirkel",Terrastorm:"Irdene Breitseite","Void Aero III":"Nichts-Windga","Void Blizzard III":"Nichts-Eisga","Void Comet":"Nichts-Komet","Void Meteor":"Nichts-Meteo","Void Stardust":"Nichts-Sternenstaub","Void Tornado":"Nichtstornado"}},{locale:"fr",replaceSync:{"Gale Sphere":"Sphères de vent ténébreux",Golbez:"Golbez","Shadow Dragon":"dragonne obscure"},replaceText:{"\\(Enrage\\)":"(Enrage)","\\(big\\)":"(Gros)","\\(small\\)":"(Petit)","\\(light parties\\)":"(Petit groupe)","\\(spread\\)":"(Écartement)","\\(explode\\)":"(Explosion)","\\(snapshot\\)":"(Sauvegarde)","\\(back\\)":"(Arrière)","\\(cast\\)":"(Incantation)","\\(front\\)":"(Devant)","\\(out\\)":"(Extérieur)","\\(record\\)":"(Enregistrement)","\\(under\\)":"(Dessous)","\\(hit\\)":"(Frappe)","\\(preview\\)":"(Aperçu)","Abyssal Quasar":"Quasar abyssal","Arctic Assault":"Assaut arctique","Azdaja's Shadow":"Ombre d'Azdaja","Binding Cold":"Geôle glaciale","Black Fang":"Croc obscur",Cauterize:"Cautérisation","Double Meteor":"Météore double","Dragon's Descent":"Descente draconique","Eventide Fall":"Éclat crépusculaire concentré","Eventide Triad":"Triple éclat crépusculaire",Explosion:"Explosion","Flames of Eventide":"Flammes du crépuscule","Gale Sphere":"Sphères de vent ténébreux","Immolating Shade":"Ombre incandescente","Lingering Spark":"Étincelle persistante","Phases of the Blade":"Taillade demi-lune","Phases of the Shadow":"Taillade demi-lune obscure","Rising Beacon":"Flambeau ascendant","Rising Ring":"Anneau ascendant",Terrastorm:"Aérolithe flottant","Void Aero III":"Méga Vent du néant","Void Blizzard III":"Méga Glace du néant","Void Comet":"Comète du néant","Void Meteor":"Météore du néant","Void Stardust":"Pluie de comètes du néant","Void Tornado":"Tornade du néant"}},{locale:"ja",missingTranslations:!0,replaceSync:{"Gale Sphere":"ウィンドスフィア",Golbez:"ゴルベーザ","Shadow Dragon":"黒竜"},replaceText:{"Abyssal Quasar":"アビスクエーサー","Arctic Assault":"コールドブラスト","Azdaja's Shadow":"黒竜剣アジュダヤ","Binding Cold":"呪縛の冷気","Black Fang":"黒い牙",Cauterize:"カータライズ","Double Meteor":"ダブルメテオ","Dragon's Descent":"降竜爆火","Eventide Fall":"集束黒竜閃","Eventide Triad":"三連黒竜閃",Explosion:"爆発","Flames of Eventide":"黒竜炎","Gale Sphere":"ウィンドスフィア","Immolating Shade":"重黒炎","Lingering Spark":"ディレイスパーク","Phases of the Blade":"弦月連剣","Phases of the Shadow":"弦月黒竜連剣","Rising Beacon":"昇竜烽火","Rising Ring":"昇竜輪火",Terrastorm:"ディレイアース","Void Aero III":"ヴォイド・エアロガ","Void Blizzard III":"ヴォイド・ブリザガ","Void Comet":"ヴォイド・コメット","Void Meteor":"ヴォイド・メテオ","Void Stardust":"ヴォイド・コメットレイン","Void Tornado":"ヴォイド・トルネド"}},{locale:"cn",replaceSync:{"Gale Sphere":"风球",Golbez:"高贝扎","Shadow Dragon":"黑龙"},replaceText:{"\\(Enrage\\)":"(狂暴)","\\(big\\)":"(大)","\\(small\\)":"(小)","\\(light parties\\)":"(四四分组)","\\(spread\\)":"(分散)","\\(explode\\)":"(发动)","\\(snapshot\\)":"(诱导)","\\(back\\)":"(后)","\\(cast\\)":"(咏唱)","\\(front\\)":"(前)","\\(out\\)":"(外)","\\(record\\)":"(记录)","\\(under\\)":"(靠近)","\\(hit\\)":"(命中)","\\(preview\\)":"(预兆)","Abyssal Quasar":"深渊类星体","Arctic Assault":"极寒突袭","Azdaja's Shadow":"黑龙剑阿珠达雅","Binding Cold":"咒缚寒气","Black Fang":"黑牙","Burning Shade":"黑炎",Cauterize:"黑炎俯冲","Double Meteor":"双重陨石","Dragon's Descent":"降龙爆火","Eventide Fall":"集束黑龙闪","Eventide Triad":"三连黑龙闪",Explosion:"爆炸","Flames of Eventide":"黑龙炎","Gale Sphere":"风晶球","Immolating Shade":"重黑炎","Lingering Spark":"迟缓电火花","Phases of the Blade":"弦月连剑","Phases of the Shadow":"弦月黑龙连剑","Rising Beacon":"升龙烽火","Rising Ring":"升龙环火",Terrastorm:"迟缓地暴","Void Aero III":"虚空暴风","Void Blizzard III":"虚空冰封","Void Comet":"虚空彗星","Void Meteor":"虚空陨石","Void Stardust":"虚空彗星雨","Void Tornado":"虚空龙卷"}},{locale:"tc",replaceSync:{"Gale Sphere":"風球",Golbez:"高貝扎","Shadow Dragon":"黑龍"},replaceText:{"\\(Enrage\\)":"(狂暴)","\\(big\\)":"(大)","\\(small\\)":"(小)","\\(light parties\\)":"(四四分組)","\\(spread\\)":"(分散)","\\(explode\\)":"(發動)","\\(snapshot\\)":"(誘導)","\\(back\\)":"(後)","\\(cast\\)":"(詠唱)","\\(front\\)":"(前)","\\(out\\)":"(外)","\\(record\\)":"(記錄)","\\(under\\)":"(靠近)","\\(hit\\)":"(命中)","\\(preview\\)":"(預兆)","Abyssal Quasar":"深淵類星體","Arctic Assault":"極寒突襲","Azdaja's Shadow":"黑龍劍阿珠達雅","Binding Cold":"咒縛寒氣","Black Fang":"黑牙","Burning Shade":"黑炎",Cauterize:"黑炎俯衝","Double Meteor":"雙重隕石","Dragon's Descent":"降龍爆火","Eventide Fall":"集束黑龍閃","Eventide Triad":"三連黑龍閃",Explosion:"爆炸","Flames of Eventide":"黑龍炎","Gale Sphere":"風晶球","Immolating Shade":"重黑炎","Lingering Spark":"遲緩電火花","Phases of the Blade":"弦月連劍","Phases of the Shadow":"弦月黑龍連劍","Rising Beacon":"升龍烽火","Rising Ring":"升龍環火",Terrastorm:"遲緩地暴","Void Aero III":"虛空大勁風","Void Blizzard III":"虛空大暴雪","Void Comet":"虛空隕星","Void Meteor":"虛空隕石","Void Stardust":"虛空隕星雨","Void Tornado":"虛空龍捲風"}},{locale:"ko",replaceSync:{"Gale Sphere":"바람 구체",Golbez:"골베자","Shadow Dragon":"흑룡"},replaceText:{"\\(big\\)":"(큰)","\\(small\\)":"(작은)","\\(light parties\\)":"(4-4 쉐어)","\\(spread\\)":"(산개)","\\(explode\\)":"(폭발)","\\(snapshot\\)":"(시전)","\\(back\\)":"(뒤)","\\(cast\\)":"(시전)","\\(front\\)":"(앞)","\\(out\\)":"(밖)","\\(under\\)":"(밑)","\\(hit\\)":"(폭발)","\\(preview\\)":"(예고)","Abyssal Quasar":"심연의 퀘이사","Arctic Assault":"냉기 작렬","Azdaja's Shadow":"흑룡검 아주다야","Binding Cold":"주박의 냉기","Black Fang":"검은 이빨","Burning Shade":"흑염","Burning/Immolating Shade":"흑염/중흑염",Cauterize:"인두질","Double Meteor":"더블 메테오","Dragon's Descent":"강룡폭화","Eventide Fall":"집속 흑룡섬","Eventide Triad":"삼연속 흑룡섬",Explosion:"폭발","Flames of Eventide":"흑룡염","Gale Sphere":"바람 구체","(?<!/)Immolating Shade":"중흑염","Lingering Spark":"잔존 벼락","Phases of the Blade":"연속 현월검","Phases of the Shadow":"연속 현월 흑룡검","Rising Beacon":"승룡봉화","Rising Ring":"승룡륜화",Terrastorm:"잔존 암석","Void Aero III":"보이드 에어로가","Void Blizzard III":"보이드 블리자가","Void Comet":"보이드 혜성","Void Meteor":"보이드 메테오","Void Stardust":"보이드 혜성우","Void Tornado":"보이드 토네이도"}}]},golbez_ex_default=triggerSet;__add("06-ew/trial/golbez-ex.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--Reset--" ActorControl { command: "4000000F" } window 0,100000 jump 0
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
9.4 "--sync--" StartsUsing { id: "8464", source: "Golbez" } window 15,15
12.4 "Terrastorm (cast)" Ability { id: "8464", source: "Golbez" }
21.5 "Terrastorm (hit)" Ability { id: "8466", source: "Golbez" }
22.5 "Lingering Spark (snapshot)" Ability { id: "8468", source: "Golbez" }
26.6 "Lingering Spark (explode)" Ability { id: "846A", source: "Golbez" }
31.8 "Phases of the Blade (front)" Ability { id: "86DB", source: "Golbez" }
33.6 "--sync--" Ability { id: "86DD", source: "Golbez" }
35.3 "Phases of the Blade (back)" Ability { id: "86F2", source: "Golbez" }
44.6 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
52.8 "--middle--" Ability { id: "84B8", source: "Golbez" }
57.9 "Gale Sphere" Ability { id: "844D", source: "Golbez" }
68.6 "--sync--" Ability { id: "844E", source: "Golbez" }
71.2 "Gale Sphere 1" Ability { id: "845[89AB]", source: "Gale Sphere" }
73.6 "Arctic Assault" Ability { id: "845F", source: "Golbez" }
74.6 "Gale Sphere 2" Ability { id: "845[89AB]", source: "Gale Sphere" }
77.9 "Gale Sphere 3" Ability { id: "845[89AB]", source: "Gale Sphere" }
81.5 "Gale Sphere 4" Ability { id: "845[89AB]", source: "Gale Sphere" }
86.7 "Phases of the Blade (front)" Ability { id: "86DB", source: "Golbez" }
88.6 "--sync--" Ability { id: "86DD", source: "Golbez" }
90.3 "Phases of the Blade (back)" Ability { id: "86F2", source: "Golbez" }
99.7 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
107.8 "Void Meteor" Ability { id: "84AD", source: "Golbez" }
107.9 "Void Comet x4" duration 3 #Ability { id: "84B0", source: "Golbez" }
111.9 "Void Meteor (big)" Ability { id: "84B1", source: "Golbez" }
119.0 "--middle--" Ability { id: "84B8", source: "Golbez" }
126.3 "Azdaja's Shadow" Ability { id: "86FF", source: "Golbez" }
136.4 "--sync--" Ability { id: "8472", source: "Shadow Dragon" }
136.4 "Black Fang (big)" Ability { id: "8471", source: "Golbez" }
140.3 "Black Fang (small) x5" Ability { id: "871A", source: "Golbez" }
143.1 "Black Fang (big)" Ability { id: "8474", source: "Golbez" }
144.4 "--sync--" Ability { id: "8475", source: "Golbez" }
159.5 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" } jump 200
159.5 "--sync--" Ability { id: "8479", source: "Golbez" } jump 300
164.7 "Flames of Eventide 1"
167.8 "Flames of Eventide 2"
170.9 "Flames of Eventide 3"
200.0 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" }
205.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
208.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
211.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
213.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
220.7 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
222.5 "--sync--" Ability { id: "86E9", source: "Golbez" }
224.2 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
225.4 "Rising Beacon (out)" Ability { id: "86EC", source: "Golbez" }
228.1 "Immolating Shade (light parties)" Ability { id: "8496", source: "Golbez" }
228.7 "--north--" Ability { id: "84B8", source: "Golbez" } forcejump 400
300.0 "Azdaja's Shadow" Ability { id: "8479", source: "Golbez" }
305.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
308.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
311.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
313.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
320.7 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
322.5 "--sync--" Ability { id: "86E9", source: "Golbez" }
324.2 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
325.4 "Rising Ring (under)" Ability { id: "86ED", source: "Golbez" }
328.1 "Burning Shade (spread)" Ability { id: "8494", source: "Golbez" }
328.7 "--north--" Ability { id: "84B8", source: "Golbez" } forcejump 400
400.0 "--north--" Ability { id: "84B8", source: "Golbez" }
410.4 "Dragon's Descent" Ability { id: "8498", source: "Shadow Dragon" }
412.8 "Explosion" Ability { id: "849D", source: "Golbez" }
413.5 "Double Meteor" Ability { id: "878C", source: "Golbez" }
415.1 "Cauterize" Ability { id: "84A2", source: "Shadow Dragon" }
418.7 "--sync--" Ability { id: "8475", source: "Golbez" }
436.8 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" } jump 500
436.8 "--sync--" Ability { id: "8479", source: "Golbez" } jump 700
442.0 "Flames of Eventide 1"
445.1 "Flames of Eventide 2"
448.2 "Flames of Eventide 3"
455.3 "Void Stardust (preview)"
461.4 "Void Stardust"
500.0 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" }
505.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
508.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
511.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
513.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
518.5 "Void Stardust (preview)" Ability { id: "84A4", source: "Golbez" }
524.6 "Void Stardust" Ability { id: "84A6", source: "Golbez" } duration 2.3
530.4 "Abyssal Quasar" Ability { id: "84AB", source: "Golbez" }
535.4 "Eventide Fall?" Ability { id: "8485", source: "Golbez" }
540.4 "Eventide Triad?" Ability { id: "8480", source: "Golbez" }
548.5 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
556.6 "Void Meteor" Ability { id: "84AD", source: "Golbez" }
556.7 "Void Comet x4" duration 3 #Ability { id: "84B0", source: "Golbez" }
560.7 "Void Meteor" Ability { id: "84B1", source: "Golbez" }
562.7 "--middle--" Ability { id: "84B8", source: "Golbez" }
570.0 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
571.8 "--sync--" Ability { id: "86E9", source: "Golbez" }
573.5 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
574.7 "Rising Beacon (out)" Ability { id: "86EC", source: "Golbez" }
576.8 "--sync--" Ability { id: "8475", source: "Golbez" }
577.2 "Immolating Shade (light parties)" Ability { id: "8496", source: "Golbez" } forcejump 1000
700.0 "Azdaja's Shadow" Ability { id: "8479", source: "Golbez" }
705.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
708.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
711.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
713.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
718.5 "Void Stardust (preview)" Ability { id: "84A4", source: "Golbez" }
724.6 "Void Stardust" Ability { id: "84A6", source: "Golbez" } duration 2.3
730.4 "Abyssal Quasar" Ability { id: "84AB", source: "Golbez" }
735.4 "Eventide Fall?" Ability { id: "8485", source: "Golbez" }
740.4 "Eventide Triad?" Ability { id: "8480", source: "Golbez" }
748.5 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
756.6 "Void Meteor" Ability { id: "84AD", source: "Golbez" }
756.7 "Void Comet x4" duration 3 #Ability { id: "84B0", source: "Golbez" }
760.7 "Void Meteor" Ability { id: "84B1", source: "Golbez" }
762.7 "--middle--" Ability { id: "84B8", source: "Golbez" }
770.0 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
771.8 "--sync--" Ability { id: "86E9", source: "Golbez" }
773.5 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
774.7 "Rising Ring (under)" Ability { id: "86ED", source: "Golbez" }
776.8 "--sync--" Ability { id: "8475", source: "Golbez" }
777.2 "Burning Shade (spread)" Ability { id: "8494", source: "Golbez" } forcejump 1000
1000.0 "Burning/Immolating Shade"
1007.8 "--middle--" Ability { id: "84B8", source: "Golbez" }
1012.9 "Terrastorm (cast)" Ability { id: "8464", source: "Golbez" }
1019.0 "Arctic Assault" Ability { id: "845F", source: "Golbez" }
1022.0 "Void Blizzard III" Ability { id: "8462", source: "Golbez" }
1022.0 "Terrastorm (hit)" Ability { id: "8466", source: "Golbez" }
1029.1 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
1035.2 "--middle--" Ability { id: "84B8", source: "Golbez" }
1040.3 "Gale Sphere" Ability { id: "844D", source: "Golbez" }
1051.0 "--sync--" Ability { id: "844E", source: "Golbez" }
1053.3 "Void Tornado/Void Aero III" Ability { id: "845[CD]", source: "Golbez" }
1053.5 "Gale Sphere 1" Ability { id: "845[89AB]", source: "Gale Sphere" }
1056.0 "Arctic Assault" Ability { id: "845F", source: "Golbez" }
1057.0 "Gale Sphere 2" Ability { id: "845[89AB]", source: "Gale Sphere" }
1060.4 "Gale Sphere 3" Ability { id: "845[89AB]", source: "Gale Sphere" }
1063.8 "Gale Sphere 4" Ability { id: "845[89AB]", source: "Gale Sphere" }
1065.0 "Void Aero III/Void Tornado" Ability { id: "845[CD]", source: "Golbez" }
1069.1 "Phases of the Blade (front)" Ability { id: "86DB", source: "Golbez" }
1071.0 "--sync--" Ability { id: "86DD", source: "Golbez" }
1072.7 "Phases of the Blade (back)" Ability { id: "86F2", source: "Golbez" }
1082.1 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
1098.2 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" } jump 1200
1098.2 "--sync--" Ability { id: "8479", source: "Golbez" } jump 1400
1103.4 "Flames of Eventide 1"
1106.5 "Flames of Eventide 2"
1109.6 "Flames of Eventide 3"
1116.7 "Void Stardust (preview)"
1122.8 "Void Stardust"
1200.0 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" }
1205.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
1208.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
1211.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
1213.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
1218.5 "Void Stardust (preview)" Ability { id: "84A4", source: "Golbez" }
1224.6 "Void Stardust" Ability { id: "84A6", source: "Golbez" } duration 2.3
1230.4 "Abyssal Quasar" Ability { id: "84AB", source: "Golbez" }
1231.3 "Lingering Spark (cast)" Ability { id: "8468", source: "Golbez" }
1235.4 "Lingering Spark (explode)" Ability { id: "846A", source: "Golbez" }
1240.4 "Eventide Fall/Eventide Triad" Ability { id: "848[05]", source: "Golbez" }
1251.4 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
1253.2 "--sync--" Ability { id: "86E9", source: "Golbez" }
1254.9 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
1256.1 "Rising Beacon (out)" Ability { id: "86EC", source: "Golbez" }
1258.2 "--sync--" Ability { id: "8475", source: "Golbez" }
1258.6 "Immolating Shade (light parties)" Ability { id: "8496", source: "Golbez" } forcejump 1600
1400.0 "Azdaja's Shadow" Ability { id: "8479", source: "Golbez" }
1405.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
1408.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
1411.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
1413.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
1418.5 "Void Stardust (preview)" Ability { id: "84A4", source: "Golbez" }
1424.6 "Void Stardust" Ability { id: "84A6", source: "Golbez" } duration 2.3
1430.4 "Abyssal Quasar" Ability { id: "84AB", source: "Golbez" }
1431.3 "Lingering Spark (cast)" Ability { id: "8468", source: "Golbez" }
1435.4 "Lingering Spark (explode)" Ability { id: "846A", source: "Golbez" }
1440.4 "Eventide Fall/Eventide Triad" Ability { id: "848[05]", source: "Golbez" }
1451.4 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
1453.2 "--sync--" Ability { id: "86E9", source: "Golbez" }
1454.9 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
1456.1 "Rising Ring (under)" Ability { id: "86ED", source: "Golbez" }
1458.2 "--sync--" Ability { id: "8475", source: "Golbez" }
1458.6 "Burning Shade (spread)" Ability { id: "8494", source: "Golbez" } forcejump 1600
1600.0 "Burning/Immolating Shade"
1600.4 "--north--" Ability { id: "84B8", source: "Golbez" }
1610.8 "Dragon's Descent" Ability { id: "8498", source: "Shadow Dragon" }
1613.2 "Explosion" Ability { id: "849D", source: "Golbez" }
1613.9 "Double Meteor" Ability { id: "878C", source: "Golbez" }
1615.5 "Cauterize" Ability { id: "84A2", source: "Shadow Dragon" }
1618.9 "--sync--" Ability { id: "8475", source: "Golbez" }
1629.0 "Void Meteor" Ability { id: "84AD", source: "Golbez" }
1629.1 "Void Comet x4" duration 3 #Ability { id: "84B0", source: "Golbez" }
1633.1 "Void Meteor" Ability { id: "84B1", source: "Golbez" }
1640.2 "--middle--" Ability { id: "84B8", source: "Golbez" }
1645.3 "Gale Sphere" Ability { id: "844D", source: "Golbez" }
1656.0 "--sync--" Ability { id: "844E", source: "Golbez" }
1658.3 "Void Tornado/Void Aero III" Ability { id: "845[CD]", source: "Golbez" }
1658.5 "Gale Sphere 1" Ability { id: "845[89AB]", source: "Gale Sphere" }
1661.0 "Arctic Assault" Ability { id: "845F", source: "Golbez" }
1662.0 "Gale Sphere 2" Ability { id: "845[89AB]", source: "Gale Sphere" }
1665.4 "Gale Sphere 3" Ability { id: "845[89AB]", source: "Gale Sphere" }
1668.8 "Gale Sphere 4" Ability { id: "845[89AB]", source: "Gale Sphere" }
1670.0 "Void Aero III/Void Tornado" Ability { id: "845[CD]", source: "Golbez" }
1674.1 "Phases of the Blade (front)" Ability { id: "86DB", source: "Golbez" }
1676.0 "--sync--" Ability { id: "86DD", source: "Golbez" }
1677.7 "Phases of the Blade (back)" Ability { id: "86F2", source: "Golbez" }
1687.1 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
1703.6 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" } jump 1800
1703.6 "--sync--" Ability { id: "8479", source: "Golbez" } jump 1900
1708.8 "Flames of Eventide 1" #Ability { id: "847B", source: "Golbez" }
1711.9 "Flames of Eventide 2" #Ability { id: "847B", source: "Golbez" }
1715.0 "Flames of Eventide 3" #Ability { id: "847B", source: "Golbez" }
1717.0 "--middle--" #Ability { id: "84B8", source: "Golbez" }
1724.3 "Phases of the Shadow (front)" #Ability { id: "86E7", source: "Golbez" }
1727.8 "Phases of the Shadow (back)" #Ability { id: "86EF", source: "Golbez" }
1800.0 "Azdaja's Shadow" Ability { id: "8478", source: "Golbez" }
1805.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
1808.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
1811.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
1813.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
1820.7 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
1822.5 "--sync--" Ability { id: "86E9", source: "Golbez" }
1824.2 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
1825.4 "Rising Beacon (out)" Ability { id: "86EC", source: "Golbez" }
1828.1 "Immolating Shade (light parties)" Ability { id: "8496", source: "Golbez" } forcejump 2000
1900.0 "Azdaja's Shadow" Ability { id: "8479", source: "Golbez" }
1905.2 "Flames of Eventide 1" Ability { id: "847B", source: "Golbez" }
1908.3 "Flames of Eventide 2" Ability { id: "847B", source: "Golbez" }
1911.4 "Flames of Eventide 3" Ability { id: "847B", source: "Golbez" }
1913.4 "--middle--" Ability { id: "84B8", source: "Golbez" }
1920.7 "Phases of the Shadow (front)" Ability { id: "86E7", source: "Golbez" }
1922.5 "--sync--" Ability { id: "86E9", source: "Golbez" }
1924.2 "Phases of the Shadow (back)" Ability { id: "86EF", source: "Golbez" }
1925.4 "Rising Ring (under)" Ability { id: "86ED", source: "Golbez" }
1928.1 "Burning Shade (spread)" Ability { id: "8494", source: "Golbez" } forcejump 2000
2000.0 "Burning/Immolating Shade"
2009.3 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
2022.5 "Binding Cold" Ability { id: "84B3", source: "Golbez" }
2030.6 "Void Meteor" Ability { id: "84AD", source: "Golbez" }
2030.7 "Void Comet x4" duration 3 #Ability { id: "84B0", source: "Golbez" }
2034.7 "Void Meteor" Ability { id: "84B1", source: "Golbez" }
2038.7 "--middle--" Ability { id: "84B8", source: "Golbez" }
2046.0 "Azdaja's Shadow" Ability { id: "84B9", source: "Golbez" }
2055.1 "--sync--" Ability { id: "84BB", source: "Shadow Dragon" }
2055.2 "Black Fang (big)" Ability { id: "84BA", source: "Golbez" }
2059.1 "Black Fang (small) x5" Ability { id: "871B", source: "Golbez" }
2061.9 "Black Fang (Enrage)" Ability { id: "84BC", source: "Golbez" }`);__add("06-ew/trial/golbez-ex.ts",golbez_ex_default);})();
