import {defineConfig} from 'vite'
import {copyFileSync} from 'node:fs'
export default defineConfig({base:'/portfolio/',publicDir:false,build:{rollupOptions:{input:['index.html','signal.html']}},plugins:[{name:'public-files',closeBundle(){copyFileSync('studio.jpg','dist/studio.jpg')}}]})
