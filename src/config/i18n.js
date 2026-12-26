export const LANGUAGES = ['en','de'];
export const TRANSLATIONS = {
 en: {
  title:'Golden Noël · Christmas Tree',
  description:'An interactive constellation of golden Christmas particles and letters hanging on its branches.',
  greeting:'MERRY CHRISTMAS', brandLabel:'Golden Noël home', sceneLabel:'Interactive three-dimensional Christmas particle tree', ornamentsLabel:'Golden letters on the tree',
  eyebrow:'CHRISTMAS IN MOTION', headline1:'A tree of', headline2:'golden light',
  intro:'Let the stardust shape a little Christmas magic. Move your hands or touch the controls.',
  forms:'PARTICLE FORMS', modesLabel:'Choose a particle form', letterHint:'Turn the tree to discover three golden letters.',
  gestureGuide:'Gesture guide', guideFist:'✊ Fist · Tree', guideOpen:'✋ Open hand · Burst',
  guideSequence:'✋→🤏 Within 2.5 s · Nebula', guidePinch:'🤏 Direct pinch · Heart', guideRotate:'⇆ Move sideways · Rotate', guideZoom:'⇅ Near / far · Zoom',
  guidePrivacy:'Hold each gesture for six frames. Camera images are processed on your device only.',
  drag:'Drag to rotate', zoom:'Scroll / pinch to zoom', keys:'Keys 1–4', preview:'Hand tracking', privacy:'On-device · No uploads',
  cameraOn:'Enable camera', cameraOff:'Disable camera', cameraCancel:'Cancel loading', cameraIdle:'Camera is off', cameraLoading:'Loading local model…', cameraUnavailable:'Camera unavailable',
  statusManual:'Manual controls', statusLoading:'Loading local model…', statusReady:'Show your hand to the camera', statusOpen:'Open hand', statusFist:'Fist', statusPinch:'Pinch', statusNeutral:'Hand detected',
  errorPermission:'Camera permission denied. Manual controls are available.', errorNoCamera:'No camera found. Manual controls are available.', errorCamera:'Camera or local model could not start. Manual controls are available.', errorTracking:'Tracking interrupted. Manual controls are available.',
  renderError:'Graphics could not be initialized. Please try a newer browser.', stateOff:'OFF', stateOn:'ON', stateLive:'LIVE',
  languageSwitch:'Switch to German', closeLetter:'Close letter', foldLetter:'Fold letter', to:'TO', openLetter:'Open letter for',
  modes:{tree:{label:'Christmas tree',hand:'Fist'},burst:{label:'Stardust burst',hand:'Open hand'},nebula:{label:'Spiral nebula',hand:'Open, then pinch'},heart:{label:'Heart',hand:'Direct pinch'}}
 },
 de: {
  title:'Golden Noël · Weihnachtsbaum',
  description:'Ein interaktiver Weihnachtsbaum aus goldenen Partikeln mit Briefen an seinen Zweigen.',
  greeting:'FROHE WEIHNACHTEN', brandLabel:'Golden Noël Startseite', sceneLabel:'Interaktiver dreidimensionaler Partikel-Weihnachtsbaum', ornamentsLabel:'Goldene Briefe am Baum',
  eyebrow:'WEIHNACHTEN IN BEWEGUNG', headline1:'Ein Baum aus', headline2:'goldenem Licht',
  intro:'Lass aus Sternenstaub einen kleinen Weihnachtszauber entstehen. Bewege deine Hände oder nutze die Steuerung.',
  forms:'PARTIKELFORMEN', modesLabel:'Partikelform wählen', letterHint:'Drehe den Baum und entdecke den goldene Briefe.',
  gestureGuide:'Gestenhilfe', guideFist:'✊ Faust · Baum', guideOpen:'✋ Offene Hand · Sternenstaub',
  guideSequence:'✋→🤏 Innerhalb 2,5 s · Nebel', guidePinch:'🤏 Direktes Pinchen · Herz', guideRotate:'⇆ Seitlich bewegen · Drehen', guideZoom:'⇅ Näher / weiter weg · Zoomen',
  guidePrivacy:'Halte jede Geste für sechs Bilder. Kamerabilder werden nur auf deinem Gerät verarbeitet.',
  drag:'Ziehen zum Drehen', zoom:'Scrollen / Pinchen zum Zoomen', keys:'Tasten 1–4', preview:'Handerkennung', privacy:'Lokal · Kein Upload',
  cameraOn:'Kamera einschalten', cameraOff:'Kamera ausschalten', cameraCancel:'Laden abbrechen', cameraIdle:'Kamera ist aus', cameraLoading:'Lokales Modell lädt…', cameraUnavailable:'Kamera nicht verfügbar',
  statusManual:'Manuelle Steuerung', statusLoading:'Lokales Modell lädt…', statusReady:'Halte deine Hand vor die Kamera', statusOpen:'Offene Hand', statusFist:'Faust', statusPinch:'Pinch-Geste', statusNeutral:'Hand erkannt',
  errorPermission:'Kamerazugriff verweigert. Manuelle Steuerung ist möglich.', errorNoCamera:'Keine Kamera gefunden. Manuelle Steuerung ist möglich.', errorCamera:'Kamera oder lokales Modell konnte nicht starten. Manuelle Steuerung ist möglich.', errorTracking:'Handerkennung unterbrochen. Manuelle Steuerung ist möglich.',
  renderError:'Grafik konnte nicht initialisiert werden. Bitte versuche es mit einem neueren Browser.', stateOff:'AUS', stateOn:'AN', stateLive:'LIVE',
  languageSwitch:'Auf Englisch wechseln', closeLetter:'Brief schließen', foldLetter:'Brief zusammenfalten', to:'AN', openLetter:'Brief öffnen für',
  modes:{tree:{label:'Weihnachtsbaum',hand:'Faust'},burst:{label:'Sternenstaub',hand:'Offene Hand'},nebula:{label:'Spiralnebel',hand:'Öffnen, dann pinchen'},heart:{label:'Herz',hand:'Direkt pinchen'}}
 }
};
export const normalizeLanguage = value => LANGUAGES.includes(value) ? value : 'en';
export const translate = (language,key) => TRANSLATIONS[normalizeLanguage(language)][key] ?? TRANSLATIONS.en[key];
