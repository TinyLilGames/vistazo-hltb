// Steam's internals change between client versions: read them through this so a throw, null or
// undefined becomes the given fallback instead of breaking a screen.
function safe(fn, fallback) {
    try {
        return fn() ?? fallback;
    }
    catch {
        return fallback;
    }
}

const manifest = {"name":"Vistazo +HLTB"};
const API_VERSION = 2;
const internalAPIConnection = window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
if (!internalAPIConnection) {
    throw new Error('[@decky/api]: Failed to connect to the loader as as the loader API was not initialized. This is likely a bug in Decky Loader.');
}
let api;
try {
    api = internalAPIConnection.connect(API_VERSION, manifest.name);
}
catch {
    api = internalAPIConnection.connect(1, manifest.name);
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version 1. Some features may not work.`);
}
if (api._version != API_VERSION) {
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version ${api._version}. Some features may not work.`);
}
const callable = api.callable;
const routerHook = api.routerHook;
const toaster = api.toaster;
const fetchNoCors = api.fetchNoCors;
const definePlugin = (fn) => {
    return (...args) => {
        return fn(...args);
    };
};

const steamLanguage = safe(() => String(LocalizationManager.m_rgLocalesToUse[0] ?? ""), "");
const lang = /^es|^latam|spanish/i.test(steamLanguage || navigator.language) ? "es" : "en";
const locale = lang === "es" ? "es-ES" : "en-US";
const num = (n, digits = 0) => n.toLocaleString(locale, { maximumFractionDigits: digits });
const es = {
    // Game page
    deckVerified: "Verificado",
    deckPlayable: "Jugable",
    deckUnsupported: "No compatible",
    tierNative: "Nativo",
    tierPlatinum: "Platino",
    tierGold: "Oro",
    tierSilver: "Plata",
    tierBronze: "Bronce",
    tierBorked: "Roto",
    tierPending: "Sin datos",
    seeAllAchievements: "Ver todos los logros",
    achievements: "logros",
    platinum: "Platino",
    progressSoFar: (p) => `Llevas el ${p}`,
    upNext: "Los siguientes",
    rarest: "Tu logro más raro",
    players: "Jugadores",
    hiddenLeft: (n) => n === 1
        ? "Queda 1 logro, oculto hasta conseguirlo"
        : `Quedan ${n} logros, ocultos hasta conseguirlos`,
    allEarned: "Todos los logros conseguidos",
    noAchievements: "Sin logros de Steam",
    achievementsUnavailable: "Los logros no se pueden leer ahora",
    loadingAchievements: "Cargando logros…",
    genre: "Género",
    year: "Año",
    onDisk: "En disco",
    lastTwoWeeks: "Últimas 2 semanas",
    readAll: "Leer entera",
    readLess: "Recoger",
    hiddenAchievement: "Logro oculto",
    hiddenAchievementDesc: "Se desvela al conseguirlo.",
    // Home
    installed: "Instalados",
    retro: "Retro",
    notPlayedYet: "Sin jugar todavía",
    minutesPlayed: (m) => `${m} min ${m === 1 ? "jugado" : "jugados"}`,
    hoursPlayed: (h) => `${h} h ${h === "1" ? "jugada" : "jugadas"}`,
    playedToday: "Jugado hoy",
    playedYesterday: "Jugado ayer",
    playedDaysAgo: (d) => `Jugado hace ${d} días`,
    playedOn: (date) => `Jugado el ${date}`,
    playedIn: (month) => `Jugado en ${month}`,
    playingNow: "Jugando ahora",
    achievementsOf: (got, total) => `${got}/${total} logros`,
    yourStatus: "Tu estado",
    current: "actual",
    friendsAndChat: "Ver amigos y chat",
    changeStatus: "Cambiar tu estado",
    friends: "Amigos",
    open: "Abrir",
    backToGame: "Volver al juego",
    play: "Jugar",
    gamePage: "Ficha del juego",
    fullLibrary: "Biblioteca completa",
    addTo: "Añadir a…",
    changeArtwork: "Cambiar imagen…",
    favorites: "Favoritos",
    properties: "Propiedades…",
    options: "Opciones",
    addFavorite: "Añadir a favoritos",
    removeFavorite: "Quitar de favoritos",
    uninstall: "Desinstalar",
    openLibrary: "Abrir la biblioteca",
    wholeLibrary: "Toda la biblioteca",
    // Keyboard keys that switch shelves (shown instead of L1/R1 while the keyboard is in use).
    keyPrevShelf: "Re Pág",
    keyNextShelf: "Av Pág",
    noRetroGames: "Aún no hay juegos retro instalados.",
    noInstalledGames: "No hay juegos instalados.",
    emptyShelf: "Esta estantería está vacía.",
    online: "Conectado",
    away: "Ausente",
    doNotDisturb: "No molestar",
    invisible: "Invisible",
    offline: "Desconectado",
    // Settings
    homeSection: "Inicio",
    pageSection: "Fichas de juegos",
    hltbSection: "Duración del juego",
    hltbMain: "Historia",
    hltbMainPlus: "Historia + extras",
    hltbComplete: "Completista",
    hltbAllStyles: "Todos los estilos",
    hltbHours: "horas",
    hltbViewDetails: "Ver detalles",
    hltbMainDesc: "Muestra u oculta solo el tiempo de la historia.",
    hltbMainPlusDesc: "Muestra u oculta solo el tiempo de historia + extras.",
    hltbCompleteDesc: "Muestra u oculta solo el tiempo de completista.",
    hltbAllStylesDesc: "Muestra u oculta solo el tiempo de todos los estilos.",
    hltbDetailsLabel: "Botón de detalles",
    hltbDetailsDesc: "Abre la página del juego en HowLongToBeat.",
    hltbCustomLabel: "Personalizar el aspecto",
    hltbCustomDesc: "Ajusta el tamaño y la sombra del texto.",
    hltbShadowLabel: "Sombra del texto",
    hltbShadowDesc: "Se lee mejor sobre imágenes claras.",
    hltbScaleLabel: "Tamaño del texto",
    hltbScaleDesc: "Cambia el tamaño de los tiempos.",
    hltbResetLook: "Restablecer el aspecto",
    hltbMisc: "Otros",
    clearCache: "Vaciar caché",
    playersSection: "Jugadores en línea",
    playersOnline: "en línea",
    playersShowLabel: "Mostrar jugadores",
    playersShowDesc: "Cuántas personas juegan ahora mismo.",
    playersGraphLabel: "Gráfico de 30 días",
    playersGraphDesc: "Los jugadores de los últimos 30 días, bajo la insignia.",
    playersGraphSpan: "30 días",
    playersGraphPeak: "Pico",
    playersIconLabel: "Icono",
    playersIconDesc: "El icono de la insignia.",
    playersIconNames: { dot: "Punto", signal: "Barras de señal", wifi: "Señal wifi", globe: "Globo", users: "Usuarios", gamepad: "Mando", power: "Encendido" },
    playersAnimateLabel: "Número animado",
    playersAnimateDesc: "El número sube suavemente al actualizarse.",
    playersSizeLabel: "Tamaño de la insignia",
    playersSizeDesc: "Ajusta el tamaño de la insignia.",
    sizeSmall: "Pequeño",
    sizeDefault: "Normal",
    sizeLarge: "Grande",
    hltbOffsetLabel: "Posición vertical",
    hltbOffsetDesc: "Sube (−) o baja (+) los tiempos de duración.",
    playersOffsetLabel: "Posición horizontal",
    playersOffsetDesc: "Mueve la insignia de izquierda (0) a derecha (100) sin salirse de la caja.",
    playersHideOnlineLabel: "Ocultar «en línea»",
    playersHideOnlineDesc: "Muestra solo el número.",
    playersRoundedLabel: "Esquinas redondeadas",
    playersRoundedDesc: "Redondeadas o rectas.",
    playersColorsSection: "Colores de la insignia",
    playersCustomLabel: "Colores propios",
    playersCustomDesc: "Sustituye los colores de la insignia.",
    playersBadgeColor: "Color de la insignia",
    playersTextColor: "Color del texto",
    playersIconColor: "Color del icono",
    paletteNames: { "#4B9EEA": "Azul", "#4CAF50": "Verde", "#9C27B0": "Morado", "#F44336": "Rojo", "#FF9800": "Naranja", "#009688": "Turquesa", "#E91E63": "Rosa", "#FFD700": "Amarillo", "#00BCD4": "Cian", "#FFFFFF": "Blanco", "#000000": "Negro" },
    playersResetCache: "Restablecer y caché",
    playersResetSettings: "Restablecer los ajustes",
    aOpensPageLabel: "Intercambiar A y X",
    aOpensPageDesc: "A abre la ficha y X juega.",
    shelvesSection: "Estanterías",
    installedDesc: "Juegos de Steam instalados.",
    retroDesc: "Juegos de RomM.",
    collectionDesc: "Colección de Steam.",
    addonShelfDesc: "De un complemento.",
    lastShelf: "Siempre queda al menos una.",
    lookOff: "Tema apagado",
    reviewsCount: "reseñas",
    progressOf: (a, b) => `${a} h de ~${b} h`,
    progressPlayed: (a) => `${a} h jugadas`,
    progressNone: "Sin jugar todavía",
    boxItemsSection: "Qué mostrar en la caja",
    reviewsLabel: "Reseñas de Steam",
    reviewsDesc: "Valoración de los jugadores y porcentaje de positivas.",
    progressLabel: "Progreso",
    progressDesc: "Tus horas frente a lo que dura el juego.",
    hltbShowLabel: "Duración del juego",
    hltbShowDesc: "Cuánto se tarda en pasarlo.",
    layoutStats: "Reseñas y progreso",
    layoutSection: "Posición en la caja",
    layoutAcross: "Horizontal",
    layoutAcrossDesc: "De izquierda (0) a derecha (100).",
    layoutDown: "Vertical",
    layoutDownDesc: "De arriba (0) a abajo (100).",
    layoutReset: "Restablecer posiciones",
    themeOnLabel: "Tema Obsidiana (negro y un color)",
    themeOnDesc: "Negro puro y un color vivo en todos los menús. Apágalo si algo se ve mal.",
    colorLabel: "Color",
    colorDesc: "De la selección y los botones principales.",
    whiteTextLabel: "Texto blanco",
    whiteTextDesc: "Texto blanco en los menús y ajustes, en lugar del azul pálido de Steam.",
    groupHome: "Pantalla de inicio",
    groupPage: "Ficha del juego",
    groupLook: "Aspecto y menús",
    groupBoxTitle: "Caja de la ficha",
    menusSection: "Menús",
    textSection: "Texto y movimiento",
    moreSection: "Extras",
    themeSection: "Menús y texto",
    themeLabel: "Negro y un color en toda la consola",
    themeShort: "Negro",
    themeDesc: "Negro puro y un color vivo. Lo aplica Vistazo con los colores de Steam, sin CSS Loader.",
    themeReached: "Aplicado en",
    themeNone: "No llegó a ninguna ventana",
    themeError: "Error",
    colorNames: { Lima: "Lima", Fucsia: "Fucsia", Azul: "Azul", Sobrio: "Blanco" },
    motionLabel: "Movimiento",
    motionDesc: "Las portadas crecen al elegirlas y los cambios se suavizan.",
    topBarSection: "Barra superior",
    avatarLabel: "Tu foto",
    avatarDesc: "La forma de tu foto de perfil, arriba a la derecha.",
    avatarNames: { steam: "Como en Steam", rounded: "Esquinas redondeadas", round: "Redonda" },
    extrasSection: "Extras",
    cleanLaunchLabel: "Pantalla de inicio de juego limpia",
    cleanLaunchDesc: "Una pantalla de «iniciando» más sencilla y rápida.",
    hideVolumeLabel: "Ocultar el texto del volumen",
    hideVolumeDesc: "Quita la etiqueta del volumen. Puede dejar de funcionar tras una actualización de Steam.",
    keyboardRoundLabel: "Teclado con esquinas redondeadas",
    keyboardRoundDesc: "Redondea las teclas del teclado en pantalla.",
    keyboardRadiusLabel: "Radio de las teclas",
    textLargeLabel: "Texto grande",
    textLargeDesc: "Texto más grande en las pantallas de ajustes de Steam.",
    menuRoundLabel: "Esquinas redondeadas en los menús",
    menuRoundDesc: "Redondea el menú rápido y el menú principal.",
    menuRadiusLabel: "Radio de las esquinas",
    capsuleLabel: "Tamaño de las portadas",
    capsuleDesc: "El tamaño de las portadas en el inicio.",
    capsuleNames: { normal: "Normal", large: "Grande", xl: "Muy grande" },
    updateSection: "Versión",
    versionLine: (v) => `Vistazo ${v}`.trim(),
    upToDate: "Es la más reciente.",
    updateChecking: "Buscando…",
    updateFailed: "No se pudo consultar. Revisa la conexión.",
    updateFound: (v) => `Hay una nueva: ${v}.`,
    updateNow: (v) => `Actualizar a ${v}`,
    updateCheck: "Buscar ahora",
    updateToastTitle: (v) => `Vistazo ${v} disponible`,
    updateToastBody: "Pulsa para actualizar.",
    ownGet: "Descargar",
    ownSize: "Tamaño",
    ownSavePending: "Pendiente",
    ownCancel: "Cancelar",
    ownNotHere: "El juego no está instalado.",
    ownAsking: "Cargando…",
    addonsSection: "Complementos",
    addonsCount: (n) => (n === 0 ? "Ninguno instalado" : n === 1 ? "Uno instalado" : `${n} instalados`),
    addonsManage: "Instalar o actualizar",
    settingsBack: "Ajustes de Vistazo",
    lookSection: "Aspecto",
    shelvesCount: (n) => (n === 1 ? "Una estantería" : `${n} estanterías`),
    addonInstall: "Instalar",
    addonInstalled: (v) => `Instalado: ${v}.`,
    addonTooNew: "Necesita una versión más nueva de Vistazo.",
    addonsFailed: "No se pudo consultar la lista. Revisa la conexión.",
    ownNoAnswer: (who) => `${who} no responde ahora mismo.`,
    ownKept: (who) => `${who} no responde ahora: esto es lo último que dijo.`,
    ownDownloading: (p) => `Descargando: ${p} %`,
    retroPlatform: "Plataforma",
    retroRating: "Nota",
    retroSave: "Guardado",
    retroSaveSynced: "Sincronizado",
    retroSaveConflict: "En conflicto",
    retroBios: "BIOS",
    retroBiosOk: "Completa",
    retroBiosMissing: "Incompleta",
    retroHardcore: (n) => `${n} en modo difícil`,
    retroHave: "Los tienen",
    retroPlayers: (n) => `${n} jugadores`,
    retroTabInfo: "Descripción",
    retroSee: "Ver",
    retroFilter: { all: "Todos", earned: "Conseguidos", locked: "Pendientes" },
    retroOrder: { game: "Orden del juego", common: "Más comunes", rare: "Más raros", points: "Más puntos" },
    retroTabAchievements: "Logros",
    retroTabSaves: "Guardados",
    lastSession: "Última sesión",
    playtime: "Tiempo de juego",
    sessionToday: "hoy",
    sessionYesterday: "ayer",
    sessionDaysAgo: (d) => `hace ${d} días`,
    sessionNever: "sin jugar",
};
const en = {
    deckVerified: "Verified",
    deckPlayable: "Playable",
    deckUnsupported: "Unsupported",
    tierNative: "Native",
    tierPlatinum: "Platinum",
    tierGold: "Gold",
    tierSilver: "Silver",
    tierBronze: "Bronze",
    tierBorked: "Borked",
    tierPending: "Pending",
    seeAllAchievements: "See all achievements",
    achievements: "achievements",
    platinum: "Platinum",
    progressSoFar: (p) => `${p} done`,
    upNext: "Up next",
    rarest: "Your rarest one",
    players: "Players",
    hiddenLeft: (n) => n === 1 ? "1 achievement left, hidden until earned" : `${n} achievements left, hidden until earned`,
    allEarned: "Every achievement earned",
    noAchievements: "No Steam achievements",
    achievementsUnavailable: "Achievements can't be read right now",
    loadingAchievements: "Loading achievements…",
    genre: "Genre",
    year: "Year",
    onDisk: "On disk",
    lastTwoWeeks: "Last 2 weeks",
    readAll: "Read it all",
    readLess: "Fold",
    hiddenAchievement: "Hidden achievement",
    hiddenAchievementDesc: "Revealed once you earn it.",
    installed: "Installed",
    retro: "Retro",
    notPlayedYet: "Not played yet",
    minutesPlayed: (m) => `${m} min played`,
    hoursPlayed: (h) => `${h} h played`,
    playedToday: "Played today",
    playedYesterday: "Played yesterday",
    playedDaysAgo: (d) => `Played ${d} days ago`,
    playedOn: (date) => `Played on ${date}`,
    playedIn: (month) => `Played in ${month}`,
    playingNow: "Playing now",
    achievementsOf: (got, total) => `${got}/${total} achievements`,
    yourStatus: "Your status",
    current: "current",
    friendsAndChat: "Friends and chat",
    changeStatus: "Change your status",
    friends: "Friends",
    open: "Open",
    backToGame: "Back to game",
    play: "Play",
    gamePage: "Game page",
    fullLibrary: "Full library",
    addTo: "Add to…",
    changeArtwork: "Change artwork…",
    favorites: "Favorites",
    properties: "Properties…",
    options: "Options",
    addFavorite: "Add to favorites",
    removeFavorite: "Remove from favorites",
    uninstall: "Uninstall",
    openLibrary: "Open the library",
    wholeLibrary: "Full library",
    keyPrevShelf: "PgUp",
    keyNextShelf: "PgDn",
    noRetroGames: "No retro games installed yet.",
    noInstalledGames: "No games installed.",
    emptyShelf: "This shelf is empty.",
    online: "Online",
    away: "Away",
    doNotDisturb: "Do not disturb",
    invisible: "Invisible",
    offline: "Offline",
    homeSection: "Home",
    pageSection: "Game pages",
    hltbSection: "How long to beat",
    hltbMain: "Main Story",
    hltbMainPlus: "Main + Extras",
    hltbComplete: "Completionist",
    hltbAllStyles: "All Styles",
    hltbHours: "hours",
    hltbViewDetails: "View Details",
    hltbMainDesc: "Shows/Hides just the main stat",
    hltbMainPlusDesc: "Shows/Hides just the main+ stat",
    hltbCompleteDesc: "Shows/Hides just the completionist stat",
    hltbAllStylesDesc: "Shows/Hides just the all play styles stat",
    hltbDetailsLabel: "Details button",
    hltbDetailsDesc: "Opens the game's page on HowLongToBeat",
    hltbCustomLabel: "Customize appearance",
    hltbCustomDesc: "Adjust the text size and shadow.",
    hltbShadowLabel: "Text shadow",
    hltbShadowDesc: "Easier to read over bright art.",
    hltbScaleLabel: "Text size",
    hltbScaleDesc: "Scales the times.",
    hltbResetLook: "Reset appearance",
    hltbMisc: "Misc",
    clearCache: "Clear Cache",
    playersSection: "Player count",
    playersOnline: "Online",
    playersShowLabel: "Show Player Count",
    playersShowDesc: "How many people are playing right now.",
    playersGraphLabel: "30-day graph",
    playersGraphDesc: "The last 30 days of players, under the badge.",
    playersGraphSpan: "30 days",
    playersGraphPeak: "Peak",
    playersIconLabel: "Badge Icon",
    playersIconDesc: "Choose the icon shown in the badge",
    playersIconNames: { dot: "Status Dot", signal: "Signal Bars", wifi: "WiFi Signal", globe: "Globe", users: "Users", gamepad: "Gamepad", power: "Power" },
    playersAnimateLabel: "Smooth Number Animation",
    playersAnimateDesc: "Enable smooth animation when player count updates",
    playersSizeLabel: "Badge Size",
    playersSizeDesc: "Adjust the size of the badge",
    sizeSmall: "Small",
    sizeDefault: "Default",
    sizeLarge: "Large",
    hltbOffsetLabel: "Vertical Position",
    hltbOffsetDesc: "Move the how long to beat times up (-) or down (+)",
    playersOffsetLabel: "Horizontal Position",
    playersOffsetDesc: "Move the badge from left (0) to right (100); it stays inside the box",
    playersHideOnlineLabel: "Hide 'Online' Text",
    playersHideOnlineDesc: "Show only the player count number",
    playersRoundedLabel: "Rounded Corners",
    playersRoundedDesc: "Toggle between rounded or sharp corners",
    playersColorsSection: "Badge Colors",
    playersCustomLabel: "Use Custom Colors",
    playersCustomDesc: "Override default badge colors",
    playersBadgeColor: "Badge Color",
    playersTextColor: "Text Color",
    playersIconColor: "Icon Color",
    paletteNames: { "#4B9EEA": "Blue", "#4CAF50": "Green", "#9C27B0": "Purple", "#F44336": "Red", "#FF9800": "Orange", "#009688": "Teal", "#E91E63": "Pink", "#FFD700": "Yellow", "#00BCD4": "Cyan", "#FFFFFF": "White", "#000000": "Black" },
    playersResetCache: "Reset & Cache",
    playersResetSettings: "Reset Settings to Default",
    aOpensPageLabel: "Swap A and X",
    aOpensPageDesc: "A opens the page and X plays.",
    shelvesSection: "Shelves",
    installedDesc: "Installed Steam games.",
    retroDesc: "RomM games.",
    collectionDesc: "Steam collection.",
    addonShelfDesc: "From an add-on.",
    lastShelf: "At least one stays on.",
    lookOff: "Theme off",
    reviewsCount: "reviews",
    progressOf: (a, b) => `${a} h of ~${b} h`,
    progressPlayed: (a) => `${a} h played`,
    progressNone: "Not played yet",
    boxItemsSection: "What to show in the box",
    reviewsLabel: "Steam reviews",
    reviewsDesc: "How players rate it and the share of positive reviews.",
    progressLabel: "Progress",
    progressDesc: "Your hours against how long the game takes.",
    hltbShowLabel: "How long to beat",
    hltbShowDesc: "How long the game takes to finish.",
    layoutStats: "Reviews and progress",
    layoutSection: "Position in the box",
    layoutAcross: "Horizontal",
    layoutAcrossDesc: "From left (0) to right (100).",
    layoutDown: "Vertical",
    layoutDownDesc: "From top (0) to bottom (100).",
    layoutReset: "Reset positions",
    themeOnLabel: "Obsidiana theme (black and one color)",
    themeOnDesc: "True black and one vivid color across the menus. Turn it off if something looks wrong.",
    colorLabel: "Color",
    colorDesc: "For the selection and main buttons.",
    whiteTextLabel: "White text",
    whiteTextDesc: "White text in menus and settings, in place of Steam's pale blue.",
    groupHome: "Home screen",
    groupPage: "Game page",
    groupLook: "Look and menus",
    groupBoxTitle: "Game page box",
    menusSection: "Menus",
    textSection: "Text and motion",
    moreSection: "Extras",
    themeSection: "Menus and text",
    themeLabel: "Black and one color, everywhere",
    themeShort: "Black",
    themeDesc: "True black and one vivid color. Vistazo applies it through Steam's own colors, no CSS Loader.",
    themeReached: "Applied to",
    themeNone: "Reached no window",
    themeError: "Error",
    colorNames: { Lima: "Lime", Fucsia: "Fuchsia", Azul: "Blue", Sobrio: "White" },
    motionLabel: "Motion",
    motionDesc: "Covers grow when chosen and changes ease in.",
    topBarSection: "Top bar",
    avatarLabel: "Your picture",
    avatarDesc: "The shape of your profile picture, at the top right.",
    avatarNames: { steam: "As Steam shows it", rounded: "Rounded corners", round: "Round" },
    extrasSection: "Extras",
    cleanLaunchLabel: "Clean game launch screen",
    cleanLaunchDesc: "A simpler, quicker \"launching\" screen.",
    hideVolumeLabel: "Hide volume label",
    hideVolumeDesc: "Removes the volume text. May stop working after a Steam update.",
    keyboardRoundLabel: "Rounded keyboard",
    keyboardRoundDesc: "Rounds the keys of the on-screen keyboard.",
    keyboardRadiusLabel: "Key corner radius",
    textLargeLabel: "Large text",
    textLargeDesc: "Bigger text in Steam's settings screens.",
    menuRoundLabel: "Rounded menu corners",
    menuRoundDesc: "Rounds the quick access menu and the main menu.",
    menuRadiusLabel: "Corner radius",
    capsuleLabel: "Capsule size",
    capsuleDesc: "How big the covers are on the home screen.",
    capsuleNames: { normal: "Normal", large: "Large", xl: "Extra large" },
    updateSection: "Version",
    versionLine: (v) => `Vistazo ${v}`.trim(),
    upToDate: "It's the latest.",
    updateChecking: "Checking…",
    updateFailed: "Couldn't check. Look at the connection.",
    updateFound: (v) => `There's a new one: ${v}.`,
    updateNow: (v) => `Update to ${v}`,
    updateCheck: "Check now",
    updateToastTitle: (v) => `Vistazo ${v} is out`,
    updateToastBody: "Press to update.",
    ownGet: "Download",
    ownSize: "Size",
    ownSavePending: "Pending",
    ownCancel: "Cancel",
    ownNotHere: "The game is not installed.",
    ownAsking: "Loading…",
    addonsSection: "Add-ons",
    addonsCount: (n) => (n === 0 ? "None installed" : n === 1 ? "One installed" : `${n} installed`),
    addonsManage: "Install or update",
    settingsBack: "Vistazo settings",
    lookSection: "Look",
    shelvesCount: (n) => (n === 1 ? "One shelf" : `${n} shelves`),
    addonInstall: "Install",
    addonInstalled: (v) => `Installed: ${v}.`,
    addonTooNew: "Needs a newer Vistazo.",
    addonsFailed: "The list could not be read. Check the connection.",
    ownNoAnswer: (who) => `${who} is not answering right now.`,
    ownKept: (who) => `${who} is not answering now: this is what it said last.`,
    ownDownloading: (p) => `Downloading: ${p}%`,
    retroPlatform: "Platform",
    retroRating: "Rating",
    retroSave: "Save",
    retroSaveSynced: "Synced",
    retroSaveConflict: "In conflict",
    retroBios: "BIOS",
    retroBiosOk: "Complete",
    retroBiosMissing: "Incomplete",
    retroHardcore: (n) => `${n} in hardcore`,
    retroHave: "Earned by",
    retroPlayers: (n) => `${n} players`,
    retroTabInfo: "Description",
    retroSee: "See",
    retroFilter: { all: "All", earned: "Earned", locked: "Pending" },
    retroOrder: { game: "Game order", common: "Most common", rare: "Rarest", points: "Most points" },
    retroTabAchievements: "Achievements",
    retroTabSaves: "Saves",
    lastSession: "Last session",
    playtime: "Play time",
    sessionToday: "today",
    sessionYesterday: "yesterday",
    sessionDaysAgo: (d) => `${d} days ago`,
    sessionNever: "not played",
};
const t = lang === "es" ? es : en;

// Every achievement earned: a cut gem, the one emblem Vistazo shows. Styled by each screen's
// stylesheet (.vz-gem), in the platinum color.
// The gem itself, on a 24×24 grid, for drawing inside another svg.
function GemShape() {
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx("path", { d: "M7 4h10l4 5-9 11L3 9z" }), SP_JSX.jsx("path", { d: "M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5" })] }));
}
function PlatinumIcon() {
    return (SP_JSX.jsx("svg", { className: "vz-gem", viewBox: "0 0 24 24", "aria-hidden": "true", children: SP_JSX.jsx(GemShape, {}) }));
}

const APPLICATION = 2; // EFocusSource.APPLICATION
function findNode(node, el, depth = 0) {
    if (!node || depth > 64)
        return null;
    if (node.m_element === el)
        return node;
    for (const child of node.m_rgChildren ?? []) {
        const hit = findNode(child, el, depth + 1);
        if (hit)
            return hit;
    }
    return null;
}
// Selects `el` in Steam's navigation tree; false when it is not in it.
function takeFocus(el) {
    try {
        const ctx = FocusNavController?.m_ActiveContext ?? FocusNavController?.m_LastActiveContext;
        for (const tree of ctx?.m_rgGamepadNavigationTrees ?? []) {
            const node = findNode(tree.m_Root, el);
            if (node) {
                node.BTakeFocus(APPLICATION);
                return true;
            }
        }
    }
    catch {
        /* not reachable: the caller decides */
    }
    return false;
}
function navFocus(el) {
    if (!el || takeFocus(el))
        return;
    el.focus?.({ preventScroll: true });
}
// The mouse on a desktop. Steam moves its selection only with a gamepad or the keyboard, and while
// the mouse is the input it draws no selection at all: the pointer moves and nothing follows it.
// Within `root`, hovering anything Steam can select selects it (so the gamepad or the keyboard go on
// from there) and marks it the way Steam marks a selection, so the same looks apply. Clicking needs
// nothing: Steam already turns a click on a selectable into its A action.
// Only real pointer moves count: a row scrolling under a still pointer must not take the selection.
const SELECTED = "gpfocus";
let mouseFocusAt = 0;
// Whether the selection last moved because of the pointer: such a move must not scroll the row, or
// the cover would slide out from under the pointer.
const focusedByMouse = () => performance.now() - mouseFocusAt < 150;
function followMouse(root) {
    const doc = root.ownerDocument;
    let marked = null;
    let x = -1;
    let y = -1;
    const onMove = (e) => {
        if (e.screenX === x && e.screenY === y)
            return;
        x = e.screenX;
        y = e.screenY;
        const hit = e.target?.closest?.("[tabindex]");
        if (!hit || hit === marked || !root.contains(hit))
            return;
        mouseFocusAt = performance.now();
        if (!takeFocus(hit))
            return;
        // Steam unmarks what it selected itself when its selection moves on; this one is ours to unmark.
        if (marked && marked !== hit)
            marked.classList.remove(SELECTED);
        hit.classList.add(SELECTED);
        marked = hit;
    };
    // A gamepad or key press moves the selection Steam's way, which unmarks the old one itself; ours
    // is forgotten so the next hover marks again.
    const onKey = () => {
        marked = null;
    };
    doc.addEventListener("mousemove", onMove, { passive: true });
    doc.addEventListener("keydown", onKey, true);
    let sub;
    try {
        sub = FocusNavController.m_navigationSource.Subscribe((v) => v?.eActivationSourceType !== MOUSE && onKey());
    }
    catch {
        /* no source to follow: hovering still works */
    }
    return () => {
        doc.removeEventListener("mousemove", onMove);
        doc.removeEventListener("keydown", onKey, true);
        sub?.Unsubscribe?.();
    };
}
const MOUSE = 3;
// Right after Steam starts nothing shows as selected until the first press: after a client restart
// no navigation context is active (the footer keeps Steam's defaults), and after the Deck boots the
// last input counts as touch, which hides the focus. On that press Steam wakes a context and switches
// the input source to the gamepad; do both the same way. Returns whether a context is active.
function wakeNavigation() {
    try {
        if (!FocusNavController.NavigationSourceSupportsFocus?.Value)
            FocusNavController.UpdateSourceToGamepad(true);
        if (FocusNavController.m_ActiveContext)
            return true;
        return !!FocusNavController.FindAnActiveContext();
    }
    catch {
        return false;
    }
}

// Decky reloads a plugin in place (update, reinstall). Timers and retry loops started by the old
// copy must stop then, or two copies end up doing the same work: they check this before each step.
let unloaded = false;
const isUnloaded = () => unloaded;
const markUnloaded = () => {
    unloaded = true;
};

// Vistazo is the look; what it knows about games that are not Steam's comes from add-ons: other
// Decky plugins, installed only by those who want them (RomM games, GeForce NOW…). An add-on
// brings no screens of its own into Vistazo's pages: it hands over facts and things to do, and
// Vistazo draws them like everything else. This file is the whole contract between the two.
//
// An add-on waits for `window.Vistazo` (Vistazo may load after it, and loads again on every
// update: it announces itself with a "vistazo:ready" event on the window), checks
// `Vistazo.contract >= its own`, and calls `Vistazo.register(addon)`. The call returns the
// function that takes it out again, for when the add-on unloads.
const CONTRACT = 1;
const addons = new Map();
const watchers$1 = new Set();
const changed$1 = () => watchers$1.forEach((fn) => fn());
const allAddons = () => [...addons.values()];
// The add-on a non-Steam entry belongs to, if any.
const ownerOf = (appid) => allAddons().find((a) => {
    try {
        return !!a.owns?.(appid);
    }
    catch {
        return false;
    }
}) ?? null;
// The first add-on that offers something, for the pages that only need one.
const firstWith = (key) => allAddons().find((a) => !!a[key]) ?? null;
// Re-renders whoever uses it when add-ons come, go or say their games changed.
function useAddons() {
    const [round, set] = SP_REACT.useState(0);
    SP_REACT.useEffect(() => {
        const fn = () => set((n) => n + 1);
        watchers$1.add(fn);
        return () => {
            watchers$1.delete(fn);
        };
    }, []);
    return round;
}
// Puts the contract on the window; returns what takes it away when Vistazo unloads.
function openAddons() {
    const api = {
        contract: CONTRACT,
        register(addon) {
            // Only something that says who it is and was written for a contract Vistazo has.
            if (!addon || typeof addon.id !== "string" || !/^[a-z0-9-]{2,32}$/.test(addon.id))
                return () => undefined;
            if (typeof addon.contract !== "number" || addon.contract > CONTRACT) {
                console.warn(`[Vistazo] add-on ${addon.id} needs a newer Vistazo`);
                return () => undefined;
            }
            addons.set(addon.id, addon);
            changed$1();
            return () => {
                if (addons.get(addon.id) === addon) {
                    addons.delete(addon.id);
                    changed$1();
                }
            };
        },
        changed: changed$1,
    };
    window.Vistazo = api;
    window.dispatchEvent(new Event("vistazo:ready"));
    return () => {
        if (window.Vistazo === api)
            delete window.Vistazo;
        addons.clear();
        changed$1();
    };
}

function getFacts(appid) {
    const o = safe(() => appStore.GetAppOverviewByAppID(appid), null);
    if (!o)
        return null;
    const tags = safe(() => (o.store_tag ?? [])
        .slice(0, 2)
        .map((t) => appStore.GetLocalizationForStoreTag(t))
        .filter((t) => typeof t === "string" && t.length > 0), []);
    const y = safe(() => String(o.GetCanonicalReleaseYear?.() ?? ""), "");
    const year = y && y !== "0" ? y : null;
    const snippet = safe(() => appDetailsStore.GetDescriptions(appid).strSnippet, "");
    return {
        tags,
        year,
        sizeBytes: Number(o.size_on_disk ?? 0) || 0,
        deckCompat: Number(o.steam_deck_compat_category ?? 0) || 0,
        minutesTwoWeeks: Number(o.minutes_playtime_last_two_weeks ?? 0) || 0,
        snippet,
        name: String(o.display_name ?? ""),
    };
}
const achCache = new Map();
const COUNTS_KEY = "vistazo:achievement-counts";
let counts$1 = null;
function countStore() {
    if (counts$1)
        return counts$1;
    counts$1 = {};
    try {
        // Only what we wrote ourselves: anything else in there (an edited or damaged value) is dropped.
        const stored = JSON.parse(localStorage.getItem(COUNTS_KEY) ?? "{}");
        if (stored && typeof stored === "object" && !Array.isArray(stored))
            for (const [id, c] of Object.entries(stored))
                if (/^\d+$/.test(id) && Array.isArray(c) && c.length === 3 && c.every((n) => Number.isFinite(n)))
                    counts$1[id] = c;
    }
    catch {
        /* unreadable: start empty */
    }
    return counts$1;
}
let saveTimer = null;
function saveCount(appid, achieved, total) {
    countStore()[appid] = [achieved, total, Date.now()];
    // One write for a burst of updates (the background fill reads many games in a row).
    if (!saveTimer)
        saveTimer = setTimeout(() => {
            saveTimer = null;
            try {
                localStorage.setItem(COUNTS_KEY, JSON.stringify(counts$1));
            }
            catch {
                /* storage full or unavailable: counts stay for this session */
            }
        }, 1000);
}
function savedCount(appid) {
    const c = countStore()[appid];
    return c ? { achieved: c[0], total: c[1], savedAt: c[2] } : null;
}
const DAY$2 = 24 * 60 * 60 * 1000;
function medal(achieved, total) {
    if (!total || achieved <= 0)
        return null;
    if (achieved >= total)
        return "platinum";
    const share = achieved / total;
    return share < 1 / 3 ? "bronze" : share < 2 / 3 ? "silver" : "gold";
}
// Non-Steam shortcuts (Tender's RomM games among them) have the high bit of their app id set.
const isShortcut = (appid) => appid >= 0x80000000;
const tender$1 = (method, ...args) => DeckyBackend.call("loader/call_plugin_method", "Tender", method, ...args);
let retroPauseUntil = 0;
const RETRO_PAUSE = 2 * 60 * 1000;
const TENDER_PAUSE = 10 * 60 * 1000;
async function loadRetroCount(appid, refresh = false) {
    // An add-on's own entry: the add-on knows its game (Tender may not even be installed).
    const owner = ownerOf(appid);
    if (owner?.count) {
        const c = await Promise.resolve(owner.count(appid, refresh)).catch(() => null);
        if (c)
            saveCount(appid, Number(c.achieved) || 0, Number(c.total) || 0);
        return;
    }
    if (Date.now() < retroPauseUntil)
        return;
    try {
        const game = await tender$1("get_cached_game_detail", appid);
        if (!game?.rom_id)
            return;
        const p = await tender$1("get_achievement_progress", game.rom_id);
        if (p?.success)
            saveCount(appid, Number(p.earned) || 0, Number(p.total) || 0);
        // RomM didn't answer. An on-demand RomM still waking up answers 503, which Tender also reports
        // as "no RetroAchievements username", so no failure is final: pause, then ask again.
        else
            retroPauseUntil = Date.now() + RETRO_PAUSE;
    }
    catch {
        // Tender isn't installed, or hasn't loaded yet (after boot it may start after Vistazo): ask
        // again later instead of giving up for the session.
        retroPauseUntil = Date.now() + TENDER_PAUSE;
    }
}
// Refreshes the saved count of any game: Steam's own achievements, or RetroAchievements for RomM.
function loadCount(appid, refresh = false) {
    return isShortcut(appid) ? loadRetroCount(appid, refresh) : loadAchievements(appid);
}
// A count a game page has just read: the home shows the same figure.
function noteCount(appid, achieved, total) {
    saveCount(appid, achieved, total);
}
function cachedAchievements(appid) {
    return achCache.get(appid);
}
// null: the game has no achievements; undefined: they couldn't be read this time (try again later).
// The game page, the home and the background fill may ask for the same game at once: one read.
const reading = new Map();
function loadAchievements(appid) {
    let p = reading.get(appid);
    if (!p) {
        p = readAchievements(appid).finally(() => reading.delete(appid));
        reading.set(appid, p);
    }
    return p;
}
// A read Steam never answers must not hold the shared read above for the rest of the session.
const READ_TIMEOUT = 15000;
function withTimeout(work, ms) {
    let timer;
    const late = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), ms);
    });
    return Promise.race([work, late]).finally(() => clearTimeout(timer));
}
async function readAchievements(appid) {
    try {
        const res = await withTimeout(SteamClient.Apps.GetMyAchievementsForApp(String(appid)), READ_TIMEOUT);
        const list = res?.data?.rgAchievements ?? [];
        if (!list.length) {
            achCache.set(appid, null);
            saveCount(appid, 0, 0);
            return null;
        }
        const all = list.map((a) => {
            const min = Number(a.flMinProgress) || 0;
            const max = Number(a.flMaxProgress) || 0;
            const cur = Number(a.flCurrentProgress) || 0;
            const hidden = !!a.bHidden && !a.bAchieved;
            return {
                id: String(a.strID),
                name: hidden ? t.hiddenAchievement : String(a.strName ?? ""),
                description: hidden ? t.hiddenAchievementDesc : String(a.strDescription ?? ""),
                image: String(a.strImage ?? ""),
                achieved: !!a.bAchieved,
                hidden,
                globalPercent: Number(a.flAchieved) || 0,
                progress: max > min
                    ? Math.min(1, Math.max(0, (cur - min) / (max - min)))
                    : null,
            };
        });
        const pending = all.filter((a) => !a.achieved);
        // Next = visible ones with partial progress first (closest to done), then the most common among players.
        // Hidden ones last: "Logro oculto" tells the player nothing about what to do next.
        pending.sort((a, b) => {
            if (a.hidden !== b.hidden)
                return a.hidden ? 1 : -1;
            const pa = a.progress ?? -1;
            const pb = b.progress ?? -1;
            if (pa > 0 || pb > 0)
                return pb - pa;
            return b.globalPercent - a.globalPercent;
        });
        const rarest = all
            .filter((a) => a.achieved && a.globalPercent > 0)
            .reduce((r, a) => (!r || a.globalPercent < r.globalPercent ? a : r), null);
        const summary = {
            total: all.length,
            achieved: all.length - pending.length,
            next: pending.slice(0, 3),
            rarest,
        };
        achCache.set(appid, summary);
        saveCount(appid, summary.achieved, summary.total);
        return summary;
    }
    catch {
        return undefined;
    }
}
const runningAppIds = () => safe(() => new Set(SteamUIStore.RunningApps.map((a) => Number(a.appid))), new Set());
const awaited = new Set(); // Steam may announce one launch more than once: one wait per game
function showRunningGame(appid) {
    if (awaited.has(appid))
        return;
    awaited.add(appid);
    let tries = 40;
    const check = () => {
        if (isUnloaded() || tries-- <= 0)
            return void awaited.delete(appid);
        if (!runningAppIds().has(appid))
            return void setTimeout(check, 250);
        awaited.delete(appid);
        safe(() => SteamUIStore.NavigateToRunningApp(), undefined);
    };
    check();
}
// Games starting and closing. A closed game may have new achievements, which Steam writes a moment
// after exit.
function watchGames$1() {
    const reg = safe(() => SteamClient.GameSessions.RegisterForAppLifetimeNotifications((n) => {
        if (!n?.unAppID)
            return;
        if (n.bRunning) {
            showRunningGame(n.unAppID);
            return;
        }
        achCache.delete(n.unAppID);
        // RomM reads RetroAchievements again after the session, which takes a little longer.
        setTimeout(() => loadCount(n.unAppID, true), isShortcut(n.unAppID) ? 20000 : 5000);
    }), null);
    return () => safe(() => reg?.unregister(), undefined);
}

var DefaultContext = {
  color: undefined,
  size: undefined,
  className: undefined,
  style: undefined,
  attr: undefined
};
var IconContext = SP_REACT.createContext && /*#__PURE__*/SP_REACT.createContext(DefaultContext);

var _excluded = ["attr", "size", "title"];
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), true).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: true, configurable: true, writable: true }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function Tree2Element(tree) {
  return tree && tree.map((node, i) => /*#__PURE__*/SP_REACT.createElement(node.tag, _objectSpread({
    key: i
  }, node.attr), Tree2Element(node.child)));
}
function GenIcon(data) {
  return props => /*#__PURE__*/SP_REACT.createElement(IconBase, _extends({
    attr: _objectSpread({}, data.attr)
  }, props), Tree2Element(data.child));
}
function IconBase(props) {
  var elem = conf => {
    var attr = props.attr,
      size = props.size,
      title = props.title,
      svgProps = _objectWithoutProperties(props, _excluded);
    var computedSize = size || conf.size || "1em";
    var className;
    if (conf.className) className = conf.className;
    if (props.className) className = (className ? className + " " : "") + props.className;
    return /*#__PURE__*/SP_REACT.createElement("svg", _extends({
      stroke: "currentColor",
      fill: "currentColor",
      strokeWidth: "0"
    }, conf.attr, attr, svgProps, {
      className: className,
      style: _objectSpread(_objectSpread({
        color: props.color || conf.color
      }, conf.style), props.style),
      height: computedSize,
      width: computedSize,
      xmlns: "http://www.w3.org/2000/svg"
    }), title && /*#__PURE__*/SP_REACT.createElement("title", null, title), props.children);
  };
  return IconContext !== undefined ? /*#__PURE__*/SP_REACT.createElement(IconContext.Consumer, null, conf => elem(conf)) : elem(DefaultContext);
}

// THIS FILE IS AUTO GENERATED
function FaWifi (props) {
  return GenIcon({"attr":{"viewBox":"0 0 640 512"},"child":[{"tag":"path","attr":{"d":"M634.91 154.88C457.74-8.99 182.19-8.93 5.09 154.88c-6.66 6.16-6.79 16.59-.35 22.98l34.24 33.97c6.14 6.1 16.02 6.23 22.4.38 145.92-133.68 371.3-133.71 517.25 0 6.38 5.85 16.26 5.71 22.4-.38l34.24-33.97c6.43-6.39 6.3-16.82-.36-22.98zM320 352c-35.35 0-64 28.65-64 64s28.65 64 64 64 64-28.65 64-64-28.65-64-64-64zm202.67-83.59c-115.26-101.93-290.21-101.82-405.34 0-6.9 6.1-7.12 16.69-.57 23.15l34.44 33.99c6 5.92 15.66 6.32 22.05.8 83.95-72.57 209.74-72.41 293.49 0 6.39 5.52 16.05 5.13 22.05-.8l34.44-33.99c6.56-6.46 6.33-17.06-.56-23.15z"},"child":[]}]})(props);
}function FaUsers (props) {
  return GenIcon({"attr":{"viewBox":"0 0 640 512"},"child":[{"tag":"path","attr":{"d":"M96 224c35.3 0 64-28.7 64-64s-28.7-64-64-64-64 28.7-64 64 28.7 64 64 64zm448 0c35.3 0 64-28.7 64-64s-28.7-64-64-64-64 28.7-64 64 28.7 64 64 64zm32 32h-64c-17.6 0-33.5 7.1-45.1 18.6 40.3 22.1 68.9 62 75.1 109.4h66c17.7 0 32-14.3 32-32v-32c0-35.3-28.7-64-64-64zm-256 0c61.9 0 112-50.1 112-112S381.9 32 320 32 208 82.1 208 144s50.1 112 112 112zm76.8 32h-8.3c-20.8 10-43.9 16-68.5 16s-47.6-6-68.5-16h-8.3C179.6 288 128 339.6 128 403.2V432c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48v-28.8c0-63.6-51.6-115.2-115.2-115.2zm-223.7-13.4C161.5 263.1 145.6 256 128 256H64c-35.3 0-64 28.7-64 64v32c0 17.7 14.3 32 32 32h65.9c6.3-47.4 34.9-87.3 75.2-109.4z"},"child":[]}]})(props);
}function FaSignal (props) {
  return GenIcon({"attr":{"viewBox":"0 0 640 512"},"child":[{"tag":"path","attr":{"d":"M216 288h-48c-8.84 0-16 7.16-16 16v192c0 8.84 7.16 16 16 16h48c8.84 0 16-7.16 16-16V304c0-8.84-7.16-16-16-16zM88 384H40c-8.84 0-16 7.16-16 16v96c0 8.84 7.16 16 16 16h48c8.84 0 16-7.16 16-16v-96c0-8.84-7.16-16-16-16zm256-192h-48c-8.84 0-16 7.16-16 16v288c0 8.84 7.16 16 16 16h48c8.84 0 16-7.16 16-16V208c0-8.84-7.16-16-16-16zm128-96h-48c-8.84 0-16 7.16-16 16v384c0 8.84 7.16 16 16 16h48c8.84 0 16-7.16 16-16V112c0-8.84-7.16-16-16-16zM600 0h-48c-8.84 0-16 7.16-16 16v480c0 8.84 7.16 16 16 16h48c8.84 0 16-7.16 16-16V16c0-8.84-7.16-16-16-16z"},"child":[]}]})(props);
}function FaPowerOff (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M400 54.1c63 45 104 118.6 104 201.9 0 136.8-110.8 247.7-247.5 248C120 504.3 8.2 393 8 256.4 7.9 173.1 48.9 99.3 111.8 54.2c11.7-8.3 28-4.8 35 7.7L162.6 90c5.9 10.5 3.1 23.8-6.6 31-41.5 30.8-68 79.6-68 134.9-.1 92.3 74.5 168.1 168 168.1 91.6 0 168.6-74.2 168-169.1-.3-51.8-24.7-101.8-68.1-134-9.7-7.2-12.4-20.5-6.5-30.9l15.8-28.1c7-12.4 23.2-16.1 34.8-7.8zM296 264V24c0-13.3-10.7-24-24-24h-32c-13.3 0-24 10.7-24 24v240c0 13.3 10.7 24 24 24h32c13.3 0 24-10.7 24-24z"},"child":[]}]})(props);
}function FaGlobe (props) {
  return GenIcon({"attr":{"viewBox":"0 0 496 512"},"child":[{"tag":"path","attr":{"d":"M336.5 160C322 70.7 287.8 8 248 8s-74 62.7-88.5 152h177zM152 256c0 22.2 1.2 43.5 3.3 64h185.3c2.1-20.5 3.3-41.8 3.3-64s-1.2-43.5-3.3-64H155.3c-2.1 20.5-3.3 41.8-3.3 64zm324.7-96c-28.6-67.9-86.5-120.4-158-141.6 24.4 33.8 41.2 84.7 50 141.6h108zM177.2 18.4C105.8 39.6 47.8 92.1 19.3 160h108c8.7-56.9 25.5-107.8 49.9-141.6zM487.4 192H372.7c2.1 21 3.3 42.5 3.3 64s-1.2 43-3.3 64h114.6c5.5-20.5 8.6-41.8 8.6-64s-3.1-43.5-8.5-64zM120 256c0-21.5 1.2-43 3.3-64H8.6C3.2 212.5 0 233.8 0 256s3.2 43.5 8.6 64h114.6c-2-21-3.2-42.5-3.2-64zm39.5 96c14.5 89.3 48.7 152 88.5 152s74-62.7 88.5-152h-177zm159.3 141.6c71.4-21.2 129.4-73.7 158-141.6h-108c-8.8 56.9-25.6 107.8-50 141.6zM19.3 352c28.6 67.9 86.5 120.4 158 141.6-24.4-33.8-41.2-84.7-50-141.6h-108z"},"child":[]}]})(props);
}function FaGamepad (props) {
  return GenIcon({"attr":{"viewBox":"0 0 640 512"},"child":[{"tag":"path","attr":{"d":"M480.07 96H160a160 160 0 1 0 114.24 272h91.52A160 160 0 1 0 480.07 96zM248 268a12 12 0 0 1-12 12h-52v52a12 12 0 0 1-12 12h-24a12 12 0 0 1-12-12v-52H84a12 12 0 0 1-12-12v-24a12 12 0 0 1 12-12h52v-52a12 12 0 0 1 12-12h24a12 12 0 0 1 12 12v52h52a12 12 0 0 1 12 12zm216 76a40 40 0 1 1 40-40 40 40 0 0 1-40 40zm64-96a40 40 0 1 1 40-40 40 40 0 0 1-40 40z"},"child":[]}]})(props);
}function FaCircle (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M256 8C119 8 8 119 8 256s111 248 248 248 248-111 248-248S393 8 256 8z"},"child":[]}]})(props);
}

const EMPTY_STAT = "--";
const STATS_VERSION = 2; // 2 matches more strictly than 1 did, so older entries refresh
// ----------------------------------------------------------------------------- storage
const STATS_KEY = "vistazo:hltb-stats";
const BOOT_KEY = "vistazo:hltb-bootstrap";
const readJson = (key, fallback) => safe(() => JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback, fallback);
const writeJson = (key, value) => safe(() => localStorage.setItem(key, JSON.stringify(value)), undefined);
const getBoot = () => readJson(BOOT_KEY, {});
const patchBoot = (patch) => writeJson(BOOT_KEY, { ...getBoot(), ...patch });
const dropBoot = (...fields) => {
    const next = { ...getBoot() };
    for (const f of fields)
        delete next[f];
    writeJson(BOOT_KEY, next);
};
function clearHltbCache() {
    safe(() => localStorage.removeItem(STATS_KEY), undefined);
    safe(() => localStorage.removeItem(BOOT_KEY), undefined);
    searchAuth = null;
    searchUrl = "";
    bootLoaded = false;
    nextJsKey = null;
    memo.clear();
}
// ----------------------------------------------------------------------------- matching helpers
const normalize = (str) => str
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, " ") // any special character becomes a space
    .replace(/\s\s+/g, " ")
    .trim();
function levenshtein(a, b) {
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++)
            cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
    }
    return prev[b.length];
}
// One spelling edit per five characters; sequel numbers must be identical.
function titleMatchDistance(name, candidate) {
    const maxEdits = Math.floor(Math.min(name.length, candidate.length) / 5);
    if (Math.abs(name.length - candidate.length) > maxEdits || name.match(/\d+/g)?.join(" ") !== candidate.match(/\d+/g)?.join(" "))
        return Infinity;
    const distance = levenshtein(name, candidate);
    return distance <= maxEdits ? distance : Infinity;
}
// Steam app id -> HLTB game id, for renamed titles the search still misses.
const renamedGameFallbacks = new Map([
    [409710, 1065], // BioShock: Legacy Edition
    [409720, 1066], // BioShock 2: Legacy Edition
    [8870, 1068], // BioShock Infinite: Legacy Edition
    [271590, 4064], // Grand Theft Auto V Legacy
    [33610, 1339], // Broken Sword 3 - the Sleeping Dragon (2003)
]);
// ----------------------------------------------------------------------------- bootstrap + auth
const DEFAULT_SEARCH_URL = "/api/search/site";
let searchUrl = "";
let searchAuth = null;
let bootLoaded = false;
let nextJsKey = null;
const baseHeaders = () => ({
    "Content-Type": "application/json",
    Origin: "https://howlongtobeat.com",
    Referer: "https://howlongtobeat.com/",
});
const searchHeaders = (auth) => {
    const h = { ...baseHeaders(), Authority: "howlongtobeat.com", "x-auth-token": auth.token };
    if (auth.hpKey && auth.hpVal) {
        h["x-hp-key"] = auth.hpKey;
        h["x-hp-val"] = auth.hpVal;
    }
    return h;
};
function parseSearchAuth(data) {
    if (!data || typeof data !== "object")
        return null;
    const d = data;
    const token = typeof d.token === "string" ? d.token : undefined;
    let hpKey;
    let hpVal;
    for (const [name, value] of Object.entries(d)) {
        if (typeof value !== "string")
            continue;
        const lower = name.toLowerCase();
        if (!hpKey && lower.includes("key"))
            hpKey = value;
        else if (!hpVal && lower.includes("val"))
            hpVal = value;
    }
    if (!token)
        return null;
    return hpKey && hpVal ? { token, hpKey, hpVal } : { token };
}
const escapeRegex = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// HLTB moved its search from single-segment routes (/api/bleed) to nested ones (/api/search/site):
// keep the whole path.
function extractSearchUrlFromScript(script) {
    if (!script.includes("searchTerms") || !script.includes("searchOptions"))
        return null;
    const pattern = /fetch\s*\(\s*["'`]\/api\/([a-zA-Z0-9_\/]+)[^"'`]*["'`]\s*,\s*{[^}]*method:\s*["'`]POST["'`][^}]*}/gi;
    const candidates = [];
    let m;
    while ((m = pattern.exec(script)) !== null) {
        if (!m[1])
            continue;
        const path = m[1].replace(/\/+$/, "").replace(/\/init$/i, "");
        if (!path)
            continue;
        const url = `/api/${path}`;
        if (new RegExp(`\\/api\\/${escapeRegex(path)}\\/init`, "i").test(script))
            return url;
        candidates.push(url);
    }
    return candidates[0] ?? null;
}
function scriptUrls(html, base) {
    const out = [];
    const pattern = /<script\b[^>]*\bsrc=(["'])(.*?)\1[^>]*>/gi;
    let m;
    while ((m = pattern.exec(html)) !== null)
        if (m[2])
            out.push(new URL(m[2], `${base}/`).toString());
    return out;
}
async function ensureBootLoaded() {
    if (bootLoaded)
        return;
    bootLoaded = true;
    const boot = getBoot();
    searchUrl = boot.searchUrl || DEFAULT_SEARCH_URL;
    searchAuth =
        boot.searchAuth && boot.searchAuth.searchUrl === searchUrl
            ? { token: boot.searchAuth.token, hpKey: boot.searchAuth.hpKey, hpVal: boot.searchAuth.hpVal }
            : null;
    nextJsKey = boot.nextJsKey ?? null;
}
const dropSearchAuth = () => {
    searchAuth = null;
    dropBoot("searchAuth");
};
async function fetchSearchAuth(url) {
    try {
        const response = await fetchNoCors(`https://howlongtobeat.com${url}/init?t=${Date.now()}`, { method: "GET", headers: baseHeaders() });
        if (response.status === 200) {
            const auth = parseSearchAuth(await response.json());
            if (auth) {
                searchUrl = url;
                searchAuth = auth;
                patchBoot({ searchUrl: url, searchAuth: { searchUrl: url, ...auth } });
            }
            return auth;
        }
        console.error("Vistazo/HLTB - failed to get auth token:", response.status);
    }
    catch (e) {
        console.error("Vistazo/HLTB - error fetching auth token:", e);
    }
    dropSearchAuth();
    return null;
}
async function discoverSearchUrl() {
    try {
        const home = "https://howlongtobeat.com";
        const response = await fetchNoCors(home, { headers: baseHeaders() });
        if (response.status !== 200)
            return null;
        const html = await response.text();
        for (const src of scriptUrls(html, home)) {
            const u = new URL(src, `${home}/`);
            if (u.origin !== home || !u.pathname.endsWith(".js"))
                continue;
            const script = await fetchNoCors(u.toString(), { headers: baseHeaders() });
            if (script.status !== 200)
                continue;
            const found = extractSearchUrlFromScript(await script.text());
            if (found)
                return found;
        }
        return DEFAULT_SEARCH_URL;
    }
    catch (e) {
        console.error("Vistazo/HLTB", e);
    }
    return null;
}
async function fetchNextJsKey() {
    try {
        const response = await fetchNoCors("https://howlongtobeat.com", { headers: baseHeaders() });
        if (response.status !== 200)
            return null;
        const html = await response.text();
        const m = html.match(/\/_next\/static\/([^"'\/]+)\/(?:_ssgManifest|_buildManifest)\.js/);
        return m?.[1] ?? null;
    }
    catch (e) {
        console.error("Vistazo/HLTB", e);
    }
    return null;
}
async function refreshSearchAuth(refreshPath = false) {
    await ensureBootLoaded();
    if (refreshPath || searchUrl === "") {
        searchUrl = (await discoverSearchUrl()) || DEFAULT_SEARCH_URL;
        dropSearchAuth();
    }
    if (searchUrl === "")
        searchUrl = DEFAULT_SEARCH_URL;
    const auth = await fetchSearchAuth(searchUrl);
    if (auth !== null || refreshPath)
        return auth;
    dropSearchAuth();
    searchUrl = (await discoverSearchUrl()) || DEFAULT_SEARCH_URL;
    return fetchSearchAuth(searchUrl);
}
// Runs a request with the saved token; when HLTB refuses it, gets a new token, then re-discovers
// the route and tries once more.
async function withSearchAuth(call) {
    await ensureBootLoaded();
    let auth = searchAuth || (await refreshSearchAuth());
    if (auth === null)
        return null;
    let results = await call(auth);
    if (results.status === 200)
        return results;
    dropSearchAuth();
    auth = await refreshSearchAuth();
    if (auth !== null) {
        results = await call(auth);
        if (results.status === 200)
            return results;
    }
    dropSearchAuth();
    auth = await refreshSearchAuth(true);
    if (auth === null)
        return null;
    return call(auth);
}
async function withNextJsKey(call) {
    await ensureBootLoaded();
    nextJsKey = nextJsKey || (await fetchNextJsKey());
    if (nextJsKey === null)
        return null;
    patchBoot({ nextJsKey });
    const results = await call(nextJsKey);
    if (results.status === 200)
        return results;
    // The key may have expired: get a new one and try again.
    nextJsKey = null;
    dropBoot("nextJsKey");
    nextJsKey = await fetchNextJsKey();
    if (nextJsKey === null)
        return null;
    patchBoot({ nextJsKey });
    return call(nextJsKey);
}
function searchBody(name, auth) {
    const data = {
        searchType: "games",
        searchTerms: name.split(" "),
        searchPage: 1,
        size: 20,
        searchOptions: {
            games: {
                userId: 0,
                platform: "",
                sortCategory: "name",
                rangeCategory: "main",
                rangeTime: { min: 0, max: 0 },
                gameplay: { perspective: "", flow: "", genre: "", difficulty: "" },
                modifier: "hide_dlc",
            },
            users: {},
            filter: "",
            sort: 0,
            randomizer: 0,
        },
    };
    if (auth.hpKey && auth.hpVal)
        data[auth.hpKey] = auth.hpVal;
    return data;
}
async function fetchSearchResults(appName) {
    const response = await withSearchAuth((auth) => fetchNoCors(`https://howlongtobeat.com${searchUrl}`, { method: "POST", headers: searchHeaders(auth), body: JSON.stringify(searchBody(appName, auth)) }));
    if (!response || response.status !== 200)
        return null;
    const results = await response.json();
    if (!Array.isArray(results?.data))
        return null;
    for (const item of results.data) {
        if (typeof item?.game_id !== "number" || typeof item?.game_name !== "string" || typeof item?.comp_all_count !== "number")
            return null;
        item.game_name = normalize(item.game_name);
    }
    return results;
}
async function fetchSteamAppDetails(appId) {
    try {
        const response = await fetchNoCors(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=en`);
        if (response.status !== 200)
            return null;
        const entry = (await response.json())?.[String(appId)];
        const name = entry?.success === true ? entry?.data?.name : undefined;
        return typeof name === "string" ? { rawName: name, name: normalize(name) } : null;
    }
    catch (e) {
        console.error("Vistazo/HLTB - error fetching English Steam app name:", e);
        return null;
    }
}
async function fetchGameData(gameId) {
    const response = await withNextJsKey((key) => fetchNoCors(`https://howlongtobeat.com/_next/data/${key}/game/${gameId}.json`, { method: "GET" }));
    if (!response || response.status !== 200)
        return null;
    const list = (await response.json())?.pageProps?.game?.data?.game;
    if (!Array.isArray(list) || list.length !== 1)
        return null;
    const g = list[0];
    const ok = ["comp_main", "comp_plus", "comp_100", "comp_all", "game_id", "profile_steam"].every((k) => typeof g?.[k] === "number");
    return ok ? g : null;
}
// An empty match (undefined) permits a retry. A failed request (null) stops the lookup.
async function findMatchingGame(results, appName, appId, requireSteamIdMatch = false) {
    const cache = new Map();
    const load = async (id) => cache.get(id) ?? (await fetchGameData(id));
    if (typeof appId === "number") {
        let alternate;
        for (const item of results.data) {
            const g = await fetchGameData(item.game_id);
            if (g === null)
                return alternate ?? null;
            if (g.profile_steam === appId)
                return g;
            if (!alternate && g.profile_steam_alt === appId)
                alternate = g; // a later result may list this edition as its primary id
            cache.set(item.game_id, g);
        }
        if (alternate)
            return alternate;
    }
    if (requireSteamIdMatch)
        return undefined;
    for (const item of results.data)
        if (item.game_name === appName)
            return load(item.game_id);
    // Small spelling differences are allowed only when HLTB has no conflicting Steam id.
    const close = results.data
        .filter((item) => {
        const g = cache.get(item.game_id);
        const alt = g?.profile_steam_alt;
        return (g?.profile_steam ?? 0) <= 0 && !(typeof alt === "number" && alt > 0);
    })
        .map((item) => ({ item, distance: titleMatchDistance(appName, item.game_name) }))
        .filter(({ distance }) => Number.isFinite(distance))
        .sort((a, b) => a.distance - b.distance || b.item.comp_all_count - a.item.comp_all_count);
    return close[0] ? load(close[0].item.game_id) : undefined;
}
const yearless = (title) => {
    const without = title.replace(/\s*(?:\([12]\d{3}\)|（[12]\d{3}）)\s*$/, "");
    return without === title ? undefined : normalize(without) || undefined;
};
async function mostCompatible(appName, appId, hltbGameId) {
    if (typeof hltbGameId === "number")
        return fetchGameData(hltbGameId);
    const name = normalize(appName);
    if (!name)
        return null;
    const results = await fetchSearchResults(name);
    if (!results)
        return null;
    const match = await findMatchingGame(results, name, appId);
    // A localized search can return unrelated results even when the English title matches.
    if (match !== undefined || appId === undefined)
        return match ?? null;
    const english = await fetchSteamAppDetails(appId);
    if (english?.name && english.name !== name) {
        const englishResults = await fetchSearchResults(english.name);
        if (!englishResults)
            return null;
        const m = await findMatchingGame(englishResults, english.name, appId);
        if (m !== undefined)
            return m;
    }
    const yearlessName = yearless(english?.rawName ?? "") ?? yearless(appName);
    if (yearlessName && yearlessName !== name && yearlessName !== english?.name) {
        const yr = await fetchSearchResults(yearlessName);
        if (!yr)
            return null;
        const m = await findMatchingGame(yr, yearlessName, appId, true);
        if (m !== undefined)
            return m;
    }
    const fallbackId = renamedGameFallbacks.get(appId);
    if (fallbackId === undefined)
        return null;
    const fb = await fetchGameData(fallbackId);
    return fb && (fb.profile_steam === appId || fb.profile_steam_alt === appId) ? fb : null;
}
const hours$1 = (seconds) => (seconds > 0 ? (seconds / 60 / 60).toFixed(1) : EMPTY_STAT);
// ----------------------------------------------------------------------------- stats + caching
const HOUR = 60 * 60 * 1000;
const WEEK_H = 7 * 24;
const MONTH_H = 30 * 24;
function needsUpdate(cache, steamAppId) {
    const ageH = Math.abs(Date.now() - cache.lastUpdatedAt) / HOUR;
    if (cache.version !== STATS_VERSION)
        return cache.version !== 1 || ageH > 12;
    const o = steamAppId === undefined ? undefined : safe(() => appStore.GetAppOverviewByAppID(steamAppId), undefined);
    const release = o?.rt_steam_release_date || o?.rt_original_release_date || 0;
    const releaseAgeH = (Date.now() - release * 1000) / HOUR;
    const hasRelease = release > 0 && releaseAgeH >= 0;
    const recent = hasRelease && releaseAgeH <= MONTH_H;
    const complete = [cache.mainStat, cache.mainPlusStat, cache.completeStat, cache.allStylesStat].every((s) => s && s !== EMPTY_STAT);
    if (complete)
        return ageH > (recent ? WEEK_H : MONTH_H);
    return ageH > (hasRelease && !recent ? WEEK_H : 12);
}
const pending$1 = new Map();
const memo = new Map();
async function load$2(appId, appName, isSteamGame) {
    const steamAppId = isSteamGame ? appId : undefined;
    const all = readJson(STATS_KEY, {});
    const cache = all[String(appId)];
    if (cache && !needsUpdate(cache, steamAppId))
        return cache;
    try {
        const known = cache && cache.version === STATS_VERSION ? cache.gameId : undefined;
        const g = await mostCompatible(appName, steamAppId, known);
        if (!g)
            return null;
        const stats = {
            mainStat: hours$1(g.comp_main),
            mainPlusStat: hours$1(g.comp_plus),
            completeStat: hours$1(g.comp_100),
            allStylesStat: hours$1(g.comp_all),
            gameId: g.game_id,
            lastUpdatedAt: Date.now(),
            version: STATS_VERSION,
        };
        const fresh = readJson(STATS_KEY, {});
        fresh[String(appId)] = stats;
        writeJson(STATS_KEY, fresh);
        return stats;
    }
    catch (e) {
        console.error("Vistazo/HLTB", e);
        return null;
    }
}
function getHltbStats(appId, appName, isSteamGame) {
    const running = pending$1.get(appId);
    if (running)
        return running;
    const p = load$2(appId, appName, isSteamGame)
        .then((s) => {
        if (s)
            memo.set(appId, s);
        return s;
    })
        .finally(() => pending$1.delete(appId));
    pending$1.set(appId, p);
    return p;
}
// What the game page shows: the placeholder dashes until the stats arrive.
const placeholder = () => ({ mainStat: EMPTY_STAT, mainPlusStat: EMPTY_STAT, completeStat: EMPTY_STAT, allStylesStat: EMPTY_STAT, lastUpdatedAt: Date.now(), version: STATS_VERSION });
function useHltb(appId, appName, isSteamGame) {
    const [stats, set] = SP_REACT.useState(() => memo.get(appId) ?? placeholder());
    SP_REACT.useEffect(() => {
        let alive = true;
        set(memo.get(appId) ?? placeholder());
        if (appId && appName)
            getHltbStats(appId, appName, isSteamGame).then((s) => alive && s && set(s)).catch(console.error);
        return () => {
            alive = false;
        };
    }, [appId, appName]);
    return stats;
}

// Live player counts, as in "PlayCount" (itsOwen, BSD-3-Clause): Steam's own current-players
// number, refreshed every 30 seconds while it is on screen, kept five minutes between looks.
const API = "https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/";
const REFRESH = 30000;
const TTL$1 = 5 * 60000;
// Badge colours by how many are playing (PlayCount's thresholds).
const BADGE$1 = { veryHigh: "#e80e0e", high: "#CFB53B", medium: "#A6A6A6", low: "#CD7F32", normal: "#4B9EEA" };
const badgeColor = (n) => (n > 50000 ? BADGE$1.veryHigh : n > 10000 ? BADGE$1.high : n > 5000 ? BADGE$1.medium : n > 1000 ? BADGE$1.low : BADGE$1.normal);
const formatCount = (n) => new Intl.NumberFormat("en-US").format(n);
const chartsUrl = (appid) => `https://steamcharts.com/app/${appid}`;
const cache$2 = new Map();
const trends = new Map();
const clearPlayerCache = () => {
    cache$2.clear();
    trends.clear();
};
async function fetchPlayerCount(appid, force = false) {
    const hit = cache$2.get(appid);
    if (hit && !force && Date.now() - hit.at < TTL$1)
        return hit.count;
    try {
        const response = await fetchNoCors(`${API}?appid=${appid}`, { method: "GET", headers: { Accept: "application/json" } });
        const data = JSON.parse(await response.text());
        if (data?.response?.result === 1 && typeof data.response.player_count === "number") {
            cache$2.set(appid, { at: Date.now(), count: data.response.player_count });
            return data.response.player_count;
        }
    }
    catch (e) {
        console.error("Vistazo/PlayCount", e);
    }
    return null;
}
// undefined while it loads; null when Steam has no number for this game.
function usePlayerCount(appid, enabled) {
    const [count, set] = SP_REACT.useState(cache$2.get(appid)?.count);
    SP_REACT.useEffect(() => {
        let alive = true;
        set(cache$2.get(appid)?.count);
        if (!enabled)
            return;
        const tick = (force) => fetchPlayerCount(appid, force).then((c) => alive && set(c));
        tick(false);
        const every = window.setInterval(() => tick(true), REFRESH);
        return () => {
            alive = false;
            window.clearInterval(every);
        };
    }, [appid, enabled]);
    return count;
}

const PLAYER_ICONS = ["dot", "signal", "wifi", "globe", "users", "gamepad", "power"];
const CAPSULES = ["normal", "large", "xl"];
// Cover height in px (the width follows: 2:3). Stock Vistazo is 150.
const CAPSULE_H = { normal: 150, large: 210, xl: 260 };
const AVATARS = ["round", "rounded", "steam"];
const KEY$2 = "vistazo:settings";
const COLORS = ["Lima", "Fucsia", "Azul", "Sobrio"];
const DEFAULTS = { aOpensPage: false, shelves: ["installed", "retro"], avatar: "round", capsule: "large", menuRound: true, menuRadius: 27, whiteText: true, theme: true, color: "Lima", textLarge: false, cleanLaunch: true, hideVolume: true, keyboardRound: true, keyboardRadius: 10, motion: true,
    hltbShow: true, reviewsShow: true, progressShow: true, statsX: 50, statsY: 100,
    hltbMain: true, hltbMainPlus: true, hltbComplete: true, hltbAllStyles: true, hltbDetails: true,
    hltbCustom: false, hltbTextShadow: false, hltbTextScale: 100, hltbX: 50, hltbY: 45,
    players: true, playersIcon: "dot", playersAnimate: true, playersSize: 1, playersHideOnline: false, playersX: 50, playersY: 0,
    playersRounded: true, playersCustomColors: false, playersBadgeColor: "#4B9EEA", playersTextColor: "#FFFFFF", playersIconColor: "#4CAF50",
};
function read() {
    const saved = safe(() => JSON.parse(localStorage.getItem(KEY$2) ?? "null"), {});
    const out = { ...DEFAULTS };
    for (const k of Object.keys(DEFAULTS)) {
        const v = saved[k];
        if (typeof v === typeof DEFAULTS[k] && !Array.isArray(DEFAULTS[k]))
            out[k] = v;
        else if (Array.isArray(DEFAULTS[k]) && Array.isArray(v))
            out[k] = v.filter((x) => typeof x === "string");
    }
    // The first layout (0.26.0) had other defaults; anyone still on them gets the new ones.
    if (saved.hltbY === 90 && saved.playersY === 10) {
        out.hltbY = DEFAULTS.hltbY;
        out.playersY = DEFAULTS.playersY;
    }
    if (!AVATARS.includes(out.avatar))
        out.avatar = DEFAULTS.avatar;
    if (!CAPSULES.includes(out.capsule))
        out.capsule = DEFAULTS.capsule;
    if (!PLAYER_ICONS.includes(out.playersIcon))
        out.playersIcon = DEFAULTS.playersIcon;
    out.menuRadius = Math.min(40, Math.max(0, Math.round(Number(out.menuRadius ?? 27)) || 0));
    if (!COLORS.includes(out.color))
        out.color = DEFAULTS.color;
    if (![1, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20].includes(out.keyboardRadius))
        out.keyboardRadius = 10;
    for (const k of ["hltbX", "hltbY", "playersX", "playersY", "statsX", "statsY"])
        out[k] = Math.min(100, Math.max(0, Math.round(Number(out[k] ?? DEFAULTS[k]))));
    out.hltbTextScale = Math.min(150, Math.max(75, Number(out.hltbTextScale) || 100));
    out.playersSize = Math.min(1.5, Math.max(0.7, Number(out.playersSize) || 1));
    for (const k of ["playersBadgeColor", "playersTextColor", "playersIconColor"])
        if (!/^#[0-9a-fA-F]{6}$/.test(out[k]))
            out[k] = DEFAULTS[k];
    return out;
}
let current = read();
const listeners$3 = new Set();
const settings = () => current;
function setSetting(key, value) {
    if (current[key] === value)
        return;
    current = { ...current, [key]: value };
    try {
        localStorage.setItem(KEY$2, JSON.stringify(current));
    }
    catch {
        /* storage unavailable: the choice lasts until Steam restarts */
    }
    for (const fn of listeners$3)
        fn(current);
}
// For what is not a component: called with the settings every time one changes.
function onSettings(fn) {
    listeners$3.add(fn);
    return () => {
        listeners$3.delete(fn);
    };
}
function useSettings() {
    const [s, set] = SP_REACT.useState(current);
    SP_REACT.useEffect(() => {
        listeners$3.add(set);
        return () => {
            listeners$3.delete(set);
        };
    }, []);
    return s;
}
// Several at once (one change notice, not one per setting).
function setSettings(patch) {
    for (const k of Object.keys(patch))
        setSetting(k, patch[k]);
}
const DEFAULT_SETTINGS = () => ({ ...DEFAULTS });

const TTL = 60 * 60000;
const cache$1 = new Map();
async function fetchReviews(appid) {
    const hit = cache$1.get(appid);
    if (hit && Date.now() - hit.at < TTL)
        return hit.value;
    try {
        const l = lang === "es" ? "spanish" : "english";
        const r = await fetchNoCors(`https://store.steampowered.com/appreviews/${appid}?json=1&language=all&purchase_type=all&num_per_page=0&l=${l}`, { method: "GET", headers: { Accept: "application/json" } });
        const q = JSON.parse(await r.text())?.query_summary;
        const total = Number(q?.total_reviews) || 0;
        const value = total > 0 && q?.review_score_desc
            ? { label: String(q.review_score_desc), percent: Math.round((100 * (Number(q.total_positive) || 0)) / total), total }
            : null;
        cache$1.set(appid, { at: Date.now(), value });
        return value;
    }
    catch (e) {
        console.error("Vistazo/reviews", e);
        return null;
    }
}
// undefined while it loads; null when Steam has no reviews for the game.
function useReviews(appid, enabled) {
    const [v, set] = SP_REACT.useState(() => cache$1.get(appid)?.value);
    SP_REACT.useEffect(() => {
        if (!enabled)
            return;
        let alive = true;
        set(cache$1.get(appid)?.value);
        fetchReviews(appid).then((r) => alive && set(r));
        return () => {
            alive = false;
        };
    }, [appid, enabled]);
    return v;
}
// Steam's own colours for the verdicts: positive, mixed, negative.
const reviewColor = (percent) => (percent >= 70 ? "#66C0F4" : percent >= 40 ? "#B9A074" : "#A34C25");

// The box on a game's page: how long to beat (HLTB for Deck) and the live player count (PlayCount),
// with the options each of those plugins has, set in Vistazo's settings.
// A block is placed by its position in percent: left X% and top Y%, shifted back by the same X% and Y% of
// its own size, so 0 is the edge, 50 the middle and 100 the opposite edge: it never leaves the box.
const place$1 = (x, y) => ({
    position: "absolute",
    left: `${x}%`,
    top: `${y}%`,
    transform: `translate(-${x}%, -${y}%)`,
    maxWidth: "100%",
});
const isSteamId = (appid) => appid > 0 && appid < 2000000000;
function GameBox({ appid, name }) {
    const s = useSettings();
    // The box is as tall as the blocks that are on, plus some room so they can be moved.
    const height = Math.max(90, 40 + (s.players ? 34 : 0) + (s.hltbShow ? 86 : 0) + (s.reviewsShow || s.progressShow ? 18 + (s.reviewsShow ? 22 : 0) + (s.progressShow ? 34 : 0) : 0));
    return (SP_JSX.jsxs("div", { className: "vz-box", style: { height }, children: [SP_JSX.jsx(PlayersBlock, { appid: appid }), SP_JSX.jsx(HltbBlock, { appid: appid, name: name }), SP_JSX.jsx(StatsBlock, { appid: appid, name: name })] }));
}
// ----------------------------------------------------------------------------- how long to beat
function HltbBlock({ appid, name }) {
    const s = useSettings();
    const stats = useHltb(appid, name, isSteamId(appid));
    const cells = [
        { on: s.hltbMain, stat: stats.mainStat, label: t.hltbMain },
        { on: s.hltbMainPlus, stat: stats.mainPlusStat, label: t.hltbMainPlus },
        { on: s.hltbComplete, stat: stats.completeStat, label: t.hltbComplete },
        { on: s.hltbAllStyles, stat: stats.allStylesStat, label: t.hltbAllStyles },
    ].filter((c) => c.on);
    const details = s.hltbDetails && !!stats.gameId;
    if (!s.hltbShow || (!cells.length && !details))
        return null;
    // The appearance options (text size, shadow) only apply once "customise" is on, as in HLTB for Deck.
    const style = place$1(s.hltbX, s.hltbY);
    if (s.hltbCustom) {
        style["--hltb-text-scale"] = String(s.hltbTextScale / 100);
        if (s.hltbTextShadow)
            style["--hltb-text-shadow"] = "0 1px 3px rgba(0, 0, 0, 0.9)";
    }
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vz-hltb", style: style, "flow-children": "row", children: [SP_JSX.jsx("ul", { className: "vz-hltb-row", children: cells.map((c) => (SP_JSX.jsxs("li", { children: [SP_JSX.jsxs("p", { className: "vz-hltb-time", children: [c.stat, " ", t.hltbHours] }), SP_JSX.jsx("p", { className: "vz-hltb-label", children: c.label })] }, c.label))) }), details && (SP_JSX.jsx(DFL.Focusable, { className: "vz-hltb-details", onActivate: () => DFL.Navigation.NavigateToExternalWeb(`https://howlongtobeat.com/game/${stats.gameId}`), onClick: () => DFL.Navigation.NavigateToExternalWeb(`https://howlongtobeat.com/game/${stats.gameId}`), children: t.hltbViewDetails }))] }));
}
// ----------------------------------------------------------------------------- reviews and progress
const hoursFmt = (h) => (h >= 10 ? String(Math.round(h)) : (Math.round(h * 10) / 10).toString());
const compact = (n) => (n >= 1000 ? `${n >= 10000 ? Math.round(n / 1000) : Math.round(n / 100) / 10}k` : String(n));
// Steam's review verdict, and under it how far you are through the game: your hours against how long it takes.
function StatsBlock({ appid, name }) {
    const s = useSettings();
    const steam = isSteamId(appid);
    const reviews = useReviews(appid, s.reviewsShow && steam);
    const stats = useHltb(appid, name, steam && s.progressShow);
    const mins = Number((() => {
        try {
            return appStore.GetAppOverviewByAppID(appid)?.minutes_playtime_forever;
        }
        catch {
            return 0;
        }
    })()) || 0;
    const played = mins / 60;
    const target = [stats.mainStat, stats.mainPlusStat, stats.completeStat].map(parseFloat).find((n) => n > 0) ?? 0;
    const showReviews = s.reviewsShow && steam && !!reviews;
    const showProgress = s.progressShow && (played > 0 || target > 0);
    if (!showReviews && !showProgress)
        return null;
    const pct = target > 0 ? Math.min(100, (played / target) * 100) : 0;
    return (SP_JSX.jsxs("div", { className: "vz-stats", style: place$1(s.statsX, s.statsY), children: [showReviews && reviews && (SP_JSX.jsxs("div", { className: "vz-reviews", style: { color: reviewColor(reviews.percent) }, children: [SP_JSX.jsx("strong", { children: reviews.label }), SP_JSX.jsxs("span", { children: [" · ", reviews.percent, "% \u00B7 ", compact(reviews.total), " ", t.reviewsCount] })] })), showProgress && (SP_JSX.jsxs("div", { className: "vz-progress", children: [target > 0 && (SP_JSX.jsx("div", { className: "vz-progress-bar", children: SP_JSX.jsx("div", { style: { width: `${pct}%` } }) })), SP_JSX.jsx("div", { className: "vz-progress-text", children: played > 0
                            ? target > 0
                                ? t.progressOf(hoursFmt(played), hoursFmt(target))
                                : t.progressPlayed(hoursFmt(played))
                            : t.progressNone })] }))] }));
}
// ----------------------------------------------------------------------------- player count
const ICONS = { dot: FaCircle, signal: FaSignal, wifi: FaWifi, globe: FaGlobe, users: FaUsers, gamepad: FaGamepad, power: FaPowerOff };
const shadow = (hex) => {
    const n = parseInt(hex.replace("#", ""), 16);
    return `drop-shadow(0 0 2px rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0.5))`;
};
// Counts up to the number, easing out (PlayCount's animated counter).
function Counter({ value }) {
    const [shown, setShown] = SP_REACT.useState(0);
    const from = SP_REACT.useRef(0);
    SP_REACT.useEffect(() => {
        const start = from.current;
        let raf = 0;
        let t0;
        const step = (ts) => {
            t0 ?? (t0 = ts);
            const p = Math.min((ts - t0) / 1000, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const v = Math.round(start + (value - start) * eased);
            setShown(v);
            from.current = v;
            if (p < 1)
                raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [value]);
    return SP_JSX.jsx("span", { children: formatCount(shown) });
}
function PlayersBlock({ appid }) {
    const s = useSettings();
    const steam = isSteamId(appid);
    const count = usePlayerCount(appid, s.players && steam);
    if (!s.players || !steam || count === null)
        return null; // no number from Steam: nothing to show
    const Icon = ICONS[s.playersIcon] ?? FaCircle;
    const iconColor = s.playersCustomColors ? s.playersIconColor : "#4CAF50";
    const iconSize = Math.floor(14 * s.playersSize);
    const loading = count === undefined;
    const color = s.playersCustomColors ? s.playersBadgeColor : loading ? "#686868" : badgeColor(count);
    return (SP_JSX.jsx("div", { className: "vz-players", style: place$1(s.playersX, s.playersY), children: SP_JSX.jsxs(DFL.Button, { className: "vz-players-badge", onClick: () => DFL.Navigation.NavigateToExternalWeb(chartsUrl(appid)), style: {
                display: "inline-flex",
                alignItems: "center",
                width: "auto",
                minWidth: "auto",
                padding: `${4 * s.playersSize}px ${8 * s.playersSize}px`,
                backgroundColor: color,
                borderRadius: s.playersRounded ? `${12 * s.playersSize}px` : "0px",
                fontSize: `${12 * s.playersSize}px`,
                color: s.playersCustomColors ? s.playersTextColor : "#ffffff",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                border: "none",
                opacity: loading ? 0.6 : 1,
                transition: "all 0.2s ease",
            }, children: [SP_JSX.jsx("span", { style: { display: "flex", alignItems: "center", marginRight: `${6 * s.playersSize}px` }, children: SP_JSX.jsx(Icon, { color: iconColor, size: iconSize, style: { filter: shadow(iconColor), minWidth: `${iconSize}px` } }) }), SP_JSX.jsxs("span", { style: { display: "inline-flex", gap: 4 }, children: [loading ? "…" : s.playersAnimate ? SP_JSX.jsx(Counter, { value: count }) : SP_JSX.jsx("span", { children: formatCount(count) }), !s.playersHideOnline && !loading && SP_JSX.jsx("span", { children: t.playersOnline })] })] }) }));
}

// Steam's class names are hashed per build; Decky exposes the current ones by their stable names.
const ad$1 = DFL.appDetailsClasses;
const hd = DFL.appDetailsHeaderClasses;
const ps = DFL.playSectionClasses;
const c = (name) => name ? `.${name}` : ".vz-missing-class";
let cached = null;
// Everything is scoped to a page that contains our panel, so other pages (and shortcuts handled by
// Tender) keep Steam's own look. Tokens follow the Obsidiana theme.
function pageCss() {
    if (cached)
        return cached;
    // Panel.tsx marks the page (data-vz-page) and the panel's parent (data-vz-host): plain attributes
    // instead of :has(), which is re-checked on every change.
    const page = `${c(ad$1.ScrollContainer)}[data-vz-page]`;
    const art = `${page} ${c(hd.HeaderBackgroundImage)}`;
    const busyCloud = [
        ps.CloudSyncProblem,
        ps.CloudSynching,
        ps.CloudStatusSyncFail,
        ps.CloudStatusDownloading,
        ps.CloudStatusUploading,
    ]
        .filter(Boolean)
        .map((n) => `.${n}`)
        .join(", ");
    // Steam's glass backdrop behind the page body: see-through here, but taller than the screen.
    const backdrop = safe(() => DFL.findClassModule((m) => m.BackdropGlass && m.Backdrop)?.Backdrop, "");
    cached = `
/* The page is one screen: nothing below it and nothing to scroll to. Steam's backdrop would leave
   it a hundred pixels to scroll into the void. */
${page} ${c(backdrop)} {
  display: none !important;
}

/* Art bleeds behind the first screen: the sharp hero on top, fading to OLED black so the panel reads
   on plain black. Steam's blurred copy of the art is dropped (a full-screen filtered layer for nothing). */
${art} {
  position: absolute !important;
  inset: 0 0 auto 0;
  height: 100vh !important;
  overflow: hidden;
  z-index: 0;
}
${page} ${c(hd.ImgBlur)} {
  display: none !important;
}
${art} ${c(hd.ImgContainer)} {
  position: relative;
  z-index: 1;
  height: auto !important;
  -webkit-mask-image: linear-gradient(to bottom, #000 50%, transparent 100%);
}
${art} ${c(hd.ImgContainer)} img {
  position: relative !important;
  width: 100%;
  height: auto !important;
}
${page} ${c(hd.ImgBlurBackdrop)},
${page} ${c(hd.TopGradient)} {
  display: none !important;
}
${art}::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0) 0%,
    rgba(0, 0, 0, 0) 26%,
    rgba(0, 0, 0, 0.5) 44%,
    rgba(0, 0, 0, 0.86) 64%,
    #000 90%
  );
}
${page} ${c(hd.BoxSizerContainer)} {
  z-index: 3;
}
${page} ${c(ad$1.AppDetailsOverviewPanel)} {
  position: relative;
  z-index: 1;
}

/* Play bar and body sit directly on the art. */
${page} [data-vz-host] {
  background: transparent !important;
}
${page} [data-vz-host] > :first-child {
  background: transparent !important;
  backdrop-filter: none !important;
  box-shadow: none !important;
}
${page} ${c(ps.MenuButton)},
${page} ${c(ps.ControllerConfigButton)} {
  background: rgba(255, 255, 255, 0.08) !important;
  box-shadow: none !important;
}
/* Focused, Steam turns these two white and their icon dark; the surface above stays dark, so the
   icon stays light too and the focus is the theme's ring. */
${page} ${c(ps.MenuButton)} svg,
${page} ${c(ps.MenuButton)} svg *,
${page} ${c(ps.ControllerConfigButton)} svg,
${page} ${c(ps.ControllerConfigButton)} svg * {
  color: #fff !important;
  fill: #fff !important;
}
${page} ${c(ps.MenuButton)}.gpfocus,
${page} ${c(ps.ControllerConfigButton)}.gpfocus {
  outline: 1.5px solid var(--obs-ring, var(--obs-accent, #B8F35A)) !important;
  outline-offset: 3px !important;
}

/* "From your family library" note: one small quiet line instead of a tall row, with room
   between it and the play bar so it doesn't read as part of the Play button. */
${page} ${c(ps.SharedLibrary)},
${page} ${c(ps.SharedLibrary)} * {
  height: auto !important;
  min-height: 0 !important;
  margin-top: 0 !important;
  font-size: 15px !important;
  line-height: 1.3 !important;
  color: rgba(255, 255, 255, 0.62) !important; /* --vz-muted isn't defined on Steam's page */
}
${page} ${c(ps.SharedLibrary)} {
  margin-top: 12px !important;
}


/* Cloud status only when something needs attention. */
${page} ${c(ps.CloudStatusRow)}${busyCloud ? `:not(:has(${busyCloud}))` : ""} {
  display: none !important;
}

.vz-root {
  /* Follows the Obsidiana theme's colour when it is installed; lime on its own. */
  --vz-accent: var(--obs-accent, #B8F35A);
  --vz-accent-rgb: var(--obs-accent-rgb, 184, 243, 90);
  --vz-reward: var(--obs-reward, #f5cf5a); /* achievements are gold everywhere */
  --vz-text: #f4f4f4;
  --vz-muted: rgba(255, 255, 255, 0.62);
  --vz-faint: rgba(255, 255, 255, 0.14);
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 2px 24px 10px;
  color: var(--vz-text);
}

/* Two columns that fill the width: the player's achievements on the left, the game on the right.
   A game without achievements gives the whole width to the game. */
.vz-cols {
  display: grid;
  grid-template-columns: minmax(0, 9fr) minmax(0, 13fr);
  column-gap: 40px;
  align-items: start;
}
.vz-cols.vz-solo { grid-template-columns: minmax(0, 1fr); }

/* Achievements: ring and count, then what to go for next underneath. No box: at rest the ring is
   gold (the achievements color) and the count white; with the focus they light up in the accent,
   the same signal as the home's covers. */
.vz-ach {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 6px 0;
  outline: none;
}
.vz-ach-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.vz-ach-note {
  font-size: 15px;
  line-height: 1.4;
  color: var(--vz-muted);
}
/* The ring takes the medal the game has reached: bronze up to a third, silver up to two thirds,
   gold beyond, platinum with every achievement (and the gem by the label). */
.vz-ach.vz-bronze { --vz-reward: #e39463; }
.vz-ach.vz-silver { --vz-reward: #b9c7d8; }
.vz-ach.vz-platinum { --vz-reward: #c4ecff; }
.vz-ach.vz-platinum .vz-ach-label { color: var(--vz-reward); font-weight: 600; }
.vz-ring-gem {
  fill: rgba(196, 236, 255, 0.2);
  stroke: var(--vz-reward);
  stroke-width: 1.15;
  stroke-linejoin: round;
}
.vz-ach.vz-platinum .vz-ring-track { stroke: rgba(196, 236, 255, 0.16); }
.vz-ach.gpfocus .vz-ring-gem { stroke: var(--vz-accent); }
.vz-ach.gpfocus .vz-ring-fill { stroke: var(--vz-accent); }
.vz-ach.gpfocus .vz-ach-n,
.vz-ach.gpfocus .vz-ach-label { color: var(--vz-accent); }
.vz-ach-quiet {
  color: var(--vz-muted);
  font-size: 16px;
}
.vz-ring {
  width: 62px;
  height: 62px;
  flex: none;
}
.vz-ring-track {
  fill: none;
  stroke: var(--vz-faint);
  stroke-width: 5;
}
.vz-ring-fill {
  fill: none;
  stroke: var(--vz-reward);
  stroke-width: 5;
  stroke-linecap: round;
}
.vz-ring-text {
  fill: var(--vz-text);
  font-size: 13px;
  font-weight: 700;
}
.vz-ach-sum {
  flex: none;
  min-width: 74px;
}
.vz-ach-count {
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.vz-ach-n {
  font-size: 28px;
  font-weight: 800;
  color: var(--vz-text);
}
.vz-ach-of {
  font-size: 17px;
  font-weight: 600;
  color: var(--vz-muted);
}
.vz-ach-label {
  margin-top: 3px;
  font-size: 14px;
  color: var(--vz-muted);
}
/* Up next: a short list with the whole name, and how many players have each one. */
.vz-next {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.vz-next-cap {
  display: flex;
  justify-content: space-between;
}
.vz-next-cap,
.vz-fact-label {
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
}
.vz-next-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.vz-icon {
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 6px;
  background: #000;
  filter: saturate(0.4);
}
.vz-icon.vz-earned { filter: none; } /* an earned one keeps its color */
.vz-next-name {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 15px;
  font-weight: 600;
}
.vz-next-sub {
  flex: none;
  margin-left: auto;
  padding-left: 8px;
  font-size: 13px;
  color: var(--vz-muted);
  font-variant-numeric: tabular-nums;
}

/* The game: its facts, each under its own label (the way Steam shows "Last played" above), then
   the pitch. */
.vz-about {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding-top: 6px;
}
.vz-facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, auto));
  justify-content: space-between;
  column-gap: 24px;
  row-gap: 12px;
}
.vz-solo .vz-facts {
  grid-template-columns: repeat(6, minmax(0, auto));
  justify-content: start;
  column-gap: 40px;
}
.vz-fact {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.vz-fact-value {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
/* Verdicts: the symbol and the word in their own colour, no box around them. */
.vz-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--vz-tone);
}
.vz-badge-icon {
  width: 16px;
  height: 16px;
  flex: none;
}
/* Steam Deck compatibility, Valve's palette. */
.vz-deck.vz-good { --vz-tone: #59bf40; }
.vz-deck.vz-ok { --vz-tone: #ffc82c; }
.vz-deck.vz-bad { --vz-tone: #a3a3a3; }
.vz-deck-disc { fill: var(--vz-tone); }
.vz-deck-mark {
  fill: none;
  stroke: #0a0a0a;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.vz-deck-dot { fill: #0a0a0a; }
/* ProtonDB tiers, ProtonDB's palette. */
.vz-tier-platinum { --vz-tone: #b4c7dc; }
.vz-tier-gold { --vz-tone: #cfb53b; }
.vz-tier-silver { --vz-tone: #a6a6a6; }
.vz-tier-bronze { --vz-tone: #cd7f32; }
.vz-tier-borked { --vz-tone: #ff4d4d; }
.vz-tier-native { --vz-tone: #59bf40; }
.vz-tier-pending { --vz-tone: var(--vz-muted); }
.vz-atom-core { fill: var(--vz-tone); }
.vz-atom-orbit {
  fill: none;
  stroke: var(--vz-tone);
  stroke-width: 1.2;
}

/* Focus is a fine ring in the theme's tone, a little apart from the element (the same as the
   Obsidiana theme draws everywhere else); the text stays white. With motion on it fades in while
   closing onto the element. The focused rule sets the whole outline again, not just its color:
   Steam's own "div:focus { outline: none }" outranks the resting rule. */
.vz-desc-box {
  outline: 1.5px solid transparent;
  outline-offset: 4px;
  transition: outline-color calc(260ms * var(--obs-motion, 0)) cubic-bezier(0.3, 0, 0.3, 1),
    outline-offset 0s linear calc(260ms * var(--obs-motion, 0));
}
/* A description that doesn't fit can be chosen and opened in place. The box bleeds a little past
   the text so the text itself stays aligned with the facts above. */
.vz-desc-box {
  margin: -6px -10px;
  padding: 6px 10px;
  border-radius: 12px;
}
/* Opened, the text may run under Steam's button hints: room below, so the page can scroll it clear. */
.vz-root.vz-reading { margin-bottom: 44px; }
/* The box already stands clear of the text, so its ring sits on the box's own edge. */
.vz-desc-box.gpfocus {
  outline: 1.5px solid var(--obs-ring, var(--vz-accent));
  outline-offset: 0;
  transition: outline-color calc(110ms * var(--obs-motion, 0)) ease-out,
    outline-offset calc(200ms * var(--obs-motion, 0)) cubic-bezier(0.2, 0.8, 0.2, 1);
}
.vz-desc-box.gpfocus .vz-desc { color: var(--vz-text); }
.vz-desc.vz-open {
  display: block;
  -webkit-line-clamp: unset;
  overflow: visible;
}
.vz-desc {
  margin: 0;
  font-size: 15px;
  line-height: 1.45;
  color: var(--vz-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* The box: how long to beat, then the player count. */
.vz-box { position: relative; height: 170px; width: 100%; }
.vz-hltb { display: flex; flex-direction: column; gap: 6px; width: max-content; text-shadow: var(--hltb-text-shadow, none); }
.vz-hltb-row { display: flex; justify-content: space-evenly; gap: 14px; list-style: none; margin: 0; padding: 0; }
.vz-hltb-row li { text-align: center; }
.vz-hltb p { margin: 0; }
.vz-hltb-time {
  font-size: calc(16px * var(--hltb-text-scale, 1));
  font-weight: bold;
  color: var(--vz-text);
  font-variant-numeric: tabular-nums;
}
.vz-hltb-label {
  font-size: calc(10px * var(--hltb-text-scale, 1));
  text-transform: uppercase;
  color: var(--vz-muted);
}
.vz-hltb-details {
  align-self: center;
  font-size: 12px;
  padding: 6px 14px;
  border-radius: 2px;
  color: #fff;
  background: #3d4450;
}
.vz-hltb-details.gpfocus { color: #000; background: #fff; }
.vz-players { display: block; width: max-content; }
.vz-stats { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 260px; }
.vz-reviews { font-size: 13px; white-space: nowrap; }
.vz-reviews span { color: var(--vz-muted); }
.vz-progress { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.vz-progress-bar { width: 100%; height: 6px; border-radius: 3px; background: rgba(255, 255, 255, 0.15); overflow: hidden; }
.vz-progress-bar > div { height: 100%; border-radius: 3px; background: var(--obs-accent, #b8f35a); }
.vz-progress-text { font-size: 11px; text-transform: uppercase; color: var(--vz-muted); }
.vz-trend { display: flex; flex-direction: column; gap: 3px; }
.vz-trend svg { width: 100%; height: 56px; display: block; overflow: visible; }
.vz-trend-cap {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  text-transform: uppercase;
  color: var(--vz-muted);
}
.vz-players-badge.gpfocus { outline: 2px solid var(--obs-ring, #b8f35a); outline-offset: 2px; }
`;
    return cached;
}

const footerReserve = 44; // Steam's button-hint bar overlays the bottom of the page.
const ad = DFL.appDetailsClasses;
function formatSize(bytes) {
    if (!bytes)
        return null;
    const gb = bytes / 1024 ** 3;
    if (gb >= 1)
        return `${num(gb, 1)} GB`;
    return `${num(Math.round(bytes / 1024 ** 2))} MB`;
}
function pct(n) {
    const v = num(n, n > 0 && n < 10 ? 1 : 0);
    return lang === "es" ? `${v}\u00a0%` : `${v}%`; // Spanish spaces the sign, never splitting the line
}
// Progress ring: 54px, 5px stroke. The share sits in the middle; the count goes beside it.
// All achievements: the ring closes in platinum around a cut gem, the one thing on the page that
// only a finished game gets.
function Ring({ share }) {
    const r = 24;
    const c = 2 * Math.PI * r;
    const done = share >= 100;
    return (SP_JSX.jsxs("svg", { className: "vz-ring", viewBox: "0 0 54 54", "aria-hidden": "true", children: [SP_JSX.jsx("circle", { cx: "27", cy: "27", r: r, className: "vz-ring-track" }), share > 0 && (SP_JSX.jsx("circle", { cx: "27", cy: "27", r: r, className: "vz-ring-fill", strokeDasharray: `${(c * Math.min(100, share)) / 100} ${c}`, transform: "rotate(-90 27 27)" })), done ? (SP_JSX.jsx("g", { className: "vz-ring-gem", transform: "translate(10.2 10.2) scale(1.4)", children: SP_JSX.jsx(GemShape, {}) })) : (SP_JSX.jsx("text", { x: "27", y: "27", className: "vz-ring-text", dominantBaseline: "central", textAnchor: "middle", children: pct(Math.floor(share)) }))] }));
}
const pageOf = (el) => el.closest(`.${ad.ScrollContainer}`);
// The panel fills the first screen exactly, whatever rows Steam adds above (family library, cloud…):
// the page is that one screen, with nothing below it to scroll to.
// Returns whether the description doesn't fit (so it can be opened to read it whole).
// `reserve`: room kept at the bottom of the screen for something under the columns.
function fitPanel(el, open, reserve = 0) {
    const page = pageOf(el);
    if (!page)
        return open;
    const top = el.getBoundingClientRect().top -
        page.getBoundingClientRect().top +
        page.scrollTop;
    // The page can be a little taller than the window (it was 10 px with the family library notice):
    // what counts is the part of the window above Steam's button hints.
    const view = el.ownerDocument.defaultView?.innerHeight ?? page.clientHeight;
    const height = Math.max(0, Math.min(page.clientHeight - top, view - el.getBoundingClientRect().top) - footerReserve);
    el.style.minHeight = `${height}px`;
    // The "up next" achievements that would run past the screen step aside (a row Steam adds above,
    // such as the family library notice, takes the room of one); the list goes when none fits.
    const list = el.querySelector(".vz-next");
    if (list) {
        list.style.removeProperty("display");
        const items = Array.from(list.querySelectorAll(".vz-next-item"));
        for (const item of items)
            item.style.removeProperty("display");
        const limit = el.getBoundingClientRect().top + height - reserve;
        let shown = items.length;
        for (const item of items) {
            if (item.getBoundingClientRect().bottom > limit) {
                item.style.display = "none";
                shown--;
            }
        }
        if (items.length && !shown)
            list.style.display = "none";
    }
    // As many description lines as the screen has room for (1 to 6), never a half-cut line.
    const desc = el.querySelector(".vz-desc");
    if (!desc)
        return false;
    // Opened to be read whole: no limit, and it stays openable so it can be folded again.
    if (open) {
        desc.style.removeProperty("-webkit-line-clamp");
        return true;
    }
    {
        const line = parseFloat(getComputedStyle(desc).lineHeight) || 20;
        const lines = Math.min(6, Math.max(1, Math.floor((height - reserve - desc.offsetTop - 12) / line)));
        desc.style.setProperty("-webkit-line-clamp", String(lines));
    }
    return desc.scrollHeight - desc.clientHeight > 2;
}
// The page and the panel's parent get marker attributes, so the page CSS needs no :has() lookups.
// Attributes, not classes: Steam rewrites those elements' class lists as focus moves.
function markPage(el, on) {
    const page = pageOf(el);
    page?.toggleAttribute("data-vz-page", on);
    el.parentElement?.toggleAttribute("data-vz-host", on);
}
// What add-ons offer to do with this game ("play on …"): quiet buttons beside Steam's play button.
function useActions(appid, also = "") {
    const [actions, setActions] = SP_REACT.useState([]);
    const round = useAddons();
    SP_REACT.useEffect(() => {
        let alive = true;
        Promise.all(allAddons().map((a) => Promise.resolve()
            .then(() => a.actions?.(appid) ?? [])
            .catch(() => []))).then((lists) => {
            const all = lists.flat().filter((x) => x && typeof x.label === "string" && typeof x.run === "function");
            if (alive)
                setActions(all.slice(0, 3));
        });
        return () => {
            alive = false;
        };
    }, [appid, round, also]);
    return actions;
}
const ACTIONS_CSS = `
.vz-acts { display: flex; gap: 12px; margin: 0 0 16px; }
/* In Steam's play row, right after the play button: as tall as it, and as quiet as the row's own
   small buttons. The row's play times give way when there is more than one. */
.vz-acts.vz-acts-row { flex: none; gap: 8px; margin: 0; }
.vz-acts-row .vz-act {
  box-sizing: border-box; height: 48px; padding: 0 16px; line-height: 48px; max-width: 220px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
/* One that brings its own mark is a square, like the row's controller and settings buttons. */
.vz-acts-row .vz-act.vz-act-icon { width: 48px; padding: 0; display: flex; align-items: center; justify-content: center; }
.vz-act-icon svg { width: 26px; height: 26px; display: block; }
.vz-acts-row.vz-acts-2 .vz-act { max-width: 150px; padding: 0 14px; }
.vz-acts-row.vz-acts-3 .vz-act { max-width: 136px; padding: 0 12px; font-size: 14px; }
.vz-acts-row.vz-acts-2.vz-acts-wide + div .tool-tip-source { display: none; }
.vz-acts-row.vz-acts-3.vz-acts-wide + div { visibility: hidden; }
/* At the foot of the first screen, for what is seldom done (uninstalling). */
.vz-acts.vz-acts-end { margin: auto 0 0; padding-top: 12px; justify-content: flex-end; }
.vz-acts-end .vz-act { padding: 7px 14px; font-size: 14px; font-weight: 500; background: transparent; color: rgba(255, 255, 255, 0.6); }
.vz-acts-end .vz-act.gpfocus { color: #f4f4f4; }
.vz-act {
  padding: 10px 18px; border-radius: 12px; background: rgba(255, 255, 255, 0.08); color: #f4f4f4;
  font-size: 15px; font-weight: 600; outline: 1.5px solid transparent; outline-offset: 2px;
}
.vz-act.gpfocus { outline: 1.5px solid var(--obs-ring, var(--vz-accent, var(--obs-accent, #B8F35A))); outline-offset: 2px; }
`;
// The mark an action brings, when it is one plain path and a plain colour; else none.
function markOf(a) {
    const path = a.icon?.path;
    if (typeof path !== "string" || !/^[MmLlHhVvCcSsQqTtAaZz0-9\s.,eE+-]{1,4000}$/.test(path))
        return null;
    const tone = a.icon?.tone;
    return { path, tone: typeof tone === "string" && /^#[0-9a-fA-F]{6}$/.test(tone) ? tone : "currentColor" };
}
function Actions({ actions, end, row }) {
    if (!actions.length)
        return null;
    // In the play row a mark stands for the words; anywhere else there is room for them.
    const marks = actions.map((a) => (row ? markOf(a) : null));
    const wide = marks.filter((m) => !m).length > 1 || (marks.some((m) => !m) && actions.length > 2);
    const place = end ? " vz-acts-end" : row ? ` vz-acts-row vz-acts-${Math.min(3, actions.length)}${wide ? " vz-acts-wide" : ""}` : "";
    return (SP_JSX.jsx(DFL.Focusable, { className: `vz-acts${place}`, "flow-children": "row", children: actions.map((a, i) => (SP_JSX.jsx(DFL.Focusable, { className: `vz-act${marks[i] ? " vz-act-icon" : ""}`, noFocusRing: true, onActivate: () => Promise.resolve().then(() => a.run()).catch((e) => console.warn("[Vistazo] action", e)), onOKActionDescription: a.label, children: marks[i] ? (SP_JSX.jsx("svg", { viewBox: "0 0 24 24", role: "img", "aria-label": a.label, children: SP_JSX.jsx("path", { d: marks[i].path, fill: marks[i].tone }) })) : (a.label) }, a.id))) }));
}
// The play rows that carry the actions of their game. Should Steam's page change shape and the
// row not be found, the panel shows them above itself, as it used to.
const rows = new Map();
const rowWatchers = new Set();
function useRowTaken(appid) {
    const [, turn] = SP_REACT.useState(0);
    SP_REACT.useEffect(() => {
        const fn = () => turn((n) => n + 1);
        rowWatchers.add(fn);
        return () => {
            rowWatchers.delete(fn);
        };
    }, []);
    return (rows.get(appid) ?? 0) > 0;
}
// The actions inside Steam's play row, between the play button and the play times: reached with
// left and right like the rest of the row.
function RowActions({ appid }) {
    const actions = useActions(appid);
    SP_REACT.useLayoutEffect(() => {
        rows.set(appid, (rows.get(appid) ?? 0) + 1);
        rowWatchers.forEach((fn) => fn());
        return () => {
            rows.set(appid, (rows.get(appid) ?? 1) - 1);
            rowWatchers.forEach((fn) => fn());
        };
    }, [appid]);
    if (!actions.length)
        return null;
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx("style", { children: ACTIONS_CSS }), SP_JSX.jsx(Actions, { actions: actions, row: true })] }));
}
const Panel = SP_REACT.memo(function Panel({ appid }) {
    const inRow = useRowTaken(appid);
    const loose = useActions(appid);
    const actions = inRow ? [] : loose;
    const [ach, setAch] = SP_REACT.useState(cachedAchievements(appid));
    const [achFailed, setAchFailed] = SP_REACT.useState(false);
    const facts = getFacts(appid);
    const root = SP_REACT.useRef(null);
    // The description shows as many lines as fit. When some are left out it can be opened in place
    // to read it whole, and folded again.
    const [, setClipped] = SP_REACT.useState(false);
    const [open] = SP_REACT.useState(false);
    const openRef = SP_REACT.useRef(open);
    openRef.current = open;
    const fit = (el) => setClipped(fitPanel(el, openRef.current));
    // Re-fit when what we show changes (achievements and ProtonDB arrive later) and when the page resizes.
    SP_REACT.useLayoutEffect(() => {
        if (!root.current)
            return;
        markPage(root.current, true);
        fit(root.current);
    }, [ach, achFailed, open, actions.length]);
    // The mouse on a desktop: hovering the play bar or the panel selects what is under the pointer.
    SP_REACT.useEffect(() => {
        const host = root.current?.closest("[data-vz-host]");
        return host ? followMouse(host) : undefined;
    }, []);
    // Opened, the panel grows past the first screen: scroll just enough to show all of it above
    // Steam's button hints, and go back to where the page was when it is folded again.
    const scrolledFrom = SP_REACT.useRef(null);
    SP_REACT.useEffect(() => {
        const el = root.current;
        const page = el && pageOf(el);
        if (!el || !page)
            return;
        if (open) {
            const over = el.getBoundingClientRect().bottom - (page.getBoundingClientRect().bottom - footerReserve);
            if (over > 0) {
                scrolledFrom.current = page.scrollTop;
                page.scrollBy({ top: over, behavior: "smooth" });
            }
        }
        else if (scrolledFrom.current !== null) {
            page.scrollTo({ top: scrolledFrom.current, behavior: "smooth" });
            scrolledFrom.current = null;
        }
    }, [open]);
    SP_REACT.useLayoutEffect(() => {
        const el = root.current;
        const page = el && pageOf(el);
        if (!el || !page)
            return; // the effect above has already marked the page
        const ro = new ResizeObserver(() => fit(el));
        ro.observe(page);
        const box = el.querySelector(".vz-box");
        if (box)
            ro.observe(box);
        if (el.parentElement?.firstElementChild)
            ro.observe(el.parentElement.firstElementChild);
        return () => {
            ro.disconnect();
            markPage(el, false);
        };
    }, []);
    // A failed refresh keeps what is already on screen.
    SP_REACT.useEffect(() => {
        let alive = true;
        loadAchievements(appid).then((a) => {
            if (!alive)
                return;
            if (a !== undefined)
                setAch(a);
            setAchFailed(a === undefined && cachedAchievements(appid) === undefined);
        });
        return () => {
            alive = false;
        };
    }, [appid]);
    if (!facts)
        return null;
    const share = ach && ach.total ? (ach.achieved / ach.total) * 100 : 0;
    // What to go for next: the ones that say what to do. Hidden ones tell the player nothing, so
    // when they are all that is left a line says so instead of a row of blank tiles.
    const next = ach ? ach.next.filter((a) => !a.hidden) : [];
    const left = ach ? ach.total - ach.achieved : 0;
    // Two columns: the player's achievements on the left, the game on the right. A game without
    // achievements gives the whole width to the game.
    return (SP_JSX.jsxs("div", { className: `vz-root${open ? " vz-reading" : ""}`, ref: root, children: [SP_JSX.jsx("style", { children: pageCss() + ACTIONS_CSS }), SP_JSX.jsx(Actions, { actions: actions }), SP_JSX.jsxs(DFL.Focusable, { className: `vz-cols${ach === null ? " vz-solo" : ""}`, "flow-children": "row", children: [ach ? (SP_JSX.jsxs(DFL.Focusable, { className: `vz-ach vz-${medal(ach.achieved, ach.total) ?? "none"}`, noFocusRing: true, onActivate: () => DFL.Navigation.Navigate(`/library/app/${appid}/achievements/my/individual`), onOKActionDescription: t.seeAllAchievements, children: [SP_JSX.jsxs("div", { className: "vz-ach-head", children: [SP_JSX.jsx(Ring, { share: share }), SP_JSX.jsxs("div", { className: "vz-ach-sum", children: [SP_JSX.jsxs("div", { className: "vz-ach-count", children: [SP_JSX.jsx("span", { className: "vz-ach-n", children: ach.achieved }), SP_JSX.jsxs("span", { className: "vz-ach-of", children: ["/", ach.total] })] }), SP_JSX.jsx("div", { className: "vz-ach-label", children: ach.achieved === ach.total ? t.platinum : t.achievements })] })] }), next.length === 0 && (SP_JSX.jsx("div", { className: "vz-ach-note", children: left > 0 ? t.hiddenLeft(left) : t.allEarned })), (next.length > 0 || ach.rarest) && (SP_JSX.jsxs("ul", { className: "vz-next", children: [SP_JSX.jsxs("li", { className: "vz-next-cap", children: [SP_JSX.jsx("span", { children: next.length > 0 ? t.upNext : t.rarest }), SP_JSX.jsx("span", { children: t.players })] }), (next.length > 0 ? next : [ach.rarest]).map((a) => (SP_JSX.jsxs("li", { className: "vz-next-item", children: [a.image ? (SP_JSX.jsx("img", { className: `vz-icon${a.achieved ? " vz-earned" : ""}`, src: a.image, alt: "" })) : (SP_JSX.jsx("span", { className: "vz-icon" })), SP_JSX.jsx("span", { className: "vz-next-name", children: a.name }), SP_JSX.jsx("span", { className: "vz-next-sub", children: !a.achieved && a.progress !== null && a.progress > 0
                                                    ? t.progressSoFar(pct(a.progress * 100))
                                                    : a.globalPercent > 0
                                                        ? pct(a.globalPercent)
                                                        : "" })] }, a.id)))] }))] })) : ach === null ? null : (SP_JSX.jsx("div", { className: "vz-ach vz-ach-quiet", children: achFailed ? t.achievementsUnavailable : t.loadingAchievements })), SP_JSX.jsxs("div", { className: "vz-about", children: [SP_JSX.jsx(GameBox, { appid: appid, name: facts.name }), ach === null && SP_JSX.jsx("div", { className: "vz-ach-quiet", children: t.noAchievements })] })] })] }));
});

// Recent clients inline the header classes instead of exporting a CSS module.
// The search container and avatar markup still identify the bar in that case.
const styles = safe(() => DFL.findClassModule((m) => m.Header && m.CurrentUserAvatar), undefined);
const selector = (key, fallback) => {
    const name = styles && styles[key];
    return name ? "." + CSS.escape(name) : fallback;
};
const topBar = selector("Header", ".FlexGrowUniversalSearch");
const topAvatar = selector("CurrentUserAvatar", topBar);
const topButton = selector("HeaderItem", topBar + " > .Focusable:not(:has(input))");
const topSearch = topBar + ' input[type="search"]';

const STYLE$1 = "vistazo-header";
function css$1(shape) {
    if (shape === "steam")
        return "";
    const me = topAvatar;
    // The square frame some profiles wear covers the corners, so it steps aside in both shapes.
    // Steam shows that edge with a rule of its own that outweighs a plain one.
    const status = `${me} .avatarHolder .avatarStatus.avatarStatus`;
    const noFrame = `${me} .avatarFrame { display: none !important; }`;
    if (shape === "rounded")
        return `${me} .avatar { border-radius: 10px !important; } ${noFrame} ${status} { border-radius: 2px !important; }`;
    // Round: the straight edge that says whether the player is online becomes a dot on the
    // picture's rim, in the colours Vistazo's own status menu uses (green: online; mint: playing;
    // amber: away; grey: offline), not Steam's blue.
    return `
${me} .avatar { border-radius: 50% !important; }
${noFrame}
${status} {
  left: auto !important; top: auto !important; right: -2px !important; bottom: -2px !important;
  width: 9px !important; height: 9px !important; border-radius: 50% !important; box-shadow: 0 0 0 2px #000;
  background-color: #5fc97e !important;
}
${me} .avatarHolder.ingame .avatarStatus.avatarStatus { background-color: var(--obs-ingame, #5fd8a0) !important; }
${me} .avatarHolder:is(.away, .awayOrSnooze, .snooze) .avatarStatus.avatarStatus { background-color: #f2c94c !important; }
${me} .avatarHolder.offline .avatarStatus.avatarStatus { background-color: #8a8a8a !important; }`;
}
// In game, Steam draws its own copy of the header in the quick access window.
// Reuse the navigation tree instead of observing mutations in every window.
function documents() {
    const docs = new Set();
    const main = safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow?.document, undefined);
    if (main?.head)
        docs.add(main);
    const trees = safe(() => FocusNavController.m_ActiveContext?.m_rgGamepadNavigationTrees, []);
    for (const tree of trees ?? []) {
        const doc = tree.m_Root?.m_element?.ownerDocument;
        if (doc?.head && doc.title.startsWith("QuickAccess"))
            docs.add(doc);
    }
    return docs;
}
function applyTo(doc, wanted) {
    let style = doc.getElementById(STYLE$1);
    if (!wanted) {
        style?.remove();
        return;
    }
    if (!style) {
        style = doc.createElement("style");
        style.id = STYLE$1;
        doc.head.appendChild(style);
    }
    if (style.textContent !== wanted)
        style.textContent = wanted;
}
// Keeps the rules in Steam's window (it may not be there yet at start, and is made again after
// leaving desktop mode); returns what takes them away when Vistazo unloads.
function watchHeader() {
    const installed = new Set();
    const apply = () => {
        const wanted = css$1(settings().avatar);
        for (const doc of installed) {
            if (!doc.defaultView || doc.defaultView.closed)
                installed.delete(doc);
        }
        for (const doc of documents())
            installed.add(doc);
        for (const doc of installed)
            applyTo(doc, wanted);
    };
    apply();
    const stop = onSettings(apply);
    const again = window.setInterval(apply, 4000);
    return () => {
        stop();
        window.clearInterval(again);
        for (const doc of installed)
            applyTo(doc, "");
        installed.clear();
    };
}

// Tender's interface is English only. On a Spanish Deck its texts on the retro game page are put
// into Spanish as they are drawn: a list of the phrases Tender uses there, matched whole, so
// anything not on the list (and the game's own texts, such as achievement names) stays as it is.
// The original is kept and put back when the retro page is turned off.
const EXACT = {
    // Play row
    Play: "Jugar",
    Download: "Descargar",
    "Use Existing Files": "Usar archivos existentes",
    "Starting...": "Iniciando…",
    Paused: "En pausa",
    // Game info
    Region: "Región",
    Languages: "Idiomas",
    Platform: "Plataforma",
    "Developer / Publisher": "Desarrollador y editor",
    Genres: "Géneros",
    "Release Date": "Lanzamiento",
    "Game Modes": "Modos de juego",
    Players: "Jugadores",
    Rating: "Nota",
    "ROM File": "Archivo del juego",
    Filename: "Nombre",
    Revision: "Revisión",
    Tags: "Etiquetas",
    Spain: "España",
    Europe: "Europa",
    USA: "EE. UU.",
    Japan: "Japón",
    World: "Mundo",
    Spanish: "Español",
    English: "Inglés",
    French: "Francés",
    German: "Alemán",
    Italian: "Italiano",
    Japanese: "Japonés",
    // Saves
    active: "activo",
    server: "servidor",
    Synced: "Sincronizado",
    "Last synced:": "Sincronizado:",
    "Last updated:": "Modificado:",
    "Server save:": "En el servidor:",
    "Local path:": "En la consola:",
    "Copy to slot…": "Copiar a otra ranura…",
    "Previous Versions": "Versiones anteriores",
    "+ New Slot": "+ Ranura nueva",
    Never: "Nunca",
    "Never · (not this device) ✓": "Nunca · (no desde esta consola) ✓",
    // BIOS
    Emulator: "Emulador",
    "Active Core": "Núcleo activo",
};
// Genres and game modes come in lists ("Multiplayer, Single player"): word by word.
const WORDS = {
    "Role-playing (RPG)": "Rol",
    Sport: "Deporte",
    Adventure: "Aventura",
    Platform: "Plataformas",
    Puzzle: "Puzles",
    Shooter: "Disparos",
    Fighting: "Lucha",
    Racing: "Carreras",
    Simulator: "Simulación",
    Strategy: "Estrategia",
    "Turn-based strategy (TBS)": "Estrategia por turnos",
    "Real Time Strategy (RTS)": "Estrategia en tiempo real",
    Tactical: "Táctica",
    "Hack and slash/Beat 'em up": "Acción",
    Arcade: "Arcade",
    Music: "Música",
    Indie: "Independiente",
    "Card & Board Game": "Cartas y tablero",
    "Point-and-click": "Aventura gráfica",
    "Visual Novel": "Novela visual",
    Pinball: "Pinball",
    "Quiz/Trivia": "Preguntas",
    MOBA: "MOBA",
    Multiplayer: "Multijugador",
    "Single player": "Un jugador",
    "Co-operative": "Cooperativo",
    "Split screen": "Pantalla dividida",
};
const PATTERNS = [
    [/^(\d+) \/ (\d+) Achievements$/, (m) => `${m[1]} de ${m[2]} logros`],
    [/^(\d+) hardcore$/, (m) => `${m[1]} en modo difícil`],
    [/^Earned \((\d+)\)$/i, (m) => `Conseguidos (${m[1]})`],
    [/^Locked \((\d+)\)$/i, (m) => `Pendientes (${m[1]})`],
    [/^(\d+) players? earned this$/, (m) => (m[1] === "1" ? "Lo tiene 1 jugador" : `Lo tienen ${m[1]} jugadores`)],
    [/^(\d+) saves?$/, (m) => (m[1] === "1" ? "1 guardado" : `${m[1]} guardados`)],
    [
        /^(\d{4})-(\d{2})-(\d{2}) \d{2}:\d{2}$/,
        (m) => new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }),
    ],
    [/^Synced (.+)$/, (m) => `Sincronizado el ${m[1]}`],
    [/^Extracting… (\d+)%$/, (m) => `Extrayendo… ${m[1]} %`],
    [/^(.*) \(optional\)$/, (m) => `${m[1]} (opcional)`],
    [/^(.*) \(required\)$/, (m) => `${m[1]} (necesario)`],
    [
        /^(.+) marks none of its BIOS files as required \((\d+)\/(\d+) files held\)$/,
        (m) => `${m[1]} no necesita ninguno de sus archivos de BIOS (${m[2]} de ${m[3]} presentes)`,
    ],
    [
        /^(\d+) more files? an installed emulator asks for — none required for this launch, none to download; the Library page's Platforms tab lists them$/,
        (m) => `Otros emuladores instalados piden ${m[1]} ${m[1] === "1" ? "archivo" : "archivos"} más: ninguno hace falta para este juego ni hay nada que descargar. Están en la pestaña Plataformas de la biblioteca.`,
    ],
];
// One phrase, or the same text when it is not one of Tender's.
function inSpanish(text) {
    if (lang !== "es")
        return text;
    const key = text.trim();
    if (!key)
        return text;
    let out = EXACT[key] ?? EXACT[key[0] + key.slice(1).toLowerCase()];
    if (out === undefined) {
        for (const [re, fn] of PATTERNS) {
            const m = re.exec(key);
            if (m) {
                out = fn(m);
                break;
            }
        }
    }
    if (out === undefined && WORDS[key])
        out = WORDS[key];
    if (out === undefined && key.includes(", ")) {
        const parts = key.split(", ");
        if (parts.every((p) => WORDS[p]))
            out = parts.map((p) => WORDS[p]).join(", ");
    }
    return out === undefined ? text : text.replace(key, out);
}
// A genre or mode on its own (for Vistazo's own panel).
const wordInSpanish = (w) => (lang === "es" ? (WORDS[w] ?? w) : w);
const originals = new WeakMap();
const ours$1 = new WeakMap();
const touched = new Set();
function translateNode(node) {
    const value = node.nodeValue ?? "";
    if (ours$1.get(node) === value)
        return; // already ours
    const out = inSpanish(value);
    if (out === value)
        return;
    if (!originals.has(node)) {
        // Nodes Tender has thrown away are let go of now and then.
        if (touched.size > 1500)
            for (const t of touched)
                if (!t.isConnected)
                    touched.delete(t);
        touched.add(node);
    }
    originals.set(node, value);
    ours$1.set(node, out);
    node.nodeValue = out;
}
function translateIn(root) {
    if (lang !== "es" || !root)
        return;
    if (root.nodeType === 3)
        return translateNode(root);
    const walker = root.ownerDocument.createTreeWalker(root, 4 /* text nodes */);
    let n;
    while ((n = walker.nextNode())) {
        // Vistazo's own panel is already in the interface language.
        if (n.parentElement?.closest?.(".vz-retro, .vz-retro-stats"))
            continue;
        translateNode(n);
    }
}
// Keeps a part of Tender's page in Spanish as Tender redraws it.
const watchers = new WeakMap();
function keepTranslated(root) {
    if (lang !== "es" || !root || watchers.has(root))
        return;
    translateIn(root);
    const view = root.ownerDocument.defaultView;
    if (!view)
        return;
    const mo = new view.MutationObserver((records) => {
        for (const r of records) {
            if (r.type === "characterData")
                translateIn(r.target);
            else
                r.addedNodes.forEach((n) => translateIn(n));
        }
    });
    mo.observe(root, { subtree: true, childList: true, characterData: true });
    watchers.set(root, mo);
    roots.add(root);
}
const roots = new Set();
// Puts Tender's own words back (the retro page was turned off, or the plugin is unloading).
function restoreText() {
    for (const root of roots) {
        watchers.get(root)?.disconnect();
        watchers.delete(root);
    }
    roots.clear();
    for (const node of touched) {
        const original = originals.get(node);
        if (original !== undefined && node.nodeValue === ours$1.get(node))
            node.nodeValue = original;
        originals.delete(node);
        ours$1.delete(node);
    }
    touched.clear();
}

// What each add-on said of each game, kept while Steam runs: the page shows it at once and asks
// again.
const seen = new Map();
// Games closed since their page last asked: the add-on is asked to read them afresh.
const played = new Set();
function watchAddonGames(owned) {
    const reg = safe(() => SteamClient.GameSessions.RegisterForAppLifetimeNotifications((u) => {
        const appid = Number(u?.unAppID);
        if (u && u.bRunning === false && owned(appid))
            played.add(appid);
    }), null);
    return () => safe(() => reg?.unregister(), undefined);
}
const badge = (u) => (/^https:\/\/media\.retroachievements\.org\/[\w/.-]+$/.test(u) ? u : "");
function useGame(addon, appid) {
    // undefined: asking; null: the add-on has nothing (its source did not answer).
    const [data, setData] = SP_REACT.useState(seen.get(appid));
    const round = useAddons();
    SP_REACT.useEffect(() => {
        let alive = true;
        const read = async (refresh) => {
            const game = await Promise.resolve(addon.game?.(appid, refresh)).catch(() => null);
            if (!alive || isUnloaded())
                return;
            if (!game) {
                if (!seen.has(appid))
                    setData(null);
                return;
            }
            seen.set(appid, game);
            setData(game);
            if (game.achievements)
                noteCount(appid, game.achievements.earned, game.achievements.total);
        };
        // What there is first; then, after a game, afresh (that may take a while).
        read(false).then(() => {
            if (alive && played.delete(appid))
                read(true);
        });
        return () => {
            alive = false;
        };
    }, [addon, appid, round]);
    return data;
}
// Whether the game's file is here and how a download goes, asked again while one is under way.
function useFile(addon, appid) {
    const [state, setState] = SP_REACT.useState(null);
    const [tick, setTick] = SP_REACT.useState(0);
    const downloading = !!state?.downloading;
    SP_REACT.useEffect(() => {
        if (!addon.file)
            return;
        let alive = true;
        const read = () => Promise.resolve(addon.file(appid))
            .then((s) => alive && setState(s))
            .catch(() => undefined);
        read();
        // Often while a download runs; now and then otherwise (one may be started elsewhere).
        const timer = setInterval(read, downloading ? 700 : 3000);
        return () => {
            alive = false;
            clearInterval(timer);
        };
    }, [addon, appid, tick, downloading]);
    return [state, () => setTick((n) => n + 1)];
}
const AddonPage = SP_REACT.memo(function AddonPage({ appid, addon }) {
    const game = useGame(addon, appid);
    const [file, again] = useFile(addon, appid);
    // What add-ons offer to do with this game (uninstall it, say), as on a Steam game's page.
    const actions = useActions(appid, `${file?.here}`);
    const root = SP_REACT.useRef(null);
    const [clipped, setClipped] = SP_REACT.useState(false);
    const [open, setOpen] = SP_REACT.useState(false);
    const openRef = SP_REACT.useRef(open);
    openRef.current = open;
    // Without its file the game cannot start: Steam's play button steps aside and the button that
    // brings the file takes its place, and the selection.
    const bar = SP_REACT.useRef(null);
    const missing = !!file && !file.here;
    SP_REACT.useLayoutEffect(() => {
        const el = bar.current;
        const play = (root.current ? pageOf(root.current) : null)?.querySelector(`.${playClass}`);
        if (!missing || !el || !play)
            return;
        play.style.visibility = "hidden";
        el.style.marginTop = "0px";
        el.style.marginTop = `${play.getBoundingClientRect().top - el.getBoundingClientRect().top}px`;
        el.style.height = `${play.offsetHeight}px`;
        el.style.setProperty("--vz-play-width", `${play.offsetWidth}px`);
        el.querySelector(".vz-own-get")?.focus();
        return () => {
            play.style.removeProperty("visibility");
            // The file is here now: the selection goes to the play button that came back.
            setTimeout(() => {
                if (play.isConnected)
                    (play.querySelector(".Focusable") ?? play).focus();
            }, 0);
        };
    }, [missing]);
    // The row at the foot of the screen takes its room from the columns above it.
    const reserve = () => (root.current?.querySelector(".vz-acts-end")?.offsetHeight ?? 0);
    SP_REACT.useLayoutEffect(() => {
        const el = root.current;
        if (!el)
            return;
        markPage(el, true);
        setClipped(fitPanel(el, openRef.current, reserve()));
    }, [game, file?.here, file?.downloading, file?.problem, open, actions.length]);
    SP_REACT.useLayoutEffect(() => {
        const el = root.current;
        if (!el)
            return;
        const page = el.closest("[data-vz-page]");
        const ro = new ResizeObserver(() => setClipped(fitPanel(el, openRef.current, reserve())));
        if (page)
            ro.observe(page);
        return () => {
            ro.disconnect();
            markPage(el, false);
        };
    }, []);
    const name = String(safe(() => appStore.GetAppOverviewByAppID(appid)?.display_name, "") ?? "");
    const ach = game?.achievements;
    const list = ach?.list ?? [];
    const got = new Set(ach?.got ?? []);
    const total = ach?.total || list.length;
    const earned = ach?.earned ?? 0;
    const hardcore = ach?.hardcore ?? 0;
    // The ones most players have come first: they are the nearest.
    const next = list
        .filter((a) => !got.has(a.id))
        .sort((a, b) => b.players - a.players)
        .slice(0, 3);
    const cells = [];
    if (game?.platform)
        cells.push([t.retroPlatform, game.platform]);
    if (game?.year)
        cells.push([t.year, String(game.year)]);
    if (game?.genres?.length)
        cells.push([t.genre, game.genres.slice(0, 2).map(wordInSpanish).join(", ")]);
    const size = formatSize(game?.size ?? 0);
    if (size)
        cells.push([missing ? t.ownSize : t.onDisk, size]);
    if (game?.save)
        cells.push([
            t.retroSave,
            SP_JSX.jsx("span", { className: game.save === "synced" ? "vz-own-ok" : "vz-own-warn", children: game.save === "synced" ? t.retroSaveSynced : game.save === "conflict" ? t.retroSaveConflict : t.ownSavePending }),
        ]);
    if (game?.bios)
        cells.push([
            t.retroBios,
            SP_JSX.jsx("span", { className: game.bios === "ok" ? "vz-own-ok" : "vz-own-warn", children: game.bios === "ok" ? t.retroBiosOk : t.retroBiosMissing }),
        ]);
    if (game?.rating && game.rating > 0)
        cells.push([t.retroRating, `${num(Math.round(game.rating))} %`]);
    const downloading = !!file?.downloading;
    const failed = !!file?.problem;
    const share = file?.share ?? 0;
    return (SP_JSX.jsxs("div", { className: `vz-root${open ? " vz-reading" : ""}`, ref: root, style: { display: "flex", flexDirection: "column" }, children: [SP_JSX.jsx("style", { children: pageCss() + OWN_CSS + ACTIONS_CSS }), missing && (SP_JSX.jsxs(DFL.Focusable, { className: "vz-own-bar", "flow-children": "row", ref: bar, children: [SP_JSX.jsx(DFL.Focusable, { className: `vz-own-get${downloading ? " vz-own-stop" : ""}`, noFocusRing: true, onActivate: () => Promise.resolve(downloading ? addon.cancelFile?.(appid) : addon.fetchFile?.(appid))
                            .catch(() => undefined)
                            .then(again), children: downloading ? t.ownCancel : t.ownGet }), SP_JSX.jsx("span", { className: `vz-own-note${failed ? " vz-own-bad" : ""}`, children: downloading ? t.ownDownloading(share) : failed ? file?.problem : t.ownNotHere })] })), SP_JSX.jsxs(DFL.Focusable, { className: `vz-cols${total > 0 ? "" : " vz-solo"}`, "flow-children": "row", children: [total > 0 && game && (SP_JSX.jsxs(DFL.Focusable, { className: `vz-ach vz-${medal(earned, total) ?? "none"}`, noFocusRing: true, onActivate: () => DFL.showModal(SP_JSX.jsx(Achievements, { name: name, list: list, got: got })), onOKActionDescription: t.seeAllAchievements, children: [SP_JSX.jsxs("div", { className: "vz-ach-head", children: [SP_JSX.jsx(Ring, { share: (earned / total) * 100 }), SP_JSX.jsxs("div", { className: "vz-ach-sum", children: [SP_JSX.jsxs("div", { className: "vz-ach-count", children: [SP_JSX.jsx("span", { className: "vz-ach-n", children: earned }), SP_JSX.jsxs("span", { className: "vz-ach-of", children: ["/", total] })] }), SP_JSX.jsxs("div", { className: "vz-ach-label", children: [earned >= total ? t.platinum : t.achievements, hardcore > 0 ? ` · ${t.retroHardcore(hardcore)}` : ""] })] })] }), next.length > 0 && (SP_JSX.jsxs("ul", { className: "vz-next", children: [SP_JSX.jsxs("li", { className: "vz-next-cap", children: [SP_JSX.jsx("span", { children: t.upNext }), SP_JSX.jsx("span", { children: t.retroHave })] }), next.map((a) => (SP_JSX.jsxs("li", { className: "vz-next-item", children: [badge(a.badgeLocked || a.badge) ? (SP_JSX.jsx("img", { className: "vz-icon", src: badge(a.badgeLocked || a.badge), alt: "" })) : (SP_JSX.jsx("span", { className: "vz-icon" })), SP_JSX.jsx("span", { className: "vz-next-name", children: a.title }), SP_JSX.jsx("span", { className: "vz-next-sub", children: a.players > 0 ? t.retroPlayers(num(a.players)) : "" })] }, a.id)))] }))] })), SP_JSX.jsxs("div", { className: "vz-about", children: [game === undefined && SP_JSX.jsx("div", { className: "vz-ach-quiet", children: t.ownAsking }), game === null && SP_JSX.jsx("div", { className: "vz-ach-quiet", children: t.ownNoAnswer(addon.name) }), game?.stale && SP_JSX.jsx("div", { className: "vz-own-kept", children: t.ownKept(addon.name) }), SP_JSX.jsx("div", { className: "vz-facts", children: cells.map(([label, value]) => (SP_JSX.jsxs("div", { className: "vz-fact", children: [SP_JSX.jsx("span", { className: "vz-fact-label", children: label }), SP_JSX.jsx("span", { className: "vz-fact-value", children: value })] }, label))) }), game?.summary &&
                                (clipped || open ? (SP_JSX.jsx(DFL.Focusable, { className: "vz-desc-box", noFocusRing: true, onActivate: () => setOpen((o) => !o), onOKActionDescription: open ? t.readLess : t.readAll, children: SP_JSX.jsx("p", { className: `vz-desc${open ? " vz-open" : ""}`, children: game.summary }) })) : (SP_JSX.jsx("p", { className: "vz-desc", children: game.summary })))] })] }), SP_JSX.jsx(Actions, { actions: actions, end: true })] }));
});
// Every achievement of the game: the earned ones first, in the game's order, then the rest from
// the one most players have (the nearest).
function Achievements({ name, list, got, closeModal, }) {
    const rows = [...list].sort((a, b) => {
        const [mine, theirs] = [got.has(a.id), got.has(b.id)];
        if (mine !== theirs)
            return mine ? -1 : 1;
        return mine ? a.order - b.order : b.players - a.players;
    });
    return (SP_JSX.jsxs(DFL.ModalRoot, { closeModal: closeModal, bAllowFullSize: true, children: [SP_JSX.jsx("style", { children: OWN_CSS }), SP_JSX.jsxs("div", { className: "vz-own-title", children: [name, SP_JSX.jsxs("span", { children: [num(got.size), " / ", num(list.length)] })] }), SP_JSX.jsx(DFL.Focusable, { className: "vz-own-list", children: rows.map((a, i) => {
                    const mine = got.has(a.id);
                    const img = badge(mine ? a.badge : a.badgeLocked || a.badge);
                    // Each of the two groups under its name.
                    const cap = i === 0 || mine !== got.has(rows[i - 1].id);
                    return [
                        cap && (SP_JSX.jsx("div", { className: "vz-own-cap", children: mine ? t.retroFilter.earned : t.retroFilter.locked }, mine ? "earned" : "locked")),
                        SP_JSX.jsxs(DFL.Focusable, { className: `vz-own-row${mine ? " vz-own-mine" : ""}`, noFocusRing: true, onActivate: () => undefined, onGamepadFocus: (e) => e?.currentTarget?.scrollIntoView?.({ block: "nearest" }), children: [img ? SP_JSX.jsx("img", { src: img, alt: "" }) : SP_JSX.jsx("span", { className: "vz-own-noimg" }), SP_JSX.jsxs("div", { children: [SP_JSX.jsx("b", { children: a.title }), SP_JSX.jsx("p", { children: a.description })] }), SP_JSX.jsx("i", { children: a.players > 0 ? t.retroPlayers(num(a.players)) : "" }), SP_JSX.jsx("em", { children: num(a.points) })] }, a.id),
                    ];
                }) })] }));
}
const playClass = DFL.appActionButtonClasses.PlayButtonContainer;
const OWN_CSS = `
.vz-own-bar { position: relative; z-index: 1; display: flex; align-items: center; gap: 18px; margin: 0 0 22px; }
.vz-own-get {
  display: flex; align-items: center; justify-content: center; box-sizing: border-box;
  width: var(--vz-play-width, 214px); height: 100%; min-height: 48px; flex: none; border-radius: 14px;
  background: var(--obs-accent, var(--vz-accent, #b8f35a)); color: var(--obs-on-accent, #0b0b0b);
  font-size: 16px; font-weight: 700; outline: 1.5px solid transparent; outline-offset: 3px;
}
.vz-own-get.vz-own-stop { background: rgba(255, 255, 255, 0.08); color: #f4f4f4; }
.vz-own-get.gpfocus { outline: 1.5px solid var(--obs-ring, var(--vz-accent, #b8f35a)); outline-offset: 3px; }
.vz-own-ok::before, .vz-own-warn::before {
  content: ""; display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  background: currentColor; margin-right: 7px; vertical-align: 1px;
}
.vz-own-ok { color: #7fe0a8; }
.vz-own-warn { color: var(--obs-warn, #ffb040); }
.vz-own-kept { margin: 0 0 12px; font-size: 13px; color: rgba(255, 255, 255, 0.5); }
.vz-own-note { font-size: 14px; color: rgba(255, 255, 255, 0.6); }
.vz-own-note.vz-own-bad { color: var(--obs-warn, #ffb040); }
.vz-own-title {
  display: flex; align-items: baseline; justify-content: space-between; gap: 16px;
  margin: 0 0 14px; font-size: 22px; font-weight: 700; color: #f4f4f4;
}
.vz-own-title span { font-size: 15px; font-weight: 600; color: rgba(255, 255, 255, 0.55); font-variant-numeric: tabular-nums; }
.vz-own-list { display: flex; flex-direction: column; gap: 6px; max-height: 63vh; overflow-y: auto; padding: 3px; }
.vz-own-list::-webkit-scrollbar { display: none; }
.vz-own-cap { margin: 10px 10px 2px; font-size: 14px; font-weight: 600; color: rgba(255, 255, 255, 0.55); }
.vz-own-cap:first-child { margin-top: 0; }
.vz-own-row {
  display: grid; grid-template-columns: 48px minmax(0, 1fr) auto 44px; align-items: center; gap: 14px;
  padding: 8px 10px; border-radius: 12px; outline: 1.5px solid transparent; outline-offset: -1.5px;
}
.vz-own-row.vz-own-row.gpfocus { outline: 1.5px solid var(--obs-ring, #b8f35a); outline-offset: -1.5px; }
.vz-own-row img, .vz-own-noimg { width: 48px; height: 48px; border-radius: 8px; display: block; }
.vz-own-row:not(.vz-own-mine) img { opacity: 0.55; }
.vz-own-row b { display: block; font-size: 15px; font-weight: 600; color: rgba(255, 255, 255, 0.7); }
.vz-own-row.vz-own-mine b { color: #f4f4f4; }
.vz-own-row p { margin: 2px 0 0; font-size: 13px; line-height: 18px; color: rgba(255, 255, 255, 0.55); }
.vz-own-row i { font-style: normal; font-size: 12px; color: rgba(255, 255, 255, 0.45); white-space: nowrap; }
.vz-own-row em {
  font-style: normal; text-align: right; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.55);
}
.vz-own-row.vz-own-mine em { color: var(--obs-reward, #f5cf5a); }
`;

// The games add-ons keep as their own entries in Steam (RomM games, say).
const ownGames = () => allAddons().flatMap((a) => {
    try {
        return a.shelf?.() ?? [];
    }
    catch {
        return [];
    }
});
// Add-ons' own shelves, each under an id that cannot be taken for a Steam collection's.
const addonShelves = () => allAddons().flatMap((a) => {
    try {
        return (a.shelves?.() ?? [])
            .filter((s) => s && /^[a-z0-9-]{2,32}$/.test(String(s.id)) && typeof s.label === "string" && Array.isArray(s.apps))
            .map((s) => ({ id: `addon:${a.id}:${s.id}`, label: s.label.slice(0, 30), apps: s.apps.map(Number).filter((n) => n > 0) }));
    }
    catch {
        return [];
    }
});
const isRomm = (c) => /^RomM:/.test(String(c?.displayName ?? ""));
// Read from this Deck's own Steam collections every time, so each person sees theirs.
function availableShelves() {
    const collections = safe(() => collectionStore.userCollections, []);
    const out = [{ id: "installed", label: t.installed }];
    // "Retro" only where there are RomM games: Tender's, or the ones an add-on looks after.
    // Favourites and collections the user made (or a tool such as Steam ROM Manager made for them);
    // Steam's built-in ones (installed, soundtracks, uncategorised…) and Tender's RomM ones are left out.
    // Shelves add-ons bring (cloud games, say), while they have something on them.
    for (const c of collections) {
        const id = String(c?.id ?? "");
        if ((id === "favorite" || /^(uc|srm)-/.test(id)) && !isRomm(c))
            out.push({ id, label: String(c.displayName ?? id) });
    }
    return out;
}
// The shelves the home shows; never none, so L1/R1 and the row always have something to stand on.
function activeShelves(enabled) {
    const all = availableShelves();
    const on = all.filter((s) => enabled.includes(s.id));
    return on.length ? on : all.slice(0, 1);
}
const toGame = (o, steam, platform = null) => ({
    appid: o.appid,
    name: String(o.display_name ?? ""),
    steam,
    platform,
    minutes: Math.round(Number(o.minutes_playtime_forever ?? 0) || 0),
    lastPlayed: Math.floor(Number(o.rt_last_time_played ?? 0) || 0),
});
const byRecent = (a, b) => b.lastPlayed - a.lastPlayed || a.name.localeCompare(b.name, locale);
// The row shows the most recent games; the rest are one press away in the full library. A cover is
// a node in Steam's navigation tree and an image to decode, so a library of hundreds stays light.
const SHELF_MAX = 60;
const isSteamApp = (o) => o.app_type === 1 && !o.BIsShortcut?.();
function loadShelf(id) {
    portraits.clear(); // custom art may have changed since the last read
    return readShelf(id).slice(0, SHELF_MAX);
}
function readShelf(id) {
    try {
        if (id === "installed") {
            return (collectionStore.localGamesCollection?.allApps ?? [])
                .filter(isSteamApp)
                .map((o) => toGame(o, true))
                .sort(byRecent);
        }
        if (id.startsWith("addon:")) {
            const shelf = addonShelves().find((s) => s.id === id);
            return (shelf?.apps ?? [])
                .map((appid) => overview(appid))
                .filter(Boolean)
                .map((o) => toGame(o, false))
                .sort(byRecent);
        }
        if (id !== "retro") {
            const c = (collectionStore.userCollections ?? []).find((x) => x.id === id);
            return (c?.allApps ?? []).map((o) => toGame(o, isSteamApp(o))).sort(byRecent);
        }
        // Tender keeps one collection per console, named "RomM: <console> (<device>)".
        const seen = new Set();
        const games = [];
        for (const c of collectionStore.userCollections ?? []) {
            const m = /^RomM:\s*(.+?)(?:\s*\([^)]*\))?$/.exec(String(c.displayName ?? ""));
            if (!m)
                continue;
            for (const o of c.allApps ?? []) {
                if (seen.has(o.appid))
                    continue;
                seen.add(o.appid);
                games.push(toGame(o, false, m[1]));
            }
        }
        for (const appid of ownGames()) {
            const o = overview(appid);
            if (o && !seen.has(appid))
                games.push({ ...toGame(o, false), own: true });
        }
        return games.sort(byRecent);
    }
    catch {
        return [];
    }
}
// Images: the user's own custom art first, then Steam's cache, then the CDN.
const overview = (appid) => safe(() => appStore.GetAppOverviewByAppID(appid), null);
const custom = (kind, o) => safe(() => appStore[kind](o), []);
const cdn = (id, file) => `https://shared.steamstatic.com/store_item_assets/steam/apps/${id}/${file}`;
// Kept per game until the shelf is read again: the same list (same identity) on every render, so a
// cover that hasn't changed isn't drawn again.
const portraits = new Map();
function portraitUrls(g) {
    let list = portraits.get(g.appid);
    if (!list) {
        const o = overview(g.appid);
        list = [...custom("GetCustomVerticalCapsuleURLs", o)];
        if (g.steam) {
            list.push(...safe(() => appStore.GetCachedVerticalCapsuleURL(o), []));
            list.push(cdn(g.appid, "library_600x900.jpg"));
        }
        portraits.set(g.appid, list);
    }
    return list;
}
function steamArt(g, kind, file) {
    const list = [...custom(kind, overview(g.appid))];
    if (g.steam)
        list.push(`/assets/${g.appid}/${file}`, `/assets/${g.appid}_${file}`, cdn(g.appid, file));
    return list;
}
const heroUrls = (g) => steamArt(g, "GetCustomHeroImageURLs", "library_hero.jpg");
const logoUrls = (g) => steamArt(g, "GetCustomLogoImageURLs", "logo.png");
function launch(g) {
    try {
        SteamClient.Apps.RunGame(String(g.appid), "", -1, 100);
    }
    catch (e) {
        console.error("[Vistazo] launch", e);
    }
}
let translated = true; // false once a label had to fall back to our own text
const loc = (token, fallback) => {
    const s = safe(() => LocalizationManager.LocalizeString(token), "");
    if (typeof s === "string" && s && !s.startsWith("#"))
        return s;
    translated = false;
    return fallback;
};
// Kept once built: the labels come from Steam's translations, which don't change while it runs.
// Not kept while Steam's translations aren't ready yet, so its own labels show as soon as they are.
let options = null;
function statusOptions() {
    if (options)
        return options;
    translated = true;
    const list = [
        {
            id: "online",
            label: loc("#PersonaStateOnline", t.online),
            tone: "#5fc97e", // green, not lime: lime only marks focus and selection
        },
        { id: "away", label: loc("#PersonaStateAway", t.away), tone: "#f2c94c" },
        { id: "dnd", label: t.doNotDisturb, tone: "#ff6b5b" },
        {
            id: "invisible",
            label: loc("#PersonaStateInvisible", t.invisible),
            tone: "#8a8a8a",
        },
        {
            id: "offline",
            label: loc("#PersonaStateOffline", t.offline),
            tone: "#3d3d3d",
        },
    ];
    if (translated)
        options = list;
    return list;
}
const STATE_OF = {
    online: 1,
    away: 3,
    invisible: 7,
    offline: 0,
};
const ui = () => safe(() => friendStore.m_FriendsUIFriendStore, null);
function currentStatus() {
    const f = ui();
    if (!f)
        return "offline";
    if (safe(() => f.GetUserDoNotDisturb(), false))
        return "dnd";
    const s = safe(() => Number(f.m_eUserPersonaState ?? f.self?.persona?.m_ePersonaState ?? 0), 0);
    if (s === 7)
        return "invisible";
    if (s === 0)
        return "offline";
    if (s === 3 || s === 4)
        return "away";
    return "online";
}
function setStatus(id) {
    const f = ui();
    if (!f || typeof f.SetUserPersonaState !== "function")
        return;
    try {
        if (id === "dnd") {
            if (Number(f.m_eUserPersonaState) !== 1)
                f.SetUserPersonaState(1);
            f.SetUserDoNotDisturb?.(true);
            return;
        }
        if (f.GetUserDoNotDisturb?.())
            f.SetUserDoNotDisturb?.(false);
        f.SetUserPersonaState(STATE_OF[id] ?? 1);
    }
    catch (e) {
        console.error("[Vistazo] status", e);
    }
}
const onlineFriends = () => safe(() => Number(ui().GetOnlineFriendCount()) || 0, 0);

// Home "Escenario", designed for an OLED screen:
// - True black wherever nothing is being said: black pixels are off, cost nothing and never age.
// - The game art is the only large lit area, kept dim, and it fades to black well before the shelf.
// - No boxes, borders, blur or glow: hierarchy comes from brightness and size alone.
// - One accent (lime, or the Obsidiana theme's colour) marks what is focused; the open shelf is white.
// - Motion only answers the player's input.
const homeCss = `
html[data-vh-home] ${topBar}::before { background: transparent !important; backdrop-filter: none !important; }
.vh-root {
  /* Follows the Obsidiana theme's colour when it is installed; lime on its own. */
  --vh-accent: var(--obs-accent, #B8F35A);
  /* 1 = motion on. Obsidiana's "Motion" option sets --obs-motion; without the theme it's on. */
  --vh-motion: var(--obs-motion, 1);
  --vh-text: #ececec;
  --vh-muted: rgba(255, 255, 255, 0.5);
  --vh-dim: rgba(255, 255, 255, 0.3);
  --vh-cover-h: 150px;
  position: relative;
  flex: 1 1 auto;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: #000;
  color: var(--vh-text);
}
.vh-stage {
  position: absolute;
  inset: 0 0 34% 0;
  overflow: hidden;
}
.vh-hero {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  /* The art is the life of the screen: near full brightness so the OLED shows its colour. The
     gradients below keep the text readable where it sits, not everywhere. */
  filter: brightness(0.86) saturate(1.08);
}
.vh-enter {
  animation: vh-rise calc(320ms * var(--vh-motion)) cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes vh-rise {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
/* L1/R1: the next shelf comes in from the side the player pressed. */
.vh-row.vh-from-right { animation: vh-from-right calc(260ms * var(--vh-motion)) cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.vh-row.vh-from-left { animation: vh-from-left calc(260ms * var(--vh-motion)) cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes vh-from-right {
  from { opacity: 0; transform: translateX(48px); }
  to { opacity: 1; transform: none; }
}
@keyframes vh-from-left {
  from { opacity: 0; transform: translateX(-48px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .vh-root { --vh-motion: 0; }
}
/* A new game's art and logo fade in once loaded: quick enough to keep the speed, no hard cut. */
.vh-hero, .vh-logo { opacity: 0; transition: opacity 0.3s ease-out; }
.vh-hero[data-ready], .vh-logo[data-ready] { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .vh-hero, .vh-logo { transition: none; } }
/* A game with no wide art of its own: its cover, large and sharp on the right, fading into the
   black on the left (a mask, not a blur). */
.vh-hero.vh-poster {
  left: auto;
  right: 0;
  width: 64%;
  object-position: 50% 22%;
  filter: brightness(0.82);
  -webkit-mask-image: linear-gradient(to right, transparent 0, #000 52%);
  mask-image: linear-gradient(to right, transparent 0, #000 52%);
}
.vh-fade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to right, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.62) 32%, rgba(0, 0, 0, 0) 58%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0) 45%, #000 100%),
    /* Steam's clock, battery and avatar sit on the art: a soft shade at the very top keeps them
       readable without bringing back a bar. */
    linear-gradient(to bottom, rgba(0, 0, 0, 0.5) 0, rgba(0, 0, 0, 0) 72px);
}

.vh-title {
  position: absolute;
  left: 28px;
  bottom: calc(var(--vh-cover-h) + 142px);
  max-width: 52%; /* inside the dark side of the fade, which ends at 58 % */
}
.vh-logo {
  display: block;
  max-width: 280px;
  max-height: 96px;
  object-fit: contain;
  object-position: left bottom;
}
.vh-name {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
}
.vh-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-top: 10px;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.66); /* over bright art, not just black: a step above --vh-muted */
}
.vh-meta span:first-child { color: var(--vh-text); }
/* State colours, the same everywhere in Obsidiana: mint = playing, gold = achievements. */
.vh-meta span.vh-playing { color: var(--obs-ingame, #5fd8a0); font-weight: 600; }
.vh-meta span.vh-playing::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 8px;
  border-radius: 50%;
  background: currentColor;
  vertical-align: 2px;
}
/* Achievements by medal: bronze up to a third, silver up to two thirds, gold beyond, platinum when
   all are earned (with its gem). Fixed colors, the same in every theme hue. */
.vh-meta span.vh-bronze { color: #e39463; }
.vh-meta span.vh-silver { color: #b9c7d8; }
.vh-meta span.vh-gold { color: var(--obs-reward, #f5cf5a); }
/* A solid dot in the medal's color, like the playing dot: silver next to white text still reads
   as a medal. */
.vh-meta span.vh-bronze::before,
.vh-meta span.vh-silver::before,
.vh-meta span.vh-gold::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 8px;
  border-radius: 50%;
  background: currentColor;
  vertical-align: 2px;
}
.vh-meta span.vh-platinum { color: #c4ecff; font-weight: 600; }
/* How far the achievements have got, at a glance: a thin line in the medal's color. */
.vh-progress {
  width: 176px;
  height: 3px;
  margin-top: 11px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.5);
  overflow: hidden;
}
.vh-progress i {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: currentColor;
  transform-origin: left;
}
.vh-progress.vh-bronze { color: #e39463; }
.vh-progress.vh-silver { color: #b9c7d8; }
.vh-progress.vh-gold { color: var(--obs-reward, #f5cf5a); }
.vh-progress.vh-platinum { color: #c4ecff; }
.vz-gem {
  width: 16px;
  height: 16px;
  margin-right: 7px;
  vertical-align: -2px;
  fill: rgba(196, 236, 255, 0.18);
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linejoin: round;
}

/* Shelves: plain words. The active one is lime, the rest recede; L1/R1 are quiet hints. */
.vh-shelves {
  position: absolute;
  left: 28px;
  bottom: calc(var(--vh-cover-h) + 100px);
  display: flex;
  align-items: baseline;
  gap: 18px;
  font-size: 15px;
  font-weight: 600;
}
.vh-shelf { color: var(--vh-dim); }
.vh-shelf.vh-on { color: var(--vh-text); }
.vh-glyph {
  font-size: 13px;
  font-weight: 700;
  color: var(--vh-dim);
}
/* With a mouse, shelf names and the glyphs beside them can be clicked. */
.vh-shelf, .vh-glyph { cursor: pointer; transition: color calc(140ms * var(--vh-motion)) ease-out; }
.vh-shelf:hover, .vh-glyph:hover { color: var(--vh-text); }

/* Covers. "Protagonist": the chosen game steps forward at full light, the rest stay smaller and
   in the half-light. Only transform and opacity change, so the GPU composes it without laying the
   shelf out again on every frame.
   Sizes: a resting cover is 0.9, the chosen one 1.16 (W = cover width). The layout gap is the
   visual gap minus the 0.1 W a resting pair loses, and the covers around the chosen one slide
   out by its growth plus their shrink on that side, 0.08 W + 0.05 W, so every visible gap stays
   14 px. With motion off nothing scales or slides and the gap is a plain 14 px. */
.vh-row {
  --vh-w: calc(var(--vh-cover-h) * 2 / 3);
  --vh-rest: calc(1 - 0.1 * var(--vh-motion));
  --vh-shift: calc(var(--vh-w) * 0.13 * var(--vh-motion));
  position: absolute;
  left: 0;
  right: 0;
  bottom: 46px;
  display: flex;
  gap: calc(14px - var(--vh-w) * 0.1 * var(--vh-motion));
  /* Left: a chosen first cover grows 0.08 W, a resting one ends 0.08 W in: both meet 28 px. */
  padding: 20px calc(28px + var(--vh-w) * 0.08 * var(--vh-motion)) 22px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}
.vh-row::-webkit-scrollbar { display: none; }
.vh-cover {
  position: relative;
  flex: none;
  width: var(--vh-w);
  height: var(--vh-cover-h);
  border-radius: 12px;
  background: #000;
  outline: none;
  /* Resting covers, and every cover before the chosen one, slide left by the same amount. */
  transform: translateX(calc(-1 * var(--vh-shift))) scale(var(--vh-rest));
  transition: transform calc(220ms * var(--vh-motion)) cubic-bezier(0.2, 0.8, 0.2, 1);
}
/* Covers that aren't chosen go darker, not see-through: a shade over the art, so the hero behind
   never shows through them. Only the shade's opacity changes (no filter pass). */
.vh-cover::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: #000;
  opacity: 0.3;
  pointer-events: none;
  /* The cover you leave dims slowly; the one you reach lights up at once (see below). */
  transition: opacity calc(320ms * var(--vh-motion)) cubic-bezier(0.3, 0, 0.3, 1);
}
.vh-row .vh-cover.gpfocus {
  transform: scale(calc(1 + 0.16 * var(--vh-motion)));
  z-index: 1;
}
.vh-row .vh-cover.gpfocus::after { opacity: 0; transition-duration: calc(140ms * var(--vh-motion)); transition-timing-function: ease-out; }
.vh-row .vh-cover.gpfocus ~ .vh-cover {
  transform: translateX(var(--vh-shift)) scale(var(--vh-rest));
}
/* While the shelf has the focus the others step further back. With motion off light is the only
   cue, so they go darker still. */
.vh-row:has(.vh-cover.gpfocus) .vh-cover:not(.gpfocus)::after {
  opacity: calc(0.62 - 0.1 * var(--vh-motion));
}
.vh-row .vh-cover.vh-library::after { content: none; }
/* The eye on Vistazo's own entries: a quiet mark in the corner, over the cover. */
.vh-own {
  position: absolute; top: 8px; right: 8px; z-index: 1; width: 16px; height: 16px; padding: 5px;
  border-radius: 50%; background: rgba(0, 0, 0, 0.72);
}
.vh-own path { fill: none; stroke: #f4f4f4; stroke-width: 2; stroke-linejoin: round; }
.vh-own circle { fill: #f4f4f4; }
@media (prefers-reduced-motion: reduce) {
  .vh-row { --vh-motion: 0; }
}
.vh-art {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 12px;
  overflow: hidden;
}
.vh-noart {
  box-sizing: border-box;
  border-radius: 12px;
  display: flex;
  align-items: flex-end;
  padding: 10px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--vh-muted);
}
.vh-library {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  box-sizing: border-box;
  text-align: center;
  font-size: 15px;
  font-weight: 600;
  color: var(--vh-muted);
}
.vh-library.gpfocus { color: var(--vh-text); }
.vh-lib-icon {
  width: 28px;
  height: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linejoin: round;
}
.vh-library.gpfocus .vh-lib-icon { stroke: var(--vh-accent); }
.vh-empty {
  align-self: center;
  padding: 0 12px;
  color: var(--vh-muted);
  font-size: 16px;
}

/* Friends, top-left: my status as a solid dot, then how many friends are online. It sits on the
   same line as Steam's status icons on the right (centred 20 px from the top, 18 px icons, 16 px
   text), so the top edge reads as one bar of status without a bar behind it. */
.vh-friends {
  position: absolute;
  top: 6px;
  left: 28px;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 28px;
  margin-left: -10px;
  padding: 0 12px 0 10px;
  border-radius: 14px;
  color: var(--vh-muted);
  outline: 1.5px solid transparent;
  outline-offset: 7px;
  z-index: 5;
  /* Leaving: the ring fades where it is, then steps back out. Arriving (below): quick, closing in. */
  transition: outline-color calc(260ms * var(--vh-motion)) cubic-bezier(0.3, 0, 0.3, 1),
    outline-offset 0s linear calc(260ms * var(--vh-motion));
}
/* Steam's search box opens over the corner when it is selected: the corner steps aside meanwhile. */
:root:has(input[type="search"]:is(.gpfocus, :focus)) .vh-friends {
  opacity: 0;
  pointer-events: none;
}
/* Selected: a fine ring in the theme's tone, the same focus as a settings row. */
.vh-friends.gpfocus {
  color: var(--vh-text);
  outline: 1.5px solid var(--obs-ring, var(--vh-accent));
  outline-offset: 3px;
  transition: outline-color calc(110ms * var(--vh-motion)) ease-out,
    outline-offset calc(200ms * var(--vh-motion)) cubic-bezier(0.2, 0.8, 0.2, 1);
}
.vh-dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  flex: none;
  border-radius: 50%;
  background: var(--vh-tone);
}
.vh-people {
  width: 18px;
  height: 18px;
  margin-left: 4px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
}
.vh-friends.gpfocus .vh-people { stroke: var(--vh-accent); }
.vh-online {
  font-size: 16px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.vh-status-label {
  display: none;
  font-size: 16px;
}
.vh-friends.gpfocus .vh-status-label { display: inline; }
.vh-menu-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.vh-menu-now {
  font-size: 14px;
  opacity: 0.6;
}
/* Steam's top bar keeps an empty, clickable strip across its middle, over the friends corner: the
   pointer must reach the corner through it. */
html[data-vh-home] ${topSearch}:empty:not(:focus):not(.gpfocus) { pointer-events: none; }
`;

const KEYBOARD_SOURCE = 2;
const GAMEPAD_SOURCE = 1;
let lastKeyboard = false;
function useKeyboardInUse() {
    const [on, setOn] = SP_REACT.useState(lastKeyboard);
    const set = (v) => {
        lastKeyboard = v;
        setOn(v);
    };
    SP_REACT.useEffect(() => {
        const read = (v) => {
            const type = v?.eActivationSourceType;
            if (type === KEYBOARD_SOURCE)
                set(true);
            else if (type === GAMEPAD_SOURCE)
                set(false);
        };
        try {
            const source = FocusNavController.m_navigationSource;
            read(source.Value);
            const sub = source.Subscribe(read);
            return () => sub?.Unsubscribe?.();
        }
        catch {
            return undefined;
        }
    }, []);
    return [on, set];
}
/**
 * Keyboard shelf switching for a desktop: Page Up / Page Down step left / right.
 * Steam's own keyboard map already turns F6/F7 (and Ctrl+4/Ctrl+5) into L1/R1, which reach
 * onButtonDown; Page Up/Down are not in that map, so they arrive as plain keys.
 * Held keys and modified presses are ignored, like a bumper that does not repeat.
 */
function shelfKeyStep(e) {
    if (e.repeat || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey)
        return 0;
    if (e.key === "PageUp")
        return -1;
    if (e.key === "PageDown")
        return 1;
    return 0;
}
// Image with fallbacks: tries each URL in turn, then shows `fallback`. Callers give it a key per
// game, so a new game starts again from the first URL.
function Img({ srcs, className, fallback, lazy, onGiveUp, }) {
    const [i, setI] = SP_REACT.useState(0);
    if (i >= srcs.length)
        return fallback ?? null;
    return (SP_JSX.jsx("img", { className: className, src: srcs[i], alt: "", decoding: "async", loading: lazy ? "lazy" : undefined, onError: () => {
            if (i + 1 >= srcs.length)
                onGiveUp?.();
            setI(i + 1);
        }, onLoad: (e) => (e.currentTarget.dataset.ready = "") }));
}
function hours(min) {
    if (min <= 0)
        return t.notPlayedYet;
    if (min < 60)
        return t.minutesPlayed(min);
    return t.hoursPlayed(num(min / 60, 1));
}
function since(ts) {
    if (!ts)
        return null;
    const days = Math.floor((Date.now() / 1000 - ts) / 86400);
    if (days <= 0)
        return t.playedToday;
    if (days === 1)
        return t.playedYesterday;
    if (days < 30)
        return t.playedDaysAgo(days);
    // Short enough to keep the line whole: the day this year, the month before that.
    const date = new Date(ts * 1000);
    return date.getFullYear() === new Date().getFullYear()
        ? t.playedOn(date.toLocaleDateString(locale, { day: "numeric", month: "short" }))
        : t.playedIn(date.toLocaleDateString(locale, { month: "short", year: "numeric" }));
}
function PeopleIcon() {
    return (SP_JSX.jsxs("svg", { className: "vh-people", viewBox: "0 0 24 24", "aria-hidden": "true", children: [SP_JSX.jsx("circle", { cx: "9", cy: "8", r: "3.4" }), SP_JSX.jsx("path", { d: "M2.8 19.5c.6-3.4 3.1-5.4 6.2-5.4s5.6 2 6.2 5.4" }), SP_JSX.jsx("circle", { cx: "17", cy: "9", r: "2.6" }), SP_JSX.jsx("path", { d: "M16.4 14.2c2.6.1 4.4 1.8 4.9 4.6" })] }));
}
function LibraryIcon() {
    return (SP_JSX.jsxs("svg", { className: "vh-lib-icon", viewBox: "0 0 24 24", "aria-hidden": "true", children: [SP_JSX.jsx("rect", { x: "3.5", y: "4", width: "4", height: "16", rx: "1.2" }), SP_JSX.jsx("rect", { x: "10", y: "4", width: "4", height: "16", rx: "1.2" }), SP_JSX.jsx("path", { d: "M16.6 5.2l3.6-.9 3 15.5-3.6.8z", transform: "translate(-2.2 0)" })] }));
}
// The home's own document. Plugins run in another window's context, whose `document` says nothing
// about whether the home is on screen.
let homeDoc = null;
// Nobody is looking: the screen is off, or a game is on top (Steam hides its own window then).
const away = () => (homeDoc ?? document).hidden ||
    safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance.m_CompositionStateStore.GetCompositionState() === 0, false);
// Memoised: it has no props, so moving along the covers doesn't draw it again.
const Friends = SP_REACT.memo(function Friends() {
    const [status, setSt] = SP_REACT.useState(currentStatus);
    const [online, setOnline] = SP_REACT.useState(onlineFriends);
    SP_REACT.useEffect(() => {
        const t = setInterval(() => {
            if (away())
                return;
            setSt(currentStatus());
            setOnline(onlineFriends());
        }, 15000);
        return () => clearInterval(t);
    }, []);
    // And back: left from the first button of that bar comes to the corner, instead of opening
    // Steam's search box on top of it.
    const dot = SP_REACT.useRef(null);
    SP_REACT.useEffect(() => {
        const doc = dot.current?.ownerDocument;
        if (!doc)
            return;
        const back = (e) => {
            if (e?.detail?.button !== DFL.GamepadButton.DIR_LEFT)
                return;
            const corner = dot.current?.closest(".vh-friends");
            const target = e.target;
            const btn = target?.closest?.(topButton + ", " + topSearch);
            if (!corner || !btn || firstTopBarButton(corner) !== btn)
                return;
            // With something typed in the search, left moves along the text.
            if (btn.value)
                return;
            e.stopPropagation();
            e.preventDefault();
            corner.focus();
        };
        doc.addEventListener("vgp_ondirection", back, true);
        return () => doc.removeEventListener("vgp_ondirection", back, true);
    }, []);
    const opts = statusOptions();
    const me = opts.find((o) => o.id === status) ?? opts[0];
    const openMenu = (e) => DFL.showContextMenu(SP_JSX.jsxs(DFL.Menu, { label: t.yourStatus, children: [opts.map((o) => (SP_JSX.jsx(DFL.MenuItem, { onSelected: () => {
                    setStatus(o.id);
                    setSt(o.id); // shown at once; the 15 s refresh corrects it if Steam refused
                }, children: SP_JSX.jsxs("span", { className: "vh-menu-row", children: [SP_JSX.jsx("span", { className: "vh-dot", style: { ["--vh-tone"]: o.tone } }), o.label, o.id === status && SP_JSX.jsx("span", { className: "vh-menu-now", children: t.current })] }) }, o.id))), SP_JSX.jsx(DFL.MenuItem, { onSelected: () => DFL.Navigation.NavigateToChat(), children: t.friendsAndChat })] }), e?.currentTarget ?? window);
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vh-friends", noFocusRing: true, onActivate: openMenu, onOKActionDescription: t.changeStatus, onSecondaryButton: () => DFL.Navigation.NavigateToChat(), onSecondaryActionDescription: t.friends, 
        // The corner sits on the same line as Steam's top bar, which is focusable too: up from here
        // would land on its search button. The corner is the top of the home.
        // Steam takes what this returns as "handled": true stops the move, and anything but false
        // counts as true, so every other direction must say false or the focus is stuck here.
        // Right goes on along that bar (search, notifications, wifi, battery…): Steam doesn't find it
        // from here by itself.
        onGamepadDirection: (evt) => {
            const b = evt?.detail?.button;
            if (b === DFL.GamepadButton.DIR_RIGHT)
                return toTopBar(evt?.currentTarget ?? evt?.target);
            return b === DFL.GamepadButton.DIR_UP;
        }, children: [SP_JSX.jsx("span", { ref: dot, className: "vh-dot vh-self", style: { ["--vh-tone"]: me.tone } }), SP_JSX.jsx("span", { className: "vh-status-label", children: me.label }), SP_JSX.jsx(PeopleIcon, {}), SP_JSX.jsx("span", { className: "vh-online", children: online })] }));
});
// Where Steam's top bar starts: its search (the magnifying glass, a folded search box), or the
// leftmost shown button (notifications…) to the right of `from` when there is no search.
function firstTopBarButton(from) {
    const search = from.ownerDocument.querySelector(topSearch);
    if (search && search.getBoundingClientRect().width > 0)
        return search;
    const edge = from.getBoundingClientRect().right;
    let best = null;
    let bestX = Infinity;
    from.ownerDocument.querySelectorAll(topButton).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.left >= edge - 1 && r.left < bestX) {
            best = el;
            bestX = r.left;
        }
    });
    return best;
}
// Focuses it; false when there is none, so Steam moves as it would.
function toTopBar(from) {
    const btn = from ? firstTopBarButton(from) : null;
    btn?.focus();
    return !!btn;
}
// Games whose own wide art didn't load this session: they go straight to the poster.
const noHero = new Set();
// Crossfade: the new art fades in over the previous one, which stays underneath until replaced.
// A game without wide art of its own shows its cover as a poster instead of an empty stage; the
// poster covers only part of the stage, so nothing of the previous game stays under it.
function Hero({ game }) {
    const [layers, setLayers] = SP_REACT.useState([]);
    SP_REACT.useEffect(() => {
        setLayers((l) => !game
            ? []
            : l[l.length - 1]?.appid === game.appid
                ? l
                : noHero.has(game.appid)
                    ? [game]
                    : [...l.slice(-1), game]);
    }, [game]);
    const toPoster = (appid) => {
        noHero.add(appid);
        setLayers((l) => (l[l.length - 1]?.appid === appid ? l.slice(-1) : l));
    };
    return (SP_JSX.jsx(SP_JSX.Fragment, { children: layers.map((g) => {
            // Its own key: a poster must not inherit the failed hero's place in its list of sources.
            const poster = SP_JSX.jsx(Img, { className: "vh-hero vh-poster", srcs: portraitUrls(g) }, `poster-${g.appid}`);
            return noHero.has(g.appid) ? (poster) : (SP_JSX.jsx(Img, { className: "vh-hero", srcs: heroUrls(g), onGiveUp: () => toPoster(g.appid), fallback: poster }, g.appid));
        }) }));
}
// Achievements of the game on show: the saved count at once, then a fresh read in the background
// when there is none yet or it is more than a day old (the count only changes while playing, and a
// game closing refreshes it anyway).
function useAchievements(game) {
    const id = game?.appid ?? 0;
    const [count, setCount] = SP_REACT.useState(() => (id ? savedCount(id) : null));
    // An add-on that registers late (after boot, or after an update) owns its games' counts: ask again then.
    const addonsRound = useAddons();
    SP_REACT.useEffect(() => {
        const saved = id ? savedCount(id) : null;
        setCount(saved);
        if (!id || (saved && Date.now() - saved.savedAt < DAY$2))
            return;
        let live = true;
        const timer = setTimeout(() => {
            loadCount(id).then(() => live && setCount(savedCount(id)));
        }, 300);
        return () => {
            live = false;
            clearTimeout(timer);
        };
    }, [id, addonsRound]);
    return count;
}
// Fills the saved counts for the shelf's games that have none, one at a time while the home is on
// screen, so the first time a cover is selected its achievements are already there.
function useAchievementFill(games) {
    SP_REACT.useEffect(() => {
        const todo = games.filter((g) => !savedCount(g.appid)).map((g) => g.appid);
        if (!todo.length)
            return;
        let stop = false;
        let timer;
        const next = () => {
            if (stop || !todo.length)
                return;
            if (away()) {
                timer = setTimeout(next, 5000); // a game is running or the screen is off: wait
                return;
            }
            loadCount(todo.shift()).finally(() => {
                if (!stop)
                    timer = setTimeout(next, 250);
            });
        };
        timer = setTimeout(next, 1500); // after the home has settled
        return () => {
            stop = true;
            clearTimeout(timer);
        };
    }, [games]);
}
// Remembered while Steam runs: coming back from a game page lands on the same shelf and cover.
let lastShelf = "installed";
const lastFocus = {};
let wokeOnce = false;
// Keeps the focused cover centred. A held stick repeats faster than a smooth scroll finishes, and
// each new smooth scroll restarts the last one, so the selection outran the row and left the
// screen: while focus moves quickly, jump straight there; a single press still glides.
let lastRowMove = 0;
function centerInRow(e) {
    const el = (e?.currentTarget ?? e?.target);
    // Reached with the mouse: the cover is already under the pointer. Only bring it whole into view,
    // or the row would slide it away from the pointer.
    if (focusedByMouse()) {
        el?.scrollIntoView?.({ behavior: "smooth", inline: "nearest", block: "nearest" });
        return;
    }
    const now = performance.now();
    const quick = now - lastRowMove < 250;
    lastRowMove = now;
    el?.scrollIntoView?.({
        behavior: quick ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
    });
}
const openPage = (appid) => DFL.Navigation.Navigate(`/library/app/${appid}`);
const openLibrary = () => DFL.Navigation.Navigate("/library");
// SteamGridDB's own Decky plugin is what changes artwork; its entry shows only when it is installed.
const hasSteamGridDb = () => !!tryGet(() => DeckyPluginLoader.plugins.some((p) => /steamgriddb/i.test(String(p?.name ?? ""))));
const tryDo = (fn) => {
    try {
        fn();
    }
    catch (e) {
        console.error("[Vistazo] menu", e);
    }
};
const inCollection = (c, appid) => {
    try {
        return !!(c?.apps?.has?.(appid) ?? c?.allApps?.some?.((a) => a.appid === appid));
    }
    catch {
        return false;
    }
};
const toggleIn = (c, appid) => tryDo(() => {
    const o = appStore.GetAppOverviewByAppID(appid);
    const dd = c.AsDragDropCollection();
    if (inCollection(c, appid))
        dd.RemoveApps([o]);
    else
        dd.AddApps([o]);
    c.Save?.();
});
function openGameMenu(game, running, e) {
    const appid = game.appid;
    const target = e?.currentTarget ?? window;
    const addTo = () => {
        const fav = tryGet(() => collectionStore.GetCollection("favorite"));
        const cols = (tryGet(() => collectionStore.userCollections) ?? []).filter((c) => c?.AsDragDropCollection);
        const all = [fav, ...cols.filter((c) => c.id !== "favorite")].filter(Boolean);
        tryDo(() => DFL.showContextMenu(SP_JSX.jsx(DFL.Menu, { label: t.addTo, children: all.map((c) => (SP_JSX.jsx(DFL.MenuItem, { onSelected: () => toggleIn(c, appid), children: (inCollection(c, appid) ? "✓ " : "") + (c.id === "favorite" ? t.favorites : c.displayName) }, c.id))) }), target));
    };
    tryDo(() => DFL.showContextMenu(SP_JSX.jsxs(DFL.Menu, { label: game.name, children: [SP_JSX.jsx(DFL.MenuItem, { onSelected: () => (running ? openPage(appid) : launch(game)), children: running ? t.backToGame : t.play }), SP_JSX.jsx(DFL.MenuItem, { onSelected: addTo, children: t.addTo }), hasSteamGridDb() && (SP_JSX.jsx(DFL.MenuItem, { onSelected: () => tryDo(() => DFL.Navigation.Navigate(`/steamgriddb/${appid}`)), children: t.changeArtwork })), game.steam && (SP_JSX.jsx(DFL.MenuItem, { onSelected: () => tryDo(() => SteamClient.Installs.OpenUninstallWizard([appid], false)), children: t.uninstall })), SP_JSX.jsx(DFL.MenuItem, { onSelected: () => tryDo(() => SteamClient.Apps.OpenAppSettingsDialog(appid, "general")), children: t.properties })] }), target));
}
function tryGet(fn) {
    try {
        return fn();
    }
    catch {
        return undefined;
    }
}
// One cover. Memoised: moving along the row changes which game is on show, not the covers, so a
// held stick draws nothing but the game that was reached.
// A and X: Steam games play (or go back to the running game) and open their page, swapped if the
// player chose so. Retro games have no Steam page to open: A opens theirs, X does nothing.
const Cover = SP_REACT.memo(function Cover({ game, first, running, aOpensPage, onShow, }) {
    const page = { run: () => openPage(game.appid), label: game.steam ? t.gamePage : t.open };
    const play = running
        ? { run: page.run, label: t.backToGame }
        : { run: () => launch(game), label: t.play };
    const [a, x] = !game.steam ? [page, null] : aOpensPage ? [page, play] : [play, page];
    return (SP_JSX.jsxs(DFL.Focusable, { autoFocus: first, className: "vh-cover", noFocusRing: true, 
        // Steam's own focus event: the browser's onFocus doesn't fire while the window isn't
        // browser-focused, but the gamepad selection still moves.
        onGamepadFocus: (e) => onShow(game.appid, e), onActivate: a.run, onOKActionDescription: a.label, onSecondaryButton: x?.run, onSecondaryActionDescription: x?.label, onOptionsButton: (e) => openGameMenu(game, running, e), onOptionsActionDescription: t.options, children: [SP_JSX.jsx(Img, { srcs: portraitUrls(game), className: "vh-art", lazy: true, fallback: SP_JSX.jsx("span", { className: "vh-art vh-noart", children: game.name }) }), game.own && (SP_JSX.jsxs("svg", { className: "vh-own", viewBox: "0 0 24 24", "aria-hidden": "true", children: [SP_JSX.jsx("path", { d: "M2 12c2.6-4.4 6-6.6 10-6.6s7.4 2.2 10 6.6c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12z" }), SP_JSX.jsx("circle", { cx: "12", cy: "12", r: "3.2" })] }))] }));
}, (a, b) => a.game.appid === b.game.appid &&
    a.game.name === b.game.name &&
    a.game.steam === b.game.steam &&
    a.game.own === b.game.own &&
    a.first === b.first &&
    a.running === b.running &&
    a.aOpensPage === b.aOpensPage &&
    a.onShow === b.onShow);
function Home() {
    // Add-ons bring shelves and games too: read again when they say something changed.
    const addonsRound = useAddons();
    const shelves = activeShelves(useSettings().shelves);
    const [shelf, setShelf] = SP_REACT.useState(() => shelves.some((s) => s.id === lastShelf) ? lastShelf : shelves[0].id);
    const [games, setGames] = SP_REACT.useState(() => loadShelf(shelf));
    const titleRef = SP_REACT.useRef(null);
    // Which way the last L1/R1 went: the new shelf slides in from that side.
    const [slide, setSlide] = SP_REACT.useState("");
    // Tender builds its retro collections a few seconds after boot, and games get installed or removed
    // while the home stays open: re-read the shelf when it changes, when it comes back into view, and
    // twice more shortly after if it came up empty.
    SP_REACT.useEffect(() => {
        const reload = () => {
            // Always a fresh list: playtimes and the "back to game" hint are current again.
            const next = loadShelf(shelf);
            setGames(next);
            return next;
        };
        const timers = reload().length === 0
            ? [setTimeout(reload, 3000), setTimeout(reload, 10000)]
            : [];
        const doc = titleRef.current?.ownerDocument ?? document;
        const onVisible = () => !doc.hidden && reload();
        doc.addEventListener("visibilitychange", onVisible);
        return () => {
            timers.forEach(clearTimeout);
            doc.removeEventListener("visibilitychange", onVisible);
        };
    }, [shelf, addonsRound]);
    // The cover a shelf opens on: the one it was left on. Worked out when the shelf is read, not on
    // every move, so moving doesn't hand the "start here" mark from cover to cover.
    const startAt = SP_REACT.useMemo(() => Math.max(0, games.findIndex((g) => g.appid === lastFocus[shelf])), [games, shelf]);
    // The game on show is looked up by appid, so a refresh keeps it (with its fresh playtime) and a game
    // that is gone, or a new shelf, hands over to the first cover. null: the "full library" tile is selected.
    const [focusedId, setFocusedId] = SP_REACT.useState(games[startAt]?.appid ?? 0);
    const focused = focusedId === null ? null : (games.find((g) => g.appid === focusedId) ?? games[0] ?? null);
    // After Steam starts nothing is selected until the first press: wake Steam's navigation and select
    // the cover the home starts on. Once per client session, and never while a game is running (its
    // input must not be taken).
    const hasGames = games.length > 0;
    // While the home is up: its document is the one to ask whether it is on screen, and Steam's top
    // bar goes clear over the art (a mark on the page instead of a :has() rule, which the browser
    // would re-check on every change anywhere in the page).
    SP_REACT.useLayoutEffect(() => {
        const doc = titleRef.current?.ownerDocument ?? document;
        homeDoc = doc;
        doc.documentElement.setAttribute("data-vh-home", "");
        return () => {
            doc.documentElement.removeAttribute("data-vh-home");
            if (homeDoc === doc)
                homeDoc = null;
        };
    }, []);
    SP_REACT.useEffect(() => {
        if (!hasGames || wokeOnce || DFL.Router.MainRunningApp)
            return;
        const timer = setTimeout(() => {
            wokeOnce = true;
            if (!wakeNavigation())
                return;
            // Plugins run in another window's context: look the cover up in the home's own document.
            const doc = titleRef.current?.ownerDocument ?? document;
            const cover = () => doc.querySelectorAll(".vh-row .vh-cover")[startAt];
            navFocus(cover());
        }, 400);
        return () => clearTimeout(timer);
    }, [hasGames]);
    const show = (id) => {
        // Each shelf comes back on the cover it was left on; its covers mount with that one autofocused.
        const nextGames = loadShelf(id);
        lastShelf = id;
        setGames(nextGames);
        setFocusedId(lastFocus[id] ?? nextGames[0]?.appid ?? 0);
        setShelf(id);
    };
    const cycle = (dir) => {
        const i = shelves.findIndex((s) => s.id === shelf);
        if (shelves.length > 1)
            setSlide(dir < 0 ? "vh-from-left" : "vh-from-right");
        show(shelves[(i + dir + shelves.length) % shelves.length].id);
    };
    // The shelf on show was turned off in the settings: move to the first one still on.
    const shelfIds = shelves.map((s) => s.id).join("|");
    SP_REACT.useEffect(() => {
        if (!shelves.some((s) => s.id === shelf))
            show(shelves[0].id);
    }, [shelfIds]);
    // On the root, so L1/R1 work wherever the focus is (covers or the friends corner).
    const onButtonDown = (evt) => {
        const b = evt?.detail?.button;
        if (b === DFL.GamepadButton.BUMPER_LEFT)
            cycle(-1);
        else if (b === DFL.GamepadButton.BUMPER_RIGHT)
            cycle(1);
    };
    // Page Up/Down on a keyboard. Steam's Focusable drops onKeyDown, so listen on the home's own
    // document; Steam keeps the browser focus on the selected element, so a key counts only when it
    // comes from inside the home (not from a dialog, a text field or another page over it).
    const [keyboard, setKeyboard] = useKeyboardInUse();
    const cycleRef = SP_REACT.useRef(cycle);
    cycleRef.current = cycle;
    const setKeyboardRef = SP_REACT.useRef(setKeyboard);
    setKeyboardRef.current = setKeyboard;
    SP_REACT.useEffect(() => {
        const doc = titleRef.current?.ownerDocument ?? document;
        const onKey = (evt) => {
            const dir = shelfKeyStep(evt);
            const root = titleRef.current?.closest(".vh-root");
            if (!dir || !root || !root.contains(evt.target))
                return;
            evt.preventDefault();
            evt.stopPropagation();
            setKeyboardRef.current(true);
            cycleRef.current(dir);
        };
        doc.addEventListener("keydown", onKey);
        return () => doc.removeEventListener("keydown", onKey);
    }, []);
    // The mouse on a desktop: hovering selects, the wheel scrolls the row of covers sideways.
    SP_REACT.useEffect(() => {
        const root = titleRef.current?.closest(".vh-root");
        if (!root)
            return;
        const stop = followMouse(root);
        const onWheel = (e) => {
            const row = e.target?.closest?.(".vh-row");
            if (!row || !root.contains(row) || Math.abs(e.deltaY) <= Math.abs(e.deltaX))
                return;
            e.preventDefault();
            row.scrollBy({ left: e.deltaY, behavior: "auto" });
        };
        root.addEventListener("wheel", onWheel, { passive: false });
        return () => {
            stop();
            root.removeEventListener("wheel", onWheel);
        };
    }, []);
    const { aOpensPage, capsule } = useSettings();
    const onShow = SP_REACT.useCallback((appid, e) => {
        setFocusedId(appid);
        lastFocus[shelf] = appid;
        centerInRow(e);
    }, [shelf]);
    const running = runningAppIds();
    const playing = !!focused && running.has(focused.appid);
    const ago = focused ? since(focused.lastPlayed) : null;
    const achievements = useAchievements(focused);
    useAchievementFill(games);
    // Each fact keeps its meaning's color: mint while the game is running; achievements take the
    // color of the medal they have reached, and all of them become a platinum emblem.
    const won = achievements ? medal(achievements.achieved, achievements.total) : null;
    const meta = focused
        ? [
            playing ? { text: t.playingNow, tone: "playing" } : null,
            focused.platform ? { text: focused.platform } : null,
            { text: hours(focused.minutes) },
            achievements?.total
                ? {
                    text: won === "platinum"
                        ? t.platinum
                        : t.achievementsOf(achievements.achieved, achievements.total),
                    tone: won ?? undefined,
                }
                : null,
            ago && !playing ? { text: ago } : null,
        ].filter((m) => !!m)
        : [];
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vh-root", "flow-children": "column", onButtonDown: onButtonDown, style: { ["--vh-cover-h"]: `${CAPSULE_H[capsule]}px` }, children: [SP_JSX.jsx("style", { children: homeCss }), SP_JSX.jsx(Friends, {}), SP_JSX.jsxs("div", { className: "vh-stage", "aria-hidden": "true", children: [SP_JSX.jsx(Hero, { game: focused }), SP_JSX.jsx("div", { className: "vh-fade" })] }), SP_JSX.jsx("div", { className: "vh-title", ref: titleRef, children: focused && (SP_JSX.jsxs("div", { className: "vh-enter", children: [SP_JSX.jsx(Img, { className: "vh-logo", srcs: logoUrls(focused), fallback: SP_JSX.jsx("div", { className: "vh-name", children: focused.name }) }), meta.length > 0 && (SP_JSX.jsx("div", { className: "vh-meta", children: meta.map((m, i) => (SP_JSX.jsxs("span", { className: m.tone ? `vh-${m.tone}` : undefined, children: [m.tone === "platinum" && SP_JSX.jsx(PlatinumIcon, {}), m.text] }, i))) })), !!achievements?.total && (SP_JSX.jsx("div", { className: `vh-progress${won ? ` vh-${won}` : ""}`, children: SP_JSX.jsx("i", { style: { transform: `scaleX(${achievements.achieved / achievements.total})` } }) }))] }, focused.appid)) }), SP_JSX.jsxs("div", { className: "vh-shelves", children: [SP_JSX.jsx("span", { className: "vh-glyph", onClick: () => cycle(-1), children: keyboard ? t.keyPrevShelf : "L1" }), shelves.map((s, i) => (SP_JSX.jsx("span", { className: `vh-shelf${s.id === shelf ? " vh-on" : ""}`, onClick: () => {
                            const at = shelves.findIndex((x) => x.id === shelf);
                            if (i === at)
                                return;
                            setSlide(i < at ? "vh-from-left" : "vh-from-right");
                            show(s.id);
                        }, children: s.label }, s.id))), SP_JSX.jsx("span", { className: "vh-glyph", onClick: () => cycle(1), children: keyboard ? t.keyNextShelf : "R1" })] }), SP_JSX.jsxs(DFL.Focusable, { className: `vh-row ${slide}`, "flow-children": "row", children: [games.map((g, i) => (SP_JSX.jsx(Cover, { game: g, first: i === startAt, running: running.has(g.appid), aOpensPage: aOpensPage, onShow: onShow }, g.appid))), games.length === 0 && (SP_JSX.jsx("div", { className: "vh-empty", children: shelf === "retro" ? t.noRetroGames : shelf === "installed" ? t.noInstalledGames : t.emptyShelf })), SP_JSX.jsxs(DFL.Focusable, { className: "vh-cover vh-library", noFocusRing: true, 
                        // An empty shelf has no cover to take the selection: without this nothing is selected
                        // after the switch, and L1/R1 (or the keyboard) can no longer leave it.
                        autoFocus: games.length === 0, onGamepadFocus: (e) => {
                            setFocusedId(null);
                            centerInRow(e);
                        }, onActivate: openLibrary, onOKActionDescription: t.openLibrary, children: [SP_JSX.jsx(LibraryIcon, {}), SP_JSX.jsx("span", { children: t.wholeLibrary })] })] }, shelf)] }));
}

const NAME = "Vistazo +HLTB";
const LATEST = "https://api.github.com/repos/TinyLilGames/vistazo-hltb/releases/latest";
// Only a zip from this project's own releases is ever handed to the installer.
const DOWNLOADS = "https://github.com/TinyLilGames/vistazo-hltb/releases/download/";
const UPDATE$1 = 2; // Decky's PluginInstallType.UPDATE
const DAY$1 = 24 * 60 * 60 * 1000;
const KEY$1 = "vistazo:update";
const installed = () => safe(() => String(DeckyPluginLoader.plugins.find((p) => p.name === NAME).version ?? ""), "");
const parts = (v) => v.split(".").map((n) => parseInt(n, 10) || 0);
function isNewer(candidate, than) {
    const a = parts(candidate);
    const b = parts(than);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if ((a[i] ?? 0) !== (b[i] ?? 0))
            return (a[i] ?? 0) > (b[i] ?? 0);
    }
    return false;
}
// Reads a release as GitHub describes it; null unless it has this project's zip with its checksum.
function readRelease(data) {
    const version = /^v(\d+(\.\d+)*)$/.exec(String(data?.tag_name ?? ""))?.[1];
    const asset = (Array.isArray(data?.assets) ? data.assets : []).find((a) => a?.name === "Vistazo-HLTB.zip");
    const url = String(asset?.browser_download_url ?? "");
    const hash = /^sha256:([0-9a-f]{64})$/.exec(String(asset?.digest ?? ""))?.[1];
    if (!version || !hash || url !== `${DOWNLOADS}v${version}/Vistazo-HLTB.zip`)
        return null;
    return { version, url, hash };
}
function load$1() {
    const s = safe(() => JSON.parse(localStorage.getItem(KEY$1) ?? "null"), {});
    return {
        at: typeof s.at === "number" ? s.at : 0,
        latest: s.latest ? readSaved(s.latest) : null,
        told: typeof s.told === "string" ? s.told : "",
    };
}
// What was saved goes through the same checks as what GitHub sends.
const readSaved = (r) => readRelease({
    tag_name: `v${r?.version}`,
    assets: [{ name: "Vistazo-HLTB.zip", browser_download_url: r?.url, digest: `sha256:${r?.hash}` }],
});
let saved = load$1();
let checking = false;
let failed$1 = false;
const listeners$2 = new Set();
function save(next) {
    saved = { ...saved, ...next };
    try {
        localStorage.setItem(KEY$1, JSON.stringify(saved));
    }
    catch {
        /* storage unavailable: it is asked again after a restart */
    }
}
function state() {
    const current = installed();
    const available = !!saved.latest && !!current && isNewer(saved.latest.version, current);
    return { current, latest: saved.latest, available, checking, failed: failed$1 };
}
const publish$1 = () => {
    const s = state();
    for (const fn of listeners$2)
        fn(s);
};
// Asks GitHub. Without `force` it keeps to once a day.
async function checkForUpdate(force = false) {
    // Math.abs: a clock that was ahead when this was saved must not stop the checks.
    if (checking || (!force && Math.abs(Date.now() - saved.at) < DAY$1))
        return;
    checking = true;
    failed$1 = false;
    publish$1();
    try {
        const reply = await fetch(LATEST, { headers: { Accept: "application/vnd.github+json" } });
        if (!reply.ok)
            throw new Error(String(reply.status));
        save({ at: Date.now(), latest: readRelease(await reply.json()) });
    }
    catch (e) {
        failed$1 = true;
        console.warn("[Vistazo] update check", e);
    }
    checking = false;
    publish$1();
}
let asked = 0;
// Opens Decky's own "update plugin" dialog for the newest release.
function installUpdate() {
    const s = state();
    // A second press while Decky's dialog is coming up would open another one.
    if (!s.available || !s.latest || Date.now() - asked < 5000)
        return;
    asked = Date.now();
    Promise.resolve(DeckyBackend.call("utilities/install_plugin", s.latest.url, NAME, s.latest.version, s.latest.hash, UPDATE$1)).catch((e) => console.warn("[Vistazo] update", e));
}
// Once a day, a while after Steam starts, and one notification per new version. The settings screen
// can always ask by hand.
function watchUpdates() {
    const run = async () => {
        if (isUnloaded())
            return;
        await checkForUpdate();
        const s = state();
        if (isUnloaded() || !s.available || !s.latest || saved.told === s.latest.version)
            return;
        save({ told: s.latest.version });
        toaster.toast({ title: t.updateToastTitle(s.latest.version), body: t.updateToastBody, onClick: installUpdate });
    };
    const first = setTimeout(run, 45 * 1000);
    const daily = setInterval(run, DAY$1 / 4);
    return () => {
        clearTimeout(first);
        clearInterval(daily);
    };
}
function useUpdate() {
    const [s, set] = SP_REACT.useState(state);
    SP_REACT.useEffect(() => {
        listeners$2.add(set);
        set(state());
        return () => {
            listeners$2.delete(set);
        };
    }, []);
    return s;
}

const OWNER = "m4rz3r0";
const LIST = `https://raw.githubusercontent.com/${OWNER}/vistazo-decky/main/addons.json`;
const INSTALL = 0; // Decky's PluginInstallType.INSTALL
const UPDATE = 2;
const DAY = 24 * 60 * 60 * 1000;
const KEY = "vistazo:addons";
const text = (v) => {
    const s = v && typeof v === "object" ? v[lang] ?? v.en : v;
    return typeof s === "string" ? s.slice(0, 200) : "";
};
// One entry of the list, only when every part of it is what it should be.
function readOffer(e) {
    const [id, plugin, repo, zip] = [e?.id, e?.plugin, e?.repo, e?.zip].map((v) => (typeof v === "string" ? v : ""));
    if (!/^[a-z0-9-]{2,32}$/.test(id) || !/^[A-Za-z0-9 ]{2,40}$/.test(plugin))
        return null;
    if (!/^[a-z0-9-]{2,60}$/.test(repo) || !/^[A-Za-z0-9]{2,40}\.zip$/.test(zip))
        return null;
    const name = text(e.name);
    if (!name)
        return null;
    return { id, plugin, repo, zip, name, about: text(e.about), contract: Number(e.contract) || 1 };
}
const readList = (data) => (Array.isArray(data?.addons) ? data.addons : []).map(readOffer).filter((o) => !!o).slice(0, 20);
let offers = readList(safe(() => JSON.parse(localStorage.getItem(KEY) ?? "null")?.list, null));
let at = safe(() => Number(JSON.parse(localStorage.getItem(KEY) ?? "null")?.at) || 0, 0);
let failed = false;
const listeners$1 = new Set();
const publish = () => listeners$1.forEach((fn) => fn());
const installedVersion = (plugin) => safe(() => String(DeckyPluginLoader.plugins.find((p) => p.name === plugin)?.version ?? ""), "");
async function readAddonList(force = false) {
    if (!force && Math.abs(Date.now() - at) < DAY)
        return;
    try {
        const reply = await fetch(LIST, { cache: "no-store" });
        if (!reply.ok)
            throw new Error(String(reply.status));
        const data = await reply.json();
        offers = readList(data);
        at = Date.now();
        failed = false;
        safe(() => localStorage.setItem(KEY, JSON.stringify({ at, list: data })), undefined);
    }
    catch (e) {
        failed = true;
        console.warn("[Vistazo] add-ons list", e);
    }
    publish();
}
// The add-on's latest release: only its own zip, at its own repository's address, with its sum.
async function latest(o) {
    const reply = await fetch(`https://api.github.com/repos/${OWNER}/${o.repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
    });
    if (!reply.ok)
        return null;
    const data = await reply.json();
    const version = /^v(\d+(\.\d+)*)$/.exec(String(data?.tag_name ?? ""))?.[1];
    const asset = (Array.isArray(data?.assets) ? data.assets : []).find((a) => a?.name === o.zip);
    const url = String(asset?.browser_download_url ?? "");
    const hash = /^sha256:([0-9a-f]{64})$/.exec(String(asset?.digest ?? ""))?.[1];
    if (!version || !hash || url !== `https://github.com/${OWNER}/${o.repo}/releases/download/v${version}/${o.zip}`)
        return null;
    return { version, url, hash };
}
// Opens Decky's own dialog to install the add-on, or to update it. Returns "none" when there is
// nothing newer, "failed" when GitHub could not be asked or has no release to trust.
async function installAddon(o) {
    try {
        const release = await latest(o);
        if (!release)
            return "failed";
        const have = installedVersion(o.plugin);
        if (have && !isNewer(release.version, have))
            return "none";
        await DeckyBackend.call("utilities/install_plugin", release.url, o.plugin, release.version, release.hash, have ? UPDATE : INSTALL);
        return "asked";
    }
    catch (e) {
        console.warn("[Vistazo] add-on install", e);
        return "failed";
    }
}
function useAddonList() {
    const [, set] = SP_REACT.useState(0);
    SP_REACT.useEffect(() => {
        const fn = () => set((n) => n + 1);
        listeners$1.add(fn);
        readAddonList();
        // Decky's list of plugins changes when one is installed: looked at again now and then.
        const timer = setInterval(fn, 3000);
        return () => {
            listeners$1.delete(fn);
            clearInterval(timer);
        };
    }, []);
    return {
        offers: offers.map((o) => ({ ...o, installed: installedVersion(o.plugin), tooNew: o.contract > CONTRACT })),
        failed,
    };
}

// A Steam update can rename something our screens read while rendering. Without this, the error
// reaches Steam's own boundary and the whole home or game page is replaced by an error screen;
// with it, only our part goes away and `fallback` (Steam's own content, or nothing) shows instead.
class Guard extends SP_REACT.Component {
    constructor() {
        super(...arguments);
        this.state = { failed: false };
    }
    static getDerivedStateFromError() {
        return { failed: true };
    }
    componentDidCatch(error) {
        console.error(`[Vistazo] ${this.props.name}`, error);
    }
    render() {
        return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
    }
}

// Small CSS Loader themes brought in as options. Their class names are matched by the readable part
// only (the hash after it changes with Steam updates); the volume label has no readable part, so
// that one can stop working after a Steam update.
// "Clean Game Launch" (Niko): a plainer, quicker "launching" screen.
const CLEAN_LAUNCH = `
[class*="applaunchingdetails_ControlOverviewContainer_"], [class*="applaunchingdetails_Divider_"] { display: none; }
[class*="applaunchingdetails_LogoOrTitleContainer_"] { animation-name: vz-slide; animation-duration: 800ms; min-height: 100%; height: 90vh; }
[class*="applaunchingdetails_LaunchStatus_"] { text-transform: uppercase; animation: vz-slide2 1.35s; }
@keyframes vz-slide { 0% { transform: translateY(-100vh) scaleY(2.5) scaleX(.2); transform-origin: 50% 0; filter: blur(40vh); opacity: 0; } 100% { transform: translateY(0) scaleY(1) scaleX(1); transform-origin: 50% 50%; filter: blur(0); opacity: 1; } }
@keyframes vz-slide2 { 0% { transform: translateY(100vh) scaleY(2.5) scaleX(.2); transform-origin: 50% 100%; filter: blur(40vh); opacity: 0; } 100% { transform: translateY(0) scaleY(1) scaleX(1); transform-origin: 50% 50%; filter: blur(0); opacity: 1; } }
`;
// "Hide Volume Label" (Meembles + Star).
const HIDE_VOLUME = `._262HYOO7NeVYCDvFcy8-BF { display: none !important; }`;
const KEYBOARD_RADII = [1, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20];
// "Rounded Keyboard" (CootMoon).
const keyboard = (px) => `
:root { --keyboard-rounding-amount: ${px}px !important; }
.DefaultTheme [class*="virtualkeyboard_KeyboardKey_"] { border-radius: var(--keyboard-rounding-amount); box-shadow: 0 0 2.5px #1d1d1dcf; transform: scale(0.98); }
.DefaultTheme [class*="virtualkeyboard_Touched_"] { z-index: 999; }
.DefaultTheme [class*="virtualkeyboard_KeyboardExtendedRow_"] [class*="virtualkeyboard_KeyboardExtendedKey_"] { border-radius: var(--keyboard-rounding-amount); }
`;
function extrasCss(s) {
    return [
        s.cleanLaunch ? CLEAN_LAUNCH : "",
        s.hideVolume ? HIDE_VOLUME : "",
        s.keyboardRound ? keyboard(s.keyboardRadius) : "",
    ]
        .join("")
        .trim();
}
// White text by default in the menus and settings. Steam's own text there is a pale blue that
// disappears on the black theme. At the lowest priority, so Obsidiana's deliberate greys and its dark
// text on the accent-filled buttons (`.Primary`) still win.
const WHITE_TEXT = `
:where([class*="quickaccessmenu_"] *, [class*="mainmenu_"] *, [class*="gamepadcontextmenu_"] *, [class*="gamepaddialog_"] *, [class*="gamepadtabbedpage_"] *, [class*="gamepadpagedsettings_"] *):not(.Primary):not(.Primary *):not(a) {
  color: var(--obs-text, #ffffff) !important;
}
`;
// Larger text in Steam's settings screens (Obsidiana's "large text" step): the title 28 px, labels
// 19, section titles and descriptions 15, buttons 17.
const COLUMN = '[class*="gamepadpagedsettings_PagedSettingDialog_ContentColumn_"]';
const LARGE_TEXT = `
[class*="3A_c3YHYd4YIjA8Y-olnPl"], .DialogControlsSectionHeader, .DialogSubHeader, ${COLUMN} .SettingsDialogSubHeader { font-size: 15px !important; }
${COLUMN} .DialogHeader { font-size: 28px !important; }
${COLUMN} [class*="gamepaddialog_FieldLabel_"] { font-size: 19px !important; }
${COLUMN} [class*="gamepaddialog_FieldDescription_"] { font-size: 15px !important; }
${COLUMN} button.DialogButton { font-size: 17px !important; }
`;

// Generated by tools/gen-obsidiana.py from tools/obsidiana-shared.css. Do not edit by hand.
const OBSIDIANA_CSS = ":root {\n  --obs-bg: #000000;\n  --obs-surface: #121212;\n  --obs-surface-2: #1c1c1c;\n  --obs-accent: #b8f35a;\n  --obs-accent-rgb: 184, 243, 90;\n  --obs-accent-2: #8fd63f;\n  --obs-on-accent: #0b0f05;\n  --obs-radius: 12px;\n  --obs-ring: var(--obs-accent);\n  --obs-danger: #ff6b6b;\n  --obs-warn: #ffbe5c;\n  --obs-mode: #b9a6ff;\n  --obs-ingame: #5fd8a0;\n  --obs-reward: #f5cf5a;\n}\n[class*=\"gamepadui_BasicHome_\"][class*=\"gamepadui_OpaqueBackground_\"],\n:is([class*=\"gamepadlibrary_GamepadLibrary_\"], .g6lu19dQygE-),\n:is([class*=\"appdetails_ScrollContainer_\"][class*=\"appdetails_Glassy_\"], [data-vz-page]) {\n  background: var(--obs-bg) !important;\n}\n[class*=\"gamepadtabbedpage_Tab_\"] {\n  border-radius: 999px !important;\n  transition: background-color 120ms ease, color 120ms ease;\n}\n[class*=\"libraryassetimage_Container_\"],\n[class*=\"libraryassetimage_GreyBackground_\"],\n:is([class*=\"allcollections_Collection_\"], [class*=\"appportrait_InCollection_\"]) {\n  border-radius: var(--obs-radius) !important;\n}\n[class*=\"libraryassetimage_GreyBackground_\"],\n:is([class*=\"allcollections_Collection_\"], [class*=\"appportrait_InCollection_\"]) {\n  background-color: var(--obs-surface) !important;\n}\n[class*=\"appportrait_LibraryItemBoxShine_\"] {\n  display: none !important;\n}\n[class*=\"basicappdetailssectionstyler_PlaySection_\"] {\n  background-color: rgba(0, 0, 0, 0.72) !important;\n}\n:is([class*=\"appactionbutton_PlayButton_\"], .KdVXoRuMVqo-),\n.romm-btn-play {\n  color: var(--obs-on-accent) !important;\n  border-radius: 12px !important;\n  font-weight: 700 !important;\n}\n:is([class*=\"appactionbutton_PlayButton_\"], .KdVXoRuMVqo-) *,\n.romm-btn-play * {\n  color: var(--obs-on-accent) !important;\n}\nbutton[class*=\"gamepaddialog_Button_\"].DialogButton {\n  border-radius: 10px !important;\n}\nbutton[class*=\"gamepaddialog_Button_\"].DialogButton.gpfocus,\nbutton[class*=\"gamepaddialog_Button_\"].DialogButton.Primary {\n  background: var(--obs-accent) !important;\n  color: var(--obs-on-accent) !important;\n}\n.ModalPosition_Content > div:not(.ModalPosition_TopBar):not(.ModalPosition_Dismiss) {\n  border-radius: var(--obs-radius);\n}\n[class*=\"gamepaddialog_ToggleSwitch_\"][class*=\"gamepaddialog_On_\"] [class*=\"gamepaddialog_ToggleRail_\"] {\n  background: var(--obs-accent) !important;\n}\n[class*=\"gamepadslider_SliderTrack_\"] {\n  --left-track-color: var(--obs-accent) !important;\n}\n[class*=\"quickaccessmenu_QuickAccessMenu_\"],\n:is([class*=\"mainmenu_Menu_\"], .cTzdmBsj0u8-) {\n  background: var(--obs-bg) !important;\n}\n:is([class*=\"mainmenu_Item_\"], .K8qCeOKfwRI-).gpfocus {\n  background: var(--obs-focus-bg) !important;\n  border-radius: 10px !important;\n}\n:is([class*=\"mainmenu_ActiveDot_\"], .qoFVlqx8dbI-) {\n  background: #ececec !important;\n}\n.romm-play-section-row {\n  align-items: center;\n}\n.romm-btn-play {\n  border-radius: 12px !important;\n  font-size: 18px !important;\n  letter-spacing: 0.02em;\n}\n.romm-btn-dropdown {\n  background: var(--obs-accent-2) !important;\n  color: var(--obs-on-accent) !important;\n  border-radius: 12px !important;\n  margin-left: 8px !important;\n  width: 44px !important;\n}\n.romm-btn-dropdown svg { fill: var(--obs-on-accent) !important; color: var(--obs-on-accent) !important; }\n.romm-info-header {\n  font-size: 12px !important;\n  font-weight: 700 !important;\n  letter-spacing: 0.06em !important;\n}\n.romm-info-value {\n  font-size: 16px !important;\n  font-weight: 500 !important;\n  width: auto !important;\n}\n.romm-gear-btn {\n  width: 48px !important;\n  height: 48px !important;\n  border-radius: 10px !important;\n  background: var(--obs-surface-2) !important;\n}\n.romm-tab-bar {\n  justify-content: center !important;\n  gap: 6px;\n  height: auto !important;\n  padding: 14px 24px !important;\n  background: var(--obs-bg) !important;\n}\n.romm-tab {\n  font-size: 14px !important;\n  font-weight: 700 !important;\n  letter-spacing: 0.06em !important;\n  padding: 8px 20px !important;\n  height: auto !important;\n  width: auto !important;\n  border-bottom: none !important;\n  border-radius: 999px !important;\n  color: #c9cdd2 !important;\n}\n.romm-tab-content {\n  background: var(--obs-bg) !important;\n}\n.romm-panel-section-title {\n  font-size: 12px !important;\n  font-weight: 700 !important;\n  letter-spacing: 0.06em !important;\n  color: var(--obs-accent) !important;\n}\n.romm-panel-label { font-size: 13px !important; }\n.romm-panel-tag {\n  border-radius: 999px !important;\n}\n[class*=\"focusring_FocusRing_\"] {\n  border-color: var(--obs-ring) !important;\n}\n.BasicUI [class*=\"sharedappdetailsheader_TopCapsule_\"]:not([class*=\"sharedappdetailsheader_FullscreenEnterStart_\"]):not([class*=\"sharedappdetailsheader_FullscreenEnterDone_\"]) {\n  height: 35vh !important;\n}\n[class*=\"sharedappdetailsheader_HeaderBackgroundImage_\"] {\n  object-position: center 30% !important;\n}\n:is([class*=\"appactionbutton_PlayButtonContainer_\"], .-hiWGIFEsJs-) {\n  background: transparent !important;\n  border-radius: 12px !important;\n  overflow: hidden;\n}\n:is([class*=\"appdetailsplaysection_MenuButton_\"], ._9bDYflwE-1c-) {\n  border-radius: 12px !important;\n}\n.romm-play-section-row :is([class*=\"appactionbutton_PlayButtonContainer_\"], .-hiWGIFEsJs-) {\n  overflow: visible !important;\n  width: auto !important;\n}\n.romm-play-section-row .romm-btn-play.DialogButton {\n  background: linear-gradient(to right, var(--obs-accent), var(--obs-accent-2)) !important;\n  border-radius: 12px !important;\n}\n.romm-play-section-row .romm-btn-dropdown { margin-left: 12px !important; box-shadow: none !important; }\n.romm-gear-btn { box-shadow: none !important; }\n.romm-play-section-row .romm-btn-dropdown {\n  background: var(--obs-surface-2) !important;\n  color: var(--obs-accent) !important;\n}\n.romm-play-section-row .romm-btn-dropdown svg { fill: var(--obs-accent) !important; color: var(--obs-accent) !important; }\n[class*=\"gamepadhomerecentgames_RecentGamesBackgroundImages_\"] {\n  filter: saturate(0.9) brightness(0.55);\n}\n[class*=\"gamepadhomerecentgames_RecentGamesBackgroundContainer_\"]::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 60%, #000 100%);\n  pointer-events: none;\n}\n[class*=\"gamepadhomerecentgames_RecentGamesHeaderLabel_\"] {\n  font-size: 14px !important;\n  font-weight: 600 !important;\n  letter-spacing: normal !important;\n  text-transform: none !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n[class*=\"basicgamecarousel_Featured_\"] [class*=\"appportrait_LibraryItemBox_\"] {\n  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);\n}\n[class*=\"basicgamecarousel_BasicGameCarouselItem_\"]:not(:has([class*=\"basicgamecarousel_Featured_\"])) [class*=\"appportrait_LibraryItemBox_\"]:not(.gpfocus) {\n  opacity: 0.85;\n}\n[class*=\"basicgamecarousel_CarouselGameLabel_\"] [class*=\"appportrait_Message_\"] {\n  font-size: 22px !important;\n  font-weight: 700 !important;\n}\n[class*=\"basicgamecarousel_CarouselGameLabel_\"] [class*=\"appportrait_SubMessage_\"],\n[class*=\"basicgamecarousel_Play_\"] {\n  color: var(--obs-accent) !important;\n  font-size: 13px !important;\n  letter-spacing: 0.04em;\n}\n:is([class*=\"recentlycompleted_Header_\"], .fWRX0yh9hj0-),\n:is([class*=\"homestorecarousel_Header_\"], .fWRX0yh9hj0-),\n:is([class*=\"recentlycompleted_Header_\"], .fWRX0yh9hj0-) *,\n:is([class*=\"homestorecarousel_Header_\"], .fWRX0yh9hj0-) * {\n  font-size: 14px !important;\n  font-weight: 600 !important;\n  letter-spacing: normal !important;\n  text-transform: none !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n[class*=\"gamepadhomewhatsnew_LibraryHomeWhatsNew_\"] .ReactVirtualized__Grid__innerScrollContainer > div > div > div:nth-child(2) {\n  border-radius: var(--obs-radius);\n  overflow: hidden;\n  background: var(--obs-surface) !important;\n}\n[class*=\"gamepadhomewhatsnew_LibraryHomeWhatsNew_\"] .ReactVirtualized__Grid__innerScrollContainer > div > div > div:nth-child(2) > div:last-child {\n  background: var(--obs-surface) !important;\n}\n[class*=\"gamepadhomewhatsnew_LibraryHomeWhatsNew_\"] .gpfocus,\n[class*=\"recentlycompleted_RecentlyCompletedItem_\"].gpfocus,\n[class*=\"gamecapsule_GameCapsule_\"].gpfocus {\n  box-shadow: var(--obs-glow) !important;\n  border-radius: var(--obs-radius);\n}\n[class*=\"recentlycompleted_RecentlyCompletedItem_\"] {\n  background: var(--obs-surface) !important;\n  border-radius: var(--obs-radius) !important;\n  overflow: hidden;\n}\n[class*=\"recentlycompleted_BottomSection_\"] { background: var(--obs-surface-2) !important; }\n[class*=\"appportrait_LibraryItemBox_\"],\n[class*=\"appportrait_LibraryItemBox_\"] [class*=\"libraryassetimage_Container_\"],\n[class*=\"basicgamecarousel_BasicGameCarouselItemMediaContainer_\"] [class*=\"libraryassetimage_Container_\"] {\n  border-radius: var(--obs-radius) !important;\n  overflow: hidden !important;\n}\n[class*=\"appportrait_LibraryItemBox_\"] [class*=\"libraryassetimage_Image_\"],\n[class*=\"basicgamecarousel_BasicGameCarouselItemMediaContainer_\"] [class*=\"libraryassetimage_Image_\"] {\n  border-radius: var(--obs-radius) !important;\n}\n:root { --obs-glow: 0 0 0 1.5px var(--obs-ring); --obs-motion: 0; }\n[class*=\"backgroundglass_DrawBackground_\"] {\n  background-color: rgba(0, 0, 0, 0.9) !important;\n  backdrop-filter: none !important;\n}\n[class*=\"quickaccessmenu_Title_\"] { background: #000 !important;}\n[class*=\"quickaccessmenu_Tabs_\"]::after { display: none !important; }\n[class*=\"quickaccessmenu_Tab_\"][class*=\"quickaccessmenu_Selected_\"] {\n  background: transparent !important;\n  border-radius: 12px !important;\n}\n[class*=\"quickaccesscontrols_PanelSection_\"] {\n  margin: 2px 8px 12px !important;\n}\n[class*=\"quickaccesscontrols_PanelSectionTitle_\"] {\n  color: rgba(255, 255, 255, 0.5) !important;\n  text-transform: none !important;\n  letter-spacing: 0 !important;\n}\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-)::after { display: none !important; }\n[class*=\"gamepaddialog_StandaloneFieldSeparator_\"] { background: transparent !important; }\n[class*=\"quickaccesscontrols_EmptyNotifications_\"]::before { border: none !important; }\n[class*=\"gamepaddialog_ToggleRail_\"] { background: rgba(255, 255, 255, 0.14) !important; }\n[class*=\"gamepaddialog_ToggleRail_\"]::before { background: var(--obs-accent) !important; }\n[class*=\"gamepaddialog_ToggleSwitch_\"] { background: #d6d6d6 !important; box-shadow: none !important; }\n[class*=\"gamepadslider_SliderHandle_\"] {\n  background: var(--obs-accent) !important;\n  box-shadow: none !important;\n  transform: scale(0.7);\n}\nbutton[class*=\"gamepaddialog_Button_\"].DialogButton:not(.Primary) {\n  background: rgba(255, 255, 255, 0.06) !important;\n  color: #dcdcdc !important;\n  border: none !important;\n}\nbutton[class*=\"gamepaddialog_Button_\"].DialogButton.gpfocus:not(.Primary) {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n}\n[class*=\"gamepadcontextmenu_contextMenuItem_\"].gpfocus,\n[class*=\"gamepadcontextmenu_contextMenuItem_\"][class*=\"gamepadcontextmenu_Focused_\"] {\n  color: var(--obs-focus-fg) !important;\n}\n:is([class*=\"header_Header_\"], .fWRX0yh9hj0-)::before,\n[class*=\"gamepadtabbedpage_TabHeaderRowWrapper_\"]::before {\n  background: #000 !important;\n}\n[class*=\"footer_BasicFooter_\"] {\n  background: #000 !important;\n  border-top: none !important;\n}\n[class*=\"gamepadtabbedpage_Tab_\"][class*=\"gamepadtabbedpage_Selected_\"] {\n  background: transparent !important;\n  box-shadow: none !important;\n}\n[class*=\"gamepadtabbedpage_Tab_\"][class*=\"gamepadtabbedpage_Selected_\"] * {\n  color: #ffffff !important;\n}\n[class*=\"gamepadtabbedpage_Glyphs_\"] img { opacity: 0.35; }\n[class*=\"appgrid_AppGridSectionHeader_\"]::after { display: none !important; }\n[class*=\"appgrid_AppGridSectionHeader_\"] { box-shadow: none !important; }\n[class*=\"appportrait_LibraryItemBox_\"],\n:is([class*=\"allcollections_Collection_\"], [class*=\"appportrait_InCollection_\"]) { box-shadow: none !important; }\n[class*=\"appportrait_LibraryItemBox_\"].gpfocus { outline: 1.5px solid var(--obs-ring) !important; outline-offset: var(--obs-ring-gap) !important; }\n[class*=\"gamepadsearch_GamepadSearch_\"] { background: #000 !important; }\n[class*=\"searchbar_SearchFieldBackground_\"],\n[class*=\"searchbar_SearchFieldBackground_\"]:is([class*=\"searchbar_WhiteBackground_\"], ._5Q30t2I8sJU-) {\n  background: rgba(255, 255, 255, 0.08) !important;\n}\n[class*=\"searchbar_SearchBox_\"] { color: #ececec !important; caret-color: var(--obs-accent); }\n[class*=\"gamepadpagedsettings_PagedSettingsDialog_\"],\n.gamepadpagedsettings_PagedSettingsDialog_PageListColumn_2EZ3o,\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle {\n  background: #000 !important;\n}\n[class*=\"gamepadpage_GamepadPage_\"] { background: #000 !important; }\n.gamepadpagedsettings_PagedSettingsDialog_PageListColumn_2EZ3o .gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r {\n  background: transparent !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r[class*=\"gamepadpagedsettings_Active_\"]::before,\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r[class*=\"gamepadpagedsettings_Active_\"]::after {\n  display: none !important;\n}\n.gamepadpagedsettings_PagedSettingsDialog_PageListColumn_2EZ3o .gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r.gpfocus {\n  border-radius: 12px !important;\n}\n.PageListColumn > .gamepadpagedsettings_PagedSettingsDialog_PageList_3c_Jp { padding-top: 46px !important; }\n[class*=\"controllerconfigurator_ControllerConfiguratorMain_\"],\n[class*=\"controllerconfigurator_TopSection_\"],\n[class*=\"controllerconfigurator_BottomSection_\"] { background: var(--obs-bg) !important; }\n[class*=\"controllerconfigurator_BottomSection_\"] :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-):not(.gpfocus):not(.gpfocuswithin) { background: var(--obs-surface) !important; }\n[class*=\"controllerconfigurator_BottomSection_\"] :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-) { border-radius: var(--obs-radius) !important; }\n._RiDEAdV4_Reset {\n  text-transform: none !important;\n  letter-spacing: 0 !important;\n  font-size: var(--obs-fs-section) !important;\n  font-weight: 600 !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n.DialogControlsSectionHeader {\n  text-transform: none !important;\n  letter-spacing: 0 !important;\n  border-bottom: none !important;\n  font-size: var(--obs-fs-section) !important;\n  font-weight: 600 !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n  padding-left: 16px !important;\n}\n.DialogLabel { text-transform: none !important; letter-spacing: 0 !important; }\na[href]:not([class]) { color: var(--obs-accent) !important; }\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-) {\n  background: transparent !important;\n}\n[class*=\"appgrid_Rule_\"] { display: none !important; }\n[class*=\"searchbar_SearchIconLeft_\"] { color: rgba(255, 255, 255, 0.6) !important; }\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r { border-left: none !important; }\n:is([class*=\"virtualkeyboard_Keyboard_\"], .Panel[class*=\"Layout_\"]:has([class*=\"virtualkeyboard_KeyboardKey_\"]),\n    .Panel:has(> [class*=\"Row_\"] [class~='KeyTheme_SwitchKeys_ABC'])) {\n  background: #000 !important;\n  --key-shift-label-color: #aaa !important;\n  --key-focused-shift-label-color: #ddd !important;\n  --key-deadkeyinactive-color: #aaa !important;\n  --key-deadkeyactive-color: var(--obs-accent) !important;\n  --key-focused-action-button-left-color: #fff !important;\n  --key-focused-action-button-right-color: #fff !important;\n}\n[class*=\"virtualkeyboard_KeyboardKey_\"] {\n  background: var(--obs-surface) !important;\n  border-radius: 8px !important;\n  box-shadow: none !important;\n  animation: none !important;\n  color: #ececec !important;\n}\n[class*=\"virtualkeyboard_KeyboardKey_\"]:is([class~='KeyTheme_Tab'], [class~='KeyTheme_CapsLock'], [class~='KeyTheme_Shift'],\n  [class~='KeyTheme_Backspace'], [class~='KeyTheme_Enter'], [class~='KeyTheme_AltGr'], [class~='KeyTheme_SwitchKeys_Steam'], [class~='KeyTheme_SwitchKeys_ABC'],\n  [class~='KeyTheme_ArrowLeft'], [class~='KeyTheme_ArrowRight'], [class~='KeyTheme_VKClose'], [class~='KeyTheme_VKPaste'],\n  [class*=\"virtualkeyboard_KeyboardKeyDeadKey_\"], .YmWBElpK1PI-) {\n  background: transparent !important;\n  color: #bbb !important;\n}\n[class*=\"virtualkeyboard_KeyboardKey_\"]:is([class*=\"virtualkeyboard_Focused_\"], .gpfocus, ._pLfQJE2o_Touched) {\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n  color: var(--obs-focus-fg) !important;\n}\n[class*=\"virtualkeyboard_KeyboardKey_\"]:is(:active, [class*=\"virtualkeyboard_PressedDown_\"]) {\n  background: rgba(var(--obs-accent-rgb), 0.24) !important;\n}\n[class*=\"virtualkeyboard_KeyboardKey_\"]:is([class*=\"virtualkeyboard_ToggleOn_\"], [class*=\"virtualkeyboard_ShiftActive_\"],\n  .ASUFrmVCLl8-, [class*=\"virtualkeyboard_KeyboardKeyDeadKeyActive_\"]) { color: var(--obs-accent) !important; }\n.friendlist.GamepadMode { background: #000 !important; }\n.friendGroup { border-top: none !important; }\n.friendListButton.AddFriendButton { background: transparent !important; }\n.friendListButton.AddFriendButton.gpfocus { color: var(--obs-focus-fg) !important; }\n.FriendsListSteamDeckTabs img { opacity: 0.35; }\n.FriendsListTab svg { opacity: 0.4; }\n.FriendsListTab.Active svg { opacity: 1; color: #ffffff !important;}\n.groupCount { color: rgba(255, 255, 255, 0.4) !important; }\n.avatarStatus { display: none !important; }\n.ChatRoomGroupAvatar, .ChatRoomMultiFriendAvatar { border: none !important; box-shadow: none !important; }\n.friend.ingame, .friend.ingame .labelHolder > :first-child * { color: #ececec !important; }\n.friend.ingame .labelHolder > :last-child * { color: var(--obs-ingame) !important; }\n.friend.online, .friend.online .labelHolder > :first-child * { color: #ececec !important; }\n.friend.online .labelHolder > :last-child * { color: rgba(255, 255, 255, 0.6) !important; }\n.friend.online.awayOrSnooze .labelHolder > :first-child * { color: rgba(255, 255, 255, 0.6) !important; }\n.friend.online.awayOrSnooze .labelHolder > :last-child * { color: rgba(242, 201, 76, 0.75) !important; }\n.friend.offline, .friend.offline * { color: rgba(255, 255, 255, 0.35) !important; }\n.friend.offline img { opacity: 0.5; }\n.friend.gpfocus {\n  box-shadow: none !important;\n}\n.friend .labelHolder svg, .friend .labelHolder svg * { fill: rgba(255, 255, 255, 0.5) !important; }\n[class*=\"chattabs_ChatTab_\"] { background: #000 !important; }\n:is([class*=\"insetshadow_FriendListInsetShadowTop_\"], ._sMvY9Kag_FriendsListInsetShadowCtn > div:empty) {\n  display: none !important;\n}\n.ChatHistorySelector, .FriendChatTypingNotification { background: transparent !important; }\n.preHorizDivider, .horizDivider { background: transparent !important; }\n[class*=\"chatentry_chatEntryControls_\"] {\n  background: rgba(255, 255, 255, 0.07) !important;\n  box-shadow: none !important;\n  border-radius: 12px !important;\n}\n.oneOnOneVoiceChatButton, .inviteAnotherFriendButton {\n  color: rgba(255, 255, 255, 0.5) !important;\n}\n.oneOnOneVoiceChatButton.gpfocus, .inviteAnotherFriendButton.gpfocus {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n}\n[class*=\"basicappdetailssectionstyler_PlaySection_\"],\n.romm-tab-bar,\n.romm-tab-content {\n  backdrop-filter: none !important;\n}\n:is([class*=\"appactionbutton_PlayButton_\"], .KdVXoRuMVqo-),\n.romm-btn-play {\n  box-shadow: none !important;\n}\n.romm-tab-bar { border-bottom: none !important; }\n.romm-tab.romm-tab-active {\n  background: transparent !important;\n  color: var(--obs-accent) !important;\n}\n.romm-tab.gpfocus:not(.romm-tab-active) {\n  background: rgba(255, 255, 255, 0.06) !important;\n  color: #ececec !important;\n}\n.romm-panel-tag {\n  background: transparent !important;\n  padding: 0 !important;\n  color: rgba(255, 255, 255, 0.6) !important;\n}\n#quickaccess_content_999 [class*=\"quickaccessmenu_Title_\"] [class*=\"gamepaddialog_Button_\"] {\n  background: transparent !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n#quickaccess_content_999 [class*=\"quickaccessmenu_Title_\"] [class*=\"gamepaddialog_Button_\"].gpfocus {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n}\n#quickaccess_content_999 [class*=\"gamepaddialog_Button_\"]:has(> div[style*=\"space-between\"] > svg:first-child) {\n  background: transparent !important;\n  padding-left: 12px !important;\n  color: #ececec !important;\n}\n#quickaccess_content_999 [class*=\"gamepaddialog_Button_\"] > div[style*=\"space-between\"]:has(> svg:first-child) {\n  justify-content: flex-start !important;\n  gap: 16px;\n}\n#quickaccess_content_999 [class*=\"gamepaddialog_Button_\"] > div[style*=\"space-between\"] > svg:first-child {\n  width: 20px; height: 20px; flex: none;\n  opacity: 0.5;\n}\n#quickaccess_content_999 [class*=\"gamepaddialog_Button_\"].gpfocus:has(> div[style*=\"space-between\"] > svg:first-child) {\n  box-shadow: none !important;\n  border-radius: 12px !important;\n  color: var(--obs-focus-fg) !important;\n}\n#quickaccess_content_999 [class*=\"gamepaddialog_Button_\"].gpfocus > div[style*=\"space-between\"] > svg:first-child { opacity: 1; }\n[class*=\"gamepaddialog_FieldLabel_\"] span[style*=\"color: inherit\"] {\n  color: rgba(255, 255, 255, 0.45) !important;\n  font-weight: 400;\n}\nbutton.DialogButton[class*=\"gamepaddialog_Button_\"]:has(> div[style*=\"min-width: 180px\"]),\nbutton.DialogButton[class*=\"gamepaddialog_Button_\"][style*=\"width: 40px\"][style*=\"flex-direction: column\"] {\n  background: transparent !important;\n  box-shadow: none !important;\n  color: rgba(255, 255, 255, 0.45) !important;\n}\n[class*=\"gamepaddialog_Button_\"] > div[style*=\"min-width: 180px\"] {\n  min-width: 0 !important;\n  gap: 10px;\n}\nbutton.DialogButton[class*=\"gamepaddialog_Button_\"].gpfocus:has(> div[style*=\"min-width: 180px\"]),\nbutton.DialogButton[class*=\"gamepaddialog_Button_\"].gpfocus[style*=\"width: 40px\"][style*=\"flex-direction: column\"] {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n}\nbutton.DialogButton[class*=\"gamepaddialog_Button_\"] > div[style*=\"min-width: 180px\"] > svg { display: none; }\n#quickaccess_content_999 [class*=\"quickaccessmenu_Title_\"] { z-index: 2; padding-bottom: 14px !important; }\n[class*=\"quickaccessmenu_Tab_\"] svg { color: rgba(255, 255, 255, 0.45); }\n[class*=\"quickaccessmenu_Tab_\"][class*=\"quickaccessmenu_Selected_\"] svg { color: #ffffff !important; }\n[class*=\"quickaccessmenu_Tab_\"].gpfocus {\n  background: var(--obs-focus-bg) !important;\n  border-radius: 12px;\n}\n[class*=\"quickaccessmenu_Tab_\"].gpfocus svg { color: var(--obs-focus-fg) !important; }\n[class*=\"quickaccesscontrols_PanelSectionTitle_\"] { font-size: 15px !important; }\n#quickaccess_content_999 [class*=\"gamepaddialog_Button_\"]:has(> div[style*=\"space-between\"] > svg:first-child) {\n  font-size: 17px !important;\n  padding-top: 12px !important;\n  padding-bottom: 12px !important;\n}\n[class*=\"focusring_FocusRing_\"] {\n  outline: 1.5px solid var(--obs-ring) !important;\n}\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin,\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocus {\n  background: var(--obs-focus-bg) !important;\n}\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocus [class*=\"gamepaddialog_FieldLabel_\"],\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocus [class*=\"gamepaddialog_FieldLabel_\"] * { color: var(--obs-focus-fg) !important; }\n.friend.gpfocus .labelHolder > :first-child * { color: var(--obs-focus-fg) !important; }\n.friend.gpfocus { background: var(--obs-focus-bg) !important; border-radius: 10px !important; }\n[class*=\"gamepadcontextmenu_contextMenuContents_\"] {\n  padding: 6px !important;\n  border-radius: 16px !important;\n  background: #141414 !important;\n}\n[class*=\"gamepadcontextmenu_contextMenuItem_\"] {\n  background: transparent !important;\n  border-radius: 10px !important;\n  padding: 10px 14px !important;\n  margin: 2px 0 !important;\n}\n[class*=\"gamepadcontextmenu_BasicContextMenuHeader_\"] {\n  margin-bottom: 10px !important;\n  font-size: 15px !important;\n  font-weight: 500 !important;\n  color: rgba(255, 255, 255, 0.6) !important;\n}\n[tone=\"destructive\"].gpfocus {\n  color: var(--obs-warn) !important;\n}\n[role=\"menu\"] > :not([tone]):not([role=\"separator\"]) + [tone=\"destructive\"].gpfocus {\n  color: var(--obs-danger) !important;\n}\n[class*=\"gamepadcontextmenu_ContextMenuSeparator_\"] {\n  margin: 4px 14px !important;\n  background: rgba(255, 255, 255, 0.08) !important;\n}\n#quickaccess_content_999 [class*=\"gamepaddialog_Button_\"]::before { box-shadow: none !important; }\n:is([class*=\"appactionbutton_PlayButton_\"], .KdVXoRuMVqo-),\n.romm-btn-play { background: var(--obs-accent) !important; }\n:is([class*=\"appactionbutton_PlayButton_\"], .KdVXoRuMVqo-).gpfocus,\n.romm-btn-play.gpfocus { box-shadow: none !important; }\n._3Fjw7Sm_QUgOr8r3khWTSm { backdrop-filter: none !important; background: none !important; }\n._294HV0se7vdDLPe-RvRZbb {\n  height: 210px !important;\n  background: transparent !important;\n  -webkit-mask-image: linear-gradient(to bottom, #000 35%, transparent 100%);\n}\n._294HV0se7vdDLPe-RvRZbb img { filter: brightness(0.5); object-position: center 30%; }\n._3FQHgRosfNJYE44Fsd_U6z { background: #000 !important; }\n._1UXC2lGcmNTGepRJTwtuH0 { background: transparent !important; }\n._36Dp_CLuZbFCm7KDc9tbCv { min-height: 0 !important; }\n._36Dp_CLuZbFCm7KDc9tbCv ._2iGYYePQN5QQzHWNLybmd4 { padding: 4px 0 0 !important; }\n._36Dp_CLuZbFCm7KDc9tbCv ._2SjmZt7H8ly6xW3pCbiuwG { display: none !important; }\n._36Dp_CLuZbFCm7KDc9tbCv .Pr0VCo6YB9GN5VnGd_wvF {\n  flex-direction: row !important;\n  align-items: center !important;\n  gap: 28px;\n}\n._36Dp_CLuZbFCm7KDc9tbCv ._3wNylaCAUJ8XtRM6mu2C0k { flex: none;font-size: 26px !important; font-weight: 700;}\n._36Dp_CLuZbFCm7KDc9tbCv .Pr0VCo6YB9GN5VnGd_wvF > :last-child { flex: 1; min-width: 0; }\n._gDkIgrqhJq-FtbuR9wJi { background: transparent !important; padding: 8px 16px !important; }\n._1-nHjRywUoX7Mpyc6JOPaQ { background: rgba(255, 255, 255, 0.14) !important; }\n._2Kmn7fJOkLT4KyWl467a9M { background: transparent !important; }\n._2Kmn7fJOkLT4KyWl467a9M ._2V2sHETNfa62yMoDwSF3_t { box-shadow: none !important; border-radius: 10px; }\n._2Kmn7fJOkLT4KyWl467a9M ._17dhGq-FsL8xZBes7dOOlN { font-size: 18px !important; color: #ececec !important; }\n._2Kmn7fJOkLT4KyWl467a9M.gpfocus ._17dhGq-FsL8xZBes7dOOlN { color: var(--obs-focus-fg) !important; }\n#quickaccess_content_999 { scroll-padding-top: 72px; }\n[role=\"menu\"]:has(> [role=\"separator\"] ~ [role=\"separator\"] ~ [role=\"separator\"])\n  > [tone=\"destructive\"]:not(:has(~ [tone=\"destructive\"])).gpfocus {\n  color: var(--obs-mode) !important;\n}\n[class*=\"searchbar_SearchFieldBackground_\"] {\n  clip-path: inset(5px 6px 5px 8px round 12px);\n}\n[class*=\"allcollections_CollectionLabel_\"] {\n  text-transform: none !important;\n  letter-spacing: 0 !important;\n  font-weight: 600 !important;\n  font-size: 17px !important;\n  line-height: 1.25 !important;\n  overflow-wrap: anywhere;\n  padding: 0 12px;\n}\n[class*=\"gamepadtabbedpage_TabRowTabs_\"] {\n  overflow: hidden;\n  -webkit-mask-image: linear-gradient(to right, transparent 0, #000 56px, #000 calc(100% - 56px), transparent 100%);\n}\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r {\n  margin: 0 10px !important;\n  padding-left: 14px !important;\n  padding-right: 14px !important;\n  border-radius: 10px !important;\n}\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r[class*=\"gamepadpagedsettings_Active_\"]:not(.gpfocus) {\n  color: #ffffff !important;\n  font-weight: 700 !important;\n}\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r.gpfocus.gpfocuswithin {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n}\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin,\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocus { border-radius: 14px !important; }\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin [class*=\"gamepaddialog_FieldLabel_\"],\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin [class*=\"gamepaddialog_FieldLabel_\"] * { color: var(--obs-focus-fg) !important; }\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r ._4hESt2MY_ScaledChildren { transform: none !important; }\n._ZSDYGBEE_FakeContainer,\n._L9JpLJcP_RecordingModeOption,\n[class*=\"familysharedcomponents_FamilyMemberRow_\"] {\n  background: var(--obs-surface) !important;\n  border-color: transparent !important;\n  border-radius: 14px !important;\n}\n._L9JpLJcP_RecordingModeOption.gpfocus,\n[class*=\"familysharedcomponents_FamilyMemberRow_\"].gpfocus { background: var(--obs-focus-bg) !important; }\n._L9JpLJcP_Pip {\n  background: transparent !important;\n  border: 2px solid rgba(255, 255, 255, 0.45) !important;\n}\n._L9JpLJcP_Pip._L9JpLJcP_ActivePip {\n  background: var(--obs-accent) !important;\n  border-color: var(--obs-accent) !important;\n  box-shadow: inset 0 0 0 4px var(--obs-surface);\n}\n[class*=\"familysharedcomponents_MeBadge_\"] {\n  background: #ececec !important;\n  color: var(--obs-on-accent) !important;\n  border-radius: 6px !important;\n  padding: 0 6px !important;\n}\n:is(._o3QomEE0_TopSection, .-XITyBpX2sc-):has(> [class*=\"downloads_Section_\"]:empty) { height: 56px !important; min-height: 0 !important; }\n[class*=\"downloads_Section_\"] { background: #000 !important; }\n:is([class*=\"downloads_SectionItem_\"], .JrWOCrOivs0-) {\n  background: var(--obs-surface) !important;\n  border-radius: 14px !important;\n}\n:is([class*=\"downloads_SectionItem_\"], .JrWOCrOivs0-).gpfocus,\n:is([class*=\"downloads_SectionItem_\"], .JrWOCrOivs0-).gpfocuswithin { background: var(--obs-focus-bg) !important; }\n[class*=\"downloads_PatchNotes_\"],\n[class*=\"downloads_PatchNotes_\"] * { color: rgba(255, 255, 255, 0.7) !important; }\n:is([class*=\"downloads_DownloadsPage_\"], .kBw3oxuz7a0-) { background: #000 !important; }\n:is(._o3QomEE0_TopSection, .-XITyBpX2sc-) { box-shadow: none !important; }\n[class*=\"downloads_TopBar_\"] { display: none !important; }\n.DialogInput,\n.DialogInput:focus,\n.DialogInput.gpfocus {\n  background: rgba(255, 255, 255, 0.08) !important;\n  color: #ececec !important;\n  border: none !important;\n  border-radius: 10px !important;\n  padding-left: 14px !important;\n}\n.DialogInput:focus,\n.DialogInput.gpfocus,\n.DialogInput_Wrapper.gpfocuswithin .DialogInput {\n  background: var(--obs-focus-bg) !important;\n  box-shadow: inset 0 0 0 1.5px var(--obs-ring) !important;\n}\n[class*=\"friendinvites_InvitesList_\"] { background: #000 !important; }\n[class*=\"friendinvites_FriendCode_\"] {\n  background: var(--obs-surface) !important;\n  border-radius: 14px !important;\n}\n[class*=\"friendinvites_Code_\"] {\n  color: #ffffff !important;\n  letter-spacing: 1px;\n  font-variant-numeric: tabular-nums;\n}\n[class*=\"gamepadpage_GamepadPage_\"]:has(._mP9RJOCZ_TopList:empty) [class*=\"focusring_FocusRing_\"] { outline: none !important; }\n[class*=\"accountpanel_AccountPanelPage_\"] > :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-):not([class*=\"gamepaddialog_WithChildrenBelow_\"]) { background: var(--obs-surface) !important; border-radius: 14px !important; margin-bottom: 8px !important; }\n[class*=\"accountpanel_AccountPanelPage_\"] > :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin, [class*=\"accountpanel_AccountPanelPage_\"] > :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocus { background: var(--obs-focus-bg) !important; }\n[class*=\"customizationsettings_PreviewImage_\"] { border-radius: 10px !important; }\n[class*=\"standardtemplates_AvatarStatus_\"] { display: none !important; }\n[class*=\"notificationcontent_FriendInGameAppColor_\"] { color: var(--obs-ingame) !important; }\n[class*=\"standardtemplates_Timestamp_\"] { color: rgba(255, 255, 255, 0.45) !important; }\n[class*=\"standardtemplates_StandardTemplateContainer_\"]::before { display: none !important; }\n[class*=\"standardtemplates_NewIndicator_\"] circle { fill: #ececec !important; color: #ececec !important; }\n[class*=\"standardtemplates_NewIndicator_\"] svg { filter: none !important; }\n[class*=\"gamepaddialog_FieldLabel_\"]:has(> [class*=\"gamepadslider_DescriptionValue_\"]) { flex-wrap: wrap !important; row-gap: 2px; }\n[class*=\"gamepaddialog_FieldLabel_\"] > [class*=\"gamepadslider_LabelText_\"] { white-space: nowrap !important; }\n[class*=\"gamepaddialog_FieldLabel_\"] > [class*=\"gamepadslider_DescriptionValue_\"] { margin-left: auto !important; white-space: nowrap !important;}\n[class*=\"systemmanagement_Heading_\"] { color: rgba(255, 255, 255, 0.6) !important; font-size: 17px !important; font-weight: 600 !important; }\n[class*=\"quickaccessmenu_Title_\"] { box-shadow: 0 10px 0 #000 !important; }\n[class*=\"gamepadslider_SliderNotchLabel_\"] { text-transform: none !important; letter-spacing: -0.2px !important; font-size: 12px !important; }\n[class*=\"gamepadslider_SliderNotch_\"]:first-child [class*=\"gamepadslider_SliderNotchLabel_\"] { align-self: flex-start !important; margin-left: -16px !important; }\n[class*=\"gamepadslider_SliderNotch_\"]:last-child [class*=\"gamepadslider_SliderNotchLabel_\"] { align-self: flex-end !important; }\n[id^=\"quickaccess_content_\"] [class*=\"gamepaddialog_FieldChildrenWithIcon_\"]:has(.SliderControlPanelGroup) { min-width: 0 !important; width: 100% !important; }\n[id^=\"quickaccess_content_\"] [class*=\"gamepadslider_SliderNotchLabel_\"] { font-size: 11px !important; }\n[id^=\"quickaccess_content_\"] [class*=\"gamepadslider_SliderNotch_\"]:first-child [class*=\"gamepadslider_SliderNotchLabel_\"] { margin-left: -10px !important; }\n[id^=\"quickaccess_content_\"] :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin:has(button.DialogButton.gpfocus) { background: transparent !important; outline-color: transparent !important; }\n[class*=\"gamepaddialog_ToggleSwitch_\"] { border-color: transparent !important; }\n[class*=\"gamepaddialog_Toggle_\"]::after { display: none !important; }\n[class*=\"standardtemplates_PinnedTemplate_\"], [class*=\"standardtemplates_StandardTemplateContainer_\"] { border-radius: 10px !important; }\n[class*=\"standardtemplates_PinnedTemplate_\"].gpfocus, [class*=\"standardtemplates_StandardTemplateContainer_\"].gpfocus { background: var(--obs-focus-bg) !important; }\n[class*=\"shorttemplates_StandardTemplateContainer_\"] { border-radius: 10px !important; }\n[class*=\"shorttemplates_StandardTemplateContainer_\"].gpfocus {\n  background: var(--obs-focus-bg) !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -2px !important;\n}\n[class*=\"standardtemplates_PinnedTemplate_\"].gpfocus *, [class*=\"standardtemplates_StandardTemplateContainer_\"].gpfocus [class*=\"standardtemplates_Title_\"] { color: var(--obs-focus-fg) !important; }\n[class*=\"downloads_Button_\"] svg { color: inherit !important; fill: currentColor; }\n.gpfocus :is([class*=\"downloads_SectionItem_\"], .JrWOCrOivs0-) [class*=\"downloads_Button_\"].DialogButton.DialogButton.DialogButton { background: var(--obs-accent) !important; color: var(--obs-on-accent) !important; }\n:is([class*=\"mainmenu_Item_\"], .K8qCeOKfwRI-):is([class*=\"mainmenu_Item_\"], .K8qCeOKfwRI-) { margin: 0 10px !important; padding-left: 14px !important; transform: none !important; position: relative !important; }\n:is([class*=\"mainmenu_ActiveDot_\"], .qoFVlqx8dbI-) { left: -8px !important; width: 4px !important; border-radius: 2px !important; }\n[class*=\"progressbar_Percent_\"] { background: var(--obs-reward) !important; }\n[class*=\"gamepadtabbedpage_Tab_\"]:not([class*=\"gamepadtabbedpage_Selected_\"]),\n[class*=\"gamepadtabbedpage_Tab_\"]:not([class*=\"gamepadtabbedpage_Selected_\"]) * { color: rgba(255, 255, 255, 0.45) !important; }\n:root {\n  --obs-fs-title: 26px;\n  --obs-fs-label: 17px;\n  --obs-fs-section: 14px;\n  --obs-fs-desc: 13.5px;\n  --obs-fs-button: 16px;\n}\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle .DialogHeader {\n  font-size: var(--obs-fs-title) !important;\n  line-height: 1.2 !important;\n  letter-spacing: -0.2px;\n  margin-bottom: 16px !important;\n}\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle .SettingsDialogSubHeader {\n  font-size: var(--obs-fs-section) !important;\n  font-weight: 600 !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n  padding-left: 16px !important;\n  margin-bottom: 8px !important;\n}\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-) {\n  padding: 14px 16px !important;\n  margin-top: 4px !important;\n  border-radius: 14px !important;\n}\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle [class*=\"gamepaddialog_FieldLabel_\"] {\n  font-size: var(--obs-fs-label) !important;\n  font-weight: 500 !important;\n  line-height: 1.3 !important;\n}\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle [class*=\"gamepaddialog_FieldDescription_\"] {\n  font-size: var(--obs-fs-desc) !important;\n  line-height: 1.4 !important;\n  color: rgba(255, 255, 255, 0.6) !important;\n}\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle button.DialogButton {\n  min-height: 44px !important;\n  padding: 0 20px !important;\n  border-radius: 12px !important;\n  font-size: var(--obs-fs-button) !important;\n  font-weight: 500 !important;\n}\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle button.DialogButton:has(.DialogDropDown_CurrentDisplay) { padding: 0 10px 0 14px !important; font-weight: 400 !important; }\n.gamepadpagedsettings_PagedSettingDialog_ContentColumn_3JPle [class*=\"gamepaddialog_Toggle_\"] {\n  transform: scale(1.2);\n  transform-origin: right center;\n}\n[class*=\"appdetailsplaysection_PlayBarLabel_\"] {\n  text-transform: none !important;\n  letter-spacing: normal !important;\n  font-size: 14px !important;\n  font-weight: 500 !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n[class*=\"systemmanagement_Heading_\"] [class*=\"systemmanagement_Text_\"] {\n  text-transform: none !important;\n  letter-spacing: normal !important;\n  font-size: inherit !important;\n  color: inherit !important;\n}\n[class*=\"quickaccesscontrols_BatteryProjectedLabel_\"] {\n  text-transform: none !important;\n  font-size: 13px !important;\n  font-weight: 500 !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n.tab_Soundtrack [class*=\"soundtrackcontrols_QuickAccess_\"] {\n  padding-left: 24px !important;\n  padding-right: 24px !important;\n}\n[class*=\"appgrid_LibraryImageBackgroundGlow_\"] { display: none !important; }\n[class*=\"gamepadtabbedpage_TabTitle_\"] {\n  text-transform: none !important;\n  letter-spacing: normal !important;\n  font-size: 15px !important;\n}\n[class*=\"appgrid_AppGridSectionLabel_\"],\n[class*=\"achievementslist_ListTitle_\"] {\n  text-transform: none !important;\n  letter-spacing: normal !important;\n  font-size: 14px !important;\n  font-weight: 600 !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n[class*=\"achievementsheader_Label_\"] {\n  text-transform: none !important;\n  letter-spacing: normal !important;\n  font-size: 14px !important;\n  font-weight: 500 !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n.gpfocus > [class*=\"achievementsheader_StatsBlock_\"] {\n  background: var(--obs-focus-bg) !important;\n  border-radius: 14px;\n}\n.romm-play-section-row button.romm-btn-download-idle.DialogButton,\n.romm-play-section-row button.romm-btn-play.DialogButton,\n.romm-play-section-row button.romm-btn-download-idle.DialogButton.gpfocus,\n.romm-play-section-row button.romm-btn-play.DialogButton.gpfocus {\n  background: var(--obs-accent) !important;\n  color: var(--obs-on-accent) !important;\n  filter: none !important;\n  border-radius: 12px !important;\n}\n.romm-play-section-row button.romm-btn-download-idle.DialogButton *,\n.romm-play-section-row button.romm-btn-play.DialogButton * {\n  color: var(--obs-on-accent) !important;\n}\n.romm-play-section-row button.romm-btn-download-idle.DialogButton.gpfocus,\n.romm-play-section-row button.romm-btn-play.DialogButton.gpfocus {\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: 3px !important;\n}\ndiv[style*=\"margin-top: 40px\"][style*=\"height: calc(100% - 40px)\"][style*=\"background\"] {\n  background: var(--obs-bg) !important;\n}\n.Panel[class*=\"topleveltransitionswitch_AbsoluteDiv_\"] [class*=\"gamepaddialog_WithBottomSeparatorStandard_\"] {\n  background: var(--obs-surface) !important;\n  border-radius: var(--obs-radius) !important;\n}\n.CSSLoader_ThemeCard_Container {\n  background: var(--obs-surface) !important;\n}\ndiv[style*=\"height: 10px\"][style*=\"background-color: rgb(26, 159, 255)\"] {\n  background-color: rgba(255, 255, 255, 0.82) !important;\n}\ndiv[style*=\"height: 10px\"][style*=\"background-color: rgb(76, 76, 76)\"] {\n  background-color: var(--obs-surface-2) !important;\n}\n#quickaccess_content_999 [class*=\"quickaccessmenu_Title_\"] [class*=\"quickaccessmenu_Title_\"] {\n  padding-bottom: 0 !important;\n  align-items: center;\n}\nbutton.DialogButton[style*=\"flex-direction: column\"][style*=\"white-space: nowrap\"][style*=\"padding: 0px\"] {\n  padding: 0 16px !important;\n}\n.romm-play-section-row .romm-dl-active-group {\n  animation: none !important;\n  box-shadow: none !important;\n  width: auto !important;\n}\n.romm-play-section-row button.romm-btn-download:not(.romm-btn-download-idle).DialogButton {\n  background: var(--obs-surface-2) !important;\n  color: #fff !important;\n  border-radius: 12px !important;\n  filter: none !important;\n  min-width: 200px;\n}\n.romm-play-section-row button.romm-btn-download:not(.romm-btn-download-idle).DialogButton .romm-dl-label {\n  color: #fff !important;\n  font-variant-numeric: tabular-nums;\n}\n.romm-play-section-row button.romm-btn-download:not(.romm-btn-download-idle).DialogButton.gpfocus {\n  background: var(--obs-focus-bg) !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: 3px !important;\n}\n.romm-play-section-row button.romm-btn-download:not(.romm-btn-download-idle).DialogButton.gpfocus .romm-dl-label {\n  color: var(--obs-focus-fg) !important;\n}\n.romm-play-section-row .romm-dl-fill {\n  top: auto !important;\n  bottom: 0;\n  height: 4px !important;\n  background: var(--obs-accent) !important;\n  border-radius: 0 2px 2px 0;\n}\n.romm-play-section-row .romm-btn-cancel.DialogButton {\n  border-radius: 12px !important;\n  margin-left: 8px !important;\n}\n.romm-dl-complete-flash,\n.romm-dl-uninstall-flash {\n  animation: none !important;\n}\n.gpfocus [class*=\"dropdownlabel_DropDownLabelTitle_\"] { color: var(--obs-focus-fg) !important; }\n.gpfocus [class*=\"dropdownlabel_DropDownLabelDescription_\"] { color: rgba(255, 255, 255, 0.72) !important; }\n[class*=\"audio_VolumePopin_\"] {\n  background: #161616 !important;\n  border-radius: 14px !important;\n  margin: 6px 0 0 8px !important;\n}\n:root {\n  --obs-focus-fg: #ffffff;\n  --obs-focus-bg: #1a1a1a;\n  --obs-ring-gap: 3px;\n}\n:is([class*=\"mainmenu_Item_\"], .K8qCeOKfwRI-).gpfocus,\nbutton[class*=\"gamepaddialog_Button_\"].DialogButton.gpfocus:not(.Primary),\n[class*=\"gamepadcontextmenu_contextMenuItem_\"].gpfocus,\n[class*=\"gamepadcontextmenu_contextMenuItem_\"][class*=\"gamepadcontextmenu_Focused_\"],\n.oneOnOneVoiceChatButton.gpfocus,\n.inviteAnotherFriendButton.gpfocus,\n#quickaccess_content_999 [class*=\"quickaccessmenu_Title_\"] [class*=\"gamepaddialog_Button_\"].gpfocus,\nbutton.DialogButton[class*=\"gamepaddialog_Button_\"].gpfocus:has(> div[style*=\"min-width: 180px\"]),\nbutton.DialogButton[class*=\"gamepaddialog_Button_\"].gpfocus[style*=\"width: 40px\"][style*=\"flex-direction: column\"],\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocus,\n.friend.gpfocus,\n._L9JpLJcP_RecordingModeOption.gpfocus,\n[class*=\"familysharedcomponents_FamilyMemberRow_\"].gpfocus,\n:is([class*=\"downloads_SectionItem_\"], .JrWOCrOivs0-).gpfocus,\n[class*=\"accountpanel_AccountPanelPage_\"] > :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocus,\n[class*=\"standardtemplates_PinnedTemplate_\"].gpfocus,\n[class*=\"standardtemplates_StandardTemplateContainer_\"].gpfocus,\n.gpfocus > [class*=\"achievementsheader_StatsBlock_\"],\n:is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin:not(:has(button.DialogButton.gpfocus)),\n:is([class*=\"downloads_SectionItem_\"], .JrWOCrOivs0-).gpfocuswithin,\n[class*=\"accountpanel_AccountPanelPage_\"] > :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin {\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: var(--obs-ring-gap) !important;\n}\n[class*=\"quickaccessmenu_Tab_\"].gpfocus {\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r.gpfocus.gpfocuswithin,\n[class*=\"sortingdropdowncontrolbutton_BasicHomeDropDownControlButton_\"].gpfocus {\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: var(--obs-ring-gap) !important;\n}\n[class*=\"sortingdropdowncontrolbutton_BasicHomeDropDownControlButton_\"].gpfocus,\n[class*=\"sortingdropdowncontrolbutton_BasicHomeDropDownControlButton_\"].gpfocus * {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n  fill: var(--obs-focus-fg) !important;\n}\n:is([class*=\"mainmenu_Item_\"], .K8qCeOKfwRI-).gpfocus,\n.friend.gpfocus {\n  outline-offset: -1.5px !important;\n}\n[tone=\"destructive\"].gpfocus {\n  outline-color: var(--obs-warn) !important;\n}\n[role=\"menu\"] > :not([tone]):not([role=\"separator\"]) + [tone=\"destructive\"].gpfocus {\n  outline-color: var(--obs-danger) !important;\n}\n[role=\"menu\"]:has(> [role=\"separator\"] ~ [role=\"separator\"] ~ [role=\"separator\"])\n  > [tone=\"destructive\"]:not(:has(~ [tone=\"destructive\"])).gpfocus {\n  background: var(--obs-focus-bg) !important;\n  outline-color: var(--obs-mode) !important;\n}\n[class*=\"sortingdropdowncontrolbutton_BasicHomeDropDownControlButton_\"] { border-radius: 10px !important; }\n:is([class*=\"appactionbutton_PlayButtonContainer_\"], .-hiWGIFEsJs-):has(> :is([class*=\"appactionbutton_PlayButton_\"], .KdVXoRuMVqo-).gpfocus) {\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: var(--obs-ring-gap) !important;\n}\n:is([class*=\"appactionbutton_StreamingSelector_\"], .HAmKIz4fv-I-).gpfocus {\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n:is([class*=\"appactionbutton_StreamingSelector_\"], .HAmKIz4fv-I-).gpfocus {\n  background: var(--obs-focus-bg) !important;\n  box-shadow: none !important;\n}\n:is([class*=\"appactionbutton_StreamingSelector_\"], .HAmKIz4fv-I-).gpfocus svg,\n:is([class*=\"appactionbutton_StreamingSelector_\"], .HAmKIz4fv-I-).gpfocus svg * {\n  color: var(--obs-focus-fg) !important;\n  fill: var(--obs-focus-fg) !important;\n}\n[class*=\"steamdeckcompatfilter_CompatFilterDialog_\"] { background: #000 !important; border: 0 !important; }\n[class*=\"steamdeckcompatfilter_CompatFilterDialogRow_\"],\n[class*=\"appfilterpane_FilterBucket_\"] { background: transparent !important; border-radius: 10px !important; }\n[class*=\"steamdeckcompatfilter_CompatFilterDialogRow_\"].gpfocus,\n[class*=\"steamdeckcompatfilter_CompatFilterDialogRow_\"].gpfocus :not(svg):not(svg *) {\n  color: var(--obs-focus-fg) !important;\n}\n[class*=\"steamdeckcompatfilter_CompatFilterDialogRow_\"].gpfocus {\n  background: var(--obs-focus-bg) !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n[class*=\"steamdeckcompatfilter_CompatFilterDialogRow_\"] [class*=\"steamdeckcompatfilter_RadioButton_\"] { background: #2a2a2a !important; }\n[class*=\"steamdeckcompatfilter_CompatFilterDialogRow_\"][class*=\"steamdeckcompatfilter_Active_\"] [class*=\"steamdeckcompatfilter_RadioButton_\"] {\n  background: #000 !important;\n  box-shadow: inset 0 0 0 4px var(--obs-accent) !important;\n}\n:is([class*=\"contentmanagement_InstallFolder_\"], .z0k0gBV8FBA-).gpfocus {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: var(--obs-ring-gap) !important;\n}\n:is([class*=\"contentmanagement_InstallFolder_\"], .z0k0gBV8FBA-).gpfocus * { color: var(--obs-focus-fg) !important; }\n[class*=\"contentmanagement_AppBody_\"].gpfocus {\n  background: var(--obs-focus-bg) !important;\n  border-radius: 10px !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n#quickaccess_content_999 :is([class*=\"gamepaddialog_Field_\"], .kwxrGJQL5-4-).gpfocuswithin:has(button.DialogButton.gpfocus) {\n  background: transparent !important;\n}\n:is([class*=\"downloads_SectionItemWrapper_\"], .bUnE1y97uIw-).gpfocus :is([class*=\"downloads_SectionItem_\"], .JrWOCrOivs0-) {\n  background: var(--obs-focus-bg) !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n.DialogContent.GenericConfirmDialog { background: #000 !important; border: 0 !important; }\n.Shared_Radio_Group {\n  background: var(--obs-surface) !important;\n  border-radius: 14px !important;\n  padding: 4px !important;\n  gap: 4px !important;\n}\n.Shared_Radio_Group .RadioButton {\n  background: transparent !important;\n  background-image: none !important;\n  border: 0 !important;\n  border-radius: 10px !important;\n  color: rgba(255, 255, 255, 0.55) !important;\n}\n.Shared_Radio_Group .RadioButton[aria-checked=\"true\"] {\n  background: rgba(255, 255, 255, 0.1) !important;\n  color: #fff !important;\n}\n:is(._wEPhzApt_ListItem, [role=\"button\"][style*=\"--listItemAspectRatio\"]:has(> img)) { border-radius: 10px !important; overflow: hidden !important; }\n:is(._wEPhzApt_ListItem, [role=\"button\"][style*=\"--listItemAspectRatio\"]:has(> img)).gpfocus {\n  border-color: transparent !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: var(--obs-ring-gap) !important;\n}\n._wEPhzApt_BackgroundImageGlow { display: none !important; }\n.ModalOverlayContent.ModalOverlayBackground {\n  backdrop-filter: none !important;\n  background: rgba(0, 0, 0, 0.82) !important;\n}\n:is([class*=\"searchbar_SearchAndTitleContainer_\"], .xoD0HmS4Uks-):has(input.gpfocus) {\n  border-radius: 16px !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n[class*=\"header_HeaderItem_\"].gpfocus {\n  background: var(--obs-focus-bg) !important;\n  color: var(--obs-focus-fg) !important;\n  border-radius: 10px !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n[class*=\"header_HeaderItem_\"].gpfocus svg,\n[class*=\"header_HeaderItem_\"].gpfocus svg * { fill: var(--obs-focus-fg) !important; }\n[class*=\"gamepadsearch_ResultTemplateImage_\"],\n[class*=\"gamepadsearch_ResultTemplateImage_\"] [class*=\"gamepadsearch_LibraryImageWithName_\"],\n[class*=\"gamepadsearch_ResultTemplateImage_\"] [class*=\"libraryassetimage_Container_\"],\n[class*=\"gamepadsearch_ResultTemplateImage_\"] img {\n  border-radius: 10px !important;\n}\n[class*=\"gamepadsearch_ResultTemplateImage_\"] [class*=\"libraryassetimage_Container_\"] { overflow: hidden !important; }\n[class*=\"gamepadsearch_ResultTemplateImage_\"] [class*=\"libraryassetimage_Container_\"]::after,\n[class*=\"gamepadsearch_ResultTemplateImage_\"] [class*=\"libraryassetimage_Container_\"]::before { display: none !important; }\n[class*=\"gamepadsearch_ResultTemplateImage_\"].gpfocus { box-shadow: none !important; }\n[class*=\"focusring_FocusRing_\"] {\n  outline-offset: var(--obs-ring-gap) !important;\n  border-radius: 10px !important;\n}\n:is(._wEPhzApt_ListItem, [role=\"button\"][style*=\"--listItemAspectRatio\"]:has(> img)) > img {\n  height: 100% !important;\n  object-fit: cover !important;\n  border-radius: 10px !important;\n  background: transparent !important;\n}\n:is(._wEPhzApt_ListItem, [role=\"button\"][style*=\"--listItemAspectRatio\"]:has(> img)) {\n  background: #161616 !important;\n  isolation: isolate !important;\n}\n:is(._wEPhzApt_ListItem, [role=\"button\"][style*=\"--listItemAspectRatio\"]:has(> img)) > img { mix-blend-mode: lighten !important; }\n[class*=\"gamepadtabbedpage_Tab_\"].gpfocus {\n  background: var(--obs-focus-bg) !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -1.5px !important;\n}\n[class*=\"gamepadtabbedpage_Tab_\"].gpfocus,\n[class*=\"gamepadtabbedpage_Tab_\"].gpfocus * { color: #fff !important; }\n:is([class*=\"mainmenu_Menu_\"], .cTzdmBsj0u8-) :is([class*=\"mainmenu_Item_\"], .K8qCeOKfwRI-):is(.gpfocus, .gpfocuswithin, :hover),\n[class*=\"gamepadcontextmenu_contextMenuItem_\"][class*=\"gamepadcontextmenu_contextMenuItem_\"][class*=\"gamepadcontextmenu_contextMenuItem_\"].gpfocus,\n.PageListColumn .gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r.gamepadpagedsettings_PagedSettingsDialog_PageListItem_1ix7r:is(.gpfocus, .gpfocuswithin) {\n  background: transparent !important;\n}\n.Shared_Radio_Group .RadioButton::before { display: none !important; }\n.Shared_Radio_Group .RadioButton { text-shadow: none !important; }\n.DialogSubHeader {\n  text-transform: none !important;\n  letter-spacing: 0 !important;\n  font-size: var(--obs-fs-section) !important;\n  font-weight: 600 !important;\n}\n.romm-play-section-row.romm-play-section-row :is([class*=\"appactionbutton_PlayButtonContainer_\"], .-hiWGIFEsJs-):is([class*=\"appactionbutton_PlayButtonContainer_\"], .-hiWGIFEsJs-):has(> .gpfocus) {\n  outline: 0 solid transparent !important;\n}\n[class*=\"updaterfield_PatchNotes_\"] {\n  background: var(--obs-surface) !important;\n  border-radius: var(--obs-radius) !important;\n  padding: 14px 18px !important;\n}\n[class*=\"updaterfield_PostedTime_\"],\n[class*=\"updaterfield_EventDetailTitle_\"] {\n  text-transform: none !important;\n  letter-spacing: 0 !important;\n}\n[class*=\"updaterfield_PostedTime_\"] { font-size: 12px !important; font-weight: 500 !important; }\n[class*=\"updaterfield_EventDetailTitle_\"] { font-size: 15px !important; font-weight: 600 !important; color: #f4f4f4 !important; }\n[class*=\"updaterfield_EventDetailsBody_\"] { font-size: 13px !important; }\n[class*=\"basiclibrary_OverlayAppDetailsTransitionEntered_\"] {\n  backdrop-filter: none !important;\n  background: rgba(0, 0, 0, 0.88) !important;\n}\n[class*=\"partnereventdisplay_InLibraryView_\"] {\n  background: var(--obs-surface) !important;\n  border-radius: var(--obs-radius) !important;\n  outline: 1.5px solid transparent !important;\n  outline-offset: 2px !important;\n}\n.gpfocus > [class*=\"partnereventdisplay_InLibraryView_\"] { outline-color: var(--obs-ring) !important; }\n[class*=\"partnereventdisplay_EventDetailTitleContainer_\"] { background-image: none !important; }\n[class*=\"partnereventdisplay_LibraryEventTitleContainer_\"] {\n  backdrop-filter: none !important;\n  box-shadow: none !important;\n  background: var(--obs-surface) !important;\n  border-radius: var(--obs-radius) var(--obs-radius) 0 0 !important;\n}\n[class*=\"apppartnereventspage_EventType_\"] {\n  color: rgba(255, 255, 255, 0.6) !important;\n  text-transform: none !important;\n}\n[class*=\"localdateandtime_RightSideTitles_\"] { text-transform: none !important; letter-spacing: 0 !important; }\n[class*=\"partnereventdisplay_InLibraryView_\"] a { color: var(--obs-accent) !important; }\n[class*=\"partnereventdisplay_EventBackgroundBlur_\"] { display: none !important; }\n[class*=\"partnereventdisplay_LibraryEventBodyContainer_\"] { backdrop-filter: none !important; }\n[class*=\"discussionwidget_Container_\"] { background-image: none !important; }\n[class*=\"discussionwidget_VoteContainer_\"],\n[class*=\"discussionwidget_DiscussContainer_\"] { background: transparent !important; }\n[class*=\"discussionwidget_DiscussionButton_\"] {\n  background: rgba(255, 255, 255, 0.08) !important;\n  box-shadow: none !important;\n  border-radius: var(--obs-radius) !important;\n}\n.DialogBodyText button[class*=\"cloudconflict_DialogChoiceButton_\"].DialogButton:not(.Primary),\n.DialogBodyText button[class*=\"cloudconflict_DialogChoiceButton_\"].DialogButton.gpfocus:not(.Primary) {\n  background: transparent !important;\n  color: rgba(255, 255, 255, 0.6) !important;\n}\n.DialogBodyText button[class*=\"cloudconflict_DialogChoiceButton_\"][class*=\"cloudconflict_Active_\"].DialogButton:not(.Primary),\n.DialogBodyText button[class*=\"cloudconflict_DialogChoiceButton_\"].DialogButton.gpfocus:not(.Primary) {\n  color: #ffffff !important;\n}\n[class*=\"cloudconflict_DialogChoiceButton_\"] [class*=\"cloudconflict_Title_\"] { color: inherit !important; }\n[class*=\"cloudconflict_DialogChoiceButton_\"] [class*=\"cloudconflict_LastModified_\"] { color: rgba(255, 255, 255, 0.5) !important; }\n[class*=\"cloudconflict_DialogChoiceButton_\"] [class*=\"cloudconflict_RadioButton_\"] {\n  background: transparent !important;\n  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.35) !important;\n}\n[class*=\"cloudconflict_DialogChoiceButton_\"][class*=\"cloudconflict_Active_\"] [class*=\"cloudconflict_RadioButton_\"] {\n  background: radial-gradient(circle, var(--obs-accent) 0 4px, transparent 4.5px) !important;\n  box-shadow: inset 0 0 0 2px var(--obs-accent) !important;\n}\n#quickaccess_content_999 :is(.vz-setting, .vr-title) {\n  min-height: 24px; \n  align-items: center;\n  scroll-margin-block: 6px;\n  background: transparent !important;\n  border-radius: 10px !important;\n}\n#quickaccess_content_999 :is(.vz-setting, .vr-title).gpfocus {\n  color: var(--obs-focus-fg) !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: 2px !important;\n}\n#quickaccess_content_999 .vz-setting [class*=\"gamepaddialog_FieldDescription_\"] {\n  color: rgba(255,255,255,.65) !important;\n}\n._xfZ18oWU_Menu,\n._xfZ18oWU_NavigationColumn,\n._xfZ18oWU_NavigationBox {\n  background: var(--obs-bg) !important;\n  box-shadow: none !important;\n  backdrop-filter: none !important;\n}\n._xfZ18oWU_NavigationMenuItem,\n._xfZ18oWU_Item {\n  background: transparent !important;\n  border-radius: 10px !important;\n  box-shadow: none !important;\n}\n:is(._xfZ18oWU_NavigationMenuItem, ._xfZ18oWU_Item).gpfocus {\n  color: var(--obs-focus-fg) !important;\n  animation: none !important;\n  transform: none !important;\n  outline: 1.5px solid var(--obs-ring) !important;\n  outline-offset: -2px !important;\n}\n._xfZ18oWU_ActiveDot { background: #ececec !important; }\n._xfZ18oWU_NavigationMenuItemSeparator,\n._xfZ18oWU_RunnningAppSeparator { background: rgba(255,255,255,.1) !important; }\n._xfZ18oWU_FooterBoxShadow { box-shadow: none !important; }\n._xfZ18oWU_NavigationBox ._xfZ18oWU_NavigationMenuItem {\n  width: calc(100% - 16px) !important;\n  margin-inline: 8px !important;\n  box-sizing: border-box !important;\n}\n._xfZ18oWU_AppColumn, ._xfZ18oWU_ScrollMask,\n.FlexGrowUniversalSearch[class*=\"header_InQuickAccess_\"] { background: #000 !important; }";

const PALETTES = {
    Lima: { accent: "#b8f35a", rgb: [184, 243, 90], accent2: "#8fd63f", on: "#0b0f05" },
    Fucsia: { accent: "#ff5fae", rgb: [255, 95, 174], accent2: "#e8449a", on: "#1a0510" },
    Azul: { accent: "#5c9bff", rgb: [92, 155, 255], accent2: "#3f7fef", on: "#050a1a" },
    Sobrio: { accent: "#f2f2f2", rgb: [242, 242, 242], accent2: "#cfcfcf", on: "#0a0a0a", ring: "#ffffff" },
};
// Rounded menus, as in "Round Main Menu and QAM": the quick access menu rounds its left corners (it
// slides in from the right edge), the main menu its right corners. The class names are matched by
// their readable part, plus the real ones looked up in Steam's modules at runtime.
const cls = (...names) => names.filter((n) => !!n && /^[\w-]+$/.test(n)).map((n) => `.${n}`);
function roundCss(px) {
    const qam = safe(() => DFL.quickAccessMenuClasses, {});
    const left = [
        ...cls(qam.Container, qam.Menu),
        '[class*="quickaccessmenu_Container_"]',
        '[class*="quickaccessmenu_Menu_"]',
    ];
    // Steam (SteamOS 3.9.8 and later) renamed the main menu's classes to short hashes: `.cTzdmBsj0u8-` is
    // its Menu there. The older names stay for older Steam builds.
    const right = [
        '[class*="mainmenu_Menu_"]',
        '[class*="mainmenu_Open_"]',
        '[class*="mainmenu_Container_"]',
        ".cTzdmBsj0u8-",
    ];
    return (`${left.join(",\n")} { border-radius: ${px}px 0 0 ${px}px !important; }\n` +
        `${right.join(",\n")} { border-radius: 0 ${px}px ${px}px 0 !important; }`);
}
// Every variable and the extra stylesheet (under the key __css), by name.
function themeVars(s = settings()) {
    const vars = s.theme ? colourVars(s) : { "--obs-motion": s.motion ? "1" : "0" };
    const css = [
        s.theme ? OBSIDIANA_CSS + (s.whiteText ? WHITE_TEXT : "") : s.textLarge ? LARGE_TEXT : "",
        s.menuRound && s.menuRadius > 0 ? roundCss(s.menuRadius) : "",
        extrasCss(s),
    ]
        .filter(Boolean)
        .join("\n");
    if (css)
        vars.__css = css;
    return vars;
}
function colourVars(s) {
    if (!s.theme)
        return {};
    const p = PALETTES[COLORS.includes(s.color) ? s.color : "Lima"];
    const [r, g, b] = p.rgb;
    return {
        // Vistazo's own screens.
        "--obs-bg": "#000000",
        "--obs-surface": "#121212",
        "--obs-surface-2": "#1c1c1c",
        "--obs-accent": p.accent,
        "--obs-accent-rgb": `${r}, ${g}, ${b}`,
        "--obs-accent-2": p.accent2,
        "--obs-on-accent": p.on,
        "--obs-ring": p.ring ?? p.accent,
        "--obs-motion": s.motion ? "1" : "0",
        ...(s.textLarge
            ? { "--obs-fs-title": "28px", "--obs-fs-label": "19px", "--obs-fs-section": "15px", "--obs-fs-desc": "15px", "--obs-fs-button": "17px" }
            : {}),
    };
}
const sendVars = callable("set_theme_vars");
const themeStatus = callable("theme_status");
const MARK$1 = "data-vz-names"; // which properties we set on a window, so they can be taken out again
function paint(doc, vars) {
    safe(() => {
        const root = doc.documentElement;
        const names = safe(() => JSON.parse(root.getAttribute(MARK$1) ?? "[]"), []);
        for (const el of [root, doc.body]) {
            if (!el)
                continue;
            for (const n of names)
                if (!(n in vars))
                    el.style.removeProperty(n);
            for (const [k, v] of Object.entries(vars))
                if (k !== "__css" && el.style.getPropertyValue(k) !== v)
                    el.style.setProperty(k, v, "important");
        }
        // Also as a stylesheet on every element with !important: Steam re-declares some of these
        // variables on inner elements, where the ones on the root would never reach.
        let st = doc.getElementById("vz-theme-css");
        const keys = Object.keys(vars).filter((k) => k !== "__css");
        if (Object.keys(vars).length) {
            const css = (keys.length ? `*, *::before, *::after { ${keys.map((k) => `${k}: ${vars[k]} !important;`).join(" ")} }\n` : "") + (vars.__css ?? "");
            if (!st) {
                st = doc.createElement("style");
                st.id = "vz-theme-css";
                (doc.head ?? root).appendChild(st);
            }
            if (st.textContent !== css)
                st.textContent = css;
        }
        else
            st?.remove();
        if (Object.keys(vars).length)
            root.setAttribute(MARK$1, JSON.stringify(keys));
        else
            root.removeAttribute(MARK$1);
    }, undefined);
}
const extra = new Set(); // documents handed over by components (the quick access menu)
function registerDoc(doc) {
    if (doc && !extra.has(doc)) {
        extra.add(doc);
        paint(doc, themeVars());
    }
}
function windows() {
    const out = new Set();
    const add = (d) => d?.documentElement && out.add(d);
    safe(() => add(SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow?.document), undefined);
    safe(() => {
        for (const w of SteamUIStore.WindowStore.SteamUIWindows ?? [])
            add(w?.BrowserWindow?.document);
    }, undefined);
    for (const d of [...extra]) {
        if (safe(() => d.defaultView?.closed ?? true, true))
            extra.delete(d);
        else
            add(d);
    }
    return [...out];
}
let sent = "";
let sentAt = 0;
function apply() {
    const vars = themeVars();
    for (const d of windows())
        paint(d, vars);
    // The backend keeps the other windows in step: told when the colours change, and now and then
    // in case it restarted.
    const key = JSON.stringify(vars);
    if (key !== sent || Date.now() - sentAt > 120000) {
        sent = key;
        sentAt = Date.now();
        Promise.resolve(sendVars(vars)).catch(() => {
            sentAt = 0; // backend not ready yet: try again on the next round
        });
    }
}
// Keeps the colours in Steam's windows (they come and go, e.g. after desktop mode); returns what
// takes them away when Vistazo unloads.
function watchTheme() {
    apply();
    const stop = onSettings(apply);
    const again = window.setInterval(apply, 4000);
    return () => {
        stop();
        window.clearInterval(again);
        for (const d of windows())
            paint(d, {});
        Promise.resolve(sendVars({})).catch(() => undefined);
    };
}

function HltbSettings() {
    const s = useSettings();
    const toggle = (key, label, description) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: label, description: description, checked: s[key], onChange: (v) => setSetting(key, v) }) }));
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { title: t.hltbSection, children: [toggle("hltbMain", t.hltbMain, t.hltbMainDesc), toggle("hltbMainPlus", t.hltbMainPlus, t.hltbMainPlusDesc), toggle("hltbComplete", t.hltbComplete, t.hltbCompleteDesc), toggle("hltbAllStyles", t.hltbAllStyles, t.hltbAllStylesDesc), toggle("hltbDetails", t.hltbDetailsLabel, t.hltbDetailsDesc), toggle("hltbCustom", t.hltbCustomLabel, t.hltbCustomDesc), s.hltbCustom && (SP_JSX.jsxs(SP_JSX.Fragment, { children: [toggle("hltbTextShadow", t.hltbShadowLabel, t.hltbShadowDesc), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.SliderField, { label: t.hltbScaleLabel, description: t.hltbScaleDesc, value: s.hltbTextScale, min: 75, max: 150, step: 5, showValue: true, valueSuffix: "%", resetValue: 100, onChange: (v) => setSetting("hltbTextScale", v) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => setSettings({ hltbCustom: false, hltbTextShadow: false, hltbTextScale: 100 }), children: t.hltbResetLook }) })] }))] }), SP_JSX.jsx(DFL.PanelSection, { title: t.hltbMisc, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: clearHltbCache, children: t.clearCache }) }) })] }));
}
// PlayCount's palette, picked with a slider as in that plugin.
const PALETTE = ["#4B9EEA", "#4CAF50", "#9C27B0", "#F44336", "#FF9800", "#009688", "#E91E63", "#FFD700", "#00BCD4", "#FFFFFF", "#000000"];
function ColorSlider({ label, value, onChange }) {
    const index = Math.max(0, PALETTE.findIndex((c) => c.toLowerCase() === value.toLowerCase()));
    return (SP_JSX.jsx(DFL.SliderField, { label: `${label}: ${t.paletteNames[PALETTE[index]] ?? ""}`, value: index, min: 0, max: PALETTE.length - 1, step: 1, notchCount: PALETTE.length, notchLabels: [
            { notchIndex: 0, label: "" },
            { notchIndex: PALETTE.length - 1, label: "" },
        ], showValue: false, onChange: (i) => PALETTE[i] && onChange(PALETTE[i]) }));
}
const SIZE_NOTCHES = () => [
    { notchIndex: 0, label: t.sizeSmall },
    { notchIndex: 4, label: t.sizeDefault },
    { notchIndex: 8, label: t.sizeLarge },
];
function PlayersSettings() {
    const s = useSettings();
    const toggle = (key, label, description) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: label, description: description, checked: s[key], onChange: (v) => setSetting(key, v) }) }));
    const reset = () => {
        const d = DEFAULT_SETTINGS();
        setSettings({
            players: d.players, playersIcon: d.playersIcon, playersAnimate: d.playersAnimate, playersSize: d.playersSize,
            playersHideOnline: d.playersHideOnline, playersRounded: d.playersRounded, playersCustomColors: d.playersCustomColors,
            playersBadgeColor: d.playersBadgeColor, playersTextColor: d.playersTextColor, playersIconColor: d.playersIconColor,
        });
    };
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { title: t.playersSection, children: [toggle("players", t.playersShowLabel, t.playersShowDesc), s.players && (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.playersIconLabel, description: t.playersIconDesc, rgOptions: PLAYER_ICONS.map((i) => ({ data: i, label: t.playersIconNames[i] })), selectedOption: s.playersIcon, onChange: (o) => setSetting("playersIcon", o.data) }) }), toggle("playersAnimate", t.playersAnimateLabel, t.playersAnimateDesc), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.SliderField, { label: t.playersSizeLabel, description: t.playersSizeDesc, value: s.playersSize, min: 0.7, max: 1.5, step: 0.1, showValue: true, notchLabels: SIZE_NOTCHES(), onChange: (v) => setSetting("playersSize", Math.round(v * 10) / 10) }) }), toggle("playersHideOnline", t.playersHideOnlineLabel, t.playersHideOnlineDesc), toggle("playersRounded", t.playersRoundedLabel, t.playersRoundedDesc)] }))] }), s.players && (SP_JSX.jsxs(DFL.PanelSection, { title: t.playersColorsSection, children: [toggle("playersCustomColors", t.playersCustomLabel, t.playersCustomDesc), s.playersCustomColors && (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(ColorSlider, { label: t.playersBadgeColor, value: s.playersBadgeColor, onChange: (c) => setSetting("playersBadgeColor", c) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(ColorSlider, { label: t.playersTextColor, value: s.playersTextColor, onChange: (c) => setSetting("playersTextColor", c) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(ColorSlider, { label: t.playersIconColor, value: s.playersIconColor, onChange: (c) => setSetting("playersIconColor", c) }) })] }))] })), SP_JSX.jsxs(DFL.PanelSection, { title: t.playersResetCache, children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: clearPlayerCache, children: t.clearCache }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: reset, children: t.playersResetSettings }) })] })] }));
}
// Where each block sits in the box: across (0 left, 100 right) and down (0 top, 100 bottom). They stay inside.
function LayoutSettings() {
    const s = useSettings();
    const slider = (key, label, desc) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.SliderField, { label: label, description: desc, value: s[key], min: 0, max: 100, step: 2, showValue: true, valueSuffix: "%", resetValue: DEFAULT_SETTINGS()[key], onChange: (v) => setSetting(key, Math.round(v)) }) }));
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { title: t.playersSection, children: [slider("playersX", t.layoutAcross, t.layoutAcrossDesc), slider("playersY", t.layoutDown, t.layoutDownDesc)] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.hltbSection, children: [slider("hltbX", t.layoutAcross, t.layoutAcrossDesc), slider("hltbY", t.layoutDown, t.layoutDownDesc)] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.layoutStats, children: [slider("statsX", t.layoutAcross, t.layoutAcrossDesc), slider("statsY", t.layoutDown, t.layoutDownDesc)] }), SP_JSX.jsx(DFL.PanelSection, { children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => {
                            const d = DEFAULT_SETTINGS();
                            setSettings({ playersX: d.playersX, playersY: d.playersY, hltbX: d.hltbX, hltbY: d.hltbY, statsX: d.statsX, statsY: d.statsY });
                        }, children: t.layoutReset }) }) })] }));
}

const shelfDesc = (id) => id === "installed" ? t.installedDesc : id === "retro" ? t.retroDesc : id.startsWith("addon:") ? t.addonShelfDesc : t.collectionDesc;
function SettingsPanel() {
    const s = useSettings();
    useAddons(); // their shelves come and go
    // A setting that depends on another says why it is off instead of its usual line.
    const toggle = (key, label, description, blockedBy) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: label, description: description, checked: s[key], disabled: false, onChange: (v) => setSetting(key, v) }) }));
    const home = (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSection, { title: t.homeSection, children: toggle("aOpensPage", t.aOpensPageLabel, t.aOpensPageDesc) }), SP_JSX.jsx(DFL.PanelSection, { title: t.shelvesSection, children: availableShelves().map((shelf) => {
                    const on = s.shelves.includes(shelf.id);
                    // The last shelf on stays on: the home always has one to show.
                    const blockedBy = on && s.shelves.length <= 1 ? t.lastShelf : undefined;
                    return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: shelf.label, description: blockedBy ?? shelfDesc(shelf.id), checked: on, disabled: !!blockedBy, onChange: (v) => setSetting("shelves", v ? [...s.shelves, shelf.id] : s.shelves.filter((id) => id !== shelf.id)) }) }, shelf.id));
                }) }), SP_JSX.jsx(DFL.PanelSection, { title: t.capsuleLabel, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.capsuleLabel, description: t.capsuleDesc, rgOptions: CAPSULES.map((c) => ({ data: c, label: t.capsuleNames[c] })), selectedOption: s.capsule, onChange: (o) => setSetting("capsule", o.data) }) }) }), SP_JSX.jsx(DFL.PanelSection, { title: t.topBarSection, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.avatarLabel, description: t.avatarDesc, rgOptions: AVATARS.map((a) => ({ data: a, label: t.avatarNames[a] })), selectedOption: s.avatar, onChange: (o) => setSetting("avatar", o.data) }) }) })] }));
    const look = (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(ThemeSection, {}), SP_JSX.jsxs(DFL.PanelSection, { title: t.menusSection, children: [toggle("menuRound", t.menuRoundLabel, t.menuRoundDesc), s.menuRound && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.SliderField, { label: t.menuRadiusLabel, value: s.menuRadius, min: 0, max: 40, step: 1, showValue: true, valueSuffix: "px", resetValue: 27, onChange: (v) => setSetting("menuRadius", Math.round(v)) }) }))] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.moreSection, children: [toggle("cleanLaunch", t.cleanLaunchLabel, t.cleanLaunchDesc), toggle("hideVolume", t.hideVolumeLabel, t.hideVolumeDesc), toggle("keyboardRound", t.keyboardRoundLabel, t.keyboardRoundDesc), s.keyboardRound && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.keyboardRadiusLabel, rgOptions: KEYBOARD_RADII.map((n) => ({ data: n, label: `${n}px` })), selectedOption: s.keyboardRadius, onChange: (o) => setSetting("keyboardRadius", o.data) }) }))] })] }));
    // The settings are a short menu of groups, each opening its own few settings: nothing to scroll
    // through to find one. Each row says in a few words how that group stands now.
    const [group, setGroup] = SP_REACT.useState(lastGroup);
    const open = (g) => {
        lastGroup = g;
        setGroup(g);
    };
    const addons = allAddons().filter((a) => a.Settings);
    const addon = group?.startsWith("addon:") ? addons.find((a) => `addon:${a.id}` === group) : undefined;
    const AddonRows = addon?.Settings;
    const shelvesOn = availableShelves().filter((x) => s.shelves.includes(x.id)).length;
    const row = (g, label, summary) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { focusable: true, highlightOnFocus: true, onActivate: () => open(g), onClick: () => open(g), label: label, description: summary || undefined, bottomSeparator: "none", children: SP_JSX.jsx("span", { style: { opacity: 0.5 }, children: "\u203A" }) }) }, g));
    const hltbSummary = [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles].some(Boolean)
        ? [t.hltbMain, t.hltbMainPlus, t.hltbComplete, t.hltbAllStyles]
            .filter((_, i) => [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles][i])
            .join(" · ")
        : "";
    const PARENT = { hltb: "page", players: "page", layout: "page" };
    const back = () => open(group ? PARENT[group] ?? null : null);
    const pageMenu = (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { title: t.boxItemsSection, children: [toggle("players", t.playersShowLabel, t.playersShowDesc), toggle("hltbShow", t.hltbShowLabel, t.hltbShowDesc), toggle("reviewsShow", t.reviewsLabel, t.reviewsDesc), toggle("progressShow", t.progressLabel, t.progressDesc)] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.groupBoxTitle, children: [row("hltb", t.hltbSection, hltbSummary), row("players", t.playersSection, s.players ? t.playersIconNames[s.playersIcon] : ""), row("layout", t.layoutSection, "")] })] }));
    const body = group === "home" ? home : group === "look" ? look : group === "page" ? pageMenu : group === "layout" ? SP_JSX.jsx(LayoutSettings, {}) : group === "hltb" ? SP_JSX.jsx(HltbSettings, {}) : group === "players" ? SP_JSX.jsx(PlayersSettings, {}) : group === "addons" ? SP_JSX.jsx(AddonList, {}) : addon && AddonRows ? (SP_JSX.jsx(Guard, { name: `add-on ${addon.id}`, children: SP_JSX.jsx(AddonRows, {}) })) : null;
    if (body)
        return (SP_JSX.jsxs(DFL.Focusable, { onCancelButton: back, children: [SP_JSX.jsx(DFL.PanelSection, { children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { focusable: true, highlightOnFocus: true, onActivate: back, onClick: back, label: `‹  ${group && PARENT[group] ? t.groupPage : t.settingsBack}`, bottomSeparator: "none" }) }) }), body] }));
    // Three groups and the version: nothing to scroll through, each row says how its group stands.
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { children: [row("home", t.groupHome, `${t.shelvesCount(shelvesOn)} · ${t.capsuleNames[s.capsule]}`), row("page", t.groupPage, [s.players ? t.playersSection : "", s.hltbShow && hltbSummary ? t.hltbSection : "", s.reviewsShow ? t.reviewsLabel : "", s.progressShow ? t.progressLabel : ""].filter(Boolean).join(" · ")), row("look", t.groupLook, s.theme ? `Obsidiana · ${t.colorNames[s.color]}` : t.lookOff)] }), SP_JSX.jsx(DFL.PanelSection, { title: t.updateSection, children: SP_JSX.jsx(UpdateRows, {}) })] }));
}
// The group that was open stays open while Steam runs (coming back from a dialog, say).
let lastGroup = null;
// The add-ons there are, each with what it is for and one button: install it, or bring it up to
// date. Decky does the installing and asks first; taking one away is done from Decky's own list.
function AddonList() {
    const { offers, failed } = useAddonList();
    if (!offers.length)
        return failed ? (SP_JSX.jsx(DFL.PanelSection, { title: t.addonsSection, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", description: t.addonsFailed, onClick: () => readAddonList(true), children: t.updateCheck }) }) })) : null;
    return (SP_JSX.jsx(DFL.PanelSection, { title: t.addonsSection, children: offers.map((o) => (SP_JSX.jsx(AddonRow, { offer: o }, o.id))) }));
}
function AddonRow({ offer }) {
    const [busy, setBusy] = SP_REACT.useState(false);
    const [said, setSaid] = SP_REACT.useState(null);
    const note = offer.tooNew ? t.addonTooNew : said ?? (offer.installed ? `${offer.about} ${t.addonInstalled(offer.installed)}` : offer.about);
    return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", label: offer.name, description: note, disabled: busy || offer.tooNew, onClick: () => {
                setBusy(true);
                setSaid(null);
                installAddon(offer).then((r) => {
                    setSaid(r === "none" ? t.upToDate : r === "failed" ? t.updateFailed : null);
                    setBusy(false);
                });
            }, children: offer.installed ? t.updateCheck : t.addonInstall }) }));
}
// The installed version and one button: update when there is something newer, otherwise look now.
function UpdateRows() {
    const u = useUpdate();
    const status = u.checking
        ? t.updateChecking
        : u.available && u.latest
            ? t.updateFound(u.latest.version)
            : u.failed
                ? t.updateFailed
                : u.latest
                    ? t.upToDate
                    : undefined;
    return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", label: t.versionLine(u.current), description: status, disabled: u.checking, onClick: () => (u.available ? installUpdate() : checkForUpdate(true)), children: u.available && u.latest ? t.updateNow(u.latest.version) : t.updateCheck }) }));
}
// The Obsidiana theme (black and one vivid colour) with its options, then motion and text size. Its options
// only show while it is on. The last line says which Steam windows it reached (the quick access menu is one).
function ThemeSection() {
    const s = useSettings();
    const probe = SP_REACT.useRef(null);
    const [reached, setReached] = SP_REACT.useState("");
    // The quick access menu is its own window: hand its document over so the theme reaches it.
    SP_REACT.useEffect(() => registerDoc(probe.current?.ownerDocument), []);
    SP_REACT.useEffect(() => {
        let alive = true;
        const ask = () => Promise.resolve(themeStatus())
            .then((r) => alive && setReached(r.error ? `${t.themeError}: ${r.error}` : r.tabs.length ? r.tabs.join(", ") : `${t.themeNone} (${r.seen.join(", ")})`))
            .catch(() => alive && setReached(t.themeNone));
        ask();
        const again = window.setTimeout(ask, 3000);
        return () => {
            alive = false;
            window.clearTimeout(again);
        };
    }, [s.theme, s.color, s.whiteText, s.menuRound, s.menuRadius, s.motion, s.textLarge]);
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { title: t.themeSection, children: [SP_JSX.jsxs(DFL.PanelSectionRow, { children: [SP_JSX.jsx("span", { ref: probe, style: { display: "none" } }), SP_JSX.jsx(DFL.ToggleField, { label: t.themeOnLabel, description: t.themeOnDesc, checked: s.theme, onChange: (v) => setSetting("theme", v) })] }), s.theme && (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.colorLabel, description: t.colorDesc, rgOptions: COLORS.map((c) => ({ data: c, label: t.colorNames[c] })), selectedOption: s.color, onChange: (o) => setSetting("color", o.data) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.whiteTextLabel, description: t.whiteTextDesc, checked: s.whiteText, onChange: (v) => setSetting("whiteText", v) }) })] })), reached && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: t.themeReached, description: reached, bottomSeparator: "none" }) }))] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.textSection, children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.motionLabel, description: t.motionDesc, checked: s.motion, onChange: (v) => setSetting("motion", v) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.textLargeLabel, description: t.textLargeDesc, checked: s.textLarge, onChange: (v) => setSetting("textLarge", v) }) })] })] }));
}

const tender = (method, ...args) => DeckyBackend.call("loader/call_plugin_method", "Tender", method, ...args);
const cache = new Map();
// After RomM fails to answer, no more reads through it for a while.
// Games Tender has nothing for (or could not answer about): its own page is left as it is.
const unavailable = new Set();
const QUIET = 2 * 60 * 1000;
let quietUntil = 0;
const listeners = new Set();
const changed = () => listeners.forEach((fn) => fn());
const fresh = new Map();
// The game's achievement list as Tender gave it, to work out the next ones again.
const lists = new Map();
function nextOf(list, got) {
    // The ones most players have come first: they are the nearest.
    return list
        .filter((a) => !got.has(String(a.badge_id)))
        .sort((a, b2) => (Number(b2.num_awarded) || 0) - (Number(a.num_awarded) || 0))
        .slice(0, 3)
        .map((a) => ({
        title: String(a.title ?? ""),
        badge: String(a.badge_url_lock ?? a.badge_url ?? ""),
        awarded: Number(a.num_awarded) || 0,
    }));
}
// Achievements straight from an add-on that has its own way to the source (RomM's add-on, with
// its own key): never behind Tender's, which reads the same source and then keeps its reading.
const fromAddon = (raId, refresh) => Promise.resolve(firstWith("progress")?.progress?.(raId, refresh) ?? null).catch(() => null);
const toFresh = (p) => ({
    ids: new Set(p.ids ?? []),
    hardcoreIds: new Set(p.hardcore_ids ?? []),
    earned: Number(p.earned) || 0,
    hardcore: Number(p.hardcore) || 0,
    total: Number(p.total) || 0,
});
function applyFresh(appid, retro) {
    const f = fresh.get(appid);
    if (!f)
        return;
    // Tender caught up (or got further): its figures are the newer ones from now on.
    if (retro.earned > f.earned) {
        fresh.delete(appid);
        return;
    }
    retro.earned = f.earned;
    retro.hardcore = f.hardcore;
    if (f.total)
        retro.total = f.total;
    const list = lists.get(appid);
    if (list)
        retro.next = nextOf(list, f.ids);
}
async function load(appid) {
    try {
        const g = await tender("get_cached_game_detail", appid);
        if (!g?.found || !g.rom_id) {
            cache.set(appid, null);
            unavailable.add(appid);
            changed();
            return;
        }
        unavailable.delete(appid);
        const before = cache.get(appid);
        const meta = g.metadata ?? {};
        const sum = g.achievement_summary ?? {};
        const status = String(g.save_sync_display?.status ?? "");
        const date = Number(meta.first_release_date) || 0;
        const retro = {
            platform: String(g.platform_name ?? ""),
            year: date ? String(new Date(date * 1000).getUTCFullYear()) : "",
            genres: (Array.isArray(meta.genres) ? meta.genres : []).slice(0, 2).map(String),
            rating: Number(meta.average_rating) || 0,
            summary: String(meta.summary ?? ""),
            save: !g.save_sync_enabled ? null : status === "synced" ? "synced" : /conflict/.test(status) ? "conflict" : null,
            bios: g.bios_level === "ok" ? "ok" : g.bios_level ? "missing" : null,
            earned: Number(sum.earned) || 0,
            total: Number(sum.total) || 0,
            hardcore: Number(sum.earned_hardcore) || 0,
            // Read again after a game: what was shown stays until the new list is in.
            next: before?.next ?? null,
            raId: Number(g.ra_id) || 0,
        };
        applyFresh(appid, retro);
        cache.set(appid, retro);
        changed();
        // The slower reads fill in afterwards: which achievements are left, and the BIOS when Tender
        // had not looked yet. They go through RomM, one at a time and never while it is not answering
        // (an on-demand RomM takes a while to wake up): Tender needs its own calls to get through,
        // the play button's among them.
        let progress = null;
        let list = null;
        let bios = null;
        if (Date.now() >= quietUntil) {
            if (g.ra_id)
                progress = await tender("get_achievement_progress", g.rom_id).catch(() => null);
            if (g.ra_id && !progress?.success) {
                quietUntil = Date.now() + QUIET;
                retro.retryAt = quietUntil;
            }
            else {
                if (g.ra_id)
                    list = await tender("get_achievements", g.rom_id).catch(() => null);
                if (!g.bios_level)
                    bios = await tender("get_bios_status", g.rom_id).catch(() => null);
            }
        }
        else {
            retro.retryAt = quietUntil;
        }
        // With Vistazo's own key, the figures come straight from RomM: Tender keeps its reading for an
        // hour, and what Vistazo learnt after a game is gone once the plugin reloads.
        // Asked again when not known yet: at Steam's start the backend may not have answered.
        if (retro.raId && Date.now() >= quietUntil) {
            const p = await fromAddon(retro.raId, false);
            if (p?.ok)
                fresh.set(appid, toFresh(p));
        }
        const b = bios?.bios_status;
        if (b?.needs_bios)
            retro.bios = b.bios_level === "ok" ? "ok" : "missing";
        if (progress?.success) {
            retro.earned = Number(progress.earned) || 0;
            retro.total = Number(progress.total) || 0;
            retro.hardcore = Number(progress.earned_hardcore) || 0;
        }
        if (Array.isArray(list?.achievements) && progress?.success) {
            lists.set(appid, list.achievements);
            const got = new Set((progress.earned_achievements ?? []).map((e) => String(e.id)));
            retro.next = nextOf(list.achievements, got);
        }
        else if (retro.next === null) {
            retro.next = [];
        }
        applyFresh(appid, retro);
        changed();
    }
    catch {
        // Tender missing or not ready: asked again in a while, not on every look.
        unavailable.add(appid);
        changed();
        setTimeout(() => {
            cache.delete(appid);
            unavailable.delete(appid);
        }, 10000);
    }
}
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Only RetroAchievements' own images are shown.
const badgeUrl = (u) => (/^https:\/\/media\.retroachievements\.org\/[\w/.-]+$/.test(u) ? u : "");
function ringSvg(share) {
    const r = 24;
    const c = 2 * Math.PI * r;
    const fill = share > 0
        ? `<circle cx="27" cy="27" r="${r}" class="vz-ring-fill" stroke-dasharray="${(c * Math.min(100, share)) / 100} ${c}" transform="rotate(-90 27 27)"/>`
        : "";
    return `<svg class="vz-ring" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="${r}" class="vz-ring-track"/>${fill}<text x="27" y="27" class="vz-ring-text" dominant-baseline="central" text-anchor="middle">${num(Math.floor(share))} %</text></svg>`;
}
function panelHtml(d, tabs) {
    // Each of Tender's tabs opens from the piece of this panel that names it: the achievements, the
    // description, the save and the BIOS. Where the game has nothing to show for one, a plain cell
    // stands in so it can still be opened.
    const cells = [];
    if (d.platform)
        cells.push([t.retroPlatform, esc(d.platform)]);
    if (d.year)
        cells.push([t.year, esc(d.year)]);
    if (d.genres.length)
        cells.push([t.genre, esc(d.genres.map(wordInSpanish).join(", "))]);
    if (d.save || tabs.has("SAVES"))
        cells.push([
            t.retroSave,
            d.save === "synced"
                ? `<span class="vz-retro-ok">${t.retroSaveSynced}</span>`
                : d.save === "conflict"
                    ? `<span class="vz-retro-warn">${t.retroSaveConflict}</span>`
                    : t.retroSee,
            "SAVES",
        ]);
    if (d.bios || tabs.has("BIOS"))
        cells.push([
            t.retroBios,
            d.bios === "ok"
                ? `<span class="vz-retro-ok">${t.retroBiosOk}</span>`
                : d.bios === "missing"
                    ? `<span class="vz-retro-warn">${t.retroBiosMissing}</span>`
                    : t.retroSee,
            "BIOS",
        ]);
    if (d.total <= 0 && tabs.has("ACHIEVEMENTS"))
        cells.push([t.retroTabAchievements, t.retroSee, "ACHIEVEMENTS"]);
    if (!d.summary && tabs.has("GAME INFO"))
        cells.push([t.retroTabInfo, t.retroSee, "GAME INFO"]);
    if (d.rating > 0)
        cells.push([t.retroRating, `${num(Math.round(d.rating))} %`]);
    const facts = cells
        .map(([l, v, tab]) => `<div class="vz-fact"${tab ? ` data-vz-tab="${tab}"` : ""}><span class="vz-fact-label">${l}</span><span class="vz-fact-value">${v}</span></div>`)
        .join("");
    let ach = "";
    if (d.total > 0) {
        const next = (d.next ?? [])
            .map((a) => `<li class="vz-next-item">${badgeUrl(a.badge) ? `<img class="vz-icon" src="${badgeUrl(a.badge)}" alt="">` : `<span class="vz-icon"></span>`}<span class="vz-next-name">${esc(a.title)}</span><span class="vz-next-sub">${a.awarded > 0 ? t.retroPlayers(num(a.awarded)) : ""}</span></li>`)
            .join("");
        ach = `<div class="vz-ach vz-${medal(d.earned, d.total) ?? "none"}" data-vz-tab="ACHIEVEMENTS"><div class="vz-ach-head">${ringSvg((d.earned / d.total) * 100)}<div class="vz-ach-sum"><div class="vz-ach-count"><span class="vz-ach-n">${d.earned}</span><span class="vz-ach-of">/${d.total}</span></div><div class="vz-ach-label">${d.earned >= d.total ? t.platinum : t.achievements}${d.hardcore > 0 ? ` · ${t.retroHardcore(d.hardcore)}` : ""}</div></div></div>${next ? `<ul class="vz-next"><li class="vz-next-cap"><span>${t.upNext}</span><span>${t.retroHave}</span></li>${next}</ul>` : ""}</div>`;
    }
    return `<div class="vz-cols${ach ? "" : " vz-solo"}">${ach}<div class="vz-about"><div class="vz-facts">${facts}</div>${d.summary ? `<p class="vz-desc" data-vz-tab="GAME INFO">${esc(d.summary)}</p>` : ""}</div></div>`;
}
// Last session and play time, in the play row, in the interface language (Tender's own are English).
function statsHtml(appid) {
    const o = safe(() => appStore.GetAppOverviewByAppID(appid), null);
    const last = Number(o?.rt_last_time_played) || 0;
    const mins = Number(o?.minutes_playtime_forever) || 0;
    let when = t.sessionNever;
    if (last > 0) {
        const day = (ms) => new Date(ms).setHours(0, 0, 0, 0);
        const days = Math.round((day(Date.now()) - day(last * 1000)) / 86400000);
        when =
            days <= 0
                ? t.sessionToday
                : days === 1
                    ? t.sessionYesterday
                    : days < 30
                        ? t.sessionDaysAgo(days)
                        : new Date(last * 1000).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
    }
    const time = mins < 60 ? `${mins} min` : `${num(mins / 60, 1)} h`;
    const cell = (l, v) => `<div class="vz-retro-stat"><span>${l}</span><b>${esc(v)}</b></div>`;
    return cell(t.lastSession, when) + (mins > 0 ? cell(t.playtime, time) : "");
}
const css = () => `${pageCss()}
.vz-retro-ok::before, .vz-retro-warn::before {
  content: ""; display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  background: currentColor; margin-right: 7px; vertical-align: 1px;
}
.vz-retro-ok { color: #7fe0a8; }
.vz-retro-warn { color: var(--obs-warn, #ffb040); }
.vz-retro { position: relative; }
.vz-retro-stats { display: flex; gap: 22px; margin-left: 14px; white-space: nowrap; }
.vz-retro-stat span { display: block; font-size: 13px; font-weight: 500; color: rgba(255, 255, 255, 0.5); }
.vz-retro-stat b { display: block; margin-top: 3px; font-size: 16px; font-weight: 600; color: #f4f4f4; }
/* From the first frame of a RomM game page, before the panel is there: Tender's own figures, tabs
   and tab content never show, so its page is not seen for a moment and then replaced. */
:root[data-vz-retro-on] .romm-info-items,
:root[data-vz-retro-on] .romm-tab-content,
:root[data-vz-retro-on] .romm-tab:not([data-vz-at]) { display: none !important; }
:root[data-vz-retro-on] .romm-tab-bar {
  height: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: visible !important;
}
.vz-seg b.off { opacity: 0.45; }
/* Tender's tabs are the things you can press here, but not as a row of buttons: each one lies,
   see-through, over the piece of the panel that names it (placed by the code below), so that
   piece is what gets the ring and opens. */
[data-vz-retro] .romm-tab-bar {
  height: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important;
  overflow: visible !important; background: transparent !important;
}
[data-vz-retro] button.romm-tab.romm-tab.DialogButton.DialogButton.DialogButton,
[data-vz-retro] button.romm-tab.romm-tab.DialogButton.DialogButton.DialogButton.gpfocus,
[data-vz-retro] button.romm-tab.romm-tab.DialogButton.DialogButton.DialogButton:hover {
  background: transparent !important; color: transparent !important;
}
[data-vz-retro] .romm-tab.romm-tab {
  position: fixed !important; margin: 0 !important; padding: 0 !important; min-width: 0 !important;
  background: transparent !important; box-shadow: none !important; border-radius: 12px !important;
  font-size: 0 !important; color: transparent !important; filter: none !important;
  outline: 1.5px solid transparent; transition: outline-color calc(140ms * var(--obs-motion, 0)) ease-out;
}
[data-vz-retro] .romm-tab:not([data-vz-at]) { display: none !important; }
[data-vz-retro] .romm-tab.gpfocus { outline-color: var(--obs-ring, #b8f35a) !important; }
/* What a tab holds stays out of the page until it is opened; then it comes up over the page: a
   black sheet with the rest dimmed, scrolling inside. Calm and flat: no boxes inside boxes, no
   capitals, and every ring drawn inside its row so none can leave the sheet. */
[data-vz-retro] .romm-tab-content { display: none !important; }
[data-vz-retro][data-vz-sheet] .romm-tab-content {
  display: block !important; position: fixed !important; z-index: 20;
  margin: 0 !important; padding: 20px 26px 24px !important; box-sizing: border-box;
  overflow-y: auto; border-radius: 18px; background: #000 !important;
  box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.78);
  animation: vz-sheet calc(160ms * var(--obs-motion, 0)) cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
[data-vz-retro][data-vz-sheet] .romm-tab-content::-webkit-scrollbar { display: none; }
[data-vz-retro][data-vz-sheet] .romm-tab-content::before {
  content: attr(data-vz-title); display: block; position: sticky; top: -20px; z-index: 2;
  margin: -20px -26px 8px; padding: 18px 26px 10px; background: #000;
  font-size: 22px; font-weight: 700; letter-spacing: -0.2px; color: #f4f4f4;
}
[data-vz-sheet] .romm-tab-content * { text-transform: none !important; letter-spacing: 0 !important; }
/* Flat, like the rest of the interface: everything of Tender's inside sits straight on the black,
   with no grey boxes; what is selected gets the ring, nothing gets a fill. */
[data-vz-sheet] .romm-tab-content *:not(img):not(.romm-cheevo-progress-bar):not(.romm-cheevo-progress-fill):not(.romm-status-dot) {
  background-color: transparent !important; background-image: none !important;
  border-color: transparent !important; box-shadow: none !important; filter: none !important;
}
[data-vz-sheet] .romm-tab-content { scroll-padding: 64px 0 20px; }
/* Tender clips some of its boxes; the ring of what is inside must not be cut. */
[data-vz-sheet] .romm-tab-content .romm-slot-panel, [data-vz-sheet] .romm-tab-content .romm-slot-body { overflow: visible !important; }
[data-vz-sheet] .romm-tab-content .gpfocus {
  outline: 1.5px solid var(--obs-ring, #b8f35a) !important; outline-offset: 2px !important;
  border-radius: 12px !important;
}
[data-vz-sheet] .romm-tab-content .romm-cheevo-progress-bar { background: rgba(255, 255, 255, 0.12) !important; border-radius: 3px; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-progress-fill { background: var(--obs-reward, #f5cf5a) !important; border-radius: 3px; }
/* Actions keep the theme's quiet button. */
[data-vz-sheet] .romm-tab-content button.DialogButton.DialogButton:not(.romm-cheevo-row):not(.romm-panel-section):not(.romm-slot-header):not(:has(div)) {
  background-color: rgba(255, 255, 255, 0.08) !important; border-radius: 12px !important; color: #f4f4f4 !important;
}
/* A whole block that takes the selection (the game's card, the BIOS list): the sheet is its frame. */
[data-vz-sheet] .romm-tab-content .romm-panel-section.romm-panel-section.romm-panel-section.DialogButton.DialogButton,
[data-vz-sheet] .romm-tab-content .romm-panel-section.romm-panel-section.romm-panel-section.DialogButton.DialogButton.gpfocus {
  outline: 0 solid transparent !important; padding: 0 !important; text-align: left;
}
[data-vz-sheet] .romm-tab-content .romm-panel-section-title,
[data-vz-sheet] .romm-tab-content .romm-cheevo-section-title {
  font-size: 14px !important; font-weight: 600 !important; color: rgba(255, 255, 255, 0.55) !important;
  margin: 16px 0 8px !important;
}
[data-vz-sheet] .romm-tab-content .romm-cheevo-row { margin-bottom: 8px !important; padding: 6px 8px !important; }
[data-vz-sheet] .romm-tab-content .romm-panel-label { color: rgba(255, 255, 255, 0.5) !important; }
[data-vz-sheet] .romm-tab-content .romm-panel-summary { color: rgba(255, 255, 255, 0.78) !important; line-height: 1.5 !important; }
/* Achievements: X shows all, earned or pending; Y changes the order. What is chosen shows by the title. */
[data-vz-sheet] .romm-tab-content[data-vz-filter="earned"] .romm-cheevo-row:not(.romm-cheevo-row-earned),
[data-vz-sheet] .romm-tab-content[data-vz-filter="locked"] .romm-cheevo-row.romm-cheevo-row-earned,
[data-vz-sheet] .romm-tab-content[data-vz-plain="0"] .romm-cheevo-section-title { display: none !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-summary { order: -3; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-progress-bar { order: -2; }
/* The controls stay under the title while the list scrolls: the three views as tabs (the current
   one white on grey, like every selector here) and the order's current value. */
[data-vz-sheet] .romm-tab-content[data-vz-tools]::before { padding-bottom: 60px; }
[data-vz-sheet] .romm-tab-content[data-vz-tools] { scroll-padding-top: 124px; }
.vz-sheet-tools {
  position: fixed; z-index: 2147483000; display: flex; align-items: center; justify-content: space-between;
  font-size: 14px; pointer-events: none; font-family: "Motiva Sans", sans-serif;
}
.vz-sheet-tools > span { display: flex; align-items: center; gap: 10px; }
.vz-sheet-tools i {
  display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px;
  border-radius: 50%; background: rgba(255, 255, 255, 0.85); color: #000;
  font-style: normal; font-size: 12px; font-weight: 700;
}
.vz-seg { display: inline-flex; gap: 4px; padding: 4px; border-radius: 14px; background: rgba(255, 255, 255, 0.06); }
.vz-seg b {
  padding: 6px 14px; border-radius: 10px; font-weight: 600; color: rgba(255, 255, 255, 0.55);
  transition: background-color calc(160ms * var(--obs-motion, 0)) ease-out, color calc(160ms * var(--obs-motion, 0)) ease-out;
}
.vz-seg b.on { background: rgba(255, 255, 255, 0.12); color: #fff; }
.vz-seg em { margin-left: 6px; font-style: normal; font-weight: 500; font-variant-numeric: tabular-nums; opacity: 0.6; }
.vz-sheet-tools .vz-order { font-weight: 600; color: #f4f4f4; }
/* Achievement rows on one grid: badge, text, date, points, each column at the same place in
   every row. One date (Tender repeats it for hardcore), with the hardcore mark beside it. */
[data-vz-sheet] .romm-tab-content .romm-cheevo-row { align-items: center !important; gap: 14px !important; padding: 8px 10px !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-img-wrap,
[data-vz-sheet] .romm-tab-content .romm-cheevo-row > img.romm-cheevo-badge-img { flex: none !important; width: 48px !important; height: 48px !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-badge-img { border-radius: 8px !important; display: block !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-details { flex: 1 1 0 !important; min-width: 0 !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-title { font-size: 15px !important; font-weight: 600 !important; line-height: 20px !important; color: #f4f4f4 !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-desc { font-size: 13px !important; line-height: 18px !important; color: rgba(255, 255, 255, 0.7) !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-rarity { font-size: 12px !important; line-height: 17px !important; color: rgba(255, 255, 255, 0.45) !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-dates {
  flex: none !important; width: 122px !important; flex-direction: row !important; align-items: center !important;
  justify-content: flex-end !important; gap: 8px !important;
}
[data-vz-sheet] .romm-tab-content .romm-cheevo-dates:has(.romm-cheevo-hc-badge) > .romm-cheevo-date { display: none !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-dates > span:not([class]) { gap: 8px !important; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-date { font-size: 12px !important; line-height: 17px !important; color: rgba(255, 255, 255, 0.55) !important; padding: 0 !important; white-space: nowrap; }
[data-vz-sheet] .romm-tab-content .romm-cheevo-hc-badge {
  font-size: 10px !important; font-weight: 700 !important; line-height: 16px !important; padding: 0 5px !important;
  border-radius: 5px !important; color: var(--obs-reward, #f5cf5a) !important;
  outline: 1px solid currentColor; outline-offset: -1px;
}
[data-vz-sheet] .romm-tab-content .romm-cheevo-points {
  flex: none !important; width: 52px !important; text-align: right !important; padding: 0 !important;
  font-size: 13px !important; font-weight: 600 !important; font-variant-numeric: tabular-nums;
  color: var(--obs-reward, #f5cf5a) !important;
}
[data-vz-sheet] .romm-tab-content .romm-cheevo-points-locked { color: rgba(255, 255, 255, 0.55) !important; }
/* Steam draws its own ring as a separate layer over the whole window, so it can run past the
   sheet: off while a sheet is open (the rows inside draw theirs, see above). */
:root[data-vz-sheet-open] [class*="1wPplsegQqCoe06wXPhzKT"] { display: none !important; }
[data-vz-sheet] .romm-tab-content .romm-panel-section-title,
[data-vz-sheet] .romm-tab-content .romm-cheevo-section-title {
  font-size: 14px !important; font-weight: 600 !important; color: rgba(255, 255, 255, 0.55) !important;
  border: 0 !important; margin: 14px 0 8px !important;
}
[data-vz-sheet] .romm-tab-content .romm-cheevo-row,
[data-vz-sheet] .romm-tab-content .romm-slot-panel {
  background: #121212 !important; border: 0 !important; border-radius: 12px !important; box-shadow: none !important;
}
[data-vz-sheet] .romm-tab-content .romm-cheevo-row { margin-bottom: 6px !important; }
[data-vz-sheet] .romm-tab-content .romm-panel-label { color: rgba(255, 255, 255, 0.5) !important; }
[data-vz-sheet] .romm-tab-content .romm-panel-summary { color: rgba(255, 255, 255, 0.78) !important; line-height: 1.5 !important; }
@keyframes vz-sheet { from { opacity: 0; translate: 0 8px; } to { opacity: 1; translate: 0 0; } }
/* And moving back up to the play row brings the whole first screen back, not just the button. */
[data-vz-retro] .romm-play-section-row button,
[data-vz-retro] .romm-play-section-row .Focusable { scroll-margin-top: 100vh; }
`;
const STYLE = "vz-retro-style";
const scrollClass = DFL.appDetailsClasses.ScrollContainer;
// Tender's name for a tab (its text), kept aside the first time we see it.
const tabName = (tab) => { var _a; return ((_a = tab.dataset).vzName ?? (_a.vzName = (tab.textContent ?? "").trim().toUpperCase())); };
// Tender's tab names, in our words.
const tabLabel = (name) => ({ "GAME INFO": t.retroTabInfo, ACHIEVEMENTS: t.retroTabAchievements, SAVES: t.retroTabSaves, BIOS: "BIOS" })[name.trim().toUpperCase()] ?? name.trim();
const pageOfRetro = (doc) => doc.querySelector("[data-vz-retro]");
const sheetOf = (doc) => doc.querySelector("[data-vz-retro] .romm-tab-content");
function closeSheet(doc, refocus) {
    const page = pageOfRetro(doc);
    if (!page?.hasAttribute("data-vz-sheet"))
        return;
    page.removeAttribute("data-vz-sheet");
    doc.documentElement.removeAttribute("data-vz-sheet-open");
    inside = null;
    sheetName = "";
    unplace(sheetOf(doc));
    applyAchievements(doc);
    doc.querySelector(".romm-tab.romm-tab-active")?.focus();
}
// A press on one of the buttons: Tender switches to that tab as always; we show what it holds over
// the page and move the selection into it (it may take a moment to load).
function openSheet(doc, tab) {
    const page = pageOfRetro(doc);
    if (!page)
        return;
    const title = tab.dataset.vzLabel ?? tab.textContent ?? "";
    sheetName = tabName(tab);
    page.setAttribute("data-vz-sheet", "");
    doc.documentElement.setAttribute("data-vz-sheet-open", "");
    let tries = 0;
    const enter = () => {
        const sheet = sheetOf(doc);
        if (!sheet || !page.hasAttribute("data-vz-sheet"))
            return;
        sheet.dataset.vzTitle = title;
        place(sheet);
        applyAchievements(doc);
        sheet.scrollTop = 0;
        // The first thing in it that really takes the selection (some wrappers do not).
        const within = () => !!sheet.querySelector(".gpfocus") || sheet.contains(doc.activeElement);
        for (const el of selectable(sheet).slice(0, 12)) {
            el.focus();
            if (within())
                break;
        }
        if (!within() && ++tries < 12)
            setTimeout(enter, 250);
    };
    setTimeout(enter, 60);
}
// The sheet fills the window less a margin, clear of the top bar and the button hints. An ancestor
// of Tender's content is the frame "fixed" is measured from, so the numbers are worked out from
// where the sheet actually lands.
function place(sheet) {
    const view = sheet.ownerDocument.defaultView;
    if (!view)
        return;
    const [mx, top, bottom] = [40, 44, 48];
    sheet.style.top = "0px";
    sheet.style.left = "0px";
    const at = sheet.getBoundingClientRect();
    sheet.style.top = `${top - at.top}px`;
    sheet.style.left = `${mx - at.left}px`;
    sheet.style.width = `${view.innerWidth - 2 * mx}px`;
    sheet.style.height = `${view.innerHeight - top - bottom}px`;
}
const unplace = (sheet) => sheet && ["top", "left", "width", "height"].forEach((k) => sheet.style.removeProperty(k));
const FILTERS = ["all", "earned", "locked"];
const ORDERS = ["game", "common", "rare", "points"];
let filter = "all";
let order = "game";
let sheetName = ""; // Tender's name of the tab the open sheet shows
const firstNumber = (el) => Number((el?.textContent ?? "").replace(/[^\d]/g, "")) || 0;
const visibleRows = (sheet) => Array.from(sheet.querySelectorAll(".romm-cheevo-row"))
    .filter((r) => r.offsetParent !== null)
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
function counts(rows) {
    const earned = rows.filter((r) => r.classList.contains("romm-cheevo-row-earned")).length;
    return { all: rows.length, earned, locked: rows.length - earned };
}
// What can take the selection in the sheet, as shown.
const selectable = (sheet) => Array.from(sheet.querySelectorAll("button, .Focusable")).filter((el) => el.offsetParent !== null);
// Selecting the first thing in the sheet must not push its top out of sight (the list scrolls a
// selected row into place a moment later, more than once).
function keepTop(sheet, el) {
    for (const ms of [0, 120, 300, 500])
        setTimeout(() => {
            if (inside === el && selectable(sheet)[0] === el)
                sheet.scrollTop = 0;
        }, ms);
}
// Applies the choice to Tender's list without touching its nodes' order: the list is a column, so
// each row only gets its place in it.
// RomM's newer reading after a game, put over Tender's list (which keeps its older one for an
// hour): the rows earned since are marked as Tender marks them, with their own badge, and the
// summary and bar count them. Tender drawing the list again undoes it; this runs again then.
const BADGE = /\/Badge\/(\d+)(_lock)?\.png/;
function patchSheet(sheet, f) {
    let any = false;
    sheet.querySelectorAll(".romm-cheevo-row").forEach((row) => {
        const img = row.querySelector("img.romm-cheevo-badge-img");
        const m = img ? BADGE.exec(img.getAttribute("src") ?? "") : null;
        if (!m || !f.ids.has(m[1]) || row.classList.contains("romm-cheevo-row-earned"))
            return;
        any = true;
        row.classList.add("romm-cheevo-row-earned");
        row.dataset.vzEarned = "";
        if (m[2])
            img.setAttribute("src", img.getAttribute("src").replace("_lock.png", ".png"));
        img.style.removeProperty("filter");
        if (f.hardcoreIds.has(m[1]))
            img.classList.add("romm-cheevo-badge-img-hc");
        row.querySelector(".romm-cheevo-points-locked")?.classList.remove("romm-cheevo-points-locked");
    });
    const summary = sheet.querySelector(".romm-cheevo-summary-text");
    const text = inSpanish(`${f.earned} / ${f.total} Achievements`);
    if (summary && f.total && summary.textContent !== text)
        summary.textContent = text;
    const fill = sheet.querySelector(".romm-cheevo-progress-fill");
    const width = `${f.total ? (f.earned / f.total) * 100 : 0}%`;
    if (fill && f.total && fill.style.width !== width)
        fill.style.width = width;
    return any || !!sheet.querySelector("[data-vz-earned]");
}
let shownApp = 0; // the game whose page is open
function applyAchievements(doc) {
    const sheet = sheetOf(doc);
    const tools = doc.querySelector(".vz-sheet-tools");
    const on = !!sheet && sheetName === "ACHIEVEMENTS" && !!pageOfRetro(doc)?.hasAttribute("data-vz-sheet");
    if (!on || !sheet) {
        tools?.remove();
        sheet?.removeAttribute("data-vz-tools");
        return;
    }
    const f = fresh.get(shownApp);
    const patched = f ? patchSheet(sheet, f) : false;
    const rows = Array.from(sheet.querySelectorAll(".romm-cheevo-row"));
    // A view with nothing in it (no achievement earned yet, or all of them) is never shown: there
    // would be nothing to select.
    if (rows.length && !counts(rows)[filter])
        filter = "all";
    const key = `${filter}|${order}|${rows.length}|${patched ? counts(rows).earned : "-"}`;
    if (sheet.dataset.vzApplied !== key) {
        sheet.dataset.vzApplied = key;
        sheet.dataset.vzFilter = filter;
        // Rows marked here sit where Tender put them, among the pending ones: its headings would lie,
        // so they go and the earned come first.
        sheet.dataset.vzPlain = filter === "all" && order === "game" && !patched ? "1" : "0";
        if (order === "game" && patched) {
            rows.forEach((r, i) => (r.style.order = String(r.classList.contains("romm-cheevo-row-earned") ? i + 1 : rows.length + i + 1)));
        }
        else if (order === "game")
            rows.forEach((r) => r.style.removeProperty("order"));
        else {
            const value = (r) => order === "points" ? -firstNumber(r.querySelector(".romm-cheevo-points")) : firstNumber(r.querySelector(".romm-cheevo-rarity")) * (order === "common" ? -1 : 1);
            rows
                .map((r, i) => [r, value(r), i])
                .sort((a, b) => a[1] - b[1] || a[2] - b[2])
                .forEach(([r], i) => (r.style.order = String(i + 1)));
        }
    }
    let el = tools;
    if (!el) {
        el = doc.createElement("div");
        el.className = "vz-sheet-tools";
        doc.body.appendChild(el);
    }
    // The three views as tabs with how many each holds, so X is seen stepping along them; the order
    // shows its current value by Y.
    const count = counts(rows);
    const views = FILTERS.map((f) => `<b class="${f === filter ? "on" : count[f] ? "" : "off"}">${t.retroFilter[f]}<em>${count[f]}</em></b>`).join("");
    const html = `<span><i>X</i><span class="vz-seg">${views}</span></span><span><i>Y</i><span class="vz-order">${t.retroOrder[order]}</span></span>`;
    if (!sheet.hasAttribute("data-vz-tools"))
        sheet.setAttribute("data-vz-tools", "");
    if (el.dataset.html !== html) {
        el.dataset.html = html;
        el.innerHTML = html;
    }
    const r = sheet.getBoundingClientRect();
    el.style.top = `${Math.round(r.top + 62)}px`;
    el.style.left = `${Math.round(r.left + 26)}px`;
    el.style.width = `${Math.round(r.width - 52)}px`;
}
// The topmost piece of the panel that can be opened (the leftmost of a row).
function firstPiece(doc) {
    const all = Array.from(doc.querySelectorAll("[data-vz-retro] .romm-tab[data-vz-at]"));
    return (all.sort((p, q) => {
        const [a, b] = [p.getBoundingClientRect(), q.getBoundingClientRect()];
        return Math.abs(a.top - b.top) > 20 ? a.top - b.top : a.left - b.left;
    })[0] ?? null);
}
let last = null; // what had the selection before
let inside = null; // the last thing selected inside the open sheet
const handlers = new WeakMap();
function listen(doc) {
    if (handlers.has(doc))
        return;
    const onClick = (e) => {
        const tab = e.target?.closest?.("[data-vz-retro] .romm-tab");
        if (tab)
            openSheet(doc, tab);
    };
    // B closes the sheet instead of doing what it does on the page.
    const onCancel = (e) => {
        if (!pageOfRetro(doc)?.hasAttribute("data-vz-sheet"))
            return;
        e.stopPropagation();
        closeSheet(doc);
    };
    // The selection stays inside an open sheet (B is the way out): a move that would leave it, such
    // as up from its first row, comes back to where it was.
    const onFocus = (e) => {
        const page = pageOfRetro(doc);
        if (!page?.hasAttribute("data-vz-sheet"))
            return;
        const target = e.target;
        if (!target)
            return;
        const sheet = sheetOf(doc);
        if (sheet && sheet.contains(target)) {
            inside = target;
            keepTop(sheet, target);
            return;
        }
        // Back to where it was, or to the first thing the sheet shows; with nothing to select the sheet closes.
        const back = inside?.isConnected && inside.offsetParent !== null ? inside : sheet ? selectable(sheet)[0] : null;
        if (back)
            setTimeout(() => back.focus(), 0);
        else
            closeSheet(doc);
    };
    // Among the pieces of the panel the selection moves by where they are on screen, not by the
    // order of Tender's tabs. With nothing in that direction the press goes on as usual (up reaches
    // the play row).
    const onDirection = (e) => {
        const dir = Number(e.detail?.button);
        if (pageOfRetro(doc)?.hasAttribute("data-vz-sheet")) {
            // Inside the sheet Tender's rows move as they always do. A single block taller than the
            // sheet (the BIOS list, a long description) has nowhere to move to, so up and down scroll it.
            const sheet = sheetOf(doc);
            // Achievements move through the rows as they are shown (filtered, reordered), not as Tender
            // lists them.
            const row = e.target?.closest?.(".romm-cheevo-row");
            if (sheet && row && (dir === 9 || dir === 10)) {
                e.stopPropagation();
                const rows = visibleRows(sheet);
                const next = rows[rows.indexOf(row) + (dir === 10 ? 1 : -1)];
                if (next)
                    setTimeout(() => {
                        next.focus();
                        next.scrollIntoView({ block: "nearest" });
                    }, 0);
                else if (dir === 9)
                    sheet.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
            const block = e.target?.closest?.(".romm-panel-section");
            if (!sheet || !block || (dir !== 9 && dir !== 10) || block.offsetHeight <= sheet.clientHeight)
                return;
            const room = dir === 10 ? sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop : sheet.scrollTop;
            if (room <= 1)
                return;
            e.stopPropagation();
            sheet.scrollBy({ top: (dir === 10 ? 1 : -1) * Math.round(sheet.clientHeight * 0.6), behavior: "smooth" });
            return;
        }
        // Down from the play row goes straight to the first piece of the panel. Left to Steam it lands
        // on whichever tab Tender has current (the description) and only then gets moved, which showed.
        if (dir === 10 && e.target?.closest?.("[data-vz-retro] .romm-play-section-row")) {
            const first = firstPiece(doc);
            if (first) {
                e.stopPropagation();
                last = first;
                setTimeout(() => first.focus(), 0);
            }
            return;
        }
        const from = e.target?.closest?.("[data-vz-retro] .romm-tab");
        if (!from)
            return;
        const [dx, dy] = dir === 9 ? [0, -1] : dir === 10 ? [0, 1] : dir === 11 ? [-1, 0] : dir === 12 ? [1, 0] : [0, 0];
        if (!dx && !dy)
            return;
        const a = from.getBoundingClientRect();
        let best = null;
        let bestScore = Infinity;
        for (const tab of Array.from(doc.querySelectorAll("[data-vz-retro] .romm-tab[data-vz-at]"))) {
            if (tab === from)
                continue;
            const b = tab.getBoundingClientRect();
            // How far the other one starts beyond this one's edge in that direction, and how far aside.
            const along = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : dy > 0 ? b.top - a.bottom : a.top - b.bottom;
            if (along < -4)
                continue;
            const aside = dx
                ? Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom))
                : Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right));
            // Between two equally near, the one that starts level with this one.
            const level = dx ? Math.abs(b.top - a.top) : Math.abs(b.left - a.left);
            const score = Math.max(0, along) + 3 * aside + level / 100;
            if (score < bestScore) {
                bestScore = score;
                best = tab;
            }
        }
        if (dy < 0 && best) {
            // Something above only counts when it is right over this one; otherwise up leaves to the play row.
            const b = best.getBoundingClientRect();
            if (Math.max(a.left, b.left) >= Math.min(a.right, b.right))
                best = null;
        }
        // Up with nothing above goes on to the play row; any other press stays among the pieces
        // (Tender's own order of tabs means nothing here).
        if (!best && dy < 0)
            return;
        e.stopPropagation();
        const to = best;
        if (to)
            setTimeout(() => to.focus(), 0);
    };
    // Coming down from the play row lands on the topmost piece (the leftmost of a row), whatever tab
    // Tender had current.
    const onEnter = (e) => {
        const target = e.target;
        const to = target?.closest?.("[data-vz-retro] .romm-tab");
        const fromEl = last;
        last = target;
        if (!to || fromEl?.closest?.(".romm-tab, .romm-tab-content") || pageOfRetro(doc)?.hasAttribute("data-vz-sheet"))
            return;
        const first = firstPiece(doc);
        if (first && first !== to)
            setTimeout(() => first.focus(), 0);
    };
    // X and Y in the achievements sheet: what to show, and the order.
    const onButton = (e) => {
        const button = Number(e.detail?.button);
        if ((button !== 3 && button !== 4) || sheetName !== "ACHIEVEMENTS" || !pageOfRetro(doc)?.hasAttribute("data-vz-sheet"))
            return;
        e.stopPropagation();
        const sheet = sheetOf(doc);
        if (!sheet)
            return;
        if (button === 3) {
            // The next view that has something in it.
            const count = counts(Array.from(sheet.querySelectorAll(".romm-cheevo-row")));
            let i = FILTERS.indexOf(filter);
            do
                i = (i + 1) % FILTERS.length;
            while (!count[FILTERS[i]] && FILTERS[i] !== filter);
            filter = FILTERS[i];
        }
        else
            order = ORDERS[(ORDERS.indexOf(order) + 1) % ORDERS.length];
        applyAchievements(doc);
        const first = visibleRows(sheet)[0];
        if (first)
            setTimeout(() => first.focus(), 0);
    };
    const list = [
        ["vgp_onbuttondown", onButton],
        ["vgp_ondirection", onDirection],
        ["focusin", onEnter],
        ["click", onClick],
        ["vgp_oncancel", onCancel],
        ["focusin", onFocus],
    ];
    for (const [name, fn] of list)
        doc.addEventListener(name, fn, true);
    handlers.set(doc, list);
}
function unlisten(doc) {
    for (const [name, fn] of handlers.get(doc) ?? [])
        doc.removeEventListener(name, fn, true);
    handlers.delete(doc);
}
const ON = "data-vz-retro-on";
// Takes everything of ours off the page. `keep` leaves the style and the mark that hides Tender's
// tabs from the first frame: the retro page is on, this just is not one (or not yet).
function clear(doc, keep = false) {
    if (!doc)
        return;
    doc.querySelectorAll(".vz-retro, .vz-retro-stats").forEach((n) => n.remove());
    doc.querySelectorAll("[data-vz-retro]").forEach((n) => {
        n.removeAttribute("data-vz-retro");
        n.removeAttribute("data-vz-page");
        n.removeAttribute("data-vz-sheet");
    });
    doc.documentElement.removeAttribute("data-vz-sheet-open");
    doc.querySelector(".vz-sheet-tools")?.remove();
    const sheet = doc.querySelector(".romm-tab-content");
    if (sheet) {
        for (const a of ["data-vz-filter", "data-vz-plain", "data-vz-applied", "data-vz-title", "data-vz-tools"])
            sheet.removeAttribute(a);
        sheet.querySelectorAll(".romm-cheevo-row").forEach((r) => r.style.removeProperty("order"));
    }
    sheetName = "";
    restoreText();
    doc.querySelectorAll("[data-vz-label]").forEach((n) => {
        for (const a of ["data-vz-label", "data-vz-at", "data-vz-name"])
            n.removeAttribute(a);
        for (const k of ["left", "top", "width", "height"])
            n.style.removeProperty(k);
    });
    unlisten(doc);
    if (keep)
        return;
    doc.documentElement.removeAttribute(ON);
    doc.getElementById(STYLE)?.remove();
}
// Looks at the page a few times a second: Tender draws its row when it is ready, and may draw it
// again. Cheap when there is nothing to do (two lookups).
function sync() {
    const win = safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance, null);
    const doc = win?.BrowserWindow?.document;
    if (!doc)
        return;
    const m = /^\/library\/app\/(\d+)$/.exec(String(win?.m_history?.location?.pathname ?? ""));
    const appid = m ? Number(m[1]) : 0;
    const row = appid ? doc.querySelector(".romm-play-section-row") : null;
    watch(doc);
    if (!doc.getElementById(STYLE)) {
        const style = doc.createElement("style");
        style.id = STYLE;
        style.textContent = css();
        doc.head.appendChild(style);
    }
    const root = doc.documentElement;
    if (!row || !row.parentElement) {
        if (!root.hasAttribute(ON))
            root.setAttribute(ON, "");
        return clear(doc, true);
    }
    shownApp = appid;
    if (!cache.has(appid)) {
        cache.set(appid, null);
        load(appid);
    }
    const data = cache.get(appid);
    // Nothing from Tender for this game: its own page shows as it is.
    root.toggleAttribute(ON, !!data || !unavailable.has(appid));
    if (!data)
        return clear(doc, true);
    if (data.retryAt && Date.now() >= data.retryAt) {
        data.retryAt = undefined;
        load(appid);
    }
    let panel = row.parentElement.querySelector(":scope > .vz-retro");
    if (panel && panel.dataset.app !== String(appid)) {
        panel.remove();
        panel = null;
    }
    if (!panel) {
        panel = doc.createElement("div");
        panel.className = "vz-root vz-retro";
        panel.dataset.app = String(appid);
        row.after(panel);
    }
    const tabs = Array.from(doc.querySelectorAll(".romm-tab"));
    const html = panelHtml(data, new Set(tabs.map(tabName)));
    if (panel.dataset.html !== html) {
        panel.dataset.html = html;
        panel.innerHTML = html;
    }
    let stats = row.querySelector(":scope .vz-retro-stats");
    const info = row.querySelector(".romm-info-items");
    if (!stats && info) {
        stats = doc.createElement("div");
        stats.className = "vz-retro-stats";
        info.after(stats);
    }
    if (stats) {
        const s = statsHtml(appid);
        if (stats.dataset.html !== s) {
            stats.dataset.html = s;
            stats.innerHTML = s;
        }
    }
    const page = scrollClass ? panel.closest(`.${scrollClass}`) : null;
    if (page && !page.hasAttribute("data-vz-retro")) {
        page.setAttribute("data-vz-retro", "");
        page.setAttribute("data-vz-page", "");
    }
    listen(doc);
    applyAchievements(doc);
    keepTranslated(row);
    keepTranslated(doc.querySelector(".romm-tab-content"));
    fitPanel(panel, false);
    // Each of Tender's tabs goes over the piece of the panel that opens it, a little wider than it
    // so the ring has air, and never past the edge of the window.
    const view = doc.defaultView;
    for (const tab of tabs) {
        const name = tabName(tab);
        const label = tabLabel(name);
        if (tab.dataset.vzLabel !== label)
            tab.dataset.vzLabel = label;
        const target = panel.querySelector(`[data-vz-tab="${name}"]`);
        const r = target?.getBoundingClientRect();
        if (!r || !view || r.width <= 0 || r.height <= 0) {
            tab.removeAttribute("data-vz-at");
            continue;
        }
        const pad = 7;
        const x = Math.max(6, r.left - pad);
        const y = r.top - pad;
        const w = Math.min(view.innerWidth - 6, r.right + pad) - x;
        const h = r.height + 2 * pad;
        const at = `${Math.round(x)},${Math.round(y)},${Math.round(w)},${Math.round(h)}`;
        // Worked out from where the button actually lands (see place() below) and checked each time:
        // the page scrolling or Tender redrawing the bar moves it.
        const now = tab.getBoundingClientRect();
        if (tab.dataset.vzAt === at && Math.abs(now.left - x) < 1 && Math.abs(now.top - y) < 1)
            continue;
        tab.dataset.vzAt = at;
        tab.style.setProperty("left", "0px", "important");
        tab.style.setProperty("top", "0px", "important");
        tab.style.setProperty("width", `${w}px`, "important");
        tab.style.setProperty("height", `${h}px`, "important");
        const zero = tab.getBoundingClientRect();
        tab.style.setProperty("left", `${x - zero.left}px`, "important");
        tab.style.setProperty("top", `${y - zero.top}px`, "important");
    }
}
// The page is also looked at the moment Tender's row appears, not only on the next tick.
let watched = null;
let observer = null;
let soon = false;
let tickNow = () => { };
function watch(doc) {
    if (watched === doc)
        return;
    observer?.disconnect();
    watched = doc;
    const view = doc.defaultView;
    if (!view)
        return;
    observer = new view.MutationObserver(() => {
        if (soon || !doc.querySelector(".romm-play-section-row") || doc.querySelector(".vz-retro"))
            return;
        soon = true;
        view.requestAnimationFrame(() => {
            soon = false;
            tickNow();
        });
    });
    observer.observe(doc.body, { childList: true, subtree: true });
}
// After a retro game: RomM reads its achievements again (with Vistazo's own key) and the page
// shows them; without the key, what Tender has is read again a little later and a while later
// (Tender reads RomM again when the game ends, and RomM 5.5 reads RetroAchievements by itself
// after a game).
const pending = new Map();
function afterGame(appid) {
    const data = cache.get(appid);
    if (!data || isUnloaded())
        return;
    pending.get(appid)?.forEach(clearTimeout);
    const again = () => {
        if (!isUnloaded() && cache.has(appid))
            load(appid);
    };
    pending.set(appid, [setTimeout(again, 20 * 1000), setTimeout(again, 3 * 60 * 1000)]);
    if (!data.raId)
        return;
    fromAddon(data.raId, true)
        .then((p) => {
        if (isUnloaded() || !p?.ok)
            return;
        // The add-on's figures are never behind Tender's (Tender reads the same source, then keeps them).
        fresh.set(appid, toFresh(p));
        const now = cache.get(appid);
        if (now)
            applyFresh(appid, now);
        changed();
    })
        .catch((e) => console.warn("[Vistazo] achievements after a game", e));
}
function watchGames() {
    const reg = safe(() => SteamClient.GameSessions.RegisterForAppLifetimeNotifications((u) => {
        if (u && u.bRunning === false && cache.get(Number(u.unAppID)))
            afterGame(Number(u.unAppID));
    }), null);
    return () => {
        safe(() => reg?.unregister(), undefined);
        pending.forEach((ts) => ts.forEach(clearTimeout));
        pending.clear();
    };
}
function watchRetroPages() {
    const tick = () => {
        if (isUnloaded())
            return;
        try {
            sync();
        }
        catch (e) {
            console.warn("[Vistazo] retro page", e);
        }
    };
    listeners.add(tick);
    tickNow = tick;
    const timer = setInterval(tick, 400);
    const stopGames = watchGames();
    return () => {
        clearInterval(timer);
        stopGames();
        listeners.delete(tick);
        observer?.disconnect();
        observer = null;
        watched = null;
        tickNow = () => { };
        clear(safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance.BrowserWindow.document, undefined));
    };
}

// Calm menu sounds. Every UI sound in Steam goes through one player that fetches "/sounds/<name>.wav";
// we hand it our own sound instead. Ours are synthesised here (soft sine tones and bells, no files),
// and play through Steam's own audio output, so its volume, output device and "UI sounds" switch still apply.
const RATE = 48000;
function render(spec) {
    const tones = [...(spec.tones ?? [])];
    for (const b of spec.bells ?? []) {
        tones.push(b);
        tones.push({ ...b, f: b.f * 2.76, to: undefined, g: (b.g ?? 1) * 0.22, decay: b.decay * 0.45 });
        tones.push({ ...b, f: b.f * 5.4, to: undefined, g: (b.g ?? 1) * 0.06, decay: b.decay * 0.25 });
    }
    const end = Math.max(0.02, ...tones.map((t) => (t.at ?? 0) + (t.attack ?? 0.004) + t.decay * 6), ...(spec.air ?? []).map((a) => (a.at ?? 0) + a.len));
    const n = Math.ceil(end * RATE);
    const out = new Float32Array(n);
    for (const t of tones) {
        const start = Math.floor((t.at ?? 0) * RATE);
        const attack = t.attack ?? 0.004;
        const len = Math.min(n - start, Math.ceil((attack + t.decay * 6) * RATE));
        const g = t.g ?? 1;
        let phase = 0;
        for (let i = 0; i < len; i++) {
            const s = i / RATE;
            const k = len > 1 ? i / (len - 1) : 0;
            const f = t.to ? t.f * Math.pow(t.to / t.f, Math.min(1, s / (attack + t.decay * 2))) : t.f;
            phase += (2 * Math.PI * f) / RATE;
            const env = s < attack ? s / attack : Math.exp(-(s - attack) / t.decay);
            out[start + i] += Math.sin(phase) * env * g * (1 - k * k * k); // gentle fade to zero, no click
        }
    }
    let seed = 1;
    const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (const a of spec.air ?? []) {
        const start = Math.floor((a.at ?? 0) * RATE);
        const len = Math.min(n - start, Math.ceil(a.len * RATE));
        let y = 0;
        for (let i = 0; i < len; i++) {
            const k = i / len;
            const fc = a.from * Math.pow(a.to / a.from, k);
            const alpha = 1 - Math.exp((-2 * Math.PI * fc) / RATE);
            y += alpha * (noise() - y);
            out[start + i] += y * Math.sin(Math.PI * k) * (a.g ?? 1);
        }
    }
    let max = 0;
    for (let i = 0; i < n; i++)
        max = Math.max(max, Math.abs(out[i]));
    if (max > 0)
        for (let i = 0; i < n; i++)
            out[i] *= spec.peak / max;
    return out;
}
// Pitches: a pentatonic set around A5, so any two sounds heard together stay consonant.
const tick = (f, peak) => ({
    tones: [{ f, decay: 0.012 }, { f: f / 2, g: 0.35, decay: 0.018 }],
    peak,
});
const pair = (a, b, peak, gap = 0.06) => ({
    tones: [
        { f: a, decay: 0.05 },
        { f: b, at: gap, decay: 0.09 },
    ],
    peak,
});
const sweep = (from, to, airFrom, airTo) => ({
    tones: [{ f: from, to, attack: 0.02, decay: 0.05, g: 0.6 }],
    air: [{ from: airFrom, to: airTo, len: 0.16, g: 0.5 }],
    peak: 0.16,
});
const bump = { tones: [{ f: 196, decay: 0.03 }], peak: 0.22 };
const toast = { bells: [{ f: 1319, decay: 0.16 }, { f: 1760, at: 0.08, decay: 0.22, g: 0.8 }], peak: 0.24 };
const SPECS = {
    deck_ui_navigation: tick(1320, 0.2),
    deck_ui_tile_scroll: tick(1175, 0.14),
    deck_ui_misc_01: tick(1320, 0.16),
    deck_ui_misc_08: tick(1175, 0.16),
    deck_ui_misc_10: tick(1047, 0.16),
    deck_ui_volume: tick(1047, 0.16),
    deck_ui_slider_up: tick(1320, 0.12),
    deck_ui_slider_down: tick(1175, 0.12),
    deck_ui_typing: { tones: [{ f: 2349, decay: 0.006 }], peak: 0.08 },
    pop_sound: tick(880, 0.2),
    deck_ui_default_activation: pair(880, 1320, 0.26),
    confirmation_positive: pair(784, 1175, 0.28),
    confirmation_negative: {
        tones: [
            { f: 392, decay: 0.06 },
            { f: 330, at: 0.08, decay: 0.12 },
        ],
        peak: 0.24,
    },
    deck_ui_switch_toggle_on: pair(1047, 1568, 0.18, 0.035),
    deck_ui_switch_toggle_off: pair(1568, 1047, 0.18, 0.035),
    deck_ui_bumper_end: bump,
    deck_ui_bumper_end_02: bump,
    bumper_end: bump,
    deck_ui_tab_transition_01: {
        tones: [{ f: 988, decay: 0.03, g: 0.7 }],
        air: [{ from: 600, to: 2400, len: 0.1, g: 0.4 }],
        peak: 0.14,
    },
    deck_ui_show_modal: sweep(587, 880, 400, 2000),
    deck_ui_hide_modal: sweep(880, 587, 2000, 400),
    deck_ui_side_menu_fly_in: sweep(659, 988, 300, 2400),
    deck_ui_side_menu_fly_out: sweep(988, 659, 2400, 300),
    deck_ui_into_game_detail: {
        tones: [
            { f: 659, attack: 0.012, decay: 0.12 },
            { f: 988, attack: 0.012, at: 0.04, decay: 0.14, g: 0.7 },
        ],
        peak: 0.2,
    },
    deck_ui_out_of_game_detail: {
        tones: [
            { f: 988, attack: 0.01, decay: 0.08, g: 0.7 },
            { f: 659, attack: 0.01, at: 0.04, decay: 0.1 },
        ],
        peak: 0.18,
    },
    deck_ui_launch_game: {
        bells: [
            { f: 523, decay: 0.35 },
            { f: 659, at: 0.09, decay: 0.35, g: 0.9 },
            { f: 784, at: 0.18, decay: 0.4, g: 0.8 },
            { f: 1047, at: 0.27, decay: 0.6, g: 0.7 },
        ],
        peak: 0.32,
    },
    deck_ui_toast: toast,
    deck_ui_message_toast: { bells: [{ f: 1175, decay: 0.14 }, { f: 1568, at: 0.07, decay: 0.2, g: 0.8 }], peak: 0.24 },
    desktop_toast_default: toast,
    desktop_toast_short: { bells: [{ f: 1319, decay: 0.12 }], peak: 0.22 },
    deck_ui_achievement_toast: {
        bells: [
            { f: 784, decay: 0.3 },
            { f: 1175, at: 0.1, decay: 0.35, g: 0.85 },
            { f: 1568, at: 0.2, decay: 0.6, g: 0.75 },
        ],
        peak: 0.3,
    },
};
const buffers = new Map();
function bufferFor(name) {
    const spec = SPECS[name];
    if (!spec)
        return null;
    let b = buffers.get(name);
    if (!b) {
        const data = render(spec);
        b = new AudioBuffer({ length: data.length, sampleRate: RATE, numberOfChannels: 1 });
        b.copyToChannel(data, 0);
        buffers.set(name, b);
    }
    return b;
}
// Steam's player only loads files from its own folder, so ours go straight to its output:
// same audio context and destination, hence the same volume and device.
function play(name) {
    const buf = bufferFor(name);
    if (!buf || !manager)
        return null;
    let src = null;
    let stopped = false;
    const mg = manager;
    Promise.resolve(mg.CreateContextIfNeeded?.())
        .then(() => mg.GetActiveDestination())
        .then((dest) => {
        if (stopped || !mg.context)
            return;
        src = mg.context.createBufferSource();
        src.buffer = buf;
        src.connect(dest);
        src.onended = () => src?.disconnect();
        src.start(0);
    })
        .catch(() => { });
    // Shaped like Steam's playback handle, in case a caller stops it.
    return {
        url: `/sounds/${name}.wav`,
        StopPlayback() {
            stopped = true;
            try {
                src?.stop(0);
            }
            catch {
                /* already ended */
            }
        },
    };
}
// Steam's own "UI sounds" switch: when it is off we leave every call to Steam untouched.
const uiSoundsEnabled = () => safe(() => settingsStore.m_ClientSettings.enable_ui_sounds !== false, true);
const nameOf = (url) => /\/sounds\/([^/?#]+)\.wav(?:[?#]|$)/.exec(url)?.[1] ?? null;
let manager = null;
const findManager = () => safe(() => DFL.findModuleChild((mod) => {
    if (!mod || typeof mod !== "object")
        return undefined;
    for (const k in mod)
        if (mod[k]?.GamepadUIAudio?.m_AudioPlaybackManager)
            return mod[k];
    return undefined;
})?.GamepadUIAudio?.m_AudioPlaybackManager, null);
// Swap Steam's sound for ours while `on`; uninstall restores whatever was there before.
// Right after boot Steam may not have set its sound player up yet: look again a few times.
function installSounds(isOn) {
    let uninstall = null;
    let timer;
    let tries = 0;
    const attempt = () => {
        if (isUnloaded())
            return;
        uninstall = hookSounds(isOn);
        if (uninstall)
            return;
        if (++tries < 4)
            timer = setTimeout(attempt, 5000 * tries);
        else
            console.warn("[Vistazo] sound player not found; Steam's sounds stay");
    };
    attempt();
    return () => {
        clearTimeout(timer);
        uninstall?.();
    };
}
function hookSounds(isOn) {
    manager = findManager();
    // Everything play() needs: if a Steam update renames any of it, Steam keeps its own sounds.
    if (typeof manager?.PlayAudioURLWithRepeats !== "function" || typeof manager.GetActiveDestination !== "function") {
        manager = null;
        return null;
    }
    const previous = Object.getOwnPropertyDescriptor(manager, "PlayAudioURLWithRepeats");
    const orig = manager.PlayAudioURLWithRepeats;
    const w = function (url, ...rest) {
        try {
            if (isOn() && uiSoundsEnabled() && typeof url === "string" && !rest[0]) {
                const name = nameOf(url);
                const handle = name ? play(name) : null; // null when we have no sound of that name
                if (handle)
                    return handle;
            }
        }
        catch (e) {
            console.error("[Vistazo] sound", e); // fall back to Steam's own sound
        }
        return orig.call(this, url, ...rest);
    };
    manager.PlayAudioURLWithRepeats = w;
    return () => {
        if (manager && manager.PlayAudioURLWithRepeats === w) {
            if (previous)
                Object.defineProperty(manager, "PlayAudioURLWithRepeats", previous);
            else
                delete manager.PlayAudioURLWithRepeats;
        }
        manager = null;
        buffers.clear();
    };
}

const ROUTE = "/library/app/:appid";
const HOME = "/library/home";
// Steam store games only: shortcuts (Tender/RomM and other non-Steam apps) keep their own page untouched.
function isSteamGame(overview) {
    return overview?.app_type === 1 && safe(() => !overview.BIsModOrShortcut?.(), false);
}
// Each loaded copy of the plugin marks its own wrappers. After unload (uninstall, update) the old
// wrappers may still sit on mounted elements, so they turn into pass-throughs.
const MARK = Symbol("vistazo");
let active = true;
const isOurs = (x) => !!x && x[MARK] === true;
const ours = (x) => {
    x[MARK] = true;
    return x;
};
const wrapCache = new Map();
// Steam renders the app page through nested function / memo components. To change their output we
// swap the element's type for a wrapper that calls the original and post-processes the result.
// Wrappers are cached per original type so React keeps the same identity and never remounts.
function wrapType(el, tag, after) {
    const orig = el?.type;
    if (!orig || isOurs(orig))
        return;
    let cache = wrapCache.get(tag);
    if (!cache)
        wrapCache.set(tag, (cache = new WeakMap()));
    let w = cache.get(orig);
    if (!w) {
        const run = (props, out) => {
            if (!active)
                return out;
            try {
                return after(props, out);
            }
            catch (e) {
                console.error(`[Vistazo] ${tag}`, e);
                return out;
            }
        };
        const wrapFn = (fn) => ours(function (props, ref) {
            return run(props, fn.call(this, props, ref));
        });
        if (typeof orig === "function" && orig.prototype?.isReactComponent) {
            const Base = orig;
            // Steam's class components are MobX observers: on first render MobX installs its reactive render
            // as an own property via Object.defineProperty, after which the prototype render is bypassed.
            // Other plugins may wrap the same class the same way, so we chain instead of replacing:
            // intercept that defineProperty for this instance and wrap whatever render ends up installed.
            const wrapOwn = (self, fn) => ours(function (...r) {
                return run(self.props, fn.apply(self, r));
            });
            const needsWrap = (d) => !!d && typeof d.value === "function" && !isOurs(d.value);
            const adoptOwnRender = (self) => {
                const d = Object.getOwnPropertyDescriptor(self, "render");
                if (needsWrap(d)) {
                    Object.defineProperty(self, "render", {
                        ...d,
                        value: wrapOwn(self, d.value),
                    });
                }
            };
            w = class extends Base {
                constructor(...args) {
                    super(...args);
                    adoptOwnRender(this);
                }
                render(...rargs) {
                    const self = this;
                    const define = Object.defineProperty;
                    Object.defineProperty = function (o, k, d) {
                        if (o === self && k === "render" && needsWrap(d))
                            d = { ...d, value: wrapOwn(self, d.value) };
                        return define.call(Object, o, k, d);
                    };
                    let out;
                    try {
                        out = super.render(...rargs);
                    }
                    finally {
                        Object.defineProperty = define;
                    }
                    adoptOwnRender(self);
                    return run(self.props, out);
                }
            };
            ours(w);
        }
        else if (typeof orig === "function") {
            w = wrapFn(orig);
        }
        else if (typeof orig === "object" && typeof orig.type === "function") {
            w = { ...orig, type: wrapFn(orig.type), [MARK]: true }; // React.memo
        }
        else if (typeof orig === "object" && typeof orig.render === "function") {
            w = { ...orig, render: wrapFn(orig.render), [MARK]: true }; // forwardRef
        }
        else {
            return;
        }
        cache.set(orig, w);
    }
    el.type = w;
}
// One console line per broken hook, not one per render, so a Steam update that moves things is visible.
const reported = new Set();
function missed(what) {
    if (reported.has(what))
        return;
    reported.add(what);
    console.warn(`[Vistazo] ${what}: Steam's page changed shape; leaving it as is`);
}
function findAll(node, pred, acc = []) {
    if (!node || typeof node !== "object")
        return acc;
    if (Array.isArray(node)) {
        for (const n of node)
            findAll(n, pred, acc);
        return acc;
    }
    if (pred(node)) {
        acc.push(node);
        return acc;
    }
    return findAll(node.props?.children, pred, acc);
}
// Body under the hero renders a list: [play bar, cloud status, …, tabs]. The tabs entry is a focus
// wrapper around the tab-strip host. Put the panel right before it.
const isTabsHost = (x) => x?.props?.fnOnCancelFromTabHeader !== undefined && x?.props?.setSections;
const isBody = (x) => x?.props?.onGameInfoToggle !== undefined &&
    x?.props?.setSections &&
    x?.props?.overview;
// A game that is an add-on's own entry in Steam (a RomM game, say) gets the same first screen,
// with what the add-on hands over. Any non-Steam entry may be one: what is put on its page looks
// it up and stays out of the way when it is not.
const isOwnGame = (overview) => !!overview && safe(() => !!overview.BIsShortcut?.(), false);
// The add-on whose page this entry gets.
const shownOwner = (appid) => ownerOf(appid);
// Steam's play row: [play button, last session and play time, controller and settings buttons].
// What add-ons offer to do with the game goes right after the play button, inside the row.
const isPlayStats = (x) => x?.props?.statusPanelType !== undefined && x?.props?.overview;
function afterPlayBar(props, out) {
    if (!isSteamGame(props?.overview))
        return out;
    const row = DFL.findInReactTree(out, (x) => Array.isArray(x?.props?.children) && x.props.children.some(isPlayStats));
    if (!row) {
        // The row is drawn a component or two deeper (same props); follow them.
        for (const inner of findAll(out, isBody))
            wrapType(inner, "play-bar", afterPlayBar);
        return out;
    }
    const kids = row.props.children;
    if (!kids.some((c) => c?.key === "vistazo-acts"))
        kids.splice(kids.findIndex(isPlayStats), 0, SP_REACT.createElement(RowSwitch, { key: "vistazo-acts", appid: props.overview.appid }));
    return out;
}
function afterBody(props, out) {
    const overview = props?.overview;
    const own = isOwnGame(overview);
    if (!own && !isSteamGame(overview))
        return out;
    const list = DFL.findInReactTree(out, (x) => Array.isArray(x?.props?.children) &&
        x.props.children.some((c) => c && DFL.findInReactTree(c, isTabsHost)));
    if (!list) {
        // Steam nests the body one component deeper (same props); follow it.
        for (const inner of findAll(out, isBody))
            wrapType(inner, "body-inner", afterBody);
        return out;
    }
    const children = list.props.children;
    if (!own)
        for (const c of children)
            if (isBody(c))
                wrapType(c, "play-bar", afterPlayBar);
    const idx = children.findIndex((c) => c && DFL.findInReactTree(c, isTabsHost));
    // Keep the original tabs in the same boundary as the replacement. If the panel
    // cannot render, the player can still navigate Steam's own page.
    if (idx >= 0 && children[idx]?.key !== "vistazo-tabs") {
        children[idx] = SP_REACT.createElement(TabsSwitch, {
            key: "vistazo-tabs", own, appid: overview.appid, sticky: !!props.bStickyHeader,
        }, children[idx]);
    }
    return out;
}
function afterDetails(props, out) {
    if (!isSteamGame(props?.overview) && !isOwnGame(props?.overview))
        return out;
    for (const body of findAll(out, isBody))
        wrapType(body, "body", afterBody);
    return out;
}
function patchAppPage() {
    return routerHook.addPatch(ROUTE, (tree) => {
        const routeProps = DFL.findInReactTree(tree, (x) => x?.renderFunc);
        if (!routeProps) {
            missed("route");
            return tree;
        }
        const handler = DFL.createReactTreePatcher([
            (t) => DFL.findInReactTree(t, (x) => x?.props?.children?.props?.overview)
                ?.props?.children,
        ], (_, ret) => {
            try {
                const details = DFL.findInReactTree(ret, (x) => x?.props?.onGameInfoButtonToggle !== undefined &&
                    x?.props?.overview);
                if (details)
                    wrapType(details, "details", afterDetails);
                else
                    missed("details");
            }
            catch (e) {
                console.error("[Vistazo] patch", e);
            }
            return ret;
        }, "Vistazo");
        DFL.afterPatch(routeProps, "renderFunc", handler);
        return tree;
    });
}
// Home: our "Escenario" replaces Steam's home (recent games, What's New, Friends and Recommended tabs).
// Steam's home is a memo component whose output is a page frame (header, footer padding) around the
// recent-games shelf and the tabs. We keep the frame, so Steam's top bar stays, and put ours inside.
const isHomeFrame = (x) => x?.props?.headerVisibility !== undefined && x?.props?.children;
// If our screen fails to draw (a Steam update moved something it reads), Steam's own shows instead.
function HomeSwitch({ steam }) {
    return SP_REACT.createElement(Guard, { name: "home", fallback: steam }, SP_REACT.createElement(Home));
}
function TabsSwitch({ own, appid, sticky, children }) {
    useAddons();
    const addon = own ? shownOwner(appid) : null;
    if (own && !addon)
        return children;
    if (sticky)
        return null;
    return SP_REACT.createElement(Guard, {
        name: addon ? "add-on page" : "page", key: JSON.stringify([appid, addon?.id]), fallback: children,
    }, addon ? SP_REACT.createElement(AddonPage, { appid, addon }) : SP_REACT.createElement(Panel, { appid }));
}
function RowSwitch({ appid }) {
    return SP_REACT.createElement(Guard, { name: "play row", key: appid }, SP_REACT.createElement(RowActions, { appid }));
}
function afterHome(_, out) {
    const frame = DFL.findInReactTree(out, isHomeFrame);
    if (!frame)
        missed("home");
    else
        frame.props = {
            ...frame.props,
            children: SP_REACT.createElement(HomeSwitch, { steam: frame.props.children }),
        };
    return out;
}
function patchHome() {
    return routerHook.addPatch(HOME, (props) => {
        try {
            const el = props.children?.type?.({}); // Decky's wrapper returns the original home element
            if (el?.type) {
                wrapType(el, "home", afterHome);
                props.children = el;
            }
        }
        catch (e) {
            console.error("[Vistazo] home", e);
        }
        return props;
    });
}
// An open eye: "vistazo" means a glance. Drawn with the current colour so Decky's list styles it.
function GlanceIcon() {
    // The tab icon is drawn in the quick access menu's own window: hand it over so the colours reach it.
    const ref = SP_REACT.useRef(null);
    SP_REACT.useEffect(() => registerDoc(ref.current?.ownerDocument), []);
    return (SP_JSX.jsxs("svg", { ref: ref, viewBox: "0 0 24 24", width: "1em", height: "1em", "aria-hidden": "true", children: [SP_JSX.jsx("path", { d: "M2 12c2.6-4.4 6-6.6 10-6.6s7.4 2.2 10 6.6c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12z", fill: "none", stroke: "currentColor", strokeWidth: "1.9", strokeLinejoin: "round" }), SP_JSX.jsx("circle", { cx: "12", cy: "12", r: "3.2", fill: "currentColor" })] }));
}
function handOverPage(content) {
    let tries = 0;
    const step = () => {
        const state = safe(() => DeckyPluginLoader.deckyState, null);
        const now = safe(() => state?.publicState(), null);
        if (!now || now.activePlugin?.content !== content)
            return; // not open, or already handed over
        const next = now.plugins?.find((p) => p.name === "Vistazo +HLTB" && p.content !== content);
        if (next)
            return void safe(() => state.setActivePlugin("Vistazo +HLTB"), undefined);
        if (++tries < 60)
            setTimeout(step, 1000);
    };
    setTimeout(step, 1000);
}
var index = definePlugin(() => {
    const patch = patchAppPage();
    const homePatch = patchHome();
    const removeSounds = installSounds(() => true);
    const stopTheme = watchTheme();
    const stopWatching = watchGames$1();
    const stopUpdates = watchUpdates();
    const stopRetro = watchRetroPages();
    const closeAddons = openAddons();
    const stopOwn = watchAddonGames((appid) => !!ownerOf(appid));
    const stopHeader = watchHeader();
    const content = SP_JSX.jsx(SettingsPanel, {});
    return {
        name: "Vistazo +HLTB",
        titleView: SP_JSX.jsx("div", { children: "Vistazo +HLTB" }),
        content,
        icon: SP_JSX.jsx(GlanceIcon, {}),
        onDismount() {
            active = false;
            markUnloaded();
            removeSounds();
            stopWatching();
            stopUpdates();
            stopRetro();
            stopOwn();
            stopHeader();
            stopTheme();
            closeAddons();
            routerHook.removePatch(ROUTE, patch);
            routerHook.removePatch(HOME, homePatch);
            handOverPage(content);
        },
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
