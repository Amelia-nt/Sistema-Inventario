// --- VARIABLES GLOBALES ---
let products = JSON.parse(localStorage.getItem('products')) || [];
let currentUser = null;
let myChart = null;

// --- SISTEMA DE ACCESO ---
function login() {
    const role = document.getElementById('role-selector').value;
    currentUser = { role };
    
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    document.getElementById('user-display').innerHTML = `<i class="fas fa-user-circle mr-2"></i> ${role.toUpperCase()}`;

    if(role === 'admin') {
        document.getElementById('admin-actions').classList.remove('hidden');
    }
    
    updateUI();
}

function logout() { location.reload(); }

// --- FUNCIONES DE PRODUCTO (CRUD) ---
function openModal(index = -1) {
    document.getElementById('product-modal').classList.remove('hidden');
    if(index > -1) {
        document.getElementById('modal-title').innerText = "Editar Producto";
        document.getElementById('prod-name').value = products[index].nombre;
        document.getElementById('prod-category').value = products[index].categoria;
        document.getElementById('prod-stock').value = products[index].stock;
        document.getElementById('edit-index').value = index;
    } else {
        document.getElementById('modal-title').innerText = "Nuevo Producto";
        resetForm();
    }
}

function closeModal() {
    document.getElementById('product-modal').classList.add('hidden');
}

function saveProduct() {
    const name = document.getElementById('prod-name').value;
    const cat = document.getElementById('prod-category').value;
    const stock = parseInt(document.getElementById('prod-stock').value);
    const index = document.getElementById('edit-index').value;

    if(!name || !cat || isNaN(stock)) return alert("Completa todos los campos");

    const productData = { nombre: name, categoria: cat, stock: stock };

    if(index === "") {
        products.push(productData);
    } else {
        products[index] = productData;
    }

    saveAndRefresh();
    closeModal();
}

function deleteProduct(index) {
    if(confirm(`¿Eliminar ${products[index].nombre}?`)) {
        products.splice(index, 1);
        saveAndRefresh();
    }
}

// --- MOVIMIENTOS ---
function adjustStock(index, type) {
    const amount = parseInt(prompt(`Cantidad para ${type === 'in' ? 'ENTRADA' : 'SALIDA'}:`));
    if(!amount || amount <= 0) return;

    if(type === 'out' && products[index].stock < amount) {
        return alert("¡Stock insuficiente!");
    }

    products[index].stock += (type === 'in' ? amount : -amount);
    saveAndRefresh();
}

// --- ACTUALIZACIÓN DE INTERFAZ ---
function saveAndRefresh() {
    localStorage.setItem('products', JSON.stringify(products));
    updateUI();
}

function updateUI() {
    renderTable();
    renderChart();
}

function renderTable() {
    const tbody = document.getElementById('inventory-table');
    tbody.innerHTML = '';

    products.forEach((p, i) => {
        const lowStockClass = p.stock <= 3 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700';
        
        tbody.innerHTML += `
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4 font-medium">${p.nombre}</td>
                <td class="px-6 py-4"><span class="bg-slate-100 px-2 py-1 rounded text-xs">${p.categoria}</span></td>
                <td class="px-6 py-4"><span class="${lowStockClass} px-3 py-1 rounded-full text-xs font-bold">${p.stock} uds</span></td>
                <td class="px-6 py-4">
                    <div class="flex justify-center gap-2">
                        <button onclick="adjustStock(${i}, 'in')" class="p-2 text-blue-600 hover:bg-blue-50 rounded" title="Entrada"><i class="fas fa-plus-circle"></i></button>
                        <button onclick="adjustStock(${i}, 'out')" class="p-2 text-orange-600 hover:bg-orange-50 rounded" title="Salida"><i class="fas fa-minus-circle"></i></button>
                        ${currentUser.role === 'admin' ? `
                            <button onclick="openModal(${i})" class="p-2 text-amber-600 hover:bg-amber-50 rounded"><i class="fas fa-edit"></i></button>
                            <button onclick="deleteProduct(${i})" class="p-2 text-red-600 hover:bg-red-50 rounded"><i class="fas fa-trash"></i></button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    });
}

// --- GRÁFICA ---
function renderChart() {
    const ctx = document.getElementById('stockChart').getContext('2d');
    
    if(myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: products.map(p => p.nombre),
            datasets: [{
                label: 'Cantidad en Stock',
                data: products.map(p => p.stock),
                backgroundColor: '#3b82f6',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });
}

function resetForm() {
    document.getElementById('prod-name').value = '';
    document.getElementById('prod-category').value = '';
    document.getElementById('prod-stock').value = '';
    document.getElementById('edit-index').value = '';
}