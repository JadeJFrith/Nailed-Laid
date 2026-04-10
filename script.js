document.addEventListener("DOMContentLoaded", () => {
    const TAX_RATE = 0.15;
    const DISCOUNT_RATE = 0.1;
    const SHIPPING_FEE = 10;

    function getCart() {
        return JSON.parse(localStorage.getItem("cart")) || [];
    }

    function saveCart(cart) {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    function updateCartCount() {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        const cartCountElements = document.querySelectorAll("#cart-count");
        cartCountElements.forEach((element) => {
            element.textContent = totalItems;
        });
    }

    function calculateCartTotals(cart) {
        const subtotal = cart.reduce((sum, item) => {
            return sum + ((item.price || 0) * (item.quantity || 1));
        }, 0);

        const discount = subtotal > 100 ? subtotal * DISCOUNT_RATE : 0;
        const taxedAmount = subtotal - discount;
        const tax = taxedAmount * TAX_RATE;
        const shipping = cart.length > 0 ? SHIPPING_FEE : 0;
        const total = taxedAmount + tax + shipping;

        return {
            subtotal,
            discount,
            tax,
            shipping,
            total
        };
    }

    function addToCart(item) {
        const cart = getCart();
        const existingItem = cart.find((cartItem) =>
            cartItem.name === item.name && (cartItem.size || "") === (item.size || "")
        );

        if (existingItem) {
            existingItem.quantity = (existingItem.quantity || 1) + 1;
        } else {
            cart.push({
                name: item.name,
                price: item.price,
                img: item.img || "",
                size: item.size || "",
                quantity: 1
            });
        }

        saveCart(cart);
        updateCartCount();
        alert(`${item.name} added to cart!`);
    }

    function setupAddToCartButtons() {
        const addButtons = document.querySelectorAll(".add-to-cart");

        addButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const article = button.closest(".shop-article, .card");

                if (article && article.classList.contains("shop-article")) {
                    const name = article.querySelector("h4, h5")?.textContent.trim() || "Product";
                    const priceText = article.querySelector(".price")?.textContent || "Price: $0";
                    const price = parseFloat(priceText.replace("Price: $", ""));
                    const img = article.querySelector("img")?.src || "";
                    const sizeSelect = article.querySelector(".product-size");
                    const size = sizeSelect ? sizeSelect.value : "";

                    addToCart({
                        name,
                        price,
                        img,
                        size
                    });
                } else if (article && article.classList.contains("card")) {
                    addToCart({
                        name: button.dataset.name,
                        price: parseFloat(button.dataset.price),
                        img: button.dataset.img,
                        size: button.dataset.size || ""
                    });
                }
            });
        });
    }

    function setupShopFilters() {
        const btnHair = document.getElementById("btn-hair");
        const btnNail = document.getElementById("btn-nail");
        const btnAll = document.getElementById("btn-all");
        const hairSection = document.getElementById("hair");
        const nailSection = document.getElementById("nail");

        if (!btnHair || !btnNail || !btnAll || !hairSection || !nailSection) {
            return;
        }

        hairSection.style.display = "flex";
        nailSection.style.display = "flex";

        btnHair.addEventListener("click", () => {
            hairSection.style.display = "flex";
            nailSection.style.display = "none";
        });

        btnNail.addEventListener("click", () => {
            hairSection.style.display = "none";
            nailSection.style.display = "flex";
        });

        btnAll.addEventListener("click", () => {
            hairSection.style.display = "flex";
            nailSection.style.display = "flex";
        });
    }

    function renderCartPage() {
        const cartContainer = document.querySelector(".cart-container");
        if (!cartContainer) {
            return;
        }

        const cart = getCart();
        cartContainer.innerHTML = "";

        if (cart.length === 0) {
            cartContainer.innerHTML = "<p>Your cart is empty.</p>";
            return;
        }

        cart.forEach((item, index) => {
            const itemSubtotal = (item.price || 0) * (item.quantity || 1);

            const cartItem = document.createElement("div");
            cartItem.classList.add("cart-item");
            cartItem.innerHTML = `
                <img src="${item.img || "https://via.placeholder.com/150"}" alt="${item.name}" class="cart-img">
                <div class="cart-details">
                    <h3>${item.name}</h3>
                    <p>Price: $${(item.price || 0).toFixed(2)}</p>
                    <p>Quantity: <input type="number" min="1" value="${item.quantity || 1}" data-index="${index}" class="cart-quantity"></p>
                    ${item.size ? `<p>Size/Length: ${item.size}</p>` : ""}
                    <p>Sub-total: $${itemSubtotal.toFixed(2)}</p>
                    <button class="remove-btn" data-index="${index}" type="button">Remove</button>
                </div>
            `;
            cartContainer.appendChild(cartItem);
        });

        const totals = calculateCartTotals(cart);

        const summary = document.createElement("div");
        summary.classList.add("cart-summary");
        summary.innerHTML = `
            <p>Subtotal: $${totals.subtotal.toFixed(2)}</p>
            <p>Discount: $${totals.discount.toFixed(2)}</p>
            <p>Tax: $${totals.tax.toFixed(2)}</p>
            <p>Total: $${totals.total.toFixed(2)}</p>
            <button id="clear-cart-btn" type="button">Clear Cart</button>
            <a href="checkout.html" class="checkout-btn">Proceed to Checkout</a>
        `;
        cartContainer.appendChild(summary);

        cartContainer.addEventListener("input", (event) => {
            if (!event.target.classList.contains("cart-quantity")) {
                return;
            }

            const updatedCart = getCart();
            const index = parseInt(event.target.dataset.index, 10);
            let quantity = parseInt(event.target.value, 10);

            if (quantity < 1 || isNaN(quantity)) {
                quantity = 1;
            }

            updatedCart[index].quantity = quantity;
            saveCart(updatedCart);
            updateCartCount();
            renderCartPage();
        });

        cartContainer.addEventListener("click", (event) => {
            if (event.target.classList.contains("remove-btn")) {
                const updatedCart = getCart();
                const index = parseInt(event.target.dataset.index, 10);
                updatedCart.splice(index, 1);
                saveCart(updatedCart);
                updateCartCount();
                renderCartPage();
            }

            if (event.target.id === "clear-cart-btn") {
                localStorage.removeItem("cart");
                updateCartCount();
                renderCartPage();
            }
        });
    }

    function renderCheckoutPage() {
        const checkoutItems = document.getElementById("checkout-items");
        if (!checkoutItems) {
            return;
        }

        const cart = getCart();
        const subtotalEl = document.getElementById("checkout-subtotal");
        const discountEl = document.getElementById("checkout-discount");
        const taxEl = document.getElementById("checkout-tax");
        const shippingEl = document.getElementById("checkout-shipping");
        const totalEl = document.getElementById("checkout-total");
        const form = document.getElementById("checkout-form");
        const cancelBtn = document.getElementById("cancel-btn");
        const checkoutBtn = document.getElementById("checkout-btn");
        const closeBtn = document.getElementById("close-btn");

        if (cart.length === 0) {
            checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
        } else {
            checkoutItems.innerHTML = "";
            cart.forEach((item) => {
                const itemLine = document.createElement("p");
                itemLine.textContent = `${item.name} x${item.quantity || 1} - $${((item.price || 0) * (item.quantity || 1)).toFixed(2)}`;
                checkoutItems.appendChild(itemLine);
            });
        }

        const totals = calculateCartTotals(cart);
        subtotalEl.textContent = `$${totals.subtotal.toFixed(2)}`;
        discountEl.textContent = `$${totals.discount.toFixed(2)}`;
        taxEl.textContent = `$${totals.tax.toFixed(2)}`;
        shippingEl.textContent = `$${totals.shipping.toFixed(2)}`;
        totalEl.textContent = `$${totals.total.toFixed(2)}`;

        if (form) {
            form.addEventListener("submit", (event) => {
                event.preventDefault();

                if (cart.length === 0) {
                    alert("Your cart is empty.");
                    return;
                }

                const order = {
                    date: new Date().toLocaleDateString(),
                    customerName: document.getElementById("full-name")?.value || "",
                    email: document.getElementById("email")?.value || "",
                    address: `${document.getElementById("address")?.value || ""}, ${document.getElementById("city")?.value || ""}, ${document.getElementById("state")?.value || ""}, ${document.getElementById("zip")?.value || ""}, ${document.getElementById("country")?.value || ""}`,
                    amountPaid: document.getElementById("amount-paid")?.value || "",
                    items: cart,
                    totals
                };

                localStorage.setItem("lastOrder", JSON.stringify(order));
                localStorage.removeItem("cart");
                updateCartCount();
                window.location.href = "invoice.html";
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener("click", () => {
                window.location.href = "cart.html";
            });
        }

        if (checkoutBtn) {
            checkoutBtn.addEventListener("click", () => {
                alert("Please click Confirm to complete your order.");
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener("click", () => {
                window.location.href = "index.html";
            });
        }
    }

    function renderInvoicePage() {
        const invoiceItems = document.getElementById("invoice-items");
        if (!invoiceItems) {
            return;
        }

        const order = JSON.parse(localStorage.getItem("lastOrder"));

        if (!order) {
            invoiceItems.innerHTML = "<p>No invoice data found.</p>";
            return;
        }

        document.getElementById("invoice-date").textContent = order.date || "--";
        document.getElementById("invoice-name").textContent = order.customerName || "--";
        document.getElementById("invoice-email").textContent = order.email || "--";
        document.getElementById("invoice-address").textContent = order.address || "--";

        invoiceItems.innerHTML = "";
        order.items.forEach((item) => {
            const row = document.createElement("div");
            row.classList.add("invoice-item");
            row.innerHTML = `
                <span>${item.name} ${item.size ? `(${item.size})` : ""} x${item.quantity || 1}</span>
                <span>$${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
            `;
            invoiceItems.appendChild(row);
        });

        document.getElementById("invoice-subtotal").textContent = `$${order.totals.subtotal.toFixed(2)}`;
        document.getElementById("invoice-discount").textContent = `$${order.totals.discount.toFixed(2)}`;
        document.getElementById("invoice-tax").textContent = `$${order.totals.tax.toFixed(2)}`;
        document.getElementById("invoice-shipping").textContent = `$${order.totals.shipping.toFixed(2)}`;
        document.getElementById("invoice-total").textContent = `$${order.totals.total.toFixed(2)}`;
    }

    function setupRegisterForm() {
        const registerForm = document.getElementById("register-form");
        if (!registerForm) {
            return;
        }

        registerForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const password = document.getElementById("register-password")?.value;
            const confirmPassword = document.getElementById("confirm-password")?.value;

            if (password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }

            const user = {
                fullName: document.getElementById("full-name")?.value || "",
                dob: document.getElementById("dob")?.value || "",
                email: document.getElementById("register-email")?.value || "",
                username: document.getElementById("username")?.value || "",
                password: password || ""
            };

            localStorage.setItem("registeredUser", JSON.stringify(user));
            alert("Registration successful!");
            window.location.href = "login.html";
        });
    }

    function setupLoginForm() {
        const loginForm = document.getElementById("login-form");
        if (!loginForm) {
            return;
        }

        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const savedUser = JSON.parse(localStorage.getItem("registeredUser"));
            const email = document.getElementById("login-email")?.value || "";
            const password = document.getElementById("login-password")?.value || "";

            if (!savedUser) {
                alert("No registered user found. Please register first.");
                return;
            }

            if (savedUser.email === email && savedUser.password === password) {
                alert("Login successful!");
                window.location.href = "index.html";
            } else {
                alert("Invalid email or password.");
            }
        });
    }

    function setupBookingForm() {
        const bookingForm = document.getElementById("booking-form");
        if (!bookingForm) {
            return;
        }

        bookingForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const booking = {
                name: document.getElementById("booking-name")?.value || "",
                email: document.getElementById("booking-email")?.value || "",
                phone: document.getElementById("booking-phone")?.value || "",
                hairService: document.getElementById("hair-service")?.value || "",
                nailService: document.getElementById("nail-service")?.value || "",
                date: document.getElementById("appointment-date")?.value || "",
                time: document.getElementById("appointment-time")?.value || "",
                notes: document.getElementById("booking-notes")?.value || ""
            };

            localStorage.setItem("latestBooking", JSON.stringify(booking));
            alert("Appointment booked successfully!");
            bookingForm.reset();
        });
    }

    updateCartCount();
    setupAddToCartButtons();
    setupShopFilters();
    renderCartPage();
    renderCheckoutPage();
    renderInvoicePage();
    setupRegisterForm();
    setupLoginForm();
    setupBookingForm();
});

