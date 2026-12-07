class UserData {
    constructor(login, password, email, agreement) {
        this.login = login;
        this.password = password;
        this.email = email;
        this.agreement = agreement;
    }

    print() {
        const maskedPassword = '*'.repeat(this.password.length);
        console.log('Данные пользователя');
        console.log('Логин:   ', this.login);
        console.log('Пароль:  ', maskedPassword);
        console.log('Email:   ', this.email);
        console.log('Согласие:', this.agreement ? 'да' : 'нет');
    }
}


document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('auth');
    const msgElement = document.getElementById('form-msg'); 

    const loginInput = document.getElementById('login');
    const passwordInput = document.getElementById('password');
    const emailInput = document.getElementById('email');
    const agreementInput = document.getElementById('agreement');

    const loginHint = document.getElementById('login-hint');
    const passwordHint = document.getElementById('password-hint');
    const emailHint = document.getElementById('email-hint');
    

    const API = 'http://localhost:3000';
    function showMessage(text, isError) {
        msgElement.textContent = text;
        msgElement.hidden = false;
        msgElement.className = isError
            ? 'auth__msg auth__msg--error'
            : 'auth__msg auth__msg--success';
    }

    function setHint(el, text, ok) {

        if (!el) return;
        el.textContent = text;
        el.className = 'hint ' + (ok ? 'ok' : 'error');
    }

    loginInput.addEventListener('input', () => {
    const v = loginInput.value.trim();
    if (v.length < 3) setHint(loginHint, 'Минимум 3 символа', false);
    else setHint(loginHint, 'Вы на четверть хвостика манул', true);
    });

    emailInput.addEventListener('input', () => {

        const v = emailInput.value.trim();
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!re.test(v)) setHint(emailHint, 'Некорректный email', false);
        else setHint(emailHint, 'Вы на половинку хвостика манул', true);
    });

    passwordInput.addEventListener('input', () => {
        const v = passwordInput.value;
        if (v.length < 6) setHint(passwordHint, 'Минимум 6 символов', false);
        else setHint(passwordHint, 'Вы на треть хвостика манул', true);
    });


    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        msgElement.hidden = true;

        const login = loginInput.value.trim();
        const password = passwordInput.value;
        const email = emailInput.value.trim();
        const agreement = agreementInput.checked;
        if (!login || !password || !email) {
            showMessage("Вы не можете стать манулом: Заполните логин, пароль и email!", true);
            return;
        }
        if (login.length < 3) {
            showMessage("Логин должен быть не короче 3 символов.", true);
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage("Некорректный email.", true);
            return;
        }
        if (password.length < 6) {
            showMessage("Пароль должен быть не короче 6 символов.", true);
            return;
        }
        if (!agreement) {
            showMessage("Необходимо согласие на обработку данных.", true);
            return;
        }

        const user = new UserData(login, password, email, agreement);
        user.print();

        try{
            const responce = await fetch(API + '/auth',{
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ login, email, agreement })
            });
            if(!responce.ok) throw new Error('HTTP'+ responce.status);
            showMessage("Успешно! Вы манул!", false); 
            form.reset();
            setHint(loginHint, '',true);
            setHint(passwordHint, '', true);
            setHint(emailHint, '', true);
            
        
            setTimeout(() => { msgElement.hidden = true; }, 4000);
        } catch (err) {
            console.error('Ошибка отправки:', err); 

            showMessage("Упс! Сервер с манулами убежал. Попробуйте позже", true);
        }
    });
    async function loadUsers() {
    try {
        const response = await fetch(API + '/users');
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const users = await response.json();
        console.log('Список пользователей:', users);
        //document.getElementById('users-count').textContent = 'Манулов в системе: ' + users.length;
    } catch (err) {
        console.error('Не удалось загрузить список:', err);
    }
    }

    loadUsers();
    setInterval(loadUsers, 5*60*1000);
});