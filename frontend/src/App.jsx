import { useEffect, useState } from "react";
import { api, session } from "./api.js";
import Login from "./Login.jsx";
import Historique from "./Historique.jsx";

const VIDE = { nom: "", categorie: "", quantite: 0, seuilAlerte: 5, prixUnitaire: 0, dateExpiration: "" };
const JOURS = 86400000;

function etat(m) {
  const jours = m.dateExpiration ? Math.ceil((new Date(m.dateExpiration) - Date.now()) / JOURS) : null;
  if (jours !== null && jours < 0) return { cle: "expire", texte: "Expiré" };
  if (m.quantite <= m.seuilAlerte) return { cle: "bas", texte: "Stock bas" };
  if (jours !== null && jours <= 30) return { cle: "bientot", texte: "Expire dans " + jours + " j" };
  return { cle: "ok", texte: "En stock" };
}

export default function App() {
  const [connecte, setConnecte] = useState(session.actif());
  const [onglet, setOnglet] = useState("stock");
  const [liste, setListe] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [form, setForm] = useState(null);
  const [erreur, setErreur] = useState("");

  const traiter = (e) => {
    if (e.status === 401) { session.fermer(); setConnecte(false); }
    else setErreur(e.message);
  };
  const charger = () => api.lister(recherche).then(setListe).catch(traiter);
  useEffect(() => { if (connecte) charger(); }, [recherche, connecte]);

  const agir = async (action) => {
    setErreur("");
    try { await action(); await charger(); } catch (e) { traiter(e); }
  };

  const enregistrer = (e) => {
    e.preventDefault();
    const data = { ...form, quantite: +form.quantite, seuilAlerte: +form.seuilAlerte,
      prixUnitaire: +form.prixUnitaire, dateExpiration: form.dateExpiration || null };
    agir(async () => {
      await (form.id ? api.modifier(form.id, data) : api.creer(data));
      setForm(null);
    });
  };

  const champ = (nom, label, type = "text", extra = {}) => (
    <label>{label}
      <input type={type} value={form[nom] ?? ""} onChange={(e) => setForm({ ...form, [nom]: e.target.value })} {...extra} />
    </label>
  );

  const bas = liste.filter((m) => ["bas", "expire"].includes(etat(m).cle)).length;
  const bientot = liste.filter((m) => etat(m).cle === "bientot").length;

  if (!connecte) return <Login onConnecte={() => setConnecte(true)} />;

  return (
    <main>
      <header className="entete">
        <h1>Pharmacie Mouloudia</h1>
        <button onClick={() => { session.fermer(); setConnecte(false); }}>Se déconnecter</button>
      </header>
      <nav className="onglets">
        <button aria-pressed={onglet === "stock"} onClick={() => setOnglet("stock")}>Stock</button>
        <button aria-pressed={onglet === "historique"} onClick={() => setOnglet("historique")}>Historique</button>
      </nav>
      {onglet === "historique" ? <Historique surErreur={traiter} /> : (<>
      <header>
        <p className="resume">
          {liste.length} références, <b className={bas ? "alerte" : ""}>{bas} à réapprovisionner</b>,{" "}
          <b className={bientot ? "attention" : ""}>{bientot} bientôt périmées</b>
        </p>
      </header>

      <div className="barre">
        <input type="search" placeholder="Rechercher un médicament" value={recherche}
          onChange={(e) => setRecherche(e.target.value)} aria-label="Rechercher un médicament" />
        <button className="principal" onClick={() => setForm({ ...VIDE })}>Ajouter un médicament</button>
      </div>

      {erreur && <p role="alert" className="erreur">{erreur}</p>}

      {form && (
        <form className="formulaire" onSubmit={enregistrer}>
          <h2>{form.id ? "Modifier le médicament" : "Nouveau médicament"}</h2>
          {champ("nom", "Nom", "text", { required: true })}
          {champ("categorie", "Catégorie")}
          {champ("quantite", "Quantité", "number", { min: 0, required: true })}
          {champ("seuilAlerte", "Seuil d'alerte", "number", { min: 0 })}
          {champ("prixUnitaire", "Prix unitaire (DH)", "number", { min: 0, step: "0.01" })}
          {champ("dateExpiration", "Date d'expiration", "date")}
          <div className="actions">
            <button className="principal" type="submit">Enregistrer</button>
            <button type="button" onClick={() => setForm(null)}>Annuler</button>
          </div>
        </form>
      )}

      {liste.length === 0 ? (
        <p className="vide">Aucun médicament trouvé. Ajoutez votre première référence pour suivre son stock.</p>
      ) : (
        <div className="tableau">
          <table>
            <thead><tr><th>Médicament</th><th>Catégorie</th><th>Stock</th><th>Prix</th><th>Expiration</th><th>État</th><th></th></tr></thead>
            <tbody>
              {liste.map((m) => {
                const e = etat(m);
                return (
                  <tr key={m.id}>
                    <td>{m.nom}</td>
                    <td>{m.categorie}</td>
                    <td className="stock">
                      <button aria-label={"Retirer une unité de " + m.nom} onClick={() => agir(() => api.ajusterStock(m.id, -1))}>−</button>
                      <span>{m.quantite}</span>
                      <button aria-label={"Ajouter une unité de " + m.nom} onClick={() => agir(() => api.ajusterStock(m.id, 1))}>+</button>
                    </td>
                    <td>{Number(m.prixUnitaire).toFixed(2)} DH</td>
                    <td>{m.dateExpiration ?? ""}</td>
                    <td><span className={"etat " + e.cle}>{e.texte}</span></td>
                    <td className="actions">
                      <button onClick={() => setForm({ ...m, dateExpiration: m.dateExpiration ?? "" })}>Modifier</button>
                      <button onClick={() => window.confirm("Supprimer " + m.nom + " ?") && agir(() => api.supprimer(m.id))}>Supprimer</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      </>)}
    </main>
  );
}
