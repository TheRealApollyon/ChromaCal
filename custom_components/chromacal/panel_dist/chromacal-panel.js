import{a as k,b as r,d as p,e as W,f as L,g as E,h as f,j as oe,k as I,l as re}from"./chunk-ZRTW7KL5.js";import{a as m}from"./chunk-JFKSI6I7.js";var se="chromacal-effect-favorites",Ie=1,Ce=new Set(["none","off","solid"]);function U(n,s){let e=n?.states[s]?.attributes.effect_list;return Array.isArray(e)?e.filter(t=>typeof t=="string"&&!Ce.has(t.toLowerCase())):[]}var _=class extends W{constructor(){super(...arguments);this.eventName="";this.lights=[];this.saved={};this._entity="";this._filter="";this._error="";this._draft={};this._favorites=De()}get _light(){return this.lights.find(e=>e.entity===this._entity)??this.lights[0]}_choice(e){return e in this._draft?this._draft[e]:this.saved[e]??null}_close(){this.dispatchEvent(new CustomEvent("close"))}async _call(e,t){this._error="";try{return await this.hass.callService("chromacal",e,t),!0}catch(i){return this._error=i?.message??String(i),!1}}async _save(){for(let[e,t]of Object.entries(this._draft)){if(t===(this.saved[e]??null))continue;let i={event_name:this.eventName,light_entity:e};if(t!==null&&(i.effect=t),!await this._call("set_event_effect",i))return}this._close()}async _remove(e){let t={event_name:this.eventName,light_entity:e};await this._call("set_event_effect",t)&&this._close()}_toggleFavorite(e){this._favorites=this._favorites.includes(e)?this._favorites.filter(t=>t!==e):[...this._favorites,e];try{localStorage.setItem(se,JSON.stringify(this._favorites))}catch{}}render(){let e=this._light;if(!e)return p;let t=this._choice(e.entity),i=U(this.hass,e.entity),c=this._filter.trim().toLowerCase(),a=i.filter(d=>d.toLowerCase().includes(c)),o=[...a.filter(d=>this._favorites.includes(d)),...a.filter(d=>!this._favorites.includes(d))],l=t!==null&&!i.includes(t),u=d=>this._draft={...this._draft,[e.entity]:d};return r`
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

          ${this.lights.length>1?r`<label>Light
                <select
                  @change=${d=>{this._entity=d.target.value,this._filter=""}}
                >
                  ${this.lights.map(d=>r`<option value=${d.entity} ?selected=${d===e}>${d.name}</option>`)}
                </select>
              </label>`:r`<p class="light">${e.name}</p>`}

          ${this.saved[e.entity]?r`<div class="saved">
                <span>✨ Now set to <strong>${this.saved[e.entity]}</strong></span>
                <button @click=${()=>this._remove(e.entity)}>Remove effect</button>
              </div>`:p}
          ${l?r`<p class="note" role="status">
                “${t}” isn't on this light right now, so the event's colors will show instead.
              </p>`:p}
          <input
            type="search"
            placeholder="Search ${i.length} effects…"
            aria-label="Search effects"
            .value=${this._filter}
            @input=${d=>this._filter=d.target.value}
          />

          <div class="list" role="radiogroup" aria-label="Effect">
            <button class="row colors" role="radio" aria-checked=${t===null} @click=${()=>u(null)}>
              🎨 Use the event's colors
            </button>
            ${o.map(d=>{let v=this._favorites.includes(d);return r`<div class="item">
                <button class="row" role="radio" aria-checked=${t===d} @click=${()=>u(d)}>
                  ${d}
                </button>
                <button
                  class="star ${v?"on":""}"
                  aria-pressed=${v}
                  aria-label="Favorite ${d}"
                  title=${v?"Remove from favorites":"Keep at the top"}
                  @click=${()=>this._toggleFavorite(d)}
                >
                  ${v?"\u2605":"\u2606"}
                </button>
              </div>`})}
            ${o.length===0?r`<p class="muted">No effects match.</p>`:p}
          </div>

          ${this._error?r`<p class="error" role="alert">${this._error}</p>`:p}

          <div class="actions">
            ${e.trying?r`<button @click=${()=>this._call("resume_light",{light_entity:e.entity})}>
                  ⏹️ Stop
                </button>`:r`<button
                  ?disabled=${t===null||l}
                  title="Plays it on the light for a minute, then goes back to the schedule"
                  @click=${()=>this._call("play_effect",{light_entity:e.entity,effect:t,duration_minutes:Ie})}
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
    `}};_.styles=k`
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
  `,m([E({attribute:!1})],_.prototype,"hass",2),m([E()],_.prototype,"eventName",2),m([E({attribute:!1})],_.prototype,"lights",2),m([E({attribute:!1})],_.prototype,"saved",2),m([f()],_.prototype,"_entity",2),m([f()],_.prototype,"_filter",2),m([f()],_.prototype,"_error",2),m([f()],_.prototype,"_draft",2),m([f()],_.prototype,"_favorites",2),_=m([L("chromacal-effect-picker")],_);function De(){try{let n=JSON.parse(localStorage.getItem(se)??"[]");return Array.isArray(n)?n.filter(s=>typeof s=="string"):[]}catch{return[]}}var ae=k`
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
`,q=["native","daylight","twilight","scifi","mono"],ce={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},le=k`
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
`;function ue(n){let[s,e]=n.split(":").map(Number);return s*60+e}function he(n){return n>=960?n:n+1440}function de(n){return he(Math.round(n*60))}function x(n){return he(ue(n))}var He=20,Ne=10,Ae=1.25,We=20,ze=720,pe=30;function H(n,s){let e=Math.round(s*60)%1440;if(e>=960)return e;let t=e+1440,i=n.scheduleEndTime!==null?x(n.scheduleEndTime):null;return i!==null&&t<i?t:e}var K=30;function Re(n){if(n.scheduleEndTime===null)return null;let s=x(n.scheduleEndTime);return n.verifyOffEnabled?s+K:s}function me(n,s){let e=H(n,s),t=n.scheduleEndTime!==null?x(n.scheduleEndTime):null,i=Re(n);if(t!==null&&i!==null&&e>=i&&n.segments.length>0){let u=Math.min(...n.segments.map(d=>x(d.startTime)));return{startMin:u,spanMin:Math.max(t-u,pe)}}let c=Math.max(i!==null?i+He-e:ze,pe),a={startMin:e,spanMin:c},l=P(n)?.startTime??n.segments[0]?.startTime;if(l!==void 0){let u=x(l)-We,d=(u-e)/c*100,v=Ne+Ae*((u-e)/60);u>e&&d>v&&(a.breakMin=u,a.breakPct=v)}return a}function j(n,s){let e=s.startMin+s.spanMin,t;return s.breakMin!==void 0&&s.breakPct!==void 0?t=n<=s.breakMin?(n-s.startMin)/(s.breakMin-s.startMin)*s.breakPct:s.breakPct+(n-s.breakMin)/(e-s.breakMin)*(100-s.breakPct):t=(n-s.startMin)/s.spanMin*100,Math.max(0,Math.min(100,t))}function z(n,s,e){let t=j(x(n),e),i=j(x(s),e);return{leftPct:t,widthPct:Math.max(0,i-t)}}var G=!1;function R(n){let s=n?.time_format;if(s==="12")return!0;if(s==="24")return!1;let e=s==="system"?void 0:n?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function F(n){G=n}function Q(){return G}function M(n){let s=/^(\d{1,2}):(\d{2})$/.exec(n);if(!G||!s)return n;let e=Number(s[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${s[2]} ${t}`}function S(n,s){return`${M(n)}\u2013${M(s)}`}function D(n){let s=Math.round(n*60)%1440,e=Math.floor(s/60),t=s%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function Y(n,s){if(s===null)return null;let e=x(s)-n;if(e<=0)return null;let t=Math.floor(e/60),i=e%60;return t>0?`${t}h ${i}m`:`${i}m`}function J(n,s){let e=((ue(n)+s)%1440+1440)%1440,t=Math.floor(e/60),i=e%60;return`${String(t).padStart(2,"0")}:${String(i).padStart(2,"0")}`}function V(n){if(n<=0)return"0 sec";let s=Math.floor(n/60),e=n%60;return s>0?`${s} min${e>0?` ${e} sec`:""}`:`${e} sec`}function X(n){if(n.warmwhiteTime===null)return null;let s=n.warmwhiteTime;for(let e of n.segments)e.isCustom&&x(e.endTime)>x(s)&&(s=e.endTime);return s}function Z(n){let s=Math.min(Math.max(n,1e3),4e4)/100,e=s<=66?255:329.698727446*Math.pow(s-60,-.1332047592),t=s<=66?99.4708025861*Math.log(s)-161.1195681661:288.1221695283*Math.pow(s-60,-.0755148492),i=s>=66?255:s<=19?0:138.5177312231*Math.log(s-10)-305.0447927307,c=a=>Math.round(Math.min(Math.max(a,0),255)).toString(16).padStart(2,"0");return`#${c(e)}${c(t)}${c(i)}`.toUpperCase()}var Fe=2700;function N(n){let s=n.warmwhiteKelvin??Fe,e=n.warmwhiteBrightness??100,t=e<100?`Warm White (${s}K, ${e}%)`:`Warm White (${s}K)`;return{color:Z(s),label:t}}function ge(n){let s=X(n);return!n.warmwhiteEnabled||s===null||n.scheduleEndTime===null||x(s)>=x(n.scheduleEndTime)?null:{startTime:s,endTime:n.scheduleEndTime}}function ve(n,s,e,t=9){let i=H(n,s),c=[],a=n.segments.reduce((h,w)=>!h||x(w.endTime)>x(h.endTime)?w:h,void 0);if(a){let h=x(a.endTime),w=n.scheduleEndTime!==null?x(n.scheduleEndTime):null;w!==null&&h<w?(c.push({label:"WARM",time:a.endTime,windowMinutes:h,emphasize:!1,priority:0}),c.push({label:"OFF",time:n.scheduleEndTime,windowMinutes:w,emphasize:!0,priority:0})):c.push({label:"OFF",time:a.endTime,windowMinutes:h,emphasize:!0,priority:0})}n.verifyOffEnabled&&n.scheduleEndTime!==null&&c.push({label:"CHECK",time:J(n.scheduleEndTime,K),windowMinutes:x(n.scheduleEndTime)+K,emphasize:!1,priority:2});let o=P(n);if(o){let h=x(o.startTime);h>i&&c.push({label:"FADE",time:o.startTime,windowMinutes:h,emphasize:!1,priority:2})}if(c.push({label:"NOW",time:D(s),windowMinutes:i,emphasize:!1,priority:1}),n.sunsetHour!==null){let h=de(n.sunsetHour);h>i&&c.push({label:"SUNSET",time:D(n.sunsetHour),windowMinutes:h,emphasize:!1,priority:2})}let l=n.segments[0];if(l){let h=x(l.startTime),w=n.sunsetHour!==null&&Math.abs(h-de(n.sunsetHour))<=1;h>i&&!w&&c.push({label:"COLORS",time:l.startTime,windowMinutes:h,emphasize:!1,priority:2})}let u=e.startMin+e.spanMin,v=c.filter(h=>h.windowMinutes>=e.startMin&&h.windowMinutes<=u).map(h=>({...h,leftPct:j(h.windowMinutes,e)})),y=[...v].sort((h,w)=>h.priority-w.priority||h.windowMinutes-w.windowMinutes),T=[[],[]],b=new Map,$=(h,w)=>T[h].every(Le=>Math.abs(w-Le)>=t);for(let h of y){let w=$(0,h.leftPct)?0:$(1,h.leftPct)?1:null;w!==null?(T[w].push(h.leftPct),b.set(h,{row:w,bare:!1})):b.set(h,h.priority===0?{row:1,bare:!1}:{row:0,bare:!0})}return v.sort((h,w)=>h.windowMinutes-w.windowMinutes).map(h=>({label:h.label,time:h.time,windowMinutes:h.windowMinutes,leftPct:h.leftPct,emphasize:h.emphasize,bare:b.get(h)?.bare??!1,row:b.get(h)?.row??0,align:h.leftPct<=2?"start":h.leftPct>=98?"end":"center"}))}function P(n){let s=n.segments[0];if(!s)return null;let e=x(s.startTime),t=null;if(n.sunsetFadeEnabled&&n.sunsetHour!==null&&n.sunsetFadeOffsetMin){let a=Math.round((n.sunsetHour-n.sunsetFadeOffsetMin/60)*60);t=Math.max(a,960)}else n.fadeIn&&(t=Math.max(e-n.fadeIn/60,960));if(t===null||t>=e)return null;let i=a=>{let o=(Math.round(a)%1440+1440)%1440;return`${String(Math.floor(o/60)).padStart(2,"0")}:${String(o%60).padStart(2,"0")}`},c=n.sunsetFadeEnabled?N(n).color:s.colors[0]??"#888";return{startTime:i(t),endTime:s.startTime,color:c}}var be="chromacal_layout",Ve=["upcoming","house"],A={main:["lights","upcoming","house"],side:["skips","controls","manage"]},xe={lights:"Lights",upcoming:"Upcoming Events",house:"House View",skips:"Tonight's Skips",controls:"Controls",manage:"Manage Skips"};function B(n){return n!=="lights"}function ee(n=!1){return{open:{upcoming:!0,house:n},order:{main:[...A.main],side:[...A.side]},hidden:[]}}function fe(n,s){let e=A[s],t=Array.isArray(n)?e.filter(i=>n.includes(i)):[];return t.sort((i,c)=>n.indexOf(i)-n.indexOf(c)),[...t,...e.filter(i=>!t.includes(i))]}function we(n,s){if(typeof n!="object"||n===null)return s;let{open:e,order:t,hidden:i}=n,c={...s,open:{...s.open}};if(typeof e=="object"&&e!==null)for(let a of Ve){let o=e[a];typeof o=="boolean"&&(c.open[a]=o)}if(typeof t=="object"&&t!==null){let{main:a,side:o}=t;c.order={main:fe(a,"main"),side:fe(o,"side")}}return Array.isArray(i)&&(c.hidden=[...A.main,...A.side].filter(a=>B(a)&&i.includes(a))),c}function ye(n,s,e,t,i){let c=i[i.indexOf(e)+(t==="up"?-1:1)];if(!c)return n;let a=n.order[s].filter(o=>o!==e);return a.splice(a.indexOf(c)+(t==="up"?0:1),0,e),{...n,order:{...n.order,[s]:a}}}function _e(n,s){if(!B(s))return n;let e=n.hidden.includes(s)?n.hidden.filter(t=>t!==s):[...n.hidden,s];return{...n,hidden:e}}async function $e(n){if(!n.callWS)return null;try{return(await n.callWS({type:"frontend/get_user_data",key:be}))?.value??null}catch{return null}}async function te(n,s){if(n.callWS)try{await n.callWS({type:"frontend/set_user_data",key:be,value:s})}catch{}}var ke="chromacal-panel-theme-preset",ie="chromacal-house-view-open",Pe=5,Be={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},ne=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],Ee=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],Me=0,Te=["January","February","March","April","May","June","July","August","September","October","November","December"],Ue={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},qe=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],Se={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function Oe(n,s){let e=n.replace("#",""),t=parseInt(e,16),i=t>>16&255,c=t>>8&255,a=t&255;return`rgba(${i}, ${c}, ${a}, ${s})`}function Ke(n){return`#${n.map(s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0")).join("")}`}var g=class extends W{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(ie)==="1";this._houseViewLoadFailed=!1;this._layout=ee(this._houseViewOpen);this._layoutRequested=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._effectEvent=null;this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText="";this._customizing=!1;this._movingLight=null;this._expandedLights=[]}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(ke);e&&q.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._isPanel&&(this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:Q()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:Q()})},1e3))}get _isPanel(){return!0}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}get _usesSavedLayout(){return!0}willUpdate(e){super.willUpdate(e),this.hass&&!this._layoutRequested&&this._usesSavedLayout&&(this._layoutRequested=!0,$e(this.hass).then(t=>{if(t===null)return;this._layout=we(t,this._layout);let i=this._layout.open.house;i!==this._houseViewOpen&&(this._houseViewOpen=i,localStorage.setItem(ie,i?"1":"0"),i&&this._loadHouseView())}))}_setSectionOpen(e,t){this._layout.open[e]!==t&&(this._layout={...this._layout,open:{...this._layout.open,[e]:t}},te(this.hass,this._layout))}_timelineGapPct(e){let i=this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"] .timeline`)?.clientWidth??0;return i>0?Math.min(30,Math.max(2,64/i*100)):9}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){let t=e.target.value;this._themePreset=t,localStorage.setItem(ke,t),this._applyThemeAttribute()}_callService(e,t,i){i&&this.hass.callService(e,t,{entity_id:i})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;t!==this._houseViewOpen&&(this._houseViewOpen=t,localStorage.setItem(ie,t?"1":"0"),this._setSectionOpen("house",t),t&&this._loadHouseView())}_loadHouseView(){import("./house-view-YPRLPDYZ.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let i=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:i}}_onForceWhiteHoldChange(e,t){let i=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:i}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??ne[1].value,i=this._forceWhiteHold[e]??Me;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:i})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:i}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:i}),this._closeQuickColorOverride()}render(){if(!this.hass)return p;F(R(this.hass.locale));let e=I(this.hass);return r`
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
            ${this._isAdmin?r`<a
                  class="settings-link"
                  href="/config/integrations/integration/chromacal"
                  title="Manage lights, categories, and region in Settings"
                >
                  Manage Lights &amp; Categories
                </a>`:p}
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
                ${q.map(t=>r`<option value=${t} ?selected=${t===this._themePreset}>
                    ${ce[t]}
                  </option>`)}
              </select>
            </label>
          </div>
        </header>

        ${this._customizing?r`<div class="customize-note" role="status">
              <span>
                Move or hide sections to suit you. This only changes your own view, and Force White
                always stays on the page.
              </span>
              <button class="control-btn" @click=${this._resetLayout}>Reset</button>
              <button class="control-btn control-btn-primary" @click=${()=>this._customizing=!1}>
                Done
              </button>
            </div>`:p}

        <div class="page-grid ${this.narrow?"narrow":""}">
          <main class="main-col">${this._renderColumn("main",e)}</main>
          <aside class="side-col">${this._renderColumn("side",e)}</aside>
        </div>

        ${this._colorModalEvent?this._renderColorModal():p}
        ${this._effectEvent?this._renderEffectPicker(e):p}
        ${this._quickColorOverride?this._renderQuickColorOverrideModal():p}
        ${this._customDraft?this._renderCustomModal(e):p}

        <footer>
          <strong>Honor your heritage. Light your home.</strong> ·
          ChromaCal <span>v${this._panelVersion()}</span> ·
          <a href="https://github.com/TheRealApollyon/ChromaCal" target="_blank" rel="noopener">GitHub</a> ·
          <a href=${this._reportProblemUrl()} target="_blank" rel="noopener">Report a problem</a> ·
          <span>${this._clockText}</span>
        </footer>
      </div>
    `}_renderBlock(e,t){switch(e){case"lights":return r`${this._renderLightSections(t)} ${this._renderNotes(t)}`;case"upcoming":return r`<details
          class="collapsible-section upcoming-section"
          ?open=${this._layout.open.upcoming}
          @toggle=${i=>this._setSectionOpen("upcoming",i.target.open)}
        >
          <summary>Upcoming Events</summary>
          ${this._isAdmin?r`<div class="upcoming-header">
                <button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>
              </div>`:p}
          ${this._renderCustomEventList(t)}
          ${t.upcomingEvents.length===0?r`<p class="muted">No events in the next 45 days for your selected categories.</p>`:r`<div class="upcoming-list">
                ${t.upcomingEvents.map(i=>this._renderUpcomingRow(i,t))}
              </div>`}
          ${this._renderNotesOffer(t)}
        </details>`;case"house":return r`<details
          class="collapsible-section house-view-section"
          ?open=${this._houseViewOpen}
          @toggle=${this._onHouseViewToggle}
        >
          <summary>House View</summary>
          ${this._houseViewOpen&&this._houseViewLoadFailed?r`<p class="house-view-reload">
                ChromaCal was updated since this page loaded. Reload the page (Ctrl+Shift+R) to
                open House View.
              </p>`:p}
          ${this._houseViewOpen&&!this._houseViewLoadFailed?r`<chromacal-house-view
                .hass=${this.hass}
                .model=${t.houseView}
                .lights=${t.lights}
              ></chromacal-house-view>`:p}
        </details>`;case"skips":return r`<section class="skip-section">
          <h2>Tonight's Skips</h2>
          ${t.tonightSkips.length===0?r`<p class="muted">Nothing skipped tonight.</p>`:r`<div class="chip-row">
                ${t.tonightSkips.map(i=>this._renderSkipChip(i))}
              </div>`}
        </section>`;case"controls":return r`<details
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
        </details>`;case"manage":return r`<details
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
      </details>`}}_renderColumn(e,t){let i=this._layout.order[e].filter(a=>a!=="manage"||this._isAdmin),c=this._customizing?i:i.filter(a=>!this._layout.hidden.includes(a));return oe(c,a=>a,a=>r`<div class="block">
        ${this._customizing?this._renderBlockBar(e,a,i):p}
        ${this._customizing&&a!=="lights"?p:this._renderBlock(a,t)}
      </div>`)}_renderBlockBar(e,t,i){let c=xe[t],a=this._layout.hidden.includes(t),o=i.indexOf(t);return r`<div class="block-bar ${a?"off":""}" data-block=${t}>
      <span class="block-title">${c}${a?" (hidden)":""}</span>
      <button
        class="move-btn"
        data-dir="up"
        ?disabled=${o===0}
        aria-label="Move ${c} up"
        @click=${()=>this._moveBlock(e,t,"up",i)}
      >
        ▲
      </button>
      <button
        class="move-btn"
        data-dir="down"
        ?disabled=${o===i.length-1}
        aria-label="Move ${c} down"
        @click=${()=>this._moveBlock(e,t,"down",i)}
      >
        ▼
      </button>
      ${B(t)?r`<button
            class="move-btn block-hide"
            aria-label="${a?"Show":"Hide"} ${c}"
            @click=${()=>this._setLayout(_e(this._layout,t))}
          >
            ${a?"Show":"Hide"}
          </button>`:r`<span class="muted block-hide">Always shown</span>`}
    </div>`}_setLayout(e){this._layout=e,te(this.hass,e)}async _moveBlock(e,t,i,c){this._setLayout(ye(this._layout,e,t,i,c)),await this.updateComplete;let a=[...this.renderRoot.querySelectorAll(`.block-bar[data-block="${t}"] [data-dir]`)].filter(o=>!o.disabled);(a.find(o=>o.dataset.dir===i)??a[0])?.focus()}_resetLayout(){let{order:e,hidden:t}=ee();this._setLayout({...this._layout,order:e,hidden:t})}_reportProblemUrl(){let e=new URLSearchParams({template:"bug_report.yml"}),t=this._panelVersion();t&&e.set("chromacal_version",t);let i=this.hass?.config?.version;return i&&e.set("ha_version",i),`https://github.com/TheRealApollyon/ChromaCal/issues/new?${e.toString()}`}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return r`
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
    `}_effectLights(e,t){return t.lights.filter(i=>e.allLights||e.lights.includes(i.lightEntity)).filter(i=>e.effects[i.lightEntity]||U(this.hass,i.lightEntity).length>0).map(i=>({entity:i.lightEntity,name:i.lightName,trying:i.overrideSource==="color_override"}))}_renderEffectPicker(e){let t=e.upcomingEvents.find(i=>i.name===this._effectEvent);return t?r`<chromacal-effect-picker
      .hass=${this.hass}
      .eventName=${t.name}
      .lights=${this._effectLights(t,e)}
      .saved=${t.effects}
      @close=${()=>this._effectEvent=null}
    ></chromacal-effect-picker>`:p}_renderColorEditor(e,t,i,c){let a=(o,l)=>{let u=o+l;if(u<0||u>=e.length)return;let d=[...e];[d[o],d[u]]=[d[u],d[o]],i(d)};return r`
      <div class="modal-chip-row">
        ${e.length===0?r`<p class="muted">No colors yet. Add at least one below.</p>`:e.map((o,l)=>r`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${o}" title=${o}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===0}
                      @click=${()=>a(l,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>i(e.filter((u,d)=>d!==l))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===e.length-1}
                      @click=${()=>a(l,1)}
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
          @input=${o=>c(o.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=g.MAX_COLORS}
          @click=${()=>i([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,i=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:i,endMonth:t,endDay:i,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(i){this._customError=i?.message??String(i)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(o,l)=>`${Te[o-1].slice(0,3)} ${l}`,i=t(e.startMonth,e.startDay),c=t(e.endMonth,e.endDay),a=i===c?i:`${i} \u2013 ${c}`;return e.repeat==="once"?`${a}, ${e.year}`:`${a} \xB7 yearly`}_renderLightsBadge(e,t,i){if(e)return p;let c=t.map(o=>i.lights.find(l=>l.lightEntity===o)?.lightName??o),a=c.length===0?"No lights":c.length===1?c[0]:`${c.length} lights`;return r`<span class="up-badge custom-badge" title=${c.join(", ")}>${a}</span>`}_renderCustomEventList(e){let t=e.customEvents;return r`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${i=>this._customListOpen=i.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?r`<p class="muted">No custom events yet.</p>`:r`<div class="custom-list">
              ${t.map(i=>r`
                  <div class="custom-row ${i.expired?"expired":""}">
                    <span class="up-icon">${Ue[i.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${i.name}</span>
                    <span class="custom-dates">${this._customDateSummary(i)}</span>
                    <span class="up-badge custom-badge">${Se[i.mode]}</span>
                    ${this._renderLightsBadge(i.allLights,i.lights,e)}
                    <span class="up-chips">
                      ${i.colors.map(c=>r`<span class="up-chip" style="background:${c}"></span>`)}
                    </span>
                    ${this._isAdmin?r`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(i)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(i)}>
                            🗑
                          </button>`:p}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,i=(o,l)=>r`
      <select .value=${String(o)} @change=${u=>l(Number(u.target.value))}>
        ${Te.map((u,d)=>r`<option value=${d+1} ?selected=${d+1===o}>${u}</option>`)}
      </select>
    `,c=(o,l)=>r`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(o)}
        @input=${u=>l(Number(u.target.value))}
      />
    `,a=(o,l,u)=>r`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===o}
          @change=${()=>this._updateDraft({mode:o})}
        />
        <span><strong>${l}</strong><br /><span class="muted">${u}</span></span>
      </label>
    `;return r`
      <div class="modal-overlay" @click=${this._closeCustomModal}>
        <div class="modal-dialog custom-modal" @click=${o=>o.stopPropagation()}>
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
              @input=${o=>this._updateDraft({name:o.target.value})}
            />
          </div>

          <div class="ce-field">
            <label for="ce-type">Type</label>
            <select
              id="ce-type"
              .value=${t.eventType}
              @change=${o=>this._updateDraft({eventType:o.target.value})}
            >
              ${qe.map(o=>r`<option value=${o.value} ?selected=${o.value===t.eventType}>${o.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${g.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,o=>this._updateDraft({colors:o}),o=>this._updateDraft({pickerValue:o}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${i(t.startMonth,o=>this._updateDraft({startMonth:o}))}
              ${c(t.startDay,o=>this._updateDraft({startDay:o}))}
              <span class="muted">to</span>
              ${i(t.endMonth,o=>this._updateDraft({endMonth:o,endTouched:!0}))}
              ${c(t.endDay,o=>this._updateDraft({endDay:o,endTouched:!0}))}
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
              ${t.repeat==="once"?r`<input
                    type="number"
                    class="ce-year"
                    min="2000"
                    max="2200"
                    .value=${String(t.year)}
                    @input=${o=>this._updateDraft({year:Number(o.target.value)})}
                  />`:p}
            </div>
          </div>

          <div class="ce-field">
            <label>Time</label>
            <div class="ce-inline">
              <span class="ce-time-lbl">Start</span>
              <select
                .value=${t.startTime===null?"sunset":"time"}
                @change=${o=>this._updateDraft({startTime:o.target.value==="sunset"?null:"19:00"})}
              >
                <option value="sunset" ?selected=${t.startTime===null}>At color start (sunset)</option>
                <option value="time" ?selected=${t.startTime!==null}>At a time</option>
              </select>
              ${t.startTime!==null?r`<input
                    type="time"
                    .value=${t.startTime}
                    @change=${o=>this._updateDraft({startTime:o.target.value||null})}
                  />`:p}
            </div>
            <div class="ce-inline">
              <span class="ce-time-lbl">End</span>
              <select
                .value=${t.endTime===null?"warm":"time"}
                @change=${o=>this._updateDraft({endTime:o.target.value==="warm"?null:"21:00"})}
              >
                <option value="warm" ?selected=${t.endTime===null}>At Warm White</option>
                <option value="time" ?selected=${t.endTime!==null}>At a time</option>
              </select>
              ${t.endTime!==null?r`<input
                    type="time"
                    .value=${t.endTime}
                    @change=${o=>this._updateDraft({endTime:o.target.value||null})}
                  />`:p}
            </div>
            <p class="ce-help">Can run past Warm White, never past Lights Off.</p>
          </div>

          <div class="ce-field">
            <label>Lights</label>
            <label class="ce-radio-inline">
              <input
                type="checkbox"
                .checked=${t.allLights}
                @change=${o=>this._updateDraft({allLights:o.target.checked})}
              />
              All lights
            </label>
            ${t.allLights?p:r`<div class="ce-light-list">
                  ${e.lights.map(o=>r`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(o.lightEntity)}
                        @change=${l=>{let u=l.target.checked,d=t.lights.filter(v=>v!==o.lightEntity);this._updateDraft({lights:u?[...d,o.lightEntity]:d})}}
                      />
                      ${o.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${a("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?r`<div class="ce-sub">
                  <span class="ce-time-lbl">Outside this event's time</span>
                  <select
                    .value=${t.overrideFill}
                    @change=${o=>this._updateDraft({overrideFill:o.target.value})}
                  >
                    <option value="warm" ?selected=${t.overrideFill==="warm"}>Warm white — nothing else runs tonight</option>
                    <option value="normal" ?selected=${t.overrideFill==="normal"}>
                      Normal schedule — tonight's events keep their usual times
                    </option>
                  </select>
                </div>`:p}
            ${a("with","Share the night","Your event runs in its time window; tonight's other events share the rest.")}
            ${a("fallback","Only on quiet nights","Runs only when nothing else is scheduled that night.")}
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
              @input=${o=>this._updateDraft({priority:Number(o.target.value)})}
            />
            <p class="ce-help">Only matters when two of your custom events overlap. 1 wins.</p>
          </div>

          ${this._customError?r`<div class="ce-error" role="alert">${this._customError}</div>`:p}

          <div class="modal-actions">
            ${t.id?r`<button
                  class="control-btn"
                  @click=${async()=>{await this._deleteCustomEvent({id:t.id,name:t.name})&&this._closeCustomModal()}}
                >
                  Delete
                </button>`:r`<span></span>`}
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
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderNotes(e){let{notes:t}=e;return!t.enabled||t.notes.length===0?p:r`
      <section class="notes-card" aria-label="On this day">
        <div class="notes-header">
          <h2>On This Day</h2>
          ${this._isAdmin?r`<button
                class="link-btn"
                @click=${()=>this._toggleSwitch(t.switchEntityId,!0)}
                title="Stop showing daily notes"
              >
                Hide notes
              </button>`:p}
        </div>
        ${t.notes.map(i=>r`<div class="note">
            <div class="note-event"><span aria-hidden="true">${i.icon}</span> ${i.event}</div>
            <p class="note-text">${i.text}</p>
          </div>`)}
      </section>
    `}_renderNotesOffer(e){let{notes:t}=e;return t.enabled||!t.switchEntityId||!this._isAdmin?p:r`<button
      class="link-btn notes-offer"
      @click=${()=>this._toggleSwitch(t.switchEntityId,!1)}
    >
      📖 Show a short note about each holiday
    </button>`}_showingInstead(e,t){if(!e.isToday||e.permanentSkip?.isOn||e.tonightSkip?.isOn)return"";let i=t.lights.flatMap(c=>c.segments);return i.some(c=>c.name===e.name)?"":[...new Set(i.map(c=>c.name))].join(", ")}_renderUpcomingRow(e,t){let i=this._showingInstead(e,t),c=i!==""&&t.lights.some(u=>u.segments.some(d=>["sacred","vigil"].includes(d.eventType))),a=e.permanentSkip,o=e.tonightSkip,l=e.customId?t.customEvents.find(u=>u.id===e.customId)??null:null;return r`
      <div class="upcoming-row ${e.isToday?"today":""} ${a?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name"
          >${e.name}${i?r`<span class="up-instead">Not showing tonight: ${i} is on instead</span>`:p}</span
        >
        ${l?r`<span class="up-badge custom-badge">${Se[l.mode]}</span>
              ${this._renderLightsBadge(l.allLights,l.lights,t)}`:r`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(u=>r`<span class="up-chip" style="background:${u}"></span>`)}
        </span>
        ${e.isToday&&!l&&!c&&!a?.isOn&&!o?.isOn?r`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear this and go back to the normal night":"Show this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:p}
        ${this._isAdmin?l?r`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(l,!0)}
              title="Edit this event's colors"
            >
              🎨
            </button>`:r`<button
              class="up-action-btn ${e.overrideColors?"active":""}"
              @click=${()=>this._openColorModal(e)}
              title=${e.overrideColors?"Customized. Click to edit":"Customize colors for this event"}
            >
              🎨
            </button>`:p}
        ${this._isAdmin&&this._effectLights(e,t).length>0?r`<button
              class="up-action-btn ${Object.keys(e.effects).length>0?"active":""}"
              @click=${()=>this._effectEvent=e.name}
              title=${Object.values(e.effects).join(", ")||"Run a light effect for this event"}
              aria-label="Light effect for ${e.name}"
            >
              ✨
            </button>`:p}
        ${o?r`<button
              class="up-action-btn ${o.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(o.entityId,o.isOn)}
              title=${o.isOn?"Skipped tonight. Click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:p}
        ${a&&(this._isAdmin||a.isOn)?r`<button
              class="up-action-btn ${a.isOn?"active":""}"
              ?disabled=${!this._isAdmin}
              @click=${()=>this._toggleSwitch(a.entityId,a.isOn)}
              title=${this._isAdmin?a.isOn?"Turn back on, so this event runs again":"Permanently skip this event":"Skipped permanently. An admin can turn it back on"}
            >
              ${a.isOn?"\u2298":"\u25CB"}
            </button>`:p}
        ${l&&this._isAdmin?r`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(l)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(l)}>
                🗑
              </button>`:p}
      </div>
    `}_renderSkipChip(e){return r`
      <button
        class="chip ${e.isOn?"skipped":""}"
        @click=${()=>this._toggleSwitch(e.entityId,e.isOn)}
        title=${e.isOn?"Skipped. Click to restore":"Click to skip"}
      >
        ${e.eventName}
      </button>
    `}_orbColor(e){let t=this.hass?.states[e.lightEntity],i=t?.state==="on";if(i){let o=re(this.hass,e.lightEntity).map(d=>this.hass?.states[d]).find(d=>d?.state==="on")??t,l=o.attributes.rgb_color;if(Array.isArray(l)&&l.length===3)return{color:Ke(l),isOn:i};let u=o.attributes.color_temp_kelvin;if(u!=null)return{color:Z(u),isOn:i}}let c=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return{color:e.currentColors[c??0],isOn:i}}_splitColors(e){if(e.currentEffect||e.overrideSource||e.activeColorEvent!==e.currentEventName)return[];let t=e.activeColorIndexes.map(i=>e.currentColors[i]).filter(Boolean);return t.length>1?t:[]}_renderOrb(e,t){let{color:i,isOn:c}=this._orbColor(e),a=c?this._splitColors(e):[],o=a.map((v,y)=>`${v} ${y*360/a.length}deg ${(y+1)*360/a.length}deg`).join(", "),l=a.length?`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, transparent 45%, rgba(0,0,0,.4) 100%), conic-gradient(${o})`:`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${i} 45%, rgba(0,0,0,.5) 100%)`,u=c&&!e.overrideSource&&e.currentColors.length>=Pe,d=i?`background: ${l}; box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${Oe(i,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${Oe(i,.208)};`:"";return r`<div
      class="orb ${t} ${u?"spinning":""} ${c?"":"idle"}"
      style=${d}
      title=${c?"What this light is showing now":"Light is off. This is tonight's color"}
    ></div>`}_renderLightGrid(e){return e.lights.length===0?r`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`:r`<section class="light-grid ${this.narrow?"narrow":""}">
      ${e.lights.map(t=>this._renderLightCard(t))}
    </section>`}_renderCompactContent(e){let t=this._canExpandLights&&e.currentStart&&e.currentEnd;return r`
      ${this._renderOrb(e,"compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${e.lightName}</span>
        <span class="event-name-headline compact">${e.currentEventName??"\u2014"}</span>
        ${t?r`<span class="compact-time">${S(e.currentStart,e.currentEnd)}</span>`:p}
      </div>
    `}_renderLightSections(e){if(e.lights.length===0)return this._renderLightGrid(e);let t=e.lights.filter(o=>o.isGroup),i=e.lights.filter(o=>!o.isGroup);return(t.length>0&&i.length>0?[{title:"Groups",lights:t},{title:"Single lights",lights:i}]:[{title:"Lights",lights:e.lights}]).map(({title:o,lights:l})=>r`<section class="light-section">
        <h2>${o} <span class="section-count">${l.length}</span></h2>
        <div class="light-grid sectioned ${this.narrow?"narrow":""}">
          ${l.map((u,d)=>this._renderLightCard(u,l,d))}
        </div>
      </section>`)}async _moveLightInSection(e,t,i){if(this._movingLight)return;let c=t.indexOf(e),a=t[i==="up"?c-1:c+1];if(!a)return;let o=I(this.hass).lights.map(u=>u.lightEntity),l=Math.abs(o.indexOf(a.lightEntity)-o.indexOf(e.lightEntity));this._movingLight=e.lightEntity;try{for(let u=0;u<l;u++)await this.hass.callService("chromacal","move_light",{light_entity:e.lightEntity,direction:i})}finally{this._movingLight=null}}get _canExpandLights(){return!0}_toggleExpanded(e){this._expandedLights=this._expandedLights.includes(e)?this._expandedLights.filter(t=>t!==e):[...this._expandedLights,e]}_renderForceWhite(e){return e.forceWhiteEntityId?e.overrideSource==="force_white"?r`<button class="force-white-btn active" @click=${()=>this._resumeLight(e.lightEntity)}>
          Stop White
        </button>`:r`<button class="force-white-btn" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
          Force White
        </button>`:p}_renderLightCard(e,t=[],i=0){let c=this._canExpandLights;if(!(c&&this._expandedLights.includes(e.lightEntity)))return r`<div class="light-card compact" data-light-entity=${e.lightEntity}>
        ${c?r`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ${this._renderCompactContent(e)}<span class="compact-chevron">▾</span>
            </button>`:this._renderCompactContent(e)}
        ${this._renderForceWhite(e)}
      </div>`;let o=new Date().getHours()+new Date().getMinutes()/60,l=me(e,o),u=ve(e,o,l,this._timelineGapPct(e.lightEntity)),d=u.some(b=>b.row===1&&!b.bare),v=P(e),y=ge(e),T=H(e,o);return r`
      <div class="light-card expanded" data-light-entity=${e.lightEntity}>
        <div class="expanded-bar">
          ${this._isAdmin&&t.length>1?r`<div class="move-buttons">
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
              </div>`:p}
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
            ${e.currentStart&&e.currentEnd?r`<span class="event-time-range"
                  >${S(e.currentStart,e.currentEnd)}</span
                >`:p}
          </div>
          ${this._renderForceWhite(e)}
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?r`<div class="timeline-wrapper ${d?"two-rows":""}">
              <div class="timeline">
                ${v?(()=>{let{leftPct:b,widthPct:$}=z(v.startTime,v.endTime,l);return $>0?r`<div
                            class="timeline-seg fade-in"
                            style="left:${b}%; width:${$}%; background:linear-gradient(to right, transparent, ${v.color})"
                            title="Fading in (${S(v.startTime,v.endTime)})"
                          ></div>`:p})():p}
                ${y?(()=>{let{leftPct:b,widthPct:$}=z(y.startTime,y.endTime,l),h=T>=x(y.startTime)&&T<x(y.endTime);return r`<div
                        class="timeline-seg warm ${h?"current":""}"
                        style="left:${b}%; width:${$}%; background:${N(e).color}"
                        title="${N(e).label} (${S(y.startTime,y.endTime)})"
                      ></div>`})():p}
                ${e.segments.map(b=>{let{leftPct:$,widthPct:h}=z(b.startTime,b.endTime,l),w=b.name===e.currentEventName;return r`<div
                    class="timeline-seg ${w?"current":""}"
                    style="left:${$}%; width:${h}%; background:${b.colors[0]??"var(--cc-s2)"}"
                    title="${b.name} (${S(b.startTime,b.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${u.map(b=>r`
                    <div
                      class="tl-mark ${b.align} ${b.label==="NOW"?"now":""} ${b.row===1?"row1":""}"
                      style="left:${b.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${b.bare?p:r`<span class="tl-mark-lbl ${b.emphasize?"hl":""}"
                              >${b.label}</span
                            ><span class="tl-mark-lbl ${b.emphasize?"hl":""}">${M(b.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?r`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >Fades off over ${V(e.fadeOut)}</span
                  >
                </div>`:p}`:p}
        ${this._renderScheduleList(e,o)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentEffect&&!e.overrideSource)return r`<div class="color-breakdown">
        <div class="cb-row on">
          <span class="cb-hex">✨ ${e.currentEffect}</span>
          <span class="cb-state">ON</span>
        </div>
      </div>`;if(e.currentColors.length===0)return p;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndexes:[];return r`
      <div class="color-breakdown">
        ${e.currentColors.map((i,c)=>{let a=t.includes(c),o=parseInt(i.replace("#",""),16),l=`${o>>16&255}, ${o>>8&255}, ${o&255}`;return r`<div class="cb-row ${a?"on":""}">
            <span class="cb-swatch" style="background:${i}"></span>
            <span class="cb-hex">${i.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${l})</span>
            <span class="cb-state">${a?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",i=e.overrideSource==="color_override",c=e.overrideSource==="force_white",a=this._forceWhiteKelvin[e.lightEntity]??ne[1].value,o=this._forceWhiteHold[e.lightEntity]??Me;return r`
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
            class="qc-btn qc-btn-force-white ${c?"active":""}"
            @click=${()=>c?this._resumeLight(e.lightEntity):this._fireForceWhiteCustom(e.lightEntity)}
          >
            <span class="qc-icon">${c?"\u23F9\uFE0F":"\u{1F4A1}"}</span>
            <span>${c?"Stop White":"Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteKelvinChange(e.lightEntity,l)}
              .value=${String(a)}
            >
              ${ne.map(l=>r`<option value=${l.value} ?selected=${l.value===a}>${l.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteHoldChange(e.lightEntity,l)}
              .value=${String(o)}
            >
              ${Ee.map(l=>r`<option value=${l.value} ?selected=${l.value===o}>Hold: ${l.label}</option>`)}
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
    `}_renderQuickColorOverrideModal(){let e=this._quickColorOverride;return r`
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
              ${Ee.map(t=>r`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let i=H(e,t),c=(v,y)=>({kind:"point",label:v,time:M(y),done:i>=x(y)}),a=[];e.sunsetHour!==null&&a.push(c("Lights On",D(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&a.push(c("HA Fade-In Starts",D(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let o=e.segments[0];o&&a.push(c("ChromaCal Colors Fire",o.startTime)),e.fadeIn!==null&&a.push({kind:"feature",label:"Color Fade-In",value:V(e.fadeIn),isOn:e.fadeIn>0});for(let v of e.segments){let y=x(v.startTime),T=x(v.endTime);a.push({kind:"segment",label:v.name,time:S(v.startTime,v.endTime),done:i>=T,active:i>=y&&i<T,color:v.colors[0]??null})}let l=X(e);e.warmwhiteEnabled&&l!==null&&a.push(c("Warm White",l)),a.push({kind:"feature",label:N(e).label,value:e.warmwhiteTime!==null?M(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&a.push({kind:"feature",label:"Dim Out",value:V(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&a.push(c("Lights Off",e.scheduleEndTime)),a.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?M(J(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let u=e.warmwhiteEnabled?Y(i,l):null,d=Y(i,e.scheduleEndTime);return r`
      <div class="schedule-list">
        ${e.overrideSource?r`<div class="schedule-override-banner">
              ${Be[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:p}
        ${u||d?r`<div class="schedule-countdowns">
              ${u?r`<span>${u} until ${M(l)}</span>`:p}
              ${d?r`<span>${d} until ${M(e.scheduleEndTime)}</span>`:p}
            </div>`:p}
        ${a.map(v=>this._renderScheduleRow(v))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return r`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,i=e.done?"\u2705":t?"\u25B6":"\u25CB";return r`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${i}</span>
      ${e.kind==="segment"&&e.color?r`<span class="sched-row-swatch" style="background:${e.color}"></span>`:p}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?r`<span class="sched-now">◀ NOW</span>`:p}
    </div>`}};g.MAX_COLORS=6,g.styles=[ae,le,k`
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
    `],m([E({attribute:!1})],g.prototype,"hass",2),m([E({type:Boolean})],g.prototype,"narrow",2),m([E({attribute:!1})],g.prototype,"panel",2),m([f()],g.prototype,"_themePreset",2),m([f()],g.prototype,"_skipFilter",2),m([f()],g.prototype,"_manageSkipsOpen",2),m([f()],g.prototype,"_controlsOpen",2),m([f()],g.prototype,"_houseViewOpen",2),m([f()],g.prototype,"_houseViewLoadFailed",2),m([f()],g.prototype,"_layout",2),m([f()],g.prototype,"_colorModalEvent",2),m([f()],g.prototype,"_colorModalColors",2),m([f()],g.prototype,"_colorModalPickerValue",2),m([f()],g.prototype,"_effectEvent",2),m([f()],g.prototype,"_customDraft",2),m([f()],g.prototype,"_customError",2),m([f()],g.prototype,"_customSaving",2),m([f()],g.prototype,"_customListOpen",2),m([f()],g.prototype,"_forceWhiteKelvin",2),m([f()],g.prototype,"_forceWhiteHold",2),m([f()],g.prototype,"_quickColorOverride",2),m([f()],g.prototype,"_clockText",2),m([f()],g.prototype,"_customizing",2),m([f()],g.prototype,"_movingLight",2),m([f()],g.prototype,"_expandedLights",2),g=m([L("chromacal-panel")],g);var O=class extends g{constructor(){super(),this.narrow=!0}setConfig(s){}get _isPanel(){return!1}get _canExpandLights(){return!1}get _usesSavedLayout(){return!1}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,I(this.hass).lights.length):1}getGridOptions(){return{rows:"auto",columns:12,min_columns:6}}render(){if(!this.hass)return p;F(R(this.hass.locale));let s=I(this.hass);return r`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(s)}</div>
      </ha-card>
    `}};O.styles=[...g.styles,k`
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
    `],O=m([L("chromacal-card")],O);var C=class extends O{constructor(){super(...arguments);this._config={type:"custom:chromacal-house-card"}}connectedCallback(){super.connectedCallback(),this._loadHouseView()}setConfig(e){if(e.view&&!["auto","2d","3d"].includes(e.view))throw new Error('"view" must be auto, 2d or 3d.');this._config=e}static getConfigForm(){let e={view:"What to show",still:"Keep the house still (can't be turned by touch)",show_lights:"Show each light and Force White under the house"};return{schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Whichever I picked last"},{value:"3d",label:"3D model"},{value:"2d",label:"2D picture"}]}}},{name:"still",selector:{boolean:{}}},{name:"show_lights",selector:{boolean:{}}}],computeLabel:t=>e[t.name]??t.name}}static getStubConfig(){return{view:"auto",show_lights:!0}}getCardSize(){return 6+(this._config.show_lights?super.getCardSize():0)}render(){if(!this.hass)return p;F(R(this.hass.locale));let e=I(this.hass),t=this._config.view;return r`
      <ha-card>
        ${this._houseViewLoadFailed?r`<p class="house-view-reload">
              ChromaCal was updated since this page loaded. Reload the page to see your house.
            </p>`:r`<chromacal-house-view
              display
              ?still=${this._config.still??!1}
              .view=${t==="2d"||t==="3d"?t:""}
              .hass=${this.hass}
              .model=${e.houseView}
              .lights=${e.lights}
            ></chromacal-house-view>`}
        ${this._config.show_lights?r`<div class="house-lights">${this._renderLightGrid(e)}</div>`:p}
      </ha-card>
    `}};C.styles=[...O.styles,k`
      ha-card {
        overflow: hidden;
      }

      .house-lights {
        container-type: inline-size;
        padding: 12px;
      }
    `],m([f()],C.prototype,"_config",2),C=m([L("chromacal-house-card")],C);window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights."});window.customCards.push({type:"chromacal-house-card",name:"ChromaCal House",description:"Your house in 2D or 3D, glowing in your lights' live colors."});export{O as ChromaCalCard,C as ChromaCalHouseCard,g as ChromaCalPanel};
