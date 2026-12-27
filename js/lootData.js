// Типы предметов
export const ITEM_TYPES = {
    WEAPON: { id: 1, weight: 38 },      // Оружие / снаряжение
    MAGIC: { id: 2, weight: 15 },       // Магические
    CONSUMABLE: { id: 3, weight: 10 },  // Расходники
    MISC: { id: 4, weight: 37 }         // Прочее
};

// Редкость: [м.р., ж.р., ср.р., мн.ч.] для ru
export const RARITIES = {
    1: {
        id: 1,
        color: '#ffffff',
        weight: 55,
        priceMult: 1,
        name: {
            ru: ['', '', '', ''],
            en: 'Common',
            tr: 'Sıradan'
        }
    },
    2: {
        id: 2,
        color: '#4da6ff',
        weight: 20,
        priceMult: 5,
        name: {
            ru: ['Редкий', 'Редкая', 'Редкое', 'Редкие'],
            en: 'Rare',
            tr: 'Nadir'
        }
    },
    3: {
        id: 3,
        color: '#33cc33',
        weight: 10,
        priceMult: 7,
        name: {
            ru: ['Очень редкий', 'Очень редкая', 'Очень редкое', 'Очень редкие'],
            en: 'Very Rare',
            tr: 'Çok Nadir'
        }
    },
    4: {
        id: 4,
        color: '#ffdf00',
        weight: 9,
        priceMult: 9,
        name: {
            ru: ['Эпический', 'Эпическая', 'Эпическое', 'Эпические'],
            en: 'Epic',
            tr: 'Destansı'
        }
    },
    5: {
        id: 5,
        color: '#ff8000',
        weight: 5,
        priceMult: 12,
        name: {
            ru: ['Легендарный', 'Легендарная', 'Легендарное', 'Легендарные'],
            en: 'Legendary',
            tr: 'Efsanevi'
        }
    },
    6: {
        id: 6,
        color: '#b84dff',
        weight: 1,
        priceMult: 17,
        name: {
            ru: ['Уникальный', 'Уникальная', 'Уникальное', 'Уникальные'],
            en: 'Unique',
            tr: 'Eşsiz'
        }
    }
};

// Материалы (для предметов с material: true)
export const MATERIALS = {
    1: {
        id: 1,
        weight: 40,
        priceMult: 1,
        name: { ru: ['', '', '', ''], en: '', tr: '' }
    },
    2: {
        id: 2,
        weight: 20,
        priceMult: 1.5,
        name: {
            ru: ['Магический', 'Магическая', 'Магическое', 'Магические'],
            en: 'Magic',
            tr: 'Büyülü'
        }
    },
    3: {
        id: 3,
        weight: 15,
        priceMult: 2,
        name: {
            ru: ['Огненный', 'Огненная', 'Огненное', 'Огненные'],
            en: 'Fiery',
            tr: 'Ateşli'
        }
    },
    4: {
        id: 4,
        weight: 10,
        priceMult: 2.5,
        name: {
            ru: ['Морозный', 'Морозная', 'Морозное', 'Морозные'],
            en: 'Frost',
            tr: 'Buzul'
        }
    },
    5: {
        id: 5,
        weight: 9,
        priceMult: 3,
        name: {
            ru: ['Орихалковый', 'Орихалковая', 'Орихалковое', 'Орихалковые'],
            en: 'Orichalcum',
            tr: 'Orikalkum'
        }
    },
    6: {
        id: 6,
        weight: 5,
        priceMult: 4,
        name: {
            ru: ['Адамантиевый', 'Адамантиевая', 'Адамантиевое', 'Адамантиевые'],
            en: 'Adamantite',
            tr: 'Adamantit'
        }
    },
    7: {
        id: 7,
        weight: 1,
        priceMult: 5,
        name: {
            ru: ['Мифриловый', 'Мифриловая', 'Мифриловое', 'Мифриловые'],
            en: 'Mithril',
            tr: 'Mithril'
        }
    }
};

// Качество (для предметов с quality: true)
export const QUALITIES = {
    1: {
        id: 1,
        weight: 5,
        priceMult: 0.3,
        name: {
            ru: ['Поврежденный', 'Поврежденная', 'Поврежденное', 'Поврежденные'],
            en: 'Damaged',
            tr: 'Hasarlı'
        }
    },
    2: {
        id: 2,
        weight: 10,
        priceMult: 0.5,
        name: {
            ru: ['Треснувший', 'Треснувшая', 'Треснувшее', 'Треснувшие'],
            en: 'Cracked',
            tr: 'Çatlak'
        }
    },
    3: {
        id: 3,
        weight: 80,
        priceMult: 1,
        name: { ru: ['', '', '', ''], en: '', tr: '' }
    },
    4: {
        id: 4,
        weight: 5,
        priceMult: 2,
        name: {
            ru: ['Превосходный', 'Превосходная', 'Превосходное', 'Превосходные'],
            en: 'Superior',
            tr: 'Üstün'
        }
    }
};

// Индексы родов для русского языка: 0 = мужской, 1 = женский, 2 = средний, 3 = множественное число
export const GENDER = { M: 0, F: 1, N: 2, P: 3 };

// Виды предметов (w: ширина в клетках, h: высота в клетках)
export const ITEM_KINDS = {
    // --- ТИП 1: ОРУЖИЕ (material: true, quality: true) ---
    1: {
        id: 1, type: 1, weight: 10, basePrice: 200, w: 1, h: 1, material: true, quality: true, g: GENDER.N,
        name: { ru: 'Копье', en: 'Spear', tr: 'Mızrak' },
        images: {
            1: 'assets/spear.png',
            2: 'assets/spear.png',
            3: 'assets/spear.png',
            4: 'assets/spear2.png',
            5: 'assets/spear2.png',
            6: 'assets/spear2.png'
        }
    },
    2: {
        id: 2, type: 1, weight: 10, basePrice: 150, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Топор', en: 'Axe', tr: 'Balta' },
        images: {
            1: 'assets/axe.png',
            2: 'assets/axe.png',
            3: 'assets/axe2.png',
            4: 'assets/axe2.png',
            5: 'assets/axe3.png',
            6: 'assets/axe4.png'
        }
    },
    3: {
        id: 3, type: 1, weight: 10, basePrice: 300, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Меч', en: 'Sword', tr: 'Kılıç' },
        images: {
            1: 'assets/sword.png',
            2: 'assets/sword.png',
            3: 'assets/sword2.png',
            4: 'assets/sword2.png',
            5: 'assets/sword3.png',
            6: 'assets/sword4.png'
        }
    },
    4: {
        id: 4, type: 1, weight: 10, basePrice: 50, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Нож', en: 'Knife', tr: 'Bıçak' },
        images: {
            1: 'assets/knife.png',
            2: 'assets/knife.png',
            3: 'assets/knife.png',
            4: 'assets/knife.png',
            5: 'assets/knife.png',
            6: 'assets/knife.png'
        }
    },
    5: {
        id: 5, type: 1, weight: 10, basePrice: 250, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Щит', en: 'Shield', tr: 'Kalkan' },
        images: {
            1: 'assets/shield.png',
            2: 'assets/shield.png',
            3: 'assets/shield2.png',
            4: 'assets/shield3.png',
            5: 'assets/shield4.png',
            6: 'assets/shield5.png'
        }
    },
    6: {
        id: 6, type: 1, weight: 10, basePrice: 150, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Шлем', en: 'Helmet', tr: 'Miğfer' },
        images: {
            1: 'assets/helmet.png',
            2: 'assets/helmet.png',
            3: 'assets/helmet2.png',
            4: 'assets/helmet3.png',
            5: 'assets/helmet4.png',
            6: 'assets/helmet5.png'
        }
    },
    7: {
        id: 7, type: 1, weight: 10, basePrice: 80, w: 1, h: 1, material: true, quality: true, g: GENDER.P,
        name: { ru: 'Перчатки', en: 'Gloves', tr: 'Eldiven' },
        images: {
            1: 'assets/gloves.png',
            2: 'assets/gloves2.png',
            3: 'assets/gloves3.png',
            4: 'assets/gloves4.png',
            5: 'assets/gloves5.png',
            6: 'assets/gloves6.png'
        }
    },
    8: {
        id: 8, type: 1, weight: 10, basePrice: 400, w: 1, h: 1, material: true, quality: true, g: GENDER.F,
        name: { ru: 'Броня', en: 'Armor', tr: 'Zırh' },
        images: {
            1: 'assets/armor.png',
            2: 'assets/armor2.png',
            3: 'assets/armor3.png',
            4: 'assets/armor4.png',
            5: 'assets/armor5.png',
            6: 'assets/armor6.png'
        }
    },
    9: {
        id: 9, type: 1, weight: 10, basePrice: 110, w: 1, h: 1, material: true, quality: true, g: GENDER.P,
        name: { ru: 'Ботинки', en: 'Boots', tr: 'Çizme' },
        images: {
            1: 'assets/boots.png',
            2: 'assets/boots2.png',
            3: 'assets/boots3.png',
            4: 'assets/boots4.png',
            5: 'assets/boots5.png',
            6: 'assets/boots6.png'
        }
    },
    10: {
        id: 10, type: 1, weight: 10, basePrice: 100, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Пояс', en: 'Belt', tr: 'Kemer' },
        images: {
            1: 'assets/belt.png',
            2: 'assets/belt2.png',
            3: 'assets/belt3.png',
            4: 'assets/belt4.png',
            5: 'assets/belt5.png',
            6: 'assets/belt6.png'
        }
    },
    11: {
        id: 11, type: 1, weight: 10, basePrice: 140, w: 1, h: 1, material: true, quality: true, g: GENDER.F,
        name: { ru: 'Алебарда', en: 'Halberd', tr: 'Teber' },
        images: {
            1: 'assets/halberd.png',
            2: 'assets/halberd.png',
            3: 'assets/halberd.png',
            4: 'assets/halberd.png',
            5: 'assets/halberd.png',
            6: 'assets/halberd.png'
        }
    },
    12: {
        id: 12, type: 1, weight: 10, basePrice: 60, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Кинжал', en: 'Dagger', tr: 'Hançer' },
        images: {
            1: 'assets/dagger.png',
            2: 'assets/dagger.png',
            3: 'assets/dagger.png',
            4: 'assets/dagger2.png',
            5: 'assets/dagger2.png',
            6: 'assets/dagger2.png'
        }
    },
    13: {
        id: 13, type: 1, weight: 10, basePrice: 130, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
        name: { ru: 'Лук', en: 'Bow', tr: 'Yay' },
        images: {
            1: 'assets/bow.png',
            2: 'assets/bow.png',
            3: 'assets/bow.png',
            4: 'assets/bow2.png',
            5: 'assets/bow2.png',
            6: 'assets/bow2.png'
}
},
14: {
id: 14, type: 1, weight: 10, basePrice: 180, w: 1, h: 1, material: true, quality: true, g: GENDER.M,
name: { ru: 'Арбалет', en: 'Crossbow', tr: 'Arbalet' },
images: {
1: 'assets/crossbow.png',
2: 'assets/crossbow.png',
3: 'assets/crossbow.png',
4: 'assets/crossbow2.png',
5: 'assets/crossbow2.png',
6: 'assets/crossbow2.png'
}
},
15: {
id: 15, type: 1, weight: 10, basePrice: 70, w: 1, h: 1, material: true, quality: true, g: GENDER.F,
name: { ru: 'Дубина', en: 'Club', tr: 'Sopa' },
images: {
1: 'assets/club.png',
2: 'assets/club.png',
3: 'assets/club.png',
4: 'assets/club.png',
5: 'assets/club.png',
6: 'assets/club.png'
}
},
// --- ТИП 4: ПРОЧЕЕ (material: false, quality: false) ---
16: {
id: 16, type: 4, weight: 10, basePrice: 130, w: 1, h: 1, material: false, quality: false, g: GENDER.P,
name: { ru: 'Часы', en: 'Watch', tr: 'Saat' },
images: {
1: 'assets/watch.png',
2: 'assets/watch.png',
3: 'assets/watch.png',
4: 'assets/watch2.png',
5: 'assets/watch2.png',
6: 'assets/watch2.png'
}
},
17: {
id: 17, type: 4, weight: 10, basePrice: 10, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Ключ', en: 'Key', tr: 'Anahtar' },
images: {
1: 'assets/key.png',
2: 'assets/key.png',
3: 'assets/key2.png',
4: 'assets/key2.png',
5: 'assets/key3.png',
6: 'assets/key3.png'
}
},
18: {
id: 18, type: 4, weight: 10, basePrice: 50, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Монета', en: 'Coin', tr: 'Sikke' },
images: {
1: 'assets/coin.png',
2: 'assets/coin.png',
3: 'assets/coin2.png',
4: 'assets/coin2.png',
5: 'assets/coin3.png',
6: 'assets/coin4.png'
}
},
19: {
id: 19, type: 4, weight: 10, basePrice: 800, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Драгоценность', en: 'Gem', tr: 'Mücevher' },
images: {
1: 'assets/gem.png',
2: 'assets/gem.png',
3: 'assets/gem.png',
4: 'assets/gem2.png',
5: 'assets/gem2.png',
6: 'assets/gem2.png'
}
},
20: {
id: 20, type: 4, weight: 10, basePrice: 200, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Серьга', en: 'Earring', tr: 'Küpe' },
images: {
1: 'assets/earring.png',
2: 'assets/earring.png',
3: 'assets/earring.png',
4: 'assets/earring2.png',
5: 'assets/earring2.png',
6: 'assets/earring2.png'
}
},
21: {
id: 21, type: 4, weight: 10, basePrice: 300, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Браслет', en: 'Bracelet', tr: 'Bilezik' },
images: {
1: 'assets/bracelet.png',
2: 'assets/bracelet.png',
3: 'assets/bracelet.png',
4: 'assets/bracelet2.png',
5: 'assets/bracelet2.png',
6: 'assets/bracelet2.png'
}
},
22: {
id: 22, type: 4, weight: 10, basePrice: 10, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Камень', en: 'Stone', tr: 'Taş' },
images: {
1: 'assets/stone.png',
2: 'assets/stone.png',
3: 'assets/stone.png',
4: 'assets/stone.png',
5: 'assets/stone.png',
6: 'assets/stone.png'
}
},
23: {
id: 23, type: 4, weight: 10, basePrice: 11, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Гриб', en: 'Mushroom', tr: 'Mantar' },
images: {
1: 'assets/mushroom.png',
2: 'assets/mushroom2.png',
3: 'assets/mushroom2.png',
4: 'assets/mushroom3.png',
5: 'assets/mushroom3.png',
6: 'assets/mushroom4.png'
}
},
24: {
id: 24, type: 4, weight: 10, basePrice: 400, w: 1, h: 1, material: false, quality: false, g: GENDER.N,
name: { ru: 'Сердце монстра', en: 'Monster Heart', tr: 'Canavar Kalbi' },
images: {
1: 'assets/monster_heart.png',
2: 'assets/monster_heart.png',
3: 'assets/monster_heart2.png',
4: 'assets/monster_heart2.png',
5: 'assets/monster_heart3.png',
6: 'assets/monster_heart3.png'
}
},
25: {
id: 25, type: 4, weight: 10, basePrice: 200, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Глаз монстра', en: 'Monster Eye', tr: 'Canavar Gözü' },
images: {
1: 'assets/monster_eye.png',
2: 'assets/monster_eye.png',
3: 'assets/monster_eye.png',
4: 'assets/monster_eye2.png',
5: 'assets/monster_eye2.png',
6: 'assets/monster_eye2.png'
}
},
// --- ТИП 3: РАСХОДНИКИ (material: false, quality: false) ---
26: {
id: 26, type: 3, weight: 10, basePrice: 124, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Сделка', en: 'Deal', tr: 'Anlaşma' },
images: {
1: 'assets/deal.png',
2: 'assets/deal.png',
3: 'assets/deal.png',
4: 'assets/deal2.png',
5: 'assets/deal2.png',
6: 'assets/deal2.png'
}
},
27: {
id: 27, type: 3, weight: 10, basePrice: 124, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Лупа', en: 'Magnifier', tr: 'Büyüteç' },
images: {
1: 'assets/magnifier.png',
2: 'assets/magnifier.png',
3: 'assets/magnifier.png',
4: 'assets/magnifier.png',
5: 'assets/magnifier.png',
6: 'assets/magnifier.png'
}
},
28: {
id: 28, type: 3, weight: 10, basePrice: 124, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Свиток', en: 'Scroll', tr: 'Parşömen' },
images: {
1: 'assets/scroll.png',
2: 'assets/scroll2.png',
3: 'assets/scroll3.png',
4: 'assets/scroll4.png',
5: 'assets/scroll5.png',
6: 'assets/scroll6.png'
}
},
29: {
id: 29, type: 3, weight: 10, basePrice: 124, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Гримуар', en: 'Grimoire', tr: 'Büyü Kitabı' },
images: {
1: 'assets/grimoire.png',
2: 'assets/grimoire2.png',
3: 'assets/grimoire3.png',
4: 'assets/grimoire4.png',
5: 'assets/grimoire5.png',
6: 'assets/grimoire6.png'
}
},
30: {
id: 30, type: 3, weight: 10, basePrice: 124, w: 1, h: 1, material: false, quality: false, g: GENDER.N,
name: { ru: 'Зелье', en: 'Potion', tr: 'İksir' },
images: {
1: 'assets/potion.png',
2: 'assets/potion2.png',
3: 'assets/potion3.png',
4: 'assets/potion4.png',
5: 'assets/potion5.png',
6: 'assets/potion6.png'
}
},
31: {
id: 31, type: 3, weight: 10, basePrice: 124, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Философский камень', en: 'Philosopher Stone', tr: 'Felsefe Taşı' },
images: {
1: 'assets/philosopher_stone.png',
2: 'assets/philosopher_stone.png',
3: 'assets/philosopher_stone2.png',
4: 'assets/philosopher_stone2.png',
5: 'assets/philosopher_stone3.png',
6: 'assets/philosopher_stone3.png'
}
},
32: {
id: 32, type: 3, weight: 10, basePrice: 450, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Сундук', en: 'Chest', tr: 'Sandık' },
images: {
1: 'assets/chest.png',
2: 'assets/chest.png',
3: 'assets/chest.png',
4: 'assets/chest.png',
5: 'assets/chest.png',
6: 'assets/chest.png'
}
},
// --- ТИП 2: МАГИЧЕСКИЕ (material: false, quality: false) ---
33: {
id: 33, type: 2, weight: 10, basePrice: 550, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Талисман', en: 'Talisman', tr: 'Tılsım' },
images: {
1: 'assets/talisman.png',
2: 'assets/talisman.png',
3: 'assets/talisman.png',
4: 'assets/talisman2.png',
5: 'assets/talisman2.png',
6: 'assets/talisman2.png'
}
},
34: {
id: 34, type: 2, weight: 10, basePrice: 550, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Руна', en: 'Rune', tr: 'Rün' },
images: {
1: 'assets/rune.png',
2: 'assets/rune.png',
3: 'assets/rune.png',
4: 'assets/rune2.png',
5: 'assets/rune2.png',
6: 'assets/rune2.png'
}
},
35: {
id: 35, type: 2, weight: 10, basePrice: 550, w: 1, h: 1, material: false, quality: false, g: GENDER.N,
name: { ru: 'Кольцо', en: 'Ring', tr: 'Yüzük' },
images: {
1: 'assets/ring.png',
2: 'assets/ring2.png',
3: 'assets/ring3.png',
4: 'assets/ring4.png',
5: 'assets/ring5.png',
6: 'assets/ring6.png'
}
},
36: {
id: 36, type: 2, weight: 10, basePrice: 550, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Амулет', en: 'Amulet', tr: 'Muska' },
images: {
1: 'assets/amulet.png',
2: 'assets/amulet2.png',
3: 'assets/amulet3.png',
4: 'assets/amulet4.png',
5: 'assets/amulet5.png',
6: 'assets/amulet6.png'
}
},
//прочие
37: {
id: 37, type: 4, weight: 10, basePrice: 60, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Кукла', en: 'Doll', tr: 'Oyuncak Bebek' },
images: {
1: 'assets/doll.png',
2: 'assets/doll.png',
3: 'assets/doll.png',
4: 'assets/doll.png',
5: 'assets/doll.png',
6: 'assets/doll.png'
}
},

38: {
id: 38, type: 4, weight: 10, basePrice: 50, w: 1, h: 1, material: false, quality: false, g: GENDER.F,
name: { ru: 'Игрушка', en: 'Toy', tr: 'Oyuncak' },
images: {
1: 'assets/toy.png',
2: 'assets/toy.png',
3: 'assets/toy.png',
4: 'assets/toy.png',
5: 'assets/toy.png',
6: 'assets/toy.png'
}
},

39: {
id: 39, type: 4, weight: 10, basePrice: 90, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Кошелек', en: 'Wallet ', tr: 'Cüzdan' },
images: {
1: 'assets/wallet.png',
2: 'assets/wallet.png',
3: 'assets/wallet.png',
4: 'assets/wallet.png',
5: 'assets/wallet.png',
6: 'assets/wallet.png'
}
},

40: {
id: 40, type: 4, weight: 10, basePrice: 110, w: 1, h: 1, material: false, quality: false, g: GENDER.M,
name: { ru: 'Фонарь', en: 'Lantern ', tr: 'Fener' },
images: {
1: 'assets/light.png',
2: 'assets/light.png',
3: 'assets/light.png',
4: 'assets/light.png',
5: 'assets/light.png',
6: 'assets/light.png'
}
}

};

// Уровни сундука (chestLevel: 1..6)
export const CHEST_LEVELS = {
    1: { id: 1, w: 5, h: 8 },
    2: { id: 1, w: 6, h: 8 },
    3: { id: 2, w: 6, h: 9 },
    4: { id: 2, w: 6, h: 10 },
    5: { id: 3, w: 7, h: 10 },
    6: { id: 3, w: 7, h: 11 }
};

// Максимально допустимый размер сундука с учетом всех уровней и баффов
export const MAX_CHEST_SIZE = { w: 11, h: 16 };


// Ранги торговца (shopLevel: 1..6)
/*
export const MERCHANT_RANKS = {
    1: {
        id: 1,
        cost: 0,
        rarityMults: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Ученик лавочника', en: 'Shopkeeper Apprentice', tr: 'Dükkan Çırağı' }
    },
    2: {
        id: 2,
        cost: 10000,
        rarityMults: { 1: 1, 2: 2, 3: 1, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Торговец', en: 'Merchant', tr: 'Tüccar' }
    },
    3: {
        id: 3,
        cost: 50000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Опытный купец', en: 'Seasoned Trader', tr: 'Deneyimli Tüccar' }
    },
    4: {
        id: 4,
        cost: 100000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 1, 6: 1 },
        name: { ru: 'Мастер гильдии', en: 'Guild Master', tr: 'Lonca Ustası' }
    },
    5: {
        id: 5,
        cost: 250000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 1 },
        name: { ru: 'Придворный поставщик', en: 'Royal Purveyor', tr: 'Saray Tedarikçisi' }
    },
    6: {
        id: 6,
        cost: 1000000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 },
        name: { ru: 'Легенда торговли', en: 'Trade Legend', tr: 'Ticaret Efsanesi' }
    }
};*/

// Ранги торговца (shopLevel: 1..6)
/*
export const MERCHANT_RANKS = {
    1: {
        id: 1,
        cost: 0,
        rarityMults: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Ученик лавочника', en: 'Shopkeeper Apprentice', tr: 'Dükkan Çırağı' }
    },
    2: {
        id: 2,
        cost: 5000,
        rarityMults: { 1: 1, 2: 2, 3: 1, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Торговец', en: 'Merchant', tr: 'Tüccar' }
    },
    3: {
        id: 3,
        cost: 15000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Опытный купец', en: 'Seasoned Trader', tr: 'Deneyimli Tüccar' }
    },
    4: {
        id: 4,
        cost: 50000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 1, 6: 1 },
        name: { ru: 'Мастер гильдии', en: 'Guild Master', tr: 'Lonca Ustası' }
    },
    5: {
        id: 5,
        cost: 150000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 1 },
        name: { ru: 'Придворный поставщик', en: 'Royal Purveyor', tr: 'Saray Tedarikçisi' }
    },
    6: {
        id: 6,
        cost: 1000000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 },
        name: { ru: 'Легенда торговли', en: 'Trade Legend', tr: 'Ticaret Efsanesi' }
    }
};*/
const MAX_RARITY_MULTS = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };

export const MERCHANT_RANKS = {
    1: {
        id: 1,
        cost: 0,
        rarityMults: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Ученик лавочника', en: 'Shopkeeper Apprentice', tr: 'Dükkan Çırağı' }
    },
    2: {
        id: 2,
        cost: 2000,
        rarityMults: { 1: 1, 2: 2, 3: 1, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Торговец', en: 'Merchant', tr: 'Tüccar' }
    },
    3: {
        id: 3,
        cost: 4000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 1, 5: 1, 6: 1 },
        name: { ru: 'Опытный купец', en: 'Seasoned Trader', tr: 'Deneyimli Tüccar' }
    },
    4: {
        id: 4,
        cost: 7000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 1, 6: 1 },
        name: { ru: 'Мастер гильдии', en: 'Guild Master', tr: 'Lonca Ustası' }
    },
    5: {
        id: 5,
        cost: 10000,
        rarityMults: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 1 },
        name: { ru: 'Придворный поставщик', en: 'Royal Purveyor', tr: 'Saray Tedarikçisi' }
    },
    6: {
        id: 6,
        cost: 15000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Мифический купец', en: 'Mythic Merchant', tr: 'Efsanevi Tüccar' }
    },
    7: {
        id: 7,
        cost: 20000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Уважаемый негоциант', en: 'Respected Trader', tr: 'Saygın Tüccar' }
    },
    8: {
        id: 8,
        cost: 30000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Глава каравана', en: 'Caravan Leader', tr: 'Kervan Başı' }
    },
    9: {
        id: 9,
        cost: 50000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Барон рынка', en: 'Market Baron', tr: 'Pazar Baronu' }
    },
    10: {
        id: 10,
        cost: 75000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Магнат империи', en: 'Empire Tycoon', tr: 'İmparatorluk Kralı' }
    },
    11: {
        id: 11,
        cost: 100000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Хранитель казны', en: 'Treasury Keeper', tr: 'Hazine Bekçisi' }
    },
    12: {
        id: 12,
        cost: 130000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Владыка монет', en: 'Coin Sovereign', tr: 'Sikkesultanı' }
    },
    13: {
        id: 13,
        cost: 180000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Архитектор богатства', en: 'Architect of Wealth', tr: 'Servet Mimarı' }
    },
    14: {
        id: 14,
        cost: 250000,
        rarityMults: MAX_RARITY_MULTS,
        name: { ru: 'Легенда торговли', en: 'Trade Legend', tr: 'Ticaret Efsanesi' }
    }    
};


// Баффы магических предметов (тип 2: Талисман, Руна, Кольцо, Амулет)
export const MAGIC_BUFFS = {
    1: {
        id: 1,
        code: 'sell_bonus', // Наценка при продажах (%)
        weight: 25,
        min: 1,
        max: 3,
        unit: '%',
        name: { ru: 'Наценка при продажах', en: 'Sell Price Bonus', tr: 'Satış Fiyatı Bonusu' }
    },
    2: {
        id: 2,
        code: 'buy_discount', // Скидка при покупках (%)
        weight: 25,
        min: 1,
        max: 3,
        unit: '%',
        name: { ru: 'Скидка при покупках', en: 'Purchase Discount', tr: 'Satın Alma İndirimi' }
    },
    3: {
        id: 3,
        code: 'rarity_chance', // Повышение шанса редких предметов (%)
        weight: 45,
        min: 3,
        max: 7,
        unit: '%',
        name: { ru: 'Шанс редких предметов', en: 'Rare Item Chance', tr: 'Nadir Eşya Şansı' }
    },
    4: {
        id: 4,
        code: 'chest_height', // Увеличение сундука по высоте (клеток)
        weight: 3,
        min: 1,
        max: 1,
        unit: '',
        name: { ru: 'Высота сундука', en: 'Chest Height', tr: 'Sandık Yüksekliği' }
    },
    5: {
        id: 5,
        code: 'chest_width', // Увеличение сундука по ширине (клеток)
        weight: 2,
        min: 1,
        max: 1,
        unit: '',
        name: { ru: 'Ширина сундука', en: 'Chest Width', tr: 'Sandık Genişliği' }
    }
};

// Баффы расходников (тип 3)
// allowedKinds: 26 (Сделка), 27 (Лупа), 28 (Свиток), 29 (Гримуар), 30 (Зелье), 31 (Философский камень), 32 (Сундук)
export const CONSUMABLE_BUFFS = {
    1: {
        id: 1,
        code: 'temp_sell_bonus', // Временная наценка на продажу
        weight: 38,
        allowedKinds: Array.of(27, 28, 29, 30, 31),
        minVal: 6,
        maxVal: 9,
        minTurns: 2,
        maxTurns: 4,
        instant: false,
        overrideName: null,
        name: { ru: 'Наценка на продажу', en: 'Sell Price Boost', tr: 'Satış Fiyatı Artışı' }
    },
    2: {
        id: 2,
        code: 'temp_buy_discount', // Временная скидка на покупку
        weight: 37,
        allowedKinds: Array.of(27, 28, 29, 30, 31),
        minVal: 6,
        maxVal: 9,
        maxTotalVal: 90,
        minTurns: 2,
        maxTurns: 4,
        instant: false,
        overrideName: null,
        name: { ru: 'Скидка на покупку', en: 'Purchase Discount', tr: 'Satın Alma İndirimi' }
    },
    3: {
        id: 3,
        code: 'lucky_deal', // Удачная сделка (мгновенно 100..200 монет, цена 0)
        weight: 20,
        allowedKinds: Array.of(26),
        minVal: 100,
        maxVal: 700,
        instant: true,
        forcedPrice: 0,
        overrideName: { ru: 'Удачная сделка', en: 'Lucky Deal', tr: 'Şanslı Anlaşma' },
        name: { ru: 'Удачная сделка', en: 'Lucky Deal', tr: 'Şanslı Anlaşma' }
    },
    4: {
        id: 4,
        code: 'chest_upgrade', // Прокачка сундука (+1 уровень)
        weight: 5,
        allowedKinds: Array.of(32),
        val: 1,
        instant: true,
        overrideName: { ru: 'Прокачка сундука', en: 'Chest Upgrade', tr: 'Sandık Yükseltme' },
        name: { ru: 'Прокачка сундука', en: 'Chest Upgrade', tr: 'Sandık Yükseltme' }
    }
};


// Суффиксы названий для магических предметов и расходников
export const ITEM_SUFFIXES = {
    1: {
        id: 1,
        weight: 10,
        name: { ru: 'купца', en: 'of the Merchant', tr: 'Tüccar' }
    },
    2: {
        id: 2,
        weight: 10,
        name: { ru: 'жадности', en: 'of Greed', tr: 'Açgözlülük' }
    },
    3: {
        id: 3,
        weight: 10,
        name: { ru: 'удачи', en: 'of Luck', tr: 'Şans' }
    },
    4: {
        id: 4,
        weight: 10,
        name: { ru: 'торговли', en: 'of Trade', tr: 'Ticaret' }
    },
    5: {
        id: 5,
        weight: 10,
        name: { ru: 'мастерства', en: 'of Mastery', tr: 'Ustalık' }
    }
};

// Истории для предметов типа «Прочие» (type: 4)
export const ITEM_HISTORIES = {
    1: {
        id: 1,
        text: {
            ru: 'Этот предмет нашли в логове дракона',
            en: 'This item was found in a dragon’s lair',
            tr: 'Bu eşya bir ejderha ininde bulundu'
        }
    },
    2: {
        id: 2,
        text: {
            ru: 'Несколько лет пролежало в гнезде грифона',
            en: 'Lay in a griffin’s nest for several years',
            tr: 'Yıllarca bir grifon yuvasında durdu'
        }
    },
    3: {
        id: 3,
        text: {
            ru: 'Авантюрист бился как лев, чтобы добыть этот предмет',
            en: 'An adventurer fought like a lion to claim this item',
            tr: 'Bir maceracı bu eşyayı elde etmek için aslan gibi savaştı'
        }
    },
    4: {
        id: 4,
        text: {
            ru: 'Досталось от дедушки в наследство',
            en: 'Inherited from a grandfather',
            tr: 'Büyükbabadan miras kaldı'
        }
    },
    5: {
        id: 5,
        text: {
            ru: 'Продавец клянется, что нашел в подворотне',
            en: 'The seller swears they found it in a back alley',
            tr: 'Satıcı bunu arka sokakta bulduğuna yemin ediyor'
        }
    },
    6: {
        id: 6,
        text: {
            ru: 'Пахнет пылью, но возможно это редкость',
            en: 'Smells like dust, yet it might be a rarity',
            tr: 'Toz kokuyor ama nadir bir parça olabilir'
        }
    },
    7: {
        id: 7,
        text: {
            ru: 'Сняли с гоблина-разведчика у самой границы',
            en: 'Taken off a goblin scout right near the border',
            tr: 'Sınırın hemen yakınındaki bir goblin gözcüsünden alındı'
        }
    },
    8: {
        id: 8,
        text: {
            ru: 'Говорят, этой штукой владел сам герцог',
            en: 'They say the duke himself once owned this piece',
            tr: 'Bunun bir zamanlar bizzat düke ait olduğu söyleniyor'
        }
    },
    9: {
        id: 9,
        text: {
            ru: 'Выменяно у бродячего торговца на мешок репы',
            en: 'Traded from a wandering merchant for a sack of turnips',
            tr: 'Gezgin bir tüccardan bir çuval şalgam karşılığında takas edildi'
        }
    },
    10: {
        id: 10,
        text: {
            ru: 'Выловлено вчера в замковом рву, ещё даже не высохло',
            en: 'Fished out of the castle moat yesterday, still not dry',
            tr: 'Dün kale hendeğinden çıkarıldı, henüz kurumadı bile'
        }
    },
    11: {
        id: 11,
        text: {
            ru: 'Выиграно в карты у пьяного наёмника в таверне',
            en: 'Won at cards from a drunk mercenary at the tavern',
            tr: 'Handa sarhoş bir paralı askerden iskambil oyununda kazanıldı'
        }
    },
    12: {
        id: 12,
        text: {
            ru: 'Целый отряд авантюристов погиб, чтобы добыть эту вещь',
            en: 'An entire squad of adventurers perished to obtain this thing',
            tr: 'Bu şeyi ele geçirmek için koca bir maceracı ekibi can verdi'
        }
    },
    13: {
        id: 13,
        text: {
            ru: 'Нашли под кустом после нападения троллей',
            en: 'Found under a bush after a troll attack',
            tr: 'Trol saldırısından sonra bir çalının altında bulundu'
        }
    }
};
