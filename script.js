const artistInput = document.getElementById('artistInput');
const searchBtn = document.getElementById('searchBtn');
const statusMsg = document.getElementById('statusMsg');
const dashboard = document.getElementById('dashboard');
const statTracks = document.getElementById('statTracks');
const statAlbums = document.getElementById('statAlbums');
const statAvgLen = document.getElementById('statAvgLen');
const statGenre = document.getElementById('statGenre');
const yearchart = document.getElementById('yearchart');

async function searchArtist() {
    const name = artistInput.value.trim();
    if (name === "") return;
    statusMsg.textContent = "Loading...";


    const response = await fetch(("https://musicbrainz.org/ws/2/recording?query=artist:" + encodeURIComponent(name) + "&fmt=json&limit=50"));

    const data = await response.json();

    console.log(data.recordings);
   statusMsg.textContent="Found " + data.recordings.length+ "tracks for" + name;

   updateStats(data.recordings);
   renderchart(data.recordings);
    dashboard.classList.remove("hidden");
}

searchBtn.addEventListener("click", searchArtist);

function updateStats(tracks) {
     statTracks.textContent= tracks.length;

    const albums= new Set();
    tracks.forEach(track => {
      if (track.releases && track.releases.length > 0) {
        albums.add(track.releases[0].title);
     }

});


statAlbums.textContent= albums.size;

let totalMs = 0;
let timecount = 0;
tracks.forEach(track => {
    if (track.length) {
        totalMs += track.length;
        timecount++;
    }
});

if (timecount > 0) {
    const avgSec = Math.round(totalMs/timecount/ 1000);
    const mins = Math.floor(avgSec/ 60);
    const secs = String(avgSec% 60).padStart(2, '0');
    statAvgLen.textContent = mins + ":" + secs;
} else {
    statAvgLen.textContent = "N/A";
}

const tagCounts ={};
tracks.forEach(track=> {
    if (track.tags) {
        track.tags.forEach(tag => {
            tagCounts[tag.name] =(tagCounts[tag.name] || 0) +1;
        })
    }
})

const topTag = Object.keys(tagCounts).sort((a,b) => tagCounts[b] -tagCounts[a])[0];
statGenre.textContent = topTag || "Pop/Rock";
} 

function renderchart(tracks) {
    yearchart.innerHTML = "";
    const yearcount = {};
    tracks.forEach(track => {
        if(track['first-release-date']) {
            const year = track['first-release-date'].slice(0,4);
            yearcount[year] = (yearcount[year] || 0) + 1;
        }
    });
     const years=Object.keys(yearcount).sort();
     const maxCount = Math.max(...Object.values(yearcount));
     years.forEach(year => {
        const col = document.createElement("div");
        const fill = document.createElement("div");
        const countLabel = document.createElement("span");
        const yearLabel = document.createElement("span");
        col.classList.add("bar-col");
        fill.classList.add("bar-fill");
        countLabel.classList.add("bar-count");
        yearLabel.classList.add("bar-year");

        countLabel.textContent = yearcount[year];
        yearLabel.textContent = year;
        fill.style.height = Math.round(yearcount[year]/maxCount*80) + "%";

        col.appendChild(fill);
        col.appendChild(countLabel);
        col.appendChild(yearLabel);
        yearchart.appendChild(col);
     })
}

document.querySelectorAll(".present-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        artistInput.value =btn.dataset.artist;
        searchArtist();
    })
})

artistInput.addEventListener("keydown", e => {
    if (e.key === "Enter") searchArtist();
});