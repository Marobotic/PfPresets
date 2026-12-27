(()=>{var m=__shared["resources/conditions"],conditions_default=m.default,{}=m;var m2=__shared["resources/outputs"],outputs_default=m2.default,{}=m2;var m3=__shared["resources/responses"],responses_default=m3.default,{Responses,builtInResponseStr,severityList,severityMap,triggerFunctions,triggerOutputFunctions,triggerTextOutputFunctions}=m3;var m4=__shared["resources/zone_id"],zone_id_default=m4.default,{}=m4;var triggerSet={id:"EmanationExtreme",zoneId:zone_id_default.EmanationExtreme,timelineFile:"lakshmi-ex.txt",timelineTriggers:[{id:"LakshmiEx Path of Light",regex:/Path of Light/,beforeSeconds:5,response:Responses.tankCleave()}],triggers:[{id:"LakshmiEx Chanchala Gain",type:"StartsUsing",netRegex:{id:"2148",source:"Lakshmi",capture:!1},run:data=>data.chanchala=!0},{id:"LakshmiEx Chanchala Lose",type:"LosesEffect",netRegex:{target:"Lakshmi",effectId:"582",capture:!1},run:data=>data.chanchala=!1},{id:"LakshmiEx Pull of Light Tank",type:"StartsUsing",netRegex:{id:"215E",source:"Lakshmi"},response:Responses.tankBuster("info")},{id:"LakshmiEx Pull of Light Unexpected",type:"StartsUsing",netRegex:{id:"215E",source:"Lakshmi"},condition:data=>data.role!=="tank"&&data.role!=="healer",response:Responses.tankBuster("alarm")},{id:"LakshmiEx Divine Denial",type:"StartsUsing",netRegex:{id:"2149",source:"Lakshmi",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Vrill + Knockback",de:"Vril + Rückstoß",fr:"Vril + Poussée",ja:"エーテル + 完全なる拒絶",cn:"使用元气 + 击退",ko:"락슈미 에테르 + 넉백",tc:"使用元氣 + 擊退"}}},{id:"LakshmiEx Divine Desire",type:"StartsUsing",netRegex:{id:"214B",source:"Lakshmi",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Vrill + Be Outside",de:"Vril + Außen",fr:"Vril + Extérieur",ja:"エーテル + 完全なる誘引",cn:"使用元气 + 远离",ko:"락슈미 에테르 + 바깥으로",tc:"使用元氣 + 遠離"}}},{id:"LakshmiEx Divine Doubt",type:"StartsUsing",netRegex:{id:"214A",source:"Lakshmi",capture:!1},alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Vrill + Pair Up",de:"Vril + Pärchen bilden",fr:"Vril + Paire",ja:"エーテル + 完全なる惑乱",cn:"使用元气 + 分组互殴",ko:"락슈미 에테르 + 파트너끼리",tc:"使用元氣 + 分組互毆"}}},{id:"LakshmiEx Pall of Light",type:"HeadMarker",netRegex:{id:"003E"},alertText:(data,matches,output)=>{if(data.chanchala)return data.me===matches.target?output.vrillStackOnYou():output.vrillStack()},infoText:(data,matches,output)=>{if(!data.chanchala)return data.me===matches.target?output.stackOnYou():output.stack()},outputStrings:{stackOnYou:outputs_default.stackOnYou,stack:{en:"Stack",de:"Stack",fr:"Packez-vous",ja:"頭割り",cn:"分摊",ko:"쉐어",tc:"分攤"},vrillStackOnYou:{en:"Vrill + Stack on YOU",de:"Vril + Stack auf DIR",fr:"Vril + Package sur VOUS",ja:"自分に頭割り (エーテル)",cn:"使用元气 + 分摊点名",ko:"락슈미 에테르 + 쉐어징 대상자",tc:"使用元氣 + 分攤點名"},vrillStack:{en:"Vrill + Stack",de:"Vril + Stack",fr:"Vril + Packez-vous",ja:"エーテル と 頭割り",cn:"使用元气 + 分摊",ko:"락슈미 에테르 쉐어징",tc:"使用元氣 + 分攤"}}},{id:"LakshmiEx Stotram",type:"StartsUsing",netRegex:{id:"2147",source:"Lakshmi",capture:!1},condition:data=>data.chanchala,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Vrill for AOE",de:"Vril fuer Flaechenangriff",fr:"Vril pour AoE",ja:"ストトラム (エーテル)",cn:"使用元气 + AOE",ko:"락슈미 에테르 (광딜)",tc:"使用元氣 + AOE"}}},{id:"LakshmiEx Path of Light Marker",type:"HeadMarker",netRegex:{id:"000E"},condition:conditions_default.targetIsYou(),alarmText:(data,_matches,output)=>data.chanchala?output.vrillCleaveOnYou():output.cleaveOnYou(),outputStrings:{vrillCleaveOnYou:{en:"Vrill + Cleave on YOU",de:"Vril + Cleave auf DIR",fr:"Vril + Cleave sur VOUS",ja:"自分に波動 (エーテル)",cn:"使用元气 + 扇形死刑点名",ko:"락슈미 에테르 + 광역 탱버 대상자",tc:"使用元氣 + 扇形死刑點名"},cleaveOnYou:{en:"Cleave on YOU",de:"Cleave auf DIR",fr:"Cleave sur VOUS",ja:"自分に波動",cn:"扇形死刑点名",ko:"광역 탱버 대상자",tc:"扇形死刑點名"}}},{id:"LakshmiEx Hand of Grace",type:"HeadMarker",netRegex:{id:"006B"},condition:conditions_default.targetIsYou(),infoText:(data,_matches,output)=>data.chanchala?output.vrillCrossMarker():output.crossMarker(),outputStrings:{vrillCrossMarker:{en:"Vrill + Cross Marker",de:"Vril + Kreuz-Marker",fr:"Vril + Marqueur croix",ja:"自分に右手 (エーテル)",cn:"使用元气 + 十字点名",ko:"락슈미 에테르 + 십자 장판 징",tc:"使用元氣 + 十字點名"},crossMarker:{en:"Cross Marker",de:"Kreuz-Marker",fr:"Marqueur croix",ja:"自分に右手",cn:"十字点名",ko:"십자 장판 징",tc:"十字點名"}}},{id:"LakshmiEx Hand of Beauty",type:"HeadMarker",netRegex:{id:"006D"},condition:conditions_default.targetIsYou(),infoText:(data,_matches,output)=>data.chanchala?output.vrillFlowerMarker():output.flowerMarker(),outputStrings:{vrillFlowerMarker:{en:"Vrill + Flower Marker",de:"Vril + Blumen-Marker",fr:"Vril + Marqueur fleur",ja:"自分に左手 (エーテル)",cn:"使用元气 + 放圈点名",ko:"락슈미 에테르 + 원형 장판 징",tc:"使用元氣 + 放圈點名"},flowerMarker:{en:"Flower Marker",de:"Blumen-Marker",fr:"Marqueur fleur",ja:"自分に左手",cn:"放圈点名",ko:"원형 장판 징",tc:"放圈點名"}}},{id:"LakshmiEx Water III",type:"HeadMarker",netRegex:{id:"0017"},condition:conditions_default.targetIsYou(),suppressSeconds:1,alertText:(_data,_matches,output)=>output.text(),outputStrings:{text:{en:"Move Away",de:"Weg da",fr:"Éloignez-vous",ja:"離れる",cn:"远离人群",ko:"피하기",tc:"遠離人群"}}}],timelineReplace:[{locale:"en",replaceText:{"Blissful Arrow":"Blissful Arrow (cross)","Blissful Hammer":"Blissful Hammer (circle)","The Pall Of Light":"Pall Of Light (stack)","The Path Of Light":"Path Of Light (OT cleave)","The Pull Of Light":"Pull Of Light (MT buster)"}},{locale:"de",replaceSync:{"Dreaming Kshatriya":"verträumt(?:e|er|es|en) Kshatriya",Lakshmi:"Lakshmi"},replaceText:{"--chanchala end--":"--Chanchala endet--","\\(mid\\)":"(Mitte)","/dance":"/tanz","Alluring Arm":"Anziehender Arm","Blissful Spear":"Speer der Gnade",Chanchala:"Chanchala","Divine Denial":"Göttliche Leugnung","Divine Desire":"Göttliche Lockung","Divine Doubt":"Göttliche Bestürzung","Hand Of Beauty":"Hand der Schönheit","Hand Of Grace":"Hand der Anmut","Inner Demons":"Dämonen in dir",Stotram:"Stotram","The Pall Of Light":"Flut des Lichts","The Path Of Light":"Pfad des Lichts","The Pull Of Light":"Strom des Lichts",Vril:"Vril","Tail Slap":"Schwanzklapser","Blissful Arrow":"Heiliger Pfeil","Blissful Hammer":"Hammer der Gnade",Jagadishwari:"Jagadishwari","Alluring Embrace":"Lockende Umarmung"}},{locale:"fr",replaceSync:{"Dreaming Kshatriya":"kshatriya rêveuse",Lakshmi:"Lakshmi"},replaceText:{"--chanchala end--":"--fin de chanchala--","/dance":"/danse","\\(mid\\)":"(milieu)","Alluring Arm":"Bras séduisants","Blissful Spear":"Épieu béatifiant","(?<! )Chanchala":"Chanchala","Divine Denial":"Refus divin","Divine Desire":"Désir divin","Divine Doubt":"Doute divin","Hand Of Beauty":"Main de la beauté","Hand Of Grace":"Main de la grâce","Inner Demons":"Démons intérieurs",Stotram:"Stotram","The Pall Of Light":"Voile de lumière (package)","The Path Of Light":"Voie de lumière (OT cleave)","The Pull Of Light":"Flot de lumière (MT buster)",Vril:"Vril","Tail Slap":"Gifle caudale","Blissful Arrow":"Flèche béatifiante (croix)","Blissful Hammer":"Marteau béatifiant (cercle)",Jagadishwari:"Jagadishwari","Alluring Embrace":"Étreinte séduisante"}},{locale:"ja",replaceSync:{"Dreaming Kshatriya":"テンパード・クシャトリア",Lakshmi:"ラクシュミ"},replaceText:{"/dance":"/dance","\\(mid\\)":"(中央)","Alluring Arm":"魅惑の腕","Blissful Spear":"聖なる槍",Chanchala:"チャンチャラー","Divine Denial":"完全なる拒絶","Divine Desire":"完全なる誘引","Divine Doubt":"完全なる惑乱","Hand Of Beauty":"優美なる左手","Hand Of Grace":"優雅なる右手","Inner Demons":"イナーデーモン",Stotram:"ストトラム","The Pall Of Light":"光の瀑布","The Path Of Light":"光の波動","The Pull Of Light":"光の奔流",Vril:"ラクシュミエーテル","Tail Slap":"テールスラップ","Blissful Arrow":"聖なる矢","Blissful Hammer":"聖なる槌",Jagadishwari:"ジャガディッシュワリ","Alluring Embrace":"魅惑の抱擁"}},{locale:"cn",replaceSync:{"Dreaming Kshatriya":"梦寐的刹帝利",Lakshmi:"吉祥天女"},replaceText:{"--chanchala end--":"--反复无常结束--","\\(mid\\)":"(中)","\\(out\\)":"(外)","/dance":"/跳舞","Alluring Arm":"魅惑之臂","Blissful Spear":"圣枪","(?<!-)Chanchala":"反复无常","Divine Denial":"完全拒绝","Divine Desire":"完全引诱","Divine Doubt":"完全惑乱","Hand Of Beauty":"优美的左手","Hand Of Grace":"优雅的右手","Inner Demons":"心魔",Stotram:"赞歌","The Pall Of Light":"光之瀑布","The Path Of Light":"光之波动","The Pull Of Light":"光之奔流",Vril:"元气","Tail Slap":"尾部猛击","Blissful Arrow":"圣箭","Blissful Hammer":"圣锤",Jagadishwari:"至上天母","Alluring Embrace":"魅惑拥抱"}},{locale:"tc",replaceSync:{"Dreaming Kshatriya":"夢寐的剎帝利",Lakshmi:"吉祥天女"},replaceText:{"--chanchala end--":"--反覆無常結束--","\\(mid\\)":"(中)","\\(out\\)":"(外)","/dance":"/跳舞 (/dance)","Alluring Arm":"魅惑之臂","Blissful Spear":"聖槍","(?<!-)Chanchala":"反覆無常","Divine Denial":"完全拒絕","Divine Desire":"完全引誘","Divine Doubt":"完全惑亂","Hand Of Beauty":"優美的左手","Hand Of Grace":"優雅的右手","Inner Demons":"心魔",Stotram:"讚歌","The Pall Of Light":"光之瀑布","The Path Of Light":"光之波動","The Pull Of Light":"光之奔流",Vril:"元氣","Tail Slap":"尾部猛擊","Blissful Arrow":"聖箭","Blissful Hammer":"聖錘",Jagadishwari:"至上天母","Alluring Embrace":"魅惑擁抱"}},{locale:"ko",replaceSync:{"Dreaming Kshatriya":"신도화된 크샤트리아",Lakshmi:"락슈미"},replaceText:{"/dance":"/춤","Alluring Arm":"매혹적인 팔","Blissful Spear":"성스러운 창",Chanchala:"찬찰라","Divine Denial":"완전한 거절","Divine Desire":"완전한 유인","Divine Doubt":"완전한 혼란","Hand Of Beauty":"아름다운 왼손","Hand Of Grace":"우아한 오른손","Inner Demons":"내면의 악마",Stotram:"스토트람","The Pall Of Light":"빛의 폭포","The Path Of Light":"빛의 파동","The Pull Of Light":"빛의 급류",Vril:"락슈미 에테르","Tail Slap":"꼬리치기","Blissful Arrow":"성스러운 화살","Blissful Hammer":"성스러운 망치",Jagadishwari:"자가디슈와리","Alluring Embrace":"매혹적인 포옹"}}]},lakshmi_ex_default=triggerSet;__add("04-sb/trial/lakshmi-ex.txt",`hideall "--Reset--"
hideall "--sync--"
hideall "Alluring Arm"
0.0 "--sync--" InCombat { inGameCombat: "1" } window 0,1
4.0 "Vril" Ability { id: "2146", source: "Dreaming Kshatriya" } window 10,10
12.1 "Tail Slap" Ability { id: "258C", source: "Dreaming Kshatriya" }
16.0 "Stotram" Ability { id: "2147", source: "Lakshmi" }
16.9 "Inner Demons" Ability { id: "258D", source: "Dreaming Kshatriya" }
28.1 "Inner Demons" Ability { id: "258D", source: "Dreaming Kshatriya" }
29.0 "Tail Slap" Ability { id: "258C", source: "Dreaming Kshatriya" }
500.0 "Hand Of Grace" Ability { id: "214C", source: "Lakshmi" } window 500,0
507.2 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
514.2 "Blissful Arrow" Ability { id: "214F", source: "Lakshmi" }
514.8 "Blissful Spear" Ability { id: "2151", source: "Lakshmi" }
517.4 "Stotram" Ability { id: "2147", source: "Lakshmi" }
528.6 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
535.9 "The Path Of Light" Ability { id: "215A", source: "Lakshmi" }
546.0 "Alluring Arm" Ability { id: "214E", source: "Lakshmi" }
553.2 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
560.3 "Blissful Hammer" Ability { id: "21DC", source: "Lakshmi" }
563.4 "Stotram" Ability { id: "2147", source: "Lakshmi" }
570.6 "The Pall Of Light" Ability { id: "215C", source: "Lakshmi" }
579.8 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
588.0 "Chanchala #1" Ability { id: "2148", source: "Lakshmi" }
601.8 "Divine Denial" Ability { id: "2149", source: "Lakshmi" }
610.0 "Hand Of Beauty" Ability { id: "214D", source: "Lakshmi" }
617.2 "The Pull Of Light" Ability { id: "215F", source: "Lakshmi" }
624.2 "Blissful Hammer" Ability { id: "21DD", source: "Lakshmi" }
624.5 "The Path Of Light" Ability { id: "215B", source: "Lakshmi" }
637.8 "Divine Desire" Ability { id: "214B", source: "Lakshmi" }
639.9 "--chanchala end--"
650.1 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
662.5 "The Path Of Light" Ability { id: "215A", source: "Lakshmi" }
670.6 "Stotram" Ability { id: "2147", source: "Lakshmi" }
674.3 "--untargetable--"
679.9 "--targetable--"
2000.0 "Jagadishwari" Ability { id: "2342", source: "Lakshmi" } window 2000,0
2021.4 "/dance"
2021.4 "--sync--" Ability { id: "2159", source: "Lakshmi" }
2037.1 "Alluring Embrace" Ability { id: "2343", source: "Lakshmi" }
2041.5 "--targetable--"
2041.7 "--sync--" StartsUsing { id: "2148", source: "Lakshmi" } window 50,10
2044.7 "Chanchala #2" Ability { id: "2148", source: "Lakshmi" }
2058.5 "Divine Doubt" Ability { id: "214A", source: "Lakshmi" }
2073.9 "The Path Of Light" Ability { id: "215B", source: "Lakshmi" }
2084.0 "The Pull Of Light" Ability { id: "215F", source: "Lakshmi" }
2086.0 "--chanchala end--"
2109.5 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
2111.5 "Blissful Spear (Z)" Ability { id: "2166", source: "Lakshmi" }
2125.9 "The Path Of Light" Ability { id: "215A", source: "Lakshmi" }
2128.8 "Blissful Spear (mid)" Ability { id: "2156", source: "Lakshmi" }
2133.1 "The Pall Of Light" Ability { id: "215C", source: "Lakshmi" }
2144.3 "Alluring Arm" Ability { id: "214E", source: "Lakshmi" }
2151.5 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
2158.6 "Blissful Hammer" Ability { id: "21DC", source: "Lakshmi" }
2158.9 "The Path Of Light" Ability { id: "215A", source: "Lakshmi" }
2169.0 "Stotram" Ability { id: "2147", source: "Lakshmi" }
2180.3 "Chanchala #3" Ability { id: "2148", source: "Lakshmi" }
2195.6 "Divine Doubt" Ability { id: "214A", source: "Lakshmi" }
2210.8 "The Pall Of Light" Ability { id: "215D", source: "Lakshmi" }
2236.5 "Divine Desire" Ability { id: "214B", source: "Lakshmi" }
2238.2 "Blissful Spear (out)" Ability { id: "2154", source: "Lakshmi" }
2250.8 "The Pall Of Light" Ability { id: "215D", source: "Lakshmi" }
2251.8 "Blissful Spear (Z)" Ability { id: "2166", source: "Lakshmi" }
2264.0 "Stotram" Ability { id: "249D", source: "Lakshmi" }
2266.1 "--chanchala end--"
2275.3 "Alluring Arm" Ability { id: "214E", source: "Lakshmi" }
2282.5 "The Pall Of Light" Ability { id: "215C", source: "Lakshmi" }
2289.5 "Blissful Hammer" Ability { id: "21DC", source: "Lakshmi" }
2289.8 "The Path Of Light" Ability { id: "215A", source: "Lakshmi" }
2297.9 "Stotram" Ability { id: "2147", source: "Lakshmi" }
2308.1 "The Pull Of Light" Ability { id: "215E", source: "Lakshmi" }
2318.3 "Alluring Arm" Ability { id: "214E", source: "Lakshmi" }
2332.6 "Blissful Hammer" Ability { id: "21DD", source: "Lakshmi" }
2332.8 "Chanchala #4" Ability { id: "2148", source: "Lakshmi" }
2335.0 "--sync--" StartsUsing { id: "2560", source: "Lakshmi" } window 1000,1000
2350.0 "Divine Denial Enrage" Ability { id: "2560", source: "Lakshmi" }`);__add("04-sb/trial/lakshmi-ex.ts",lakshmi_ex_default);})();
