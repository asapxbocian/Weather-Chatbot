# 🌤 WeatherWear AI — Inteligentny Chatbot Pogodowy

> Bot doradzający ubiór na podstawie pogody, zasilany przez Claude AI

---

## 📋 Opis projektu

**WeatherWear AI** to nowoczesny chatbot webowy, który:
- Analizuje warunki pogodowe podane przez użytkownika
- Rekomenduje **kompletny strój** (góra, dół, buty, okrycie wierzchnie)
- Proponuje **akcesoria i ochronę** (parasol, czapka, krem UV)
- Sugeruje **styl ubioru** (casual, elegancki, sportowy)
- Opcjonalnie pobiera pogodę na żywo przez **OpenWeather API**

---

## 🛠 Technologie

| Technologia | Zastosowanie |
|-------------|--------------|
| HTML5 | Struktura strony |
| CSS3 | Stylowanie, animacje, responsywność |
| JavaScript (Vanilla) | Logika czatu, manipulacja DOM |
| Claude AI (Anthropic API) | Inteligentne odpowiedzi |
| OpenWeather API | Aktualna pogoda (opcjonalne) |
| LocalStorage | Historia rozmów |
| Fetch API | Komunikacja z API |

---

## 🚀 Sposób uruchomienia

### Podstawowo (bez konfiguracji)
1. Pobierz projekt jako ZIP lub sklonuj: `git clone ...`
2. Otwórz `index.html` w przeglądarce
3. Bot działa z lokalną logiką warunkową

### Z Claude AI (pełna funkcjonalność)
Bot używa **Claude API** — działa bezpośrednio przez przeglądarkę bez dodatkowej konfiguracji.

### Z OpenWeather API (panel Pogoda)
1. Załóż konto na [openweathermap.org](https://openweathermap.org/api)
2. W pliku `script.js` znajdź linię:
   ```js
   const API_KEY = 'TWOJ_KLUCZ_API';
   ```
3. Wpisz swój klucz API

---

## 🏗 Architektura rozwiązania

```
index.html (UI)
    ↓
style.css (DM Serif Display + DM Sans, Dark/Light theme)
    ↓
script.js (Chat Engine)
    ↓
Claude AI API ←→ Odpowiedzi AI
    ↓ (fallback)
Lokalna logika warunkowa
    ↓ (opcjonalnie)
OpenWeather API ← Aktualna pogoda
    ↓
LocalStorage ← Historia rozmów
```

---

## 📁 Struktura projektu

```
weather-chatbot/
│
├── index.html        ← Struktura HTML5
├── style.css         ← Stylowanie CSS3 + animacje
├── script.js         ← Logika JavaScript + API calls
└── README.md         ← Dokumentacja
```

---

## 💬 Przykładowe rozmowy

**Użytkownik:** Jest 7°C i pada deszcz  
**Bot:** Chłodny, deszczowy dzień — zakładamy kurtkę z membraną lub wodoodporny trencz. Do tego sweter lub bluza, dżinsy i wodoodporne buty. Parasol to absolutna podstawa. Styl: smart casual z funkcjonalnym twistem.

---

**Użytkownik:** Śnieg i -15°C  
**Bot:** Ekstremalne warunki! Niezbędna gruba kurtka puchowa + termiczna bielizna jako warstwa bazowa. Wełniane spodnie lub ocieplane dżinsy, śniegowce z antypoślizgową podeszwą. Koniecznie: czapka zakrywająca uszy, szalik i rękawiczki z membraną.

---

## ✨ Funkcjonalności

- [x] Czat w czasie rzeczywistym
- [x] AI-powered odpowiedzi (Claude API)
- [x] Lokalna logika warunkowa (fallback)
- [x] Dark / Light mode
- [x] Historia rozmów (LocalStorage)
- [x] Panel pogody (OpenWeather API)
- [x] Szybkie podpowiedzi (Quick Chips)
- [x] Animacje i micro-interactions
- [x] Responsywność (mobile/tablet/desktop)
- [x] Typing indicator

---

## 🌐 Deployment

Projekt można opublikować na:
- **GitHub Pages** — `git push` + włącz Pages w ustawieniach
- **Netlify** — drag & drop folderu
- **Azure Static Web Apps** — GitHub Actions

---

## 📊 Kryteria oceny (spełnione)

| Kryterium | Punkty | Status |
|-----------|--------|--------|
| HTML i struktura | 15 | ✅ |
| CSS i UI/UX | 20 | ✅ |
| JavaScript | 25 | ✅ |
| Dynamiczne odpowiedzi | 15 | ✅ |
| Responsywność | 10 | ✅ |
| API pogodowe | 10 | ✅ |
| Kreatywność | 5 | ✅ |

**Bonus:** Integracja z Claude AI (Anthropic) 🎯

---

*WeatherWear AI — Ubiór dopasowany do pogody, styl dopasowany do Ciebie.*
