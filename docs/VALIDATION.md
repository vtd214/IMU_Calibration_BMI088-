# Verification and validation

## Completed checks

| Check | Method | Result |
|---|---|---|
| Build reproducibility | node tools/build.mjs --check + byte comparison | Pass |
| Serial parser and unit conversion | Node unit tests | Pass |
| Bias and standard deviation math | Synthetic known values | Pass |
| Six-position scale and bias | Synthetic known values | Pass |
| Overlapping ADEV | Constant and alternating signals | Pass |
| Invalid timestamp / malformed input | Negative tests | Pass |
| Demo capture and export lock | Mock DOM session integration test | Pass |
| Source isolation | Mock DOM session test | Pass |
| CSV formatter | Host C compiler, valid and invalid inputs | Pass |
| Windows launcher launch | Project operator confirmed opening recovery edition | Reported working on user's PC |

The checks comprise 12 automated JS tests and one C test executable (multiple assertions). The repository package keeps both the launcher and generated app byte-for-byte identical to the user-confirmed recovery edition.

The CI file is included for future GitHub execution; this package was validated with local commands, not by a completed GitHub Actions run.

## Not yet experimentally validated

- Real Web Serial COM connection, actual packet rate / drop count on STM32.
- Correct BMI088 full-scale configuration, SPI register reads and timestamp.
- Physical bias, scale factor, cross-axis effects and orientation errors.
- Independent calibrated-vs-uncalibrated comparison using real reference fixtures.
- Long-term temperature drift and noise model extraction.
- ROS 2 publication and EKF integration on TIV robot.

## Reproduction

```bash
npm run check
npm test
node --check src/app.js
gcc -Wall -Wextra -Werror -std=c99 -I firmware/stm32 tests/logger_test.c firmware/stm32/imu_ascii_logger.c -o logger_test
./logger_test
```

## Known limitations and operational notes

- RAM-only recording; save results before changing mode or closing.
- Maximum recording length is 1.1 million samples (about 3.06 h at nominal 100 Hz).
- The Allan implementation assumes approximately uniform acquisition intervals and does not estimate noise coefficients automatically.
- Six-position calibration models independent axis bias and scale only; angular scale, cross-axis parameters, gravity compensation, body-frame rotation and temperature compensation are not included.
- Launching requires Windows PowerShell and an installed compatible browser. A local HTML page alone may be restricted from Serial access, so loopback mode is recommended.
- The optional firmware formatter is a reference module tested on host C; it has not been compiled into the target STM32 project.
- No signed installer or native Windows executable is provided in this recovery edition.
