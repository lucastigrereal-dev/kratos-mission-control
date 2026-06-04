Start-Sleep -Seconds 12
try {
    $r = Invoke-RestMethod 'http://127.0.0.1:5100/health' -TimeoutSec 5
    $r | ConvertTo-Json -Depth 3
    Write-Host "KRATOS :5100 ONLINE"
} catch {
    Write-Host "OFFLINE: $($_.Exception.Message)"
}
