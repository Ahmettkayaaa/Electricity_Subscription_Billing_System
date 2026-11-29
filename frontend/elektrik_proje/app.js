const API_BASE_URL = "http://localhost:8080/api";
let currentCustomer = null;

document.addEventListener("DOMContentLoaded", () => {
    const navAuthBtn = document.getElementById("navAuthBtn");
    const loginModal = document.getElementById("loginModal");
    const customerPanelModal = document.getElementById("customerPanelModal");

    // --- GLOBAL MODAL CLOSE ---
    document.querySelectorAll(".close-modal-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-close");
            if (targetId) document.getElementById(targetId).style.display = "none";
        });
    });

    window.addEventListener("click", (e) => {
        if (e.target.classList.contains("modal-overlay")) {
            e.target.style.display = "none";
        }
    });

   // --- TOP-RIGHT ACTION BUTTON ---
    navAuthBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (currentCustomer) {
            openCustomerPanel();
        } else {
            loginModal.style.display = "flex";
        }
    });

    // --- LOGIN / REGISTER TABS ---
    const tabLogin = document.getElementById("tabLogin");
    const tabRegister = document.getElementById("tabRegister");
    const loginSection = document.getElementById("loginSection");
    const registerSection = document.getElementById("registerSection");

    tabLogin.addEventListener("click", () => {
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
        loginSection.style.display = "block";
        registerSection.style.display = "none";
    });

    tabRegister.addEventListener("click", () => {
        tabRegister.classList.add("active");
        tabLogin.classList.remove("active");
        registerSection.style.display = "block";
        loginSection.style.display = "none";
    });

    // ---  CUSTOMER SIGN UP ---
    document.getElementById("registerForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullName = document.getElementById("regFullName").value.trim();
        const nationalId = document.getElementById("regTcNo").value.trim();
        const password = document.getElementById("regPassword").value.trim();

        try {
            const response = await fetch(`${API_BASE_URL}/customers`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fullName, nationalId, password })
            });

            if (response.ok) {
                const created = await response.json();
                alert(`Kayıt başarılı! Hoş geldiniz ${created.fullName}. Şimdi giriş yapabilirsiniz.`);
                document.getElementById("registerForm").reset();
                tabLogin.click();
                document.getElementById("tcNo").value = created.nationalId;
            } else {
                const err = await response.text();
                alert(err || "Kayıt işlemi başarısız!");
            }
        } catch (error) {
            alert("Sunucuya bağlanılamadı.");
        }
    });

// --- 2. CUSTOMER LOGIN ---
    document.getElementById("loginForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const tcNo = document.getElementById("tcNo").value.trim();
        const password = document.getElementById("password").value.trim();

        try {
            const response = await fetch(`${API_BASE_URL}/customers/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nationalId: tcNo, password: password })
            });

            if (response.ok) {
                currentCustomer = await response.json();
                loginModal.style.display = "none";
                navAuthBtn.textContent = `👤 ${currentCustomer.fullName}`;
                // Giriş yapan kullanıcının T.C. numarasını fatura sorgulama alanlarına otomatik doldur
                document.getElementById("sorguTcNo").value = currentCustomer.nationalId;
                document.getElementById("modalTcNoInput").value = currentCustomer.nationalId;
                alert(`Hoş geldiniz, ${currentCustomer.fullName}!`);
            } else {
                const errorMsg = await response.text();
                alert(errorMsg || "Hatalı T.C. Kimlik No veya şifre!");
            }
        } catch (error) {
            alert("Sunucuya bağlanılamadı. Spring Boot uygulamasının çalıştığından emin olun.");
        }
    });

    // ---  CUSTOMER DASHBOARD & PASSWORD UPDATE ---
    function openCustomerPanel() {
        document.getElementById("panelFullName").textContent = currentCustomer.fullName;
        document.getElementById("panelNationalId").textContent = currentCustomer.nationalId;
        document.getElementById("panelCustomerId").textContent = currentCustomer.id;
        customerPanelModal.style.display = "flex";
    }

    document.getElementById("changePasswordForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const oldPassword = document.getElementById("oldPassword").value.trim();
        const newPassword = document.getElementById("newPassword").value.trim();

        try {
            const response = await fetch(`${API_BASE_URL}/customers/${currentCustomer.id}/password`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ oldPassword, newPassword })
            });

            if (response.ok) {
                currentCustomer = await response.json();
                alert("Şifreniz başarıyla güncellendi!");
                document.getElementById("changePasswordForm").reset();
            } else {
                const err = await response.text();
                alert(err || "Şifre güncellenemedi!");
            }
        } catch (error) {
            alert("Sunucu hatası oluştu.");
        }
    });

    document.getElementById("logoutBtn").addEventListener("click", () => {
        currentCustomer = null;
        navAuthBtn.textContent = "Giriş Yap / Kayıt Ol";
        document.getElementById("sorguTcNo").value = "";
        document.getElementById("modalTcNoInput").value = "";
        customerPanelModal.style.display = "none";
        alert("Güvenli çıkış yapıldı.");
    });

    
    const aboneNoInput = document.getElementById("aboneNo");
    const sorguTcNoInput = document.getElementById("sorguTcNo");

    document.querySelector(".hero-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const subscriberNo = aboneNoInput.value.trim().toUpperCase();
        const nationalId = sorguTcNoInput.value.trim();

        if (!subscriberNo || nationalId.length !== 11) {
            return alert("Lütfen geçerli bir Abone No ve 11 haneli T.C. Kimlik No giriniz.");
        }

        document.getElementById("modalSubNoInput").value = subscriberNo;
        document.getElementById("modalTcNoInput").value = nationalId;
        await fetchAndDisplayInvoices(subscriberNo, nationalId);
    });

    // --- FOUR QUICK ACTION CARD BUTTONS ---
    // Card 1: Pay Bill
    document.getElementById("btnCardPay").addEventListener("click", async () => {
        const subNo = aboneNoInput.value.trim().toUpperCase();
        const tcNo = sorguTcNoInput.value.trim() || (currentCustomer ? currentCustomer.nationalId : "");

        document.getElementById("modalSubNoInput").value = subNo;
        document.getElementById("modalTcNoInput").value = tcNo;

        if (subNo && tcNo.length === 11) {
            await fetchAndDisplayInvoices(subNo, tcNo);
        } else {
            document.getElementById("invoiceSubscriberInfo").textContent = "Faturalarınızı görüntülemek için Abone No ve T.C. Kimlik No giriniz.";
            document.getElementById("invoiceListContainer").innerHTML = "";
            document.getElementById("invoiceModal").style.display = "flex";
        }
    });

    // Inquiry Form
    document.getElementById("modalInvoiceSearchForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const subNo = document.getElementById("modalSubNoInput").value.trim().toUpperCase();
        const tcNo = document.getElementById("modalTcNoInput").value.trim();

        if (subNo && tcNo.length === 11) {
            aboneNoInput.value = subNo;
            sorguTcNoInput.value = tcNo;
            await fetchAndDisplayInvoices(subNo, tcNo);
        } else {
            alert("Lütfen geçerli Abone No ve 11 haneli T.C. Kimlik No giriniz.");
        }
    });

    // Card 2: Electricity Consumption Support
    document.getElementById("btnCardSupport").addEventListener("click", () => {
        if (currentCustomer) {
            document.getElementById("supFullName").value = currentCustomer.fullName;
            document.getElementById("supTcNo").value = currentCustomer.nationalId;
        }
        document.getElementById("supportModal").style.display = "flex";
    });

    document.getElementById("supportForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            fullName: document.getElementById("supFullName").value.trim(),
            nationalId: document.getElementById("supTcNo").value.trim(),
            householdSize: parseInt(document.getElementById("supHousehold").value, 10)
        };

        try {
            const response = await fetch(`${API_BASE_URL}/services/support`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const saved = await response.json();
                alert(`Elektrik Tüketim Desteği başvurunuz alındı!\nBaşvuru Takip No: #DST-${saved.id}\nDurum: ${saved.status}`);
                document.getElementById("supportForm").reset();
                document.getElementById("supportModal").style.display = "none";
            } else {
                alert("Başvuru kaydedilemedi.");
            }
        } catch (error) {
            alert("Sunucuya bağlanılamadı.");
        }
    });

    // Card 3: Instant Outage Report
    document.getElementById("btnCardFault").addEventListener("click", () => {
        document.getElementById("faultModal").style.display = "flex";
    });

    document.getElementById("faultForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            subscriberNumber: document.getElementById("faultSubNo").value.trim().toUpperCase(),
            address: document.getElementById("faultAddress").value.trim(),
            description: document.getElementById("faultDesc").value
        };

        try {
            const response = await fetch(`${API_BASE_URL}/services/fault`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const saved = await response.json();
                alert(`Arıza kaydınız oluşturuldu!\nArıza Takip Kodu: #ARZ-${saved.id}\nDurum: ${saved.status}`);
                document.getElementById("faultForm").reset();
                document.getElementById("faultModal").style.display = "none";
            } else {
                alert("Arıza bildirimi gönderilemedi.");
            }
        } catch (error) {
            alert("Sunucuya bağlanılamadı.");
        }
    });

    // Card 4: Tariff and Bill Calculator
    document.getElementById("btnCardCalc").addEventListener("click", () => {
        document.getElementById("calcResultBox").style.display = "none";
        document.getElementById("calcModal").style.display = "flex";
    });

    document.getElementById("calcForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const unitPrice = parseFloat(document.getElementById("calcTariff").value);
        const kwh = parseFloat(document.getElementById("calcKwh").value);

        const energyCost = unitPrice * kwh;
        const taxAndFees = energyCost * 0.20;
        const total = energyCost + taxAndFees;

        const resultBox = document.getElementById("calcResultBox");
        resultBox.style.display = "block";
        resultBox.innerHTML = `
            <div style="font-size: 0.9rem; color: #475569;">Tahmini Aylık Fatura Tutarınız</div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #0284c7; margin: 6px 0;">${total.toFixed(2)} TL</div>
            <div style="font-size: 0.8rem; color: #64748b;">Enerji Bedeli: ${energyCost.toFixed(2)} TL</div>
        `;
    });
});

// --- SECURE INVOICE INQUIRY AND PAYMENT FUNCTIONS ---
async function fetchAndDisplayInvoices(subscriberNo, nationalId) {
    const invoiceModal = document.getElementById("invoiceModal");
    const container = document.getElementById("invoiceListContainer");
    const infoText = document.getElementById("invoiceSubscriberInfo");

    container.innerHTML = `<p class="invoice-status-msg">Kimlik ve abone bilgileri doğrulanıyor...</p>`;
    invoiceModal.style.display = "flex";

    try {
        const url = `${API_BASE_URL}/invoices/verify?subscriberNo=${encodeURIComponent(subscriberNo)}&nationalId=${encodeURIComponent(nationalId)}`;
        const response = await fetch(url);

        if (!response.ok) {
            const errMsg = await response.text();
            infoText.textContent = "Doğrulama Başarısız";
            container.innerHTML = `<p class="invoice-status-msg" style="color:#dc2626; font-weight:600;">${errMsg}</p>`;
            return;
        }

        const invoices = await response.json();
        infoText.textContent = `Abone: ${invoices[0].subscriberName} (${subscriberNo})`;
        container.innerHTML = "";

        invoices.forEach((inv) => {
            const isPaid = inv.paid || inv.isPaid;
            const card = document.createElement("div");
            card.className = `invoice-item-card ${isPaid ? "paid" : "unpaid"}`;

            card.innerHTML = `
                <div>
                    <div class="invoice-amount">${inv.amount.toFixed(2)} TL</div>
                    <div class="invoice-meta">Tüketim: ${inv.consumptionKwh} kWh • Son Ödeme: ${inv.dueDate}</div>
                </div>
                <div>
                    ${
                        isPaid
                            ? `<span class="badge-paid">Ödendi</span>`
                            : `<button class="btn-pay-invoice" onclick="payInvoice(${inv.id}, '${subscriberNo}', '${nationalId}')">Faturayı Öde</button>`
                    }
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        container.innerHTML = `<p class="invoice-status-msg" style="color:#dc2626;">Backend sunucusuna ulaşılamadı! Spring Boot uygulamasının açık olduğundan emin olun.</p>`;
    }
}

async function payInvoice(invoiceId, subscriberNo, nationalId) {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/pay`, {
            method: "PUT"
        });

        if (response.ok) {
            alert("Fatura ödemeniz başarıyla gerçekleşti!");
            await fetchAndDisplayInvoices(subscriberNo, nationalId);
        } else {
            alert("Ödeme işlemi başarısız oldu.");
        }
    } catch (error) {
        alert("Sunucu hatası nedeniyle ödeme yapılamadı.");
    }
}