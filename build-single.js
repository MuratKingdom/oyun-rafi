// Tek dosyalık sürüm: node build-single.js → oyun-tek-dosya.html
var fs = require('fs'), path = require('path');
var html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
['logic.js', 'render.js', 'main.js'].forEach(function (f) {
  var js = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/<\/script/gi, '<\\/script');
  html = html.replace('<script src="' + f + '"></script>', function () { return '<script>/* ' + f + ' */\n' + js + '\n</script>'; });
});
fs.writeFileSync(path.join(__dirname, 'oyun-tek-dosya.html'), html);
console.log('oyun-tek-dosya.html yazıldı (' + html.length + ' karakter)');
