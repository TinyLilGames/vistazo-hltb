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
    storePage: "Página de la tienda",
    workshop: "Workshop",
    uninstall: "Desinstalar",
    uninstallTitle: (name) => `¿Desinstalar ${name}?`,
    uninstallBody: (size) => `${size ? `Se liberan ${size}.` : "Se borra del disco."} Sigue en tu biblioteca y puedes volver a instalarlo.`,
    seeAllAchievements: "Ver todos los logros",
    achievements: "logros",
    setsDone: (done, total) => `${done} de ${total} sets`,
    platinum: "Platino",
    progressSoFar: (p) => `Llevas el ${p}`,
    upNext: "El siguiente",
    mostRecent: "El último logro",
    rarest: "Tu logro más raro",
    players: "Jugadores",
    hiddenLeft: (n) => n === 1
        ? "Queda 1 logro, oculto hasta conseguirlo"
        : `Quedan ${n} logros, ocultos hasta conseguirlos`,
    allEarned: "Todos los logros conseguidos",
    noAchievements: "Sin logros de Steam",
    achievementsUnavailable: "Los logros no se pueden leer ahora",
    loadingAchievements: "Cargando logros…",
    hiddenAchievement: "Logro oculto",
    hiddenAchievementDesc: "Se desvela al conseguirlo.",
    // Home
    installed: "Instalados",
    notPlayedYet: "Sin jugar todavía",
    minutesPlayed: (m) => `${m} min ${m === 1 ? "jugado" : "jugados"}`,
    hoursPlayed: (h) => `${h} h ${h === "1" ? "jugada" : "jugadas"}`,
    playedToday: "Jugado hoy",
    playedYesterday: "Jugado ayer",
    playedDaysAgo: (d) => `Jugado hace ${d} días`,
    newsLabel: "NOVEDADES",
    newsSteam: "NOTICIAS DE STEAM",
    newsRead: "Leer",
    newsAgo: (d) => (d < 1 ? "Hoy" : d < 14 ? `Hace ${d} d` : d < 60 ? `Hace ${Math.round(d / 7)} sem` : `Hace ${Math.round(d / 30)} meses`),
    achGuideLabel: "Guías de logros",
    achGuideDesc: "En la página de logros de Steam, Y muestra los logros que te faltan y ofrece buscar una guía de cada uno: en la web o en YouTube.",
    guidesSection: "Guías de logros",
    guidePlayers: (p) => `${p}% de los jugadores`,
    guideLoading: "Cargando…",
    guideNone: "No te falta ningún logro.",
    guideBack: "Volver a la lista",
    guideTitle: "Logros por conseguir",
    guideYoutube: "YouTube",
    guideWeb: "Buscar en la web",
    newsShowLabel: "Barra de noticias",
    newsShowDesc: "Las últimas novedades de los desarrolladores, o de Steam, bajo los logros.",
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
    addTo: "Añadir a…",
    changeArtwork: "Cambiar imagen…",
    favorites: "Favoritos",
    properties: "Propiedades…",
    options: "Opciones",
    openLibrary: "Abrir la biblioteca",
    wholeLibrary: "Toda la biblioteca",
    // Keyboard keys that switch shelves (shown instead of L1/R1 while the keyboard is in use).
    keyPrevShelf: "Re Pág",
    keyNextShelf: "Av Pág",
    noInstalledGames: "No hay juegos instalados.",
    emptyShelf: "Esta estantería está vacía.",
    online: "Conectado",
    away: "Ausente",
    doNotDisturb: "No molestar",
    invisible: "Invisible",
    offline: "Desconectado",
    // Settings
    homeSection: "Inicio",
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
    hintMore: "R1 Más",
    hintBack: "B Volver",
    aOpensPageLabel: "Intercambiar A y X",
    aOpensPageDesc: "A abre la ficha y X juega.",
    gfnSection: "GeForce NOW",
    playCloud: "Jugar en GeForce NOW",
    cloudOn: "GeForce NOW por defecto: sí",
    cloudOff: "GeForce NOW por defecto: no",
    gfnPlayLabel: "Jugar con GeForce NOW",
    gfnPlayDesc: "En la pantalla de inicio, el botón de jugar inicia los juegos con GeForce NOW cuando el complemento puede.",
    gfnLabel: "Complemento GeForce NOW",
    gfnDesc: "Un botón de GeForce NOW junto a Jugar y los juegos que elijas como entradas en Steam con su estantería.",
    gfnInstall: "Instalar el complemento",
    gfnUpdate: "Buscar actualización",
    gfnNotInstalled: "No está instalado.",
    gfnInstalled: (v) => `Instalado: versión ${v}.`,
    gfnAsked: "Decky te pedirá confirmar.",
    gfnUpToDate: "Está al día.",
    gfnFailed: "No se pudo consultar GitHub.",
    lockSection: "Juegos que no son de Steam",
    lockLabel: "Fijar páginas de juegos que no son de Steam",
    lockDesc: "La página de un juego emulado o añadido a mano se queda quieta, sin deslizarse hacia arriba.",
    shelvesSection: "Estanterías",
    installedDesc: "Juegos de Steam instalados.",
    collectionDesc: "Colección de Steam.",
    platinumShelf: "Platino",
    platinumDesc: "Todos tus juegos con todos los logros.",
    platinumEmpty: "Aún no hay juegos en platino, o se está revisando tu biblioteca.",
    libraryShelf: "Biblioteca",
    storeShelf: "Tienda",
    addonShelfDesc: "De un complemento.",
    libraryDesc: "Abre la biblioteca de Steam, con 8 juegos para jugar a continuación.",
    storeDesc: "Abre la tienda de Steam, con los juegos de tu lista de deseos en oferta.",
    openStore: "Abrir la tienda",
    openStorePage: "Abrir en la tienda",
    dealsLoading: "Buscando ofertas…",
    dealsError: "No se pudo conectar con la tienda de Steam.",
    dealsNone: "Ningún juego de tu lista de deseos está en oferta ahora.",
    dealsEmptyWishlist: "Tu lista de deseos está vacía o es privada: hazla pública en la privacidad de Steam.",
    lastShelf: "Siempre queda al menos una.",
    lookOff: "Tema apagado",
    accentLabel: "Color de la ficha",
    accentAuto: "Automático (de la portada)",
    accentNames: ["Azul", "Verde", "Lima", "Dorado", "Naranja", "Rojo", "Rosa", "Morado"],
    accentAutoLabel: "Color según la portada",
    accentAutoDesc: "Cada ficha toma el color principal de su portada. Con Y en un juego puedes elegir otro.",
    accentReset: "Quitar los colores elegidos",
    accentMore: "Más colores…",
    accentHues: ["Rojo", "Naranja", "Ámbar", "Amarillo", "Lima", "Verde", "Turquesa", "Cian", "Azul", "Índigo", "Violeta", "Rosa"],
    accentDeep: (name) => `${name} oscuro`,
    boxItemsSection: "Qué mostrar en la caja",
    progressLabel: "Progreso",
    progressDesc: "Tus horas en una barra, con un punto por cada tiempo de la duración del juego.",
    hltbShowLabel: "Duración del juego",
    hltbShowDesc: "Cuánto se tarda en pasarlo.",
    layoutStats: "Progreso",
    layoutSection: "Posición en la caja",
    layoutAcross: "Horizontal",
    layoutAcrossDesc: "De izquierda (0) a derecha (100).",
    layoutDown: "Vertical",
    layoutDownDesc: "De arriba (0) a abajo (100).",
    layoutReset: "Restablecer posiciones",
    colorLabel: "Color",
    colorDesc: "De la selección y los botones principales.",
    groupHome: "Pantalla de inicio",
    groupPage: "Ficha del juego",
    groupLook: "Aspecto y menús",
    groupBoxTitle: "Caja de la ficha",
    themeSection: "Menús y texto",
    themeMissing: "No se pudo instalar. Reinicia Decky para reintentarlo.",
    needsLoader: "Necesita CSS Loader, de la tienda de Decky.",
    largeTextDesc: "Ajustes y menús más fáciles de leer.",
    largeTextLabel: "Texto grande",
    themeDesc: "Negro puro y un tono vivo en lo que se puede pulsar.",
    themeLabel: "Obsidiana en toda la consola",
    colorNames: { Lima: "Lima", Fucsia: "Fucsia", Azul: "Azul", Sobrio: "Blanco" },
    motionLabel: "Movimiento",
    motionDesc: "Las portadas crecen al elegirlas y los cambios se suavizan.",
    topBarSection: "Barra superior",
    avatarLabel: "Tu foto",
    avatarDesc: "La forma de tu foto de perfil, arriba a la derecha.",
    avatarNames: { steam: "Como en Steam", rounded: "Esquinas redondeadas", round: "Redonda" },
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
    settingsBack: "Ajustes de Vistazo",
    shelvesCount: (n) => (n === 1 ? "Una estantería" : `${n} estanterías`),
};
const en = {
    storePage: "Store page",
    workshop: "Workshop",
    uninstall: "Uninstall",
    uninstallTitle: (name) => `Uninstall ${name}?`,
    uninstallBody: (size) => `${size ? `It frees ${size}.` : "It is deleted from the disk."} It stays in your library and can be installed again.`,
    seeAllAchievements: "See all achievements",
    achievements: "achievements",
    setsDone: (done, total) => `${done} of ${total} sets`,
    platinum: "Platinum",
    progressSoFar: (p) => `${p} done`,
    upNext: "Up next",
    mostRecent: "Most recent",
    rarest: "Your rarest one",
    players: "Players",
    hiddenLeft: (n) => n === 1 ? "1 achievement left, hidden until earned" : `${n} achievements left, hidden until earned`,
    allEarned: "Every achievement earned",
    noAchievements: "No Steam achievements",
    achievementsUnavailable: "Achievements can't be read right now",
    loadingAchievements: "Loading achievements…",
    hiddenAchievement: "Hidden achievement",
    hiddenAchievementDesc: "Revealed once you earn it.",
    installed: "Installed",
    notPlayedYet: "Not played yet",
    minutesPlayed: (m) => `${m} min played`,
    hoursPlayed: (h) => `${h} h played`,
    playedToday: "Played today",
    playedYesterday: "Played yesterday",
    playedDaysAgo: (d) => `Played ${d} days ago`,
    newsLabel: "NEWS",
    newsSteam: "STEAM NEWS",
    newsRead: "Read",
    newsAgo: (d) => (d < 1 ? "Today" : d < 14 ? `${d}d ago` : d < 60 ? `${Math.round(d / 7)}w ago` : `${Math.round(d / 30)}mo ago`),
    achGuideLabel: "Achievement guides",
    achGuideDesc: "On Steam's achievements page, Y lists the achievements you still have to earn and offers to search for a guide for each: on the web or on YouTube.",
    guidesSection: "Achievement guides",
    guidePlayers: (p) => `${p}% of players`,
    guideLoading: "Loading…",
    guideNone: "No locked achievements.",
    guideBack: "Back to the list",
    guideTitle: "Locked achievements",
    guideYoutube: "YouTube",
    guideWeb: "Search the web",
    newsShowLabel: "News bar",
    newsShowDesc: "The latest posts from the game's developers, or from Steam, under the achievements.",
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
    addTo: "Add to…",
    changeArtwork: "Change artwork…",
    favorites: "Favorites",
    properties: "Properties…",
    options: "Options",
    openLibrary: "Open the library",
    wholeLibrary: "Full library",
    keyPrevShelf: "PgUp",
    keyNextShelf: "PgDn",
    noInstalledGames: "No games installed.",
    emptyShelf: "This shelf is empty.",
    online: "Online",
    away: "Away",
    doNotDisturb: "Do not disturb",
    invisible: "Invisible",
    offline: "Offline",
    homeSection: "Home",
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
    hintMore: "R1 More",
    hintBack: "B Back",
    aOpensPageLabel: "Swap A and X",
    aOpensPageDesc: "A opens the page and X plays.",
    gfnSection: "GeForce NOW",
    playCloud: "Play on GeForce NOW",
    cloudOn: "GeForce NOW by default: on",
    cloudOff: "GeForce NOW by default: off",
    gfnPlayLabel: "Play with GeForce NOW",
    gfnPlayDesc: "On the home screen, the play button starts games on GeForce NOW when the add-on can.",
    gfnLabel: "GeForce NOW add-on",
    gfnDesc: "A GeForce NOW button beside Play, and the games you choose as entries in Steam with their own shelf.",
    gfnInstall: "Install the add-on",
    gfnUpdate: "Check for update",
    gfnNotInstalled: "Not installed.",
    gfnInstalled: (v) => `Installed: version ${v}.`,
    gfnAsked: "Decky will ask you to confirm.",
    gfnUpToDate: "Up to date.",
    gfnFailed: "Couldn't reach GitHub.",
    lockSection: "Non-Steam games",
    lockLabel: "Lock non-Steam game pages",
    lockDesc: "The page of an emulated or manually added game stays put instead of sliding up.",
    shelvesSection: "Shelves",
    installedDesc: "Installed Steam games.",
    collectionDesc: "Steam collection.",
    platinumShelf: "Platinum",
    platinumDesc: "All your games with every achievement earned.",
    platinumEmpty: "No platinum games yet, or your library is still being checked.",
    libraryShelf: "Library",
    storeShelf: "Store",
    addonShelfDesc: "From an add-on.",
    libraryDesc: "Opens the Steam library, with 8 games to play next.",
    storeDesc: "Opens the Steam store, with your wishlist games that are on sale.",
    openStore: "Open the store",
    openStorePage: "Open in the store",
    dealsLoading: "Looking for deals…",
    dealsError: "Couldn't reach the Steam store.",
    dealsNone: "None of your wishlist games are on sale right now.",
    dealsEmptyWishlist: "Your wishlist is empty or private: make it public in Steam's privacy settings.",
    lastShelf: "At least one stays on.",
    lookOff: "Theme off",
    accentLabel: "Page color",
    accentAuto: "Automatic (from the cover)",
    accentNames: ["Blue", "Green", "Lime", "Gold", "Orange", "Red", "Pink", "Purple"],
    accentAutoLabel: "Color from the cover",
    accentAutoDesc: "Each game page takes the main color of its cover. Press Y on a game to pick another.",
    accentReset: "Clear chosen colors",
    accentMore: "More colors…",
    accentHues: ["Red", "Orange", "Amber", "Yellow", "Lime", "Green", "Teal", "Cyan", "Blue", "Indigo", "Violet", "Pink"],
    accentDeep: (name) => `Deep ${name.toLowerCase()}`,
    boxItemsSection: "What to show in the box",
    progressLabel: "Progress",
    progressDesc: "Your hours on a bar, with a dot for each how long to beat time you show.",
    hltbShowLabel: "How long to beat",
    hltbShowDesc: "How long the game takes to finish.",
    layoutStats: "Progress",
    layoutSection: "Position in the box",
    layoutAcross: "Horizontal",
    layoutAcrossDesc: "From left (0) to right (100).",
    layoutDown: "Vertical",
    layoutDownDesc: "From top (0) to bottom (100).",
    layoutReset: "Reset positions",
    colorLabel: "Color",
    colorDesc: "For the selection and main buttons.",
    groupHome: "Home screen",
    groupPage: "Game page",
    groupLook: "Look and menus",
    groupBoxTitle: "Game page box",
    themeSection: "Menus and text",
    themeMissing: "Couldn't install it. Restart Decky to try again.",
    needsLoader: "Needs CSS Loader, from the Decky store.",
    largeTextDesc: "Settings and menus easier to read.",
    largeTextLabel: "Larger text",
    themeDesc: "True black, and one vivid color for what you can press.",
    themeLabel: "Obsidiana everywhere",
    colorNames: { Lima: "Lime", Fucsia: "Fuchsia", Azul: "Blue", Sobrio: "White" },
    motionLabel: "Motion",
    motionDesc: "Covers grow when chosen and changes ease in.",
    topBarSection: "Top bar",
    avatarLabel: "Your picture",
    avatarDesc: "The shape of your profile picture, at the top right.",
    avatarNames: { steam: "As Steam shows it", rounded: "Rounded corners", round: "Round" },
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
    settingsBack: "Vistazo settings",
    shelvesCount: (n) => (n === 1 ? "One shelf" : `${n} shelves`),
};
const t = lang === "es" ? es : en;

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

const PLAYER_ICONS = ["dot", "signal", "wifi", "globe", "users", "gamepad", "power"];
const CAPSULES = ["normal", "large", "xl"];
// Cover height in px (the width follows: 2:3). Stock Vistazo is 150.
const CAPSULE_H = { normal: 150, large: 210, xl: 260 };
const AVATARS = ["round", "rounded", "steam"];
const KEY$2 = "vistazo:settings";
const DEFAULTS = { aOpensPage: false, shelves: ["installed"], shelfLibrary: true, shelfStore: true, shelfPlatinum: false, geforceNow: false, gfnPlay: false, avatar: "round", capsule: "large", accentAuto: true, lockShortcuts: true, newsShow: true, achGuide: true, hltbShow: true, progressShow: true, statsX: 50, statsY: 100,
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
const listeners$4 = new Set();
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
    for (const fn of listeners$4)
        fn(current);
}
// For what is not a component: called with the settings every time one changes.
function onSettings(fn) {
    listeners$4.add(fn);
    return () => {
        listeners$4.delete(fn);
    };
}
function useSettings() {
    const [s, set] = SP_REACT.useState(current);
    SP_REACT.useEffect(() => {
        listeners$4.add(set);
        return () => {
            listeners$4.delete(set);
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

// A game's accent colour: the main colour of its cover, found on the device, unless the player picked one
// for that game in the Y menu. It colours the progress bar and the focus highlight on the game page.
const ACCENTS = ["#4B9EEA", "#4CAF50", "#B8F35A", "#F2C94C", "#F2994A", "#EB5757", "#E9568F", "#BB6BD9"];
const PICKED = "vistazo:accents"; // appid -> "#rrggbb" the player chose
const FOUND = "vistazo:accents-found"; // appid -> "#rrggbb" found in the cover, or "" when it had none
const load$2 = (key) => safe(() => JSON.parse(localStorage.getItem(key) ?? "{}") ?? {}, {});
const save$1 = (key, v) => safe(() => localStorage.setItem(key, JSON.stringify(v)), undefined);
let picked = load$2(PICKED);
const found = load$2(FOUND);
const listeners$3 = new Set();
const changed$1 = () => listeners$3.forEach((fn) => fn());
const pickedAccent = (appid) => picked[appid] ?? null;
function setAccent(appid, color) {
    picked = { ...picked };
    if (color)
        picked[appid] = color;
    else
        delete picked[appid];
    save$1(PICKED, picked);
    changed$1();
}
function clearAccents() {
    picked = {};
    save$1(PICKED, picked);
    changed$1();
}
// The page's colour variables for an accent: its colour, and as r, g, b for the rgba() uses.
const accentStyle = (color) => color ? { "--vz-accent": color, "--vz-accent-rgb": rgb(color), "--vz-on-accent": onAccent(color) } : undefined;
// Text that reads on the colour: black on a light one, white on a dark one.
const onAccent = (hex) => {
    const [r, g, b] = rgb(hex).split(", ").map(Number);
    return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#0b0b0b" : "#ffffff";
};
// "#rrggbb" -> "r, g, b", for the rgba() uses of the accent.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ");
// The most vivid colour of the picture: pixels that are neither grey nor dark vote for a slice of the colour
// wheel, the heaviest slice wins, and its colour is lifted until it reads well on a dark page.
function dominant(img) {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx)
        return null;
    ctx.drawImage(img, 0, 0, 32, 32);
    const px = ctx.getImageData(0, 0, 32, 32).data; // throws for a picture from another origin
    const weight = new Array(12).fill(0);
    const sum = Array.from({ length: 12 }, () => [0, 0, 0]);
    for (let i = 0; i < px.length; i += 4) {
        const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
        const [h, sat, v] = rgbToHsv(r, g, b);
        if (sat < 0.3 || v < 0.3 || px[i + 3] < 200)
            continue;
        const bin = Math.floor(h / 30) % 12;
        const w = sat * v;
        weight[bin] += w;
        sum[bin][0] += r * w;
        sum[bin][1] += g * w;
        sum[bin][2] += b * w;
    }
    const best = weight.indexOf(Math.max(...weight));
    if (weight[best] < 1.5)
        return null; // nothing colourful enough: leave the default
    const [r, g, b] = sum[best].map((x) => x / weight[best]);
    return hex(...lift(r, g, b));
}
// The same hue, brightened and made vivid enough to show on a dark page.
function lift(r, g, b) {
    const [h, s, v] = rgbToHsv(r, g, b);
    return fromHsv(h, Math.min(0.9, Math.max(0.55, s)), Math.min(0.95, Math.max(0.8, v)));
}
// Colour as hue (0-360), saturation and value (0-1), and back.
function rgbToHsv(r, g, b) {
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    let h = 0;
    if (d)
        h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(h * 60 + 360) % 360, max ? d / max : 0, max / 255];
}
function fromHsv(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const hsvHex = (h, s, v) => hex(...fromHsv(h, s, v));
const hex = (...c) => "#" + c.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, "0")).join("");
// The wider palette of the Y menu: twelve hues around the wheel, each bright and then deep.
const HUES = [0, 28, 42, 55, 85, 140, 170, 190, 212, 245, 275, 330];
const MORE_ACCENTS = [
    ...HUES.map((h) => hsvHex(h, 0.7, 0.95)),
    ...HUES.map((h) => hsvHex(h, 0.85, 0.7)),
];
const sources = (appid) => [
    `/assets/${appid}/library_600x900.jpg`,
    `/assets/${appid}_library_600x900.jpg`,
    `https://shared.steamstatic.com/store_item_assets/steam/apps/${appid}/library_600x900.jpg`,
];
function look(appid) {
    return new Promise((done) => {
        const urls = sources(appid);
        const next = (i) => {
            if (i >= urls.length)
                return done(null);
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                try {
                    done(dominant(img));
                }
                catch {
                    next(i + 1);
                }
            };
            img.onerror = () => next(i + 1);
            img.src = urls[i];
        };
        next(0);
    });
}
const looking = new Map();
function find$1(appid) {
    if (appid in found)
        return Promise.resolve(found[appid] || null);
    let p = looking.get(appid);
    if (!p) {
        p = look(appid).then((c) => {
            found[appid] = c ?? "";
            save$1(FOUND, found);
            changed$1();
            return c;
        });
        looking.set(appid, p);
    }
    return p;
}
// The colour to use for a game: the one picked, else the one found in its cover (when that is on), else none.
function useAccent(appid) {
    const { accentAuto } = useSettings();
    const [, again] = SP_REACT.useState(0);
    SP_REACT.useEffect(() => {
        const fn = () => again((n) => n + 1);
        listeners$3.add(fn);
        return () => void listeners$3.delete(fn);
    }, []);
    // The colour is read straight from what is known, so a game already seen is right in the first draw
    // (no second one); one not seen yet is looked for and comes in through the listeners.
    SP_REACT.useEffect(() => {
        if (accentAuto && appid && !(appid in found))
            void find$1(appid);
    }, [appid, accentAuto]);
    return pickedAccent(appid) ?? (accentAuto ? found[appid] || null : null);
}

// Decky reloads a plugin in place (update, reinstall). Timers and retry loops started by the old
// copy must stop then, or two copies end up doing the same work: they check this before each step.
let unloaded = false;
const isUnloaded = () => unloaded;
const markUnloaded = () => {
    unloaded = true;
};

function achievementSets(appid) {
    const p = safe(() => appAchievementProgressCache.m_achievementProgress?.mapCache?.get(appid), undefined);
    const sum = (a, b) => (Number(a) || 0) + (Number(b) || 0);
    const total = sum(p?.groups_total_base, p?.groups_total_dlc);
    if (total < 2)
        return null;
    return { done: Math.min(total, sum(p.groups_completed_base, p.groups_completed_dlc)), total };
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
let counts = null;
function countStore() {
    if (counts)
        return counts;
    counts = {};
    try {
        // Only what we wrote ourselves: anything else in there (an edited or damaged value) is dropped.
        const stored = JSON.parse(localStorage.getItem(COUNTS_KEY) ?? "{}");
        if (stored && typeof stored === "object" && !Array.isArray(stored))
            for (const [id, c] of Object.entries(stored))
                if (/^\d+$/.test(id) && Array.isArray(c) && c.length === 3 && c.every((n) => Number.isFinite(n)))
                    counts[id] = c;
    }
    catch {
        /* unreadable: start empty */
    }
    return counts;
}
let saveTimer = null;
function saveCount(appid, achieved, total) {
    countStore()[appid] = [achieved, total, Date.now()];
    // One write for a burst of updates (the background fill reads many games in a row).
    if (!saveTimer)
        saveTimer = setTimeout(() => {
            saveTimer = null;
            try {
                localStorage.setItem(COUNTS_KEY, JSON.stringify(counts));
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
const DAY$1 = 24 * 60 * 60 * 1000;
function medal(achieved, total) {
    if (!total || achieved <= 0)
        return null;
    if (achieved >= total)
        return "platinum";
    const share = achieved / total;
    return share < 1 / 3 ? "bronze" : share < 2 / 3 ? "silver" : "gold";
}
// Refreshes the saved count of a game's Steam achievements.
function loadCount(appid, refresh = false) {
    return loadAchievements(appid);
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
                unlockedAt: a.bAchieved ? Number(a.rtUnlocked) || 0 : 0,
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
        const recent = all
            .filter((a) => a.achieved && a.unlockedAt > 0)
            .reduce((r, a) => (!r || a.unlockedAt > r.unlockedAt ? a : r), null);
        const summary = {
            total: all.length,
            achieved: all.length - pending.length,
            next: pending.slice(0, 1),
            rarest,
            recent,
            rated: all.some((a) => a.globalPercent > 0),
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
function watchGames() {
    const reg = safe(() => SteamClient.GameSessions.RegisterForAppLifetimeNotifications((n) => {
        if (!n?.unAppID)
            return;
        if (n.bRunning) {
            showRunningGame(n.unAppID);
            return;
        }
        achCache.delete(n.unAppID);
        setTimeout(() => loadCount(n.unAppID, true), 5000);
    }), null);
    return () => safe(() => reg?.unregister(), undefined);
}

// Vistazo is the look; what it knows about games that are not Steam's comes from add-ons: other
// Decky plugins, installed only by those who want them (GeForce NOW). An add-on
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
const changed = () => watchers$1.forEach((fn) => fn());
const allAddons = () => [...addons.values()];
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
            changed();
            return () => {
                if (addons.get(addon.id) === addon) {
                    addons.delete(addon.id);
                    changed();
                }
            };
        },
        changed,
    };
    window.Vistazo = api;
    window.dispatchEvent(new Event("vistazo:ready"));
    return () => {
        if (window.Vistazo === api)
            delete window.Vistazo;
        addons.clear();
        changed();
    };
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
const pending$2 = new Map();
const memo = new Map();
async function load$1(appId, appName, isSteamGame) {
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
    const running = pending$2.get(appId);
    if (running)
        return running;
    const p = load$1(appId, appName, isSteamGame)
        .then((s) => {
        if (s)
            memo.set(appId, s);
        return s;
    })
        .finally(() => pending$2.delete(appId));
    pending$2.set(appId, p);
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
const TTL = 5 * 60000;
// Badge colours by how many are playing (PlayCount's thresholds).
const BADGE = { veryHigh: "#e80e0e", high: "#CFB53B", medium: "#A6A6A6", low: "#CD7F32", normal: "#4B9EEA" };
const badgeColor = (n) => (n > 50000 ? BADGE.veryHigh : n > 10000 ? BADGE.high : n > 5000 ? BADGE.medium : n > 1000 ? BADGE.low : BADGE.normal);
const formatCount = (n) => new Intl.NumberFormat("en-US").format(n);
const chartsUrl = (appid) => `https://steamcharts.com/app/${appid}`;
const cache$1 = new Map();
const clearPlayerCache = () => {
    cache$1.clear();
};
async function fetchPlayerCount(appid, force = false) {
    const hit = cache$1.get(appid);
    if (hit && !force && Date.now() - hit.at < TTL)
        return hit.count;
    try {
        const response = await fetchNoCors(`${API}?appid=${appid}`, { method: "GET", headers: { Accept: "application/json" } });
        const data = JSON.parse(await response.text());
        if (data?.response?.result === 1 && typeof data.response.player_count === "number") {
            cache$1.set(appid, { at: Date.now(), count: data.response.player_count });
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
    const [count, set] = SP_REACT.useState(cache$1.get(appid)?.count);
    SP_REACT.useEffect(() => {
        let alive = true;
        set(cache$1.get(appid)?.count);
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

// The box on a game's page: how long to beat (HLTB for Deck) and the live player count (PlayCount),
// with the options each of those plugins has, set in Vistazo's settings.
// A block is placed by its position in percent: left X% and top Y%, shifted back by the same X% and Y% of
// its own size, so 0 is the edge, 50 the middle and 100 the opposite edge: it never leaves the box.
const place = (x, y) => ({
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
    const height = Math.max(90, 40 + (s.players ? 34 : 0) + (s.hltbShow ? 86 : 0) + (s.progressShow ? 46 : 0));
    return (SP_JSX.jsxs("div", { className: "vz-box", style: { height }, children: [SP_JSX.jsx(PlayersBlock, { appid: appid }), SP_JSX.jsx(HltbBlock, { appid: appid, name: name }), SP_JSX.jsx(ProgressBlock, { appid: appid, name: name })] }));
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
    const style = place(s.hltbX, s.hltbY);
    if (s.hltbCustom) {
        style["--hltb-text-scale"] = String(s.hltbTextScale / 100);
        if (s.hltbTextShadow)
            style["--hltb-text-shadow"] = "0 1px 3px rgba(0, 0, 0, 0.9)";
    }
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vz-hltb", style: style, "flow-children": "row", children: [SP_JSX.jsx("ul", { className: "vz-hltb-row", children: cells.map((c) => (SP_JSX.jsxs("li", { children: [SP_JSX.jsxs("p", { className: "vz-hltb-time", children: [c.stat, " ", t.hltbHours] }), SP_JSX.jsx("p", { className: "vz-hltb-label", children: c.label })] }, c.label))) }), details && (SP_JSX.jsx(DFL.Focusable, { className: "vz-hltb-details", onActivate: () => DFL.Navigation.NavigateToExternalWeb(`https://howlongtobeat.com/game/${stats.gameId}`), onClick: () => DFL.Navigation.NavigateToExternalWeb(`https://howlongtobeat.com/game/${stats.gameId}`), children: t.hltbViewDetails }))] }));
}
// ----------------------------------------------------------------------------- progress
// How far you are through the game: your hours on a bar whose far end is the longest of the times chosen for
// how long to beat, with a white dot at each of them (main story, main + extras, completionist, all styles).
function ProgressBlock({ appid, name }) {
    const s = useSettings();
    const stats = useHltb(appid, name, isSteamId(appid) && s.progressShow);
    const mins = Number((() => {
        try {
            return appStore.GetAppOverviewByAppID(appid)?.minutes_playtime_forever;
        }
        catch {
            return 0;
        }
    })()) || 0;
    const played = mins / 60;
    // Only the times that are on in the how long to beat settings get a dot.
    const marks = [
        { on: s.hltbMain, hours: parseFloat(stats.mainStat), label: t.hltbMain },
        { on: s.hltbMainPlus, hours: parseFloat(stats.mainPlusStat), label: t.hltbMainPlus },
        { on: s.hltbComplete, hours: parseFloat(stats.completeStat), label: t.hltbComplete },
        { on: s.hltbAllStyles, hours: parseFloat(stats.allStylesStat), label: t.hltbAllStyles },
    ].filter((m) => m.on && m.hours > 0);
    const end = Math.max(0, ...marks.map((m) => m.hours));
    if (!s.progressShow || end <= 0)
        return null; // the bar alone: no hours written under it
    const pct = Math.min(100, (played / end) * 100);
    return (SP_JSX.jsx("div", { className: "vz-progress", style: place(s.statsX, s.statsY), children: SP_JSX.jsxs("div", { className: "vz-progress-track", children: [SP_JSX.jsx("div", { className: "vz-progress-bar", children: SP_JSX.jsx("div", { style: { width: `${pct}%` } }) }), marks.map((m) => {
                    // A time the bar has passed gets a green tick in its dot.
                    const hit = played >= m.hours;
                    return (SP_JSX.jsx("span", { className: `vz-progress-dot${hit ? " vz-hit" : ""}`, style: { left: `${(m.hours / end) * 100}%` }, children: hit && (SP_JSX.jsx("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: SP_JSX.jsx("path", { d: "M2.6 6.4 5 8.8l4.4-5.2", fill: "none", stroke: "#22b45a", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" }) })) }, m.label));
                })] }) }));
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
    return (SP_JSX.jsx("div", { className: "vz-players", style: place(s.playersX, s.playersY), children: SP_JSX.jsxs(DFL.Button, { className: "vz-players-badge", onClick: () => DFL.Navigation.NavigateToExternalWeb(chartsUrl(appid)), style: {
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

const NONE = { kind: "dev", appid: 0, posts: [] };
const STEAM_NEWS = 593110; // "Steam News", where Valve posts about Steam itself
const COUNT = 3;
const MAX_AGE_DAYS = 180; // a game that has been quiet longer than this shows no bar
const KEEP_MS = 30 * 60 * 1000;
const cache = new Map();
const pending$1 = new Map();
const cachedNews = (appid) => {
    const c = cache.get(appid);
    return c && Date.now() - c.at < KEEP_MS ? c.news : undefined;
};
// The community page of a post: the store's news page stayed loading in Steam's web view.
const newsUrl = (appid, gid) => `https://steamcommunity.com/games/${appid}/announcements/detail/${gid}`;
async function ask(appid, query) {
    const res = await fetchNoCors(`https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${appid}&maxlength=1&${query}`);
    if (res.status !== 200)
        throw new Error(`http ${res.status}`);
    return (await res.json())?.appnews?.newsitems ?? [];
}
const recent = (items, keep) => {
    const since = Date.now() / 1000 - MAX_AGE_DAYS * 86400;
    return items
        .filter(keep)
        .map((i) => ({
        gid: String(i?.gid ?? ""),
        title: String(i?.title ?? "").trim(),
        date: Number(i?.date) || 0,
        url: i?.is_external_url ? String(i?.url ?? "") : undefined,
    }))
        .filter((p) => p.gid && p.title && p.date >= since)
        .slice(0, COUNT);
};
// The developers' posts when there are recent ones; otherwise Steam's own news, the same for every quiet
// game. Never the two mixed.
async function fetchNews(appid) {
    const dev = recent(await ask(appid, `count=${COUNT}&feeds=steam_community_announcements`), () => true);
    if (dev.length)
        return { kind: "dev", appid, posts: dev };
    const steam = recent(await ask(STEAM_NEWS, `count=${COUNT}&feeds=steam_community_announcements`), () => true);
    return steam.length ? { kind: "steam", appid: STEAM_NEWS, posts: steam } : NONE;
}
// Never rejects: a failed lookup is "no news", not cached so the next visit tries again.
function loadNews(appid) {
    const hit = cachedNews(appid);
    if (hit)
        return Promise.resolve(hit);
    let p = pending$1.get(appid);
    if (!p) {
        p = fetchNews(appid)
            .then((news) => {
            cache.set(appid, { at: Date.now(), news });
            return news;
        })
            .catch(() => NONE)
            .finally(() => pending$1.delete(appid));
        pending$1.set(appid, p);
    }
    return p;
}

// A bar across the bottom of the game page: the latest posts from the game's developers, or, when they
// have been quiet, Steam's own news. A opens one.
function NewsBar({ appid }) {
    const [news, setNews] = SP_REACT.useState(() => cachedNews(appid));
    SP_REACT.useEffect(() => {
        let live = true;
        setNews(cachedNews(appid));
        loadNews(appid).then((n) => live && setNews(n));
        return () => {
            live = false;
        };
    }, [appid]);
    if (!news?.posts.length)
        return null;
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vz-news", "flow-children": "row", children: [SP_JSX.jsx("span", { className: "vz-news-cap", children: news.kind === "steam" ? t.newsSteam : t.newsLabel }), news.posts.map((p) => (SP_JSX.jsxs(DFL.Focusable, { className: "vz-news-item", noFocusRing: true, onActivate: () => safe(() => DFL.Navigation.NavigateToSteamWeb(p.url ?? newsUrl(news.appid, p.gid)), undefined), onOKActionDescription: t.newsRead, children: [SP_JSX.jsx("span", { className: "vz-news-date", children: t.newsAgo(Math.max(0, Math.floor((Date.now() / 1000 - p.date) / 86400))) }), SP_JSX.jsx("span", { className: "vz-news-title", children: p.title })] }, p.gid)))] }));
}

// Steam's class names are hashed per build; Decky exposes the current ones by their stable names.
const ad$1 = DFL.appDetailsClasses;
const hd = DFL.appDetailsHeaderClasses;
const ps$1 = DFL.playSectionClasses;
const ab = DFL.appActionButtonClasses;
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
        ps$1.CloudSyncProblem,
        ps$1.CloudSynching,
        ps$1.CloudStatusSyncFail,
        ps$1.CloudStatusDownloading,
        ps$1.CloudStatusUploading,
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
/* "clip", not "hidden": hidden still lets Steam scroll the page by code when focus moves. */
${page} {
  overflow: clip !important;
}

/* Art bleeds behind the first screen: the sharp hero on top, fading to OLED black so the panel reads
   on plain black. Steam's blurred copy of the art is dropped (a full-screen filtered layer for nothing). */
${art} {
  position: absolute !important;
  inset: 0 0 auto 0;
  height: var(--vz-page-h, 100vh) !important;
  overflow: hidden;
  z-index: 0;
  /* Only a picture: a finger or the pointer goes through it to the buttons and panel. */
  pointer-events: none;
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
  /* The first keeps Steam's clock and battery readable over bright art, as on the home; the second
     is already dark where the play bar's times sit (38 % to 45 % of the screen). */
  background:
    linear-gradient(to bottom, rgba(0, 0, 0, 0.55) 0, rgba(0, 0, 0, 0) 72px),
    linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0) 0%,
      rgba(0, 0, 0, 0) 20%,
      rgba(0, 0, 0, 0.66) 38%,
      rgba(0, 0, 0, 0.8) 48%,
      rgba(0, 0, 0, 0.9) 64%,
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
${page} ${c(ps$1.MenuButton)},
${page} ${c(ps$1.ControllerConfigButton)} {
  background: rgba(255, 255, 255, 0.08) !important;
  box-shadow: none !important;
}
/* Focused, Steam turns these two white and their icon dark; the surface above stays dark, so the
   icon stays light too and the focus is the theme's ring. */
${page} ${c(ps$1.MenuButton)} svg,
${page} ${c(ps$1.MenuButton)} svg *,
${page} ${c(ps$1.ControllerConfigButton)} svg,
${page} ${c(ps$1.ControllerConfigButton)} svg * {
  color: #fff !important;
  fill: #fff !important;
}
${page} ${c(ps$1.MenuButton)}.gpfocus,
${page} ${c(ps$1.ControllerConfigButton)}.gpfocus {
  outline: 1.5px solid var(--obs-ring, var(--obs-accent, #B8F35A)) !important;
  outline-offset: 3px !important;
}

/* The play button takes the accent (only when the page has one). */
${page}[data-vz-tint] ${c(ab.PlayButton)},
${page}[data-vz-tint] ${c(ab.Green)} {
  background: var(--vz-accent) !important;
  color: var(--vz-on-accent) !important;
}
${page}[data-vz-tint] ${c(ab.PlayButton)} *,
${page}[data-vz-tint] ${c(ab.Green)} * {
  color: var(--vz-on-accent) !important;
  fill: var(--vz-on-accent) !important;
}
${page}[data-vz-tint] ${c(ab.PlayButton)}.gpfocus,
${page}[data-vz-tint] ${c(ab.Green)}.gpfocus {
  filter: brightness(1.12);
}

/* The "From your Steam / family library" line and the preferred copy option: hidden, so the achievements get the room. */
${page} ${c(ps$1.SharedLibrary)} {
  display: none !important;
}

/* Cloud status only when something needs attention. */
${page} ${c(ps$1.CloudStatusRow)}${busyCloud ? `:not(:has(${busyCloud}))` : ""} {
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

/* The news bar: across the bottom of the page, the latest posts from the game's developers. */
.vz-news {
  display: flex;
  align-items: stretch;
  gap: 14px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--vz-faint);
}
.vz-news-cap {
  align-self: center;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--vz-muted);
}
.vz-news-item {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 10px;
  border-radius: 8px;
  outline: none;
}
.vz-news-date { font-size: 12px; color: var(--vz-muted); }
.vz-news-title {
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.vz-news-item.gpfocus { background: #fff; color: #000; }
.vz-news-item.gpfocus .vz-news-date { color: rgba(0, 0, 0, 0.6); }

/* Achievements: ring and count, then what to go for next underneath. No box: at rest the ring is
   gold (the achievements color) and the count white; with the focus they light up in the accent,
   the same signal as the home's covers. */
.vz-ach {
  display: flex;
  flex-direction: column;
  gap: 8px;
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
/* The gem stays silver on any page colour; a pale band crosses it every few seconds. */
.vz-gem-glint {
  opacity: 0.55;
  transform: translateX(-12px) skewX(-20deg);
  animation: vz-glint 5s ease-in-out infinite;
}
@keyframes vz-glint {
  0%, 62% { transform: translateX(-12px) skewX(-20deg); }
  100% { transform: translateX(34px) skewX(-20deg); }
}
@media (prefers-reduced-motion: reduce) { .vz-gem-glint { animation: none; opacity: 0; } }
.vz-ach.vz-platinum .vz-ring-track { stroke: rgba(196, 236, 255, 0.16); }
/* With an accent the ring and gem wear it at rest too, whatever the medal. */
.vz-tinted .vz-ach.vz-ach { --vz-reward: var(--vz-accent); }
.vz-ach.gpfocus .vz-ring-fill { stroke: #fff; }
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
  gap: 5px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.vz-next-cap {
  display: flex;
  justify-content: space-between;
}
.vz-next-cap {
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

/* The game's side of the page: the box of how long to beat, players and progress. */
.vz-about {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding-top: 6px;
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
.vz-progress { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 260px; }
.vz-progress-track { position: relative; width: 100%; height: 12px; display: flex; align-items: center; }
.vz-progress-bar { width: 100%; height: 6px; border-radius: 3px; background: rgba(255, 255, 255, 0.18); overflow: hidden; }
.vz-progress-bar > div { height: 100%; border-radius: 3px; background: var(--vz-accent); }
.vz-progress-dot { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.5); }
.vz-progress-dot.vz-hit { display: flex; align-items: center; justify-content: center; width: 14px; height: 14px; margin: -7px 0 0 -7px; }
.vz-progress-dot svg { width: 10px; height: 10px; }
.vz-players-badge.gpfocus { outline: 2px solid var(--obs-ring, #b8f35a); outline-offset: 2px; }
`;
    return cached;
}

const footerReserve = 44; // Steam's button-hint bar overlays the bottom of the page.
const ad = DFL.appDetailsClasses;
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
    return (SP_JSX.jsxs("svg", { className: "vz-ring", viewBox: "0 0 54 54", "aria-hidden": "true", children: [SP_JSX.jsx("circle", { cx: "27", cy: "27", r: r, className: "vz-ring-track" }), share > 0 && (SP_JSX.jsx("circle", { cx: "27", cy: "27", r: r, className: "vz-ring-fill", strokeDasharray: `${(c * Math.min(100, share)) / 100} ${c}`, transform: "rotate(-90 27 27)" })), done ? (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs("defs", { children: [SP_JSX.jsxs("linearGradient", { id: "vz-gem-fill", x1: "0", y1: "0", x2: "1", y2: "1", children: [SP_JSX.jsx("stop", { offset: "0", stopColor: "#ffffff" }), SP_JSX.jsx("stop", { offset: "0.4", stopColor: "#d3dbe6" }), SP_JSX.jsx("stop", { offset: "0.62", stopColor: "#f6f9fc" }), SP_JSX.jsx("stop", { offset: "1", stopColor: "#8e9bad" })] }), SP_JSX.jsxs("linearGradient", { id: "vz-gem-edge", x1: "0", y1: "0", x2: "1", y2: "1", children: [SP_JSX.jsx("stop", { offset: "0", stopColor: "#ffffff" }), SP_JSX.jsx("stop", { offset: "1", stopColor: "#a7b3c3" })] }), SP_JSX.jsx("clipPath", { id: "vz-gem-clip", children: SP_JSX.jsx("path", { d: "M7 4h10l4 5-9 11L3 9z" }) })] }), SP_JSX.jsxs("g", { className: "vz-ring-gem", transform: "translate(10.2 10.2) scale(1.4)", children: [SP_JSX.jsx("path", { d: "M7 4h10l4 5-9 11L3 9z", fill: "url(#vz-gem-fill)", stroke: "url(#vz-gem-edge)", strokeWidth: "1", strokeLinejoin: "round" }), SP_JSX.jsx("path", { d: "M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5", fill: "none", stroke: "rgba(255,255,255,0.75)", strokeWidth: "0.55", strokeLinejoin: "round" }), SP_JSX.jsx("g", { clipPath: "url(#vz-gem-clip)", children: SP_JSX.jsx("rect", { className: "vz-gem-glint", x: "-8", y: "0", width: "5", height: "24", fill: "#fff" }) })] })] })) : (SP_JSX.jsx("text", { x: "27", y: "27", className: "vz-ring-text", dominantBaseline: "central", textAnchor: "middle", children: pct(Math.floor(share)) }))] }));
}
const pageOf = (el) => el.closest(`.${ad.ScrollContainer}`);
// The page next to an element that may sit beside it, not inside it (a non-Steam game's page, where
// our pieces are added to the page's own parent): the page around it, else the first one in the nearest
// parent that has one.
function pageNear(el) {
    const around = pageOf(el);
    if (around)
        return around;
    for (let p = el.parentElement; p; p = p.parentElement) {
        const inside = p.querySelector(`.${ad.ScrollContainer}`);
        if (inside)
            return inside;
    }
    return null;
}
// The panel fills the first screen exactly, whatever rows Steam adds above (family library, cloud…):
// the page is that one screen, with nothing below it to scroll to.
// The game page can carry a "From your Steam library" line, and with family sharing a "preferred copy" option. It takes a row of room the achievements need,
// so it is hidden: found by its words (Steam's class for it is not known), and only a short element that holds
// them is hidden, never a big container.
const PREFERRED_COPY = /preferred copy|copia preferida|from your (steam|family) library|(de|desde) tu biblioteca|biblioteca familiar|family library/i;
function hidePreferredCopy(page) {
    for (const node of Array.from(page.querySelectorAll("div, span, a, button"))) {
        if (node.children.length || !PREFERRED_COPY.test(node.textContent ?? ""))
            continue;
        let target = node;
        // Up to the row or button it belongs to: the parents that hold nothing but those words.
        const words = (node.textContent ?? "").trim();
        while (target.parentElement && target.parentElement !== page && (target.parentElement.textContent ?? "").trim() === words)
            target = target.parentElement;
        target.style.setProperty("display", "none", "important");
    }
}
function fitPanel(el) {
    const page = pageOf(el);
    if (!page || !el.getClientRects().length)
        return; // hidden while Steam's tabs show: its size is kept
    hidePreferredCopy(page);
    page.style.setProperty("--vz-page-h", `${page.clientHeight}px`);
    page.scrollTop = 0;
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
    if (!list)
        return;
    list.style.removeProperty("display");
    const items = Array.from(list.querySelectorAll(".vz-next-item"));
    for (const item of items)
        item.style.removeProperty("display");
    // The news bar sits at the bottom: the list stops above it.
    const bar = el.querySelector(".vz-news");
    const limit = el.getBoundingClientRect().top + height - (bar ? bar.offsetHeight + 10 : 0);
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
    // Steam was asked enough times how many players have each achievement: show what there is.
    const [settled, setSettled] = SP_REACT.useState(false);
    const facts = getFacts(appid);
    const { newsShow } = useSettings();
    const root = SP_REACT.useRef(null);
    const accent = useAccent(appid);
    // Re-fit when what we show changes (achievements arrive later) and when the page resizes.
    SP_REACT.useLayoutEffect(() => {
        if (!root.current)
            return;
        markPage(root.current, true);
        fitPanel(root.current);
    }, [ach, achFailed, settled, actions.length]);
    // The play button sits outside the panel: the page carries the accent too, for it.
    SP_REACT.useEffect(() => {
        const page = root.current ? pageOf(root.current) : null;
        const vars = accentStyle(accent);
        if (!page || !vars)
            return;
        for (const [k, v] of Object.entries(vars))
            page.style.setProperty(k, v);
        page.setAttribute("data-vz-tint", "");
        return () => {
            for (const k of Object.keys(vars))
                page.style.removeProperty(k);
            page.removeAttribute("data-vz-tint");
        };
    }, [accent]);
    // The mouse on a desktop: hovering the play bar or the panel selects what is under the pointer.
    SP_REACT.useEffect(() => {
        const host = root.current?.closest("[data-vz-host]");
        return host ? followMouse(host) : undefined;
    }, []);
    SP_REACT.useLayoutEffect(() => {
        const el = root.current;
        const page = el && pageOf(el);
        if (!el || !page)
            return; // the effect above has already marked the page
        const ro = new ResizeObserver(() => fitPanel(el));
        ro.observe(page);
        // Safety net: if the page ever does scroll, it goes straight back.
        const snap = () => {
            if (page.scrollTop)
                page.scrollTop = 0;
        };
        page.addEventListener("scroll", snap, { passive: true });
        const box = el.querySelector(".vz-box");
        if (box)
            ro.observe(box);
        if (el.parentElement?.firstElementChild)
            ro.observe(el.parentElement.firstElementChild);
        return () => {
            ro.disconnect();
            page.removeEventListener("scroll", snap);
            markPage(el, false);
        };
    }, []);
    // A failed refresh keeps what is already on screen.
    SP_REACT.useEffect(() => {
        let alive = true;
        let timer;
        // How many players have each achievement may come a moment after the achievements themselves.
        const read = (again) => loadAchievements(appid).then((a) => {
            if (!alive)
                return;
            if (a !== undefined)
                setAch(a);
            setAchFailed(a === undefined && cachedAchievements(appid) === undefined);
            if (a === null || a?.rated)
                return;
            if (again > 0)
                timer = setTimeout(() => read(again - 1), 1500);
            else
                setSettled(true);
        });
        read(3);
        return () => {
            alive = false;
            clearTimeout(timer);
        };
    }, [appid]);
    if (!facts)
        return null;
    const share = ach && ach.total ? (ach.achieved / ach.total) * 100 : 0;
    // What to go for next: the ones that say what to do. Hidden ones tell the player nothing, so
    // when they are all that is left a line says so instead of a row of blank tiles.
    const next = ach ? ach.next.filter((a) => !a.hidden) : [];
    const left = ach ? ach.total - ach.achieved : 0;
    // Without the players' share the order means nothing: the list waits for it a moment.
    const waiting = !ach?.rated && !settled; // the order of what is next means nothing until then
    const sets = ach ? achievementSets(appid) : null;
    // Two columns: the player's achievements on the left, the game on the right. A game without
    // achievements gives the whole width to the game.
    return (SP_JSX.jsxs("div", { className: `vz-root${accent ? " vz-tinted" : ""}`, ref: root, style: accentStyle(accent), children: [SP_JSX.jsx("style", { children: pageCss() + ACTIONS_CSS }), SP_JSX.jsx(Actions, { actions: actions }), SP_JSX.jsxs(DFL.Focusable, { className: `vz-cols${ach === null ? " vz-solo" : ""}`, "flow-children": "row", children: [ach ? (SP_JSX.jsxs(DFL.Focusable, { className: `vz-ach vz-${medal(ach.achieved, ach.total) ?? "none"}`, noFocusRing: true, onActivate: () => DFL.Navigation.Navigate(`/library/app/${appid}/achievements/my/individual`), onOKActionDescription: t.seeAllAchievements, children: [SP_JSX.jsxs("div", { className: "vz-ach-head", children: [SP_JSX.jsx(Ring, { share: share }), SP_JSX.jsxs("div", { className: "vz-ach-sum", children: [SP_JSX.jsxs("div", { className: "vz-ach-count", children: [SP_JSX.jsx("span", { className: "vz-ach-n", children: ach.achieved }), SP_JSX.jsxs("span", { className: "vz-ach-of", children: ["/", ach.total] })] }), SP_JSX.jsxs("div", { className: "vz-ach-label", children: [ach.achieved === ach.total ? t.platinum : t.achievements, sets && ` · ${t.setsDone(sets.done, sets.total)}`] })] })] }), next.length === 0 && (SP_JSX.jsx("div", { className: "vz-ach-note", children: left > 0 ? t.hiddenLeft(left) : t.allEarned })), (ach.recent ?? ach.rarest) && (SP_JSX.jsx(AchList, { caption: ach.recent ? t.mostRecent : t.rarest, items: [(ach.recent ?? ach.rarest)] })), !waiting && next.length > 0 && SP_JSX.jsx(AchList, { caption: t.upNext, items: next.slice(0, 1) })] })) : ach === null ? null : (SP_JSX.jsx("div", { className: "vz-ach vz-ach-quiet", children: achFailed ? t.achievementsUnavailable : t.loadingAchievements })), SP_JSX.jsxs("div", { className: "vz-about", children: [SP_JSX.jsx(GameBox, { appid: appid, name: facts.name }), ach === null && SP_JSX.jsx("div", { className: "vz-ach-quiet", children: t.noAchievements })] })] }), newsShow && SP_JSX.jsx(NewsBar, { appid: appid })] }));
});
// A captioned list of achievements: the badge (in color when earned), the name and the share of players.
function AchList({ caption, items }) {
    return (SP_JSX.jsxs("ul", { className: "vz-next", children: [SP_JSX.jsxs("li", { className: "vz-next-cap", children: [SP_JSX.jsx("span", { children: caption }), items.some((a) => a.globalPercent > 0) && SP_JSX.jsx("span", { children: t.players })] }), items.map((a) => (SP_JSX.jsxs("li", { className: "vz-next-item", children: [a.image ? (SP_JSX.jsx("img", { className: `vz-icon${a.achieved ? " vz-earned" : ""}`, src: a.image, alt: "" })) : (SP_JSX.jsx("span", { className: "vz-icon" })), SP_JSX.jsx("span", { className: "vz-next-name", children: a.name }), SP_JSX.jsx("span", { className: "vz-next-sub", children: !a.achieved && a.progress !== null && a.progress > 0
                            ? t.progressSoFar(pct(a.progress * 100))
                            : a.globalPercent > 0
                                ? pct(a.globalPercent)
                                : "" })] }, a.id)))] }));
}

// Keeps a non-Steam game's page (an emulated game, a shortcut) from sliding up and down: the page is
// one screen, as Vistazo's own are. It draws nothing and wraps nothing, so touch and the gamepad
// reach Steam's own buttons as before; it only fixes the page it sits in. (Steam may scroll the page
// by code when focus moves; "clip" stops that, and the snap-back catches anything left.)
function PageLock() {
    const ref = SP_REACT.useRef(null);
    SP_REACT.useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        let page = null;
        const snap = () => {
            if (page?.scrollTop)
                page.scrollTop = 0;
        };
        // The page may be drawn a moment after this piece: look again a few times.
        const lock = () => {
            page = pageNear(el);
            if (!page)
                return false;
            page.style.setProperty("overflow", "clip", "important");
            page.scrollTop = 0;
            page.addEventListener("scroll", snap, { passive: true });
            return true;
        };
        let tries = 0;
        const timer = lock() ? 0 : window.setInterval(() => (lock() || ++tries > 10) && clearInterval(timer), 300);
        return () => {
            clearInterval(timer);
            page?.removeEventListener("scroll", snap);
            page?.style.removeProperty("overflow");
        };
    }, []);
    return SP_JSX.jsx("div", { ref: ref, style: { display: "none" } });
}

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

const STYLE = "vistazo-header";
function css(shape) {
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
    let style = doc.getElementById(STYLE);
    if (!wanted) {
        style?.remove();
        return;
    }
    if (!style) {
        style = doc.createElement("style");
        style.id = STYLE;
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
        const wanted = css(settings().avatar);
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

// Generated by tools/link-art.py from the pictures in art/: do not edit.
const LINK_ART = {
    library: { capsule: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wgARCAJYAZADASIAAhEBAxEB/8QAHAAAAgMBAQEBAAAAAAAAAAAAAQIAAwQFBgcI/8QAGgEAAwEBAQEAAAAAAAAAAAAAAAECAwQFBv/aAAwDAQACEAMQAAAB8Oj19PN6D0nz7rrXvee5ZmgRJW2/B0u7hWxryVuc51UtubPotybaI2p6nNux31dHRtzWe6AHV40BVWGted0E/P8Al/UeU10t7aV6Y6vU8zkTHf8AJcnMTdnoA5JJckgT0/nPpifJx215VVb0cUPzgl3dz1W7WisQ1CXlGkBl6ONdY72mrTtz13U7Frnq7PPnTLLpnphy3ph1H03kVl+4PnfREXFY8quV1Cac7qVqTz/O+p8PT7d/lNN4rq7vY8qvA872flu+OfJNSSQJCwbfR8/v43k5XRzw8ycft2aLtx6MeUNNSJWbQyjbUGTH087d/c8h7DSa1fRWqSuZuqHMOtEMa0VW0Y6rbr54es6fhPWmPRmcVnfx+dwKnq8no+j5Tk+hk8PWwLOej4j2PO9DPxWfo4PocVYWS+zr15ue9tvMeK1c7Spflutpv6Md9kTTNs7szML6EB0vHXRsVrjbr+Ez6BhnQNMDawjLyvQcNvGiqax20QXW3aVlj4vS4Q78ydqI5fodJ8m7DVOO7zQyLFrgWKgZ53kez8n7uPOLp1L1GCm/DTdMHLH0dfJ695578+MPVNW2kiu9msKdDCNdcwI1pbkZfg02C5nsPD9tvuCkI0CiIrFoHaaOULpcHFGJqpql+ufDp8PWyVRFsqgXGiIvFUCyVQLeL1F1XlsnRye3kl+aJiGBNmOIAYM7lnLUOtt85c13Nfn9gdPlbuOHVruyBrlVouVn6HNZ6l+J1k7JVSGrFzMrVtXQtxrBfLaqrL0aAq7nm93OdWc/Xyu2VyC2VwLJXEWBIDyuBl5HoeL3xzpdV1IQwFjQFjQL46jhNIrpXoZYaIHd5me8OnMdYqsl1Kpu5w5U78F3QyfL7PL6GLuAnLWWB/QHwaqwqvoqudjZRM9ec9uPTdM1+Y8SSPEIGKAal1o5GfoZPSimGAI9jK7bek1xb6wndUygxUJqWZoKAKMpAxtkvLuvPKzBMq5OkjsnbRfjwHCUd2d9VuXPV6rKWizAVMkY1hSTpX4dfHTGhpLQEQ6nJRo5inslGfRos+zS7kQKLltnabYKQeBRwQhfQ9oqdWq7mpHk56kgAo+fVLjZepdPJowZKVxOlalrMOWU6QDBgoN1uZVj0rRm1VXhqjjkoijFa04y3VK3aNNzXeWFTVlYLKmyKq3UphgAIYsDCBr38nq8dGSYVJAEkjUrsFHIvD9irrtqCshrTtGQltpkFgzwXZRVorDTdTVq1DdRS0oE6dEtiBzddidnQrxOjLVtyzVucwpJHSDSMgkCQwDsxNJ2Ijefckg5IBEAMozbcHWpToS1TbXqAs9EGqvMAuoaqyKwoDgiDQNEg3Ivoaac6MzVhyMnfUipuFvGGsK0xtbHlTLIFcdQEgCQgNPQ4/T5atkHO4rJRAIyc/VTull1dIX5/Qp+ZT1yaLyp63HYYI0TIwiBpoGaBBaIKp3W5tALTqIUszhhuAjXZWVHYt4eecXgMy6KwpFqggdQFtUR1xm0cNyQIQMlGVdns9V5b6D697ddkg5JAnO6MD5p4D9Fcqp+CN1+PrmytGKyxOwGVMQ2Jo92ea0vS9wlwoWjUuiIyMHTPICXXTHmDpLgtDQldoVpYgJCAbpcvTi9YK8tSt+5R3foQO7kkZJIEk+cte44nx/r3P1/p/nj2KPpnxD7xx0/hTQbZAOqp2s3Iy7IkUcWqmby20PtlZEDDXZWmogTVhEoBAIgGz1wNUzs08QgSpDonHs46H2H5l9opySaOSQJJA818k9ddpHT8p5/ntfVfFcT6YGv3Hx37FFfKfEfcPj1zRqeoLphzy+hnyRj1yNM9VjCAoMAAIkRFIAggckgSSBGUiYqQJWMfTkkn0D6f8S+mxfoJInJIEx7PjTXB9b4W3SOpxvp0D5v9Eu+cJ+u+s+c9HFD8+/oP4I1y4BpLCRMSQUkgQiBbW0YgJQGZ2SvdzkLJEEGNiGIhBZJCKRiwAIgiRnc978kaX+jafgjB9E+WfQ/NNcDfhvBW9L9ZT+K/SfYSXJJNT4J96/PLWW5nLFVqjzxl0xkkFJIBsVmAlgVxE6GdEVFtCKND1RVAZdJkLtK8VjVECWME9frfDfd5fw2r9FeJD5c1mjSc/1P5l9Eivmv0rn/AFBOSSKkkCSQOH8Q914cuGQZhgU1aaLyWF6hXs2MzPszJ5LFZCEwN3O108+sqWvWHrLXKs1tzXNFekZhamWiyRADAG9N53YH6Angve5X81H0nxlLn83d68K+9JLkkHJIE5O74qPlqhdMVQLEqa83U6XNGrQQhEQYCFefYoZVvaXgqUsDF7lbLH2xUlHFkaKsias2etZs1xWbVokVVKMQXe9+dC1+kW+F/Ss79VFZEkgSTGGzneM8APp8Qx1BVKgw2VC3aLxV2SJyQBJCEIIRWUAaoznNZdrlXYTtiCVx1Ji4atEsczLqXbOrZzL8OjTjpWlFIagITN1Fk3t7vmpGnsqvJQXa46xkEqatpL1mrw1IkguhZz980wEAwECJAMBCSEM9WnOwkr0czAzl3IgllWmsQCtzfBLnPRuxRpWCs2YIOSQJBA0mi/PWSVjuzyVAYteQaRzA6oEgVTbiLfSiGW0Ug0BAwEGgISq2BlIkBIWpZbECKTUru957fPT4rzfvC3PwZeh36jx1f6Ime353n6IgfnTN9v8Ah7Nbfd+ij872foSJ/nKv2njdJjr7Fz5un9D/ADFHhldazOq37xNfnVPf+DRWJY62aPtXmIv5xq19ZrybaMzGIIGAgYCGYPCJHS4apynVbnOWv6C+Z+z6A/hPa9X4bTPjNWSb/oXzf6LN+w+E/dfgSu6mGl+hPAe/5MV8bb6Ktx85Di4H2f5P97isWb5p9imvzwe5xNMN33j4P94z15/wz7x81H4f2vlPtout4n0/k1p4nd5+25eBgJBAyACVIVRWzIypUgXVNMUr0i/2PmOSr+2dv87/AKCz0+P+a+jfOXI+j/Ovoifr/gn3z4O2jFrj79z+h4DO+zX8yNxXYjVn772g62O/5/8AsPfjXiPmH374Q40fd/hP3ZX869d8j+vp/Offb/mYepybcYfLd3O2aToIZMyEIJAK0ZWa7mtU02tKKMN1FRLagL9Az4T2sOj67X8n86G/jMtJvonzjpNfZfhPc41QGudz9y1fGmzv6/PkEK34OM9T9++H2cmQas8cffvl/KpjTP8AdvgnXHi9B5RGvtXw+Kn9Zx+GrDkMstdNsmsZi4w1Y63pTZgIdelMtZazjKUEVsiHPUI6pkLKAWZgc2OKpcrzkJSUmlUhF9W2fXkG5p3y1KWQA1rStah0PWwRVHSWtbICgyg6M91lR15wz3VkCrBlkhWUkaaUoy1ClGirRgaMOaabqzKgmRBJIjRAy7Mq2qZ6dG4NidN9RTuNd8XRXprcaJakIE5UzVECLJYCEotNZCAMEMILLHBGgkhVRsgSlYUYDDJbOLKyjRnkA8RW63mixpKFdyrUYNlN1TZCrEalDbudcRa9ThcEklVUraKgWSLAdCQAjAj2uPMzKgyvYFaqoFRGgZAFtTBYVZF9ldz54Y6Sm0q6xaqpSSqEDj586Fbvny/KxQXaW1rFTBa2mpW5zSNeUVUhTkBAsrsR1gOK7kzfTuA0SBz4I0YIDQEIDAZq3C7Xz9kZXWq4xCFRIgxEcKrVDcj5QrrsV0jlCnrrjmNZZWYsVkjRqkactbarRkVFiAATsA3rfEHTWlBX1TKMQxkhASQiEhAOkCy6lpW/Rg0QrHVxxWoZeK2RKlA7amz1VlMooYPc4qshqWJMgMdN67KctqcvX5ek0wo5sddJQJoA2VZxbMg1BmulKbhg2sMcyCCkhECCwsjIsspmR0BkeS+qIMwBjKtdF1Uv0VV1lwqBZU1DVeN44glkaNKq2pnTTl00NY6b69ck147RqttYCOAN1JTQAtWxw2quKhCQgQgJJEQqAuimWxQwWmsA6Ldoqr7jUgywTLVmz0uojGy3RU9eiu9ZILaY0rdrWZ8V+egUaqLihLa3MjALUUA5NieYRmtN2inbOzO5eeIOmeigqqIERIIm12a1hLFCvdZUrYDUgqkWUS3Peq26zPaix1RVF0XkdymRcd9Ke6nTiFiYLoBTKVFW7JWdawIsfPYBvpdoMY1t2ZtHRzGrBWm+Z6c9IAIthAmY1oJZbopU3myorl1aFSoZbyy/Pn0X3ad2d8adPJWOHR1FRzqdfPddQzRK5SvRZ2eNtyIWq2vRC6rXLy5tLPPm16RrnXa9oqWvrBA6hp0Dm9XKaImWsAEaEG1NLW1Cp06KhEs1wI+GalR1c/fTbp0ZbYbHz3h0Onh1VhdXa2WmfPy8dPbzOng0XX24NGF4sfo+a65Rk1UZLXA6NWHOrsQ278+TdsepxJsVFTr1w8w9NYpXJvkqyRRaRVc0kVfZJlqokauvk1yiSa45NsnB7FLSacmjbJpyXaJMdL1kx7OHz5NF0uLJpHSEmWvVrk59eAsnblbJHjkuk1w22yJs0gFJEDoSB522Sa//xAAwEAABBAEDAwMDBAIDAQEAAAABAAIDEQQFEBIgITEGExQiMDIVIzRBNUAWJEIlM//aAAgBAQABBQI7aVTlN+/iMz4ocbJ1GbJXjZh5CkEAg1AKuzfL/DPpc5tGAMyW/H9uX4LU2IMVbBu199tVPFhIUXFzptTMsGm4IcFkZUWMMnU5Z12CdL1aXg8xlymETA5zXYrA2HHc4HaOR0Tzqcvs9DHcXHxSDUAvK/p/Yj6m0r4IEhY0zchlIlA7v9wLkIG/N5FZjPk5s0T8aXAhjbCYznSYcjY8HK1glOJeXS0iSeqNvN4PsY7n/KfLkJsccaw5/l70g21xVbVtA7kAFSKgZb5G8Xlia3gXt7P+pvcJkpY/Hy2zIhDeV1B4MgihDNoW8srV3f8AawMbGyW5+oRiJ8j5Fj4cuQpIzFJI2j1YAvLycx0L4o4ooc+P48umTcMgH4moUmsLkyJoRjVKlxXFOamu4uFOG0BAdJFzFUinIIoolY+pFqY9sg2EbQjabHSlk9tkALIsuT38kBRQvmdj6ayNDstUx+TXDkOkNLjh4JZlNdBJJlN9zT80/JwWPLH6nH2Zg0uCIV0uzkY1SpUnDicKSz+TRVkIZT2p2TzHIoleHuCO7ZXwuw8wzjmrVpzw0TTtWRqUkqa0k4+mEpjGxt2/IZMHx5pW9GNpU07ZMaP9NyJLjkhPzGycsnDbbXNLT8gSYbXpzbRaqVIFEAotpUpQKa4tMbvfi8LjyHhBpcpAGhyd55WnHZ0H7bruGUwyQ5cc47JzmsGRqgTnF7oMF8qghjgFq1atF3fNg96LyCKKYeLtUkdLjabIHRYp543uSOwZS2m175xWe8B7hrvyonui3akbQVL2xynZxOm5PsyviDkYpGH35QrnkDoQyFx2Kd4gj91zPdw3vlxplj4jQstntZAzZmKWaScw475lBiRw7WrVq1ewKzYfalkbY2wZGy4vyW/Mr2s5sjYJoHWL9tjpPkS8nPcDRPdXRtEL/wB8qPBeAaKfGHtI4nByffhtWrVrIiLDatMjdIjBLjOizGSIytapcxodkTnIkZG55hwWtXhWrVq1atWrVqeMTRkUXCisCT2534lzHO+lzy92Of3HyOpzWQqTKc47Uj2R+s+z9VTQJjxIH+RxVrJZaxZ/Yl5WrVq1adjxOQx4gvCtSmJolygdsdjJHMa2MWrVq1atWrVq1atZsfdwsJp4ulyHy9BySj32c4MdtxtGmCAl5c208+xI4jjxDBGCqCe3g7Bnttq1atWrRdSmz6TnOeQ1FqPYwS+4y1atWrVq1atWr2cA9r2Fjnj7Id9PzLQySVHlBZD7AHBqyim948g/tbZI+tjzG5rw9tq1atS5bI1JM+VAWgxNY4udCU5lKCQxm97V730WrWVHyaRf2XPLk4cSCgU2Xio5aRe2nkvesn/8mu2yBtiS0bVqSZsalyXyINJMeMpG1sHIm04Vs2d9DIV73030Ss4PcOukFSLa2tf39bUyTi5rg5skhlcBSJNSPdQJOzJgY5MoleU0fU1oYEe4ohd14T2uKjammjIoH/cmZzaiOkN24lN/KT8lajFJzrPI1zPCLjGnZFL5JUpTR32ZE56ZE1imbwdG62bXzJFDkU6yj2V8V7pemni4Tkr5FJsoP2CVambTnDelSZGXqKJjNmzFF7CvpQDE6zsO67VdnySe5JOzWlyZCG7yd3wO2kK8Jp+p3Zc1dokJvm1e/uOUUnuBX1SUWqkAgLTIRta8oKkfPZfSvyIaQD2O1IC0yBDt0Hko+z1/6c7iA6nSeKVdqVdnDvWwZyT6uF4Au9rX9DaSbiS4uQ2ZDaDAAGhOrYSuCLzV0BsO24j5trZkJcmtDeklFf2PBT/J8Nf2sBcrTR2Kamd0I7kriA29oCeSA2KfOvJTYy5MYGqk48Q16fd+8dyh1MjL0yIM63Opc0PLjxDk4oGl/ezfL/DfPtfUF7rl7q9wqIm9nyhqc5z1SpRxhUq2mfZbISZGuvY7eEPKraFrXfZeOzgoRbnn69wL2q0PHFX2cQ1cnEN8nuVzTZezpS7dsa4BDsg8K1yCe3iQaTpbG39dTXcXA2PsPbTmmi881e39eE5BvYgBONLnxR8XtaKKrf8AEXzV7Wimi1LQX0/cgf8AZmCCcjswW4/U8jirAPNqlXLovt0g2OCpBi4L6USrVLguG1fY8JruTem9ndwvKYy07zGzieSc9OfZ/pzr+2DRtOarXIom92hBqoD7cL+Lug9DvLe6lKa3g2xye6ztfVfWw7FnJcChGnR2qrbiaIF8VSpV9iN/Ju53kk4qRMbQL2sUUc2S9mgZ8x/4tqCd6X1Jom0jPgXg31Dr89L/AMrQc96f9KpUqVKuuN3B3VKxNIrD0/L1N2F6XxMdMjZEOjJ0/FzBneky1SxSQP6/HQ070h3Em10ib3pUqVdcLrG530r077qYxsbfsZ+m4+ox6lpc+mS9RCauPJCHsgbVoOpG2nnYrawE38VSNBWDtXUDxINjo0HSOf2MnOxsRf8AJdNvG1PDyysrGizIdT06TTcnY7BVabD3AARUre47dBCpXs55K5kudkOKtNPfk1CTY9MTujR9P+flAUOrW/URY5rJcmT9C1IibHmxX6P6ikgcCCNV05upYjmGN27ISmtDUVez3tpAq1atH7QdS5Wj0tdyG2kYfwsLq9QZ5wcDBw352Tk5uH6diPqjUOWDrOPrA1bTXablels4z469U4PtZKbGSgwN3dI0IzouJ2H+tG7iVpWP8rP6/WEn7/pCMLJmdkZCYS1a9/2tF9MPLdVWt4vy9OawDYzNCM5RcT1BH/VbIOPpQe5ldWZlR4WPmZT83I9J5QZk6phOwM1yxcaTLn9SyMx8P0vAX6giOQyHmOYuJ+yOqv8AR0fWDpRwtdws3q9Qat87JBUXuRvi1bA1aD/jeAUc7StCjyMmXNyNC079PxNtWbw1TaiVXWEdqVIC1LF7Zqvv3th61m4KwvVePMopo52T5mPijW9ehdjHZjqD3ciwcxj6VlZZ0f09HgdGsO5amBaDNnfZromPOMm/t1te1bhQZE2M5r2yT4+kaVnt1HSZ9NemntpmgT6g7EwcfCi6CeImPvTjbyqR6q6uR4uFbhtlsY4kd966sJkUmVm+k8mJSwyQP3Y116fJ+s6X8d75NI9MthXjq1rJ+LpvjbyFSIvorZsRcnjjt5G3sutVaES5BqJRN71sVex30bO+fgT40OUzN9KRPQieSGAJ0lL0xGcfE9MNMuo9fqnN9yekF4P9o9kVSpNYXJsYbtK07d95DTWM5L8FZrlvSA2PXoOpfp+WO+2s4kum5bJNH1djdF0jFOq6180aNp36didWqagzTsV73SvG3lfiuVr+kASmxdJjaU4FqFjb3foKLu5N7VsGbOHWxhcmxALQtX7JzQ8ZfpXEnLPRo5YGkYundeRkR4sWp6k/U8jcv2rZsKAA6yLRjXFcgWWegNtVSB3IondsZchCBsXgB8pctF9ScA1wcPsZufBp8Wp6rNqUv9lHsiq2bGXJrA37Vq+gC0G1u0IbPFhNYXJsQbvJLSvfTdYytOOF6jw8pNcHjoyMuDEbneqmqbIkyJB4PZXtSAstjDftna1SpBnSDa/vZ4oxOoovDU+Uu6b2gyZsYx+otQjA9VZtO9U57lLreoTpxLiuyLtq6GO5D7Z7bBi8b9gvyQ7r+r3cLCM3Ym+tp2/peCV4RKKrqjdxP23BHekeyPdHsiLX9+QBW8g+0Cq2rbl9qN1j7bmWh3TrC/MDsh9Jqlffsdvc3PcHsj9gbXSLld/baeJv7n5C14KPddyvxXjaHDyMgO0rOaHsfGUYXyr4eSvh5K+Hkr4eSnY08bUMTIcPh5K+Hkr4uSpGPjNbNaXH4eSjG5riKagCT8PITmlh3gimka+GWMNaXmTEyIW/Z/En8e7lVIeKXlaJokccXYASscpYY526oMeLL9Jn/udHqP8Awy07+Bv6r/yW3pnE9/PXqrE4T+QsH+avVGDwmc2to43TSYeM3DxfVH8SBxhwskMwX5UYhyusd0FxG7uyKhA90dh6mlm+WDSh1rMx4ibLXuYvfmXpKR71rBLdL+RMjNI4LTv4Hq1725XvSr3pUXFx29P4vx9POYxubq2J8zA2wf5q1DEGbiOaWkil6Wwveyl6qNYmPkCMDLgiRJcesttf2iFaKukOS0vUGZ+PkYsOWzJ9LsK1DTcvC6PSHnWf8Vvp38DVtDbqsn/D2J/pJjGAbYOMczLADW5GpH9bBDhrOJ8PUFg/zVBkNyF6kwvYy6taXhDAwsTLblj1d/CY7kPs+C4WAdvB7lBu0U0kMmL6omYsTWsLMLmh417TW6fl7ekFrH+LpVtp/wDB1LWYdMkHqvEKk9U4rmDsvI9KYlyapO7HwfjzLQ5nTad6oxPcxlg/zVhZ3xvUGq4fzcLQcP5OdrGZ8LB9LCtM9XfwmHifsE0u5F0j2N9+K5r3EXlO0zNEDrCjY+aTHa9sHq942tekFrH+L30/+D6s/lkNTt9Lxfh4O+RC3IgljdDJg/zVqhI1XTcwZ2Hj4keKfUOd8nN9Mf431b/DUTrHU6YBElyor2wmssVSlNN2ia18sJjMT4IpVHDFEsjJixItUzzqOUrAXpA2dY/xdbVS0/8AgvijkXxoF8aBepY2sz9FxPl6gtSyjl51lY07sedjxIz1Lie1mYX81aoP/p+mc32crU8wYOH9Tj6Y/wAb6t/hoGiO/Q6QNTnlya0uIjZEnR30Sus74+ZNjEeo9RaHepNRqfJmynIm9sXOycFS6xnzx0uFg+GaxnxD9c1FDXdQKOu6gFk5s+ZJjZ+ThH9ez3DeLVs6GPJz8nLaxxjd+s6inl0shXN6srH1PLxI8rUcrNZtE7YuDU6UnZ7CxMcWEkuLnUi/ihKnPNblcdqXLoDCUW1sPxPffmmstfiC4oND0AWddpy5bFHoMy8otLUTadIZG1sXIm9r38bUjW9KkW0npv49EhQV03+j3QNH8g00j4olXW9I+K2PSyMvVxxKSQybWiVXbpsBeV4V308W1xtoNLz0nu/YuKCKa7sfxa76eRC8mu1bWiUem+KLnvQ6Cu/R227Iu62+Ouqke3ekRa8IKNv0mJceB87eESr672Bpcu92rBRd2VIKkT1Dporkmm+g/k5vJrhSF70h5BpnIuIG1ou2va0HLz01uVaulRKPZeVew6B1Nah26HeAUdgF2ai5N77Uu98qXZyd2+1S7LyvG0DWuV9i4na+tvRSpV00iCx3keFyV7UqXZHy40rvY9I3CLkDs2C19DTJ+25X1Ddm43/rcb8AnMc4ubRrYBVaFNT5L2EaLbHWShsIXoB0R8tZFxUzS77I2Ye+1V1u7HyLpOcAvdIR7riqXhc15QbaArYKVtEoIoHa9iOJjaGAzJrg4M+kzFwDZvuRutN6gwAkpyutnjuW9hsXBEkqkG9ACcOQPZeOmFjQJxaB5AijD2Ervrkl7faGzDRB7oHcnY7OQ8FUvxRN7cdh0lSM7HcBGNMb9P0q+BDgU6VE2UG/da62sfaI7o7cguS5LkmGy4p0l7Blrxu3cI9giOzhxJ2HcGgOwTXfW82NhH2JAV395pXuWi+xzJRO1q1abJwR7oNtBtIdDd6TkfF/TIO210uVo9uhotcuxN/6AKBV72iVdoC0GIBEIorkh3QVIDYor/y9FEbM7qRBeEUEfH+le1q9hGqVIouATnrudo3d9q2A5O9tqcnG1x7I7Xu5ABEUT53r7Q6b2ay1QG9UDIi5cdg1FhUdPFbEpg2lcgNnIjc1taYSU5vZAbNhJQbCpY+DvsA9IaSmtA6LKc5USg1D6VS4cUZKWM02ij3NUnmm13R3IROzByJoJru/JVtCwcnuc4xsL3Tnk/7LdgLQjVblB4YuT5SAuPfiqAT3taqfKQ1jFF3a40i60z8ypzQHRIzsVW4tV0RO4vMAMrpWMHGOdSMMZ6w3YMXjalVIupWXLj3Ef1ujKb2dN9CL3zJuNxD+22O36JQigCXP7BxL3EdtmMtPfyRFFy8oN2roe5lO/cgJXKk95d1BqpBloABUgxUi9F9lrbTWd3fTJD9Dn8HvOKXJuFSEbWBw7PaEZFiOuPjaf2UGU1jpJmPDUTuLLPbcS+Hi3ygKQaSg1cUW7tY55D/jlxRPTVoBNaXIRgKlSaLJcAnSI8io2EqSK24/1xzMHHF/dUkILudoBOBReAsiSwsMWJHhSQucpIfaO1obEmOP5BanOLy1pcmY9IhUvClhfHHZtPyaBd00g3ZsS4hjeVrkFyVqW7HhsXItolrC9GRkBuWd0f7Lbc9AbZGS/n7rlKxnscaWNYYpKWS36Njs3jAJpzKaUePaADQiN31LpxNAE2T0hqpUqpAp903yq2e3kIm257T7eO+NrHyvmMWMg1cQmBVQorLwzbMaRxzovbh8CH90QwEy+U9vJuwZaMwajZLYi5NYGq6V2htScQxQwPfHkQPhkxrjn//EACQRAAICAQQDAQEBAQEAAAAAAAABAhEQEiAhMQMwQVETQCJx/9oACAEDAQE/ASD4o1Poo8kKZQokIWQXw0lsrFDi12LhUhjxW2hLZONiiaeCIuyPHA4WStYjKhyssk7fAvH+jVPYkULrdRVHBWEKVk41jVQouXYopYmrQsV8FhOt6kaiLxq+Fi8lPkbchRS2yVPHaNVdezU8Wyt75xexv1Vmy90vbQtkuiPBf+Gsvoj6myzvfW1iL2rFlllC3L3Xh3lf5LwmVhKz/lbl7kMTHaPH7K2ND21jsXBq3rc2ahSGsIoSKH61tfLLOyPQ0Isv3J5YjThDxX+CzVmrEsVYoolvorehooQtiWZLdLkbw5UKdvdRWxIsbHMbvdY2S8n4djjVMTsqxKhvdWHL0y8hbkfzrmRCNf8AhNLTwRdCY3eYvFYbHK/UoP6aYp0SjfNCbgxprEXti7G0SkNlifpT1I6VSIvU2aq6HFM/mRXJRWKw2djjQyMbOuMVuUtXRHupFOMiVfR8oprEB5p4gJ2M8ZNXyRW+Xj5tEoauTXXCxyiLscRfgxsb4NTLEuCMKJrkgsdHzdqw8WXiyUsa0WaVZMQ3Yniy9zZeNPAsUSYyyC+nLHGhDjXrSvg0O9s5fC8x6EN2KNkvXVD2SlhHBRDs0Ch+l/mEV6b2y7xpKzqLxR0N+6SEtyw5F4S9r3IuhvKw83sfrvLWIr0yZfpbwkKH6ShceCC2SW6U7LFuvEY/pGAoJDaRbfRRWxqs3izsjssbEm+iHjHHRVkmoOhy+IUToQ2UMiiUWy9iRFbEnLodkEm+SHhRoWmiU1po/pYkakSEjT9KGOSgiU29qys+Ys8avxDm2qHJsh2I0ol2LrDJyrrdFcn/xAApEQACAgEFAAEEAQUBAAAAAAAAAQIREAMSICExMAQTQVEiBTJAQnFS/9oACAECAQE/AcMs052iTGxsl+yxxT7FSzZF/s6fY7ZVF5Z4ObaLLzCVDYy7Ghr8l8Uf2/ykfUf1RL+OifTa/wB/TUuE5oi+7JL+X/eKExsrFfgaHGhYUDX+u09LqPbNf6jU1n/NlH0Gt9rU78Y8bpNbiqPx0Pv3neE8Sxts1NWGj6a/1c9TrxG02m02n0Wt9yFP1YpJuxabfo+me+fHRRK2qRKDT7NptNptNpoy+3Lce9orFfJ9+N0s62hudolpOPpRtNpRtPpZ9bH8s9WMT6i2rELzETVjuPsSHBr0ooojadoT3K/ilJR9J6zl4Jdk1/E0Y3Ily1I0zaURi30jShtRXNtL0nr/APk9xorvGiu7Hwc/0Rv8k/MR0myMFHz4ddO74RdOx9oj5neU5dkY1laau8L4Zx3Kis0ab/iXRJ9CsUCKpcKxRee+WvD/AGwsaRfY1+y+bEVh82r6JRp1mMr6P+cFIXFPLEuetC1eEJVlKzahw/RF1ncNiffyTjtZBcF0ijwl6RfQ+zabV8so7jbWUrJeG794k7ZHF/4FGwVeFF0OV4Q2LmnY3RbfJikWSJPmuULQkUKNjhS4NrCZfKjaUXwoSEiOn+x2pJIjO20NUNpDlZGI0NcqxfOOmdRPvbuoGpPdX7IN7+xkoijWXwSEvilqrxej1JyVvwhJrq+h1qKzesPi8JFYfwyjtl0f3O4fkmlFI2302RbRvGzcbhM3FiPBSvEpVm+TjsVsn2riblOJG10hdMtPDI4XpaxNjVYkIYuUNT/WRGTj/E+3fbx0ySoTGRKEuzasN9jlYmMZ6fnjQo1YlWaKEjaRVY2mxn4Eua5WWXiuNlCGsbSuC5Xiua9wlQ3i+CXKyuC4PFl8KEvgrg+D/wA+s38suSKKy8RfytcFESzZY3he80iuMlihRw3iyyTyv2RfJIofGisNjY5np4Ni4J3ms+D4JYbolMuz0SXrHP8ARHskIiIm6RGSXRXBjfBySE7JWORvdiTuyqGz7bZDwk+yM+6y05uvwRgol8HlvOlib7K7PCQxajo0/CTpvKVvvkz/xABDEAABAgMFBQMJBwMEAQUAAAABAAIDESEQEiAxUQQiMEFhEzJxI0BCUnOBkaGxMzRicpLB0RSCkyRDUGODBVOisvD/2gAIAQEABj8Csjw+bmUU9RNN7R28KXRmpdxmg4hU2+5SPfCDTk6ygwkaWt6lUXlH3PnVGGGScaT5IRXZchZOI73c1dZ5Nnzspi7dw/KP3VGmuZ5lN7Ntxo9MmiaH7S7dpRqpF8kDmRaHsoW1C7KGLvXD0wyXgpi2XJB7Mwp+kMxi3bqm81PzV1jKnVVUKEe6BVGG7l80Y+1AXT3ZpzmtuQG81Dc8hrQFd2cS/EVecSTqVRVxBupkgxjcqKcT7NnzK/8A1E5zZRYjVGY8AXq04V05jBPRGzxU1MKiDm0cpHdfpi3ZnqVWyLE6yQ6NV58Vzi30HHJdhs8jyJGQQvunKgGioJN9YosdmOBD8U5jebQmGOe+ZgKQ7rhMK6cnhfhn8jZRVqcYcECMjaW6rqpWkWgq7GqNVNpmLdfFUCm6pTn6Js+8c094ynSy7DbNXou+7TkpLtm5tz8MchmgyPNpu3hJO2bspCXxX44J+ihxvSbmg4cioccZOU316cLsj4jBUTX2YVcc2OIV0yvj5qtLZlXopuMGQ5lXYe435qQEyr0Yy/CFdYABbI+9FnLkp4L7vJt6pkaE2T2mpWzbYPRO94FNity5qPD5FRdmdyRB5JsA97IWT4Ep1QcKEIRWc+8FeV5tRZQTV3M4mGc58hYHjkt010Nk3OkNVKAP7irzjMqbtxqkwe/FMd5tRZKwOHJQojXG47MKLs7sjVRdldyQiNO8zP3KFtTD4+C7Ru892iLo783CbWdV2N1sMVAA5OBx0VbLynqrh7r/AKrQrdn7lvMn7l6gR5u1w3Aqw7zdQvsnl3QK+9gnyGicB4qQiOXlHErdFNVPvO1PBmO65Tt7N4vXTkhEY2600QPKIFHhuO6d5OYXeTFU5kFphmRr6UxyQd/7jLrvFX2CbiBEl+IUOORB8cElIqvebQ4Zju20HvV+FvKu6dCqvHxQJNBkNVfIkpNE1OJvHThlvwUjbL1k8zutnMKUt5XjmrpyfuoVa+W+HBsiZZreMuUhn0RuAMB9XDKswg0POs1n2jFMWUsvj3oO5c8Xd+C7qpZOJdUoTAwayrZvukpNEuL2g552hw5LQaYN1t1xzNonzywTKdE1oFVBzcjmFNXtApnM5qSLV2ZzGWOZUodeqm4zODrxSDkUWnhVrLe8LM1JyAHNBotAOmEOHJBw54ZDeK3j7rZLMeYXxmOFoqW1qFR3uU0BaOosBsuHnlbU+5SG6FIBTf8ABZYKqiyVeLLlwpKtudl4hTVwWUUvjbeJkpMp1sqpAW8rZmyQsLeJ14NKquC8fdZJSmp5kqiyGHQWi0oC3xVFI2cuJPkcVFWpsrVd1ZHh0Vam2cpKVklIKWClhwZldRwK4KLetyslZUKkxZ1w0W98FTB3ZhZW9SgVPgAKiljlJVt3lThZ2XsvG2tAqYp1sGCRslYPFFSKlyXVynyslyw7qmbNLZ2T4nXGVUm2nBpomzs5LIfDBqVW2eEALOnCrnw6o8CvwVF7l4LNUytqqUFtVmui0sztlwpqfCmspYtFILrZnbRZ4d2zO3OySz4l3gzwgI4GniTmpznbnVUEuNNT4c3ZBUyQJQ6qmeqFg4sx5nLkeGGhVyKrp5jK3JVVMA68Trj62dVSpQuMe/8AKJoz2ctH4iAv9n9ao2E7wet/ZYnuqpGnmNcFJKfmd4IEqUBkofN7skDH/wBQ/rl8FdYxrRoBhlHgMf1lVF+xPn/1v/lGHFYWOHI8egQPmMsYj7WJMNRD18UGsAa0ZAcG5GbXk4ZhXYlWHuvGR4NF1wmSqqWi3NZ8CanhG17Q2noNP14Hl47GeJUu1d+gqUHaGOOnOx0GM281yMJ9W5tdqMe8qWT4IE8leNVSllVSXAu4N77JlXfwpDG7ZtjNRR0T+FutfFiHSpU/6V/xCuxob4buoQg7W4vhZB5zapioRh+mKsOhRa4ScDIjBWipgkT5vO1jSN9287GbhlEibjUyBDzdmdAhs+zww+PKv8lTvQgNLi/o9uhNDnZHkf4XZ5sdVh6J2zPM3Qu7+Wxu0tG7F73jZoqW5qgVT51ChnKcz4DgbPD0aStpjHMSaokV+bnTsm0yIWy7Ue9un4hNbyc0g2RW+k3fHut1VAqnzyqjRJd1shjfHiHdb80+PF7zvkouzuP2omPEJ8IjdJmw6ixkGEJuctm2FpqK+4IxOUNlhB5qJDFLriFU/wDAPHZCIx+eqAbEuP8AVfTF2UM+Qhf/ACOtgiQzdc0zBQ2f/wBSa1kQczl7jyV4bY654hFuyARox0M/iUYsUlz3lb/2sTed/Fu0j/sPmPTzKUOKXM9R9Qg3aWGC7UVar8J7Xt1aV5aMyH+Yrsdjih7olHOHIYZSmpQoD/EiQQjRiIkblo3BtJ/7D5jeHml6DEdDP4Sr+0uiOB7xHeX+m22IInqvz+ClEE2uyeMjaIj/ACUD1uZ8EIcGGGj5nCSeSiRPWcT5jJC2Snnw4TI8+zc6RlyV7ZniM3Q0KuRWOY7RwwTFOqi7LtG89tL30K7NjS585SCEbbZPfyh8h444zvScLo9+GePRSGKVnVUWnQcRjyd9u6/xVyNDbEb+IIu2SIYZ9V1Qsss7KKPtcWjHZeAUeNKl0/M8BuzNNIdXeOGWGls1XASpqXIodFTiyefIxKO6dbf6+B3CZ+BXlP8ARx+cjJdpH20RG6FwTdh2CGeyNKDvdArrvtX1fjdFPeyaNSnOeZudUnBXBRVw5KXK0OV9o8QtcNbJ8DVDZI7vyOP0sLXAEHkUXQXugE8hULf2ynRi8izf9d2eN0WK66xqL3UYKNboLaqmDeVOBMWEdePqbK2DZ9udTJsX+VNpBB5jg9pGfLQcypu3YQ7rNMeip5ocFFWtu6p2yY69D9R2SAiHsH6Oy+Km0gjUYZxorGeJRZsbK+u/+EXxohe48ziktfNa4ZWVXTH5KK+H+UqXbNd+Zq7kA+4rd7Fv9q3tpcPy0U3GZ1Pm9cFVPJdbBPD1/wCImr1tcM+HJS4suPNSOSlZnbl5hTiT4vUIBeKlZpZI2ThwIjxqGquyxfgpPa5p0IlZ5Njnn8Imvu8b9BX3aP8A4yvu0f8Axlfdo/8AjKvPgxWjUsNkxs8Yj8hX3aP/AIyvu0f/ABlfdo3+MqT2OYdHCVsgCSeQX3eN+gotcLrhyKFkgJlfd436CrrgQRyODdhRHDUNKm+G9v5myQa0Ek8gr0SDEaNSODMLKhsrZ1Wtjdo2ht97qtafRC0VHtPgVdisa8dQojNlncBko3s/3w7R/b/9hZs/s2/TA32Yt7Ujdgifvsh7SMn7rvFSNmz+0b9bG7U0UiUd42thsE3OMgocBuTBJQvafsjEZR8SL2ZcMwJJr4AFYpYQHFwc3Q9VFhtya8gcCZKlgmqc0xurgpJsMuIhXZgamxzO1LmkS3qysm1xb4L7V/6ltN5znZZlbSQZG4V9rE/UpOiPI6mzZ/Zt+igXXubuHI9V9q/9S+1f+pTcST1ta496Lv8A8Juyem5heokOU3SvN8bdn9o362RIJ5inii1wkRQ2O2lw3YWX5rIPtP2TocRt+E7McwdQr7BHiPneHakSDteqJJmTwZWTFsip5IGflGjfarkaGHjqp7PGLfwvqvKwjc9cVGDaf7VtXszg2f2bUx5jmHcEqNmvvjv0Jzv6t1BPuWwoA9I18EAKAL+rBox8h+XJAjIqIwDddvts2f2jfrZEAzhvLCu3aNyL9VKShwfSzd4qI5ndZELJ6yUH2n7cWdnRU+NvaQ3ljhzCltEMRB6zaFBrIl159F9Ci1wBB5FDsh5KJVo06W7T7ltPszg2f2bUxkVkRxcJ7q+yjfJOb2UaolysM1F2ojLcaor2Al8pNlqvson6SoYeHBzNwzTNpArDMj4WQPaN+tm1QXHcjRJe/knwx382+KDnDdhbx8U9wO+7db4o+0coPtP24VUJWTGRUhVbyoFlYyP2LjDeJzbVVQZDBc85AKG2IZvDRePVbK3nvH6WUW0/2rafZnBs/swoE/UP1WanO2FC9KU3eOB8J2TxJOhu7zTIqB7Rv1s2kgylFKZG55O8VFMMS7R14rsm1ZBp7+a/8jlB9p+1ksdKqqkSqZo3lReNrGvddaSJk8gm9kQWSpJb8JjvELycNjPAIxYzwxoTo0pNyaNBbtP9q2n2ZwQPZhb7Gu8QvsYf6V9jD/SE0NaGjsxkFDaRuN33WRYs6EyHgsyocYEzYZoObkRNCMBuxR81s/tG/Wzaqf7hTtmJ3YtR+ZPjc8m+KJznqv8AyOUH2n7WTxyCm7g+SiOZ4FS7VrvFil2rB4MV6NFdEPU4HdhFLL2adDibQXNdQiQsogCgwbQQ1okKBfeXfAL7y74Bfej8Ar8Z992U0TBeWE50RB2l0j0GBsNm0ENbQCQQbHi3wDPJB7TJwMwvvTvgE6JEN57jMlUVXO99nZwYxY2c5SQZHil4BnlbdsqqUsE+amFN1eDWzNUwTxyCqpAWaFV4ExwKWVFgB5W14NMQ0RwytrglZTFXH0WpWg4XXgTyWc5cKWGqlxORVeFW2lMcjxK4c1nx5quOnDoq8CmDVTlZr5rrxq8LraK+aTOfnNfNKWUzU3/BXaIPHv8ANZWzAx1VLK8TRTOSzV41Kp/wk+BIqZzVLLnwUwt7zOfmMsd8oOUlKwdFIc/MJcOtteBewVVFWayUlywV4vhZPBnikOLLEcE1TzinGGGWql/xgwyw5LPzitslVaLQWSxZYZYx53+6p8bK/FciphTwTslwpAKpwTNBqVLe8VLzI9Fz9wXMnqq251V/JSZ8UTytlw6qlmVp5kKtlOVPMpynoFNzrPlZPlkpCpVVqcAskp4L2nCBRmaZq60TW7uu0Ujwq4dFSgsBGeikQrpz9EppB31LloFNylZPW1oGqnhmcl04UmD3lT5ttmTPgaKmCnxW7U6qZ+dk9UF2c97NeiByUi6aoLJ21RW+0+5UKngkpSKmSJ8GTRNOa6sxwaYZCq9b6Kuakqd4fNflV+sjyQultMzzQfkWqQwUsn7lIZqQ9+PJV+CmVIBb1cAiGV0qdl2GLjfnwdVM25WdFRUCplekphspFOa2Txn4FVUmU1VSbSBkFmmOnIlaouPuV45IAKemG9E9ypQWTd8FLC7WXzUua14IPALfepNdKWY1RD55/FboujQKblTBNGJDrPku6QFDl6NLAw5IsBk1qpkiLZryefrFTJmVoFQYhMgJ27umomaIQzIT0KY67Q0X/8QAKBABAAICAQMDBAMBAQAAAAAAAQARITFBEFFhIHGBkaHB8DCx0eHx/9oACAEBAAE/IVmLUzVMwd6gHJr+cX7C7hUuC382/dmIu576bhQgvMs66fUlCkIB+JZ4XWyJeNOURBeBMl1i95a2rjtDkqLuE15lHBA8QsSK6EO++e0FkXLvACxrL/E2i4Lp4mWO/vdKOR4O3xL/ANgNvdijaxHGPmb9O12aaDxQ2H6P+zu8+k1M+VJQRimrflmV9xwFdOP9mbGLZesj6A2rzp4JWbcvSpqVTy3Bh5g5XOSbHdEpHKhQ4Iy7hIMfOoJ2LfHaIo7CQFUPgOgSDfVHafuOIX/U7ZUsPYloXXJh7A35zdpp2HeabkB37QW5XArBweZTXQLjFyxrO3n4ItW9pawMM2K2r9Sl7KBRlFK4mGBMsrPYvzPYAoDgQhgN717doHZk+WH8S57Q7ongTDpqMVWGVv8AwZQzCbVLCsLhbzLJheP7TUGSEKQraixVc94Pccq59ogwQ6JWIXt7Tt14TUoTZq3vGOj4PYxLuaiDh9mgf8RN8QJ2JkYD2Ajg/Sz/ALCmpambNPrCwXtKqKyEGl3PZJhLfab33DjuQ14h8mT8y9BpMgd00DHefcAzkIs3KxhjBZxH4hH4GImpWWMDyIGDTUW7FJwwta/5MjEuHDBURF2ZMXKu760lV/eOi4m8t7vKZgNe7xLl3n0HtCc4XXdhloWvPM3sVPYYlMvgf2JXIfQP9lHQA4lOXB590NSJTT6KhArTQTUR2t+JQIC2d1PmLU8B+x+1MEbP/A/ebFrpbrSrPqRCOLs1EBQV46IoCNGo1jDOF4dRE5oh7ksR3iHfw9ofQ15j1PiYgPCDRWJsHoGo6jLgfwxJayVqneVNH3SvQgWgj03ku32gCK+L5H4gpyaCUFJ8nywIFcBLjkmHARwI3uV+JwfnqFzGCmx3fiII325u6fxOzA+wfvA1Zuvik+cQUzCOecUxObkz2mxpUzNJL9zEwZg4ow5jNjU78F6oqwcyIzbs8MIF/RY5ALndFvufET2Rumi8ERzWiJuWbEweZfFmFhm+QmRZNsq13mrHPdK9kc1LaZcbr2/6ImW+1ld7w7fiYQXlbfQMJRY07mKPvHciYJfdC7grIadonDZj8zUI0+cP4ibo0/fklxmOvfkTjE+t7+kRvVaB7ldQ2BaWxbwQiaNI818kzEbhAXlETPRQd8VjTX3lWJOmYvZ/2mReL24Mt0/AyyC3dzU+XDRAfQjecCwpZeGLTB2g2ftF77teCFbd4p0TZ9oyxtKTlzWHhI4eLgtt4cwY0ujgi+rk9SkR9o9pfoD0rvDOB2TDfKeGYhs6ER1m522QthmT7Sww3794HCug6zuPQGW1b2x7xCGTVyry7VB1dfi4v1CJmIk9h+YHghyfMtADMscU7kRQfsxPBsgWC1K9WntHMumJJSX+8efRtKZXC+D2jxiK3H+Lu1BFwNnMwC85DrCQ/TeO3/kTAxqiXPrxKh/A1BAAAHB6AdJ6h5RW72uzEQqTCT27pWcMPmY5qoLVOuHOI2W1AeFX+eZmIXtAUH4jS6yNwsV4iWiW0pfdjlhkjaCMwmBm6jcpacmSCdfuE7cYHF1LC8vNzerL7Qwe3Cc5wfECBGx9HYVto+VRe8/duCCgB46a508mWNP65PE5tbZSqHbvKTx4/kAgTWTxh0dUfcFcZbbOHUUbNkrKWoL812iUq2vPTMCt8umaegEcUS3KACn8Ebsokp8audlFkAfsOJixxWp401M2/hetsQoAcsCx279S9/zRXwSiJxMyjpv+QBCwAsFTY0feUt9+terC0KnddpZqUEc2+sc2HhJfOCA0BUWWodiAyXCVL3P7lTxFL+JuLhyMC/SH0gTiM8HZqLoTMc3zP7QYHkIOe5aOHouX1Ll9Fy5fUwB3faUKiU/wU5gaxKx0eJ8cSrjioBrodqWhbxOdiwKKmw8y6rq3pedjESmXzYy93UH5uzc+gCcy5JYBkvwgaYQo4jETWFK7ewlEWSt1cThZApY4ZcvouXLl9Fy5dy25Mk5/WJ1D3IWIStcPMsDdws1DA08xcqkoQ+8qFhOir2cygBolxyhGK3oRClgoiYSDjd3vMYU7txtW2rAQXC8zBES4cU0FHhg2BCKlotidtwb7zm7nc0uszce5Lly5cuXLly5cuaPTJNyhr0VO7AqYrZ7dzV9UqqmzoYSh2dJ7FDcNduJUgi4wH+BBGH1iJbm1AaqWkjvpnK8jAMFvdmQsbmabMdFrMSMs0XKMrxCGpBXO4G3VgrBEVO0ExGDILNrVy5cuXLly5ghGG/8ASWHUbAESwx3ZlB5mabFIDFPKE/hGn+0uWr7MS4z7ReCWVRp91QQKzkZZacrAi9G5lvxujqWRK0qYuK4TWWU84uJWCYsd3SLAZi2bxCkW4LuYzil7Z3PMuNJcZdxlS1GB36OcpiqhbAZy8QQKMdDXEPibF+037tMywnDm5Jg5JEcQD41FGrY3xKIcQc9CEVC2cv0oAUKOq0QXp3OSVWmGvbpd2gWw8hYmVELS1yDWpj8qj0A3LSpQJzFj1MXGiozuAFjfQ90W4WeiuQ1HbVvUi4HaVA1CbzKGjHTkD6RYtywSTab95V27lHYzJEzsOdGYu7lTLfkQejXqGAoMVBTPtoq98xYeCZ4dMqN3LYMDMiYjjPzZQu41Owdo4wPI9iUG1CY4cQ3Ks+0R6GoqLgmMnvG22MqZ7TuzTme8rx08m3JxMzXPPELeE6Dp6N4vAxKxLlXuZqrwTTFHdmS33Pr9wIlKseNdEabLm1jMsbiIYbG5USL6sytU4bhb0YlGypyJc4nJUxut0FS1Il/BidmC0Ws+OjMf8E2rHaECdQOWfPELYgQhNG3UrwPHeEF2XiNCg46VGjjo4V9ZmDvKh0OOw4/hubMuJQU8xlPMc5juVARmsRKnYIKF7MRDjVcco6aWYQhmfCJ1vvjvOkqOlLnvCmeYY144Ji4MoDxAvUt3omDAhaNh/aK1l5iAzLI1OTiK7JV2XG+hud3KzXQK6XBjEeIADT/AllTBSpg1Z/pMYwitOzFiUfowKrLPo0sVC1mVrxpDcbKfVPkfEtpK8QiobzBPumF1PE8Ke0V73AJGsd8BEXf3iV2vwT5hHvLgLuVL9BOb7n8NoQoM3x6FFyF1qULwvd/Ec45myj5iwHaNg7xz1pQlXK9DVGztLhakpWAc1wxGsmZ75QurQd3Y7SrMmU7wHzAWHpVK6CoGyER9a4bSXTNKgWSpUsliyHF+0OwG0MUV8oBB2pl6cs5DFSujBariB0X0Z6GMzvJxLDAihSJ1UfMs3giHn2lSpUqVK9BMg9Iul3HUwmzAngf9xExeDmNwQeUu+2iXmOpmY+Z95ctYHRgJ4h29SLIaY31A8oQ4vaKVczOK3EirntKEqsYegJGV6d1pv1gNEUu++Z7m+0uYRZ2+WkTUFUxO3+3xLAp2/wBggN1e4r9pSxKNjhjwCBDomJ4i46PfreYNZg0uEqCjVOgq8tXmC0gQGBtfQ2GElSvRSPDuXF6vRVcncloVriY0JrCP+/ECtcmsvbKaPTfAd2D53CPcZn4/1N7CzpJcNdGeYPTZHqSprpxFuMhzeZh3s+8H2hBqzE25UToYZYSVKj1ynZ1vquHde0T59h4gFRoFB/DrZ/5tlYOLv/F8QeidDpYTaoLAWxbW+B0rQixGw0HM0D8ku90qUMGZk/cidHIBOEI13IwkY9XAcQAGnqxgi8253l+P4NufbJ9IhkvJRATL319D0EiLXbyeZkQv13MPQzIJUFsptgPEFoVNpVTzuK0vpeKYNYliKlziRpERFEEwPbFra5gUtjzKqp9EomEs6H0Vtudeiurp8/b5QCAAwB6w5mB8Pb/Ur6TbRaH0nNn9zswq4+kdeOQ93uQEgmROY06P2pxGvNI4SESU3ibLpCKEpWZaXLKx7TcwegLMvv0PUMbSB9MNZJV/VHodIfV3j49eQQ2du79Jg6TJ8jEbq1nPu/iY92Dh/s0d2W/x3RFZzrz2e5Npcp7v8eg18NU4P+n9dM64TXs9+l1O6nxG/wBpvzo+ly5cWPW5fpuXBlsvrjXTGAMvF/J/AqRx9Vf+Ts1h7bjvW5RKu4oIVYnDGEd7PqQcfhy/x0pUsPl/TM3t7y6nN28R2o95tx9Ss6Ll/wAp6tjpIerm3u/89dJINcrgImFpdcDgIfQpt54PpHlCO84cXE7Lorg5YIZoR2Cj6s5ij6uOh6UKYHB9ksSzPW/UqeiV6Dp/qOPf+QYlyzkRzoV2mSW8744fTqczSj7v+Ja1LmaY8M8cNJPfkR89m/HvC8FV3H+g8E0/EH2CLWMns9vh1APUOJcIGnrUPQtCkXSNhy9MwZPf+WotS3Eu9ypCP0OPifuGo7kPJ3cEuHtyMzmB+jWzboEblJgGDsQcseI/LEQnnD6fd8+gT+xEeIRvPTT1jT6RZDFNNzc/kaj2x6KO8ZhPKfaLh5VZd/dKP4kfg+0ry/dzT0ui8DbY+i/MHPedp3X0npQthW9n19mGCXKs2x4cQ0+o6Kxf2mK1c+nxDO4A74eIdh2z79WIbYjka9pQj0EB0beelRKgZ1TbmWP69fDGxV2jDOIdKBlmTRJdivk2/kgK/Ye1Z3XEc/nP2gAAKDj1VC18jwhl4YnaFSLrybjwMqWeggJmnCHU6895twZl4EzKpz0rQlVtjnBUIJUEx5dLogTAyWHZ5JjzVvknYV0CEXFd5iqqVBUO0rtCswvif7ueIOWQb9Cy7I5Ln2Jn9sDDJlt2webbZcJVL8/wA3d9c8fB/c82ZGdz6DHAe+J9FzsTaFoUmjY7zPbe70ZR4Jee5mmCjxA6IJXzHTwNzGSq3JuPbuDH/p0qEI6moKetx6E0wp87iEARseelAas6PeHww9UXsK+OGEDTNUP0yzLtDUfE7SuqsuO/b49dDaoxgrFHKx2Rw39Y8DMsyVsW+0xpKjtC4ZnN7TXo7C8kzbPfPAqIMWVBbpuZhtfAzeu3mIrehAdAFa6RLidKZXjotgo7sy7l5gFKrDvu/HQKLUhYkyks/Bv+wgse2t/uH3ainI/8+PWFcFqwKv2s7sMNTmyXWVLMYTcIDtGc4eIDQr1hiktbI3w3rc1OOQQIQUHoECL4EocSzpVkwXQwmjMd2ZJ6FiUxBg8S0ivsPH+4HK1iWP8AC88I59kgpeBOPJ7sMSLybijeEVUzzhNE+f4XfoQgRdIHk9EsqNeZkHnplOTpp2O8z2TqOGXmLWzfUBl+c3w7QRVP/FA1r0lj6a535H2IKweyo+P9TkjVw6RgimBcKSoHMzjl/JuFHMIE6JRvPULaJVygG3DDFXtDp7MzKdPQm1MDrsi+gp7Qlle9maIPaYXNntfmEYJ4b+Ypi3Ff5xEhOS2VjMOVVK8G5uHRXTK88/xpZFaK34jMAYHSo02/iZVDxi0cS7jimKEd25y9Mdz0WoHuiq1ti+rgiWRAsYqab7z7kFN8O5RlKY8wiul9fZXfS5f8Nsw56iWqqu8LTaAqC+IrFue3QC2O3fR7q+tLTTH+A6FHLXErLwlkpjVU8y3O5lIEqVK6vTOtn8gq+YOEFG4lFkTcSrLUdr1xAp5e7KAMliYWXQ+OIZZpL6AYYLIzD+B5qGTzKC7uW7VF4SugehxLl9KQQsWfyZy2ba7TARtuc/G0cuHmDOtn9xx3/qUC8Ev+gym2DHjkV9ZYqHi08r7S6JYZsVV8Rb9/7T9x/E/UfxP1H8RgF7ED5roEUMiMP2n6j+ID+j9oDn9X2ll1Ls/LMOgDjABaz9P/ABECbg0zICm2EFITABay39L7R/ssFJ6Lxx9Y+sBD3Ap/aYKLAWs+Pdn+G89rcwm2b2htU2QqDCuYAUSyjjAGVtGhmCOFQ44PmeECN0x2Bj9p4ump5Ft55rxGQV/8P48CP23dldN9vqPB+elY8PxNfb+oOc1khP3HZ08ZFcHX1P6gC+lQgy8s/vHJ5frP2vKMLQd4JDtcIQQWNu37J9uXK/4E3yDZE4pjY+JmuoNm8nE3BY+uBWqEWlkA/WAAFBiV2Uj1zPmIrFHxA2wjZ5jEuY3anlVH/sozhmOTvFFBUjqf+kjZi2KnWg9IbrCD/up/7qebFK+hvOpRDJb2/wCI9tA+HX9/SEVQ+A6/uOzpR1eb2GpeUFDwx/ZM82O/K/w/voNjmv3S9jRBoGk4Yg4W3mSG0csi1eWHrDed74hGO9z5hy4ZTT9JgYXINdQ7GoWZHv7M7R17PbtL932KfXcVxPcvzx0Hoa/Vz6IVc/QdpYe2oWzc/wDNf7LqN1Kf7DbW6O0QvF15loGMRxy+0NMFQdiMeJfaZfn6xyrCxmIhvgf+30/cdnR7FAfJKXlL4O/rBull4lRNLu73/kqUofsLfrc/R8p7yb6HQ9XYMMyBsySwIcRTtKDgPygGXL36AtKlpgZ+/BxONris9uGDRakLGXIAveeejU2/Xnpxyh0fuO0pii0O/vFq+3/qV/1NP9RKsxBbCaYj8jl/EwOBgrbHQ7XDMotafpOYLPn/AN6ftOycTGgj2/tUAtgfG/aj90c+g/e0xtH87n4jAd/5T9HymV45h0PUAtUTIbTPhb7Ep8Z9mWwbQZblcTdYJTuiuAgNqiFg8m53Y948vOa3KvWu5TM3X8ToeAm/7c9aVKn7ntKnCkE1YgEwLzKgS/yh8hl6WdNq9fzBPpfvE/Sdk4iPEgTZCVuUdjuXVD+/DR3gdP7VM3+mp+75dMh2Q9WIzd45auOXQOJi3O6L3HggDQqYT2dSLHtazLKheBuyp9uvZ9lDJzwSefbvHpiX+CEsauIl/WetFR5p+l7RQVzSbP8Ay/T7RyhVyzIwvwH/AGuhDWqvDBP/AEJTyGt78RJrMHxMG2V7d/aoP0uE4lltpBU294H+kdziUd3qLkN1rym/j/hP3fLoxCIAnPo829ib/B2lacwC+2WbtPaB1wZo63Pl31SsPOKMdh3KUXXTdUs5nYVKnEJYA39YJWuUH0hBRdu0A9g32lf+AaPpP1r8TRt+3ab32/8AlLZAKINfEM+tIDZ8xo2FP/hKlSoILsgo+kXpWBGH6Si0Sdki+g/btMqclywtW6TVRbDPdfQzZ1QHL7kqBuCCn4iVCVNvjoRamLwdbHLaWCtNQ3K2WX+PeA26PS11GhlCVHOEaYx6VKogOgd2L2p3JU2nZuJrfEqFGWYFNS/ajxqA3A8HsTEaQLldbO8xEDUtye0t4nxXpBrJGrCnvG1a2wgWBnYVCCPKBuohdXByqO7elmXGI5S8XzCxdSh5Te5UIIZ1BnwYg26/MqVKlTFSCpwNsX3oso90dpLHZMLELOGJmqoXtIdBTCWleh6ky2u5hrM9kAcQAhldS3iLycemxJwcwC+8vRIr2dulQIEVFm01aLSIKwnmK+zsSpUqV8TCjhirVRcByQVHwlGxsYLT2xuwL5GOAhGCNCXRRj1CrrwMIya7QKYJeZz2mDiK5VLzUOiZKmO1vaajWliuBTpUqBKzAiLaGVKlSpUqEH8kqbhDJMdp7KUCiOxgrs3CubCUrcsBjDEboi0jsYZfS10Q3mb9otNy1xcHKhYZEXM9y8SiF5dGplp7TKGDdHvBqh89TqIEDpUeRCmkQOJXSoKvWyBC3HaDHlj3WK9owyi2wnBHjSd0jUa7l0WPZ0aSjiXsPTiPShzcXiFBbmUmlQrwZ7wTf3iFhhXaNIqx8dSZwIErpU7KUFAV0qVD9Mduk9pXaXLvEs1g7x7lxdtlFlomqZwi7MsvtL5aYr1tirFCLcqa3AJqMxio3R/qINxCE0qXBnIOJUyzPAnaWEbegbIdBKldC0tdS9SpUqVGxU8WimKIwX7Eb6gQixTL7Lia4qBt9IvouGPQ1xFUq8ys5lbzqcCi4I4ay8Izs+EEgAviAxEcAmo9nqVdXjpUFvS4xXXn2dEHeZW7BxLOhcZhzUIDjotARWmozga8s3Gc4eINIV26JTNyqYdiVXEs1fRReY5YjNHuYPLsUjlCimGXLYhm1cS7/gUJR0hD0BGjaEqbPQFgwWKoN4QAlm0wbNxVWsSD62G6YYorlPaXe0j7OiIFJMILGfEpwcSxGniK1cZ9kBLRzOy+T036BroMo07Jt6XJUwR/yUV2guoV5jmb8u6KhBGMsRywTqCbzCG+nNLFcwWR4iWmKlV1A5XjxAwPHvMoXzEZbIVF0uIoxsQHcp6K9avpSP1mH2ZsmZezrRiGYLKnFQ3LgGLOeYtMnFxSC+EC9QrAQXKJUIajiV+qCyEYPL4lW2e0wbBJxqNlr8Tuau/EA1TEZeZUv2qup6zE3BxEQvSyJS27wzA7d9FRcvN30FEuXq+m2zmpmb1K2k7zbnMZZxKNDoQZjKhigwGjqWv0TCMZQ7P6lQLjvWpZWASgOFhDezXXUZTYwnhfEXs+lJfpHoMEZiIoEYOGXLVLEYsWLYl2xvAg6fWCsx6VB0CFMzTpZN3lweSJZHELLlXhgfaFbbHTfS5hzLWXZ2iK3bCPTno+sbgzmV7l++hM2zXQBFQmhAMuXocUGIge72jV7vYlRfEMvKI9LrEpBd1MYKestvuRZDsQXzNrJZyzgfVPefHQ09KuIEf4BrqTUIuNNxbrEC8GZ/ySgUQ4EwAQnKf8nMvRAK95kfTCBi53dBTsTJcYF9pcjby6mmbK76Dz0NatucgrzNk4iBHoT+F2Rly5ce3ou2CAaCpczMNaPeXGKDuit5e7c+SyqBDXZASxDxCO3HzKn6+iqhgy4e+ViZayxuMNNkuIlHEw56QgRtqNUr5ZVQ7IkTmVcJwTLGSjdLNkfRfooZuOIdNTMrt6mtO5WgjxW/XmOpZ4jEuXecfi/eARymIi64NViV1o0kPB+W4NHCpU1mLOCu0vmZOLFcSypVYmbLiBQEvOIFComaUIhi1EDgN8sOh1oAwcXM4/HaCAPd7Q+wFIxiy5fpeIkVUEo3npwSyJ9vx5ggyufR5YsoxxONUHS94UXth2YLZrddo53yMHtr54JkE/5CIV+Xpqkyv7wYhDynOF6pi1hBZB3mLmF3iO3eGd9K6JISaK18yuAdjX/ZU0+mZXGmLF9OWdyBwTn+mFYBLvRMtxAtwQv2tmcZm3vLPnv2JvJpTTcFpYly948+GXYAFx48xuh9hO8XacHXTdcpS+5O2biGEXOIxZRTrS1mXK1wJYEuZI9k52BUtKrqUavvMwztp9uhZWMXtLzF9KO4Aj7YTSum0tcShCq6V3ai7HcfuJlce1alQVw6ljahg+Jum7wziqv0zmgDyu+7B0e80Sl1RnCAFw75hKdmORG4y7tFra0PCfae4mj6EMIvEa3i5iqNwO8SlQY0BjvDPLLRCVjpYAuxGMGAgy1egvoHAk0j5gvdh3yhAAvE5Qdu0Ja27Gn+wPaPB4hosbuahf2E+vVf8AUM62qaae5MQ+wb2nu7XiNPJy/wCQ61AFmQ4hMtugOPyIY2aQNo8mCPNl30FNLFbisuAuCDFOCZSrYsjF8qBlk7cTPUM9QKQ+e8u3PiWZIhVz6Zjb3ZdFi9bLRK4Eu3l2IIcPBC7EKNZgGfAlSPeBKH3XmMZk8dpaWMlpmFYC3tyy9gNDjm95mE19j4l8dfK2rDAYVMcrEU/SVLXNpYOh95TKDiTgdo4OB95g1KuXnvddIF1UehLpzKdh6IWaMsXgnZKYKPENQLuUBiIxtKVp8J/gMJQVbeisvoFzuwpCK0D36D5GovqhCnT3U1C8JSNqiFDcGwqsBCsscWY+e8EdtcQDAqBGczA4lrOgr0h29kJDYVaQx6QG0edQrNw2do25DdsxS1goZ5fJUWpUto2uiYM3+iiK0k5ZmmBP3JaMEWJVxiyXGrYUuIJQmFY+fc+YcscRw95//9oADAMBAAIAAwAAABBT3jLzzOYxhJOYEfyFj+kMMYYdi/dHbU3B9PWSIBXkZykscfos6CdusCZE87kHhNgs7YIm29SEL0dQc53ZY7B8e+sWKbnJwJS5AnEY0TdSO7N9WP8A9K88fR6faNeT2jp3WKf7io1eI9vk9BXb7DuBxlaPUoMFKo4jr46hhYyPLvrcvcsQoNshjCPo1jHoqH/LW3T/AGBrX7faAMbvJMO4XJ+jd2uQWxfceS+RdYt/hr7eGgapZZUHAdQcCX5PWPAEReJ0ydzVX9kup4bgWxqaIKVRPOp8T817ow0RvanUss8gwueJIHAjAdM7nPPH84JAdEjZLAbMJHOIg40XPPPXGza4lneBHIaMyVFJTOMXfPPDBgnYdhSXfHNQ3SCAbw7XePPLp5aHn4jv/wD8xcGddBMhtENw5TWIg3ydOLT/APUZUdnLGZiV3rfo2Uc88S/H7/B0Ao6uSyMgXzWfJnf88kFrh9QBqIKusPPTM/HRg4888roqKLgn5qioaT4g7q3w1U2yKB1Kg/ed5VZucntnCX0TTAwcT1ezG62kNdRdKmdlKFK8FPNCv/oOYs0r8u7thJIaBa8u+aD37uvCNBwfcb0BxcFoKR3Ss4mHiLYIoeg5AXbZRdRdYr5EvkS2adCNLoQk3nl3xMCWJSNhMKSwNqgyNBxSAAgVAKrQa28AJkaWmguNX8gdJE2rGm6llPeTuwNnz1L34dg2YNvZz4Y1dpgatwygs5NL7Z8fRCt1sNvfP5xy+CBVKSsLOGHfIE7tNFDGpbXU53S8EJJmwb3MD+oEPp9Y30fZ4o5mR4CT53pDGWWJSHcPqiSftEU2A7Eu1zvODHtLHTAVmywANE1J1MY9iwbrNgXI58f66UqOCckq8tk51rlWfatLvd/raU20uR1pyGmGIfscPbbi7LM8LZIFkijs0gIIpc/deehAgBjAhA8e++cB+g9fDC//xAAlEQEBAQACAwEAAQQDAQAAAAABABEhMRAgQVFhMHGh8IGx8dH/2gAIAQMBAT8QIRK0I8Lr+mPG6VmKlYH+ZPjq0mt1GuvAnh2XJ/tPnm7jyLv+0ETb9YPJnL5RnhdJOGHZFBwp4PqczOAOvVwkZ5vFejTwwuWvz03wFY4ksPOQGxMSWkPG3aHFxJ6d3LTqbb+/EvByg3l/3IDRX/xkTnpl14ckfC0eY4kZy5ljqcybRHrPGbbbbcwWxoJJ/S1e7ruRO7PA74YbfHw2204Ixy222222xxkccWszxvjTnxkR53xsPtgzqwuHcattttth9h9X1fAmz40+eBuLY5sW2+Nnm6c8bLbbOZs9+NgWCeCeat7vhfQfK5aTjuF6SJb6dx+/LbczIYeG+D+Z8kE6n83LuDnFnHPnfD49fvpky7ZbkqXOITMu5QW+g4xb6MeNnxr4Vdlrwz/ODLdD7D+eqxtjNstszPmH2Tq2cy4YD77EO8+cj0fjBhySLMclZzGjKHLcYdey+ewHdp6L4NseFfu/GeGMIhnn0z0Wkeg4LS8Twd+S2c0AsW/Of0hyDysLezy0kwyOHj3azf6J7OQg48Ve2XPAJ4V0jcsNJM49lHcJ6gCbbY37b+WHiX5crvkdNfW/mz9sn2wtvwli7XGW+QR2HZn4gzjzox9QhzI8HUsD1YAa3wgYVsf6WSHBhJxCkcm+h+pMNtepdbPcDg5lEAif8Q7+qQXoWizOZIHjmyyRBnEZN2ltj3diMIKHfxi4NL/iyTCfw+NjGz0wQO7Xq/WdeQffdXh6gA+PU+BwsLRx/wBxJnEn4ycPOmeBp1c3NusLJsvy7uy61FwLPXTnBTmYf8C4IguVx+Q6vEf4teT1Pwle47rHsgjjdW6S2eZ6t9dOmxI3n7KH+SN3WPlL2hdy49rvAWWicrhZ5tO7d6yIzksx4D6bKQ/ZVdZaxATSQS83Dm16sbIxIK9SmtmuHyEIyyMbednV0zztvjRtWO5ARsj4cW/lw5bd/tKbq66JVwk5MvjaLS21/oaIFOOy3LP2MHLkj9kqwW9k8xJe80WcWWe2eMgr9bCYy7DbZdS6yS0dEUZj9lbxAcx4x55hvEs98upT671BsCyQRanfdyx8Xa0dh323xlnpu7Z8wR5I3XLfhPjx+mMmeA2zzvgQWT/EeMZrHytZds4hrBxH744yVbBvV1HJ9c9XFqwK4SFnBfr4TTm6c85DnoN9c8KF+MCyvdhz08QU5YJn8uPSLPAcTaNj6lHps/mXb6zc3ov7xG49k/gEY4uEF1Jszx8CXGW7f7/v/kLyg5zHlund1K1heG3CXDKnwvoznaH2I4fAWraSl09NHixg8LhBbAHEshFHL/8ALUPpO5xfKfbDzdvvYcRVuIbKaOfAc2gXl+XBsFnkERHYL7diEOkbj+sETwTPMAgwtnbhqHBg4uJpMT9W736kz//EACcRAQEBAAICAgMAAQQDAAAAAAEAESExEEEgUWFxgfAwkdHxobHB/9oACAECAQE/EGXOZGrG27PssePC4bPkF34ktQ4DxsB6im8jZrkDky/XlSCHOZBnqY/SfCrbRnhBGMGJaYPAx58ZBlreJQaYFsBr9vX8PcXten9/ATwbKhPbn/EBh6GS78ODZ8N6Gfzu7ozBk5SsmeWAf5HX9bQcH16P54LkvU/j6f8APUffh5H09W1g/j+PVyoH/ZEA+nPyHjLRxL4FG4Olm3FxDc+fr3aY/Qf/AF8GlPS/Q5/PTZYbo30HjIdFn6IfiM+cjVg5ZqXPzMTv8vuY/v6tAdEhd8Ie/AWfE+pM8YHLad+VeYWQh5uqfKX6x1Jn+kSbcL2wAHiCOkHCkcXbYgkh6upfAYXcRiPAWZ8DxkPquC4FsAtkRcl0yCAnm4kFy1cMJhslYTJYnB3GNnwB1SvH+6VWtjA7bMslXrYTLnceZ3gNhVmWvVzLweMZb9Tnu3yHg2zw+C2zo1cujTwNjcIAQe3hNgwFizbMk8BdeRdShxiyJoJA1s/ytMPUWc3APjIIF0zjk8F2WxfLBx/fA8aDn3G+Hq5/8fUDI58BZEeCuUBDmfkAVIy8Eg1DhnD4YdyPUmw8zdmwLxDPDth8C82xnw4B2RHXIBnlFhZdtwbNXPXhLJxP7nOENs83Xjflxvq93wfLZDmORnTHPDNGQoC66jxv+iYxn0HHnZY4RxyDrvrwHfLc+J8ZPz25krzfvDouXFnjN4MO5XqWfAtlh6Q9p6HEdQWTzZbOSD3YLpsw4fA8bPbLQtlhsqdfm97H0n6XOWXPjBkmQe5Pe7Lrr8EhMQBPkmwiE6lXC9sXQFwz1bPCJwkHmB4sH4ZHeRQyfp81eXiAvqU0P76l5OA/4xXnlP8A1HS0dIo+D78/qRsbrwmfIg6g/SQcw4Sd3gc/sjkQrz2cS3aX4DGBerPuIGeTyfPCBpun/Eqv4jasanFsdrv9SrvOw/ZcO36+Gh4O/UdJ4a27LfAHTbbm2/E+wB0/EHV/P7jRf+rIhz9y7PEZmXTwg5R4vRcBh027zziXF3k+OJ2FuA36gL/w2YYT7oekmXI2PEQnD4m01ZLizx4cluoc1P38CGvowDCJlDkNvROjC9q2XuyHu54WXcsGMm3qDLOZ+pMg2APHBH2svVveLlj7+Dy+hcDWQ+DJ4WJw8EPiuSLPUL3aFux42WAxfUCgLfdzl8Bfb53yp/BC9QB4YW2zjxKHmDnMt6skk8FYA+O2wTn4CHiWX4BjxtywZ8t87b5Tbc4t9ywznqXSOWfB97Mmcs/fyXxlllsPcPgz3bL48u48F5yXEtpxPjPC3ceTwm2Dlz4yRsZcbTuA3Z8Byy9J55+D5GZ8NDbIbAQWEzA7adSw5HOVyYz5WLHiYJ8jHOLlnwWPdpA9JTty3tlrtuoWaxxAdLfH5W5I8PXqQ6Tlmzw4EPbwbSELpIUN1wtjiXORU0uGrbyfgscMzgt8Ljm2lvcGyeMA0mDSz5Z5E7HicNt45FkwXNJQelsPEDBw93LBzPhtsmZmOpfd6nwyCYzGyyas5JJTmXMHMt5yAJUY5jY6E8GHwZ4X/8QAKBABAAICAgICAgIDAQEBAAAAAQARITFBUWFxEIGRobHBINHw4TDx/9oACAEBAAE/EG8CqwTY0RkSE5pTXHaXcRAol5abPyMviAcnCa4KrLOC8bx/Z61KCAGJQHiHUzGoj/SWitf9mByY4O5QXUpFZyisKFNdwS32rjzCgx+BcPV3cbOvcf3LL2ncE2o4J4InPiUrmXD/ALBLmEkeVuZDivMblq9EDIBuCXkZ/MPqC3y8RhKmN4u7EYf3LSwv1GkKl6ARBD8oc8uTjmhznzq4N4abLGO3xKlhzOZ6f7amZr2K4f0eiVJB2y8GnbcVSqq8v+Blnfu0An70685hLDrTpWbbCGlBCUGUqsJVl6ix9GqIprAuWUg9QVLyMVq/KLMG8sywxVIvkH9cMIowjJW2zACud5mSVTKuVjfqN8sBfiXr0encsA0g+oygMuPUMXu8HggFriWAucAISK8QPMOvKxfDKOvATrxBeLpf3x+SN3OvL8jzMhavlHT/AKgwwFMr7PEBMMZmwKvEGw4jrFX5iUDz+Yw5iVKlq3Io/wCojkYK4flrRKjYoyhRcdLGZszr+CXQCWqvgDxFOVMsJdo5tx9Sy8sMUL5E7eJc/qdEIPuWUanMfwe2JcW7AeWXQebglwC/ytMoFFuWoJ+NQohleA3FalYAUajIK18ERousQq8FAaA48RaI0obUoDVq3uAjpxsUeTkbSiZ/MvgwTMHYPIzxMW8TepbxLJ3EFlaFXz/4lCd69wrDgnRMOadyzsBj2xjujp5GAcUdLLnQOdMGDwns3UWKrLrruXYHcvxrA14JDpgZVC7XPqMsKXFUdRWfHaMFoH+5Sg6rxBzV7+ozevG1fX/cSxglHO7bxn8v4gEs0fVqwLxKyr1nPpGusACi7Q2viHAL6ROA0TIjKRr6f6S7cq89J4TMwl/S/wCNSoKEDAuGhj0pakMXB7MVBagYbEysZLVbwE6uDV7VY7p/mVMDQcf/AJD7g0YzwbD8KfiO+E/PZaIfY/AHonnYrhFOII3XwN2v4Tdg7Ts6jL3QqVCrcbIGn+pjASL2myA9M678McuxmFiGmTyOZW8WMWsBuolkB7I6xKlMWahzZplJLdB1ee4JbOW4NRFA01h6mQz9lye60MZBnS0Rj70j0Bx73C4u8fgH21MmXSFsr9sNJlPxU/iMryWV9QVyQmPY6JSgsnL9f2/EFpHICg7JoJqz6Po/qKHnT0xGCkafmoWjGygbV0TSm57zpSaTfccYRUtMBzYsbW5z7jm7V33A/WA/b+kMV6iH6Y1ASvzH+z8TbwHG9vMJEAaGJRkxFackGyAxwuU5BUPiW7I7I5IZBcuwTKf3+ZSVQu+GK0ti9fUrCwjYbUA/nYzNN5FUicRrlvJN1GihbrxGqKPNanHaIwWuceIbPBt8RYvUoKVXcccnMpQm34A99k0mfDH51BCxEeSUgYQX5/HMvMv65L4cH5hrKXa+tfDwfmYmfDtfqXgbBsv4PRNSFqx/78M4Gnh6ZZTBbk6SNm1ZnL1+NfUrQPH+0qBHVGV4IkyqHWHFdPLRCzTM2ja6Gx4hh6Q03RS+g/mOcAyzOVDbS31M0a4Ng0npHzU37AHZh/YP3AKpheRpgSxR1rlt4ykvrnWGDaWtREDmE7lgvWY+owirj51cW8Sjho8xKALchA/KcGz3X/ZIayI3XfZBKBnAKXpgkrad3ArrmiglMpC3D15e5mC6D+4majUpuw2MuU4NMWnpmtUaWRu/EAuhVaqVXtqzVOSVqm6R/wB/UoyFvDUE2O6MPuVTljMryn8saNtrtZRlXhxeP7MpZQ5XuYfBSUFrG1WD24Zc2rewf2f1DZFiUxHONeSBF1o3uG5TSrCUDb0gjNFkXgH+xMiJceL1+P2QA6+RsqQ6rMuixxN4ArtS9QK8VwWH0ZcE1J1Ialq8hmahkT3zZyq8sHStL1E4QahfaOvE1qAhTz6jYUXgvR5iG2Ktem/EOLCRZlX1BZO/xGjbCvX/AEDHF3brPsITqGrl/wBxo2B33/Etxm7cv7mNStDgbQ6IhY3Vw9S8HTLM7BeOIlTEbysleIDAdi4DlqVCttvRyeoi37SRPsxBhiXtDV9syq4rxyY+7hWk4EAfmDHNnHoDEP7Xgn/f1KdB4sLw4/mXgrhc+FWDbFrdxAcg4SLlvJ2cMNKjJH2H9/cwh/YQIqgje2L/ANiyNpAPAsSzRrjHiFChKmjt/IP3C1xt5IoQAV0dQUoe0m4urybIkhi3E6mMtFhVOA+z9xBmw1EuHFGElPKYBi7Swzi6gtO42RVVfmKovOHp/wDYzAH/AASWATYuyBuZbGooeXUSDhKF46YFiumVS2vLnp9j93EaizFxlCqESkeYiQjYF+rKxVDe4ANW9nUJjjwlh/uIVgqbpzYbIeG1tLPi57YsJlpT7eJx0v3AsCA10GreWAl/ga9vEoQ2Gr77/iFWagKAnvPee8o+Nrdx5fHIDZh9So4XoGmPqWo4SX4bZIRUKQxdIyf3CvKiZbc64L5jKtbjJWFveZzCi9HUEmqqWkEUPIgyjqC3Gj+V/pFnK3RMT4QYb6igNkH7A99XFhNS4lZGZ+M3EN5O2pU4ZVgR3TGvbVWDAHqWjthK/wB0Z6VSOE9kU2pdcx4WbTYWblcaMunUzFJo5OGW9dc5fPs3ArgETkj5z2ntBRGkcI8xrdt2W+ocBR3QEAOBRPaNTuxPoNs7E8BXqHKcjarawam+gYv1fECA/A37eZae0957/D3hjuPLue8waue0psfqYUMCcPD96l6cmSKMTDIc+xlJTr4fvuV8EmpBHpmSgVc25pcXd1FLItWVZUHs2UliPfVOIMX9QrLkgDZ+5Rmguqhgt1Hg3AbEu1qv7hmAXQc/6jYqis+oiIXgDRW9QQqZRWsY9CJNWdGmKiuNiy7OIr3DtLvr9R84oZ7fFh8oHFrUoJVnrpw9HMVOnKuvXUDuvI8wdHHNww5x4jGt4/LzHznt/kfQOow2LngzLuXxrAm5FoenDMfMfylSvhUqVKlSrzckDvLVkRWvQf2y1ghrt/5KHhVi34Zr/dWduD+ZXAYTwxn3FFELIDZ5xDNRVf1T+o1fEHGGXxPKZSPdmv2cn2S7EQePE9vg+cfOWK04ux7Ms+PrAPqb+rviIFRYFtRVgfgiivUZxLKltzkbEjyTIi/8J7z3+Bfme9Rrie02lVYCqc/+YTrmKg7JUqVKlSpUw7UoCseXmPYA7y08kRxemZv2O73Kg8CdQ5I7nYenZAjkacwV5oa7YY8AoiW3wj8WC9PJMumCbnZ6Y9XDE70jjkffw95d/FyL6lqivJn2YSQ+AleJ9mPt5hZUagFBGLQF7j4DjdMJoVcCcK8xSuaWSmjhj+6FRPkQpPqErAWJPf4/T/Dt5kVyT3j5xIRpHCMYg5Hx1LsT3KlSpUqVGaEy19EC6u7A7hjsagQMr7IVkuzcJQpTGX9QAQPctJOilTSxWfEAVCvB5fiC4sAIRlpjHMUq61bnzBdjMdJVYnDKMvi7qLdX2D0cRJRbKtrEmTSm5UFzJt9vwFF9Ra2XSFsfUrrAXHIw17nt8HB/7EMwg11BZKdNI7uZbe/3LhGR+jn/AABh85LTMeRp+QVMv/zIgETxUs4qVKhZoLiOfxgjVQvDw5YfUOMJTg7iGXhV1KAxs3NHlxfiEKgZeTuWDbT+OoVBHyyPzAZBAhyS3HCK0PubF9EaGjC23zUo6pDIGM5iX+Fvqgz/AFELrJEx4lCP+FjubNJnd/5CEEV0OT6istRbz0/iXBKnBLx1EJ+veYSwVte4gyn4iUDi9EFqLgo6jkv3QgTHkMxSkpt9RJgrlGNId6poZXiC6bhcs18jGRNUfghtFMWQ6nka45TJGyVKm8wQ3BKJXyxBETxGweiXnMc8zBo+GZkxGt4MG7Tf/ajAAbUxM6VOMqIFcBz3CO7Tvwcx2QwtbcaP7iWmsxVEaOJe8AoiRegF11MtuXtl5PZ4PuVFXk0+oOJsxeNStYdA/g/iKivOP7P7+FItK0X33ABHPn9r5f8AyFprkW8n/cR1o6mQuGbZ1+o4pKxjDUaAk0E48RhUVWyrQ1puIgF4MfCqBGvL4Dyh1irMSLJRKrMxy5goysLhm+R8kfXUHLb3LtPBKV79dHvuEAAaDUKzvAYdXxUugbxgkpQUjR3UVrwwMqgYBYm4gke2Lk/WY6tmc7XnxCRLJoxyf+6gCXRQJXZiK44Z2ZghjaAmhvs/lg8gaCXLmQgi40XYot6liRjlm3wtVoWpSGdERR2UwJ7azNly+ZgSZMygD3GsZtMNAKN8xDZBsISG5viWIXjdq5/Ny3psq5lBQ4Ritq6lLtfxLjuJjmotYiOwGV5hdAOOj0QIZgKgFroJck7q7f8AUCUfXcAbqPwRXy3Vy4BQHkEEFcvo8QAulx/5M6eGUkA0o/Mb3E2HQxK251TMhwxKgmClB77hYKAdmmFJQffbfUrZ7PL/AImYO6xteoTm7vBHp8/hI1sbaZgLiz/CX+IqYS7RujiHsAm4nQjxEG8UvMtQM8w+iH6gqEwJf1GXHM5joHtpsOIo3VRnv9YhIW1X3Gl5FjqPBhW/tDKbIi5xz7l2hI0AzbCKju6P9y2FpawJKGn7T1EDMtrcbjSuYLJor7uIba6tm3wxF3AN60l7qOLKjhmZs1FaBoP3zLprjb0Sgyl2y92hTAW9y2abgoJOgXBEr/E3/sogf9WOv8Fly4bvanWadVLxe9Ay6YVVegO2GTQAq4m9xN3epSDkgl2MqX6XYxLKIA3glOM/8yhjXFlwMrxMhW8K7rMCiwDeUQsur5SnMdnzYqi+QhzWHAJtpBHNxDk2QCmiwa+2OaOA0QCahjvgg1o+Fp9S42L39SyOq5mlmvMr6RYAcGZQzlCiwdS8Zy1QqKyAaHuczwND75myYp258pe82r7llr8wzMCo2lyRaruABQAHH+DElfAUGa3EbbdQRJYfkahC9CNPRxUFUiauMCUVMdRzlE7IJUi+CIQFts8OSDV73I++IwqiGQq+JmByyhtuCdgNMM0RQzjiAoXJIVYQRf4dQDgo/E6cwDKx9yHBt9spAs0xqKgCrwR3YFs68e4hpvWB96h9E+cQiCEwU3/qZTDxcbFkPcuDJbR1CqIkQxmDSoZaiwesxq6z+lL2d8ERc7WPRuk6lVHpMk9qg7OSIjYWPzf+FwmWRxL8ZNlz27mubgnGLnlHLKWujhO4rbmXmMrRNBuTPTAuVSmAhDmiYxa+p5TB2kKiFug9ECd2G8+4HPA4u6iJB2Ux4HeJQEUoU4xxGBkckAtymY7YUgKZV4lYBdXTn1KBKQoDlrZ/7BG4PCxBN3XluEygTLbMK3PcE5E2xKSzTZxGZ/gkCjFjyQW4JytuGuLooIpezCEEVfgiuU2v/OT/AA1L+bqUDWMOImCx+pTSKuJa9V4g5qEoWLk8QVMTdDB/yTDTom3w/uK9kH6grtgtotwl8IOg8ipms+Bps3A6rfPUbHq8NVD4B8HCaaXZjjxvkV94iJuuL/urqAIwrKbg2l/EioU10OC/MqCFsaXuIBTPPmBIOWDOncCKN/pFDogE1FWVKnl8DDHJpLGc6mzp5/yQazLdywIWzpiCvkxGNdXy9QMULi8xxS10OGIoFSmh1LvphODol/xzO4VC6H1GqyJAvAzw+EMQECNWagkwSqkbOYS49xjP2dkFtsTFRuNygOtSiglSIPDHC0ojblzAuOTGcM8Q60uy9scJ6p/bDgGZfmMsXmEWGYkUzHw+n4v4WcIy51H3M2XxCo9wbKX8RFBYyhtRPNBfdeILEYUq3ctxpAQOeKWFbBg5qrgqbW7Rq6I1y5I6sHmYInGnmUZu7gZeDMLWyEKd4o45+MCnyQQcxxB5dMDQnyOIWlF5DUPOEejGrKDTKVG6V7mPA2C5rHDGz3AYhHwjFCUQLGDDGJT8VauHy8/Fxbipxljnf4i/ibQr9EGBoUjo6PbwjQF+3qVFFKAy8FEfyOHlG6W/1HjA8u5qJWaN/ofuPTThMH22K9HQqPY5lphH7YjuANS+pZbqDZ5Z+5yNkrMNFNn8QpyfDp41EQNkMhzK3ncVaaEww4i4swnslpieINMAbeGb6bhwQoWrfMRrYDbm4+MfCPh8Lj8LLIcRMQi+Fh4lEsbHmUEy+CIJXEVbl5l8FvYeSKCGIS8y/PMN9zl4tK+oXTW+A5+1h0S0IvoP8KjNEuiDdhofmNVBnAXjU+ge4hjqZ/2DyYZZiOEOlxBTFqhuZ6tp77lC4IAgo45iUXKotti4mXaf5hC1A1Z+Jej3OC39xZBko6G5hGsqoqaupc1D1MVNp0Zidnwt/hu+KmN5UmOJXxbt1+T4Yx2iztMVFfRHIn2eagTYFgnAGv8A4sRIuML30eHDAd/OgOvByvqyUQlhjdczWzxFT5IZL7lgGzUTbhUau9BDcGwavzERRwkIV2YZQziR8MSqeA6iWVkhsIPQ5PqDVvFbuYmmlWO4DE4PzBEtC8FxlvTHS1ByOrzC3H5PhIhgj8bilrs6ioWFkYsymCwYFtJinF10++v/AIDiyLDX9DP6lNGvcfwhgms/rh+KbzFYVwnAcjLbrYiju8DSd+IuIVAFObdyl1ms/UR6YQUnBGBug3cqBHiELk6adeDM7w7+C2eYF2I+oB/mVLHPiJwqxtv8wa0EUOHuLZMS3qFjZW5X+Y6WrbtZoTybJ+psg8i/5hWu6XXB6i2gR5g+D8EuExl7dR1GLECraeM/2B+hhQXAKANAf5tVFTF5OPHP4dxrWUIby7ftlZAVdB+GUIBuQ74Vp9jEPOJeFbffeTzqGvEQsDpHkhD3qzSYPbT/AOQq+g0upH7Irlhe/E0LLxXMUlxNG2UUHnlisOUWKusR3z9wICxrJggxNR2RhyzKOLm4XcXwHzFOJk2zEfhufco7i+SHJwzEaf5iiy5cRCUmRgib0On4LCCCErNWF6UfT/nZHWndxT9Bp7Sb3Aygsr6Py0QlYsRl7OeDx0RzCHVfW1/lBIdyngJz05z3xH2adtdt+B+nmLYobBwB+Q9J8XIsqaZnx/IoY9n7lXkeXf4lVl7Ms4r8QrvAdsWb8DKPwB5yi+V4ME8Shp5msxh8vjZF8BiOUYu/nUEcwhUwzzQhYOJkTjfDwxGYDk7zTkH6D7/+GSyovSBr1DKF4W5W/wCCN1fy3VuA8BQeozAavEMaLHINiemAwzCM6z6UH6IiqDhpCn9/Avro3N+yn3KQHmSgtQO2XR6mcsgHvJjf1i4i1Fi/GvgBWY/AsuX8LAxfWSO7qr4/xuKDBlwZuZAcF7YssnPDe/r/AD5UVlsnHlLRMFEwf6aDEL4g+0v8i/UY3RzCLEeUuk4SKi2tkxlbzHM9AWvqHDE7dvJ5F+mEobFeMIPxfwVFsLsSoWQt3LlP6mED5fhQmUW/8fQMSyWKj8Beojv8S6gF232SPC3DVdSllR+CHwQZcucEIZgwpGOsQtrnTEx6Zid6V/gYI6/wUCqAcsaxqa3GjyBrwt5gX8DzGOrK0m2JNZo79bUynTj2RfIMCtC31bY5rhD/AMOYR8xTrND4DAEF1SWtuNfQ/a/JmFFr3n+4hgs0JpDHbO7fn/O8p2S0vkjH2wQhNAo7ZsBH/k+YtxRqHLfxUd/FQ+SMBYUhDLFnAnGtz32iZ0XkexLtLQss93VHsfcPOdhPzEr2nQg9G38RwNrGGtBQ2VjRcFM4IMtCWbxlhAKNZlglbCPrUbLWr13ug/FzUb4ya7/kfQf4Jz4Hij+pRAsy7t1xExBVKcx+Er/DIQbIAblVCuYgxzAZ0VvOk9xGaNUhr4PipXyfALqHeNDOJdj8pZy8wsWJ6hRbR3UDa8dy+DeYTu27H2Gn7lzNQDenGG3c6Z6UJ+zLBmT8QefA/VxxjmE3Zv8A3L+Y8M9Jv2x7mUXKzyAysr/BoKY3QFsYFRK5Ff7lMSiUC1o1GoajQYx3KFeaWeoNQ8fD8guAnfA4JtsYTbOZZwu7cEFPI6FMBup4gCdwvBh2in0ioELG9FyqG29NvB/biMwijmskqVAiu4BFxjceRt46nMsihglBLD8wA+FJQwMhA/l/Yepu98n3F7PJGgp/5HZ5gRboaCo7EyMx8ud8i3dEpea8sW/gpBaaD19RsH6gC36tPMMsAAFAdf5Hfcv/ANMFv1CUawemIC0uXI6f1Fk8fkRcpVOdVKkm/wDBXeIAYJWfamX6gCVy3Z4RTU2bePxE5r3hxB4NxbdUSgQC7MBK2EDS4uuYYQrwERRxMLK4t8xGcad8SeIo8MDp+0uFAGCupUVhEoIWXCANNeYktwS9XcpDZniJQerjlVjyQ/pAXkMLfSvtFjRxKeTkfUyxQj3PR/IuCd1gI3Rpx4hOHmZqPs4JgFVwaCDxah6YWbOUwWw90P4/+Btg4nZlL/i1BIjK/r1F4DDPpX8MsByt/URLDTIfHJGUdDqHN4WJ6QIc0clqI8P6PU3EbtVNcZjW6dlG/wDyB2r/AMuHWM1qOMwuUh/pGQ0+mV/7uXjgBv8Ayh7rFqWlL1KlyLyrbG3LBOoBuI0LiKR2TP8ADL93FvcKFMy+ByaZTrT0LP12j4XqC2BYGxO/g0i0bh8A1n9ZTqIwRiHbJxewYiI6eG6Yng3DJqtxqqDrvq64N1NYM+FMF5Bj3f8AmheW23MHo2+Cb0w2KtfzNvsw+5hnWv8AaICH9T7jnPjggo6HmWwqv5IYZlrq8Snp6mv/AGAAAoOCX8OYQ2E+wgIljoY9MGoTLw5/cAU1dJ0wnIU+0YfbAFnkOpYrnN6HqIkVYFzsliAWxnOHggGgB4msemAIPVSmYtS/aVWJVrH0TEvlGPxCnLTAnDP7fXXwpIBhLYjhIxWlAW+GE9EIBVyND2sPwy7y8ep0Oh4B/n3tMN0Byug5jjHt+zue9i/WiBR8a9QEsAux0wzjpNcRxXXvmZXKs52KtBV4JQInptlYg8R38HuD8lN4UfxCtR4X+I4Q5EZuLJhDX9hNjUAdwLlsAmaYCKS+3mBc0m5RzzEoJhwxkfGnsgoWC+J1jRj9Ah9NHLr8TjGJi4ejbEMnEKn2st8CIFRo7D/99wHgBAOxMJ/8TJCnffXN70csurTbeQ5O+OIjBnGalAop+4ItzLNru9ZuO7gBKAPK8+iE8nK2wfhzLl9Qz8dTGMMT2lYisEmvY7Znvsfh3DSyyRVXXmAoChY1/wB1DVzGT+0iCUxTQMK1EgPdogGjUwboI2iLngROpO7i2rDcsTFnvl7P1+JgoErm+DFe6hXhsAHhMP8AisrKwI/cP0QjTjGPO5909RJWXlKdHAHRiW3GLaHqFqoeCKXdeosB7RWAKoWU1Ha6Pr4qPwlyvg+LmJcU3wBavEp7Y7OuydkZpFhZZuuIFYCBEoLavcwJkdPiJjtaDmPjLymtdNfFnRyEuU6fDKmIDo5YW/Sc+4VdjPE1HEdA8syrhyMt6LdoX2aZXfll+0pmCJKVyPqawqMDI/cvAPsQB6wubCfoR9uY2NRTfmE5in6lHld8QFcrD5gVGgeYNNmEhGtMe0uXLly8y44h8DLgnE62PJHYlDAXMhgdcwygCBDIAVdBuaBPWNjDcJbwB3z/AOQ2MqzyTJHWHcqBR3mx+Bfgye5aPIn6nADytRi5OWZsM5jH4YqW2fxCuS636leTYJHHTGD4eJRbWP5wbBwe3DBdhxy5qG+EepZiVZfuWZYAgZgKqo6iUfzKNXi/2lzb4XLgzcuE8ypUs3K8UCUG4wFm2lSvARqtPiZaVCx+GAAbNVhjOE0myXCq6nBgBDpIRck7WXLmPuzwzIxFly4vwzcSI9Qk8M0CxmAWLUXniZZKOtv+pvBwzzGgE0xAAOiAQtCMjBmJWEjMCeJni8fsly4MuXBlwhCJcokrsREhut8ENVBMlP7nAuKOYBrWhdjNgV+UwJTtuIgGgT+5rBqZgG3QMYj3GF/iASxsZc1hJE2oama+GXcuXBi/Fx0q/EVVNDTLZ5NsrqiP2QO2TzxDK3K8wL1KfPwEMQKzmNoxWLi8I2dkIksSyDBgwZcIQYQfgw6Z5GNtEV3Xc9DF4PcNCVlW4Mwndop6hLkpijKlrscbX77lmaLw/wDblytUnD4gmYwg/sVMMp/2COyr/SCEuK0jswdkDAqZxH5BAwVzbyzNFoBlD4I5oGh0iUT4gJCWECG3WTkjPGIgTigH7lG4dBF0sKEOgDKwCEwA4XJ6RLPuObancEZ9ImQ6ANsQUzTmgplHSOScXLqLTM8Bc4zZQSIAagS9CDMaklqR0BlhHRd4D5ePuDmE8Qgy4QiAoLq7I5QYhC2DYO0XZ/uAkT2ZfErPRGKo7OX/ANlc59X/AFLOmOR4hhyXx2Umlmc6uLaULloCea/E/TN9XjD6vUYjhphxdujYX1H4gHMK9yvcr3K9zHbA6fUzuX3eEr3K9yvc8rzzEwK1HTGUusn4S31K9/mIv5oaBtPu0XmZkv8AEExqkV7gV2V4wDJgoBcRxHiDGWrUfzNVCSez7Ev3MN0bKWIUMMbtaU4KlKHtdAHES6cZjTLcjdBUX4MfUFgwh8HwyBVSlY8wtabeBF/3K4uMyIanh6ggs1KNMa9O4UUMl6YtK5q8JG/zBRCoGgI95xCMUTsYPH3ARlpVJNh/wtKtZE61HDZYhCFK0nWI45z/AJ3O4MVXwtjBJ1hVbEn/AHf9zfRJR7Fjp9T/AJXSMwgBi+jBf8v7g/8Ay/uV54q2q6tgSoEYOfUehl4aplD8B+40Wer0AfZLfaG9pms7wPLk+4HivHXwYQSgdeXzn+Q+li6ltkDSfmX6m2GVkhxMB2fY/T4BcDMmn36J+iOTOEaZw0hqlFijxdHdxeznrUbV8q/AnEJYw+HxGTk/iKWvChpLadmGMcDTpAcUdj0xUou8dmATJWu/EDg3CjYnUCfQmEKw52D5qckHAy+0ZXqL7pH0END7uEsxxlHkfyr4pjTxPAEUf8Hr5EH1DR/9VjPAQhfJalQHazCluEF0LX4Qh/R2ZcJHA2hgUMF0Zf0GFlGbABQfRFFOcMaQ8JeCbEG0iWM4UKSi9aPVHyI0TeC+5Ew+kRiMoNoY/pFP5g5DAKXbwQkA8mybesehDcQCb0PyB6D4voF6v9oQQIMfN5+CW04S0HqUWXIdwDXFU+v/ACIFqEZWOyVplpYL/wCO5+UcRauMqi6Q8eTw4hrVQp96bPqpqar8pH6G43JAgPSOyPyPBsBonosTw1xKNVHlvxFeEJf9XqMYE7ZWGup/3usZAtWAFKbGYJqr3KEDWWoUSFitpWklY7uZBrc+BT6p9sc7mlWE0Zxd/UNa3vJ+oVp0DDiIcj8TLFQnbX6p+ZUE4doWx8nAbfdv2IbFtTxmD7L+0RtrxhtTfdsVCMdgCfgt+iWQu27e3xfXrbHpMggQQh38hiU6BywagzyuqjQEWt1MJMGz8gitgGneOvEMQUVVYCG0LzH/ANCAUfsQIfbUGqcO9cxFv3VYN+twIdgKvCq1XfEzMyy6AK+c3NVIXORUH7R/EwhsDqAjUOVgoof93qVBsqDXU/4PWNkDkCxRSdi5GBBSVR/cA+fUVShVwHbDMLG7/jFr0RQ2k8h+YJwkJcfH9Kv63K3VZ4SmYRh2iIWopBETyOYt5hTxB+c+mfbDJAKPG2vLCQmm2RVvqj6MdnPmbg3N1TUzB0+SCGofKhlQCXJ/oH+5YOv0Sg6auxGioGm3fuAALqWaqVwA6l/ywQ1GX2eqtCyui5T3tWuUUngj9s9q/shqGOHM/ghSoy+V0Np6I6blYuxflVXyx01FRLODgYgH+kZB/wA1AQlcBVlkw/5cYfeKQQ6LIv4f+dT/AKT+ok/IkN76Jehkgs2g+6IoFqUbYqs20refYX9w/wDURETJjAc/Ys+4U0ouUWTZcDCgEPs2fmLjgLlLEgwo+o8YlLwDQ+D8hB+dzaA/v6igbTcJbX3cS2AtQVXwbSb2B/JHasFkIS7mEX/szE6fSNSlhpargIFHx3q/BzBJMCnsRQOK+GZcHGJz3Lixwg1ddpL7NP4hdENWLX0EtBJVCn5uc2kFR4NB6hSN/qIjAGKIJwGZns9Xt1o9sSBdJDbLLSyCmLGU7rqELQ48lDcUSgJQCwJJNNYNRZG70iCB2RIVQoBtYYATQBsMGJmqqLCU6sQCCZOGEkgmnhC0WplO+W+BLEDpY9gJS1FjnzHLE6ie44QF22jEGEPtYP1MXW7pRf3DdYfUsvNEWC20eJplk9CXgcLLHj4XiYc+3UJXmdHLLW1etsC0Nq1GwQpeG68QCtjFObjxfQupREy/RKxdXQOWYpldZRy4rgqOYg3LvV/UGir/ADAdEeAY8VLhI3HlgBGnbtldwvA3BLge20MGFsaSxhIvQSEG2uFwkC6AisAavxMss8G4Pyg7ieV+5gwPPKNpKd1/JAAjY5H44NpCquyoLoQtpJyQkLpcNwqUnpUEqyx6Yplk2RbmsxEJSNjEkxmVw+IrKTvKzX8W9wdADUGSNubK0qHLD0UBwdS6LfR/EwMxgDiCkQAth3x8HbUDMwcbzGmauE2g+eIwCUbXUbVq4WgYhG5cFIlickdq4fGL4kqCSCKBbgJhaXcI1WXc8ohUvvRALiFYFVghoNZzADuqyZQHQ68S6dFzXDkvMGjtZdOIKFCy6HUd45jdGm5fW3ZrcMKRvhMw7QAOKixFEzKgomCHdqnFltC3/RMKxWcrlQpYcQOMDYR8jHlOZYIWLqLioYg4uJyb6gmFq5uAhGLbxLU2l1czthOGY604DUCAlhKm6gmFzqweoihnDHNdS6zpi6hoNA0FEJPCekL8q7OJgnILiNtlqVJABL4LxBKDY5hUqGBfvqXOJj9MuZTeXuYIvixqbDwB1BFiNYepS5jhsbdAbgYsMsLqWRXFUq4GQxbBJScFkeNbwwfiaZHbOyyKcGhmFhf5S1hqGSEOXU8pYoGfHcUwFcNOmO2i4alquqHRFY07DnqE+om2BPKAzeAlzGDwFtuPDCkIIIIIGYgUxaYsYckSMwCrdw6Wyys3GdgDthsm+e4gNtMILhYh6gL4uoMS3q1tOFgiEhfqMsoG11Myqpyx22IxVlYp1KDccBvbEWzZWFlRWhJ1qJLIDi5gXYdSsLxF4l8InQaiBYDWNxopFZQaIFoF28RsfsOURUWPYiHKo0Fxt7ZXKwzqL48TIfmCyqBCKGnmnUMOziuYrIBcU6+AQht4YvZxLOUlWMShiP2MQQ/0RKxNLqnb/qHaUOHUrEBkW7mIV6HmG02u2AbZ8GoRXCuIzcxudQNflN5WHgZZcbtf6lggM87gK2283K2xXNsQzN1qNxaqxjbGa0DiGwU5tiVUBerdSlyKeeJgjFF6Z7WiYH+QRYXdYgeTNprr4RhuVYp1KKL9wWXuCGvgIqZEGrZTAOgmLjpEHWPcwhFtuVZCj3lfySxofaUFCjqsRA4aFa/9mweXWj+o6fxEVX66NI6W9aJW3EqqnITkMeYjQPbeGCtwOnE2LPaRxhqXXBCrEdxJXXMZei4CdvcUrS5eEG0elzLRTwdy/gV1MneZkou2g4fMwgsNh5mNa4RqIcx8DB8jTczEealVLy4QQEZ0SrBmU2TEIIIIBlpxL9S/yIsVVZRjGCHTuVN0FFb/API+GJ3LZmKJVoyZgVIu2aJcFhMdbiVq3iGt0eIEVj7S7YWQRG1+ppo+4CpcXEHSKDQPqI4cM4ghY/EXhtv9wVVvxkwBWO3P2zCfgP8AaDYJ455lGTOGFvfxUqVLlPM8wyEsZyQIRSEaLoJpX7lrVBQIEeU2v1MHj3BaAOkiEGyy2GVKl5wRChKsa+AXCANygKtxFL6VKqAwYFnIwFcq/uEW06bY4MjPtEsRPcsCBXG5oMyaL9RaFQMGvo3UuuvsjsYAbiSAzoDmE25FVP4lhXYLKZbUYPHmCdOydH+5huLLfPuL2lnwQPioywizXDBK9OGBcuQlSrt5ifA4lmPLYOLZhCifcx4kiVF1zO0rojXVNUVqM+a8wKzGcES3s6CLoL4dEvSWZ6qO2LYM9u49QfuVgcL4ZaWbJQwBiKaAeWXC2Zdht5OYCoGVj7sJJzoVOzWv/ZeAowrzMBkKV/DLSNDPyuPqINBqnHU4LEMcns/wth2lnwyxNk5JaN/YShlzEpiSoEoiMO46Fni/4RLnlTKygV6wGf7jPUkDzmpgUzZJ9SuB6OCWi7o4JrX3Mzk8wlwWmAsw20QNAH4i7UqZ6mZsAvuKUuMRC26+1X7gI1TJsw4ai0IqirQ6hI0lMwXGy58xVylr3dQNbkN8eJTKlYhaVKlPxmCG8s0mONQ1KrJ5TnOMxplFLeSo2x0vZKlQGDbKCyAi5gub8yyhbRQEvFgMQRL9ozcTQ9QBACgncUxh4jqgrN7J6JmAMS0roi2ioUKIcsJXHEpsIIpnh44fhgO9xlHjmKRoVrh+5/OQx9PMAYEcGOWKXKbRu3WPqVZl4vfD8TZeQSx9zE2Dg19TYErYWLBY9sCihupVkrHwNxgLqacxb+MgwaRcALP3KGzBJlblgdJs4eKlImtPImkHnBAf8JVsF3zKdAYUp+7i2ppsuGK97WCEtZUEuYYqMQYAVtityU9whqeOYHogjlubS59VADVQTMuZmOZkNxAFopPEbYHLshXYbit3DuBjPEARDaUq6XXEsxDi1w/cNlLVLoeIZMuvt6+DLRM/tCq/HiVAYc9XuNWi6lU1CG5WZRuXqjHzXxU1NIysxrxADemNAlbuuYkXXJuEVdB5jDnffifnHGDEQBbXURKMEsQVUXoil7WL4PIwyxflAC+6JvNwp7jFvCRM4l9Ez4V+UQJGW50kMg6vUwECk6jCM1x3C4JobsfTuJVIcdPmX5iqtVe2U9RbBDkGIUYdW9xm95FgtqZtzmVWVkd4m04gf4XKkqwlxxbEoVp/EpJkk4cSyx9TAszFcTaNvRNhg6ilXdvBD/8ARTSo0tXAcArxKKBKRnobhFmjkx9vMIjsXDRLpdTNXMo53DddQXaruUmAGUBZHY9T0TLsjURJSuxdF1mW8/I+81B3B75hxLeCI2g+tyiWB6bgUAqN00x3GWEDxfUSC0JkFtm0SVj/ABuXPDPMu4rqXh/USqc+ZeALVTAYP3HVCuiLt/SFQAeIymRlNACAmh4OYq5avDf/AFEqATfn28wDiq5e68QhuBbHn/2WEqbLcMLZiLlgA3s9x1dTV5JuNQvp/Us7xwibGJGnPLqZwOTqWW7WbeWFCLRCsyaKoJZVvJuXJ5BqENbrMrhAOniF58XPIMS+oqtfClRjLlxYsWYTkmHwzhjcTX5MpW1ti43/AHsrKHfLMmgWJajUUa5FwjW/sj0cxBFNZyf+JlY2Npx/uKoJxRYeycQ7vKvZxBWtkeHIc9/UYwL0Dhl3GjqUE408x6RDU8dxyQ9FpVfMSwYM2xDD4Z3M0FpN9RN03Cho6iFUWsEGsbIWIWDDBn/ZBF5rr3FGi15ihLA8RuxqX+BvAfXcbaxxwPxEfUCdjBEjF+FxZco3jmXSZKiZS7Y5hR2zKPZFdGCVGYkOX2Se/BK9se1r8xfozVA9BuWTtuqgJcRKLcHn7hDVy74cj+IEg3s2WPLofEtAuS1scWHjqZc24pteiXDCALxf/wCRpl1MlmitwJnKEAAKBRGIsXB4ZttH7gaCWKNEFFzFJWyAXA29wbLd56iMghLQdldxsAMV2+ZUKLybIzCx2MyW77gdQgaC2UP5iq1rBoehEjd8A7YutZE7Dn4r4H4Fly5cVo8aYDM2T/E3qr9QRtAgBQk8lwBRSfunKOpt9rN/kljCJkjAejiaUKCNdHw8SoBlC6Gk8QFXNLLLwuEiKk1AFxb4f5mV6DfePHc0OHLgHg4meXzPH/suUqx2dQOMFC6o4lUC7Mrp3OUBupcEd4juDXwFswoFC8yxqr4jbCu7mcaNR7CJ1Bt5Yth5Mu4Aah2+DDwyxAgLCjxc7kdg/wB42MPL9PUYv6vnLly5cBKC5y5eI9gKugnKJ4RlgniWgGrUsj5FgFrV1Z+I49sSA1mbR5efUG1MwC+jX4/MKysB2v34i6S2i4p4/iO0bY4U/YS4WJGaRk7ZgytbAf8AGCCWdDj/AF9SlBAZQiUR7pY7XrEDF2VG30ICKgceG2LlxlH5tddEY76JUqXV+cvcaoU4gjN47hpZCMQBWIPL1BEG2UQAlSoocFb/AMQTZ75VfUqW5mAJpmNuVatr4Vgy5d4JlMPENoKlWv8AlYBVHa7YJBshUw09wPdYO4FCTvGPXb6mBOp5DwaEqNMkxHt3KiEadaswwowrORpPqEuewvbBekyBMt9jF0cNtiyrP9SiCGSgX1z7ceIQPwXl9sEAvOaljt+5cBasRZtroeGchNb4IylUWK6owL5YYJSzlCx9Qio278TPQZSVKhKkqwaj7NM0ohh2Xbb4Q3WmCUAQ26OzURs9jBOLGM1T4hXRuVnEJt7gLZefy+g8Z8Q0O14+QWLgg5niCcL9x2sHK1DDr5Yr0la39sRAOTGE0M0cezomcC3F1n8wJRWBPwDRMS6/sHmLmMhrgN+zECotZI6cr+ZfyOqlht5yNwLPa2WjjWgul/UJLQcDfl6hOSKwdHtz7issNEMDzOX1FjSJww7jmvz8UG2rynsjNeAERnCtILz96mW15nvmVNCPTiZapfMS4VeoqAq6A3BlKTfPVdxZcmhs/wBRAltuoRU/Gj3AfqGn+5RRgNEVwwhWVDGQGyB0KG33UTcjquK6hALp/XiA4XKbX+0/Edtsv+BbiwrjRuBk5ZloLY7EP0BKF8MNHRpXVQ4zejGapEBh/EugpBgi+VreYxIq8djk8fUC5ZsPAZfu5UnY7kcAvnmItQlYVSk4HrqBjUO07RdDT/cbTuBVB40/P7mI7NT7Jf6AjhsgXRf1CLB4KiRBZ6Jc8jPOoEYnNkStIopbDGgrHFYGImFzMA5ZQKjEJ/CCgUsIbsMyqjOb04/18rKuZUAWzARiB57X1CgK9mXysYAU4MrBxfMZ+3iDRnDClXxLym+41QzLzRA8AUeNL+CEhdtZJ43FNRKlpg0f7iPMtjCx7JwS/P4wBLqXTEQVaEa611UAGy+S5UPCoMkA0EqXQA5vLx9xAbbL4c/p/UeYyICU79S0nx/OsXxVSi0BqEGrcjx+oOyhYOP9ftlQcdBLgP8AaZJAXijcKgl7yQo2S7jaghmU8kYmhbAPmPNkV9l3+RmwtSj/ADAwbRSki2RoRAHmKVgBnIYuEqXeHviKFHZhg78yypMiKHzHcH4Nf8bYq3oS1hB7hMvolEqvb2w30SIptpgYXqKyWyIpxDka+EXB+ojhequ8O6rEJHKW4C0W66viPkvLXDVAdN6TzP/Z", background: "data:image/jpeg;base64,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" },
    store: { capsule: "data:image/jpeg;base64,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", background: "data:image/jpeg;base64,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Le9rpqN+8OqVWJo78j53I22oJa6ICoAAAAAABRD6wL/8NP8AjvZi8ltfDfsmkx5BGNlN2qjIPxk9dNNNBBBRxxxx7/PLHBUYswamG6T/AH/5S3Q/agksgA0AcIQUYEbTUQgKAAAAAAAEEPvAlqww/wCtf1A5tmEVIfQCcCjZ3xMfqFwiaIMNPP8A99tNNJBBM46N/BQZxFpxxhhBh4VQwywCCCCCCCCCCCCCCS+8IAiDDDDDDDDL/wDzkohjvogEGl70UUQRc7H1+oPa83m6tPYJPbff8883/wDM8sPPHAPIEDz6IIIIIIIIIIIIIIIIIIIIIIIIIIIIJL7wBDGEEEUFX33uIII77777z7zzxz0pj7Y4SaeigRTz7zz77wwww0AEGH33kEUgALLIATyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIILbywAAAADUkHX30kMILLb777777777777444777777777777777KIIIN33kEXkEAAABzzoIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIILbywAAAADUEFH328MIIJLb77777777777777777777777777oIIIN/33EE3kAAAABTzoIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIILbCIIIYobq44nH300MIILLb7777777777777777777777IIIIM/33kEF2EADs4ID7oIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKS21mHMF031oFH3300EAAABDDTzzzzzzzzzzzzzjCAAAAEEd333EEV0EAAAPBSzoIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK57LDX0gww4w0AEAgww4448IIII44544IJLbrb777757764UggoQ0AEFHHHEE02oIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJCLzYi+qSO5jECRuQbNf0UrdRxZ1s4OK1IGGX1jT7+BaI1a/eBIeCsKa6Qqb90REEIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKI3yF38+Y6qEA+8SKn+L3IE/ajTxnk6ja7yNGIk92U9FYXTs4XKMzRylEDBSK0xYEIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIL6BAaEMRjtXLs1tH7VwdtmK84xDvQw/L4iIoea1xKAPhwzp6/wBbsJ70mNdRbPs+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" },
};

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
// A sound the plugin plays for its own screens (the home isn't Steam's, so Steam makes no sound there):
// one of the calm ones above, through the same output. Silent when Steam's "UI sounds" is off, or when
// the sound player wasn't found.
function playUi(name) {
    if (!manager || isUnloaded() || !uiSoundsEnabled())
        return;
    safe(() => stamp(name) && play(name), null);
}
// The two sounds the plugin plays itself: heard twice within a moment (ours and Steam's own, when both
// fire for one action) they play once. Other sounds, the menu ticks above all, are never held back.
const ONCE = new Set(["deck_ui_into_game_detail", "deck_ui_tab_transition_01"]);
const lastAt = new Map();
function stamp(name) {
    if (!ONCE.has(name))
        return true;
    const now = Date.now();
    const fresh = now - (lastAt.get(name) ?? 0) > 150;
    if (fresh)
        lastAt.set(name, now);
    return fresh;
}
// Steam's own "UI sounds" switch: when it is off we leave every call to Steam untouched.
const uiSoundsEnabled = () => safe(() => settingsStore.m_ClientSettings.enable_ui_sounds !== false, true);
// What a repeated sound hands back instead of playing again.
const STUB = (url) => (SPECS[nameOf(url) ?? ""] ? { url, StopPlayback() { } } : null);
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
                const handle = name ? (stamp(name) ? play(name) : STUB(url)) : null; // null when we have no sound of that name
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

const NAME_BATCH = 10; // names are looked up one game at a time, this many at once
const NAMES = "vistazo:deal-names"; // names found so far: a game's name does not change, so it is asked once
const CHUNK = 100; // apps per price request
const MAX_CHUNKS = 10;
const TIMEOUT_MS = 10000;
const FRESH_MS = 5 * 60 * 1000; // a check newer than this is not repeated
const SAVED = "vistazo:deals"; // the last good answer, kept across restarts
const LOADING = { status: "loading", deals: [], count: 0 };
// The last good answer, from this session or the one before: the store tab shows it at once, and a
// new check only replaces it when that one succeeds.
let last = safe(() => {
    const v = JSON.parse(localStorage.getItem(SAVED) ?? "null");
    return v && v.state?.status === "ready" && Array.isArray(v.state.deals) ? { at: Number(v.at) || 0, state: v.state } : null;
}, null);
let pending = null;
const names = safe(() => JSON.parse(localStorage.getItem(NAMES) ?? "{}") ?? {}, {});
// The signed-in user's 64-bit Steam id.
const steamId = () => safe(() => {
    const id = window.App?.m_CurrentUser?.strSteamID;
    return typeof id === "string" && /^\d+$/.test(id) ? id : null;
}, null);
async function getJson(url) {
    const timeout = new Promise((_, no) => setTimeout(() => no(new Error("timeout")), TIMEOUT_MS));
    const res = await Promise.race([fetchNoCors(url), timeout]);
    if (res.status !== 200)
        throw new Error(`http ${res.status}`);
    return Promise.race([res.json(), timeout]);
}
async function lookup(id) {
    const raw = await getJson(`https://api.steampowered.com/IWishlistService/GetWishlist/v1/?steamid=${encodeURIComponent(id)}`);
    const items = raw?.response?.items;
    if (!Array.isArray(items))
        throw new Error("no wishlist in the answer");
    const ids = items.map((i) => Number(i?.appid)).filter((n) => Number.isInteger(n) && n > 0);
    if (!ids.length)
        return { status: "ready", deals: [], count: 0 };
    // Steam answers a multi-app request only for the price filter, so price them all (the requests go out
    // together), then name the ones on sale that have no name saved yet.
    const found = [];
    const starts = [];
    for (let i = 0; i < ids.length && starts.length < MAX_CHUNKS; i += CHUNK)
        starts.push(i);
    const results = await Promise.allSettled(starts.map((i) => getJson(`https://store.steampowered.com/api/appdetails?appids=${ids.slice(i, i + CHUNK).join(",")}&filters=price_overview`)));
    let failed = 0;
    for (const r of results) {
        if (r.status === "rejected") {
            failed++;
            continue;
        }
        for (const [key, entry] of Object.entries(r.value ?? {})) {
            const p = entry?.success === true && entry.data && !Array.isArray(entry.data) ? entry.data.price_overview : null;
            if (p && Number(p.discount_percent) > 0)
                found.push({ appid: Number(key), percent: Number(p.discount_percent), price: String(p.final_formatted ?? "") });
        }
    }
    if (failed === starts.length)
        throw new Error("prices unavailable");
    // Every wishlist game on sale, the deepest discount first.
    const top = found.sort((a, b) => b.percent - a.percent);
    const unnamed = top.filter((d) => !names[d.appid]);
    for (let i = 0; i < unnamed.length; i += NAME_BATCH) {
        await Promise.all(unnamed.slice(i, i + NAME_BATCH).map(async (d) => {
            try {
                const info = await getJson(`https://store.steampowered.com/api/appdetails?appids=${d.appid}&filters=basic`);
                const name = info?.[String(d.appid)]?.data?.name;
                if (typeof name === "string" && name)
                    names[d.appid] = name;
            }
            catch {
                /* left without a name: it is left out this time and asked again the next */
            }
        }));
    }
    if (unnamed.length)
        safe(() => localStorage.setItem(NAMES, JSON.stringify(names)), undefined);
    const named = top.map((d) => (names[d.appid] ? { ...d, name: names[d.appid] } : null));
    return { status: "ready", deals: named.filter((d) => d !== null), count: ids.length };
}
// What is known now: the last good answer, however old, otherwise "loading".
const dealsNow = () => last?.state ?? LOADING;
// Checks the store (not again within a few minutes) and answers with the newest good list. A check that
// fails keeps the list already there; only with none to show does the failure reach the screen.
function loadDeals() {
    if (last && Date.now() - last.at < FRESH_MS)
        return Promise.resolve(last.state);
    const id = steamId();
    if (!id)
        return Promise.resolve(last?.state ?? { ...LOADING, status: "error", reason: "no Steam account found" });
    pending ?? (pending = lookup(id)
        .then((state) => {
        last = { at: Date.now(), state };
        safe(() => localStorage.setItem(SAVED, JSON.stringify(last)), undefined);
        return state;
    })
        .catch((e) => last?.state ?? { ...LOADING, status: "error", reason: String(e?.message ?? e).slice(0, 60) })
        .finally(() => (pending = null)));
    return pending;
}

function formatSize(bytes) {
    if (!bytes)
        return null;
    const gb = bytes / 1024 ** 3;
    if (gb >= 1)
        return `${num(gb, 1)} GB`;
    return `${num(Math.round(bytes / 1024 ** 2))} MB`;
}
const overviewOf = (appid) => safe(() => appStore.GetAppOverviewByAppID(appid), null);
const openWorkshop = (appid) => DFL.Navigation.NavigateToSteamWeb(`https://steamcommunity.com/app/${appid}/workshop/`);
// Steam says it for sure once it has read the game's details, which it does on its page; before
// that (on the home) the store's own category for it is all there is.
const WORKSHOP_CATEGORY = 30;
function hasWorkshop(appid) {
    const known = safe(() => appDetailsStore.GetAppDetails(appid)?.bWorkshopVisible, undefined);
    if (typeof known === "boolean")
        return known;
    return safe(() => !!overviewOf(appid).store_category.includes(WORKSHOP_CATEGORY), false);
}
// On this machine, not on another one Steam could stream it from.
const isInstalled = (appid) => safe(() => !!overviewOf(appid).local_per_client_data?.installed, false);
// Nor one that is running, or that family settings block: Steam does not offer it there either.
const canUninstall = (appid) => isInstalled(appid) && !runningAppIds().has(appid) && !safe(() => !!overviewOf(appid).BIsAppBlocked?.(), false);
// Told when a game asked to be uninstalled from here is really gone.
const watchers = new Set();
function onUninstalled(fn) {
    watchers.add(fn);
    return () => {
        watchers.delete(fn);
    };
}
function waitUntilGone(appid, tries = 120) {
    if (isUnloaded() || tries <= 0)
        return;
    if (isInstalled(appid))
        return void setTimeout(() => waitUntilGone(appid, tries - 1), 500);
    watchers.forEach((fn) => fn());
}
// Asks first, as Steam does; the button already selected is the one that leaves things as they are.
function askUninstall(appid) {
    if (!canUninstall(appid))
        return;
    const o = overviewOf(appid);
    const size = formatSize(Number(o?.size_on_disk ?? 0) || 0);
    DFL.showModal(SP_JSX.jsx(DFL.ConfirmModal, { strTitle: t.uninstallTitle(String(o?.display_name ?? "")), strDescription: t.uninstallBody(size), strOKButtonText: t.uninstall, bDestructiveWarning: true, ...{ focusButton: "secondary" }, onOK: () => {
            // The same call Steam makes from its own dialog: this machine ("0"), already confirmed.
            safe(() => SteamClient.Installs.OpenUninstallWizard([appid], "0", true), undefined);
            waitUntilGone(appid);
        } }));
}

// "Play on GeForce NOW" as the way a game starts from the home screen. A game follows the setting for
// all games (settings), unless it was given its own choice in the Y menu. The launch itself is the
// add-on's own "play" action for that game, so nothing here knows how GeForce NOW is started; with no
// such action (add-on missing, game not carried) the game starts through Steam as always.
const KEY$1 = "vistazo:gfn-games"; // appid -> true (cloud) or false (Steam), only the ones chosen
let chosen = safe(() => JSON.parse(localStorage.getItem(KEY$1) ?? "{}") ?? {}, {});
const listeners$2 = new Set();
const gfn = () => allAddons().find((a) => a.id === "geforcenow");
// Whether this game starts in the cloud: its own choice, else the setting for all games.
const wantsCloud = (appid) => settings().geforceNow && !!gfn() && (chosen[appid] ?? settings().gfnPlay);
// The Y menu's choice for one game; null puts it back to following the setting.
function setCloudGame(appid, on) {
    chosen = { ...chosen };
    if (on === null)
        delete chosen[appid];
    else
        chosen[appid] = on;
    safe(() => localStorage.setItem(KEY$1, JSON.stringify(chosen)), undefined);
    listeners$2.forEach((fn) => fn());
}
// Re-renders when a choice changes.
function useCloudPlay() {
    const [n, set] = SP_REACT.useState(0);
    SP_REACT.useEffect(() => {
        const fn = () => set((x) => x + 1);
        listeners$2.add(fn);
        return () => void listeners$2.delete(fn);
    }, []);
    return n;
}
// Starts the game through the add-on. false: it has nothing to start it with, so the caller uses Steam.
async function playInCloud(appid) {
    try {
        const list = (await gfn()?.actions?.(appid)) ?? [];
        const play = list.find((a) => /play|geforce|gfn|cloud/i.test(`${a.id} ${a.label}`) && typeof a.run === "function");
        if (!play)
            return false;
        await play.run();
        return true;
    }
    catch (e) {
        console.warn("[Vistazo] GeForce NOW play", e);
        return false;
    }
}

const isLink = (id) => id === "library" || id === "store";
// The GeForce NOW add-on's shelves (its games, as entries in Steam), each under an id that cannot be
// taken for a Steam collection's. None while the add-on is off or not installed.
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
    // Shelves the add-on brings, while they have something on them.
    for (const s of addonShelves())
        if (s.apps.length)
            out.push({ id: s.id, label: s.label });
    // Favourites and collections the user made (or a tool such as Steam ROM Manager made for them);
    // Steam's built-in ones (installed, soundtracks, uncategorised…) and Tender's RomM ones are left out.
    for (const c of collections) {
        const id = String(c?.id ?? "");
        if ((id === "favorite" || /^(uc|srm)-/.test(id)) && !isRomm(c))
            out.push({ id, label: String(c.displayName ?? id) });
    }
    return out;
}
// The shelves the home shows: the chosen ones (never none, so L1/R1 and the row always have games to
// stand on), then the library and the store tabs when they are on.
function activeShelves(enabled, tabs) {
    const all = availableShelves();
    const on = all.filter((s) => enabled.includes(s.id));
    const out = on.length ? on : all.slice(0, 1);
    if (tabs.shelfPlatinum)
        out.push({ id: "platinum", label: t.platinumShelf });
    if (tabs.shelfLibrary)
        out.push({ id: "library", label: t.libraryShelf, link: true });
    if (tabs.shelfStore)
        out.push({ id: "store", label: t.storeShelf, link: true });
    return out;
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
// What to play next, from the whole library: installed games first, then the ones started and not
// far in, then the ones never opened, favouring what was played lately. Steam offers no such list,
// so this is worked out from the playtimes and dates the client already has.
const RECOMMENDED = 8;
const MAX_INSTALLED = 5;
function playNext() {
    const now = Date.now() / 1000;
    const installed = new Set((collectionStore.localGamesCollection?.allApps ?? []).map((o) => o.appid));
    const score = (g) => {
        let n = 0;
        if (g.minutes === 0)
            n += 35;
        else if (g.minutes <= 600)
            n += 45;
        else if (g.minutes <= 3000)
            n += 15;
        else
            n -= 20;
        const days = (now - g.lastPlayed) / 86400;
        if (g.lastPlayed && days <= 45)
            n += 20;
        else if (g.lastPlayed && days <= 180)
            n += 10;
        return n;
    };
    // The whole library, best first. Installed games make up at most 5 of the 8, so what you haven't
    // installed gets a place too; if there aren't enough of those, installed ones fill the rest.
    // Only games released in the last 5 years, so old ones don't come up. (If Steam gives no release
    // dates at all, the filter is skipped rather than leaving the shelf empty.)
    const apps = (collectionStore.allGamesCollection?.allApps ?? []).filter((o) => isSteamApp(o) && !collectionStore.BIsHidden?.(o));
    const released = (o) => Number(o.rt_original_release_date || o.rt_steam_release_date || 0);
    const since = now - 5 * 365.25 * 86400;
    const recent = apps.some(released) ? apps.filter((o) => released(o) >= since) : apps;
    const ranked = recent
        .map((o) => toGame(o, true))
        .sort((a, b) => score(b) - score(a) || byRecent(a, b));
    const pick = [];
    let have = 0;
    for (const g of ranked) {
        if (pick.length >= RECOMMENDED)
            break;
        if (installed.has(g.appid)) {
            if (have >= MAX_INSTALLED)
                continue;
            have++;
        }
        pick.push(g);
    }
    for (const g of ranked)
        if (pick.length < RECOMMENDED && !pick.includes(g))
            pick.push(g);
    return pick;
}
// Every game whose achievements are all earned. Steam keeps the progress of the games it has read
// (the same cache the sets come from); what it has not read yet comes from the counts saved here, which
// the home fills in from the whole library while the shelf is on.
function isPlatinum(appid) {
    const p = safe(() => appAchievementProgressCache.m_achievementProgress?.mapCache?.get(appid), undefined);
    const total = Number(p?.total) || 0;
    if (total > 0 && (p?.all_unlocked === true || (Number(p?.unlocked) || 0) >= total))
        return true;
    const c = savedCount(appid);
    return !!c && c.total > 0 && c.achieved >= c.total;
}
const libraryApps = () => (collectionStore.allGamesCollection?.allApps ?? []).filter((o) => isSteamApp(o) && !collectionStore.BIsHidden?.(o));
function platinumGames() {
    return libraryApps()
        .filter((o) => isPlatinum(o.appid))
        .map((o) => toGame(o, true))
        .sort(byRecent);
}
function readShelf(id) {
    try {
        if (id === "library")
            return playNext();
        if (id === "store")
            return [];
        if (id === "platinum")
            return platinumGames();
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
        const c = (collectionStore.userCollections ?? []).find((x) => x.id === id);
        return (c?.allApps ?? []).map((o) => toGame(o, isSteamApp(o))).sort(byRecent);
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
    // A game set to start on GeForce NOW does, when the add-on has a way to; otherwise Steam starts it.
    if (g.steam && wantsCloud(g.appid)) {
        void playInCloud(g.appid).then((ok) => !ok && steamLaunch(g));
        return;
    }
    steamLaunch(g);
}
function steamLaunch(g) {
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
  animation: vh-rise calc(240ms * var(--vh-motion)) cubic-bezier(0.2, 0.8, 0.2, 1) both;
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
.vh-hero, .vh-logo { opacity: 0; transition: opacity 0.2s ease-out; }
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
/* Achievements are always white, whatever the game: the number, the word and the dot beside them
   (platinum, when all are earned, adds its gem). Only the bar below takes the accent. */
.vh-meta span.vh-bronze,
.vh-meta span.vh-silver,
.vh-meta span.vh-gold,
.vh-meta span.vh-platinum { color: #fff; }
/* A solid dot before them, like the playing dot. */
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
.vh-meta span.vh-platinum { font-weight: 600; }
/* How far the achievements have got, at a glance: a thin line in the game's accent (white without one). */
.vh-progress {
  width: 176px;
  height: 3px;
  margin-top: 11px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.16);
  color: var(--vh-bar, #fff);
  overflow: hidden;
}
.vh-progress i {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: currentColor;
  transform-origin: left;
}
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
  transition: opacity calc(200ms * var(--vh-motion)) cubic-bezier(0.3, 0, 0.3, 1);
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
/* The chosen cover gets a border in its accent colour; the others have none. */
.vh-cover::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: inherit;
  box-shadow: inset 0 0 0 3px var(--vh-accent, transparent);
  opacity: 0;
  pointer-events: none;
  transition: opacity calc(200ms * var(--vh-motion)) ease-out;
}
.vh-row .vh-cover.gpfocus::before { opacity: 1; }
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
/* The library and store tabs: their picture is the whole tile. */
.vh-artwork { padding: 0; overflow: hidden; }
.vh-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}
.vh-lib-icon {
  width: 28px;
  height: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linejoin: round;
}
.vh-library.gpfocus .vh-lib-icon { stroke: var(--vh-accent); }
/* A wishlist game on sale: the discount across the bottom of its capsule, in the store's green. */
.vh-sale {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  border-radius: 0 0 12px 12px;
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  line-height: 1;
  background: rgba(0, 0, 0, 0.78);
  color: #fff;
}
.vh-sale b {
  padding: 8px 10px;
  background: #4c6b22;
  color: #beee11;
}
.vh-sale span {
  align-self: center;
  padding: 0 10px;
  font-weight: 600;
}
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
/* Steam's search box opens leftwards from its magnifying glass, all the way to the edge. Here it
   stops short of the corner (which takes up to 115 px, with three digits of friends): both show. */
html[data-vh-home] ${topBar} > :has(> input[type="search"]) { margin-left: 118px !important; }
/* Selected, the corner also shows the status in words; a mouse can open the box meanwhile.
   (A :has() on the page is costly, but this sheet is only there while the home is open.) */
html[data-vh-home]:has(.vh-friends.gpfocus) ${topBar} > :has(> input[type="search"]) { margin-left: 250px !important; }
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
`;

// Every achievement earned: a cut gem, the one emblem Vistazo shows. Styled by each screen's
// stylesheet (.vz-gem), in the platinum color.
// The gem itself, on a 24×24 grid.
function GemShape() {
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx("path", { d: "M7 4h10l4 5-9 11L3 9z" }), SP_JSX.jsx("path", { d: "M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5" })] }));
}
function PlatinumIcon() {
    return (SP_JSX.jsx("svg", { className: "vz-gem", viewBox: "0 0 24 24", "aria-hidden": "true", children: SP_JSX.jsx(GemShape, {}) }));
}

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
    const [, again] = SP_REACT.useState(0);
    // What is saved is read in the same draw, so a game seen before shows its count at once.
    const saved = id ? savedCount(id) : null;
    const fresh = !!saved && Date.now() - saved.savedAt < DAY$1;
    SP_REACT.useEffect(() => {
        if (!id || fresh)
            return;
        let live = true;
        const timer = setTimeout(() => {
            loadCount(id).then(() => live && again((n) => n + 1));
        }, 300);
        return () => {
            live = false;
            clearTimeout(timer);
        };
    }, [id, fresh]);
    return saved;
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
// The Platinum shelf needs every game's achievement count, not only those of the shelf on screen:
// read the library's games, a few a second, while the home is open and nobody is away. `some` is told
// now and then, so the shelf can fill in as the counts arrive.
function useLibraryFill(on, some) {
    SP_REACT.useEffect(() => {
        if (!on)
            return;
        const todo = libraryApps()
            .map((o) => o.appid)
            .filter((id) => !savedCount(id));
        if (!todo.length)
            return;
        let stop = false;
        let timer;
        let n = 0;
        const next = () => {
            if (stop)
                return;
            if (!todo.length)
                return some();
            if (away()) {
                timer = setTimeout(next, 5000);
                return;
            }
            loadCount(todo.shift()).finally(() => {
                if (++n % 15 === 0)
                    some();
                if (!stop)
                    timer = setTimeout(next, 250);
            });
        };
        timer = setTimeout(next, 6000); // after the home and its own fill have settled
        return () => {
            stop = true;
            clearTimeout(timer);
        };
    }, [on]);
}
// Remembered while Steam runs: coming back from a game page lands on the same shelf and cover.
let lastShelf = "installed";
const lastFocus = {};
let wokeOnce = false;
// Keeps the focused cover centred. A held stick repeats faster than a smooth scroll finishes, and
// each new smooth scroll restarts the last one, so the selection outran the row and left the
// screen: while focus moves quickly, jump straight there; a single press still glides.
let lastRowMove = 0;
// The hero and logo of the covers next to the one chosen, fetched a moment after it settles, so
// the next press finds them ready instead of drawing them after the fact.
const warmed = new Set();
const warm = (url) => {
    if (!url || warmed.has(url))
        return;
    warmed.add(url);
    const img = new Image();
    img.decoding = "async";
    img.src = url;
};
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
// Opening a game's page, and switching shelf, each make one of Vistazo's calm sounds.
const openPage = (appid) => {
    playUi("deck_ui_into_game_detail");
    DFL.Navigation.Navigate(`/library/app/${appid}`);
};
const openLibrary = () => DFL.Navigation.Navigate("/library");
const openStore = () => tryDo(() => DFL.Navigation.NavigateToSteamWeb("https://store.steampowered.com/"));
const openStorePage = (appid) => tryDo(() => DFL.Navigation.NavigateToSteamWeb(`https://store.steampowered.com/app/${appid}`));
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
    // The colour of this game's page: from its cover, one of a few, or one of a wider palette.
    const accentMenu = () => {
        const now = pickedAccent(appid)?.toLowerCase() ?? null;
        const swatch = (c, name) => (SP_JSX.jsxs(DFL.MenuItem, { onSelected: () => setAccent(appid, c), children: [SP_JSX.jsx("span", { style: { color: c }, children: "\u25CF" }), " ", (now === c.toLowerCase() ? "✓ " : "") + name] }, c));
        const more = () => tryDo(() => DFL.showContextMenu(SP_JSX.jsx(DFL.Menu, { label: t.accentMore, children: MORE_ACCENTS.map((c, i) => swatch(c, i < 12 ? t.accentHues[i] : t.accentDeep(t.accentHues[i - 12]))) }), target));
        tryDo(() => DFL.showContextMenu(SP_JSX.jsxs(DFL.Menu, { label: t.accentLabel, children: [SP_JSX.jsx(DFL.MenuItem, { onSelected: () => setAccent(appid, null), children: (now ? "" : "✓ ") + t.accentAuto }), ACCENTS.map((c, i) => swatch(c, t.accentNames[i])), SP_JSX.jsx(DFL.MenuItem, { onSelected: more, children: t.accentMore })] }), target));
    };
    tryDo(() => DFL.showContextMenu(SP_JSX.jsxs(DFL.Menu, { label: game.name, children: [SP_JSX.jsx(DFL.MenuItem, { onSelected: () => (running ? openPage(appid) : launch(game)), children: running ? t.backToGame : wantsCloud(appid) ? t.playCloud : t.play }), game.steam && settings().geforceNow && allAddons().some((a) => a.id === "geforcenow") && (SP_JSX.jsx(DFL.MenuItem, { onSelected: () => setCloudGame(appid, !wantsCloud(appid)), children: wantsCloud(appid) ? t.cloudOn : t.cloudOff })), SP_JSX.jsx(DFL.MenuItem, { onSelected: addTo, children: t.addTo }), SP_JSX.jsx(DFL.MenuItem, { onSelected: accentMenu, children: t.accentLabel }), hasSteamGridDb() && (SP_JSX.jsx(DFL.MenuItem, { onSelected: () => tryDo(() => DFL.Navigation.Navigate(`/steamgriddb/${appid}`)), children: t.changeArtwork })), SP_JSX.jsx(DFL.MenuItem, { onSelected: () => tryDo(() => SteamClient.Apps.OpenAppSettingsDialog(appid, "general")), children: t.properties }), game.steam && SP_JSX.jsx(DFL.MenuItem, { onSelected: () => openStorePage(appid), children: t.storePage }), game.steam && hasWorkshop(appid) && SP_JSX.jsx(DFL.MenuItem, { onSelected: () => openWorkshop(appid), children: t.workshop }), game.steam && canUninstall(appid) && (SP_JSX.jsx(DFL.MenuItem, { tone: "destructive", onSelected: () => askUninstall(appid), children: t.uninstall }))] }), target));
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
const Cover = SP_REACT.memo(function Cover({ game, first, running, cloud, aOpensPage, onShow, }) {
    const page = { run: () => openPage(game.appid), label: game.steam ? t.gamePage : t.open };
    const play = running
        ? { run: page.run, label: t.backToGame }
        : { run: () => launch(game), label: cloud ? t.playCloud : t.play };
    const [a, x] = !game.steam ? [page, null] : aOpensPage ? [page, play] : [play, page];
    return (SP_JSX.jsx(DFL.Focusable, { autoFocus: first, className: "vh-cover", noFocusRing: true, 
        // Steam's own focus event: the browser's onFocus doesn't fire while the window isn't
        // browser-focused, but the gamepad selection still moves.
        onGamepadFocus: (e) => onShow(game.appid, e), onActivate: a.run, onOKActionDescription: a.label, onSecondaryButton: x?.run, onSecondaryActionDescription: x?.label, onOptionsButton: (e) => openGameMenu(game, running, e), onOptionsActionDescription: t.options, children: SP_JSX.jsx(Img, { srcs: portraitUrls(game), className: "vh-art", lazy: true, fallback: SP_JSX.jsx("span", { className: "vh-art vh-noart", children: game.name }) }) }));
}, (a, b) => a.game.appid === b.game.appid &&
    a.game.name === b.game.name &&
    a.game.steam === b.game.steam &&
    a.first === b.first &&
    a.running === b.running &&
    a.cloud === b.cloud &&
    a.aOpensPage === b.aOpensPage &&
    a.onShow === b.onShow);
// A wishlist game on sale, on the store tab: its store capsule with the discount across the bottom.
// A opens its page in the store.
const DealCover = SP_REACT.memo(function DealCover({ deal, onShow }) {
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vh-cover", noFocusRing: true, onGamepadFocus: (e) => onShow(deal.appid, e), onActivate: () => openStorePage(deal.appid), onOKActionDescription: t.openStorePage, children: [SP_JSX.jsx(Img, { srcs: [cdn(deal.appid, "library_600x900.jpg"), cdn(deal.appid, "header.jpg")], className: "vh-art", lazy: true, fallback: SP_JSX.jsx("span", { className: "vh-art vh-noart", children: deal.name }) }), SP_JSX.jsxs("div", { className: "vh-sale", children: [SP_JSX.jsxs("b", { children: ["-", deal.percent, "%"] }), SP_JSX.jsx("span", { children: deal.price })] })] }));
}, (a, b) => a.deal.appid === b.deal.appid && a.deal.percent === b.deal.percent && a.onShow === b.onShow);
const sameDeals = (a, b) => a.status === b.status && JSON.stringify(a.deals) === JSON.stringify(b.deals);
function Home({ handedOver }) {
    const settings = useSettings();
    const addonsRound = useAddons(); // the add-on's shelf comes and goes
    useCloudPlay(); // a game's GeForce NOW choice changed
    const shelves = activeShelves(settings.shelves, settings);
    const [shelf, setShelf] = SP_REACT.useState(() => shelves.some((s) => s.id === lastShelf) ? lastShelf : shelves[0].id);
    const [games, setGames] = SP_REACT.useState(() => loadShelf(shelf));
    // On the library or store tab the row holds one picture that opens it, not games.
    const linkShelf = shelves.find((s) => s.id === shelf && s.link);
    const link = !!linkShelf;
    // The wishlist games on sale, looked up when the store tab comes up (and kept for a while).
    const [deals, setDeals] = SP_REACT.useState(dealsNow);
    SP_REACT.useEffect(() => {
        if (shelf !== "store")
            return;
        let live = true;
        setDeals(dealsNow());
        // The saved capsules stay up while the store is asked; the row changes only if the sales did.
        loadDeals().then((d) => live && setDeals((cur) => (sameDeals(cur, d) ? cur : d)));
        return () => {
            live = false;
        };
    }, [shelf]);
    // With the store tab on, the wishlist is checked once the home has settled, so it is ready (and up to
    // date) by the time the tab is opened.
    SP_REACT.useEffect(() => {
        if (!settings.shelfStore)
            return;
        const timer = setTimeout(() => void loadDeals(), 4000);
        return () => clearTimeout(timer);
    }, [settings.shelfStore]);
    const gamesRef = SP_REACT.useRef(games);
    gamesRef.current = games;
    // The Platinum shelf is read again as the library's counts come in.
    const shelfRef = SP_REACT.useRef(shelf);
    shelfRef.current = shelf;
    const [counted, setCounted] = SP_REACT.useState(0);
    useLibraryFill(settings.shelfPlatinum, () => shelfRef.current === "platinum" && setCounted((n) => n + 1));
    const titleRef = SP_REACT.useRef(null);
    // Which way the last L1/R1 went: the new shelf slides in from that side.
    const [slide, setSlide] = SP_REACT.useState("");
    // Games get installed or removed while the home stays open: re-read the shelf when it changes, when it comes back into view, and
    // twice more shortly after if it came up empty.
    SP_REACT.useEffect(() => {
        const reload = () => {
            // Always a fresh list: playtimes and the "back to game" hint are current again.
            const next = loadShelf(shelf);
            setGames(next);
            return next;
        };
        const timers = reload().length === 0 && !isLink(shelf)
            ? [setTimeout(reload, 3000), setTimeout(reload, 10000)]
            : [];
        const doc = titleRef.current?.ownerDocument ?? document;
        const stopUninstall = onUninstalled(reload); // a game uninstalled from the menu leaves the shelf
        const onVisible = () => !doc.hidden && reload();
        doc.addEventListener("visibilitychange", onVisible);
        return () => {
            timers.forEach(clearTimeout);
            stopUninstall();
            doc.removeEventListener("visibilitychange", onVisible);
        };
    }, [shelf, addonsRound]);
    // New counts came in for the Platinum shelf: only a change of its games touches what is on screen.
    SP_REACT.useEffect(() => {
        if (!counted || shelfRef.current !== "platinum")
            return;
        const next = loadShelf("platinum");
        const now = gamesRef.current;
        if (next.length !== now.length || next.some((g, i) => g.appid !== now[i].appid))
            setGames(next);
    }, [counted]);
    // The cover a shelf opens on: the one it was left on. Worked out when the shelf is read, not on
    // every move, so moving doesn't hand the "start here" mark from cover to cover.
    const startAt = SP_REACT.useMemo(() => Math.max(0, games.findIndex((g) => g.appid === lastFocus[shelf])), [games, shelf]);
    // The game on show is looked up by appid, so a refresh keeps it (with its fresh playtime) and a game
    // that is gone, or a new shelf, hands over to the first cover. null: the "full library" tile is selected.
    const [focusedId, setFocusedId] = SP_REACT.useState(link ? null : (games[startAt]?.appid ?? 0));
    const focused = focusedId === null ? null : (games.find((g) => g.appid === focusedId) ?? games[0] ?? null);
    const dealFocused = shelf === "store" ? deals.deals.find((d) => d.appid === focusedId) : undefined;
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
        // Taking over from an older copy isn't a start of Steam: the focus may be in a menu, so it isn't taken.
        if (handedOver)
            wokeOnce = true;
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
        // The library and store tabs always open on their own capsule.
        setFocusedId(isLink(id) ? null : (lastFocus[id] ?? nextGames[0]?.appid ?? 0));
        setShelf(id);
    };
    const cycle = (dir) => {
        const i = shelves.findIndex((s) => s.id === shelf);
        if (shelves.length > 1) {
            setSlide(dir < 0 ? "vh-from-left" : "vh-from-right");
            playUi("deck_ui_tab_transition_01");
        }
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
    // Down from Steam's top bar comes back to the cover on show. By itself Steam goes to what is
    // nearest on screen, which is the friends corner, so the covers took a second press.
    const focusedRef = SP_REACT.useRef(focusedId);
    focusedRef.current = focusedId;
    SP_REACT.useEffect(() => {
        const doc = titleRef.current?.ownerDocument;
        if (!doc)
            return;
        const down = (e) => {
            if (e?.detail?.button !== DFL.GamepadButton.DIR_DOWN)
                return;
            const target = e.target;
            if (!target?.closest?.(topBar))
                return;
            // With something typed in the search, down goes on to its results.
            if (doc.querySelector(topSearch)?.value)
                return;
            const covers = titleRef.current?.closest(".vh-root")?.querySelectorAll(".vh-row .vh-cover");
            if (!covers?.length)
                return;
            // The tile that opens the whole library comes after the covers; no game is on show there.
            const at = focusedRef.current === null
                ? covers.length - 1
                : gamesRef.current.findIndex((g) => g.appid === focusedRef.current);
            e.stopPropagation();
            e.preventDefault();
            navFocus(covers[Math.max(0, at)]);
        };
        doc.addEventListener("vgp_ondirection", down, true);
        return () => doc.removeEventListener("vgp_ondirection", down, true);
    }, []);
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
        if (!isLink(shelf))
            lastFocus[shelf] = appid;
        centerInRow(e);
    }, [shelf]);
    const running = runningAppIds();
    const playing = !!focused && running.has(focused.appid);
    const ago = focused ? since(focused.lastPlayed) : null;
    const achievements = useAchievements(focused);
    SP_REACT.useEffect(() => {
        if (!focused || link)
            return;
        const at = games.findIndex((g) => g.appid === focused.appid);
        const timer = setTimeout(() => {
            for (const step of [1, -1, 2, -2]) {
                const near = games[at + step];
                if (near) {
                    warm(heroUrls(near)[0]);
                    warm(logoUrls(near)[0]);
                }
            }
        }, 150);
        return () => clearTimeout(timer);
    }, [focused?.appid, games, link]);
    const gameAccent = useAccent(focused?.appid ?? 0);
    useAchievementFill(games);
    // Mint while the game is running; achievements are white, and all of them become a platinum emblem.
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
    const tile = (SP_JSX.jsx(DFL.Focusable, { className: `vh-cover vh-library${link ? " vh-artwork" : ""}`, noFocusRing: true, 
        // An empty shelf has no cover to take the selection: without this nothing is selected
        // after the switch, and L1/R1 (or the keyboard) can no longer leave it.
        autoFocus: link || games.length === 0, onGamepadFocus: (e) => {
            setFocusedId(null);
            centerInRow(e);
        }, onActivate: shelf === "store" ? openStore : openLibrary, onOKActionDescription: shelf === "store" ? t.openStore : t.openLibrary, children: link ? (SP_JSX.jsx("img", { className: "vh-art", src: LINK_ART[shelf].capsule, alt: "" })) : (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(LibraryIcon, {}), SP_JSX.jsx("span", { children: t.wholeLibrary })] })) }));
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vh-root", "flow-children": "column", onButtonDown: onButtonDown, style: { ["--vh-cover-h"]: `${CAPSULE_H[capsule]}px`, ["--vh-accent"]: gameAccent ?? (link ? ACCENTS[0] : "transparent"), ["--vh-bar"]: gameAccent ?? "#fff" }, children: [SP_JSX.jsx("style", { children: homeCss }), SP_JSX.jsx(Friends, {}), SP_JSX.jsxs("div", { className: "vh-stage", "aria-hidden": "true", children: [link ? (SP_JSX.jsx(Img, { className: "vh-hero", srcs: [LINK_ART[shelf].background] }, shelf)) : (SP_JSX.jsx(Hero, { game: focused })), SP_JSX.jsx("div", { className: "vh-fade" })] }), SP_JSX.jsxs("div", { className: "vh-title", ref: titleRef, children: [linkShelf && !focused && (SP_JSX.jsxs("div", { className: "vh-enter", children: [SP_JSX.jsx("div", { className: "vh-name", children: dealFocused?.name ?? linkShelf.label }), dealFocused && (SP_JSX.jsxs("div", { className: "vh-meta", children: [SP_JSX.jsxs("span", { className: "vh-playing", children: ["-", dealFocused.percent, "%"] }), SP_JSX.jsx("span", { children: dealFocused.price })] }))] }, dealFocused?.appid ?? shelf)), focused && (SP_JSX.jsxs("div", { className: "vh-enter", children: [SP_JSX.jsx(Img, { className: "vh-logo", srcs: logoUrls(focused), fallback: SP_JSX.jsx("div", { className: "vh-name", children: focused.name }) }), meta.length > 0 && (SP_JSX.jsx("div", { className: "vh-meta", children: meta.map((m, i) => (SP_JSX.jsxs("span", { className: m.tone ? `vh-${m.tone}` : undefined, children: [m.tone === "platinum" && SP_JSX.jsx(PlatinumIcon, {}), m.text] }, i))) })), !!achievements?.total && (SP_JSX.jsx("div", { className: "vh-progress", children: SP_JSX.jsx("i", { style: { transform: `scaleX(${achievements.achieved / achievements.total})` } }) }))] }, focused.appid))] }), SP_JSX.jsxs("div", { className: "vh-shelves", children: [SP_JSX.jsx("span", { className: "vh-glyph", onClick: () => cycle(-1), children: keyboard ? t.keyPrevShelf : "L1" }), shelves.map((s, i) => (SP_JSX.jsx("span", { className: `vh-shelf${s.id === shelf ? " vh-on" : ""}`, onClick: () => {
                            const at = shelves.findIndex((x) => x.id === shelf);
                            if (i === at)
                                return;
                            setSlide(i < at ? "vh-from-left" : "vh-from-right");
                            show(s.id);
                        }, children: s.label }, s.id))), SP_JSX.jsx("span", { className: "vh-glyph", onClick: () => cycle(1), children: keyboard ? t.keyNextShelf : "R1" })] }), SP_JSX.jsxs(DFL.Focusable, { className: `vh-row ${slide}`, "flow-children": "row", children: [link && tile, games.map((g, i) => (SP_JSX.jsx(Cover, { game: g, first: !link && i === startAt, running: running.has(g.appid), cloud: g.steam && wantsCloud(g.appid), aOpensPage: aOpensPage, onShow: onShow }, g.appid))), shelf === "store" &&
                        (deals.status === "ready" && deals.deals.length ? (deals.deals.map((d) => SP_JSX.jsx(DealCover, { deal: d, onShow: onShow }, d.appid))) : (SP_JSX.jsx("div", { className: "vh-empty", children: deals.status === "loading"
                                ? t.dealsLoading
                                : deals.status === "error"
                                    ? t.dealsError + (deals.reason ? ` (${deals.reason})` : "")
                                    : deals.count === 0
                                        ? t.dealsEmptyWishlist
                                        : t.dealsNone }))), games.length === 0 && !link && (SP_JSX.jsx("div", { className: "vh-empty", children: shelf === "installed" ? t.noInstalledGames : shelf === "platinum" ? t.platinumEmpty : t.emptyShelf })), !link && tile] }, shelf)] }));
}

const NAME = "Vistazo +HLTB";
const LATEST = "https://api.github.com/repos/TinyLilGames/vistazo-hltb/releases/latest";
// Only a zip from this project's own releases is ever handed to the installer.
const DOWNLOADS = "https://github.com/TinyLilGames/vistazo-hltb/releases/download/";
const UPDATE$1 = 2; // Decky's PluginInstallType.UPDATE
const DAY = 24 * 60 * 60 * 1000;
const KEY = "vistazo:update";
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
function load() {
    const s = safe(() => JSON.parse(localStorage.getItem(KEY) ?? "null"), {});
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
let saved = load();
let checking = false;
let failed = false;
const listeners$1 = new Set();
function save(next) {
    saved = { ...saved, ...next };
    try {
        localStorage.setItem(KEY, JSON.stringify(saved));
    }
    catch {
        /* storage unavailable: it is asked again after a restart */
    }
}
function state() {
    const current = installed();
    const available = !!saved.latest && !!current && isNewer(saved.latest.version, current);
    return { current, latest: saved.latest, available, checking, failed };
}
const publish$1 = () => {
    const s = state();
    for (const fn of listeners$1)
        fn(s);
};
// Asks GitHub. Without `force` it keeps to once a day.
async function checkForUpdate(force = false) {
    // Math.abs: a clock that was ahead when this was saved must not stop the checks.
    if (checking || (!force && Math.abs(Date.now() - saved.at) < DAY))
        return;
    checking = true;
    failed = false;
    publish$1();
    try {
        const reply = await fetch(LATEST, { headers: { Accept: "application/vnd.github+json" } });
        if (!reply.ok)
            throw new Error(String(reply.status));
        save({ at: Date.now(), latest: readRelease(await reply.json()) });
    }
    catch (e) {
        failed = true;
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
    const daily = setInterval(run, DAY / 4);
    return () => {
        clearTimeout(first);
        clearInterval(daily);
    };
}
function useUpdate() {
    const [s, set] = SP_REACT.useState(state);
    SP_REACT.useEffect(() => {
        listeners$1.add(set);
        set(state());
        return () => {
            listeners$1.delete(set);
        };
    }, []);
    return s;
}

const THEME = "Obsidiana";
// Patch names and values as theme.json declares them.
const COLOR = "Color";
const TEXT = "Tamaño del texto";
const MOTION = "Movimiento";
const COLORS = ["Lima", "Fucsia", "Azul", "Sobrio"];
const installTheme = callable("install_theme");
// Calls a CSS Loader backend method; rejects when CSS Loader is missing or the call fails.
async function cssLoader(method, args = {}) {
    const reply = await DeckyBackend.call("loader/call_legacy_plugin_method", "CSS Loader", method, args);
    if (!reply?.success)
        throw new Error(String(reply?.result ?? "CSS Loader call failed"));
    return reply.result;
}
let status = null;
const listeners = new Set();
function publish(next) {
    status = next;
    listeners.forEach((fn) => fn(next));
}
async function refresh() {
    let themes;
    try {
        themes = await cssLoader("get_themes");
    }
    catch (e) {
        // Only a missing CSS Loader means "needs CSS Loader"; any other failure keeps what we knew.
        if (/KeyError/.test(String(e)) || !status)
            publish({ loader: false });
        console.warn("Vistazo: CSS Loader themes unreadable", e);
        return;
    }
    try {
        const t = themes.find((x) => x.name === THEME);
        const patch = (name) => t?.patches?.find((p) => p.name === name)?.value;
        publish({
            loader: true,
            theme: t
                ? {
                    enabled: !!t.enabled,
                    color: patch(COLOR) ?? "Lima",
                    largeText: patch(TEXT) === "Grande",
                    motion: patch(MOTION) !== "No",
                }
                : null,
        });
    }
    catch (e) {
        console.warn("Vistazo: unexpected CSS Loader reply", e);
    }
}
// At startup: copy the bundled theme when it is new or newer, make CSS Loader read it again and,
// the first time only, turn it on. CSS Loader may start after Vistazo, so wait for it a little.
async function setupTheme() {
    let result = "error";
    try {
        result = await installTheme();
    }
    catch {
        /* backend unavailable: still report what CSS Loader has */
    }
    // The first turn-on is remembered until CSS Loader confirms it, so a slow start never loses it.
    if (result === "fresh")
        store(ENABLE_PENDING, "1");
    const enable = store(ENABLE_PENDING) === "1";
    // Each step once: a retry after CSS Loader answered the first must not make it reload again.
    let reload = result === "fresh" || result === "updated";
    if (reload || enable) {
        for (let tries = 0; tries < 10 && !isUnloaded(); tries++) {
            try {
                if (reload)
                    await cssLoader("reset");
                reload = false;
                if (enable)
                    await cssLoader("set_theme_state", { name: THEME, state: true });
                store(ENABLE_PENDING, null);
                break;
            }
            catch (e) {
                if (tries === 9)
                    console.warn("Vistazo: CSS Loader didn't answer; trying again next start", e);
                else
                    await new Promise((r) => setTimeout(r, 3000));
            }
        }
    }
    if (!isUnloaded())
        await refresh();
}
const ENABLE_PENDING = "vistazo:theme-enable-pending";
function store(key, value) {
    try {
        if (value === undefined)
            return localStorage.getItem(key);
        if (value === null)
            localStorage.removeItem(key);
        else
            localStorage.setItem(key, value);
    }
    catch {
        /* storage unavailable */
    }
    return null;
}
async function setThemeEnabled(on) {
    await cssLoader("set_theme_state", { name: THEME, state: on }).catch(() => undefined);
    await refresh();
}
async function setThemeOption(patchName, value) {
    await cssLoader("set_patch_of_theme", { themeName: THEME, patchName, value }).catch(() => undefined);
    await refresh();
}
function useTheme() {
    const [s, set] = SP_REACT.useState(status);
    SP_REACT.useEffect(() => {
        listeners.add(set);
        // The theme may have been changed from CSS Loader's own screen: read it again on open.
        refresh();
        return () => {
            listeners.delete(set);
        };
    }, []);
    return s;
}

const GFN = {
    plugin: "Vistazo GeForce NOW", // its name in Decky
    owner: "m4rz3r0",
    repo: "vistazo-geforcenow",
    zip: "VistazoGeForceNOW.zip",
};
const INSTALL = 0; // Decky's PluginInstallType.INSTALL
const UPDATE = 2;
// The version on the Deck, "" when it is not installed.
const installedVersion = () => safe(() => String(DeckyPluginLoader.plugins.find((p) => p.name === GFN.plugin)?.version ?? ""), "");
// The add-on's latest release: only its own zip, at its own repository's address, with its sum.
async function latest() {
    const reply = await fetch(`https://api.github.com/repos/${GFN.owner}/${GFN.repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
    });
    if (!reply.ok)
        return null;
    const data = await reply.json();
    const version = /^v(\d+(\.\d+)*)$/.exec(String(data?.tag_name ?? ""))?.[1];
    const asset = (Array.isArray(data?.assets) ? data.assets : []).find((a) => a?.name === GFN.zip);
    const url = String(asset?.browser_download_url ?? "");
    const hash = /^sha256:([0-9a-f]{64})$/.exec(String(asset?.digest ?? ""))?.[1];
    if (!version || !hash || url !== `https://github.com/${GFN.owner}/${GFN.repo}/releases/download/v${version}/${GFN.zip}`)
        return null;
    return { version, url, hash };
}
// Opens Decky's own dialog to install the add-on, or to update it. "none": nothing newer;
// "failed": GitHub could not be asked or has no release to trust.
async function installGfn() {
    try {
        const release = await latest();
        if (!release)
            return "failed";
        const have = installedVersion();
        if (have && !isNewer(release.version, have))
            return "none";
        await DeckyBackend.call("utilities/install_plugin", release.url, GFN.plugin, release.version, release.hash, have ? UPDATE : INSTALL);
        return "asked";
    }
    catch (e) {
        console.warn("[Vistazo] GeForce NOW install", e);
        return "failed";
    }
}
// The installed version, looked at again now and then (it changes when Decky installs the plugin).
function useGfnVersion() {
    const [v, set] = SP_REACT.useState(installedVersion);
    SP_REACT.useEffect(() => {
        const timer = setInterval(() => set(installedVersion()), 3000);
        return () => clearInterval(timer);
    }, []);
    return v;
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
        this.props.onFail?.();
    }
    render() {
        return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
    }
}

const OPTIONS = 4; // GamepadButton (Y)
const PAGE = /\/library\/app\/(\d+)\/achievements/;
const mainWindow = () => safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow, null);
function appidOnPage(win) {
    const w = safe(() => SteamUIStore.WindowStore.GamepadUIMainWindowInstance, null);
    const paths = [
        safe(() => String(win.location.pathname), ""),
        safe(() => String(w.LocationPathName), ""),
        safe(() => String(w.Location?.pathname), ""),
    ];
    for (const p of paths) {
        const hit = PAGE.exec(p);
        if (hit)
            return Number(hit[1]);
    }
    return 0;
}
async function readLocked(appid) {
    try {
        const res = await SteamClient.Apps.GetMyAchievementsForApp(String(appid));
        const list = res?.data?.rgAchievements ?? [];
        return list
            .filter((a) => !a.bAchieved && a.strName)
            .map((a) => {
            const hidden = !!a.bHidden;
            return {
                id: String(a.strID),
                name: String(a.strName),
                shown: hidden ? t.hiddenAchievement : String(a.strName),
                description: hidden ? t.hiddenAchievementDesc : String(a.strDescription ?? ""),
                percent: Number(a.flAchieved) || 0,
                hidden,
            };
        })
            .sort((a, b) => b.percent - a.percent); // the ones most players have earned first
    }
    catch {
        return null;
    }
}
const gameName = (appid) => safe(() => String(appStore.GetAppOverviewByAppID(appid).display_name), "");
function guideUrls(appid, achievement) {
    const q = encodeURIComponent(`${gameName(appid)} ${achievement} achievement guide`.trim());
    return {
        youtube: `https://www.youtube.com/results?search_query=${q}`,
        web: `https://duckduckgo.com/?q=${q}`,
    };
}
// Down from the last achievement comes to the first, up from the first to the last.
function wrap(e, box) {
    const b = e?.detail?.button;
    if (b !== 9 && b !== 10)
        return; // GamepadButton DIR_UP, DIR_DOWN
    const rows = box ? Array.from(box.querySelectorAll("[tabindex]")).filter((r) => r.getClientRects().length) : [];
    const at = rows.findIndex((r) => r === e.target || r.contains(e.target));
    if (rows.length < 2 || at < 0)
        return;
    const to = b === 10 && at === rows.length - 1 ? rows[0] : b === 9 && at === 0 ? rows[rows.length - 1] : null;
    if (!to)
        return;
    e.stopPropagation();
    e.preventDefault();
    navFocus(to);
    to.scrollIntoView({ block: "nearest" });
}
const frame = { width: "min(640px, 78vw)", boxSizing: "border-box", margin: "0 auto", textAlign: "center" };
const heading = { fontSize: 22, fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 };
const pill = { fontSize: 14, fontWeight: 600, padding: "2px 12px", borderRadius: 999, background: "rgba(255,255,255,0.14)" };
const list = { maxHeight: "72vh", overflowY: "auto", padding: "4px 8px" /* room for the selection outline */ };
function GuideModal({ appid, closeModal }) {
    const [items, setItems] = SP_REACT.useState(undefined);
    const [pick, setPick] = SP_REACT.useState(null);
    const box = SP_REACT.useRef(null);
    SP_REACT.useEffect(() => {
        const doc = box.current?.ownerDocument;
        if (!doc)
            return;
        const on = (e) => wrap(e, box.current);
        doc.addEventListener("vgp_ondirection", on, true);
        return () => doc.removeEventListener("vgp_ondirection", on, true);
    }, [items, pick]);
    SP_REACT.useEffect(() => {
        let live = true;
        void readLocked(appid).then((r) => live && setItems(r));
        return () => {
            live = false;
        };
    }, [appid]);
    const go = (url) => {
        closeModal?.();
        DFL.Navigation.NavigateToExternalWeb(url);
    };
    if (pick) {
        const u = guideUrls(appid, pick.name);
        return (SP_JSX.jsx(DFL.ModalRoot, { onCancel: () => setPick(null), closeModal: closeModal, bAllowFullSize: true, children: SP_JSX.jsxs("div", { style: frame, children: [SP_JSX.jsx("div", { style: heading, children: pick.shown }), SP_JSX.jsx("div", { style: { opacity: 0.7, margin: "0 auto 18px", maxWidth: 560, lineHeight: 1.35 }, children: pick.description }), SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", flexDirection: "column", gap: 8, width: "min(420px, 100%)", margin: "0 auto" }, children: [SP_JSX.jsx(DFL.DialogButton, { onClick: () => go(u.web), children: t.guideWeb }), SP_JSX.jsx(DFL.DialogButton, { onClick: () => go(u.youtube), children: t.guideYoutube }), SP_JSX.jsx(DFL.DialogButton, { onClick: () => setPick(null), children: t.guideBack })] })] }) }));
    }
    return (SP_JSX.jsx(DFL.ModalRoot, { onCancel: closeModal, closeModal: closeModal, bAllowFullSize: true, children: SP_JSX.jsxs("div", { style: frame, children: [SP_JSX.jsxs("div", { style: heading, children: [t.guideTitle, items?.length ? SP_JSX.jsx("span", { style: pill, children: items.length }) : null] }), items === undefined ? (SP_JSX.jsx("div", { style: { opacity: 0.7 }, children: t.guideLoading })) : !items?.length ? (SP_JSX.jsx("div", { style: { opacity: 0.7 }, children: items === null ? t.achievementsUnavailable : t.guideNone })) : (SP_JSX.jsx("div", { ref: box, style: list, children: SP_JSX.jsx(DFL.Focusable, { style: { display: "flex", flexDirection: "column", gap: 8 }, children: items.map((a) => (SP_JSX.jsxs(DFL.DialogButton, { onClick: () => setPick(a), style: { height: "auto", padding: "12px 18px", minWidth: 0 }, children: [SP_JSX.jsx("div", { style: { fontWeight: 600, fontSize: 16 }, children: a.shown }), a.description ? SP_JSX.jsx("div", { style: { opacity: 0.7, fontSize: 13, marginTop: 3, whiteSpace: "normal", lineHeight: 1.3 }, children: a.description }) : null, a.percent > 0 && !a.hidden ? SP_JSX.jsx("div", { style: { opacity: 0.5, fontSize: 12, marginTop: 4 }, children: t.guidePlayers(Math.round(a.percent * 10) / 10) }) : null] }, a.id))) }) }))] }) }));
}
// For the quick access menu, which is there while a game runs too.
const openGuideList = (appid) => DFL.showModal(SP_JSX.jsx(GuideModal, { appid: appid }));
function watchAchievementGuides() {
    let stop = () => { };
    let timer;
    let tries = 0;
    const start = () => {
        const win = mainWindow();
        if (win?.document) {
            stop = listen(win, win.document);
            return;
        }
        if (!isUnloaded() && ++tries < 30)
            timer = setTimeout(start, 2000); // Steam's window may come a moment later
    };
    start();
    return () => {
        clearTimeout(timer);
        tries = 99;
        stop();
    };
}
function listen(win, doc) {
    const onButton = (e) => {
        if (e?.detail?.button !== OPTIONS || isUnloaded() || !settings().achGuide)
            return;
        const appid = appidOnPage(win);
        if (!appid)
            return; // only on the achievements page itself
        e.stopPropagation();
        e.preventDefault();
        DFL.showModal(SP_JSX.jsx(GuideModal, { appid: appid }));
    };
    doc.addEventListener("vgp_onbuttondown", onButton, true);
    return () => doc.removeEventListener("vgp_onbuttondown", onButton, true);
}

// At the top of the quick access menu while a game runs: that game's locked achievements (the menu
// works over a game, where the library's Y does not).
function GuidesSection() {
    const [, tick] = SP_REACT.useState(0);
    SP_REACT.useEffect(() => {
        const id = setInterval(() => tick((n) => n + 1), 1500);
        return () => clearInterval(id);
    }, []);
    if (!settings().achGuide)
        return null;
    const appid = [...runningAppIds()][0];
    if (!appid)
        return null;
    const game = safe(() => String(appStore.GetAppOverviewByAppID(appid).display_name), "");
    return (SP_JSX.jsx(DFL.PanelSection, { title: t.guidesSection, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", label: game || undefined, onClick: () => openGuideList(appid), children: t.guideTitle }) }) }));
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

const shelfDesc = (id) => id === "installed" ? t.installedDesc : id.startsWith("addon:") ? t.addonShelfDesc : t.collectionDesc;
function SettingsPanel() {
    const s = useSettings();
    // A setting that depends on another says why it is off instead of its usual line.
    const toggle = (key, label, description, blockedBy) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: label, description: description, checked: s[key], disabled: false, onChange: (v) => setSetting(key, v) }) }));
    const home = (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSection, { title: t.homeSection, children: toggle("aOpensPage", t.aOpensPageLabel, t.aOpensPageDesc) }), SP_JSX.jsxs(DFL.PanelSection, { title: t.shelvesSection, children: [availableShelves().map((shelf) => {
                        const on = s.shelves.includes(shelf.id);
                        // The last shelf stays on: the home always has one to show.
                        const blockedBy = on && s.shelves.length <= 1 ? t.lastShelf : undefined;
                        return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: shelf.label, description: blockedBy ?? shelfDesc(shelf.id), checked: on, disabled: !!blockedBy, onChange: (v) => setSetting("shelves", v ? [...s.shelves, shelf.id] : s.shelves.filter((id) => id !== shelf.id)) }) }, shelf.id));
                    }), toggle("shelfLibrary", t.libraryShelf, t.libraryDesc), toggle("shelfStore", t.storeShelf, t.storeDesc), toggle("shelfPlatinum", t.platinumShelf, t.platinumDesc)] }), SP_JSX.jsx(DFL.PanelSection, { title: t.capsuleLabel, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.capsuleLabel, description: t.capsuleDesc, rgOptions: CAPSULES.map((c) => ({ data: c, label: t.capsuleNames[c] })), selectedOption: s.capsule, onChange: (o) => setSetting("capsule", o.data) }) }) }), SP_JSX.jsx(DFL.PanelSection, { title: t.topBarSection, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.avatarLabel, description: t.avatarDesc, rgOptions: AVATARS.map((a) => ({ data: a, label: t.avatarNames[a] })), selectedOption: s.avatar, onChange: (o) => setSetting("avatar", o.data) }) }) })] }));
    const themeNow = useTheme();
    const look = SP_JSX.jsx(ThemeSection, { status: themeNow });
    // The settings are a short menu of groups, each opening its own few settings: nothing to scroll
    // through to find one. Each row says in a few words how that group stands now.
    const [group, setGroup] = SP_REACT.useState(lastGroup);
    const open = (g) => {
        lastGroup = g;
        setGroup(g);
    };
    const shelvesOn = availableShelves().filter((x) => s.shelves.includes(x.id)).length;
    const row = (g, label, summary) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { focusable: true, highlightOnFocus: true, onActivate: () => open(g), onClick: () => open(g), label: label, description: summary || undefined, bottomSeparator: "none", children: SP_JSX.jsx("span", { style: { opacity: 0.5 }, children: "\u203A" }) }) }, g));
    const hltbSummary = [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles].some(Boolean)
        ? [t.hltbMain, t.hltbMainPlus, t.hltbComplete, t.hltbAllStyles]
            .filter((_, i) => [s.hltbMain, s.hltbMainPlus, s.hltbComplete, s.hltbAllStyles][i])
            .join(" · ")
        : "";
    const PARENT = { hltb: "page", players: "page", layout: "page" };
    const back = () => open(group ? PARENT[group] ?? null : null);
    const pageMenu = (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSection, { title: t.lockSection, children: toggle("lockShortcuts", t.lockLabel, t.lockDesc) }), SP_JSX.jsxs(DFL.PanelSection, { title: t.boxItemsSection, children: [toggle("players", t.playersShowLabel, t.playersShowDesc), toggle("hltbShow", t.hltbShowLabel, t.hltbShowDesc), toggle("progressShow", t.progressLabel, t.progressDesc), toggle("newsShow", t.newsShowLabel, t.newsShowDesc), toggle("achGuide", t.achGuideLabel, t.achGuideDesc)] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.accentLabel, children: [toggle("accentAuto", t.accentAutoLabel, t.accentAutoDesc), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: clearAccents, children: t.accentReset }) })] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.groupBoxTitle, children: [row("hltb", t.hltbSection, hltbSummary), row("players", t.playersSection, s.players ? t.playersIconNames[s.playersIcon] : ""), row("layout", t.layoutSection, "")] })] }));
    const body = group === "home" ? home : group === "look" ? look : group === "page" ? pageMenu : group === "layout" ? SP_JSX.jsx(LayoutSettings, {}) : group === "hltb" ? SP_JSX.jsx(HltbSettings, {}) : group === "players" ? SP_JSX.jsx(PlayersSettings, {}) : null;
    if (body)
        return (SP_JSX.jsxs(DFL.Focusable, { onCancelButton: back, children: [SP_JSX.jsx(DFL.PanelSection, { children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { focusable: true, highlightOnFocus: true, onActivate: back, onClick: back, label: `‹  ${group && PARENT[group] ? t.groupPage : t.settingsBack}`, bottomSeparator: "none" }) }) }), body] }));
    const obsidiana = themeNow?.loader && themeNow.theme?.enabled ? `Obsidiana · ${t.colorNames[themeNow.theme.color] ?? ""}` : t.lookOff;
    // Three groups and the version: nothing to scroll through, each row says how its group stands.
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(GuidesSection, {}), SP_JSX.jsxs(DFL.PanelSection, { children: [row("home", t.groupHome, `${t.shelvesCount(shelvesOn + Number(s.shelfLibrary) + Number(s.shelfStore) + Number(s.shelfPlatinum))} · ${t.capsuleNames[s.capsule]}`), row("page", t.groupPage, [s.players ? t.playersSection : "", s.hltbShow && hltbSummary ? t.hltbSection : "", s.progressShow ? t.progressLabel : ""].filter(Boolean).join(" · ")), row("look", t.groupLook, obsidiana)] }), SP_JSX.jsx(GfnSection, {}), SP_JSX.jsx(DFL.PanelSection, { title: t.updateSection, children: SP_JSX.jsx(UpdateRows, {}) })] }));
}
// The group that was open stays open while Steam runs (coming back from a dialog, say).
let lastGroup = null;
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
// The Obsidiana theme, applied by CSS Loader. Its three options only show while it is on.
function ThemeSection({ status }) {
    if (!status)
        return null;
    const theme = status.loader ? status.theme : null;
    const blockedBy = !status.loader ? t.needsLoader : !theme ? t.themeMissing : undefined;
    const on = !!theme?.enabled;
    return (SP_JSX.jsxs(DFL.PanelSection, { title: t.themeSection, children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.themeLabel, description: blockedBy ?? t.themeDesc, checked: on, disabled: !!blockedBy, onChange: setThemeEnabled }) }), theme && on && (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.colorLabel, description: t.colorDesc, rgOptions: COLORS.map((c) => ({ data: c, label: t.colorNames[c] })), selectedOption: theme.color, onChange: (o) => setThemeOption(COLOR, o.data) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.largeTextLabel, description: t.largeTextDesc, checked: theme.largeText, onChange: (v) => setThemeOption(TEXT, v ? "Grande" : "Normal") }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.motionLabel, description: t.motionDesc, checked: theme.motion, onChange: (v) => setThemeOption(MOTION, v ? "Yes" : "No") }) })] }))] }));
}
// The GeForce NOW add-on: a switch, and while it is on, the add-on's install or update button and the
// rows the add-on itself brings.
function GfnSection() {
    const s = useSettings();
    const version = useGfnVersion();
    const [said, say] = SP_REACT.useState();
    useAddons(); // the add-on's own rows come when it registers
    const Rows = allAddons().find((a) => a.id === "geforcenow")?.Settings;
    return (SP_JSX.jsxs(DFL.PanelSection, { title: t.gfnSection, children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.gfnLabel, description: t.gfnDesc, checked: s.geforceNow, onChange: (v) => setSetting("geforceNow", v) }) }), s.geforceNow && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", description: said ?? (version ? t.gfnInstalled(version) : t.gfnNotInstalled), onClick: () => installGfn().then((r) => say(r === "asked" ? t.gfnAsked : r === "none" ? t.gfnUpToDate : t.gfnFailed)), children: version ? t.gfnUpdate : t.gfnInstall }) })), s.geforceNow && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t.gfnPlayLabel, description: t.gfnPlayDesc, checked: s.gfnPlay, onChange: (v) => setSetting("gfnPlay", v) }) })), s.geforceNow && Rows && (SP_JSX.jsx(Guard, { name: "GeForce NOW settings", children: SP_JSX.jsx(Rows, {}) }))] }));
}

// A quiet reminder under the play bar's last button (settings): R1 goes to Steam's own tabs (the
// activity feed, guides, screenshots), L1 comes back. Plain text, nothing in it takes focus, and a finger
// or the pointer goes through it. It is placed by where that button is, inside the page itself
// (so it fades and moves with the page), and shows only once the buttons have stopped moving.
const ps = DFL.playSectionClasses;
const sel = (name) => (name ? "." + name.trim().split(/\s+/).join(".") : "");
// Where the button is in the page's own layout (offsets, which a sliding or scaling page doesn't
// change), as left and top of the room under them, in the coordinates of `node`'s containing block.
function find(page, node) {
    const cb = node.offsetParent;
    if (!cb)
        return null;
    // The buttons the play bar ends with: all that carry either class (the controller's carries both, so
    // looking for one match per class finds it twice and never the gear). The right-most is the settings button.
    const found = new Set();
    for (const q of [sel(ps.MenuButton), sel(ps.ControllerConfigButton)])
        if (q)
            page.querySelectorAll(q).forEach((x) => found.add(x));
    const spots = [...found]
        .filter((x) => x.offsetWidth > 0)
        .map((b) => {
        let x = 0;
        let y = 0;
        let e = b;
        while (e && e !== cb) {
            x += e.offsetLeft;
            y += e.offsetTop;
            e = e.offsetParent;
        }
        return e === cb ? { left: x, top: y, w: b.offsetWidth, h: b.offsetHeight } : null;
    })
        .filter((x) => !!x);
    if (!spots.length)
        return null;
    // Only the row the first one is on, and of that row the right-most.
    const row = Math.min(...spots.map((b) => b.top));
    spots.splice(0, spots.length, ...spots.filter((b) => b.top - row < 40));
    spots.sort((a, b) => a.left - b.left);
    spots.splice(0, spots.length - 1);
    // A page that scrolls inside a containing block that does not: what the page scrolled is taken off.
    const away = cb !== page && !page.contains(cb);
    const left = Math.min(...spots.map((b) => b.left)) - (away ? page.scrollLeft : 0);
    const right = Math.max(...spots.map((b) => b.left + b.w)) - (away ? page.scrollLeft : 0);
    const bottom = Math.max(...spots.map((b) => b.top + b.h)) - (away ? page.scrollTop : 0);
    return { left, top: bottom + 3, width: right - left };
}
function BumperHint({ page, steam }) {
    const el = SP_REACT.useRef(null);
    const [ready, setReady] = SP_REACT.useState(false);
    // The hint belongs to the page, so its place is worked out in the page's own layout, not from
    // where the page is drawn at this moment (it slides in): the hint then moves with the buttons.
    SP_REACT.useLayoutEffect(() => {
        const node = el.current;
        if (!node)
            return;
        let last = "";
        let still = 0;
        const place = () => {
            const want = find(page, node);
            if (!want) {
                setReady(false);
                still = 0;
                last = "";
                return;
            }
            node.style.left = `${want.left}px`;
            node.style.top = `${want.top}px`;
            node.style.width = `${want.width}px`;
            // Shown once two looks in a row agree (a tenth of a second): before that the page is still settling into place.
            const key = `${want.left}|${want.top}|${want.width}`;
            still = key === last ? still + 1 : 0;
            last = key;
            if (still >= 1)
                setReady(true);
        };
        place();
        const ro = new ResizeObserver(place);
        ro.observe(page);
        page.addEventListener("scroll", place, { passive: true });
        // Quick looks while the page settles, then now and then (Steam lays the play bar out again as its state changes).
        let fast = window.setInterval(place, 50);
        const stopFast = window.setTimeout(() => {
            window.clearInterval(fast);
            fast = window.setInterval(place, 1000);
        }, 1500);
        return () => {
            ro.disconnect();
            page.removeEventListener("scroll", place);
            window.clearTimeout(stopFast);
            window.clearInterval(fast);
        };
    }, [page]);
    return SP_REACTDOM.createPortal(SP_JSX.jsx("div", { ref: el, style: {
            position: "absolute",
            left: 0,
            top: 0,
            textAlign: "center",
            zIndex: 5,
            pointerEvents: "none",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "rgba(255, 255, 255, 0.7)",
            whiteSpace: "nowrap",
            opacity: ready ? 1 : 0,
            transition: "opacity 0.25s ease-out",
        }, children: steam ? t.hintBack : t.hintMore }), page);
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
// Set while the open home, drawn through this copy's wrapper, shows a newer copy's screen.
let homeTaken = false;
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
            if (!active && !(tag === "home" && homeTaken))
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
// Steam's play row: [play button, last session and play time, controller and settings buttons].
// What an add-on offers to do with the game (play on GeForce NOW) goes right after the play button,
// inside the row. Only while the GeForce NOW setting is on.
const isPlayStats = (x) => x?.props?.statusPanelType !== undefined && x?.props?.overview;
function afterPlayBar(props, out) {
    if (!isSteamGame(props?.overview) || !settings().geforceNow)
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
    if (!isSteamGame(overview))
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
    for (const c of children)
        if (isBody(c))
            wrapType(c, "play-bar", afterPlayBar);
    const idx = children.findIndex((c) => c && DFL.findInReactTree(c, isTabsHost));
    // Keep the original tabs in the same boundary as the replacement. If the panel
    // cannot render, the player can still navigate Steam's own page.
    if (idx >= 0 && children[idx]?.key !== "vistazo-tabs") {
        children[idx] = SP_REACT.createElement(TabsSwitch, {
            key: "vistazo-tabs", appid: overview.appid, sticky: !!props.bStickyHeader,
        }, children[idx]);
    }
    return out;
}
// A non-Steam game keeps Steam's own page. The lock draws nothing over it and is added next to the
// page. It sits in the details' own output, which is there whatever the body of a shortcut's page
// looks like, and finds the page from where it is.
function shortcutExtras(_overview) {
    const s = settings();
    return [
        s.lockShortcuts && SP_REACT.createElement(Guard, { name: "page lock", key: "vistazo-lock" }, SP_REACT.createElement(PageLock)),
    ].filter(Boolean);
}
function afterDetails(props, out) {
    if (!isSteamGame(props?.overview)) {
        const extra = props?.overview ? shortcutExtras() : [];
        if (extra.length && !reported.has("shortcut")) {
            reported.add("shortcut");
            console.info("[Vistazo] non-Steam page: lock added", props.overview.appid); // for a log, once
        }
        if (!extra.length || !out)
            return out;
        if (Array.isArray(out))
            return [...out, ...extra];
        const kids = out.props?.children;
        if (!out.props || (Array.isArray(kids) && kids.some((c) => c?.key === "vistazo-lock")))
            return out;
        return { ...out, props: { ...out.props, children: [...(Array.isArray(kids) ? kids : kids == null ? [] : [kids]), ...extra] } };
    }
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
// An update loads a new copy of Vistazo while the home may be open, and Steam keeps the old copy's
// screen up until the player leaves it. So each copy announces its home, and the open one hands over.
// No screen in the announcement: that copy is going away, and Steam's own home may come back.
const HOME_READY = "vistazo-home-ready";
const announceHome = (detail) => window.dispatchEvent(new CustomEvent(HOME_READY, { detail }));
function HomeSwitch({ steam }) {
    const [shown, setShown] = SP_REACT.useState({ screen: Home, round: 0 });
    SP_REACT.useEffect(() => {
        const take = (e) => {
            homeTaken = !!e.detail;
            if (homeTaken)
                setShown((was) => ({ screen: e.detail, round: was.round + 1 }));
        };
        window.addEventListener(HOME_READY, take);
        return () => {
            window.removeEventListener(HOME_READY, take);
            homeTaken = false;
        };
    }, []);
    return SP_REACT.createElement(Guard, { name: "home", key: shown.round, fallback: steam }, 
    // The update is usually started from the quick access menu: the focus stays there.
    SP_REACT.createElement(shown.screen, { handedOver: shown.round > 0 }));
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
// R1 on the page shows Steam's own tabs (the activity feed and the rest) in the place of the panel, in a box
// of the panel's height that scrolls by itself: the page stays locked and does not move. The panel slides
// out to the left as the tabs slide in from the right, and the other way round for B. The panel stays
// mounted (hidden) and so does the lock. L1 and R1 are Steam's own while its tabs show: they change tab.
// During a slide the two sit in the same place: the one that comes later is pulled up over the other.
const BUMPER_RIGHT = 6, CANCEL = 2; // GamepadButton
const SLIDE_MS = 280;
function TabsSwitch({ appid, sticky, children }) {
    const [steam, setSteam] = SP_REACT.useState(false); // which one the player is on
    const [boxOn, setBoxOn] = SP_REACT.useState(false); // Steam's tabs are mounted (also while they slide out)
    const [boxH, setBoxH] = SP_REACT.useState(0);
    const mark = SP_REACT.useRef(null);
    const swapped = SP_REACT.useRef(false); // not for the first showing of the page, only for a swap
    const busy = SP_REACT.useRef(false); // a slide is running
    const [broken, setBroken] = SP_REACT.useState(false); // the panel failed: Steam's own tabs already show in its place
    const [page, setPage] = SP_REACT.useState(null);
    SP_REACT.useEffect(() => {
        setSteam(false);
        setBoxOn(false);
        setBroken(false);
    }, [appid]);
    const panelEl = () => mark.current?.nextElementSibling;
    const boxEl = () => mark.current?.parentElement?.querySelector(".vz-steam-box") ?? null;
    SP_REACT.useLayoutEffect(() => {
        const own = mark.current ? pageOf(mark.current) : null;
        setPage((was) => (was === own ? was : own));
        const panel = panelEl();
        if (!panel)
            return;
        const box = boxEl();
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (steam && box) {
            const done = () => {
                panel.style.display = "none";
                box.style.marginTop = "";
                busy.current = false;
            };
            if (!swapped.current || calm)
                return done();
            busy.current = true;
            box.style.marginTop = `-${boxH}px`;
            const opts = { duration: SLIDE_MS, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" };
            safe(() => panel.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-100%)", opacity: 0 }], opts), undefined);
            const a = safe(() => box.animate([{ transform: "translateX(100%)", opacity: 0 }, { transform: "none", opacity: 1 }], opts), undefined);
            if (a)
                a.onfinish = () => (a.cancel(), panel.getAnimations().forEach((x) => x.cancel()), done());
            else
                done();
        }
        else if (!steam && box) {
            // On the way back: the panel is shown again under the box, which slides out to the right.
            const done = () => {
                busy.current = false;
                setBoxOn(false);
            };
            panel.style.display = "";
            if (calm)
                return done();
            busy.current = true;
            box.style.marginTop = `-${panel.offsetHeight}px`;
            const opts = { duration: SLIDE_MS, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" };
            safe(() => panel.animate([{ transform: "translateX(-100%)", opacity: 0 }, { transform: "none", opacity: 1 }], opts), undefined);
            const a = safe(() => box.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(100%)", opacity: 0 }], opts), undefined);
            if (a)
                a.onfinish = () => (panel.getAnimations().forEach((x) => x.cancel()), done());
            else
                done();
        }
        else {
            panel.style.display = "";
        }
    }, [steam, boxOn]);
    // Focus goes to the first thing of what now shows, tried until it is there (a frame or two).
    const focusShown = (toSteam) => {
        let tries = 0;
        const step = () => {
            const first = (toSteam ? boxEl() : panelEl())?.querySelector("[tabindex]");
            if (first)
                return navFocus(first);
            if (++tries < 12)
                requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    SP_REACT.useEffect(() => {
        const doc = mark.current?.ownerDocument;
        if (!doc)
            return;
        const onButton = (e) => {
            const b = e?.detail?.button;
            const el = mark.current;
            const pg = el && pageOf(el);
            const at = e.target;
            if (!el || !pg || !at || !pg.contains(at) || !el.getClientRects().length)
                return;
            const to = b === BUMPER_RIGHT && !steam ? true : b === CANCEL && steam ? false : null;
            if (to === null || broken)
                return;
            e.stopPropagation();
            e.preventDefault();
            if (busy.current)
                return; // one slide at a time
            swapped.current = true;
            playUi("deck_ui_tab_transition_01"); // the swipe sound the shelves of the home use
            if (to) {
                setBoxH(panelEl()?.offsetHeight ?? 0);
                setBoxOn(true);
            }
            setSteam(to);
            focusShown(to);
        };
        doc.addEventListener("vgp_onbuttondown", onButton, true);
        return () => doc.removeEventListener("vgp_onbuttondown", onButton, true);
    }, [steam, broken]);
    const marker = SP_REACT.createElement("span", { key: "mark", ref: mark, style: { position: "absolute", width: 0, height: 0, pointerEvents: "none" } });
    const hint = !page || broken || (sticky && !steam) ? null : SP_REACT.createElement(Guard, { name: "bumper hint", key: "hint" }, SP_REACT.createElement(BumperHint, { page, steam }));
    if (sticky && !steam && !boxOn)
        return SP_REACT.createElement(SP_REACT.Fragment, null, marker);
    return SP_REACT.createElement(SP_REACT.Fragment, null, marker, SP_REACT.createElement(Guard, { name: "page", key: appid, fallback: children, onFail: () => setBroken(true) }, SP_REACT.createElement(Panel, { appid })), boxOn &&
        SP_REACT.createElement("div", { key: "box", className: "vz-steam-box", style: { height: boxH || undefined, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain" } }, children), hint);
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
    return (SP_JSX.jsxs("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", "aria-hidden": "true", children: [SP_JSX.jsx("path", { d: "M2 12c2.6-4.4 6-6.6 10-6.6s7.4 2.2 10 6.6c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12z", fill: "none", stroke: "currentColor", strokeWidth: "1.9", strokeLinejoin: "round" }), SP_JSX.jsx("circle", { cx: "12", cy: "12", r: "3.2", fill: "currentColor" })] }));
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
    void setupTheme();
    const stopWatching = watchGames();
    const stopUpdates = watchUpdates();
    const stopHeader = watchHeader();
    const stopGuides = watchAchievementGuides();
    // The GeForce NOW add-on talks to Vistazo through window.Vistazo, there only while the setting is on.
    let closeAddons = null;
    const syncAddons = (on) => {
        if (on && !closeAddons)
            closeAddons = openAddons();
        else if (!on && closeAddons) {
            closeAddons();
            closeAddons = null;
        }
    };
    syncAddons(settings().geforceNow);
    const stopSettings = onSettings((s) => syncAddons(s.geforceNow));
    const content = SP_JSX.jsx(SettingsPanel, {});
    announceHome(Home);
    return {
        name: "Vistazo +HLTB",
        titleView: SP_JSX.jsx("div", { children: "Vistazo +HLTB" }),
        content,
        icon: SP_JSX.jsx(GlanceIcon, {}),
        onDismount() {
            active = false;
            announceHome(null);
            markUnloaded();
            removeSounds();
            stopWatching();
            stopUpdates();
            stopHeader();
            stopGuides();
            stopSettings();
            syncAddons(false);
            routerHook.removePatch(ROUTE, patch);
            routerHook.removePatch(HOME, homePatch);
            handOverPage(content);
        },
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
