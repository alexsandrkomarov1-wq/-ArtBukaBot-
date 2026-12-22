# Рабочая сборка 3D-аватара Ирочки

## Состав

- `models/Ira_Komarova.glb` — готовая исходная модель для просмотра и подключения в приложении.
- `models/Ira_Komarova.json` — метаданные и ограничения точности.
- `tools/build_ira_avatar.py` — исходный Blender 4.x builder.
- `references/` — фотографии-референсы из корня репозитория: 22.jpg, 3.jpg, 4.jpg, 5.jpg, 6.jpg, 10.jpg, 18.jpg.
- `models/Ira_Komarova.blend` — редактируемая сцена, создаётся сборщиком при наличии Blender.

## Установка на Windows

Открой PowerShell и выполни:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
& ([scriptblock]::Create((Invoke-WebRequest 'https://raw.githubusercontent.com/alexsandrkomarov1-wq/-ArtBukaBot-/main/tools/ira-avatar-3d/prepare_workbench.ps1').Content))
```

По умолчанию файлы размещаются в `E:\KOMAROVA_CORE\AI\Ira_Komarova_Workbench`.

Если Blender 4.x установлен и команда `blender` доступна в PATH, скрипт создаст `.blend` и пересоберёт GLB. Если Blender не найден, готовый GLB всё равно будет скачан вместе с исходником и референсами.

## Текущая точность

Это ручной анатомический blockout с базовым ригом. Рост в метаданных задан как 1,68 м. Скрипт не загружает и не измеряет фотографии автоматически; глубина корпуса и скрытые поверхности оценочные. Это не фотограмметрия и не финальная персональная реконструкция. Следующий этап — сопоставить сетку с референсами спереди, сбоку и в 3/4, затем корректировать пропорции, лицо, волосы, одежду и веса рига.
