import axios from "axios";
import FormData from "form-data";
import fs from "fs";
export const uploadCV = async (req, res) => {
    try {
        const file = req.file;

        const form = new FormData();
        form.append("file", fs.createReadStream(file.path));

        const response = await axios.post(
            "http://127.0.0.1:8000/process_cv",
            form,
            { headers: form.getHeaders() }
        );

        return res.json({
            message: "CV processed successfully",
            pythonData: response.data
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to process CV",
            error: error.response ? error.response.data : error.message
        });
    }
};
