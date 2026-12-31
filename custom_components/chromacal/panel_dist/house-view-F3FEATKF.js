import{a as c,b as I,d as v,h as j,i as W,j as V,k as x,l as b,m as X,n as C,p as R}from"./chunk-2ZWAKG44.js";import{a as m}from"./chunk-JFKSI6I7.js";function ct(_,u=location.href){let t;try{t=new URL(_,u)}catch{return!1}return t.protocol==="blob:"||t.protocol==="data:"?!0:t.origin===new URL(u).origin&&t.pathname.startsWith("/local/")}function Y(_,u){let t=new _.LoadingManager;return t.setURLModifier(e=>{if(ct(e))return e;throw u?.(),new Error("ChromaCal blocked a file this 3D model tried to load from another address.")}),t}function q(_){let u=_?.states["sun.sun"],t=u?.attributes?.elevation;if(typeof t=="number")return Math.min(1,Math.max(0,(t+5)/10));if(u?.state==="above_horizon")return 1;if(u?.state==="below_horizon")return 0;let e=new Date().getHours();return e>=7&&e<18?1:0}var dt=`
uniform vec3 uFrom;
uniform vec3 uTo;
uniform float uRadius;
varying vec2 vAt;
varying float vLength;
void main() {
  vec3 a = (viewMatrix * vec4(uFrom, 1.0)).xyz;
  vec3 b = (viewMatrix * vec4(uTo, 1.0)).xyz;
  vec2 along = b.xy / max(-b.z, 0.001) - a.xy / max(-a.z, 0.001);
  vec2 dir = length(along) > 0.0001 ? normalize(along) : vec2(1.0, 0.0);
  vec3 at = position.x < 0.0 ? a : b;
  at.xy += (dir * position.x + vec2(-dir.y, dir.x) * position.y) * uRadius;
  vLength = length(b.xy - a.xy);
  vAt = vec2(position.x < 0.0 ? -uRadius : vLength + uRadius, position.y * uRadius);
  // Toward the camera, or the wall behind the fixture would cut it in half.
  at *= 1.0 - uRadius / max(length(at), uRadius * 2.0);
  gl_Position = projectionMatrix * vec4(at, 1.0);
}`,pt=`
uniform vec3 uColor;
uniform float uRadius;
uniform float uPower;
varying vec2 vAt;
varying float vLength;
void main() {
  float away = length(vec2(vAt.x - clamp(vAt.x, 0.0, vLength), vAt.y)) / uRadius;
  float soft = 1.0 - min(away, 1.0);
  gl_FragColor = vec4(uColor, soft * soft * uPower);
  #include <colorspace_fragment>
}`,ut=`
uniform int uGlowCount;
uniform vec3 uGlowFrom[40];
uniform vec3 uGlowTo[40];
uniform vec3 uGlowColor[40];
uniform float uGlowReach;
uniform float uGlowCore;
uniform float uGlowTint;
uniform float uGlowDay;
varying vec3 vGlowAt;
`,gt=`
vec3 glowSunny = 1.0 - pow(1.0 - clamp(outgoingLight, 0.0, 1.0), vec3(2.3, 2.2, 1.95));
outgoingLight = mix(outgoingLight * vec3(0.5, 0.56, 0.74), glowSunny, uGlowDay);
`,mt=`
if (uGlowCount > 0) {
  vec3 glowNormal = normalize(cross(dFdx(vGlowAt), dFdy(vGlowAt)));
  if (dot(glowNormal, cameraPosition - vGlowAt) < 0.0) glowNormal = -glowNormal;
  vec3 spill = vec3(0.0);
  for (int i = 0; i < 40; i++) {
    if (i >= uGlowCount) break;
    vec3 along = uGlowTo[i] - uGlowFrom[i];
    float t = clamp(dot(vGlowAt - uGlowFrom[i], along) / max(dot(along, along), 1e-6), 0.0, 1.0);
    vec3 toLight = uGlowFrom[i] + along * t - vGlowAt;
    float far = length(toLight);
    if (far >= uGlowReach) continue;
    float fade = 1.0 - far / uGlowReach;
    // Fixtures sit right on the wall, so light that only grazes it counts too.
    float facing = clamp(dot(glowNormal, toLight / max(far, 1e-5)) * 0.65 + 0.45, 0.0, 1.0);
    spill += uGlowColor[i] * fade * fade * facing / (1.0 + far / uGlowCore * 0.35);
  }
  float most = max(spill.r, max(spill.g, spill.b));
  if (most > 0.001) {
    if (uGlowTint > 0.5) {
      // On paper, adding light would only make white whiter: tint it.
      float tone = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
      outgoingLight = mix(outgoingLight, spill / most * (0.3 + 0.7 * tone), min(most * 1.3, 0.8));
    } else {
      // The wall's own color gives way a little, or red turns pink on it.
      outgoingLight = outgoingLight * (1.0 - min(most * 1.1, 0.62)) + spill * (0.16 + diffuseColor.rgb * 1.3);
    }
  }
}
`,O=class{constructor(u,t,e,i){this._three=u;this._scene=t;this._onPaper=i;this._halos=[];let r=()=>Array.from({length:40},()=>new u.Vector3);this._uniforms={uGlowCount:{value:0},uGlowFrom:{value:r()},uGlowTo:{value:r()},uGlowColor:{value:Array.from({length:40},()=>new u.Color)},uGlowReach:{value:e*.15},uGlowCore:{value:e*.022},uGlowTint:{value:i?1:0},uGlowDay:{value:0}},this._shape=new u.PlaneGeometry(2,2),this._haloRadius=e*.032}set day(u){this._uniforms.uGlowDay.value=u}light(u,t){let e=new Set(u.flatMap(i=>i.material));for(let i of e){let r=t&&i.isMeshBasicMaterial===!0;i.onBeforeCompile=o=>{Object.assign(o.uniforms,this._uniforms),o.vertexShader=`varying vec3 vGlowAt;
${o.vertexShader}`.replace("#include <project_vertex>",`#include <project_vertex>
          vec4 glowAt = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            glowAt = instanceMatrix * glowAt;
          #endif
          vGlowAt = (modelMatrix * glowAt).xyz;`),o.fragmentShader=(ut+o.fragmentShader).replace("#include <opaque_fragment>",`${r?gt:""}${mt}
#include <opaque_fragment>`)},i.customProgramCacheKey=()=>r?"chromacal-glow-sky":"chromacal-glow",i.needsUpdate=!0}}show(u,t){let e=t>0?u.filter(r=>r.strength>0):[],i=1;if(e.length>40){i=Math.min(2,e.length/40);let r=e;e=Array.from({length:40},(o,s)=>r[Math.floor(s*r.length/40)])}this._uniforms.uGlowCount.value=e.length,e.forEach((r,o)=>{this._uniforms.uGlowFrom.value[o].copy(r.from),this._uniforms.uGlowTo.value[o].copy(r.to),this._uniforms.uGlowColor.value[o].copy(r.color).multiplyScalar(r.strength*t*i);let s=this._halos[o]??=this._makeHalo();s.visible=!0;let{uniforms:n}=s.material;n.uFrom.value.copy(r.from),n.uTo.value.copy(r.to),n.uColor.value.copy(r.color),n.uPower.value=Math.min(1,.34*r.strength*t)});for(let r of this._halos.slice(e.length))r.visible=!1}_makeHalo(){let u=this._three,t=new u.Mesh(this._shape,new u.ShaderMaterial({uniforms:{uFrom:{value:new u.Vector3},uTo:{value:new u.Vector3},uColor:{value:new u.Color},uRadius:{value:this._haloRadius},uPower:{value:0}},vertexShader:dt,fragmentShader:pt,transparent:!0,depthWrite:!1,side:u.DoubleSide,blending:this._onPaper?u.NormalBlending:u.AdditiveBlending}));return t.frustumCulled=!1,t.renderOrder=10,this._scene.add(t),t}};function K(_,u){u.updateWorldMatrix(!0,!1);let t=u.geometry.getAttribute("position"),e=Math.max(1,Math.floor(t.count/400)),i=[];for(let h=0;h<t.count;h+=e)i.push(new _.Vector3().fromBufferAttribute(t,h).applyMatrix4(u.matrixWorld));let r=new _.Box3().setFromPoints(i).getCenter(new _.Vector3),o=h=>i.reduce((p,w)=>w.distanceToSquared(h)>p.distanceToSquared(h)?w:p,i[0]??h),s=o(r),n=o(s).clone().sub(s),a=n.length();if(!(a>0))return{from:r,to:r.clone()};n.divideScalar(a);let l=0;for(let h of i){let p=h.clone().sub(r);l=Math.max(l,p.addScaledVector(n,-p.dot(n)).length())}let d=Math.max(0,a/2-l);return{from:r.clone().addScaledVector(n,-d),to:r.clone().addScaledVector(n,d)}}var vt="chromacal",J=5;function $(_,u){if(!u)return{color:"#888888",isOn:!1,bright:0};let t=_.states[u];if(!t)return{color:"#888888",isOn:!1,bright:0};if(!(t.state==="on"))return{color:"#333333",isOn:!1,bright:0};let i=R(_,u).map(n=>_.states[n]).find(n=>n?.state==="on"&&Array.isArray(n.attributes.rgb_color))??t,r=i.attributes.rgb_color,o=i.attributes.brightness,s=typeof o=="number"?.25+.75*Math.min(1,Math.max(0,o/255)):1;return{color:r?`rgb(${r.join(",")})`:"#f59e0b",isOn:!0,bright:s}}var _t=2.2,Q=.6,Z=30,tt=.0065,ft=.05,wt=.45,bt=48e3,D=360,yt=6e5,xt=1500,Et=.012,et=5,Mt=384,kt=.03,Pt=.005,St=100,it="/api/chromacal/house_files",Tt="/api/chromacal/house_files_remove_www_original",G="chromacal-house-view-mode",rt="chromacal-house-view-place-light",ot=/^\/api\/chromacal\/house_files\/[a-z0-9][a-z0-9._-]{0,79}$/,$t={"2d":".png,.jpg,.jpeg,.webp,.gif","3d":".glb"},Rt={plain:[.5,1.7],toon:[1.15,1.9],night:"#a9bdf0",day:"#ffffff"},Lt={plain:[.6,2.6],toon:[1.25,2.7],night:"#c3d0ff",day:"#fff0d2"},Ht=.6,st={r:1,g:1,b:1},Ot="chromacal-house-view-camera:",nt=_=>Math.min(1,Math.max(0,_)),L=_=>Math.round(_*1e4)/1e4;function F(_,u,t){let e=(o,s)=>{let n=_.map(a=>a[s]);return Math.min(1-Math.max(...n),Math.max(-Math.min(...n),o))},[i,r]=[e(u,0),e(t,1)];return _.map(o=>[L(o[0]+i),L(o[1]+r)])}var B=(_,u)=>JSON.stringify(_)===JSON.stringify(u),g=class extends W{constructor(){super(...arguments);this.lights=[];this._pathInput="";this._loadError=null;this._loading=!1;this._dragging=null;this._movedTo={};this._drawing=null;this._lineDrag=null;this._movedLines={};this._sizePreview={};this.display=!1;this.still=!1;this.view="";this.look="";this.tint="";this.paper="";this.fill=!1;this.zoom=100;this.glow=100;this.sway=!1;this.calm=!1;this._houseCorners=null;this._handPlaced=!1;this._sway=0;this._swayClock=0;this._needsDraw=!0;this._lastDraw=0;this._threeMod=null;this._GLTFLoaderCtor=null;this._OrbitControlsCtor=null;this._scene=null;this._camera=null;this._renderer=null;this._controls=null;this._raycaster=null;this._model3d=null;this._markerMeshes=new Map;this._animId=null;this._resizeObserver=null;this._pointerDownPos=null;this._loaded3dPath=null;this._modelScale=10;this._drag3dId=null;this._matches=[];this._matchRow=[];this._matchClicked=null;this._matchOutlines=[];this._files=null;this._uploading=!1;this._helpOpen=!1;this._privateDone=null;this._localMode=null;this._blobSrc=null;this._blobLoading=null;this._placeChoice=null;this._openGroups=new Set;this._hoverIds=[];this._pickedId=null;this._dragPart=void 0;this._lamps=null;this._daylight=-1;this._glow=null;this._litParts=new Map;this._animate=(t=0)=>{this._animId=requestAnimationFrame(this._animate);let e=this.sway||this._sway!==0;if(e&&t-this._lastDraw<32)return;e&&this._swayHouse(t);let i=this._controls?.update()??!1;this.display&&!i&&!this._needsDraw&&t-this._lastDraw<1e3||(this._needsDraw=!1,this._lastDraw=t,this._applyHighlight3d(t),this._renderer&&this._scene&&this._camera&&this._renderer.render(this._scene,this._camera))}}connectedCallback(){super.connectedCallback();try{let t=localStorage.getItem(G);this._localMode=t==="2d"||t==="3d"?t:null,this._placeChoice=localStorage.getItem(rt)}catch{this._localMode=null}this._pathInput=this.model?this._modePath:"",this.hasUpdated&&this.requestUpdate()}get shownView(){return this._mode}get _mode(){return this.view?this.view:this._localMode??this.model?.mode??"2d"}get _modePath(){return this.model?this._mode==="3d"?this.model.path3d:this.model.path2d:""}_switchView(t){if(t!==this._mode){this._drawing=null,this._localMode=t;try{localStorage.setItem(G,t)}catch{}this._loadError=null,this._loaded3dPath=null,this._pathInput=this._modePath}}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene(),this._loaded3dPath=null,this._blobSrc&&URL.revokeObjectURL(this._blobSrc.url),this._blobSrc=null}willUpdate(t){if(t.has("model")&&this.model){let i=new Map(this.model.markers.map(o=>[o.id,o])),r=(o,s)=>Object.fromEntries(Object.entries(o).filter(([n,a])=>{let l=i.get(n);return l!==void 0&&!s(l,a)}));this._movedTo=r(this._movedTo,(o,s)=>o.x===s.x&&o.y===s.y&&o.z===s.z&&(s.part===void 0||o.part===s.part)),this._movedLines=r(this._movedLines,(o,s)=>B(o.points,s)),this._sizePreview=r(this._sizePreview,(o,s)=>o.size===s)}t.has("zoom")&&this._onResize(),t.has("glow")&&this._updateGlow(),t.has("model")&&this.model&&!t.get("model")&&(this._pathInput=this._modePath);let e=t.get("model");e&&this.model&&(this._mode==="3d"?e.path3d:e.path2d)!==this._modePath&&(this._loadError=null,this._drawing=null)}get _path(){let t=this._modePath;return ot.test(t)||t.startsWith("/local/")&&!t.split("/").includes("..")&&!t.includes("//")?t:""}firstUpdated(){this._refreshFiles()}updated(t){if(this.model&&this._mode==="2d"&&this._ensureImageSource(),this.model&&this._mode==="3d"&&this._path){let e=["look","tint","paper"].some(i=>t.has(i)&&t.get(i)!==void 0);this.isConnected&&(this._loaded3dPath!==this._path||e?this._loadModel(this._path):t.has("model")&&this._syncMarkerMeshes())}t.has("hass")&&this.model&&this._mode==="3d"&&(this._updateDaylight(),this._updateLiveMarkerColors3d())}_callService(t,e){this.hass.callService(vt,t,e)}_isUpload(t){return ot.test(t)}async _sourceUrl(t){if(!this._isUpload(t))return t;if(this._blobSrc?.path===t)return this._blobSrc.url;if(!this.hass?.fetchWithAuth)throw new Error("This Home Assistant version can't load uploaded files.");let e=await this.hass.fetchWithAuth(t);if(!e.ok)throw new Error(e.status===404?"That uploaded file no longer exists.":`Could not load the file (${e.status}).`);let i=URL.createObjectURL(await e.blob());return this._blobSrc&&URL.revokeObjectURL(this._blobSrc.url),this._blobSrc={path:t,url:i},i}_ensureImageSource(){let t=this._path;!t||!this._isUpload(t)||this._blobSrc?.path===t||this._blobLoading===t||(this._blobLoading=t,this._sourceUrl(t).then(()=>this._loadError=null).catch(e=>this._loadError=e instanceof Error?e.message:String(e)).finally(()=>this._blobLoading=null))}async _refreshFiles(){if(!(!this._canEdit||!this.hass?.fetchWithAuth))try{let t=await this.hass.fetchWithAuth(it);if(!t.ok)return;let e=await t.json();this._files={uploaded:e.uploaded??[],www:e.www??[],maxBytes:e.max_bytes??0}}catch{}}async _upload(t){let e=t.target,i=e.files?.[0];e.value="",i&&await this._uploadFile(i)}async _makePrivate(t){if(!t.startsWith("/local/"))return;let e=decodeURIComponent(t.split("/").pop()??"");if(this._privateDone=null,/\.(svg|gltf)$/i.test(e)){this._loadError=e.toLowerCase().endsWith(".svg")?"SVG pictures can't be stored privately. Save it as a PNG or JPG, then use Upload.":".gltf models can't be stored privately. Export it as a single .glb file, then use Upload.";return}this._uploading=!0;try{let i=await fetch(t,{cache:"no-store"});if(!i.ok)throw new Error(`Could not read ${e} (${i.status}).`);let r=await i.blob(),o=await this._uploadFile(new File([r],e,{type:r.type}),t);o&&(this._privateDone={path:t,copy:o,removed:!1})}catch(i){this._loadError=i instanceof Error?i.message:String(i)}finally{this._uploading=!1}}async _removeWwwOriginal(){let t=this._privateDone;if(!t||!this.hass?.fetchWithAuth)return;let e=t.path.slice(7);if(!confirm(`Delete ${e} from your www folder? ChromaCal keeps its private copy, but a photo's date, location and any video in it are not in that copy.`))return;let i=await this.hass.fetchWithAuth(Tt,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t.path,copy:t.copy})});if(!i.ok&&i.status!==404){let r=(await i.text()).trim();this._loadError=r&&r.length<200?r:`Could not remove ${e} (${i.status}).`;return}this._privateDone={...t,removed:!0},await this._refreshFiles()}async _uploadFile(t,e){if(!this.hass?.fetchWithAuth)return null;if(this._files?.maxBytes&&t.size>this._files.maxBytes)return this._loadError=`That file is ${(t.size/1048576).toFixed(1)} MB. The limit is ${Math.round(this._files.maxBytes/1048576)} MB.`,null;this._uploading=!0,this._loadError=null;try{let i=new FormData;i.append("file",t,t.name);let r=await this.hass.fetchWithAuth(it,{method:"POST",body:i});if(!r.ok){let s=(await r.text()).trim();throw new Error(s&&s.length<200?s:`Upload failed (${r.status}).`)}let o=await r.json();return await this._refreshFiles(),this._pathInput=o.url,this._setHouseView(o.kind,o.url,e),o.name??o.url.split("/").pop()??null}catch(i){return this._loadError=i instanceof Error?i.message:String(i),null}finally{this._uploading=!1}}async _deleteUpload(t){if(!this._isUpload(t)||!this.hass?.fetchWithAuth)return;let e=t.split("/").pop();if(!confirm(`Delete ${e}? The picture/model is gone for good. Its markers are kept: they come back if you upload a file with the same name, and you can copy them to another one.`))return;let i=await this.hass.fetchWithAuth(t,{method:"DELETE"});if(!i.ok&&i.status!==404){this._loadError=`Could not delete ${e} (${i.status}).`;return}await this._refreshFiles();for(let r of["2d","3d"])(r==="3d"?this.model.path3d:this.model.path2d)===t&&this._setHouseView(r,"")}_onPick(t){let e=t.target.value;if(!e)return;this._pathInput=e;let i=[...this._files?.uploaded??[],...this._files?.www??[]].find(r=>r.url===e)?.kind;this._setHouseView(i??this._mode,e)}_setHouseView(t,e,i){if(t!==this._mode&&(this._loadError=null),this._localMode!==null&&this._localMode!==t){this._localMode=t;try{localStorage.setItem(G,t)}catch{}}this._loaded3dPath=null,this._callService("set_house_view",i?{mode:t,path:e,copy_markers_from:i}:{mode:t,path:e})}get _placeLight(){let t=this._placeChoice;return t===""||t&&this.hass?.states[t]?t:this.lights.length===1?this.lights[0].lightEntity:""}_onPlaceLight(t){this._placeChoice=t.target.value;try{localStorage.setItem(rt,this._placeChoice)}catch{}}_addMarker(t,e,i,r,o={}){this._callService("add_house_marker",{mode:t,x:e,y:i,z:r??void 0,size:o.size,light_entity:o.lightEntity??void 0,part:o.part??void 0})}_duplicateMarker(t){if(t.points){let a=this._linePoints(t),l=F(a,0,.05);this._addLine(B(a,l)?F(a,0,-.05):l,t.lightEntity,this._markerSize(t));return}let e=this._markerPos(t),i=this._markerSize(t),r=t.mode==="2d",o=r?.03:this._modelScale*tt*i*3,s=this.model.markers.filter(a=>a.mode===t.mode).map(a=>this._markerPos(a)),n=this._freeSpotNear(e,o,s,r);this._addMarker(t.mode,n.x,n.y,r?null:n.z,{size:i,lightEntity:t.lightEntity})}_freeSpotNear(t,e,i,r){let o=t.z??0,s=a=>i.every(l=>Math.hypot(l.x-a.x,l.y-a.y,r?0:(l.z??0)-o)>e*.6),n=a=>!r||a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1;for(let a=1;a<=40;a++)for(let[l,d]of[[a,0],[-a,0],[0,r?a:-a]]){let h={x:t.x+l*e,y:t.y+d*e,z:t.z};if(n(h)&&s(h))return h}return{x:t.x+e,y:t.y,z:t.z}}_isHighlighted(t){return this._hoverIds.length?this._hoverIds.includes(t):t===this._pickedId}_pickMarker(t,e=!0){this._pickedId=t;let i=this.model.markers.find(r=>r.id===t);i&&this._setGroupOpen(i.lightEntity??"",!0),e&&this.updateComplete.then(()=>this.renderRoot.querySelector(`.hv-marker-item[data-marker-id="${t}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}))}_applyHighlight3d(t){for(let[e,i]of this._markerMeshes){let r=i.material,o=i.userData.baseScale??i.scale.x,s=i.userData.liveColor??"#888",n=this._litParts.get(e),a=this._isHighlighted(e);if(a&&this._drag3dId!==e){let l=.5+.5*Math.sin(t/150);n?n.glow.color.setStyle(s).lerp(st,l*.85):(i.visible=!0,r.depthTest=!1,i.renderOrder=999,i.scale.setScalar(o*(1.15+.25*l)),r.color.setStyle(s).lerp(st,l*.85))}else i.userData.highlighted&&(n?.glow.color.setStyle(s),r.color.setStyle(s),r.depthTest=!0,i.renderOrder=0,i.scale.setScalar(o),this._drag3dId!==e&&(i.visible=!this._litParts.has(e)));i.userData.highlighted=a}}_assignMarker(t,e){this._callService("assign_house_marker",{marker_id:t,light_entity:e||void 0})}_removeMarker(t){this._callService("remove_house_marker",{marker_id:t})}_updateMarker(t,e){let i={marker_id:t};for(let[r,o]of Object.entries(e))o!==void 0&&(o!==null||r==="part")&&(i[r]=o);this._callService("update_house_marker",i)}_markerPos(t){return this._dragging?.id===t.id?this._dragging:this._movedTo[t.id]??t}_markerPart(t){let e=this._movedTo[t.id]?.part;return e!==void 0?e:t.part}_markerSize(t){return this._sizePreview[t.id]??t.size}_onMarker2dDown(t,e){if(!this._canEdit)return;t.preventDefault(),t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId);let i=this._markerPos(e);this._dragging={id:e.id,x:i.x,y:i.y,z:null}}_onMarker2dMove(t){if(!this._dragging)return;let e=this.renderRoot.querySelector(".hv-viewer img");if(!e)return;let i=e.getBoundingClientRect(),r=o=>Math.min(1,Math.max(0,o));this._dragging={...this._dragging,x:r((t.clientX-i.left)/i.width),y:r((t.clientY-i.top)/i.height)}}_onMarker2dUp(){let t=this._dragging;if(this._dragging=null,!t)return;let e=this.model.markers.find(r=>r.id===t.id);if(!e)return;let i=this._markerPos(e);if(i.x===t.x&&i.y===t.y){this._pickMarker(t.id);return}this._movedTo={...this._movedTo,[t.id]:{x:t.x,y:t.y,z:null}},this._updateMarker(t.id,{x:t.x,y:t.y})}_addLine(t,e,i){this._callService("add_house_marker",{mode:"2d",x:t[0][0],y:t[0][1],points:t,size:i,light_entity:e??void 0})}_finishLine(){!this._drawing||this._drawing.length<2||(this._addLine(this._drawing,this._placeLight||null),this._drawing=null)}_linePoints(t){return this._lineDrag?.id===t.id?this._lineDrag.points:this._movedLines[t.id]??t.points??[]}_pictureSpot(t){let e=this.renderRoot.querySelector(".hv-viewer img")?.getBoundingClientRect();return e?[(t.clientX-e.left)/e.width,(t.clientY-e.top)/e.height]:null}_onLineDown(t,e,i){let r=this._pictureSpot(t);if(!this._canEdit||this._drawing||!r)return;t.preventDefault(),t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId);let o=this._linePoints(e);this._lineDrag={id:e.id,corner:i,start:r,from:o,points:o}}_onLineMove(t){let e=this._lineDrag,i=this._pictureSpot(t);if(!e||!i)return;let[r,o]=[i[0]-e.start[0],i[1]-e.start[1]],s=this.renderRoot.querySelector(".hv-viewer img").getBoundingClientRect();if(e.points===e.from&&Math.hypot(r*s.width,o*s.height)<J)return;let n=e.corner===null?F(e.from,r,o):e.from.map((a,l)=>l===e.corner?[L(nt(a[0]+r)),L(nt(a[1]+o))]:a);this._lineDrag={...e,points:n}}_onLineUp(){let t=this._lineDrag;if(this._lineDrag=null,!!t){if(B(t.from,t.points)){t.corner===null&&this._pickedId===t.id?this._pickedId=null:this._pickMarker(t.id,!1);return}this._pickMarker(t.id,!1),this._movedLines={...this._movedLines,[t.id]:t.points},this._callService("update_house_marker",{marker_id:t.id,points:t.points})}}_renderLine(t){let{color:e}=$(this.hass,t.lightEntity),i=this._linePoints(t),r=i.map(n=>n.join(",")).join(" "),o=Q*this._markerSize(t),s={move:n=>this._onLineMove(n),up:()=>this._onLineUp(),cancel:()=>this._lineDrag=null};return c`
      <svg
        class="hv-line ${t.lightEntity===null?"unassigned":""} ${this._isHighlighted(t.id)?"highlight":""} ${this._canEdit&&!this._drawing?"draggable":""}"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        style="color:${e};--hv-line-width:max(2px, ${o}cqw)"
      >
        ${I`<polyline class="hv-line-lit" points=${r}></polyline>
          <polyline
            class="hv-line-grab"
            points=${r}
            @pointerdown=${n=>this._onLineDown(n,t,null)}
            @pointermove=${s.move}
            @pointerup=${s.up}
            @pointercancel=${s.cancel}
          ></polyline>`}
      </svg>
      ${this._canEdit&&!this._drawing&&this._pickedId===t.id?i.map((n,a)=>c`<div
              class="hv-corner"
              title="Drag to move this corner"
              style="left:${n[0]*100}%;top:${n[1]*100}%"
              @pointerdown=${l=>this._onLineDown(l,t,a)}
              @pointermove=${s.move}
              @pointerup=${s.up}
              @pointercancel=${s.cancel}
            ></div>`):v}
    `}_renderDrawing(){if(!this._drawing?.length)return v;let{color:t}=$(this.hass,this._placeLight||null);return c`
      <svg
        class="hv-line"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        style="color:${t};--hv-line-width:max(2px, ${Q}cqw)"
      >
        ${I`<polyline class="hv-line-lit" points=${this._drawing.map(e=>e.join(",")).join(" ")}></polyline>`}
      </svg>
      ${this._drawing.map(e=>c`<div class="hv-corner drawing" style="left:${e[0]*100}%;top:${e[1]*100}%"></div>`)}
    `}_renderLineTools(){if(this._mode!=="2d")return v;if(!this._drawing)return c`<button class="control-btn hv-draw" @click=${()=>this._drawing=[]}>✏️ Draw a roof line</button>`;let t=this._drawing.length;return c`<div class="hv-matches">
      <span role="status">
        <b>${t===0?"Click where the roof line starts.":"Click the next corner, or the end of the line."}</b>
        ${t>=Z?"That's the most corners one line can have.":t>1?"Press Done when the line is finished.":v}
      </span>
      <button class="control-btn hv-matches-add" ?disabled=${t<2} @click=${()=>this._finishLine()}>Done</button>
      <button class="control-btn" ?disabled=${!t} @click=${()=>this._drawing=this._drawing.slice(0,-1)}>
        Undo last corner
      </button>
      <button class="control-btn" @click=${()=>this._drawing=null}>Cancel</button>
    </div>`}_onSizeInput(t,e){this._sizePreview={...this._sizePreview,[t.id]:Number(e.target.value)},this._syncMarkerMeshes()}_onSizeChange(t,e){let i=e.target,r=Math.min(4,Math.max(.25,Number(i.value)||t.size));this._sizePreview={...this._sizePreview,[t.id]:r},this._syncMarkerMeshes(),this._updateMarker(t.id,{size:r})}_useSizeForAll(t){let e=this._markerSize(t),i={...this._sizePreview};for(let r of this.model.markers)r.mode===this._mode&&(i[r.id]=e);this._sizePreview=i,this._syncMarkerMeshes(),this._callService("set_house_marker_sizes",{mode:this._mode,size:e})}_onImageClick(t){if(!this._canEdit)return;let i=t.currentTarget.getBoundingClientRect(),r=(t.clientX-i.left)/i.width,o=(t.clientY-i.top)/i.height;if(!(r<0||r>1||o<0||o>1)){if(this._drawing){this._drawing.length<Z&&(this._drawing=[...this._drawing,[L(r),L(o)]]);return}this._addMarker("2d",r,o,null,{lightEntity:this._placeLight||null})}}_onImageError(){let t=this._modePath;this._loadError=this._isUpload(t)?`Could not show ${t.split("/").pop()} -- try uploading it again.`:`Could not load ${t} -- check the path and that the file is in your HA /www/ folder.`}_onImageLoad(t){this._loadError=null;let e=t.target,i=this.renderRoot.querySelector(".hv-pixels");!i||!e.naturalWidth||(i.width=D,i.height=Math.max(1,Math.round(D*e.naturalHeight/e.naturalWidth)),i.getContext("2d")?.drawImage(e,0,0,i.width,i.height))}async _ensureThree(){if(this._threeMod)return;let[t,e,i]=await Promise.all([import("./three.module-B5HU4HCU.js"),import("./GLTFLoader-KXRCFRM3.js"),import("./OrbitControls-X37CB5WA.js")]);this._threeMod=t,this._GLTFLoaderCtor=e.GLTFLoader,this._OrbitControlsCtor=i.OrbitControls}async _loadModel(t){this._loaded3dPath=t,this._loading=!0,this._loadError=null;try{await this._ensureThree();let e=this._viewer3dHost;if(!e||!this.isConnected)return;this._initScene(e),await this._loadGltf(t),this._syncMarkerMeshes()}catch(e){this._loadError=e instanceof Error?e.message:"3D engine failed to load."}finally{this._loading=!1}}_initScene(t){this._disposeScene();let e=this._threeMod,i=t.clientWidth||1,r=t.clientHeight||1,o=new e.Scene;this.look||(o.background=new e.Color(857636));let s=new e.PerspectiveCamera(this._viewAngle(i/r),i/r,.1,2e3);s.position.set(5,5,5);let n=new e.WebGLRenderer({antialias:this.look!=="pixel",alpha:this.look!==""});n.outputColorSpace=e.SRGBColorSpace,this.look==="pixel"&&n.setPixelRatio(D/i),n.setSize(i,r),t.replaceChildren(n.domElement);let a=new e.AmbientLight,l=new e.DirectionalLight;l.position.set(5,10,7),o.add(a,l),this._lamps={sky:a,sun:l},this._daylight=-1,this._updateDaylight(),n.domElement.addEventListener("pointerdown",h=>{this._pointerDownPos={x:h.clientX,y:h.clientY},this._onCanvasPointerDown(h)}),n.domElement.addEventListener("pointermove",h=>this._onCanvasPointerMove(h));let d=new this._OrbitControlsCtor(s,n.domElement);d.enableDamping=!0,d.addEventListener("end",()=>{this._handPlaced=!0,this._saveCamera()}),n.domElement.addEventListener("pointerup",h=>{let p=this._pointerDownPos;if(this._pointerDownPos=null,this._drag3dId!==null){this._endDrag3d();return}p&&Math.hypot(h.clientX-p.x,h.clientY-p.y)<J&&this._onCanvasClick(h)}),n.domElement.addEventListener("dblclick",()=>{!this.display||this.still||(this._fitHouse(),this._saveCamera())}),this._scene=o,this._camera=s,this._renderer=n,this._controls=d,this._raycaster=new e.Raycaster,this._markerMeshes.clear(),this._resizeObserver=new ResizeObserver(()=>this._onResize()),this._resizeObserver.observe(t),this._animate()}_swayHouse(t){let e=Math.min(t-this._lastDraw,100),i=this.calm||this.still||this._pointerDownPos!==null;if(!this._camera||!this._controls||!this._model3d)return;if(!this.sway){this._turnCamera(-this._sway),this._sway=0,this._swayClock=0,this._needsDraw=!0;return}if(i)return;this._swayClock+=e;let r=Math.sin(this._swayClock/bt*2*Math.PI)*wt;this._turnCamera(r-this._sway),this._sway=r,this._needsDraw=!0}_turnCamera(t){let{target:e}=this._controls,i=this._camera.position,r=i.x-e.x,o=i.z-e.z;i.x=e.x+r*Math.cos(t)+o*Math.sin(t),i.z=e.z-r*Math.sin(t)+o*Math.cos(t)}_makeHologram(t){let e=this._threeMod,i=new e.Color(/^#[0-9a-f]{6}$/i.test(this.tint)?this.tint:"#7fe9ff"),r=/^#[0-9a-f]{6}$/i.test(this.paper)?new e.Color(this.paper):null,o=new e.MeshBasicMaterial({color:r??i.clone().multiplyScalar(.08),transparent:!0,opacity:r?.94:.55,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),s=this._meshesOf(t);for(let n of s){for(let a of Array.isArray(n.material)?n.material:[n.material])a.dispose();n.material=o}this._outline(t,s,i,.55,.07)}_makeToon(t){let e=this._threeMod,i=new e.DataTexture(new Uint8Array([150,215,255]),3,1,e.RedFormat);i.minFilter=i.magFilter=e.NearestFilter,i.needsUpdate=!0;let r=this._meshesOf(t),o=new Map,s=a=>{let l=o.get(a);if(l)return l;let d=a,h=d.color?.clone()??new e.Color("#cccccc"),p=a.alphaTest>0||a.transparent,w=d.map&&!p?this._drawnTexture(d.map):d.map??null;if(this.paper){let f=Math.sqrt(.2126*h.r+.7152*h.g+.0722*h.b);h.setScalar(Math.min(1,.12+f))}else{let f={h:0,s:0,l:0};h.getHSL(f),h.setHSL(f.h,Math.min(1,f.s*1.35),Math.min(.92,f.l*.85+.12))}return l=new e.MeshToonMaterial({color:h,gradientMap:i,map:w,vertexColors:a.vertexColors,emissive:this.paper?new e.Color(0):d.emissive??new e.Color(0),emissiveMap:this.paper?null:d.emissiveMap??null,emissiveIntensity:d.emissiveIntensity??1,transparent:a.transparent,opacity:a.opacity,alphaTest:a.alphaTest,side:a.side,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),o.set(a,l),l};for(let a of r)a.material=Array.isArray(a.material)?a.material.map(s):s(a.material);for(let a of o.keys())a.dispose();let n=new e.Color(/^#[0-9a-f]{6}$/i.test(this.tint)?this.tint:"#222222");this._outline(t,r,n,.85,.12)}_drawnTexture(t){let e=this._threeMod,i=t.image;if(!i?.width)return t;try{let r=document.createElement("canvas"),o=Math.min(1,Mt/Math.max(i.width,i.height));r.width=Math.max(1,Math.round(i.width*o)),r.height=Math.max(1,Math.round(i.height*o));let s=r.getContext("2d",{willReadFrequently:!0});s.imageSmoothingQuality="high",s.drawImage(i,0,0,r.width,r.height);let n=s.getImageData(0,0,r.width,r.height),{data:a}=n;for(let d=0;d<a.length;d+=4){let h=(.3*a[d]+.59*a[d+1]+.11*a[d+2])/255,p=(Math.round(Math.sqrt(h)*et)+.35)/(et+.35),w=this.paper?.3+p*.7:p*p*.88+.12;for(let f=0;f<3;f++){let k=this.paper?0:(a[d+f]/255-h)*1.6;a[d+f]=255*Math.min(1,Math.max(0,w+k))}}s.putImageData(n,0,0);let l=new e.CanvasTexture(r);return l.colorSpace=t.colorSpace,l.flipY=t.flipY,l.channel=t.channel,l.wrapS=t.wrapS,l.wrapT=t.wrapT,l.repeat.copy(t.repeat),l.offset.copy(t.offset),l.center.copy(t.center),l.rotation=t.rotation,l}catch{return t}}_meshesOf(t){let e=[];return t.traverse(i=>{let r=i;r.isMesh&&e.push(r)}),e}_outline(t,e,i,r,o){let s=this._threeMod,n=new s.LineBasicMaterial({color:i,transparent:!0,opacity:r}),a=new s.LineBasicMaterial({color:i,transparent:!0,opacity:o});t.updateMatrixWorld(!0);let l=new s.Box3().setFromObject(t).getSize(new s.Vector3),d=Math.max(l.x,l.y,l.z),h=yt;for(let p of e){let w=p.geometry.index?.count??p.geometry.attributes.position?.count??0;if(!w||w>h||p.isSkinnedMesh||p.isInstancedMesh)continue;h-=w;let f=new s.EdgesGeometry(p.geometry,25),k=f.attributes.position.count/2>xt&&this._typicalEdge(f,p)<Et*d,M=new s.LineSegments(f,k?a:n);M.userData.hologramEdges=!0,p.add(M)}}_typicalEdge(t,e){let i=this._threeMod,r=t.attributes.position,o=r.count/2,s=Math.max(1,Math.floor(o/400)),n=new i.Vector3,a=new i.Vector3,l=0,d=0;for(let h=0;h<o;h+=s,d++)n.fromBufferAttribute(r,h*2).applyMatrix4(e.matrixWorld),a.fromBufferAttribute(r,h*2+1).applyMatrix4(e.matrixWorld),l+=n.distanceTo(a);return d?l/d:0}_findHouse(t){let e=this._threeMod,i=new e.Box3().setFromObject(t),r=i.getSize(new e.Vector3),o=r.x*r.z*5e-4,[s,n,a]=[new e.Vector3,new e.Vector3,new e.Vector3],l=new e.Triangle(s,n,a),d=new e.Vector3;t.updateWorldMatrix(!0,!0);let h=y=>t.traverse(E=>{if(!E.isMesh)return;let{index:T,attributes:z}=E.geometry,A=z.position;if(!A)return;let lt=T?T.count:A.count;for(let H=0;H+2<lt;H+=3)[s,n,a].forEach((ht,N)=>E.localToWorld(ht.fromBufferAttribute(A,T?T.getX(H+N):H+N))),y(E)}),p=new Array(64).fill(0);h(()=>{if(l.getNormal(d),d.y<.95)return;let y=Math.floor(((s.y+n.y+a.y)/3-i.min.y)/(r.y||1)*63.99);y<40&&(p[Math.max(0,y)]+=l.getArea())});let w=p.indexOf(Math.max(...p)),k=p[w]>r.x*r.z*.1?i.min.y+r.y*(w+1.5)/64:i.min.y,M=new e.Box3,S=new Map;h(y=>{if(Math.max(s.y,n.y,a.y)<=k)return;for(let z of[s,n,a])M.expandByPoint(z);let E=S.get(y)??{walls:[],big:0,total:0};S.set(y,E);let T=l.getArea();E.total+=T,!(T<o)&&(E.big+=T,E.walls.push(s.clone(),n.clone(),a.clone()))});let P=[...S.values()].flatMap(y=>y.big>y.total/2?y.walls:[]),at=y=>[0,1,2,3,4,5,6,7].map(E=>new e.Vector3(E&1?y.max.x:y.min.x,E&2?y.max.y:y.min.y,E&4?y.max.z:y.min.z)),U=new e.Box3().setFromPoints(P).getSize(new e.Vector3);return P.length&&Math.max(U.x,U.z)>Math.max(r.x,r.z)*.2?P:at(M.isEmpty()?i:M)}_fitHouse(){let t=this._threeMod,e=this._camera,i=this._controls;if(!t||!e||!i||!this._model3d)return;this._houseCorners??=this._findHouse(this._model3d);let r=new t.Box3().setFromPoints(this._houseCorners).getCenter(new t.Vector3);this._turnCamera(-this._sway),this._sway=0,this._swayClock=0;let o=e.position.clone().sub(i.target).normalize();o.y=Math.min(.5,Math.max(.03,o.y)),Math.hypot(o.x,o.z)<.1&&(o.z=1),o.normalize();let s=new t.Vector3(0,1,0).cross(o).normalize(),n=o.clone().cross(s),a=Math.tan(e.fov*Math.PI/360),l=a*e.aspect,d=0,h=new t.Vector3;for(let p=0;p<3;p++){d=0;for(let S of this._houseCorners){h.copy(S).sub(r);let P=Math.max(Math.abs(h.dot(s))/l,Math.abs(h.dot(n))/a);d=Math.max(d,h.dot(o)+P)}if(!(d>0))return;let[w,f,k,M]=[1/0,-1/0,1/0,-1/0];for(let S of this._houseCorners){h.copy(S).sub(r);let P=Math.max(d-h.dot(o),d*.05);w=Math.min(w,h.dot(s)/P),f=Math.max(f,h.dot(s)/P),k=Math.min(k,h.dot(n)/P),M=Math.max(M,h.dot(n)/P)}p<2&&(r.addScaledVector(s,(w+f)/2*d),r.addScaledVector(n,(k+M)/2*d))}i.target.copy(r),e.position.copy(r).addScaledVector(o,d*1.05),this._handPlaced=!1,i.update(),this._needsDraw=!0}_viewAngle(t){if(this.fill)return 28;let e=Math.tan(25*Math.PI/180);return t>=16/9?50:2*Math.atan(e*16/9/t)*180/Math.PI}_onResize(){let t=this._viewer3dHost;if(!t||!this._renderer||!this._camera)return;let e=t.clientWidth||1,i=t.clientHeight||1;this._camera.aspect=e/i,this._camera.fov=this._viewAngle(e/i),this._camera.zoom=this.fill?this.zoom/100:1,this._camera.updateProjectionMatrix(),this.fill&&!this._handPlaced&&this._fitHouse(),this.look==="pixel"&&this._renderer.setPixelRatio(D/e),this._renderer.setSize(e,i),this._needsDraw=!0}async _loadGltf(t){let e=await this._sourceUrl(t);return new Promise((i,r)=>{new this._GLTFLoaderCtor(Y(this._threeMod,()=>{this._loadError="This model asked for a file from another address. ChromaCal blocked it for your privacy, so part of the model may look plain or be missing."})).load(e,s=>{let n=this._threeMod;this._model3d&&this._scene?.remove(this._model3d),this._model3d=s.scene,this._houseCorners=null,this._handPlaced=!1,this._sway=0,this._swayClock=0,this.look==="hologram"&&this._makeHologram(this._model3d),this.look==="toon"&&this._makeToon(this._model3d),this._scene?.add(this._model3d),this._houseCorners=this._findHouse(this._model3d);let a=new n.Box3().setFromPoints(this._houseCorners).getSize(new n.Vector3);this._glow=new O(n,this._scene,Math.max(a.x,a.y,a.z),this.paper!==""),this._glow.light(this._meshesOf(this._model3d),this.look!=="hologram"&&this.look!=="toon"),this._glow.day=this._daylight;let l=new n.Box3().setFromObject(this._model3d),d=l.getSize(new n.Vector3),h=l.getCenter(new n.Vector3),p=Math.max(d.x,d.y,d.z,1);this._modelScale=p,this._camera&&(this._camera.position.set(h.x+p,h.y+p*.8,h.z+p),this._camera.far=p*20,this._camera.updateProjectionMatrix()),this._controls&&(this._controls.target.copy(h),this._controls.update()),this._restoreCamera(t),this.fill&&this._onResize(),i()},void 0,s=>r(s instanceof Error?s:new Error("Could not load the 3D model.")))})}get _canEdit(){return!this.display&&(this.hass?.user?.is_admin??!0)}_rayFrom(t){if(!this._renderer||!this._raycaster||!this._camera||!this._threeMod)return!1;let e=this._renderer.domElement.getBoundingClientRect(),i=(t.clientX-e.left)/e.width*2-1,r=-((t.clientY-e.top)/e.height)*2+1;return this._raycaster.setFromCamera(new this._threeMod.Vector2(i,r),this._camera),!0}_partPath(t){let e=[],i=t;for(;i&&i!==this._model3d;){let r=i.parent;if(!r)return null;e.unshift(r.children.indexOf(i)),i=r}return i===this._model3d&&e.length?e.join("/"):null}_partAt(t){if(!t||!this._model3d)return null;let e=this._model3d;for(let i of t.split("/"))e=e?.children[Number(i)];return e?.isMesh?e:null}_litPartPath(t){if(!this._threeMod||!t.isMesh)return null;let e=new this._threeMod.Box3().setFromObject(t).getSize(new this._threeMod.Vector3);return Math.max(e.x,e.y,e.z)<=this._modelScale*ft?this._partPath(t):null}_markerUnderPointer(){let t=[...this._markerMeshes.values()].filter(r=>r.visible);for(let r of this._litParts.values())t.push(r.mesh);let e=this._raycaster.intersectObjects(t,!1)[0];if(!e)return null;let i=e.object.userData.markerId;if(i)return i;for(let[r,o]of this._litParts)if(o.mesh===e.object)return r;return null}_partShape(t){let e=this._threeMod;t.geometry.boundingBox||t.geometry.computeBoundingBox();let i=t.geometry.boundingBox.getSize(new e.Vector3);i.multiply(t.getWorldScale(new e.Vector3));let{index:r,attributes:o}=t.geometry;return{sides:[i.x,i.y,i.z].map(Math.abs).sort((s,n)=>s-n),points:r?.count??o.position.count}}_findMatches(t){let e=this._threeMod,i=this._partAt(t);if(!e||!i||!this._model3d)return[];let r=this._partShape(i),o=r.sides[2]*kt,s=this.model.markers.filter(l=>l.mode==="3d"),n=new Set([t,...s.map(l=>this._markerPart(l))]),a=[];return this._model3d.traverse(l=>{let d=l;if(!d.isMesh||!d.visible)return;let h=this._partShape(d);if(h.points!==r.points||h.sides.some((M,S)=>Math.abs(M-r.sides[S])>o))return;let p=this._litPartPath(d);if(!p||n.has(p))return;let{x:w,y:f,z:k}=new e.Box3().setFromObject(d).getCenter(new e.Vector3);a.push({x:w,y:f,z:k,part:p})}),a.slice(0,Math.max(0,St-s.length-1))}_offerMatches(t,e){this._clearMatches();let i=this._threeMod;if(!(!i||!this._scene||!t.length)){this._matches=t,this._matchClicked=e,this._matchRow=this._straightRow(t,e);for(let{part:r}of t){let o=this._partAt(r);if(!o)continue;let s=new i.Box3().setFromObject(o).expandByScalar(this._modelScale*.002),n=new i.Box3Helper(s,new i.Color(240116));this._scene.add(n),this._matchOutlines.push(n)}}}_straightRow(t,e){let i=this._threeMod,r=this._partAt(e);if(!i||!r)return[];let o=new i.Box3().setFromObject(r).getCenter(new i.Vector3),s=t.map(l=>new i.Vector3(l.x,l.y,l.z).sub(o)),n=this._modelScale*Pt,a=[];for(let l of s){let d=l.clone().normalize(),h=t.filter((p,w)=>s[w].clone().cross(d).length()<=n);h.length>a.length&&(a=h)}return a.length>=2&&a.length<t.length?a:[]}_outlineRowOnly(t){let e=new Set(this._matchRow);this._matches.forEach((i,r)=>{let o=this._matchOutlines[r];o&&(o.visible=!t||e.has(i))})}_onMatchLight(t){this._onPlaceLight(t);let e=this.model.markers.find(i=>i.mode==="3d"&&i.part===this._matchClicked);e&&this._assignMarker(e.id,this._placeChoice??"")}_clearMatches(){for(let t of this._matchOutlines)t.removeFromParent(),t.dispose();this._matchOutlines=[],this._matchRow=[],this._matchClicked=null,this._matches.length&&(this._matches=[])}_addMatches(t){let e=new Set(this.model.markers.map(o=>o.part)),[i,...r]=t.filter(o=>!e.has(o.part));this._clearMatches(),i&&this._callService("add_house_marker",{mode:"3d",...i,light_entity:this._placeLight||void 0,also_at:r})}_onCanvasPointerDown(t){if(!this._canEdit||!this._rayFrom(t))return;let e=this._markerUnderPointer();e&&(this._drag3dId=e,this._dragPart=void 0,this._controls&&(this._controls.enabled=!1),this._renderer.domElement.setPointerCapture(t.pointerId))}_onCanvasPointerMove(t){if(this._drag3dId===null||!this._model3d||!this._rayFrom(t))return;let e=this._raycaster.intersectObject(this._model3d,!0)[0],i=this._markerMeshes.get(this._drag3dId);!e||!i||(i.position.copy(e.point),i.visible=!0,this._dragPart=this._litPartPath(e.object))}_endDrag3d(){let t=this._drag3dId,e=this._dragPart;this._drag3dId=null,this._dragPart=void 0,this._controls&&(this._controls.enabled=!0);let i=t!==null?this._markerMeshes.get(t):void 0,r=this.model.markers.find(a=>a.id===t);if(!t||!i||!r||e===void 0){this._syncMarkerMeshes(),t&&this._pickMarker(t);return}let{x:o,y:s,z:n}=i.position;this._movedTo={...this._movedTo,[t]:{x:o,y:s,z:n,part:e}},this._updateMarker(t,{x:o,y:s,z:n,part:e})}_nearMiss(t){for(let e of t.pointerType==="touch"?[5,10,16]:[4,8])for(let i=0;i<8;i++){let r=i*Math.PI/4,o={clientX:t.clientX+e*Math.cos(r),clientY:t.clientY+e*Math.sin(r)};if(!this._rayFrom(o))return null;let s=this._raycaster.intersectObject(this._model3d,!0)[0],n=s&&this._litPartPath(s.object);if(n&&!this.model.markers.some(a=>a.mode==="3d"&&this._markerPart(a)===n))return{hit:s,part:n}}return null}_onCanvasClick(t){if(!this._canEdit||!this._model3d||!this._rayFrom(t))return;let e=this._raycaster.intersectObject(this._model3d,!0)[0];if(!e)return;let i=this._litPartPath(e.object);if(!i){let o=this._nearMiss(t);o&&({hit:e,part:i}=o)}let r=e.point;this._addMarker("3d",r.x,r.y,r.z,{part:i,lightEntity:this._placeLight||null}),this._offerMatches(i?this._findMatches(i):[],i)}_syncMarkerMeshes(){let t=this._threeMod;if(!t||!this._scene)return;let e=(this.model?.markers??[]).filter(o=>o.mode==="3d"),i=new Set(e.map(o=>o.id));for(let[o,s]of this._markerMeshes)i.has(o)||(this._scene.remove(s),s.geometry.dispose(),s.material.dispose(),this._markerMeshes.delete(o));let r=new Map;for(let o of e){let s=this._partAt(this._markerPart(o));s&&r.set(o.id,s)}for(let[o,s]of this._litParts)r.get(o)!==s.mesh&&(s.mesh.material=s.original,this._showEdges(s.mesh,!0),s.glow.dispose(),this._litParts.delete(o));for(let[o,s]of r){if(this._litParts.has(o))continue;let n=new t.MeshBasicMaterial({color:8947848,toneMapped:!1});this._litParts.set(o,{mesh:s,original:s.material,glow:n}),s.material=n,this._showEdges(s,!1)}for(let o of e){let s=this._markerMeshes.get(o.id);if(!s){let n=new t.SphereGeometry(1,16,16),a=new t.MeshBasicMaterial({color:8947848,toneMapped:!1});s=new t.Mesh(n,a),s.userData.markerId=o.id,this._scene.add(s),this._markerMeshes.set(o.id,s)}if(this._drag3dId!==o.id){let n=this._markerPos(o);s.position.set(n.x,n.y,n.z??0),s.visible=!r.has(o.id)}s.userData.baseScale=this._modelScale*tt*this._markerSize(o),s.userData.highlighted||s.scale.setScalar(s.userData.baseScale)}this._updateLiveMarkerColors3d()}_showEdges(t,e){for(let i of t.children)i.userData.hologramEdges&&(i.visible=e)}_updateLiveMarkerColors3d(){if(!(!this._threeMod||!this.hass)){this._needsDraw=!0;for(let e of this.model?.markers??[]){if(e.mode!=="3d")continue;let{color:i}=$(this.hass,e.lightEntity),r=this._markerMeshes.get(e.id);r&&(r.userData.liveColor=i,r.userData.highlighted||r.material.color.setStyle(i)),r?.userData.highlighted||this._litParts.get(e.id)?.glow.color.setStyle(i)}this._updateGlow()}}_updateDaylight(){let t=this._threeMod,e=q(this.hass);if(!t||!this._lamps||e===this._daylight)return;this._daylight=e,this._glow&&(this._glow.day=e);let{sky:i,sun:r}=this._lamps;for(let[o,s]of[[i,Rt],[r,Lt]]){if(this.paper){o.intensity=1.7;continue}let[n,a]=s[this.look==="toon"?"toon":"plain"];o.intensity=n+(a-n)*e,o.color.set(s.night).lerp(new t.Color(s.day),e)}this._needsDraw=!0}_updateGlow(){let t=this._threeMod;if(!t||!this._glow||!this.hass)return;let e=(this.model?.markers??[]).flatMap(r=>{if(r.mode!=="3d")return[];let{color:o,isOn:s,bright:n}=$(this.hass,r.lightEntity);if(!s)return[];let a=this._litParts.get(r.id),l=this._markerMeshes.get(r.id);return!a&&!l?[]:[{...a?a.line??=K(t,a.mesh):{from:l.position,to:l.position},color:new t.Color().setStyle(o),strength:n}]}),i=this.paper?1:1-Ht*Math.max(0,this._daylight);this._glow.show(e,this.glow/100*i),this._needsDraw=!0}_cameraKey(t){return`${Ot}${t}`}_saveCamera(){if(!this._camera||!this._controls||!this._loaded3dPath)return;this._turnCamera(-this._sway);let t=this._camera.position.clone();if(this.fill){let i=Math.tan(14*Math.PI/180)/Math.tan(25*Math.PI/180)/this._camera.zoom;t.sub(this._controls.target).multiplyScalar(i).add(this._controls.target)}let e={position:t.toArray(),target:this._controls.target.toArray()};this._turnCamera(this._sway);try{localStorage.setItem(this._cameraKey(this._loaded3dPath),JSON.stringify(e))}catch{}}_restoreCamera(t){if(!this._camera||!this._controls)return;let e=null;try{e=JSON.parse(localStorage.getItem(this._cameraKey(t))??"null")}catch{return}let i=r=>Array.isArray(r)&&r.length===3&&r.every(o=>Number.isFinite(o));!e||!i(e.position)||!i(e.target)||(this._camera.position.fromArray(e.position),this._controls.target.fromArray(e.target),this._controls.update())}_disposeScene(){this._animId!==null&&(cancelAnimationFrame(this._animId),this._animId=null),this._resizeObserver?.disconnect(),this._resizeObserver=null,this._threeMod&&this._scene&&this._scene.traverse(e=>{let i=e;if(!i.isMesh&&!e.userData.hologramEdges)return;i.geometry?.dispose();let r=i.material;Array.isArray(r)?r.forEach(o=>o.dispose()):r?.dispose()}),this._clearMatches();for(let e of this._litParts.values())(Array.isArray(e.original)?e.original:[e.original]).forEach(r=>r.dispose());this._litParts.clear(),this._glow=null,this._lamps=null,this._markerMeshes.clear(),this._model3d=null,this._controls?.dispose(),this._controls=null,this._renderer?.dispose(),this._renderer=null,this._scene=null,this._camera=null,this._raycaster=null}_renderMarkerList(){let t=(this.model?.markers??[]).filter(e=>e.mode===this._mode);return t.length?c`
      <div class="hv-list">
        ${C(this._markerGroups(t),e=>e.key,e=>this._renderMarkerGroup(e))}
      </div>
    `:this._renderCopyOffer()}_markerGroups(t){let e=new Map;return t.forEach((i,r)=>{let o=i.lightEntity??"",s=e.get(o)??{key:o,rows:[]};s.rows.push({marker:i,index:r}),e.set(o,s)}),[...e.values()]}_setGroupOpen(t,e){if(this._openGroups.has(t)===e)return;let i=new Set(this._openGroups);e?i.add(t):i.delete(t),this._openGroups=i}_assignGroup(t,e){let i=e.target.value;this._setGroupOpen(i,!0),this._assignMarker(t.rows.map(r=>r.marker.id),i)}_removeGroup(t){let e=t.rows.length,i=this._markerLightName(t.rows[0].marker);confirm(`Remove all ${e} markers for ${i}? The light itself isn't changed.`)&&(this._hoverIds=[],this._removeMarker(t.rows.map(r=>r.marker.id)))}_renderMarkerGroup(t){let[e]=t.rows;if(t.rows.length===1)return this._renderMarkerRow(e.marker,e.index);let i=t.rows.map(n=>n.marker.id),r=this._openGroups.has(t.key),{color:o}=$(this.hass,e.marker.lightEntity),s=this._markerLightName(e.marker);return c`
      <div class="hv-group">
        <div
          class="hv-group-head ${!r&&i.some(n=>this._isHighlighted(n))?"highlight":""}"
          @mouseenter=${()=>this._hoverIds=i}
          @mouseleave=${()=>this._hoverIds=[]}
        >
          <button
            class="hv-group-toggle"
            aria-expanded=${r?"true":"false"}
            title="${r?"Hide":"Show"} each marker"
            @click=${()=>this._setGroupOpen(t.key,!r)}
          >
            <span class="hv-group-arrow">${r?"\u25BC":"\u25B6"}</span>
            <span class="hv-marker-dot" style="background:${o}"></span>
            <span class="hv-group-name">${s}</span>
            <span class="hv-group-count">${i.length} markers</span>
          </button>
          ${this._canEdit?c`<button class="control-btn" @click=${()=>this._removeGroup(t)}>Remove all</button>`:v}
        </div>
        ${r?c`<div class="hv-group-rows">
              ${this._canEdit?c`<label class="hv-group-all">
                    <span>Change all ${i.length} to</span>
                    <select @change=${n=>this._assignGroup(t,n)}>
                      ${this._renderLightOptions(e.marker.lightEntity)}
                    </select>
                  </label>`:v}
              ${C(t.rows,n=>n.marker.id,n=>this._renderMarkerRow(n.marker,n.index))}
            </div>`:v}
      </div>
    `}_renderCopyOffer(){let t=this.model.otherMarkerFiles.filter(e=>e.mode===this._mode);return!this._canEdit||!this._path||!t.length?v:c`
      <div class="hv-notice hv-notice-ok">
        <div>
          No markers on this ${this._mode==="3d"?"model":"picture"} yet. If it shows the same view as another
          one, you can start with a copy of those markers:
        </div>
        ${t.map(e=>c`<button
            class="control-btn"
            @click=${()=>this._setHouseView(this._mode,this._modePath,e.path)}
          >
            Copy ${e.count} from ${e.path.split("/").pop()}
          </button>`)}
      </div>
    `}_renderMarkerRow(t,e){let{color:i}=$(this.hass,t.lightEntity);return c`
      <div
        class="hv-marker-item ${this._isHighlighted(t.id)?"highlight":""}"
        data-marker-id=${t.id}
        title="Point at this row to find its marker in the view"
        @mouseenter=${()=>this._hoverIds=[t.id]}
        @mouseleave=${()=>this._hoverIds=[]}
        @focusin=${()=>this._hoverIds=[t.id]}
        @focusout=${()=>this._hoverIds=[]}
      >
        <span class="hv-marker-num">${e+1}</span>
        <div class="hv-marker-dot ${t.points?"line":""}" style="background:${i}"></div>
        ${this._canEdit?this._renderMarkerControls(t):c`<span>${this._markerLightName(t)}</span>`}
      </div>
    `}_markerLightName(t){return t.lightEntity===null?"No light chosen yet":this.lights.find(e=>e.lightEntity===t.lightEntity)?.lightName??this._friendlyName(t.lightEntity)}_friendlyName(t){return this.hass?.states[t]?.attributes.friendly_name??t}_otherLights(){let t=new Set;for(let e of this.lights){t.add(e.lightEntity);for(let i of R(this.hass,e.lightEntity))t.add(i)}return Object.keys(this.hass?.states??{}).filter(e=>e.startsWith("light.")&&!t.has(e)).sort((e,i)=>this._friendlyName(e).localeCompare(this._friendlyName(i)))}_renderLightOptions(t,e="Choose a light"){let i=this.lights.filter(r=>!R(this.hass,r.lightEntity).length);return c`
          <option value="" ?selected=${!t}>${e}</option>
          ${this.lights.filter(r=>R(this.hass,r.lightEntity).length).map(r=>c`
                <optgroup label=${r.lightName}>
                  <option value=${r.lightEntity} ?selected=${t===r.lightEntity}>
                    ${r.lightName} (whole group)
                  </option>
                  ${R(this.hass,r.lightEntity).map(o=>c`
                      <option value=${o} ?selected=${t===o}>
                        ${this._friendlyName(o)}
                      </option>
                    `)}
                </optgroup>
              `)}
          ${i.length?c`<optgroup label="Single lights">
                ${i.map(r=>c`
                    <option value=${r.lightEntity} ?selected=${t===r.lightEntity}>
                      ${r.lightName}
                    </option>
                  `)}
              </optgroup>`:v}
          ${(()=>{let r=this._otherLights();return r.length?c`
              <optgroup label="Other lights">
                ${r.map(o=>c`
                    <option value=${o} ?selected=${t===o}>${this._friendlyName(o)}</option>
                  `)}
              </optgroup>
            `:v})()}
    `}_renderMarkerControls(t){return c`
        <select
          aria-label="Light for this marker"
          @change=${e=>this._assignMarker(t.id,e.target.value)}
        >
          ${this._renderLightOptions(t.lightEntity)}
        </select>
        <label class="hv-size" title="Marker size">
          <span>Size</span>
          <input
            type="range"
            min="0.25"
            max="4"
            step="0.05"
            .value=${String(this._markerSize(t))}
            @input=${e=>this._onSizeInput(t,e)}
            @change=${e=>this._onSizeChange(t,e)}
          />
          <input
            class="hv-size-num"
            type="number"
            min="0.25"
            max="4"
            step="0.05"
            aria-label="Marker size"
            .value=${String(this._markerSize(t))}
            @change=${e=>this._onSizeChange(t,e)}
          />
        </label>
        <button
          class="control-btn"
          title="Give every marker in this view this size"
          @click=${()=>this._useSizeForAll(t)}
        >
          Use for all
        </button>
        <button
          class="control-btn"
          title="Add another marker like this one (same light and size) to drag into place"
          @click=${()=>this._duplicateMarker(t)}
        >
          Duplicate
        </button>
        <button class="control-btn" @click=${()=>this._removeMarker(t.id)}>Remove</button>
    `}_renderViewer(){return this._mode==="3d"?c`
        <div class="hv-viewer three">
          <div id="viewer-3d-host"></div>
          ${this._path?v:c`<div class="hv-placeholder">
                No 3D model loaded yet.<br />
                Upload a <code>.glb</code> model of your house above.<br /><br />
                <button class="hv-link" @click=${()=>this._helpOpen=!0}>
                  New to this? See how to get your house in
                </button>
              </div>`}
          ${this._loading?c`<div class="hv-loading">LOADING&hellip;</div>`:v}
        </div>
      `:c`
      <div class="hv-viewer">
        ${this._path?this._isUpload(this._path)&&this._blobSrc?.path!==this._path?c`<div class="hv-placeholder">
              ${this._loadError?"Pick another file above, or upload it again.":c`Loading&hellip;`}
            </div>`:c`
              <img
                src=${this._isUpload(this._path)?this._blobSrc.url:this._path}
                alt="House"
                @click=${this._onImageClick}
                @load=${this._onImageLoad}
                @error=${this._onImageError}
              />
              ${this.look==="pixel"?c`<canvas class="hv-pixels"></canvas>`:v}
              ${this.model.markers.filter(t=>t.mode==="2d").map(t=>{if(t.points)return this._renderLine(t);let{color:e}=$(this.hass,t.lightEntity),i=this._markerPos(t),r=_t*this._markerSize(t);return c`
                    <div
                      class="hv-marker ${t.lightEntity===null?"unassigned":""} ${this._canEdit&&!this._drawing?"draggable":""} ${this._dragging?.id===t.id?"dragging":""} ${this._isHighlighted(t.id)?"highlight":""}"
                      style="left:${i.x*100}%;top:${i.y*100}%;width:clamp(6px, ${r}%, 160px);background:${e};color:${e}"
                      @pointerdown=${o=>this._onMarker2dDown(o,t)}
                      @pointermove=${o=>this._onMarker2dMove(o)}
                      @pointerup=${()=>this._onMarker2dUp()}
                      @pointercancel=${()=>this._dragging=null}
                    ></div>
                  `})}
              ${this._renderDrawing()}
            `:c`<div class="hv-placeholder">
              No picture loaded yet.<br />
              Upload a photo of your house or a floor plan above -- any <code>.png</code>,
              <code>.jpg</code> or <code>.webp</code>.<br /><br />
              <button class="hv-link" @click=${()=>this._helpOpen=!0}>
                New to this? See how to get your house in
              </button>
            </div>`}
      </div>
    `}render(){return this.model?this.display?c`${this._path?this._renderViewer():c`<div class="hv-viewer">
            <div class="hv-placeholder">
              No ${this._mode==="3d"?"3D model":"picture"} of your house yet.<br />
              Open <a href="/chromacal">ChromaCal</a> and add one under House View.
            </div>
          </div>`}
      ${this._loadError?c`<p class="hv-error">${this._loadError}</p>`:v}`:c`
      ${this._canEdit?this._renderSetupControls():v}
      ${this._loadError?c`<p class="hv-error">${this._loadError}</p>`:v}

      ${this._path&&this._canEdit?c`<label class="hv-placing">
            <span>Placing</span>
            <select @change=${this._onPlaceLight}>
              ${this._renderLightOptions(this._placeLight,"Choose the light later")}
            </select>
          </label>
          ${this._renderLineTools()}`:v}
      ${this._renderViewer()}
      ${this._renderMatches()}
      ${this._path&&this._canEdit?c`<p class="hv-hint">
            💡 Pick a light next to <b>Placing</b>, then click each spot on the picture or model where it
            shines. Drag a marker to move it. Markers glow with that light's live color.
            ${this._mode==="2d"?c`For lights along a roof, press <b>Draw a roof line</b> and click each corner. Click a finished
                  line to move its corners, and click it again when you're done.`:v}
          </p>`:v}
      ${this._renderMarkerList()}
      ${this._renderHelp()}
    `:v}_renderMatches(){let t=this._matches.length;if(!t||!this._canEdit||this._mode!=="3d")return v;let e=this._matchRow;return c`<div class="hv-matches">
      <span role="status">
        <b>${t===1?"1 more part looks":`${t} more parts look`} like that one.</b>
        ${t===1?"It's":"They're"} outlined in blue. Which light ${t===1?"is it":"are they"}?
      </span>
      <select aria-label="Light for these parts" @change=${this._onMatchLight}>
        ${this._renderLightOptions(this._placeLight,"Choose the light later")}
      </select>
      ${e.length?c`<button
            class="control-btn hv-matches-add"
            @mouseenter=${()=>this._outlineRowOnly(!0)}
            @mouseleave=${()=>this._outlineRowOnly(!1)}
            @focus=${()=>this._outlineRowOnly(!0)}
            @blur=${()=>this._outlineRowOnly(!1)}
            @click=${()=>this._addMatches(e)}
          >
            Just this row (${e.length})
          </button>`:v}
      <button class="control-btn hv-matches-add" @click=${()=>this._addMatches(this._matches)}>
        ${t===1?"Add it":`Add all ${t}`}
      </button>
      <button class="control-btn" @click=${()=>this._clearMatches()}>No thanks</button>
    </div>`}_renderSetupControls(){let t=this._mode,e=(this._files?.uploaded??[]).filter(s=>s.kind===t),i=(this._files?.www??[]).filter(s=>s.kind===t),r=this._modePath,o=[...e,...i].some(s=>s.url===r);return c`
      <div class="hv-controls">
        <div class="hv-mode-toggle">
          <button
            class="hv-mode-btn ${t==="2d"?"active":""}"
            title="Show the 2D picture on this screen"
            @click=${()=>this._switchView("2d")}
          >
            🖼️ 2D Picture
          </button>
          <button
            class="hv-mode-btn ${t==="3d"?"active":""}"
            title="Show the 3D model on this screen"
            @click=${()=>this._switchView("3d")}
          >
            📦 3D Model
          </button>
        </div>
        <select class="hv-file-select" @change=${this._onPick} aria-label="Choose a file">
          <option value="" ?selected=${!r||!o}>
            ${r&&!o?r.split("/").pop():t==="2d"?"Choose a picture\u2026":"Choose a model\u2026"}
          </option>
          ${e.length?c`<optgroup label="Uploaded to ChromaCal (private)">
                ${e.map(s=>c`<option value=${s.url} ?selected=${s.url===r}>${s.name}</option>`)}
              </optgroup>`:v}
          ${i.length?c`<optgroup label="In your www folder (public, not recommended)">
                ${i.map(s=>c`<option value=${s.url} ?selected=${s.url===r}>${s.url.slice(7)}</option>`)}
              </optgroup>`:v}
        </select>
        <label class="control-btn control-btn-primary hv-upload ${this._uploading?"busy":""}">
          ${this._uploading?"Uploading\u2026":"Upload"}
          <input
            type="file"
            accept=${$t[t]}
            ?disabled=${this._uploading}
            @change=${this._upload}
          />
        </label>
        ${this._isUpload(r)?c`<button class="control-btn" title="Delete this uploaded file" @click=${()=>this._deleteUpload(r)}>
              Delete file
            </button>`:v}
        <button class="control-btn" @click=${()=>this._helpOpen=!0}>Help</button>
      </div>
      ${this._renderPublicWarning(r)}
      <details class="hv-typed-path">
        <summary>Or type a path</summary>
        <div class="hv-typed-row">
          <input
            type="text"
            class="hv-path-input"
            .value=${this._pathInput}
            @input=${s=>this._pathInput=s.target.value}
            placeholder="/local/myhouse.png or /local/myhouse.glb"
          />
          <button class="control-btn" @click=${()=>this._setHouseView(t,this._pathInput.trim())}>Load</button>
        </div>
      </details>
    `}_renderPublicWarning(t){if(this._privateDone&&this._isUpload(t)){let i=this._privateDone.path.slice(7),r=c`<button class="hv-notice-x" aria-label="Dismiss" @click=${()=>this._privateDone=null}>
        ✕
      </button>`;return this._privateDone.removed?c`<div class="hv-notice hv-notice-ok" role="status">
          <div>✅ All set: <b>${i}</b> is gone from your www folder, and only signed-in people can see your house now.</div>
          ${r}
        </div>`:c`<div class="hv-notice hv-notice-ok" role="status">
        <div>
          ✅ Now using a private copy. One more step: the original <b>${i}</b> is still in your <code>www</code>
          folder, where anyone can open it. Remove it here, or delete it yourself with the File editor or Samba add-on.
        </div>
        <button class="control-btn control-btn-primary" @click=${()=>this._removeWwwOriginal()}>
          Remove the public copy
        </button>
        ${r}
      </div>`}if(!t.startsWith("/local/"))return v;let e=!!(this._files&&this.hass?.fetchWithAuth);return c`<div class="hv-notice hv-notice-warn" role="alert">
      <div>
        ⚠️ <b>This file is public.</b> It's in your <code>www</code> folder, and Home Assistant lets anyone who can
        reach your HA address open <code>www</code> files without signing in. If your HA is reachable from the
        internet, so is this ${this._mode==="3d"?"model":"picture"} of your home.
        ${e?c`<b>Make it private</b> to keep a copy only signed-in people can see.`:"Ask an admin to upload it to ChromaCal instead."}
      </div>
      ${e?c`<button
            class="control-btn control-btn-primary"
            ?disabled=${this._uploading}
            @click=${()=>this._makePrivate(t)}
          >
            ${this._uploading?"Copying\u2026":"Make it private"}
          </button>`:v}
    </div>`}_renderHelp(){return this._helpOpen?c`
      <div class="hv-help-backdrop" @click=${()=>this._helpOpen=!1}>
        <div
          class="hv-help"
          role="dialog"
          aria-modal="true"
          aria-label="Getting your house into ChromaCal"
          @click=${t=>t.stopPropagation()}
        >
          <div class="hv-help-head">
            <h3>Getting your house into ChromaCal</h3>
            <button class="control-btn" @click=${()=>this._helpOpen=!1}>Close</button>
          </div>

          <h4>1. Pick 2D or 3D</h4>
          <p>
            <b>2D Picture</b> is the quick way: a photo of the front of your house (take it at dusk or in
            daylight, straight on), a screenshot from a floor plan app, or even a drawing. Any
            <code>.png</code>, <code>.jpg</code> or <code>.webp</code>.
          </p>
          <p>
            <b>3D Model</b> lets you spin the house around. You need a <code>.glb</code> file. Free ways to
            make one:
          </p>
          <ul>
            <li>
              <b>Sweet Home 3D</b> (free, easy): draw the house, add lamps and lights from its furniture
              catalog, then <i>3D view → Export to OBJ format</i>. Open that OBJ in <b>Blender</b> (free)
              with <i>File → Import → Wavefront (.obj)</i>, then <i>File → Export → glTF 2.0</i> and pick
              <i>glTF Binary (.glb)</i>.
            </li>
            <li><b>Blender, SketchUp, Home Designer</b>: export as glTF Binary <code>.glb</code>.</li>
            <li>
              <b>Phone 3D scans</b> (Polycam and similar) work too, but a scan is one solid piece, so lights
              show as dots instead of the fixture glowing.
            </li>
          </ul>

          <h4>2. Upload it</h4>
          <p>
            Click <b>Upload</b> and pick the file (up to ${Math.round((this._files?.maxBytes||52428800)/1048576)} MB). It's saved
            privately in Home Assistant, so only people signed in to your HA can see it. <b>Please don't use your <code>www</code> folder for
            this:</b> Home Assistant lets anyone who can reach your HA address open files there without
            signing in, so a picture or model of your home is public. If you already have one there,
            pick it and press <b>Make it private</b>, then <b>Remove the public copy</b>.
          </p>

          <h4>3. Place your lights</h4>
          <ul>
            <li>
              Pick a light next to <b>Placing</b>, then click (or tap) every spot where it shines. Then pick the
              next light and do the same.
            </li>
            <li>
              In 3D, click right on a lantern, lamp shade or path light and the fixture itself glows with
              the light's color. Walls and windows get a dot instead. If the model has more just like it,
              you can add them all at once.
            </li>
            <li>
              For lights along a roof on a picture, press <b>Draw a roof line</b>, click each corner, then press
              <b>Done</b>. The whole line shows one color, the light's live one. Click it to see its corners and
              drag them.
            </li>
            <li>Drag a marker to move it. Size changes how big it is; <b>Use for all</b> copies that size to every marker.</li>
            <li><b>Duplicate</b> adds another marker like this one beside it -- handy for a row of path lights.</li>
            <li>
              Markers for the same light share one row. Click it to see each marker or give them all another
              light, or press <b>Remove all</b> to start that light over.
            </li>
            <li>Point at a row to make its markers flash, or click a marker to jump to its row.</li>
          </ul>

          <h4>Tips</h4>
          <ul>
            <li>Drag to spin the 3D view, scroll or pinch to zoom, right-drag to pan. It remembers where you left it.</li>
            <li>
              You can have both a 2D picture and a 3D model, each with its own markers. The 2D/3D buttons only
              switch the screen you're on, so a wall tablet can stay on 3D while your phone shows 2D.
            </li>
            <li>
              Every picture and model keeps its own markers, so you can have one for outside and one for inside.
              Pick a file from the list to switch, and its markers come back.
            </li>
            <li>A group (like "Outside Front Lights") can be one marker, or put a marker on each bulb in it.</li>
            <li>Big model? Fewer details and smaller textures load faster, especially on a phone.</li>
          </ul>
        </div>
      </div>
    `:v}};g.styles=j`
    :host {
      display: block;
      container-type: inline-size;
    }

    .hv-file-select {
      flex: 1 1 140px;
      min-width: 0;
      max-width: 100%;
      padding: 8px 10px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .hv-upload {
      display: inline-flex; /* a <label>: without this it wraps like text */
      align-items: center;
      white-space: nowrap;
      flex: 0 0 auto;
      position: relative;
      overflow: hidden;
      cursor: pointer;
    }

    .hv-upload input {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
    }

    .hv-upload.busy {
      opacity: 0.6;
      cursor: progress;
    }

    .hv-typed-path {
      margin: 0 0 12px;
      font-size: 12px;
      color: var(--cc-muted);
    }

    .hv-typed-path summary {
      cursor: pointer;
    }

    .hv-typed-row {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }

    .hv-link {
      background: none;
      border: none;
      padding: 0;
      color: var(--cc-accent);
      font: inherit;
      text-decoration: underline;
      cursor: pointer;
    }

    .hv-help-backdrop {
      position: fixed;
      inset: 0;
      z-index: 20;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 24px 12px;
      overflow-y: auto;
    }

    .hv-help {
      background: var(--cc-s1, #1e1e1e);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius, 8px);
      max-width: 620px;
      width: 100%;
      padding: 16px 20px 20px;
      font-size: 14px;
      line-height: 1.5;
      box-sizing: border-box;
    }

    .hv-help-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .hv-help h3 {
      margin: 0;
      font-size: 17px;
    }

    .hv-help h4 {
      margin: 16px 0 4px;
      font-size: 14px;
      color: var(--cc-accent);
    }

    .hv-help p,
    .hv-help ul {
      margin: 4px 0;
    }

    .hv-help ul {
      padding-left: 20px;
    }

    .hv-help li {
      margin: 3px 0;
    }

    .hv-notice {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
      padding: 10px 12px;
      margin: 0 0 12px;
      border-radius: var(--cc-radius, 8px);
      font-size: 13px;
      line-height: 1.45;
      color: var(--cc-text);
    }

    .hv-notice > div {
      flex: 1 1 260px;
    }

    .hv-notice-warn {
      border: 1.5px solid #e0a100;
      background: rgba(224, 161, 0, 0.12);
    }

    .hv-notice-ok {
      border: 1.5px solid #2e9e4f;
      background: rgba(46, 158, 79, 0.12);
    }

    .hv-notice-x {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--cc-muted);
      cursor: pointer;
      font-size: 14px;
    }

    .hv-controls {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }

    .hv-mode-toggle {
      display: flex;
      gap: 6px;
    }

    .hv-mode-btn {
      padding: 8px 14px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-muted);
      font-size: 11px;
      letter-spacing: 1px;
      cursor: pointer;
      transition:
        border-color 0.2s,
        color 0.2s;
    }

    .hv-mode-btn.active {
      border-color: var(--cc-accent);
      color: var(--cc-accent);
    }

    .hv-path-input {
      flex: 1;
      min-width: 180px;
      padding: 8px 10px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .hv-viewer {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      container-type: inline-size; /* line thickness follows its width */
      background: var(--cc-s2);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius, 8px);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: crosshair;
    }

    /* On a dashboard: edge to edge, and never taller than the screen. */
    :host([display]) .hv-viewer {
      max-width: calc((100vh - var(--header-height, 56px)) * 16 / 9);
      margin: 0 auto;
      border: 0;
      border-radius: var(--hv-display-radius, 0);
      overflow: hidden;
      cursor: default;
    }

    :host([look="hologram"]) .hv-viewer,
    :host([look="clear"]) .hv-viewer,
    :host([look="toon"]) .hv-viewer,
    :host([look="pixel"]) .hv-viewer {
      background: none;
    }

    /* No hard edge where the picture or the lawn stops. */
    :host([look="hologram"]) .hv-viewer canvas,
    :host([look="clear"]) .hv-viewer canvas,
    :host([look="toon"]) .hv-viewer canvas,
    :host([look="toon"]) .hv-viewer img,
    :host([look="pixel"]) .hv-viewer canvas,
    :host([look="hologram"]) .hv-viewer img {
      mask-image:
        linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent),
        linear-gradient(transparent, #000 5%, #000 78%, transparent);
      mask-composite: intersect;
    }

    :host([look="hologram"]) .hv-viewer img {
      filter: var(--hv-tone, grayscale(1) sepia(1) hue-rotate(155deg) saturate(2.4) brightness(1.15));
    }

    :host([look="toon"]) .hv-viewer img {
      filter: var(--hv-tone, saturate(1.6) contrast(1.1) brightness(1.15));
    }

    :host([display][fill]) .hv-viewer.three {
      max-width: none;
      height: 100%;
      aspect-ratio: auto;
    }

    /* A picture keeps its shape, so its markers stay on the right spots. */
    :host([display][fill]) {
      display: flex;
      align-items: center;
    }

    :host([display]:not([still])) .hv-viewer.three {
      cursor: grab;
    }

    :host([display]:not([still])) .hv-viewer.three:active {
      cursor: grabbing;
    }

    :host([look="pixel"]) .hv-viewer canvas {
      image-rendering: pixelated;
    }

    :host([look="pixel"]) .hv-viewer img {
      opacity: 0; /* still there, so the markers line up with it */
    }

    :host([look="pixel"]) .hv-marker {
      border-radius: 0;
    }

    .hv-viewer .hv-pixels {
      position: absolute;
      inset: 0;
      height: 100%;
      object-fit: contain;
      pointer-events: none;
    }

    :host([display]) .hv-placeholder a {
      color: var(--cc-accent);
    }

    :host([still]) .hv-viewer canvas,
    :host([still]) .hv-viewer img {
      pointer-events: none;
    }

    #viewer-3d-host {
      position: absolute;
      inset: 0;
    }

    .hv-line {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      pointer-events: none;
      filter: drop-shadow(0 0 5px currentColor);
    }

    .hv-line polyline {
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }

    .hv-line-lit {
      stroke: currentColor;
      stroke-width: var(--hv-line-width);
    }

    .hv-line.unassigned .hv-line-lit {
      stroke-dasharray: 6 8;
    }

    .hv-line.highlight .hv-line-lit {
      animation: hv-line-pulse 0.45s ease-in-out infinite alternate;
    }

    @keyframes hv-line-pulse {
      to { stroke: #fff; }
    }

    /* Wider than the line, so a finger can hit it. */
    .hv-line-grab {
      stroke: transparent;
      stroke-width: max(22px, var(--hv-line-width));
    }

    .hv-line.draggable .hv-line-grab {
      pointer-events: stroke;
      cursor: grab;
      touch-action: none;
    }

    .hv-corner {
      position: absolute;
      z-index: 3;
      width: 22px;
      height: 22px;
      box-sizing: border-box;
      border: 3px solid #fff;
      border-radius: 50%;
      background: var(--cc-accent);
      box-shadow: 0 0 4px #000;
      transform: translate(-50%, -50%);
      cursor: move;
      touch-action: none;
    }

    .hv-corner.drawing {
      width: 12px;
      height: 12px;
      border-width: 2px;
      pointer-events: none;
    }

    .hv-draw {
      margin-bottom: 10px;
    }

    .hv-viewer img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      user-select: none;
    }

    .hv-viewer canvas {
      width: 100% !important;
      height: 100% !important;
      display: block;
    }

    .hv-placeholder {
      text-align: center;
      color: var(--cc-muted);
      font-size: 12px;
      padding: 20px;
      line-height: 1.8;
    }

    .hv-placeholder code {
      background: var(--cc-s1);
      padding: 2px 6px;
      border-radius: 4px;
      color: var(--cc-accent);
    }

    .hv-loading {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--cc-muted);
      background: rgba(0, 0, 0, 0.35);
      letter-spacing: 2px;
      font-size: 12px;
    }

    .hv-error {
      color: var(--cc-red);
      font-size: 12px;
      margin: 0 0 8px;
    }

    .hv-matches {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 8px 0;
      padding: 10px 12px;
      border: 1px solid var(--cc-accent);
      border-radius: 8px;
      background: var(--cc-s2);
    }

    .hv-matches > span {
      flex: 1 1 100%;
    }

    .hv-matches > select {
      flex: 1 1 200px;
      min-width: 0;
      padding: 8px;
      border: 1px solid var(--cc-border);
      border-radius: 6px;
      background: var(--cc-s1);
      color: var(--cc-text);
      font: inherit;
    }

    .hv-matches-add {
      border-color: var(--cc-accent);
      color: var(--cc-accent);
    }

    .hv-hint {
      font-size: 11px;
      color: var(--cc-muted);
      margin: 8px 0;
    }

    .hv-marker {
      position: absolute;
      aspect-ratio: 1;
      box-sizing: border-box;
      border-radius: 50%;
      border: 2px solid #fff;
      transform: translate(-50%, -50%);
      box-shadow: 0 0 12px currentColor;
      pointer-events: none;
    }

    .hv-marker.highlight {
      z-index: 2;
      animation: hv-pulse 0.9s ease-in-out infinite alternate;
    }

    @keyframes hv-pulse {
      from { outline: 3px solid #fff; outline-offset: 2px; }
      to { outline: 3px solid #fff; outline-offset: 7px; }
    }

    .hv-marker-item.highlight {
      background: var(--cc-s2);
      outline: 1px solid var(--cc-accent);
      border-radius: var(--cc-radius, 8px);
    }

    .hv-marker-item .hv-marker-dot.line {
      width: 20px;
      height: 6px;
      border-radius: 3px;
    }

    .hv-marker-num {
      min-width: 1.6em;
      text-align: right;
      font-size: 12px;
      color: var(--cc-muted);
      font-variant-numeric: tabular-nums;
    }

    .hv-marker.draggable {
      pointer-events: auto;
      cursor: grab;
      touch-action: none;
    }

    .hv-marker.dragging {
      cursor: grabbing;
      opacity: 0.85;
    }

    .hv-size {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--cc-muted);
    }

    .hv-size input[type="range"] {
      width: 90px;
    }

    .hv-size-num {
      width: 58px;
      background: var(--cc-s2);
      color: var(--cc-text);
      border: 1px solid var(--cc-border);
      border-radius: 6px;
      padding: 3px 4px;
    }

    .hv-marker.unassigned {
      background: var(--cc-muted) !important;
      border-style: dashed;
    }

    .hv-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 12px;
    }

    .hv-marker-item {
      display: flex;
      flex-wrap: wrap; /* the buttons drop to a second line on a phone */
      align-items: center;
      gap: 10px;
    }

    .hv-placing,
    .hv-group-all {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--cc-text);
    }

    .hv-placing {
      margin: 10px 0;
    }

    .hv-placing select,
    .hv-group-all select {
      flex: 1 1 auto;
      min-width: 0;
      padding: 8px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .hv-group-head {
      display: flex;
      align-items: center;
      gap: 10px;
      border-radius: var(--cc-radius, 8px);
    }

    .hv-group-head.highlight {
      background: var(--cc-s2);
      outline: 1px solid var(--cc-accent);
    }

    .hv-group-toggle {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 4px;
      border: none;
      background: none;
      color: var(--cc-text);
      font: inherit;
      font-size: 13px;
      text-align: left;
      cursor: pointer;
    }

    .hv-group-arrow {
      font-size: 10px;
      width: 1.6em;
      text-align: right;
      color: var(--cc-muted);
    }

    .hv-group-name {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .hv-group-count {
      color: var(--cc-muted);
      white-space: nowrap;
    }

    .hv-group-rows {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 4px 0 10px 10px;
      padding-left: 10px;
      border-left: 2px solid var(--cc-border);
    }

    .hv-marker-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .hv-marker-item select {
      flex: 1 1 180px;
      padding: 6px 8px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
    }

    .control-btn {
      padding: 6px 12px;
      border-radius: var(--cc-radius, 8px);
      border: 1px solid var(--cc-border);
      background: var(--cc-s2);
      color: var(--cc-text);
      cursor: pointer;
      font-size: 12px;
    }

    .control-btn:hover {
      opacity: 0.85;
    }

    .control-btn:disabled {
      opacity: 0.45;
      cursor: default;
    }

    .control-btn-primary {
      background: var(--cc-accent);
      color: var(--cc-on-accent, var(--cc-s1));
      border-color: var(--cc-accent);
    }

    /* Phone-width: a marker row is two tight lines (light on top; size and
       buttons below) instead of three loose ones. */
    @container (max-width: 560px) {
      .hv-marker-item {
        gap: 6px;
        padding: 6px 0;
        border-bottom: 1px solid var(--cc-border);
      }

      .hv-marker-item select {
        flex: 1 1 calc(100% - 60px);
      }

      /* No indent: a row's buttons need the full width to stay on one line. */
      .hv-group-rows {
        margin-left: 0;
        padding-left: 0;
        border-left: none;
      }

      .hv-size > span {
        display: none;
      }

      .hv-size input[type="range"] {
        width: 64px;
      }

      .hv-size-num {
        width: 48px;
      }

      .hv-marker-item .control-btn {
        padding: 5px 8px;
        font-size: 12px;
      }

      .hv-mode-btn {
        flex: 1;
      }

      .hv-mode-toggle {
        flex: 1 1 100%;
      }

      /* Picker on its own line, then Upload / Delete / Help together. */
      .hv-file-select {
        flex: 1 0 100%;
      }
  `,m([x({attribute:!1})],g.prototype,"hass",2),m([x({attribute:!1})],g.prototype,"model",2),m([x({attribute:!1})],g.prototype,"lights",2),m([b()],g.prototype,"_pathInput",2),m([b()],g.prototype,"_loadError",2),m([b()],g.prototype,"_loading",2),m([b()],g.prototype,"_dragging",2),m([b()],g.prototype,"_movedTo",2),m([b()],g.prototype,"_drawing",2),m([b()],g.prototype,"_lineDrag",2),m([b()],g.prototype,"_movedLines",2),m([b()],g.prototype,"_sizePreview",2),m([x({type:Boolean,reflect:!0})],g.prototype,"display",2),m([x({type:Boolean,reflect:!0})],g.prototype,"still",2),m([x()],g.prototype,"view",2),m([x({reflect:!0})],g.prototype,"look",2),m([x()],g.prototype,"tint",2),m([x()],g.prototype,"paper",2),m([x({type:Boolean,reflect:!0})],g.prototype,"fill",2),m([x({type:Number})],g.prototype,"zoom",2),m([x({type:Number})],g.prototype,"glow",2),m([x({type:Boolean})],g.prototype,"sway",2),m([x({type:Boolean})],g.prototype,"calm",2),m([X("#viewer-3d-host")],g.prototype,"_viewer3dHost",2),m([b()],g.prototype,"_matches",2),m([b()],g.prototype,"_files",2),m([b()],g.prototype,"_uploading",2),m([b()],g.prototype,"_helpOpen",2),m([b()],g.prototype,"_privateDone",2),m([b()],g.prototype,"_localMode",2),m([b()],g.prototype,"_blobSrc",2),m([b()],g.prototype,"_placeChoice",2),m([b()],g.prototype,"_openGroups",2),m([b()],g.prototype,"_hoverIds",2),m([b()],g.prototype,"_pickedId",2),g=m([V("chromacal-house-view")],g);export{g as ChromaCalHouseView};
