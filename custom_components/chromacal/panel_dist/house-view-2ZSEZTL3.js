import{a as L,b as l,c as R,d as _,e as A,f as D,g as H,h as x,i as f,j as I}from"./chunk-VMS4ORXL.js";import{a as v}from"./chunk-JFKSI6I7.js";var O={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},C=n=>(...c)=>({_$litDirective$:n,values:c}),E=class{constructor(c){}get _$AU(){return this._$AM._$AU}_$AT(c,e,t){this._$Ct=c,this._$AM=e,this._$Ci=t}_$AS(c,e){return this.update(c,e)}update(c,e){return this.render(...e)}};var{I:J}=A,U=n=>n;var G=()=>document.createComment(""),k=(n,c,e)=>{let t=n._$AA.parentNode,i=c===void 0?n._$AB:c._$AA;if(e===void 0){let r=t.insertBefore(G(),i),s=t.insertBefore(G(),i);e=new J(r,s,n,n.options)}else{let r=e._$AB.nextSibling,s=e._$AM,o=s!==n;if(o){let a;e._$AQ?.(n),e._$AM=n,e._$AP!==void 0&&(a=n._$AU)!==s._$AU&&e._$AP(a)}if(r!==i||o){let a=e._$AA;for(;a!==r;){let h=U(a).nextSibling;U(t).insertBefore(a,i),a=h}}}return e},w=(n,c,e=n)=>(n._$AI(c,e),n),q={},F=(n,c=q)=>n._$AH=c,j=n=>n._$AH,M=n=>{n._$AR(),n._$AA.remove()};var N=(n,c,e)=>{let t=new Map;for(let i=c;i<=e;i++)t.set(n[i],i);return t},S=C(class extends E{constructor(n){if(super(n),n.type!==O.CHILD)throw Error("repeat() can only be used in text expressions")}dt(n,c,e){let t;e===void 0?e=c:c!==void 0&&(t=c);let i=[],r=[],s=0;for(let o of n)i[s]=t?t(o,s):s,r[s]=e(o,s),s++;return{values:r,keys:i}}render(n,c,e){return this.dt(n,c,e).values}update(n,[c,e,t]){let i=j(n),{values:r,keys:s}=this.dt(c,e,t);if(!Array.isArray(i))return this.ut=s,r;let o=this.ut??=[],a=[],h,m,d=0,p=i.length-1,g=0,b=r.length-1;for(;d<=p&&g<=b;)if(i[d]===null)d++;else if(i[p]===null)p--;else if(o[d]===s[g])a[g]=w(i[d],r[g]),d++,g++;else if(o[p]===s[b])a[b]=w(i[p],r[b]),p--,b--;else if(o[d]===s[b])a[b]=w(i[d],r[b]),k(n,a[b+1],i[d]),d++,b--;else if(o[p]===s[g])a[g]=w(i[p],r[g]),k(n,i[d],i[p]),p--,g++;else if(h===void 0&&(h=N(s,g,b),m=N(o,d,p)),h.has(o[d]))if(h.has(o[p])){let y=m.get(s[g]),P=y!==void 0?i[y]:null;if(P===null){let z=k(n,i[d]);w(z,r[g]),a[g]=z}else a[g]=w(P,r[g]),k(n,i[d],P),i[y]=null;g++}else M(i[p]),p--;else M(i[d]),d++;for(;g<=b;){let y=k(n,a[b+1]);w(y,r[g]),a[g++]=y}for(;d<=p;){let y=i[d++];y!==null&&M(y)}return this.ut=s,F(n,a),R}});function Q(n,c=location.href){let e;try{e=new URL(n,c)}catch{return!1}return e.protocol==="blob:"||e.protocol==="data:"?!0:e.origin===new URL(c).origin&&e.pathname.startsWith("/local/")}function B(n,c){let e=new n.LoadingManager;return e.setURLModifier(t=>{if(Q(t))return t;throw c?.(),new Error("ChromaCal blocked a file this 3D model tried to load from another address.")}),e}var Z="chromacal",ee=5;function $(n,c){if(!c)return{color:"#888888",isOn:!1};let e=n.states[c];if(!e)return{color:"#888888",isOn:!1};if(!(e.state==="on"))return{color:"#333333",isOn:!1};let i=e.attributes.rgb_color;return{color:i?`rgb(${i.join(",")})`:"#f59e0b",isOn:!0}}var te=2.2,W=.0065,ie=.05,V="/api/chromacal/house_files",re="/api/chromacal/house_files_remove_www_original",T="chromacal-house-view-mode",Y="chromacal-house-view-place-light",X=/^\/api\/chromacal\/house_files\/[a-z0-9][a-z0-9._-]{0,79}$/,se={"2d":".png,.jpg,.jpeg,.webp,.gif","3d":".glb"},K={r:1,g:1,b:1},oe="chromacal-house-view-camera:",u=class extends D{constructor(){super(...arguments);this.lights=[];this._pathInput="";this._loadError=null;this._loading=!1;this._dragging=null;this._movedTo={};this._sizePreview={};this._threeMod=null;this._GLTFLoaderCtor=null;this._OrbitControlsCtor=null;this._scene=null;this._camera=null;this._renderer=null;this._controls=null;this._raycaster=null;this._model3d=null;this._markerMeshes=new Map;this._animId=null;this._resizeObserver=null;this._pointerDownPos=null;this._loaded3dPath=null;this._modelScale=10;this._drag3dId=null;this._files=null;this._uploading=!1;this._helpOpen=!1;this._privateDone=null;this._localMode=null;this._blobSrc=null;this._blobLoading=null;this._placeChoice=null;this._openGroups=new Set;this._hoverIds=[];this._pickedId=null;this._dragPart=void 0;this._litParts=new Map;this._animate=(e=0)=>{this._animId=requestAnimationFrame(this._animate),this._controls?.update(),this._applyHighlight3d(e),this._renderer&&this._scene&&this._camera&&this._renderer.render(this._scene,this._camera)}}connectedCallback(){super.connectedCallback();try{let e=localStorage.getItem(T);this._localMode=e==="2d"||e==="3d"?e:null,this._placeChoice=localStorage.getItem(Y)}catch{this._localMode=null}this._pathInput=this.model?this._modePath:""}get _mode(){return this._localMode??this.model?.mode??"2d"}get _modePath(){return this.model?this._mode==="3d"?this.model.path3d:this.model.path2d:""}_switchView(e){if(e!==this._mode){this._localMode=e;try{localStorage.setItem(T,e)}catch{}this._loadError=null,this._loaded3dPath=null,this._pathInput=this._modePath}}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene(),this._blobSrc&&URL.revokeObjectURL(this._blobSrc.url),this._blobSrc=null}willUpdate(e){if(e.has("model")&&this.model){let i=new Map(this.model.markers.map(s=>[s.id,s])),r=(s,o)=>Object.fromEntries(Object.entries(s).filter(([a,h])=>{let m=i.get(a);return m!==void 0&&!o(m,h)}));this._movedTo=r(this._movedTo,(s,o)=>s.x===o.x&&s.y===o.y&&s.z===o.z&&(o.part===void 0||s.part===o.part)),this._sizePreview=r(this._sizePreview,(s,o)=>s.size===o)}e.has("model")&&this.model&&!e.get("model")&&(this._pathInput=this._modePath);let t=e.get("model");t&&this.model&&(this._mode==="3d"?t.path3d:t.path2d)!==this._modePath&&(this._loadError=null)}get _path(){let e=this._modePath;return X.test(e)||e.startsWith("/local/")&&!e.split("/").includes("..")&&!e.includes("//")?e:""}firstUpdated(){this._refreshFiles()}updated(e){this.model&&this._mode==="2d"&&this._ensureImageSource(),this.model&&this._mode==="3d"&&this._path&&(this._loaded3dPath!==this._path?this._loadModel(this._path):e.has("model")&&this._syncMarkerMeshes()),e.has("hass")&&this.model&&this._mode==="3d"&&this._updateLiveMarkerColors3d()}_callService(e,t){this.hass.callService(Z,e,t)}_isUpload(e){return X.test(e)}async _sourceUrl(e){if(!this._isUpload(e))return e;if(this._blobSrc?.path===e)return this._blobSrc.url;if(!this.hass?.fetchWithAuth)throw new Error("This Home Assistant version can't load uploaded files.");let t=await this.hass.fetchWithAuth(e);if(!t.ok)throw new Error(t.status===404?"That uploaded file no longer exists.":`Could not load the file (${t.status}).`);let i=URL.createObjectURL(await t.blob());return this._blobSrc&&URL.revokeObjectURL(this._blobSrc.url),this._blobSrc={path:e,url:i},i}_ensureImageSource(){let e=this._path;!e||!this._isUpload(e)||this._blobSrc?.path===e||this._blobLoading===e||(this._blobLoading=e,this._sourceUrl(e).then(()=>this._loadError=null).catch(t=>this._loadError=t instanceof Error?t.message:String(t)).finally(()=>this._blobLoading=null))}async _refreshFiles(){if(!(!this._canEdit||!this.hass?.fetchWithAuth))try{let e=await this.hass.fetchWithAuth(V);if(!e.ok)return;let t=await e.json();this._files={uploaded:t.uploaded??[],www:t.www??[],maxBytes:t.max_bytes??0}}catch{}}async _upload(e){let t=e.target,i=t.files?.[0];t.value="",i&&await this._uploadFile(i)}async _makePrivate(e){if(!e.startsWith("/local/"))return;let t=decodeURIComponent(e.split("/").pop()??"");if(this._privateDone=null,/\.(svg|gltf)$/i.test(t)){this._loadError=t.toLowerCase().endsWith(".svg")?"SVG pictures can't be stored privately. Save it as a PNG or JPG, then use Upload.":".gltf models can't be stored privately. Export it as a single .glb file, then use Upload.";return}this._uploading=!0;try{let i=await fetch(e,{cache:"no-store"});if(!i.ok)throw new Error(`Could not read ${t} (${i.status}).`);let r=await i.blob(),s=await this._uploadFile(new File([r],t,{type:r.type}),e);s&&(this._privateDone={path:e,copy:s,removed:!1})}catch(i){this._loadError=i instanceof Error?i.message:String(i)}finally{this._uploading=!1}}async _removeWwwOriginal(){let e=this._privateDone;if(!e||!this.hass?.fetchWithAuth)return;let t=e.path.slice(7);if(!confirm(`Delete ${t} from your www folder? ChromaCal keeps its private copy, but a photo's date, location and any video in it are not in that copy.`))return;let i=await this.hass.fetchWithAuth(re,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:e.path,copy:e.copy})});if(!i.ok&&i.status!==404){let r=(await i.text()).trim();this._loadError=r&&r.length<200?r:`Could not remove ${t} (${i.status}).`;return}this._privateDone={...e,removed:!0},await this._refreshFiles()}async _uploadFile(e,t){if(!this.hass?.fetchWithAuth)return null;if(this._files?.maxBytes&&e.size>this._files.maxBytes)return this._loadError=`That file is ${(e.size/1048576).toFixed(1)} MB. The limit is ${Math.round(this._files.maxBytes/1048576)} MB.`,null;this._uploading=!0,this._loadError=null;try{let i=new FormData;i.append("file",e,e.name);let r=await this.hass.fetchWithAuth(V,{method:"POST",body:i});if(!r.ok){let o=(await r.text()).trim();throw new Error(o&&o.length<200?o:`Upload failed (${r.status}).`)}let s=await r.json();return await this._refreshFiles(),this._pathInput=s.url,this._setHouseView(s.kind,s.url,t),s.name??s.url.split("/").pop()??null}catch(i){return this._loadError=i instanceof Error?i.message:String(i),null}finally{this._uploading=!1}}async _deleteUpload(e){if(!this._isUpload(e)||!this.hass?.fetchWithAuth)return;let t=e.split("/").pop();if(!confirm(`Delete ${t}? The picture/model is gone for good. Its markers are kept: they come back if you upload a file with the same name, and you can copy them to another one.`))return;let i=await this.hass.fetchWithAuth(e,{method:"DELETE"});if(!i.ok&&i.status!==404){this._loadError=`Could not delete ${t} (${i.status}).`;return}await this._refreshFiles();for(let r of["2d","3d"])(r==="3d"?this.model.path3d:this.model.path2d)===e&&this._setHouseView(r,"")}_onPick(e){let t=e.target.value;if(!t)return;this._pathInput=t;let i=[...this._files?.uploaded??[],...this._files?.www??[]].find(r=>r.url===t)?.kind;this._setHouseView(i??this._mode,t)}_setHouseView(e,t,i){if(e!==this._mode&&(this._loadError=null),this._localMode!==null&&this._localMode!==e){this._localMode=e;try{localStorage.setItem(T,e)}catch{}}this._loaded3dPath=null,this._callService("set_house_view",i?{mode:e,path:t,copy_markers_from:i}:{mode:e,path:t})}get _placeLight(){let e=this._placeChoice;return e===""||e&&this.hass?.states[e]?e:this.lights.length===1?this.lights[0].lightEntity:""}_onPlaceLight(e){this._placeChoice=e.target.value;try{localStorage.setItem(Y,this._placeChoice)}catch{}}_addMarker(e,t,i,r,s={}){this._callService("add_house_marker",{mode:e,x:t,y:i,z:r??void 0,size:s.size,light_entity:s.lightEntity??void 0,part:s.part??void 0})}_duplicateMarker(e){let t=this._markerPos(e),i=this._markerSize(e),r=e.mode==="2d",s=r?.03:this._modelScale*W*i*3,o=this.model.markers.filter(h=>h.mode===e.mode).map(h=>this._markerPos(h)),a=this._freeSpotNear(t,s,o,r);this._addMarker(e.mode,a.x,a.y,r?null:a.z,{size:i,lightEntity:e.lightEntity})}_freeSpotNear(e,t,i,r){let s=e.z??0,o=h=>i.every(m=>Math.hypot(m.x-h.x,m.y-h.y,r?0:(m.z??0)-s)>t*.6),a=h=>!r||h.x>=0&&h.x<=1&&h.y>=0&&h.y<=1;for(let h=1;h<=40;h++)for(let[m,d]of[[h,0],[-h,0],[0,r?h:-h]]){let p={x:e.x+m*t,y:e.y+d*t,z:e.z};if(a(p)&&o(p))return p}return{x:e.x+t,y:e.y,z:e.z}}_isHighlighted(e){return this._hoverIds.length?this._hoverIds.includes(e):e===this._pickedId}_pickMarker(e){this._pickedId=e;let t=this.model.markers.find(i=>i.id===e);t&&this._setGroupOpen(t.lightEntity??"",!0),this.updateComplete.then(()=>this.renderRoot.querySelector(`.hv-marker-item[data-marker-id="${e}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}))}_applyHighlight3d(e){for(let[t,i]of this._markerMeshes){let r=i.material,s=i.userData.baseScale??i.scale.x,o=i.userData.liveColor??"#888",a=this._litParts.get(t),h=this._isHighlighted(t);if(h&&this._drag3dId!==t){let m=.5+.5*Math.sin(e/150);a?a.glow.color.setStyle(o).lerp(K,m*.85):(i.visible=!0,r.depthTest=!1,i.renderOrder=999,i.scale.setScalar(s*(1.15+.25*m)),r.color.setStyle(o).lerp(K,m*.85))}else i.userData.highlighted&&(a?.glow.color.setStyle(o),r.color.setStyle(o),r.depthTest=!0,i.renderOrder=0,i.scale.setScalar(s),this._drag3dId!==t&&(i.visible=!this._litParts.has(t)));i.userData.highlighted=h}}_assignMarker(e,t){this._callService("assign_house_marker",{marker_id:e,light_entity:t||void 0})}_removeMarker(e){this._callService("remove_house_marker",{marker_id:e})}_updateMarker(e,t){let i={marker_id:e};for(let[r,s]of Object.entries(t))s!==void 0&&(s!==null||r==="part")&&(i[r]=s);this._callService("update_house_marker",i)}_markerPos(e){return this._dragging?.id===e.id?this._dragging:this._movedTo[e.id]??e}_markerPart(e){let t=this._movedTo[e.id]?.part;return t!==void 0?t:e.part}_markerSize(e){return this._sizePreview[e.id]??e.size}_onMarker2dDown(e,t){if(!this._canEdit)return;e.preventDefault(),e.stopPropagation(),e.currentTarget.setPointerCapture(e.pointerId);let i=this._markerPos(t);this._dragging={id:t.id,x:i.x,y:i.y,z:null}}_onMarker2dMove(e){if(!this._dragging)return;let t=this.renderRoot.querySelector(".hv-viewer img");if(!t)return;let i=t.getBoundingClientRect(),r=s=>Math.min(1,Math.max(0,s));this._dragging={...this._dragging,x:r((e.clientX-i.left)/i.width),y:r((e.clientY-i.top)/i.height)}}_onMarker2dUp(){let e=this._dragging;if(this._dragging=null,!e)return;let t=this.model.markers.find(r=>r.id===e.id);if(!t)return;let i=this._markerPos(t);if(i.x===e.x&&i.y===e.y){this._pickMarker(e.id);return}this._movedTo={...this._movedTo,[e.id]:{x:e.x,y:e.y,z:null}},this._updateMarker(e.id,{x:e.x,y:e.y})}_onSizeInput(e,t){this._sizePreview={...this._sizePreview,[e.id]:Number(t.target.value)},this._syncMarkerMeshes()}_onSizeChange(e,t){let i=t.target,r=Math.min(4,Math.max(.25,Number(i.value)||e.size));this._sizePreview={...this._sizePreview,[e.id]:r},this._syncMarkerMeshes(),this._updateMarker(e.id,{size:r})}_useSizeForAll(e){let t=this._markerSize(e),i={...this._sizePreview};for(let r of this.model.markers)r.mode===this._mode&&(i[r.id]=t);this._sizePreview=i,this._syncMarkerMeshes(),this._callService("set_house_marker_sizes",{mode:this._mode,size:t})}_onImageClick(e){if(!this._canEdit)return;let i=e.currentTarget.getBoundingClientRect(),r=(e.clientX-i.left)/i.width,s=(e.clientY-i.top)/i.height;r<0||r>1||s<0||s>1||this._addMarker("2d",r,s,null,{lightEntity:this._placeLight||null})}_onImageError(){let e=this._modePath;this._loadError=this._isUpload(e)?`Could not show ${e.split("/").pop()} -- try uploading it again.`:`Could not load ${e} -- check the path and that the file is in your HA /www/ folder.`}_onImageLoad(){this._loadError=null}async _ensureThree(){if(this._threeMod)return;let[e,t,i]=await Promise.all([import("./three.module-B5HU4HCU.js"),import("./GLTFLoader-KXRCFRM3.js"),import("./OrbitControls-X37CB5WA.js")]);this._threeMod=e,this._GLTFLoaderCtor=t.GLTFLoader,this._OrbitControlsCtor=i.OrbitControls}async _loadModel(e){this._loaded3dPath=e,this._loading=!0,this._loadError=null;try{await this._ensureThree();let t=this._viewer3dHost;if(!t)return;this._initScene(t),await this._loadGltf(e),this._syncMarkerMeshes()}catch(t){this._loadError=t instanceof Error?t.message:"3D engine failed to load."}finally{this._loading=!1}}_initScene(e){this._disposeScene();let t=this._threeMod,i=e.clientWidth||1,r=e.clientHeight||1,s=new t.Scene;s.background=new t.Color(857636);let o=new t.PerspectiveCamera(50,i/r,.1,2e3);o.position.set(5,5,5);let a=new t.WebGLRenderer({antialias:!0});a.outputColorSpace=t.SRGBColorSpace,a.setSize(i,r),e.replaceChildren(a.domElement),s.add(new t.AmbientLight(16777215,.7));let h=new t.DirectionalLight(16777215,.7);h.position.set(5,10,7),s.add(h),a.domElement.addEventListener("pointerdown",d=>{this._pointerDownPos={x:d.clientX,y:d.clientY},this._onCanvasPointerDown(d)}),a.domElement.addEventListener("pointermove",d=>this._onCanvasPointerMove(d));let m=new this._OrbitControlsCtor(o,a.domElement);m.enableDamping=!0,m.addEventListener("end",()=>this._saveCamera()),a.domElement.addEventListener("pointerup",d=>{let p=this._pointerDownPos;if(this._pointerDownPos=null,this._drag3dId!==null){this._endDrag3d();return}p&&Math.hypot(d.clientX-p.x,d.clientY-p.y)<ee&&this._onCanvasClick(d)}),this._scene=s,this._camera=o,this._renderer=a,this._controls=m,this._raycaster=new t.Raycaster,this._markerMeshes.clear(),this._resizeObserver=new ResizeObserver(()=>this._onResize()),this._resizeObserver.observe(e),this._animate()}_onResize(){let e=this._viewer3dHost;if(!e||!this._renderer||!this._camera)return;let t=e.clientWidth||1,i=e.clientHeight||1;this._camera.aspect=t/i,this._camera.updateProjectionMatrix(),this._renderer.setSize(t,i)}async _loadGltf(e){let t=await this._sourceUrl(e);return new Promise((i,r)=>{new this._GLTFLoaderCtor(B(this._threeMod,()=>{this._loadError="This model asked for a file from another address. ChromaCal blocked it for your privacy, so part of the model may look plain or be missing."})).load(t,o=>{let a=this._threeMod;this._model3d&&this._scene?.remove(this._model3d),this._model3d=o.scene,this._scene?.add(this._model3d);let h=new a.Box3().setFromObject(this._model3d),m=h.getSize(new a.Vector3),d=h.getCenter(new a.Vector3),p=Math.max(m.x,m.y,m.z,1);this._modelScale=p,this._camera&&(this._camera.position.set(d.x+p,d.y+p*.8,d.z+p),this._camera.far=p*20,this._camera.updateProjectionMatrix()),this._controls&&(this._controls.target.copy(d),this._controls.update()),this._restoreCamera(e),i()},void 0,o=>r(o instanceof Error?o:new Error("Could not load the 3D model.")))})}get _canEdit(){return this.hass?.user?.is_admin??!0}_rayFrom(e){if(!this._renderer||!this._raycaster||!this._camera||!this._threeMod)return!1;let t=this._renderer.domElement.getBoundingClientRect(),i=(e.clientX-t.left)/t.width*2-1,r=-((e.clientY-t.top)/t.height)*2+1;return this._raycaster.setFromCamera(new this._threeMod.Vector2(i,r),this._camera),!0}_partPath(e){let t=[],i=e;for(;i&&i!==this._model3d;){let r=i.parent;if(!r)return null;t.unshift(r.children.indexOf(i)),i=r}return i===this._model3d&&t.length?t.join("/"):null}_partAt(e){if(!e||!this._model3d)return null;let t=this._model3d;for(let i of e.split("/"))t=t?.children[Number(i)];return t?.isMesh?t:null}_litPartPath(e){if(!this._threeMod||!e.isMesh)return null;let t=new this._threeMod.Box3().setFromObject(e).getSize(new this._threeMod.Vector3);return Math.max(t.x,t.y,t.z)<=this._modelScale*ie?this._partPath(e):null}_markerUnderPointer(){let e=[...this._markerMeshes.values()].filter(r=>r.visible);for(let r of this._litParts.values())e.push(r.mesh);let t=this._raycaster.intersectObjects(e,!1)[0];if(!t)return null;let i=t.object.userData.markerId;if(i)return i;for(let[r,s]of this._litParts)if(s.mesh===t.object)return r;return null}_onCanvasPointerDown(e){if(!this._canEdit||!this._rayFrom(e))return;let t=this._markerUnderPointer();t&&(this._drag3dId=t,this._dragPart=void 0,this._controls&&(this._controls.enabled=!1),this._renderer.domElement.setPointerCapture(e.pointerId))}_onCanvasPointerMove(e){if(this._drag3dId===null||!this._model3d||!this._rayFrom(e))return;let t=this._raycaster.intersectObject(this._model3d,!0)[0],i=this._markerMeshes.get(this._drag3dId);!t||!i||(i.position.copy(t.point),i.visible=!0,this._dragPart=this._litPartPath(t.object))}_endDrag3d(){let e=this._drag3dId,t=this._dragPart;this._drag3dId=null,this._dragPart=void 0,this._controls&&(this._controls.enabled=!0);let i=e!==null?this._markerMeshes.get(e):void 0,r=this.model.markers.find(h=>h.id===e);if(!e||!i||!r||t===void 0){this._syncMarkerMeshes(),e&&this._pickMarker(e);return}let{x:s,y:o,z:a}=i.position;this._movedTo={...this._movedTo,[e]:{x:s,y:o,z:a,part:t}},this._updateMarker(e,{x:s,y:o,z:a,part:t})}_onCanvasClick(e){if(!this._canEdit||!this._model3d||!this._rayFrom(e))return;let t=this._raycaster.intersectObject(this._model3d,!0)[0];if(!t)return;let i=t.point;this._addMarker("3d",i.x,i.y,i.z,{part:this._litPartPath(t.object),lightEntity:this._placeLight||null})}_syncMarkerMeshes(){let e=this._threeMod;if(!e||!this._scene)return;let t=(this.model?.markers??[]).filter(s=>s.mode==="3d"),i=new Set(t.map(s=>s.id));for(let[s,o]of this._markerMeshes)i.has(s)||(this._scene.remove(o),o.geometry.dispose(),o.material.dispose(),this._markerMeshes.delete(s));let r=new Map;for(let s of t){let o=this._partAt(this._markerPart(s));o&&r.set(s.id,o)}for(let[s,o]of this._litParts)r.get(s)!==o.mesh&&(o.mesh.material=o.original,o.glow.dispose(),this._litParts.delete(s));for(let[s,o]of r){if(this._litParts.has(s))continue;let a=new e.MeshBasicMaterial({color:8947848,toneMapped:!1});this._litParts.set(s,{mesh:o,original:o.material,glow:a}),o.material=a}for(let s of t){let o=this._markerMeshes.get(s.id);if(!o){let a=new e.SphereGeometry(1,16,16),h=new e.MeshBasicMaterial({color:8947848,toneMapped:!1});o=new e.Mesh(a,h),o.userData.markerId=s.id,this._scene.add(o),this._markerMeshes.set(s.id,o)}if(this._drag3dId!==s.id){let a=this._markerPos(s);o.position.set(a.x,a.y,a.z??0),o.visible=!r.has(s.id)}o.userData.baseScale=this._modelScale*W*this._markerSize(s),o.userData.highlighted||o.scale.setScalar(o.userData.baseScale)}this._updateLiveMarkerColors3d()}_updateLiveMarkerColors3d(){if(!(!this._threeMod||!this.hass))for(let t of this.model?.markers??[]){if(t.mode!=="3d")continue;let{color:i}=$(this.hass,t.lightEntity),r=this._markerMeshes.get(t.id);r&&(r.userData.liveColor=i,r.userData.highlighted||r.material.color.setStyle(i)),r?.userData.highlighted||this._litParts.get(t.id)?.glow.color.setStyle(i)}}_cameraKey(e){return`${oe}${e}`}_saveCamera(){if(!this._camera||!this._controls||!this._loaded3dPath)return;let e={position:this._camera.position.toArray(),target:this._controls.target.toArray()};try{localStorage.setItem(this._cameraKey(this._loaded3dPath),JSON.stringify(e))}catch{}}_restoreCamera(e){if(!this._camera||!this._controls)return;let t=null;try{t=JSON.parse(localStorage.getItem(this._cameraKey(e))??"null")}catch{return}let i=r=>Array.isArray(r)&&r.length===3&&r.every(s=>Number.isFinite(s));!t||!i(t.position)||!i(t.target)||(this._camera.position.fromArray(t.position),this._controls.target.fromArray(t.target),this._controls.update())}_disposeScene(){this._animId!==null&&(cancelAnimationFrame(this._animId),this._animId=null),this._resizeObserver?.disconnect(),this._resizeObserver=null,this._threeMod&&this._scene&&this._scene.traverse(t=>{let i=t;if(!i.isMesh)return;i.geometry?.dispose();let r=i.material;Array.isArray(r)?r.forEach(s=>s.dispose()):r?.dispose()});for(let t of this._litParts.values())(Array.isArray(t.original)?t.original:[t.original]).forEach(r=>r.dispose());this._litParts.clear(),this._markerMeshes.clear(),this._model3d=null,this._controls?.dispose(),this._controls=null,this._renderer?.dispose(),this._renderer=null,this._scene=null,this._camera=null,this._raycaster=null}_renderMarkerList(){let e=(this.model?.markers??[]).filter(t=>t.mode===this._mode);return e.length?l`
      <div class="hv-list">
        ${S(this._markerGroups(e),t=>t.key,t=>this._renderMarkerGroup(t))}
      </div>
    `:this._renderCopyOffer()}_markerGroups(e){let t=new Map;return e.forEach((i,r)=>{let s=i.lightEntity??"",o=t.get(s)??{key:s,rows:[]};o.rows.push({marker:i,index:r}),t.set(s,o)}),[...t.values()]}_setGroupOpen(e,t){if(this._openGroups.has(e)===t)return;let i=new Set(this._openGroups);t?i.add(e):i.delete(e),this._openGroups=i}_assignGroup(e,t){let i=t.target.value;this._setGroupOpen(i,!0),this._assignMarker(e.rows.map(r=>r.marker.id),i)}_removeGroup(e){let t=e.rows.length,i=this._markerLightName(e.rows[0].marker);confirm(`Remove all ${t} markers for ${i}? The light itself isn't changed.`)&&(this._hoverIds=[],this._removeMarker(e.rows.map(r=>r.marker.id)))}_renderMarkerGroup(e){let[t]=e.rows;if(e.rows.length===1)return this._renderMarkerRow(t.marker,t.index);let i=e.rows.map(a=>a.marker.id),r=this._openGroups.has(e.key),{color:s}=$(this.hass,t.marker.lightEntity),o=this._markerLightName(t.marker);return l`
      <div class="hv-group">
        <div
          class="hv-group-head ${!r&&i.some(a=>this._isHighlighted(a))?"highlight":""}"
          @mouseenter=${()=>this._hoverIds=i}
          @mouseleave=${()=>this._hoverIds=[]}
        >
          <button
            class="hv-group-toggle"
            aria-expanded=${r?"true":"false"}
            title="${r?"Hide":"Show"} each marker"
            @click=${()=>this._setGroupOpen(e.key,!r)}
          >
            <span class="hv-group-arrow">${r?"\u25BC":"\u25B6"}</span>
            <span class="hv-marker-dot" style="background:${s}"></span>
            <span class="hv-group-name">${o}</span>
            <span class="hv-group-count">${i.length} markers</span>
          </button>
          ${this._canEdit?l`<button class="control-btn" @click=${()=>this._removeGroup(e)}>Remove all</button>`:_}
        </div>
        ${r?l`<div class="hv-group-rows">
              ${this._canEdit?l`<label class="hv-group-all">
                    <span>Change all ${i.length} to</span>
                    <select @change=${a=>this._assignGroup(e,a)}>
                      ${this._renderLightOptions(t.marker.lightEntity)}
                    </select>
                  </label>`:_}
              ${S(e.rows,a=>a.marker.id,a=>this._renderMarkerRow(a.marker,a.index))}
            </div>`:_}
      </div>
    `}_renderCopyOffer(){let e=this.model.otherMarkerFiles.filter(t=>t.mode===this._mode);return!this._canEdit||!this._path||!e.length?_:l`
      <div class="hv-notice hv-notice-ok">
        <div>
          No markers on this ${this._mode==="3d"?"model":"picture"} yet. If it shows the same view as another
          one, you can start with a copy of those markers:
        </div>
        ${e.map(t=>l`<button
            class="control-btn"
            @click=${()=>this._setHouseView(this._mode,this._modePath,t.path)}
          >
            Copy ${t.count} from ${t.path.split("/").pop()}
          </button>`)}
      </div>
    `}_renderMarkerRow(e,t){let{color:i}=$(this.hass,e.lightEntity);return l`
      <div
        class="hv-marker-item ${this._isHighlighted(e.id)?"highlight":""}"
        data-marker-id=${e.id}
        title="Point at this row to find its marker in the view"
        @mouseenter=${()=>this._hoverIds=[e.id]}
        @mouseleave=${()=>this._hoverIds=[]}
        @focusin=${()=>this._hoverIds=[e.id]}
        @focusout=${()=>this._hoverIds=[]}
      >
        <span class="hv-marker-num">${t+1}</span>
        <div class="hv-marker-dot" style="background:${i}"></div>
        ${this._canEdit?this._renderMarkerControls(e):l`<span>${this._markerLightName(e)}</span>`}
      </div>
    `}_markerLightName(e){return e.lightEntity===null?"No light chosen yet":this.lights.find(t=>t.lightEntity===e.lightEntity)?.lightName??this._friendlyName(e.lightEntity)}_friendlyName(e){return this.hass?.states[e]?.attributes.friendly_name??e}_otherLights(){let e=new Set;for(let t of this.lights){e.add(t.lightEntity);for(let i of this._groupMembers(t.lightEntity))e.add(i)}return Object.keys(this.hass?.states??{}).filter(t=>t.startsWith("light.")&&!e.has(t)).sort((t,i)=>this._friendlyName(t).localeCompare(this._friendlyName(i)))}_groupMembers(e){let t=this.hass?.states[e]?.attributes.entity_id;return Array.isArray(t)?t.filter(i=>typeof i=="string"&&i.startsWith("light.")&&i!==e):[]}_renderLightOptions(e,t="-- Select light --"){return l`
          <option value="" ?selected=${!e}>${t}</option>
          ${this.lights.map(i=>{let r=this._groupMembers(i.lightEntity),s=l`
              <option value=${i.lightEntity} ?selected=${e===i.lightEntity}>
                ${i.lightName}${r.length?" (whole group)":""}
              </option>
            `;return r.length?l`
              <optgroup label=${i.lightName}>
                ${s}
                ${r.map(o=>l`
                    <option value=${o} ?selected=${e===o}>
                      ${this._friendlyName(o)}
                    </option>
                  `)}
              </optgroup>
            `:s})}
          ${(()=>{let i=this._otherLights();return i.length?l`
              <optgroup label="Other lights">
                ${i.map(r=>l`
                    <option value=${r} ?selected=${e===r}>${this._friendlyName(r)}</option>
                  `)}
              </optgroup>
            `:_})()}
    `}_renderMarkerControls(e){return l`
        <select
          aria-label="Light for this marker"
          @change=${t=>this._assignMarker(e.id,t.target.value)}
        >
          ${this._renderLightOptions(e.lightEntity)}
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
    `}_renderViewer(){return this._mode==="3d"?l`
        <div class="hv-viewer">
          <div id="viewer-3d-host"></div>
          ${this._path?_:l`<div class="hv-placeholder">
                No 3D model loaded yet.<br />
                Upload a <code>.glb</code> model of your house above.<br /><br />
                <button class="hv-link" @click=${()=>this._helpOpen=!0}>
                  New to this? See how to get your house in
                </button>
              </div>`}
          ${this._loading?l`<div class="hv-loading">LOADING&hellip;</div>`:_}
        </div>
      `:l`
      <div class="hv-viewer">
        ${this._path?this._isUpload(this._path)&&this._blobSrc?.path!==this._path?l`<div class="hv-placeholder">
              ${this._loadError?"Pick another file above, or upload it again.":l`Loading&hellip;`}
            </div>`:l`
              <img
                src=${this._isUpload(this._path)?this._blobSrc.url:this._path}
                alt="House"
                @click=${this._onImageClick}
                @load=${this._onImageLoad}
                @error=${this._onImageError}
              />
              ${this.model.markers.filter(e=>e.mode==="2d").map(e=>{let{color:t}=$(this.hass,e.lightEntity),i=this._markerPos(e),r=te*this._markerSize(e);return l`
                    <div
                      class="hv-marker ${e.lightEntity===null?"unassigned":""} ${this._canEdit?"draggable":""} ${this._dragging?.id===e.id?"dragging":""} ${this._isHighlighted(e.id)?"highlight":""}"
                      style="left:${i.x*100}%;top:${i.y*100}%;width:clamp(6px, ${r}%, 160px);background:${t};color:${t}"
                      @pointerdown=${s=>this._onMarker2dDown(s,e)}
                      @pointermove=${s=>this._onMarker2dMove(s)}
                      @pointerup=${()=>this._onMarker2dUp()}
                      @pointercancel=${()=>this._dragging=null}
                    ></div>
                  `})}
            `:l`<div class="hv-placeholder">
              No picture loaded yet.<br />
              Upload a photo of your house or a floor plan above -- any <code>.png</code>,
              <code>.jpg</code> or <code>.webp</code>.<br /><br />
              <button class="hv-link" @click=${()=>this._helpOpen=!0}>
                New to this? See how to get your house in
              </button>
            </div>`}
      </div>
    `}render(){return this.model?l`
      ${this._canEdit?this._renderSetupControls():_}
      ${this._loadError?l`<p class="hv-error">${this._loadError}</p>`:_}

      ${this._path&&this._canEdit?l`<label class="hv-placing">
            <span>Placing</span>
            <select @change=${this._onPlaceLight}>
              ${this._renderLightOptions(this._placeLight,"Choose the light later")}
            </select>
          </label>`:_}
      ${this._renderViewer()}
      ${this._path&&this._canEdit?l`<p class="hv-hint">
            💡 Pick a light next to <b>Placing</b>, then click each spot on the picture or model where it
            shines. Drag a marker to move it. Markers glow with that light's live color.
          </p>`:_}
      ${this._renderMarkerList()}
      ${this._renderHelp()}
    `:_}_renderSetupControls(){let e=this._mode,t=(this._files?.uploaded??[]).filter(o=>o.kind===e),i=(this._files?.www??[]).filter(o=>o.kind===e),r=this._modePath,s=[...t,...i].some(o=>o.url===r);return l`
      <div class="hv-controls">
        <div class="hv-mode-toggle">
          <button
            class="hv-mode-btn ${e==="2d"?"active":""}"
            title="Show the 2D picture on this screen"
            @click=${()=>this._switchView("2d")}
          >
            🖼️ 2D Picture
          </button>
          <button
            class="hv-mode-btn ${e==="3d"?"active":""}"
            title="Show the 3D model on this screen"
            @click=${()=>this._switchView("3d")}
          >
            📦 3D Model
          </button>
        </div>
        <select class="hv-file-select" @change=${this._onPick} aria-label="Choose a file">
          <option value="" ?selected=${!r||!s}>
            ${r&&!s?r.split("/").pop():e==="2d"?"Choose a picture\u2026":"Choose a model\u2026"}
          </option>
          ${t.length?l`<optgroup label="Uploaded to ChromaCal (private)">
                ${t.map(o=>l`<option value=${o.url} ?selected=${o.url===r}>${o.name}</option>`)}
              </optgroup>`:_}
          ${i.length?l`<optgroup label="In your www folder (public, not recommended)">
                ${i.map(o=>l`<option value=${o.url} ?selected=${o.url===r}>${o.url.slice(7)}</option>`)}
              </optgroup>`:_}
        </select>
        <label class="control-btn control-btn-primary hv-upload ${this._uploading?"busy":""}">
          ${this._uploading?"Uploading\u2026":"Upload"}
          <input
            type="file"
            accept=${se[e]}
            ?disabled=${this._uploading}
            @change=${this._upload}
          />
        </label>
        ${this._isUpload(r)?l`<button class="control-btn" title="Delete this uploaded file" @click=${()=>this._deleteUpload(r)}>
              Delete file
            </button>`:_}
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
          <button class="control-btn" @click=${()=>this._setHouseView(e,this._pathInput.trim())}>Load</button>
        </div>
      </details>
    `}_renderPublicWarning(e){if(this._privateDone&&this._isUpload(e)){let i=this._privateDone.path.slice(7),r=l`<button class="hv-notice-x" aria-label="Dismiss" @click=${()=>this._privateDone=null}>
        ✕
      </button>`;return this._privateDone.removed?l`<div class="hv-notice hv-notice-ok" role="status">
          <div>✅ All set: <b>${i}</b> is gone from your www folder, and only signed-in people can see your house now.</div>
          ${r}
        </div>`:l`<div class="hv-notice hv-notice-ok" role="status">
        <div>
          ✅ Now using a private copy. One more step: the original <b>${i}</b> is still in your <code>www</code>
          folder, where anyone can open it. Remove it here, or delete it yourself with the File editor or Samba add-on.
        </div>
        <button class="control-btn control-btn-primary" @click=${()=>this._removeWwwOriginal()}>
          Remove the public copy
        </button>
        ${r}
      </div>`}if(!e.startsWith("/local/"))return _;let t=!!(this._files&&this.hass?.fetchWithAuth);return l`<div class="hv-notice hv-notice-warn" role="alert">
      <div>
        ⚠️ <b>This file is public.</b> It's in your <code>www</code> folder, and Home Assistant lets anyone who can
        reach your HA address open <code>www</code> files without signing in. If your HA is reachable from the
        internet, so is this ${this._mode==="3d"?"model":"picture"} of your home.
        ${t?l`<b>Make it private</b> to keep a copy only signed-in people can see.`:"Ask an admin to upload it to ChromaCal instead."}
      </div>
      ${t?l`<button
            class="control-btn control-btn-primary"
            ?disabled=${this._uploading}
            @click=${()=>this._makePrivate(e)}
          >
            ${this._uploading?"Copying\u2026":"Make it private"}
          </button>`:_}
    </div>`}_renderHelp(){return this._helpOpen?l`
      <div class="hv-help-backdrop" @click=${()=>this._helpOpen=!1}>
        <div
          class="hv-help"
          role="dialog"
          aria-modal="true"
          aria-label="Getting your house into ChromaCal"
          @click=${e=>e.stopPropagation()}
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
              the light's color. Walls and windows get a dot instead.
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
    `:_}};u.styles=L`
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

    .control-btn-primary {
      background: var(--cc-accent);
      color: var(--cc-s1);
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
  `,v([x({attribute:!1})],u.prototype,"hass",2),v([x({attribute:!1})],u.prototype,"model",2),v([x({attribute:!1})],u.prototype,"lights",2),v([f()],u.prototype,"_pathInput",2),v([f()],u.prototype,"_loadError",2),v([f()],u.prototype,"_loading",2),v([f()],u.prototype,"_dragging",2),v([f()],u.prototype,"_movedTo",2),v([f()],u.prototype,"_sizePreview",2),v([I("#viewer-3d-host")],u.prototype,"_viewer3dHost",2),v([f()],u.prototype,"_files",2),v([f()],u.prototype,"_uploading",2),v([f()],u.prototype,"_helpOpen",2),v([f()],u.prototype,"_privateDone",2),v([f()],u.prototype,"_localMode",2),v([f()],u.prototype,"_blobSrc",2),v([f()],u.prototype,"_placeChoice",2),v([f()],u.prototype,"_openGroups",2),v([f()],u.prototype,"_hoverIds",2),v([f()],u.prototype,"_pickedId",2),u=v([H("chromacal-house-view")],u);export{u as ChromaCalHouseView};
