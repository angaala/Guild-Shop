import { storage } from './storage.js';
import { screens } from './screens.js';

class HudManager {
    constructor() {
        this.balanceTimer = null;
        this.chestTimer = null;
        this.lastCoins = null;
    }

    init() {
        this.container = document.getElementById('top-hud');
        this.balanceRow = document.querySelector('.hud-balance-row');
        this.coinsText = document.getElementById('hud-coins-val');
        this.navButtons = Array.from(document.querySelectorAll('.hud-nav-btn'));
        this.chestBtn = document.querySelector('.hud-nav-btn[data-target="chest"]');

        this.navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-target');
                screens.goTo(target);
            });
        });

        this.lastCoins = storage.get().coins ?? 1000;
        this.updateBalance(false);
    }

    // Показываем верхнюю панель только на экранах Лавки и Сундука
    syncScreen(screenName) {
        if (screenName === 'menu') {
            this.container.classList.add('hidden');
        } else {
            this.container.classList.remove('hidden');
            this.updateBalance(false);
        }

        this.navButtons.forEach(btn => {
            const target = btn.getAttribute('data-target');
            btn.classList.toggle('active', target === screenName);
        });
    }

    updateBalance(showDelta = true) {
        if (!this.coinsText) return;
        const currentCoins = storage.get().coins ?? 1000;
        this.coinsText.textContent = currentCoins;

        if (showDelta && this.lastCoins !== null && currentCoins !== this.lastCoins) {
            const diff = currentCoins - this.lastCoins;
            this._spawnCoinDelta(diff);
        }

        this.lastCoins = currentCoins;
    }

    _spawnCoinDelta(diff) {
        if (!this.balanceRow || !this.coinsText || diff === 0) return;

        // Убираем предыдущую всплывающую цифру, если операции идут быстро подряд
        const oldDelta = this.balanceRow.querySelector('.hud-coin-delta');
        if (oldDelta) oldDelta.remove();

        const el = document.createElement('span');
        el.className = `hud-coin-delta ${diff > 0 ? 'plus' : 'minus'}`;
        el.textContent = diff > 0 ? `+${diff}` : `${diff}`;

        this.coinsText.after(el);
        el.addEventListener('animationend', () => el.remove(), { once: true });
    }

    /* _spawnCoinDelta(diff) {
        if (!this.balanceRow || diff === 0) return;

        // Убираем предыдущую всплывающую цифру, если операции идут быстро подряд
        const oldDelta = this.balanceRow.querySelector('.hud-coin-delta');
        if (oldDelta) oldDelta.remove();

        const el = document.createElement('span');
        el.className = `hud-coin-delta ${diff > 0 ? 'plus' : 'minus'}`;
        el.textContent = diff > 0 ? `+${diff}` : `${diff}`;

        this.balanceRow.appendChild(el);
        el.addEventListener('animationend', () => el.remove(), { once: true });
    }
    */

    // Подсветка баланса красным на 1.5 сек при нехватке золота
    flashBalanceError() {
        if (!this.balanceRow) return;
        this.balanceRow.classList.add('flash-error');
        clearTimeout(this.balanceTimer);
        this.balanceTimer = setTimeout(() => {
            this.balanceRow.classList.remove('flash-error');
        }, 1500);
    }

    // Подсветка кнопки сундука красным на 1.5 сек при нехватке места
    flashChestError() {
        if (!this.chestBtn) return;
        this.chestBtn.classList.remove('flash-success');
        this.chestBtn.classList.add('flash-error');
        clearTimeout(this.chestTimer);
        this.chestTimer = setTimeout(() => {
            this.chestBtn.classList.remove('flash-error');
        }, 1500);
    }

        // Подсветка кнопки сундука золотом на 0.35 сек при покупке предмета в сундук
    flashChestSuccess() {
        if (!this.chestBtn) return;
        this.chestBtn.classList.remove('flash-error');
        this.chestBtn.classList.add('flash-success');
        clearTimeout(this.chestTimer);
        this.chestTimer = setTimeout(() => {
            this.chestBtn.classList.remove('flash-success');
        }, 350);
    }


}

export const hud = new HudManager();
