// 🕒 The time, in class mode and in every full screen (a 4ESO A student's 💡 idea, 30 Nov 2026: "que se pueda ver la hora que es";
// Roger: "let show them the time in class mode and in full screen in general"). A full screen covers the Chromebook's shelf and its
// clock, so the page shows the time itself: a small grey pill at the bottom left ("🕒 10:42", Madrid time, 24-hour), drawn over
// everything but never in the way (clicks go through it, it fades when the mouse is over it, it is never printed). It shows:
//   • whenever this page is in full screen (class mode, exams, recall checkpoints, ⛶ Full screen on a step, a table or the Time plan,
//     the class games…), inside whatever element is full screen, so it is never hidden under it;
//   • on a computer, when the browser fills the whole screen by itself (the Chromebook's full-screen key, F11);
//   • on the teacher's class tab while 🎓 class mode runs (html.elcmon, el-catalog.js), as it is often on the projector.
// Inside the class frame (class.html) the frame's page draws nothing unless it went full screen itself: class.html draws the clock.
// No reads, no saving. Loaded by el-catalog.js; pages without it load it with a plain <script>.
(function(){
  if(window.EL_CLOCK)return;window.EL_CLOCK=true;
  var top=false;try{top=window.top===window}catch(e){}
  var fmt;try{fmt=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",hour:"2-digit",minute:"2-digit",hour12:false})}catch(e){fmt=null}
  var now=function(){var d=new Date();if(fmt)try{return fmt.format(d)}catch(e){}return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)};
  var app=function(){try{return navigator.standalone||matchMedia("(display-mode: standalone)").matches}catch(e){return false}};   // a Home Screen app fills the screen by itself
  var coarse=function(){try{return matchMedia("(pointer:coarse)").matches&&!matchMedia("(pointer:fine)").matches}catch(e){return false}};
  var css="#el-clock{position:fixed;left:10px;bottom:10px;z-index:2147483600;pointer-events:none;user-select:none;-webkit-user-select:none;"
    +"font:600 14px/1 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.02em;"
    +"color:#fff!important;background:rgba(30,41,59,.72);padding:6px 10px 6px 8px;border-radius:999px;box-shadow:0 1px 4px rgba(0,0,0,.18);"
    +"display:flex;align-items:center;gap:5px;white-space:nowrap;margin:0;border:0;text-transform:none;text-align:left;opacity:.9}"
    +"#el-clock.fade{opacity:.12;transition:opacity .15s}#el-clock[hidden]{display:none!important}@media print{#el-clock{display:none!important}}";
  var el=null,tick=null,last="";
  function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null}
  function host(){
    var f=fsEl();
    if(f){if(/^(IFRAME|VIDEO|CANVAS|IMG|AUDIO|OBJECT|EMBED)$/.test(f.tagName))return null;   // the frame's own page draws it
      return (f===document.documentElement||f===document.body)?document.body:f}
    if(!top||!document.body)return null;
    if(document.documentElement.classList.contains("elcmon"))return document.body;
    if(!coarse()&&!app()&&screen&&innerWidth>=screen.width-1&&innerHeight>=screen.height-1&&screen.height>300)return document.body;
    return null}
  function draw(){var t=now();if(el&&t!==last){last=t;el.lastChild.nodeValue=t}}
  function make(){
    if(!document.getElementById("el-clock-css")){var s=document.createElement("style");s.id="el-clock-css";s.textContent=css;(document.head||document.documentElement).appendChild(s)}
    el=document.createElement("div");el.id="el-clock";el.setAttribute("aria-hidden","true");el.setAttribute("translate","no");el.className="notranslate";
    var i=document.createElement("span");i.textContent="🕒";i.style.cssText="font-size:13px;line-height:1";el.appendChild(i);el.appendChild(document.createTextNode(""))}
  function check(){
    var h=host();
    if(!h){if(el)el.hidden=true;if(tick){clearInterval(tick);tick=null}return}
    if(!el)make();
    if(el.parentNode!==h)h.appendChild(el);
    el.hidden=false;last="";draw();
    if(!tick)tick=setInterval(draw,1000)}
  // the pill fades when the mouse comes over it, so the words under it can be read
  document.addEventListener("pointermove",function(e){if(!el||el.hidden)return;var r=el.getBoundingClientRect(),o=e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-6&&e.clientY<=r.bottom+6;
    if(o!==el.classList.contains("fade"))el.classList.toggle("fade",o)},{passive:true,capture:true});
  ["fullscreenchange","webkitfullscreenchange"].forEach(function(e){document.addEventListener(e,check)});
  addEventListener("resize",check);
  // html.elcmon comes and goes with class mode (el-catalog.js, el-cloud.js)
  try{new MutationObserver(check).observe(document.documentElement,{attributes:true,attributeFilter:["class"]})}catch(e){}
  document.body?check():document.addEventListener("DOMContentLoaded",check);
})();
