const User = require("../models/User.js")
const jwt = require("jsonwebtoken");

// Generates JWT token
const generateToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: "1h"})
}

// Register User
exports.registerUser = async (req, res) => {
    const { fullName, email, password, profileImageUrl } = req.body;

    if ( !fullName || !email || !password ) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const existingUser = await User.findOne({email});
        if (existingUser) {return res.status(400).json({message: "email already in use"})}

        const user = await User.create({
            fullName,
            email,
            password,
            profileImageUrl
        });

        res.status(200).json({
            id: user._id,
            user,
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({message: "error registering user", error: err.message})
    }
}

// Login User
exports.loginUser = async (req, res) => {
    const {email, password} = req.body;

    if (!email || !password) {
        return res.status(400).json({message: "All fields are required"})
    }

    try {
        const user = await User.findOne({email});
        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({message: "Invalid credentials"})
        }

        res.status(200).json({
            id: user._id,
            user,
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({message: "error login user", error: err.message})
    }
}

// Get User Info
exports.getUserInfo = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {return res.status(400).json({message: "User not found"})}

        res.status(200).json({user})
    } catch (err) {
        res.status(500).json({message: "error getting user", error: err.message})
    }
}

// Update User Profile
exports.updateUserProfile = async (req, res) => {
    const { fullName, email, profileImageUrl, oldPassword, newPassword } = req.body;

    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        // Ažuriraj obična polja
        if (fullName) user.fullName = fullName;
        if (email) user.email = email;
        if (profileImageUrl !== undefined) user.profileImageUrl = profileImageUrl;

        // Ako želi da promeni lozinku
        if (newPassword) {
            if (!oldPassword) {
                return res.status(400).json({ message: "Please provide your current password" });
            }
            const isMatch = await user.comparePassword(oldPassword);
            if (!isMatch) {
                return res.status(400).json({ message: "Current password is incorrect" });
            }
            user.password = newPassword; // pre('save') će je automatski heširati
        }

        await user.save();

        res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                profileImageUrl: user.profileImageUrl,
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Error updating profile", error: err.message });
    }
};