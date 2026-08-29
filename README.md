# VersionAI
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<meta name="theme-color" content="#08090d">
<title>VisionAI</title>

<style>
*{box-sizing:border-box;margin:0;padding:0}

:root{
--bg:#08090d;
--card:#11131a;
--card2:#151821;
--border:#252936;
--text:#f4f5f7;
--muted:#969ba8;
--accent:#7c5cff;
--accent2:#9a83ff;
--green:#42e69a
}

body{
min-height:100vh;
background:radial-gradient(circle at top right,rgba(124,92,255,.15),transparent 35%),var(--bg);
color:var(--text);
font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
}

.app{
width:min(1250px,94%);
margin:auto
}

.topbar{
height:85px;
display:flex;
align-items:center;
justify-content:space-between;
border-bottom:1px solid var(--border)
}

.brand{
display:flex;
align-items:center;
gap:12px
}

.logo{
width:42px;
height:42px;
display:grid;
place-items:center;
border-radius:12px;
background:linear-gradient(135deg,var(--accent),#4f35c7);
font-size:21px;
font-weight:800
}

.brand h2{font-size:19px}

.brand span{
display:block;
margin-top:2px;
color:var(--muted);
font-size:11px
}

.status{
display:flex;
align-items:center;
gap:8px;
color:var(--muted);
font-size:13px
}

#statusDot{
width:8px;
height:8px;
border-radius:50%;
background:#555
}

#statusDot.active{
background:var(--green);
box-shadow:0 0 12px var(--green)
}

.intro{
display:grid;
grid-template-columns:1fr 1.05fr;
gap:70px;
padding:75px 0 50px;
align-items:center
}

.eyebrow{
color:var(--accent2);
font-size:12px;
font-weight:800;
letter-spacing:2px
}

h1{
margin-top:18px;
font-size:clamp(45px,6vw,78px);
line-height:.95;
letter-spacing:-4px
}

h1 span{
display:block;
color:var(--accent2)
}

.introText p{
max-width:520px;
margin-top:25px;
color:var(--muted);
line-height:1.7;
font-size:16px
}

.buttons{
display:flex;
gap:10px;
flex-wrap:wrap;
margin-top:30px
}

button{
border:1px solid var(--border);
background:var(--card2);
color:white;
border-radius:10px;
padding:13px 19px;
font-weight:700;
cursor:pointer;
transition:.2s
}

button:hover:not(:disabled){
transform:translateY(-2px);
border-color:var(--accent)
}

button:disabled{
opacity:.35;
cursor:not-allowed
}

button.primary{
background:linear-gradient(135deg,var(--accent),#5940d5);
border:none
}

.privacy{
display:block;
margin-top:18px;
color:#707582;
font-size:12px
}

.visionCard{
overflow:hidden;
border:1px solid var(--border);
border-radius:20px;
background:rgba(17,19,26,.9);
box-shadow:0 30px 100px rgba(0,0,0,.35)
}

.camera{
position:relative;
width:100%;
aspect-ratio:16/10;
overflow:hidden;
background:#050608
}

video{
position:absolute;
width:100%;
height:100%;
object-fit:cover;
transform:scaleX(-1)
}

canvas{
position:absolute;
inset:0;
width:100%;
height:100%;
pointer-events:none
}

#placeholder{
position:absolute;
inset:0;
display:flex;
flex-direction:column;
align-items:center;
justify-content:center;
gap:7px;
color:var(--muted);
background:radial-gradient(circle,#151821,#08090d)
}

#placeholder strong{color:white}

#placeholder span{font-size:12px}

.cameraIcon{
font-size:42px;
color:var(--accent2);
margin-bottom:8px
}

.fps{
position:absolute;
top:12px;
right:12px;
padding:6px 9px;
border-radius:7px;
background:rgba(0,0,0,.65);
font-size:11px
}

.commentary{
padding:20px
}

.commentaryHeader{
display:flex;
justify-content:space-between;
margin-bottom:10px;
font-size:11px;
letter-spacing:1px
}

.commentaryHeader span{color:var(--accent2)}

.commentary p{
color:#d4d6dc;
line-height:1.6;
min-height:48px
}

.dashboard{
display:grid;
grid-template-columns:1fr 1fr;
gap:18px;
padding:15px 0 50px
}

.panel{
padding:22px;
border:1px solid var(--border);
border-radius:15px;
background:var(--card)
}

.panelTitle{
margin-bottom:18px;
font-size:14px;
font-weight:800
}

.empty{
color:var(--muted);
font-size:13px
}

.detections{
display:flex;
flex-wrap:wrap;
gap:8px
}

.detection{
padding:7px 10px;
border-radius:8px;
background:#1b1e28;
border:1px solid #2a2e3a;
font-size:12px
}

.stats{
display:grid;
grid-template-columns:repeat(3,1fr);
gap:15px
}

.stats div{
padding:13px;
border-radius:10px;
background:#151821
}

.stats span{
display:block;
color:var(--muted);
font-size:11px;
margin-bottom:7px
}

.stats strong{font-size:13px}

footer{
padding:25px 0 40px;
color:#676c78;
text-align:center;
font-size:12px
}

@media(max-width:850px){
.intro{
grid-template-columns:1fr;
gap:35px;
padding-top:45px
}

h1{letter-spacing:-2px}

.dashboard{grid-template-columns:1fr}
}

@media(max-width:500px){
.app{width:92%}

.topbar{height:70px}

.brand span{display:none}

.intro{padding-top:35px}

.buttons button{flex:1}

.stats{grid-template-columns:1fr}
}
</style>
</head>

<body>

<div class="app">

<header class="topbar">

<div class="brand">

<div class="logo">V</div>

<div>
<h2>VisionAI</h2>
<span>See. Understand. Explain.</span>
</div>

</div>

<div class="status">
<span id="statusDot"></span>
<span id="statusText">Ready</span>
</div>

</header>


<main>

<section class="intro">

<div class="introText">

<span class="eyebrow">
REAL-TIME COMPUTER VISION
</span>

<h1>
Give your camera
<span>a brain.</span>
</h1>

<p>
VisionAI watches your camera feed, identifies objects,
and turns what it sees into useful natural-language commentary.
</p>

<div class="buttons">

<button id="startButton" class="primary">
Start Camera
</button>

<button id="stopButton" disabled>
Stop
</button>

<button id="speakButton" disabled>
🔊 Speak
</button>

</div>

<div class="privacy">
🔒 Camera processing happens inside your browser.
</div>

</div>


<div class="visionCard">

<div class="camera">

<video
id="video"
autoplay
muted
playsinline>
</video>

<canvas id="canvas"></canvas>

<div id="placeholder">

<div class="cameraIcon">◉</div>

<strong>Camera is off</strong>

<span>
Press Start Camera to begin
</span>

</div>

<div class="fps" id="fps">
0 FPS
</div>

</div>


<div class="commentary">

<div class="commentaryHeader">

<strong>LIVE COMMENTARY</strong>

<span id="objectCount">
0 objects
</span>

</div>

<p id="commentaryText">
Start the camera and VisionAI will describe what it detects.
</p>

</div>

</div>

</section>


<section class="dashboard">

<div class="panel">

<div class="panelTitle">
Detected Objects
</div>

<div
id="detections"
class="empty">
Nothing detected yet.
</div>

</div>


<div class="panel">

<div class="panelTitle">
Vision Status
</div>

<div class="stats">

<div>
<span>Model</span>
<strong id="modelStatus">
Loading...
</strong>
</div>

<div>
<span>Confidence</span>
<strong id="confidence">
—
</strong>
</div>

<div>
<span>Last Scan</span>
<strong id="lastScan">
—
</strong>
</div>

</div>

</div>

</section>

</main>


<footer>
VisionAI V1 · Real-time visual assistance
</footer>

</div>


<!-- AI ENGINE -->

<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js"></script>

<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js"></script>


<script>

"use strict";


/* =========================
ELEMENTS
========================= */

const video=document.getElementById("video");

const canvas=document.getElementById("canvas");

const ctx=canvas.getContext("2d");

const startButton=document.getElementById("startButton");

const stopButton=document.getElementById("stopButton");

const speakButton=document.getElementById("speakButton");

const placeholder=document.getElementById("placeholder");

const commentaryText=document.getElementById("commentaryText");

const detections=document.getElementById("detections");

const objectCount=document.getElementById("objectCount");

const statusText=document.getElementById("statusText");

const statusDot=document.getElementById("statusDot");

const modelStatus=document.getElementById("modelStatus");

const confidence=document.getElementById("confidence");

const lastScan=document.getElementById("lastScan");

const fpsDisplay=document.getElementById("fps");


/* =========================
STATE
========================= */

let stream=null;

let model=null;

let running=false;

let detecting=false;

let lastCommentary="";

let frameCounter=0;

let lastFPSUpdate=performance.now();


/* =========================
LOAD AI MODEL
========================= */

async function loadModel(){

modelStatus.textContent="Loading...";

try{

model=await cocoSsd.load({
base:"lite_mobilenet_v2"
});

modelStatus.textContent="COCO-SSD";

console.log("VisionAI AI model loaded.");

}catch(error){

console.error(error);

modelStatus.textContent="Failed";

commentaryText.textContent=
"AI model could not load. Check your internet connection.";

}

}


/* =========================
START CAMERA
========================= */

async function startCamera(){

if(running)return;

if(!navigator.mediaDevices||
!navigator.mediaDevices.getUserMedia){

commentaryText.textContent=
"Your browser does not support camera access.";

return;

}

try{

stream=await navigator.mediaDevices.getUserMedia({

video:{
facingMode:{
ideal:"environment"
},
width:{
ideal:1280
},
height:{
ideal:720
}
},

audio:false

});

video.srcObject=stream;

await video.play();

running=true;

placeholder.style.display="none";

startButton.disabled=true;

stopButton.disabled=false;

speakButton.disabled=false;

statusText.textContent="Vision active";

statusDot.classList.add("active");

resizeCanvas();

commentaryText.textContent=
"Camera active. Looking around...";

detectionLoop();

}catch(error){

console.error(error);

statusText.textContent="Camera blocked";

if(error.name==="NotAllowedError"){

commentaryText.textContent=
"Camera permission was denied. Allow camera access in your browser settings.";

}else if(error.name==="NotFoundError"){

commentaryText.textContent=
"No camera was found on this device.";

}else if(error.name==="NotReadableError"){

commentaryText.textContent=
"The camera is being used by another application.";

}else{

commentaryText.textContent=
"VisionAI could not start the camera.";

}

}

}


/* =========================
STOP CAMERA
========================= */

function stopCamera(){

running=false;

if(stream){

stream.getTracks().forEach(
track=>track.stop()
);

stream=null;

}

video.srcObject=null;

ctx.clearRect(
0,
0,
canvas.width,
canvas.height
);

placeholder.style.display="flex";

startButton.disabled=false;

stopButton.disabled=true;

speakButton.disabled=true;

statusText.textContent="Ready";

statusDot.classList.remove("active");

commentaryText.textContent=
"Start the camera and VisionAI will describe what it detects.";

objectCount.textContent="0 objects";

detections.innerHTML=
"Nothing detected yet.";

detections.className="empty";

confidence.textContent="—";

lastScan.textContent="—";

fpsDisplay.textContent="0 FPS";

}


/* =========================
CANVAS
========================= */

function resizeCanvas(){

if(!video.videoWidth)return;

canvas.width=video.videoWidth;

canvas.height=video.videoHeight;

}


/* =========================
AI DETECTION
========================= */

async function detectionLoop(){

if(!running)return;

if(!model){

setTimeout(
detectionLoop,
500
);

return;

}

if(video.readyState<
HTMLMediaElement.HAVE_CURRENT_DATA){

requestAnimationFrame(
detectionLoop
);

return;

}

if(!detecting){

detecting=true;

try{

const predictions=
await model.detect(
video,
15,
0.45
);

drawDetections(predictions);

updateInterface(predictions);

updateFPS();

}catch(error){

console.error(
"Detection error:",
error
);

}

detecting=false;

}

setTimeout(
detectionLoop,
100
);

}


/* =========================
DRAW BOXES
========================= */

function drawDetections(predictions){

ctx.clearRect(
0,
0,
canvas.width,
canvas.height
);

predictions.forEach(prediction=>{

const[
x,
y,
width,
height
]=prediction.bbox;

const mirroredX=
canvas.width-x-width;

ctx.strokeStyle="#9a83ff";

ctx.lineWidth=3;

ctx.strokeRect(
mirroredX,
y,
width,
height
);

const label=
`${prediction.class} ${Math.round(
prediction.score*100
)}%`;

ctx.font="bold 14px Arial";

const textWidth=
ctx.measureText(label).width;

ctx.fillStyle="#9a83ff";

ctx.fillRect(
mirroredX,
Math.max(0,y-25),
textWidth+16,
25
);

ctx.fillStyle="#ffffff";

ctx.fillText(
label,
mirroredX+8,
Math.max(17,y-8)
);

});

}


/* =========================
UPDATE UI
========================= */

function updateInterface(predictions){

objectCount.textContent=
`${predictions.length} object${
predictions.length===1?"":"s"
}`;

updateDetectionList(predictions);

updateConfidence(predictions);

updateCommentary(predictions);

lastScan.textContent=
new Date().toLocaleTimeString();

}


/* =========================
DETECTION LIST
========================= */

function updateDetectionList(predictions){

if(predictions.length===0){

detections.innerHTML=
"Nothing detected yet.";

detections.className="empty";

return;

}

detections.className="detections";

detections.innerHTML="";

const grouped={};

predictions.forEach(prediction=>{

const name=prediction.class;

grouped[name]=
(grouped[name]||0)+1;

});

Object.entries(grouped).forEach(
([name,count])=>{

const item=
document.createElement("div");

item.className="detection";

item.textContent=
`${count} × ${name}`;

detections.appendChild(item);

});

}


/* =========================
CONFIDENCE
========================= */

function updateConfidence(predictions){

if(predictions.length===0){

confidence.textContent="—";

return;

}

const average=
predictions.reduce(
(total,prediction)=>
total+prediction.score,
0
)/predictions.length;

confidence.textContent=
`${Math.round(average*100)}%`;

}


/* =========================
COMMENTARY ENGINE
========================= */

function updateCommentary(predictions){

if(predictions.length===0){

setCommentary(
"I’m not confidently detecting anything right now."
);

return;

}

const grouped={};

predictions.forEach(prediction=>{

const name=prediction.class;

grouped[name]=
(grouped[name]||0)+1;

});

const objects=
Object.keys(grouped);


/* PEOPLE */

if(grouped.person){

if(
grouped.person===1 &&
objects.length===1
){

setCommentary(
"I can see one person in front of the camera."
);

return;

}

if(grouped.person>1){

setCommentary(
`I can see ${grouped.person} people in the scene.`
);

return;

}

}


/* VEHICLES */

if(
grouped.car||
grouped.truck||
grouped.bus||
grouped.motorcycle
){

const vehicles=[];

if(grouped.car)
vehicles.push(
`${grouped.car} car${
grouped.car>1?"s":""
}`
);

if(grouped.truck)
vehicles.push(
`${grouped.truck} truck${
grouped.truck>1?"s":""
}`
);

if(grouped.bus)
vehicles.push(
`${grouped.bus} bus${
grouped.bus>1?"es":""
}`
);

if(grouped.motorcycle)
vehicles.push(
`${grouped.motorcycle} motorcycle${
grouped.motorcycle>1?"s":""
}`
);

setCommentary(
`I can see ${vehicles.join(" and ")}.`
);

return;

}


/* GENERIC */

const descriptions=
objects.map(object=>{

const count=grouped[object];

if(count===1)
return `one ${object}`;

return `${count} ${pluralize(object)}`;

});

setCommentary(
`I can see ${joinNatural(descriptions)} in the scene.`
);

}


/* =========================
COMMENTARY MEMORY
========================= */

function setCommentary(text){

if(text===lastCommentary)return;

lastCommentary=text;

commentaryText.textContent=text;

}


/* =========================
PLURALIZER
========================= */

function pluralize(word){

const irregular={

person:"people",

mouse:"mice",

knife:"knives"

};

if(irregular[word])
return irregular[word];

if(
word.endsWith("s")||
word.endsWith("x")||
word.endsWith("ch")||
word.endsWith("sh")
){

return word+"es";

}

return word+"s";

}


/* =========================
NATURAL LANGUAGE JOIN
========================= */

function joinNatural(array){

if(array.length===1)
return array[0];

if(array.length===2)
return `${array[0]} and ${array[1]}`;

return(
array.slice(0,-1).join(", ")+
", and "+
array[array.length-1]
);

}


/* =========================
TEXT TO SPEECH
========================= */

function speakCommentary(){

if(!("speechSynthesis" in window)){

alert(
"Text-to-speech is not supported by this browser."
);

return;

}

const text=
commentaryText.textContent.trim();

if(!text)return;

window.speechSynthesis.cancel();

const utterance=
new SpeechSynthesisUtterance(text);

utterance.rate=.95;

utterance.pitch=1;

utterance.volume=1;

window.speechSynthesis.speak(
utterance
);

}


/* =========================
FPS
========================= */

function updateFPS(){

frameCounter++;

const now=performance.now();

if(
now-lastFPSUpdate>=1000
){

fpsDisplay.textContent=
`${frameCounter} FPS`;

frameCounter=0;

lastFPSUpdate=now;

}

}


/* =========================
EVENTS
========================= */

startButton.addEventListener(
"click",
startCamera
);

stopButton.addEventListener(
"click",
stopCamera
);

speakButton.addEventListener(
"click",
speakCommentary
);

window.addEventListener(
"resize",
resizeCanvas
);

video.addEventListener(
"loadedmetadata",
resizeCanvas
);


/* =========================
START AI
========================= */

loadModel();

</script>

</body>
</html>