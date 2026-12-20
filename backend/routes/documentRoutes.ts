
import { Router } from "express";
import multer from "multer";
import { uploadPdf } from "../controllers/documentController";

const router = Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
    fileFilter: (req, file, callback) => {
        if (file.mimetype !== "application/pdf") {
            return callback(new Error("Only PDF files are allowed"));
        }

        callback(null, true);
    },
});

// PDF upload route
router.post(
    "/upload",
    upload.single("pdf"),
    uploadPdf
);

export default router;
