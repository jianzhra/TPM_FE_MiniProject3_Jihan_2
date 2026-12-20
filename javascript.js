const API_URL = "https://fakestoreapi.com/products";

const productListEl = document.getElementById("productList");
const productCountEl = document.getElementById("productCount");
const searchInputEl = document.getElementById("searchInput");
const statusMessageEl = document.getElementById("statusMessage");

const modalEl = document.getElementById("productModal");
const modalLabelEl = document.getElementById("modalLabel");
const modalTitleEl = document.getElementById("modalTitle");
const formEl = document.getElementById("productForm");
const submitBtnEl = document.getElementById("btnSubmit");

const idInputEl = document.getElementById("productId");
const nameInputEl = document.getElementById("productName");
const priceInputEl = document.getElementById("productPrice");
const categoryInputEl = document.getElementById("productCategory");
const imageInputEl = document.getElementById("productImage");
const descInputEl = document.getElementById("productDescription");

let products = [];
let editingId = null;

function setStatus(message) {
  statusMessageEl.textContent = message;
}

function updateCount(count) {
  productCountEl.textContent = `${count} products`;
}

function openModal(mode, product = null) {
  if (mode === "edit" && product) {
    editingId = product.id;

    modalLabelEl.textContent = "PRODUCT EDITOR";
    modalTitleEl.textContent = "Update product";
    submitBtnEl.textContent = "Save changes";

    idInputEl.value = product.id;
    nameInputEl.value = product.title;
    priceInputEl.value = product.price;
    categoryInputEl.value = product.category;
    imageInputEl.value = product.image;
    descInputEl.value = product.description;

  } else {
    editingId = null;

    modalLabelEl.textContent = "NEW INVENTORY";
    modalTitleEl.textContent = "Add product";
    submitBtnEl.textContent = "Add product";

    formEl.reset();
    idInputEl.value = "";
  }

  modalEl.hidden = false;
}

function closeModal() {
  modalEl.hidden = true;
  editingId = null;
  formEl.reset();
}

function renderProducts(list) {
  productListEl.innerHTML = "";
  updateCount(list.length);

  if (list.length === 0) {
    productListEl.innerHTML =
      `<p class="status-message">Produk tidak ditemukan.</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();

  list.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = product.category;

    const imgWrap = document.createElement("div");
    imgWrap.className = "product-image-wrap";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.title;

    img.addEventListener("error", () => {
      img.style.display = "none";
    });

    imgWrap.appendChild(img);

    const title = document.createElement("h3");
    title.className = "product-title";
    title.textContent = product.title;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `$${Number(product.price).toFixed(2)}`;

    const desc = document.createElement("p");
    desc.className = "product-desc";
    desc.textContent = product.description;

    const actions = document.createElement("div");
    actions.className = "product-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-ghost";
    editBtn.textContent = "Edit";

    editBtn.addEventListener("click", () =>
      openModal("edit", product)
    );

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-ghost";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", () =>
      handleDelete(product.id)
    );

    actions.append(editBtn, deleteBtn);

    card.append(
      badge,
      imgWrap,
      title,
      price,
      desc,
      actions
    );

    fragment.appendChild(card);
  });

  productListEl.appendChild(fragment);
}

async function fetchProducts() {
  setStatus("Memuat data produk...");

  try {
    const res = await fetch(API_URL);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    products = await res.json();

    renderProducts(products);
    setStatus("");

  } catch (err) {
    setStatus(`Gagal memuat produk: ${err.message}`);
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const payload = {
    title: nameInputEl.value.trim(),
    price: Number(priceInputEl.value),
    category: categoryInputEl.value,
    image: imageInputEl.value.trim(),
    description: descInputEl.value.trim(),
  };

  submitBtnEl.disabled = true;

  try {
    if (editingId !== null) {

      const res = await fetch(`${API_URL}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const updated = await res.json();

      products = products.map((item) =>
        item.id === editingId
          ? { ...item, ...updated, id: editingId }
          : item
      );

      setStatus("Produk berhasil diperbarui.");

    } else {

      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const created = await res.json();

      const newProduct = {
        ...payload,
        ...created,
        id: created.id ?? Date.now(),
      };

      products = [newProduct, ...products];

      setStatus("Produk berhasil ditambahkan.");
    }

    renderProducts(getFilteredProducts());
    closeModal();

  } catch (err) {
    setStatus(`Gagal menyimpan produk: ${err.message}`);

  } finally {
    submitBtnEl.disabled = false;
  }
}

async function handleDelete(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    products = products.filter((item) => item.id !== id);

    renderProducts(getFilteredProducts());

    setStatus("Produk berhasil dihapus.");

  } catch (err) {
    setStatus(`Gagal menghapus produk: ${err.message}`);
  }
}

function getFilteredProducts() {
  const keyword = searchInputEl.value.trim().toLowerCase();

  if (!keyword) {
    return products;
  }

  return products.filter(
    (item) =>
      item.title.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword)
  );
}

document
  .getElementById("btnAddProduct")
  .addEventListener("click", () => openModal("create"));

document
  .getElementById("btnCloseModal")
  .addEventListener("click", closeModal);

document
  .getElementById("btnCancel")
  .addEventListener("click", closeModal);

formEl.addEventListener("submit", handleFormSubmit);

searchInputEl.addEventListener("input", () => {
  renderProducts(getFilteredProducts());
});

modalEl.addEventListener("click", (event) => {
  if (event.target === modalEl) {
    closeModal();
  }
});

fetchProducts();