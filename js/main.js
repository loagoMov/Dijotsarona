import { getMenuItems, saveMenuItems, generateId } from './data.js';
// ============================================
// MENU MANAGEMENT
// ============================================
// DOM Elements
const menuGrid = document.querySelector('[data-menu-grid]');
const searchInput = document.querySelector('[data-search]');
const categoryFilters = document.querySelectorAll('[data-category]');
const addDishBtn = document.querySelector('[data-add-dish]');
// Modal Elements
const modal = document.querySelector('[data-modal]');
const modalTitle = document.querySelector('[data-modal-title]');
const modalForm = document.querySelector('[data-modal-form]');
const modalSubmitBtn = document.querySelector('[data-modal-submit]');
const modalCancelBtn = document.querySelector('[data-modal-cancel]');
// Form Fields
const dishIdInput = document.querySelector('[data-dish-id]');
const dishNameInput = document.querySelector('[data-dish-name]');
const dishDescriptionInput = document.querySelector('[data-dish-description]');
const dishPriceInput = document.querySelector('[data-dish-price]');
const dishCategorySelect = document.querySelector('[data-dish-category]');
const dishAvailabilityInput = document.querySelector('[data-dish-availability]');
// State
let menuItems = [];
let currentFilter = 'all';
let searchQuery = '';
let editingId = null;
// ============================================
// LOAD MENU ITEMS
// ============================================
export function loadMenuItems() {
    menuItems = getMenuItems();
    renderMenuItems();
}
// ============================================
// RENDER MENU ITEMS
// ============================================
function renderMenuItems() {
    if (!menuGrid)
        return;
    let filteredItems = menuItems;
    // Apply category filter
    if (currentFilter !== 'all') {
        filteredItems = filteredItems.filter(item => item.category === currentFilter);
    }
    // Apply search filter
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        filteredItems = filteredItems.filter(item => item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query));
    }
    // Show empty state
    if (filteredItems.length === 0) {
        menuGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
        <p style="font-size: 3rem; margin-bottom: 1rem;">🍽️</p>
        <h3>No menu items found</h3>
        <p>Try adjusting your search or filter</p>
      </div>
    `;
        return;
    }
    // Render cards
    menuGrid.innerHTML = filteredItems.map(item => createMenuItemCard(item)).join('');
}
// ============================================
// CREATE MENU ITEM CARD
// ============================================
function createMenuItemCard(item) {
    const isAvailable = item.isAvailable;
    const statusText = isAvailable ? 'Available' : 'Sold out';
    const statusColor = isAvailable ? 'var(--success)' : 'var(--danger)';
    const opacity = isAvailable ? '1' : '0.6';
    return `
    <div class="card" style="display: flex; flex-direction: column; opacity: ${opacity};" data-item-id="${item.id}">
      <div style="height: 150px; background: var(--cream); border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; color: var(--text-muted); margin-bottom: 1rem; font-size: 3rem;">
        ${item.imageUrl ? `<img src="${item.imageUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: var(--radius-sm);">` : '🍖'}
      </div>
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex: 1;">
        <div>
          <h4 style="margin-bottom: 0.25rem;">${item.name}</h4>
          <span style="color: var(--text-muted); font-size: 0.85rem;">${item.category}</span>
          <div style="font-weight: 700; color: var(--navy); margin-top: 0.5rem;">P ${item.price.toFixed(2)}</div>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <label class="switch">
            <input type="checkbox" ${isAvailable ? 'checked' : ''} data-toggle-availability data-item-id="${item.id}">
            <span class="slider"></span>
          </label>
          <button style="background: none; border: none; color: var(--text-muted); cursor: pointer;" data-edit-item data-item-id="${item.id}">
            <i class="fas fa-edit"></i>
          </button>
          <button style="background: none; border: none; color: var(--danger); cursor: pointer;" data-delete-item data-item-id="${item.id}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
      ${!isAvailable ? `<div style="margin-top: 0.5rem; color: var(--danger); font-weight: 600; font-size: 0.85rem;">⚠ Sold out</div>` : ''}
    </div>
  `;
}
// ============================================
// EVENT LISTENERS
// ============================================
// Search
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderMenuItems();
    });
}
// Category Filters
categoryFilters.forEach(button => {
    button.addEventListener('click', () => {
        // Update active state
        categoryFilters.forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.style.background = 'var(--cream)';
            btn.style.color = 'var(--text-dark)';
        });
        button.classList.add('btn-primary');
        button.style.background = '';
        button.style.color = '';
        // Update filter and re-render
        currentFilter = button.dataset.category || 'all';
        renderMenuItems();
    });
});
// Add Dish Button
if (addDishBtn) {
    addDishBtn.addEventListener('click', () => {
        openModal();
    });
}
// Toggle Availability (Event Delegation)
if (menuGrid) {
    menuGrid.addEventListener('change', (e) => {
        const target = e.target;
        if (target.dataset.toggleAvailability !== undefined) {
            const itemId = target.dataset.itemId;
            const isChecked = target.checked;
            toggleAvailability(itemId, isChecked);
        }
    });
}
// Edit & Delete (Event Delegation)
if (menuGrid) {
    menuGrid.addEventListener('click', (e) => {
        const target = e.target;
        const button = target.closest('button');
        if (!button)
            return;
        // Edit
        if (button.dataset.editItem !== undefined) {
            const itemId = button.dataset.itemId;
            openModal(itemId);
        }
        // Delete
        if (button.dataset.deleteItem !== undefined) {
            const itemId = button.dataset.itemId;
            if (confirm('Are you sure you want to delete this item?')) {
                deleteItem(itemId);
            }
        }
    });
}
// Modal Cancel
if (modalCancelBtn) {
    modalCancelBtn.addEventListener('click', closeModal);
}
// Modal Submit
if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveDish();
    });
}
// Click outside modal to close
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}
// ============================================
// MODAL FUNCTIONS
// ============================================
function openModal(itemId) {
    if (!modal)
        return;
    if (itemId) {
        // Edit mode
        const item = menuItems.find(i => i.id === itemId);
        if (!item)
            return;
        editingId = itemId;
        modalTitle.textContent = 'Edit Dish';
        modalSubmitBtn.textContent = 'Save Changes';
        dishIdInput.value = item.id;
        dishNameInput.value = item.name;
        dishDescriptionInput.value = item.description;
        dishPriceInput.value = item.price.toString();
        dishCategorySelect.value = item.category;
        dishAvailabilityInput.checked = item.isAvailable;
    }
    else {
        // Add mode
        editingId = null;
        modalTitle.textContent = 'Add Dish';
        modalSubmitBtn.textContent = 'Add Dish';
        modalForm.reset();
        dishIdInput.value = '';
        dishAvailabilityInput.checked = true;
    }
    modal.style.display = 'flex';
}
function closeModal() {
    if (modal) {
        modal.style.display = 'none';
        modalForm?.reset();
        editingId = null;
    }
}
function saveDish() {
    // Validate
    const name = dishNameInput?.value.trim();
    const description = dishDescriptionInput?.value.trim();
    const price = parseFloat(dishPriceInput?.value || '0');
    const category = dishCategorySelect?.value;
    const isAvailable = dishAvailabilityInput?.checked || false;
    if (!name || !description || price <= 0) {
        alert('Please fill in all fields correctly');
        return;
    }
    if (editingId) {
        // Edit existing
        const index = menuItems.findIndex(i => i.id === editingId);
        if (index !== -1) {
            menuItems[index] = {
                ...menuItems[index],
                name,
                description,
                price,
                category,
                isAvailable,
                updatedAt: new Date().toISOString(),
            };
        }
    }
    else {
        // Add new
        const newItem = {
            id: generateId(),
            name,
            description,
            price,
            category,
            imageUrl: '',
            isAvailable,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        menuItems.push(newItem);
    }
    // Save to localStorage
    saveMenuItems(menuItems);
    renderMenuItems();
    closeModal();
}
function toggleAvailability(itemId, isAvailable) {
    const item = menuItems.find(i => i.id === itemId);
    if (item) {
        item.isAvailable = isAvailable;
        item.updatedAt = new Date().toISOString();
        saveMenuItems(menuItems);
        renderMenuItems();
    }
}
function deleteItem(itemId) {
    menuItems = menuItems.filter(i => i.id !== itemId);
    saveMenuItems(menuItems);
    renderMenuItems();
}
// ============================================
// INIT
// ============================================
// Load menu items when DOM is ready
document.addEventListener('DOMContentLoaded', loadMenuItems);
