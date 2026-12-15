const WHATSAPP_NUMBER = "27732239762";
const OPEN_MIN = 8 * 60;
const CLOSE_MIN = 18 * 60;

const SPECIALS = [
    { id: "chicken-combo", name: "Whole grilled chicken + 6 rolls", cents: 10999, validUntil: "2026-12-24" },
    { id: "veg-pack", name: "Vegetable mix pack", cents: 4599, validUntil: "2026-12-31" },
    { id: "maize-10kg", name: "Maize meal 10 kg", cents: 11999, validUntil: "2027-01-10" },
    { id: "cooldrink-2l", name: "Cooldrink 2 L", cents: 2499, validUntil: "2027-01-17" },
    { id: "braai-pack", name: "Braai pack 2 kg", cents: 17999, validUntil: "2027-01-31" },
];

const PLATTERS = [
    { id: "meat", name: "Meat platter (about 10 people)", cents: 45000 },
    { id: "savoury", name: "Savoury platter (about 10 people)", cents: 29999 },
    { id: "fruit", name: "Fruit platter, small", cents: 3999 },
];

function fmtRand(cents) {
    return "R" + (cents / 100).toFixed(2);
}

function dayNumber(iso) {
    const p = iso.split("-");
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])) / 86400000;
}

function daysLeft(validUntil, today) {
    return dayNumber(validUntil) - dayNumber(today);
}

function endsLabel(days) {
    if (days === 0) return "ends TODAY";
    if (days === 1) return "ends tomorrow";
    return "ends in " + days + " days";
}

function visibleSpecials(specials, today) {
    const live = [];
    for (const s of specials) {
        const days = daysLeft(s.validUntil, today);
        if (days < 0) continue;
        live.push({ id: s.id, name: s.name, cents: s.cents, label: endsLabel(days), days: days });
    }
    live.sort((a, b) => a.days - b.days);
    return live;
}

function basketTotal(basket, specials) {
    let total = 0;
    for (const id in basket) {
        const qty = basket[id];
        if (!Number.isInteger(qty) || qty < 0) throw new Error("Bad quantity for " + id);
        const item = specials.find((s) => s.id === id);
        if (!item) throw new Error("Unknown item " + id);
        total = total + item.cents * qty;
    }
    return total;
}

function budgetLine(totalCents, budgetCents) {
    if (budgetCents <= 0) return "Total " + fmtRand(totalCents);
    const diff = budgetCents - totalCents;
    if (diff >= 0) return "Total " + fmtRand(totalCents) + " - " + fmtRand(diff) + " left";
    return "Total " + fmtRand(totalCents) + " - " + fmtRand(-diff) + " OVER budget";
}

function toMinutes(hhmm) {
    const p = hhmm.split(":");
    return Number(p[0]) * 60 + Number(p[1]);
}

function pickupProblem(dateISO, timeHHMM, today) {
    if (!dateISO) return "Choose a pickup date.";
    if (!timeHHMM) return "Choose a pickup time.";
    const ahead = daysLeft(dateISO, today);
    if (ahead < 1) return "Platters are made fresh: order at least 1 day ahead.";
    if (ahead > 30) return "We take orders up to 30 days ahead.";
    const m = toMinutes(timeHHMM);
    if (m < OPEN_MIN || m > CLOSE_MIN - 30) return "Pickup between 08:00 and 17:30.";
    return null;
}

function platterMessage(platter, dateISO, timeHHMM, name) {
    return "Hello Kasi Corner Market, my name is " + name + ". I'd like to order the " +
      platter.name + " (" + fmtRand(platter.cents) + ") for pickup on " + dateISO + " at " + timeHHMM + ".";
}

if (typeof module !== "undefined") {
    module.exports = { fmtRand, daysLeft, endsLabel, visibleSpecials, basketTotal, budgetLine, pickupProblem, platterMessage, SPECIALS, PLATTERS };
}