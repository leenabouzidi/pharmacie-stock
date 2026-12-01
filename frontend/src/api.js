const BASE = "/api/medicaments";
let auth = sessionStorage.getItem("auth");

export const session = {
  actif: () => Boolean(auth),
  ouvrir: (utilisateur, mdp) => {
    auth = "Basic " + btoa(unescape(encodeURIComponent(utilisateur + ":" + mdp)));
    sessionStorage.setItem("auth", auth);
  },
  fermer: () => { auth = null; sessionStorage.removeItem("auth"); },
};

async function requete(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { ...options.headers, ...(auth && { Authorization: auth }) } });
  if (!res.ok) {
    const corps = await res.json().catch(() => ({}));
    const erreur = new Error(corps.message || "Une erreur est survenue (" + res.status + ")");
    erreur.status = res.status;
    throw erreur;
  }
  return res.status === 204 ? null : res.json();
}

const json = (methode, data) => ({
  method: methode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

export const api = {
  moi: () => requete("/api/auth/me"),
  mouvements: () => requete("/api/mouvements"),
  lister: (recherche = "") => requete(BASE + "?recherche=" + encodeURIComponent(recherche)),
  creer: (m) => requete(BASE, json("POST", m)),
  modifier: (id, m) => requete(BASE + "/" + id, json("PUT", m)),
  ajusterStock: (id, delta) => requete(BASE + "/" + id + "/stock?delta=" + delta, { method: "PATCH" }),
  supprimer: (id) => requete(BASE + "/" + id, { method: "DELETE" }),
};
