#include "imu_ascii_logger.h"
#include <assert.h>
#include <math.h>
#include <string.h>
#include <stdio.h>
int main(void)
{
    char line[128];
    float accel[3] = {0.0f, 0.0f, 9.81f};
    float gyro[3] = {0.0f, 0.0f, -0.01f};
    int n = tiv_imu_format_csv(line, sizeof line, 10, accel, gyro);
    assert(n > 0 && (size_t)n == strlen(line));
    assert(strcmp(line, "10,0.00000,0.00000,9.81000,0.000000,0.000000,-0.010000\r\n") == 0);
    assert(tiv_imu_format_csv(line, 4, 10, accel, gyro) == -1);
    assert(tiv_imu_format_csv(NULL, sizeof line, 10, accel, gyro) == -1);
    gyro[0] = NAN;
    assert(tiv_imu_format_csv(line, sizeof line, 10, accel, gyro) == -1);
    puts("STM32 CSV formatter host tests passed.");
    return 0;
}
