Write-Host "Starting MediMantra Application..." -ForegroundColor Green

# Kill existing Node processes
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# Set memory limits
$env:NODE_OPTIONS="--max-old-space-size=4096"

# Setup API
Write-Host "Setting up API..." -ForegroundColor Cyan
cd "packages\api"

# Create .env file
"JWT_SECRET=dev-secret" | Out-File -FilePath .env -Encoding utf8
"JWT_EXPIRES_IN=7d" | Add-Content -Path .env -Encoding utf8
"DATABASE_URL=file:../db/dev.db" | Add-Content -Path .env -Encoding utf8

Write-Host "API .env created" -ForegroundColor Green

# Start API
Write-Host "Starting API server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'packages\api'; `$env:NODE_OPTIONS='--max-old-space-size=4096'; pnpm run start:dev"

# Wait
Start-Sleep -Seconds 10

# Setup Frontend
Write-Host "Setting up Frontend..." -ForegroundColor Cyan
cd "..\..\apps\web-frontend"

# Start Frontend
Write-Host "Starting Frontend server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'apps\web-frontend'; `$env:NEXT_PUBLIC_API_URL='http://localhost:3001/api/v1'; `$env:NODE_OPTIONS='--max-old-space-size=4096'; pnpm dev"

Write-Host "Both servers starting..." -ForegroundColor Green
Write-Host "API: http://localhost:3001" -ForegroundColor Blue
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Blue

# Test API
Write-Host "Testing API..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

try {
    # Register user
    $registerBody = '{"email":"test@example.com","password":"password123","firstName":"Test","lastName":"User","role":"DOCTOR"}'
    Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/v1/auth/register" -ContentType "application/json" -Body $registerBody
    Write-Host "✓ User registered" -ForegroundColor Green
    
    # Login
    $loginBody = '{"email":"test@example.com","password":"password123"}'
    $loginResponse = Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/v1/auth/login" -ContentType "application/json" -Body $loginBody
    $token = $loginResponse.token
    Write-Host "✓ Login successful" -ForegroundColor Green
    
    # Test /auth/me
    $meResponse = Invoke-RestMethod -Method Get -Uri "http://localhost:3001/api/v1/auth/me" -Headers @{ Authorization = "Bearer $token" }
    Write-Host "✓ Auth flow working" -ForegroundColor Green
    
    Write-Host "✓ All tests passed!" -ForegroundColor Green
}
catch {
    Write-Host "❌ API test failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Setup Complete!" -ForegroundColor Green
Write-Host "Open http://localhost:3000 in your browser" -ForegroundColor Blue