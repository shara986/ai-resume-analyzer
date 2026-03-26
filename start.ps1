Set-Location ai-engine
$port = $env:PORT
if (-not $port) { $port = 8000 }
uvicorn main:app --host 0.0.0.0 --port $port --workers 2
