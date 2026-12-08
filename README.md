# SymfonyX

**Vibe & Thrive**

SymfonyX is a browser-based music player for discovering a small, openly licensed catalogue and organizing audio you already have. It started as a Spotify-inspired frontend exercise by Himesh Bhattacharjee. The current project has its own blue palette and typographic wordmark, with a shared player, personal playlists and a library stored on the listener’s device. The goal is a useful personal player that can run from a static site with no account server or build step.

[Getting started](#getting-started) · [Features](#features) · [Architecture](#application-architecture) · [Music credits](#music-credits-and-licensing) · [Deployment](#deployment)

## Live demonstration

GitHub Pages publication is pending the [legacy media history cleanup](#legacy-media-history). A local preview offers the full application. Open it in your browser and start listening as a guest, or choose **Sign up** to keep a separate library under a browser-local profile.

## Features

| Feature | What you can do |
| --- | --- |
| Player and Now Playing | Play, pause, seek, skip, change volume and mute from the persistent player. Open Now Playing for the active track, queue and additional controls. |
| Queue and playback order | Add tracks to the queue, play a track next, move or remove queued entries, and start a collection or playlist. Use shuffle or switch between repeat off, repeat all and repeat one. |
| Discovery | Browse the English, Bengali and Hindi collections. Search titles, artists, albums, languages, genres and playlist names. Filter tracks by language. |
| Personal library | Like tracks, create playlists on a local profile, and reorder or remove playlist entries. Recently Played shows listening activity and play counts, which also inform recommendations. |
| Local audio | Select or drag in audio files, skip exact duplicates, and edit track details or add artwork. Imported recordings and artwork are available on the same browser and site after a reload. |
| Profiles and preferences | Listen as a guest or create a browser-local profile with its own library, history and player state. Choose dark, light or system appearance. |
| Backup and restore | Export a JSON backup from Settings and restore it into the current profile. Restore replaces profile data such as playlists, history and preferences. |
| Responsive and keyboard controls | Use the navigation drawer on small screens. Press Space to toggle playback or Left and Right to seek five seconds outside interactive controls. Supported browsers can expose system media controls. |

## Technology stack

| Technology | Role |
| --- | --- |
| HTML5 and CSS3 | Semantic page shell, native dialogs, adaptive layout, theme tokens and generated artwork. |
| Vanilla JavaScript | Hash navigation, rendering, catalogue, queue, profiles, playlists and import handling. |
| HTML Audio API | One shared `HTMLAudioElement` manages playback, seeking, volume and media events. |
| IndexedDB | Versioned stores for profile records, per-profile state, and imported audio and artwork Blobs. |
| localStorage and sessionStorage | Small sign-in markers for remembered and tab-session sign-in. |
| Web Crypto API | Salted PBKDF2 with SHA-256 for demo passphrase verification, and SHA-256 fingerprints for imported audio duplicate detection. |
| Media Session API | Track metadata and playback actions for compatible browsers and operating systems. |
| GitHub Pages | Intended static host, with `index.html` at the publishing branch root. |

## Application architecture

The HTML shell holds the sidebar, content region, dialogs and shared audio element. Hash routes switch views inside that shell, so browsing collections or settings does not interrupt playback. A catalogue combines the three external recordings with imported tracks for the active profile. The queue, liked songs, history and playlists refer to tracks by ID. Imported files stay in IndexedDB and are played through temporary object URLs. Theme settings belong to the active profile.

```mermaid
flowchart LR
    UI["HTML shell and hash-routed views"] <--> JS["Vanilla JavaScript"]
    JS <--> Player["Shared HTML audio element"]
    Catalogue["Wikimedia Commons recordings"] --> Player
    JS <--> DB["IndexedDB · profiles, state and imported files"]
    DB --> Blob["Imported audio object URLs"]
    Blob --> Player
    JS <--> Session["localStorage and sessionStorage sign-in markers"]
    JS --> Theme["Theme preference and CSS custom properties"]
    Player <--> Media["Media Session when supported"]
```

## Project structure

```text
SymfonyX/
├── index.html    Page shell, dialogs, audio element and font links
├── script.js     Navigation, library, profiles, persistence and playback
├── style.css     Branding, themes, components and responsive layout
├── utility.css   Base styles, focus, skip link and reduced-motion rules
└── README.md     Project, usage, licensing and deployment documentation
```

## Getting started

Clone the existing repository. During the current publication hold, use the local checkout that contains the modernization commits. The remote branch still contains the original player.

```sh
git clone https://github.com/HimeshBhattacharjee/SymfonyX.git
cd SymfonyX
```

From the application directory, start a local HTTP server with Python 3 and open `http://localhost:8000/`. Localhost provides the secure browser context needed by Web Crypto.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

1. Open a language collection on **Home** to play a public recording.
2. Choose **Sign up** and enter a display name, a username and a unique demo passphrase for your own local library.
3. Open **Local Music** and pick or drop audio files. Set a language before import or edit the track’s metadata later.
4. Open **My Playlists**, create a playlist, and use a track’s options menu to add it.

## Data storage, privacy and authentication

Profiles are scoped to this site’s origin and the browser profile you use. SymfonyX verifies demo passphrases with salted PBKDF2. This is local demo authentication and provides no server-backed account security. Use a passphrase you have never used for a real account.

Imported audio and artwork are stored as Blobs in IndexedDB. SymfonyX does not upload them. Public playback contacts Wikimedia Commons and web fonts are fetched from Google Fonts. Profiles, playlists and preferences do not synchronize across devices or browser origins. Clearing site data, using **Reset all app data**, or losing browser storage can remove your saved library.

JSON backups include profile data such as playlists, likes, preferences and track metadata. They exclude passphrases, audio files and artwork files. Keep the original recordings separately. Reimport matching audio files to reconnect playlist and library entries after restoring a backup.

## Music credits and licensing

| Recording | Performer or contributor | Language | Source | Recording licence | Attribution |
| --- | --- | --- | --- | --- | --- |
| Auld Lang Syne | Bautsch | English collection | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:AuldLangSyne.ogg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Credit provided voluntarily. Original audio streamed as provided. |
| আমার মুক্তি আলোয় আলোয় | Paramanu Sarkar, after Rabindranath Tagore | Bengali collection · instrumental | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Amar_mukti_aloy_aloy_(Rabindra_Sangeet)_on_Electric_guitar_by_Paramanu_Sarkar.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Credit the contributor, link the licence and indicate changes. Original audio streamed as provided. |
| Kirtana in Hindi | Local performers, recorded by Subhashish Panigrahi | Hindi | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kirtana_in_Hindi.ogg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | Credit the contributor, link the licence and indicate changes. The app uses the Commons MP3 transcode as provided. Share adaptations under the same or a compatible licence. |

Artwork for the public catalogue is generated in CSS with inline icons. The [Google Fonts families](https://github.com/google/fonts/tree/main/ofl) Space Grotesk, Plus Jakarta Sans, Noto Sans Bengali and Noto Sans Devanagari are distributed under the SIL Open Font License. The repository has no standalone software licence. The third-party recording and font licences apply to their respective works.

## Browser compatibility

Use a current browser with HTML audio, IndexedDB, Web Crypto, native dialogs and CSS grid. Use HTTPS or localhost for profile creation and audio import. Codec support varies by browser and operating system. The app tests whether selected files can be opened before importing them. Media Session controls are available where the browser and operating system expose them. System fonts remain available when the web fonts cannot load.

## Testing and verification

The modernization baseline was tested in Microsoft Edge with profile creation and isolation, playlist and queue operations, search, likes, listening history, backup restoration, reset and persistence after browser restart. It also played all three external recordings and ran from a local GitHub Pages-style project path.

The branding release was retested in Edge at a local `/SymfonyX/` path. Both themes passed layout checks at 320, 390, 768, 1024 and 1440 pixels. All four web-font families loaded, and Bengali and Devanagari track names survived audio import. Keyboard checks covered opening and closing the mobile drawer, the skip link, playback and seeking. The test also exercised profile isolation, queue changes, playlists, likes, listening history, duplicate audio import, saved playback state after refresh, and failure handling for unavailable audio and an empty catalogue. All three public recordings played, and the test recorded no uncaught JavaScript exceptions.

## Known limitations

- The catalogue contains three openly licensed recordings. There is no commercial streaming service integration.
- Authentication and saved libraries are local to one browser and origin. Cross-device synchronization is unavailable.
- Browser-managed storage can fill up or be cleared. Imported tracks are limited to 150 MB per file.
- External playback depends on Wikimedia Commons availability and browser codec support.

## Deployment

After the legacy media has been resolved, push the approved publishing branch to the existing `HimeshBhattacharjee/SymfonyX` repository. For the default branch, open **Settings → Pages**, select **Deploy from a branch**, then choose **main** and **/(root)**. Save and wait for GitHub’s deployment to succeed. Open the URL shown in Pages, then test the homepage, a bookmarked hash route and a catalogue recording. Update this README’s Live Demonstration section with the verified URL. Future approved pushes to the selected branch update the site. [GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### Legacy media history

The initial commit `9db0392` contains two MP3s and a collection cover under each of `Songs/English`, `Songs/Bengali` and `Songs/Hindi`. It also contains the legacy logo files and icons under `Images/`. The media was first removed from the tracked tree by `ddc8c98`. The current working tree has no legacy media or graphics. The initial commit remains reachable from local and remote `main`. Deleting paths in a later commit leaves their earlier contents accessible. No additional remote branches, tags or advertised pull-request refs were found during the audit.

| Historical directory | Recordings and artwork affected |
| --- | --- |
| `Songs/English/` | `Little Bit Better - Caleb Hearn, ROSIE.mp3`, `Missing Piece - Vance Joy.mp3`, `cover.jpeg` |
| `Songs/Bengali/` | `Kichchu Chaini Aami - Anirban Bhattacharya.mp3`, `Majhe Majhe Tobo - Arindom.mp3`, `cover.jpeg` |
| `Songs/Hindi/` | `Kyon - Papon, Sunidhi Chauhan.mp3`, `Pasoori - Shae Gill, Ali Sethi.mp3`, `cover.jpeg` |
| `Images/` | `logo1.svg`, `logo2.png`, and legacy interface and social icons |

<details>
<summary>Approved history cleanup procedure</summary>

Perform these steps only after the repository owner explicitly approves the history rewrite and replacement of remote `main`. Coordinate a pause in pushes and review GitHub branch protections first. Keep the backup private and outside the publishing repository.

1. From the clean, finalized working checkout, record all local and remote refs using `git for-each-ref` and `git ls-remote origin`. If the remote has additional branches, tags, pull-request refs or commits beyond the audited state, review them before using this main-only procedure. Review forks and existing clones separately.
2. In PowerShell, save a private bundle and make a fresh scratch clone of the finalized local branch. Install [git-filter-repo](https://github.com/newren/git-filter-repo) separately from the project before running the filter.

   ```powershell
   $repo = (Get-Location).Path
   $github = 'https://github.com/HimeshBhattacharjee/SymfonyX.git'
   $remoteTip = ((git ls-remote $github refs/heads/main) -split '\s+')[0]
   if ($remoteTip -ne '9db03923b6d9103454657b85105230d4aca7cace') {
       throw 'Remote main changed. Review the remote before proceeding.'
   }
   $scratch = Join-Path (Split-Path $repo) ('SymfonyX-clean-' + [guid]::NewGuid())
   git bundle create "${scratch}.bundle" main
   git bundle verify "${scratch}.bundle"
   git clone --no-local --single-branch --branch main --no-tags $repo $scratch
   Set-Location $scratch
   git filter-repo --path Songs/ --path Images/ --invert-paths
   git log --all -- Songs Images
   git rev-list --objects --all | Select-String ' (Songs|Images)/'
   git ls-tree -r --name-only main
   git fsck --full
   ```

3. Stop if any command fails or the history scans return legacy paths. Review the rewritten commits and confirm that the tip contains only the five documented files. Serve the rewritten tip locally and check playback and relative paths. Then replace only remote `main` using the previously recorded tip as an explicit lease.

   ```powershell
   git remote add origin $github
   git push "--force-with-lease=refs/heads/main:${remoteTip}" origin main:main
   git ls-remote origin
   ```

4. After a successful push, restore branch protection. Verify the rewritten branch from a fresh clone, then configure Pages. Ask anyone with an existing clone to move to the rewritten history and avoid merging the old history back. Commit hashes and links to them change. Forks, existing clones, pull-request refs and cached views may retain old objects. Review these separately with their owners or GitHub. Never push the private backup bundle or a branch from it. [Git history removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)

</details>

## Author

Created and developed by **Himesh Bhattacharjee**. [GitHub profile](https://github.com/HimeshBhattacharjee)
