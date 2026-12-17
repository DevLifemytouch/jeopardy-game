# Fragen und Kategorien bearbeiten

Alle Kategorien und Fragen liegen in `questions.json`. Die Datei wird beim Laden des Spiels direkt vom Server gelesen; nach einer Änderung ist lokal nur ein Neuladen der Seite nötig. Auf Render muss die Änderung wie üblich mit einem neuen Deployment veröffentlicht werden.

## Eine Frage ergänzen

Füge in `questions` ein Objekt mit diesen Feldern ein:

```json
{"id":"einmalige-id","category":"Essen & Trinken","points":100,"board":1,"prompt":"Dein Hinweis als Frage","answer":"Die richtige Antwort"}
```

`id` muss im ganzen Katalog eindeutig sein. `category` muss genau so in der Kategorienliste desselben Boards stehen. Für Board 1 gibt es derzeit die Punktwerte `100`, `200`, `300` und `500`; für Board 2 `200`, `400`, `600` und `1000`.

## Eine Kategorie ergänzen

1. Ergänze den Namen in `categoriesByBoard` unter Board `1` oder `2`.
2. Füge in `questions` für diese Kategorie je eine Frage pro Punktwert dieses Boards hinzu.
3. Vergib jeder Frage eine eigene `id` und setze `board` auf `1` oder `2`.

JSON erlaubt keine Kommentare. Wenn ein Text doppelte Anführungszeichen enthält, schreibe sie als `\"`. Host und Mitspielende laden denselben Katalog.