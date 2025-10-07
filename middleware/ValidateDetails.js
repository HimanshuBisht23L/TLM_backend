export const ValidateLoginDetails = (req, res, next) => {
    const { email, password } = req.body;
    if (!email  || !password ) {
        return res.json({ success: false, message: "All fields are required" });
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.json({ success: false, message: "Invalid email format" });
    }
    
    if (password.length < 6) {
        return res.json({ success: false, message: "Password must be at least 6 characters long" });
    }
    next();
};

export const ValidateRegisterDetails = (req, res, next) => {
    const { name, email, phone, password, role } = req.body;      
    if (!name || !email || !phone || !password || !role) {
        return res.json({ success: false, message: "All fields are required" });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.json({ success: false, message: "Invalid email format" });
    }
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
        return res.json({ success: false, message: "Invalid phone number format" });
    }
    if (password.length < 6) {
        return res.json({ success: false, message: "Password must be at least 6 characters long" });
    }
    next();
};

