import{a as k,b as s,c as de,d as u,e as P,f as I,g as T,h as x,j as ue,k as C,l as H}from"./chunk-ZRTW7KL5.js";import{a as m}from"./chunk-JFKSI6I7.js";function me(n){let[l,e]=n.split(":").map(Number);return l*60+e}function ge(n){return n>=960?n:n+1440}function pe(n){return ge(Math.round(n*60))}function v(n){return ge(me(n))}var qe=20,je=10,Ke=1.25,Ge=20,Ye=720,he=30;function E(n,l){let e=Math.round(l*60)%1440;if(e>=960)return e;let t=e+1440,i=n.scheduleEndTime!==null?v(n.scheduleEndTime):null;return i!==null&&t<i?t:e}var G=30;function Qe(n){if(n.scheduleEndTime===null)return null;let l=v(n.scheduleEndTime);return n.verifyOffEnabled?l+G:l}function fe(n,l){let e=E(n,l),t=n.scheduleEndTime!==null?v(n.scheduleEndTime):null,i=Qe(n);if(t!==null&&i!==null&&e>=i&&n.segments.length>0){let p=Math.min(...n.segments.map(d=>v(d.startTime)));return{startMin:p,spanMin:Math.max(t-p,he)}}let a=Math.max(i!==null?i+qe-e:Ye,he),o={startMin:e,spanMin:a},c=q(n)?.startTime??n.segments[0]?.startTime;if(c!==void 0){let p=v(c)-Ge,d=(p-e)/a*100,f=je+Ke*((p-e)/60);p>e&&d>f&&(o.breakMin=p,o.breakPct=f)}return o}function Y(n,l){let e=l.startMin+l.spanMin,t;return l.breakMin!==void 0&&l.breakPct!==void 0?t=n<=l.breakMin?(n-l.startMin)/(l.breakMin-l.startMin)*l.breakPct:l.breakPct+(n-l.breakMin)/(e-l.breakMin)*(100-l.breakPct):t=(n-l.startMin)/l.spanMin*100,Math.max(0,Math.min(100,t))}function B(n,l,e){let t=Y(v(n),e),i=Y(v(l),e);return{leftPct:t,widthPct:Math.max(0,i-t)}}var Q=!1;function R(n){let l=n?.time_format;if(l==="12")return!0;if(l==="24")return!1;let e=l==="system"?void 0:n?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function z(n){Q=n}function F(){return Q}function M(n){let l=/^(\d{1,2}):(\d{2})$/.exec(n);if(!Q||!l)return n;let e=Number(l[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${l[2]} ${t}`}function A(n,l){return`${M(n)}\u2013${M(l)}`}function W(n){let l=Math.round(n*60)%1440,e=Math.floor(l/60),t=l%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function X(n,l){if(l===null)return null;let e=v(l)-n;if(e<=0)return null;let t=Math.floor(e/60),i=e%60;return t>0?`${t}h ${i}m`:`${i}m`}function J(n,l){let e=((me(n)+l)%1440+1440)%1440,t=Math.floor(e/60),i=e%60;return`${String(t).padStart(2,"0")}:${String(i).padStart(2,"0")}`}function U(n){if(n<=0)return"0 sec";let l=Math.floor(n/60),e=n%60;return l>0?`${l} min${e>0?` ${e} sec`:""}`:`${e} sec`}function Z(n){if(n.warmwhiteTime===null)return null;let l=n.warmwhiteTime;for(let e of n.segments)e.isCustom&&v(e.endTime)>v(l)&&(l=e.endTime);return l}function ee(n){let l=Math.min(Math.max(n,1e3),4e4)/100,e=l<=66?255:329.698727446*Math.pow(l-60,-.1332047592),t=l<=66?99.4708025861*Math.log(l)-161.1195681661:288.1221695283*Math.pow(l-60,-.0755148492),i=l>=66?255:l<=19?0:138.5177312231*Math.log(l-10)-305.0447927307,a=o=>Math.round(Math.min(Math.max(o,0),255)).toString(16).padStart(2,"0");return`#${a(e)}${a(t)}${a(i)}`.toUpperCase()}var Xe=2700;function N(n){let l=n.warmwhiteKelvin??Xe,e=n.warmwhiteBrightness??100,t=e<100?`Warm White (${l}K, ${e}%)`:`Warm White (${l}K)`;return{color:ee(l),label:t}}function te(n){let l=Z(n);return!n.warmwhiteEnabled||l===null||n.scheduleEndTime===null||v(l)>=v(n.scheduleEndTime)?null:{startTime:l,endTime:n.scheduleEndTime}}function ve(n,l,e,t=9){let i=E(n,l),a=[],o=n.segments.reduce((h,y)=>!h||v(y.endTime)>v(h.endTime)?y:h,void 0);if(o){let h=v(o.endTime),y=n.scheduleEndTime!==null?v(n.scheduleEndTime):null;y!==null&&h<y?(a.push({label:"WARM",time:o.endTime,windowMinutes:h,emphasize:!1,priority:0}),a.push({label:"OFF",time:n.scheduleEndTime,windowMinutes:y,emphasize:!0,priority:0})):a.push({label:"OFF",time:o.endTime,windowMinutes:h,emphasize:!0,priority:0})}n.verifyOffEnabled&&n.scheduleEndTime!==null&&a.push({label:"CHECK",time:J(n.scheduleEndTime,G),windowMinutes:v(n.scheduleEndTime)+G,emphasize:!1,priority:2});let r=q(n);if(r){let h=v(r.startTime);h>i&&a.push({label:"FADE",time:r.startTime,windowMinutes:h,emphasize:!1,priority:2})}if(a.push({label:"NOW",time:W(l),windowMinutes:i,emphasize:!1,priority:1}),n.sunsetHour!==null){let h=pe(n.sunsetHour);h>i&&a.push({label:"SUNSET",time:W(n.sunsetHour),windowMinutes:h,emphasize:!1,priority:2})}let c=n.segments[0];if(c){let h=v(c.startTime),y=n.sunsetHour!==null&&Math.abs(h-pe(n.sunsetHour))<=1;h>i&&!y&&a.push({label:"COLORS",time:c.startTime,windowMinutes:h,emphasize:!1,priority:2})}let p=e.startMin+e.spanMin,f=a.filter(h=>h.windowMinutes>=e.startMin&&h.windowMinutes<=p).map(h=>({...h,leftPct:Y(h.windowMinutes,e)})),w=[...f].sort((h,y)=>h.priority-y.priority||h.windowMinutes-y.windowMinutes),_=[[],[]],g=new Map,S=(h,y)=>_[h].every(Ue=>Math.abs(y-Ue)>=t);for(let h of w){let y=S(0,h.leftPct)?0:S(1,h.leftPct)?1:null;y!==null?(_[y].push(h.leftPct),g.set(h,{row:y,bare:!1})):g.set(h,h.priority===0?{row:1,bare:!1}:{row:0,bare:!0})}return f.sort((h,y)=>h.windowMinutes-y.windowMinutes).map(h=>({label:h.label,time:h.time,windowMinutes:h.windowMinutes,leftPct:h.leftPct,emphasize:h.emphasize,bare:g.get(h)?.bare??!1,row:g.get(h)?.row??0,align:h.leftPct<=2?"start":h.leftPct>=98?"end":"center"}))}function q(n){let l=n.segments[0];if(!l)return null;let e=v(l.startTime),t=null;if(n.sunsetFadeEnabled&&n.sunsetHour!==null&&n.sunsetFadeOffsetMin){let o=Math.round((n.sunsetHour-n.sunsetFadeOffsetMin/60)*60);t=Math.max(o,960)}else n.fadeIn&&(t=Math.max(e-n.fadeIn/60,960));if(t===null||t>=e)return null;let i=o=>{let r=(Math.round(o)%1440+1440)%1440;return`${String(Math.floor(r/60)).padStart(2,"0")}:${String(r%60).padStart(2,"0")}`},a=n.sunsetFadeEnabled?N(n).color:l.colors[0]??"#888";return{startTime:i(t),endTime:l.startTime,color:a}}function ie(n){let l=null;for(let e of n)e.scheduleEndTime!==null&&(!l||v(e.scheduleEndTime)>v(l.scheduleEndTime))&&(l=e);return l}function xe(n,l){let e=ie(n),t=n.flatMap(r=>[...r.sunsetHour!==null?[Math.round(r.sunsetHour*60)]:[],...r.segments.map(c=>v(c.startTime))]);if(!e||t.length===0)return null;let i=Math.min(...t),a=v(e.scheduleEndTime),o=E(e,l);return a<=i||o>=a?null:o<i?{until:"on",minutes:i-o,left:1}:{until:"off",minutes:a-o,left:(a-o)/(a-i)}}function we({until:n,minutes:l}){let e=Math.max(1,Math.round(l)),t=Math.floor(e/60),i=e%60,a=[t?`${t} hr`:"",i?`${i} min`:""].filter(Boolean).join(" ");return`Lights ${n} in ${a}`}function ye(n,l){let e=l.length?l:["#7fe9ff"],i=(n?.until==="off"?n.left*100:0)/e.length;return s`<svg class="hud-ring" viewBox="0 0 200 200" aria-hidden="true">
    <circle class="ticks" cx="100" cy="100" r="95" pathLength="360"></circle>
    <circle class="arcs" cx="100" cy="100" r="88" pathLength="360"></circle>
    <circle class="track" cx="100" cy="100" r="79"></circle>
    ${e.map((a,o)=>i>0?de`<circle class="left" cx="100" cy="100" r="79" pathLength="100" stroke=${a}
            stroke-dasharray="${Math.max(i-.8,.2)} 100" stroke-dashoffset=${-o*i}></circle>`:u)}
  </svg>`}var be=6;function _e(n,l,e){let t=a=>{if(a.overrideSource==="force_white")return"White";let o=l(a);return o==="on"?"On":o==="off"?"Off":"Not answering"},i=n.lights.length-be;return s`<div class="hud-box hud-lights">
    ${n.lights.slice(0,be).map(a=>s`<div class="hud-light">${e(a)}<span class="name">${a.lightName}</span><b>${t(a)}</b></div>`)}
    ${i>0?s`<div class="hud-light more">and ${i} more</div>`:u}
  </div>`}var $e=k`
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
`;var ke="chromacal-effect-favorites",Je=1,Ze=new Set(["none","off","solid"]);function ne(n,l){let e=n?.states[l]?.attributes.effect_list;return Array.isArray(e)?e.filter(t=>typeof t=="string"&&!Ze.has(t.toLowerCase())):[]}var $=class extends P{constructor(){super(...arguments);this.eventName="";this.lights=[];this.saved={};this._entity="";this._filter="";this._error="";this._draft={};this._favorites=et()}get _light(){return this.lights.find(e=>e.entity===this._entity)??this.lights[0]}_choice(e){return e in this._draft?this._draft[e]:this.saved[e]??null}_close(){this.dispatchEvent(new CustomEvent("close"))}async _call(e,t){this._error="";try{return await this.hass.callService("chromacal",e,t),!0}catch(i){return this._error=i?.message??String(i),!1}}async _save(){for(let[e,t]of Object.entries(this._draft)){if(t===(this.saved[e]??null))continue;let i={event_name:this.eventName,light_entity:e};if(t!==null&&(i.effect=t),!await this._call("set_event_effect",i))return}this._close()}async _remove(e){let t={event_name:this.eventName,light_entity:e};await this._call("set_event_effect",t)&&this._close()}_toggleFavorite(e){this._favorites=this._favorites.includes(e)?this._favorites.filter(t=>t!==e):[...this._favorites,e];try{localStorage.setItem(ke,JSON.stringify(this._favorites))}catch{}}render(){let e=this._light;if(!e)return u;let t=this._choice(e.entity),i=ne(this.hass,e.entity),a=this._filter.trim().toLowerCase(),o=i.filter(d=>d.toLowerCase().includes(a)),r=[...o.filter(d=>this._favorites.includes(d)),...o.filter(d=>!this._favorites.includes(d))],c=t!==null&&!i.includes(t),p=d=>this._draft={...this._draft,[e.entity]:d};return s`
      <div class="overlay" @click=${this._close}>
        <div
          class="dialog"
          role="dialog"
          aria-label="Light effect"
          @click=${d=>d.stopPropagation()}
          @keydown=${d=>d.key==="Escape"&&this._close()}
        >
          <h3>Light effect</h3>
          <p class="muted">${this.eventName}: run one of the light's own effects instead of the colors.</p>

          ${this.lights.length>1?s`<label>Light
                <select
                  @change=${d=>{this._entity=d.target.value,this._filter=""}}
                >
                  ${this.lights.map(d=>s`<option value=${d.entity} ?selected=${d===e}>${d.name}</option>`)}
                </select>
              </label>`:s`<p class="light">${e.name}</p>`}

          ${this.saved[e.entity]?s`<div class="saved">
                <span>✨ Now set to <strong>${this.saved[e.entity]}</strong></span>
                <button @click=${()=>this._remove(e.entity)}>Remove effect</button>
              </div>`:u}
          ${c?s`<p class="note" role="status">
                “${t}” isn't on this light right now, so the event's colors will show instead.
              </p>`:u}
          <input
            type="search"
            placeholder="Search ${i.length} effects…"
            aria-label="Search effects"
            .value=${this._filter}
            @input=${d=>this._filter=d.target.value}
          />

          <div class="list" role="radiogroup" aria-label="Effect">
            <button class="row colors" role="radio" aria-checked=${t===null} @click=${()=>p(null)}>
              🎨 Use the event's colors
            </button>
            ${r.map(d=>{let f=this._favorites.includes(d);return s`<div class="item">
                <button class="row" role="radio" aria-checked=${t===d} @click=${()=>p(d)}>
                  ${d}
                </button>
                <button
                  class="star ${f?"on":""}"
                  aria-pressed=${f}
                  aria-label="Favorite ${d}"
                  title=${f?"Remove from favorites":"Keep at the top"}
                  @click=${()=>this._toggleFavorite(d)}
                >
                  ${f?"\u2605":"\u2606"}
                </button>
              </div>`})}
            ${r.length===0?s`<p class="muted">No effects match.</p>`:u}
          </div>

          ${this._error?s`<p class="error" role="alert">${this._error}</p>`:u}

          <div class="actions">
            ${e.trying?s`<button @click=${()=>this._call("resume_light",{light_entity:e.entity})}>
                  ⏹️ Stop
                </button>`:s`<button
                  ?disabled=${t===null||c}
                  title="Plays it on the light for a minute, then goes back to the schedule"
                  @click=${()=>this._call("play_effect",{light_entity:e.entity,effect:t,duration_minutes:Je})}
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
    `}};$.styles=k`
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
      color: var(--cc-s1);
      border-color: var(--cc-accent);
    }
  `,m([T({attribute:!1})],$.prototype,"hass",2),m([T()],$.prototype,"eventName",2),m([T({attribute:!1})],$.prototype,"lights",2),m([T({attribute:!1})],$.prototype,"saved",2),m([x()],$.prototype,"_entity",2),m([x()],$.prototype,"_filter",2),m([x()],$.prototype,"_error",2),m([x()],$.prototype,"_draft",2),m([x()],$.prototype,"_favorites",2),$=m([I("chromacal-effect-picker")],$);function et(){try{let n=JSON.parse(localStorage.getItem(ke)??"[]");return Array.isArray(n)?n.filter(l=>typeof l=="string"):[]}catch{return[]}}var Ee=2e4;function j(n,l){if(n.sunsetHour===null||n.scheduleEndTime===null)return!1;let e=E(n,l),t=[n.sunsetHour*60,...n.segments.map(i=>v(i.startTime))];return e<Math.min(...t)||e>=v(n.scheduleEndTime)}function Me(n,l,e){let t=[],i=o=>n.states[o]?.state,a=o=>{let r=n.states[o]?.attributes.friendly_name;return typeof r=="string"&&r?r:o};for(let o of l){let r=o.lightEntity,c=o.overrideSource==="force_white";if(c&&j(o,e)&&t.push({id:`white:${r}`,text:`Force White is still on for ${o.lightName}.`,stopWhite:r}),i(r)==="unavailable"){t.push({id:`gone:${r}`,text:`${o.lightName} isn't answering. Check its power and signal.`});continue}let p=H(n,r);for(let d of p.filter(f=>i(f)==="unavailable"))t.push({id:`gone:${d}`,text:`${a(d)} (in ${o.lightName}) isn't answering. Check its power and signal.`});if(c)for(let d of p.filter(f=>i(f)==="off"))t.push({id:`missed:${d}`,text:`${a(d)} is off, but Force White is on. Press Force White again.`,settle:!0});o.verifyResult==="failed"&&t.push({id:`failed:${r}`,text:`${o.lightName} didn't do what ChromaCal told it to. Check its power and signal.`})}return t}var Te=k`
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
`,oe=["native","daylight","twilight","scifi","mono"],Se={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},Le=k`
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
`;var Ce="chromacal_layout",tt=["upcoming","house"],V={main:["lights","upcoming","house"],side:["skips","controls","manage"]},Ie={lights:"Lights",upcoming:"Upcoming Events",house:"House View",skips:"Tonight's Skips",controls:"Controls",manage:"Manage Skips"};function K(n){return n!=="lights"}function re(n=!1){return{open:{upcoming:!0,house:n},order:{main:[...V.main],side:[...V.side]},hidden:[]}}function Oe(n,l){let e=V[l],t=Array.isArray(n)?e.filter(i=>n.includes(i)):[];return t.sort((i,a)=>n.indexOf(i)-n.indexOf(a)),[...t,...e.filter(i=>!t.includes(i))]}function Ae(n,l){if(typeof n!="object"||n===null)return l;let{open:e,order:t,hidden:i}=n,a={...l,open:{...l.open}};if(typeof e=="object"&&e!==null)for(let o of tt){let r=e[o];typeof r=="boolean"&&(a.open[o]=r)}if(typeof t=="object"&&t!==null){let{main:o,side:r}=t;a.order={main:Oe(o,"main"),side:Oe(r,"side")}}return Array.isArray(i)&&(a.hidden=[...V.main,...V.side].filter(o=>K(o)&&i.includes(o))),a}function De(n,l,e,t,i){let a=i[i.indexOf(e)+(t==="up"?-1:1)];if(!a)return n;let o=n.order[l].filter(r=>r!==e);return o.splice(o.indexOf(a)+(t==="up"?0:1),0,e),{...n,order:{...n.order,[l]:o}}}function Ne(n,l){if(!K(l))return n;let e=n.hidden.includes(l)?n.hidden.filter(t=>t!==l):[...n.hidden,l];return{...n,hidden:e}}async function He(n){if(!n.callWS)return null;try{return(await n.callWS({type:"frontend/get_user_data",key:Ce}))?.value??null}catch{return null}}async function se(n,l){if(n.callWS)try{await n.callWS({type:"frontend/set_user_data",key:Ce,value:l})}catch{}}var We="chromacal-panel-theme-preset",Be="chromacal-hidden-alerts",ae="chromacal-house-view-open",it=5,nt={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},le=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],Re=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],ze=0,Fe=["January","February","March","April","May","June","July","August","September","October","November","December"],ot={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},rt=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],Ve={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function Pe(n,l){let e=n.replace("#",""),t=parseInt(e,16),i=t>>16&255,a=t>>8&255,o=t&255;return`rgba(${i}, ${a}, ${o}, ${l})`}function st(n){return`#${n.map(l=>Math.max(0,Math.min(255,Math.round(l))).toString(16).padStart(2,"0")).join("")}`}var b=class extends P{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(ae)==="1";this._houseViewLoadFailed=!1;this._layout=re(this._houseViewOpen);this._layoutRequested=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._effectEvent=null;this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText="";this._hiddenAlerts=at();this._alertSeen=new Map;this._customizing=!1;this._movingLight=null;this._expandedLights=[]}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(We);e&&oe.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._isPanel&&(this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:F()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:F()})},1e3))}get _isPanel(){return!0}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}get _usesSavedLayout(){return!0}willUpdate(e){super.willUpdate(e),this.hass&&!this._layoutRequested&&this._usesSavedLayout&&(this._layoutRequested=!0,He(this.hass).then(t=>{if(t===null)return;this._layout=Ae(t,this._layout);let i=this._layout.open.house;i!==this._houseViewOpen&&(this._houseViewOpen=i,localStorage.setItem(ae,i?"1":"0"),i&&this._loadHouseView())}))}_setSectionOpen(e,t){this._layout.open[e]!==t&&(this._layout={...this._layout,open:{...this._layout.open,[e]:t}},se(this.hass,this._layout))}_timelineGapPct(e){let i=this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"] .timeline`)?.clientWidth??0;return i>0?Math.min(30,Math.max(2,64/i*100)):9}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){let t=e.target.value;this._themePreset=t,localStorage.setItem(We,t),this._applyThemeAttribute()}_callService(e,t,i){i&&this.hass.callService(e,t,{entity_id:i})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;t!==this._houseViewOpen&&(this._houseViewOpen=t,localStorage.setItem(ae,t?"1":"0"),this._setSectionOpen("house",t),t&&this._loadHouseView())}_loadHouseView(){import("./house-view-EXV6LDB5.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let i=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:i}}_onForceWhiteHoldChange(e,t){let i=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:i}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??le[1].value,i=this._forceWhiteHold[e]??ze;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:i})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:i}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:i}),this._closeQuickColorOverride()}render(){if(!this.hass)return u;z(R(this.hass.locale));let e=C(this.hass);return s`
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
            ${this._isAdmin?s`<a
                  class="settings-link"
                  href="/config/integrations/integration/chromacal"
                  title="Manage lights, categories, and region in Settings"
                >
                  Manage Lights &amp; Categories
                </a>`:u}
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
                ${oe.map(t=>s`<option value=${t} ?selected=${t===this._themePreset}>
                    ${Se[t]}
                  </option>`)}
              </select>
            </label>
          </div>
        </header>

        ${this._customizing?s`<div class="customize-note" role="status">
              <span>
                Move or hide sections to suit you. This only changes your own view, and Force White
                always stays on the page.
              </span>
              <button class="control-btn" @click=${this._resetLayout}>Reset</button>
              <button class="control-btn control-btn-primary" @click=${()=>this._customizing=!1}>
                Done
              </button>
            </div>`:u}

        ${this._renderAlerts(e)}

        <div class="page-grid ${this.narrow?"narrow":""}">
          <main class="main-col">${this._renderColumn("main",e)}</main>
          <aside class="side-col">${this._renderColumn("side",e)}</aside>
        </div>

        ${this._colorModalEvent?this._renderColorModal():u}
        ${this._effectEvent?this._renderEffectPicker(e):u}
        ${this._quickColorOverride?this._renderQuickColorOverrideModal():u}
        ${this._customDraft?this._renderCustomModal(e):u}

        <footer>
          <strong>Honor your heritage. Light your home.</strong> ·
          ChromaCal <span>v${this._panelVersion()}</span> ·
          <a href="https://github.com/TheRealApollyon/ChromaCal" target="_blank" rel="noopener">GitHub</a> ·
          <a href=${this._reportProblemUrl()} target="_blank" rel="noopener">Report a problem</a> ·
          <span>${this._clockText}</span>
        </footer>
      </div>
    `}_currentAlerts(e){let t=new Date,i=Me(this.hass,e.lights,t.getHours()+t.getMinutes()/60),a=new Set(i.map(o=>o.id));for(let o of this._alertSeen.keys())a.has(o)||this._alertSeen.delete(o);return i.filter(o=>this._hiddenAlerts.includes(o.id)?!1:o.settle?(this._alertSeen.has(o.id)||this._alertSeen.set(o.id,t.getTime()),t.getTime()-this._alertSeen.get(o.id)>=Ee):!0)}_hideAlert(e){this._hiddenAlerts=[...this._hiddenAlerts,e];try{localStorage.setItem(Be,JSON.stringify({day:new Date().toDateString(),ids:this._hiddenAlerts}))}catch{}}_renderAlerts(e){let t=this._currentAlerts(e);return t.length===0?u:s`<section class="alerts" role="status" aria-label="Needs attention">
      ${t.map(i=>s`<div class="alert-row">
          <span class="alert-text">⚠️ ${i.text}</span>
          ${i.stopWhite?s`<button class="move-btn" @click=${()=>this._resumeLight(i.stopWhite)}>Stop White</button>`:u}
          <button
            class="move-btn"
            title="Hide this on this screen until tomorrow"
            aria-label="Hide until tomorrow: ${i.text}"
            @click=${()=>this._hideAlert(i.id)}
          >
            ✕
          </button>
        </div>`)}
    </section>`}_renderBlock(e,t){switch(e){case"lights":return s`${this._renderLightSections(t)} ${this._renderNotes(t)}`;case"upcoming":return s`<details
          class="collapsible-section upcoming-section"
          ?open=${this._layout.open.upcoming}
          @toggle=${i=>this._setSectionOpen("upcoming",i.target.open)}
        >
          <summary>Upcoming Events</summary>
          ${this._isAdmin?s`<div class="upcoming-header">
                <button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>
              </div>`:u}
          ${this._renderCustomEventList(t)}
          ${t.upcomingEvents.length===0?s`<p class="muted">No events in the next 45 days for your selected categories.</p>`:s`<div class="upcoming-list">
                ${t.upcomingEvents.map(i=>this._renderUpcomingRow(i,t))}
              </div>`}
          ${this._renderNotesOffer(t)}
        </details>`;case"house":return s`<details
          class="collapsible-section house-view-section"
          ?open=${this._houseViewOpen}
          @toggle=${this._onHouseViewToggle}
        >
          <summary>House View</summary>
          ${this._houseViewOpen&&this._houseViewLoadFailed?s`<p class="house-view-reload">
                ChromaCal was updated since this page loaded. Reload the page (Ctrl+Shift+R) to
                open House View.
              </p>`:u}
          ${this._houseViewOpen&&!this._houseViewLoadFailed?s`<chromacal-house-view
                .hass=${this.hass}
                .model=${t.houseView}
                .lights=${t.lights}
              ></chromacal-house-view>`:u}
        </details>`;case"skips":return s`<section class="skip-section">
          <h2>Tonight's Skips</h2>
          ${t.tonightSkips.length===0?s`<p class="muted">Nothing skipped tonight.</p>`:s`<div class="chip-row">
                ${t.tonightSkips.map(i=>this._renderSkipChip(i))}
              </div>`}
        </section>`;case"controls":return s`<details
          class="collapsible-section"
          ?open=${this._controlsOpen}
          @toggle=${i=>this._controlsOpen=i.target.open}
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
        </details>`;case"manage":return s`<details
        class="collapsible-section"
        ?open=${this._manageSkipsOpen}
        @toggle=${i=>this._manageSkipsOpen=i.target.open}
      >
        <summary>Manage Skips (${t.permanentSkips.length} events)</summary>
        <input
          type="search"
          placeholder="Filter events..."
          .value=${this._skipFilter}
          @input=${i=>this._skipFilter=i.target.value}
        />
        <div class="chip-row">
          ${t.permanentSkips.filter(i=>i.eventName.toLowerCase().includes(this._skipFilter.toLowerCase())).map(i=>this._renderSkipChip(i))}
        </div>
      </details>`}}_renderColumn(e,t){let i=this._layout.order[e].filter(o=>o!=="manage"||this._isAdmin),a=this._customizing?i:i.filter(o=>!this._layout.hidden.includes(o));return ue(a,o=>o,o=>s`<div class="block">
        ${this._customizing?this._renderBlockBar(e,o,i):u}
        ${this._customizing&&o!=="lights"?u:this._renderBlock(o,t)}
      </div>`)}_renderBlockBar(e,t,i){let a=Ie[t],o=this._layout.hidden.includes(t),r=i.indexOf(t);return s`<div class="block-bar ${o?"off":""}" data-block=${t}>
      <span class="block-title">${a}${o?" (hidden)":""}</span>
      <button
        class="move-btn"
        data-dir="up"
        ?disabled=${r===0}
        aria-label="Move ${a} up"
        @click=${()=>this._moveBlock(e,t,"up",i)}
      >
        ▲
      </button>
      <button
        class="move-btn"
        data-dir="down"
        ?disabled=${r===i.length-1}
        aria-label="Move ${a} down"
        @click=${()=>this._moveBlock(e,t,"down",i)}
      >
        ▼
      </button>
      ${K(t)?s`<button
            class="move-btn block-hide"
            aria-label="${o?"Show":"Hide"} ${a}"
            @click=${()=>this._setLayout(Ne(this._layout,t))}
          >
            ${o?"Show":"Hide"}
          </button>`:s`<span class="muted block-hide">Always shown</span>`}
    </div>`}_setLayout(e){this._layout=e,se(this.hass,e)}async _moveBlock(e,t,i,a){this._setLayout(De(this._layout,e,t,i,a)),await this.updateComplete;let o=[...this.renderRoot.querySelectorAll(`.block-bar[data-block="${t}"] [data-dir]`)].filter(r=>!r.disabled);(o.find(r=>r.dataset.dir===i)??o[0])?.focus()}_resetLayout(){let{order:e,hidden:t}=re();this._setLayout({...this._layout,order:e,hidden:t})}_reportProblemUrl(){let e=new URLSearchParams({template:"bug_report.yml"}),t=this._panelVersion();t&&e.set("chromacal_version",t);let i=this.hass?.config?.version;return i&&e.set("ha_version",i),`https://github.com/TheRealApollyon/ChromaCal/issues/new?${e.toString()}`}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return s`
      <div class="modal-overlay" @click=${this._closeColorModal}>
        <div class="modal-dialog" @click=${i=>i.stopPropagation()}>
          <h3>Customize colors</h3>
          <p class="modal-event-name">${e}</p>

          ${this._renderColorEditor(t,this._colorModalPickerValue,i=>this._colorModalColors=i,i=>this._colorModalPickerValue=i)}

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
    `}_effectLights(e,t){return t.lights.filter(i=>e.allLights||e.lights.includes(i.lightEntity)).filter(i=>e.effects[i.lightEntity]||ne(this.hass,i.lightEntity).length>0).map(i=>({entity:i.lightEntity,name:i.lightName,trying:i.overrideSource==="color_override"}))}_renderEffectPicker(e){let t=e.upcomingEvents.find(i=>i.name===this._effectEvent);return t?s`<chromacal-effect-picker
      .hass=${this.hass}
      .eventName=${t.name}
      .lights=${this._effectLights(t,e)}
      .saved=${t.effects}
      @close=${()=>this._effectEvent=null}
    ></chromacal-effect-picker>`:u}_renderColorEditor(e,t,i,a){let o=(r,c)=>{let p=r+c;if(p<0||p>=e.length)return;let d=[...e];[d[r],d[p]]=[d[p],d[r]],i(d)};return s`
      <div class="modal-chip-row">
        ${e.length===0?s`<p class="muted">No colors yet. Add at least one below.</p>`:e.map((r,c)=>s`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${r}" title=${r}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${c===0}
                      @click=${()=>o(c,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>i(e.filter((p,d)=>d!==c))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${c===e.length-1}
                      @click=${()=>o(c,1)}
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
          @input=${r=>a(r.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=b.MAX_COLORS}
          @click=${()=>i([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,i=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:i,endMonth:t,endDay:i,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(i){this._customError=i?.message??String(i)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(r,c)=>`${Fe[r-1].slice(0,3)} ${c}`,i=t(e.startMonth,e.startDay),a=t(e.endMonth,e.endDay),o=i===a?i:`${i} \u2013 ${a}`;return e.repeat==="once"?`${o}, ${e.year}`:`${o} \xB7 yearly`}_renderLightsBadge(e,t,i){if(e)return u;let a=t.map(r=>i.lights.find(c=>c.lightEntity===r)?.lightName??r),o=a.length===0?"No lights":a.length===1?a[0]:`${a.length} lights`;return s`<span class="up-badge custom-badge" title=${a.join(", ")}>${o}</span>`}_renderCustomEventList(e){let t=e.customEvents;return s`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${i=>this._customListOpen=i.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?s`<p class="muted">No custom events yet.</p>`:s`<div class="custom-list">
              ${t.map(i=>s`
                  <div class="custom-row ${i.expired?"expired":""}">
                    <span class="up-icon">${ot[i.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${i.name}</span>
                    <span class="custom-dates">${this._customDateSummary(i)}</span>
                    <span class="up-badge custom-badge">${Ve[i.mode]}</span>
                    ${this._renderLightsBadge(i.allLights,i.lights,e)}
                    <span class="up-chips">
                      ${i.colors.map(a=>s`<span class="up-chip" style="background:${a}"></span>`)}
                    </span>
                    ${this._isAdmin?s`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(i)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(i)}>
                            🗑
                          </button>`:u}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,i=(r,c)=>s`
      <select .value=${String(r)} @change=${p=>c(Number(p.target.value))}>
        ${Fe.map((p,d)=>s`<option value=${d+1} ?selected=${d+1===r}>${p}</option>`)}
      </select>
    `,a=(r,c)=>s`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(r)}
        @input=${p=>c(Number(p.target.value))}
      />
    `,o=(r,c,p)=>s`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===r}
          @change=${()=>this._updateDraft({mode:r})}
        />
        <span><strong>${c}</strong><br /><span class="muted">${p}</span></span>
      </label>
    `;return s`
      <div class="modal-overlay" @click=${this._closeCustomModal}>
        <div class="modal-dialog custom-modal" @click=${r=>r.stopPropagation()}>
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
              @input=${r=>this._updateDraft({name:r.target.value})}
            />
          </div>

          <div class="ce-field">
            <label for="ce-type">Type</label>
            <select
              id="ce-type"
              .value=${t.eventType}
              @change=${r=>this._updateDraft({eventType:r.target.value})}
            >
              ${rt.map(r=>s`<option value=${r.value} ?selected=${r.value===t.eventType}>${r.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${b.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,r=>this._updateDraft({colors:r}),r=>this._updateDraft({pickerValue:r}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${i(t.startMonth,r=>this._updateDraft({startMonth:r}))}
              ${a(t.startDay,r=>this._updateDraft({startDay:r}))}
              <span class="muted">to</span>
              ${i(t.endMonth,r=>this._updateDraft({endMonth:r,endTouched:!0}))}
              ${a(t.endDay,r=>this._updateDraft({endDay:r,endTouched:!0}))}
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
              ${t.repeat==="once"?s`<input
                    type="number"
                    class="ce-year"
                    min="2000"
                    max="2200"
                    .value=${String(t.year)}
                    @input=${r=>this._updateDraft({year:Number(r.target.value)})}
                  />`:u}
            </div>
          </div>

          <div class="ce-field">
            <label>Time</label>
            <div class="ce-inline">
              <span class="ce-time-lbl">Start</span>
              <select
                .value=${t.startTime===null?"sunset":"time"}
                @change=${r=>this._updateDraft({startTime:r.target.value==="sunset"?null:"19:00"})}
              >
                <option value="sunset" ?selected=${t.startTime===null}>At color start (sunset)</option>
                <option value="time" ?selected=${t.startTime!==null}>At a time</option>
              </select>
              ${t.startTime!==null?s`<input
                    type="time"
                    .value=${t.startTime}
                    @change=${r=>this._updateDraft({startTime:r.target.value||null})}
                  />`:u}
            </div>
            <div class="ce-inline">
              <span class="ce-time-lbl">End</span>
              <select
                .value=${t.endTime===null?"warm":"time"}
                @change=${r=>this._updateDraft({endTime:r.target.value==="warm"?null:"21:00"})}
              >
                <option value="warm" ?selected=${t.endTime===null}>At Warm White</option>
                <option value="time" ?selected=${t.endTime!==null}>At a time</option>
              </select>
              ${t.endTime!==null?s`<input
                    type="time"
                    .value=${t.endTime}
                    @change=${r=>this._updateDraft({endTime:r.target.value||null})}
                  />`:u}
            </div>
            <p class="ce-help">Can run past Warm White, never past Lights Off.</p>
          </div>

          <div class="ce-field">
            <label>Lights</label>
            <label class="ce-radio-inline">
              <input
                type="checkbox"
                .checked=${t.allLights}
                @change=${r=>this._updateDraft({allLights:r.target.checked})}
              />
              All lights
            </label>
            ${t.allLights?u:s`<div class="ce-light-list">
                  ${e.lights.map(r=>s`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(r.lightEntity)}
                        @change=${c=>{let p=c.target.checked,d=t.lights.filter(f=>f!==r.lightEntity);this._updateDraft({lights:p?[...d,r.lightEntity]:d})}}
                      />
                      ${r.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${o("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?s`<div class="ce-sub">
                  <span class="ce-time-lbl">Outside this event's time</span>
                  <select
                    .value=${t.overrideFill}
                    @change=${r=>this._updateDraft({overrideFill:r.target.value})}
                  >
                    <option value="warm" ?selected=${t.overrideFill==="warm"}>Warm white — nothing else runs tonight</option>
                    <option value="normal" ?selected=${t.overrideFill==="normal"}>
                      Normal schedule — tonight's events keep their usual times
                    </option>
                  </select>
                </div>`:u}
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
              @input=${r=>this._updateDraft({priority:Number(r.target.value)})}
            />
            <p class="ce-help">Only matters when two of your custom events overlap. 1 wins.</p>
          </div>

          ${this._customError?s`<div class="ce-error" role="alert">${this._customError}</div>`:u}

          <div class="modal-actions">
            ${t.id?s`<button
                  class="control-btn"
                  @click=${async()=>{await this._deleteCustomEvent({id:t.id,name:t.name})&&this._closeCustomModal()}}
                >
                  Delete
                </button>`:s`<span></span>`}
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
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderNotes(e){let{notes:t}=e;return!t.enabled||t.notes.length===0?u:s`
      <section class="notes-card" aria-label="On this day">
        <div class="notes-header">
          <h2>On This Day</h2>
          ${this._isAdmin?s`<button
                class="link-btn"
                @click=${()=>this._toggleSwitch(t.switchEntityId,!0)}
                title="Stop showing daily notes"
              >
                Hide notes
              </button>`:u}
        </div>
        ${t.notes.map(i=>s`<div class="note">
            <div class="note-event"><span aria-hidden="true">${i.icon}</span> ${i.event}</div>
            <p class="note-text">${i.text}</p>
          </div>`)}
      </section>
    `}_renderNotesOffer(e){let{notes:t}=e;return t.enabled||!t.switchEntityId||!this._isAdmin?u:s`<button
      class="link-btn notes-offer"
      @click=${()=>this._toggleSwitch(t.switchEntityId,!1)}
    >
      📖 Show a short note about each holiday
    </button>`}_showingInstead(e,t){if(!e.isToday||e.permanentSkip?.isOn||e.tonightSkip?.isOn)return"";let i=t.lights.flatMap(a=>a.segments);return i.some(a=>a.name===e.name)?"":[...new Set(i.map(a=>a.name))].join(", ")}_renderUpcomingRow(e,t){let i=this._showingInstead(e,t),a=i!==""&&t.lights.some(p=>p.segments.some(d=>["sacred","vigil"].includes(d.eventType))),o=e.permanentSkip,r=e.tonightSkip,c=e.customId?t.customEvents.find(p=>p.id===e.customId)??null:null;return s`
      <div class="upcoming-row ${e.isToday?"today":""} ${o?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name"
          >${e.name}${i?s`<span class="up-instead">Not showing tonight: ${i} is on instead</span>`:u}</span
        >
        ${c?s`<span class="up-badge custom-badge">${Ve[c.mode]}</span>
              ${this._renderLightsBadge(c.allLights,c.lights,t)}`:s`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(p=>s`<span class="up-chip" style="background:${p}"></span>`)}
        </span>
        ${e.isToday&&!c&&!a&&!o?.isOn&&!r?.isOn?s`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear this and go back to the normal night":"Show this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:u}
        ${this._isAdmin?c?s`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(c,!0)}
              title="Edit this event's colors"
            >
              🎨
            </button>`:s`<button
              class="up-action-btn ${e.overrideColors?"active":""}"
              @click=${()=>this._openColorModal(e)}
              title=${e.overrideColors?"Customized. Click to edit":"Customize colors for this event"}
            >
              🎨
            </button>`:u}
        ${this._isAdmin&&this._effectLights(e,t).length>0?s`<button
              class="up-action-btn ${Object.keys(e.effects).length>0?"active":""}"
              @click=${()=>this._effectEvent=e.name}
              title=${Object.values(e.effects).join(", ")||"Run a light effect for this event"}
              aria-label="Light effect for ${e.name}"
            >
              ✨
            </button>`:u}
        ${r?s`<button
              class="up-action-btn ${r.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(r.entityId,r.isOn)}
              title=${r.isOn?"Skipped tonight. Click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:u}
        ${o&&(this._isAdmin||o.isOn)?s`<button
              class="up-action-btn ${o.isOn?"active":""}"
              ?disabled=${!this._isAdmin}
              @click=${()=>this._toggleSwitch(o.entityId,o.isOn)}
              title=${this._isAdmin?o.isOn?"Turn back on, so this event runs again":"Permanently skip this event":"Skipped permanently. An admin can turn it back on"}
            >
              ${o.isOn?"\u2298":"\u25CB"}
            </button>`:u}
        ${c&&this._isAdmin?s`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(c)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(c)}>
                🗑
              </button>`:u}
      </div>
    `}_renderSkipChip(e){return s`
      <button
        class="chip ${e.isOn?"skipped":""}"
        @click=${()=>this._toggleSwitch(e.entityId,e.isOn)}
        title=${e.isOn?"Skipped. Click to restore":"Click to skip"}
      >
        ${e.eventName}
      </button>
    `}_orbColor(e){let t=this.hass?.states[e.lightEntity],i=t?.state==="on";if(i){let r=H(this.hass,e.lightEntity).map(d=>this.hass?.states[d]).find(d=>d?.state==="on")??t,c=r.attributes.rgb_color;if(Array.isArray(c)&&c.length===3)return{color:st(c),isOn:i};let p=r.attributes.color_temp_kelvin;if(p!=null)return{color:ee(p),isOn:i}}let a=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return{color:e.currentColors[a??0],isOn:i}}_splitColors(e){if(e.currentEffect||e.overrideSource||e.activeColorEvent!==e.currentEventName)return[];let t=e.activeColorIndexes.map(i=>e.currentColors[i]).filter(Boolean);return t.length>1?t:[]}_renderOrb(e,t){let{color:i,isOn:a}=this._orbColor(e),o=a?this._splitColors(e):[],r=o.map((f,w)=>`${f} ${w*360/o.length}deg ${(w+1)*360/o.length}deg`).join(", "),c=o.length?`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, transparent 45%, rgba(0,0,0,.4) 100%), conic-gradient(${r})`:`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${i} 45%, rgba(0,0,0,.5) 100%)`,p=a&&!e.overrideSource&&e.currentColors.length>=it,d=i?`background: ${c}; box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${Pe(i,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${Pe(i,.208)};`:"";return s`<div
      class="orb ${t} ${p?"spinning":""} ${a?"":"idle"}"
      style=${d}
      title=${a?"What this light is showing now":"Light is off. This is tonight's color"}
    ></div>`}_renderLightGrid(e){return e.lights.length===0?s`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`:s`<section class="light-grid ${this.narrow?"narrow":""}">
      ${e.lights.map(t=>this._renderLightCard(t))}
    </section>`}_renderCompactContent(e){let t=this._canExpandLights&&e.currentStart&&e.currentEnd;return s`
      ${this._renderOrb(e,"compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${e.lightName}</span>
        <span class="event-name-headline compact">${e.currentEventName??"\u2014"}</span>
        ${t?s`<span class="compact-time">${A(e.currentStart,e.currentEnd)}</span>`:u}
      </div>
    `}_renderLightSections(e){if(e.lights.length===0)return this._renderLightGrid(e);let t=e.lights.filter(r=>r.isGroup),i=e.lights.filter(r=>!r.isGroup);return(t.length>0&&i.length>0?[{title:"Groups",lights:t},{title:"Single lights",lights:i}]:[{title:"Lights",lights:e.lights}]).map(({title:r,lights:c})=>s`<section class="light-section">
        <h2>${r} <span class="section-count">${c.length}</span></h2>
        <div class="light-grid sectioned ${this.narrow?"narrow":""}">
          ${c.map((p,d)=>this._renderLightCard(p,c,d))}
        </div>
      </section>`)}async _moveLightInSection(e,t,i){if(this._movingLight)return;let a=t.indexOf(e),o=t[i==="up"?a-1:a+1];if(!o)return;let r=C(this.hass).lights.map(p=>p.lightEntity),c=Math.abs(r.indexOf(o.lightEntity)-r.indexOf(e.lightEntity));this._movingLight=e.lightEntity;try{for(let p=0;p<c;p++)await this.hass.callService("chromacal","move_light",{light_entity:e.lightEntity,direction:i})}finally{this._movingLight=null}}get _canExpandLights(){return!0}_toggleExpanded(e){this._expandedLights=this._expandedLights.includes(e)?this._expandedLights.filter(t=>t!==e):[...this._expandedLights,e]}_renderForceWhite(e){return e.forceWhiteEntityId?e.overrideSource==="force_white"?s`<button class="force-white-btn active" @click=${()=>this._resumeLight(e.lightEntity)}>
          Stop White
        </button>`:s`<button class="force-white-btn" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
          Force White
        </button>`:u}_renderLightCard(e,t=[],i=0){let a=this._canExpandLights;if(!(a&&this._expandedLights.includes(e.lightEntity)))return s`<div class="light-card compact" data-light-entity=${e.lightEntity}>
        ${a?s`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ${this._renderCompactContent(e)}<span class="compact-chevron">▾</span>
            </button>`:this._renderCompactContent(e)}
        ${this._renderForceWhite(e)}
      </div>`;let r=new Date().getHours()+new Date().getMinutes()/60,c=fe(e,r),p=ve(e,r,c,this._timelineGapPct(e.lightEntity)),d=p.some(g=>g.row===1&&!g.bare),f=q(e),w=te(e),_=E(e,r);return s`
      <div class="light-card expanded" data-light-entity=${e.lightEntity}>
        <div class="expanded-bar">
          ${this._isAdmin&&t.length>1?s`<div class="move-buttons">
                <button
                  class="move-btn"
                  ?disabled=${i===0||this._movingLight!==null}
                  aria-label="Move ${e.lightName} up"
                  @click=${()=>this._moveLightInSection(e,t,"up")}
                >
                  ▲ Move up
                </button>
                <button
                  class="move-btn"
                  ?disabled=${i===t.length-1||this._movingLight!==null}
                  aria-label="Move ${e.lightName} down"
                  @click=${()=>this._moveLightInSection(e,t,"down")}
                >
                  ▼ Move down
                </button>
              </div>`:u}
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
            ${e.currentStart&&e.currentEnd?s`<span class="event-time-range"
                  >${A(e.currentStart,e.currentEnd)}</span
                >`:u}
          </div>
          ${this._renderForceWhite(e)}
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?s`<div class="timeline-wrapper ${d?"two-rows":""}">
              <div class="timeline">
                ${f?(()=>{let{leftPct:g,widthPct:S}=B(f.startTime,f.endTime,c);return S>0?s`<div
                            class="timeline-seg fade-in"
                            style="left:${g}%; width:${S}%; background:linear-gradient(to right, transparent, ${f.color})"
                            title="Fading in (${A(f.startTime,f.endTime)})"
                          ></div>`:u})():u}
                ${w?(()=>{let{leftPct:g,widthPct:S}=B(w.startTime,w.endTime,c),h=_>=v(w.startTime)&&_<v(w.endTime);return s`<div
                        class="timeline-seg warm ${h?"current":""}"
                        style="left:${g}%; width:${S}%; background:${N(e).color}"
                        title="${N(e).label} (${A(w.startTime,w.endTime)})"
                      ></div>`})():u}
                ${e.segments.map(g=>{let{leftPct:S,widthPct:h}=B(g.startTime,g.endTime,c),y=g.name===e.currentEventName;return s`<div
                    class="timeline-seg ${y?"current":""}"
                    style="left:${S}%; width:${h}%; background:${g.colors[0]??"var(--cc-s2)"}"
                    title="${g.name} (${A(g.startTime,g.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${p.map(g=>s`
                    <div
                      class="tl-mark ${g.align} ${g.label==="NOW"?"now":""} ${g.row===1?"row1":""}"
                      style="left:${g.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${g.bare?u:s`<span class="tl-mark-lbl ${g.emphasize?"hl":""}"
                              >${g.label}</span
                            ><span class="tl-mark-lbl ${g.emphasize?"hl":""}">${M(g.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?s`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >Fades off over ${U(e.fadeOut)}</span
                  >
                </div>`:u}`:u}
        ${this._renderScheduleList(e,r)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentEffect&&!e.overrideSource)return s`<div class="color-breakdown">
        <div class="cb-row on">
          <span class="cb-hex">✨ ${e.currentEffect}</span>
          <span class="cb-state">ON</span>
        </div>
      </div>`;if(e.currentColors.length===0)return u;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndexes:[];return s`
      <div class="color-breakdown">
        ${e.currentColors.map((i,a)=>{let o=t.includes(a),r=parseInt(i.replace("#",""),16),c=`${r>>16&255}, ${r>>8&255}, ${r&255}`;return s`<div class="cb-row ${o?"on":""}">
            <span class="cb-swatch" style="background:${i}"></span>
            <span class="cb-hex">${i.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${c})</span>
            <span class="cb-state">${o?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",i=e.overrideSource==="color_override",a=e.overrideSource==="force_white",o=this._forceWhiteKelvin[e.lightEntity]??le[1].value,r=this._forceWhiteHold[e.lightEntity]??ze;return s`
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
            class="qc-btn ${i?"active":""}"
            @click=${()=>i?this._resumeLight(e.lightEntity):this._openQuickColorOverride(e.lightEntity)}
          >
            <span class="qc-icon">${i?"\u23F9\uFE0F":"\u{1F3A8}"}</span>${i?"Stop Override":"Color Override"}
          </button>
          <button
            class="qc-btn qc-btn-force-white ${a?"active":""}"
            @click=${()=>a?this._resumeLight(e.lightEntity):this._fireForceWhiteCustom(e.lightEntity)}
          >
            <span class="qc-icon">${a?"\u23F9\uFE0F":"\u{1F4A1}"}</span>
            <span>${a?"Stop White":"Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${c=>c.stopPropagation()}
              @change=${c=>this._onForceWhiteKelvinChange(e.lightEntity,c)}
              .value=${String(o)}
            >
              ${le.map(c=>s`<option value=${c.value} ?selected=${c.value===o}>${c.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${c=>c.stopPropagation()}
              @change=${c=>this._onForceWhiteHoldChange(e.lightEntity,c)}
              .value=${String(r)}
            >
              ${Re.map(c=>s`<option value=${c.value} ?selected=${c.value===r}>Hold: ${c.label}</option>`)}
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
    `}_renderQuickColorOverrideModal(){let e=this._quickColorOverride;return s`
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
              ${Re.map(t=>s`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let i=E(e,t),a=(f,w)=>({kind:"point",label:f,time:M(w),done:i>=v(w)}),o=[];e.sunsetHour!==null&&o.push(a("Lights On",W(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&o.push(a("HA Fade-In Starts",W(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let r=e.segments[0];r&&o.push(a("ChromaCal Colors Fire",r.startTime)),e.fadeIn!==null&&o.push({kind:"feature",label:"Color Fade-In",value:U(e.fadeIn),isOn:e.fadeIn>0});for(let f of e.segments){let w=v(f.startTime),_=v(f.endTime);o.push({kind:"segment",label:f.name,time:A(f.startTime,f.endTime),done:i>=_,active:i>=w&&i<_,color:f.colors[0]??null})}let c=Z(e);e.warmwhiteEnabled&&c!==null&&o.push(a("Warm White",c)),o.push({kind:"feature",label:N(e).label,value:e.warmwhiteTime!==null?M(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&o.push({kind:"feature",label:"Dim Out",value:U(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&o.push(a("Lights Off",e.scheduleEndTime)),o.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?M(J(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let p=e.warmwhiteEnabled?X(i,c):null,d=X(i,e.scheduleEndTime);return s`
      <div class="schedule-list">
        ${e.overrideSource?s`<div class="schedule-override-banner">
              ${nt[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:u}
        ${p||d?s`<div class="schedule-countdowns">
              ${p?s`<span>${p} until ${M(c)}</span>`:u}
              ${d?s`<span>${d} until ${M(e.scheduleEndTime)}</span>`:u}
            </div>`:u}
        ${o.map(f=>this._renderScheduleRow(f))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return s`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,i=e.done?"\u2705":t?"\u25B6":"\u25CB";return s`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${i}</span>
      ${e.kind==="segment"&&e.color?s`<span class="sched-row-swatch" style="background:${e.color}"></span>`:u}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?s`<span class="sched-now">◀ NOW</span>`:u}
    </div>`}};b.MAX_COLORS=6,b.styles=[Te,Le,k`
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
        color: var(--cc-s1);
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
    `],m([T({attribute:!1})],b.prototype,"hass",2),m([T({type:Boolean})],b.prototype,"narrow",2),m([T({attribute:!1})],b.prototype,"panel",2),m([x()],b.prototype,"_themePreset",2),m([x()],b.prototype,"_skipFilter",2),m([x()],b.prototype,"_manageSkipsOpen",2),m([x()],b.prototype,"_controlsOpen",2),m([x()],b.prototype,"_houseViewOpen",2),m([x()],b.prototype,"_houseViewLoadFailed",2),m([x()],b.prototype,"_layout",2),m([x()],b.prototype,"_colorModalEvent",2),m([x()],b.prototype,"_colorModalColors",2),m([x()],b.prototype,"_colorModalPickerValue",2),m([x()],b.prototype,"_effectEvent",2),m([x()],b.prototype,"_customDraft",2),m([x()],b.prototype,"_customError",2),m([x()],b.prototype,"_customSaving",2),m([x()],b.prototype,"_customListOpen",2),m([x()],b.prototype,"_forceWhiteKelvin",2),m([x()],b.prototype,"_forceWhiteHold",2),m([x()],b.prototype,"_quickColorOverride",2),m([x()],b.prototype,"_clockText",2),m([x()],b.prototype,"_hiddenAlerts",2),m([x()],b.prototype,"_customizing",2),m([x()],b.prototype,"_movingLight",2),m([x()],b.prototype,"_expandedLights",2),b=m([I("chromacal-panel")],b);var D=class extends b{constructor(){super(),this.narrow=!0}setConfig(l){}get _isPanel(){return!1}get _canExpandLights(){return!1}get _usesSavedLayout(){return!1}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,C(this.hass).lights.length):1}getGridOptions(){return{rows:"auto",columns:12,min_columns:6}}render(){if(!this.hass)return u;z(R(this.hass.locale));let l=C(this.hass);return s`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(l)}</div>
      </ha-card>
    `}};D.styles=[...b.styles,k`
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
    `],D=m([I("chromacal-card")],D);var O=class extends D{constructor(){super(...arguments);this._config={type:"custom:chromacal-house-card"}}connectedCallback(){super.connectedCallback(),this._loadHouseView()}setConfig(e){if(e.view&&!["auto","2d","3d"].includes(e.view))throw new Error('"view" must be auto, 2d or 3d.');this._config=e}static getConfigForm(){let e={view:"What to show",still:"Keep the house still (can't be turned by touch)",show_lights:"Show each light and Force White under the house"};return{schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Whichever I picked last"},{value:"3d",label:"3D model"},{value:"2d",label:"2D picture"}]}}},{name:"still",selector:{boolean:{}}},{name:"show_lights",selector:{boolean:{}}}],computeLabel:t=>e[t.name]??t.name}}static getStubConfig(){return{view:"auto",show_lights:!0}}getCardSize(){return 6+(this._config.show_lights?super.getCardSize():0)}_renderHouse(e,t={}){let i=this._config.view;return this._houseViewLoadFailed?s`<p class="house-view-reload">
          ChromaCal was updated since this page loaded. Reload the page to see your house.
        </p>`:s`<chromacal-house-view
          display
          ?hologram=${t.hologram??!1}
          ?calm=${t.calm??!1}
          ?still=${this._config.still??!1}
          .view=${i==="2d"||i==="3d"?i:""}
          .hass=${this.hass}
          .model=${e.houseView}
          .lights=${e.lights}
        ></chromacal-house-view>`}render(){if(!this.hass)return u;z(R(this.hass.locale));let e=C(this.hass);return s`
      <ha-card>
        ${this._renderHouse(e)}
        ${this._config.show_lights?s`<div class="house-lights">${this._renderLightGrid(e)}</div>`:u}
      </ha-card>
    `}};O.styles=[...D.styles,k`
      ha-card {
        overflow: hidden;
      }

      .house-lights {
        container-type: inline-size;
        padding: 12px;
      }
    `],m([x()],O.prototype,"_config",2),O=m([I("chromacal-house-card")],O);var L=class extends O{constructor(){super(...arguments);this._now=new Date;this._awakeUntil=0;this._dimAtNight=!0;this._hud=!1;this._motion="auto"}connectedCallback(){super.connectedCallback(),this._now=new Date,this._tick=setInterval(()=>this._now=new Date,5e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._tick)}setConfig(e){if(e.look&&!["classic","hud"].includes(e.look))throw new Error('"look" must be classic or hud.');if(e.motion&&!["auto","on","off"].includes(e.motion))throw new Error('"motion" must be auto, on or off.');super.setConfig(e),this._hud=e.look==="hud",this._motion=e.motion??"auto",this._dimAtNight=e.dim!==!1}static getConfigForm(){let e=O.getConfigForm();return{schema:[{name:"look",selector:{select:{mode:"dropdown",options:[{value:"classic",label:"Classic"},{value:"hud",label:"Sci-Fi HUD"}]}}},...e.schema.filter(t=>t.name!=="show_lights"),{name:"motion",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Follow this device's setting"},{value:"on",label:"Always move"},{value:"off",label:"Hold still"}]}}},{name:"dim",selector:{boolean:{}}}],computeLabel:t=>({dim:"Dim the screen after the lights go off",look:"Style",motion:"Movement"})[t.name]??e.computeLabel(t)}}static getStubConfig(){return{look:"classic",view:"auto",dim:!0}}getCardSize(){return 10}_isMoving(e){return e||this._motion==="off"?!1:this._motion==="on"||!window.matchMedia("(prefers-reduced-motion: reduce)").matches}_isDim(e,t){if(!this._dimAtNight||this._now.getTime()<this._awakeUntil||e.lights.length===0)return!1;let i=this.hass.states["sun.sun"]?.state;return(i?i==="below_horizon":t<6||t>=21)&&e.lights.every(o=>j(o,t)&&this.hass.states[o.lightEntity]?.state!=="on")}_headline(e,t){let i=e.lights.find(c=>c.currentEventName)??e.lights[0];if(!i)return{label:"ChromaCal",title:"No lights yet",colors:[]};if(e.globals.emergencyOn)return{label:"Right now",title:"Emergency Mode",colors:["#ff0000","#0000ff"]};if(e.lights.every(c=>c.overrideSource==="force_white"))return{label:"Right now",title:"Force White",colors:["#ffd9a8"]};let a=i.currentEventName??"Nothing planned",o=i.currentColors;if(j(i,t))return i.scheduleEndTime!==null&&E(i,t)>=v(i.scheduleEndTime)?{label:"Lights are off for the night",title:a,colors:o}:{label:"Tonight",title:a,colors:o};let r=te(i);return r&&E(i,t)>=v(r.startTime)?{label:`Until ${M(r.endTime)}`,title:"Warm white",colors:[N(i).color]}:{label:"Right now",title:a,colors:o}}_renderNext(e,t){let i=e.upcomingEvents.find(c=>!c.isToday&&!c.permanentSkip?.isOn),a=ie(e.lights),o=a?.scheduleEndTime,r=a&&o&&E(a,t)<v(o);return s`<div class="tn-next">
      ${r?s`<div>Lights off at ${M(o)}</div>`:u}
      ${i?s`<div>
            Next: ${i.icon} ${i.name},
            ${new Date(`${i.date}T00:00`).toLocaleDateString(this.hass.locale?.language,{weekday:"short",month:"short",day:"numeric"})}
          </div>`:u}
    </div>`}_renderBigWhite(e){let t=e.lights.filter(a=>a.forceWhiteEntityId);if(t.length===0)return u;let i=t.filter(a=>a.overrideSource==="force_white");return s`<div class="tn-white">
      ${i.length<t.length?s`<button @click=${()=>t.forEach(a=>this._fireForceWhiteCustom(a.lightEntity))}>
            Force White
          </button>`:u}
      ${i.length>0?s`<button class="on" @click=${()=>i.forEach(a=>this._resumeLight(a.lightEntity))}>
            Stop White
          </button>`:u}
    </div>`}_renderHud(e,t,i,a,o,{label:r,title:c}){let p=this.hass.locale?.language,d=new Intl.DateTimeFormat(p,{hour:"numeric",minute:"2-digit",hour12:F()}).formatToParts(this._now),f=d.find(g=>g.type==="dayPeriod")?.value,w=d.filter(g=>g.type!=="dayPeriod").map(g=>g.value).join("").trim(),_=xe(e.lights,t);return s`<ha-card>
      <div
        class="tn hud ${i?"dim":""} ${this._isMoving(i)?"moving":""} ${e.globals.emergencyOn?"alarm":""}"
        @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
      >
        ${a?s`<div class="tn-glow" style="background: ${a}"></div>`:u}
        <div class="hud-floor"></div>
        <div class="hud-visor"></div>
        <div class="hud-grid">
          <div class="tn-house">
            ${e.houseView.path2d||e.houseView.path3d?s`${this._renderHouse(e,{hologram:!0,calm:!this._isMoving(i)})}
                  <div class="hud-scan"></div>`:s`<div class="tn-orbs">
                  ${e.lights.map(g=>s`<div>${this._renderOrb(g,"full")}<span>${g.lightName}</span></div>`)}
                </div>`}
          </div>
          <div class="hud-left">
            <div class="hud-dial">
              <div class="hud-time">
                ${ye(_,o)}
                <div class="hud-clock">
                  <div class="time">${w}</div>
                  ${f?s`<div class="ampm">${f}</div>`:u}
                  <div class="date">
                    ${this._now.toLocaleDateString(p,{weekday:"short",month:"short",day:"numeric"})}
                  </div>
                </div>
              </div>
              ${_?s`<div class="hud-count">${we(_)}</div>`:u}
            </div>
            ${_e(e,g=>this.hass.states[g.lightEntity]?.state,g=>this._renderOrb(g,"full"))}
          </div>
          <div class="hud-mid">${this._renderAlerts(e)}</div>
          <div class="hud-right">
            <div class="hud-box hud-event tn-event">
              <div class="tn-label">${r}</div>
              <div class="tn-title">${c}</div>
              <div class="tn-colors">${o.map(g=>s`<span style="background: ${g}"></span>`)}</div>
            </div>
            <div class="hud-box hud-next">${this._renderNext(e,t)}</div>
            ${this._renderBigWhite(e)}
          </div>
        </div>
        <div class="tn-dim"></div>
      </div>
    </ha-card>`}render(){if(!this.hass)return u;z(R(this.hass.locale));let e=C(this.hass),t=this._now.getHours()+this._now.getMinutes()/60,{label:i,title:a,colors:o}=this._headline(e,t),r=this.hass.locale?.language,c=o.filter(w=>/^#[0-9a-f]{6}$/i.test(w)),d=["25% 30%","75% 35%","50% 80%","15% 75%"].map((w,_)=>c.length?`radial-gradient(circle at ${w}, ${c[_%c.length]}, transparent 38%)`:"").filter(Boolean).join(", "),f=this._isDim(e,t);return this._hud?this._renderHud(e,t,f,d,c,{label:i,title:a}):s`
      <ha-card>
        <div
          class="tn ${f?"dim":""} ${this._isMoving(f)?"moving":""}"
          @pointerdown=${()=>this._awakeUntil=Date.now()+6e4}
        >
          ${d?s`<div class="tn-glow" style="background: ${d}"></div>`:u}
          <div class="tn-top">
            <div>
              <div class="tn-clock">
                ${this._now.toLocaleTimeString(r,{hour:"numeric",minute:"2-digit",hour12:F()})}
              </div>
              <div class="tn-date">
                ${this._now.toLocaleDateString(r,{weekday:"long",month:"long",day:"numeric"})}
              </div>
            </div>
            <div class="tn-event">
              <div class="tn-label">${i}</div>
              <div class="tn-title">${a}</div>
              <div class="tn-colors">${c.map(w=>s`<span style="background: ${w}"></span>`)}</div>
            </div>
          </div>
          ${this._renderAlerts(e)}
          <div class="tn-house">
            ${e.houseView.path2d||e.houseView.path3d?this._renderHouse(e):s`<div class="tn-orbs">
                  ${e.lights.map(w=>s`<div>${this._renderOrb(w,"full")}<span>${w.lightName}</span></div>`)}
                </div>`}
          </div>
          <div class="tn-bottom">${this._renderNext(e,t)} ${this._renderBigWhite(e)}</div>
          <div class="tn-dim"></div>
        </div>
      </ha-card>
    `}};L.styles=[...O.styles,k`
      .tn {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-sizing: border-box;
        min-height: 420px;
        padding: clamp(12px, 2.5vw, 28px);
        overflow: hidden;
        color: #fff;
        background: #05070d;
        --tn-header: var(--header-height, 56px);
      }

      :host([layout="panel"]) .tn {
        min-height: calc(100vh - var(--tn-header));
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

      .tn > :not(.tn-glow):not(.tn-dim) {
        position: relative;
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
        background: rgba(255, 255, 255, 0.16);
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
    `,$e],m([T({reflect:!0})],L.prototype,"layout",2),m([x()],L.prototype,"_now",2),m([x()],L.prototype,"_awakeUntil",2),m([x()],L.prototype,"_hud",2),L=m([I("chromacal-tonight-card")],L);function at(){try{let n=JSON.parse(localStorage.getItem(Be)??"null");return n?.day!==new Date().toDateString()||!Array.isArray(n.ids)?[]:n.ids.filter(l=>typeof l=="string")}catch{return[]}}function ce(n,l){return(e,t)=>{try{let i=C(e);return l&&!i.houseView.path2d&&!i.houseView.path3d?null:i.lights.some(o=>o.lightEntity===t||o.scheduleEntityId===t||H(e,o.lightEntity).includes(t))?{config:{type:`custom:${n}`}}:null}catch{return null}}}window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights.",getEntitySuggestion:ce("chromacal-card",!1)});window.customCards.push({type:"chromacal-house-card",name:"ChromaCal House",description:"Your house in 2D or 3D, glowing in your lights' live colors.",getEntitySuggestion:ce("chromacal-house-card",!0)});window.customCards.push({type:"chromacal-tonight-card",name:"ChromaCal Tonight",description:"Full screen for a wall tablet: the time, tonight's holiday, your house and a big Force White.",getEntitySuggestion:ce("chromacal-tonight-card",!1)});export{D as ChromaCalCard,O as ChromaCalHouseCard,b as ChromaCalPanel,L as ChromaCalTonightCard};
