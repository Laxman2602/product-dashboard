(function() {
  let categories = [];
  let products = [];
  let editingId = null;
  let searchTerm = '';
  let categoryFilter = 'all';
  let sortKey = 'name';
  let sortDirection = 'asc';

  const tbody = document.getElementById('tableBody');
  const searchInput = document.getElementById('searchInput');
  const categorySelect = document.getElementById('categoryFilter');
  const sortSelect = document.getElementById('sortSelect');
  const addBtn = document.getElementById('addProductBtn');
  const productModal = document.getElementById('productModal');
  const modalTitle = document.getElementById('modalTitle');
  const productForm = document.getElementById('productForm');
  const prodId = document.getElementById('productId');
  const prodName = document.getElementById('prodName');
  const prodCategory = document.getElementById('prodCategory');
  const prodPrice = document.getElementById('prodPrice');
  const prodStock = document.getElementById('prodStock');
  const prodStatus = document.getElementById('prodStatus');
  const prodCreated = document.getElementById('prodCreated');
  const cancelModalBtn = document.getElementById('cancelModalBtn');
  const totalProductsSpan = document.getElementById('totalProducts');
  const totalValueSpan = document.getElementById('totalValue');
  const outOfStockSpan = document.getElementById('outOfStock');
  const totalCategoriesSpan = document.getElementById('totalCategories');
  const manageCategoriesBtn = document.getElementById('manageCategoriesBtn');
  const categoryManager = document.getElementById('categoryManager');
  const categoriesList = document.getElementById('categoriesList');
  const newCategoryInput = document.getElementById('newCategoryInput');
  const addCategoryBtn = document.getElementById('addCategoryBtn');

  function loadCategories() {
    const stored = localStorage.getItem('dashboard_categories');
    if (stored) {
      categories = JSON.parse(stored);
    } else {
      categories = ['Electronics', 'Clothing', 'Books', 'Food'];
    }
  }

  function saveCategories() {
    localStorage.setItem('dashboard_categories', JSON.stringify(categories));
  }

  function populateCategoryDropdowns() {
    let filterHtml = '<option value="all">All categories</option>';
    categories.forEach(cat => {
      filterHtml += `<option value="${cat}">${cat}</option>`;
    });
    categorySelect.innerHTML = filterHtml;
    let modalHtml = '';
    categories.forEach(cat => {
      modalHtml += `<option value="${cat}">${cat}</option>`;
    });
    prodCategory.innerHTML = modalHtml;
  }

  function renderCategoriesList() {
    let html = '';
    categories.forEach(cat => {
      const used = products.some(p => p.category === cat);
      html += `<tr>
        <td>${cat}</td>
        <td>
          ${!used ? `<i class="fas fa-trash-alt" style="color:#dc2626; cursor:pointer;" onclick="deleteCategory('${cat}')"></i>` : '<i class="fas fa-lock" style="color:#aaa;" title="In use"></i>'}
        </td>
      </tr>`;
    });
    categoriesList.innerHTML = html;
  }

  window.deleteCategory = function(cat) {
    if (products.some(p => p.category === cat)) {
      alert('Cannot delete category that is used by products.');
      return;
    }
    if (confirm(`Delete category "${cat}"?`)) {
      categories = categories.filter(c => c !== cat);
      saveCategories();
      populateCategoryDropdowns();
      renderCategoriesList();
      if (categoryFilter === cat) {
        categoryFilter = 'all';
        categorySelect.value = 'all';
      }
      applyFilterAndRender();
    }
  };

  function loadProducts() {
    const stored = localStorage.getItem('dashboard_products');
    if (stored) {
      products = JSON.parse(stored);
    } else {
      products = [
        { id: 'prod_1001', name: 'Wireless Mouse', category: categories[0], price: 29.99, stock: 45, status: 'In Stock', created: '3/15/2025' },
        { id: 'prod_1002', name: 'Denim Jacket', category: categories[1], price: 89.50, stock: 12, status: 'In Stock', created: '3/10/2025' },
        { id: 'prod_1003', name: 'Svelte Handbook', category: categories[2], price: 24.95, stock: 0, status: 'Out of Stock', created: '2/28/2025' },
        { id: 'prod_1004', name: 'Organic Green Tea', category: categories[3], price: 12.30, stock: 78, status: 'In Stock', created: '3/22/2025' },
        { id: 'prod_1005', name: 'Mechanical Keyboard', category: categories[0], price: 119.99, stock: 8, status: 'In Stock', created: '1/12/2025' },
      ];
    }
    updateAnalytics();
    applyFilterAndRender();
  }

  function persistProducts() {
    localStorage.setItem('dashboard_products', JSON.stringify(products));
    updateAnalytics();
  }

  function updateAnalytics() {
    const total = products.length;
    const totalValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0).toFixed(2);
    const outCount = products.filter(p => p.status === 'Out of Stock').length;
    const uniqueCategories = new Set(products.map(p => p.category)).size;
    totalProductsSpan.innerText = total;
    totalValueSpan.innerText = `₹${totalValue}`;
    outOfStockSpan.innerText = outCount;
    totalCategoriesSpan.innerText = uniqueCategories;
  }

  function getFilteredSorted() {
    let filtered = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
    filtered.sort((a, b) => {
      let valA, valB;
      if (sortKey === 'name') { valA = a.name.toLowerCase(); valB = b.name.toLowerCase(); }
      else if (sortKey === 'price') { valA = a.price; valB = b.price; }
      else if (sortKey === 'stock') { valA = a.stock; valB = b.stock; }
      else if (sortKey === 'category') { valA = a.category; valB = b.category; }
      else if (sortKey === 'status') { valA = a.status; valB = b.status; }
      else if (sortKey === 'created') { valA = new Date(a.created); valB = new Date(b.created); }
      else if (sortKey === 'id') { valA = a.id; valB = b.id; }
      if (sortDirection === 'asc') return (valA > valB) ? 1 : (valA < valB) ? -1 : 0;
      else return (valA < valB) ? 1 : (valA > valB) ? -1 : 0;
    });
    return filtered;
  }

  function renderTable() {
    const filtered = getFilteredSorted();
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:40px;">No products match 🧐</td></tr>`;
      return;
    }
    let html = '';
    filtered.forEach(prod => {
      const statusClass = prod.status === 'In Stock' ? 'status-badge' : 'status-badge out';
      html += `<tr>
        <td>${prod.id.substring(0,6)}…</td>
        <td>${prod.name}</td>
        <td>${prod.category}</td>
        <td>₹${prod.price.toFixed(2)}</td>
        <td>${prod.stock}</td>
        <td><span class="${statusClass}">${prod.status}</span></td>
        <td>${prod.created}</td>
        <td class="actions">
          <i class="fas fa-edit" onclick="editProduct('${prod.id}')"></i>
          <i class="fas fa-trash-alt" onclick="deleteProduct('${prod.id}')"></i>
        </td>
      </tr>`;
    });
    tbody.innerHTML = html;
  }

  function applyFilterAndRender() {
    renderTable();
  }

  searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    applyFilterAndRender();
  });

  categorySelect.addEventListener('change', (e) => {
    categoryFilter = e.target.value;
    applyFilterAndRender();
  });

  sortSelect.addEventListener('change', (e) => {
    const [key, dir] = e.target.value.split('-');
    sortKey = key;
    sortDirection = dir;
    applyFilterAndRender();
  });

  function openProductModal(editMode = false) {
    productModal.style.display = 'flex';
    if (!editMode) {
      modalTitle.innerText = 'Add product';
      prodId.value = '';
      productForm.reset();
      prodCreated.value = '';
      editingId = null;
    }
    renderCategoriesList();
    categoryManager.style.display = 'none';
  }

  function closeProductModal() {
    productModal.style.display = 'none';
  }

  window.editProduct = function(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    editingId = id;
    modalTitle.innerText = 'Edit product';
    prodId.value = product.id;
    prodName.value = product.name;
    prodCategory.value = product.category;
    prodPrice.value = product.price;
    prodStock.value = product.stock;
    prodStatus.value = product.status;
    prodCreated.value = product.created;
    openProductModal(true);
  };

  window.deleteProduct = function(id) {
    if (confirm('Delete product?')) {
      products = products.filter(p => p.id !== id);
      persistProducts();
      applyFilterAndRender();
      renderCategoriesList();
    }
  };

  productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = prodName.value.trim();
    const category = prodCategory.value;
    const price = parseFloat(prodPrice.value);
    const stock = parseInt(prodStock.value);
    const status = prodStatus.value;
    if (!name || isNaN(price) || isNaN(stock)) return;
    if (editingId) {
      const index = products.findIndex(p => p.id === editingId);
      if (index !== -1) {
        products[index] = { ...products[index], name, category, price, stock, status };
      }
    } else {
      const newId = 'prod_' + Date.now().toString(36) + Math.random().toString(36).substring(2,6);
      const newProduct = {
        id: newId,
        name,
        category,
        price,
        stock,
        status,
        created: new Date().toLocaleDateString('en-US')
      };
      products.push(newProduct);
    }
    persistProducts();
    applyFilterAndRender();
    renderCategoriesList();
    closeProductModal();
  });

  cancelModalBtn.addEventListener('click', closeProductModal);
  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeProductModal();
  });

  addBtn.addEventListener('click', () => {
    editingId = null;
    productForm.reset();
    prodCreated.value = '';
    modalTitle.innerText = 'Add product';
    openProductModal(false);
  });

  manageCategoriesBtn.addEventListener('click', () => {
    if (categoryManager.style.display === 'none' || categoryManager.style.display === '') {
      categoryManager.style.display = 'block';
      renderCategoriesList();
    } else {
      categoryManager.style.display = 'none';
    }
  });

  addCategoryBtn.addEventListener('click', () => {
    const newCat = newCategoryInput.value.trim();
    if (!newCat) return;
    if (categories.includes(newCat)) {
      alert('Category already exists.');
      return;
    }
    categories.push(newCat);
    saveCategories();
    populateCategoryDropdowns();
    renderCategoriesList();
    newCategoryInput.value = '';
  });

  document.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (sortKey === key) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        sortKey = key;
        sortDirection = 'asc';
      }
      applyFilterAndRender();
    });
  });

  loadCategories();
  populateCategoryDropdowns();
  loadProducts();
})();