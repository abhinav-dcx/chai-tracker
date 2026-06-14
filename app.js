(function () {
    'use strict';

    const STORAGE_KEY = 'chai-cig-tracker:v1';

    const defaultState = {
        prices: { chai: 15, cig: 20 },
        days: {},
    };

    let state = loadState();

    const els = {
        chaiCount: document.getElementById('chaiCount'),
        cigCount: document.getElementById('cigCount'),
        chaiCost: document.getElementById('chaiCost'),
        cigCost: document.getElementById('cigCost'),
        totalChai: document.getElementById('totalChai'),
        totalCig: document.getElementById('totalCig'),
        totalDays: document.getElementById('totalDays'),
        totalSpent: document.getElementById('totalSpent'),
        chaiPrice: document.getElementById('chaiPrice'),
        cigPrice: document.getElementById('cigPrice'),
        historyList: document.getElementById('historyList'),
        dateDisplay: document.getElementById('dateDisplay'),
        clearAll: document.getElementById('clearAll'),
        toast: document.getElementById('toast'),
    };

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return structuredClone(defaultState);
            const parsed = JSON.parse(raw);
            return {
                prices: { ...defaultState.prices, ...(parsed.prices || {}) },
                days: parsed.days || {},
            };
        } catch (err) {
            console.warn('Failed to load state, using defaults:', err);
            return structuredClone(defaultState);
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            console.error('Failed to save state:', err);
            showToast('Could not save to local storage');
        }
    }

    function todayKey() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function getDay(key) {
        if (!state.days[key]) {
            state.days[key] = { chai: 0, cig: 0 };
        }
        return state.days[key];
    }

    function formatDate(isoKey) {
        const [y, m, d] = isoKey.split('-').map(Number);
        const date = new Date(y, m - 1, d);
        const today = todayKey();
        const yesterday = (() => {
            const yd = new Date();
            yd.setDate(yd.getDate() - 1);
            return `${yd.getFullYear()}-${String(yd.getMonth() + 1).padStart(2, '0')}-${String(yd.getDate()).padStart(2, '0')}`;
        })();
        if (isoKey === today) return 'Today';
        if (isoKey === yesterday) return 'Yesterday';
        return date.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    }

    function showToast(message) {
        els.toast.textContent = message;
        els.toast.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => els.toast.classList.remove('show'), 1800);
    }

    function popAnimate(el) {
        el.classList.remove('pop');
        void el.offsetWidth;
        el.classList.add('pop');
    }

    function render() {
        const today = getDay(todayKey());

        els.chaiCount.textContent = today.chai;
        els.cigCount.textContent = today.cig;
        els.chaiCost.textContent = today.chai * state.prices.chai;
        els.cigCost.textContent = today.cig * state.prices.cig;

        let totalChai = 0;
        let totalCig = 0;
        const dayKeys = Object.keys(state.days);
        for (const k of dayKeys) {
            totalChai += state.days[k].chai || 0;
            totalCig += state.days[k].cig || 0;
        }
        const trackedDays = dayKeys.filter(
            (k) => (state.days[k].chai || 0) + (state.days[k].cig || 0) > 0
        ).length;
        const totalSpent = totalChai * state.prices.chai + totalCig * state.prices.cig;

        els.totalChai.textContent = totalChai;
        els.totalCig.textContent = totalCig;
        els.totalDays.textContent = trackedDays;
        els.totalSpent.textContent = `₹${totalSpent.toLocaleString('en-IN')}`;

        els.chaiPrice.value = state.prices.chai;
        els.cigPrice.value = state.prices.cig;

        renderHistory();
    }

    function renderHistory() {
        const entries = Object.keys(state.days)
            .filter((k) => (state.days[k].chai || 0) + (state.days[k].cig || 0) > 0)
            .sort((a, b) => (a < b ? 1 : -1));

        if (entries.length === 0) {
            els.historyList.innerHTML = '<p class="empty-state">No history yet. Start tracking!</p>';
            return;
        }

        const html = entries
            .map((key) => {
                const d = state.days[key];
                const cost = d.chai * state.prices.chai + d.cig * state.prices.cig;
                return `
                    <div class="history-item">
                        <div class="history-date">
                            ${formatDate(key)}
                            <small>₹${cost.toLocaleString('en-IN')} spent</small>
                        </div>
                        <div class="history-counts">
                            <span class="history-pill chai">☕ ${d.chai}</span>
                            <span class="history-pill cig">🚬 ${d.cig}</span>
                        </div>
                    </div>
                `;
            })
            .join('');

        els.historyList.innerHTML = html;
    }

    function adjust(type, action, amount = 1) {
        const today = getDay(todayKey());
        const n = Math.max(1, Number(amount) || 1);
        if (action === 'increase' || action === 'add') {
            today[type] = (today[type] || 0) + n;
        } else if (action === 'decrease') {
            today[type] = Math.max(0, (today[type] || 0) - n);
        }
        saveState();
        render();
        if (type === 'chai') popAnimate(els.chaiCount);
        if (type === 'cig') popAnimate(els.cigCount);
    }

    function setupEvents() {
        document.querySelectorAll('[data-type][data-action]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const { type, action, amount } = btn.dataset;
                adjust(type, action, amount);
            });
        });

        els.chaiPrice.addEventListener('change', () => {
            const v = Math.max(0, Number(els.chaiPrice.value) || 0);
            state.prices.chai = v;
            saveState();
            render();
            showToast('Chai price updated');
        });

        els.cigPrice.addEventListener('change', () => {
            const v = Math.max(0, Number(els.cigPrice.value) || 0);
            state.prices.cig = v;
            saveState();
            render();
            showToast('Cigarette price updated');
        });

        els.clearAll.addEventListener('click', () => {
            const ok = confirm('Clear all tracking history? This cannot be undone.');
            if (!ok) return;
            state = structuredClone(defaultState);
            state.prices.chai = Number(els.chaiPrice.value) || defaultState.prices.chai;
            state.prices.cig = Number(els.cigPrice.value) || defaultState.prices.cig;
            saveState();
            render();
            showToast('All data cleared');
        });

        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return;
            if (e.key === 'c' || e.key === 'C') adjust('chai', 'increase');
            else if (e.key === 'x' || e.key === 'X') adjust('cig', 'increase');
        });
    }

    function setDateDisplay() {
        const d = new Date();
        els.dateDisplay.textContent = d.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    }

    setDateDisplay();
    setupEvents();
    render();
})();
