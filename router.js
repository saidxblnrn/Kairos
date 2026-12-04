document.addEventListener("DOMContentLoaded", () => {
    // 1. Підсвічуємо активну кнопку при першому завантаженні
    updateActiveLink(window.location.pathname.split('/').pop() || 'index.html');

    // 2. Перехоплюємо кліки по всіх посиланнях
    document.body.addEventListener("click", e => {
        const link = e.target.closest("a");
        
        // Перевіряємо, чи це внутрішнє посилання і чи не має воно атрибута target="_blank"
        if (link && link.host === window.location.host && !link.hasAttribute("target") && link.getAttribute("href") !== "#") {
            e.preventDefault(); // Скасовуємо перезавантаження сторінки
            
            const url = link.getAttribute("href");
            const currentPath = window.location.pathname.split('/').pop() || 'index.html';
            
            if (url !== currentPath) {
                loadPage(url);
            }
        }
    });

    // 3. Обробка кнопок "Назад" та "Вперед" у браузері
    window.addEventListener("popstate", () => {
        loadPage(window.location.pathname.split('/').pop() || 'index.html');
    });
});

async function loadPage(url) {
    try {
        // Додаємо ефект завантаження
        document.querySelector('main').style.opacity = '0.5';

        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');

        const text = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, "text/html");

        // Знаходимо новий <main> і старий <main>
        const newMain = doc.querySelector("main");
        const currentMain = document.querySelector("main");

        if (newMain && currentMain) {
            // Замінюємо вміст
            currentMain.innerHTML = newMain.innerHTML;

            // Перезапускаємо скрипти всередині <main>
            const scripts = currentMain.querySelectorAll("script");
            scripts.forEach(oldScript => {
                const newScript = document.createElement("script");
                Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
                newScript.appendChild(document.createTextNode(oldScript.innerHTML));
                oldScript.parentNode.replaceChild(newScript, oldScript);
            });

            // ⚡ ВАЖЛИВО: Застосовуємо переклад після завантаження нового контенту
            if (typeof applyTranslations === 'function') {
                applyTranslations();
            }
        }

        // Оновлюємо URL
        history.pushState({}, "", url);
        
        // Оновлюємо підсвічування меню
        updateActiveLink(url);
        
        // Повертаємо прозорість і скролимо вгору
        document.querySelector('main').style.opacity = '1';
        window.scrollTo(0, 0);

    } catch (err) {
        console.error("Помилка завантаження сторінки:", err);
        window.location.href = url;
    }
}

        // Оновлюємо URL в адресному рядку без перезавантаження
        history.pushState({}, "", url);
        
        // Оновлюємо підсвічування меню
        updateActiveLink(url);
        
        // Повертаємо прозорість і скролимо вгору
        document.querySelector('main').style.opacity = '1';
        window.scrollTo(0, 0);
        
    } catch (err) {
        console.error("Помилка завантаження сторінки:", err);
        window.location.href = url; // Якщо щось пішло не так, робимо звичайний перехід
    }
}

function updateActiveLink(url) {
    document.querySelectorAll(".sidebar-link").forEach(link => {
        link.classList.remove("active"); // Видаляємо клас active з усіх
        const href = link.getAttribute("href");
        if (href === url) {
            link.classList.add("active"); // Додаємо клас active тільки потрібній кнопці
        }
    });
}