/** Allow-list sanitiser for announcement bodies (no scripts, no inline handlers, only safe links / images). */
const ALLOWED = new Set([
  "B", "STRONG", "I", "EM", "U", "H3", "UL", "OL", "LI", "A", "BR", "P", "DIV",
  "BLOCKQUOTE", "PRE", "CODE", "IMG",
]);
const ALIGNS = new Set(["left", "center", "right", "justify"]);
const SAFE_IMAGE = /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i;

function isSafeHref(href) {
  try {
    const url = new URL(href, window.location.origin);
    return ["http:", "https:", "mailto:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function copySafeStyle(from, to) {
  const align = from.style?.textAlign;
  if (align && ALIGNS.has(align)) to.style.textAlign = align;
  if (from.tagName === "BLOCKQUOTE") {
    const margin = parseInt(from.style?.marginLeft, 10);
    if (margin > 0 && margin <= 240) to.style.marginLeft = `${margin}px`;
  }
}

export function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${html || ""}</body>`, "text/html");
  const out = document.createElement("div");

  const walk = (node, target) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        target.appendChild(document.createTextNode(child.textContent));
        return;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) return;

      if (!ALLOWED.has(child.tagName)) {
        if (!["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(child.tagName)) walk(child, target);
        return;
      }
      const el = document.createElement(child.tagName.toLowerCase());
      if (child.tagName === "A") {
        const href = child.getAttribute("href") || "";
        if (!isSafeHref(href)) return walk(child, target);
        el.setAttribute("href", href);
        el.setAttribute("rel", "noopener noreferrer");
        el.setAttribute("target", "_blank");
      }
      if (child.tagName === "IMG") {
        const src = child.getAttribute("src") || "";
        if (!SAFE_IMAGE.test(src)) return;
        el.setAttribute("src", src);
        el.setAttribute("alt", child.getAttribute("alt") || "");
        target.appendChild(el);
        return;
      }
      copySafeStyle(child, el);
      walk(child, el);
      target.appendChild(el);
    });
  };

  walk(doc.body, out);
  return out.innerHTML;
}

export function htmlToText(html) {
  const el = document.createElement("div");
  el.innerHTML = sanitizeHtml(html);
  return (el.innerText || el.textContent || "").trim();
}

export function hasContent(html) {
  return htmlToText(html).length > 0 || /<img\s/i.test(html || "");
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** HTML used to pre-fill the editor when editing a seed announcement that only has plain text + details. */
export function announcementToHtml(announcement) {
  if (announcement.descriptionHtml) return announcement.descriptionHtml;
  const details = (announcement.details || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("");
  return `<p>${escapeHtml(announcement.description || "")}</p>${details ? `<ul>${details}</ul>` : ""}`;
}
