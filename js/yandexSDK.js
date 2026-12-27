import { audio } from './audio.js';

const LEADERBOARD_NAME = 'mainleaderboard';


class YandexWrapper {
    constructor() {
        this.ysdk = null;
        this.player = null;
        this.isInitialized = false;
        this.isAdShowing = false;

        // Кулдауны рекламы (в миллисекундах)
        this.INTERSTITIAL_COOLDOWN = 5 * 60 * 1000; // 3 минуты
        this.REWARDED_COOLDOWN = 1 * 60 * 1000;     // 1 минута

        // Ставим так, чтобы первая реклама была доступна сразу (или сдвиньте на Date.now(), если нужно ждать со старта)
        this.lastInterstitialTime = Date.now();
        this.lastRewardedTime = 0;
    }

    _setAdLock(locked) {
        this.isAdShowing = locked;
        clearTimeout(this._adLockTimer);
        if (document.body) {
            document.body.style.pointerEvents = locked ? 'none' : '';
        }
        if (locked) {
            this._adLockTimer = setTimeout(() => {
                this._setAdLock(false);
                audio.resumeAll();
            }, 45000);
        }
    }


    async init() {
        if (typeof window.YaGames === 'undefined') {
            console.warn('[YandexSDK] SDK не найден. Работаем в локальном режиме.');
            return false;
        }

        try {
            this.ysdk = await window.YaGames.init();
            this.isInitialized = true;

            // Инициализируем игрока для облачных сохранений (без обязательной авторизации)
            try {
                this.player = await this.ysdk.getPlayer({ scopes: false });
            } catch (e) {
                console.warn('[YandexSDK] Не удалось получить объект игрока:', e);
            }

            // Подписка на системную паузу от Яндекса
            if (this.ysdk.on) {
                this.ysdk.on('game_api_pause', () => audio.pauseAll());
                this.ysdk.on('game_api_resume', () => audio.resumeAll());
            }

            return true;
        } catch (error) {
            console.error('[YandexSDK] Ошибка инициализации:', error);
            return false;
        }
    }

    // Обязательный вызов после полной загрузки ресурсов игры
    gameReady() {
        if (this.isInitialized && this.ysdk?.features?.LoadingAPI) {
            this.ysdk.features.LoadingAPI.ready();
        }
    }

    // Получение языка из среды Яндекса с фолбэком на браузер
    getLanguage() {
        let lang = 'ru';
        if (this.isInitialized && this.ysdk?.environment?.i18n?.lang) {
            lang = this.ysdk.environment.i18n.lang;
        } else if (navigator.language) {
            lang = navigator.language.slice(0, 2).toLowerCase();
        }
        return ['ru', 'en', 'tr'].includes(lang) ? lang : 'en';
    }

    // Межстраничная реклама (не чаще 1 раза в 5 минут)
    showInterstitial(onComplete = () => {}) {
        if (this.isAdShowing) return;

        const now = Date.now();
        if (now - this.lastInterstitialTime < this.INTERSTITIAL_COOLDOWN) {
            onComplete();
            return;
        }

        if (!this.isInitialized || !this.ysdk?.adv) {
            console.log('[Mock SDK] Показ межстраничной рекламы');
            this.lastInterstitialTime = now;
            onComplete();
            return;
        }

        this._setAdLock(true);

        this.ysdk.adv.showFullscreenAdv({
            callbacks: {
                onOpen: () => {
                    this.lastInterstitialTime = Date.now();
                    audio.pauseAll();
                },
                onClose: (wasShown) => {
                    this._setAdLock(false);
                    audio.resumeAll();
                    this.lastInterstitialTime = Date.now();
                    /*if (wasShown) {
                        this.lastInterstitialTime = Date.now();
                    }*/
                    onComplete();
                },
                onError: (error) => {
                    console.warn('[YandexSDK] Ошибка межстраничной рекламы:', error);
                    this._setAdLock(false);
                    audio.resumeAll();
                    onComplete();
                }
            }
        });
    }

    // Проверка доступности рекламы за вознаграждение (для UI кнопки в лавке)
    canShowRewarded() {
        return !this.isAdShowing && (Date.now() - this.lastRewardedTime) >= this.REWARDED_COOLDOWN;
    }

    // Реклама за вознаграждение (не чаще 1 раза в 3 минуты)
    showRewarded(onReward, onClose = () => {}) {
        if (this.isAdShowing) return;

        const now = Date.now();
        if (!this.canShowRewarded()) {
            console.log('[YandexSDK] Кулдаун наградной рекламы еще не прошел');
            onClose();
            return;
        }

        if (!this.isInitialized || !this.ysdk?.adv) {
            console.log('[Mock SDK] Просмотр рекламы за награду успешен');
            this.lastRewardedTime = now;
            if (onReward) onReward();
            onClose();
            return;
        }

        this._setAdLock(true);

        this.ysdk.adv.showRewardedVideo({
            callbacks: {
                onOpen: () => {
                    audio.pauseAll();
                },
                onRewarded: () => {
                    this.lastRewardedTime = Date.now();
                    if (onReward) onReward();
                },
                onClose: () => {
                    this._setAdLock(false);
                    audio.resumeAll();
                    onClose();
                },
                onError: (error) => {
                    console.warn('[YandexSDK] Ошибка наградной рекламы:', error);
                    this._setAdLock(false);
                    audio.resumeAll();
                    onClose();
                }
            }
        });
    }

    // Проверка, авторизован ли игрок в Яндексе
    /*
    isAuthorized() {
        if (!this.player) return false;
        // В Яндекс SDK метод getMode() возвращает 'lite' для неавторизованных игроков
        return this.player.getMode && this.player.getMode() !== 'lite';
    }*/

     // Проверка, авторизован ли игрок в Яндексе
    isAuthorized() {
        if (!this.player) return false;
        if (typeof this.player.isAuthorized === 'function') {
            return this.player.isAuthorized();
        }
        return typeof this.player.getMode === 'function' && this.player.getMode() !== 'lite';
    }
       

    // Вызов диалога авторизации Яндекса
    async openAuthDialog() {
        if (!this.isInitialized || !this.ysdk?.auth) {
            console.log('[Mock SDK] Открытие окна авторизации Яндекса');
            return false;
        }

        try {
            await this.ysdk.auth.openAuthDialog();
            // После успешного входа переполучаем объект игрока
            this.player = await this.ysdk.getPlayer({ scopes: false });
            return this.isAuthorized();
        } catch (e) {
            console.warn('[YandexSDK] Игрок закрыл окно авторизации или произошла ошибка:', e);
            return false;
        }
    }


    // Отправка рекорда в лидерборд Яндекса (только для авторизованных игроков)
    async submitLeaderboardScore(score) {
        const safeScore = Math.max(0, Math.floor(Number(score) || 0));
        if (!this.isInitialized || !this.ysdk?.leaderboards || !this.isAuthorized()) {
            return false;
        }

        try {
            await this.ysdk.leaderboards.setScore(LEADERBOARD_NAME, safeScore);
            return true;
        } catch (e) {
            console.warn('[YandexSDK] Ошибка отправки рекорда в лидерборд:', e);
            return false;
        }
    }

    // Получение топ-10 игроков и позиции текущего игрока (с заглушкой для локалки)
    async getLeaderboardEntries() {
        if (!this.isInitialized || !this.ysdk?.leaderboards) {
            return {
                isMock: true,
                userRank: 4,
                entries: [
                    { rank: 1, name: 'Мастер Аурелион', score: 140085400, isUser: false },
                    { rank: 2, name: 'Купец Валтор', score: 110042100, isUser: false },
                    { rank: 3, name: 'Леди Селеста', score: 80019300, isUser: false },
                    { rank: 4, name: 'Вы (Тест)', score: 30004500, isUser: true },
                    { rank: 5, name: 'Бродяга Гил', score: 10001200, isUser: false }
                ]
            };
        }

        try {
            const res = await this.ysdk.leaderboards.getEntries(LEADERBOARD_NAME, {
                quantityTop: 10,
                includeUser: true,
                quantityAround: 1
            });

            const entries = (res.entries || []).map(item => ({
                rank: item.rank,
                name: item.player?.publicName || '---',
                score: item.score || 0,
                isUser: Boolean(res.userRank && item.rank === res.userRank)
            }));

            return {
                isMock: false,
                userRank: res.userRank || 0,
                entries
            };
        } catch (e) {
            console.warn('[YandexSDK] Ошибка загрузки лидерборда:', e);
            return { isMock: false, userRank: 0, entries: [] };
        }
    }



}

export const yandex = new YandexWrapper();
