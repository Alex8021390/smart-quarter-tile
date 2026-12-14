# Smart Half-Quarter Tile (KDE Plasma 6)

[Русская версия ниже](#русская-версия)

A KWin script for KDE Plasma 6 that automatically shrinks a half-tiled window (½) into a quarter (¼) when a second window is tiled into the same column, and expands the remaining window back to full height when its neighbor is closed, minimized, or moved away.

## Features
- Ignores floating windows.
- Preserves custom column widths (works even if windows were manually resized).
- Automatically restores height on window close, minimize, or drag to another side/monitor.

## Installation

### Method 1: Via System Settings (Recommended)
1. Download the latest `.kwinscript` file from the [Releases](https://github.com/Alex8021390/smart-quarter-tile/releases) page.
2. Open **System Settings → Window Management → KWin Scripts**.
3. Click **Install from File...** and select the downloaded `.kwinscript` file.
4. Check the box next to **Smart Half-Quarter Tile** and click **Apply**.

### Method 2: Via Terminal
```bash
git clone [https://github.com/Alex8021390/smart-quarter-tile.git](https://github.com/Alex8021390/smart-quarter-tile.git)
cd smart-quarter-tile
kpackagetool6 -t KWin/Script -i .
kwriteconfig6 --file kwinrc --group Plugins --key smart-quarter-tileEnabled true
busctl --user call org.kde.KWin /KWin org.kde.KWin reconfigure
```

---

## Русская версия

KWin-скрипт для KDE Plasma 6, который автоматически сжимает прикреплённое окно (½) в четверть (¼) при добавлении второго окна в эту же колонку и растягивает оставшееся окно обратно на всю высоту при закрытии, сворачивании или переносе соседнего окна.

## Особенности
- Игнорирует плавающие окна.
- Сохраняет нестандартную ширину колонок (если окна были растянуты вручную).
- Корректно обрабатывает закрытие, сворачивание и перетаскивание окна в другую часть экрана или на другой монитор.

## Установка

### Способ 1: Через Параметры системы (рекомендуется)
1. Скачайте последний файл `.kwinscript` на странице [Releases](https://github.com/Alex8021390/smart-quarter-tile/releases).
2. Откройте **Параметры системы → Управление окнами → Сценарии KWin**.
3. Нажмите **Установить из файла...** и выберите скачанный `.kwinscript`.
4. Поставьте галочку напротив **Smart Half-Quarter Tile** и нажмите **Применить**.

### Способ 2: Через терминал
```bash
git clone [https://github.com/Alex8021390/smart-quarter-tile.git](https://github.com/Alex8021390/smart-quarter-tile.git)
cd smart-quarter-tile
kpackagetool6 -t KWin/Script -i .
kwriteconfig6 --file kwinrc --group Plugins --key smart-quarter-tileEnabled true
busctl --user call org.kde.KWin /KWin org.kde.KWin reconfigure
```
