const fs=require('fs');
const read=f=>fs.readFileSync("dist/"+f,'utf8').replace(/^\uFEFF/,'');
const page=read('index.html')
.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace(/url\("([a-z]+\.png)"\)/g,(_,file)=>'url("data:image/png;base64,'+fs.readFileSync("dist/"+file).toString('base64')+'")')+'</style>')
.replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>'+read(f)+'</script>');
fs.writeFileSync('小城人生.html',page);

