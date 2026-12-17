/** The CORS-free portable build supplies local Blob URLs. Vite serves the same paths online. */
declare global {
  interface Window {
    apexMedia?: Record<string, string>
  }
}
export function media(path: string) {
  return window.apexMedia?.[path] ?? './' + path
}

// The private ZIP can include media which is absent from a source-only checkout.
export const hasModel = window.apexMedia
  ? 'local/p1.glb' in window.apexMedia
  : !!import.meta.env.APEX_MODEL
export const hasPhotos = window.apexMedia
  ? 'local/cabin.jpg' in window.apexMedia && 'local/cluster.webp' in window.apexMedia
  : !!import.meta.env.APEX_PHOTOS
