import { storage } from './storage.js';
import { lootGenerator } from './lootGenerator.js';
import { CHEST_LEVELS, MAX_CHEST_SIZE, ITEM_TYPES, MERCHANT_RANKS } from './lootData.js';
import { hud } from './hud.js';

class GameLogic {
    getItemsByLocation(location) {
        const state = storage.get();
        const rawList = state.inventory || new Array();
        return rawList
            .filter(item => item.l === location)
            .map(raw => {
                const resolved = lootGenerator.resolve(raw);
                resolved.history = raw.h || resolved.history || '';
                return resolved;
            });
    }

    getChestPassiveBuffs() {
        const chestItems = this.getItemsByLocation('c');
        const totals = {
            sellBonus: 0,
            buyDiscount: 0,
            rarityChance: 0,
            extraHeight: 0,
            extraWidth: 0
        };

        for (const item of chestItems) {
            if (item.type !== ITEM_TYPES.MAGIC.id) continue;
            for (const buff of item.buffs) {
                if (buff.code === 'sell_bonus') totals.sellBonus += buff.value;
                if (buff.code === 'buy_discount') totals.buyDiscount += buff.value;
                if (buff.code === 'rarity_chance') totals.rarityChance += buff.value;
                if (buff.code === 'chest_height') totals.extraHeight += buff.value;
                if (buff.code === 'chest_width') totals.extraWidth += buff.value;
            }
        }
        return totals;
    }

    getChestDimensions() {
        const state = storage.get();
        const level = state.chestLevel || 1;
        const base = CHEST_LEVELS[level] || CHEST_LEVELS[1];
        const passives = this.getChestPassiveBuffs();

        const rawW = base.w + passives.extraWidth;
        const rawH = base.h + passives.extraHeight;

        return {
            w: Math.min(MAX_CHEST_SIZE.w, rawW),
            h: Math.min(MAX_CHEST_SIZE.h, rawH),
            baseW: base.w,
            baseH: base.h
        };
    }


    buildChestGrid(ignoreUid = null) {
        const { w, h } = this.getChestDimensions();
        const totalCells = w * h;
        const grid = new Array(totalCells).fill(null);
        const chestItems = this.getItemsByLocation('c');

        for (const item of chestItems) {
            if (item.uid === ignoreUid) continue;
            const startX = item.slot % w;
            const startY = Math.floor(item.slot / w);

            for (let dy = 0; dy < item.h; dy++) {
                for (let dx = 0; dx < item.w; dx++) {
                    const cx = startX + dx;
                    const cy = startY + dy;
                    if (cx < w && cy < h) {
                        grid[cy * w + cx] = item.uid;
                    }
                }
            }
        }
        return grid;
    }

    canPlaceInChest(targetSlot, itemW, itemH, ignoreUid = null) {
        const { w, h } = this.getChestDimensions();
        if (targetSlot < 0 || targetSlot >= w * h) return false;

        const startX = targetSlot % w;
        const startY = Math.floor(targetSlot / w);

        if (startX + itemW > w || startY + itemH > h) {
            return false;
        }

        const grid = this.buildChestGrid(ignoreUid);

        for (let dy = 0; dy < itemH; dy++) {
            for (let dx = 0; dx < itemW; dx++) {
                const idx = (startY + dy) * w + (startX + dx);
                if (grid[idx] !== null) {
                    return false;
                }
            }
        }
        return true;
    }

    findFreeSlotInChest(itemW, itemH) {
        const { w, h } = this.getChestDimensions();
        const total = w * h;
        for (let slot = 0; slot < total; slot++) {
            if (this.canPlaceInChest(slot, itemW, itemH)) {
                return slot;
            }
        }
        return -1;
    }

    moveItemInChest(uid, targetSlot) {
        const state = storage.get();
        const rawItem = state.inventory.find(i => i.u === uid && i.l === 'c');
        if (!rawItem) return false;

        const resolved = lootGenerator.resolve(rawItem);
        if (!this.canPlaceInChest(targetSlot, resolved.w, resolved.h, uid)) {
            return false;
        }

        rawItem.s = targetSlot;
        storage.save({ inventory: state.inventory });
        return true;
    }
    autoSortChest(skipSave = false) {
        const state = storage.get();
        const chestRaw = state.inventory.filter(i => i.l === 'c');
        if (chestRaw.length === 0) return true;

        const { w, h } = this.getChestDimensions();
        const totalCells = w * h;

        const backupSlots = new Map();
        for (const raw of chestRaw) {
            backupSlots.set(raw.u, raw.s);
        }

        const itemsWithMeta = chestRaw.map(raw => ({
            raw,
            resolved: lootGenerator.resolve(raw)
        }));

        itemsWithMeta.sort((a, b) => {
            const areaA = a.resolved.w * a.resolved.h;
            const areaB = b.resolved.w * b.resolved.h;
            if (areaB !== areaA) return areaB - areaA;
            if (b.resolved.h !== a.resolved.h) return b.resolved.h - a.resolved.h;
            if (b.resolved.rarityId !== a.resolved.rarityId) return b.resolved.rarityId - a.resolved.rarityId;
            return b.resolved.price - a.resolved.price;
        });

        const grid = new Array(totalCells).fill(false);
        let allPlaced = true;

        for (const entry of itemsWithMeta) {
            const itemW = entry.resolved.w;
            const itemH = entry.resolved.h;
            let placedSlot = -1;

            for (let slot = 0; slot < totalCells; slot++) {
                const startX = slot % w;
                const startY = Math.floor(slot / w);
                if (startX + itemW > w || startY + itemH > h) continue;

                let fits = true;
                for (let dy = 0; dy < itemH; dy++) {
                    for (let dx = 0; dx < itemW; dx++) {
                        if (grid[(startY + dy) * w + (startX + dx)]) {
                            fits = false;
                            break;
                        }
                    }
                    if (!fits) break;
                }

                if (fits) {
                    placedSlot = slot;
                    for (let dy = 0; dy < itemH; dy++) {
                        for (let dx = 0; dx < itemW; dx++) {
                            grid[(startY + dy) * w + (startX + dx)] = true;
                        }
                    }
                    break;
                }
            }

            if (placedSlot === -1) {
                allPlaced = false;
                break;
            }
            entry.raw.s = placedSlot;
        }

        if (!allPlaced) {
            for (const raw of chestRaw) {
                raw.s = backupSlots.get(raw.u);
            }
            return false;
        }

        if (!skipSave) {
            storage.save({ inventory: state.inventory });
        }
        return true;
    }

  // Попытка положить купленный предмет в сундук (только если есть место ДО покупки)
    tryPlacePurchasedItem(newRawItem) {
        const state = storage.get();
        const resolved = lootGenerator.resolve(newRawItem);
        const oldDims = this.getChestDimensions();

        // Запоминаем позиции всех текущих вещей на случай отката
        const backupSlots = new Map();
        state.inventory.forEach(item => {
            if (item.l === 'c') backupSlots.set(item.u, item.s);
        });

        // 1. Проверяем, есть ли свободное место в текущем сундуке
        let targetSlot = this.findFreeSlotInChest(resolved.w, resolved.h);

        // 2. Если сразу не влезло — пробуем уплотнить текущие вещи в старом размере
        if (targetSlot === -1) {
            this.autoSortChest(true);
            targetSlot = this.findFreeSlotInChest(resolved.w, resolved.h);
        }

        // 3. Места нет даже после уплотнения -> откатываем и запрещаем покупку
        if (targetSlot === -1) {
            state.inventory.forEach(item => {
                if (backupSlots.has(item.u)) item.s = backupSlots.get(item.u);
            });
            return false;
        }

        // Кладем предмет
        newRawItem.l = 'c';
        newRawItem.s = targetSlot;
        state.inventory.push(newRawItem);

        // Если предмет изменил габариты сундука — пересобираем сетку с нуля, чтобы исключить сдвиг индексов
        const newDims = this.getChestDimensions();
        if (newDims.w !== oldDims.w || newDims.h !== oldDims.h) {
            this.autoSortChest(true);
        }

        return true;
    }

    // Списание 1 хода у временных баффов заданного типа ('temp_sell_bonus' или 'temp_buy_discount')
    _consumeBuffTurns(buffCode) {
        const state = storage.get();
        const active = state.activeBuffs || new Array();
        state.activeBuffs = active
            .map(b => (b.code === buffCode ? { ...b, turns: b.turns - 1 } : b))
            .filter(b => b.turns > 0);
    }

    getSellDetails(resolvedItem) {
        const passives = this.getChestPassiveBuffs();
        const activeBuffs = storage.get().activeBuffs || new Array();

        let tempSellBonus = 0;
        for (const b of activeBuffs) {
            if (b.code === 'temp_sell_bonus') tempSellBonus += b.value;
        }

        const totalMultiplier = (1 + passives.sellBonus / 100) * (1 + tempSellBonus / 100);
        const finalPrice = Math.max(1, Math.round(resolvedItem.price * totalMultiplier));
        const effectiveBonusPercent = Math.round((totalMultiplier - 1) * 100);

        return {
            basePrice: resolvedItem.price,
            finalPrice: finalPrice,
            bonusPercent: effectiveBonusPercent
        };
    }

    getFinalSellPrice(resolvedItem) {
        return this.getSellDetails(resolvedItem).finalPrice;
    }

    remapChestSlots(oldW, newW) {
        if (!oldW || !newW || oldW === newW) return;
        const state = storage.get();
        for (const item of state.inventory) {
            if (item.l === 'c') {
                const x = item.s % oldW;
                const y = Math.floor(item.s / oldW);
                item.s = y * newW + x;
            }
        }
    }

   // Продать предмет из сундука (с проверкой сжатия сетки)
    sellItemFromChest(uid) {
        const state = storage.get();
        const index = state.inventory.findIndex(i => i.u === uid && i.l === 'c');
        if (index === -1) return { ok: false };

        const rawItem = state.inventory[index];
        const resolved = lootGenerator.resolve(rawItem);
        const earn = this.getFinalSellPrice(resolved);
        const oldDims = this.getChestDimensions();

        // Сохраняем бэкап слотов на случай, если продажа отменится
        const backupSlots = new Map();
        state.inventory.forEach(item => {
            if (item.l === 'c') backupSlots.set(item.u, item.s);
        });

        // Временно убираем продаваемый предмет
        state.inventory.splice(index, 1);
        const newDims = this.getChestDimensions();

        // Если размеры сундука уменьшились — проверяем, влезают ли оставшиеся вещи через чистую укладку
        if (newDims.w !== oldDims.w || newDims.h !== oldDims.h) {
            const fits = this.autoSortChest(true);
            if (!fits) {
                // Не влезают -> возвращаем предмет и старые слоты назад
                state.inventory.splice(index, 0, rawItem);
                state.inventory.forEach(item => {
                    if (backupSlots.has(item.u)) item.s = backupSlots.get(item.u);
                });
                return { ok: false, reason: 'chest_shrink_overflow' };
            }
        }

        const newCoins = (state.coins || 0) + earn;
        this._consumeBuffTurns('temp_sell_bonus');

        storage.save({
            coins: newCoins,
            inventory: state.inventory,
            activeBuffs: state.activeBuffs
        });

        hud.updateBalance();
        return { ok: true };
    }

    getBuyDetails(resolvedItem) {
        if (resolvedItem.price === 0) {
            return { basePrice: 0, finalPrice: 0, discountPercent: 0 };
        }

        const passives = this.getChestPassiveBuffs();
        const activeBuffs = storage.get().activeBuffs || new Array();

        let totalDiscount = passives.buyDiscount;
        for (const b of activeBuffs) {
            if (b.code === 'temp_buy_discount') totalDiscount += b.value;
        }

        if (totalDiscount > 95) totalDiscount = 95;

        const finalPrice = Math.max(1, Math.round(resolvedItem.price * (1 - totalDiscount / 100)));
        return {
            basePrice: resolvedItem.price,
            finalPrice: finalPrice,
            discountPercent: totalDiscount
        };
    }

    getFinalBuyPrice(resolvedItem) {
        return this.getBuyDetails(resolvedItem).finalPrice;
    }

    // Покупка предмета в лавке (isFreeAd = true при покупке за рекламу)
    buyShopItem(rawItem, isFreeAd = false) {
        const state = storage.get();
        const resolved = lootGenerator.resolve(rawItem);
        const price = isFreeAd ? 0 : this.getFinalBuyPrice(resolved);

        if ((state.coins || 0) < price) {
            return { ok: false, reason: 'no_gold' };
        }

        // Если это расходник — применяется сразу и в сундук не кладется
        if (resolved.type === ITEM_TYPES.CONSUMABLE.id) {
            const oldDims = this.getChestDimensions();
            let newCoins = (state.coins || 0) - price;
            let newChestLevel = state.chestLevel || 1;
            const activeBuffs = state.activeBuffs || new Array();

            if (!isFreeAd && price > 0) {
                this._consumeBuffTurns('temp_buy_discount');
            }

            for (const b of resolved.buffs) {
                if (b.code === 'lucky_deal') {
                    newCoins += b.value;
                } else if (b.code === 'chest_upgrade') {
                    const maxLvl = Object.keys(CHEST_LEVELS).length;
                    newChestLevel = Math.min(maxLvl, newChestLevel + 1);
                } else if (b.code === 'temp_sell_bonus' || b.code === 'temp_buy_discount') {
                    activeBuffs.push({
                        id: b.id,
                        code: b.code,
                        value: b.value,
                        turns: b.turns
                    });
                }
            }

            state.chestLevel = newChestLevel;
            const newDims = this.getChestDimensions();
            if (newDims.w !== oldDims.w || newDims.h !== oldDims.h) {
                this.autoSortChest(true);
            }

            storage.save({
                coins: newCoins,
                chestLevel: newChestLevel,
                inventory: state.inventory,
                activeBuffs: activeBuffs
            }, isFreeAd);

            hud.updateBalance();
            return { ok: true };
        }

        // Обычный/магический предмет — пробуем положить в сундук
        const placed = this.tryPlacePurchasedItem({ ...rawItem });
        if (!placed) {
            return { ok: false, reason: 'no_space' };
        }

        const newCoins = (state.coins || 0) - price;
        if (!isFreeAd && price > 0) {
            this._consumeBuffTurns('temp_buy_discount');
        }

        storage.save({
            coins: newCoins,
            inventory: state.inventory,
            activeBuffs: state.activeBuffs
        }, isFreeAd);
        hud.flashChestSuccess();
        hud.updateBalance();
        return { ok: true };
    }



    // Повышение ранга торговца
    upgradeMerchantRank() {
        const state = storage.get();
        const currentLvl = state.shopLevel || 1;
        const nextRank = MERCHANT_RANKS[currentLvl + 1];
        if (!nextRank) return false;

        if ((state.coins || 0) < nextRank.cost) return false;

        storage.save({
            coins: state.coins - nextRank.cost,
            shopLevel: nextRank.id
        }, true);

        hud.updateBalance();
        return true;
    }
}

export const gameLogic = new GameLogic();
