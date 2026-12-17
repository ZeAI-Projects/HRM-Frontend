const ALLOWED = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'H3', 'UL', 'OL', 'LI', 'A', 'BR', 'P', 'DIV']);

function isSafeHref(href) {
  try {
    const url = new URL(href, window.location.origin);
    return url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:';
  } catch {
    return false;
  }
}

/** Rebuilds `html` keeping only a small allow-list of formatting tags (no attributes except a safe link href). */
export function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${html || ''}</body>`, 'text/html');
  const out = document.createElement('div');

  const walk = (node, target) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        target.appendChild(document.createTextNode(child.textContent));
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if (!ALLOWED.has(child.tagName)) {
          // drop the tag, keep (sanitised) content – except scripts / styles which are dropped whole
          if (!['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(child.tagName)) walk(child, target);
          return;
        }
        const el = document.createElement(child.tagName.toLowerCase());
        if (child.tagName === 'A') {
          const href = child.getAttribute('href') || '';
          if (!isSafeHref(href)) {
            walk(child, target);
            return;
          }
          el.setAttribute('href', href);
          el.setAttribute('rel', 'noopener noreferrer');
          el.setAttribute('target', '_blank');
        }
        walk(child, el);
        target.appendChild(el);
      }
    });
  };

  walk(doc.body, out);
  return out.innerHTML;
}

export function htmlToText(html) {
  const el = document.createElement('div');
  el.innerHTML = sanitizeHtml(html);
  return (el.innerText || el.textContent || '').trim();
}
