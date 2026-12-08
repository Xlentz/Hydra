# Hydra-Logic V2.5.3 – Level 17 und 19 neu gestaltet

- **Level 17 „Der Zickzack-Weg“:** Neue Hindernisse und Inventar (6 gerade Rohre, 6 Bögen). Die Hindernisse sind jetzt entscheidend; es gibt nur noch 2 Lösungen (vorher praktisch nur die Randroute mit unbeteiligten Hindernissen). Schwierigkeit „Schwer“.
- **Level 19 „Zwei Portale, zwei Ströme“:** Die Senken liegen jetzt versetzt (eine Reihe unter bzw. über der Quelle). Nach dem Portalaustritt braucht jede Leitung zwei Bögen. Inventar: 2 Gerade, 4 Bögen, 4 Portale. Neue Beschreibung und Hinweise.
- **Migration:** Wird ein Leveldesign geändert (`boardVersion`), wird nur das gespeicherte Brett verworfen. Abschluss, Sterne und Bestwert bleiben erhalten (vorher wurde der Abschluss zurückgesetzt, die XP blieben stehen).
- Tests: Level 17/19 per UI durchgespielt, alte triviale Lösungen scheitern, Migration behält den Abschluss.

Hinweis zur Eindeutigkeit: Bei Portal-Leveln gibt es wegen der freien Platzierung des Gegenstücks naturgemäß sehr viele Lösungen; Level 19 ist dadurch anspruchsvoller, aber nicht eindeutig lösbar. Das gilt auch für Level 18.
