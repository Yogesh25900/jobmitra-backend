import axios from "axios";

const PYTHON_API = process.env.PYTHON_API;

export const recommendJobs = async (req, res) => {
    const candidateId = (req.params.candidateId);
    const topN = parseInt(req.query.top_n) || 3;
    const threshold = parseFloat(req.query.threshold) || 0.6;

    try {
        // Call Python endpoint with candidateId
        const response = await axios.get(`${PYTHON_API}/recommend/${candidateId}`, {
            params: { topN, threshold }  // optional
        });

        const matches = response.data;
        res.json(matches);  // Already personalized
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching recommendations" });
    }
}
