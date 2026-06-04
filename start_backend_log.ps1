Set-Location 'C:\Users\lucas\kratos-mission-control\backend'
$python = 'C:\Users\lucas\kratos-mission-control\backend\.venv\Scripts\python.exe'
& $python -m uvicorn app.main:app --host 0.0.0.0 --port 5100 --log-level info 2>&1 | Out-File 'C:\Users\lucas\kratos-mission-control\logs\backend.log' -Encoding utf8
