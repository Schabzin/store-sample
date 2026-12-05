
function todayISO() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

const today = todayISO();
const basket = {};

function showSpecials() {
    const box = document.getElementById("specials");
    box.innerHTML = "";
    const live = visibleSpecials(SPECIALS, today);
    if (live.length === 0) {
        box.textContent = "No specials running right now. New specials soon.";
        return;
    }
    for (const s of live) {
        const row = document.createElement("div");
        row.className = "row";
        const info = document.createElement("div");
        info.textContent = s.name + " - " + fmtRand(s.cents);
        const ends = document.createElement("div");
        ends.className = "ends";
        ends.textContent = s.label;
        info.appendChild(ends);
        const qty = document.createElement("input");
        qty.type = "number";
        qty.min = "0";
        qty.step = "1";
        qty.value = "0";
        qty.className = "qty";
        qty.setAttribute("arial-label", "Quantity of " + s.name);
        qty.addEventListener("input", function () {
            const n = Number(qty.value);
            basket[s.id] = Number.isInteger(n) && n >= 0 ? n : 0;
            showTotal();
        });
        row.appendChild(info);
        row.appendChild(qty);
        box.appendChild(row);
    }
}

function showTotal() {
    const budgetRand = Number(document.getElementById("budget").value) || 0;
    const total = basketTotal(basket, SPECIALS);
    document.getElementById("total").textContent = budgetLine(total, Math.round(budgetRand * 100));
}

function fillPlatters() {
    const select = document.getElementById("platter");
    for (const p of PLATTERS) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.name + " - " + fmtRand(p.cents);
        select.appendChild(opt);
    }
}

function sendOrder() {
    const platter = PLATTERS.find((p) => p.id === document.getElementById("platter").value);
    const date = document.getElementById("pickupDate").value;
    const time = document.getElementById("pickupTime").value;
    const name = document.getElementById("name").value.trim();
    const problem = name === "" ? "Please type your name." : pickupProblem(date, time, today);
    document.getElementById("problem").textContent = problem || "";
    if (problem) return;
    const text = platterMessage(platter, date, time, name);
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text), "_blank");
}

showSpecials();
fillPlatters();
document.getElementById("budget").addEventListener("input", showTotal);
document.getElementById("order").addEventListener("click", sendOrder);