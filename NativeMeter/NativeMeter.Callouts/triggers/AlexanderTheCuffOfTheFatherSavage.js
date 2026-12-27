(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/zone_id"],zone_id_default=m2.default,{}=m2;var triggerSet={id:"AlexanderTheCuffOfTheFatherSavage",zoneId:zone_id_default.AlexanderTheCuffOfTheFatherSavage,timelineFile:"a2s.txt",timelineTriggers:[{id:"A2S Breakblock",regex:/(?:Brainhurt|Bodyhurt) Breakblock/,beforeSeconds:10,suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Stun Soon",de:"Bald unterbrechen",fr:"Étourdissez bientôt",ja:"まもなくスタン",cn:"马上眩晕",ko:"곧 기절",tc:"馬上眩暈"}}}],triggers:[{id:"A2S Bomb",type:"AddedCombatant",netRegex:{name:"Bomb",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Bomb",de:"Bombe",fr:"Bombe",ja:"爆弾",cn:"炸弹出现",ko:"폭탄",tc:"炸彈出現"}}},{id:"A2S Prey",type:"Ability",netRegex:{source:"Magitek Gobwidow G-IX",id:"1413"},condition:data=>data.role==="healer"||data.job==="BLU",suppressSeconds:10,infoText:(data,matches,output)=>output.text({player:data.party.member(matches.target)}),outputStrings:{text:{en:"Keep ${player} topped",de:"Halte HP von ${player} oben",fr:"Maintenez ${player} Max PV",ja:"${player}のHPを満タンに保つ",cn:"保持${player}满血",ko:'"${player}" 풀피 유지',tc:"保持 ${player} 滿血"}}},{id:"A2S Prey You",type:"Ability",netRegex:{source:"Magitek Gobwidow G-IX",id:"1413"},condition:conditions_default.targetIsYou(),suppressSeconds:10,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Boomcannon on YOU",de:"Großeknall auf DIR",fr:"Double cannon sur VOUS",ja:"自分にブームカノン",cn:"红球点名",ko:"우레 포격 대상자",tc:"紅球點名"}}},{id:"A2S Soldier Spawn",type:"AddedCombatant",netRegex:{name:"Gordian Soldier",capture:!1},run:data=>delete data.bangyzoom},{id:"A2S Bangyzoom",type:"Ability",netRegex:{id:"FD9",target:"Gordian Soldier",capture:!1},condition:data=>!data.bangyzoom,suppressSeconds:1,infoText:(_data,_matches,output)=>output.text(),run:data=>data.bangyzoom=!0,outputStrings:{text:{en:"Stun Soldier",de:"unterbreche Soldat",fr:"Étourdissez le soldat",ja:"スタン：ソルジャー",cn:"眩晕士兵",ko:"병사 기절시키기",tc:"眩暈士兵"}}}],timelineReplace:[{locale:"de",replaceSync:{"Boomtype Magitek Gobwalker G-VII":"Gobumm-Stampfer VII","Giant Bomb":"Trumpfbombe","Gordian Hardhelm":"Gordios-Harthelm","Gordian Hardmind":"Gordios-Sturschale","Gordian Sniper":"Indigohand-Scharfschütze","Gordian Soldier":"Gordios-Soldat","Hangar 12":"Lagerhalle 12","Jagd Doll":"Jagdpuppe","King Gobtank G-IV":"Königs-Gobmaschine IV","Magitek Gobwidow G-IX":"Gob-Witwe IX","(?<!Giant )Bomb(?!e)":"Bombe"},replaceText:{Blitzstrahl:"Blitzstrahl","Bodyhurt Breakblock":"Dickewand für Großeschmerz",Boomcannon:"Großeknall","Brainhurt Breakblock":"Dickewand für Zaubernschmerz","Carpet Bomb":"Flächenbombardement",Explosion:"Explosion",Gobwalker:"Gob-Stampfer",Gobwidow:"Gob-Witwe",Hardhelm:"Harthelm",Hardmind:"Sturschale","Jagd Doll":"Jagdpuppe",Kaltstrahl:"Kaltstrahl","Massive Explosion":"Detonation",Sniper:"Scharfschütze",Soldier:"Soldat",Wave:"Welle",mid:"Mitte"}},{locale:"fr",replaceSync:{"(?<!Giant )Bomb(?!e)":"Bombe","Boomtype Magitek Gobwalker G-VII":"gobblindé magitek G-VII Boumbardier","Giant Bomb":"Bombe géante","Gordian Hardhelm":"Casque-dur gordien","Gordian Hardmind":"Cerveau-dur gordien","Gordian Sniper":"Sniper gordien","Gordian Soldier":"Soldat gordien","Hangar 12":"grand hangar GH-12","Jagd Doll":"Poupée jagd","King Gobtank G-IV":"Gobtank G-IV Roi","Magitek Gobwidow G-IX":"Gobmygale magitek G-IX"},replaceText:{"\\(NW\\)":"(NO)","\\(mid\\)":"(milieu)","\\(SW\\)":"(SO)",Blitzstrahl:"Blitzstrahl","Bodyhurt Breakblock":"Blindage corporel",Boomcannon:"Double canon","Brainhurt Breakblock":"Blindage spirituel","Carpet Bomb":"Tapis de bombes",Explosion:"Explosion",Gobwalker:"Gobblindé",Gobwidow:"Gobmygale",Hardhelm:"Casque-dur",Hardmind:"Cerveau-dur","Jagd Doll":"Poupée jagd",Kaltstrahl:"Kaltstrahl","Massive Explosion":"Explosion massive",Sniper:"Sniper",Soldier:"Soldat",Wave:"Vague"}},{locale:"ja",replaceSync:{"Boomtype Magitek Gobwalker G-VII":"VII号ゴブリウォーカーB型","Giant Bomb":"切り札","Gordian Hardhelm":"ゴルディオス・ハードヘルム","Gordian Hardmind":"ゴルディオス・ハードマインド","Gordian Sniper":"ゴルディオス・スナイパー","Gordian Soldier":"ゴルディオス・ソルジャー","Hangar 12":"第12大型格納庫","Jagd Doll":"ヤークトドール","King Gobtank G-IV":"IV号キング・ゴブリタンク","Magitek Gobwidow G-IX":"IX号ゴブリウィドー","(?<!Giant )Bomb(?!e)":"爆弾"},replaceText:{Blitzstrahl:"ブリッツシュトラール","Bodyhurt Breakblock":"ボディブレイクブロック",Boomcannon:"ブームカノン","Brainhurt Breakblock":"ブレインブレイクブロック","Carpet Bomb":"絨毯爆撃","(?<!Massive )Explosion":"爆発",Gobwalker:"ゴブリウォーカー",Gobwidow:"ゴブリウィドー",Hardhelm:"ハードヘルム",Hardmind:"ハードマインド","Jagd Doll":"ヤークトドール",Kaltstrahl:"カルトシュトラール","Massive Explosion":"大爆発",Sniper:"スナイパー",Soldier:"ソルジャー",Wave:"ウェイヴ","\\(mid\\)":"(中央)"}},{locale:"cn",replaceSync:{"Boomtype Magitek Gobwalker G-VII":"爆破型7号哥布林战车","Giant Bomb":"最终炸弹","Gordian Hardhelm":"戈耳狄硬盔兵","Gordian Hardmind":"戈耳狄铁心兵","Gordian Sniper":"戈耳狄狙击手","Gordian Soldier":"戈耳狄士兵","Hangar 12":"第12大型机库","Jagd Doll":"狩猎人偶","King Gobtank G-IV":"4号哥布林坦克王","Magitek Gobwidow G-IX":"9号哥布林黑寡妇","(?<!Giant )Bomb(?!e)":"炸弹"},replaceText:{Blitzstrahl:"迅光","Bodyhurt Breakblock":"躯体防护",Boomcannon:"爆炸加农炮","Brainhurt Breakblock":"精神防护","Carpet Bomb":"地毯式轰炸","(?<!Massive )Explosion":"爆炸",Gobwalker:"哥布林战车",Gobwidow:"哥布林黑寡妇",Hardhelm:"戈耳狄硬盔兵",Hardmind:"戈耳狄铁心兵","Jagd Doll":"狩猎人偶",Kaltstrahl:"寒光","Massive Explosion":"大爆炸",Sniper:"戈耳狄狙击手",Soldier:"戈耳狄士兵",Wave:"波","\\(mid\\)":"(中央)"}},{locale:"tc",replaceSync:{"Boomtype Magitek Gobwalker G-VII":"爆破型7號哥布林戰車","Giant Bomb":"最終炸彈","Gordian Hardhelm":"戈耳狄硬盔兵","Gordian Hardmind":"戈耳狄鐵心兵","Gordian Sniper":"戈耳狄狙擊手","Gordian Soldier":"戈耳狄士兵","Hangar 12":"第12大型機庫","Jagd Doll":"狩獵人偶","King Gobtank G-IV":"4號哥布林坦克王","Magitek Gobwidow G-IX":"9號哥布林黑寡婦","(?<!Giant )Bomb(?!e)":"炸彈"},replaceText:{Blitzstrahl:"迅光","Bodyhurt Breakblock":"軀體防護",Boomcannon:"爆炸加農砲","Brainhurt Breakblock":"精神防護","Carpet Bomb":"地毯式轟炸","(?<!Massive )Explosion":"爆炸",Gobwalker:"哥布林戰車",Gobwidow:"哥布林黑寡婦",Hardhelm:"戈耳狄硬盔兵",Hardmind:"戈耳狄鐵心兵","Jagd Doll":"狩獵人偶",Kaltstrahl:"寒光","Massive Explosion":"大爆炸",Sniper:"戈耳狄狙擊手",Soldier:"戈耳狄士兵","Wave (\\d+)":"第$1波","\\(mid\\)":"(中央)"}},{locale:"ko",replaceSync:{"(?<!Giant )Bomb(?!e)":"폭탄","Boomtype Magitek Gobwalker G-VII":"VII호 고블린워커 B형","Giant Bomb":"대형 폭탄","Gordian Hardhelm":"고르디우스 강화투구","Gordian Hardmind":"고르디우스 강화두뇌","Gordian Sniper":"고르디우스 저격수","Gordian Soldier":"고르디우스 병사","Hangar 12":"제12 대형 격납고","Jagd Doll":"인형 수렵병","King Gobtank G-IV":"IV호 대왕 고블린탱크","Magitek Gobwidow G-IX":"IX호 고블린거미"},replaceText:{Blitzstrahl:"벼락","Bodyhurt Breakblock":"육체 타격",Boomcannon:"우레 포격","Brainhurt Breakblock":"정신 타격","Carpet Bomb":"융단폭격","(?<!Massive )Explosion":"폭발",Gobwalker:"고블린워커",Gobwidow:"고블린거미",Hardhelm:"강화투구",Hardmind:"강화두뇌","Jagd Doll":"인형 수렵병",Kaltstrahl:"냉병기 공격","Massive Explosion":"대폭발",Sniper:"저격수",Soldier:"병사",Wave:"웨이브","\\(mid\\)":"(중앙)"}}]},a2s_default=triggerSet;__add("03-hw/raid/a2s.txt",`hideall "--Reset--"
hideall "--sync--"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
0.0 "Soldier x2 (NW)"
20.3 "--Wave 2--" AddedCombatant { name: "Gordian Hardmind" } window 21,5
20.3 "Sniper, Soldier x2 (NW)"
20.3 "Hardmind (SW)"
42.0 "Brainhurt Breakblock" Ability { id: "FCC", source: "Gordian Hardmind" }
80.2 "--Wave 3--" AddedCombatant { name: "Gordian Hardhelm" } window 70,70
80.2 "Hardhelm, Soldier (SW)"
80.2 "Hardmind, Sniper, Soldier 2x (N)"
101.9 "Brainhurt Breakblock" Ability { id: "FCC", source: "Gordian Hardmind" }
101.9 "Bodyhurt Breakblock" Ability { id: "FCB", source: "Gordian Hardhelm" }
2000.0 "--Wave 4--" AddedCombatant { name: "Boomtype Magitek Gobwalker G-VII" } window 2000,0
2000.0 "Gobwalker (NE)"
2000.0 "Sniper x2, Soldier x2 (mid)"
2012.3 "Carpet Bomb 1" Ability { id: "FDA", source: "King Gobtank G-IV" }
2032.5 "Explosion" #Ability { id: "FDC", source: "Bomb" }
2040.8 "Carpet Bomb 2" Ability { id: "FDA", source: "King Gobtank G-IV" }
2061.0 "Explosion" #Ability { id: "FDC", source: "Bomb" }
2095.5 "--Wave 5--" AddedCombatant { name: "Magitek Gobwidow G-IX" } window 2070,100
2095.5 "Gobwidow (N)"
2095.5 "Gobwidow (S)"
2095.5 "Soldier x2 (SW)"
2105.1 "Carpet Bomb 1" Ability { id: "FDA", source: "King Gobtank G-IV" }
2107.0 "--sync--" Ability { id: "1413", source: "Magitek Gobwidow G-IX" }
2114.6 "Boomcannon" Ability { id: "FD8", source: "Magitek Gobwidow G-IX" }
2125.3 "Explosion" #Ability { id: "FDC", source: "Bomb" }
2126.2 "Carpet Bomb 2" Ability { id: "FDA", source: "King Gobtank G-IV" }
2138.3 "--sync--" Ability { id: "1413", source: "Magitek Gobwidow G-IX" }
2146.0 "Boomcannon" Ability { id: "FD8", source: "Magitek Gobwidow G-IX" }
2146.5 "Explosion" #Ability { id: "FDC", source: "Bomb" }
2168.0 "--Wave 6--" AddedCombatant { name: "Jagd Doll" } window 2170,100
2168.0 "Jagd Doll (NE)"
2168.0 "Gobwalker (N)"
2168.0 "Hardhelm (SW)"
2176.3 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
2177.3 "Carpet Bomb" Ability { id: "FDA", source: "King Gobtank G-IV" }
2187.4 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" }
2190.0 "Bodyhurt Breakblock" Ability { id: "FCB", source: "Gordian Hardhelm" }
2195.7 "Explosion" #Ability { id: "FDC", source: "Bomb" }
2196.5 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
2198.3 "Carpet Bomb" Ability { id: "FDA", source: "King Gobtank G-IV" }
2218.3 "Explosion" #Ability { id: "FDC", source: "Bomb" }
2227.7 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" }
2230.9 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
2239.1 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
2250.2 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" } window 10,10 jump 2227.7
2253.4 "Kaltstrahl"
2261.6 "Kaltstrahl"
2272.7 "Blitzstrahl"
2275.9 "Kaltstrahl"
2284.1 "Kaltstrahl"
2295.2 "Blitzstrahl"
2298.4 "Kaltstrahl"
2306.6 "Kaltstrahl"
3000.0 "--Wave 7--" AddedCombatant { name: "Jagd Doll" } window 825,0
3000.0 "Jagd Doll x4 (mid)"
3006.2 "Kaltstrahl" #Ability { id: "FD4", source: "Jagd Doll" }
3010.8 "Carpet Bomb 1" Ability { id: "FDA", source: "King Gobtank G-IV" }
3017.4 "Blitzstrahl" #Ability { id: "FD6", source: "Jagd Doll" }
3029.1 "Kaltstrahl" #Ability { id: "FD4", source: "Jagd Doll" }
3029.5 "Explosion" #Ability { id: "FDC", source: "Bomb" }
3033.8 "Carpet Bomb 2" Ability { id: "FDA", source: "King Gobtank G-IV" }
3040.1 "Blitzstrahl" #Ability { id: "FD6", source: "Jagd Doll" }
3043.3 "Kaltstrahl" #Ability { id: "FD4", source: "Jagd Doll" }
3051.5 "Explosion" #Ability { id: "FDC", source: "Bomb" }
3062.6 "Blitzstrahl" #Ability { id: "FD6", source: "Jagd Doll" }
3065.8 "Kaltstrahl" #Ability { id: "FD4", source: "Jagd Doll" }
3080.7 "--Wave 8--" AddedCombatant { name: "Gordian Sniper" } window 1075,100
3080.7 "Sniper x3, Soldier (SW)"
3080.7 "Hardmind (N)"
3080.7 "Hardhelm (SE)"
3090.8 "Carpet Bomb 1" Ability { id: "FDA", source: "King Gobtank G-IV" }
3104.0 "Bodyhurt Breakblock" Ability { id: "FCB", source: "Gordian Hardhelm" }
3104.0 "Brainhurt Breakblock" Ability { id: "FCC", source: "Gordian Hardmind" }
3111.0 "Explosion" #Ability { id: "FDC", source: "Bomb" }
3113.9 "Carpet Bomb 2" Ability { id: "FDA", source: "King Gobtank G-IV" }
3134.2 "Explosion" #Ability { id: "FDC", source: "Bomb" }
4000.0 "--Wave 9--" AddedCombatant { name: "Magitek Gobwidow G-IX" } window 1900,0
4000.0 "Gobwidow (NW)"
4000.0 "Gobwidow, Jagd Doll (SW)"
4000.0 "Gobwalker (NE)"
4000.0 "Sniper x2, Soldier x2 (SE)"
4014.4 "--sync--" #Ability { id: "1413", source: "Magitek Gobwidow G-IX" }
4016.3 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" }
4019.4 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4022.1 "Boomcannon" #Ability { id: "FD8", source: "Magitek Gobwidow G-IX" }
4027.6 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4038.8 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" }
4041.9 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4042.6 "--sync--" #Ability { id: "1413", source: "Magitek Gobwidow G-IX" }
4050.1 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4050.3 "Boomcannon" #Ability { id: "FD8", source: "Magitek Gobwidow G-IX" }
4061.3 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" }
4064.4 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4070.8 "--sync--" #Ability { id: "1413", source: "Magitek Gobwidow G-IX" }
4072.6 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4078.5 "Boomcannon" #Ability { id: "FD8", source: "Magitek Gobwidow G-IX" }
4083.8 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" }
4086.9 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4095.1 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4099.0 "--sync--" #Ability { id: "1413", source: "Magitek Gobwidow G-IX" }
4106.3 "Blitzstrahl" Ability { id: "FD6", source: "Jagd Doll" }
4106.7 "Boomcannon" #Ability { id: "FD8", source: "Magitek Gobwidow G-IX" }
4109.4 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4117.6 "Kaltstrahl" Ability { id: "FD4", source: "Jagd Doll" }
4127.2 "--sync--" #Ability { id: "1413", source: "Magitek Gobwidow G-IX" }
4134.9 "Boomcannon" #Ability { id: "FD8", source: "Magitek Gobwidow G-IX" }
5000.0 "--sync--" AddedCombatant { name: "Giant Bomb" } window 5000,0
5010.0 "Massive Explosion Enrage" Ability { id: "FDD", source: "Giant Bomb" }`);__add("03-hw/raid/a2s.ts",a2s_default);})();
