// A combo is a quote for two active Hub items, never a separate price table.
const formats = [
  ['digital', 'Digital', 'Arte com botões para consultar os detalhes da festa.', 'Ver exemplo do formato', 'chegada-lia'],
  ['cinema', 'Cinema', 'Filme com música e os dados da festa para enviar em MP4.', 'Assistir ao filme', 'partida-lia'],
  ['cinema-experience', 'Cinema interativo', 'Um link com o filme. Um toque revela os detalhes da festa.', 'Experimentar', 'sopro-da-lia']
];

export function quotePairs(catalog) {
  const extra = catalog?.extras.find(e => e.id === 'save-the-date' || (!e.id && e.name === 'Save the date animado'));
  if (!extra) return [];
  return formats.flatMap(([id, title, description, action, image]) => {
    const product = catalog.products.find(p => p.id === id);
    return product ? [{product, extra, title, description, action, image,
      total: product.launchCents + extra.minCents}] : [];
  });
}

function preview(type, href, format) {
  if (type === 'cinema-experience') {
    document.dispatchEvent(new CustomEvent('lumevia-combo-preview',{detail:{format,type}}));
    const trigger = document.querySelector('#hero-experiment');
    trigger.dataset.comboHref = href;
    trigger.click();
    delete trigger.dataset.comboHref;
    return;
  }
  const dialog = document.querySelector('#combo-demo');
  const sample = dialog.querySelector('[data-sample="' + type + '"]');
  const contact = dialog.querySelector('.pair-dialog-contact');
  contact.href = href;
  contact.dataset.format = format;
  contact.dataset.combo = format;
  contact.onclick = () => dialog.close();
  document.dispatchEvent(new CustomEvent('lumevia-combo-preview',{detail:{format,type}}));
  for (const element of dialog.querySelectorAll('[data-sample]')) element.hidden = element !== sample;
  dialog.querySelector('[data-close-combo]').onclick = () => dialog.close();
  dialog.showModal();
  if (type === 'cinema') {
    dialog.onclose = () => sample.pause();
    sample.play().catch(() => {}); // Native controls remain available.
  }
}

export function displayPairs(catalog, money, contactUrl, label) {
  const section = document.querySelector('#combos');
  const list = section.querySelector('.pair-list');
  const price = document.querySelector('[data-hero-price]');
  const digital = catalog?.products.find(p => p.id === 'digital');
  const film = catalog?.products.find(p => p.id === 'cinema');
  price.replaceChildren();
  for (const product of [digital, film]) {
    if (!product) continue;
    if (price.childNodes.length) price.append(' · ');
    const amount = document.createElement('strong');
    amount.textContent = money(product.launchCents);
    price.append(product.name === 'Cinema' ? 'Filme' : product.name, ' a partir de ', amount);
  }
  price.hidden = !digital && !film;
  const offers = quotePairs(catalog);
  section.hidden = !offers.length;
  document.querySelector('.hero-combos').hidden = section.hidden;
  section.querySelector('#notice-alone').href = contactUrl('Save the Date avulso. Quais opções estão disponíveis?');
  const template = document.querySelector('#pair-template');
  const cards = offers.map(({product, extra, title, description, action, image, total}) => {
    const card = template.content.firstElementChild.cloneNode(true);
    const get = selector => card.querySelector(selector);
    card.dataset.pair = product.id;
    get('h3').textContent = 'Combo ' + title;
    get('img').src = '/assets/vitrine/' + image + '.webp';
    get('.pair-copy').textContent = description;
    get('.pair-play').textContent = action + ' →';
    const format = product.id === 'cinema' ? 'filme' : product.id === 'cinema-experience' ? 'interativo' : product.id;
    get('.pair-play').onclick = () => preview(product.id, get('a').href, format);
    get('.pair-save').onclick = () => preview('notice', get('a').href, format);
    get('.pair-parts').textContent = 'Convite ' + money(product.launchCents) + ' + aviso ' + money(extra.minCents);
    get('.pair-total').textContent = money(total);
    const message = label(product) + '\n*Adicional:* ' + extra.name +
      '\nQuero o combo no mesmo tema. Vocês têm modelos para a minha festa?';
    get('a').href = contactUrl(message);
    get('a').dataset.format = format;
    get('a').dataset.combo = format;
    get('a').setAttribute('aria-label', 'Consultar combo ' + title + ' no WhatsApp');
    return card;
  });
  list.replaceChildren(...cards);
}
