// Keep the poster and its link usable until the Shadow DOM stylesheet is ready.
export function insertStyledInvite(root, template) {
  const fragment = template.content.cloneNode(true);
  const stylesheet = fragment.querySelector('link[rel=stylesheet]');
  const content = document.createElement('div');
  const fallback = document.createElement('slot');
  stylesheet.remove();
  content.hidden = true;
  content.append(fragment);

  stylesheet.addEventListener('load', () => {
    content.hidden = false;
    fallback.hidden = true;
  }, { once: true });
  root.append(stylesheet, fallback, content);
}
