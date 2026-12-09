import { getCookie, setCookie } from "./cookies.js";
import { videos } from "./videos.js";

//Videos extracted from Jerma Streams Chronological playlist by Stephanie K
//https://www.youtube.com/playlist?list=PLd4kmFVnghOiWHL8EStIzMXwySWm-7K1f

//Extract videos (to play at random depending on the date)
//https://gist.github.com/milankragujevic/cf0e503407104b1e444efa18f4108ce1
/*var els = document.getElementsByClassName('yt-simple-endpoint style-scope ytd-playlist-video-renderer');
var show="[";
for(i = 0;i<els.length;i++){
    var el = els[i];
    show += "'" + (el.href.split('?v=')[1].split('&list')[0] + "', ");
}
console.log(show);*/

//Extract titles (to skip videos which contain dates in the title)
/*var els = document.getElementsByClassName('yt-simple-endpoint style-scope ytd-playlist-video-renderer');
var show="[";
for(i = 0;i<els.length;i++){
    var el = els[i];
    show += '"' + el.title.replaceAll("Jerma Streams - ", "").replaceAll("'", "").replaceAll('"', "") + '", ';
}
show + "];"
console.log(show);*/

if (Boolean(getCookie('jermdleCookies'))) {

}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

//really simple LCG randomizer
function SeededRandom(seed) {
    // LCG using GCC's constants
    this.m = 0x80000000; // 2**31;
    this.a = 1103515245;
    this.c = 12345;

    this.state = seed ? seed : Math.floor(Math.random() * (this.m - 1));
}

SeededRandom.prototype.nextInt = function () {
    this.state = (this.a * this.state + this.c) % this.m;
    return this.state;
}

const minDate = new Date(2012, 0, 1); //Y M D
const currentDate = new Date();
console.log(currentDate);
let guessMonth = minDate.getMonth();
let guessYear = minDate.getFullYear();
let guessCount = 0;
const msSinceStart = currentDate.getTime(); //ms
const daysSinceStart = Math.floor(msSinceStart / 86400000);

//Generate random number from seed so the order is deterministic yet not chronological.
let videoIndex = Math.abs(new SeededRandom(daysSinceStart).nextInt()) % videos.length;
console.log(daysSinceStart + " -> " + videoIndex);
let foundVideo = false;
let videoId = "";
let videoTitle = "";
let videoDate = "";
while (!foundVideo) {
    const [id, title, date] = videos[videoIndex];

    if (months.some(element => title.includes(element))) {
        videoIndex = (videoIndex + 1) % videos.length;
    }
    else {
        //JS Date object MONTH is zero based, but day isn't. wtf :(
        const [year, month, day] = date.split("-").map(Number);
        videoId = id;
        videoTitle = title;
        videoDate = new Date(year, month - 1, day);
        foundVideo = true;
    }
}

//Finally load the video on the webpage
document.getElementById("ytVideo").src = "https://www.youtube-nocookie.com/embed/" + videoId + "?si=XsEbPTBT-QVkH7X4&amp;controls=1&amp;start=60&amp;autoplay=1";
document.getElementById("ytTitle").textContent = videoTitle;

const submit = document.getElementById('submit');
const share = document.getElementById('share');
const slider = document.getElementById('slider');
const table = document.getElementById('table');
const backgroundOverlay = document.getElementById('overlayBackground');
const overlay = document.getElementById('overlay');

slider.max = monthDiff(currentDate, minDate);
slider.value = Math.floor(slider.max / 2);
setGuess(Number(slider.value));

slider.addEventListener('input', function () {
    setGuess(Number(slider.value));
}, false);

function setGuess(index){
    const total = minDate.getMonth() + index;
    guessYear = minDate.getFullYear() + Math.floor(total / 12);
    guessMonth = total % 12;

    updateDate();
}

function updateDate(){
    submit.textContent = months[guessMonth] + " " + guessYear;
}

const tooSoonText = "👈Too recent!";
const tooLateText = "👉Too old!";
const correctText = "👍Correct!";

const tooSoonTip = "The stream occurred before this date";
const tooLateTip = "The stream occurred after this date";

submit.addEventListener('click', function () {
    let videoYear = videoDate.getFullYear();
    let videoMonth = videoDate.getMonth();

    let resultRow = document.getElementById("row" + guessCount);
    let guessCell = resultRow.getElementsByTagName("td")[0];
    let resultCell = resultRow.getElementsByTagName("td")[1];

    guessCell.textContent = months[guessMonth] + " " + guessYear;
    resultCell.style.backgroundColor = 'darkred';
    resultCell.style.color = 'white';

    let correct = false;
    if (guessYear > videoYear) {
        resultCell.innerText = tooSoonText;
        resultCell.title = tooSoonTip;
    }
    else if (guessYear < videoYear) {
        resultCell.innerText = tooLateText;
        resultCell.title = tooLateTip;
    }
    else {
        resultCell.style.backgroundColor = 'darkgoldenrod';

        if (guessMonth > videoMonth) {
            resultCell.innerText = tooSoonText;
            resultCell.title = tooSoonTip;
        }
        else
            if (guessMonth < videoMonth) {
                resultCell.innerText = tooLateText;
                resultCell.title = tooLateTip;
            }
            else {
                resultCell.innerText = correctText;
                correct = true;
                resultCell.style.backgroundColor = 'darkgreen';
            }
    }

    guessCount++;

    if (correct || guessCount == 4) {
        slider.disabled = true;
        submit.disabled = true;
        backgroundOverlay.style.display = "block";
        let resultText = document.getElementById('resultText');
        let result = document.getElementById('result');

        resultText.innerText = "Jermdle complete, the correct date was " + months[videoMonth] + " " + videoYear + '.';
        result.innerText = getResultText();
        result.select();
    }
}, false);

share.addEventListener('click', function () {
    setClipboard(getResultText());
}, false);

function getResultText(){
    let text = "Jermdle #" + (daysSinceStart - 19737) + " - " + window.location.href + " \n" + guessCount + "/4 - ";
    for (let i = 0; i < guessCount; i++) {
        let color = document.getElementById("row" + i).getElementsByTagName("td")[1].style.backgroundColor;

        if (color == 'darkred')
            text += "🟥";
        else if (color == 'darkgoldenrod')
            text += "🟨";
        else
            text += "🟩";
    }
    return text;
}

backgroundOverlay.addEventListener('click', function () {
    if(!mouseInOverlay){
        backgroundOverlay.style.display = 'none';
    }
}, false);

var mouseInOverlay = false;
overlay.addEventListener('mouseover', function (event) {
    mouseInOverlay = true;
});
overlay.addEventListener('mouseleave', function (event) {
    mouseInOverlay = false;
});

async function setClipboard(text) {
    const type = "text/plain";
    const blob = new Blob([text], { type });
    const data = [new ClipboardItem({ [type]: blob })];
    await navigator.clipboard.write(data);
}

function monthDiff(d1, d2) {
    var months;
    months = (d2.getFullYear() - d1.getFullYear()) * 12;
    months -= d1.getMonth();
    months += d2.getMonth();
    return Math.abs(months);
}