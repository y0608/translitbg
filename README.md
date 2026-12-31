# Транслитерация BG

Zero-backend Bulgarian transliteration tool implementing the official Law on Transliteration (*Закон за транслитерацията*, SG 19/2009), plus URL slug and identifier formatters.

## Features

- Exact mapping per Art. 4 (`ж → zh`, `ц → ts`, `ч → ch`, `ш → sh`, `щ → sht`, `ъ → a`, `ь → y`, `ю → yu`, `я → ya`).
- Word-final `-ия → -ia` rule (Art. 5, para. 2) and official `България → Bulgaria` exception (Art. 5, para. 1).
- Preserves capitalization (`Title Case`, `ALL CAPS`, lowercase).
- Live developer formats: `URL slug`, `snake_case`, and `camelCase`.
- Explains which specific rules triggered on the input text.
- Approximate reverse transliteration (`Latin → Cyrillic`).

## Run locally

```sh
python3 -m http.server -d .   # http://localhost:8000
node --test                   # run unit tests (Node 22+)
```

## License

Copyright 2026 Yoan Ivanov (https://yivanov.com). Open source under GNU AGPL 3.0.
