require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static('public'));
app.use(express.json());

app.post('/api/check-drug', async (req, res) => {
    const { drugName, opeDay } = req.body;
    const difyApiKey = process.env.DIFY_API_KEY;
    const difyUrl = 'https://api.dify.ai/v1/workflows/run';

    const requestData = {
        inputs: {
            drug_name: drugName,
            ope_day: opeDay
        },
        response_mode: 'blocking',
        user: 'webapp-user' // This can be a more specific user ID if needed
    };

    try {
        const difyResponse = await fetch(difyUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${difyApiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        if (!difyResponse.ok) {
            const errorText = await difyResponse.text();
            console.error('Dify API Error:', errorText);
            res.status(difyResponse.status).send(errorText);
            return;
        }

        const result = await difyResponse.json();
        res.json(result);

    } catch (error) {
        console.error('Error calling Dify API:', error);
        res.status(500).json({ error: 'Failed to call Dify API' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
