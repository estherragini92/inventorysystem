//dark mode
document.addEventListener("DOMContentLoaded", () => {

  console.log("DOM loaded");

  const header = document.getElementById("mainHeader");
  console.log("Header check:", header);

  window.toggleDarkMode = function () {

    const body = document.body;

    if (!header) {
      console.log("Header not found");
      return;
    }

    body.classList.toggle("bg-pink-500");
    body.classList.toggle("text-white");

    if (header.dataset.mode === "dark") {

      header.classList.remove("bg-pink-400");
      header.classList.add("bg-green-600");
      header.dataset.mode = "light";

    } else {

      header.classList.remove("bg-green-600");
      header.classList.add("bg-pink-400");
      header.dataset.mode = "dark";
    }
  };

  // INIT STATE
  if (header) {
    header.dataset.mode = "light";
  }

});
const itemForm = document.getElementById("itemForm");
const inventoryTable = document.getElementById("inventoryTable");
const filterCategory = document.getElementById("filterCategory");
const searchItem = document.getElementById("searchItem");
let stockChart = null;
let barChart = null;
let salesHistory = JSON.parse(localStorage.getItem("salesHistory")) || [];
let salesChart = null;
let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
// FORCE INVOICE FOR OLD ITEMS (ONLY ONCE)
let invoiceStart = Number(localStorage.getItem("lastInvoice") || 0);

inventory = inventory.map(item => {
  if (!item.invoiceNo) {
    invoiceStart++;
    item.invoiceNo = "INV-" + invoiceStart.toString().padStart(4, "0");
  }
  return item;
});

localStorage.setItem("lastInvoice", invoiceStart);
localStorage.setItem("inventory", JSON.stringify(inventory));


// barcode
inventory = inventory.map(item => ({
  sku: item.sku || generateSKU(),
  barcode: item.barcode || generateBarcode(),
  ...item
}));
// Generate 4-digit SKU
function generateSKU() {

  // GET LAST SKU
  let lastSKU =
    localStorage.getItem("lastSKU") || 1000;

  // INCREMENT
  lastSKU = parseInt(lastSKU) + 1;

  // SAVE NEW SKU
  localStorage.setItem("lastSKU", lastSKU);

  return lastSKU;
}
//invoice
function generateInvoiceNo() {
  let last = Number(localStorage.getItem("lastInvoice") || 0);
  last++;
  localStorage.setItem("lastInvoice", last);
  return "INV-" + last.toString().padStart(4, "0");
}

// Generate barcode (12-digit numeric string)
function generateBarcode() {
  let barcode = "";
  for (let i = 0; i < 12; i++) {
    barcode += Math.floor(Math.random() * 10);
  }
  return barcode;
}
// Preload sample products if localStorage is empty
if (inventory.length === 0) {
  inventory = [
    {sku: generateSKU(),
    barcode: generateBarcode(), name: "Rice", category: "Grains",unit: "Kg", quantity: 50, price: 40, manufactureDate: "2026-04-01", expiryDate: "2027-04-01" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Wheat Flour", category: "Grains",unit: "Kg", quantity: 30, price: 35, manufactureDate: "2026-04-10", expiryDate: "2027-04-10" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Milk", category: "Dairy",unit: "Liter", quantity: 20, price: 30, manufactureDate: "2026-05-10", expiryDate: "2026-05-15" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Cheese", category: "Dairy",unit: "Gram", quantity: 12, price: 120, manufactureDate: "2026-05-01", expiryDate: "2026-06-01" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Eggs", category: "Dairy",unit: "Piece", quantity: 60, price: 6, manufactureDate: "2026-05-11", expiryDate: "2026-05-18" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Apples", category: "Fruits",unit: "Kg", quantity: 35, price: 10, manufactureDate: "2026-05-05", expiryDate: "2026-05-20" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Bananas", category: "Fruits", unit: "Kg",quantity: 25, price: 8, manufactureDate: "2026-05-08", expiryDate: "2026-05-14" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Oranges", category: "Fruits",unit: "Kg", quantity: 40, price: 12, manufactureDate: "2026-05-06", expiryDate: "2026-05-18" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Bread", category: "Bakery",unit: "Pack", quantity: 8, price: 25, manufactureDate: "2026-05-11", expiryDate: "2026-05-14" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Biscuits", category: "Bakery",unit: "Pack", quantity: 50, price: 15, manufactureDate: "2026-04-20", expiryDate: "2026-07-20" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Carrots", category: "Vegetables",unit: "Kg", quantity: 20, price: 18, manufactureDate: "2026-05-09", expiryDate: "2026-05-16" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Potatoes", category: "Vegetables",unit: "Kg", quantity: 45, price: 25, manufactureDate: "2026-04-30", expiryDate: "2026-06-30" },
    {sku: generateSKU(),
    barcode: generateBarcode(), name: "Tomatoes", category: "Vegetables",unit: "Kg", quantity: 30, price: 20, manufactureDate: "2026-05-07", expiryDate: "2026-05-15" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Orange Juice", category: "Beverages",unit: "Bottle", quantity: 15, price: 50, manufactureDate: "2026-05-01", expiryDate: "2026-06-01" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Tea", category: "Beverages",unit: "Gram", quantity: 25, price: 200, manufactureDate: "2026-04-15", expiryDate: "2027-04-15" },
    { sku: generateSKU(),
    barcode: generateBarcode(),name: "Coffee", category: "Beverages",unit: "Gram", quantity: 18, price: 250, manufactureDate: "2026-04-12", expiryDate: "2027-04-12" }
  ];
  localStorage.setItem("inventory", JSON.stringify(inventory));
}


// Add item
itemForm.addEventListener("submit", function(e) {

  e.preventDefault();

  const manufactureDate =
    document.getElementById("manufactureDate").value;

  const expiryDate =
    document.getElementById("expiryDate").value;

  const today = new Date();

  const expiry = new Date(expiryDate);

  const diffTime = expiry - today;

  const diffDays =
    Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // EXPIRED PRODUCTS
  if (diffDays <= 0) {

    showAlert(
      "❌ Expired products cannot be added",
      "error"
    );

    return;
  }

  // NEAR EXPIRY PRODUCTS
  if (diffDays <= 30) {

    const confirmAdd = confirm(
      "⚠️ This product is nearing expiry. Add anyway?"
    );

    if (!confirmAdd) {
      return;
    }
  }

  // SAVE ITEM
  const item = {

    sku: generateSKU(),

    invoiceNo: generateInvoiceNo(),

    barcode: generateBarcode(),

    name:
      document.getElementById("itemName").value,

    category:
      document.getElementById("itemCategory").value,

    quantity: parseInt(
      document.getElementById("itemQuantity").value
    ),

    price: parseFloat(
      document.getElementById("itemPrice").value
    ),
    unit:
    document.getElementById("itemUnit").value,
    manufactureDate,

    expiryDate
  };

  inventory.push(item);
updateCategoryFilter();
  localStorage.setItem(
    "inventory",
    JSON.stringify(inventory)
  );

  renderTable();

  updateChart();
 
updateBarChart();
  updateSummary();

  updateReports();

  itemForm.reset();

  closeAddModal();

  showAlert(
    "✅ Item Added Successfully",
    "success"
  );
});
//delete item
// OPEN DELETE MODAL
function openDeleteModal() {

  document
    .getElementById("deleteItemModal")
    .classList.remove("hidden");
}

// CLOSE DELETE MODAL
function closeDeleteModal() {

  document
    .getElementById("deleteItemModal")
    .classList.add("hidden");
}
// Filters
filterCategory.addEventListener("change", () => { renderTable(); updateChart(); });
searchItem.addEventListener("input", () => { renderTable(); updateChart(); });
const filterAge = document.getElementById("filterAge");
//category options adding
function updateCategoryFilter() {

  const filterCategory =
    document.getElementById("filterCategory");

  // GET UNIQUE CATEGORIES
  const categories = [
    ...new Set(
      inventory.map(item => item.category)
    )
  ];

  // RESET DROPDOWN
  filterCategory.innerHTML =
    `<option value="All">All Categories</option>`;

  // ADD OPTIONS
  categories.forEach(category => {

    filterCategory.innerHTML += `
      <option value="${category}">
        ${category}
      </option>
    `;
  });
}
function renderTable() {
  inventoryTable.innerHTML = "";

  const selectedCategory = filterCategory.value;
  const searchQuery = searchItem.value.toLowerCase();
  const selectedAge = filterAge.value;

  const today = new Date();

  const filteredInventory = inventory.filter(item => {
    const matchesCategory =
      selectedCategory === "All" ||
      item.category === selectedCategory;

   const matchesSearch =

  item.name.toLowerCase().includes(searchQuery) ||

  item.category.toLowerCase().includes(searchQuery) ||

  item.price.toString().includes(searchQuery) ||

  item.quantity.toString().includes(searchQuery) ||

  item.expiryDate.includes(searchQuery) ||

  item.manufactureDate.includes(searchQuery) ||

  item.sku.toString().includes(searchQuery) ||

 item.barcode.toString().includes(searchQuery) ||

(item.unit &&
 item.unit.toLowerCase().includes(searchQuery));

    const manufactureDate = new Date(item.manufactureDate);

    const ageDays =
      (today - manufactureDate) /
      (1000 * 60 * 60 * 24);

    let matchesAge = true;

    if (selectedAge === "New") {
      matchesAge = ageDays <= 30;
    } else if (selectedAge === "Old") {
      matchesAge = ageDays > 30;
    }

    return (
      matchesCategory &&
      matchesSearch &&
      matchesAge
    );
  });

  if (filteredInventory.length === 0) {
    inventoryTable.innerHTML = `
      <tr>
        <td colspan="9"
          class="text-center p-4 text-gray-500">
          No Items Found
        </td>
      </tr>
    `;
    return;
  }

  filteredInventory.forEach((item) => {

 const originalIndex = inventory.findIndex(i => i.sku === item.sku);
    const expired =
      new Date(item.expiryDate) < today;

    const lowStock =
      item.quantity < 10;

    const manufactureDate =
      new Date(item.manufactureDate);

    const ageDays =
      Math.floor(
        (today - manufactureDate) /
        (1000 * 60 * 60 * 24)
      );

    const ageBadge =
      ageDays <= 30
        ? `<span class="bg-green-200 text-green-800 px-2 py-1 rounded text-xs">New</span>`
        : `<span class="bg-yellow-200 text-yellow-800 px-2 py-1 rounded text-xs">Old</span>`;

    const row = document.createElement("tr");

row.innerHTML = `
  <td class="p-2 font-semibold text-blue-600">
    ${item.sku}
  </td>

  <td class="p-2 text-blue-600">
    <svg id="barcode-${item.sku}"></svg>
  </td>

  <td class="p-2 text-blue-600 ">${item.name}</td>

  <td class="p-2 text-blue-600">${item.category}</td>

  <td class="p-2 ${lowStock ? "text-red-600 font-bold" : "text-blue-600"}">
    ${item.quantity}
  </td>

  <td class="p-2 text-blue-600">
    ₹${item.price.toFixed(2)}
  </td>

  <!-- ✅ INVOICE (ONLY HERE) -->
  <td class="p-2 font-semibold text-purple-600">
    ${item.invoiceNo}
  </td>

  <td class="p-2 text-blue-600">${item.manufactureDate}</td>

  <td <td class="p-2 ${expired ? "bg-red-200 text-red-700" : "text-blue-600"}">
    ${item.expiryDate}</td>

  <td class="p-2">
    ${ageBadge}
  </td>

  <td class="p-2">
    <div class="flex justify-center gap-2 flex-wrap">

      <button onclick="editItem(${originalIndex})"
        class="bg-green-600 text-white px-2 py-1 rounded">
        Edit
      </button>
   
    </div>
  </td>
`;

    inventoryTable.appendChild(row);

JsBarcode(
  `#barcode-${item.sku}`,
  item.barcode,
  {
    format: "CODE128",
    width: 1.5,
    height: 40,
    displayValue: false
  }
);
  });

  updateSummary();
  updateReports();
}

// EDIT ITEM
function editItem(index) {

  const item = inventory[index];

  document.getElementById("editIndex").value =
    index;

  document.getElementById("editName").value =
    item.name;

  document.getElementById("editCategory").value =
    item.category;

  document.getElementById("editQuantity").value =
    item.quantity;

  document.getElementById("editPrice").value =
    item.price;

  document.getElementById("editUnit").value =
    item.unit;

  document.getElementById("editManufactureDate").value =
    item.manufactureDate;

  document.getElementById("editExpiryDate").value =
    item.expiryDate;

  document
    .getElementById("editItemModal")
    .classList.remove("hidden");
}
// CLOSE EDIT MODAL
function closeEditModal() {

  document
    .getElementById("editItemModal")
    .classList.add("hidden");
}


// UPDATE EDIT FORM
document
  .getElementById("editForm")
  .addEventListener("submit", function(e) {

    e.preventDefault();

    const index =
      document.getElementById("editIndex").value;

    inventory[index] = {

      ...inventory[index],

      name:
        document.getElementById("editName").value,

      category:
        document.getElementById("editCategory").value,

      quantity: parseInt(
        document.getElementById("editQuantity").value
      ),

      price: parseFloat(
        document.getElementById("editPrice").value
      ),

      unit:
        document.getElementById("editUnit").value,

      manufactureDate:
        document.getElementById("editManufactureDate").value,

      expiryDate:
        document.getElementById("editExpiryDate").value
    };

    localStorage.setItem(
      "inventory",
      JSON.stringify(inventory)
    );

    renderTable();
    updateChart();
    updateBarChart();
    updateSummary();
    updateReports();

    closeEditModal();

    showAlert(
      "✅ Item Updated Successfully",
      "success"
    );
});

// Update summary panel
function updateSummary() {
  const today = new Date().toISOString().split("T")[0];
  const totalItems = inventory.length;
  const totalQuantity = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = inventory.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const lowStockItems = inventory.filter(item => item.quantity < 10);
  const expiredItems = inventory.filter(item => item.expiryDate < today);

  document.getElementById("summaryItems").textContent = totalItems;
  document.getElementById("summaryQuantity").textContent = totalQuantity;
  document.getElementById("summaryValue").textContent = "₹" + totalValue.toFixed(2);
  document.getElementById("summaryLowStock").textContent = lowStockItems.length;
  document.getElementById("summaryExpired").textContent = expiredItems.length;

  // ✅ Alerts
  if (lowStockItems.length > 0) {
    showAlert(`⚠️ ${lowStockItems.length} item(s) are low stock`, "warning");
  }
  if (expiredItems.length > 0) {
    showAlert(`❌ ${expiredItems.length} item(s) are expired`, "error");
  }
}


// Update chart
function updateChart() {
   
  const selectedCategory = filterCategory.value;
  const searchQuery = searchItem.value.toLowerCase();

  const filteredInventory = inventory.filter(item => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const categoryTotals = {};
  filteredInventory.forEach(item => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.quantity;
  });

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  if (stockChart) stockChart.destroy();

  const ctx = document.getElementById("stockChart").getContext("2d");
  stockChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: labels,
      datasets: [{
        label: "Stock by Category",
        data: data,
        backgroundColor: [
          "#3b82f6", "#22c55e", "#facc15", "#ef4444", "#14b8a6", "#8b5cf6"
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: "bottom" } }
    }
  });
}
 function updateBarChart() {

  // PRODUCT NAMES
  const labels = inventory.map(item => item.name);

  // PRODUCT PRICES
  const prices = inventory.map(item => item.price);

  // DESTROY OLD CHART
  if (barChart) {
    barChart.destroy();
  }

  // GET CONTEXT
  const ctx =
    document.getElementById("barChart")
    .getContext("2d");

  // CREATE BAR CHART
  barChart = new Chart(ctx, {

    type: "bar",

    data: {

      labels: labels,

      datasets: [{

        label: "Price Variation",

        data: prices,

        backgroundColor: [
          "#3b82f6",
          "#22c55e",
          "#f59e0b",
          "#ef4444",
          "#8b5cf6",
          "#14b8a6",
          "#ec4899"
        ],

        borderRadius: 8
      }]
    },

    options: {

      responsive: true,

      plugins: {

        legend: {
          display: false
        }
      },

      scales: {

        y: {

          beginAtZero: true,

          title: {
            display: true,
            text: "Price (₹)"
          }
        },

        x: {

          title: {
            display: true,
            text: "Products"
          }
        }
      }
    }
  });
}
// Initial render
renderTable();
updateChart();
updateBarChart();
updateSummary();
function showSection(sectionId) {
  document.querySelectorAll(".section").forEach(sec => sec.classList.add("hidden"));
  document.getElementById(sectionId).classList.remove("hidden");
}

function resetInventory() {
  localStorage.removeItem("inventory");
  location.reload();
}
//alert message
function showAlert(message, type="error") {

  const alertBox =
    document.getElementById("alertBox");

  alertBox.textContent = message;

  alertBox.classList.remove("hidden");

  // RESET CLASSES
  alertBox.className =
    "p-3 rounded mb-4 text-white";

  if (type === "warning") {

    alertBox.classList.add(
      "bg-yellow-500"
    );

  }

  else if (type === "success") {

    alertBox.classList.add(
      "bg-green-600"
    );

  }

  else {

    alertBox.classList.add(
      "bg-red-500"
    );
  }

  // AUTO HIDE
  setTimeout(() => {

    alertBox.classList.add("hidden");

  }, 4000);
}
function showLowStockItems() {
  const today = new Date().toISOString().split("T")[0];
  const lowStockItems = inventory.filter(item => item.quantity < 10);

  if (lowStockItems.length === 0) {
    alert("✅ No items are low stock!");
    return;
  }

  // Build a message listing all low stock items
  let message = "⚠️ Low Stock Items:\n\n";
  lowStockItems.forEach(item => {
    message += `- ${item.name} (${item.quantity} units)\n`;
  });

  alert(message);
}
filterAge.addEventListener("change", () => { renderTable(); updateChart(); });
//report update 
function updateReports() {

  const today = new Date();

  const todayStr =
    today.toISOString().split("T")[0];

  const lowStockItems =
    inventory.filter(item =>
      item.quantity < 10
    );

  const expiredItems =
    inventory.filter(item =>
      item.expiryDate < todayStr
    );

  const newProducts =
    inventory.filter(item => {

      const manufactureDate =
        new Date(item.manufactureDate);

      const daysSinceManufacture =
        (today - manufactureDate) /
        (1000 * 60 * 60 * 24);

      return daysSinceManufacture <= 30;
    });

  // RENDER FUNCTION
  function renderList(
    elementId,
    items,
    color
  ) {

    const list =
      document.getElementById(elementId);

    list.innerHTML = "";

    // EMPTY STATE
    if (items.length === 0) {

      list.innerHTML = `
        <li class="text-gray-400 text-center py-6">
          No items found
        </li>
      `;

      return;
    }

    // ITEMS
    items.forEach(item => {

      const li =
        document.createElement("li");

      li.className =
        `border rounded-lg p-3
         bg-${color}-50
         border-${color}-200
         flex justify-between
         items-center gap-3`;

      li.innerHTML = `

        <div>

          <h3 class="font-semibold text-gray-800">
            ${item.name}
          </h3>

          <p class="text-sm text-gray-500">
            ${item.category}
          </p>

          <p class="text-xs text-gray-400 mt-1">
            Exp: ${item.expiryDate}
          </p>

        </div>

        <div class="
          bg-${color}-100
          text-${color}-700
          px-3 py-1
          rounded-full
          text-sm
          font-bold
        ">
          ${item.quantity}
        </div>
      `;

      list.appendChild(li);
    });
  }

  renderList(
    "lowStockReport",
    lowStockItems,
    "red"
  );

  renderList(
    "expiredReport",
    expiredItems,
    "yellow"
  );

  renderList(
    "newProductsReport",
    newProducts,
    "green"
  );
}
updateCategoryFilter();
renderTable();
updateChart();
updateBarChart();
updateSummary();
updateReports();
//export report
function exportAllReports() {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const lowStockItems = inventory.filter(item => item.quantity < 10);
  const expiredItems = inventory.filter(item => item.expiryDate < todayStr);
  const newProducts = inventory.filter(item => {
    const manufactureDate = new Date(item.manufactureDate);
    const daysSinceManufacture = (today - manufactureDate) / (1000 * 60 * 60 * 24);
    return daysSinceManufacture <= 30;
  });

  // Build CSV content
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Report Type,Name,Category,Quantity,Price,Manufacture Date,Expiry Date\n";

  function addRows(items, type) {
    items.forEach(item => {
      csvContent += `${type},${item.name},${item.category},${item.quantity},${item.price},${item.manufactureDate},${item.expiryDate}\n`;
    });
  }

  addRows(lowStockItems, "Low Stock");
  addRows(expiredItems, "Expired");
  addRows(newProducts, "New Product");

  if (lowStockItems.length + expiredItems.length + newProducts.length === 0) {
    alert("No items found in any report.");
    return;
  }

  // Trigger download
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "all_reports.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
//add button
function openAddModal() {
  document
    .getElementById("addItemModal")
    .classList.remove("hidden");
}

function closeAddModal() {
  document
    .getElementById("addItemModal")
    .classList.add("hidden");
}
//expiry date
const manufactureInput =
  document.getElementById("manufactureDate");

const expiryInput =
  document.getElementById("expiryDate");

// Today's date
const today =
  new Date().toISOString().split("T")[0];

// Manufacture date cannot be future
manufactureInput.max = today;

// Expiry must be after manufacture date
manufactureInput.addEventListener("change", () => {

  expiryInput.min =
    manufactureInput.value;
});
//Settings section
// DARK MODE


// RESET INVENTORY
function resetInventoryData() {

  const confirmReset = confirm(
    "Delete all inventory data?"
  );

  if (!confirmReset) return;

  localStorage.clear();

  location.reload();
}

// DOWNLOAD BACKUP
function downloadInventoryBackup() {

  const data =
    JSON.stringify(inventory, null, 2);

  const blob = new Blob(
    [data],
    { type: "application/json" }
  );

  const url =
    URL.createObjectURL(blob);

  const a =
    document.createElement("a");

  a.href = url;

  a.download =
    "inventory-backup.json";

  a.click();

  URL.revokeObjectURL(url);
}
document.addEventListener("DOMContentLoaded", () => {

  const header = document.getElementById("mainHeader");
  console.log("Header loaded:", header);

});
