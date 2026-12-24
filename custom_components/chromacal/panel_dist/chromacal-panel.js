import{a as L,b as o,c as u,d as ie,e as q,f as W,g as $}from"./chunk-5VH4SVWE.js";import{a as w}from"./chunk-JFKSI6I7.js";function ke(i){return{name:i.name,eventType:i.event_type,colors:i.colors,icon:i.icon,startTime:i.start_time,endTime:i.end_time,isCustom:!!i.is_custom}}function Me(i){return Object.values(i.entities).filter(s=>s.platform==="chromacal").map(s=>s.entity_id)}function Ee(i){return i.split(".",1)[0]}function z(i){let s=Me(i),e={saluteEntityId:null,saluteRunning:!1,catchUpEntityId:null,stopEntityId:null,emergencyEntityId:null,emergencyOn:!1},t=new Map,n=new Map,l=new Map,c=new Map,r=[],d=[],m=null,h=null,b={switchEntityId:null,enabled:!1,notes:[]};for(let a of s){let k=i.states[a];if(!k)continue;let y=k.attributes,f=Ee(a);if(f==="button"){let E=y.role;E==="salute"?(e.saluteEntityId=a,e.saluteRunning=!!y.running):E==="catch_up_sync"?e.catchUpEntityId=a:E==="stop"?e.stopEntityId=a:E==="force_white"&&typeof y.light_entity=="string"?n.set(y.light_entity,a):E==="turn_off_now"&&typeof y.light_entity=="string"?l.set(y.light_entity,a):E==="test_tonight"&&typeof y.light_entity=="string"&&c.set(y.light_entity,a);continue}if(f==="switch"){let E=y.role;if(E==="notes")b.switchEntityId=a,b.enabled=k.state==="on";else if(E==="emergency_mode")e.emergencyEntityId=a,e.emergencyOn=k.state==="on";else if(E==="skip"&&typeof y.event_name=="string"){let C={entityId:a,eventName:y.event_name,isOn:k.state==="on"};y.scope==="tonight"?r.push(C):d.push(C)}continue}if(f==="sensor")if(y.role==="upcoming_events")m=a;else if(y.role==="today_note"){let E=Array.isArray(y.notes)?y.notes:[];b.notes=E.filter(C=>typeof C.event=="string"&&typeof C.text=="string").map(C=>({event:String(C.event),icon:String(C.icon??""),text:String(C.text)}))}else y.role==="house_view"?h=a:typeof y.light_entity=="string"&&t.set(y.light_entity,a)}let g=[];for(let[a,k]of t){let y=i.states[k],f=y?.attributes??{},E=f.light_name??a;g.push({lightEntity:a,lightName:E,scheduleEntityId:k,forceWhiteEntityId:n.get(a)??null,turnOffNowEntityId:l.get(a)??null,testTonightEntityId:c.get(a)??null,currentEventName:y?.state||null,currentEventType:f.event_type??null,currentColors:f.colors??[],activeColorEvent:f.active_color_event??null,activeColorIndex:f.active_color_index??null,position:f.position??null,currentIcon:f.icon??null,currentStart:f.start_time??null,currentEnd:f.end_time??null,segments:(f.segments??[]).map(ke),sunsetHour:f.sunset_hour??null,scheduleEndTime:f.schedule_end_time??null,fadeIn:f.fade_in??null,fadeOut:f.fade_out??null,warmwhiteTime:f.warmwhite_time??null,warmwhiteEnabled:f.warmwhite_enabled??!1,warmwhiteKelvin:f.warmwhite_kelvin??null,warmwhiteBrightness:f.warmwhite_brightness??null,verifyEnabled:f.verify_enabled??!1,verifyOffEnabled:f.verify_off_enabled??!1,sunsetFadeEnabled:f.sunset_fade_enabled??!1,sunsetFadeOffsetMin:f.sunset_fade_offset_min??null,overrideSource:f.override_source??null,verifyResult:f.verify_result??null,verifyCheckedAt:f.verify_checked_at??null,verifyAttemptsUsed:f.verify_attempts_used??null})}g.sort((a,k)=>(a.position??Number.MAX_SAFE_INTEGER)-(k.position??Number.MAX_SAFE_INTEGER)||a.lightName.localeCompare(k.lightName)),r.sort((a,k)=>a.eventName.localeCompare(k.eventName)),d.sort((a,k)=>a.eventName.localeCompare(k.eventName));let M=new Map(d.map(a=>[a.eventName,a])),T=new Map(r.map(a=>[a.eventName,a])),O=m?i.states[m]?.attributes:void 0,p=O?.events??[],_=O?.tonight_pick??null,U=O?.color_overrides??{},ye=p.map(a=>({date:a.date,name:a.name,category:a.category,eventType:a.event_type,icon:a.icon,colors:a.colors,isToday:a.is_today,isPersonalRange:a.is_personal_range,permanentSkip:M.get(a.name)??null,tonightSkip:a.is_today?T.get(a.name)??null:null,isPicked:a.is_today&&_===a.name,overrideColors:U[a.name]??null,customId:a.custom_id??null,mode:a.mode??null,allLights:a.all_lights??!0,lights:a.lights??[]})),_e=(O?.custom_events??[]).map(a=>({id:a.id,name:a.name,colors:a.colors,eventType:a.event_type,mode:a.mode,overrideFill:a.override_fill,priority:a.priority,repeat:a.repeat,startMonth:a.start_month,startDay:a.start_day,endMonth:a.end_month,endDay:a.end_day,year:a.year,startTime:a.start_time,endTime:a.end_time,allLights:a.all_lights,lights:a.lights,expired:a.expired})),S=h?i.states[h]?.attributes:void 0,$e={mode:S?.mode??"2d",path:S?.path??"",path2d:S?.path_2d??(S?.mode!=="3d"?S?.path??"":""),path3d:S?.path_3d??(S?.mode==="3d"?S?.path??"":""),otherMarkerFiles:S?.other_marker_files??[],markers:(S?.markers??[]).map(a=>({id:a.id,mode:a.mode,x:a.x,y:a.y,z:a.z,lightEntity:a.light_entity,size:typeof a.size=="number"&&a.size>0?a.size:1,part:typeof a.part=="string"?a.part:null}))};return{globals:e,lights:g,tonightSkips:r,permanentSkips:d,upcomingEvents:ye,customEvents:_e,houseView:$e,notes:b}}var re=L`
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
`,B=["native","daylight","twilight","scifi","mono"],oe={native:"Match dashboard theme",daylight:"Daylight",twilight:"Twilight",scifi:"Sci-Fi",mono:"Mono"},se=L`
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
`;function ce(i){let[s,e]=i.split(":").map(Number);return s*60+e}function de(i){return i>=960?i:i+1440}function ae(i){return de(Math.round(i*60))}function x(i){return de(ce(i))}var Te=20,Se=10,Oe=1.25,Ce=20,Ie=720,le=30;function H(i,s){let e=Math.round(s*60)%1440;if(e>=960)return e;let t=e+1440,n=i.scheduleEndTime!==null?x(i.scheduleEndTime):null;return n!==null&&t<n?t:e}var G=30;function Le(i){if(i.scheduleEndTime===null)return null;let s=x(i.scheduleEndTime);return i.verifyOffEnabled?s+G:s}function pe(i,s){let e=H(i,s),t=i.scheduleEndTime!==null?x(i.scheduleEndTime):null,n=Le(i);if(t!==null&&n!==null&&e>=n&&i.segments.length>0){let m=Math.min(...i.segments.map(h=>x(h.startTime)));return{startMin:m,spanMin:Math.max(t-m,le)}}let l=Math.max(n!==null?n+Te-e:Ie,le),c={startMin:e,spanMin:l},d=P(i)?.startTime??i.segments[0]?.startTime;if(d!==void 0){let m=x(d)-Ce,h=(m-e)/l*100,b=Se+Oe*((m-e)/60);m>e&&h>b&&(c.breakMin=m,c.breakPct=b)}return c}function K(i,s){let e=s.startMin+s.spanMin,t;return s.breakMin!==void 0&&s.breakPct!==void 0?t=i<=s.breakMin?(i-s.startMin)/(s.breakMin-s.startMin)*s.breakPct:s.breakPct+(i-s.breakMin)/(e-s.breakMin)*(100-s.breakPct):t=(i-s.startMin)/s.spanMin*100,Math.max(0,Math.min(100,t))}function V(i,s,e){let t=K(x(i),e),n=K(x(s),e);return{leftPct:t,widthPct:Math.max(0,n-t)}}var Q=!1;function j(i){let s=i?.time_format;if(s==="12")return!0;if(s==="24")return!1;let e=s==="system"?void 0:i?.language;try{return new Intl.DateTimeFormat(e,{hour:"numeric"}).resolvedOptions().hour12??!1}catch{return!1}}function Y(i){Q=i}function X(){return Q}function I(i){let s=/^(\d{1,2}):(\d{2})$/.exec(i);if(!Q||!s)return i;let e=Number(s[1])%24,t=e<12?"AM":"PM";return`${e%12===0?12:e%12}:${s[2]} ${t}`}function N(i,s){return`${I(i)}\u2013${I(s)}`}function D(i){let s=Math.round(i*60)%1440,e=Math.floor(s/60),t=s%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}function J(i,s){if(s===null)return null;let e=x(s)-i;if(e<=0)return null;let t=Math.floor(e/60),n=e%60;return t>0?`${t}h ${n}m`:`${n}m`}function Z(i,s){let e=((ce(i)+s)%1440+1440)%1440,t=Math.floor(e/60),n=e%60;return`${String(t).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function F(i){if(i<=0)return"0s";let s=Math.floor(i/60),e=i%60;return s>0?`${s}m${e>0?` ${e}s`:""}`:`${e}s`}function ee(i){if(i.warmwhiteTime===null)return null;let s=i.warmwhiteTime;for(let e of i.segments)e.isCustom&&x(e.endTime)>x(s)&&(s=e.endTime);return s}function te(i){let s=Math.min(Math.max(i,1e3),4e4)/100,e=s<=66?255:329.698727446*Math.pow(s-60,-.1332047592),t=s<=66?99.4708025861*Math.log(s)-161.1195681661:288.1221695283*Math.pow(s-60,-.0755148492),n=s>=66?255:s<=19?0:138.5177312231*Math.log(s-10)-305.0447927307,l=c=>Math.round(Math.min(Math.max(c,0),255)).toString(16).padStart(2,"0");return`#${l(e)}${l(t)}${l(n)}`.toUpperCase()}var Ne=2700;function A(i){let s=i.warmwhiteKelvin??Ne,e=i.warmwhiteBrightness??100,t=e<100?`Warm White (${s}K, ${e}%)`:`Warm White (${s}K)`;return{color:te(s),label:t}}function ue(i){let s=ee(i);return!i.warmwhiteEnabled||s===null||i.scheduleEndTime===null||x(s)>=x(i.scheduleEndTime)?null:{startTime:s,endTime:i.scheduleEndTime}}function me(i,s,e,t=9){let n=H(i,s),l=[],c=i.segments.reduce((p,_)=>!p||x(_.endTime)>x(p.endTime)?_:p,void 0);if(c){let p=x(c.endTime),_=i.scheduleEndTime!==null?x(i.scheduleEndTime):null;_!==null&&p<_?(l.push({label:"WARM",time:c.endTime,windowMinutes:p,emphasize:!1,priority:0}),l.push({label:"OFF",time:i.scheduleEndTime,windowMinutes:_,emphasize:!0,priority:0})):l.push({label:"OFF",time:c.endTime,windowMinutes:p,emphasize:!0,priority:0})}i.verifyOffEnabled&&i.scheduleEndTime!==null&&l.push({label:"CHECK",time:Z(i.scheduleEndTime,G),windowMinutes:x(i.scheduleEndTime)+G,emphasize:!1,priority:2});let r=P(i);if(r){let p=x(r.startTime);p>n&&l.push({label:"FADE",time:r.startTime,windowMinutes:p,emphasize:!1,priority:2})}if(l.push({label:"NOW",time:D(s),windowMinutes:n,emphasize:!1,priority:1}),i.sunsetHour!==null){let p=ae(i.sunsetHour);p>n&&l.push({label:"SUNSET",time:D(i.sunsetHour),windowMinutes:p,emphasize:!1,priority:2})}let d=i.segments[0];if(d){let p=x(d.startTime),_=i.sunsetHour!==null&&Math.abs(p-ae(i.sunsetHour))<=1;p>n&&!_&&l.push({label:"COLORS",time:d.startTime,windowMinutes:p,emphasize:!1,priority:2})}let m=e.startMin+e.spanMin,b=l.filter(p=>p.windowMinutes>=e.startMin&&p.windowMinutes<=m).map(p=>({...p,leftPct:K(p.windowMinutes,e)})),g=[...b].sort((p,_)=>p.priority-_.priority||p.windowMinutes-_.windowMinutes),M=[[],[]],T=new Map,O=(p,_)=>M[p].every(U=>Math.abs(_-U)>=t);for(let p of g){let _=O(0,p.leftPct)?0:O(1,p.leftPct)?1:null;_!==null?(M[_].push(p.leftPct),T.set(p,{row:_,bare:!1})):T.set(p,p.priority===0?{row:1,bare:!1}:{row:0,bare:!0})}return b.sort((p,_)=>p.windowMinutes-_.windowMinutes).map(p=>({label:p.label,time:p.time,windowMinutes:p.windowMinutes,leftPct:p.leftPct,emphasize:p.emphasize,bare:T.get(p)?.bare??!1,row:T.get(p)?.row??0,align:p.leftPct<=2?"start":p.leftPct>=98?"end":"center"}))}function P(i){let s=i.segments[0];if(!s)return null;let e=x(s.startTime),t=null;if(i.sunsetFadeEnabled&&i.sunsetHour!==null&&i.sunsetFadeOffsetMin){let c=Math.round((i.sunsetHour-i.sunsetFadeOffsetMin/60)*60);t=Math.max(c,960)}else i.fadeIn&&(t=Math.max(e-i.fadeIn/60,960));if(t===null||t>=e)return null;let n=c=>{let r=(Math.round(c)%1440+1440)%1440;return`${String(Math.floor(r/60)).padStart(2,"0")}:${String(r%60).padStart(2,"0")}`},l=i.sunsetFadeEnabled?A(i).color:s.colors[0]??"#888";return{startTime:n(t),endTime:s.startTime,color:l}}var he="chromacal-panel-theme-preset",ge="chromacal-house-view-open",De=5,He={force_white:"Force White",salute:"21 Gun Salute",emergency:"Emergency Mode",color_override:"Color Override",test_tonight:"Test Tonight's Color"},ne=[{value:1800,label:"\u{1F56F}\uFE0F Candle (1800K)"},{value:2700,label:"Warm (2700K)"},{value:3500,label:"Soft White (3500K)"},{value:4e3,label:"Neutral (4000K)"},{value:5e3,label:"Daylight (5000K)"},{value:6500,label:"\u2728 Jesus Lights (6500K)"}],ve=[{value:15,label:"15 minutes"},{value:30,label:"30 minutes"},{value:60,label:"1 hour"},{value:120,label:"2 hours"},{value:0,label:"Until I turn it off"}],be=0,fe=["January","February","March","April","May","June","July","August","September","October","November","December"],Ae={personal:"\u{1F382}",celebration:"\u{1F389}",tribute:"\u{1F396}\uFE0F",memorial:"\u{1F56F}\uFE0F"},Re=[{value:"personal",label:"\u{1F382} Personal"},{value:"celebration",label:"\u{1F389} Celebration"},{value:"tribute",label:"\u{1F396}\uFE0F Tribute"},{value:"memorial",label:"\u{1F56F}\uFE0F Memorial"}],xe={override:"Overrides",with:"Shares night",fallback:"Quiet nights"};function we(i,s){let e=i.replace("#",""),t=parseInt(e,16),n=t>>16&255,l=t>>8&255,c=t&255;return`rgba(${n}, ${l}, ${c}, ${s})`}function We(i){return`#${i.map(s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0")).join("")}`}var v=class extends ie{constructor(){super(...arguments);this.narrow=!1;this._themePreset="native";this._skipFilter="";this._manageSkipsOpen=!1;this._controlsOpen=!1;this._houseViewOpen=localStorage.getItem(ge)==="1";this._houseViewLoadFailed=!1;this._colorModalEvent=null;this._colorModalColors=[];this._colorModalPickerValue="#ffffff";this._customDraft=null;this._customError=null;this._customSaving=!1;this._customListOpen=!1;this._forceWhiteKelvin={};this._forceWhiteHold={};this._quickColorOverride=null;this._clockText="";this._expandedLights=[]}connectedCallback(){super.connectedCallback();let e=localStorage.getItem(he);e&&B.includes(e)&&(this._themePreset=e),this._applyThemeAttribute(),this._houseViewOpen&&this._loadHouseView(),this._clockText=new Date().toLocaleTimeString(void 0,{hour12:X()}),this._clockInterval=setInterval(()=>{this._clockText=new Date().toLocaleTimeString(void 0,{hour12:X()})},1e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clockInterval)}_timelineGapPct(e){let n=this.renderRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"] .timeline`)?.clientWidth??0;return n>0?Math.min(30,Math.max(2,64/n*100)):9}_panelVersion(){let t=this.panel?.config?._panel_custom?.module_url;if(!t)return"";try{return new URL(t,window.location.origin).searchParams.get("v")??""}catch{return""}}_applyThemeAttribute(){this._themePreset==="native"?this.removeAttribute("data-theme"):this.setAttribute("data-theme",this._themePreset)}_onThemeChange(e){let t=e.target.value;this._themePreset=t,localStorage.setItem(he,t),this._applyThemeAttribute()}_callService(e,t,n){n&&this.hass.callService(e,t,{entity_id:n})}_pressButton(e){this._callService("button","press",e)}_toggleSwitch(e,t){this._callService("switch",t?"turn_off":"turn_on",e)}_onHouseViewToggle(e){let t=e.target.open;this._houseViewOpen=t,localStorage.setItem(ge,t?"1":"0"),t&&this._loadHouseView()}_loadHouseView(){import("./house-view-YPPLRQOX.js").then(()=>this._houseViewLoadFailed=!1,()=>this._houseViewLoadFailed=!0)}_setTonightPick(e){this.hass.callService("chromacal","set_tonight_pick",{event_name:e})}_openColorModal(e){this._colorModalEvent=e.name,this._colorModalColors=[...e.overrideColors??e.colors]}_closeColorModal(){this._colorModalEvent=null,this._colorModalColors=[]}get _isAdmin(){return this.hass?.user?.is_admin??!0}_saveColorOverride(){!this._colorModalEvent||this._colorModalColors.length===0||(this.hass.callService("chromacal","set_color_override",{event_name:this._colorModalEvent,colors:this._colorModalColors}),this._closeColorModal())}_resetColorOverride(){this._colorModalEvent&&(this.hass.callService("chromacal","reset_color_override",{event_name:this._colorModalEvent}),this._closeColorModal())}_onForceWhiteKelvinChange(e,t){let n=Number(t.target.value);this._forceWhiteKelvin={...this._forceWhiteKelvin,[e]:n}}_onForceWhiteHoldChange(e,t){let n=Number(t.target.value);this._forceWhiteHold={...this._forceWhiteHold,[e]:n}}_fireForceWhiteCustom(e){let t=this._forceWhiteKelvin[e]??ne[1].value,n=this._forceWhiteHold[e]??be;this.hass.callService("chromacal","force_white",{light_entity:e,kelvin:t,duration_minutes:n})}_resumeLight(e){this.hass.callService("chromacal","resume_light",{light_entity:e})}_openQuickColorOverride(e){this._quickColorOverride={lightEntity:e,color:"#ff5000",duration:30}}_closeQuickColorOverride(){this._quickColorOverride=null}_applyQuickColorOverride(){if(!this._quickColorOverride)return;let{lightEntity:e,color:t,duration:n}=this._quickColorOverride;this.hass.callService("chromacal","fire_color_override",{light_entity:e,color:t,duration_minutes:n}),this._closeQuickColorOverride()}render(){if(!this.hass)return u;Y(j(this.hass.locale));let e=z(this.hass);return o`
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
                ${B.map(t=>o`<option value=${t} ?selected=${t===this._themePreset}>
                    ${oe[t]}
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
                ${this._isAdmin?o`<button class="control-btn" @click=${()=>this._openCustomModal(null)}>＋ Custom Event</button>`:u}
              </div>
              ${this._renderCustomEventList(e)}
              ${e.upcomingEvents.length===0?o`<p class="muted">No events in the next 45 days for your selected categories.</p>`:o`<div class="upcoming-list">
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

            ${this._isAdmin?o`<details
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
            </details>`:u}
          </aside>
        </div>

        ${this._colorModalEvent?this._renderColorModal():u}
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
    `}_reportProblemUrl(){let e=new URLSearchParams({template:"bug_report.yml"}),t=this._panelVersion();t&&e.set("chromacal_version",t);let n=this.hass?.config?.version;return n&&e.set("ha_version",n),`https://github.com/TheRealApollyon/ChromaCal/issues/new?${e.toString()}`}_renderColorModal(){let e=this._colorModalEvent,t=this._colorModalColors;return o`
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
    `}_renderColorEditor(e,t,n,l){let c=(r,d)=>{let m=r+d;if(m<0||m>=e.length)return;let h=[...e];[h[r],h[m]]=[h[m],h[r]],n(h)};return o`
      <div class="modal-chip-row">
        ${e.length===0?o`<p class="muted">No colors -- add at least one below.</p>`:e.map((r,d)=>o`
                <div class="modal-chip-item">
                  <span class="modal-chip" style="background:${r}" title=${r}></span>
                  <div class="modal-chip-btns">
                    <button
                      class="chip-move-btn"
                      ?disabled=${d===0}
                      @click=${()=>c(d,-1)}
                      title="Move left"
                    >
                      ‹
                    </button>
                    <button
                      class="chip-move-btn chip-remove-btn"
                      @click=${()=>n(e.filter((m,h)=>h!==d))}
                      title="Remove"
                    >
                      ×
                    </button>
                    <button
                      class="chip-move-btn"
                      ?disabled=${d===e.length-1}
                      @click=${()=>c(d,1)}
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
          @input=${r=>l(r.target.value)}
        />
        <button
          class="control-btn"
          ?disabled=${e.length>=v.MAX_COLORS}
          @click=${()=>n([...e,t])}
        >
          Add color
        </button>
      </div>
    `}_newCustomDraft(){let e=new Date,t=e.getMonth()+1,n=e.getDate();return{id:null,name:"",eventType:"personal",colors:[],pickerValue:"#ff69b4",startMonth:t,startDay:n,endMonth:t,endDay:n,endTouched:!1,repeat:"yearly",year:e.getFullYear(),startTime:null,endTime:null,allLights:!0,lights:[],mode:"fallback",overrideFill:"warm",priority:5}}_openCustomModal(e,t=!1){this._customError=null,this._customSaving=!1,this._customDraft=e?{id:e.id,name:e.name,eventType:e.eventType,colors:[...e.colors],pickerValue:e.colors[0]??"#ff69b4",startMonth:e.startMonth,startDay:e.startDay,endMonth:e.endMonth,endDay:e.endDay,endTouched:!0,repeat:e.repeat,year:e.year??new Date().getFullYear(),startTime:e.startTime,endTime:e.endTime,allLights:e.allLights,lights:[...e.lights],mode:e.mode,overrideFill:e.overrideFill,priority:e.priority}:this._newCustomDraft(),t&&this.updateComplete.then(()=>this.renderRoot.querySelector("#ce-colors")?.scrollIntoView({block:"center"}))}_closeCustomModal(){this._customDraft=null,this._customError=null}_updateDraft(e){if(!this._customDraft)return;let t={...this._customDraft,...e};!t.endTouched&&("startMonth"in e||"startDay"in e)&&(t.endMonth=t.startMonth,t.endDay=t.startDay),this._customDraft=t}async _saveCustomEvent(){let e=this._customDraft;if(!e)return;let t={name:e.name,event_type:e.eventType,colors:e.colors,mode:e.mode,override_fill:e.overrideFill,priority:e.priority,repeat:e.repeat,start_month:e.startMonth,start_day:e.startDay,end_month:e.endMonth,end_day:e.endDay,year:e.repeat==="once"?e.year:null,start_time:e.startTime,end_time:e.endTime,all_lights:e.allLights,lights:e.allLights?[]:e.lights};this._customSaving=!0,this._customError=null;try{e.id?await this.hass.callService("chromacal","update_custom_event",{event_id:e.id,...t}):await this.hass.callService("chromacal","create_custom_event",t),this._closeCustomModal()}catch(n){this._customError=n?.message??String(n)}finally{this._customSaving=!1}}async _deleteCustomEvent(e){if(!confirm(`Delete "${e.name}"? This can't be undone.`))return!1;try{return await this.hass.callService("chromacal","delete_custom_event",{event_id:e.id}),!0}catch(t){return alert(t?.message??String(t)),!1}}_customDateSummary(e){let t=(r,d)=>`${fe[r-1].slice(0,3)} ${d}`,n=t(e.startMonth,e.startDay),l=t(e.endMonth,e.endDay),c=n===l?n:`${n} \u2013 ${l}`;return e.repeat==="once"?`${c}, ${e.year}`:`${c} \xB7 yearly`}_renderLightsBadge(e,t,n){if(e)return u;let l=t.map(r=>n.lights.find(d=>d.lightEntity===r)?.lightName??r),c=l.length===0?"No lights":l.length===1?l[0]:`${l.length} lights`;return o`<span class="up-badge custom-badge" title=${l.join(", ")}>${c}</span>`}_renderCustomEventList(e){let t=e.customEvents;return o`
      <details
        class="collapsible-section custom-events-section"
        ?open=${this._customListOpen}
        @toggle=${n=>this._customListOpen=n.target.open}
      >
        <summary>Custom Events (${t.length})</summary>
        ${t.length===0?o`<p class="muted">No custom events yet.</p>`:o`<div class="custom-list">
              ${t.map(n=>o`
                  <div class="custom-row ${n.expired?"expired":""}">
                    <span class="up-icon">${Ae[n.eventType]??"\u{1F382}"}</span>
                    <span class="up-name">${n.name}</span>
                    <span class="custom-dates">${this._customDateSummary(n)}</span>
                    <span class="up-badge custom-badge">${xe[n.mode]}</span>
                    ${this._renderLightsBadge(n.allLights,n.lights,e)}
                    <span class="up-chips">
                      ${n.colors.map(l=>o`<span class="up-chip" style="background:${l}"></span>`)}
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
    `}_renderCustomModal(e){let t=this._customDraft,n=(r,d)=>o`
      <select .value=${String(r)} @change=${m=>d(Number(m.target.value))}>
        ${fe.map((m,h)=>o`<option value=${h+1} ?selected=${h+1===r}>${m}</option>`)}
      </select>
    `,l=(r,d)=>o`
      <input
        type="number"
        min="1"
        max="31"
        class="ce-day"
        .value=${String(r)}
        @input=${m=>d(Number(m.target.value))}
      />
    `,c=(r,d,m)=>o`
      <label class="ce-radio">
        <input
          type="radio"
          name="ce-mode"
          .checked=${t.mode===r}
          @change=${()=>this._updateDraft({mode:r})}
        />
        <span><strong>${d}</strong><br /><span class="muted">${m}</span></span>
      </label>
    `;return o`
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
              ${Re.map(r=>o`<option value=${r.value} ?selected=${r.value===t.eventType}>${r.label}</option>`)}
            </select>
          </div>

          <div class="ce-field" id="ce-colors">
            <label>Colors (up to ${v.MAX_COLORS}; several cycle every 60 seconds)</label>
            ${this._renderColorEditor(t.colors,t.pickerValue,r=>this._updateDraft({colors:r}),r=>this._updateDraft({pickerValue:r}))}
          </div>

          <div class="ce-field">
            <label>Dates</label>
            <div class="ce-inline">
              ${n(t.startMonth,r=>this._updateDraft({startMonth:r}))}
              ${l(t.startDay,r=>this._updateDraft({startDay:r}))}
              <span class="muted">to</span>
              ${n(t.endMonth,r=>this._updateDraft({endMonth:r,endTouched:!0}))}
              ${l(t.endDay,r=>this._updateDraft({endDay:r,endTouched:!0}))}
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
              ${t.startTime!==null?o`<input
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
              ${t.endTime!==null?o`<input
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
            ${t.allLights?u:o`<div class="ce-light-list">
                  ${e.lights.map(r=>o`<label class="ce-radio-inline">
                      <input
                        type="checkbox"
                        .checked=${t.lights.includes(r.lightEntity)}
                        @change=${d=>{let m=d.target.checked,h=t.lights.filter(b=>b!==r.lightEntity);this._updateDraft({lights:m?[...h,r.lightEntity]:h})}}
                      />
                      ${r.lightName}
                    </label>`)}
                </div>`}
          </div>

          <div class="ce-field">
            <label>How it plays with other events</label>
            ${c("override","Override everything","Beats every built-in event, including sacred and vigil nights.")}
            ${t.mode==="override"?o`<div class="ce-sub">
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
              @input=${r=>this._updateDraft({priority:Number(r.target.value)})}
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
    `}_formatEventDate(e){return new Date(`${e}T00:00:00`).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}_renderNotes(e){let{notes:t}=e;return!t.enabled||t.notes.length===0?u:o`
      <section class="notes-card" aria-label="On this day">
        <div class="notes-header">
          <h2>On This Day</h2>
          ${this._isAdmin?o`<button
                class="link-btn"
                @click=${()=>this._toggleSwitch(t.switchEntityId,!0)}
                title="Stop showing daily notes"
              >
                Hide notes
              </button>`:u}
        </div>
        ${t.notes.map(n=>o`<div class="note">
            <div class="note-event"><span aria-hidden="true">${n.icon}</span> ${n.event}</div>
            <p class="note-text">${n.text}</p>
          </div>`)}
      </section>
    `}_renderNotesOffer(e){let{notes:t}=e;return t.enabled||!t.switchEntityId||!this._isAdmin?u:o`<button
      class="link-btn notes-offer"
      @click=${()=>this._toggleSwitch(t.switchEntityId,!1)}
    >
      📖 Show a short note about each holiday
    </button>`}_renderUpcomingRow(e,t){let n=e.permanentSkip,l=e.tonightSkip,c=e.customId?t.customEvents.find(r=>r.id===e.customId)??null:null;return o`
      <div class="upcoming-row ${e.isToday?"today":""} ${n?.isOn?"skipped":""}">
        <span class="up-date">${e.isToday?"TODAY":this._formatEventDate(e.date)}</span>
        <span class="up-icon">${e.icon}</span>
        <span class="up-name">${e.name}</span>
        ${c?o`<span class="up-badge custom-badge">${xe[c.mode]}</span>
              ${this._renderLightsBadge(c.allLights,c.lights,t)}`:o`<span class="up-badge">${e.category}</span>`}
        <span class="up-chips">
          ${e.colors.map(r=>o`<span class="up-chip" style="background:${r}"></span>`)}
        </span>
        ${e.isToday&&!c&&!n?.isOn&&!l?.isOn?o`<button
              class="up-action-btn ${e.isPicked?"active":""}"
              @click=${()=>this._setTonightPick(e.name)}
              title=${e.isPicked?"Clear -- resume split":"Pick this event tonight"}
            >
              ${e.isPicked?"\u2605":"\u2606"}
            </button>`:u}
        ${this._isAdmin?c?o`<button
              class="up-action-btn"
              @click=${()=>this._openCustomModal(c,!0)}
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
        ${l?o`<button
              class="up-action-btn ${l.isOn?"active":""}"
              @click=${()=>this._toggleSwitch(l.entityId,l.isOn)}
              title=${l.isOn?"Skipped tonight -- click to restore":"Skip for tonight only (resets at midnight)"}
            >
              🌙
            </button>`:u}
        ${n&&(this._isAdmin||n.isOn)?o`<button
              class="up-action-btn ${n.isOn?"active":""}"
              ?disabled=${!this._isAdmin}
              @click=${()=>this._toggleSwitch(n.entityId,n.isOn)}
              title=${this._isAdmin?n.isOn?"Re-enable -- this event will run again":"Permanently skip this event":"Skipped permanently -- an admin can turn it back on"}
            >
              ${n.isOn?"\u2298":"\u25CB"}
            </button>`:u}
        ${c&&this._isAdmin?o`<button class="up-action-btn" title="Edit" @click=${()=>this._openCustomModal(c)}>
                ✏️
              </button>
              <button class="up-action-btn" title="Delete" @click=${()=>this._deleteCustomEvent(c)}>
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
    `}_orbColor(e){let t=this.hass?.states[e.lightEntity],n=t?.state==="on";if(n){let c=t.attributes.entity_id,d=(Array.isArray(c)?c.map(b=>this.hass?.states[String(b)]).find(b=>b?.state==="on"):void 0)??t,m=d.attributes.rgb_color;if(Array.isArray(m)&&m.length===3)return{color:We(m),isOn:n};let h=d.attributes.color_temp_kelvin;if(h!=null)return{color:te(h),isOn:n}}let l=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return{color:e.currentColors[l??0],isOn:n}}_renderOrb(e,t){let{color:n,isOn:l}=this._orbColor(e),c=l&&!e.overrideSource&&e.currentColors.length>=De,r=n?`background: radial-gradient(circle at 38% 30%, rgba(255,255,255,.45) 0%, ${n} 45%, rgba(0,0,0,.5) 100%); box-shadow: 0 0 ${t==="full"?"24px":"12px"} ${we(n,.627)}, 0 0 ${t==="full"?"46px":"23px"} ${we(n,.208)};`:"";return o`<div
      class="orb ${t} ${c?"spinning":""} ${l?"":"idle"}"
      style=${r}
      title=${l?"What this light is showing now":"Light is off -- showing tonight's color"}
    ></div>`}_renderLightGrid(e){return e.lights.length===0?o`<div class="empty-state">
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
      ${e.lights.map((n,l)=>o`<div class="glance-row">
          <button
            class="light-card compact glance-target"
            title="Jump to ${n.lightName}"
            @click=${()=>this._scrollToLight(n.lightEntity)}
          >
            ${this._renderCompactContent(n)}
          </button>
          ${this._isAdmin?this._renderGlanceMove(n,l,t):u}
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
          </div>`}_scrollToLight(e){this.shadowRoot?.querySelector(`.light-card[data-light-entity="${CSS.escape(e)}"]`)?.scrollIntoView({behavior:"smooth",block:"start"})}_moveLight(e,t){this.hass.callService("chromacal","move_light",{light_entity:e,direction:t})}get _canExpandLights(){return!0}_toggleExpanded(e){this._expandedLights=this._expandedLights.includes(e)?this._expandedLights.filter(t=>t!==e):[...this._expandedLights,e]}_renderLightCard(e){let t=this.narrow&&this._canExpandLights,n=t&&this._expandedLights.includes(e.lightEntity);if(this.narrow&&!n)return o`<div class="light-card compact" data-light-entity=${e.lightEntity}>
        ${t?o`<button
              class="compact-open"
              title="Show schedule and controls"
              aria-expanded="false"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ${this._renderCompactContent(e)}<span class="compact-chevron">▾</span>
            </button>`:this._renderCompactContent(e)}
        ${e.forceWhiteEntityId?e.overrideSource==="force_white"?o`<button class="force-white-btn active" @click=${()=>this._resumeLight(e.lightEntity)}>
                Stop White
              </button>`:o`<button class="force-white-btn" @click=${()=>this._fireForceWhiteCustom(e.lightEntity)}>
                Force White
              </button>`:u}
      </div>`;let l=new Date().getHours()+new Date().getMinutes()/60,c=pe(e,l),r=me(e,l,c,this._timelineGapPct(e.lightEntity)),d=r.some(g=>g.row===1&&!g.bare),m=P(e),h=ue(e),b=H(e,l);return o`
      <div class="light-card" data-light-entity=${e.lightEntity}>
        ${n?o`<button
              class="compact-close"
              aria-expanded="true"
              @click=${()=>this._toggleExpanded(e.lightEntity)}
            >
              ▴ Show less
            </button>`:u}
        <div class="card-top">
          ${this._renderOrb(e,"full")}
          <div class="card-info">
            <span class="light-name-eyebrow">${e.lightName}</span>
            <span class="event-name-headline">${e.currentEventName??"No active event"}</span>
            ${e.currentStart&&e.currentEnd?o`<span class="event-time-range"
                  >${N(e.currentStart,e.currentEnd)}</span
                >`:u}
          </div>
        </div>
        ${this._renderColorBreakdown(e)}
        ${e.segments.length>0?o`<div class="timeline-wrapper ${d?"two-rows":""}">
              <div class="timeline">
                ${m?(()=>{let{leftPct:g,widthPct:M}=V(m.startTime,m.endTime,c);return M>0?o`<div
                            class="timeline-seg fade-in"
                            style="left:${g}%; width:${M}%; background:linear-gradient(to right, transparent, ${m.color})"
                            title="Fading in (${N(m.startTime,m.endTime)})"
                          ></div>`:u})():u}
                ${h?(()=>{let{leftPct:g,widthPct:M}=V(h.startTime,h.endTime,c),T=b>=x(h.startTime)&&b<x(h.endTime);return o`<div
                        class="timeline-seg warm ${T?"current":""}"
                        style="left:${g}%; width:${M}%; background:${A(e).color}"
                        title="${A(e).label} (${N(h.startTime,h.endTime)})"
                      ></div>`})():u}
                ${e.segments.map(g=>{let{leftPct:M,widthPct:T}=V(g.startTime,g.endTime,c),O=g.name===e.currentEventName;return o`<div
                    class="timeline-seg ${O?"current":""}"
                    style="left:${M}%; width:${T}%; background:${g.colors[0]??"var(--cc-s2)"}"
                    title="${g.name} (${N(g.startTime,g.endTime)})"
                  ></div>`})}
              </div>
              <div class="timeline-marks">
                ${r.map(g=>o`
                    <div
                      class="tl-mark ${g.align} ${g.label==="NOW"?"now":""} ${g.row===1?"row1":""}"
                      style="left:${g.leftPct}%"
                    >
                      <div class="tl-mark-line"></div>
                      ${g.bare?u:o`<span class="tl-mark-lbl ${g.emphasize?"hl":""}"
                              >${g.label}</span
                            ><span class="tl-mark-lbl ${g.emphasize?"hl":""}">${I(g.time)}</span>`}
                    </div>
                  `)}
              </div>
            </div>
            ${e.fadeOut!==null&&e.fadeOut>0?o`<div class="tl-fade-row">
                  <span class="tl-fi-in"></span>
                  <span class="tl-fi-out" title="Lights dim to off over this duration"
                    >◂ ${F(e.fadeOut)} dim out</span
                  >
                </div>`:u}`:u}
        ${this._renderScheduleList(e,l)}
        ${this._renderQuickControls(e)}
      </div>
    `}_renderColorBreakdown(e){if(e.currentColors.length===0)return u;let t=e.activeColorEvent===e.currentEventName?e.activeColorIndex:null;return o`
      <div class="color-breakdown">
        ${e.currentColors.map((n,l)=>{let c=l===t,r=parseInt(n.replace("#",""),16),d=`${r>>16&255}, ${r>>8&255}, ${r&255}`;return o`<div class="cb-row ${c?"on":""}">
            <span class="cb-swatch" style="background:${n}"></span>
            <span class="cb-hex">${n.toUpperCase()}</span>
            <span class="cb-rgb">rgb(${d})</span>
            <span class="cb-state">${c?"ON":"OFF"}</span>
          </div>`})}
      </div>
    `}_renderQuickControls(e){let t=e.overrideSource==="test_tonight",n=e.overrideSource==="color_override",l=e.overrideSource==="force_white",c=this._forceWhiteKelvin[e.lightEntity]??ne[1].value,r=this._forceWhiteHold[e.lightEntity]??be;return o`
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
            class="qc-btn qc-btn-force-white ${l?"active":""}"
            @click=${()=>l?this._resumeLight(e.lightEntity):this._fireForceWhiteCustom(e.lightEntity)}
          >
            <span class="qc-icon">${l?"\u23F9\uFE0F":"\u{1F4A1}"}</span>
            <span>${l?"Stop White":"Force White"}</span>
            <select
              class="qc-kelvin-sel"
              @click=${d=>d.stopPropagation()}
              @change=${d=>this._onForceWhiteKelvinChange(e.lightEntity,d)}
              .value=${String(c)}
            >
              ${ne.map(d=>o`<option value=${d.value} ?selected=${d.value===c}>${d.label}</option>`)}
            </select>
            <select
              class="qc-kelvin-sel"
              title="How long to hold white before the schedule resumes"
              @click=${d=>d.stopPropagation()}
              @change=${d=>this._onForceWhiteHoldChange(e.lightEntity,d)}
              .value=${String(r)}
            >
              ${ve.map(d=>o`<option value=${d.value} ?selected=${d.value===r}>Hold: ${d.label}</option>`)}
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
              ${ve.map(t=>o`<option value=${t.value} ?selected=${t.value===e.duration}>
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
    `}_renderScheduleList(e,t){let n=H(e,t),l=(b,g)=>({kind:"point",label:b,time:I(g),done:n>=x(g)}),c=[];e.sunsetHour!==null&&c.push(l("Lights On",D(e.sunsetHour))),e.sunsetFadeEnabled&&e.sunsetHour!==null&&e.sunsetFadeOffsetMin!==null&&c.push(l("HA Fade-In Starts",D(e.sunsetHour-e.sunsetFadeOffsetMin/60)));let r=e.segments[0];r&&c.push(l("ChromaCal Colors Fire",r.startTime)),e.fadeIn!==null&&c.push({kind:"feature",label:"Color Fade-In",value:F(e.fadeIn),isOn:e.fadeIn>0});for(let b of e.segments){let g=x(b.startTime),M=x(b.endTime);c.push({kind:"segment",label:b.name,time:N(b.startTime,b.endTime),done:n>=M,active:n>=g&&n<M,color:b.colors[0]??null})}let d=ee(e);e.warmwhiteEnabled&&d!==null&&c.push(l("Warm White",d)),c.push({kind:"feature",label:A(e).label,value:e.warmwhiteTime!==null?I(e.warmwhiteTime):"\u2014",isOn:e.warmwhiteEnabled}),e.fadeOut!==null&&c.push({kind:"feature",label:"Dim Out",value:F(e.fadeOut),isOn:e.fadeOut>0}),e.scheduleEndTime!==null&&c.push(l("Lights Off",e.scheduleEndTime)),c.push({kind:"feature",label:"Verify Off",value:e.scheduleEndTime!==null?I(Z(e.scheduleEndTime,30)):"\u2014",isOn:e.verifyOffEnabled});let m=e.warmwhiteEnabled?J(n,d):null,h=J(n,e.scheduleEndTime);return o`
      <div class="schedule-list">
        ${e.overrideSource?o`<div class="schedule-override-banner">
              ${He[e.overrideSource]??e.overrideSource} active — overriding
              the schedule below
            </div>`:u}
        ${m||h?o`<div class="schedule-countdowns">
              ${m?o`<span>${m} until ${I(d)}</span>`:u}
              ${h?o`<span>${h} until ${I(e.scheduleEndTime)}</span>`:u}
            </div>`:u}
        ${c.map(b=>this._renderScheduleRow(b))}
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
    </div>`}};v.MAX_COLORS=6,v.styles=[re,se,L`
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
    `],w([W({attribute:!1})],v.prototype,"hass",2),w([W({type:Boolean})],v.prototype,"narrow",2),w([W({attribute:!1})],v.prototype,"panel",2),w([$()],v.prototype,"_themePreset",2),w([$()],v.prototype,"_skipFilter",2),w([$()],v.prototype,"_manageSkipsOpen",2),w([$()],v.prototype,"_controlsOpen",2),w([$()],v.prototype,"_houseViewOpen",2),w([$()],v.prototype,"_houseViewLoadFailed",2),w([$()],v.prototype,"_colorModalEvent",2),w([$()],v.prototype,"_colorModalColors",2),w([$()],v.prototype,"_colorModalPickerValue",2),w([$()],v.prototype,"_customDraft",2),w([$()],v.prototype,"_customError",2),w([$()],v.prototype,"_customSaving",2),w([$()],v.prototype,"_customListOpen",2),w([$()],v.prototype,"_forceWhiteKelvin",2),w([$()],v.prototype,"_forceWhiteHold",2),w([$()],v.prototype,"_quickColorOverride",2),w([$()],v.prototype,"_clockText",2),w([$()],v.prototype,"_expandedLights",2),v=w([q("chromacal-panel")],v);var R=class extends v{constructor(){super(),this.narrow=!0}setConfig(s){}get _canExpandLights(){return!1}static getStubConfig(){return{}}getCardSize(){return this.hass?Math.max(1,z(this.hass).lights.length):1}getGridOptions(){return{rows:"auto",columns:12,min_columns:6}}render(){if(!this.hass)return u;Y(j(this.hass.locale));let s=z(this.hass);return o`
      <ha-card header="ChromaCal">
        <div class="card-content">${this._renderLightGrid(s)}</div>
      </ha-card>
    `}};R.styles=[...v.styles,L`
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
    `],R=w([q("chromacal-card")],R);window.customCards=window.customCards||[];window.customCards.push({type:"chromacal-card",name:"ChromaCal",description:"Compact status for your ChromaCal lights."});export{R as ChromaCalCard,v as ChromaCalPanel};
