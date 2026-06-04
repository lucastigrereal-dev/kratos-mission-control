Set-Location 'C:\Users\lucas\kratos-mission-control\backend'
$python = 'C:\Users\lucas\kratos-mission-control\backend\.venv\Scripts\python.exe'
if (-not (Test-Path $python)) {
    $python = 'C:\Users\lucas\kratos-mission-control\backend\.venv\Scripts\python.exe'
}
Start-Process -FilePath $python -ArgumentList '-m','uvicorn','app.main:app','--host','0.0.0.0','--port','5100','--log-level','warning' -WorkingDirectory 'C:\Users\lucas\kratos-mission-control\backend' -WindowStyle Hidden
Write-Host "Backend iniciado"
