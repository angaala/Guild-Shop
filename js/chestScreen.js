import { storage } from './storage.js';
import { gameLogic } from './gameLogic.js';
import { audio } from './audio.js';
import { i18n } from './localization.js';

class ChestScreen {
    constructor() {
        this.selectedUid = null;
        this.cellSize = 36;
        this.gap = 3;
        this.padding = 6;
        this.dragState = null;
        this.lastGridKey = '';
        this.itemElements = new Map();

        this._onPointerMove = this._onPointerMove.bind(this);
        this._onPointerUp = this._onPointerUp.bind(this);
        this._onResize = this._onResize.bind(this);
        this._onOutsidePointerDown = this._onOutsidePointerDown.bind(this);
    }

    init() {
        this.container = document.getElementById('screen-chest');
        this.levelText = document.getElementById('chest-level-val');
        this.sizeText = document.getElementById('chest-size-val');
        this.btnSort = document.getElementById('btn-chest-sort');
        this.wrapper = document.getElementById('chest-grid-wrapper');
        this.gridEl = document.getElementById('chest-grid');
        this.tooltipEl = document.getElementById('chest-tooltip');

        if (this.btnSort) {
            this.btnSort.addEventListener('click', () => {
                this.hideTooltip();
                const sorted = gameLogic.autoSortChest();
                audio.playDrop(sorted);
                this.render();
            });
        }

        window.addEventListener('resize', this._onResize);
        document.addEventListener('pointerdown', this._onOutsidePointerDown);
        this.render();
    }

    _onResize() {
        this.hideTooltip();
        if (this.container && this.container.classList.contains('active')) {
            this.render();
        }
    }

    _onOutsidePointerDown(e) {
        if (!this.selectedUid) return;
        if (!e.target.closest('.chest-item')) {
            this.hideTooltip();
        }
    }

    hideTooltip() {
        this.selectedUid = null;
        if (this.tooltipEl) {
            this.tooltipEl.classList.add('hidden');
        }
        this.itemElements.forEach(el => el.classList.remove('selected'));
    }

    render() {
        if (!this.gridEl) return;

        const state = storage.get();
        const { w, h } = gameLogic.getChestDimensions();

        if (this.levelText) this.levelText.textContent = state.chestLevel || 1;
        if (this.sizeText) this.sizeText.textContent = `${w}×${h}`;

        const availW = (this.wrapper.clientWidth || 320) - this.padding * 2 - this.gap * (w - 1);
        const availH = (this.wrapper.clientHeight || 400) - this.padding * 2 - this.gap * (h - 1);
        this.cellSize = Math.max(22, Math.floor(Math.min(availW / w, availH / h)));

        // Перестраиваем фоновые клетки только если изменились размеры сетки или ячеек
        const gridKey = `${w}x${h}_${this.cellSize}`;
        if (this.lastGridKey !== gridKey) {
            this.lastGridKey = gridKey;
            this.gridEl.style.gridTemplateColumns = `repeat(${w}, ${this.cellSize}px)`;
            this.gridEl.style.gridTemplateRows = `repeat(${h}, ${this.cellSize}px)`;
            this.gridEl.style.gap = `${this.gap}px`;
            this.gridEl.style.padding = `${this.padding}px`;

            this.gridEl.querySelectorAll('.chest-cell').forEach(cell => cell.remove());
            this.cells = [];
            const totalCells = w * h;
            for (let i = 0; i < totalCells; i++) {
                const cell = document.createElement('div');
                cell.className = 'chest-cell';
                cell.dataset.slot = i;
                this.gridEl.appendChild(cell);
                this.cells.push(cell);
            }
        }

        const items = gameLogic.getItemsByLocation('c');
        const activeUids = new Set(items.map(i => i.uid));

        if (this.selectedUid && !activeUids.has(this.selectedUid)) {
            this.hideTooltip();
        }

        // Удаляем DOM-узлы тех предметов, которых больше нет в сундуке
        for (const [uid, el] of this.itemElements.entries()) {
            if (!activeUids.has(uid)) {
                el.remove();
                this.itemElements.delete(uid);
            }
        }

        // Создаем новые или обновляем позиции уже существующих предметов без перезагрузки img
        for (const item of items) {
            this._syncItemElement(item, w);
        }
    }

    _applyItemVisual(el, item) {
        el.style.borderColor = item.color;
        if (!item.image) {
            el.classList.add('no-image');
            el.style.backgroundColor = item.color;
            return;
        }

        const img = document.createElement('img');
        img.src = item.image;
        img.alt = item.name;
        img.onerror = () => {
            el.classList.add('no-image');
            el.style.backgroundColor = item.color;
        };
        el.appendChild(img);
    }

    _syncItemElement(item, gridW) {
        const startX = item.slot % gridW;
        const startY = Math.floor(item.slot / gridW);

        const left = this.padding + startX * (this.cellSize + this.gap);
        const top = this.padding + startY * (this.cellSize + this.gap);
        const width = item.w * this.cellSize + (item.w - 1) * this.gap;
        const height = item.h * this.cellSize + (item.h - 1) * this.gap;

        let el = this.itemElements.get(item.uid);
        if (!el) {
            el = document.createElement('div');
            el.className = 'chest-item';
            this._applyItemVisual(el, item);
            el.addEventListener('pointerdown', (e) => this._onItemPointerDown(e, item.uid, el));
            this.gridEl.appendChild(el);
            this.itemElements.set(item.uid, el);
        }

        el.classList.toggle('selected', item.uid === this.selectedUid);
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
    }
    _onItemPointerDown(e, uid, sourceEl) {
        e.preventDefault();
        e.stopPropagation();
        if (this.dragState) return;

        const item = gameLogic.getItemsByLocation('c').find(i => i.uid === uid);
        if (!item) return;

        audio.playDragStart();

        const rect = sourceEl.getBoundingClientRect();
        const ghost = document.createElement('div');
        ghost.className = 'chest-drag-ghost';
        ghost.style.width = `${rect.width}px`;
        ghost.style.height = `${rect.height}px`;
        ghost.style.left = `${rect.left}px`;
        ghost.style.top = `${rect.top}px`;

        if (sourceEl.classList.contains('no-image')) {
            ghost.classList.add('no-image');
            ghost.style.backgroundColor = item.color;
            ghost.style.borderColor = '#ffcc00';
        } else {
            const img = document.createElement('img');
            img.src = item.image;
            ghost.appendChild(img);
        }

        this.dragState = {
            item,
            sourceEl,
            ghost,
            startX: e.clientX,
            startY: e.clientY,
            offsetX: e.clientX - rect.left,
            offsetY: e.clientY - rect.top,
            hasMoved: false,
            targetSlot: item.slot,
            isValid: true
        };

        window.addEventListener('pointermove', this._onPointerMove);
        window.addEventListener('pointerup', this._onPointerUp);
        window.addEventListener('pointercancel', this._onPointerUp);
    }

    _onPointerMove(e) {
        if (!this.dragState) return;

        const { item, sourceEl, ghost, startX, startY, offsetX, offsetY } = this.dragState;

        if (!this.dragState.hasMoved) {
            const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
            if (dist < 6) return;

            this.dragState.hasMoved = true;
            this.hideTooltip();
            sourceEl.classList.add('dragging-source');
            document.body.appendChild(ghost);
        }

        const ghostLeft = e.clientX - offsetX;
        const ghostTop = e.clientY - offsetY;

        ghost.style.left = `${ghostLeft}px`;
        ghost.style.top = `${ghostTop}px`;

        const gridRect = this.gridEl.getBoundingClientRect();
        const relX = ghostLeft - gridRect.left - this.padding + this.cellSize * 0.4;
        const relY = ghostTop - gridRect.top - this.padding + this.cellSize * 0.4;

        const step = this.cellSize + this.gap;
        const col = Math.floor(relX / step);
        const row = Math.floor(relY / step);

        const { w, h } = gameLogic.getChestDimensions();
        this._clearHighlights();

        if (col >= 0 && row >= 0 && col < w && row < h) {
            const slot = row * w + col;
            const isValid = gameLogic.canPlaceInChest(slot, item.w, item.h, item.uid);
            this.dragState.targetSlot = slot;
            this.dragState.isValid = isValid;
            this._highlightArea(col, row, item.w, item.h, w, h, isValid);
        } else {
            this.dragState.targetSlot = -1;
            this.dragState.isValid = false;
        }
    }

    _onPointerUp() {
        if (!this.dragState) return;

        const { item, sourceEl, ghost, hasMoved, targetSlot, isValid } = this.dragState;

        window.removeEventListener('pointermove', this._onPointerMove);
        window.removeEventListener('pointerup', this._onPointerUp);
        window.removeEventListener('pointercancel', this._onPointerUp);

        if (ghost.parentNode) ghost.remove();
        sourceEl.classList.remove('dragging-source');
        this._clearHighlights();
        this.dragState = null;

        if (!hasMoved) {
            if (this.selectedUid === item.uid) {
                const prevDims = gameLogic.getChestDimensions();
                const res = gameLogic.sellItemFromChest(item.uid);

                if (res.ok) {
                    audio.playSell(true);
                    this.hideTooltip();

                    // Точечно удаляем только проданный элемент без перерисовки всего сундука
                    sourceEl.remove();
                    this.itemElements.delete(item.uid);

                    const nextDims = gameLogic.getChestDimensions();
                    if (nextDims.w !== prevDims.w || nextDims.h !== prevDims.h) {
                        this.render();
                    }
                } else {
                    audio.playSell(false);
                    if (res.reason === 'chest_shrink_overflow') {
                        this._showTooltip(item, sourceEl, true);
                    }
                }
            } else {
                this.selectedUid = item.uid;
                this.itemElements.forEach(el => el.classList.remove('selected'));
                sourceEl.classList.add('selected');
                this._showTooltip(item, sourceEl, false);
            }
            return;
        }

        if (isValid && targetSlot >= 0) {
            if (targetSlot !== item.slot) {
                gameLogic.moveItemInChest(item.uid, targetSlot);
            }
            audio.playDrop(true);
            this.render();
        } else {
            audio.playDrop(false);
        }
    }

    _showTooltip(item, targetEl, isShrinkError = false) {
        if (!this.tooltipEl) return;

        const sellInfo = gameLogic.getSellDetails(item);

        let html = `<div class="tooltip-title" style="color: ${item.color}">${item.name}</div>`;

        if (item.buffs && item.buffs.length > 0) {
            const buffLines = item.buffs.map(b => {
                const unit = b.unit || '';
                if (b.code === 'buy_discount') {
                    return `<div>${b.name}: -${b.value}${unit}</div>`;
                } else {
                return `<div>${b.name}: +${b.value}${unit}</div>`;
                }
            });
            html += `<div class="tooltip-buffs">${buffLines.join('')}</div>`;
        }

        if (item.history) {
            html += `<div class="tooltip-history">${item.history}</div>`;
        }

        html += `<div class="tooltip-spacer"></div>`;

        if (isShrinkError) {
            html += `<div style="color: #ff4444; font-weight: 600;">${i18n.t('err_chest_shrink')}</div>`;
        } else {
            const sellHintText = i18n.t('tooltip_sell_hint').replace('{price}', sellInfo.finalPrice);
            html += `<div class="tooltip-sell-hint">${sellHintText}</div>`;

            if (sellInfo.finalPrice > sellInfo.basePrice && sellInfo.bonusPercent > 0) {
                const bonusText = i18n.t('tooltip_bonus_note')
                    .replace('{base}', sellInfo.basePrice)
                    .replace('{bonus}', sellInfo.bonusPercent);
                html += `<div class="tooltip-bonus-note">${bonusText}</div>`;
            }
        }

        this.tooltipEl.style.borderColor = isShrinkError ? '#ff4444' : item.color;
        this.tooltipEl.innerHTML = html;
        this.tooltipEl.classList.remove('hidden');

        const itemRect = targetEl.getBoundingClientRect();
        const tipRect = this.tooltipEl.getBoundingClientRect();
        const margin = 10;

        let left = itemRect.left + (itemRect.width - tipRect.width) / 2;
        if (left < margin) left = margin;
        if (left + tipRect.width > window.innerWidth - margin) {
            left = window.innerWidth - tipRect.width - margin;
        }

        let top = itemRect.bottom + 8;
        if (top + tipRect.height > window.innerHeight - margin) {
            top = itemRect.top - tipRect.height - 8;
        }
        if (top < margin) top = margin;

        this.tooltipEl.style.left = `${left}px`;
        this.tooltipEl.style.top = `${top}px`;
    }

    _highlightArea(startX, startY, itemW, itemH, gridW, gridH, isValid) {
        const className = isValid ? 'highlight-ok' : 'highlight-fail';
        for (let dy = 0; dy < itemH; dy++) {
            for (let dx = 0; dx < itemW; dx++) {
                const cx = startX + dx;
                const cy = startY + dy;
                if (cx >= 0 && cx < gridW && cy >= 0 && cy < gridH) {
                    const idx = cy * gridW + cx;
                    if (this.cells[idx]) {
                        this.cells[idx].classList.add(className);
                    }
                }
            }
        }
    }

    _clearHighlights() {
        if (!this.cells) return;
        for (const cell of this.cells) {
            cell.classList.remove('highlight-ok', 'highlight-fail');
        }
    }
}

export const chestScreen = new ChestScreen();
