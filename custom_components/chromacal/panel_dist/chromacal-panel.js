import{a as $,b as a,c as xe,d,e as G,f as D,g as O,h as x,j as we,k as A,l as W}from"./chunk-ZRTW7KL5.js";import{a as m}from"./chunk-JFKSI6I7.js";function $e(o){let[r,e]=o.split(":").map(Number);return r*60+e}function ke(o){return o>=960?o:o+1440}function ye(o){return ke(Math.round(o*60))}function f(o){return ke($e(o))}var wt=20,yt=10,_t=1.25,$t=20,kt=720,_e=30;function S(o,r){let e=Math.round(r*60)%1440;if(e>=960)return e;let t=e+1440,n=o.scheduleEndTime!==null?f(o.scheduleEndTime):null;return n!==null&&t<n?t:e}var ne=30;function Et(o){if(o.scheduleEndTime===null)return null;let r=f(o.scheduleEndTime);return o.verifyOffEnabled?r+ne:r}function Ee(o,r){let e=S(o,r),t=o.scheduleEndTime!==null?f(o.scheduleEndTime):null,n=Et(o);if(t!==null&&n!==null&&e>=n&&o.segments.length>0){let u=Math.min(...o.segments.map(p=>f(p.startTime)));return{startMin:u,spanMin:Math.max(t-u,_e)}}let c=Math.max(n!==null?n+wt-e:kt,_e),i={startMin:e,spanMin:c},l=X(o)?.startTime??o.segments[0]?.startTime;if(l!==void 0){let u=f(l)-$t,p=(u-e)/c*100,g=yt+_t*((u-e)/60);u>e&&p>g&&(i.breakMin=u,i.breakPct=g)}return i}function oe(o,r){let e=r.startMin+r.spanMin,t;return r.breakMin!==void 0&&r.breakPct!==void 0?t=o<=r.breakMin?(o-r.startMin)/(r.breakMin-r.startMin)*r.breakPct:r.breakPct+(o-r.breakMin)/(e-r.breakMin)*(100-r.breakPct):t=(o-r.startMin)/r.spanMin*100,Math.max(0,Math.min(100,t))}function Y(o,r,e){let t=oe(f(o),e),n=oe(f(r),e);return{leftPct:t,widthPct:Math.max(0,n-t)}}var ie=!1;function V(o){let r=o?.time_format;if(r==="12")return!0;if(r==="24")return!1;let e=r==="system"?void 0:o?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function B(o){ie=o}function U(){return ie}function L(o){let r=/^(\d{1,2}):(\d{2})$/.exec(o);if(!ie||!r)return o;let e=Number(r[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${r[2]} ${t}`}function N(o,r){return`${L(o)}\u2013${L(r)}`}function P(o){let r=Math.round(o*60)%1440,e=Math.floor(r/60),t=r%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function re(o,r){if(r===null)return null;let e=f(r)-o;if(e<=0)return null;let t=Math.floor(e/60),n=e%60;return t>0?`${t}h ${n}m`:`${n}m`}function se(o,r){let e=(($e(o)+r)%1440+1440)%1440,t=Math.floor(e/60),n=e%60;return`${String(t).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function Q(o){if(o<=0)return"0 sec";let r=Math.floor(o/60),e=o%60;return r>0?`${r} min${e>0?` ${e} sec`:""}`:`${e} sec`}function ae(o){if(o.warmwhiteTime===null)return null;let r=o.warmwhiteTime;for(let e of o.segments)e.isCustom&&f(e.endTime)>f(r)&&(r=e.endTime);return r}function ce(o){let r=Math.min(Math.max(o,1e3),4e4)/100,e=r<=66?255:329.698727446*Math.pow(r-60,-.1332047592),t=r<=66?99.4708025861*Math.log(r)-161.1195681661:288.1221695283*Math.pow(r-60,-.0755148492),n=r>=66?255:r<=19?0:138.5177312231*Math.log(r-10)-305.0447927307,c=i=>Math.round(Math.min(Math.max(i,0),255)).toString(16).padStart(2,"0");return`#${c(e)}${c(t)}${c(n)}`.toUpperCase()}var Mt=2700;function H(o){let r=o.warmwhiteKelvin??Mt,e=o.warmwhiteBrightness??100,t=e<100?`Warm White (${r}K, ${e}%)`:`Warm White (${r}K)`;return{color:ce(r),label:t}}function le(o){let r=ae(o);return!o.warmwhiteEnabled||r===null||o.scheduleEndTime===null||f(r)>=f(o.scheduleEndTime)?null:{startTime:r,endTime:o.scheduleEndTime}}function Me(o,r,e,t=9){let n=S(o,r),c=[],i=o.segments.reduce((h,w)=>!h||f(w.endTime)>f(h.endTime)?w:h,void 0);if(i){let h=f(i.endTime),w=o.scheduleEndTime!==null?f(o.scheduleEndTime):null;w!==null&&h<w?(c.push({label:"WARM",time:i.endTime,windowMinutes:h,emphasize:!1,priority:0}),c.push({label:"OFF",time:o.scheduleEndTime,windowMinutes:w,emphasize:!0,priority:0})):c.push({label:"OFF",time:i.endTime,windowMinutes:h,emphasize:!0,priority:0})}o.verifyOffEnabled&&o.scheduleEndTime!==null&&c.push({label:"CHECK",time:se(o.scheduleEndTime,ne),windowMinutes:f(o.scheduleEndTime)+ne,emphasize:!1,priority:2});let s=X(o);if(s){let h=f(s.startTime);h>n&&c.push({label:"FADE",time:s.startTime,windowMinutes:h,emphasize:!1,priority:2})}if(c.push({label:"NOW",time:P(r),windowMinutes:n,emphasize:!1,priority:1}),o.sunsetHour!==null){let h=ye(o.sunsetHour);h>n&&c.push({label:"SUNSET",time:P(o.sunsetHour),windowMinutes:h,emphasize:!1,priority:2})}let l=o.segments[0];if(l){let h=f(l.startTime),w=o.sunsetHour!==null&&Math.abs(h-ye(o.sunsetHour))<=1;h>n&&!w&&c.push({label:"COLORS",time:l.startTime,windowMinutes:h,emphasize:!1,priority:2})}let u=e.startMin+e.spanMin,g=c.filter(h=>h.windowMinutes>=e.startMin&&h.windowMinutes<=u).map(h=>({...h,leftPct:oe(h.windowMinutes,e)})),y=[...g].sort((h,w)=>h.priority-w.priority||h.windowMinutes-w.windowMinutes),E=[[],[]],b=new Map,_=(h,w)=>E[h].every(T=>Math.abs(w-T)>=t);for(let h of y){let w=_(0,h.leftPct)?0:_(1,h.leftPct)?1:null;w!==null?(E[w].push(h.leftPct),b.set(h,{row:w,bare:!1})):b.set(h,h.priority===0?{row:1,bare:!1}:{row:0,bare:!0})}return g.sort((h,w)=>h.windowMinutes-w.windowMinutes).map(h=>({label:h.label,time:h.time,windowMinutes:h.windowMinutes,leftPct:h.leftPct,emphasize:h.emphasize,bare:b.get(h)?.bare??!1,row:b.get(h)?.row??0,align:h.leftPct<=2?"start":h.leftPct>=98?"end":"center"}))}function X(o){let r=o.segments[0];if(!r)return null;let e=f(r.startTime),t=null;if(o.sunsetFadeEnabled&&o.sunsetHour!==null&&o.sunsetFadeOffsetMin){let i=Math.round((o.sunsetHour-o.sunsetFadeOffsetMin/60)*60);t=Math.max(i,960)}else o.fadeIn&&(t=Math.max(e-o.fadeIn/60,960));if(t===null||t>=e)return null;let n=i=>{let s=(Math.round(i)%1440+1440)%1440;return`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`},c=o.sunsetFadeEnabled?H(o).color:r.colors[0]??"#888";return{startTime:n(t),endTime:r.startTime,color:c}}function de(o){let r=null;for(let e of o)e.scheduleEndTime!==null&&(!r||f(e.scheduleEndTime)>f(r.scheduleEndTime))&&(r=e);return r}function Le(o,r){let e=de(o),t=o.flatMap(s=>[...s.sunsetHour!==null?[Math.round(s.sunsetHour*60)]:[],...s.segments.map(l=>f(l.startTime))]);if(!e||t.length===0)return null;let n=Math.min(...t),c=f(e.scheduleEndTime),i=S(e,r);return c<=n||i>=c?null:i<n?{until:"on",minutes:n-i,left:1}:{until:"off",minutes:c-i,left:(c-i)/(c-n)}}function Oe({until:o,minutes:r}){let e=Math.max(1,Math.round(r)),t=Math.floor(e/60),n=e%60,c=[t?`${t} hr`:"",n?`${n} min`:""].filter(Boolean).join(" ");return`Lights ${o} in ${c}`}function Ce(o,r){let e=r.length?r:["#7fe9ff"],n=(o?.until==="off"?o.left*100:0)/e.length;return a`<svg class="hud-ring" viewBox="0 0 200 200" aria-hidden="true">
    <circle class="ticks" cx="100" cy="100" r="95" pathLength="360"></circle>
    <circle class="arcs" cx="100" cy="100" r="88" pathLength="360"></circle>
    <circle class="track" cx="100" cy="100" r="79"></circle>
    ${e.map((c,i)=>n>0?xe`<circle class="left" cx="100" cy="100" r="79" pathLength="100" stroke=${c}
            stroke-dasharray="${Math.max(n-.8,.2)} 100" stroke-dashoffset=${-i*n}></circle>`:d)}
  </svg>`}var Se=10;function Ie(o,r){if(o?.until!=="off")return d;let e=r.length?r:["#ffd75e"],t=Math.max(1,Math.ceil(o.left*Se));return a`<div class="hud-bar" aria-hidden="true">
    ${Array.from({length:Se},(n,c)=>a`<span style=${c<t?`background: ${e[c%e.length]}`:""}></span>`)}
  </div>`}var Te=6;function Ae(o,r,e){let t=c=>{if(c.overrideSource==="force_white")return"White";let i=r(c);return i==="on"?"On":i==="off"?"Off":"Not answering"},n=o.lights.length-Te;return a`<div class="hud-box hud-lights">
    ${o.lights.slice(0,Te).map(c=>a`<div class="hud-light">${e(c)}<span class="name">${c.lightName}</span><b>${t(c)}</b></div>`)}
    ${n>0?a`<div class="hud-light more">and ${n} more</div>`:d}
  </div>`}var De=$`
  .tn.hud {
    --hud: #7fe9ff;
    --hud-soft: rgba(127, 233, 255, 0.28);
    container-type: inline-size;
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
    transform: perspective(500px) rotateX(66deg);
    transform-origin: 50% 100%;
    -webkit-mask-image: linear-gradient(transparent 5%, #000 70%);
    mask-image: linear-gradient(transparent 5%, #000 70%);
    pointer-events: none;
  }

  .hud-floor::before {
    content: "";
    position: absolute;
    inset: -64px 0 0;
    background:
      linear-gradient(var(--hud-soft) 2px, transparent 2px) 0 0 / 64px 64px,
      linear-gradient(90deg, var(--hud-soft) 2px, transparent 2px) 50% 0 / 64px 64px;
  }

  @keyframes hud-floor {
    to {
      transform: translateY(64px);
    }
  }

  /* Visor: four corners and a soft dark edge. */
  .tn.hud > .hud-visor {
    position: absolute;
    inset: 10px;
    pointer-events: none;
    --c: var(--hud);
    background:
      linear-gradient(var(--c), var(--c)) 0 0 / 46px 2px,
      linear-gradient(var(--c), var(--c)) 0 0 / 2px 46px,
      linear-gradient(var(--c), var(--c)) 100% 0 / 46px 2px,
      linear-gradient(var(--c), var(--c)) 100% 0 / 2px 46px,
      linear-gradient(var(--c), var(--c)) 0 100% / 46px 2px,
      linear-gradient(var(--c), var(--c)) 0 100% / 2px 46px,
      linear-gradient(var(--c), var(--c)) 100% 100% / 46px 2px,
      linear-gradient(var(--c), var(--c)) 100% 100% / 2px 46px;
    background-repeat: no-repeat;
    opacity: 0.75;
  }

  .hud-grid {
    display: grid;
    gap: 16px;
    box-sizing: border-box;
    min-height: inherit;
    padding: 28px;
  }

  /* Words and buttons stay in front of falling snow. */
  .hud-grid > div:not(.tn-house) > :not(.tn-white) {
    position: relative;
    z-index: 1;
  }

  .hud-time {
    position: relative;
    width: min(100%, 270px);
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
    filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.35));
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
    text-shadow: 0 0 18px var(--hud-soft);
  }

  .hud-clock .time {
    font-size: 62px;
    font-weight: 400;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .hud-clock .ampm,
  .hud-clock .date {
    font-size: 17px;
    color: var(--hud);
  }

  .hud-count {
    width: fit-content;
    margin: 12px auto 0;
    padding: 6px 14px;
    font-size: 19px;
    text-align: center;
    background: rgba(3, 14, 24, 0.78);
  }

  .hud-box {
    padding: 14px 16px;
    background: rgba(3, 14, 24, 0.72);
    border: 1px solid var(--hud-soft);
    clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px));
  }

  .hud-event {
    border-left: 3px solid var(--hud);
  }

  .hud .tn-event {
    margin: 0;
    text-align: left;
  }

  .hud .tn-label {
    font-size: 17px;
    color: var(--hud);
  }

  .hud .tn-title {
    font-size: clamp(28px, 3.4vw, 44px);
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
    font-size: 17px;
    line-height: 1.5;
  }

  .hud-light {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 5px 0;
    font-size: 17px;
  }

  .hud-light .orb {
    flex: none;
    width: 20px;
    height: 20px;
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
    min-width: 0;
    overflow: hidden;
    --hv-display-radius: 0;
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
    height: 90px;
    background: linear-gradient(transparent, var(--hud-soft));
    border-bottom: 1px solid var(--hud);
    opacity: 0.35;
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
    flex: 1;
    border-radius: 0;
    clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px));
  }

  /* Wide enough for a wall tablet: the house fills the middle, behind. */
  @container (min-width: 900px) {
    .hud-grid {
      grid-template-columns: 290px minmax(0, 1fr) 290px;
      grid-template-rows: auto 1fr auto;
      padding: 34px;
    }

    .hud-left,
    .hud-right,
    .hud-mid {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 16px;
      pointer-events: none;
    }

    .hud-left > *,
    .hud-right > *,
    .hud-mid > * {
      pointer-events: auto;
    }

    .hud-left {
      grid-area: 1 / 1 / 4 / 2;
      justify-content: space-between;
    }

    .hud-mid {
      grid-area: 1 / 2 / 2 / 3;
    }

    .hud-right {
      grid-area: 1 / 3 / 4 / 4;
    }

    .hud-right .tn-white {
      flex-direction: column;
      margin-top: auto;
    }

    .hud-right .tn-white button {
      flex: none;
      min-height: 76px;
    }

    .hud .tn-house {
      grid-area: 1 / 1 / 4 / 4;
      margin: 0 190px;
      --header-height: calc(var(--tn-header) + 68px);
    }
  }

  /* On a phone the order is: clock, holiday, alerts, house, lights, white. */
  @container (max-width: 899px) {
    .hud-left,
    .hud-right {
      display: contents;
    }

    .hud-dial { order: 1; }
    .hud-event { order: 2; }
    .hud-mid { order: 3; }
    .hud-grid .tn-white { order: 4; }
    .hud-grid .tn-house { order: 5; }
    .hud-lights { order: 6; }
    .hud-next { order: 7; }

    .hud-grid {
      grid-template-columns: minmax(0, 1fr);
      padding: 22px;
    }

    .hud-mid:empty {
      display: none;
    }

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
`;var Ne={"Christmas Eve":"snow","Christmas Day":"snow","Advent / Christmas Season":"snow","New Year's Eve":"fireworks","New Year's Day":"fireworks","Independence Day":"fireworks","Canada Day":"fireworks","Valentine's Day":"hearts",Halloween:"bats",Thanksgiving:"leaves","Thanksgiving (Canada)":"leaves","St. Patrick's Day":"clovers","St. Patrick's Day (Ireland)":"clovers","Mardi Gras / Fat Tuesday":"confetti","Carnival / Mardi Gras":"confetti"};function ze(o,r){return o==="off"?null:o!=="auto"?o:r&&Object.keys(Ne).includes(r)?Ne[r]:null}var St={hearts:"\u2665",bats:"\u{1F987}",leaves:"\u{1F342}",clovers:"\u2618"},z=(o,r)=>{let e=Math.sin((o+1)*127.1+r*311.7)*43758.5453;return e-Math.floor(e)};function Re(o,r){if(!o)return d;let e=r.length?r:["#ffffff"];return a`<div class="tn-fx ${o}" aria-hidden="true">
    ${Array.from({length:o==="fireworks"?6:o==="bats"?7:o==="snow"?40:18},(n,c)=>{let i=o==="fireworks"?4+z(c,3)*3:11+z(c,3)*13,s=[`left: ${Math.round(z(c,1)*100)}%`,`top: ${o==="fireworks"?12+Math.round(z(c,2)*40):o==="bats"?6+Math.round(z(c,2)*45):0}%`,`--size: ${(.6+z(c,4)*.8).toFixed(2)}`,`animation-duration: ${i.toFixed(1)}s`,`animation-delay: -${(z(c,5)*i).toFixed(1)}s`,...o==="fireworks"||o==="confetti"?[`color: ${e[c%e.length]}`]:[]].join("; ");return a`<i style=${s}>${St[o]??d}</i>`})}
  </div>`}var He=$`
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
`;var Fe=$`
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
  .retro .hud-scan,
  .tn.hud.retro .tn-glow {
    display: none;
  }

  .hud-stars {
    display: none;
  }

  .retro:not(.day) > .hud-stars {
    display: block;
    position: absolute;
    top: 24px;
    left: 24px;
    width: 4px;
    height: 4px;
    color: #fff;
    background: currentColor;
    box-shadow:
      90px 60px, 210px 24px, 340px 110px, 420px 40px, 520px 84px, 610px 20px, 700px 130px, 790px 52px, 880px 96px,
      960px 30px, 1050px 120px, 1130px 64px, 1240px 18px, 1330px 100px, 1420px 44px, 1560px 90px, 1700px 30px,
      60px 180px, 300px 200px, 560px 190px, 840px 210px, 1100px 200px, 1380px 190px, 1640px 210px;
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
    padding: 14px 16px;
    background: #10163c;
    border: 4px solid #fff;
    box-shadow: 0 0 0 4px #10163c;
    clip-path: none;
  }

  .retro .hud-time {
    width: auto;
    aspect-ratio: auto;
  }

  .retro .hud-clock {
    position: static;
    text-shadow: none;
  }

  .retro .hud-clock .time {
    font-size: 54px;
    font-weight: 700;
    letter-spacing: -2px;
  }

  .retro .hud-count {
    margin-top: 10px;
    padding: 0;
    font-size: 16px;
    background: none;
  }

  .hud-bar {
    display: none;
  }

  .retro .hud-bar {
    display: flex;
    gap: 4px;
    margin-top: 12px;
    padding: 4px;
    border: 3px solid #fff;
  }

  .hud-bar span {
    flex: 1;
    height: 14px;
  }

  .retro .hud-light .orb {
    border-radius: 0;
    box-shadow: none;
  }

  .retro .tn-title {
    font-size: clamp(24px, 2.6vw, 34px);
  }

  .retro .tn-colors span {
    width: 24px;
    height: 24px;
    transform: none;
  }

  .retro .tn-white button {
    font-weight: 700;
    border: 4px solid #1a1206;
    box-shadow: 0 0 0 4px #ffe2b8;
    clip-path: none;
  }

  .retro .tn-white button.on {
    border-color: #ffe2b8;
    box-shadow: 0 0 0 4px #10163c;
    background: #10163c;
  }

  .retro .tn-white {
    padding: 4px;
    gap: 16px;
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

  .clock .hud-grid {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(8px, 2.6vh, 28px);
    padding-block: 16px;
    text-align: center;
  }

  .clock .hud-left,
  .clock .hud-right {
    display: contents;
  }

  .clock .hud-time {
    width: auto;
    aspect-ratio: auto;
  }

  .clock .hud-clock {
    position: static;
  }

  .clock .hud-clock .time {
    font-size: clamp(72px, min(25cqw, 30vh), 330px);
    font-weight: 300;
    line-height: 0.95;
  }

  .clock .hud-clock .ampm,
  .clock .hud-clock .date {
    font-size: clamp(18px, min(3.2cqw, 4vh), 38px);
  }

  .clock .hud-count {
    margin-top: 6px;
    background: none;
    font-size: clamp(17px, min(2.4cqw, 3.4vh), 28px);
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
    width: 60px;
    border-radius: 5px;
    transform: none;
  }

  .clock .hud-grid .tn-white {
    flex-direction: row;
    width: min(100%, 560px);
    margin: 0;
  }

  .clock .tn-white button {
    flex: 1;
    min-height: 76px;
    border-radius: 16px;
    clip-path: none;
  }

  .clock .hud-mid {
    width: min(100%, 720px);
    text-align: left;
  }

  /* ── Choices that work on every look ── */
  .hud.flip .hud-left {
    grid-column: 3 / 4;
  }

  .hud.flip .hud-right {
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

  .tn.big:not(.hud) .tn-top,
  .tn.big:not(.hud) .tn-bottom,
  .hud.big .hud-dial,
  .hud.big .hud-box,
  .hud.big .tn-white {
    zoom: 1.2;
  }

  @container (min-width: 900px) {
    .hud.big .hud-grid {
      grid-template-columns: 340px minmax(0, 1fr) 340px;
    }
  }
`;var We={classic:"Classic",hud:"Sci-Fi HUD",retro:"Retro 8-bit",clock:"Big clock"},Pe={auto:"Follow this device's setting",on:"Always move",off:"Hold still"},Ve={off:"None",auto:"Match the holiday",snow:"Snow",fireworks:"Fireworks",hearts:"Hearts",bats:"Bats",leaves:"Falling leaves",clovers:"Clovers",confetti:"Confetti in tonight's colors"},Be={normal:"Normal",large:"Large"},Ue={house:"The house",countdown:"Countdown to lights off",lights:"List of lights",next:"What's next",colors:"Tonight's color chips",glow:"Glowing background"},Tt={look:"The style's own",tonight:"Tonight's color","#7fe9ff":"Ice blue","#6ee7a0":"Green","#ffc861":"Amber","#ff9d6e":"Orange","#ff8d8d":"Red","#ff9ad5":"Pink","#c3a6ff":"Purple"},je=/^#[0-9a-f]{6}$/i;function J(o,r,e,t){if(r==null||r==="")return t;if(typeof r=="string"&&Object.keys(e).includes(r))return r;throw new Error(`"${o}" must be one of: ${Object.keys(e).join(", ")}.`)}function pe(o){let r=Array.isArray(o.hide)?o.hide:[];return{look:J("look",o.look,We,"classic"),motion:J("motion",o.motion,Pe,"auto"),effect:J("effect",o.effect,Ve,"off"),text:J("text",o.text,Be,"normal"),flip:o.flip===!0,dim:o.dim!==!1,accent:o.accent==="tonight"||typeof o.accent=="string"&&je.test(o.accent)?o.accent:"look",hide:new Set(r.filter(e=>typeof e=="string"&&Object.keys(Ue).includes(e)))}}function qe(o,r){let e=o==="tonight"?r[0]:o;if(!e||!je.test(e))return null;let t=[1,3,5].map(i=>parseInt(e.slice(i,i+2),16)),n=i=>i/255<=.03928?i/255/12.92:((i/255+.055)/1.055)**2.4,c=()=>.2126*n(t[0])+.7152*n(t[1])+.0722*n(t[2]);for(let i=0;i<12&&c()<.3;i++)t=t.map(s=>Math.round(s+(255-s)*.15));return`#${t.map(i=>i.toString(16).padStart(2,"0")).join("")}`}var Ke=o=>Object.entries(o).map(([r,e])=>({value:r,label:e})),j=(o,r,e={})=>({name:o,selector:{select:{mode:"dropdown",options:Ke(r),...e}}}),Ge={look:"Style",accent:"Accent color",effect:"Holiday effect",text:"Text size",hide:"Hide these (Force White always stays)",flip:"Swap the left and right sides",motion:"Movement",dim:"Dim the screen after the lights go off"},Ye=[j("look",We),j("accent",Tt,{custom_value:!0}),j("effect",Ve),j("text",Be),{name:"hide",selector:{select:{mode:"list",multiple:!0,options:Ke(Ue)}}},{name:"flip",selector:{boolean:{}}}],Qe=[j("motion",Pe),{name:"dim",selector:{boolean:{}}}];var Xe="chromacal-effect-favorites",Lt=1,Ot=new Set(["none","off","solid"]);function ue(o,r){let e=o?.states[r]?.attributes.effect_list;return Array.isArray(e)?e.filter(t=>typeof t=="string"&&!Ot.has(t.toLowerCase())):[]}var k=class extends G{constructor(){super(...arguments);this.eventName="";this.lights=[];this.saved={};this._entity="";this._filter="";this._error="";this._draft={};this._favorites=Ct()}get _light(){return this.lights.find(e=>e.entity===this._entity)??this.lights[0]}_choice(e){return e in this._draft?this._draft[e]:this.saved[e]??null}_close(){this.dispatchEvent(new CustomEvent("close"))}async _call(e,t){this._error="";try{return await this.hass.callService("chromacal",e,t),!0}catch(n){return this._error=n?.message??String(n),!1}}async _save(){for(let[e,t]of Object.entries(this._draft)){if(t===(this.saved[e]??null))continue;let n={event_name:this.eventName,light_entity:e};if(t!==null&&(n.effect=t),!await this._call("set_event_effect",n))return}this._close()}async _remove(e){let t={event_name:this.eventName,light_entity:e};await this._call("set_event_effect",t)&&this._close()}_toggleFavorite(e){this._favorites=this._favorites.includes(e)?this._favorites.filter(t=>t!==e):[...this._favorites,e];try{localStorage.setItem(Xe,JSON.stringify(this._favorites))}catch{}}render(){let e=this._light;if(!e)return d;let t=this._choice(e.entity),n=ue(this.hass,e.entity),c=this._filter.trim().toLowerCase(),i=n.filter(p=>p.toLowerCase().includes(c)),s=[...i.filter(p=>this._favorites.includes(p)),...i.filter(p=>!this._favorites.includes(p))],l=t!==null&&!n.includes(t),u=p=>this._draft={...this._draft,[e.entity]:p};return a`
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

          ${this.lights.length>1?a`<label>Light
                <select
                  @change=${p=>{this._entity=p.target.value,this._filter=""}}
                >
                  ${this.lights.map(p=>a`<option value=${p.entity} ?selected=${p===e}>${p.name}</option>`)}
                </select>
              </label>`:a`<p class="light">${e.name}</p>`}

          ${this.saved[e.entity]?a`<div class="saved">
                <span>✨ Now set to <strong>${this.saved[e.entity]}</strong></span>
                <button @click=${()=>this._remove(e.entity)}>Remove effect</button>
              </div>`:d}
          ${l?a`<p class="note" role="status">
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
            <button class="row colors" role="radio" aria-checked=${t===null} @click=${()=>u(null)}>
              🎨 Use the event's colors
            </button>
            ${s.map(p=>{let g=this._favorites.includes(p);return a`<div class="item">
                <button class="row" role="radio" aria-checked=${t===p} @click=${()=>u(p)}>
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
            ${s.length===0?a`<p class="muted">No effects match.</p>`:d}
          </div>

          ${this._error?a`<p class="error" role="alert">${this._error}</p>`:d}

          <div class="actions">
            ${e.trying?a`<button @click=${()=>this._call("resume_light",{light_entity:e.entity})}>
                  ⏹️ Stop
                </button>`:a`<button
                  ?disabled=${t===null||l}
                  title="Plays it on the light for a minute, then goes back to the schedule"
                  @click=${()=>this._call("play_effect",{light_entity:e.entity,effect:t,duration_minutes:Lt})}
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
    `}};k.styles=$`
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
  `,m([O({attribute:!1})],k.prototype,"hass",2),m([O()],k.prototype,"eventName",2),m([O({attribute:!1})],k.prototype,"lights",2),m([O({attribute:!1})],k.prototype,"saved",2),m([x()],k.prototype,"_entity",2),m([x()],k.prototype,"_filter",2),m([x()],k.prototype,"_error",2),m([x()],k.prototype,"_draft",2),m([x()],k.prototype,"_favorites",2),k=m([D("chromacal-effect-picker")],k);function Ct(){try{let o=JSON.parse(localStorage.getItem(Xe)??"[]");return Array.isArray(o)?o.filter(r=>typeof r=="string"):[]}catch{return[]}}var Je=2e4;function Z(o,r){if(o.sunsetHour===null||o.scheduleEndTime===null)return!1;let e=S(o,r),t=[o.sunsetHour*60,...o.segments.map(n=>f(n.startTime))];return e<Math.min(...t)||e>=f(o.scheduleEndTime)}function Ze(o,r,e){let t=[],n=i=>o.states[i]?.state,c=i=>{let s=o.states[i]?.attributes.friendly_name;return typeof s=="string"&&s?s:i};for(let i of r){let s=i.lightEntity,l=i.overrideSource==="force_white";if(l&&Z(i,e)&&t.push({id:`white:${s}`,text:`Force White is still on for ${i.lightName}.`,stopWhite:s}),n(s)==="unavailable"){t.push({id:`gone:${s}`,text:`${i.lightName} isn't answering. Check its power and signal.`});continue}let u=W(o,s);for(let p of u.filter(g=>n(g)==="unavailable"))t.push({id:`gone:${p}`,text:`${c(p)} (in ${i.lightName}) isn't answering. Check its power and signal.`});if(l)for(let p of u.filter(g=>n(g)==="off"))t.push({id:`missed:${p}`,text:`${c(p)} is off, but Force White is on. Press Force White again.`,settle:!0});i.verifyResult==="failed"&&t.push({id:`failed:${s}`,text:`${i.lightName} didn't do what ChromaCal told it to. Check its power and signal.`})}return t}var et=$`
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
`,F=["native","daylight","twilight","scifi","mono"],he={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},tt=$`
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
`;var ot="chromacal_layout",It=["upcoming","house"],q={main:["lights","upcoming","house"],side:["skips","controls","manage"]},it={lights:"Lights",upcoming:"Upcoming Events",house:"House View",skips:"Tonight's Skips",controls:"Controls",manage:"Manage Skips"},K={blue:"#2f7fe0",teal:"#12908c",green:"#2e9348",amber:"#b07400",orange:"#d3602a",red:"#d9484b",pink:"#cf489c",purple:"#8a62d9"};function ee(o){return o!=="lights"}function me(o=!1){return{theme:null,accent:null,open:{upcoming:!0,house:o},order:{main:[...q.main],side:[...q.side]},hidden:[]}}var rt=[{id:"everything",name:"Everything",about:"All sections, lights on top",layout:{open:{upcoming:!0,house:!1},order:{main:["lights","upcoming","house"],side:["skips","controls","manage"]},hidden:[]}},{id:"house",name:"House first",about:"Your glowing house on top",layout:{open:{upcoming:!0,house:!0},order:{main:["house","lights","upcoming"],side:["controls","skips","manage"]},hidden:[]}},{id:"planner",name:"Planner",about:"Upcoming holidays and skips first",layout:{open:{upcoming:!0,house:!1},order:{main:["upcoming","lights","house"],side:["skips","manage","controls"]},hidden:["house"]}},{id:"simple",name:"Simple",about:"Just the lights and controls",layout:{open:{upcoming:!0,house:!1},order:{main:["lights","upcoming","house"],side:["controls","skips","manage"]},hidden:["upcoming","house","skips","manage"]}}];function st(o,r){return{...o,open:{...r.open},order:{main:[...r.order.main],side:[...r.order.side]},hidden:[...r.hidden]}}function at(o,r){let e=(t,n)=>t.length===n.length&&t.every((c,i)=>c===n[i]);return e(o.order.main,r.order.main)&&e(o.order.side,r.order.side)&&e([...o.hidden].sort(),[...r.hidden].sort())}function nt(o,r){let e=q[r],t=Array.isArray(o)?e.filter(n=>o.includes(n)):[];return t.sort((n,c)=>o.indexOf(n)-o.indexOf(c)),[...t,...e.filter(n=>!t.includes(n))]}function ct(o,r){if(typeof o!="object"||o===null)return r;let{theme:e,accent:t,open:n,order:c,hidden:i}=o,s={...r,open:{...r.open}};if(s.theme=F.find(l=>l===e)??null,s.accent=Object.keys(K).find(l=>l===t)??null,typeof n=="object"&&n!==null)for(let l of It){let u=n[l];typeof u=="boolean"&&(s.open[l]=u)}if(typeof c=="object"&&c!==null){let{main:l,side:u}=c;s.order={main:nt(l,"main"),side:nt(u,"side")}}return Array.isArray(i)&&(s.hidden=[...q.main,...q.side].filter(l=>ee(l)&&i.includes(l))),s}function lt(o,r,e,t,n){let c=n[n.indexOf(e)+(t==="up"?-1:1)];if(!c)return o;let i=o.order[r].filter(s=>s!==e);return i.splice(i.indexOf(c)+(t==="up"?0:1),0,e),{...o,order:{...o.order,[r]:i}}}function dt(o,r){if(!ee(r))return o;let e=o.hidden.includes(r)?o.hidden.filter(t=>t!==r):[...o.hidden,r];return{...o,hidden:e}}async function pt(o){if(!o.callWS)return null;try{return(await o.callWS({type:"frontend/get_user_data",key:ot}))?.value??null}catch{return null}}async function ge(o,r){if(o.callWS)try{await o.callWS({type:"frontend/set_user_data",key:ot,value:r})}catch{}}var ut="chromacal-panel-theme-preset",bt="chromacal-hidden-alerts",fe="chromacal-house-view-open",At=5,Dt={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},ve=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],ht=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],mt=0,gt=["January","February","March","April","May","June","July","August","September","October","November","December"],Nt={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},zt=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],ft={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function vt(o,r){let e=o.replace("#",""),t=parseInt(e,16),n=t>>16&255,c=t>>8&255,i=t&255;return`rgba(${n}, ${c}, ${i}, ${r})`}function Rt(o){return`#${o.map(r=>Math.max(0,Math.min(255,Math.round(r))).toString(16).padStart(2,"0")).join("")}`}var v=class extends G{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(fe)==="1";this._houseViewLoadFailed=!1;this._layout=me(this._houseViewOpen);this._layoutRequested=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._effectEvent=null;this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText="";this._hiddenAlerts=Ht();this._alertSeen=new Map;this._customizing=!1;this._movingLight=null;this._expandedLights=[]}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(ut);e&&F.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._isPanel&&(this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:U()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:U()})},1e3))}get _isPanel(){return!0}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}get _usesSavedLayout(){return!0}willUpdate(e){super.willUpdate(e),this.hass&&!this._layoutRequested&&this._usesSavedLayout&&(this._layoutRequested=!0,pt(this.hass).then(t=>{t!==null&&(this._layout=ct(t,this._layout),this._followLayout())}))}_followLayout(){let{open:e,theme:t,accent:n}=this._layout;e.house!==this._houseViewOpen&&(this._houseViewOpen=e.house,localStorage.setItem(fe,e.house?"1":"0"),e.house&&this._loadHouseView()),t&&t!==this._themePreset&&(this._themePreset=t,localStorage.setItem(ut,t),this._applyThemeAttribute()),n?(this.style.setProperty("--cc-accent",K[n]),this.style.setProperty("--cc-on-accent","#fff")):(this.style.removeProperty("--cc-accent"),this.style.removeProperty("--cc-on-accent"))}_setSectionOpen(e,t){this._layout.open[e]!==t&&(this._layout={...this._layout,open:{...this._layout.open,[e]:t}},ge(this.hass,this._layout))}_timelineGapPct(e){let n=this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"] .timeline`)?.clientWidth??0;return n>0?Math.min(30,Math.max(2,64/n*100)):9}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){this._setLayout({...this._layout,theme:e.target.value})}_callService(e,t,n){n&&this.hass.callService(e,t,{entity_id:n})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;t!==this._houseViewOpen&&(this._houseViewOpen=t,localStorage.setItem(fe,t?"1":"0"),this._setSectionOpen("house",t),t&&this._loadHouseView())}_loadHouseView(){import("./house-view-GSRW37H4.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let n=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:n}}_onForceWhiteHoldChange(e,t){let n=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:n}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??ve[1].value,n=this._forceWhiteHold[e]??mt;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:n})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:n}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:n}),this._closeQuickColorOverride()}render(){if(!this.hass)return d;B(V(this.hass.locale));let e=A(this.hass);return a`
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
            ${this._isAdmin?a`<a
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
                ${F.map(t=>a`<option value=${t} ?selected=${t===this._themePreset}>
                    ${he[t]}
                  </option>`)}
              </select>
            </label>
          </div>
        </header>

        ${this._customizing?a`<div class="customize-note" role="status">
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
    `}_currentAlerts(e){let t=new Date,n=Ze(this.hass,e.lights,t.getHours()+t.getMinutes()/60),c=new Set(n.map(i=>i.id));for(let i of this._alertSeen.keys())c.has(i)||this._alertSeen.delete(i);return n.filter(i=>this._hiddenAlerts.includes(i.id)?!1:i.settle?(this._alertSeen.has(i.id)||this._alertSeen.set(i.id,t.getTime()),t.getTime()-this._alertSeen.get(i.id)>=Je):!0)}_hideAlert(e){this._hiddenAlerts=[...this._hiddenAlerts,e];try{localStorage.setItem(bt,JSON.stringify({day:new Date().toDateString(),ids:this._hiddenAlerts}))}catch{}}_renderAlerts(e){let t=this._currentAlerts(e);return t.length===0?d:a`<section class="alerts" role="status" aria-label="Needs attention">
      ${t.map(n=>a`<div class="alert-row">
          <span class="alert-text">⚠️ ${n.text}</span>
          ${n.stopWhite?a`<button class="move-btn" @click=${()=>this._resumeLight(n.stopWhite)}>Stop White</button>`:d}
          <button
            class="move-btn"
            title="Hide this on this screen until tomorrow"
            aria-label="Hide until tomorrow: ${n.text}"
            @click=${()=>this._hideAlert(n.id)}
          >
            ✕
          </button>
        </div>`)}
    </section>`}_renderBlock(e,t){switch(e){case"lights":return a`${this._renderLightSections(t)} ${this._renderNotes(t)}`;case"upcoming":return a`<details
          class="collapsible-section upcoming-section"
          ?open=${this._layout.open.upcoming}
          @toggle=${n=>this._setSectionOpen("upcoming",n.target.open)}
        >
          <summary>Upcoming Events</summary>
          ${this._isAdmin?a`<div class="upcoming-header">
                <button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>
              </div>`:d}
          ${this._renderCustomEventList(t)}
          ${t.upcomingEvents.length===0?a`<p class="muted">No events in the next 45 days for your selected categories.</p>`:a`<div class="upcoming-list">
                ${t.upcomingEvents.map(n=>this._renderUpcomingRow(n,t))}
              </div>`}
          ${this._renderNotesOffer(t)}
        </details>`;case"house":return a`<details
          class="collapsible-section house-view-section"
          ?open=${this._houseViewOpen}
          @toggle=${this._onHouseViewToggle}
        >
          <summary>House View</summary>
          ${this._houseViewOpen&&this._houseViewLoadFailed?a`<p class="house-view-reload">
                ChromaCal was updated since this page loaded. Reload the page (Ctrl+Shift+R) to
                open House View.
              </p>`:d}
          ${this._houseViewOpen&&!this._houseViewLoadFailed?a`<chromacal-house-view
                .hass=${this.hass}
                .model=${t.houseView}
                .lights=${t.lights}
              ></chromacal-house-view>`:d}
        </details>`;case"skips":return a`<section class="skip-section">
          <h2>Tonight's Skips</h2>
          ${t.tonightSkips.length===0?a`<p class="muted">Nothing skipped tonight.</p>`:a`<div class="chip-row">
                ${t.tonightSkips.map(n=>this._renderSkipChip(n))}
              </div>`}
        </section>`;case"controls":return a`<details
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
        </details>`;case"manage":return a`<details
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
      </details>`}}_renderColumn(e,t){let n=this._layout.order[e].filter(i=>i!=="manage"||this._isAdmin),c=this._customizing?n:n.filter(i=>!this._layout.hidden.includes(i));return we(c,i=>i,i=>a`<div class="block">
        ${this._customizing?this._renderBlockBar(e,i,n):d}
        ${this._customizing&&i!=="lights"?d:this._renderBlock(i,t)}
      </div>`)}_renderBlockBar(e,t,n){let c=it[t],i=this._layout.hidden.includes(t),s=n.indexOf(t);return a`<div class="block-bar ${i?"off":""}" data-block=${t}>
      <span class="block-title">${c}${i?" (hidden)":""}</span>
      <button
        class="move-btn"
        data-dir="up"
        ?disabled=${s===0}
        aria-label="Move ${c} up"
        @click=${()=>this._moveBlock(e,t,"up",n)}
      >
        ▲
      </button>
      <button
        class="move-btn"
        data-dir="down"
        ?disabled=${s===n.length-1}
        aria-label="Move ${c} down"
        @click=${()=>this._moveBlock(e,t,"down",n)}
      >
        ▼
      </button>
      ${ee(t)?a`<button
            class="move-btn block-hide"
            aria-label="${i?"Show":"Hide"} ${c}"
            @click=${()=>this._setLayout(dt(this._layout,t))}
          >
            ${i?"Show":"Hide"}
          </button>`:a`<span class="muted block-hide">Always shown</span>`}
    </div>`}_setLayout(e){this._layout=e,this._followLayout(),ge(this.hass,e)}async _moveBlock(e,t,n,c){this._setLayout(lt(this._layout,e,t,n,c)),await this.updateComplete;let i=[...this.renderRoot.querySelectorAll(`.block-bar[data-block="${t}"] [data-dir]`)].filter(s=>!s.disabled);(i.find(s=>s.dataset.dir===n)??i[0])?.focus()}_resetLayout(){let{order:e,hidden:t}=me();this._setLayout({...this._layout,order:e,hidden:t,theme:"native",accent:null})}_renderLooks(){let e=this._layout;return a`<div class="looks">
      <h3>Start from a layout</h3>
      <div class="look-row">
        ${rt.map(t=>a`<button
            class="look-btn"
            aria-pressed=${at(e,t.layout)?"true":"false"}
            @click=${()=>this._setLayout(st(this._layout,t.layout))}
          >
            <b>${t.name}</b><span>${t.about}</span>
          </button>`)}
      </div>
      <h3>Colors</h3>
      <div class="look-row">
        ${F.map(t=>a`<button
            class="look-btn"
            aria-pressed=${this._themePreset===t?"true":"false"}
            @click=${()=>this._setLayout({...this._layout,theme:t})}
          >
            <b>${he[t]}</b>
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
        ${Object.keys(K).map(t=>a`<button
            class="look-dot"
            style="background: ${K[t]}"
            title=${t}
            aria-label="${t} accent"
            aria-pressed=${e.accent===t?"true":"false"}
            @click=${()=>this._setLayout({...this._layout,accent:t})}
          >
            ${e.accent===t?"\u2713":""}
          </button>`)}
      </div>
    </div>`}_reportProblemUrl(){let e=new URLSearchParams({template:"bug_report.yml"}),t=this._panelVersion();t&&e.set("chromacal_version",t);let n=this.hass?.config?.version;return n&&e.set("ha_version",n),`https://github.com/TheRealApollyon/ChromaCal/issues/new?${e.toString()}`}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return a`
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
    `}_effectLights(e,t){return t.lights.filter(n=>e.allLights||e.lights.includes(n.lightEntity)).filter(n=>e.effects[n.lightEntity]||ue(this.hass,n.lightEntity).length>0).map(n=>({entity:n.lightEntity,name:n.lightName,trying:n.overrideSource==="color_override"}))}_renderEffectPicker(e){let t=e.upcomingEvents.find(n=>n.name===this._effectEvent);return t?a`<chromacal-effect-picker
      .hass=${this.hass}
      .eventName=${t.name}
      .lights=${this._effectLights(t,e)}
      .saved=${t.effects}
      @close=${()=>this._effectEvent=null}
    ></chromacal-effect-picker>`:d}_renderColorEditor(e,t,n,c){let i=(s,l)=>{let u=s+l;if(u<0||u>=e.length)return;let p=[...e];[p[s],p[u]]=[p[u],p[s]],n(p)};return a`
      <div class="modal-chip-row">
        ${e.length===0?a`<p class="muted">No colors yet. Add at least one below.</p>`:e.map((s,l)=>a`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${s}" title=${s}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===0}
                      @click=${()=>i(l,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>n(e.filter((u,p)=>p!==l))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===e.length-1}
                      @click=${()=>i(l,1)}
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
          @input=${s=>c(s.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=v.MAX_COLORS}
          @click=${()=>n([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,n=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:n,endMonth:t,endDay:n,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(n){this._customError=n?.message??String(n)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(s,l)=>`${gt[s-1].slice(0,3)} ${l}`,n=t(e.startMonth,e.startDay),c=t(e.endMonth,e.endDay),i=n===c?n:`${n} \u2013 ${c}`;return e.repeat==="once"?`${i}, ${e.year}`:`${i} \xB7 yearly`}_renderLightsBadge(e,t,n){if(e)return d;let c=t.map(s=>n.lights.find(l=>l.lightEntity===s)?.lightName??s),i=c.length===0?"No lights":c.length===1?c[0]:`${c.length} lights`;return a`<span class="up-badge custom-badge" title=${c.join(", ")}>${i}</span>`}_renderCustomEventList(e){let t=e.customEvents;return a`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${n=>this._customListOpen=n.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?a`<p class="muted">No custom events yet.</p>`:a`<div class="custom-list">
              ${t.map(n=>a`
                  <div class="custom-row ${n.expired?"expired":""}">
                    <span class="up-icon">${Nt[n.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${n.name}</span>
                    <span class="custom-dates">${this._customDateSummary(n)}</span>
                    <span class="up-badge custom-badge">${ft[n.mode]}</span>
                    ${this._renderLightsBadge(n.allLights,n.lights,e)}
                    <span class="up-chips">
                      ${n.colors.map(c=>a`<span class="up-chip" style="background:${c}"></span>`)}
                    </span>
                    ${this._isAdmin?a`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(n)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(n)}>
                            🗑
                          </button>`:d}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,n=(s,l)=>a`
      <select .value=${String(s)} @change=${u=>l(Number(u.target.value))}>
        ${gt.map((u,p)=>a`<option value=${p+1} ?selected=${p+1===s}>${u}</option>`)}
      </select>
    `,c=(s,l)=>a`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(s)}
        @input=${u=>l(Number(u.target.value))}
      />
    `,i=(s,l,u)=>a`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===s}
          @change=${()=>this._updateDraft({mode:s})}
        />
        <span><strong>${l}</strong><br /><span class="muted">${u}</span></span>
      </label>
    `;return a`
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
              ${zt.map(s=>a`<option value=${s.value} ?selected=${s.value===t.eventType}>${s.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${v.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,s=>this._updateDraft({colors:s}),s=>this._updateDraft({pickerValue:s}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${n(t.startMonth,s=>this._updateDraft({startMonth:s}))}
              ${c(t.startDay,s=>this._updateDraft({startDay:s}))}
              <span class="muted">to</span>
              ${n(t.endMonth,s=>this._updateDraft({endMonth:s,endTouched:!0}))}
              ${c(t.endDay,s=>this._updateDraft({endDay:s,endTouched:!0}))}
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
              ${t.repeat==="once"?a`<input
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
              ${t.startTime!==null?a`<input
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
              ${t.endTime!==null?a`<input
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
            ${t.allLights?d:a`<div class="ce-light-list">
                  ${e.lights.map(s=>a`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(s.lightEntity)}
                        @change=${l=>{let u=l.target.checked,p=t.lights.filter(g=>g!==s.lightEntity);this._updateDraft({lights:u?[...p,s.lightEntity]:p})}}
                      />
                      ${s.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${i("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?a`<div class="ce-sub">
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
            ${i("with","Share the night","Your event runs in its time window; tonight's other events share the rest.")}
            ${i("fallback","Only on quiet nights","Runs only when nothing else is scheduled that night.")}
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

          ${this._customError?a`<div class="ce-error" role="alert">${this._customError}</div>`:d}

          <div class="modal-actions">
            ${t.id?a`<button
                  class="control-btn"
                  @click=${async()=>{await this._deleteCustomEvent({id:t.id,name:t.name})&&this._closeCustomModal()}}
                >
                  Delete
                </button>`:a`<span></span>`}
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
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderNotes(e){let{notes:t}=e;return!t.enabled||t.notes.length===0?d:a`
      <section class="notes-card" aria-label="On this day">
        <div class="notes-header">
          <h2>On This Day</h2>
          ${this._isAdmin?a`<button
                class="link-btn"
                @click=${()=>this._toggleSwitch(t.switchEntityId,!0)}
                title="Stop showing daily notes"
              >
                Hide notes
              </button>`:d}
        </div>
        ${t.notes.map(n=>a`<div class="note">
            <div class="note-event"><span aria-hidden="true">${n.icon}</span> ${n.event}</div>
            <p class="note-text">${n.text}</p>
          </div>`)}
      </section>
    `}_renderNotesOffer(e){let{notes:t}=e;return t.enabled||!t.switchEntityId||!this._isAdmin?d:a`<button
      class="link-btn notes-offer"
      @click=${()=>this._toggleSwitch(t.switchEntityId,!1)}
    >
      📖 Show a short note about each holiday
    </button>`}_showingInstead(e,t){if(!e.isToday||e.permanentSkip?.isOn||e.tonightSkip?.isOn)return"";let n=t.lights.flatMap(c=>c.segments);return n.some(c=>c.name===e.name)?"":[...new Set(n.map(c=>c.name))].join(", ")}_renderUpcomingRow(e,t){let n=this._showingInstead(e,t),c=n!==""&&t.lights.some(u=>u.segments.some(p=>["sacred","vigil"].includes(p.eventType))),i=e.permanentSkip,s=e.tonightSkip,l=e.customId?t.customEvents.find(u=>u.id===e.customId)??null:null;return a`
      <div class="upcoming-row ${e.isToday?"today":""} ${i?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name"
          >${e.name}${n?a`<span class="up-instead">Not showing tonight: ${n} is on instead</span>`:d}</span
        >
        ${l?a`<span class="up-badge custom-badge">${ft[l.mode]}</span>
              ${this._renderLightsBadge(l.allLights,l.lights,t)}`:a`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(u=>a`<span class="up-chip" style="background:${u}"></span>`)}
        </span>
        ${e.isToday&&!l&&!c&&!i?.isOn&&!s?.isOn?a`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear this and go back to the normal night":"Show this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:d}
        ${this._isAdmin?l?a`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(l,!0)}
              title="Edit this event's colors"
            >
              🎨
            </button>`:a`<button
              class="up-action-btn ${e.overrideColors?"active":""}"
              @click=${()=>this._openColorModal(e)}
              title=${e.overrideColors?"Customized. Click to edit":"Customize colors for this event"}
            >
              🎨
            </button>`:d}
        ${this._isAdmin&&this._effectLights(e,t).length>0?a`<button
              class="up-action-btn ${Object.keys(e.effects).length>0?"active":""}"
              @click=${()=>this._effectEvent=e.name}
              title=${Object.values(e.effects).join(", ")||"Run a light effect for this event"}
              aria-label="Light effect for ${e.name}"
            >
              ✨
            </button>`:d}
        ${s?a`<button
              class="up-action-btn ${s.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(s.entityId,s.isOn)}
              title=${s.isOn?"Skipped tonight. Click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:d}
        ${i&&(this._isAdmin||i.isOn)?a`<button
              class="up-action-btn ${i.isOn?"active":""}"
              ?disabled=${!this._isAdmin}
              @click=${()=>this._toggleSwitch(i.entityId,i.isOn)}
              title=${this._isAdmin?i.isOn?"Turn back on, so this event runs again":"Permanently skip this event":"Skipped permanently. An admin can turn it back on"}
            >
              ${i.isOn?"\u2298":"\u25CB"}
            </button>`:d}
        ${l&&this._isAdmin?a`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(l)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(l)}>
                🗑
              </button>`:d}
      </div>
    `}_renderSkipChip(e){return a`
      <button
        class="chip ${e.isOn?"skipped":""}"
        @click=${()=>this._toggleSwitch(e.entityId,e.isOn)}
        title=${e.isOn?"Skipped. Click to restore":"Click to skip"}
      >
        ${e.eventName}
      </button>
    `}_orbColor(e){let t=this.hass?.states[e.lightEntity],n=t?.state==="on";if(n){let s=W(this.hass,e.lightEntity).map(p=>this.hass?.states[p]).find(p=>p?.state==="on")??t,l=s.attributes.rgb_color;if(Array.isArray(l)&&l.length===3)return{color:Rt(l),isOn:n};let u=s.attributes.color_temp_kelvin;if(u!=null)return{color:ce(u),isOn:n}}let c=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return{color:e.currentColors[c??0],isOn:n}}_splitColors(e){if(e.currentEffect||e.overrideSource||e.activeColorEvent!==e.currentEventName)return[];let t=e.activeColorIndexes.map(n=>e.currentColors[n]).filter(Boolean);return t.length>1?t:[]}_renderOrb(e,t){let{color:n,isOn:c}=this._orbColor(e),i=c?this._splitColors(e):[],s=i.map((g,y)=>`${g} ${y*360/i.length}deg ${(y+1)*360/i.length}deg`).join(", "),l=i.length?`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, transparent 45%, rgba(0,0,0,.4) 100%), conic-gradient(${s})`:`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${n} 45%, rgba(0,0,0,.5) 100%)`,u=c&&!e.overrideSource&&e.currentColors.length>=At,p=n?`background: ${l}; box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${vt(n,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${vt(n,.208)};`:"";return a`<div
      class="orb ${t} ${u?"spinning":""} ${c?"":"idle"}"
      style=${p}
      title=${c?"What this light is showing now":"Light is off. This is tonight's color"}
    ></div>`}_renderLightGrid(e){return e.lights.length===0?a`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`:a`<section class="light-grid ${this.narrow?"narrow":""}">
      ${e.lights.map(t=>this._renderLightCard(t))}
    </section>`}_renderCompactContent(e){let t=this._canExpandLights&&e.currentStart&&e.currentEnd;return a`
      ${this._renderOrb(e,"compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${e.lightName}</span>
        <span class="event-name-headline compact">${e.currentEventName??"\u2014"}</span>
        ${t?a`<span class="compact-time">${N(e.currentStart,e.currentEnd)}</span>`:d}
      </div>
    `}_renderLightSections(e){if(e.lights.length===0)return this._renderLightGrid(e);let t=e.lights.filter(s=>s.isGroup),n=e.lights.filter(s=>!s.isGroup);return(t.length>0&&n.length>0?[{title:"Groups",lights:t},{title:"Single lights",lights:n}]:[{title:"Lights",lights:e.lights}]).map(({title:s,lights:l})=>a`<section class="light-section">
        <h2>${s} <span class="section-count">${l.length}</span></h2>
        <div class="light-grid sectioned ${this.narrow?"narrow":""}">
          ${l.map((u,p)=>this._renderLightCard(u,l,p))}
        </div>
      </section>`)}async _moveLightInSection(e,t,n){if(this._movingLight)return;let c=t.indexOf(e),i=t[n==="up"?c-1:c+1];if(!i)return;let s=A(this.hass).lights.map(u=>u.lightEntity),l=Math.abs(s.indexOf(i.lightEntity)-s.indexOf(e.lightEntity));this._movingLight=e.lightEntity;try{for(let u=0;u<l;u++)await this.hass.callService("chromacal","move_light",{light_entity:e.lightEntity,direction:n})}finally{this._movingLight=null}}get _canExpandLights(){return!0}_toggleExpanded(e){this._expandedLights=this._expandedLights.includes(e)?this._expandedLights.filter(t=>t!==e):[...this._expandedLights,e]}_renderForceWhite(e){return e.forceWhiteEntityId?e.overrideSource==="force_white"?a`<button class="force-white-btn active" @click=${()=>this._resumeLight(e.lightEntity)}>
          Stop White
        </button>`:a`<button class="force-white-btn" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
          Force White
        </button>`:d}_renderLightCard(e,t=[],n=0){let c=this._canExpandLights;if(!(c&&this._expandedLights.includes(e.lightEntity)))return a`<div class="light-card compact" data-light-entity=${e.lightEntity}>
        ${c?a`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ${this._renderCompactContent(e)}<span class="compact-chevron">▾</span>
            </button>`:this._renderCompactContent(e)}
        ${this._renderForceWhite(e)}
      </div>`;let s=new Date().getHours()+new Date().getMinutes()/60,l=Ee(e,s),u=Me(e,s,l,this._timelineGapPct(e.lightEntity)),p=u.some(b=>b.row===1&&!b.bare),g=X(e),y=le(e),E=S(e,s);return a`
      <div class="light-card expanded" data-light-entity=${e.lightEntity}>
        <div class="expanded-bar">
          ${this._isAdmin&&t.length>1?a`<div class="move-buttons">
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
            ${e.currentStart&&e.currentEnd?a`<span class="event-time-range"
                  >${N(e.currentStart,e.currentEnd)}</span
                >`:d}
          </div>
          ${this._renderForceWhite(e)}
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?a`<div class="timeline-wrapper ${p?"two-rows":""}">
              <div class="timeline">
                ${g?(()=>{let{leftPct:b,widthPct:_}=Y(g.startTime,g.endTime,l);return _>0?a`<div
                            class="timeline-seg fade-in"
                            style="left:${b}%; width:${_}%; background:linear-gradient(to right, transparent, ${g.color})"
                            title="Fading in (${N(g.startTime,g.endTime)})"
                          ></div>`:d})():d}
                ${y?(()=>{let{leftPct:b,widthPct:_}=Y(y.startTime,y.endTime,l),h=E>=f(y.startTime)&&E<f(y.endTime);return a`<div
                        class="timeline-seg warm ${h?"current":""}"
                        style="left:${b}%; width:${_}%; background:${H(e).color}"
                        title="${H(e).label} (${N(y.startTime,y.endTime)})"
                      ></div>`})():d}
                ${e.segments.map(b=>{let{leftPct:_,widthPct:h}=Y(b.startTime,b.endTime,l),w=b.name===e.currentEventName;return a`<div
                    class="timeline-seg ${w?"current":""}"
                    style="left:${_}%; width:${h}%; background:${b.colors[0]??"var(--cc-s2)"}"
                    title="${b.name} (${N(b.startTime,b.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${u.map(b=>a`
                    <div
                      class="tl-mark ${b.align} ${b.label==="NOW"?"now":""} ${b.row===1?"row1":""}"
                      style="left:${b.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${b.bare?d:a`<span class="tl-mark-lbl ${b.emphasize?"hl":""}"
                              >${b.label}</span
                            ><span class="tl-mark-lbl ${b.emphasize?"hl":""}">${L(b.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?a`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >Fades off over ${Q(e.fadeOut)}</span
                  >
                </div>`:d}`:d}
        ${this._renderScheduleList(e,s)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentEffect&&!e.overrideSource)return a`<div class="color-breakdown">
        <div class="cb-row on">
          <span class="cb-hex">✨ ${e.currentEffect}</span>
          <span class="cb-state">ON</span>
        </div>
      </div>`;if(e.currentColors.length===0)return d;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndexes:[];return a`
      <div class="color-breakdown">
        ${e.currentColors.map((n,c)=>{let i=t.includes(c),s=parseInt(n.replace("#",""),16),l=`${s>>16&255}, ${s>>8&255}, ${s&255}`;return a`<div class="cb-row ${i?"on":""}">
            <span class="cb-swatch" style="background:${n}"></span>
            <span class="cb-hex">${n.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${l})</span>
            <span class="cb-state">${i?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",n=e.overrideSource==="color_override",c=e.overrideSource==="force_white",i=this._forceWhiteKelvin[e.lightEntity]??ve[1].value,s=this._forceWhiteHold[e.lightEntity]??mt;return a`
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
            class="qc-btn qc-btn-force-white ${c?"active":""}"
            @click=${()=>c?this._resumeLight(e.lightEntity):this._fireForceWhiteCustom(e.lightEntity)}
          >
            <span class="qc-icon">${c?"\u23F9\uFE0F":"\u{1F4A1}"}</span>
            <span>${c?"Stop White":"Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteKelvinChange(e.lightEntity,l)}
              .value=${String(i)}
            >
              ${ve.map(l=>a`<option value=${l.value} ?selected=${l.value===i}>${l.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteHoldChange(e.lightEntity,l)}
              .value=${String(s)}
            >
              ${ht.map(l=>a`<option value=${l.value} ?selected=${l.value===s}>Hold: ${l.label}</option>`)}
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
    `}_renderQuickColorOverrideModal(){let e=this._quickColorOverride;return a`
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
              ${ht.map(t=>a`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let n=S(e,t),c=(g,y)=>({kind:"point",label:g,time:L(y),done:n>=f(y)}),i=[];e.sunsetHour!==null&&i.push(c("Lights On",P(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&i.push(c("HA Fade-In Starts",P(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let s=e.segments[0];s&&i.push(c("ChromaCal Colors Fire",s.startTime)),e.fadeIn!==null&&i.push({kind:"feature",label:"Color Fade-In",value:Q(e.fadeIn),isOn:e.fadeIn>0});for(let g of e.segments){let y=f(g.startTime),E=f(g.endTime);i.push({kind:"segment",label:g.name,time:N(g.startTime,g.endTime),done:n>=E,active:n>=y&&n<E,color:g.colors[0]??null})}let l=ae(e);e.warmwhiteEnabled&&l!==null&&i.push(c("Warm White",l)),i.push({kind:"feature",label:H(e).label,value:e.warmwhiteTime!==null?L(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&i.push({kind:"feature",label:"Dim Out",value:Q(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&i.push(c("Lights Off",e.scheduleEndTime)),i.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?L(se(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let u=e.warmwhiteEnabled?re(n,l):null,p=re(n,e.scheduleEndTime);return a`
      <div class="schedule-list">
        ${e.overrideSource?a`<div class="schedule-override-banner">
              ${Dt[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:d}
        ${u||p?a`<div class="schedule-countdowns">
              ${u?a`<span>${u} until ${L(l)}</span>`:d}
              ${p?a`<span>${p} until ${L(e.scheduleEndTime)}</span>`:d}
            </div>`:d}
        ${i.map(g=>this._renderScheduleRow(g))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return a`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,n=e.done?"\u2705":t?"\u25B6":"\u25CB";return a`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${n}</span>
      ${e.kind==="segment"&&e.color?a`<span class="sched-row-swatch" style="background:${e.color}"></span>`:d}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?a`<span class="sched-now">◀ NOW</span>`:d}
    </div>`}};v.MAX_COLORS=6,v.styles=[et,tt,$`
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
    `],m([O({attribute:!1})],v.prototype,"hass",2),m([O({type:Boolean})],v.prototype,"narrow",2),m([O({attribute:!1})],v.prototype,"panel",2),m([x()],v.prototype,"_themePreset",2),m([x()],v.prototype,"_skipFilter",2),m([x()],v.prototype,"_manageSkipsOpen",2),m([x()],v.prototype,"_controlsOpen",2),m([x()],v.prototype,"_houseViewOpen",2),m([x()],v.prototype,"_houseViewLoadFailed",2),m([x()],v.prototype,"_layout",2),m([x()],v.prototype,"_colorModalEvent",2),m([x()],v.prototype,"_colorModalColors",2),m([x()],v.prototype,"_colorModalPickerValue",2),m([x()],v.prototype,"_effectEvent",2),m([x()],v.prototype,"_customDraft",2),m([x()],v.prototype,"_customError",2),m([x()],v.prototype,"_customSaving",2),m([x()],v.prototype,"_customListOpen",2),m([x()],v.prototype,"_forceWhiteKelvin",2),m([x()],v.prototype,"_forceWhiteHold",2),m([x()],v.prototype,"_quickColorOverride",2),m([x()],v.prototype,"_clockText",2),m([x()],v.prototype,"_hiddenAlerts",2),m([x()],v.prototype,"_customizing",2),m([x()],v.prototype,"_movingLight",2),m([x()],v.prototype,"_expandedLights",2),v=m([D("chromacal-panel")],v);var R=class extends v{constructor(){super(),this.narrow=!0}setConfig(r){}get _isPanel(){return!1}get _canExpandLights(){return!1}get _usesSavedLayout(){return!1}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,A(this.hass).lights.length):1}getGridOptions(){return{rows:"auto",columns:12,min_columns:6}}render(){if(!this.hass)return d;B(V(this.hass.locale));let r=A(this.hass);return a`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(r)}</div>
      </ha-card>
    `}};R.styles=[...v.styles,$`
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
    `],R=m([D("chromacal-card")],R);var I=class extends R{constructor(){super(...arguments);this._config={type:"custom:chromacal-house-card"}}connectedCallback(){super.connectedCallback(),this._loadHouseView()}setConfig(e){if(e.view&&!["auto","2d","3d"].includes(e.view))throw new Error('"view" must be auto, 2d or 3d.');this._config=e}static getConfigForm(){let e={view:"What to show",still:"Keep the house still (can't be turned by touch)",show_lights:"Show each light and Force White under the house"};return{schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Whichever I picked last"},{value:"3d",label:"3D model"},{value:"2d",label:"2D picture"}]}}},{name:"still",selector:{boolean:{}}},{name:"show_lights",selector:{boolean:{}}}],computeLabel:t=>e[t.name]??t.name}}static getStubConfig(){return{view:"auto",show_lights:!0}}getCardSize(){return 6+(this._config.show_lights?super.getCardSize():0)}_renderHouse(e,t={}){let n=this._config.view;return this._houseViewLoadFailed?a`<p class="house-view-reload">
          ChromaCal was updated since this page loaded. Reload the page to see your house.
        </p>`:a`<chromacal-house-view
          display
          .look=${t.look??""}
          .tint=${t.tint??""}
          ?calm=${t.calm??!1}
          ?still=${this._config.still??!1}
          .view=${n==="2d"||n==="3d"?n:""}
          .hass=${this.hass}
          .model=${e.houseView}
          .lights=${e.lights}
        ></chromacal-house-view>`}render(){if(!this.hass)return d;B(V(this.hass.locale));let e=A(this.hass);return a`
      <ha-card>
        ${this._renderHouse(e)}
        ${this._config.show_lights?a`<div class="house-lights">${this._renderLightGrid(e)}</div>`:d}
      </ha-card>
    `}};I.styles=[...R.styles,$`
      ha-card {
        overflow: hidden;
      }

      .house-lights {
        container-type: inline-size;
        padding: 12px;
      }
    `],m([x()],I.prototype,"_config",2),I=m([D("chromacal-house-card")],I);var C=class extends I{constructor(){super(...arguments);this._now=new Date;this._awakeUntil=0;this._options=pe({type:"custom:chromacal-tonight-card"})}connectedCallback(){super.connectedCallback(),this._now=new Date,this._tick=setInterval(()=>this._now=new Date,5e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._tick)}setConfig(e){let t=pe(e);super.setConfig(e),this._options=t}static getConfigForm(){let e=I.getConfigForm();return{schema:[...Ye,...e.schema.filter(t=>t.name!=="show_lights"),...Qe],computeLabel:t=>Ge[t.name]??e.computeLabel(t)}}static getStubConfig(){return{look:"classic",view:"auto",dim:!0}}getCardSize(){return 10}_isMoving(e){return e||this._options.motion==="off"?!1:this._options.motion==="on"||!window.matchMedia("(prefers-reduced-motion: reduce)").matches}_isDim(e,t){if(!this._options.dim||this._now.getTime()<this._awakeUntil||e.lights.length===0)return!1;let n=this.hass.states["sun.sun"]?.state;return(n?n==="below_horizon":t<6||t>=21)&&e.lights.every(i=>Z(i,t)&&this.hass.states[i.lightEntity]?.state!=="on")}_headline(e,t){let n=e.lights.find(l=>l.currentEventName)??e.lights[0];if(!n)return{label:"ChromaCal",title:"No lights yet",colors:[]};if(e.globals.emergencyOn)return{label:"Right now",title:"Emergency Mode",colors:["#ff0000","#0000ff"]};if(e.lights.every(l=>l.overrideSource==="force_white"))return{label:"Right now",title:"Force White",colors:["#ffd9a8"]};let c=n.currentEventName??"Nothing planned",i=n.currentColors;if(Z(n,t))return n.scheduleEndTime!==null&&S(n,t)>=f(n.scheduleEndTime)?{label:"Lights are off for the night",title:c,colors:i}:{label:"Tonight",title:c,colors:i};let s=le(n);return s&&S(n,t)>=f(s.startTime)?{label:`Until ${L(s.endTime)}`,title:"Warm white",colors:[H(n).color]}:{label:"Right now",title:c,colors:i}}_renderNext(e,t){let n=e.upcomingEvents.find(l=>!l.isToday&&!l.permanentSkip?.isOn),c=de(e.lights),i=c?.scheduleEndTime,s=c&&i&&S(c,t)<f(i);return a`<div class="tn-next">
      ${s?a`<div>Lights off at ${L(i)}</div>`:d}
      ${n?a`<div>
            Next: ${n.icon} ${n.name},
            ${new Date(`${n.date}T00:00`).toLocaleDateString(this.hass.locale?.language,{weekday:"short",month:"short",day:"numeric"})}
          </div>`:d}
    </div>`}_renderBigWhite(e){let t=e.lights.filter(c=>c.forceWhiteEntityId);if(t.length===0)return d;let n=t.filter(c=>c.overrideSource==="force_white");return a`<div class="tn-white">
      ${n.length<t.length?a`<button @click=${()=>t.forEach(c=>this._fireForceWhiteCustom(c.lightEntity))}>
            Force White
          </button>`:d}
      ${n.length>0?a`<button class="on" @click=${()=>n.forEach(c=>this._resumeLight(c.lightEntity))}>
            Stop White
          </button>`:d}
    </div>`}_renderStage(e,t,n,c,i,{label:s,title:l},u,p){let{look:g,hide:y}=this._options,E=this.hass.locale?.language,b=new Intl.DateTimeFormat(E,{hour:"numeric",minute:"2-digit",hour12:U()}).formatToParts(this._now),_=b.find(M=>M.type==="dayPeriod")?.value,h=b.filter(M=>M.type!=="dayPeriod").map(M=>M.value).join("").trim(),w=y.has("countdown")?null:Le(e.lights,t),T=this.hass.states["sun.sun"]?.state,te=T?T==="above_horizon":t>=7&&t<18,xt=g!=="clock"&&!y.has("house");return a`<ha-card>
      <div
        class="tn hud ${g} ${te?"day":""} ${p} ${e.globals.emergencyOn?"alarm":""}"
        style=${u?`--hud: ${u}; --hud-soft: ${u}47`:""}
        @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
      >
        ${c?a`<div class="tn-glow" style="background: ${c}"></div>`:d}
        <div class="hud-floor"></div>
        <div class="hud-stars"></div>
        <div class="hud-visor"></div>
        <div class="hud-grid">
          ${xt?a`<div class="tn-house">
                ${e.houseView.path2d||e.houseView.path3d?a`${this._renderHouse(e,{look:g==="retro"?"pixel":"hologram",tint:u??"",calm:!this._isMoving(n)})}
                      <div class="hud-scan"></div>`:a`<div class="tn-orbs">
                      ${e.lights.map(M=>a`<div>${this._renderOrb(M,"full")}<span>${M.lightName}</span></div>`)}
                    </div>`}
              </div>`:d}
          <div class="hud-left">
            <div class="hud-dial">
              <div class="hud-time">
                ${Ce(w,i)}
                <div class="hud-clock">
                  <div class="time">${h}</div>
                  ${_?a`<div class="ampm">${_}</div>`:d}
                  <div class="date">
                    ${this._now.toLocaleDateString(E,{weekday:"short",month:"short",day:"numeric"})}
                  </div>
                </div>
              </div>
              ${Ie(w,i)}
              ${w?a`<div class="hud-count">${Oe(w)}</div>`:d}
            </div>
            ${y.has("lights")||g==="clock"?d:Ae(e,M=>this.hass.states[M.lightEntity]?.state,M=>this._renderOrb(M,"full"))}
          </div>
          <div class="hud-mid">${this._renderAlerts(e)}</div>
          <div class="hud-right">
            <div class="hud-box hud-event tn-event">
              <div class="tn-label">${s}</div>
              <div class="tn-title">${l}</div>
              ${this._renderChips(i)}
            </div>
            ${y.has("next")?d:a`<div class="hud-box hud-next">${this._renderNext(e,t)}</div>`}
            ${this._renderBigWhite(e)}
          </div>
        </div>
        ${this._renderFx(e,n,i)}
        <div class="tn-dim"></div>
      </div>
    </ha-card>`}_renderChips(e){return this._options.hide.has("colors")?d:a`<div class="tn-colors">${e.map(t=>a`<span style="background: ${t}"></span>`)}</div>`}_renderFx(e,t,n){if(!this._isMoving(t)||e.globals.emergencyOn)return d;let c=e.lights.find(i=>i.currentEventName)?.currentEventName??null;return Re(ze(this._options.effect,c),n)}render(){if(!this.hass)return d;B(V(this.hass.locale));let e=A(this.hass),t=this._now.getHours()+this._now.getMinutes()/60,{label:n,title:c,colors:i}=this._headline(e,t),s=this.hass.locale?.language,l=i.filter(T=>/^#[0-9a-f]{6}$/i.test(T)),u=["25% 30%","75% 35%","50% 80%","15% 75%"].map((T,te)=>l.length?`radial-gradient(circle at ${T}, ${l[te%l.length]}, transparent 38%)`:""),{look:p,hide:g,text:y,flip:E}=this._options,b=g.has("glow")?"":u.filter(Boolean).join(", "),_=this._isDim(e,t),h=e.globals.emergencyOn?null:qe(this._options.accent,l),w=[_&&"dim",this._isMoving(_)&&"moving",y==="large"&&"big",E&&"flip"].filter(Boolean).join(" ");return p!=="classic"?this._renderStage(e,t,_,b,l,{label:n,title:c},h,w):a`
      <ha-card>
        <div
          class="tn ${w}"
          style=${h?`--tn-accent: ${h}`:""}
          @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
        >
          ${b?a`<div class="tn-glow" style="background: ${b}"></div>`:d}
          <div class="tn-top">
            <div>
              <div class="tn-clock">
                ${this._now.toLocaleTimeString(s,{hour:"numeric",minute:"2-digit",hour12:U()})}
              </div>
              <div class="tn-date">
                ${this._now.toLocaleDateString(s,{weekday:"long",month:"long",day:"numeric"})}
              </div>
            </div>
            <div class="tn-event">
              <div class="tn-label">${n}</div>
              <div class="tn-title">${c}</div>
              ${this._renderChips(l)}
            </div>
          </div>
          ${this._renderAlerts(e)}
          <div class="tn-house">
            ${g.has("house")?d:e.houseView.path2d||e.houseView.path3d?this._renderHouse(e):a`<div class="tn-orbs">
                  ${e.lights.map(T=>a`<div>${this._renderOrb(T,"full")}<span>${T.lightName}</span></div>`)}
                </div>`}
          </div>
          <div class="tn-bottom">
            ${g.has("next")?d:this._renderNext(e,t)} ${this._renderBigWhite(e)}
          </div>
          ${this._renderFx(e,_,l)}
          <div class="tn-dim"></div>
        </div>
      </ha-card>
    `}};C.styles=[...I.styles,$`
      .tn {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-sizing: border-box;
        min-height: 420px;
        padding: clamp(12px, 2.5vw, 28px);
        overflow: hidden;
        overflow: clip; /* unlike hidden, lets Force White stick to the screen */
        color: #fff;
        background: #05070d;
        --tn-header: var(--header-height, 56px);
      }

      :host([layout="panel"]) .tn {
        min-height: calc(100vh - var(--tn-header));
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
        font-size: clamp(40px, 8vw, 92px);
        font-weight: 300;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .tn-date,
      .tn-label,
      .tn-next {
        font-size: clamp(14px, 1.8vw, 20px);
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
        font-size: clamp(24px, 4.2vw, 50px);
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
        align-items: center;
        /* Leaves room above and below, so the button is always on screen. */
        --header-height: calc(var(--tn-header) + 290px);
      }

      .tn-house chromacal-house-view {
        display: block;
        width: 100%;
        --hv-display-radius: 16px;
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

      .tn-orbs .orb {
        width: 110px;
        height: 110px;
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
        bottom: 12px;
        z-index: 2;
      }

      .tn-white button {
        min-height: 64px;
        padding: 0 32px;
        font: inherit;
        font-size: 20px;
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
        .tn-event,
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
    `,De,Fe,He],m([O({reflect:!0})],C.prototype,"layout",2),m([x()],C.prototype,"_now",2),m([x()],C.prototype,"_awakeUntil",2),m([x()],C.prototype,"_options",2),C=m([D("chromacal-tonight-card")],C);function Ht(){try{let o=JSON.parse(localStorage.getItem(bt)??"null");return o?.day!==new Date().toDateString()||!Array.isArray(o.ids)?[]:o.ids.filter(r=>typeof r=="string")}catch{return[]}}function be(o,r){return(e,t)=>{try{let n=A(e);return r&&!n.houseView.path2d&&!n.houseView.path3d?null:n.lights.some(i=>i.lightEntity===t||i.scheduleEntityId===t||W(e,i.lightEntity).includes(t))?{config:{type:`custom:${o}`}}:null}catch{return null}}}window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights.",getEntitySuggestion:be("chromacal-card",!1)});window.customCards.push({type:"chromacal-house-card",name:"ChromaCal House",description:"Your house in 2D or 3D, glowing in your lights' live colors.",getEntitySuggestion:be("chromacal-house-card",!0)});window.customCards.push({type:"chromacal-tonight-card",name:"ChromaCal Tonight",description:"Full screen for a wall tablet: the time, tonight's holiday, your house and a big Force White.",getEntitySuggestion:be("chromacal-tonight-card",!1)});export{R as ChromaCalCard,I as ChromaCalHouseCard,v as ChromaCalPanel,C as ChromaCalTonightCard};
