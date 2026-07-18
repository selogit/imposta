# 🕵️‍♂️ Imposta

Przeglądarkowa gra towarzyska typu *social deduction*, w której gracze muszą odnaleźć oszusta na podstawie podawanych skojarzeń słownych. Gra oparta jest na architekturze klient-serwer z wykorzystaniem WebSocketów do synchronizacji rozgrywki w czasie rzeczywistym.

---

## 🌍 Graj Online (Hostowane na Render)

Gra jest gotowa do uruchomienia bezpośrednio w przeglądarce, bez konieczności instalacji! Wystarczy wejść pod adres:
👉 **[https://TWOJA-NAZWA.onrender.com](https://TWOJA-NAZWA.onrender.com)**

> **Ważna uwaga:** Gra jest hostowana na darmowym planie platformy Render. Jeśli nikt nie grał w nią przez ostatnie 15 minut, serwer przechodzi w tryb uśpienia. Przy pierwszej wizycie strona może ładować się około 30-50 sekund. Proszę o cierpliwość! Gdy serwer się wybudzi, gra będzie działać błyskawicznie.

---

## ✨ Główne funkcje

* **Prywatne pokoje:** Możliwość tworzenia (jako Host) i dołączania do dedykowanych pokoi za pomocą unikalnego kodu z wygodnym systemem kopiowania do schowka.
* **Podział na role:** Gracze losowo otrzymują status Niewiniątka znającego prawdziwe hasło, lub Impostora, który musi blefować.
* **Faza skojarzeń:** Gracze potajemnie wpisują po jednym słowie, które kojarzy im się z tajnym hasłem.
* **Faza głosowania i dedukcji:** Przejrzysty panel z pełną historią podanych słów przez każdego uczestnika oraz system oddawania głosów na podejrzanych (z opcją pominięcia głosu).
* **Dyktatura Hosta:** Zaprojektowany system zarządzania stanem gry – Host kontroluje płynne przejścia między lobby, rozgrywką i ekranami końcowymi dla wszystkich graczy w pokoju.
* **Nowoczesny interfejs:** Płynny, responsywny "Dark Mode" wykorzystujący Flexbox oraz czytelną separację elementów UI.

---

## 🛠 Technologie

Projekt został zbudowany przy użyciu następujących technologii:

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (DOM manipulation)
* **Backend:** Node.js, Express.js
* **Komunikacja Real-Time:** [Socket.io](https://socket.io/) (WebSockets)

---

## 🚀 Uruchomienie lokalne

Aby uruchomić grę na własnym komputerze, upewnij się, że masz zainstalowane środowisko [Node.js](https://nodejs.org/).

1. **Sklonuj repozytorium:**
   ```bash
   git clone [https://github.com/TWOJ_NICK/imposta-game.git](https://github.com/TWOJ_NICK/imposta-game.git)
   ```

2. **Przejdź do folderu z projektem:**
   ```bash
   cd imposta-game
   ```

3. **Zainstaluj wymagane zależności (biblioteki):**
   ```bash
   npm install
   ```

4. **Uruchom serwer gry:**
   ```bash
   node server.js
   ```

5. **Graj!** Otwórz przeglądarkę i wejdź pod lokalny adres (domyślnie `http://localhost:3000`).

---

## 🎮 Jak grać?

1. **Host** wchodzi na stronę, wpisuje swoją nazwę i klika "Stwórz pokój". W tym momencie na serwerze generowany jest unikalny kod, który Host przekazuje pozostałym graczom.
2. Reszta znajomych wpisuje swoje nazwy, podaje otrzymany kod i klika "Dołącz".
3. Po zebraniu całej grupy w Lobby, Host klika **ROZPOCZNIJ GRĘ**.
4. Serwer losuje role i hasła. Niewiniątka widzą hasło bazowe (np. "Kino"), a Impostor widzi fałszywe hasło z tej samej kategorii (np. "Teatr") – lub nie widzi nic, w zależności od ustawień Hosta.
5. Każdy gracz przesyła swoje skojarzenie. Niewiniątka starają się udowodnić znajomość hasła, a Impostor próbuje wtopić się w tłum.
6. W fazie głosowania wszyscy gracze analizują słowa na ekranie i głosują na osobę, która wydaje się oszustem.
7. Na koniec Host może jednym przyciskiem przywrócić wszystkich graczy z powrotem do Lobby, aby zagrać kolejną rundę!
