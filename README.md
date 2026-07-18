# 🕵️‍♂️ Imposta

Przeglądarkowa gra towarzyska typu *social deduction*, w której gracze muszą odnaleźć oszusta na podstawie podawanych skojarzeń słownych. Gra oparta jest na architekturze klient-serwer z wykorzystaniem WebSocketów do synchronizacji rozgrywki w czasie rzeczywistym.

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
   git clone [https://github.com/selogit/imposta](https://github.com/selogit/imposta)
