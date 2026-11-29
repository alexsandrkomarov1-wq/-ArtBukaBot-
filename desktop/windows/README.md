# Windows launcher — KOMAROVA_CORE

Project UID: **KCORE-7F3A6B2E-2026-0001**

## Desktop button

The installer creates one desktop shortcut named **KOMAROVA_CORE** with a generated blue/orbit icon. Double-clicking it starts the four independent components below and opens separate browser windows. The launcher prints a per-component status report and leaves server windows open.

## Four launch components

| Component | Launch target | Readiness meaning |
|---|---|---|
| KOMAROVA_CORE_LOCAL | server.py, http://127.0.0.1:8080/ | HTTP response from local root |
| KOMAROVA_CORE_TEST | server.py.new, http://127.0.0.1:8081/ | HTTP response from test root |
| KOMAROVA_CORE_Qwen_Research | [Qwen MLC Colab notebook](https://colab.research.google.com/github/alexsandrkomarov1-wq/-ArtBukaBot-/blob/core-backend-foundation/notebooks/KOMAROVA_CORE_Qwen_Research.ipynb) | Browser window requested only; Colab runtime and inference require manual execution |
| KOMAROVA_CORE_Plugin_Support_Registry | Local CORE/tools/validate_registries.py plus [registry Colab notebook](https://colab.research.google.com/github/alexsandrkomarov1-wq/-ArtBukaBot-/blob/core-backend-foundation/notebooks/KOMAROVA_CORE_Plugin_Support_Registry.ipynb) | Local structural validation result; Colab runtime is not assumed active |

The launcher handles each component separately. A failure in one component does not prevent attempts to start the others. If a port is already occupied but does not answer HTTP, the launcher reports the owner and does not kill or replace that process. It never stops unknown processes.

Colab notebooks are research/validation surfaces, not persistent local services. Opening a notebook does not mean a runtime has connected or that Qwen inference has completed. The Qwen notebook uses a synthetic prompt and requires a compatible runtime; the launcher does not install packages or start a GPU runtime.

## Files

- KOMAROVA_CORE_LAUNCHER.ps1: four-component coordinator and per-component status report.
- Install-KOMAROVA_CORE_LAUNCHER.ps1: installs the portable launcher beside the project root, generates the shortcut icon, and updates the desktop shortcut.
- The installed launcher lives outside the project root in a sibling folder named KOMAROVA_CORE_LAUNCHER.

## Install or update on the current Windows computer

1. Place the updated PowerShell files in C:\Users\KomarovA\KOMAROVA_CORE\desktop\windows\
2. Open PowerShell 7 and run these commands one at a time:

   $Root = 'C:\Users\KomarovA\KOMAROVA_CORE'
   $Installer = Join-Path $Root 'desktop\windows\Install-KOMAROVA_CORE_LAUNCHER.ps1'
   & $Installer

3. The installer updates the existing KOMAROVA_CORE.lnk shortcut and backs up the previous launcher/shortcut under KOMAROVA_CORE_LAUNCHER\backups.
4. Double-click **KOMAROVA_CORE** on the desktop.

## Runtime behaviour and limits

- server.py is LOCAL on port 8080; server.py.new is TEST on port 8081.
- The launcher checks HTTP before starting either server. It never kills processes, resets databases, modifies secrets, or moves project files.
- Each local server gets its own PowerShell window.
- Browser discovery checks standard Edge, Chrome, and Firefox paths. If no executable is found, Windows default browser handling is used.
- The two Colab notebooks are opened in separate browser windows. Colab login, runtime connection, package compatibility and successful inference must be confirmed in Colab itself.
- Plugin registry structural validation runs locally using the existing Python 3.10 launcher and public registry JSON files. It does not test external providers or OAuth.
- If the project folder is moved, the launcher checks its expected sibling path and then offers a folder picker.
- Both server scripts must exist in the selected project root. Python Launcher py.exe with Python 3.10 is required for local server starts and registry validation.
- This is a Windows launcher, not a Linux or Android executable.

## Local validation still required

The files are committed to the GitHub working branch, but this update is not installed on the Windows computer until the installer is run there. After installation, check the status report and confirm the two local pages. Colab readiness must be checked inside each notebook.

## Safe folder identity scan

From PowerShell 7, after the files have been downloaded into the local project:

    py -3.10 .\desktop\windows\Scan-KOMAROVA_CORE-Folders.py --root "C:\Users\KomarovA\KOMAROVA_CORE" --report "C:\Users\KomarovA\KOMAROVA_CORE\logs\folder-scan.json"

This is report-only. Review name-only matches manually. Only after reviewing the report, create missing passports for exact-path matches:

    py -3.10 .\desktop\windows\Scan-KOMAROVA_CORE-Folders.py --root "C:\Users\KomarovA\KOMAROVA_CORE" --write-passports --report "C:\Users\KomarovA\KOMAROVA_CORE\logs\folder-scan-passports.json"

No folder is moved or renamed. A passport is created exclusively and never replaces an existing one.

## GitHub-to-local staged code synchronization

Default mode downloads the public working branch into a temporary staging folder, compares SHA-256 hashes, and writes a JSON report. It does not change project files:

    .\desktop\windows\Sync-KOMAROVA_CORE-GitHub.ps1 -ProjectRoot "C:\Users\KomarovA\KOMAROVA_CORE"

To copy only new files after reviewing the report, explicitly add -ApplyNewFiles. To replace differing files, explicitly add -ApplyReplacements; existing files are backed up under backups\code-sync first. The script never deletes local files. Private databases, secrets, original media, documents and runtime folders are excluded. This is code synchronization, not cloud archive synchronization.

## Read-only server and database-path diagnostic

    .\desktop\windows\Test-KOMAROVA_CORE-Servers.ps1

It reports listener PIDs, process command lines, HTTP responses from both ports, and database-related source lines. It does not stop processes or open/modify database contents.
