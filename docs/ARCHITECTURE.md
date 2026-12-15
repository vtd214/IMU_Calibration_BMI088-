# Software architecture

## System boundary

The Studio is an offline browser application running on a host PC, separate from the AMR control loop. The MCU acquires BMI088 measurements and transmits ASCII telemetry. The Studio neither commands motors nor automatically flashes firmware.

```mermaid
flowchart TB
    subgraph MCU["STM32 / Embedded layer"]
        B["BMI088 SPI driver (existing / external)"] --> A["Uncalibrated samples + acquisition timestamp"]
        A --> F["Optional CSV formatter"]
        F --> U["UART / USB bridge"]
    end
    subgraph HOST["PC / Application layer"]
        C["OPEN_TIV.cmd"] --> H["Loopback HTTP server"]
        H --> W["Chrome / Edge app window"]
        U --> S["Web Serial reader"]
        D["Demo generator"] --> P["Session data model"]
        S --> M["Frame parser + unit conversion"]
        M --> P
        P --> G["Rolling 650-sample display"]
        P --> R["Recording buffer"]
        P --> K["Static capture / six positions"]
        K --> CAL["Bias & scale computation"]
        R --> AV["Overlapping Allan deviation"]
        R --> CSV["Measurement CSV"]
        CAL --> E["Real-session export gate"]
        E --> FH["C/C++ header or JSON"]
    end
```

## Layer responsibilities

| Layer | Implementation | Purpose |
|---|---|---|
| Embedded acquisition | Existing BMI088 driver (not included) | Read accelerometer and gyroscope. |
| Optional firmware formatting | `firmware/stm32/imu_ascii_logger.*` | Safely format text lines in SI units. |
| Desktop launcher | `OPEN_TIV.cmd` | Use Windows PowerShell to serve one HTML artifact on 127.0.0.1 and launch Edge/Chrome app mode. |
| UI | `src/index.html`, `src/style.css` | Monitor, capture workflow, status, analysis and export. |
| Acquisition and state | `src/app.js` | Web Serial lifecycle, line buffering, Demo generator, recording, capture state, graph rendering and downloads. |
| Algorithm core | `src/math.js` | Parse frames, convert units, calculate statistics, six-position factors and overlapping ADEV. |
| Build | `tools/build.mjs` | Inline assets and create the portable HTML deterministically. |
| Validation | `tests/`, CI workflow | Numerical tests, session isolation, formatter and package checks. |

## Runtime sequence

```mermaid
sequenceDiagram
    actor User
    participant Launcher as OPEN_TIV.cmd
    participant Browser as Chrome / Edge
    participant STM32
    User->>Launcher: Double-click
    Launcher->>Launcher: Bind to 127.0.0.1:random-port
    Launcher->>Browser: Open application window
    Browser->>Launcher: GET /
    Launcher-->>Browser: Embedded HTML
    User->>Browser: Choose Live Serial and COM port
    Browser->>STM32: Open serial port
    loop Acquisition
        STM32-->>Browser: Timestamped six-axis CSV
        Browser->>Browser: Parse, convert, plot, optionally record
    end
    User->>Browser: Capture, analyze, export
    Browser-->>User: CSV / C header / JSON
```

## Data provenance and storage

- Demo mode produces synthetic data with simulated timestamps and orientation.
- Live mode accepts only Serial frames. Switching mode discards session samples/results after confirmation if needed.
- The rolling plot maintains the latest 650 samples; separate recording is limited to 1,100,000 samples in browser memory.
- Calibration capture buffers are temporary. The generated firmware header is disabled in Demo mode and requires Gyro and Accelerometer results in the current live session.
- No data upload, cloud database, serial proxy or local telemetry persistence is implemented. Download data before closing/reloading or changing source.
- The launcher opens a loopback-only HTTP listener and serves static HTML. Stop the console when finished. Do not change it to listen on all network interfaces.
- Build tooling is not required by the end user.

## Integration with TIV AMR

The Studio is an engineering tool supporting the sensing/state-estimation layer, not a runtime navigation component. After validation, integrate the calibrated measurements in the existing firmware, perform sensor-to-robot frame alignment, configure covariance, publish IMU in ROS 2 and evaluate EKF with wheel odometry. This repository does not claim those steps are already implemented.
