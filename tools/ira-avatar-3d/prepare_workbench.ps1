$ErrorActionPreference = 'Stop'

$root = 'E:\KOMAROVA_CORE\AI\Ira_Komarova_Workbench'
$base = 'https://raw.githubusercontent.com/alexsandrkomarov1-wq/-ArtBukaBot-/main/'

$dirs = @(
    "$root\models",
    "$root\tools",
    "$root\references"
)
New-Item -ItemType Directory -Force -Path $dirs | Out-Null

$files = @(
    @{ Url = 'assets/models/ira/ira-avatar.glb'; Path = "$root\models\Ira_Komarova.glb" },
    @{ Url = 'assets/models/ira/ira-avatar.json'; Path = "$root\models\Ira_Komarova.json" },
    @{ Url = 'tools/ira-avatar-3d/build_ira_avatar.py'; Path = "$root\tools\build_ira_avatar.py" },
    @{ Url = '22.jpg'; Path = "$root\references\22.jpg" },
    @{ Url = '3.jpg'; Path = "$root\references\3.jpg" },
    @{ Url = '4.jpg'; Path = "$root\references\4.jpg" },
    @{ Url = '5.jpg'; Path = "$root\references\5.jpg" },
    @{ Url = '6.jpg'; Path = "$root\references\6.jpg" },
    @{ Url = '10.jpg'; Path = "$root\references\10.jpg" },
    @{ Url = '18.jpg'; Path = "$root\references\18.jpg" }
)

foreach ($file in $files) {
    Write-Host "Загрузка $($file.Url)"
    Invoke-WebRequest -Uri ($base + $file.Url) -OutFile $file.Path
    if (!(Test-Path $file.Path) -or (Get-Item $file.Path).Length -lt 100) {
        throw "Файл не прошёл проверку размера: $($file.Path)"
    }
}

$builder = "$root\tools\build_ira_avatar.py"
$env:IRA_AVATAR_OUT = "$root\models\Ira_Komarova.glb"
$env:IRA_AVATAR_BLEND_OUT = "$root\models\Ira_Komarova.blend"

$blender = Get-Command blender -ErrorAction SilentlyContinue
if ($blender) {
    Write-Host 'Blender найден. Собираю редактируемую сцену и GLB...'
    & $blender.Source --background --python $builder
    if ($LASTEXITCODE -ne 0) {
        throw "Blender завершился с кодом $LASTEXITCODE"
    }
    if (!(Test-Path $env:IRA_AVATAR_BLEND_OUT)) {
        throw 'Blender не создал Ira_Komarova.blend'
    }
} else {
    Write-Warning 'Blender не найден в PATH. Существующий GLB и исходники скачаны; .blend пока не создан.'
}

Get-ChildItem $root -Recurse -File |
    Select-Object FullName, Length |
    Format-Table -AutoSize

Write-Host "Рабочая папка: $root"
