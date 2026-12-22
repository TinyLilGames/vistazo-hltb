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
    seeAllAchievements: "Ver todos los logros",
    achievements: "logros",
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
    aOpensPageLabel: "Intercambiar A y X",
    aOpensPageDesc: "A abre la ficha y X juega.",
    shelvesSection: "Estanterías",
    installedDesc: "Juegos de Steam instalados.",
    collectionDesc: "Colección de Steam.",
    libraryShelf: "Biblioteca",
    storeShelf: "Tienda",
    libraryDesc: "Una pestaña con un botón que abre la biblioteca de Steam.",
    storeDesc: "Una pestaña con un botón que abre la tienda de Steam.",
    openStore: "Abrir la tienda",
    lastShelf: "Siempre queda al menos una.",
    lookOff: "Tema apagado",
    progressOf: (a, b) => `${a} h de ~${b} h`,
    progressPlayed: (a) => `${a} h jugadas`,
    accentLabel: "Color de la ficha",
    accentAuto: "Automático (de la portada)",
    accentNames: ["Azul", "Verde", "Lima", "Dorado", "Naranja", "Rojo", "Rosa", "Morado"],
    accentAutoLabel: "Color según la portada",
    accentAutoDesc: "Cada ficha toma el color principal de su portada. Con Y en un juego puedes elegir otro.",
    accentReset: "Quitar los colores elegidos",
    accentMore: "Más colores…",
    accentHues: ["Rojo", "Naranja", "Ámbar", "Amarillo", "Lima", "Verde", "Turquesa", "Cian", "Azul", "Índigo", "Violeta", "Rosa"],
    accentDeep: (name) => `${name} oscuro`,
    progressNone: "Sin jugar todavía",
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
    seeAllAchievements: "See all achievements",
    achievements: "achievements",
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
    aOpensPageLabel: "Swap A and X",
    aOpensPageDesc: "A opens the page and X plays.",
    shelvesSection: "Shelves",
    installedDesc: "Installed Steam games.",
    collectionDesc: "Steam collection.",
    libraryShelf: "Library",
    storeShelf: "Store",
    libraryDesc: "A tab with a tile that opens the Steam library.",
    storeDesc: "A tab with a tile that opens the Steam store.",
    openStore: "Open the store",
    lastShelf: "At least one stays on.",
    lookOff: "Theme off",
    progressOf: (a, b) => `${a} h of ~${b} h`,
    progressPlayed: (a) => `${a} h played`,
    accentLabel: "Page color",
    accentAuto: "Automatic (from the cover)",
    accentNames: ["Blue", "Green", "Lime", "Gold", "Orange", "Red", "Pink", "Purple"],
    accentAutoLabel: "Color from the cover",
    accentAutoDesc: "Each game page takes the main color of its cover. Press Y on a game to pick another.",
    accentReset: "Clear chosen colors",
    accentMore: "More colors…",
    accentHues: ["Red", "Orange", "Amber", "Yellow", "Lime", "Green", "Teal", "Cyan", "Blue", "Indigo", "Violet", "Pink"],
    accentDeep: (name) => `Deep ${name.toLowerCase()}`,
    progressNone: "Not played yet",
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

const PLAYER_ICONS = ["dot", "signal", "wifi", "globe", "users", "gamepad", "power"];
const CAPSULES = ["normal", "large", "xl"];
// Cover height in px (the width follows: 2:3). Stock Vistazo is 150.
const CAPSULE_H = { normal: 150, large: 210, xl: 260 };
const AVATARS = ["round", "rounded", "steam"];
const KEY$1 = "vistazo:settings";
const DEFAULTS = { aOpensPage: false, shelves: ["installed"], avatar: "round", capsule: "large", accentAuto: true, hltbShow: true, progressShow: true, statsX: 50, statsY: 100,
    hltbMain: true, hltbMainPlus: true, hltbComplete: true, hltbAllStyles: true, hltbDetails: true,
    hltbCustom: false, hltbTextShadow: false, hltbTextScale: 100, hltbX: 50, hltbY: 45,
    players: true, playersIcon: "dot", playersAnimate: true, playersSize: 1, playersHideOnline: false, playersX: 50, playersY: 0,
    playersRounded: true, playersCustomColors: false, playersBadgeColor: "#4B9EEA", playersTextColor: "#FFFFFF", playersIconColor: "#4CAF50",
};
function read() {
    const saved = safe(() => JSON.parse(localStorage.getItem(KEY$1) ?? "null"), {});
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
const listeners$3 = new Set();
const settings = () => current;
function setSetting(key, value) {
    if (current[key] === value)
        return;
    current = { ...current, [key]: value };
    try {
        localStorage.setItem(KEY$1, JSON.stringify(current));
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

// A game's accent colour: the main colour of its cover, found on the device, unless the player picked one
// for that game in the Y menu. It colours the progress bar and the focus highlight on the game page.
const ACCENTS = ["#4B9EEA", "#4CAF50", "#B8F35A", "#F2C94C", "#F2994A", "#EB5757", "#E9568F", "#BB6BD9"];
const PICKED = "vistazo:accents"; // appid -> "#rrggbb" the player chose
const FOUND = "vistazo:accents-found"; // appid -> "#rrggbb" found in the cover, or "" when it had none
const load$2 = (key) => safe(() => JSON.parse(localStorage.getItem(key) ?? "{}") ?? {}, {});
const save$1 = (key, v) => safe(() => localStorage.setItem(key, JSON.stringify(v)), undefined);
let picked = load$2(PICKED);
const found = load$2(FOUND);
const listeners$2 = new Set();
const changed = () => listeners$2.forEach((fn) => fn());
const pickedAccent = (appid) => picked[appid] ?? null;
function setAccent(appid, color) {
    picked = { ...picked };
    if (color)
        picked[appid] = color;
    else
        delete picked[appid];
    save$1(PICKED, picked);
    changed();
}
function clearAccents() {
    picked = {};
    save$1(PICKED, picked);
    changed();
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
function find(appid) {
    if (appid in found)
        return Promise.resolve(found[appid] || null);
    let p = looking.get(appid);
    if (!p) {
        p = look(appid).then((c) => {
            found[appid] = c ?? "";
            save$1(FOUND, found);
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
    const [auto, setAuto] = SP_REACT.useState(found[appid] || null);
    SP_REACT.useEffect(() => {
        const fn = () => again((n) => n + 1);
        listeners$2.add(fn);
        return () => void listeners$2.delete(fn);
    }, []);
    SP_REACT.useEffect(() => {
        let alive = true;
        setAuto(found[appid] || null);
        if (appid in found)
            return;
        find(appid).then((c) => alive && setAuto(c));
        return () => {
            alive = false;
        };
    }, [appid]);
    return pickedAccent(appid) ?? (accentAuto ? auto : null);
}

// Decky reloads a plugin in place (update, reinstall). Timers and retry loops started by the old
// copy must stop then, or two copies end up doing the same work: they check this before each step.
let unloaded = false;
const isUnloaded = () => unloaded;
const markUnloaded = () => {
    unloaded = true;
};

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
const pending = new Map();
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
    const running = pending.get(appId);
    if (running)
        return running;
    const p = load$1(appId, appName, isSteamGame)
        .then((s) => {
        if (s)
            memo.set(appId, s);
        return s;
    })
        .finally(() => pending.delete(appId));
    pending.set(appId, p);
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
const cache = new Map();
const clearPlayerCache = () => {
    cache.clear();
};
async function fetchPlayerCount(appid, force = false) {
    const hit = cache.get(appid);
    if (hit && !force && Date.now() - hit.at < TTL)
        return hit.count;
    try {
        const response = await fetchNoCors(`${API}?appid=${appid}`, { method: "GET", headers: { Accept: "application/json" } });
        const data = JSON.parse(await response.text());
        if (data?.response?.result === 1 && typeof data.response.player_count === "number") {
            cache.set(appid, { at: Date.now(), count: data.response.player_count });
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
    const [count, set] = SP_REACT.useState(cache.get(appid)?.count);
    SP_REACT.useEffect(() => {
        let alive = true;
        set(cache.get(appid)?.count);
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
const hoursFmt = (h) => (h >= 10 ? String(Math.round(h)) : (Math.round(h * 10) / 10).toString());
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
    if (!s.progressShow || (!marks.length && played <= 0))
        return null;
    const end = Math.max(0, ...marks.map((m) => m.hours));
    const pct = end > 0 ? Math.min(100, (played / end) * 100) : 0;
    return (SP_JSX.jsxs("div", { className: "vz-progress", style: place(s.statsX, s.statsY), children: [end > 0 && (SP_JSX.jsxs("div", { className: "vz-progress-track", children: [SP_JSX.jsx("div", { className: "vz-progress-bar", children: SP_JSX.jsx("div", { style: { width: `${pct}%` } }) }), marks.map((m) => (SP_JSX.jsx("span", { className: "vz-progress-dot", style: { left: `${(m.hours / end) * 100}%` } }, m.label)))] })), SP_JSX.jsx("div", { className: "vz-progress-text", children: played > 0 ? (end > 0 ? t.progressOf(hoursFmt(played), hoursFmt(end)) : t.progressPlayed(hoursFmt(played))) : t.progressNone })] }));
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

// Steam's class names are hashed per build; Decky exposes the current ones by their stable names.
const ad$1 = DFL.appDetailsClasses;
const hd = DFL.appDetailsHeaderClasses;
const ps = DFL.playSectionClasses;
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
${page} ${c(ps.SharedLibrary)} {
  display: none !important;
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
.vz-ring-gem {
  fill: rgba(196, 236, 255, 0.2);
  stroke: var(--vz-reward);
  stroke-width: 1.15;
  stroke-linejoin: round;
}
.vz-ach.vz-platinum .vz-ring-track { stroke: rgba(196, 236, 255, 0.16); }
/* With an accent the ring and gem wear it at rest too, whatever the medal. */
.vz-tinted .vz-ach.vz-ach { --vz-reward: var(--vz-accent); }
.vz-ach.gpfocus .vz-ring-gem { stroke: #fff; }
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
.vz-progress-text { font-size: 11px; text-transform: uppercase; color: var(--vz-muted); }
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
    return (SP_JSX.jsxs("svg", { className: "vz-ring", viewBox: "0 0 54 54", "aria-hidden": "true", children: [SP_JSX.jsx("circle", { cx: "27", cy: "27", r: r, className: "vz-ring-track" }), share > 0 && (SP_JSX.jsx("circle", { cx: "27", cy: "27", r: r, className: "vz-ring-fill", strokeDasharray: `${(c * Math.min(100, share)) / 100} ${c}`, transform: "rotate(-90 27 27)" })), done ? (SP_JSX.jsx("g", { className: "vz-ring-gem", transform: "translate(10.2 10.2) scale(1.4)", children: SP_JSX.jsx(GemShape, {}) })) : (SP_JSX.jsx("text", { x: "27", y: "27", className: "vz-ring-text", dominantBaseline: "central", textAnchor: "middle", children: pct(Math.floor(share)) }))] }));
}
const pageOf = (el) => el.closest(`.${ad.ScrollContainer}`);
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
    if (!page)
        return;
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
    const limit = el.getBoundingClientRect().top + height;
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
const Panel = SP_REACT.memo(function Panel({ appid }) {
    const [ach, setAch] = SP_REACT.useState(cachedAchievements(appid));
    const [achFailed, setAchFailed] = SP_REACT.useState(false);
    const facts = getFacts(appid);
    const root = SP_REACT.useRef(null);
    const accent = useAccent(appid);
    // Re-fit when what we show changes (achievements arrive later) and when the page resizes.
    SP_REACT.useLayoutEffect(() => {
        if (!root.current)
            return;
        markPage(root.current, true);
        fitPanel(root.current);
    }, [ach, achFailed]);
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
    return (SP_JSX.jsxs("div", { className: `vz-root${accent ? " vz-tinted" : ""}`, ref: root, style: accentStyle(accent), children: [SP_JSX.jsx("style", { children: pageCss() }), SP_JSX.jsxs(DFL.Focusable, { className: `vz-cols${ach === null ? " vz-solo" : ""}`, "flow-children": "row", children: [ach ? (SP_JSX.jsxs(DFL.Focusable, { className: `vz-ach vz-${medal(ach.achieved, ach.total) ?? "none"}`, noFocusRing: true, onActivate: () => DFL.Navigation.Navigate(`/library/app/${appid}/achievements/my/individual`), onOKActionDescription: t.seeAllAchievements, children: [SP_JSX.jsxs("div", { className: "vz-ach-head", children: [SP_JSX.jsx(Ring, { share: share }), SP_JSX.jsxs("div", { className: "vz-ach-sum", children: [SP_JSX.jsxs("div", { className: "vz-ach-count", children: [SP_JSX.jsx("span", { className: "vz-ach-n", children: ach.achieved }), SP_JSX.jsxs("span", { className: "vz-ach-of", children: ["/", ach.total] })] }), SP_JSX.jsx("div", { className: "vz-ach-label", children: ach.achieved === ach.total ? t.platinum : t.achievements })] })] }), next.length === 0 && (SP_JSX.jsx("div", { className: "vz-ach-note", children: left > 0 ? t.hiddenLeft(left) : t.allEarned })), (ach.recent ?? ach.rarest) && (SP_JSX.jsx(AchList, { caption: ach.recent ? t.mostRecent : t.rarest, items: [(ach.recent ?? ach.rarest)] })), next.length > 0 && SP_JSX.jsx(AchList, { caption: t.upNext, items: next.slice(0, 1) })] })) : ach === null ? null : (SP_JSX.jsx("div", { className: "vz-ach vz-ach-quiet", children: achFailed ? t.achievementsUnavailable : t.loadingAchievements })), SP_JSX.jsxs("div", { className: "vz-about", children: [SP_JSX.jsx(GameBox, { appid: appid, name: facts.name }), ach === null && SP_JSX.jsx("div", { className: "vz-ach-quiet", children: t.noAchievements })] })] })] }));
});
// A captioned list of achievements: the badge (in color when earned), the name and the share of players.
function AchList({ caption, items }) {
    return (SP_JSX.jsxs("ul", { className: "vz-next", children: [SP_JSX.jsxs("li", { className: "vz-next-cap", children: [SP_JSX.jsx("span", { children: caption }), SP_JSX.jsx("span", { children: t.players })] }), items.map((a) => (SP_JSX.jsxs("li", { className: "vz-next-item", children: [a.image ? (SP_JSX.jsx("img", { className: `vz-icon${a.achieved ? " vz-earned" : ""}`, src: a.image, alt: "" })) : (SP_JSX.jsx("span", { className: "vz-icon" })), SP_JSX.jsx("span", { className: "vz-next-name", children: a.name }), SP_JSX.jsx("span", { className: "vz-next-sub", children: !a.achieved && a.progress !== null && a.progress > 0
                            ? t.progressSoFar(pct(a.progress * 100))
                            : a.globalPercent > 0
                                ? pct(a.globalPercent)
                                : "" })] }, a.id)))] }));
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
    store: { capsule: "data:image/jpeg;base64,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", background: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHCAkIBgoJCAkMCwoMDxoRDw4ODx8WGBMaJSEnJiQhJCMpLjsyKSw4LCMkM0Y0OD0/QkNCKDFITUhATTtBQj//2wBDAQsMDA8NDx4RER4/KiQqPz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz8/Pz//wgARCAIFBkADASIAAhEBAxEB/8QAGwABAQEBAQEBAQAAAAAAAAAAAAECAwYFBAf/xAAXAQEBAQEAAAAAAAAAAAAAAAAAAQID/9oADAMBAAIQAxAAAAHzY7cVlqALCyyApZSCFlqCALLABZagFlEsBSWUiwCLLKWUASwAssAKCUJQiwAssBQlICyhLABZSWBZRLAsLLAIqWoUSgCAWUllJQEAFlIUhQBKJQRSUCUEKAAACLCygAAAQoAJQAFJLCpQAAACKEoAAASgCUAAAACUJQgqCoKiKlogqCoioKSqgqUIKgpCoKlCCoKAAlCCoNRCoKAAlAABCoKlCCoKQqCpQgqUAJQQqCpQlCUEKlCUAEKAgqUIKgoCUAAWAAgoAABCoNIAFgAAsAlFgAAAAsAAABYLAELYBCgAAWAQ0gAgFlIACyyAFlqWBZRACLLKAWURSCLLKKJQiwWUSwsoJSFIUEFgpCgAIChLABZSAAsoQiikCpSKEsKCCFKhSKEohQlAAAIoAlgqCgAAJSUCUiwoCUAAAAAAAASgAAAAAAAAAAAAAAAAAAACUASKWUIqIoSiKqUAJQAioSqiiUIoSgCKJQlCKAEolBKIoSiKAAAJQihKJQlCKAAEoASiUEoShKIoAAlACUJQAihNQiiVTKgBKAAEoFIABNQAWUgACwAFIAAsABSFIUiwLAsCiKIAAsABSAATUACiBBSKMrFWUhSCLLAKWWEWpZSLAIssoBQgAiyyrLBQlBLCygACUJYKQWCgAAAlBKICgiwAoAJZSWCpQQUEsAFlAJUKBLBQlABKJUKBKJQAAAAAAAShKAAAAAAAAAAFlIAAAAsAQVYACwABUgUAAEABQAJYFliClgssLKJZSVBZRLCxRLAsKliFqLIpKqCpSUIUSwqCgAQLLAsKAAAQApABZQlJZQCWUAlQV66X4f3vQOe/mY+ul8t57+k87P5m+x8fpzllqVCwLKIsKlCUAAlAlJZQAAAAAAAAABZSAAAAAAALABYQFAAAsAEFWAABAUVIAFAABAUAAiKlCKqCkKgqUIKAgqCkKlCWCKqCgJQlBCpQAAAAQpCpQABYBCpQQqCpQlAACUJQdo9F6jOuXVYlec/f5/WZ+r537NZ9b4H7/wCuXww6YJ9GPnvRfLX8L6X7T4D7/wCE+c+j+4+A+/8ACTJ9o+K6cqr6f444WfsPxv3fhoAACwAFgAAsABYABDUAlFgWEBbAAWACoSoKgpBYFhVgAsEsCoKgsCwWwRYAKgBYsFliLKApABZSFJZSWAsLLBZYllIWosLKJQARSVCgAlBKJQAhQACUCUihKIsKlEBZRLABZR9z4X6pf6O8597l06nyT4k+D+npz/N92/nPoep/L+vn0/mWP1/k68n9I/m3rM6+Zz9X5o/N6Hxvoq/f536Pnj1h9bN8z8b13jtZ/T/Q/NcJq+e994G59ny7fuxv+fe48x7HWfhea9L5myjUAAAAAAJQAAAACwAAAQFAAAAABALAAWUgUCyxAFgBQSwUAEAWACKWUIolBKIolACUJQihKIolCKgKAAAAALAAAAAAAAAUkoShKJQlUkolACKJQS/oj83T2Hnpb+j4nSs9/v8Ao835f1ukxux86PCczvyfW+V6XN/F6b5/wJfn+i879PU/b5/6XzT1f5/yfTzfhfi9X5yz3H5fkefmv6P4XtU+983n8o/oPl/zflPsea+p8vUCwsAAABSAALAAUgCwKIVJRYsQFLAEKIFKSKIUSwFJZSKIsLLAsFlIogCwLAogUpIBLFqUgFgssBYllqAUJULCLLKqCpSWUSgQoAACUAlAAAAAACUAEsKlEsKgoIUllEsFCUII9j93+ae4xv4WvYYl+X9mWVLmW+F/b5vpzU3kABKICglABKACUAAAAAAAAASwoAAAAAFgAAsEBVlSAAAAssAKlIACwABSAALAFBAUAEQVZSKIoSyApQAllhKoiLKoAlAEoAJQACUAAAJQiwsoJQAlJQAlgsoiiWUiiUAEsFAlJrNPv/e8Ezf6Vj+bpfbeb+csDUllBCgSwUiWWkoAEKgqUlgoAAAABSAAASgUgAAABUgAWwQFABAAACwAAAAAAWAACwAAUEFIAlUlglolLAJYCiUAAJQQqC2AAlBCgAJQCwCUAAAEKAAAAgoACCgEKAQpCpQgoBCpQAgoCUJQQoCUIKAAgqUAAsABYAFgAAsABYAFgsEAWAFqCwQFWVIFAqEApCwFlECwLAAWUgKgssAFgAqBYAUCFAAAJQAACJZaShLCglCLCgAAJQlEsKACUABCgShKAAABCgAASwoJZQAlCUSwqCyhAoBCgEFlCUhSKAAAAAAAAAAAACwAAAAAAAAAsEAWUgUEBQQAAUgALAAABQSywAAAFIDV+imvnX6Gj5j6I+bfo0+dPqYT5r6RfnX9+j5s+jT52v36T5k+js+Y+jT8GPp5PnPol+dr9+k+Xfo1fmvpVPmz6UX5z6I+dfo6T5d+iPnT6Q+dPp5X5r6Oj5uvok+bPpw+bfo0+bn6uT5l+jV+fPpyz5j6SPm6+hT5d+iPm36JfwZ+lE+c+jD59+jD50+lF+dfoU+fPpZPnX6I+dfoaT5j6NPm39+j5r6MX576FPnz6cT5r6NPma+hV+ZfoD58+lT52fqZPnz6UT52v36PmZ+kX576RPn5+nk+c+kPm36NPlvpw+dfpSvn5+pk+a+kj50+kPmvpQ+dr6FPmPo0+dPpq+dj6kj5r6UPm7/fo+XfpD50+lD58+rivm36UPm6/fuPlvoj50+mPn5+pmvmz6mY+bv9+z5b6NPma+jT5r6Ur5r6KPwY+pg+dfpWvma/f0PlPpU+ZPqQ+dn6uI+dfo2vmX6VPlvpD5r6Uj8GfqZPmvpQ+dr6Gq+W+lT5l+huPlPpw9tfKXn09TfK09S8qr1U8sj1Ty+a9U8pY9U8rT1LyqvVPLD1LytPUvKj1Ty8PUzy8PVPK6j1DyqvVPKo9U8vmvVPKI9W8rT1LyqvVPKo9U8vmvVPKo9U8ruvTvLSPVPKU9U8tD1Tyo9U8vK9S8sPUvK6j1DylPVPLQ9U8vk9U8rT1LytPUvKU9U8rD1by+T1Tyo9U8ps9Q8qPVPLWvUPLSPVPKj1Ty+T1Ty2T1by1r1DyiPVvKw9W8vD1Lyo9U8ps9Q8rD1byo9VfLZr1bydj1bylPVPKD1byg9W8tK9U8rI9W8qPVPKU9U8ps9Q8rD1byo9U8tk9W8oPVvKaPUvKU9U8oPVvL4r1bylj1Tyuq9Q8rI9W8qPVPLSvVPKU9U8pY9U8no9U8po9TfKQ9ZPKU9U8tk9W8oPVvK6r1LyaPWPKQ9ZPLQ9W8oPVXylPVPKD1bykPV3y0r1U8pY9W8pT1U8qPVXyej1N8pD4i3rzzrOzCiKNY1DF0JqbOaialMrAUuekMFJrPQ5zVMrDfPpkkWJubrmok0NY3ky0M9M7OWlMrDeOmCKNZsEozvOzC0zYLNZCjO86MNwkuhjrgk1InTOq56lM6aJnWAWNY6YqNQWaMLILauOmCLTO8dDm1CLS46ZMqGs9DnKAN8+mTK0lUzUG8bMTUCw1z65M2iamznLTNU1jeCLSbgzLA1BOmCKM9M6MKJpSTUTF1F1jpgjQmps5zUEtNc+uCLBrPQ5zQzVN8+vJLm1VaTm1lWs9DlbC65i6xuJeeqslOmWTec0u+XQkkjdxaIiazV3m5ssiOl56ozSyDpjWCs2LvnusazI3IrpjWQyjWufSokNJDpjWRcjty1gqC75bIyN5g3m5NSUu+ei5kNSDrjXM0yL05bMWWGsWrLg1cjpnWRINsbMXNiorrz1zNs0dOejKQ1cw6S4NMjVxszZDUuTomDUg2kN4gvTloMi6xTplgtzDe+eiXnorI6c98zSQ3rGjOudNMjri4NMi756DNLcaNZzS3I6Y1yNsi9OXQjFLIOmdczclG+WyRDbFOuXNNMl3rnQg1vlpEyWwlazuzFBLI6ZZqgb57MxomsbjKUiq3z6cwJbrGkiqRDpz3iLLKbzYzZSWWt43gssJvOzCwKNY6cyyw3jWSNZi6zayBc6LNZBC757MgQjpz1Kk3kusbMFJZombIsWt43kSwaxuMpqsiXpjWLKBrOzKUktLnpzEtGpTFaMs01neSXNKCAnTHQ5rCakOmbksQu8aMWwmpDpjeCVTO8bMpSazo1nfNAWdeXQ5qJvGi5sBTWd4RnUVvOzmUlDeN5SEVrPQ52UJTWOnI3nULZUyRdXGiSw6TFNXGyXnTczTeLg1cw1vlsiDWueyXA2xDtz1zN3FLrlsXMNJmO2ZitySN656oyNMjrlg1cDWueisDcyOuLg3Mjebg2yNawLMaNMjZzOsxTTnoMo0za6YuTUgvTjsXmN3nTeZDczDtlkqZN747EzTTFOmbg0yN649BMU3Jk7ZkNOdN65aFwNSQ7ZvM2zDdxDWsDWudLcQ2zk6ZQ0yNa59DLI1cw65mTpOdNa5dAxDd56OmWS3mOmuWyMaLrn0GZDbFOuGDpMw1049CXA0wOuWDcgu+WyzNLeY7Y1zNzNN646RrGV3eegglBvnszLAI3nWKpC9OWzMsLrOiZ0JKN894LNZLvn0MIioOnPpipQusbMILA6Y3zKlNaxTIIsjedYLFKSiBvGzFg1A3z3kllhrG6wsKlN895JUG8dDnNCWUuN5AOnPWCoLrOzmoJo1z6cyoLvGjKUamTedZIsG8bMxC1k641gpDQCQus6MWCpTeNZALc7OeoFg1nphM25W759DBC2Q6c94KUm8dDnZRrGiRCpo3z1guoLcdDnNQSjebkAu+ezMsCjebkJRZSELrOzBA3DO5o53UMthjrkw2MdJTndDHTOzmshNqc+2YzNympo5NyGekq464MzSJuarldjDcGemTN0M205tDK0uOmTLQuOmTK0zps4tjFtJntzJnoM6mzk2MNhncOd0M9M0w0MatM56ZJaGO2DNozq6OU0MtC46w53cMbUw2M56ZLjrgk3BuU5tBjVGdwytJOkObQmmjk1TF0GeuTndUxqbOc3CNC43DF0OfbOzjdCZ3STcOero57U5W0zbs5zpDM3C46ww3Ex0zteTcI1DWOuDF0M7mjm1TE6QZ68yTdMaaOV0M7mzlOkMpRrOjOd5NZo1LDGgnTnsiQu8bMpSEjedYKQu8arK5KlN41g1JRvOjNyFg3mwIGs0lzQDU1zFiXeNZSim8aMXNixa1jpglmjO8dDEsFg3LgsmhvnszLBZSEKg6Y3gJRrOjKBZTWd8y2CdOXQklCDUuRZSbxszAJTed5JYKQsBvHQ5aglQ68uvMEL057MyUsuTrz6cwlGsbMpSpTeNYKQdeWzBRrGi5sEQ643zKlJvn0JmhKN8umCsi9OfQxYLkOmbklBQZ1kuppMSlSwusbMA0g1nWBKGs7MywnTGzCoZpenPpmzKhrHQxmhYjWdSpVJqUyCUNZ1DKhrGzCyKWtZ1gQN51gWUm8bMAJTpz3gtgax0MZolDeN4M6iG8dK5gbx0MS0iDeN4FzRrOjILNQ1m5LFJrOzBSA1jpkRSdMaMywlsN51kii2CILvGjOsUsDWdYJqUnXns5rCyjWdYFlJtTnpBUNZ1gsonTHQ50JvGhnUJKOnLrzJbBrOzFlCw3jfMLTO+fQzNQA3jfMtgbxokBrOjEo3MjW+WwyNzMOmbk0zDpeWxILrGgzDo5U7YYNsDd57DA252OuWK2zTWuWhcDczDri4N3lY3vlqlwNzI3GDbFN5uDcxTeuWyXnTTFOsYOmMjeuWxMjpMw6RzNIN3nSsDo503Mw3IOmZk25jpeWwzTUzTplk0xS65bJrnTbA65ZNzMN3nosxo0zDomDbFNsU1Mw3vlsMDTFOmbg1eY3vlsjNLcDrmYOrkOmuPQa401cDrmYOjnTXTjsMjW+OjTOTbA6ZYOuc03rjst5k1Ml65mTbIvTjotwNzA7YvM3cDpedQyXVxoXEALrGzCWJRdTWLFgbx0OdZNXOiSwA3z6YLKGsaMgXNNTWSWUb56JAmgs1gLTO8aJNZCWN43ilzo3z1kAbxoyBc01nWCywbxszc0sDWOnMsBvGzMBZSWwQN43gJSbzokBYN41klUms7MJozbk3NZIlGs7MXOiW5N51gVDcCXNGs6MwAOmNYKBrOzMlJZTfPpzKCdefQ52AlNY3gsob59DCwuueyZ0Eo1jWRNQdOXY5EKDeOnI1ZBrOzFlCDpjWCywtzoxZS6xoQI1TG2jmtMzVLy7ZMXYxtTi3Y57brk2MXULjrzI0MauzlOkMXcLjrDnaM6aOd0MOgmemTM1TGro5NjDVLz65MtQuOuDF2Oe2jldDDdGOvMjQzpo5a1Tnd5GOuDDYzto460MW0w3DM3SY7YMOkJXQ4twk0GekM56Qzto5NDLVJnrkw3CaaOdoxq0meuTm2JNjm3TG1OdoxdjOe2TDosxqal5NwjYY64MtDG50OU2Od6CY6ww1TG7TnNU57tM56Dm6QY64MtjG2zi2MXQTeTK6OenQ4ukMNhjtgxdjGmjm0MbdDlOlTiuVbmjBItitxkqBvGjJSazszLCxDed4FlJvGzFkKDedYJQbzozEKo3y3klBvGjIItNZ1glDWN5IBvOjJADpz3gayLrGhILA3jUIsLrGzFQFJULA3jeBGiazsxKAN51zKUms6MKAN51glUz0zozFEsNZ3kiw3AymhrOjFlLlDtz1ksQbxsxbkoN43gRRvn0MpCkOmNZBSazswC3OiQFQ1z68xQb59DEolsOnPpgllM6mjMoqU1jeBULZRILvl0JELAbxozFFC53gFG+ehlC6zozYEU1jeQBrOjKUqDWenMms6JvOjnZSoN41kllJvGiEKQ3nWQDWdYLLBvOjMsLEOnPeQom8bMWUA1LkQLrGzMQalEsLA3m5FQtmzlQUNc95FgbxozKIsOmNZFgazskCFN41kllKsM2C6xswoSjWOmAsLvl0MIKQ6Y3zAHTGjICDpnWBLozrOiRSWUSwsQ6c+nMLC759DCURTpjWSLBvGznqUA1nWCoGpoyuS6zoyC3A1rnoXnTbFOmcw3Mw3rnSsU3rjsrmOkyOjOTbFLrnsTMNs5O2WDWudN65aF57JcU6YuTV5w6a5aLcQ6ZzDtHM2yOmZCs01rlosyNyQ65mTpMDe+VLMjVwOuZk3eY3vjsTI1rnTpmQtyNxk1MDeuWwwOjA64ZNJk3rGia5jcyOuWDpnI3vj0ExTTFOmWTTMOiQrMN65aNTA3cZO+Zk0xTW+HQXGTq5jthg2zDreegyLcDrhk056Nb47LeY3edN4uTTI6ZvM6556Nb5dBMDTGjriZN3mN656JrnTTno65YLcDprjorMOmuOxJAmibzs5kNRDed8ygazoyQ0zoSBc6NZ3gsQ0aOaiA3jeRFJ05dTEUlQ0QihvGjMoA3jeACzWC3OjPTnswAo1jpzKgazsygsUud5ImidOXQwgtaJAS0Y6YEobzTKwmoOnPeSAdOXQwDUDWd8y2BvNMkCw3LCSw3mwShvOjnrNEU1mwJSdMbMRSVDeN8zQHTnsyzsxbDWOnMUJ157OdQ1rNSZ1FQOvPeCalGsbMWCyw3jeC5tG+ezOdQqDpz6YI1BrNEgbzSEDkOm+A6zmOjmO2Mw6uQ7a/OOjmOm+A6zmOl5DvjmOkwOm+A6zmOjmO+MQ6OY6b4U6TmOjmO+eQ6zmOm+A6OY3rkP0c8Q3rkO05w6uQ6a4025jo5jvjmOjmOl5U3eQ6uQ755w6OY6a4025jq5DrnA6OY745jpeQ6a403MDeuQ74xDo5jpvgOs5jeuQ74xDbA7XhTV5jrnA7zlDrOY63iOs5jrv89NuY6OY7ZxDreI7a/PTo5DrOY755w6uQ6b4U1rkOrkO+ecOrlTpv8APTbmOu/z06zkOrnD9PPnDpeQ67/PTpnA7TkP0c8Q7TlTp0/NTq4jpeVP0c+Y6OQ7XhTpOY6dOA6zkIBYAALLABZSAWAACywAWUgALLABZSAAssAFBAAssALAWBZSAAssAFlIACywAWUgALAAssAFlIACywAWUgBRLABZSAAsogLKIBZSFECywAWUgALLABZSAAssKgqUgKlEsAKQsoAgALLACgAEKCWUAAAAghSoICgAFCAAACLCgFIgoCwAFCAAsABQgALAAsACggALAAUIACwAhSoIACgLAAUIACwAFCAAsABQgALAAoJQlCUICwAFCAAsBQAgAALAUJQAgFBAUJQQFBAAoAJQQKABAUAP/8QALhAAAQIEBQUBAAMBAAIDAAAAAAERAgMSIBAhIjEyBBQVQUIFEzNwNCNDkKCw/9oACAEBAAEFAv8A8CaR0U6eS/ypSCdB0pF+d0yk38onSZkmL/Qei/PSC6ZBDMg63ol6df8AP/yult6v9KiL+b9BTp/0oki0zJfWdOvTz/8APZMtZs6GFIYcf0Zqyuk6WGCR0y9f1KxRqnW9L+RNWKV+lJ/l6XHp+jm9QeJmNP6Sd0503RzOpg8VOPFTjqejj6aHpekj6lPFTjxU4iSmMlfnTpkuZAsuM6bopnUS50qKTNOm6ePqY+q6aPpl/wAm/IgfqrP1eoSZMb+b8g6JP4uk/Gh1KjpGlMeC/wDh6fyXU1dX1sXUwdP1czp4Pz+rmdRM/Q6ub087qOrmdRD+Nw67rZ0jqfJ9QRLVF08v+aescMEX68qmcfj/APL+vJeWfmSf4+l/Z/s/yaRPmSI5H6kKkuZBMQ/Q6nt5RInx9PM7zplWOZP66Z00hOnkHVf9eHR/owURyOm6lOt6FenQ/G/u/Y/6D8bhOldLFM6mT0adMfjytX6HUKn6HWwdx0R+P/ywRp1CSumii62Ka3V/s/2f5RBFFBFF13URQp08HUpFCsMUiRMnxyPzpMuGCCGBMJkVU3Bfz+oo6Xpeqhn/AKConRH43937H/Qfjf1/o9POmdX2fUCoy9NBD03RrP6BVkzJUyHrJX8PVfj/APLBO/h/WoggmdJNWd+t+1/Z/k0iNJc+d+bJmE/op0jCWqwzOpkQzv1ZcuCVBj183+LpMEyWX+qrL+tKbqurj6lTouqTpo+t6lOpmHRdYnSw+WhPLQiTIe56r9H+aQdF1XbRdb1MHUr0fXJ00qdH/JOmdfMmdN0s7+DqOu6pOqi/yf8AL6muXMgSZLilQSCXF0UiLopMxI7P0Op/nn/59DEsEXR9bD1CLmiQQQ2euv6+tP8AQE36f9OZAS+v6aMSbLUinyYSb+nIhOp6yb1H/wBFVhhinJikYYWEYYYYWHOkYYSEpGGKRIM6SkYYpyYpGGKdLDDDFOTFJSUlOVIwiFJSUjDFIsOphikSF1pKRhhIRhhhinJikYYpyYYYYpyYYYpFhzYpKSkpzYpGEhzYpGGEhzYpKRhIXVikYYpyYYpGKdLDFIwsOTDFJSLCwwxSImbZsMMJDnSMUjFIwwwxTkwwwxTkxSUjCwjDDDCwjDDDCw5sMMJDnTnSMMJDqEQpGEhyYYpGKcmGKSkWHKkYYYWEYYYYWFlYYYSHNhjt552887ecdvOp7ecdtOO3nnbThennHbTjt552047aeL009+2nnbTjtp4nTz37aedtOO3nnbzyHp579vPO2nHbzjt54nTzm7eedvOO3nHbzjt51PbTjt552047acdvObtp52887ecdvPO2nN2047aedtOO3nC9PPO2nHbzztpx284Xp5z9tOO2nnbTjt5z9vOO3nnbTzt5wnTzn7aedtOO2nnbTzt5zdtPO2nnbTztpx209u2nnbTztp52087aedtPO2nnbTztp5205+3nnbTzt552887acdtOO2nnbTxOmn1dvPO2nnbTztp4nTTqu2nnbzztpx204Tppz9tOO3nnbTztp5205u2nnbTzt54vTzzt59PbTztp52047eeL0047acdtPO2nHbzxennv2087aedvPO2nv2887aedtPO2nkPTzn7acdvOO2nHbThOmnHbzztpx2087aedtOp7aedtPO2nnbTzt51Pbzzt552887eeL0047acdvPO3nnbzxennHbTzt5x2087aeL089+2nHbTjtp4nTT37ecdtPO2nnbTxOmnP2087aedvPO2nnbTm7aedtOO2nHbTztp1PbTztpx2887eedvPbt552887eedtPF6ecdtPO3nnbTztp4vTTn7aedtOO2nCdNOftp79tP8A9J8lNPJTTyU08lNp8lNPJTTyU08lNF/RmoeSmnk5p5KaeTmi/pTX8lNPJTTyU0T9Kaq+Smnkpp5KaeSmifozVPJTTyU08lNPJTjyM08lNPJTTyU08lNPIzW8lNPJzTyU08lNPJTafJTTyU08lNPJTTyM2nyU08lNPJTTyU0X9GaeSmnkpp5OaeSmkX6U1F8nNPJTTyU0T9Gaq+Smnkpx5KaeSmifpTDyc08lNPJTTyU0T9Ka3kpp5KaeSmnkpp5Ka3kpp5KaeSmnk5p5Ka3kpx5KaeTmnkpov6U08lNPJTTyU08lNPJTTyU08lNPJTRP0pqr5OaeSmnk5p5KaJ+jNVfJTjyc08lNPJzRP0pqr5KaeSmnkpp5KceSmt5KaeTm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Oar6fPY/JVFan0HstKDv9h/PK53JR3rr0X29VPxFvzPS2X+J2ucnNOfU5+l8H/Y5uTm36pwarM3PoIyObebuR7fTTklDluvROPM/N9Pn+7Tp6bz4ujUhqcHKrfdzQa5G+3knLg9FYrvd+58pfufJX7n4jm8093PkL6bWK3n+/By+33IthrkYrVT9xWKxXdecj38uXuXmfhKiRyVRPU5c+QxUZ7fb/FH4L1+Jsfug5jocnI/C/q/SVW/4+q093pe/1vU/xQf/AFHr/Mfb6U8m5Gx/H6OavJUPa74fU+n1Op8LWpslHUX0vRX4bu+v8g9Dl6qe9Prc+Z7f9jp6jfufF6rU7nwc3qcnLyb/AMU/9i6n6Nev6nljLhJ+tnCT9GuElKYyUzSvXCSlMFE46dxp3GncfIcadxp3Gncadwn5DjTuNO407jTuPkOPkOPkONO4+Q407vsadxp3GncfIcadxp3Gnd9jTuF/Id9jTu+xp3Gncadxp3Gncadxp3GncfIcadxp3Gncadx8hxp3Gncadxp3HyHGncadxp3GncfIcadxp3GncJ+Q407jTuNO407j5DjTuNO407jTuF/Icadx8hx8hx8hx8hx8hx8h32NO407vsJ+Q407j5DjTuNO77HyHGncfIcadxp3HyHfY07jTuNO77HyHGnd9jTuNO407jTuNO407vsadxp3HyHGncfId9jTuNO4X8hxp3Gncadxp3HyHGncadxp3GncJ+Q407jTuNO407jTuNO407jTuNO407jTuNO407j5DjTuNO407jTuF/t3Gncadxp3GncfIcadxp3Gncadwn9u407jTuNO40zhPyHGncadxp3fY07hP7dxp3fY07jTONM407lNO407jTuPkONO407vsadxp3Gncadxp3Gncadwv5DjTuNO407jTuNO77Gncadxp3GncJ/buNO407jTuNO407oNO407jTuNO4X+3cadxp3GncJ+Q407jTu/knIwyMMjDn7GGRhkYZGGRgnwMMjDIwyMMjDIw6MYZGGRhkYZGGRhkYZGGVhkYZGGRhkYL8DDIwyMMjDIwyMMjDIwyMMjDn7GGRhkYZGGRhkYZGGRhkYZGGRhkYZGGRhkZ5MjDIwyMMjDIwyMMjDIwyMMjDIwyMMjDIwX4GGRhkYZGGRhkYZGGRhkYZGCfAwyMMjDIwyMMjDIwyMMjDIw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" },
};

const isRomm = (c) => /^RomM:/.test(String(c?.displayName ?? ""));
// Read from this Deck's own Steam collections every time, so each person sees theirs.
function availableShelves() {
    const collections = safe(() => collectionStore.userCollections, []);
    const out = [{ id: "installed", label: t.installed }];
    // Favourites and collections the user made (or a tool such as Steam ROM Manager made for them);
    // Steam's built-in ones (installed, soundtracks, uncategorised…) and Tender's RomM ones are left out.
    for (const c of collections) {
        const id = String(c?.id ?? "");
        if ((id === "favorite" || /^(uc|srm)-/.test(id)) && !isRomm(c))
            out.push({ id, label: String(c.displayName ?? id) });
    }
    out.push({ id: "library", label: t.libraryShelf, link: true }, { id: "store", label: t.storeShelf, link: true });
    return out;
}
// The shelves the home shows; never without a real one, so L1/R1 and the row always have games to stand on.
function activeShelves(enabled) {
    const all = availableShelves();
    const on = all.filter((s) => enabled.includes(s.id));
    return on.some((s) => !s.link) ? on : [all[0], ...on];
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
    SP_REACT.useEffect(() => {
        const saved = id ? savedCount(id) : null;
        setCount(saved);
        if (!id || (saved && Date.now() - saved.savedAt < DAY$1))
            return;
        let live = true;
        const timer = setTimeout(() => {
            loadCount(id).then(() => live && setCount(savedCount(id)));
        }, 300);
        return () => {
            live = false;
            clearTimeout(timer);
        };
    }, [id]);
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
const openStore = () => tryDo(() => DFL.Navigation.NavigateToSteamWeb("https://store.steampowered.com/"));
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
    tryDo(() => DFL.showContextMenu(SP_JSX.jsxs(DFL.Menu, { label: game.name, children: [SP_JSX.jsx(DFL.MenuItem, { onSelected: () => (running ? openPage(appid) : launch(game)), children: running ? t.backToGame : t.play }), SP_JSX.jsx(DFL.MenuItem, { onSelected: addTo, children: t.addTo }), SP_JSX.jsx(DFL.MenuItem, { onSelected: accentMenu, children: t.accentLabel }), hasSteamGridDb() && (SP_JSX.jsx(DFL.MenuItem, { onSelected: () => tryDo(() => DFL.Navigation.Navigate(`/steamgriddb/${appid}`)), children: t.changeArtwork })), SP_JSX.jsx(DFL.MenuItem, { onSelected: () => tryDo(() => SteamClient.Apps.OpenAppSettingsDialog(appid, "general")), children: t.properties })] }), target));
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
    return (SP_JSX.jsx(DFL.Focusable, { autoFocus: first, className: "vh-cover", noFocusRing: true, 
        // Steam's own focus event: the browser's onFocus doesn't fire while the window isn't
        // browser-focused, but the gamepad selection still moves.
        onGamepadFocus: (e) => onShow(game.appid, e), onActivate: a.run, onOKActionDescription: a.label, onSecondaryButton: x?.run, onSecondaryActionDescription: x?.label, onOptionsButton: (e) => openGameMenu(game, running, e), onOptionsActionDescription: t.options, children: SP_JSX.jsx(Img, { srcs: portraitUrls(game), className: "vh-art", lazy: true, fallback: SP_JSX.jsx("span", { className: "vh-art vh-noart", children: game.name }) }) }));
}, (a, b) => a.game.appid === b.game.appid &&
    a.game.name === b.game.name &&
    a.game.steam === b.game.steam &&
    a.first === b.first &&
    a.running === b.running &&
    a.aOpensPage === b.aOpensPage &&
    a.onShow === b.onShow);
function Home() {
    const shelves = activeShelves(useSettings().shelves);
    const [shelf, setShelf] = SP_REACT.useState(() => shelves.some((s) => s.id === lastShelf) ? lastShelf : shelves[0].id);
    const [games, setGames] = SP_REACT.useState(() => loadShelf(shelf));
    // On the library or store tab the row holds one picture that opens it, not games.
    const linkShelf = shelves.find((s) => s.id === shelf && s.link);
    const link = !!linkShelf;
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
    }, [shelf]);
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
    const gameAccent = useAccent(focused?.appid ?? 0);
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
    return (SP_JSX.jsxs(DFL.Focusable, { className: "vh-root", "flow-children": "column", onButtonDown: onButtonDown, style: { ["--vh-cover-h"]: `${CAPSULE_H[capsule]}px`, ["--vh-accent"]: gameAccent ?? (link ? ACCENTS[0] : "transparent") }, children: [SP_JSX.jsx("style", { children: homeCss }), SP_JSX.jsx(Friends, {}), SP_JSX.jsxs("div", { className: "vh-stage", "aria-hidden": "true", children: [SP_JSX.jsx(Hero, { game: focused }), link && SP_JSX.jsx(Img, { className: "vh-hero", srcs: [LINK_ART[shelf].background] }, shelf), SP_JSX.jsx("div", { className: "vh-fade" })] }), SP_JSX.jsxs("div", { className: "vh-title", ref: titleRef, children: [linkShelf && (SP_JSX.jsx("div", { className: "vh-enter", children: SP_JSX.jsx("div", { className: "vh-name", children: linkShelf.label }) }, shelf)), focused && (SP_JSX.jsxs("div", { className: "vh-enter", children: [SP_JSX.jsx(Img, { className: "vh-logo", srcs: logoUrls(focused), fallback: SP_JSX.jsx("div", { className: "vh-name", children: focused.name }) }), meta.length > 0 && (SP_JSX.jsx("div", { className: "vh-meta", children: meta.map((m, i) => (SP_JSX.jsxs("span", { className: m.tone ? `vh-${m.tone}` : undefined, children: [m.tone === "platinum" && SP_JSX.jsx(PlatinumIcon, {}), m.text] }, i))) })), !!achievements?.total && (SP_JSX.jsx("div", { className: `vh-progress${won ? ` vh-${won}` : ""}`, children: SP_JSX.jsx("i", { style: { transform: `scaleX(${achievements.achieved / achievements.total})` } }) }))] }, focused.appid))] }), SP_JSX.jsxs("div", { className: "vh-shelves", children: [SP_JSX.jsx("span", { className: "vh-glyph", onClick: () => cycle(-1), children: keyboard ? t.keyPrevShelf : "L1" }), shelves.map((s, i) => (SP_JSX.jsx("span", { className: `vh-shelf${s.id === shelf ? " vh-on" : ""}`, onClick: () => {
                            const at = shelves.findIndex((x) => x.id === shelf);
                            if (i === at)
                                return;
                            setSlide(i < at ? "vh-from-left" : "vh-from-right");
                            show(s.id);
                        }, children: s.label }, s.id))), SP_JSX.jsx("span", { className: "vh-glyph", onClick: () => cycle(1), children: keyboard ? t.keyNextShelf : "R1" })] }), SP_JSX.jsxs(DFL.Focusable, { className: `vh-row ${slide}`, "flow-children": "row", children: [games.map((g, i) => (SP_JSX.jsx(Cover, { game: g, first: i === startAt, running: running.has(g.appid), aOpensPage: aOpensPage, onShow: onShow }, g.appid))), games.length === 0 && !link && (SP_JSX.jsx("div", { className: "vh-empty", children: shelf === "installed" ? t.noInstalledGames : t.emptyShelf })), SP_JSX.jsx(DFL.Focusable, { className: `vh-cover vh-library${link ? " vh-artwork" : ""}`, noFocusRing: true, 
                        // An empty shelf has no cover to take the selection: without this nothing is selected
                        // after the switch, and L1/R1 (or the keyboard) can no longer leave it.
                        autoFocus: games.length === 0, onGamepadFocus: (e) => {
                            setFocusedId(null);
                            centerInRow(e);
                        }, onActivate: shelf === "store" ? openStore : openLibrary, onOKActionDescription: shelf === "store" ? t.openStore : t.openLibrary, children: link ? (SP_JSX.jsx("img", { className: "vh-art", src: LINK_ART[shelf].capsule, alt: "" })) : (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(LibraryIcon, {}), SP_JSX.jsx("span", { children: t.wholeLibrary })] })) })] }, shelf)] }));
}

const NAME = "Vistazo +HLTB";
const LATEST = "https://api.github.com/repos/TinyLilGames/vistazo-hltb/releases/latest";
// Only a zip from this project's own releases is ever handed to the installer.
const DOWNLOADS = "https://github.com/TinyLilGames/vistazo-hltb/releases/download/";
const UPDATE = 2; // Decky's PluginInstallType.UPDATE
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
    Promise.resolve(DeckyBackend.call("utilities/install_plugin", s.latest.url, NAME, s.latest.version, s.latest.hash, UPDATE)).catch((e) => console.warn("[Vistazo] update", e));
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

const shelfDesc = (id) => id === "installed" ? t.installedDesc : id === "library" ? t.libraryDesc : id === "store" ? t.storeDesc : t.collectionDesc;
function SettingsPanel() {
    const s = useSettings();
    // A setting that depends on another says why it is off instead of its usual line.
    const toggle = (key, label, description, blockedBy) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: label, description: description, checked: s[key], disabled: false, onChange: (v) => setSetting(key, v) }) }));
    const home = (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSection, { title: t.homeSection, children: toggle("aOpensPage", t.aOpensPageLabel, t.aOpensPageDesc) }), SP_JSX.jsx(DFL.PanelSection, { title: t.shelvesSection, children: availableShelves().map((shelf) => {
                    const on = s.shelves.includes(shelf.id);
                    // The last shelf with games stays on: the home always has one to show. Links don't count.
                    const realOn = s.shelves.filter((id) => id !== "library" && id !== "store").length;
                    const blockedBy = on && !shelf.link && realOn <= 1 ? t.lastShelf : undefined;
                    return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: shelf.label, description: blockedBy ?? shelfDesc(shelf.id), checked: on, disabled: !!blockedBy, onChange: (v) => setSetting("shelves", v ? [...s.shelves, shelf.id] : s.shelves.filter((id) => id !== shelf.id)) }) }, shelf.id));
                }) }), SP_JSX.jsx(DFL.PanelSection, { title: t.capsuleLabel, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.capsuleLabel, description: t.capsuleDesc, rgOptions: CAPSULES.map((c) => ({ data: c, label: t.capsuleNames[c] })), selectedOption: s.capsule, onChange: (o) => setSetting("capsule", o.data) }) }) }), SP_JSX.jsx(DFL.PanelSection, { title: t.topBarSection, children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DropdownItem, { label: t.avatarLabel, description: t.avatarDesc, rgOptions: AVATARS.map((a) => ({ data: a, label: t.avatarNames[a] })), selectedOption: s.avatar, onChange: (o) => setSetting("avatar", o.data) }) }) })] }));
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
    const pageMenu = (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { title: t.boxItemsSection, children: [toggle("players", t.playersShowLabel, t.playersShowDesc), toggle("hltbShow", t.hltbShowLabel, t.hltbShowDesc), toggle("progressShow", t.progressLabel, t.progressDesc)] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.accentLabel, children: [toggle("accentAuto", t.accentAutoLabel, t.accentAutoDesc), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: clearAccents, children: t.accentReset }) })] }), SP_JSX.jsxs(DFL.PanelSection, { title: t.groupBoxTitle, children: [row("hltb", t.hltbSection, hltbSummary), row("players", t.playersSection, s.players ? t.playersIconNames[s.playersIcon] : ""), row("layout", t.layoutSection, "")] })] }));
    const body = group === "home" ? home : group === "look" ? look : group === "page" ? pageMenu : group === "layout" ? SP_JSX.jsx(LayoutSettings, {}) : group === "hltb" ? SP_JSX.jsx(HltbSettings, {}) : group === "players" ? SP_JSX.jsx(PlayersSettings, {}) : null;
    if (body)
        return (SP_JSX.jsxs(DFL.Focusable, { onCancelButton: back, children: [SP_JSX.jsx(DFL.PanelSection, { children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { focusable: true, highlightOnFocus: true, onActivate: back, onClick: back, label: `‹  ${group && PARENT[group] ? t.groupPage : t.settingsBack}`, bottomSeparator: "none" }) }) }), body] }));
    const obsidiana = themeNow?.loader && themeNow.theme?.enabled ? `Obsidiana · ${t.colorNames[themeNow.theme.color] ?? ""}` : t.lookOff;
    // Three groups and the version: nothing to scroll through, each row says how its group stands.
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { children: [row("home", t.groupHome, `${t.shelvesCount(shelvesOn)} · ${t.capsuleNames[s.capsule]}`), row("page", t.groupPage, [s.players ? t.playersSection : "", s.hltbShow && hltbSummary ? t.hltbSection : "", s.progressShow ? t.progressLabel : ""].filter(Boolean).join(" · ")), row("look", t.groupLook, obsidiana)] }), SP_JSX.jsx(DFL.PanelSection, { title: t.updateSection, children: SP_JSX.jsx(UpdateRows, {}) })] }));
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
function afterDetails(props, out) {
    if (!isSteamGame(props?.overview))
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
function TabsSwitch({ appid, sticky, children }) {
    if (sticky)
        return null;
    return SP_REACT.createElement(Guard, { name: "page", key: appid, fallback: children }, SP_REACT.createElement(Panel, { appid }));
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
            stopHeader();
            routerHook.removePatch(ROUTE, patch);
            routerHook.removePatch(HOME, homePatch);
            handOverPage(content);
        },
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
