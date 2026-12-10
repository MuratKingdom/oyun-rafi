// index.html + üç betik -> oyun-tek-dosya.html
var fs = require('fs');
var html = fs.readFileSync('index.html', 'utf8');
['logic.js', 'render.js', 'main.js'].forEach(function (f) {
  var code = fs.readFileSync(f, 'utf8');
  html = html.split('<script src="' + f + '"></script>').join('<script>\n' + code + '\n</script>');
});
fs.writeFileSync('oyun-tek-dosya.html', html);
console.log('oyun-tek-dosya.html yazıldı, bayt: ' + html.length);
