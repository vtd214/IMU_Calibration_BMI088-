#ifndef TIV_IMU_ASCII_LOGGER_H
#define TIV_IMU_ASCII_LOGGER_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* Formats one SI measurement, BEFORE calibration or filtering.
 * Returns byte count excluding the trailing NUL, or -1 on error/truncation.
 * Timestamp must be MCU acquisition time in milliseconds.
 * Accel: m/s². Gyro: rad/s. Caller owns UART transmission.
 */
int tiv_imu_format_csv(char *dst, size_t capacity, uint32_t timestamp_ms,
                       const float accel_ms2[3], const float gyro_rads[3]);

#ifdef __cplusplus
}
#endif
#endif
