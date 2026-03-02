// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    
    // Initialize users in localStorage if not exists
    if (!localStorage.getItem('users')) {
        const demoUsers = [
            {
                id: '1',
                firstName: 'John',
                lastName: 'Doe',
                username: 'john_doe',
                email: 'john@example.com',
                password: 'John123!',
                createdAt: new Date().toISOString()
            },
            {
                id: '2',
                firstName: 'Jane',
                lastName: 'Smith',
                username: 'jane_smith',
                email: 'jane@example.com',
                password: 'Jane123!',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('users', JSON.stringify(demoUsers));
    }

    // Check if user is logged in and update UI
    updateAuthUI();

    // ========== LOGIN FORM ==========
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('rememberMe')?.checked || false;
            
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                const userData = { 
                    id: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    username: user.username,
                    email: user.email
                };
                
                if (rememberMe) {
                    localStorage.setItem('currentUser', JSON.stringify(userData));
                } else {
                    sessionStorage.setItem('currentUser', JSON.stringify(userData));
                }
                
                showAlert('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                showAlert('Invalid email or password!', 'error');
            }
        });
    }

    // ========== REGISTER FORM ==========
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        // Password strength checker
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', checkPasswordStrength);
        }

        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const firstName = document.getElementById('firstName').value;
            const lastName = document.getElementById('lastName').value;
            const email = document.getElementById('email').value;
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const terms = document.getElementById('terms').checked;
            
            if (!terms) {
                showAlert('You must agree to the Terms of Service!', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showAlert('Passwords do not match!', 'error');
                return;
            }
            
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!passwordRegex.test(password)) {
                showAlert('Password does not meet requirements!', 'error');
                return;
            }
            
            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            if (users.some(u => u.email === email)) {
                showAlert('Email already registered!', 'error');
                return;
            }
            
            if (users.some(u => u.username === username)) {
                showAlert('Username already taken!', 'error');
                return;
            }
            
            const newUser = {
                id: Date.now().toString(),
                firstName,
                lastName,
                username,
                email,
                password,
                createdAt: new Date().toISOString()
            };
            
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            showAlert('Registration successful! Redirecting to login...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        });
    }

    // ========== RESET PASSWORD ==========
    let countdown;
    let timeLeft = 300;

    // Step 1: Request reset
    const resetRequestForm = document.getElementById('resetRequestForm');
    if (resetRequestForm) {
        resetRequestForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email);
            
            if (user) {
                showAlert(`Reset code sent to ${email}!`, 'success');
                document.getElementById('step1').style.display = 'none';
                document.getElementById('step2').style.display = 'block';
                startTimer();
            } else {
                showAlert('Email not found!', 'error');
            }
        });
    }

    // Step 2: Verify code
    const verifyCodeForm = document.getElementById('verifyCodeForm');
    if (verifyCodeForm) {
        verifyCodeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const code = document.getElementById('code').value;
            
            if (code.length === 6) {
                showAlert('Code verified!', 'success');
                document.getElementById('step2').style.display = 'none';
                document.getElementById('step3').style.display = 'block';
                clearInterval(countdown);
            } else {
                showAlert('Invalid code!', 'error');
            }
        });
    }

    // Step 3: New password
    const newPasswordForm = document.getElementById('newPasswordForm');
    if (newPasswordForm) {
        newPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const newPass = document.getElementById('newPassword').value;
            const confirmPass = document.getElementById('confirmNewPassword').value;
            
            if (newPass === confirmPass) {
                showAlert('Password reset successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                showAlert('Passwords do not match!', 'error');
            }
        });
    }

    // ========== MAIN PAGE BUTTONS ==========
    const exploreBtn = document.querySelector('.explore-btn');
    const createBtn = document.querySelector('.create-btn');
    const joinBtn = document.querySelector('.join-btn');
    
    if (exploreBtn) {
        exploreBtn.addEventListener('click', function() {
            if (checkAuth()) {
                alert('🚀 Exploring quizzes!');
            }
        });
    }
    
    if (createBtn) {
        createBtn.addEventListener('click', function() {
            if (checkAuth()) {
                alert('✨ Create your quiz!');
            }
        });
    }
    
    if (joinBtn) {
        joinBtn.addEventListener('click', function() {
            window.location.href = 'register.html';
        });
    }

    // ========== HELPER FUNCTIONS ==========

    // Check password strength
    function checkPasswordStrength() {
        const password = document.getElementById('password').value;
        
        const requirements = {
            lengthReq: password.length >= 8,
            uppercaseReq: /[A-Z]/.test(password),
            lowercaseReq: /[a-z]/.test(password),
            numberReq: /[0-9]/.test(password),
            specialReq: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };
        
        for (let [id, isValid] of Object.entries(requirements)) {
            const element = document.getElementById(id);
            if (element) {
                const icon = element.querySelector('i');
                if (isValid) {
                    element.classList.add('valid');
                    element.classList.remove('invalid');
                    icon.classList.remove('fa-circle');
                    icon.classList.add('fa-check-circle');
                } else {
                    element.classList.add('invalid');
                    element.classList.remove('valid');
                    icon.classList.remove('fa-check-circle');
                    icon.classList.add('fa-circle');
                }
            }
        }
        
        const allValid = Object.values(requirements).every(v => v);
        const registerBtn = document.getElementById('registerBtn');
        if (registerBtn) {
            registerBtn.disabled = !allValid;
        }
    }

    // Toggle password visibility
    window.togglePassword = function(fieldId) {
        const field = document.getElementById(fieldId);
        const icon = event.currentTarget;
        
        if (field.type === 'password') {
            field.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            field.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    };

    // Show alert message
    function showAlert(message, type) {
        const alertDiv = document.getElementById('alertMessage');
        if (alertDiv) {
            alertDiv.textContent = message;
            alertDiv.className = `alert alert-${type}`;
            alertDiv.style.display = 'block';
            
            setTimeout(() => {
                alertDiv.style.display = 'none';
            }, 3000);
        }
    }

    // Check if user is authenticated
    function checkAuth() {
        const user = JSON.parse(localStorage.getItem('currentUser')) || 
                    JSON.parse(sessionStorage.getItem('currentUser'));
        
        if (!user) {
            window.location.href = 'login.html';
            return false;
        }
        return user;
    }

    // Update UI based on auth status
    function updateAuthUI() {
        const user = JSON.parse(localStorage.getItem('currentUser')) || 
                    JSON.parse(sessionStorage.getItem('currentUser'));
        const userInfoBar = document.getElementById('userInfoBar');
        const authButtons = document.getElementById('authButtons');
        const welcomeUser = document.getElementById('welcomeUser');
        
        if (user && userInfoBar && authButtons && welcomeUser) {
            userInfoBar.style.display = 'flex';
            authButtons.style.display = 'none';
            welcomeUser.textContent = `Welcome, ${user.firstName || user.username}!`;
        }
    }

    // Logout function
    window.logout = function() {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    };

    // Timer function for reset
    function startTimer() {
        clearInterval(countdown);
        timeLeft = 300;
        updateTimerDisplay();
        
        countdown = setInterval(function() {
            timeLeft--;
            updateTimerDisplay();
            
            if (timeLeft <= 0) {
                clearInterval(countdown);
                document.getElementById('timer').textContent = 'Expired';
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        const timer = document.getElementById('timer');
        if (timer) {
            timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    window.resendCode = function() {
        startTimer();
        showAlert('New code sent!', 'success');
    };

    // Update footer year
    const copyright = document.querySelector('.copyright');
    if (copyright) {
        copyright.textContent = `© ${new Date().getFullYear()} QuizMaster. All rights reserved.`;
    }
});