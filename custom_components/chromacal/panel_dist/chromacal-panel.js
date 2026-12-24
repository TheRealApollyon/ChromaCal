import{a as k,b as n,d as p,f as Y,g as D,h as N,i as x,k as S,l as X}from"./chunk-O6OF4ZQC.js";import{a as v}from"./chunk-JFKSI6I7.js";var J=k`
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
`,F=["native","daylight","twilight","scifi","mono"],Z={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},ee=k`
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
`;function oe(o){let[a,e]=o.split(":").map(Number);return a*60+e}function ne(o){return o>=960?o:o+1440}function te(o){return ne(Math.round(o*60))}function b(o){return ne(oe(o))}var ve=20,be=10,fe=1.25,xe=20,we=720,re=30;function C(o,a){let e=Math.round(a*60)%1440;if(e>=960)return e;let t=e+1440,r=o.scheduleEndTime!==null?b(o.scheduleEndTime):null;return r!==null&&t<r?t:e}var V=30;function ye(o){if(o.scheduleEndTime===null)return null;let a=b(o.scheduleEndTime);return o.verifyOffEnabled?a+V:a}function ie(o,a){let e=C(o,a),t=o.scheduleEndTime!==null?b(o.scheduleEndTime):null,r=ye(o);if(t!==null&&r!==null&&e>=r&&o.segments.length>0){let u=Math.min(...o.segments.map(h=>b(h.startTime)));return{startMin:u,spanMin:Math.max(t-u,re)}}let s=Math.max(r!==null?r+ve-e:we,re),c={startMin:e,spanMin:s},l=R(o)?.startTime??o.segments[0]?.startTime;if(l!==void 0){let u=b(l)-xe,h=(u-e)/s*100,f=be+fe*((u-e)/60);u>e&&h>f&&(c.breakMin=u,c.breakPct=f)}return c}function P(o,a){let e=a.startMin+a.spanMin,t;return a.breakMin!==void 0&&a.breakPct!==void 0?t=o<=a.breakMin?(o-a.startMin)/(a.breakMin-a.startMin)*a.breakPct:a.breakPct+(o-a.breakMin)/(e-a.breakMin)*(100-a.breakPct):t=(o-a.startMin)/a.spanMin*100,Math.max(0,Math.min(100,t))}function H(o,a,e){let t=P(b(o),e),r=P(b(a),e);return{leftPct:t,widthPct:Math.max(0,r-t)}}var U=!1;function W(o){let a=o?.time_format;if(a==="12")return!0;if(a==="24")return!1;let e=a==="system"?void 0:o?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function z(o){U=o}function q(){return U}function $(o){let a=/^(\d{1,2}):(\d{2})$/.exec(o);if(!U||!a)return o;let e=Number(a[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${a[2]} ${t}`}function E(o,a){return`${$(o)}\u2013${$(a)}`}function O(o){let a=Math.round(o*60)%1440,e=Math.floor(a/60),t=a%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function B(o,a){if(a===null)return null;let e=b(a)-o;if(e<=0)return null;let t=Math.floor(e/60),r=e%60;return t>0?`${t}h ${r}m`:`${r}m`}function K(o,a){let e=((oe(o)+a)%1440+1440)%1440,t=Math.floor(e/60),r=e%60;return`${String(t).padStart(2,"0")}:${String(r).padStart(2,"0")}`}function A(o){if(o<=0)return"0s";let a=Math.floor(o/60),e=o%60;return a>0?`${a}m${e>0?` ${e}s`:""}`:`${e}s`}function G(o){if(o.warmwhiteTime===null)return null;let a=o.warmwhiteTime;for(let e of o.segments)e.isCustom&&b(e.endTime)>b(a)&&(a=e.endTime);return a}function Q(o){let a=Math.min(Math.max(o,1e3),4e4)/100,e=a<=66?255:329.698727446*Math.pow(a-60,-.1332047592),t=a<=66?99.4708025861*Math.log(a)-161.1195681661:288.1221695283*Math.pow(a-60,-.0755148492),r=a>=66?255:a<=19?0:138.5177312231*Math.log(a-10)-305.0447927307,s=c=>Math.round(Math.min(Math.max(c,0),255)).toString(16).padStart(2,"0");return`#${s(e)}${s(t)}${s(r)}`.toUpperCase()}var $e=2700;function L(o){let a=o.warmwhiteKelvin??$e,e=o.warmwhiteBrightness??100,t=e<100?`Warm White (${a}K, ${e}%)`:`Warm White (${a}K)`;return{color:Q(a),label:t}}function ae(o){let a=G(o);return!o.warmwhiteEnabled||a===null||o.scheduleEndTime===null||b(a)>=b(o.scheduleEndTime)?null:{startTime:a,endTime:o.scheduleEndTime}}function se(o,a,e,t=9){let r=C(o,a),s=[],c=o.segments.reduce((d,w)=>!d||b(w.endTime)>b(d.endTime)?w:d,void 0);if(c){let d=b(c.endTime),w=o.scheduleEndTime!==null?b(o.scheduleEndTime):null;w!==null&&d<w?(s.push({label:"WARM",time:c.endTime,windowMinutes:d,emphasize:!1,priority:0}),s.push({label:"OFF",time:o.scheduleEndTime,windowMinutes:w,emphasize:!0,priority:0})):s.push({label:"OFF",time:c.endTime,windowMinutes:d,emphasize:!0,priority:0})}o.verifyOffEnabled&&o.scheduleEndTime!==null&&s.push({label:"CHECK",time:K(o.scheduleEndTime,V),windowMinutes:b(o.scheduleEndTime)+V,emphasize:!1,priority:2});let i=R(o);if(i){let d=b(i.startTime);d>r&&s.push({label:"FADE",time:i.startTime,windowMinutes:d,emphasize:!1,priority:2})}if(s.push({label:"NOW",time:O(a),windowMinutes:r,emphasize:!1,priority:1}),o.sunsetHour!==null){let d=te(o.sunsetHour);d>r&&s.push({label:"SUNSET",time:O(o.sunsetHour),windowMinutes:d,emphasize:!1,priority:2})}let l=o.segments[0];if(l){let d=b(l.startTime),w=o.sunsetHour!==null&&Math.abs(d-te(o.sunsetHour))<=1;d>r&&!w&&s.push({label:"COLORS",time:l.startTime,windowMinutes:d,emphasize:!1,priority:2})}let u=e.startMin+e.spanMin,f=s.filter(d=>d.windowMinutes>=e.startMin&&d.windowMinutes<=u).map(d=>({...d,leftPct:P(d.windowMinutes,e)})),m=[...f].sort((d,w)=>d.priority-w.priority||d.windowMinutes-w.windowMinutes),y=[[],[]],_=new Map,I=(d,w)=>y[d].every(ge=>Math.abs(w-ge)>=t);for(let d of m){let w=I(0,d.leftPct)?0:I(1,d.leftPct)?1:null;w!==null?(y[w].push(d.leftPct),_.set(d,{row:w,bare:!1})):_.set(d,d.priority===0?{row:1,bare:!1}:{row:0,bare:!0})}return f.sort((d,w)=>d.windowMinutes-w.windowMinutes).map(d=>({label:d.label,time:d.time,windowMinutes:d.windowMinutes,leftPct:d.leftPct,emphasize:d.emphasize,bare:_.get(d)?.bare??!1,row:_.get(d)?.row??0,align:d.leftPct<=2?"start":d.leftPct>=98?"end":"center"}))}function R(o){let a=o.segments[0];if(!a)return null;let e=b(a.startTime),t=null;if(o.sunsetFadeEnabled&&o.sunsetHour!==null&&o.sunsetFadeOffsetMin){let c=Math.round((o.sunsetHour-o.sunsetFadeOffsetMin/60)*60);t=Math.max(c,960)}else o.fadeIn&&(t=Math.max(e-o.fadeIn/60,960));if(t===null||t>=e)return null;let r=c=>{let i=(Math.round(c)%1440+1440)%1440;return`${String(Math.floor(i/60)).padStart(2,"0")}:${String(i%60).padStart(2,"0")}`},s=o.sunsetFadeEnabled?L(o).color:a.colors[0]??"#888";return{startTime:r(t),endTime:a.startTime,color:s}}var ce="chromacal-panel-theme-preset",le="chromacal-house-view-open",_e=5,ke={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},j=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],de=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],pe=0,ue=["January","February","March","April","May","June","July","August","September","October","November","December"],Me={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},Ee=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],he={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function me(o,a){let e=o.replace("#",""),t=parseInt(e,16),r=t>>16&255,s=t>>8&255,c=t&255;return`rgba(${r}, ${s}, ${c}, ${a})`}function Te(o){return`#${o.map(a=>Math.max(0,Math.min(255,Math.round(a))).toString(16).padStart(2,"0")).join("")}`}var g=class extends Y{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(le)==="1";this._houseViewLoadFailed=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText="";this._expandedLights=[]}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(ce);e&&F.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._isPanel&&(this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:q()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:q()})},1e3))}get _isPanel(){return!0}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}_timelineGapPct(e){let r=this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"] .timeline`)?.clientWidth??0;return r>0?Math.min(30,Math.max(2,64/r*100)):9}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){let t=e.target.value;this._themePreset=t,localStorage.setItem(ce,t),this._applyThemeAttribute()}_callService(e,t,r){r&&this.hass.callService(e,t,{entity_id:r})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;this._houseViewOpen=t,localStorage.setItem(le,t?"1":"0"),t&&this._loadHouseView()}_loadHouseView(){import("./house-view-SBWFCBM3.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let r=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:r}}_onForceWhiteHoldChange(e,t){let r=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:r}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??j[1].value,r=this._forceWhiteHold[e]??pe;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:r})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:r}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:r}),this._closeQuickColorOverride()}render(){if(!this.hass)return p;z(W(this.hass.locale));let e=S(this.hass);return n`
      <div class="root">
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
          <div class="header-right">
            ${this._isAdmin?n`<a
                  class="settings-link"
                  href="/config/integrations/integration/chromacal"
                  title="Manage lights, categories, and region in Settings"
                >
                  Manage Lights &amp; Categories
                </a>`:p}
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
              title="Emergency Mode -- broadcasts an alternating alert pattern until turned off"
            >
              Emergency Mode ${e.globals.emergencyOn?"(Active)":""}
            </button>
            <label class="theme-picker">
              <span class="visually-hidden">Panel theme</span>
              <select @change=${this._onThemeChange} .value=${this._themePreset}>
                ${F.map(t=>n`<option value=${t} ?selected=${t===this._themePreset}>
                    ${Z[t]}
                  </option>`)}
              </select>
            </label>
          </div>
        </header>

        <div class="page-grid ${this.narrow?"narrow":""}">
          <main class="main-col">
            ${this._renderGlanceStrip(e)}
            ${this._renderLightGrid(e)}

            ${this._renderNotes(e)}
            <section class="upcoming-section">
              <div class="upcoming-header">
                <h2>Upcoming Events</h2>
                ${this._isAdmin?n`<button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>`:p}
              </div>
              ${this._renderCustomEventList(e)}
              ${e.upcomingEvents.length===0?n`<p class="muted">No events in the next 45 days for your selected categories.</p>`:n`<div class="upcoming-list">
                    ${e.upcomingEvents.map(t=>this._renderUpcomingRow(t,e))}
                  </div>`}
              ${this._renderNotesOffer(e)}
            </section>

            <details
              class="collapsible-section house-view-section"
              ?open=${this._houseViewOpen}
              @toggle=${this._onHouseViewToggle}
            >
              <summary>House View</summary>
              ${this._houseViewOpen&&this._houseViewLoadFailed?n`<p class="house-view-reload">
                    ChromaCal was updated since this page loaded. Reload the page (Ctrl+Shift+R) to
                    open House View.
                  </p>`:p}
              ${this._houseViewOpen&&!this._houseViewLoadFailed?n`<chromacal-house-view
                    .hass=${this.hass}
                    .model=${e.houseView}
                    .lights=${e.lights}
                  ></chromacal-house-view>`:p}
            </details>
          </main>

          <aside class="side-col">
            <section class="skip-section">
              <h2>Tonight's Skips</h2>
              ${e.tonightSkips.length===0?n`<p class="muted">Nothing skipped tonight.</p>`:n`<div class="chip-row">
                    ${e.tonightSkips.map(t=>this._renderSkipChip(t))}
                  </div>`}
            </section>

            <details
              class="collapsible-section"
              ?open=${this._controlsOpen}
              @toggle=${t=>this._controlsOpen=t.target.open}
            >
              <summary>Controls</summary>
              <div class="controls-bar">
                <button
                  class="control-btn"
                  ?disabled=${!e.globals.saluteEntityId}
                  @click=${()=>this._pressButton(e.globals.saluteEntityId)}
                >
                  ${e.globals.saluteRunning?"Cancel Salute":"21 Gun Salute"}
                </button>
              </div>
            </details>

            ${this._isAdmin?n`<details
              class="collapsible-section"
              ?open=${this._manageSkipsOpen}
              @toggle=${t=>this._manageSkipsOpen=t.target.open}
            >
              <summary>Manage Skips (${e.permanentSkips.length} events)</summary>
              <input
                type="search"
                placeholder="Filter events..."
                .value=${this._skipFilter}
                @input=${t=>this._skipFilter=t.target.value}
              />
              <div class="chip-row">
                ${e.permanentSkips.filter(t=>t.eventName.toLowerCase().includes(this._skipFilter.toLowerCase())).map(t=>this._renderSkipChip(t))}
              </div>
            </details>`:p}
          </aside>
        </div>

        ${this._colorModalEvent?this._renderColorModal():p}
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
    `}_reportProblemUrl(){let e=new URLSearchParams({template:"bug_report.yml"}),t=this._panelVersion();t&&e.set("chromacal_version",t);let r=this.hass?.config?.version;return r&&e.set("ha_version",r),`https://github.com/TheRealApollyon/ChromaCal/issues/new?${e.toString()}`}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return n`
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
    `}_renderColorEditor(e,t,r,s){let c=(i,l)=>{let u=i+l;if(u<0||u>=e.length)return;let h=[...e];[h[i],h[u]]=[h[u],h[i]],r(h)};return n`
      <div class="modal-chip-row">
        ${e.length===0?n`<p class="muted">No colors -- add at least one below.</p>`:e.map((i,l)=>n`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${i}" title=${i}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===0}
                      @click=${()=>c(l,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>r(e.filter((u,h)=>h!==l))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${l===e.length-1}
                      @click=${()=>c(l,1)}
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
          @input=${i=>s(i.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=g.MAX_COLORS}
          @click=${()=>r([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,r=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:r,endMonth:t,endDay:r,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(r){this._customError=r?.message??String(r)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(i,l)=>`${ue[i-1].slice(0,3)} ${l}`,r=t(e.startMonth,e.startDay),s=t(e.endMonth,e.endDay),c=r===s?r:`${r} \u2013 ${s}`;return e.repeat==="once"?`${c}, ${e.year}`:`${c} \xB7 yearly`}_renderLightsBadge(e,t,r){if(e)return p;let s=t.map(i=>r.lights.find(l=>l.lightEntity===i)?.lightName??i),c=s.length===0?"No lights":s.length===1?s[0]:`${s.length} lights`;return n`<span class="up-badge custom-badge" title=${s.join(", ")}>${c}</span>`}_renderCustomEventList(e){let t=e.customEvents;return n`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${r=>this._customListOpen=r.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?n`<p class="muted">No custom events yet.</p>`:n`<div class="custom-list">
              ${t.map(r=>n`
                  <div class="custom-row ${r.expired?"expired":""}">
                    <span class="up-icon">${Me[r.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${r.name}</span>
                    <span class="custom-dates">${this._customDateSummary(r)}</span>
                    <span class="up-badge custom-badge">${he[r.mode]}</span>
                    ${this._renderLightsBadge(r.allLights,r.lights,e)}
                    <span class="up-chips">
                      ${r.colors.map(s=>n`<span class="up-chip" style="background:${s}"></span>`)}
                    </span>
                    ${this._isAdmin?n`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(r)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(r)}>
                            🗑
                          </button>`:p}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,r=(i,l)=>n`
      <select .value=${String(i)} @change=${u=>l(Number(u.target.value))}>
        ${ue.map((u,h)=>n`<option value=${h+1} ?selected=${h+1===i}>${u}</option>`)}
      </select>
    `,s=(i,l)=>n`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(i)}
        @input=${u=>l(Number(u.target.value))}
      />
    `,c=(i,l,u)=>n`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===i}
          @change=${()=>this._updateDraft({mode:i})}
        />
        <span><strong>${l}</strong><br /><span class="muted">${u}</span></span>
      </label>
    `;return n`
      <div class="modal-overlay" @click=${this._closeCustomModal}>
        <div class="modal-dialog custom-modal" @click=${i=>i.stopPropagation()}>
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
              @input=${i=>this._updateDraft({name:i.target.value})}
            />
          </div>

          <div class="ce-field">
            <label for="ce-type">Type</label>
            <select
              id="ce-type"
              .value=${t.eventType}
              @change=${i=>this._updateDraft({eventType:i.target.value})}
            >
              ${Ee.map(i=>n`<option value=${i.value} ?selected=${i.value===t.eventType}>${i.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${g.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,i=>this._updateDraft({colors:i}),i=>this._updateDraft({pickerValue:i}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${r(t.startMonth,i=>this._updateDraft({startMonth:i}))}
              ${s(t.startDay,i=>this._updateDraft({startDay:i}))}
              <span class="muted">to</span>
              ${r(t.endMonth,i=>this._updateDraft({endMonth:i,endTouched:!0}))}
              ${s(t.endDay,i=>this._updateDraft({endDay:i,endTouched:!0}))}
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
              ${t.repeat==="once"?n`<input
                    type="number"
                    class="ce-year"
                    min="2000"
                    max="2200"
                    .value=${String(t.year)}
                    @input=${i=>this._updateDraft({year:Number(i.target.value)})}
                  />`:p}
            </div>
          </div>

          <div class="ce-field">
            <label>Time</label>
            <div class="ce-inline">
              <span class="ce-time-lbl">Start</span>
              <select
                .value=${t.startTime===null?"sunset":"time"}
                @change=${i=>this._updateDraft({startTime:i.target.value==="sunset"?null:"19:00"})}
              >
                <option value="sunset" ?selected=${t.startTime===null}>At color start (sunset)</option>
                <option value="time" ?selected=${t.startTime!==null}>At a time</option>
              </select>
              ${t.startTime!==null?n`<input
                    type="time"
                    .value=${t.startTime}
                    @change=${i=>this._updateDraft({startTime:i.target.value||null})}
                  />`:p}
            </div>
            <div class="ce-inline">
              <span class="ce-time-lbl">End</span>
              <select
                .value=${t.endTime===null?"warm":"time"}
                @change=${i=>this._updateDraft({endTime:i.target.value==="warm"?null:"21:00"})}
              >
                <option value="warm" ?selected=${t.endTime===null}>At Warm White</option>
                <option value="time" ?selected=${t.endTime!==null}>At a time</option>
              </select>
              ${t.endTime!==null?n`<input
                    type="time"
                    .value=${t.endTime}
                    @change=${i=>this._updateDraft({endTime:i.target.value||null})}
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
                @change=${i=>this._updateDraft({allLights:i.target.checked})}
              />
              All lights
            </label>
            ${t.allLights?p:n`<div class="ce-light-list">
                  ${e.lights.map(i=>n`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(i.lightEntity)}
                        @change=${l=>{let u=l.target.checked,h=t.lights.filter(f=>f!==i.lightEntity);this._updateDraft({lights:u?[...h,i.lightEntity]:h})}}
                      />
                      ${i.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${c("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?n`<div class="ce-sub">
                  <span class="ce-time-lbl">Outside this event's time</span>
                  <select
                    .value=${t.overrideFill}
                    @change=${i=>this._updateDraft({overrideFill:i.target.value})}
                  >
                    <option value="warm" ?selected=${t.overrideFill==="warm"}>Warm white — nothing else runs tonight</option>
                    <option value="normal" ?selected=${t.overrideFill==="normal"}>
                      Normal schedule — tonight's events keep their usual times
                    </option>
                  </select>
                </div>`:p}
            ${c("with","Share the night","Your event runs in its time window; tonight's other events share the rest.")}
            ${c("fallback","Only on quiet nights","Runs only when nothing else is scheduled that night.")}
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
              @input=${i=>this._updateDraft({priority:Number(i.target.value)})}
            />
            <p class="ce-help">Only matters when two of your custom events overlap. 1 wins.</p>
          </div>

          ${this._customError?n`<div class="ce-error" role="alert">${this._customError}</div>`:p}

          <div class="modal-actions">
            ${t.id?n`<button
                  class="control-btn"
                  @click=${async()=>{await this._deleteCustomEvent({id:t.id,name:t.name})&&this._closeCustomModal()}}
                >
                  Delete
                </button>`:n`<span></span>`}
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
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderNotes(e){let{notes:t}=e;return!t.enabled||t.notes.length===0?p:n`
      <section class="notes-card" aria-label="On this day">
        <div class="notes-header">
          <h2>On This Day</h2>
          ${this._isAdmin?n`<button
                class="link-btn"
                @click=${()=>this._toggleSwitch(t.switchEntityId,!0)}
                title="Stop showing daily notes"
              >
                Hide notes
              </button>`:p}
        </div>
        ${t.notes.map(r=>n`<div class="note">
            <div class="note-event"><span aria-hidden="true">${r.icon}</span> ${r.event}</div>
            <p class="note-text">${r.text}</p>
          </div>`)}
      </section>
    `}_renderNotesOffer(e){let{notes:t}=e;return t.enabled||!t.switchEntityId||!this._isAdmin?p:n`<button
      class="link-btn notes-offer"
      @click=${()=>this._toggleSwitch(t.switchEntityId,!1)}
    >
      📖 Show a short note about each holiday
    </button>`}_renderUpcomingRow(e,t){let r=e.permanentSkip,s=e.tonightSkip,c=e.customId?t.customEvents.find(i=>i.id===e.customId)??null:null;return n`
      <div class="upcoming-row ${e.isToday?"today":""} ${r?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name">${e.name}</span>
        ${c?n`<span class="up-badge custom-badge">${he[c.mode]}</span>
              ${this._renderLightsBadge(c.allLights,c.lights,t)}`:n`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(i=>n`<span class="up-chip" style="background:${i}"></span>`)}
        </span>
        ${e.isToday&&!c&&!r?.isOn&&!s?.isOn?n`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear -- resume split":"Pick this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:p}
        ${this._isAdmin?c?n`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(c,!0)}
              title="Edit this event's colors"
            >
              🎨
            </button>`:n`<button
              class="up-action-btn ${e.overrideColors?"active":""}"
              @click=${()=>this._openColorModal(e)}
              title=${e.overrideColors?"Customized -- click to edit":"Customize colors for this event"}
            >
              🎨
            </button>`:p}
        ${s?n`<button
              class="up-action-btn ${s.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(s.entityId,s.isOn)}
              title=${s.isOn?"Skipped tonight -- click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:p}
        ${r&&(this._isAdmin||r.isOn)?n`<button
              class="up-action-btn ${r.isOn?"active":""}"
              ?disabled=${!this._isAdmin}
              @click=${()=>this._toggleSwitch(r.entityId,r.isOn)}
              title=${this._isAdmin?r.isOn?"Re-enable -- this event will run again":"Permanently skip this event":"Skipped permanently -- an admin can turn it back on"}
            >
              ${r.isOn?"\u2298":"\u25CB"}
            </button>`:p}
        ${c&&this._isAdmin?n`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(c)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(c)}>
                🗑
              </button>`:p}
      </div>
    `}_renderSkipChip(e){return n`
      <button
        class="chip ${e.isOn?"skipped":""}"
        @click=${()=>this._toggleSwitch(e.entityId,e.isOn)}
        title=${e.isOn?"Skipped -- click to restore":"Click to skip"}
      >
        ${e.eventName}
      </button>
    `}_orbColor(e){let t=this.hass?.states[e.lightEntity],r=t?.state==="on";if(r){let i=X(this.hass,e.lightEntity).map(h=>this.hass?.states[h]).find(h=>h?.state==="on")??t,l=i.attributes.rgb_color;if(Array.isArray(l)&&l.length===3)return{color:Te(l),isOn:r};let u=i.attributes.color_temp_kelvin;if(u!=null)return{color:Q(u),isOn:r}}let s=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return{color:e.currentColors[s??0],isOn:r}}_splitColors(e){if(e.overrideSource||e.activeColorEvent!==e.currentEventName)return[];let t=e.activeColorIndexes.map(r=>e.currentColors[r]).filter(Boolean);return t.length>1?t:[]}_renderOrb(e,t){let{color:r,isOn:s}=this._orbColor(e),c=s?this._splitColors(e):[],i=c.map((f,m)=>`${f} ${m*360/c.length}deg ${(m+1)*360/c.length}deg`).join(", "),l=c.length?`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, transparent 45%, rgba(0,0,0,.4) 100%), conic-gradient(${i})`:`radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${r} 45%, rgba(0,0,0,.5) 100%)`,u=s&&!e.overrideSource&&e.currentColors.length>=_e,h=r?`background: ${l}; box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${me(r,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${me(r,.208)};`:"";return n`<div
      class="orb ${t} ${u?"spinning":""} ${s?"":"idle"}"
      style=${h}
      title=${s?"What this light is showing now":"Light is off -- showing tonight's color"}
    ></div>`}_renderLightGrid(e){return e.lights.length===0?n`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`:n`<section class="light-grid ${this.narrow?"narrow":""}">
      ${e.lights.map(t=>this._renderLightCard(t))}
    </section>`}_renderCompactContent(e){return n`
      ${this._renderOrb(e,"compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${e.lightName}</span>
        <span class="event-name-headline compact">${e.currentEventName??"\u2014"}</span>
      </div>
    `}_renderGlanceStrip(e){if(this.narrow||e.lights.length<2)return p;let t=e.lights.length-1;return n`<nav class="glance-strip" aria-label="Lights at a glance">
      ${e.lights.map((r,s)=>n`<div class="glance-row">
          <button
            class="light-card compact glance-target"
            title="Jump to ${r.lightName}"
            @click=${()=>this._scrollToLight(r.lightEntity)}
          >
            ${this._renderCompactContent(r)}
          </button>
          ${this._isAdmin?this._renderGlanceMove(r,s,t):p}
        </div>`)}
    </nav>`}_renderGlanceMove(e,t,r){return n`<div class="glance-move">
            <button
              class="glance-arrow"
              ?disabled=${t===0}
              title="Move ${e.lightName} up"
              aria-label="Move ${e.lightName} up"
              @click=${()=>this._moveLight(e.lightEntity,"up")}
            >
              ▲
            </button>
            <button
              class="glance-arrow"
              ?disabled=${t===r}
              title="Move ${e.lightName} down"
              aria-label="Move ${e.lightName} down"
              @click=${()=>this._moveLight(e.lightEntity,"down")}
            >
              ▼
            </button>
          </div>`}_scrollToLight(e){this.shadowRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"]`)?.scrollIntoView({behavior:"smooth",block:"start"})}_moveLight(e,t){this.hass.callService("chromacal","move_light",{light_entity:e,direction:t})}get _canExpandLights(){return!0}_toggleExpanded(e){this._expandedLights=this._expandedLights.includes(e)?this._expandedLights.filter(t=>t!==e):[...this._expandedLights,e]}_renderLightCard(e){let t=this.narrow&&this._canExpandLights,r=t&&this._expandedLights.includes(e.lightEntity);if(this.narrow&&!r)return n`<div class="light-card compact" data-light-entity=${e.lightEntity}>
        ${t?n`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ${this._renderCompactContent(e)}<span class="compact-chevron">▾</span>
            </button>`:this._renderCompactContent(e)}
        ${e.forceWhiteEntityId?e.overrideSource==="force_white"?n`<button class="force-white-btn active" @click=${()=>this._resumeLight(e.lightEntity)}>
                Stop White
              </button>`:n`<button class="force-white-btn" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
                Force White
              </button>`:p}
      </div>`;let s=new Date().getHours()+new Date().getMinutes()/60,c=ie(e,s),i=se(e,s,c,this._timelineGapPct(e.lightEntity)),l=i.some(m=>m.row===1&&!m.bare),u=R(e),h=ae(e),f=C(e,s);return n`
      <div class="light-card" data-light-entity=${e.lightEntity}>
        ${r?n`<button
              class="compact-close"
              aria-expanded="true"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ▴ Show less
            </button>`:p}
        <div class="card-top">
          ${this._renderOrb(e,"full")}
          <div class="card-info">
            <span class="light-name-eyebrow">${e.lightName}</span>
            <span class="event-name-headline">${e.currentEventName??"No active event"}</span>
            ${e.currentStart&&e.currentEnd?n`<span class="event-time-range"
                  >${E(e.currentStart,e.currentEnd)}</span
                >`:p}
          </div>
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?n`<div class="timeline-wrapper ${l?"two-rows":""}">
              <div class="timeline">
                ${u?(()=>{let{leftPct:m,widthPct:y}=H(u.startTime,u.endTime,c);return y>0?n`<div
                            class="timeline-seg fade-in"
                            style="left:${m}%; width:${y}%; background:linear-gradient(to right, transparent, ${u.color})"
                            title="Fading in (${E(u.startTime,u.endTime)})"
                          ></div>`:p})():p}
                ${h?(()=>{let{leftPct:m,widthPct:y}=H(h.startTime,h.endTime,c),_=f>=b(h.startTime)&&f<b(h.endTime);return n`<div
                        class="timeline-seg warm ${_?"current":""}"
                        style="left:${m}%; width:${y}%; background:${L(e).color}"
                        title="${L(e).label} (${E(h.startTime,h.endTime)})"
                      ></div>`})():p}
                ${e.segments.map(m=>{let{leftPct:y,widthPct:_}=H(m.startTime,m.endTime,c),I=m.name===e.currentEventName;return n`<div
                    class="timeline-seg ${I?"current":""}"
                    style="left:${y}%; width:${_}%; background:${m.colors[0]??"var(--cc-s2)"}"
                    title="${m.name} (${E(m.startTime,m.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${i.map(m=>n`
                    <div
                      class="tl-mark ${m.align} ${m.label==="NOW"?"now":""} ${m.row===1?"row1":""}"
                      style="left:${m.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${m.bare?p:n`<span class="tl-mark-lbl ${m.emphasize?"hl":""}"
                              >${m.label}</span
                            ><span class="tl-mark-lbl ${m.emphasize?"hl":""}">${$(m.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?n`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >◂ ${A(e.fadeOut)} dim out</span
                  >
                </div>`:p}`:p}
        ${this._renderScheduleList(e,s)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentColors.length===0)return p;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndexes:[];return n`
      <div class="color-breakdown">
        ${e.currentColors.map((r,s)=>{let c=t.includes(s),i=parseInt(r.replace("#",""),16),l=`${i>>16&255}, ${i>>8&255}, ${i&255}`;return n`<div class="cb-row ${c?"on":""}">
            <span class="cb-swatch" style="background:${r}"></span>
            <span class="cb-hex">${r.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${l})</span>
            <span class="cb-state">${c?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",r=e.overrideSource==="color_override",s=e.overrideSource==="force_white",c=this._forceWhiteKelvin[e.lightEntity]??j[1].value,i=this._forceWhiteHold[e.lightEntity]??pe;return n`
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
            class="qc-btn qc-btn-force-white ${s?"active":""}"
            @click=${()=>s?this._resumeLight(e.lightEntity):this._fireForceWhiteCustom(e.lightEntity)}
          >
            <span class="qc-icon">${s?"\u23F9\uFE0F":"\u{1F4A1}"}</span>
            <span>${s?"Stop White":"Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteKelvinChange(e.lightEntity,l)}
              .value=${String(c)}
            >
              ${j.map(l=>n`<option value=${l.value} ?selected=${l.value===c}>${l.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${l=>l.stopPropagation()}
              @change=${l=>this._onForceWhiteHoldChange(e.lightEntity,l)}
              .value=${String(i)}
            >
              ${de.map(l=>n`<option value=${l.value} ?selected=${l.value===i}>Hold: ${l.label}</option>`)}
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
    `}_renderQuickColorOverrideModal(){let e=this._quickColorOverride;return n`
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
              ${de.map(t=>n`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let r=C(e,t),s=(f,m)=>({kind:"point",label:f,time:$(m),done:r>=b(m)}),c=[];e.sunsetHour!==null&&c.push(s("Lights On",O(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&c.push(s("HA Fade-In Starts",O(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let i=e.segments[0];i&&c.push(s("ChromaCal Colors Fire",i.startTime)),e.fadeIn!==null&&c.push({kind:"feature",label:"Color Fade-In",value:A(e.fadeIn),isOn:e.fadeIn>0});for(let f of e.segments){let m=b(f.startTime),y=b(f.endTime);c.push({kind:"segment",label:f.name,time:E(f.startTime,f.endTime),done:r>=y,active:r>=m&&r<y,color:f.colors[0]??null})}let l=G(e);e.warmwhiteEnabled&&l!==null&&c.push(s("Warm White",l)),c.push({kind:"feature",label:L(e).label,value:e.warmwhiteTime!==null?$(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&c.push({kind:"feature",label:"Dim Out",value:A(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&c.push(s("Lights Off",e.scheduleEndTime)),c.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?$(K(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let u=e.warmwhiteEnabled?B(r,l):null,h=B(r,e.scheduleEndTime);return n`
      <div class="schedule-list">
        ${e.overrideSource?n`<div class="schedule-override-banner">
              ${ke[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:p}
        ${u||h?n`<div class="schedule-countdowns">
              ${u?n`<span>${u} until ${$(l)}</span>`:p}
              ${h?n`<span>${h} until ${$(e.scheduleEndTime)}</span>`:p}
            </div>`:p}
        ${c.map(f=>this._renderScheduleRow(f))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return n`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,r=e.done?"\u2705":t?"\u25B6":"\u25CB";return n`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${r}</span>
      ${e.kind==="segment"&&e.color?n`<span class="sched-row-swatch" style="background:${e.color}"></span>`:p}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?n`<span class="sched-now">◀ NOW</span>`:p}
    </div>`}};g.MAX_COLORS=6,g.styles=[J,ee,k`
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

      header {
        display: flex;
        align-items: center;
        /* Right-aligned, not space-between -- the old <h1>ChromaCal</h1>
           that used to occupy the other flex slot moved into .hero above;
           the toolbar itself is unchanged, still exactly where it was. */
        justify-content: flex-end;
        margin-bottom: 16px;
      }

      .header-right {
        display: flex;
        flex-wrap: wrap; /* on a phone, buttons wrap instead of running off screen */
        justify-content: flex-end;
        align-items: center;
        gap: 10px;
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

      /* ── Glance strip ── */
      .glance-strip {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 10px;
        margin-bottom: 18px;
      }

      .glance-row {
        display: flex;
        align-items: stretch;
        gap: 4px;
      }

      button.glance-target {
        flex: 1;
        min-width: 0;
        font: inherit;
        color: inherit;
        text-align: left;
        cursor: pointer;
      }

      button.glance-target:hover {
        border-color: var(--cc-accent);
      }

      .glance-move {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .glance-arrow {
        flex: 1;
        width: 28px;
        font-size: 10px;
        color: var(--cc-muted);
        background: var(--cc-s1);
        border: 1px solid var(--cc-border);
        border-radius: 6px;
        cursor: pointer;
      }

      .glance-arrow:hover:not(:disabled) {
        color: var(--cc-text);
        border-color: var(--cc-accent);
      }

      .glance-arrow:disabled {
        opacity: 0.35;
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

      .light-card.compact .force-white-btn {
        align-self: center;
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
        margin-top: 6px;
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
    `],v([N({attribute:!1})],g.prototype,"hass",2),v([N({type:Boolean})],g.prototype,"narrow",2),v([N({attribute:!1})],g.prototype,"panel",2),v([x()],g.prototype,"_themePreset",2),v([x()],g.prototype,"_skipFilter",2),v([x()],g.prototype,"_manageSkipsOpen",2),v([x()],g.prototype,"_controlsOpen",2),v([x()],g.prototype,"_houseViewOpen",2),v([x()],g.prototype,"_houseViewLoadFailed",2),v([x()],g.prototype,"_colorModalEvent",2),v([x()],g.prototype,"_colorModalColors",2),v([x()],g.prototype,"_colorModalPickerValue",2),v([x()],g.prototype,"_customDraft",2),v([x()],g.prototype,"_customError",2),v([x()],g.prototype,"_customSaving",2),v([x()],g.prototype,"_customListOpen",2),v([x()],g.prototype,"_forceWhiteKelvin",2),v([x()],g.prototype,"_forceWhiteHold",2),v([x()],g.prototype,"_quickColorOverride",2),v([x()],g.prototype,"_clockText",2),v([x()],g.prototype,"_expandedLights",2),g=v([D("chromacal-panel")],g);var M=class extends g{constructor(){super(),this.narrow=!0}setConfig(a){}get _isPanel(){return!1}get _canExpandLights(){return!1}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,S(this.hass).lights.length):1}getGridOptions(){return{rows:"auto",columns:12,min_columns:6}}render(){if(!this.hass)return p;z(W(this.hass.locale));let a=S(this.hass);return n`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(a)}</div>
      </ha-card>
    `}};M.styles=[...g.styles,k`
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
    `],M=v([D("chromacal-card")],M);var T=class extends M{constructor(){super(...arguments);this._config={type:"custom:chromacal-house-card"}}connectedCallback(){super.connectedCallback(),this._loadHouseView()}setConfig(e){if(e.view&&!["auto","2d","3d"].includes(e.view))throw new Error('"view" must be auto, 2d or 3d.');this._config=e}static getConfigForm(){let e={view:"What to show",still:"Keep the house still (can't be turned by touch)",show_lights:"Show each light and Force White under the house"};return{schema:[{name:"view",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Whichever I picked last"},{value:"3d",label:"3D model"},{value:"2d",label:"2D picture"}]}}},{name:"still",selector:{boolean:{}}},{name:"show_lights",selector:{boolean:{}}}],computeLabel:t=>e[t.name]??t.name}}static getStubConfig(){return{view:"auto",show_lights:!0}}getCardSize(){return 6+(this._config.show_lights?super.getCardSize():0)}render(){if(!this.hass)return p;z(W(this.hass.locale));let e=S(this.hass),t=this._config.view;return n`
      <ha-card>
        ${this._houseViewLoadFailed?n`<p class="house-view-reload">
              ChromaCal was updated since this page loaded. Reload the page to see your house.
            </p>`:n`<chromacal-house-view
              display
              ?still=${this._config.still??!1}
              .view=${t==="2d"||t==="3d"?t:""}
              .hass=${this.hass}
              .model=${e.houseView}
              .lights=${e.lights}
            ></chromacal-house-view>`}
        ${this._config.show_lights?n`<div class="house-lights">${this._renderLightGrid(e)}</div>`:p}
      </ha-card>
    `}};T.styles=[...M.styles,k`
      ha-card {
        overflow: hidden;
      }

      .house-lights {
        container-type: inline-size;
        padding: 12px;
      }
    `],v([x()],T.prototype,"_config",2),T=v([D("chromacal-house-card")],T);window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights."});window.customCards.push({type:"chromacal-house-card",name:"ChromaCal House",description:"Your house in 2D or 3D, glowing in your lights' live colors."});export{M as ChromaCalCard,T as ChromaCalHouseCard,g as ChromaCalPanel};
