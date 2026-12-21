// Мобильное меню использует те же ссылки, что и основное.
(() => {
  const drawer = document.getElementById('mobileDrawer');
  if (!drawer) return;
  const links = document.querySelectorAll('.main-nav a');
  drawer.querySelectorAll('[data-section]').forEach((button, index) => {
    button.addEventListener('click', () => {
      drawer.classList.remove('open');
      links[index].click();
    });
  });
  function updateMenu() {
    const hash = location.hash || '#hero';
    links.forEach(link => link.classList.toggle('active', link.pathname === location.pathname && link.hash === hash));
  }
  window.addEventListener('hashchange', updateMenu);
  updateMenu();
})();

// Общее окно консультации. Скрипт подключён в конце обеих страниц.
const modal = document.createElement('dialog');
modal.className = 'consult';
modal.setAttribute('aria-labelledby', 'consultTitle');

// Форма одна для обеих страниц. Сообщения об ошибках выводим сами.
modal.innerHTML = `
  <div class="consult-body">
    <button type="button" class="consult-close" aria-label="Закрыть">×</button>
    <p class="consult-brand">ARSENAL / ОРУЖЕЙНЫЙ ДОМ</p>
    <h2 id="consultTitle">Консультация</h2>
    <form id="requestForm" novalidate>
      <label for="fullName">Ваше имя</label>
      <input class="form-input" id="fullName" name="fullName" autocomplete="name"
             placeholder="Имя" aria-describedby="fullNameError" required>
      <p class="field-error" id="fullNameError" aria-live="polite"></p>

      <label for="phone">Телефон</label>
      <input class="form-input" id="phone" name="phone" type="tel" autocomplete="tel"
             placeholder="+996 555 123 456" aria-describedby="phoneError" required>
      <p class="field-error" id="phoneError" aria-live="polite"></p>

      <label for="question">Ваш вопрос</label>
      <textarea class="form-input" id="question" name="question" rows="3"
                placeholder="Например, о графике работы"
                aria-describedby="questionError" required></textarea>
      <p class="field-error" id="questionError" aria-live="polite"></p>

      <button type="submit" class="btn-primary">Отправить заявку →</button>
      <p id="requestStatus" role="status"></p>
    </form>
  </div>
`;
document.body.append(modal);

// На главной есть отдельная кнопка для маленьких экранов.
const openButtons = document.querySelectorAll('[data-open-modal]');
const closeButton = modal.querySelector('.consult-close');

function openConsultation() {
  modal.showModal();
  document.documentElement.classList.add('consult-open');
}

function closeConsultation() {
  modal.close();
}

openButtons.forEach((button) => {
  button.addEventListener('click', openConsultation);
});

closeButton.addEventListener('click', closeConsultation);

// Внутри окна весь контент обёрнут в consult-body.
// Целью клика по затемнённому фону будет сам dialog.
modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    closeConsultation();
  }
});

// Браузер сам закрывает dialog по Escape. Возвращаем прокрутку при любом закрытии.
modal.addEventListener('close', () => {
  document.documentElement.classList.remove('consult-open');
});

// Проверка формы консультации
const requestForm = document.getElementById('requestForm');
const fields = requestForm.querySelectorAll('input, textarea');
const submitButton = requestForm.querySelector('button');
const requestStatus = document.getElementById('requestStatus');

function checkField(field) {
  const message = validateField(field.name, field.value);
  const error = document.getElementById(field.id + 'Error');
  error.textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return message === '';
}

fields.forEach((field) => {
  // Первый раз проверяем после выхода из поля.
  field.addEventListener('blur', () => checkField(field));

  // При исправлении сразу обновляем подсказку.
  field.addEventListener('input', () => {
    requestStatus.textContent = '';
    if (field.hasAttribute('aria-invalid')) {
      checkField(field);
    }
  });
});

requestForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  requestStatus.textContent = '';

  // Проверяем все поля, чтобы показать все ошибки за один раз.
  let firstError = null;
  fields.forEach((field) => {
    if (!checkField(field) && !firstError) {
      firstError = field;
    }
  });

  if (firstError) {
    firstError.focus();
    return;
  }

  // На статической странице можно проверить форму без передачи данных.
  if (location.protocol !== 'http:' || location.hostname !== '127.0.0.1' || location.port !== '3000') {
    requestStatus.textContent = 'Данные заполнены верно. Для отправки откройте проект через локальный сервер.';
    return;
  }

  const data = {};
  fields.forEach((field) => {
    data[field.name] = field.value.trim();
    field.readOnly = true;
  });

  submitButton.disabled = true;
  requestStatus.textContent = 'Отправляем заявку…';

  try {
    const response = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok || !(await response.json()).saved) {
      throw new Error('Заявка не сохранена');
    }

    requestForm.reset();
    fields.forEach((field) => field.removeAttribute('aria-invalid'));
    requestStatus.textContent = 'Заявка сохранена на локальном сервере.';
  } catch {
    requestStatus.textContent = 'Не удалось подтвердить отправку. Проверьте локальный сервер.';
  } finally {
    fields.forEach((field) => field.readOnly = false);
    submitButton.disabled = false;
  }
});
