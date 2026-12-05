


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
    if (window.location.pathname.endsWith("dashboard.html")) {
        checkStudentLogin();
    }

    async function checkStudentLogin() {
        const { data, error } = await supabase.auth.getUser();

        if (error || !data.user) {
            alert("Please login first!");
            window.location.replace("login.html");
            return;
        }

        const studentEmail = document.getElementById("studentEmail");

        if (studentEmail) {
            studentEmail.textContent =
                data.user.user_metadata.full_name || data.user.email;
        }
    }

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

    const pdfLinks = document.querySelectorAll(
        'a[href*="/storage/v1/object/sign/"]'
    );

    pdfLinks.forEach(function (link) {

        link.addEventListener("click", async function (event) {

            event.preventDefault();

            try {
                const url = new URL(link.href);

                const parts = url.pathname.split("/");
                const signIndex = parts.indexOf("sign");

                if (signIndex === -1 || !parts[signIndex + 1]) {
                    throw new Error("Invalid PDF link.");
                }

                const bucketName = decodeURIComponent(parts[signIndex + 1]);

                const filePath = parts
                    .slice(signIndex + 2)
                    .map(part => decodeURIComponent(part))
                    .join("/");

                const { data, error } = await supabase.storage
                    .from(bucketName)
                    .createSignedUrl(filePath, 60, {
                        download: true
                    });

                if (error) {
                    throw error;
                }

                window.location.href = data.signedUrl;

            } catch (error) {
                alert("PDF download failed: " + error.message);
                console.error(error);
            }

        });

    });

});
