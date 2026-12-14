// Liens WhatsApp "click to chat" : https://wa.me/<numéro>?text=<message>
// Le numéro s'écrit sans "+", sans espaces : 21646331717
// Le message doit être encodé (accents, espaces, retours à la ligne).

export function whatsappLink(phone, message = "") {
  const number = phone.replace(/\D/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number}${text}`;
}

// Lien de partage sans destinataire : l'utilisateur choisit le contact.
export function whatsappShareLink(message) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function telLink(phone) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
