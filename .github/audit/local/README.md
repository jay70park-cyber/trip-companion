Offline UI checks (run before every production deploy):
1. Fixtures: real API answers live on the `audit-fixtures` branch (re-record by touching .github/audit/ on dev).
2. `python3 -m http.server 8765` in the repo, leaflet unpacked at /tmp/package (npm pack leaflet@1.9.4).
3. `python3 .github/audit/local/layout_audit.py en:315 ko:315 ja:315 en:412` → screenshots + report in /tmp/aud.
4. Location flow: 4 cases (consent yes/no × permission allowed/denied) must end in "From: your current location" or a visible error + button.
