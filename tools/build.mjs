// Deterministic build: embed frontend assets into the portable HTML.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => fs.readFileSync(path.join(root, 'src', name), 'utf8');
let html = read('index.html');
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>'+read('style.css')+'</style>');
html = html.replace('<script src="math.js"></script><script src="app.js"></script>', '<script>'+read('math.js')+'\n'+read('app.js')+'</script>');
html = html.replace('Mở website trực tiếp qua HTTPS, không dùng iframe nếu bị chặn quyền Serial.', 'Mở file HTML bằng Chrome/Edge. Nếu trình duyệt không cấp quyền Web Serial cho file cục bộ, đóng tab này và dùng OPEN_TIV.cmd để chạy trên 127.0.0.1. Không cần Internet.');
html = html.replace('Mở website trực tiếp bằng Chrome/Edge desktop qua HTTPS.', 'Kiểm tra Chrome/Edge desktop và quyền Web Serial.');
html = html.replace('Kiểm tra Chrome/Edge desktop và quyền Web Serial.', 'Mở bằng Chrome/Edge desktop. Nếu file HTML bị hạn chế Serial, chạy OPEN_TIV.cmd.');
html = html.replace('TIV ROBOTICS / SENSOR LAB','TIV ROBOTICS / SENSOR LAB · PORTABLE');
html = html.replace('Local data processing · No sensor data uploaded','Offline desktop edition · No sensor data uploaded');
html = html.replace('<title>TIV IMU Calibration Studio</title>','<title>TIV IMU Calibration Studio</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E%3Crect width=%2764%27 height=%2764%27 rx=%2713%27 fill=%27%2317352f%27/%3E%3Cpath d=%27M12 17h40v8H36v25h-8V25H12z%27 fill=%27%2353dfca%27/%3E%3C/svg%3E">');
const output = path.join(root, 'TIV_IMU_Calibration_Studio.html');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(output) || fs.readFileSync(output,'utf8') !== html) {
    console.error('Portable output is stale. Run npm run build.'); process.exit(1);
  }
  console.log('Portable HTML matches the source build.');
} else {
  fs.writeFileSync(output,html,'utf8');
  console.log('Built TIV_IMU_Calibration_Studio.html');
}
