let currentSong = new Audio();
let songs;
let length;
let currFolder;

function decodeURIWithCommas(encodedStr) {
    return decodeURIComponent(encodedStr.replace(/%2C/g, ','));
}

function decodeSongNameAndArtists(song) {
    song = song.replaceAll("%20", " ");
    song = song.replaceAll("%2C", ",");
    song = song.slice(0, song.length - 4);
    return song.split(" - ");
}

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');
    return `${formattedMinutes}:${formattedSeconds}`;
}

const updateSongList = (pause = false) => {
    // Reset all songs in the list to "Play Now"
    document.querySelectorAll(".songList li").forEach(li => {
        li.querySelector(".playnow span").innerText = "Play Now";
        li.querySelector(".playnow img").src = "Images/play1.svg";
    });
    let [track, artists] = decodeSongNameAndArtists(currentSong.src.split("/").splice(-1)[0]);
    let songListItem = document.querySelector(".songList").getElementsByClassName(`${track}_${artists}`)[0];
    if (songListItem) {
        if (!pause) {
            songListItem.querySelector(".playnow span").innerText = "Playing";
            songListItem.querySelector(".playnow img").src = "Images/playing.svg";
        } else {
            songListItem.querySelector(".playnow span").innerText = "Play Now";
            songListItem.querySelector(".playnow img").src = "Images/play1.svg";
        }
    }
};

const playMusic = (track, artists, pause = false) => {
    currentSong.src = `/${currFolder}/` + track + " - " + artists + ".mp3";
    if (!pause) {
        currentSong.play();
        updateSongList();
        play.src = "Images/pause.svg";
    }
    else
        updateSongList(true);
    document.querySelector(".songinfo").innerHTML = decodeURIWithCommas(track + " - " + artists);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
}

async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(`/${currFolder}/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a");
    songs = [];
    for (let i = 0; i < anchors.length; i++) {
        const element = anchors[i];
        if (element.href.endsWith(".mp3")) songs.push(element.href.split(`/${currFolder}/`)[1]);
    }

    // Show all the songs in the playlist
    let songList = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songList.innerHTML = '';
    for (let song of songs) {
        song = decodeSongNameAndArtists(song);
        songList.innerHTML +=
            `<li class="${song[0]}_${song[1]}">
                <img class="invert" src="Images/music.svg" alt="music">
                <div class="info">
                    <div>${song[0]}</div>
                    <div>${song[1]}</div>
                </div>
                <div class="playnow">
                    <span>Play Now</span>
                    <img class="invert" src="Images/play1.svg" alt="playnow">
                </div>
            </li>`;
    }

    // Attach an event listener to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", () => {
            let songInfo = e.querySelector(".info");
            playMusic(songInfo.firstElementChild.innerHTML.trim(), songInfo.lastElementChild.innerHTML.trim());
        })
    });

    currentSong.addEventListener("ended", () => {
        updateSongList(true);
        play.src = "Images/play1.svg";
        let currSong = currentSong.src.split("/").slice(-1)[0].replaceAll(",", "%2C");
        let index = songs.indexOf(currSong);
        nextSong = decodeSongNameAndArtists(songs[(index + 1) % length]);
        setTimeout(() => { playMusic(nextSong[0], nextSong[1]) }, 500);
    });

    return songs;
}

async function displayAlbums() {
    // Display all the playlists on the page
    let a = await fetch(`http://127.0.0.1:5500/Songs/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a");
    let allCards = document.querySelector(".allCards");
    let array = Array.from(anchors);
    for (let i = 0; i < array.length; i++) {
        const element = array[i];
        if (element.href.includes("/Songs/")) {
            let folder = element.href.split("/").slice(-1)[0];
            // Now, get the metadata of the folders
            let b = await fetch(`http://127.0.0.1:5500/Songs/${folder}/info.json`);
            let response = await b.json();
            allCards.innerHTML +=
                `<div class="cardContainer">
                    <div data-folder="${folder}" class="card">
                        <div class="play">
                            <img src="Images/play2.svg" alt="play2">
                        </div>
                        <img width="200px" height="200px" src="/Songs/${folder}/cover.jpeg" alt="card">
                        <h3>${response.title}</h3>
                        <p>${response.description}</p>
                    </div>
                </div>`;
        }
    }

    // Attach an event listener to the cards such that it loads the playlist and plays 1st song when clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getSongs(`Songs/${item.currentTarget.dataset.folder}`);
            let song = decodeSongNameAndArtists(songs[0]);
            playMusic(song[0], song[1]);
        })
    })
}

(async function main() {
    // Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = 0;
    })

    // Add an event listener for close button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    })

    displayAlbums();

    // Get the list of all songs
    await getSongs("Songs/Bengali");
    length = songs.length;
    let firstSong = decodeSongNameAndArtists(songs[0]);
    playMusic(firstSong[0], firstSong[1], true);

    // Attach an event listener to play
    play.addEventListener("click", () => {
        /* 
           Here in this line, 'play' is the id of the play button.
           If we give "id" to any element, it can be accessed directly in JS like this
        */
        if (currentSong.paused) {
            currentSong.play();
            updateSongList();
            play.src = "Images/pause.svg"
        }
        else {
            currentSong.pause();
            updateSongList(true);
            play.src = "Images/play1.svg"
        }
    })

    // Attach an event listener to previous
    previous.addEventListener("click", () => {
        let currSong = currentSong.src.split("/").slice(-1)[0].replaceAll(",", "%2C");
        let index = songs.indexOf(currSong);
        prevSong = decodeSongNameAndArtists(songs[(index - 1 + length) % length]);
        playMusic(prevSong[0], prevSong[1]);
    })

    // Attach an event listener to next
    next.addEventListener("click", () => {
        let currSong = currentSong.src.split("/").slice(-1)[0].replaceAll(",", "%2C");
        let index = songs.indexOf(currSong);
        nextSong = decodeSongNameAndArtists(songs[(index + 1) % length]);
        playMusic(nextSong[0], nextSong[1]);
    })

    // Listen for song's timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 99.4 + "%";
        let value = (currentSong.currentTime / currentSong.duration) * 100;
        document.querySelector(".seekbar").style.background = `linear-gradient(to right, white ${value}%, #787878 ${value}%)`;
    })

    // Add an event listener for seeking anywhere in the seekbar
    document.querySelector(".seekbar").addEventListener("click", (e) => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        document.querySelector(".seekbar").style.background = `linear-gradient(to right, white ${percent}%, #787878 ${percent}%)`;
        currentSong.currentTime = (currentSong.duration * percent) / 100;
    })

    // Update volumebtn on click (mute or sound)
    volumebtn.addEventListener("click", () => {
        let vol = currentSong.volume;
        let element = document.getElementById("volumeslider");
        if (vol <= 0) {
            volumebtn.src = "Images/volume_full.svg";
            currentSong.volume = 0.5;
            element.value = 0.5;
            element.style.background = `linear-gradient(to right, #6e8bff 50%, #787878 50%)`;
        }
        else {
            volumebtn.src = "Images/volume_off.svg";
            currentSong.volume = 0;
            element.value = 0;
            element.style.background = `linear-gradient(to right, #6e8bff 0%, #787878 0%)`;
        }
    })

    // Update volumeslider and volumebtn when slider is moved
    volumeslider.addEventListener("input", function () {
        currentSong.volume = volumeslider.value;
        let value = volumeslider.value * 100; // Convert to percentage
        volumeslider.style.background = `linear-gradient(to right, #6e8bff ${value}%, #787878 ${value}%)`;
        if (value > 67 && value <= 100) volumebtn.src = "Images/volume_full.svg";
        else if (value > 33 && value <= 67) volumebtn.src = "Images/volume_med.svg";
        else if (value > 0 && value <= 33) volumebtn.src = "Images/volume_low.svg";
        else volumebtn.src = "Images/volume_off.svg";
    });
})()