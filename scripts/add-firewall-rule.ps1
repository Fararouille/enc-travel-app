# Elevates to add the APK server firewall rule (run via UAC).
$rule = netsh advfirewall firewall show rule name="ENC Travel APK Server" | Out-String
if ($rule -notmatch "ENC Travel APK Server") {
    netsh advfirewall firewall add rule name="ENC Travel APK Server" dir=in action=allow protocol=TCP localport=8090 | Out-File "$env:TEMP\enc-firewall.log"
    "RULE_ADDED" | Out-File "$env:TEMP\enc-firewall.log" -Append
} else {
    "RULE_ALREADY_EXISTS" | Out-File "$env:TEMP\enc-firewall.log"
}