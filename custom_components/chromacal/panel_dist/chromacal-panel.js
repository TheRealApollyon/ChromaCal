import{a as O,b as o,c as u,d as Y,e as A,f as D,g as w}from"./chunk-5VH4SVWE.js";import{a as b}from"./chunk-JFKSI6I7.js";function we(s){return{name:s.name,eventType:s.event_type,colors:s.colors,icon:s.icon,startTime:s.start_time,endTime:s.end_time,isCustom:!!s.is_custom}}function _e(s){return Object.values(s.entities).filter(c=>c.platform==="chromacal").map(c=>c.entity_id)}function $e(s){return s.split(".",1)[0]}function C(s){let c=_e(s),e={saluteEntityId:null,saluteRunning:!1,catchUpEntityId:null,stopEntityId:null,emergencyEntityId:null,emergencyOn:!1},t=new Map,n=new Map,d=new Map,l=new Map,i=[],a=[],h=null,g=null;for(let r of c){let $=s.states[r];if(!$)continue;let x=$.attributes,v=$e(r);if(v==="button"){let k=x.role;k==="salute"?(e.saluteEntityId=r,e.saluteRunning=!!x.running):k==="catch_up_sync"?e.catchUpEntityId=r:k==="stop"?e.stopEntityId=r:k==="force_white"&&typeof x.light_entity=="string"?n.set(x.light_entity,r):k==="turn_off_now"&&typeof x.light_entity=="string"?d.set(x.light_entity,r):k==="test_tonight"&&typeof x.light_entity=="string"&&l.set(x.light_entity,r);continue}if(v==="switch"){let k=x.role;if(k==="emergency_mode")e.emergencyEntityId=r,e.emergencyOn=$.state==="on";else if(k==="skip"&&typeof x.event_name=="string"){let X={entityId:r,eventName:x.event_name,isOn:$.state==="on"};x.scope==="tonight"?i.push(X):a.push(X)}continue}v==="sensor"&&(x.role==="upcoming_events"?h=r:x.role==="house_view"?g=r:typeof x.light_entity=="string"&&t.set(x.light_entity,r))}let f=[];for(let[r,$]of t){let x=s.states[$],v=x?.attributes??{},k=v.light_name??r;f.push({lightEntity:r,lightName:k,scheduleEntityId:$,forceWhiteEntityId:n.get(r)??null,turnOffNowEntityId:d.get(r)??null,testTonightEntityId:l.get(r)??null,currentEventName:x?.state||null,currentEventType:v.event_type??null,currentColors:v.colors??[],activeColorEvent:v.active_color_event??null,activeColorIndex:v.active_color_index??null,position:v.position??null,currentIcon:v.icon??null,currentStart:v.start_time??null,currentEnd:v.end_time??null,segments:(v.segments??[]).map(we),sunsetHour:v.sunset_hour??null,scheduleEndTime:v.schedule_end_time??null,fadeIn:v.fade_in??null,fadeOut:v.fade_out??null,warmwhiteTime:v.warmwhite_time??null,warmwhiteEnabled:v.warmwhite_enabled??!1,verifyEnabled:v.verify_enabled??!1,verifyOffEnabled:v.verify_off_enabled??!1,sunsetFadeEnabled:v.sunset_fade_enabled??!1,sunsetFadeOffsetMin:v.sunset_fade_offset_min??null,overrideSource:v.override_source??null,verifyResult:v.verify_result??null,verifyCheckedAt:v.verify_checked_at??null,verifyAttemptsUsed:v.verify_attempts_used??null})}f.sort((r,$)=>(r.position??Number.MAX_SAFE_INTEGER)-($.position??Number.MAX_SAFE_INTEGER)||r.lightName.localeCompare($.lightName)),i.sort((r,$)=>r.eventName.localeCompare($.eventName)),a.sort((r,$)=>r.eventName.localeCompare($.eventName));let E=new Map(a.map(r=>[r.eventName,r])),T=new Map(i.map(r=>[r.eventName,r])),p=h?s.states[h]?.attributes:void 0,_=p?.events??[],H=p?.tonight_pick??null,be=p?.color_overrides??{},fe=_.map(r=>({date:r.date,name:r.name,category:r.category,eventType:r.event_type,icon:r.icon,colors:r.colors,isToday:r.is_today,isPersonalRange:r.is_personal_range,permanentSkip:E.get(r.name)??null,tonightSkip:r.is_today?T.get(r.name)??null:null,isPicked:r.is_today&&H===r.name,overrideColors:be[r.name]??null,customId:r.custom_id??null,mode:r.mode??null,allLights:r.all_lights??!0,lights:r.lights??[]})),ye=(p?.custom_events??[]).map(r=>({id:r.id,name:r.name,colors:r.colors,eventType:r.event_type,mode:r.mode,overrideFill:r.override_fill,priority:r.priority,repeat:r.repeat,startMonth:r.start_month,startDay:r.start_day,endMonth:r.end_month,endDay:r.end_day,year:r.year,startTime:r.start_time,endTime:r.end_time,allLights:r.all_lights,lights:r.lights,expired:r.expired})),W=g?s.states[g]?.attributes:void 0,xe={mode:W?.mode??"2d",path:W?.path??"",markers:(W?.markers??[]).map(r=>({id:r.id,mode:r.mode,x:r.x,y:r.y,z:r.z,lightEntity:r.light_entity,size:typeof r.size=="number"&&r.size>0?r.size:1,part:typeof r.part=="string"?r.part:null}))};return{globals:e,lights:f,tonightSkips:i,permanentSkips:a,upcomingEvents:fe,customEvents:ye,houseView:xe}}var J=O`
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
`,z=["native","daylight","twilight","scifi","mono"],Z={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},ee=O`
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
`;function ie(s){let[c,e]=s.split(":").map(Number);return c*60+e}function re(s){return s>=960?s:s+1440}function S(s){return re(Math.round(s*60))}function y(s){return re(ie(s))}var ke=90,te=720,ne=30;function oe(s){let c=S(s);return c>=1920?c-1440:c}function se(s,c){let e=oe(c),t=s.scheduleEndTime!==null?y(s.scheduleEndTime):null;if(t!==null&&e>=t&&s.segments.length>0){let l=Math.min(...s.segments.map(i=>y(i.startTime)));return{startMin:l,spanMin:Math.max(t-l,ne)}}let n=t??e+te,d=Math.min(n+ke-e,te);return{startMin:e,spanMin:Math.max(d,ne)}}function V(s,c){return Math.max(0,Math.min(100,(s-c.startMin)/c.spanMin*100))}function F(s,c,e){let t=V(y(s),e),n=V(y(c),e);return{leftPct:t,widthPct:Math.max(0,n-t)}}var P=!1;function U(s){let c=s?.time_format;if(c==="12")return!0;if(c==="24")return!1;let e=c==="system"?void 0:s?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function q(s){P=s}function B(){return P}function M(s){let c=/^(\d{1,2}):(\d{2})$/.exec(s);if(!P||!c)return s;let e=Number(c[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${c[2]} ${t}`}function L(s,c){return`${M(s)}\u2013${M(c)}`}function I(s){let c=Math.round(s*60)%1440,e=Math.floor(c/60),t=c%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function G(s,c){if(c===null)return null;let e=y(c)-S(s);if(e<=0)return null;let t=Math.floor(e/60),n=e%60;return t>0?`${t}h ${n}m`:`${n}m`}function ae(s,c){let e=((ie(s)+c)%1440+1440)%1440,t=Math.floor(e/60),n=e%60;return`${String(t).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function N(s){if(s<=0)return"0s";let c=Math.floor(s/60),e=s%60;return c>0?`${c}m${e>0?` ${e}s`:""}`:`${e}s`}function K(s){if(s.warmwhiteTime===null)return null;let c=s.warmwhiteTime;for(let e of s.segments)e.isCustom&&y(e.endTime)>y(c)&&(c=e.endTime);return c}var Q={color:"#FFD1A3",label:"Warm White (4000K)"};function le(s){let c=K(s);return!s.warmwhiteEnabled||c===null||s.scheduleEndTime===null||y(c)>=y(s.scheduleEndTime)?null:{startTime:c,endTime:s.scheduleEndTime}}function ce(s,c,e){let t=oe(c),n=[],d=s.segments.reduce((p,_)=>!p||y(_.endTime)>y(p.endTime)?_:p,void 0);if(d){let p=y(d.endTime),_=s.scheduleEndTime!==null?y(s.scheduleEndTime):null;_!==null&&p<_?(n.push({label:"WARM",time:d.endTime,windowMinutes:p,emphasize:!1,priority:0}),n.push({label:"OFF",time:s.scheduleEndTime,windowMinutes:_,emphasize:!0,priority:0})):n.push({label:"OFF",time:d.endTime,windowMinutes:p,emphasize:!0,priority:0})}if(n.push({label:"NOW",time:I(c),windowMinutes:t,emphasize:!1,priority:1}),s.sunsetHour!==null){let p=S(s.sunsetHour);p>t&&n.push({label:"SUNSET",time:I(s.sunsetHour),windowMinutes:p,emphasize:!1,priority:2})}let l=s.segments[0];if(l){let p=y(l.startTime);p>t&&n.push({label:"COLORS",time:l.startTime,windowMinutes:p,emphasize:!1,priority:2})}let i=e.startMin+e.spanMin,a=n.filter(p=>p.windowMinutes>=e.startMin&&p.windowMinutes<=i),h=9,g=a.map(p=>({...p,leftPct:V(p.windowMinutes,e)})),f=[...g].sort((p,_)=>p.priority-_.priority||p.windowMinutes-_.windowMinutes),E=[],T=new Map;for(let p of f){let _=p.priority>0&&E.some(H=>Math.abs(p.leftPct-H)<h);T.set(p,_),_||E.push(p.leftPct)}return g.sort((p,_)=>p.windowMinutes-_.windowMinutes).map(p=>({label:p.label,time:p.time,windowMinutes:p.windowMinutes,leftPct:p.leftPct,emphasize:p.emphasize,bare:T.get(p)??!1,align:p.leftPct<=2?"start":p.leftPct>=98?"end":"center"}))}var de="chromacal-panel-theme-preset",pe="chromacal-house-view-open",Ee=5,Me={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},j=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],ue=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],me=30,he=["January","February","March","April","May","June","July","August","September","October","November","December"],Te={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},Se=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],ge={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function ve(s,c){let e=s.replace("#",""),t=parseInt(e,16),n=t>>16&255,d=t>>8&255,l=t&255;return`rgba(${n}, ${d}, ${l}, ${c})`}var m=class extends Y{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(pe)==="1";this._houseViewLoadFailed=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText=""}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(de);e&&z.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:B()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:B()})},1e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){let t=e.target.value;this._themePreset=t,localStorage.setItem(de,t),this._applyThemeAttribute()}_callService(e,t,n){n&&this.hass.callService(e,t,{entity_id:n})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;this._houseViewOpen=t,localStorage.setItem(pe,t?"1":"0"),t&&this._loadHouseView()}_loadHouseView(){import("./house-view-ISWVJSAU.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let n=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:n}}_onForceWhiteHoldChange(e,t){let n=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:n}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??j[1].value,n=this._forceWhiteHold[e]??me;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:n})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:n}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:n}),this._closeQuickColorOverride()}render(){if(!this.hass)return u;q(U(this.hass.locale));let e=C(this.hass);return o`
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
            ${this._isAdmin?o`<a
                  class="settings-link"
                  href="/config/integrations/integration/chromacal"
                  title="Manage lights, categories, and region in Settings"
                >
                  Manage Lights &amp; Categories
                </a>`:u}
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
                ${z.map(t=>o`<option value=${t} ?selected=${t===this._themePreset}>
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

            <section class="upcoming-section">
              <div class="upcoming-header">
                <h2>Upcoming Events</h2>
                ${this._isAdmin?o`<button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>`:u}
              </div>
              ${this._renderCustomEventList(e)}
              ${e.upcomingEvents.length===0?o`<p class="muted">No events in the next 45 days for your selected categories.</p>`:o`<div class="upcoming-list">
                    ${e.upcomingEvents.map(t=>this._renderUpcomingRow(t,e))}
                  </div>`}
            </section>

            <details
              class="collapsible-section house-view-section"
              ?open=${this._houseViewOpen}
              @toggle=${this._onHouseViewToggle}
            >
              <summary>House View</summary>
              ${this._houseViewOpen&&this._houseViewLoadFailed?o`<p class="house-view-reload">
                    ChromaCal was updated since this page loaded. Reload the page (Ctrl+Shift+R) to
                    open House View.
                  </p>`:u}
              ${this._houseViewOpen&&!this._houseViewLoadFailed?o`<chromacal-house-view
                    .hass=${this.hass}
                    .model=${e.houseView}
                    .lights=${e.lights}
                  ></chromacal-house-view>`:u}
            </details>
          </main>

          <aside class="side-col">
            <section class="skip-section">
              <h2>Tonight's Skips</h2>
              ${e.tonightSkips.length===0?o`<p class="muted">Nothing skipped tonight.</p>`:o`<div class="chip-row">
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

            <details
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
            </details>
          </aside>
        </div>

        ${this._colorModalEvent?this._renderColorModal():u}
        ${this._quickColorOverride?this._renderQuickColorOverrideModal():u}
        ${this._customDraft?this._renderCustomModal(e):u}

        <footer>
          <strong>Honor your heritage. Light your home.</strong> ·
          ChromaCal <span>v${this._panelVersion()}</span> ·
          <a href="https://github.com/TheRealApollyon/chromacal" target="_blank" rel="noopener">GitHub</a> ·
          <span>${this._clockText}</span>
        </footer>
      </div>
    `}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return o`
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
    `}_renderColorEditor(e,t,n,d){let l=(i,a)=>{let h=i+a;if(h<0||h>=e.length)return;let g=[...e];[g[i],g[h]]=[g[h],g[i]],n(g)};return o`
      <div class="modal-chip-row">
        ${e.length===0?o`<p class="muted">No colors -- add at least one below.</p>`:e.map((i,a)=>o`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${i}" title=${i}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${a===0}
                      @click=${()=>l(a,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>n(e.filter((h,g)=>g!==a))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${a===e.length-1}
                      @click=${()=>l(a,1)}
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
          @input=${i=>d(i.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=m.MAX_COLORS}
          @click=${()=>n([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,n=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:n,endMonth:t,endDay:n,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(n){this._customError=n?.message??String(n)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(i,a)=>`${he[i-1].slice(0,3)} ${a}`,n=t(e.startMonth,e.startDay),d=t(e.endMonth,e.endDay),l=n===d?n:`${n} \u2013 ${d}`;return e.repeat==="once"?`${l}, ${e.year}`:`${l} \xB7 yearly`}_renderLightsBadge(e,t,n){if(e)return u;let d=t.map(i=>n.lights.find(a=>a.lightEntity===i)?.lightName??i),l=d.length===0?"No lights":d.length===1?d[0]:`${d.length} lights`;return o`<span class="up-badge custom-badge" title=${d.join(", ")}>${l}</span>`}_renderCustomEventList(e){let t=e.customEvents;return o`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${n=>this._customListOpen=n.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?o`<p class="muted">No custom events yet.</p>`:o`<div class="custom-list">
              ${t.map(n=>o`
                  <div class="custom-row ${n.expired?"expired":""}">
                    <span class="up-icon">${Te[n.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${n.name}</span>
                    <span class="custom-dates">${this._customDateSummary(n)}</span>
                    <span class="up-badge custom-badge">${ge[n.mode]}</span>
                    ${this._renderLightsBadge(n.allLights,n.lights,e)}
                    <span class="up-chips">
                      ${n.colors.map(d=>o`<span class="up-chip" style="background:${d}"></span>`)}
                    </span>
                    ${this._isAdmin?o`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(n)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(n)}>
                            🗑
                          </button>`:u}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,n=(i,a)=>o`
      <select .value=${String(i)} @change=${h=>a(Number(h.target.value))}>
        ${he.map((h,g)=>o`<option value=${g+1} ?selected=${g+1===i}>${h}</option>`)}
      </select>
    `,d=(i,a)=>o`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(i)}
        @input=${h=>a(Number(h.target.value))}
      />
    `,l=(i,a,h)=>o`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===i}
          @change=${()=>this._updateDraft({mode:i})}
        />
        <span><strong>${a}</strong><br /><span class="muted">${h}</span></span>
      </label>
    `;return o`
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
              ${Se.map(i=>o`<option value=${i.value} ?selected=${i.value===t.eventType}>${i.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${m.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,i=>this._updateDraft({colors:i}),i=>this._updateDraft({pickerValue:i}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${n(t.startMonth,i=>this._updateDraft({startMonth:i}))}
              ${d(t.startDay,i=>this._updateDraft({startDay:i}))}
              <span class="muted">to</span>
              ${n(t.endMonth,i=>this._updateDraft({endMonth:i,endTouched:!0}))}
              ${d(t.endDay,i=>this._updateDraft({endDay:i,endTouched:!0}))}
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
              ${t.repeat==="once"?o`<input
                    type="number"
                    class="ce-year"
                    min="2000"
                    max="2200"
                    .value=${String(t.year)}
                    @input=${i=>this._updateDraft({year:Number(i.target.value)})}
                  />`:u}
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
              ${t.startTime!==null?o`<input
                    type="time"
                    .value=${t.startTime}
                    @change=${i=>this._updateDraft({startTime:i.target.value||null})}
                  />`:u}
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
              ${t.endTime!==null?o`<input
                    type="time"
                    .value=${t.endTime}
                    @change=${i=>this._updateDraft({endTime:i.target.value||null})}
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
                @change=${i=>this._updateDraft({allLights:i.target.checked})}
              />
              All lights
            </label>
            ${t.allLights?u:o`<div class="ce-light-list">
                  ${e.lights.map(i=>o`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(i.lightEntity)}
                        @change=${a=>{let h=a.target.checked,g=t.lights.filter(f=>f!==i.lightEntity);this._updateDraft({lights:h?[...g,i.lightEntity]:g})}}
                      />
                      ${i.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${l("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?o`<div class="ce-sub">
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
                </div>`:u}
            ${l("with","Share the night","Your event runs in its time window; tonight's other events share the rest.")}
            ${l("fallback","Only on quiet nights","Runs only when nothing else is scheduled that night.")}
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

          ${this._customError?o`<div class="ce-error" role="alert">${this._customError}</div>`:u}

          <div class="modal-actions">
            ${t.id?o`<button
                  class="control-btn"
                  @click=${async()=>{await this._deleteCustomEvent({id:t.id,name:t.name})&&this._closeCustomModal()}}
                >
                  Delete
                </button>`:o`<span></span>`}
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
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderUpcomingRow(e,t){let n=e.permanentSkip,d=e.tonightSkip,l=e.customId?t.customEvents.find(i=>i.id===e.customId)??null:null;return o`
      <div class="upcoming-row ${e.isToday?"today":""} ${n?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name">${e.name}</span>
        ${l?o`<span class="up-badge custom-badge">${ge[l.mode]}</span>
              ${this._renderLightsBadge(l.allLights,l.lights,t)}`:o`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(i=>o`<span class="up-chip" style="background:${i}"></span>`)}
        </span>
        ${e.isToday&&!l&&!n?.isOn&&!d?.isOn?o`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear -- resume split":"Pick this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:u}
        ${this._isAdmin?l?o`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(l,!0)}
              title="Edit this event's colors"
            >
              🎨
            </button>`:o`<button
              class="up-action-btn ${e.overrideColors?"active":""}"
              @click=${()=>this._openColorModal(e)}
              title=${e.overrideColors?"Customized -- click to edit":"Customize colors for this event"}
            >
              🎨
            </button>`:u}
        ${d?o`<button
              class="up-action-btn ${d.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(d.entityId,d.isOn)}
              title=${d.isOn?"Skipped tonight -- click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:u}
        ${n?o`<button
              class="up-action-btn ${n.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(n.entityId,n.isOn)}
              title=${n.isOn?"Re-enable -- this event will run again":"Permanently skip this event"}
            >
              ${n.isOn?"\u2298":"\u25CB"}
            </button>`:u}
        ${l&&this._isAdmin?o`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(l)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(l)}>
                🗑
              </button>`:u}
      </div>
    `}_renderSkipChip(e){return o`
      <button
        class="chip ${e.isOn?"skipped":""}"
        @click=${()=>this._toggleSwitch(e.entityId,e.isOn)}
        title=${e.isOn?"Skipped -- click to restore":"Click to skip"}
      >
        ${e.eventName}
      </button>
    `}_renderOrb(e,t){let n=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null,d=e.currentColors[n??0],l=e.currentColors.length>=Ee,i=d?`background: radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${d} 45%, rgba(0,0,0,.5) 100%); box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${ve(d,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${ve(d,.208)};`:"";return o`<div class="orb ${t} ${l?"spinning":""}" style=${i}></div>`}_renderLightGrid(e){return e.lights.length===0?o`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`:o`<section class="light-grid ${this.narrow?"narrow":""}">
      ${e.lights.map(t=>this._renderLightCard(t))}
    </section>`}_renderCompactContent(e){return o`
      ${this._renderOrb(e,"compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${e.lightName}</span>
        <span class="event-name-headline compact">${e.currentEventName??"\u2014"}</span>
      </div>
    `}_renderGlanceStrip(e){if(this.narrow||e.lights.length<2)return u;let t=e.lights.length-1;return o`<nav class="glance-strip" aria-label="Lights at a glance">
      ${e.lights.map((n,d)=>o`<div class="glance-row">
          <button
            class="light-card compact glance-target"
            title="Jump to ${n.lightName}"
            @click=${()=>this._scrollToLight(n.lightEntity)}
          >
            ${this._renderCompactContent(n)}
          </button>
          ${this._isAdmin?this._renderGlanceMove(n,d,t):u}
        </div>`)}
    </nav>`}_renderGlanceMove(e,t,n){return o`<div class="glance-move">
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
              ?disabled=${t===n}
              title="Move ${e.lightName} down"
              aria-label="Move ${e.lightName} down"
              @click=${()=>this._moveLight(e.lightEntity,"down")}
            >
              ▼
            </button>
          </div>`}_scrollToLight(e){this.shadowRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"]`)?.scrollIntoView({behavior:"smooth",block:"start"})}_moveLight(e,t){this.hass.callService("chromacal","move_light",{light_entity:e,direction:t})}_renderLightCard(e){if(this.narrow)return o`<div class="light-card compact">${this._renderCompactContent(e)}</div>`;let t=new Date().getHours()+new Date().getMinutes()/60,n=se(e,t),d=ce(e,t,n),l=le(e),i=S(t);return o`
      <div class="light-card" data-light-entity=${e.lightEntity}>
        <div class="card-top">
          ${this._renderOrb(e,"full")}
          <div class="card-info">
            <span class="light-name-eyebrow">${e.lightName}</span>
            <span class="event-name-headline">${e.currentEventName??"No active event"}</span>
            ${e.currentStart&&e.currentEnd?o`<span class="event-time-range"
                  >${L(e.currentStart,e.currentEnd)}</span
                >`:u}
          </div>
          ${e.forceWhiteEntityId?o`<button
                class="force-white-btn"
                @click=${()=>this._pressButton(e.forceWhiteEntityId)}
              >
                Force White
              </button>`:u}
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?o`<div class="timeline-wrapper">
              <div class="timeline">
                ${l?(()=>{let{leftPct:a,widthPct:h}=F(l.startTime,l.endTime,n),g=i>=y(l.startTime)&&i<y(l.endTime);return o`<div
                        class="timeline-seg warm ${g?"current":""}"
                        style="left:${a}%; width:${h}%; background:${Q.color}"
                        title="${Q.label} (${L(l.startTime,l.endTime)})"
                      ></div>`})():u}
                ${e.segments.map(a=>{let{leftPct:h,widthPct:g}=F(a.startTime,a.endTime,n),f=a.name===e.currentEventName;return o`<div
                    class="timeline-seg ${f?"current":""}"
                    style="left:${h}%; width:${g}%; background:${a.colors[0]??"var(--cc-s2)"}"
                    title="${a.name} (${L(a.startTime,a.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${d.map(a=>o`
                    <div class="tl-mark ${a.align} ${a.label==="NOW"?"now":""}" style="left:${a.leftPct}%">
                      <div class="tl-mark-line"></div>
                      ${a.bare?u:o`<span class="tl-mark-lbl ${a.emphasize?"hl":""}"
                              >${a.label}</span
                            ><span class="tl-mark-lbl ${a.emphasize?"hl":""}">${M(a.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?o`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >◂ ${N(e.fadeOut)} dim out</span
                  >
                </div>`:u}`:u}
        ${this._renderScheduleList(e,t)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentColors.length===0)return u;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return o`
      <div class="color-breakdown">
        ${e.currentColors.map((n,d)=>{let l=d===t,i=parseInt(n.replace("#",""),16),a=`${i>>16&255}, ${i>>8&255}, ${i&255}`;return o`<div class="cb-row ${l?"on":""}">
            <span class="cb-swatch" style="background:${n}"></span>
            <span class="cb-hex">${n.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${a})</span>
            <span class="cb-state">${l?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",n=e.overrideSource==="color_override",d=e.overrideSource==="force_white",l=this._forceWhiteKelvin[e.lightEntity]??j[1].value,i=this._forceWhiteHold[e.lightEntity]??me;return o`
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
            class="qc-btn qc-btn-force-white ${d?"active":""}"
            @click=${()=>d?this._resumeLight(e.lightEntity):this._fireForceWhiteCustom(e.lightEntity)}
          >
            <span class="qc-icon">${d?"\u23F9\uFE0F":"\u{1F4A1}"}</span>
            <span>${d?"Stop White":"Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${a=>a.stopPropagation()}
              @change=${a=>this._onForceWhiteKelvinChange(e.lightEntity,a)}
              .value=${String(l)}
            >
              ${j.map(a=>o`<option value=${a.value} ?selected=${a.value===l}>${a.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${a=>a.stopPropagation()}
              @change=${a=>this._onForceWhiteHoldChange(e.lightEntity,a)}
              .value=${String(i)}
            >
              ${ue.map(a=>o`<option value=${a.value} ?selected=${a.value===i}>Hold: ${a.label}</option>`)}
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
    `}_renderQuickColorOverrideModal(){let e=this._quickColorOverride;return o`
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
              ${ue.map(t=>o`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let n=S(t),d=(f,E)=>({kind:"point",label:f,time:M(E),done:n>=y(E)}),l=[];e.sunsetHour!==null&&l.push(d("Lights On",I(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&l.push(d("HA Fade-In Starts",I(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let i=e.segments[0];i&&l.push(d("ChromaCal Colors Fire",i.startTime)),e.fadeIn!==null&&l.push({kind:"feature",label:"Color Fade-In",value:N(e.fadeIn),isOn:e.fadeIn>0});for(let f of e.segments){let E=y(f.startTime),T=y(f.endTime);l.push({kind:"segment",label:f.name,time:L(f.startTime,f.endTime),done:n>=T,active:n>=E&&n<T,color:f.colors[0]??null})}let a=K(e);e.warmwhiteEnabled&&a!==null&&l.push(d("Warm White",a)),l.push({kind:"feature",label:"Warm White",value:e.warmwhiteTime!==null?M(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&l.push({kind:"feature",label:"Dim Out",value:N(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&l.push(d("Lights Off",e.scheduleEndTime)),l.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?M(ae(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let h=e.warmwhiteEnabled?G(t,a):null,g=G(t,e.scheduleEndTime);return o`
      <div class="schedule-list">
        ${e.overrideSource?o`<div class="schedule-override-banner">
              ${Me[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:u}
        ${h||g?o`<div class="schedule-countdowns">
              ${h?o`<span>${h} until ${M(a)}</span>`:u}
              ${g?o`<span>${g} until ${M(e.scheduleEndTime)}</span>`:u}
            </div>`:u}
        ${l.map(f=>this._renderScheduleRow(f))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return o`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,n=e.done?"\u2705":t?"\u25B6":"\u25CB";return o`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${n}</span>
      ${e.kind==="segment"&&e.color?o`<span class="sched-row-swatch" style="background:${e.color}"></span>`:u}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?o`<span class="sched-now">◀ NOW</span>`:u}
    </div>`}};m.MAX_COLORS=6,m.styles=[J,ee,O`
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
        height: 36px;
        width: 36px;
        vertical-align: middle;
        margin-right: 8px;
      }

      .hero-brand {
        font-family: var(--cc-font);
        font-size: clamp(22px, 5vw, 42px);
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
        font-size: clamp(13px, 2.8vw, 20px);
        font-weight: 700;
        letter-spacing: 0.5px;
        color: var(--cc-text);
        line-height: 1.3;
      }

      .hero-line2 {
        font-family: var(--cc-font);
        font-size: clamp(12px, 2.4vw, 17px);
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
        grid-template-columns: 1fr;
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

      .force-white-btn:hover {
        border-color: var(--cc-accent);
        color: var(--cc-accent);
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
    `],b([D({attribute:!1})],m.prototype,"hass",2),b([D({type:Boolean})],m.prototype,"narrow",2),b([D({attribute:!1})],m.prototype,"panel",2),b([w()],m.prototype,"_themePreset",2),b([w()],m.prototype,"_skipFilter",2),b([w()],m.prototype,"_manageSkipsOpen",2),b([w()],m.prototype,"_controlsOpen",2),b([w()],m.prototype,"_houseViewOpen",2),b([w()],m.prototype,"_houseViewLoadFailed",2),b([w()],m.prototype,"_colorModalEvent",2),b([w()],m.prototype,"_colorModalColors",2),b([w()],m.prototype,"_colorModalPickerValue",2),b([w()],m.prototype,"_customDraft",2),b([w()],m.prototype,"_customError",2),b([w()],m.prototype,"_customSaving",2),b([w()],m.prototype,"_customListOpen",2),b([w()],m.prototype,"_forceWhiteKelvin",2),b([w()],m.prototype,"_forceWhiteHold",2),b([w()],m.prototype,"_quickColorOverride",2),b([w()],m.prototype,"_clockText",2),m=b([A("chromacal-panel")],m);var R=class extends m{constructor(){super(),this.narrow=!0}setConfig(c){}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,C(this.hass).lights.length):1}getGridOptions(){return{rows:this.hass?Math.max(1,C(this.hass).lights.length):1,columns:6,min_rows:1}}render(){if(!this.hass)return u;q(U(this.hass.locale));let c=C(this.hass);return o`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(c)}</div>
      </ha-card>
    `}};R=b([A("chromacal-card")],R);window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights."});export{R as ChromaCalCard,m as ChromaCalPanel};
