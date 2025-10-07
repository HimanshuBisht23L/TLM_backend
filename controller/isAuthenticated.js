export const isAuthenticated = (req, res, next) => {
    try {
        return res.json({ success: true, message: "User is Authenticated" })
    } catch (error) {
        return res.json({ success: false, message: "User is not Authenticated" })
    }
}