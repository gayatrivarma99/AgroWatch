import { useState, useEffect, useRef, useCallback } from "react";

/* ══════════════════════════════════════════════════
   TRANSLATIONS
══════════════════════════════════════════════════ */
const T = {
  en: {
    appName: "AgroWatch", subtitle: "Pest Spread Modelling System",
    farmerMode: "Farmer Mode", expertMode: "Expert Mode",
    simulating: "SIMULATING", paused: "PAUSED", step: "Step",
    tabs: ["Simulation", "Model Info", "Event Log"],
    fieldStats: "Field Statistics", healthy: "Healthy", infected: "Infected",
    dead: "Dead", barriers: "Barriers", riskLevel: "Risk Level",
    compromised: "% compromised", safe: "Safe", critical: "Critical",
    wind: "Wind Direction", environment: "Environment", humidity: "Humidity",
    cropDensity: "Crop Density", spreadRate: "Spread Rate",
    paint: "PAINT MODE", infect: "Infect", barrier: "Barrier", restore: "Restore",
    heatmapOn: "Heatmap ON", heatmapOff: "Heatmap OFF",
    run: "RUN", pause: "PAUSE", stepBtn: "STEP", reset: "RESET",
    healthyCrop: "Healthy crop", newlyInfected: "Newly infected",
    activelySpread: "Actively spreading", deadLost: "Dead / lost", barrierLbl: "Barrier",
    timeline: "Infection Timeline", startSim: "Start simulation to record data",
    riskZones: "Risk Heatmap Zones", quickGuide: "Quick Guide",
    guide: ["Click/drag grid to plant pest outbreaks","Set wind direction using compass",
      "Adjust humidity, density & spread rate","Press RUN to start simulation",
      "Draw barriers to block spread","Check Event Log for audit trail"],
    modelInfo: "Cellular Automata Model",
    deliverables: "Hackathon Deliverables ✅",
    eventLog: "Spread Event Log", eventsRecorded: "events recorded",
    noEvents: "No events recorded yet.\nStart the simulation to generate data.",
    logEntry: (s,n,w,h,d)=>`[Step ${String(s).padStart(4,"0")}]  +${n} cells infected  |  Wind: ${w}  |  Humidity: ${h}%  |  Density: ${d}%`,
    risks:[
      {lv:"SAFE",range:"0–5%",desc:"No intervention needed"},
      {lv:"LOW",range:"5–15%",desc:"Monitor field closely"},
      {lv:"MODERATE",range:"15–35%",desc:"Apply targeted pesticide"},
      {lv:"HIGH",range:"35–60%",desc:"Emergency response required"},
      {lv:"CRITICAL",range:">60%",desc:"Crop loss imminent"},
    ],
    riskLabels:{SAFE:"SAFE",LOW:"LOW",MODERATE:"MODERATE",HIGH:"HIGH",CRITICAL:"CRITICAL"},
    windLabel:(l)=>`${l} Wind`,
    modelSections:[
      {title:"Grid Architecture",rows:[["Grid size","45×45 cells"],["Neighbourhood","Moore 8-cell"],["Cell states","Healthy·Infected·Active·Dead·Barrier"],["Infection age","5 steps→Active, 10→Dead"]]},
      {title:"Spread Model",rows:[["Formula","P = rate×humidity×density"],["Wind boost","+22% in wind dir"],["Max prob","97% per step"],["Type","Stochastic Monte-Carlo"]]},
      {title:"Environment",rows:[["Humidity","Scales spread probability"],["Crop density","Scales host availability"],["Spread rate","Pest aggressiveness"],["Wind","8-compass anisotropic bias"]]},
      {title:"Visualisation",rows:[["Heatmap","5-tier live risk colour"],["Timeline","Infection+death chart"],["Risk meter","5-level gauge"],["Event log","Per-step audit trail"]]},
    ],
    delivList:[
      ["Working pest spread prototype","Functional 45×45 CA grid"],
      ["Grid-based farmland model","Each cell = one crop plot"],
      ["Spread evolution over time","Animated step counter"],
      ["Risk heatmap zones","5-tier colour-coded map"],
      ["Initial infection logic","Click/drag outbreaks"],
      ["Environmental simulation","Wind·Humidity·Density sliders"],
      ["Spread probability model","Stochastic Moore-neighbourhood CA"],
      ["Risk classification","Safe→Low→Moderate→High→Critical"],
      ["Barrier/firebreak tool","Barrier paint mode"],
      ["Model explanation","Model Info tab"],
    ],
    // FARMER MODE
    farmerTitle:"🌾 Your Field Status",
    farmerSafe:"Your field is SAFE right now. No pests detected.",
    farmerLow:"⚠️ A few pests spotted! Keep watching your field.",
    farmerMod:"🚨 Pests spreading! Spray pesticide soon.",
    farmerHigh:"🔴 DANGER! Pests spreading fast. Spray NOW!",
    farmerCrit:"☠️ EMERGENCY! Most of your field is infected. Call agriculture officer immediately!",
    farmerHealthy:"Healthy Plants",farmerInfected:"Infected Plants",farmerDead:"Lost Plants",
    farmerWindLabel:"Wind blowing towards",
    farmerHumidity:"Rain / Moisture level",farmerDensity:"How dense your crops are",farmerSpread:"How fast pests move",
    farmerLow2:"Low",farmerMed:"Medium",farmerHigh2:"High",
    farmerPaintTitle:"What do you want to do?",
    farmerPaintInfect:"🦗 Mark pest area",farmerPaintBarrier:"🚧 Add firebreak",farmerPaintRestore:"🌱 Mark healthy",
    farmerRun:"▶ Start",farmerPause:"⏸ Stop",farmerStep:"Next Step",farmerReset:"Start Fresh",
    farmerGuideTitle:"How to use this app",
    farmerGuide:[
      "👆 Tap on your field where you saw pests",
      "🌬️ Set which direction wind is blowing",
      "▶ Press START to see how pests will spread",
      "🚧 Tap FIREBREAK to block pest paths",
      "📱 Share the WhatsApp alert with your family",
    ],
    farmerAlertTitle:"📱 Send Alert",
    farmerAlertBtn:"Share on WhatsApp",
    farmerAlertMsg:(risk,infPct,step)=>
      `🌾 *AgroWatch Field Alert*\n\nStatus: *${risk}*\n${infPct.toFixed(0)}% of field affected (Step ${step})\n\n${
        infPct<5?"✅ Your field is safe! No action needed.":
        infPct<15?"⚠️ Watch your field carefully. Pests spotted.":
        infPct<35?"🚨 Spray pesticide on infected areas soon!":
        infPct<60?"🔴 URGENT: Spray entire field immediately!":
        "☠️ EMERGENCY: Call agriculture officer now! Most crops at risk."
      }\n\n_Sent via AgroWatch Pest Simulator_`,
    voiceMsg:(risk,infPct)=>
      infPct<5?"Your field is safe. No pests detected.":
      infPct<15?"Warning. A few pests spotted in your field. Please monitor closely.":
      infPct<35?"Alert. Pests are spreading. Please spray pesticide soon.":
      infPct<60?"Danger! Pests spreading fast. Spray your field immediately!":
      "Emergency! Most of your field is infected. Call the agriculture officer immediately!",
    timeToTitle:"Time to Spread",
    timeToCritical:"Steps to Critical (60%)",
    timeToComplete:"Steps to Complete (100%)",
    timeNotReached:"Not reached yet",
    stepsUnit:"steps",
  },
  hi: {
    appName:"एग्रोवॉच",subtitle:"कीट प्रसार मॉडलिंग प्रणाली",
    farmerMode:"किसान मोड",expertMode:"विशेषज्ञ मोड",
    simulating:"सिमुलेशन चल रहा है",paused:"रुका हुआ",step:"चरण",
    tabs:["सिमुलेशन","मॉडल जानकारी","घटना लॉग"],
    fieldStats:"खेत की स्थिति",healthy:"स्वस्थ",infected:"संक्रमित",
    dead:"मृत",barriers:"अवरोध",riskLevel:"जोखिम स्तर",
    compromised:"% प्रभावित",safe:"सुरक्षित",critical:"गंभीर",
    wind:"हवा की दिशा",environment:"पर्यावरण",humidity:"नमी",
    cropDensity:"फसल घनत्व",spreadRate:"प्रसार दर",
    paint:"पेंट मोड",infect:"संक्रमित करें",barrier:"अवरोध",restore:"पुनर्स्थापित",
    heatmapOn:"हीटमैप चालू",heatmapOff:"हीटमैप बंद",
    run:"चलाएं",pause:"रोकें",stepBtn:"चरण",reset:"रीसेट",
    healthyCrop:"स्वस्थ फसल",newlyInfected:"नया संक्रमण",
    activelySpread:"सक्रिय प्रसार",deadLost:"मृत/नष्ट",barrierLbl:"अवरोध",
    timeline:"संक्रमण समयरेखा",startSim:"डेटा के लिए सिमुलेशन शुरू करें",
    riskZones:"जोखिम हीटमैप क्षेत्र",quickGuide:"त्वरित मार्गदर्शिका",
    guide:["कीट लगाने के लिए ग्रिड पर क्लिक करें","कम्पास से हवा की दिशा सेट करें",
      "नमी, घनत्व और दर समायोजित करें","CA सिमुलेशन के लिए चलाएं दबाएं",
      "प्रसार रोकने के लिए अवरोध बनाएं","घटना लॉग टैब देखें"],
    modelInfo:"सेलुलर ऑटोमेटा मॉडल",deliverables:"हैकाथॉन डिलीवरेबल्स ✅",
    eventLog:"घटना लॉग",eventsRecorded:"घटनाएं दर्ज",
    noEvents:"अभी तक कोई घटना नहीं।\nसिमुलेशन शुरू करें।",
    logEntry:(s,n,w,h,d)=>`[चरण ${String(s).padStart(4,"0")}]  +${n} कोशिकाएं संक्रमित  |  हवा: ${w}  |  नमी: ${h}%  |  घनत्व: ${d}%`,
    risks:[
      {lv:"न्यूनतम",range:"0–5%",desc:"कोई हस्तक्षेप आवश्यक नहीं"},
      {lv:"कम",range:"5–15%",desc:"खेत की निगरानी करें"},
      {lv:"मध्यम",range:"15–35%",desc:"कीटनाशक का उपयोग करें"},
      {lv:"उच्च",range:"35–60%",desc:"आपातकालीन प्रतिक्रिया आवश्यक"},
      {lv:"गंभीर",range:">60%",desc:"फसल हानि आसन्न"},
    ],
    riskLabels:{SAFE:"सुरक्षित",LOW:"कम",MODERATE:"मध्यम",HIGH:"उच्च",CRITICAL:"गंभीर"},
    windLabel:(l)=>`${l} हवा`,
    modelSections:[
      {title:"ग्रिड संरचना",rows:[["ग्रिड आकार","45×45 कोशिकाएं"],["पड़ोस","मूर 8-कोशिका"],["अवस्थाएं","स्वस्थ·संक्रमित·सक्रिय·मृत"],["आयु","5→सक्रिय, 10→मृत"]]},
      {title:"प्रसार मॉडल",rows:[["सूत्र","P=दर×नमी×घनत्व"],["+हवा","+22%"],["+अधिकतम","97%"],["प्रकार","स्टोकास्टिक"]]},
      {title:"पर्यावरण",rows:[["नमी","प्रसार प्रभाव"],["घनत्व","परपोषी लभ्यता"],["दर","कीट आक्रामकता"],["हवा","8-कम्पास"]]},
      {title:"दृश्यीकरण",rows:[["हीटमैप","5-स्तरीय रंग"],["समयरेखा","संक्रमण चार्ट"],["जोखिम","5-स्तर"],["लॉग","प्रति-चरण"]]},
    ],
    delivList:[
      ["कार्यशील सिमुलेशन","45×45 CA ग्रिड"],["खेत मॉडल","प्रत्येक कोशिका=भूखंड"],
      ["समय चरण","एनिमेटेड काउंटर"],["हीटमैप","5-स्तरीय मानचित्र"],
      ["संक्रमण तर्क","क्लिक/ड्रैग"],["पर्यावरण","हवा·नमी·घनत्व"],
      ["प्रसार मॉडल","स्टोकास्टिक CA"],["वर्गीकरण","न्यूनतम→गंभीर"],
      ["अवरोध तंत्र","पेंट मोड"],["मॉडल स्पष्टीकरण","मॉडल टैब"],
    ],
    farmerTitle:"🌾 आपके खेत की स्थिति",
    farmerSafe:"आपका खेत अभी सुरक्षित है। कोई कीट नहीं।",
    farmerLow:"⚠️ कुछ कीट दिखे! खेत पर नजर रखें।",
    farmerMod:"🚨 कीट फैल रहे हैं! जल्दी कीटनाशक छिड़कें।",
    farmerHigh:"🔴 खतरा! कीट तेजी से फैल रहे हैं। अभी छिड़काव करें!",
    farmerCrit:"☠️ आपातकाल! खेत का बड़ा हिस्सा संक्रमित। कृषि अधिकारी को तुरंत बुलाएं!",
    farmerHealthy:"स्वस्थ पौधे",farmerInfected:"संक्रमित पौधे",farmerDead:"नष्ट पौधे",
    farmerWindLabel:"हवा जा रही है",farmerHumidity:"बारिश/नमी स्तर",
    farmerDensity:"फसल कितनी घनी है",farmerSpread:"कीट कितनी तेजी से चलते हैं",
    farmerLow2:"कम",farmerMed:"मध्यम",farmerHigh2:"अधिक",
    farmerPaintTitle:"आप क्या करना चाहते हैं?",
    farmerPaintInfect:"🦗 कीट क्षेत्र चिह्नित करें",farmerPaintBarrier:"🚧 अग्निरोधक जोड़ें",farmerPaintRestore:"🌱 स्वस्थ चिह्नित करें",
    farmerRun:"▶ शुरू करें",farmerPause:"⏸ रोकें",farmerStep:"अगला चरण",farmerReset:"नया शुरू",
    farmerGuideTitle:"इस ऐप का उपयोग कैसे करें",
    farmerGuide:[
      "👆 खेत पर वहां टैप करें जहां कीट दिखे",
      "🌬️ हवा की दिशा सेट करें",
      "▶ शुरू करें दबाएं यह देखने के लिए कि कीट कैसे फैलेंगे",
      "🚧 अग्निरोधक से कीट का रास्ता रोकें",
      "📱 परिवार को WhatsApp अलर्ट भेजें",
    ],
    farmerAlertTitle:"📱 अलर्ट भेजें",
    farmerAlertBtn:"WhatsApp पर भेजें",
    farmerAlertMsg:(risk,infPct,step)=>
      `🌾 *एग्रोवॉच खेत अलर्ट*\n\nस्थिति: *${risk}*\n${infPct.toFixed(0)}% खेत प्रभावित (चरण ${step})\n\n${
        infPct<5?"✅ आपका खेत सुरक्षित है!":
        infPct<15?"⚠️ खेत पर ध्यान दें। कुछ कीट दिखे।":
        infPct<35?"🚨 जल्दी कीटनाशक छिड़कें!":
        infPct<60?"🔴 तुरंत पूरे खेत में छिड़काव करें!":
        "☠️ आपातकाल: अभी कृषि अधिकारी को बुलाएं!"
      }\n\n_AgroWatch द्वारा भेजा गया_`,
voiceMsg:(risk,infPct)=>
      infPct<5?"आपका खेत सुरक्षित है। कोई कीट नहीं।":
      infPct<15?"चेतावनी। खेत में कुछ कीट दिखे हैं। ध्यान से देखें।":
      infPct<35?"सावधान। कीट फैल रहे हैं। जल्दी कीटनाशक छिड़कें।":
      infPct<60?"खतरा! कीट तेजी से फैल रहे हैं। अभी छिड़काव करें!":
      "आपातकाल! खेत का बड़ा हिस्सा संक्रमित है। कृषि अधिकारी को तुरंत बुलाएं!",
    timeToTitle:"फैलाव का समय",
    timeToCritical:"गंभीर (60%) तक चरण",
    timeToComplete:"पूर्ण (100%) तक चरण",
    timeNotReached:"अभी तक नहीं पहुंचा",
    stepsUnit:"चरण",
  },
  te: {
    appName:"అగ్రోవాచ్",subtitle:"తెగులు వ్యాప్తి నమూనా వ్యవస్థ",
    farmerMode:"రైతు మోడ్",expertMode:"నిపుణుడి మోడ్",
    simulating:"సిమ్యులేషన్ నడుస్తోంది",paused:"ఆపివేయబడింది",step:"దశ",
    tabs:["సిమ్యులేషన్","మోడల్ సమాచారం","సంఘటన లాగ్"],
    fieldStats:"పొలం గణాంకాలు",healthy:"ఆరోగ్యకరమైన",infected:"సోకింది",
    dead:"మృతమైన",barriers:"అడ్డంకులు",riskLevel:"ప్రమాద స్థాయి",
    compromised:"% ప్రభావితం",safe:"సురక్షితం",critical:"విషమం",
    wind:"గాలి దిశ",environment:"పర్యావరణం",humidity:"తేమ",
    cropDensity:"పంట సాంద్రత",spreadRate:"వ్యాప్తి రేటు",
    paint:"పెయింట్ మోడ్",infect:"సోకించు",barrier:"అడ్డంకి",restore:"పునరుద్ధరించు",
    heatmapOn:"హీట్‌మ్యాప్ ఆన్",heatmapOff:"హీట్‌మ్యాప్ ఆఫ్",
    run:"నడుపు",pause:"ఆపు",stepBtn:"దశ",reset:"రీసెట్",
    healthyCrop:"ఆరోగ్యకరమైన పంట",newlyInfected:"కొత్తగా సోకింది",
    activelySpread:"చురుకుగా వ్యాపిస్తోంది",deadLost:"మృతమైన/నష్టపోయిన",barrierLbl:"అడ్డంకి",
    timeline:"సంక్రమణ కాలరేఖ",startSim:"డేటా నమోదు చేయడానికి సిమ్యులేషన్ ప్రారంభించండి",
    riskZones:"ప్రమాద హీట్‌మ్యాప్ జోన్లు",quickGuide:"శీఘ్ర మార్గదర్శి",
    guide:["తెగులు నాటడానికి గ్రిడ్‌పై క్లిక్ చేయండి","కంపాస్‌తో గాలి దిశ సెట్ చేయండి",
      "తేమ, సాంద్రత & రేటు సర్దుబాటు చేయండి","CA సిమ్యులేషన్‌కు నడుపు నొక్కండి",
      "వ్యాప్తిని నిరోధించడానికి అడ్డంకులు గీయండి","సంఘటన లాగ్ ట్యాబ్ చూడండి"],
    modelInfo:"సెల్యులార్ ఆటోమేటా మోడల్",deliverables:"హ్యాకథాన్ డెలివరబుల్స్ ✅",
    eventLog:"సంఘటన లాగ్",eventsRecorded:"సంఘటనలు నమోదయ్యాయి",
    noEvents:"ఇంకా సంఘటనలు లేవు.\nసిమ్యులేషన్ ప్రారంభించండి.",
    logEntry:(s,n,w,h,d)=>`[దశ ${String(s).padStart(4,"0")}]  +${n} కణాలు సోకాయి  |  గాలి: ${w}  |  తేమ: ${h}%  |  సాంద్రత: ${d}%`,
    risks:[
      {lv:"కనిష్టం",range:"0–5%",desc:"జోక్యం అవసరం లేదు"},
      {lv:"తక్కువ",range:"5–15%",desc:"పొలాన్ని పరిశీలించండి"},
      {lv:"మధ్యస్థం",range:"15–35%",desc:"పురుగుమందు వాడండి"},
      {lv:"అధికం",range:"35–60%",desc:"అత్యవసర స్పందన అవసరం"},
      {lv:"విషమం",range:">60%",desc:"పంట నష్టం ముంచుకొస్తోంది"},
    ],
    riskLabels:{SAFE:"సురక్షితం",LOW:"తక్కువ",MODERATE:"మధ్యస్థం",HIGH:"అధికం",CRITICAL:"విషమం"},
    windLabel:(l)=>`${l} గాలి`,
    modelSections:[
      {title:"గ్రిడ్ నిర్మాణం",rows:[["గ్రిడ్ పరిమాణం","45×45 కణాలు"],["పొరుగు","మూర్ 8-కణం"],["స్థితులు","ఆరోగ్యకరమైన·సోకింది·చురుకైన·మృతమైన"],["వయస్సు","5→చురుకైన, 10→మృతమైన"]]},
      {title:"వ్యాప్తి మోడల్",rows:[["సూత్రం","P=రేటు×తేమ×సాంద్రత"],["గాలి","+22%"],["గరిష్టం","97%"],["రకం","స్టోకాస్టిక్"]]},
      {title:"పర్యావరణం",rows:[["తేమ","వ్యాప్తి ప్రభావం"],["సాంద్రత","హోస్ట్ లభ్యత"],["రేటు","తెగులు దూకుడు"],["గాలి","8-కంపాస్"]]},
      {title:"దృశ్యీకరణ",rows:[["హీట్‌మ్యాప్","5-స్థాయి రంగు"],["కాలరేఖ","సంక్రమణ చార్ట్"],["ప్రమాదం","5-స్థాయి"],["లాగ్","ప్రతి-దశ"]]},
    ],
    delivList:[
      ["పని చేసే సిమ్యులేషన్","45×45 CA గ్రిడ్"],["పొలం మోడల్","ప్రతి కణం=ప్లాట్"],
      ["దశలలో వ్యాప్తి","యానిమేటెడ్ కౌంటర్"],["హీట్‌మ్యాప్","5-స్థాయి మ్యాప్"],
      ["సంక్రమణ తర్కం","క్లిక్/డ్రాగ్"],["పర్యావరణం","గాలి·తేమ·సాంద్రత"],
      ["వ్యాప్తి మోడల్","స్టోకాస్టిక్ CA"],["వర్గీకరణ","కనిష్టం→విషమం"],
      ["అడ్డంకి సాధనం","పెయింట్ మోడ్"],["వివరణ","మోడల్ ట్యాబ్"],
    ],
    farmerTitle:"🌾 మీ పొలం స్థితి",
    farmerSafe:"మీ పొలం ఇప్పుడు సురక్షితంగా ఉంది. తెగుళ్ళు లేవు.",
    farmerLow:"⚠️ కొన్ని తెగుళ్ళు కనిపించాయి! పొలాన్ని జాగ్రత్తగా చూడండి.",
    farmerMod:"🚨 తెగుళ్ళు వ్యాపిస్తున్నాయి! త్వరగా పురుగుమందు చల్లండి.",
    farmerHigh:"🔴 ప్రమాదం! తెగుళ్ళు వేగంగా వ్యాపిస్తున్నాయి. ఇప్పుడే చల్లండి!",
    farmerCrit:"☠️ అత్యవసరం! పొలంలో చాలా భాగం సోకింది. వెంటనే వ్యవసాయ అధికారిని పిలవండి!",
    farmerHealthy:"ఆరోగ్యకరమైన మొక్కలు",farmerInfected:"సోకిన మొక్కలు",farmerDead:"నష్టపోయిన మొక్కలు",
    farmerWindLabel:"గాలి వీస్తోంది",farmerHumidity:"వర్షం/తేమ స్థాయి",
    farmerDensity:"పంట ఎంత దట్టంగా ఉంది",farmerSpread:"తెగుళ్ళు ఎంత వేగంగా కదులుతాయి",
    farmerLow2:"తక్కువ",farmerMed:"మధ్యస్థం",farmerHigh2:"అధికం",
    farmerPaintTitle:"మీరు ఏమి చేయాలనుకుంటున్నారు?",
    farmerPaintInfect:"🦗 తెగులు ప్రాంతాన్ని గుర్తించండి",farmerPaintBarrier:"🚧 అగ్నిబాధ విరామం జోడించండి",farmerPaintRestore:"🌱 ఆరోగ్యకరంగా గుర్తించండి",
    farmerRun:"▶ ప్రారంభించు",farmerPause:"⏸ ఆపు",farmerStep:"తదుపరి దశ",farmerReset:"కొత్తగా ప్రారంభించు",
    farmerGuideTitle:"ఈ యాప్‌ను ఎలా ఉపయోగించాలి",
    farmerGuide:[
      "👆 తెగులు కనిపించిన చోట పొలంపై నొక్కండి",
      "🌬️ గాలి ఏ దిశలో వీస్తోందో సెట్ చేయండి",
      "▶ తెగుళ్ళు ఎలా వ్యాపిస్తాయో చూడడానికి ప్రారంభించు నొక్కండి",
      "🚧 తెగులు మార్గాలను అడ్డుకోండి",
      "📱 కుటుంబానికి WhatsApp అలర్ట్ పంపండి",
    ],
    farmerAlertTitle:"📱 అలర్ట్ పంపండి",
    farmerAlertBtn:"WhatsApp లో పంపండి",
    farmerAlertMsg:(risk,infPct,step)=>
      `🌾 *అగ్రోవాచ్ పొలం అలర్ట్*\n\nస్థితి: *${risk}*\n${infPct.toFixed(0)}% పొలం ప్రభావితం (దశ ${step})\n\n${
        infPct<5?"✅ మీ పొలం సురక్షితంగా ఉంది!":
        infPct<15?"⚠️ పొలాన్ని జాగ్రత్తగా చూడండి.":
        infPct<35?"🚨 త్వరగా పురుగుమందు చల్లండి!":
        infPct<60?"🔴 వెంటనే మొత్తం పొలంలో చల్లండి!":
        "☠️ అత్యవసరం: వ్యవసాయ అధికారిని పిలవండి!"
      }\n\n_అగ్రోవాచ్ ద్వారా పంపబడింది_`,
    voiceMsg:(risk,infPct)=>
      infPct<5?"మీ పొలం సురక్షితంగా ఉంది. తెగుళ్ళు లేవు.":
      infPct<15?"హెచ్చరిక. పొలంలో కొన్ని తెగుళ్ళు కనిపించాయి. జాగ్రత్తగా చూడండి.":
      infPct<35?"అప్రమత్తం. తెగుళ్ళు వ్యాపిస్తున్నాయి. త్వరగా పురుగుమందు చల్లండి.":
      infPct<60?"ప్రమాదం! తెగుళ్ళు వేగంగా వ్యాపిస్తున్నాయి. ఇప్పుడే చల్లండి!":
      "అత్యవసరం! పొలంలో చాలా భాగం సోకింది. వ్యవసాయ అధికారిని వెంటనే పిలవండి!",
    timeToTitle:"వ్యాప్తి సమయం",
    timeToCritical:"విషమ (60%) వరకు దశలు",
    timeToComplete:"పూర్తి (100%) వరకు దశలు",
    timeNotReached:"ఇంకా చేరుకోలేదు",
    stepsUnit:"దశలు",
  },
};

/* ══════════════════════════════════════════════════
   SIMULATION CONSTANTS
══════════════════════════════════════════════════ */
const GRID=45,CS=12;
const S={EMPTY:0,HEALTHY:1,INFECTED:2,ACTIVE:3,DEAD:4};
const WIND_DIRS=[
  {label:"N",dx:0,dy:-1},{label:"NE",dx:1,dy:-1},{label:"E",dx:1,dy:0},{label:"SE",dx:1,dy:1},
  {label:"S",dx:0,dy:1},{label:"SW",dx:-1,dy:1},{label:"W",dx:-1,dy:0},{label:"NW",dx:-1,dy:-1},
];
const COMPASS=[[7,0,1],[6,-1,2],[5,4,3]];
const ARROWS=["↑","↗","→","↘","↓","↙","←","↖"];

function mkGrid(){return Array.from({length:GRID},()=>Array.from({length:GRID},()=>({state:S.HEALTHY,age:0,intensity:0})));}
function cellColor(c){
  switch(c.state){
    case S.EMPTY:   return"#e0e7ff";
    case S.HEALTHY: return`hsl(${142-c.intensity*20},${55+c.intensity*20}%,${62-c.intensity*10}%)`;
    case S.INFECTED:return`hsl(38,${85+c.age*2}%,${65-c.age*4}%)`;
    case S.ACTIVE:  return`hsl(16,90%,${60-c.age*3}%)`;
    case S.DEAD:    return`hsl(220,12%,75%)`;
    default:        return"#e0e7ff";
  }
}
function computeStats(g){
  let healthy=0,infected=0,active=0,dead=0,empty=0;
  for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++){
    const s=g[y][x].state;
    if(s===S.HEALTHY)healthy++;else if(s===S.INFECTED)infected++;
    else if(s===S.ACTIVE)active++;else if(s===S.DEAD)dead++;else empty++;
  }
  return{healthy,infected,active,dead,empty};
}

/* slider label helper */
function sliderLabel(val,t){return val<0.4?t.farmerLow2:val<0.7?t.farmerMed:t.farmerHigh2;}

/* ══════════════════════════════════════════════════
   APP
══════════════════════════════════════════════════ */
export default function App(){
  const[lang,setLang]=useState("en");
  const[farmerMode,setFarmerMode]=useState(false);
  const[grid,setGrid]=useState(mkGrid);
  const[running,setRunning]=useState(false);
  const[step,setStep]=useState(0);
  const[stats,setStats]=useState(()=>computeStats(mkGrid()));
  const[history,setHistory]=useState([]);
  const[windDir,setWindDir]=useState(0);
  const[humidity,setHumidity]=useState(0.55);
  const[density,setDensity]=useState(0.75);
  const[spreadRate,setSpreadRate]=useState(0.38);
  const[painting,setPainting]=useState(false);
  const[paintMode,setPaintMode]=useState("infect");
  const[showHeat,setShowHeat]=useState(true);
  const[tab,setTab]=useState(0);
  const[whatsappMsg,setWhatsappMsg]=useState("");
  const[showWA,setShowWA]=useState(false);
  const[lastVoiceRisk,setLastVoiceRisk]=useState("");
  const[criticalStep,setCriticalStep]=useState(null);
  const[completeStep,setCompleteStep]=useState(null);

  const canvasRef=useRef(null);
  const intervalRef=useRef(null);
  const logRef=useRef([]);
  const stepRef=useRef(0);
  const t=T[lang];

  /* derived */
  const total=GRID*GRID-stats.empty;
  const affectedPct=total>0?((stats.infected+stats.active+stats.dead)/total*100):0;
  const deadPct=total>0?(stats.dead/total*100):0;
  const riskKey=affectedPct<5?"SAFE":affectedPct<15?"LOW":affectedPct<35?"MODERATE":affectedPct<60?"HIGH":"CRITICAL";
  const riskLabel=t.riskLabels[riskKey];
  const riskHue=affectedPct<5?142:affectedPct<15?100:affectedPct<35?38:affectedPct<60?20:0;
  const riskCol=`hsl(${riskHue},70%,48%)`;
  const riskBg=`hsl(${riskHue},80%,95%)`;
  const farmerMsg=affectedPct<5?t.farmerSafe:affectedPct<15?t.farmerLow:affectedPct<35?t.farmerMod:affectedPct<60?t.farmerHigh:t.farmerCrit;

  /* ── Draw ── */
  const draw=useCallback((g)=>{
    const cv=canvasRef.current;if(!cv)return;
    const ctx=cv.getContext("2d");
    for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++){
      ctx.fillStyle=cellColor(g[y][x]);
      ctx.beginPath();ctx.roundRect(x*CS+1,y*CS+1,CS-2,CS-2,2);ctx.fill();
    }
  },[]);
  useEffect(()=>{draw(grid);},[grid,draw]);

  /* ── Voice alert ── */
  const speakAlert=useCallback((risk,pct)=>{
    if(!window.speechSynthesis)return;
    if(risk===lastVoiceRisk)return;
    setLastVoiceRisk(risk);
    window.speechSynthesis.cancel();
    const utt=new SpeechSynthesisUtterance(t.voiceMsg(risk,pct));
    utt.lang=lang==="hi"?"hi-IN":lang==="te"?"te-IN":"en-IN";
    utt.rate=0.9;utt.pitch=1;
    window.speechSynthesis.speak(utt);
  },[lang,t,lastVoiceRisk]);

  /* ── Step ── */
  const doStep=useCallback((g,sn)=>{
    const wind=WIND_DIRS[windDir];
    const next=g.map(r=>r.map(c=>({...c})));
    let newInf=0;
    for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++){
      const cell=g[y][x];
      if(cell.state!==S.INFECTED&&cell.state!==S.ACTIVE)continue;
      next[y][x].age++;
      if(next[y][x].age>5)next[y][x].state=S.ACTIVE;
      if(next[y][x].age>10){next[y][x].state=S.DEAD;continue;}
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dy&&!dx)continue;
        const ny=y+dy,nx=x+dx;
        if(ny<0||ny>=GRID||nx<0||nx>=GRID)continue;
        if(g[ny][nx].state!==S.HEALTHY)continue;
        const wb=(dx===wind.dx||dy===wind.dy)?0.22:0;
        const prob=Math.min(spreadRate*humidity*density+wb,0.97);
        if(Math.random()<prob){
          next[ny][nx]={state:S.INFECTED,age:0,intensity:Math.min(1,cell.intensity+0.25)};
          newInf++;
        }
      }
    }
    const st=computeStats(next);
    setStats(st);
    const tot=GRID*GRID-st.empty;
    setHistory(prev=>[...prev.slice(-79),{
      step:sn,infected:tot>0?(st.infected+st.active)/tot:0,dead:tot>0?st.dead/tot:0,
    }]);
    if(newInf>0)logRef.current=[t.logEntry(sn,newInf,WIND_DIRS[windDir].label,Math.round(humidity*100),Math.round(density*100)),...logRef.current.slice(0,99)];
    return next;
  },[windDir,humidity,density,spreadRate,t]);

  useEffect(()=>{
    if(running){
      intervalRef.current=setInterval(()=>{
        stepRef.current+=1;const s=stepRef.current;setStep(s);
        setGrid(prev=>doStep(prev,s));
      },100);
    }else clearInterval(intervalRef.current);
    return()=>clearInterval(intervalRef.current);
  },[running,doStep]);

  /* voice trigger on risk change */
  useEffect(()=>{
    if(running&&(riskKey==="HIGH"||riskKey==="CRITICAL"))speakAlert(riskKey,affectedPct);
  },[riskKey,running,speakAlert,affectedPct]);

  /* track time to critical and complete infection */
  useEffect(()=>{
    if(running&&affectedPct>=60&&criticalStep===null){
      setCriticalStep(step);
    }
    if(running&&affectedPct>=100&&completeStep===null){
      setCompleteStep(step);
    }
  },[running,affectedPct,step,criticalStep,completeStep]);

  /* paint */
  const paint=useCallback((e)=>{
    const cv=canvasRef.current;const rect=cv.getBoundingClientRect();
    const cx=Math.floor((e.clientX-rect.left)*(cv.width/rect.width)/CS);
    const cy=Math.floor((e.clientY-rect.top)*(cv.height/rect.height)/CS);
    if(cx<0||cx>=GRID||cy<0||cy>=GRID)return;
    setGrid(prev=>{
      const n=prev.map(r=>r.map(c=>({...c})));
      if(paintMode==="infect")n[cy][cx]={state:S.INFECTED,age:0,intensity:1};
      else if(paintMode==="barrier")n[cy][cx]={state:S.EMPTY,age:0,intensity:0};
      else n[cy][cx]={state:S.HEALTHY,age:0,intensity:0};
      return n;
    });
  },[paintMode]);

const reset=()=>{
  setRunning(false);clearInterval(intervalRef.current);
  const g=mkGrid();setGrid(g);setStep(0);stepRef.current=0;
  setHistory([]);setStats(computeStats(g));logRef.current=[];setLastVoiceRisk("");
  setCriticalStep(null);setCompleteStep(null);
  };

  const handleWhatsApp=()=>{
    const msg=t.farmerAlertMsg(riskLabel,affectedPct,step);
    setWhatsappMsg(msg);setShowWA(true);
  };

  const sendWhatsApp=()=>{
    const encoded=encodeURIComponent(whatsappMsg);
    window.open(`https://wa.me/?text=${encoded}`,"_blank");
    setShowWA(false);
  };

  /* chart */
  const CW=240,CH=68;
  const chartPts=history.map((h,i)=>({
    x:(i/Math.max(history.length-1,1))*CW,yi:(1-h.infected)*CH,yd:(1-h.dead)*CH,
  }));

  /* styles */
  const card={background:"#ffffff",border:"1px solid rgba(99,102,241,0.12)",borderRadius:16,boxShadow:"0 4px 24px rgba(99,102,241,0.07)",overflow:"hidden"};
  const cardHd=(col="#818cf8")=>({background:`linear-gradient(135deg,${col}18,${col}08)`,borderBottom:`1px solid ${col}22`,padding:"10px 16px",display:"flex",alignItems:"center",gap:8});
  const pill=(bg,col,active)=>({fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,letterSpacing:"0.5px",cursor:"pointer",border:"none",borderRadius:999,padding:"6px 14px",background:active?bg:`${bg}22`,color:active?col:"#6b7280",transition:"all .2s ease",boxShadow:active?`0 2px 12px ${bg}44`:"none"});

  /* ════════════ FARMER SIDEBAR ════════════ */
  const FarmerSidebar=()=>(
    <div style={{display:"flex",flexDirection:"column",gap:12,width:220,flexShrink:0}}>

      {/* Status card — big and clear */}
      <div style={{...card,border:`2px solid ${riskCol}55`}}>
        <div style={{background:riskBg,padding:"18px 16px",textAlign:"center"}}>
          <div style={{fontSize:36,marginBottom:6}}>
            {affectedPct<5?"🟢":affectedPct<15?"🟡":affectedPct<35?"🟠":affectedPct<60?"🔴":"☠️"}
          </div>
          <div style={{fontSize:20,fontWeight:800,color:riskCol,marginBottom:6}}>{riskLabel}</div>
          <div style={{fontSize:13,color:"#374151",lineHeight:1.5,fontWeight:500}}>{farmerMsg}</div>
        </div>
      </div>

      {/* Simple plant counts */}
      <div style={card}>
        <div style={cardHd("#34d399")}>
          <span style={{fontSize:14}}>🌱</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#34d399",letterSpacing:"1px",textTransform:"uppercase"}}>{t.fieldStats}</span>
        </div>
        <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:12}}>
          {[
            {emoji:"🟢",lbl:t.farmerHealthy,val:stats.healthy,col:"#16a34a",bg:"#f0fdf4"},
            {emoji:"🟡",lbl:t.farmerInfected,val:stats.infected+stats.active,col:"#d97706",bg:"#fffbeb"},
            {emoji:"⚫",lbl:t.farmerDead,val:stats.dead,col:"#6b7280",bg:"#f9fafb"},
          ].map(({emoji,lbl,val,col,bg})=>(
            <div key={lbl} style={{display:"flex",alignItems:"center",gap:10,background:bg,borderRadius:10,padding:"10px 12px"}}>
              <span style={{fontSize:20}}>{emoji}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:11,color:"#6b7280",fontWeight:500}}>{lbl}</div>
                <div style={{fontSize:18,fontWeight:800,color:col,lineHeight:1}}>{val}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Time to spread card */}
      <div style={card}>
        <div style={cardHd("#f59e0b")}>
          <span style={{fontSize:14}}>⏱️</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#f59e0b",letterSpacing:"1px",textTransform:"uppercase"}}>{t.timeToTitle}</span>
        </div>
        <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
          <div style={{display:"flex",alignItems:"center",gap:10,background:"#fef3c7",borderRadius:10,padding:"10px 12px"}}>
            <span style={{fontSize:20}}>🔴</span>
            <div style={{flex:1}}>
              <div style={{fontSize:10,color:"#92400e",fontWeight:500}}>{t.timeToCritical}</div>
              <div style={{fontSize:16,fontWeight:800,color:"#d97706",lineHeight:1.2}}>
                {criticalStep!==null?`${criticalStep} ${t.stepsUnit}`:t.timeNotReached}
              </div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10,background:"#fee2e2",borderRadius:10,padding:"10px 12px"}}>
            <span style={{fontSize:20}}>☠️</span>
            <div style={{flex:1}}>
              <div style={{fontSize:10,color:"#991b1b",fontWeight:500}}>{t.timeToComplete}</div>
              <div style={{fontSize:16,fontWeight:800,color:"#dc2626",lineHeight:1.2}}>
                {completeStep!==null?`${completeStep} ${t.stepsUnit}`:t.timeNotReached}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wind — simple */}
      <div style={card}>
        <div style={cardHd("#60a5fa")}>
          <span style={{fontSize:14}}>🌬️</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#60a5fa",letterSpacing:"1px",textTransform:"uppercase"}}>{t.wind}</span>
        </div>
        <div style={{padding:"12px",display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:5,width:108}}>
            {COMPASS.flat().map((idx,i)=>{
              const center=idx===-1;const active=!center&&windDir===idx;
              return(
                <button key={i} onClick={()=>!center&&setWindDir(idx)}
                  style={{width:32,height:32,fontSize:13,border:"none",borderRadius:8,
                    cursor:center?"default":"pointer",
                    background:center?"#f1f5f9":active?"#818cf8":"#f8faff",
                    color:center?"#cbd5e1":active?"white":"#64748b",
                    boxShadow:active?"0 2px 10px rgba(129,140,248,0.4)":"none",
                    display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s"}}>
                  {center?"·":ARROWS[idx]}
                </button>
              );
            })}
          </div>
          <div style={{fontSize:12,fontWeight:600,color:"#818cf8",textAlign:"center"}}>
            {t.farmerWindLabel}: <strong>{WIND_DIRS[windDir].label}</strong>
          </div>
        </div>
      </div>

      {/* Env — simple labels */}
      <div style={card}>
        <div style={cardHd("#34d399")}>
          <span style={{fontSize:14}}>🌿</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#34d399",letterSpacing:"1px",textTransform:"uppercase"}}>{t.environment}</span>
        </div>
        <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:14}}>
          {[
            {lbl:t.farmerHumidity,   em:"💧",val:humidity,   set:setHumidity,   col:"#60a5fa",min:.1,max:1,  st:.05},
            {lbl:t.farmerDensity,    em:"🌾",val:density,    set:setDensity,    col:"#34d399",min:.1,max:1,  st:.05},
            {lbl:t.farmerSpread,     em:"🦗",val:spreadRate, set:setSpreadRate, col:"#fb923c",min:.05,max:.95,st:.05},
          ].map(({lbl,em,val,set,col,min,max,st})=>(
            <div key={lbl}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:11,color:"#374151",fontWeight:600}}>{em} {lbl}</span>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:col,background:`${col}18`,padding:"1px 8px",borderRadius:999}}>{sliderLabel(val,t)}</span>
              </div>
              <input type="range" min={min} max={max} step={st} value={val}
                onChange={e=>set(parseFloat(e.target.value))}
                style={{width:"100%",height:6,borderRadius:3,outline:"none",cursor:"pointer",appearance:"none",WebkitAppearance:"none",
                  background:`linear-gradient(to right,${col} ${((val-min)/(max-min)*100).toFixed(1)}%,#e2e8f0 ${((val-min)/(max-min)*100).toFixed(1)}%)`}}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* ════════════ FARMER RIGHT PANEL ════════════ */
  const FarmerRight=()=>(
    <div style={{display:"flex",flexDirection:"column",gap:12,width:230,flexShrink:0}}>

      {/* WhatsApp alert */}
      <div style={{...card,border:"1px solid rgba(37,211,102,0.3)"}}>
        <div style={{background:"linear-gradient(135deg,rgba(37,211,102,0.1),rgba(37,211,102,0.05))",borderBottom:"1px solid rgba(37,211,102,0.2)",padding:"10px 16px",display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:16}}>📱</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#16a34a",letterSpacing:"1px",textTransform:"uppercase"}}>{t.farmerAlertTitle}</span>
        </div>
        <div style={{padding:"14px 16px"}}>
          <div style={{fontSize:12,color:"#374151",lineHeight:1.6,marginBottom:12,background:riskBg,borderRadius:10,padding:"10px 12px",border:`1px solid ${riskCol}33`}}>
            {farmerMsg}
          </div>
          <button onClick={handleWhatsApp}
            style={{width:"100%",background:"linear-gradient(135deg,#25d366,#128c7e)",color:"white",border:"none",borderRadius:12,padding:"12px",fontSize:13,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,boxShadow:"0 4px 16px rgba(37,211,102,0.35)"}}>
            <span style={{fontSize:18}}>💬</span> {t.farmerAlertBtn}
          </button>
          <button onClick={()=>speakAlert(riskKey,affectedPct)}
            style={{width:"100%",marginTop:8,background:"linear-gradient(135deg,#818cf8,#6366f1)",color:"white",border:"none",borderRadius:12,padding:"12px",fontSize:13,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,boxShadow:"0 4px 16px rgba(99,102,241,0.3)"}}>
            <span style={{fontSize:18}}>🔊</span> {lang==="hi"?"आवाज़ अलर्ट":lang==="te"?"వాయిస్ అలర్ట్":"Voice Alert"}
          </button>
        </div>
      </div>

      {/* Guide */}
      <div style={{...card,background:"linear-gradient(135deg,#f0f4ff,#f0fdf4)"}}>
        <div style={cardHd("#818cf8")}>
          <span style={{fontSize:14}}>💡</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#818cf8",letterSpacing:"1px",textTransform:"uppercase"}}>{t.farmerGuideTitle}</span>
        </div>
        <div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:8}}>
          {t.farmerGuide.map((g,i)=>(
            <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start",background:"white",borderRadius:10,padding:"9px 11px",boxShadow:"0 1px 4px rgba(99,102,241,0.07)"}}>
              <div style={{width:20,height:20,borderRadius:6,background:"#818cf8",color:"white",fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</div>
              <span style={{fontSize:11,color:"#374151",lineHeight:"1.5",fontWeight:500}}>{g}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* ════════════ EXPERT LEFT ════════════ */
  const ExpertLeft=()=>(
    <div style={{display:"flex",flexDirection:"column",gap:12,width:204,flexShrink:0}}>
      <div style={card}>
        <div style={cardHd("#818cf8")}>
          <span style={{fontSize:14}}>📊</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#818cf8",letterSpacing:"1px",textTransform:"uppercase"}}>{t.fieldStats}</span>
        </div>
        <div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:10}}>
          {[
            {lbl:t.healthy,val:stats.healthy,col:"#34d399",pct:total>0?stats.healthy/total:1},
            {lbl:t.infected,val:stats.infected+stats.active,col:"#fb923c",pct:(stats.infected+stats.active)/(total||1)},
            {lbl:t.dead,val:stats.dead,col:"#f87171",pct:deadPct/100},
            {lbl:t.barriers,val:stats.empty,col:"#a5b4fc",pct:stats.empty/(GRID*GRID)},
          ].map(({lbl,val,col,pct})=>(
            <div key={lbl}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:11,color:"#6b7280",fontWeight:500}}>{lbl}</span>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:600,color:col}}>{val}</span>
              </div>
              <div style={{height:4,background:"#f1f5f9",borderRadius:2}}>
                <div style={{height:"100%",width:`${Math.min(pct*100,100)}%`,background:col,borderRadius:2,transition:"width .4s ease"}}/>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{...card,border:`1px solid ${riskCol}33`}}>
        <div style={cardHd(riskCol)}>
          <span style={{fontSize:14}}>⚠️</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:riskCol,letterSpacing:"1px",textTransform:"uppercase"}}>{t.riskLevel}</span>
        </div>
        <div style={{padding:"14px"}}>
          <div style={{fontSize:22,fontWeight:700,color:riskCol,marginBottom:4}}>{riskLabel}</div>
          <div style={{fontSize:11,color:"#6b7280",marginBottom:10}}>{affectedPct.toFixed(1)}{t.compromised}</div>
          <div style={{height:6,background:"#f1f5f9",borderRadius:3,overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:3,transition:"width .5s ease",width:`${Math.min(affectedPct,100)}%`,background:`linear-gradient(90deg,#34d399,${riskCol})`}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
            <span style={{fontSize:9,color:"#9ca3af",fontFamily:"'DM Mono',monospace"}}>{t.safe}</span>
            <span style={{fontSize:9,color:"#9ca3af",fontFamily:"'DM Mono',monospace"}}>{t.critical}</span>
          </div>
        </div>
      </div>
      <div style={card}>
        <div style={cardHd("#f59e0b")}>
          <span style={{fontSize:14}}>⏱️</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#f59e0b",letterSpacing:"1px",textTransform:"uppercase"}}>{t.timeToTitle}</span>
        </div>
        <div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:8}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:10,color:"#6b7280",fontWeight:500}}>{t.timeToCritical}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:700,color:"#d97706"}}>
              {criticalStep!==null?`${criticalStep}`:"-"}
            </span>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:10,color:"#6b7280",fontWeight:500}}>{t.timeToComplete}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:700,color:"#dc2626"}}>
              {completeStep!==null?`${completeStep}`:"-"}
            </span>
          </div>
        </div>
      </div>
      <div style={card}>
        <div style={cardHd("#60a5fa")}>
          <span style={{fontSize:14}}>🌬️</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#60a5fa",letterSpacing:"1px",textTransform:"uppercase"}}>{t.wind}</span>
        </div>
        <div style={{padding:"12px",display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:5,width:108}}>
            {COMPASS.flat().map((idx,i)=>{
              const center=idx===-1;const active=!center&&windDir===idx;
              return(<button key={i} onClick={()=>!center&&setWindDir(idx)}
                style={{width:32,height:32,fontSize:13,border:"none",borderRadius:8,cursor:center?"default":"pointer",
                  background:center?"#f1f5f9":active?"#818cf8":"#f8faff",color:center?"#cbd5e1":active?"white":"#64748b",
                  boxShadow:active?"0 2px 10px rgba(129,140,248,0.4)":"none",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s"}}>
                {center?"·":ARROWS[idx]}
              </button>);
            })}
          </div>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,color:"#818cf8"}}>{t.windLabel(WIND_DIRS[windDir].label)}</div>
        </div>
      </div>
      <div style={card}>
        <div style={cardHd("#34d399")}>
          <span style={{fontSize:14}}>🌿</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#34d399",letterSpacing:"1px",textTransform:"uppercase"}}>{t.environment}</span>
        </div>
        <div style={{padding:"14px",display:"flex",flexDirection:"column",gap:14}}>
          {[
            {lbl:t.humidity,em:"💧",val:humidity,set:setHumidity,col:"#60a5fa",min:.1,max:1,st:.05},
            {lbl:t.cropDensity,em:"🌾",val:density,set:setDensity,col:"#34d399",min:.1,max:1,st:.05},
            {lbl:t.spreadRate,em:"🦗",val:spreadRate,set:setSpreadRate,col:"#fb923c",min:.05,max:.95,st:.05},
          ].map(({lbl,em,val,set,col,min,max,st})=>(
            <div key={lbl}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:11,color:"#6b7280",fontWeight:500}}>{em} {lbl}</span>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,color:col}}>{Math.round(val*100)}%</span>
              </div>
              <input type="range" min={min} max={max} step={st} value={val}
                onChange={e=>set(parseFloat(e.target.value))}
                style={{width:"100%",height:5,borderRadius:3,outline:"none",cursor:"pointer",appearance:"none",WebkitAppearance:"none",
                  background:`linear-gradient(to right,${col} ${((val-min)/(max-min)*100).toFixed(1)}%,#e2e8f0 ${((val-min)/(max-min)*100).toFixed(1)}%)`}}/>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* ════════════ EXPERT RIGHT ════════════ */
  const ExpertRight=()=>(
    <div style={{display:"flex",flexDirection:"column",gap:12,width:255,flexShrink:0}}>
      <div style={card}>
        <div style={cardHd("#fb923c")}>
          <span style={{fontSize:14}}>📈</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#fb923c",letterSpacing:"1px",textTransform:"uppercase"}}>{t.timeline}</span>
        </div>
        <div style={{padding:"14px"}}>
          <svg width={CW} height={CH} style={{display:"block",overflow:"visible"}}>
            <defs>
              <linearGradient id="ig2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb923c" stopOpacity=".3"/>
                <stop offset="100%" stopColor="#fb923c" stopOpacity="0"/>
              </linearGradient>
              <linearGradient id="dg2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f87171" stopOpacity=".25"/>
                <stop offset="100%" stopColor="#f87171" stopOpacity="0"/>
              </linearGradient>
            </defs>
            {[0,.25,.5,.75,1].map(f=><line key={f} x1={0} x2={CW} y1={f*CH} y2={f*CH} stroke="#f1f5f9" strokeWidth="1"/>)}
            {chartPts.length>1&&<>
              <path d={`M${chartPts.map(p=>`${p.x},${p.yi}`).join("L")} L${chartPts.at(-1).x},${CH} L0,${CH}Z`} fill="url(#ig2)"/>
              <path d={`M${chartPts.map(p=>`${p.x},${p.yd}`).join("L")} L${chartPts.at(-1).x},${CH} L0,${CH}Z`} fill="url(#dg2)"/>
              <polyline points={chartPts.map(p=>`${p.x},${p.yi}`).join(" ")} fill="none" stroke="#fb923c" strokeWidth="2" strokeLinecap="round"/>
              <polyline points={chartPts.map(p=>`${p.x},${p.yd}`).join(" ")} fill="none" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round"/>
            </>}
            {!chartPts.length&&<text x={CW/2} y={CH/2} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="DM Mono">{t.startSim}</text>}
          </svg>
          <div style={{display:"flex",gap:14,marginTop:8}}>
            {[{c:"#fb923c",l:t.infected},{c:"#f87171",l:t.dead}].map(({c,l})=>(
              <div key={l} style={{display:"flex",alignItems:"center",gap:5}}>
                <div style={{width:16,height:3,background:c,borderRadius:2}}/>
                <span style={{fontSize:10,color:"#6b7280",fontWeight:500}}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={card}>
        <div style={cardHd("#f87171")}>
          <span style={{fontSize:14}}>🗺️</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#f87171",letterSpacing:"1px",textTransform:"uppercase"}}>{t.riskZones}</span>
        </div>
        <div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:6}}>
          {t.risks.map(({lv,range,desc},i)=>{
            const hues=[142,100,38,20,0];const col=`hsl(${hues[i]},70%,52%)`;const bg=`hsl(${hues[i]},80%,96%)`;
            const active=riskLabel===lv;
            return(
              <div key={lv} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:10,
                background:active?bg:"transparent",border:`1px solid ${active?col+"44":"transparent"}`,transition:"all .3s"}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:col,flexShrink:0,boxShadow:active?`0 0 8px ${col}`:"none"}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:11,fontWeight:600,color:col,display:"flex",gap:6,alignItems:"baseline"}}>
                    {lv}<span style={{color:"#9ca3af",fontWeight:400,fontSize:10}}>({range})</span>
                  </div>
                  <div style={{fontSize:10,color:"#6b7280",marginTop:1}}>{desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{...card,background:"linear-gradient(135deg,#f0f4ff,#f0fdf4)"}}>
        <div style={cardHd("#818cf8")}>
          <span style={{fontSize:14}}>💡</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#818cf8",letterSpacing:"1px",textTransform:"uppercase"}}>{t.quickGuide}</span>
        </div>
        <div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:7}}>
          {t.guide.map((g,i)=>(
            <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start"}}>
              <div style={{width:18,height:18,borderRadius:6,background:"#818cf8",color:"white",fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</div>
              <span style={{fontSize:11,color:"#6b7280",lineHeight:"1.5",fontWeight:500}}>{g}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* ════════════════════════════════════
     RENDER
  ════════════════════════════════════ */
  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#f0f4ff 0%,#fdf4ff 50%,#f0fdf4 100%)",fontFamily:"'DM Sans','Segoe UI',sans-serif",color:"#1e1b4b"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        canvas{cursor:crosshair;display:block;border-radius:12px}
        .hov:hover{transform:translateY(-1px);filter:brightness(1.05)}
        .hov{transition:all .18s ease}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
        .fade{animation:fadeIn .35s ease both}
        .shake{animation:shake .4s ease}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-thumb{background:#c4b5fd;border-radius:3px}
        input[type=range]{-webkit-appearance:none;height:5px;border-radius:3px;outline:none;cursor:pointer}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;border:2px solid white;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2);background:#818cf8}
      `}</style>

      {/* ── HEADER ── */}
      <div style={{background:"rgba(255,255,255,0.85)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(99,102,241,0.1)",padding:"11px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 20px rgba(99,102,241,0.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#818cf8,#34d399)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,boxShadow:"0 4px 12px rgba(129,140,248,0.4)"}}>🌾</div>
          <div>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:600,color:"#1e1b4b",letterSpacing:"-0.5px"}}>{t.appName}</div>
            <div style={{fontSize:10,color:"#6b7280",letterSpacing:"1.5px",textTransform:"uppercase"}}>{t.subtitle}</div>
          </div>
        </div>

        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",justifyContent:"flex-end"}}>
          {/* Status */}
          <div style={{display:"flex",alignItems:"center",gap:8,background:running?"rgba(52,211,153,0.1)":"rgba(156,163,175,0.1)",border:`1px solid ${running?"rgba(52,211,153,0.3)":"rgba(156,163,175,0.3)"}`,borderRadius:999,padding:"5px 14px"}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:running?"#34d399":"#9ca3af",boxShadow:running?"0 0 8px #34d399":"none",animation:running?"pulse 1.2s infinite":"none"}}/>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:running?"#059669":"#6b7280"}}>{running?t.simulating:t.paused} · {t.step} {String(step).padStart(4,"0")}</span>
          </div>

          {/* Risk badge */}
          <div style={{background:riskBg,border:`1px solid ${riskCol}44`,borderRadius:999,padding:"5px 16px",animation:(riskKey==="HIGH"||riskKey==="CRITICAL")?"shake 0.5s ease":"none"}}>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:600,color:riskCol}}>{riskLabel}</span>
          </div>

          {/* FARMER / EXPERT TOGGLE */}
          <div style={{display:"flex",alignItems:"center",background:"rgba(99,102,241,0.08)",borderRadius:999,padding:4,gap:2}}>
            <button className="hov" onClick={()=>setFarmerMode(true)}
              style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,border:"none",cursor:"pointer",borderRadius:999,padding:"5px 14px",
                background:farmerMode?"linear-gradient(135deg,#34d399,#16a34a)":"transparent",
                color:farmerMode?"white":"#6b7280",boxShadow:farmerMode?"0 2px 8px rgba(52,211,153,0.35)":"none",transition:"all .2s"}}>
              🌾 {t.farmerMode}
            </button>
            <button className="hov" onClick={()=>setFarmerMode(false)}
              style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,border:"none",cursor:"pointer",borderRadius:999,padding:"5px 14px",
                background:!farmerMode?"linear-gradient(135deg,#818cf8,#6366f1)":"transparent",
                color:!farmerMode?"white":"#6b7280",boxShadow:!farmerMode?"0 2px 8px rgba(129,140,248,0.35)":"none",transition:"all .2s"}}>
              🔬 {t.expertMode}
            </button>
          </div>

          {/* Language */}
          <div style={{display:"flex",gap:3,background:"rgba(99,102,241,0.06)",borderRadius:999,padding:4}}>
            {[["en","EN"],["hi","हिं"],["te","తె"]].map(([code,lbl])=>(
              <button key={code} className="hov" onClick={()=>setLang(code)}
                style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,border:"none",cursor:"pointer",borderRadius:999,padding:"5px 12px",
                  background:lang===code?"white":"transparent",color:lang===code?"#818cf8":"#6b7280",
                  boxShadow:lang===code?"0 2px 8px rgba(99,102,241,0.15)":"none",transition:"all .2s"}}>
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── TABS (Expert only) ── */}
      {!farmerMode&&(
        <div style={{display:"flex",gap:4,padding:"14px 24px 0",maxWidth:1200,margin:"0 auto"}}>
          {t.tabs.map((lbl,i)=>(
            <button key={i} className="hov" onClick={()=>setTab(i)}
              style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,letterSpacing:"0.5px",border:"none",cursor:"pointer",
                borderRadius:"10px 10px 0 0",padding:"9px 20px",
                background:tab===i?"white":"rgba(255,255,255,0.5)",
                color:tab===i?"#818cf8":"#6b7280",
                borderBottom:tab===i?"2px solid #818cf8":"2px solid transparent",transition:"all .2s"}}>
              {lbl}
            </button>
          ))}
        </div>
      )}

      {/* ── CONTENT ── */}
      <div style={{padding:farmerMode?"14px 24px 24px":"0 24px 24px",maxWidth:1200,margin:"0 auto"}}>
        <div style={{background:"white",borderRadius:farmerMode?"16px":"0 16px 16px 16px",boxShadow:"0 4px 40px rgba(99,102,241,0.08)",overflow:"hidden",padding:18}}>

          {/* ══ FARMER MODE ══ */}
          {farmerMode&&(
            <div className="fade">
              {/* Big farmer status banner */}
              <div style={{background:riskBg,border:`2px solid ${riskCol}44`,borderRadius:16,padding:"18px 24px",marginBottom:16,display:"flex",alignItems:"center",gap:16,animation:(riskKey==="HIGH"||riskKey==="CRITICAL")?"shake 0.6s ease":"none"}}>
                <div style={{fontSize:48}}>{affectedPct<5?"🟢":affectedPct<15?"🟡":affectedPct<35?"🟠":affectedPct<60?"🔴":"☠️"}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:11,color:riskCol,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",marginBottom:4}}>{t.farmerTitle}</div>
                  <div style={{fontSize:16,fontWeight:800,color:"#1e1b4b",lineHeight:1.4}}>{farmerMsg}</div>
                </div>
                <div style={{textAlign:"center",background:"white",borderRadius:12,padding:"10px 16px",boxShadow:"0 2px 12px rgba(0,0,0,0.07)"}}>
                  <div style={{fontSize:26,fontWeight:900,color:riskCol}}>{affectedPct.toFixed(0)}%</div>
                  <div style={{fontSize:10,color:"#6b7280",fontWeight:600}}>{lang==="hi"?"प्रभावित":lang==="te"?"ప్రభావితం":"Affected"}</div>
                </div>
              </div>

              <div style={{display:"flex",gap:16,flexWrap:"wrap",justifyContent:"center"}}>
                <FarmerSidebar/>

                {/* CENTER */}
                <div style={{display:"flex",flexDirection:"column",gap:12,alignItems:"center"}}>
                  {/* Farmer paint toolbar — simple */}
                  <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",justifyContent:"center",background:"white",border:"1px solid rgba(99,102,241,0.1)",borderRadius:12,padding:"10px 14px",boxShadow:"0 2px 12px rgba(99,102,241,0.06)"}}>
                    <span style={{fontSize:12,color:"#6b7280",fontWeight:600}}>{t.farmerPaintTitle}</span>
                    {[
                      {mode:"infect", lbl:t.farmerPaintInfect,  bg:"#fb923c",col:"white"},
                      {mode:"barrier",lbl:t.farmerPaintBarrier, bg:"#a5b4fc",col:"white"},
                      {mode:"restore",lbl:t.farmerPaintRestore, bg:"#34d399",col:"white"},
                    ].map(({mode,lbl,bg,col})=>(
                      <button key={mode} className="hov" onClick={()=>setPaintMode(mode)}
                        style={pill(bg,col,paintMode===mode)}>{lbl}</button>
                    ))}
                  </div>

                  <div style={{background:"linear-gradient(135deg,#e0e7ff,#d1fae5)",borderRadius:16,padding:10,boxShadow:"0 8px 40px rgba(99,102,241,0.15)"}}>
                    <canvas ref={canvasRef} width={GRID*CS} height={GRID*CS}
                      onMouseDown={e=>{setPainting(true);paint(e);}}
                      onMouseUp={()=>setPainting(false)}
                      onMouseLeave={()=>setPainting(false)}
                      onMouseMove={e=>{if(painting)paint(e);}}/>
                  </div>

                  {/* Farmer controls — big buttons, simple labels */}
                  <div style={{display:"flex",gap:10}}>
                    <button className="hov" onClick={()=>setRunning(r=>!r)}
                      style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,fontWeight:800,border:"none",cursor:"pointer",borderRadius:14,padding:"13px 28px",
                        background:running?"#f87171":"#818cf8",color:"white",
                        boxShadow:running?"0 4px 20px rgba(248,113,113,.4)":"0 4px 20px rgba(129,140,248,.4)"}}>
                      {running?`⏸ ${t.farmerPause}`:`▶ ${t.farmerRun}`}
                    </button>
                    <button className="hov" onClick={reset}
                      style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,fontWeight:800,border:"1px solid rgba(248,113,113,.3)",cursor:"pointer",borderRadius:14,padding:"13px 22px",background:"white",color:"#f87171"}}>
                      ⟳ {t.farmerReset}
                    </button>
                  </div>

                  {/* Farmer legend — emoji based */}
                  <div style={{display:"flex",gap:12,flexWrap:"wrap",justifyContent:"center",background:"white",border:"1px solid rgba(99,102,241,0.08)",borderRadius:12,padding:"10px 16px"}}>
                    {[
                      {emoji:"🟢",lbl:t.healthyCrop},{emoji:"🟡",lbl:t.newlyInfected},
                      {emoji:"🔴",lbl:t.activelySpread},{emoji:"⚫",lbl:t.deadLost},{emoji:"🔵",lbl:t.barrierLbl},
                    ].map(({emoji,lbl})=>(
                      <div key={lbl} style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontSize:16}}>{emoji}</span>
                        <span style={{fontSize:11,color:"#6b7280",fontWeight:500}}>{lbl}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <FarmerRight/>
              </div>
            </div>
          )}

          {/* ══ EXPERT SIM TAB ══ */}
          {!farmerMode&&tab===0&&(
            <div className="fade" style={{display:"flex",gap:16,flexWrap:"wrap",justifyContent:"center"}}>
              <ExpertLeft/>
              {/* CENTER */}
              <div style={{display:"flex",flexDirection:"column",gap:12,alignItems:"center"}}>
                <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",justifyContent:"center",background:"white",border:"1px solid rgba(99,102,241,0.1)",borderRadius:12,padding:"10px 14px",boxShadow:"0 2px 12px rgba(99,102,241,0.06)"}}>
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"#6b7280",letterSpacing:"1px"}}>{t.paint}:</span>
                  {[
                    {mode:"infect", lbl:`🦗 ${t.infect}`, bg:"#fb923c",col:"white"},
                    {mode:"barrier",lbl:`🚧 ${t.barrier}`,bg:"#a5b4fc",col:"white"},
                    {mode:"restore",lbl:`🌱 ${t.restore}`,bg:"#34d399",col:"white"},
                  ].map(({mode,lbl,bg,col})=>(
                    <button key={mode} className="hov" onClick={()=>setPaintMode(mode)} style={pill(bg,col,paintMode===mode)}>{lbl}</button>
                  ))}
                  <div style={{width:1,height:20,background:"#e2e8f0",margin:"0 2px"}}/>
                  <button className="hov" onClick={()=>setShowHeat(h=>!h)} style={pill("#818cf8","white",showHeat)}>
                    🌡 {showHeat?t.heatmapOn:t.heatmapOff}
                  </button>
                </div>
                <div style={{background:"linear-gradient(135deg,#e0e7ff,#d1fae5)",borderRadius:16,padding:10,boxShadow:"0 8px 40px rgba(99,102,241,0.15)"}}>
                  <canvas ref={canvasRef} width={GRID*CS} height={GRID*CS}
                    onMouseDown={e=>{setPainting(true);paint(e);}}
                    onMouseUp={()=>setPainting(false)}
                    onMouseLeave={()=>setPainting(false)}
                    onMouseMove={e=>{if(painting)paint(e);}}/>
                </div>
                <div style={{display:"flex",gap:10}}>
                  {[
                    {lbl:running?`⏸ ${t.pause}`:`▶ ${t.run}`,onClick:()=>setRunning(r=>!r),bg:running?"#f87171":"#818cf8",col:"white",sh:running?"0 4px 20px rgba(248,113,113,.4)":"0 4px 20px rgba(129,140,248,.4)"},
                    {lbl:`▷ ${t.stepBtn}`,onClick:()=>{stepRef.current+=1;const s=stepRef.current;setStep(s);setGrid(prev=>doStep(prev,s));},bg:"white",col:"#818cf8",sh:"0 2px 10px rgba(99,102,241,.15)",bo:"1px solid rgba(99,102,241,.2)"},
                    {lbl:`⟳ ${t.reset}`,onClick:reset,bg:"white",col:"#f87171",sh:"0 2px 10px rgba(248,113,113,.1)",bo:"1px solid rgba(248,113,113,.2)"},
                  ].map(({lbl,onClick,bg,col,sh,bo})=>(
                    <button key={lbl} className="hov" onClick={onClick}
                      style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:600,border:bo||"none",cursor:"pointer",borderRadius:12,padding:"11px 22px",background:bg,color:col,boxShadow:sh}}>
                      {lbl}
                    </button>
                  ))}
                </div>
                <div style={{display:"flex",gap:12,flexWrap:"wrap",justifyContent:"center",background:"white",border:"1px solid rgba(99,102,241,0.08)",borderRadius:12,padding:"10px 16px"}}>
                  {[
                    {col:"hsl(142,55%,62%)",lbl:t.healthyCrop},{col:"hsl(38,85%,62%)",lbl:t.newlyInfected},
                    {col:"hsl(16,90%,58%)",lbl:t.activelySpread},{col:"hsl(220,12%,75%)",lbl:t.deadLost},{col:"#e0e7ff",lbl:t.barrierLbl},
                  ].map(({col,lbl})=>(
                    <div key={lbl} style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{width:12,height:12,background:col,borderRadius:3,border:"1px solid rgba(0,0,0,.08)"}}/>
                      <span style={{fontSize:10,color:"#6b7280",fontWeight:500}}>{lbl}</span>
                    </div>
                  ))}
                </div>
              </div>
              <ExpertRight/>
            </div>
          )}

          {/* ══ EXPERT MODEL TAB ══ */}
          {!farmerMode&&tab===1&&(
            <div className="fade" style={{maxWidth:800,margin:"0 auto",display:"flex",flexDirection:"column",gap:16}}>
              <div style={card}>
                <div style={cardHd("#818cf8")}><span style={{fontSize:14}}>🔬</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#818cf8",letterSpacing:"1px",textTransform:"uppercase"}}>{t.modelInfo}</span></div>
                <div style={{padding:"20px 24px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:28}}>
                  {t.modelSections.map(({title,rows})=>(
                    <div key={title}>
                      <div style={{fontSize:14,fontWeight:700,color:"#1e1b4b",marginBottom:12,paddingBottom:8,borderBottom:"2px solid #f1f5f9"}}>{title}</div>
                      {rows.map(([k,v])=>(
                        <div key={k} style={{display:"flex",justifyContent:"space-between",marginBottom:9,gap:12}}>
                          <span style={{fontSize:11,color:"#6b7280",fontWeight:500}}>{k}</span>
                          <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#1e1b4b",textAlign:"right"}}>{v}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div style={card}>
                <div style={cardHd("#34d399")}><span style={{fontSize:14}}>✅</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#34d399",letterSpacing:"1px",textTransform:"uppercase"}}>{t.deliverables}</span></div>
                <div style={{padding:"18px 22px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  {t.delivList.map(([title,sub])=>(
                    <div key={title} style={{display:"flex",gap:10,padding:"10px 12px",background:"rgba(52,211,153,0.06)",border:"1px solid rgba(52,211,153,0.2)",borderRadius:10}}>
                      <span style={{fontSize:14,flexShrink:0}}>✅</span>
                      <div><div style={{fontSize:11,fontWeight:600,color:"#1e1b4b"}}>{title}</div><div style={{fontSize:10,color:"#6b7280",marginTop:2}}>{sub}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ EXPERT LOG TAB ══ */}
          {!farmerMode&&tab===2&&(
            <div className="fade" style={{maxWidth:800,margin:"0 auto"}}>
              <div style={card}>
                <div style={{...cardHd("#fb923c"),justifyContent:"space-between"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:14}}>📋</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,color:"#fb923c",letterSpacing:"1px",textTransform:"uppercase"}}>{t.eventLog}</span></div>
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"#6b7280"}}>{logRef.current.length} {t.eventsRecorded}</span>
                </div>
                <div style={{padding:"14px 18px",maxHeight:500,overflowY:"auto",background:"#fafbff"}}>
                  {!logRef.current.length?(
                    <div style={{textAlign:"center",padding:"48px 0",fontSize:13,color:"#9ca3af",lineHeight:"1.8"}}>
                      {t.noEvents.split("\n").map((l,i)=><div key={i}>{l}</div>)}
                    </div>
                  ):logRef.current.map((entry,i)=>(
                    <div key={i} style={{fontFamily:"'DM Mono',monospace",fontSize:10,lineHeight:"1.7",color:i===0?"#1e1b4b":"#6b7280",padding:"6px 12px",borderRadius:8,marginBottom:3,background:i===0?"rgba(251,146,60,0.08)":"transparent",borderLeft:`3px solid ${i===0?"#fb923c":"transparent"}`}}>{entry}</div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ══ WHATSAPP MODAL ══ */}
      {showWA&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999,padding:20}} onClick={()=>setShowWA(false)}>
          <div style={{background:"white",borderRadius:20,padding:24,maxWidth:400,width:"100%",boxShadow:"0 20px 60px rgba(0,0,0,0.3)"}} onClick={e=>e.stopPropagation()}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <div style={{width:40,height:40,borderRadius:12,background:"linear-gradient(135deg,#25d366,#128c7e)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>💬</div>
              <div>
                <div style={{fontSize:16,fontWeight:700,color:"#1e1b4b"}}>{t.farmerAlertTitle}</div>
                <div style={{fontSize:11,color:"#6b7280"}}>WhatsApp</div>
              </div>
            </div>
            <div style={{background:"#f0fdf4",border:"1px solid rgba(37,211,102,0.3)",borderRadius:12,padding:"14px 16px",marginBottom:16,fontFamily:"monospace",fontSize:12,color:"#374151",lineHeight:1.7,whiteSpace:"pre-wrap",maxHeight:220,overflowY:"auto"}}>
              {whatsappMsg}
            </div>
            <div style={{display:"flex",gap:10}}>
              <button className="hov" onClick={sendWhatsApp}
                style={{flex:1,background:"linear-gradient(135deg,#25d366,#128c7e)",color:"white",border:"none",borderRadius:12,padding:"13px",fontSize:14,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,boxShadow:"0 4px 16px rgba(37,211,102,0.35)"}}>
                <span style={{fontSize:18}}>💬</span> {t.farmerAlertBtn}
              </button>
              <button className="hov" onClick={()=>setShowWA(false)}
                style={{background:"#f1f5f9",color:"#6b7280",border:"none",borderRadius:12,padding:"13px 16px",fontSize:13,fontWeight:600,cursor:"pointer"}}>
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
