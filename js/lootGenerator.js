import {
    ITEM_TYPES,
    RARITIES,
    MATERIALS,
    QUALITIES,
    ITEM_KINDS,
    MERCHANT_RANKS,
    MAGIC_BUFFS,
    CONSUMABLE_BUFFS,
    ITEM_SUFFIXES,
    CHEST_LEVELS,
    MAX_CHEST_SIZE,
    ITEM_HISTORIES
} from './lootData.js';
import { i18n } from './localization.js';
import { storage } from './storage.js';

let uidCounter = 0;

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickWeighted(itemsArray) {
    const totalWeight = itemsArray.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (const item of itemsArray) {
        if (random < item.weight) {
            return item;
        }
        random -= item.weight;
    }
    return itemsArray[itemsArray.length - 1];
}

class LootGenerator {
    _getChestRarityBonusPercent() {
        const state = storage.get();
        const inventory = state.inventory || new Array();
        let bonusPercent = 0;

        for (const item of inventory) {
            if (item.l !== 'c' || !item.b) continue;
            const kind = ITEM_KINDS[item.k];
            if (kind && kind.type === ITEM_TYPES.MAGIC.id) {
                for (const buffEntry of item.b) {
                    const buffId = buffEntry.at(0);
                    const buffVal = buffEntry.at(1);
                    if (buffId === 3) {
                        bonusPercent += buffVal;
                    }
                }
            }
        }
        return bonusPercent;
    }

        _getCurrentChestSize() {
        const state = storage.get();
        const level = state.chestLevel || 1;
        const base = CHEST_LEVELS[level] || CHEST_LEVELS[1];
        const inventory = state.inventory || new Array();

        let extraW = 0;
        let extraH = 0;

        for (const item of inventory) {
            if (item.l !== 'c' || !item.b) continue;
            const kind = ITEM_KINDS[item.k];
            if (kind && kind.type === ITEM_TYPES.MAGIC.id) {
                for (const buffEntry of item.b) {
                    const buffId = buffEntry.at(0);
                    const buffVal = buffEntry.at(1);
                    if (buffId === 4) extraH += buffVal; // chest_height
                    if (buffId === 5) extraW += buffVal; // chest_width
                }
            }
        }

        return {
            w: base.w + extraW,
            h: base.h + extraH
        };
    }


    _rollRarity(forcedRarityId) {
        if (forcedRarityId && RARITIES[forcedRarityId]) {
            return RARITIES[forcedRarityId];
        }

        const state = storage.get();
        const shopLevel = state.shopLevel || 1;
        const rank = MERCHANT_RANKS[shopLevel] || MERCHANT_RANKS[1];
        const chestRarityBonus = this._getChestRarityBonusPercent();
        const chestMult = 1 + (chestRarityBonus / 100);

        const weightedRarities = Object.values(RARITIES).map(rarity => {
            const rankMult = rank.rarityMults[rarity.id] || 1;
            const artifactMult = (rarity.id === 1) ? 1 : chestMult;
            return {
                ...rarity,
                weight: rarity.weight * rankMult * artifactMult
            };
        });

        return pickWeighted(weightedRarities);
    }

    _rollMagicBuffs(rarityId) {
        const currentSize = this._getCurrentChestSize();
        const aggregated = new Map();

        let rollsCount = 1;
        for (let i = 1; i < rarityId; i++) {
            if (Math.random() < 0.5) {
                rollsCount++;
            }
        }

        for (let i = 0; i < rollsCount; i++) {
            const addedH = aggregated.get(4) || 0;
            const addedW = aggregated.get(5) || 0;

            const availableBuffs = Object.values(MAGIC_BUFFS).filter(b => {
                if (b.code === 'chest_height' && (currentSize.h + addedH) >= MAX_CHEST_SIZE.h) {
                    return false;
                }
                if (b.code === 'chest_width' && (currentSize.w + addedW) >= MAX_CHEST_SIZE.w) {
                    return false;
                }
                return true;
            });

            const picked = pickWeighted(availableBuffs);
            const val = randomInt(picked.min, picked.max);
            const prevVal = aggregated.get(picked.id) || 0;
            aggregated.set(picked.id, prevVal + val);
        }

        const result = new Array();
        aggregated.forEach((val, id) => {
            result.push(new Array(id, val));
        });
        return result;
    }


    _rollConsumableData(rarityId, forcedKindId) {
        const state = storage.get();
        const maxChestLevel = Object.keys(CHEST_LEVELS).length;
        const isChestMaxed = (state.chestLevel || 1) >= maxChestLevel;

        let availableBuffs = Object.values(CONSUMABLE_BUFFS).filter(b => {
            if (b.code === 'chest_upgrade' && isChestMaxed) return false;
            if (forcedKindId && !b.allowedKinds.includes(forcedKindId)) return false;
            return true;
        });

        if (availableBuffs.length === 0) {
            availableBuffs = Object.values(CONSUMABLE_BUFFS).filter(b => b.code !== 'chest_upgrade');
        }

        const chosenBuff = pickWeighted(availableBuffs);
        const kindId = forcedKindId || chosenBuff.allowedKinds[randomInt(0, chosenBuff.allowedKinds.length - 1)];
        const chosenKind = ITEM_KINDS[kindId];

        let totalVal = 0;
        let totalTurns = 0;

        if (chosenBuff.code === 'chest_upgrade') {
            totalVal = chosenBuff.val;
        } else if (chosenBuff.code === 'lucky_deal') {
            for (let i = 0; i < rarityId; i++) {
                totalVal += randomInt(chosenBuff.minVal, chosenBuff.maxVal);
            }
        } else {
            for (let i = 0; i < rarityId; i++) {
                totalVal += randomInt(chosenBuff.minVal, chosenBuff.maxVal);
                totalTurns += randomInt(chosenBuff.minTurns, chosenBuff.maxTurns);
            }
            if (chosenBuff.maxTotalVal && totalVal > chosenBuff.maxTotalVal) {
                totalVal = chosenBuff.maxTotalVal;
            }
        }

        const buffData = new Array(new Array(chosenBuff.id, totalVal, totalTurns));
        return { chosenKind, buffData, chosenBuff };
    }

    generate(options = {}) {
        const typesList = Object.values(ITEM_TYPES);
        let chosenType = options.typeId
            ? typesList.find(t => t.id === options.typeId)
            : pickWeighted(typesList);

        if (options.kindId && ITEM_KINDS[options.kindId]) {
            const forcedKind = ITEM_KINDS[options.kindId];
            chosenType = typesList.find(t => t.id === forcedKind.type);
        }

        const chosenRarity = this._rollRarity(options.rarityId);

        let chosenKind = null;
        let materialId = 0;
        let qualityId = 0;
        let suffixId = 0;
        let historyId = 0;
        let buffs = new Array();

        if (chosenType.id === ITEM_TYPES.CONSUMABLE.id) {
            const consResult = this._rollConsumableData(chosenRarity.id, options.kindId);
            chosenKind = consResult.chosenKind;
            buffs = consResult.buffData;

            if (!consResult.chosenBuff.overrideName) {
                suffixId = pickWeighted(Object.values(ITEM_SUFFIXES)).id;
            }
        } else {
            const kindsOfType = Object.values(ITEM_KINDS).filter(k => k.type === chosenType.id);
            chosenKind = options.kindId
                ? ITEM_KINDS[options.kindId]
                : pickWeighted(kindsOfType);

            if (chosenKind.material) {
                const chosenMaterial = options.materialId
                    ? MATERIALS[options.materialId]
                    : pickWeighted(Object.values(MATERIALS));
                materialId = chosenMaterial.id;
            }

            if (chosenKind.quality) {
                const chosenQuality = options.qualityId
                    ? QUALITIES[options.qualityId]
                    : pickWeighted(Object.values(QUALITIES));
                qualityId = chosenQuality.id;
            }

            if (chosenType.id === ITEM_TYPES.MAGIC.id) {
                buffs = this._rollMagicBuffs(chosenRarity.id);
                suffixId = pickWeighted(Object.values(ITEM_SUFFIXES)).id;
            }

            // Для предметов типа «Прочие» (type: 4) выбираем случайную историю
            if (chosenType.id === ITEM_TYPES.MISC.id) {
                const historyKeys = Object.keys(ITEM_HISTORIES);
                if (historyKeys.length > 0) {
                    const randKey = historyKeys[randomInt(0, historyKeys.length - 1)];
                    historyId = ITEM_HISTORIES[randKey].id;
                }
            }
        }

        uidCounter = (uidCounter + 1) % 1000;

            if (!chosenKind) {
            console.error('СБОЙ ГЕНЕРАЦИИ:', {
                chosenType,
                chosenRarity,
                options,
                kindsOfType: Object.values(ITEM_KINDS).filter(k => k.type === chosenType?.id)
            });
        }
    

        return {
            u: Date.now() * 1000 + uidCounter,
            k: chosenKind.id,
            r: chosenRarity.id,
            m: materialId,
            q: qualityId,
            x: suffixId,
            y: historyId,                       // ID истории (0 = нет)
            b: buffs,
            l: options.location || 'c',
            s: options.slot ?? 0
        };
    }

    resolve(rawItem, lang = i18n.currentLang) {
        const kind = ITEM_KINDS[rawItem.k];
        const rarity = RARITIES[rawItem.r] || RARITIES[1];
        const material = rawItem.m ? MATERIALS[rawItem.m] : null;
        const quality = rawItem.q ? QUALITIES[rawItem.q] : null;
        const suffix = rawItem.x ? ITEM_SUFFIXES[rawItem.x] : null;
        const historyEntry = rawItem.y ? ITEM_HISTORIES[rawItem.y] : null;

        const genderIdx = kind.g;
        const getWord = (entry) => {
            if (!entry) return '';
            const val = entry.name[lang] ?? entry.name.en;
            return Array.isArray(val) ? val[genderIdx] : val;
        };

        let price = kind.basePrice * rarity.priceMult;
        if (material) price *= material.priceMult;
        if (quality) price *= quality.priceMult;
        //console.log(rawItem.u+ '= цена была: '+price);
        const seed = (rawItem.u * 9301 + 49297) % 233280; // <--- ДОБАВЛЕНО
        const markupPercent = (seed / 233280) * 10;       // <--- ДОБАВЛЕНО
        price *= (1 + markupPercent / 100);               // <--- ДОБАВЛЕНО        
        //console.log(rawItem.u+ '= цена стала: '+price);
        price = Math.max(1, Math.round(price));

        let formattedName = '';
        let forcedOverride = null;

        if (kind.type === ITEM_TYPES.CONSUMABLE.id && rawItem.b && rawItem.b.length > 0) {
            const consBuffDef = CONSUMABLE_BUFFS[rawItem.b.at(0).at(0)];
            if (consBuffDef) {
                if (typeof consBuffDef.forcedPrice === 'number') {
                    price = consBuffDef.forcedPrice;
                }
                if (consBuffDef.overrideName) {
                    forcedOverride = consBuffDef.overrideName[lang] || consBuffDef.overrideName.en;
                }
            }
        }

        if (forcedOverride) {
            formattedName = forcedOverride;
        } else {
            const parts = new Array(
                getWord(rarity),
                getWord(quality),
                getWord(material),
                getWord(kind),
                getWord(suffix)
            ).filter(Boolean);

            const rawName = parts.join(' ').toLowerCase();
            formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        }

        const resolvedBuffs = new Array();
        if (rawItem.b && rawItem.b.length > 0) {
            if (kind.type === ITEM_TYPES.MAGIC.id) {
                for (const bEntry of rawItem.b) {
                    const def = MAGIC_BUFFS[bEntry.at(0)];
                    if (!def) continue;
resolvedBuffs.push({
id: def.id,
code: def.code,
name: def.name[lang] || def.name.en,
value: bEntry.at(1),
unit: def.unit
});
}
} else if (kind.type === ITEM_TYPES.CONSUMABLE.id) {
for (const bEntry of rawItem.b) {
const def = CONSUMABLE_BUFFS[bEntry.at(0)];
if (!def) continue;
resolvedBuffs.push({
id: def.id,
code: def.code,
name: def.name[lang] || def.name.en,
value: bEntry.at(1),
turns: bEntry.at(2),
instant: def.instant
});
}
}
}
const historyText = historyEntry
? (historyEntry.text[lang] || historyEntry.text.en)
: '';
return {
uid: rawItem.u,
location: rawItem.l,
slot: rawItem.s,
type: kind.type,
kindId: kind.id,
rarityId: rarity.id,
color: rarity.color,
w: kind.w,
h: kind.h,
name: formattedName,
price: price,
image: kind.images[rarity.id] || kind.images[1],
buffs: resolvedBuffs,
history: historyText
};
}
}
export const lootGenerator = new LootGenerator();