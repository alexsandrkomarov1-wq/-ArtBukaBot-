# Windows launcher — KOMAROVA_CORE

## Files

- `KOMAROVA_CORE_LAUNCHER.ps1`: starts or reuses the local server on port 8080 and the test server on port 8081, then opens both pages.
- `Install-KOMAROVA_CORE_LAUNCHER.ps1`: installs the launcher into a separate sibling folder named `KOMAROVA_CORE_LAUNCHER` and creates a desktop shortcut named `KOMAROVA_CORE`.

## Install on the current Windows computer

1. Download both `.ps1` files from this directory into:
   `C:\Users\KomarovA\KOMAROVA_CORE\desktop\windows\`
   Create only the new `desktop\windows` directories if absent. Do not overwrite any existing files without checking them.
2. Open PowerShell 7 and run:
   `Set-Location 'C:\Users\KomarovA\KOMAROVA_CORE\desktop\windows'`
3. Run:
   `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Install-KOMAROVA_CORE_LAUNCHER.ps1`
4. Use the new desktop shortcut `KOMAROVA_CORE`.

The installer creates the separate launcher folder beside the project root. If a launcher file or shortcut with the same name already exists, it first creates a timestamped backup.

## Runtime behaviour and limits

- `server.py` is treated as LOCAL on port 8080.
- `server.py.new` is treated as TEST on port 8081.
- The launcher checks HTTP before starting either server. It does not kill processes, reset databases, modify secrets, or move project files.
- If a browser executable is found in standard Edge/Chrome/Firefox locations, it opens two separate windows. Otherwise it asks Windows to open each URL with the default browser.
- If the project folder is moved, the launcher first checks the expected sibling folder and then offers a folder picker.
- Both server scripts must exist in the selected project root. The launcher expects Python Launcher `py.exe` with Python 3.10 available.
- This is a Windows launcher, not a Linux or Android executable.

## Local validation still required

The files are committed to the GitHub working branch, but the installer must be run on the user's Windows computer before the launcher can be called installed. Test both URLs and both server processes after installation.
