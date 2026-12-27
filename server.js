
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
app.use(express.json());


app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const file = path.join(__dirname, "reservations.json");

// Read reservations
function getReservations() {
    if (!fs.existsSync(file)) {
        return [];
    }

    return JSON.parse(fs.readFileSync(file, "utf8"));
}

// Save reservations
function saveReservations(data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Receive reservation
app.post("/reserve", (req, res) => {

    const {
        name,
        email,
        phone,
        date,
        time,
        guests,
        requests
    } = req.body;

    if (!name || !email || !phone || !date || !time || !guests) {
        return res.status(400).send("Please complete all required fields.");
    }

    if (
        !["1", "2", "3", "4", "5", "6"].includes(guests) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date ||
        date < new Date().toISOString().slice(0, 10) ||
        !["12:00 PM", "1:00 PM", "2:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"].includes(time)
    ) {
        return res.status(400).send("Invalid reservation details.");
    }

    const reservations = getReservations();

    const booking = {
        id: Date.now(),
        name,
        email,
        phone,
        date,
        time,
        guests,
        requests: requests || "",
        createdAt: new Date().toISOString()
    };

    reservations.push(booking);

    saveReservations(reservations);

    res.json({
    success: true,
    message: "Your reservation has been saved successfully!"
});
});

// View reservations
app.get("/reservations", (req, res) => {
    res.json(getReservations());
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
