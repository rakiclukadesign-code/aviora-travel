// Pravi favicon fajlove iz src/assets/logo.png (kvadratni, providna pozadina).
import sharp from 'sharp';
const src = 'src/assets/logo.png';
for (const [name, size] of [['favicon-32.png', 32], ['favicon-192.png', 192], ['apple-touch-icon.png', 180]]) {
  await sharp(src)
    .resize(size, size, { fit: 'contain', background: name.startsWith('apple') ? '#FFFFFF' : { r: 0, g: 0, b: 0, alpha: 0 } })
    .flatten(name.startsWith('apple') ? { background: '#FFFFFF' } : false)
    .png().toFile(`public/${name}`);
}
console.log('ok');
