#include "imu_ascii_logger.h"
#include <stdio.h>
#include <inttypes.h>
#include <math.h>

int tiv_imu_format_csv(char *dst, size_t capacity, uint32_t timestamp_ms,
                       const float accel_ms2[3], const float gyro_rads[3])
{
    if (!dst || !capacity || !accel_ms2 || !gyro_rads) return -1;
    for (int i = 0; i < 3; ++i)
        if (!isfinite(accel_ms2[i]) || !isfinite(gyro_rads[i])) return -1;

    int n = snprintf(dst, capacity,
                    "%" PRIu32 ",%.5f,%.5f,%.5f,%.6f,%.6f,%.6f\r\n",
                    timestamp_ms, (double)accel_ms2[0],
                    (double)accel_ms2[1], (double)accel_ms2[2],
                    (double)gyro_rads[0], (double)gyro_rads[1],
                    (double)gyro_rads[2]);
    return (n >= 0 && (size_t)n < capacity) ? n : -1;
}
