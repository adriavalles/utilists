// State management
let showCheckedItems = true;

// DOM Elements
const elements = {
    progressBar: document.querySelector('.progress-bar'),
    progressElement: document.querySelector('.progress'),
    clearButton: document.getElementById('clear-checked-items'),
    toggleButton: document.getElementById('toggle-checked-items-visibility'),
    printButton: document.getElementById('print-checklist'),
    listItems: document.querySelectorAll('ul.utilist li'),
    checkboxes: document.querySelectorAll('ul.utilist .form-check-input'),
    progressCount: document.getElementById('progress-count')
};
const homeFilters = {
    search: document.getElementById('list-search'),
    category: document.getElementById('category-filter'),
    categoryContainer: document.getElementById('home-category-filter'),
    categoryToggle: document.getElementById('category-filter-toggle'),
    categoryToggleLabel: document.getElementById('category-filter-toggle-label'),
    cards: document.querySelectorAll('[data-list-card]'),
    emptyState: document.getElementById('no-list-results')
};

// Home page search and category filters
function filterChecklistCards() {
    if (!homeFilters.search || !homeFilters.category) return;

    const query = homeFilters.search.value.trim().toLocaleLowerCase();
    const selectedCategory = homeFilters.category.value;
    let visibleCount = 0;

    homeFilters.cards.forEach(card => {
        const searchableText = `${card.dataset.title} ${card.dataset.subtitle} ${card.dataset.categories}`.toLocaleLowerCase();
        const categories = (card.dataset.categories || '').split('|');
        const matchesQuery = searchableText.includes(query);
        const matchesCategory = !selectedCategory || categories.includes(selectedCategory);
        const shouldShow = matchesQuery && matchesCategory;

        card.classList.toggle('d-none', !shouldShow);
        if (shouldShow) visibleCount++;
    });

    homeFilters.emptyState.hidden = visibleCount > 0;
}

if (homeFilters.search && homeFilters.category) {
    homeFilters.search.addEventListener('input', filterChecklistCards);
    homeFilters.category.addEventListener('change', () => {
        filterChecklistCards();
        if (homeFilters.categoryToggleLabel) {
            homeFilters.categoryToggleLabel.textContent = homeFilters.category.value
                ? homeFilters.category.selectedOptions[0].textContent
                : 'Filter';
        }
        homeFilters.categoryContainer?.classList.remove('is-open');
        homeFilters.categoryToggle?.setAttribute('aria-expanded', 'false');
    });
    homeFilters.categoryToggle?.addEventListener('click', () => {
        const isOpen = homeFilters.categoryContainer.classList.toggle('is-open');
        homeFilters.categoryToggle.setAttribute('aria-expanded', String(isOpen));
    });
    filterChecklistCards();
}

// Progress bar functions
function updateProgress() {
    if (!elements.progressBar) return;

    const totalItems = elements.listItems.length;
    const doneItems = document.querySelectorAll('ul.utilist li.done').length;
    const progress = totalItems ? (doneItems / totalItems) * 100 : 0;

    elements.progressBar.style.width = `${progress}%`;
    elements.progressElement.setAttribute('aria-valuenow', progress);
    if (elements.progressCount) {
        elements.progressCount.querySelector('[aria-hidden="true"]').textContent = `${doneItems}/${totalItems}`;
        elements.progressCount.querySelector('.visually-hidden').textContent = `${doneItems} of ${totalItems} items checked`;
    }
}

// Visibility functions
function updateToggleButtonState() {
    const icon = elements.toggleButton.querySelector('i');
    if (showCheckedItems) {
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
        elements.toggleButton.innerHTML = '<i class="bi bi-eye-slash" aria-hidden="true"></i> Hide checked';
    } else {
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
        elements.toggleButton.innerHTML = '<i class="bi bi-eye" aria-hidden="true"></i> Show checked';
    }
}

function toggleItemVisibility(item, shouldShow) {
    if (shouldShow) {
        item.style.display = '';
    } else {
        item.style.display = 'none';
    }
}

function updateVisibleListEdges() {
    document.querySelectorAll('ul.utilist').forEach(list => {
        const items = Array.from(list.querySelectorAll(':scope > li'));
        const visibleItems = items.filter(item => item.style.display !== 'none');
        const completionMessage = list.nextElementSibling;

        if (completionMessage?.classList.contains('list-complete-message')) {
            completionMessage.hidden = items.length === 0 || visibleItems.length > 0;
        }

        items.forEach(item => {
            item.classList.toggle('visible-first', item === visibleItems[0]);
            item.classList.toggle('visible-last', item === visibleItems[visibleItems.length - 1]);
        });
    });
}

function toggleAllCheckedItemsVisibility() {
    showCheckedItems = !showCheckedItems;
    updateToggleButtonState();

    document.querySelectorAll('ul.utilist li.done').forEach(item => {
        toggleItemVisibility(item, showCheckedItems);
    });

    updateVisibleListEdges();
}

// Checkbox handlers
function handleCheckboxChange(checkbox) {
    const listItem = checkbox.closest('li');
    listItem.classList.toggle('done', checkbox.checked);
    
    if (checkbox.checked && !showCheckedItems) {
        listItem.style.display = 'none';
    }
    
    updateVisibleListEdges();
    updateProgress();
}

function resetListProgress() {
    elements.listItems.forEach(item => {
        item.classList.remove('done');
        const checkbox = item.querySelector('.form-check-input');
        if (checkbox) checkbox.checked = false;
        toggleItemVisibility(item, true);
    });

    showCheckedItems = true;
    updateToggleButtonState();
    updateVisibleListEdges();
    updateProgress();
}

// Event Listeners
function initializeEventListeners() {
    if (elements.checkboxes) {
        elements.checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => handleCheckboxChange(checkbox));
        });
    }

    if (elements.clearButton) {
        elements.clearButton.addEventListener('click', resetListProgress);
    }

    if (elements.toggleButton) {
        elements.toggleButton.addEventListener('click', toggleAllCheckedItemsVisibility);
    }

    if (elements.printButton) {
        elements.printButton.addEventListener('click', () => window.print());
    }
}

// Restore state from localStorage
function initializeLocalStorage() {
    document.addEventListener('DOMContentLoaded', () => {
        Object.entries(localStorage).forEach(([key, value]) => {
            if (!key.includes(window.location.pathname) || value === 'false') return;
            const localKey = key.split(window.location.pathname)[1];
            document.getElementById(localKey).click();
        });
    });
  
    document.addEventListener('click', (event) => {
        if (event.target.tagName === 'INPUT') {
            const key = window.location.pathname + event.target.id;
            const value = !event.target.parentElement.classList.contains('done');
            localStorage.setItem(key, value);
        }
    });
}

initializeLocalStorage();
initializeEventListeners();
updateVisibleListEdges();
updateProgress();
