import { yandex } from './yandexSDK.js';
import { hud } from './hud.js';
import { menuScreen } from './menuScreen.js';
import { chestScreen } from './chestScreen.js';
import { shopScreen } from './shopScreen.js';

class ScreenManager {
    constructor() {
        this.currentScreen = 'menu';
        this.screens = {
            menu: document.getElementById('screen-menu'),
            shop: document.getElementById('screen-shop'),
            chest: document.getElementById('screen-chest')
        };
    }

    // Переключение экрана с попыткой показать рекламу (раз в 5 минут)
    goTo(screenName, skipAd = false) {
        if (!this.screens[screenName] || this.currentScreen === screenName) return;

        const switchAction = () => {
            Object.values(this.screens).forEach(el => el.classList.remove('active'));
            this.screens[screenName].classList.add('active');
            this.currentScreen = screenName;

            hud.syncScreen(screenName);
            if (screenName === 'menu') {
                menuScreen.refresh();
            } else if (screenName === 'chest') {
                chestScreen.render();
            } else if (screenName === 'shop') {
                shopScreen.render();
            }
        };

        if (skipAd) {
            switchAction();
        } else {
            yandex.showInterstitial(switchAction);
        }
    }
}

export const screens = new ScreenManager();
