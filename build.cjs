const fs=require('fs');
const read=f=>fs.readFileSync('dist/'+f,'utf8').replace(/^\uFEFF/,'');
// Large data URLs exceed Chromium's size limit for CSS variables.
// Emit each image once, then reference a short local blob URL.
const images={};
const css=read('style.css').replace(/url\("([a-z]+)\.png"\)/g,(_,name)=>{
 images[name]=fs.readFileSync('dist/'+name+'.png').toString('base64');
 return 'var(--file-'+name+')';
});
const inject=images=>{
 for(const [key,data] of Object.entries(images)){
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
  document.documentElement.style.setProperty('--file-'+key,'url("'+url+'")');
 }
};
const page=read('index.html')
.replace('<link rel="stylesheet" href="style.css">',()=>'<script>('+inject+')('+JSON.stringify(images)+')</script><style>'+css+'</style>')
.replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>'+read(f)+'</script>');
fs.writeFileSync('小城人生.html',page);
