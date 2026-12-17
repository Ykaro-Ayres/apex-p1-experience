/** Single-file distribution. Everything is embedded, including movie and local credit sheets. */
import { existsSync } from 'node:fs'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
const results = await build({
  configFile: false,
  base: '/',
  plugins: [react()],
  build: {
    target: 'es2022',
    modulePreload: false,
    copyPublicDir: false,
    write: false,
    assetsInlineLimit: 80000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 3500,
    rollupOptions: {
      input: 'src/main.tsx',
      output: { format: 'iife', inlineDynamicImports: true },
    },
  },
})
const { output } = Array.isArray(results) ? results[0] : results
const js = output.find((entry) => entry.type === 'chunk').code
const mime = {
  '.glb': 'model/gltf-binary',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
}
const payload = {}
const paths = ['videos/ignition.mp4', 'images/ignition.webp', 'favicon.svg']
for (const file of ['p1.glb', 'cluster.webp', 'cabin.jpg']) {
  if (existsSync('dist/local/' + file)) paths.push('local/' + file)
}
for (const dir of ['images/editorial', 'info']) {
  for (const file of await readdir('dist/' + dir)) paths.push(dir + '/' + file)
}
for (const path of paths)
  payload[path] = [
    mime[extname(path)] ?? 'text/plain;charset=utf-8',
    (await readFile('dist/' + path)).toString('base64'),
  ]
const poster = 'data:image/webp;base64,' + payload['images/ignition.webp'][1]
const css = output
  .find((entry) => entry.fileName.endsWith('.css'))
  .source.toString()
  .replace(/url\([^)]*images\/ignition\.webp[^)]*\)/g, () => 'url(' + poster + ')')
// Each Blob lives for the lifetime of this document. Input files are local and base64 only.
const bootstrap = `window.apexMedia={};
for (const [path,[mime,b64]] of Object.entries(${JSON.stringify(payload)})) {
  // Decode the model, interior photos and editorial pictures only on first use.
  Object.defineProperty(window.apexMedia,path,{enumerable:true, configurable:true, get(){
    const parts=[];
    for(let i=0;i<b64.length;i+=65536){
      const binary=atob(b64.slice(i,i+65536));
      const bytes=new Uint8Array(binary.length);
      for(let j=0;j<binary.length;j++) bytes[j]=binary.charCodeAt(j);
      parts.push(bytes);
    }
    const value=URL.createObjectURL(new Blob(parts,{type:mime}));
    Object.defineProperty(window.apexMedia,path,{value,enumerable:true});
    return value;
  }});
}
`
const html = (await readFile('index.html', 'utf8'))
  .replace(/.*(?:images\/share\.jpg|rel="preload").*\n/g, '')
  .replace('./favicon.svg', 'data:image/svg+xml;base64,' + payload['favicon.svg'][1])
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '<script type="module" src="/src/main.tsx"></script>',
    () => '<script>' + bootstrap + js.replaceAll('</script', '<\\/script') + '</script>',
  )
await writeFile('APEX.html', html)
console.log('Single-file APEX.html ready')
