const tg = window.Telegram.WebApp;

// Инициализация Telegram Web App
tg.ready();
tg.expand();

// Получаем ВСЕ данные пользователя из Telegram
const user = tg.initDataUnsafe?.user || {};
const queryId = tg.initDataUnsafe?.query_id || '';
const authDate = tg.initDataUnsafe?.auth_date || '';

// Элементы страницы
const elements = {
    avatar: document.getElementById('avatar'),
    name: document.getElementById('name'),
    username: document.getElementById('username'),
    userId: document.getElementById('userId'),
    language: document.getElementById('language'),
    isPremium: document.getElementById('isPremium'),
    authDate: document.getElementById('authDate'),
    queryId: document.getElementById('queryId'),
    chatType: document.getElementById('chatType'),
    chatTitle: document.getElementById('chatTitle')
};

// Обновляем интерфейс реальными данными из Telegram
function updateUIWithTelegramData() {
    console.log('Telegram User Data:', user);
    console.log('Full initDataUnsafe:', tg.initDataUnsafe);
    
    // Аватарка с первой буквой имени
    if (user.first_name) {
        elements.avatar.textContent = user.first_name.charAt(0).toUpperCase();
        elements.avatar.style.background = getRandomGradient();
    }
    
    // Основная информация
    elements.name.textContent = user.first_name || 'Пользователь';
    if (user.last_name) {
        elements.name.textContent += ' ' + user.last_name;
    }
    
    // Юзернейм
    if (user.username) {
        elements.username.textContent = `@${user.username}`;
        elements.username.style.display = 'block';
    }
    
    // ID пользователя
    elements.userId.textContent = `ID: ${user.id || 'Неизвестно'}`;
    
    // Язык
    elements.language.textContent = `Язык: ${user.language_code || 'Не указан'}`;
    
    // Premium статус
    elements.isPremium.textContent = user.is_premium ? '✅ Premium' : '❌ Обычный';
    elements.isPremium.style.color = user.is_premium ? '#4CAF50' : '#f44336';
    
    // Дата авторизации
    if (authDate) {
        const date = new Date(authDate * 1000);
        elements.authDate.textContent = `Авторизация: ${date.toLocaleString('ru-RU')}`;
    }
    
    // Query ID (уникальный для каждого запуска)
    if (queryId) {
        elements.queryId.textContent = `Query ID: ${queryId.slice(0, 10)}...`;
    }
    
    // Информация о чате (если есть)
    if (tg.initDataUnsafe?.chat_type) {
        elements.chatType.textContent = `Тип чата: ${tg.initDataUnsafe.chat_type}`;
    }
    
    if (tg.initDataUnsafe?.chat_title) {
        elements.chatTitle.textContent = `Название: ${tg.initDataUnsafe.chat_title}`;
    }
    
    // Добавляем фото профиля если доступно
    if (user.photo_url) {
        elements.avatar.innerHTML = `<img src="${user.photo_url}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;">`;
    }
}

// Генерирует случайный градиент для аватарки
function getRandomGradient() {
    const gradients = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    ];
    return gradients[Math.floor(Math.random() * gradients.length)];
}

// Функция для показа всех данных (для отладки)
function showAllData() {
    const debugInfo = document.getElementById('debugInfo');
    if (debugInfo) {
        debugInfo.innerHTML = `
            <h3>Все данные от Telegram:</h3>
            <pre style="background:#f5f5f5;padding:10px;border-radius:5px;font-size:12px;max-height:200px;overflow:auto;">
${JSON.stringify(tg.initDataUnsafe, null, 2)}
            </pre>
        `;
    }
}

// Кнопка "Назад" в Telegram
function setupBackButton() {
    if (tg.platform !== 'tdesktop' && tg.platform !== 'macos') {
        tg.BackButton.show();
        tg.BackButton.onClick(() => {
            tg.close();
        });
    }
}

// Кнопка действий в боте
function setupActionButtons() {
    // Кнопка "Обновить"
    document.getElementById('refreshBtn')?.addEventListener('click', () => {
        tg.HapticFeedback.impactOccurred('light');
        tg.showAlert('Данные обновлены!');
        updateUIWithTelegramData();
    });
    
    // Кнопка "Скопировать ID"
    document.getElementById('copyIdBtn')?.addEventListener('click', () => {
        navigator.clipboard.writeText(user.id || '');
        tg.showPopup({
            title: 'Скопировано!',
            message: `ID ${user.id} скопирован в буфер`,
            buttons: [{ type: 'ok' }]
        });
        tg.HapticFeedback.impactOccurred('medium');
    });
    
    // Кнопка "Поделиться"
    document.getElementById('shareBtn')?.addEventListener('click', () => {
        tg.shareUrl = `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent('Посмотри мой профиль в боте!')}`;
        tg.HapticFeedback.impactOccurred('heavy');
    });
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    console.log('Mini App загружен!');
    
    // Обновляем интерфейс данными из Telegram
    updateUIWithTelegramData();
    
    // Настраиваем кнопки
    setupBackButton();
    setupActionButtons();
    
    // Показываем все данные (опционально)
    // showAllData();
    
    // Изменяем тему если нужно
    if (tg.colorScheme === 'dark') {
        document.body.classList.add('dark-theme');
    }
    
    // Отслеживаем изменение темы
    tg.onEvent('themeChanged', () => {
        document.body.classList.toggle('dark-theme', tg.colorScheme === 'dark');
    });
    
    // Вибрация при открытии
    tg.HapticFeedback.impactOccurred('soft');
});