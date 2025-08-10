document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('drug-form');
    const drugNameInput = document.getElementById('drug-name');
    const opeDayInput = document.getElementById('ope-day');
    const resultList = document.getElementById('result-list');
    const loadingIndicator = document.getElementById('loading');
    const submitButton = document.getElementById('submit-btn');

    // Set min attribute for date input to today
    const today = new Date().toISOString().split('T')[0];
    opeDayInput.setAttribute('min', today);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        console.log('Form submission triggered.');

        const drugName = drugNameInput.value.trim();
        const opeDay = opeDayInput.value;

        if (!drugName || !opeDay) {
            alert('薬剤名と手術予定日を入力してください。');
            return;
        }

        console.log('Drug Name:', drugName);
        console.log('Surgery Date:', opeDay);

        // Show loading indicator and disable button
        loadingIndicator.classList.remove('hidden');
        resultList.innerHTML = ''; // Clear previous results
        submitButton.disabled = true;
        submitButton.style.backgroundColor = '#aaa';

        const requestData = {
            drugName: drugName,
            opeDay: opeDay
        };

        try {
            const response = await fetch('/api/check-drug', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
            });

            console.log('Received response from Dify. Status:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Dify API Error Response:', errorText);
                throw new Error(`APIからの応答エラー: ${response.status}`);
            }

            const result = await response.json();
            console.log('Dify API Success Response:', JSON.stringify(result, null, 2));

            // Assuming the response structure is { data: { outputs: { text: '...' } } }
            // Adjust this path if the actual structure is different.
            const outputText = result.data?.outputs?.text;

            if (outputText) {
                // Split the text by newlines and create list items
                const items = outputText.split('\n').filter(item => item.trim() !== '');
                items.forEach(itemText => {
                    const li = document.createElement('li');
                    li.textContent = itemText;
                    resultList.appendChild(li);
                });
            } else {
                const li = document.createElement('li');
                li.textContent = '有効な結果が得られませんでした。レスポンスの形式を確認してください。';
                resultList.appendChild(li);
                console.warn('No output text found in the expected path of the response.');
            }

        } catch (error) {
            console.error('An error occurred:', error);
            const li = document.createElement('li');
            li.textContent = `エラーが発生しました: ${error.message}`;
            resultList.appendChild(li);
        } finally {
            // Hide loading indicator and re-enable button
            loadingIndicator.classList.add('hidden');
            submitButton.disabled = false;
            submitButton.style.backgroundColor = '#3498db';
        }
    });
});
