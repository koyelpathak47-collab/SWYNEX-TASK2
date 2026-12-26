const serviceSelect = document.getElementById("serviceSelect");
const form = document.getElementById("bookingForm");
const clearBtn = document.getElementById("clearBtn");
const errorsBox = document.getElementById("errors");
const resultBox = document.getElementById("result");

let services = [];

fetch("data/raw/mock-input (1).json")
  .then((res) => {
    if (!res.ok) throw new Error("Could not load mock input JSON.");
    return res.json();
  })
  .then((data) => {
    services = data;
    services.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.service_id;
      opt.textContent = `${s.service_id} - ${s.name} (${s.available_slot})`;
      serviceSelect.appendChild(opt);
    });
  })
  .catch(() => {
    errorsBox.hidden = false;
    errorsBox.textContent = "Run via Live Server (or check data/raw/mock-input (1).json) to load services.";
  });

serviceSelect.addEventListener("change", () => {
  const selected = services.find((s) => s.service_id === serviceSelect.value);
  if (!selected) return;
  document.getElementById("serviceId").value = selected.service_id ?? "";
  document.getElementById("name").value = selected.name ?? "";
  document.getElementById("durationMin").value = selected.duration_min ?? "";
  document.getElementById("price").value = selected.price ?? "";
  document.getElementById("availableSlot").value = selected.available_slot ?? "";
  errorsBox.hidden = true;
  resultBox.hidden = true;
});

function validateBooking(data) {
  const errors = [];
  if (!data.service_id) errors.push("service_id is required (e.g., SERVICE-0001).");
  if (!data.name) errors.push("name is required and cannot be empty.");

  const duration = Number(data.duration_min);
  if (data.duration_min === "" || Number.isNaN(duration)) {
    errors.push("duration_min must be a valid number.");
  } else if (duration <= 0) {
    errors.push("duration_min must be greater than 0 minutes.");
  }

  const price = Number(data.price);
  if (data.price === "" || Number.isNaN(price)) {
    errors.push("price must be a valid number.");
  } else if (price < 0) {
    errors.push("price cannot be negative (must be 0 or higher).");
  }

  if (!data.available_slot) {
    errors.push("available_slot is required.");
  } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.available_slot)) {
    errors.push("available_slot must use 24-hour HH:MM format (e.g., 11:00).");
  }
  return errors;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorsBox.hidden = true;
  resultBox.hidden = true;

  const payload = {
    service_id: document.getElementById("serviceId").value.trim(),
    name: document.getElementById("name").value.trim(),
    duration_min: document.getElementById("durationMin").value.trim(),
    price: document.getElementById("price").value.trim(),
    available_slot: document.getElementById("availableSlot").value.trim(),
  };

  const errors = validateBooking(payload);
  if (errors.length > 0) {
    errorsBox.hidden = false;
    errorsBox.innerHTML =
      "<strong>Please fix the following errors:</strong><ul>" +
      errors.map((err) => `<li>${err}</li>`).join("") +
      "</ul>";
    return;
  }

  resultBox.hidden = false;
  resultBox.textContent =
    "Booking confirmed!\n" +
    JSON.stringify(
      {
        service_id: payload.service_id,
        name: payload.name,
        duration_min: Number(payload.duration_min),
        price: Number(payload.price),
        available_slot: payload.available_slot,
      },
      null,
      2
    );
});

clearBtn.addEventListener("click", () => {
  form.reset();
  errorsBox.hidden = true;
  resultBox.hidden = true;
});