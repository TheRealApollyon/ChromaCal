import{a as c,b as I,d as m,h as G,i as N,j as W,k as y,l as v,m as V,n as A,p as T}from"./chunk-2ZWAKG44.js";import{a as u}from"./chunk-JFKSI6I7.js";function at(w,x=location.href){let t;try{t=new URL(w,x)}catch{return!1}return t.protocol==="blob:"||t.protocol==="data:"?!0:t.origin===new URL(x).origin&&t.pathname.startsWith("/local/")}function Y(w,x){let t=new w.LoadingManager;return t.setURLModifier(e=>{if(at(e))return e;throw x?.(),new Error("ChromaCal blocked a file this 3D model tried to load from another address.")}),t}var lt="chromacal",X=5;function R(w,x){if(!x)return{color:"#888888",isOn:!1};let t=w.states[x];if(!t)return{color:"#888888",isOn:!1};if(!(t.state==="on"))return{color:"#333333",isOn:!1};let r=(T(w,x).map(s=>w.states[s]).find(s=>s?.state==="on"&&Array.isArray(s.attributes.rgb_color))??t).attributes.rgb_color;return{color:r?`rgb(${r.join(",")})`:"#f59e0b",isOn:!0}}var ht=2.2,q=.6,J=30,K=.0065,ct=.05,dt=.45,pt=48e3,H=360,ut=6e5,gt=1500,mt=.012,Q=5,_t=384,vt=.03,ft=.005,bt=100,Z="/api/chromacal/house_files",wt="/api/chromacal/house_files_remove_www_original",C="chromacal-house-view-mode",tt="chromacal-house-view-place-light",et=/^\/api\/chromacal\/house_files\/[a-z0-9][a-z0-9._-]{0,79}$/,yt={"2d":".png,.jpg,.jpeg,.webp,.gif","3d":".glb"},it={r:1,g:1,b:1},xt="chromacal-house-view-camera:",rt=w=>Math.min(1,Math.max(0,w)),L=w=>Math.round(w*1e4)/1e4;function F(w,x,t){let e=(s,o)=>{let n=w.map(a=>a[o]);return Math.min(1-Math.max(...n),Math.max(-Math.min(...n),s))},[i,r]=[e(x,0),e(t,1)];return w.map(s=>[L(s[0]+i),L(s[1]+r)])}var B=(w,x)=>JSON.stringify(w)===JSON.stringify(x),p=class extends N{constructor(){super(...arguments);this.lights=[];this._pathInput="";this._loadError=null;this._loading=!1;this._dragging=null;this._movedTo={};this._drawing=null;this._lineDrag=null;this._movedLines={};this._sizePreview={};this.display=!1;this.still=!1;this.view="";this.look="";this.tint="";this.paper="";this.fill=!1;this.zoom=100;this.sway=!1;this.calm=!1;this._houseCorners=null;this._handPlaced=!1;this._sway=0;this._swayClock=0;this._needsDraw=!0;this._lastDraw=0;this._threeMod=null;this._GLTFLoaderCtor=null;this._OrbitControlsCtor=null;this._scene=null;this._camera=null;this._renderer=null;this._controls=null;this._raycaster=null;this._model3d=null;this._markerMeshes=new Map;this._animId=null;this._resizeObserver=null;this._pointerDownPos=null;this._loaded3dPath=null;this._modelScale=10;this._drag3dId=null;this._matches=[];this._matchRow=[];this._matchClicked=null;this._matchOutlines=[];this._files=null;this._uploading=!1;this._helpOpen=!1;this._privateDone=null;this._localMode=null;this._blobSrc=null;this._blobLoading=null;this._placeChoice=null;this._openGroups=new Set;this._hoverIds=[];this._pickedId=null;this._dragPart=void 0;this._litParts=new Map;this._animate=(t=0)=>{this._animId=requestAnimationFrame(this._animate);let e=this.sway||this._sway!==0;if(e&&t-this._lastDraw<32)return;e&&this._swayHouse(t);let i=this._controls?.update()??!1;this.display&&!i&&!this._needsDraw&&t-this._lastDraw<1e3||(this._needsDraw=!1,this._lastDraw=t,this._applyHighlight3d(t),this._renderer&&this._scene&&this._camera&&this._renderer.render(this._scene,this._camera))}}connectedCallback(){super.connectedCallback();try{let t=localStorage.getItem(C);this._localMode=t==="2d"||t==="3d"?t:null,this._placeChoice=localStorage.getItem(tt)}catch{this._localMode=null}this._pathInput=this.model?this._modePath:"",this.hasUpdated&&this.requestUpdate()}get shownView(){return this._mode}get _mode(){return this.view?this.view:this._localMode??this.model?.mode??"2d"}get _modePath(){return this.model?this._mode==="3d"?this.model.path3d:this.model.path2d:""}_switchView(t){if(t!==this._mode){this._drawing=null,this._localMode=t;try{localStorage.setItem(C,t)}catch{}this._loadError=null,this._loaded3dPath=null,this._pathInput=this._modePath}}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene(),this._loaded3dPath=null,this._blobSrc&&URL.revokeObjectURL(this._blobSrc.url),this._blobSrc=null}willUpdate(t){if(t.has("model")&&this.model){let i=new Map(this.model.markers.map(s=>[s.id,s])),r=(s,o)=>Object.fromEntries(Object.entries(s).filter(([n,a])=>{let l=i.get(n);return l!==void 0&&!o(l,a)}));this._movedTo=r(this._movedTo,(s,o)=>s.x===o.x&&s.y===o.y&&s.z===o.z&&(o.part===void 0||s.part===o.part)),this._movedLines=r(this._movedLines,(s,o)=>B(s.points,o)),this._sizePreview=r(this._sizePreview,(s,o)=>s.size===o)}t.has("zoom")&&this._onResize(),t.has("model")&&this.model&&!t.get("model")&&(this._pathInput=this._modePath);let e=t.get("model");e&&this.model&&(this._mode==="3d"?e.path3d:e.path2d)!==this._modePath&&(this._loadError=null,this._drawing=null)}get _path(){let t=this._modePath;return et.test(t)||t.startsWith("/local/")&&!t.split("/").includes("..")&&!t.includes("//")?t:""}firstUpdated(){this._refreshFiles()}updated(t){if(this.model&&this._mode==="2d"&&this._ensureImageSource(),this.model&&this._mode==="3d"&&this._path){let e=["look","tint","paper"].some(i=>t.has(i)&&t.get(i)!==void 0);this.isConnected&&(this._loaded3dPath!==this._path||e?this._loadModel(this._path):t.has("model")&&this._syncMarkerMeshes())}t.has("hass")&&this.model&&this._mode==="3d"&&this._updateLiveMarkerColors3d()}_callService(t,e){this.hass.callService(lt,t,e)}_isUpload(t){return et.test(t)}async _sourceUrl(t){if(!this._isUpload(t))return t;if(this._blobSrc?.path===t)return this._blobSrc.url;if(!this.hass?.fetchWithAuth)throw new Error("This Home Assistant version can't load uploaded files.");let e=await this.hass.fetchWithAuth(t);if(!e.ok)throw new Error(e.status===404?"That uploaded file no longer exists.":`Could not load the file (${e.status}).`);let i=URL.createObjectURL(await e.blob());return this._blobSrc&&URL.revokeObjectURL(this._blobSrc.url),this._blobSrc={path:t,url:i},i}_ensureImageSource(){let t=this._path;!t||!this._isUpload(t)||this._blobSrc?.path===t||this._blobLoading===t||(this._blobLoading=t,this._sourceUrl(t).then(()=>this._loadError=null).catch(e=>this._loadError=e instanceof Error?e.message:String(e)).finally(()=>this._blobLoading=null))}async _refreshFiles(){if(!(!this._canEdit||!this.hass?.fetchWithAuth))try{let t=await this.hass.fetchWithAuth(Z);if(!t.ok)return;let e=await t.json();this._files={uploaded:e.uploaded??[],www:e.www??[],maxBytes:e.max_bytes??0}}catch{}}async _upload(t){let e=t.target,i=e.files?.[0];e.value="",i&&await this._uploadFile(i)}async _makePrivate(t){if(!t.startsWith("/local/"))return;let e=decodeURIComponent(t.split("/").pop()??"");if(this._privateDone=null,/\.(svg|gltf)$/i.test(e)){this._loadError=e.toLowerCase().endsWith(".svg")?"SVG pictures can't be stored privately. Save it as a PNG or JPG, then use Upload.":".gltf models can't be stored privately. Export it as a single .glb file, then use Upload.";return}this._uploading=!0;try{let i=await fetch(t,{cache:"no-store"});if(!i.ok)throw new Error(`Could not read ${e} (${i.status}).`);let r=await i.blob(),s=await this._uploadFile(new File([r],e,{type:r.type}),t);s&&(this._privateDone={path:t,copy:s,removed:!1})}catch(i){this._loadError=i instanceof Error?i.message:String(i)}finally{this._uploading=!1}}async _removeWwwOriginal(){let t=this._privateDone;if(!t||!this.hass?.fetchWithAuth)return;let e=t.path.slice(7);if(!confirm(`Delete ${e} from your www folder? ChromaCal keeps its private copy, but a photo's date, location and any video in it are not in that copy.`))return;let i=await this.hass.fetchWithAuth(wt,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:t.path,copy:t.copy})});if(!i.ok&&i.status!==404){let r=(await i.text()).trim();this._loadError=r&&r.length<200?r:`Could not remove ${e} (${i.status}).`;return}this._privateDone={...t,removed:!0},await this._refreshFiles()}async _uploadFile(t,e){if(!this.hass?.fetchWithAuth)return null;if(this._files?.maxBytes&&t.size>this._files.maxBytes)return this._loadError=`That file is ${(t.size/1048576).toFixed(1)} MB. The limit is ${Math.round(this._files.maxBytes/1048576)} MB.`,null;this._uploading=!0,this._loadError=null;try{let i=new FormData;i.append("file",t,t.name);let r=await this.hass.fetchWithAuth(Z,{method:"POST",body:i});if(!r.ok){let o=(await r.text()).trim();throw new Error(o&&o.length<200?o:`Upload failed (${r.status}).`)}let s=await r.json();return await this._refreshFiles(),this._pathInput=s.url,this._setHouseView(s.kind,s.url,e),s.name??s.url.split("/").pop()??null}catch(i){return this._loadError=i instanceof Error?i.message:String(i),null}finally{this._uploading=!1}}async _deleteUpload(t){if(!this._isUpload(t)||!this.hass?.fetchWithAuth)return;let e=t.split("/").pop();if(!confirm(`Delete ${e}? The picture/model is gone for good. Its markers are kept: they come back if you upload a file with the same name, and you can copy them to another one.`))return;let i=await this.hass.fetchWithAuth(t,{method:"DELETE"});if(!i.ok&&i.status!==404){this._loadError=`Could not delete ${e} (${i.status}).`;return}await this._refreshFiles();for(let r of["2d","3d"])(r==="3d"?this.model.path3d:this.model.path2d)===t&&this._setHouseView(r,"")}_onPick(t){let e=t.target.value;if(!e)return;this._pathInput=e;let i=[...this._files?.uploaded??[],...this._files?.www??[]].find(r=>r.url===e)?.kind;this._setHouseView(i??this._mode,e)}_setHouseView(t,e,i){if(t!==this._mode&&(this._loadError=null),this._localMode!==null&&this._localMode!==t){this._localMode=t;try{localStorage.setItem(C,t)}catch{}}this._loaded3dPath=null,this._callService("set_house_view",i?{mode:t,path:e,copy_markers_from:i}:{mode:t,path:e})}get _placeLight(){let t=this._placeChoice;return t===""||t&&this.hass?.states[t]?t:this.lights.length===1?this.lights[0].lightEntity:""}_onPlaceLight(t){this._placeChoice=t.target.value;try{localStorage.setItem(tt,this._placeChoice)}catch{}}_addMarker(t,e,i,r,s={}){this._callService("add_house_marker",{mode:t,x:e,y:i,z:r??void 0,size:s.size,light_entity:s.lightEntity??void 0,part:s.part??void 0})}_duplicateMarker(t){if(t.points){let a=this._linePoints(t),l=F(a,0,.05);this._addLine(B(a,l)?F(a,0,-.05):l,t.lightEntity,this._markerSize(t));return}let e=this._markerPos(t),i=this._markerSize(t),r=t.mode==="2d",s=r?.03:this._modelScale*K*i*3,o=this.model.markers.filter(a=>a.mode===t.mode).map(a=>this._markerPos(a)),n=this._freeSpotNear(e,s,o,r);this._addMarker(t.mode,n.x,n.y,r?null:n.z,{size:i,lightEntity:t.lightEntity})}_freeSpotNear(t,e,i,r){let s=t.z??0,o=a=>i.every(l=>Math.hypot(l.x-a.x,l.y-a.y,r?0:(l.z??0)-s)>e*.6),n=a=>!r||a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1;for(let a=1;a<=40;a++)for(let[l,d]of[[a,0],[-a,0],[0,r?a:-a]]){let h={x:t.x+l*e,y:t.y+d*e,z:t.z};if(n(h)&&o(h))return h}return{x:t.x+e,y:t.y,z:t.z}}_isHighlighted(t){return this._hoverIds.length?this._hoverIds.includes(t):t===this._pickedId}_pickMarker(t,e=!0){this._pickedId=t;let i=this.model.markers.find(r=>r.id===t);i&&this._setGroupOpen(i.lightEntity??"",!0),e&&this.updateComplete.then(()=>this.renderRoot.querySelector(`.hv-marker-item[data-marker-id="${t}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}))}_applyHighlight3d(t){for(let[e,i]of this._markerMeshes){let r=i.material,s=i.userData.baseScale??i.scale.x,o=i.userData.liveColor??"#888",n=this._litParts.get(e),a=this._isHighlighted(e);if(a&&this._drag3dId!==e){let l=.5+.5*Math.sin(t/150);n?n.glow.color.setStyle(o).lerp(it,l*.85):(i.visible=!0,r.depthTest=!1,i.renderOrder=999,i.scale.setScalar(s*(1.15+.25*l)),r.color.setStyle(o).lerp(it,l*.85))}else i.userData.highlighted&&(n?.glow.color.setStyle(o),r.color.setStyle(o),r.depthTest=!0,i.renderOrder=0,i.scale.setScalar(s),this._drag3dId!==e&&(i.visible=!this._litParts.has(e)));i.userData.highlighted=a}}_assignMarker(t,e){this._callService("assign_house_marker",{marker_id:t,light_entity:e||void 0})}_removeMarker(t){this._callService("remove_house_marker",{marker_id:t})}_updateMarker(t,e){let i={marker_id:t};for(let[r,s]of Object.entries(e))s!==void 0&&(s!==null||r==="part")&&(i[r]=s);this._callService("update_house_marker",i)}_markerPos(t){return this._dragging?.id===t.id?this._dragging:this._movedTo[t.id]??t}_markerPart(t){let e=this._movedTo[t.id]?.part;return e!==void 0?e:t.part}_markerSize(t){return this._sizePreview[t.id]??t.size}_onMarker2dDown(t,e){if(!this._canEdit)return;t.preventDefault(),t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId);let i=this._markerPos(e);this._dragging={id:e.id,x:i.x,y:i.y,z:null}}_onMarker2dMove(t){if(!this._dragging)return;let e=this.renderRoot.querySelector(".hv-viewer img");if(!e)return;let i=e.getBoundingClientRect(),r=s=>Math.min(1,Math.max(0,s));this._dragging={...this._dragging,x:r((t.clientX-i.left)/i.width),y:r((t.clientY-i.top)/i.height)}}_onMarker2dUp(){let t=this._dragging;if(this._dragging=null,!t)return;let e=this.model.markers.find(r=>r.id===t.id);if(!e)return;let i=this._markerPos(e);if(i.x===t.x&&i.y===t.y){this._pickMarker(t.id);return}this._movedTo={...this._movedTo,[t.id]:{x:t.x,y:t.y,z:null}},this._updateMarker(t.id,{x:t.x,y:t.y})}_addLine(t,e,i){this._callService("add_house_marker",{mode:"2d",x:t[0][0],y:t[0][1],points:t,size:i,light_entity:e??void 0})}_finishLine(){!this._drawing||this._drawing.length<2||(this._addLine(this._drawing,this._placeLight||null),this._drawing=null)}_linePoints(t){return this._lineDrag?.id===t.id?this._lineDrag.points:this._movedLines[t.id]??t.points??[]}_pictureSpot(t){let e=this.renderRoot.querySelector(".hv-viewer img")?.getBoundingClientRect();return e?[(t.clientX-e.left)/e.width,(t.clientY-e.top)/e.height]:null}_onLineDown(t,e,i){let r=this._pictureSpot(t);if(!this._canEdit||this._drawing||!r)return;t.preventDefault(),t.stopPropagation(),t.currentTarget.setPointerCapture(t.pointerId);let s=this._linePoints(e);this._lineDrag={id:e.id,corner:i,start:r,from:s,points:s}}_onLineMove(t){let e=this._lineDrag,i=this._pictureSpot(t);if(!e||!i)return;let[r,s]=[i[0]-e.start[0],i[1]-e.start[1]],o=this.renderRoot.querySelector(".hv-viewer img").getBoundingClientRect();if(e.points===e.from&&Math.hypot(r*o.width,s*o.height)<X)return;let n=e.corner===null?F(e.from,r,s):e.from.map((a,l)=>l===e.corner?[L(rt(a[0]+r)),L(rt(a[1]+s))]:a);this._lineDrag={...e,points:n}}_onLineUp(){let t=this._lineDrag;if(this._lineDrag=null,!!t){if(B(t.from,t.points)){t.corner===null&&this._pickedId===t.id?this._pickedId=null:this._pickMarker(t.id,!1);return}this._pickMarker(t.id,!1),this._movedLines={...this._movedLines,[t.id]:t.points},this._callService("update_house_marker",{marker_id:t.id,points:t.points})}}_renderLine(t){let{color:e}=R(this.hass,t.lightEntity),i=this._linePoints(t),r=i.map(n=>n.join(",")).join(" "),s=q*this._markerSize(t),o={move:n=>this._onLineMove(n),up:()=>this._onLineUp(),cancel:()=>this._lineDrag=null};return c`
      <svg
        class="hv-line ${t.lightEntity===null?"unassigned":""} ${this._isHighlighted(t.id)?"highlight":""} ${this._canEdit&&!this._drawing?"draggable":""}"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        style="color:${e};--hv-line-width:max(2px, ${s}cqw)"
      >
        ${I`<polyline class="hv-line-lit" points=${r}></polyline>
          <polyline
            class="hv-line-grab"
            points=${r}
            @pointerdown=${n=>this._onLineDown(n,t,null)}
            @pointermove=${o.move}
            @pointerup=${o.up}
            @pointercancel=${o.cancel}
          ></polyline>`}
      </svg>
      ${this._canEdit&&!this._drawing&&this._pickedId===t.id?i.map((n,a)=>c`<div
              class="hv-corner"
              title="Drag to move this corner"
              style="left:${n[0]*100}%;top:${n[1]*100}%"
              @pointerdown=${l=>this._onLineDown(l,t,a)}
              @pointermove=${o.move}
              @pointerup=${o.up}
              @pointercancel=${o.cancel}
            ></div>`):m}
    `}_renderDrawing(){if(!this._drawing?.length)return m;let{color:t}=R(this.hass,this._placeLight||null);return c`
      <svg
        class="hv-line"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        style="color:${t};--hv-line-width:max(2px, ${q}cqw)"
      >
        ${I`<polyline class="hv-line-lit" points=${this._drawing.map(e=>e.join(",")).join(" ")}></polyline>`}
      </svg>
      ${this._drawing.map(e=>c`<div class="hv-corner drawing" style="left:${e[0]*100}%;top:${e[1]*100}%"></div>`)}
    `}_renderLineTools(){if(this._mode!=="2d")return m;if(!this._drawing)return c`<button class="control-btn hv-draw" @click=${()=>this._drawing=[]}>✏️ Draw a roof line</button>`;let t=this._drawing.length;return c`<div class="hv-matches">
      <span role="status">
        <b>${t===0?"Click where the roof line starts.":"Click the next corner, or the end of the line."}</b>
        ${t>=J?"That's the most corners one line can have.":t>1?"Press Done when the line is finished.":m}
      </span>
      <button class="control-btn hv-matches-add" ?disabled=${t<2} @click=${()=>this._finishLine()}>Done</button>
      <button class="control-btn" ?disabled=${!t} @click=${()=>this._drawing=this._drawing.slice(0,-1)}>
        Undo last corner
      </button>
      <button class="control-btn" @click=${()=>this._drawing=null}>Cancel</button>
    </div>`}_onSizeInput(t,e){this._sizePreview={...this._sizePreview,[t.id]:Number(e.target.value)},this._syncMarkerMeshes()}_onSizeChange(t,e){let i=e.target,r=Math.min(4,Math.max(.25,Number(i.value)||t.size));this._sizePreview={...this._sizePreview,[t.id]:r},this._syncMarkerMeshes(),this._updateMarker(t.id,{size:r})}_useSizeForAll(t){let e=this._markerSize(t),i={...this._sizePreview};for(let r of this.model.markers)r.mode===this._mode&&(i[r.id]=e);this._sizePreview=i,this._syncMarkerMeshes(),this._callService("set_house_marker_sizes",{mode:this._mode,size:e})}_onImageClick(t){if(!this._canEdit)return;let i=t.currentTarget.getBoundingClientRect(),r=(t.clientX-i.left)/i.width,s=(t.clientY-i.top)/i.height;if(!(r<0||r>1||s<0||s>1)){if(this._drawing){this._drawing.length<J&&(this._drawing=[...this._drawing,[L(r),L(s)]]);return}this._addMarker("2d",r,s,null,{lightEntity:this._placeLight||null})}}_onImageError(){let t=this._modePath;this._loadError=this._isUpload(t)?`Could not show ${t.split("/").pop()} -- try uploading it again.`:`Could not load ${t} -- check the path and that the file is in your HA /www/ folder.`}_onImageLoad(t){this._loadError=null;let e=t.target,i=this.renderRoot.querySelector(".hv-pixels");!i||!e.naturalWidth||(i.width=H,i.height=Math.max(1,Math.round(H*e.naturalHeight/e.naturalWidth)),i.getContext("2d")?.drawImage(e,0,0,i.width,i.height))}async _ensureThree(){if(this._threeMod)return;let[t,e,i]=await Promise.all([import("./three.module-B5HU4HCU.js"),import("./GLTFLoader-KXRCFRM3.js"),import("./OrbitControls-X37CB5WA.js")]);this._threeMod=t,this._GLTFLoaderCtor=e.GLTFLoader,this._OrbitControlsCtor=i.OrbitControls}async _loadModel(t){this._loaded3dPath=t,this._loading=!0,this._loadError=null;try{await this._ensureThree();let e=this._viewer3dHost;if(!e||!this.isConnected)return;this._initScene(e),await this._loadGltf(t),this._syncMarkerMeshes()}catch(e){this._loadError=e instanceof Error?e.message:"3D engine failed to load."}finally{this._loading=!1}}_initScene(t){this._disposeScene();let e=this._threeMod,i=t.clientWidth||1,r=t.clientHeight||1,s=new e.Scene;this.look||(s.background=new e.Color(857636));let o=new e.PerspectiveCamera(this._viewAngle(i/r),i/r,.1,2e3);o.position.set(5,5,5);let n=new e.WebGLRenderer({antialias:this.look!=="pixel",alpha:this.look!==""});n.outputColorSpace=e.SRGBColorSpace,this.look==="pixel"&&n.setPixelRatio(H/i),n.setSize(i,r),t.replaceChildren(n.domElement);let a=this.look==="toon"?1.7:.7;s.add(new e.AmbientLight(16777215,a));let l=new e.DirectionalLight(16777215,a);l.position.set(5,10,7),s.add(l),n.domElement.addEventListener("pointerdown",h=>{this._pointerDownPos={x:h.clientX,y:h.clientY},this._onCanvasPointerDown(h)}),n.domElement.addEventListener("pointermove",h=>this._onCanvasPointerMove(h));let d=new this._OrbitControlsCtor(o,n.domElement);d.enableDamping=!0,d.addEventListener("end",()=>{this._handPlaced=!0,this._saveCamera()}),n.domElement.addEventListener("pointerup",h=>{let g=this._pointerDownPos;if(this._pointerDownPos=null,this._drag3dId!==null){this._endDrag3d();return}g&&Math.hypot(h.clientX-g.x,h.clientY-g.y)<X&&this._onCanvasClick(h)}),n.domElement.addEventListener("dblclick",()=>{!this.display||this.still||(this._fitHouse(),this._saveCamera())}),this._scene=s,this._camera=o,this._renderer=n,this._controls=d,this._raycaster=new e.Raycaster,this._markerMeshes.clear(),this._resizeObserver=new ResizeObserver(()=>this._onResize()),this._resizeObserver.observe(t),this._animate()}_swayHouse(t){let e=Math.min(t-this._lastDraw,100),i=this.calm||this.still||this._pointerDownPos!==null;if(!this._camera||!this._controls||!this._model3d)return;if(!this.sway){this._turnCamera(-this._sway),this._sway=0,this._swayClock=0,this._needsDraw=!0;return}if(i)return;this._swayClock+=e;let r=Math.sin(this._swayClock/pt*2*Math.PI)*dt;this._turnCamera(r-this._sway),this._sway=r,this._needsDraw=!0}_turnCamera(t){let{target:e}=this._controls,i=this._camera.position,r=i.x-e.x,s=i.z-e.z;i.x=e.x+r*Math.cos(t)+s*Math.sin(t),i.z=e.z-r*Math.sin(t)+s*Math.cos(t)}_makeHologram(t){let e=this._threeMod,i=new e.Color(/^#[0-9a-f]{6}$/i.test(this.tint)?this.tint:"#7fe9ff"),r=/^#[0-9a-f]{6}$/i.test(this.paper)?new e.Color(this.paper):null,s=new e.MeshBasicMaterial({color:r??i.clone().multiplyScalar(.08),transparent:!0,opacity:r?.94:.55,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),o=this._meshesOf(t);for(let n of o){for(let a of Array.isArray(n.material)?n.material:[n.material])a.dispose();n.material=s}this._outline(t,o,i,.55,.07)}_makeToon(t){let e=this._threeMod,i=new e.DataTexture(new Uint8Array([150,215,255]),3,1,e.RedFormat);i.minFilter=i.magFilter=e.NearestFilter,i.needsUpdate=!0;let r=this._meshesOf(t),s=new Map,o=a=>{let l=s.get(a);if(l)return l;let d=a,h=d.color?.clone()??new e.Color("#cccccc"),g=a.alphaTest>0||a.transparent,f=d.map&&!g?this._drawnTexture(d.map):d.map??null;if(this.paper){let _=Math.sqrt(.2126*h.r+.7152*h.g+.0722*h.b);h.setScalar(Math.min(1,.12+_))}else{let _={h:0,s:0,l:0};h.getHSL(_),h.setHSL(_.h,Math.min(1,_.s*1.35),Math.min(.92,_.l*.85+.12))}return l=new e.MeshToonMaterial({color:h,gradientMap:i,map:f,vertexColors:a.vertexColors,emissive:this.paper?new e.Color(0):d.emissive??new e.Color(0),emissiveMap:this.paper?null:d.emissiveMap??null,emissiveIntensity:d.emissiveIntensity??1,transparent:a.transparent,opacity:a.opacity,alphaTest:a.alphaTest,side:a.side,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),s.set(a,l),l};for(let a of r)a.material=Array.isArray(a.material)?a.material.map(o):o(a.material);for(let a of s.keys())a.dispose();let n=new e.Color(/^#[0-9a-f]{6}$/i.test(this.tint)?this.tint:"#222222");this._outline(t,r,n,.85,.12)}_drawnTexture(t){let e=this._threeMod,i=t.image;if(!i?.width)return t;try{let r=document.createElement("canvas"),s=Math.min(1,_t/Math.max(i.width,i.height));r.width=Math.max(1,Math.round(i.width*s)),r.height=Math.max(1,Math.round(i.height*s));let o=r.getContext("2d",{willReadFrequently:!0});o.imageSmoothingQuality="high",o.drawImage(i,0,0,r.width,r.height);let n=o.getImageData(0,0,r.width,r.height),{data:a}=n;for(let d=0;d<a.length;d+=4){let h=(.3*a[d]+.59*a[d+1]+.11*a[d+2])/255,g=(Math.round(Math.sqrt(h)*Q)+.35)/(Q+.35),f=this.paper?.3+g*.7:g*g*.88+.12;for(let _=0;_<3;_++){let E=this.paper?0:(a[d+_]/255-h)*1.6;a[d+_]=255*Math.min(1,Math.max(0,f+E))}}o.putImageData(n,0,0);let l=new e.CanvasTexture(r);return l.colorSpace=t.colorSpace,l.flipY=t.flipY,l.channel=t.channel,l.wrapS=t.wrapS,l.wrapT=t.wrapT,l.repeat.copy(t.repeat),l.offset.copy(t.offset),l.center.copy(t.center),l.rotation=t.rotation,l}catch{return t}}_meshesOf(t){let e=[];return t.traverse(i=>{let r=i;r.isMesh&&e.push(r)}),e}_outline(t,e,i,r,s){let o=this._threeMod,n=new o.LineBasicMaterial({color:i,transparent:!0,opacity:r}),a=new o.LineBasicMaterial({color:i,transparent:!0,opacity:s});t.updateMatrixWorld(!0);let l=new o.Box3().setFromObject(t).getSize(new o.Vector3),d=Math.max(l.x,l.y,l.z),h=ut;for(let g of e){let f=g.geometry.index?.count??g.geometry.attributes.position?.count??0;if(!f||f>h||g.isSkinnedMesh||g.isInstancedMesh)continue;h-=f;let _=new o.EdgesGeometry(g.geometry,25),E=_.attributes.position.count/2>gt&&this._typicalEdge(_,g)<mt*d,M=new o.LineSegments(_,E?a:n);M.userData.hologramEdges=!0,g.add(M)}}_typicalEdge(t,e){let i=this._threeMod,r=t.attributes.position,s=r.count/2,o=Math.max(1,Math.floor(s/400)),n=new i.Vector3,a=new i.Vector3,l=0,d=0;for(let h=0;h<s;h+=o,d++)n.fromBufferAttribute(r,h*2).applyMatrix4(e.matrixWorld),a.fromBufferAttribute(r,h*2+1).applyMatrix4(e.matrixWorld),l+=n.distanceTo(a);return d?l/d:0}_findHouse(t){let e=this._threeMod,i=new e.Box3().setFromObject(t),r=i.getSize(new e.Vector3),s=r.x*r.z*5e-4,[o,n,a]=[new e.Vector3,new e.Vector3,new e.Vector3],l=new e.Triangle(o,n,a),d=new e.Vector3;t.updateWorldMatrix(!0,!0);let h=b=>t.traverse(k=>{if(!k.isMesh)return;let{index:S,attributes:D}=k.geometry,O=D.position;if(!O)return;let ot=S?S.count:O.count;for(let z=0;z+2<ot;z+=3)[o,n,a].forEach((nt,j)=>k.localToWorld(nt.fromBufferAttribute(O,S?S.getX(z+j):z+j))),b(k)}),g=new Array(64).fill(0);h(()=>{if(l.getNormal(d),d.y<.95)return;let b=Math.floor(((o.y+n.y+a.y)/3-i.min.y)/(r.y||1)*63.99);b<40&&(g[Math.max(0,b)]+=l.getArea())});let f=g.indexOf(Math.max(...g)),E=g[f]>r.x*r.z*.1?i.min.y+r.y*(f+1.5)/64:i.min.y,M=new e.Box3,P=new Map;h(b=>{if(Math.max(o.y,n.y,a.y)<=E)return;for(let D of[o,n,a])M.expandByPoint(D);let k=P.get(b)??{walls:[],big:0,total:0};P.set(b,k);let S=l.getArea();k.total+=S,!(S<s)&&(k.big+=S,k.walls.push(o.clone(),n.clone(),a.clone()))});let $=[...P.values()].flatMap(b=>b.big>b.total/2?b.walls:[]),st=b=>[0,1,2,3,4,5,6,7].map(k=>new e.Vector3(k&1?b.max.x:b.min.x,k&2?b.max.y:b.min.y,k&4?b.max.z:b.min.z)),U=new e.Box3().setFromPoints($).getSize(new e.Vector3);return $.length&&Math.max(U.x,U.z)>Math.max(r.x,r.z)*.2?$:st(M.isEmpty()?i:M)}_fitHouse(){let t=this._threeMod,e=this._camera,i=this._controls;if(!t||!e||!i||!this._model3d)return;this._houseCorners??=this._findHouse(this._model3d);let r=new t.Box3().setFromPoints(this._houseCorners).getCenter(new t.Vector3);this._turnCamera(-this._sway),this._sway=0,this._swayClock=0;let s=e.position.clone().sub(i.target).normalize();s.y=Math.min(.5,Math.max(.03,s.y)),Math.hypot(s.x,s.z)<.1&&(s.z=1),s.normalize();let o=new t.Vector3(0,1,0).cross(s).normalize(),n=s.clone().cross(o),a=Math.tan(e.fov*Math.PI/360),l=a*e.aspect,d=0,h=new t.Vector3;for(let g=0;g<3;g++){d=0;for(let P of this._houseCorners){h.copy(P).sub(r);let $=Math.max(Math.abs(h.dot(o))/l,Math.abs(h.dot(n))/a);d=Math.max(d,h.dot(s)+$)}if(!(d>0))return;let[f,_,E,M]=[1/0,-1/0,1/0,-1/0];for(let P of this._houseCorners){h.copy(P).sub(r);let $=Math.max(d-h.dot(s),d*.05);f=Math.min(f,h.dot(o)/$),_=Math.max(_,h.dot(o)/$),E=Math.min(E,h.dot(n)/$),M=Math.max(M,h.dot(n)/$)}g<2&&(r.addScaledVector(o,(f+_)/2*d),r.addScaledVector(n,(E+M)/2*d))}i.target.copy(r),e.position.copy(r).addScaledVector(s,d*1.05),this._handPlaced=!1,i.update(),this._needsDraw=!0}_viewAngle(t){if(this.fill)return 28;let e=Math.tan(25*Math.PI/180);return t>=16/9?50:2*Math.atan(e*16/9/t)*180/Math.PI}_onResize(){let t=this._viewer3dHost;if(!t||!this._renderer||!this._camera)return;let e=t.clientWidth||1,i=t.clientHeight||1;this._camera.aspect=e/i,this._camera.fov=this._viewAngle(e/i),this._camera.zoom=this.fill?this.zoom/100:1,this._camera.updateProjectionMatrix(),this.fill&&!this._handPlaced&&this._fitHouse(),this.look==="pixel"&&this._renderer.setPixelRatio(H/e),this._renderer.setSize(e,i),this._needsDraw=!0}async _loadGltf(t){let e=await this._sourceUrl(t);return new Promise((i,r)=>{new this._GLTFLoaderCtor(Y(this._threeMod,()=>{this._loadError="This model asked for a file from another address. ChromaCal blocked it for your privacy, so part of the model may look plain or be missing."})).load(e,o=>{let n=this._threeMod;this._model3d&&this._scene?.remove(this._model3d),this._model3d=o.scene,this._houseCorners=null,this._handPlaced=!1,this._sway=0,this._swayClock=0,this.look==="hologram"&&this._makeHologram(this._model3d),this.look==="toon"&&this._makeToon(this._model3d),this._scene?.add(this._model3d);let a=new n.Box3().setFromObject(this._model3d),l=a.getSize(new n.Vector3),d=a.getCenter(new n.Vector3),h=Math.max(l.x,l.y,l.z,1);this._modelScale=h,this._camera&&(this._camera.position.set(d.x+h,d.y+h*.8,d.z+h),this._camera.far=h*20,this._camera.updateProjectionMatrix()),this._controls&&(this._controls.target.copy(d),this._controls.update()),this._restoreCamera(t),this.fill&&this._onResize(),i()},void 0,o=>r(o instanceof Error?o:new Error("Could not load the 3D model.")))})}get _canEdit(){return!this.display&&(this.hass?.user?.is_admin??!0)}_rayFrom(t){if(!this._renderer||!this._raycaster||!this._camera||!this._threeMod)return!1;let e=this._renderer.domElement.getBoundingClientRect(),i=(t.clientX-e.left)/e.width*2-1,r=-((t.clientY-e.top)/e.height)*2+1;return this._raycaster.setFromCamera(new this._threeMod.Vector2(i,r),this._camera),!0}_partPath(t){let e=[],i=t;for(;i&&i!==this._model3d;){let r=i.parent;if(!r)return null;e.unshift(r.children.indexOf(i)),i=r}return i===this._model3d&&e.length?e.join("/"):null}_partAt(t){if(!t||!this._model3d)return null;let e=this._model3d;for(let i of t.split("/"))e=e?.children[Number(i)];return e?.isMesh?e:null}_litPartPath(t){if(!this._threeMod||!t.isMesh)return null;let e=new this._threeMod.Box3().setFromObject(t).getSize(new this._threeMod.Vector3);return Math.max(e.x,e.y,e.z)<=this._modelScale*ct?this._partPath(t):null}_markerUnderPointer(){let t=[...this._markerMeshes.values()].filter(r=>r.visible);for(let r of this._litParts.values())t.push(r.mesh);let e=this._raycaster.intersectObjects(t,!1)[0];if(!e)return null;let i=e.object.userData.markerId;if(i)return i;for(let[r,s]of this._litParts)if(s.mesh===e.object)return r;return null}_partShape(t){let e=this._threeMod;t.geometry.boundingBox||t.geometry.computeBoundingBox();let i=t.geometry.boundingBox.getSize(new e.Vector3);i.multiply(t.getWorldScale(new e.Vector3));let{index:r,attributes:s}=t.geometry;return{sides:[i.x,i.y,i.z].map(Math.abs).sort((o,n)=>o-n),points:r?.count??s.position.count}}_findMatches(t){let e=this._threeMod,i=this._partAt(t);if(!e||!i||!this._model3d)return[];let r=this._partShape(i),s=r.sides[2]*vt,o=this.model.markers.filter(l=>l.mode==="3d"),n=new Set([t,...o.map(l=>this._markerPart(l))]),a=[];return this._model3d.traverse(l=>{let d=l;if(!d.isMesh||!d.visible)return;let h=this._partShape(d);if(h.points!==r.points||h.sides.some((M,P)=>Math.abs(M-r.sides[P])>s))return;let g=this._litPartPath(d);if(!g||n.has(g))return;let{x:f,y:_,z:E}=new e.Box3().setFromObject(d).getCenter(new e.Vector3);a.push({x:f,y:_,z:E,part:g})}),a.slice(0,Math.max(0,bt-o.length-1))}_offerMatches(t,e){this._clearMatches();let i=this._threeMod;if(!(!i||!this._scene||!t.length)){this._matches=t,this._matchClicked=e,this._matchRow=this._straightRow(t,e);for(let{part:r}of t){let s=this._partAt(r);if(!s)continue;let o=new i.Box3().setFromObject(s).expandByScalar(this._modelScale*.002),n=new i.Box3Helper(o,new i.Color(240116));this._scene.add(n),this._matchOutlines.push(n)}}}_straightRow(t,e){let i=this._threeMod,r=this._partAt(e);if(!i||!r)return[];let s=new i.Box3().setFromObject(r).getCenter(new i.Vector3),o=t.map(l=>new i.Vector3(l.x,l.y,l.z).sub(s)),n=this._modelScale*ft,a=[];for(let l of o){let d=l.clone().normalize(),h=t.filter((g,f)=>o[f].clone().cross(d).length()<=n);h.length>a.length&&(a=h)}return a.length>=2&&a.length<t.length?a:[]}_outlineRowOnly(t){let e=new Set(this._matchRow);this._matches.forEach((i,r)=>{let s=this._matchOutlines[r];s&&(s.visible=!t||e.has(i))})}_onMatchLight(t){this._onPlaceLight(t);let e=this.model.markers.find(i=>i.mode==="3d"&&i.part===this._matchClicked);e&&this._assignMarker(e.id,this._placeChoice??"")}_clearMatches(){for(let t of this._matchOutlines)t.removeFromParent(),t.dispose();this._matchOutlines=[],this._matchRow=[],this._matchClicked=null,this._matches.length&&(this._matches=[])}_addMatches(t){let e=new Set(this.model.markers.map(s=>s.part)),[i,...r]=t.filter(s=>!e.has(s.part));this._clearMatches(),i&&this._callService("add_house_marker",{mode:"3d",...i,light_entity:this._placeLight||void 0,also_at:r})}_onCanvasPointerDown(t){if(!this._canEdit||!this._rayFrom(t))return;let e=this._markerUnderPointer();e&&(this._drag3dId=e,this._dragPart=void 0,this._controls&&(this._controls.enabled=!1),this._renderer.domElement.setPointerCapture(t.pointerId))}_onCanvasPointerMove(t){if(this._drag3dId===null||!this._model3d||!this._rayFrom(t))return;let e=this._raycaster.intersectObject(this._model3d,!0)[0],i=this._markerMeshes.get(this._drag3dId);!e||!i||(i.position.copy(e.point),i.visible=!0,this._dragPart=this._litPartPath(e.object))}_endDrag3d(){let t=this._drag3dId,e=this._dragPart;this._drag3dId=null,this._dragPart=void 0,this._controls&&(this._controls.enabled=!0);let i=t!==null?this._markerMeshes.get(t):void 0,r=this.model.markers.find(a=>a.id===t);if(!t||!i||!r||e===void 0){this._syncMarkerMeshes(),t&&this._pickMarker(t);return}let{x:s,y:o,z:n}=i.position;this._movedTo={...this._movedTo,[t]:{x:s,y:o,z:n,part:e}},this._updateMarker(t,{x:s,y:o,z:n,part:e})}_nearMiss(t){for(let e of t.pointerType==="touch"?[5,10,16]:[4,8])for(let i=0;i<8;i++){let r=i*Math.PI/4,s={clientX:t.clientX+e*Math.cos(r),clientY:t.clientY+e*Math.sin(r)};if(!this._rayFrom(s))return null;let o=this._raycaster.intersectObject(this._model3d,!0)[0],n=o&&this._litPartPath(o.object);if(n&&!this.model.markers.some(a=>a.mode==="3d"&&this._markerPart(a)===n))return{hit:o,part:n}}return null}_onCanvasClick(t){if(!this._canEdit||!this._model3d||!this._rayFrom(t))return;let e=this._raycaster.intersectObject(this._model3d,!0)[0];if(!e)return;let i=this._litPartPath(e.object);if(!i){let s=this._nearMiss(t);s&&({hit:e,part:i}=s)}let r=e.point;this._addMarker("3d",r.x,r.y,r.z,{part:i,lightEntity:this._placeLight||null}),this._offerMatches(i?this._findMatches(i):[],i)}_syncMarkerMeshes(){let t=this._threeMod;if(!t||!this._scene)return;let e=(this.model?.markers??[]).filter(s=>s.mode==="3d"),i=new Set(e.map(s=>s.id));for(let[s,o]of this._markerMeshes)i.has(s)||(this._scene.remove(o),o.geometry.dispose(),o.material.dispose(),this._markerMeshes.delete(s));let r=new Map;for(let s of e){let o=this._partAt(this._markerPart(s));o&&r.set(s.id,o)}for(let[s,o]of this._litParts)r.get(s)!==o.mesh&&(o.mesh.material=o.original,this._showEdges(o.mesh,!0),o.glow.dispose(),this._litParts.delete(s));for(let[s,o]of r){if(this._litParts.has(s))continue;let n=new t.MeshBasicMaterial({color:8947848,toneMapped:!1});this._litParts.set(s,{mesh:o,original:o.material,glow:n}),o.material=n,this._showEdges(o,!1)}for(let s of e){let o=this._markerMeshes.get(s.id);if(!o){let n=new t.SphereGeometry(1,16,16),a=new t.MeshBasicMaterial({color:8947848,toneMapped:!1});o=new t.Mesh(n,a),o.userData.markerId=s.id,this._scene.add(o),this._markerMeshes.set(s.id,o)}if(this._drag3dId!==s.id){let n=this._markerPos(s);o.position.set(n.x,n.y,n.z??0),o.visible=!r.has(s.id)}o.userData.baseScale=this._modelScale*K*this._markerSize(s),o.userData.highlighted||o.scale.setScalar(o.userData.baseScale)}this._updateLiveMarkerColors3d()}_showEdges(t,e){for(let i of t.children)i.userData.hologramEdges&&(i.visible=e)}_updateLiveMarkerColors3d(){if(!(!this._threeMod||!this.hass)){this._needsDraw=!0;for(let e of this.model?.markers??[]){if(e.mode!=="3d")continue;let{color:i}=R(this.hass,e.lightEntity),r=this._markerMeshes.get(e.id);r&&(r.userData.liveColor=i,r.userData.highlighted||r.material.color.setStyle(i)),r?.userData.highlighted||this._litParts.get(e.id)?.glow.color.setStyle(i)}}}_cameraKey(t){return`${xt}${t}`}_saveCamera(){if(!this._camera||!this._controls||!this._loaded3dPath)return;this._turnCamera(-this._sway);let t=this._camera.position.clone();if(this.fill){let i=Math.tan(14*Math.PI/180)/Math.tan(25*Math.PI/180)/this._camera.zoom;t.sub(this._controls.target).multiplyScalar(i).add(this._controls.target)}let e={position:t.toArray(),target:this._controls.target.toArray()};this._turnCamera(this._sway);try{localStorage.setItem(this._cameraKey(this._loaded3dPath),JSON.stringify(e))}catch{}}_restoreCamera(t){if(!this._camera||!this._controls)return;let e=null;try{e=JSON.parse(localStorage.getItem(this._cameraKey(t))??"null")}catch{return}let i=r=>Array.isArray(r)&&r.length===3&&r.every(s=>Number.isFinite(s));!e||!i(e.position)||!i(e.target)||(this._camera.position.fromArray(e.position),this._controls.target.fromArray(e.target),this._controls.update())}_disposeScene(){this._animId!==null&&(cancelAnimationFrame(this._animId),this._animId=null),this._resizeObserver?.disconnect(),this._resizeObserver=null,this._threeMod&&this._scene&&this._scene.traverse(e=>{let i=e;if(!i.isMesh&&!e.userData.hologramEdges)return;i.geometry?.dispose();let r=i.material;Array.isArray(r)?r.forEach(s=>s.dispose()):r?.dispose()}),this._clearMatches();for(let e of this._litParts.values())(Array.isArray(e.original)?e.original:[e.original]).forEach(r=>r.dispose());this._litParts.clear(),this._markerMeshes.clear(),this._model3d=null,this._controls?.dispose(),this._controls=null,this._renderer?.dispose(),this._renderer=null,this._scene=null,this._camera=null,this._raycaster=null}_renderMarkerList(){let t=(this.model?.markers??[]).filter(e=>e.mode===this._mode);return t.length?c`
      <div class="hv-list">
        ${A(this._markerGroups(t),e=>e.key,e=>this._renderMarkerGroup(e))}
      </div>
    `:this._renderCopyOffer()}_markerGroups(t){let e=new Map;return t.forEach((i,r)=>{let s=i.lightEntity??"",o=e.get(s)??{key:s,rows:[]};o.rows.push({marker:i,index:r}),e.set(s,o)}),[...e.values()]}_setGroupOpen(t,e){if(this._openGroups.has(t)===e)return;let i=new Set(this._openGroups);e?i.add(t):i.delete(t),this._openGroups=i}_assignGroup(t,e){let i=e.target.value;this._setGroupOpen(i,!0),this._assignMarker(t.rows.map(r=>r.marker.id),i)}_removeGroup(t){let e=t.rows.length,i=this._markerLightName(t.rows[0].marker);confirm(`Remove all ${e} markers for ${i}? The light itself isn't changed.`)&&(this._hoverIds=[],this._removeMarker(t.rows.map(r=>r.marker.id)))}_renderMarkerGroup(t){let[e]=t.rows;if(t.rows.length===1)return this._renderMarkerRow(e.marker,e.index);let i=t.rows.map(n=>n.marker.id),r=this._openGroups.has(t.key),{color:s}=R(this.hass,e.marker.lightEntity),o=this._markerLightName(e.marker);return c`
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
            <span class="hv-marker-dot" style="background:${s}"></span>
            <span class="hv-group-name">${o}</span>
            <span class="hv-group-count">${i.length} markers</span>
          </button>
          ${this._canEdit?c`<button class="control-btn" @click=${()=>this._removeGroup(t)}>Remove all</button>`:m}
        </div>
        ${r?c`<div class="hv-group-rows">
              ${this._canEdit?c`<label class="hv-group-all">
                    <span>Change all ${i.length} to</span>
                    <select @change=${n=>this._assignGroup(t,n)}>
                      ${this._renderLightOptions(e.marker.lightEntity)}
                    </select>
                  </label>`:m}
              ${A(t.rows,n=>n.marker.id,n=>this._renderMarkerRow(n.marker,n.index))}
            </div>`:m}
      </div>
    `}_renderCopyOffer(){let t=this.model.otherMarkerFiles.filter(e=>e.mode===this._mode);return!this._canEdit||!this._path||!t.length?m:c`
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
    `}_renderMarkerRow(t,e){let{color:i}=R(this.hass,t.lightEntity);return c`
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
    `}_markerLightName(t){return t.lightEntity===null?"No light chosen yet":this.lights.find(e=>e.lightEntity===t.lightEntity)?.lightName??this._friendlyName(t.lightEntity)}_friendlyName(t){return this.hass?.states[t]?.attributes.friendly_name??t}_otherLights(){let t=new Set;for(let e of this.lights){t.add(e.lightEntity);for(let i of T(this.hass,e.lightEntity))t.add(i)}return Object.keys(this.hass?.states??{}).filter(e=>e.startsWith("light.")&&!t.has(e)).sort((e,i)=>this._friendlyName(e).localeCompare(this._friendlyName(i)))}_renderLightOptions(t,e="Choose a light"){let i=this.lights.filter(r=>!T(this.hass,r.lightEntity).length);return c`
          <option value="" ?selected=${!t}>${e}</option>
          ${this.lights.filter(r=>T(this.hass,r.lightEntity).length).map(r=>c`
                <optgroup label=${r.lightName}>
                  <option value=${r.lightEntity} ?selected=${t===r.lightEntity}>
                    ${r.lightName} (whole group)
                  </option>
                  ${T(this.hass,r.lightEntity).map(s=>c`
                      <option value=${s} ?selected=${t===s}>
                        ${this._friendlyName(s)}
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
              </optgroup>`:m}
          ${(()=>{let r=this._otherLights();return r.length?c`
              <optgroup label="Other lights">
                ${r.map(s=>c`
                    <option value=${s} ?selected=${t===s}>${this._friendlyName(s)}</option>
                  `)}
              </optgroup>
            `:m})()}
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
          ${this._path?m:c`<div class="hv-placeholder">
                No 3D model loaded yet.<br />
                Upload a <code>.glb</code> model of your house above.<br /><br />
                <button class="hv-link" @click=${()=>this._helpOpen=!0}>
                  New to this? See how to get your house in
                </button>
              </div>`}
          ${this._loading?c`<div class="hv-loading">LOADING&hellip;</div>`:m}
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
              ${this.look==="pixel"?c`<canvas class="hv-pixels"></canvas>`:m}
              ${this.model.markers.filter(t=>t.mode==="2d").map(t=>{if(t.points)return this._renderLine(t);let{color:e}=R(this.hass,t.lightEntity),i=this._markerPos(t),r=ht*this._markerSize(t);return c`
                    <div
                      class="hv-marker ${t.lightEntity===null?"unassigned":""} ${this._canEdit&&!this._drawing?"draggable":""} ${this._dragging?.id===t.id?"dragging":""} ${this._isHighlighted(t.id)?"highlight":""}"
                      style="left:${i.x*100}%;top:${i.y*100}%;width:clamp(6px, ${r}%, 160px);background:${e};color:${e}"
                      @pointerdown=${s=>this._onMarker2dDown(s,t)}
                      @pointermove=${s=>this._onMarker2dMove(s)}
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
      ${this._loadError?c`<p class="hv-error">${this._loadError}</p>`:m}`:c`
      ${this._canEdit?this._renderSetupControls():m}
      ${this._loadError?c`<p class="hv-error">${this._loadError}</p>`:m}

      ${this._path&&this._canEdit?c`<label class="hv-placing">
            <span>Placing</span>
            <select @change=${this._onPlaceLight}>
              ${this._renderLightOptions(this._placeLight,"Choose the light later")}
            </select>
          </label>
          ${this._renderLineTools()}`:m}
      ${this._renderViewer()}
      ${this._renderMatches()}
      ${this._path&&this._canEdit?c`<p class="hv-hint">
            💡 Pick a light next to <b>Placing</b>, then click each spot on the picture or model where it
            shines. Drag a marker to move it. Markers glow with that light's live color.
            ${this._mode==="2d"?c`For lights along a roof, press <b>Draw a roof line</b> and click each corner. Click a finished
                  line to move its corners, and click it again when you're done.`:m}
          </p>`:m}
      ${this._renderMarkerList()}
      ${this._renderHelp()}
    `:m}_renderMatches(){let t=this._matches.length;if(!t||!this._canEdit||this._mode!=="3d")return m;let e=this._matchRow;return c`<div class="hv-matches">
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
          </button>`:m}
      <button class="control-btn hv-matches-add" @click=${()=>this._addMatches(this._matches)}>
        ${t===1?"Add it":`Add all ${t}`}
      </button>
      <button class="control-btn" @click=${()=>this._clearMatches()}>No thanks</button>
    </div>`}_renderSetupControls(){let t=this._mode,e=(this._files?.uploaded??[]).filter(o=>o.kind===t),i=(this._files?.www??[]).filter(o=>o.kind===t),r=this._modePath,s=[...e,...i].some(o=>o.url===r);return c`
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
          <option value="" ?selected=${!r||!s}>
            ${r&&!s?r.split("/").pop():t==="2d"?"Choose a picture\u2026":"Choose a model\u2026"}
          </option>
          ${e.length?c`<optgroup label="Uploaded to ChromaCal (private)">
                ${e.map(o=>c`<option value=${o.url} ?selected=${o.url===r}>${o.name}</option>`)}
              </optgroup>`:m}
          ${i.length?c`<optgroup label="In your www folder (public, not recommended)">
                ${i.map(o=>c`<option value=${o.url} ?selected=${o.url===r}>${o.url.slice(7)}</option>`)}
              </optgroup>`:m}
        </select>
        <label class="control-btn control-btn-primary hv-upload ${this._uploading?"busy":""}">
          ${this._uploading?"Uploading\u2026":"Upload"}
          <input
            type="file"
            accept=${yt[t]}
            ?disabled=${this._uploading}
            @change=${this._upload}
          />
        </label>
        ${this._isUpload(r)?c`<button class="control-btn" title="Delete this uploaded file" @click=${()=>this._deleteUpload(r)}>
              Delete file
            </button>`:m}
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
            @input=${o=>this._pathInput=o.target.value}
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
      </div>`}if(!t.startsWith("/local/"))return m;let e=!!(this._files&&this.hass?.fetchWithAuth);return c`<div class="hv-notice hv-notice-warn" role="alert">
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
          </button>`:m}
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
    `:m}};p.styles=G`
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
  `,u([y({attribute:!1})],p.prototype,"hass",2),u([y({attribute:!1})],p.prototype,"model",2),u([y({attribute:!1})],p.prototype,"lights",2),u([v()],p.prototype,"_pathInput",2),u([v()],p.prototype,"_loadError",2),u([v()],p.prototype,"_loading",2),u([v()],p.prototype,"_dragging",2),u([v()],p.prototype,"_movedTo",2),u([v()],p.prototype,"_drawing",2),u([v()],p.prototype,"_lineDrag",2),u([v()],p.prototype,"_movedLines",2),u([v()],p.prototype,"_sizePreview",2),u([y({type:Boolean,reflect:!0})],p.prototype,"display",2),u([y({type:Boolean,reflect:!0})],p.prototype,"still",2),u([y()],p.prototype,"view",2),u([y({reflect:!0})],p.prototype,"look",2),u([y()],p.prototype,"tint",2),u([y()],p.prototype,"paper",2),u([y({type:Boolean,reflect:!0})],p.prototype,"fill",2),u([y({type:Number})],p.prototype,"zoom",2),u([y({type:Boolean})],p.prototype,"sway",2),u([y({type:Boolean})],p.prototype,"calm",2),u([V("#viewer-3d-host")],p.prototype,"_viewer3dHost",2),u([v()],p.prototype,"_matches",2),u([v()],p.prototype,"_files",2),u([v()],p.prototype,"_uploading",2),u([v()],p.prototype,"_helpOpen",2),u([v()],p.prototype,"_privateDone",2),u([v()],p.prototype,"_localMode",2),u([v()],p.prototype,"_blobSrc",2),u([v()],p.prototype,"_placeChoice",2),u([v()],p.prototype,"_openGroups",2),u([v()],p.prototype,"_hoverIds",2),u([v()],p.prototype,"_pickedId",2),p=u([W("chromacal-house-view")],p);export{p as ChromaCalHouseView};
