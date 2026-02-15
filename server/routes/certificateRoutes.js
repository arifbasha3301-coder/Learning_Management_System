import { Router } from "express"
import { activateTemplate, downloadCertificate, generateCertificateOnCompletion, getCertificateById, getTemplates, listMyCertificates, sendCertificateViaEmail, uploadTemplate } from "../controller/certificateController.js"
import { authorizedRole, isLoggedIn } from "../middleware/authMiddleware.js"
import upload from "../middleware/multer.js"

const router = Router()

router.post("/templates", isLoggedIn, authorizedRole("ADMIN", "TRAINER", "SUPER_ADMIN"), upload.single("template"), uploadTemplate)
router.get("/templates", isLoggedIn, authorizedRole("ADMIN", "TRAINER", "SUPER_ADMIN"), getTemplates)
router.put("/templates/:templateId/activate", isLoggedIn, authorizedRole("ADMIN", "TRAINER", "SUPER_ADMIN"), activateTemplate)

router.get("/", isLoggedIn, listMyCertificates)
router.get("/:certificateId/download", isLoggedIn, downloadCertificate)
router.get("/:certificateId", isLoggedIn, getCertificateById)
router.post("/:certificateId/email", isLoggedIn, sendCertificateViaEmail)
router.post("/course/:courseId/generate", isLoggedIn, generateCertificateOnCompletion)

export default router