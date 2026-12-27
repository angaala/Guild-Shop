import { yandex } from './yandexSDK.js';
// Настройки громкости (от 0.0 до 1.0)
const MUSIC_VOLUME = 0.25;
const SFX_VOLUME = 0.55;

const SOUND_VOLUME_MULTS = {
    buySuccess: 0.5,
    buyFail: 0.5,
    sellSuccess: 0.5,
    sellFail: 0.5,
    dragStart: 0.5,
    dropSuccess: 0.5,
    dropFail: 0.5
};

const SOUND_PATHS = {
    buySuccess: 'assets/audio/buy_ok.mp3',
    buyFail: 'assets/audio/fail.mp3',
    sellSuccess: 'assets/audio/sell_ok.mp3',
    sellFail: 'assets/audio/fail.mp3',
    dragStart: 'assets/audio/drag_start.mp3',
    dropSuccess: 'assets/audio/drop_ok.mp3',
    dropFail: 'assets/audio/fail.mp3'
};

const BG_MUSIC_PATH = 'assets/audio/bg_music.mp3';

class AudioManager {
    constructor() {
        this.isMusicMutedByUser = false;
        this.isSfxMutedByUser = false;
        this.isPausedBySystem = false;
        this.wantsMusicPlaying = false;

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        this.buffers = {};
        this.musicBuffer = null;
        this.musicSource = null;
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = MUSIC_VOLUME;
        this.musicGain.connect(this.ctx.destination);

        this._loadAllAudio();
        this._bindVisibilityEvents();
        this._bindUnlockAudio();
    }

    async _loadBuffer(url) {
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            return await this.ctx.decodeAudioData(arrayBuffer);
        } catch (e) {
            return null;
        }
    }

    async _loadAllAudio() {
        this.musicBuffer = await this._loadBuffer(BG_MUSIC_PATH);
        if (this.wantsMusicPlaying && !this.isMusicMutedByUser && !this.isPausedBySystem) {
            this._startMusicNode();
        }

        for (const [key, path] of Object.entries(SOUND_PATHS)) {
            this.buffers[key] = await this._loadBuffer(path);
        }
    }

    _bindUnlockAudio() {
        const unlock = () => {
            if (this.isPausedBySystem) return;
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().then(() => {
                    if (this.wantsMusicPlaying && !this.musicSource && !this.isMusicMutedByUser && !this.isPausedBySystem) {
                        this._startMusicNode();
                    }
                });
            }
            if (this.ctx.state === 'running') {
                document.removeEventListener('touchend', unlock);
                document.removeEventListener('click', unlock);
                document.removeEventListener('keydown', unlock);
            }
        };

        document.addEventListener('touchend', unlock);
        document.addEventListener('click', unlock);
        document.addEventListener('keydown', unlock);
    }

    _bindVisibilityEvents() {
        document.addEventListener('visibilitychange', () => {
            document.hidden ? this.pauseAll() : this.resumeAll();
        });
        window.addEventListener('blur', () => this.pauseAll());
        window.addEventListener('focus', () => this.resumeAll());
    }

    _startMusicNode() {
        if (!this.musicBuffer || this.musicSource) return;

        const source = this.ctx.createBufferSource();
        source.buffer = this.musicBuffer;
        source.loop = true;
        source.connect(this.musicGain);
        source.start(0);
        this.musicSource = source;
    }

    _stopMusicNode() {
        if (this.musicSource) {
            try {
                this.musicSource.stop();
                this.musicSource.disconnect();
            } catch (e) {}
            this.musicSource = null;
        }
    }

    // --- Управление фоновой музыкой ---

    playMusic() {
        this.wantsMusicPlaying = true;
        if (!this.isMusicMutedByUser && !this.isPausedBySystem) {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            this._startMusicNode();
        }
    }

    stopMusic() {
        this.wantsMusicPlaying = false;
        this._stopMusicNode();
    }

    // --- Системные паузы (реклама, сворачивание) ---

    pauseAll() {
        this.isPausedBySystem = true;
        if (this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
        }
    }

        resumeAll() {
        if (yandex.isAdShowing) return;
        this.isPausedBySystem = false;
        if (this.isMusicMutedByUser && this.isSfxMutedByUser) return;

        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        if (!this.isMusicMutedByUser && this.wantsMusicPlaying && !this.musicSource) {
            this._startMusicNode();
        }
    }

    /*
    resumeAll() {
        this.isPausedBySystem = false;
        if (this.isMusicMutedByUser && this.isSfxMutedByUser) return;

        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        if (!this.isMusicMutedByUser && this.wantsMusicPlaying && !this.musicSource) {
            this._startMusicNode();
        }
    }*/

    // Раздельные переключатели музыки и звуков
    setMusicMute(mute) {
        this.isMusicMutedByUser = mute;
        if (mute) {
            this._stopMusicNode();
        } else if (!this.isPausedBySystem && this.wantsMusicPlaying) {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            this._startMusicNode();
        }
    }

    setSfxMute(mute) {
        this.isSfxMutedByUser = mute;
    }

    // --- Воспроизведение звуковых эффектов ---

    _play(key) {
        if (this.isSfxMutedByUser || this.isPausedBySystem) return;
        const buffer = this.buffers[key];
        if (!buffer) return;

        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const gainNode = this.ctx.createGain();
        const mult = SOUND_VOLUME_MULTS[key] ?? 1.0;
        gainNode.gain.value = Math.min(1, Math.max(0, SFX_VOLUME * mult));

        source.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        source.start(0);
    }

    playBuy(isSuccess = true) { this._play(isSuccess ? 'buySuccess' : 'buyFail'); }
    playSell(isSuccess = true) { this._play(isSuccess ? 'sellSuccess' : 'sellFail'); }
    playDragStart() { this._play('dragStart'); }
    playDrop(isSuccess = true) { this._play(isSuccess ? 'dropSuccess' : 'dropFail'); }
}

export const audio = new AudioManager();
