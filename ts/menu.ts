import { MenuItem } from './types.js';
import { getMenuItems, saveMenuItems, generateId } from './data.js';

// ============================================
// DOM ELEMENTS
// ============================================

const menuGrid = document.querySelector<HTMLDivElement>('[data-menu-grid]');
const searchInput = document.querySelector<HTMLInputElement>('[data-search]');
const categoryButtons = document.querySelectorAll<HTMLButtonElement>('[data-category]');
const addDishBtn = document.querySelector<HTMLButtonElement>('[data-add-dish]');

// Modal Elements
const modal = document.querySelector<HTMLDivElement>('[data-modal]');
const modalTitle = document.querySelector<HTMLHeadingElement>('[data-modal-title]');
const modalForm = document.querySelector<HTMLFormElement>('[data-modal-form]');
const modalSubmitBtn = document.querySelector<HTMLButtonElement>('[data-modal-submit]');
const modalCancelBtn = document.querySelector<HTMLButtonElement>('[data-modal-cancel]');

// Form Fields
const dishIdInput = document.querySelector<HTMLInputElement>('[data-dish-id]');
const dishNameInput = document.querySelector<HTMLInputElement>('[data-dish-name]');
const dishDescriptionInput = document.querySelector<HTMLTextAreaElement>('[data-dish-description]');
const dishPriceInput = document.querySelector<HTMLInputElement>('[data-dish-price]');
const dishCategorySelect = document.querySelector<HTMLSelectElement>('[data-dish-category]');
const dishAvailabilityInput = document.querySelector<HTMLInputElement>('[data-dish-availability]');

// ============================================
// STATE
// ============================================

let menuItems: MenuItem[] = [];
let currentFilter: string = 'all';
let searchQuery: string = '';
let editingId: string | null = null;

// ============================================
// LOAD & RENDER
// ============================================

function loadMenuItems(): void {
    console.log('Loading menu items...');
    menuItems = getMenuItems();
    console.log('Menu items loaded:', menuItems);
    renderMenuItems();
}

function renderMenuItems(): void {
    if (!menuGrid) {
        console.error('Menu grid not found!');
        return;
    }

    console.log('Rendering menu items...');

    let filteredItems = [...menuItems];

    // Apply category filter
    if (currentFilter !== 'all') {
        filteredItems = filteredItems.filter(item => item.category === currentFilter);
    }

    // Apply search filter
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        filteredItems = filteredItems.filter(item =>
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)
        );
    }

    console.log('Filtered items:', filteredItems.length);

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
    console.log('Rendered', filteredItems.length, 'cards');
    
    // Re-attach event listeners to dynamic elements
    attachDynamicEventListeners();
}

// ============================================
// ATTACH EVENT LISTENERS TO DYNAMIC ELEMENTS
// ============================================

function attachDynamicEventListeners(): void {
    // Get all toggle switches
    const toggles = document.querySelectorAll('[data-toggle-availability]');
    toggles.forEach(toggle => {
        toggle.removeEventListener('change', handleToggleChange);
        toggle.addEventListener('change', handleToggleChange);
    });

    // Get all edit buttons
    const editButtons = document.querySelectorAll('[data-edit-item]');
    editButtons.forEach(button => {
        button.removeEventListener('click', handleEditClick);
        button.addEventListener('click', handleEditClick);
    });

    // Get all delete buttons
    const deleteButtons = document.querySelectorAll('[data-delete-item]');
    deleteButtons.forEach(button => {
        button.removeEventListener('click', handleDeleteClick);
        button.addEventListener('click', handleDeleteClick);
    });

    console.log('Event listeners attached to', {
        toggles: toggles.length,
        editButtons: editButtons.length,
        deleteButtons: deleteButtons.length
    });
}

// ============================================
// EVENT HANDLERS
// ============================================

function handleToggleChange(e: Event): void {
    const target = e.target as HTMLInputElement;
    const itemId = target.dataset.itemId;
    const isChecked = target.checked;
    if (itemId) {
        console.log('Toggle changed:', itemId, isChecked);
        toggleAvailability(itemId, isChecked);
    }
}

function handleEditClick(e: Event): void {
    e.preventDefault();
    e.stopPropagation();
    const button = e.currentTarget as HTMLButtonElement;
    const itemId = button.dataset.editItem;
    if (itemId) {
        console.log('Edit clicked:', itemId);
        openModal(itemId);
    }
}

function handleDeleteClick(e: Event): void {
    e.preventDefault();
    e.stopPropagation();
    const button = e.currentTarget as HTMLButtonElement;
    const itemId = button.dataset.deleteItem;
    if (itemId) {
        console.log('Delete clicked:', itemId);
        if (confirm('Are you sure you want to delete this item?')) {
            deleteItem(itemId);
        }
    }
}

// ============================================
// CREATE MENU ITEM CARD
// ============================================

function createMenuItemCard(item: MenuItem): string {
    const isAvailable = item.isAvailable;
    const opacity = isAvailable ? '1' : '0.6';

    // Capitalize category for display
    const categoryDisplay = item.category.charAt(0).toUpperCase() + item.category.slice(1);

    return `
        <div class="card" style="display: flex; flex-direction: column; opacity: ${opacity};" data-item-id="${item.id}">
            <div style="height: 150px; background: var(--cream); border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; color: var(--text-muted); margin-bottom: 1rem; font-size: 3rem;">
                ${item.imageUrl ? `<img src="${item.imageUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: var(--radius-sm);">` : '🍖'}
            </div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; flex: 1;">
                <div>
                    <h4 style="margin-bottom: 0.25rem;">${item.name}</h4>
                    <span style="color: var(--text-muted); font-size: 0.85rem;">${categoryDisplay}</span>
                    <div style="font-weight: 700; color: var(--navy); margin-top: 0.5rem;">P ${item.price.toFixed(2)}</div>
                </div>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <label class="switch">
                        <input type="checkbox" ${isAvailable ? 'checked' : ''} data-toggle-availability data-item-id="${item.id}">
                        <span class="slider"></span>
                    </label>
                    <button class="edit-btn" style="background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 0.25rem 0.5rem;" data-edit-item="${item.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" style="background: none; border: none; color: var(--danger); cursor: pointer; padding: 0.25rem 0.5rem;" data-delete-item="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            ${!isAvailable ? `<div style="margin-top: 0.5rem; color: var(--danger); font-weight: 600; font-size: 0.85rem;">⚠ Sold out</div>` : ''}
        </div>
    `;
}

// ============================================
// CATEGORY FILTERS
// ============================================

categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Update active state
        categoryButtons.forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.style.background = 'var(--cream)';
            btn.style.color = 'var(--text-dark)';
        });
        button.classList.add('btn-primary');
        button.style.background = '';
        button.style.color = '';

        // Update filter and re-render
        const category = button.dataset.category;
        if (category) {
            currentFilter = category;
            renderMenuItems();
        }
    });
});

// ============================================
// SEARCH
// ============================================

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        searchQuery = target.value;
        renderMenuItems();
    });
}

// ============================================
// ADD DISH
// ============================================

if (addDishBtn) {
    addDishBtn.addEventListener('click', () => {
        console.log('Add dish clicked');
        openModal();
    });
}

// ============================================
// MODAL FUNCTIONS
// ============================================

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

function openModal(itemId?: string): void {
    if (!modal) {
        console.error('Modal not found!');
        return;
    }

    console.log('Opening modal:', itemId ? 'Edit mode' : 'Add mode');

    if (itemId) {
        // Edit mode
        const item = menuItems.find(i => i.id === itemId);
        if (!item) {
            console.error('Item not found:', itemId);
            return;
        }

        editingId = itemId;
        if (modalTitle) modalTitle.textContent = 'Edit Dish';
        if (modalSubmitBtn) modalSubmitBtn.textContent = 'Save Changes';
        if (dishIdInput) dishIdInput.value = item.id;
        if (dishNameInput) dishNameInput.value = item.name;
        if (dishDescriptionInput) dishDescriptionInput.value = item.description;
        if (dishPriceInput) dishPriceInput.value = item.price.toString();
        if (dishCategorySelect) dishCategorySelect.value = item.category;
        if (dishAvailabilityInput) dishAvailabilityInput.checked = item.isAvailable;
    } else {
        // Add mode
        editingId = null;
        if (modalTitle) modalTitle.textContent = 'Add Dish';
        if (modalSubmitBtn) modalSubmitBtn.textContent = 'Add Dish';
        if (modalForm) modalForm.reset();
        if (dishIdInput) dishIdInput.value = '';
        if (dishAvailabilityInput) dishAvailabilityInput.checked = true;
    }

    modal.style.display = 'flex';
}

function closeModal(): void {
    if (modal) {
        modal.style.display = 'none';
        if (modalForm) modalForm.reset();
        editingId = null;
    }
}

function saveDish(): void {
    // Validate
    const name = dishNameInput?.value.trim();
    const description = dishDescriptionInput?.value.trim();
    const price = parseFloat(dishPriceInput?.value || '0');
    const category = dishCategorySelect?.value as MenuItem['category'];
    const isAvailable = dishAvailabilityInput?.checked || false;

    if (!name || !description || price <= 0) {
        alert('Please fill in all fields correctly');
        return;
    }

    console.log('Saving dish:', { name, description, price, category, isAvailable });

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
    } else {
        // Add new
        const newItem: MenuItem = {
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

function toggleAvailability(itemId: string, isAvailable: boolean): void {
    const item = menuItems.find(i => i.id === itemId);
    if (item) {
        item.isAvailable = isAvailable;
        item.updatedAt = new Date().toISOString();
        saveMenuItems(menuItems);
        renderMenuItems();
    }
}

function deleteItem(itemId: string): void {
    menuItems = menuItems.filter(i => i.id !== itemId);
    saveMenuItems(menuItems);
    renderMenuItems();
}

// ============================================
// INIT
// ============================================

// Load menu items when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing menu...');
    loadMenuItems();
});

// Also log for debugging
console.log('Menu TypeScript loaded!');
console.log('Menu items from localStorage:', getMenuItems());