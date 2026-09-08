param([Parameter(Mandatory=$true)][string]$InputFile,[Parameter(Mandatory=$true)][string]$OutputPdf)
$wordApp = New-Object -ComObject Word.Application
$wordApp.Visible = $false
$wordApp.DisplayAlerts = 0
$wordDoc = $null
try {
  $wordDoc = $wordApp.Documents.Open([System.IO.Path]::GetFullPath($InputFile),$false,$true)
  $wordDoc.ExportAsFixedFormat([System.IO.Path]::GetFullPath($OutputPdf),17)
} finally {
  if ($wordDoc) { $wordDoc.Close(0) }
  $wordApp.Quit()
}
