import jwt from "jsonwebtoken";


// TEMP admin
const admin = {
  id: "admin_001",
  email: "admin@gmail.com",
  password: "admin12",
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (email === admin.email && password === admin.password) {
      const token = jwt.sign(
        {
          id: admin.id,
          email: admin.email,
          role: "admin",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );


      return res.status(200).json({
        success: true,
        message: "Login Successful",
        token,
        admin: {
          id: admin.id,
          email: admin.email,
        },
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
