// Словник перекладів
const translations = {
    en: {
        "nav_dashboard": "Dashboard",
        "nav_new_opt": "New Optimization",
        "nav_algorithms": "Algorithms",
        "nav_visualization": "Visualization",
        "nav_results": "Results & Analytics",
        "nav_comparison": "Algorithm Comparison",
        "nav_learning": "Learning Center",
        "nav_settings": "Settings",
        
        "hero_title": "Welcome to KAIROS",
        "hero_desc": "Your workspace for intelligent algorithmic optimization. Real-time dynamic programming convergence, greedy heuristic telemetry, and global state space mapping.",
        
        "kpi_xp": "TOTAL VALUE YIELD",
        "kpi_time": "WEIGHT PACKED",
        "kpi_items": "ITEM SELECTION",
        "kpi_solver": "SOLVER CORE",
        
        "form_title": "New Quest",
        "form_name": "Quest Name",
        "form_time": "Time (min)",
        "form_xp": "Reward (XP)",
        "form_add_btn": "Add to Database",
        "form_limit": "Time Limit (min)",
        "form_calc_btn": "Calculate",
        
        "plan_title": "Approved Plan",
        "tasks_title": "Quest Database",
        "waiting": "Waiting for calculation...",
        "add_quests": "Add quests from the form on the right...",
        
        "algo_title": "Select Optimization Strategy",
        "algo_desc": "Choose the computational approach for solving the 15kg / 6-item Knapsack matrix.",
        "btn_selected": "Selected Strategy",
        "btn_select_dp": "Select Dynamic Programming",
        "btn_select_greedy": "Select Greedy Heuristic",
        "btn_select_brute": "Select Exhaustive Search"
    },
    uk: {
        "nav_dashboard": "Панель",
        "nav_new_opt": "Нова оптимізація",
        "nav_algorithms": "Алгоритми",
        "nav_visualization": "Візуалізація",
        "nav_results": "Результати",
        "nav_comparison": "Порівняння",
        "nav_learning": "Навчання",
        "nav_settings": "Налаштування",
        
        "hero_title": "Ласкаво просимо до KAIROS",
        "hero_desc": "Ваш робочий простір для інтелектуальної алгоритмічної оптимізації. Конвергенція динамічного програмування в реальному часі.",
        
        "kpi_xp": "ЗАГАЛЬНА ЦІННІСТЬ",
        "kpi_time": "ВИКОРИСТАНО ЧАСУ",
        "kpi_items": "ОБРАНО КВЕСТІВ",
        "kpi_solver": "ЯДРО АЛГОРИТМУ",
        
        "form_title": "Новий квест",
        "form_name": "Назва квесту",
        "form_time": "Час (хв)",
        "form_xp": "Винагорода (XP)",
        "form_add_btn": "Додати до бази",
        "form_limit": "Ліміт часу (хв)",
        "form_calc_btn": "Розрахувати",
        
        "plan_title": "Затверджений план",
        "tasks_title": "База квестів",
        "waiting": "Очікування розрахунку...",
        "add_quests": "Додайте квести з форми праворуч...",
        
        "algo_title": "Вибір стратегії оптимізації",
        "algo_desc": "Оберіть обчислювальний підхід для розв'язання матриці рюкзака 15кг / 6 предметів.",
        "btn_selected": "Обрана стратегія",
        "btn_select_dp": "Обрати динамічне програмування",
        "btn_select_greedy": "Обрати жадібний алгоритм",
        "btn_select_brute": "Обрати повний перебір"
    }
};

// Функція застосування перекладу
function applyTranslations() {
    const currentLang = localStorage.getItem('kairos_lang') || 'en'; // За замовчуванням англійська
    const elements = document.querySelectorAll('[data-i18n]');
    
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[currentLang] && translations[currentLang][key]) {
            // Якщо це input, змінюємо placeholder, інакше - текст
            if (el.tagName === 'INPUT') {
                el.placeholder = translations[currentLang][key];
            } else {
                el.textContent = translations[currentLang][key];
            }
        }
    });

    // Оновлюємо кнопку перемикання
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.textContent = currentLang === 'en' ? 'UA' : 'EN';
    }
}

// Функція зміни мови
function toggleLanguage() {
    const currentLang = localStorage.getItem('kairos_lang') || 'en';
    const newLang = currentLang === 'en' ? 'uk' : 'en';
    localStorage.setItem('kairos_lang', newLang);
    applyTranslations();
}

// Запускаємо переклад при завантаженні сторінки
document.addEventListener('DOMContentLoaded', () => {
    applyTranslations();
});