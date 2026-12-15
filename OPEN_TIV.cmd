@echo off
setlocal
title TIV IMU Calibration Studio - Local launcher
pushd "%~dp0"
if not exist "TIV_IMU_Calibration_Studio.html" (
  echo ERROR: HTML file missing. Extract ALL files from the ZIP into one folder.
  pause
  exit /b 1
)
echo Starting TIV IMU Calibration Studio ...
echo Keep this window open while using the app. Press Ctrl+C to stop.
powershell.exe -NoLogo -NoProfile -Command "$ErrorActionPreference='Stop'; $body=[IO.File]::ReadAllBytes((Join-Path (Get-Location) 'TIV_IMU_Calibration_Studio.html')); $listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0); $listener.Start(); try { $url='http://127.0.0.1:'+([Net.IPEndPoint]$listener.LocalEndpoint).Port+'/'; Write-Host ('App address: '+$url); $paths=@((Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),(Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),(Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),(Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),(Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe')); $browser=$paths | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1; if ($browser) { Start-Process -FilePath $browser -ArgumentList ('--app='+$url) } else { Write-Host 'Open the above address in Chrome or Edge.'; Start-Process $url }; while ($true) { $client=$listener.AcceptTcpClient(); try { $client.ReceiveTimeout=3000; $client.SendTimeout=3000; $stream=$client.GetStream(); $reader=[IO.StreamReader]::new($stream); $request=$reader.ReadLine(); if ($request -like 'GET / HTTP/*' -or $request -like 'GET /index.html HTTP/*') { $header='HTTP/1.1 200 OK'+[char]13+[char]10+'Content-Type: text/html; charset=utf-8'+[char]13+[char]10+'Cache-Control: no-store'+[char]13+[char]10+'Content-Length: '+$body.Length+[char]13+[char]10+'Connection: close'+[char]13+[char]10+[char]13+[char]10; $bytes=[Text.Encoding]::ASCII.GetBytes($header); $stream.Write($bytes,0,$bytes.Length); $stream.Write($body,0,$body.Length) } else { $header='HTTP/1.1 404 Not Found'+[char]13+[char]10+'Content-Length: 0'+[char]13+[char]10+'Connection: close'+[char]13+[char]10+[char]13+[char]10; $bytes=[Text.Encoding]::ASCII.GetBytes($header); $stream.Write($bytes,0,$bytes.Length) }; $stream.Flush() } catch { Write-Host ('Connection ended: '+$_.Exception.Message) } finally { $client.Close() } } } finally { $listener.Stop() }"
if errorlevel 1 (
  echo ERROR: Launcher failed. Open the HTML directly with Chrome or Edge.
  pause
)
popd
endlocal
