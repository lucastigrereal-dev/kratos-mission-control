$ports = netstat -ano | Select-String ':5100 '
Write-Host "Porta 5100:"
$ports | ForEach-Object { Write-Host $_ }
Write-Host "---"
try {
    $r = Invoke-RestMethod 'http://127.0.0.1:5100/omnis/status' -TimeoutSec 8
    Write-Host "RESPONSE:"
    Write-Host ($r | ConvertTo-Json -Depth 2)
    Write-Host "KRATOS :5100 ONLINE TRUE"
} catch {
    Write-Host "ERRO: $($_.Exception.Message)"
    Write-Host "KRATOS :5100 ONLINE FALSE"
}
