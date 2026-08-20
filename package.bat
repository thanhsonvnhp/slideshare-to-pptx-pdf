@echo off
setlocal
set ROOT=%~dp0
set NAME=slideshare-to-pptx-pdf-v1.0.0
set ZIP=%ROOT%%NAME%.zip
if exist "%ZIP%" del "%ZIP%"
powershell -NoProfile -Command "Compress-Archive -Path '%ROOT%manifest.json','%ROOT%icons','%ROOT%libs','%ROOT%src','%ROOT%_locales' -DestinationPath '%ZIP%' -Force; Write-Host 'Created %ZIP%'; Get-Item '%ZIP%' | Select-Object Name,Length"
endlocal
