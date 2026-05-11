// Script to reset password for a specific user
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const resetUserPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB");

        const email = "sunimon123@gmail.com";
        const newPassword = "24102003";

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update the user's password directly
        const result = await mongoose.connection.db.collection("users").updateOne(
            { email: email.toLowerCase() },
            {
                $set: { password: hashedPassword },
                $unset: { resetPasswordToken: "", resetPasswordExpire: "" }
            }
        );

        if (result.matchedCount === 0) {
            console.log("❌ User not found with email:", email);
        } else {
            console.log("✅ Password reset successfully for:", email);
            console.log("   New password:", newPassword);
        }

        await mongoose.disconnect();
        console.log("✅ Disconnected from MongoDB");
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
};

resetUserPassword();
