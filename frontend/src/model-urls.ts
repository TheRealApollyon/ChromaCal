/**
 * What a 3D model may load. A .glb/.gltf can name files by web address, and
 * Three.js would fetch them: opening House View would then tell that website
 * the home's internet address. ChromaCal only loads what is inside the file
 * itself, or (for a .gltf and its side files) in Home Assistant's /local/
 * folder. Not the rest of Home Assistant either: some of its addresses, like
 * webhooks, do something when they are opened.
 */
export function isAllowedModelUrl(url: string, page: string = location.href): boolean {
  let target: URL;
  try {
    target = new URL(url, page);
  } catch {
    return false;
  }
  if (target.protocol === "blob:" || target.protocol === "data:") return true;
  return target.origin === new URL(page).origin && target.pathname.startsWith("/local/");
}

/** A Three.js loading manager that refuses every other address. A refused
 * picture leaves that part of the model plain; the rest still loads. */
export function modelLoadingManager(
  THREE: Pick<typeof import("three"), "LoadingManager">,
  onBlocked?: () => void,
): import("three").LoadingManager {
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    if (isAllowedModelUrl(url)) return url;
    onBlocked?.();
    throw new Error("ChromaCal blocked a file this 3D model tried to load from another address.");
  });
  return manager;
}
