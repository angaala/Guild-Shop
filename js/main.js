import { yandex } from './yandexSDK.js';
import { storage } from './storage.js';
import { i18n } from './localization.js';
import { screens } from './screens.js';
import { audio } from './audio.js';
import { menuScreen } from './menuScreen.js';
import { hud } from './hud.js';
import { chestScreen } from './chestScreen.js';
import { shopScreen } from './shopScreen.js';
import { lootGenerator } from './lootGenerator.js';
import { gameLogic } from './gameLogic.js';
import { CHEST_LEVELS } from './lootData.js';

async function bootstrap() {
    // 1. Инициализируем обертку Яндекс SDK
    await yandex.init();

    // 2. Загружаем сохранения (localStorage -> Облако)
    const savedState = await storage.load();

    // 3. Определяем язык (из сохранения или от Яндекса)
    const initialLang = savedState.language || yandex.getLanguage();
    i18n.setLanguage(initialLang, false);

    initSingleTabGuard();

    // 4. Инициализируем экраны и верхнюю панель навигации
    menuScreen.init();
    hud.init();
    chestScreen.init();
    shopScreen.init();
    startWatchdog();

    // 5. Запрещаем стандартное контекстное меню
    document.addEventListener('contextmenu', e => e.preventDefault());

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
        }
    });


    // 6. Сообщаем Яндексу, что игра полностью загружена
    yandex.gameReady();

    // 7. Запускаем фоновую музыку
    audio.playMusic();
}

// Экспортируем модули в window для удобной отладки в консоли браузера
window.gameAPI = { yandex, storage, i18n, screens, audio, menuScreen, hud, chestScreen, shopScreen, lootGenerator, gameLogic };

window.cheatcode = function(code) {
    const cmd = String(code || '').trim().toLowerCase();
    const state = storage.get();

    if (cmd === 'gold') {
        const newCoins = (state.coins || 0) + 10000;
        storage.save({ coins: newCoins });
        hud.updateBalance();
        shopScreen.render();
        console.log(`[Cheat] +10000 золота. Баланс: ${newCoins}`);
        return true;
    }

    if (cmd === 'super') {
        const newCoins = (state.coins || 0) + 1000000;
        storage.save({ coins: newCoins });
        hud.updateBalance();
        shopScreen.render();
        console.log(`[Cheat] +1000000 золота. Баланс: ${newCoins}`);
        return true;
    }    

    if (cmd === 'chest') {
        const currentLvl = state.chestLevel || 1;
        /*if (currentLvl >= 3) {
            console.warn('[Cheat] Сундук уже максимального уровня (3)!');
            return false;
        }*/
        if (!CHEST_LEVELS[currentLvl + 1]) {
            console.warn(`[Cheat] Сундук уже максимального уровня (${currentLvl})!`);
            return false;
        }       
        const oldDims = gameLogic.getChestDimensions();
        const nextLvl = currentLvl + 1;
        state.chestLevel = nextLvl;

        const newDims = gameLogic.getChestDimensions();
        if (newDims.w !== oldDims.w) {
            gameLogic.autoSortChest(true);
        }

        storage.save({
            chestLevel: nextLvl,
            inventory: state.inventory
        });
        chestScreen.render();
        console.log(`[Cheat] Уровень сундука повышен до ${nextLvl}`);
        return true;
    }

    if (cmd === 'amulet') {
        const cheatAmulet = {
            u: Date.now() * 1000 + Math.floor(Math.random() * 1000),
            k: 36,
            r: 6,
            m: 0,
            q: 0,
            x: 5,
            y: 0,
            b: Array.of(Array.of(4, 3), Array.of(5, 3)),
            l: 's',
            s: 0
        };

        const placed = gameLogic.tryPlacePurchasedItem(cheatAmulet);
        if (!placed) {
            console.warn('[Cheat] В сундуке нет места для амулета!');
            return false;
        }

        storage.save({ inventory: storage.get().inventory });
        chestScreen.render();
        shopScreen.render();
        console.log('[Cheat] Уникальный амулет расширения (+3×3) добавлен в сундук!');
        return true;
    }

    console.warn(`[Cheat] Неизвестный чит-код: "${code}". Доступны: gold, chest, amulet`);
    return false;
};

let watchdogTimerId = null;

function lockDuplicateTab() {
    storage.isLocked = true;
    if (watchdogTimerId) {
        clearInterval(watchdogTimerId);
        watchdogTimerId = null;
    }

if (audio) audio.pauseAll();    
    /*
    if (audio && audio.bgMusic) {
        audio.bgMusic.pause();
    }*/

    if (document.getElementById('duplicate-tab-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'duplicate-tab-modal';
    modal.className = 'modal-overlay';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div class="modal-box">
            <h3>${i18n.t('modal_tab_title')}</h3>
            <p>${i18n.t('modal_tab_text')}</p>
            <div class="modal-actions">
                <button id="btn-reload-tab" class="menu-btn primary">${i18n.t('btn_reload')}</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('btn-reload-tab').addEventListener('click', () => {
        window.location.reload();
    });
}

function initSingleTabGuard() {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('guild_shop_single_tab');

    // Сообщаем другим вкладкам, что открыта новая активная вкладка
    channel.postMessage('TAB_OPENED');

    channel.onmessage = (event) => {
        if (event.data === 'TAB_OPENED') {
            lockDuplicateTab();
        }
    };
}


function startWatchdog() {
    watchdogTimerId = setInterval(() => {
        const state = storage.get();
        // Не начисляем золото и не трогаем сундук, если игрок сидит в стартовом меню
        const menuScreenEl = document.getElementById('screen-menu');
        if (menuScreenEl && menuScreenEl.classList.contains('active')) {
            return;
        }

        // 1. Проверка наложений в сундуке
        const { w, h } = gameLogic.getChestDimensions();
        const items = gameLogic.getItemsByLocation('c');
        const occupied = new Set();
        let hasOverlap = false;

        for (const item of items) {
            const startX = item.slot % w;
            const startY = Math.floor(item.slot / w);

            for (let dy = 0; dy < item.h; dy++) {
                for (let dx = 0; dx < item.w; dx++) {
                    const cx = startX + dx;
                    const cy = startY + dy;
                    const key = `${cx},${cy}`;

                    if (cx >= w || cy >= h || occupied.has(key)) {
                        hasOverlap = true;
                        break;
                    }
                    occupied.add(key);
                }
                if (hasOverlap) break;
            }
            if (hasOverlap) break;
        }

        if (hasOverlap) {
            gameLogic.autoSortChest();
            const chestScreenEl = document.getElementById('screen-chest');
            if (chestScreenEl && chestScreenEl.classList.contains('active')) {
                chestScreen.render();
            }
        }

        // 2. Защита от софт-лока: +10 золота раз в минуту
        const newCoins = (state.coins || 0) + 10;
        storage.save({ coins: newCoins });
        hud.updateBalance();
    }, 60000);
}


const returnToMenuOnHide = () => {
    if (yandex.isAdShowing) return; // Не выходим в меню, если открылась реклама Яндекса
    screens.goTo('menu', true); // Замените на имя вашей функции переключения экранов в main.js
};

document.addEventListener('visibilitychange', () => {
    if (document.hidden) returnToMenuOnHide();
});

window.addEventListener('blur', returnToMenuOnHide);


window.addEventListener('DOMContentLoaded', bootstrap);
