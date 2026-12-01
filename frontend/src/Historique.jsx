import { useEffect, useState } from "react";
import { api } from "./api.js";

export default function Historique({ surErreur }) {
  const [liste, setListe] = useState(null);
  useEffect(() => { api.mouvements().then(setListe).catch(surErreur); }, []);

  if (liste === null) return <p className="vide">Chargement de l'historique…</p>;
  if (liste.length === 0) return <p className="vide">Aucun mouvement pour l'instant. Les entrées et sorties de stock apparaîtront ici.</p>;

  return (
    <div className="tableau">
      <table>
        <thead><tr><th>Date</th><th>Médicament</th><th>Mouvement</th><th>Motif</th><th>Utilisateur</th></tr></thead>
        <tbody>
          {liste.map((m) => (
            <tr key={m.id}>
              <td>{new Date(m.dateMouvement).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</td>
              <td>{m.medicamentNom}</td>
              <td><span className={"etat " + (m.type === "ENTREE" ? "ok" : "bas")}>{(m.type === "ENTREE" ? "+" : "−") + m.quantite}</span></td>
              <td>{m.motif}</td>
              <td>{m.utilisateur}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
