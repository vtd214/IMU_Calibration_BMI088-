# Quy trình hiệu chỉnh BMI088

## 1. Chuẩn bị

- Dùng chính cảm biến BMI088 sẽ lắp trên AMR.
- Chọn cấu hình range, ODR và bandwidth nhất quán với firmware cuối.
- Nên dùng STM32 phụ chạy logger riêng để dễ đặt cảm biến ở 6 tư thế.
- Kiểm tra hướng trục, đơn vị, timestamp và đảm bảo nguồn ổn định.
- Mở `OPEN_TIV.cmd`, chọn Live Serial và kết nối COM. Đặt cảm biến đứng yên, chờ ổn định nhiệt.

## 2. Gyroscope zero-rate bias

Trong mục Gyroscope bias, giữ cảm biến hoàn toàn đứng yên và thu khoảng 30–60 giây. Thuật toán lấy trung bình từng trục, theo công thức:

- b_g = mean(ω_raw)
- ω_corrected = ω_raw − b_g

Kết quả còn cung cấp độ lệch chuẩn mẫu, không phải Allan bias instability. Nếu độ lệch chuẩn cao, kiểm tra rung động, chuyển động và cấu hình. Các kiểm tra tĩnh trong phần mềm chỉ là ngưỡng sàng lọc, không phải chứng nhận chất lượng cảm biến.

## 3. Six-position accelerometer calibration

Đặt từng trục hướng lên/xuống trọng lực theo hướng dẫn **+X, −X, +Y, −Y, +Z, −Z**. Dùng mặt phẳng chuẩn hoặc đồ gá, không cầm tay rung. Thu 10–30 giây mỗi tư thế, sau đó Calculate parameters.

Với mỗi trục:
- b_a = (a_positive + a_negative)/2
- scale = 2g/(a_positive − a_negative), g = 9.80665 m/s²
- a_corrected = scale × (a_raw − b_a)

Thuật toán sử dụng ma trận scale đường chéo. Không ước lượng cross-axis misalignment, gyro scale factor hay bù nhiệt độ. Hệ số được tính trong sensor frame; cần biến đổi sang base_link riêng.

## 4. Overlapping Allan deviation

Thu dữ liệu tĩnh dài hạn vào Live monitor với timestamp MCU và lấy mẫu đều. Đối với phân tích dài hạn, có thể cần logger ngoài và xử lý offline do giới hạn 1,100,000 mẫu trong ứng dụng.

Với chu kỳ dt, chọn cluster size m và tau = m × dt. Tạo trung bình trượt của các cụm m mẫu, lấy hiệu giữa các cụm cách nhau m mẫu. Tính căn bậc hai của nửa trung bình bình phương hiệu:

ADEV(tau) = sqrt( sum((avg[k+m] − avg[k])²) / (2×(N−2m+1)) ).

Studio áp dụng riêng cho X, Y, Z. Dữ liệu timestamp không đều, quá ngắn hoặc bị reset sẽ bị từ chối. Không tự động coi điểm cực tiểu trên đồ thị là bias instability đạt chuẩn nếu chưa có điều kiện thí nghiệm và mô hình nhiễu phù hợp.

## 5. Export & áp dụng

Chỉ Live Serial đã hoàn thành cả gyro và accelerometer mới xuất được header và JSON. Tải về imu_calibration.h, kiểm tra đơn vị/range và áp dụng trước biến đổi hệ tọa độ, sau unit conversion. Không sử dụng dữ liệu DEMO cho firmware.

## 6. Nghiệm thu đề xuất (chưa thực hiện)

- Kiểm tra đứng yên độc lập sau khi hiệu chỉnh, magnitude của gia tốc gần g.
- Quay IMU 90°, 180°, 360° với mốc góc độc lập để đánh giá sai số góc.
- Đo drift khi đứng yên 60 giây và lặp lại nhiều lần.
- Kiểm tra rung động khi lắp trên robot, nhiệt độ và tần suất lấy mẫu.
- Kết hợp wheel encoder và IMU trong EKF, để LiDAR localization bổ sung tham chiếu dài hạn.

BMI088 là IMU 6 trục. Hiệu chỉnh gyro bias không bảo đảm yaw tuyệt đối không trôi; cần tham chiếu độc lập.
