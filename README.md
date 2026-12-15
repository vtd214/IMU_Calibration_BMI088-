# TIV IMU Calibration Studio

**Portable sensor-calibration workbench for STM32 and Bosch BMI088.**

TIV IMU Calibration Studio provides a browser-based workflow for acquiring, analyzing and calibrating six-axis IMU measurements before integration into a ROS 2 mobile robot. The portable Windows edition runs through a local PowerShell launcher and an existing Chromium-based browser; all measurement processing occurs locally.
## Application Preview

![TIV IMU Calibration Studio Dashboard](assets/screenshots/dashboard.png)

*Real-time six-axis IMU monitoring in demonstration mode.*
## Features

- Live six-axis IMU telemetry via Web Serial (STM32 USB–UART/VCP)
- Separate demo mode, real-device mode, session recording and CSV export
- Gyroscope zero-rate bias and sample noise estimation
- Six-position accelerometer bias and diagonal scale-factor calibration
- Overlapping Allan deviation analysis with timestamp interval validation
- C/C++ header and JSON calibration parameter export for real data only
- Offline operation, without Node.js or Python at runtime

## Quick start

1. Download the release ZIP and **extract all files** to one folder.
2. Double-click **`OPEN_TIV.cmd`** on Windows 10/11.
3. Keep the console window open while the app is running. If the browser does not open automatically, copy the printed local URL into Chrome or Edge.
4. Try **Demo** mode, or choose **Live Serial → Connect device** and select the correct COM port, baud rate and input format.
5. Export measurements and parameters before closing the app.

Alternatively, open `TIV_IMU_Calibration_Studio.html` in Chrome/Edge. If access to Web Serial is restricted for local HTML files, use the launcher instead.

No installation is required. The launcher uses Windows PowerShell and an existing Microsoft Edge or Google Chrome installation. Do not disable security policies or antivirus tools to run it.

## System architecture

```mermaid
flowchart LR
    IMU["BMI088 IMU"] -->|SPI| MCU["STM32 firmware"]
    MCU -->|USB UART / CSV| SERIAL["Web Serial"]
    SERIAL --> ACQ["Parser & acquisition"]
    DEMO["Synthetic demo"] --> ACQ
    ACQ --> LIVE["Live plots"]
    ACQ --> LOG["CSV recording"]
    ACQ --> CAL["Gyro / 6-position calibration"]
    LOG --> ADEV["Allan deviation"]
    CAL --> EXPORT["C/C++ & JSON export"]
    EXPORT -.->|After independent validation| MCU
    LAUNCHER["Windows .cmd launcher"] -->|Loopback HTTP| UI["Browser application"]
    UI --- ACQ
```

## Source layout

```text
TIV_IMU_Calibration_Studio/
├── OPEN_TIV.cmd                         # Windows launcher (no EXE)
├── TIV_IMU_Calibration_Studio.html       # Generated portable app
├── src/
│   ├── index.html                       # Interface structure
│   ├── style.css                        # Dark technical UI
│   ├── app.js                           # Serial, capture, plotting, exports
│   └── math.js                          # Parser, calibration, Allan math
├── tools/
│   └── build.mjs                        # Deterministic single-HTML build
├── firmware/stm32/
│   ├── imu_ascii_logger.c
│   ├── imu_ascii_logger.h
│   └── README.md                        # Optional integration example
├── tests/
│   ├── calibration.test.js
│   ├── session.test.js
│   └── logger_test.c
├── docs/
│   ├── ARCHITECTURE.md
│   ├── SERIAL_PROTOCOL.md
│   ├── CALIBRATION_GUIDE.md
│   ├── VALIDATION.md
│   └── GITHUB_GUIDE.md
├── .github/workflows/ci.yml
├── package.json
├── CHANGELOG.md
└── README.md
```

## Firmware data contract

Send one ASCII CSV line per sample from STM32:

```csv
t_ms,ax,ay,az,gx,gy,gz
0,0.023,-0.018,9.812,0.001,-0.002,0.003
10,0.022,-0.019,9.810,0.001,-0.001,0.003
```

These are illustrative, not measured data. The default format is acceleration in m/s² and angular velocity in rad/s, before calibration. Other formats include degrees/s and signed raw counts with configurable full-scale ranges. Use a newline separator and match the configured UART baud rate (8N1). The optional C formatter is hardware-independent; it does not include a BMI088 SPI driver or replace your existing AMR firmware.

See [serial protocol](docs/SERIAL_PROTOCOL.md) and [firmware integration](firmware/stm32/README.md).

## Development

Node.js 18+ is needed only for development and tests. No npm dependencies are required.

```bash
npm run build
npm run check
npm test
```

Edit the files in `src/`, then rebuild and commit the generated HTML together with the source. The GitHub Actions workflow checks build consistency, JavaScript tests and the C formatter host test.

## Documentation

- [Software architecture](docs/ARCHITECTURE.md)
- [Serial protocol and dataset contract](docs/SERIAL_PROTOCOL.md)
- [IMU calibration procedure (Vietnamese)](docs/CALIBRATION_GUIDE.md)
- [Validation and known limitations](docs/VALIDATION.md)
- [GitHub publication and release guide (Vietnamese)](docs/GITHUB_GUIDE.md)

## Validation status

- The original portable launcher and generated HTML are unchanged from the version the project operator reported opening successfully on Windows.
- The source build reproduces the portable HTML byte-for-byte.
- 12 automated JavaScript tests passed in the development environment.
- C CSV formatter passed host-side tests.
- Live STM32/BMI088 communication, actual calibration accuracy, temperature effects and on-robot integration have not yet been experimentally validated.

## Roadmap

- Collect and document real BMI088 datasets.
- Verify measured ODR, serial throughput and timestamps on the target STM32.
- Validate calibration independently, then characterize bias stability and temperature drift.
- Apply frame alignment and integrate calibrated IMU and wheel odometry with ROS 2 EKF.

## License

A redistribution license has not been selected by the project owner. Choose and add a license before granting third parties reuse rights. The repository package itself is ready for publication, but no open-source license is implied.
