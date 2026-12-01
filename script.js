/* North Star Bakery - script.js
   Touchstone 4: interactivity and client-side data

   1. Pre-order list builder (products.html): filter the menu by category
      and add items to a pre-order list.
   2. Navigation count (all pages): shows how many items are saved.
   3. Pre-order form (contact.html): pre-fills saved items and contact
      details, and validates entries before submission.

   Data is saved in localStorage so it survives page changes and reloads.
*/

/* ---------- Data ---------- */

// Keys used in localStorage
const STORAGE_KEYS = {
  list: "nsb-preorder-list",
  filter: "nsb-menu-filter",
  customer: "nsb-customer"
};

// Menu categories for the filter buttons
const categories = [
  { id: "all", label: "All items" },
  { id: "breads", label: "Breads" },
  { id: "pastries", label: "Pastries" },
  { id: "cakes", label: "Cakes" }
];

// Menu items that can be added to a pre-order
const menuItems = [
  { id: "signature-loaf", name: "North Star Signature Loaf", category: "breads", price: 10 },
  { id: "country-sourdough", name: "Country Sourdough", category: "breads", price: 8 },
  { id: "whole-wheat", name: "Whole Wheat Sandwich Loaf", category: "breads", price: 7 },
  { id: "baguette", name: "French Baguette", category: "breads", price: 3 },
  { id: "cranberry-walnut", name: "Cranberry Walnut Bread", category: "breads", price: 11 },
  { id: "croissant", name: "Butter Croissant", category: "pastries", price: 4 },
  { id: "fruit-danish", name: "Seasonal Fruit Danish", category: "pastries", price: 5 },
  { id: "blueberry-muffin", name: "Blueberry Muffin", category: "pastries", price: 3 },
  { id: "cookie-box", name: "Brown Butter Chocolate Chunk Cookies (half dozen)", category: "pastries", price: 15 },
  { id: "cake-6", name: "6-inch Celebration Cake", category: "cakes", price: 35 },
  { id: "cake-9", name: "9-inch Celebration Cake", category: "cakes", price: 55 },
  { id: "sheet-cake", name: "Sheet Cake (serves 24)", category: "cakes", price: 75 }
];

/* ---------- Storage helpers ---------- */

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage can be unavailable (for example, in some private windows).
  }
}

// The saved list is an array of { id, quantity } objects
function getPreorderList() {
  return loadData(STORAGE_KEYS.list, []);
}

function savePreorderList(list) {
  saveData(STORAGE_KEYS.list, list);
  updateNavCount();
}

function findMenuItem(id) {
  return menuItems.find(function (item) {
    return item.id === id;
  });
}

function formatPrice(amount) {
  return "$" + amount.toFixed(2);
}

function countItems(list) {
  return list.reduce(function (total, entry) {
    return total + entry.quantity;
  }, 0);
}

/* ---------- Navigation count (all pages) ---------- */

function updateNavCount() {
  const link = document.querySelector('nav a[href="contact.html"]');
  if (!link) {
    return;
  }
  let badge = link.querySelector(".nav-count");
  const count = countItems(getPreorderList());

  if (count === 0) {
    if (badge) {
      badge.remove();
    }
    return;
  }
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "nav-count";
    link.appendChild(badge);
  }
  badge.textContent = count;
  badge.setAttribute("aria-label", count + " items in your pre-order list");
}

/* ---------- Pre-order list builder (products.html) ---------- */

function renderFilterButtons(activeId) {
  const container = document.getElementById("filter-buttons");
  container.innerHTML = "";

  categories.forEach(function (category) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.textContent = category.label;
    button.setAttribute("aria-pressed", category.id === activeId ? "true" : "false");
    button.addEventListener("click", function () {
      setFilter(category.id);
    });
    container.appendChild(button);
  });
}

function setFilter(categoryId) {
  saveData(STORAGE_KEYS.filter, categoryId);
  renderFilterButtons(categoryId);
  renderMenu(categoryId);
}

function renderMenu(categoryId) {
  const menuList = document.getElementById("menu-list");
  const status = document.getElementById("filter-status");
  const visibleItems = menuItems.filter(function (item) {
    return categoryId === "all" || item.category === categoryId;
  });

  menuList.innerHTML = "";
  visibleItems.forEach(function (item) {
    const row = document.createElement("li");
    row.className = "menu-item";

    const info = document.createElement("span");
    info.innerHTML = "<strong></strong> <span class='menu-price'></span>";
    info.querySelector("strong").textContent = item.name;
    info.querySelector(".menu-price").textContent = formatPrice(item.price);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "add-button";
    button.textContent = "Add";
    button.setAttribute("aria-label", "Add " + item.name + " to your pre-order list");
    button.addEventListener("click", function () {
      addToList(item.id);
    });

    row.appendChild(info);
    row.appendChild(button);
    menuList.appendChild(row);
  });

  const label = categories.find(function (category) {
    return category.id === categoryId;
  }).label;
  status.textContent = "Showing " + visibleItems.length + " items: " + label + ".";
}

function addToList(itemId) {
  const list = getPreorderList();
  const entry = list.find(function (saved) {
    return saved.id === itemId;
  });

  if (entry) {
    entry.quantity += 1;
  } else {
    list.push({ id: itemId, quantity: 1 });
  }
  savePreorderList(list);
  renderPreorderList();
  announce(findMenuItem(itemId).name + " added to your pre-order list.");
}

function changeQuantity(itemId, change) {
  let list = getPreorderList();
  list.forEach(function (entry) {
    if (entry.id === itemId) {
      entry.quantity += change;
    }
  });
  list = list.filter(function (entry) {
    return entry.quantity > 0;
  });
  savePreorderList(list);
  renderPreorderList();
}

function clearList() {
  savePreorderList([]);
  renderPreorderList();
  announce("Your pre-order list is now empty.");
}

function announce(message) {
  const status = document.getElementById("list-status");
  if (status) {
    status.textContent = message;
  }
}

function renderPreorderList() {
  const listElement = document.getElementById("preorder-items");
  const totalElement = document.getElementById("preorder-total");
  const actions = document.getElementById("preorder-actions");
  const list = getPreorderList();

  listElement.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-list";
    empty.textContent = "Your list is empty. Choose Add next to any item.";
    listElement.appendChild(empty);
    totalElement.textContent = "";
    actions.hidden = true;
    return;
  }

  let total = 0;
  list.forEach(function (entry) {
    const item = findMenuItem(entry.id);
    if (!item) {
      return;
    }
    total += item.price * entry.quantity;

    const row = document.createElement("li");
    row.className = "preorder-row";

    const text = document.createElement("span");
    text.textContent = entry.quantity + " × " + item.name + " (" + formatPrice(item.price * entry.quantity) + ")";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.className = "qty-button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Remove one " + item.name);
    minus.addEventListener("click", function () {
      changeQuantity(item.id, -1);
    });

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "qty-button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Add one more " + item.name);
    plus.addEventListener("click", function () {
      changeQuantity(item.id, 1);
    });

    row.appendChild(text);
    row.appendChild(minus);
    row.appendChild(plus);
    listElement.appendChild(row);
  });

  totalElement.textContent = "Estimated total: " + formatPrice(total) + " for " + countItems(list) + " items. Pay at pickup.";
  actions.hidden = false;
}

function initPreorderBuilder() {
  if (!document.getElementById("preorder-builder")) {
    return;
  }
  const savedFilter = loadData(STORAGE_KEYS.filter, "all");
  const validFilter = categories.some(function (category) {
    return category.id === savedFilter;
  }) ? savedFilter : "all";

  renderFilterButtons(validFilter);
  renderMenu(validFilter);
  renderPreorderList();
  document.getElementById("clear-list").addEventListener("click", clearList);
}

/* ---------- Pre-order form (contact.html) ---------- */

function getTomorrow() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1);
  return date;
}

function toInputDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function parseInputDate(value) {
  const parts = value.split("-");
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

// Wording for each request type in the confirmation message
const requestLabels = {
  "pre-order": "pre-order",
  "custom-cake": "custom cake request",
  "general-question": "question"
};

// Each rule returns an error message, or an empty string when the value is valid
const validationRules = {
  "name": function (value) {
    if (value.trim() === "") {
      return "Please enter your name.";
    }
    if (value.trim().length < 2) {
      return "Your name must be at least 2 characters.";
    }
    return "";
  },
  "email": function (value) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (value.trim() === "") {
      return "Please enter your email so we can confirm your order.";
    }
    if (!emailPattern.test(value.trim())) {
      return "Please enter a valid email address, like name@example.com.";
    }
    return "";
  },
  "request-type": function (value) {
    return value === "" ? "Please choose a request type." : "";
  },
  "pickup-date": function (value, form) {
    const type = form.elements["request-type"].value;
    if (type === "general-question") {
      return "";
    }
    if (value === "") {
      return "Please choose a pickup date for your order.";
    }
    const chosen = parseInputDate(value);
    const tomorrow = getTomorrow();
    if (chosen < tomorrow) {
      return "Please choose a date starting tomorrow. We bake pre-orders overnight.";
    }
    if (chosen.getDay() === 1) {
      return "We're closed on Mondays. Please choose Tuesday through Sunday.";
    }
    if (type === "custom-cake") {
      const earliestCake = new Date(tomorrow);
      earliestCake.setDate(earliestCake.getDate() + 2);
      if (chosen < earliestCake) {
        return "Custom cakes need at least 72 hours' notice. Please choose " + earliestCake.toLocaleDateString("en-US", { month: "long", day: "numeric" }) + " or later.";
      }
    }
    return "";
  },
  "item-details": function (value) {
    const length = value.trim().length;
    if (length === 0) {
      return "Please tell us what you'd like to order or ask.";
    }
    if (length < 10) {
      return "Please add a little more detail (at least 10 characters; you have " + length + ").";
    }
    return "";
  }
};

function showFieldError(field, message) {
  const errorId = field.id + "-error";
  let error = document.getElementById(errorId);

  if (message === "") {
    if (error) {
      error.remove();
    }
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
    return;
  }
  if (!error) {
    error = document.createElement("span");
    error.className = "error-message";
    error.id = errorId;
    field.insertAdjacentElement("afterend", error);
  }
  error.textContent = message;
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", errorId);
}

function validateField(field, form) {
  const rule = validationRules[field.name];
  if (!rule) {
    return true;
  }
  const message = rule(field.value, form);
  showFieldError(field, message);
  return message === "";
}

function validateForm(form) {
  let firstInvalid = null;
  Object.keys(validationRules).forEach(function (name) {
    const field = form.elements[name];
    if (!validateField(field, form) && !firstInvalid) {
      firstInvalid = field;
    }
  });
  if (firstInvalid) {
    firstInvalid.focus();
  }
  return firstInvalid === null;
}

function buildOrderText(list) {
  return list.map(function (entry) {
    const item = findMenuItem(entry.id);
    return item ? entry.quantity + " × " + item.name : "";
  }).filter(function (line) {
    return line !== "";
  }).join("\n");
}

function prefillForm(form) {
  const customer = loadData(STORAGE_KEYS.customer, null);
  if (customer) {
    form.elements["name"].value = customer.name;
    form.elements["email"].value = customer.email;
  }

  const list = getPreorderList();
  const note = document.getElementById("prefill-note");
  if (list.length > 0 && form.elements["item-details"].value.trim() === "") {
    form.elements["item-details"].value = buildOrderText(list);
    form.elements["request-type"].value = "pre-order";
    note.textContent = "We added the " + countItems(list) + " items from your pre-order list. You can edit them below.";
    note.hidden = false;
  }
}

function showConfirmation(form) {
  const confirmation = document.getElementById("form-confirmation");
  const name = form.elements["name"].value.trim();
  const type = form.elements["request-type"];
  const date = form.elements["pickup-date"].value;
  let message = "Thank you, " + name + "! We received your " + requestLabels[type.value];

  if (date && type.value !== "general-question") {
    message += " for " + parseInputDate(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  }
  confirmation.textContent = message + ". We'll reply by email within one business day.";
  confirmation.hidden = false;
  confirmation.focus();
}

function handleSubmit(event) {
  event.preventDefault();
  const form = event.target;

  if (!validateForm(form)) {
    document.getElementById("form-confirmation").hidden = true;
    return;
  }

  // Remember contact details for next time, then clear the finished order
  saveData(STORAGE_KEYS.customer, {
    name: form.elements["name"].value.trim(),
    email: form.elements["email"].value.trim()
  });
  showConfirmation(form);
  savePreorderList([]);
  form.reset();
  document.getElementById("prefill-note").hidden = true;
  prefillForm(form);
}

function initPreorderForm() {
  const form = document.querySelector("#preorder-form");
  if (!form) {
    return;
  }
  form.noValidate = true; // JavaScript shows its own messages
  form.elements["pickup-date"].min = toInputDate(getTomorrow());

  prefillForm(form);
  form.addEventListener("submit", handleSubmit);

  // Re-check a field as soon as the user leaves it, and live once it shows an error
  Object.keys(validationRules).forEach(function (name) {
    const field = form.elements[name];
    field.addEventListener("blur", function (event) {
      // Skip when focus moves to the submit button: an error message appearing
      // here would push the button down and make the click miss it.
      // The submit handler checks every field anyway.
      if (event.relatedTarget && event.relatedTarget.type === "submit") {
        return;
      }
      validateField(field, form);
    });
    field.addEventListener("input", function () {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field, form);
      }
    });
  });

  // The pickup date rule depends on the request type
  form.elements["request-type"].addEventListener("change", function () {
    const dateField = form.elements["pickup-date"];
    if (dateField.value !== "" || dateField.getAttribute("aria-invalid") === "true") {
      validateField(dateField, form);
    }
  });
}

/* ---------- Start ---------- */

document.addEventListener("DOMContentLoaded", function () {
  updateNavCount();
  initPreorderBuilder();
  initPreorderForm();
});
