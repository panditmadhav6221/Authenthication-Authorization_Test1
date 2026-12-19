// Auth controllers. Complete each TODO using the supplied model and helpers.

const User = require("../config/userModel");
const userView = require("../views/userView");
const { hashPassword, verifyPassword } = require("../fixed/password");
const { signToken } = require("../fixed/token");

// POST /api/auth/register
async function register(req, res, next) {
    try {
        const { name, email, password } = req.body || {};
        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        const cleanPassword = typeof password === "string" ? password : "";
        // TODO: normalize and validate name, email, and password; return 422 on invalid input.
        if (!cleanName || !cleanEmail || !cleanPassword) { return res.status(422).json({ error: "Invalid input" }); }
        // TODO: check User.findByEmail(email); return 409 for an existing account.
        const existing = await User.findByEmail(cleanEmail);
        if (existing) {
            return res.status(409).json({ error: "Email already registered" });
        }
        // TODO: create a user with hashPassword(password) and role "user".
        const passwordHash = await hashPassword(cleanPassword);
        // TODO: return 201 with { user: userView.presentUser(user) }.
        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            passwordHash,
            role: "user",
        });
        return res.status(201).json({ user: userView.presentUser(user) });
    } catch (err) {
        next(err);
    }
}

// POST /api/auth/login
async function login(req, res, next) {
    try {
        const { email, password } = req.body || {};
        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        const cleanPassword = typeof password === "string" ? password : "";
        if (!cleanEmail || !cleanPassword) {
            return res.status(422).json({ error: "Invalid input" });
        }
        // TODO: validate credentials, find the user, and check verifyPassword.
        const cleanuser = await User.findByEmail(cleanEmail);
        // TODO: return 401 for either unknown email or wrong password.
        if (!user || !(await verifyPassword(cleanPassword, user.password_hash))) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const user = await User.create({ name: cleanName, email: cleanEmail, passwordHash, role: "user", });
        // TODO: return 200 with { token: signToken(user), user: userView.presentUser(user) }.
        const token = signToken(user);
        return res.status(200).json({ token, user: userView.presentUser(user) });

    } catch (err) {
        next(err);
    }
}

// GET /api/auth/me  (authenticate middleware runs first)
async function me(req, res, next) {
    try {
        // TODO: return 200 with the public view of req.user.
        return res.status(200).json({ user: userView.presentUser(req.user) });
    } catch (err) {
        next(err);
    }
}

module.exports = { register, login, me };