import { yandex } from './yandexSDK.js';

const STORAGE_KEY = 'guild_shop_save_v1';
const CLOUD_SYNC_INTERVAL = 5000;

export function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

const DEFAULT_STATE = {
    hasSave: false,
    coins: 1000,
    shopLevel: 1,
    chestLevel: 1,
    activeBuffs: [],
    inventory: [
        {
            u: 1,
            k: 36,
            r: 1,
            m: 0,
            q: 0,
            x: 1,
            y: 0,
            b: [[1, 1]],
            l: 'c',
            s: 0
        }
    ],
    language: null,
    lastVisitDate: '',
    hasDailyReward: false,
    timestamp: 0
};


function cloneDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

class StorageManager {
    constructor() {
        this.state = cloneDefaultState();
        this.lastCloudSync = 0;
        this.syncTimer = null;
        this.hasPendingCloudSync = false;
        this.isLocked = false;
        this._bindPageHide();
    }

    _bindPageHide() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.hasPendingCloudSync) {
                this._flushCloudSync();
            }
        });
    }

    async load() {
        let localData = null;
        let cloudData = null;

        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) localData = JSON.parse(raw);
        } catch (e) {
            console.warn('[Storage] Ошибка чтения localStorage:', e);
        }

        if (yandex.player) {
            try {
                const data = await yandex.player.getData([STORAGE_KEY]);
                if (data && data[STORAGE_KEY]) {
                    cloudData = data[STORAGE_KEY];
                }
            } catch (e) {
                console.warn('[Storage] Ошибка чтения из облака Яндекса:', e);
            }
        }

        if (localData && cloudData) {
            this.state = (cloudData.timestamp > localData.timestamp) ? cloudData : localData;
        } else {
            this.state = cloudData || localData || cloneDefaultState();
        }

        // Если это первый запуск или старое сохранение без даты визита — фиксируем сегодня
        if (!this.state.lastVisitDate) {
            this.state.lastVisitDate = getTodayStr();
            this.state.hasDailyReward = false;
        }

        if (this.state.hasSave && yandex.isAuthorized()) {
            yandex.submitLeaderboardScore(this.getLeaderboardScore());
        }


        return this.state;

    }

    save(newData = {}, immediateCloud = false) {
        if (this.isLocked) return;
        this.state = {
            ...this.state,
            ...newData,
            timestamp: Date.now()
        };

        let localSaved = false;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
            localSaved = true;
        } catch (e) {
            console.warn('[Storage] localStorage переполнен или недоступен:', e);
        }

        if (!yandex.player) return;

        if (immediateCloud || !localSaved) {
            this._flushCloudSync();
        } else {
            this._scheduleCloudSync();
        }
    }

    _scheduleCloudSync() {
        this.hasPendingCloudSync = true;
        const now = Date.now();
        const timeSinceLastSync = now - this.lastCloudSync;

        if (timeSinceLastSync >= CLOUD_SYNC_INTERVAL) {
            this._flushCloudSync();
        } else if (!this.syncTimer) {
            const delay = CLOUD_SYNC_INTERVAL - timeSinceLastSync;
            this.syncTimer = setTimeout(() => {
                this._flushCloudSync();
            }, delay);
        }
    }

    async _flushCloudSync() {
        if (this.isLocked) return;
        if (this.syncTimer) {
            clearTimeout(this.syncTimer);
            this.syncTimer = null;
        }
        this.hasPendingCloudSync = false;
        this.lastCloudSync = Date.now();

        if (!yandex.player) return;

        try {
            await yandex.player.setData({ [STORAGE_KEY]: this.state }, true);
            if (this.state.hasSave) {
                await yandex.submitLeaderboardScore(this.getLeaderboardScore());
            }
        } catch (e) {
            console.warn('[Storage] Ошибка записи в облако Яндекса:', e);
        }

    }

    get() {
        return this.state;
    }

    hasSave() {
        return Boolean(this.state.hasSave);
    }

    getLeaderboardScore() {
        const rank = Math.max(1, Math.floor(Number(this.state.shopLevel) || 1));
        const coins = Math.min(9999999, Math.max(0, Math.floor(Number(this.state.coins) || 0)));
        return rank * 10000000 + coins;
    }


    reset() {
        const currentLang = this.state.language;
        const fresh = cloneDefaultState();
        fresh.musicOn = this.state.musicOn;
        fresh.sfxOn = this.state.sfxOn;
        fresh.hasSave = true;
        fresh.language = currentLang;
        fresh.lastVisitDate = getTodayStr();
        fresh.hasDailyReward = false;
        fresh.timestamp = Date.now();
        this.state = fresh;
        this.save(this.state, true);
    }

}

export const storage = new StorageManager();
