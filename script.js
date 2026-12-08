"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const audio = $("#audio");
const content = $("#content");
const editor = $("#editor");
const now = $("#now");
const systemTheme = matchMedia("(prefers-color-scheme: light)");
const languageNames = { English: "Ultimate English Hits", Bengali: "Bengali Melodies", Hindi: "Bollywood & Beyond" };
const hues = { English: 213, Bengali: 229, Hindi: 249 };
const views = {
    home: ["Home", "home"], search: ["Search", "search"], library: ["Your Library", "library"],
    liked: ["Liked Songs", "heart"], recent: ["Recently Played", "clock"], playlists: ["My Playlists", "list"],
    local: ["Local Music", "upload"], settings: ["Settings", "settings"]
};
const commons = "https://commons.wikimedia.org/wiki/File:";
const media = "https://upload.wikimedia.org/wikipedia/commons/";
const catalogue = [
    {
        id: "open-english", title: "Auld Lang Syne", artist: "Bautsch", language: "English", genre: "Traditional",
        duration: 43, year: 2025, source: commons + "AuldLangSyne.ogg", url: media + "a/a6/AuldLangSyne.ogg",
        license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
    },
    {
        id: "open-bengali", title: "আমার মুক্তি আলোয় আলোয়", artist: "Paramanu Sarkar", language: "Bengali",
        genre: "Rabindra Sangeet · instrumental", duration: 216, year: 2025,
        source: commons + "Amar_mukti_aloy_aloy_(Rabindra_Sangeet)_on_Electric_guitar_by_Paramanu_Sarkar.ogg",
        url: media + "f/f8/Amar_mukti_aloy_aloy_%28Rabindra_Sangeet%29_on_Electric_guitar_by_Paramanu_Sarkar.ogg",
        license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    {
        id: "open-hindi", title: "Kirtana in Hindi", artist: "Local performers · recorded by Subhashish Panigrahi",
        language: "Hindi", genre: "Devotional", duration: 89, year: 2013, source: commons + "Kirtana_in_Hindi.ogg",
        url: media + "transcoded/7/72/Kirtana_in_Hindi.ogg/Kirtana_in_Hindi.ogg.mp3", transcoded: true, license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    }
];

const paths = {
    home: '<path d="m3 10 9-7 9 7v10H3z M9 20v-6h6v6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    library: '<path d="M4 4v16M9 4v16m5-15 5 15"/>',
    heart: '<path d="M12 20 4 12a4.6 4.6 0 0 1 8-5 4.6 4.6 0 0 1 8 5z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    music: '<path d="M9 18V5l11-2v12M9 18c0 4-7 4-7 1s7-5 7-1Zm11-3c0 4-7 4-7 1s7-5 7-1Z"/>',
    play: '<path fill="currentColor" stroke="none" d="M8 4v16l13-8z"/>',
    pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
    next: '<path d="m5 5 10 7-10 7zM18 5v14"/>',
    prev: '<path d="m19 5-10 7 10 7zM6 5v14"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    shuffle: '<path d="M3 6c10 0 8 12 18 12m-5-5 5 5-5 4M3 18c3 0 5-1 7-4m4-4c2-3 4-4 7-4m-5-4 5 4-5 5"/>',
    repeat: '<path d="M3 10V6h17m-4-4 4 4-4 4m5 4v4H4m4-4-4 4 4 4"/>',
    volume: '<path d="M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute: '<path d="M3 9h4l5-5v16l-5-5H3zm13 0 5 6m0-6-5 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>'
};

const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const button = (label, action, options = {}) => `<button type="button" data-action="${action}"
    ${options.value === undefined ? "" : `data-value="${escape(options.value)}"`}
    ${options.pressed === undefined ? "" : `aria-pressed="${options.pressed}"`}
    ${options.disabled ? "disabled" : ""} class="${options.icon ? "icon " : ""}${options.className || ""}"
    ${options.icon ? `aria-label="${escape(label)}" title="${escape(label)}"` : ""}>${options.icon ? icon(options.icon) : escape(label)}</button>`;
const formatTime = value => Number.isFinite(value) && value >= 0
    ? `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, "0")}` : "–:––";
const textValue = (value, limit = 120) => typeof value === "string" ? value.trim().slice(0, limit) : "";
const bound = (value, min, max) => Math.max(min, Math.min(max, value));
const list = value => Array.isArray(value) ? value : [];
const stringList = value => list(value).filter(item => typeof item === "string");
const normalize = value => String(value).normalize("NFKC").toLocaleLowerCase();
const id = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, "0")).join("");
const profileKey = "symfonyx.profile.v1";
let db;
let profile = null;
let owner = "guest";
let state = cleanState();
let imports = [];
let artwork = new Map();
let catalogueMap = new Map(catalogue.map(track => [track.id, track]));
let route = "home";
let selection = "";
let search = { query: "", language: "" };
let ready = false;
let switching = false;
let importing = false;
let toastTimer;
let current = "";
let pending = [];
let previous = [];
let cycle = [];
let sourceUrl;
let resumeAt = null;
let counted = false;
let lastCheckpoint = 0;
let mediaStatus = "";
let editorSubmit;

function cleanState(data = {}) {
    data = data && typeof data === "object" ? data : {};
    return {
        likes: [...new Set(stringList(data.likes))],
        playlists: list(data.playlists).filter(item => item && typeof item.name === "string").map(item => ({
            id: typeof item.id === "string" && /^[a-f0-9]{32}$/.test(item.id) ? item.id : id(),
            name: textValue(item.name) || "Untitled playlist", description: textValue(item.description, 500),
            tracks: stringList(item.tracks)
        })),
        history: Object.fromEntries(Object.entries(data.history || {}).filter(([, entry]) => entry &&
            Number.isFinite(entry.last) && Number.isFinite(entry.count)).map(([key, entry]) => [key, { last: entry.last, count: entry.count }])),
        theme: ["light", "dark"].includes(data.theme) ? data.theme : "system",
        volume: Number.isFinite(data.volume) ? bound(data.volume, 0, 1) : .8,
        muted: data.muted === true, shuffle: data.shuffle === true, repeat: [0, 1, 2].includes(data.repeat) ? data.repeat : 0,
        last: typeof data.last === "string" ? data.last : "",
        position: Number.isFinite(data.position) ? Math.max(data.position, 0) : 0,
        pending: stringList(data.pending), previous: stringList(data.previous), cycle: stringList(data.cycle),
        metadata: Object.fromEntries(Object.entries(data.metadata || {}).filter(([key, value]) => /^local-[a-f0-9]{64}$/.test(key) && value && typeof value === "object").map(([key, value]) => [key, metadata(value)]))
    };
}

function session(store, value) {
    try {
        const storage = window[store];
        if (value === undefined) return storage.getItem(profileKey);
        if (value) storage.setItem(profileKey, value);
        else storage.removeItem(profileKey);
    } catch { return null; }
}

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("SymfonyX", 1);
        request.onupgradeneeded = () => {
            const database = request.result;
            database.createObjectStore("profiles", { keyPath: "username" });
            database.createObjectStore("state");
            database.createObjectStore("audio", { keyPath: ["owner", "id"] }).createIndex("owner", "owner");
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => toast("Close other SymfonyX tabs to open your library.");
    });
}

function transaction(stores, mode, operation) {
    return new Promise((resolve, reject) => {
        if (!db) { reject(new Error("Browser storage is unavailable.")); return; }
        const tx = db.transaction(stores, mode);
        const result = operation(tx);
        tx.oncomplete = () => resolve(result?.result);
        tx.onabort = () => reject(tx.error || new Error("Storage transaction interrupted."));
    });
}

function storeRequest(store, method, ...args) {
    return transaction([store], ["get", "getAll"].includes(method) ? "readonly" : "readwrite",
        tx => tx.objectStore(store)[method](...args));
}

function checkpoint() {
    state.last = current;
    state.position = current ? resumeAt ?? audio.currentTime : 0;
    state.pending = [...pending];
    state.previous = [...previous];
    state.cycle = [...cycle];
}

function persist() {
    if (!db) return Promise.resolve();
    return storeRequest("state", "put", state, owner).catch(() => toast("Changes could not be saved. Check browser storage."));
}

function toast(message) {
    clearTimeout(toastTimer);
    $("#toast").textContent = message;
    toastTimer = setTimeout(() => { $("#toast").textContent = ""; }, 4300);
}

function applyTheme() {
    document.documentElement.dataset.theme = state.theme === "system" ? (systemTheme.matches ? "light" : "dark") : state.theme;
}

function rebuildCatalogue() {
    for (const url of artwork.values()) URL.revokeObjectURL(url);
    artwork = new Map(imports.filter(track => track.cover instanceof Blob).map(track => [track.id, URL.createObjectURL(track.cover)]));
    catalogueMap = new Map([...catalogue, ...imports].map(track => [track.id, track]));
}

function art(track = {}) {
    const url = artwork.get(track.id);
    return `<span class="art" style="--hue:${Object.hasOwn(hues, track.language) ? hues[track.language] : 220}" aria-hidden="true">${url ? `<img src="${url}" alt="">` : icon("music")}</span>`;
}

function languages() {
    return [...new Set([...Object.keys(languageNames), ...[...catalogueMap.values()].map(track => track.language).filter(Boolean)])];
}

function routeLink(view, value = "") {
    return `#${view}${value ? "/" + encodeURIComponent(value) : ""}`;
}

function accountButtons() {
    const theme = document.documentElement.dataset.theme;
    $("#account").innerHTML = button(`Switch to ${theme === "light" ? "dark" : "light"} theme`, "theme", { icon: "sun" }) +
        (profile ? button(`${Array.from(profile.name.split(/\s+/).slice(0, 2), word => Array.from(word)[0]).join("").toUpperCase()}`, "profile", { className: "avatar" })
            : button("Log in", "login") + button("Sign up", "signup", { className: "primary" }));
    if (profile) {
        const avatar = $('[data-action="profile"]', $("#account"));
        avatar.setAttribute("aria-label", `Edit profile for ${profile.name}`);
    }
}

function readRoute() {
    const [view, value = ""] = location.hash.slice(1).split("/");
    route = Object.hasOwn(views, view) || ["collection", "playlist", "album"].includes(view) ? view : "home";
    try { selection = decodeURIComponent(value); } catch { selection = ""; }
}

function renderNavigation() {
    const active = { collection: "home", playlist: "playlists", album: "library" }[route] || route;
    $("#navigation").innerHTML = Object.entries(views).map(([key, [label, picture]]) =>
        `<a href="#${key}" ${active === key ? 'aria-current="page"' : ""}>${icon(picture)}${label}</a>`).join("");
    $("#location").textContent = views[active][0];
}

function heading(title, description = "", actions = "") {
    return `<div class="section-head"><div><h1>${escape(title)}</h1>${description ? `<p>${escape(description)}</p>` : ""}</div><div class="actions">${actions}</div></div>`;
}

function empty(message) { return `<p class="empty">${escape(message)}</p>`; }
function section(title, body) { return `<section><div class="section-head"><h2>${escape(title)}</h2></div>${body}</section>`; }
function stats(ids) {
    const tracks = ids.map(key => catalogueMap.get(key)).filter(Boolean);
    const known = tracks.filter(track => Number.isFinite(track.duration));
    const total = known.reduce((sum, track) => sum + track.duration, 0);
    return `${tracks.length} ${tracks.length === 1 ? "song" : "songs"}${known.length ? " · " + formatTime(total) + (known.length < tracks.length ? "+" : "") : ""}`;
}
function albumKey(track) { return JSON.stringify([normalize(track.album), normalize(track.artist)]); }
function renderAlbums() {
    const groups = new Map();
    for (const track of catalogueMap.values()) {
        if (!track.album) continue;
        const key = albumKey(track);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(track);
    }
    return groups.size ? `<div class="cards">${[...groups].map(([key, tracks]) =>
        `<a class="card card-link" href="${routeLink("album", key)}">${art(tracks[0])}<strong>${escape(tracks[0].album)}</strong><small>${escape(tracks[0].artist || "Unknown artist")} · ${stats(tracks.map(track => track.id))}</small></a>`).join("")}</div>`
        : empty("Album collections appear when your tracks have album metadata.");
}
function collectionCards() {
    return `<div class="cards collection-cards">${languages().map(language => `<a class="card card-link" href="${routeLink("collection", language)}">
        ${art({ language })}<strong>${escape(Object.hasOwn(languageNames, language) ? languageNames[language] : language)}</strong>
        <small>${escape(language)} · ${stats([...catalogueMap.values()].filter(track => track.language === language).map(track => track.id))}</small></a>`).join("")}</div>`;
}

function playlistCards(playlists = state.playlists) {
    return playlists.length ? `<div class="cards">${playlists.map(item => `<a class="card card-link" href="${routeLink("playlist", item.id)}">
        ${art(item.tracks.map(key => catalogueMap.get(key)).find(Boolean))}<strong>${escape(item.name)}</strong><small>${stats(item.tracks)}</small></a>`).join("")}</div>`
        : empty(profile ? "Create a playlist and add songs from any track menu." : "Sign up or log in to make personal playlists.");
}

function likeButton(track) {
    const liked = state.likes.includes(track.id);
    return button(liked ? `Unlike ${track.title}` : `Like ${track.title}`, "like", { icon: "heart", value: track.id, pressed: liked });
}

function trackList(ids, options = {}) {
    const tracks = ids.map((key, index) => [catalogueMap.get(key), index]).filter(([track]) => track);
    if (!tracks.length) return empty(options.empty || "There are no songs here yet.");
    const encoded = escape(JSON.stringify(ids));
    return `<div class="track-list" data-tracks="${encoded}">${tracks.map(([track, index]) => {
        const entry = state.history[track.id];
        const detail = options.history && entry
            ? ` · ${entry.count} ${entry.count === 1 ? "play" : "plays"} · ${new Date(entry.last).toLocaleString()}` : "";
        return `<div class="track ${track.id === current ? "current" : ""}" data-track="${track.id}">
            ${button(`Play ${track.title}`, "track", { icon: "play", value: index })}
            <div><strong>${escape(track.title)}</strong><small>${escape((track.artist || "Unknown artist") + " · " + (track.language || "Language unspecified") + detail)}</small></div>
            <small class="duration">${formatTime(track.duration)}</small>${likeButton(track)}
            ${button(`Options for ${track.title}`, "track-menu", { icon: "more", value: index })}
        </div>`;
    }).join("")}</div>`;
}

function trackCards(ids) {
    if (!ids.length) return empty("Play a song to start building your listening history.");
    return `<div class="cards" data-tracks="${escape(JSON.stringify(ids))}">${ids.map((key, index) => {
        const track = catalogueMap.get(key);
        return `<article class="card" data-track="${key}">${art(track)}<strong>${escape(track.title)}</strong><small>${escape(track.artist || "Unknown artist")}</small>
            <div class="actions">${button(`Play ${track.title}`, "track", { icon: "play", value: index, className: "primary" })}
            ${likeButton(track)}${button(`Options for ${track.title}`, "track-menu", { icon: "more", value: index })}</div></article>`;
    }).join("")}</div>`;
}

function groupControls(ids) {
    return `<div class="actions" data-tracks="${escape(JSON.stringify(ids))}">${button("Play all", "group", { className: "primary" })}
        ${button("Shuffle all", "group-shuffle")}${button("Add all to queue", "group-queue")}</div>`;
}

function historyIds(order = "last") {
    return Object.keys(state.history).filter(key => catalogueMap.has(key)).sort((a, b) => state.history[b][order] - state.history[a][order]);
}

function home() {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const recent = historyIds();
    const scores = new Map();
    for (const key of recent) {
        const language = catalogueMap.get(key).language;
        scores.set(language, (scores.get(language) || 0) + state.history[key].count);
    }
    const recommended = [...catalogueMap.values()].sort((a, b) =>
        (scores.get(b.language) || 0) - (scores.get(a.language) || 0) ||
        (state.history[a.id]?.count || 0) - (state.history[b.id]?.count || 0)).slice(0, 4).map(track => track.id);
    return `<section class="hero"><h1>${escape(greeting + (profile ? `, ${profile.name}` : ""))}</h1>
        <p>Explore the language collections or bring your own music into SymfonyX.</p>
        <div class="actions"><a class="button" href="#local">Import music</a><a class="button" href="#search">Find a song</a></div></section>
        ${section("Language collections", collectionCards())}
        ${section(recent.length ? "Recommended from your listening" : "Start listening", trackCards(recommended))}
        ${section("Recently played", trackList(recent.slice(0, 5)))}
        ${section("My playlists", playlistCards())}`;
}

function searchResults() {
    const query = normalize(search.query.trim());
    const ids = [...catalogueMap.values()].filter(track => (!search.language || track.language === search.language) &&
        [track.title, track.artist, track.album, track.language, track.genre].some(value => normalize(value || "").includes(query))).map(track => track.id);
    const playlists = query ? state.playlists.filter(item => normalize(item.name + " " + item.description).includes(query) &&
        (!search.language || item.tracks.some(key => catalogueMap.get(key)?.language === search.language))) : [];
    $("#results").innerHTML = section("Songs", trackList(ids, { empty: "No songs match. Try another term or language." })) +
        (playlists.length ? section("Playlists", playlistCards(playlists)) : "");
}

function searchView() {
    return heading("Search") + `<div class="searchbar"><label>Search your music<input type="search" id="search" value="${escape(search.query)}" placeholder="Songs, artists, albums and more"></label>
        <label>Language<select id="language-filter"><option value="">All languages</option>${languages().map(language =>
        `<option ${search.language === language ? "selected" : ""}>${escape(language)}</option>`).join("")}</select></label>
        ${button("Clear", "clear-search")}</div><div id="results" class="panel"></div>`;
}

function settingsView() {
    return heading("Settings") + section("Appearance", `<div class="panel"><label>Theme<select id="theme-select">${["system", "dark", "light"].map(value =>
        `<option value="${value}" ${state.theme === value ? "selected" : ""}>${{ system: "System default", dark: "Dark", light: "Light" }[value]}</option>`).join("")}</select></label></div>`) +
        section("Local profile", `<div class="panel"><p>${profile ? `Signed in as ${escape(profile.name)} (@${escape(profile.username)}).` : "Listening as a guest."} These demo profiles live in this browser. Use a unique demo passphrase and never reuse a real password.</p>
        <div class="actions">${profile ? button("Edit profile", "profile") + button("Sign out", "logout") : button("Log in", "login") + button("Sign up", "signup")}</div></div>`) +
        section("Data and privacy", `<div class="panel"><p>Export playlists, likes, listening history, preferences and track metadata. Backups exclude audio and artwork files. Reimport your original audio to reconnect matching tracks. Imported files stay in this browser.</p>
        <div class="actions">${button("Export JSON", "export")}${button("Import JSON", "backup")}${button("Reset all app data", "reset")}</div></div>`) +
        section("Recording credits", `<div class="panel">${catalogue.map(track => `<p>${escape(track.title)} · ${escape(track.artist)} · <a href="${track.source}">Recording source</a> · <a href="${track.licenseUrl}">${track.license}</a>. ${track.transcoded ? "Wikimedia Commons MP3 transcode streamed as provided." : "Original file streamed from Wikimedia Commons."}</p>`).join("")}</div>`) +
        section("About SymfonyX", '<p class="panel">An independent music player by Himesh Bhattacharjee. Use Space to play or pause and the Left and Right arrow keys to seek by five seconds.</p>');
}

function render() {
    const importLanguage = $("#import-language")?.value || "";
    const importStatus = $("#import-status")?.textContent || "";
    const focused = document.activeElement;
    const focusSelector = focused?.dataset.action && content.contains(focused)
        ? `[data-action="${CSS.escape(focused.dataset.action)}"][data-value="${CSS.escape(focused.dataset.value || "")}"]` : "";
    renderNavigation();
    if (route === "home") content.innerHTML = home();
    if (route === "search") { content.innerHTML = searchView(); searchResults(); }
    if (route === "library") content.innerHTML = heading("Your Library") + section("Albums", renderAlbums()) +
        section("All songs", trackList([...catalogueMap.keys()])) + section("My playlists", playlistCards());
    if (route === "liked") content.innerHTML = heading("Liked Songs", stats(state.likes), state.likes.some(key => catalogueMap.has(key)) ? groupControls(state.likes) : "") +
        trackList(state.likes, { empty: "Use the heart on any song to save it here." });
    if (route === "recent") {
        const history = historyIds();
        content.innerHTML = heading("Recently Played", "", history.length ? button("Clear history", "history-clear") : "") +
            section("Listening history", trackList(history, { history: true, empty: "Your listening history is empty." })) +
            section("Frequently played", trackList(historyIds("count").slice(0, 8), { history: true }));
    }
    if (route === "playlists") content.innerHTML = heading("My Playlists", "", button("Create playlist", "playlist-create", { className: "primary" })) + playlistCards();
    if (route === "local") content.innerHTML = heading("Local Music", stats(imports.map(track => track.id))) +
        `<section class="panel drop" id="drop"><h2>Import audio</h2><p>Drop files here or use the picker. MP3, WAV, OGG, M4A, AAC and FLAC support depends on your browser.</p>
        <p>Choose a language before importing to group your tracks automatically. Imported files stay in this browser.</p>
        <label>Language for this import<input id="import-language" list="language-options" placeholder="Optional" maxlength="40" value="${escape(importLanguage)}"></label>
        ${languageOptions()}<label>Choose audio files<input id="audio-files" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.oga,.opus,.m4a,.aac,.flac,.webm" ${importing ? "disabled" : ""}></label>
        <p id="import-status" role="status">${escape(importing ? importStatus || "Import in progress…" : importStatus)}</p></section>` +
        trackList(imports.map(track => track.id), { empty: "Imported songs will appear here." });
    if (route === "settings") content.innerHTML = settingsView();
    if (route === "collection") {
        const ids = [...catalogueMap.values()].filter(track => track.language === selection).map(track => track.id);
        content.innerHTML = heading(Object.hasOwn(languageNames, selection) ? languageNames[selection] : selection || "Language collection", stats(ids), ids.length ? groupControls(ids) : "") +
            trackList(ids, { empty: "Import some tracks in this language to fill the collection." });
    }
    if (route === "album") {
        const tracks = [...catalogueMap.values()].filter(track => track.album && albumKey(track) === selection);
        const ids = tracks.map(track => track.id);
        content.innerHTML = heading(tracks[0]?.album || "Album unavailable", stats(ids), ids.length ? groupControls(ids) : "") + trackList(ids);
    }
    if (route === "playlist") {
        const item = state.playlists.find(playlist => playlist.id === selection);
        content.innerHTML = item ? heading(item.name, stats(item.tracks)) + (item.description ? `<p>${escape(item.description)}</p>` : "") +
            `<div class="actions">${button("Edit playlist", "playlist-edit", { value: item.id })}${button("Delete playlist", "playlist-delete", { value: item.id })}</div>` +
            (item.tracks.some(key => catalogueMap.has(key)) ? groupControls(item.tracks) : "") + trackList(item.tracks) :
            heading("Playlist unavailable") + '<a class="button" href="#playlists">Back to playlists</a>';
    }
    if (focusSelector) $(focusSelector, content)?.focus({ preventScroll: true });
}

function languageOptions() {
    return `<datalist id="language-options">${languages().map(language => `<option value="${escape(language)}"></option>`).join("")}</datalist>`;
}


function transport() {
    const repeatLabel = ["Repeat off", "Repeat all", "Repeat one"][state.repeat];
    return `<div class="transport"><div class="controls">
        ${button("Shuffle", "shuffle", { icon: "shuffle", pressed: state.shuffle, className: "mode" })}
        ${button("Previous track", "previous", { icon: "prev", disabled: !current })}
        ${button(audio.paused ? "Play" : "Pause", "toggle", { icon: audio.paused ? "play" : "pause", className: "primary", disabled: !catalogueMap.size })}
        ${button("Next track", "next", { icon: "next", disabled: !pending.length && !(state.repeat === 1 && cycle.length) })}
        ${button(repeatLabel, "repeat", { icon: "repeat", pressed: state.repeat !== 0, className: "mode" })}
    </div><div class="timeline"><span data-elapsed>0:00</span>
    <input aria-label="Playback position" type="range" data-seek min="0" max="1" step=".1" value="0" disabled>
    <span data-duration>–:––</span></div></div>`;
}

function volume() {
    return `${button(audio.muted ? "Unmute" : "Mute", "mute", { icon: audio.muted ? "mute" : "volume", pressed: audio.muted })}
        <input aria-label="Volume" type="range" data-volume min="0" max="1" step=".01" value="${state.volume}">`;
}

function renderPlayback() {
    const track = catalogueMap.get(current);
    const focused = document.activeElement;
    const region = focused?.closest("#player, #now-body");
    const action = focused?.dataset.action;
    const value = focused?.dataset.value;
    $("#player").innerHTML = `<div class="player-track">${art(track)}
        <button type="button" class="track-name" data-action="now" aria-label="Open Now Playing"><strong>${escape(track?.title || "Nothing playing")}</strong>
        <small>${escape(track ? track.artist || "Unknown artist" : "Open Now Playing")}</small></button>
        ${track ? likeButton(track) : ""}</div>${transport()}<div class="player-side">${volume()}${button("Open queue", "now", { icon: "list" })}</div>`;
    if (now.open) {
        $("#now-body").innerHTML = `<div class="now-grid"><div>${art(track)}
            <h3>${escape(track?.title || "Nothing playing")}</h3><p>${escape(track ? [track.artist || "Unknown artist", track.album || "Album unspecified", track.language || "Language unspecified", track.year].filter(Boolean).join(" · ") : "Choose a song to start listening.")}</p>
            <p>${["Repeat off", "Repeat all", "Repeat one"][state.repeat]} · Shuffle ${state.shuffle ? "on" : "off"}</p>
            <p data-media-status role="status"></p>${transport()}<div class="actions">${volume()}${track ? likeButton(track) + button("Add to playlist", "add-playlist", { value: current }) : ""}</div>
            ${track?.source ? `<small><a href="${track.source}">Recording source</a> · <a href="${track.licenseUrl}">${track.license}</a></small>` : track ? "<small>Imported from this device</small>" : ""}
            </div><section><h3>Up next</h3>${pending.length ? `<ol class="queue">${pending.map((key, index) => {
            const item = catalogueMap.get(key);
            return `<li><span>${escape(item?.title || "Track unavailable")}</span><div class="actions">
                ${button("Play", "queue-play", { value: index })}${button("Up", "queue-up", { value: index, disabled: index === 0 })}
                ${button("Down", "queue-down", { value: index, disabled: index === pending.length - 1 })}${button("Remove", "queue-remove", { value: index })}</div></li>`;
        }).join("")}</ol>` : empty("Your queue is empty. Add songs from any track menu.")}</section></div>`;
    }
    if (region && action) $$("[data-action]", region).find(control => control.dataset.action === action && control.dataset.value === value)?.focus({ preventScroll: true });
    if (region && focused?.hasAttribute("data-seek")) $("[data-seek]", region)?.focus({ preventScroll: true });
    if (region && focused?.hasAttribute("data-volume")) $("[data-volume]", region)?.focus({ preventScroll: true });
    for (const row of $$("[data-track]", content)) {
        const active = row.dataset.track === current;
        row.classList.toggle("current", active);
        const control = $('[data-action="track"]', row);
        const label = (active && !audio.paused ? "Restart " : "Play ") + catalogueMap.get(row.dataset.track)?.title;
        control?.setAttribute("aria-label", label);
        if (control) control.title = label;
    }
    syncTimeline();
}

function syncTimeline() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : catalogueMap.get(current)?.duration;
    const position = resumeAt ?? audio.currentTime;
    for (const label of $$("[data-elapsed]")) label.textContent = formatTime(position);
    for (const label of $$("[data-duration]")) label.textContent = formatTime(duration);
    for (const input of $$("[data-seek]")) {
        input.disabled = !Number.isFinite(audio.duration);
        input.max = duration || 1;
        input.value = position || 0;
        input.setAttribute("aria-valuetext", `${formatTime(position)} of ${formatTime(duration)}`);
    }
    for (const label of $$("[data-media-status]")) label.textContent = mediaStatus;
}

function detachSource() {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = undefined;
}

function updateMediaSession() {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window)) return;
    const track = catalogueMap.get(current);
    navigator.mediaSession.metadata = track ? new MediaMetadata({
        title: track.title, artist: track.artist || "Unknown artist", album: track.album || "",
        artwork: artwork.has(track.id) ? [{ src: artwork.get(track.id) }] : []
    }) : null;
    navigator.mediaSession.playbackState = !track ? "none" : audio.paused ? "paused" : "playing";
}

async function playAudio() {
    const src = audio.src;
    try { await audio.play(); }
    catch (error) {
        if (src !== audio.src || error.name === "AbortError") return;
        if (error.name === "NotAllowedError") toast("Playback was blocked. Press Play to try again.");
        else if (!audio.error) toast("Playback could not start. Try again or choose another song.");
    }
}

function loadTrack(key, autoplay = true, position = 0) {
    const track = catalogueMap.get(key);
    if (!track) return;
    detachSource();
    current = key;
    counted = false;
    resumeAt = position || null;
    mediaStatus = "Loading audio…";
    sourceUrl = track.blob instanceof Blob ? URL.createObjectURL(track.blob) : undefined;
    audio.src = sourceUrl || track.url;
    updateMediaSession();
    checkpoint();
    persist();
    renderPlayback();
    if (autoplay) playAudio();
}

function shuffled(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
}

function startGroup(ids, index = 0, forceShuffle = false) {
    const key = ids[index];
    const valid = ids.filter(track => catalogueMap.has(track));
    if (!valid.length) return;
    if (forceShuffle) state.shuffle = true;
    cycle = [...valid];
    if (forceShuffle) {
        const order = shuffled(valid);
        pending = order.slice(1);
        previous = [];
        loadTrack(order[0]);
        return;
    }
    if (!catalogueMap.has(key)) return;
    const later = ids.slice(index + 1).filter(track => catalogueMap.has(track));
    const earlier = ids.slice(0, index).filter(track => catalogueMap.has(track));
    previous = state.shuffle ? [] : earlier;
    pending = state.shuffle ? shuffled([...later, ...earlier]) : later;
    loadTrack(key);
}

function advance(automatic = false) {
    if (automatic && state.repeat === 2 && current && !audio.error) {
        counted = false;
        seek(0);
        playAudio();
        return;
    }
    if (!pending.length && state.repeat === 1) pending = state.shuffle ? shuffled(cycle) : [...cycle];
    const key = pending.shift();
    if (key) {
        if (current) previous.push(current);
        loadTrack(key);
    } else {
        checkpoint();
        persist();
        renderPlayback();
    }
}

function goPrevious() {
    if (audio.currentTime > 3 || !previous.length) {
        seek(0);
        return;
    }
    if (current) pending.unshift(current);
    loadTrack(previous.pop());
}

function togglePlayback() {
    if (!current) {
        if (pending.length) advance();
        else startGroup([...catalogueMap.keys()]);
    } else if (audio.paused) {
        if (audio.error) loadTrack(current, true, resumeAt ?? audio.currentTime);
        else playAudio();
    } else audio.pause();
}

function seek(value) {
    if (Number.isFinite(audio.duration) && Number.isFinite(value)) audio.currentTime = bound(value, 0, audio.duration);
}

function queueChanged() {
    checkpoint();
    persist();
    renderPlayback();
}

function enqueue(ids, first = false) {
    const valid = ids.filter(key => catalogueMap.has(key));
    if (!valid.length) return;
    if (first) pending.unshift(...valid);
    else pending.push(...valid);
    queueChanged();
    toast(first ? "Added to play next." : `Added ${valid.length} to the queue.`);
}

audio.addEventListener("loadedmetadata", () => {
    if (resumeAt !== null) {
        seek(resumeAt >= audio.duration ? 0 : resumeAt);
        resumeAt = null;
    }
    syncTimeline();
});
audio.addEventListener("playing", () => {
    mediaStatus = "";
    const key = current;
    if (key && !counted) {
        counted = true;
        state.history[key] = { last: Date.now(), count: (state.history[key]?.count || 0) + 1 };
        persist();
        if (["home", "recent"].includes(route)) render();
    }
    updateMediaSession();
    renderPlayback();
});
audio.addEventListener("pause", () => {
    if (audio.paused && current) { checkpoint(); persist(); }
    updateMediaSession();
    renderPlayback();
});
audio.addEventListener("ended", () => advance(true));
audio.addEventListener("waiting", () => { mediaStatus = "Buffering audio…"; syncTimeline(); });
audio.addEventListener("canplay", () => { mediaStatus = ""; syncTimeline(); });
audio.addEventListener("error", () => {
    if (!current || !audio.error) return;
    mediaStatus = "Audio unavailable. Retry playback, skip, or select another song.";
    toast(mediaStatus);
    renderPlayback();
});
audio.addEventListener("seeked", () => { checkpoint(); persist(); });
audio.addEventListener("timeupdate", () => {
    syncTimeline();
    if (current && performance.now() - lastCheckpoint > 2500) {
        lastCheckpoint = performance.now();
        checkpoint();
        persist();
    }
});
document.addEventListener("visibilitychange", () => {
    if (document.hidden && ready) { checkpoint(); persist(); }
});
window.addEventListener("pagehide", () => {
    if (ready) { checkpoint(); persist(); }
});
if ("mediaSession" in navigator) {
    for (const [key, handler] of Object.entries({
        play: togglePlayback, pause: () => audio.pause(), previoustrack: goPrevious, nexttrack: () => advance(),
        seekbackward: event => seek(audio.currentTime - (event.seekOffset || 5)),
        seekforward: event => seek(audio.currentTime + (event.seekOffset || 5)),
        seekto: event => seek(event.seekTime)
    })) {
        try { navigator.mediaSession.setActionHandler(key, handler); } catch { /* Optional platform action. */ }
    }
}

function edit(title, body, onSubmit, submitLabel = "Save") {
    if (editor.open) editor.close();
    editor.innerHTML = `<div class="dialog-head"><h2 id="editor-title">${escape(title)}</h2>${button("Close", "close-editor")}</div>
        ${onSubmit ? `<form class="form">${body}<p id="editor-error" role="alert"></p><button class="primary" type="submit">${escape(submitLabel)}</button></form>` : body}`;
    editorSubmit = onSubmit;
    editor.showModal();
}
editor.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = event.submitter;
    const submitAction = editorSubmit;
    const form = event.target;
    if (!submitAction || form.dataset.busy) return;
    form.dataset.busy = "true";
    if (submit) submit.disabled = true;
    $("#editor-error").textContent = "";
    try {
        await submitAction(new FormData(event.target));
        if (editor.contains(form)) editor.close();
    } catch (error) {
        const output = $("#editor-error", form);
        if (output) output.textContent = error.message || "Could not save changes.";
    } finally {
        delete form.dataset.busy;
        if (submit) submit.disabled = false;
    }
});
editor.addEventListener("cancel", event => {
    if ($("form[data-busy]", editor)) event.preventDefault();
});

function confirmAction(title, message, callback, label = "Confirm") {
    edit(title, `<p>${escape(message)}</p>`, callback, label);
}

function field(label, name, value = "", extra = "") {
    return `<label>${escape(label)}<input name="${name}" value="${escape(value)}" maxlength="120" ${extra}></label>`;
}

async function verifier(passphrase, salt) {
    if (!crypto.subtle) throw new Error("Demo profiles require HTTPS or a localhost preview.");
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" }, key, 256);
    return Array.from(new Uint8Array(bits), value => value.toString(16).padStart(2, "0")).join("");
}

async function switchProfile(next, remember = false, updateSession = true, skipSave = false) {
    if (switching || importing) throw new Error("Wait for the current operation to finish.");
    switching = true;
    try {
        const newOwner = next ? `user:${next.username}` : "guest";
        const data = db ? await storeRequest("state", "get", newOwner) : undefined;
        const records = db ? await transaction(["audio"], "readonly", tx => tx.objectStore("audio").index("owner").getAll(newOwner)) : [];
        if (ready && !skipSave) { checkpoint(); await persist(); }
        if (now.open) now.close();
        detachSource();
        profile = next;
        owner = newOwner;
        state = cleanState(data);
        imports = records.filter(track => track?.blob instanceof Blob);
        rebuildCatalogue();
        current = "";
        resumeAt = null;
        mediaStatus = "";
        pending = state.pending.filter(key => catalogueMap.has(key));
        previous = state.previous.filter(key => catalogueMap.has(key));
        cycle = state.cycle.filter(key => catalogueMap.has(key));
        search = { query: "", language: "" };
        audio.volume = state.volume;
        audio.muted = state.muted;
        if (updateSession) {
            session("localStorage", remember ? next?.username : null);
            session("sessionStorage", next?.username || null);
        }
        applyTheme();
        accountButtons();
        if (ready) location.hash = "#home";
        readRoute();
        if (ready) { route = "home"; selection = ""; }
        if (state.last && catalogueMap.has(state.last)) loadTrack(state.last, false, state.position);
        else { updateMediaSession(); renderPlayback(); }
        render();
    } finally { switching = false; }
}

function auth(mode) {
    const signup = mode === "signup";
    edit(signup ? "Create a local profile" : "Log in", `<div class="auth-brand">
        <svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><use href="#symfonyx-mark"/></svg>
        <span>Symfony<span class="brand-accent">X</span></span>
        </div><p>Demo profiles are stored in this browser. Use a demo passphrase you do not use elsewhere.</p>
        ${signup ? field("Display name", "name", "", "required autocomplete='nickname'") : ""}
        ${field("Username", "username", "", "required autocomplete='username'")}
        ${field("Demo passphrase", "passphrase", "", `type="password" required autocomplete="${signup ? "new-password" : "current-password"}" ${signup ? 'minlength="8"' : ""}`)}
        <label><input name="remember" type="checkbox"> Keep me signed in on this browser</label>`, async data => {
        if (!db) throw new Error("Browser storage is unavailable.");
        if (importing || switching) throw new Error("Wait for the current operation to finish.");
        const username = normalize(textValue(data.get("username"), 40));
        const passphrase = data.get("passphrase");
        if (!/^[\p{L}\p{N}_-]{3,32}$/u.test(username)) throw new Error("Use 3–32 letters, numbers, underscores or hyphens.");
        let account = await storeRequest("profiles", "get", username);
        if (signup) {
            if (account) throw new Error("That username already exists on this browser.");
            const name = textValue(data.get("name"), 60);
            if (!name) throw new Error("Enter a display name.");
            const salt = crypto.getRandomValues(new Uint8Array(16));
            account = { username, name, salt, hash: await verifier(passphrase, salt) };
            await storeRequest("profiles", "add", account);
        } else if (!account || !(account.salt instanceof Uint8Array) || await verifier(passphrase, account.salt) !== account.hash) {
            throw new Error("Username or demo passphrase is incorrect.");
        }
        await switchProfile(account, data.has("remember"));
        toast(`Signed in as ${account.name}.`);
    }, signup ? "Create account" : "Log in");
}

function editProfile() {
    if (!profile) return auth("login");
    edit("Edit profile", field("Display name", "name", profile.name, "required") +
        `<p>@${escape(profile.username)}</p>${button("Sign out", "logout")}`, async data => {
            const name = textValue(data.get("name"), 60);
            if (!name) throw new Error("Enter a display name.");
            const updated = { ...profile, name };
            await storeRequest("profiles", "put", updated);
            profile = updated;
            accountButtons();
            render();
            toast("Profile updated.");
        });
}


function editPlaylist(item) {
    if (!profile) { auth("signup"); return; }
    edit(item ? "Edit playlist" : "Create playlist",
        field("Name", "name", item?.name || "", "required") +
        `<label>Description<textarea name="description" maxlength="500" rows="3">${escape(item?.description || "")}</textarea></label>`, async data => {
            const name = textValue(data.get("name"));
            if (!name) throw new Error("Enter a playlist name.");
            const description = textValue(data.get("description"), 500);
            if (item) Object.assign(item, { name, description });
            else {
                item = { id: id(), name, description, tracks: [] };
                state.playlists.push(item);
            }
            await persist();
            location.hash = routeLink("playlist", item.id);
            render();
            toast("Playlist saved.");
        });
}

function addToPlaylist(key) {
    const track = catalogueMap.get(key);
    if (!track) return;
    if (!profile) { auth("login"); return; }
    if (!state.playlists.length) {
        edit("Add to playlist", `<p>Create a playlist before adding ${escape(track.title)}.</p>${button("Create playlist", "playlist-create")}`);
        return;
    }
    edit(`Add ${track.title} to playlist`, `<label>Playlist<select name="playlist" required>${state.playlists.map(item =>
        `<option value="${item.id}">${escape(item.name)}</option>`).join("")}</select></label>
        <label><input type="checkbox" name="duplicate"> Allow a duplicate copy of this song</label>`, async data => {
        const item = state.playlists.find(playlist => playlist.id === data.get("playlist"));
        if (!item) throw new Error("That playlist is unavailable.");
        if (item.tracks.includes(key) && !data.has("duplicate")) throw new Error("This song is already in the playlist.");
        item.tracks.push(key);
        await persist();
        render();
        toast(`Added to ${item.name}.`);
    }, "Add song");
}

function trackMenu(key, index) {
    const track = catalogueMap.get(key);
    if (!track) return;
    const item = route === "playlist" ? state.playlists.find(playlist => playlist.id === selection) : null;
    edit(track.title, `<div class="panel"><p>${escape([track.artist || "Unknown artist", track.album, track.language, track.genre, track.year].filter(Boolean).join(" · "))}</p>
        <div class="actions">${button("Play next", "play-next", { value: key })}${button("Add to queue", "enqueue", { value: key })}
        ${button("Add to playlist", "add-playlist", { value: key })}</div>
        ${item ? `<div class="actions">${button("Move up", "playlist-up", { value: index, disabled: index === 0 })}
            ${button("Move down", "playlist-down", { value: index, disabled: index === item.tracks.length - 1 })}
            ${button("Remove from playlist", "playlist-remove", { value: index })}</div>` : ""}
        ${track.blob ? `<div class="actions">${button("Edit metadata", "metadata", { value: key })}${button("Remove imported song", "remove-import", { value: key })}</div>` : ""}
        ${track.source ? `<p><a href="${track.source}">Recording source</a> · <a href="${track.licenseUrl}">${track.license}</a></p>` : ""}
        </div>`);
}

function metadata(data) {
    return {
        title: textValue(data.title), artist: textValue(data.artist), album: textValue(data.album),
        language: textValue(data.language, 40), genre: textValue(data.genre, 60),
        year: Number.isInteger(Number(data.year)) && Number(data.year) >= 1000 && Number(data.year) <= 3000 ? Number(data.year) : null
    };
}

function pairedLanguage(value) {
    return languages().find(language => normalize(language) === normalize(value)) || value;
}

function editMetadata(track) {
    edit("Edit song metadata", `${field("Title", "title", track.title, "required")}
        ${field("Artist", "artist", track.artist)}${field("Album", "album", track.album)}
        ${field("Language", "language", track.language, 'list="editor-languages"')}${languageOptions().replace("language-options", "editor-languages")}
        ${field("Genre", "genre", track.genre)}${field("Release year", "year", track.year, 'type="number" min="1000" max="3000"')}
        <label>Artwork<input name="artwork" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif"></label>
        <label><input name="removeArt" type="checkbox"> Use generated artwork</label>`, async data => {
        const fields = metadata(Object.fromEntries(data));
        if (!fields.title) throw new Error("Enter a title.");
        fields.language = pairedLanguage(fields.language);
        const file = data.get("artwork");
        let cover = data.has("removeArt") ? null : track.cover;
        if (file.size) {
            if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
                throw new Error("Choose a PNG, JPEG, WebP, GIF or AVIF image up to 5 MB.");
            }
            const objectUrl = URL.createObjectURL(file);
            try {
                const image = new Image();
                image.src = objectUrl;
                await image.decode();
            } catch { throw new Error("The artwork could not be opened."); }
            finally { URL.revokeObjectURL(objectUrl); }
            cover = file;
        }
        const saved = { ...track, ...fields, cover };
        await storeRequest("audio", "put", saved);
        imports = imports.map(item => item.id === track.id ? saved : item);
        state.metadata[track.id] = fields;
        await persist();
        rebuildCatalogue();
        updateMediaSession();
        render();
        renderPlayback();
        toast("Song metadata saved.");
    });
}

const audioExtensions = /\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|webm|aiff?|m4b)$/i;
function probeAudio(file) {
    return new Promise((resolve, reject) => {
        const probe = new Audio();
        const url = URL.createObjectURL(file);
        const timer = setTimeout(() => finish(), 10000);
        function finish(duration) {
            clearTimeout(timer);
            probe.onloadedmetadata = probe.onerror = null;
            probe.removeAttribute("src");
            probe.load();
            URL.revokeObjectURL(url);
            if (Number.isFinite(duration) && duration > 0) resolve(duration);
            else reject(new Error("Unsupported or unreadable audio."));
        }
        probe.preload = "metadata";
        probe.onloadedmetadata = () => finish(probe.duration);
        probe.onerror = () => finish();
        probe.src = url;
    });
}

async function importFiles(files) {
    if (!files.length || importing || switching) return;
    if (!db || !crypto.subtle) { toast("Audio import requires browser storage and HTTPS or localhost."); return; }
    const language = pairedLanguage(textValue($("#import-language")?.value, 40));
    const picker = $("#audio-files");
    if (picker) picker.disabled = true;
    importing = true;
    let added = 0;
    let duplicates = 0;
    const errors = [];
    for (const [index, file] of files.entries()) {
        const status = $("#import-status");
        if (status) status.textContent = `Importing ${index + 1} of ${files.length} · ${file.name}`;
        try {
            if (!file.size || !(file.type.startsWith("audio/") || audioExtensions.test(file.name))) throw new Error("Choose an audio file.");
            if (file.size > 150 * 1024 * 1024) throw new Error("This file exceeds the 150 MB per-track limit.");
            const fingerprint = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
            const key = "local-" + Array.from(new Uint8Array(fingerprint), byte => byte.toString(16).padStart(2, "0")).join("");
            if (imports.some(track => track.id === key)) { duplicates++; continue; }
            const duration = await probeAudio(file);
            const base = file.name.replace(/\.[^.]+$/, "");
            const separator = base.indexOf(" - ");
            const fields = metadata({
                title: separator < 0 ? base : base.slice(0, separator),
                artist: separator < 0 ? "" : base.slice(separator + 3), language
            });
            const track = { ...fields, ...state.metadata[key], id: key, owner, duration, blob: file };
            if (!track.language) track.language = language;
            if (!track.title) track.title = file.name;
            await storeRequest("audio", "add", track);
            imports.push(track);
            state.metadata[key] = metadata(track);
            added++;
        } catch (error) {
            if (error.name === "ConstraintError") duplicates++;
            else errors.push(`${file.name}: ${error.name === "QuotaExceededError" ? "Browser storage is full." : error.message || "Could not import."}`);
        }
    }
    importing = false;
    if (added) await persist();
    rebuildCatalogue();
    updateMediaSession();
    render();
    renderPlayback();
    const summary = `${added} imported · ${duplicates} duplicates · ${errors.length} failed`;
    const status = $("#import-status");
    if (status) status.textContent = [summary, ...errors].join(" • ");
    toast(errors.length ? `${summary}. ${errors[0]}` : summary);
}

async function removeImport(key) {
    const track = catalogueMap.get(key);
    if (!track?.blob) return;
    confirmAction("Remove imported song?", `Remove ${track.title} and its references from this profile's library?`, async () => {
        const updated = cleanState(state);
        updated.likes = updated.likes.filter(value => value !== key);
        for (const item of updated.playlists) item.tracks = item.tracks.filter(value => value !== key);
        delete updated.history[key];
        delete updated.metadata[key];
        checkpoint();
        updated.last = current === key ? "" : state.last;
        updated.position = current === key ? 0 : state.position;
        for (const name of ["pending", "previous", "cycle"]) updated[name] = state[name].filter(value => value !== key);
        await transaction(["audio", "state"], "readwrite", tx => {
            tx.objectStore("audio").delete([owner, key]);
            return tx.objectStore("state").put(updated, owner);
        });
        state = updated;
        ({ pending, previous, cycle } = updated);
        if (current === key) {
            current = "";
            resumeAt = null;
            mediaStatus = "";
            detachSource();
        }
        imports = imports.filter(item => item.id !== key);
        rebuildCatalogue();
        updateMediaSession();
        render();
        renderPlayback();
        toast("Imported song removed.");
    }, "Remove song");
}

function exportBackup() {
    checkpoint();
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, data: state }, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "symfonyx-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Profile data exported.");
}

function importBackup() {
    edit("Restore profile data", '<p>This replaces your current playlists, likes, history and preferences. Audio already imported stays in your library.</p><label>SymfonyX JSON backup<input type="file" name="backup" accept=".json,application/json" required></label>', async data => {
        if (!db) throw new Error("Browser storage is unavailable.");
        if (importing) throw new Error("Wait for the audio import to finish.");
        const file = data.get("backup");
        if (file.size > 5 * 1024 * 1024) throw new Error("Choose a backup under 5 MB.");
        let backup;
        try { backup = JSON.parse(await file.text()); } catch { throw new Error("This file is not valid JSON."); }
        if (backup?.version !== 1 || !backup.data || !Array.isArray(backup.data.playlists) || !Array.isArray(backup.data.likes)) {
            throw new Error("Choose a version 1 SymfonyX backup.");
        }
        audio.pause();
        checkpoint();
        await persist();
        const updated = cleanState(backup.data);
        const restored = imports.map(track => updated.metadata[track.id]?.title ? { ...track, ...updated.metadata[track.id] } : track);
        await transaction(["state", "audio"], "readwrite", tx => {
            const audioStore = tx.objectStore("audio");
            for (const track of restored) audioStore.put(track);
            return tx.objectStore("state").put(updated, owner);
        });
        await switchProfile(profile, false, false, true);
        toast("Profile data restored.");
    }, "Replace profile data");
}

async function resetData() {
    if (importing || switching) throw new Error("Wait for the current operation to finish.");
    audio.pause();
    checkpoint();
    await persist();
    await transaction(["profiles", "state", "audio"], "readwrite", tx => {
        for (const store of ["profiles", "state", "audio"]) tx.objectStore(store).clear();
    });
    await switchProfile(null, false, true, true);
    toast("All SymfonyX data was cleared.");
}

function toggleDrawer(open) {
    $("#sidebar").classList.toggle("open", open);
    $('[data-action="nav"]').setAttribute("aria-expanded", String(open));
}
function changeTheme(theme) {
    state.theme = theme;
    applyTheme();
    accountButtons();
    if ($("#theme-select")) $("#theme-select").value = state.theme;
    persist();
}
function syncVolume() {
    for (const input of $$("[data-volume]")) input.value = state.volume;
}

function moveItem(items, index, offset) {
    const destination = index + offset;
    if (index < 0 || index >= items.length || destination < 0 || destination >= items.length) return;
    [items[index], items[destination]] = [items[destination], items[index]];
}

const actions = {
    nav: () => {
        const open = !$("#sidebar").classList.contains("open");
        toggleDrawer(open);
        if (open) $('#navigation [aria-current="page"]')?.focus();
    },
    theme: () => {
        changeTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
        $('[data-action="theme"]').focus();
    },
    login: () => auth("login"),
    signup: () => auth("signup"),
    profile: editProfile,
    logout: async () => {
        await switchProfile(null);
        if (editor.open) editor.close();
        toast("Signed out. Guest mode is active.");
    },
    "close-editor": () => { if (!$("form[data-busy]", editor)) editor.close(); },
    "close-now": () => now.close(),
    now: () => { if (!now.open) now.showModal(); renderPlayback(); $(".dialog-head button", now).focus(); },
    toggle: togglePlayback,
    previous: goPrevious,
    next: () => advance(),
    repeat: () => { state.repeat = (state.repeat + 1) % 3; queueChanged(); },
    shuffle: () => {
        state.shuffle = !state.shuffle;
        if (state.shuffle) pending = shuffled(pending);
        queueChanged();
    },
    mute: () => {
        state.muted = !audio.muted;
        audio.muted = state.muted;
        persist();
        renderPlayback();
    },
    track: (value, ids) => startGroup(ids, Number(value)),
    "track-menu": (value, ids) => trackMenu(ids[Number(value)], Number(value)),
    group: (_, ids) => startGroup(ids.filter(key => catalogueMap.has(key))),
    "group-shuffle": (_, ids) => startGroup(ids, 0, true),
    "group-queue": (_, ids) => enqueue(ids),
    enqueue: key => { enqueue([key]); editor.close(); },
    "play-next": key => { enqueue([key], true); editor.close(); },
    "queue-up": index => { moveItem(pending, Number(index), -1); queueChanged(); },
    "queue-down": index => { moveItem(pending, Number(index), 1); queueChanged(); },
    "queue-remove": index => { pending.splice(Number(index), 1); queueChanged(); },
    "queue-play": index => {
        const [key] = pending.splice(Number(index), 1);
        if (!key) return;
        if (current) previous.push(current);
        loadTrack(key);
    },
    like: key => {
        if (!catalogueMap.has(key)) return;
        const liked = state.likes.includes(key);
        state.likes = liked ? state.likes.filter(item => item !== key) : [...state.likes, key];
        persist();
        render();
        renderPlayback();
        toast(liked ? "Removed from Liked Songs." : "Added to Liked Songs.");
    },
    "clear-search": () => {
        search = { query: "", language: "" };
        $("#search").value = "";
        $("#language-filter").value = "";
        searchResults();
        $("#search").focus();
    },
    "history-clear": () => confirmAction("Clear listening history?", "This removes your last-played timestamps and play counts.", async () => {
        state.history = {};
        await persist();
        render();
        toast("Listening history cleared.");
    }, "Clear history"),
    "playlist-create": () => editPlaylist(),
    "playlist-edit": key => editPlaylist(state.playlists.find(item => item.id === key)),
    "playlist-delete": key => confirmAction("Delete playlist?", "The playlist will be removed from this profile.", async () => {
        state.playlists = state.playlists.filter(item => item.id !== key);
        await persist();
        location.hash = "#playlists";
        toast("Playlist deleted.");
    }, "Delete playlist"),
    "add-playlist": addToPlaylist,
    "playlist-up": index => changePlaylistOrder(Number(index), -1),
    "playlist-down": index => changePlaylistOrder(Number(index), 1),
    "playlist-remove": index => changePlaylistOrder(Number(index), 0),
    metadata: key => editMetadata(catalogueMap.get(key)),
    "remove-import": removeImport,
    export: exportBackup,
    backup: importBackup,
    reset: () => confirmAction("Reset all SymfonyX data?", "This deletes every local profile, playlist, preference and imported audio file for this site.", resetData, "Reset app data")
};

function changePlaylistOrder(index, offset) {
    const item = state.playlists.find(playlist => playlist.id === selection);
    if (!item || !Number.isInteger(index) || index < 0 || index >= item.tracks.length) return;
    if (offset) moveItem(item.tracks, index, offset);
    else item.tracks.splice(index, 1);
    persist();
    editor.close();
    render();
}

document.addEventListener("click", async event => {
    const control = event.target.closest("[data-action]");
    if (!control || !ready || switching) return;
    const container = control.closest("[data-tracks]");
    try {
        await actions[control.dataset.action]?.(control.dataset.value, container ? JSON.parse(container.dataset.tracks) : []);
    } catch (error) { toast(error.message || "The action could not be completed."); }
});
$(".skip").addEventListener("click", event => {
    event.preventDefault();
    content.focus();
});
$("#sidebar").addEventListener("click", event => {
    if (event.target.closest("#navigation a, .brand")) {
        toggleDrawer(false);
        content.focus({ preventScroll: true });
    }
});
window.addEventListener("hashchange", () => {
    if (!ready) return;
    readRoute();
    render();
    $(".workspace").scrollTop = 0;
});
content.addEventListener("dragover", event => {
    const drop = event.target.closest("#drop");
    if (drop && event.dataTransfer.types.includes("Files")) {
        event.preventDefault();
        drop.classList.add("drag");
    }
});
content.addEventListener("dragleave", event => {
    const drop = event.target.closest("#drop");
    if (drop && !drop.contains(event.relatedTarget)) drop.classList.remove("drag");
});
content.addEventListener("drop", event => {
    const drop = event.target.closest("#drop");
    if (!drop) return;
    event.preventDefault();
    drop.classList.remove("drag");
    importFiles([...event.dataTransfer.files]);
});
document.addEventListener("input", event => {
    const input = event.target;
    if (input.id === "search") { search.query = input.value; searchResults(); }
    if (input.hasAttribute("data-seek")) seek(Number(input.value));
    if (input.hasAttribute("data-volume")) {
        state.volume = Number(input.value);
        audio.volume = state.volume;
        syncVolume();
        persist();
    }
});
document.addEventListener("change", event => {
    const input = event.target;
    if (input.id === "language-filter") { search.language = input.value; searchResults(); }
    if (input.id === "theme-select") changeTheme(input.value);
    if (input.id === "audio-files") importFiles([...input.files]);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && $("#sidebar").classList.contains("open") && !editor.open && !now.open) {
        toggleDrawer(false);
        $('[data-action="nav"]').focus();
    }
    if (!ready || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest("input, textarea, select, button, a, [contenteditable]") || editor.open) return;
    if (event.code === "Space") { event.preventDefault(); if (!event.repeat) togglePlayback(); }
    if (["ArrowLeft", "ArrowRight"].includes(event.key) && current) {
        event.preventDefault();
        seek(audio.currentTime + (event.key === "ArrowLeft" ? -5 : 5));
    }
});
systemTheme.addEventListener("change", () => { if (state.theme === "system") { applyTheme(); accountButtons(); } });
new ResizeObserver(() => document.documentElement.style.setProperty("--player-height", `${$("#player").offsetHeight}px`)).observe($("#player"));

async function initialize() {
    applyTheme();
    try {
        db = await openDatabase();
        const name = session("sessionStorage") || session("localStorage");
        const account = name ? await storeRequest("profiles", "get", name) : null;
        await switchProfile(account, Boolean(session("localStorage")));
    } catch {
        toast("Saved data could not be opened. Guest listening is available.");
        readRoute();
        accountButtons();
        render();
        renderPlayback();
    }
    ready = true;
    content.setAttribute("aria-busy", "false");
}
initialize();
