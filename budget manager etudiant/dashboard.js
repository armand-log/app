function retour() {
    window.location.href = "index.html";
}

let projets = JSON.parse(localStorage.getItem("projets") || "[]");

// ------------------- TOTAL GLOBAL -------------------
let totalDep = 0;
let totalRev = 0;

projets.forEach(p => {
    totalDep += p.depenses.reduce((a, b) => a + b.montant, 0);
    totalRev += p.revenus.reduce((a, b) => a + b.montant, 0);
});

document.getElementById("totalDepensesGlobal").textContent = totalDep + " €";
document.getElementById("totalRevenusGlobal").textContent = totalRev + " €";
document.getElementById("resteGlobal").textContent = (totalRev - totalDep) + " €";

// ------------------- CLASSEMENT -------------------
const classement = projets.map(p => {
    const dep = p.depenses.reduce((a, b) => a + b.montant, 0);
    const rev = p.revenus.reduce((a, b) => a + b.montant, 0);
    return { nom: p.nom, reste: rev - dep };
}).sort((a, b) => b.reste - a.reste);

const ul = document.getElementById("classement");
classement.forEach(c => {
    const li = document.createElement("li");
    li.textContent = `${c.nom} — ${c.reste} €`;
    ul.appendChild(li);
});

// ------------------- GRAPHIQUE GLOBAL -------------------
const ctx = document.getElementById("globalChart").getContext("2d");

new Chart(ctx, {
    type: "bar",
    data: {
        labels: projets.map(p => p.nom),
        datasets: [
            {
                label: "Dépenses",
                data: projets.map(p => p.depenses.reduce((a, b) => a + b.montant, 0)),
                backgroundColor: "#e74c3c"
            },
            {
                label: "Revenus",
                data: projets.map(p => p.revenus.reduce((a, b) => a + b.montant, 0)),
                backgroundColor: "#2ecc71"
            }
        ]
    },
    options: {
        responsive: true,
        plugins: { legend: { position: "bottom" } }
    }
});