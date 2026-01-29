// ------------------- VARIABLES -------------------
let projets = JSON.parse(localStorage.getItem("projets") || "[]");
let projetActifIndex = null;
let pieChart = null;

// Catégories personnalisées (nom + couleur + icône)
let categoriesPerso = JSON.parse(localStorage.getItem("categoriesPerso") || "[]");

function save() {
    localStorage.setItem("projets", JSON.stringify(projets));
}

function saveCategories() {
    localStorage.setItem("categoriesPerso", JSON.stringify(categoriesPerso));
}

// ------------------- MENU MOBILE -------------------
document.getElementById("menuToggle").onclick = () => {
    document.querySelector("aside").classList.toggle("open");
};

// ------------------- BOUTON DASHBOARD -------------------
document.getElementById("dashboardBtn").onclick = () => {
    window.location.href = "dashboard.html";
};

// ------------------- AFFICHAGE LISTE PROJETS -------------------
function afficherListes() {
    const aside = document.getElementById("projectList");
    aside.innerHTML = "";

    projets.forEach((p, i) => {
        const btn = document.createElement("button");
        btn.textContent = p.nom;
        btn.onclick = () => {
            ouvrirProjet(i);
            document.querySelector("aside").classList.remove("open");
        };
        aside.appendChild(btn);
    });

    calculer();
    updatePieChart();
}

// ------------------- NOUVEAU PROJET -------------------
document.getElementById("newProjectBtn").onclick = () => {
    const nom = prompt("Nom du projet ?");
    if (!nom) return;

    projets.push({ nom, depenses: [], revenus: [] });
    save();
    afficherListes();
};

// ------------------- SUPPRIMER PROJET -------------------
document.getElementById("deleteProjectBtn").onclick = () => {
    if (projetActifIndex === null) return;

    const nom = projets[projetActifIndex].nom;
    if (!confirm(`Supprimer le projet "${nom}" ?`)) return;

    projets.splice(projetActifIndex, 1);
    projetActifIndex = null;
    save();
    afficherListes();

    document.getElementById("projectName").textContent = "";
    document.getElementById("listeDepenses").innerHTML = "";
    document.getElementById("listeRevenus").innerHTML = "";
    calculer();
    updatePieChart();
};

// ------------------- OUVRIR PROJET -------------------
function ouvrirProjet(i) {
    projetActifIndex = i;

    document.getElementById("projectName").textContent = projets[i].nom;

    document.getElementById("projectView").classList.add("fade-in");
    setTimeout(() => {
        document.getElementById("projectView").classList.remove("fade-in");
    }, 500);

    afficherDepenses();
    afficherRevenus();
    calculer();
    updatePieChart();
}

// ------------------- AFFICHAGE DEPENSES -------------------
function afficherDepenses() {
    const ul = document.getElementById("listeDepenses");
    ul.innerHTML = "";

    if (projetActifIndex === null) return;

    projets[projetActifIndex].depenses.forEach((d, index) => {
        const cat = categoriesPerso.find(c => c.nom === d.categorie);
        const icone = cat ? cat.icone : "•";

        const li = document.createElement("li");
        li.classList.add("fade-in");
        li.innerHTML = `
            ${icone} ${d.nom} - ${d.montant} €<br>
            Catégorie : ${d.categorie}<br>
            <button onclick="modifierDepense(${index})">Modifier</button>
            <button onclick="supprimerDepense(${index})">Supprimer</button>
        `;
        ul.appendChild(li);
    });
}

// ------------------- AFFICHAGE REVENUS -------------------
function afficherRevenus() {
    const ul = document.getElementById("listeRevenus");
    ul.innerHTML = "";

    if (projetActifIndex === null) return;

    projets[projetActifIndex].revenus.forEach((r, index) => {
        const cat = categoriesPerso.find(c => c.nom === r.categorie);
        const icone = cat ? cat.icone : "•";

        const li = document.createElement("li");
        li.classList.add("fade-in");
        li.innerHTML = `
            ${icone} ${r.nom} - ${r.montant} €<br>
            Catégorie : ${r.categorie}<br>
            <button onclick="modifierRevenu(${index})">Modifier</button>
            <button onclick="supprimerRevenu(${index})">Supprimer</button>
        `;
        ul.appendChild(li);
    });
}

// ------------------- AJOUT DEPENSE -------------------
function addDepense() {
    if (projetActifIndex === null) return;

    const nom = prompt("Nom de la dépense");
    let categorie = prompt("Catégorie (laisser vide pour choisir)");

    if (!categorie) {
        if (categoriesPerso.length === 0) {
            alert("Aucune catégorie personnalisée. Ajoute-en d'abord.");
            return;
        }
        categorie = prompt(
            "Choisis une catégorie :\n" +
            categoriesPerso.map(c => `${c.icone} ${c.nom}`).join("\n")
        );
    }

    const montant = parseFloat(prompt("Montant (€)"));

    if (!nom || !categorie || isNaN(montant)) return;

    projets[projetActifIndex].depenses.push({ nom, montant, categorie });

    save();
    afficherDepenses();
    calculer();
    updatePieChart();
}

// ------------------- AJOUT REVENU -------------------
function addRevenu() {
    if (projetActifIndex === null) return;

    const nom = prompt("Nom du revenu");
    let categorie = prompt("Catégorie (laisser vide pour choisir)");

    if (!categorie) {
        if (categoriesPerso.length === 0) {
            alert("Aucune catégorie personnalisée. Ajoute-en d'abord.");
            return;
        }
        categorie = prompt(
            "Choisis une catégorie :\n" +
            categoriesPerso.map(c => `${c.icone} ${c.nom}`).join("\n")
        );
    }

    const montant = parseFloat(prompt("Montant (€)"));

    if (!nom || !categorie || isNaN(montant)) return;

    projets[projetActifIndex].revenus.push({ nom, montant, categorie });

    save();
    afficherRevenus();
    calculer();
    updatePieChart();
}

// ------------------- MODIFIER DEPENSE -------------------
function modifierDepense(i) {
    const dep = projets[projetActifIndex].depenses[i];

    const nom = prompt("Nom :", dep.nom);
    let categorie = prompt("Catégorie :", dep.categorie);

    if (!categorie) {
        if (categoriesPerso.length === 0) {
            alert("Aucune catégorie personnalisée. Ajoute-en d'abord.");
            return;
        }
        categorie = prompt(
            "Choisis une catégorie :\n" +
            categoriesPerso.map(c => `${c.icone} ${c.nom}`).join("\n")
        );
    }

    const montant = parseFloat(prompt("Montant (€) :", dep.montant));

    if (!nom || !categorie || isNaN(montant)) return;

    projets[projetActifIndex].depenses[i] = { nom, montant, categorie };

    save();
    afficherDepenses();
    calculer();
    updatePieChart();
}

// ------------------- MODIFIER REVENU -------------------
function modifierRevenu(i) {
    const rev = projets[projetActifIndex].revenus[i];

    const nom = prompt("Nom :", rev.nom);
    let categorie = prompt("Catégorie :", rev.categorie);

    if (!categorie) {
        if (categoriesPerso.length === 0) {
            alert("Aucune catégorie personnalisée. Ajoute-en d'abord.");
            return;
        }
        categorie = prompt(
            "Choisis une catégorie :\n" +
            categoriesPerso.map(c => `${c.icone} ${c.nom}`).join("\n")
        );
    }

    const montant = parseFloat(prompt("Montant (€) :", rev.montant));

    if (!nom || !categorie || isNaN(montant)) return;

    projets[projetActifIndex].revenus[i] = { nom, montant, categorie };

    save();
    afficherRevenus();
    calculer();
    updatePieChart();
}

// ------------------- SUPPRESSION -------------------
function supprimerDepense(i) {
    projets[projetActifIndex].depenses.splice(i, 1);
    save();
    afficherDepenses();
    calculer();
    updatePieChart();
}

function supprimerRevenu(i) {
    projets[projetActifIndex].revenus.splice(i, 1);
    save();
    afficherRevenus();
    calculer();
    updatePieChart();
}

// ------------------- CALCUL -------------------
function calculer() {
    if (projetActifIndex === null) return;

    const projet = projets[projetActifIndex];

    const totalDep = projet.depenses.reduce((a, b) => a + b.montant, 0);
    const totalRev = projet.revenus.reduce((a, b) => a + b.montant, 0);
    const reste = totalRev - totalDep;

    document.getElementById("totalDepenses").textContent = totalDep + " €";
    document.getElementById("totalRevenus").textContent = totalRev + " €";
    document.getElementById("reste").textContent = reste + " €";

    const max = Math.max(totalDep, totalRev, 1);
    document.getElementById("barDepenses").style.width = (totalDep / max * 100) + "%";
    document.getElementById("barRevenus").style.width = (totalRev / max * 100) + "%";

    const box = document.getElementById("summaryBox");
    if (reste > 0) box.style.borderLeft = "6px solid #2ecc71";
    else if (reste < 0) box.style.borderLeft = "6px solid #e74c3c";
    else box.style.borderLeft = "6px solid #f1c40f";
}

// ------------------- GRAPHIQUE CAMEMBERT -------------------
function updatePieChart() {
    if (projetActifIndex === null) return;

    const projet = projets[projetActifIndex];

    const categories = {};
    projet.depenses.forEach(dep => {
        const cat = dep.categorie.trim().toLowerCase();
        if (!categories[cat]) categories[cat] = 0;
        categories[cat] += dep.montant;
    });

    const labels = Object.keys(categories).map(cat => {
        const perso = categoriesPerso.find(c => c.nom.toLowerCase() === cat);
        return perso ? `${perso.icone} ${perso.nom}` : cat;
    });

    const colors = Object.keys(categories).map(cat => {
        const perso = categoriesPerso.find(c => c.nom.toLowerCase() === cat);
        return perso ? perso.couleur : "#" + Math.floor(Math.random() * 16777215).toString(16);
    });

    const data = Object.values(categories);

    const ctx = document.getElementById("pieChart").getContext("2d");

    if (pieChart) pieChart.destroy();

    pieChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: colors
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: "bottom" } }
        }
    });

    document.getElementById("pieChart").classList.add("fade-in");
    setTimeout(() => {
        document.getElementById("pieChart").classList.remove("fade-in");
    }, 500);
}

// ------------------- EXPORT PDF -------------------
document.getElementById("exportPDF").onclick = () => {
    if (projetActifIndex === null) return;

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const projet = projets[projetActifIndex];

    doc.setFontSize(18);
    doc.text("Rapport du projet : " + projet.nom, 10, 20);

    doc.setFontSize(14);
    doc.text("Dépenses :", 10, 40);

    let y = 50;
    projet.depenses.forEach(dep => {
        doc.text(`- ${dep.nom} : ${dep.montant} € (${dep.categorie})`, 10, y);
        y += 8;
    });

    y += 10;
    doc.text("Revenus :", 10, y);
    y += 10;

    projet.revenus.forEach(rev => {
        doc.text(`- ${rev.nom} : ${rev.montant} € (${rev.categorie})`, 10, y);
        y += 8;
    });

    y += 15;
    doc.text("Résumé :", 10, y);
    y += 10;

    const totalDep = projet.depenses.reduce((a, b) => a + b.montant, 0);
    const totalRev = projet.revenus.reduce((a, b) => a + b.montant, 0);

    doc.text(`Total dépenses : ${totalDep} €`, 10, y);
    y += 8;
    doc.text(`Total revenus : ${totalRev} €`, 10, y);
    y += 8;
    doc.text(`Reste : ${totalRev - totalDep} €`, 10, y);

    doc.save(`Projet_${projet.nom}.pdf`);
};

// ------------------- EXPORT EXCEL -------------------
document.getElementById("exportExcel").onclick = () => {
    if (projetActifIndex === null) return;

    const projet = projets[projetActifIndex];

    const depensesSheet = projet.depenses.map(d => ({
        Nom: d.nom,
        Catégorie: d.categorie,
        Montant: d.montant
    }));

    const revenusSheet = projet.revenus.map(r => ({
        Nom: r.nom,
        Catégorie: r.categorie,
        Montant: r.montant
    }));

    const resumeSheet = [
        { Type: "Total dépenses", Valeur: projet.depenses.reduce((a, b) => a + b.montant, 0) },
        { Type: "Total revenus", Valeur: projet.revenus.reduce((a, b) => a + b.montant, 0) },
        { Type: "Reste", Valeur: projet.revenus.reduce((a, b) => a + b.montant, 0) - projet.depenses.reduce((a, b) => a + b.montant, 0) }
    ];

    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(depensesSheet), "Dépenses");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(revenusSheet), "Revenus");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resumeSheet), "Résumé");

    XLSX.writeFile(wb, `Projet_${projet.nom}.xlsx`);
};

// ------------------- POPUP CATÉGORIES -------------------
document.getElementById("manageCategoriesBtn").onclick = () => {
    afficherCategories();
    document.getElementById("categoryPopup").classList.remove("hidden");
};

function fermerPopup() {
    document.getElementById("categoryPopup").classList.add("hidden");
}

function afficherCategories() {
    const ul = document.getElementById("categoryList");
    ul.innerHTML = "";

    categoriesPerso.forEach((cat, i) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span style="color:${cat.couleur}; font-weight:bold;">■</span>
            ${cat.icone} ${cat.nom}
            <button onclick="supprimerCategorie(${i})">Supprimer</button>
        `;
        ul.appendChild(li);
    });
}

function ajouterCategorie() {
    const nom = prompt("Nom de la catégorie :");
    const couleur = prompt("Couleur (ex: #ff0000) :");
    const icone = prompt("Icône (emoji) :");

    if (!nom || !couleur || !icone) return;

    categoriesPerso.push({ nom, couleur, icone });
    saveCategories();
    afficherCategories();
}

function supprimerCategorie(i) {
    categoriesPerso.splice(i, 1);
    saveCategories();
    afficherCategories();
}

// ------------------- MODE SOMBRE -------------------
const themeBtn = document.getElementById("themeToggle");

function appliquerTheme() {
    const mode = localStorage.getItem("theme") || "light";
    document.body.classList.toggle("dark", mode === "dark");
    themeBtn.textContent = mode === "dark" ? "☀️" : "🌙";
}

themeBtn.onclick = () => {
    const actuel = document.body.classList.contains("dark") ? "dark" : "light";
    const nouveau = actuel === "dark" ? "light" : "dark";
    localStorage.setItem("theme", nouveau);
    appliquerTheme();
};

appliquerTheme();
// ------------------- EXPORT / IMPORT JSON (BLOC 17) -------------------

// Sauvegarder
document.getElementById("saveBackupBtn").onclick = () => {
    const data = {
        projets,
        categoriesPerso,
        theme: localStorage.getItem("theme") || "light"
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "sauvegarde_budget.json";
    a.click();

    URL.revokeObjectURL(url);
};

// Charger
document.getElementById("loadBackupBtn").onclick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);

                if (!confirm("Voulez-vous remplacer vos données actuelles ?")) return;

                projets = data.projets || [];
                categoriesPerso = data.categoriesPerso || [];
                localStorage.setItem("theme", data.theme || "light");

                save();
                saveCategories();
                appliquerTheme();
                afficherListes();

                alert("Sauvegarde chargée avec succès !");
            } catch (err) {
                alert("Erreur : fichier invalide.");
            }
        };

        reader.readAsText(file);
    };

    input.click();
};
// ------------------- EXPORT ZIP (BLOC 18) -------------------
document.getElementById("exportZipBtn").onclick = async () => {
    const zip = new JSZip();

    // Fichiers JSON
    zip.file("projets.json", JSON.stringify(projets, null, 2));
    zip.file("categories.json", JSON.stringify(categoriesPerso, null, 2));

    // Thème
    zip.file("theme.txt", localStorage.getItem("theme") || "light");

    // Dashboard data
    const dashboardData = {
        totalDepenses: projets.reduce((sum, p) => sum + p.depenses.reduce((a, b) => a + b.montant, 0), 0),
        totalRevenus: projets.reduce((sum, p) => sum + p.revenus.reduce((a, b) => a + b.montant, 0), 0),
        projets: projets.map(p => ({
            nom: p.nom,
            depenses: p.depenses.reduce((a, b) => a + b.montant, 0),
            revenus: p.revenus.reduce((a, b) => a + b.montant, 0)
        }))
    };

    zip.file("dashboard_data.json", JSON.stringify(dashboardData, null, 2));

    // Optionnel : ajouter un README
    zip.file("README.txt", "Backup généré automatiquement par Budget Manager.\nFormat JSON lisible.");

    // Génération du ZIP
    const blob = await zip.generateAsync({ type: "blob" });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "budget_backup.zip";
    a.click();

    URL.revokeObjectURL(a.href);
};
// ------------------- INIT -------------------
afficherListes();