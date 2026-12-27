// Alpha Kosmetik Social Media Dashboard — Client Application (DE / EN)

const I18N = {
  de: {
    pageTitle: 'Alpha Kosmetik · Social Media Studio',
    navCreate: 'Beitrag erstellen',
    navHistory: 'Geplant & Verlauf',
    navEmail: 'E-Mail',
    navSettings: 'Einstellungen',
    step1Title: 'Foto oder Video',
    step1Subtitle: 'Laden Sie ein Foto oder CapCut-Video hoch – oder gestalten Sie eine Canva-Vorlage.',
    dropzoneTitle: 'Foto oder Video hier ablegen oder klicken',
    dropzoneHint: 'Unterstützt JPG, PNG sowie MP4 / MOV (auch direkt aus CapCut)',
    removeBtn: 'Entfernen',
    orDivider: 'oder',
    canvaToggleShow: 'Mit Vorlage gestalten (Studio & Canva)',
    canvaToggleHide: 'Vorlagen-Bereich ausblenden',
    canvaTemplateLabel: 'Vorlage auswählen',
    builtInGroupLabel: 'Alpha Studio Vorlagen (1080×1080)',
    canvaGroupLabel: 'Canva Pro Vorlagen',
    canvaDefaultTemplate: 'Canva Standard-Vorlage (EAHd_QML3bk)',
    canvaLoadingTemplates: 'Vorlagen werden geladen…',
    canvaPhotoLabel: 'Foto für die Vorlage (optional, falls oben noch kein Foto gewählt wurde)',
    canvaTitleLabel: 'Titel auf dem Bild',
    canvaTitlePlaceholder: 'z. B. PowerShape 3MAX+',
    canvaSubtitleLabel: 'Untertitel auf dem Bild',
    canvaSubtitlePlaceholder: 'z. B. Straffe Haut & weniger Cellulite',
    canvaGenerateBtn: 'Vorlage jetzt erstellen',
    canvaGeneratingBtn: 'Design wird erstellt…',
    canvaPreviewCaption: 'Ihre fertige Vorlage (1080×1080):',
    step2Title: 'Text & Hashtags',
    step2Subtitle: 'Wählen Sie eine Behandlung für einen passenden Text im stilvollen «Sie»-Ton.',
    noteLabel: 'Kurze Notiz (optional)',
    notePlaceholder: 'z. B. freie Termine diese Woche oder Frühlingsstimmung',
    generateCaptionBtn: 'Text mit KI erstellen',
    generatingCaptionBtn: 'Text wird erstellt…',
    captionLabel: 'Ihr Beitragstext (jederzeit anpassbar)',
    captionPlaceholder: 'Hier erscheint Ihr fertiger Beitragstext inklusive Hashtags…',
    charHint: "Empfohlen für Instagram: bis 2'200 Zeichen",
    step3Title: 'Veröffentlichen',
    step3Subtitle: 'Wählen Sie die Kanäle und ob der Beitrag sofort oder geplant erscheinen soll.',
    modeNow: 'Jetzt posten',
    modeSchedule: 'Später planen',
    dateLabel: 'Datum',
    timeLabel: 'Uhrzeit',
    timezoneNote: 'Zeitzone: Schweiz (Europe/Zurich)',
    submitNow: 'Jetzt veröffentlichen',
    submitSchedule: 'Beitrag jetzt planen',
    submittingNow: 'Wird veröffentlicht…',
    submittingSchedule: 'Wird geplant…',
    transferringCanva: 'Canva-Bild wird übertragen…',
    previewLabel: 'Live-Vorschau',
    igLocation: 'Schweiz · alpha-kosmetik.ch',
    phoneMediaPlaceholder: 'Ihr Foto oder Video erscheint hier in der Vorschau.',
    phoneCaptionPlaceholder: 'Ihr Beitragstext erscheint hier, sobald Sie Text schreiben oder erstellen lassen…',
    historyHeading: 'Geplant & Verlauf',
    autoRefreshNote: 'Live-Abgleich alle 10 Sek.',
    refreshBtn: 'Aktualisieren',
    settingsHeading: 'Einstellungen & Verbindungen',
    checkStatusBtn: 'Status prüfen',
    canvaConnectBtn: 'Mit Canva verbinden',
    canvaDisconnectBtn: 'Canva-Verbindung trennen',
    aiHeading: 'KI-Text',
    storageHeading: 'Speicher',
    logoutBtn: 'Abmelden',
    uploadPrep: 'Upload wird vorbereitet…',
    uploading: 'Datei wird hochgeladen…',
    uploadDone: 'Upload abgeschlossen',
    badgeVideo: 'Video',
    badgePhoto: 'Foto',
    badgeCanva: 'Canva',
    errInvalidFile: 'Bitte wählen Sie eine Bilddatei (JPG, PNG) oder ein Video (MP4, MOV).',
    errCanvaNeedInput: 'Bitte wählen Sie ein Foto oder geben Sie einen Titel für Ihre Canva-Vorlage ein.',
    okCanvaCreated: 'Ihre Vorlage wurde erfolgreich erstellt und in der Vorschau geladen.',
    okCanvaConnected: 'Canva Pro wurde erfolgreich verbunden!',
    okCanvaDisconnected: 'Canva-Verbindung wurde getrennt.',
    confirmCanvaDisconnect: 'Möchten Sie die Verbindung zu Canva trennen?',
    errNeedMedia: 'Bitte laden Sie in Schritt 1 zuerst ein Foto oder Video hoch.',
    infoStillUploading: 'Ihre Datei wird noch hochgeladen. Bitte warten Sie einen kurzen Moment.',
    errNeedCaption: 'Bitte erstellen oder schreiben Sie in Schritt 2 einen Beitragstext.',
    errNeedPlatform: 'Bitte wählen Sie mindestens Instagram oder Facebook aus.',
    errNeedScheduleDate: 'Bitte wählen Sie Datum und Uhrzeit für die geplante Veröffentlichung.',
    errFutureDate: 'Bitte wählen Sie einen Zeitpunkt in der Zukunft.',
    okScheduled: 'Wunderbar! Ihr Beitrag wurde erfolgreich geplant.',
    okPublished: 'Wunderbar! Ihr Beitrag wurde erfolgreich veröffentlicht.',
    loadingPosts: 'Beiträge werden geladen…',
    emptyPosts: 'Noch keine Beiträge vorhanden. Erstellen Sie Ihren ersten Beitrag im ersten Reiter.',
    statusScheduled: 'Geplant',
    statusPublished: 'Veröffentlicht',
    statusPartial: 'Teilweise',
    statusFailed: 'Fehlgeschlagen',
    scheduledForPrefix: 'Geplant für ',
    timeSuffix: ' Uhr',
    noImage: 'Kein Bild',
    retryBtn: 'Erneut versuchen',
    retryingBtn: 'Wird gesendet…',
    okRetried: 'Beitrag wurde erneut gesendet.',
    deleteBtn: 'Löschen',
    confirmDelete: 'Möchten Sie diesen Beitrag wirklich entfernen?',
    okDeleted: 'Beitrag wurde entfernt.',
    pillConnected: 'Verbunden',
    pillDisconnected: 'Nicht verbunden',
    pillNotConfigured: 'Noch nicht verbunden',
    pillConnError: 'Verbindungsfehler',
    pillNoAccount: 'Kein Konto verknüpft',
    pillReady: 'Bereit',
    pillNotSetup: 'Nicht eingerichtet',
    pillStorageSheets: 'Verbunden (Google Sheets)',
    pillLocalDev: 'Lokal (Testbetrieb)',
    pillError: 'Fehler',
    zernioNotConfigured: 'Zernio ist noch nicht eingerichtet. Bitte API-Schlüssel hinterlegen.',
    zernioNoAccounts: 'Bitte verbinden Sie Instagram und Facebook in Ihrem Zernio-Konto.',
    zernioConnected: 'Ihre Social-Media-Kanäle sind einsatzbereit.',
    canvaConnectedDetail: 'Canva Pro ist verbunden (Vorlage {id}).',
    canvaReadyToConnect: 'Klicken Sie unten auf «Mit Canva verbinden», um Vorlagen direkt zu gestalten.',
    canvaMissingSecret: 'Canva Client-Secret ist auf dem Server noch nicht hinterlegt.',
    openaiActive: 'Automatische Text- & Hashtag-Erstellung ist aktiv.',
    openaiMissing: 'OpenAI API-Schlüssel fehlt noch.',
    storageSheetsOk: 'Beiträge & Canva-Zugang werden dauerhaft in Google Sheets gespeichert.',
    storageLocalDetail: 'Google Sheets nicht konfiguriert – Daten werden lokal in data/store.json gespeichert.',
    alertsHeading: 'Brevo E-Mail',
    pillAlertsOn: 'Aktiv',
    pillAlertsOff: 'Nicht eingerichtet',
    alertsActive: 'Brevo aktiv für Beitrags-Benachrichtigungen & Newsletter.',
    alertsMissing: 'In Render BREVO_API_KEY, EMAIL_FROM und ALERT_EMAIL_TO setzen.',
    sendTestEmailBtn: 'Test-E-Mail senden',
    sendingTestEmail: 'Wird gesendet…',
    okTestEmail: 'Test-E-Mail wurde gesendet! Bitte Posteingang prüfen.',
    postLinkOpen: 'Beitrag ansehen',
    linksPending: 'Direktlinks erscheinen automatisch nach Veröffentlichung…',
    activeLabel: 'Aktiv',
    emailTabHeading: 'E-Mail-Kampagnen',
    campaignComposeTitle: 'Newsletter verfassen',
    campaignComposeSub: 'Schreiben Sie Ihre Nachricht, wählen Sie sofort oder später und klicken Sie auf Senden.',
    emailSubjectLabel: 'Betreff',
    emailSubjectPlaceholder: 'z. B. Kurze Neuigkeiten oder Frühlingsbehandlung',
    emailSubjectPromoTip: 'Tipp: Wörter wie «Promotion», «Sale» oder «Rabatt» leiten E-Mails bei Gmail oft in «Werbung». Klicken Sie auf «KI-Text erstellen», um den Betreff automatisch persönlich zu formulieren.',
    emailAiBtn: 'KI-Text erstellen',
    emailAiGenerating: 'Newsletter wird erstellt…',
    emailBodyLabel: 'Nachricht (formelle «Sie»-Anrede)',
    emailBodyPlaceholder: 'Schreiben Sie Ihre Nachricht an Ihre Kundinnen und Kunden…',
    emailImageLabel: 'Bild anhängen (optional, z. B. Gutschein)',
    emailImageUploading: 'Wird hochgeladen & gesendet…',
    emailSubmittingNow: 'E-Mail-Versand wird gestartet…',
    emailSubmittingSchedule: 'Newsletter wird geplant…',
    postProgressUploading: 'Medien werden hochgeladen…',
    postProgressSubmitting: 'Beitrag wird veröffentlicht…',
    postProgressScheduling: 'Beitrag wird eingeplant…',
    errEmailImageInvalid: 'Bitte wählen Sie eine gültige Bilddatei (JPG oder PNG) aus.',
    errEmailImageUpload: 'Das Bild konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut.',
    emailModeNow: 'Jetzt senden',
    emailModeSchedule: 'Später planen',
    emailSendNowBtn: 'Jetzt senden',
    emailScheduleBtn: 'Newsletter planen',
    campaignHistoryTitle: 'Kampagnen-Verlauf',
    campaignHistorySub: 'Übersicht über Ihre gesendeten und geplanten Newsletter.',
    subscribersTitle: 'Abonnenten',
    subscribersSub: 'Ihre aktiven Kontakte erhalten automatisch einen Abmeldelink am Ende jeder E-Mail.',
    subSearchPlaceholder: 'Abonnenten suchen…',
    subActiveLabel: 'Aktiv',
    subUnsubLabel: 'Abgemeldet',
    campDraft: 'Entwurf',
    campScheduled: 'Geplant',
    campSending: 'Wird gesendet',
    campSent: 'Gesendet',
    campResumeBtn: 'Fortsetzen',
    errNeedSubjectBody: 'Bitte geben Sie Betreff und Nachricht ein.',
    errNeedCampSchedule: 'Bitte wählen Sie Datum und Uhrzeit für die geplante Kampagne.',
    okCampScheduled: 'E-Mail-Kampagne wurde erfolgreich geplant.',
    okCampStarted: 'E-Mail-Kampagne gestartet! Der Versand läuft automatisch innerhalb des Tageslimits.',
    okSubAdded: 'Kontakt wurde hinzugefügt.',
    okSubImported: '{added} neue Kontakte importiert ({skipped} bereits vorhanden).',
    okSubDeleted: 'Kontakt wurde entfernt.',
    confirmDeleteSub: 'Möchten Sie diesen Kontakt wirklich löschen?',
    emptyCampaigns: 'Noch keine E-Mail-Kampagnen vorhanden.',
    emptySubscribers: 'Keine Abonnenten gefunden.',
  },
  en: {
    pageTitle: 'Alpha Kosmetik · Social Media Studio',
    navCreate: 'Create Post',
    navHistory: 'Scheduled & History',
    navEmail: 'Email',
    navSettings: 'Settings',
    step1Title: 'Photo or Video',
    step1Subtitle: 'Upload a photo or CapCut video – or generate a branded Canva template.',
    dropzoneTitle: 'Drop photo or video here, or click to browse',
    dropzoneHint: 'Supports JPG, PNG as well as MP4 / MOV (including CapCut exports)',
    removeBtn: 'Remove',
    orDivider: 'or',
    canvaToggleShow: 'Design with Template (Studio & Canva)',
    canvaToggleHide: 'Hide Template Designer',
    canvaTemplateLabel: 'Select template',
    builtInGroupLabel: 'Alpha Studio Templates (1080×1080)',
    canvaGroupLabel: 'Canva Pro Templates',
    canvaDefaultTemplate: 'Canva Default Template (EAHd_QML3bk)',
    canvaLoadingTemplates: 'Loading templates…',
    canvaPhotoLabel: 'Photo for template (optional if already uploaded above)',
    canvaTitleLabel: 'Title on image',
    canvaTitlePlaceholder: 'e.g. PowerShape 3MAX+',
    canvaSubtitleLabel: 'Subtitle on image',
    canvaSubtitlePlaceholder: 'e.g. Smooth skin & body contouring',
    canvaGenerateBtn: 'Generate Template Image',
    canvaGeneratingBtn: 'Creating design…',
    canvaPreviewCaption: 'Your generated template (1080×1080):',
    step2Title: 'Caption & Hashtags',
    step2Subtitle: 'Pick a treatment to generate a polished German ("Sie") salon caption.',
    noteLabel: 'Short note (optional)',
    notePlaceholder: 'e.g. open appointments this week or spring special',
    generateCaptionBtn: 'Generate Caption with AI',
    generatingCaptionBtn: 'Generating caption…',
    captionLabel: 'Your post caption (editable anytime)',
    captionPlaceholder: 'Your generated caption and hashtags will appear here…',
    charHint: 'Recommended for Instagram: up to 2,200 characters',
    step3Title: 'Publish',
    step3Subtitle: 'Choose your channels and whether to publish now or schedule for later.',
    modeNow: 'Post Now',
    modeSchedule: 'Schedule Later',
    dateLabel: 'Date',
    timeLabel: 'Time',
    timezoneNote: 'Timezone: Switzerland (Europe/Zurich)',
    submitNow: 'Publish Now',
    submitSchedule: 'Schedule Post',
    submittingNow: 'Publishing…',
    submittingSchedule: 'Scheduling…',
    transferringCanva: 'Uploading Canva image…',
    previewLabel: 'Live Preview',
    igLocation: 'Switzerland · alpha-kosmetik.ch',
    phoneMediaPlaceholder: 'Your photo or video preview will appear here.',
    phoneCaptionPlaceholder: 'Your post caption will appear here as you type or generate it…',
    historyHeading: 'Scheduled & History',
    autoRefreshNote: 'Auto-refreshing every 10s',
    refreshBtn: 'Refresh',
    settingsHeading: 'Settings & Connections',
    checkStatusBtn: 'Check Status',
    canvaConnectBtn: 'Connect with Canva',
    canvaDisconnectBtn: 'Disconnect Canva',
    aiHeading: 'AI Text',
    storageHeading: 'Storage',
    logoutBtn: 'Sign Out',
    uploadPrep: 'Preparing upload…',
    uploading: 'Uploading file…',
    uploadDone: 'Upload complete',
    badgeVideo: 'Video',
    badgePhoto: 'Photo',
    badgeCanva: 'Canva',
    errInvalidFile: 'Please select an image file (JPG, PNG) or a video (MP4, MOV).',
    errCanvaNeedInput: 'Please choose a photo or enter a title for your Canva template.',
    okCanvaCreated: 'Your template image was created and loaded into the preview.',
    okCanvaConnected: 'Canva Pro connected successfully!',
    okCanvaDisconnected: 'Canva connection disconnected.',
    confirmCanvaDisconnect: 'Do you want to disconnect Canva?',
    errNeedMedia: 'Please upload a photo or video in Step 1 first.',
    infoStillUploading: 'Your file is still uploading. Please wait a moment.',
    errNeedCaption: 'Please write or generate a caption in Step 2.',
    errNeedPlatform: 'Please select Instagram and/or Facebook.',
    errNeedScheduleDate: 'Please choose a date and time for scheduling.',
    errFutureDate: 'Please choose a date and time in the future.',
    okScheduled: 'Great! Your post has been scheduled.',
    okPublished: 'Great! Your post has been published.',
    loadingPosts: 'Loading posts…',
    emptyPosts: 'No posts yet. Create your first post in the first tab.',
    statusScheduled: 'Scheduled',
    statusPublished: 'Published',
    statusPartial: 'Partial',
    statusFailed: 'Failed',
    scheduledForPrefix: 'Scheduled for ',
    timeSuffix: '',
    noImage: 'No media',
    retryBtn: 'Retry',
    retryingBtn: 'Sending…',
    okRetried: 'Post re-sent successfully.',
    deleteBtn: 'Delete',
    confirmDelete: 'Are you sure you want to remove this post?',
    okDeleted: 'Post removed.',
    pillConnected: 'Connected',
    pillDisconnected: 'Disconnected',
    pillNotConfigured: 'Not connected yet',
    pillConnError: 'Connection error',
    pillNoAccount: 'No account linked',
    pillReady: 'Ready',
    pillNotSetup: 'Not configured',
    pillStorageSheets: 'Connected (Google Sheets)',
    pillLocalDev: 'Local (Dev Mode)',
    pillError: 'Error',
    zernioNotConfigured: 'Zernio is not configured yet. Add ZERNIO_API_KEY in environment variables.',
    zernioNoAccounts: 'Please connect Instagram and Facebook inside your Zernio account.',
    zernioConnected: 'Your social media channels are ready.',
    canvaConnectedDetail: 'Canva Pro is connected (Template {id}).',
    canvaReadyToConnect: 'Click "Connect with Canva" below to enable branded templates.',
    canvaMissingSecret: 'CANVA_CLIENT_SECRET is not configured on the server yet.',
    openaiActive: 'Automatic caption & hashtag generation is active.',
    openaiMissing: 'OPENAI_API_KEY is missing.',
    storageSheetsOk: 'Posts & Canva tokens are persisted in Google Sheets.',
    storageLocalDetail: 'Google Sheets not configured – storing locally in data/store.json.',
    alertsHeading: 'Brevo Email',
    pillAlertsOn: 'Active',
    pillAlertsOff: 'Not set',
    alertsActive: 'Brevo active for post alerts & email campaigns.',
    alertsMissing: 'Set BREVO_API_KEY, EMAIL_FROM, and ALERT_EMAIL_TO in Render.',
    sendTestEmailBtn: 'Send Test Email',
    sendingTestEmail: 'Sending…',
    okTestEmail: 'Test email sent! Please check your inbox.',
    postLinkOpen: 'View post',
    linksPending: 'Direct links will appear automatically once live…',
    activeLabel: 'Active',
    emailTabHeading: 'Email Campaigns',
    campaignComposeTitle: 'Compose Newsletter',
    campaignComposeSub: 'Write your message, choose now or later, and click Send.',
    emailSubjectLabel: 'Subject',
    emailSubjectPlaceholder: 'e.g. Short studio update or spring treatment',
    emailSubjectPromoTip: 'Tip: Words like "Promotion", "Sale" or "Rabatt" often sort emails into Gmail Promotions. Click "Generate with AI" to auto-rewrite the subject into a personal Primary-friendly title.',
    emailAiBtn: 'Generate with AI',
    emailAiGenerating: 'Generating newsletter…',
    emailBodyLabel: 'Message (formal German "Sie" tone)',
    emailBodyPlaceholder: 'Write your message to subscribers…',
    emailImageLabel: 'Attach image (optional, e.g. gift voucher)',
    emailImageUploading: 'Uploading & sending…',
    emailSubmittingNow: 'Starting email send…',
    emailSubmittingSchedule: 'Scheduling newsletter…',
    postProgressUploading: 'Uploading media…',
    postProgressSubmitting: 'Publishing post…',
    postProgressScheduling: 'Scheduling post…',
    errEmailImageInvalid: 'Please select a valid image file (JPG or PNG).',
    errEmailImageUpload: 'Could not upload the image. Please try again.',
    emailModeNow: 'Send Now',
    emailModeSchedule: 'Schedule Later',
    emailSendNowBtn: 'Send Now',
    emailScheduleBtn: 'Schedule Newsletter',
    campaignHistoryTitle: 'Campaign History',
    campaignHistorySub: 'Overview of your sent and scheduled newsletters.',
    subscribersTitle: 'Subscribers',
    subscribersSub: 'Your active contacts automatically receive an unsubscribe link at the bottom of every email.',
    subSearchPlaceholder: 'Search subscribers…',
    subActiveLabel: 'Active',
    subUnsubLabel: 'Unsubscribed',
    campDraft: 'Draft',
    campScheduled: 'Scheduled',
    campSending: 'Sending',
    campSent: 'Sent',
    campResumeBtn: 'Resume',
    errNeedSubjectBody: 'Please enter both a subject and message.',
    errNeedCampSchedule: 'Please choose a date and time for scheduling.',
    okCampScheduled: 'Email campaign scheduled successfully.',
    okCampStarted: 'Email campaign started! Sending automatically within your daily limit.',
    okSubAdded: 'Subscriber added.',
    okSubImported: 'Imported {added} new subscribers ({skipped} already existed).',
    okSubDeleted: 'Subscriber removed.',
    confirmDeleteSub: 'Are you sure you want to delete this subscriber?',
    emptyCampaigns: 'No email campaigns yet.',
    emptySubscribers: 'No subscribers found.',
  },
};

const state = {
  lang: localStorage.getItem('alpha_lang') === 'en' ? 'en' : 'de',
  activeTab: 'erstellen',
  selectedTreatment: '',
  media: {
    publicUrl: '',
    localPreviewUrl: '',
    mediaType: 'image',
    filename: '',
    uploading: false,
    fromCanva: false,
    canvaDesignId: '',
    rawFile: null,
  },
  mode: 'now', // 'now' | 'schedule'
  emailMode: 'now', // 'now' | 'schedule'
  emailImage: {
    publicUrl: '',
    localPreviewUrl: '',
    filename: '',
    uploading: false,
    fallbackAttachment: null,
  },
  submitting: false,
  canvaGenerating: false,
  canvaTemplatesLoaded: false,
  canvaTemplates: [],
  builtInTemplates: [
    { id: 'builtin:8', name: 'Vorlage 8 – Zitat & Review' },
    { id: 'builtin:1', name: 'Vorlage 1 – Minimaler Rahmen' },
    { id: 'builtin:9', name: 'Vorlage 9 – Magazin-Stil' },
    { id: 'builtin:3', name: 'Vorlage 3 – Dunkler Luxus (Graphit)' },
  ],
  autoRefreshTimer: null,
  emailRefreshTimer: null,
  allSubscribers: [],
  lastStatusData: null,
};

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.de[key] ?? key;
}

// DOM References
const langBtns = document.querySelectorAll('.lang-btn');
const navTabs = document.querySelectorAll('.nav-tab');
const tabPanels = document.querySelectorAll('.tab-panel');
const globalBanner = document.getElementById('globalBanner');
const globalBannerText = document.getElementById('globalBannerText');
const globalBannerClose = document.getElementById('globalBannerClose');

const dropzone = document.getElementById('dropzone');
const mediaFileInput = document.getElementById('mediaFileInput');
const uploadProgress = document.getElementById('uploadProgress');
const progressBarFill = document.getElementById('progressBarFill');
const progressStatusText = document.getElementById('progressStatusText');
const progressPercentText = document.getElementById('progressPercentText');
const mediaSelectedBar = document.getElementById('mediaSelectedBar');
const mediaTypeBadge = document.getElementById('mediaTypeBadge');
const mediaSelectedName = document.getElementById('mediaSelectedName');
const clearMediaBtn = document.getElementById('clearMediaBtn');

const toggleCanvaBtn = document.getElementById('toggleCanvaBtn');
const canvaPanel = document.getElementById('canvaPanel');
const canvaTemplateSelect = document.getElementById('canvaTemplateSelect');
const canvaTemplateThumb = document.getElementById('canvaTemplateThumb');
const canvaPhotoInput = document.getElementById('canvaPhotoInput');
const canvaTitleInput = document.getElementById('canvaTitleInput');
const canvaSubtitleInput = document.getElementById('canvaSubtitleInput');
const generateCanvaBtn = document.getElementById('generateCanvaBtn');
const canvaResultPreview = document.getElementById('canvaResultPreview');
const canvaPreviewImg = document.getElementById('canvaPreviewImg');

const treatmentChips = document.querySelectorAll('#treatmentChips .chip-btn');
const noteInput = document.getElementById('noteInput');
const generateCaptionBtn = document.getElementById('generateCaptionBtn');
const captionInput = document.getElementById('captionInput');
const charCount = document.getElementById('charCount');

const platformInstagram = document.getElementById('platformInstagram');
const platformFacebook = document.getElementById('platformFacebook');
const igCheckCard = document.getElementById('igCheckCard');
const fbCheckCard = document.getElementById('fbCheckCard');
const modeNowBtn = document.getElementById('modeNowBtn');
const modeScheduleBtn = document.getElementById('modeScheduleBtn');
const scheduleFields = document.getElementById('scheduleFields');
const scheduleDateInput = document.getElementById('scheduleDateInput');
const scheduleTimeInput = document.getElementById('scheduleTimeInput');
const submitPostBtn = document.getElementById('submitPostBtn');
const postSubmitStatus = document.getElementById('postSubmitStatus');

const phoneMediaBox = document.getElementById('phoneMediaBox');
const phoneCaptionBox = document.getElementById('phoneCaptionBox');

const refreshPostsBtn = document.getElementById('refreshPostsBtn');
const postsList = document.getElementById('postsList');

const refreshStatusBtn = document.getElementById('refreshStatusBtn');
const logoutBtn = document.getElementById('logoutBtn');
const canvaConnectBtn = document.getElementById('canvaConnectBtn');
const canvaDisconnectBtn = document.getElementById('canvaDisconnectBtn');
const sendTestEmailBtn = document.getElementById('sendTestEmailBtn');

// Tab 3 DOM References (declared before applyLanguage & init to avoid TDZ)
const emailDailyLimitBadge = document.getElementById('emailDailyLimitBadge');
const emailTestModeBanner = document.getElementById('emailTestModeBanner');
const emailTestModeText = document.getElementById('emailTestModeText');
const refreshEmailTabBtn = document.getElementById('refreshEmailTabBtn');
const emailSubjectInput = document.getElementById('emailSubjectInput');
const emailSubjectHint = document.getElementById('emailSubjectHint');
const generateEmailAiBtn = document.getElementById('generateEmailAiBtn');
const emailBodyInput = document.getElementById('emailBodyInput');
const emailImageInput = document.getElementById('emailImageInput');
const emailImagePreviewBar = document.getElementById('emailImagePreviewBar');
const emailImagePreviewImg = document.getElementById('emailImagePreviewImg');
const emailImageName = document.getElementById('emailImageName');
const removeEmailImageBtn = document.getElementById('removeEmailImageBtn');
const emailModeNowBtn = document.getElementById('emailModeNowBtn');
const emailModeScheduleBtn = document.getElementById('emailModeScheduleBtn');
const emailScheduleFields = document.getElementById('emailScheduleFields');
const emailScheduleDateInput = document.getElementById('emailScheduleDateInput');
const emailScheduleTimeInput = document.getElementById('emailScheduleTimeInput');
const submitEmailCampaignBtn = document.getElementById('submitEmailCampaignBtn');
const emailSubmitStatus = document.getElementById('emailSubmitStatus');
const campaignsList = document.getElementById('campaignsList');
const subActivePill = document.getElementById('subActivePill');
const subUnsubPill = document.getElementById('subUnsubPill');
const subSearchInput = document.getElementById('subSearchInput');
const subscribersList = document.getElementById('subscribersList');

// ---------------------------------------------------------------------------
// Language Switcher (DE / EN)
// ---------------------------------------------------------------------------
function applyLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'de';
  localStorage.setItem('alpha_lang', state.lang);
  document.documentElement.lang = state.lang;
  document.title = t('pageTitle');

  langBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });

  toggleCanvaBtn.textContent = canvaPanel.classList.contains('visible')
    ? t('canvaToggleHide')
    : t('canvaToggleShow');

  if (!state.canvaGenerating) {
    generateCanvaBtn.textContent = t('canvaGenerateBtn');
  }
  if (!state.submitting) {
    submitPostBtn.textContent =
      state.mode === 'schedule' ? t('submitSchedule') : t('submitNow');
  }
  if (submitEmailCampaignBtn) {
    submitEmailCampaignBtn.textContent =
      state.emailMode === 'schedule' ? t('emailScheduleBtn') : t('emailSendNowBtn');
  }

  updatePhoneMediaPreview();
  updatePhoneCaptionPreview();

  if (state.activeTab === 'verlauf') {
    loadPosts();
  } else if (state.activeTab === 'email') {
    loadEmailTab();
  } else if (state.activeTab === 'einstellungen' && state.lastStatusData) {
    renderStatus(state.lastStatusData);
  }
  if (typeof updateEmailSubjectHint === 'function') {
    updateEmailSubjectHint();
  }
  renderTemplateOptions();
}

langBtns.forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

// ---------------------------------------------------------------------------
// Helpers & Banners
// ---------------------------------------------------------------------------
function setButtonLoading(btn, loading, labelText) {
  if (!btn) return;
  btn.disabled = Boolean(loading);
  btn.textContent = '';
  if (loading) {
    const spinner = document.createElement('span');
    spinner.className = 'btn-spinner';
    spinner.setAttribute('aria-hidden', 'true');
    const txt = document.createElement('span');
    txt.textContent = labelText || '';
    btn.appendChild(spinner);
    btn.appendChild(txt);
  } else {
    btn.textContent = labelText || '';
  }
}

function setSubmitProgress(noteEl, message) {
  if (!noteEl) return;
  noteEl.textContent = '';
  if (!message) {
    noteEl.hidden = true;
    return;
  }
  const spinner = document.createElement('span');
  spinner.className = 'btn-spinner';
  spinner.setAttribute('aria-hidden', 'true');
  const txt = document.createElement('span');
  txt.textContent = message;
  noteEl.appendChild(spinner);
  noteEl.appendChild(txt);
  noteEl.hidden = false;
}

function showBanner(message, type = 'info') {
  globalBannerText.textContent = message;
  globalBanner.className = `banner visible ${type}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function hideBanner() {
  globalBanner.className = 'banner';
  globalBannerText.textContent = '';
}

globalBannerClose.addEventListener('click', hideBanner);

async function apiFetch(url, options = {}) {
  const res = await fetch(url, options);
  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status}).`);
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

// ---------------------------------------------------------------------------
// Navigation Tabs
// ---------------------------------------------------------------------------
function startAutoRefresh() {
  if (state.autoRefreshTimer) return;
  state.autoRefreshTimer = setInterval(() => {
    if (state.activeTab === 'verlauf' && document.visibilityState === 'visible') {
      loadPosts({ silent: true });
    }
  }, 10000);
}

function stopAutoRefresh() {
  if (state.autoRefreshTimer) {
    clearInterval(state.autoRefreshTimer);
    state.autoRefreshTimer = null;
  }
}

function switchTab(tabName) {
  state.activeTab = tabName;
  try {
    sessionStorage.setItem('alpha_active_tab', tabName);
  } catch {
    // ignore storage restriction
  }
  navTabs.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  tabPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });

  if (tabName === 'verlauf') {
    loadPosts();
    startAutoRefresh();
    stopEmailAutoRefresh();
  } else if (tabName === 'email') {
    stopAutoRefresh();
    loadEmailTab();
    startEmailAutoRefresh();
  } else {
    stopAutoRefresh();
    stopEmailAutoRefresh();
    if (tabName === 'einstellungen') {
      loadStatus();
    }
  }
}

navTabs.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ---------------------------------------------------------------------------
// Live Preview Updates
// ---------------------------------------------------------------------------
function updatePhoneMediaPreview() {
  const src = state.media.localPreviewUrl || state.media.publicUrl;
  phoneMediaBox.innerHTML = '';

  if (!src) {
    const placeholder = document.createElement('div');
    placeholder.className = 'ig-media-placeholder';
    placeholder.textContent = t('phoneMediaPlaceholder');
    phoneMediaBox.appendChild(placeholder);
    return;
  }

  if (state.media.mediaType === 'video') {
    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    phoneMediaBox.appendChild(video);
  } else {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Preview';
    phoneMediaBox.appendChild(img);
  }
}

function updatePhoneCaptionPreview() {
  const text = captionInput.value.trim();
  const len = captionInput.value.length;
  const locale = state.lang === 'en' ? 'en-US' : 'de-CH';
  charCount.textContent = `${len.toLocaleString(locale)} / ${(2200).toLocaleString(locale)}`;

  if (!text) {
    phoneCaptionBox.innerHTML = '';
    const span = document.createElement('span');
    span.className = 'ig-caption-placeholder';
    span.textContent = t('phoneCaptionPlaceholder');
    phoneCaptionBox.appendChild(span);
  } else {
    phoneCaptionBox.textContent = captionInput.value;
  }
}

captionInput.addEventListener('input', updatePhoneCaptionPreview);

// ---------------------------------------------------------------------------
// Step 1: Direct Media Upload via Zernio Presign
// ---------------------------------------------------------------------------
function uploadFileWithProgress(uploadUrl, fileOrBlob, contentType, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl, true);
    xhr.setRequestHeader('Content-Type', contentType || 'application/octet-stream');

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Direct upload failed (HTTP ${xhr.status}).`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error while uploading media.'));
    });

    xhr.send(fileOrBlob);
  });
}

async function presignAndUploadBlob(fileOrBlob, filename, contentType, onProgress) {
  const presign = await apiFetch('/api/media/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename,
      contentType,
      size: fileOrBlob.size,
    }),
  });
  await uploadFileWithProgress(presign.uploadUrl, fileOrBlob, contentType, onProgress);
  return presign.publicUrl;
}

async function uploadBlobToZernio(fileOrBlob, filename, contentType) {
  uploadProgress.classList.add('visible');
  progressBarFill.style.width = '5%';
  progressStatusText.textContent = t('uploadPrep');
  progressPercentText.textContent = '5%';

  progressStatusText.textContent = t('uploading');
  const publicUrl = await presignAndUploadBlob(fileOrBlob, filename, contentType, (pct) => {
    const scaled = Math.max(10, pct);
    progressBarFill.style.width = `${scaled}%`;
    progressPercentText.textContent = `${scaled}%`;
  });

  progressStatusText.textContent = t('uploadDone');
  progressPercentText.textContent = '100%';
  setTimeout(() => {
    uploadProgress.classList.remove('visible');
  }, 900);

  return publicUrl;
}

function resetMediaState() {
  if (state.media.localPreviewUrl && state.media.localPreviewUrl.startsWith('blob:')) {
    URL.revokeObjectURL(state.media.localPreviewUrl);
  }
  state.media = {
    publicUrl: '',
    localPreviewUrl: '',
    mediaType: 'image',
    filename: '',
    uploading: false,
    fromCanva: false,
    canvaDesignId: '',
    rawFile: null,
  };
  mediaFileInput.value = '';
  mediaSelectedBar.classList.remove('visible');
  uploadProgress.classList.remove('visible');
  canvaResultPreview.classList.remove('visible');
  updatePhoneMediaPreview();
}

clearMediaBtn.addEventListener('click', resetMediaState);

async function detectImageFormat(file) {
  try {
    const buf = await file.slice(0, 12).arrayBuffer();
    const b = new Uint8Array(buf);
    if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
      return 'jpeg';
    }
    if (b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
      return 'png';
    }
  } catch {
    // fallback to conversion
  }
  return 'other';
}

async function ensureInstagramSafeImage(file) {
  const fmt = await detectImageFormat(file);
  if (fmt === 'jpeg') {
    if (file.type === 'image/jpeg') return file;
    return new File([file], file.name.replace(/\.[^.]+$/, '') + '.jpg', {
      type: 'image/jpeg',
    });
  }
  if (fmt === 'png') {
    if (file.type === 'image/png') return file;
    return new File([file], file.name.replace(/\.[^.]+$/, '') + '.png', {
      type: 'image/png',
    });
  }

  // Convert WebP (including WhatsApp .jpg files that are secretly WebP), AVIF, etc. to real JPEG
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Bild konnte im Browser nicht verarbeitet werden.'));
      el.src = objectUrl;
    });

    const maxDim = 2160;
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const jpegBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('JPEG-Konvertierung fehlgeschlagen.'))),
        'image/jpeg',
        0.92
      );
    });

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'alpha-kosmetik';
    return new File([jpegBlob], `${baseName}.jpg`, { type: 'image/jpeg' });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function handleFileSelected(file) {
  if (!file) return;
  hideBanner();

  const isVideo =
    file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(file.name);
  const isImage =
    file.type.startsWith('image/') ||
    /\.(jpe?g|jfif|png|webp|avif|gif|bmp|heic|heif|svg)$/i.test(file.name);
  if (!isVideo && !isImage) {
    showBanner(t('errInvalidFile'), 'error');
    return;
  }

  let uploadFile = file;
  if (isImage) {
    try {
      uploadFile = await ensureInstagramSafeImage(file);
    } catch (err) {
      showBanner(err.message, 'error');
      return;
    }
  }

  if (state.media.localPreviewUrl && state.media.localPreviewUrl.startsWith('blob:')) {
    URL.revokeObjectURL(state.media.localPreviewUrl);
  }

  const localUrl = URL.createObjectURL(uploadFile);
  state.media = {
    publicUrl: '',
    localPreviewUrl: localUrl,
    mediaType: isVideo ? 'video' : 'image',
    filename: uploadFile.name,
    uploading: true,
    fromCanva: false,
    canvaDesignId: '',
    rawFile: isImage ? uploadFile : null,
  };

  mediaTypeBadge.textContent = isVideo ? t('badgeVideo') : t('badgePhoto');
  mediaSelectedName.textContent = uploadFile.name;
  mediaSelectedBar.classList.add('visible');
  updatePhoneMediaPreview();

  try {
    const publicUrl = await uploadBlobToZernio(
      uploadFile,
      uploadFile.name,
      uploadFile.type || (isVideo ? 'video/mp4' : 'image/jpeg')
    );
    state.media.publicUrl = publicUrl;
    state.media.uploading = false;
  } catch (err) {
    state.media.uploading = false;
    uploadProgress.classList.remove('visible');
    showBanner(err.message, 'error');
  }
}

dropzone.addEventListener('click', () => mediaFileInput.click());
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    mediaFileInput.click();
  }
});

mediaFileInput.addEventListener('change', (e) => {
  if (e.target.files?.[0]) {
    handleFileSelected(e.target.files[0]);
  }
});

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('dragover');
});

dropzone.addEventListener('dragleave', () => {
  dropzone.classList.remove('dragover');
});

dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  if (e.dataTransfer?.files?.[0]) {
    handleFileSelected(e.dataTransfer.files[0]);
  }
});

// ---------------------------------------------------------------------------
// Step 1b: Built-in Alpha Studio & Canva Brand Template Generator
// ---------------------------------------------------------------------------
function updateTemplateThumb() {
  const selectedId = canvaTemplateSelect.value;
  const found = state.canvaTemplates.find((tpl) => tpl.id === selectedId);
  if (found && found.thumbnailUrl) {
    canvaTemplateThumb.src = found.thumbnailUrl;
    canvaTemplateThumb.alt = found.title || '';
    canvaTemplateThumb.classList.add('visible');
  } else {
    canvaTemplateThumb.classList.remove('visible');
    canvaTemplateThumb.removeAttribute('src');
  }
}

function renderTemplateOptions(preferredId = '') {
  if (!canvaTemplateSelect) return;
  const prevVal = preferredId || canvaTemplateSelect.value || 'builtin:8';

  canvaTemplateSelect.innerHTML = '';

  const builtInGroup = document.createElement('optgroup');
  builtInGroup.label = t('builtInGroupLabel');
  for (const tpl of state.builtInTemplates) {
    const opt = document.createElement('option');
    opt.value = tpl.id;
    opt.textContent = tpl.name;
    builtInGroup.appendChild(opt);
  }
  canvaTemplateSelect.appendChild(builtInGroup);

  const validCanva = (state.canvaTemplates || []).filter(
    (tpl) => tpl && tpl.id && String(tpl.title || '').trim()
  );
  if (validCanva.length > 0) {
    const canvaGroup = document.createElement('optgroup');
    canvaGroup.label = t('canvaGroupLabel');
    for (const tpl of validCanva) {
      const opt = document.createElement('option');
      opt.value = tpl.id;
      opt.textContent = tpl.title;
      canvaGroup.appendChild(opt);
    }
    canvaTemplateSelect.appendChild(canvaGroup);
  }

  const allValues = Array.from(canvaTemplateSelect.options).map((o) => o.value);
  if (allValues.includes(prevVal)) {
    canvaTemplateSelect.value = prevVal;
  } else {
    canvaTemplateSelect.value = 'builtin:8';
  }
  updateTemplateThumb();
}

async function loadCanvaTemplates() {
  if (state.canvaTemplatesLoaded) return;
  try {
    const [posterRes, canvaRes] = await Promise.allSettled([
      apiFetch('/api/poster/templates'),
      apiFetch('/api/canva/templates'),
    ]);

    if (posterRes.status === 'fulfilled' && Array.isArray(posterRes.value?.templates)) {
      state.builtInTemplates = posterRes.value.templates.map((tpl) => ({
        id: `builtin:${tpl.id}`,
        name: tpl.name,
      }));
    }

    if (canvaRes.status === 'fulfilled' && Array.isArray(canvaRes.value?.templates)) {
      state.canvaTemplates = canvaRes.value.templates;
    }
    state.canvaTemplatesLoaded = true;
    renderTemplateOptions();
  } catch {
    renderTemplateOptions();
  }
}

canvaTemplateSelect.addEventListener('change', updateTemplateThumb);

toggleCanvaBtn.addEventListener('click', () => {
  const isOpen = canvaPanel.classList.toggle('visible');
  toggleCanvaBtn.textContent = isOpen ? t('canvaToggleHide') : t('canvaToggleShow');
  if (isOpen) {
    loadCanvaTemplates();
  }
});

generateCanvaBtn.addEventListener('click', async () => {
  if (state.canvaGenerating) return;
  hideBanner();

  const selectedTemplate = canvaTemplateSelect.value || 'builtin:8';
  const isBuiltIn = selectedTemplate.startsWith('builtin:');
  const title = canvaTitleInput.value.trim();
  const subtitle = canvaSubtitleInput.value.trim();
  const chosenFile = canvaPhotoInput.files?.[0] || state.media.rawFile || null;

  if (!isBuiltIn && !chosenFile && !title && !subtitle) {
    showBanner(t('errCanvaNeedInput'), 'error');
    return;
  }

  state.canvaGenerating = true;
  generateCanvaBtn.disabled = true;
  generateCanvaBtn.textContent = t('canvaGeneratingBtn');

  try {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('subtitle', subtitle);

    if (isBuiltIn) {
      formData.append('templateId', selectedTemplate.replace(/^builtin:/, ''));
    } else if (selectedTemplate) {
      formData.append('brandTemplateId', selectedTemplate);
    }

    if (chosenFile) {
      const safeCanvaFile = await ensureInstagramSafeImage(chosenFile);
      formData.append('file', safeCanvaFile);
    } else if (state.media.publicUrl && state.media.mediaType === 'image') {
      formData.append('imageUrl', state.media.publicUrl);
    }

    const endpoint = isBuiltIn ? '/api/poster/generate' : '/api/canva/generate';
    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });
    if (res.status === 401) {
      window.location.href = '/login';
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Template generation failed.');
      err.code = data.code;
      throw err;
    }

    const previewSrc = data.previewUrl || data.dataUri || data.exportUrl;
    canvaPreviewImg.src = previewSrc;
    canvaResultPreview.classList.add('visible');

    const designOrPosterId = data.posterId || data.designId || '';
    state.media = {
      publicUrl: '',
      localPreviewUrl: previewSrc,
      mediaType: 'image',
      filename: isBuiltIn
        ? `${designOrPosterId || 'alpha-poster'}.png`
        : `canva-${designOrPosterId}.png`,
      uploading: false,
      fromCanva: true,
      canvaDesignId: isBuiltIn ? '' : designOrPosterId,
      rawFile: chosenFile,
    };

    mediaTypeBadge.textContent = isBuiltIn ? 'Studio' : t('badgeCanva');
    mediaSelectedName.textContent = isBuiltIn
      ? `${data.templateName || 'Studio'} (${title || '1080×1080'})`
      : `Canva (${title || 'Template'})`;
    mediaSelectedBar.classList.add('visible');
    updatePhoneMediaPreview();

    showBanner(t('okCanvaCreated'), 'success');
  } catch (err) {
    if (err.code === 'CANVA_NOT_CONNECTED') {
      showBanner(err.message, 'info');
    } else {
      showBanner(err.message, 'error');
    }
  } finally {
    state.canvaGenerating = false;
    generateCanvaBtn.disabled = false;
    generateCanvaBtn.textContent = t('canvaGenerateBtn');
  }
});

// ---------------------------------------------------------------------------
// Step 2: OpenAI Caption Generator
// ---------------------------------------------------------------------------
treatmentChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const val = chip.dataset.treatment;
    if (state.selectedTreatment === val) {
      state.selectedTreatment = '';
      chip.classList.remove('active');
    } else {
      state.selectedTreatment = val;
      treatmentChips.forEach((c) => c.classList.toggle('active', c === chip));
    }
  });
});

generateCaptionBtn.addEventListener('click', async () => {
  hideBanner();
  generateCaptionBtn.disabled = true;
  generateCaptionBtn.textContent = t('generatingCaptionBtn');

  try {
    const data = await apiFetch('/api/caption', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        treatment: state.selectedTreatment,
        note: noteInput.value.trim(),
        mediaType: state.media.mediaType,
      }),
    });

    captionInput.value = data.caption || '';
    updatePhoneCaptionPreview();
  } catch (err) {
    showBanner(err.message, 'error');
  } finally {
    generateCaptionBtn.disabled = false;
    generateCaptionBtn.textContent = t('generateCaptionBtn');
  }
});

// ---------------------------------------------------------------------------
// Step 3: Publish / Schedule Controls
// ---------------------------------------------------------------------------
function syncCheckCardStyle() {
  igCheckCard.classList.toggle('checked', platformInstagram.checked);
  fbCheckCard.classList.toggle('checked', platformFacebook.checked);
}

platformInstagram.addEventListener('change', syncCheckCardStyle);
platformFacebook.addEventListener('change', syncCheckCardStyle);

function setDefaultScheduleDateTime() {
  if (scheduleDateInput.value && scheduleTimeInput.value) return;
  const now = new Date(Date.now() + 60 * 60 * 1000);
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Zurich',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(now)
    .split(' ');
  if (parts.length === 2) {
    scheduleDateInput.value = parts[0];
    scheduleTimeInput.value = parts[1];
  }
}

function setMode(mode) {
  state.mode = mode;
  modeNowBtn.classList.toggle('active', mode === 'now');
  modeScheduleBtn.classList.toggle('active', mode === 'schedule');
  scheduleFields.classList.toggle('visible', mode === 'schedule');

  if (mode === 'schedule') {
    setDefaultScheduleDateTime();
    submitPostBtn.textContent = t('submitSchedule');
  } else {
    submitPostBtn.textContent = t('submitNow');
  }
}

modeNowBtn.addEventListener('click', () => setMode('now'));
modeScheduleBtn.addEventListener('click', () => setMode('schedule'));

function zurichDateTimeToIso(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const utcGuess = new Date(Date.UTC(y, m - 1, d, hh, mm, 0));

  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Zurich',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const map = {};
  for (const p of fmt.formatToParts(utcGuess)) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const zurichAsUtc = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    map.hour === 24 ? 0 : map.hour,
    map.minute,
    map.second
  );
  const offsetMs = zurichAsUtc - utcGuess.getTime();
  return new Date(utcGuess.getTime() - offsetMs).toISOString();
}

submitPostBtn.addEventListener('click', async () => {
  if (state.submitting) return;
  hideBanner();

  const caption = captionInput.value.trim();
  const platforms = [];
  if (platformInstagram.checked) platforms.push('instagram');
  if (platformFacebook.checked) platforms.push('facebook');

  if (!state.media.localPreviewUrl && !state.media.publicUrl) {
    showBanner(t('errNeedMedia'), 'error');
    return;
  }
  if (state.media.uploading) {
    showBanner(t('infoStillUploading'), 'info');
    return;
  }
  if (!caption) {
    showBanner(t('errNeedCaption'), 'error');
    return;
  }
  if (platforms.length === 0) {
    showBanner(t('errNeedPlatform'), 'error');
    return;
  }

  let scheduledFor = '';
  if (state.mode === 'schedule') {
    if (!scheduleDateInput.value || !scheduleTimeInput.value) {
      showBanner(t('errNeedScheduleDate'), 'error');
      return;
    }
    scheduledFor = zurichDateTimeToIso(scheduleDateInput.value, scheduleTimeInput.value);
    if (new Date(scheduledFor) <= new Date()) {
      showBanner(t('errFutureDate'), 'error');
      return;
    }
  }

  state.submitting = true;
  const submittingLabel =
    state.mode === 'schedule' ? t('submittingSchedule') : t('submittingNow');
  setButtonLoading(submitPostBtn, true, submittingLabel);
  setSubmitProgress(
    postSubmitStatus,
    state.mode === 'schedule' ? t('postProgressScheduling') : t('postProgressSubmitting')
  );

  try {
    if (state.media.fromCanva && !state.media.publicUrl) {
      setButtonLoading(submitPostBtn, true, t('transferringCanva'));
      setSubmitProgress(postSubmitStatus, t('postProgressUploading'));
      const imgRes = await fetch(state.media.localPreviewUrl);
      if (!imgRes.ok) {
        throw new Error('Canva image could not be loaded.');
      }
      const blob = await imgRes.blob();
      state.media.publicUrl = await uploadBlobToZernio(
        blob,
        state.media.filename || 'canva-design.png',
        blob.type || 'image/png'
      );
      setButtonLoading(submitPostBtn, true, submittingLabel);
      setSubmitProgress(
        postSubmitStatus,
        state.mode === 'schedule' ? t('postProgressScheduling') : t('postProgressSubmitting')
      );
    }

    if (!state.media.publicUrl) {
      throw new Error(t('errNeedMedia'));
    }

    await apiFetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        caption,
        mediaUrl: state.media.publicUrl,
        mediaType: state.media.mediaType,
        platforms,
        mode: state.mode,
        scheduledFor,
        canvaDesignId: state.media.canvaDesignId || '',
      }),
    });

    showBanner(state.mode === 'schedule' ? t('okScheduled') : t('okPublished'), 'success');

    resetMediaState();
    captionInput.value = '';
    noteInput.value = '';
    state.selectedTreatment = '';
    treatmentChips.forEach((c) => c.classList.remove('active'));
    updatePhoneCaptionPreview();
  } catch (err) {
    showBanner(err.message, 'error');
  } finally {
    state.submitting = false;
    setButtonLoading(
      submitPostBtn,
      false,
      state.mode === 'schedule' ? t('submitSchedule') : t('submitNow')
    );
    setSubmitProgress(postSubmitStatus, '');
  }
});

// ---------------------------------------------------------------------------
// Tab 2: Geplant & Verlauf
// ---------------------------------------------------------------------------
function formatZurichDate(isoStr) {
  if (!isoStr) return '';
  try {
    const locale = state.lang === 'en' ? 'en-GB' : 'de-CH';
    return (
      new Intl.DateTimeFormat(locale, {
        timeZone: 'Europe/Zurich',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(isoStr)) + t('timeSuffix')
    );
  } catch {
    return isoStr;
  }
}

function formatPlatformNames(platforms) {
  return (platforms || [])
    .map((p) => (p === 'instagram' ? 'Instagram' : p === 'facebook' ? 'Facebook' : p))
    .join(' · ');
}

function getStatusInfo(status) {
  const map = {
    scheduled: { text: t('statusScheduled'), cls: 'status-scheduled' },
    published: { text: t('statusPublished'), cls: 'status-published' },
    partial: { text: t('statusPartial'), cls: 'status-partial' },
    failed: { text: t('statusFailed'), cls: 'status-failed' },
  };
  return map[status] || map.scheduled;
}

async function loadPosts({ silent = false } = {}) {
  if (!silent) {
    postsList.innerHTML = `<div class="empty-state">${t('loadingPosts')}</div>`;
  }
  try {
    const data = await apiFetch('/api/posts');
    const posts = data.posts || [];

    if (posts.length === 0) {
      postsList.innerHTML = `<div class="empty-state">${t('emptyPosts')}</div>`;
      return;
    }

    postsList.innerHTML = '';
    for (const post of posts) {
      const card = document.createElement('article');
      card.className = 'post-item';

      const thumb = document.createElement('div');
      thumb.className = 'post-thumb';
      if (post.mediaUrl && post.mediaType === 'video') {
        thumb.innerHTML = `<span>&#127909; ${t('badgeVideo')}</span>`;
      } else if (post.mediaUrl) {
        const img = document.createElement('img');
        img.src = post.mediaUrl;
        img.alt = 'Post media';
        thumb.appendChild(img);
      } else {
        thumb.textContent = t('noImage');
      }

      const content = document.createElement('div');
      const metaTop = document.createElement('div');
      metaTop.className = 'post-meta-top';

      const st = getStatusInfo(post.status);
      const badge = document.createElement('span');
      badge.className = `status-badge ${st.cls}`;
      badge.textContent = st.text;
      metaTop.appendChild(badge);

      if (post.platforms?.length) {
        const plat = document.createElement('span');
        plat.className = 'post-platforms';
        plat.textContent = formatPlatformNames(post.platforms);
        metaTop.appendChild(plat);
      }

      const dateEl = document.createElement('span');
      dateEl.className = 'post-date';
      dateEl.textContent =
        post.status === 'scheduled' && post.scheduledFor
          ? `${t('scheduledForPrefix')}${formatZurichDate(post.scheduledFor)}`
          : formatZurichDate(post.publishedAt || post.createdAt);
      metaTop.appendChild(dateEl);

      const excerpt = document.createElement('div');
      excerpt.className = 'post-caption-excerpt';
      excerpt.textContent = post.caption;

      content.appendChild(metaTop);
      content.appendChild(excerpt);

      const linksObj = post.platformLinks && typeof post.platformLinks === 'object' ? post.platformLinks : {};
      const linkEntries = Object.entries(linksObj).filter(([, url]) => Boolean(url));
      if (linkEntries.length > 0 || post.status === 'published' || post.status === 'partial') {
        const linksRow = document.createElement('div');
        linksRow.className = 'post-links-row';
        if (linkEntries.length > 0) {
          for (const [plat, url] of linkEntries) {
            const a = document.createElement('a');
            a.className = 'post-link-pill';
            a.href = url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            const label =
              plat === 'instagram' ? 'Instagram' : plat === 'facebook' ? 'Facebook' : plat;
            a.textContent = `${label} · ${t('postLinkOpen')} ↗`;
            linksRow.appendChild(a);
          }
        } else {
          const pending = document.createElement('span');
          pending.className = 'post-link-pending';
          pending.textContent = t('linksPending');
          linksRow.appendChild(pending);
        }
        content.appendChild(linksRow);
      }

      if (post.errorMessage) {
        const errNote = document.createElement('div');
        errNote.className = 'post-error-note';
        errNote.textContent = post.errorMessage;
        content.appendChild(errNote);
      }

      const actions = document.createElement('div');
      actions.className = 'post-actions';

      if (post.status === 'failed' || post.status === 'partial') {
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn btn-secondary';
        retryBtn.textContent = t('retryBtn');
        retryBtn.addEventListener('click', async () => {
          retryBtn.disabled = true;
          retryBtn.textContent = t('retryingBtn');
          try {
            await apiFetch(`/api/posts/${encodeURIComponent(post.id)}/retry`, {
              method: 'POST',
            });
            showBanner(t('okRetried'), 'success');
            loadPosts();
          } catch (err) {
            showBanner(err.message, 'error');
            retryBtn.disabled = false;
            retryBtn.textContent = t('retryBtn');
          }
        });
        actions.appendChild(retryBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost';
      delBtn.textContent = t('deleteBtn');
      delBtn.addEventListener('click', async () => {
        if (!confirm(t('confirmDelete'))) return;
        delBtn.disabled = true;
        try {
          await apiFetch(`/api/posts/${encodeURIComponent(post.id)}`, {
            method: 'DELETE',
          });
          showBanner(t('okDeleted'), 'success');
          loadPosts();
        } catch (err) {
          showBanner(err.message, 'error');
          delBtn.disabled = false;
        }
      });
      actions.appendChild(delBtn);

      card.appendChild(thumb);
      card.appendChild(content);
      card.appendChild(actions);
      postsList.appendChild(card);
    }
  } catch (err) {
    postsList.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

refreshPostsBtn.addEventListener('click', () => loadPosts({ silent: false }));

// ---------------------------------------------------------------------------
// Tab 3: Einstellungen & Status
// ---------------------------------------------------------------------------
function setPill(el, connected, labelConnected, labelDisconnected) {
  el.className = `pill-dot ${connected ? 'connected' : 'disconnected'}`;
  el.textContent = connected ? labelConnected : labelDisconnected;
}

function renderStatus(data) {
  state.lastStatusData = data;

  // Zernio Social Accounts
  const zernioPill = document.getElementById('zernioStatusPill');
  const zernioDetail = document.getElementById('zernioStatusDetail');
  const zernioList = document.getElementById('zernioAccountsList');
  zernioList.innerHTML = '';

  const accounts = data.zernio?.accounts || [];
  if (!data.zernio?.configured) {
    setPill(zernioPill, false, t('pillConnected'), t('pillNotConfigured'));
    zernioDetail.textContent = t('zernioNotConfigured');
  } else if (data.zernio?.error) {
    setPill(zernioPill, false, t('pillConnected'), t('pillConnError'));
    zernioDetail.textContent = data.zernio.error;
  } else if (accounts.length === 0) {
    setPill(zernioPill, false, t('pillConnected'), t('pillNoAccount'));
    zernioDetail.textContent = t('zernioNoAccounts');
  } else {
    setPill(zernioPill, true, t('pillConnected'));
    zernioDetail.textContent = t('zernioConnected');
    for (const acc of accounts) {
      const li = document.createElement('li');
      const label =
        acc.platform === 'instagram'
          ? 'Instagram'
          : acc.platform === 'facebook'
            ? 'Facebook'
            : acc.platform;
      const strong = document.createElement('strong');
      strong.textContent = label;
      const span = document.createElement('span');
      span.textContent = acc.displayName || acc.username || t('activeLabel');
      li.appendChild(strong);
      li.appendChild(span);
      zernioList.appendChild(li);
    }
  }

  // Canva Pro
  const canvaPill = document.getElementById('canvaStatusPill');
  const canvaDetail = document.getElementById('canvaStatusDetail');
  if (data.canva?.connected) {
    setPill(canvaPill, true, t('pillConnected'));
    canvaDetail.textContent = t('canvaConnectedDetail').replace(
      '{id}',
      data.canva.brandTemplateId || ''
    );
    canvaConnectBtn.style.display = 'none';
    canvaDisconnectBtn.style.display = 'inline-flex';
  } else {
    setPill(canvaPill, false, t('pillConnected'), t('pillDisconnected'));
    canvaDetail.textContent = data.canva?.configured
      ? t('canvaReadyToConnect')
      : t('canvaMissingSecret');
    canvaConnectBtn.style.display = 'inline-flex';
    canvaDisconnectBtn.style.display = 'none';
  }

  // OpenAI
  const openaiPill = document.getElementById('openaiStatusPill');
  const openaiDetail = document.getElementById('openaiStatusDetail');
  if (data.openai?.configured) {
    setPill(openaiPill, true, t('pillReady'));
    openaiDetail.textContent = t('openaiActive');
  } else {
    setPill(openaiPill, false, t('pillReady'), t('pillNotSetup'));
    openaiDetail.textContent = t('openaiMissing');
  }

  // Storage (Google Sheets)
  const storagePill = document.getElementById('storageStatusPill');
  const storageDetail = document.getElementById('storageStatusDetail');
  if (data.storage?.mode === 'sheets' && data.storage?.connected) {
    setPill(storagePill, true, t('pillStorageSheets'));
    storageDetail.textContent = t('storageSheetsOk');
  } else if (data.storage?.mode === 'local') {
    setPill(storagePill, false, t('pillConnected'), t('pillLocalDev'));
    storageDetail.textContent = t('storageLocalDetail');
  } else {
    setPill(storagePill, false, t('pillConnected'), t('pillError'));
    storageDetail.textContent = data.storage?.detail || '';
  }

  // Brevo Email Notifications & Campaigns
  const alertsPill = document.getElementById('alertsStatusPill');
  const alertsDetail = document.getElementById('alertsStatusDetail');
  if (alertsPill && alertsDetail) {
    if (data.alerts?.brevoConfigured) {
      setPill(alertsPill, true, t('pillAlertsOn'));
      const limitNote = data.alerts.dailyLimit ? ` (${data.alerts.dailyLimit}/Tag)` : '';
      alertsDetail.textContent = data.alerts.emailTo
        ? `${t('alertsActive')}${limitNote} → ${data.alerts.emailTo}`
        : `${t('alertsActive')}${limitNote}`;
      if (sendTestEmailBtn) sendTestEmailBtn.style.display = 'inline-flex';
    } else {
      setPill(alertsPill, false, t('pillAlertsOn'), t('pillAlertsOff'));
      alertsDetail.textContent = t('alertsMissing');
      if (sendTestEmailBtn) sendTestEmailBtn.style.display = 'none';
    }
  }
}

async function loadStatus() {
  try {
    const data = await apiFetch('/api/status');
    renderStatus(data);
  } catch (err) {
    showBanner(err.message, 'error');
  }
}

refreshStatusBtn.addEventListener('click', loadStatus);

canvaDisconnectBtn.addEventListener('click', async () => {
  if (!confirm(t('confirmCanvaDisconnect'))) return;
  try {
    await apiFetch('/api/canva/disconnect', { method: 'POST' });
    showBanner(t('okCanvaDisconnected'), 'info');
    loadStatus();
  } catch (err) {
    showBanner(err.message, 'error');
  }
});

if (sendTestEmailBtn) {
  sendTestEmailBtn.addEventListener('click', async () => {
    hideBanner();
    sendTestEmailBtn.disabled = true;
    sendTestEmailBtn.textContent = t('sendingTestEmail');
    try {
      await apiFetch('/api/alerts/test', { method: 'POST' });
      showBanner(t('okTestEmail'), 'success');
    } catch (err) {
      showBanner(err.message, 'error');
    } finally {
      sendTestEmailBtn.disabled = false;
      sendTestEmailBtn.textContent = t('sendTestEmailBtn');
    }
  });
}

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/login';
});

// ---------------------------------------------------------------------------
// Tab 3: E-Mail Kampagnen & Abonnenten (Brevo 300/Tag Auto-Batch)
// ---------------------------------------------------------------------------

function setEmailMode(mode) {
  state.emailMode = mode;
  if (emailModeNowBtn) {
    emailModeNowBtn.classList.toggle('active', mode === 'now');
  }
  if (emailModeScheduleBtn) {
    emailModeScheduleBtn.classList.toggle('active', mode === 'schedule');
  }
  if (emailScheduleFields) {
    emailScheduleFields.classList.toggle('visible', mode === 'schedule');
  }
  if (submitEmailCampaignBtn) {
    submitEmailCampaignBtn.textContent =
      mode === 'schedule' ? t('emailScheduleBtn') : t('emailSendNowBtn');
  }
}

if (emailModeNowBtn) {
  emailModeNowBtn.addEventListener('click', () => setEmailMode('now'));
}
if (emailModeScheduleBtn) {
  emailModeScheduleBtn.addEventListener('click', () => setEmailMode('schedule'));
}

function startEmailAutoRefresh() {
  if (state.emailRefreshTimer) return;
  state.emailRefreshTimer = setInterval(() => {
    if (state.activeTab === 'email' && document.visibilityState === 'visible') {
      loadCampaigns({ silent: true });
    }
  }, 5000);
}

function stopEmailAutoRefresh() {
  if (state.emailRefreshTimer) {
    clearInterval(state.emailRefreshTimer);
    state.emailRefreshTimer = null;
  }
}

function getCampaignBadge(status) {
  const map = {
    draft: { text: t('campDraft'), cls: 'status-partial' },
    scheduled: { text: t('campScheduled'), cls: 'status-scheduled' },
    sending: { text: t('campSending'), cls: 'status-partial' },
    sent: { text: t('campSent'), cls: 'status-published' },
  };
  return map[status] || map.draft;
}

function renderSubscribersList() {
  if (!subscribersList) return;
  const query = (subSearchInput?.value || '').trim().toLowerCase();
  const filtered = state.allSubscribers.filter((s) => {
    if (!query) return true;
    return (
      s.email.toLowerCase().includes(query) ||
      (s.name || '').toLowerCase().includes(query)
    );
  });

  if (filtered.length === 0) {
    subscribersList.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px;">${t('emptySubscribers')}</div>`;
    return;
  }

  subscribersList.innerHTML = '';
  // Render up to 250 rows in DOM for smooth performance while search finds any of the 702+ contacts
  const slice = filtered.slice(0, 250);
  for (const sub of slice) {
    const row = document.createElement('div');
    row.className = 'subscriber-row';

    const info = document.createElement('div');
    info.className = 'subscriber-info';
    const emailEl = document.createElement('div');
    emailEl.className = 'subscriber-email';
    emailEl.textContent = sub.email;
    info.appendChild(emailEl);
    if (sub.name) {
      const nameEl = document.createElement('div');
      nameEl.className = 'subscriber-name';
      nameEl.textContent = sub.name;
      info.appendChild(nameEl);
    }

    const actions = document.createElement('div');
    actions.className = 'subscriber-actions';

    const pill = document.createElement('span');
    pill.className = `status-badge ${sub.status === 'active' ? 'status-published' : 'status-failed'}`;
    pill.textContent = sub.status === 'active' ? t('subActiveLabel') : t('subUnsubLabel');
    actions.appendChild(pill);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-ghost';
    delBtn.textContent = t('deleteBtn');
    delBtn.addEventListener('click', async () => {
      if (!confirm(t('confirmDeleteSub'))) return;
      delBtn.disabled = true;
      try {
        await apiFetch('/api/email/subscribers', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: sub.email }),
        });
        showBanner(t('okSubDeleted'), 'success');
        loadSubscribers();
      } catch (err) {
        showBanner(err.message, 'error');
        delBtn.disabled = false;
      }
    });
    actions.appendChild(delBtn);

    row.appendChild(info);
    row.appendChild(actions);
    subscribersList.appendChild(row);
  }
}

async function loadSubscribers() {
  if (!subscribersList) return;
  try {
    const data = await apiFetch('/api/email/subscribers');
    state.allSubscribers = data.subscribers || [];
    if (subActivePill) subActivePill.textContent = `${t('subActiveLabel')}: ${data.activeCount || 0}`;
    if (subUnsubPill) subUnsubPill.textContent = `${t('subUnsubLabel')}: ${data.unsubscribedCount || 0}`;
    renderSubscribersList();
  } catch (err) {
    subscribersList.innerHTML = `<div style="padding:18px;text-align:center;color:var(--danger-text);font-size:13px;">${err.message}</div>`;
  }
}

async function loadCampaigns({ silent = false } = {}) {
  if (!campaignsList) return;
  if (!silent) {
    campaignsList.innerHTML = `<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:13px;">${t('loadingPosts')}</div>`;
  }
  try {
    const data = await apiFetch('/api/email/campaigns');
    const campaigns = data.campaigns || [];
    if (emailDailyLimitBadge && data.dailyStats) {
      emailDailyLimitBadge.textContent = `Brevo: ${data.dailyStats.usedToday} / ${data.dailyStats.limit}`;
    }
    if (emailTestModeBanner && emailTestModeText) {
      if (data.testMode?.enabled) {
        emailTestModeBanner.classList.add('visible');
        emailTestModeText.textContent =
          state.lang === 'en'
            ? `Test Mode active: Campaigns send ${data.testMode.count} test emails to ${data.testMode.email} (702 real clients will NOT be emailed).`
            : `Test-Modus aktiv: Kampagnen senden ${data.testMode.count} Test-E-Mails an ${data.testMode.email} (echte 702 Kontakte werden NICHT angeschrieben).`;
      } else {
        emailTestModeBanner.classList.remove('visible');
        emailTestModeText.textContent = '';
      }
    }

    if (campaigns.length === 0) {
      campaignsList.innerHTML = `<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:13px;">${t('emptyCampaigns')}</div>`;
      return;
    }

    campaignsList.innerHTML = '';
    for (const c of campaigns) {
      const card = document.createElement('div');
      card.className = 'campaign-card';

      const head = document.createElement('div');
      head.className = 'campaign-card-head';

      const titleEl = document.createElement('strong');
      titleEl.textContent = c.subject;
      head.appendChild(titleEl);

      const b = getCampaignBadge(c.status);
      const badge = document.createElement('span');
      badge.className = `status-badge ${b.cls}`;
      badge.textContent = b.text;
      head.appendChild(badge);

      const meta = document.createElement('div');
      meta.className = 'campaign-progress-meta';
      const remaining = Math.max(0, Number(c.total_recipients || 0) - Number(c.sent_count || 0));
      const whenText = c.scheduled_at
        ? ` · ${formatZurichDate(c.scheduled_at)}`
        : c.created_at
          ? ` · ${formatZurichDate(c.created_at)}`
          : '';
      meta.textContent = `${c.sent_count || 0} / ${c.total_recipients || 0} (${remaining} offen)${whenText}`;

      card.appendChild(head);
      card.appendChild(meta);

      if (c.imageUrl) {
        const thumb = document.createElement('img');
        thumb.className = 'campaign-thumb';
        thumb.src = c.imageUrl;
        thumb.alt = c.subject || 'Bild';
        card.appendChild(thumb);
      }

      if (c.lastError) {
        const errBox = document.createElement('div');
        errBox.className = 'campaign-error';
        errBox.textContent = c.lastError;
        card.appendChild(errBox);
      }

      if (c.status === 'scheduled' || c.status === 'draft') {
        const resumeBtn = document.createElement('button');
        resumeBtn.type = 'button';
        resumeBtn.className = 'btn btn-secondary';
        resumeBtn.style.marginTop = '8px';
        resumeBtn.textContent = t('campResumeBtn');
        resumeBtn.addEventListener('click', async () => {
          resumeBtn.disabled = true;
          try {
            await apiFetch(`/api/email/campaigns/${encodeURIComponent(c.id)}/send`, {
              method: 'POST',
            });
            showBanner(t('okCampStarted'), 'success');
            loadCampaigns({ silent: true });
          } catch (err) {
            showBanner(err.message, 'error');
            resumeBtn.disabled = false;
          }
        });
        card.appendChild(resumeBtn);
      }

      campaignsList.appendChild(card);
    }
  } catch (err) {
    if (!silent) {
      campaignsList.innerHTML = `<div style="padding:16px;text-align:center;color:var(--danger-text);font-size:13px;">${err.message}</div>`;
    }
  }
}

async function loadEmailTab() {
  await Promise.all([loadSubscribers(), loadCampaigns()]);
}

if (refreshEmailTabBtn) {
  refreshEmailTabBtn.addEventListener('click', () => loadEmailTab());
}

if (subSearchInput) {
  subSearchInput.addEventListener('input', renderSubscribersList);
}

function updateEmailSubjectHint() {
  if (!emailSubjectHint || !emailSubjectInput) return;
  const val = emailSubjectInput.value || '';
  const hasPromoTrigger =
    /\b(promotion|promo|sale|rabatt|aktion|special|gratis|free|offer|discount|deal|ausverkauf)\b|%|!{2,}/i.test(
      val
    );
  emailSubjectHint.hidden = !hasPromoTrigger;
  emailSubjectHint.textContent = hasPromoTrigger ? t('emailSubjectPromoTip') : '';
}

if (emailSubjectInput) {
  emailSubjectInput.addEventListener('input', updateEmailSubjectHint);
}

if (generateEmailAiBtn) {
  generateEmailAiBtn.addEventListener('click', async () => {
    hideBanner();
    generateEmailAiBtn.disabled = true;
    generateEmailAiBtn.textContent = t('emailAiGenerating');
    try {
      const data = await apiFetch('/api/email/campaigns/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: emailSubjectInput.value.trim(),
          note: '',
        }),
      });
      if (data.subject) {
        emailSubjectInput.value = data.subject;
        updateEmailSubjectHint();
      }
      if (data.body) {
        emailBodyInput.value = data.body;
      }
    } catch (err) {
      showBanner(err.message, 'error');
    } finally {
      generateEmailAiBtn.disabled = false;
      generateEmailAiBtn.textContent = t('emailAiBtn');
    }
  });
}

function resetEmailImageState() {
  if (
    state.emailImage.localPreviewUrl &&
    state.emailImage.localPreviewUrl.startsWith('blob:')
  ) {
    URL.revokeObjectURL(state.emailImage.localPreviewUrl);
  }
  state.emailImage = {
    publicUrl: '',
    localPreviewUrl: '',
    filename: '',
    uploading: false,
    fallbackAttachment: null,
  };
  if (emailImageInput) emailImageInput.value = '';
  if (emailImagePreviewImg) emailImagePreviewImg.removeAttribute('src');
  if (emailImageName) emailImageName.textContent = '';
  if (emailImagePreviewBar) emailImagePreviewBar.hidden = true;
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const str = String(reader.result || '');
      const idx = str.indexOf(',');
      resolve(idx >= 0 ? str.slice(idx + 1) : str);
    };
    reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
    reader.readAsDataURL(file);
  });
}

async function handleEmailImageSelected(file) {
  if (!file) return;
  hideBanner();

  const isImage =
    file.type.startsWith('image/') ||
    /\.(jpe?g|jfif|png|webp|avif|gif|bmp|heic|heif)$/i.test(file.name);
  if (!isImage) {
    showBanner(t('errEmailImageInvalid'), 'error');
    if (emailImageInput) emailImageInput.value = '';
    return;
  }

  let uploadFile = file;
  try {
    uploadFile = await ensureInstagramSafeImage(file);
  } catch (err) {
    showBanner(err.message || t('errEmailImageInvalid'), 'error');
    resetEmailImageState();
    return;
  }

  if (
    state.emailImage.localPreviewUrl &&
    state.emailImage.localPreviewUrl.startsWith('blob:')
  ) {
    URL.revokeObjectURL(state.emailImage.localPreviewUrl);
  }

  const localUrl = URL.createObjectURL(uploadFile);
  state.emailImage = {
    publicUrl: '',
    localPreviewUrl: localUrl,
    filename: uploadFile.name,
    uploading: true,
    fallbackAttachment: null,
  };
  if (emailImagePreviewImg) emailImagePreviewImg.src = localUrl;
  if (emailImageName) emailImageName.textContent = uploadFile.name;
  if (emailImagePreviewBar) emailImagePreviewBar.hidden = false;

  if (submitEmailCampaignBtn) {
    setButtonLoading(submitEmailCampaignBtn, true, t('emailImageUploading'));
  }
  setSubmitProgress(emailSubmitStatus, t('emailImageUploading'));

  try {
    const publicUrl = await presignAndUploadBlob(
      uploadFile,
      uploadFile.name,
      uploadFile.type || 'image/jpeg'
    );
    state.emailImage.publicUrl = publicUrl;
  } catch (presignErr) {
    // Fallback to inline Brevo attachment only if R2 presign is unavailable and file <= 6 MB
    if (uploadFile.size <= 6 * 1024 * 1024) {
      try {
        const b64 = await readFileAsBase64(uploadFile);
        state.emailImage.fallbackAttachment = {
          name: uploadFile.name,
          content: b64,
        };
      } catch {
        showBanner(presignErr.message || t('errEmailImageUpload'), 'error');
        resetEmailImageState();
      }
    } else {
      showBanner(presignErr.message || t('errEmailImageUpload'), 'error');
      resetEmailImageState();
    }
  } finally {
    state.emailImage.uploading = false;
    setButtonLoading(
      submitEmailCampaignBtn,
      false,
      state.emailMode === 'schedule' ? t('emailScheduleBtn') : t('emailSendNowBtn')
    );
    setSubmitProgress(emailSubmitStatus, '');
  }
}

if (emailImageInput) {
  emailImageInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleEmailImageSelected(file);
  });
}

if (removeEmailImageBtn) {
  removeEmailImageBtn.addEventListener('click', resetEmailImageState);
}

async function submitEmailCampaign(mode) {
  hideBanner();
  if (state.emailImage.uploading) {
    showBanner(t('emailImageUploading'), 'error');
    return;
  }

  const subject = emailSubjectInput.value.trim();
  const body = emailBodyInput.value.trim();

  if (!subject || !body) {
    showBanner(t('errNeedSubjectBody'), 'error');
    return;
  }

  let scheduledAt = '';
  if (mode === 'schedule') {
    if (!emailScheduleDateInput.value || !emailScheduleTimeInput.value) {
      showBanner(t('errNeedCampSchedule'), 'error');
      return;
    }
    scheduledAt = zurichDateTimeToIso(
      emailScheduleDateInput.value,
      emailScheduleTimeInput.value
    );
    if (new Date(scheduledAt) <= new Date()) {
      showBanner(t('errFutureDate'), 'error');
      return;
    }
  }

  const sendingLabel =
    mode === 'schedule'
      ? t('emailSubmittingSchedule')
      : state.emailImage.publicUrl || state.emailImage.fallbackAttachment
        ? t('emailImageUploading')
        : t('emailSubmittingNow');
  setButtonLoading(submitEmailCampaignBtn, true, sendingLabel);
  setSubmitProgress(emailSubmitStatus, sendingLabel);

  try {
    await apiFetch('/api/email/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        body,
        imageUrl: state.emailImage.publicUrl || '',
        fallbackAttachment: !state.emailImage.publicUrl
          ? state.emailImage.fallbackAttachment
          : null,
        mode,
        scheduled_at: scheduledAt,
      }),
    });
    showBanner(mode === 'schedule' ? t('okCampScheduled') : t('okCampStarted'), 'success');
    emailSubjectInput.value = '';
    emailBodyInput.value = '';
    resetEmailImageState();
    updateEmailSubjectHint();
    loadCampaigns({ silent: true });
    setTimeout(() => {
      if (state.activeTab === 'email') {
        loadCampaigns({ silent: true });
      }
    }, 2500);
  } catch (err) {
    showBanner(err.message, 'error');
  } finally {
    setButtonLoading(
      submitEmailCampaignBtn,
      false,
      state.emailMode === 'schedule' ? t('emailScheduleBtn') : t('emailSendNowBtn')
    );
    setSubmitProgress(emailSubmitStatus, '');
  }
}

if (submitEmailCampaignBtn) {
  submitEmailCampaignBtn.addEventListener('click', () => submitEmailCampaign(state.emailMode));
}

// ---------------------------------------------------------------------------
// Initial Load & Query Param Handling (runs after all tab modules are wired)
// ---------------------------------------------------------------------------
(function init() {
  applyLanguage(state.lang);

  const params = new URLSearchParams(window.location.search);
  const requestedTab = params.get('tab');
  const canvaConnected = params.get('canva_connected');
  const canvaError = params.get('canva_error');

  let savedTab = '';
  try {
    savedTab = sessionStorage.getItem('alpha_active_tab') || '';
  } catch {
    savedTab = '';
  }

  const initialTab = requestedTab || savedTab;
  if (initialTab && ['erstellen', 'verlauf', 'email', 'einstellungen'].includes(initialTab)) {
    switchTab(initialTab);
  }

  if (canvaConnected === '1') {
    showBanner(t('okCanvaConnected'), 'success');
  } else if (canvaError) {
    showBanner(canvaError, 'error');
  }

  if (requestedTab || canvaConnected || canvaError) {
    window.history.replaceState({}, '', '/');
  }

  updatePhoneCaptionPreview();
})();
