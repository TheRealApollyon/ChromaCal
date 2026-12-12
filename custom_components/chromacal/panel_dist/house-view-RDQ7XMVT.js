import{a as y,b as n,c as p,d as M,e as k,f as _,g as u,h as E}from"./chunk-5VH4SVWE.js";import{a as h}from"./chunk-JFKSI6I7.js";var w="chromacal",x=5;function f(b,v){if(!v)return{color:"#888888",isOn:!1};let e=b.states[v];if(!e)return{color:"#888888",isOn:!1};if(!(e.state==="on"))return{color:"#333333",isOn:!1};let r=e.attributes.rgb_color;return{color:r?`rgb(${r.join(",")})`:"#f59e0b",isOn:!0}}var z=2.2,$=.0065,S="chromacal-house-view-camera:",l=class extends M{constructor(){super(...arguments);this.lights=[];this._pathInput="";this._loadError=null;this._loading=!1;this._dragging=null;this._movedTo={};this._sizePreview={};this._threeMod=null;this._GLTFLoaderCtor=null;this._OrbitControlsCtor=null;this._scene=null;this._camera=null;this._renderer=null;this._controls=null;this._raycaster=null;this._model3d=null;this._markerMeshes=new Map;this._animId=null;this._resizeObserver=null;this._pointerDownPos=null;this._loaded3dPath=null;this._modelScale=10;this._drag3dId=null;this._animate=()=>{this._animId=requestAnimationFrame(this._animate),this._controls?.update(),this._renderer&&this._scene&&this._camera&&this._renderer.render(this._scene,this._camera)}}connectedCallback(){super.connectedCallback(),this._pathInput=this.model?.path??""}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene()}willUpdate(e){if(e.has("model")&&this.model){let r=new Map(this.model.markers.map(i=>[i.id,i])),s=(i,o)=>Object.fromEntries(Object.entries(i).filter(([a,m])=>{let c=r.get(a);return c!==void 0&&!o(c,m)}));this._movedTo=s(this._movedTo,(i,o)=>i.x===o.x&&i.y===o.y&&i.z===o.z),this._sizePreview=s(this._sizePreview,(i,o)=>i.size===o)}e.has("model")&&this.model&&!e.get("model")&&(this._pathInput=this.model.path);let t=e.get("model");t&&this.model&&t.mode!==this.model.mode&&(this._loadError=null)}get _path(){let e=this.model?.path??"";return e.startsWith("/local/")&&!e.split("/").includes("..")&&!e.includes("//")?e:""}updated(e){this.model?.mode==="3d"&&this._path&&(this._loaded3dPath!==this._path?this._loadModel(this._path):e.has("model")&&this._syncMarkerMeshes()),e.has("hass")&&this.model?.mode==="3d"&&this._updateLiveMarkerColors3d()}_callService(e,t){this.hass.callService(w,e,t)}_setHouseView(e,t){this.model&&e!==this.model.mode&&(this._loadError=null),this._loaded3dPath=null,this._callService("set_house_view",{mode:e,path:t})}_addMarker(e,t,r,s){this._callService("add_house_marker",{mode:e,x:t,y:r,z:s??void 0})}_assignMarker(e,t){this._callService("assign_house_marker",{marker_id:e,light_entity:t||void 0})}_removeMarker(e){this._callService("remove_house_marker",{marker_id:e})}_updateMarker(e,t){let r={marker_id:e};for(let[s,i]of Object.entries(t))i!=null&&(r[s]=i);this._callService("update_house_marker",r)}_markerPos(e){return this._dragging?.id===e.id?this._dragging:this._movedTo[e.id]??e}_markerSize(e){return this._sizePreview[e.id]??e.size}_onMarker2dDown(e,t){if(!this._canEdit)return;e.preventDefault(),e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId);let r=this._markerPos(t);this._dragging={id:t.id,x:r.x,y:r.y,z:null}}_onMarker2dMove(e){if(!this._dragging)return;let t=this.renderRoot.querySelector(".hv-viewer img");if(!t)return;let r=t.getBoundingClientRect(),s=i=>Math.min(1,Math.max(0,i));this._dragging={...this._dragging,x:s((e.clientX-r.left)/r.width),y:s((e.clientY-r.top)/r.height)}}_onMarker2dUp(){let e=this._dragging;if(this._dragging=null,!e)return;let t=this.model.markers.find(r=>r.id===e.id);!t||t.x===e.x&&t.y===e.y||(this._movedTo={...this._movedTo,[e.id]:{x:e.x,y:e.y,z:null}},this._updateMarker(e.id,{x:e.x,y:e.y}))}_onSizeInput(e,t){this._sizePreview={...this._sizePreview,[e.id]:Number(t.target.value)},this._syncMarkerMeshes()}_onSizeChange(e,t){let r=t.target,s=Math.min(4,Math.max(.25,Number(r.value)||e.size));this._sizePreview={...this._sizePreview,[e.id]:s},this._syncMarkerMeshes(),this._updateMarker(e.id,{size:s})}_useSizeForAll(e){let t=this._markerSize(e),r={...this._sizePreview};for(let s of this.model.markers)s.mode===this.model.mode&&(r[s.id]=t);this._sizePreview=r,this._syncMarkerMeshes(),this._callService("set_house_marker_sizes",{mode:this.model.mode,size:t})}_onImageClick(e){if(!this._canEdit)return;let r=e.currentTarget.getBoundingClientRect(),s=(e.clientX-r.left)/r.width,i=(e.clientY-r.top)/r.height;s<0||s>1||i<0||i>1||this._addMarker("2d",s,i,null)}_onImageError(){this._loadError=`Could not load ${this.model.path} -- check the path and that the file is in your HA /www/ folder.`}_onImageLoad(){this._loadError=null}async _ensureThree(){if(this._threeMod)return;let[e,t,r]=await Promise.all([import("./three.module-B5HU4HCU.js"),import("./GLTFLoader-KXRCFRM3.js"),import("./OrbitControls-X37CB5WA.js")]);this._threeMod=e,this._GLTFLoaderCtor=t.GLTFLoader,this._OrbitControlsCtor=r.OrbitControls}async _loadModel(e){this._loaded3dPath=e,this._loading=!0,this._loadError=null;try{await this._ensureThree();let t=this._viewer3dHost;if(!t)return;this._initScene(t),await this._loadGltf(e),this._syncMarkerMeshes()}catch(t){this._loadError=t instanceof Error?t.message:"3D engine failed to load."}finally{this._loading=!1}}_initScene(e){this._disposeScene();let t=this._threeMod,r=e.clientWidth||1,s=e.clientHeight||1,i=new t.Scene;i.background=new t.Color(857636);let o=new t.PerspectiveCamera(50,r/s,.1,2e3);o.position.set(5,5,5);let a=new t.WebGLRenderer({antialias:!0});a.outputColorSpace=t.SRGBColorSpace,a.setSize(r,s),e.replaceChildren(a.domElement),i.add(new t.AmbientLight(16777215,.7));let m=new t.DirectionalLight(16777215,.7);m.position.set(5,10,7),i.add(m),a.domElement.addEventListener("pointerdown",d=>{this._pointerDownPos={x:d.clientX,y:d.clientY},this._onCanvasPointerDown(d)}),a.domElement.addEventListener("pointermove",d=>this._onCanvasPointerMove(d));let c=new this._OrbitControlsCtor(o,a.domElement);c.enableDamping=!0,c.addEventListener("end",()=>this._saveCamera()),a.domElement.addEventListener("pointerup",d=>{let g=this._pointerDownPos;if(this._pointerDownPos=null,this._drag3dId!==null){this._endDrag3d();return}g&&Math.hypot(d.clientX-g.x,d.clientY-g.y)<x&&this._onCanvasClick(d)}),this._scene=i,this._camera=o,this._renderer=a,this._controls=c,this._raycaster=new t.Raycaster,this._markerMeshes.clear(),this._resizeObserver=new ResizeObserver(()=>this._onResize()),this._resizeObserver.observe(e),this._animate()}_onResize(){let e=this._viewer3dHost;if(!e||!this._renderer||!this._camera)return;let t=e.clientWidth||1,r=e.clientHeight||1;this._camera.aspect=t/r,this._camera.updateProjectionMatrix(),this._renderer.setSize(t,r)}_loadGltf(e){return new Promise((t,r)=>{new this._GLTFLoaderCtor().load(e,i=>{let o=this._threeMod;this._model3d&&this._scene?.remove(this._model3d),this._model3d=i.scene,this._scene?.add(this._model3d);let a=new o.Box3().setFromObject(this._model3d),m=a.getSize(new o.Vector3),c=a.getCenter(new o.Vector3),d=Math.max(m.x,m.y,m.z,1);this._modelScale=d,this._camera&&(this._camera.position.set(c.x+d,c.y+d*.8,c.z+d),this._camera.far=d*20,this._camera.updateProjectionMatrix()),this._controls&&(this._controls.target.copy(c),this._controls.update()),this._restoreCamera(e),t()},void 0,i=>r(i instanceof Error?i:new Error("Could not load the 3D model.")))})}get _canEdit(){return this.hass?.user?.is_admin??!0}_rayFrom(e){if(!this._renderer||!this._raycaster||!this._camera||!this._threeMod)return!1;let t=this._renderer.domElement.getBoundingClientRect(),r=(e.clientX-t.left)/t.width*2-1,s=-((e.clientY-t.top)/t.height)*2+1;return this._raycaster.setFromCamera(new this._threeMod.Vector2(r,s),this._camera),!0}_onCanvasPointerDown(e){if(!this._canEdit||!this._rayFrom(e))return;let r=this._raycaster.intersectObjects([...this._markerMeshes.values()],!1)[0]?.object.userData.markerId;r&&(this._drag3dId=r,this._controls&&(this._controls.enabled=!1),this._renderer.domElement.setPointerCapture(e.pointerId))}_onCanvasPointerMove(e){if(this._drag3dId===null||!this._model3d||!this._rayFrom(e))return;let t=this._raycaster.intersectObject(this._model3d,!0)[0],r=this._markerMeshes.get(this._drag3dId);t&&r&&r.position.copy(t.point)}_endDrag3d(){let e=this._drag3dId;this._drag3dId=null,this._controls&&(this._controls.enabled=!0);let t=e!==null?this._markerMeshes.get(e):void 0,r=this.model.markers.find(a=>a.id===e);if(!e||!t||!r)return;let{x:s,y:i,z:o}=t.position;r.x===s&&r.y===i&&r.z===o||(this._movedTo={...this._movedTo,[e]:{x:s,y:i,z:o}},this._updateMarker(e,{x:s,y:i,z:o}))}_onCanvasClick(e){if(!this._canEdit||!this._model3d||!this._renderer||!this._raycaster||!this._camera||!this._threeMod)return;let t=this._renderer.domElement.getBoundingClientRect(),r=(e.clientX-t.left)/t.width*2-1,s=-((e.clientY-t.top)/t.height)*2+1;this._raycaster.setFromCamera(new this._threeMod.Vector2(r,s),this._camera);let i=this._raycaster.intersectObject(this._model3d,!0);if(!i.length)return;let o=i[0].point;this._addMarker("3d",o.x,o.y,o.z)}_syncMarkerMeshes(){let e=this._threeMod;if(!e||!this._scene)return;let t=(this.model?.markers??[]).filter(s=>s.mode==="3d"),r=new Set(t.map(s=>s.id));for(let[s,i]of this._markerMeshes)r.has(s)||(this._scene.remove(i),i.geometry.dispose(),i.material.dispose(),this._markerMeshes.delete(s));for(let s of t){let i=this._markerMeshes.get(s.id);if(!i){let o=new e.SphereGeometry(1,16,16),a=new e.MeshBasicMaterial({color:8947848,toneMapped:!1});i=new e.Mesh(o,a),i.userData.markerId=s.id,this._scene.add(i),this._markerMeshes.set(s.id,i)}if(this._drag3dId!==s.id){let o=this._markerPos(s);i.position.set(o.x,o.y,o.z??0)}i.scale.setScalar(this._modelScale*$*this._markerSize(s))}this._updateLiveMarkerColors3d()}_updateLiveMarkerColors3d(){if(!(!this._threeMod||!this.hass))for(let t of this.model?.markers??[]){if(t.mode!=="3d")continue;let r=this._markerMeshes.get(t.id);if(!r)continue;let{color:s}=f(this.hass,t.lightEntity);r.material.color.setStyle(s)}}_cameraKey(e){return`${S}${e}`}_saveCamera(){if(!this._camera||!this._controls||!this._loaded3dPath)return;let e={position:this._camera.position.toArray(),target:this._controls.target.toArray()};try{localStorage.setItem(this._cameraKey(this._loaded3dPath),JSON.stringify(e))}catch{}}_restoreCamera(e){if(!this._camera||!this._controls)return;let t=null;try{t=JSON.parse(localStorage.getItem(this._cameraKey(e))??"null")}catch{return}let r=s=>Array.isArray(s)&&s.length===3&&s.every(i=>Number.isFinite(i));!t||!r(t.position)||!r(t.target)||(this._camera.position.fromArray(t.position),this._controls.target.fromArray(t.target),this._controls.update())}_disposeScene(){this._animId!==null&&(cancelAnimationFrame(this._animId),this._animId=null),this._resizeObserver?.disconnect(),this._resizeObserver=null,this._threeMod&&this._scene&&this._scene.traverse(t=>{let r=t;if(!r.isMesh)return;r.geometry?.dispose();let s=r.material;Array.isArray(s)?s.forEach(i=>i.dispose()):s?.dispose()}),this._markerMeshes.clear(),this._model3d=null,this._controls?.dispose(),this._controls=null,this._renderer?.dispose(),this._renderer=null,this._scene=null,this._camera=null,this._raycaster=null}_renderMarkerList(){let e=(this.model?.markers??[]).filter(t=>t.mode===this.model.mode);return e.length?n`
      <div class="hv-list">
        ${e.map(t=>this._renderMarkerRow(t))}
      </div>
    `:p}_renderMarkerRow(e){let{color:t}=f(this.hass,e.lightEntity);return n`
      <div class="hv-marker-item">
        <div class="hv-marker-dot" style="background:${t}"></div>
        ${this._canEdit?this._renderMarkerControls(e):n`<span>${this._markerLightName(e)}</span>`}
      </div>
    `}_markerLightName(e){return e.lightEntity===null?"Unassigned":this.lights.find(t=>t.lightEntity===e.lightEntity)?.lightName??this._friendlyName(e.lightEntity)}_friendlyName(e){return this.hass?.states[e]?.attributes.friendly_name??e}_otherLights(){let e=new Set;for(let t of this.lights){e.add(t.lightEntity);for(let r of this._groupMembers(t.lightEntity))e.add(r)}return Object.keys(this.hass?.states??{}).filter(t=>t.startsWith("light.")&&!e.has(t)).sort((t,r)=>this._friendlyName(t).localeCompare(this._friendlyName(r)))}_groupMembers(e){let t=this.hass?.states[e]?.attributes.entity_id;return Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.startsWith("light.")&&r!==e):[]}_renderMarkerControls(e){return n`
        <select
          @change=${t=>this._assignMarker(e.id,t.target.value)}
        >
          <option value="" ?selected=${e.lightEntity===null}>-- Select light --</option>
          ${this.lights.map(t=>{let r=this._groupMembers(t.lightEntity),s=n`
              <option value=${t.lightEntity} ?selected=${e.lightEntity===t.lightEntity}>
                ${t.lightName}${r.length?" (whole group)":""}
              </option>
            `;return r.length?n`
              <optgroup label=${t.lightName}>
                ${s}
                ${r.map(i=>n`
                    <option value=${i} ?selected=${e.lightEntity===i}>
                      ${this._friendlyName(i)}
                    </option>
                  `)}
              </optgroup>
            `:s})}
          ${(()=>{let t=this._otherLights();return t.length?n`
              <optgroup label="Other lights">
                ${t.map(r=>n`
                    <option value=${r} ?selected=${e.lightEntity===r}>${this._friendlyName(r)}</option>
                  `)}
              </optgroup>
            `:p})()}
        </select>
        <label class="hv-size" title="Marker size">
          <span>Size</span>
          <input
            type="range"
            min="0.25"
            max="4"
            step="0.05"
            .value=${String(this._markerSize(e))}
            @input=${t=>this._onSizeInput(e,t)}
            @change=${t=>this._onSizeChange(e,t)}
          />
          <input
            class="hv-size-num"
            type="number"
            min="0.25"
            max="4"
            step="0.05"
            aria-label="Marker size"
            .value=${String(this._markerSize(e))}
            @change=${t=>this._onSizeChange(e,t)}
          />
        </label>
        <button
          class="control-btn"
          title="Give every marker in this view this size"
          @click=${()=>this._useSizeForAll(e)}
        >
          Use for all
        </button>
        <button class="control-btn" @click=${()=>this._removeMarker(e.id)}>Remove</button>
    `}_renderViewer(){return this.model.mode==="3d"?n`
        <div class="hv-viewer">
          <div id="viewer-3d-host"></div>
          ${this._path?p:n`<div class="hv-placeholder">
                No file loaded yet.<br />
                <code>.glb</code> or <code>.gltf</code> -- exports from Blender, Sweet Home 3D, or
                floor3d-card.<br /><br />
                Enter a path below (relative to your HA <code>/www/</code> folder) and click Load.
              </div>`}
          ${this._loading?n`<div class="hv-loading">LOADING&hellip;</div>`:p}
        </div>
      `:n`
      <div class="hv-viewer">
        ${this._path?n`
              <img
                src=${this._path}
                alt="House"
                @click=${this._onImageClick}
                @load=${this._onImageLoad}
                @error=${this._onImageError}
              />
              ${this.model.markers.filter(e=>e.mode==="2d").map(e=>{let{color:t}=f(this.hass,e.lightEntity),r=this._markerPos(e),s=z*this._markerSize(e);return n`
                    <div
                      class="hv-marker ${e.lightEntity===null?"unassigned":""} ${this._canEdit?"draggable":""} ${this._dragging?.id===e.id?"dragging":""}"
                      style="left:${r.x*100}%;top:${r.y*100}%;width:clamp(6px, ${s}%, 160px);background:${t};color:${t}"
                      @pointerdown=${i=>this._onMarker2dDown(i,e)}
                      @pointermove=${i=>this._onMarker2dMove(i)}
                      @pointerup=${()=>this._onMarker2dUp()}
                      @pointercancel=${()=>this._dragging=null}
                    ></div>
                  `})}
            `:n`<div class="hv-placeholder">
              No file loaded yet.<br />
              Any image -- <code>.png</code> <code>.jpg</code> <code>.svg</code> -- a floor plan, a
              photo of your house, anything.<br /><br />
              Enter a path below (relative to your HA <code>/www/</code> folder) and click Load.
            </div>`}
      </div>
    `}render(){return this.model?n`
      ${this._canEdit?this._renderSetupControls():p}
      ${this._loadError?n`<p class="hv-error">${this._loadError}</p>`:p}

      ${this._renderViewer()}
      ${this._path&&this._canEdit?n`<p class="hv-hint">
            💡 Click anywhere on the image/model above to drop a marker, then pick which light it
            represents below. Drag a marker to move it, and use Size to make it bigger or smaller.
            Markers glow with that light's live color.
          </p>`:p}
      ${this._renderMarkerList()}
    `:p}_renderSetupControls(){return n`
      <div class="hv-controls">
        <div class="hv-mode-toggle">
          <button
            class="hv-mode-btn ${this.model.mode==="2d"?"active":""}"
            @click=${()=>this._setHouseView("2d",this._path)}
          >
            🖼️ 2D Image
          </button>
          <button
            class="hv-mode-btn ${this.model.mode==="3d"?"active":""}"
            @click=${()=>this._setHouseView("3d",this._path)}
          >
            📦 3D Model
          </button>
        </div>
        <input
          type="text"
          class="hv-path-input"
          .value=${this._pathInput}
          @input=${e=>this._pathInput=e.target.value}
          placeholder="/local/myhouse.png or /local/myhouse.glb"
        />
        <button
          class="control-btn control-btn-primary"
          @click=${()=>this._setHouseView(this.model.mode,this._pathInput.trim())}
        >
          Load
        </button>
      </div>
    `}};l.styles=y`
    :host {
      display: block;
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
      background: var(--cc-s2);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius, 8px);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: crosshair;
    }

    #viewer-3d-host {
      position: absolute;
      inset: 0;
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
      align-items: center;
      gap: 10px;
    }

    .hv-marker-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .hv-marker-item select {
      flex: 1;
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

    .control-btn-primary {
      background: var(--cc-accent);
      color: var(--cc-s1);
      border-color: var(--cc-accent);
    }
  `,h([_({attribute:!1})],l.prototype,"hass",2),h([_({attribute:!1})],l.prototype,"model",2),h([_({attribute:!1})],l.prototype,"lights",2),h([u()],l.prototype,"_pathInput",2),h([u()],l.prototype,"_loadError",2),h([u()],l.prototype,"_loading",2),h([u()],l.prototype,"_dragging",2),h([u()],l.prototype,"_movedTo",2),h([u()],l.prototype,"_sizePreview",2),h([E("#viewer-3d-host")],l.prototype,"_viewer3dHost",2),l=h([k("chromacal-house-view")],l);export{l as ChromaCalHouseView};
