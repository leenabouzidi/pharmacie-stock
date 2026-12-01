import { useState } from "react";
import { api, session } from "./api.js";

export default function Login({ onConnecte }) {
  const [utilisateur, setUtilisateur] = useState("");
  const [mdp, setMdp] = useState("");
  const [erreur, setErreur] = useState("");

  const connecter = async (e) => {
    e.preventDefault();
    setErreur("");
    session.ouvrir(utilisateur, mdp);
    try {
      await api.moi();
      onConnecte();
    } catch (err) {
      session.fermer();
      setErreur(err.status === 401 ? "Identifiant ou mot de passe incorrect." : "Le serveur ne répond pas. Vérifiez que l'API est lancée.");
    }
  };

  return (
    <main className="connexion">
      <h1>Pharmacie Mouloudia</h1>
      <p className="resume">Connectez-vous pour gérer le stock.</p>
      <form className="formulaire" onSubmit={connecter}>
        <label>Identifiant
          <input value={utilisateur} onChange={(e) => setUtilisateur(e.target.value)} autoComplete="username" required />
        </label>
        <label>Mot de passe
          <input type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} autoComplete="current-password" required />
        </label>
        {erreur && <p role="alert" className="erreur">{erreur}</p>}
        <div className="actions"><button className="principal" type="submit">Se connecter</button></div>
      </form>
    </main>
  );
}
