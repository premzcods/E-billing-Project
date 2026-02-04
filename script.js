// --- NAVIGATION LOGIC ---
function navigate(pageId) {
    // Hide all sections
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active-section');
    });
    
    // Remove active class from nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show target section
    document.getElementById(pageId).classList.add('active-section');

    // Highlight nav button
    const btn = Array.from(document.querySelectorAll('.nav-btn')).find(b => b.getAttribute('onclick').includes(pageId));
    if(btn) btn.classList.add('active');
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// --- INVOICE LOGIC ---

// Set dates on load
const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dateEl = document.getElementById('currentDate');
const supplyEl = document.getElementById('supplyDate');
if(dateEl) dateEl.innerText = today;
if(supplyEl) supplyEl.innerText = today;

// Create a new row HTML string
function createRowHTML() {
    return `
        <tr>
            <td><input type="text" placeholder="Item Name" oninput="calculateRow(this)"></td>
            <td><input type="text" placeholder="HSN" value="9983"></td>
            <td><input type="number" placeholder="1" value="1" min="1" oninput="calculateRow(this)"></td>
            <td><input type="number" placeholder="0.00" value="0.00" oninput="calculateRow(this)"></td>
            <td><input type="text" value="0.00" readonly></td>
            <td><button class="delete-btn" onclick="deleteRow(this)">&times;</button></td>
        </tr>
    `;
}

// Initialize Invoice Table
function init() {
    const tbody = document.getElementById('items-body');
    if(tbody) {
        tbody.innerHTML = '';
        for(let i=0; i<3; i++) {
            tbody.insertAdjacentHTML('beforeend', createRowHTML());
        }
        calculateTotals();
    }
}

// Add New Item
function addItem() {
    const tbody = document.getElementById('items-body');
    if(tbody) tbody.insertAdjacentHTML('beforeend', createRowHTML());
}

// Delete Item Row
function deleteRow(btn) {
    const row = btn.closest('tr');
    if(document.querySelectorAll('#items-body tr').length > 1) {
        row.remove();
    } else {
        // Clear inputs if it's the last row
        const inputs = row.querySelectorAll('input');
        inputs.forEach(i => i.value = i.readOnly ? '0.00' : (i.type==='number'? '0' : ''));
        calculateRow(row.querySelector('input'));
    }
    calculateTotals();
}

// Calculate Single Row Amount
function calculateRow(input) {
    const row = input.closest('tr');
    const inputs = row.querySelectorAll('input');
    const qty = parseFloat(inputs[2].value) || 0;
    const rate = parseFloat(inputs[3].value) || 0;
    const amount = qty * rate;
    
    inputs[4].value = amount.toFixed(2);
    calculateTotals();
}

// Calculate Totals (Subtotal, Taxes, Grand Total)
function calculateTotals() {
    const rows = document.querySelectorAll('#items-body tr');
    let subTotal = 0;

    // Sum up taxable amounts
    rows.forEach(r => {
        subTotal += parseFloat(r.querySelector('td:nth-child(5) input').value) || 0;
    });
    
    // Get Tax Settings
    const taxMode = document.getElementById('tax-mode').value; 
    const totalTaxRate = parseFloat(document.getElementById('tax-rate').value);

    // Determine Rates based on Intra vs Inter state
    let cgstRate = 0, sgstRate = 0, igstRate = 0;
    
    if (taxMode === 'intra') {
        cgstRate = totalTaxRate / 2;
        sgstRate = totalTaxRate / 2;
        igstRate = 0;
    } else {
        cgstRate = 0;
        sgstRate = 0;
        igstRate = totalTaxRate;
    }

    // Calculate Tax Amounts
    const cgstAmt = subTotal * cgstRate / 100;
    const sgstAmt = subTotal * sgstRate / 100;
    const igstAmt = subTotal * igstRate / 100;

    // Calculate Grand Total & Round Off
    const grandTotal = subTotal + cgstAmt + sgstAmt + igstAmt;
    const roundOff = Math.round(grandTotal) - grandTotal;

    // Update DOM Elements
    document.getElementById('sub-total').innerText = '₹' + subTotal.toFixed(2);
    
    document.getElementById('cgst-rate-display').innerText = cgstRate;
    document.getElementById('sgst-rate-display').innerText = sgstRate;
    document.getElementById('igst-rate-display').innerText = igstRate;

    document.getElementById('cgst-amt').innerText = '₹' + cgstAmt.toFixed(2);
    document.getElementById('sgst-amt').innerText = '₹' + sgstAmt.toFixed(2);
    document.getElementById('igst-amt').innerText = '₹' + igstAmt.toFixed(2);
    
    document.getElementById('round-off').innerText = '₹' + roundOff.toFixed(2);
    document.getElementById('grand-total').innerText = '₹' + Math.round(grandTotal).toFixed(2);
}

// Reset Form
function resetForm() {
    if(confirm('Are you sure you want to clear all data?')) {
        init();
    }
}

// Run Initialization when DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);