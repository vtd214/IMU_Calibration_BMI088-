# STM32 optional ASCII logger

The files in this directory are a hardware-independent formatting module, not a complete STM32CubeIDE project and not a BMI088 driver. Integrate them with the BMI088 implementation already used by your robot or calibration board.

1. Copy imu_ascii_logger.c and imu_ascii_logger.h into your STM32 project.
2. Read the accelerometer and gyroscope using your existing driver.
3. Convert them to m/s² and rad/s, without applying calibration or filtering.
4. Sample the acquisition timestamp.
5. Format and send a frame when the UART is available.

Example integration (illustrative; match your actual UART handle and sensor acquisition code):

```c
#include "imu_ascii_logger.h"

/* accel_ms2 and gyro_rads are provided by your BMI088 driver.
 * acquired_ms is the timestamp taken when the data was acquired.
 */
char tx[128];
int count = tiv_imu_format_csv(tx, sizeof(tx), acquired_ms,
                              accel_ms2, gyro_rads);
if (count > 0) {
    /* Example only: use DMA or a nonblocking queue if required by your
       real-time control loop. Don't transmit from a timing-critical ISR. */
    HAL_UART_Transmit(&huart2, (uint8_t *)tx, (uint16_t)count, 20);
}
```

Use UART 8N1 with matching baud rate. Enable printf float support in your embedded toolchain if required (e.g. newlib-nano float formatting), and confirm the output against the serial protocol document.

The C formatter was compiled and tested on a host compiler. It has not been flashed or verified on STM32F401CCU6. Do not copy the UART handle or pins blindly; match your specific STM32 wiring and firmware. An equivalent ASCII logger can be used with a separate calibration board.
