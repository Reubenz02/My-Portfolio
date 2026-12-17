const artistInput = document.getElementById('artistInput');
const searchBtn = document.getElementById('searchBtn');
const statusMsg = document.getElementById('statusMsg');
const dashboard = document.getElementById('dashboard');
const statTracks = document.getElementById('statTracks');
const statAlbums = document.getElementById('statAlbums');
const statAvgLen = document.getElementById('statAvgLen');
const statGenre = document.getElementById('statGenre');
const yearchart = document.getElementById('yearchart');
const trackList = document.getElementById('trackList');
const artistHeading = document.getElementById('artistHeading');
const albumFilter = document.getElementById('albumFilter');
const sortSelect = document.getElementById('sortselect');

let currentTracks = [];

async function searchArtist() {
    const name = artistInput.value.trim();
    if (name === "") return;
    statusMsg.textContent = "Loading...";


try {
    const base=["https:/", "musicbrainz.org","ws","2","recording"].join("/");
    const url=base+"?query=artist:" + encodeURIComponent('"' + name + '"') + "&fmt=json&limit=100";
    const response = await fetch(url);
    const data = await response.json();

    if (!data.recordings || data.recordings.length === 0) {
        statusMsg.textContent = "No tracks found for " + name;
        dashboard.classList.add("hidden");
        return;
    }

    console.log(data.recordings);
   statusMsg.textContent="Found " + data.recordings.length + "tracks for" + name;

   currentTracks=data.recordings;
   artistHeading.textContent=name+'-Overview';
   populateAlbumFilter(data.recordings);


   updateStats(data.recordings);
   renderchart(data.recordings);
   renderTrackList(data.recordings);
    dashboard.classList.remove("hidden");
}  catch(error) {
    statusMsg.textContent="Error fetching data.";
    dashboard.classList.add('hidden');
}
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

function renderTrackList(tracks) {
    trackList.innerHTML = "";
    tracks.forEach(track => {
        const card = document.createElement("div");
        card.classList.add("track-card");
        const info = document.createElement("div");
        info.classList.add("track-info");
        const textwrap = document.createElement("div");
        const title = document.createElement("div");
        title.classList.add("track-title");
        const sub = document.createElement("div");
        sub.classList.add("track-sub");
        const duration = document.createElement("span");
        duration.classList.add("track-sub");
        title.textContent = track.title;
        let albumName = "Single";
        if (track.releases && track.releases.length > 0) {
            albumName = track.releases[0].title;
        }
        let releaseYear = "Unknown";
        if (track['first-release-date']) {
            releaseYear = track['first-release-date'].slice(0, 4);
        }
        sub.textContent = albumName + " • " + releaseYear;
        duration.textContent = track.length ? Math.floor(track.length / 60000) + ":" + String(Math.floor((track.length % 60000) / 1000)).padStart(2, "0") : "Unknown";
        textwrap.appendChild(title);
        textwrap.appendChild(sub);
        info.appendChild(textwrap);
        card.appendChild(info);
        card.appendChild(duration);
        trackList.appendChild(card);
    })
}




document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        artistInput.value =btn.dataset.artist;
        searchArtist();
    })
})

artistInput.addEventListener("keydown", e => {
    if (e.key === "Enter") searchArtist();
});



function populateAlbumFilter(tracks) {
    albumFilter.innerHTML = '<option value="All">All Albums</option>';
    const albums = new Set();

    tracks.forEach(track => {
        const album = (track.releases && track.releases.length > 0)
            ? track.releases[0].title
            : "Single";
        albums.add(album);
    });
   [...albums].sort().forEach(album => {
        const option = document.createElement('option');
        option.value = album;
        option.textContent = album;
        albumFilter.appendChild(option);
    });
}

function filterAndSortTracks() {
    let filteredTracks = [...currentTracks];
if (albumFilter.value !== "All") {
    filteredTracks = filteredTracks.filter(track => {
        const album = (track.releases && track.releases.length > 0)
            ? track.releases[0].title
            : "Single";
        return album === albumFilter.value;
    });
}


    if (sortSelect.value === "newest") {
          filteredTracks.sort((a, b) => (b['first-release-date'] || "0000").localeCompare(a['first-release-date'] || "0000"));
    } else if (sortSelect.value === "oldest") {
        filteredTracks.sort((a,b) => (a['first-release-date'] || "9999").localeCompare(b['first-release-date'] || "9999"));
    } else if (sortSelect.value === "longest") {
        filteredTracks.sort((a,b) => (b.length || 0) - (a.length || 0));
    }

    renderTrackList(filteredTracks);
 } 

 albumFilter.addEventListener('change', filterAndSortTracks);
 sortSelect.addEventListener('change', filterAndSortTracks);




