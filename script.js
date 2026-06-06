// =============================================
//   WEATHERWEAR AI — script.js
//   AI-powered weather outfit advisor
// =============================================

// ---- STATE ----
let chatHistory = [];
let isDarkMode = true;
let currentMode = 'chat';
let conversationMessages = []; // for Anthropic API

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    showWelcome();
    renderHistoryPanel();

    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeSidebar();
    });
});

// ---- WELCOME MESSAGE ----
function showWelcome() {
    const chatBox = document.getElementById('chat-box');
    const welcome = document.createElement('div');
    welcome.className = 'welcome-msg';
    welcome.innerHTML = `
        <span class="welcome-icon">🌤</span>
        <h2>Cześć! Jestem WeatherWear AI</h2>
        <p>Opisz mi pogodę (temperaturę, opady, wiatr) lub podaj nazwę miasta — a ja zaproponuję idealny strój na dziś.</p>
    `;
    chatBox.appendChild(welcome);
}

// ---- SEND MESSAGE ----
async function sendMessage() {
    const inputEl = document.getElementById('user-input');
    const text = inputEl.value.trim();
    if (!text) return;

    // Hide welcome
    const welcome = document.querySelector('.welcome-msg');
    if (welcome) welcome.remove();

    // Show chips only first time
    document.getElementById('quick-chips').style.display = 'none';

    // Add user message
    addMessage(text, 'user');
    inputEl.value = '';
    autoResize(inputEl);

    // Show typing
    const typingId = showTyping();

    // Build AI prompt
    const systemPrompt = buildSystemPrompt();

    // Call Claude API
    try {
        conversationMessages.push({ role: 'user', content: text });

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 1000,
                system: systemPrompt,
                messages: conversationMessages
            })
        });

        const data = await response.json();
        removeTyping(typingId);

        if (data.content && data.content[0]) {
            const botText = data.content[0].text;
            conversationMessages.push({ role: 'assistant', content: botText });

            // Parse and display rich response
            displayBotResponse(botText);

            // Save to history
            saveToHistory(text, botText);
        } else {
            throw new Error('Brak odpowiedzi');
        }

    } catch (err) {
        removeTyping(typingId);
        // Fallback to local logic
        const fallback = localBotResponse(text);
        displayBotResponse(fallback);
        saveToHistory(text, fallback);
        console.warn('AI API error, using fallback:', err);
    }
}

// ---- SYSTEM PROMPT ----
function buildSystemPrompt() {
    return `Jesteś WeatherWear AI — eleganckim asystentem pomagającym dobierać ubrania do pogody. 
Odpowiadasz TYLKO po polsku. Jesteś ciepły, konkretny i modowy.

Gdy użytkownik opisuje pogodę (temperatura, opady, wiatr, mgła, śnieg itp.) lub podaje miasto:
1. Krótko potwierdź warunki (1 zdanie)
2. Zaproponuj kompletny strój: góra, dół, buty, okrycie wierzchnie
3. Dodaj akcesoria i ochronę (parasol, czapka, krem UV, itp.)
4. Zaproponuj styl ubioru (casual, elegancki, sportowy, itp.)
5. Dodaj praktyczną wskazówkę na dziś

Formatuj odpowiedź w sposób naturalny i czytelny. 
Jeśli pytanie nie dotyczy pogody/ubrań, delikatnie nakieruj rozmowę z powrotem na temat.
Bądź zwięzły — maks. 200 słów.`;
}

// ---- LOCAL FALLBACK LOGIC ----
function localBotResponse(input) {
    const txt = input.toLowerCase();

    let temp = null;
    const tempMatch = txt.match(/(-?\d+)\s*°?c?/);
    if (tempMatch) temp = parseInt(tempMatch[1]);

    const hasRain = txt.includes('deszcz') || txt.includes('pada') || txt.includes('mżawka');
    const hasSnow = txt.includes('śnieg') || txt.includes('śnieżyca') || txt.includes('zamieci');
    const hasWind = txt.includes('wiatr') || txt.includes('wietrzno') || txt.includes('poryw');
    const hasSun = txt.includes('słońce') || txt.includes('słonecznie') || txt.includes('pogodnie');
    const hasFog = txt.includes('mgła') || txt.includes('mglisty');

    let response = '';

    if (hasSnow || (temp !== null && temp < -5)) {
        response = `❄️ Ekstremalne zimno! Czas na pełne uzbrojenie:\n\n**Strój:** Gruba kurtka puchowa lub kożuch, ciepły sweter, termiczna bielizna, wełniane spodnie.\n**Buty:** Ocieplane botki lub śniegowce z antypoślizgową podeszwą.\n**Akcesoria:** Czapka zakrywająca uszy, szalik, rękawiczki (najlepiej z membraną).\n**Styl:** Layering — warstwowanie to klucz do ciepła i stylu!\n\n💡 Wskazówka: Połącz termiczną bieliznę z wełnianym swetrem i puchową kurtką — klasyczny zestaw zimowy.`;
    } else if (temp !== null && temp < 5) {
        response = `🧥 Zimno, ale do przeżycia! Oto co zakładamy:\n\n**Strój:** Kurtka zimowa lub grubszy płaszcz, polar lub gruby sweter, dżinsy lub spodnie z wyściółką.\n**Buty:** Wysokie botki lub skórzane buty, skarpety wełniane.\n**Akcesoria:** Szalik to podstawa! Czapka lub nauszniki, rękawiczki.\n**Styl:** Smart casual z akcentem na warstwowość.${hasRain ? '\n**Deszcz:** Kurtka przeciwdeszczowa lub wodoodporny płaszcz. Parasol do torebki!' : ''}`;
    } else if (temp !== null && temp < 15) {
        response = `🧣 Chłodny dzień — idealna pogoda dla fanów swetrów:\n\n**Strój:** Lekka kurtka lub trencz, sweter lub bluza, dżinsy lub casualowe spodnie.\n**Buty:** Sneakersy lub skórzane buty — tu masz dużo opcji.\n**Akcesoria:** Lekki szalik na wszelki wypadek.${hasRain ? '\n**Deszcz:** Kurtka z membraną lub klasyczny trencz + parasol.' : ''}${hasWind ? '\n**Wiatr:** Postaw kołnierz, sprawdź czy kurtka ma wiatrówkę.' : ''}\n**Styl:** Perfect casual — sweter + trencz + sneakersy to nieśmiertelne combo.`;
    } else if (temp !== null && temp < 25) {
        response = `🌤 Idealna temperatura! Oto propozycja:\n\n**Strój:** Lekka koszula lub bluzka, chinos lub letnia sukienka, lekkie spodnie.\n**Buty:** Sneakersy, loafersy lub sandały — cokolwiek lubisz.\n**Akcesoria:** Okulary przeciwsłoneczne jeśli świeci słońce.${hasRain ? '\n**Deszcz:** Lekka kurtka przeciwdeszczowa + składany parasol.' : ''}\n**Styl:** Casual lub smart casual — doskonały dzień na elegancki but i lekką marynarkę.`;
    } else if (temp !== null && temp >= 25) {
        response = `☀️ Lato pełną gębą! Ubierz się lekko:\n\n**Strój:** Lekka koszulka/bluzka z naturalnych tkanin (bawełna, len), krótkie spodenki lub letnia sukienka/spodnie.\n**Buty:** Sandały, espadryle lub lekkie tenisówki.\n**Akcesoria:** Kapelusz lub czapka z daszkiem, okulary UV, krem SPF 50!\n**Styl:** Summer vibes — lniane tkaniny + sandały + słomkowy kapelusz = gotowe!`;
    } else if (hasRain) {
        response = `🌧 Deszczowy dzień? Nie ma problemu:\n\n**Strój:** Kurtka przeciwdeszczowa lub wodoodporny płaszcz jako warstwa zewnętrzna.\n**Buty:** Gumowe kalosze lub buty z membraną Gore-Tex.\n**Akcesoria:** Parasol kompaktowy (zawsze w torbie!), wodoodporna torba.\n**Styl:** Layering — pod kurtką możesz nosić co chcesz.`;
    } else {
        response = `Hej! Powiedz mi więcej o pogodzie — temperaturę, czy pada, czy wieje? Wtedy dobiorę idealny strój! 🌤`;
    }

    return response;
}

// ---- DISPLAY BOT RESPONSE ----
function displayBotResponse(text) {
    const chatBox = document.getElementById('chat-box');

    const wrapper = document.createElement('div');
    wrapper.className = 'message bot-message';

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = '🤖';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    // Convert markdown-like formatting to HTML
    const formatted = formatBotText(text);
    bubble.innerHTML = formatted;

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);
    chatBox.appendChild(wrapper);

    scrollToBottom();
}

// ---- FORMAT BOT TEXT ----
function formatBotText(text) {
    // Bold
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Italics
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Line breaks
    text = text.replace(/\n\n/g, '<br><br>');
    text = text.replace(/\n/g, '<br>');

    // Detect outfit sections and wrap them
    const sections = ['Strój:', 'Buty:', 'Akcesoria:', 'Styl:', 'Deszcz:', 'Wiatr:'];
    sections.forEach(s => {
        text = text.replace(
            new RegExp(`<strong>${s}</strong>`, 'g'),
            `<span class="section-label">${s}</span>`
        );
    });

    return text;
}

// ---- ADD PLAIN MESSAGE ----
function addMessage(text, type) {
    const chatBox = document.getElementById('chat-box');

    const wrapper = document.createElement('div');
    wrapper.className = `message ${type}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = type === 'user' ? '👤' : '🤖';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;

    if (type === 'user') {
        wrapper.appendChild(bubble);
        wrapper.appendChild(avatar);
    } else {
        wrapper.appendChild(avatar);
        wrapper.appendChild(bubble);
    }

    chatBox.appendChild(wrapper);
    scrollToBottom();
}

// ---- TYPING INDICATOR ----
function showTyping() {
    const id = 'typing-' + Date.now();
    const chatBox = document.getElementById('chat-box');

    const wrapper = document.createElement('div');
    wrapper.className = 'message bot-message typing-indicator';
    wrapper.id = id;

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = '🤖';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);
    chatBox.appendChild(wrapper);
    scrollToBottom();

    return id;
}

function removeTyping(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

// ---- QUICK SEND ----
function sendQuick(text) {
    document.getElementById('user-input').value = text;
    sendMessage();
}

// ---- HANDLE ENTER KEY ----
function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

// ---- AUTO RESIZE TEXTAREA ----
function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

// ---- SCROLL TO BOTTOM ----
function scrollToBottom() {
    const chatBox = document.getElementById('chat-box');
    requestAnimationFrame(() => {
        chatBox.scrollTop = chatBox.scrollHeight;
    });
}

// ---- DARK MODE ----
function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('light', !isDarkMode);
    document.getElementById('theme-icon').textContent = isDarkMode ? '🌙' : '☀️';
    localStorage.setItem('ww_dark', isDarkMode ? '1' : '0');
}

// ---- MODE SWITCHING ----
function setMode(mode) {
    currentMode = mode;

    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');

    // Hide all panels
    document.querySelectorAll('.panel').forEach(p => p.classList.add('hidden'));

    // Show target panel
    const panel = document.getElementById('panel-' + mode);
    if (panel) {
        panel.classList.remove('hidden');
        if (mode === 'history') renderHistoryPanel();
    }

    closeSidebar();
}

// ---- SIDEBAR ----
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
}

// ---- FETCH WEATHER (OpenWeather API) ----
async function fetchWeather() {
    const city = document.getElementById('city-input').value.trim();
    if (!city) return;

    const resultEl = document.getElementById('weather-result');
    resultEl.innerHTML = '<div style="text-align:center;padding:20px"><span class="loading-spinner"></span></div>';

    // Try OpenWeather API (demo key — student should replace)
    const API_KEY = 'TWOJ_KLUCZ_API'; // ← Student replaces this
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pl`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Miasto nie znalezione');
        const data = await res.json();

        const temp = Math.round(data.main.temp);
        const feels = Math.round(data.main.feels_like);
        const desc = data.weather[0].description;
        const humidity = data.main.humidity;
        const wind = Math.round(data.wind.speed * 3.6);
        const icon = getWeatherEmoji(data.weather[0].id);

        // Update header
        document.getElementById('hw-city').textContent = data.name;
        document.getElementById('hw-temp').textContent = `${temp}°C`;

        // Build recommendation via AI
        const weatherDesc = `${city}: ${temp}°C, ${desc}, wiatr ${wind} km/h, wilgotność ${humidity}%`;
        const recommendation = await getAIRecommendation(weatherDesc);

        resultEl.innerHTML = `
            <div class="weather-card">
                <h3>${icon} ${data.name}, ${data.sys.country}</h3>
                <div class="weather-main">
                    <div class="weather-temp">${temp}°C</div>
                    <div class="weather-details">
                        <div class="weather-desc">${desc}</div>
                        <div>Odczuwalna: ${feels}°C</div>
                        <div>Wilgotność: ${humidity}%</div>
                        <div>Wiatr: ${wind} km/h</div>
                    </div>
                </div>
                <div class="recommendation-section">
                    <h4>🧥 Rekomendacja ubioru</h4>
                    <div>${formatBotText(recommendation)}</div>
                </div>
            </div>
        `;

    } catch (err) {
        // If API key not set, use AI-powered text response
        resultEl.innerHTML = `
            <div style="color:var(--text-secondary);font-size:0.9rem">
                <p>⚠️ Aby korzystać z automatycznego pobierania pogody, wpisz swój klucz API OpenWeather w pliku <code>script.js</code>.</p>
                <br>
                <p>Możesz też opisać pogodę ręcznie w czacie — AI dobierze strój na podstawie Twojego opisu!</p>
            </div>
        `;
    }
}

// ---- GET AI RECOMMENDATION ----
async function getAIRecommendation(weatherDesc) {
    try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 1000,
                system: buildSystemPrompt(),
                messages: [{ role: 'user', content: `Pogoda: ${weatherDesc}. Zaproponuj strój.` }]
            })
        });
        const data = await res.json();
        return data.content?.[0]?.text || localBotResponse(weatherDesc);
    } catch {
        return localBotResponse(weatherDesc);
    }
}

// ---- WEATHER EMOJI ----
function getWeatherEmoji(id) {
    if (id >= 200 && id < 300) return '⛈';
    if (id >= 300 && id < 400) return '🌦';
    if (id >= 500 && id < 600) return '🌧';
    if (id >= 600 && id < 700) return '❄️';
    if (id >= 700 && id < 800) return '🌫';
    if (id === 800) return '☀️';
    if (id === 801) return '🌤';
    if (id <= 804) return '☁️';
    return '🌡';
}

// ---- HISTORY ----
function saveToHistory(userMsg, botMsg) {
    const entry = {
        time: new Date().toLocaleString('pl-PL'),
        user: userMsg,
        bot: botMsg.replace(/<[^>]*>/g, '').substring(0, 150) + '...'
    };
    chatHistory.push(entry);
    localStorage.setItem('ww_history', JSON.stringify(chatHistory));
}

function renderHistoryPanel() {
    const list = document.getElementById('history-list');
    if (!list) return;

    if (chatHistory.length === 0) {
        list.innerHTML = '<p class="no-history">Brak historii rozmów. Zacznij chatować!</p>';
        return;
    }

    list.innerHTML = [...chatHistory].reverse().map(e => `
        <div class="history-entry">
            <div class="entry-time">${e.time}</div>
            <div class="entry-user"><strong>Ty:</strong> ${e.user}</div>
            <div class="entry-bot">${e.bot}</div>
        </div>
    `).join('');
}

function clearHistory() {
    if (confirm('Wyczyścić całą historię rozmów?')) {
        chatHistory = [];
        conversationMessages = [];
        localStorage.removeItem('ww_history');
        renderHistoryPanel();

        // Clear chat box and re-add welcome
        const chatBox = document.getElementById('chat-box');
        chatBox.innerHTML = '';
        showWelcome();
        document.getElementById('quick-chips').style.display = 'flex';
    }
}

// ---- LOCAL STORAGE ----
function loadFromStorage() {
    const savedHistory = localStorage.getItem('ww_history');
    if (savedHistory) {
        try { chatHistory = JSON.parse(savedHistory); } catch {}
    }

    const darkPref = localStorage.getItem('ww_dark');
    if (darkPref === '0') {
        isDarkMode = false;
        document.body.classList.add('light');
        document.getElementById('theme-icon').textContent = '☀️';
    }
}

// ---- CSS ADDITIONS for section labels ----
const style = document.createElement('style');
style.textContent = `
.section-label {
    display: inline-block;
    color: var(--accent);
    font-weight: 600;
    font-size: 0.82rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-right: 4px;
}
code {
    background: var(--bg-input);
    border: 1px solid var(--border);
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 0.85em;
    font-family: monospace;
}
`;
document.head.appendChild(style);
