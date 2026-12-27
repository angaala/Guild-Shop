import { yandex } from './yandexSDK.js';
import { storage } from './storage.js';
import { i18n } from './localization.js';
import { audio } from './audio.js';
import { screens } from './screens.js';
import { hud } from './hud.js';

class MenuScreen {
    constructor() {
        this.isMusicOn = true;
        this.isSfxOn = true;
    }

    init() {
        this.btnAuth = document.getElementById('btn-yandex-auth');
        this.btnContinue = document.getElementById('btn-continue');
        this.btnNewGame = document.getElementById('btn-new-game');
        this.btnHowTo = document.getElementById('btn-how-to-play');

        this.btnMusic = document.getElementById('btn-toggle-music');
        this.btnSfx = document.getElementById('btn-toggle-sfx');

        const saved = storage.get();
        this.isMusicOn = saved.musicOn !== false;
        this.isSfxOn = saved.sfxOn !== false;
        audio.setMusicMute(!this.isMusicOn);
        audio.setSfxMute(!this.isSfxOn);

        
        this.langButtons = document.querySelectorAll('.lang-btn');
        
        this.modal = document.getElementById('new-game-modal');
        this.btnConfirmNew = document.getElementById('btn-confirm-new-game');
        this.btnCancelNew = document.getElementById('btn-cancel-new-game');

        this.howToModal = document.getElementById('how-to-play-modal');
        this.btnCloseHowTo = document.getElementById('btn-close-howto');        

        this.btnLeaderboard = document.getElementById('btn-leaderboard');
        this.lbModal = document.getElementById('leaderboard-modal');
        this.lbList = document.getElementById('leaderboard-list');
        this.lbAuthHint = document.getElementById('leaderboard-auth-hint');
        this.btnCloseLb = document.getElementById('btn-close-leaderboard');


        this._bindEvents();
        this.refresh();
    }

    _bindEvents() {
        // Авторизация в Яндексе
        this.btnAuth.addEventListener('click', async () => {
            const success = await yandex.openAuthDialog();
            if (success) {
                await storage.load();
                this.refresh();
            }
        });

        // Продолжить игру
        this.btnContinue.addEventListener('click', () => {
            screens.goTo('shop', true);
        });

        // Новая игра
        this.btnNewGame.addEventListener('click', () => {
            if (storage.hasSave()) {
                this.modal.classList.remove('hidden');
            } else {
                this._startNewGame();
            }
        });

        // Подтверждение сброса в попапе
        this.btnConfirmNew.addEventListener('click', () => {
            this.modal.classList.add('hidden');
            this._startNewGame();
        });

        // Отмена в попапе
        this.btnCancelNew.addEventListener('click', () => {
            this.modal.classList.add('hidden');
        });

        // Вкл / Выкл звука
        /*this.btnSound.addEventListener('click', () => {
            this.isSoundOn = !this.isSoundOn;
            audio.setUserMute(!this.isSoundOn);
            if (this.isSoundOn) {
                audio.playMusic();
            }
            this._updateSoundButtonText();
        });*/

        if (this.btnMusic) {
            this.btnMusic.addEventListener('click', () => {
                this.isMusicOn = !this.isMusicOn;
                audio.setMusicMute(!this.isMusicOn);
                if (this.isMusicOn) {
                    audio.playMusic();
                }
                storage.save({ musicOn: this.isMusicOn });
                this._updateSoundButtonText();
            });
        }

        if (this.btnSfx) {
            this.btnSfx.addEventListener('click', () => {
                this.isSfxOn = !this.isSfxOn;
                audio.setSfxMute(!this.isSfxOn);
                if (this.isSfxOn) {
                    audio.playBuy(true);
                }
                storage.save({ sfxOn: this.isSfxOn });
                this._updateSoundButtonText();
            });
        }


        // Выбор языка
        this.langButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                i18n.setLanguage(btn.dataset.lang, true);
                this.refresh();
            });
        });

        if (this.btnHowTo && this.howToModal) {
            this.btnHowTo.addEventListener('click', () => {
                this.howToModal.classList.remove('hidden');
            });
        }

        if (this.btnCloseHowTo && this.howToModal) {
            this.btnCloseHowTo.addEventListener('click', () => {
                this.howToModal.classList.add('hidden');
            });
        }

        if (this.howToModal) {
            this.howToModal.addEventListener('click', (e) => {
                if (e.target === this.howToModal) {
                    this.howToModal.classList.add('hidden');
                }
            });
        }



        if (this.btnLeaderboard && this.lbModal) {
            this.btnLeaderboard.addEventListener('click', () => {
                this._openLeaderboard();
            });
        }

        if (this.btnCloseLb && this.lbModal) {
            this.btnCloseLb.addEventListener('click', () => {
                this.lbModal.classList.add('hidden');
            });
        }

        if (this.lbModal) {
            this.lbModal.addEventListener('click', (e) => {
                if (e.target === this.lbModal) {
                    this.lbModal.classList.add('hidden');
                }
            });
        }



    }

    _startNewGame() {
        storage.reset();
        this.refresh();
        hud.lastCoins = storage.get().coins;
        screens.goTo('shop', true);
    }

        _updateSoundButtonText() {
        if (this.btnMusic) {
            this.btnMusic.textContent = i18n.t(this.isMusicOn ? 'music_on' : 'music_off');
        }
        if (this.btnSfx) {
            this.btnSfx.textContent = i18n.t(this.isSfxOn ? 'sfx_on' : 'sfx_off');
        }
    }


    /*
    _updateSoundButtonText() {
        this.btnSound.textContent = i18n.t(this.isSoundOn ? 'sound_on' : 'sound_off');
    }*/

    async _openLeaderboard() {
        if (!this.lbModal || !this.lbList) return;

        this.lbList.innerHTML = `<div class="lb-empty">${i18n.t('lb_loading')}</div>`;
        if (this.lbAuthHint) {
            this.lbAuthHint.classList.toggle('hidden', yandex.isAuthorized());
        }
        this.lbModal.classList.remove('hidden');

        const data = await yandex.getLeaderboardEntries();
        this.lbList.innerHTML = '';

        if (!data.entries || data.entries.length === 0) {
            const emptyEl = document.createElement('div');
            emptyEl.className = 'lb-empty';
            emptyEl.textContent = i18n.t('lb_empty');
            this.lbList.appendChild(emptyEl);
            return;
        }

        for (const entry of data.entries) {
            const row = document.createElement('div');
            row.className = 'lb-row';
            if (entry.rank <= 3) row.classList.add(`top-${entry.rank}`);
            if (entry.isUser) row.classList.add('is-user');

            const rankSpan = document.createElement('span');
            rankSpan.className = 'lb-rank';
            rankSpan.textContent = `#${entry.rank}`;

            const nameSpan = document.createElement('span');
            nameSpan.className = 'lb-name';
            const rawName = (entry.name && entry.name !== '---') ? entry.name : i18n.t('lb_anon');
            nameSpan.textContent = rawName;

            const merchantRank = Math.max(1, Math.floor(entry.score / 10000000));
            const goldAmount = entry.score % 10000000;
            const scoreSpan = document.createElement('span');
            scoreSpan.className = 'lb-score';
            scoreSpan.textContent = i18n.t('lb_score_fmt')
                .replace('{rank}', merchantRank)
                .replace('{gold}', goldAmount);

            row.appendChild(rankSpan);
            row.appendChild(nameSpan);
            row.appendChild(scoreSpan);
            this.lbList.appendChild(row);
        }
    }


    refresh() {
        this.btnAuth.classList.toggle('hidden', yandex.isAuthorized());
        this.btnContinue.classList.toggle('hidden', !storage.hasSave());

        this.langButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === i18n.currentLang);
        });

        i18n.updateDOM();
        this._updateSoundButtonText();
    }
}

export const menuScreen = new MenuScreen();
