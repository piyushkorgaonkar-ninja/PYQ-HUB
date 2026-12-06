z


document.addEventListener("DOMContentLoaded", function () {

    const supabase = window.supabaseClient;

    if (!supabase) {
        console.error("Supabase client not found. Check supabase.js.");
        return;
    }

    // Student Registration
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const name = document.getElementById("fullName").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (password !== confirmPassword) {
                alert("Passwords do not match!");
                return;
            }

            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: name
                    },
                    emailRedirectTo: window.location.origin + "/login.html"
                }
            });

            if (error) {
                alert(error.message);
                return;
            }

            if (data.session) {
                alert("Registration successful!");
                window.location.href = "dashboard.html";
            } else {
                alert("Registration successful! Please check your email to verify your account.");
                window.location.href = "login.html";
            }
        });
    }

    // Student Login
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            const { error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                alert(error.message);
                return;
            }

            alert("Login successful!");
            window.location.href = "dashboard.html";
        });
    }

    // Protect Student Dashboard

    // Student Logout
    const logoutButton = document.getElementById("logoutBtn");

    if (logoutButton) {
        logoutButton.addEventListener("click", async function (event) {
            event.preventDefault();

            const { error } = await supabase.auth.signOut();

            if (error) {
                alert(error.message);
                return;
            }

            alert("You have been logged out successfully!");
            window.location.href = "login.html";
        });
    }


    // Study Material Request - Save to Supabase

    const requestForm = document.getElementById("requestForm");

    if (requestForm) {
        requestForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const submitButton = requestForm.querySelector(
                'button[type="submit"]'
            );

            const name = requestForm.elements["Name"].value.trim();
            const email = requestForm.elements["Email"].value.trim();
            const subject = requestForm.elements["Subject"].value.trim();
            const message = requestForm.elements["Message"].value.trim();

            if (!name || !email || !subject) {
                alert("Please fill all required fields.");
                return;
            }

            if (submitButton) submitButton.disabled = true;

            try {
                const { error } = await supabase
                    .from("requests")
                    .insert([{
                        name: name,
                        email: email,
                        subject: subject,
                        message: message || null
                    }]);

                if (error) throw error;

                alert("Your request has been submitted successfully!");

                requestForm.reset();

            } catch (error) {
                console.error("Request submission error:", error);
                alert("Request submission failed: " + error.message);

            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // PYQ HUB - One Click PDF Download for all Supabase PDFs

// PYQ HUB - Public PDF Downloads

const pdfLinks = document.querySelectorAll(
    'a[href*="/storage/v1/object/sign/"], a[href*="/storage/v1/object/public/"]'
);

pdfLinks.forEach(function (link) {

    link.addEventListener("click", function (event) {

        event.preventDefault();

        try {
            const url = new URL(link.href);
            const parts = url.pathname.split("/");

            const objectIndex = parts.indexOf("object");
            const accessType = parts[objectIndex + 1];

            if (
                objectIndex === -1 ||
                !["sign", "public"].includes(accessType)
            ) {
                throw new Error("Invalid PDF link.");
            }

            const bucketName = decodeURIComponent(parts[objectIndex + 2]);

            const filePath = parts
                .slice(objectIndex + 3)
                .map(part => decodeURIComponent(part))
                .join("/");

            const { data } = supabase.storage
                .from(bucketName)
                .getPublicUrl(filePath);

            const downloadUrl = new URL(data.publicUrl);
            downloadUrl.searchParams.set("download", "1");

            window.location.href = downloadUrl.toString();

        } catch (error) {
            alert("PDF download failed: " + error.message);
            console.error(error);
        }

    });

});
    
    
