// 1. Тестовые товары для работы поиска и корзины
const catalogItems = [
  {
    id: 1,
    name: 'Карабин спортивный AR-15 Tactical',
    category: 'Нарезное оружие • .223 Rem',
    price: 185000
  },
  {
    id: 2,
    name: 'Прицел оптический Vortex Razor 1-6x24',
    category: 'Оптика • Загонный прицел',
    price: 94000
  },
  {
    id: 3,
    name: 'Коллиматор Holosun HS510C',
    category: 'Оптика • Открытый коллиматор',
    price: 38500
  },
  {
    id: 4,
    name: 'Кейс защитный Pelican 1750',
    category: 'Снаряжение • Ударопрочный',
    price: 42000
  }
];

// Состояние корзины
let cart = [];

// 2. Удобная функция для показа уведомлений (Toast)
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2800);
}

// 3. Эффект верхнего меню при прокрутке страницы
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  if (window.scrollY > 30) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// 4. Мобильное меню
const mobileDrawer = document.getElementById('mobileDrawer');

// Мобильное меню
document.getElementById('mobileMenuBtn').addEventListener('click', () => {
  mobileDrawer.classList.add('open');
});

document.getElementById('closeMobileMenuBtn').addEventListener('click', () => {
  mobileDrawer.classList.remove('open');
});

// 5. Управление модальными окнами
function openModal(modalId) {
  document.getElementById(modalId).classList.add('open');
}

function closeModal(modalId) {
  if (modalId === 'videoModal') document.querySelector('#videoModal video').pause();
  document.getElementById(modalId).classList.remove('open');
}

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    closeModal(btn.dataset.closeModal);
  });
});

document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      closeModal(backdrop.id);
    }
  });
});

// 6. Поиск и рендер каталога
const searchInput = document.getElementById('searchInput');
const catalogListEl = document.getElementById('catalogList');

function renderCatalog(filterText = '') {
  const query = filterText.trim().toLowerCase();
  const filtered = catalogItems.filter((item) => {
    return (
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  if (filtered.length === 0) {
    catalogListEl.innerHTML = '<p style="color:#9ca3af; font-size:13px;">Ничего не найдено.</p>';
    return;
  }

  catalogListEl.innerHTML = filtered
    .map((item) => {
      return `
        <div class="catalog-item">
          <div class="catalog-item-info">
            <h4>${item.name}</h4>
            <p>${item.category} • ${item.price.toLocaleString('ru-RU')} ₽</p>
          </div>
          <button class="btn-small-orange" data-add-id="${item.id}">В корзину</button>
        </div>
      `;
    })
    .join('');
}

catalogListEl.addEventListener('click', (event) => {
  const addBtn = event.target.closest('[data-add-id]');
  if (!addBtn) return;
  const id = Number(addBtn.dataset.addId);
  const product = catalogItems.find((item) => item.id === id);
  if (product) {
    cart.push(product);
    updateCartUI();
    showToast('Добавлено: ' + product.name);
  }
});

searchInput.addEventListener('input', (event) => {
  renderCatalog(event.target.value);
});

document.getElementById('openSearchBtn').addEventListener('click', () => {
  renderCatalog(searchInput.value);
  openModal('searchModal');
});

document.getElementById('exploreCatalogBtn').addEventListener('click', () => {
  renderCatalog('');
  openModal('searchModal');
});

// 7. Корзина
const cartBadgeEl = document.getElementById('cartBadge');
const cartListEl = document.getElementById('cartList');
const cartTotalEl = document.getElementById('cartTotal');

function updateCartUI() {
  cartBadgeEl.textContent = cart.length;

  if (cart.length === 0) {
    cartListEl.innerHTML = '<p style="color:#9ca3af; font-size:13px;">Корзина пока пуста. Откройте поиск, чтобы добавить товары.</p>';
    cartTotalEl.textContent = 'Итого: 0 ₽';
    return;
  }

  let total = 0;
  cartListEl.innerHTML = cart
    .map((item, index) => {
      total += item.price;
      return `
        <div class="catalog-item">
          <div class="catalog-item-info">
            <h4>${item.name}</h4>
            <p>${item.price.toLocaleString('ru-RU')} ₽</p>
          </div>
          <button class="modal-close" data-remove-index="${index}" aria-label="Удалить">✕</button>
        </div>
      `;
    })
    .join('');

  cartTotalEl.textContent = 'Итого: ' + total.toLocaleString('ru-RU') + ' ₽';
}

cartListEl.addEventListener('click', (event) => {
  const removeBtn = event.target.closest('[data-remove-index]');
  if (!removeBtn) return;
  const index = Number(removeBtn.dataset.removeIndex);
  cart.splice(index, 1);
  updateCartUI();
});

document.getElementById('openCartBtn').addEventListener('click', () => {
  updateCartUI();
  openModal('cartModal');
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('Сначала добавьте товар в корзину');
    return;
  }
  cart = [];
  updateCartUI();
  closeModal('cartModal');
  showToast('Бронь оформлена! Менеджер свяжется с вами.');
});

// 8. Видеообзор
document.getElementById('watchVideoBtn').addEventListener('click', () => {
  openModal('videoModal');
});

// 9. Клик по карточкам преимуществ и соцсетям
document.querySelectorAll('.feature-item').forEach((card) => {
  card.addEventListener('click', () => {
    showToast(card.dataset.info);
  });
});

document.querySelectorAll('.social-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    showToast('Переход в ' + btn.dataset.social + ' @arsenal_armory');
  });
});

document.getElementById('scrollDownBtn').addEventListener('click', () => {
  document.getElementById('products').scrollIntoView();
});

// 10. Плавная анимация счётчиков статистики при загрузке
function animateCounters() {
  const counters = document.querySelectorAll('.stat-number');
  counters.forEach((counter) => {
    const target = Number(counter.dataset.target);
    const suffix = counter.dataset.suffix || '';
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 35));

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        counter.textContent = target + suffix;
        clearInterval(timer);
      } else {
        counter.textContent = current + suffix;
      }
    }, 25);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  animateCounters();
});