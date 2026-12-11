import{a as M,b as r,c as u,d as U,e as N,f as C,g as w}from"./chunk-5VH4SVWE.js";import{a as b}from"./chunk-JFKSI6I7.js";function de(a){return{name:a.name,eventType:a.event_type,colors:a.colors,icon:a.icon,startTime:a.start_time,endTime:a.end_time,isCustom:!!a.is_custom}}function pe(a){return Object.values(a.entities).filter(d=>d.platform==="chromacal").map(d=>d.entity_id)}function ue(a){return a.split(".",1)[0]}function T(a){let d=pe(a),e={saluteEntityId:null,saluteRunning:!1,catchUpEntityId:null,stopEntityId:null,emergencyEntityId:null,emergencyOn:!1},t=new Map,i=new Map,l=new Map,s=new Map,n=[],p=[],m=null,v=null;for(let o of d){let _=a.states[o];if(!_)continue;let y=_.attributes,g=ue(o);if(g==="button"){let $=y.role;$==="salute"?(e.saluteEntityId=o,e.saluteRunning=!!y.running):$==="catch_up_sync"?e.catchUpEntityId=o:$==="stop"?e.stopEntityId=o:$==="force_white"&&typeof y.light_entity=="string"?i.set(y.light_entity,o):$==="turn_off_now"&&typeof y.light_entity=="string"?l.set(y.light_entity,o):$==="test_tonight"&&typeof y.light_entity=="string"&&s.set(y.light_entity,o);continue}if(g==="switch"){let $=y.role;if($==="emergency_mode")e.emergencyEntityId=o,e.emergencyOn=_.state==="on";else if($==="skip"&&typeof y.event_name=="string"){let P={entityId:o,eventName:y.event_name,isOn:_.state==="on"};y.scope==="tonight"?n.push(P):p.push(P)}continue}g==="sensor"&&(y.role==="upcoming_events"?m=o:y.role==="house_view"?v=o:typeof y.light_entity=="string"&&t.set(y.light_entity,o))}let c=[];for(let[o,_]of t){let y=a.states[_],g=y?.attributes??{},$=g.light_name??o;c.push({lightEntity:o,lightName:$,scheduleEntityId:_,forceWhiteEntityId:i.get(o)??null,turnOffNowEntityId:l.get(o)??null,testTonightEntityId:s.get(o)??null,currentEventName:y?.state||null,currentEventType:g.event_type??null,currentColors:g.colors??[],activeColorEvent:g.active_color_event??null,activeColorIndex:g.active_color_index??null,position:g.position??null,currentIcon:g.icon??null,currentStart:g.start_time??null,currentEnd:g.end_time??null,segments:(g.segments??[]).map(de),sunsetHour:g.sunset_hour??null,scheduleEndTime:g.schedule_end_time??null,fadeIn:g.fade_in??null,fadeOut:g.fade_out??null,warmwhiteTime:g.warmwhite_time??null,warmwhiteEnabled:g.warmwhite_enabled??!1,verifyEnabled:g.verify_enabled??!1,verifyOffEnabled:g.verify_off_enabled??!1,sunsetFadeEnabled:g.sunset_fade_enabled??!1,sunsetFadeOffsetMin:g.sunset_fade_offset_min??null,overrideSource:g.override_source??null,verifyResult:g.verify_result??null,verifyCheckedAt:g.verify_checked_at??null,verifyAttemptsUsed:g.verify_attempts_used??null})}c.sort((o,_)=>(o.position??Number.MAX_SAFE_INTEGER)-(_.position??Number.MAX_SAFE_INTEGER)||o.lightName.localeCompare(_.lightName)),n.sort((o,_)=>o.eventName.localeCompare(_.eventName)),p.sort((o,_)=>o.eventName.localeCompare(_.eventName));let f=new Map(p.map(o=>[o.eventName,o])),k=new Map(n.map(o=>[o.eventName,o])),O=m?a.states[m]?.attributes:void 0,re=O?.events??[],oe=O?.tonight_pick??null,se=O?.color_overrides??{},ae=re.map(o=>({date:o.date,name:o.name,category:o.category,eventType:o.event_type,icon:o.icon,colors:o.colors,isToday:o.is_today,isPersonalRange:o.is_personal_range,permanentSkip:f.get(o.name)??null,tonightSkip:o.is_today?k.get(o.name)??null:null,isPicked:o.is_today&&oe===o.name,overrideColors:se[o.name]??null,customId:o.custom_id??null,mode:o.mode??null,allLights:o.all_lights??!0,lights:o.lights??[]})),le=(O?.custom_events??[]).map(o=>({id:o.id,name:o.name,colors:o.colors,eventType:o.event_type,mode:o.mode,overrideFill:o.override_fill,priority:o.priority,repeat:o.repeat,startMonth:o.start_month,startDay:o.start_day,endMonth:o.end_month,endDay:o.end_day,year:o.year,startTime:o.start_time,endTime:o.end_time,allLights:o.all_lights,lights:o.lights,expired:o.expired})),D=v?a.states[v]?.attributes:void 0,ce={mode:D?.mode??"2d",path:D?.path??"",markers:(D?.markers??[]).map(o=>({id:o.id,mode:o.mode,x:o.x,y:o.y,z:o.z,lightEntity:o.light_entity}))};return{globals:e,lights:c,tonightSkips:n,permanentSkips:p,upcomingEvents:ae,customEvents:le,houseView:ce}}var q=M`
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
`,R=["native","daylight","twilight","scifi","mono"],B={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},G=M`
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
`;function K(a){let[d,e]=a.split(":").map(Number);return d*60+e}function Q(a){return a>=960?a:a+1440}function E(a){return Q(Math.round(a*60))}function x(a){return Q(K(a))}function W(a){return Math.max(0,Math.min(100,(a-960)/960*100))}function H(a,d){let e=W(x(a)),t=W(x(d));return{leftPct:e,widthPct:Math.max(0,t-e)}}function S(a){let d=Math.round(a*60)%1440,e=Math.floor(d/60),t=d%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function A(a,d){if(d===null)return null;let e=x(d)-E(a);if(e<=0)return null;let t=Math.floor(e/60),i=e%60;return t>0?`${t}h ${i}m`:`${i}m`}function j(a,d){let e=((K(a)+d)%1440+1440)%1440,t=Math.floor(e/60),i=e%60;return`${String(t).padStart(2,"0")}:${String(i).padStart(2,"0")}`}function I(a){if(a<=0)return"0s";let d=Math.floor(a/60),e=a%60;return d>0?`${d}m${e>0?` ${e}s`:""}`:`${e}s`}function z(a){if(a.warmwhiteTime===null)return null;let d=a.warmwhiteTime;for(let e of a.segments)e.isCustom&&x(e.endTime)>x(d)&&(d=e.endTime);return d}var F={color:"#FFD1A3",label:"Warm White (4000K)"};function Y(a){let d=z(a);return!a.warmwhiteEnabled||d===null||a.scheduleEndTime===null||x(d)>=x(a.scheduleEndTime)?null:{startTime:d,endTime:a.scheduleEndTime}}function X(a,d){let e=E(d),t=[],i=a.segments.reduce((c,f)=>!c||x(f.endTime)>x(c.endTime)?f:c,void 0);if(i){let c=x(i.endTime),f=a.scheduleEndTime!==null?x(a.scheduleEndTime):null;f!==null&&c<f?(t.push({label:"WARM",time:i.endTime,windowMinutes:c,emphasize:!1,priority:0}),t.push({label:"OFF",time:a.scheduleEndTime,windowMinutes:f,emphasize:!0,priority:0})):t.push({label:"OFF",time:i.endTime,windowMinutes:c,emphasize:!0,priority:0})}if(t.push({label:"NOW",time:S(d),windowMinutes:e,emphasize:!1,priority:1}),a.sunsetHour!==null){let c=E(a.sunsetHour);c>e&&t.push({label:"SUNSET",time:S(a.sunsetHour),windowMinutes:c,emphasize:!1,priority:2})}let l=a.segments[0];if(l){let c=x(l.startTime);c>e&&t.push({label:"COLORS",time:l.startTime,windowMinutes:c,emphasize:!1,priority:2})}let s=9,n=t.map(c=>({...c,leftPct:W(c.windowMinutes)})),p=[...n].sort((c,f)=>c.priority-f.priority||c.windowMinutes-f.windowMinutes),m=[],v=new Map;for(let c of p){let f=c.priority>0&&m.some(k=>Math.abs(c.leftPct-k)<s);v.set(c,f),f||m.push(c.leftPct)}return n.sort((c,f)=>c.windowMinutes-f.windowMinutes).map(c=>({label:c.label,time:c.time,windowMinutes:c.windowMinutes,leftPct:c.leftPct,emphasize:c.emphasize,bare:v.get(c)??!1}))}var J="chromacal-panel-theme-preset",me=5,he={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},V=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],Z=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],ee=30,te=["January","February","March","April","May","June","July","August","September","October","November","December"],ge={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},ve=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],ne={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function ie(a,d){let e=a.replace("#",""),t=parseInt(e,16),i=t>>16&255,l=t>>8&255,s=t&255;return`rgba(${i}, ${l}, ${s}, ${d})`}var h=class extends U{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText=""}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(J);e&&R.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._clockText=new Date().toLocaleTimeString(),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString()},1e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){let t=e.target.value;this._themePreset=t,localStorage.setItem(J,t),this._applyThemeAttribute()}_callService(e,t,i){i&&this.hass.callService(e,t,{entity_id:i})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;this._houseViewOpen=t,t&&import("./house-view-SYOYHNWX.js")}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let i=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:i}}_onForceWhiteHoldChange(e,t){let i=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:i}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??V[1].value,i=this._forceWhiteHold[e]??ee;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:i})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:i}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:i}),this._closeQuickColorOverride()}render(){if(!this.hass)return u;let e=T(this.hass);return r`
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
            ${this._isAdmin?r`<a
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
                ${R.map(t=>r`<option value=${t} ?selected=${t===this._themePreset}>
                    ${B[t]}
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
                ${this._isAdmin?r`<button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>`:u}
              </div>
              ${this._renderCustomEventList(e)}
              ${e.upcomingEvents.length===0?r`<p class="muted">No events in the next 45 days for your selected categories.</p>`:r`<div class="upcoming-list">
                    ${e.upcomingEvents.map(t=>this._renderUpcomingRow(t,e))}
                  </div>`}
            </section>

            <details
              class="collapsible-section house-view-section"
              ?open=${this._houseViewOpen}
              @toggle=${this._onHouseViewToggle}
            >
              <summary>House View</summary>
              ${this._houseViewOpen?r`<chromacal-house-view
                    .hass=${this.hass}
                    .model=${e.houseView}
                    .lights=${e.lights}
                  ></chromacal-house-view>`:u}
            </details>
          </main>

          <aside class="side-col">
            <section class="skip-section">
              <h2>Tonight's Skips</h2>
              ${e.tonightSkips.length===0?r`<p class="muted">Nothing skipped tonight.</p>`:r`<div class="chip-row">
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
    `}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return r`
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
    `}_renderColorEditor(e,t,i,l){let s=(n,p)=>{let m=n+p;if(m<0||m>=e.length)return;let v=[...e];[v[n],v[m]]=[v[m],v[n]],i(v)};return r`
      <div class="modal-chip-row">
        ${e.length===0?r`<p class="muted">No colors -- add at least one below.</p>`:e.map((n,p)=>r`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${n}" title=${n}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${p===0}
                      @click=${()=>s(p,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>i(e.filter((m,v)=>v!==p))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${p===e.length-1}
                      @click=${()=>s(p,1)}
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
          @input=${n=>l(n.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=h.MAX_COLORS}
          @click=${()=>i([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,i=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:i,endMonth:t,endDay:i,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(i){this._customError=i?.message??String(i)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(n,p)=>`${te[n-1].slice(0,3)} ${p}`,i=t(e.startMonth,e.startDay),l=t(e.endMonth,e.endDay),s=i===l?i:`${i} \u2013 ${l}`;return e.repeat==="once"?`${s}, ${e.year}`:`${s} \xB7 yearly`}_renderLightsBadge(e,t,i){if(e)return u;let l=t.map(n=>i.lights.find(p=>p.lightEntity===n)?.lightName??n),s=l.length===0?"No lights":l.length===1?l[0]:`${l.length} lights`;return r`<span class="up-badge custom-badge" title=${l.join(", ")}>${s}</span>`}_renderCustomEventList(e){let t=e.customEvents;return r`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${i=>this._customListOpen=i.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?r`<p class="muted">No custom events yet.</p>`:r`<div class="custom-list">
              ${t.map(i=>r`
                  <div class="custom-row ${i.expired?"expired":""}">
                    <span class="up-icon">${ge[i.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${i.name}</span>
                    <span class="custom-dates">${this._customDateSummary(i)}</span>
                    <span class="up-badge custom-badge">${ne[i.mode]}</span>
                    ${this._renderLightsBadge(i.allLights,i.lights,e)}
                    <span class="up-chips">
                      ${i.colors.map(l=>r`<span class="up-chip" style="background:${l}"></span>`)}
                    </span>
                    ${this._isAdmin?r`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(i)}>
                            ✏️
                          </button>
                          <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(i)}>
                            🗑
                          </button>`:u}
                  </div>
                `)}
            </div>`}
      </details>
    `}_renderCustomModal(e){let t=this._customDraft,i=(n,p)=>r`
      <select .value=${String(n)} @change=${m=>p(Number(m.target.value))}>
        ${te.map((m,v)=>r`<option value=${v+1} ?selected=${v+1===n}>${m}</option>`)}
      </select>
    `,l=(n,p)=>r`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(n)}
        @input=${m=>p(Number(m.target.value))}
      />
    `,s=(n,p,m)=>r`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===n}
          @change=${()=>this._updateDraft({mode:n})}
        />
        <span><strong>${p}</strong><br /><span class="muted">${m}</span></span>
      </label>
    `;return r`
      <div class="modal-overlay" @click=${this._closeCustomModal}>
        <div class="modal-dialog custom-modal" @click=${n=>n.stopPropagation()}>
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
              @input=${n=>this._updateDraft({name:n.target.value})}
            />
          </div>

          <div class="ce-field">
            <label for="ce-type">Type</label>
            <select
              id="ce-type"
              .value=${t.eventType}
              @change=${n=>this._updateDraft({eventType:n.target.value})}
            >
              ${ve.map(n=>r`<option value=${n.value} ?selected=${n.value===t.eventType}>${n.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${h.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,n=>this._updateDraft({colors:n}),n=>this._updateDraft({pickerValue:n}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${i(t.startMonth,n=>this._updateDraft({startMonth:n}))}
              ${l(t.startDay,n=>this._updateDraft({startDay:n}))}
              <span class="muted">to</span>
              ${i(t.endMonth,n=>this._updateDraft({endMonth:n,endTouched:!0}))}
              ${l(t.endDay,n=>this._updateDraft({endDay:n,endTouched:!0}))}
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
                    @input=${n=>this._updateDraft({year:Number(n.target.value)})}
                  />`:u}
            </div>
          </div>

          <div class="ce-field">
            <label>Time</label>
            <div class="ce-inline">
              <span class="ce-time-lbl">Start</span>
              <select
                .value=${t.startTime===null?"sunset":"time"}
                @change=${n=>this._updateDraft({startTime:n.target.value==="sunset"?null:"19:00"})}
              >
                <option value="sunset" ?selected=${t.startTime===null}>At color start (sunset)</option>
                <option value="time" ?selected=${t.startTime!==null}>At a time</option>
              </select>
              ${t.startTime!==null?r`<input
                    type="time"
                    .value=${t.startTime}
                    @change=${n=>this._updateDraft({startTime:n.target.value||null})}
                  />`:u}
            </div>
            <div class="ce-inline">
              <span class="ce-time-lbl">End</span>
              <select
                .value=${t.endTime===null?"warm":"time"}
                @change=${n=>this._updateDraft({endTime:n.target.value==="warm"?null:"21:00"})}
              >
                <option value="warm" ?selected=${t.endTime===null}>At Warm White</option>
                <option value="time" ?selected=${t.endTime!==null}>At a time</option>
              </select>
              ${t.endTime!==null?r`<input
                    type="time"
                    .value=${t.endTime}
                    @change=${n=>this._updateDraft({endTime:n.target.value||null})}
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
                @change=${n=>this._updateDraft({allLights:n.target.checked})}
              />
              All lights
            </label>
            ${t.allLights?u:r`<div class="ce-light-list">
                  ${e.lights.map(n=>r`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(n.lightEntity)}
                        @change=${p=>{let m=p.target.checked,v=t.lights.filter(c=>c!==n.lightEntity);this._updateDraft({lights:m?[...v,n.lightEntity]:v})}}
                      />
                      ${n.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${s("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?r`<div class="ce-sub">
                  <span class="ce-time-lbl">Outside this event's time</span>
                  <select
                    .value=${t.overrideFill}
                    @change=${n=>this._updateDraft({overrideFill:n.target.value})}
                  >
                    <option value="warm" ?selected=${t.overrideFill==="warm"}>Warm white — nothing else runs tonight</option>
                    <option value="normal" ?selected=${t.overrideFill==="normal"}>
                      Normal schedule — tonight's events keep their usual times
                    </option>
                  </select>
                </div>`:u}
            ${s("with","Share the night","Your event runs in its time window; tonight's other events share the rest.")}
            ${s("fallback","Only on quiet nights","Runs only when nothing else is scheduled that night.")}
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
              @input=${n=>this._updateDraft({priority:Number(n.target.value)})}
            />
            <p class="ce-help">Only matters when two of your custom events overlap. 1 wins.</p>
          </div>

          ${this._customError?r`<div class="ce-error" role="alert">${this._customError}</div>`:u}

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
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderUpcomingRow(e,t){let i=e.permanentSkip,l=e.tonightSkip,s=e.customId?t.customEvents.find(n=>n.id===e.customId)??null:null;return r`
      <div class="upcoming-row ${e.isToday?"today":""} ${i?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name">${e.name}</span>
        ${s?r`<span class="up-badge custom-badge">${ne[s.mode]}</span>
              ${this._renderLightsBadge(s.allLights,s.lights,t)}`:r`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(n=>r`<span class="up-chip" style="background:${n}"></span>`)}
        </span>
        ${e.isToday&&!s&&!i?.isOn&&!l?.isOn?r`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear -- resume split":"Pick this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:u}
        ${this._isAdmin?s?r`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(s,!0)}
              title="Edit this event's colors"
            >
              🎨
            </button>`:r`<button
              class="up-action-btn ${e.overrideColors?"active":""}"
              @click=${()=>this._openColorModal(e)}
              title=${e.overrideColors?"Customized -- click to edit":"Customize colors for this event"}
            >
              🎨
            </button>`:u}
        ${l?r`<button
              class="up-action-btn ${l.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(l.entityId,l.isOn)}
              title=${l.isOn?"Skipped tonight -- click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:u}
        ${i?r`<button
              class="up-action-btn ${i.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(i.entityId,i.isOn)}
              title=${i.isOn?"Re-enable -- this event will run again":"Permanently skip this event"}
            >
              ${i.isOn?"\u2298":"\u25CB"}
            </button>`:u}
        ${s&&this._isAdmin?r`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(s)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(s)}>
                🗑
              </button>`:u}
      </div>
    `}_renderSkipChip(e){return r`
      <button
        class="chip ${e.isOn?"skipped":""}"
        @click=${()=>this._toggleSwitch(e.entityId,e.isOn)}
        title=${e.isOn?"Skipped -- click to restore":"Click to skip"}
      >
        ${e.eventName}
      </button>
    `}_renderOrb(e,t){let i=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null,l=e.currentColors[i??0],s=e.currentColors.length>=me,n=l?`background: radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${l} 45%, rgba(0,0,0,.5) 100%); box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${ie(l,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${ie(l,.208)};`:"";return r`<div class="orb ${t} ${s?"spinning":""}" style=${n}></div>`}_renderLightGrid(e){return e.lights.length===0?r`<div class="empty-state">
        <p>No lights configured yet.</p>
        <p class="muted">Add a light from ChromaCal's settings to see it here.</p>
      </div>`:r`<section class="light-grid ${this.narrow?"narrow":""}">
      ${e.lights.map(t=>this._renderLightCard(t))}
    </section>`}_renderCompactContent(e){return r`
      ${this._renderOrb(e,"compact")}
      <div class="compact-info">
        <span class="light-name-eyebrow">${e.lightName}</span>
        <span class="event-name-headline compact">${e.currentEventName??"\u2014"}</span>
      </div>
    `}_renderGlanceStrip(e){if(this.narrow||e.lights.length<2)return u;let t=e.lights.length-1;return r`<nav class="glance-strip" aria-label="Lights at a glance">
      ${e.lights.map((i,l)=>r`<div class="glance-row">
          <button
            class="light-card compact glance-target"
            title="Jump to ${i.lightName}"
            @click=${()=>this._scrollToLight(i.lightEntity)}
          >
            ${this._renderCompactContent(i)}
          </button>
          ${this._isAdmin?this._renderGlanceMove(i,l,t):u}
        </div>`)}
    </nav>`}_renderGlanceMove(e,t,i){return r`<div class="glance-move">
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
              ?disabled=${t===i}
              title="Move ${e.lightName} down"
              aria-label="Move ${e.lightName} down"
              @click=${()=>this._moveLight(e.lightEntity,"down")}
            >
              ▼
            </button>
          </div>`}_scrollToLight(e){this.shadowRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"]`)?.scrollIntoView({behavior:"smooth",block:"start"})}_moveLight(e,t){this.hass.callService("chromacal","move_light",{light_entity:e,direction:t})}_renderLightCard(e){if(this.narrow)return r`<div class="light-card compact">${this._renderCompactContent(e)}</div>`;let t=new Date().getHours()+new Date().getMinutes()/60,i=X(e,t),l=Y(e),s=E(t);return r`
      <div class="light-card" data-light-entity=${e.lightEntity}>
        <div class="card-top">
          ${this._renderOrb(e,"full")}
          <div class="card-info">
            <span class="light-name-eyebrow">${e.lightName}</span>
            <span class="event-name-headline">${e.currentEventName??"No active event"}</span>
            ${e.currentStart&&e.currentEnd?r`<span class="event-time-range"
                  >${e.currentStart}&ndash;${e.currentEnd}</span
                >`:u}
          </div>
          ${e.forceWhiteEntityId?r`<button
                class="force-white-btn"
                @click=${()=>this._pressButton(e.forceWhiteEntityId)}
              >
                Force White
              </button>`:u}
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?r`<div class="timeline-wrapper">
              <div class="timeline">
                ${l?(()=>{let{leftPct:n,widthPct:p}=H(l.startTime,l.endTime),m=s>=x(l.startTime)&&s<x(l.endTime);return r`<div
                        class="timeline-seg warm ${m?"current":""}"
                        style="left:${n}%; width:${p}%; background:${F.color}"
                        title="${F.label} (${l.startTime}–${l.endTime})"
                      ></div>`})():u}
                ${e.segments.map(n=>{let{leftPct:p,widthPct:m}=H(n.startTime,n.endTime),v=n.name===e.currentEventName;return r`<div
                    class="timeline-seg ${v?"current":""}"
                    style="left:${p}%; width:${m}%; background:${n.colors[0]??"var(--cc-s2)"}"
                    title="${n.name} (${n.startTime}–${n.endTime})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${i.map(n=>r`
                    <div class="tl-mark" style="left:${n.leftPct}%">
                      <div class="tl-mark-line"></div>
                      ${n.bare?u:r`<span class="tl-mark-lbl ${n.emphasize?"hl":""}"
                              >${n.label}</span
                            ><span class="tl-mark-lbl ${n.emphasize?"hl":""}">${n.time}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?r`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >◂ ${I(e.fadeOut)} dim out</span
                  >
                </div>`:u}`:u}
        ${this._renderScheduleList(e,t)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentColors.length===0)return u;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return r`
      <div class="color-breakdown">
        ${e.currentColors.map((i,l)=>{let s=l===t,n=parseInt(i.replace("#",""),16),p=`${n>>16&255}, ${n>>8&255}, ${n&255}`;return r`<div class="cb-row ${s?"on":""}">
            <span class="cb-swatch" style="background:${i}"></span>
            <span class="cb-hex">${i.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${p})</span>
            <span class="cb-state">${s?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",i=this._forceWhiteKelvin[e.lightEntity]??V[1].value,l=this._forceWhiteHold[e.lightEntity]??ee;return r`
      <div class="quick-controls">
        <div class="quick-controls-label">▸ Quick Controls</div>
        <div class="qc-grid">
          <button
            class="qc-btn"
            ?disabled=${!e.testTonightEntityId}
            @click=${()=>this._pressButton(e.testTonightEntityId)}
          >
            <span class="qc-icon">${t?"\u23F9\uFE0F":"\u25B6\uFE0F"}</span>${t?"Stop Test":"Test Tonight's Color"}
          </button>
          <button class="qc-btn" @click=${()=>this._openQuickColorOverride(e.lightEntity)}>
            <span class="qc-icon">🎨</span>Color Override
          </button>
          <button class="qc-btn qc-btn-force-white" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
            <span class="qc-icon">💡</span>
            <span>Force White</span>
            <select
              class="qc-kelvin-sel"
              @click=${s=>s.stopPropagation()}
              @change=${s=>this._onForceWhiteKelvinChange(e.lightEntity,s)}
              .value=${String(i)}
            >
              ${V.map(s=>r`<option value=${s.value} ?selected=${s.value===i}>${s.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${s=>s.stopPropagation()}
              @change=${s=>this._onForceWhiteHoldChange(e.lightEntity,s)}
              .value=${String(l)}
            >
              ${Z.map(s=>r`<option value=${s.value} ?selected=${s.value===l}>Hold: ${s.label}</option>`)}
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
              ${Z.map(t=>r`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let i=E(t),l=(c,f)=>({kind:"point",label:c,time:f,done:i>=x(f)}),s=[];e.sunsetHour!==null&&s.push(l("Lights On",S(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&s.push(l("HA Fade-In Starts",S(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let n=e.segments[0];n&&s.push(l("ChromaCal Colors Fire",n.startTime)),e.fadeIn!==null&&s.push({kind:"feature",label:"Color Fade-In",value:I(e.fadeIn),isOn:e.fadeIn>0});for(let c of e.segments){let f=x(c.startTime),k=x(c.endTime);s.push({kind:"segment",label:c.name,time:`${c.startTime}\u2013${c.endTime}`,done:i>=k,active:i>=f&&i<k,color:c.colors[0]??null})}let p=z(e);e.warmwhiteEnabled&&p!==null&&s.push(l("Warm White",p)),s.push({kind:"feature",label:"Warm White",value:e.warmwhiteTime??"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&s.push({kind:"feature",label:"Dim Out",value:I(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&s.push(l("Lights Off",e.scheduleEndTime)),s.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?j(e.scheduleEndTime,30):"\u2014",isOn:e.verifyOffEnabled});let m=e.warmwhiteEnabled?A(t,p):null,v=A(t,e.scheduleEndTime);return r`
      <div class="schedule-list">
        ${e.overrideSource?r`<div class="schedule-override-banner">
              ${he[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:u}
        ${m||v?r`<div class="schedule-countdowns">
              ${m?r`<span>${m} until ${p}</span>`:u}
              ${v?r`<span>${v} until ${e.scheduleEndTime}</span>`:u}
            </div>`:u}
        ${s.map(c=>this._renderScheduleRow(c))}
      </div>
    `}_renderScheduleRow(e){if(e.kind==="feature")return r`<div class="sched-row sched-feat">
        <span class="sched-sep">──</span>
        <span class="sched-feat-lbl">${e.label}</span>
        <span class="sched-feat-val">${e.value}</span>
        <span class="feat-tog ${e.isOn?"on":""}">${e.isOn?"ON":"OFF"}</span>
      </div>`;let t=e.kind==="segment"&&e.active,i=e.done?"\u2705":t?"\u25B6":"\u25CB";return r`<div class="sched-row ${t?"active":""}">
      <span class="sched-row-icon">${i}</span>
      ${e.kind==="segment"&&e.color?r`<span class="sched-row-swatch" style="background:${e.color}"></span>`:u}
      <span class="sched-row-label">${e.label}</span>
      <span class="sched-row-time">${e.time}</span>
      ${t?r`<span class="sched-now">◀ NOW</span>`:u}
    </div>`}};h.MAX_COLORS=6,h.styles=[q,G,M`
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
    `],b([C({attribute:!1})],h.prototype,"hass",2),b([C({type:Boolean})],h.prototype,"narrow",2),b([C({attribute:!1})],h.prototype,"panel",2),b([w()],h.prototype,"_themePreset",2),b([w()],h.prototype,"_skipFilter",2),b([w()],h.prototype,"_manageSkipsOpen",2),b([w()],h.prototype,"_controlsOpen",2),b([w()],h.prototype,"_houseViewOpen",2),b([w()],h.prototype,"_colorModalEvent",2),b([w()],h.prototype,"_colorModalColors",2),b([w()],h.prototype,"_colorModalPickerValue",2),b([w()],h.prototype,"_customDraft",2),b([w()],h.prototype,"_customError",2),b([w()],h.prototype,"_customSaving",2),b([w()],h.prototype,"_customListOpen",2),b([w()],h.prototype,"_forceWhiteKelvin",2),b([w()],h.prototype,"_forceWhiteHold",2),b([w()],h.prototype,"_quickColorOverride",2),b([w()],h.prototype,"_clockText",2),h=b([N("chromacal-panel")],h);var L=class extends h{constructor(){super(),this.narrow=!0}setConfig(d){}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,T(this.hass).lights.length):1}getGridOptions(){return{rows:this.hass?Math.max(1,T(this.hass).lights.length):1,columns:6,min_rows:1}}render(){if(!this.hass)return u;let d=T(this.hass);return r`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(d)}</div>
      </ha-card>
    `}};L=b([N("chromacal-card")],L);window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights."});export{L as ChromaCalCard,h as ChromaCalPanel};
