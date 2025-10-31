const prompt = require("prompt-sync")();


let taxis = [
  { id: 1, position: 5, disponible: true, tempsRestant: 0, totalTrajets: 0 },
  { id: 2, position: 12, disponible: true, tempsRestant: 0, totalTrajets: 0 },
  { id: 3, position: 20, disponible: true, tempsRestant: 0, totalTrajets: 0 }
];


let demandes = [
  { idDemande: 1, position: 10, duree: 3, temps: 0 },
  { idDemande: 2, position: 3, duree: 4, temps: 2 },
  { idDemande: 3, position: 18, duree: 2, temps: 4 },
  { idDemande: 4, position: 7, duree: 5, temps: 5 }
];

let fileAttente = [];
let minuteActuelle = 0;
let prochainIdDemande = demandes.length + 1;


function trouverTaxiProche(positionClient) {
  let distanceMin = 1000000;
  let taxiChoisi = null;
  for (let i = 0; i < taxis.length; i++) {
    let t = taxis[i];
    if (t.disponible) {
      let d = Math.abs(t.position - positionClient);
      if (d < distanceMin) {
        distanceMin = d;
        taxiChoisi = t;
      }
    }
  }
  return taxiChoisi;
}


function traiterDemande(demande) {
  let taxi = trouverTaxiProche(demande.position);
  if (taxi != null) {
    taxi.disponible = false;
    taxi.tempsRestant = demande.duree;
    taxi.totalTrajets = taxi.totalTrajets + 1;
    taxi.demandeEnCours = demande;
    console.log("Minute " + minuteActuelle + ": Demande " + demande.idDemande + " Taxi " + taxi.id + " assigné");
  } else {
    fileAttente.push(demande);
    console.log("Minute " + minuteActuelle + ": Demande " + demande.idDemande + "  tous les taxis occupés ajoutée à la file");
  }
}


function mettreAJourTaxis() {
  for (let i = 0; i < taxis.length; i++) {
    let t = taxis[i];
    if (!t.disponible) {
      t.tempsRestant = t.tempsRestant - 1;
      if (t.tempsRestant === 0) {
        t.disponible = true;
        t.position = t.demandeEnCours.position;
        console.log("Minute " + minuteActuelle + ": Taxi " + t.id + " a terminé son trajet");
        t.demandeEnCours = null;

        if (fileAttente.length > 0) {
          let prochaine = fileAttente.shift();
          t.disponible = false;
          t.tempsRestant = prochaine.duree;
          t.totalTrajets = t.totalTrajets + 1;
          t.demandeEnCours = prochaine;
          console.log("Taxi " + t.id + " prend la Demande " + prochaine.idDemande + " depuis la file");
        }
      }
    }
  }
}


function afficherRapport() {
  console.log("--- Rapport final ---");
  for (let i = 0; i < taxis.length; i++) {
    let t = taxis[i];
    console.log("Taxi " + t.id + ": " + t.totalTrajets + " trajets, position finale " + t.position);
  }
  console.log("Demandes restantes dans la file: " + fileAttente.length);
}

function menuPrincipal() {
  while (true) {
    console.log("--- Menu ---");
    console.log("1. Avancer 1 minute");
    console.log("2. Ajouter une nouvelle demande");
    console.log("3. Afficher état des taxis");
    console.log("4. Quitter et afficher rapport final");

    let choix = prompt("Choisir une option: ");

    switch (choix) {
      case "1":
        for (let i = 0; i < demandes.length; i++) {
          let demande = demandes[i];
          if (demande.temps === minuteActuelle) {
            traiterDemande(demande);
          }
        }
        mettreAJourTaxis();
        minuteActuelle = minuteActuelle + 1;
        console.log("Minute " + minuteActuelle + " terminée.");
        break;

      case "2":
        let pos = Number(prompt("Position du client: "));
        let dur = Number(prompt("Durée du trajet: "));
        let nouvelleDemande = { idDemande: prochainIdDemande, position: pos, duree: dur, temps: minuteActuelle };
        prochainIdDemande = prochainIdDemande + 1;
        demandes.push(nouvelleDemande);
        traiterDemande(nouvelleDemande);
        break;

      case "3":
        console.log("--- État des taxis ---");
        for (let i = 0; i < taxis.length; i++) {
          let t = taxis[i];
          console.log("Taxi " + t.id + ": position " + t.position + ", disponible " + t.disponible + ", temps restant " + t.tempsRestant + ", total trajets " + t.totalTrajets);
        }
        break;

      case "4":
        afficherRapport();
        return; 

      default:
        console.log("Option invalide.");
        break;
    }
  }
}

menuPrincipal();