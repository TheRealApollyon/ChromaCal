import{a as y,b as l,c as u,d as M,e as E,f as v,g as _,h as k}from"./chunk-5VH4SVWE.js";import{a as p}from"./chunk-JFKSI6I7.js";var w="chromacal",P=5;function f(b,g){if(!g)return{color:"#888888",isOn:!1};let e=b.states[g];if(!e)return{color:"#888888",isOn:!1};if(!(e.state==="on"))return{color:"#333333",isOn:!1};let r=e.attributes.rgb_color;return{color:r?`rgb(${r.join(",")})`:"#f59e0b",isOn:!0}}var z=2.2,x=.0065,S=.05,T={r:1,g:1,b:1},$="chromacal-house-view-camera:",c=class extends M{constructor(){super(...arguments);this.lights=[];this._pathInput="";this._loadError=null;this._loading=!1;this._dragging=null;this._movedTo={};this._sizePreview={};this._threeMod=null;this._GLTFLoaderCtor=null;this._OrbitControlsCtor=null;this._scene=null;this._camera=null;this._renderer=null;this._controls=null;this._raycaster=null;this._model3d=null;this._markerMeshes=new Map;this._animId=null;this._resizeObserver=null;this._pointerDownPos=null;this._loaded3dPath=null;this._modelScale=10;this._drag3dId=null;this._hoverId=null;this._pickedId=null;this._dragPart=void 0;this._litParts=new Map;this._animate=(e=0)=>{this._animId=requestAnimationFrame(this._animate),this._controls?.update(),this._applyHighlight3d(e),this._renderer&&this._scene&&this._camera&&this._renderer.render(this._scene,this._camera)}}connectedCallback(){super.connectedCallback(),this._pathInput=this.model?.path??""}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene()}willUpdate(e){if(e.has("model")&&this.model){let r=new Map(this.model.markers.map(s=>[s.id,s])),i=(s,o)=>Object.fromEntries(Object.entries(s).filter(([n,a])=>{let d=r.get(n);return d!==void 0&&!o(d,a)}));this._movedTo=i(this._movedTo,(s,o)=>s.x===o.x&&s.y===o.y&&s.z===o.z&&(o.part===void 0||s.part===o.part)),this._sizePreview=i(this._sizePreview,(s,o)=>s.size===o)}e.has("model")&&this.model&&!e.get("model")&&(this._pathInput=this.model.path);let t=e.get("model");t&&this.model&&t.mode!==this.model.mode&&(this._loadError=null)}get _path(){let e=this.model?.path??"";return e.startsWith("/local/")&&!e.split("/").includes("..")&&!e.includes("//")?e:""}updated(e){this.model?.mode==="3d"&&this._path&&(this._loaded3dPath!==this._path?this._loadModel(this._path):e.has("model")&&this._syncMarkerMeshes()),e.has("hass")&&this.model?.mode==="3d"&&this._updateLiveMarkerColors3d()}_callService(e,t){this.hass.callService(w,e,t)}_setHouseView(e,t){this.model&&e!==this.model.mode&&(this._loadError=null),this._loaded3dPath=null,this._callService("set_house_view",{mode:e,path:t})}_addMarker(e,t,r,i,s={}){this._callService("add_house_marker",{mode:e,x:t,y:r,z:i??void 0,size:s.size,light_entity:s.lightEntity??void 0,part:s.part??void 0})}_duplicateMarker(e){let t=this._markerPos(e),r=this._markerSize(e),i=e.mode==="2d",s=i?.03:this._modelScale*x*r*3,o=this.model.markers.filter(a=>a.mode===e.mode).map(a=>this._markerPos(a)),n=this._freeSpotNear(t,s,o,i);this._addMarker(e.mode,n.x,n.y,i?null:n.z,{size:r,lightEntity:e.lightEntity})}_freeSpotNear(e,t,r,i){let s=e.z??0,o=a=>r.every(d=>Math.hypot(d.x-a.x,d.y-a.y,i?0:(d.z??0)-s)>t*.6),n=a=>!i||a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1;for(let a=1;a<=40;a++)for(let[d,h]of[[a,0],[-a,0],[0,i?a:-a]]){let m={x:e.x+d*t,y:e.y+h*t,z:e.z};if(n(m)&&o(m))return m}return{x:e.x+t,y:e.y,z:e.z}}get _highlightId(){return this._hoverId??this._pickedId}_pickMarker(e){this._pickedId=e,this.updateComplete.then(()=>this.renderRoot.querySelector(`.hv-marker-item[data-marker-id="${e}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}))}_applyHighlight3d(e){let t=this._highlightId;for(let[r,i]of this._markerMeshes){let s=i.material,o=i.userData.baseScale??i.scale.x;if(r===t&&this._drag3dId!==r){i.visible=!0,s.depthTest=!1,i.renderOrder=999;let n=.5+.5*Math.sin(e/150);i.scale.setScalar(o*(1.5+.5*n)),s.color.setStyle(i.userData.liveColor??"#888").lerp(T,n*.85)}else i.userData.highlighted&&(s.color.setStyle(i.userData.liveColor??"#888"),s.depthTest=!0,i.renderOrder=0,i.scale.setScalar(o),this._drag3dId!==r&&(i.visible=!this._litParts.has(r)));i.userData.highlighted=r===t}}_assignMarker(e,t){this._callService("assign_house_marker",{marker_id:e,light_entity:t||void 0})}_removeMarker(e){this._callService("remove_house_marker",{marker_id:e})}_updateMarker(e,t){let r={marker_id:e};for(let[i,s]of Object.entries(t))s!==void 0&&(s!==null||i==="part")&&(r[i]=s);this._callService("update_house_marker",r)}_markerPos(e){return this._dragging?.id===e.id?this._dragging:this._movedTo[e.id]??e}_markerPart(e){let t=this._movedTo[e.id]?.part;return t!==void 0?t:e.part}_markerSize(e){return this._sizePreview[e.id]??e.size}_onMarker2dDown(e,t){if(!this._canEdit)return;e.preventDefault(),e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId);let r=this._markerPos(t);this._dragging={id:t.id,x:r.x,y:r.y,z:null}}_onMarker2dMove(e){if(!this._dragging)return;let t=this.renderRoot.querySelector(".hv-viewer img");if(!t)return;let r=t.getBoundingClientRect(),i=s=>Math.min(1,Math.max(0,s));this._dragging={...this._dragging,x:i((e.clientX-r.left)/r.width),y:i((e.clientY-r.top)/r.height)}}_onMarker2dUp(){let e=this._dragging;if(this._dragging=null,!e)return;let t=this.model.markers.find(i=>i.id===e.id);if(!t)return;let r=this._markerPos(t);if(r.x===e.x&&r.y===e.y){this._pickMarker(e.id);return}this._movedTo={...this._movedTo,[e.id]:{x:e.x,y:e.y,z:null}},this._updateMarker(e.id,{x:e.x,y:e.y})}_onSizeInput(e,t){this._sizePreview={...this._sizePreview,[e.id]:Number(t.target.value)},this._syncMarkerMeshes()}_onSizeChange(e,t){let r=t.target,i=Math.min(4,Math.max(.25,Number(r.value)||e.size));this._sizePreview={...this._sizePreview,[e.id]:i},this._syncMarkerMeshes(),this._updateMarker(e.id,{size:i})}_useSizeForAll(e){let t=this._markerSize(e),r={...this._sizePreview};for(let i of this.model.markers)i.mode===this.model.mode&&(r[i.id]=t);this._sizePreview=r,this._syncMarkerMeshes(),this._callService("set_house_marker_sizes",{mode:this.model.mode,size:t})}_onImageClick(e){if(!this._canEdit)return;let r=e.currentTarget.getBoundingClientRect(),i=(e.clientX-r.left)/r.width,s=(e.clientY-r.top)/r.height;i<0||i>1||s<0||s>1||this._addMarker("2d",i,s,null)}_onImageError(){this._loadError=`Could not load ${this.model.path} -- check the path and that the file is in your HA /www/ folder.`}_onImageLoad(){this._loadError=null}async _ensureThree(){if(this._threeMod)return;let[e,t,r]=await Promise.all([import("./three.module-B5HU4HCU.js"),import("./GLTFLoader-KXRCFRM3.js"),import("./OrbitControls-X37CB5WA.js")]);this._threeMod=e,this._GLTFLoaderCtor=t.GLTFLoader,this._OrbitControlsCtor=r.OrbitControls}async _loadModel(e){this._loaded3dPath=e,this._loading=!0,this._loadError=null;try{await this._ensureThree();let t=this._viewer3dHost;if(!t)return;this._initScene(t),await this._loadGltf(e),this._syncMarkerMeshes()}catch(t){this._loadError=t instanceof Error?t.message:"3D engine failed to load."}finally{this._loading=!1}}_initScene(e){this._disposeScene();let t=this._threeMod,r=e.clientWidth||1,i=e.clientHeight||1,s=new t.Scene;s.background=new t.Color(857636);let o=new t.PerspectiveCamera(50,r/i,.1,2e3);o.position.set(5,5,5);let n=new t.WebGLRenderer({antialias:!0});n.outputColorSpace=t.SRGBColorSpace,n.setSize(r,i),e.replaceChildren(n.domElement),s.add(new t.AmbientLight(16777215,.7));let a=new t.DirectionalLight(16777215,.7);a.position.set(5,10,7),s.add(a),n.domElement.addEventListener("pointerdown",h=>{this._pointerDownPos={x:h.clientX,y:h.clientY},this._onCanvasPointerDown(h)}),n.domElement.addEventListener("pointermove",h=>this._onCanvasPointerMove(h));let d=new this._OrbitControlsCtor(o,n.domElement);d.enableDamping=!0,d.addEventListener("end",()=>this._saveCamera()),n.domElement.addEventListener("pointerup",h=>{let m=this._pointerDownPos;if(this._pointerDownPos=null,this._drag3dId!==null){this._endDrag3d();return}m&&Math.hypot(h.clientX-m.x,h.clientY-m.y)<P&&this._onCanvasClick(h)}),this._scene=s,this._camera=o,this._renderer=n,this._controls=d,this._raycaster=new t.Raycaster,this._markerMeshes.clear(),this._resizeObserver=new ResizeObserver(()=>this._onResize()),this._resizeObserver.observe(e),this._animate()}_onResize(){let e=this._viewer3dHost;if(!e||!this._renderer||!this._camera)return;let t=e.clientWidth||1,r=e.clientHeight||1;this._camera.aspect=t/r,this._camera.updateProjectionMatrix(),this._renderer.setSize(t,r)}_loadGltf(e){return new Promise((t,r)=>{new this._GLTFLoaderCtor().load(e,s=>{let o=this._threeMod;this._model3d&&this._scene?.remove(this._model3d),this._model3d=s.scene,this._scene?.add(this._model3d);let n=new o.Box3().setFromObject(this._model3d),a=n.getSize(new o.Vector3),d=n.getCenter(new o.Vector3),h=Math.max(a.x,a.y,a.z,1);this._modelScale=h,this._camera&&(this._camera.position.set(d.x+h,d.y+h*.8,d.z+h),this._camera.far=h*20,this._camera.updateProjectionMatrix()),this._controls&&(this._controls.target.copy(d),this._controls.update()),this._restoreCamera(e),t()},void 0,s=>r(s instanceof Error?s:new Error("Could not load the 3D model.")))})}get _canEdit(){return this.hass?.user?.is_admin??!0}_rayFrom(e){if(!this._renderer||!this._raycaster||!this._camera||!this._threeMod)return!1;let t=this._renderer.domElement.getBoundingClientRect(),r=(e.clientX-t.left)/t.width*2-1,i=-((e.clientY-t.top)/t.height)*2+1;return this._raycaster.setFromCamera(new this._threeMod.Vector2(r,i),this._camera),!0}_partPath(e){let t=[],r=e;for(;r&&r!==this._model3d;){let i=r.parent;if(!i)return null;t.unshift(i.children.indexOf(r)),r=i}return r===this._model3d&&t.length?t.join("/"):null}_partAt(e){if(!e||!this._model3d)return null;let t=this._model3d;for(let r of e.split("/"))t=t?.children[Number(r)];return t?.isMesh?t:null}_litPartPath(e){if(!this._threeMod||!e.isMesh)return null;let t=new this._threeMod.Box3().setFromObject(e).getSize(new this._threeMod.Vector3);return Math.max(t.x,t.y,t.z)<=this._modelScale*S?this._partPath(e):null}_markerUnderPointer(){let e=[...this._markerMeshes.values()].filter(i=>i.visible);for(let i of this._litParts.values())e.push(i.mesh);let t=this._raycaster.intersectObjects(e,!1)[0];if(!t)return null;let r=t.object.userData.markerId;if(r)return r;for(let[i,s]of this._litParts)if(s.mesh===t.object)return i;return null}_onCanvasPointerDown(e){if(!this._canEdit||!this._rayFrom(e))return;let t=this._markerUnderPointer();t&&(this._drag3dId=t,this._dragPart=void 0,this._controls&&(this._controls.enabled=!1),this._renderer.domElement.setPointerCapture(e.pointerId))}_onCanvasPointerMove(e){if(this._drag3dId===null||!this._model3d||!this._rayFrom(e))return;let t=this._raycaster.intersectObject(this._model3d,!0)[0],r=this._markerMeshes.get(this._drag3dId);!t||!r||(r.position.copy(t.point),r.visible=!0,this._dragPart=this._litPartPath(t.object))}_endDrag3d(){let e=this._drag3dId,t=this._dragPart;this._drag3dId=null,this._dragPart=void 0,this._controls&&(this._controls.enabled=!0);let r=e!==null?this._markerMeshes.get(e):void 0,i=this.model.markers.find(a=>a.id===e);if(!e||!r||!i||t===void 0){this._syncMarkerMeshes(),e&&this._pickMarker(e);return}let{x:s,y:o,z:n}=r.position;this._movedTo={...this._movedTo,[e]:{x:s,y:o,z:n,part:t}},this._updateMarker(e,{x:s,y:o,z:n,part:t})}_onCanvasClick(e){if(!this._canEdit||!this._model3d||!this._rayFrom(e))return;let t=this._raycaster.intersectObject(this._model3d,!0)[0];if(!t)return;let r=t.point;this._addMarker("3d",r.x,r.y,r.z,{part:this._litPartPath(t.object)})}_syncMarkerMeshes(){let e=this._threeMod;if(!e||!this._scene)return;let t=(this.model?.markers??[]).filter(s=>s.mode==="3d"),r=new Set(t.map(s=>s.id));for(let[s,o]of this._markerMeshes)r.has(s)||(this._scene.remove(o),o.geometry.dispose(),o.material.dispose(),this._markerMeshes.delete(s));let i=new Map;for(let s of t){let o=this._partAt(this._markerPart(s));o&&i.set(s.id,o)}for(let[s,o]of this._litParts)i.get(s)!==o.mesh&&(o.mesh.material=o.original,o.glow.dispose(),this._litParts.delete(s));for(let[s,o]of i){if(this._litParts.has(s))continue;let n=new e.MeshBasicMaterial({color:8947848,toneMapped:!1});this._litParts.set(s,{mesh:o,original:o.material,glow:n}),o.material=n}for(let s of t){let o=this._markerMeshes.get(s.id);if(!o){let n=new e.SphereGeometry(1,16,16),a=new e.MeshBasicMaterial({color:8947848,toneMapped:!1});o=new e.Mesh(n,a),o.userData.markerId=s.id,this._scene.add(o),this._markerMeshes.set(s.id,o)}if(this._drag3dId!==s.id){let n=this._markerPos(s);o.position.set(n.x,n.y,n.z??0),o.visible=!i.has(s.id)}o.userData.baseScale=this._modelScale*x*this._markerSize(s),o.userData.highlighted||o.scale.setScalar(o.userData.baseScale)}this._updateLiveMarkerColors3d()}_updateLiveMarkerColors3d(){if(!(!this._threeMod||!this.hass))for(let t of this.model?.markers??[]){if(t.mode!=="3d")continue;let{color:r}=f(this.hass,t.lightEntity),i=this._markerMeshes.get(t.id);i&&(i.userData.liveColor=r,i.userData.highlighted||i.material.color.setStyle(r)),this._litParts.get(t.id)?.glow.color.setStyle(r)}}_cameraKey(e){return`${$}${e}`}_saveCamera(){if(!this._camera||!this._controls||!this._loaded3dPath)return;let e={position:this._camera.position.toArray(),target:this._controls.target.toArray()};try{localStorage.setItem(this._cameraKey(this._loaded3dPath),JSON.stringify(e))}catch{}}_restoreCamera(e){if(!this._camera||!this._controls)return;let t=null;try{t=JSON.parse(localStorage.getItem(this._cameraKey(e))??"null")}catch{return}let r=i=>Array.isArray(i)&&i.length===3&&i.every(s=>Number.isFinite(s));!t||!r(t.position)||!r(t.target)||(this._camera.position.fromArray(t.position),this._controls.target.fromArray(t.target),this._controls.update())}_disposeScene(){this._animId!==null&&(cancelAnimationFrame(this._animId),this._animId=null),this._resizeObserver?.disconnect(),this._resizeObserver=null,this._threeMod&&this._scene&&this._scene.traverse(t=>{let r=t;if(!r.isMesh)return;r.geometry?.dispose();let i=r.material;Array.isArray(i)?i.forEach(s=>s.dispose()):i?.dispose()});for(let t of this._litParts.values())(Array.isArray(t.original)?t.original:[t.original]).forEach(i=>i.dispose());this._litParts.clear(),this._markerMeshes.clear(),this._model3d=null,this._controls?.dispose(),this._controls=null,this._renderer?.dispose(),this._renderer=null,this._scene=null,this._camera=null,this._raycaster=null}_renderMarkerList(){let e=(this.model?.markers??[]).filter(t=>t.mode===this.model.mode);return e.length?l`
      <div class="hv-list">
        ${e.map((t,r)=>this._renderMarkerRow(t,r))}
      </div>
    `:u}_renderMarkerRow(e,t){let{color:r}=f(this.hass,e.lightEntity);return l`
      <div
        class="hv-marker-item ${this._highlightId===e.id?"highlight":""}"
        data-marker-id=${e.id}
        title="Point at this row to find its marker in the view"
        @mouseenter=${()=>this._hoverId=e.id}
        @mouseleave=${()=>this._hoverId=null}
        @focusin=${()=>this._hoverId=e.id}
        @focusout=${()=>this._hoverId=null}
      >
        <span class="hv-marker-num">${t+1}</span>
        <div class="hv-marker-dot" style="background:${r}"></div>
        ${this._canEdit?this._renderMarkerControls(e):l`<span>${this._markerLightName(e)}</span>`}
      </div>
    `}_markerLightName(e){return e.lightEntity===null?"Unassigned":this.lights.find(t=>t.lightEntity===e.lightEntity)?.lightName??this._friendlyName(e.lightEntity)}_friendlyName(e){return this.hass?.states[e]?.attributes.friendly_name??e}_otherLights(){let e=new Set;for(let t of this.lights){e.add(t.lightEntity);for(let r of this._groupMembers(t.lightEntity))e.add(r)}return Object.keys(this.hass?.states??{}).filter(t=>t.startsWith("light.")&&!e.has(t)).sort((t,r)=>this._friendlyName(t).localeCompare(this._friendlyName(r)))}_groupMembers(e){let t=this.hass?.states[e]?.attributes.entity_id;return Array.isArray(t)?t.filter(r=>typeof r=="string"&&r.startsWith("light.")&&r!==e):[]}_renderMarkerControls(e){return l`
        <select
          @change=${t=>this._assignMarker(e.id,t.target.value)}
        >
          <option value="" ?selected=${e.lightEntity===null}>-- Select light --</option>
          ${this.lights.map(t=>{let r=this._groupMembers(t.lightEntity),i=l`
              <option value=${t.lightEntity} ?selected=${e.lightEntity===t.lightEntity}>
                ${t.lightName}${r.length?" (whole group)":""}
              </option>
            `;return r.length?l`
              <optgroup label=${t.lightName}>
                ${i}
                ${r.map(s=>l`
                    <option value=${s} ?selected=${e.lightEntity===s}>
                      ${this._friendlyName(s)}
                    </option>
                  `)}
              </optgroup>
            `:i})}
          ${(()=>{let t=this._otherLights();return t.length?l`
              <optgroup label="Other lights">
                ${t.map(r=>l`
                    <option value=${r} ?selected=${e.lightEntity===r}>${this._friendlyName(r)}</option>
                  `)}
              </optgroup>
            `:u})()}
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
        <button
          class="control-btn"
          title="Add another marker like this one (same light and size) to drag into place"
          @click=${()=>this._duplicateMarker(e)}
        >
          Duplicate
        </button>
        <button class="control-btn" @click=${()=>this._removeMarker(e.id)}>Remove</button>
    `}_renderViewer(){return this.model.mode==="3d"?l`
        <div class="hv-viewer">
          <div id="viewer-3d-host"></div>
          ${this._path?u:l`<div class="hv-placeholder">
                No file loaded yet.<br />
                <code>.glb</code> or <code>.gltf</code> -- exports from Blender, Sweet Home 3D, or
                floor3d-card.<br /><br />
                Enter a path below (relative to your HA <code>/www/</code> folder) and click Load.
              </div>`}
          ${this._loading?l`<div class="hv-loading">LOADING&hellip;</div>`:u}
        </div>
      `:l`
      <div class="hv-viewer">
        ${this._path?l`
              <img
                src=${this._path}
                alt="House"
                @click=${this._onImageClick}
                @load=${this._onImageLoad}
                @error=${this._onImageError}
              />
              ${this.model.markers.filter(e=>e.mode==="2d").map(e=>{let{color:t}=f(this.hass,e.lightEntity),r=this._markerPos(e),i=z*this._markerSize(e);return l`
                    <div
                      class="hv-marker ${e.lightEntity===null?"unassigned":""} ${this._canEdit?"draggable":""} ${this._dragging?.id===e.id?"dragging":""} ${this._highlightId===e.id?"highlight":""}"
                      style="left:${r.x*100}%;top:${r.y*100}%;width:clamp(6px, ${i}%, 160px);background:${t};color:${t}"
                      @pointerdown=${s=>this._onMarker2dDown(s,e)}
                      @pointermove=${s=>this._onMarker2dMove(s)}
                      @pointerup=${()=>this._onMarker2dUp()}
                      @pointercancel=${()=>this._dragging=null}
                    ></div>
                  `})}
            `:l`<div class="hv-placeholder">
              No file loaded yet.<br />
              Any image -- <code>.png</code> <code>.jpg</code> <code>.svg</code> -- a floor plan, a
              photo of your house, anything.<br /><br />
              Enter a path below (relative to your HA <code>/www/</code> folder) and click Load.
            </div>`}
      </div>
    `}render(){return this.model?l`
      ${this._canEdit?this._renderSetupControls():u}
      ${this._loadError?l`<p class="hv-error">${this._loadError}</p>`:u}

      ${this._renderViewer()}
      ${this._path&&this._canEdit?l`<p class="hv-hint">
            💡 Click anywhere on the image/model above to drop a marker, then pick which light it
            represents below. Drag a marker to move it, and use Size to make it bigger or smaller.
            Markers glow with that light's live color.
          </p>`:u}
      ${this._renderMarkerList()}
    `:u}_renderSetupControls(){return l`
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
    `}};c.styles=y`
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

    .control-btn-primary {
      background: var(--cc-accent);
      color: var(--cc-s1);
      border-color: var(--cc-accent);
    }
  `,p([v({attribute:!1})],c.prototype,"hass",2),p([v({attribute:!1})],c.prototype,"model",2),p([v({attribute:!1})],c.prototype,"lights",2),p([_()],c.prototype,"_pathInput",2),p([_()],c.prototype,"_loadError",2),p([_()],c.prototype,"_loading",2),p([_()],c.prototype,"_dragging",2),p([_()],c.prototype,"_movedTo",2),p([_()],c.prototype,"_sizePreview",2),p([k("#viewer-3d-host")],c.prototype,"_viewer3dHost",2),p([_()],c.prototype,"_hoverId",2),p([_()],c.prototype,"_pickedId",2),c=p([E("chromacal-house-view")],c);export{c as ChromaCalHouseView};
