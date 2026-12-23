$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$sharp = Join-Path $root 'assets\slides-sharp'
$motion = Join-Path $root 'assets\slide-motion'
$data = (Get-Content (Join-Path $root 'slide-motion-data.js') -Raw) -replace '(?s)^.*?window\.SLIDE_MOTION\s*=\s*', '' -replace ';\s*$', ''
$layers = ($data | ConvertFrom-Json).'4'.layers
$source = [System.Drawing.Bitmap]::FromFile((Join-Path $sharp 'slide-04.png'))
$base = New-Object System.Drawing.Bitmap $source
$old = [System.Drawing.Bitmap]::FromFile((Join-Path $motion 'slide-04-base.png'))
$graphics = [System.Drawing.Graphics]::FromImage($base)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
foreach ($layer in $layers) {
  $x = [int][Math]::Round($layer.x * $source.Width)
  $y = [int][Math]::Round($layer.y * $source.Height)
  $right = [int][Math]::Round(($layer.x + $layer.w) * $source.Width)
  $bottom = [int][Math]::Round(($layer.y + $layer.h) * $source.Height)
  $rect = New-Object System.Drawing.Rectangle $x,$y,($right-$x),($bottom-$y)
  $ox = [int][Math]::Round($layer.x * $old.Width)
  $oy = [int][Math]::Round($layer.y * $old.Height)
  $or = [int][Math]::Round(($layer.x + $layer.w) * $old.Width)
  $ob = [int][Math]::Round(($layer.y + $layer.h) * $old.Height)
  $oldRect = New-Object System.Drawing.Rectangle $ox,$oy,($or-$ox),($ob-$oy)
  $graphics.DrawImage($old, $rect, $oldRect, [System.Drawing.GraphicsUnit]::Pixel)
  $crop = $source.Clone($rect, $source.PixelFormat)
  $name = $layer.file -replace '^slide-04-(?:sharp-)?', 'slide-04-sharp-'
  $crop.Save((Join-Path $motion $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $crop.Dispose()
}
$graphics.Dispose()
$base.Save((Join-Path $motion 'slide-04-sharp-base.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$base.Dispose()
$old.Dispose()
$source.Dispose()
Copy-Item (Join-Path $sharp 'slide-06.png') (Join-Path $motion 'slide-06-sharp-base.png') -Force
