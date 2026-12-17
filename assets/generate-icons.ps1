# ENC Travel - Icon & Splash generator
# Generates placeholder brand assets (navy #0B1F3A + gold #C9A227) for Android and iOS.
# Requires Windows PowerShell 5.1+ with System.Drawing (built-in). No npm deps needed.
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File assets\generate-icons.ps1
#
# Outputs:
#   assets/icon-source.png       1024x1024  master icon (also used for iOS AppIcon)
#   assets/splash-source.png     2732x2732  master splash
#   android/app/src/main/res/mipmap-*/ic_launcher*.png
#   android/app/src/main/res/drawable*/splash.png
#   ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png
#   ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732*.png
#
# NOTE: These are PLACEHOLDERS. Replace with real brand artwork before store submission.

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$Navy  = [System.Drawing.Color]::FromArgb(255, 11, 31, 58)   # #0B1F3A
$Gold  = [System.Drawing.Color]::FromArgb(255, 201, 162, 39) # #C9A227
$White = [System.Drawing.Color]::FromArgb(255, 255, 255, 255)

$Root = Split-Path -Parent $PSScriptRoot

function New-Canvas([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    return @($bmp, $g)
}

function Save-And-Dispose($bmp, $g, [string]$path) {
    $dir = Split-Path -Parent $path
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bmp.Dispose()
    Write-Output "  wrote $path"
}

# Draws "ENC" wordmark centered. $safeScale shrinks the draw area (adaptive-icon safe zone).
function Draw-ENC($g, [int]$size, [double]$safeScale, [bool]$round) {
    $margin = $size * (1.0 - $safeScale) / 2.0
    $inner = $size * $safeScale

    # Background
    $bgBrush = New-Object System.Drawing.SolidBrush($Navy)
    if ($round) {
        $g.FillEllipse($bgBrush, 0, 0, $size, $size)
    } else {
        $g.FillRectangle($bgBrush, 0, 0, $size, $size)
    }
    $bgBrush.Dispose()

    # Gold ring
    $ringPen = New-Object System.Drawing.Pen($Gold, [Math]::Max(2, $size * 0.02))
    $ringInset = $size * 0.04
    if ($round) {
        $g.DrawEllipse($ringPen, $ringInset, $ringInset, $size - 2 * $ringInset, $size - 2 * $ringInset)
    } else {
        $g.DrawRectangle($ringPen, $ringInset, $ringInset, $size - 2 * $ringInset, $size - 2 * $ringInset)
    }
    $ringPen.Dispose()

    # "ENC" text
    $fontSize = $inner * 0.30
    $font = New-Object System.Drawing.Font('Segoe UI', $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $textBrush = New-Object System.Drawing.SolidBrush($Gold)
    $fmt = New-Object System.Drawing.StringFormat
    $fmt.Alignment = [System.Drawing.StringAlignment]::Center
    $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
    $rect = New-Object System.Drawing.RectangleF($margin, $margin, $inner, $inner)
    $g.DrawString('ENC', $font, $textBrush, $rect, $fmt)
    $textBrush.Dispose()
    $font.Dispose()
    $fmt.Dispose()
}

# Draws splash: navy bg + "ENC Travel" wordmark + gold underline.
function Draw-Splash($g, [int]$w, [int]$h) {
    $bgBrush = New-Object System.Drawing.SolidBrush($Navy)
    $g.FillRectangle($bgBrush, 0, 0, $w, $h)
    $bgBrush.Dispose()

    $fontSize = [Math]::Min($w, $h) * 0.10
    $font = New-Object System.Drawing.Font('Segoe UI', $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $textBrush = New-Object System.Drawing.SolidBrush($White)
    $fmt = New-Object System.Drawing.StringFormat
    $fmt.Alignment = [System.Drawing.StringAlignment]::Center
    $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
    $rect = New-Object System.Drawing.RectangleF(0, 0, $w, $h)
    $g.DrawString('ENC Travel', $font, $textBrush, $rect, $fmt)
    $textBrush.Dispose()
    $font.Dispose()
    $fmt.Dispose()

    # Gold underline
    $lineW = $w * 0.22
    $lineH = [Math]::Max(2, $h * 0.008)
    $linePen = New-Object System.Drawing.Pen($Gold, $lineH)
    $cx = $w / 2.0
    $cy = $h / 2.0 + $fontSize * 0.9
    $g.DrawLine($linePen, $cx - $lineW / 2, $cy, $cx + $lineW / 2, $cy)
    $linePen.Dispose()
}

Write-Output 'Generating ENC Travel placeholder assets...'

# ---- Master sources -------------------------------------------------------
$c = New-Canvas 1024
Draw-ENC $c[1] 1024 0.92 $false
Save-And-Dispose $c[0] $c[1] (Join-Path $Root 'assets\icon-source.png')

$c = New-Canvas 2732
Draw-Splash $c[1] 2732 2732
Save-And-Dispose $c[0] $c[1] (Join-Path $Root 'assets\splash-source.png')

# ---- Android launcher icons (mipmap densities) ----------------------------
$densities = @(
    @{ dir = 'mipmap-mdpi';   size = 48  },
    @{ dir = 'mipmap-hdpi';   size = 72  },
    @{ dir = 'mipmap-xhdpi';  size = 96  },
    @{ dir = 'mipmap-xxhdpi'; size = 144 },
    @{ dir = 'mipmap-xxxhdpi'; size = 192 }
)
foreach ($d in $densities) {
    $base = Join-Path $Root "android\app\src\main\res\$($d.dir)"
    foreach ($name in @('ic_launcher', 'ic_launcher_round')) {
        $c = New-Canvas $d.size
        Draw-ENC $c[1] $d.size 0.92 ($name -eq 'ic_launcher_round')
        Save-And-Dispose $c[0] $c[1] (Join-Path $base "$name.png")
    }
    # Adaptive-icon foreground: content must stay inside the central 66% safe zone.
    $c = New-Canvas $d.size
    Draw-ENC $c[1] $d.size 0.66 $false
    Save-And-Dispose $c[0] $c[1] (Join-Path $base 'ic_launcher_foreground.png')
}

# ---- Android splash (drawable + density variants) --------------------------
$splashes = @(
    @{ dir = 'drawable';            w = 480;  h = 320 },
    @{ dir = 'drawable-port-mdpi';  w = 320;  h = 480 },
    @{ dir = 'drawable-port-hdpi';  w = 480;  h = 800 },
    @{ dir = 'drawable-port-xhdpi'; w = 720;  h = 1280 },
    @{ dir = 'drawable-port-xxhdpi'; w = 960; h = 1600 },
    @{ dir = 'drawable-port-xxxhdpi'; w = 1280; h = 1920 },
    @{ dir = 'drawable-land-mdpi';  w = 480;  h = 320 },
    @{ dir = 'drawable-land-hdpi';  w = 800;  h = 480 },
    @{ dir = 'drawable-land-xhdpi'; w = 1280; h = 720 },
    @{ dir = 'drawable-land-xxhdpi'; w = 1600; h = 960 },
    @{ dir = 'drawable-land-xxxhdpi'; w = 1920; h = 1280 }
)
foreach ($s in $splashes) {
    $bmp = New-Object System.Drawing.Bitmap($s.w, $s.h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    Draw-Splash $g $s.w $s.h
    Save-And-Dispose $bmp $g (Join-Path $Root "android\app\src\main\res\$($s.dir)\splash.png")
}

# ---- iOS AppIcon (1024x1024) ----------------------------------------------
$c = New-Canvas 1024
Draw-ENC $c[1] 1024 0.92 $false
Save-And-Dispose $c[0] $c[1] (Join-Path $Root 'ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png')

# ---- iOS Splash (2732x2732, 1x/2x/3x) --------------------------------------
foreach ($name in @('splash-2732x2732-1.png', 'splash-2732x2732-2.png', 'splash-2732x2732.png')) {
    $c = New-Canvas 2732
    Draw-Splash $c[1] 2732 2732
    Save-And-Dispose $c[0] $c[1] (Join-Path $Root "ios\App\App\Assets.xcassets\Splash.imageset\$name")
}

Write-Output 'Done. Replace with real brand artwork before store submission.'