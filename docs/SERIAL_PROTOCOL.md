# Serial protocol

## Transport

- USB virtual COM port or USB–UART bridge; STM32 UART configured for 8 data bits, no parity, 1 stop bit.
- Select the baud rate that matches firmware in Studio. Default selection: 115200 bit/s.
- ASCII text frames, one frame per line, LF or CRLF. No checksum or binary-frame decoder in this release.
- Do not share the COM port with a serial terminal or another application.
- Use a separate logger mode/port if the robot uses a binary command protocol.

## Frame layout

```text
t_ms,ax,ay,az,gx,gy,gz
```

The header is optional. Each field must be a finite number. Six-field frames without timestamp are also accepted, but the timestamp will be the host arrival time; such data cannot be used for the Allan calculation.

| Format selection | Acceleration | Angular velocity |
|---|---|---|
| SI | m/s² | rad/s |
| deg | m/s² | °/s, converted internally |
| Raw counts | Signed int16 | Signed int16 |

For raw counts, choose the accelerometer and gyroscope full-scale ranges configured on the actual BMI088. Conversion uses the nominal full-scale factor (range / 32768) and assumes the proper sensor configuration. Validate against the driver/datasheet configuration and independently measured reference.

## Engineering constraints

- Device time is in milliseconds and must be increasing for Allan analysis. Reset/wrap during recording invalidates that analysis. Start a new recording.
- Record at the actual acquisition time rather than the time at which the host parses a packet.
- At 8N1, each byte consumes roughly 10 line bits. An 80-byte CSV line at 100 Hz needs about 80 kbit/s before overhead. Measure actual throughput; choose higher baud or compact text if necessary.
- Avoid blocking the motor control loop; use a dedicated calibration firmware/logger or scheduled UART DMA/queue when integrating.
- Ensure values are uncalibrated before sending to Studio. Do not apply calibration twice.
- The raw format accepts signed integers only; use centered sensor values from the accelerometer and gyroscope data registers.

## CSV export

The downloadable acquisition CSV includes source (DEMO/LIVE_SERIAL), time, timestamp origin (MCU/HOST), 6 SI values, 6 input values, input format and ranges when configured.

Allan CSV contains source, signal selection, cluster time tau in seconds, and deviations for X/Y/Z. Demo CSVs retain their source label; never present them as measured hardware data.
