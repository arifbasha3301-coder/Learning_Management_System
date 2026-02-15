import { Router } from "express"
import { getOrganizationSettings, updateOrganizationProfile, updateBranding, updateTheme, updatePolicies, uploadLogo, uploadFavicon, getPublicOrganizationInfo } from "../controller/organizationController.js"
import { authorizedRole, isLoggedIn } from "../middleware/authMiddleware.js"
import upload from "../middleware/multer.js"

const router = Router()

// Public routes
router.get("/public", getPublicOrganizationInfo)

// Admin routes (SUPER_ADMIN, ADMIN)
router.get("/", isLoggedIn, authorizedRole("SUPER_ADMIN", "ADMIN"), getOrganizationSettings)
router.put("/profile", isLoggedIn, authorizedRole("SUPER_ADMIN", "ADMIN"), updateOrganizationProfile)
router.put("/branding", isLoggedIn, authorizedRole("SUPER_ADMIN", "ADMIN"), updateBranding)
router.put("/theme", isLoggedIn, authorizedRole("SUPER_ADMIN", "ADMIN"), updateTheme)
router.put("/policies", isLoggedIn, authorizedRole("SUPER_ADMIN", "ADMIN"), updatePolicies)
router.post("/upload/logo", isLoggedIn, authorizedRole("SUPER_ADMIN", "ADMIN"), upload.single("logo"), uploadLogo)
router.post("/upload/favicon", isLoggedIn, authorizedRole("SUPER_ADMIN", "ADMIN"), upload.single("favicon"), uploadFavicon)

export default router