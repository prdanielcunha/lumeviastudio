const quoteForm = document.querySelector('#brief-form');
const product = quoteForm.elements.product;
const quoteHeading = document.querySelector('#quote-title');
const copyButton = document.querySelector('#copy-brief');
const copyStatus = document.querySelector('#copy-status');
const result = document.querySelector('#brief-result');
const messageField = document.querySelector('#brief-message');
const menu = document.querySelector('.mobile-menu');

function setProduct(value) {
  if (Array.from(product.options).some(option => option.value === value)) {
    product.value = value;
  }
}
function clearSummary() {
  result.hidden = true;
  messageField.value = '';
  copyStatus.textContent = '';
}

setProduct(new URL(location.href).searchParams.get('formato'));
quoteForm.hidden = false;
copyButton.hidden = false;
quoteForm.addEventListener('submit', event => event.preventDefault());
quoteForm.addEventListener('input', clearSummary);

for (const link of document.querySelectorAll('[data-format]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setProduct(link.dataset.format);
    clearSummary();
    if (location.hash !== '#orcamento') location.hash = 'orcamento';
    quoteHeading.focus({ preventScroll: true });
    document.querySelector('#orcamento').scrollIntoView();
  });
}

menu.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  menu.open = false;
  menu.querySelector('summary').focus({ preventScroll: true });
});
menu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

copyButton.addEventListener('click', async () => {
  const data = new FormData(quoteForm);
  const summary = [
    'Oi, Lumévia! Gostaria de um orçamento para um convite.',
    'Formato: ' + product.selectedOptions[0].textContent,
    'Ocasião: ' + (data.get('occasion') || 'Ainda não sei'),
    'Tema: ' + (data.get('theme').trim() || 'Ainda não sei'),
    'Data aproximada: ' + (data.get('date').trim() || 'Ainda não sei')
  ].join('\n');
  result.hidden = false;
  messageField.value = summary;
  try {
    await navigator.clipboard.writeText(summary);
    if (messageField.value === summary) copyStatus.textContent = 'Resumo copiado. Você pode colá-lo na conversa do Instagram.';
  } catch {
    if (messageField.value !== summary) return;
    messageField.focus();
    messageField.select();
    copyStatus.textContent = 'Resumo pronto. Copie o texto selecionado para usar na conversa.';
  }
});
