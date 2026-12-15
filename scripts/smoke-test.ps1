# Usage (server running):
#   powershell -ExecutionPolicy Bypass -File .\scripts\smoke-test.ps1
#   powershell -ExecutionPolicy Bypass -File .\scripts\smoke-test.ps1 -Base https://your-api.onrender.com/api
# It creates two throw-away users (smoke.*@example.test). Run it against your dev
# database, or sparingly against production, and delete those users in Atlas afterwards.
param([string]$Base = "http://localhost:5000/api")

$script:failed = 0
$stamp = Get-Date -Format "yyyyMMddHHmmss"
$pw = "Test1234"
$pw2 = "Test5678"

function Call($Method, $Path, $Token, $Body) {
  $headers = @{}
  if ($Token) { $headers["Authorization"] = "Bearer $Token" }
  $params = @{ Method = $Method; Uri = "$Base$Path"; Headers = $headers; UseBasicParsing = $true }
  if ($null -ne $Body) {
    $params["ContentType"] = "application/json"
    $params["Body"] = ($Body | ConvertTo-Json -Depth 8)
  }
  try {
    $r = Invoke-WebRequest @params
    return @{ Status = [int]$r.StatusCode; Json = ($r.Content | ConvertFrom-Json) }
  } catch {
    $status = 0
    if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode }
    return @{ Status = $status; Json = $null }
  }
}

function Check($Name, $Ok) {
  if ($Ok) { Write-Host "PASS  $Name" -ForegroundColor Green }
  else { Write-Host "FAIL  $Name" -ForegroundColor Red; $script:failed++ }
}

# ---- setup -------------------------------------------------------------------
$h = Call GET "/health" $null $null
Check "health check is 200" ($h.Status -eq 200)

$a = Call POST "/auth/register" $null @{ name = "Smoke A"; email = "smoke.a.$stamp@example.test"; password = $pw }
$b = Call POST "/auth/register" $null @{ name = "Smoke B"; email = "smoke.b.$stamp@example.test"; password = $pw }
Check "register two users" ($a.Status -eq 201 -and $b.Status -eq 201)
if ($a.Status -ne 201 -or $b.Status -ne 201) { Write-Host "Cannot continue." -ForegroundColor Red; exit 1 }
$ta = $a.Json.token
$tb = $b.Json.token
$aid = $a.Json.user._id

# ---- authentication -------------------------------------------------------------
Check "no token -> 401" ((Call GET "/resumes" $null $null).Status -eq 401)
Check "garbage token -> 401" ((Call GET "/resumes" "not.a.token" $null).Status -eq 401)
$inj = Call POST "/auth/login" $null @{ email = @{ '$ne' = $null }; password = @{ '$ne' = $null } }
Check "NoSQL injection on login -> 400" ($inj.Status -eq 400)
Check "wrong password -> 401" ((Call POST "/auth/login" $null @{ email = "smoke.a.$stamp@example.test"; password = "Wrong1234" }).Status -eq 401)
Check "weak password rejected -> 400" ((Call POST "/auth/register" $null @{ name = "X Y"; email = "weak.$stamp@example.test"; password = "abc" }).Status -eq 400)

# ---- resume ownership ------------------------------------------------------------
$r = Call POST "/resumes" $ta @{ title = "A resume" }
$rid = $r.Json.resume._id
Check "A creates a resume" ($r.Status -eq 201 -and $rid)

Check "A can read it" ((Call GET "/resumes/$rid" $ta $null).Status -eq 200)
Check "B cannot read it (404)" ((Call GET "/resumes/$rid" $tb $null).Status -eq 404)
Check "B cannot edit it (404)" ((Call PUT "/resumes/$rid" $tb @{ title = "hacked" }).Status -eq 404)
Check "B cannot delete it (404)" ((Call DELETE "/resumes/$rid" $tb $null).Status -eq 404)
Check "B cannot duplicate it (404)" ((Call POST "/resumes/$rid/duplicate" $tb $null).Status -eq 404)
Check "B cannot download its PDF (404)" ((Call GET "/resumes/$rid/pdf" $tb $null).Status -eq 404)
Check "B cannot run ATS on it (404)" ((Call POST "/ats/analyze" $tb @{ resumeId = $rid }).Status -eq 404)
Check "B cannot run AI on it (404)" ((Call POST "/ai/summary" $tb @{ resumeId = $rid }).Status -eq 404)
Check "B's list does not include it" (-not ((Call GET "/resumes" $tb $null).Json.resumes | Where-Object { $_._id -eq $rid }))

# ---- input safety ----------------------------------------------------------------
$mass = Call PUT "/resumes/$rid" $ta @{ title = "Renamed"; user = "000000000000000000000000" }
Check "mass assignment of 'user' is ignored" ($mass.Status -eq 200 -and $mass.Json.resume.user -eq $aid)
Check "javascript: link rejected (400)" ((Call PUT "/resumes/$rid" $ta @{ personal = @{ links = @(@{ label = "x"; url = "javascript:alert(1)" }) } }).Status -eq 400)
Check "unknown template rejected (400)" ((Call PUT "/resumes/$rid" $ta @{ templateId = "hacked" }).Status -eq 400)
Check "invalid id rejected (400)" ((Call GET "/resumes/not-an-id" $ta $null).Status -eq 400)

# ---- cover letters -----------------------------------------------------------------
$c = Call POST "/cover-letters" $ta @{ title = "A letter" }
$cid = $c.Json.coverLetter._id
Check "A creates a cover letter" ($c.Status -eq 201 -and $cid)
Check "B cannot read it (404)" ((Call GET "/cover-letters/$cid" $tb $null).Status -eq 404)
Check "B cannot delete it (404)" ((Call DELETE "/cover-letters/$cid" $tb $null).Status -eq 404)
$cb = Call POST "/cover-letters" $tb @{ title = "B letter" }
$cbid = $cb.Json.coverLetter._id
Check "B cannot link A's resume to B's letter (404)" ((Call PUT "/cover-letters/$cbid" $tb @{ resumeId = $rid }).Status -eq 404)

# ---- token invalidation after a password change -----------------------------------------
Start-Sleep -Seconds 2   # tokens carry second-level timestamps
$pwChange = Call PUT "/users/password" $ta @{ currentPassword = $pw; newPassword = $pw2 }
Check "password change succeeds and returns a new token" ($pwChange.Status -eq 200 -and $pwChange.Json.token)
Check "old token is rejected after the change (401)" ((Call GET "/auth/me" $ta $null).Status -eq 401)
Check "new token works" ((Call GET "/auth/me" $pwChange.Json.token $null).Status -eq 200)
Check "old password no longer logs in (401)" ((Call POST "/auth/login" $null @{ email = "smoke.a.$stamp@example.test"; password = $pw }).Status -eq 401)

# ---- cleanup (users stay; delete them in Atlas if you like) --------------------------------
$newTa = $pwChange.Json.token
Call DELETE "/resumes/$rid" $newTa $null | Out-Null
Call DELETE "/cover-letters/$cid" $newTa $null | Out-Null
Call DELETE "/cover-letters/$cbid" $tb $null | Out-Null

Write-Host ""
if ($script:failed -eq 0) { Write-Host "All checks passed." -ForegroundColor Green; exit 0 }
Write-Host "$($script:failed) check(s) failed." -ForegroundColor Red
exit 1