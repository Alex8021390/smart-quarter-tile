# Smart Half-Quarter Tile (KDE Plasma 6)

KWin-скрипт для KDE Plasma 6, который автоматически сжимает прикреплённое окно (½) в четверть (¼) при добавлении второго окна в эту же колонку и растягивает оставшееся окно обратно на всю высоту при закрытии, сворачивании или переносе соседнего окна.

## Особенности
- Игнорирует плавающие окна.
- Сохраняет нестандартную ширину колонок (если окна были растянуты вручную).
- Корректно обрабатывает закрытие, сворачивание и перетаскивание окна в другую часть экрана.

## Установка

```bash
git clone [https://github.com/Alex8021390/smart-quarter-tile.git](https://github.com/Alex8021390/smart-quarter-tile.git)
cd smart-quarter-tile
kpackagetool6 -t KWin/Script -i .
kwriteconfig6 --file kwinrc --group Plugins --key smart-quarter-tileEnabled true
busctl --user call org.kde.KWin /KWin org.kde.KWin reconfigure
```

## Обновление

```bash
git pull
kpackagetool6 -t KWin/Script -u .
busctl --user call org.kde.KWin /KWin org.kde.KWin reconfigure
```
