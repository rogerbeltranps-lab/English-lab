// 🕒 The time, in class mode and in every full screen (a 4ESO A student's 💡 idea, 30 Nov 2026: "que se pueda ver la hora que es";
// Roger: "let show them the time in class mode and in full screen in general"). A full screen covers the Chromebook's shelf and its
// clock, so the page shows the time itself: a small grey pill at the top right ("🕒 10:42", Madrid time, 24-hour; Roger, 30 Nov 2026:
// "put the time at the top right of the screen", "never on any button though"), drawn over everything but never in the way: it never
// sits on a button, link or box (place() moves it down below whatever clickable thing is there), clicks go through it, it fades when
// the mouse is over it and it is never printed. It shows:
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
  var css="#el-clock{position:fixed;right:10px;top:10px;z-index:2147483600;pointer-events:none;user-select:none;-webkit-user-select:none;"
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
  function draw(){var t=now();if(el&&t!==last){last=t;el.lastChild.nodeValue=t}place()}
  // never on a button: look at what lies under the pill (it lets the mouse through, so elementsFromPoint sees what is below it) and,
  // if a clickable thing is there, move the pill just below it; again until the spot is free. Big clickable areas (a whole card or
  // slide) are not buttons and are ignored.
  var CLICK="button,a[href],[role=button],[role=tab],[role=link],input,select,textarea,summary,label,[onclick],[tabindex]:not([tabindex='-1']),.go321,.btn";
  function blocker(y){
    var w=el.offsetWidth,h=el.offsetHeight,x1=innerWidth-10-w,x2=innerWidth-10,best=null,pts=[];
    for(var i=0;i<=4;i++)for(var j=0;j<=2;j++)pts.push([x1-4+(w+8)*i/4,y-4+(h+8)*j/2]);
    pts.forEach(function(p){if(p[0]<0||p[1]<0||p[0]>=innerWidth||p[1]>=innerHeight)return;
      var r=hit(document,p[0],p[1],0,0);if(r&&(!best||r.bottom>best.bottom))best=r});
    return best}
  // what clickable thing lies at (x, y) of document d; d's top left corner is at (ox, oy) of this window. Inside class.html the page is a
  // frame the size of the window: the frame's own buttons are looked at too (problem report, 4ESOA, 9 Dec 2026: "la hora tapa botones",
  // the clock sat on the class game's ⚠️ and 🔊 because class.html only saw its frame).
  function hit(d,x,y,ox,oy){
    var l=d.elementsFromPoint?d.elementsFromPoint(x,y):[];
    for(var k=0;k<l.length;k++){var c=l[k];if(c===el||el.contains(c))continue;
      if(c.tagName==="IFRAME"){var fd=null;try{fd=c.contentDocument}catch(e){}if(fd&&fd.documentElement){var fr=c.getBoundingClientRect(),
        r2=hit(fd,x-fr.left-c.clientLeft,y-fr.top-c.clientTop,ox+fr.left+c.clientLeft,oy+fr.top+c.clientTop);if(r2)return r2}continue}
      var b=c.closest&&c.closest(CLICK);if(!b||b===el)continue;
      var r=b.getBoundingClientRect();if(r.width>innerWidth*.45||r.height>160||r.width<2||r.height<2)continue;
      return {bottom:r.bottom+oy}}
    return null}
  function place(){
    if(!el||el.hidden)return;var y=10;
    for(var n=0;n<8;n++){var b=blocker(y);if(!b)break;y=Math.ceil(b.bottom)+6;if(y>innerHeight*.6){y=10;break}}
    var v=y+"px";if(el.style.top!==v)el.style.top=v}
  function make(){
    if(!document.getElementById("el-clock-css")){var s=document.createElement("style");s.id="el-clock-css";s.textContent=css;(document.head||document.documentElement).appendChild(s)}
    el=document.createElement("div");el.id="el-clock";el.setAttribute("aria-hidden","true");el.setAttribute("translate","no");el.className="notranslate";
    var i=document.createElement("span");i.textContent="🕒";i.style.cssText="font-size:13px;line-height:1";el.appendChild(i);el.appendChild(document.createTextNode(""))}
  function check(){
    var h=host();
    if(!h){if(el)el.hidden=true;if(tick){clearInterval(tick);tick=null}return}
    if(!el)make();
    if(el.parentNode!==h)h.appendChild(el);
    el.hidden=false;last="";draw();setTimeout(place,300);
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
