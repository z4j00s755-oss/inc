# ============================================================
# 打包脚本: Spring Boot fat jar -> jpackage app-image (exe)
# 用法: powershell -ExecutionPolicy Bypass -File build-exe.ps1
# ============================================================
$ErrorActionPreference = "Stop"

$PROJECT_DIR = "c:\Users\aa\Desktop\sy6"
# 用于 Maven 编译 (含 jpackage.exe)
$JDK         = "C:\Program Files\Huawei\DevEco-Device-Tool\core\tool_openjdk_jre"
# 作为 --runtime-image (JBR, 完整 JRE; JavaFX 由 fat jar 内的依赖提供)
$JBR         = "C:\Program Files\JetBrains\IntelliJ IDEA 2026.1.3\jbr"
$MVN         = "C:\Program Files\JetBrains\IntelliJ IDEA 2026.1.3\plugins\maven\lib\maven3\bin\mvn.cmd"

$APP_NAME    = "HospitalApp"
$APP_VERSION = "1.0.0"
# 注意: Spring Boot fat jar 的 Main-Class 是 JarLauncher, 不是我们自己的启动类
# 我们自己的启动类 com.hospital.HospitalApplication 在 Start-Class 中, 由 JarLauncher 加载
$MAIN_CLASS  = "org.springframework.boot.loader.JarLauncher"
$OUTPUT_DIR  = "$PROJECT_DIR\dist"
$STAGE_DIR   = "$PROJECT_DIR\target\jpackage-input"

Set-Location $PROJECT_DIR

# ------------------------------------------------------------
# [1/4] Maven 打包 fat jar
# ------------------------------------------------------------
Write-Host "=== [1/4] Maven 打包 fat jar ===" -ForegroundColor Cyan
$env:JAVA_HOME = $JDK
$env:PATH = "$JDK\bin;$env:PATH"
& $MVN clean package -DskipTests

$FAT_JAR = Get-ChildItem -Path target -Filter "*.jar" |
    Where-Object { $_.Name -notmatch "original" -and $_.Name -match "hospital" } |
    Select-Object -First 1
if (-not $FAT_JAR) {
    $FAT_JAR = Get-ChildItem -Path target -Filter "*.jar" |
        Where-Object { $_.Name -notmatch "original" } | Select-Object -First 1
}
if (-not $FAT_JAR) {
    Write-Host "ERROR: fat jar not found" -ForegroundColor Red
    exit 1
}
Write-Host "Fat jar: $($FAT_JAR.FullName)"
Write-Host "Size: $([math]::Round($FAT_JAR.Length / 1MB, 2)) MB"

# ------------------------------------------------------------
# [2/4] 准备打包目录
# ------------------------------------------------------------
Write-Host "=== [2/4] 准备打包目录 ===" -ForegroundColor Cyan
# 先停止可能占用旧 exe 的进程, 否则 Remove-Item 会静默失败导致 jpackage 报错
Get-Process -Name $APP_NAME -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1
Remove-Item -Recurse -Force $OUTPUT_DIR -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $STAGE_DIR -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $STAGE_DIR | Out-Null
Copy-Item $FAT_JAR.FullName -Destination $STAGE_DIR

# ------------------------------------------------------------
# [3/4] jpackage 生成 exe (app-image)
#   注意1: 使用 --runtime-image 指向 JBR, 跳过 jlink
#         (Huawei JRE 缺少 jdk.management.jfr 模块, 无法 jlink)
#   注意2: --main-class 必须用 JarLauncher, 不能用我们的启动类
#         (Spring Boot fat jar 的 Main-Class 是 JarLauncher)
#   注意3: 不要加 --add-exports javafx.*, JBR 中没有 javafx 模块
#         (JavaFX 由 fat jar 内 BOOT-INF/lib/javafx-*.jar 提供, classpath 模式运行)
# ------------------------------------------------------------
Write-Host "=== [3/4] jpackage 生成 exe ===" -ForegroundColor Cyan
$env:JAVA_HOME = $JDK
$env:PATH = "$JDK\bin;$env:PATH"

$jpackageArgs = @(
    "--type", "app-image",
    "--name", $APP_NAME,
    "--input", $STAGE_DIR,
    "--main-jar", $FAT_JAR.Name,
    "--main-class", $MAIN_CLASS,
    "--dest", $OUTPUT_DIR,
    "--app-version", $APP_VERSION,
    "--vendor", "Hospital",
    "--runtime-image", $JBR,
    "--java-options", "-Dapp.headless=false"
)

& "$JDK\bin\jpackage.exe" @jpackageArgs
if ($LASTEXITCODE -ne 0) {
    Write-Host "jpackage failed with exit code $LASTEXITCODE" -ForegroundColor Red
    exit 1
}

# ------------------------------------------------------------
# [4/4] 输出结果
# ------------------------------------------------------------
Write-Host "=== [4/4] 完成 ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "===== 主 exe =====" -ForegroundColor Green
$mainExe = Get-ChildItem -Path "$OUTPUT_DIR\$APP_NAME" -Filter "$APP_NAME.exe" -ErrorAction SilentlyContinue
if ($mainExe) {
    Write-Host ("  " + $mainExe.FullName + "  (" + [math]::Round($mainExe.Length/1MB, 2) + " MB)") -ForegroundColor Yellow
}
Write-Host ""
Write-Host "===== 输出目录顶层 =====" -ForegroundColor Green
Get-ChildItem -Path "$OUTPUT_DIR\$APP_NAME" | ForEach-Object {
    $tag = if ($_.PSIsContainer) { "[DIR]" } else { "(" + [math]::Round($_.Length/1MB, 2) + " MB)" }
    Write-Host ("  " + $_.Name + "  " + $tag) -ForegroundColor Yellow
}
