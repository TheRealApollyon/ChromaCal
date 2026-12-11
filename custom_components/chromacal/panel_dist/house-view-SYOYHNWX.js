import{a as y,b as n,c as h,d as E,e as x,f as v,g as u,h as k}from"./chunk-5VH4SVWE.js";import{a as c}from"./chunk-JFKSI6I7.js";var w="chromacal",M=5;function f(b,_){if(!_)return{color:"#888888",isOn:!1};let e=b.states[_];if(!e)return{color:"#888888",isOn:!1};if(!(e.state==="on"))return{color:"#333333",isOn:!1};let r=e.attributes.rgb_color;return{color:r?`rgb(${r.join(",")})`:"#f59e0b",isOn:!0}}var l=class extends E{constructor(){super(...arguments);this.lights=[];this._pathInput="";this._loadError=null;this._loading=!1;this._threeMod=null;this._GLTFLoaderCtor=null;this._OrbitControlsCtor=null;this._scene=null;this._camera=null;this._renderer=null;this._controls=null;this._raycaster=null;this._model3d=null;this._markerMeshes=new Map;this._animId=null;this._resizeObserver=null;this._pointerDownPos=null;this._loaded3dPath=null;this._animate=()=>{this._animId=requestAnimationFrame(this._animate),this._controls?.update(),this._renderer&&this._scene&&this._camera&&this._renderer.render(this._scene,this._camera)}}connectedCallback(){super.connectedCallback(),this._pathInput=this.model?.path??""}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene()}willUpdate(e){e.has("model")&&this.model&&!e.get("model")&&(this._pathInput=this.model.path);let t=e.get("model");t&&this.model&&t.mode!==this.model.mode&&(this._loadError=null)}get _path(){let e=this.model?.path??"";return e.startsWith("/local/")&&!e.split("/").includes("..")&&!e.includes("//")?e:""}updated(e){this.model?.mode==="3d"&&this._path&&(this._loaded3dPath!==this._path?this._loadModel(this._path):e.has("model")&&this._syncMarkerMeshes()),e.has("hass")&&this.model?.mode==="3d"&&this._updateLiveMarkerColors3d()}_callService(e,t){this.hass.callService(w,e,t)}_setHouseView(e,t){this.model&&e!==this.model.mode&&(this._loadError=null),this._loaded3dPath=null,this._callService("set_house_view",{mode:e,path:t})}_addMarker(e,t,r,i){this._callService("add_house_marker",{mode:e,x:t,y:r,z:i??void 0})}_assignMarker(e,t){this._callService("assign_house_marker",{marker_id:e,light_entity:t||void 0})}_removeMarker(e){this._callService("remove_house_marker",{marker_id:e})}_onImageClick(e){if(!this._canEdit)return;let r=e.currentTarget.getBoundingClientRect(),i=(e.clientX-r.left)/r.width,s=(e.clientY-r.top)/r.height;i<0||i>1||s<0||s>1||this._addMarker("2d",i,s,null)}_onImageError(){this._loadError=`Could not load ${this.model.path} -- check the path and that the file is in your HA /www/ folder.`}_onImageLoad(){this._loadError=null}async _ensureThree(){if(this._threeMod)return;let[e,t,r]=await Promise.all([import("./three.module-E477GN6O.js"),import("./GLTFLoader-QCACB6RL.js"),import("./OrbitControls-VLDYU42X.js")]);this._threeMod=e,this._GLTFLoaderCtor=t.GLTFLoader,this._OrbitControlsCtor=r.OrbitControls}async _loadModel(e){this._loaded3dPath=e,this._loading=!0,this._loadError=null;try{await this._ensureThree();let t=this._viewer3dHost;if(!t)return;this._initScene(t),await this._loadGltf(e),this._syncMarkerMeshes()}catch(t){this._loadError=t instanceof Error?t.message:"3D engine failed to load."}finally{this._loading=!1}}_initScene(e){this._disposeScene();let t=this._threeMod,r=e.clientWidth||1,i=e.clientHeight||1,s=new t.Scene;s.background=new t.Color(857636);let o=new t.PerspectiveCamera(50,r/i,.1,2e3);o.position.set(5,5,5);let a=new t.WebGLRenderer({antialias:!0});a.outputColorSpace=t.SRGBColorSpace,a.setSize(r,i),e.replaceChildren(a.domElement),s.add(new t.AmbientLight(16777215,.7));let m=new t.DirectionalLight(16777215,.7);m.position.set(5,10,7),s.add(m);let p=new this._OrbitControlsCtor(o,a.domElement);p.enableDamping=!0,a.domElement.addEventListener("pointerdown",d=>{this._pointerDownPos={x:d.clientX,y:d.clientY}}),a.domElement.addEventListener("pointerup",d=>{let g=this._pointerDownPos;this._pointerDownPos=null,g&&Math.hypot(d.clientX-g.x,d.clientY-g.y)<M&&this._onCanvasClick(d)}),this._scene=s,this._camera=o,this._renderer=a,this._controls=p,this._raycaster=new t.Raycaster,this._markerMeshes.clear(),this._resizeObserver=new ResizeObserver(()=>this._onResize()),this._resizeObserver.observe(e),this._animate()}_onResize(){let e=this._viewer3dHost;if(!e||!this._renderer||!this._camera)return;let t=e.clientWidth||1,r=e.clientHeight||1;this._camera.aspect=t/r,this._camera.updateProjectionMatrix(),this._renderer.setSize(t,r)}_loadGltf(e){return new Promise((t,r)=>{new this._GLTFLoaderCtor().load(e,s=>{let o=this._threeMod;this._model3d&&this._scene?.remove(this._model3d),this._model3d=s.scene,this._scene?.add(this._model3d);let a=new o.Box3().setFromObject(this._model3d),m=a.getSize(new o.Vector3),p=a.getCenter(new o.Vector3),d=Math.max(m.x,m.y,m.z,1);this._camera&&(this._camera.position.set(p.x+d,p.y+d*.8,p.z+d),this._camera.far=d*20,this._camera.updateProjectionMatrix()),this._controls&&(this._controls.target.copy(p),this._controls.update()),t()},void 0,s=>r(s instanceof Error?s:new Error("Could not load the 3D model.")))})}get _canEdit(){return this.hass?.user?.is_admin??!0}_onCanvasClick(e){if(!this._canEdit||!this._model3d||!this._renderer||!this._raycaster||!this._camera||!this._threeMod)return;let t=this._renderer.domElement.getBoundingClientRect(),r=(e.clientX-t.left)/t.width*2-1,i=-((e.clientY-t.top)/t.height)*2+1;this._raycaster.setFromCamera(new this._threeMod.Vector2(r,i),this._camera);let s=this._raycaster.intersectObject(this._model3d,!0);if(!s.length)return;let o=s[0].point;this._addMarker("3d",o.x,o.y,o.z)}_syncMarkerMeshes(){let e=this._threeMod;if(!e||!this._scene)return;let t=(this.model?.markers??[]).filter(i=>i.mode==="3d"),r=new Set(t.map(i=>i.id));for(let[i,s]of this._markerMeshes)r.has(i)||(this._scene.remove(s),s.geometry.dispose(),s.material.dispose(),this._markerMeshes.delete(i));for(let i of t){let s=this._markerMeshes.get(i.id);if(!s){let o=new e.SphereGeometry(.12,16,16),a=new e.MeshStandardMaterial({color:8947848,emissive:4473924,emissiveIntensity:.3});s=new e.Mesh(o,a),this._scene.add(s),this._markerMeshes.set(i.id,s)}s.position.set(i.x,i.y,i.z??0)}this._updateLiveMarkerColors3d()}_updateLiveMarkerColors3d(){let e=this._threeMod;if(!(!e||!this.hass))for(let t of this.model?.markers??[]){if(t.mode!=="3d")continue;let r=this._markerMeshes.get(t.id);if(!r)continue;let{color:i,isOn:s}=f(this.hass,t.lightEntity),o=new e.Color;o.setStyle(i);let a=r.material;a.color.copy(o),a.emissive.copy(o),a.emissiveIntensity=s?.8:.15}}_disposeScene(){this._animId!==null&&(cancelAnimationFrame(this._animId),this._animId=null),this._resizeObserver?.disconnect(),this._resizeObserver=null,this._threeMod&&this._scene&&this._scene.traverse(t=>{let r=t;if(!r.isMesh)return;r.geometry?.dispose();let i=r.material;Array.isArray(i)?i.forEach(s=>s.dispose()):i?.dispose()}),this._markerMeshes.clear(),this._model3d=null,this._controls?.dispose(),this._controls=null,this._renderer?.dispose(),this._renderer=null,this._scene=null,this._camera=null,this._raycaster=null}_renderMarkerList(){let e=this.model?.markers??[];return e.length?n`
      <div class="hv-list">
        ${e.map(t=>this._renderMarkerRow(t))}
      </div>
    `:h}_renderMarkerRow(e){let{color:t}=f(this.hass,e.lightEntity);return n`
      <div class="hv-marker-item">
        <div class="hv-marker-dot" style="background:${t}"></div>
        ${this._canEdit?this._renderMarkerControls(e):n`<span>${this._markerLightName(e)}</span>`}
      </div>
    `}_markerLightName(e){return e.lightEntity===null?"Unassigned":this.lights.find(t=>t.lightEntity===e.lightEntity)?.lightName??e.lightEntity}_renderMarkerControls(e){return n`
        <select
          @change=${t=>this._assignMarker(e.id,t.target.value)}
        >
          <option value="" ?selected=${e.lightEntity===null}>-- Select light --</option>
          ${this.lights.map(t=>n`
              <option value=${t.lightEntity} ?selected=${e.lightEntity===t.lightEntity}>
                ${t.lightName}
              </option>
            `)}
        </select>
        <button class="control-btn" @click=${()=>this._removeMarker(e.id)}>Remove</button>
    `}_renderViewer(){return this.model.mode==="3d"?n`
        <div class="hv-viewer">
          <div id="viewer-3d-host"></div>
          ${this._path?h:n`<div class="hv-placeholder">
                No file loaded yet.<br />
                <code>.glb</code> or <code>.gltf</code> -- exports from Blender, Sweet Home 3D, or
                floor3d-card.<br /><br />
                Enter a path below (relative to your HA <code>/www/</code> folder) and click Load.
              </div>`}
          ${this._loading?n`<div class="hv-loading">LOADING&hellip;</div>`:h}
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
              ${this.model.markers.filter(e=>e.mode==="2d").map(e=>{let{color:t}=f(this.hass,e.lightEntity);return n`
                    <div
                      class="hv-marker ${e.lightEntity===null?"unassigned":""}"
                      style="left:${e.x*100}%;top:${e.y*100}%;background:${t};color:${t}"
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
      ${this._canEdit?this._renderSetupControls():h}
      ${this._loadError?n`<p class="hv-error">${this._loadError}</p>`:h}

      ${this._renderViewer()}
      ${this._path&&this._canEdit?n`<p class="hv-hint">
            💡 Click anywhere on the image/model above to drop a marker, then pick which light it
            represents below. Markers glow with that light's live color.
          </p>`:h}
      ${this._renderMarkerList()}
    `:h}_renderSetupControls(){return n`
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
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 2px solid #fff;
      transform: translate(-50%, -50%);
      box-shadow: 0 0 12px currentColor;
      pointer-events: none;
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
  `,c([v({attribute:!1})],l.prototype,"hass",2),c([v({attribute:!1})],l.prototype,"model",2),c([v({attribute:!1})],l.prototype,"lights",2),c([u()],l.prototype,"_pathInput",2),c([u()],l.prototype,"_loadError",2),c([u()],l.prototype,"_loading",2),c([k("#viewer-3d-host")],l.prototype,"_viewer3dHost",2),l=c([x("chromacal-house-view")],l);export{l as ChromaCalHouseView};
