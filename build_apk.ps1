# 年度特刊 APK 构建脚本（不依赖 Gradle / Android Studio）
# 用法：在项目根目录运行  powershell -ExecutionPolicy Bypass -File .\build_apk.ps1
# 注意：aapt2 不认中文路径，所以先暂存到 E:\H.D.D\_apk_work_annual 再编译。
$ErrorActionPreference = 'Stop'

$Root      = Split-Path -Parent $MyInvocation.MyCommand.Path
$Src       = Join-Path $Root 'android'
$Work      = 'E:\H.D.D\_apk_work_annual'
$Sdk       = 'E:\H.D.D\_tools\android-sdk'
$Jdk       = 'E:\H.D.D\_tools\jdk17\jdk'
$Bt        = Join-Path $Sdk 'build-tools\34.0.0'
$AndroidJar= Join-Path $Sdk 'platforms\android-34\android.jar'
$OutApk    = Join-Path $Root '年度特刊-v1.2.apk'
$Ks        = Join-Path $Root 'keystore\annual-issue.jks'
$KsPass    = 'annualissue'
$Alias     = 'annual-issue'

$env:JAVA_HOME = $Jdk
$env:Path = (Join-Path $Jdk 'bin') + ';' + $env:Path
$javac     = Join-Path $Jdk 'bin\javac.exe'
$keytool   = Join-Path $Jdk 'bin\keytool.exe'
$jar       = Join-Path $Jdk 'bin\jar.exe'
$aapt2     = Join-Path $Bt 'aapt2.exe'
$d8        = Join-Path $Bt 'd8.bat'
$zipalign  = Join-Path $Bt 'zipalign.exe'
$apksigner = Join-Path $Bt 'apksigner.bat'

foreach ($p in @($javac, $keytool, $jar, $aapt2, $d8, $zipalign, $apksigner, $AndroidJar)) {
    if (-not (Test-Path -LiteralPath $p)) { throw "缺少构建工具：$p" }
}
if (-not (Test-Path -LiteralPath (Join-Path $Src 'AndroidManifest.xml'))) { throw "找不到 android 工程：$Src" }

function Invoke-Step([string]$Title, [scriptblock]$Body) {
    Write-Host ""
    Write-Host "== $Title" -ForegroundColor Cyan
    $global:LASTEXITCODE = 0
    & $Body
    if ($LASTEXITCODE -ne 0) { throw "$Title 失败（exit $LASTEXITCODE）" }
}

# 1. 暂存到纯英文工作目录（aapt2 不认中文路径）
Write-Host "== 暂存工程到 $Work" -ForegroundColor Cyan
if (Test-Path -LiteralPath $Work) {
    $resolved = (Resolve-Path -LiteralPath $Work).Path
    if ($resolved -ne 'E:\H.D.D\_apk_work_annual') { throw "工作目录路径不对：$resolved" }
    Remove-Item -LiteralPath $resolved -Recurse -Force
}
$Build   = Join-Path $Work 'build'
$gen     = Join-Path $Build 'gen'
$classes = Join-Path $Build 'classes'
$dex     = Join-Path $Build 'dex'
$assets  = Join-Path $Work 'assets'
New-Item -ItemType Directory -Force -Path $Build, $gen, $classes, $dex, $assets, (Join-Path $Work 'keystore') | Out-Null

$Manifest = Join-Path $Work 'AndroidManifest.xml'
$ResDir   = Join-Path $Work 'res'
$SrcDir   = Join-Path $Work 'src'
Copy-Item -LiteralPath (Join-Path $Src 'AndroidManifest.xml') -Destination $Manifest -Force
Copy-Item -LiteralPath (Join-Path $Src 'res') -Destination $ResDir -Recurse -Force
Copy-Item -LiteralPath (Join-Path $Src 'src') -Destination $SrcDir -Recurse -Force
Copy-Item -LiteralPath (Join-Path $Root 'index.html') -Destination (Join-Path $assets 'index.html') -Force

# 2. 编译资源
$resZip   = Join-Path $Build 'res.zip'
$unsigned = Join-Path $Build 'app-unsigned.apk'
$aligned  = Join-Path $Build 'app-aligned.apk'
$signed   = Join-Path $Build 'app-signed.apk'

Invoke-Step 'aapt2 compile' {
    & $aapt2 compile --dir $ResDir -o $resZip
}

# 3. 链接资源 + Manifest + assets -> 未签名 APK + R.java
Invoke-Step 'aapt2 link' {
    & $aapt2 link -o $unsigned -I $AndroidJar --manifest $Manifest -A $assets --java $gen --min-sdk-version 21 --target-sdk-version 34 --auto-add-overlay $resZip
}

# 4. 编译 Java
Invoke-Step 'javac' {
    $srcFiles = @(
        (Join-Path $gen 'com\cangxia\annualissue\R.java'),
        (Join-Path $SrcDir 'com\cangxia\annualissue\MainActivity.java')
    )
    & $javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -classpath $AndroidJar -d $classes @srcFiles
}

# 5. class -> dex
Invoke-Step 'd8' {
    $classFiles = Get-ChildItem -LiteralPath $classes -Recurse -Filter *.class | ForEach-Object { $_.FullName }
    & $d8 --release --lib $AndroidJar --min-api 21 --output $dex @classFiles
}
if (-not (Test-Path -LiteralPath (Join-Path $dex 'classes.dex'))) { throw 'd8 没产出 classes.dex' }

# 6. 把 classes.dex 塞进 APK（-M：不添加 MANIFEST.MF）
Invoke-Step 'jar update classes.dex' {
    & $jar uMf $unsigned -C $dex classes.dex
}

# 7. 4 字节对齐（必须在签名之前）
Invoke-Step 'zipalign' {
    & $zipalign -f -p 4 $unsigned $aligned
}

# 8. 签名密钥（在英文工作目录里生成/使用，再同步回项目目录）
$ksWork = Join-Path $Work 'keystore\signing.jks'
if (Test-Path -LiteralPath $Ks) {
    Copy-Item -LiteralPath $Ks -Destination $ksWork -Force
} else {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Ks) | Out-Null
    Invoke-Step '生成签名密钥' {
        & $keytool -genkeypair -v -keystore $ksWork -storetype PKCS12 -alias $Alias -keyalg RSA -keysize 2048 -validity 10000 -storepass $KsPass -keypass $KsPass -dname "CN=Annual Issue, OU=Personal, O=Cangxia, L=Zhanjiang, ST=Guangdong, C=CN"
    }
    Copy-Item -LiteralPath $ksWork -Destination $Ks -Force
    Write-Host "已保存签名密钥：$Ks（以后升级 APK 必须用它，别删）" -ForegroundColor Yellow
}

# 9. 签名 + 校验
Invoke-Step 'apksigner sign' {
    & $apksigner sign --ks $ksWork --ks-key-alias $Alias --ks-pass "pass:$KsPass" --key-pass "pass:$KsPass" --out $signed $aligned
}
Invoke-Step 'apksigner verify' {
    & $apksigner verify --verbose --print-certs $signed
}

Copy-Item -LiteralPath $signed -Destination $OutApk -Force
# 发布目录也放一份
$pub = Join-Path $Root '发布'
if (Test-Path -LiteralPath $pub) { Copy-Item -LiteralPath $signed -Destination (Join-Path $pub '年度特刊-v1.2.apk') -Force }

Write-Host ""
Write-Host "== 产物信息" -ForegroundColor Cyan
& $aapt2 dump badging $signed | Select-String -Pattern '^package:|^sdkVersion|^targetSdkVersion|^application-label:|^launchable-activity|^application-icon' | ForEach-Object { $_.Line }

$size = (Get-Item -LiteralPath $OutApk).Length
Write-Host ""
Write-Host ("OK -> {0}  ({1:N0} bytes / {2:N1} MB)" -f $OutApk, $size, ($size / 1MB)) -ForegroundColor Green
