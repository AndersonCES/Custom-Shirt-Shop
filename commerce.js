document.addEventListener('DOMContentLoaded', function() {
    const shirtRadios = document.querySelectorAll('input[name="shirt"]');
    const designSelect = document.getElementById('design');
    const embroideryCheckbox = document.querySelector('input[name="embroidery"]');
    const logoCheckbox = document.querySelector('input[name="logo"]');
    const yourCartHeading = document.getElementById('yourCart');
    const proceedToPaymentButton = document.getElementById('proceedToPayment');
    const paymentDisplay = document.getElementById('paymentDisplay');
    const designPreviewImages = document.querySelectorAll('.design-preview');
    const userSelectionsSummary = document.getElementById('userSelectionsSummary');
    const shirtItems = document.querySelectorAll('.shirt-item');

    // NEW: References to containers for dynamic visibility
    const designSelectionContainer = document.getElementById('designSelectionContainer');
    const addOnsContainer = document.getElementById('addOnsContainer');

    const originalBodyBackgroundColor = getComputedStyle(document.body).backgroundColor;

    const prices = {
        shirts: {
            'T-Shirt': 20,
            'Polo Shirt': 25,
            'Collared Shirt': 35,
            'Hoodie': 75
        },
        designs: {
            design1: 50,
            design2: 50,
            design3: 50,
            design4: 100,
            design5: 100,
            design6: 100
        },
        embroidery: 10,
        logo: 30
    };

    let currentTotalPrice = 0;
    let discountAlertShown = false;

    const logoUploadInput = document.getElementById('logo-upload');

    // Initial state setup:
    // Hide the logo upload input
    if (logoUploadInput) {
        logoUploadInput.style.display = 'none';
    }
    // Hide design and add-on sections by default
    if (designSelectionContainer) {
        designSelectionContainer.style.display = 'none';
    }
    if (addOnsContainer) {
        addOnsContainer.style.display = 'none';
    }
    // Hide the proceed to payment button by default
    if (proceedToPaymentButton) {
        proceedToPaymentButton.style.display = 'none';
    }


    function calculateAndDisplayTotal() {
        let rawTotalPrice = 0;
        let selectedItems = [];
        let shirtSelected = false; // Flag to check if a shirt is selected
        let designPicked = false;   // Flag to check if a design is picked

        // Check for selected shirt
        shirtRadios.forEach(radio => {
            if (radio.checked) {
                shirtSelected = true;
                const selectedShirtDescription = radio.value;
                const shirtPrice = prices.shirts[radio.value] || 0;
                rawTotalPrice += shirtPrice;
                selectedItems.push({ type: 'Shirt', description: selectedShirtDescription, price: shirtPrice });
            }
        });

        // Control visibility of design and add-ons based on shirt selection
        if (shirtSelected) {
            if (designSelectionContainer) {
                designSelectionContainer.style.display = 'block';
            }
            if (addOnsContainer) {
                addOnsContainer.style.display = 'block';
            }
        } else {
            // If no shirt is selected, hide these sections
            if (designSelectionContainer) {
                designSelectionContainer.style.display = 'none';
            }
            if (addOnsContainer) {
                addOnsContainer.style.display = 'none';
            }
            // Also, reset their selections and hide logo upload
            designSelect.value = "Select a design..";
            embroideryCheckbox.checked = false;
            logoCheckbox.checked = false;
            if (logoUploadInput) {
                logoUploadInput.style.display = 'none';
            }
        }

        // Check for selected design (only if a shirt is selected)
        const selectedDesignValue = designSelect.value;
        if (shirtSelected && selectedDesignValue && selectedDesignValue !== "Select a design..") {
            designPicked = true;
            const designPrice = prices.designs[selectedDesignValue] || 0;
            rawTotalPrice += designPrice;
            selectedItems.push({ type: 'Design', description: selectedDesignValue.replace('design', 'Design '), price: designPrice });
        }

        // Check for add-ons (only if a shirt is selected)
        if (shirtSelected && embroideryCheckbox.checked) {
            rawTotalPrice += prices.embroidery;
            selectedItems.push({ type: 'Add-on', description: 'Embroidery', price: prices.embroidery });
        }

        if (shirtSelected && logoCheckbox.checked) {
            rawTotalPrice += prices.logo;
            selectedItems.push({ type: 'Add-on', description: 'Logo', price: prices.logo });
        }

        currentTotalPrice = rawTotalPrice;

        // Apply discount if total is over 150
        if (currentTotalPrice > 150) {
            if (!discountAlertShown) {
                alert("Congratulations! Your total is over RM 150. You are eligible for a 10% discount!");
                discountAlertShown = true;
            }
            const discountAmount = rawTotalPrice * 0.10;
            currentTotalPrice = rawTotalPrice * 0.90;
            if (!selectedItems.some(item => item.type === 'Discount')) {
                selectedItems.push({ type: 'Discount', description: '10% Discount', price: -discountAmount }); // Show discount as negative
            }
        } else {
            discountAlertShown = false;
            // Remove discount entry if total drops below threshold
            selectedItems = selectedItems.filter(item => item.type !== 'Discount');
        }

        yourCartHeading.textContent = `Your Cart: RM ${currentTotalPrice.toFixed(2)}`;
        paymentDisplay.textContent = '';
        paymentDisplay.style.display = 'none'; // Hide payment message until button is clicked

        // Update the selections summary table and button visibility
        updateSelectionsTable(selectedItems, currentTotalPrice, shirtSelected, designPicked);
    }

    function totalPayment() {
        if (currentTotalPrice > 0) {
            paymentDisplay.innerHTML = `Please pay: RM ${currentTotalPrice.toFixed(2)}<br>Thank you for your purchase!`;
            paymentDisplay.style.color = '#27ae60';
        } else {
            paymentDisplay.textContent = "Please select items to proceed with payment.";
            paymentDisplay.style.color = '#e74c3c';
        }
        paymentDisplay.style.display = 'block';
    }

    function updateSelectionsTable(items, finalTotal, shirtSelected, designPicked) {
        let tableHTML = '<h3>Your Selections:</h3>';
        if (items.length === 0) {
            tableHTML += '<p>No items selected yet. Make your choices above!</p>';
            // Hide the button and payment display if nothing is selected
            if (proceedToPaymentButton) {
                proceedToPaymentButton.style.display = 'none';
            }
            if (paymentDisplay) {
                paymentDisplay.style.display = 'none';
            }
        } else {
            tableHTML += '<table border="1" style="width:100%; border-collapse: collapse; margin-top: 15px;">';
            tableHTML += '<thead><tr><th style="padding: 8px;">Type</th><th style="padding: 8px;">Description</th><th style="padding: 8px; text-align:right;">Price (RM)</th></tr></thead>';
            tableHTML += '<tbody>';

            items.forEach(item => {
                tableHTML += `<tr>`;
                tableHTML += `<td style="padding: 8px;">${item.type}</td>`;
                tableHTML += `<td style="padding: 8px;">${item.description}</td>`;
                tableHTML += `<td style="padding: 8px; text-align:right;">${item.price.toFixed(2)}</td>`;
                tableHTML += `</tr>`;
            });

            tableHTML += '</tbody>';
            tableHTML += '<tfoot>';
            tableHTML += `<tr><td colspan="2" style="text-align:right; font-weight:bold; padding: 8px;">Final Total:</td><td style="font-weight:bold; padding: 8px; text-align:right;">${finalTotal.toFixed(2)}</td></tr>`;
            tableHTML += '</tfoot>';
            tableHTML += '</table>';

            // Show/Hide "Proceed to Payment" button based on shirt AND design selection
            if (proceedToPaymentButton) {
                if (shirtSelected && designPicked) {
                    proceedToPaymentButton.style.display = 'block';
                } else {
                    proceedToPaymentButton.style.display = 'none';
                }
            }
        }
        userSelectionsSummary.innerHTML = tableHTML;

        // Re-append the button and payment display to ensure correct order within the summary section
        // (This assumes proceedToPaymentButton and paymentDisplay are children of userSelectionsSummary's parent)
        if (proceedToPaymentButton) {
            userSelectionsSummary.parentNode.appendChild(proceedToPaymentButton);
        }
        if (paymentDisplay) {
            userSelectionsSummary.parentNode.appendChild(paymentDisplay);
        }
    }

    // Event Listeners
    shirtRadios.forEach(radio => {
        radio.addEventListener('change', calculateAndDisplayTotal);
    });

    designSelect.addEventListener('change', calculateAndDisplayTotal);
    embroideryCheckbox.addEventListener('change', calculateAndDisplayTotal);
    logoCheckbox.addEventListener('change', function() {
        if (logoCheckbox.checked) {
            if (logoUploadInput) logoUploadInput.style.display = 'block';
        } else {
            if (logoUploadInput) logoUploadInput.style.display = 'none';
        }
        calculateAndDisplayTotal();
    });

    if (proceedToPaymentButton) {
        proceedToPaymentButton.addEventListener('click', totalPayment);
    }

    designPreviewImages.forEach(image => {
        image.addEventListener('mouseover', function() {
            const hoverColor = this.dataset.hoverColor || '#f0f8ff';
            document.body.style.backgroundColor = hoverColor;
        });

        image.addEventListener('mouseout', function() {
            document.body.style.backgroundColor = originalBodyBackgroundColor;
        });
    });

    shirtItems.forEach(item => {
        item.addEventListener('click', function() {
            const radio = this.querySelector('input[type="radio"]');
            if (radio && !radio.checked) {
                radio.checked = true;
                calculateAndDisplayTotal();
            }
        });
    });

    // Initial call to set up correct visibility and totals on page load
    calculateAndDisplayTotal();
});