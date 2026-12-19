$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$projectPath = Split-Path -Parent $PSScriptRoot
$outputPath = Join-Path $projectPath 'assets/fotos'
New-Item -ItemType Directory -Path $outputPath -Force | Out-Null
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
foreach ($number in 1..6) {
  $sourcePath = Join-Path $projectPath "referencia/drive/Ajustadas/$number.png"
  $sourceImage = [System.Drawing.Image]::FromFile($sourcePath)
  try {
    foreach ($width in @(720, 1400)) {
      $height = [int]($width * $sourceImage.Height / $sourceImage.Width)
      $bitmap = New-Object System.Drawing.Bitmap($width, $height)
      $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
      try {
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.DrawImage($sourceImage, 0, 0, $width, $height)
        $parameters = New-Object System.Drawing.Imaging.EncoderParameters(1)
        $parameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]90)
        $bitmap.Save((Join-Path $outputPath "$number-$width.jpg"), $encoder, $parameters)
        $parameters.Dispose()
      } finally { $graphics.Dispose(); $bitmap.Dispose() }
    }
  } finally { $sourceImage.Dispose() }
}
Get-ChildItem -LiteralPath $outputPath | Select-Object Name,Length
