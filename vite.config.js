import {defineConfig} from 'vite'
import {copyFileSync} from 'node:fs'
export default defineConfig({base:'/portfolio/',publicDir:false,build:{rollupOptions:{input:['index.html','signal.html']}},plugins:[{name:'public-files',closeBundle(){for(const file of ['Shaquib-Khan-Resume.pdf','cover.jpg'])copyFileSync(file,'dist/'+file)}}]})
