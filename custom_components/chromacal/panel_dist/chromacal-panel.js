import{a as c,b as V,c as Ie,d,e as Ae,f as ze,g as De,h as _,i as J,j as N,k as T,l as x,n as Ne,o as D,p as B}from"./chunk-2ZWAKG44.js";import{a as f}from"./chunk-JFKSI6I7.js";var He="important",Pt=" !"+He,ce=ze(class extends De{constructor(a){if(super(a),a.type!==Ae.ATTRIBUTE||a.name!=="style"||a.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(a){return Object.keys(a).reduce((r,e)=>{let t=a[e];return t==null?r:r+`${e=e.includes("-")?e:e.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${t};`},"")}update(a,[r]){let{style:e}=a.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(r)),this.render(r);for(let t of this.ft)r[t]==null&&(this.ft.delete(t),t.includes("-")?e.removeProperty(t):e[t]=null);for(let t in r){let n=r[t];if(n!=null){this.ft.add(t);let i=typeof n=="string"&&n.endsWith(Pt);t.includes("-")||i?e.setProperty(t,i?n.slice(0,-11):n,i?He:""):e[t]=n}}return Ie}});function We(a){let[r,e]=a.split(":").map(Number);return r*60+e}function Pe(a){return a>=960?a:a+1440}function Re(a){return Pe(Math.round(a*60))}function v(a){return Pe(We(a))}var Vt=20,Bt=10,qt=1.25,jt=20,Ut=720,Fe=30;function L(a,r){let e=Math.round(r*60)%1440;if(e>=960)return e;let t=e+1440,n=a.scheduleEndTime!==null?v(a.scheduleEndTime):null;return n!==null&&t<n?t:e}var le=30;function Kt(a){if(a.scheduleEndTime===null)return null;let r=v(a.scheduleEndTime);return a.verifyOffEnabled?r+le:r}function Ve(a,r){let e=L(a,r),t=a.scheduleEndTime!==null?v(a.scheduleEndTime):null,n=Kt(a);if(t!==null&&n!==null&&e>=n&&a.segments.length>0){let h=Math.min(...a.segments.map(p=>v(p.startTime)));return{startMin:h,spanMin:Math.max(t-h,Fe)}}let i=Math.max(n!==null?n+Vt-e:Ut,Fe),o={startMin:e,spanMin:i},l=te(a)?.startTime??a.segments[0]?.startTime;if(l!==void 0){let h=v(l)-jt,p=(h-e)/i*100,g=Bt+qt*((h-e)/60);h>e&&p>g&&(o.breakMin=h,o.breakPct=g)}return o}function de(a,r){let e=r.startMin+r.spanMin,t;return r.breakMin!==void 0&&r.breakPct!==void 0?t=a<=r.breakMin?(a-r.startMin)/(r.breakMin-r.startMin)*r.breakPct:r.breakPct+(a-r.breakMin)/(e-r.breakMin)*(100-r.breakPct):t=(a-r.startMin)/r.spanMin*100,Math.max(0,Math.min(100,t))}function Z(a,r,e){let t=de(v(a),e),n=de(v(r),e);return{leftPct:t,widthPct:Math.max(0,n-t)}}var pe=!1;function j(a){let r=a?.time_format;if(r==="12")return!0;if(r==="24")return!1;let e=r==="system"?void 0:a?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function U(a){pe=a}function K(){return pe}function C(a){let r=/^(\d{1,2}):(\d{2})$/.exec(a);if(!pe||!r)return a;let e=Number(r[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${r[2]} ${t}`}function H(a,r){return`${C(a)}\u2013${C(r)}`}function q(a){let r=Math.round(a*60)%1440,e=Math.floor(r/60),t=r%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function he(a,r){if(r===null)return null;let e=v(r)-a;if(e<=0)return null;let t=Math.floor(e/60),n=e%60;return t>0?`${t}h ${n}m`:`${n}m`}function ue(a,r){let e=((We(a)+r)%1440+1440)%1440,t=Math.floor(e/60),n=e%60;return`${String(t).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function ee(a){if(a<=0)return"0 sec";let r=Math.floor(a/60),e=a%60;return r>0?`${r} min${e>0?` ${e} sec`:""}`:`${e} sec`}function ge(a){if(a.warmwhiteTime===null)return null;let r=a.warmwhiteTime;for(let e of a.segments)e.isCustom&&v(e.endTime)>v(r)&&(r=e.endTime);return r}function fe(a){let r=Math.min(Math.max(a,1e3),4e4)/100,e=r<=66?255:329.698727446*Math.pow(r-60,-.1332047592),t=r<=66?99.4708025861*Math.log(r)-161.1195681661:288.1221695283*Math.pow(r-60,-.0755148492),n=r>=66?255:r<=19?0:138.5177312231*Math.log(r-10)-305.0447927307,i=o=>Math.round(Math.min(Math.max(o,0),255)).toString(16).padStart(2,"0");return`#${i(e)}${i(t)}${i(n)}`.toUpperCase()}var Yt=2700;function W(a){let r=a.warmwhiteKelvin??Yt,e=a.warmwhiteBrightness??100,t=e<100?`Warm White (${r}K, ${e}%)`:`Warm White (${r}K)`;return{color:fe(r),label:t}}function me(a){let r=ge(a);return!a.warmwhiteEnabled||r===null||a.scheduleEndTime===null||v(r)>=v(a.scheduleEndTime)?null:{startTime:r,endTime:a.scheduleEndTime}}function Be(a,r,e,t=9){let n=L(a,r),i=[],o=a.segments.reduce((u,w)=>!u||v(w.endTime)>v(u.endTime)?w:u,void 0);if(o){let u=v(o.endTime),w=a.scheduleEndTime!==null?v(a.scheduleEndTime):null;w!==null&&u<w?(i.push({label:"WARM",time:o.endTime,windowMinutes:u,emphasize:!1,priority:0}),i.push({label:"OFF",time:a.scheduleEndTime,windowMinutes:w,emphasize:!0,priority:0})):i.push({label:"OFF",time:o.endTime,windowMinutes:u,emphasize:!0,priority:0})}a.verifyOffEnabled&&a.scheduleEndTime!==null&&i.push({label:"CHECK",time:ue(a.scheduleEndTime,le),windowMinutes:v(a.scheduleEndTime)+le,emphasize:!1,priority:2});let s=te(a);if(s){let u=v(s.startTime);u>n&&i.push({label:"FADE",time:s.startTime,windowMinutes:u,emphasize:!1,priority:2})}if(i.push({label:"NOW",time:q(r),windowMinutes:n,emphasize:!1,priority:1}),a.sunsetHour!==null){let u=Re(a.sunsetHour);u>n&&i.push({label:"SUNSET",time:q(a.sunsetHour),windowMinutes:u,emphasize:!1,priority:2})}let l=a.segments[0];if(l){let u=v(l.startTime),w=a.sunsetHour!==null&&Math.abs(u-Re(a.sunsetHour))<=1;u>n&&!w&&i.push({label:"COLORS",time:l.startTime,windowMinutes:u,emphasize:!1,priority:2})}let h=e.startMin+e.spanMin,g=i.filter(u=>u.windowMinutes>=e.startMin&&u.windowMinutes<=h).map(u=>({...u,leftPct:de(u.windowMinutes,e)})),y=[...g].sort((u,w)=>u.priority-w.priority||u.windowMinutes-w.windowMinutes),k=[[],[]],m=new Map,$=(u,w)=>k[u].every(z=>Math.abs(w-z)>=t);for(let u of y){let w=$(0,u.leftPct)?0:$(1,u.leftPct)?1:null;w!==null?(k[w].push(u.leftPct),m.set(u,{row:w,bare:!1})):m.set(u,u.priority===0?{row:1,bare:!1}:{row:0,bare:!0})}return g.sort((u,w)=>u.windowMinutes-w.windowMinutes).map(u=>({label:u.label,time:u.time,windowMinutes:u.windowMinutes,leftPct:u.leftPct,emphasize:u.emphasize,bare:m.get(u)?.bare??!1,row:m.get(u)?.row??0,align:u.leftPct<=2?"start":u.leftPct>=98?"end":"center"}))}function te(a){let r=a.segments[0];if(!r)return null;let e=v(r.startTime),t=null;if(a.sunsetFadeEnabled&&a.sunsetHour!==null&&a.sunsetFadeOffsetMin){let o=Math.round((a.sunsetHour-a.sunsetFadeOffsetMin/60)*60);t=Math.max(o,960)}else a.fadeIn&&(t=Math.max(e-a.fadeIn/60,960));if(t===null||t>=e)return null;let n=o=>{let s=(Math.round(o)%1440+1440)%1440;return`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`},i=a.sunsetFadeEnabled?W(a).color:r.colors[0]??"#888";return{startTime:n(t),endTime:r.startTime,color:i}}function ve(a){let r=null;for(let e of a)e.scheduleEndTime!==null&&(!r||v(e.scheduleEndTime)>v(r.scheduleEndTime))&&(r=e);return r}function Ue(a,r){let e=ve(a),t=a.flatMap(s=>[...s.sunsetHour!==null?[Math.round(s.sunsetHour*60)]:[],...s.segments.map(l=>v(l.startTime))]);if(!e||t.length===0)return null;let n=Math.min(...t),i=v(e.scheduleEndTime),o=L(e,r);return i<=n||o>=i?null:o<n?{until:"on",minutes:n-o,left:1}:{until:"off",minutes:i-o,left:(i-o)/(i-n)}}function Ke({until:a,minutes:r}){let e=Math.max(1,Math.round(r)),t=Math.floor(e/60),n=e%60,i=[t?`${t} hr`:"",n?`${n} min`:""].filter(Boolean).join(" ");return`Lights ${a} in ${i}`}function Ye(a,r){let e=r.length?r:["#7fe9ff"],n=(a?.until==="off"?a.left*100:0)/e.length;return c`<svg class="hud-ring" viewBox="0 0 200 200" aria-hidden="true">
    <circle class="ticks" cx="100" cy="100" r="95" pathLength="360"></circle>
    <circle class="arcs" cx="100" cy="100" r="88" pathLength="360"></circle>
    <circle class="track" cx="100" cy="100" r="79"></circle>
    ${e.map((i,o)=>n>0?V`<circle class="left" cx="100" cy="100" r="79" pathLength="100" stroke=${i}
            stroke-dasharray="${Math.max(n-.8,.2)} 100" stroke-dashoffset=${-o*n}></circle>`:d)}
  </svg>`}var qe=10;function Ge(a,r){if(a?.until!=="off")return d;let e=r.length?r:["#ffd75e"],t=Math.max(1,Math.ceil(a.left*qe));return c`<div class="hud-bar" aria-hidden="true">
    ${Array.from({length:qe},(n,i)=>c`<span style=${i<t?`background: ${e[i%e.length]}`:""}></span>`)}
  </div>`}var je=6;function Qe(a,r,e){let t=i=>{if(i.overrideSource==="force_white")return"White";let o=r(i);return o==="on"?"On":o==="off"?"Off":"Not answering"},n=a.lights.length-je;return c`<div class="hud-box hud-lights">
    ${a.lights.slice(0,je).map(i=>c`<div class="hud-light">${e(i)}<span class="name">${i.lightName}</span><b>${t(i)}</b></div>`)}
    ${n>0?c`<div class="hud-light more">and ${n} more</div>`:d}
  </div>`}var Xe=_`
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
`;var Je={"Christmas Eve":"snow","Christmas Day":"snow","Advent / Christmas Season":"snow","New Year's Eve":"fireworks","New Year's Day":"fireworks","Independence Day":"fireworks","Canada Day":"fireworks","Valentine's Day":"hearts",Halloween:"bats",Thanksgiving:"leaves","Thanksgiving (Canada)":"leaves","St. Patrick's Day":"clovers","St. Patrick's Day (Ireland)":"clovers","Mardi Gras / Fat Tuesday":"confetti","Carnival / Mardi Gras":"confetti"};function Ze(a,r){return a==="off"?null:a!=="auto"?a:r&&Object.keys(Je).includes(r)?Je[r]:null}var Gt={hearts:"\u2665",bats:"\u{1F987}",leaves:"\u{1F342}",clovers:"\u2618"},R=(a,r)=>{let e=Math.sin((a+1)*127.1+r*311.7)*43758.5453;return e-Math.floor(e)};function be(a,r){if(!a)return d;let e=r.length?r:["#ffffff"];return c`<div class="tn-fx ${a}" aria-hidden="true">
    ${Array.from({length:a==="fireworks"?6:a==="bats"?7:a==="snow"?40:18},(n,i)=>{let o=a==="fireworks"?4+R(i,3)*3:11+R(i,3)*13,s=[`left: ${Math.round(R(i,1)*100)}%`,`top: ${a==="fireworks"?12+Math.round(R(i,2)*40):a==="bats"?6+Math.round(R(i,2)*45):0}%`,`--size: ${(.6+R(i,4)*.8).toFixed(2)}`,`animation-duration: ${o.toFixed(1)}s`,`animation-delay: -${(R(i,5)*o).toFixed(1)}s`,...a==="fireworks"||a==="confetti"?[`color: ${e[i%e.length]}`]:[]].join("; ");return c`<i style=${s}>${Gt[a]??d}</i>`})}
  </div>`}var et=_`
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
`;var tt=_`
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
`;var nt={hud:{house:"hologram",parts:""},retro:{house:"pixel",parts:""},clock:{house:"clear",parts:""},holiday:{house:"clear",parts:"kit plain bare"},globe:{house:"clear",parts:"kit plain"},glass:{house:"clear",parts:"kit plain bare"},liquid:{house:"clear",parts:"kit plain bare"},starship:{house:"hologram",tint:"#ffb27a",parts:"kit plain"},visor:{house:"hologram",tint:"#9ad8ff",parts:"kit"},synthwave:{house:"hologram",tint:"#ff7ad9",parts:"kit plain"},terminal:{house:"hologram",tint:"#5dff8b",paper:"#031207",parts:"kit plain bare"},desktop:{house:"clear",parts:"kit plain bare light"},blueprint:{house:"hologram",tint:"#e8f2ff",paper:"#15438a",parts:"kit"},wood:{house:"clear",parts:"kit plain bare"},eink:{house:"hologram",tint:"#1b1b1b",paper:"#d2cfc3",parts:"kit plain bare light"}},at=_`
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
  .eink { --hv-tone: grayscale(1) contrast(1.3) brightness(1.5); }
`;var I=["#3d86cf","#86bcec","#d6ebfa"],ne=["#070b22","#141d47","#33427d"],xe=["#1f5a37","#17452b"],we=["#c9d8ec","#a9bedb"],ae={winter:{label:"Winter",night:ne,day:["#7fa6cc","#b4cde4","#eaf2f9"],hills:we,stand:["\u{1F332}","\u26C4","\u{1F332}"],effect:"snow"},spring:{label:"Spring",night:ne,day:I,hills:["#3f8a45","#2f6f39"],fly:["\u{1F98B}","\u{1F41D}","\u{1F98B}"],stand:["\u{1F337}","\u{1F33C}","\u{1F337}","\u{1F338}"]},summer:{label:"Summer",night:["#0a1030","#2b2a63","#a0526b"],day:["#1f7fd6","#6cbcf2","#ffe6b0"],hills:["#4b8f3a","#397530"],fly:["\u{1F426}","\u{1F98B}"],stand:["\u{1F33B}","\u{1F349}","\u{1F33B}"]},fall:{label:"Fall",night:["#120c1f","#3a2140","#9a4b2f"],day:["#6f9fc4","#e0b98a","#f2d3a0"],hills:["#8a5a24","#6d431b"],stand:["\u{1F33E}","\u{1F383}","\u{1F33E}"],effect:"leaves"},christmas:{label:"Christmas",night:["#050a22","#0f1f4d","#28407a"],day:["#7fa6cc","#b4cde4","#eaf2f9"],hills:we,trim:{kind:"bulbs",colors:["#ff3b3b","#28c14c","#ffd23f","#3f8cff"]},fly:["\u{1F98C}\u{1F98C}\u{1F6F7}"],stand:["\u{1F384}","\u{1F381}","\u26C4","\u{1F384}"],effect:"snow"},newyear:{label:"New Year",night:["#04040f","#15123a","#3a2a66"],day:I,hills:["#2a2f55","#1d2142"],trim:{kind:"pennants",colors:["#ffd75e","#e8e8f2"]},fly:["\u{1F388}","\u{1F388}"],stand:["\u{1F942}","\u{1F389}","\u{1F37E}"],effect:"fireworks"},valentine:{label:"Valentine's Day",night:["#2a0720","#6d1a45","#c44a74"],day:["#f2a6c0","#f9c9d8","#fff0f4"],hills:["#a83a63","#86294c"],trim:{kind:"pennants",colors:["#ff4d7a","#ffd3df"]},fly:["\u{1F47C}\u{1F3F9}","\u{1F498}","\u{1F47C}\u{1F3F9}"],stand:["\u{1F339}","\u{1F48C}","\u{1F339}"],effect:"hearts"},mardigras:{label:"Mardi Gras",night:["#160628","#3f1465","#7a3a86"],day:["#7d4bb0","#b48ad6","#f2e2a0"],hills:["#2c6b3a","#1f512b"],trim:{kind:"pennants",colors:["#7b2fbe","#2fa84f","#f2c230"]},fly:["\u{1F388}"],stand:["\u{1F3AD}","\u{1F3BA}","\u{1F3B7}"],effect:"confetti"},stpatrick:{label:"St. Patrick's Day",night:["#04160f","#0d3a26","#2b6b45"],day:I,hills:["#2fa04c","#237d3b"],trim:{kind:"pennants",colors:["#2fa84f","#f7f7f2","#f28a2e"]},stand:["\u{1F340}","\u{1F308}","\u{1F3A9}"],effect:"clovers"},easter:{label:"Easter",night:["#17143a","#47407f","#c08fb4"],day:["#8fc7ee","#cfe6f7","#fdf0d8"],hills:["#6fb35a","#569a45"],trim:{kind:"pennants",colors:["#ffb7d2","#b9e3ff","#fff0a8","#c9f0c0"]},fly:["\u{1F98B}","\u{1F426}"],stand:["\u{1F337}","\u{1F430}","\u{1F95A}","\u{1F423}","\u{1F337}"]},july4:{label:"Fourth of July",night:["#050a22","#101c50","#4a2350"],day:I,hills:xe,trim:{kind:"fans",colors:["#1f3f94","#ffffff","#c8232c"]},fly:["\u{1F985}","\u{1F985}","\u{1F985}"],stand:["flag","\u{1F5FD}","\u{1F941}","\u{1F32D}","flag"],effect:"fireworks"},canada:{label:"Canada Day",night:["#14060a","#4a1019","#8a2a30"],day:I,hills:xe,trim:{kind:"pennants",colors:["#d52b1e","#ffffff"]},fly:["\u{1F986}","\u{1F986}"],stand:["\u{1F341}","\u{1F9AB}","\u{1F341}"],effect:"fireworks"},halloween:{label:"Halloween",night:["#0b0614","#2c1245","#b04a16"],day:["#4b3566","#a05a4a","#f0a050"],hills:["#1d1327","#120b1a"],trim:{kind:"pennants",colors:["#f27a1a","#1b1020","#7a3fb0"]},fly:["\u{1F47B}","\u{1F9D9}","\u{1F47B}"],stand:["\u{1F383}","\u{1F578}\uFE0F","\u{1F408}\u200D\u2B1B","\u{1F383}"],effect:"bats"},muertos:{label:"D\xEDa de Muertos",night:["#150a2a","#4a1a5c","#c9562e"],day:["#5a3f94","#c878a8","#f8c070"],hills:["#c9741c","#a35a14"],trim:{kind:"pennants",colors:["#e6308a","#f28a1e","#24b0a8","#7b3fbe","#f2d030"]},fly:["\u{1F98B}","\u{1F98B}"],stand:["\u{1F33C}","\u{1F56F}\uFE0F","\u{1F480}","\u{1F56F}\uFE0F","\u{1F33C}"]},thanksgiving:{label:"Thanksgiving",night:["#160d1c","#4a2430","#b05a2a"],day:["#8fb0c8","#e8c48e","#f6dcae"],hills:["#94601f","#754816"],trim:{kind:"pennants",colors:["#b5521b","#e0a030","#7a3b16"]},stand:["\u{1F33D}","\u{1F983}","\u{1F967}","\u{1F33E}"],effect:"leaves"},hanukkah:{label:"Hanukkah",night:["#050a26","#102a6b","#3c62b0"],day:["#7fa6cc","#b4cde4","#eaf2f9"],hills:we,trim:{kind:"pennants",colors:["#2f6fdf","#ffffff","#c9d3e4"]},stand:["\u2728","\u{1F54E}","\u2728"]},diwali:{label:"Diwali",night:["#120722","#4a1450","#b0501e"],day:I,hills:["#6d2a4a","#521d38"],trim:{kind:"bulbs",colors:["#ffb52e","#ff7a2e","#ffd75e"]},stand:["\u{1FA94}","\u{1FA94}","\u{1FA94}","\u{1FA94}"],effect:"fireworks"},lunar:{label:"Lunar New Year",night:["#1c0408","#6b0f18","#c2401e"],day:["#d8584a","#f0a07a","#fce0b0"],hills:["#7a1a1c","#5c1214"],trim:{kind:"pennants",colors:["#e02a2a","#ffcf3f"]},fly:["\u{1F409}"],stand:["\u{1F3EE}","\u{1F9E7}","\u{1F3EE}"],effect:"fireworks"},pride:{label:"Pride",night:ne,day:I,hills:xe,trim:{kind:"pennants",colors:["#e40303","#ff8c00","#ffed00","#008026","#2a5fd0","#8a2f96"]},fly:["\u{1F388}","\u{1F388}"],stand:["\u{1F308}","\u{1F496}","\u{1F308}"],effect:"confetti"},earth:{label:"Earth Day",night:ne,day:I,hills:["#2f8f4a","#24733a"],fly:["\u{1F426}","\u{1F98B}"],stand:["\u{1F333}","\u{1F30D}","\u{1F333}"]},family:{label:"Mother's and Father's Day",night:["#1a1030","#5c3a70","#e08a90"],day:I,hills:["#5aa04c","#46853b"],fly:["\u{1F98B}"],stand:["\u{1F490}","\u{1F49D}","\u{1F490}"],effect:"hearts"}},ke={auto:"Match tonight",...Object.fromEntries(Object.entries(ae).map(([a,r])=>[a,r.label]))},ye={"Christmas Eve":"christmas","Christmas Day":"christmas","Advent / Christmas Season":"christmas","St. Nicholas Day":"christmas","Boxing Day":"christmas","St. Stephen's Day / Boxing Day":"christmas","New Year's Eve":"newyear","New Year's Day":"newyear","Valentine's Day":"valentine","Mardi Gras / Fat Tuesday":"mardigras","Carnival / Mardi Gras":"mardigras","St. Patrick's Day":"stpatrick","St. Patrick's Day (Ireland)":"stpatrick","Easter Sunday":"easter","Easter Monday":"easter","Independence Day":"july4","Canada Day":"canada",Halloween:"halloween","D\xEDa de Muertos":"muertos",Thanksgiving:"thanksgiving","Thanksgiving (Canada)":"thanksgiving",Hanukkah:"hanukkah",Diwali:"diwali","Lunar New Year":"lunar","Pride Month":"pride","Earth Day":"earth","Mother's Day":"family","Father's Day":"family"};function Qt(a,r){let e=["winter","spring","summer","fall"],t=Math.floor((a.getMonth()+1)%12/3);return e[(t+((r??1)<0?2:0))%4]}function rt(a,r,e,t,n){let i=(l,h)=>l!==null&&Object.keys(h).includes(l),o=i(a,ae)?a:i(r,ye)?ye[r]:Qt(t,n),s=!i(a,ae)&&!e&&r!==null&&!i(r,ye);return{name:o,scene:ae[o],quiet:s}}var Xt=c`<svg class="flag" viewBox="0 0 60 64" aria-hidden="true">
  <rect x="2" y="0" width="3" height="64" rx="1.5" fill="#c9ced8"></rect>
  ${Array.from({length:13},(a,r)=>V`<rect x="5" y=${2+r*2.2} width="52" height="2.3" fill=${r%2?"#fff":"#c8232c"}></rect>`)}
  <rect x="5" y="2" width="22" height="15.4" fill="#1f3f94"></rect>
  ${Array.from({length:20},(a,r)=>V`<circle cx=${8+r%5*4} cy=${4.6+Math.floor(r/5)*3.4} r="0.9" fill="#fff"></circle>`)}
</svg>`;function ot(a,r,e){let[t,n,i]=e?a.day:a.night,o=r?void 0:a.trim;return c`<div class="scene" aria-hidden="true" style="background: linear-gradient(${t}, ${n} 45%, ${i} 78%)">
    ${e?c`<div class="sun"></div>`:c`<div class="moon"></div>`}
    <svg class="hills" viewBox="0 0 1000 200" preserveAspectRatio="none">
      <path d="M0 90 Q170 20 360 80 T720 70 T1000 60 V200 H0Z" fill=${a.hills[0]}></path>
      <path d="M0 130 Q250 80 520 125 T1000 110 V200 H0Z" fill=${a.hills[1]}></path>
    </svg>
    ${o?c`<div class="trim ${o.kind}">
          ${Array.from({length:o.kind==="fans"?9:26},(s,l)=>o.kind==="fans"?c`<span style="--a: ${o.colors[0]}; --b: ${o.colors[1]}; --c: ${o.colors[2]}"></span>`:c`<span style="color: ${o.colors[l%o.colors.length]}"></span>`)}
        </div>`:d}
    ${r?d:(a.fly??[]).map((s,l)=>c`<i class="fly" style="top: ${[10,14,7][l%3]}%; --at: ${28+l*17}%; animation-duration: ${24+l*7}s; animation-delay: -${l*11+5}s"><b>${s}</b></i>`)}
    ${r||!a.stand?d:c`<div class="stand">${a.stand.map(s=>c`<span>${s==="flag"?Xt:s}</span>`)}</div>`}
  </div>`}var it=_`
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
`;var st={classic:"Classic",hud:"Sci-Fi HUD",retro:"Retro 8-bit",clock:"Big clock",holiday:"Holidays and seasons",globe:"Snow globe",glass:"Frosted glass",liquid:"Liquid glass",starship:"Starship panel",visor:"Armor visor",synthwave:"Neon synthwave",terminal:"Green terminal",desktop:"Retro desktop",blueprint:"Blueprint",wood:"Wooden",eink:"E-ink"},ct={auto:"Follow this device's setting",on:"Always move",off:"Hold still"},lt={off:"None",auto:"Match the holiday",snow:"Snow",fireworks:"Fireworks",hearts:"Hearts",bats:"Bats",leaves:"Falling leaves",clovers:"Clovers",confetti:"Confetti in tonight's colors"},dt={house:"The house",countdown:"Countdown to lights off",lights:"List of lights",next:"What's next",colors:"Tonight's color chips",glow:"Glowing background",emergency:"Emergency Mode button"},Jt={look:"The style's own",tonight:"Tonight's color","#7fe9ff":"Ice blue","#6ee7a0":"Green","#ffc861":"Amber","#ff9d6e":"Orange","#ff8d8d":"Red","#ff9ad5":"Pink","#c3a6ff":"Purple",custom:"My own color (pick it below)"},pt=/^#[0-9a-f]{6}$/i;function re(a,r,e,t){if(r==null||r==="")return t;if(typeof r=="string"&&Object.keys(e).includes(r))return r;throw new Error(`"${a}" must be one of: ${Object.keys(e).join(", ")}.`)}function Zt(a){return!Array.isArray(a)||a.length!==3||!a.every(r=>Number.isInteger(r)&&r>=0&&r<=255)?"look":`#${a.map(r=>r.toString(16).padStart(2,"0")).join("")}`}function _e(a){let r=Array.isArray(a.hide)?a.hide:[],e=re("look",a.look,st,"classic");return{look:e,motion:re("motion",a.motion,ct,"auto"),effect:re("effect",a.effect,lt,e==="holiday"?"auto":"off"),scene:re("scene",a.scene,ke,"auto"),size:Math.min(200,Math.max(60,Number(a.size)||100)),houseSize:Math.min(200,Math.max(50,Number(a.house_size)||100)),flip:a.flip===!0,sway:a.sway!==!1,dim:a.dim!==!1,accent:a.accent==="custom"?Zt(a.accent_color):a.accent==="tonight"||typeof a.accent=="string"&&pt.test(a.accent)?a.accent:"look",hide:new Set(r.filter(t=>typeof t=="string"&&Object.keys(dt).includes(t)))}}function ht(a,r){let e=a==="tonight"?r[0]:a;if(!e||!pt.test(e))return null;let t=[1,3,5].map(o=>parseInt(e.slice(o,o+2),16)),n=o=>o/255<=.03928?o/255/12.92:((o/255+.055)/1.055)**2.4,i=()=>.2126*n(t[0])+.7152*n(t[1])+.0722*n(t[2]);for(let o=0;o<12&&i()<.3;o++)t=t.map(s=>Math.round(s+(255-s)*.15));return`#${t.map(o=>o.toString(16).padStart(2,"0")).join("")}`}var ut=a=>Object.entries(a).map(([r,e])=>({value:r,label:e})),Y=(a,r,e={})=>({name:a,selector:{select:{mode:"dropdown",options:ut(r),...e}}}),gt={look:"Style",accent:"Accent color",accent_color:"My own accent color",effect:"Holiday effect",scene:"Backdrop (Holidays and seasons style only)",size:"Size of the words and buttons",house_size:"Size of the 3D house",still:"Lock the house in place (no turning or swaying)",hide:"Hide these (Force White always stays)",flip:"Swap the left and right sides",motion:"Movement",sway:"Sway the 3D house",dim:"Dim the screen after the lights go off"},ft={accent_color:"Only used when Accent color is set to My own color.",effect:"Match the holiday plays tonight's own, like fireworks on July 4. Shows behind the house, and only while Movement is on.",scene:"Match tonight changes with the holiday and the season. Or keep one all year. Your real lights don't change.",house_size:"It fills the screen by itself. This makes it bigger or smaller.",size:"Everything fits the screen by itself. Above 100% it may need scrolling.",still:"Unlocked, drag the house to turn it, and double-tap it to fit it back in view.",motion:"Turns all movement on or off. It rests while the screen is dimmed. Hold still is easier on a slow tablet.",sway:"Turns it gently from side to side while Movement is on, in every style but E-ink."},mt=[Y("look",st),Y("scene",ke),Y("accent",Jt),{name:"accent_color",selector:{color_rgb:{}}},Y("effect",lt),{name:"size",default:100,selector:{number:{min:60,max:200,step:5,mode:"slider",unit_of_measurement:"%"}}},{name:"house_size",default:100,selector:{number:{min:50,max:200,step:5,mode:"slider",unit_of_measurement:"%"}}},{name:"hide",selector:{select:{mode:"list",multiple:!0,options:ut(dt)}}},{name:"flip",selector:{boolean:{}}}],vt=[Y("motion",ct),{name:"sway",default:!0,selector:{boolean:{}}},{name:"dim",default:!0,selector:{boolean:{}}}];var bt="chromacal-effect-favorites",en=1,tn=new Set(["none","off","solid"]);function $e(a,r){let e=a?.states[r]?.attributes.effect_list;return Array.isArray(e)?e.filter(t=>typeof t=="string"&&!tn.has(t.toLowerCase())):[]}var E=class extends J{constructor(){super(...arguments);this.eventName="";this.lights=[];this.saved={};this._entity="";this._filter="";this._error="";this._draft={};this._favorites=nn()}get _light(){return this.lights.find(e=>e.entity===this._entity)??this.lights[0]}_choice(e){return e in this._draft?this._draft[e]:this.saved[e]??null}_close(){this.dispatchEvent(new CustomEvent("close"))}async _call(e,t){this._error="";try{return await this.hass.callService("chromacal",e,t),!0}catch(n){return this._error=n?.message??String(n),!1}}async _save(){for(let[e,t]of Object.entries(this._draft)){if(t===(this.saved[e]??null))continue;let n={event_name:this.eventName,light_entity:e};if(t!==null&&(n.effect=t),!await this._call("set_event_effect",n))return}this._close()}async _remove(e){let t={event_name:this.eventName,light_entity:e};await this._call("set_event_effect",t)&&this._close()}_toggleFavorite(e){this._favorites=this._favorites.includes(e)?this._favorites.filter(t=>t!==e):[...this._favorites,e];try{localStorage.setItem(bt,JSON.stringify(this._favorites))}catch{}}render(){let e=this._light;if(!e)return d;let t=this._choice(e.entity),n=$e(this.hass,e.entity),i=this._filter.trim().toLowerCase(),o=n.filter(p=>p.toLowerCase().includes(i)),s=[...o.filter(p=>this._favorites.includes(p)),...o.filter(p=>!this._favorites.includes(p))],l=t!==null&&!n.includes(t),h=p=>this._draft={...this._draft,[e.entity]:p};return c`
      <div class="overlay" @click=${this._close}>
        <div
          class="dialog"
          role="dialog"
          aria-label="Light effect"
          @click=${p=>p.stopPropagation()}
          @keydown=${p=>p.key==="Escape"&&this._close()}
        >
          <h3>Light effect</h3>
          <p class="muted">${this.eventName}: run one of the light's own effects instead of the colors.</p>

          ${this.lights.length>1?c`<label>Light
                <select
                  @change=${p=>{this._entity=p.target.value,this._filter=""}}
                >
                  ${this.lights.map(p=>c`<option value=${p.entity} ?selected=${p===e}>${p.name}</option>`)}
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
            placeholder="Search ${n.length} effects…"
            aria-label="Search effects"
            .value=${this._filter}
            @input=${p=>this._filter=p.target.value}
          />

          <div class="list" role="radiogroup" aria-label="Effect">
            <button class="row colors" role="radio" aria-checked=${t===null} @click=${()=>h(null)}>
              🎨 Use the event's colors
            </button>
            ${s.map(p=>{let g=this._favorites.includes(p);return c`<div class="item">
                <button class="row" role="radio" aria-checked=${t===p} @click=${()=>h(p)}>
                  ${p}
                </button>
                <button
                  class="star ${g?"on":""}"
                  aria-pressed=${g}
                  aria-label="Favorite ${p}"
                  title=${g?"Remove from favorites":"Keep at the top"}
                  @click=${()=>this._toggleFavorite(p)}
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
                  @click=${()=>this._call("play_effect",{light_entity:e.entity,effect:t,duration_minutes:en})}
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
    `}};E.styles=_`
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
  `,f([T({attribute:!1})],E.prototype,"hass",2),f([T()],E.prototype,"eventName",2),f([T({attribute:!1})],E.prototype,"lights",2),f([T({attribute:!1})],E.prototype,"saved",2),f([x()],E.prototype,"_entity",2),f([x()],E.prototype,"_filter",2),f([x()],E.prototype,"_error",2),f([x()],E.prototype,"_draft",2),f([x()],E.prototype,"_favorites",2),E=f([N("chromacal-effect-picker")],E);function nn(){try{let a=JSON.parse(localStorage.getItem(bt)??"[]");return Array.isArray(a)?a.filter(r=>typeof r=="string"):[]}catch{return[]}}var xt=2e4;function oe(a,r){if(a.sunsetHour===null||a.scheduleEndTime===null)return!1;let e=L(a,r),t=[a.sunsetHour*60,...a.segments.map(n=>v(n.startTime))];return e<Math.min(...t)||e>=v(a.scheduleEndTime)}function wt(a,r,e){let t=[],n=o=>a.states[o]?.state,i=o=>{let s=a.states[o]?.attributes.friendly_name;return typeof s=="string"&&s?s:o};for(let o of r){let s=o.lightEntity,l=o.overrideSource==="force_white";if(l&&oe(o,e)&&t.push({id:`white:${s}`,text:`Force White is still on for ${o.lightName}.`,stopWhite:s}),n(s)==="unavailable"){t.push({id:`gone:${s}`,text:`${o.lightName} isn't answering. Check its power and signal.`});continue}let h=B(a,s);for(let p of h.filter(g=>n(g)==="unavailable"))t.push({id:`gone:${p}`,text:`${i(p)} (in ${o.lightName}) isn't answering. Check its power and signal.`});if(l)for(let p of h.filter(g=>n(g)==="off"))t.push({id:`missed:${p}`,text:`${i(p)} is off, but Force White is on. Press Force White again.`,settle:!0});o.verifyResult==="failed"&&t.push({id:`failed:${s}`,text:`${o.lightName} didn't do what ChromaCal told it to. Check its power and signal.`})}return t}var yt=_`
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
`,P=["native","daylight","twilight","scifi","mono"],Ee={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},kt=_`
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
`;var $t="chromacal_layout",an=["upcoming","house"],G={main:["lights","upcoming","house"],side:["skips","controls","manage"]},Et={lights:"Lights",upcoming:"Upcoming Events",house:"House View",skips:"Tonight's Skips",controls:"Controls",manage:"Manage Skips"},Q={blue:"#2f7fe0",teal:"#12908c",green:"#2e9348",amber:"#b07400",orange:"#d3602a",red:"#d9484b",pink:"#cf489c",purple:"#8a62d9"};function ie(a){return a!=="lights"}function Me(a=!1){return{theme:null,accent:null,open:{upcoming:!0,house:a},order:{main:[...G.main],side:[...G.side]},hidden:[]}}var Mt=[{id:"everything",name:"Everything",about:"All sections, lights on top",layout:{open:{upcoming:!0,house:!1},order:{main:["lights","upcoming","house"],side:["skips","controls","manage"]},hidden:[]}},{id:"house",name:"House first",about:"Your glowing house on top",layout:{open:{upcoming:!0,house:!0},order:{main:["house","lights","upcoming"],side:["controls","skips","manage"]},hidden:[]}},{id:"planner",name:"Planner",about:"Upcoming holidays and skips first",layout:{open:{upcoming:!0,house:!1},order:{main:["upcoming","lights","house"],side:["skips","manage","controls"]},hidden:["house"]}},{id:"simple",name:"Simple",about:"Just the lights and controls",layout:{open:{upcoming:!0,house:!1},order:{main:["lights","upcoming","house"],side:["controls","skips","manage"]},hidden:["upcoming","house","skips","manage"]}}];function St(a,r){return{...a,open:{...r.open},order:{main:[...r.order.main],side:[...r.order.side]},hidden:[...r.hidden]}}function Tt(a,r){let e=(t,n)=>t.length===n.length&&t.every((i,o)=>i===n[o]);return e(a.order.main,r.order.main)&&e(a.order.side,r.order.side)&&e([...a.hidden].sort(),[...r.hidden].sort())}function _t(a,r){let e=G[r],t=Array.isArray(a)?e.filter(n=>a.includes(n)):[];return t.sort((n,i)=>a.indexOf(n)-a.indexOf(i)),[...t,...e.filter(n=>!t.includes(n))]}function Lt(a,r){if(typeof a!="object"||a===null)return r;let{theme:e,accent:t,open:n,order:i,hidden:o}=a,s={...r,open:{...r.open}};if(s.theme=P.find(l=>l===e)??null,s.accent=Object.keys(Q).find(l=>l===t)??null,typeof n=="object"&&n!==null)for(let l of an){let h=n[l];typeof h=="boolean"&&(s.open[l]=h)}if(typeof i=="object"&&i!==null){let{main:l,side:h}=i;s.order={main:_t(l,"main"),side:_t(h,"side")}}return Array.isArray(o)&&(s.hidden=[...G.main,...G.side].filter(l=>ie(l)&&o.includes(l))),s}function Ot(a,r,e,t,n){let i=n[n.indexOf(e)+(t==="up"?-1:1)];if(!i)return a;let o=a.order[r].filter(s=>s!==e);return o.splice(o.indexOf(i)+(t==="up"?0:1),0,e),{...a,order:{...a.order,[r]:o}}}function Ct(a,r){if(!ie(r))return a;let e=a.hidden.includes(r)?a.hidden.filter(t=>t!==r):[...a.hidden,r];return{...a,hidden:e}}async function It(a){if(!a.callWS)return null;try{return(await a.callWS({type:"frontend/get_user_data",key:$t}))?.value??null}catch{return null}}async function Se(a,r){if(a.callWS)try{await a.callWS({type:"frontend/set_user_data",key:$t,value:r})}catch{}}var At="chromacal-panel-theme-preset",Ft="chromacal-hidden-alerts",Te="chromacal-house-view-open",rn=5,on={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},Le=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],zt=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],Dt=0,Nt=["January","February","March","April","May","June","July","August","September","October","November","December"],sn={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},cn=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],Ht={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function Rt(a,r){let e=a.replace("#",""),t=parseInt(e,16),n=t>>16&255,i=t>>8&255,o=t&255;return`rgba(${n}, ${i}, ${o}, ${r})`}function ln(a){return`#${a.map(r=>Math.max(0,Math.min(255,Math.round(r))).toString(16).padStart(2,"0")).join("")}`}var b=class extends J{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(Te)==="1";this._houseViewLoadFailed=!1;this._layout=Me(this._houseViewOpen);this._layoutRequested=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._effectEvent=null;this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText="";this._hiddenAlerts=pn();this._alertSeen=new Map;this._customizing=!1;this._movingLight=null;this._expandedLights=[]}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(At);e&&P.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._isPanel&&(this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:K()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:K()})},1e3))}get _isPanel(){return!0}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}get _usesSavedLayout(){return!0}willUpdate(e){super.willUpdate(e),this.hass&&!this._layoutRequested&&this._usesSavedLayout&&(this._layoutRequested=!0,It(this.hass).then(t=>{t!==null&&(this._layout=Lt(t,this._layout),this._followLayout())}))}_followLayout(){let{open:e,theme:t,accent:n}=this._layout;e.house!==this._houseViewOpen&&(this._houseViewOpen=e.house,localStorage.setItem(Te,e.house?"1":"0"),e.house&&this._loadHouseView()),t&&t!==this._themePreset&&(this._themePreset=t,localStorage.setItem(At,t),this._applyThemeAttribute()),n?(this.style.setProperty("--cc-accent",Q[n]),this.style.setProperty("--cc-on-accent","#fff")):(this.style.removeProperty("--cc-accent"),this.style.removeProperty("--cc-on-accent"))}_setSectionOpen(e,t){this._layout.open[e]!==t&&(this._layout={...this._layout,open:{...this._layout.open,[e]:t}},Se(this.hass,this._layout))}_timelineGapPct(e){let n=this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"] .timeline`)?.clientWidth??0;return n>0?Math.min(30,Math.max(2,64/n*100)):9}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){this._setLayout({...this._layout,theme:e.target.value})}_callService(e,t,n){n&&this.hass.callService(e,t,{entity_id:n})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;t!==this._houseViewOpen&&(this._houseViewOpen=t,localStorage.setItem(Te,t?"1":"0"),this._setSectionOpen("house",t),t&&this._loadHouseView())}_loadHouseView(){import("./house-view-6B7VEWC6.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let n=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:n}}_onForceWhiteHoldChange(e,t){let n=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:n}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??Le[1].value,n=this._forceWhiteHold[e]??Dt;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:n})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:n}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:n}),this._closeQuickColorOverride()}render(){if(!this.hass)return d;U(j(this.hass.locale));let e=D(this.hass);return c`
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
                ${P.map(t=>c`<option value=${t} ?selected=${t===this._themePreset}>
                    ${Ee[t]}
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
    `}_currentAlerts(e){let t=new Date,n=wt(this.hass,e.lights,t.getHours()+t.getMinutes()/60),i=new Set(n.map(o=>o.id));for(let o of this._alertSeen.keys())i.has(o)||this._alertSeen.delete(o);return n.filter(o=>this._hiddenAlerts.includes(o.id)?!1:o.settle?(this._alertSeen.has(o.id)||this._alertSeen.set(o.id,t.getTime()),t.getTime()-this._alertSeen.get(o.id)>=xt):!0)}_hideAlert(e){this._hiddenAlerts=[...this._hiddenAlerts,e];try{localStorage.setItem(Ft,JSON.stringify({day:new Date().toDateString(),ids:this._hiddenAlerts}))}catch{}}_renderAlerts(e){let t=this._currentAlerts(e);return t.length===0?d:c`<section class="alerts" role="status" aria-label="Needs attention">
      ${t.map(n=>c`<div class="alert-row">
          <span class="alert-text">⚠️ ${n.text}</span>
          ${n.stopWhite?c`<button class="move-btn" @click=${()=>this._resumeLight(n.stopWhite)}>Stop White</button>`:d}
          <button
            class="move-btn"
            title="Hide this on this screen until tomorrow"
            aria-label="Hide until tomorrow: ${n.text}"
            @click=${()=>this._hideAlert(n.id)}
          >
            ✕
          </button>
        </div>`)}
    </section>`}_renderBlock(e,t){switch(e){case"lights":return c`${this._renderLightSections(t)} ${this._renderNotes(t)}`;case"upcoming":return c`<details
          class="collapsible-section upcoming-section"
          ?open=${this._layout.open.upcoming}
          @toggle=${n=>this._setSectionOpen("upcoming",n.target.open)}
        >
          <summary>Upcoming Events</summary>
          ${this._isAdmin?c`<div class="upcoming-header">
                <button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>
              </div>`:d}
          ${this._renderCustomEventList(t)}
          ${t.upcomingEvents.length===0?c`<p class="muted">No events in the next 45 days for your selected categories.</p>`:c`<div class="upcoming-list">
                ${t.upcomingEvents.map(n=>this._renderUpcomingRow(n,t))}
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
                ${t.tonightSkips.map(n=>this._renderSkipChip(n))}
              </div>`}
        </section>`;case"controls":return c`<details
          class="collapsible-section"
          ?open=${this._controlsOpen}
          @toggle=${n=>this._controlsOpen=n.target.open}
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
        @toggle=${n=>this._manageSkipsOpen=n.target.open}
      >
        <summary>Manage Skips (${t.permanentSkips.length} events)</summary>
        <input
          type="search"
          placeholder="Filter events..."
          .value=${this._skipFilter}
          @input=${n=>this._skipFilter=n.target.value}
        />
        <div class="chip-row">
          ${t.permanentSkips.filter(n=>n.eventName.toLowerCase().includes(this._skipFilter.toLowerCase())).map(n=>this._renderSkipChip(n))}
        </div>
      </details>`}}_renderColumn(e,t){let n=this._layout.order[e].filter(o=>o!=="manage"||this._isAdmin),i=this._customizing?n:n.filter(o=>!this._layout.hidden.includes(o));return Ne(i,o=>o,o=>c`<div class="block">
        ${this._customizing?this._renderBlockBar(e,o,n):d}
        ${this._customizing&&o!=="lights"?d:this._renderBlock(o,t)}
      </div>`)}_renderBlockBar(e,t,n){let i=Et[t],o=this._layout.hidden.includes(t),s=n.indexOf(t);return c`<div class="block-bar ${o?"off":""}" data-block=${t}>
      <span class="block-title">${i}${o?" (hidden)":""}</span>
      <button
        class="move-btn"
        data-dir="up"
        ?disabled=${s===0}
        aria-label="Move ${i} up"
        @click=${()=>this._moveBlock(e,t,"up",n)}
      >
        ▲
      </button>
      <button
        class="move-btn"
        data-dir="down"
        ?disabled=${s===n.length-1}
        aria-label="Move ${i} down"
        @click=${()=>this._moveBlock(e,t,"down",n)}
      >
        ▼
      </button>
      ${ie(t)?c`<button
            class="move-btn block-hide"
            aria-label="${o?"Show":"Hide"} ${i}"
            @click=${()=>this._setLayout(Ct(this._layout,t))}
          >
            ${o?"Show":"Hide"}
          </button>`:c`<span class="muted block-hide">Always shown</span>`}
    </div>`}_setLayout(e){this._layout=e,this._followLayout(),Se(this.hass,e)}async _moveBlock(e,t,n,i){this._setLayout(Ot(this._layout,e,t,n,i)),await this.updateComplete;let o=[...this.renderRoot.querySelectorAll(`.block-bar[data-block="${t}"] [data-dir]`)].filter(s=>!s.disabled);(o.find(s=>s.dataset.dir===n)??o[0])?.focus()}_resetLayout(){let{order:e,hidden:t}=Me();this._setLayout({...this._layout,order:e,hidden:t,theme:"native",accent:null})}_renderLooks(){let e=this._layout;return c`<div class="looks">
      <h3>Start from a layout</h3>
      <div class="look-row">
        ${Mt.map(t=>c`<button
            class="look-btn"
            aria-pressed=${Tt(e,t.layout)?"true":"false"}
            @click=${()=>this._setLayout(St(this._layout,t.layout))}
          >
            <b>${t.name}</b><span>${t.about}</span>
          </button>`)}
      </div>
      <h3>Colors</h3>
      <div class="look-row">
        ${P.map(t=>c`<button
            class="look-btn"
            aria-pressed=${this._themePreset===t?"true":"false"}
            @click=${()=>this._setLayout({...this._layout,theme:t})}
          >
            <b>${Ee[t]}</b>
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
        ${Object.keys(Q).map(t=>c`<button
            class="look-dot"
            style="background: ${Q[t]}"
            title=${t}
            aria-label="${t} accent"
            aria-pressed=${e.accent===t?"true":"false"}
            @click=${()=>this._setLayout({...this._layout,accent:t})}
          >
            ${e.accent===t?"\u2713":""}
          </button>`)}
      </div>
    </div>`}_reportProblemUrl(){let e=new URLSearchParams({template:"bug_report.yml"}),t=this._panelVersion();t&&e.set("chromacal_version",t);let n=this.hass?.config?.version;return n&&e.set("ha_version",n),`https://github.com/TheRealApollyon/ChromaCal/issues/new?${e.toString()}`}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return c`
      <div class="modal-overlay" @click=${this._closeColorModal}>
        <div class="modal-dialog" @click=${n=>n.stopPropagation()}>
          <h3>Customize colors</h3>
          <p class="modal-event-name">${e}</p>

          ${this._renderColorEditor(t,this._colorModalPickerValue,n=>this._colorModalColors=n,n=>this._colorModalPickerValue=n)}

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
    `}_effectLights(e,t){return t.lights.filter(n=>e.allLights||e.lights.includes(n.lightEntity)).filter(n=>e.effects[n.lightEntity]||$e(this.hass,n.lightEntity).length>0).map(n=>({entity:n.lightEntity,name:n.lightName,trying:n.overrideSource==="color_override"}))}_renderEffectPicker(e){let t=e.upcomingEvents.find(n=>n.name===this._effectEvent);return t?c`<chromacal-effect-picker
      .hass=${this.hass}
      .eventName=${t.name}
      .lights=${this._effectLights(t,e)}
      .saved=${t.effects}
      @close=${()=>this._effectEvent=null}
    ></chromacal-effect-picker>`:d}_renderColorEditor(e,t,n,i){let o=(s,l)=>{let h=s+l;if(h<0||h>=e.length)return;let p=[...e];[p[s],p[h]]=[p[h],p[s]],n(p)};return c`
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
                      @click=${()=>n(e.filter((h,p)=>p!==l))}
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
          ?disabled=${e.length>=b.MAX_COLORS}
          @click=${()=>n([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,n=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:n,endMonth:t,endDay:n,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(n){this._customError=n?.message??String(n)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(s,l)=>`${Nt[s-1].slice(0,3)} ${l}`,n=t(e.startMonth,e.startDay),i=t(e.endMonth,e.endDay),o=n===i?n:`${n} \u2013 ${i}`;return e.repeat==="once"?`${o}, ${e.year}`:`${o} \xB7 yearly`}_renderLightsBadge(e,t,n){if(e)return d;let i=t.map(s=>n.lights.find(l=>l.lightEntity===s)?.lightName??s),o=i.length===0?"No lights":i.length===1?i[0]:`${i.length} lights`;return c`<span class="up-badge custom-badge" title=${i.join(", ")}>${o}</span>`}_renderCustomEventList(e){let t=e.customEvents;return c`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${n=>this._customListOpen=n.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?c`<p class="muted">No custom events yet.</p>`:c`<div class="custom-list">
              ${t.map(n=>c`
                  <div class="custom-row ${n.expired?"expired":""}">
                    <span class="up-icon">${sn[n.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${n.name}</span>
                    <span class="custom-dates">${this._customDateSummary(n)}</span>
                    <span class="up-badge custom-badge">${Ht[n.mode]}</span>
                    ${this._renderLightsBadge(n.allLights,n.lights,e)}
                    <span class="up-chips">
                      ${n.colors.map(i=>c`<span class="up-chip" style="background:${i}"></span>`)}
                    </span>
                    ${this._isAdmin?c`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(n)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(n)}>
                            🗑
                          </button>`:d}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,n=(s,l)=>c`
      <select .value=${String(s)} @change=${h=>l(Number(h.target.value))}>
        ${Nt.map((h,p)=>c`<option value=${p+1} ?selected=${p+1===s}>${h}</option>`)}
      </select>
    `,i=(s,l)=>c`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(s)}
        @input=${h=>l(Number(h.target.value))}
      />
    `,o=(s,l,h)=>c`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===s}
          @change=${()=>this._updateDraft({mode:s})}
        />
        <span><strong>${l}</strong><br /><span class="muted">${h}</span></span>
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
              ${cn.map(s=>c`<option value=${s.value} ?selected=${s.value===t.eventType}>${s.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${b.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,s=>this._updateDraft({colors:s}),s=>this._updateDraft({pickerValue:s}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${n(t.startMonth,s=>this._updateDraft({startMonth:s}))}
              ${i(t.startDay,s=>this._updateDraft({startDay:s}))}
              <span class="muted">to</span>
              ${n(t.endMonth,s=>this._updateDraft({endMonth:s,endTouched:!0}))}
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
                        @change=${l=>{let h=l.target.checked,p=t.lights.filter(g=>g!==s.lightEntity);this._updateDraft({lights:h?[...p,s.lightEntity]:p})}}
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
        ${t.notes.map(n=>c`<div class="note">
            <div class="note-event"><span aria-hidden="true">${n.icon}</span> ${n.event}</div>
            <p class="note-text">${n.text}</p>
          </div>`)}
      </section>
    `}_renderNotesOffer(e){let{notes:t}=e;return t.enabled||!t.switchEntityId||!this._isAdmin?d:c`<button
      class="link-btn notes-offer"
      @click=${()=>this._toggleSwitch(t.switchEntityId,!1)}
    >
      📖 Show a short note about each holiday
    </button>`}_showingInstead(e,t){if(!e.isToday||e.permanentSkip?.isOn||e.tonightSkip?.isOn)return"";let n=t.lights.flatMap(i=>i.segments);return n.some(i=>i.name===e.name)?"":[...new Set(n.map(i=>i.name))].join(", ")}_renderUpcomingRow(e,t){let n=this._showingInstead(e,t),i=n!==""&&t.lights.some(h=>h.segments.some(p=>["sacred","vigil"].includes(p.eventType))),o=e.permanentSkip,s=e.tonightSkip,l=e.customId?t.customEvents.find(h=>h.id===e.customId)??null:null;return c`
      <div class="upcoming-row ${e.isToday?"today":""} ${o?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name"
          >${e.name}${n?c`<span class="up-instead">Not showing tonight: ${n} is on instead</span>`:d}</span
        >
        ${l?c`<span class="up-badge custom-badge">${Ht[l.mode]}</span>
              ${this._renderLightsBadge(l.allLights,l.lights,t)}`:c`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(h=>c`<span class="up-chip" style="background:${h}"></span>`)}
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
    `}_orbColor(e){let t=this.hass?.states[e.lightEntity],n=t?.state==="on";if(n){let s=B(this.hass,e.lightEntity).map(p=>this.hass?.states[p]).find(p=>p?.state==="on")??t,l=s.attributes.rgb_color;if(Array.isArray(l)&&l.length===3)return{color:ln(l),isOn:n};let h=s.attributes.color_temp_kelvin;if(h!=null)return{color:fe(h),isOn:n}}let i=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return{color:e.currentColors[i??0],isOn:n}}_splitColors(e){if(e.currentEffect||e.overrideSource||e.activeColorEvent!==e.currentEventName)return[];let t=e.activeColorIndexes.map(n=>e.currentColors[n]).filter(Boolean);return t.length>1?t:[]}_renderOrb(e,t){let{color:n,isOn:i}=this._orbColor(e),o=i?this._splitColors(e):[],s=o.map((g,y)=>`${g} ${y*360/o.length}deg ${(y+1)*360/o.length}deg`).join(", "),l=o.length?`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, transparent 45%, rgba(0,0,0,.4) 100%), conic-gradient(${s})`:`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${n} 45%, rgba(0,0,0,.5) 100%)`,h=i&&!e.overrideSource&&e.currentColors.length>=rn,p=n?`background: ${l}; box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${Rt(n,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${Rt(n,.208)};`:"";return c`<div
      class="orb ${t} ${h?"spinning":""} ${i?"":"idle"}"
      style=${p}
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
        ${t?c`<span class="compact-time">${H(e.currentStart,e.currentEnd)}</span>`:d}
      </div>
    `}_renderLightSections(e){if(e.lights.length===0)return this._renderLightGrid(e);let t=e.lights.filter(s=>s.isGroup),n=e.lights.filter(s=>!s.isGroup);return(t.length>0&&n.length>0?[{title:"Groups",lights:t},{title:"Single lights",lights:n}]:[{title:"Lights",lights:e.lights}]).map(({title:s,lights:l})=>c`<section class="light-section">
        <h2>${s} <span class="section-count">${l.length}</span></h2>
        <div class="light-grid sectioned ${this.narrow?"narrow":""}">
          ${l.map((h,p)=>this._renderLightCard(h,l,p))}
        </div>
      </section>`)}async _moveLightInSection(e,t,n){if(this._movingLight)return;let i=t.indexOf(e),o=t[n==="up"?i-1:i+1];if(!o)return;let s=D(this.hass).lights.map(h=>h.lightEntity),l=Math.abs(s.indexOf(o.lightEntity)-s.indexOf(e.lightEntity));this._movingLight=e.lightEntity;try{for(let h=0;h<l;h++)await this.hass.callService("chromacal","move_light",{light_entity:e.lightEntity,direction:n})}finally{this._movingLight=null}}get _canExpandLights(){return!0}_toggleExpanded(e){this._expandedLights=this._expandedLights.includes(e)?this._expandedLights.filter(t=>t!==e):[...this._expandedLights,e]}_renderForceWhite(e){return e.forceWhiteEntityId?e.overrideSource==="force_white"?c`<button class="force-white-btn active" @click=${()=>this._resumeLight(e.lightEntity)}>
          Stop White
        </button>`:c`<button class="force-white-btn" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
          Force White
        </button>`:d}_renderLightCard(e,t=[],n=0){let i=this._canExpandLights;if(!(i&&this._expandedLights.includes(e.lightEntity)))return c`<div class="light-card compact" data-light-entity=${e.lightEntity}>
        ${i?c`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ${this._renderCompactContent(e)}<span class="compact-chevron">▾</span>
            </button>`:this._renderCompactContent(e)}
        ${this._renderForceWhite(e)}
      </div>`;let s=new Date().getHours()+new Date().getMinutes()/60,l=Ve(e,s),h=Be(e,s,l,this._timelineGapPct(e.lightEntity)),p=h.some(m=>m.row===1&&!m.bare),g=te(e),y=me(e),k=L(e,s);return c`
      <div class="light-card expanded" data-light-entity=${e.lightEntity}>
        <div class="expanded-bar">
          ${this._isAdmin&&t.length>1?c`<div class="move-buttons">
                <button
                  class="move-btn"
                  ?disabled=${n===0||this._movingLight!==null}
                  aria-label="Move ${e.lightName} up"
                  @click=${()=>this._moveLightInSection(e,t,"up")}
                >
                  ▲ Move up
                </button>
                <button
                  class="move-btn"
                  ?disabled=${n===t.length-1||this._movingLight!==null}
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
                  >${H(e.currentStart,e.currentEnd)}</span
                >`:d}
          </div>
          ${this._renderForceWhite(e)}
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?c`<div class="timeline-wrapper ${p?"two-rows":""}">
              <div class="timeline">
                ${g?(()=>{let{leftPct:m,widthPct:$}=Z(g.startTime,g.endTime,l);return $>0?c`<div
                            class="timeline-seg fade-in"
                            style="left:${m}%; width:${$}%; background:linear-gradient(to right, transparent, ${g.color})"
                            title="Fading in (${H(g.startTime,g.endTime)})"
                          ></div>`:d})():d}
                ${y?(()=>{let{leftPct:m,widthPct:$}=Z(y.startTime,y.endTime,l),u=k>=v(y.startTime)&&k<v(y.endTime);return c`<div
                        class="timeline-seg warm ${u?"current":""}"
                        style="left:${m}%; width:${$}%; background:${W(e).color}"
                        title="${W(e).label} (${H(y.startTime,y.endTime)})"
                      ></div>`})():d}
                ${e.segments.map(m=>{let{leftPct:$,widthPct:u}=Z(m.startTime,m.endTime,l),w=m.name===e.currentEventName;return c`<div
                    class="timeline-seg ${w?"current":""}"
                    style="left:${$}%; width:${u}%; background:${m.colors[0]??"var(--cc-s2)"}"
                    title="${m.name} (${H(m.startTime,m.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${h.map(m=>c`
                    <div
                      class="tl-mark ${m.align} ${m.label==="NOW"?"now":""} ${m.row===1?"row1":""}"
                      style="left:${m.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${m.bare?d:c`<span class="tl-mark-lbl ${m.emphasize?"hl":""}"
                              >${m.label}</span
                            ><span class="tl-mark-lbl ${m.emphasize?"hl":""}">${C(m.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?c`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >Fades off over ${ee(e.fadeOut)}</span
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
        ${e.currentColors.map((n,i)=>{let o=t.includes(i),s=parseInt(n.replace("#",""),16),l=`${s>>16&255}, ${s>>8&255}, ${s&255}`;return c`<div class="cb-row ${o?"on":""}">
            <span class="cb-swatch" style="background:${n}"></span>
            <span class="cb-hex">${n.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${l})</span>
            <span class="cb-state">${o?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",n=e.overrideSource==="color_override",i=e.overrideSource==="force_white",o=this._forceWhiteKelvin[e.lightEntity]??Le[1].value,s=this._forceWhiteHold[e.lightEntity]??Dt;return c`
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
            class="qc-btn ${n?"active":""}"
            @click=${()=>n?this._resumeLight(e.lightEntity):this._openQuickColorOverride(e.lightEntity)}
          >
            <span class="qc-icon">${n?"\u23F9\uFE0F":"\u{1F3A8}"}</span>${n?"Stop Override":"Color Override"}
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
              ${Le.map(l=>c`<option value=${l.value} ?selected=${l.value===o}>${l.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteHoldChange(e.lightEntity,l)}
              .value=${String(s)}
            >
              ${zt.map(l=>c`<option value=${l.value} ?selected=${l.value===s}>Hold: ${l.label}</option>`)}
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
              ${zt.map(t=>c`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let n=L(e,t),i=(g,y)=>({kind:"point",label:g,time:C(y),done:n>=v(y)}),o=[];e.sunsetHour!==null&&o.push(i("Lights On",q(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&o.push(i("HA Fade-In Starts",q(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let s=e.segments[0];s&&o.push(i("ChromaCal Colors Fire",s.startTime)),e.fadeIn!==null&&o.push({kind:"feature",label:"Color Fade-In",value:ee(e.fadeIn),isOn:e.fadeIn>0});for(let g of e.segments){let y=v(g.startTime),k=v(g.endTime);o.push({kind:"segment",label:g.name,time:H(g.startTime,g.endTime),done:n>=k,active:n>=y&&n<k,color:g.colors[0]??null})}let l=ge(e);e.warmwhiteEnabled&&l!==null&&o.push(i("Warm White",l)),o.push({kind:"feature",label:W(e).label,value:e.warmwhiteTime!==null?C(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&o.push({kind:"feature",label:"Dim Out",value:ee(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&o.push(i("Lights Off",e.scheduleEndTime)),o.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?C(ue(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let h=e.warmwhiteEnabled?he(n,l):null,p=he(n,e.scheduleEndTime);return c`
      <div class="schedule-list">
        ${e.overrideSource?c`<div class="schedule-override-banner">
              ${on[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:d}
        ${h||p?c`<div class="schedule-countdowns">
              ${h?c`<span>${h} until ${C(l)}</span>`:d}
              ${p?c`<span>${p} until ${C(e.scheduleEndTime)}</span>`:d}
            </div>`:d}
        ${o.map(g=>this._renderScheduleRow(g))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return c`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,n=e.done?"\u2705":t?"\u25B6":"\u25CB";return c`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${n}</span>
      ${e.kind==="segment"&&e.color?c`<span class="sched-row-swatch" style="background:${e.color}"></span>`:d}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?c`<span class="sched-now">◀ NOW</span>`:d}
    </div>`}};b.MAX_COLORS=6,b.styles=[yt,kt,_`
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
    `],f([T({attribute:!1})],b.prototype,"hass",2),f([T({type:Boolean})],b.prototype,"narrow",2),f([T({attribute:!1})],b.prototype,"panel",2),f([x()],b.prototype,"_themePreset",2),f([x()],b.prototype,"_skipFilter",2),f([x()],b.prototype,"_manageSkipsOpen",2),f([x()],b.prototype,"_controlsOpen",2),f([x()],b.prototype,"_houseViewOpen",2),f([x()],b.prototype,"_houseViewLoadFailed",2),f([x()],b.prototype,"_layout",2),f([x()],b.prototype,"_colorModalEvent",2),f([x()],b.prototype,"_colorModalColors",2),f([x()],b.prototype,"_colorModalPickerValue",2),f([x()],b.prototype,"_effectEvent",2),f([x()],b.prototype,"_customDraft",2),f([x()],b.prototype,"_customError",2),f([x()],b.prototype,"_customSaving",2),f([x()],b.prototype,"_customListOpen",2),f([x()],b.prototype,"_forceWhiteKelvin",2),f([x()],b.prototype,"_forceWhiteHold",2),f([x()],b.prototype,"_quickColorOverride",2),f([x()],b.prototype,"_clockText",2),f([x()],b.prototype,"_hiddenAlerts",2),f([x()],b.prototype,"_customizing",2),f([x()],b.prototype,"_movingLight",2),f([x()],b.prototype,"_expandedLights",2),b=f([N("chromacal-panel")],b);var F=class extends b{constructor(){super(),this.narrow=!0}setConfig(r){}get _isPanel(){return!1}get _canExpandLights(){return!1}get _usesSavedLayout(){return!1}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,D(this.hass).lights.length):1}getGridOptions(){return{rows:"auto",columns:12,min_columns:6}}render(){if(!this.hass)return d;U(j(this.hass.locale));let r=D(this.hass);return c`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(r)}</div>
      </ha-card>
    `}};F.styles=[...b.styles,_`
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
    `],F=f([N("chromacal-card")],F);var A=class extends F{constructor(){super(...arguments);this._config={type:"custom:chromacal-house-card"}}connectedCallback(){super.connectedCallback(),this._loadHouseView()}setConfig(e){if(e.view&&!["auto","2d","3d"].includes(e.view))throw new Error('"view" must be auto, 2d or 3d.');this._config=e}static getConfigForm(){let e={view:"What to show",still:"Keep the house still (can't be turned by touch)",show_lights:"Show each light and Force White under the house"};return{schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Whichever I picked last"},{value:"3d",label:"3D model"},{value:"2d",label:"2D picture"}]}}},{name:"still",selector:{boolean:{}}},{name:"show_lights",selector:{boolean:{}}}],computeLabel:t=>e[t.name]??t.name}}static getStubConfig(){return{view:"auto",show_lights:!0}}getCardSize(){return 6+(this._config.show_lights?super.getCardSize():0)}_renderHouse(e,t={}){let n=this._config.view;return this._houseViewLoadFailed?c`<p class="house-view-reload">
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
          ?still=${this._config.still??!1}
          .view=${n==="2d"||n==="3d"?n:""}
          .hass=${this.hass}
          .model=${e.houseView}
          .lights=${e.lights}
        ></chromacal-house-view>`}render(){if(!this.hass)return d;U(j(this.hass.locale));let e=D(this.hass);return c`
      <ha-card>
        ${this._renderHouse(e)}
        ${this._config.show_lights?c`<div class="house-lights">${this._renderLightGrid(e)}</div>`:d}
      </ha-card>
    `}};A.styles=[...F.styles,_`
      ha-card {
        overflow: hidden;
      }

      .house-lights {
        container-type: inline-size;
        padding: 12px;
      }
    `],f([x()],A.prototype,"_config",2),A=f([N("chromacal-house-card")],A);var dn=24,M=class extends A{constructor(){super(...arguments);this._now=new Date;this._awakeUntil=0;this._options=_e({type:"custom:chromacal-tonight-card"});this.preview=!1;this.editMode=!1;this._wide=!1;this._space={width:0,height:0};this._fitted="";this._emergencyArmed=!1;this._watched=null;this._sizeWatch=new ResizeObserver(()=>this._measure());this._measure=()=>{let e=this._watched;if(!e?.clientWidth)return;let t=window.innerHeight,n=this.layout==="panel",i=e.getBoundingClientRect().top+window.scrollY,o=i>=0&&i<t*.4?i:80,s=parseFloat(getComputedStyle(e).scrollMarginBottom)||0,l=Math.min(t-o-s,this._previewRoom()??1/0),h=Math.max(300,Math.floor(l-(n?0:16))),p=e.clientWidth,g=p-this._space.width;g>0&&g<=dn&&(p=this._space.width),this._space={width:p,height:h},this._wide=p>=600&&p>h*1.05,this._settle()}}_previewRoom(){if(!this.preview&&!this.editMode)return null;let e=this;for(;e=e.assignedSlot??(e instanceof ShadowRoot?e.host:e.parentNode);){if(!(e instanceof HTMLElement))continue;let t=getComputedStyle(e);if(/auto|scroll/.test(t.overflowY))return e.clientHeight-parseFloat(t.paddingTop)-parseFloat(t.paddingBottom)}return null}_settle(){let e=this._watched,{width:t,height:n}=this._space;if(!e||!t||e.classList.contains("wide")!==this._wide)return;let i=[...e.querySelectorAll(".tn-title, .alert-text, .tn-note, .tn-white, .tn-next, .hud-light .name")],o=[t,n,this._options.size,e.className,...i.map(u=>u.textContent)].join("|");if(o===this._fitted)return;this._fitted=o;let s=(u,w)=>e.style.setProperty(u,`${w.toFixed(3)}px`),l=(u,w,z)=>Math.min(z,Math.max(u,w)),h=u=>(this._wide?200:170)*u,p=u=>(s("--px",u),s("--fit",0),s("--house",h(u)),e.offsetHeight),g=this._wide?l(.6,Math.min(t/1280,n/744),5):l(.6,Math.min(t/390,n/700),3);for(let u=0;u<5&&g>.6;u++){let w=p(g);if(w<=n)break;g=Math.max(.6,g*Math.min(.96,n/w))}g*=this._options.size/100;let y=n-p(g),k=this.layout==="panel",m=e.querySelector(".tn-house.flat")!==null,$=t*(m?9/16:k?1:2/3);s("--house",l(h(g),h(g)+y,Math.max(h(g),$))),s("--fit",k?n:this._wide?Math.min(n,t*.62):0)}connectedCallback(){super.connectedCallback(),this._now=new Date,this._tick=setInterval(()=>this._now=new Date,5e3),window.addEventListener("resize",this._measure)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._tick),clearTimeout(this._armTimer),this._emergencyArmed=!1,window.removeEventListener("resize",this._measure),this._sizeWatch.disconnect(),this._watched=null}updated(e){super.updated(e);let t=this.renderRoot.querySelector(".tn");t!==this._watched?(this._sizeWatch.disconnect(),this._watched=t,this._fitted="",t&&this._sizeWatch.observe(t),this._measure()):this._settle()}getGridOptions(){return{rows:"auto",columns:"full",min_columns:6}}setConfig(e){let t=_e(e);super.setConfig(e),this._options=t}static getConfigForm(){let e=A.getConfigForm();return{schema:[...mt,...e.schema.filter(t=>t.name!=="show_lights"),...vt],computeLabel:t=>gt[t.name]??e.computeLabel(t),computeHelper:t=>ft[t.name]}}static getStubConfig(){return{look:"classic",view:"auto",size:100,house_size:100,dim:!0}}getCardSize(){return 10}_isMoving(e){return e||this._options.motion==="off"||this._options.look==="eink"?!1:this._options.motion==="on"||!window.matchMedia("(prefers-reduced-motion: reduce)").matches}_isDim(e,t){if(this._options.look==="eink"||!this._options.dim||this._now.getTime()<this._awakeUntil||e.lights.length===0)return!1;let n=this.hass.states["sun.sun"]?.state;return(n?n==="below_horizon":t<6||t>=21)&&e.lights.every(o=>oe(o,t)&&this.hass.states[o.lightEntity]?.state!=="on")}_headline(e,t){let n=e.lights.find(l=>l.currentEventName)??e.lights[0];if(!n)return{label:"ChromaCal",title:"No lights yet",colors:[]};if(e.globals.emergencyOn)return{label:"Right now",title:"Emergency Mode",colors:["#ff0000","#0000ff"]};if(e.lights.every(l=>l.overrideSource==="force_white"))return{label:"Right now",title:"Force White",colors:["#ffd9a8"]};let i=n.currentEventType==="default"?"Everyday lights":n.currentEventName??"Nothing planned",o=n.currentColors;if(oe(n,t))return n.scheduleEndTime!==null&&L(n,t)>=v(n.scheduleEndTime)?{label:"Lights are off for the night",title:i,colors:o}:{label:"Tonight",title:i,colors:o};let s=me(n);return s&&L(n,t)>=v(s.startTime)?{label:`Until ${C(s.endTime)}`,title:"Warm white",colors:[W(n).color]}:{label:"Right now",title:i,colors:o}}_renderNext(e,t){let n=e.upcomingEvents.find(l=>!l.isToday&&!l.permanentSkip?.isOn),i=ve(e.lights),o=i?.scheduleEndTime,s=i&&o&&L(i,t)<v(o);return c`<div class="tn-next">
      ${s?c`<div>Lights off at ${C(o)}</div>`:d}
      ${n?c`<div>
            Next: ${n.icon} ${n.name},
            ${new Date(`${n.date}T00:00`).toLocaleDateString(this.hass.locale?.language,{weekday:"short",month:"short",day:"numeric"})}
          </div>`:d}
    </div>`}_renderBigWhite(e){let t=e.lights.filter(i=>i.forceWhiteEntityId);if(t.length===0)return d;let n=t.filter(i=>i.overrideSource==="force_white");return c`<div class="tn-white">
      ${n.length<t.length?c`<button @click=${()=>t.forEach(i=>this._fireForceWhiteCustom(i.lightEntity))}>
            Force White
          </button>`:d}
      ${n.length>0?c`<button class="on" @click=${()=>n.forEach(i=>this._resumeLight(i.lightEntity))}>
            Stop White
          </button>`:d}
    </div>`}_renderStage(e,t,n,i,o,{label:s,title:l},h,p){let{hide:g}=this._options,y=this._options.look,k=nt[y];k.parts.includes("light")&&!e.globals.emergencyOn&&(h=null);let m=this._isMoving(n),$=this.hass.locale?.language,u=new Intl.DateTimeFormat($,{hour:"numeric",minute:"2-digit",hour12:K()}).formatToParts(this._now),w=u.find(S=>S.type==="dayPeriod")?.value,z=u.filter(S=>S.type!=="dayPeriod").map(S=>S.value).join("").trim(),O=g.has("countdown")?null:Ue(e.lights,t),X=this.hass.states["sun.sun"]?.state,Ce=X?X==="above_horizon":t>=7&&t<18,se=this._backdrop(e),Wt=y!=="clock"&&!g.has("house");return c`<ha-card>
      <div
        class="tn hud ${y} ${k.parts} ${Ce?"day":""} ${p} ${e.globals.emergencyOn?"alarm":""}"
        style=${ce(h?{"--hud":h,"--hud-soft":`${h}47`}:{})}
        @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
      >
        ${i?c`<div class="tn-glow" style="background: ${i}"></div>`:d}
        ${se?ot(se.scene,se.quiet,Ce):d}
        <div class="hud-floor"></div>
        <div class="hud-stars"></div>
        <div class="hud-visor"></div>
        ${this._renderFx(e,n,o)}
        <div class="hud-grid">
          ${Wt?c`<div class="tn-house ${this._shows2d(e)?"flat":""}">
                ${e.houseView.path2d||e.houseView.path3d?c`${y==="globe"&&m?be("snow",[]):d}
                      ${this._renderHouse(e,{look:k.house,tint:h??k.tint??"",paper:k.paper,calm:!m,sway:this._options.sway&&y!=="eink",fill:!0,zoom:this._options.houseSize})}
                      ${y==="hud"?c`<div class="hud-scan"></div>`:d}`:c`<div class="tn-orbs in-stage">
                      ${e.lights.map(S=>c`<div>${this._renderOrb(S,"full")}<span>${S.lightName}</span></div>`)}
                    </div>`}
              </div>`:d}
          <div class="hud-left">
            <div class="hud-dial">
              <div class="hud-time">
                ${Ye(O,o)}
                <div class="hud-clock">
                  <div class="time">${z}</div>
                  ${w?c`<div class="ampm">${w}</div>`:d}
                  <div class="date">
                    ${this._now.toLocaleDateString($,{weekday:"short",month:"short",day:"numeric"})}
                  </div>
                </div>
              </div>
              ${Ge(O,o)}
              ${O?c`<div class="hud-count">${Ke(O)}</div>`:d}
            </div>
            ${g.has("lights")||y==="clock"?d:Qe(e,S=>this.hass.states[S.lightEntity]?.state,S=>this._renderOrb(S,"full"))}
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
    </ha-card>`}_shows2d(e){let t=this._config.view;return t==="2d"||t==="3d"?t==="2d":(this.renderRoot.querySelector("chromacal-house-view")?.shownView??e.houseView.mode)==="2d"}_renderEmergency(e){let{emergencyEntityId:t,emergencyOn:n}=e.globals;if(!t||this._options.hide.has("emergency")&&!n)return d;let i=this._emergencyArmed&&!n;return c`<button
      class="tn-emergency ${n?"on":""} ${i?"armed":""}"
      title="Flashes an alert pattern on every light until you stop it"
      aria-live="polite"
      @click=${()=>{if(clearTimeout(this._armTimer),n||i){this._emergencyArmed=!1,this._toggleSwitch(t,n);return}this._emergencyArmed=!0,this._armTimer=setTimeout(()=>this._emergencyArmed=!1,5e3)}}
    >
      ${n?"Stop Emergency Mode":i?"Tap again to start":"Emergency Mode"}
    </button>`}_renderEffectNote(e){let{effect:t,motion:n}=this._options;if(!(this.preview||this.editMode)||t==="off")return d;let i=this._isMoving(!1)?this._effectNow(e)?null:"No effect matches tonight. It will show on holidays like Christmas and Halloween.":this._options.look==="eink"?"The E-ink style never moves, so holiday effects don't show in it.":n==="off"?"Holiday effects need Movement. Change Movement from Hold still to see them.":"This device asks for less motion, so holiday effects are off here. Set Movement to Always move to see them.";return i?c`<div class="tn-note" role="status">${i}</div>`:d}_renderChips(e){return this._options.hide.has("colors")?d:c`<div class="tn-colors">${e.map(t=>c`<span style="background: ${t}"></span>`)}</div>`}_backdrop(e){if(this._options.look!=="holiday")return null;let t=e.lights.find(n=>n.currentEventName);return rt(this._options.scene,t?.currentEventName??null,!t||t.currentEventType==="default",this._now,this.hass.config?.latitude)}_effectNow(e){let{effect:t}=this._options,n=t==="auto"?this._backdrop(e):null;return n?n.quiet?null:n.scene.effect??null:Ze(t,e.lights.find(i=>i.currentEventName)?.currentEventName??null)}_renderFx(e,t,n){return!this._isMoving(t)||e.globals.emergencyOn?d:be(this._effectNow(e),n)}render(){if(!this.hass)return d;U(j(this.hass.locale));let e=D(this.hass),t=this._now.getHours()+this._now.getMinutes()/60,{label:n,title:i,colors:o}=this._headline(e,t),s=this.hass.locale?.language,l=o.filter(O=>/^#[0-9a-f]{6}$/i.test(O)),h=["25% 30%","75% 35%","50% 80%","15% 75%"].map((O,X)=>l.length?`radial-gradient(circle at ${O}, ${l[X%l.length]}, transparent 38%)`:""),{look:p,hide:g,flip:y}=this._options,k=g.has("glow")?"":h.filter(Boolean).join(", "),m=this._isDim(e,t),$=e.globals.emergencyOn?null:ht(this._options.accent,l),u=[m&&"dim",this._isMoving(m)&&"moving",this._wide&&"wide",y&&"flip"].filter(Boolean).join(" ");if(p!=="classic")return this._renderStage(e,t,m,k,l,{label:n,title:i},$,u);let w=!g.has("house")&&!!(e.houseView.path2d||e.houseView.path3d),z=this._shows2d(e);return c`
      <ha-card>
        <div
          class="tn ${u} ${w&&!z?"roomy":""}"
          style=${ce($?{"--tn-accent":$}:{})}
          @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
        >
          ${k?c`<div class="tn-glow" style="background: ${k}"></div>`:d}
          ${this._renderFx(e,m,l)}
          <div class="tn-top">
            <div>
              <div class="tn-clock">
                ${this._now.toLocaleTimeString(s,{hour:"numeric",minute:"2-digit",hour12:K()})}
              </div>
              <div class="tn-date">
                ${this._now.toLocaleDateString(s,{weekday:"long",month:"long",day:"numeric"})}
              </div>
            </div>
            <div class="tn-event">
              <div class="tn-label">${n}</div>
              <div class="tn-title">${i}</div>
              ${this._renderChips(l)}
            </div>
          </div>
          ${this._renderAlerts(e)} ${this._renderEffectNote(e)}
          <div class="tn-house ${z?"flat":""}">
            ${g.has("house")?d:w?this._renderHouse(e,{look:"clear",calm:!this._isMoving(m),sway:this._options.sway,fill:!0,zoom:this._options.houseSize}):c`<div class="tn-orbs">
                  ${e.lights.map(O=>c`<div>${this._renderOrb(O,"full")}<span>${O.lightName}</span></div>`)}
                </div>`}
          </div>
          <div class="tn-bottom">
            <div>${g.has("next")?d:this._renderNext(e,t)} ${this._renderEmergency(e)}</div>
            ${this._renderBigWhite(e)}
          </div>
          <div class="tn-dim"></div>
        </div>
      </ha-card>
    `}};M.styles=[...A.styles,_`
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
    `,Xe,tt,at,it,et],f([T({reflect:!0})],M.prototype,"layout",2),f([x()],M.prototype,"_now",2),f([x()],M.prototype,"_awakeUntil",2),f([x()],M.prototype,"_options",2),f([T({type:Boolean})],M.prototype,"preview",2),f([T({type:Boolean})],M.prototype,"editMode",2),f([x()],M.prototype,"_wide",2),f([x()],M.prototype,"_emergencyArmed",2),M=f([N("chromacal-tonight-card")],M);function pn(){try{let a=JSON.parse(localStorage.getItem(Ft)??"null");return a?.day!==new Date().toDateString()||!Array.isArray(a.ids)?[]:a.ids.filter(r=>typeof r=="string")}catch{return[]}}function Oe(a,r){return(e,t)=>{try{let n=D(e);return r&&!n.houseView.path2d&&!n.houseView.path3d?null:n.lights.some(o=>o.lightEntity===t||o.scheduleEntityId===t||B(e,o.lightEntity).includes(t))?{config:{type:`custom:${a}`}}:null}catch{return null}}}window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights.",getEntitySuggestion:Oe("chromacal-card",!1)});window.customCards.push({type:"chromacal-house-card",name:"ChromaCal House",description:"Your house in 2D or 3D, glowing in your lights' live colors.",getEntitySuggestion:Oe("chromacal-house-card",!0)});window.customCards.push({type:"chromacal-tonight-card",name:"ChromaCal Tonight",description:"Full screen for a wall tablet: the time, tonight's holiday, your house and a big Force White.",getEntitySuggestion:Oe("chromacal-tonight-card",!1)});export{F as ChromaCalCard,A as ChromaCalHouseCard,b as ChromaCalPanel,M as ChromaCalTonightCard};
