# Đưa dự án lên GitHub

## 1. Tạo repository

Tạo repository mới tên **TIV_IMU_Calibration_Studio** trên GitHub. Chọn Public nếu muốn công khai, Private nếu chỉ phát triển nội bộ. Không cần thêm README khi tạo vì package có sẵn. Quyền cấp phép mã nguồn sẽ do chủ dự án quyết định, chưa kèm LICENSE mặc định.

## 2. Thêm source

Giải nén ZIP, mở terminal trong thư mục có README.md, rồi chạy:

```bash
git init
git add .
git commit -m "Initial release: TIV IMU Calibration Studio v1.0.0"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/TIV_IMU_Calibration_Studio.git
git push -u origin main
```

Thay YOUR_USERNAME bằng tên GitHub của bạn. Có thể sử dụng GitHub Desktop hoặc Upload files thay cho terminal. Khi upload qua web, giữ cả thư mục .github và các file ẩn .gitignore/.gitattributes nếu có.

## 3. Phát hành bản tải về

Tạo GitHub Release tag v1.0.0 sau khi đã push code:

```bash
git tag -a v1.0.0 -m "Portable Studio v1.0.0"
git push origin v1.0.0
```

Vào Releases > Draft a new release, chọn tag v1.0.0. Đính kèm ZIP gồm OPEN_TIV.cmd, TIV_IMU_Calibration_Studio.html và hướng dẫn sử dụng. Người dùng cuối chỉ cần tải release, giải nén và chạy; không phải tải Node.js.

## 4. Phát triển

Chỉ sửa mã tại src/. Khi hoàn thành:
```bash
npm run build
npm test
npm run check
git add .
git commit -m "Describe the change"
git push
```

CI được cấu hình trong .github/workflows/ci.yml để kiểm tra khi push hoặc tạo pull request.

## 5. Mô tả repository đề xuất

Portable offline calibration tool for STM32/BMI088 IMUs, featuring Web Serial acquisition, six-axis telemetry, bias/scale calibration, Allan deviation and C/C++ export.
