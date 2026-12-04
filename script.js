let tasks = JSON.parse(localStorage.getItem('soloTasks')) || [];
let totalXP = parseInt(localStorage.getItem('soloXP')) || 0;
let currentPlan = [];
let isSimulating = false; // Запобігає подвійному кліку

document.addEventListener("DOMContentLoaded", () => {
    if(document.getElementById('taskList')) {
        updateUI();
    }
});

function saveData() {
    localStorage.setItem('soloTasks', JSON.stringify(tasks));
    localStorage.setItem('soloXP', totalXP);
}

function addTask() {
    const nameEl = document.getElementById('taskName');
    const timeEl = document.getElementById('taskTime');
    const xpEl = document.getElementById('taskXP');

    const name = nameEl.value.trim();
    const time = parseInt(timeEl.value);
    const xp = parseInt(xpEl.value);

    if (!name) { alert("Введіть назву квесту!"); return; }
    if (isNaN(time) || time <= 0) { alert("Час має бути > 0!"); return; }
    if (isNaN(xp) || xp <= 0) { alert("XP має бути > 0!"); return; }

    tasks.push({ id: Date.now(), name, time, xp });
    saveData();
    updateUI();

    nameEl.value = '';
    timeEl.value = '';
    xpEl.value = '';
}

function deleteTask(id) {
    if(isSimulating) return; // Не даємо видаляти під час симуляції
    tasks = tasks.filter(t => t.id !== id);
    currentPlan = currentPlan.filter(t => t.id !== id); 
    saveData();
    updateUI();
}

function updateUI() {
    const sidebarLevel = document.getElementById('sidebarLevel');
    if(sidebarLevel) sidebarLevel.innerText = `LV. ${Math.floor(totalXP / 100) + 1}`;

    const list = document.getElementById('taskList');
    const badgeTotal = document.getElementById('badgeTotal');
    if(!list) return;
    
    list.innerHTML = '';
    
    if (tasks.length === 0) {
        list.innerHTML = '<div class="p-4 rounded-xl border border-dashed border-outline-variant/40 text-center text-outline font-mono-sm flex items-center justify-center h-full">Додайте квести зліва...</div>';
        if(badgeTotal) badgeTotal.innerText = '0 items';
        return;
    }

    if(badgeTotal) badgeTotal.innerText = `${tasks.length} items`;

    tasks.forEach(task => {
        const isSelected = currentPlan.find(p => p.id === task.id);
        const borderClass = isSelected ? 'border-tertiary/40 bg-tertiary/5' : 'border-outline-variant/30 bg-surface-container-low';
        const iconColor = isSelected ? 'text-tertiary' : 'text-outline';

        const div = document.createElement('div');
        div.className = `p-3 rounded-xl border ${borderClass} flex items-center justify-between transition-all`;
        div.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center ${iconColor}">
                    <span class="material-symbols-outlined text-[18px]">${isSelected ? 'check_circle' : 'radio_button_unchecked'}</span>
                </div>
                <div class="flex flex-col">
                    <span class="font-mono-md text-sm text-on-surface font-semibold">${task.name}</span>
                    <span class="font-mono-sm text-[11px] text-outline">${task.time} хв • +${task.xp} XP</span>
                </div>
            </div>
            <button onclick="deleteTask(${task.id})" class="text-outline hover:text-error transition-colors p-1" title="Видалити">
                <span class="material-symbols-outlined text-[18px]">delete</span>
            </button>
        `;
        list.appendChild(div);
    });
}

// Функція для створення затримки (для анімації)
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
// --- ВІЗУАЛІЗАЦІЯ ДЛЯ GREEDY ---
async function renderGreedyVisualization(limit) {
    document.getElementById('visualizerContainer').classList.add('hidden');
    document.getElementById('bruteContainer').classList.add('hidden');
    const container = document.getElementById('greedyContainer');
    container.classList.remove('hidden');
    container.classList.add('flex');
    const list = document.getElementById('greedyList');
    list.innerHTML = '';

    // Сортуємо за ефективністю (XP / Час)
    let sorted = [...tasks].sort((a, b) => (b.xp / b.time) - (a.xp / a.time));
    let currentTime = 0;
    currentPlan = [];

    for (let task of sorted) {
        const efficiency = (task.xp / task.time).toFixed(2);
        let isPacked = false;
        
        // Анімація вибору
        const el = document.createElement('div');
        el.className = 'p-3 rounded-lg border border-outline-variant/30 flex justify-between items-center bg-surface-container-low transition-all duration-500';
        el.innerHTML = `
            <div class="flex flex-col">
                <span class="font-bold text-on-surface">${task.name}</span>
                <span class="text-xs text-outline">Час: ${task.time} хв | XP: ${task.xp} | Ефективність: ${efficiency}</span>
            </div>
            <span class="text-sm font-bold text-error">Перевірка...</span>
        `;
        list.appendChild(el);
        await sleep(300);

        if (currentTime + task.time <= limit) {
            currentTime += task.time;
            currentPlan.push(task);
            isPacked = true;
            el.className = 'p-3 rounded-lg border border-tertiary/50 flex justify-between items-center bg-tertiary/10 transition-all duration-500';
            el.innerHTML = `
                <div class="flex flex-col">
                    <span class="font-bold text-on-surface">${task.name}</span>
                    <span class="text-xs text-outline">Час: ${task.time} хв | XP: ${task.xp} | Ефективність: ${efficiency}</span>
                </div>
                <span class="text-sm font-bold text-tertiary flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">check_circle</span> Взято</span>
            `;
        } else {
            el.className = 'p-3 rounded-lg border border-error/30 flex justify-between items-center bg-error/5 opacity-60 transition-all duration-500';
            el.innerHTML = `
                <div class="flex flex-col">
                    <span class="font-bold text-outline">${task.name}</span>
                    <span class="text-xs text-outline">Час: ${task.time} хв | XP: ${task.xp} | Ефективність: ${efficiency}</span>
                </div>
                <span class="text-sm font-bold text-error flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">cancel</span> Не влазить</span>
            `;
        }
    }
    
    let totalXP = currentPlan.reduce((sum, t) => sum + t.xp, 0);
    renderPlan(limit, totalXP);
}

// --- ВІЗУАЛІЗАЦІЯ ДЛЯ BRUTE FORCE ---
async function renderBruteForceVisualization(limit) {
    document.getElementById('visualizerContainer').classList.add('hidden');
    document.getElementById('greedyContainer').classList.add('hidden');
    const container = document.getElementById('bruteContainer');
    container.classList.remove('hidden');
    container.classList.add('flex');

    const binEl = document.getElementById('bruteBinary');
    const weightEl = document.getElementById('bruteWeight');
    const xpEl = document.getElementById('bruteXP');
    const bestEl = document.getElementById('bruteBest');

    let n = tasks.length;
    if (n > 10) {
        alert("Для Brute Force візуалізації бажано мати не більше 10 квестів (2^10 = 1024 комбінації). Інакше це буде дуже довго.");
    }

    let maxXP = 0;
    let bestPlan = [];
    let totalCombos = 1 << n; // 2^n

    // Обмежуємо кількість візуалізацій, щоб не зависало надовго
    let step = totalCombos > 100 ? Math.ceil(totalCombos / 100) : 1; 

    for (let i = 0; i < totalCombos; i += step) {
        let currentTime = 0;
        let currentXP = 0;
        let currentPlanTemp = [];
        let binaryStr = i.toString(2).padStart(n, '0');

        // Показуємо бінарний код
        binEl.innerText = binaryStr.split('').join(' ');
        
        for (let j = 0; j < n; j++) {
            if (i & (1 << j)) {
                currentTime += tasks[j].time;
                currentXP += tasks[j].xp;
                currentPlanTemp.push(tasks[j]);
            }
        }

        weightEl.innerText = currentTime;
        xpEl.innerText = currentXP;

        // Якщо комбінація краща
        if (currentTime <= limit && currentXP > maxXP) {
            maxXP = currentXP;
            bestPlan = currentPlanTemp;
            bestEl.innerText = maxXP;
            bestEl.classList.add('animate-pulse');
            setTimeout(() => bestEl.classList.remove('animate-pulse'), 200);
        }

        await sleep(20); // Затримка для візуалізації
    }

    currentPlan = bestPlan;
    renderPlan(limit, maxXP);
}
// --- ЖАДІБНИЙ АЛГОРИТМ (GREEDY) ---
function solveGreedy(limit) {
    // 1. Сортуємо квести за співвідношенням XP/Час (від найбільшого до найменшого)
    let sortedTasks = [...tasks].sort((a, b) => (b.xp / b.time) - (a.xp / a.time));
    
    let currentTime = 0;
    let currentXP = 0;
    let plan = [];

    // 2. Беремо все, що влазить
    for (let task of sortedTasks) {
        if (currentTime + task.time <= limit) {
            plan.push(task);
            currentTime += task.time;
            currentXP += task.xp;
        }
    }
    return { plan, totalXP: currentXP, totalTime: currentTime };
}

// --- ПОВНИЙ ПЕРЕБІР (BRUTE FORCE) ---
function solveBruteForce(limit) {
    let maxXP = 0;
    let bestPlan = [];
    let n = tasks.length;

    // Перебираємо всі можливі комбінації (від 0 до 2^n - 1)
    for (let i = 0; i < (1 << n); i++) {
        let currentTime = 0;
        let currentXP = 0;
        let currentPlan = [];

        for (let j = 0; j < n; j++) {
            // Перевіряємо, чи взятий j-й предмет
            if (i & (1 << j)) {
                currentTime += tasks[j].time;
                currentXP += tasks[j].xp;
                currentPlan.push(tasks[j]);
            }
        }

        // Якщо влазить в ліміт і дає більше XP — запам'ятовуємо
        if (currentTime <= limit && currentXP > maxXP) {
            maxXP = currentXP;
            bestPlan = currentPlan;
        }
    }
    let totalTime = bestPlan.reduce((sum, t) => sum + t.time, 0);
    return { plan: bestPlan, totalXP: maxXP, totalTime: totalTime };
}

async function generatePlan() {
    if (isSimulating) return;
    
    const limit = parseInt(document.getElementById('timeLimit').value);
    
    if (tasks.length === 0) { alert("Додайте квести!"); return; }
    if (isNaN(limit) || limit <= 0) { alert("Введіть ліміт часу!"); return; }

    isSimulating = true;
        // Перевіряємо, який алгоритм обрав користувач
    const selectedAlgo = localStorage.getItem('selectedAlgorithm') || 'dp';

    if (selectedAlgo === 'greedy' || selectedAlgo === 'brute') {
        // Ховаємо таблицю, бо для цих алгоритмів вона не потрібна
        document.getElementById('visualizerContainer').classList.add('hidden');
        
        let result;
        if (selectedAlgo === 'greedy') {
            result = solveGreedy(limit);
        } else {
            result = solveBruteForce(limit);
        }

        currentPlan = result.plan;
        renderPlan(limit, result.totalXP); // Виводимо результат
        
        // Додаємо маленьку затримку для краси
        await sleep(500);
        isSimulating = false;
        return; // Зупиняємо виконання, щоб не малювати таблицю ДП
    }
    currentPlan = [];

    const visContainer = document.getElementById('visualizerContainer');
    visContainer.classList.remove('hidden');
    visContainer.classList.add('flex');
    const table = document.getElementById('dpTable');
    table.innerHTML = '';

    const n = tasks.length;
    
    // 1. СПОЧАТКУ РАХУЄМО ВСЮ ТАБЛИЦЮ (щоб отримати правильний результат)
    let dp = Array(n + 1).fill().map(() => Array(limit + 1).fill(0));

    for (let i = 1; i <= n; i++) {
        for (let w = 1; w <= limit; w++) {
            if (tasks[i - 1].time <= w) {
                dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - tasks[i - 1].time] + tasks[i - 1].xp);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    // 2. ВІЗУАЛІЗАЦІЯ (зменшуємо кількість колонок для краси)
    // Якщо ліміт великий (наприклад 120), показуємо кожну 10-ту або 15-ту колонку
    let step = 1;
    if (limit > 30) step = Math.ceil(limit / 15); // Покаже максимум ~15 колонок

    // Будова шапки таблиці
    let headerRow = '<tr><th class="border border-outline-variant/30 p-2 bg-surface-container-high sticky left-0 z-10 text-xs">Квест / Час</th>';
    for (let w = 0; w <= limit; w += step) {
        headerRow += `<th class="border border-outline-variant/30 p-1 bg-surface-container-low text-outline font-normal text-[10px]">${w}</th>`;
    }
    // Додаємо останню колонку, якщо вона не попала в крок
    if (limit % step !== 0) {
        headerRow += `<th class="border border-outline-variant/30 p-1 bg-surface-container-low text-tertiary font-bold text-[10px]">${limit}</th>`;
    }
    headerRow += '</tr>';
    table.innerHTML = headerRow;

    // Будова рядків
    for (let i = 1; i <= n; i++) {
        let row = `<tr><td class="border border-outline-variant/30 p-2 bg-surface-container-high sticky left-0 z-10 text-xs font-bold truncate max-w-[100px]">${tasks[i-1].name}</td>`;
        for (let w = 0; w <= limit; w += step) {
            row += `<td id="cell-${i}-${w}" class="border border-outline-variant/20 p-1 text-[11px] text-outline transition-colors">0</td>`;
        }
        if (limit % step !== 0) {
            row += `<td id="cell-${i}-${limit}" class="border border-outline-variant/20 p-1 text-[11px] text-tertiary font-bold">0</td>`;
        }
        row += '</tr>';
        table.innerHTML += row;
    }

    // 3. АНІМАЦІЯ (швидка)
    for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= limit; w += step) {
            const cell = document.getElementById(`cell-${i}-${w}`);
            if (!cell) continue;
            
            cell.classList.add('bg-primary/30');
            await sleep(20); // Швидка затримка
            cell.innerText = dp[i][w];
            
            if (dp[i][w] > 0) cell.classList.add('text-on-surface', 'font-bold');
            cell.classList.remove('bg-primary/30');
        }
        // Заповнюємо останню колонку, якщо треба
        if (limit % step !== 0) {
            const lastCell = document.getElementById(`cell-${i}-${limit}`);
            if (lastCell) {
                lastCell.innerText = dp[i][limit];
                lastCell.classList.add('text-on-surface', 'font-bold');
            }
        }
    }

    // 4. АВТО-ПРОКРУТКА В КІНЕЦЬ (щоб побачити фінальний результат)
    const scrollContainer = document.querySelector('#visualizerContainer .overflow-auto');
    if (scrollContainer) {
        scrollContainer.scrollLeft = scrollContainer.scrollWidth;
    }

    // 5. ЗВОРОТНІЙ ХІД (пошук відповіді)
    let w = limit;
    for (let i = n; i > 0 && w > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            currentPlan.push(tasks[i - 1]);
            // Підсвічуємо клітинку (якщо вона є на екрані)
            const visualW = w - (w % step);
            const cellToHighlight = document.getElementById(`cell-${i}-${visualW}`);
            if(cellToHighlight) {
                cellToHighlight.classList.add('bg-primary-container', 'text-on-primary-container', 'font-bold');
            }
            w -= tasks[i - 1].time;
        }
    }

    renderPlan(limit, dp[n][limit]);
    isSimulating = false;
}

function renderPlan(limit, maxXP) {
    document.getElementById('metricXP').innerText = maxXP;
    document.getElementById('metricLimit').innerText = limit;
    
    let timeSpent = currentPlan.reduce((sum, task) => sum + task.time, 0);
    document.getElementById('metricTime').innerText = timeSpent;
    
    document.getElementById('metricSelected').innerText = currentPlan.length;
    document.getElementById('metricTotal').innerText = tasks.length;

    const planList = document.getElementById('planList');
    const badgeIncluded = document.getElementById('badgeIncluded');
    planList.innerHTML = '';
    
    if (currentPlan.length === 0) {
        planList.innerHTML = '<div class="p-4 rounded-xl border border-dashed border-error/40 text-center text-error font-mono-sm flex items-center justify-center h-full">Жоден квест не влізає в ліміт!</div>';
        if(badgeIncluded) badgeIncluded.innerText = '0 items';
    } else {
        if(badgeIncluded) badgeIncluded.innerText = `${currentPlan.length} / ${tasks.length} INCLUDED`;
        
        const sortedPlan = [...currentPlan].sort((a, b) => b.xp - a.xp);

        sortedPlan.forEach(task => {
            const div = document.createElement('div');
            div.className = 'p-3 rounded-xl bg-surface-container-low border border-primary/30 shadow-[0_0_16px_rgba(160,120,255,0.15)] flex items-center justify-between';
            div.innerHTML = `
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-primary-container/20 border border-primary/40 flex items-center justify-center text-primary">
                        <span class="material-symbols-outlined text-[18px]">swords</span>
                    </div>
                    <div class="flex flex-col">
                        <span class="font-mono-md text-sm text-on-surface font-semibold">${task.name}</span>
                        <span class="font-mono-sm text-[11px] text-outline">${task.time} хв</span>
                    </div>
                </div>
                <div class="flex flex-col items-end">
                    <span class="font-mono-sm text-[10px] text-tertiary uppercase tracking-widest">VALUE</span>
                    <span class="font-mono-md text-tertiary font-bold">+${task.xp} XP</span>
                </div>
            `;
            planList.appendChild(div);
        });
    }
    updateUI();
}