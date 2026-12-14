(() => {
  document.querySelectorAll('[data-dialog]').forEach(button => button.addEventListener('click', () => {
    const modal = document.getElementById(button.dataset.dialog);
    if (!modal) return;
    if (button.dataset.option) {
      const select = modal.querySelector('select');
      if (select && Array.from(select.options).some(o => o.value === button.dataset.option)) select.value = button.dataset.option;
    }
    modal.showModal();
  }));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('[data-demo-form]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    form.querySelector('.result').textContent = 'Solicitação demonstrativa concluída! Nenhuma informação foi enviada ou armazenada.';
  }));
})();
