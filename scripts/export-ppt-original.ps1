param(
  [Parameter(Mandatory=$true)][string]$Pptx,
  [Parameter(Mandatory=$true)][string]$OutputDirectory,
  [switch]$InspectOnly
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing
$source = (Resolve-Path -LiteralPath $Pptx).Path
if ([IO.Path]::GetExtension($source) -ne '.pptx') { throw '请提供 PPTX 原文件。' }
$zip = [IO.Compression.ZipFile]::OpenRead($source)
function Read-PackageXml([string]$name) {
  $entry = $zip.GetEntry($name)
  if (!$entry) { throw "缺少 $name" }
  $reader = New-Object IO.StreamReader($entry.Open())
  try { return [xml]$reader.ReadToEnd() } finally { $reader.Dispose() }
}
try {
  $presentation = Read-PackageXml 'ppt/presentation.xml'
  $size = $presentation.presentation.sldSz
  $width = [int]$size.cx
  $height = [int]$size.cy
  if ($width -le 0 -or $height -le 0) { throw '幻灯片尺寸无效。' }
  $fontNames = @{}
  $embedded = @{}
  foreach ($node in $presentation.SelectNodes("//*[local-name()='embeddedFont']/*[local-name()='font']")) {
    if ($node.typeface) { $embedded[[string]$node.typeface] = $true }
  }
  foreach ($entry in $zip.Entries | Where-Object { $_.FullName -match '^ppt/slides/slide\d+\.xml$' }) {
    $slide = Read-PackageXml $entry.FullName
    foreach ($node in $slide.SelectNodes("//*[local-name()='latin' or local-name()='ea' or local-name()='cs']")) {
      $name = [string]$node.typeface
      if ($name -and !$name.StartsWith('+')) { $fontNames[$name] = $true }
    }
  }
  $installed = New-Object System.Drawing.Text.InstalledFontCollection
  $available = @{}
  foreach ($family in $installed.Families) { $available[$family.Name] = $true }
  $missing = @($fontNames.Keys | Where-Object { !$available.ContainsKey($_) -and !$embedded.ContainsKey($_) } | Sort-Object)
  $report = [ordered]@{
    source = $source
    sha256 = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
    slideWidthEmu = $width
    slideHeightEmu = $height
    explicitFonts = @($fontNames.Keys | Sort-Object)
    embeddedFonts = @($embedded.Keys | Sort-Object)
    fontsRequiringReview = $missing
    note = '主题字体、复杂文字和嵌入字体需在 PowerPoint 中逐页核验。静态 PNG 不包含动画。'
  }
  if ($InspectOnly) { $report | ConvertTo-Json -Depth 5; return }
  if ($missing.Count) { throw ('请先安装并核验这些字体后重试：' + ($missing -join '、')) }
  $output = [IO.Path]::GetFullPath($OutputDirectory)
  if (Test-Path -LiteralPath $output) { throw '输出目录已存在，请使用新的版本目录。' }
  $ppt = $null
  $deck = $null
  try {
    $ppt = New-Object -ComObject PowerPoint.Application
    $deck = $ppt.Presentations.Open($source, -1, 0, 0)
    New-Item -ItemType Directory -Path $output | Out-Null
    $slides = Join-Path $output 'slides'
    $media = Join-Path $output 'media'
    $xmlDir = Join-Path $output 'source-xml'
    New-Item -ItemType Directory -Path $slides,$media,$xmlDir | Out-Null
    Copy-Item -LiteralPath $source -Destination (Join-Path $output 'source.pptx')
    $pixelScale = [Math]::Max(3840.0 / $width, 2160.0 / $height)
    $pixelWidth = [int][Math]::Round($width * $pixelScale)
    $pixelHeight = [int][Math]::Round($height * $pixelScale)
    foreach ($slide in $deck.Slides) {
      $name = 'slide-{0:D2}.png' -f [int]$slide.SlideIndex
      $slide.Export((Join-Path $slides $name), 'PNG', $pixelWidth, $pixelHeight)
    }
    foreach ($entry in $zip.Entries) {
      if ($entry.FullName -match '^ppt/media/([^/]+)$') {
        $dest = Join-Path $media $Matches[1]
      } elseif ($entry.FullName -match '^ppt/(slides/(?:_rels/)?[^/]+\.xml(?:\.rels)?|presentation\.xml|_rels/presentation\.xml\.rels)$') {
        $dest = Join-Path $xmlDir ($entry.FullName.Replace('/','__'))
      } else { continue }
      $input = $entry.Open()
      $outputStream = [IO.File]::Create($dest)
      try { $input.CopyTo($outputStream) } finally { $input.Dispose(); $outputStream.Dispose() }
    }
    $report['slideCount'] = [int]$deck.Slides.Count
    $report['pixelWidth'] = $pixelWidth
    $report['pixelHeight'] = $pixelHeight
    $report | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 (Join-Path $output 'manifest.json')
    Write-Output "已导出到 $output。请核验动态效果后再接入网站。"
  } finally {
    if ($deck) { $deck.Close() }
    if ($ppt) { $ppt.Quit() }
  }
} finally { $zip.Dispose() }
