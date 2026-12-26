//Shared with Jerma Subtitle Search, so new streams only need to be added in one place.
//https://github.com/JermaSites/Jerma-Subtitle-Search/blob/main/src/assets/videos.json
const databaseUrl = "https://raw.githubusercontent.com/JermaSites/Jerma-Subtitle-Search/main/src/assets/videos.json";

//The database also has regular YouTube uploads, only streams have a stream_date and/or stream_title.
function isStream(video) {
    return Boolean(video.stream_date || video.stream_title);
}

//Some streams have no date, or only a year ("2016", "2015-2016"), so a month can't be guessed for them.
function hasFullDate(video) {
    return /^\d{4}-\d{2}-\d{2}$/.test(video.stream_date ?? "");
}

//Returns [id, title, date (YYYY-MM-DD)] for every playable stream.
export async function loadVideos() {
    const response = await fetch(databaseUrl);
    if (!response.ok) {
        throw new Error("Failed to load video database: HTTP " + response.status);
    }

    const videos = (await response.json())
        .filter(video => isStream(video) && hasFullDate(video))
        .map(video => [video.id, video.title, video.stream_date]);

    if (videos.length === 0) {
        throw new Error("Video database contains no playable streams");
    }
    return videos;
}
