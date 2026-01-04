document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const sidebarSteps = document.querySelectorAll('.steps-navigation .step');
    const formSteps = document.querySelectorAll('.form-step');
    const nextStepBtns = document.querySelectorAll('.next-step-btn');
    const goBackBtns = document.querySelectorAll('.go-back-btn');
    const confirmBtn = document.querySelector('.confirm-btn');

    // Step 1 elements
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const nameError = nameInput.nextElementSibling;
    const emailError = emailInput.nextElementSibling;
    const phoneError = phoneInput.nextElementSibling;

    // Step 2 elements
    const planCards = document.querySelectorAll('.plan-card');
    const billingPeriodToggle = document.getElementById('billing-period');
    const monthlyOption = document.querySelector('.billing-toggle .billing-option:first-child');
    const yearlyOption = document.querySelector('.billing-toggle .billing-option:last-child');
    const planPrices = {
        arcade: { monthly: 9, yearly: 90 },
        advanced: { monthly: 12, yearly: 120 },
        pro: { monthly: 15, yearly: 150 }
    };
    const planPriceElements = document.querySelectorAll('.plan-card .plan-details p');

    // Step 3 elements
    const addOnCards = document.querySelectorAll('.add-on-card');
    const addOnPrices = {
        'online-service': { monthly: 1, yearly: 10 },
        'larger-storage': { monthly: 2, yearly: 20 },
        'customizable-profile': { monthly: 2, yearly: 20 }
    };
    const addOnPriceElements = document.querySelectorAll('.add-on-card .add-on-price');

    // Step 4 elements (Summary)
    const summaryPlanName = document.querySelector('.summary-item .plan-name');
    const summaryPlanPrice = document.querySelector('.summary-item .item-price');
    const summaryAddOnsContainer = document.querySelector('.summary-add-ons');
    const totalLabel = document.querySelector('.total-section .total-label');
    const totalAmount = document.querySelector('.total-section .total-amount');
    const changePlanLink = document.querySelector('.change-plan-link');

    // --- Form State ---
    const formData = {
        currentStep: 1,
        name: '',
        email: '',
        phone: '',
        plan: {
            name: 'Arcade',
            price: 9,
            billing: 'monthly'
        },
        addOns: [],
        isYearly: false
    };

    // --- Functions ---

    function updateSidebar() {
        sidebarSteps.forEach(step => {
            step.classList.remove('active');
            if (parseInt(step.dataset.step) === formData.currentStep && formData.currentStep <= 4) { // Ensure sidebar only highlights up to step 4
                step.classList.add('active');
            }
        });
    }

    function showStep(stepNumber) {
        formSteps.forEach(step => { // Remove 'active' from all steps
            step.classList.remove('active');
        });
        document.getElementById(`step-${stepNumber}`).classList.add('active'); // Add 'active' to the current step
        formData.currentStep = stepNumber;
        updateSidebar();

        // Special handling for Step 4 (Summary)
        if (stepNumber === 4) {
            updateSummary();
        }
    }

    function validateStep1() {
        let isValid = true;
        nameInput.classList.remove('error');
        // Clear previous error states
        emailInput.classList.remove('error');
        phoneInput.classList.remove('error');
        [nameError, emailError, phoneError].forEach(el => el.style.display = 'none');

        // Name validation
        if (nameInput.value.trim() === '') {
            nameInput.classList.add('error');
            nameError.style.display = 'block';
            nameError.textContent = 'This field is required';
            isValid = false;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailInput.value.trim() === '') {
            emailInput.classList.add('error');
            emailError.style.display = 'block';
            emailError.textContent = 'This field is required';
            isValid = false;
        } else if (!emailRegex.test(emailInput.value.trim())) {
            emailInput.classList.add('error');
            emailError.style.display = 'block';
            emailError.textContent = 'Invalid email format';
        }

        // Phone validation (simple check for digits and length)
        const phoneRegex = /^\+?\d{10,15}$/; // Allows optional '+' and 10-15 digits
        if (phoneInput.value.trim() === '') {
            phoneInput.classList.add('error');
            phoneError.style.display = 'block';
            phoneError.textContent = 'This field is required';
            isValid = false;
        } else if (!phoneRegex.test(phoneInput.value.trim())) {
            phoneInput.classList.add('error');
            phoneError.style.display = 'block';
            phoneError.textContent = 'Invalid phone number';
        }

        if (isValid) {
            formData.name = nameInput.value.trim();
            formData.email = emailInput.value.trim();
            formData.phone = phoneInput.value.trim();
        }
        return isValid;
    }

    function updatePlanPrices() {
        const billingSuffix = formData.isYearly ? '/yr' : '/mo';
        planPriceElements.forEach(p => {
            const planCard = p.closest('.plan-card');
            const planValue = planCard.querySelector('input[name="plan"]').value;
            p.textContent = `$${planPrices[planValue][formData.isYearly ? 'yearly' : 'monthly']}${billingSuffix}`;
        });

        addOnPriceElements.forEach(span => {
            const addOnCard = span.closest('.add-on-card');
            const addOnValue = addOnCard.querySelector('input[name="add-on"]').value;
            span.textContent = `+$${addOnPrices[addOnValue][formData.isYearly ? 'yearly' : 'monthly']}${billingSuffix}`;
        });

        monthlyOption.classList.toggle('active', !formData.isYearly);
        yearlyOption.classList.toggle('active', formData.isYearly);
    }

    function updateSummary() {
        const billingSuffix = formData.isYearly ? 'Yearly' : 'Monthly';
        const priceSuffix = formData.isYearly ? '/yr' : '/mo';

        summaryPlanName.textContent = `${formData.plan.name} (${billingSuffix})`;
        summaryPlanPrice.textContent = `$${formData.plan.price}${priceSuffix}`;

        summaryAddOnsContainer.innerHTML = ''; // Clear previous add-ons
        let total = formData.plan.price;

        if (formData.addOns.length > 0) {
            formData.addOns.forEach(addOn => {
                const addOnDiv = document.createElement('div');
                addOnDiv.classList.add('add-on-summary-item');
                addOnDiv.innerHTML = `
                    <span>${addOn.name}</span>
                    <span>+$${addOn.price}${priceSuffix}</span>
                `;
                summaryAddOnsContainer.appendChild(addOnDiv);
                total += addOn.price;
            });
        } else {
            // Optionally display a message if no add-ons selected
            // summaryAddOnsContainer.innerHTML = '<p class="text-center">No add-ons selected</p>';
        }

        totalLabel.textContent = `Total (per ${formData.isYearly ? 'year' : 'month'})`;
        totalAmount.textContent = `$${total}${priceSuffix}`;
    }

    // --- Event Listeners ---

    // Next Step buttons
    nextStepBtns.forEach(button => {
        button.addEventListener('click', () => {
            // Temporarily comment out or remove this line to bypass validation for testing
            // if (formData.currentStep === 1 && !validateStep1()) {
            //     return; // Stop if Step 1 validation fails
            // }
            if (formData.currentStep < formSteps.length) {
                showStep(formData.currentStep + 1);
            }
        });
    });

    // Go Back buttons
    goBackBtns.forEach(button => {
        button.addEventListener('click', () => {
            if (formData.currentStep > 1) {
                showStep(formData.currentStep - 1);
            }
        });
    });

    // Plan selection (Step 2)
    planCards.forEach(card => {
        card.addEventListener('click', () => {
            const radio = card.querySelector('input[type="radio"]');
            radio.checked = true;
            const planName = radio.value;
            const planPrice = planPrices[planName][formData.isYearly ? 'yearly' : 'monthly'];
            formData.plan = { name: planName.charAt(0).toUpperCase() + planName.slice(1), price: planPrice, billing: formData.isYearly ? 'yearly' : 'monthly' };

            // Visually update active plan card
            planCards.forEach(pc => pc.classList.remove('active'));
            card.classList.add('active');
        });
    });

    // Initialize active plan card based on formData
    document.querySelector(`.plan-card input[value="${formData.plan.name.toLowerCase()}"]`).closest('.plan-card').classList.add('active');

    // Billing period toggle (Step 2)
    billingPeriodToggle.addEventListener('change', () => {
        formData.isYearly = billingPeriodToggle.checked;
        formData.plan.billing = formData.isYearly ? 'yearly' : 'monthly';

        // Update selected plan's price based on new billing period
        const selectedPlanRadio = document.querySelector('.plan-card input[name="plan"]:checked');
        if (selectedPlanRadio) {
            const planName = selectedPlanRadio.value;
            formData.plan.price = planPrices[planName][formData.isYearly ? 'yearly' : 'monthly'];
        }

        // Update add-ons prices based on new billing period
        formData.addOns.forEach(addOn => {
            addOn.price = addOnPrices[addOn.value][formData.isYearly ? 'yearly' : 'monthly'];
        });

        updatePlanPrices();
    });

    // Add-on selection (Step 3)
    addOnCards.forEach(card => {
        const checkbox = card.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => {
            const addOnValue = checkbox.value;
            const addOnName = card.querySelector('h3').textContent;
            const addOnPrice = addOnPrices[addOnValue][formData.isYearly ? 'yearly' : 'monthly'];

            if (checkbox.checked) {
                formData.addOns.push({ value: addOnValue, name: addOnName, price: addOnPrice });
                card.classList.add('active');
            } else {
                formData.addOns = formData.addOns.filter(item => item.value !== addOnValue);
                card.classList.remove('active');
            }
        });
    });

    // Change plan link (Step 4)
    changePlanLink.addEventListener('click', (e) => {
        e.preventDefault();
        showStep(2); // Go back to Step 2 to change plan
    });

    // Confirm button (Step 4)
    confirmBtn.addEventListener('click', () => {
        showStep(5); // Show the thank you message
        // In a real application, you would send formData to a server here
        console.log('Form Data Submitted:', formData);
    });

    // Initial setup
    showStep(1); // Start at Step 1
    updatePlanPrices(); // Set initial plan/add-on prices
});