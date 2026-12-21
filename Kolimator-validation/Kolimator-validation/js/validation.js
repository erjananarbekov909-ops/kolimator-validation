// Одни и те же правила работают в браузере и на локальном сервере.
function validateField(field, value) {
  if (typeof value !== 'string' || !value.trim()) {
    return 'Заполните это поле.';
  }

  const text = value.trim();

  if (field === 'fullName') {
    // Разрешаем буквы разных языков, пробел, дефис и апостроф.
    if (text.length < 2 || text.length > 60) {
      return 'Введите имя длиной от 2 до 60 символов.';
    }
    if (!/^\p{L}+(?:[ ’'-]\p{L}+)*$/u.test(text)) {
      return 'Используйте буквы, пробел, дефис или апостроф.';
    }
  }

  if (field === 'phone') {
    // Кыргызский номер в международном или местном формате.
    const phone = text.replace(/[ -]/g, '');
    if (text.length > 24 || !/^(?:\+996|0)[1-9][0-9]{8}$/.test(phone)) {
      return 'Введите номер в формате +996 555 123 456 или 0555 123 456.';
    }
  }

  if (field === 'question') {
    if (text.length < 5 || text.length > 500) {
      return 'Введите вопрос длиной от 5 до 500 символов.';
    }
    if (!/\p{L}/u.test(text)) {
      return 'Добавьте текст вопроса.';
    }
  }

  return '';
}

// Экспорт для Node.js.
if (typeof module !== 'undefined') {
  module.exports = validateField;
}
