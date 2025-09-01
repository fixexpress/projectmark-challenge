# Teste simples da API
Write-Host "🧪 TESTANDO API DYNAMIC KNOWLEDGE BASE" -ForegroundColor Green

# Teste de saúde
Write-Host "`n1. Testando endpoint de saúde..." -ForegroundColor Blue
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method GET
    if ($response.status -eq "OK") {
        Write-Host "✅ API funcionando!" -ForegroundColor Green
        Write-Host "   Endpoints disponíveis: $($response.endpoints.Count)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Registro de usuário
Write-Host "`n2. Registrando usuário..." -ForegroundColor Blue
$userData = @{
    name = "User Test"
    email = "test@demo.com"
    password = "123456"
    role = "Editor"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method POST -Body $userData -ContentType "application/json"
    Write-Host "✅ Usuário registrado!" -ForegroundColor Green
    $token = $registerResponse.token
} catch {
    Write-Host "❌ Erro no registro: $($_.Exception.Message)" -ForegroundColor Red
}

# Login
Write-Host "`n3. Fazendo login..." -ForegroundColor Blue
$loginData = @{
    email = "test@demo.com"
    password = "123456"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    Write-Host "✅ Login realizado!" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro no login: $($_.Exception.Message)" -ForegroundColor Red
}

# Criar tópico
Write-Host "`n4. Criando tópico..." -ForegroundColor Blue
$topicData = @{
    name = "Programação"
    content = "Conceitos de programação"
} | ConvertTo-Json

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $topicResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/topics" -Method POST -Body $topicData -Headers $headers
    Write-Host "✅ Tópico criado!" -ForegroundColor Green
    $topicId = $topicResponse.id
} catch {
    Write-Host "❌ Erro ao criar tópico: $($_.Exception.Message)" -ForegroundColor Red
}

# Buscar tópicos
Write-Host "`n5. Buscando tópicos..." -ForegroundColor Blue
try {
    $topics = Invoke-RestMethod -Uri "http://localhost:3000/api/topics" -Method GET -Headers $headers
    Write-Host "✅ Encontrados $($topics.Count) tópicos!" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro na busca: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 TESTES CONCLUÍDOS!" -ForegroundColor Yellow
