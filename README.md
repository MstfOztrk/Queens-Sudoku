# Queens · Sudoku

İki bağımsız, tarayıcıda çalışan mantık oyunu:

- [Queens](Queens/index.html): referans oyunun değiştirilmemiş kopyası.
- [Sudoku](Sudoku/index.html): modüler web oyunu; [çalıştırma, testler ve teknik notlar](Sudoku/README.md).

## Çalıştırma

Dosyaları doğrudan tarayıcıda açabilir veya depo kökünde `python -m http.server 8000 --bind 127.0.0.1` çalıştırabilirsin:

- Queens: http://127.0.0.1:8000/Queens/
- Sudoku: http://127.0.0.1:8000/Sudoku/

Sudoku için alternatif: `cd Sudoku` ardından `npm start` (http://127.0.0.1:4173/).

## Testler

`cd Sudoku` ardından `npm test`. 16 çekirdek testi; hazır 839 Sudoku için tek çözüm ve zorluk doğrulaması dahil.

Sudoku çekirdeği, arayüzü ve cüzdanı oyunları ileride birleştirmeyi kolaylaştırmak için ayrı modüllerdir. Queens özgün kaynak dosyasından kopyalandı; kaynak dosyası değiştirilmedi. Wordle henüz bu depoda bulunmuyor.
