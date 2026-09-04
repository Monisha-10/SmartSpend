$base='http://localhost:5000/api'
function POST($path,$body){ 
  if ($global:token) { Invoke-RestMethod -Method Post -Uri ($base+$path) -Headers @{ Authorization = 'Bearer '+$global:token } -ContentType 'application/json' -Body ($body | ConvertTo-Json) }
  else { Invoke-RestMethod -Method Post -Uri ($base+$path) -ContentType 'application/json' -Body ($body | ConvertTo-Json) }
}
function GET($path){ Invoke-RestMethod -Method Get -Uri ($base+$path) -Headers @{ Authorization = 'Bearer '+$global:token } }
function PUT($path,$body){ Invoke-RestMethod -Method Put -Uri ($base+$path) -Headers @{ Authorization = 'Bearer '+$global:token } -ContentType 'application/json' -Body ($body | ConvertTo-Json) }
function DELETE($path){ Invoke-RestMethod -Method Delete -Uri ($base+$path) -Headers @{ Authorization = 'Bearer '+$global:token } }

try {
  $email = "testuser_$(Get-Random)@example.com"
  $reg = POST '/auth/register' @{ name='testuser'; email=$email; password='Password1!'; confirmPassword='Password1!' }
  Write-Output "Registered: $($reg.message)"

  $login = POST '/auth/login' @{ email=$email; password='Password1!' }
  $global:token = $login.token
  Write-Output "Logged in, token length: $($global:token.Length)"

  Write-Output '--- Dashboard ---'
  $dash = GET '/dashboard'
  $dash | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Add Income ---'
  $inc = POST '/income' @{ amount=5000; source='Salary'; date=(Get-Date).ToString('s'); description='Test income' }
  $inc | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Get Income ---'
  $incs = GET '/income'
  $incs | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Update Income ---'
  $incId = $inc._id
  $updated = PUT ("/income/"+$incId) @{ amount=5500 }
  $updated | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Delete Income ---'
  $del = DELETE ("/income/"+$incId)
  $del | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Add Expense ---'
  $exp = POST '/expenses' @{ amount=150; category='Food'; date=(Get-Date).ToString('s'); description='Lunch' }
  $exp | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Get Expenses ---'
  $exps = GET '/expenses'
  $exps | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Update Expense ---'
  $expId = $exp._id
  $upe = PUT ("/expenses/"+$expId) @{ amount=200 }
  $upe | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Delete Expense ---'
  $delE = DELETE ("/expenses/"+$expId)
  $delE | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Budget ---'
  $bud = POST '/budgets' @{ totalBudget=20000; categoryBudgets=@{ Food=5000; Travel=3000 } }
  $bud | ConvertTo-Json -Depth 3 | Write-Output
  $getBud = GET '/budgets'
  $getBud | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Recurring ---'
  $rec = POST '/recurring' @{ name='Gym'; amount=1000; category='Health'; nextDueDate=(Get-Date).ToString('s'); frequency='monthly' }
  $rec | ConvertTo-Json -Depth 3 | Write-Output
  $getRec = GET '/recurring'
  $getRec | ConvertTo-Json -Depth 3 | Write-Output
  $recId = $rec._id
  $updRec = PUT ("/recurring/"+$recId) @{ amount=1200 }
  $updRec | ConvertTo-Json -Depth 3 | Write-Output
  $delRec = DELETE ("/recurring/"+$recId)
  $delRec | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Goals ---'
  $goal = POST '/goals' @{ name='Trip'; targetAmount=10000; currentAmount=1000; targetDate=(Get-Date).AddMonths(6).ToString('s') }
  $goal | ConvertTo-Json -Depth 3 | Write-Output
  $getGoals = GET '/goals'
  $getGoals | ConvertTo-Json -Depth 3 | Write-Output
  $gId = $goal._id
  $updG = PUT ("/goals/"+$gId) @{ currentAmount=1500 }
  $updG | ConvertTo-Json -Depth 3 | Write-Output
  $delG = DELETE ("/goals/"+$gId)
  $delG | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output '--- Analysis ---'
  $an = GET '/analysis'
  $an | ConvertTo-Json -Depth 3 | Write-Output

  Write-Output 'ALL TESTS COMPLETED'
} catch {
  Write-Error $_.Exception.Message
  if ($global:token) { Write-Output "Token present length: $($global:token.Length)" }
}
