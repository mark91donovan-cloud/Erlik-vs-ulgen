' Erlik vs Ulgen baslatici: oyunu Edge (ya da Chrome) uygulama penceresinde acar
Option Explicit
Dim sh, fs, dir, html, url, data, exe, cands, c, cmd
Set sh = CreateObject("WScript.Shell")
Set fs = CreateObject("Scripting.FileSystemObject")
dir = fs.GetParentFolderName(WScript.ScriptFullName)
html = dir & "\oyun\index.html"
If Not fs.FileExists(html) Then
  MsgBox "Oyun dosyasi bulunamadi:" & vbCrLf & html, vbCritical, "Erlik vs Ulgen"
  WScript.Quit 1
End If
url = Replace(html, "%", "%25")
url = Replace(url, "\", "/")
url = Replace(url, " ", "%20")
url = Replace(url, "#", "%23")
url = "file:///" & url
data = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\ErlikVsUlgen\Kayit"
cands = Array( _
  sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%") & "\Microsoft\Edge\Application\msedge.exe", _
  sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\Microsoft\Edge\Application\msedge.exe", _
  sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\Microsoft\Edge\Application\msedge.exe", _
  sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\Google\Chrome\Application\chrome.exe", _
  sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%") & "\Google\Chrome\Application\chrome.exe", _
  sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\Google\Chrome\Application\chrome.exe")
exe = ""
For Each c In cands
  If exe = "" Then
    If fs.FileExists(c) Then exe = c
  End If
Next
If exe = "" Then
  ' Edge ya da Chrome yoksa varsayilan tarayicida ac
  sh.Run """" & html & """", 1, False
  WScript.Quit 0
End If
cmd = """" & exe & """ --app=""" & url & """ --user-data-dir=""" & data & """ --start-maximized --no-first-run --no-default-browser-check --disable-sync --disable-features=Translate --autoplay-policy=no-user-gesture-required --allow-file-access-from-files"
sh.Run cmd, 1, False
