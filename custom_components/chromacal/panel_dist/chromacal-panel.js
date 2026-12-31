import{a as c,b as f,c as Be,d,e as Ue,f as je,g as qe,h as _,i as re,j as W,k as C,l as w,n as Ge,o as P,p as Q}from"./chunk-2ZWAKG44.js";import{a as m}from"./chunk-JFKSI6I7.js";var Qe="important",Xt=" !"+Qe,me=je(class extends qe{constructor(a){if(super(a),a.type!==Ue.ATTRIBUTE||a.name!=="style"||a.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(a){return Object.keys(a).reduce((n,e)=>{let t=a[e];return t==null?n:n+`${e=e.includes("-")?e:e.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${t};`},"")}update(a,[n]){let{style:e}=a.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(n)),this.render(n);for(let t of this.ft)n[t]==null&&(this.ft.delete(t),t.includes("-")?e.removeProperty(t):e[t]=null);for(let t in n){let r=n[t];if(r!=null){this.ft.add(t);let i=typeof r=="string"&&r.endsWith(Xt);t.includes("-")||i?e.setProperty(t,i?r.slice(0,-11):r,i?Qe:""):e[t]=r}}return Be}});function Ye(a){let[n,e]=a.split(":").map(Number);return n*60+e}function Xe(a){return a>=960?a:a+1440}function Ze(a){return Xe(Math.round(a*60))}function v(a){return Xe(Ye(a))}var Jt=20,ea=10,ta=1.25,aa=20,ra=720,Ke=30;function A(a,n){let e=Math.round(n*60)%1440;if(e>=960)return e;let t=e+1440,r=a.scheduleEndTime!==null?v(a.scheduleEndTime):null;return r!==null&&t<r?t:e}var be=30;function na(a){if(a.scheduleEndTime===null)return null;let n=v(a.scheduleEndTime);return a.verifyOffEnabled?n+be:n}function Je(a,n){let e=A(a,n),t=a.scheduleEndTime!==null?v(a.scheduleEndTime):null,r=na(a);if(t!==null&&r!==null&&e>=r&&a.segments.length>0){let p=Math.min(...a.segments.map(h=>v(h.startTime)));return{startMin:p,spanMin:Math.max(t-p,Ke)}}let i=Math.max(r!==null?r+Jt-e:ra,Ke),o={startMin:e,spanMin:i},l=ie(a)?.startTime??a.segments[0]?.startTime;if(l!==void 0){let p=v(l)-aa,h=(p-e)/i*100,g=ea+ta*((p-e)/60);p>e&&h>g&&(o.breakMin=p,o.breakPct=g)}return o}function ve(a,n){let e=n.startMin+n.spanMin,t;return n.breakMin!==void 0&&n.breakPct!==void 0?t=a<=n.breakMin?(a-n.startMin)/(n.breakMin-n.startMin)*n.breakPct:n.breakPct+(a-n.breakMin)/(e-n.breakMin)*(100-n.breakPct):t=(a-n.startMin)/n.spanMin*100,Math.max(0,Math.min(100,t))}function ne(a,n,e){let t=ve(v(a),e),r=ve(v(n),e);return{leftPct:t,widthPct:Math.max(0,r-t)}}var xe=!1;function K(a){let n=a?.time_format;if(n==="12")return!0;if(n==="24")return!1;let e=n==="system"?void 0:a?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function Y(a){xe=a}function X(){return xe}function H(a){let n=/^(\d{1,2}):(\d{2})$/.exec(a);if(!xe||!n)return a;let e=Number(n[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${n[2]} ${t}`}function V(a,n){return`${H(a)}\u2013${H(n)}`}function Z(a){let n=Math.round(a*60)%1440,e=Math.floor(n/60),t=n%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function we(a,n){if(n===null)return null;let e=v(n)-a;if(e<=0)return null;let t=Math.floor(e/60),r=e%60;return t>0?`${t}h ${r}m`:`${r}m`}function ye(a,n){let e=((Ye(a)+n)%1440+1440)%1440,t=Math.floor(e/60),r=e%60;return`${String(t).padStart(2,"0")}:${String(r).padStart(2,"0")}`}function oe(a){if(a<=0)return"0 sec";let n=Math.floor(a/60),e=a%60;return n>0?`${n} min${e>0?` ${e} sec`:""}`:`${e} sec`}function ke(a){if(a.warmwhiteTime===null)return null;let n=a.warmwhiteTime;for(let e of a.segments)e.isCustom&&v(e.endTime)>v(n)&&(n=e.endTime);return n}function $e(a){let n=Math.min(Math.max(a,1e3),4e4)/100,e=n<=66?255:329.698727446*Math.pow(n-60,-.1332047592),t=n<=66?99.4708025861*Math.log(n)-161.1195681661:288.1221695283*Math.pow(n-60,-.0755148492),r=n>=66?255:n<=19?0:138.5177312231*Math.log(n-10)-305.0447927307,i=o=>Math.round(Math.min(Math.max(o,0),255)).toString(16).padStart(2,"0");return`#${i(e)}${i(t)}${i(r)}`.toUpperCase()}var oa=2700;function j(a){let n=a.warmwhiteKelvin??oa,e=a.warmwhiteBrightness??100,t=e<100?`Warm White (${n}K, ${e}%)`:`Warm White (${n}K)`;return{color:$e(n),label:t}}function _e(a){let n=ke(a);return!a.warmwhiteEnabled||n===null||a.scheduleEndTime===null||v(n)>=v(a.scheduleEndTime)?null:{startTime:n,endTime:a.scheduleEndTime}}function et(a,n,e,t=9){let r=A(a,n),i=[],o=a.segments.reduce((u,y)=>!u||v(y.endTime)>v(u.endTime)?y:u,void 0);if(o){let u=v(o.endTime),y=a.scheduleEndTime!==null?v(a.scheduleEndTime):null;y!==null&&u<y?(i.push({label:"WARM",time:o.endTime,windowMinutes:u,emphasize:!1,priority:0}),i.push({label:"OFF",time:a.scheduleEndTime,windowMinutes:y,emphasize:!0,priority:0})):i.push({label:"OFF",time:o.endTime,windowMinutes:u,emphasize:!0,priority:0})}a.verifyOffEnabled&&a.scheduleEndTime!==null&&i.push({label:"CHECK",time:ye(a.scheduleEndTime,be),windowMinutes:v(a.scheduleEndTime)+be,emphasize:!1,priority:2});let s=ie(a);if(s){let u=v(s.startTime);u>r&&i.push({label:"FADE",time:s.startTime,windowMinutes:u,emphasize:!1,priority:2})}if(i.push({label:"NOW",time:Z(n),windowMinutes:r,emphasize:!1,priority:1}),a.sunsetHour!==null){let u=Ze(a.sunsetHour);u>r&&i.push({label:"SUNSET",time:Z(a.sunsetHour),windowMinutes:u,emphasize:!1,priority:2})}let l=a.segments[0];if(l){let u=v(l.startTime),y=a.sunsetHour!==null&&Math.abs(u-Ze(a.sunsetHour))<=1;u>r&&!y&&i.push({label:"COLORS",time:l.startTime,windowMinutes:u,emphasize:!1,priority:2})}let p=e.startMin+e.spanMin,g=i.filter(u=>u.windowMinutes>=e.startMin&&u.windowMinutes<=p).map(u=>({...u,leftPct:ve(u.windowMinutes,e)})),k=[...g].sort((u,y)=>u.priority-y.priority||u.windowMinutes-y.windowMinutes),$=[[],[]],b=new Map,E=(u,y)=>$[u].every(F=>Math.abs(y-F)>=t);for(let u of k){let y=E(0,u.leftPct)?0:E(1,u.leftPct)?1:null;y!==null?($[y].push(u.leftPct),b.set(u,{row:y,bare:!1})):b.set(u,u.priority===0?{row:1,bare:!1}:{row:0,bare:!0})}return g.sort((u,y)=>u.windowMinutes-y.windowMinutes).map(u=>({label:u.label,time:u.time,windowMinutes:u.windowMinutes,leftPct:u.leftPct,emphasize:u.emphasize,bare:b.get(u)?.bare??!1,row:b.get(u)?.row??0,align:u.leftPct<=2?"start":u.leftPct>=98?"end":"center"}))}function ie(a){let n=a.segments[0];if(!n)return null;let e=v(n.startTime),t=null;if(a.sunsetFadeEnabled&&a.sunsetHour!==null&&a.sunsetFadeOffsetMin){let o=Math.round((a.sunsetHour-a.sunsetFadeOffsetMin/60)*60);t=Math.max(o,960)}else a.fadeIn&&(t=Math.max(e-a.fadeIn/60,960));if(t===null||t>=e)return null;let r=o=>{let s=(Math.round(o)%1440+1440)%1440;return`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`},i=a.sunsetFadeEnabled?j(a).color:n.colors[0]??"#888";return{startTime:r(t),endTime:n.startTime,color:i}}function Me(a){let n=null;for(let e of a)e.scheduleEndTime!==null&&(!n||v(e.scheduleEndTime)>v(n.scheduleEndTime))&&(n=e);return n}function rt(a,n){let e=Me(a),t=a.flatMap(s=>[...s.sunsetHour!==null?[Math.round(s.sunsetHour*60)]:[],...s.segments.map(l=>v(l.startTime))]);if(!e||t.length===0)return null;let r=Math.min(...t),i=v(e.scheduleEndTime),o=A(e,n);return i<=r||o>=i?null:o<r?{until:"on",minutes:r-o,left:1}:{until:"off",minutes:i-o,left:(i-o)/(i-r)}}function nt({until:a,minutes:n}){let e=Math.max(1,Math.round(n)),t=Math.floor(e/60),r=e%60,i=[t?`${t} hr`:"",r?`${r} min`:""].filter(Boolean).join(" ");return`Lights ${a} in ${i}`}function ot(a,n){let e=n.length?n:["#7fe9ff"],r=(a?.until==="off"?a.left*100:0)/e.length;return c`<svg class="hud-ring" viewBox="0 0 200 200" aria-hidden="true">
    <circle class="ticks" cx="100" cy="100" r="95" pathLength="360"></circle>
    <circle class="arcs" cx="100" cy="100" r="88" pathLength="360"></circle>
    <circle class="track" cx="100" cy="100" r="79"></circle>
    ${e.map((i,o)=>r>0?f`<circle class="left" cx="100" cy="100" r="79" pathLength="100" stroke=${i}
            stroke-dasharray="${Math.max(r-.8,.2)} 100" stroke-dashoffset=${-o*r}></circle>`:d)}
  </svg>`}var tt=10;function it(a,n){if(a?.until!=="off")return d;let e=n.length?n:["#ffd75e"],t=Math.max(1,Math.ceil(a.left*tt));return c`<div class="hud-bar" aria-hidden="true">
    ${Array.from({length:tt},(r,i)=>c`<span style=${i<t?`background: ${e[i%e.length]}`:""}></span>`)}
  </div>`}var at=6;function st(a,n,e){let t=i=>{if(i.overrideSource==="force_white")return"White";let o=n(i);return o==="on"?"On":o==="off"?"Off":"Not answering"},r=a.lights.length-at;return c`<div class="hud-box hud-lights">
    ${a.lights.slice(0,at).map(i=>c`<div class="hud-light">${e(i)}<span class="name">${i.lightName}</span><b>${t(i)}</b></div>`)}
    ${r>0?c`<div class="hud-light more">and ${r} more</div>`:d}
  </div>`}var ct=_`
  .tn.hud {
    --hud: #7fe9ff;
    --hud-soft: rgba(127, 233, 255, 0.28);
    display: block;
    padding: 0;
    font-family: Bahnschrift, "DIN Alternate", "Roboto Condensed", "Segoe UI", Roboto, sans-serif;
    background: radial-gradient(ellipse at 50% 45%, #0a2233 0%, #050d16 55%, #02050a 100%);
  }

  .tn.hud.alarm {
    --hud: #ff8d8d;
    --hud-soft: rgba(255, 110, 110, 0.35);
  }

  .hud .tn-glow {
    opacity: 0.2;
  }

  /* The floor grid the house stands on. */
  .tn.hud > .hud-floor {
    position: absolute;
    left: -50%;
    right: -50%;
    bottom: 0;
    height: 75%;
    overflow: hidden;
    transform: perspective(calc(500 * var(--px))) rotateX(66deg);
    transform-origin: 50% 100%;
    -webkit-mask-image: linear-gradient(transparent 5%, #000 70%);
    mask-image: linear-gradient(transparent 5%, #000 70%);
    pointer-events: none;
  }

  .hud-floor::before {
    content: "";
    position: absolute;
    inset: calc(-64 * var(--px)) 0 0;
    background:
      linear-gradient(var(--hud-soft) calc(2 * var(--px)), transparent calc(2 * var(--px))) 0 0 / calc(64 * var(--px)) calc(64 * var(--px)),
      linear-gradient(90deg, var(--hud-soft) calc(2 * var(--px)), transparent calc(2 * var(--px))) 50% 0 / calc(64 * var(--px)) calc(64 * var(--px));
  }

  @keyframes hud-floor {
    to {
      transform: translateY(calc(64 * var(--px)));
    }
  }

  /* Visor: four corners and a soft dark edge. */
  .tn.hud > .hud-visor {
    position: absolute;
    inset: calc(10 * var(--px));
    pointer-events: none;
    --c: var(--hud);
    background:
      linear-gradient(var(--c), var(--c)) 0 0 / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 0 0 / calc(2 * var(--px)) calc(46 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 0 / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 0 / calc(2 * var(--px)) calc(46 * var(--px)),
      linear-gradient(var(--c), var(--c)) 0 100% / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 0 100% / calc(2 * var(--px)) calc(46 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 100% / calc(46 * var(--px)) calc(2 * var(--px)),
      linear-gradient(var(--c), var(--c)) 100% 100% / calc(2 * var(--px)) calc(46 * var(--px));
    background-repeat: no-repeat;
    opacity: 0.75;
  }

  .hud-grid {
    display: grid;
    gap: calc(16 * var(--px));
    box-sizing: border-box;
    min-height: inherit;
    padding: calc(26 * var(--px));
  }

  /* Words and buttons stay in front of falling snow. */
  .hud-grid > div:not(.tn-house) > :not(.tn-white) {
    position: relative;
    z-index: 1;
  }

  .hud-time {
    position: relative;
    container-type: inline-size;
    width: min(100%, calc(240 * var(--px)));
    aspect-ratio: 1;
    margin: 0 auto;
  }

  .hud-ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .hud-ring circle {
    fill: none;
    transform-origin: 100px 100px;
  }

  .hud-ring .ticks {
    stroke: var(--hud);
    stroke-width: 5;
    stroke-dasharray: 0.8 5.2;
    opacity: 0.55;
  }

  .hud-ring .arcs {
    stroke: var(--hud);
    stroke-width: 1.5;
    stroke-dasharray: 70 20 24 66;
    opacity: 0.8;
  }

  .hud-ring .track {
    stroke: var(--hud-soft);
    stroke-width: 6;
  }

  .hud-ring .left {
    stroke-width: 6;
    transform: rotate(-90deg);
    filter: drop-shadow(0 0 calc(3 * var(--px)) rgba(255, 255, 255, 0.35));
  }

  @keyframes hud-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .hud-clock {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    text-shadow: 0 0 calc(18 * var(--px)) var(--hud-soft);
  }

  .hud-clock .time {
    font-size: 23cqw;
    font-weight: 400;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .hud-clock .ampm,
  .hud-clock .date {
    font-size: max(12px, 7cqw);
    color: var(--hud);
  }

  .hud-count {
    text-wrap: balance;
    width: fit-content;
    margin: calc(12 * var(--px)) auto 0;
    padding: calc(6 * var(--px)) calc(14 * var(--px));
    font-size: max(12px, calc(19 * var(--px)));
    text-align: center;
    background: rgba(3, 14, 24, 0.78);
  }

  .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(3, 14, 24, 0.72);
    border: calc(1 * var(--px)) solid var(--hud-soft);
    clip-path: polygon(0 0, calc(100% - calc(16 * var(--px))) 0, 100% calc(16 * var(--px)), 100% 100%, calc(16 * var(--px)) 100%, 0 calc(100% - calc(16 * var(--px))));
  }

  .hud-event {
    border-left: calc(3 * var(--px)) solid var(--hud);
  }

  .hud .tn-event {
    margin: 0;
    text-align: left;
  }

  .hud .tn-label {
    font-size: max(12px, calc(17 * var(--px)));
    color: var(--hud);
  }

  .hud .tn-title {
    font-size: max(12px, calc(34 * var(--px)));
    overflow-wrap: anywhere;
  }

  .hud .tn-colors {
    justify-content: flex-start;
  }

  .hud .tn-colors span {
    border-radius: 0;
    transform: skewX(-20deg);
  }

  .hud .tn-next {
    font-size: max(12px, calc(17 * var(--px)));
    line-height: 1.5;
  }

  .hud-light {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--px));
    padding: calc(5 * var(--px)) 0;
    font-size: max(12px, calc(17 * var(--px)));
  }

  .hud-light .orb {
    flex: none;
    width: calc(20 * var(--px));
    height: calc(20 * var(--px));
    margin: 0;
  }

  .hud-light .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .hud-light b {
    font-weight: 600;
    color: var(--hud);
  }

  .hud .tn-house {
    position: relative;
    z-index: 0;
    min-width: 0;
    overflow: hidden;
    --hv-display-radius: 0;
  }

  /* No house yet: the lights themselves take the space they need. */
  .hud.hud .tn-house:has(.tn-orbs) {
    display: grid;
    align-items: center;
    height: auto;
  }

  .hud .tn-house chromacal-house-view {
    position: absolute;
    inset: 0;
    height: 100%;
  }

  /* A picture keeps its own shape, in the middle. */
  .hud .tn-house.flat chromacal-house-view {
    inset: 50% 0 auto;
    height: auto;
    transform: translateY(-50%);
  }

  .hud-scan {
    position: absolute;
    inset: 0;
    display: none;
    pointer-events: none;
  }

  .hud-scan::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: calc(90 * var(--px));
    background: linear-gradient(transparent, var(--hud-soft));
    border-bottom: calc(1 * var(--px)) solid var(--hud);
    opacity: 0.2;
    mask-image: linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent);
  }

  @keyframes hud-scan {
    from {
      transform: translateY(-15%);
    }
    55%,
    to {
      transform: translateY(105%);
    }
  }

  .hud .tn-white {
    margin: 0;
  }

  .hud .tn-white button {
    min-height: calc(64 * var(--px));
    font-size: max(12px, calc(20 * var(--px)));
    flex: 1;
    border-radius: 0;
    clip-path: polygon(0 0, calc(100% - calc(16 * var(--px))) 0, 100% calc(16 * var(--px)), 100% 100%, calc(16 * var(--px)) 100%, 0 calc(100% - calc(16 * var(--px))));
  }

  /* A landscape screen: the house fills it, with everything else around it. */
  .hud.wide .hud-grid {
    grid-template-columns: calc(250 * var(--px)) minmax(0, 1fr) calc(250 * var(--px));
    grid-template-rows: auto 1fr auto;
    min-height: var(--fit, 0px);
  }

  .hud.wide .hud-left,
  .hud.wide .hud-right,
  .hud.wide .hud-mid {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: calc(14 * var(--px));
    pointer-events: none;
  }

  .hud.wide .hud-left > *,
  .hud.wide .hud-right > *,
  .hud.wide .hud-mid > * {
    pointer-events: auto;
  }

  .hud.wide .hud-left {
    grid-area: 1 / 1 / 4 / 2;
  }

  .hud.wide .hud-lights {
    margin-top: auto;
  }

  .hud.wide .hud-mid {
    grid-area: 1 / 2 / 2 / 3;
  }

  .hud.wide .hud-right {
    grid-area: 1 / 3 / 4 / 4;
  }

  .hud.wide .hud-right .tn-white {
    flex-direction: column;
    margin-top: auto;
  }

  .hud.wide .hud-right .tn-white button {
    flex: none;
    min-height: calc(76 * var(--px));
  }

  .hud.wide .tn-house {
    grid-area: 1 / 1 / 4 / 4;
    margin: 0 calc(165 * var(--px));
  }

  /* A phone, a narrow column or a tablet stood upright: clock and holiday
   * side by side, then the house as big as it fits. */
  .hud:not(.wide) .hud-left,
  .hud:not(.wide) .hud-right {
    display: contents;
  }

  .hud:not(.wide) .hud-grid {
    grid-template-columns: minmax(0, 6fr) minmax(0, 7fr);
    align-content: start;
    gap: calc(12 * var(--px));
    padding: calc(20 * var(--px));
  }

  .hud:not(.wide) .hud-grid > *,
  .hud:not(.wide) .hud-grid > div > * {
    grid-column: 1 / -1;
  }

  .hud:not(.wide) .hud-grid .hud-dial {
    grid-area: 1 / 1 / 2 / 2;
    align-self: center;
  }

  .hud:not(.wide) .hud-grid .hud-event {
    grid-area: 1 / 2 / 2 / 3;
    align-self: center;
  }

  .hud:not(.wide) .hud-mid { order: 1; }
  .hud:not(.wide) .tn-house { order: 2; }
  .hud:not(.wide) .tn-white { order: 3; }
  .hud:not(.wide) .hud-lights { order: 4; }
  .hud:not(.wide) .hud-next { order: 5; }
  .hud:not(.wide) .tn-emergency { order: 6; }

  .hud:not(.wide) .tn-house {
    height: var(--house);
    margin: 0 calc(-14 * var(--px));
  }

  .hud:not(.wide) .hud-count {
    font-size: max(12px, calc(14 * var(--px)));
    padding: calc(4 * var(--px)) calc(6 * var(--px));
  }

  .hud:not(.wide) .tn-title {
    font-size: max(12px, calc(26 * var(--px)));
  }

  .hud:not(.wide) .hud-mid:empty {
    display: none;
  }

  /* Only when movement is wanted, and not while dimmed for the night. */
  .hud.moving .hud-floor::before {
    animation: hud-floor 9s linear infinite;
  }

  .hud.moving .hud-ring .ticks {
    animation: hud-spin 180s linear infinite;
  }

  .hud.moving .hud-ring .arcs {
    animation: hud-spin 60s linear infinite reverse;
  }

  .hud.moving .hud-scan {
    display: block;
    animation: hud-scan 11s linear infinite;
  }
`;var lt={"Christmas Eve":"snow","Christmas Day":"snow","Advent / Christmas Season":"snow","New Year's Eve":"fireworks","New Year's Day":"fireworks","Independence Day":"fireworks","Canada Day":"fireworks","Valentine's Day":"hearts",Halloween:"bats",Thanksgiving:"leaves","Thanksgiving (Canada)":"leaves","St. Patrick's Day":"clovers","St. Patrick's Day (Ireland)":"clovers","Mardi Gras / Fat Tuesday":"confetti","Carnival / Mardi Gras":"confetti"};function dt(a,n){return a==="off"?null:a!=="auto"?a:n&&Object.keys(lt).includes(n)?lt[n]:null}var ia={hearts:"\u2665",bats:"\u{1F987}",leaves:"\u{1F342}",clovers:"\u2618"},B=(a,n)=>{let e=Math.sin((a+1)*127.1+n*311.7)*43758.5453;return e-Math.floor(e)};function Ee(a,n){if(!a)return d;let e=n.length?n:["#ffffff"];return c`<div class="tn-fx ${a}" aria-hidden="true">
    ${Array.from({length:a==="fireworks"?6:a==="bats"?7:a==="snow"?40:18},(r,i)=>{let o=a==="fireworks"?4+B(i,3)*3:11+B(i,3)*13,s=[`left: ${Math.round(B(i,1)*100)}%`,`top: ${a==="fireworks"?12+Math.round(B(i,2)*40):a==="bats"?6+Math.round(B(i,2)*45):0}%`,`--size: ${(.6+B(i,4)*.8).toFixed(2)}`,`animation-duration: ${o.toFixed(1)}s`,`animation-delay: -${(B(i,5)*o).toFixed(1)}s`,...a==="fireworks"||a==="confetti"?[`color: ${e[i%e.length]}`]:[]].join("; ");return c`<i style=${s}>${ia[a]??d}</i>`})}
  </div>`}var pt=_`
  /* Between the house and the words, and never in the way of a tap. */
  .tn-fx {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .tn-fx i {
    position: absolute;
    height: 100%;
    font-style: normal;
    font-size: calc(26px * var(--size));
    line-height: 1;
    animation: fx-fall linear infinite;
  }

  .tn-fx.snow i::before,
  .tn-fx.confetti i::before {
    content: "";
    display: block;
    width: calc(8px * var(--size));
    height: calc(8px * var(--size));
    background: #fff;
    border-radius: 50%;
    opacity: 0.8;
  }

  .tn-fx.confetti i::before {
    height: calc(14px * var(--size));
    background: currentColor;
    border-radius: 1px;
    transform: rotate(35deg);
  }

  .tn-fx.hearts i {
    color: #ff6b8f;
    animation-name: fx-rise;
  }

  .tn-fx.clovers i {
    color: #4fd07a;
  }

  .tn-fx.bats i {
    left: 0 !important;
    width: 100%;
    height: auto;
    font-size: calc(34px * var(--size));
    animation-name: fx-fly;
  }

  .tn-fx.fireworks i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: currentColor;
    box-shadow:
      0 -90px, 45px -78px, 78px -45px, 90px 0, 78px 45px, 45px 78px, 0 90px, -45px 78px, -78px 45px, -90px 0,
      -78px -45px, -45px -78px, 0 -50px, 43px -25px, 43px 25px, 0 50px, -43px 25px, -43px -25px;
    animation-name: fx-burst;
    animation-timing-function: ease-out;
  }

  @keyframes fx-fall {
    from {
      transform: translate(0, -6%);
    }
    50% {
      transform: translate(24px, 50%);
    }
    to {
      transform: translate(-10px, 104%);
    }
  }

  @keyframes fx-rise {
    from {
      transform: translate(0, 104%);
    }
    50% {
      transform: translate(20px, 50%);
    }
    to {
      transform: translate(-8px, -8%);
    }
  }

  @keyframes fx-fly {
    from {
      transform: translate(-8%, 0);
    }
    30% {
      transform: translate(28%, 26px);
    }
    60% {
      transform: translate(62%, -18px);
    }
    to {
      transform: translate(104%, 10px);
    }
  }

  @keyframes fx-burst {
    0% {
      transform: scale(0.05);
      opacity: 0;
    }
    8% {
      opacity: 1;
    }
    40% {
      transform: scale(calc(1.2 * var(--size)));
      opacity: 0.9;
    }
    60%,
    100% {
      transform: scale(calc(1.35 * var(--size))) translateY(14px);
      opacity: 0;
    }
  }
`;var ht=_`
  /* ── Retro 8-bit ── */
  .tn.hud.retro {
    --hud: #ffd75e;
    --hud-soft: rgba(255, 255, 255, 0.28);
    font-family: ui-monospace, "Cascadia Mono", Menlo, Consolas, "Roboto Mono", monospace;
    font-weight: 700;
    background: linear-gradient(#0b1030 0 28%, #141c4a 28% 48%, #22306b 48% 64%, #34478a 64% 74%, #1c4a34 74% 78%, #153a29 78%);
  }

  .tn.hud.retro.day {
    background: linear-gradient(#3f7fd0 0 28%, #5a98e0 28% 48%, #7db4ee 48% 64%, #a5cdf6 64% 74%, #3f8f52 74% 78%, #337a45 78%);
  }

  .retro .hud-floor,
  .retro .hud-visor,
  .retro .hud-ring,
  .tn.hud.retro .tn-glow {
    display: none;
  }

  .hud-stars {
    display: none;
  }

  .retro:not(.day) > .hud-stars {
    display: block;
    position: absolute;
    top: calc(24 * var(--px));
    left: calc(24 * var(--px));
    width: calc(4 * var(--px));
    height: calc(4 * var(--px));
    color: #fff;
    background: currentColor;
    box-shadow:
      calc(90 * var(--px)) calc(60 * var(--px)), calc(210 * var(--px)) calc(24 * var(--px)), calc(340 * var(--px)) calc(110 * var(--px)), calc(420 * var(--px)) calc(40 * var(--px)), calc(520 * var(--px)) calc(84 * var(--px)), calc(610 * var(--px)) calc(20 * var(--px)), calc(700 * var(--px)) calc(130 * var(--px)), calc(790 * var(--px)) calc(52 * var(--px)), calc(880 * var(--px)) calc(96 * var(--px)),
      calc(960 * var(--px)) calc(30 * var(--px)), calc(1050 * var(--px)) calc(120 * var(--px)), calc(1130 * var(--px)) calc(64 * var(--px)), calc(1240 * var(--px)) calc(18 * var(--px)), calc(1330 * var(--px)) calc(100 * var(--px)), calc(1420 * var(--px)) calc(44 * var(--px)), calc(1560 * var(--px)) calc(90 * var(--px)), calc(1700 * var(--px)) calc(30 * var(--px)),
      calc(60 * var(--px)) calc(180 * var(--px)), calc(300 * var(--px)) calc(200 * var(--px)), calc(560 * var(--px)) calc(190 * var(--px)), calc(840 * var(--px)) calc(210 * var(--px)), calc(1100 * var(--px)) calc(200 * var(--px)), calc(1380 * var(--px)) calc(190 * var(--px)), calc(1640 * var(--px)) calc(210 * var(--px));
  }

  .retro.moving > .hud-stars {
    animation: retro-blink 3s steps(2) infinite;
  }

  @keyframes retro-blink {
    50% {
      opacity: 0.45;
    }
  }

  .retro .hud-box,
  .retro .hud-dial {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: #10163c;
    border: calc(4 * var(--px)) solid #fff;
    box-shadow: 0 0 0 calc(4 * var(--px)) #10163c;
    clip-path: none;
  }

  .retro .hud-time {
    container-type: normal;
    width: auto;
    aspect-ratio: auto;
  }

  .retro .hud-clock {
    position: static;
    text-shadow: none;
  }

  .retro .hud-clock .time {
    font-size: max(12px, calc(46 * var(--px)));
    font-weight: 700;
    letter-spacing: calc(-2 * var(--px));
  }

  .retro .hud-clock .ampm,
  .retro .hud-clock .date {
    font-size: max(12px, calc(16 * var(--px)));
  }

  .retro .hud-dial .hud-count {
    margin-top: calc(10 * var(--px));
    padding: 0;
    font-size: max(12px, calc(15 * var(--px)));
    background: none;
  }

  .hud-bar {
    display: none;
  }

  .retro .hud-bar {
    display: flex;
    gap: calc(4 * var(--px));
    margin-top: calc(12 * var(--px));
    padding: calc(4 * var(--px));
    border: calc(3 * var(--px)) solid #fff;
  }

  .hud-bar span {
    flex: 1;
    height: calc(14 * var(--px));
  }

  .retro .hud-light .orb {
    border-radius: 0;
    box-shadow: none;
  }

  .retro .tn-title {
    font-size: max(12px, calc(28 * var(--px)));
  }

  .retro .tn-colors span {
    width: calc(24 * var(--px));
    height: calc(24 * var(--px));
    transform: none;
  }

  .retro .tn-white button {
    font-weight: 700;
    border: calc(4 * var(--px)) solid #1a1206;
    box-shadow: 0 0 0 calc(4 * var(--px)) #ffe2b8;
    clip-path: none;
  }

  .retro .tn-white button.on {
    border-color: #ffe2b8;
    box-shadow: 0 0 0 calc(4 * var(--px)) #10163c;
    background: #10163c;
  }

  .retro .tn-white {
    padding: calc(4 * var(--px));
    gap: calc(16 * var(--px));
  }

  /* ── Big clock ── */
  .tn.hud.clock {
    --hud: #ffd9a8;
    font-family: inherit;
    background: #05070d;
  }

  .clock .hud-floor,
  .clock .hud-visor,
  .clock .hud-ring {
    display: none;
  }

  .hud.clock .hud-grid {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(18 * var(--px));
    padding-block: calc(16 * var(--px));
    text-align: center;
  }

  .clock .hud-mid { order: 1; }
  .clock .hud-event { order: 2; }
  .clock .hud-next { order: 3; }
  .clock .tn-white { order: 4; }
  .clock .tn-emergency { order: 5; }

  .hud.clock .hud-left,
  .hud.clock .hud-right {
    display: contents;
  }

  .clock .hud-time {
    container-type: normal;
    width: auto;
    aspect-ratio: auto;
  }

  .clock .hud-clock {
    position: static;
  }

  .clock .hud-clock .time {
    font-size: max(12px, calc(120 * var(--px)));
    font-weight: 300;
    line-height: 0.95;
  }

  .clock .hud-clock .ampm,
  .clock .hud-clock .date {
    font-size: max(12px, calc(26 * var(--px)));
  }

  .clock .hud-count {
    margin-top: calc(6 * var(--px));
    background: none;
    font-size: max(12px, calc(22 * var(--px)));
  }

  .clock.wide .hud-clock .time {
    font-size: max(12px, calc(230 * var(--px)));
  }

  .clock.wide .hud-clock .ampm,
  .clock.wide .hud-clock .date {
    font-size: max(12px, calc(34 * var(--px)));
  }

  .clock .hud-box {
    padding: 0;
    background: none;
    border: 0;
    clip-path: none;
  }

  .clock .tn-event {
    text-align: center;
  }

  .clock .tn-colors {
    justify-content: center;
  }

  .clock .tn-colors span {
    width: calc(60 * var(--px));
    border-radius: calc(5 * var(--px));
    transform: none;
  }

  .hud.clock .hud-grid .tn-white {
    flex-direction: row;
    width: min(100%, calc(560 * var(--px)));
    margin: 0;
  }

  .hud.clock .hud-grid .tn-white button {
    flex: 1;
    min-height: calc(76 * var(--px));
    border-radius: calc(16 * var(--px));
    clip-path: none;
  }

  .clock .hud-mid {
    width: min(100%, calc(720 * var(--px)));
    text-align: left;
  }

  /* ── Choices that work on every look ── */
  .hud.wide.flip .hud-left {
    grid-column: 3 / 4;
  }

  .hud.wide.flip .hud-right {
    grid-column: 1 / 2;
  }

  .tn.flip .tn-top,
  .tn.flip .tn-bottom {
    flex-direction: row-reverse;
  }

  .tn.flip:not(.hud) .tn-event {
    margin: 0 auto 0 0;
    text-align: left;
  }

  .tn.flip:not(.hud) .tn-colors {
    justify-content: flex-start;
  }

  .tn.flip:not(.hud) .tn-white {
    margin: 0 auto 0 0;
  }
`;var S=1600,z=900;function q(a,n){let e=n,t=()=>(e=e*16807%2147483647)/2147483647;return Array.from({length:a},()=>[t(),t(),t()])}var M=(a,n)=>c`<svg class=${a} viewBox=${/drift|roll/.test(a)?`${-S*.1} 0 ${S*1.2} ${z}`:`0 0 ${S} ${z}`} preserveAspectRatio="xMidYMax slice">${n}</svg>`;function Se(a,n,e,t,r){let i=[[-150,0,62],[-88,-42,78],[-18,-92,92],[62,-58,86],[132,-14,66],[-52,0,80],[44,4,84]],o=`c${Math.round(a)}`;return f`<clipPath id=${o}><path d="M-260 -230 H260 V34 Q200 58 130 46 T-60 52 T-260 34Z"></path></clipPath>
  <g transform="translate(${a} ${n}) scale(${e})" clip-path="url(#${o})">
    ${i.map(([s,l,p])=>f`<circle cx=${s} cy=${l+8} r=${p} fill=${r}></circle>`)}
    ${i.map(([s,l,p])=>f`<circle cx=${s-6} cy=${l-12} r=${p*.86} fill=${t}></circle>`)}
  </g>`}var se=(a,n,e=7)=>q(a,e).map(([t,r,i])=>f`<circle cx=${t*S} cy=${r*n} r=${.8+i*2.2} fill="#fff" opacity=${.4+i*.6}></circle>`),N=(a,...n)=>f`
  <defs><linearGradient id=${a} x1="0" y1="0" x2="0" y2="1">
    ${n.map(([e,t])=>f`<stop offset=${e} stop-color=${t}></stop>`)}
  </linearGradient></defs>
  <rect width=${S} height=${z} fill="url(#${a})"></rect>`,sa=(a,n,e)=>q(150,e).map(([t,r,i])=>{let o=t*S;return f`<path d="M${o-4} ${n+60} Q${o} ${n+10} ${o+(r-.5)*36} ${n-14-i*34} Q${o+5} ${n+14} ${o+5} ${n+60}Z" fill=${a}></path>`});function ca(a){let[n,e]=a?["#ffffff","#c4dcf0"]:["#6f86b8","#4a5f94"];return c`${M("back",f`${a?N("a",[0,"#1f78c8"],[.45,"#6cb9ea"],[.8,"#d5f0f4"]):N("a",[0,"#0c1a48"],[.5,"#23477f"],[.85,"#4f8aa0"])}
      ${a?d:se(130,560)}`)}
  ${M("drift",f`${Se(330,330,1.5,n,e)}${Se(1290,390,1.75,n,e)}${Se(800,150,.7,n,e)}`)}
  ${M("front",f`<path d="M0 640 Q210 520 430 610 T880 580 T1290 600 T1600 560 V900 H0Z" fill=${a?"#7fb0a0":"#284f68"}></path>
      <path d="M0 720 Q330 610 720 700 T1600 660 V900 H0Z" fill=${a?"#79b84e":"#28604f"}></path>
      <path d="M0 800 Q480 720 960 790 T1600 760 V900 H0Z" fill=${a?"#5a9f3c":"#1d4c40"}></path>
      ${sa(a?"#4a8c33":"#153b34",850,31)}
      ${q(46,12).map(([t,r,i])=>f`<g transform="translate(${t*S} ${805+r*85})">
          ${[0,72,144,216,288].map(o=>f`<ellipse cy="-7" rx="4.5" ry="7" transform="rotate(${o})" fill=${["#fff6f0","#ffd34f","#ff8fa8"][Math.floor(i*3)]} opacity=${a?1:.6}></ellipse>`)}
          <circle r="3.4" fill="#e8973a"></circle></g>`)}`)}
  ${a?d:c`<div class="fireflies">${q(16,5).map(([t,r,i])=>c`<i style="left: ${t*100}%; top: ${52+r*44}%; animation-delay: -${i*5}s"></i>`)}</div>`}`}function la(a){return c`${M("back",f`${a?N("t",[0,"#2f6fd0"],[.45,"#8fb8f0"],[.7,"#ffd2b8"],[.85,"#ffe9c8"]):N("t",[0,"#0d1040"],[.3,"#3a2a86"],[.55,"#b04f9e"],[.72,"#ff9a6b"],[.82,"#ffd79a"])}
      ${a?d:se(190,520,19)}
      <defs><linearGradient id="tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="1" stop-color="#d8f4ff"></stop></linearGradient></defs>
      ${[[600,172,1],[1010,150,.4],[430,90,.35]].map(([n,e,t])=>f`<g transform="translate(${n} ${e}) scale(${t})" opacity=${a?.6:1}>
          <path d="M0 0 L620 -300 L640 -262 L12 14Z" fill="url(#tail)"></path><path d="M0 0 L560 -190 L566 -172 L10 12Z" fill="url(#tail)" opacity="0.7"></path>
          <circle cx="4" cy="4" r="11" fill="#fff"></circle></g>`)}`)}
  ${M("drift",f`${[[120,560,520],[840,520,640],[1180,600,460],[420,625,560],[980,655,380]].map(([n,e,t],r)=>f`<rect x=${n} y=${e} width=${t} height=${r%2?12:20} rx="10" fill=${a?"#ffffff":["#ff9fb0","#8c4aa8","#ffc7a0"][r%3]} opacity="0.75"></rect>`)}`)}
  ${M("front",f`<path d="M0 735 L150 660 L260 715 L420 640 L590 725 L780 670 L960 730 L1130 650 L1300 720 L1460 665 L1600 715 V900 H0Z" fill=${a?"#6c86b8":"#4a2a6e"}></path>
      <path d="M0 800 Q420 745 800 790 T1600 770 V900 H0Z" fill=${a?"#4a6a8c":"#241844"}></path>
      <g stroke="#120d2a" fill="none">${[110,1480].map(n=>f`<path d="M${n} 900 V430 M${n-58} 478 H${n+58} M${n-44} 522 H${n+44}" stroke-width="10"></path>`)}
      ${[478,522].map(n=>f`<path d="M-40 ${n-24} Q${35} ${n+8} 110 ${n} Q800 ${n+130} 1480 ${n} Q1560 ${n+4} 1640 ${n-20}" stroke-width="2.5" opacity="0.7"></path>`)}</g>`)}`}function da(){return M("back",f`<defs>
        <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6.5" cy="6.5" r="3.4" fill="#111"></circle></pattern>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"></stop><stop offset="0.5" stop-color="#000"></stop></linearGradient>
        <mask id="m"><rect width=${S} height=${z} fill="url(#fade)"></rect></mask>
      </defs>
      <rect width=${S} height=${z} fill="#fff"></rect>
      <rect width=${S} height=${z} fill="url(#dots)" mask="url(#m)" opacity="0.55"></rect>
      ${q(120,77).map(([a,n,e],t)=>{let r=(t+a)/120*Math.PI*2,i=1+e*.35,o=(l,p=0)=>`${800+Math.cos(r+p)*760*l} ${440+Math.sin(r+p)*470*l}`,s=.004+n*.014;return f`<path d="M${o(i)} L${o(2.6,s)} L${o(2.6,-s)}Z" fill="#111"></path>`})}`)}function pa(a){let n=a?["#5cb56a","#7ccf7e"]:["#2b6a70","#37807c"],e=(r,i)=>f`<g transform="translate(${r} 700) scale(${i})">
    <path d="M-20 120 Q-6 0 -26 -90 H30 Q12 0 26 120Z" fill=${a?"#a8704a":"#5a4668"}></path>
    <circle cx="-62" cy="-130" r="84" fill=${n[0]}></circle><circle cx="66" cy="-128" r="90" fill=${n[0]}></circle><circle cy="-210" r="106" fill=${n[1]}></circle></g>`,t=(r,i,o)=>f`<g transform="translate(${r} ${i}) rotate(${o})" fill=${a?"#8fcf70":"#3d7a80"}>
    <ellipse rx="15" ry="12" cy="6"></ellipse><circle cx="-16" cy="-8" r="6"></circle><circle cx="-6" cy="-16" r="6.5"></circle><circle cx="6" cy="-16" r="6.5"></circle><circle cx="16" cy="-8" r="6"></circle></g>`;return c`${M("back",f`${a?N("b",[0,"#8fd6f5"],[.8,"#dff5ee"]):N("b",[0,"#2b3478"],[.8,"#7a78c0"])}
      ${a?d:se(50,480,3)}
      <circle cx="1080" cy="150" r="62" fill=${a?"#ffd95a":"#fff2c8"}></circle>
      ${a?f`<circle cx="1080" cy="150" r="92" fill="#ffd95a" opacity="0.3"></circle>`:d}`)}
  ${M("drift",f`${[[360,190,1],[760,110,.7],[1370,270,1.1]].map(([r,i,o])=>f`<g transform="translate(${r} ${i}) scale(${o})" fill=${a?"#fff":"#9a98d8"} opacity="0.95"><rect x="-120" width="240" height="56" rx="28"></rect><circle cx="-38" cy="4" r="46"></circle><circle cx="36" cy="-8" r="58"></circle></g>`)}`)}
  ${M("front",f`${e(150,1.35)}${e(1470,1.2)}
      <g fill=${a?"#fff3dc":"#b4a8d8"}>${Array.from({length:32},(r,i)=>f`<path d="M${i*51+4} 790 V664 L${i*51+24} 640 L${i*51+44} 664 V790Z"></path>`)}
        <rect y="690" width=${S} height="14"></rect><rect y="744" width=${S} height="14"></rect></g>
      <path d="M0 770 Q400 735 800 765 T1600 755 V900 H0Z" fill=${a?"#a5dd80":"#4a8c88"}></path>
      ${t(520,850,70)}${t(590,826,84)}${t(664,852,78)}${t(738,828,90)}${t(812,854,84)}
      <g transform="translate(1010 838)"><circle r="34" fill="#ff7d6b"></circle><path d="M-30 -14 Q0 6 30 -14 M-33 8 Q0 28 32 10" fill="none" stroke="#fff" stroke-width="7"></path></g>`)}`}function ha(){return c`${M("back",f`<rect width=${S} height=${z} fill="#a9a59b"></rect>
      <g fill="#bdb9ae">${Array.from({length:12},(a,n)=>f`<path d="M800 470 L${800+Math.cos(n*Math.PI/6)*1400} ${470+Math.sin(n*Math.PI/6)*1400} L${800+Math.cos(n*Math.PI/6+.26)*1400} ${470+Math.sin(n*Math.PI/6+.26)*1400}Z"></path>`)}</g>`)}
  ${M("drift",f`${[[380,210,1.1],[1230,170,1]].map(([a,n,e])=>f`<path transform="translate(${a} ${n}) scale(${e})" d="M-120 40 Q-170 38 -150 -4 Q-130 -40 -88 -26 Q-70 -84 -10 -74 Q44 -84 60 -34 Q118 -50 134 -4 Q150 40 100 40Z" fill="#e9e6dc" stroke="#1a1815" stroke-width="7"></path>`)}`)}
  ${M("front",f`<g stroke="#1a1815" stroke-width="7"><path d="M-10 720 Q300 610 620 710 T1240 690 T1620 680 V910 H-10Z" fill="#8a867c"></path>
      <path d="M-10 810 Q500 730 1000 800 T1620 780 V910 H-10Z" fill="#6e6a61"></path>
      ${[[330,850],[1e3,862],[660,868]].map(([a,n])=>f`<g class="dance" transform="translate(${a} ${n})"><path d="M0 40 Q-8 10 0 -22" fill="none"></path>${[0,60,120,180,240,300].map(e=>f`<ellipse cy="-20" rx="10" ry="16" transform="translate(0 -40) rotate(${e})" fill="#f1eee4" stroke-width="4"></ellipse>`)}<circle cy="-40" r="13" fill="#e9e6dc" stroke-width="4"></circle><path d="M-5 -44 v5 M5 -44 v5 M-6 -36 Q0 -30 6 -36" stroke-width="3" fill="none"></path></g>`)}</g>`)}
  <div class="film"></div>`}function ua(a){let n=(t,r,i,o)=>{let s=`M${-200-o} ${t}`;for(let l=0;l<20;l++)s+=` q50 ${-i} 100 0 t100 0`;return f`<path d="${s} V900 H-200Z" fill=${r}></path>`},e=(t,r,i)=>f`<g transform="translate(${t} 830) scale(${r*i} ${r})">
    <path d="M-16 60 Q18 -160 92 -330 L112 -322 Q52 -150 26 60Z" fill=${a?"#a87446":"#2c2140"}></path>
    ${[-165,-125,-60,-15,25,160].map(o=>f`<path d="M0 0 Q90 -62 206 26 Q96 -14 0 14Z" transform="translate(102 -326) rotate(${o})" fill=${a?"#2f9a5c":"#17394a"}></path>`)}
    <circle cx="96" cy="-308" r="13" fill="#6b4024"></circle><circle cx="116" cy="-302" r="13" fill="#7d4c2b"></circle></g>`;return c`${M("back",f`${a?N("i",[0,"#1fa0dc"],[.5,"#8fe0ee"],[.72,"#fff0c4"]):N("i",[0,"#07123c"],[.4,"#1c3f7c"],[.62,"#2f8a9c"],[.74,"#f5a86a"])}
      ${a?d:se(170,500,23)}
      <circle cx="800" cy="640" r="96" fill=${a?"#fff3b0":"#ffc878"} opacity="0.95"></circle>
      <path d="M1130 660 Q1230 520 1290 560 Q1340 470 1420 560 Q1500 580 1560 660Z" fill=${a?"#4fae8c":"#1a4a5c"}></path>`)}
  ${M("roll",f`${n(672,a?"#2fb6c8":"#1c6a80",16,0)}${n(730,a?"#1f9cb8":"#14546c",20,60)}`)}
  ${M("roll back-roll",f`${n(790,a?"#1784a4":"#0e4058",24,30)}`)}
  ${M("front",f`<path d="M0 870 Q420 815 800 850 T1600 840 V900 H0Z" fill=${a?"#ffe2a4":"#6a5a72"}></path>
      ${e(140,1.35,1)}${e(1480,1.2,-1)}
      <g transform="translate(560 868)"><ellipse rx="40" ry="24" cy="-10" fill="#3f8a5a"></ellipse><path d="M-22 -12 L-6 -28 L14 -26 L24 -10 L6 -2Z" fill="#63b377"></path><circle cx="50" cy="-10" r="12" fill="#8fce8c"></circle><circle cx="54" cy="-13" r="2.4" fill="#111"></circle><ellipse cx="26" cy="10" rx="15" ry="7" fill="#8fce8c"></ellipse><ellipse cx="-28" cy="10" rx="13" ry="6" fill="#8fce8c"></ellipse></g>
      <g transform="translate(1010 868)" fill="#ff9a8c"><path d="M0 -30 L9 -10 L30 -8 L14 6 L20 27 L0 15 L-20 27 L-14 6 L-30 -8 L-9 -10Z"></path></g>`)}`}function fa(){return c`${M("back",f`${N("r",[0,"#1c2738"],[.55,"#45566e"],[1,"#222c3a"])}
      ${[70,330,1270,1530].map(a=>f`<g><rect x=${a-34} width="68" height=${z} fill="#2c3a4e"></rect><path d="${Array.from({length:10},(n,e)=>`M${a-30} ${e*90} L${a+30} ${e*90+90} M${a+30} ${e*90} L${a-30} ${e*90+90}`).join(" ")}" stroke="#55687f" stroke-width="6"></path></g>`)}
      ${[120,300].map(a=>f`<rect y=${a} width=${S} height="16" fill="#5d7088"></rect>`)}
      ${[420,640,960,1180].map(a=>f`<g><path d="M${a} 30 L${a-190} 800 H${a+190}Z" fill="#dff1ff" opacity="0.07"></path><rect x=${a-44} y="16" width="88" height="16" rx="6" fill="#f2fbff"></rect></g>`)}
      <g transform="translate(690 14)">
        <path d="M-330 900 V230 L-290 176 H290 L330 230 V900Z" fill="#33435a"></path>
        ${[1,-1].map(a=>f`<g transform="scale(${a} 1)">
            <path d="M128 190 L150 112 L300 84 L356 150 L350 290 H140Z" fill="#d8e0e8"></path>
            <path d="M150 112 L300 84 L356 150 L190 166Z" fill="#f3f6f9"></path>
            <path d="M214 178 L330 168 L328 196 L212 206Z" fill="#f2b81f"></path>
            <rect x="92" y="52" width="24" height="62" rx="5" fill="#8a99ab"></rect><path d="M100 54 L122 -4 L108 54Z" fill="#f2b81f"></path></g>`)}
        <path d="M-46 150 H46 V200 H-46Z" fill="#232c38"></path>
        <path d="M-86 144 L-96 66 L-58 12 H58 L96 66 L86 144 L48 176 H-48Z" fill="#e6ebf0"></path>
        <path d="M-96 66 L-58 12 H58 L96 66 L58 76 H-58Z" fill="#2b5fb0"></path>
        <path d="M-14 -6 H14 L20 50 H-20Z" fill="#c8322c"></path>
        <path d="M-66 78 H66 L56 138 L32 160 H-32 L-56 138Z" fill="#1d2530"></path>
        <rect class="eyes" x="-54" y="88" width="108" height="20" rx="6" fill="#7dffd0"></rect>
        <path d="M-26 126 H26 M-22 138 H22 M-18 150 H18" stroke="#8a99ab" stroke-width="6"></path></g>`)}
  ${M("front",f`<defs><pattern id="hazard" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="64" height="64" fill="#1b1f26"></rect><rect width="32" height="64" fill="#f2b81f"></rect></pattern></defs>
      <path d="M0 790 H1600 V900 H0Z" fill="#2a3442"></path><rect y="772" width=${S} height="22" fill="url(#hazard)"></rect>`)}`}function ga(){return c`${M("back",f`<rect width=${S} height=${z} fill="#12131c"></rect>
      ${["#d92c36","#2563d8","#f4c21f","#1f9d57","#e85a9c"].map((n,e)=>f`<path d="M${e*340-160} 900 L${e*340+160} 0 H${e*340+470} L${e*340+150} 900Z" fill=${n}></path><path d="M${e*340-160} 900 L${e*340+160} 0 h16 L${e*340-144} 900Z" fill="#12131c"></path>`)}
      <defs><radialGradient id="boom"><stop offset="0" stop-color="#fffbe0"></stop><stop offset="0.35" stop-color="#ffd257" stop-opacity="0.9"></stop><stop offset="1" stop-color="#ff7a1f" stop-opacity="0"></stop></radialGradient></defs>`)}
  ${M("front boom",f`<ellipse cx="800" cy="560" rx="760" ry="430" fill="url(#boom)"></ellipse>
      ${q(30,41).map(([n,e,t],r)=>{let i=(r+n)/30*Math.PI*2,o=380+e*330;return f`<path d="M0 -${9+t*14} L5 0 L0 ${9+t*14} L-5 0Z M-${9+t*14} 0 L0 -5 L${9+t*14} 0 L0 5Z" transform="translate(${800+Math.cos(i)*o*1.1} ${540+Math.sin(i)*o*.72})" fill="#fff"></path>`})}`)}
  ${M("front",f`<path d="M0 820 L1600 790 V900 H0Z" fill="#12131c"></path>`)}`}var ma={anime:ca,twilight:la,manga:da,backyard:pa,oldtime:ha,island:ua,robot:fa,heroes:ga};function ut(a,n){let e=ma[a];return e?c`<div class="art" aria-hidden="true">${e(n)}</div>`:d}var ft=_`
  .art,
  .art > svg,
  .art > .film,
  .art > .fireflies {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .art {
    overflow: hidden;
  }

  /* Wider than the screen, so no edge shows as they slide. */
  .art > .drift,
  .art > .roll {
    left: -10%;
    width: 120%;
  }

  .moving .art .drift {
    animation: art-drift 90s ease-in-out infinite alternate;
  }

  .moving .art .roll {
    animation: art-roll 9s ease-in-out infinite alternate;
  }

  .moving .art .back-roll {
    animation-direction: alternate-reverse;
  }

  .moving .art .boom {
    animation: art-boom 5s ease-in-out infinite alternate;
    transform-origin: 50% 62%;
  }

  .moving .art .eyes {
    animation: art-eyes 6s ease-in-out infinite;
  }

  @keyframes art-drift {
    from { transform: translateX(-5%); }
    to { transform: translateX(6%); }
  }

  @keyframes art-roll {
    from { transform: translateX(-3%); }
    to { transform: translateX(3%); }
  }

  @keyframes art-boom {
    from { transform: scale(0.96); }
    to { transform: scale(1.05); }
  }

  @keyframes art-eyes {
    50% { opacity: 0.55; }
  }

  .art .fireflies i {
    position: absolute;
    width: calc(6 * var(--px));
    height: calc(6 * var(--px));
    border-radius: 50%;
    background: #f4ff9a;
    box-shadow: 0 0 calc(14 * var(--px)) calc(4 * var(--px)) rgba(236, 255, 130, 0.7);
  }

  .moving .art .fireflies i {
    animation: art-firefly 5s ease-in-out infinite alternate;
  }

  @keyframes art-firefly {
    from { opacity: 0.15; transform: translate(0, 0); }
    to { opacity: 1; transform: translate(calc(26 * var(--px)), calc(-34 * var(--px))); }
  }

  /* An old projector: dark corners and fine lines. */
  .art .film {
    background:
      repeating-linear-gradient(90deg, transparent 0 calc(210 * var(--px)), rgba(255, 255, 255, 0.16) calc(210 * var(--px)) calc(211 * var(--px))),
      radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(10, 9, 7, 0.85) 100%);
  }
`;var gt={hud:{house:"hologram",parts:""},retro:{house:"pixel",parts:""},clock:{house:"clear",parts:""},holiday:{house:"clear",parts:"kit plain bare"},globe:{house:"clear",parts:"kit plain"},glass:{house:"clear",parts:"kit plain bare"},liquid:{house:"clear",parts:"kit plain bare"},starship:{house:"hologram",tint:"#ffb27a",parts:"kit plain"},visor:{house:"hologram",tint:"#9ad8ff",parts:"kit"},synthwave:{house:"hologram",tint:"#ff7ad9",parts:"kit plain"},terminal:{house:"hologram",tint:"#5dff8b",paper:"#031207",parts:"kit plain bare"},desktop:{house:"clear",parts:"kit plain bare light"},blueprint:{house:"hologram",tint:"#e8f2ff",paper:"#15438a",parts:"kit"},wood:{house:"clear",parts:"kit plain bare"},anime:{house:"toon",tint:"#3b2f4a",parts:"kit plain bare light"},twilight:{house:"toon",tint:"#1d1440",parts:"kit plain bare"},manga:{house:"toon",tint:"#111111",paper:"#ffffff",parts:"kit plain bare light"},backyard:{house:"toon",tint:"#4a3b5c",parts:"kit plain bare light"},oldtime:{house:"toon",tint:"#14120f",paper:"#ffffff",parts:"kit plain bare"},island:{house:"toon",tint:"#173a4a",parts:"kit plain bare"},robot:{house:"toon",tint:"#141b26",parts:"kit plain bare light"},heroes:{house:"toon",tint:"#0f1018",parts:"kit plain bare"},eink:{house:"hologram",tint:"#1b1b1b",paper:"#d2cfc3",parts:"kit plain bare light"}},mt=_`
  /* ── Shared starting point ── */
  .bare > .hud-floor,
  .bare > .hud-visor,
  .plain .hud-ring {
    display: none !important;
  }

  .tn.hud.kit > .tn-glow {
    opacity: 0.12;
  }

  .kit .hud-box,
  .kit .tn-white button {
    clip-path: none;
  }

  .plain .hud-time {
    container-type: normal;
    width: auto;
    aspect-ratio: auto;
  }

  .plain .hud-clock {
    position: static;
    text-shadow: none;
  }

  .plain .hud-clock .time {
    font-size: max(12px, calc(58 * var(--px)));
  }

  .plain .hud-clock .ampm,
  .plain .hud-clock .date {
    font-size: max(12px, calc(18 * var(--px)));
  }

  .plain .hud-dial .hud-count {
    margin-top: calc(6 * var(--px));
    padding: 0;
    font-size: max(12px, calc(16 * var(--px)));
    background: none;
  }

  .kit .tn-title {
    font-size: max(12px, calc(30 * var(--px)));
  }

  .hud.kit:not(.wide) .tn-title {
    font-size: max(12px, calc(21 * var(--px)));
    overflow-wrap: break-word;
  }

  .kit .tn-colors span {
    border-radius: calc(5 * var(--px));
    transform: none;
  }

  .tn.hud.light,
  .tn.hud.light .tn-next {
    color: #111;
  }

  .light .tn-colors span {
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
  }

  .tn.hud.kit.kit.alarm {
    --hud: #ff8d8d;
  }

  .tn.hud.kit.kit.light.alarm {
    --hud: #a80018;
  }

  /* ── Holidays and seasons ── */
  .tn.hud.holiday {
    --hud: #ffe6a6;
    --hud-soft: rgba(255, 255, 255, 0.35);
    font-family: inherit;
  }

  .holiday > .tn-glow {
    display: none;
  }

  .holiday .hud-dial,
  .holiday .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(12, 12, 30, 0.78);
    border: 2px solid rgba(255, 255, 255, 0.5);
    border-radius: calc(18 * var(--px));
  }

  .holiday .tn-white button,
  .globe .tn-white button {
    border-radius: calc(16 * var(--px));
  }

  /* ── Snow globe ── */
  .tn.hud.globe {
    --hud: #ffdf9e;
    --hud-soft: rgba(255, 223, 158, 0.3);
    font-family: Georgia, "Noto Serif", serif;
    background:
      radial-gradient(circle at 12% 30%, rgba(255, 196, 110, 0.35) 0 calc(28 * var(--px)), transparent calc(60 * var(--px))),
      radial-gradient(circle at 88% 58%, rgba(255, 120, 120, 0.28) 0 calc(34 * var(--px)), transparent calc(70 * var(--px))),
      radial-gradient(circle at 24% 72%, rgba(120, 200, 140, 0.25) 0 calc(24 * var(--px)), transparent calc(56 * var(--px))),
      radial-gradient(circle at 80% 18%, rgba(255, 220, 140, 0.3) 0 calc(20 * var(--px)), transparent calc(50 * var(--px))),
      linear-gradient(#231629, #3a2230 70%, #2a170f 70%, #1c0e08);
  }

  .globe > .hud-visor {
    display: none;
  }

  .globe .hud-dial,
  .globe .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(24, 12, 20, 0.72);
    border: 1px solid var(--hud-soft);
    border-radius: calc(14 * var(--px));
  }

  .tn.hud.globe .tn-house {
    border-radius: 50%;
    background: radial-gradient(circle at 50% 30%, #35548f, #14234d 62%, #dfe9f6 62.5%, #b3c6e0);
    box-shadow:
      0 0 0 calc(5 * var(--px)) rgba(255, 255, 255, 0.35),
      0 0 calc(70 * var(--px)) rgba(150, 190, 255, 0.35),
      inset 0 0 calc(60 * var(--px)) rgba(210, 230, 255, 0.45);
  }

  .globe .tn-house::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background:
      radial-gradient(ellipse at 27% 17%, rgba(255, 255, 255, 0.32), transparent 15%),
      radial-gradient(circle, transparent 63%, rgba(220, 235, 255, 0.3) 71%);
    pointer-events: none;
  }

  .hud.globe .tn-house.flat chromacal-house-view {
    transform: translateY(-50%) scale(1.3);
  }

  .hud.globe.wide .tn-house {
    align-self: start;
    justify-self: center;
    width: min(calc(var(--fit, calc(700 * var(--px))) - calc(150 * var(--px))), calc(100% - calc(540 * var(--px))));
    aspect-ratio: 1;
    margin: 0;
  }

  .hud.globe:not(.wide) .tn-house {
    justify-self: center;
    width: var(--house);
    max-width: 100%;
    margin: 0;
  }

  /* The stand it sits on. */
  .tn.hud.globe > .hud-floor {
    left: calc(50% - calc(190 * var(--px)));
    right: auto;
    bottom: calc(22 * var(--px));
    width: calc(380 * var(--px));
    height: calc(108 * var(--px));
    transform: none;
    mask-image: none;
    background: linear-gradient(90deg, #3d1e0e, #8a4b22 30%, #a9622f 50%, #7a401c 72%, #351a0c);
    clip-path: polygon(12% 0, 88% 0, 94% 60%, 100% 66%, 100% 100%, 0 100%, 0 66%, 6% 60%);
  }

  .globe > .hud-floor::before {
    display: none;
  }

  .hud.globe:not(.wide) > .hud-floor {
    display: none;
  }

  /* ── Frosted glass ── */
  .tn.hud.glass {
    --hud: #ffffff;
    --hud-soft: rgba(255, 255, 255, 0.35);
    font-family: system-ui, "Segoe UI", Roboto, sans-serif;
    background:
      radial-gradient(circle at 15% 20%, #5b6ee0, transparent 45%),
      radial-gradient(circle at 85% 25%, #b05bb8, transparent 45%),
      radial-gradient(circle at 60% 90%, #1f8f9c, transparent 50%),
      #1c2250;
  }

  .tn.hud.glass > .tn-glow {
    opacity: 0.45;
  }

  .glass .hud-dial,
  .glass .hud-box {
    padding: calc(18 * var(--px)) calc(20 * var(--px));
    /* Dark enough to read even where blur isn't supported. */
    background: linear-gradient(140deg, rgba(40, 46, 96, 0.55), rgba(20, 24, 60, 0.5));
    backdrop-filter: blur(calc(18 * var(--px))) saturate(1.3);
    border: 1px solid rgba(255, 255, 255, 0.32);
    border-radius: calc(24 * var(--px));
    box-shadow: 0 calc(10 * var(--px)) calc(30 * var(--px)) rgba(6, 8, 30, 0.3);
  }

  .glass .hud-clock .time {
    font-weight: 300;
  }

  .glass .tn-white button,
  .glass .tn-emergency {
    border-radius: calc(24 * var(--px));
  }

  /* ── Liquid glass ── */
  .tn.hud.liquid {
    --hud: #ffffff;
    --hud-soft: rgba(255, 255, 255, 0.4);
    font-family: system-ui, "Segoe UI", Roboto, sans-serif;
    background: linear-gradient(160deg, #0b1230, #1b2a5c 45%, #0e4a5c);
  }

  /* Tonight's own colors flow behind the glass. */
  .tn.hud.liquid > .tn-glow {
    opacity: 0.75;
    filter: blur(calc(24 * var(--px))) saturate(1.3);
  }

  .liquid .hud-dial,
  .liquid .hud-box,
  .liquid .tn-emergency,
  .liquid .tn-white button {
    border: 0;
    border-radius: calc(34 * var(--px));
    /* Light catching the rim, brightest at the top left, and the far edge
     * glowing back. */
    box-shadow:
      inset 1.5px 1.5px 1px rgba(255, 255, 255, 0.75),
      inset -1px -1px 1px rgba(255, 255, 255, 0.4),
      inset 0 0 calc(16 * var(--px)) rgba(255, 255, 255, 0.16),
      0 calc(12 * var(--px)) calc(28 * var(--px)) rgba(2, 6, 24, 0.35);
  }

  .liquid .hud-dial,
  .liquid .hud-box {
    padding: calc(18 * var(--px)) calc(24 * var(--px));
    background:
      radial-gradient(120% 70% at 20% 0%, rgba(255, 255, 255, 0.24), transparent 60%),
      rgba(10, 16, 44, 0.46);
    backdrop-filter: blur(calc(5 * var(--px))) saturate(1.8) brightness(0.7);
    text-shadow: 0 1px calc(4 * var(--px)) rgba(2, 6, 24, 0.75);
  }

  .liquid .hud-next .tn-next {
    color: #fff;
  }

  .liquid .hud-clock .time {
    font-weight: 200;
  }

  .liquid .tn-white button {
    background:
      linear-gradient(rgba(255, 255, 255, 0.55), transparent 50%),
      #ffdcae;
  }

  .liquid .tn-emergency:not(.on):not(.armed) {
    background: rgba(70, 8, 22, 0.6);
    color: #ffd9d9;
  }

  /* ── Anime and cartoon looks (their backdrops are in art.ts) ── */
  .tn.hud.kit > .tn-glow:has(+ .art) {
    display: none;
  }

  .anime .hud-dial,
  .anime .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background: rgba(255, 250, 234, 0.94);
    border: 2px solid #b99b6b;
    border-radius: calc(18 * var(--px));
    box-shadow: 0 calc(5 * var(--px)) 0 rgba(94, 70, 38, 0.35);
  }

  .tn.hud.anime {
    --hud: #2f6b3a;
    --hud-soft: rgba(47, 107, 58, 0.35);
    font-family: "Baloo 2", "Nunito", "Trebuchet MS", system-ui, sans-serif;
    background: #6cb9ea;
  }

  .tn.hud.twilight {
    --hud: #ffd9b0;
    --hud-soft: rgba(255, 217, 176, 0.4);
    font-family: system-ui, "Segoe UI", Roboto, sans-serif;
    background: #3a2a86;
  }

  .twilight .hud-dial,
  .twilight .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background: linear-gradient(150deg, rgba(24, 18, 72, 0.82), rgba(62, 24, 84, 0.78));
    border-left: calc(4 * var(--px)) solid #ffb27a;
    border-radius: calc(6 * var(--px)) calc(20 * var(--px)) calc(20 * var(--px)) calc(6 * var(--px));
  }

  .tn.hud.manga {
    --hud: #111;
    --hud-soft: rgba(0, 0, 0, 0.4);
    font-family: "Anime Ace", "Bangers", "Arial Black", "Roboto Black", Roboto, sans-serif;
    background: #fff;
  }

  .manga .hud-dial,
  .manga .hud-box {
    padding: calc(14 * var(--px)) calc(18 * var(--px));
    background: #fff;
    border: calc(5 * var(--px)) solid #111;
    box-shadow: 0 0 0 calc(5 * var(--px)) #fff;
  }

  .manga .tn-title {
    font-style: italic;
    text-transform: uppercase;
  }

  .manga .tn-white button,
  .manga .tn-emergency:not(.on):not(.armed) {
    border: calc(5 * var(--px)) solid #111;
    border-radius: 0;
    background: #fff;
    color: #111;
    box-shadow: calc(6 * var(--px)) calc(6 * var(--px)) 0 #111;
  }

  .tn.hud.backyard {
    --hud: #1d5f96;
    --hud-soft: rgba(29, 95, 150, 0.35);
    font-family: "Baloo 2", "Nunito", "Comic Neue", "Comic Sans MS", casual, "Segoe UI", sans-serif;
    background: #8fd6f5;
  }

  .backyard .hud-dial,
  .backyard .hud-box {
    padding: calc(16 * var(--px)) calc(20 * var(--px));
    background: #fffaf0;
    border: calc(5 * var(--px)) solid #ffb45c;
    border-radius: calc(28 * var(--px));
  }

  .backyard .hud-right .hud-event {
    border-color: #6cc4e8;
  }

  .backyard .hud-next {
    border-color: #ff9d8c;
  }

  .tn.hud.oldtime {
    --hud: #f1eee4;
    --hud-soft: rgba(241, 238, 228, 0.4);
    font-family: "Cooper Black", "Bookman Old Style", Georgia, "Noto Serif", serif;
    background: #a9a59b;
  }

  .oldtime .hud-dial,
  .oldtime .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background: #1a1815;
    border: calc(3 * var(--px)) double #f1eee4;
    outline: calc(4 * var(--px)) solid #1a1815;
    border-radius: calc(14 * var(--px));
  }

  .tn.hud.island {
    --hud: #ffd98a;
    --hud-soft: rgba(255, 217, 138, 0.4);
    font-family: "Baloo 2", "Nunito", "Comic Neue", "Comic Sans MS", casual, "Segoe UI", sans-serif;
    background: #1c3f7c;
  }

  .island .hud-dial,
  .island .hud-box {
    padding: calc(16 * var(--px)) calc(20 * var(--px));
    background: linear-gradient(rgba(8, 62, 82, 0.92), rgba(6, 44, 66, 0.92));
    border: calc(4 * var(--px)) solid #e2b26a;
    border-radius: calc(22 * var(--px)) calc(10 * var(--px)) calc(24 * var(--px)) calc(12 * var(--px));
  }

  .tn.hud.robot {
    --hud: #1c4f9c;
    --hud-soft: rgba(28, 79, 156, 0.4);
    font-family: Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif;
    background: #45566e;
  }

  .robot .hud-dial,
  .robot .hud-box {
    padding: calc(14 * var(--px)) calc(18 * var(--px)) calc(16 * var(--px));
    background:
      linear-gradient(90deg, #c8322c 0 34%, #1c4f9c 34% 78%, #f2b81f 78%) top / 100% calc(7 * var(--px)) no-repeat,
      linear-gradient(160deg, #f6f8fa, #d3dae2);
    clip-path: polygon(0 0, calc(100% - calc(20 * var(--px))) 0, 100% calc(20 * var(--px)), 100% 100%, calc(20 * var(--px)) 100%, 0 calc(100% - calc(20 * var(--px))));
  }

  .tn.hud.heroes {
    --hud: #ffe27a;
    --hud-soft: rgba(255, 226, 122, 0.45);
    font-family: "Bangers", "Arial Black", "Roboto Black", Roboto, sans-serif;
    background: #12131c;
  }

  .heroes .hud-dial,
  .heroes .hud-box {
    padding: calc(14 * var(--px)) calc(20 * var(--px));
    background: rgba(14, 15, 24, 0.92);
    border: calc(3 * var(--px)) solid #fff;
    border-radius: calc(8 * var(--px));
    transform: skewX(-4deg);
  }

  .heroes .tn-title {
    font-style: italic;
    text-transform: uppercase;
  }

  .manga .tn-title,
  .heroes .tn-title,
  .oldtime .tn-title {
    font-size: max(12px, calc(24 * var(--px)));
  }

  .hud.manga:not(.wide) .tn-title,
  .hud.heroes:not(.wide) .tn-title {
    font-size: max(12px, calc(17 * var(--px)));
  }

  .anime .tn-orbs,
  .backyard .tn-orbs,
  .robot .tn-orbs {
    color: #fff;
    text-shadow: 0 1px calc(4 * var(--px)) #000, 0 0 calc(8 * var(--px)) #000;
  }

  .anime .tn-white button,
  .twilight .tn-white button,
  .backyard .tn-white button,
  .island .tn-white button {
    border-radius: calc(24 * var(--px));
  }

  .anime .tn-emergency:not(.on):not(.armed),
  .twilight .tn-emergency:not(.on):not(.armed),
  .island .tn-emergency:not(.on):not(.armed),
  .oldtime .tn-emergency:not(.on):not(.armed),
  .heroes .tn-emergency:not(.on):not(.armed),
  .backyard .tn-emergency:not(.on):not(.armed),
  .robot .tn-emergency:not(.on):not(.armed) {
    background: #5c1420;
    color: #ffe1e1;
  }

  .oldtime .tn-white button,
  .heroes .tn-white button,
  .robot .tn-white button {
    border: calc(3 * var(--px)) solid #111;
    border-radius: calc(10 * var(--px));
  }

  /* ── Starship panel ── */
  .tn.hud.starship {
    --hud: #ffb27a;
    --hud-soft: rgba(255, 178, 122, 0.35);
    font-family: "Bahnschrift Condensed", Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif;
    font-stretch: condensed;
    text-transform: uppercase;
    letter-spacing: calc(0.4 * var(--px));
    background: #000;
  }

  .starship > .hud-floor {
    display: none;
  }

  .tn.hud.starship > .hud-visor {
    background: none;
    border: solid #7a8ff0;
    border-color: #ff9a5c transparent #7a8ff0 #c78bea;
    border-width: calc(16 * var(--px)) 0 calc(16 * var(--px)) calc(24 * var(--px));
    border-radius: calc(44 * var(--px)) 0 0 calc(44 * var(--px));
    opacity: 1;
  }

  .starship > .hud-visor::before,
  .starship > .hud-visor::after {
    content: "";
    position: absolute;
    background: #000;
  }

  .starship > .hud-visor::before {
    left: calc(-24 * var(--px));
    top: 34%;
    width: calc(24 * var(--px));
    height: 24%;
    background: linear-gradient(#000 calc(6 * var(--px)), #5fc4c0 calc(6 * var(--px)) calc(100% - calc(6 * var(--px))), #000 calc(100% - calc(6 * var(--px))));
  }

  .starship > .hud-visor::after {
    top: calc(-16 * var(--px));
    left: 62%;
    width: 22%;
    height: calc(16 * var(--px));
    background: linear-gradient(90deg, #000 calc(6 * var(--px)), #f0d264 calc(6 * var(--px)) calc(100% - calc(6 * var(--px))), #000 calc(100% - calc(6 * var(--px))));
  }

  .hud.starship .hud-grid {
    padding: calc(40 * var(--px)) calc(26 * var(--px)) calc(40 * var(--px)) calc(50 * var(--px));
  }

  .starship .hud-dial,
  .starship .hud-box {
    padding: calc(12 * var(--px)) calc(16 * var(--px));
    background: rgba(0, 0, 0, 0.8);
    border: 0;
    border-left: calc(16 * var(--px)) solid #7a8ff0;
    border-radius: calc(20 * var(--px)) 0 0 calc(20 * var(--px));
  }

  .starship .hud-event {
    border-color: #ff9a5c;
  }

  .starship .hud-next {
    border-color: #c78bea;
  }

  .starship .hud-lights {
    border-color: #5fc4c0;
  }

  .starship .hud-clock,
  .starship .hud-count {
    align-items: flex-start;
    margin-left: 0;
    text-align: left;
  }

  .starship .tn-white button,
  .starship .tn-emergency {
    border-radius: calc(40 * var(--px));
    text-transform: inherit;
  }

  .starship .hud-bar,
  .terminal .hud-bar,
  .desktop .hud-bar {
    display: flex;
    gap: calc(4 * var(--px));
    margin-top: calc(10 * var(--px));
  }

  /* ── Armor visor ── */
  .tn.hud.visor {
    --hud: #9ad8ff;
    --hud-soft: rgba(154, 216, 255, 0.3);
    background:
      radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(214, 150, 40, 0.4) 86%, rgba(80, 48, 8, 0.85) 100%),
      linear-gradient(#10212b, #0c171c 60%, #101a14);
  }

  .visor > .hud-floor {
    display: none;
  }

  .tn.hud.visor > .hud-visor {
    inset: 0;
    background: none;
    border: calc(14 * var(--px)) solid #15130f;
    border-radius: calc(90 * var(--px)) / calc(70 * var(--px));
    box-shadow:
      0 0 0 calc(80 * var(--px)) #15130f,
      inset 0 0 0 2px rgba(255, 196, 90, 0.7),
      inset 0 0 calc(60 * var(--px)) rgba(255, 180, 60, 0.28);
    opacity: 1;
  }

  /* A heading strip along the top. */
  .visor > .hud-stars {
    display: block;
    position: absolute;
    top: calc(24 * var(--px));
    left: 50%;
    width: min(calc(420 * var(--px)), 50%);
    height: calc(14 * var(--px));
    color: var(--hud);
    background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px calc(21 * var(--px)));
    border-bottom: 2px solid currentColor;
    mask-image: linear-gradient(90deg, transparent, #000 30%, #000 70%, transparent);
    opacity: 0.8;
    transform: translateX(-50%);
  }

  .hud.visor .hud-grid {
    padding: calc(42 * var(--px)) calc(46 * var(--px));
  }

  .visor .hud-box {
    background: linear-gradient(90deg, rgba(20, 60, 84, 0.72), rgba(12, 30, 42, 0.6));
    border: 0;
    border-bottom: 2px solid var(--hud);
    border-radius: calc(4 * var(--px));
  }

  .hud.visor.wide .hud-left > .hud-box {
    transform: perspective(calc(900 * var(--px))) rotateY(9deg);
    transform-origin: 0 50%;
  }

  .hud.visor.wide .hud-right > .hud-box {
    transform: perspective(calc(900 * var(--px))) rotateY(-9deg);
    transform-origin: 100% 50%;
  }

  .visor .tn-white button {
    border-radius: calc(6 * var(--px));
  }

  /* ── Neon synthwave ── */
  .tn.hud.synthwave {
    --hud: #6df3ff;
    --hud-soft: rgba(255, 80, 214, 0.75);
    background: linear-gradient(#0d0524, #35105c 38%, #a02a86 60%, #ff7a5c 66%, #14052b 66.4%, #0b0218);
  }

  .synthwave > .hud-visor {
    display: none;
  }

  .tn.hud.synthwave > .hud-floor {
    height: 34%;
    transform: perspective(calc(300 * var(--px))) rotateX(58deg);
    mask-image: none;
  }

  /* The striped sun going down behind the house. */
  .synthwave > .hud-stars {
    display: block;
    position: absolute;
    left: 50%;
    bottom: 34%;
    width: calc(420 * var(--px));
    height: calc(330 * var(--px));
    max-width: 90%;
    background: linear-gradient(#ffe66b, #ff9a4f 40%, #ff3f94);
    border-radius: calc(210 * var(--px)) calc(210 * var(--px)) 0 0;
    transform: translateX(-50%);
    mask-image: linear-gradient(#000 45%, transparent 45% 48%, #000 48% 58%, transparent 58% 62%, #000 62% 71%, transparent 71% 76%, #000 76% 84%, transparent 84% 91%, #000 91%);
  }

  .synthwave .hud-dial,
  .synthwave .hud-box {
    padding: calc(14 * var(--px)) calc(16 * var(--px));
    background: rgba(16, 4, 40, 0.82);
    border: 2px solid #ff4fd0;
    border-radius: calc(10 * var(--px));
    box-shadow: 0 0 calc(18 * var(--px)) rgba(255, 79, 208, 0.55);
  }

  .synthwave .hud-clock .time,
  .synthwave .tn-title {
    color: #fff;
    text-shadow: 0 0 calc(14 * var(--px)) #ff4fd0;
  }

  .synthwave .tn-white button {
    border-radius: calc(10 * var(--px));
  }

  /* ── Green terminal ── */
  .tn.hud.terminal {
    --hud: #5dff8b;
    --hud-soft: rgba(93, 255, 139, 0.35);
    color: #b6ffca;
    font-family: ui-monospace, "Cascadia Mono", Menlo, Consolas, "Roboto Mono", monospace;
    background: radial-gradient(ellipse at 50% 45%, #06280f, #031207 65%, #010502);
  }

  .terminal > .tn-glow {
    display: none;
  }

  /* The lines of an old screen. */
  .terminal > .hud-stars {
    display: block;
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(rgba(0, 0, 0, 0.35) 0 1px, transparent 1px calc(4 * var(--px)));
    pointer-events: none;
  }

  .terminal .hud-dial,
  .terminal .hud-box {
    padding: calc(12 * var(--px)) calc(14 * var(--px));
    background: rgba(2, 18, 7, 0.85);
    border: 1px dashed var(--hud);
  }

  .terminal .tn-title::before {
    content: "> ";
  }

  .terminal .tn-title::after {
    content: "_";
  }

  .terminal.moving .tn-title::after {
    animation: retro-blink 1.4s steps(2) infinite;
  }

  .terminal .tn-title {
    font-size: max(12px, calc(25 * var(--px)));
    color: var(--hud);
  }

  .terminal .hud-clock .time {
    font-size: max(12px, calc(48 * var(--px)));
  }

  .terminal .tn-next {
    color: inherit;
  }

  .terminal .tn-white button {
    border-radius: 0;
  }

  /* ── Retro desktop ── */
  .tn.hud.desktop {
    --hud: #000a80;
    --hud-soft: #808080;
    --edge: inset calc(-2 * var(--px)) calc(-2 * var(--px)) 0 #3a3a3a, inset 2px 2px 0 #fff;
    font-family: Tahoma, "MS Sans Serif", Verdana, "Noto Sans", sans-serif;
    background: #0b7c7c;
  }

  .desktop > .tn-glow {
    display: none;
  }

  .desktop .hud-dial,
  .desktop .hud-box,
  .tn.hud.desktop .tn-house {
    padding: calc(34 * var(--px)) calc(12 * var(--px)) calc(12 * var(--px));
    background: #c3c3c3;
    border: 0;
    box-shadow: var(--edge);
  }

  .desktop .hud-dial,
  .desktop .hud-box {
    position: relative;
  }

  .desktop .hud-dial::before,
  .desktop .hud-box::before,
  .desktop .tn-house::before {
    content: "Clock";
    position: absolute;
    top: calc(4 * var(--px));
    left: calc(4 * var(--px));
    right: calc(4 * var(--px));
    z-index: 1;
    padding: calc(3 * var(--px)) calc(8 * var(--px));
    font-size: max(12px, calc(14 * var(--px)));
    font-weight: 700;
    color: #fff;
    text-align: left;
    background: linear-gradient(90deg, #000a80, #1b84d0);
  }

  .desktop .hud-event::before {
    content: "Tonight";
  }

  .desktop .hud-lights::before {
    content: "Lights";
  }

  .desktop .hud-next::before {
    content: "What's next";
  }

  .desktop .tn-house::before {
    content: "My House";
    text-align: center;
  }

  .desktop .tn-house chromacal-house-view {
    inset: calc(32 * var(--px)) calc(6 * var(--px)) calc(6 * var(--px));
    width: auto;
    height: auto;
    background: linear-gradient(#0c1233, #26356e);
  }

  .desktop.day .tn-house chromacal-house-view {
    background: linear-gradient(#4a94da, #bfe0f8);
  }

  .hud.desktop.wide .tn-house {
    margin: 0 calc(190 * var(--px)) calc(24 * var(--px));
  }

  .hud.desktop:not(.wide) .tn-house {
    margin: 0;
  }

  .desktop .tn-white button,
  .desktop .tn-emergency {
    border: 0;
    border-radius: 0;
    box-shadow: var(--edge);
  }

  .desktop .tn-white button.on {
    box-shadow: inset 2px 2px 0 #000, inset calc(-2 * var(--px)) calc(-2 * var(--px)) 0 #fff;
  }

  .desktop .hud-bar {
    padding: calc(3 * var(--px));
    background: #fff;
    box-shadow: inset 2px 2px 0 #808080, inset calc(-2 * var(--px)) calc(-2 * var(--px)) 0 #fff;
  }

  /* ── Blueprint ── */
  .tn.hud.blueprint {
    --hud: #e8f2ff;
    --hud-soft: rgba(232, 242, 255, 0.45);
    font-family: "Segoe Print", "Bradley Hand", "Comic Neue", ui-monospace, Consolas, "Roboto Mono", monospace;
    background:
      linear-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px) 0 0 / calc(100 * var(--px)) calc(100 * var(--px)),
      linear-gradient(90deg, rgba(255, 255, 255, 0.16) 1px, transparent 1px) 0 0 / calc(100 * var(--px)) calc(100 * var(--px)),
      linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px) 0 0 / calc(20 * var(--px)) calc(20 * var(--px)),
      linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px) 0 0 / calc(20 * var(--px)) calc(20 * var(--px)),
      #15438a;
  }

  .blueprint > .hud-floor,
  .blueprint > .tn-glow {
    display: none;
  }

  .tn.hud.blueprint > .hud-visor {
    background: none;
    border: 2px solid var(--hud);
    outline: 1px solid var(--hud-soft);
    outline-offset: calc(-8 * var(--px));
    opacity: 0.8;
  }

  .blueprint .hud-box {
    background: #15438a;
    border: 2px solid var(--hud);
  }

  .blueprint .hud-count {
    background: #15438a;
  }

  .blueprint .tn-title {
    font-size: max(12px, calc(26 * var(--px)));
  }

  .blueprint .tn-white button {
    border-radius: 0;
  }

  /* ── Wooden ── */
  .tn.hud.wood {
    --hud: #ffd89a;
    --hud-soft: rgba(255, 216, 154, 0.4);
    font-family: Georgia, "Noto Serif", serif;
    background:
      radial-gradient(ellipse at 50% 50%, rgba(10, 5, 2, 0.45), transparent 60%),
      repeating-linear-gradient(90deg, rgba(20, 8, 2, 0.75) 0 calc(3 * var(--px)), transparent calc(3 * var(--px)) calc(170 * var(--px))),
      repeating-linear-gradient(91deg, rgba(40, 18, 6, 0.22) 0 2px, transparent 2px calc(9 * var(--px)), rgba(255, 200, 140, 0.05) calc(9 * var(--px)) calc(11 * var(--px)), transparent calc(11 * var(--px)) calc(23 * var(--px))),
      linear-gradient(90deg, #6b3c1c, #7d4822 22%, #633517 45%, #7a4520 70%, #5c3014);
  }

  .wood > .tn-glow {
    display: none;
  }

  .wood .hud-dial,
  .wood .hud-box {
    padding: calc(16 * var(--px)) calc(18 * var(--px));
    background:
      repeating-linear-gradient(1deg, rgba(0, 0, 0, 0.16) 0 1px, transparent 1px calc(7 * var(--px))),
      linear-gradient(#3f2110, #2e170a);
    border: calc(3 * var(--px)) solid #9a6330;
    border-radius: calc(10 * var(--px));
    box-shadow: 0 calc(6 * var(--px)) calc(14 * var(--px)) rgba(0, 0, 0, 0.5), inset 0 2px calc(6 * var(--px)) rgba(0, 0, 0, 0.6);
  }

  .wood .tn-title,
  .wood .hud-clock .time {
    text-shadow: 0 calc(-1 * var(--px)) 0 #000, 0 1px 0 rgba(255, 255, 255, 0.2);
  }

  .wood .tn-white button {
    border: calc(3 * var(--px)) solid #9a6330;
    border-radius: calc(10 * var(--px));
  }

  /* ── E-ink ── */
  .tn.hud.eink {
    --hud: #111;
    --hud-soft: #777;
    font-family: Georgia, "Noto Serif", serif;
    background: #f1efe6;
  }

  .eink > .tn-glow,
  .eink .hud-light .orb {
    display: none;
  }

  .eink .hud-dial,
  .eink .hud-box {
    padding: calc(12 * var(--px)) calc(14 * var(--px));
    background: #f1efe6;
    border: 2px solid #111;
  }

  .eink .tn-colors span {
    border: 2px solid #111;
  }

  .eink .tn-white button,
  .eink .tn-emergency {
    color: #111;
    background: #fff;
    border: calc(3 * var(--px)) solid #111;
    border-radius: 0;
  }

  .eink .tn-white button.on,
  .eink .tn-emergency.armed,
  .eink .tn-emergency.on {
    color: #fff;
    background: #111;
    box-shadow: none;
  }

  /* A flat picture of the house, in each look's color. */
  .starship { --hv-tone: grayscale(1) sepia(1) saturate(2.6) hue-rotate(-14deg); }
  .visor { --hv-tone: grayscale(1) sepia(1) hue-rotate(165deg) saturate(2) brightness(1.1); }
  .synthwave { --hv-tone: grayscale(1) sepia(1) hue-rotate(265deg) saturate(3); }
  .terminal { --hv-tone: grayscale(1) sepia(1) hue-rotate(75deg) saturate(3.4); }
  .blueprint { --hv-tone: grayscale(1) sepia(1) hue-rotate(178deg) saturate(2.2) brightness(1.2); }
  .manga { --hv-tone: grayscale(1) brightness(3) contrast(1.15); }
  .oldtime { --hv-tone: grayscale(1) sepia(0.15) contrast(1.3) brightness(1.4); }
  .eink { --hv-tone: grayscale(1) contrast(1.3) brightness(1.5); }
`;var D=["#3d86cf","#86bcec","#d6ebfa"],ce=["#070b22","#141d47","#33427d"],Te=["#1f5a37","#17452b"],Le=["#c9d8ec","#a9bedb"],le={winter:{label:"Winter",night:ce,day:["#7fa6cc","#b4cde4","#eaf2f9"],hills:Le,stand:["\u{1F332}","\u26C4","\u{1F332}"],effect:"snow"},spring:{label:"Spring",night:ce,day:D,hills:["#3f8a45","#2f6f39"],fly:["\u{1F98B}","\u{1F41D}","\u{1F98B}"],stand:["\u{1F337}","\u{1F33C}","\u{1F337}","\u{1F338}"]},summer:{label:"Summer",night:["#0a1030","#2b2a63","#a0526b"],day:["#1f7fd6","#6cbcf2","#ffe6b0"],hills:["#4b8f3a","#397530"],fly:["\u{1F426}","\u{1F98B}"],stand:["\u{1F33B}","\u{1F349}","\u{1F33B}"]},fall:{label:"Fall",night:["#120c1f","#3a2140","#9a4b2f"],day:["#6f9fc4","#e0b98a","#f2d3a0"],hills:["#8a5a24","#6d431b"],stand:["\u{1F33E}","\u{1F383}","\u{1F33E}"],effect:"leaves"},christmas:{label:"Christmas",night:["#050a22","#0f1f4d","#28407a"],day:["#7fa6cc","#b4cde4","#eaf2f9"],hills:Le,trim:{kind:"bulbs",colors:["#ff3b3b","#28c14c","#ffd23f","#3f8cff"]},fly:["\u{1F98C}\u{1F98C}\u{1F6F7}"],stand:["\u{1F384}","\u{1F381}","\u26C4","\u{1F384}"],effect:"snow"},newyear:{label:"New Year",night:["#04040f","#15123a","#3a2a66"],day:D,hills:["#2a2f55","#1d2142"],trim:{kind:"pennants",colors:["#ffd75e","#e8e8f2"]},fly:["\u{1F388}","\u{1F388}"],stand:["\u{1F942}","\u{1F389}","\u{1F37E}"],effect:"fireworks"},valentine:{label:"Valentine's Day",night:["#2a0720","#6d1a45","#c44a74"],day:["#f2a6c0","#f9c9d8","#fff0f4"],hills:["#a83a63","#86294c"],trim:{kind:"pennants",colors:["#ff4d7a","#ffd3df"]},fly:["\u{1F47C}\u{1F3F9}","\u{1F498}","\u{1F47C}\u{1F3F9}"],stand:["\u{1F339}","\u{1F48C}","\u{1F339}"],effect:"hearts"},mardigras:{label:"Mardi Gras",night:["#160628","#3f1465","#7a3a86"],day:["#7d4bb0","#b48ad6","#f2e2a0"],hills:["#2c6b3a","#1f512b"],trim:{kind:"pennants",colors:["#7b2fbe","#2fa84f","#f2c230"]},fly:["\u{1F388}"],stand:["\u{1F3AD}","\u{1F3BA}","\u{1F3B7}"],effect:"confetti"},stpatrick:{label:"St. Patrick's Day",night:["#04160f","#0d3a26","#2b6b45"],day:D,hills:["#2fa04c","#237d3b"],trim:{kind:"pennants",colors:["#2fa84f","#f7f7f2","#f28a2e"]},stand:["\u{1F340}","\u{1F308}","\u{1F3A9}"],effect:"clovers"},easter:{label:"Easter",night:["#17143a","#47407f","#c08fb4"],day:["#8fc7ee","#cfe6f7","#fdf0d8"],hills:["#6fb35a","#569a45"],trim:{kind:"pennants",colors:["#ffb7d2","#b9e3ff","#fff0a8","#c9f0c0"]},fly:["\u{1F98B}","\u{1F426}"],stand:["\u{1F337}","\u{1F430}","\u{1F95A}","\u{1F423}","\u{1F337}"]},july4:{label:"Fourth of July",night:["#050a22","#101c50","#4a2350"],day:D,hills:Te,trim:{kind:"fans",colors:["#1f3f94","#ffffff","#c8232c"]},fly:["\u{1F985}","\u{1F985}","\u{1F985}"],stand:["flag","\u{1F5FD}","\u{1F941}","\u{1F32D}","flag"],effect:"fireworks"},canada:{label:"Canada Day",night:["#14060a","#4a1019","#8a2a30"],day:D,hills:Te,trim:{kind:"pennants",colors:["#d52b1e","#ffffff"]},fly:["\u{1F986}","\u{1F986}"],stand:["\u{1F341}","\u{1F9AB}","\u{1F341}"],effect:"fireworks"},halloween:{label:"Halloween",night:["#0b0614","#2c1245","#b04a16"],day:["#4b3566","#a05a4a","#f0a050"],hills:["#1d1327","#120b1a"],trim:{kind:"pennants",colors:["#f27a1a","#1b1020","#7a3fb0"]},fly:["\u{1F47B}","\u{1F9D9}","\u{1F47B}"],stand:["\u{1F383}","\u{1F578}\uFE0F","\u{1F408}\u200D\u2B1B","\u{1F383}"],effect:"bats"},muertos:{label:"D\xEDa de Muertos",night:["#150a2a","#4a1a5c","#c9562e"],day:["#5a3f94","#c878a8","#f8c070"],hills:["#c9741c","#a35a14"],trim:{kind:"pennants",colors:["#e6308a","#f28a1e","#24b0a8","#7b3fbe","#f2d030"]},fly:["\u{1F98B}","\u{1F98B}"],stand:["\u{1F33C}","\u{1F56F}\uFE0F","\u{1F480}","\u{1F56F}\uFE0F","\u{1F33C}"]},thanksgiving:{label:"Thanksgiving",night:["#160d1c","#4a2430","#b05a2a"],day:["#8fb0c8","#e8c48e","#f6dcae"],hills:["#94601f","#754816"],trim:{kind:"pennants",colors:["#b5521b","#e0a030","#7a3b16"]},stand:["\u{1F33D}","\u{1F983}","\u{1F967}","\u{1F33E}"],effect:"leaves"},hanukkah:{label:"Hanukkah",night:["#050a26","#102a6b","#3c62b0"],day:["#7fa6cc","#b4cde4","#eaf2f9"],hills:Le,trim:{kind:"pennants",colors:["#2f6fdf","#ffffff","#c9d3e4"]},stand:["\u2728","\u{1F54E}","\u2728"]},diwali:{label:"Diwali",night:["#120722","#4a1450","#b0501e"],day:D,hills:["#6d2a4a","#521d38"],trim:{kind:"bulbs",colors:["#ffb52e","#ff7a2e","#ffd75e"]},stand:["\u{1FA94}","\u{1FA94}","\u{1FA94}","\u{1FA94}"],effect:"fireworks"},lunar:{label:"Lunar New Year",night:["#1c0408","#6b0f18","#c2401e"],day:["#d8584a","#f0a07a","#fce0b0"],hills:["#7a1a1c","#5c1214"],trim:{kind:"pennants",colors:["#e02a2a","#ffcf3f"]},fly:["\u{1F409}"],stand:["\u{1F3EE}","\u{1F9E7}","\u{1F3EE}"],effect:"fireworks"},pride:{label:"Pride",night:ce,day:D,hills:Te,trim:{kind:"pennants",colors:["#e40303","#ff8c00","#ffed00","#008026","#2a5fd0","#8a2f96"]},fly:["\u{1F388}","\u{1F388}"],stand:["\u{1F308}","\u{1F496}","\u{1F308}"],effect:"confetti"},earth:{label:"Earth Day",night:ce,day:D,hills:["#2f8f4a","#24733a"],fly:["\u{1F426}","\u{1F98B}"],stand:["\u{1F333}","\u{1F30D}","\u{1F333}"]},family:{label:"Mother's and Father's Day",night:["#1a1030","#5c3a70","#e08a90"],day:D,hills:["#5aa04c","#46853b"],fly:["\u{1F98B}"],stand:["\u{1F490}","\u{1F49D}","\u{1F490}"],effect:"hearts"}},Ce={auto:"Match tonight",...Object.fromEntries(Object.entries(le).map(([a,n])=>[a,n.label]))},Oe={"Christmas Eve":"christmas","Christmas Day":"christmas","Advent / Christmas Season":"christmas","St. Nicholas Day":"christmas","Boxing Day":"christmas","St. Stephen's Day / Boxing Day":"christmas","New Year's Eve":"newyear","New Year's Day":"newyear","Valentine's Day":"valentine","Mardi Gras / Fat Tuesday":"mardigras","Carnival / Mardi Gras":"mardigras","St. Patrick's Day":"stpatrick","St. Patrick's Day (Ireland)":"stpatrick","Easter Sunday":"easter","Easter Monday":"easter","Independence Day":"july4","Canada Day":"canada",Halloween:"halloween","D\xEDa de Muertos":"muertos",Thanksgiving:"thanksgiving","Thanksgiving (Canada)":"thanksgiving",Hanukkah:"hanukkah",Diwali:"diwali","Lunar New Year":"lunar","Pride Month":"pride","Earth Day":"earth","Mother's Day":"family","Father's Day":"family"};function ba(a,n){let e=["winter","spring","summer","fall"],t=Math.floor((a.getMonth()+1)%12/3);return e[(t+((n??1)<0?2:0))%4]}function bt(a,n,e,t,r){let i=(l,p)=>l!==null&&Object.keys(p).includes(l),o=i(a,le)?a:i(n,Oe)?Oe[n]:ba(t,r),s=!i(a,le)&&!e&&n!==null&&!i(n,Oe);return{name:o,scene:le[o],quiet:s}}var va=c`<svg class="flag" viewBox="0 0 60 64" aria-hidden="true">
  <rect x="2" y="0" width="3" height="64" rx="1.5" fill="#c9ced8"></rect>
  ${Array.from({length:13},(a,n)=>f`<rect x="5" y=${2+n*2.2} width="52" height="2.3" fill=${n%2?"#fff":"#c8232c"}></rect>`)}
  <rect x="5" y="2" width="22" height="15.4" fill="#1f3f94"></rect>
  ${Array.from({length:20},(a,n)=>f`<circle cx=${8+n%5*4} cy=${4.6+Math.floor(n/5)*3.4} r="0.9" fill="#fff"></circle>`)}
</svg>`;function vt(a,n,e){let[t,r,i]=e?a.day:a.night,o=n?void 0:a.trim;return c`<div class="scene" aria-hidden="true" style="background: linear-gradient(${t}, ${r} 45%, ${i} 78%)">
    ${e?c`<div class="sun"></div>`:c`<div class="moon"></div>`}
    <svg class="hills" viewBox="0 0 1000 200" preserveAspectRatio="none">
      <path d="M0 90 Q170 20 360 80 T720 70 T1000 60 V200 H0Z" fill=${a.hills[0]}></path>
      <path d="M0 130 Q250 80 520 125 T1000 110 V200 H0Z" fill=${a.hills[1]}></path>
    </svg>
    ${o?c`<div class="trim ${o.kind}">
          ${Array.from({length:o.kind==="fans"?9:26},(s,l)=>o.kind==="fans"?c`<span style="--a: ${o.colors[0]}; --b: ${o.colors[1]}; --c: ${o.colors[2]}"></span>`:c`<span style="color: ${o.colors[l%o.colors.length]}"></span>`)}
        </div>`:d}
    ${n?d:(a.fly??[]).map((s,l)=>c`<i class="fly" style="top: ${[10,14,7][l%3]}%; --at: ${28+l*17}%; animation-duration: ${24+l*7}s; animation-delay: -${l*11+5}s"><b>${s}</b></i>`)}
    ${n||!a.stand?d:c`<div class="stand">${a.stand.map(s=>c`<span>${s==="flag"?va:s}</span>`)}</div>`}
  </div>`}var xt=_`
  .scene {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .scene .hills {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 34%;
  }

  .scene .moon,
  .scene .sun {
    position: absolute;
    top: 9%;
    left: 60%;
    width: calc(64 * var(--px));
    height: calc(64 * var(--px));
    border-radius: 50%;
    background: #f3f0dc;
    box-shadow: 0 0 calc(60 * var(--px)) rgba(243, 240, 220, 0.5);
  }

  .scene .sun {
    background: #ffe27a;
    box-shadow: 0 0 calc(90 * var(--px)) rgba(255, 226, 122, 0.8);
  }

  .scene .trim {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
  }

  .scene .trim span {
    flex: 1;
  }

  .scene .pennants span {
    height: calc(30 * var(--px));
    background: currentColor;
    clip-path: polygon(6% 0, 94% 0, 50% 100%);
  }

  .scene .bulbs {
    border-top: calc(3 * var(--px)) solid #14301f;
  }

  .scene .bulbs span {
    display: grid;
    place-items: center;
  }

  .scene .bulbs span::before {
    content: "";
    width: calc(12 * var(--px));
    height: calc(18 * var(--px));
    background: currentColor;
    border-radius: 40% 40% 50% 50%;
    box-shadow: 0 0 calc(16 * var(--px)) currentColor;
  }

  .scene .fans span {
    aspect-ratio: 2 / 1;
    background: radial-gradient(circle at 50% 0, var(--a) 0 32%, var(--b) 33% 50%, var(--c) 51% 70%, transparent 71%);
  }

  .scene .fly {
    position: absolute;
    left: 0;
    width: 100%;
    font-size: max(12px, calc(46 * var(--px)));
    font-style: normal;
    line-height: 1;
    white-space: nowrap;
    transform: translateX(var(--at));
  }

  .scene .fly b {
    display: inline-block;
    font-weight: 400;
  }

  .moving .scene .fly {
    animation: scene-cross linear infinite;
  }

  .moving .scene .fly b {
    animation: scene-bob 3.6s ease-in-out infinite alternate;
  }

  @keyframes scene-cross {
    from {
      transform: translateX(104%);
    }
    to {
      transform: translateX(-24%);
    }
  }

  @keyframes scene-bob {
    from {
      transform: translateY(calc(-12 * var(--px))) rotate(-4deg);
    }
    to {
      transform: translateY(calc(14 * var(--px))) rotate(5deg);
    }
  }

  .scene .stand {
    position: absolute;
    left: calc(300 * var(--px));
    right: calc(300 * var(--px));
    bottom: calc(14 * var(--px));
    display: flex;
    align-items: flex-end;
    justify-content: space-evenly;
    font-size: max(12px, calc(54 * var(--px)));
    line-height: 1;
  }

  .scene .flag {
    display: block;
    height: calc(86 * var(--px));
  }

  .hud:not(.wide) .scene .stand {
    display: none;
  }
`;var wt={classic:"Classic",hud:"Sci-Fi HUD",retro:"Retro 8-bit",clock:"Big clock",holiday:"Holidays and seasons",globe:"Snow globe",glass:"Frosted glass",liquid:"Liquid glass",starship:"Starship panel",visor:"Armor visor",synthwave:"Neon synthwave",terminal:"Green terminal",desktop:"Retro desktop",blueprint:"Blueprint",wood:"Wooden",eink:"E-ink",anime:"Painted anime",twilight:"Anime twilight",manga:"Manga page",backyard:"Cartoon backyard",oldtime:"Old-time cartoon",island:"Island adventure",robot:"Giant robot",heroes:"Hero team"},yt={auto:"Follow this device's setting",on:"Always move",off:"Hold still"},kt={off:"None",auto:"Match the holiday",snow:"Snow",fireworks:"Fireworks",hearts:"Hearts",bats:"Bats",leaves:"Falling leaves",clovers:"Clovers",confetti:"Confetti in tonight's colors"},$t={house:"The house",countdown:"Countdown to lights off",lights:"List of lights",next:"What's next",colors:"Tonight's color chips",glow:"Glowing background",emergency:"Emergency Mode button"},xa={look:"The style's own",tonight:"Tonight's color","#7fe9ff":"Ice blue","#6ee7a0":"Green","#ffc861":"Amber","#ff9d6e":"Orange","#ff8d8d":"Red","#ff9ad5":"Pink","#c3a6ff":"Purple",custom:"My own color (pick it below)"},_t=/^#[0-9a-f]{6}$/i;function de(a,n,e,t){if(n==null||n==="")return t;if(typeof n=="string"&&Object.keys(e).includes(n))return n;throw new Error(`"${a}" must be one of: ${Object.keys(e).join(", ")}.`)}function wa(a){return!Array.isArray(a)||a.length!==3||!a.every(n=>Number.isInteger(n)&&n>=0&&n<=255)?"look":`#${a.map(n=>n.toString(16).padStart(2,"0")).join("")}`}function He(a){let n=Array.isArray(a.hide)?a.hide:[],e=de("look",a.look,wt,"classic");return{look:e,motion:de("motion",a.motion,yt,"auto"),effect:de("effect",a.effect,kt,e==="holiday"?"auto":"off"),backdrop:de("backdrop",a.backdrop??a.scene,Ce,"auto"),size:Math.min(200,Math.max(60,Number(a.size)||100)),houseSize:Math.min(200,Math.max(50,Number(a.house_size)||100)),lightGlow:Math.min(200,Math.max(0,Number(a.light_glow??100)||0)),flip:a.flip===!0,sway:a.sway!==!1,dim:a.dim!==!1,accent:a.accent==="custom"?wa(a.accent_color):a.accent==="tonight"||typeof a.accent=="string"&&_t.test(a.accent)?a.accent:"look",hide:new Set(n.filter(t=>typeof t=="string"&&Object.keys($t).includes(t)))}}function Mt(a,n){let e=a==="tonight"?n[0]:a;if(!e||!_t.test(e))return null;let t=[1,3,5].map(o=>parseInt(e.slice(o,o+2),16)),r=o=>o/255<=.03928?o/255/12.92:((o/255+.055)/1.055)**2.4,i=()=>.2126*r(t[0])+.7152*r(t[1])+.0722*r(t[2]);for(let o=0;o<12&&i()<.3;o++)t=t.map(s=>Math.round(s+(255-s)*.15));return`#${t.map(o=>o.toString(16).padStart(2,"0")).join("")}`}var ze=a=>Object.entries(a).map(([n,e])=>({value:n,label:e})),pe=(a,n)=>({name:a,selector:{select:{mode:"dropdown",options:ze(n)}}}),Et={look:"Style",accent:"Accent color",accent_color:"My own accent color",effect:"Holiday effect",backdrop:"Backdrop (Holidays and seasons style only)",size:"Size of the words and buttons",house_size:"Size of the 3D house",light_glow:"Glow from the lights",still:"Lock the house in place (no turning or swaying)",hide:"Hide these (Force White always stays)",flip:"Swap the left and right sides",motion:"Movement",sway:"Sway the 3D house",dim:"Dim the screen after the lights go off"},St={accent_color:"Only used when Accent color is set to My own color.",effect:"Match the holiday plays tonight's own, like fireworks on July 4. Shows behind the house, and only while Movement is on.",backdrop:"Match tonight changes with the holiday and the season. Or keep one all year. Your real lights don't change.",house_size:"It fills the screen by itself. This makes it bigger or smaller.",light_glow:"How strongly your lights shine onto the 3D house. 0% turns it off, which is easier on a slow tablet.",size:"Everything fits the screen by itself. Above 100% it may need scrolling.",still:"Unlocked, drag the house to turn it, and double-tap it to fit it back in view.",motion:"Turns all movement on or off. It rests while the screen is dimmed. Hold still is easier on a slow tablet.",sway:"Turns it gently from side to side while Movement is on, in every style but E-ink."},Ae=(a,n,e,t)=>({name:a,default:100,selector:{number:{min:n,max:e,step:t,mode:"slider",unit_of_measurement:"%"}}}),Ie=(a,n=!1)=>({name:a,...n?{default:!0}:{},selector:{boolean:{}}}),J=(a,n,e)=>({type:"expandable",name:"",title:a,icon:n,flatten:!0,schema:e}),ya={name:"look",selector:{select:{mode:"box",box_max_columns:2,options:ze(wt).map(a=>({...a,image:new URL(`./looks/${a.value}.webp`,import.meta.url).href}))}}};function Tt(a){return[J("Style","mdi:palette-swatch-outline",[ya]),J("Colors and effects","mdi:creation-outline",[pe("accent",xa),{name:"accent_color",selector:{color_rgb:{}}},pe("backdrop",Ce),pe("effect",kt)]),J("House","mdi:home-outline",[...a,Ae("house_size",50,200,5),Ae("light_glow",0,200,10)]),J("Size and what's on the screen","mdi:view-dashboard-outline",[Ae("size",60,200,5),{name:"hide",selector:{select:{mode:"list",multiple:!0,options:ze($t)}}},Ie("flip")]),J("Movement and dimming","mdi:motion-outline",[pe("motion",yt),Ie("sway",!0),Ie("dim",!0)])]}var Lt="chromacal-effect-favorites",ka=1,$a=new Set(["none","off","solid"]);function Ne(a,n){let e=a?.states[n]?.attributes.effect_list;return Array.isArray(e)?e.filter(t=>typeof t=="string"&&!$a.has(t.toLowerCase())):[]}var T=class extends re{constructor(){super(...arguments);this.eventName="";this.lights=[];this.saved={};this._entity="";this._filter="";this._error="";this._draft={};this._favorites=_a()}get _light(){return this.lights.find(e=>e.entity===this._entity)??this.lights[0]}_choice(e){return e in this._draft?this._draft[e]:this.saved[e]??null}_close(){this.dispatchEvent(new CustomEvent("close"))}async _call(e,t){this._error="";try{return await this.hass.callService("chromacal",e,t),!0}catch(r){return this._error=r?.message??String(r),!1}}async _save(){for(let[e,t]of Object.entries(this._draft)){if(t===(this.saved[e]??null))continue;let r={event_name:this.eventName,light_entity:e};if(t!==null&&(r.effect=t),!await this._call("set_event_effect",r))return}this._close()}async _remove(e){let t={event_name:this.eventName,light_entity:e};await this._call("set_event_effect",t)&&this._close()}_toggleFavorite(e){this._favorites=this._favorites.includes(e)?this._favorites.filter(t=>t!==e):[...this._favorites,e];try{localStorage.setItem(Lt,JSON.stringify(this._favorites))}catch{}}render(){let e=this._light;if(!e)return d;let t=this._choice(e.entity),r=Ne(this.hass,e.entity),i=this._filter.trim().toLowerCase(),o=r.filter(h=>h.toLowerCase().includes(i)),s=[...o.filter(h=>this._favorites.includes(h)),...o.filter(h=>!this._favorites.includes(h))],l=t!==null&&!r.includes(t),p=h=>this._draft={...this._draft,[e.entity]:h};return c`
      <div class="overlay" @click=${this._close}>
        <div
          class="dialog"
          role="dialog"
          aria-label="Light effect"
          @click=${h=>h.stopPropagation()}
          @keydown=${h=>h.key==="Escape"&&this._close()}
        >
          <h3>Light effect</h3>
          <p class="muted">${this.eventName}: run one of the light's own effects instead of the colors.</p>

          ${this.lights.length>1?c`<label>Light
                <select
                  @change=${h=>{this._entity=h.target.value,this._filter=""}}
                >
                  ${this.lights.map(h=>c`<option value=${h.entity} ?selected=${h===e}>${h.name}</option>`)}
                </select>
              </label>`:c`<p class="light">${e.name}</p>`}

          ${this.saved[e.entity]?c`<div class="saved">
                <span>✨ Now set to <strong>${this.saved[e.entity]}</strong></span>
                <button @click=${()=>this._remove(e.entity)}>Remove effect</button>
              </div>`:d}
          ${l?c`<p class="note" role="status">
                “${t}” isn't on this light right now, so the event's colors will show instead.
              </p>`:d}
          <input
            type="search"
            placeholder="Search ${r.length} effects…"
            aria-label="Search effects"
            .value=${this._filter}
            @input=${h=>this._filter=h.target.value}
          />

          <div class="list" role="radiogroup" aria-label="Effect">
            <button class="row colors" role="radio" aria-checked=${t===null} @click=${()=>p(null)}>
              🎨 Use the event's colors
            </button>
            ${s.map(h=>{let g=this._favorites.includes(h);return c`<div class="item">
                <button class="row" role="radio" aria-checked=${t===h} @click=${()=>p(h)}>
                  ${h}
                </button>
                <button
                  class="star ${g?"on":""}"
                  aria-pressed=${g}
                  aria-label="Favorite ${h}"
                  title=${g?"Remove from favorites":"Keep at the top"}
                  @click=${()=>this._toggleFavorite(h)}
                >
                  ${g?"\u2605":"\u2606"}
                </button>
              </div>`})}
            ${s.length===0?c`<p class="muted">No effects match.</p>`:d}
          </div>

          ${this._error?c`<p class="error" role="alert">${this._error}</p>`:d}

          <div class="actions">
            ${e.trying?c`<button @click=${()=>this._call("resume_light",{light_entity:e.entity})}>
                  ⏹️ Stop
                </button>`:c`<button
                  ?disabled=${t===null||l}
                  title="Plays it on the light for a minute, then goes back to the schedule"
                  @click=${()=>this._call("play_effect",{light_entity:e.entity,effect:t,duration_minutes:ka})}
                >
                  ▶️ Try it (1 min)
                </button>`}
            <span class="right">
              <button @click=${this._close}>Close</button>
              <button class="primary" @click=${this._save}>Save</button>
            </span>
          </div>
        </div>
      </div>
    `}};T.styles=_`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .dialog {
      background: var(--cc-bg);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius);
      padding: 20px;
      box-sizing: border-box;
      width: min(460px, 94vw);
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    h3,
    p {
      margin: 0;
    }
    .muted {
      color: var(--cc-muted);
    }
    .light {
      font-weight: 600;
    }
    .error {
      color: var(--cc-red);
    }
    .note {
      border-left: 3px solid var(--cc-accent);
      padding-left: 10px;
    }
    .saved {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      overflow-wrap: anywhere;
    }
    .saved button {
      flex: none;
    }
    label {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    button,
    input,
    select {
      background: var(--cc-s1);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius);
      padding: 10px 12px;
      font: inherit;
      font-size: 14px;
      min-width: 0;
    }
    select {
      flex: 1;
    }
    button {
      cursor: pointer;
    }
    button:hover:not(:disabled) {
      border-color: var(--cc-accent);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .list {
      overflow-y: auto;
      min-height: 120px;
      flex: 1 1 320px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .item {
      display: flex;
      gap: 4px;
    }
    .row {
      flex: 1;
      text-align: left;
      overflow-wrap: anywhere;
    }
    .colors {
      flex: none;
    }
    .row[aria-checked="true"] {
      border-color: var(--cc-accent);
      box-shadow: inset 4px 0 0 var(--cc-accent);
      font-weight: 600;
    }
    .star {
      width: 44px;
      color: var(--cc-muted);
    }
    .star.on {
      color: var(--cc-accent);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 10px;
    }
    .right {
      display: flex;
      gap: 10px;
      margin-left: auto;
    }
    .primary {
      background: var(--cc-accent);
      color: var(--cc-on-accent, var(--cc-s1));
      border-color: var(--cc-accent);
    }
  `,m([C({attribute:!1})],T.prototype,"hass",2),m([C()],T.prototype,"eventName",2),m([C({attribute:!1})],T.prototype,"lights",2),m([C({attribute:!1})],T.prototype,"saved",2),m([w()],T.prototype,"_entity",2),m([w()],T.prototype,"_filter",2),m([w()],T.prototype,"_error",2),m([w()],T.prototype,"_draft",2),m([w()],T.prototype,"_favorites",2),T=m([W("chromacal-effect-picker")],T);function _a(){try{let a=JSON.parse(localStorage.getItem(Lt)??"[]");return Array.isArray(a)?a.filter(n=>typeof n=="string"):[]}catch{return[]}}var Ot=2e4;function he(a,n){if(a.sunsetHour===null||a.scheduleEndTime===null)return!1;let e=A(a,n),t=[a.sunsetHour*60,...a.segments.map(r=>v(r.startTime))];return e<Math.min(...t)||e>=v(a.scheduleEndTime)}function Ct(a,n,e){let t=[],r=o=>a.states[o]?.state,i=o=>{let s=a.states[o]?.attributes.friendly_name;return typeof s=="string"&&s?s:o};for(let o of n){let s=o.lightEntity,l=o.overrideSource==="force_white";if(l&&he(o,e)&&t.push({id:`white:${s}`,text:`Force White is still on for ${o.lightName}.`,stopWhite:s}),r(s)==="unavailable"){t.push({id:`gone:${s}`,text:`${o.lightName} isn't answering. Check its power and signal.`});continue}let p=Q(a,s);for(let h of p.filter(g=>r(g)==="unavailable"))t.push({id:`gone:${h}`,text:`${i(h)} (in ${o.lightName}) isn't answering. Check its power and signal.`});if(l)for(let h of p.filter(g=>r(g)==="off"))t.push({id:`missed:${h}`,text:`${i(h)} is off, but Force White is on. Press Force White again.`,settle:!0});o.verifyResult==="failed"&&t.push({id:`failed:${s}`,text:`${o.lightName} didn't do what ChromaCal told it to. Check its power and signal.`})}return t}var At=_`
  :host {
    --cc-bg: var(--primary-background-color, #fafafa);
    --cc-s1: var(--card-background-color, #fff);
    --cc-s2: var(--secondary-background-color, var(--divider-color, #eee));
    --cc-border: var(--divider-color, #e0e0e0);
    --cc-accent: var(--primary-color, #03a9f4);
    --cc-accent2: var(--accent-color, var(--primary-color, #ff9800));
    --cc-green: var(--success-color, #4caf50);
    --cc-red: var(--error-color, #db4437);
    --cc-text: var(--primary-text-color, #212121);
    --cc-muted: var(--secondary-text-color, #727272);
    --cc-font: inherit;
    --cc-radius: var(--ha-card-border-radius, 12px);
  }
`,G=["native","daylight","twilight","scifi","mono"],De={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},It=_`
  :host([data-theme="daylight"]) {
    --cc-bg: #f0f2f8;
    --cc-s1: #ffffff;
    --cc-s2: #e8ecf5;
    --cc-border: #c8d0e4;
    --cc-accent: #1d4ed8;
    --cc-accent2: #b45309;
    --cc-green: #15803d;
    --cc-red: #b91c1c;
    --cc-text: #0f172a;
    --cc-muted: #64748b;
    --cc-font: "Orbitron", monospace;
  }

  :host([data-theme="twilight"]) {
    --cc-bg: #11111b;
    --cc-s1: #1e1e2e;
    --cc-s2: #313244;
    --cc-border: #585b70;
    --cc-accent: #89dceb;
    --cc-accent2: #f9e2af;
    --cc-green: #a6e3a1;
    --cc-red: #f38ba8;
    --cc-text: #cdd6f4;
    --cc-muted: #7f849c;
    --cc-font: "Orbitron", monospace;
  }

  :host([data-theme="scifi"]) {
    --cc-bg: #060810;
    --cc-s1: #0e1b2e;
    --cc-s2: #132338;
    --cc-border: #1f3758;
    --cc-accent: #00c8e8;
    --cc-accent2: #f59e0b;
    --cc-green: #22c55e;
    --cc-red: #f43f5e;
    --cc-text: #d6e4f0;
    --cc-muted: #516882;
    --cc-font: "Orbitron", monospace;
  }

  :host([data-theme="mono"]) {
    --cc-bg: #000000;
    --cc-s1: #111111;
    --cc-s2: #1c1c1c;
    --cc-border: #383838;
    --cc-accent: #ffffff;
    --cc-accent2: #ffd43b;
    --cc-green: #6bcf7f;
    --cc-red: #ff6b6b;
    --cc-text: #ffffff;
    --cc-muted: #aaaaaa;
    --cc-font: "Orbitron", monospace;
  }
`;var zt="chromacal_layout",Ma=["upcoming","house"],ee={main:["lights","upcoming","house"],side:["skips","controls","manage"]},Nt={lights:"Lights",upcoming:"Upcoming Events",house:"House View",skips:"Tonight's Skips",controls:"Controls",manage:"Manage Skips"},te={blue:"#2f7fe0",teal:"#12908c",green:"#2e9348",amber:"#b07400",orange:"#d3602a",red:"#d9484b",pink:"#cf489c",purple:"#8a62d9"};function ue(a){return a!=="lights"}function Re(a=!1){return{theme:null,accent:null,open:{upcoming:!0,house:a},order:{main:[...ee.main],side:[...ee.side]},hidden:[]}}var Dt=[{id:"everything",name:"Everything",about:"All sections, lights on top",layout:{open:{upcoming:!0,house:!1},order:{main:["lights","upcoming","house"],side:["skips","controls","manage"]},hidden:[]}},{id:"house",name:"House first",about:"Your glowing house on top",layout:{open:{upcoming:!0,house:!0},order:{main:["house","lights","upcoming"],side:["controls","skips","manage"]},hidden:[]}},{id:"planner",name:"Planner",about:"Upcoming holidays and skips first",layout:{open:{upcoming:!0,house:!1},order:{main:["upcoming","lights","house"],side:["skips","manage","controls"]},hidden:["house"]}},{id:"simple",name:"Simple",about:"Just the lights and controls",layout:{open:{upcoming:!0,house:!1},order:{main:["lights","upcoming","house"],side:["controls","skips","manage"]},hidden:["upcoming","house","skips","manage"]}}];function Rt(a,n){return{...a,open:{...n.open},order:{main:[...n.order.main],side:[...n.order.side]},hidden:[...n.hidden]}}function Ft(a,n){let e=(t,r)=>t.length===r.length&&t.every((i,o)=>i===r[o]);return e(a.order.main,n.order.main)&&e(a.order.side,n.order.side)&&e([...a.hidden].sort(),[...n.hidden].sort())}function Ht(a,n){let e=ee[n],t=Array.isArray(a)?e.filter(r=>a.includes(r)):[];return t.sort((r,i)=>a.indexOf(r)-a.indexOf(i)),[...t,...e.filter(r=>!t.includes(r))]}function Pt(a,n){if(typeof a!="object"||a===null)return n;let{theme:e,accent:t,open:r,order:i,hidden:o}=a,s={...n,open:{...n.open}};if(s.theme=G.find(l=>l===e)??null,s.accent=Object.keys(te).find(l=>l===t)??null,typeof r=="object"&&r!==null)for(let l of Ma){let p=r[l];typeof p=="boolean"&&(s.open[l]=p)}if(typeof i=="object"&&i!==null){let{main:l,side:p}=i;s.order={main:Ht(l,"main"),side:Ht(p,"side")}}return Array.isArray(o)&&(s.hidden=[...ee.main,...ee.side].filter(l=>ue(l)&&o.includes(l))),s}function Wt(a,n,e,t,r){let i=r[r.indexOf(e)+(t==="up"?-1:1)];if(!i)return a;let o=a.order[n].filter(s=>s!==e);return o.splice(o.indexOf(i)+(t==="up"?0:1),0,e),{...a,order:{...a.order,[n]:o}}}function Vt(a,n){if(!ue(n))return a;let e=a.hidden.includes(n)?a.hidden.filter(t=>t!==n):[...a.hidden,n];return{...a,hidden:e}}async function Bt(a){if(!a.callWS)return null;try{return(await a.callWS({type:"frontend/get_user_data",key:zt}))?.value??null}catch{return null}}async function Fe(a,n){if(a.callWS)try{await a.callWS({type:"frontend/set_user_data",key:zt,value:n})}catch{}}var Ut="chromacal-panel-theme-preset",Kt="chromacal-hidden-alerts",Pe="chromacal-house-view-open",Ea=5,Sa={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},We=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],jt=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],qt=0,Gt=["January","February","March","April","May","June","July","August","September","October","November","December"],Ta={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},La=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],Qt={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function Zt(a,n){let e=a.replace("#",""),t=parseInt(e,16),r=t>>16&255,i=t>>8&255,o=t&255;return`rgba(${r}, ${i}, ${o}, ${n})`}function Oa(a){return`#${a.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}`}var x=class extends re{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(Pe)==="1";this._houseViewLoadFailed=!1;this._layout=Re(this._houseViewOpen);this._layoutRequested=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._effectEvent=null;this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText="";this._hiddenAlerts=Aa();this._alertSeen=new Map;this._customizing=!1;this._movingLight=null;this._expandedLights=[]}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(Ut);e&&G.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._isPanel&&(this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:X()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:X()})},1e3))}get _isPanel(){return!0}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}get _usesSavedLayout(){return!0}willUpdate(e){super.willUpdate(e),this.hass&&!this._layoutRequested&&this._usesSavedLayout&&(this._layoutRequested=!0,Bt(this.hass).then(t=>{t!==null&&(this._layout=Pt(t,this._layout),this._followLayout())}))}_followLayout(){let{open:e,theme:t,accent:r}=this._layout;e.house!==this._houseViewOpen&&(this._houseViewOpen=e.house,localStorage.setItem(Pe,e.house?"1":"0"),e.house&&this._loadHouseView()),t&&t!==this._themePreset&&(this._themePreset=t,localStorage.setItem(Ut,t),this._applyThemeAttribute()),r?(this.style.setProperty("--cc-accent",te[r]),this.style.setProperty("--cc-on-accent","#fff")):(this.style.removeProperty("--cc-accent"),this.style.removeProperty("--cc-on-accent"))}_setSectionOpen(e,t){this._layout.open[e]!==t&&(this._layout={...this._layout,open:{...this._layout.open,[e]:t}},Fe(this.hass,this._layout))}_timelineGapPct(e){let r=this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"] .timeline`)?.clientWidth??0;return r>0?Math.min(30,Math.max(2,64/r*100)):9}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){this._setLayout({...this._layout,theme:e.target.value})}_callService(e,t,r){r&&this.hass.callService(e,t,{entity_id:r})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;t!==this._houseViewOpen&&(this._houseViewOpen=t,localStorage.setItem(Pe,t?"1":"0"),this._setSectionOpen("house",t),t&&this._loadHouseView())}_loadHouseView(){import("./house-view-F3FEATKF.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let r=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:r}}_onForceWhiteHoldChange(e,t){let r=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:r}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??We[1].value,r=this._forceWhiteHold[e]??qt;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:r})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:r}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:r}),this._closeQuickColorOverride()}render(){if(!this.hass)return d;Y(K(this.hass.locale));let e=P(this.hass);return c`
      <div class="root ${this.narrow?"narrow":""}">
        <div class="hero">
          <h1 class="hero-brand">
            <img class="hero-logo" src="/chromacal_static/brand/icon.png" alt="" />
            <span class="logo-c" style="color:#2563EB">C</span
            ><span class="logo-c" style="color:#CC2200">H</span
            ><span class="logo-c" style="color:#D4750A">R</span
            ><span class="logo-c" style="color:#2ECC71">O</span
            ><span class="logo-c" style="color:#CC44FF">M</span
            ><span class="logo-c" style="color:#007E88">A</span
            ><span class="logo-c" style="color:#E8B84B">C</span
            ><span class="logo-c" style="color:#CC3377">A</span
            ><span class="logo-c" style="color:#00C8E8">L</span>
          </h1>
          <div class="hero-line1">The whole world celebrates with light.</div>
          <div class="hero-line2">Now you can too.</div>
        </div>

        <header>
          <div class="header-group everyday">
            <button
              class="control-btn"
              ?disabled=${!e.globals.catchUpEntityId}
              @click=${()=>this._pressButton(e.globals.catchUpEntityId)}
            >
              Catch Up / Sync
            </button>
            <button
              class="control-btn"
              ?disabled=${!e.globals.stopEntityId}
              @click=${()=>this._pressButton(e.globals.stopEntityId)}
            >
              Stop
            </button>
            <button
              class="emergency-toggle ${e.globals.emergencyOn?"active":""}"
              ?disabled=${!e.globals.emergencyEntityId}
              @click=${()=>this._toggleSwitch(e.globals.emergencyEntityId,e.globals.emergencyOn)}
              title="Emergency Mode: flashes an alert pattern until you turn it off"
            >
              Emergency Mode ${e.globals.emergencyOn?"(Active)":""}
            </button>
          </div>
          <div class="header-group setup">
            ${this._isAdmin?c`<a
                  class="settings-link"
                  href="/config/integrations/integration/chromacal"
                  title="Manage lights, categories, and region in Settings"
                >
                  Manage Lights &amp; Categories
                </a>`:d}
            <button
              class="settings-link"
              aria-pressed=${this._customizing?"true":"false"}
              @click=${()=>this._customizing=!this._customizing}
            >
              Customize Layout
            </button>
            <label class="theme-picker">
              <span class="visually-hidden">Panel theme</span>
              <select @change=${this._onThemeChange} .value=${this._themePreset}>
                ${G.map(t=>c`<option value=${t} ?selected=${t===this._themePreset}>
                    ${De[t]}
                  </option>`)}
              </select>
            </label>
          </div>
        </header>

        ${this._customizing?c`<div class="customize-note" role="status">
              <span>
                Pick a layout and colors, then move or hide sections to suit you. This only changes your own view, and Force White
                always stays on the page.
              </span>
              <button class="control-btn" @click=${this._resetLayout}>Reset</button>
              <button class="control-btn control-btn-primary" @click=${()=>this._customizing=!1}>
                Done
              </button>
            </div>
            ${this._renderLooks()}`:d}

        ${this._renderAlerts(e)}

        <div class="page-grid ${this.narrow?"narrow":""}">
          <main class="main-col">${this._renderColumn("main",e)}</main>
          <aside class="side-col">${this._renderColumn("side",e)}</aside>
        </div>

        ${this._colorModalEvent?this._renderColorModal():d}
        ${this._effectEvent?this._renderEffectPicker(e):d}
        ${this._quickColorOverride?this._renderQuickColorOverrideModal():d}
        ${this._customDraft?this._renderCustomModal(e):d}

        <footer>
          <strong>Honor your heritage. Light your home.</strong> ·
          ChromaCal <span>v${this._panelVersion()}</span> ·
          <a href="https://github.com/TheRealApollyon/ChromaCal" target="_blank" rel="noopener">GitHub</a> ·
          <a href=${this._reportProblemUrl()} target="_blank" rel="noopener">Report a problem</a> ·
          <span>${this._clockText}</span>
        </footer>
      </div>
    `}_currentAlerts(e){let t=new Date,r=Ct(this.hass,e.lights,t.getHours()+t.getMinutes()/60),i=new Set(r.map(o=>o.id));for(let o of this._alertSeen.keys())i.has(o)||this._alertSeen.delete(o);return r.filter(o=>this._hiddenAlerts.includes(o.id)?!1:o.settle?(this._alertSeen.has(o.id)||this._alertSeen.set(o.id,t.getTime()),t.getTime()-this._alertSeen.get(o.id)>=Ot):!0)}_hideAlert(e){this._hiddenAlerts=[...this._hiddenAlerts,e];try{localStorage.setItem(Kt,JSON.stringify({day:new Date().toDateString(),ids:this._hiddenAlerts}))}catch{}}_renderAlerts(e){let t=this._currentAlerts(e);return t.length===0?d:c`<section class="alerts" role="status" aria-label="Needs attention">
      ${t.map(r=>c`<div class="alert-row">
          <span class="alert-text">⚠️ ${r.text}</span>
          ${r.stopWhite?c`<button class="move-btn" @click=${()=>this._resumeLight(r.stopWhite)}>Stop White</button>`:d}
          <button
            class="move-btn"
            title="Hide this on this screen until tomorrow"
            aria-label="Hide until tomorrow: ${r.text}"
            @click=${()=>this._hideAlert(r.id)}
          >
            ✕
          </button>
        </div>`)}
    </section>`}_renderBlock(e,t){switch(e){case"lights":return c`${this._renderLightSections(t)} ${this._renderNotes(t)}`;case"upcoming":return c`<details
          class="collapsible-section upcoming-section"
          ?open=${this._layout.open.upcoming}
          @toggle=${r=>this._setSectionOpen("upcoming",r.target.open)}
        >
          <summary>Upcoming Events</summary>
          ${this._isAdmin?c`<div class="upcoming-header">
                <button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>
              </div>`:d}
          ${this._renderCustomEventList(t)}
          ${t.upcomingEvents.length===0?c`<p class="muted">No events in the next 45 days for your selected categories.</p>`:c`<div class="upcoming-list">
                ${t.upcomingEvents.map(r=>this._renderUpcomingRow(r,t))}
              </div>`}
          ${this._renderNotesOffer(t)}
        </details>`;case"house":return c`<details
          class="collapsible-section house-view-section"
          ?open=${this._houseViewOpen}
          @toggle=${this._onHouseViewToggle}
        >
          <summary>House View</summary>
          ${this._houseViewOpen&&this._houseViewLoadFailed?c`<p class="house-view-reload">
                ChromaCal was updated since this page loaded. Reload the page (Ctrl+Shift+R) to
                open House View.
              </p>`:d}
          ${this._houseViewOpen&&!this._houseViewLoadFailed?c`<chromacal-house-view
                .hass=${this.hass}
                .model=${t.houseView}
                .lights=${t.lights}
              ></chromacal-house-view>`:d}
        </details>`;case"skips":return c`<section class="skip-section">
          <h2>Tonight's Skips</h2>
          ${t.tonightSkips.length===0?c`<p class="muted">Nothing skipped tonight.</p>`:c`<div class="chip-row">
                ${t.tonightSkips.map(r=>this._renderSkipChip(r))}
              </div>`}
        </section>`;case"controls":return c`<details
          class="collapsible-section"
          ?open=${this._controlsOpen}
          @toggle=${r=>this._controlsOpen=r.target.open}
        >
          <summary>Controls</summary>
          <div class="controls-bar">
            <button
              class="control-btn"
              ?disabled=${!t.globals.saluteEntityId}
              @click=${()=>this._pressButton(t.globals.saluteEntityId)}
            >
              ${t.globals.saluteRunning?"Cancel Salute":"21 Gun Salute"}
            </button>
          </div>
        </details>`;case"manage":return c`<details
        class="collapsible-section"
        ?open=${this._manageSkipsOpen}
        @toggle=${r=>this._manageSkipsOpen=r.target.open}
      >
        <summary>Manage Skips (${t.permanentSkips.length} events)</summary>
        <input
          type="search"
          placeholder="Filter events..."
          .value=${this._skipFilter}
          @input=${r=>this._skipFilter=r.target.value}
        />
        <div class="chip-row">
          ${t.permanentSkips.filter(r=>r.eventName.toLowerCase().includes(this._skipFilter.toLowerCase())).map(r=>this._renderSkipChip(r))}
        </div>
      </details>`}}_renderColumn(e,t){let r=this._layout.order[e].filter(o=>o!=="manage"||this._isAdmin),i=this._customizing?r:r.filter(o=>!this._layout.hidden.includes(o));return Ge(i,o=>o,o=>c`<div class="block">
        ${this._customizing?this._renderBlockBar(e,o,r):d}
        ${this._customizing&&o!=="lights"?d:this._renderBlock(o,t)}
      </div>`)}_renderBlockBar(e,t,r){let i=Nt[t],o=this._layout.hidden.includes(t),s=r.indexOf(t);return c`<div class="block-bar ${o?"off":""}" data-block=${t}>
      <span class="block-title">${i}${o?" (hidden)":""}</span>
      <button
        class="move-btn"
        data-dir="up"
        ?disabled=${s===0}
        aria-label="Move ${i} up"
        @click=${()=>this._moveBlock(e,t,"up",r)}
      >
        ▲
      </button>
      <button
        class="move-btn"
        data-dir="down"
        ?disabled=${s===r.length-1}
        aria-label="Move ${i} down"
        @click=${()=>this._moveBlock(e,t,"down",r)}
      >
        ▼
      </button>
      ${ue(t)?c`<button
            class="move-btn block-hide"
            aria-label="${o?"Show":"Hide"} ${i}"
            @click=${()=>this._setLayout(Vt(this._layout,t))}
          >
            ${o?"Show":"Hide"}
          </button>`:c`<span class="muted block-hide">Always shown</span>`}
    </div>`}_setLayout(e){this._layout=e,this._followLayout(),Fe(this.hass,e)}async _moveBlock(e,t,r,i){this._setLayout(Wt(this._layout,e,t,r,i)),await this.updateComplete;let o=[...this.renderRoot.querySelectorAll(`.block-bar[data-block="${t}"] [data-dir]`)].filter(s=>!s.disabled);(o.find(s=>s.dataset.dir===r)??o[0])?.focus()}_resetLayout(){let{order:e,hidden:t}=Re();this._setLayout({...this._layout,order:e,hidden:t,theme:"native",accent:null})}_renderLooks(){let e=this._layout;return c`<div class="looks">
      <h3>Start from a layout</h3>
      <div class="look-row">
        ${Dt.map(t=>c`<button
            class="look-btn"
            aria-pressed=${Ft(e,t.layout)?"true":"false"}
            @click=${()=>this._setLayout(Rt(this._layout,t.layout))}
          >
            <b>${t.name}</b><span>${t.about}</span>
          </button>`)}
      </div>
      <h3>Colors</h3>
      <div class="look-row">
        ${G.map(t=>c`<button
            class="look-btn"
            aria-pressed=${this._themePreset===t?"true":"false"}
            @click=${()=>this._setLayout({...this._layout,theme:t})}
          >
            <b>${De[t]}</b>
          </button>`)}
      </div>
      <h3>Accent color</h3>
      <div class="look-row">
        <button
          class="look-btn"
          aria-pressed=${e.accent===null?"true":"false"}
          @click=${()=>this._setLayout({...this._layout,accent:null})}
        >
          <b>From the theme</b>
        </button>
        ${Object.keys(te).map(t=>c`<button
            class="look-dot"
            style="background: ${te[t]}"
            title=${t}
            aria-label="${t} accent"
            aria-pressed=${e.accent===t?"true":"false"}
            @click=${()=>this._setLayout({...this._layout,accent:t})}
          >
            ${e.accent===t?"\u2713":""}
          </button>`)}
      </div>
    </div>`}_reportProblemUrl(){let e=new URLSearchParams({template:"bug_report.yml"}),t=this._panelVersion();t&&e.set("chromacal_version",t);let r=this.hass?.config?.version;return r&&e.set("ha_version",r),`https://github.com/TheRealApollyon/ChromaCal/issues/new?${e.toString()}`}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return c`
      <div class="modal-overlay" @click=${this._closeColorModal}>
        <div class="modal-dialog" @click=${r=>r.stopPropagation()}>
          <h3>Customize colors</h3>
          <p class="modal-event-name">${e}</p>

          ${this._renderColorEditor(t,this._colorModalPickerValue,r=>this._colorModalColors=r,r=>this._colorModalPickerValue=r)}

          <div class="modal-actions">
            <button class="control-btn" @click=${this._resetColorOverride}>Reset to default</button>
            <div class="modal-actions-right">
              <button class="control-btn" @click=${this._closeColorModal}>Cancel</button>
              <button
                class="control-btn control-btn-primary"
                ?disabled=${t.length===0}
                @click=${this._saveColorOverride}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    `}_effectLights(e,t){return t.lights.filter(r=>e.allLights||e.lights.includes(r.lightEntity)).filter(r=>e.effects[r.lightEntity]||Ne(this.hass,r.lightEntity).length>0).map(r=>({entity:r.lightEntity,name:r.lightName,trying:r.overrideSource==="color_override"}))}_renderEffectPicker(e){let t=e.upcomingEvents.find(r=>r.name===this._effectEvent);return t?c`<chromacal-effect-picker
      .hass=${this.hass}
      .eventName=${t.name}
      .lights=${this._effectLights(t,e)}
      .saved=${t.effects}
      @close=${()=>this._effectEvent=null}
    ></chromacal-effect-picker>`:d}_renderColorEditor(e,t,r,i){let o=(s,l)=>{let p=s+l;if(p<0||p>=e.length)return;let h=[...e];[h[s],h[p]]=[h[p],h[s]],r(h)};return c`
      <div class="modal-chip-row">
        ${e.length===0?c`<p class="muted">No colors yet. Add at least one below.</p>`:e.map((s,l)=>c`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${s}" title=${s}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===0}
                      @click=${()=>o(l,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>r(e.filter((p,h)=>h!==l))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===e.length-1}
                      @click=${()=>o(l,1)}
                      title="Move right"
                    >
                      ›
                    </button>
                  </div>
                </div>
              `)}
      </div>

      <div class="modal-add-row">
        <input
          type="color"
          .value=${t}
          @input=${s=>i(s.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=x.MAX_COLORS}
          @click=${()=>r([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,r=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:r,endMonth:t,endDay:r,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(r){this._customError=r?.message??String(r)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(s,l)=>`${Gt[s-1].slice(0,3)} ${l}`,r=t(e.startMonth,e.startDay),i=t(e.endMonth,e.endDay),o=r===i?r:`${r} \u2013 ${i}`;return e.repeat==="once"?`${o}, ${e.year}`:`${o} \xB7 yearly`}_renderLightsBadge(e,t,r){if(e)return d;let i=t.map(s=>r.lights.find(l=>l.lightEntity===s)?.lightName??s),o=i.length===0?"No lights":i.length===1?i[0]:`${i.length} lights`;return c`<span class="up-badge custom-badge" title=${i.join(", ")}>${o}</span>`}_renderCustomEventList(e){let t=e.customEvents;return c`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${r=>this._customListOpen=r.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?c`<p class="muted">No custom events yet.</p>`:c`<div class="custom-list">
              ${t.map(r=>c`
                  <div class="custom-row ${r.expired?"expired":""}">
                    <span class="up-icon">${Ta[r.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${r.name}</span>
                    <span class="custom-dates">${this._customDateSummary(r)}</span>
                    <span class="up-badge custom-badge">${Qt[r.mode]}</span>
                    ${this._renderLightsBadge(r.allLights,r.lights,e)}
                    <span class="up-chips">
                      ${r.colors.map(i=>c`<span class="up-chip" style="background:${i}"></span>`)}
                    </span>
                    ${this._isAdmin?c`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(r)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(r)}>
                            🗑
                          </button>`:d}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,r=(s,l)=>c`
      <select .value=${String(s)} @change=${p=>l(Number(p.target.value))}>
        ${Gt.map((p,h)=>c`<option value=${h+1} ?selected=${h+1===s}>${p}</option>`)}
      </select>
    `,i=(s,l)=>c`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(s)}
        @input=${p=>l(Number(p.target.value))}
      />
    `,o=(s,l,p)=>c`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===s}
          @change=${()=>this._updateDraft({mode:s})}
        />
        <span><strong>${l}</strong><br /><span class="muted">${p}</span></span>
      </label>
    `;return c`
      <div class="modal-overlay" @click=${this._closeCustomModal}>
        <div class="modal-dialog custom-modal" @click=${s=>s.stopPropagation()}>
          <h3>${t.id?"Edit custom event":"New custom event"}</h3>
          <p class="modal-event-name">Your own lighting event, on the dates and lights you choose.</p>

          <div class="ce-field">
            <label for="ce-name">Name</label>
            <input
              id="ce-name"
              type="text"
              maxlength="40"
              placeholder="Game Night"
              .value=${t.name}
              @input=${s=>this._updateDraft({name:s.target.value})}
            />
          </div>

          <div class="ce-field">
            <label for="ce-type">Type</label>
            <select
              id="ce-type"
              .value=${t.eventType}
              @change=${s=>this._updateDraft({eventType:s.target.value})}
            >
              ${La.map(s=>c`<option value=${s.value} ?selected=${s.value===t.eventType}>${s.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${x.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,s=>this._updateDraft({colors:s}),s=>this._updateDraft({pickerValue:s}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${r(t.startMonth,s=>this._updateDraft({startMonth:s}))}
              ${i(t.startDay,s=>this._updateDraft({startDay:s}))}
              <span class="muted">to</span>
              ${r(t.endMonth,s=>this._updateDraft({endMonth:s,endTouched:!0}))}
              ${i(t.endDay,s=>this._updateDraft({endDay:s,endTouched:!0}))}
            </div>
            <div class="ce-inline">
              <label class="ce-radio-inline">
                <input
                  type="radio"
                  name="ce-repeat"
                  .checked=${t.repeat==="yearly"}
                  @change=${()=>this._updateDraft({repeat:"yearly"})}
                />
                Repeats every year
              </label>
              <label class="ce-radio-inline">
                <input
                  type="radio"
                  name="ce-repeat"
                  .checked=${t.repeat==="once"}
                  @change=${()=>this._updateDraft({repeat:"once"})}
                />
                One time
              </label>
              ${t.repeat==="once"?c`<input
                    type="number"
                    class="ce-year"
                    min="2000"
                    max="2200"
                    .value=${String(t.year)}
                    @input=${s=>this._updateDraft({year:Number(s.target.value)})}
                  />`:d}
            </div>
          </div>

          <div class="ce-field">
            <label>Time</label>
            <div class="ce-inline">
              <span class="ce-time-lbl">Start</span>
              <select
                .value=${t.startTime===null?"sunset":"time"}
                @change=${s=>this._updateDraft({startTime:s.target.value==="sunset"?null:"19:00"})}
              >
                <option value="sunset" ?selected=${t.startTime===null}>At color start (sunset)</option>
                <option value="time" ?selected=${t.startTime!==null}>At a time</option>
              </select>
              ${t.startTime!==null?c`<input
                    type="time"
                    .value=${t.startTime}
                    @change=${s=>this._updateDraft({startTime:s.target.value||null})}
                  />`:d}
            </div>
            <div class="ce-inline">
              <span class="ce-time-lbl">End</span>
              <select
                .value=${t.endTime===null?"warm":"time"}
                @change=${s=>this._updateDraft({endTime:s.target.value==="warm"?null:"21:00"})}
              >
                <option value="warm" ?selected=${t.endTime===null}>At Warm White</option>
                <option value="time" ?selected=${t.endTime!==null}>At a time</option>
              </select>
              ${t.endTime!==null?c`<input
                    type="time"
                    .value=${t.endTime}
                    @change=${s=>this._updateDraft({endTime:s.target.value||null})}
                  />`:d}
            </div>
            <p class="ce-help">Can run past Warm White, never past Lights Off.</p>
          </div>

          <div class="ce-field">
            <label>Lights</label>
            <label class="ce-radio-inline">
              <input
                type="checkbox"
                .checked=${t.allLights}
                @change=${s=>this._updateDraft({allLights:s.target.checked})}
              />
              All lights
            </label>
            ${t.allLights?d:c`<div class="ce-light-list">
                  ${e.lights.map(s=>c`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(s.lightEntity)}
                        @change=${l=>{let p=l.target.checked,h=t.lights.filter(g=>g!==s.lightEntity);this._updateDraft({lights:p?[...h,s.lightEntity]:h})}}
                      />
                      ${s.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${o("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?c`<div class="ce-sub">
                  <span class="ce-time-lbl">Outside this event's time</span>
                  <select
                    .value=${t.overrideFill}
                    @change=${s=>this._updateDraft({overrideFill:s.target.value})}
                  >
                    <option value="warm" ?selected=${t.overrideFill==="warm"}>Warm white — nothing else runs tonight</option>
                    <option value="normal" ?selected=${t.overrideFill==="normal"}>
                      Normal schedule — tonight's events keep their usual times
                    </option>
                  </select>
                </div>`:d}
            ${o("with","Share the night","Your event runs in its time window; tonight's other events share the rest.")}
            ${o("fallback","Only on quiet nights","Runs only when nothing else is scheduled that night.")}
          </div>

          <div class="ce-field">
            <label for="ce-priority">Priority</label>
            <input
              id="ce-priority"
              type="number"
              min="1"
              max="10"
              class="ce-day"
              .value=${String(t.priority)}
              @input=${s=>this._updateDraft({priority:Number(s.target.value)})}
            />
            <p class="ce-help">Only matters when two of your custom events overlap. 1 wins.</p>
          </div>

          ${this._customError?c`<div class="ce-error" role="alert">${this._customError}</div>`:d}

          <div class="modal-actions">
            ${t.id?c`<button
                  class="control-btn"
                  @click=${async()=>{await this._deleteCustomEvent({id:t.id,name:t.name})&&this._closeCustomModal()}}
                >
                  Delete
                </button>`:c`<span></span>`}
            <div class="modal-actions-right">
              <button class="control-btn" @click=${this._closeCustomModal}>Cancel</button>
              <button
                class="control-btn control-btn-primary"
                ?disabled=${this._customSaving||t.colors.length===0||t.name.trim()===""}
                @click=${this._saveCustomEvent}
              >
                ${t.id?"Save":"Create"}
              </button>
            </div>
          </div>
        </div>
      </div>
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderNotes(e){let{notes:t}=e;return!t.enabled||t.notes.length===0?d:c`
      <section class="notes-card" aria-label="On this day">
        <div class="notes-header">
          <h2>On This Day</h2>
          ${this._isAdmin?c`<button
                class="link-btn"
                @click=${()=>this._toggleSwitch(t.switchEntityId,!0)}
                title="Stop showing daily notes"
              >
                Hide notes
              </button>`:d}
        </div>
        ${t.notes.map(r=>c`<div class="note">
            <div class="note-event"><span aria-hidden="true">${r.icon}</span> ${r.event}</div>
            <p class="note-text">${r.text}</p>
          </div>`)}
      </section>
    `}_renderNotesOffer(e){let{notes:t}=e;return t.enabled||!t.switchEntityId||!this._isAdmin?d:c`<button
      class="link-btn notes-offer"
      @click=${()=>this._toggleSwitch(t.switchEntityId,!1)}
    >
      📖 Show a short note about each holiday
    </button>`}_showingInstead(e,t){if(!e.isToday||e.permanentSkip?.isOn||e.tonightSkip?.isOn)return"";let r=t.lights.flatMap(i=>i.segments);return r.some(i=>i.name===e.name)?"":[...new Set(r.map(i=>i.name))].join(", ")}_renderUpcomingRow(e,t){let r=this._showingInstead(e,t),i=r!==""&&t.lights.some(p=>p.segments.some(h=>["sacred","vigil"].includes(h.eventType))),o=e.permanentSkip,s=e.tonightSkip,l=e.customId?t.customEvents.find(p=>p.id===e.customId)??null:null;return c`
      <div class="upcoming-row ${e.isToday?"today":""} ${o?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name"
          >${e.name}${r?c`<span class="up-instead">Not showing tonight: ${r} is on instead</span>`:d}</span
        >
        ${l?c`<span class="up-badge custom-badge">${Qt[l.mode]}</span>
              ${this._renderLightsBadge(l.allLights,l.lights,t)}`:c`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(p=>c`<span class="up-chip" style="background:${p}"></span>`)}
        </span>
        ${e.isToday&&!l&&!i&&!o?.isOn&&!s?.isOn?c`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear this and go back to the normal night":"Show this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:d}
        ${this._isAdmin?l?c`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(l,!0)}
              title="Edit this event's colors"
            >
              🎨
            </button>`:c`<button
              class="up-action-btn ${e.overrideColors?"active":""}"
              @click=${()=>this._openColorModal(e)}
              title=${e.overrideColors?"Customized. Click to edit":"Customize colors for this event"}
            >
              🎨
            </button>`:d}
        ${this._isAdmin&&this._effectLights(e,t).length>0?c`<button
              class="up-action-btn ${Object.keys(e.effects).length>0?"active":""}"
              @click=${()=>this._effectEvent=e.name}
              title=${Object.values(e.effects).join(", ")||"Run a light effect for this event"}
              aria-label="Light effect for ${e.name}"
            >
              ✨
            </button>`:d}
        ${s?c`<button
              class="up-action-btn ${s.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(s.entityId,s.isOn)}
              title=${s.isOn?"Skipped tonight. Click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:d}
        ${o&&(this._isAdmin||o.isOn)?c`<button
              class="up-action-btn ${o.isOn?"active":""}"
              ?disabled=${!this._isAdmin}
              @click=${()=>this._toggleSwitch(o.entityId,o.isOn)}
              title=${this._isAdmin?o.isOn?"Turn back on, so this event runs again":"Permanently skip this event":"Skipped permanently. An admin can turn it back on"}
            >
              ${o.isOn?"\u2298":"\u25CB"}
            </button>`:d}
        ${l&&this._isAdmin?c`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(l)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(l)}>
                🗑
              </button>`:d}
      </div>
    `}_renderSkipChip(e){return c`
      <button
        class="chip ${e.isOn?"skipped":""}"
        @click=${()=>this._toggleSwitch(e.entityId,e.isOn)}
        title=${e.isOn?"Skipped. Click to restore":"Click to skip"}
      >
        ${e.eventName}
      </button>
    `}_orbColor(e){let t=this.hass?.states[e.lightEntity],r=t?.state==="on";if(r){let s=Q(this.hass,e.lightEntity).map(h=>this.hass?.states[h]).find(h=>h?.state==="on")??t,l=s.attributes.rgb_color;if(Array.isArray(l)&&l.length===3)return{color:Oa(l),isOn:r};let p=s.attributes.color_temp_kelvin;if(p!=null)return{color:$e(p),isOn:r}}let i=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return{color:e.currentColors[i??0],isOn:r}}_splitColors(e){if(e.currentEffect||e.overrideSource||e.activeColorEvent!==e.currentEventName)return[];let t=e.activeColorIndexes.map(r=>e.currentColors[r]).filter(Boolean);return t.length>1?t:[]}_renderOrb(e,t){let{color:r,isOn:i}=this._orbColor(e),o=i?this._splitColors(e):[],s=o.map((g,k)=>`${g} ${k*360/o.length}deg ${(k+1)*360/o.length}deg`).join(", "),l=o.length?`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, transparent 45%, rgba(0,0,0,.4) 100%), conic-gradient(${s})`:`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${r} 45%, rgba(0,0,0,.5) 100%)`,p=i&&!e.overrideSource&&e.currentColors.length>=Ea,h=r?`background: ${l}; box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${Zt(r,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${Zt(r,.208)};`:"";return c`<div
      class="orb ${t} ${p?"spinning":""} ${i?"":"idle"}"
      style=${h}
      title=${i?"What this light is showing now":"Light is off. This is tonight's color"}
    ></div>`}_renderLightGrid(e){return e.lights.length===0?c`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`:c`<section class="light-grid ${this.narrow?"narrow":""}">
      ${e.lights.map(t=>this._renderLightCard(t))}
    </section>`}_renderCompactContent(e){let t=this._canExpandLights&&e.currentStart&&e.currentEnd;return c`
      ${this._renderOrb(e,"compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${e.lightName}</span>
        <span class="event-name-headline compact">${e.currentEventName??"\u2014"}</span>
        ${t?c`<span class="compact-time">${V(e.currentStart,e.currentEnd)}</span>`:d}
      </div>
    `}_renderLightSections(e){if(e.lights.length===0)return this._renderLightGrid(e);let t=e.lights.filter(s=>s.isGroup),r=e.lights.filter(s=>!s.isGroup);return(t.length>0&&r.length>0?[{title:"Groups",lights:t},{title:"Single lights",lights:r}]:[{title:"Lights",lights:e.lights}]).map(({title:s,lights:l})=>c`<section class="light-section">
        <h2>${s} <span class="section-count">${l.length}</span></h2>
        <div class="light-grid sectioned ${this.narrow?"narrow":""}">
          ${l.map((p,h)=>this._renderLightCard(p,l,h))}
        </div>
      </section>`)}async _moveLightInSection(e,t,r){if(this._movingLight)return;let i=t.indexOf(e),o=t[r==="up"?i-1:i+1];if(!o)return;let s=P(this.hass).lights.map(p=>p.lightEntity),l=Math.abs(s.indexOf(o.lightEntity)-s.indexOf(e.lightEntity));this._movingLight=e.lightEntity;try{for(let p=0;p<l;p++)await this.hass.callService("chromacal","move_light",{light_entity:e.lightEntity,direction:r})}finally{this._movingLight=null}}get _canExpandLights(){return!0}_toggleExpanded(e){this._expandedLights=this._expandedLights.includes(e)?this._expandedLights.filter(t=>t!==e):[...this._expandedLights,e]}_renderForceWhite(e){return e.forceWhiteEntityId?e.overrideSource==="force_white"?c`<button class="force-white-btn active" @click=${()=>this._resumeLight(e.lightEntity)}>
          Stop White
        </button>`:c`<button class="force-white-btn" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
          Force White
        </button>`:d}_renderLightCard(e,t=[],r=0){let i=this._canExpandLights;if(!(i&&this._expandedLights.includes(e.lightEntity)))return c`<div class="light-card compact" data-light-entity=${e.lightEntity}>
        ${i?c`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ${this._renderCompactContent(e)}<span class="compact-chevron">▾</span>
            </button>`:this._renderCompactContent(e)}
        ${this._renderForceWhite(e)}
      </div>`;let s=new Date().getHours()+new Date().getMinutes()/60,l=Je(e,s),p=et(e,s,l,this._timelineGapPct(e.lightEntity)),h=p.some(b=>b.row===1&&!b.bare),g=ie(e),k=_e(e),$=A(e,s);return c`
      <div class="light-card expanded" data-light-entity=${e.lightEntity}>
        <div class="expanded-bar">
          ${this._isAdmin&&t.length>1?c`<div class="move-buttons">
                <button
                  class="move-btn"
                  ?disabled=${r===0||this._movingLight!==null}
                  aria-label="Move ${e.lightName} up"
                  @click=${()=>this._moveLightInSection(e,t,"up")}
                >
                  ▲ Move up
                </button>
                <button
                  class="move-btn"
                  ?disabled=${r===t.length-1||this._movingLight!==null}
                  aria-label="Move ${e.lightName} down"
                  @click=${()=>this._moveLightInSection(e,t,"down")}
                >
                  ▼ Move down
                </button>
              </div>`:d}
          <button
            class="compact-close"
            aria-expanded="true"
            @click=${()=>this._toggleExpanded(e.lightEntity)}
          >
            ▴ Show less
          </button>
        </div>
        <div class="card-top">
          ${this._renderOrb(e,"full")}
          <div class="card-info">
            <span class="light-name-eyebrow">${e.lightName}</span>
            <span class="event-name-headline">${e.currentEventName??"No active event"}</span>
            ${e.currentStart&&e.currentEnd?c`<span class="event-time-range"
                  >${V(e.currentStart,e.currentEnd)}</span
                >`:d}
          </div>
          ${this._renderForceWhite(e)}
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?c`<div class="timeline-wrapper ${h?"two-rows":""}">
              <div class="timeline">
                ${g?(()=>{let{leftPct:b,widthPct:E}=ne(g.startTime,g.endTime,l);return E>0?c`<div
                            class="timeline-seg fade-in"
                            style="left:${b}%; width:${E}%; background:linear-gradient(to right, transparent, ${g.color})"
                            title="Fading in (${V(g.startTime,g.endTime)})"
                          ></div>`:d})():d}
                ${k?(()=>{let{leftPct:b,widthPct:E}=ne(k.startTime,k.endTime,l),u=$>=v(k.startTime)&&$<v(k.endTime);return c`<div
                        class="timeline-seg warm ${u?"current":""}"
                        style="left:${b}%; width:${E}%; background:${j(e).color}"
                        title="${j(e).label} (${V(k.startTime,k.endTime)})"
                      ></div>`})():d}
                ${e.segments.map(b=>{let{leftPct:E,widthPct:u}=ne(b.startTime,b.endTime,l),y=b.name===e.currentEventName;return c`<div
                    class="timeline-seg ${y?"current":""}"
                    style="left:${E}%; width:${u}%; background:${b.colors[0]??"var(--cc-s2)"}"
                    title="${b.name} (${V(b.startTime,b.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${p.map(b=>c`
                    <div
                      class="tl-mark ${b.align} ${b.label==="NOW"?"now":""} ${b.row===1?"row1":""}"
                      style="left:${b.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${b.bare?d:c`<span class="tl-mark-lbl ${b.emphasize?"hl":""}"
                              >${b.label}</span
                            ><span class="tl-mark-lbl ${b.emphasize?"hl":""}">${H(b.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?c`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >Fades off over ${oe(e.fadeOut)}</span
                  >
                </div>`:d}`:d}
        ${this._renderScheduleList(e,s)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentEffect&&!e.overrideSource)return c`<div class="color-breakdown">
        <div class="cb-row on">
          <span class="cb-hex">✨ ${e.currentEffect}</span>
          <span class="cb-state">ON</span>
        </div>
      </div>`;if(e.currentColors.length===0)return d;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndexes:[];return c`
      <div class="color-breakdown">
        ${e.currentColors.map((r,i)=>{let o=t.includes(i),s=parseInt(r.replace("#",""),16),l=`${s>>16&255}, ${s>>8&255}, ${s&255}`;return c`<div class="cb-row ${o?"on":""}">
            <span class="cb-swatch" style="background:${r}"></span>
            <span class="cb-hex">${r.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${l})</span>
            <span class="cb-state">${o?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",r=e.overrideSource==="color_override",i=e.overrideSource==="force_white",o=this._forceWhiteKelvin[e.lightEntity]??We[1].value,s=this._forceWhiteHold[e.lightEntity]??qt;return c`
      <div class="quick-controls">
        <div class="quick-controls-label">▸ Quick Controls</div>
        <div class="qc-grid">
          <button
            class="qc-btn ${t?"active":""}"
            ?disabled=${!e.testTonightEntityId}
            @click=${()=>this._pressButton(e.testTonightEntityId)}
          >
            <span class="qc-icon">${t?"\u23F9\uFE0F":"\u25B6\uFE0F"}</span>${t?"Stop Test":"Test Tonight's Color"}
          </button>
          <button
            class="qc-btn ${r?"active":""}"
            @click=${()=>r?this._resumeLight(e.lightEntity):this._openQuickColorOverride(e.lightEntity)}
          >
            <span class="qc-icon">${r?"\u23F9\uFE0F":"\u{1F3A8}"}</span>${r?"Stop Override":"Color Override"}
          </button>
          <button
            class="qc-btn qc-btn-force-white ${i?"active":""}"
            @click=${()=>i?this._resumeLight(e.lightEntity):this._fireForceWhiteCustom(e.lightEntity)}
          >
            <span class="qc-icon">${i?"\u23F9\uFE0F":"\u{1F4A1}"}</span>
            <span>${i?"Stop White":"Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteKelvinChange(e.lightEntity,l)}
              .value=${String(o)}
            >
              ${We.map(l=>c`<option value=${l.value} ?selected=${l.value===o}>${l.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteHoldChange(e.lightEntity,l)}
              .value=${String(s)}
            >
              ${jt.map(l=>c`<option value=${l.value} ?selected=${l.value===s}>Hold: ${l.label}</option>`)}
            </select>
          </button>
          <button
            class="qc-btn"
            ?disabled=${!e.turnOffNowEntityId}
            @click=${()=>this._pressButton(e.turnOffNowEntityId)}
          >
            <span class="qc-icon">⏹️</span>Turn Off Now
          </button>
        </div>
      </div>
    `}_renderQuickColorOverrideModal(){let e=this._quickColorOverride;return c`
      <div class="modal-overlay" @click=${this._closeQuickColorOverride}>
        <div class="modal-dialog" @click=${t=>t.stopPropagation()}>
          <h3>Color Override</h3>
          <p class="modal-event-name">Set a custom color for a duration, then automatically resume the schedule.</p>

          <div class="modal-add-row">
            <input
              type="color"
              .value=${e.color}
              @input=${t=>this._quickColorOverride={...e,color:t.target.value}}
            />
            <select
              .value=${String(e.duration)}
              @change=${t=>this._quickColorOverride={...e,duration:Number(t.target.value)}}
            >
              ${jt.map(t=>c`<option value=${t.value} ?selected=${t.value===e.duration}>
                    ${t.label}
                  </option>`)}
            </select>
          </div>

          <div class="modal-actions">
            <div class="modal-actions-right">
              <button class="control-btn" @click=${this._closeQuickColorOverride}>Cancel</button>
              <button class="control-btn control-btn-primary" @click=${this._applyQuickColorOverride}>
                Apply Override
              </button>
            </div>
          </div>
        </div>
      </div>
    `}_renderScheduleList(e,t){let r=A(e,t),i=(g,k)=>({kind:"point",label:g,time:H(k),done:r>=v(k)}),o=[];e.sunsetHour!==null&&o.push(i("Lights On",Z(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&o.push(i("HA Fade-In Starts",Z(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let s=e.segments[0];s&&o.push(i("ChromaCal Colors Fire",s.startTime)),e.fadeIn!==null&&o.push({kind:"feature",label:"Color Fade-In",value:oe(e.fadeIn),isOn:e.fadeIn>0});for(let g of e.segments){let k=v(g.startTime),$=v(g.endTime);o.push({kind:"segment",label:g.name,time:V(g.startTime,g.endTime),done:r>=$,active:r>=k&&r<$,color:g.colors[0]??null})}let l=ke(e);e.warmwhiteEnabled&&l!==null&&o.push(i("Warm White",l)),o.push({kind:"feature",label:j(e).label,value:e.warmwhiteTime!==null?H(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&o.push({kind:"feature",label:"Dim Out",value:oe(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&o.push(i("Lights Off",e.scheduleEndTime)),o.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?H(ye(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let p=e.warmwhiteEnabled?we(r,l):null,h=we(r,e.scheduleEndTime);return c`
      <div class="schedule-list">
        ${e.overrideSource?c`<div class="schedule-override-banner">
              ${Sa[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:d}
        ${p||h?c`<div class="schedule-countdowns">
              ${p?c`<span>${p} until ${H(l)}</span>`:d}
              ${h?c`<span>${h} until ${H(e.scheduleEndTime)}</span>`:d}
            </div>`:d}
        ${o.map(g=>this._renderScheduleRow(g))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return c`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,r=e.done?"\u2705":t?"\u25B6":"\u25CB";return c`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${r}</span>
      ${e.kind==="segment"&&e.color?c`<span class="sched-row-swatch" style="background:${e.color}"></span>`:d}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?c`<span class="sched-now">◀ NOW</span>`:d}
    </div>`}};x.MAX_COLORS=6,x.styles=[At,It,_`
      :host {
        display: block;
        font-family: var(--cc-font);
        color: var(--cc-text);
        background: var(--cc-bg);
        padding: 16px;
        box-sizing: border-box;
      }

      * {
        box-sizing: border-box;
      }

      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
      }

      /* ── Hero (v1's logo/wordmark/tagline) -- full-bleed within the panel's own padded
         bounds via negative margins, matching v1's edge-to-edge look. */
      .hero {
        text-align: center;
        padding: 20px 16px 14px;
        margin: -16px -16px 16px;
        border-bottom: 1.5px solid var(--cc-border);
        background: var(--cc-s1);
      }

      .hero-logo {
        /* Grows with the wordmark: about 36px on a phone, about 70px on a
           wide screen (the image is 256px, so it stays sharp). Matches
           the wordmark's height, never smaller than 36px. */
        height: max(36px, 1.15em);
        width: max(36px, 1.15em);
        vertical-align: middle;
        margin-right: 0.3em;
      }

      .hero-brand {
        font-family: var(--cc-font);
        font-size: clamp(22px, 5vw, 74px);
        font-weight: 900;
        letter-spacing: 6px;
      }

      .logo-c {
        display: inline-block;
        transition: opacity 0.3s;
        text-shadow: 0 0 16px currentColor;
      }

      .hero-brand:hover .logo-c {
        opacity: 0.8;
      }

      .hero-line1 {
        font-family: var(--cc-font);
        font-size: clamp(13px, 2.8vw, 24px);
        font-weight: 700;
        letter-spacing: 0.5px;
        color: var(--cc-text);
        line-height: 1.3;
      }

      .hero-line2 {
        font-family: var(--cc-font);
        font-size: clamp(12px, 2.4vw, 20px);
        font-weight: 600;
        color: var(--cc-accent);
        margin-top: 3px;
      }

      footer {
        text-align: center;
        padding: 14px 16px;
        color: var(--cc-muted);
        font-size: 13px;
        border-top: 1.5px solid var(--cc-border);
        margin: 16px -16px -16px;
      }

      footer a {
        color: var(--cc-text);
        text-decoration: none;
        font-weight: 700;
        border-bottom: 1.5px solid var(--cc-border);
        padding-bottom: 1px;
        transition: color 0.2s, border-color 0.2s;
      }

      footer a:hover {
        color: var(--cc-accent);
        border-color: var(--cc-accent);
      }

      /* Everyday buttons first; the ones for setting things up are quieter
         and sit at the other end. */
      header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 16px;
      }

      .header-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .header-group button,
      .header-group a,
      .header-group select {
        box-sizing: border-box;
        min-height: 40px;
        font-size: 14px;
      }

      .header-group a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      /* Phone: even rows instead of a ragged pile of buttons. */
      .root.narrow .header-group {
        display: grid;
        grid-template-columns: 1fr 1fr;
        width: 100%;
        align-items: stretch;
        text-align: center;
      }

      .root.narrow .header-group .emergency-toggle,
      .root.narrow .header-group .theme-picker {
        grid-column: 1 / -1;
      }

      .root.narrow .theme-picker select {
        width: 100%;
      }

      /* Link out to Settings > Devices & Services > ChromaCal -- not a
         new settings surface, just discoverability for the Reconfigure/
         subentry flows that live there. */
      .settings-link {
        color: var(--cc-muted);
        font-size: 13px;
        text-decoration: none;
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 6px 12px;
        background: none;
        font-family: inherit;
        cursor: pointer;
      }

      .settings-link:hover {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      h1 {
        font-size: 22px;
        margin: 0;
        color: var(--cc-accent);
      }

      .emergency-toggle {
        background: var(--cc-s1);
        border: 1px solid var(--cc-red);
        color: var(--cc-red);
        font-weight: 600;
        border-radius: var(--cc-radius);
        padding: 6px 14px;
        font-family: inherit;
        font-size: 13px;
        cursor: pointer;
      }

      .emergency-toggle:disabled {
        opacity: 0.5;
        cursor: default;
      }

      .emergency-toggle.active {
        background: var(--cc-red);
        color: var(--cc-s1);
      }

      h2 {
        font-size: 16px;
        margin: 0 0 8px;
      }

      select,
      input[type="search"] {
        background: var(--cc-s2);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 6px 10px;
        font-family: inherit;
      }

      .muted {
        color: var(--cc-muted);
        font-size: 13px;
      }

      /* ── Page composition: main content wide/left, secondary controls
         narrow/right -- the same "primary destination first" tiering the
         backend design already follows, reinforced spatially here. ── */
      .page-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(260px, 320px);
        gap: 20px;
        align-items: start;
      }

      .page-grid.narrow {
        grid-template-columns: 1fr;
      }

      .main-col {
        min-width: 0;
      }

      .side-col {
        min-width: 0;
      }

      .controls-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 20px;
      }

      .control-btn {
        background: var(--cc-s1);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 10px 16px;
        font-family: inherit;
        font-size: 14px;
        cursor: pointer;
      }

      .control-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .control-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }

      .empty-state {
        background: var(--cc-s1);
        border: 1px dashed var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 32px;
        text-align: center;
        margin-bottom: 20px;
      }

      .light-grid {
        display: grid;
        /* auto-fit, not auto-fill: auto-fill reserves a full track's worth
           of width for every track the container COULD hold, even ones
           with no card in them, leaving real cards squeezed into a
           fraction of the row with dead space beside them. auto-fit
           collapses those empty tracks so populated ones actually expand
           to fill the row. */
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 14px;
      }

      .light-grid.narrow {
        grid-template-columns: minmax(0, 1fr);
      }

      /* ── Light sections (Groups / Single lights) ── styled like HA's own
         Sections view: a plain heading over a grid of rounded tiles, the
         way Mushroom and Tile cards look, rather than a box inside a box. */
      .light-section {
        margin-bottom: 18px;
      }

      .light-section > h2 {
        padding: 6px 2px;
        margin: 0;
      }

      .section-count {
        color: var(--cc-muted);
        font-size: 13px;
        font-weight: 400;
      }

      .light-grid.sectioned {
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 10px;
      }

      .light-grid.sectioned.narrow {
        grid-template-columns: 1fr;
      }

      /* An opened light takes the whole row so its timeline has room. */
      .light-grid.sectioned .light-card.expanded {
        grid-column: 1 / -1;
      }

      .light-grid.sectioned .light-card.compact {
        border-radius: 12px;
        padding: 10px 12px;
        transition: border-color 0.15s;
      }

      .light-grid.sectioned .light-card.compact:hover {
        border-color: color-mix(in srgb, var(--cc-accent) 60%, var(--cc-border));
      }

      /* In the panel a long light name wraps instead of being cut off next
         to Force White. The dashboard card keeps one line so its rows stay
         the same height. */
      .light-grid.sectioned .light-name-eyebrow {
        white-space: normal;
        overflow-wrap: anywhere;
      }

      .compact-time {
        color: var(--cc-muted);
        font-size: 12px;
        margin-top: 2px;
      }

      .expanded-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: -4px 0 8px;
      }

      .expanded-bar .compact-close {
        margin: 0 0 0 auto;
      }

      .move-buttons {
        display: flex;
        gap: 6px;
      }

      .move-btn {
        background: var(--cc-s2);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 4px 10px;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }

      .move-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
      }

      .move-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }

      .light-card[data-light-entity] {
        scroll-margin-top: 16px;
      }

      .light-card {
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 16px;
      }

      .light-card.compact {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
      }

      .compact-open {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        background: none;
        border: none;
        padding: 0;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }

      .light-card.compact .force-white-btn,
      .card-top .force-white-btn {
        align-self: center;
        min-height: 40px;
        padding: 8px 12px; /* thumb-sized */
      }

      .compact-chevron {
        margin-left: auto;
        color: var(--cc-muted);
        font-size: 14px;
      }

      .compact-close {
        display: block;
        margin: -4px 0 8px auto;
        padding: 6px 4px;
        background: none;
        border: none;
        color: var(--cc-muted);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }

      .card-top {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 14px;
      }

      .card-info {
        flex: 1;
        min-width: 0;
      }

      .compact-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      /* ── Hierarchy: the light's own name is the quiet label; the current
         event is the loud headline -- inverted from the original layout,
         which had it backwards. ── */
      .light-name-eyebrow {
        display: block;
        font-size: 11px;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        color: var(--cc-muted);
        margin-bottom: 4px;
        /* Unlike .event-name-headline, this one truncates instead of
           wrapping -- it's the quiet label, not the thing worth a second
           line. Found live in a real Sections-view dashboard column
           (narrower than the light-grid's own 300px minmax): a longer
           light name wrapped to two lines here, making that row visibly
           taller than its neighbors instead of staying a compact single
           line -- exactly the readability check a DOM-only pass wouldn't
           have caught. */
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .event-name-headline {
        display: block;
        font-size: 19px;
        font-weight: 700;
        color: var(--cc-accent);
        text-shadow: 0 0 12px color-mix(in srgb, var(--cc-accent) 45%, transparent);
        line-height: 1.25;
        /* Never truncate -- this is the single most important text on the
           card, so it wraps onto a second line instead of clipping. */
        white-space: normal;
        overflow-wrap: break-word;
      }

      .event-name-headline.compact {
        font-size: 15px;
      }

      .event-time-range {
        display: block;
        color: var(--cc-muted);
        font-size: 12px;
        margin-top: 4px;
      }

      .force-white-btn {
        background: var(--cc-s2);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 4px 10px;
        font-size: 12px;
        cursor: pointer;
        font-family: inherit;
        align-self: flex-start;
        flex-shrink: 0;
      }

      .force-white-btn:hover,
      .force-white-btn.active {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .force-white-btn.active {
        box-shadow: 0 0 0 1px var(--cc-accent) inset;
      }

      /* ── Signature orb -- see _renderOrb()'s comment for the real-color-
         vs-themed-idle-glow split. ── */
      .orb {
        border-radius: 50%;
        background: var(--cc-s2);
        flex-shrink: 0;
        transition: background 0.8s, box-shadow 0.8s;
        box-shadow: 0 0 0 2px var(--cc-accent) inset;
      }

      .orb.idle {
        opacity: 0.4;
        filter: saturate(0.6);
      }

      .orb.full {
        width: 64px;
        height: 64px;
      }

      .orb.compact {
        width: 32px;
        height: 32px;
        box-shadow: 0 0 0 1.5px var(--cc-accent) inset;
      }

      .orb.spinning {
        animation: orb-pulse 3s ease-in-out infinite alternate;
      }

      @keyframes orb-pulse {
        from {
          filter: brightness(1);
        }
        to {
          filter: brightness(1.3);
        }
      }

      .timeline-wrapper {
        position: relative;
        padding-bottom: 34px;
      }

      .timeline {
        /* Height/radius scaled up from an earlier 10px pass to match v1's
           actual rendered bar, which
           reads as noticeably more present/legible at this size. */
        position: relative;
        height: 16px;
        background: var(--cc-s2);
        border-radius: 8px;
        overflow: hidden;
      }

      .timeline-seg {
        position: absolute;
        top: 0;
        bottom: 0;
        opacity: 0.65;
      }

      /* Fading up into tonight's first color. */
      .timeline-seg.fade-in {
        opacity: 0.85;
      }

      .timeline-wrapper.two-rows {
        padding-bottom: 62px;
      }

      /* A label moved to a second line so it doesn't overlap its neighbor:
         a longer tick reaches down to it. */
      .tl-mark.row1 .tl-mark-line {
        height: 35px;
      }

      .timeline-seg.current {
        opacity: 1;
        box-shadow: 0 0 0 1px var(--cc-accent) inset;
      }

      .timeline-marks {
        position: absolute;
        left: 0;
        right: 0;
        top: 20px;
      }

      .tl-mark {
        position: absolute;
        transform: translateX(-50%);
        text-align: center;
        white-space: nowrap;
      }

      .tl-mark-line {
        width: 1.5px;
        height: 7px;
        background: var(--cc-border);
        margin: 0 auto 4px;
      }

      /* Labels at the ends of the bar hang inward so they stay on the card. */
      .tl-mark.start {
        transform: none;
        text-align: left;
      }

      .tl-mark.start .tl-mark-line {
        margin-left: 0;
      }

      .tl-mark.end {
        transform: translateX(-100%);
        text-align: right;
      }

      .tl-mark.end .tl-mark-line {
        margin-right: 0;
      }

      .tl-mark.now .tl-mark-line {
        background: var(--cc-accent);
      }

      .house-view-reload {
        margin: 12px 0 4px;
        color: var(--cc-muted);
        font-size: 13px;
      }

      .tl-mark.now .tl-mark-lbl {
        color: var(--cc-accent);
      }

      .tl-mark-lbl {
        font-size: 10px;
        color: var(--cc-muted);
        line-height: 1.4;
        display: block;
      }

      .tl-mark-lbl.hl {
        color: var(--cc-text);
        font-weight: 700;
        font-size: 11px;
      }

      /* ── Tonight's Schedule -- countdown lines + phase list,
         below the timeline bar above. ── */
      .schedule-list {
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid var(--cc-border);
      }

      .schedule-override-banner {
        background: color-mix(in srgb, var(--cc-red) 15%, transparent);
        border: 1px solid var(--cc-red);
        color: var(--cc-red);
        border-radius: var(--cc-radius);
        padding: 6px 10px;
        font-size: 12px;
        font-weight: 600;
        margin-bottom: 10px;
      }

      .schedule-countdowns {
        display: flex;
        gap: 16px;
        color: var(--cc-muted);
        font-size: 12px;
        margin-bottom: 10px;
      }

      .sched-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 5px 0;
        font-size: 13px;
      }

      .sched-row.active {
        color: var(--cc-accent);
        font-weight: 600;
      }

      .sched-row-icon {
        width: 16px;
        flex-shrink: 0;
        text-align: center;
        color: var(--cc-muted);
      }

      .sched-row.active .sched-row-icon {
        color: var(--cc-accent);
      }

      .sched-row-swatch {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .sched-row-label {
        flex: 1;
        min-width: 0;
      }

      .sched-row-time {
        color: var(--cc-muted);
        font-size: 12px;
        flex-shrink: 0;
      }

      .sched-row.active .sched-row-time {
        color: inherit;
      }

      /* "◀ NOW" tag on whichever row is currently active -- v1's
         .sched-now, same green/weight/letter-spacing. */
      .sched-now {
        font-size: 10px;
        color: var(--cc-green);
        font-weight: 700;
        letter-spacing: 0.3px;
        flex-shrink: 0;
      }

      /* Feature-toggle rows (Color Fade-In, Warm White, Dim Out, Verify
         Off) -- v1's .sched-feat/.sched-sep/.sched-feat-lbl/.sched-feat-val/
         .feat-tog, adapted onto --cc-* tokens. The pill is a static span,
         not a button -- see ScheduleRow's docstring for why it isn't
         clickable here. */
      .sched-feat {
        background: var(--cc-s2);
        border-top: none !important;
        padding: 4px 6px;
      }

      .sched-sep {
        font-size: 11px;
        color: var(--cc-muted);
        width: 16px;
        flex-shrink: 0;
        text-align: center;
      }

      .sched-feat-lbl {
        flex: 1;
        color: var(--cc-muted);
        font-size: 12px;
        font-weight: 400;
      }

      .sched-feat-val {
        font-size: 11px;
        color: var(--cc-text);
        font-family: monospace;
        flex-shrink: 0;
        opacity: 0.65;
      }

      .feat-tog {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.5px;
        padding: 3px 10px;
        border-radius: 10px;
        flex-shrink: 0;
        border: 1.5px solid var(--cc-border);
        background: transparent;
        color: var(--cc-muted);
        min-width: 40px;
        text-align: center;
      }

      .feat-tog.on {
        border-color: var(--cc-green);
        color: var(--cc-green);
        background: color-mix(in srgb, var(--cc-green) 10%, transparent);
      }

      /* Dim-out annotation below the timeline bar -- v1's .tl-fade-row,
         a plain two-column flex row (the empty .tl-fi-in slot is kept for
         the same space-between layout v1 uses, even though v1 itself
         never populates it either). */
      .tl-fade-row {
        display: flex;
        justify-content: space-between;
        margin-top: 20px; /* clear of the OFF time above it */
        min-height: 20px;
      }

      .tl-fi-out {
        font-size: 12px;
        color: var(--cc-accent2);
        font-weight: 500;
      }

      /* ── Quick Controls -- v1.1.0's own card (lines
         1008-1029), adapted onto --cc-* tokens and this file's existing
         section-spacing convention instead of a separate card. ── */
      .quick-controls {
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid var(--cc-border);
      }

      .quick-controls-label {
        font-family: var(--cc-font);
        font-size: 11px;
        letter-spacing: 2.5px;
        color: var(--cc-muted);
        margin-bottom: 10px;
        text-transform: uppercase;
      }

      .qc-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .qc-btn {
        padding: 14px 10px;
        border-radius: var(--cc-radius);
        border: 1.5px solid var(--cc-border);
        background: var(--cc-s2);
        color: var(--cc-text);
        font-size: 13px;
        font-weight: 500;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        min-height: 72px;
        cursor: pointer;
        transition: border-color 0.2s, background 0.2s;
      }

      .qc-btn:hover {
        border-color: var(--cc-accent);
      }

      .qc-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }

      /* A running override: the same button stops it. */
      .qc-btn.active {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
        box-shadow: 0 0 0 1px var(--cc-accent) inset;
      }

      .qc-icon {
        font-size: 22px;
      }

      .qc-kelvin-sel {
        font-size: 10px;
        font-weight: 600;
        color: var(--cc-muted);
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 3px 4px;
        width: 100%;
        max-width: 150px;
        text-align: center;
        cursor: pointer;
      }

      .notes-card {
        margin-top: 20px;
        padding: 16px;
        border: 1px solid var(--cc-border);
        border-left: 4px solid var(--cc-accent2);
        border-radius: var(--cc-radius);
        background: var(--cc-s1);
      }

      .notes-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
      }

      .notes-header h2 {
        margin: 0 0 8px;
      }

      .note + .note {
        margin-top: 12px;
      }

      .note-event {
        font-weight: 600;
      }

      .note-text {
        margin: 4px 0 0;
        line-height: 1.5;
        font-size: 15px;
      }

      .link-btn {
        background: none;
        border: none;
        padding: 4px 0;
        color: var(--cc-accent);
        font: inherit;
        font-size: 14px;
        cursor: pointer;
        text-decoration: underline;
      }

      .notes-offer {
        margin-top: 10px;
      }

      .upcoming-section {
        margin-top: 20px;
      }

      .upcoming-list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        background: var(--cc-border);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        overflow: hidden;
      }

      .upcoming-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 12px;
        background: var(--cc-s1);
        font-size: 13px;
      }

      .upcoming-row.today {
        background: var(--cc-s2);
      }

      /* Phone: the name gets the first line to itself; the category,
         colors and buttons go on a second line, right-aligned. */
      .page-grid.narrow .upcoming-row {
        flex-wrap: wrap;
        row-gap: 6px;
      }

      .page-grid.narrow .up-name {
        flex-basis: calc(100% - 130px);
        white-space: normal;
      }

      .page-grid.narrow .up-badge {
        margin-left: auto;
      }

      .upcoming-row.skipped {
        opacity: 0.5;
      }

      .up-date {
        width: 78px;
        flex-shrink: 0;
        color: var(--cc-muted);
        font-size: 12px;
      }

      .upcoming-row.today .up-date {
        color: var(--cc-accent);
        font-weight: 700;
      }

      .up-icon {
        flex-shrink: 0;
      }

      .up-name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .up-instead {
        display: block;
        color: var(--cc-muted);
        font-size: 11px;
        white-space: normal;
      }

      .up-badge {
        flex-shrink: 0;
        background: var(--cc-s2);
        color: var(--cc-muted);
        border-radius: 999px;
        padding: 2px 8px;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .up-chips {
        display: flex;
        gap: 2px;
        flex-shrink: 0;
      }

      .up-chip {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        border: 1px solid var(--cc-border);
      }

      .up-action-btn {
        flex-shrink: 0;
        background: none;
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        width: 26px;
        height: 26px;
        color: var(--cc-muted);
        cursor: pointer;
        font-size: 13px;
        line-height: 1;
      }

      .up-action-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .up-action-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .up-action-btn.active {
        background: var(--cc-accent2);
        color: var(--cc-s1);
        border-color: var(--cc-accent2);
      }

      .skip-section {
        margin-bottom: 16px;
      }

      .chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }

      .chip {
        background: var(--cc-s2);
        color: var(--cc-muted);
        border: 1px solid var(--cc-border);
        border-radius: 999px;
        padding: 4px 12px;
        font-size: 12px;
        cursor: pointer;
        font-family: inherit;
      }

      .chip:hover {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .chip.skipped {
        background: var(--cc-accent2);
        color: var(--cc-s1);
        border-color: var(--cc-accent2);
      }

      /* Giving a direct child its own display:flex/block here defeats the
       * browser's native closed-<details> hiding (author styles beat the UA
       * stylesheet regardless of specificity) -- add a matching
       * :not([open]) override below whenever a new child gets one. */
      /* ── Needs attention ── */
      .alerts {
        margin-bottom: 16px;
        padding: 4px 14px;
        background: var(--cc-s1);
        border: 1px solid var(--cc-red);
        border-radius: var(--cc-radius);
      }

      .alert-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 0;
      }

      .alert-row + .alert-row {
        border-top: 1px solid var(--cc-border);
      }

      .alert-text {
        flex: 1;
        min-width: 0;
      }

      .alert-row .move-btn {
        min-width: 40px;
        min-height: 40px;
      }

      /* ── Customize layout ── */
      .looks {
        margin-bottom: 16px;
        padding: 4px 14px 14px;
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
      }

      .looks h3 {
        margin: 12px 0 8px;
        font-size: 14px;
      }

      .look-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .look-btn {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 2px;
        min-height: 44px;
        padding: 6px 14px;
        font: inherit;
        text-align: left;
        color: var(--cc-text);
        background: var(--cc-s2);
        border: 2px solid var(--cc-border);
        border-radius: 10px;
        cursor: pointer;
      }

      .look-btn span {
        font-size: 13px;
        opacity: 0.85;
      }

      .look-btn[aria-pressed="true"] {
        border-color: var(--cc-accent);
        box-shadow: 0 0 0 1px var(--cc-accent);
      }

      .look-dot {
        width: 44px;
        height: 44px;
        font-size: 20px;
        color: #fff;
        border: 2px solid var(--cc-border);
        border-radius: 50%;
        cursor: pointer;
      }

      .look-dot[aria-pressed="true"] {
        border-color: var(--cc-text);
      }

      .customize-note,
      .block-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 14px;
        margin-bottom: 12px;
        background: var(--cc-s1);
        border: 1px dashed var(--cc-accent);
        border-radius: var(--cc-radius);
      }

      .customize-note span,
      .block-title {
        flex: 1;
        min-width: 0;
      }

      .block-title {
        font-weight: 600;
      }

      .block-bar.off {
        border-color: var(--cc-border);
      }

      .block-bar.off .block-title {
        color: var(--cc-muted);
      }

      .block-bar .move-btn {
        min-width: 40px;
        min-height: 40px;
      }

      .block-hide {
        min-width: 56px;
        text-align: center;
      }

      .collapsible-section {
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 12px 14px;
        margin-bottom: 12px;
      }

      .collapsible-section summary {
        cursor: pointer;
        font-weight: 600;
      }

      .collapsible-section[open] summary {
        margin-bottom: 8px;
      }

      .collapsible-section .controls-bar {
        margin-bottom: 0;
      }

      .collapsible-section input[type="search"] {
        display: block;
        width: 100%;
        margin: 10px 0;
      }

      /* Author-origin display rules (flex/block above) otherwise defeat the
       * browser's own "hide contents while closed" UA rule for <details> --
       * origin beats specificity in the cascade, so author styles win over
       * the UA stylesheet regardless of selector weight. Restore the
       * closed-state hiding explicitly rather than relying on the default. */
      .collapsible-section:not([open]) > :not(summary),
      .collapsible-section:not([open]) .controls-bar,
      .collapsible-section:not([open]) .chip-row,
      .collapsible-section:not([open]) input[type="search"] {
        display: none;
      }

      .control-btn-primary {
        background: var(--cc-accent);
        color: var(--cc-on-accent, var(--cc-s1));
        border-color: var(--cc-accent);
      }

      .control-btn-primary:hover:not(:disabled) {
        color: var(--cc-s1);
        opacity: 0.9;
      }

      .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .modal-dialog {
        background: var(--cc-bg);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        padding: 20px;
        width: min(420px, 90vw);
        max-height: 85vh;
        overflow-y: auto;
      }

      .modal-dialog h3 {
        margin: 0 0 4px;
      }

      .modal-event-name {
        color: var(--cc-muted);
        margin: 0 0 16px;
      }

      .modal-chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        min-height: 32px;
        margin-bottom: 16px;
      }

      .modal-chip-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }

      .modal-chip {
        display: block;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid var(--cc-border);
      }

      .modal-chip-btns {
        display: flex;
        gap: 2px;
      }

      .chip-move-btn {
        background: none;
        border: 1px solid var(--cc-border);
        border-radius: 4px;
        color: var(--cc-muted);
        cursor: pointer;
        font-size: 11px;
        line-height: 1;
        width: 20px;
        height: 20px;
      }

      .chip-move-btn:hover:not(:disabled) {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
      }

      .chip-move-btn:disabled {
        opacity: 0.35;
        cursor: default;
      }

      .chip-remove-btn:hover:not(:disabled) {
        border-color: var(--cc-red);
        color: var(--cc-red);
      }

      .modal-add-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
      }

      .modal-add-row input[type="color"] {
        width: 40px;
        height: 36px;
        padding: 0;
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        background: none;
        cursor: pointer;
      }

      .modal-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }

      .modal-actions-right {
        display: flex;
        gap: 10px;
      }

      /* ── Active State per-color breakdown ── */
      .color-breakdown {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin: 12px 0 4px;
      }

      .cb-row {
        display: grid;
        grid-template-columns: 18px 78px 1fr auto;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: var(--cc-muted);
        font-variant-numeric: tabular-nums;
      }

      .cb-row.on {
        color: var(--cc-text);
      }

      .cb-swatch {
        width: 18px;
        height: 18px;
        border-radius: 4px;
        border: 1px solid var(--cc-border);
      }

      .cb-state {
        font-size: 10px;
        letter-spacing: 1px;
      }

      .cb-row.on .cb-state {
        font-weight: 700;
        color: var(--cc-accent);
      }

      /* ── Custom Events ── */
      .upcoming-header {
        margin: 10px 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      .custom-events-section {
        margin-bottom: 12px;
      }

      .custom-list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        margin-top: 8px;
        background: var(--cc-border);
        border: 1px solid var(--cc-border);
        border-radius: var(--cc-radius);
        overflow: hidden;
      }

      .custom-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        padding: 8px 12px;
        background: var(--cc-s1);
        font-size: 13px;
      }

      .custom-row.expired {
        opacity: 0.45;
      }

      .custom-dates {
        color: var(--cc-muted);
        font-size: 12px;
      }

      .up-badge.custom-badge {
        color: var(--cc-accent);
        text-transform: none;
        letter-spacing: 0;
      }

      .custom-modal {
        width: min(520px, 92vw);
      }

      .ce-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 16px;
      }

      .ce-field > label:first-child {
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        color: var(--cc-muted);
      }

      .ce-field input[type="text"],
      .ce-field input[type="number"],
      .ce-field input[type="time"],
      .ce-field select {
        background: var(--cc-s1);
        color: var(--cc-text);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        padding: 6px 8px;
        font: inherit;
        min-width: 0;
      }

      .ce-field .modal-chip-row,
      .ce-field .modal-add-row {
        margin-bottom: 0;
      }

      .ce-inline {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .ce-day {
        width: 64px;
      }

      .ce-year {
        width: 84px;
      }

      .ce-time-lbl {
        min-width: 40px;
        color: var(--cc-muted);
        font-size: 12px;
      }

      .ce-radio,
      .ce-radio-inline {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        cursor: pointer;
        font-size: 13px;
      }

      .ce-radio-inline {
        align-items: center;
      }

      .ce-radio .muted {
        font-size: 12px;
      }

      .ce-sub {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-left: 26px;
      }

      .ce-light-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-left: 4px;
      }

      .ce-help {
        margin: 0;
        color: var(--cc-muted);
        font-size: 12px;
      }

      .ce-error {
        margin-bottom: 12px;
        padding: 8px 10px;
        border: 1px solid var(--cc-red);
        border-radius: 6px;
        color: var(--cc-red);
        font-size: 13px;
      }

      /* ── Compact card mode (ChromaCalCard) -- <ha-card> supplies the
         chrome (background/border/radius/elevation), just needs its own
         content padding; .light-grid/.light-card.compact are unchanged
         from the panel's own narrow-mode styles above. ── */
      .card-content {
        padding: 0 16px 16px;
      }
    `],m([C({attribute:!1})],x.prototype,"hass",2),m([C({type:Boolean})],x.prototype,"narrow",2),m([C({attribute:!1})],x.prototype,"panel",2),m([w()],x.prototype,"_themePreset",2),m([w()],x.prototype,"_skipFilter",2),m([w()],x.prototype,"_manageSkipsOpen",2),m([w()],x.prototype,"_controlsOpen",2),m([w()],x.prototype,"_houseViewOpen",2),m([w()],x.prototype,"_houseViewLoadFailed",2),m([w()],x.prototype,"_layout",2),m([w()],x.prototype,"_colorModalEvent",2),m([w()],x.prototype,"_colorModalColors",2),m([w()],x.prototype,"_colorModalPickerValue",2),m([w()],x.prototype,"_effectEvent",2),m([w()],x.prototype,"_customDraft",2),m([w()],x.prototype,"_customError",2),m([w()],x.prototype,"_customSaving",2),m([w()],x.prototype,"_customListOpen",2),m([w()],x.prototype,"_forceWhiteKelvin",2),m([w()],x.prototype,"_forceWhiteHold",2),m([w()],x.prototype,"_quickColorOverride",2),m([w()],x.prototype,"_clockText",2),m([w()],x.prototype,"_hiddenAlerts",2),m([w()],x.prototype,"_customizing",2),m([w()],x.prototype,"_movingLight",2),m([w()],x.prototype,"_expandedLights",2),x=m([W("chromacal-panel")],x);var U=class extends x{constructor(){super(),this.narrow=!0}setConfig(n){}get _isPanel(){return!1}get _canExpandLights(){return!1}get _usesSavedLayout(){return!1}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,P(this.hass).lights.length):1}getGridOptions(){return{rows:"auto",columns:12,min_columns:6}}render(){if(!this.hass)return d;Y(K(this.hass.locale));let n=P(this.hass);return c`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(n)}</div>
      </ha-card>
    `}};U.styles=[...x.styles,_`
      /* The dashboard already spaces its cards: no panel margin around ours. */
      :host {
        padding: 0;
        background: none;
      }

      .card-content {
        container-type: inline-size;
      }

      /* Too narrow for one line: the button goes under the name, full width. */
      @container (max-width: 280px) {
        .light-card.compact {
          flex-wrap: wrap;
        }

        .light-card.compact .force-white-btn {
          flex: 1 0 100%;
          min-height: 40px;
        }
      }

      @container (max-width: 180px) {
        .light-grid.narrow {
          margin: 0 -8px;
        }

        .light-card.compact {
          gap: 8px;
          padding: 10px;
        }

        .orb.compact {
          width: 24px;
          height: 24px;
        }

        .event-name-headline.compact {
          font-size: 13px;
        }
      }
    `],U=m([W("chromacal-card")],U);var R=class extends U{constructor(){super(...arguments);this._config={type:"custom:chromacal-house-card"}}connectedCallback(){super.connectedCallback(),this._loadHouseView()}setConfig(e){if(e.view&&!["auto","2d","3d"].includes(e.view))throw new Error('"view" must be auto, 2d or 3d.');this._config=e}static getConfigForm(){let e={view:"What to show",still:"Keep the house still (can't be turned by touch)",show_lights:"Show each light and Force White under the house"};return{schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Whichever I picked last"},{value:"3d",label:"3D model"},{value:"2d",label:"2D picture"}]}}},{name:"still",selector:{boolean:{}}},{name:"show_lights",selector:{boolean:{}}}],computeLabel:t=>e[t.name]??t.name}}static getStubConfig(){return{view:"auto",show_lights:!0}}getCardSize(){return 6+(this._config.show_lights?super.getCardSize():0)}_renderHouse(e,t={}){let r=this._config.view;return this._houseViewLoadFailed?c`<p class="house-view-reload">
          ChromaCal was updated since this page loaded. Reload the page to see your house.
        </p>`:c`<chromacal-house-view
          display
          .look=${t.look??""}
          .tint=${t.tint??""}
          .paper=${t.paper??""}
          ?calm=${t.calm??!1}
          ?sway=${t.sway??!1}
          ?fill=${t.fill??!1}
          .zoom=${t.zoom??100}
          .glow=${t.glow??100}
          ?still=${this._config.still??!1}
          .view=${r==="2d"||r==="3d"?r:""}
          .hass=${this.hass}
          .model=${e.houseView}
          .lights=${e.lights}
        ></chromacal-house-view>`}render(){if(!this.hass)return d;Y(K(this.hass.locale));let e=P(this.hass);return c`
      <ha-card>
        ${this._renderHouse(e)}
        ${this._config.show_lights?c`<div class="house-lights">${this._renderLightGrid(e)}</div>`:d}
      </ha-card>
    `}};R.styles=[...U.styles,_`
      ha-card {
        overflow: hidden;
      }

      .house-lights {
        container-type: inline-size;
        padding: 12px;
      }
    `],m([w()],R.prototype,"_config",2),R=m([W("chromacal-house-card")],R);var Ca=24,L=class extends R{constructor(){super(...arguments);this._now=new Date;this._awakeUntil=0;this._options=He({type:"custom:chromacal-tonight-card"});this.preview=!1;this.editMode=!1;this._wide=!1;this._space={width:0,height:0};this._fitted="";this._emergencyArmed=!1;this._watched=null;this._sizeWatch=new ResizeObserver(()=>this._measure());this._measure=()=>{let e=this._watched;if(!e?.clientWidth)return;let t=window.innerHeight,r=this.layout==="panel",i=e.getBoundingClientRect().top+window.scrollY,o=i>=0&&i<t*.4?i:80,s=parseFloat(getComputedStyle(e).scrollMarginBottom)||0,l=Math.min(t-o-s,this._previewRoom()??1/0),p=Math.max(300,Math.floor(l-(r?0:16))),h=e.clientWidth,g=h-this._space.width;g>0&&g<=Ca&&(h=this._space.width),this._space={width:h,height:p},this._wide=h>=600&&h>p*1.05,this._settle()}}_previewRoom(){if(!this.preview&&!this.editMode)return null;let e=this;for(;e=e.assignedSlot??(e instanceof ShadowRoot?e.host:e.parentNode);){if(!(e instanceof HTMLElement))continue;let t=getComputedStyle(e);if(/auto|scroll/.test(t.overflowY))return e.clientHeight-parseFloat(t.paddingTop)-parseFloat(t.paddingBottom)}return null}_settle(){let e=this._watched,{width:t,height:r}=this._space;if(!e||!t||e.classList.contains("wide")!==this._wide)return;let i=[...e.querySelectorAll(".tn-title, .alert-text, .tn-note, .tn-white, .tn-next, .hud-light .name")],o=[t,r,this._options.size,e.className,...i.map(u=>u.textContent)].join("|");if(o===this._fitted)return;this._fitted=o;let s=(u,y)=>e.style.setProperty(u,`${y.toFixed(3)}px`),l=(u,y,F)=>Math.min(F,Math.max(u,y)),p=u=>(this._wide?200:170)*u,h=u=>(s("--px",u),s("--fit",0),s("--house",p(u)),e.offsetHeight),g=this._wide?l(.6,Math.min(t/1280,r/744),5):l(.6,Math.min(t/390,r/700),3);for(let u=0;u<5&&g>.6;u++){let y=h(g);if(y<=r)break;g=Math.max(.6,g*Math.min(.96,r/y))}g*=this._options.size/100;let k=r-h(g),$=this.layout==="panel",b=e.querySelector(".tn-house.flat")!==null,E=t*(b?9/16:$?1:2/3);s("--house",l(p(g),p(g)+k,Math.max(p(g),E))),s("--fit",$?r:this._wide?Math.min(r,t*.62):0)}connectedCallback(){super.connectedCallback(),this._now=new Date,this._tick=setInterval(()=>this._now=new Date,5e3),window.addEventListener("resize",this._measure)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._tick),clearTimeout(this._armTimer),this._emergencyArmed=!1,window.removeEventListener("resize",this._measure),this._sizeWatch.disconnect(),this._watched=null}updated(e){super.updated(e);let t=this.renderRoot.querySelector(".tn");t!==this._watched?(this._sizeWatch.disconnect(),this._watched=t,this._fitted="",t&&this._sizeWatch.observe(t),this._measure()):this._settle()}getGridOptions(){return{rows:"auto",columns:"full",min_columns:6}}setConfig(e){let t=He(e);super.setConfig(e),this._options=t}static getConfigForm(){let e=R.getConfigForm();return{schema:Tt(e.schema.filter(t=>t.name!=="show_lights")),computeLabel:t=>Et[t.name]??e.computeLabel(t),computeHelper:t=>St[t.name]}}static getStubConfig(){return{look:"classic",accent:"look",backdrop:"auto",view:"auto",size:100,house_size:100,motion:"auto",dim:!0}}getCardSize(){return 10}_isMoving(e){return e||this._options.motion==="off"||this._options.look==="eink"?!1:this._options.motion==="on"||!window.matchMedia("(prefers-reduced-motion: reduce)").matches}_isDim(e,t){if(this._options.look==="eink"||!this._options.dim||this._now.getTime()<this._awakeUntil||e.lights.length===0)return!1;let r=this.hass.states["sun.sun"]?.state;return(r?r==="below_horizon":t<6||t>=21)&&e.lights.every(o=>he(o,t)&&this.hass.states[o.lightEntity]?.state!=="on")}_headline(e,t){let r=e.lights.find(l=>l.currentEventName)??e.lights[0];if(!r)return{label:"ChromaCal",title:"No lights yet",colors:[]};if(e.globals.emergencyOn)return{label:"Right now",title:"Emergency Mode",colors:["#ff0000","#0000ff"]};if(e.lights.every(l=>l.overrideSource==="force_white"))return{label:"Right now",title:"Force White",colors:["#ffd9a8"]};let i=r.currentEventType==="default"?"Everyday lights":r.currentEventName??"Nothing planned",o=r.currentColors;if(he(r,t))return r.scheduleEndTime!==null&&A(r,t)>=v(r.scheduleEndTime)?{label:"Lights are off for the night",title:i,colors:o}:{label:"Tonight",title:i,colors:o};let s=_e(r);return s&&A(r,t)>=v(s.startTime)?{label:`Until ${H(s.endTime)}`,title:"Warm white",colors:[j(r).color]}:{label:"Right now",title:i,colors:o}}_renderNext(e,t){let r=e.upcomingEvents.find(l=>!l.isToday&&!l.permanentSkip?.isOn),i=Me(e.lights),o=i?.scheduleEndTime,s=i&&o&&A(i,t)<v(o);return c`<div class="tn-next">
      ${s?c`<div>Lights off at ${H(o)}</div>`:d}
      ${r?c`<div>
            Next: ${r.icon} ${r.name},
            ${new Date(`${r.date}T00:00`).toLocaleDateString(this.hass.locale?.language,{weekday:"short",month:"short",day:"numeric"})}
          </div>`:d}
    </div>`}_renderBigWhite(e){let t=e.lights.filter(i=>i.forceWhiteEntityId);if(t.length===0)return d;let r=t.filter(i=>i.overrideSource==="force_white");return c`<div class="tn-white">
      ${r.length<t.length?c`<button @click=${()=>t.forEach(i=>this._fireForceWhiteCustom(i.lightEntity))}>
            Force White
          </button>`:d}
      ${r.length>0?c`<button class="on" @click=${()=>r.forEach(i=>this._resumeLight(i.lightEntity))}>
            Stop White
          </button>`:d}
    </div>`}_renderStage(e,t,r,i,o,{label:s,title:l},p,h){let{hide:g}=this._options,k=this._options.look,$=gt[k];$.parts.includes("light")&&!e.globals.emergencyOn&&(p=null);let b=this._isMoving(r),E=this.hass.locale?.language,u=new Intl.DateTimeFormat(E,{hour:"numeric",minute:"2-digit",hour12:X()}).formatToParts(this._now),y=u.find(O=>O.type==="dayPeriod")?.value,F=u.filter(O=>O.type!=="dayPeriod").map(O=>O.value).join("").trim(),I=g.has("countdown")?null:rt(e.lights,t),ae=this.hass.states["sun.sun"]?.state,fe=ae?ae==="above_horizon":t>=7&&t<18,ge=this._backdrop(e),Yt=k!=="clock"&&!g.has("house");return c`<ha-card>
      <div
        class="tn hud ${k} ${$.parts} ${fe?"day":""} ${h} ${e.globals.emergencyOn?"alarm":""}"
        style=${me(p?{"--hud":p,"--hud-soft":`${p}47`}:{})}
        @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
      >
        ${i?c`<div class="tn-glow" style="background: ${i}"></div>`:d}
        ${ge?vt(ge.scene,ge.quiet,fe):ut(k,fe)}
        <div class="hud-floor"></div>
        <div class="hud-stars"></div>
        <div class="hud-visor"></div>
        ${this._renderFx(e,r,o)}
        <div class="hud-grid">
          ${Yt?c`<div class="tn-house ${this._shows2d(e)?"flat":""}">
                ${e.houseView.path2d||e.houseView.path3d?c`${k==="globe"&&b?Ee("snow",[]):d}
                      ${this._renderHouse(e,{look:$.house,tint:($.house==="toon"?null:p)??$.tint??"",paper:$.paper,calm:!b,sway:this._options.sway&&k!=="eink",fill:!0,zoom:this._options.houseSize,glow:k==="eink"?0:this._options.lightGlow})}
                      ${k==="hud"?c`<div class="hud-scan"></div>`:d}`:c`<div class="tn-orbs in-stage">
                      ${e.lights.map(O=>c`<div>${this._renderOrb(O,"full")}<span>${O.lightName}</span></div>`)}
                    </div>`}
              </div>`:d}
          <div class="hud-left">
            <div class="hud-dial">
              <div class="hud-time">
                ${ot(I,o)}
                <div class="hud-clock">
                  <div class="time">${F}</div>
                  ${y?c`<div class="ampm">${y}</div>`:d}
                  <div class="date">
                    ${this._now.toLocaleDateString(E,{weekday:"short",month:"short",day:"numeric"})}
                  </div>
                </div>
              </div>
              ${it(I,o)}
              ${I?c`<div class="hud-count">${nt(I)}</div>`:d}
            </div>
            ${g.has("lights")||k==="clock"?d:st(e,O=>this.hass.states[O.lightEntity]?.state,O=>this._renderOrb(O,"full"))}
            ${this._renderEmergency(e)}
          </div>
          <div class="hud-mid">${this._renderAlerts(e)}${this._renderEffectNote(e)}</div>
          <div class="hud-right">
            <div class="hud-box hud-event tn-event">
              <div class="tn-label">${s}</div>
              <div class="tn-title">${l}</div>
              ${this._renderChips(o)}
            </div>
            ${g.has("next")?d:c`<div class="hud-box hud-next">${this._renderNext(e,t)}</div>`}
            ${this._renderBigWhite(e)}
          </div>
        </div>
        <div class="tn-dim"></div>
      </div>
    </ha-card>`}_shows2d(e){let t=this._config.view;return t==="2d"||t==="3d"?t==="2d":(this.renderRoot.querySelector("chromacal-house-view")?.shownView??e.houseView.mode)==="2d"}_renderEmergency(e){let{emergencyEntityId:t,emergencyOn:r}=e.globals;if(!t||this._options.hide.has("emergency")&&!r)return d;let i=this._emergencyArmed&&!r;return c`<button
      class="tn-emergency ${r?"on":""} ${i?"armed":""}"
      title="Flashes an alert pattern on every light until you stop it"
      aria-live="polite"
      @click=${()=>{if(clearTimeout(this._armTimer),r||i){this._emergencyArmed=!1,this._toggleSwitch(t,r);return}this._emergencyArmed=!0,this._armTimer=setTimeout(()=>this._emergencyArmed=!1,5e3)}}
    >
      ${r?"Stop Emergency Mode":i?"Tap again to start":"Emergency Mode"}
    </button>`}_renderEffectNote(e){let{effect:t,motion:r}=this._options;if(!(this.preview||this.editMode)||t==="off")return d;let i=this._isMoving(!1)?this._effectNow(e)?null:"No effect matches tonight. It will show on holidays like Christmas and Halloween.":this._options.look==="eink"?"The E-ink style never moves, so holiday effects don't show in it.":r==="off"?"Holiday effects need Movement. Change Movement from Hold still to see them.":"This device asks for less motion, so holiday effects are off here. Set Movement to Always move to see them.";return i?c`<div class="tn-note" role="status">${i}</div>`:d}_renderChips(e){return this._options.hide.has("colors")?d:c`<div class="tn-colors">${e.map(t=>c`<span style="background: ${t}"></span>`)}</div>`}_backdrop(e){if(this._options.look!=="holiday")return null;let t=e.lights.find(r=>r.currentEventName);return bt(this._options.backdrop,t?.currentEventName??null,!t||t.currentEventType==="default",this._now,this.hass.config?.latitude)}_effectNow(e){let{effect:t}=this._options,r=t==="auto"?this._backdrop(e):null;return r?r.quiet?null:r.scene.effect??null:dt(t,e.lights.find(i=>i.currentEventName)?.currentEventName??null)}_renderFx(e,t,r){return!this._isMoving(t)||e.globals.emergencyOn?d:Ee(this._effectNow(e),r)}render(){if(!this.hass)return d;Y(K(this.hass.locale));let e=P(this.hass),t=this._now.getHours()+this._now.getMinutes()/60,{label:r,title:i,colors:o}=this._headline(e,t),s=this.hass.locale?.language,l=o.filter(I=>/^#[0-9a-f]{6}$/i.test(I)),p=["25% 30%","75% 35%","50% 80%","15% 75%"].map((I,ae)=>l.length?`radial-gradient(circle at ${I}, ${l[ae%l.length]}, transparent 38%)`:""),{look:h,hide:g,flip:k}=this._options,$=g.has("glow")?"":p.filter(Boolean).join(", "),b=this._isDim(e,t),E=e.globals.emergencyOn?null:Mt(this._options.accent,l),u=[b&&"dim",this._isMoving(b)&&"moving",this._wide&&"wide",k&&"flip"].filter(Boolean).join(" ");if(h!=="classic")return this._renderStage(e,t,b,$,l,{label:r,title:i},E,u);let y=!g.has("house")&&!!(e.houseView.path2d||e.houseView.path3d),F=this._shows2d(e);return c`
      <ha-card>
        <div
          class="tn ${u} ${y&&!F?"roomy":""}"
          style=${me(E?{"--tn-accent":E}:{})}
          @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
        >
          ${$?c`<div class="tn-glow" style="background: ${$}"></div>`:d}
          ${this._renderFx(e,b,l)}
          <div class="tn-top">
            <div>
              <div class="tn-clock">
                ${this._now.toLocaleTimeString(s,{hour:"numeric",minute:"2-digit",hour12:X()})}
              </div>
              <div class="tn-date">
                ${this._now.toLocaleDateString(s,{weekday:"long",month:"long",day:"numeric"})}
              </div>
            </div>
            <div class="tn-event">
              <div class="tn-label">${r}</div>
              <div class="tn-title">${i}</div>
              ${this._renderChips(l)}
            </div>
          </div>
          ${this._renderAlerts(e)} ${this._renderEffectNote(e)}
          <div class="tn-house ${F?"flat":""}">
            ${g.has("house")?d:y?this._renderHouse(e,{look:"clear",calm:!this._isMoving(b),sway:this._options.sway,fill:!0,zoom:this._options.houseSize,glow:this._options.lightGlow}):c`<div class="tn-orbs">
                  ${e.lights.map(I=>c`<div>${this._renderOrb(I,"full")}<span>${I.lightName}</span></div>`)}
                </div>`}
          </div>
          <div class="tn-bottom">
            <div>${g.has("next")?d:this._renderNext(e,t)} ${this._renderEmergency(e)}</div>
            ${this._renderBigWhite(e)}
          </div>
          <div class="tn-dim"></div>
        </div>
      </ha-card>
    `}};L.styles=[...R.styles,_`
      .tn {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-sizing: border-box;
        --px: 1px;
        --house: 200px;
        /* Only read by _measure(). */
        scroll-margin-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
        min-height: var(--fit, 0px);
        padding: calc(20 * var(--px));
        overflow: hidden;
        overflow: clip; /* unlike hidden, lets Force White stick to the screen */
        color: #fff;
        background: #05070d;
        --tn-header: var(--header-height, 56px);
      }

      ha-card {
        overflow: clip;
      }

      :host([layout="panel"]) ha-card {
        border: 0;
        border-radius: 0;
      }

      /* Tonight's colors drifting slowly behind everything. */
      .tn-glow {
        position: absolute;
        inset: -30%;
        filter: blur(70px);
        opacity: 0.38;
        pointer-events: none;
      }

      .tn.moving .tn-glow {
        animation: tn-drift 40s ease-in-out infinite alternate;
      }

      @keyframes tn-drift {
        from {
          transform: translate(-7%, -4%) rotate(-5deg);
        }
        to {
          transform: translate(7%, 5%) rotate(7deg) scale(1.12);
        }
      }

      .tn > :where(:not(.tn-glow):not(.tn-dim):not(.tn-fx)) {
        position: relative;
      }

      .tn-top,
      .tn-bottom,
      .tn .alerts {
        z-index: 1;
      }

      .tn-label {
        color: var(--tn-accent, rgba(255, 255, 255, 0.82));
      }

      .tn-top,
      .tn-bottom {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px 24px;
      }

      .tn-clock {
        font-size: calc(46 * var(--px));
        font-weight: 300;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .tn-date,
      .tn-label,
      .tn-next {
        font-size: max(14px, calc(16 * var(--px)));
      }

      .tn-date,
      .tn-next {
        color: rgba(255, 255, 255, 0.82);
      }

      .tn-event {
        text-align: right;
        margin-left: auto;
      }

      .tn-title {
        font-size: calc(28 * var(--px));
        font-weight: 700;
        line-height: 1.15;
      }

      .tn-colors {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 8px;
      }

      .tn-colors span {
        width: 34px;
        height: 10px;
        border-radius: 5px;
      }

      .tn-house {
        flex: 1;
        display: flex;
        /* Its room is kept before the house has loaded, so nothing jumps. */
        min-height: var(--house);
        align-items: center;
        /* House View keeps its picture this much shorter than the screen. */
        --header-height: calc(100vh - var(--house));
      }

      .tn-house chromacal-house-view {
        display: block;
        width: 100%;
        --hv-display-radius: 16px;
      }

      .tn:not(.hud) .tn-house:not(.flat) chromacal-house-view {
        height: var(--house);
      }

      /* The 3D house takes the whole card, with the words around it. */
      .tn.wide.roomy .tn-house {
        position: absolute;
        inset: calc(50 * var(--px)) calc(90 * var(--px)) calc(20 * var(--px));
        min-height: 0;
      }

      .tn.wide.roomy .tn-house chromacal-house-view {
        height: 100%;
      }

      .tn.wide.roomy .tn-bottom {
        margin-top: auto;
      }

      .tn.wide.roomy .tn-top,
      .tn.wide.roomy .tn-bottom {
        pointer-events: none;
      }

      .tn.wide.roomy .tn-bottom button {
        pointer-events: auto;
      }

      /* No picture of the house yet: the lights themselves, big. */
      .tn-orbs {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 32px;
        width: 100%;
      }

      .tn-orbs div {
        text-align: center;
      }

      .tn.wide:not(.hud) .tn-clock {
        font-size: calc(88 * var(--px));
      }

      .tn.wide:not(.hud) .tn-title {
        font-size: calc(48 * var(--px));
      }

      .tn.wide .tn-date,
      .tn.wide .tn-label,
      .tn.wide .tn-next {
        font-size: max(14px, calc(19 * var(--px)));
      }

      .tn-emergency {
        min-height: calc(44 * var(--px));
        margin-top: calc(8 * var(--px));
        padding: 0 calc(16 * var(--px));
        font: inherit;
        font-size: max(14px, calc(15 * var(--px)));
        color: #ffb3b3;
        background: rgba(40, 6, 10, 0.75);
        border: 1px solid #ff6b6b;
        border-radius: calc(10 * var(--px));
        cursor: pointer;
      }

      .tn-emergency.armed,
      .tn-emergency.on {
        font-weight: 700;
        color: #fff;
        background: #b3261e;
      }

      .tn-note {
        padding: 10px 14px;
        font-size: 15px;
        color: #1a1206;
        background: #ffd98a;
        border-radius: 8px;
      }

      .tn .alerts {
        font-size: max(14px, calc(15 * var(--px)));
      }

      .tn-orbs .orb {
        width: calc(110 * var(--px));
        height: calc(110 * var(--px));
        margin: 0 auto 14px;
      }

      .tn-white {
        display: flex;
        gap: 10px;
        margin-left: auto;
      }

      /* However long the page gets (a phone, a list of alerts), Force White
       * stays on the screen. */
      .tn .tn-white {
        position: sticky;
        top: calc(var(--tn-header) + 8px);
        bottom: calc(12px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)));
        z-index: 2;
      }

      .tn.wide:not(.hud) .tn-bottom {
        position: sticky;
        bottom: calc(12px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)));
        z-index: 2;
      }

      /* Out of its row, so it can stick to the whole card's height. */
      .tn:not(.hud):not(.wide) .tn-bottom {
        display: contents;
      }

      .tn-white button {
        min-height: calc(64 * var(--px));
        padding: 0 calc(32 * var(--px));
        font: inherit;
        font-size: calc(20 * var(--px));
        font-weight: 700;
        color: #1a1206;
        background: #ffe2b8;
        border: 0;
        border-radius: 16px;
        cursor: pointer;
      }

      .tn-white button.on {
        color: #fff;
        background: #33363d;
        box-shadow: 0 0 0 2px #ffe2b8 inset;
      }

      /* Shade only: taps go straight through it to the buttons. */
      .tn-dim {
        position: absolute;
        inset: 0;
        background: #000;
        opacity: 0;
        transition: opacity 1.5s;
        pointer-events: none;
      }

      .tn.dim .tn-dim {
        opacity: 0.72;
      }

      .tn .alerts {
        margin: 0;
        color: var(--cc-text);
      }

      @media (max-width: 600px) {
        .tn:not(.hud) .tn-event,
        .tn-white {
          margin-left: 0;
          text-align: left;
        }

        .tn-colors {
          justify-content: flex-start;
        }

        .tn-white,
        .tn-white button {
          flex: 1 1 100%;
        }
      }
    `,ct,ht,mt,xt,ft,pt],m([C({reflect:!0})],L.prototype,"layout",2),m([w()],L.prototype,"_now",2),m([w()],L.prototype,"_awakeUntil",2),m([w()],L.prototype,"_options",2),m([C({type:Boolean})],L.prototype,"preview",2),m([C({type:Boolean})],L.prototype,"editMode",2),m([w()],L.prototype,"_wide",2),m([w()],L.prototype,"_emergencyArmed",2),L=m([W("chromacal-tonight-card")],L);function Aa(){try{let a=JSON.parse(localStorage.getItem(Kt)??"null");return a?.day!==new Date().toDateString()||!Array.isArray(a.ids)?[]:a.ids.filter(n=>typeof n=="string")}catch{return[]}}function Ve(a,n){return(e,t)=>{try{let r=P(e);return n&&!r.houseView.path2d&&!r.houseView.path3d?null:r.lights.some(o=>o.lightEntity===t||o.scheduleEntityId===t||Q(e,o.lightEntity).includes(t))?{config:{type:`custom:${a}`}}:null}catch{return null}}}window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights.",getEntitySuggestion:Ve("chromacal-card",!1)});window.customCards.push({type:"chromacal-house-card",name:"ChromaCal House",description:"Your house in 2D or 3D, glowing in your lights' live colors.",getEntitySuggestion:Ve("chromacal-house-card",!0)});window.customCards.push({type:"chromacal-tonight-card",name:"ChromaCal Tonight",description:"Full screen for a wall tablet: the time, tonight's holiday, your house and a big Force White.",getEntitySuggestion:Ve("chromacal-tonight-card",!1)});export{U as ChromaCalCard,R as ChromaCalHouseCard,x as ChromaCalPanel,L as ChromaCalTonightCard};
