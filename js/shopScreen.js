import { storage, getTodayStr } from './storage.js';
import { lootGenerator } from './lootGenerator.js';
import { gameLogic } from './gameLogic.js';
import { MERCHANT_RANKS, ITEM_TYPES } from './lootData.js';
import { audio } from './audio.js';
import { i18n } from './localization.js';
import { yandex } from './yandexSDK.js';
import { hud } from './hud.js';

const MAX_HISTORY_BACK = 5;

class ShopScreen {
    constructor() {
        this.feed = [];
        this.currentIndex = 0;
        this.failCount = 0;
        this.isAnimating = false;
        this.swipeState = null;
        this.idleHintTimer = null;
        this.currentDailyReward = 0;
        this.lastCardTapTime = 0;




        this._onPointerMove = this._onPointerMove.bind(this);
        this._onPointerUp = this._onPointerUp.bind(this);
        this._onKeyDown = this._onKeyDown.bind(this);
    }

    init() {
        this.container = document.getElementById('screen-shop');
        this.btnRank = document.getElementById('btn-shop-rank');
        this.buffsContainer = document.getElementById('shop-buffs-list');
        this.btnPrev = document.getElementById('btn-shop-prev');
        this.btnNext = document.getElementById('btn-shop-next');
        this.cardEl = document.getElementById('shop-card');
        this.btnAdFree = document.getElementById('btn-shop-ad-free');

        this.counterDropHint = document.getElementById('counter-drop-hint');


        this.rankModal = document.getElementById('rank-upgrade-modal');
        this.rankModalText = document.getElementById('rank-modal-text');
        this.btnConfirmRank = document.getElementById('btn-confirm-rank');
        this.btnCancelRank = document.getElementById('btn-cancel-rank');

        this.errorModal = document.getElementById('shop-error-modal');
        this.errorModalText = document.getElementById('shop-error-text');
        this.btnCloseError = document.getElementById('btn-close-shop-error');

        this.dailyModal = document.getElementById('daily-reward-modal');
        this.dailyModalText = document.getElementById('daily-reward-text');
        this.btnClaimDaily = document.getElementById('btn-claim-daily');
        this.btnClaimDailyAd = document.getElementById('btn-claim-daily-ad');
    

        this._bindEvents();
        this._ensureInitialItem();
        this.render();
    }

    _ensureInitialItem() {
        if (this.feed.length === 0) {
            this.feed.push(lootGenerator.generate({ location: 's' }));
            this.currentIndex = 0;
        }
    }

    _bindEvents() {
        this.btnRank.addEventListener('click', () => {
            const state = storage.get();
            const currentLvl = state.shopLevel || 1;
            const nextRank = MERCHANT_RANKS[currentLvl + 1];
            if (!nextRank || (state.coins || 0) < nextRank.cost) return;

            const rankName = nextRank.name[i18n.currentLang] || nextRank.name.en;
            this.rankModalText.textContent = i18n.t('modal_rank_text')
                .replace('{rank}', rankName)
                .replace('{cost}', nextRank.cost);
            this.rankModal.classList.remove('hidden');
        });

        this.btnConfirmRank.addEventListener('click', () => {
            this.rankModal.classList.add('hidden');
            if (gameLogic.upgradeMerchantRank()) {
                audio.playBuy(true);
                this.render();
            } else {
                audio.playBuy(false);
            }
        });

        this.btnCancelRank.addEventListener('click', () => {
            this.rankModal.classList.add('hidden');
        });

        this.btnCloseError.addEventListener('click', () => {
            this.errorModal.classList.add('hidden');
        });

        if (this.btnClaimDaily) {
            this.btnClaimDaily.addEventListener('click', () => {
                this._grantDailyReward(1);
            });
        }

        if (this.btnClaimDailyAd) {
            this.btnClaimDailyAd.addEventListener('click', () => {
                yandex.showRewarded(() => {
                    this._grantDailyReward(2);
                });
            });
        }


        this.btnPrev.addEventListener('click', () => this.goNext()); // ◀ смахивает влево -> новый товар справа
        this.btnNext.addEventListener('click', () => this.goPrev()); // ▶ сдвигает вправо -> старый товар слева


        this.btnAdFree.addEventListener('click', () => {
            const currentRaw = this.feed[this.currentIndex];
            if (!currentRaw || !yandex.canShowRewarded()) return;

            const resolved = lootGenerator.resolve(currentRaw);
            if (resolved.type !== ITEM_TYPES.CONSUMABLE.id) {
                const state = storage.get();
                const backupSlots = new Map();
                state.inventory.forEach(i => {
                    if (i.l === 'c') backupSlots.set(i.u, i.s);
                });

                let hasSpace = gameLogic.findFreeSlotInChest(resolved.w, resolved.h) !== -1;
                if (!hasSpace) {
                    gameLogic.autoSortChest(true);
                    hasSpace = gameLogic.findFreeSlotInChest(resolved.w, resolved.h) !== -1;
                    // Возвращаем исходное расположение вещей до реальной покупки
                    state.inventory.forEach(i => {
                        if (backupSlots.has(i.u)) i.s = backupSlots.get(i.u);
                    });
                }

                if (!hasSpace) {
                    audio.playBuy(false);
                    hud.flashChestError();
                    this.errorModalText.textContent = i18n.t('err_no_space');
                    this.errorModal.classList.remove('hidden');
                    return;
                }
            }

            yandex.showRewarded(() => {
                this._attemptBuy(true);
            });
        });


        this.cardEl.addEventListener('pointerdown', (e) => this._onCardPointerDown(e));
        window.addEventListener('keydown', this._onKeyDown);

        this.container.addEventListener('pointerdown', () => this._resetIdleHintTimer());
        window.addEventListener('keydown', () => this._resetIdleHintTimer());


    }

    _onKeyDown(e) {
        if (!this.container || !this.container.classList.contains('active')) return;
        if (!this.rankModal.classList.contains('hidden') || !this.errorModal.classList.contains('hidden')) return;

        const code = e.code;
        if (code === 'ArrowLeft' || code === 'KeyA') {
            e.preventDefault();
            this.goNext(); // ← / A смахивает влево -> новый товар справа
        } else if (code === 'ArrowRight' || code === 'KeyD') {
            e.preventDefault();
            this.goPrev(); // → / D сдвигает вправо -> старый товар слева
        } else if (code === 'ArrowDown' || code === 'KeyS') {
            e.preventDefault();
            this._attemptBuy(false);
        }
    }

    _checkDailyReward() {
        if (!this.dailyModal || !this.dailyModal.classList.contains('hidden')) return;

        const state = storage.get();
        const today = getTodayStr();
        if (!state.lastVisitDate) {
            storage.save({ lastVisitDate: today });
            return;
        }

        if (today > state.lastVisitDate) {
            const coins = state.coins || 0;
            const minReward = Math.min(100000, Math.max(1000, Math.floor(coins / 20)));
            const maxReward = Math.min(100000, Math.max(1000, Math.floor(coins * 2)));
            this.currentDailyReward = Math.floor(Math.random() * (maxReward - minReward + 1)) + minReward;


            this.dailyModalText.textContent = i18n.t('modal_daily_text')
                .replace('{gold}', this.currentDailyReward);

            if (this.btnClaimDailyAd) {
                this.btnClaimDailyAd.classList.toggle('hidden', !yandex.canShowRewarded());
            }

            this.dailyModal.classList.remove('hidden');
        }
    }

    _grantDailyReward(mult = 1) {
        const reward = (this.currentDailyReward || 1000) * mult;
        const state = storage.get();
        const newCoins = (state.coins || 0) + reward;

        storage.save({
            coins: newCoins,
            lastVisitDate: getTodayStr()
        });

        this.currentDailyReward = 0;
        this.dailyModal.classList.add('hidden');
        audio.playBuy(true);
        hud.updateBalance();
        this._renderRankButton();
    }



    render() {
        if (!this.container) return;
        this._ensureInitialItem();
        this._renderRankButton();
        this._renderActiveBuffs();
        this._renderCard();
        this._resetIdleHintTimer();
        this._checkDailyReward();

    }

    _renderRankButton() {
        const state = storage.get();
        const currentLvl = state.shopLevel || 1;
        const currentRank = MERCHANT_RANKS[currentLvl] || MERCHANT_RANKS[1];
        const nextRank = MERCHANT_RANKS[currentLvl + 1];

        const title = currentRank.name[i18n.currentLang] || currentRank.name.en;
        this.btnRank.textContent = title;
        this.btnRank.classList.remove('ready', 'maxed');

        if (!nextRank) {
            this.btnRank.classList.add('maxed');
        } else if ((state.coins || 0) >= nextRank.cost) {
            this.btnRank.classList.add('ready');
        }
    }

    _renderActiveBuffs() {
        const passives = gameLogic.getChestPassiveBuffs();
        const activeConsumables = storage.get().activeBuffs || [];
        const lines = [];

        if (passives.sellBonus > 0) {
            lines.push(`<div class="shop-buff-passive">${i18n.t('buff_sell_bonus')}: +${passives.sellBonus}%</div>`);
        }
        if (passives.buyDiscount > 0) {
            lines.push(`<div class="shop-buff-passive">${i18n.t('buff_buy_discount')}: -${passives.buyDiscount}%</div>`);
        }
        if (passives.rarityChance > 0) {
            lines.push(`<div class="shop-buff-passive">${i18n.t('buff_rarity_chance')}: +${passives.rarityChance}%</div>`);
        }

        for (const b of activeConsumables) {
            const label = b.code === 'temp_sell_bonus'
                ? `${i18n.t('buff_sell_bonus')}: +${b.value}%`
                : `${i18n.t('buff_buy_discount')}: -${b.value}%`;
            const turnsWord = i18n.t('turns_short').replace('{n}', b.turns);
            lines.push(`<div class="shop-buff-consumable">${label} (${turnsWord})</div>`);
        }

        // Отображаем максимум 7 строк, чтобы плашка не выдавливала карточку вниз
        //this.buffsContainer.innerHTML = lines.slice(0, 7).join('');
        this.buffsContainer.innerHTML = lines.slice(0, window.innerWidth <= 768 ? 6 : 7).join('');
    }


    _renderCard() {
        const rawItem = this.feed[this.currentIndex];
        if (!rawItem) return;

        const item = lootGenerator.resolve(rawItem);
        item.history = rawItem.h || item.history || '';
        const buyInfo = gameLogic.getBuyDetails(item);

        const canGoBack = this.currentIndex > 0 && (this.feed.length - 1 - this.currentIndex) < MAX_HISTORY_BACK;
        this.btnNext.classList.toggle('disabled', !canGoBack);

        const showAd = yandex.canShowRewarded() && buyInfo.finalPrice > 0;
        this.btnAdFree.classList.toggle('hidden', !showAd);

        this.cardEl.style.borderColor = item.color;
        this.cardEl.style.setProperty('--rarity-glow', `${item.color}38`);

        const metaText = (item.type === ITEM_TYPES.CONSUMABLE.id)
            ? i18n.t('shop_instant_effect')
            : `${i18n.t('item_size')}: ${item.w}×${item.h}`;

        const historyHtml = item.history
            ? `<div class="shop-card-history">${item.history}</div>`
            : '';

        let buffsHtml = '';
        if (item.buffs && item.buffs.length > 0) {
            const buffLines = item.buffs.map(b => {
                if (b.code === 'lucky_deal') {
                    return `<div>+${b.value} ${i18n.t('gold_short')}</div>`;
                }
                if (b.code === 'chest_upgrade') {
                    return `<div>${b.name}: +1</div>`;
                }
                if (b.code === 'temp_sell_bonus' || b.code === 'temp_buy_discount') {
                    const turnsWord = i18n.t('turns_short').replace('{n}', b.turns);

                    if (b.code === 'temp_buy_discount') {
                    return `<div>${b.name}: +${b.value}% (${turnsWord})</div>`;
                    }  else {           

                    return `<div>${b.name}: +${b.value}% (${turnsWord})</div>`;
                    }
                }
                const unit = b.unit || '';
                if (b.code === 'buy_discount') {
                return `<div>${b.name}: -${b.value}${unit}</div>`;
                } else {
                return `<div>${b.name}: +${b.value}${unit}</div>`;
                }
            });
            buffsHtml = `<div class="shop-card-buffs">${buffLines.join('')}</div>`;
        }

        const priceText = i18n.t('shop_price').replace('{price}', buyInfo.finalPrice);
        let discountHtml = '';
        if (buyInfo.basePrice > buyInfo.finalPrice && buyInfo.discountPercent > 0) {
            const discText = i18n.t('shop_discount_note')
                .replace('{base}', buyInfo.basePrice)
                .replace('{disc}', buyInfo.discountPercent);
            discountHtml = `<div class="shop-card-discount">${discText}</div>`;
        }

        this.cardEl.innerHTML = `
            <div id="shop-swipe-badge" class="shop-swipe-badge"></div>
            <div class="shop-card-img-box" id="shop-card-img-box">
                <img src="${item.image}" alt="${item.name}" id="shop-card-img">
            </div>
            <div class="shop-card-title" style="color: ${item.color}">${item.name}</div>
            <div class="shop-card-meta" style="display: none !important;">${metaText}</div>
            ${historyHtml}
            ${buffsHtml}
            <div class="shop-card-spacer"></div>
            <div class="shop-card-price">${priceText}</div>
            ${discountHtml}
        `;

        this.swipeBadgeEl = document.getElementById('shop-swipe-badge');

        const imgBox = document.getElementById('shop-card-img-box');
        const imgEl = document.getElementById('shop-card-img');
        if (!item.image) {
            imgBox.classList.add('no-image');
            imgBox.style.backgroundColor = item.color;
        } else {
            imgEl.onerror = () => {
                imgBox.classList.add('no-image');
                imgBox.style.backgroundColor = item.color;
            };
        }
    }    

    // Вперед (свайп влево / кнопка ▶ / ArrowRight / D) -> новая выезжает СПРАВА
    goNext() {
        if (this.isAnimating) return;
        this.isAnimating = true;
        this.failCount = 0;

        this.cardEl.style.transition = 'transform 0.22s ease-in, opacity 0.22s ease-in';
        this.cardEl.style.transform = 'translateX(-120%) rotate(-8deg)';
        this.cardEl.style.opacity = '0';

        setTimeout(() => {
            if (this.currentIndex < this.feed.length - 1) {
                this.currentIndex++;
            } else {
                this.feed.push(lootGenerator.generate({ location: 's' }));
                this.currentIndex = this.feed.length - 1;
                if (this.feed.length > 10) {
                    this.feed.shift();
                    this.currentIndex--;
                }
            }

            this.render();
            this.cardEl.style.transition = 'none';
            this.cardEl.style.transform = 'translateX(120%) rotate(8deg)';
            this.cardEl.style.opacity = '0';

            void this.cardEl.offsetWidth;

            this.cardEl.style.transition = 'transform 0.24s ease-out, opacity 0.24s ease-out';
            this.cardEl.style.transform = 'translate(0, 0) rotate(0deg)';
            this.cardEl.style.opacity = '1';

            setTimeout(() => {
                this.isAnimating = false;
            }, 240);
        }, 220);
    }

    // Назад (свайп вправо / кнопка ◀ / ArrowLeft / A) -> предыдущая выезжает СЛЕВА
    // Назад (свайп вправо / кнопка ▶ / ArrowRight / D) -> предыдущая выезжает СЛЕВА
    goPrev() {
        if (this.isAnimating) return;

        const canGoBack = this.currentIndex > 0 && (this.feed.length - 1 - this.currentIndex) < MAX_HISTORY_BACK;
        if (!canGoBack) {
            this._bounceBack('right');
            this._pulseLeftArrow();
            return;
        }

        this.isAnimating = true;
        this.failCount = 0;

        this.cardEl.style.transition = 'transform 0.22s ease-in, opacity 0.22s ease-in';
        this.cardEl.style.transform = 'translateX(120%) rotate(8deg)';
        this.cardEl.style.opacity = '0';

        setTimeout(() => {
            this.currentIndex--;
            this.render();
            this.cardEl.style.transition = 'none';
            this.cardEl.style.transform = 'translateX(-120%) rotate(-8deg)';
            this.cardEl.style.opacity = '0';

            void this.cardEl.offsetWidth;

            this.cardEl.style.transition = 'transform 0.24s ease-out, opacity 0.24s ease-out';
            this.cardEl.style.transform = 'translate(0, 0) rotate(0deg)';
            this.cardEl.style.opacity = '1';

            setTimeout(() => {
                this.isAnimating = false;
            }, 240);
        }, 220);
    }

    // Подсветка левой стрелки ◀, когда игрок уперся в начало ленты
    _pulseLeftArrow() {
        if (!this.btnPrev) return;
        this.btnPrev.classList.remove('hint-pulse');
        void this.btnPrev.offsetWidth;
        this.btnPrev.classList.add('hint-pulse');
    }

    // Перезапуск 4-секундного таймера бездействия для подсказки жеста покупки
    _resetIdleHintTimer() {
        clearTimeout(this.idleHintTimer);
        if (this.counterDropHint) {
            this.counterDropHint.classList.remove('active');
        }
        this.idleHintTimer = setTimeout(() => {
            this._playIdleTease();
        }, 3000);
    }

    // Синхронный «кивок» карточки вниз + подсветка шеврона на прилавке
    _playIdleTease() {
        if (!this.container || !this.container.classList.contains('active')) return;
        if (this.isAnimating || this.swipeState) {
            this._resetIdleHintTimer();
            return;
        }
        if (!this.rankModal.classList.contains('hidden') || !this.errorModal.classList.contains('hidden')) {
            this._resetIdleHintTimer();
            return;
        }

        if (this.counterDropHint) {
            this.counterDropHint.classList.add('active');
        }

        if (this.swipeBadgeEl) {
            this.swipeBadgeEl.textContent = i18n.t('badge_buy');
            this.swipeBadgeEl.className = 'shop-swipe-badge buy';
            this.swipeBadgeEl.style.opacity = '0.85';
        }

        this.cardEl.style.transition = 'transform 0.28s ease-out';
        this.cardEl.style.transform = 'translateY(18px)';

        setTimeout(() => {
            if (!this.swipeState && !this.isAnimating) {
                this.cardEl.style.transition = 'transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)';
                this.cardEl.style.transform = 'translate(0, 0) rotate(0deg)';
            }
            if (this.swipeBadgeEl && !this.swipeState) {
                this.swipeBadgeEl.style.opacity = '0';
            }
            if (this.counterDropHint) {
                this.counterDropHint.classList.remove('active');
            }
            this._resetIdleHintTimer();
        }, 380);
    }


    // Честный рывок карточки в нужную сторону и плавный возврат на место
    _bounceBack(direction = 'none') {
        this.isAnimating = true;

        if (direction === 'down') {
            this.cardEl.style.transition = 'transform 0.14s ease-out';
            this.cardEl.style.transform = 'translateY(48px)';
        } else if (direction === 'right') {
            this.cardEl.style.transition = 'transform 0.14s ease-out';
            this.cardEl.style.transform = 'translateX(42px) rotate(4deg)';
        }

        setTimeout(() => {
            this.cardEl.style.transition = 'transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1)';
            this.cardEl.style.transform = 'translate(0, 0) rotate(0deg)';
            this.cardEl.style.opacity = '1';
            setTimeout(() => { this.isAnimating = false; }, 240);
        }, 140);
    }

    _attemptBuy(isFreeAd = false) {
        if (this.isAnimating) return;
        const currentRaw = this.feed[this.currentIndex];
        if (!currentRaw) return;

        const res = gameLogic.buyShopItem(currentRaw, isFreeAd);
        if (!res.ok) {
            audio.playBuy(false);
            this.failCount++;

            if (res.reason === 'no_gold') {
                hud.flashBalanceError();
                if (this.failCount >= 3) {
                    this.errorModalText.textContent = i18n.t('err_no_gold');
                    this.errorModal.classList.remove('hidden');
                }
            } else if (res.reason === 'no_space') {
                hud.flashChestError();
                if (this.failCount >= 3) {
                    this.errorModalText.textContent = i18n.t('err_no_space');
                    this.errorModal.classList.remove('hidden');
                }
            }

            this._bounceBack('down');
            return;
        }

        audio.playBuy(true);
        this.isAnimating = true;
        this.failCount = 0;

        this.cardEl.style.transition = 'transform 0.25s ease-in, opacity 0.25s ease-in';
        this.cardEl.style.transform = 'translateY(140%) scale(0.9)';
        this.cardEl.style.opacity = '0';

        setTimeout(() => {
            this.feed.splice(this.currentIndex, 1);
            if (this.feed.length === 0 || this.currentIndex >= this.feed.length) {
                this.feed.push(lootGenerator.generate({ location: 's' }));
                this.currentIndex = this.feed.length - 1;
            }

            this.render();
            this.cardEl.style.transition = 'none';
            this.cardEl.style.transform = 'translateX(120%) rotate(8deg)';
            this.cardEl.style.opacity = '0';

            // Принудительный reflow, чтобы браузер зафиксировал старт справа
            void this.cardEl.offsetWidth;

            this.cardEl.style.transition = 'transform 0.24s ease-out, opacity 0.24s ease-out';
            this.cardEl.style.transform = 'translate(0, 0) rotate(0deg)';
            this.cardEl.style.opacity = '1';

            setTimeout(() => {
                this.isAnimating = false;
            }, 240);
        }, 250);

    }

    _onCardPointerDown(e) {
        this._resetIdleHintTimer();

        if (this.isAnimating) return;
        e.preventDefault();

        this.swipeState = {
            startX: e.clientX,
            startY: e.clientY,
            dx: 0,
            dy: 0
        };

        this.cardEl.style.transition = 'none';
        window.addEventListener('pointermove', this._onPointerMove);
        window.addEventListener('pointerup', this._onPointerUp);
        window.addEventListener('pointercancel', this._onPointerUp);
    }

    _onPointerMove(e) {
        if (!this.swipeState) return;
        const dx = e.clientX - this.swipeState.startX;
        const dy = e.clientY - this.swipeState.startY;
        this.swipeState.dx = dx;
        this.swipeState.dy = dy;

        if (Math.abs(dy) > Math.abs(dx) && dy > 0) {
            this.cardEl.style.transform = `translateY(${Math.min(dy, 140)}px)`;
            if (this.swipeBadgeEl) {
                this.swipeBadgeEl.textContent = i18n.t('badge_buy');
                this.swipeBadgeEl.className = 'shop-swipe-badge buy';
                this.swipeBadgeEl.style.opacity = Math.min(1, Math.max(0, (dy - 15) / 40));
            }
        } else {
            const rotate = dx * 0.04;
            this.cardEl.style.transform = `translateX(${dx}px) rotate(${rotate}deg)`;
            if (this.swipeBadgeEl) {
                this.swipeBadgeEl.style.opacity = '0';
            }
        }
    }


    _onPointerUp() {
        if (!this.swipeState) return;
        const { dx, dy } = this.swipeState;

        window.removeEventListener('pointermove', this._onPointerMove);
        window.removeEventListener('pointerup', this._onPointerUp);
        window.removeEventListener('pointercancel', this._onPointerUp);
        this.swipeState = null;

        if (this.swipeBadgeEl) {
            this.swipeBadgeEl.style.opacity = '0';
        }

                const threshold = 55;
        if (dy > threshold && Math.abs(dy) > Math.abs(dx)) {
            this.lastCardTapTime = 0;
            this._attemptBuy(false);
        } else if (dx < -threshold && Math.abs(dx) > Math.abs(dy)) {
            this.lastCardTapTime = 0;
            this.goNext();
        } else if (dx > threshold && Math.abs(dx) > Math.abs(dy)) {
            this.lastCardTapTime = 0;
            this.goPrev();
        } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
            // Чистый клик/тап без перетаскивания: не блокируем isAnimating, чтобы поймать даблклик
            this.cardEl.style.transition = 'transform 0.15s ease-out';
            this.cardEl.style.transform = 'translate(0, 0) rotate(0deg)';

            const now = Date.now();
            if (now - this.lastCardTapTime < 350) {
                this.lastCardTapTime = 0;
                this._attemptBuy(false);
            } else {
                this.lastCardTapTime = now;
            }
        } else {
            this.lastCardTapTime = 0;
            this._bounceBack('none');
        }


        /*
        const threshold = 55;
        if (dy > threshold && Math.abs(dy) > Math.abs(dx)) {
            this._attemptBuy(false);
        } else if (dx < -threshold && Math.abs(dx) > Math.abs(dy)) {
            this.goNext();
        } else if (dx > threshold && Math.abs(dx) > Math.abs(dy)) {
            this.goPrev();
        } else {
            this._bounceBack('none');
        }*/
    }
}
export const shopScreen = new ShopScreen();